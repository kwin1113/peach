"""PT 运行时的生命周期插槽（第 09 章：单进程内存事件唤醒 + SQLite 持久状态机）。

P00 只交出 `start()` / `stop()` 两个插槽与它们的调用契约；唤醒事件、对账循环
与订阅调度由 P05、P06、P09 依次挂进来。插槽保证三件事：

1. **单向生命周期**：`start` 只在账本服务就绪后调用一次，`stop` 在关停收尾
   阶段调用且可重入；未启动就 stop 不报错（测试直接建 app 的路径）。
2. **进程内单份**：状态是模块级的，重复 start 记为一次（FastAPI 测试会
   反复 create_app，不能把上一份的运行态带进下一份）。
3. **无副作用的空转**：没有挂任何运行件时，start/stop 不碰磁盘与账本。
"""
from __future__ import annotations

import threading

_LOCK = threading.Lock()
_STARTED = threading.Event()
_STOPPED = threading.Event()

#: 本进程持有哪些 PT 运行件（`名称 → 描述`）。P05 起在这里登记，
#: 便于诊断接口回答「该跑的都跑起来了吗」。
COMPONENTS: dict[str, str] = {}


def start(app_state) -> None:
    """账本就绪后启动 PT 运行件。已启动则保持原状态，不重复初始化。"""
    with _LOCK:
        if _STARTED.is_set():
            return
        _STARTED.set()
        _STOPPED.clear()
        app_state.pt_runtime_started = True


def stop() -> None:
    """关停收尾：置停并放行等待者。未启动时是空操作。"""
    with _LOCK:
        _STARTED.clear()
        _STOPPED.set()


def started() -> bool:
    return _STARTED.is_set()
