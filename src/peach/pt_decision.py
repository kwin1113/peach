"""手动搜索、试算和自动投递共享同一套硬性判据与稳定排序。"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation

from .catalog_rules import (
    jav_edition_badges, normalise_code_key, release_code_from_filename, same_release_code,
)
from .catalog_vocabulary import CHINESE_SUBTITLES, EDITION_ORDER
from .content_words import COMPILATION_TITLE
from .pt_sites.base import SiteRelease, parse_utc_text

_HEIGHT = re.compile(r"(?<![a-z0-9])(4320p?|2160p?|1440p?|1080[pi]?|720p?|480p?|4k|8k|uhd)(?![a-z0-9])", re.I)
_COMPILATION = re.compile(r"\b(?:compilation|collection|pack)\b|" + COMPILATION_TITLE, re.I)


@dataclass(frozen=True)
class Decision:
    """按判定顺序输出所有原因，比较字段供试算与历史核对。"""

    outcome: str
    reasons: tuple[str, ...]
    evidence: dict


def identity(release: SiteRelease) -> str:
    """复用原有番号及版次后缀解析，禁止子串命中。"""
    return normalise_code_key(release_code_from_filename(unicodedata.normalize("NFKC", release.title)))


def _features(release: SiteRelease) -> tuple[int | None, list[str]]:
    """仅以明确分辨率标签推断高度，不从文件体积猜测。"""
    text = unicodedata.normalize("NFKC", f"{release.title} {release.subtitle}")
    match = _HEIGHT.search(text)
    value = match[1].lower() if match else ""
    height = {"uhd": 2160, "4k": 2160, "8k": 4320}.get(value)
    if value and not height:
        height = int(value.rstrip("pi"))
    return height, jav_edition_badges(text, identity(release))


def _promo_reason(release: SiteRelease, require: dict, now: datetime) -> str | None:
    """折扣倍率必须明确为零。未核实的空截止字段不能按永久免费处理。"""
    try:
        value = Decimal(str(release.download_factor))
        if not value.is_finite() or value < 0:
            return "MISSING_EVIDENCE"
        if value != 0:
            return "NOT_FREE"
    except InvalidOperation:
        return "MISSING_EVIDENCE"
    if release.promo_end_kind == "indefinite":
        if require.get("require_known_end_time"):
            return "END_TIME_REQUIRED"
        if release.promo_evidence.get("reason") == "indefinite_verified":
            return None
    if release.promo_end_kind == "fixed":
        end = parse_utc_text(release.promo_until or "")
        if end:
            remaining = (end - now).total_seconds()
            if remaining <= 0:
                return "PROMO_EXPIRED"
            if remaining < max(0, require.get("promo_margin_s", 0)):
                return "PROMO_TOO_SHORT"
            return None
    return "MISSING_EVIDENCE"


def recommendation_features(release: SiteRelease, decision: Decision) -> dict:
    """只暴露排序所需的公开特征。免费判断复用订阅规则，不泄露原始站点响应。"""
    return {"height": decision.evidence["height"],
            # 站点明确标注的中字参与批量推荐，不把标题推断反向写成站点标签。
            "chinese_subtitles": bool({"中字", "中文字幕"}.intersection(release.site_labels))
            or CHINESE_SUBTITLES in decision.evidence["editions"],
            "verified_free": _promo_reason(release, {}, datetime.now(UTC)) is None}


def _content_checks(release, require, editions, height, reject):
    """内容硬限制和数字门槛采用含边界比较，未知值不能通过自动筛选。"""
    if require.get("exclude_compilation") and _COMPILATION.search(release.title):
        reject("COMPILATION")
    if require.get("editions") and not set(require["editions"]).intersection(editions):
        reject("EDITION_MISMATCH")
    for name, actual, reason in (("min_height", height, "LOW_RESOLUTION"),
                                 ("min_bytes", release.size_bytes, "TOO_SMALL"),
                                 ("max_bytes", release.size_bytes, "TOO_LARGE"),
                                 ("min_seeders", release.seeders, "LOW_SEEDERS")):
        bound = require.get(name)
        if bound is None:
            continue
        if actual is None:
            reject("MISSING_EVIDENCE", "wait")
        elif (actual > bound if name.startswith("max") else actual < bound):
            reject(reason)


def decide(release: SiteRelease, rule: dict, *, code: str = "", now: datetime | None = None,
           inventory: dict | None = None, transport: str = "torrent") -> Decision:
    """显式保留硬拒绝、人工复核和暂时等待，不把缺证据当成数值零。"""
    now = now or datetime.now(UTC)
    inventory = inventory or {}
    require = rule.get("require", {})
    key = identity(release)
    height, editions = _features(release)
    failures = {}

    def reject(reason, outcome="excluded"):
        """保持首次出现的判定位置，同类缺证据只记录一次。"""
        failures.setdefault(reason, outcome)

    if code and key and not same_release_code(code, key):
        reject("CODE_CONFLICT")
    if not release.remote_id or ((code or require.get("exact_code")) and not key):
        reject("AMBIGUOUS_IDENTITY", "review")
    if inventory.get("denied") or (rule.get("transports") and transport not in rule["transports"]):
        reject("SOURCE_DENIED")
    for flag, reason in (("owned", "ALREADY_OWNED"), ("busy", "IN_PROGRESS"),
                         ("stale", "STALE_INVENTORY"), ("partial", "PARTIAL_SOURCES")):
        if inventory.get(flag) and not (flag == "partial" and rule.get("allow_partial")):
            reject(reason, "excluded" if flag == "owned" else "wait")
    _content_checks(release, require, editions, height, reject)
    if require.get("free_only"):
        reason = _promo_reason(release, require, now)
        if reason:
            reject(reason, "wait" if reason == "MISSING_EVIDENCE" else "excluded")
    for flag, reason in (("mapping", "NO_MAPPING"), ("capacity", "INSUFFICIENT_SPACE"),
                         ("online", "CLIENT_OFFLINE")):
        if inventory.get(flag) is False:
            reject(reason, "wait")
    evidence = {"code_key": key, "height": height, "editions": editions,
                "size_bytes": release.size_bytes, "seeders": release.seeders,
                "download_factor": release.download_factor, "promo_end_kind": release.promo_end_kind,
                "promo_until": release.promo_until}
    verdict = next((v for v in ("excluded", "review", "wait") if v in failures.values()), "eligible")
    return Decision(verdict, tuple(failures), evidence)


def rank_key(release: SiteRelease, rule: dict, *, site_id: str = "", priority: int = 0,
             transport: str = "torrent") -> tuple:
    """版次偏好优先，大小顺序可变。未知字段永远靠后，最终由稳定身份决胜。"""
    prefer = rule.get("prefer", ())
    height, editions = _features(release)
    order = [item for item in prefer if item in EDITION_ORDER]
    edition = next((i for i, item in enumerate(order) if item in editions), len(order))
    size = (release.size_bytes or 0) * (1 if "size_asc" in prefer else -1)
    return ("pt_first" in prefer and transport != "torrent", edition, -(height or 0),
            release.size_bytes is None, size, priority, release.seeders is None,
            -(release.seeders or 0), site_id, release.remote_id)
