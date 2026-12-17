"""T003 P02 反代信任与 v1 权限收紧的行为验收（第 11、15 章）。

覆盖：转发链从右向左解析、``*`` 拒绝、来源缺失/冲突/全为代理、开放模式下 v1
R 档只认本地管理主体（P00 移交项）、C 档逐请求来源校验、受信反代下的首次
引导、HTTPS Cookie `Secure` 与 CSRF 同源判定。地址一律用 RFC 5737 与 ULA，
不出现私网 IPv4。
"""
from __future__ import annotations

import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import httpx

from peach import access, proxy_trust, web_v1_common
from peach.api import create_app
from peach.config import PeachSettings

from support.ledger import fresh_ledger

#: 测试用的三类对端：可信网关（本机回环）、私网管理来源（ULA）、公网访客（TEST-NET-3）。
GATEWAY = ("127.0.0.1", 51000)
PRIVATE_PEER = ("fd00::42", 52000)
PUBLIC_PEER = ("203.0.113.7", 53000)
TRUSTED = proxy_trust.trusted_networks("127.0.0.1")


def _probe_router():
    from fastapi import APIRouter, Depends

    router = APIRouter(prefix="/api/v1")

    @router.get("/__pt_ops/read", dependencies=[Depends(web_v1_common.require_v1_read)])
    def read_probe():
        return {"ok": True}

    @router.get("/__pt_ops/config", dependencies=[Depends(web_v1_common.require_v1_read),
                                                  Depends(web_v1_common.require_v1_config)])
    def config_probe():
        return {"ok": True}

    @router.post("/__pt_ops/config", dependencies=[Depends(web_v1_common.require_v1_read),
                                                   Depends(web_v1_common.require_v1_config)])
    def config_write_probe():
        return {"ok": True}

    return router


class _Peer:
    """把 ASGI 请求的对端固定成给定地址（TestClient 环境里模拟套接字来源）。"""

    def __init__(self, app, client):
        self.app, self.client = app, client

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            scope["client"] = self.client
        await self.app(scope, receive, send)


def _client(app, peer, **kwargs) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.ASGITransport(
        app=_Peer(app, peer), raise_app_exceptions=False), base_url="http://testserver", **kwargs)


def _make_app(root: Path, *, mode: str = "open", token: str = "", configured: bool = True):
    policy_path = root / "access.json"
    if mode == "open":
        policy_path.write_text(json.dumps(
            {"mode": "open", "revision": "r1", "key": "open"}), encoding="utf-8")
    else:
        access.save(policy_path, "correct-access-password")
    original = web_v1_common.v1_router
    web_v1_common.v1_router = _probe_router()
    try:
        app = create_app(PeachSettings(
            configured=configured,
            db_path=fresh_ledger(root) if configured else root / "ledger.db",
            follow_state_root=root / "state",
            access_path=policy_path,
            token=token or ("peach-test-access-token" if configured else "")))
    finally:
        web_v1_common.v1_router = original
    return app


class ResolveSourceTests(unittest.TestCase):
    """转发链解析的纯函数行为（第 11 章第 1、2 条）。"""

    def test_wildcard_trusted_list_is_rejected_at_parse_time(self):
        for bad in ("*", "*, 127.0.0.1", "not-an-address"):
            with self.assertRaises(proxy_trust.TrustConfigurationError):
                proxy_trust.trusted_networks(bad)

    def test_chain_resolves_right_to_left_to_the_first_untrusted_source(self):
        verdict = proxy_trust.resolve_source(
            "127.0.0.1",
            {"x-forwarded-for": "fd00::42, 127.0.0.1", "x-forwarded-proto": "https",
             "host": "nas.example.test"},
            TRUSTED)
        self.assertTrue(verdict.via_trusted_proxy)
        self.assertEqual(verdict.actual, "fd00::42")
        self.assertEqual(verdict.external_scheme, "https")
        self.assertEqual(verdict.external_host, "nas.example.test")
        self.assertTrue(verdict.config_usable)

    def test_all_proxy_chain_is_flagged_and_rejected_for_config(self):
        verdict = proxy_trust.resolve_source(
            "127.0.0.1", {"x-forwarded-for": "127.0.0.1", "host": "nas.example.test"}, TRUSTED)
        self.assertTrue(verdict.all_proxy)
        self.assertFalse(verdict.config_usable)

    def test_missing_source_with_other_forwarded_headers_is_rejected(self):
        verdict = proxy_trust.resolve_source(
            "127.0.0.1", {"x-forwarded-proto": "https", "host": "nas.example.test"}, TRUSTED)
        self.assertTrue(verdict.source_missing)
        self.assertFalse(verdict.config_usable)

    def test_untrusted_direct_peer_ignores_forwarded_identity(self):
        verdict = proxy_trust.resolve_source(
            "203.0.113.9", {"x-forwarded-for": "127.0.0.1", "x-forwarded-proto": "https"}, TRUSTED)
        self.assertFalse(verdict.via_trusted_proxy)
        self.assertTrue(verdict.untrusted_forwarded)
        self.assertFalse(verdict.identity_usable)
        self.assertEqual(verdict.actual, "203.0.113.9", "转发身份被忽略，不回退成回环管理请求")

    def test_registered_entry_conflict_is_detected(self):
        headers = {"x-forwarded-for": "fd00::42", "x-forwarded-proto": "https",
                   "x-forwarded-host": "other.example.test", "host": "nas.example.test"}
        registered = proxy_trust.origin_triple("https", "nas.example.test", None)
        verdict = proxy_trust.resolve_source("127.0.0.1", headers, TRUSTED, registered)
        self.assertTrue(verdict.entry_conflict)
        self.assertFalse(verdict.config_usable)

    def test_registered_entry_matching_headers_stay_usable(self):
        headers = {"x-forwarded-for": "fd00::42", "x-forwarded-proto": "https",
                   "x-forwarded-host": "nas.example.test", "host": "nas.example.test"}
        registered = proxy_trust.origin_triple("https", "nas.example.test", None)
        verdict = proxy_trust.resolve_source("127.0.0.1", headers, TRUSTED, registered)
        self.assertFalse(verdict.entry_conflict)
        self.assertEqual(verdict.external_origin, ("https", "nas.example.test", None))

    def test_private_source_classification(self):
        for private in ("127.0.0.1", "::1", "fd00::42", "fd12:3456::1"):
            self.assertTrue(proxy_trust.is_private_source(private), private)
        for public in ("203.0.113.7", "198.51.100.9", "192.0.2.30", "2001:db8::1", "not-an-ip"):
            self.assertFalse(proxy_trust.is_private_source(public), public)


class MiddlewareRewriteTests(unittest.IsolatedAsyncioTestCase):
    """中间件：可信时还原实际来源与外部协议，不可信时原样保留原始对端。"""

    async def _run(self, client, headers):
        seen = {}

        async def app(scope, receive, send):
            seen.update(client=scope.get("client"), scheme=scope.get("scheme"),
                        verdict=scope.get(proxy_trust.SCOPE_VERDICT_KEY),
                        original=scope.get(proxy_trust.SCOPE_ORIGINAL_CLIENT_KEY))

        middleware = proxy_trust.ProxyTrustMiddleware(app, networks=TRUSTED)
        await middleware(_scope(client, headers), _noop_receive, _noop_send)
        return seen

    async def test_trusted_gateway_rewrites_client_and_scheme(self):
        seen = await self._run(GATEWAY, {
            "x-forwarded-for": "fd00::42", "x-forwarded-proto": "https", "host": "nas.example.test"})
        self.assertEqual(seen["client"][0], "fd00::42")
        self.assertEqual(seen["scheme"], "https")
        self.assertEqual(seen["original"][0], "127.0.0.1")
        self.assertTrue(seen["verdict"].via_trusted_proxy)

    async def test_untrusted_peer_keeps_socket_client(self):
        seen = await self._run(PUBLIC_PEER, {
            "x-forwarded-for": "127.0.0.1", "x-forwarded-proto": "https"})
        self.assertEqual(seen["client"][0], "203.0.113.7")
        self.assertEqual(seen["scheme"], "http")
        self.assertTrue(seen["verdict"].untrusted_forwarded)


async def _noop_receive():
    return {"type": "http.request", "body": b"", "more_body": False}


async def _noop_send(message):
    pass


def _scope(client, headers: dict) -> dict:
    return {"type": "http", "client": client, "scheme": "http", "server": ("testserver", 80),
            "path": "/", "headers": [(name.encode(), value.encode())
                                     for name, value in headers.items()]}


class V1AccessContractTests(unittest.IsolatedAsyncioTestCase):
    """开放模式下 v1 R/C 档的来源收紧（P00 移交项）与受信代理的配置判定。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.app = _make_app(self.root, mode="open")
        self.addCleanup(self.app.state.http_transport.close)

    async def test_open_mode_rejects_public_and_forwarded_spoofed_peers(self):
        async with _client(self.app, PUBLIC_PEER) as client:
            response = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(response.status_code, 403)
        error = response.json()["error"]
        self.assertEqual(error["code"], "ACTION_DENIED")
        self.assertEqual(error["message_code"], "errors.pt.ops.openModeLocalOnly")
        async with _client(self.app, ("203.0.113.9", 53001),
                           headers={"x-forwarded-for": "fd00::42"}) as client:
            spoofed = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(spoofed.status_code, 403, "不可信转发头不得回退为直连管理请求")

    async def test_open_mode_allows_private_direct_and_trusted_proxy_peers(self):
        async with _client(self.app, PRIVATE_PEER) as client:
            response = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(response.status_code, 200)
        async with _client(self.app, GATEWAY, headers={
            "x-forwarded-for": "fd00::42", "host": "nas.example.test"}) as client:
            forwarded = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(forwarded.status_code, 200)

    async def test_tunnel_visitors_never_get_v1_access_in_open_mode(self):
        with patch("peach.routes_auth.tunnel_forwarded", return_value=True):
            async with _client(self.app, PRIVATE_PEER) as client:
                response = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(response.status_code, 403)

    async def test_config_tier_requires_flag_private_source_and_usable_chain(self):
        headers = {"x-forwarded-for": "fd00::42", "host": "nas.example.test"}
        async with _client(self.app, GATEWAY, headers=headers) as client:
            denied = await client.get("/api/v1/__pt_ops/config")
        self.assertEqual(denied.status_code, 403)
        self.assertEqual(denied.json()["error"]["message_code"], "errors.pt.ops.proxyConfigNotTrusted")
        with patch.dict("os.environ", {"PEACH_TRUST_PROXY_FOR_CONFIG": "1"}):
            async with _client(self.app, GATEWAY, headers=headers) as client:
                allowed = await client.get("/api/v1/__pt_ops/config")
                written = await client.post("/api/v1/__pt_ops/config")
        self.assertEqual(allowed.status_code, 200)
        self.assertEqual(written.status_code, 200)

    async def test_config_tier_rejects_public_actual_source_and_all_proxy_chain(self):
        with patch.dict("os.environ", {"PEACH_TRUST_PROXY_FOR_CONFIG": "1"}):
            async with _client(self.app, GATEWAY, headers={
                    "x-forwarded-for": "203.0.113.7", "host": "nas.example.test"}) as client:
                public = await client.get("/api/v1/__pt_ops/config")
            async with _client(self.app, GATEWAY, headers={
                    "x-forwarded-for": "127.0.0.1", "host": "nas.example.test"}) as client:
                chained = await client.get("/api/v1/__pt_ops/config")
        self.assertEqual(public.status_code, 403)
        self.assertEqual(chained.status_code, 403)

    async def test_config_tier_rejects_direct_peer_with_untrusted_forwarded_headers(self):
        """直连私网来源伪造转发头：R 档就拒绝（身份不可信），绝不回退为直连管理请求。"""
        async with _client(self.app, PRIVATE_PEER,
                           headers={"x-forwarded-for": "127.0.0.1"}) as client:
            read = await client.get("/api/v1/__pt_ops/read")
            config = await client.get("/api/v1/__pt_ops/config")
        self.assertEqual(read.status_code, 403)
        self.assertEqual(config.status_code, 403)
        codes = {read.json()["error"]["message_code"], config.json()["error"]["message_code"]}
        self.assertEqual(codes, {"errors.pt.ops.openModeLocalOnly"})

    async def test_config_tier_rejects_entry_conflict_against_registered_origin(self):
        with patch.dict("os.environ", {"PEACH_TRUST_PROXY_FOR_CONFIG": "1",
                                       "PEACH_EXTERNAL_ORIGIN": "https://peach.example.test"}):
            async with _client(self.app, GATEWAY, headers={
                    "x-forwarded-for": "fd00::42", "x-forwarded-proto": "https",
                    "x-forwarded-host": "other.example.test",
                    "host": "peach.example.test"}) as client:
                read = await client.get("/api/v1/__pt_ops/read")
                config = await client.get("/api/v1/__pt_ops/config")
        self.assertEqual(read.status_code, 200, "入口冲突只拒绝配置与引导，浏览不受影响")
        self.assertEqual(config.status_code, 403)
        self.assertEqual(config.json()["error"]["message_code"], "errors.pt.ops.configSourceUntrusted")

    async def test_trusted_gateway_list_supports_cidr_segments(self):
        with patch.dict("os.environ", {"FORWARDED_ALLOW_IPS": "192.0.2.0/24"}):
            async with _client(self.app, ("192.0.2.1", 54000), headers={
                "x-forwarded-for": "fd00::42", "host": "nas.example.test"}) as client:
                response = await client.get("/api/v1/__pt_ops/read")
        self.assertEqual(response.status_code, 200, "受信清单支持网段（第 11 章：最小网段）")

    async def test_password_mode_direct_access_keeps_session_authority(self):
        """密码模式直连：有效口令即管理会话；不可信转发头仍被来源校验拒绝。"""
        app = _make_app(self.root / "password", mode="password",
                        token="peach-test-access-token")
        self.addCleanup(app.state.http_transport.close)
        async with _client(app, PUBLIC_PEER) as client:
            response = await client.get("/api/v1/__pt_ops/read",
                                        params={"t": "peach-test-access-token"})
            config = await client.get("/api/v1/__pt_ops/config",
                                      params={"t": "peach-test-access-token"})
            spoofed = await client.get("/api/v1/__pt_ops/config",
                                       params={"t": "peach-test-access-token"},
                                       headers={"x-forwarded-for": "fd00::42"})
        self.assertEqual(response.status_code, 200, "密码模式的有效会话/口令仍可读取")
        self.assertEqual(config.status_code, 200,
                         "密码模式直连的配置权限由会话担保（第 11 章表格第一行）")
        self.assertEqual(spoofed.status_code, 403)
        self.assertEqual(spoofed.json()["error"]["message_code"], "errors.pt.ops.configSourceUntrusted")


class BootstrapAndCookieTests(unittest.IsolatedAsyncioTestCase):
    """受信反代下的首次引导与 HTTPS Cookie `Secure`/CSRF（第 11 章第 3 条）。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()

    async def test_first_setup_via_trusted_proxy_needs_the_explicit_switch(self):
        app = _make_app(self.root, mode="open", configured=False)
        self.addCleanup(app.state.http_transport.close)
        headers = {"x-forwarded-for": "fd00::42", "host": "nas.example.test"}
        with patch("peach.distribution.docker", return_value=True):
            async with _client(app, GATEWAY, headers=headers) as client:
                denied = await client.get("/api/first-setup-probe")
            with patch.dict("os.environ", {"PEACH_TRUST_PROXY_FOR_CONFIG": "1"}):
                async with _client(app, GATEWAY, headers=headers) as client:
                    allowed = await client.get("/api/first-setup-probe")
        self.assertEqual(denied.status_code, 403)
        self.assertTrue(denied.json().get("docker"), "首启期拒绝仍带 docker 标记")
        self.assertNotEqual(allowed.status_code, 403, "可信链 + 私网来源 + 开关放行首次引导")

    async def test_login_cookie_is_secure_behind_trusted_https_proxy(self):
        app = _make_app(self.root / "password", mode="password", token="peach-test-access-token")
        self.addCleanup(app.state.http_transport.close)
        proxy_headers = {"x-forwarded-for": "fd00::42", "x-forwarded-proto": "https",
                         "host": "nas.example.test", "origin": "https://nas.example.test",
                         "content-type": "application/x-www-form-urlencoded"}
        async with _client(app, GATEWAY, headers=proxy_headers) as client:
            response = await client.post("/login", data={
                "token": "correct-access-password", "days": "0", "next": "/"})
        self.assertEqual(response.status_code, 303, response.text)
        cookies = response.headers.get_list("set-cookie")
        session = next(cookie for cookie in cookies if cookie.startswith(access.COOKIE))
        self.assertIn("Secure", session, "可信链核准的 https 外部入口要让会话 Cookie 带 Secure")
        # 直连 http（未经代理）时不加 Secure。
        direct_headers = {"host": "nas.example.test", "origin": "http://nas.example.test",
                          "content-type": "application/x-www-form-urlencoded"}
        async with _client(app, PRIVATE_PEER, headers=direct_headers) as client:
            direct = await client.post("/login", data={
                "token": "correct-access-password", "days": "0", "next": "/"})
        self.assertEqual(direct.status_code, 303)
        direct_session = next(cookie for cookie in direct.headers.get_list("set-cookie")
                              if cookie.startswith(access.COOKIE))
        self.assertNotIn("Secure", direct_session)

    async def test_login_rejects_cross_origin_submissions_behind_proxy(self):
        app = _make_app(self.root / "csrf", mode="password", token="peach-test-access-token")
        self.addCleanup(app.state.http_transport.close)
        async with _client(app, GATEWAY, headers={
                "x-forwarded-for": "fd00::42", "x-forwarded-proto": "https",
                "host": "nas.example.test", "origin": "https://evil.example.test",
                "content-type": "application/x-www-form-urlencoded"}) as client:
            response = await client.post("/login", data={
                "token": "correct-access-password", "days": "0", "next": "/"})
        self.assertEqual(response.status_code, 403, "CSRF：外部 Origin 与核准入口不一致即拒绝")


class CompositionRootWiringTests(unittest.TestCase):
    """组合根注入契约：默认 app 即挂收紧后的鉴权器与逐请求来源校验器。"""

    def test_create_app_injects_the_pt_access_primitives(self):
        from peach import routes_auth
        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            app = _make_app(root)
            app.state.http_transport.close()
        self.assertIs(app.state.v1_authenticator, routes_auth.require_v1_access)
        self.assertIs(app.state.v1_verify_config_source, routes_auth.require_v1_config_source)


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
