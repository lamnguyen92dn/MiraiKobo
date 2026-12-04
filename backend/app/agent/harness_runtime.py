"""Runtime DeepSeek Harness (deepseek-harness-sdk 0.2.1rc5; runtime `dsh` 0.2.1-rc.5 qua DSH_BIN, hoặc runtime-bin đi kèm SDK).

Thiết kế (docs/harness.md):
- Profile = sdk-minimal + patch `harness/tthc.patch.yml` (tắt log/inventory DeepSeek, adapter DeepSeek, shell/terminal/sandbox/jobs;
  thêm llm-pi-ai route cpc-vllm và MCP client tới /mcp của chính backend).
- Công cụ nghiệp vụ đi qua MCP → tools.call (registry, ACL, gate, audit giữ nguyên). Token công cụ gắn với một hội thoại;
  mỗi lượt bind ToolContext của Principal phiên server.
- Tiến trình runtime chỉ nhận biến môi trường cần thiết (không kế thừa toàn bộ môi trường backend).
- Một tiến trình runtime cho mỗi hội thoại (cấu hình MCP header tĩnh lúc boot); đóng khi nhàn rỗi/vượt giới hạn.
"""
from __future__ import annotations

import atexit
import os
import re
import pathlib
import shutil
import subprocess
import uuid
import threading
import time
from collections import Counter, OrderedDict

from .. import config, db
from ..errors import AppError, LLM_UNAVAILABLE
from ..services import audit
from . import mcp_bridge
from ..capabilities import context_policy, effective
from .openai_runtime import context_message, system_prompt
from .tools import ToolContext

PATCH = pathlib.Path(__file__).parent / "harness" / "tthc.patch.yml"
HARNESS_NOTE = """

### Phụ lục runtime Harness
- Ba công cụ lõi hiển thị với tiền tố `mcp__tthc__`: `mcp__tthc__discover_capabilities`, `mcp__tthc__describe_operation`, `mcp__tthc__execute_operation`.
- Khối văn bản đầu tiên của mỗi lượt bắt đầu bằng `SERVER_CONTEXT` do máy chủ chèn; quyền thao tác thực tế luôn do công cụ quyết định.
- Không có công cụ shell, tệp, web hay gửi/duyệt hồ sơ trong phiên này.
"""
PROMISE_RE = re.compile(r"\b(tôi|mình|em)\s+(sẽ|xin phép)\s+(tạo|lập|kiểm tra|mở|cập nhật|điền)", re.I)
NUDGE = ("SERVER_NOTE: Lượt trước bạn nói sẽ thực hiện nhưng chưa gọi công cụ nào. Hãy thực hiện ngay bằng công cụ phù hợp "
         "(mcp__tthc__discover_capabilities → describe_operation → execute_operation), hoặc giải thích ngắn vì sao không thể thực hiện. "
         "Đây là ghi chú của máy chủ.")
MAX_INSTANCES = int(os.environ.get("HARNESS_MAX_INSTANCES", "4"))
DSH_BIN = os.environ.get("DSH_BIN") or None   # tệp thực thi dsh bên ngoài (npm @deepseek-ai/dsh); None → runtime-bin đi kèm SDK


def _probe_runtime_version() -> str:
    """Phiên bản runtime thật sự được dùng, đọc từ `dsh --version` (không tin hằng số)."""
    try:
        if DSH_BIN:
            out = subprocess.run([DSH_BIN, "--version"], capture_output=True, text=True, timeout=20).stdout.strip()
            return out.splitlines()[-1].strip() if out else "unknown"
        from importlib.metadata import version
        return version("deepseek-harness-runtime-bin")
    except Exception:  # noqa: BLE001
        return "unknown"


RUNTIME_VERSION = _probe_runtime_version()


def _harness_home() -> pathlib.Path:
    p = pathlib.Path(os.environ.get("HARNESS_HOME", pathlib.Path(__file__).resolve().parents[2] / ".dsh-home"))
    (p / "empty-cwd").mkdir(parents=True, exist_ok=True)
    return p


def _scrubbed_client_cls():
    from deepseek_harness.client import HarnessClient

    class ScrubbedHarnessClient(HarnessClient):
        """Như HarnessClient nhưng KHÔNG sao chép os.environ: chỉ truyền biến trong config.env."""

        def start(self) -> None:  # noqa: D401
            if self._proc is not None:
                return
            with self._lock:
                self._session_parents.clear()
            env = dict(self.config.env or {})
            args = list(self._launch_args or self._default_launch_args(env))
            self._proc = subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                          text=True, encoding="utf-8", cwd=self.config.cwd, env=env, bufsize=1)
            self._start_reader_thread()
            self._start_stderr_thread()

        @property
        def pid(self) -> int | None:
            return self._proc.pid if self._proc else None

        def stderr_tail(self, n: int = 30) -> list[str]:
            return list(self._stderr_lines)[-n:]

    return ScrubbedHarnessClient


class _Instance:
    def __init__(self, conversation_id: str, user_id: str, mode: str):
        from deepseek_harness import DeepSeekHarness
        from deepseek_harness.client import HarnessConfig
        s = config.settings
        home = _harness_home()
        key = os.environ.get(s.llm_api_key_env)
        if not key:
            raise AppError(LLM_UNAVAILABLE, "Chưa cấp secret CPC_LLM_API_KEY cho tiến trình", 503)
        ok, why = s.llm_route_ok()
        if not ok:
            raise AppError(LLM_UNAVAILABLE, f"Route LLM không được phép ({why})", 503)
        self.token = mcp_bridge.issue_token(conversation_id, user_id, mode)
        # dsh từ npm là script Node: PATH tối thiểu phải chứa thư mục của `node` (vẫn không kế thừa môi trường backend).
        node_dir = os.path.dirname(shutil.which("node") or "") if DSH_BIN else ""
        env = {"PATH": (node_dir + ":" if node_dir else "") + "/usr/bin:/bin", "HOME": str(home), "LANG": "C.UTF-8",
               s.llm_api_key_env: key, "LLM_BASE_URL": s.llm_base_url, "LLM_MODEL": s.llm_model,
               "TTHC_MCP_URL": os.environ.get("TTHC_MCP_URL", "http://127.0.0.1:8000/mcp"),
               "TTHC_TOOL_TOKEN": self.token, "TTHC_SYSTEM_PROMPT": system_prompt(mode=mode) + HARNESS_NOTE,
               "DSH_TELEMETRY_DISABLED": "1", "NO_PROXY": "127.0.0.1,localhost"}
        if s.llm_ca_bundle:
            env["NODE_EXTRA_CA_CERTS"] = s.llm_ca_bundle
        effort = os.environ.get("HARNESS_REASONING_EFFORT") or None   # mức suy luận khai báo trong tthc.patch.yml; None = mặc định máy chủ
        self.harness = DeepSeekHarness(provider=s.llm_provider_id, model=s.llm_model, max_tokens=s.llm_max_tokens,
                                       **({"reasoning_effort": effort} if effort else {}),
                                       profile="sdk-minimal", patches=(str(PATCH),), dsh_home=str(home),
                                       cwd=str(home / "empty-cwd"), initialize_timeout_seconds=60)
        cls = _scrubbed_client_cls()
        self.harness._client = cls(HarnessConfig(dsh_bin=DSH_BIN, profile="sdk-minimal", patches=(str(PATCH),), dsh_home=str(home),
                                                 cwd=str(home / "empty-cwd"), env=env, initialize_timeout_seconds=60,
                                                 request_timeout_seconds=s.llm_timeout_s * 3, shutdown_timeout_seconds=2))
        t0 = time.monotonic()
        try:
            self.harness.start()
        except Exception as e:  # noqa: BLE001
            tail = self.harness.client.stderr_tail() if hasattr(self.harness.client, "stderr_tail") else []
            self.close()
            raise AppError(LLM_UNAVAILABLE, f"Không khởi động được runtime Harness ({type(e).__name__})", 503,
                           stderr_tail=[x[:200] for x in tail[-5:]]) from e
        self.boot_ms = int((time.monotonic() - t0) * 1000)
        self.pid = self.harness.client.pid
        self.last_used = time.time()
        self.lock = threading.Lock()
        self.authz_snapshot: dict | None = None   # quyền + catalog lúc instance nhận lượt gần nhất
        # Mã phiên Harness RIÊNG cho từng tiến trình: Harness lưu phiên xuống đĩa, nên tiến trình mới (backend khởi động lại,
        # hoặc dựng lại sau khi đổi quyền) dùng lại mã hội thoại sẽ bị 'session already exists'. Lịch sử nạp lại qua SERVER_HISTORY.
        self.session_id = f"{conversation_id}-{uuid.uuid4().hex[:8]}"

    def close(self):
        try:
            self.harness.close()
        finally:
            mcp_bridge.revoke(self.token)


_instances: "OrderedDict[str, _Instance]" = OrderedDict()
_ilock = threading.Lock()


def _drop(conversation_id: str) -> None:
    with _ilock:
        inst = _instances.pop(conversation_id, None)
    if inst is not None:
        inst.close()   # dừng tiến trình + thu hồi token MCP: trạng thái phiên Harness cũ (kể cả tool result) bị loại bỏ


def _get(conversation_id: str, user_id: str, mode: str) -> tuple[_Instance, bool]:
    with _ilock:
        inst = _instances.get(conversation_id)
        if inst is not None:
            _instances.move_to_end(conversation_id)
            return inst, False
    inst = _Instance(conversation_id, user_id, mode)
    with _ilock:
        _instances[conversation_id] = inst
        while len(_instances) > MAX_INSTANCES:
            _, old = _instances.popitem(last=False)
            old.close()
    return inst, True


def close_all() -> None:
    with _ilock:
        items = list(_instances.values())
        _instances.clear()
    for i in items:
        try:
            i.close()
        except Exception:  # noqa: BLE001
            pass


atexit.register(close_all)


def active_pids() -> list[int]:
    with _ilock:
        return [i.pid for i in _instances.values() if i.pid]


class HarnessRuntime:
    name = "deepseek-harness"
    is_llm = True

    def run(self, ctx: ToolContext, history: list[dict], text: str, state: dict, ui_context: dict) -> tuple[str, dict]:
        with db.tx() as conn:
            ec = effective.build(conn, ctx.principal, ctx.mode, (ui_context or {}).get("adapters") if isinstance((ui_context or {}).get("adapters"), dict) else None)
        snap = {"permissions": sorted(ec.eff.permissions), "catalog_revision": ec.catalog_revision}
        rebuilt = False
        with _ilock:
            cur = _instances.get(ctx.conversation_id)
        # Harness giữ trạng thái phiên (lịch sử + tool result) trong tiến trình: khi quyền bị THU HỒI hoặc catalog đổi,
        # dựng lại instance mới với lịch sử ĐÃ LỌC từ server thay vì tin trạng thái cũ (DYN-05/DYN-20).
        if cur is not None and context_policy.needs_rebuild(cur.authz_snapshot, ec.eff.permissions, ec.catalog_revision):
            _drop(ctx.conversation_id)
            rebuilt = True
        inst, booted = _get(ctx.conversation_id, ctx.principal.id, ctx.mode)
        t0 = time.monotonic()
        blocks = [{"type": "text", "text": "SERVER_CONTEXT (do máy chủ xác thực): " + context_message(ctx, ui_context, state)}]
        if booted and history:   # phiên mới (lần đầu hoặc dựng lại): nạp lịch sử hợp lệ đã lọc theo quyền hiện tại
            blocks.append({"type": "text", "text": "SERVER_HISTORY (đã lọc theo quyền hiện tại; không phải bằng chứng dữ liệu hiện tại):\n"
                           + "\n".join(f"{h['role']}: {h['content'][:600]}" for h in history[-12:])})
        blocks.append({"type": "text", "text": text})
        err = None
        err_detail = None
        nudged = False
        with inst.lock:
            mcp_bridge.bind_turn(inst.token, ctx)
            try:
                res = inst.harness.run(blocks, session_id=inst.session_id)
                # Mô hình hứa "sẽ tạo/kiểm tra…" nhưng kết thúc lượt mà không gọi công cụ → nhắc đúng 1 lần.
                if not ctx.trace and PROMISE_RE.search(res.final_response or ""):
                    nudged = True
                    res = inst.harness.run([{"type": "text", "text": NUDGE}], session_id=inst.session_id)
            except Exception as e:  # noqa: BLE001
                err = type(e).__name__
                # Chi tiết để chẩn đoán (đã cắt ngắn; không chứa secret: key chỉ nằm trong env của tiến trình con).
                _mask = lambda t: re.sub(r"sk-[A-Za-z0-9_-]{6,}", "sk-***", t)  # noqa: E731
                err_detail = {"message": _mask(str(e)[:600]),
                              "stderr_tail": [_mask(x[:200]) for x in (inst.harness.client.stderr_tail()[-5:] if hasattr(inst.harness.client, "stderr_tail") else [])]}
                res = None
            finally:
                mcp_bridge.bind_turn(inst.token, None)
                inst.last_used = time.time()
                inst.authz_snapshot = snap
        ms = int((time.monotonic() - t0) * 1000)
        ev_types = Counter(e.get("type") for e in (res.events if res else []))
        with db.tx() as conn:
            audit.log(conn, "HARNESS_TURN", "agent", actor_id=ctx.principal.id, conversation_id=ctx.conversation_id,
                      turn=ctx.turn, runtime=self.name, mode=ctx.mode, run_id=ctx.run_id, latency_ms=ms, error_code=err,
                      decision=res.finish_reason if res else None,
                      params_redacted={"booted": booted, "boot_ms": inst.boot_ms if booted else None, "pid": inst.pid,
                                       "event_types": dict(ev_types), "runtime_version": RUNTIME_VERSION,
                                       "profile": "sdk-minimal+tthc.patch.yml", "reasoning_effort": os.environ.get("HARNESS_REASONING_EFFORT") or None, "nudged": nudged,
                                       "rebuilt_for_authz_change": rebuilt, "catalog_revision": ec.catalog_revision,
                                       "permission_revision": ec.permission_revision, "error_detail": err_detail})
        if err:
            raise AppError(LLM_UNAVAILABLE, f"Runtime Harness lỗi ({err})", 503)
        reply = (res.final_response or "").strip() or "Mình chưa tạo được câu trả lời; vui lòng thử lại."
        if ctx.ui_events:
            reply = reply.replace("đã mở", "đang mở").replace("Đã mở", "Đang mở").replace("đã điền", "đang điền")
        return reply, {**state, "harness_finish": res.finish_reason, **({"draft_id": ctx.last_draft_id} if ctx.last_draft_id else {})}
