"""Lấy dữ liệu mẫu cho trình khai báo từng bước: gọi điểm lấy dữ liệu theo phần kết nối đang soạn (chưa cần lưu, chưa cần
ánh xạ), tìm danh sách bản ghi trong JSON trả về, liệt kê các trường tìm thấy kèm giá trị ví dụ và gợi ý ghép với trường
chuẩn. Không ghi gì vào hồ sơ; vẫn chỉ gọi máy chủ trong danh sách được phép và lấy bí mật như khi chạy thật."""
from __future__ import annotations

import datetime as dt
import json
import re
import unicodedata
from collections import Counter
from typing import Any

from .. import clock, db
from ..errors import AppError
from ..services import audit
from ..services.auth import Principal
from . import connector, definition, engine

MAX_DEPTH = 4          # độ sâu tối đa khi tìm danh sách bản ghi và trường lồng nhau
MAX_RECORDS = 200      # số bản ghi dùng để thống kê trường
MAX_VALUES = 30        # số giá trị khác nhau trả về cho mỗi trường (để ghép giá trị liệt kê)
KEY = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")

# Từ đồng nghĩa thường gặp ở hệ thống ngoài cho các khái niệm của trường chuẩn (không dấu, chữ thường).
SYNONYMS: dict[str, set[str]] = {
    "ma": {"id", "code", "key", "ma", "no", "number", "ref", "uid"},
    "tieu_de": {"title", "summary", "subject", "name", "content", "description", "tieu", "de", "noi", "dung", "ten"},
    "bat_dau": {"start", "from", "begin", "startdate", "fromdate", "bat", "dau", "tu"},
    "ket_thuc": {"end", "to", "until", "finish", "enddate", "todate", "ket", "thuc", "den"},
    "han": {"due", "deadline", "duedate", "han", "end", "enddate"},
    "trang_thai": {"status", "state", "trang", "thai"},
    "muc_do": {"priority", "severity", "level", "urgency", "muc", "do"},
    "dia_diem": {"location", "place", "venue", "address", "dia", "diem"},
    "nguoi_tham_gia": {"members", "participants", "attendees", "employees", "staff", "people", "nguoi", "tham", "gia"},
    "nguoi_duoc_giao": {"assignees", "assignee", "assigned", "owners", "owner", "members", "nguoi", "giao"},
}
# Giá trị trạng thái/mức độ hay gặp bằng tiếng Anh → từ tiếng Việt (không dấu) trong nhãn giá trị chuẩn.
VALUE_SYNONYMS: dict[str, set[str]] = {
    "approved": {"duyet"}, "confirmed": {"duyet"}, "cancelled": {"huy"}, "canceled": {"huy"}, "rejected": {"huy", "tu", "choi"},
    "draft": {"du", "kien", "nhap"}, "planned": {"len", "lich"}, "scheduled": {"len", "lich"},
    "done": {"hoan", "thanh"}, "completed": {"hoan", "thanh"}, "closed": {"hoan", "thanh", "dong"}, "resolved": {"hoan", "thanh"},
    "open": {"chua", "bat", "dau"}, "new": {"chua", "bat", "dau", "moi"}, "todo": {"chua", "bat", "dau"},
    "inprogress": {"dang", "thuc", "hien"}, "progress": {"dang", "thuc", "hien"}, "doing": {"dang", "thuc", "hien"},
    "critical": {"khan", "cap"}, "urgent": {"khan", "cap"}, "blocker": {"khan", "cap"}, "high": {"quan", "trong"},
    "major": {"quan", "trong"}, "medium": {"dot", "xuat"}, "normal": {"thuong", "xuyen"}, "low": {"thuong", "xuyen"},
    "minor": {"thuong", "xuyen"}, "onsite": {"truc", "tiep"}, "offline": {"truc", "tiep"}, "online": {"truc", "tuyen"},
    "remote": {"truc", "tuyen"},
}
IDENTITY_HINTS = {"emp", "employee", "empcode", "code", "email", "mail", "username", "user", "login", "account"}


def _plain(s: str) -> str:
    s = unicodedata.normalize("NFD", s).replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def tokens(s: str) -> set[str]:
    """'StartDate' / 'start_date' / 'Members[].EmpCode' → {'start', 'date', 'startdate', ...}."""
    s = re.sub(r"([a-z0-9])([A-Z])", r"\1 \2", s.replace("[]", ""))
    parts = [p for p in re.split(r"[^A-Za-z0-9]+", _plain(s)) if p]
    return set(parts) | {"".join(parts)}


def list_paths(body: Any) -> list[dict]:
    """Mọi vị trí trong JSON là danh sách đối tượng (ứng viên cho 'đường dẫn tới danh sách bản ghi')."""
    out: list[dict] = []

    def walk(v: Any, path: str, depth: int) -> None:
        if isinstance(v, list):
            if v and all(isinstance(x, dict) for x in v):
                out.append({"path": path, "count": len(v)})
            return
        if isinstance(v, dict) and depth < MAX_DEPTH:
            for k, x in v.items():
                if KEY.match(str(k)):
                    walk(x, f"{path}.{k}" if path else str(k), depth + 1)

    walk(body, "", 0)
    if isinstance(body, list) and not out:
        out.append({"path": "", "count": len(body)})
    return sorted(out, key=lambda x: (-x["count"], x["path"].count("."), x["path"]))


def _kind(values: list[Any], is_list: bool) -> str:
    if is_list:
        return "list"
    vals = [v for v in values if v not in (None, "")]
    if not vals:
        return "empty"
    if all(isinstance(v, bool) for v in vals):
        return "bool"
    if all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in vals):
        return "number"
    try:
        if all(isinstance(v, str) and connector.parse_date(v) for v in vals):
            return "date"
    except ValueError:
        pass
    return "text"


def field_stats(records: list[dict]) -> list[dict]:
    """Các trường tìm thấy trong bản ghi (kể cả lồng nhau 'A.B' và trong mảng 'A[].B'), giá trị ví dụ và giá trị khác nhau."""
    seen: dict[str, dict] = {}

    def add(path: str, v: Any, is_list: bool) -> None:
        s = seen.setdefault(path, {"values": [], "is_list": False, "n": 0})
        s["n"] += 1
        s["is_list"] |= is_list
        if is_list:
            s["values"].extend(x for x in v if not isinstance(x, (dict, list)))
        else:
            s["values"].append(v)

    def walk(obj: dict, prefix: str, depth: int, in_list: bool) -> None:
        for k, v in obj.items():
            if not KEY.match(str(k)):
                continue
            path = f"{prefix}.{k}" if prefix else str(k)
            if isinstance(v, dict):
                if depth < MAX_DEPTH:
                    walk(v, path, depth + 1, in_list)
            elif isinstance(v, list):
                if v and all(isinstance(x, dict) for x in v):
                    if depth < MAX_DEPTH:
                        merged: dict[str, list] = {}
                        for x in v:
                            for kk, vv in x.items():
                                if KEY.match(str(kk)) and not isinstance(vv, (dict, list)):
                                    merged.setdefault(f"{path}[].{kk}", []).append(vv)
                        for p2, vals in merged.items():
                            add(p2, vals, True)
                else:
                    add(path, v, True)
            else:
                if in_list:
                    add(path, [v], True)
                else:
                    add(path, v, False)

    for r in records[:MAX_RECORDS]:
        walk(r, "", 0, False)
    out = []
    for path, s in seen.items():
        vals = s["values"]
        cnt = Counter(str(v) for v in vals if v not in (None, "") and not isinstance(v, bool))
        example = next((v for v in vals if v not in (None, "")), None)
        out.append({"path": path, "kind": _kind(vals, s["is_list"]), "example": example,
                    "values": [{"value": v, "count": c} for v, c in cnt.most_common(MAX_VALUES)],
                    "distinct": len(cnt), "present": s["n"]})
    return out


def _compatible(f: dict, c: dict) -> bool:
    t, k = f["type"], c["kind"]
    if t == "date":
        return k == "date"
    if t == "list":
        return k in ("list", "text")
    if t == "enum":
        return k in ("text", "number", "bool")
    return k in ("text", "number", "date")


def suggest_mapping(dtype: dict, fields: list[dict], emp: str | None) -> dict[str, str]:
    """Gợi ý trường bên ngoài cho từng trường chuẩn: hợp kiểu, trùng tên/đồng nghĩa; trường định danh ưu tiên trường có chứa
    chính giá trị định danh của nhân viên dùng để lấy mẫu. Mỗi trường bên ngoài chỉ dùng một lần."""
    scored: list[tuple[float, str, str]] = []
    for f in dtype["fields"]:
        want = tokens(f["key"]) | tokens(f.get("label", "")) | SYNONYMS.get(f["key"], set())
        for c in fields:
            if not _compatible(f, c):
                continue
            have = tokens(c["path"].split(".")[-1])
            score = len(want & have) * 2 + len(want & tokens(c["path"])) * 0.5
            if f.get("identity"):
                if emp and any(v["value"] == emp for v in c["values"]):
                    score += 10
                score += len(have & IDENTITY_HINTS)
                if c["kind"] == "list":
                    score += 1
            elif c["kind"] == "list":
                score -= 2
            if f["type"] == "enum" and 0 < c["distinct"] <= 12:
                score += 0.5
            if f.get("key") == "ma" and c["path"].lower() in ("id", "key", "code"):
                score += 2
            if score > 0.9:
                scored.append((score, f["key"], c["path"]))
    out: dict[str, str] = {}
    used: set[str] = set()
    for _, k, path in sorted(scored, key=lambda x: -x[0]):
        if k not in out and path not in used:
            out[k] = path
            used.add(path)
    return out


def suggest_values(f: dict, values: list[str]) -> dict[str, str]:
    """Ghép giá trị bên ngoài với giá trị chuẩn của trường liệt kê khi trùng mã hoặc trùng nhãn (không dấu)."""
    std = {k: (tokens(k) | tokens(str(lb)), _plain(str(lb)).replace(" ", "")) for k, lb in (f.get("enum") or {}).items()}
    out = {}
    for v in values:
        pv = _plain(v).replace(" ", "").replace("_", "")
        for k, (tk, lb) in std.items():
            if pv in (k.replace("_", ""), lb.replace("_", "")):
                out[v] = k
                break
        else:
            syn = VALUE_SYNONYMS.get(pv) or set().union(*[VALUE_SYNONYMS.get(t, set()) for t in tokens(v)])
            best = max(((len(syn & tk), k) for k, (tk, _) in std.items()), default=(0, ""))
            if best[0] >= 1 and syn:
                out[v] = best[1]
    return out


def _analyse(raw: Any, d: dict, dtype: dict | None, emp: str | None, extra: dict) -> dict:
    """JSON nguyên dạng → danh sách bản ghi (theo đường dẫn đã khai báo nếu có, không thì vị trí nhiều bản ghi nhất), trường
    tìm thấy và gợi ý ghép. Dữ liệu mẫu dán vào là một bản ghi đơn cũng được (coi như danh sách một phần tử)."""
    cands = list_paths(raw)
    declared = str((d.get("webhook") or {}).get("items_path") or "") if extra.get("source") == "sample" and d.get("data_source") == "webhook" \
        else str((d.get("endpoint") or {}).get("items_path") or "")
    at_declared = connector._get(raw, declared) if declared and isinstance(raw, dict) else None
    chosen = declared if any(c["path"] == declared for c in cands) else (cands[0]["path"] if cands else None)
    if isinstance(at_declared, dict):                  # sự kiện webhook mang một bản ghi ở đường dẫn đã khai báo
        items, chosen = [at_declared], declared
    elif chosen is None and isinstance(raw, dict):
        items = [raw]
    else:
        items = (raw if chosen == "" else connector._get(raw, chosen)) if chosen is not None else []
    items = [x for x in (items or []) if isinstance(x, dict)][:connector.MAX_ITEMS]
    fields = field_stats(items)
    res = {"ok": True, "list_paths": cands, "items_path": chosen, "declared_items_path": declared, "record_count": len(items),
           "sample": items[:3], "fields": fields, "employee_ref": emp, **extra}
    if dtype is not None:
        eff = definition.with_extra(dtype, d.get("extra_fields"))
        fm = suggest_mapping(eff, fields, emp)
        byp = {c["path"]: c for c in fields}
        res["suggested_mapping"] = fm
        res["suggested_values"] = {k: suggest_values(f, [v["value"] for v in byp[fm[k]]["values"]])
                                   for f in eff["fields"] if f["type"] == "enum" and (k := f["key"]) in fm}
    return res


def probe(p: Principal, body: dict) -> dict:
    """Lấy mẫu theo khai báo đang soạn (body.definition), nhân viên body.user và khoảng ngày."""
    from .service import _need, _parse_period, vctx
    _need(p)
    d = body.get("definition") or {}
    if not isinstance(d, dict):
        raise AppError("VALIDATION_ERROR", "Khai báo sai dạng", 422)
    with db.tx() as conn:
        user = db.one(conn, "SELECT id, username, full_name, employee_code, email FROM users WHERE id=%s OR username=%s",
                      (body.get("user"), body.get("user")))
        d0, d1 = _parse_period(body, clock.today(conn))
        vc = vctx(conn)
        dtype = engine.data_type(conn, d["data_type"]) if d.get("data_type") else None
    sample = body.get("sample")
    if sample is not None:            # dữ liệu mẫu dán vào (sự kiện webhook, phản hồi API chép từ tài liệu): không gọi mạng
        if isinstance(sample, str):
            try:
                sample = json.loads(sample)
            except ValueError:
                return {"ok": False, "errors": ["Dữ liệu mẫu không phải JSON hợp lệ"]}
        if len(json.dumps(sample)) > connector.MAX_BYTES:
            return {"ok": False, "errors": ["Dữ liệu mẫu quá lớn"]}
        return _analyse(sample, d, dtype, None, {"source": "sample", "at": dt.datetime.now(dt.timezone.utc).isoformat()})
    if user is None:
        raise AppError("VALIDATION_ERROR", "Không tìm thấy nhân viên để lấy mẫu", 422)
    errs: list[str] = []
    if (d.get("identity") or {}).get("user_field") not in definition.USER_FIELDS:
        errs.append("Chưa chọn nhân viên được nhận diện bằng trường nào (mã nhân viên, email hoặc tên đăng nhập)")
    definition._validate_api(d, errs, True, vc["secret_names"])
    errs = [e for e in errs if not e.startswith("Đường dẫn tới danh sách bản ghi")]
    if errs:
        return {"ok": False, "errors": errs}
    emp = connector.employee_ref(user, d)
    if not emp:
        return {"ok": False, "errors": [f"Nhân viên {user['username']} chưa có giá trị cho trường định danh đã chọn"]}
    try:
        raw = connector.request_body(d, emp, d0, d1)
    except connector.FetchError as e:
        res: dict = {"ok": False, "error": {"code": e.code, "message": e.message}}
    else:
        res = _analyse(raw, d, dtype, emp, {})
    res.update({"source": "api", "user": {"id": user["id"], "username": user["username"], "name": user["full_name"]},
                "from_date": d0.isoformat(), "to_date": d1.isoformat(), "at": dt.datetime.now(dt.timezone.utc).isoformat()})
    with db.tx() as conn:
        audit.log(conn, "PLUGIN_PROBED", "admin", actor_id=p.id, reason=str(d.get("code") or "")[:60],
                  decision="OK" if res["ok"] else "FAILED")
    return res
