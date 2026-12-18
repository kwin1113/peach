"""挂载来源注册表、配置保护与 SQL/逐项求值的一致性。"""
from dataclasses import replace
from pathlib import Path
import sqlite3
import tempfile
from types import SimpleNamespace
import unittest

from peach import media_configuration, media_sources, settings_file


class MediaSourceCostTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.config = replace(settings_file.PeachConfig(self.root, self.root / "config.toml"),
            locations={"local": ("G:/Movies", "G:/Movies/Direct", "O:/Public", "O:/Private", "M:/")},
            media_costs={"g:/movies": "metered", "G:/Movies/Direct": "free", "O:/Private": "metered", "M:/": "metered"})

    def test_registry_has_mount_sources_and_proxy_defaults(self):
        self.assertEqual(media_sources.SCANNABLE_LOCATIONS, ("local",))
        self.assertEqual(media_sources.SOURCE_COSTS["local"], "free")
        self.assertTrue(media_configuration.validate([{"location":"115","path":"O:/Media"}], windows=True)[2])

    def test_pt_staging_is_local_without_becoming_scannable(self):
        """原地入库走本地播放成本，仍不进入普通目录扫描列表。"""
        self.assertNotIn("pt_staging", media_sources.SCANNABLE_LOCATIONS)
        self.assertEqual(media_sources.cost_for("pt_staging", "a.mp4", self.config), "free")
        expression, params = media_sources.cost_sql(config=self.config)
        with sqlite3.connect(":memory:") as conn:
            row = conn.execute(f"SELECT {expression} FROM (SELECT 'pt_staging' AS location,'a.mp4' AS path)",
                               params).fetchone()
            self.assertEqual(row[0], "free")

    def test_minimal_configuration_objects_use_source_defaults(self):
        for config in (SimpleNamespace(locations={"local": ("B:/",)}), SimpleNamespace()):
            self.assertEqual(media_sources.cost_for("local", "B:\\film.mp4", config), "free")
            expression, params = media_sources.cost_sql(config=config)
            with sqlite3.connect(":memory:") as connection:
                value = connection.execute(
                    f"SELECT {expression} FROM (SELECT 'local' AS location,'B:\\film.mp4' AS path)", params).fetchone()[0]
            self.assertEqual(value, "free")

    def test_longest_root_directory_boundary_and_unknown_paths(self):
        cases = [
            ("local", "G:\\Movies\\film.mp4", "metered"),
            ("local", "g:\\movies\\Direct\\film.mp4", "free"),
            ("local", "G:\\MoviesOther\\film.mp4", "free"),
            ("local", "O:\\Public\\film.mp4", "free"),
            ("local", "O:\\Private\\film.mp4", "metered"),
            ("local", "O:\\Outside\\film.mp4", "free"),
            ("local", "M:\\film.mp4", "metered"),
            ("unknown", "X:\\film.mp4", "metered"),
            ("local", "R:\\film.mp4", "free"),
            ("local", "B:\\film.mp4", "free"),
        ]
        expression, params = media_sources.cost_sql("a.location", "a.path", config=self.config)
        with sqlite3.connect(":memory:") as connection:
            for location, path, expected in cases:
                with self.subTest(location=location, path=path):
                    actual = media_sources.cost_for(location, path, self.config)
                    result = connection.execute(
                        f"SELECT {expression} FROM (SELECT ? AS location, ? AS path) a",
                        (*params, location, path)).fetchone()[0]
                    self.assertEqual((actual, result), (expected, expected))

    def test_null_and_empty_paths_aggregate_configured_root_protection(self):
        config = replace(self.config, media_costs={"G:/Movies": "free", "G:/Movies/Direct": "free",
            "O:/Public": "free", "O:/Private": "metered", "M:/": "free"})
        expression, params = media_sources.cost_sql(config=config)
        with sqlite3.connect(":memory:") as connection:
            for location, expected in (("local", "metered"),):
                for path in (None, ""):
                    result = connection.execute(
                        f"SELECT {expression} FROM (SELECT ? AS location, ? AS path)",
                        (*params, location, path)).fetchone()[0]
                    self.assertEqual(result, expected)
                    self.assertEqual(media_sources.cost_for(location, config=config), expected)

    def test_sql_expression_can_filter_assets_with_bound_parameters(self):
        expression, params = media_sources.cost_sql(config=self.config)
        with sqlite3.connect(":memory:") as connection:
            connection.execute("CREATE TABLE asset(location TEXT,path TEXT)")
            connection.executemany("INSERT INTO asset VALUES(?,?)", [
                ("local", "O:\\Public\\film.mp4"), ("local", "O:\\Private\\film.mp4")])
            rows = connection.execute(f"SELECT path FROM asset WHERE ({expression})=?",
                                      (*params, "free")).fetchall()
        self.assertEqual(rows, [("O:\\Public\\film.mp4",)])

    def test_nested_roots_are_refused_before_the_file_is_written(self):
        with self.assertRaisesRegex(settings_file.SettingsFileError, "互相包含"):
            settings_file.write(self.config)
        self.assertFalse(self.config.path.exists())

    def test_config_roundtrip_preserves_root_overrides_and_effective_form_cost(self):
        config = replace(self.config, locations={"local": ("G:/Movies", "O:/Public", "O:/Private", "M:/")},
                         media_costs={"G:/Movies": "metered", "O:/Public": "free"})
        settings_file.write(config)
        loaded = settings_file.load_config(environ={"PEACH_DATA_ROOT": str(self.root)})
        self.assertEqual(loaded.media_costs, {"G:/Movies": "metered", "O:/Public": "free"})
        rows = media_configuration.rows(loaded, windows=True)
        self.assertEqual([row["cost"] for row in rows], ["metered", "free", "free", "free"])
        costs = media_configuration.costs([{"location": "local", "path": "G:/Movies", "cost": "free"}],
                                         loaded, windows=True)
        self.assertEqual(costs["G:\\Movies"], "free")

    def test_invalid_cost_values_are_rejected_without_filesystem_work(self):
        for value in (True, "proxy", [], None):
            self.assertTrue(media_configuration.validate([
                {"location": "local", "path": "O:/", "cost": value}], windows=True)[2])
        settings_file.write(replace(self.config, locations={"local": ("G:/Movies",)}, media_costs={"G:/": "unknown"}))
        with self.assertRaisesRegex(settings_file.SettingsFileError, "free.*metered"):
            settings_file.load_config(environ={"PEACH_DATA_ROOT": str(self.root)})
        with self.assertRaisesRegex(ValueError, "column name"):
            media_sources.cost_sql("a.location; DROP TABLE asset", config=self.config)
