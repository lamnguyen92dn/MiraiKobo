import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, ConfirmDialog, EmptyState, HelpTip, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  row: "M4 9h16M4 15h16M4 5h16v14H4z",
  field: "M4 6h16M4 12h10M4 18h6",
  view: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  back: "M15 18l-6-6 6-6",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0",
  refresh: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  up: "M12 19V5M5 12l7-7 7 7"
};
const ACTIVE = '';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const NOTES = [
  { id: 'n1', day: 'Hôm nay', ic: 'LT', icCls: 'person', pre: 'Lê Minh Tâm nhắc tên bạn trong bình luận dòng ', strong: 'YC-0393', post: ' của bảng Yêu cầu sửa chữa', quote: '@Phạm Thu Hà xem giúp vật tư cửa kho đã về chưa nhé.', time: '10:42', where: 'Phòng Tổng hợp', unread: true },
  { id: 'n2', day: 'Hôm qua', ic: '!', icCls: 'bad', pre: 'Luồng ', strong: 'Nhắc phiếu quá hạn', post: ' lỗi ở bước Gửi email: máy chủ thư không phản hồi sau 3 lần thử', quote: '', time: '08:16', where: 'Tự động hóa', unread: true },
  { id: 'n3', day: 'Hôm nay', ic: 'NA', icCls: 'wait', pre: 'Hồ sơ ', strong: 'Đề nghị cấp văn phòng phẩm', post: ' của bạn đã gửi, đang chờ Nguyễn Văn An duyệt cấp 1', quote: '', time: '08:30', where: 'Hồ sơ của tôi', unread: true },
  { id: 'n4', day: 'Hôm nay', ic: 'VN', icCls: 'person', pre: 'Biểu mẫu ', strong: 'Đăng ký tham gia đào tạo', post: ' có người gửi trong bảng Đăng ký đào tạo:', quote: 'Họ tên: Vũ Hoàng Nam · Khóa học: Kỹ năng viết văn bản · và 2 trường khác', time: '09:15', where: 'Phòng Tổng hợp', unread: true },
  { id: 'n5', day: 'Hôm qua', ic: '!', icCls: 'bad', pre: 'Webhook ', strong: 'Báo sang kho vật tư', post: ' đã tự tắt vì 5 sự kiện liên tiếp đều gửi lỗi', quote: '', time: '17:40', where: 'Bảng Yêu cầu sửa chữa', unread: false },
  { id: 'n6', day: 'Hôm qua', ic: 'ĐL', icCls: 'person', pre: 'Đỗ Văn Long giao bạn vào trường Phụ trách của dòng ', strong: 'YC-0409', post: ' trong bảng Yêu cầu sửa chữa', quote: '', time: '14:05', where: 'Phòng Tổng hợp', unread: false },
  { id: 'n7', day: 'Hôm qua', ic: '↑', icCls: 'sys', pre: 'Gói ', strong: 'Lịch công tác', post: ' có bản cập nhật 1.3. Người quản lý gói của đơn vị có thể cập nhật.', quote: '', time: '09:00', where: 'Kho tính năng', unread: false }
];
const ORDER = ['n1', 'n4', 'n3', 'n5', 'n6', 'n7', 'n2'];
const MATRIX = [
  { label: 'Nhắc tên trong bình luận', app: true, mail: true, teams: true },
  { label: 'Được giao vào dòng', app: true, mail: true, teams: false },
  { label: 'Biểu mẫu có người gửi', app: true, mail: false, teams: false },
  { label: 'Hồ sơ: chờ duyệt, kết quả duyệt', app: true, mail: true, teams: true, lock: true },
  { label: 'Luồng tự động lỗi', app: true, mail: true, teams: false },
  { label: 'Webhook bị tắt', app: true, mail: true, teams: false },
  { label: 'Gói có bản cập nhật', app: true, mail: false, teams: false }
];
const FREQ = [['instant', 'Ngay'], ['daily', 'Hằng ngày'], ['weekly', 'Hằng tuần'], ['never', 'Không gửi']];
const FREQ_NOTE = { instant: 'Mỗi thông báo gửi một email ngay khi có.', daily: 'Gom các thông báo chưa đọc, gửi một email lúc 17:00 các ngày làm việc.', weekly: 'Gom các thông báo chưa đọc, gửi một email lúc 17:00 thứ Sáu.', never: 'Không gửi email. Thông báo chỉ hiện trong ứng dụng và Teams nếu đã chọn.' };
const R = (d, a, hit, b, s, kind) => ({ d, a, hit, b, s, kind });
const RESULTS = {
  room: { q: 'phòng họp', groups: [
    { label: 'Mục menu', items: [R(I.room, 'Đặt ', 'phòng họp', '', 'Ứng dụng · gói Đặt phòng họp', 'Menu')] },
    { label: 'Bảng', items: [R(I.table, 'Danh mục ', 'phòng họp', '', 'Nhóm bảng Hành chính · 7 dòng', 'Bảng'), R(I.table, 'Lịch đặt ', 'phòng', '', 'Nhóm bảng Hành chính · 128 dòng', 'Bảng')] },
    { label: 'Trang', items: [R(I.grid, 'Chi tiết ', 'phòng họp', '', '/phong-hop/:ma · gói Đặt phòng họp', 'Trang')] },
    { label: 'Biểu mẫu', items: [R(I.form, 'Đặt ', 'phòng họp', ' nhanh', 'Đích: dòng trong Lịch đặt phòng', 'Biểu mẫu')] },
    { label: 'Dòng', items: [R(I.row, '', 'Phòng họp', ' 3A', 'Danh mục phòng họp · Tầng 3 · 12 chỗ', 'Dòng'), R(I.row, '', 'Phòng họp', ' 2B', 'Danh mục phòng họp · Tầng 2 · 8 chỗ', 'Dòng')] }
  ] },
  yc: { q: 'YC-0393', groups: [
    { label: 'Dòng', items: [R(I.row, '', 'YC-0393', ' · Sửa cửa kho tầng 1', 'Yêu cầu sửa chữa · Chờ vật tư · Khẩn', 'Dòng')] },
    { label: 'Bình luận', items: [R(I.row, 'Lê Minh Tâm: “@Phạm Thu Hà xem giúp vật tư… ', 'YC-0393', '”', 'Bình luận dòng · hôm nay 10:42', 'Bình luận')] },
    { label: 'Lần chạy luồng', items: [R(I.bolt, 'Nhắc phiếu quá hạn · mục ', 'YC-0393', '', 'Lần chạy 04/12 08:00 · nhánh Khẩn', 'Luồng')] }
  ] },
  late: { q: 'quá hạn', groups: [
    { label: 'Trường', items: [R(I.field, 'Số ngày ', 'quá hạn', '', 'Công thức · bảng Yêu cầu sửa chữa', 'Trường'), R(I.field, 'Tình trạng', '', '', 'Công thức: trả về “Quá hạn” hoặc “Đúng hạn”', 'Trường')] },
    { label: 'Dịch vụ', items: [R(I.view, 'Phiếu ', 'quá hạn', '', 'Dịch vụ dùng chung · Tìm dòng trên Yêu cầu sửa chữa', 'Dịch vụ')] },
    { label: 'Luồng tự động', items: [R(I.bolt, 'Nhắc phiếu ', 'quá hạn', '', 'Theo lịch 08:00 · đang chạy', 'Luồng')] },
    { label: 'Tiện ích', items: [R(I.home, 'Phiếu ', 'quá hạn', '', 'Trang của tôi · tiện ích số liệu', 'Tiện ích')] }
  ] },
  salary: { q: 'lương', groups: [] },
  none: { q: '', groups: [] }
};
const RECENT = [
  { d: I.table, t: 'Lưới · Tất cả phiếu', s: 'Bảng Yêu cầu sửa chữa', when: '10 phút trước' },
  { d: I.bolt, t: 'Nhắc phiếu quá hạn', s: 'Luồng tự động', when: '1 giờ trước' },
  { d: I.grid, t: 'Chi tiết phòng họp', s: 'Trang · gói Đặt phòng họp', when: 'Hôm qua' },
  { d: I.form, t: 'Đề nghị cấp văn phòng phẩm', s: 'Biểu mẫu · tạo hồ sơ', when: 'Hôm qua' }
];

// Lớp Tailwind dùng chung của màn.
const ntItemCls = (unread) => 'grid grid-cols-[28px_minmax(0,1fr)_8px] gap-2.5 items-start w-full py-2.5 px-4 border-0 [font-family:inherit] text-left cursor-pointer '
  + (unread ? 'bg-primary-50/60 hover:bg-primary-50' : 'bg-transparent hover:bg-hover');
// Ảnh đại diện người (tròn) và biểu tượng hệ thống (vuông bo).
const NT_IC = { person: 'rounded-full bg-primary-100 text-primary', sys: 'rounded-md bg-sunken text-subtle', bad: 'rounded-md bg-error-bg text-error', wait: 'rounded-full bg-warning-bg text-warning' };
const NT_SVG = { bad: IC.alert, sys: I.up };
const sxRowCls = (on) => 'grid grid-cols-[28px_minmax(0,1fr)_auto] gap-2.5 items-center w-full py-1.5 px-4 border-0 [font-family:inherit] text-left cursor-pointer '
  + (on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover');
const sxIcCls = (on) => 'w-7 h-7 rounded-md inline-flex items-center justify-center ' + (on ? 'bg-primary-100 text-primary' : 'bg-sunken text-subtle');
const GROUP_LBL = 'pt-2 pb-1 px-4 text-xs font-medium text-muted';
const H = 'm-0 text-sm font-semibold text-strong';

function useNotifications() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'all';
  const read = s.read || {};
  const settings = !!s.settings;
  const freq = s.freq || 'daily';
  const cleared = !!s.cleared;
  const qk = s.q === undefined ? 'late' : s.q;
  const pickRow = s.row === undefined ? 0 : s.row;
  const set = (patch) => setState(patch);
  const isUnread = (n) => n.unread && !read[n.id];
  const list = cleared ? [] : ORDER.map((id) => NOTES.find((n) => n.id === id)).filter((n) => tab === 'all' || isUnread(n));
  const days = [];
  list.forEach((n) => { let g = days.find((d) => d.label === n.day); if (!g) { g = { label: n.day, items: [] }; days.push(g); } g.items.push(n); });
  const unreadNotes = cleared ? [] : NOTES.filter(isUnread);
  const unreadCount = unreadNotes.length;
  const res = RESULTS[qk];
  let k = 0;
  const results = res.groups.map((g) => ({ label: g.label, count: g.items.length, items: g.items.map((r) => { const i = k++; return { ...r, on: i === pickRow, cls: sxRowCls(i === pickRow), icCls: sxIcCls(i === pickRow), pick: () => set({ row: i }) }; }) }));
  const digestLines = unreadNotes.map((n) => n.pre + n.strong + n.post);
  const digest = {
    instant: { badge: 'Gửi ngay', show: true, subject: '[MiraiKobo] Lê Minh Tâm nhắc tên bạn ở YC-0393', lead: 'có một thông báo mới:', lines: digestLines.slice(0, 1) },
    daily: { badge: 'Hằng ngày · 17:00', show: true, subject: '[MiraiKobo] ' + unreadNotes.length + ' thông báo chưa đọc', lead: 'đây là các thông báo bạn chưa đọc tính đến 17:00 hôm nay, 04/12:', lines: digestLines },
    weekly: { badge: 'Thứ Sáu · 17:00', show: true, subject: '[MiraiKobo] Tóm tắt tuần 30/11–04/12: ' + (unreadNotes.length + 9) + ' thông báo', lead: 'tuần này có những việc sau chưa xem:', lines: digestLines.concat(['và 9 thông báo khác trong tuần']) },
    never: { badge: 'Không gửi', show: false, subject: '', lead: 'Bạn đã tắt email. Thông báo vẫn hiện trong ứng dụng; thông báo về hồ sơ luôn hiện trong ứng dụng.', lines: [] }
  }[freq];
  return {
    nav: NAV,
    panelTitle: settings ? 'Cài đặt thông báo' : 'Thông báo',
    gearLabel: settings ? 'Quay lại thông báo' : 'Cài đặt thông báo',
    gearIcon: settings ? I.back : I.gear,
    settingsOpen: settings, listMode: !settings,
    toggleSettings: () => set({ settings: !settings }),
    hasUnread: unreadCount > 0, unreadCount,
    ntabs: [['all', 'Tất cả'], ['unread', 'Chưa đọc']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => set({ tab: id }) })),
    markAll: () => { const r = {}; NOTES.forEach((n) => { r[n.id] = true; }); set({ read: r }); },
    groups: days.map((g) => ({ label: g.label, items: g.items.map((n) => ({ ...n, unread: isUnread(n), hasQuote: !!n.quote, svg: NT_SVG[n.icCls], icCls: 'w-7 h-7 inline-flex items-center justify-center text-xs font-semibold flex-none ' + NT_IC[n.icCls], cls: ntItemCls(isUnread(n)), pick: () => set({ read: { ...read, [n.id]: true } }) })) })),
    noItems: list.length === 0, cleared,
    clearOpen: !!s.clearDlg, askClear: () => set({ clearDlg: true }), closeClear: () => set({ clearDlg: false }), doClear: () => set({ clearDlg: false, cleared: true }),
    matrix: MATRIX.map((m) => ({ ...m, lock: !!m.lock, free: !m.lock, aApp: 'Trong ứng dụng: ' + m.label, aMail: 'Email: ' + m.label, aTeams: 'Teams: ' + m.label })),
    freqs: FREQ.map(([id, label]) => ({ label, on: id === freq, cls: id === freq ? 'on' : '', pick: () => set({ freq: id }) })),
    freqNote: FREQ_NOTE[freq],
    queries: [['room', 'phòng họp'], ['yc', 'YC-0393'], ['late', 'quá hạn'], ['salary', 'lương']].map(([id, label]) => ({ label, on: id === qk, pick: () => set({ q: id, row: 0 }) })),
    query: res.q, hasQuery: !!res.q, noQuery: !res.q,
    clearQuery: () => set({ q: 'none', row: 0 }),
    showWelcome: qk === 'none', showResults: res.groups.length > 0, showEmpty: !!res.q && res.groups.length === 0,
    recent: RECENT.map((r, i) => ({ ...r, cls: sxRowCls(i === pickRow), icCls: sxIcCls(i === pickRow), pick: () => set({ row: i }) })),
    results,
    footNote: qk === 'none' ? 'Gõ để tìm mục menu, trang, bảng, dòng, hồ sơ, người' : (res.groups.length ? k + ' kết quả bạn được xem' : 'Đã lọc theo quyền của bạn'),
    digest: { ...digest, hide: !digest.show }
  };
}

const HELP = (
  <>
    <p>Màn này gộp hai phần mở từ thanh trên cùng: bảng thông báo (biểu tượng chuông) và hộp tìm kiếm chung (Ctrl K).</p>
    <h3>Thông báo</h3>
    <ul>
      <li>Mỗi người chỉ thấy thông báo của mình. Bấm một thông báo để đánh dấu đã đọc và mở đối tượng.</li>
      <li>Chọn kênh cho từng loại thông báo trong Cài đặt thông báo. Thông báo trong ứng dụng về hồ sơ không tắt được.</li>
      <li>Email gom thông báo chưa đọc theo nhịp đã chọn, gửi từ MiraiKobo (thư tự động).</li>
    </ul>
    <h3>Tìm kiếm</h3>
    <p>Tìm mục menu, trang, bảng, dòng, hồ sơ, người. Kết quả chỉ gồm những gì bạn có quyền xem; trường ẩn hoặc nhạy cảm không tìm được.</p>
  </>
);
const KBD = 'inline-flex items-center justify-center min-w-5 h-5 px-1 border border-line-strong rounded-sm bg-white text-xs text-subtle font-mono';
const Kbd = ({ children, label }) => <kbd className={KBD} aria-label={label}>{children}</kbd>;

export default function Notifications() {
  const { nav, panelTitle, hasUnread, unreadCount, gearLabel, toggleSettings, settingsOpen, gearIcon, listMode, ntabs, markAll, groups, noItems, cleared, clearOpen, askClear, closeClear, doClear, matrix, freqs, freqNote, queries, hasQuery, query, clearQuery, noQuery, showWelcome, recent, showResults, results, showEmpty, footNote, digest } = useNotifications();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader title="Thông báo và tìm kiếm" help={HELP} />
          <div className="grid grid-cols-[400px_minmax(0,1fr)] gap-6 items-start">
            <section className="border border-line rounded-lg bg-white shadow-pop flex flex-col overflow-hidden" aria-label="Thông báo">
              <div className="flex items-center gap-2 h-12 px-4 border-b border-line">
                {settingsOpen ? (
                  <button className="icon-btn -ml-1" type="button" aria-label={gearLabel} onClick={toggleSettings}><Icon d={gearIcon} size={16} /></button>
                ) : (
                  <Icon d={I.bell} size={16} className="text-subtle" />
                )}
                <h2 className="m-0 text-base font-semibold text-strong">{panelTitle}</h2>
                {hasUnread && listMode ? (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-xs font-semibold tabular-nums" aria-label={`${unreadCount} chưa đọc`}>{unreadCount}</span>
                ) : null}
                <span className="grow" />
                {listMode ? (
                  <button className="icon-btn" type="button" aria-label={gearLabel} onClick={toggleSettings} aria-pressed={settingsOpen}><Icon d={gearIcon} size={16} /></button>
                ) : null}
              </div>
              {listMode ? (
                <>
                  <div className="flex gap-2 items-center px-4 py-2.5">
                    <div className="segmented w-44" role="radiogroup" aria-label="Lọc thông báo">
                      {(ntabs || []).map((t) => (
                        <button key={t.label} className={t.cls} type="button" role="radio" aria-checked={t.on} onClick={t.pick}>{t.label}</button>
                      ))}
                    </div>
                    <span className="grow" />
                    <button className="btn ghost sm" type="button" onClick={markAll} disabled={!hasUnread}>Đánh dấu đã đọc hết</button>
                  </div>
                  <div className="flex items-center gap-2 mx-4 mb-1 px-2.5 h-8 rounded-md bg-primary-50 text-primary text-xs" role="status">
                    <Icon d={I.refresh} size={14} />
                    <span className="grow">Có thông báo mới</span>
                    <button className="link text-xs min-h-0" type="button">Làm mới</button>
                  </div>
                  {(groups || []).map((gr) => (
                    <Fragment key={gr.label}>
                      <div className={GROUP_LBL}>{gr.label}</div>
                      {(gr.items || []).map((n) => (
                        <button key={n.id} className={n.cls} type="button" onClick={n.pick}>
                          <span className={n.icCls} aria-hidden="true">{n.svg ? <Icon d={n.svg} size={15} stroke={2} /> : n.ic}</span>
                          <span className="min-w-0 text-sm leading-normal text-fg">
                            <span>{n.pre}</span><b className="font-semibold text-strong">{n.strong}</b><span>{n.post}</span>
                            {n.hasQuote ? (
                              <span className="block mt-1 pl-2.5 border-l-2 border-primary-200 text-xs text-subtle">{n.quote}</span>
                            ) : null}
                            <span className="block mt-0.5 text-xs text-muted">{n.time} · {n.where}</span>
                          </span>
                          {n.unread ? <span className="w-2 h-2 rounded-full bg-primary mt-1.5" aria-label="Chưa đọc" /> : <span />}
                        </button>
                      ))}
                    </Fragment>
                  ))}
                  {noItems ? (
                    <EmptyState icon={I.bell} title={cleared ? "Không có thông báo nào" : "Không còn thông báo chưa đọc"} compact>
                      Chúng tôi sẽ báo khi có người nhắc tên bạn, hồ sơ chờ duyệt hoặc luồng tự động gặp lỗi.
                    </EmptyState>
                  ) : null}
                  <div className="flex gap-2 items-center px-4 py-2 mt-1 border-t border-line">
                    <button className="btn ghost sm text-muted" type="button" onClick={askClear} disabled={cleared}>Xóa hết</button>
                    <span className="grow" />
                    <button className="btn ghost sm" type="button" onClick={toggleSettings}>Cài đặt thông báo</button>
                  </div>
                </>
              ) : null}
              {settingsOpen ? (
                <>
                  <table className="table w-full table-card">
                    <thead>
                      <tr>
                        <th className="text-left">Loại thông báo</th>
                        <th className="text-center w-21">Trong ứng dụng</th>
                        <th className="text-center w-14">Email</th>
                        <th className="text-center w-14">Teams</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(matrix || []).map((m) => (
                        <tr key={m.label}>
                          <td>{m.label}</td>
                          <td className="text-center">
                            {m.lock ? (
                              <span className="inline-flex items-center gap-1 text-xs text-muted">Luôn bật<HelpTip>Thông báo trong ứng dụng về hồ sơ không tắt được.</HelpTip></span>
                            ) : (
                              <input className="cb align-middle" type="checkbox" readOnly checked={m.app} aria-label={m.aApp} />
                            )}
                          </td>
                          <td className="text-center"><input className="cb align-middle" type="checkbox" readOnly checked={m.mail} aria-label={m.aMail} /></td>
                          <td className="text-center"><input className="cb align-middle" type="checkbox" readOnly checked={m.teams} aria-label={m.aTeams} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="af m-0 px-4 py-3 border-t border-line">
                    <span className="af-label">Gửi email</span>
                    <div className="segmented" role="radiogroup" aria-label="Nhịp gửi email">
                      {(freqs || []).map((f) => (
                        <button key={f.label} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>{f.label}</button>
                      ))}
                    </div>
                    <span className="af-hint">{freqNote}</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-3 border-t border-line">
                    <button className="btn" type="button" onClick={toggleSettings}>Quay lại</button>
                    <span className="grow" />
                    <button className="btn primary" type="button">Lưu cài đặt</button>
                  </div>
                </>
              ) : null}
            </section>
            <div className="flex flex-col gap-4 min-w-0">
              <section className="flex flex-col gap-3" aria-label="Tìm kiếm">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className={H + " inline-flex items-center gap-1.5"}>Tìm kiếm <Kbd>Ctrl</Kbd><Kbd>K</Kbd></h2>
                  <span className="grow" />
                  <span className="text-xs text-muted">Tìm gần đây</span>
                  <div className="flex gap-1.5 items-center flex-wrap">
                    {(queries || []).map((q) => (
                      <button key={q.label} className={`btn sm${q.on ? " bg-primary-50 text-primary border-primary-200" : ""}`} type="button" onClick={q.pick} aria-pressed={q.on}>{q.label}</button>
                    ))}
                  </div>
                </div>
                <div className="w-full max-w-160 mx-auto border border-line rounded-lg bg-white shadow-pop overflow-hidden flex flex-col" role="dialog" aria-label="Tìm kiếm">
                  <div className="flex gap-2.5 items-center h-12 px-4 border-b border-line text-base">
                    <Icon d={IC.search} size={17} className="text-muted" />
                    {hasQuery ? (
                      <>
                        <span className="flex-1 text-strong">{query}</span>
                        <button className="icon-btn" type="button" aria-label="Xóa nội dung tìm" onClick={clearQuery}><Icon d={IC.x} size={14} stroke={2} /></button>
                      </>
                    ) : null}
                    {noQuery ? <span className="flex-1 text-muted">Tìm mọi thứ…</span> : null}
                    <Kbd>Esc</Kbd>
                  </div>
                  <div className="py-1.5 max-h-130 overflow-auto">
                    {showWelcome ? (
                      <>
                        <div className={GROUP_LBL}>Xem gần đây</div>
                        {(recent || []).map((r) => (
                          <button key={r.t} className={r.cls} type="button" onClick={r.pick}>
                            <span className={r.icCls}><Icon d={r.d} size={15} /></span>
                            <span className="min-w-0"><span className="block text-sm text-strong truncate">{r.t}</span><span className="block text-xs text-muted truncate">{r.s}</span></span>
                            <span className="text-xs text-muted">{r.when}</span>
                          </button>
                        ))}
                      </>
                    ) : null}
                    {showResults ? (
                      <>
                        {(results || []).map((g) => (
                          <Fragment key={g.label}>
                            <div className={GROUP_LBL}>{g.label} · {g.count}</div>
                            {(g.items || []).map((r, i_r) => (
                              <button key={i_r} className={r.cls} type="button" onClick={r.pick} aria-current={r.on || undefined}>
                                <span className={r.icCls}><Icon d={r.d} size={15} /></span>
                                <span className="min-w-0"><span className="block text-sm text-strong truncate">{r.a}<mark className="bg-primary-100 text-strong rounded-sm px-px">{r.hit}</mark>{r.b}</span><span className="block text-xs text-muted truncate">{r.s}</span></span>
                                <span className="text-xs text-muted">{r.kind}</span>
                              </button>
                            ))}
                          </Fragment>
                        ))}
                      </>
                    ) : null}
                    {showEmpty ? (
                      <EmptyState icon={IC.search} title={`Không tìm thấy kết quả cho “${query}”`} compact>Kết quả chỉ gồm những gì bạn có quyền xem.</EmptyState>
                    ) : null}
                  </div>
                  <div className="flex gap-4 items-center h-10 px-4 border-t border-line text-xs text-muted bg-subtle-bg">
                    <span className="inline-flex items-center gap-1"><Kbd label="Mũi tên lên">↑</Kbd><Kbd label="Mũi tên xuống">↓</Kbd> Di chuyển</span>
                    <span className="inline-flex items-center gap-1"><Kbd label="Enter">↵</Kbd> Mở</span>
                    <span className="inline-flex items-center gap-1"><Kbd>Esc</Kbd> Đóng</span>
                    <span className="grow" />
                    <span>{footNote}</span>
                  </div>
                </div>
              </section>
              <section className="border border-line rounded-lg bg-white overflow-hidden" aria-label="Bản tin email">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                  <h2 className={H + " flex-1"}>Bản tin qua email</h2>
                  <span className="chip chip-info">{digest.badge}</span>
                </div>
                {digest.show ? (
                  <>
                    <dl className="m-0 px-4 py-2 grid grid-cols-[64px_minmax(0,1fr)] gap-x-2 gap-y-0.5 bg-subtle-bg border-b border-line text-xs">
                      <dt className="text-muted">Từ</dt><dd className="m-0 text-fg">MiraiKobo (thư tự động)</dd>
                      <dt className="text-muted">Tiêu đề</dt><dd className="m-0 text-fg font-medium">{digest.subject}</dd>
                    </dl>
                    <div className="px-4 py-3 text-sm leading-relaxed text-fg">
                      Chào chị Thu Hà, {digest.lead}
                      <ul className="mt-1.5 mb-0 pl-4.5">
                        {(digest.lines || []).map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                      <p className="mt-2 mb-0"><a className="link" href="#">Mở trung tâm thông báo</a> · <a className="link" href="#">Đổi nhịp gửi</a></p>
                    </div>
                  </>
                ) : null}
                {digest.hide ? <p className="m-0 px-4 py-3 text-sm text-muted">{digest.lead}</p> : null}
              </section>
            </div>
          </div>
          <ConfirmDialog open={clearOpen} title="Xóa hết thông báo?" confirm="Xóa hết" danger onConfirm={doClear} onClose={closeClear}>
            <p className="m-0">Mọi thông báo của bạn sẽ bị xóa. Không hoàn tác được.</p>
          </ConfirmDialog>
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
