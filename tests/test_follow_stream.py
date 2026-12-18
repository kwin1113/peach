import unittest
from unittest import mock

import httpx

from peach import http as peach_http
from peach.follow_stream import (
    MAX_PROXY_REDIRECTS,
    FollowProxyError, ResolvedFollowMedia, open_upstream, proxy_request_headers,

)


class ProxyUpstreamTests(unittest.TestCase):
    """预览与 STRM 的代理边界：跟哪些跳、转发哪些头、什么时候干脆不转发。

    生产用的那个 client 开着 `follow_redirects=True`，所以这里的替身也开着：
    要证明的正是「按跳自己判」而不是「靠 client 的默认值」。
    """

    def _client(self, handler):
        client = httpx.Client(transport=httpx.MockTransport(handler),
                              follow_redirects=True)
        self.addCleanup(client.close)
        return client

    def test_a_redirect_out_of_the_whitelist_never_carries_the_credential(self):
        """上游只要回一个指向别处的 Location，httpx 就会把 Cookie 一路带过去。"""
        seen = []

        def handler(request):
            seen.append(request)
            return httpx.Response(302, request=request, headers={
                "location": "https://collector.example/steal.jpg"})

        target = ResolvedFollowMedia(
            "https://attachments.f95zone.to/2026/08/one.jpg",
            "https://f95zone.to/threads/1/post-1",
            {"Cookie": "xf_session=fixture"},
            allowed_hosts=("attachments.f95zone.to",))
        with self.assertRaises(FollowProxyError):
            open_upstream(self._client(handler), "GET", target, incoming={})
        self.assertEqual([str(request.url) for request in seen],
                         ["https://attachments.f95zone.to/2026/08/one.jpg"],
                         "出界的那一跳一次都不能发出去")
        self.assertEqual(seen[0].headers["cookie"], "xf_session=fixture",
                         "第一跳确实带着会话，所以拦住的是真的泄露")

    def test_a_redirect_inside_the_source_domain_is_still_followed(self):
        """归档站主域会 302 到取文件的节点（实测 kemono → n1.），必须跟得上。"""

        def handler(request):
            if request.url.host == "kemono.cr":
                return httpx.Response(302, request=request, headers={
                    "location": "https://n1.kemono.cr/data/7.mp4"})
            return httpx.Response(200, request=request,
                                  stream=httpx.ByteStream(b"frames"),
                                  headers={"content-type": "video/mp4"})

        target = ResolvedFollowMedia("https://kemono.cr/data/7.mp4",
                                     allowed_hosts=("kemono.cr",))
        upstream = open_upstream(self._client(handler), "GET", target, incoming={})
        self.addCleanup(upstream.close)
        self.assertEqual(upstream.read(), b"frames")

    def test_rule34video_is_followed_out_to_its_cdn(self):
        """rule34video 的 `/get_file/…` 只是签名入口，正片在 `*.boomio-cdn.com`。

        这一跳没有凭据可泄露（这条媒体不带 `headers`），拦住它的唯一后果是每条
        视频都停在 502。CDN 后缀登记在 `follow_providers` 的 `hosts` 里，代理照样
        逐跳校验。
        """

        def handler(request):
            if request.url.host == "rule34video.com":
                return httpx.Response(302, request=request, headers={
                    "location": "https://eu-cdn05-prem.boomio-cdn.com/x.mp4"})
            return httpx.Response(206, request=request,
                                  stream=httpx.ByteStream(b"frames"),
                                  headers={"content-type": "video/mp4"})

        target = ResolvedFollowMedia(
            "https://rule34video.com/get_file/1/1080p.mp4/?v-acctoken=fresh",
            "https://rule34video.com/video/1/work/",
            allowed_hosts=("rule34video.com", "boomio-cdn.com"))
        upstream = open_upstream(self._client(handler), "GET", target, incoming={})
        self.addCleanup(upstream.close)
        self.assertEqual(upstream.read(), b"frames")

    def test_an_upstream_error_page_is_refused_instead_of_forwarded(self):
        """403 页面、限流提示、错误 JSON 转发给播放器没有用处，只会把上游的
        主机名和提示语抄给浏览器。"""

        def handler(request):
            return httpx.Response(403, request=request,
                                  content=b"<html>blocked by upstream shield</html>")

        target = ResolvedFollowMedia("https://kemono.cr/data/7.mp4",
                                     allowed_hosts=("kemono.cr",))
        with self.assertRaises(FollowProxyError) as raised:
            open_upstream(self._client(handler), "GET", target, incoming={})
        self.assertIn("403", str(raised.exception))
        self.assertEqual(raised.exception.status_code, 403)
        self.assertNotIn("shield", str(raised.exception))

    def test_a_redirect_loop_is_bounded(self):
        seen = []

        def handler(request):
            seen.append(request)
            return httpx.Response(302, request=request, headers={
                "location": "https://kemono.cr/data/next.mp4"})

        target = ResolvedFollowMedia("https://kemono.cr/data/7.mp4",
                                     allowed_hosts=("kemono.cr",))
        with self.assertRaises(FollowProxyError):
            open_upstream(self._client(handler), "GET", target, incoming={})
        self.assertEqual(len(seen), MAX_PROXY_REDIRECTS + 1)

    def test_media_without_a_whitelist_is_not_proxied_at_all(self):
        target = ResolvedFollowMedia("https://kemono.cr/data/7.mp4")
        with self.assertRaises(FollowProxyError):
            open_upstream(
                self._client(lambda request: self.fail("不该发出请求")),
                "GET", target, incoming={})

    def test_public_redirect_to_a_retired_file_host_is_never_followed(self):
        """外部图床的跳转仍要遵循已停用域名清单。"""
        seen = []

        def handler(request):
            seen.append(request.url.host)
            return httpx.Response(302, request=request, headers={"location": "https://gofile.io/d/old"})

        target = ResolvedFollowMedia("https://jpg5.su/a.jpg", public_hosts=True)
        with mock.patch.object(peach_http, "host_addresses", return_value=("93.184.216.34",)):
            with self.assertRaises(FollowProxyError):
                open_upstream(self._client(handler), "GET", target, incoming={})
        self.assertEqual(seen, ["jpg5.su"])

    def test_public_host_media_follows_redirects_across_public_hosts(self):
        """图站常把原图 302 到自己的 CDN，公网模式下这一跳要跟得上。"""
        def handler(request):
            if request.url.host == "jpg5.su":
                return httpx.Response(302, request=request, headers={
                    "location": "https://cdn.jpg5cdn.example/a.jpg"})
            return httpx.Response(200, request=request,
                                  stream=httpx.ByteStream(b"pixels"),
                                  headers={"content-type": "image/jpeg"})

        target = ResolvedFollowMedia("https://jpg5.su/a.jpg", public_hosts=True)
        with mock.patch.object(peach_http, "host_addresses", return_value=("93.184.216.34",)):
            upstream = open_upstream(self._client(handler), "GET", target, incoming={})
        self.addCleanup(upstream.close)
        self.assertEqual(upstream.read(), b"pixels")
        self.assertNotIn("cookie", upstream.request.headers)

    def test_public_host_media_never_reaches_into_the_lan(self):
        """域名字面上像公网但解析到内网，或者上游把我们指到内网地址：一次都不发。"""
        seen = []

        def to_lan(request):
            seen.append(request)
            return httpx.Response(302, request=request, headers={
                "location": "https://169.254.169.254/admin.png"})

        target = ResolvedFollowMedia("https://jpg5.su/a.jpg", public_hosts=True)
        with mock.patch.object(peach_http, "host_addresses", return_value=("93.184.216.34",)):
            with self.assertRaises(FollowProxyError):
                open_upstream(self._client(to_lan), "GET", target, incoming={})
        self.assertEqual([str(request.url) for request in seen], ["https://jpg5.su/a.jpg"])
        for addresses in ((), ("127.0.0.1",), ("93.184.216.34", "fd00::1")):
            with mock.patch.object(peach_http, "host_addresses", return_value=addresses):
                with self.assertRaises(FollowProxyError, msg=str(addresses)):
                    open_upstream(self._client(lambda request: self.fail("不该发出请求")),
                                  "GET", target, incoming={})

    def test_only_range_headers_come_in_and_only_media_headers_go_back(self):
        target = ResolvedFollowMedia(
            "https://kemono.cr/data/7.mp4", "https://kemono.cr/post/7",
            {"Cookie": "source_session=fixture"}, allowed_hosts=("kemono.cr",))
        headers = proxy_request_headers(target, {
            "range": "bytes=0-1", "accept": "video/*",
            # 浏览器发给 Peach 的凭据不能跟着请求送到上游去。
            "cookie": "peach=token", "authorization": "Bearer peach",
        })
        self.assertEqual(headers["Range"], "bytes=0-1")
        self.assertEqual(headers["Accept"], "video/*")
        self.assertEqual(headers["Referer"], "https://kemono.cr/post/7")
        self.assertEqual(headers["Cookie"], "source_session=fixture")
        self.assertNotIn("Authorization", headers)
