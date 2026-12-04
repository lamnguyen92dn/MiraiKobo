// Lưu ý cho người duyệt (mức APPROVER_ATTENTION) — sinh từ quy tắc đi kèm plugin dữ liệu ngoài (lịch công tác, công việc…).
// KHÔNG phải lỗi chặn: hồ sơ vẫn gửi được; người nộp và người duyệt cùng thấy, người duyệt quyết định.
import type { Issue, Validation } from "../types";
import Icon from "./Icon";

export const ATTENTION = "APPROVER_ATTENTION";
/** Các mức chặn gửi (giống máy chủ: leave_gate/access_gate). APPROVER_ATTENTION không thuộc nhóm này. */
export const BLOCKING_LEVELS = ["INVALID", "NEEDS_INFO", "NEEDS_REVIEW"];
export const attentionOf = (v?: Validation | null): Issue[] => (v?.issues ?? []).filter((i) => i.level === ATTENTION);

export default function ApproverNotes({ v, audience = "owner", compact }: { v?: Validation | null; audience?: "owner" | "approver"; compact?: boolean }) {
  const items = attentionOf(v);
  if (!items.length) return null;
  const src = [...new Set(items.flatMap((i) => (i.sources ?? []).map((s: any) => s?.label).filter(Boolean)))];
  return (
    <div className={`attn-box ${compact ? "compact" : ""}`} role="note" data-testid="approver-notes">
      <div className="attn-head"><Icon name="info" size={16} /> <b>Lưu ý cho người duyệt</b>
        <span className="chip chip-plain">Không chặn gửi</span></div>
      <ul>{items.map((i, k) => <li key={k}>{i.message}</li>)}</ul>
      <p className="small muted">
        {audience === "owner"
          ? "Hồ sơ vẫn gửi được. Người duyệt sẽ thấy các lưu ý này khi xem xét."
          : "Các lưu ý này không chặn hồ sơ; người duyệt cân nhắc khi quyết định."}
        {src.length > 0 && <> Nguồn: {src.join("; ")}.</>}
      </p>
    </div>
  );
}
