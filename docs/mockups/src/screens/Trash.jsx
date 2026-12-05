import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
  unit: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
  folder: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  pack: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const E = (id, who, ini, what, title, from, ago, left, extra) => ({ id, who, ini, what, title, from, ago, left, ...(extra || {}) });
const APPS = [
  { id: 'unit', name: 'Phòng Tổng hợp', ic: 'unit', kind: '', heading: 'Thùng rác của Phòng Tổng hợp', sub: 'Nhóm bảng, gói đã xóa hoặc gỡ trong 72 giờ qua.', emptyLabel: 'Dọn thùng rác của đơn vị',
    entries: [
      E('u1', 'Nguyễn Văn An', 'NA', 'nhóm bảng', 'Khảo sát 2025', 'khỏi Phòng Tổng hợp', 'Hôm qua 11:00', 'còn 50 giờ', { more: 'Gồm 3 bảng, 418 dòng, 2 kiểu xem.', href: '#/Tables' }),
      E('u2', 'Trần Minh Quân', 'TQ', 'gói', 'Khảo sát nội bộ', '(gỡ cài đặt)', 'Hôm qua 15:40', 'còn 54 giờ', { more: 'Gồm 2 bảng, 1 trang, 1 luồng. Khôi phục sẽ cài lại gói cùng dữ liệu cũ. Ảnh chụp trước khi gỡ giữ tới 02/01/2027.', href: '#/FeatureStore' })
    ] },
  { id: 'hc', name: 'Nhóm bảng Hành chính', ic: 'folder', kind: 'sub', heading: 'Thùng rác của nhóm bảng Hành chính', sub: 'Khôi phục bảng, trường, dòng, kiểu xem đã xóa trong 72 giờ qua.', emptyLabel: 'Dọn thùng rác của nhóm bảng',
    entries: [
      E('h1', 'Đỗ Văn Long', 'ĐL', 'bảng', 'Nhà cung cấp cũ', 'khỏi nhóm bảng Hành chính', '3 giờ trước', 'còn 69 giờ', { more: 'Kèm 6 trường, 2 kiểu xem, 23 dòng.', href: '#/Tables' }),
      E('h2', 'Phạm Thu Hà', 'PH', 'trường', 'Mã tài sản', 'khỏi bảng Danh mục phòng họp', 'Hôm qua 16:20', 'còn 55 giờ', { dep: 'Trang “Chi tiết phòng họp” đang hiện trường này nên khối đó đang báo lỗi. Khôi phục trường để hết lỗi.', href: '#/Fields' }),
      E('h3', 'Phạm Thu Hà', 'PH', '12 dòng', '', 'khỏi bảng Yêu cầu sửa chữa', 'Hôm qua 09:05', 'còn 48 giờ', { more: 'YC-0371, YC-0372, YC-0375 … và 9 dòng nữa', href: '#/Tables' }),
      E('h4', 'Đỗ Văn Long', 'ĐL', 'kiểu xem', 'Báo cáo tháng 11', 'khỏi bảng Yêu cầu sửa chữa', '01/12 15:10', 'còn 6 giờ', { urgent: true, href: '#/Views' })
    ] },
  { id: 'pages', name: 'Trang của đơn vị', ic: 'grid', kind: 'sub', heading: 'Thùng rác của Trang của đơn vị', sub: 'Trang và phần tử đã xóa trong 72 giờ qua.', emptyLabel: 'Dọn thùng rác của mục này',
    entries: [E('p1', 'Phạm Thu Hà', 'PH', 'trang', 'Lịch trực lễ tân', 'khỏi Trang của đơn vị', '2 giờ trước', 'còn 70 giờ', { more: 'Kèm 7 phần tử, 2 nguồn dữ liệu riêng của trang.', href: '#/PageBuilder' })] },
  { id: 'flows', name: 'Luồng tự động', ic: 'bolt', kind: 'sub', heading: 'Thùng rác của Luồng tự động', sub: 'Luồng đã xóa trong 72 giờ qua.', emptyLabel: 'Dọn thùng rác của mục này',
    entries: [E('f1', 'Đỗ Văn Long', 'ĐL', 'luồng', 'Nhắc gia hạn hợp đồng', 'khỏi Tự động hóa', '01/12 11:20', 'còn 2 giờ', { urgent: true, dep: 'Khôi phục thì luồng về trạng thái Nháp, không tự chạy lại. Cần bấm Xuất bản.', href: '#/Automations' })] },
  { id: 'forms', name: 'Biểu mẫu', ic: 'form', kind: 'sub', heading: 'Thùng rác của Biểu mẫu', sub: 'Biểu mẫu đã xóa trong 72 giờ qua.', emptyLabel: 'Dọn thùng rác của mục này', entries: [] },
  { id: 'ks', name: 'Nhóm bảng Khảo sát 2025', ic: 'folder', kind: 'sub gone', gone: true, heading: 'Nhóm bảng Khảo sát 2025', sub: 'Nhóm bảng này đã bị xóa. Bên dưới là những gì đã xóa bên trong trước đó.', emptyLabel: 'Xóa hẳn nhóm bảng',
    entries: [E('k1', 'Phạm Thu Hà', 'PH', 'bảng', 'Phiếu nháp', 'khỏi nhóm bảng Khảo sát 2025', '02/12 08:40', 'còn 23 giờ', { href: '#/Tables' })] }
];
const TARGETS = [
  { id: 'hc', name: 'Nhóm bảng Hành chính', short: 'Hành chính', ic: 'folder', desc: 'Gồm cấu trúc, kiểu xem và dữ liệu của 5 bảng trong nhóm.' },
  { id: 'pages', name: 'Trang của đơn vị', short: 'Trang của đơn vị', ic: 'grid', desc: 'Gồm các trang, phần tử và nguồn dữ liệu của trang.' },
  { id: 'pack', name: 'Gói Đặt phòng họp', short: 'Đặt phòng họp', ic: 'pack', desc: 'Gồm cấu hình gói và dữ liệu các bảng nội bộ của gói.' }
];
const NOUN = { hc: 'nhóm bảng', pages: 'nhóm trang', pack: 'gói' };
const S = (id, name, by, at, kind, kept) => ({ id, name, by, at, kind, kept });
const SNAPS = {
  hc: [
    S('s1', 'Trước khi đổi kiểu trường Hạn', 'Hệ thống', '04/12 08:12', 'auto', 'Giữ tới 03/01/2027'),
    S('s2', 'Hành chính · cuối tháng 11', 'Phạm Thu Hà', '30/11 17:30', 'manual', 'Giữ tới 30/12'),
    S('s3', 'Trước khi nhập nha_cung_cap.csv', 'Hệ thống', '28/11 09:02', 'auto', 'Giữ tới 28/12'),
    S('s4', 'Trước khi nhập phong_hop.xlsx', 'Hệ thống', '20/11 13:58', 'auto', 'Giữ tới 20/12')
  ],
  pages: [S('s5', 'Trước khi xuất bản trang Chi tiết phòng họp', 'Hệ thống', '03/12 16:39', 'auto', 'Giữ tới 02/01/2027'), S('s6', 'Bố cục cũ', 'Phạm Thu Hà', '20/11 11:00', 'manual', 'Giữ tới 20/12')],
  pack: [S('s7', 'Trước khi cập nhật lên 1.2.0', 'Hệ thống', '02/12 09:00', 'auto', 'Giữ tới 01/01/2027'), S('s8', 'Bản 1.1.0', 'Trần Minh Quân', '15/11 14:20', 'manual', 'Giữ tới 15/12'), S('s9', 'Bản thử nghiệm', 'Phạm Thu Hà', '10/11 10:00', 'manual', 'Giữ tới 10/12')]
};

// Lớp Tailwind dùng chung của màn.
const siCls = (on, extra) => 'flex gap-2.25 items-center w-full py-2 px-2.5 border-0 rounded-[9px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-left cursor-pointer'
  + (on ? ' bg-[#f2f5fc] text-primary font-semibold' : ' bg-transparent hover:bg-bg text-fg [font-weight:inherit]') + (extra ? ' ' + extra : '');
const siNumCls = (on) => 'ml-auto min-w-5.5 h-5 py-0 px-1.5 rounded-full text-[11.5px] font-semibold inline-flex items-center justify-center ' + (on ? 'bg-[#dfe6f7] text-primary' : 'bg-[#eef0f3] text-[#4b5563]');
const SNAP = 'grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-center py-3 px-3.5 border rounded-xl';
const SNAP_NAME = 'font-semibold text-[13.5px] text-strong';

function useTrash() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'trash';
  const appId = s.app || 'hc';
  const restored = s.restored || {};
  const dlg = s.dlg || null;
  const tgId = s.tg || 'hc';
  const filter = s.filter || 'all';
  const app = APPS.find((a) => a.id === appId);
  const alive = (a) => a.entries.filter((e) => !(s.emptied || {})[a.id]);
  const entries = alive(app).map((e) => {
    const done = !!restored[e.id];
    return {
      ...e, avCls: 'size-8.5 rounded-full bg-[#e8edf8] text-primary text-[12px] font-bold inline-flex items-center justify-center', hasMore: !!e.more, more: e.more || '', hasDep: !!e.dep, dep: e.dep || '',
      leftCls: e.urgent ? 'chip chip-err' : 'chip chip-plain',
      canRestore: !done, isRestored: done, href: e.href || '#',
      restore: () => setState({ restored: { ...restored, [e.id]: true } })
    };
  });
  const tg = TARGETS.find((t) => t.id === tgId);
  const list = SNAPS[tgId].filter((x) => filter === 'all' || x.kind === filter);
  const D = {
    empty: { title: 'Dọn thùng rác của ' + app.name + '?', body: 'Các mục dưới đây sẽ bị xóa hẳn và không khôi phục được. Nhật ký vẫn ghi lại người đã dọn.', list: alive(app).map((e) => e.what + (e.title ? ' “' + e.title + '”' : '') + ' ' + e.from), btn: 'Dọn thùng rác', btnCls: 'btn danger', ok: () => setState({ dlg: null, emptied: { ...(s.emptied || {}), [app.id]: true } }) },
    gone: { title: 'Xóa hẳn nhóm bảng Khảo sát 2025?', body: 'Nhóm bảng cùng các bảng, trường, dòng bên trong sẽ bị xóa hẳn. Trang, luồng đang trỏ tới các bảng này sẽ báo lỗi nguồn dữ liệu.', list: [], btn: 'Xóa hẳn', btnCls: 'btn danger', ok: () => setState({ dlg: null, emptied: { ...(s.emptied || {}), ks: true } }) },
    restore: { title: 'Khôi phục ảnh chụp thành bản sao mới?', body: 'Ảnh chụp “' + (s.dlgName || '') + '” sẽ được dựng lại thành một ' + NOUN[tgId] + ' mới. Bản đang dùng không bị đổi. Luồng tự động trong bản sao ở trạng thái Nháp.', list: [], btn: 'Khôi phục', btnCls: 'btn primary', ok: () => setState({ dlg: null, snapDone: s.dlgId }) },
    delsnap: { title: 'Xóa ảnh chụp “' + (s.dlgName || '') + '”?', body: 'Ảnh chụp bị xóa hẳn. Bản đang dùng không bị ảnh hưởng.', list: [], btn: 'Xóa', btnCls: 'btn danger', ok: () => setState({ dlg: null, delSnaps: { ...(s.delSnaps || {}), [s.dlgId]: true } }) }
  };
  const snaps = list.filter((x) => !(s.delSnaps || {})[x.id]).map((x) => {
    const chips = x.kind === 'auto' ? [{ t: 'Tự động', cls: 'chip chip-plain' }] : [];
    return {
      ...x, chips, isRestored: s.snapDone === x.id,
      restore: () => setState({ dlg: 'restore', dlgId: x.id, dlgName: x.name }),
      del: () => setState({ dlg: 'delsnap', dlgId: x.id, dlgName: x.name })
    };
  });
  const d = dlg ? D[dlg] : null;
  return {
    nav: NAV,
    tabs: [['trash', 'Thùng rác'], ['snap', 'Ảnh chụp']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    isTrash: tab === 'trash', isSnap: tab === 'snap',
    apps: APPS.map((a) => ({ name: a.name, d: I[a.ic], count: alive(a).length, tip: a.gone ? 'Đã xóa, còn 50 giờ' : a.name, cls: siCls(a.id === appId, a.kind ? 'sub pl-7' : ''), tCls: a.gone ? 'line-through text-[#9aa1ad]' : '', nCls: siNumCls(a.id === appId), pick: () => setState({ app: a.id }) })),
    cur: { heading: app.heading, sub: app.sub, emptyLabel: app.emptyLabel, isGone: !!app.gone, noEmpty: !app.gone && entries.length === 0 },
    entries, noEntries: entries.length === 0 && !app.gone,
    askEmpty: () => setState({ dlg: app.gone ? 'gone' : 'empty' }),
    targets: TARGETS.map((t) => ({ name: t.name, d: I[t.ic], count: SNAPS[t.id].length, cls: siCls(t.id === tgId), tCls: '', nCls: siNumCls(t.id === tgId), pick: () => setState({ tg: t.id, snapDone: null }) })),
    tg: { name: tg.name, short: tg.short, desc: tg.desc, noun: NOUN[tgId], newName: tg.short + ' · 04/12/2026 09:05' },
    creating: !!s.creating,
    startSnap: () => setState({ creating: true }),
    cancelSnap: () => setState({ creating: false }),
    filters: [['all', 'Tất cả'], ['auto', 'Tự động'], ['manual', 'Thủ công']].map(([id, label]) => ({ label, on: id === filter, cls: id === filter ? 'on' : '', pick: () => setState({ filter: id }) })),
    snaps, snapCount: snaps.length + ' ảnh chụp',
    hasDlg: !!d,
    dlg: d ? { title: d.title, body: d.body, list: d.list, hasList: d.list.length > 0, btn: d.btn, btnCls: d.btnCls, ok: d.ok } : { title: '', body: '', list: [], hasList: false, btn: '', btnCls: 'btn', ok: () => {} },
    closeDlg: () => setState({ dlg: null })
  };
}

export default function Trash() {
  const { nav, tabs, isTrash, apps, cur, askEmpty, entries, noEntries, isSnap, targets, tg, startSnap, creating, filters, snapCount, cancelSnap, snaps, hasDlg, dlg, closeDlg } = useTrash();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page relative">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Thùng rác và ảnh chụp</p>
              <h1>Thùng rác và ảnh chụp</h1>
              <p className="sub">Khôi phục mục đã xóa trong 72 giờ, hoặc khôi phục ảnh chụp thành bản sao mới. Bạn chỉ thấy dữ liệu của đơn vị mình.</p>
            </div>
          </header>
          <div className="tabs mb-4" role="tablist">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isTrash ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
              <aside className="border border-line rounded-[14px] bg-white py-2.5 px-2 flex flex-col gap-0.5" aria-label="Chọn nơi xem thùng rác">
                <div className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] pt-1.5 pb-1 px-2.5 uppercase">Đơn vị</div>
                {(apps || []).map((a, i_a) => (
                  <button key={i_a} className={a.cls} type="button" onClick={a.pick} title={a.tip}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={a.d} />
                    </svg>
                    <span className={a.tCls}>{a.name}</span>
                    <span className={a.nCls}>{a.count}</span>
                  </button>
                ))}
                <p className="small muted mt-2.5 mb-1 mx-2.5 leading-[1.5]">Nguồn ngoài (CSDL nhân sự) chỉ đọc nên không có thùng rác.</p>
              </aside>
              <section className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5 min-h-140" aria-label="Các mục đã xóa">
                <div className="row-between items-start gap-3">
                  <div><h2 className="m-0 text-[18px]">{cur.heading}</h2><p className="small muted mt-1 mb-0 mx-0">{cur.sub}</p></div>
                  <button className="btn sm danger-outline" type="button" onClick={askEmpty} disabled={cur.noEmpty}>{cur.emptyLabel}</button>
                </div>
                {cur.isGone ? (
                  <div className="callout warn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                    </svg>
                    <span>
                      Cả nhóm bảng này đang nằm trong thùng rác (xóa hôm qua 11:00, còn 50 giờ). Khôi phục ở mục “Phòng Tổng hợp”, hoặc xóa hẳn bằng nút bên phải.
                    </span>
                  </div>
                ) : null}
                <div>
                  {(entries || []).map((e, i_e) => (
                    <div key={i_e} className="grid grid-cols-[34px_minmax(0,1fr)_auto] gap-3 items-start py-3 px-0 border-t border-t-[#f1f2f5] first:border-t-0">
                      <span className={e.avCls}>{e.ini}</span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] leading-[1.5] text-fg"><b className="text-strong font-semibold">{e.who}</b> đã xóa {e.what} <b className="text-strong font-semibold">{e.title}</b> {e.from}</div>
                        <div className="flex gap-2 items-center flex-wrap mt-0.75 text-[12.5px] text-muted"><span>{e.ago}</span><span className={e.leftCls}>{e.left}</span></div>
                        {e.hasMore ? (
                          <div className="mt-1 text-[12.5px] text-[#4b5563]">{e.more}</div>
                        ) : null}
                        {e.hasDep ? (
                          <div className="mt-1.5 text-[12.5px] text-[#8a5300] bg-[#fdf1dc] rounded-lg py-1.5 px-2.25 inline-block">{e.dep}</div>
                        ) : null}
                      </div>
                      <div className="flex gap-1.5 items-center">
                        {e.canRestore ? (
                          <button className="btn sm" type="button" onClick={e.restore}>Khôi phục</button>
                        ) : null}
                        {" "}
                        {e.isRestored ? (
                          <>
                            <span className="chip chip-ok">Đã khôi phục</span>
                            <a className="link text-[13px]" href={e.href}>Mở</a>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {noEntries ? (
                    <div className="empty">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                      </svg>
                      <div><b>Thùng rác trống</b>Không có gì bị xóa trong 72 giờ qua.</div>
                    </div>
                  ) : null}
                </div>
                <div className="setting-row mt-auto border-t border-t-[#f1f2f5] rounded-none pt-3 pb-0 px-0 cursor-default">
                  <span><b>Giữ trong thùng rác 72 giờ</b><small>Quá hạn thì xóa hẳn. Quản trị viên đổi được trong Cài đặt hệ thống.</small></span>
                  <span className="chip chip-plain flex-none">Chỉ quản trị viên đổi được</span>
                </div>
              </section>
            </div>
          ) : null}
          {isSnap ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
              <aside className="border border-line rounded-[14px] bg-white py-2.5 px-2 flex flex-col gap-0.5" aria-label="Chọn thứ cần chụp">
                <div className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] pt-1.5 pb-1 px-2.5 uppercase">Chụp gì</div>
                {(targets || []).map((a, i_a) => (
                  <button key={i_a} className={a.cls} type="button" onClick={a.pick}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={a.d} />
                    </svg>
                    <span className={a.tCls}>{a.name}</span>
                    <span className={a.nCls}>{a.count}</span>
                  </button>
                ))}
                <p className="small muted mt-2.5 mb-1 mx-2.5 leading-[1.5]">Ảnh chụp tự xóa sau 30 ngày. Dữ liệu nguồn ngoài không nằm trong ảnh chụp.</p>
              </aside>
              <section className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5 min-h-140" aria-label="Ảnh chụp">
                <div>
                  <h2 className="m-0 text-[18px]">Ảnh chụp của {tg.name}</h2>
                  <p className="small muted mt-1 mb-0 mx-0">{tg.desc} Mỗi ảnh chụp giữ 30 ngày.</p>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-end">
                  <div className="af m-0">
                    <span className="af-label">Chụp ngay · tên ảnh chụp</span>
                    <input className="input" defaultValue={tg.newName} aria-label="Tên ảnh chụp" readOnly />
                  </div>
                  <button className="btn primary" type="button" onClick={startSnap} disabled={creating}>Chụp ngay</button>
                </div>
                <div className="row-between">
                  <div className="segmented w-75" role="radiogroup" aria-label="Lọc ảnh chụp">
                    {(filters || []).map((f, i_f) => (
                      <button key={i_f} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>{f.label}</button>
                    ))}
                  </div>
                  <small className="muted">{snapCount}</small>
                </div>
                <div className="flex flex-col gap-2">
                  {creating ? (
                    <div className={SNAP + " border-[#c9d3ea] bg-[#f7f9fd]"}>
                      <div className="flex flex-col gap-1.5">
                        <span className={SNAP_NAME}>{tg.newName}</span>
                        <div className="h-2 rounded-full bg-[#eef0f3] overflow-hidden"><span className="block h-full rounded-full bg-primary w-[64%]" /></div>
                        <small className="muted">Đang chụp · 64% · Bạn có thể đóng trang này</small>
                      </div>
                      <button className="btn sm ghost" type="button" onClick={cancelSnap}>Hủy</button>
                    </div>
                  ) : null}
                  {(snaps || []).map((s, i_s) => (
                    <div key={i_s} className={SNAP + " border-line"}>
                      <div className="min-w-0">
                        <div className="flex gap-1.5 items-center flex-wrap">
                          <span className={SNAP_NAME}>{s.name}</span>
                          {(s.chips || []).map((c, i_c) => (
                            <span key={i_c} className={c.cls}>{c.t}</span>
                          ))}
                        </div>
                        <div className="flex gap-2 items-center flex-wrap mt-0.75 text-[12.5px] text-muted"><span>{s.by} · {s.at}</span><span>{s.kept}</span></div>
                        {s.isRestored ? (
                          <div className="callout info mt-2">
                            <span>Đã khôi phục thành {tg.noun} mới “{tg.short} (khôi phục 04/12)”. Luồng tự động trong bản sao ở trạng thái Nháp.</span>
                          </div>
                        ) : null}
                      </div>
                      <div className="flex gap-1.5 items-center">
                        <button className="btn sm" type="button" onClick={s.restore}>Khôi phục</button>
                        {" "}
                        <button className="icon-btn w-8 h-8" type="button" aria-label="Xóa ảnh chụp" onClick={s.del}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="setting-row mt-auto border-t border-t-[#f1f2f5] rounded-none pt-3 pb-0 px-0 cursor-default">
                  <span>
                    <b>Tự chụp trước khi đổi kiểu trường, nhập dữ liệu, cập nhật hoặc gỡ gói</b>
                    <small>Hệ thống tự chụp để quay lại được. Ảnh tự động cũng giữ 30 ngày.</small>
                  </span>
                  <span className="chip chip-plain flex-none">Luôn bật</span>
                </div>
              </section>
            </div>
          ) : null}
          {hasDlg ? (
            <div className="absolute inset-0 bg-[rgb(16_24_40_/_.28)] rounded-2xl flex items-start justify-center pt-37.5 z-[8]" role="presentation">
              <div className="w-115 bg-white rounded-2xl shadow-[0_20px_48px_rgb(16_24_40_/_.22)] py-5 px-5.5 flex flex-col gap-3" role="dialog" aria-modal="true" aria-label={dlg.title}>
                <h3 className="m-0 text-[17px] text-strong">{dlg.title}</h3>
                <p className="m-0 text-[13.5px] text-[#4b5563] leading-[1.55]">{dlg.body}</p>
                {dlg.hasList ? (
                  <ul className="bucket-list m-0">
                    {(dlg.list || []).map((x, i_x) => (
                      <li key={i_x}><span className="text-[13px]">{x}</span></li>
                    ))}
                  </ul>
                ) : null}
                <div className="actions-bar justify-end">
                  <button className="btn" type="button" onClick={closeDlg}>Hủy</button>
                  <button className={dlg.btnCls} type="button" onClick={dlg.ok}>{dlg.btn}</button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
