import { useEffect, useState } from "react";
import { get, post } from "../api";
import Icon from "../components/Icon";
import { ACTIONS, fmtDate, fmtDateTime, STATUS, sysCode } from "../labels";

export default function Provisioning() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [pv, setPv] = useState<any>(null);
  const [after, setAfter] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const load = () => get<any[]>("/api/provisioning/queue").then((r) => { setRows(r); if (!sel && r[0]) pick(r[0].id); });
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function pick(id: string) { setSel(id); setPv(null); setAfter(null); setErr(""); setPv(await get(`/api/provisioning/${id}/preview`)); }
  async function apply() {
    if (!sel) return;
    setBusy(true); setErr("");
    try {
      await post(`/api/provisioning/${sel}/apply`);
      setAfter(await get(`/api/provisioning/${sel}/preview`)); // trạng thái sau lấy lại từ API, không suy diễn
      setRows(await get("/api/provisioning/queue"));
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  const d = pv?.request?.data;
  const roleName = (id?: string) => (id ? pv?.role_names?.[id] ?? id : "");
  const active = (g: any[]) => g.filter((x) => x.status === "ACTIVE").map((x) => x.name).join(", ") || "Chưa có quyền";
  const expected = () => {
    const cur = new Set<string>((pv?.current_grants ?? []).filter((x: any) => x.status === "ACTIVE").map((x: any) => String(x.role_id)));
    if (d.action === "GRANT") cur.add(d.role_id);
    if (d.action === "CHANGE") { cur.delete(d.from_role_id); cur.add(d.role_id); }
    if (d.action === "REVOKE") cur.delete(d.from_role_id ?? d.role_id);
    return [...cur].map((r) => roleName(r)).join(", ") || "Không còn quyền";
  };
  const approvals = (pv?.history ?? []).filter((h: any) => h.actor_kind === "approver");
  return (
    <div className="page">
      <header className="page-head col"><h1 tabIndex={-1}>Áp dụng quyền</h1><p className="sub">Xử lý đề nghị đã hoàn tất phê duyệt</p></header>
      <div className="banner info"><Icon name="info" /> Ghi nhận việc áp dụng quyền trong ứng dụng; thao tác trên hệ thống đích (GIT, VPN…) do quản trị hệ thống thực hiện.</div>
      <div className="master-detail">
        <section className="card master">
          <h3>Đã duyệt, chờ áp dụng ({rows?.length ?? 0})</h3>
          {rows === null ? <p className="muted">Đang tải…</p> : rows.length === 0 && !after ? <p className="muted">Không có đề nghị đã duyệt chờ áp dụng.</p> : (
            <ul className="mlist">{rows.map((r) => <li key={r.id}><button className={sel === r.id ? "on" : ""} onClick={() => pick(r.id)}>
              <span className="ml-body"><b>{r.code}</b><small>{ACTIONS[r.data.action]} {sysCode(r.data.system_id)}/{r.data.role_id ?? r.data.from_role_id}</small></span>
              <span className="chip chip-ok">Đã phê duyệt</span></button></li>)}</ul>
          )}
        </section>
        <section className="card detail">
          {!pv ? <p className="muted">{sel ? "Đang tải…" : "Chọn một đề nghị."}</p> : (
            <div className="fade-in" key={sel ?? ""}>
              <div className="card-head"><h2>{pv.request.code} <span className={`chip chip-${STATUS[(after ?? pv).request.status]?.tone}`}>{STATUS[(after ?? pv).request.status]?.text}</span></h2></div>
              <dl className="kv plain">
                <div><dt>Người hưởng quyền</dt><dd>{pv.beneficiary_name}</dd></div>
                <div><dt>Hệ thống</dt><dd>{pv.system_name}</dd></div>
                <div><dt>Thao tác</dt><dd>{ACTIONS[d.action]} {d.action === "REVOKE" ? roleName(d.from_role_id ?? d.role_id) : roleName(d.role_id)}</dd></div>
                <div><dt>Thời hạn</dt><dd>{fmtDate(d.valid_until) || "Không giới hạn"}</dd></div>
              </dl>
              <div className="sub-card"><h4>Thay đổi quyền {after ? "đã áp dụng" : "dự kiến"}</h4>
                <div className="before-after">
                  <div className="ba before"><small>Trước áp dụng</small><b>{active(pv.current_grants)}</b></div>
                  <Icon name="arrow" />
                  <div className={`ba after ${after ? "applied" : ""}`}><small>Sau áp dụng</small><b>{after ? active(after.current_grants) : expected()}</b></div>
                </div>
                <p className="small muted">{after ? "Trạng thái đọc lại sau khi áp dụng." : "Trạng thái dự kiến."}</p></div>
              <div className="sub-card"><h4>Bằng chứng phê duyệt</h4>
                <div className="evidence">{approvals.length === 0 ? <p className="muted">Chưa có.</p> : approvals.map((h: any, i: number) =>
                  <div key={i}><span className="chk-icon ok"><Icon name="check" size={14} /></span><div><b>{(h.note ?? "").split(":")[0].replace("APPROVE", "Đã duyệt").replace("bước", "· bước")}</b><small>{fmtDateTime(h.at)}</small></div></div>)}</div></div>
              {!after && pv.request.status === "APPROVED" && <button className="btn primary" disabled={busy} onClick={apply}>{busy ? <span className="spinner" /> : <Icon name="play" />} Áp dụng</button>}
              <p className="small muted">Chỉ thực hiện sau khi máy chủ kiểm tra trạng thái và tuyến duyệt.</p>
              {err && <div className="banner err">{err}</div>}
              <div className="banner info"><Icon name="info" /> Trợ lý không có quyền thực hiện bước này.</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
