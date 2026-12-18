"""媒体字节的出口：播放、分片、字幕、缩图、封面、头像与外链圆标。

这一层只做取路径与拼响应头，不做媒体判断——能不能播、走 Range 还是 HLS、要不要
转码，全在 `media`／`transcodes`／`segments` 里。三个媒体异常（`MediaNotFound`、
`MediaOffline`、`MediaUnavailable`）由 `api.py` 的异常处理器统一收口，路由里不要
再手抄同一组 try/except。

外链图标、封面等只接受已有记录标识，服务器自行核对地址。
"""
from __future__ import annotations

import asyncio
import hashlib
import json
import logging
import re
import threading
import time
from functools import partial
from pathlib import Path
from typing import Literal
from urllib.parse import quote, urlsplit

import httpx
from filelock import FileLock
from fastapi import APIRouter, Depends, Request
from fastapi.responses import (
    FileResponse, JSONResponse, PlainTextResponse, RedirectResponse, Response,
)
from starlette.staticfiles import StaticFiles
from starlette.background import BackgroundTask, BackgroundTasks
from starlette.requests import ClientDisconnect

from . import (
    avatar_face, avatar_online, avatar_picker, avatar_provider, cover_artwork, follow_assets, images, interface_text,
    jav_poster_crop, link_marks, link_status, peach_proxy, public_http, scraping_access, site_icons,
    social_links, subtitles,
    taste_history, timeline_sheets, web_timeline_thumbnails,
)
from .playback_loudness import local_video
from .config import GENERATED_DIR, PROJECT_ROOT
from .entities import resolve_entity_id
from .fsutil import atomic_path
from .follow import FollowSourceError
from .follow_avatar import profile_avatar_tiers, profile_identities, resolve_official_avatar
from .follow_stream import (
    FollowProxyError, ResolvedFollowMedia, open_upstream,
)
from .media import MediaOffline, MediaUnavailable
from .previews import ENTITY_IMAGE_KINDS, ENTITY_THUMB_TYPE, PreviewUnavailable, entity_image_key
from .remote_media_cache import AVATAR_REFRESH_SECONDS, FAVICON_REFRESH_SECONDS, cache_for
from .preview_cache import PreviewCache
from .routes_auth import require_auth
from .segments import SegmentCancelled, SegmentUnavailable, build_hls_playlist
from .streaming import (
    _cancel_and_wait, _wait_for_disconnect,
    BufferedFileResponse, CancellableFileResponse, SplicedMp4Response, run_until_disconnect,
)
from .remote_media_cache import MEDIA_SECURITY_HEADERS
from .transcodes import TranscodeCancelled, TranscodeNeedsSession, TranscodeUnavailable, parse_decode
from .user_messages import UserFacingError, UserValueError, error_detail, error_fields, message_fields
from .web_subtitle_tracks import _subtitle_bytes, _subtitle_rows, subtitle_tracks

router = APIRouter()

#: 生成物的缓存时长。这些端点按馆藏记录 id 取图：内容换了 id 也就换了
#: （封面重生成写的是新文件），所以一年也不嫌长。
#: 不加 immutable——那会让浏览器连刷新都不再回源，真要换图就只能干等过期。
MEDIA_CACHE_SECONDS = 365 * 24 * 3600

#: 头像单独短一档：id 不变但人会换头像，作者换得还挺勤。
#: 图里不写字：这一层不知道界面语言，画一个中性的播放三角就够。
PLACEHOLDER_CONTENT_TYPE = "image/svg+xml"
PLACEHOLDER_IMAGE = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90">'
    '<rect width="160" height="90" fill="#1f1f22"/>'
    '<path d="M68 33 100 45 68 57 Z" fill="#4c4c52"/>'
    '</svg>'
).encode("utf-8")


AVATAR_CACHE_SECONDS = AVATAR_REFRESH_SECONDS


def _asset_root(state) -> Path:
    return Path(state.settings.candidate_root) / follow_assets.ROOT_NAME


def _cached_follow_asset(state, kind, key, ttl, fetch):
    """已有元数据图片立即返回，过期刷新在响应发送后复用原缓存入口。"""
    root = _asset_root(state)
    path = follow_assets.cache_path(root, kind, key)
    if path.is_file():
        refresh = (not follow_assets.is_fresh(path, ttl)
                   and not follow_assets.is_fresh(path.with_suffix('.failed'), follow_assets.RETRY_SECONDS))
        background = BackgroundTask(follow_assets.cached_image, root, kind, key, ttl, fetch) if refresh else None
        return path, background
    return follow_assets.cached_image(root, kind, key, ttl, fetch), None


def _asset_response(request: Request, path: Path | None, *, placeholder: bool = True):
    """这些端点只出现在 `<img src>` 里，所以取不到时回的是占位图而不是 JSON：

    错误正文对 `<img>` 毫无意义，只会留下一个碎图。状态码仍然是 404。

    浏览器照样把 404 带的占位图当成加载成功，`error` 不触发。头像后面有一条兜底链
    （归档站那张，再到首字母，`data-fallbacks`／`data-drop`），占位图会把它整条截住，
    圆框里留一枚播放键：头像传 `placeholder=False`，404 不带图，`<img>` 报错走下一环。
    """
    if path is None:
        if not placeholder:
            return Response(status_code=404, headers={"cache-control": "no-store"})
        return Response(PLACEHOLDER_IMAGE, status_code=404,
                        media_type=PLACEHOLDER_CONTENT_TYPE,
                        headers={"cache-control": "no-store"})
    return _image_response(request, path, media_type=follow_assets.content_type(path))

#: FANBOX 官方身份的两种写法：pixiv 数字 user id，或 FANBOX 创作者 id。
_FANBOX_IDENTITY_RE = re.compile(r"[A-Za-z0-9_-]{1,80}")

LOGGER = logging.getLogger(__name__)


def _image_response(request: Request, path: Path, media_type: str | None = None):
    """固定图片 URL 使用私有缓存，并按文件 ETag 复验。"""
    from .smb_media import SmbResource
    if isinstance(path, SmbResource):
        from .smb_response import SmbResponse
        return SmbResponse(path, media_type=media_type)
    response = FileResponse(path, media_type=media_type, stat_result=path.stat())
    response.headers.update(MEDIA_SECURITY_HEADERS)
    response.headers["Cache-Control"] = "private, no-cache"
    if StaticFiles().is_not_modified(response.headers, request.headers):
        return Response(status_code=304, headers={
            **MEDIA_SECURITY_HEADERS,
            "ETag": response.headers["etag"],
            "Cache-Control": response.headers["cache-control"],
        })
    return response


def _repaired_header(state, asset_id: int, source: Path, stat=None):
    """已经修好的 MP4 头；没有就是 None。只查不算，算是 `_needs_conversion` 的事。"""
    store = getattr(state, "header_repairs", None)
    return None if store is None else store.lookup(asset_id, source, stat=stat)


def _needs_conversion(state, asset_id: int, source: Path, session: str,
                      decode: frozenset[str] = frozenset(), *, stat=None) -> bool:
    """起播时要不要转码。只有 `/api/stream-plan` 问这一句。

    缺 ctts 的片子只是时间戳错乱，重建一份头就能直接按 Range 播，不必重编码。头还没
    算出来时先照旧走 HLS，同时在后台补上；补好之后同一部片下次起播就走 Range。

    HLS 那两个端点不问：一次播放的分片计划要在整段会话里保持同一个形状，边车中途落地
    会让固定 6 秒的计划换成按关键帧切的，剩下的分片索引全对不上。

    `decode` 是浏览器报的解码能力（ADR-0163）：报了能解 HEVC，HEVC 的 MP4 就不算要转码。
    """
    if not state.transcode_service.requires_conversion(
            source, session=session, registry=state.stream_sessions, stat=stat, decode=decode):
        return False
    store = getattr(state, "header_repairs", None)
    if store is None or not state.transcode_service.decode_order_timestamps(
            source, session=session, registry=state.stream_sessions, stat=stat, decode=decode):
        return True
    if store.lookup(asset_id, source, stat=stat) is not None:
        return False
    store.request(asset_id, source)
    return True


def _hls_plan(state, asset_id: int, session: str = "", conversion: bool | None = None,
              force_transcode: bool = False, *, located=None):
    """解析 HLS 的片源路径与分片计划；任何一步不成立就返回 None 走 Range。

    要重编码的片源按固定 6 秒切，时长先看账本，账本没记或记成负数就用 ffprobe 报的；
    探测也拿不到才放弃，否则浏览器只能退回 `/stream`，那条路要先把整部片转完才出第一个字节。
    原样封装的 HLS 仍要账本时长与关键帧表。

    要转换的片源先问 `hls_mode`：H.264 8 位视频按关键帧切、码流原样复制（MKV 读 Cues，MP4 读
    `stss`），音轨不兼容时只转音轨；读不到关键帧就退回按 6 秒重编码。`force_transcode` 是播放器
    退到视频重编码时要的那一套。返回的第四项是处理方式：`copy`、`audio` 或 `transcode`。

    `conversion` 是起播时已经得出的结论。给不出时按片源本身判：播放列表和分片端点走的
    就是这条，它们不看重建好的 MP4 头，理由见 `_needs_conversion`。
    """
    if located is None:
        asset = state.media_engine.asset(asset_id)
        source, source_stat = state.media_engine.filesystem.located(asset)
    else:
        asset, source, source_stat = located
    duration = asset.duration if asset.duration and asset.duration > 0 else 0.0
    needs_conversion = (conversion if conversion is not None else state.transcode_service.requires_conversion(
        source, session=session, registry=state.stream_sessions, stat=source_stat))
    if force_transcode or needs_conversion:
        duration = duration or state.transcode_service.media_duration(
            source, session=session, registry=state.stream_sessions, stat=source_stat)
        mode = ("transcode" if force_transcode else state.transcode_service.hls_mode(
            source, session=session, registry=state.stream_sessions, stat=source_stat))
        if mode != "transcode" and duration > 0:
            plan = state.hls_service.plan(source, duration, stat=source_stat)
            if plan:
                return asset, source, plan, mode
        plan = state.hls_service.conversion_plan(duration) if duration > 0 else []
        return (asset, source, plan, "transcode") if plan else None
    # 播放列表和分片端点显式请求 HLS，不受默认播放方式影响。
    if state.media_engine.plan_for(asset, mode="hls").protocol != "hls" or duration <= 0:
        return None
    plan = state.hls_service.plan(source, duration, stat=source_stat)
    return None if not plan else (asset, source, plan, "copy")


def _session_plan(state, asset_id: int, session: str, force_transcode: bool = False):
    """这次播放的分片计划：播放列表算出来记在会话上，分片端点直接取（`SessionPlans`）。

    重启后续播的分片没有记录，当场再算一次并记下。
    """
    plans = getattr(state, "hls_session_plans", None)
    variant = "transcode" if force_transcode else ""
    if plans is not None and (known := plans.get(session, asset_id, variant)) is not None:
        return known
    resolved = _hls_plan(state, asset_id, session, force_transcode=force_transcode)
    if plans is not None and resolved is not None:
        plans.put(session, asset_id, resolved, variant)
    return resolved


@router.post("/api/external-playback")
def external_playback(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    from . import product_usage, settings_file
    return product_usage.observe_response(settings_file.active(), ('external_playback',),
                                          lambda: _external_playback(request, id))


def _external_playback(request: Request, id: int):
    from .external_playback import TTL_SECONDS, issue
    from .routes_auth import _named_origin, _origin_key, _tunnel_origin
    from fastapi import HTTPException
    state = request.app.state
    asset = state.media_engine.asset(id)
    state.media_engine.filesystem.file_for(asset, thumbnail=False)
    supplied = request.headers.get('origin')
    raw = supplied or str(request.base_url)
    parsed = urlsplit(raw)
    if any(ord(char) <= 32 or ord(char) == 127 for char in raw) or parsed.username or parsed.password:
        raise HTTPException(400, message_fields('api.media.invalidPlaybackOrigin'))
    key = _origin_key(raw) if supplied else (_tunnel_origin(request) or _named_origin(request) or _origin_key(raw))
    if key is None:
        raise HTTPException(400, message_fields('api.media.invalidPlaybackOrigin'))
    scheme, host, port = key
    host = f'[{host}]' if ':' in host else host
    origin = f'{scheme}://{host}' + (f':{port}' if port is not None else '')
    ticket = issue(state.external_playback_key, id, origin=origin)
    query = f"ticket={ticket}&origin={quote(origin, safe='')}"
    path = f"/external-stream/{id}?{query}"
    playlist = f"/external-playlist/{id}.m3u?{query}"
    return JSONResponse({"url": path, "playlist": playlist, "expires_in": TTL_SECONDS},
                        headers={"Cache-Control": "no-store"})


def _label(code: str) -> dict:
    """列表项的显示名：`label` 是按 zh-CN 渲染的原文，`label_code` 给页面取译文（ADR-0159）。"""
    return {'label': interface_text.text(f'server:{code}'), 'label_code': code}


@router.get('/api/local-players')
def local_players(request: Request, args=Depends(require_auth)):
    from . import local_playback
    players = []
    if local_playback.available() and _local_playback_client(request):
        players = [{'id': 'default', **_label('labels.routesMedia.defaultPlayer')}, *[
            {'id': key, 'label': value[0]} for key, value in local_playback.installed().items()],
            {'id': 'custom', **_label('labels.routesMedia.customPlayer')}]
    return JSONResponse({'players': players}, headers={'Cache-Control': 'no-store'})


def _local_playback_client(request: Request) -> bool:
    from .web_local_access import local_client
    return local_client(request) and not any(
        key.startswith('x-forwarded-') or key in {'forwarded', 'cf-connecting-ip'} for key in request.headers)


@router.post('/api/local-playback')
def local_playback(request: Request, id: int, player: str = 'default', args=Depends(require_auth)):
    from . import product_usage, settings_file
    return product_usage.observe_response(settings_file.active(), ('external_playback',),
                                          lambda: _local_playback(request, id, player))


def _local_playback(request: Request, id: int, player: str):
    from . import local_playback as launcher
    from .folder_picker import PickerBusy, PickerUnavailable
    from .routes_auth import same_origin
    from fastapi import HTTPException
    import subprocess
    same_origin(request)
    if not launcher.available() or not _local_playback_client(request):
        raise HTTPException(403, message_fields('api.media.localPlaybackUnavailable'))
    asset = request.app.state.media_engine.asset(id)
    path = request.app.state.media_engine.filesystem.file_for(asset, thumbnail=False)
    try:
        if player == 'custom':
            return {'opened': launcher.open_custom_media(path)}
        launcher.open_media(path, player, track=_playback_tracker(request.app.state, id))
    except PickerBusy as exc:
        raise HTTPException(409, error_detail(exc)) from None
    except PickerUnavailable as exc:
        raise HTTPException(501, error_detail(exc)) from None
    except ValueError as exc:
        raise HTTPException(400, error_detail(exc)) from None
    except TimeoutError:
        # 文件所在的盘没在期限内答上：按脱盘回，和网页播放同一个口径。
        raise MediaOffline(id, "") from None
    except (OSError, subprocess.SubprocessError) as exc:
        LOGGER.warning('Local player failed to start: player=%s type=%s errno=%s winerror=%s',
                       player, type(exc).__name__, getattr(exc, 'errno', None), getattr(exc, 'winerror', None))
        raise HTTPException(503, message_fields('api.media.playerLaunchFailed')) from None
    return {'opened': True}


def _playback_tracker(state, asset_id: int):
    """外部播放器回报的进度按网页播放器同一口径写：首次前进计一次播放，其余进活动记录。"""
    from .playback_tracking import Session
    from .web_activity import w_activity, w_play
    trackers, contract = state.playback_trackers, state.web_contract
    if not trackers.has_room():
        return None

    def report(body: dict, first: bool) -> None:
        if first:
            w_play(contract, {'id': asset_id})
        w_activity(contract, body)

    return lambda connect, alive: trackers.start(Session(asset_id, connect, alive, report))


def _external_asset(request: Request, asset_id: int, ticket: str, origin: str):
    from .external_playback import valid
    from fastapi import HTTPException
    state = request.app.state
    if not origin or not valid(state.external_playback_key, asset_id, ticket, origin=origin):
        raise HTTPException(401, message_fields("api.media.playbackLinkExpired"))
    asset = state.media_engine.asset(asset_id)
    return state.media_engine.filesystem.file_for(asset, thumbnail=False)


@router.api_route("/external-stream/{id}", methods=["GET", "HEAD"])
def external_stream(request: Request, id: int, ticket: str, origin: str = ''):
    path = _external_asset(request, id, ticket, origin)
    from . import strm, strm_stream
    if strm.is_pointer(path):
        return strm_stream.proxy(request, id, path)
    from .smb_media import SmbResource
    if isinstance(path, SmbResource):
        from .smb_response import SmbResponse
        return SmbResponse(path)
    return BufferedFileResponse(path, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


@router.get("/external-playlist/{id}.m3u")
def external_playlist(request: Request, id: int, ticket: str, origin: str = ''):
    _external_asset(request, id, ticket, origin)
    url = origin + f"/external-stream/{id}?ticket={ticket}&origin={quote(origin, safe='')}"
    return PlainTextResponse(f"#EXTM3U\n#EXTINF:-1,Peach {id}\n{url}\n", media_type="audio/x-mpegurl",
                             headers={"Content-Disposition": f'attachment; filename="peach-{id}.m3u"',
                                      "Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})


@router.api_route("/stream", methods=["GET", "HEAD"])
def stream(request: Request, id: int, session: str = "", decode: str = "", original: bool = False,
           args: dict[str, str] = Depends(require_auth)):
    started = time.monotonic()
    state = request.app.state
    if session and request.method == "GET":
        state.playback_loudness.note_activity()
    from .error_reporting import local_event
    byte_range = request.headers.get('range', '')
    initial = request.method == 'GET' and (not byte_range or byte_range.startswith('bytes=0-'))
    asset = state.media_engine.asset(id)
    request.scope['peach.media_source'] = asset.location
    # 拖一次进度条就是一串 Range 请求，片源在网盘上时每次 stat 都是一趟网络往返：确认存在时
    # 取到的那一次 stat 一路传给头修复查询、画像缓存和文件响应，一个请求只问一次。
    path, source_stat = state.media_engine.filesystem.located(asset)
    located = time.monotonic()
    from . import strm, strm_stream
    if strm.is_pointer(path):
        return strm_stream.proxy(request, id, path, session)
    if path.suffix.lower() in strm.DISC_SUFFIXES:
        return JSONResponse(message_fields('api.media.discNeedsExternalPlayer', key='error'), status_code=415)
    header = _repaired_header(state, id, path, source_stat)
    if header is not None:
        return SplicedMp4Response(
            path, header, session=session, registry=state.stream_sessions,
        )
    try:
        # `original=1` 是起播计划给的原文件试播地址：浏览器自己判断能不能放，放不了再走兼容路径。
        # 不带会话的只有卡片悬停预览：取消不了，也看不到浏览器断开，不能为它起整片转码。
        path, transcoded = (path, False) if original else state.transcode_service.browser_path(
            id, path, session=session, registry=state.stream_sessions, convert=bool(session),
            stat=source_stat, decode=parse_decode(decode),
        )
    except TranscodeCancelled:
        return Response(status_code=410, headers={"Cache-Control": "no-store"})
    except TranscodeNeedsSession:
        return JSONResponse({"error": "conversion needs a stream session"}, status_code=415,
                            headers={"Cache-Control": "no-store"})
    except TranscodeUnavailable:
        LOGGER.exception("browser transcode failed for asset %s", id)
        return JSONResponse({"error": "transcode unavailable"}, status_code=503)
    media_type = ("video/mp4" if transcoded else
                  "video/x-matroska" if original and path.suffix.lower() == ".mkv" else None)
    from .smb_media import SmbResource
    if isinstance(path, SmbResource):
        from .smb_response import SmbResponse
        return SmbResponse(path, session=session, registry=state.stream_sessions, media_type=media_type)
    known = None if transcoded else source_stat
    response = (
        CancellableFileResponse(
            path, session=session, registry=state.stream_sessions, media_type=media_type,
            stat_result=known,
        )
        if session else BufferedFileResponse(path, media_type=media_type, stat_result=known)
    )
    if transcoded:
        response.headers["X-Peach-Transcoded"] = "1"
    response.headers["Cache-Control"] = "no-store"
    elapsed = round((time.monotonic() - started) * 1000)
    if (initial and session) or elapsed >= 300:
        local_event('playback-source', asset_id=id, mime_type=response.headers.get('content-type', ''),
                    transcoded=transcoded, session_present=bool(session), initial_range=initial,
                    locate_ms=round((located - started) * 1000), elapsed_ms=elapsed)
    return response


@router.get("/api/stream-plan")
def stream_plan(request: Request, id: int, session: str = "", mode: str = "", decode: str = "",
                args: dict[str, str] = Depends(require_auth)):
    started = time.monotonic()
    state = request.app.state
    if session and len(session) > 128:
        return JSONResponse({"error": "invalid session"}, status_code=400)
    if session and state.stream_sessions.is_cancelled(session):
        return JSONResponse({"error": "stream cancelled"}, status_code=410)
    if session:
        state.playback_loudness.note_activity()
    asset = state.media_engine.asset(id)
    plan = state.media_engine.plan_for(asset, mode=mode or "auto")
    # 只有真的能读出关键帧才宣告 HLS，否则客户端会拿到一个必然 404 的播放列表。
    source_path, source_stat = state.media_engine.filesystem.located(asset)
    located = time.monotonic()
    from . import strm, strm_stream
    if strm.is_pointer(source_path):
        try:
            target = strm.read_target(source_path)
        except ValueError as error:
            return JSONResponse(error_fields(error), status_code=400)
        mime = strm_stream.mime_type(target)
        return _record_stream_plan(state, id, source_path, {'id': id, 'protocol': 'hls' if mime in strm_stream.PLAYLIST_TYPES else 'range',
                'mime_type': mime, 'duration': asset.duration,
                'src': f'/stream?id={id}&session={quote(session, safe="")}', 'reason': 'strm-pointer'},
                started, located)
    if source_path.suffix.lower() in strm.DISC_SUFFIXES:
        return JSONResponse(message_fields('api.media.discNeedsExternalPlayer', key='error'), status_code=415)
    capabilities = parse_decode(decode)
    conversion = _needs_conversion(state, id, source_path, session, capabilities, stat=source_stat)
    reason = plan.reason
    if (conversion and state.transcode_service.has_cached_remux(id, source_stat)
            and state.transcode_service.remuxes(source_path, session=session, registry=state.stream_sessions,
                                                decode=capabilities, stat=source_stat)):
        conversion, reason = False, "remux"
    original_trial = conversion and state.transcode_service.original_playable(
        source_path, session=session, registry=state.stream_sessions, decode=capabilities, stat=source_stat)
    original_mime = "video/x-matroska" if source_path.suffix.lower() == ".mkv" else "video/mp4"
    resolved = (_hls_plan(state, id, session, conversion, located=(asset, source_path, source_stat))
                if reason != "remux" and (conversion or plan.protocol == "hls") else None)
    if resolved and session:
        state.hls_session_plans.put(session, id, resolved)
        result = {
            "id": id,
            "protocol": "hls",
            "mime_type": "application/vnd.apple.mpegurl",
            "duration": round(sum(length for _, length in resolved[2]), 3),
            "segment_seconds": plan.segment_seconds,
            "segments": len(resolved[2]),
            "src": f"/stream/hls/{id}/index.m3u8?session={quote(session, safe='')}",
            "reason": plan.reason,
            "processing": resolved[3],
        }
        if original_trial:
            result["original_src"] = f"/stream?id={id}&original=1&session={quote(session, safe='')}"
            result["original_mime_type"] = original_mime
        if resolved[3] != "transcode":
            result["fallback_src"] = f"/stream/hls/{id}/index.m3u8?session={quote(session, safe='')}&transcode=1"
            result["fallback_mime_type"] = "application/vnd.apple.mpegurl"
        return _record_stream_plan(state, id, source_path, result, started, located, capabilities)
    source = f"/stream?id={id}"
    if session:
        source += f"&session={quote(session, safe='')}"
    if capabilities:
        source += f"&decode={','.join(sorted(capabilities))}"
    result = {
        "id": id,
        "protocol": "range",
        "mime_type": "video/mp4" if reason == "remux" else plan.mime_type,
        "duration": asset.duration,
        "src": source,
        "reason": reason,
    }
    if original_trial and session:
        # 切不了分片（时长或关键帧都拿不到）时先试原文件，浏览器放不了再要整片转换的那条。
        result.update(src=f"/stream?id={id}&original=1&session={quote(session, safe='')}",
                      mime_type=original_mime, fallback_src=source, fallback_mime_type="video/mp4")
    return _record_stream_plan(state, id, source_path, result, started, located, capabilities)


@router.get("/api/playback-loudness", name="read_playback_loudness")
@router.post("/api/playback-loudness", name="prepare_playback_loudness")
def playback_loudness(request: Request, response: Response, id: int, source: Literal["asset"] = "asset",
                      media: int | None = None, quality: int | None = None,
                      args: dict[str, str] = Depends(require_auth)):
    state = request.app.state
    response.headers["Cache-Control"] = "private, no-store"
    unavailable = {"gain_db": None, "status": "unavailable"}
    # 只接受馆藏播放，防止旧动态编号误命中同号本地作品。
    identity = id
    located = local_video(state.media_engine, id)
    if located is None:
        return unavailable
    path, stat = located
    gain, status = state.playback_loudness.result(identity, path, stat, prepare=request.method == "POST")
    return {"gain_db": gain, "status": status}


def _record_stream_plan(state, asset_id: int, source: Path, plan: dict, started: float, located: float,
                        decode: frozenset[str] = frozenset()) -> dict:
    from .error_reporting import local_event
    try:
        local_event('playback-plan', asset_id=asset_id,
                    plan={key: plan.get(key) for key in ('protocol', 'mime_type', 'duration', 'reason', 'segments',
                                                         'processing')},
                    original_trial=bool(plan.get('original_src')),
                    locate_ms=round((located - started) * 1000),
                    elapsed_ms=round((time.monotonic() - started) * 1000),
                    decode=sorted(decode),
                    media_profile=state.transcode_service.diagnostic_profile(source),
                    hardware=state.transcode_service.hardware.diagnostic_snapshot())
    except Exception:
        LOGGER.debug('Playback diagnostics unavailable', exc_info=True)
    return plan


@router.api_route('/strm-resource/{id}/{key}', methods=['GET', 'HEAD'])
def strm_resource(request: Request, id: int, key: str, session: str = '',
                  ticket: str = '', origin: str = ''):
    from . import strm, strm_stream
    if ticket:
        path = _external_asset(request, id, ticket, origin)
    else:
        require_auth(request)
        path = request.app.state.media_engine.file_for(id)
    if not strm.is_pointer(path):
        return Response(status_code=404)
    return strm_stream.proxy(request, id, path, session, key)


@router.get("/stream/hls/{id}/index.m3u8")
def hls_playlist(request: Request, id: int, session: str = "", transcode: bool = False,
                 args: dict[str, str] = Depends(require_auth)):
    state = request.app.state
    # 分片必须带 session 才能被取消，播放列表这层就要求它；
    # 否则会生成一份每个分片都必然 400 的目录。
    if not session or len(session) > 128:
        return PlainTextResponse("session required", status_code=400)
    if state.stream_sessions.is_cancelled(session):
        return PlainTextResponse("stream cancelled", status_code=410)
    try:
        resolved = _session_plan(state, id, session, transcode)
    except (MediaUnavailable, TranscodeUnavailable):
        return PlainTextResponse("hls unavailable", status_code=404)
    if resolved is None:
        return PlainTextResponse("hls unavailable", status_code=404)
    request.scope['peach.media_source'] = resolved[0].location
    query = f"?session={quote(session, safe='')}" + ("&transcode=1" if transcode else "")
    playlist = build_hls_playlist(
        resolved[2], lambda index: f"/stream/hls/{id}/{index}.ts{query}",
    )
    response = PlainTextResponse(playlist, media_type="application/vnd.apple.mpegurl")
    response.headers["Cache-Control"] = "no-store"
    return response


@router.get("/stream/hls/{id}/{index}.ts")
async def hls_segment(request: Request, id: int, index: int, session: str = "", transcode: bool = False,
                      args: dict[str, str] = Depends(require_auth)):
    state = request.app.state
    if not session or len(session) > 128:
        return JSONResponse({"error": "invalid session"}, status_code=400)
    if state.stream_sessions.is_cancelled(session):
        return Response(status_code=410, headers={"Cache-Control": "no-store"})
    state.playback_loudness.note_activity()
    started = time.monotonic()
    try:
        response = await run_until_disconnect(_hls_segment(request, id, index, session, transcode), request.receive)
    except ClientDisconnect:
        return Response(status_code=410, headers={"Cache-Control": "no-store"})
    elapsed = round((time.monotonic() - started) * 1000)
    if elapsed >= 1000:
        from .error_reporting import local_event
        await asyncio.to_thread(local_event, 'playback-segment', asset_id=id, segment=index,
                                elapsed_ms=elapsed, status=response.status_code, forced_transcode=transcode)
    return response


async def _hls_segment(request: Request, id: int, index: int, session: str, transcode: bool = False):
    state = request.app.state
    try:
        plans = getattr(state, "hls_session_plans", None)
        resolved = plans.get(session, id, "transcode" if transcode else "") if plans is not None else None
        if resolved is None:
            resolved = await asyncio.get_running_loop().run_in_executor(
                state.hls_plan_executor, partial(_session_plan, state, id, session, transcode),
            )
        if resolved is None:
            return JSONResponse({"error": "hls unavailable"}, status_code=404)
        asset, source, plan, processing = resolved
        request.scope['peach.media_source'] = asset.location
        if index < 0 or index >= len(plan):
            return JSONResponse({"error": "invalid segment"}, status_code=416)
        start, duration = plan[index]
        generation = asyncio.create_task(state.hls_service.generate(
            source, start, duration, asset_id=id, index=index,
            session=session, registry=state.stream_sessions,
            **({"transcode": True} if processing == "transcode" else
               {"audio_transcode": True} if processing == "audio" else {}),
        ))
        disconnect = asyncio.create_task(_wait_for_disconnect(request.receive))
        try:
            done, _ = await asyncio.wait({generation, disconnect}, return_when=asyncio.FIRST_COMPLETED)
            if disconnect in done:
                disconnect.result()
                return Response(status_code=204)
            path = await generation
        finally:
            await _cancel_and_wait(generation, disconnect)
    except asyncio.CancelledError:
        if state.stream_sessions.is_cancelled(session):
            return Response(status_code=410, headers={'Cache-Control':'no-store'})
        raise
    except SegmentCancelled:
        return Response(status_code=410, headers={"Cache-Control": "no-store"})
    except TranscodeCancelled:
        return Response(status_code=410, headers={"Cache-Control": "no-store"})
    except TranscodeUnavailable:
        LOGGER.exception("browser transcode failed for asset %s", id)
        return JSONResponse({"error": "transcode unavailable"}, status_code=503)
    except SegmentUnavailable:
        LOGGER.exception("HLS segment failed for asset %s", id)
        return JSONResponse({"error": "segment unavailable"}, status_code=503)
    # 片段现在留在缓存里而不是随响应删除：回放、重连和多设备都会重复请求同一段，
    # 每次重跑 FFmpeg 等于让 CloudDrive 再预取一次块。
    response = FileResponse(path, media_type="video/mp2t")
    response.headers["Cache-Control"] = f"private, max-age={MEDIA_CACHE_SECONDS}"
    response.headers["X-Peach-HLS-Segment"] = "1"
    return response


@router.post("/api/stream-cancel")
async def stream_cancel(request: Request, session: str, args: dict[str, str] = Depends(require_auth)):
    if not session or len(session) > 128:
        return JSONResponse({"error": "invalid session"}, status_code=400)
    cancelled = request.app.state.stream_sessions.cancel(session)
    plans = getattr(request.app.state, "hls_session_plans", None)
    if plans is not None:
        plans.forget(session)
    return JSONResponse({"ok": True, "cancelled": cancelled})


@router.get("/api/assets/{id}/subtitles")
def asset_subtitles(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    """这个资产有哪些字幕轨，以及每一条能不能播。

    返回的 src 通过 track 参数绑定文件身份，序号用于无参数的按序读取。
    不能播的也列出来并说明原因：界面上「有三条字幕、只挂上两条」要能解释得清。
    """
    return {"id": id, "subtitles": subtitle_tracks(request.app.state, id)}


@router.api_route("/api/assets/{id}/subtitles/{index}", methods=["GET", "HEAD"])
def asset_subtitle_track(request: Request, id: int, index: int,
                         track: str = "",
                         args: dict[str, str] = Depends(require_auth)):
    """一条字幕的 WebVTT。浏览器的 text track 只认这一种格式。"""
    state = request.app.state
    asset, rows = _subtitle_rows(state, id)
    if track:
        index = next((n for n, row in enumerate(rows)
                      if subtitles.file_key(row["name"]) == track), -1)
    if index < 0 or index >= len(rows):
        return JSONResponse({"error": "no such subtitle"}, status_code=404)
    row = rows[index]
    data, _note = _subtitle_bytes(state, asset, row)
    if data is None:
        return JSONResponse({"error": "subtitle unavailable"}, status_code=404)
    try:
        text = subtitles.to_webvtt(data, row["format"])
    except subtitles.SubtitleUndecodable as error:
        return JSONResponse(error_fields(error), status_code=415)
    response = PlainTextResponse(text, media_type="text/vtt; charset=utf-8")
    response.headers["Cache-Control"] = "private, no-cache"
    return response


@router.api_route("/thumb", methods=["GET", "HEAD"])
def thumbnail(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    path = request.app.state.media_engine.file_for(id, thumbnail=True)
    return _image_response(request, path)


@router.api_route("/photo", methods=["GET", "HEAD"])
def photo(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    """图片资产原图。灯箱看大图用这条，图片墙一律走 `/photo-thumb`。"""
    path = request.app.state.media_engine.file_for(id)
    return _image_response(request, path)


@router.api_route("/photo-thumb", methods=["GET", "HEAD"])
def photo_thumb(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    """图片墙的缩略图。缓存复用前核对源文件代际。

    本地文件用保存的来源签名检查；网络资源由媒体层解析后核对。来源发生变化时生成对应缩略图。
    """
    state = request.app.state
    path = state.photo_service.cached(id)
    if path is None:
        try:
            path = state.photo_service.thumbnail(id, state.media_engine.file_for(id))
        except MediaOffline:
            path = state.photo_service.cached(id, offline=True)
            if path is None:
                raise
        except PreviewUnavailable:
            return JSONResponse({"error": "unavailable"}, status_code=404)
    return _image_response(request, path, media_type="image/jpeg")


def _sample_response(request: Request, code: str, n: int, *, thumb: bool):
    """番号样张的一张图（ADR-0068）。先问缓存；没有才按账本里那条地址下载一次。

    只接受番号与序号，地址由服务端从账本查：页面递不进上游地址。取不到一律 404，页面
    显示占位；下载失败在缓存里记一个标记，一天内不再为这一张出网。
    """
    from . import sample_images

    state = request.app.state
    cache = state.sample_cache
    path = cache.cached(code, n, thumb=thumb)
    if path is None:
        contract = state.web_contract
        with contract.read_connection() as connection:
            url = sample_images.sample_url(connection, code, n)
        if url is not None and not cache.failed_recently(code, n):
            path = cache.fetch(code, n, url, sample_images.downloader(contract.follow_secrets_root),
                               thumb=thumb)
    if path is None:
        return JSONResponse({"error": "unavailable"}, status_code=404)
    return _image_response(request, path, media_type="image/jpeg")


@router.api_route("/sample-thumb", methods=["GET", "HEAD"])
def sample_thumb(request: Request, code: str = "", n: int = 0,
                 args: dict[str, str] = Depends(require_auth)):
    """照片墙上那一档样张缩略图，宽度与 `/photo-thumb` 相同。"""
    return _sample_response(request, code, n, thumb=True)


@router.api_route("/sample-image", methods=["GET", "HEAD"])
def sample_image(request: Request, code: str = "", n: int = 0,
                 args: dict[str, str] = Depends(require_auth)):
    """灯箱里看的样张原图。"""
    return _sample_response(request, code, n, thumb=False)


@router.api_route("/poster", methods=["GET", "HEAD"])
def poster(request: Request, id: int, c: int = 4, args: dict[str, str] = Depends(require_auth)):
    """作品卡的预览格。取不到时 `reason_code` 交出卡在哪一步（`errors.previews.*`），卡片据此写原因、
    决定给哪颗按钮；`reason` 是同一步的协议值，留给还按它认的旧页面。"""
    try:
        path = request.app.state.preview_service.poster(id, c)
    except PreviewUnavailable as exc:
        return JSONResponse({"error": "unavailable", "reason": exc.reason, "reason_code": exc.code,
                             "reason_params": exc.params}, status_code=404)
    return _image_response(request, path, media_type="image/jpeg")


@router.api_route("/timeline", methods=["GET", "HEAD"])
def timeline(request: Request, id: int, s: int = 0, source: str = '', args: dict[str, str] = Depends(require_auth)):
    """时间轴预览的一张接触印相。只发已经铺好的，这里不现抽。

    `/poster` 那条取不到会当场抽一帧，因为九宫格只要九张。这里一张图是一百帧，现抽要
    几分钟，悬停的人早走了；没铺到就回 404，页面退回九宫格。
    """
    contract = request.app.state.web_contract
    if id <= 0 or s < 0:
        return JSONResponse({"error": "unavailable"}, status_code=404)
    if source not in ('', 'peach', 'bif', 'webvtt', 'hls', 'dash', 'jellyfin'):
        return JSONResponse({"error": "unavailable"}, status_code=404)
    external = None if source == 'peach' else web_timeline_thumbnails.external_timeline(contract, id)
    if source and source != 'peach' and (external is None or external.source != source):
        return JSONResponse({"error": "unavailable"}, status_code=404)
    if external is not None:
        data = web_timeline_thumbnails.external_frame(contract, external, s)
        if data is None:
            return JSONResponse({"error": "unavailable"}, status_code=404)
        etag = '"' + hashlib.sha256(data).hexdigest() + '"'
        headers = {'Cache-Control': 'private, no-cache', 'ETag': etag}
        response = Response(data, media_type='image/jpeg', headers=headers)
        if StaticFiles().is_not_modified(response.headers, request.headers):
            return Response(status_code=304, headers=headers)
        return response
    path = timeline_sheets.sheet_path(contract.timeline_root, id, s)
    if id <= 0 or s < 0 or not path.is_file():
        return JSONResponse({"error": "unavailable"}, status_code=404)
    return _image_response(request, path, media_type="image/jpeg")


@router.api_route("/cover", methods=["GET", "HEAD"])
def cover(request: Request, code: str = "", thumb: int = 0, front: int = 0,
          args: dict[str, str] = Depends(require_auth)):
    """官方封套原图。存原图不裁：4:3 与 16:9 两种版式在界面上按比例取景。

    `thumb` 是派生档的档次：`1` 是长边 1600 那一档（`COVER_THUMB_EDGE`），`2` 是卡片网格
    的起始档、长边 800（`COVER_SMALL_THUMB_EDGE`）；不带就是原件，详情与裁切取原件。
    档次而不是像素数，理由同 `/entity-image`：尺寸由服务端定死，页面只挑档。

    `front=1` 取封面旁装好的 DMM 竖版正封（`jav_poster_crop.front_path`），卡片大图位用它；
    没装就是 404，页面只在取景提示带 `front` 时才来取。
    """
    path = request.app.state.web_contract.cover_path(code)
    if path is None:
        return JSONResponse({"error": "no cover"}, status_code=404)
    key = path.stem
    if front:
        path = jav_poster_crop.front_path(path)
        key = f"{key}.{jav_poster_crop.FRONT_DIRECTORY}"
        if not path.is_file():
            return JSONResponse({"error": "no cover"}, status_code=404)
    if thumb:
        state = request.app.state
        service = state.cover_small_thumb_service if thumb == 2 else state.cover_thumb_service
        derived = service.thumbnail(key, path)
        if derived is not None:
            return _image_response(request, derived, media_type=ENTITY_THUMB_TYPE)
    return _image_response(request, path, media_type="image/jpeg")


@router.post("/api/cover-crop")
async def cover_crop(request: Request, args: dict[str, str] = Depends(require_auth)):
    """人自己框的正封那一块，或者把它撤掉换回算出来的那个。

    写的是封面旁边的 `.poster.json`，不生成第二张图片：正封本来就不是一张新图，
    而是一组坐标（`jav_poster_crop` 的约定）。所以封面原图一个字节都不动，撤掉
    手工框就是删掉这份 sidecar，下一次取景重新按折痕判据算。

    `box` 是源图像素的 `{x0,y0,x1,y1}`，右下开区间；`box` 为 null 表示恢复默认。
    读图、算折痕与写 sidecar 都在线程里做：这是异步端点，同步读写会停住整个服务的送流。
    """
    sent = await request.json()
    payload = sent if isinstance(sent, dict) else {}
    return await asyncio.to_thread(_apply_cover_crop, request.app.state.web_contract, payload)


def _apply_cover_crop(state, payload: dict):
    code = str(payload.get("code") or "")
    path = state.cover_path(code)
    if path is None:
        return JSONResponse(message_fields("api.media.coverMissing", key="error"), status_code=404)
    size = images.measure_image_size(path.read_bytes())
    if size is None:
        return JSONResponse(message_fields("api.media.coverUnreadable", key="error"), status_code=422)
    if payload.get("box") is None:
        # 恢复默认是当场按折痕判据重算一遍，不是删掉 sidecar：删掉之后没有人会
        # 再来算，页面拿到的是「这张图不该裁」，正封从此再也回不来。
        def read_evidence(suffix):
            try:
                value = json.loads(path.with_suffix(suffix).read_text(encoding='utf-8'))
                return value if isinstance(value, dict) else {}
            except (OSError, ValueError):
                return {}
        face = read_evidence('.face.json')
        current_face = face.get('px') == list(size)
        saved = jav_poster_crop.read_sidecar(path) or {}
        title = saved.get('title') or read_evidence('.scraping.json').get('title', '')
        # 竖版图的比对结论与装好的竖版正封描述的是这张图本身，换框、撤框都不作废它们。
        same_image = saved.get('px') == list(size)
        portrait = jav_poster_crop.portrait_of(saved) if same_image else None
        front = (jav_poster_crop.front_size(saved)
                 if same_image and jav_poster_crop.front_path(path).is_file() else None)
        record = jav_poster_crop.crop_record(
            code, size[0], size[1], jav_poster_crop.file_gradient(path), title=title,
            face=face.get('face') if current_face else None, portrait=portrait, front=front,
            spine=jav_poster_crop.spine_of(saved) if same_image else None,
            templates=cover_artwork.cover_templates(path.parent), text_across=cover_artwork.text_across_file(path))
        if portrait is None and current_face and face.get('layout') == 'still':
            record['box'] = dict(x0=0, y0=0, x1=size[0], y1=size[1], method=jav_poster_crop.NONE)
    else:
        record = jav_poster_crop.manual_record(size[0], size[1], payload.get("box"))
    if record is None:
        return JSONResponse(message_fields("api.media.invalidCropBox", key="error"), status_code=400)
    jav_poster_crop.write_sidecar(path, record)
    state.cache_bust()
    return JSONResponse({"ok": True, "code": code,
                         "poster_box": jav_poster_crop.projection(record)})


@router.api_route("/endcard-frame", methods=["GET", "HEAD"])
def endcard_frame(request: Request, id: int, name: str, args: dict[str, str] = Depends(require_auth)):
    """Serve only generated OCR evidence frames, never a client-provided path."""
    if (id <= 0 or not name.endswith(".png") or "/" in name or "\\" in name
            or name.startswith(".")):
        return JSONResponse({"error": "invalid frame"}, status_code=400)
    root = (request.app.state.settings.candidate_root
            / "endcard-evidence" / str(id)).resolve()
    path = (root / name).resolve()
    if path.parent != root or not path.is_file():
        return JSONResponse({"error": "no frame"}, status_code=404)
    response = FileResponse(path, media_type="image/png")
    response.headers["Cache-Control"] = f"private, max-age={MEDIA_CACHE_SECONDS}"
    return response


@router.api_route("/avatar", methods=["GET", "HEAD"])
def avatar(request: Request, id: int, args: dict[str, str] = Depends(require_auth)):
    try:
        path = request.app.state.preview_service.avatar(id)
    except PreviewUnavailable:
        return JSONResponse({"error": "unavailable"}, status_code=404)
    return _image_response(request, path, media_type="image/jpeg")


def _profile_avatar(request: Request, service: str, id: str):
    """仅从已登记的人物资料解析头像，来源链接由服务端核对。"""
    state = request.app.state
    transport = state.http_transport
    client = transport.client
    failures: list[UserFacingError] = []
    if service == "profile":
        # 名片上的 X、Patreon 与 pixiv：每家取到能用的最大一档，几家之间留像素最多的那张。
        identities = profile_identities(id)
        if not identities:
            return _asset_response(request, None, placeholder=False)

        def fetch():
            tier_lists = []
            for name, handle in identities:
                try:
                    tier_lists.append(profile_avatar_tiers(name, handle, transport=transport))
                except FollowSourceError as error:
                    failures.append(error)
                    continue
                except OSError:
                    failures.append(UserFacingError("errors.routesMedia.avatarSourceUnavailable"))
                    continue
            return follow_assets.largest_image(client, tier_lists)
    else:
        # 官方身份有两种写法：归档 ref 带的 pixiv 数字 id，和论坛名片链接里的
        # FANBOX 创作者 id（`jul3dnsfw.fanbox.cc`）。两种的合法形状都由
        # `resolve_official_avatar` 把关，这里只挡住明显不是身份的串。
        if service != "fanbox" or not _FANBOX_IDENTITY_RE.fullmatch(id):
            return _asset_response(request, None, placeholder=False)

        def fetch():
            try:
                resolved = resolve_official_avatar(service, id, transport=transport)
            except (OSError, FollowSourceError):
                return None
            return follow_assets.fetch_image(client, resolved)
    key = follow_assets.avatar_cache_key(service=service, id=id)
    path, background = _cached_follow_asset(state, "avatars", key, AVATAR_REFRESH_SECONDS, fetch)
    if path is None and service == "profile":
        body = _avatar_failure(failures)
        return JSONResponse(body, status_code=404,
                            headers={"cache-control": "no-store"})
    response = _asset_response(request, path, placeholder=False)
    response.background = background
    return response


def _avatar_failure(failures: list[UserFacingError]) -> dict:
    """名片头像几家都没取到时的失败体。原因只有一种时带它的 code；几种不同的原因用「；」连成一句原文，
    没有 code（ADR-0159 延后：要列表结构）；一条原因都没有时用兜底句。"""
    distinct = list({(error.code, repr(sorted(error.params.items()))): error for error in failures}.values())
    if len(distinct) == 1:
        return error_fields(distinct[0])
    if distinct:
        return {"error": "；".join(error.message for error in distinct)}
    return message_fields("api.media.socialAvatarUnavailable", key="error")


#: 换头像按番号取封面时复用人脸探针。
_WORK_FACE_PROBE = avatar_face.FaceProbe()


@router.api_route("/cover-image", methods=["GET", "HEAD"])
def cover_image(request: Request, code: str = "", catalog: str = "", args: dict[str, str] = Depends(require_auth)):
    """库外作品的官方封面：按番号在服务端查地址，经 Peach 的出网设置取图并落盘缓存。

    取不到一律回 404 且不缓存：卡片按 `data-drop` 换成占位，网络恢复后下一次加载重取。
    DMM 缺图时 302 到同一主机族上的「NOW PRINTING」占位图，跟到那一跳也算取不到。
    """
    from .jav_cover_fetch import COVER_PROXY_HOSTS, PLACEHOLDER, candidate_for
    from .web_jav_detail import detail_code, stored_cover_url
    from .web_jav_catalog import catalog_cover_target
    state = request.app.state
    try:
        url = catalog_cover_target(catalog) if catalog else stored_cover_url(state.web_contract, detail_code({"code": code}))
        if not url:
            raise UserValueError("api.media.coverNotFound")
        cache = cache_for(state.web_contract)
        key = f"cover:{url}"
        hit = cache.response(key, request)
        if hit is not None:
            return hit
        target = ResolvedFollowMedia(url, candidate_for(url).referer, allowed_hosts=COVER_PROXY_HOSTS)
        def fetch():
            upstream = open_upstream(state.http_transport.client, request.method, target, incoming=request.headers)
            if PLACEHOLDER.search(str(upstream.url)):
                upstream.close()
                raise FollowProxyError("upstream returned the not-ready placeholder image", status_code=404)
            return upstream
        return cache.stream(key, request, fetch)
    except (ValueError, FollowProxyError, OSError, httpx.HTTPError) as error:
        probe = catalog and request.method == "HEAD"
        missing = isinstance(error, FollowProxyError) and error.status_code in (404, 410)
        return Response(status_code=502 if probe and not missing and not isinstance(error, ValueError) else 404,
                        headers={"cache-control": "no-store"})


#: 来源图片只按位图回给浏览器：同源下发 SVG 等于让来源在 Peach 的源里跑脚本。
_JAV_IMAGE_TYPES = frozenset({"image/jpeg", "image/png", "image/gif", "image/webp", "image/avif"})


@router.api_route("/jav-image", methods=["GET", "HEAD"])
def jav_image(request: Request, code: str, image: str = "cover", args: dict[str, str] = Depends(require_auth)):
    """库外作品的来源图片（样张、来源封面、来源头像），以图片本身回给 `<img>`。

    字节来自远程媒体缓存，过期来源头像先返回已有图并在响应后刷新。
    内容摘要 ETag 与 `private, max-age` 供浏览器复用；取不到回 404 且不缓存。
    """
    import hashlib
    from .follow_assets import sniff
    from .web_jav_detail import jav_image as source_image
    background = BackgroundTasks()
    options = {'defer': background.add_task} if image.startswith('actor:') else {}
    try:
        body, max_age = source_image(request.app.state.web_contract, {"code": code, "image": image}, **options)
    except (ValueError, OSError):
        return Response(status_code=404, headers={"cache-control": "no-store"})
    media_type = sniff(body)
    if media_type not in _JAV_IMAGE_TYPES:
        return Response(status_code=404, headers={"cache-control": "no-store"})
    headers = {"etag": f'"{hashlib.sha256(body).hexdigest()[:32]}"',
               "cache-control": f"private, max-age={max_age}"}
    if headers["etag"] in request.headers.get("if-none-match", ""):
        return Response(status_code=304, headers=headers, background=background)
    return Response(b"" if request.method == "HEAD" else body, media_type=media_type,
                    headers={**headers, "content-length": str(len(body))}, background=background)


def _jav_preview_target(url: str) -> ResolvedFollowMedia:
    """已验证的预览来源使用固定主机范围，其他 CDN 逐跳核对公网解析。"""
    return ResolvedFollowMedia(url, allowed_hosts=("www.prestige-av.com", "jdforrepam.com", "dmm.co.jp",
                                                  "ygp.blxr5es.com"), public_hosts=True)


@router.api_route("/jav-preview/{code}/{ref}", methods=["GET", "HEAD"])
def jav_preview(request: Request, code: str, ref: str, args: dict[str, str] = Depends(require_auth)):
    from .web_jav_detail import detail_code
    from .preview_transport import open_preview_upstream
    cache = cache_for(request.app.state.web_contract)
    previews = PreviewCache(cache)
    try:
        code = detail_code({"code": code})
        source = previews.source(code, ref)
        url = source["url"]
        target = _jav_preview_target(url)
        client = request.app.state.http_transport.client
        def upstream(method, target, incoming):
            return open_preview_upstream(client, method, target, incoming=incoming,
                secrets_root=request.app.state.web_contract.follow_secrets_root)
        if source["playlist"]:
            def fetch(url):
                response = upstream("GET", _jav_preview_target(url), {})
                try:
                    chunks, size = [], 0
                    for chunk in response.iter_bytes():
                        size += len(chunk)
                        if size > 1024 * 1024:
                            raise UserValueError("api.media.previewPlaylistTooLarge")
                        chunks.append(chunk)
                    return b"".join(chunks)
                finally:
                    response.close()
            body = previews.playlist(code, ref, fetch)
            return Response(b"" if request.method == "HEAD" else body, media_type="application/vnd.apple.mpegurl",
                            headers={"cache-control": "private, no-cache", "content-length": str(len(body))})
        def media():
            response = upstream(request.method, target, request.headers)
            if source.get('media_type') == 'video/mp4':
                kind = response.headers.get('content-type', '').split(';')[0].lower()
                if kind not in {'video/mp4', 'application/octet-stream', 'binary/octet-stream'}:
                    response.close()
                    raise FollowProxyError('video preview response is not a video')
                response.headers['content-type'] = 'video/mp4'
            return response
        return cache.stream(f"preview:{code}:{ref}", request, media)
    except (ValueError, OSError, FollowProxyError, httpx.HTTPError):
        return Response(status_code=404, headers={"cache-control": "no-store"})


@router.api_route("/logo", methods=["GET", "HEAD"])
def logo(request: Request, studio: str = "", variant: str = "",
         args: dict[str, str] = Depends(require_auth)):
    try:
        path, content_type = request.app.state.preview_service.logo(studio, variant)
    except PreviewUnavailable:
        return JSONResponse({"error": "unavailable"}, status_code=404)
    response = FileResponse(path, media_type=content_type)
    # Logo 可以缓存，但文件会在人工批准或重新归一后原地替换。固定 URL 若缓存
    # 一整天，浏览器会继续显示旧图；no-cache 会复用本地副本并用 ETag 重验。
    response.headers["Cache-Control"] = "public, no-cache"
    return response


def _site_mark_response(state, url: str, root: Path, *, allow_fetch: bool = True):
    """站点圆标的取图、挑图、合成与缓存；调用方负责先把地址查出来。

    已有圆标先返回，过期刷新在响应发送后执行。

    地址一律由服务端自己从某张表或账本解析，函数本身不判断来路——但它是唯一会
    真的去连对方站点的地方，所以每个调用方都得先说清自己的地址从哪来。

    取不到时留一个 `.failed` 标记，`follow_assets.RETRY_SECONDS` 内不再出网：一次
    取图要试首页、manifest 和几个候选，各等 8 秒，断网时资料页每枚外链都重跑一遍，
    图标区就一直卡着。标记期间有旧图发旧图，没有就 404 露出地球图标。

    候选地址来自对方页面，出网走 `public_http`：只连公网 HTTPS，连接钉在核验过的 IP 上，
    每一跳重定向重新核验，页面里声明的内网或明文地址一次都不连。
    """
    # 存档链接按快照保存的原站找图标，缓存也按原站存：缓存键只看主机，按存档地址存，
    # 所有存档链接就共用 web.archive.org 那一枚。
    page, locate = social_links.archive_view(url)
    cached = link_marks.cached_path(root, page)
    if cached is None:
        return JSONResponse({"error": "unavailable"}, status_code=404)
    for folder in (root, GENERATED_DIR / 'link-marks', GENERATED_DIR / 'site-marks'):
        local = link_marks.cached_path(folder, page)
        if local is not None and local.is_file():
            cached = local
            break
    marker = cached.with_suffix(".failed")

    def refresh():
        cached.parent.mkdir(parents=True, exist_ok=True)
        with FileLock(cached.with_suffix('.lock')):
            if (link_marks.is_fresh(cached, ttl=FAVICON_REFRESH_SECONDS)
                    or follow_assets.is_fresh(marker, follow_assets.RETRY_SECONDS)):
                return
            made = make_mark()
            if made:
                with atomic_path(cached) as partial:
                    partial.write_bytes(made)
                marker.unlink(missing_ok=True)
            else:
                marker.write_bytes(b"")

    def make_mark():
        def fetch(target: str):
            try:
                upstream = public_http.get(locate(target), client_options=peach_proxy.client_options())
            except (OSError, ValueError, public_http.requests.exceptions.RequestException):
                # 地址不是公网 HTTPS、解析到内网、重定向出界、超时或超体积都抛 ValueError；
                # 代理设置冲突抛的 UserValueError 也是 ValueError。都算取不到。
                return None
            if upstream.status != 200 or not upstream.body:
                return None
            return upstream.body, upstream.headers.get("content-type", "")

        # 两条通道都不适用时退回原样缩图：糊一点也好过露出地球图标。存档链接例外：原站
        # 给不出合格的圆标就用存档站自己的图标，点过去本来就是存档。原站那张不合格的图
        # 原样缩进来是变形的：ONE'S DOUBLE 只留下 7:1 的横排字标。
        archived = page != url
        made = site_icons.best_mark(page, fetch, link_marks.render_mark,
                                    fallback=None if archived else link_marks.plain_mark)
        if made is None and archived:
            made = site_icons.best_mark(url, fetch, link_marks.render_mark,
                                        fallback=link_marks.plain_mark)
        return made

    background = None
    if cached.is_file():
        if (allow_fetch and not link_marks.is_fresh(cached, ttl=FAVICON_REFRESH_SECONDS)
                and not follow_assets.is_fresh(marker, follow_assets.RETRY_SECONDS)):
            background = BackgroundTask(refresh)
    elif allow_fetch:
        refresh()
    if not cached.exists():
        # 取不到就让前端露出下面的地球图标，不要留一个空白圆。
        return JSONResponse({"error": "unavailable"}, status_code=404)
    result = FileResponse(cached, media_type="image/png", background=background)
    result.headers["Cache-Control"] = "public, no-cache"
    return result


@router.api_route("/link-mark", methods=["GET", "HEAD"])
def link_mark(request: Request, id: int = 0, args: dict[str, str] = Depends(require_auth)):
    """资料页外链的圆标：站点自己最好的那份图标资产，能上色就上色。

    地址只从账本按链接 id 解析，拒绝前端直接传入 URL。取哪一份交给 `site_icons`：
    先读首页声明的 apple-touch-icon / SVG / manifest，都没有才落到 favicon.ico。

    失效链接只读已有圆标：停放域名的首页可能已经换成跳转脚本。
    """
    state = request.app.state
    with state.database.read_connection() as connection:
        row = connection.execute(
            "SELECT url, metadata_json FROM entity_link WHERE id=?", (id,)).fetchone()
    if row is None:
        return JSONResponse({"error": "no such link"}, status_code=404)
    return _site_mark_response(state, row["url"], GENERATED_DIR / "link-marks",
                               allow_fetch=link_status.gone_mark(row["metadata_json"]) is None)


@router.api_route("/site-mark", methods=["GET", "HEAD"])
def site_mark(request: Request, source: str = "", domain: str = "",
              args: dict[str, str] = Depends(require_auth)):
    """采集来源的已核对 favicon 与口味排行的站点圆标。

    两个参数都不是地址，是键：`source` 查 `scraping_access.SOURCES`，`domain` 查
    `taste_history.TASTE_DOMAIN_SUFFIXES`，都不在表里就是 404。和 `/link-mark`
    同一条规矩——服务端只取自己已经知道的地址，绝不取前端递来的任意 URL。

    图标由服务端取有三样浏览器拿不到的东西：`site_icons` 会问站点自己声明的
    apple-touch-icon、SVG 和 manifest，而直连只够拿一枚 16px 的 `/favicon.ico`；
    要代理才通的站点在这里照样有图；浏览器不必向对方站点发请求，也就不必按站
    报出「在看哪些站」。

    `domain` 只认白名单里那条后缀本身，不认它的子域：子域是浏览历史里带进来的
    任意值，放行等于按前端给的主机名去连——正是上面那条规矩要挡的。
    """
    if source:
        spec = scraping_access.SOURCES.get(source)
        if spec is None:
            return JSONResponse({"error": "no such source"}, status_code=404)
        # 来源身份使用已核对的原图，保留站点 favicon 的颜色和画布。
        icon = PROJECT_ROOT / "resources" / "site-marks" / f"{source}.png"
        if icon.is_file():
            result = FileResponse(icon, media_type="image/png")
            result.headers["Cache-Control"] = "public, no-cache"
            return result
        target = spec["login"]
    else:
        host = domain.casefold().strip().removeprefix("www.").rstrip(".")
        if host not in taste_history.TASTE_DOMAIN_SUFFIXES:
            return JSONResponse({"error": "no such site"}, status_code=404)
        target = f"https://{host}/"
    return _site_mark_response(request.app.state, target, GENERATED_DIR / "site-marks")


@router.api_route("/entity-image", methods=["GET", "HEAD"])
def entity_image(request: Request, kind: str, id: int, thumb: int = 0,
                 args: dict[str, str] = Depends(require_auth)):
    """实体图。`thumb=1` 要的是索引页那一档派生件，不带就是资料页用的原件。

    开关是布尔而不是像素数：尺寸由服务端一处定死，页面递多少像素进来就等于让每个
    调用点各存一份尺寸，改一次得追七处，而缓存目录里会长出一堆只差几十像素的派生件。
    """
    state = request.app.state
    try:
        path, content_type = state.preview_service.entity_image(kind, id)
    except PreviewUnavailable:
        # 并入别人的实体没有自己的图：按墓碑跳到现在那一条。只在取不到时查库，
        # 索引页一屏几百张图的常规路径不多一次查询。
        target = current_entity_id(state.web_contract, id)
        if target != id:
            # 只换 id，其余参数（缩略图开关、口令）原样带上；写相对地址，不依赖反代给的主机名。
            moved = request.url.include_query_params(id=target)
            return RedirectResponse(f"{moved.path}?{moved.query}", status_code=307)
        return JSONResponse({"error": "unavailable"}, status_code=404)
    if thumb:
        derived = state.entity_thumb_service.thumbnail(entity_image_key(kind, id), path)
        if derived is not None:
            path, content_type = derived, ENTITY_THUMB_TYPE
    return _image_response(request, path, media_type=content_type)


def current_entity_id(contract, entity_id: int) -> int:
    """页面递来的实体 id 按合并墓碑换成现在的实体；解析不到就原样返回，交给接口自己的判据。"""
    if entity_id <= 0:
        return entity_id
    with contract.read_connection() as connection:
        return resolve_entity_id(connection, entity_id) or entity_id


def _picker_roots(state) -> tuple[Path, Path]:
    """(候选缓存按来源分的根, 装头像的目录)。"""
    return (state.candidate_root / "provider-cache" / "performer-avatars",
            state.avatar_root)


def _picker_kind(kind: str) -> str:
    return kind if kind in ENTITY_IMAGE_KINDS else "performer"


_INDEX_REFRESHER_LOCK = threading.Lock()


def _index_refresher(app) -> avatar_picker.IndexRefresher:
    """这个应用的图库索引刷新器，第一次用到时建，之后一直是同一个。

    出网走采集统一出口：Peach 代理设置与按站冷却都在那里。
    """
    with _INDEX_REFRESHER_LOCK:
        refresher = getattr(app.state, "gfriends_index", None)
        if refresher is None:
            contract = app.state.web_contract

            refresher = avatar_picker.index_refresher(contract)
            app.state.gfriends_index = refresher
        return refresher


def _picker_artwork(request: Request) -> avatar_picker.ArtworkSource:
    """作品画面的取图口。九宫格没铺过就现抽一格，和 `/poster` 走同一条路。"""
    state = request.app.state

    def frame(asset_id: int, cell: int):
        try:
            return state.preview_service.poster(asset_id, cell)
        except PreviewUnavailable:
            return None

    return avatar_picker.ArtworkSource(
        cover_root=state.web_contract.cover_root, frame=frame)


def _remember_library(providers_root: Path, body: bytes, origin: dict,
                      inspected: avatar_provider.InspectedAvatar) -> None:
    """图库图取过一次就按地址留进缓存，翻第二遍、框它、装它都不再出网。"""
    if str(origin.get("provider")) == "gfriends":
        cache = avatar_provider.AvatarCandidateCache(
            providers_root / avatar_picker.GFRIENDS_CACHE)
        cache.store(str(origin.get("upstream_url") or ""), body, inspected)


def _picker_online(request: Request, connection, entity_id: int):
    """仅允许从已登记的人物资料链接读取头像。"""
    state = request.app.state
    providers_root, _ = _picker_roots(state.web_contract)
    cache = avatar_provider.AvatarCandidateCache(providers_root / "follow-content")
    avatar_origin: dict = {}

    def avatar(params, ref):
        cached = avatar_online.cached_profile_avatar(providers_root, entity_id, params)
        if cached is not None:
            body, record = cached
            avatar_origin.update({key: record[key] for key in (
                "provider", "source_kind", "external_id", "upstream_url", "cached_at",
                "matched_name", "name_source") if key in record})
            return body
        remembered = cache.lookup(f"peach:online/{entity_id}/{ref}")
        if remembered is not None:
            return remembered
        response = _profile_avatar(request, **params)
        if isinstance(response, FileResponse):
            return Path(response.path).read_bytes()
        if isinstance(response, JSONResponse):
            # 头像端点的失败体：兜底句与只有一种原因时带 `message_code`；几种原因拼成的一句没有 code，整句作参数。
            failure = json.loads(response.body)
            if failure.get("message_code"):
                raise avatar_picker.PickerError(failure["message_code"], failure.get("message_params"))
            raise avatar_picker.PickerError("errors.routesMedia.avatarSourcesFailed",
                                            {"reasons": failure["error"]})
        return None

    def resolve(ref):
        avatar_origin.clear()
        try:
            body, origin = avatar_online.resolve(ref, connection, entity_id,
                avatar=lambda params: avatar(params, ref))
        except (OSError, httpx.HTTPError) as error:
            raise avatar_picker.PickerError("errors.routesMedia.onlineImageNotFound") from error
        cache.store(f"peach:online/{entity_id}/{ref}", body, avatar_picker.accept_image(body))
        origin.update(avatar_origin)
        return body, origin
    return resolve


@router.get("/api/avatar-choices")
def avatar_choices(request: Request, kind: str = "performer", id: int = 0,
                   args: dict[str, str] = Depends(require_auth)):
    """这个人还能换成哪些图。只读本地缓存，不等联网。

    图库索引缺失或过期时在后台刷新，返回刷新状态供当前窗口读取新候选。
    """
    state = request.app.state.web_contract
    providers_root, avatar_root = _picker_roots(state)
    id = current_entity_id(state, id)
    with state.read_connection() as connection:
        online = avatar_online.choices(connection, id, providers_root=providers_root)
        listing = avatar_picker.choices(
            connection, providers_root, avatar_root, _picker_kind(kind), id,
            cover_root=state.cover_root, online=online)
    refresher = _index_refresher(request.app)
    queued = refresher.request()
    listing["index_refreshing"] = bool(queued or refresher.refreshing or (
        listing["index_stale"] and not avatar_picker.gfriends.index_stale(refresher.cache_dir)))
    listing["index_error"] = refresher.error
    return JSONResponse(listing)


@router.api_route("/avatar-choice", methods=["GET", "HEAD"])
def avatar_choice(request: Request, kind: str = "performer", id: int = 0,
                  ref: str = "", args: dict[str, str] = Depends(require_auth)):
    """候选的预览图。

    页面只递 `ref`，地址由服务端按索引拼——这一层的规矩在文件开头：接受前端递过来的
    URL 就等于开了一个任意地址抓取的口子。取过一次就进内容寻址缓存，翻第二遍不出网。
    """
    state = request.app.state.web_contract
    providers_root, _ = _picker_roots(state)
    id = current_entity_id(state, id)
    with state.read_connection() as connection:
        try:
            body, origin = avatar_picker.resolve(
                ref, connection, providers_root, id,
                request.app.state.http_transport, _picker_artwork(request),
                online=_picker_online(request, connection, id))
            body = avatar_picker.prepare_image(body)
        except avatar_picker.PickerError as error:
            return JSONResponse(error_fields(error), status_code=404)
    inspected = avatar_provider.inspect_avatar(body)
    if inspected is None:
        return JSONResponse(message_fields("api.media.unrecognizedImage", key="error"), status_code=415)
    _remember_library(providers_root, body, origin, inspected)
    result = Response(b"" if request.method == "HEAD" else body,
                      media_type=inspected.mime_type)
    # 封面会原地替换，可以缓存这么久是因为它的地址带着 `v`（`Choice.version`）：封面一换，
    # 页面要的就是另一个地址。
    result.headers["Cache-Control"] = f"private, max-age={AVATAR_CACHE_SECONDS}"
    return result


async def _picker_request(request: Request) -> tuple[dict, bytes]:
    """换头像那几个端点的请求：JSON 一份参数，或者请求体是图片字节、参数走查询串。"""
    content_type = (request.headers.get("content-type") or "").split(";")[0].strip()
    if content_type == "application/json":
        sent = await request.json()
        return (sent if isinstance(sent, dict) else {}), b""
    return dict(request.query_params), await request.body()


def _picker_entity(state, payload: dict) -> int:
    """请求里的实体 id，换算成现在那一条；缺了或不成数是 0。"""
    try:
        entity_id = int(payload.get("id") or 0)
    except (TypeError, ValueError):
        return 0
    # 页面开着时实体被并入别人，换上的图要落到现在那一条名下，不留成孤立文件。
    return current_entity_id(state, entity_id) if entity_id > 0 else 0


def _picker_crop(raw: object) -> object:
    """请求里的框。JSON 给的是一个对象；本机文件那一路走查询串，写成 `x0,y0,x1,y1`。"""
    if isinstance(raw, str) and raw.count(",") == 3:
        return dict(zip(("x0", "y0", "x1", "y1"), raw.split(",")))
    return raw


@router.post("/api/avatar-frame")
async def avatar_frame(request: Request, args: dict[str, str] = Depends(require_auth)):
    """一张图进框选之前：量出转正后的尺寸，检出脸给默认框。不装。

    - `ref`：候选网格里的那一格。图库图还没取过就像预览那样取一次、留进缓存
    - `url`：手填的地址。过公网判据后取一次、按地址留进缓存，交回一格 `url:` 候选，
      框选、确认都读这一份
    - 请求体直接是图片字节：本机图片转换后留作预览候选，确认时浏览器提交原字节
    """
    state = request.app.state.web_contract
    providers_root, _ = _picker_roots(state)
    payload, body = await _picker_request(request)
    ref, url = str(payload.get("ref") or ""), str(payload.get("url") or "")
    probe = _WORK_FACE_PROBE.on_bytes
    transport = request.app.state.http_transport

    def library() -> avatar_picker.Choice:
        entity_id = _picker_entity(state, payload)
        with state.read_connection() as connection:
            found, origin = avatar_picker.resolve(
                ref, connection, providers_root, entity_id, transport,
                _picker_artwork(request), online=_picker_online(request, connection, entity_id))
        found = avatar_picker.prepare_image(found)
        _remember_library(providers_root, found, origin, avatar_picker.accept_image(found))
        choice = avatar_picker.framed(ref, found, probe, source="", label="")
        return choice

    try:
        if ref:
            choice = await asyncio.to_thread(library)
        elif url:
            if not avatar_picker.allowed_source(url):
                return JSONResponse(
                    message_fields("api.media.publicHttpsRequired", key="error"), status_code=400)
            choice = await asyncio.to_thread(
                avatar_picker.typed_address, url, providers_root,
                partial(avatar_picker.fetch_image, transport), probe)
        elif body:
            choice = await asyncio.to_thread(
                avatar_picker.uploaded, body, providers_root, probe,
                label=str(payload.get("name") or ""))
        else:
            return JSONResponse(message_fields("api.media.noImage", key="error"), status_code=400)
    except avatar_picker.PickerError as error:
        return JSONResponse(error_fields(error), status_code=400)
    return JSONResponse(choice.as_dict())


@router.post("/api/avatar-pick")
async def avatar_pick(request: Request, args: dict[str, str] = Depends(require_auth)):
    """换头像。几种来源共用这一个出口，区别只在字节从哪来。

    - `ref`：服务端自己列出来的候选（图库同名图、这个人取过的图、他作品里的画面），
      或经 `/api/avatar-frame` 取过、留在缓存里的番号封面与手填地址
    - 请求体直接是图片字节：用户从本机选的文件，浏览器原样发过来

    `crop` 是各路共用的一道可选工序：给了框就先按源图像素切一块再装。作品画面
    那一路必须给框——横图整张装进圆框只剩一块背景。被切的原图一个字节都不动。

    被顶下来的那张不删也不搬：它按内容哈希躺在候选缓存里，下次出现在候选列表的
    「用过的」那一组，换回去只是再装一次。
    """
    state = request.app.state.web_contract
    providers_root, avatar_root = _picker_roots(state)
    payload, body = await _picker_request(request)
    kind = _picker_kind(str(payload.get("kind") or "performer"))
    ref = str(payload.get("ref") or "")
    version = payload.get("version")
    box = _picker_crop(payload.get("crop"))
    def confirm():
        entity_id = _picker_entity(state, payload)
        if entity_id <= 0:
            raise avatar_picker.PickerError("errors.routesMedia.missingEntityId")
        if kind in {"studio", "series", "agency"}:
            with state.read_connection() as connection:
                if not connection.execute("SELECT 1 FROM entity WHERE id=? AND kind=?", (entity_id, kind)).fetchone():
                    raise avatar_picker.PickerError("errors.routesMedia.missingEntityId")
        selected = body
        if ref:
            with state.read_connection() as connection:
                selected, origin = avatar_picker.resolve(
                    ref, connection, providers_root, entity_id,
                    request.app.state.http_transport, _picker_artwork(request),
                    version=version if isinstance(version, str) else None,
                    online=_picker_online(request, connection, entity_id))
            selected = avatar_picker.prepare_image(selected)
            _remember_library(providers_root, selected, origin, avatar_picker.accept_image(selected))
        elif selected:
            selected = avatar_picker.prepare_image(selected)
            origin = {"source": "avatar picker", "provider": "upload",
                      "external_id": str(payload.get("name") or "")}
        else:
            raise avatar_picker.PickerError("api.media.noImage")
        if box not in (None, ""):
            selected, cropped = avatar_picker.crop(selected, box)
            origin = {**origin, **cropped}
        origin = {**origin, "user_selected": True}
        result = avatar_picker.install(providers_root, avatar_root, kind,
                                       entity_id, selected, origin)
        return entity_id, result

    try:
        entity_id, result = await asyncio.to_thread(confirm)
    except avatar_picker.PickerError as error:
        return JSONResponse(error_fields(error), status_code=400)
    # 页面按这份索引决定「出 `<img>` 还是首字母垫底」，换完不失效就看不到新图。
    state.cache_bust()
    return JSONResponse({"ok": True, "kind": kind, "id": entity_id, **result})


#: 按番号去官方渠道取一张封面的预算。人在弹层里等着，挑不出就报原因，不能一直转。
CODE_COVER_SECONDS = 60


def _official_cover(contract, key: str) -> bytes:
    """官方渠道里这个番号最大的那张封面，和重探封面走同一个 `best_cover`。"""
    from .catalog_rules import is_korean_mib_code
    from .jav_cover_fetch import (
        DeadlineExceeded, HostLimitedTransport, NotFound, Unavailable, best_cover,
    )
    from .scraping_access import SourcePaused, SourceTransport

    if is_korean_mib_code(key):
        raise avatar_picker.PickerError("errors.routesMedia.mibNotJav")
    raw = SourceTransport(contract.follow_secrets_root, max_requests=40,
                          max_bytes=32 * 1024 * 1024, max_seconds=CODE_COVER_SECONDS)
    transport = HostLimitedTransport(raw, 1.0)
    try:
        _candidate, _size, data = best_cover(
            transport, key, 0,
            metadata_root=contract.follow_sources_root / "metadata" / "javinizer-go",
            deadline=time.monotonic() + CODE_COVER_SECONDS)
    except NotFound as error:
        raise avatar_picker.PickerError("errors.routesMedia.codeCoverNotFound") from error
    except Unavailable as error:
        raise avatar_picker.PickerError("errors.routesMedia.codeCoverUnavailable", {"error": str(error)}) from error
    except DeadlineExceeded as error:
        raise avatar_picker.PickerError("errors.routesMedia.codeCoverTimedOut",
                                        {"seconds": CODE_COVER_SECONDS}) from error
    except SourcePaused as error:
        # 冷却原因已带 code 的照搬；还是一句原文时整句作参数。
        if isinstance(error, UserFacingError):
            raise avatar_picker.PickerError(error.code, error.params) from error
        raise avatar_picker.PickerError("errors.routesMedia.sourcePaused", {"reason": str(error)}) from error
    except httpx.TransportError as error:
        raise avatar_picker.PickerError("errors.routesMedia.sourceConnectionFailed") from error
    finally:
        transport.close()
    return data


@router.post("/api/avatar-code-cover")
async def avatar_code_cover(request: Request, args: dict[str, str] = Depends(require_auth)):
    """按番号拿一张封面给换头像框选，番号不必在馆藏里。

    本机有就读本机，没有才去官方渠道取，取到的留在候选缓存里；这里只取图，装不装由
    框选之后的 `/api/avatar-pick` 决定。
    """
    from .metadata import validate_provider_code

    state = request.app.state.web_contract
    providers_root, _ = _picker_roots(state)
    sent = await request.json()
    payload = sent if isinstance(sent, dict) else {}
    try:
        code = validate_provider_code(str(payload.get("code") or ""))
    except ValueError:
        return JSONResponse(message_fields("api.media.unrecognizedCode", key="error"), status_code=400)
    try:
        choice = await asyncio.to_thread(
            avatar_picker.code_cover, code, state.cover_root, providers_root,
            partial(_official_cover, state), _WORK_FACE_PROBE.on_bytes)
    except avatar_picker.PickerError as error:
        return JSONResponse(error_fields(error), status_code=400)
    return JSONResponse(choice.as_dict())
