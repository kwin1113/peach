"""按已有证据识别影片格式。纯读时投影，不写回来源标签或下载规则。"""
from __future__ import annotations

import re
import unicodedata

# 只认明确的系列和独立标记，不能把任意含 VR 的英文字母组合或普通对白算作 VR。
_SERIES = re.compile(r'(?<![A-Z0-9])(?:SIVR|IPVR|KAVR|MDVR|VRKM|HUNVR|WAVR|EBVR|KMVR|DSVR)[-_ ]?\d{2,7}(?!\d)')
_MARKER = r'(?:[48]K\s*)?VR(?:専用|专用|專用|180|360|動画)?'
_TITLE = re.compile(r'(?:【|〖|\[|\()\s*' + _MARKER + r'\s*(?:】|〗|\]|\))|^' + _MARKER + r'(?=$|[ ._:-])')
_LABEL = re.compile(r'(?:VIRTUAL REALITY|HIGH-QUALITY VR|VR EXCLUSIVE|虚拟现实|虛擬實境|' + _MARKER + r')')
# 发布名会同时带字幕、分辨率和否定说明。先去掉“非 VR”等短语，保留其他独立证据。
_NEGATED = re.compile(r'(?:非|不是|不含|(?<![A-Z])(?:NON|NOT|NO))[\s._-]*' + _MARKER)
_FILE = re.compile(r'(?<![A-Z0-9])' + _MARKER + r'(?![A-Z0-9])')
_FLAT = re.compile(r'(?:【|〖|\[|\()\s*(?:2D|平面版|通常版)\s*(?:】|〗|\]|\))')


def _text(value):
    """兼容全角、大小写及来源中带 name 的标签对象。"""
    if isinstance(value, dict):
        value = value.get('name')
    return unicodedata.normalize('NFKC', str(value or '')).strip().upper()


def classify(code=None, *titles, genres=(), labels=(), releases=()):
    """VR 证据优先。存在来源分类但没有 VR 标记时推定普通，只有画质、字幕或番号则未知。"""
    tags = {name for tag in genres or () if (name := _text(tag))}
    evidence = tags | {_text(label) for label in labels or ()}
    names = [_text(t) for t in titles if t]
    files = [_text(value) for value in releases or () if value]
    if (any(_LABEL.fullmatch(tag) for tag in evidence) or _SERIES.search(_text(code))
            or any(_TITLE.search(title) for title in names)
            or any(_FILE.search(_NEGATED.sub(' ', name)) or _SERIES.search(name) for name in files)):
        return 'vr'
    if tags or '2D' in evidence or any(_FLAT.search(name) for name in (*names, *files)):
        return 'flat'
    return 'unknown'


def combine(first, second):
    """跨站、跨分卷合并时保留较强证据，不因到达顺序不同丢失标记。"""
    return 'vr' if 'vr' in (first, second) else 'flat' if 'flat' in (first, second) else 'unknown'


def matches(value, mode):
    """旧接口未传格式时保持原全集。常规浏览由页面显式请求排除已确认的 VR。"""
    if mode == 'exclude_vr':
        return value != 'vr'
    return mode not in ('vr', 'flat', 'unknown') or value == mode
