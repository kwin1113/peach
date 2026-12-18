"""只开放 NAS、本地和局域网，旧服务配置不得恢复入口。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from peach import media_sources, push_discovery, routes_api, routes_configuration


class LocalOnlyTests(unittest.TestCase):
    def test_route_inventory(self):
        """从实际注册表核对，移除旧服务同时保留本地配置和索引器。"""
        paths = {r.path for group in (routes_api.router, routes_configuration.router) for r in group.routes}
        for path in ('indexers', 'push-discovery', 'downloads/qbittorrent/check'):
            self.assertIn('/api/configuration/' + path, paths)
        self.assertTrue(any('/downloads/local/' in p for p in paths))
        self.assertFalse({p for p in paths if any(key in p for key in (
            'cloud', 'pikpak', 'push-discovery/secret', 'storage/external-cache', 'downloads/folder'))})

    def test_local_sources(self):
        """只有常规媒体目录能扫描，做种暂存区仍走专用登记。"""
        self.assertEqual(media_sources.SCANNABLE_LOCATIONS, ('local',))
        self.assertEqual(media_sources.SOURCE_COSTS['pt_staging'], 'free')

    def test_old_watcher_settings(self):
        """升级读取遗留配置不改原文件，保存后只写两个本地开关。"""
        with TemporaryDirectory() as tmp:
            store = push_discovery.PushDiscoverySettings(Path(tmp))
            old = dict(enabled=True, watch_local=False, cloud=True, prefixes=[])
            store.path.write_text(json.dumps(old))
            local = dict(enabled=True, watch_local=False)
            self.assertEqual(store.load({}).payload(), local)
            self.assertEqual(json.loads(store.path.read_text()), old)
            store.save(old, {})
            self.assertEqual(json.loads(store.path.read_text()), local)

    def test_upgrade_mixed_catalog(self):
        """混合配置升级保留本地身份和挂载，旧来源绝不重绑为本地。"""
        from peach import settings_file
        from uuid import uuid4
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            library, local, old = (str(uuid4()) for _ in range(3))
            media = dict(locations={'local': 'L:\\Videos', '115': 'N:\\Old'},
                         mounts={'local': '/media', '115': '/offline'})
            def read():
                """按设置文件的真实合并路径读取两代配置。"""
                return settings_file._merge(root, root/'settings.toml', True, True, {'media':media}, {})
            self.assertEqual(read().mounts, {'local': ('/media',)})
            media.update(library_catalog={library:dict(name='NAS', icon='115')}, storage_roots={
                local: dict(root='L:\\Videos', location='local', library_id=library, mount='/media'),
                old: dict(root='N:\\Old', location='115', library_id=library, mount='/offline')})
            cfg = read()
            self.assertEqual(set(cfg.storage_roots), {local})
            self.assertEqual(cfg.locations, {'local': ('L:\\Videos',)})
            self.assertEqual(cfg.library_catalog[library]['name'], 'NAS')
            self.assertNotIn('/offline', settings_file.render(cfg))

    def test_retired_events_are_never_replayed(self):
        """重启恢复时，旧外部通知不能与本地文件混入同一队列。"""
        with TemporaryDirectory() as tmp:
            journal = Path(tmp) / push_discovery.PENDING_FILENAME
            journal.write_text(json.dumps([dict(location=k, path='a.mp4') for k in ('local', '115')]))
            queue = push_discovery.DiscoveryQueue(None, None, journal=journal)
            self.assertEqual(queue.restore(0), 1)
            self.assertFalse(queue.submit('mounted', 'b.mp4', 0))
