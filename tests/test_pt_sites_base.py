"""`pt_sites.base` 的行为验收：脱敏、预算账本、分页护栏与错误信封映射。

V14 相关：凭据（x-api-key、passkey、签名 URL）在日志与异常文本中零泄露；
预算窗口滚动记账可持久化（重启不清零）。
"""
from __future__ import annotations

import unittest

from peach.interface_text import text
from peach.pt_types import ConnectionKind
from peach.pt_sites import base
from peach.pt_sites.base import (
    USER_AGENT,
    BudgetLedger,
    BudgetWindow,
    PagingMonitor,
    SiteAdapter,
    SiteAuthError,
    SiteCredentialMissing,
    SiteRateLimited,
    redact_headers,
    redact_text,
    redact_url,
    utc_now_text,
)

HOUR_MS = 3600 * 1000
DAY_MS = 24 * HOUR_MS


class RedactionTests(unittest.TestCase):
    def test_url_redaction_drops_query_and_userinfo(self):
        signed = "https://dl.example-test.net/file?token=abcdef0123456789&user=bob"
        self.assertEqual(redact_url(signed), "https://dl.example-test.net/file")
        with_user = "https://bob:secret@host.example-test.net/path"
        self.assertEqual(redact_url(with_user), "https://host.example-test.net/path")
        self.assertEqual(redact_url("not a url"), "<no-scheme>")

    def test_text_redaction_masks_known_secrets_and_url_credentials(self):
        secrets = ["kwin-secret-api-key-value"]
        raw = ("request to https://api.example-test.net/x?apikey=kwin-secret-api-key-value "
               "with key kwin-secret-api-key-value and passkey=Zx9TopSecret")
        masked = redact_text(raw, secrets)
        self.assertNotIn("kwin-secret-api-key-value", masked)
        self.assertNotIn("Zx9TopSecret", masked)
        self.assertIn("apikey=[redacted]", masked)
        self.assertIn("passkey=[redacted]", masked)

    def test_headers_redaction_masks_sensitive_names_only(self):
        safe = redact_headers({"X-API-Key": "value-1", "Accept": "application/json"})
        self.assertEqual(safe, {"X-API-Key": "[redacted]", "Accept": "application/json"})

    def test_user_agent_is_stable_and_identifies_peach(self):
        self.assertTrue(USER_AGENT.startswith("Peach/"))
        self.assertIn("+https://github.com/kwin1113/peach", USER_AGENT)
        self.assertNotIn("python-httpx", USER_AGENT)


class BudgetLedgerTests(unittest.TestCase):
    def test_search_window_blocks_at_limit_and_recovers_after_rolling(self):
        ledger = BudgetLedger((BudgetWindow("search", DAY_MS, 3),))
        for index in range(3):
            self.assertIsNone(ledger.check("search", index * 1000))
            ledger.consume("search", index * 1000)
        wait = ledger.check("search", 3000)
        self.assertIsNotNone(wait)
        self.assertEqual(len(ledger.state["events"]["search"]), 3)
        # 最早一次在 t=0：窗口过后恢复，同时清理过期时间戳。
        self.assertIsNone(ledger.check("search", DAY_MS + 1))
        self.assertEqual(len(ledger.state["events"]["search"]), 2)

    def test_acquire_windows_apply_simultaneously(self):
        windows = (BudgetWindow("acquire", HOUR_MS, 2), BudgetWindow("acquire", DAY_MS, 3))
        ledger = BudgetLedger(windows)
        for stamp in (DAY_MS, DAY_MS + 1000):
            ledger.consume("acquire", stamp)
        # 小时窗已满（2/2），虽然日窗还有余量。
        self.assertIsNotNone(ledger.check("acquire", DAY_MS + 2000))
        ledger.consume("acquire", DAY_MS + 2000)  # 日窗 3/3
        self.assertIsNotNone(ledger.check("acquire", DAY_MS + 3000))

    def test_prune_drops_events_beyond_the_longest_window(self):
        ledger = BudgetLedger((BudgetWindow("search", HOUR_MS, 240),))
        for index in range(10):
            ledger.consume("search", index * 1000)
        ledger.prune(HOUR_MS + 10 * 1000)
        self.assertEqual(ledger.state["events"]["search"], [])

    def test_state_survives_json_roundtrip_for_restart(self):
        import json

        ledger = BudgetLedger((BudgetWindow("search", DAY_MS, 240),))
        for index in range(240):
            ledger.consume("search", 1_000_000 + index)
        restored = BudgetLedger((BudgetWindow("search", DAY_MS, 240),),
                                json.loads(json.dumps(ledger.state)))
        # 重启后预算不清零：240 次占用仍然拦住新请求。
        self.assertIsNotNone(restored.check("search", 2_000_000))


class PagingMonitorTests(unittest.TestCase):
    def test_page_number_mismatch_and_missing_page_raise_drift(self):
        monitor = PagingMonitor()
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe(requested_page=1, returned_page=None, item_ids=["1"])
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe(requested_page=2, returned_page=3, item_ids=["1"])

    def test_identical_or_repeated_pages_raise_drift(self):
        monitor = PagingMonitor()
        monitor.observe(requested_page=1, returned_page=1, item_ids=["a", "b"], total_pages=3)
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe(requested_page=1, returned_page=1, item_ids=["a", "b"], total_pages=3)
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe(requested_page=1, returned_page=1, item_ids=["a", "c"], total_pages=3)

    def test_offset_pages_detect_non_advance_and_overlap(self):
        monitor = PagingMonitor()
        monitor.observe_offset(0, 2, ["a", "b"])
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe_offset(2, 2, ["c"])
        with self.assertRaises(base.SiteProtocolDrift):
            monitor.observe_offset(4, 6, ["a"])


class ErrorEnvelopeTests(unittest.TestCase):
    def test_site_errors_map_to_v1_envelope_reasons_and_codes(self):
        error = SiteAuthError("HTTP 401 from M-Team API")
        mapped = error.to_v1_error()
        self.assertEqual((mapped.reason, mapped.status_code, mapped.code),
                         ("LOGIN_REQUIRED", 401, "errors.pt.sites.authFailed"))
        missing = SiteCredentialMissing("no x-api-key").to_v1_error()
        self.assertEqual(missing.code, "errors.pt.sites.credentialsMissing")

    def test_rate_limited_carries_retry_after(self):
        error = SiteRateLimited("HTTP 429", retry_after_ms=65000)
        mapped = error.to_v1_error()
        self.assertEqual(mapped.status_code, 429)
        self.assertEqual(mapped.params, {"retryAfterMs": 65000})
        self.assertEqual(mapped.headers["Retry-After"], "65")

    def test_every_site_message_code_renders_in_both_languages(self):
        codes = [base.MESSAGE_CREDENTIALS_MISSING, base.MESSAGE_AUTH_FAILED,
                 base.MESSAGE_RATE_LIMITED, base.MESSAGE_PROTOCOL_DRIFT,
                 base.MESSAGE_TORRENT_REJECTED, base.MESSAGE_XML_REJECTED,
                 base.MESSAGE_ACQUISITION_UNKNOWN, base.MESSAGE_TORRENT_MISSING]
        for code in codes:
            for language in ("zh-CN", "en"):
                with self.subTest(code=code, language=language):
                    self.assertTrue(text(f"server:{code}", language=language))

    def test_torrent_rejection_translates_with_reason_param(self):
        rendered = text("server:errors.pt.sites.torrentRejected", {"reason": "symlink_rejected"})
        self.assertIn("symlink_rejected", rendered)


class AdapterContractTests(unittest.TestCase):
    def test_site_adapter_cannot_be_instantiated(self):
        with self.assertRaises(TypeError):
            SiteAdapter()

    def test_connection_config_from_row_parses_json_columns(self):
        row = {"site_id": "mteam", "kind": "mteam", "name": "mt-main", "label": "M-Team",
               "account_key": "slot-1", "endpoint_profile": "", "profile_json": '{"mode": "adult"}',
               "credential_ref": "pt-site-mt-main", "capabilities_json": None,
               "budget_json": '{"events": {"search": [5]}}', "cooldown_until": None,
               "revision": 3, "enabled": 1}
        config = base.SiteConnectionConfig.from_row(row)
        self.assertEqual(config.kind, ConnectionKind.MTEAM)
        self.assertEqual(config.profile["mode"], "adult")
        self.assertEqual(config.budget["events"]["search"], [5])
        self.assertEqual((config.revision, config.enabled), (3, True))


class TimeFormatTests(unittest.TestCase):
    def test_utc_now_text_is_iso8601_utc_milliseconds(self):
        from datetime import datetime, timezone

        moment = datetime(2026, 12, 17, 1, 0, 0, 123456, tzinfo=timezone.utc)
        self.assertEqual(utc_now_text(moment), "2026-12-17T01:00:00.123Z")


if __name__ == "__main__":
    unittest.main()
