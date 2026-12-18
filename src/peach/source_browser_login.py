"""在来源的本机专用登录窗口内读取会话，沿用已有的来源凭据。"""
from __future__ import annotations

import json
import logging
import math
import re
import time
from dataclasses import dataclass
from pathlib import Path

from . import peach_proxy, scraping_access
from .attended_browser_login import AttendedBrowserLogin, netscape_cookie_file, private_browser, temporary_profile
from .browser_transport import BrowserUnavailable, _Browser

LOGGER = logging.getLogger(__name__)
_PROXY_ERROR = "labels.sourceBrowserLogin.proxyWithCredentials"
_FC2_HOSTS = frozenset({"fc2cmadb.com", "www.fc2cmadb.com"})
_COOKIE_VALUE = re.compile(r"[\x21\x23-\x2b\x2d-\x3a\x3c-\x5b\x5d-\x7e]+")

# Inertia 共享的 auth.user 与站内退出入口都由登录后的页面提供。
_INERTIA_SIGNED_IN = """(() => {
  if (document.querySelector('a[href="/logout"], form[action="/logout"]')) return true;
  const pages = document.querySelectorAll('script[type="application/json"], #app[data-page]');
  for (const node of pages) {
    try {
      const page = JSON.parse(node.getAttribute('data-page')?.startsWith('{')
        ? node.getAttribute('data-page') : node.textContent);
      const user = page?.props?.auth?.user;
      if (user && ((typeof user.id === 'number' && user.id > 0)
        || (typeof user.id === 'string' && user.id.trim()))) return true;
    } catch (error) {}
  }
  return false;
})()"""


@dataclass(frozen=True)
class _Site:
    url: str
    origins: tuple[str, ...]
    signed_in: str = "true"
    probe_result: str = "({origin: location.origin})"

    @property
    def probe(self) -> str:
        return (f"({json.dumps(self.origins)}.includes(location.origin) && "
                f"({self.signed_in})) ? {self.probe_result} : null")


# 仅保留作品资料登录，旧创作者来源在路由层统一返回 404。
_SITES = {
    "fc2cmadb": _Site("https://fc2cmadb.com/login", ("https://fc2cmadb.com", "https://www.fc2cmadb.com"),
                     _INERTIA_SIGNED_IN),
}
SOURCE_BROWSER_LOGIN_SOURCES = frozenset(_SITES)


def cancel_source_browser_login(contract, source: str) -> None:
    login = getattr(contract, "source_browser_logins", {}).get(source)
    if login is not None:
        login.cancel()


def _session_cookies(browser: _Browser, url: str, hosts: frozenset[str]) -> list[dict]:
    assert browser.socket is not None
    cookies = browser.socket.call("Network.getCookies", 5, urls=[url]).get("cookies", [])
    now = time.time()
    return [cookie for cookie in cookies if (
        isinstance(cookie, dict)
        and isinstance(cookie.get("domain"), str) and cookie["domain"].lstrip(".") in hosts
        and cookie.get("partitionKey") is None and not cookie.get("partitionKeyOpaque")
        and isinstance(cookie.get("value"), str) and _COOKIE_VALUE.fullmatch(cookie["value"])
        and (cookie.get("session") or (type(cookie.get("expires")) in (int, float)
                                       and math.isfinite(cookie["expires"]) and cookie["expires"] > now))
    )]


class SourceBrowserLogin(AttendedBrowserLogin):
    """仅供 FC2CMADB 作品资料的本机登录。"""
    message_namespace = "labels.sourceBrowserLogin"
    browser_missing_code = "labels.sourceBrowserLogin.browserMissing"
    thread_name = "PeachSourceLogin"
    logger = LOGGER

    def __init__(self, root: Path, source: str, *, browser=None, **options):
        self.source = source
        self.site = _SITES[source]
        self.login_url = self.site.url
        self._revision: tuple[int, int, int] | None = None
        super().__init__(root, self._persist, browser=browser or self._open_browser, **options)

    def _open_browser(self, executable: str, profile: Path) -> _Browser:
        options = ({"trust_env": False} if scraping_access.values_for(self.profile, self.source).get("network") == "direct"
                   else peach_proxy.client_options(self.profile))
        return private_browser(executable, profile, options, proxy_error=_PROXY_ERROR, standard_login=True)

    def _before_start(self) -> None:
        self._revision = scraping_access.scraping_settings_revision(self.profile, self.source)

    def _browser_profile(self):
        return temporary_profile(self.profile, f".{self.source}-login-")

    def _read_capture(self, browser: _Browser) -> dict | None:
        page = browser.evaluate(self.site.probe, timeout=5)
        if not isinstance(page, dict):
            return None
        origin = page.get("origin")
        if origin not in self.site.origins:
            return None
        cookies = _session_cookies(browser, origin + "/articles/", _FC2_HOSTS)
        sessions = [cookie for cookie in cookies if cookie.get("httpOnly")
                    and cookie.get("name") == "fc2cmadb-session"]
        text = netscape_cookie_file(sessions, _FC2_HOSTS)
        return {"cookies_text": text} if text else None

    def _persist(self, capture: dict) -> bool:
        # 弹窗等待期间若用户已手动改过设置，就保留其修改。
        return scraping_access.save_captured_scraping_session(
            self.profile, self.source, capture["cookies_text"], self._revision)

    def _browser_error(self, error: BrowserUnavailable) -> tuple[str, dict]:
        return ("proxyWithCredentials" if getattr(error, "code", None) == _PROXY_ERROR else "failed"), {}
