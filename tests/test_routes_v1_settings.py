"""P07 C 级配置端点，真实依赖与临时账本，不连接外部服务。"""
import json
import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient
from support.ledger import fresh_ledger

from peach import pt_settings, pt_staging, pt_submission
from peach.pt_types import V1Error
from peach.api import create_app
from peach.config import PeachSettings
from peach.pt_clients import ProbeReport
from peach.pt_sites import MTeamAdapter, ProbeReport as SiteReport


class SettingsTests(unittest.TestCase):
    """权限、凭据与映射探测使用同一 FastAPI 调用路径。"""

    def setUp(self):
        """独立下载目录和正式库目录使用两个临时路径，保留正式库身份。"""
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = root = Path(temp.name).resolve()
        self.source = root / "complete"
        self.library = root / "media"
        self.source.mkdir()
        self.library.mkdir()
        config = SimpleNamespace(locations={"local": ("R:/media",)}, storage_roots={"media": {"library_id": "lib", "root": "R:/media",
                                                          "mount": str(self.library), "location": "local"}},
                                 library_catalog={"lib": {"name": "Library"}})
        settings = PeachSettings(db_path=fresh_ledger(root), configured=True, secrets_root=root,
                                 follow_state_root=root / "state", token="local-test")
        app = create_app(settings)
        self.app = app
        self.db = app.state.database
        app.state.v1_authenticator = lambda req: None
        app.state.v1_verify_config_source = lambda req: None
        app.state.mount_reachability = None
        self.config = config
        self.enterContext(patch("peach.settings_file.active", return_value=config))
        self.enterContext(patch("peach.pt_staging.source_roots", return_value={"downloads": self.source}))
        self.enterContext(patch.object(pt_staging, "REGISTRY", pt_staging.StagingRootsRegistry()))
        self.client = TestClient(app, base_url="http://testserver/api/v1/")
        self.addCleanup(self.client.close)
        self.site = {"site_id": "mteam", "kind": "mteam", "label": "Site",
                     "endpoint_profile": "https://site.example/api",
                     "profile": {"mode": "normal", "tracker_hosts": ["tracker.example"]},
                     "secret": {"x_api_key": "site-private-token"}, "categories": ["410"], "uses": ["search"]}
        self.downloader = {"driver": "qbittorrent", "label": "Client", "endpoint": "http://localhost:18080",
                           "auth": {"username": "u", "password": "client-private-token"}, "mapping_ids": []}
        self.mapping = {"downloader_id": "1", "remote_root": "/complete", "source_root_id": "downloads",
                        "library_root_id": "media", "mode": "index_in_place", "allow_test_files": False}
        self.mt = self.enterContext(patch.object(pt_settings, "MTeamAdapter")).return_value
        self.mt.probe.return_value = SiteReport(source="Site", auth="verified", search="verified")
        self.qb = self.enterContext(patch.object(pt_settings, "QBittorrentAdapter")).return_value
        self.qb.probe.return_value = ProbeReport(True, app_version="5.3.1", protocol_version="2.11.0",
                                                default_save_path="/complete")

    def request(self, url, payload=None, *, method="post", status=200):
        """所有返回值必须符合统一信封，凭据不回显。"""
        response = self.client.request(method, url, json=payload)
        self.assertEqual(response.status_code, status, response.text)
        self.assertNotIn("private-token", response.text)
        data = response.json()
        if status < 400:
            self.assertIn("request_id", data)
            self.assertIn("no-store", response.headers.get("cache-control", ""))
        else:
            self.assertIn("error", data)
        return data

    def test_c_permission_and_replica(self):
        """来源验证和只读限制在任何出网调用之前。"""
        original = self.app.state.v1_verify_config_source
        self.app.state.v1_verify_config_source = None
        for name in ("connections", "downloaders", "roots", "mappings"):
            self.request(name, method="get", status=403)
        self.request("connections/probe", self.site, status=403)
        self.app.state.v1_verify_config_source = original
        self.app.state.sync = SimpleNamespace(read_only=True)
        self.request("connections/probe", self.site, status=409)
        self.mt.probe.assert_not_called()

    def test_dispatch_catalog_exposes_only_configured_local_ids(self):
        """派发配置只需本地渠道和库标识。不得联系云端或透出端点、凭据及目录。"""
        local = dict(key="qbittorrent", configured=True, kind="local",
                     library_id="lib", endpoint="private-token", root="private-token")
        providers = [local, dict(local, key="transmission", configured=False),
                     dict(local, key="cloud", kind="cloud"), dict(local, key="aria2")]
        catalog = SimpleNamespace(local_snapshot=lambda: dict(providers=providers))
        with patch.object(self.app.state.downloads, "channel_catalog", catalog):
            result = self.request("dispatch/bindings", method="get")
        self.assertEqual(result["channels"], [dict(provider="qbittorrent", library_id="lib")])
        self.assertEqual(result["items"], [])

    def test_dispatch_configuration_requires_local_admin_and_writable_ledger(self):
        """切换派发入口须逐次验证来源，允许读配置的副本也不能修改归属。"""
        original = self.app.state.v1_verify_config_source
        self.app.state.v1_verify_config_source = None
        draft = dict(library_id="lib", entry="web", provider="qbittorrent", downloader_id="1",
                     mapping_id="2", owner="frozen", expected_revision=0)
        self.request("dispatch/bindings", method="get", status=403)
        self.request("dispatch/switch", draft, status=403)
        self.app.state.v1_verify_config_source = original
        self.request("dispatch/switch", dict(draft, owner="both"), status=422)
        self.request("dispatch/switch", dict(draft, endpoint="https://untrusted.invalid"), status=422)
        self.app.state.sync = SimpleNamespace(read_only=True)
        self.request("dispatch/switch", draft, status=409)

    def test_mteam_budget_edit_preserves_auth_and_history(self):
        """同账号额度共享，调整额度不改变连接修订，不清除冷却或历史。"""
        saved = self.request("connections", self.site, status=201)
        default = dict(search_day=800, detail_hour=80, acquire_hour=80, acquire_day=800)
        self.assertEqual(saved["limits"], default)
        second = self.request("connections", dict(self.site, label="Other"), status=201)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET budget_json=?,cooldown_until=? WHERE id=1",
                        (json.dumps({"events": {"search": [123]}}), "2030-01-01T00:00:00Z"))
        limits = dict(default, acquire_hour=20, search_day=900)
        edit = dict(expected_revision=saved["revision"], expected_limits_revision=0, limits=limits)
        for bad in (None, {}, dict(limits, search_day=1001), dict(limits, detail_hour=True),
                    dict(limits, acquire_hour=0), dict(limits, acquire_day=12), dict(limits, other=1)):
            self.request("connections/1", dict(edit, limits=bad), method="patch", status=422)
        updated = self.request("connections/1", edit, method="patch")
        self.assertTrue(updated["enabled"] and updated["secret_present"])
        self.assertEqual(updated["revision"], saved["revision"])
        self.assertEqual(updated["limits"], limits)
        self.assertEqual(updated["cooldown_until"], "2030-01-01T00:00:00Z")
        self.request("connections/1", edit, method="patch", status=409)
        with self.db.read_connection() as con:
            state = json.loads(con.execute("SELECT budget_json FROM pt_site_connection WHERE id=1").fetchone()[0])
            self.assertEqual(state["events"]["search"], [123])
        rows = self.request("connections", method="get")["items"]
        self.assertEqual({r["id"] for r in rows}, {saved["id"], second["id"]})
        self.assertTrue(all(r["limits"] == limits and r["limits_revision"] == 1 for r in rows))

    def test_mteam_probe_counts_once_and_shares_the_search_limit(self):
        """已确认的草稿只计一次，后续连接测试共用搜索额度，拦截不会发出请求。"""
        draft = dict(self.site, limits=dict(search_day=2, detail_hour=80, acquire_hour=80, acquire_day=800))
        self.request("connections/probe", draft)
        self.request("connections", draft, status=201)
        self.assertTrue(self.request("connections/probe", {"connection_id": "1"})["ok"])
        blocked = self.request("connections/probe", {"connection_id": "1"})
        self.assertEqual(blocked["reason"], "RATE_LIMITED")
        self.assertEqual(self.mt.probe.call_count, 2)

    def test_mteam_preset_draft_and_saved_config_are_not_acquisition_proof(self):
        """新站点只需要分区与密钥，配置完整不意味着实际取过种。"""
        draft = dict(kind="mteam", profile={"mode": "adult"}, secret=self.site["secret"])
        report = self.request("connections/probe", draft)
        self.assertEqual(report["download_config"], "preset")
        self.assertEqual(report["capabilities"]["resolve"]["state"], "unknown")
        self.mt.resolve.assert_not_called()
        saved = self.request("connections", draft, status=201)
        self.assertEqual((saved["label"], saved["site_id"], saved["download_config"]),
                         ("M-Team", "mteam", "preset"))
        self.assertNotIn("profile", saved)
        self.assertNotIn("endpoint_profile", saved)
        self.assertEqual(self.request("connections", method="get")["items"][0]["download_config"], "preset")

    def test_stage_history_survives_probe_but_not_credential_rotation(self):
        """旧版受管接收可回显。重复检查不碰取种，更换账号后不能复用观测。"""
        self.request("connections/probe", self.site)
        saved = self.request("connections", self.site, status=201)
        self.assertEqual(saved["stages"]["search"]["state"], "verified")
        self.assertEqual(saved["stages"]["resolve"], {"state": "unknown"})
        stamp = "2026-12-15T11:22:33Z"
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET capabilities_json=json_set(capabilities_json,"
                        "'$.verified_submission',revision,'$.verified_at',?)", (stamp,))
        previous = self.request("connections", method="get")["items"][0]
        self.assertEqual(previous["stages"]["receive"]["checked_at"], stamp)
        report = self.request("connections/probe", {"connection_id": saved["id"]})
        self.assertEqual(report["stages"]["resolve"], {"state": "verified", "checked_at": stamp})
        self.assertEqual(report["stages"]["receive"]["state"], "verified")
        self.mt.resolve.assert_not_called()
        updated = self.request("connections/1", dict(expected_revision=report["revision"],
                               secret_action="replace", secret={"x_api_key": "new-private-key"}), method="patch")
        self.assertTrue(all(s == {"state": "unknown"} for s in updated["stages"].values()))
        self.assertNotIn("new-private-key", str(updated))

    def test_restore_hosts_requires_explicit_empty_lists(self):
        """仅清除下载主机与 Tracker 覆盖，保留分区、账户和端点，重新验证后方可启用。"""
        profile = dict(self.site["profile"], download_hosts=["download.example"])
        saved = self.request("connections", dict(self.site, profile=profile), status=201)
        self.assertEqual(saved["mode"], "normal")
        self.assertEqual(saved["download_config"], "custom")
        reset = self.request("connections/1", dict(expected_revision=saved["revision"], secret_action="keep",
                             profile={"download_hosts": [], "tracker_hosts": []}), method="patch")
        self.assertEqual(reset["download_config"], "preset")
        self.assertTrue(reset["secret_present"])
        self.assertFalse(reset["enabled"])
        self.assertEqual(reset["stages"]["search"]["state"], "unknown")
        self.assertNotIn("download.example", str(reset))

    def test_rate_limited_and_unavailable_feed_remain_actionable(self):
        """协议未明确给出阶段时仍保留失败原因，限流不能被当作认证失败。"""
        self.mt.probe.return_value = SiteReport(source="Site", reason="RATE_LIMITED")
        result = self.request("connections/probe", self.site)
        self.assertEqual(result["stages"]["search"]["reason"], "RATE_LIMITED")
        self.assertEqual(result["stages"]["auth"], {"state": "unknown"})
        with patch.object(pt_settings, "RssFeedAdapter") as factory:
            factory.return_value.probe.return_value = SiteReport(source="rss", search="unsupported")
            feed = self.request("connections/probe", dict(kind="rss", site_id="feed", label="Feed",
                                endpoint_profile="https://feed.example/feed?k=private-token"))
        self.assertEqual(feed["stages"]["latest"]["state"], "blocked")
        self.assertNotIn("search", feed["stages"])

    def test_site_download_config_keeps_custom_hosts_and_separates_protocols(self):
        """已有自定义值跨编辑保留，通用站点不能借用同名 M-Team 的信任。"""
        saved = self.request("connections", self.site, status=201)
        self.assertEqual(saved["download_config"], "custom")
        renamed = self.request("connections/1", dict(expected_revision=1, label="Other"), method="patch")
        self.assertEqual(renamed["download_config"], "custom")
        self.assertNotIn("tracker.example", str(renamed))
        with patch.object(pt_settings, "TorznabAdapter") as torznab:
            torznab.return_value.probe.return_value = SiteReport(source="Other", auth="verified", search="verified")
            report = self.request("connections/probe", dict(kind="torznab", site_id="mteam",
                                  label="Other", endpoint_profile="https://site.example/api"))
            self.assertTrue(report["ok"])
            self.assertEqual(report["download_config"], "missing")
        for host in ["*.m-team.cc", "https://tracker.example/a", "bad..host", "tracker.example:443"]:
            self.request("connections/probe", dict(self.site, profile=dict(mode="adult", tracker_hosts=[host])),
                         status=422)

    def test_site_probe_reports_safe_failure_categories(self):
        """走真实站点探测接口，只替换外部 HTTP 传输，错误分类不能暴露响应或密钥。"""
        def reply(request):
            """模拟站点或网络故障，禁止测试触网。"""
            if outcome == "key":
                # 脱敏后的实机业务错误，HTTP 成功但站点明确拒绝密钥。
                return httpx.Response(200, json={"code": "1", "message": "KEY無效", "data": None})
            if isinstance(outcome, Exception):
                raise outcome
            return httpx.Response(outcome, json={"code": "0", "data": {"extra": "sensitive-reply"}})

        for outcome, reason in (("key", "SITE_INVALID_API_KEY"), (403, "SOURCE_DENIED"),
                                (429, "RATE_LIMITED"),
                                (httpx.ReadTimeout("sensitive-reply"), "SOURCE_TIMEOUT"),
                                (httpx.ConnectError("sensitive-reply"), "DEPENDENCY_OFFLINE"),
                                (200, "SOURCE_INCOMPLETE"), (502, "SITE_GATEWAY_ERROR"), (500, "SOURCE_FAILED")):
            with self.subTest(reason=reason), patch.object(pt_settings, "MTeamAdapter", MTeamAdapter), \
                    patch("peach.peach_proxy.client_options", return_value={"transport": httpx.MockTransport(reply)}):
                # 各场景使用独立测试账号，避免共用站点的五秒请求间隔。
                draft = dict(self.site, site_id="test-" + reason)
                result = self.request("connections/probe", draft)
                self.assertFalse(result["ok"])
                self.assertNotIn("sensitive-reply", str(result))
                self.assertEqual(result["reason"], reason)
                if outcome == "key":
                    self.assertEqual(result["capabilities"]["auth"]["state"], "blocked")
                    self.assertEqual(result["capabilities"]["search"]["state"], "unknown")

    def test_secret_stays_local_patch_needs_revision_and_explicit_reprobe(self):
        """草稿不落库，凭据只保存在本机，修改后过期修订不能复用。"""
        result = self.request("connections/probe", self.site)
        self.assertTrue(result["ok"])
        self.assertEqual(result["capabilities"]["resolve"]["state"], "unknown")
        self.mt.resolve.assert_not_called()
        self.assertFalse(list((self.root / "follow").glob("*.json")))
        created = self.request("connections", self.site, status=201)
        self.assertEqual(created["id"], "1")
        self.assertTrue(created["secret_present"])
        self.assertNotIn("endpoint_profile", created)
        with self.db.read_connection() as con:
            self.assertNotIn("private-token", str(tuple(con.execute("SELECT * FROM pt_site_connection").fetchone())))
        self.assertEqual(len(self.request("connections?site_id=mteam", method="get")["items"]), 1)
        request = dict(expected_revision=1, enabled=False)
        self.request("connections/1", request, method="patch")
        self.request("connections/1", request, method="patch", status=409)
        self.request("connections/1", dict(expected_revision=2, enabled=True), method="patch", status=409)
        result = self.request("connections/probe", {"connection_id": "1"})
        active = self.request("connections/1", dict(expected_revision=result["revision"], enabled=True), method="patch")
        self.assertTrue(active["enabled"])
        clear = dict(expected_revision=active["revision"], secret_action="clear")
        cleared = self.request("connections/1", clear, method="patch")
        self.assertFalse(cleared["secret_present"])
        self.assertFalse(cleared["enabled"])
        self.assertFalse(list((self.root / "follow").glob("*.json")))

    def test_reject_http_site_and_draft_with_stored_id(self):
        """M-Team 只发 HTTPS 请求，不能拿已有凭据改投另一个端点。"""
        self.request("connections/probe", {**self.site, "endpoint_profile": "http://site.example"}, status=422)
        self.request("connections/probe", {**self.site, "connection_id": "1"}, status=422)
        self.request("connections", {**self.site, "profile": {}}, status=422)
        self.request("downloaders", {**self.downloader, "endpoint": "http://a:b@host.example"}, status=422)
        self.mt.probe.assert_not_called()

    def test_mapping_readonly_and_hot_reload(self):
        """未启用实例也可完成首次映射，保存后原子刷新播放根；旧探针不能再用。"""
        self.request("downloaders/probe", self.downloader)
        client = self.request("downloaders", self.downloader, status=201)
        self.assertFalse(client["enabled"])
        roots = self.request("roots", method="get")
        self.assertEqual({r["kind"] for r in roots["items"]}, {"library", "source"})
        probe = self.request("mappings/probe", self.mapping)
        self.assertTrue(probe["ok"])
        self.assertEqual(list(self.source.iterdir()), [])
        self.assertFalse(pt_staging.REGISTRY.roots())
        request = dict(downloader_id="1", mode="index_in_place", probe_id=probe["probe_id"])
        result = self.request("mappings", request, status=201)
        self.assertEqual(result["mapping_id"], "1")
        self.assertEqual(pt_staging.REGISTRY.source_root("downloads"), self.source)
        self.assertTrue(self.request("downloaders", method="get")["items"][0]["enabled"])
        self.request("mappings", request, status=410)
        self.assertEqual(len(self.request("mappings?active_only=true", method="get")["items"]), 1)

    def test_copy_probe_requires_permission_and_replays_without_writing(self):
        """只读探测不签复制票，显式授权后才测试目标目录，同一请求只签一张票。"""
        self.request("downloaders", self.downloader, status=201)
        draft = {**self.mapping, "mode": "copy"}
        result = self.request("mappings/probe", draft)
        self.assertIsNone(result["probe_id"])
        self.assertEqual(result["checks"][-1]["reason"], "WRITE_PROBE_REQUIRED")
        draft["allow_test_files"] = True
        self.request("mappings/probe", draft, status=422)
        draft["idempotency_key"] = "write-mapping-copy-test"
        result = self.request("mappings/probe", draft)
        self.assertTrue(result["ok"])
        self.assertIn({"name": "write", "state": "ok", "reason": None}, result["checks"])
        self.assertEqual(self.request("mappings/probe", draft)["probe_id"], result["probe_id"])
        self.request("mappings/probe", {**draft, "remote_root": "/other"}, status=409)
        self.assertFalse(list(self.source.iterdir()) + list(self.library.iterdir()))
        self.request("mappings", {"probe_id": result["probe_id"], "mode": "copy", "downloader_id": "1"}, status=201)
        status = self.request("status", method="get")
        self.assertTrue(status["organizable"])
        self.assertEqual(status["downloaders"][0]["mappings"][0]["mode"], "copy")

    def bind_completed_video(self):
        """生成当前下载器已完成的任务和独立测试样本，作为实际文件系统权限的输入。"""
        sample = self.source / "sample.mp4"
        sample.write_bytes(b"test")
        with self.db.write_transaction(notify=False) as con:
            con.execute("INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,"
                        "ownership,download_state,seeding_state,observed_at,created_at,updated_at) "
                        "VALUES(1,1,?,'peach_managed','completed','seeding','s','s','s')", ("a"*40,))
            con.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                        "is_main,created_at,updated_at) VALUES(1,0,?,?,1,'s','s')", (sample.name, str(sample)))
        return sample

    @unittest.skipUnless(hasattr(os, "geteuid"), "需要 Unix 文件所有权")
    def test_hardlink_probe_checks_downloader_sample_without_mutating_it(self):
        """临时文件建链成功不能证明下载器样本可用，需核对真实属主后再签票。"""
        self.request("downloaders", self.downloader, status=201)
        draft = {**self.mapping, "mode": "hardlink", "allow_test_files": True}
        missing = self.request("mappings/probe", dict(draft, idempotency_key="probe-missing-file"))
        self.assertFalse(missing["ok"])
        self.assertEqual(missing["checks"][-1]["reason"], "SAMPLE_REQUIRED")
        sample = self.bind_completed_video()
        before = sample.stat()
        result = self.request("mappings/probe", dict(draft, idempotency_key="probe-current-file"))
        self.assertTrue(result["ok"])
        self.assertEqual([(r["name"], r["state"]) for r in result["checks"][-2:]],
                         [("hardlink", "ok"), ("ownership", "ok")])
        self.assertEqual(sample.stat(), before)
        self.assertEqual(list(self.source.iterdir()), [sample])
        self.assertFalse(list(self.library.iterdir()))

    def test_automatic_hardlink_empty_downloader_needs_real_owner_at_publish(self):
        """空下载器能预设新任务策略，但临时文件不能充当真实下载完成样本。"""
        self.request("downloaders", self.downloader, status=201)
        draft = dict(self.mapping, mode="hardlink", allow_test_files=True, auto_hardlink=True,
                     idempotency_key="new-downloads-hardlink")
        probe = self.request("mappings/probe", draft)
        self.assertTrue(probe["ok"])
        self.assertEqual(probe["checks"][-1], dict(name="ownership", state="unknown", reason="SAMPLE_REQUIRED"))
        # 保存时也必须明确同意自动整理，不能重用另一种授权的票据。
        self.request("mappings", dict(probe_id=probe["probe_id"], mode="hardlink",
                                      downloader_id="1"), status=409)
        saved = self.request("mappings", dict(probe_id=probe["probe_id"], mode="hardlink",
                                              downloader_id="1", auto_hardlink=True), status=201)
        self.assertTrue(saved["probe_result"]["auto_hardlink"])
        self.assertFalse(list(self.library.iterdir()))
        self.assertFalse(list(self.source.iterdir()))

    def test_local_library_path_retains_downloader_lineage(self):
        """T4 切换到正式库后，详情仍提供 PT 血缘入口，普通文件不显示。"""
        from peach import web_catalog
        self.request("downloaders", self.downloader, status=201)
        self.bind_completed_video()
        with self.db.write_transaction(notify=False) as con:
            con.executemany("INSERT INTO asset(id,location,path,name,medium) VALUES(?, 'local', ?, ?, 'video')",
                            [(1, "R:/media/movie.mp4", "movie.mp4"), (2, "R:/media/other.mp4", "other.mp4")])
            con.execute("UPDATE pt_task_file SET asset_id=1,library_path=? WHERE client_task_id=1",
                        (str(self.library / "movie.mp4"),))
        contract = self.app.state.web_contract
        self.assertIs(web_catalog.q_item(contract, 1)["pt_managed"], True)
        self.assertIs(web_catalog.q_item(contract, 2)["pt_managed"], False)

    @unittest.skipUnless(hasattr(os, "geteuid"), "需要 Unix 文件所有权")
    def test_link_authorization_expires_when_sample_becomes_unreadable(self):
        """映射落库前必须重新确认下载器产出样本仍安全可用。"""
        self.request("downloaders", self.downloader, status=201)
        file = self.bind_completed_video()
        probe = self.request("mappings/probe", {**self.mapping, "mode": "hardlink",
             "idempotency_key": "sample-permission-race", "allow_test_files": True})
        self.assertTrue(probe["ok"])
        file.chmod(0o000)
        self.request("mappings", {"probe_id": probe["probe_id"], "mode": "hardlink", "downloader_id": "1"},
                     status=409)
        self.assertEqual(self.request("mappings", method="get")["items"], [])

    @unittest.skipUnless(Path("/dev/shm").is_dir(), "Linux 临时内存挂载")
    def test_tempfs_probe_reports_cross_mount_and_keeps_copy_independent(self):
        """真实跨挂载时禁止建链票据，需另行授权复制。临时目录与原件不变。"""
        self.request("downloaders", self.downloader, status=201)
        source = self.bind_completed_video()
        with TemporaryDirectory(dir="/dev/shm") as temp:
            self.config.storage_roots["media"]["mount"] = temp
            draft = {**self.mapping, "allow_test_files": True}
            probe = self.request("mappings/probe", dict(draft, mode="hardlink", idempotency_key="cross-mount-link"))
            self.assertFalse(probe["ok"])
            self.assertEqual(probe["checks"][-1]["reason"], "EXDEV")
            self.assertIsNone(probe["probe_id"])
            copy = self.request("mappings/probe", dict(draft, mode="copy", idempotency_key="cross-mount-copy"))
            self.assertTrue(copy["ok"])
            self.assertEqual(list(Path(temp).iterdir()), [])
            self.assertEqual(list(self.source.iterdir()), [source])

    def test_client_auth_failure_survives_credential_change(self):
        """更换凭据后不能绕过熔断，只有显式探测成功才可恢复。"""
        from peach.pt_clients import AUTH_FAILED, DownloaderError
        self.request("downloaders", self.downloader, status=201)
        self.qb.probe.return_value = ProbeReport(False, error=DownloaderError(AUTH_FAILED))
        self.assertFalse(self.request("downloaders/probe", {"downloader_id": "1"})["ok"])
        row = self.request("downloaders/1", {"expected_revision": 2, "auth": {"password": "new-secret"},
                                             "secret_action": "replace"}, method="patch")
        self.assertTrue(row["auth_failed"])
        self.request("mappings/probe", self.mapping, status=409)
        self.qb.probe.return_value = ProbeReport(True, protocol_version="2.11.0")
        self.assertTrue(self.request("downloaders/probe", {"downloader_id": "1"})["ok"])
        self.assertFalse(self.request("downloaders", method="get")["items"][0]["auth_failed"])
        self.assertTrue(self.request("mappings/probe", self.mapping)["ok"])

    def test_private_feed_url_is_local_only(self):
        """RSS 地址整串敏感，连接行和管理员列表都不泄露路径或查询令牌。"""
        with patch.object(pt_settings, "RssFeedAdapter") as adapter:
            adapter.return_value.probe.return_value = SiteReport(source="feed", auth="verified", search="unsupported")
            draft = dict(kind="rss", label="feed", site_id="rss", endpoint_profile="https://feed.example/"
                         "private-token/rss?token=private-token", uses=["latest"], secret={})
            self.request("connections", draft, status=201)
            self.request("connections/probe", {"connection_id": "1"})
            self.assertEqual(adapter.call_args.args[0].endpoint_profile, draft["endpoint_profile"])
        with self.db.read_connection() as con:
            row = con.execute("SELECT * FROM pt_site_connection").fetchone()
            self.assertEqual(row["endpoint_profile"], "https://feed.example")
            self.assertNotIn("private-token", json.dumps(dict(row)))

    def test_inactive_old_mapping_and_generation(self):
        """更新映射不可覆盖尚被任务使用的旧版本，重指端点后旧映射失效。"""
        self.request("downloaders", self.downloader, status=201)
        for i in (1, 2):
            token = self.request("mappings/probe", {**self.mapping, "remote_root": f"/complete{i}"})["probe_id"]
            change = dict(downloader_id="1", mode="index_in_place", probe_id=token)
            if i == 2:
                self.request("mappings", {**change, "expected_revision": 99}, status=409)
                change["expected_revision"] = 1
            self.request("mappings", change, status=201)
        self.assertEqual(len(self.request("mappings", method="get")["items"]), 2)
        self.assertEqual(self.request("mappings?active_only=true", method="get")["items"][0]["mapping_id"], "2")
        self.request("downloaders/1", {"expected_revision": 2, "endpoint": "http://localhost:18082"},
                     method="patch", status=409)
        row = self.request("downloaders/1", {"expected_revision": 2, "endpoint": "http://localhost:18082",
                            "secret_action": "replace", "auth": {"password": "new"}}, method="patch")
        self.assertEqual(row["generation"], 2)
        self.assertFalse(row["enabled"])
        self.assertFalse(self.request("mappings?active_only=true", method="get")["items"])
        with self.db.read_connection() as con:
            self.assertEqual(pt_submission.active_mappings(con, 1), [])
            with self.assertRaises(V1Error) as failure:
                pt_submission.mapping_for(con, 1, 2)
            self.assertEqual(failure.exception.reason, "MAPPING_STALE")
        fresh = self.request("downloaders/probe", {"downloader_id": "1"})
        self.request("downloaders/1", {"expected_revision": fresh["revision"], "enabled": True},
                     method="patch", status=409)

    def test_replaced_directory_and_overlap_fail_closed(self):
        """探测目录被替换或与正式库重叠时不能保存映射。"""
        self.request("downloaders", self.downloader, status=201)
        ticket = self.request("mappings/probe", self.mapping)
        self.source.rename(self.root / "unmounted")
        self.source.mkdir()
        request = dict(downloader_id="1", mode="index_in_place", probe_id=ticket["probe_id"])
        self.request("mappings", request, status=409)
        with patch("peach.pt_staging.source_roots", return_value={"downloads": self.library}):
            self.assertFalse(self.request("mappings/probe", self.mapping)["ok"])
        self.assertFalse(pt_staging.REGISTRY.roots())
