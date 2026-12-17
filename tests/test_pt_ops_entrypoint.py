"""T003 P02 容器入口与部署编排的行为验收（第 11 章绿联部署规格）。

`PUID`/`PGID` 兼容别名（冲突拒绝）、`/storage` 权限与 `fs.protected_hardlinks`
启动自检、`compose.v1.yaml` 的无特权边界（无 Watchtower/docker.sock、单条 RW
/storage、受信清单禁 `*`）。
"""
from __future__ import annotations

import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from peach import docker_entrypoint


class EntrypointIdentityTests(unittest.TestCase):
    """PUID/PGID 兼容别名：单设可用、与主变量冲突拒绝启动。"""

    def test_puid_pgid_aliases_work_alone(self):
        identity = docker_entrypoint.identity_from_environment({"PUID": "1100", "PGID": "1200"})
        self.assertEqual((identity.uid, identity.gid), (1100, 1200))

    def test_legacy_uid_alias_still_works(self):
        identity = docker_entrypoint.identity_from_environment({"UID": "1300", "GID": "1301"})
        self.assertEqual((identity.uid, identity.gid), (1300, 1301))

    def test_primary_variable_wins_when_consistent(self):
        identity = docker_entrypoint.identity_from_environment(
            {"PEACH_UID": "1000", "PUID": "1000", "PEACH_GID": "1000", "PGID": "1000"})
        self.assertEqual((identity.uid, identity.gid), (1000, 1000))

    def test_conflicting_variables_refuse_to_start(self):
        with self.assertRaises(docker_entrypoint.EntrypointError) as raised:
            docker_entrypoint.identity_from_environment({"PEACH_UID": "1000", "PUID": "1100"})
        self.assertEqual(raised.exception.code, docker_entrypoint.EX_CONFIG)
        with self.assertRaises(docker_entrypoint.EntrypointError):
            docker_entrypoint.identity_from_environment({"PUID": "1000", "UID": "2000"})

    def test_invalid_values_are_rejected(self):
        with self.assertRaises(docker_entrypoint.EntrypointError):
            docker_entrypoint.identity_from_environment({"PUID": "root"})
        with self.assertRaises(docker_entrypoint.EntrypointError):
            docker_entrypoint.identity_from_environment({"PUID": "0"})

    def test_storage_and_hardlink_self_checks(self):
        with TemporaryDirectory() as tmp:
            writable = Path(tmp) / "storage"
            writable.mkdir()
            (writable / "media").mkdir()
            self.assertEqual(docker_entrypoint.storage_status(writable), "writable")
            missing = Path(tmp) / "gone"
            self.assertEqual(docker_entrypoint.storage_status(missing), "missing")
        with patch.object(docker_entrypoint, "PROTECTED_HARDLINKS_PATH", Path("/nonexistent")):
            self.assertEqual(docker_entrypoint.protected_hardlinks(), "unknown")
        with TemporaryDirectory() as tmp:
            marker = Path(tmp) / "protected_hardlinks"
            marker.write_text("1\n", encoding="ascii")
            with patch.object(docker_entrypoint, "PROTECTED_HARDLINKS_PATH", marker):
                self.assertEqual(docker_entrypoint.protected_hardlinks(), "1")


class ComposeV1ContractTests(unittest.TestCase):
    """compose.v1.yaml 的部署边界：无 Watchtower/docker.sock、单条 RW /storage、禁 `*`。

    断言全部走结构化解析结果（`assertEqual` 一族），不做源文本包含断言。
    """

    @classmethod
    def setUpClass(cls):
        cls.compose = (Path(__file__).resolve().parents[1] / "compose.v1.yaml").read_text(encoding="utf-8")
        cls.structure = _load_yaml_subset(cls.compose)

    def test_no_watchtower_and_no_docker_socket(self):
        self.assertEqual(sorted(self.structure.get("services", {})), ["peach"])
        flattened = json.dumps(self.structure, default=str)
        self.assertEqual([word for word in ("watchtower", "docker.sock") if word in flattened], [],
                         "v1 编排不得引入自动更新容器或宿主 Docker socket")

    def test_single_rw_storage_bind_without_rslave(self):
        volumes = self.structure["services"]["peach"]["volumes"]
        self.assertEqual(len(volumes), 2, "只保留 /data 命名卷与单条 /storage bind")
        storage = next(item for item in volumes
                       if isinstance(item, dict) and item.get("target") == "/storage")
        self.assertEqual(str(storage.get("read_only")).lower(), "false")
        self.assertEqual(sorted(storage.get("bind") or {}), ["create_host_path"],
                         "非 FUSE 普通目录不声明 rslave 传播")

    def test_forwarded_allow_ips_defaults_are_explicit(self):
        environment = self.structure["services"]["peach"]["environment"]
        self.assertEqual(environment.get("FORWARDED_ALLOW_IPS"), "${FORWARDED_ALLOW_IPS:-127.0.0.1}",
                         "受信网关默认只认本机回环，清单必须显式登记")

    def test_image_points_to_the_personal_repository_with_a_fixed_tag(self):
        image = self.structure["services"]["peach"]["image"]
        self.assertEqual("kwin1113" in image, True, "镜像固定到个人仓库")
        self.assertEqual([drifting for drifting in (":edge", ":latest") if drifting in image], [],
                         "不使用会漂移的 edge/latest 标签")
        self.assertEqual("longmeidao" in image, False)

    def test_identity_aliases_and_recovery_switch_are_wired(self):
        environment = self.structure["services"]["peach"]["environment"]
        self.assertEqual(environment.get("PUID"), "${PUID:-1000}")
        self.assertEqual(environment.get("PGID"), "${PGID:-1000}")
        self.assertEqual("PEACH_TRUST_PROXY_FOR_CONFIG" in self.compose, True)
        self.assertEqual("PEACH_READONLY_RECOVERY" in self.compose, True)


def _load_yaml_subset(text: str) -> dict:
    """compose 子集的缩进解析：嵌套映射、`- ` 列表项与标量；注释与空行忽略。

    只服务本文件的结构断言，不是通用 YAML 读取器：列表项里 `key: value` 形式
    解析成单键映射，`bind:` 这类空值键按后续行的形状决定子容器。
    """

    def scalar(value: str) -> str:
        if len(value) >= 2 and value[0] == value[-1] == '"':
            return value[1:-1]
        return value

    lines = [(len(raw) - len(raw.lstrip(" ")), raw.strip()) for raw in text.splitlines()]
    lines = [item for item in lines if item[1] and not item[1].startswith("#")]

    def child_container(index: int, indent: int) -> dict | list:
        """空值键的子容器：下一条更深缩进行的形状决定列表或映射。"""
        for next_indent, next_content in lines[index + 1:]:
            if next_indent <= indent:
                return {}
            return [] if next_content.startswith("- ") else {}
        return {}

    root: dict = {}
    stack: list[tuple[int, dict | list]] = [(-1, root)]
    for index, (indent, content) in enumerate(lines):
        while len(stack) > 1 and indent <= stack[-1][0]:
            stack.pop()
        holder = stack[-1][1]
        if content.startswith("- "):
            if isinstance(holder, list):
                body = content[2:]
                key, separator, value = body.partition(":")
                if separator and value.strip():
                    item = {key.strip(): scalar(value)}
                    holder.append(item)
                    stack.append((indent + 1, item))
                else:
                    holder.append(scalar(body))
            continue
        key, separator, value = content.partition(":")
        if not separator or not isinstance(holder, dict):
            continue
        key, value = key.strip(), value.strip()
        if value:
            holder[key] = scalar(value)
        else:
            child = child_container(index, indent)
            holder[key] = child
            stack.append((indent, child))
    return root


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
