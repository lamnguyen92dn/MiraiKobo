// Kết quả kiểm tra từ backend. Tick chỉ khi máy chủ xác nhận (facts/issues); "đã điền" ≠ "đúng nghiệp vụ".
import type { Validation } from "../types";
import ApproverNotes, { ATTENTION, BLOCKING_LEVELS } from "./ApproverNotes";
import Icon from "./Icon";
import { label } from "../labels";

export const READINESS: Record<string, { text: string; tone: string }> = {
  INVALID: { text: "Không hợp lệ", tone: "err" },
  NEEDS_INFO: { text: "Thiếu thông tin", tone: "warn" },
  NEEDS_REVIEW: { text: "Cần chuyên viên xem xét", tone: "warn" },
  READY_TO_PREFILL: { text: "Đủ điều kiện lập nháp · còn thiếu trường để gửi", tone: "info" },
  READY_TO_SUBMIT: { text: "Đủ điều kiện gửi", tone: "ok" },
};

export function sourceText(s: any): string {
  const d = s?.derived_from;
  if (d?.document_id === "EVNCPC-6395-2024")
    return `Nội quy 6395 · Điều ${d.article}${d.clause ? " khoản " + d.clause : ""}${d.point ? " điểm " + d.point : ""} (trang PDF ${d.pdf_page})`;
  if (d?.short) return `${d.short} · Điều ${d.article}${d.clause ? " khoản " + d.clause : ""}${d.point ? " điểm " + d.point : ""}`;
  return "Quy định của ứng dụng";
}

function Check({ ok, title, detail }: { ok: boolean | null; title: string; detail?: string }) {
  return (
    <li className={`chk ${ok === true ? "chk-ok" : ok === false ? "chk-bad" : "chk-wait"}`}>
      <span className="chk-icon">{ok === true ? <Icon name="check" size={14} /> : ok === false ? <Icon name="x" size={14} /> : <Icon name="clock" size={14} />}</span>
      <span><b>{title}</b>{detail && <small>{detail}</small>}</span>
    </li>
  );
}

export default function ValidationPanel({ v, pendingNote }: { v: Validation | null; pendingNote?: string }) {
  if (!v) {
    return (
      <section className="card check-card" aria-live="polite">
        <h3><Icon name="checkCircle" /> Kết quả kiểm tra</h3>
        <p className="muted small">{pendingNote ?? "Chưa có kết quả. Kết quả kiểm tra do máy chủ trả về sau khi lưu nháp hoặc khi trợ lý lập bản nháp."}</p>
      </section>
    );
  }
  const c = v.computed || {};
  const f = c.facts || {};
  const r = READINESS[v.readiness] ?? { text: v.readiness, tone: "info" };
  // Căn cứ hiển thị: chỉ điều khoản của văn bản (nội quy, luật); quy định do ứng dụng tự đặt không liệt kê thành căn cứ.
  const sources = [...new Map(v.issues.flatMap((i) => i.sources || []).filter((s: any) => s?.derived_from).map((s: any) => [sourceText(s), s])).keys()];
  // Lưu ý cho người duyệt (plugin) không phải lỗi chặn: không đếm vào "vấn đề cần xử lý", hiển thị ở khối riêng.
  const blocking = v.issues.filter((i) => BLOCKING_LEVELS.includes(i.level));
  const others = v.issues.filter((i) => i.level !== ATTENTION);
  return (
    <section className="card check-card fade-in" aria-live="polite" data-readiness={v.readiness}>
      <h3><Icon name="checkCircle" /> Kết quả kiểm tra <span className={`chip chip-${r.tone}`}>{r.text}</span></h3>
      <ul className="chk-list">
        <Check ok={f.business_validation_passed ?? (blocking.length ? false : null)} title="Điều kiện nghiệp vụ"
          detail={blocking.length ? `${blocking.length} vấn đề cần xử lý` : c.working_days !== undefined ? `${c.working_days} ngày làm việc theo lịch của bạn` : undefined} />
        <Check ok={f.required_fields_complete ?? null} title="Trường bắt buộc"
          detail={v.missing_for_submit?.length ? `Còn thiếu: ${v.missing_for_submit.map(label).join(", ")}` : undefined} />
        <Check ok={f.approval_route_resolved ?? null} title="Tuyến phê duyệt"
          detail={c.route?.length ? c.route.map((s: any) => s.approver_name ?? s.approver_id).join(" → ") : undefined} />
      </ul>
      {(c.balance_available !== undefined && c.balance_available !== null) && (
        <div className="stat-line"><Icon name="calendar" size={16} /><span>Thời lượng <b>{c.working_days} ngày làm việc</b> · số dư {c.balance_available}{c.balance_after !== undefined && <> → còn {c.balance_after}</>}</span></div>
      )}
      {c.sick_max_days !== undefined
        ? <div className="stat-line"><Icon name="calendar" size={16} /> <span>Nghỉ ốm: tối đa <b>{c.sick_max_days} ngày/năm</b> (đã dùng {c.sick_used_days ?? 0}), không trừ phép năm</span></div>
        : c.entitlement_days !== undefined && <div className="stat-line"><Icon name="calendar" size={16} /> <span>Nghỉ riêng: <b>{c.entitlement_days} ngày</b> ({c.personal_event_label}), không trừ phép năm</span></div>}
      {v.clarification && <p className="callout warn">{v.clarification}</p>}
      {others.length > 0 && (
        <ul className="issue-list">
          {others.map((i, k) => <li key={k} className={`lvl-${i.level}`}>{i.message}</li>)}
        </ul>
      )}
      <ApproverNotes v={v} audience="owner" />
      {c.day_count?.excluded?.length > 0 && (
        <details className="soft"><summary>Ngày không tính ({c.day_count.excluded.length})</summary>
          <ul>{c.day_count.excluded.map((e: any) => <li key={e.date}>{e.date}: {e.reason}</li>)}</ul></details>
      )}
      {sources.length > 0 && (
        <div className="sources">
          <h4><Icon name="book" size={16} /> Căn cứ tham khảo</h4>
          {sources.map((s) => <div key={s} className="source-chip"><Icon name="file" size={15} /> {s}</div>)}
        </div>
      )}
    </section>
  );
}
