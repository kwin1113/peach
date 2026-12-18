"""来源登录把已验证的会话保存到现有连接器读取的凭据文件。"""
from __future__ import annotations

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import Mock, patch

import httpx
from fastapi import FastAPI
from fastapi.testclient import TestClient

from peach.follow_secrets import CredentialStore
from peach.routes_auth import require_auth
from peach.routes_configuration import router
from peach.scraping_access import cookie_jar, save, values_for
from peach.source_browser_login import SourceBrowserLogin


def _cookie(domain, name, value, **fields):
    return {"domain": domain, "path": "/", "name": name, "value": value, "expires": -1,
            "session": True, "secure": True, "httpOnly": True, **fields}


class SourceBrowserLoginTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve() / "secrets"
        self.store = CredentialStore(self.root)
        self.contract = SimpleNamespace(follow_secrets_root=self.root, follow_shared_root=None,
                                        source_browser_logins={})

    def login(self, source):
        browser = Mock()
        browser.alive.return_value = True
        factory = Mock(return_value=browser)
        login = SourceBrowserLogin(self.root, source, find=lambda: "chrome", browser=factory,
                                  sleep=lambda _seconds: None)
        self.contract.source_browser_logins[source] = login
        self.addCleanup(login.close)
        return login, browser, factory

    def finish(self, login, state="done"):
        assert login._thread is not None
        login._thread.join(5)
        self.assertFalse(login._thread.is_alive())
        self.assertEqual(login.status()["state"], state)
        return login.status()

    def test_fc2cmadb_writes_the_authenticated_article_cookie_jar(self):
        save(self.root, "fc2cmadb", {"network": "direct"})
        login, browser, _factory = self.login("fc2cmadb")
        browser.evaluate.side_effect = [None, {"origin": "https://fc2cmadb.com"}]
        browser.socket.call.return_value = {"cookies": [
            _cookie(".fc2cmadb.com", "fc2cmadb-session", "test-session%3D"),
            _cookie(".fc2cmadb.com", "XSRF-TOKEN", "csrf-token"),
            _cookie(".fc2cmadb.com", "another-session", "another-token"),
            _cookie(".fc2ppvdb.com", "fc2cmadb-session", "different-site"),
        ]}
        login.start()
        self.finish(login)
        browser.navigate.assert_called_once_with("https://fc2cmadb.com/login")
        browser.socket.call.assert_called_once_with("Network.getCookies", 5, urls=["https://fc2cmadb.com/articles/"])
        values = values_for(self.root, "fc2cmadb")
        self.assertEqual(values["network"], "direct")
        self.assertIsNone(self.store.load("fc2cmadb"))
        with httpx.Client(cookies=cookie_jar(values, "fc2cmadb")) as client:
            request = client.build_request("GET", "https://fc2cmadb.com/articles/1234567")
        self.assertEqual(request.headers["Cookie"], "fc2cmadb-session=test-session%3D")


class SourceBrowserLoginRouteTests(unittest.TestCase):
    URL = "/api/source-browser-login/fc2cmadb"

    def setUp(self):
        app = FastAPI()
        app.include_router(router)
        app.dependency_overrides[require_auth] = lambda: {}
        self.login = Mock()
        self.login.status.return_value = {"message": "", "state": "waiting"}
        self.login.available.return_value = True
        self.login.start.return_value = {"message": "", "state": "waiting"}
        self.login.cancel.return_value = {"message": "", "state": "cancelled"}
        app.state.web_contract = SimpleNamespace(source_browser_logins={
            key: self.login for key in ("fc2cmadb", "f95zone", "simpcity", "iwara", "fanbox")})
        self.local = TestClient(app, base_url="http://127.0.0.1", client=("127.0.0.1", 4321))
        self.remote = TestClient(app, base_url="http://127.0.0.1", client=("192.0.2.125", 4321))

    def test_remote_and_cross_origin_requests_cannot_launch_or_cancel(self):
        self.assertEqual(self.remote.get(self.URL).json(), {"available": False, "state": "idle", "message": ""})
        self.assertEqual(self.remote.post(self.URL).status_code, 403)
        self.assertEqual(self.remote.post(f"{self.URL}/cancel").status_code, 403)
        with patch("peach.error_reporting.local_event"):
            self.assertEqual(self.local.post(self.URL, headers={"Origin": "https://different.invalid"}).status_code, 403)
        self.assertEqual(self.login.mock_calls, [])

    def test_creator_login_routes_are_retired(self):
        """撤下创作者来源登录入口，不能从旧链接再次触发登录。"""
        for source in ("fanbox", "f95zone", "simpcity", "iwara"):
            url = f"/api/source-browser-login/{source}"
            with self.subTest(source=source):
                self.assertEqual(self.local.get(url).status_code, 404)
                self.assertEqual(self.local.post(url).status_code, 404)
                self.assertEqual(self.local.post(url + "/cancel").status_code, 404)
        self.assertEqual(self.login.mock_calls, [])

    def test_local_same_origin_controls_and_unknown_source(self):
        self.assertEqual(self.local.get("/api/source-browser-login/unknown").status_code, 404)
        headers = {"Origin": "http://127.0.0.1"}
        self.assertEqual(self.local.post(self.URL, headers=headers).json(),
                         {"available": True, "state": "waiting", "message": ""})
        self.assertEqual(self.local.post(f"{self.URL}/cancel", headers=headers).json(),
                         {"available": True, "state": "cancelled", "message": ""})
