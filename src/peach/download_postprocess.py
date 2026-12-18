"""本地下载落地后的幂等处理：认正片、写番号、隔离广告、采集资料并按模板整理。"""
from __future__ import annotations

import time
import json
from pathlib import Path

from . import interface_text, junk, settings_file
from .catalog_rules import same_release_code
from .coded_text import Said, from_error
from .downloads import (INGESTED, LOCAL_PROVIDER_LABELS, POSTPROCESS_COMPLETE,
                        POSTPROCESS_PENDING, POSTPROCESS_QUEUED, POSTPROCESS_RUNNING,
                        DownloadStore, iso)
from .field_owners import SCAN_FILENAME, write_owned_fields
from .followups import Followup, FollowupType, register
from .ingest_notices import NOTICES
from .jobs import JobDeferred
from .library_processing import COLLECT_STAGE, _ffprobe_path, process_library
from .media_probe import probe_unmeasured
from .task_runs import declared_rows, item_progress, run_progress
from .task_stages import stage_label, stage_progress
from .task_retry import RELAYED, RetryableTaskError
from .user_messages import UserRuntimeError, UserValueError

TASK_KEY = "download-postprocess"
TASK_LABEL = interface_text.text(f"server:task.{TASK_KEY}")


def followup_key(task_id: int) -> str:
    return f"{TASK_KEY}:{int(task_id)}"


def _task_id(key: str) -> int:
    prefix, separator, raw = str(key).partition(":")
    if prefix != TASK_KEY or not separator or not raw.isdigit():
        raise ValueError("invalid download postprocess task key")
    return int(raw)


def enqueue(contract, task) -> int | None:
    """由下载对账线程声明一个父任务，再按 ADR-0040 派发持久后继。"""
    store = DownloadStore(contract.database)
    fresh = store.get(task.id)
    if (fresh is None or fresh.provider not in LOCAL_PROVIDER_LABELS or fresh.state != INGESTED
            or fresh.postprocess_state != POSTPROCESS_PENDING):
        return None
    from .downloads import parse_iso
    if fresh.next_check_at and parse_iso(fresh.next_check_at) > contract.downloads.clock():
        return None
    parent = contract.task_runs.start(
        TASK_KEY, trigger="scheduled", mutex_key=f"download-ingest:{task.id}",
        conflict="skip", **run_progress("downloadLanded", name=str(task.code or task.display_name or task.id)))
    if parent is None:
        return None
    result = contract.task_runs.enqueue_followups(parent.id, [Followup.item(
        followup_key(task.id), TASK_KEY, str(task.code or task.display_name or task.id)).as_row()],
        on_queued=lambda connection, run_id: store.link_postprocess(connection, task.id, run_id))
    if result["queued"]:
        run_id = result["queued"][0]
    else:
        active = contract.task_runs.blocking(followup_key(task.id))
        run_id = active.id if active else None
        if active is not None:
            with contract.database.write_transaction(notify=False) as connection:
                store.link_postprocess(connection, task.id, active.id)
    contract.task_runs.finish(parent.id, "succeeded", summary={"followups": len(result["queued"])})
    if run_id is not None:
        contract.followups.wake()
    return run_id


def _bind_main(contract, task) -> tuple[int, str, list[int]]:
    if not task.ledger_path:
        raise UserValueError("errors.downloadPostprocess.noLandingPath")
    store = DownloadStore(contract.database)
    rows = store.assets_under(task.location, task.ledger_path)
    with contract.database.read_connection() as connection:
        bound = connection.execute(
            "SELECT id FROM asset WHERE id=? AND location=? AND medium='video' AND disposal IS NULL",
            (task.asset_id, task.location)).fetchone()
    main = int(bound['id']) if bound else store.asset_under(task.location, task.ledger_path, task.code)
    if main is None:
        raise UserValueError("errors.downloadPostprocess.noVideoInLanding")
    wrote_code = False
    with contract.database.write_transaction(notify=False) as connection:
        existing = connection.execute("SELECT code FROM asset WHERE id=?", (main,)).fetchone()[0]
        if task.code and existing and not same_release_code(task.code, existing):
            raise UserValueError("errors.downloadPostprocess.mainBoundToOtherCode", {"code": existing})
        if task.code and not existing:
            write_owned_fields(connection, [main], {"code": task.code},
                               SCAN_FILENAME, require_empty=True)
            wrote_code = True
        connection.execute("UPDATE download_task SET asset_id=? WHERE id=? AND asset_id IS NOT ?",
                           (main, task.id, main))
        path = connection.execute("SELECT path FROM asset WHERE id=?", (main,)).fetchone()[0]
    if wrote_code:
        contract.cache_bust()
    return main, str(path), list(dict.fromkeys([main, *(int(row['id']) for row in rows)]))


def _isolate_ads(contract, main: int, folder_ids: list[int]) -> int:
    """只自动隔离既有垃圾规则达到自动线的附属资产；文件数本身不作为证据。"""
    return junk.isolate(contract.database, asset_ids=folder_ids, protected_ids=[main])['isolated']


def _probe_folder(contract, task, main, folder_ids, *, on_junk=lambda result: None):
    """只为该下载范围补允许自动读取的媒体属性，正片身份在整个阶段都受保护。"""
    config = settings_file.active()
    if not config.configured or Path(contract.db_path).resolve() != (
            config.directory('database') / 'ledger.db').resolve():
        raise UserValueError('errors.downloadPostprocess.configMismatchProbe')
    return probe_unmeasured(contract.db_path, _ffprobe_path(config), task.location, task.ledger_path,
                            asset_ids=folder_ids, config=config, protected_ids=[main], on_junk=on_junk)


def collect_state_file(config, main: int) -> Path:
    """一条下载后处理补资料的续跑状态：按正片编号一份，失败重试时接着跑。"""
    return config.directory('state') / 'download-processing' / f'{main}.json'


def _discard_collect_state(contract, main: int) -> None:
    """后处理完成，这部片的续跑状态、问题日志与逐项缓存用不上了；失败的留着给重试。

    与 `_collect` 同一判据认数据目录：生效配置的账本不是这一份时不碰。"""
    from .upgrade_repairs import discard_checkpoint
    config = settings_file.active()
    if config.configured and Path(contract.db_path).resolve() == (
            config.directory("database") / "ledger.db").resolve():
        discard_checkpoint(collect_state_file(config, main))


def _collect(contract, main: int, handle) -> dict:
    config = settings_file.active()
    if not config.configured or Path(contract.db_path).resolve() != (
            config.directory("database") / "ledger.db").resolve():
        raise UserValueError("errors.downloadPostprocess.configMismatchCollect")
    state_file = collect_state_file(config, main)
    try:
        previous = json.loads(state_file.read_text(encoding='utf-8'))
    except FileNotFoundError:
        previous = None
    state = process_library(
        config, contract.db_path, contract.candidate_root, contract.cover_root,
        retry_ids=[main], stage=COLLECT_STAGE, database=contract.database,
        state_file=state_file, resume_state=previous, protected_ids=[main],
        report=lambda state: handle.progress(
            current=int(state.get("checked") or 0), total=int(state.get("total") or 0),
            **(stage_progress(state) if state.get("stage") else item_progress(TASK_KEY))))
    if state.get("status") == "failed":
        # 问题全是来源限流或拒绝访问时，其余资料已经落库，等的是那一站放开；文件照常整理，
        # 不为一项暂缺的资料把整条下载卡在本地下载目录里。
        issues, paused = int(state.get("issue_count") or 0), int(state.get("paused_count") or 0)
        if not issues or paused < issues:
            message = str(state.get("error") or "")
            delay = _collection_retry_delay(state, main)
            if delay is not None:
                if message:
                    raise RetryableTaskError(RELAYED, {"message": message}, after=delay)
                raise RetryableTaskError("errors.downloadPostprocess.collectFailed", after=delay)
            if message:
                raise RuntimeError(message)
            raise UserRuntimeError("errors.downloadPostprocess.collectFailed")
        state = {**state, "paused_pending": [str(row.get("message") or "") for row in state.get("issue_preview") or ()]}
    return state


def _collection_retry_delay(state: dict, main: int) -> float | None:
    """只重试采集器明确记录的暂时故障；登录、解析和手动跳过不进入自动队列。"""
    path = state.get('issues_log')
    if not path or not state.get('issue_count'):
        return None
    delays = []
    with Path(path).open(encoding='utf-8') as stream:
        for line in stream:
            issue = json.loads(line)
            if issue.get('asset_id') != main or issue.get('severity') == 'info':
                continue
            if not issue.get('retryable') or issue.get('failed_action') == 'skipped':
                return None
            if issue.get('failed_action') == 'network_offline':
                delays.append(0.0)
                continue
            diagnostics = issue.get('diagnostics') or {}
            failures = diagnostics.get('failures') or [diagnostics]
            transient = [row['automatic_retry_delay'] for row in failures
                         if row.get('automatic_retry_delay') is not None]
            if not transient:
                return None
            delays.append(max(transient))
    return max(delays) if delays else None


def run(contract, key: str, handle) -> dict:
    """只处理本地下载，旧队列恢复时也要核对原下载渠道。"""
    task_id = _task_id(key)
    store = DownloadStore(contract.database)
    task = store.get(task_id)
    if task is None or task.provider not in LOCAL_PROVIDER_LABELS or task.state != INGESTED:
        raise UserValueError("errors.downloadPostprocess.notIngested")
    if task.postprocess_state == POSTPROCESS_COMPLETE:
        return {"task_id": task_id, "already_complete": True}
    store.postprocess(task_id, POSTPROCESS_RUNNING, detail=Said("labels.downloadPostprocess.recognizing"),
                      run_id=getattr(handle, "run_id", None))
    try:
        main, _path, folder_ids = _bind_main(contract, task)
        handle.progress(**stage_label("download.isolateExtras"), throttle=0)
        isolated = _isolate_ads(contract, main, folder_ids)
        handle.progress(**stage_label("download.probeMedia"), throttle=0)
        measured_junk = []
        probed = _probe_folder(contract, task, main, folder_ids, on_junk=measured_junk.append)
        isolated += sum(result['isolated'] for result in measured_junk)
        isolated += _isolate_ads(contract, main, folder_ids)
        handle.progress(**stage_label("download.fetchMetadata"), throttle=0)
        metadata = _collect(contract, main, handle)
        isolated += int(metadata.get('junk_isolated') or 0)
        isolated += _isolate_ads(contract, main, folder_ids)
        task = store.get(task_id)
        # 本地下载器仍需做种，旧入口不挪动原件。
        skipped = Said("labels.downloadPostprocess.keepTorrentFiles")
        rows = declared_rows(metadata.get('followups'))
        if rows and getattr(handle, 'run_id', None) is not None:
            contract.task_runs.enqueue_followups(handle.run_id, rows)
    except JobDeferred as error:
        # 给扫描与采集让路：后继回到队列，路让回来后从头续跑，这次不算失败。
        store.postprocess(task_id, POSTPROCESS_QUEUED, detail=from_error(error))
        raise
    except Exception as error:
        store.fail_postprocess(task_id, error, now=contract.downloads.clock())
        contract.downloads.wake()
        raise
    detail = Said("labels.downloadPostprocess.doneSkipped", reason=skipped)
    pending = metadata.get('paused_pending')
    if pending:
        detail = Said("labels.downloadPostprocess.donePending", summary=detail,
                      pending="；".join(filter(None, pending))[:300])
    store.postprocess(task_id, POSTPROCESS_COMPLETE, detail=detail, finished=iso(time.time()))
    _discard_collect_state(contract, main)
    contract.cache_bust()
    NOTICES.add("download", int(main), task.code or task.display_name)
    return {"task_id": task_id, "asset_id": main, "ads_isolated": isolated, 'probed': probed,
            "metadata_candidates": int(metadata.get("candidates") or 0),
            "moved": 0, "existing_foreign_keys": 0, "organize_skipped": str(skipped)}


TYPE = register(FollowupType(task_key=TASK_KEY, label=TASK_LABEL,
                             writes_ledger=True, run=run, jumps_queue=True))
