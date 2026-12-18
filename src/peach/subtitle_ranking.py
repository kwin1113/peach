"""按可复核的时间轴数据给字幕排序。分数不能证明译文准确或声音同步。"""
from __future__ import annotations

import hashlib
import math
import re
import subprocess

DEFAULT_LIMIT = 6
MAX_LIMIT = 12
_STAMP = re.compile(r'(\d{2}):(\d{2}):(\d{2}),(\d{3})')


def duration(video, known):
    """已测量时优先使用账本秒数。未测量的影片只探测容器时长，不解码正片。"""
    try:
        if known and math.isfinite(float(known)) and float(known) > 0:
            return float(known)
        result = subprocess.run(['ffprobe', '-v', 'error', '-protocol_whitelist', 'file',
                                 '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                                capture_output=True, timeout=15, check=True)
        value = float(result.stdout)
        if math.isfinite(value) and value > 0:
            return value
    except (ValueError, OSError, subprocess.SubprocessError):
        pass
    return None


def _seconds(stamp):
    """将标准 SRT 时间码转换成秒，保留毫秒精度。"""
    hour, minute, second, ms = map(int, stamp)
    return hour * 3600 + minute * 60 + second + ms / 1000


def fingerprint(data):
    """忽略编码标记、行尾和多余空格，保留时间与文字，简繁不同的字幕仍可独立选择。"""
    return hashlib.sha256(b' '.join(data.removeprefix(b'\xef\xbb\xbf').split())).hexdigest()


def assess(data, seconds, language):
    """统计首尾跨度、有效条数和乱序、越界、重叠比例。未知片长时不虚构覆盖率。"""
    first, last, previous, seen = math.inf, 0, 0, set()
    valid = bad = 0
    for block in data.decode('utf-8').strip().split('\n\n'):
        lines = block.split('\n')
        stamps = _STAMP.findall(lines[1]) if len(lines) > 2 else []
        if len(stamps) != 2:
            bad += 1
            continue
        start, end = map(_seconds, stamps)
        if (end <= start or (start, end) in seen or
                (seconds and end > seconds + max(3, seconds * .01))):
            bad += 1
            continue
        seen.add((start, end))
        if start < previous - .25:
            bad += 1
        first, last, previous = min(start, first), max(end, last), end
        valid += 1
    if not valid or bad > valid:
        return None
    # 首尾跨度与字幕显示时长不同。计数项有上限，避免短句被切碎后无条件胜出。
    coverage = min(1, (last - first) / seconds) if seconds else None
    density = min(1, valid / max(1, (seconds or last) / 20))
    score = (55 * (coverage if coverage is not None else .5) + 20 * density
             + 22 * valid / (valid + bad) + (3 if language == 'zh-Hans' else 0))
    return dict(lines=valid, score=round(score, 1), coverage=round(100 * coverage, 1)
                if coverage is not None else None, anomalies=bad)


def rank(entries, seconds):
    """同一内容只保留一次；评分相同时简中优先，站点返回次序用于最终平局。"""
    ranked = []
    seen = set()
    for choice, data in entries:
        digest = fingerprint(data)
        if digest in seen:
            continue
        stats = assess(data, seconds, choice['language'])
        if stats is None:
            continue
        seen.add(digest)
        ranked.append(({**choice, **stats}, data))
    ranked.sort(key=lambda pair: (-pair[0]['score'], pair[0]['language'] != 'zh-Hans'))
    return [({**choice, 'recommended': i == 0}, data) for i, (choice, data) in enumerate(ranked)]
