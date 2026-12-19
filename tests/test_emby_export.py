"""以临时账本、真实硬链接和模拟通知验证 Emby 导出。"""
import json
import os
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import Mock
from xml.etree import ElementTree as ET

from PIL import Image
from support.ledger import fresh_ledger


class ExportTests(unittest.TestCase):
    def setUp(self):
        """准备与 NAS 相同的盘符映射和已刮削单片。"""
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = root = Path(tmp.name).resolve()
        self.db = sqlite3.connect(fresh_ledger(root))
        self.addCleanup(self.db.close)
        self.folder = root / "library" / "ABC-123"
        self.folder.mkdir(parents=True)
        self.video = self.folder / "ABC-123.mp4"
        self.video.write_bytes(b"video")
        os.link(self.video, root / "seed.mp4")
        self.db.execute(r"""INSERT INTO asset(id,location,path,medium,code,catalog_title,release_date,studio,rating)
                         VALUES(1,'local','L:\Library\ABC-123\ABC-123.mp4','video','ABC-123','A & B','2024-03-01','Studio',80)""")
        self.db.execute("""INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at)
                         VALUES(1,'performer','演员','demo','now','now')""")
        self.db.execute("INSERT INTO asset_entity(asset_id,entity_id,role,source) VALUES(1,1,'performer','manual')")
        self.db.execute("INSERT INTO asset_tag(asset_id,tag) VALUES(1,'剧情')")
        self.db.commit()
        (root / "covers/front").mkdir(parents=True)
        (root / "metadata").mkdir()
        (root / "metadata/ABC-123-test.json").write_text(json.dumps({"plot": "简介 <&>"}))
        for name, size in [("front/ABC-123.jpg", (40, 60)), ("ABC-123.jpg", (90, 60))]:
            Image.new("RGB", size).save(root / "covers" / name)
        self.notify = Mock()

    def sync(self):
        """每轮从磁盘重新读取状态，模拟容器重启。"""
        from peach.emby_export import sync
        return sync(self.root / "ledger.db", self.root / "library", self.root / "covers",
                    self.root / "metadata", self.root / "state.json", self.notify)

    def test_genres_and_release_tags(self):
        """两份同番号资产只有一份对应下载，演员标记、题材、版本标签不能串用。"""
        from peach.web_catalog import q_item
        from peach.web_state import WebContract
        self.db.execute("INSERT INTO asset_tag(asset_id,tag) VALUES(1,'performer:演员')")
        self.db.execute("INSERT INTO asset(id,location,path,medium,code,catalog_title) "
                        "VALUES(2,'local',?,'video','ABC-123','A & B')", (r'L:\Library\ABC-123\alt.mp4',))
        alternate = self.folder / "alt.mp4"
        alternate.write_bytes(b"other")
        self.db.execute("INSERT INTO pt_downloader(id,name,label,driver,endpoint,created_at,updated_at) "
                        "VALUES(1,'test','test','qbittorrent','https://client.invalid','t','t')")
        self.db.execute("INSERT INTO pt_target(id,library_id,code_key,edition_goal,target_state,created_at,updated_at) "
                        "VALUES(1,'lib','ABC-123','main','satisfied','t','t')")
        self.db.execute("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                        "download_state,seeding_state,observed_at,created_at,updated_at) "
                        "VALUES(1,1,1,'hash','peach_managed','completed','seeding','t','t','t')")
        self.db.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,client_task_id,"
                        "submission_state,strategy,budget_json,created_at,updated_at) "
                        "VALUES(1,1,1,1,'submitted','hardlink',?,'t','t')",
                        (json.dumps({"resource_labels": ["中字", "4K", "4k", "https://test.invalid/"]}),))
        self.db.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,asset_id,"
                        "is_main,created_at,updated_at) VALUES(1,0,'a','/a',1,1,'t','t'),(1,1,'b','/b',2,0,'t','t')")
        self.db.commit()
        self.sync()
        movie = ET.parse(self.video.with_suffix(".nfo"))
        self.assertEqual([n.text for n in movie.findall("genre")], ["剧情"])
        self.assertEqual([n.text for n in movie.findall("tag")], ["中字", "4K"])
        self.assertEqual(ET.parse(alternate.with_suffix(".nfo")).findall("tag"), [])
        contract = WebContract(self.root / "ledger.db")
        self.assertEqual(q_item(contract, 1)["resource_labels"], ["中字", "4K"])
        self.assertEqual(q_item(contract, 2)["resource_labels"], [])
        self.assertEqual(self.sync()["written"], 0)

    def test_history_and_updates(self):
        """历史补写、幂等、更新和保种。"""
        self.sync()
        movie = ET.parse(self.video.with_suffix(".nfo"))
        self.assertEqual(movie.findtext("title"), "ABC-123 A & B")
        self.assertEqual(movie.findtext("actor/name"), "演员")
        self.assertEqual(movie.findtext("genre"), "剧情")
        self.assertEqual(movie.findtext("studio"), "Studio")
        self.assertEqual(movie.findtext("year"), "2024")
        self.assertEqual(movie.findtext("userrating"), "8")
        self.assertEqual(movie.findtext("plot"), "简介 <&>")
        for name, width in (("poster.jpg", 40), ("fanart.jpg", 90)):
            with Image.open(self.folder / name) as img:
                self.assertEqual(img.width, width)
        self.sync()
        self.notify.assert_called_once()
        self.db.execute("UPDATE asset SET catalog_title='更新'")
        self.db.commit()
        self.sync()
        self.assertIn("更新", self.video.with_suffix(".nfo").read_text())
        self.assertEqual(self.notify.call_count, 2)
        self.assertTrue(self.video.samefile(self.root / "seed.mp4"))
        self.assertEqual(self.video.read_bytes(), b"video")

    def test_manual_files_and_retry(self):
        """尊重手选、手改文件，通知出错后保留待刷新状态。"""
        poster = self.folder / "poster.jpg"
        poster.write_bytes(b"mine")
        self.notify.side_effect = OSError("offline")
        with self.assertRaises(OSError):
            self.sync()
        self.video.with_suffix(".nfo").write_text("personal")
        self.notify.side_effect = None
        self.sync()
        self.assertEqual(self.notify.call_count, 2)
        self.assertEqual(poster.read_bytes(), b"mine")
        self.assertEqual(self.video.with_suffix(".nfo").read_text(), "personal")

    def test_filtered_and_unsafe_entries(self):
        """拒绝非目标目录、回收记录和符号链接。"""
        for operation in ["UPDATE asset SET disposal='trash'",
                          r"UPDATE asset SET disposal=NULL,path='L:\Library\..\ABC-123\ABC-123.mp4'"]:
            self.db.execute(operation)
            self.db.commit()
            self.sync()
            self.assertFalse(self.video.with_suffix(".nfo").exists())
        self.db.execute(r"UPDATE asset SET path='L:\Library\ABC-123\ABC-123.mp4'")
        self.db.commit()
        self.folder.rename(self.root / "outside")
        self.folder.symlink_to(self.root / "outside", target_is_directory=True)
        self.sync()
        self.notify.assert_not_called()
        self.assertFalse(self.video.with_suffix(".nfo").exists())

    def test_arrival_without_front_and_hidden_tag(self):
        """后续入库缺竖图时先展示完整封面，避免将已隐藏标签导出。"""
        from peach.web_catalog import DEFAULT_PROFILE_ID
        self.db.execute("UPDATE asset SET catalog_title=NULL")
        self.db.commit()
        self.sync()
        self.notify.assert_not_called()
        (self.root / "covers/front/ABC-123.jpg").unlink()
        self.db.execute("UPDATE asset SET catalog_title='新片'")
        self.db.execute("""INSERT INTO asset_tag_preference(profile_id,asset_id,normalized_tag,hidden,updated_at)
                           VALUES(?,1,'剧情',1,'now')""", (DEFAULT_PROFILE_ID,))
        self.db.commit()
        self.sync()
        self.assertIsNone(ET.parse(self.video.with_suffix(".nfo")).find("genre"))
        self.assertEqual((self.folder / "poster.jpg").read_bytes(), (self.folder / "fanart.jpg").read_bytes())
        self.notify.assert_called_once()

    def test_unchanged_covers_are_not_reloaded(self):
        """增量扫描跳过未变化的图片，目标丢失或源图变化时仍补写。"""
        from unittest.mock import patch
        self.sync()
        with patch.object(Path, "read_bytes", side_effect=AssertionError("不应重复读取图片")):
            self.assertEqual(self.sync()["written"], 0)
        (self.folder / "poster.jpg").unlink()
        Image.new("RGB", (200, 90)).save(self.root / "covers/ABC-123.jpg")
        self.assertEqual(self.sync()["written"], 2)
        with Image.open(self.folder / "fanart.jpg") as img:
            self.assertEqual(img.width, 200)

    def test_subtitle_only_refresh(self):
        """已有电影只新增字幕也要通知 Emby，下一轮无需重复刷新。"""
        self.sync()
        self.video.with_suffix('.zh.srt').write_text('subtitle')
        self.assertEqual(self.sync()['written'], 0)
        self.sync()
        self.assertEqual(self.notify.call_count, 2)

    def test_integrated_worker_takes_over_and_retries(self):
        """接管上版状态后不重写媒体。字幕单独变动只触发刷新，失败后重启可补发。"""
        from unittest.mock import patch
        from peach.emby_export import EmbySync

        self.sync()
        # 上版的缓存键使用独立容器的绝对路径，文件归属按相对路径保留。
        state = self.root / 'state.json'
        old = json.loads(state.read_text())
        old['images'] = {str(Path('/library') / Path(k).relative_to(self.root / 'library')): v
                         for k, v in old['images'].items()}
        state.write_text(json.dumps(old))
        self.notify.reset_mock()
        writable = False

        def service():
            """在临时目录模拟主服务持有的目录与账本。"""
            return EmbySync(self.root / 'ledger.db', self.root / 'covers', self.root / 'metadata',
                            lambda: writable, library=self.root / 'library', state=self.root / 'state.json')

        with patch.dict(os.environ, PEACH_EMBY_SYNC='1'), patch('peach.emby_export._refresh', self.notify):
            worker = service()
            worker.tick()
            self.assertEqual(worker.status['state'], 'paused')
            writable = True
            worker.tick()
            self.assertEqual(worker.status['written'], 0)
            self.notify.assert_not_called()
            migrated = json.loads(state.read_text())
            self.assertEqual(migrated['files'], old['files'])
            self.assertEqual(len(migrated['images']), 2)
            # 元数据挂载暂时掉线时，不能清空简介或推进检查点。
            (self.root / 'metadata').rename(self.root / 'offline')
            with self.assertLogs('peach.emby_export', level='WARNING'):
                worker.tick()
            self.assertEqual(worker.status['state'], 'error')
            self.assertEqual(json.loads(state.read_text()), migrated)
            (self.root / 'offline').rename(self.root / 'metadata')
            self.video.with_suffix('.zh.srt').write_text('demo')
            self.notify.side_effect = OSError('secret not for logs')
            with self.assertLogs('peach.emby_export', level='WARNING') as logs:
                worker.tick()
            self.assertNotIn('secret', str(logs.output))
            self.assertEqual(worker.status['state'], 'error')
            self.assertTrue(json.loads((self.root / 'state.json').read_text())['pending'])
            self.notify.side_effect = None
            worker = service()
            worker.tick()
            worker.tick()
            self.assertEqual(self.notify.call_count, 2)
            self.assertEqual(worker.status['state'], 'ok')
            self.assertEqual(worker.status['videos'], 1)
            self.assertTrue(self.video.samefile(self.root / 'seed.mp4'))

    def test_worker_exclusive_and_shutdown(self):
        """重复激活和第二个实例不能并发导出。停止时唤醒等待中的线程。"""
        import threading
        from unittest.mock import patch
        from peach.emby_export import EmbySync

        entered, release = threading.Event(), threading.Event()

        def held(*args):
            """第一轮停在文件处理中，让另一实例尝试同一状态文件。"""
            entered.set()
            release.wait(4)
            return dict(videos=1, written=0, errors=0)

        with patch.dict(os.environ, PEACH_EMBY_SYNC='1'), patch('peach.emby_export.sync', side_effect=held) as run:
            args = (self.root / 'ledger.db', self.root / 'covers', self.root / 'metadata', lambda: True)
            workers = [EmbySync(*args, library=self.root / 'library', state=self.root / 'state.json') for _ in range(2)]
            try:
                workers[0].start()
                workers[0].start()
                self.assertTrue(entered.wait(2))
                workers[1].tick()
                self.assertEqual(workers[1].status['state'], 'busy')
                self.assertEqual(run.call_count, 1)
            finally:
                release.set()
                workers[0].stop()
            self.assertEqual(workers[0].status['state'], 'stopped')
