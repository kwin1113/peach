"""播放器字幕文件转换与中文在线搜索。"""
from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from pydantic import BaseModel, ConfigDict, Field
from starlette.concurrency import run_in_threadpool

from . import library_subtitles, subtitle_memory, subtitle_ranking, subtitle_search, subtitles, web_v1_common
from .routes_auth import require_auth
from .user_messages import error_fields, message_fields

router = APIRouter(dependencies=[Depends(require_auth)])


def _error(error: Exception):
    return JSONResponse(error_fields(error), status_code=400)


def _track(text: str):
    return PlainTextResponse(text, media_type="text/vtt", headers={"Cache-Control": "no-store"})


@router.post("/api/subtitles/convert")
async def convert_subtitle(request: Request, name: str = ""):
    """上传文件转换为播放器支持的 WebVTT。"""
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > subtitle_search.MAX_BYTES:
            return JSONResponse(message_fields("api.subtitles.fileTooLarge", key="error"), status_code=413)
    try:
        return _track(subtitle_search.convert(bytes(data), subtitles.subtitle_format(name)))
    except (subtitle_search.SubtitleSearchError, subtitles.SubtitleUndecodable) as error:
        return _error(error)


def _memory(request: Request, video: str) -> subtitle_memory.SubtitleMemory:
    state = request.app.state
    if not subtitle_memory.VIDEO_KEY.fullmatch(video):
        raise HTTPException(400, message_fields("api.subtitles.invalidVideo"))
    kind, identity, *_ = video.split(":")
    if kind != "item":
        raise HTTPException(404, message_fields("api.subtitles.videoMissing"))
    with state.database.read_connection() as connection:
        if not connection.execute("SELECT 1 FROM asset WHERE id=?", (int(identity),)).fetchone():
            raise HTTPException(404, message_fields("api.subtitles.videoMissing"))
    return subtitle_memory.SubtitleMemory(state.web_contract.follow_state_root / "player-subtitles", video)


def _memory_payload(request: Request, video: str, value: dict, auto: str = "") -> dict:
    """播放记忆给播放器的那份。`auto=zh`（设置里打开了自动中文字幕）且这部还没手动选过字幕时，
    `selected` 换成可播放的中文轨；只是推导，不写记忆文件。"""
    selected = value["selected"]
    if auto == "zh" and not value["selection_explicit"] and video.startswith("item:"):
        from .web_subtitle_tracks import preferred_chinese
        selected = preferred_chinese(request.app.state, int(video.split(":")[1]))
    return {**{key: value[key] for key in subtitle_memory.PREFERENCES if key in value},
            "selected": selected, "tracks": [
        {"key": row["key"], "name": row["name"],
         "src": f"/api/subtitles/memory/track/{row['file']}?video={video}"}
        for row in value["tracks"]]}


@router.get("/api/player/recent")
def recent_playback(request: Request):
    """Return a bounded set of recently played video candidates and exact saved positions."""
    from .web_catalog import (EFFECTIVE_REGION_SQL, attach_catalog_card_identity, attach_cover_fields,
                              attach_jav_display_fields, attach_studio_refs)

    state = request.app.state
    contract = state.web_contract
    root = contract.follow_state_root / "player-subtitles"
    with state.database.read_connection() as connection:
        library = [dict(row) for row in connection.execute(
            "SELECT a.id,a.name,a.catalog_title,a.original_title,a.creator,a.studio,a.code,a.region,a.snapshot_path,"
            f"a.release_date,a.duration,a.leave_ratio,{EFFECTIVE_REGION_SQL} AS effective_region "
            "FROM asset a WHERE medium='video' "
            "AND disposal IS NULL AND COALESCE(location,'')<>'online' AND last_played IS NOT NULL "
            "ORDER BY CAST(last_played AS REAL) DESC LIMIT 16")]
    attach_catalog_card_identity(contract, library)
    attach_studio_refs(contract, library)
    for row in library:
        row["has_thumb"] = contract.has_snapshot(row.pop("snapshot_path"))
        row["has_local_poster"] = (contract.poster_root / f"{row['id']}_4.jpg").is_file()
        attach_cover_fields(contract, row)
        attach_jav_display_fields(row, row["tags"], row.pop("_entity_kinds"))
    rows = []
    for candidate in library:
        key = f"item:{candidate['id']}"
        try:
            position = subtitle_memory.SubtitleMemory(root, key).read().get("position")
        except (OSError, ValueError, TypeError, KeyError):
            position = None
        rows.append({**candidate, "kind": "item", "key": key, "position": position})
    return JSONResponse({"items": rows}, headers={"Cache-Control": "no-store"})


@router.get("/api/subtitles/memory")
@router.get("/api/player/memory")
def remembered_subtitles(request: Request, video: str, auto: str = ""):
    return JSONResponse(_memory_payload(request, video, _memory(request, video).read(), auto),
                        headers={"Cache-Control": "no-store"})


@router.put("/api/subtitles/memory")
@router.put("/api/player/memory")
async def remember_subtitles(request: Request, video: str, auto: str = ""):
    memory = _memory(request, video)
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > subtitle_memory.MAX_BYTES * 2:
            return JSONResponse(message_fields("api.subtitles.memoryTooLarge", key="error"), status_code=413)
    try:
        value = json.loads(data)
        saved = await run_in_threadpool(memory.patch, value)
        if "position" in value:
            request.app.state.playback_loudness.note_activity()
        payload = await run_in_threadpool(_memory_payload, request, video, saved, auto)
        return JSONResponse(payload, headers={"Cache-Control": "no-store"})
    except (ValueError, TypeError) as error:
        return _error(error)


@router.get("/api/subtitles/memory/track/{filename}")
def remembered_subtitle_track(request: Request, filename: str, video: str):
    path = _memory(request, video).track_path(filename)
    if path is None:
        raise HTTPException(404, message_fields("api.subtitles.trackMissing"))
    return FileResponse(path, media_type="text/vtt", headers={"Cache-Control": "private, no-cache"})


@router.get("/api/subtitles/search")
def search_subtitles(q: str = "", offset: int = 0, language: str = "zh"):
    try:
        return subtitle_search.search(q, offset, language)
    except subtitle_search.SubtitleSearchError as error:
        return _error(error)


@router.get("/api/subtitles/subtitlecat/{subtitle_id}")
def subtitle_files(subtitle_id: str, language: str = "zh"):
    try:
        return subtitle_search.files(subtitle_id, language)
    except subtitle_search.SubtitleSearchError as error:
        return _error(error)


@router.get("/api/subtitles/subtitlecat/{subtitle_id}/{index}")
def online_subtitle(subtitle_id: str, index: int, language: str = "zh"):
    try:
        return _track(subtitle_search.load(subtitle_id, index, language))
    except (subtitle_search.SubtitleSearchError, subtitles.SubtitleUndecodable) as error:
        return _error(error)


class AutoSubtitles(BaseModel):
    """只接受明确布尔值，不允许传入任意站点或目录。"""
    model_config = ConfigDict(extra="forbid", strict=True)
    enabled: bool
    limit: int | None = Field(default=None, ge=1, le=subtitle_ranking.MAX_LIMIT)


class SaveSubtitle(BaseModel):
    """候选仅对服务端搜索的那一部影片有效。"""
    model_config = ConfigDict(extra="forbid", strict=True)
    token: str = Field(min_length=1, max_length=64)
    keep_all: bool = False


_READ = [Depends(web_v1_common.require_v1_read)]
_WRITE = [Depends(web_v1_common.require_v1_write)]


@router.get("/api/subtitles/library", dependencies=_READ)
def library_status(request: Request, asset_id: int | None = None):
    """只读开关及最后一次补字幕结果。"""
    return library_subtitles.service(request.app.state).info(asset_id)


@router.post("/api/subtitles/library", dependencies=[Depends(web_v1_common.require_v1_config)])
def library_auto(request: Request, body: AutoSubtitles):
    """全库设置按配置变更校验来源。"""
    return library_subtitles.service(request.app.state).configure(body.enabled, body.limit)


@router.post("/api/subtitles/library/{asset_id}/search", dependencies=_WRITE)
def library_search(request: Request, asset_id: int):
    """服务端从已入库作品提取番号，按明确操作查询简繁字幕。"""
    return library_subtitles.service(request.app.state).run(asset_id)


@router.post("/api/subtitles/library/{asset_id}/save", dependencies=_WRITE)
def library_save(request: Request, asset_id: int, body: SaveSubtitle):
    """把选中的中文轨持久化到影片所在目录。"""
    return library_subtitles.service(request.app.state).run(asset_id, body.token, keep_all=body.keep_all)
