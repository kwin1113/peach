"""NAS 版仅保留新作订阅和本地馆藏，已保存的旧导航不得重新打开创作者平台。"""
import unittest

from peach import routes_media, routes_pages, web_router, web_settings


class CreatorRetirementTest(unittest.TestCase):
    """从公开路由及升级配置核对功能边界，不连接真实站点。"""

    def test_creator_routes_are_gone_but_jav_remains(self):
        """停用动态、卖家、在线媒体和管理写入口，保留订阅读写及预览。"""
        paths = {route.path for router in (routes_media.router, routes_pages.router) for route in router.routes}
        paths.update(web_router.GET_HANDLERS)
        paths.update(web_router.POST_HANDLERS)
        self.assertTrue({'/subscriptions', '/api/feeds', '/api/feeds/check', '/api/feeds/schedule',
                         '/performers', '/jav', '/jav-image'} <= paths)
        retired = {path for path in paths if path.startswith(('/api/follow', '/creators', '/follow'))}
        self.assertEqual(retired - {'/follow-manage', '/creators/{name:path}'}, set())

    def test_old_sidebar_preserves_jav_without_creator_activity(self):
        """升级后保留原顺序和订阅管理入口，剔除旧动态及卖家。"""
        links = web_settings.normalise_sidebar_order(['', 'follow', 'creators', 'jav', 'follow-manage', 'performers'])
        self.assertNotIn('follow', links)
        self.assertNotIn('creators', links)
        self.assertIn('follow-manage', links)
        self.assertIn('jav', links)
        self.assertIn('performers', links)
