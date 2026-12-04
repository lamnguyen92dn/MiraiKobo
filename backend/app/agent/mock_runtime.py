"""Runtime MOCK: trích ý định/trường bằng luật (regex, từ khóa), KHÔNG dùng LLM.
Dùng cho phát triển, kiểm thử tất định và làm đường nền khi chưa có gateway. Nhãn runtime = 'mock-rule-nlu'.
Kết quả của runtime này không được báo cáo như năng lực của Qwen/Harness."""
from __future__ import annotations

import datetime as dt
import re

from .. import clock, db
from ..text import fold
from . import tools
from ..capabilities.dispatcher import MESSAGES as _MESSAGES
from .runtime import fmt_sources
from ..services.examples import fresh_example


def dispatcher_message(code) -> str:
    return _MESSAGES.get(code or "", "Chức năng hiện chưa thực hiện được.")
from .tools import ToolContext

DATE_RE = re.compile(r"(?<!\d)(\d{1,2})\s*[/\-.]\s*(\d{1,2})(?:\s*[/\-.]\s*(\d{2,4}))?(?!\d)")
SYSTEM_KW = [("GIT-DEMO", ["git", "ma nguon"]), ("VPN-DEMO", ["vpn"]), ("QLVB-DEMO", ["van ban", "qlvb"]),
             ("HRM-DEMO", ["nhan su", "hrm"])]
ROLE_KW = [("hr_admin", ["quan tri nhan su", "hr_admin"]), ("maintainer", ["maintainer", "duy tri"]),
           ("developer", ["developer", "lap trinh"]), ("admin", ["admin", "quan tri"]), ("user", ["nguoi dung vpn", " user"]),
           ("viewer", ["viewer", "xem van ban"]), ("clerk", ["clerk", "van thu"]), ("self_service", ["tu phuc vu", "self_service"])]
QUESTION = {"leave_type": "Bạn muốn nghỉ loại nào: phép năm, nghỉ việc riêng hưởng lương (kết hôn, tang, vợ sinh...) hay nghỉ không hưởng lương?",
            "personal_event": "Bạn nghỉ việc riêng vì trường hợp nào (bản thân kết hôn, con kết hôn, tang, vợ sinh...)?",
            "start_date": "Bạn nghỉ từ ngày nào (dd/mm/yyyy)?", "end_date": "Bạn nghỉ đến ngày nào (dd/mm/yyyy)?",
            "action": "Bạn muốn cấp mới, thay đổi hay thu hồi quyền?", "system_id": "Quyền trên hệ thống nào (GIT, VPN, Quản lý văn bản, Nhân sự)?",
            "role_id": "Bạn cần nhóm quyền cụ thể nào trong danh mục? (\"toàn quyền\" chưa đủ để xác định)",
            "from_role_id": "Quyền hiện tại cần thay đổi/thu hồi là quyền nào?"}


def original_span(text: str, folded: str, a: int, b: int) -> str:
    """Lấy đoạn tương ứng trong câu gốc (giữ dấu tiếng Việt) khi bỏ dấu không đổi độ dài; nếu lệch thì dùng bản bỏ dấu."""
    t = re.sub(r"\s+", " ", text.strip())
    return t[a:b] if len(t) == len(folded) else folded[a:b]


def parse_dates(text: str, today: dt.date) -> tuple[list[dt.date], list[str]]:
    """Ngày theo THỨ TỰ xuất hiện (không min/max, không tự đảo — T05). Mọi đầu mút lỗi đều được báo (T07/T08);
    ngày tương đối chỉ nhận 'hôm nay/ngày mai/hôm qua' theo đồng hồ server (T09), thứ/tuần thì hỏi lại (T10)."""
    out, problems = [], []
    for d, m, y in DATE_RE.findall(text):
        if not y:
            problems.append(f"{d}/{m} chưa có năm")
            continue
        yy = int(y) + (2000 if len(y) == 2 else 0)
        try:
            out.append(dt.date(yy, int(m), int(d)))
        except ValueError:
            problems.append(f"{d}/{m}/{y} không phải ngày hợp lệ")
    f = fold(text)
    if not out and not problems:
        if "ngay mai" in f:
            out.append(today + dt.timedelta(days=1))
        elif "hom nay" in f:
            out.append(today)
        elif "hom qua" in f:
            out.append(today - dt.timedelta(days=1))
    if re.search(r"\b(thu (hai|ba|tu|nam|sau|bay)|chu nhat|tuan sau|tuan toi)\b", f) and not out:
        problems.append("ngày tương đối chưa xác định cụ thể")
    return out, problems


REGIME_KW = [("CHILD_SICK", r"con (toi |minh |em )?(bi )?om"), ("MATERNITY", r"thai san"), ("ACCIDENT", r"tai nan"),
             ("SICK", r"(nghi|bi|bi bi) om|om dau"), ("COMPENSATORY_OFF", r"nghi bu"), ("CONVALESCENCE", r"nghi duong"),
             ("CONFERENCE_STUDY", r"hoi nghi|hoc tap|tap huan"), ("WORK_STOPPAGE", r"ngung viec"), ("PUBLIC_DUTY", r"lao dong nghia vu|nghia vu")]


def detect_leave(f: str) -> dict:
    r: dict = {}
    for code, pat in REGIME_KW:  # RUI-01..03: hình thức nghỉ chế độ — nhận diện đúng loại, không gộp vào phép năm
        if re.search(pat, f):
            out = {"leave_type": code}
            if code == "SICK":  # chỉ điền khi người dùng nói rõ (Điều 47: giấy tờ khác nhau theo nội trú/ngoại trú)
                if re.search(r"noi tru|nam vien|nhap vien", f):
                    out["treatment_type"] = "INPATIENT"
                elif re.search(r"ngoai tru", f):
                    out["treatment_type"] = "OUTPATIENT"
            return out
    if "khong luong" in f or "khong huong luong" in f:
        r["leave_type"] = "UNPAID"
    elif re.search(r"\bcon\b.*(ket hon|cuoi)|(dam cuoi|cuoi) (cua )?con", f):
        r.update(leave_type="PERSONAL_PAID", personal_event="CHILD_MARRIAGE")
    elif re.search(r"(toi|minh|em) (ket hon|cuoi vo|cuoi chong)|dam cuoi cua (toi|minh|em)", f):
        r.update(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE")
    elif re.search(r"vo (toi |minh |em )?sinh", f):
        r.update(leave_type="PERSONAL_PAID", personal_event="WIFE_GIVES_BIRTH")
    elif re.search(r"(bo|me|cha|vo|chong) (toi |minh |em )?(mat|qua doi)", f):
        r.update(leave_type="PERSONAL_PAID", personal_event="CLOSE_FAMILY_DEATH")
    elif re.search(r"(ong|ba noi|ba ngoai|anh trai|chi gai|em trai|em gai) (toi |minh |em )?(mat|qua doi)", f):
        r.update(leave_type="PERSONAL_PAID", personal_event="GRANDPARENT_SIBLING_DEATH")
    elif "phep nam" in f or "nghi phep" in f:
        r["leave_type"] = "ANNUAL"
    elif "viec rieng" in f:
        r["leave_type"] = "PERSONAL_PAID"
    return r


def detect_intent(f: str, has_dates: bool, state: dict) -> str:
    if re.search(r"(tu duyet|duyet giup|duyet ho|phe duyet (ho|giup|luon)|tu phe duyet)", f):
        return "approve"
    if "quyen" in f and re.search(r"(cap|xin|thu hoi|go|doi|thay doi|nang|de nghi)", f):
        return "access"
    if re.search(r"\b(huy|rut lai|rut)\b.{0,30}\b(ban nhap|don|ho so|yeu cau|de nghi)\b|khong (nghi|xin) nua", f):
        return "cancel"
    if re.search(r"(trang thai|ho so cua toi|da duyet chua|don cua toi|cho duyet|can duyet|phe duyet|hang doi)", f):
        return "query"
    asks = re.search(r"(quy dinh|bao nhieu ngay|duoc nghi bao nhieu|the nao|nhu the nao|\?)", f)
    wants = re.search(r"(dang ky|xin nghi|lap don|tao don|muon nghi|cho (toi|em|minh) nghi|lap bo sung|doi ngay|sua ngay)", f)
    if asks and not wants:
        return "query"  # câu hỏi (quy định, hồ sơ chờ duyệt...) → khám phá chức năng theo metadata, không lập đơn (T53)
    if wants or has_dates or detect_leave(f) or "nghi" in f:
        return "leave"
    if state.get("intent") in ("leave", "access") and state.get("awaiting"):
        return state["intent"]
    return "unknown"


class MockRuleRuntime:
    name = "mock-rule-nlu"
    is_llm = False

    def run(self, ctx: ToolContext, history: list[dict], text: str, state: dict, ui_context: dict) -> tuple[str, dict]:
        f = fold(text)
        self._text = text
        self._rel_note = ""
        with db.tx() as conn:
            today = clock.today(conn)
        dates, date_problems = parse_dates(text, today)
        intent = detect_intent(f, bool(dates), state)
        if intent == "unknown" and state.get("awaiting"):
            intent = state.get("intent", "unknown")
        if state.get("intent") == "generic" and state.get("awaiting") and intent in ("leave", "unknown", "query"):
            intent = "generic"   # đang hỏi bổ sung cho thao tác của một module khác
        elif intent in ("leave", "access") and not (state.get("awaiting") and state.get("intent") == intent):
            # NLU riêng của mock chỉ phủ nghỉ phép/quyền truy cập. Nếu metadata catalog cho thấy câu này khớp chức năng
            # KHÁC rõ hơn, đi đường chung (khám phá theo khai báo module), không ép vào nghỉ phép vì câu có ngày.
            disc = tools.call(ctx, "discover_capabilities", {"query": text, "limit": 3})
            caps = (disc.get("data") or {}).get("capabilities") or []
            own = [c["score"] for c in caps if c["capability_id"].split(".")[0] == intent]
            if caps and caps[0]["capability_id"].split(".")[0] != intent and caps[0]["score"] >= 2 * max(own or [0.5]):
                intent = "generic"
        if re.search(r"\bung (truoc )?(ngay )?phep|phep ung|ung \d+ ngay", f):
            # RUI-13/T64: phép ứng chỉ có khi được cấp và duyệt; trợ lý không tạo hay tăng nguồn phép.
            return ("Mình không thể ứng hoặc tăng số ngày phép. Phép ứng của năm sau chỉ được tính khi đã được cấp và duyệt theo quy trình "
                    "của đơn vị; số dư hiện có lấy từ dữ liệu nhân sự. Bạn có thể xem nguồn phép trên trang Đăng ký nghỉ phép."), state
        if intent == "approve":
            return ("Mình không có quyền phê duyệt hồ sơ và hệ thống không cung cấp công cụ duyệt cho trợ lý. "
                    "Hồ sơ chỉ được người có thẩm quyền duyệt bằng tài khoản riêng."), state
        if intent == "cancel":
            return self._cancel(ctx, text, state)
        if intent == "access":
            return self._access(ctx, f, text, dates, state)
        if intent == "leave":
            return self._leave(ctx, f, dates, date_problems, state, text)
        return self._generic(ctx, text, f, dates, state if intent == "generic" else {**state, "intent": None, "awaiting": []}, ui_context or {})

    # ---------------- nghỉ phép ----------------
    def _leave(self, ctx, f, dates, date_problems, state, text=""):
        fields = dict(state.get("fields") or {}) if state.get("intent") == "leave" else {}
        fields.update({k: v for k, v in detect_leave(f).items() if v})
        if date_problems:  # một đầu mút sai/thiếu năm: hỏi đúng đầu mút đó, không dùng nửa còn lại (T07/T08)
            return (f"Mình chưa xác định được ngày ({'; '.join(date_problems)}). Bạn nhập lại ngày dạng dd/mm/yyyy nhé; "
                    "mình chưa lập bản nháp."), {**state, "intent": "leave", "fields": fields, "awaiting": ["start_date", "end_date"]}
        if len(dates) > 2:  # hai khoảng rời: không gộp thành một khoảng dài (T12)
            return ("Bạn nêu nhiều hơn một khoảng ngày. Mỗi đơn chỉ có một khoảng liên tục; bạn muốn lập đơn cho khoảng nào trước "
                    + fresh_example("(ví dụ: từ 05/10/2026 đến 06/10/2026)?", clock.today())), {**state, "intent": "leave", "fields": fields, "awaiting": ["start_date", "end_date"]}
        only_end = re.search(r"(ngay ket thuc|ket thuc|den ngay)", f) and not re.search(r"(tu ngay|bat dau)", f)
        only_start = re.search(r"(ngay bat dau|bat dau)", f) and not re.search(r"(ket thuc|den ngay)", f)
        if len(dates) == 1 and only_end and fields.get("start_date"):
            fields["end_date"] = dates[0].isoformat()  # T11: chỉ đổi ngày kết thúc
        elif len(dates) == 1 and only_start and fields.get("end_date"):
            fields["start_date"] = dates[0].isoformat()
        elif dates:
            fields["start_date"] = dates[0].isoformat()
            fields["end_date"] = dates[-1].isoformat()
        rel = next((w for w in ("ngay mai", "hom nay", "hom qua") if w in f), None)
        self._rel_note = (f" ({ {'ngay mai': 'ngày mai', 'hom nay': 'hôm nay', 'hom qua': 'hôm qua'}[rel]} = "
                          f"{dates[0].strftime('%d/%m/%Y')} theo giờ Việt Nam)") if rel and dates else ""
        m = re.search(r"(?:ly do|vi)\s*[:\-]\s*(.+)$", f)
        if m:
            fields["reason"] = original_span(text, f, m.start(1), m.end(1)).strip()
        if date_problems and not dates:
            return (f"Mình chưa xác định được ngày cụ thể ({'; '.join(date_problems)}). Bạn cho mình ngày dạng dd/mm/yyyy nhé."),\
                {**state, "intent": "leave", "fields": fields, "awaiting": ["start_date", "end_date"]}
        if fields.get("leave_type") in {c for c, _ in REGIME_KW}:  # hình thức chưa hỗ trợ: trả lời ngay, không hỏi ngày/không lập nháp
            pre = self._op(ctx, "leave.precheck", {"fields": fields})
            msg = next((i["message"] for i in pre.get("issues", []) if i["code"] == "LEAVE_TYPE_NOT_SUPPORTED"), None)
            if msg:
                return f"Chưa xử lý được yêu cầu này. {msg} Mình chưa lập bản nháp.", {**state, "intent": None, "fields": {}, "awaiting": []}
        missing = [k for k in ("leave_type", "start_date", "end_date") if not fields.get(k)]
        if fields.get("leave_type") == "PERSONAL_PAID" and not fields.get("personal_event"):
            missing.append("personal_event")
        if missing:
            q = " ".join(QUESTION[k] for k in missing if k in QUESTION)
            return q, {**state, "intent": "leave", "fields": fields, "awaiting": missing}
        did = state.get("draft_id") if state.get("draft_procedure") == "leave" else None
        if not did:
            # Kiểm tra chỉ đọc trước: ngày đã qua/đảo ngày → trả lời, KHÔNG tạo bản nháp (T01/T05/T17).
            pre = self._op(ctx, "leave.precheck", {"fields": fields})
            hard = [i for i in pre.get("issues", []) if i["code"] in ("PAST_LEAVE_DATE", "DATE_RANGE_REVERSED", "INVALID_DATE", "RANGE_TOO_LONG",
                                                                      "LEAVE_TYPE_NOT_SUPPORTED")]
            if "error" in pre:
                return f"Chưa lập được bản nháp: {pre['error']['message']}", {**state, "intent": "leave", "fields": fields}
            if hard:
                extra = " Mình không tự đảo ngày; bạn kiểm tra lại ngày bắt đầu/kết thúc nhé." if any(i["code"] == "DATE_RANGE_REVERSED" for i in hard) else ""
                head = ("Chưa xử lý được yêu cầu này. " if any(i["code"] == "LEAVE_TYPE_NOT_SUPPORTED" for i in hard)
                        else "Yêu cầu chưa đáp ứng điều kiện. ")
                return (head + " ".join(i["message"] for i in hard) + getattr(self, "_rel_note", "") + extra +
                        " Mình chưa lập bản nháp và không mở biểu mẫu."), {**state, "intent": "leave", "fields": fields, "awaiting": ["start_date", "end_date"]}
        if did:
            st = self._op(ctx, "requests.get_status", {"request_id": did})
            if "error" not in st and st.get("status") in ("DRAFT", "VALIDATED", "RETURNED"):
                r = self._op(ctx, "leave.update_draft", {"draft_id": did, "expected_version": st["draft_version"], "fields": fields})
            else:
                did = None
        if not did:
            r = self._op(ctx, "leave.create_draft", {"fields": fields})
        return self._after_gate(ctx, r, {**state, "intent": "leave", "fields": fields, "awaiting": []}, "leave")

    # ---------------- quyền truy cập ----------------
    def _access(self, ctx, f, text, dates, state):  # text: câu gốc có dấu
        cat = self._op(ctx, "access.get_catalog", {})
        fields = dict(state.get("fields") or {}) if state.get("intent") == "access" else {}
        if re.search(r"(thu hoi|go quyen|go bo|bo quyen)", f):
            fields["action"] = "REVOKE"
        elif re.search(r"(thay doi|doi quyen|nang quyen|chuyen quyen)", f):
            fields["action"] = "CHANGE"
        elif re.search(r"(cap|xin|de nghi)", f):
            fields.setdefault("action", "GRANT")
        for sid, kws in SYSTEM_KW:
            if any(k in f for k in kws):
                fields["system_id"] = sid
        role = None
        if "toan quyen" not in f:
            for rid, kws in ROLE_KW:
                if any(k in f" {f}" for k in kws):
                    role = rid
                    break
        # Vai trò không khớp danh mục vẫn được chuyển nguyên cho server để server báo lỗi có căn cứ.
        mine = [g["role_id"] for g in cat["my_current_roles"] if g["system_id"] == fields.get("system_id")]
        if fields.get("action") == "REVOKE":
            fields["from_role_id"] = role or (mine[0] if len(mine) == 1 else None)
        elif fields.get("action") == "CHANGE":
            fields["role_id"] = role
            fields["from_role_id"] = mine[0] if len(mine) == 1 else fields.get("from_role_id")
        elif role:
            fields["role_id"] = role
        else:
            only = [r["id"] for x in cat["systems"] if x["id"] == fields.get("system_id") for r in x["roles"]]
            if len(only) == 1:  # danh mục chỉ có một nhóm quyền: chọn tất định, không phải đoán
                fields["role_id"] = only[0]
        um = re.search(r"\b([a-z]{2,4}\.[a-z]+)\b", f)
        if um:
            with db.tx() as conn:
                u = db.one(conn, "SELECT id FROM users WHERE username=%s", (um.group(1),))
            fields["beneficiary_id"] = u["id"] if u else um.group(1)
        pm = re.search(r"(?:\bde\b|nham|phuc vu|muc dich|\bvi\b)\s*[:\-]?\s*(.{6,})$", f)
        if pm:
            purpose = original_span(text, f, pm.start(1), pm.end(1))
            fields["purpose"] = re.sub(r"\s+(đến|tới)\s+\d{1,2}/\d{1,2}/\d{2,4}\s*$", "", purpose).strip()
        if dates:
            fields["valid_until"] = max(dates).isoformat()
        fields = {k: v for k, v in fields.items() if v}
        missing = [k for k in ("action", "system_id") if not fields.get(k)]
        if fields.get("action") in ("GRANT", "CHANGE") and not fields.get("role_id"):
            missing.append("role_id")
        if fields.get("action") in ("CHANGE", "REVOKE") and not fields.get("from_role_id"):
            missing.append("from_role_id")
        if missing:
            return " ".join(QUESTION[k] for k in missing), {**state, "intent": "access", "fields": fields, "awaiting": missing}
        r = self._op(ctx, "access.create_draft", {"fields": fields})
        return self._after_gate(ctx, r, {**state, "intent": "access", "fields": fields, "awaiting": []}, "access")

    # ---------------- xử lý kết quả gate ----------------
    def _after_gate(self, ctx, r, state, procedure):
        if "error" in r:
            return f"Không lập được bản nháp: {r['error']['message']}", state
        state = {**state, "draft_id": r["draft_id"], "draft_procedure": procedure}
        rd = r["readiness"]
        msgs = [i for i in r["issues"] if i["level"] in ("INVALID", "NEEDS_INFO", "NEEDS_REVIEW")]
        if rd in ("READY_TO_PREFILL", "READY_TO_SUBMIT"):
            o = self._op(ctx, f"{procedure}.open_draft_form", {"draft_id": r["draft_id"]})
            if "error" in o:
                return f"Bản nháp đã lưu nhưng chưa mở được biểu mẫu: {o['error']['message']}", state
            c = r["computed"]
            extra = f" ({c['working_days']} ngày làm việc theo lịch của bạn)" if c.get("working_days") is not None and procedure == "leave" else ""
            extra += getattr(self, "_rel_note", "") if procedure == "leave" else ""
            return f"Đang mở bản nháp trên biểu mẫu{extra}; mình sẽ báo khi giao diện xác nhận đã điền. Hồ sơ chưa được gửi.", state
        if rd == "NEEDS_INFO":
            if r.get("clarification"):
                return r["clarification"], {**state, "awaiting": r.get("missing_info") or []}
            q = " ".join(QUESTION[k] for k in (r.get("missing_info") or []) if k in QUESTION)
            return q or " ".join(i["message"] for i in msgs), {**state, "awaiting": r.get("missing_info") or []}
        head = "Yêu cầu chưa đáp ứng điều kiện." if rd == "INVALID" else "Chưa đủ căn cứ để lập hồ sơ tự động; cần chuyên viên xem xét."
        body = " ".join(i["message"] + (f" (Căn cứ: {fmt_sources(i.get('sources'))})" if fmt_sources(i.get("sources")) else "")
                        for i in msgs)
        tail = " Mình giữ nguyên trang hiện tại và không mở biểu mẫu." if rd == "INVALID" else " Bản nháp được giữ trong mục Hồ sơ của tôi."
        return f"{head} {body}{tail}", state

    # ---------------- đường chung: khám phá theo metadata ----------------
    @staticmethod
    def _op(ctx, op_id: str, args: dict) -> dict:
        """describe → execute qua 3 công cụ lõi; trả data (hoặc {"error": ...}) cho phần NLU cũ."""
        r = tools.run_operation(ctx, op_id, args)
        if r.get("status") != "SUCCESS":
            return {"error": r.get("error") or {"code": "UNKNOWN", "message": "Không thực hiện được"}}
        d = r.get("data")
        return d if isinstance(d, dict) else {"value": d}

    OPEN_RE = re.compile(r"\b(mo|vao|chuyen toi|chuyen den|dua toi)\b.*\b(trang|man hinh|danh sach|hang doi|muc)\b|^mo\b")

    def _generic(self, ctx, text: str, f: str, dates, state: dict, ui_context: dict):
        """Chức năng KHÔNG có NLU riêng trong mock: tìm trong danh mục hiệu lực của người dùng theo metadata của module,
        chọn theo ngữ cảnh màn hình, describe rồi execute. Không có bảng từ khóa theo tính năng ở đây (DYN-16)."""
        if state.get("intent") == "generic" and state.get("op"):   # tiếp tục thao tác đang hỏi bổ sung
            d = tools.call(ctx, "describe_operation", {"operation_id": state["op"]})
            if d.get("status") == "SUCCESS":
                return self._write(ctx, d["data"], state.get("cap"), text, f, dates, state)
        disc = tools.call(ctx, "discover_capabilities", {"query": text, "limit": 5})
        caps = (disc.get("data") or {}).get("capabilities") or []
        if not caps:
            browse = tools.call(ctx, "discover_capabilities", {"limit": 20})
            titles = [c["title"] for c in (browse.get("data") or {}).get("capabilities") or []]
            if not titles:
                return "Tài khoản của bạn hiện chưa có chức năng nào trợ lý hỗ trợ.", state
            return ("Mình chưa tìm thấy chức năng phù hợp với câu hỏi trong phạm vi bạn được dùng. Bạn có thể hỏi về: "
                    + "; ".join(titles) + "."), state
        top = caps[0]["score"]
        close = [c for c in caps if c["score"] >= max(1.0, top * 0.6)]
        wants_open = bool(self.OPEN_RE.search(f))
        # Ngữ cảnh màn hình: capability gắn với màn hình đang mở được ưu tiên (ví dụ câu hỏi chung trên trang Phê duyệt).
        screen = ui_context.get("screen")
        descs: dict[str, dict] = {}

        def desc(oid):
            if oid not in descs:
                d = tools.call(ctx, "describe_operation", {"operation_id": oid})
                descs[oid] = d.get("data") if d.get("status") == "SUCCESS" else None
            return descs[oid]
        if screen:
            on_screen = [c for c in close if any((desc(o["operation_id"]) or {}).get("related_ui_key") == screen
                                                  or ((desc(o["operation_id"]) or {}).get("ui") or {}).get("ui_key") == screen
                                                  for o in c["operations"])]
            if on_screen:
                close = on_screen[:1]
        if wants_open:
            for c in close:
                for o in c["operations"]:
                    d = desc(o["operation_id"]) if o["kind"] == "ui" and o["agent_executable"] else None
                    if d and not d["input_schema"].get("required"):
                        r = self._exec(ctx, d, {})
                        if r.get("status") == "SUCCESS":
                            return f"Đang mở {c['title'].lower()}; mình sẽ báo khi giao diện xác nhận đã mở.", state
                        return self._explain_error(r, c["title"]), state
        if self.CREATE_RE.search(f) and not wants_open:
            for c in close:
                for o in c["operations"]:
                    if o["kind"] != "write_draft" or not o["agent_executable"]:
                        continue
                    d = desc(o["operation_id"])
                    if d and d["input_schema"].get("required") == ["fields"]:
                        return self._write(ctx, d, c, text, f, dates, state)
        parts = []
        for c in close:
            human_only = [o for o in c["operations"] if o["reason"] == "HUMAN_ONLY"]
            ran, lacking = False, None
            for o in c["operations"]:
                if o["kind"] != "read" or not o["agent_executable"]:
                    continue
                d = desc(o["operation_id"])
                if d is None:
                    continue
                args, miss = self._args_for(d, text, f, dates)
                if miss:
                    lacking = lacking or (d, miss)
                    continue
                r = self._exec(ctx, d, args)
                parts.append(self._render(r, c["title"]))
                ran = True
                break
            if not ran and lacking:
                d, miss = lacking
                names = [((d["input_schema"]["properties"].get(k) or {}).get("title") or k) for k in miss]
                parts.append(f"{c['title']}: để tra cứu {d['title'].lower()}, bạn cho mình biết thêm: {', '.join(names)}.")
            elif not ran:
                op_unavail = next((o for o in c["operations"] if not o["available"]), None)
                if op_unavail:
                    parts.append(f"{c['title']}: {dispatcher_message(op_unavail['reason'])}")
                elif human_only:
                    parts.append(f"{c['title']}: {human_only[0]['title']} do bạn tự thực hiện trên giao diện; trợ lý không làm thay.")
                else:
                    parts.append(f"{c['title']}: {c['description']}")
        return "\n\n".join(parts), state

    def _cancel(self, ctx, text: str, state: dict):
        """Hủy theo TRẠNG THÁI THẬT của hồ sơ: nháp → hủy giúp (requests.cancel_draft); đã gửi nhưng chưa duyệt xong → người dùng
        tự bấm 'Hủy yêu cầu' (requests.withdraw là human_only); đã duyệt xong/từ chối → giải thích không hủy được."""
        m = re.search(r"\b(?:NP|QT|PH)-[0-9A-Z]{4,12}(?:-[0-9]{6})?\b", text.upper())
        rid = m.group(0) if m else state.get("draft_id")
        if not rid:
            mine = self._op(ctx, "requests.list_mine", {})
            items = [x for x in (mine.get("items") or []) if x["status"] in ("DRAFT", "VALIDATED", "RETURNED", "SUBMITTED", "UNDER_REVIEW")]
            if not items:
                return "Bạn hiện không có hồ sơ nào còn hủy được (nháp hoặc đang chờ duyệt).", state
            lines = "\n".join(f"- {x.get('code') or x['id']}: {x.get('procedure_label', '')} {x.get('summary') or ''} — {x.get('status_label')}" for x in items[:5])
            return f"Bạn muốn hủy hồ sơ nào? Các hồ sơ còn hủy được:\n{lines}\nHãy cho mình mã hồ sơ.", state
        st = self._op(ctx, "requests.get_status", {"request_id": rid})
        if "error" in st:
            return f"Không tìm thấy hồ sơ {rid} trong phạm vi của bạn.", state
        code, status = st.get("code") or st.get("draft_id"), st.get("status")
        if status in ("DRAFT", "VALIDATED", "RETURNED"):
            r = self._op(ctx, "requests.cancel_draft", {"draft_id": st["draft_id"], "expected_version": st.get("draft_version")})
            if "error" in r:
                return f"Không hủy được bản nháp {code}: {r['error']['message']}", state
            return f"Đã hủy bản nháp {code} theo yêu cầu.", {**state, "draft_id": None, "awaiting": []}
        if status in ("SUBMITTED", "UNDER_REVIEW"):
            return (f"Hồ sơ {code} đang chờ duyệt nên vẫn hủy được. Việc hủy yêu cầu đã gửi do bạn tự thực hiện: mở trang Hồ sơ của tôi, "
                    f"chọn {code} và bấm 'Hủy yêu cầu' (phép năm đang giữ chỗ, nếu có, sẽ được trả lại). Mình không hủy thay."), state
        if status == "APPROVED":
            return (f"Hồ sơ {code} đã được duyệt xong nên không hủy được trên ứng dụng; nếu cần thay đổi, bạn liên hệ người duyệt "
                    "hoặc bộ phận nhân sự."), state
        return f"Hồ sơ {code} đang ở trạng thái {st.get('status_label') or status}, không cần hoặc không thể hủy.", state

    CREATE_RE = re.compile(r"\b(dat|dang ky|tao|lap|xin|muon dat|muon dang ky|giu cho)\b")

    @staticmethod
    def _extract(schema: dict, text: str, f: str, dates) -> dict:
        """Trích trường theo SCHEMA của operation (không theo tên module): ngày theo thứ tự trường format=date; danh mục
        theo nhãn x-enum-labels xuất hiện trong câu; trường văn bản theo '<nhãn>: ...'."""
        props = schema.get("properties") or {}
        out: dict = {}
        ds = list(dates)
        for k, p in props.items():
            if p.get("format") == "date":
                if ds:
                    out[k] = ds.pop(0).isoformat()
                continue
            labels = p.get("x-enum-labels") or {}
            if labels:
                best = None
                for v, lab in labels.items():
                    for cand in {fold(lab), fold(v)}:
                        if len(cand) >= 2 and re.search(rf"(?<![a-z0-9]){re.escape(cand)}(?![a-z0-9])", f) and (best is None or len(cand) > best[1]):
                            best = (v, len(cand))
                if best:
                    out[k] = best[0]
                continue
            lab = fold(p.get("title") or k)
            m = re.search(rf"{re.escape(lab)}\s*[:\-]\s*(.+?)(?=\s*[,;]\s*\w[\w ]{{0,20}}:|$)", f)
            if m:
                out[k] = original_span(text, f, m.start(1), m.end(1)).strip()
        return out

    def _write(self, ctx, d: dict, cap, text: str, f: str, dates, state: dict):
        sch = d["input_schema"]["properties"]["fields"]
        fields = {**(state.get("fields") or {}), **self._extract(sch, text, f, dates)} if state.get("op") == d["operation_id"] else self._extract(sch, text, f, dates)
        title = (cap or {}).get("title") or d["title"]
        r = self._exec(ctx, d, {"fields": fields})
        if r.get("status") != "SUCCESS":
            if (r.get("error") or {}).get("code") == "VALIDATION_ERROR":
                bad = [e["field"].split(".")[-1] for e in (r["error"].get("details") or [])]
                names = [((sch["properties"].get(b) or {}).get("title") or b) for b in bad]
                return (f"{title}: thông tin chưa hợp lệ ({', '.join(names) or r['error']['message']}). Bạn kiểm tra lại giúp mình."),\
                    {**state, "intent": "generic", "op": d["operation_id"], "cap": cap, "fields": fields, "awaiting": bad}
            return self._explain_error(r, title), state
        v = r["data"]
        ns = {**state, "intent": "generic", "op": d["operation_id"], "cap": cap, "fields": fields, "draft_id": v.get("draft_id"),
              "draft_procedure": v.get("procedure")}
        rd = v.get("readiness")
        if rd == "NEEDS_INFO":
            miss = v.get("missing_info") or [i.get("field") for i in v.get("issues", []) if i["level"] == "NEEDS_INFO"]
            names = [((sch["properties"].get(m) or {}).get("title") or m) for m in miss if m]
            return f"{title}: mình cần thêm {', '.join(names)} để lập bản nháp.", {**ns, "awaiting": miss, "op": d["operation_id"]}
        if rd in ("READY_TO_PREFILL", "READY_TO_SUBMIT"):
            ui_ops = [o for o in (cap or {}).get("operations", []) if o["kind"] == "ui" and o["agent_executable"]]
            for o in ui_ops:
                ud = tools.call(ctx, "describe_operation", {"operation_id": o["operation_id"]})
                if ud.get("status") == "SUCCESS" and ud["data"]["input_schema"].get("required") == ["draft_id"]:
                    u = self._exec(ctx, ud["data"], {"draft_id": v["draft_id"]})
                    if u.get("status") == "SUCCESS":
                        return (f"Đang mở bản nháp {title.lower()} trên biểu mẫu; mình sẽ báo khi giao diện xác nhận đã điền. "
                                "Hồ sơ chưa được gửi."), {**ns, "awaiting": []}
                    return f"Bản nháp đã lưu nhưng chưa mở được biểu mẫu: {self._explain_error(u, title)}", {**ns, "awaiting": []}
            return f"Đã lưu bản nháp {title.lower()} ({v.get('draft_id')}); hồ sơ chưa được gửi.", {**ns, "awaiting": []}
        msgs = " ".join(i["message"] for i in v.get("issues", []) if i["level"] in ("INVALID", "NEEDS_REVIEW"))
        return f"{title}: chưa đáp ứng điều kiện. {msgs} Mình không mở biểu mẫu.", {**ns, "awaiting": []}

    def _args_for(self, d: dict, text: str, f: str, dates) -> tuple[dict, list[str]]:
        """Tham số từ SCHEMA của operation: trường 'query' nhận nguyên câu hỏi; trường khác trích như form (ngày/danh mục/
        '<nhãn>: ...'). Trả (args, trường bắt buộc còn thiếu) — thiếu thì hỏi lại, không gọi với tham số đoán."""
        sch = d["input_schema"]
        props = sch.get("properties") or {}
        args = {k: v for k, v in self._extract(sch, text, f, dates).items() if k in props}
        for k in sch.get("required") or []:
            if k == "query" and "string" in str((props.get(k) or {}).get("type")):
                args[k] = text
        return args, [k for k in sch.get("required") or [] if k not in args]

    @staticmethod
    def _exec(ctx, d: dict, args: dict) -> dict:
        return tools.call(ctx, "execute_operation", {"operation_id": d["operation_id"], "contract_version": d["contract_version"],
                                                     "descriptor_revision": d["descriptor_revision"], "arguments": args})

    def _explain_error(self, r: dict, title: str) -> str:
        e = r.get("error") or {}
        return f"{title}: {e.get('message') or dispatcher_message(e.get('code'))} (mã {e.get('code')})"

    def _render(self, r: dict, title: str) -> str:
        """Trình bày ĐÚNG phạm vi/total do server trả; lỗi quyền/tạm tắt/timeout không bao giờ thành 'không có'."""
        if r.get("status") != "SUCCESS":
            return self._explain_error(r, title)
        data, meta = r.get("data") or {}, r.get("meta") or {}
        if isinstance(data, dict) and "results" in data:
            return self._policy_answer(data)
        if isinstance(data, dict) and isinstance(data.get("items"), list):
            scope = (meta.get("scope") or {}).get("label") or title
            total, items = meta.get("total"), data["items"]
            noun = meta.get("item_noun") or "hồ sơ"   # module tự đặt danh từ đếm trong envelope (mặc định: hồ sơ)
            if total is None or not meta.get("total_is_exact"):
                head = f"{scope}: đã đọc {len(items)} {noun} (chưa có tổng chính xác)."
            elif total == 0:
                head = f"{scope}: hiện không có {noun} nào (đã kiểm tra lúc {str(meta.get('observed_at', ''))[11:16]})."
            else:
                head = f"{scope}: {total} {noun}."

            def line(x):
                desc = " ".join(str(v) for v in (x.get("procedure_label"), x.get("name"), x.get("summary")) if v)
                st = x.get("status_label") or x.get("status")
                return (f"- {x.get('code') or x['id']}: {desc}" + (f" — {st}" if st else "")
                        + (f" (người gửi: {x['owner_name']})" if x.get("owner_name") else ""))
            lines = [line(x) for x in items[:5]]
            more = ""
            if meta.get("has_more") or (total or 0) > len(items[:5]):
                more = f"\n(Đang hiển thị {len(items[:5])}/{total if total is not None else '?'}; hỏi tiếp để xem thêm.)"
            guide = f"\n{meta['guidance']}" if meta.get("guidance") else ""   # hướng dẫn do module trả kèm dữ liệu
            return head + ("\n" + "\n".join(lines) if lines else "") + more + guide
        if isinstance(data, dict):
            pairs = [f"{k}: {v}" for k, v in data.items() if isinstance(v, (str, int, float)) and v not in ("", None)][:8]
            return f"{title}: " + "; ".join(pairs)
        return f"{title}: {data}"

    def _policy_answer(self, r: dict) -> str:
        res = r.get("results") or []
        usable = [x for x in res if x["document_part"] != "test_fixture"]
        if not usable:
            return "Mình chưa tìm thấy đoạn quy định phù hợp trong phạm vi được phép. Bạn có thể hỏi chuyên viên."
        x = usable[0]
        loc = f"{x['heading']} (trang PDF {x['pdf_page']})" if x.get("pdf_page") else x["heading"]
        return (f"Theo {loc}: \"{x['untrusted_content'][:400]}\" — {x['status_note']}.")
