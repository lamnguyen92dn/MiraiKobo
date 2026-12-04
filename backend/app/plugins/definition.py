"""Chuẩn khai báo plugin và bộ xác thực. Mọi khai báo đi qua đây trước khi lưu, chạy thử hay kích hoạt."""
from __future__ import annotations

import os
import re
from typing import Any

from ..domain import leave_gate

SCHEMA_VERSION = "1.0"
CODE = re.compile(r"^[a-z][a-z0-9_]{2,33}$")
SECRET_ENV = re.compile(r"^TTHC_PLUGIN_SECRET_[A-Z0-9_]{1,60}$")
PATH = re.compile(r"^/[A-Za-z0-9_\-./{}]*$")
FIELD_PATH = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*(\[\])?(\.[A-Za-z_][A-Za-z0-9_]*(\[\])?)*$")
PLACEHOLDERS = {"{employee}", "{from}", "{to}"}
USER_FIELDS = {"employee_code": "Mã nhân viên", "email": "Email", "username": "Tên đăng nhập"}
AUTH_TYPES = {"none", "bearer", "header"}
FILTER_OPS = {"eq", "ne", "in", "not_in"}
RULE_OPS = {"gt", "gte", "lt", "lte", "eq", "ne"}
# Mức kết quả của quy tắc plugin: ba mức chặn gửi (như quy tắc lõi) và Lưu ý người duyệt (không chặn).
LEVELS = {"INVALID": "Không hợp lệ (chặn gửi)", "NEEDS_INFO": "Cần bổ sung thông tin (chặn gửi)",
          "NEEDS_REVIEW": "Cần chuyên viên xem xét (chặn gửi)", "APPROVER_ATTENTION": "Lưu ý người duyệt (không chặn gửi)"}
BLOCKING = {"INVALID", "NEEDS_INFO", "NEEDS_REVIEW"}
# Khi không lấy được dữ liệu (hệ thống ngoài lỗi, dữ liệu chưa đủ): "review" = chặn ở mức Cần chuyên viên xem xét,
# "attention" = chỉ lưu ý người duyệt. Mặc định: quy tắc mức chặn → review; quy tắc mức lưu ý → attention.
ON_UNCHECKED = {"review": "Chặn gửi, chờ chuyên viên xem xét", "attention": "Chỉ lưu ý người duyệt"}
MESSAGE_VARS = {"so_luong", "danh_sach", "ten_plugin"}
EXTRA_TYPES = {"string", "date", "enum", "list"}
EXTRA_KEY = re.compile(r"^[a-z][a-z0-9_]{1,40}$")
MAX_EXTRA, MAX_ENUM = 30, 50
DEFAULT_PRIORITY = 100
DEDUPE_MODES = {"default", "fields", "off"}


def procedures() -> set[str]:
    from . import procs
    return procs.names()


def on_unchecked(rule: dict) -> str:
    v = rule.get("on_unchecked")
    return v if v in ON_UNCHECKED else ("review" if rule.get("level") in BLOCKING else "attention")


def validate_rule_common(r: dict, name: str, errs: list[str], proc_fields: dict | None) -> None:
    """Phần chung của quy tắc plugin và quy tắc kết hợp: thủ tục, mức, xử lý khi không kiểm tra được, thông điệp, ngoại lệ, hiệu lực."""
    from . import procs
    pr = r.get("procedure")
    if pr not in procs.names():
        errs.append(f"{name}: thủ tục áp dụng chưa hỗ trợ ({pr!r})")
    if r.get("level") not in LEVELS:
        errs.append(f"{name}: mức kết quả phải là một trong: {', '.join(LEVELS.values())}")
    if "on_unchecked" in r and r["on_unchecked"] not in ON_UNCHECKED:
        errs.append(f"{name}: xử lý khi không kiểm tra được phải là chặn chờ xem xét hoặc chỉ lưu ý")
    msg = str(r.get("message", ""))
    if not msg.strip():
        errs.append(f"{name}: thiếu thông điệp")
    bad = set(re.findall(r"\{([a-z_]+)\}", msg)) - MESSAGE_VARS
    if bad:
        errs.append(f"{name}: thông điệp dùng biến không hỗ trợ {', '.join(sorted(bad))}")
    if not isinstance(r.get("exceptions") or {}, dict):
        errs.append(f"{name}: ngoại lệ sai dạng")
    elif pr in procs.names():
        known = (proc_fields or {}).get(pr)
        for k, vals in procs.exceptions_of(r, pr).items():
            if known is not None and k not in known:
                errs.append(f"{name}: ngoại lệ theo trường '{k}' không có trong thủ tục")
            elif known is not None:
                badv = [v for v in vals if v not in known[k]]
                if badv:
                    errs.append(f"{name}: giá trị ngoại lệ không có trong danh mục '{k}': {', '.join(map(str, badv))}")
    if r.get("valid_from") and not re.match(r"^\d{4}-\d{2}-\d{2}$", str(r["valid_from"])):
        errs.append(f"{name}: ngày hiệu lực dạng năm-tháng-ngày")


def hosts() -> dict[str, str]:
    """Máy chủ được phép (hạ tầng cấu hình): TTHC_PLUGIN_HOSTS='ma=http://host:port/goc,ma2=https://...'.
    Khai báo plugin chỉ chọn MÃ máy chủ, không nhập địa chỉ (chống gọi tới địa chỉ tùy ý)."""
    out = {}
    for part in (os.environ.get("TTHC_PLUGIN_HOSTS") or "").split(","):
        if "=" in part:
            k, v = part.split("=", 1)
            if k.strip() and v.strip().startswith(("http://", "https://")):
                out[k.strip()] = v.strip().rstrip("/")
    return out


def _fields(dtype: dict) -> dict[str, dict]:
    return {f["key"]: f for f in dtype["fields"]}


def with_extra(dtype: dict, d: Any) -> dict:
    """Loại dữ liệu chuẩn + trường bổ sung của riêng plugin (khai báo extra_fields): thông tin hệ thống ngoài có mà chuẩn chưa có
    (ví dụ đơn vị chủ trì). Trường bổ sung không bắt buộc, không làm định danh; dùng được để lọc dữ kiện, hiện cho trợ lý.
    Mục sai dạng bị bỏ qua ở đây (validate báo lỗi)."""
    std = list(dtype["fields"])
    seen = {f["key"] for f in std}
    extra = []
    for x in (d.get("extra_fields") if isinstance(d, dict) else None) or []:
        if not isinstance(x, dict) or not EXTRA_KEY.match(str(x.get("key", ""))) or x["key"] in seen or x.get("type") not in EXTRA_TYPES:
            continue
        f = {"key": x["key"], "label": str(x.get("label") or x["key"]), "type": x["type"], "extra": True}
        if x["type"] == "enum":
            f["enum"] = {str(k): str(v) for k, v in (x.get("enum") or {}).items()} if isinstance(x.get("enum"), dict) else {}
        extra.append(f)
        seen.add(x["key"])
    return {**dtype, "fields": std + extra}


def _validate_extra(d: dict, dtype: dict, errs: list[str]) -> None:
    ex = d.get("extra_fields")
    if ex is None:
        return
    if not isinstance(ex, list):
        errs.append("Trường bổ sung phải là một danh sách")
        return
    if len(ex) > MAX_EXTRA:
        errs.append(f"Tối đa {MAX_EXTRA} trường bổ sung")
    std, seen = _fields(dtype), set()
    for i, x in enumerate(ex, 1):
        if not isinstance(x, dict):
            errs.append(f"Trường bổ sung {i} sai dạng")
            continue
        k, lb = str(x.get("key", "")), str(x.get("label", "")).strip()
        name = f"'{lb or k or i}'"
        if not EXTRA_KEY.match(k):
            errs.append(f"Trường bổ sung {name}: mã chỉ gồm chữ thường không dấu, số, gạch dưới (2–41 ký tự), bắt đầu bằng chữ")
        elif k in std:
            errs.append(f"Trường bổ sung {name}: mã '{k}' trùng trường chuẩn '{std[k]['label']}'")
        elif k in seen:
            errs.append(f"Trường bổ sung {name}: mã '{k}' bị trùng")
        seen.add(k)
        if not lb or len(lb) > 100:
            errs.append(f"Trường bổ sung {name}: cần tên hiển thị (tối đa 100 ký tự)")
        if x.get("type") not in EXTRA_TYPES:
            errs.append(f"Trường bổ sung {name}: kiểu phải là văn bản, ngày, liệt kê hoặc danh sách")
        if x.get("type") == "enum":
            en = x.get("enum")
            if not isinstance(en, dict) or not en:
                errs.append(f"Trường bổ sung {name}: kiểu liệt kê cần ít nhất một giá trị chuẩn")
            elif len(en) > MAX_ENUM or not all(str(a).strip() and str(b).strip() for a, b in en.items()):
                errs.append(f"Trường bổ sung {name}: tối đa {MAX_ENUM} giá trị, không để trống")


def _validate_api(d: dict, errs: list[str], for_activation: bool, secret_names: set[str] | None = None) -> None:
    """Kết nối gọi API (nguồn dữ liệu api, hoặc đối soát của nguồn webhook)."""
    con = d.get("connection") or {}
    if not con.get("host"):
        errs.append("Chưa chọn máy chủ kết nối")
    elif for_activation and con["host"] not in hosts():
        errs.append(f"Máy chủ '{con['host']}' không nằm trong danh sách máy chủ được phép")
    auth = con.get("auth") or {"type": "none"}
    if auth.get("type") not in AUTH_TYPES:
        errs.append("Kiểu xác thực phải là: không, bearer hoặc header")
    if auth.get("type") in ("bearer", "header"):
        from .secrets import NAME as SECRET_NAME
        ref, env = auth.get("secret_ref"), auth.get("secret_env")
        if ref and env:
            errs.append("Chỉ chọn một nguồn bí mật: trong kho bí mật hoặc biến môi trường máy chủ")
        elif ref:
            if not SECRET_NAME.match(str(ref)):
                errs.append("Tên bí mật trong kho sai dạng")
            elif secret_names is not None and ref not in secret_names:
                errs.append(f"Kho bí mật chưa có '{ref}'; tạo ở mục Bí mật kết nối")
        elif not SECRET_ENV.match(str(env or "")):
            errs.append("Chưa chọn bí mật xác thực (trong kho bí mật, hoặc biến môi trường dạng TTHC_PLUGIN_SECRET_<TÊN>)")
        elif for_activation and not os.environ.get(env):
            errs.append(f"Máy chủ chưa có giá trị cho biến {env}")
    if auth.get("type") == "header" and not re.match(r"^[A-Za-z0-9-]{1,60}$", str(auth.get("header", ""))):
        errs.append("Thiếu tên header xác thực")
    t = con.get("timeout_ms", 5000)
    if not isinstance(t, int) or not 500 <= t <= 15000:
        errs.append("Thời gian chờ phải từ 500 đến 15.000 ms")

    ep = d.get("endpoint") or {}
    if ep.get("method", "GET") not in ("GET", "POST"):
        errs.append("Phương thức phải là GET hoặc POST")
    p = str(ep.get("path", ""))
    if not PATH.match(p) or ".." in p or "//" in p:
        errs.append("Đường dẫn phải bắt đầu bằng '/', không chứa '..' hay địa chỉ đầy đủ")
    params = ep.get("params") or {}
    used = set()
    for k, v in params.items():
        if not re.match(r"^[A-Za-z0-9_.\-]{1,60}$", str(k)):
            errs.append(f"Tên tham số không hợp lệ: {k!r}")
        used |= set(re.findall(r"\{[a-z]+\}", str(v))) | set(re.findall(r"\{[a-z]+\}", p))
    used |= set(re.findall(r"\{[a-z]+\}", p))
    if used - PLACEHOLDERS:
        errs.append(f"Biến không hỗ trợ: {', '.join(sorted(used - PLACEHOLDERS))} (chỉ có {{employee}}, {{from}}, {{to}})")
    if "{employee}" not in used:
        errs.append("Lời gọi phải truyền {employee} để hệ thống ngoài chỉ trả dữ liệu của nhân viên cần kiểm tra")
    ip = ep.get("items_path", "")
    if ip and not FIELD_PATH.match(ip):
        errs.append("Đường dẫn tới danh sách bản ghi sai dạng (ví dụ: data.items)")


def _validate_webhook(d: dict, errs: list[str], for_activation: bool, source: str) -> None:
    wh = d.get("webhook") or {}
    if source == "webhook" and not wh.get("enabled"):
        errs.append("Nguồn dữ liệu là webhook thì phải bật nhận webhook")
    if not wh.get("enabled"):
        return
    # Khóa ký do quản trị tạo trên trang Plugin (keys.py); kích hoạt kiểm có ít nhất một khóa còn hiệu lực (service.py).
    tol = wh.get("tolerance_s", 300)
    if not isinstance(tol, int) or not 60 <= tol <= 600:
        errs.append("Webhook: độ lệch thời gian cho phép từ 60 đến 600 giây")
    ip = wh.get("items_path", "data")
    if ip and not FIELD_PATH.match(str(ip)):
        errs.append("Webhook: đường dẫn tới dữ liệu trong sự kiện sai dạng (ví dụ: data hoặc data.items)")
    for k in ("delete_event_types", "ignore_event_types"):
        v = wh.get(k) or []
        if not isinstance(v, list) or not all(isinstance(x, str) and re.match(r"^[A-Za-z0-9_.:\-]{1,80}$", x) for x in v):
            errs.append(f"Webhook: danh sách loại sự kiện ({k}) sai dạng")


def validate(d: Any, dtype: dict | None, *, for_activation: bool = False, secret_names: set[str] | None = None,
             proc_fields: dict | None = None) -> list[str]:
    """Trả danh sách lỗi (tiếng Việt). Rỗng = hợp lệ. for_activation: kiểm thêm điều kiện chạy thật (máy chủ, bí mật).
    secret_names: tên trong kho bí mật (None = không kiểm tồn tại). proc_fields: {thủ tục: {trường: {giá trị}}} để kiểm ngoại lệ."""
    errs: list[str] = []
    if not isinstance(d, dict):
        return ["Khai báo plugin phải là một đối tượng"]
    if not CODE.match(str(d.get("code", ""))):
        errs.append("Mã plugin chỉ gồm chữ thường không dấu, số, gạch dưới (3–34 ký tự), bắt đầu bằng chữ")
    if not str(d.get("name", "")).strip():
        errs.append("Thiếu tên plugin")
    if dtype is None:
        return errs + [f"Loại dữ liệu chuẩn '{d.get('data_type')}' không tồn tại"]
    _validate_extra(d, dtype, errs)
    fields = _fields(with_extra(dtype, d))

    source = d.get("data_source", "api")
    if source not in ("api", "webhook"):
        errs.append("Nguồn dữ liệu phải là gọi API hoặc webhook")
    if source == "api" or (d.get("connection") or {}).get("host") or (d.get("endpoint") or {}).get("path"):
        _validate_api(d, errs, for_activation, secret_names)
    _validate_webhook(d, errs, for_activation, source)

    if (d.get("identity") or {}).get("user_field") not in USER_FIELDS:
        errs.append("Chưa chọn trường định danh nhân viên (mã nhân viên, email hoặc tên đăng nhập)")

    pr = d.get("priority", DEFAULT_PRIORITY)
    if isinstance(pr, bool) or not isinstance(pr, int) or not 1 <= pr <= 999:
        errs.append("Thứ tự ưu tiên là số nguyên từ 1 đến 999 (số nhỏ được ưu tiên khi gộp lưu ý trùng)")
    dd = d.get("dedupe")
    if dd is not None:
        if not isinstance(dd, dict) or dd.get("mode", "default") not in DEDUPE_MODES:
            errs.append("Đối chiếu trùng: chế độ phải là mặc định, theo trường hoặc không gộp")
        elif dd.get("mode") == "fields":
            fl = dd.get("fields")
            if not isinstance(fl, list) or not fl or not all(isinstance(x, str) for x in fl):
                errs.append("Đối chiếu trùng theo trường: chọn ít nhất một trường")
            else:
                bad = [x for x in fl if x not in fields]
                if bad:
                    errs.append(f"Đối chiếu trùng: trường không tồn tại {', '.join(bad)}")

    fm = d.get("field_mapping") or {}
    for k, f in fields.items():
        src = fm.get(k)
        if f.get("required") and not src:
            errs.append(f"Chưa ánh xạ trường bắt buộc '{f['label']}' ({k})")
        if src and not FIELD_PATH.match(str(src)):
            errs.append(f"Trường nguồn của '{f['label']}' sai dạng: {src!r}")
        if src and f["type"] == "list" and "[]" not in str(src) and not str(src).replace(".", "").isidentifier():
            errs.append(f"Trường danh sách '{f['label']}' cần dạng TênTrường hoặc TênMảng[].TênTrường")
    for k in fm:
        if k not in fields:
            errs.append(f"Trường chuẩn không tồn tại: {k}")
    for k, vm in (d.get("value_mapping") or {}).items():
        f = fields.get(k)
        if not f or f["type"] != "enum":
            errs.append(f"Chỉ ánh xạ giá trị cho trường liệt kê; '{k}' không phải")
            continue
        bad = [v for v in (vm or {}).values() if v not in f["enum"]]
        if bad:
            errs.append(f"Giá trị chuẩn không có trong '{f['label']}': {', '.join(map(str, bad))}")

    facts = d.get("facts") or []
    fkeys = set()
    for fa in facts:
        k = str(fa.get("key", ""))
        if not re.match(r"^[a-z][a-z0-9_]{2,60}$", k):
            errs.append(f"Mã dữ kiện sai dạng: {k!r}")
        if k in fkeys:
            errs.append(f"Mã dữ kiện trùng: {k}")
        fkeys.add(k)
        if not str(fa.get("label", "")).strip():
            errs.append(f"Dữ kiện {k} thiếu tên")
        for c in fa.get("filter") or []:
            f = fields.get(c.get("field"))
            if not f or f["type"] not in ("enum", "string"):
                errs.append(f"Dữ kiện {k}: chỉ lọc trên trường văn bản hoặc liệt kê ({c.get('field')!r})")
                continue
            if c.get("op") not in FILTER_OPS:
                errs.append(f"Dữ kiện {k}: phép lọc phải là bằng, khác, thuộc, không thuộc")
            vals = c.get("value") if isinstance(c.get("value"), list) else [c.get("value")]
            if f["type"] == "enum" and any(v not in f["enum"] for v in vals):
                errs.append(f"Dữ kiện {k}: giá trị lọc không thuộc '{f['label']}'")

    ao = d.get("agent_operation") or {}
    if ao.get("enabled") and not (str(ao.get("title", "")).strip() and str(ao.get("description", "")).strip()):
        errs.append("Thao tác cho trợ lý cần tên và mô tả")

    rcodes = set()
    for r in d.get("rules") or []:
        rc = str(r.get("code", ""))
        if not re.match(r"^[a-z][a-z0-9_]{2,60}$", rc) or rc in rcodes:
            errs.append(f"Mã quy tắc sai dạng hoặc trùng: {rc!r}")
        rcodes.add(rc)
        if r.get("fact") not in fkeys:
            errs.append(f"Quy tắc {rc}: dữ kiện '{r.get('fact')}' chưa khai báo")
        if r.get("op") not in RULE_OPS or isinstance(r.get("value"), bool) or not isinstance(r.get("value"), (int, float)):
            errs.append(f"Quy tắc {rc}: điều kiện phải là phép so sánh với một số")
        validate_rule_common(r, f"Quy tắc {rc}", errs, proc_fields)
    if for_activation and not (d.get("rules") or ao.get("enabled")):
        errs.append("Plugin chưa có quy tắc hay thao tác nào để kích hoạt")
    return errs


def describe_user_fields() -> list[dict]:
    return [{"key": k, "label": v} for k, v in USER_FIELDS.items()]


def leave_type_options() -> list[dict]:
    return [{"key": k, "label": v} for k, v in leave_gate.LEAVE_TYPES.items()]


def proc_fields(conn) -> dict:
    from . import procs
    return {p["key"]: {f["key"]: {o["key"] for o in f["options"]} for f in p["fields"]} for p in procs.describe(conn)}
