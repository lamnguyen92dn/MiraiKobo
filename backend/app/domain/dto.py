"""DTO canonical của biểu mẫu từng thủ tục — MỘT nguồn cho: kiểm tra ở biên API (`requests._clean`), JSON Schema mà
agent nhận qua `describe_operation`, và nhãn/danh mục cho UI. Không duy trì schema thứ hai trong agent (DYN-17).

Danh mục động (sự kiện việc riêng theo bộ quy tắc đang hiệu lực, địa điểm trong bảng danh mục) được giải ở thời điểm
describe/validate bằng hàm nhận `conn`, nên đổi dữ liệu danh mục là agent thấy enum mới ngay (DYN-06)."""
from __future__ import annotations

import re
from dataclasses import dataclass, field as dc_field
from typing import Any, Callable

from ..errors import AppError, MISSING_FIELDS

INVALID_INPUT = "INVALID_INPUT"
MAX_TEXT = 1000
CODE_RE = r"^[A-Za-z0-9_.:-]{1,64}$"
# DATA-07: không lưu bí mật vào hồ sơ (khóa API, khóa riêng, mật khẩu dạng gán).
SECRET_RE = re.compile(r"(\bsk-[A-Za-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY|\b(password|mật khẩu|api[_ ]?key)\s*[:=]\s*\S+|\bAKIA[0-9A-Z]{16}\b)", re.I)


@dataclass(frozen=True)
class Field:
    label: str
    type: str = "string"                      # string | date
    enum: tuple[str, ...] | None = None       # danh mục tĩnh, kiểm ở biên API
    enum_labels: dict[str, str] | None = None
    dynamic_enum: Callable[[Any], dict[str, str]] | None = None   # conn → {value: label}; kiểm ở gate + schema describe
    pattern: str | None = None
    max_length: int = MAX_TEXT
    upper: bool = False
    description: str = ""
    ui_kind: str = "text"                     # text | textarea | select | date | segmented (gợi ý cho form adapter)
    depends_on: tuple[str, ...] = ()

    def json_schema(self, conn=None) -> dict:
        s: dict = {"type": ["string", "null"], "title": self.label}
        if self.description:
            s["description"] = self.description
        if self.type == "date":
            s["format"] = "date"
            s["description"] = (s.get("description", "") + " Định dạng YYYY-MM-DD.").strip()
        labels = dict(self.enum_labels or {})
        values = list(self.enum or ())
        if self.dynamic_enum is not None and conn is not None:
            dyn = self.dynamic_enum(conn)
            values, labels = list(dyn), {**labels, **dyn}
        if values:
            s["enum"] = values
            s["x-enum-labels"] = {v: labels.get(v, v) for v in values}
        if self.pattern and not values:
            s["pattern"] = self.pattern
        if self.type != "date" and not values:
            s["maxLength"] = self.max_length
        if self.depends_on:
            s["x-depends-on"] = list(self.depends_on)
        return s


@dataclass
class Dto:
    name: str
    fields: dict[str, Field]
    normalize: Callable[[dict], dict] | None = None
    notes: list[str] = dc_field(default_factory=list)

    def json_schema(self, conn=None, required: tuple[str, ...] = ()) -> dict:
        return {"type": "object", "properties": {k: f.json_schema(conn) for k, f in self.fields.items()},
                "required": list(required), "additionalProperties": False}

    def form_spec(self, conn=None) -> list[dict]:
        """Thứ tự trường + phụ thuộc cho form adapter (UI dùng chung, không viết lại theo từng module)."""
        return [{"name": k, "label": f.label, "kind": f.ui_kind, "depends_on": list(f.depends_on)} for k, f in self.fields.items()]


def _bad(field: str, reason: str, message: str) -> AppError:
    return AppError(INVALID_INPUT, message, 422, field=field, reason=reason)


def parse_iso(v: str):
    from .leave_gate import parse_iso_date
    return parse_iso_date(v)


def clean(dto: Dto, data: Any) -> dict:
    """Kiểm tra schema ở biên (DATA-01..07): kiểu, ngày ISO có thật, danh mục tĩnh, mẫu mã, độ dài, bí mật.
    Sai → 422 có `field` + `reason`; không để lỗi kiểu rơi xuống SQL thành 500."""
    if not isinstance(data, dict):
        raise _bad("data", "NOT_OBJECT", "Dữ liệu biểu mẫu phải là object")
    bad = set(data) - set(dto.fields)
    if bad:
        raise AppError(MISSING_FIELDS, f"Trường không thuộc biểu mẫu: {sorted(bad)}", 422, field=sorted(bad)[0], reason="UNKNOWN_FIELD")
    out: dict = {}
    for k, v in data.items():
        f = dto.fields[k]
        if v is not None and not isinstance(v, str):
            raise _bad(k, "NOT_STRING", f"Trường {k} phải là chuỗi")
        if isinstance(v, str):
            v = v.strip()
        if v is None or v == "":
            out[k] = None
            continue
        if f.upper:
            v = v.upper()
        if f.type == "date":
            d, err = parse_iso(v)
            if err:
                raise _bad(k, "INVALID_DATE", f"Trường {k} phải là ngày có thật dạng YYYY-MM-DD (nhận '{v[:20]}')")
            v = d.isoformat()
        elif f.enum is not None and v not in f.enum:
            raise _bad(k, "NOT_IN_ENUM", f"Giá trị '{v[:40]}' không thuộc danh mục {k}")
        elif f.pattern and not re.match(f.pattern, v):
            raise _bad(k, "INVALID_CODE", f"Mã {k} không hợp lệ")
        elif len(v) > f.max_length:
            raise _bad(k, "TOO_LONG", f"Trường {k} dài quá {f.max_length} ký tự")
        if SECRET_RE.search(v):
            raise _bad(k, "SECRET_DETECTED", f"Trường {k} có vẻ chứa bí mật (khóa/mật khẩu); không lưu vào hồ sơ")
        out[k] = v
    return dto.normalize(out) if dto.normalize else out


# ---------------- Danh mục động ----------------
def _personal_events(conn) -> dict[str, str]:
    from . import rulesets
    from .. import clock
    t = clock.today(conn)
    rs = rulesets.rule_set_for_period(conn, t, t)
    rule = rs.by_kind("personal_paid_entitlement") if rs else None
    return {k: v["label"] for k, v in ((rule or {}).get("body", {}).get("events") or {}).items()}


def _locations(conn) -> dict[str, str]:
    from .. import db
    return {r["id"]: r["name"] for r in db.all_(conn, "SELECT id, name FROM leave_locations WHERE active ORDER BY id")}


def _access_systems(conn) -> dict[str, str]:
    from .. import db
    return {r["id"]: r["name"] for r in db.all_(conn, "SELECT id, name FROM access_systems ORDER BY id")}


def _leave_type_dto() -> Dto:
    from .leave_gate import LEAVE_TYPES, SICK_EVIDENCE, SICK_TREATMENTS
    return Dto("leave", {
        "leave_type": Field("Loại nghỉ", enum=tuple(LEAVE_TYPES), enum_labels=dict(LEAVE_TYPES), upper=True, ui_kind="select",
                            description="Hình thức nghỉ. ANNUAL, PERSONAL_PAID, UNPAID và SICK (ốm, theo Luật BHXH 2024) có quy trình "
                                        "trên ứng dụng; loại khác server trả NEEDS_REVIEW."),
        "personal_event": Field("Trường hợp nghỉ việc riêng", dynamic_enum=_personal_events, pattern=r"^[A-Z][A-Z0-9_]{0,39}$", upper=True,
                                ui_kind="select", depends_on=("leave_type",), description="Chỉ khi leave_type = PERSONAL_PAID."),
        "start_date": Field("Từ ngày", type="date", ui_kind="date"),
        "end_date": Field("Đến ngày", type="date", ui_kind="date", depends_on=("start_date",)),
        "location_id": Field("Địa điểm", dynamic_enum=_locations, pattern=CODE_RE, ui_kind="select",
                             description="Mã địa điểm trong danh mục; không đoán khi người dùng chưa nêu."),
        "reason": Field("Lý do", ui_kind="textarea"),
        "handover_note": Field("Bàn giao công việc", ui_kind="textarea"),
        "dept_approver_id": Field("Lãnh đạo phòng duyệt", pattern=CODE_RE, ui_kind="select",
                                  description="Bỏ trống để dùng mặc định theo tuyến; nếu chọn phải thuộc danh sách người đủ thẩm quyền."),
        "company_approver_id": Field("Lãnh đạo công ty duyệt", pattern=CODE_RE, ui_kind="select",
                                     description="Bỏ trống để dùng mặc định theo tuyến; nếu chọn phải thuộc danh sách người đủ thẩm quyền."),
        "note": Field("Ghi chú", ui_kind="textarea"),
        "treatment_type": Field("Hình thức điều trị", enum=tuple(SICK_TREATMENTS), enum_labels=dict(SICK_TREATMENTS), upper=True,
                                ui_kind="select", depends_on=("leave_type",), description="Chỉ khi leave_type = SICK; không đoán khi người dùng chưa nêu."),
        "evidence_type": Field("Giấy tờ chứng minh", enum=tuple(SICK_EVIDENCE), enum_labels=dict(SICK_EVIDENCE), upper=True, ui_kind="select",
                               depends_on=("treatment_type",), description="Chỉ khi leave_type = SICK; loại giấy phải khớp hình thức điều trị (Điều 47 Luật BHXH)."),
        "evidence_no": Field("Số giấy tờ", max_length=100, ui_kind="text", description="Số/sê-ri giấy tờ; không đoán."),
    })


def _access_normalize(out: dict) -> dict:
    # Chuẩn hóa tất định: thu hồi chỉ cần quyền hiện tại; role_id được hiểu là from_role_id.
    if out.get("action") == "REVOKE" and out.get("role_id") and not out.get("from_role_id"):
        out["from_role_id"], out["role_id"] = out["role_id"], None
    return out


def _access_dto() -> Dto:
    from .access_gate import ACTIONS
    return Dto("access", {
        "action": Field("Thao tác", enum=tuple(ACTIONS), enum_labels=dict(ACTIONS), upper=True, ui_kind="segmented"),
        "beneficiary_id": Field("Người hưởng quyền", pattern=CODE_RE, ui_kind="select", description="Bỏ trống = chính người dùng."),
        "system_id": Field("Hệ thống", dynamic_enum=_access_systems, pattern=CODE_RE, ui_kind="select"),
        "from_role_id": Field("Quyền hiện tại", pattern=CODE_RE, ui_kind="select", depends_on=("system_id", "action")),
        "role_id": Field("Nhóm quyền", pattern=CODE_RE, ui_kind="select", depends_on=("system_id",),
                         description="Mã nhóm quyền thuộc đúng hệ thống (xem danh mục quyền)."),
        "valid_until": Field("Thời hạn đến", type="date", ui_kind="date"),
        "purpose": Field("Mục đích sử dụng", ui_kind="textarea"),
    }, normalize=_access_normalize)


_CACHE: dict[str, Dto] = {}


def get(name: str) -> Dto:
    if name not in _CACHE:
        _CACHE[name] = {"leave": _leave_type_dto, "access": _access_dto}[name]()
    return _CACHE[name]
