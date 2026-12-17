"""T003 P00 契约底座的行为验收。

P00a：统一账本写连接的外键强制。每个写入口在首个事务前开启并回读
`PRAGMA foreign_keys`，孤儿写入必须被拒绝；旧库副本升级到当前结构后，
删除资产、合并实体与搬运个人记录不破坏外键。

P00b：`0061` 的 13 张 `pt_*` 表、分层删除规则、活跃行部分唯一索引、
回执幂等语义与 `/api/v1` 嵌套错误信封。

所有测试只用临时库与脱敏副本；外键违例一律用真实约束触发，不构造
「绕开约束再检查」的假验收。
"""
import json
import sqlite3
import time
import unittest
from contextlib import closing, contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory

from support.ledger import fresh_ledger

from peach import pt_receipts, pt_runtime, pt_types, scan, web_v1_common
from peach.api import create_app
from peach.config import PeachSettings
from peach.migrations import upgrade
from peach.repository import LedgerDatabase
from peach.user_messages import UserValueError


MIGRATIONS = Path(__file__).resolve().parents[1] / "migrations"

#: 旧库副本的起点：0044 引入实体归档与清理触发器，是外键分层必须兼容的最早形态。
LEGACY_BASELINE = "0044_"


def seed_legacy_rows(db: Path) -> None:
    """给旧结构填最小可核对数据：两个实体、两部资产、一条引用关系。"""
    with closing(sqlite3.connect(db)) as connection, connection:
        connection.execute(
            "INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at) "
            "VALUES(10,'performer','Alpha','alpha','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')")
        connection.execute(
            "INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at) "
            "VALUES(11,'performer','Beta','beta','2026-01-01T00:00:00.000Z','2026-01-01T00:00:00.000Z')")
        connection.executemany(
            "INSERT INTO asset(id,location,path,name,medium) VALUES(?,?,?,'one.mp4','video')",
            [(1, 'local', 'R:\\media\\one.mp4'), (2, 'local', 'R:\\media\\two.mp4')])
        connection.execute("INSERT INTO asset_entity(asset_id,entity_id,role,source) "
                           "VALUES(1,10,'performer','legacy-copy')")


def legacy_upgrade(directory: Path, name: str) -> Path:
    """只应用 `LEGACY_BASELINE` 之前的迁移，得到一份旧结构账本。"""
    below = directory / f"below-{name}"
    below.mkdir()
    for path in MIGRATIONS.glob('*.sql'):
        if path.name < LEGACY_BASELINE:
            (below / path.name).write_text(path.read_text(encoding='utf-8'), encoding='utf-8')
    db = directory / f"{name}.db"
    upgrade(db, below)
    return db


class ForeignKeyEnforcementTests(unittest.TestCase):
    """每个账本写入口都要在首个事务前开启并回读外键。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.db = fresh_ledger(self.root)

    def _orphan_insert_is_rejected(self, connection) -> None:
        with self.assertRaises(sqlite3.IntegrityError):
            connection.execute("INSERT INTO asset_tag(asset_id,tag) VALUES(99999,'orphan')")

    def test_ledger_write_transaction_enforces_foreign_keys(self):
        database = LedgerDatabase(self.db)
        with database.write_transaction() as connection:
            self.assertEqual(connection.execute("PRAGMA foreign_keys").fetchone()[0], 1)
            self._orphan_insert_is_rejected(connection)

    def test_scan_connection_enforces_foreign_keys(self):
        connection = scan._open_ledger(self.db)
        try:
            self.assertEqual(connection.execute("PRAGMA foreign_keys").fetchone()[0], 1)
            self._orphan_insert_is_rejected(connection)
        finally:
            connection.close()

    def test_ledger_write_helper_enforces_foreign_keys(self):
        from peach.repository import ledger_write
        with ledger_write(self.db) as connection:
            self.assertEqual(connection.execute("PRAGMA foreign_keys").fetchone()[0], 1)
            self._orphan_insert_is_rejected(connection)

    def test_organize_write_connection_enforces_foreign_keys(self):
        """旧整理入口自开的连接同样开启外键；它的完整性自检保持原语义。"""
        from types import SimpleNamespace
        from unittest import mock

        from peach import ledger_backups, web_organize

        contract = SimpleNamespace(db_path=self.db, candidate_root=self.root / 'candidates',
                                   cache_bust=lambda: None)
        seen = {}

        def work(connection):
            seen['foreign_keys'] = connection.execute("PRAGMA foreign_keys").fetchone()[0]
            self._orphan_insert_is_rejected(connection)
            return {}

        @contextmanager
        def fake_backup(_path, _root, _name):
            yield self.root / 'backup.db'

        with mock.patch.object(ledger_backups, 'organize_backup', fake_backup):
            web_organize._run_write(contract, 'job', work)
        self.assertEqual(seen['foreign_keys'], 1)


class ForeignKeyReportTests(unittest.TestCase):
    """只读外键诊断：干净库报空清单，真实违例按表列出，且诊断本身绝不写库。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.db = fresh_ledger(self.root)

    def test_clean_ledger_reports_no_violations(self):
        from peach.repository import foreign_key_report
        self.assertEqual(foreign_key_report(self.db), [])

    def test_report_lists_real_violations_without_touching_the_file(self):
        from peach.repository import foreign_key_report
        # 诊断要能看见「绕过统一写入口留下的孤儿」：用一条没开外键的连接制造。
        with closing(sqlite3.connect(self.db)) as connection:
            connection.execute("INSERT INTO asset_tag(asset_id,tag) VALUES(99999,'orphan')")
            connection.commit()
        before = self.db.read_bytes()
        violations = foreign_key_report(self.db)
        self.assertEqual([(row[0], row[2]) for row in violations], [("asset_tag", "asset")])
        self.assertEqual(self.db.read_bytes(), before)


class LegacyLibraryUpgradeTests(unittest.TestCase):
    """旧库副本升级到当前结构后，删除资产、合并实体与搬运个人记录都走统一写入口。"""

    def test_upgrade_then_delete_merge_and_rehome_keep_foreign_keys_intact(self):
        from peach import entities, personal_records, record_rehome
        from peach.repository import foreign_key_report

        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            db = legacy_upgrade(root, 'legacy')
            seed_legacy_rows(db)
            self.assertIn('0061', [m.version for m in upgrade(db, MIGRATIONS)])
            # 旧数据升完级不应产生新的外键违例。
            self.assertEqual(foreign_key_report(db), [])

            database = LedgerDatabase(db)
            with database.write_transaction() as connection:
                personal_records.delete_asset_rows(connection, [1])
            with closing(sqlite3.connect(db)) as connection:
                self.assertEqual(connection.execute("SELECT id FROM asset").fetchall(), [(2,)])
                self.assertFalse(connection.execute(
                    "SELECT 1 FROM asset_entity WHERE asset_id=1").fetchone())

            with database.write_transaction() as connection:
                entities.merge_entity(connection, target_id=10, source_id=11,
                                      source_name='Beta', alias_source='legacy-copy')
            with closing(sqlite3.connect(db)) as connection:
                self.assertEqual(connection.execute(
                    "SELECT id FROM entity WHERE id IN (10,11) ORDER BY id").fetchall(), [(10,)])

            with database.write_transaction() as connection:
                connection.execute("UPDATE asset SET disposal='vanished' WHERE id=2")
                connection.execute("INSERT INTO asset(id,location,path,name,medium) "
                                   "VALUES(3,'local','R:\\media\\new\\two.mp4','two.mp4','video')")
                record_rehome.move(connection, 2, 3, source='legacy-copy', rule='same-release')
            with closing(sqlite3.connect(db)) as connection:
                self.assertEqual(connection.execute("SELECT id FROM asset ORDER BY id").fetchall(), [(3,)])
            self.assertEqual(foreign_key_report(db), [])


STAMP = "2026-12-16T00:00:00.000Z"


class PtSchemaTests(unittest.TestCase):
    """`0061` 的表、分层删除规则、冻结枚举与部分唯一索引。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.db = fresh_ledger(self.tmp.name)
        self.connection = sqlite3.connect(self.db)
        self.connection.execute("PRAGMA foreign_keys=ON")
        self.addCleanup(self.connection.close)

    def _fixture(self) -> dict:
        """最小 PT 关系：连接、下载端、映射、观测、目标、任务，返回各表 id。"""
        execute = self.connection.execute
        execute("INSERT INTO pt_site_connection(site_id,kind,name,label,created_at,updated_at) "
                "VALUES('mteam','mteam','mt1','M-Team',?,?)", (STAMP, STAMP))
        execute("INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at) "
                "VALUES('qb1','qB','qbittorrent','http://192.0.2.10:8080',?,?)", (STAMP, STAMP))
        execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                "library_root_id,mode,created_at,updated_at) VALUES(1,1,'/downloads','sr1','lr1','hardlink',?,?)",
                (STAMP, STAMP))
        execute("INSERT INTO pt_release_observation(connection_id,remote_release_id,code_key,"
                "size_bytes,download_factor,promo_end_kind,observed_at,created_at) "
                "VALUES(1,'42','ABC-123',8589934592,'0','fixed',?,?)", (STAMP, STAMP))
        execute("INSERT INTO pt_target(library_id,code_key,edition_goal,target_state,created_at,updated_at) "
                "VALUES('lib1','ABC-123','default','waiting_match',?,?)", (STAMP, STAMP))
        execute("INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,ownership,"
                "download_state,seeding_state,observed_at,created_at,updated_at) "
                "VALUES(1,1,'HASH0001','peach_managed','pending','not_ready',?,?,?)", (STAMP, STAMP, STAMP))
        return {"connection": 1, "downloader": 1, "mapping": 1, "observation": 1,
                "target": 1, "task": 1}

    def test_dispatch_and_import_tables_extend_pt_catalog(self):
        """首次安装和升级均须提供接管绑定及切换归属。"""
        tables = {row[0] for row in self.connection.execute(
            "SELECT name FROM sqlite_schema WHERE type='table' AND name LIKE 'pt_%'")}
        self.assertEqual(tables, {
            "pt_site_connection", "pt_downloader", "pt_path_mapping", "pt_release_observation",
            "pt_target", "pt_download_intent", "pt_client_task", "pt_task_file",
            "pt_organization_plan", "pt_subscription_rule", "pt_subscription_decision",
            "pt_request_receipt", "pt_asset_visibility", "pt_dispatch_binding", "pt_import_binding"})

    def test_control_binding_requires_existing_task_and_mapping(self):
        """导入授权必须指向真实任务与映射，冻结之后才允许显式换代。"""
        self._fixture()
        con = self.connection
        con.execute("INSERT INTO pt_import_binding VALUES(1,1,'{}',?,?)", (STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            con.execute("INSERT INTO pt_import_binding VALUES(2,1,'{}',?,?)", (STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            con.execute("INSERT INTO pt_dispatch_binding VALUES('lib1','web','qbittorrent',1,1,1,'both',1,?,'{}')",
                        (STAMP,))
        indexes = list(con.execute("PRAGMA index_list('pt_download_intent')"))
        self.assertTrue(any(row[1] == 'pt_download_intent_legacy' and row[2] and row[4] for row in indexes))

    def test_every_pt_foreign_key_declares_a_delete_rule(self):
        rules = {}
        for (table,) in self.connection.execute(
                "SELECT name FROM sqlite_schema WHERE type='table' AND name LIKE 'pt_%'"):
            for row in self.connection.execute(f'PRAGMA foreign_key_list("{table}")'):
                rules[(table, row[3])] = (row[2], row[6])
        self.assertTrue(rules)
        undeclared = {key for key, value in rules.items() if value[1] == "NO ACTION"}
        self.assertEqual(undeclared, set())
        old_core = {"asset", "entity", "want_item", "task_run", "download_task"}
        restricting = {key for key, value in rules.items() if value[0] in old_core and value[1] == "RESTRICT"}
        self.assertEqual(restricting, set())
        self.assertEqual(rules[("pt_asset_visibility", "asset_id")], ("asset", "CASCADE"))
        self.assertEqual(rules[("pt_task_file", "asset_id")], ("asset", "SET NULL"))
        self.assertEqual(rules[("pt_target", "entity_id")], ("entity", "SET NULL"))
        self.assertEqual(rules[("pt_subscription_rule", "entity_id")], ("entity", "SET NULL"))
        self.assertEqual(rules[("pt_request_receipt", "run_id")], ("task_run", "SET NULL"))

    def _check_accepts_only(self, table, column, valid, invalid, base_row):
        for value in valid:
            row = {**base_row, column: value}
            columns = ",".join(row)
            with self.connection:
                self.connection.execute(
                    f"INSERT INTO {table}({columns}) VALUES({','.join('?' * len(row))})",
                    tuple(row.values()))
            self.connection.execute(
                f"DELETE FROM {table} WHERE rowid=(SELECT max(rowid) FROM {table})")
        for value in invalid:
            row = {**base_row, column: value}
            columns = ",".join(row)
            with self.assertRaises(sqlite3.IntegrityError):
                self.connection.execute(
                    f"INSERT INTO {table}({columns}) VALUES({','.join('?' * len(row))})",
                    tuple(row.values()))

    def test_frozen_enums_are_enforced_by_sql(self):
        """六组冻结枚举（除派生的 metadata_state）逐值插入通过、越值被拒。"""
        self._fixture()
        intent = {"target_id": 1, "downloader_id": 1, "downloader_generation": 1,
                  "submission_state": "queued", "strategy": "hardlink",
                  "created_at": STAMP, "updated_at": STAMP}
        self._check_accepts_only(
            "pt_download_intent", "submission_state",
            [state.value for state in pt_types.SubmissionState],
            ["pending", "submitted_and_forgotten", "queued_up"], intent)
        task = {"downloader_id": 1, "downloader_generation": 1, "info_hash": "HASH0002",
                "ownership": "peach_managed", "download_state": "downloading",
                "seeding_state": "seeding", "observed_at": STAMP,
                "created_at": STAMP, "updated_at": STAMP}
        self._check_accepts_only(
            "pt_client_task", "download_state",
            [state.value for state in pt_types.DownloadState], ["finished", "paused "], task)
        task = {**task, "info_hash": "HASH0003"}
        self._check_accepts_only(
            "pt_client_task", "seeding_state",
            [state.value for state in pt_types.SeedingState], ["seeding_hard"], task)
        self._check_accepts_only(
            "pt_client_task", "ownership",
            [state.value for state in pt_types.Ownership], ["adopted"], task)
        target = {"library_id": "lib2", "code_key": "KEY-1", "target_state": "review",
                  "created_at": STAMP, "updated_at": STAMP}
        self._check_accepts_only(
            "pt_target", "target_state",
            [state.value for state in pt_types.TargetState], ["satisfied!", "waiting"], target)
        plan = {"client_task_id": 1, "mapping_id": 1, "strategy": "copy",
                "organization_state": "planned", "items_json": "[]",
                "created_at": STAMP, "updated_at": STAMP}
        self._check_accepts_only(
            "pt_organization_plan", "organization_state",
            [state.value for state in pt_types.OrganizationState], ["organizing"], plan)
        receipt = {"actor": "owner", "operation": "probe", "idempotency_key": "k" * 16,
                   "request_digest": "d" * 64, "response_json": "{}", "state": "pending",
                   "created_at": STAMP}
        self._check_accepts_only(
            "pt_request_receipt", "state",
            [state.value for state in pt_types.OperationState], ["partial_success"], receipt)

    def test_client_task_generation_archives_keep_history_and_unique_active(self):
        """同端同哈希归档三次保留三行历史；已有活跃代时再建活跃行失败。"""
        self._fixture()

        def insert_active(hash_value):
            self.connection.execute(
                "INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,ownership,"
                "download_state,seeding_state,observed_at,created_at,updated_at) "
                "VALUES(1,1,?,'peach_managed','pending','not_ready',?,?,?)",
                (hash_value, STAMP, STAMP, STAMP))

        for generation in range(3):
            insert_active("HASHGEN")
            self.connection.execute(
                "UPDATE pt_client_task SET active_flag=0 WHERE active_flag=1 AND info_hash='HASHGEN'")
        insert_active("HASHGEN")
        with self.assertRaises(sqlite3.IntegrityError):
            insert_active("HASHGEN")
        rows = self.connection.execute(
            "SELECT active_flag,count(*) FROM pt_client_task WHERE info_hash='HASHGEN' "
            "GROUP BY active_flag").fetchall()
        self.assertEqual(sorted(rows), [(0, 3), (1, 1)])
        # 旧下载任务的映射行按非空值唯一，防止同一条旧任务被镜像两次。
        self.connection.execute(
            "INSERT INTO download_task(id,provider,source_uri,target,state,updated_at) "
            "VALUES(7,'magnet','magnet:?xt=1','/downloads','seeding',?)", (STAMP,))
        self.connection.execute(
            "INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,ownership,"
            "download_state,seeding_state,observed_at,legacy_download_task_id,created_at,updated_at) "
            "VALUES(1,1,'HASHLEGACY','adopted_observe','completed','stopped',?,7,?,?)",
            (STAMP, STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            self.connection.execute(
                "INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,ownership,"
                "download_state,seeding_state,observed_at,legacy_download_task_id,created_at,updated_at) "
                "VALUES(1,1,'HASHLEGACY2','adopted_observe','completed','stopped',?,7,?,?)",
                (STAMP, STAMP, STAMP))

    def _insert_intent(self, *, state, info_hash=None, submit_attempt_id=None, target_id=1):
        self.connection.execute(
            "INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,"
            "submission_state,strategy,info_hash,submit_attempt_id,created_at,updated_at) "
            "VALUES(?,1,1,?,'index_in_place',?,?,?,?)",
            (target_id, state, info_hash, submit_attempt_id, STAMP, STAMP))
        return self.connection.execute("SELECT max(id) FROM pt_download_intent").fetchone()[0]

    def test_intent_target_occupancy_follows_the_state_set(self):
        self._fixture()
        first = self._insert_intent(state="queued")
        with self.assertRaises(sqlite3.IntegrityError):
            self._insert_intent(state="submitting")
        # pending_confirm 不占目标：与占用中的意图并存。
        second = self._insert_intent(state="pending_confirm")
        self.connection.execute("UPDATE pt_download_intent SET submission_state='cancelled' WHERE id=?", (first,))
        third = self._insert_intent(state="queued")
        self.connection.execute("DELETE FROM pt_download_intent WHERE id IN (?,?)", (second, third))

    def test_intent_hash_occupancy_covers_submitting_and_attempted_blocked(self):
        self._fixture()
        for index in (2, 3):
            self.connection.execute(
                "INSERT INTO pt_target(library_id,code_key,edition_goal,target_state,created_at,updated_at) "
                "VALUES(?,?, 'default','review',?,?)", (f"lib{index}", f"KEY-{index}", STAMP, STAMP))
        self._insert_intent(state="submitting", info_hash="HASHSUB", submit_attempt_id="a1")
        with self.assertRaises(sqlite3.IntegrityError):
            self._insert_intent(state="submit_unknown", info_hash="HASHSUB", submit_attempt_id="a2", target_id=2)
        # blocked 无提交尝试不占哈希。
        self._insert_intent(state="blocked", info_hash="HASHSUB2", target_id=2)
        # blocked 且已有提交尝试：占用同端同哈希。
        with self.assertRaises(sqlite3.IntegrityError):
            self._insert_intent(state="blocked", info_hash="HASHSUB", submit_attempt_id="a3", target_id=3)

    def test_task_file_requires_task_and_keeps_unique_index(self):
        self._fixture()
        self.connection.execute(
            "INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
            "created_at,updated_at) VALUES(1,0,'a/b.mp4','/downloads/a/b.mp4',?,?)", (STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            self.connection.execute(
                "INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                "created_at,updated_at) VALUES(1,0,'a/c.mp4','/downloads/a/c.mp4',?,?)", (STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            self.connection.execute(
                "INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                "created_at,updated_at) VALUES(999,0,'a/b.mp4','/downloads/a/b.mp4',?,?)", (STAMP, STAMP))

    def test_subscription_pending_decisions_dedupe_per_rule_revision(self):
        self._fixture()
        self.connection.execute(
            "INSERT INTO pt_subscription_rule(connection_id,kind,rule_json,created_at,updated_at) "
            "VALUES(1,'performer','{}',?,?)", (STAMP, STAMP))
        self.connection.execute(
            "INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,outcome,reason_code,"
            "decided_at,created_at) VALUES(1,1,'mteam:42:v1','pending','matched',?,?)", (STAMP, STAMP))
        with self.assertRaises(sqlite3.IntegrityError):
            self.connection.execute(
                "INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,outcome,reason_code,"
                "decided_at,created_at) VALUES(1,1,'mteam:42:v1','pending','matched',?,?)", (STAMP, STAMP))
        # 已定条目与待处理并存；新版本规则的待处理项不受旧版本约束。
        self.connection.execute(
            "INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,outcome,reason_code,"
            "decided_at,created_at) VALUES(1,1,'mteam:42:v1','skipped','promoUnknown',?,?)", (STAMP, STAMP))
        self.connection.execute(
            "INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,outcome,reason_code,"
            "decided_at,created_at) VALUES(1,2,'mteam:42:v1','pending','matched',?,?)", (STAMP, STAMP))

    def test_visibility_revision_bumps_only_on_insert_and_delete(self):
        self.connection.execute(
            "INSERT INTO asset(id,location,path,name,medium) VALUES(50,'local','R:\\m\\a.mp4','a.mp4','video')")
        revision = lambda: self.connection.execute(
            "SELECT n FROM ledger_revision WHERE tbl='pt_asset_visibility'").fetchone()[0]
        self.connection.execute(
            "INSERT INTO pt_asset_visibility(asset_id,hidden_reason,hidden_at) VALUES(50,'test',?)", (STAMP,))
        first = revision()
        # 重复隐藏：行已在，INSERT OR IGNORE 静默落空，修订不递增（第 09 章）。
        self.connection.execute(
            "INSERT OR IGNORE INTO pt_asset_visibility(asset_id,hidden_reason,hidden_at) VALUES(50,'test',?)",
            (STAMP,))
        self.assertEqual(revision(), first)
        # 隐藏理由修正是可见性相关变化：UPDATE 递增一次。
        self.connection.execute("UPDATE pt_asset_visibility SET hidden_reason='cleanup' WHERE asset_id=50")
        self.assertEqual(revision(), first + 1)
        self.connection.execute("DELETE FROM pt_asset_visibility WHERE asset_id=50")
        self.assertEqual(revision(), first + 2)
        self.connection.execute(
            "INSERT INTO pt_asset_visibility(asset_id,hidden_reason,hidden_at) VALUES(50,'test',?)", (STAMP,))
        self.assertEqual(revision(), first + 3)
        # 资产删除时级联清掉隐藏行，并同步递增可见性修订。
        self.connection.execute("DELETE FROM asset WHERE id=50")
        self.assertEqual(revision(), first + 4)
        self.assertFalse(self.connection.execute(
            "SELECT 1 FROM pt_asset_visibility WHERE asset_id=50").fetchone())


class ReceiptTests(unittest.TestCase):
    """`pt_receipts`：幂等键校验、重放判定、保留清理与 run 解绑。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.db = fresh_ledger(self.tmp.name)
        self.connection = sqlite3.connect(self.db)
        self.connection.row_factory = sqlite3.Row
        self.connection.execute("PRAGMA foreign_keys=ON")
        self.addCleanup(self.connection.close)

    def test_key_validation_bounds_and_charset(self):
        for bad in ("short", "x" * 15, "x" * 129, "has space" + "x" * 10, "有中文" * 8):
            with self.assertRaises(pt_types.V1Error):
                pt_receipts.validate_idempotency_key(bad)
        self.assertEqual(pt_receipts.validate_idempotency_key("a" * 16), "a" * 16)
        self.assertEqual(pt_receipts.validate_idempotency_key("z" * 128), "z" * 128)

    def test_accept_replays_same_digest_and_rejects_different_params(self):
        digest = pt_receipts.request_digest("intents.create", {"target": "T1"})
        first = pt_receipts.accept(self.connection, actor="owner", operation="intents.create",
                                   idempotency_key="k" * 16, digest=digest, response={"intent_id": "I7"},
                                   now=STAMP)
        replay = pt_receipts.accept(self.connection, actor="owner", operation="intents.create",
                                    idempotency_key="k" * 16, digest=digest, response={"intent_id": "I7"},
                                    now=STAMP)
        self.assertEqual(first["id"], replay["id"])
        self.assertEqual(replay["response_json"], '{"intent_id": "I7"}')
        other = pt_receipts.request_digest("intents.create", {"target": "T2"})
        with self.assertRaises(pt_types.V1Error) as raised:
            pt_receipts.accept(self.connection, actor="owner", operation="intents.create",
                               idempotency_key="k" * 16, digest=other, response={"intent_id": "I8"},
                               now=STAMP)
        self.assertEqual(raised.exception.reason, pt_types.KEY_REUSED)

    def test_cleanup_keeps_undecided_and_unexpired_receipts(self):
        digest = pt_receipts.request_digest("probe", {})
        keep = pt_receipts.accept(self.connection, actor="owner", operation="probe",
                                  idempotency_key="k" * 16, digest=digest, response={}, now=STAMP)
        done = pt_receipts.accept(self.connection, actor="owner", operation="probe",
                                  idempotency_key="j" * 16, digest=digest, response={}, now=STAMP)
        pt_receipts.finalize(self.connection, done["id"], state=pt_types.OperationState.SUCCEEDED)
        undecided = pt_receipts.accept(self.connection, actor="owner", operation="probe",
                                       idempotency_key="u" * 16, digest=digest, response={}, now=STAMP)
        pt_receipts.finalize(self.connection, undecided["id"], state=pt_types.OperationState.UNKNOWN)
        removed = pt_receipts.cleanup(self.connection, now="2999-01-01T00:00:00.000Z")
        self.assertEqual(removed, 1)
        survivors = {row["idempotency_key"] for row in self.connection.execute(
            "SELECT idempotency_key FROM pt_request_receipt")}
        self.assertEqual(survivors, {"k" * 16, "u" * 16})
        self.assertIsNone(keep["finalized_at"])

    def test_finalize_honours_the_explicit_now_for_the_30_day_boundary(self):
        """终态时间由调用方给定：expires_at 与 finalized_at 严格相差保留期。"""
        moment = "2026-06-01T00:00:00.000Z"
        digest = pt_receipts.request_digest("probe", {})
        receipt = pt_receipts.accept(self.connection, actor="owner", operation="probe",
                                     idempotency_key="k" * 16, digest=digest, response={}, now=STAMP)
        pt_receipts.finalize(self.connection, receipt["id"],
                             state=pt_types.OperationState.SUCCEEDED, now=moment)
        row = pt_receipts.find(self.connection, "owner", "probe", "k" * 16)
        self.assertEqual(row["finalized_at"], moment)
        self.assertEqual(row["expires_at"], "2026-07-01T00:00:00.000Z")
        # 差 1 毫秒不清理；到点即清理。
        self.assertEqual(pt_receipts.cleanup(
            self.connection, now="2026-06-30T23:59:59.999Z"), 0)
        self.assertEqual(pt_receipts.cleanup(
            self.connection, now="2026-07-01T00:00:00.000Z"), 1)

    def test_run_deletion_nulls_the_reference_but_keeps_the_snapshot(self):
        self.connection.execute(
            "INSERT INTO task_run(id,task_key,trigger,status,finished_at) VALUES(5,'probe','manual','succeeded',?)",
            (STAMP,))
        digest = pt_receipts.request_digest("probe", {})
        receipt = pt_receipts.accept(self.connection, actor="owner", operation="probe",
                                     idempotency_key="k" * 16, digest=digest,
                                     response={"items": [1, 2]}, now=STAMP)
        pt_receipts.bind_run(self.connection, receipt["id"], 5)
        self.connection.commit()
        self.connection.execute("DELETE FROM task_run WHERE id=5")
        row = pt_receipts.find(self.connection, "owner", "probe", "k" * 16)
        self.assertIsNone(row["run_id"])
        self.assertEqual(json.loads(row["response_json"]), {"items": [1, 2]})

    def test_operation_ids_are_opaque_and_unique(self):
        ids = {pt_receipts.issue_operation_id() for _ in range(200)}
        self.assertEqual(len(ids), 200)
        for value in ids:
            self.assertTrue(value.startswith("op_"))
            self.assertEqual(len(value), 3 + 26)
            self.assertTrue(all(char in "0123456789ABCDEFGHJKMNPQRSTVWXYZ" for char in value[3:]))


class EnumParityTests(unittest.TestCase):
    """枚举三方一致性：pt_types ↔ v1-enums.json（SQL 一侧由 PtSchemaTests 覆盖）。"""

    def test_python_enums_match_the_shared_frontend_baseline(self):
        path = Path(__file__).resolve().parents[1] / "frontend/src/api/v1-enums.json"
        baseline = json.loads(path.read_text(encoding="utf-8"))
        expected = {name: [state.value for state in cls]
                    for name, cls in {**pt_types.FROZEN_ENUMS, **pt_types.AUXILIARY_ENUMS}.items()}
        self.assertEqual(baseline, expected)


class TicketAndRevisionTests(unittest.TestCase):
    """一次性确认票据与乐观锁修订校验。"""

    def test_ticket_is_single_use_and_bound(self):
        tickets = web_v1_common.ConfirmationTickets()
        token = tickets.issue("owner", "task:9:remove_keep_files", "digest-a")
        self.assertTrue(tickets.consume(token, "owner", "task:9:remove_keep_files", "digest-a"))
        self.assertFalse(tickets.consume(token, "owner", "task:9:remove_keep_files", "digest-a"))
        # 绑定不符（错参数 / 错主体）不烧毁票据：持正确参数的那次调用仍可消费。
        other = tickets.issue("owner", "task:9:remove_keep_files", "digest-a")
        self.assertFalse(tickets.consume(other, "owner", "task:9:remove_keep_files", "digest-b"))
        self.assertFalse(tickets.consume(other, "attacker", "task:9:remove_keep_files", "digest-a"))
        self.assertTrue(tickets.consume(other, "owner", "task:9:remove_keep_files", "digest-a"))

    def test_ticket_expires(self):
        tickets = web_v1_common.ConfirmationTickets(ttl=0.0)
        token = tickets.issue("owner", "scope", "digest")
        time.sleep(0.01)
        self.assertFalse(tickets.consume(token, "owner", "scope", "digest"))

    def test_expect_revision_rejects_stale_values(self):
        self.assertEqual(web_v1_common.expect_revision(7, 7), 7)
        for stale in (None, 6, 8):
            with self.assertRaises(pt_types.V1Error) as raised:
                web_v1_common.expect_revision(stale, 7)
            self.assertEqual(raised.exception.reason, pt_types.REVISION_CONFLICT)
            self.assertEqual(raised.exception.current_revision, 7)

    def test_opaque_ids_carry_the_expected_shape(self):
        for prefix in ("req_", "op_", "cfm_"):
            value = pt_types.opaque_id(prefix)
            self.assertEqual(len(value), len(prefix) + 26)
            self.assertEqual(value[:len(prefix)], prefix)


def _probe_router():
    """局部探针路由：异常信封、依赖与校验分支都要走真实路由。

    探针只挂进本测试自建的 app，绝不动 `web_v1_common.v1_router` 这个模块级
    单例——它被同进程的其他测试（如 `RouteAuthContractTests` 的守卫扫描）共享，
    残留的探针路由会把它们打红。
    """
    from fastapi import APIRouter, Depends

    router = APIRouter(prefix="/api/v1")

    @router.get("/__pt_foundation/ok")
    def _probe_ok():
        return {"ok": True}

    @router.post("/__pt_foundation/user-error")
    def _probe_user_error():
        raise pt_types.V1Error(pt_types.KEY_REUSED, status_code=409)

    @router.post("/__pt_foundation/legacy-error")
    def _probe_legacy_error():
        raise UserValueError("errors.pt.notFound", status_code=404)

    @router.post("/__pt_foundation/validate")
    def _probe_validate(body: pt_types.VisibilityRequest):
        return {"hidden": body.hidden}

    @router.post("/__pt_foundation/boom")
    def _probe_boom():
        raise RuntimeError("boom")

    @router.get("/__pt_foundation/write")
    def _probe_write(_: None = Depends(web_v1_common.require_v1_write)):
        return {"ok": True}

    @router.get("/__pt_foundation/config")
    def _probe_config_get(_: None = Depends(web_v1_common.require_v1_config)):
        return {"ok": True}

    @router.post("/__pt_foundation/config")
    def _probe_config_post(_: None = Depends(web_v1_common.require_v1_config)):
        return {"ok": True}

    return router


class V1EnvelopeTests(unittest.IsolatedAsyncioTestCase):
    """`/api/v1` 嵌套错误信封：异常、参数校验、未知路径、迁移闸门与首启闸门。"""

    @classmethod
    def setUpClass(cls):
        cls.tmp = TemporaryDirectory()
        cls.root = Path(cls.tmp.name).resolve()
        # 组合根按 `web_v1_common.v1_router` 挂载业务路由：换入局部探针路由再建 app，
        # 探针就进入真实的挂载顺序（先于兜底与旧 catch-all），全局单例零残留。
        original_router = web_v1_common.v1_router
        web_v1_common.v1_router = _probe_router()
        try:
            cls.app = create_app(PeachSettings(
                configured=True, db_path=fresh_ledger(cls.root), follow_state_root=cls.root / "state"))
        finally:
            web_v1_common.v1_router = original_router
        # 鉴权走注入点：这里只验证信封与依赖分层，登录路径由 routes_auth 自己的测试守。
        cls.app.state.v1_authenticator = lambda request: None

    @classmethod
    def tearDownClass(cls):
        cls.app.state.http_transport.close()
        cls.tmp.cleanup()

    def client(self, **kwargs):
        import httpx
        return httpx.AsyncClient(transport=httpx.ASGITransport(
            app=self.app, raise_app_exceptions=False), base_url="http://testserver", **kwargs)

    async def test_unknown_v1_path_returns_nested_not_found(self):
        async with self.client() as client:
            response = await client.get("/api/v1/definitely-not-a-route")
        self.assertEqual(response.status_code, 404)
        error = response.json()["error"]
        self.assertEqual(error["code"], "NOT_FOUND")
        self.assertEqual(error["message_code"], "errors.pt.notFound")
        self.assertEqual(error["retryable"], False)
        self.assertTrue(error["request_id"].startswith("req_"))
        self.assertEqual(len(error["request_id"]), 30)

    async def test_v1_error_carries_reason_and_fields(self):
        async with self.client() as client:
            response = await client.post("/api/v1/__pt_foundation/user-error")
        self.assertEqual(response.status_code, 409)
        error = response.json()["error"]
        self.assertEqual(error["code"], "KEY_REUSED")
        self.assertEqual(error["message_code"], "errors.pt.keyReused")
        self.assertEqual(error["retryable"], False)

    async def test_legacy_user_facing_error_is_wrapped_by_status(self):
        async with self.client() as client:
            response = await client.post("/api/v1/__pt_foundation/legacy-error")
        self.assertEqual(response.status_code, 404)
        error = response.json()["error"]
        self.assertEqual(error["code"], "NOT_FOUND")
        self.assertEqual(error["message_code"], "errors.pt.notFound")

    async def test_validation_error_returns_nested_invalid_input(self):
        async with self.client() as client:
            response = await client.post("/api/v1/__pt_foundation/validate", json={"reason": "x"})
            ok = await client.post("/api/v1/__pt_foundation/validate", json={"hidden": True, "reason": "x"})
        self.assertEqual(response.status_code, 422)
        error = response.json()["error"]
        self.assertEqual(error["code"], "INVALID_INPUT")
        self.assertEqual(ok.status_code, 200)

    async def test_unknown_exception_returns_nested_internal_error_with_id(self):
        async with self.client() as client:
            response = await client.post("/api/v1/__pt_foundation/boom")
        self.assertEqual(response.status_code, 500)
        error = response.json()["error"]
        self.assertEqual(error["code"], "INTERNAL_ERROR")
        self.assertTrue(response.headers.get("X-Peach-Error-ID"))

    async def test_old_api_shape_is_unchanged(self):
        async with self.client() as client:
            response = await client.get("/api/definitely-not-a-route")
        body = response.json()
        self.assertNotIsInstance(body.get("error"), dict, "旧接口的 error 仍是字符串形态")

    async def test_migration_gate_branches_per_path(self):
        from peach.api import LedgerMigration
        previous = self.app.state.ledger_migration
        migration = LedgerMigration()
        migration.begin()
        self.app.state.ledger_migration = migration
        try:
            async with self.client() as client:
                v1 = await client.get("/api/v1/__pt_foundation/ok")
                legacy = await client.get("/api/items")
        finally:
            self.app.state.ledger_migration = previous
        self.assertEqual(v1.status_code, 503)
        self.assertEqual(v1.json()["error"]["message_code"], "api.ledger.migrating")
        self.assertEqual(v1.headers.get("Retry-After"), "5")
        self.assertEqual(legacy.status_code, 503)
        self.assertNotIsInstance(legacy.json().get("error"), dict)
        self.assertEqual(legacy.json().get("ledger_migration"), "running")

    async def test_first_setup_denial_uses_the_envelope_on_v1(self):
        from unittest import mock

        from peach import distribution
        with TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            app = create_app(PeachSettings(configured=False, db_path=root / "ledger.db",
                                           follow_state_root=root / "state"))
            app.state.v1_authenticator = lambda request: None
            import httpx
            async with httpx.AsyncClient(transport=httpx.ASGITransport(
                    app=app, raise_app_exceptions=False), base_url="http://testserver") as client:
                with mock.patch.object(distribution, "docker", lambda: True), \
                        mock.patch("peach.api.local_client", lambda request: False):
                    v1 = await client.post("/api/v1/anything")
                    legacy = await client.post("/api/anything")
            app.state.http_transport.close()
        self.assertEqual(v1.status_code, 403)
        self.assertEqual(v1.json()["error"]["message_code"], "setup.firstAccessDenied")
        self.assertEqual(legacy.status_code, 403)
        self.assertNotIsInstance(legacy.json().get("error"), dict)

    async def test_write_dependency_rejects_read_only_replicas(self):
        from types import SimpleNamespace
        self.app.state.sync = SimpleNamespace(read_only=True)
        try:
            async with self.client() as client:
                denied = await client.get("/api/v1/__pt_foundation/write")
        finally:
            self.app.state.sync = None
        self.assertEqual(denied.status_code, 409)
        self.assertEqual(denied.json()["error"]["code"], "READ_ONLY_REPLICA")

    async def test_config_dependency_denies_until_a_per_request_verifier_exists(self):
        # P02 起组合根默认注入 routes_auth.require_v1_config_source；这里先摘掉
        # 注入，验证「校验器缺失一律拒绝」的收紧语义仍然成立，再复原。
        injected = getattr(self.app.state, "v1_verify_config_source", None)
        if injected is not None:
            del self.app.state.v1_verify_config_source
        try:
            async with self.client() as client:
                denied = await client.get("/api/v1/__pt_foundation/config")
        finally:
            if injected is not None:
                self.app.state.v1_verify_config_source = injected
        self.assertEqual(denied.status_code, 403)
        self.assertEqual(denied.json()["error"]["code"], "CONFIG_SOURCE_UNVERIFIED")
        # 注入的校验器按请求执行；这里用一个只认特定路径参数的桩证明它真的被调用。
        calls = []

        def verifier(request):
            calls.append(request.url.path)
            if request.headers.get("x-test-source") != "lan":
                raise pt_types.V1Error(pt_types.ACTION_DENIED, status_code=403)

        self.app.state.v1_verify_config_source = verifier
        try:
            async with self.client() as client:
                untrusted = await client.get("/api/v1/__pt_foundation/config",
                                             headers={"x-test-source": "tunnel"})
                allowed = await client.get("/api/v1/__pt_foundation/config",
                                           headers={"x-test-source": "lan"})
        finally:
            del self.app.state.v1_verify_config_source
        if injected is not None:
            self.app.state.v1_verify_config_source = injected
        self.assertEqual(untrusted.status_code, 403)
        self.assertEqual(untrusted.json()["error"]["code"], "ACTION_DENIED")
        self.assertEqual(allowed.status_code, 200)
        self.assertEqual(calls, ["/api/v1/__pt_foundation/config"] * 2)

    async def test_config_reads_pass_on_read_only_replicas_but_writes_do_not(self):
        from types import SimpleNamespace

        self.app.state.v1_verify_config_source = lambda request: None
        self.app.state.sync = SimpleNamespace(read_only=True)
        try:
            async with self.client() as client:
                listing = await client.get("/api/v1/__pt_foundation/config")
                mutation = await client.post("/api/v1/__pt_foundation/config")
        finally:
            self.app.state.sync = None
            del self.app.state.v1_verify_config_source
        # C 级只读 GET 不吃 READ_ONLY_REPLICA（第 15 章：仅变更/探测/接管 POST 须过 W）。
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(mutation.status_code, 409)
        self.assertEqual(mutation.json()["error"]["code"], "READ_ONLY_REPLICA")

    async def test_runtime_lifecycle_slots_run_with_the_app(self):
        pt_runtime.stop()
        async with self.app.router.lifespan_context(self.app):
            self.assertTrue(pt_runtime.started())
        self.assertFalse(pt_runtime.started())
        # 插槽可重入：未启动时 stop 是空操作，重复 start 不重复初始化。
        pt_runtime.stop()
        pt_runtime.start(self.app.state)
        pt_runtime.start(self.app.state)
        self.assertTrue(pt_runtime.started())
        pt_runtime.stop()


if __name__ == "__main__":
    unittest.main()
