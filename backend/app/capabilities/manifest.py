"""Contract khai báo module (manifest_schema_version 1.0) + validator + biên dịch thành nội dung catalog.

Một module khai báo MỘT lần (tệp module trong `capabilities/modules/` hoặc thư mục module được cấu hình): nhận dạng,
capability, operation (contract, schema tham chiếu DTO canonical, quyền, binding, ngữ nghĩa kết quả, vòng đời), màn
hình UI. Agent, menu và AgentDirector đều đọc projection từ catalog đã publish — không danh mục thứ hai."""
from __future__ import annotations

import copy
import hashlib
import json
import re

from . import bindings, jsonschema_lite as js

MANIFEST_SCHEMA_VERSION = "1.0"
MODES = {"A", "B", "C", "C0"}
SEMVER = re.compile(r"^\d+\.\d+\.\d+$")
MODULE_ID = re.compile(r"^[a-z][a-z0-9_]{1,40}$")
DOTTED_ID = re.compile(r"^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$")
ROUTE = re.compile(r"^/[a-z0-9/_-]*$")
FORBIDDEN_KEYS = {"sql", "query_sql", "eval", "exec", "script", "javascript", "import", "python", "url", "host", "headers",
                  "credential", "password", "secret", "token", "user_id", "selector", "css"}
FORBIDDEN_TEXT = re.compile(r"(://|javascript:|<script|\bselect\s+.+\s+from\b|\beval\s*\(|__import__)", re.I)
OUTPUT_TYPES = {"list", "object", "validation", "ui_dispatch", "explanation"}


class ManifestError(ValueError):
    def __init__(self, errors: list[str]):
        super().__init__("; ".join(errors))
        self.errors = errors


def _scan(o, path: str, errs: list[str]) -> None:
    """Manifest không mang mã/SQL/URL/secret/danh tính người dùng cụ thể."""
    if isinstance(o, dict):
        for k, v in o.items():
            if str(k).lower() in FORBIDDEN_KEYS:
                errs.append(f"{path}.{k}: khóa không được phép trong manifest")
            _scan(v, f"{path}.{k}", errs)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            _scan(v, f"{path}[{i}]", errs)
    elif isinstance(o, str) and FORBIDDEN_TEXT.search(o):
        errs.append(f"{path}: nội dung có dạng URL/mã/SQL không được phép")


def resolve_schema(schema: dict, conn=None) -> dict:
    """Thay các nút {"x-dto": {...}} bằng JSON Schema sinh từ DTO canonical của thủ tục (domain/dto.py)."""
    from ..domain import procedures

    def walk(n):
        if isinstance(n, dict):
            if "x-dto" in n:
                spec = n["x-dto"]
                dto = procedures.get(spec["procedure"]).dto
                out = dto.json_schema(conn, tuple(spec.get("required", ())))
                if n.get("description"):
                    out["description"] = n["description"]
                return out
            return {k: walk(v) for k, v in n.items()}
        if isinstance(n, list):
            return [walk(x) for x in n]
        return n
    return walk(copy.deepcopy(schema))


def validate_module(m: dict) -> list[str]:
    errs: list[str] = []
    mid = m.get("module_id")
    if m.get("manifest_schema_version") != MANIFEST_SCHEMA_VERSION:
        errs.append(f"{mid}: manifest_schema_version phải là {MANIFEST_SCHEMA_VERSION}")
    if not isinstance(mid, str) or not MODULE_ID.match(mid):
        return errs + [f"module_id không hợp lệ: {mid!r}"]
    if not SEMVER.match(str(m.get("module_version", ""))):
        errs.append(f"{mid}: module_version phải dạng x.y.z")
    if m.get("lifecycle") not in ("active", "deprecated"):
        errs.append(f"{mid}: lifecycle phải là active|deprecated")
    _scan({k: v for k, v in m.items()}, mid, errs)
    perms = {p.get("key") for p in m.get("permissions", [])}
    for p in m.get("permissions", []):
        if not DOTTED_ID.match(str(p.get("key", ""))) or not p.get("description"):
            errs.append(f"{mid}: permission sai dạng {p!r}")
    ops = {}
    for o in m.get("operations", []):
        oid = o.get("id", "")
        if not DOTTED_ID.match(oid) or not oid.startswith(mid + "."):
            errs.append(f"{mid}: operation id phải dạng '{mid}.<tên>' ({oid!r})")
            continue
        if oid in ops:
            errs.append(f"{mid}: operation trùng {oid}")
        ops[oid] = o
        kind = o.get("kind")
        if kind not in bindings.KINDS:
            errs.append(f"{oid}: kind không hợp lệ {kind!r}")
        if not SEMVER.match(str(o.get("contract_version", ""))):
            errs.append(f"{oid}: contract_version phải dạng x.y.z")
        for k in ("title", "description"):
            if not o.get(k):
                errs.append(f"{oid}: thiếu {k}")
        try:
            js.check_schema(resolve_schema(o.get("input_schema") or {"type": "object", "properties": {}}))
        except (js.SchemaError, KeyError, Exception) as e:  # noqa: BLE001 — x-dto tham chiếu thủ tục chưa đăng ký cũng là lỗi
            errs.append(f"{oid}: input_schema lỗi ({e})")
        out = o.get("output") or {}
        if out.get("type") not in OUTPUT_TYPES:
            errs.append(f"{oid}: output.type phải thuộc {sorted(OUTPUT_TYPES)}")
        auth = o.get("authorization") or {}
        if not auth.get("all_of"):
            errs.append(f"{oid}: authorization.all_of bắt buộc (không có thao tác ẩn danh)")
        modes = set((o.get("exposure") or {}).get("modes", []))
        if not modes <= MODES:
            errs.append(f"{oid}: exposure.modes lạ {sorted(modes - MODES)}")
        b = o.get("binding") or {}
        if b.get("adapter") not in ("local_service", "internal_http"):
            errs.append(f"{oid}: binding.adapter không hỗ trợ")
        reg = bindings.get(str(b.get("service_id")), str(b.get("handler_key")))
        if reg is None:
            errs.append(f"{oid}: binding {b.get('service_id')}.{b.get('handler_key')} không có trong registry được tin cậy")
        else:
            if reg.kind != kind:
                errs.append(f"{oid}: manifest khai kind={kind} nhưng binding được tin cậy là {reg.kind}")
            if reg.actor == "human_only" and kind != "human_only":
                errs.append(f"{oid}: handler chỉ dành cho người dùng, không được khai {kind}")
            if b.get("adapter") == "local_service" and reg.fn is None and kind != "human_only":
                errs.append(f"{oid}: local_service nhưng handler chưa triển khai trong ứng dụng")
        if kind == "ui" and not (o.get("presentation") or {}).get("screen_id") and not (o.get("presentation") or {}).get("screen_by_procedure"):
            errs.append(f"{oid}: thao tác ui cần presentation.screen_id hoặc screen_by_procedure")
    for c in m.get("capabilities", []):
        cid = c.get("id", "")
        if not DOTTED_ID.match(cid) or not cid.startswith(mid + "."):
            errs.append(f"{mid}: capability id phải dạng '{mid}.<tên>' ({cid!r})")
        for k in ("title", "description"):
            if not c.get(k):
                errs.append(f"{cid}: thiếu {k}")
        for oid in c.get("operation_ids", []):
            if oid not in ops:
                errs.append(f"{cid}: operation {oid} không có trong module")
    for s in m.get("screens", []):
        sid = s.get("id", "")
        if not DOTTED_ID.match(sid) or not sid.startswith(mid + "."):
            errs.append(f"{mid}: screen id phải dạng '{mid}.<tên>' ({sid!r})")
        if not ROUTE.match(str(s.get("route", ""))):
            errs.append(f"{sid}: route phải là đường dẫn nội bộ đã đăng ký")
        if not SEMVER.match(str(s.get("ui_contract_version", ""))):
            errs.append(f"{sid}: ui_contract_version phải dạng x.y.z")
        if not s.get("adapter_id") or not s.get("component_id"):
            errs.append(f"{sid}: thiếu adapter_id/component_id")
    m["_declared_permissions"] = sorted(perms)
    return errs


def compile_catalog(modules: list[dict]) -> tuple[dict, list[str]]:
    errs: list[str] = []
    seen_mod, seen_ids, all_perms, screens = set(), set(), set(), {}
    out = {"manifest_schema_version": MANIFEST_SCHEMA_VERSION, "modules": {}}
    for m in modules:
        m = copy.deepcopy(m)
        errs += validate_module(m)
        mid = m.get("module_id")
        if mid in seen_mod:
            errs.append(f"module trùng {mid}")
        seen_mod.add(mid)
        for coll in ("capabilities", "operations", "screens"):
            for x in m.get(coll, []):
                if x.get("id") in seen_ids:
                    errs.append(f"ID trùng trong catalog: {x.get('id')}")
                seen_ids.add(x.get("id"))
        all_perms |= set(m.pop("_declared_permissions", []))
        for s in m.get("screens", []):
            screens[s["id"]] = s
        out["modules"][mid] = m
    for m in out["modules"].values():
        for o in m.get("operations", []):
            for p in (o.get("authorization") or {}).get("all_of", []):
                if p not in all_perms:
                    errs.append(f"{o['id']}: permission {p} chưa được module nào định nghĩa")
            pres = o.get("presentation") or {}
            for sid in [pres.get("screen_id"), pres.get("related_screen_id"), *(pres.get("screen_by_procedure") or {}).values()]:
                if sid and sid not in screens:
                    errs.append(f"{o['id']}: screen {sid} chưa được đăng ký")
        for c in m.get("capabilities", []):
            for p in c.get("permission_keys", []):
                if p not in all_perms:
                    errs.append(f"{c['id']}: permission {p} chưa được định nghĩa")
        for s in m.get("screens", []):
            for p in s.get("permission_keys", []):
                if p not in all_perms:
                    errs.append(f"{s['id']}: permission {p} chưa được định nghĩa")
    return out, errs


def content_hash(content: dict) -> str:
    return hashlib.sha256(json.dumps(content, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


def descriptor_revision(op: dict, resolved_input: dict) -> str:
    """Revision của descriptor = hash(contract_version + schema đã giải + kind + quyền). Đổi enum/field → revision mới."""
    payload = {"v": op["contract_version"], "kind": op["kind"], "in": resolved_input,
               "auth": op.get("authorization"), "out": op.get("output")}
    return hashlib.sha256(json.dumps(payload, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]
