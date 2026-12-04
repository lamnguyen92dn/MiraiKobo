// Xác nhận hủy yêu cầu ĐÃ GỬI nhưng chưa duyệt xong. Người gửi tự bấm; máy chủ kiểm trạng thái + phiên bản (người duyệt
// vừa xử lý → STALE_VERSION, phải tải lại). Hủy không hoàn tác được; phép năm đang giữ chỗ được trả lại.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ApiError, post } from "../api";
import type { Req } from "../types";
import Icon from "./Icon";

export const WITHDRAWABLE = ["SUBMITTED", "UNDER_REVIEW"];

export default function WithdrawDialog({ req, onClose, onDone }: { req: Req; onClose: () => void; onDone: (r: Req) => void }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ text: string; stale: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const comp: any = req.last_validation?.computed ?? {};
  const held = req.procedure === "leave" && req.data.leave_type === "ANNUAL" ? comp.working_days : null;
  const step = req.route?.[(req.route_step ?? 1) - 1];
  async function confirm() {
    setBusy(true); setErr(null);
    try {
      onDone(await post<Req>(`/api/requests/${req.id}/cancel`, { expected_version: req.version, reason: reason.trim() || undefined }));
    } catch (e) {
      const stale = e instanceof ApiError && e.code === "STALE_VERSION";
      setErr({ text: e instanceof Error ? e.message : String(e), stale });
    } finally { setBusy(false); }
  }
  // Portal ra body: khung trang có transform (hoạt cảnh chuyển trang) sẽ làm position:fixed bị neo sai chỗ.
  return createPortal(
    <div className="dlg-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="wd-title" ref={box}>
        <h3 id="wd-title">Hủy yêu cầu {req.code ?? req.id}?</h3>
        <p>Hồ sơ đang chờ duyệt{step ? <> ở bước {req.route_step} ({step.approver_name})</> : null}. Sau khi hủy, người duyệt không xử lý tiếp được
          {held ? <>; <b>{held} ngày phép năm</b> đang giữ chỗ được trả lại</> : null}. Thao tác này không hoàn tác được.</p>
        <label className="af-label" htmlFor="wd-reason">Lý do hủy <span className="muted">(không bắt buộc, người duyệt sẽ thấy)</span></label>
        <textarea id="wd-reason" ref={first} className="input" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} disabled={busy} />
        {err && <div className="banner err" role="alert"><Icon name="alert" /> <span>{err.text}{err.stale && <> <button className="link" onClick={() => onClose()}>Đóng và tải lại</button></>}</span></div>}
        <div className="dlg-actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>Giữ yêu cầu</button>
          <button type="button" className="btn danger" onClick={confirm} disabled={busy} data-testid="confirm-withdraw">
            {busy ? <span className="spinner" /> : <Icon name="x" size={16} />} Hủy yêu cầu</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
