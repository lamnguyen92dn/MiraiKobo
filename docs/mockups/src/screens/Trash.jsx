import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, ConfirmDialog, EmptyState, HelpTip, Tip, Toast, Icon, IC } from "../shared/ui.jsx";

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
  pack: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  trash: "M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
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
  { id: 'unit', name: 'Phòng Tổng hợp', ic: 'unit', kind: '', heading: 'Thùng rác của Phòng Tổng hợp', emptyLabel: 'Dọn thùng rác của đơn vị',
    entries: [
      E('u1', 'Nguyễn Văn An', 'NA', 'nhóm bảng', 'Khảo sát 2025', 'khỏi Phòng Tổng hợp', 'Hôm qua 11:00', 'còn 50 giờ', { more: 'Gồm 3 bảng, 418 dòng, 2 kiểu xem.', href: '#/Tables' }),
      E('u2', 'Trần Minh Quân', 'TQ', 'gói', 'Khảo sát nội bộ', '(gỡ cài đặt)', 'Hôm qua 15:40', 'còn 54 giờ', { more: 'Gồm 2 bảng, 1 trang, 1 luồng. Khôi phục sẽ cài lại gói cùng dữ liệu cũ. Ảnh chụp trước khi gỡ giữ tới 02/01/2027.', href: '#/FeatureStore' })
    ] },
  { id: 'hc', name: 'Nhóm bảng Hành chính', ic: 'folder', kind: 'sub', heading: 'Thùng rác của nhóm bảng Hành chính', emptyLabel: 'Dọn thùng rác của nhóm bảng',
    entries: [
      E('h1', 'Đỗ Văn Long', 'ĐL', 'bảng', 'Nhà cung cấp cũ', 'khỏi nhóm bảng Hành chính', '3 giờ trước', 'còn 69 giờ', { more: 'Kèm 6 trường, 2 kiểu xem, 23 dòng.', href: '#/Tables' }),
      E('h2', 'Phạm Thu Hà', 'PH', 'trường', 'Mã tài sản', 'khỏi bảng Danh mục phòng họp', 'Hôm qua 16:20', 'còn 55 giờ', { dep: 'Trang “Chi tiết phòng họp” đang hiện trường này nên khối đó đang báo lỗi. Khôi phục trường để hết lỗi.', depWarn: true, href: '#/Fields' }),
      E('h3', 'Phạm Thu Hà', 'PH', '12 dòng', '', 'khỏi bảng Yêu cầu sửa chữa', 'Hôm qua 09:05', 'còn 48 giờ', { more: 'YC-0371, YC-0372, YC-0375 … và 9 dòng nữa', href: '#/Tables' }),
      E('h4', 'Đỗ Văn Long', 'ĐL', 'kiểu xem', 'Báo cáo tháng 11', 'khỏi bảng Yêu cầu sửa chữa', '01/12 15:10', 'còn 6 giờ', { urgent: true, href: '#/Views' })
    ] },
  { id: 'pages', name: 'Trang của đơn vị', ic: 'grid', kind: 'sub', heading: 'Thùng rác của Trang của đơn vị', emptyLabel: 'Dọn thùng rác của mục này',
    entries: [E('p1', 'Phạm Thu Hà', 'PH', 'trang', 'Lịch trực lễ tân', 'khỏi Trang của đơn vị', '2 giờ trước', 'còn 70 giờ', { more: 'Kèm 7 phần tử, 2 nguồn dữ liệu riêng của trang.', href: '#/PageBuilder' })] },
  { id: 'flows', name: 'Luồng tự động', ic: 'bolt', kind: 'sub', heading: 'Thùng rác của Luồng tự động', emptyLabel: 'Dọn thùng rác của mục này',
    entries: [E('f1', 'Đỗ Văn Long', 'ĐL', 'luồng', 'Nhắc gia hạn hợp đồng', 'khỏi Tự động hóa', '01/12 11:20', 'còn 2 giờ', { urgent: true, dep: 'Khôi phục thì luồng về trạng thái Nháp, không tự chạy lại. Cần bấm Xuất bản.', href: '#/Automations' })] },
  { id: 'forms', name: 'Biểu mẫu', ic: 'form', kind: 'sub', heading: 'Thùng rác của Biểu mẫu', emptyLabel: 'Dọn thùng rác của mục này', entries: [] },
  { id: 'ks', name: 'Nhóm bảng Khảo sát 2025', ic: 'folder', kind: 'sub gone', gone: true, heading: 'Nhóm bảng Khảo sát 2025', emptyLabel: 'Xóa hẳn nhóm bảng',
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

// Dòng chọn ở cột trái và số đếm của nó.
const siCls = (on, sub) => 'flex gap-2 items-center w-full h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm text-left cursor-pointer'
  + (on ? ' bg-primary-50 text-primary font-medium' : ' bg-transparent hover:bg-hover text-fg') + (sub ? ' pl-6' : '');
const siNumCls = (on) => 'ml-auto min-w-5 h-5 px-1.5 rounded-full text-xs font-medium tabular-nums inline-flex items-center justify-center ' + (on ? 'bg-primary-100 text-primary' : 'bg-sunken text-subtle');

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
  const alive = (a) => a.entries.filter(() => !(s.emptied || {})[a.id]);
  const entries = alive(app).map((e) => {
    const done = !!restored[e.id];
    return {
      ...e, hasMore: !!e.more, more: e.more || '', hasDep: !!e.dep, dep: e.dep || '',
      leftCls: e.urgent ? 'chip chip-err' : 'chip chip-plain',
      canRestore: !done, isRestored: done, href: e.href || '#',
      restore: () => setState({ restored: { ...restored, [e.id]: true } })
    };
  });
  const tg = TARGETS.find((t) => t.id === tgId);
  const list = SNAPS[tgId].filter((x) => filter === 'all' || x.kind === filter);
  const D = {
    empty: { title: 'Dọn thùng rác của ' + app.name + '?', body: 'Các mục dưới đây sẽ bị xóa hẳn và không khôi phục được. Nhật ký vẫn ghi lại người đã dọn.', list: alive(app).map((e) => e.what + (e.title ? ' “' + e.title + '”' : '') + ' ' + e.from), btn: 'Dọn thùng rác', danger: true, ok: () => setState({ dlg: null, emptied: { ...(s.emptied || {}), [app.id]: true } }) },
    gone: { title: 'Xóa hẳn nhóm bảng Khảo sát 2025?', body: 'Nhóm bảng cùng các bảng, trường, dòng bên trong sẽ bị xóa hẳn. Trang, luồng đang trỏ tới các bảng này sẽ báo lỗi nguồn dữ liệu.', list: [], btn: 'Xóa hẳn', danger: true, ok: () => setState({ dlg: null, emptied: { ...(s.emptied || {}), ks: true } }) },
    restore: { title: 'Khôi phục ảnh chụp thành bản sao mới?', body: 'Ảnh chụp “' + (s.dlgName || '') + '” sẽ được dựng lại thành một ' + NOUN[tgId] + ' mới. Bản đang dùng không bị đổi. Luồng tự động trong bản sao ở trạng thái Nháp.', list: [], btn: 'Khôi phục', danger: false, ok: () => setState({ dlg: null, snapDone: s.dlgId, toast: true }) },
    delsnap: { title: 'Xóa ảnh chụp “' + (s.dlgName || '') + '”?', body: 'Ảnh chụp bị xóa hẳn. Bản đang dùng không bị ảnh hưởng.', list: [], btn: 'Xóa', danger: true, ok: () => setState({ dlg: null, delSnaps: { ...(s.delSnaps || {}), [s.dlgId]: true } }) }
  };
  const snaps = list.filter((x) => !(s.delSnaps || {})[x.id]).map((x) => ({
    ...x, isAuto: x.kind === 'auto', isRestored: s.snapDone === x.id,
    restore: () => setState({ dlg: 'restore', dlgId: x.id, dlgName: x.name }),
    del: () => setState({ dlg: 'delsnap', dlgId: x.id, dlgName: x.name })
  }));
  const d = dlg ? D[dlg] : null;
  const trashTotal = APPS.reduce((n, a) => n + alive(a).length, 0);
  const snapTotal = Object.values(SNAPS).flat().filter((x) => !(s.delSnaps || {})[x.id]).length;
  return {
    nav: NAV,
    tabs: [['trash', 'Thùng rác', trashTotal], ['snap', 'Ảnh chụp', snapTotal]].map(([id, label, n]) => ({ label, n, on: id === tab, pick: () => setState({ tab: id }) })),
    isTrash: tab === 'trash', isSnap: tab === 'snap',
    apps: APPS.map((a) => ({ name: a.name, d: I[a.ic], count: alive(a).length, tip: a.gone ? 'Đã xóa, còn 50 giờ' : undefined, on: a.id === appId, cls: siCls(a.id === appId, !!a.kind), tCls: a.gone ? 'line-through text-muted' : '', nCls: siNumCls(a.id === appId), pick: () => setState({ app: a.id }) })),
    cur: { heading: app.heading, emptyLabel: app.emptyLabel, isGone: !!app.gone, noEmpty: !app.gone && entries.length === 0, count: entries.length },
    goUnit: () => setState({ app: 'unit' }),
    entries, noEntries: entries.length === 0 && !app.gone,
    askEmpty: () => setState({ dlg: app.gone ? 'gone' : 'empty' }),
    targets: TARGETS.map((t) => ({ name: t.name, d: I[t.ic], count: SNAPS[t.id].length, on: t.id === tgId, cls: siCls(t.id === tgId), tCls: '', nCls: siNumCls(t.id === tgId), pick: () => setState({ tg: t.id, snapDone: null }) })),
    tg: { name: tg.name, short: tg.short, desc: tg.desc, noun: NOUN[tgId], newName: tg.short + ' · 04/12/2026 09:05' },
    creating: !!s.creating,
    startSnap: () => setState({ creating: true }),
    cancelSnap: () => setState({ creating: false }),
    filters: [['all', 'Tất cả'], ['auto', 'Tự động'], ['manual', 'Thủ công']].map(([id, label]) => ({ label, on: id === filter, cls: id === filter ? 'on' : '', pick: () => setState({ filter: id }) })),
    snaps, snapCount: snaps.length + ' ảnh chụp', noSnaps: snaps.length === 0,
    hasDlg: !!d,
    dlg: d ? { title: d.title, body: d.body, list: d.list, hasList: d.list.length > 0, btn: d.btn, danger: d.danger, ok: d.ok } : { title: '', body: '', list: [], hasList: false, btn: '', danger: false, ok: () => {} },
    closeDlg: () => setState({ dlg: null }),
    toast: !!s.toast, hideToast: () => setState({ toast: false })
  };
}

const HELP = (
  <>
    <h3>Thùng rác</h3>
    <p>Mục đã xóa nằm trong thùng rác 72 giờ, quá hạn thì xóa hẳn. Chỉ quản trị viên đổi được thời hạn trong Cài đặt hệ thống.</p>
    <ul>
      <li>Bạn chỉ thấy mục của đơn vị mình.</li>
      <li>Mục bên trong một nhóm bảng đã xóa chỉ khôi phục được sau khi khôi phục nhóm bảng.</li>
      <li>Luồng khôi phục về trạng thái Nháp; gói được cài lại cùng dữ liệu cũ.</li>
      <li>Nguồn ngoài (CSDL nhân sự) chỉ đọc nên không có thùng rác.</li>
    </ul>
    <h3>Ảnh chụp</h3>
    <p>Ảnh chụp gồm cấu hình và dữ liệu các bảng nội bộ liên quan, không gồm dữ liệu nguồn ngoài. Mỗi ảnh giữ 30 ngày rồi tự xóa, dù tự động hay chụp tay.</p>
    <p>Hệ thống tự chụp trước khi đổi kiểu trường, nhập dữ liệu, cập nhật hoặc gỡ gói để quay lại được.</p>
    <p>Khôi phục ảnh chụp dựng một bản sao mới; bản đang dùng không bị đổi.</p>
  </>
);
const TH = 'text-left';

export default function Trash() {
  const { nav, tabs, isTrash, apps, cur, goUnit, askEmpty, entries, noEntries, isSnap, targets, tg, startSnap, creating, filters, snapCount, noSnaps, cancelSnap, snaps, hasDlg, dlg, closeDlg, toast, hideToast } = useTrash();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", ["Bảng dữ liệu", "#/Tables"]]}
            title="Thùng rác và ảnh chụp"
            help={HELP}
            tabs={
              <div className="tabs" role="tablist" aria-label="Thùng rác và ảnh chụp">
                {(tabs || []).map((t) => (
                  <button key={t.label} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}<span className="tab-count">{t.n}</span></button>
                ))}
              </div>
            }
          />
          {isTrash ? (
            <div className="grid grid-cols-[272px_minmax(0,1fr)] gap-4 items-start">
              <nav className="border border-line rounded-lg bg-white p-2 flex flex-col gap-px" aria-label="Chọn nơi xem thùng rác">
                <div className="nav-label pt-1 flex items-center gap-1">Đơn vị<HelpTip label="Nguồn ngoài">Nguồn ngoài (CSDL nhân sự) chỉ đọc nên không có thùng rác.</HelpTip></div>
                {(apps || []).map((a) => (
                  <button key={a.name} className={a.cls} type="button" onClick={a.pick} title={a.tip} aria-current={a.on || undefined}>
                    <Icon d={a.d} size={15} className="flex-none" />
                    <span className={`truncate ${a.tCls}`}>{a.name}</span>
                    <span className={a.nCls}>{a.count}</span>
                  </button>
                ))}
              </nav>
              <section className="border border-line rounded-lg bg-white min-w-0" aria-label="Các mục đã xóa">
                <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
                  <h2 className="m-0 text-base font-semibold text-strong">{cur.heading}</h2>
                  <span className="text-sm text-muted tabular-nums">{cur.count} mục</span>
                  <span className="grow" />
                  <button className="btn sm danger-outline" type="button" onClick={askEmpty} disabled={cur.noEmpty}><Icon d={I.trash} />{cur.emptyLabel}</button>
                </div>
                {cur.isGone ? (
                  <div className="px-4 pt-3">
                    <div className="callout warn">
                      <Icon d={IC.alert} />
                      <span>Cả nhóm bảng này đang nằm trong thùng rác (xóa hôm qua 11:00, còn 50 giờ). Khôi phục ở mục <button className="link font-semibold" type="button" onClick={goUnit}>Phòng Tổng hợp</button>, hoặc xóa hẳn bằng nút bên phải.</span>
                    </div>
                  </div>
                ) : null}
                <ul className="m-0 p-0 list-none">
                  {(entries || []).map((e) => (
                    <li key={e.id} className="grid grid-cols-[28px_minmax(0,1fr)_auto] gap-3 items-start px-4 py-3 border-t border-line first:border-t-0">
                      <span className="w-7 h-7 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center" aria-hidden="true">{e.ini}</span>
                      <div className="min-w-0 flex flex-col gap-1">
                        <div className="text-sm text-fg"><b className="text-strong font-semibold">{e.who}</b> đã xóa {e.what} {e.title ? <b className="text-strong font-semibold">{e.title}</b> : null} {e.from}</div>
                        <div className="flex gap-2 items-center flex-wrap text-xs text-muted"><span className="tabular-nums">{e.ago}</span><span className={e.leftCls}>{e.left}</span>{e.hasMore ? <span className="text-subtle">· {e.more}</span> : null}</div>
                        {e.hasDep ? (
                          <div className={`flex gap-1.5 items-start text-xs ${e.depWarn ? "text-warning" : "text-subtle"}`}>
                            <Icon d={e.depWarn ? IC.alert : IC.info} size={14} className="flex-none mt-px" />
                            <span>{e.dep}</span>
                          </div>
                        ) : null}
                      </div>
                      <div className="flex gap-2 items-center">
                        {e.canRestore ? <button className="btn sm" type="button" onClick={e.restore}>Khôi phục</button> : null}
                        {e.isRestored ? (
                          <>
                            <span className="chip chip-ok">Đã khôi phục</span>
                            <a className="link text-sm" href={e.href}>Mở</a>
                          </>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
                {noEntries ? (
                  <EmptyState icon={I.trash} title="Thùng rác trống">Không có gì bị xóa trong 72 giờ qua.</EmptyState>
                ) : null}
                <div className="flex items-center gap-3 px-4 py-2.5 border-t border-line bg-subtle-bg rounded-b-lg text-xs text-muted">
                  <span className="flex-1">Giữ trong thùng rác 72 giờ. Quá hạn thì xóa hẳn.</span>
                  <span className="chip chip-plain">Chỉ quản trị viên đổi được</span>
                </div>
              </section>
            </div>
          ) : null}
          {isSnap ? (
            <div className="grid grid-cols-[272px_minmax(0,1fr)] gap-4 items-start">
              <nav className="border border-line rounded-lg bg-white p-2 flex flex-col gap-px" aria-label="Chọn thứ cần chụp">
                <div className="nav-label pt-1 flex items-center gap-1">Chụp gì<HelpTip label="Ảnh chụp gồm gì">Ảnh chụp tự xóa sau 30 ngày. Dữ liệu nguồn ngoài không nằm trong ảnh chụp.</HelpTip></div>
                {(targets || []).map((a) => (
                  <button key={a.name} className={a.cls} type="button" onClick={a.pick} aria-current={a.on || undefined}>
                    <Icon d={a.d} size={15} className="flex-none" />
                    <span className="truncate">{a.name}</span>
                    <span className={a.nCls}>{a.count}</span>
                  </button>
                ))}
              </nav>
              <section className="table-card border border-line rounded-lg bg-white min-w-0" aria-label="Ảnh chụp">
                <div className="flex items-center gap-3 flex-wrap px-4 py-3 border-b border-line">
                  <h2 className="m-0 text-base font-semibold text-strong inline-flex items-center gap-1.5">Ảnh chụp của {tg.name}<HelpTip label="Ảnh chụp gồm gì">{tg.desc} Mỗi ảnh chụp giữ 30 ngày.</HelpTip></h2>
                  <span className="grow" />
                  <label className="flex items-center gap-2">
                    <span className="text-sm text-muted whitespace-nowrap">Tên ảnh chụp</span>
                    <input className="input w-64" defaultValue={tg.newName} key={tg.newName} readOnly />
                  </label>
                  <button className="btn primary" type="button" onClick={startSnap} disabled={creating}><Icon d={I.camera} />Chụp ngay</button>
                </div>
                <div className="flex items-center gap-3 px-4 py-2.5">
                  <div className="segmented w-64" role="radiogroup" aria-label="Lọc ảnh chụp">
                    {(filters || []).map((f) => (
                      <button key={f.label} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>{f.label}</button>
                    ))}
                  </div>
                  <span className="text-sm text-muted tabular-nums">{snapCount}</span>
                </div>
                <table className="table w-full">
                  <thead>
                    <tr><th className={TH}>Tên</th><th className={TH}>Người chụp</th><th className={TH}>Lúc chụp</th><th className={TH}>Thời hạn</th><th className="w-36"><span className="sr-only">Thao tác</span></th></tr>
                  </thead>
                  <tbody>
                    {creating ? (
                      <tr className="selected">
                        <td colSpan={4}>
                          <div className="flex flex-col gap-1.5">
                            <span className="font-medium text-strong">{tg.newName}</span>
                            <div className="flex items-center gap-3">
                              <div className="h-1.5 w-60 rounded-full bg-sunken overflow-hidden" role="progressbar" aria-valuenow={64} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ chụp"><span className="block h-full rounded-full bg-primary w-[64%]" /></div>
                              <span className="text-xs text-muted">Đang chụp · 64% · Bạn có thể đóng trang này</span>
                            </div>
                          </div>
                        </td>
                        <td className="text-right"><button className="btn sm ghost" type="button" onClick={cancelSnap}>Hủy</button></td>
                      </tr>
                    ) : null}
                    {(snaps || []).map((x) => (
                      <tr key={x.id}>
                        <td>
                          <span className="inline-flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-strong">{x.name}</span>
                            {x.isAuto ? <span className="chip chip-plain">Tự động</span> : null}
                            {x.isRestored ? (
                              <Tip content={`Đã khôi phục thành ${tg.noun} mới “${tg.short} (khôi phục 04/12)”. Luồng tự động trong bản sao ở trạng thái Nháp.`}>
                                <span className="chip chip-ok" tabIndex={0}>Đã khôi phục</span>
                              </Tip>
                            ) : null}
                          </span>
                        </td>
                        <td className="text-subtle">{x.by}</td>
                        <td className="text-subtle tabular-nums whitespace-nowrap">{x.at}</td>
                        <td className="text-subtle tabular-nums whitespace-nowrap">{x.kept}</td>
                        <td className="text-right whitespace-nowrap">
                          <button className="btn sm" type="button" onClick={x.restore}>Khôi phục</button>
                          <button className="icon-btn ml-1 align-middle" type="button" aria-label={`Xóa ảnh chụp ${x.name}`} onClick={x.del}><Icon d={I.trash} size={15} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {noSnaps && !creating ? (
                  <EmptyState compact icon={I.camera} title="Chưa có ảnh chụp" action={<button className="btn sm" type="button" onClick={startSnap}>Chụp ngay</button>}>Không có ảnh chụp nào khớp bộ lọc.</EmptyState>
                ) : null}
                <div className="flex items-center gap-3 px-4 py-2.5 border-t border-line bg-subtle-bg rounded-b-lg text-xs text-muted">
                  <span className="flex-1">Tự chụp trước khi đổi kiểu trường, nhập dữ liệu, cập nhật hoặc gỡ gói. Ảnh tự động cũng giữ 30 ngày.</span>
                  <span className="chip chip-plain">Luôn bật</span>
                </div>
              </section>
            </div>
          ) : null}
          <ConfirmDialog open={hasDlg} title={dlg.title} confirm={dlg.btn} danger={dlg.danger} onConfirm={dlg.ok} onClose={closeDlg}>
            <p className="m-0">{dlg.body}</p>
            {dlg.hasList ? (
              <ul className="m-0 mt-3 p-0 list-none rounded-md bg-subtle-bg">
                {(dlg.list || []).map((x, i_x) => (
                  <li key={i_x} className="px-3 py-2 border-t border-line first:border-t-0">{x}</li>
                ))}
              </ul>
            ) : null}
          </ConfirmDialog>
          {toast ? (
            <Toast onDone={hideToast}>Đã khôi phục thành {tg.noun} mới “{tg.short} (khôi phục 04/12)”. Luồng tự động trong bản sao ở trạng thái Nháp.</Toast>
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
