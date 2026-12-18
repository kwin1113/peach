"""PT、下载和刮削继续读取原有本地凭据，退役平台不再从共享目录回填。"""
import json
import os
import tempfile
import unittest
from pathlib import Path

from peach.follow_secrets import CredentialError, CredentialStore, credential_store_for


class CredentialStoreTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name)
        self.store = CredentialStore(self.root)
        (self.root / "follow").mkdir(parents=True)
        self.addCleanup(self.temporary.cleanup)

    def _write(self, provider, payload, mode=0o600):
        path = self.root / "follow" / f"{provider}.json"
        path.write_text(json.dumps(payload), encoding="utf-8")
        os.chmod(path, mode)
        return path

    def test_missing_credential_is_none_not_an_error(self):
        self.assertIsNone(self.store.load("rule34xxx"))
        described = self.store.describe("rule34xxx")
        self.assertFalse(described["present"])

    def test_describe_reports_field_names_but_never_values(self):
        self._write("rule34xxx", {"user_id": "42", "api_key": "sekret"})
        described = self.store.describe("rule34xxx")
        self.assertEqual(described["fields"], ["api_key", "user_id"])
        self.assertNotIn("sekret", json.dumps(described))
        self.assertIn(described["world_readable"], (False, None))

    @unittest.skipIf(os.name == "nt", "NTFS 走 ACL，st_mode 的组/其他读位恒为真")
    def test_group_or_world_readable_permissions_are_reported(self):
        self._write("f95zone", {"cookie": "xf=1"}, mode=0o644)
        self.assertTrue(self.store.describe("f95zone")["world_readable"])

    @unittest.skipUnless(os.name == "nt", "只在 Windows 上成立")
    def test_windows_reports_unknown_rather_than_a_meaningless_permission(self):
        self._write("f95zone", {"cookie": "xf=1"})
        self.assertIsNone(self.store.describe("f95zone")["world_readable"])

    def test_require_lists_every_missing_field(self):
        self._write("rule34xxx", {"user_id": "42"})
        credential = self.store.load("rule34xxx")
        with self.assertRaises(CredentialError) as caught:
            credential.require("user_id", "api_key")
        self.assertIn("api_key", str(caught.exception))

    def test_unparsable_file_is_an_error(self):
        (self.root / "follow" / "kemono.json").write_text("{oops", encoding="utf-8")
        with self.assertRaises(CredentialError):
            self.store.load("kemono")

    def test_provider_name_cannot_escape_the_secrets_directory(self):
        for bad in ("../ledger", "a/b", ".hidden"):
            with self.assertRaises(CredentialError):
                self.store.path_for(bad)

    def test_retired_keys_are_not_read_from_shared_storage(self):
        """旧文件保留，新的本机设置仍按既有目录读取。"""
        shared = self.root / "shared"
        store = credential_store_for(self.root, shared_root=shared)
        path = shared / "secrets" / "follow" / "rule34xxx.json"
        path.parent.mkdir(parents=True)
        path.write_text('{"api_key":"sample"}', encoding="utf-8")
        self.assertIsNone(store.load("rule34xxx"))
        self.assertTrue(path.exists())
        self._write("peach-proxy", {"mode": "environment"})
        self.assertEqual(store.load("peach-proxy").values, {"mode": "environment"})
