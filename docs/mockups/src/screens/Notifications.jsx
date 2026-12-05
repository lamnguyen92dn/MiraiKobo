import { Fragment } from "react";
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
  row: "M4 9h16M4 15h16M4 5h16v14H4z",
  field: "M4 6h16M4 12h10M4 18h6",
  view: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  back: "M15 18l-6-6 6-6"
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
const FONT_INHERIT = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
const ntItemCls = (unread) => `grid grid-cols-[36px_minmax(0,1fr)_10px] gap-2.5 items-start w-full py-2.5 px-4 border-0 ${FONT_INHERIT} text-inherit text-left cursor-pointer `
  + (unread ? 'bg-[#f6f8fd] hover:bg-[#eef2fb]' : 'bg-transparent hover:bg-[#f7f8fa]');
const NT_IC = { person: 'bg-[#e8edf8] text-primary', sys: 'bg-[#eef0f3] text-[#4b5563]', bad: 'bg-[#fde7e7] text-[#a12a2a]', wait: 'bg-[#fdf1dc] text-[#8a5300]' };
const sxRowCls = (on) => `grid grid-cols-[30px_minmax(0,1fr)_auto] gap-2.5 items-center w-full py-2 px-4 border-0 ${FONT_INHERIT} text-inherit text-left cursor-pointer `
  + (on ? 'bg-[#f2f5fc]' : 'bg-transparent hover:bg-[#f7f8fa]');
const sxIcCls = (on) => 'size-7.5 rounded-lg inline-flex items-center justify-center ' + (on ? 'bg-primary text-white' : 'bg-[#eef0f3] text-[#4b5563]');
const MX_HEAD = 'text-[11.5px] text-muted font-semibold text-center';
const MX_CELL = 'flex justify-center';

function useNotifications() {
  const [state, setState] = useMergeState(() => ({}));
  
  const s = state || {};
  const tab = s.tab || 'all';
  const read = s.read || {};
  const settings = !!s.settings;
  const freq = s.freq || 'daily';
  const qk = s.q === undefined ? 'late' : s.q;
  const pickRow = s.row === undefined ? 0 : s.row;
  const set = (patch) => setState(patch);
  const isUnread = (n) => n.unread && !read[n.id];
  const list = ORDER.map((id) => NOTES.find((n) => n.id === id)).filter((n) => tab === 'all' || isUnread(n));
  const days = [];
  list.forEach((n) => { let g = days.find((d) => d.label === n.day); if (!g) { g = { label: n.day, items: [] }; days.push(g); } g.items.push(n); });
  const unreadCount = NOTES.filter(isUnread).length;
  const res = RESULTS[qk];
  let k = 0;
  const results = res.groups.map((g) => ({ label: g.label, count: g.items.length, items: g.items.map((r) => { const i = k++; return { ...r, cls: sxRowCls(i === pickRow), icCls: sxIcCls(i === pickRow), pick: () => set({ row: i }) }; }) }));
  const unreadNotes = NOTES.filter(isUnread);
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
    groups: days.map((g) => ({ label: g.label, items: g.items.map((n) => ({ ...n, unread: isUnread(n), hasQuote: !!n.quote, icCls: 'size-9 rounded-full inline-flex items-center justify-center text-[12.5px] font-bold flex-none ' + NT_IC[n.icCls], cls: ntItemCls(isUnread(n)), pick: () => set({ read: { ...read, [n.id]: true } }) })) })),
    noItems: list.length === 0,
    matrix: MATRIX.map((m) => ({ ...m, lock: !!m.lock, free: !m.lock, aApp: 'Trong ứng dụng: ' + m.label, aMail: 'Email: ' + m.label, aTeams: 'Teams: ' + m.label })),
    freqs: FREQ.map(([id, label]) => ({ label, on: id === freq, cls: id === freq ? 'on' : '', pick: () => set({ freq: id }) })),
    freqNote: FREQ_NOTE[freq],
    queries: [['room', 'phòng họp'], ['yc', 'YC-0393'], ['late', 'quá hạn'], ['salary', 'lương']].map(([id, label]) => ({ label, cls: 'btn sm' + (id === qk ? ' primary' : ''), pick: () => set({ q: id, row: 0 }) })),
    query: res.q, hasQuery: !!res.q, noQuery: !res.q,
    clearQuery: () => set({ q: 'none', row: 0 }),
    showWelcome: qk === 'none', showResults: res.groups.length > 0, showEmpty: !!res.q && res.groups.length === 0,
    recent: RECENT.map((r, i) => ({ ...r, cls: sxRowCls(i === pickRow), icCls: sxIcCls(i === pickRow), pick: () => set({ row: i }) })),
    results,
    footNote: qk === 'none' ? 'Gõ để tìm mục menu, trang, bảng, dòng, hồ sơ, người' : (res.groups.length ? k + ' kết quả bạn được xem' : 'Đã lọc theo quyền của bạn'),
    digest: { ...digest, hide: !digest.show }
  };
}

export default function Notifications() {
  const { nav, panelTitle, hasUnread, unreadCount, gearLabel, toggleSettings, settingsOpen, gearIcon, listMode, ntabs, markAll, groups, noItems, matrix, freqs, freqNote, queries, hasQuery, query, clearQuery, noQuery, showWelcome, recent, showResults, results, showEmpty, footNote, digest } = useNotifications();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head mb-0"><div><h1>Thông báo và tìm kiếm</h1></div></header>
          <div className="grid grid-cols-[430px_minmax(0,1fr)] gap-4.5 items-start">
            <section className="border border-line-strong rounded-2xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.10)] flex flex-col overflow-hidden" aria-label="Thông báo">
              <div className="flex items-center gap-2 pt-3.5 px-4 pb-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" />
                </svg>
                <h3 className="m-0 text-[16px]">{panelTitle}</h3>
                {hasUnread ? (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 py-0 px-1.5 rounded-full bg-primary text-white text-[11.5px] font-bold">{unreadCount}</span>
                ) : null}
                <span className="grow" />
                {" "}
                <button className="icon-btn w-8 h-8" type="button" aria-label={gearLabel} onClick={toggleSettings} aria-pressed={settingsOpen}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={gearIcon} />
                  </svg>
                </button>
              </div>
              {listMode ? (
                <>
                  <div className="flex gap-2 items-center pt-0 pb-2 px-4">
                    <div className="segmented two max-w-55" role="radiogroup" aria-label="Lọc thông báo">
                      {(ntabs || []).map((t, i_t) => (
                        <button key={i_t} className={t.cls} type="button" role="radio" aria-checked={t.on} onClick={t.pick}>{t.label}</button>
                      ))}
                    </div>
                    <span className="grow" />
                    {" "}
                    <button className="link text-[13px] min-h-0" type="button" onClick={markAll}>Đánh dấu đã đọc hết</button>
                  </div>
                  <div className="mt-0 mb-2 mx-4 py-1.75 px-2.5 rounded-[10px] bg-[#f2f5fc] text-primary text-[12.5px] flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
                    </svg>
                    <span>Có thông báo mới</span>
                    <span className="grow" />
                    <button className="link text-[12.5px] min-h-0" type="button">Làm mới</button>
                  </div>
                  {(groups || []).map((gr, i_gr) => (
                    <Fragment key={i_gr}>
                      <div className="pt-2 pb-1 px-4 text-[10.5px] tracking-[.08em] font-bold text-[#9aa1ad] uppercase">{gr.label}</div>
                      {(gr.items || []).map((n, i_n) => (
                        <Fragment key={i_n}>
                          {" "}
                          <button className={n.cls} type="button" onClick={n.pick}>
                            <span className={n.icCls}>{n.ic}</span>
                            {" "}
                            <span className="text-[13px] leading-[1.5] text-fg">
                              <span>{n.pre}</span>
                              <b className="font-semibold text-strong">{n.strong}</b>
                              <span>{n.post}</span>
                              {" "}
                              {n.hasQuote ? (
                                <span className="block mt-1 py-1.5 px-2.5 border-l-3 border-l-[#c9d3ea] bg-white rounded-[0_8px_8px_0] text-[12.5px] text-[#4b5563]">{n.quote}</span>
                              ) : null}
                              {" "}
                              <span className="block mt-0.75 text-[11.5px] text-[#9aa1ad]">{n.time} · {n.where}</span>
                            </span>
                            {" "}
                            {n.unread ? (
                              <span className="w-2 h-2 rounded-full bg-primary mt-1.5" aria-label="Chưa đọc" />
                            ) : null}
                          </button>
                          {" "}
                        </Fragment>
                      ))}
                      {" "}
                    </Fragment>
                  ))}
                  {noItems ? (
                    <div className="empty py-6 px-4">
                      <div>
                        <b>Không còn thông báo chưa đọc</b>
                        <small>Chúng tôi sẽ báo khi có người nhắc tên bạn, hồ sơ chờ duyệt hoặc luồng tự động gặp lỗi.</small>
                      </div>
                    </div>
                  ) : null}
                  <div className="flex gap-2 items-center py-2.5 px-4 border-t border-t-line">
                    <button className="link text-[13px] min-h-0 text-muted" type="button">Xóa hết</button>
                    <span className="grow" />
                    <button className="link text-[13px] min-h-0" type="button" onClick={toggleSettings}>Cài đặt thông báo</button>
                  </div>
                </>
              ) : null}
              {settingsOpen ? (
                <div className="pt-1 pb-4 px-4 flex flex-col gap-3.5">
                  <p className="small muted m-0">Chọn kênh cho từng loại thông báo. Thông báo trong ứng dụng về hồ sơ không tắt được.</p>
                  <div className="grid grid-cols-[minmax(0,1fr)_74px_54px_54px] gap-y-1.5 gap-x-2 items-center text-[13px]">
                    <span />
                    <span className={MX_HEAD}>Trong ứng dụng</span>
                    <span className={MX_HEAD}>Email</span>
                    <span className={MX_HEAD}>Teams</span>
                    {" "}
                    {(matrix || []).map((m, i_m) => (
                      <Fragment key={i_m}>
                        {" "}
                        <span>{m.label}</span>
                        {" "}
                        <span className={MX_CELL}>
                          {m.lock ? (
                            <small className="muted">Luôn bật</small>
                          ) : null}
                          {m.free ? (
                            <input type="checkbox" readOnly checked={m.app} aria-label={m.aApp} />
                          ) : null}
                        </span>
                        {" "}
                        <span className={MX_CELL}><input type="checkbox" readOnly checked={m.mail} aria-label={m.aMail} /></span>
                        {" "}
                        <span className={MX_CELL}><input type="checkbox" readOnly checked={m.teams} aria-label={m.aTeams} /></span>
                        {" "}
                      </Fragment>
                    ))}
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Gửi email</span>
                    <div className="segmented grid-cols-[repeat(4,1fr)]" role="radiogroup" aria-label="Nhịp gửi email">
                      {(freqs || []).map((f, i_f) => (
                        <button key={i_f} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>{f.label}</button>
                      ))}
                    </div>
                    <small className="muted">{freqNote}</small>
                  </div>
                  <div className="actions-bar m-0">
                    <button className="btn" type="button" onClick={toggleSettings}>Quay lại</button>
                    <span className="grow" />
                    <button className="btn primary" type="button">Lưu cài đặt</button>
                  </div>
                </div>
              ) : null}
            </section>
            <div className="flex flex-col gap-4">
              <section aria-label="Tìm kiếm">
                <div className="row-between mb-2">
                  <h3 className="m-0">Tìm kiếm <span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">Ctrl</span> <span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">K</span></h3>
                  <div className="flex gap-1.5 items-center flex-wrap">
                    <small className="muted">Tìm gần đây:</small>
                    {(queries || []).map((q, i_q) => (
                      <button key={i_q} className={q.cls} type="button" onClick={q.pick}>{q.label}</button>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-[rgb(15_23_42_/_.22)] p-6.5 flex justify-center">
                  <div className="w-full max-w-160 rounded-2xl bg-white [box-shadow:0_24px_48px_rgb(16_24_40_/_.22)] overflow-hidden flex flex-col" role="dialog" aria-label="Tìm kiếm">
                    <div className="flex gap-2.5 items-center py-3.5 px-4 border-b border-b-line text-[15px]">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                      </svg>
                      {" "}
                      {hasQuery ? (
                        <>
                          <span className="flex-1 text-strong">{query}</span>
                          <button className="icon-btn w-7 h-7" type="button" aria-label="Xóa nội dung tìm" onClick={clearQuery}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                              <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                          </button>
                        </>
                      ) : null}
                      {" "}
                      {noQuery ? (
                        <span className="flex-1 text-[#9aa1ad]">Tìm mọi thứ…</span>
                      ) : null}
                      {" "}
                      <span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">Esc</span>
                    </div>
                    <div className="py-2 px-0 max-h-130 overflow-auto">
                      {showWelcome ? (
                        <>
                          <div className="pt-2 pb-1 px-4 text-[10.5px] tracking-[.08em] font-bold text-[#9aa1ad] uppercase">Xem gần đây</div>
                          {(recent || []).map((r, i_r) => (
                            <Fragment key={i_r}>
                              {" "}
                              <button className={r.cls} type="button" onClick={r.pick}>
                                <span className={r.icCls}>
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d={r.d} />
                                  </svg>
                                </span>
                                <span><span className="text-[13.5px] text-strong">{r.t}</span><span className="block text-[12px] text-muted">{r.s}</span></span>
                                <small className="muted">{r.when}</small>
                              </button>
                              {" "}
                            </Fragment>
                          ))}
                          {" "}
                        </>
                      ) : null}
                      {showResults ? (
                        <>
                          {(results || []).map((g, i_g) => (
                            <Fragment key={i_g}>
                              <div className="pt-2 pb-1 px-4 text-[10.5px] tracking-[.08em] font-bold text-[#9aa1ad] uppercase">{g.label} · {g.count}</div>
                              {(g.items || []).map((r, i_r) => (
                                <Fragment key={i_r}>
                                  {" "}
                                  <button className={r.cls} type="button" onClick={r.pick}>
                                    <span className={r.icCls}>
                                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d={r.d} />
                                      </svg>
                                    </span>
                                    <span><span className="text-[13.5px] text-strong">{r.a}<mark className="bg-[#fdf1dc] text-strong rounded-[3px] py-0 px-px">{r.hit}</mark>{r.b}</span><span className="block text-[12px] text-muted">{r.s}</span></span>
                                    <small className="muted">{r.kind}</small>
                                  </button>
                                  {" "}
                                </Fragment>
                              ))}
                              {" "}
                            </Fragment>
                          ))}
                          {" "}
                        </>
                      ) : null}
                      {showEmpty ? (
                        <div className="py-7 px-5 text-center flex flex-col gap-1.5 items-center">
                          <b className="text-strong">Không tìm thấy kết quả cho “{query}”</b>
                          <small className="muted">Kết quả chỉ gồm những gì bạn có quyền xem.</small>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex gap-3.5 items-center py-2.5 px-4 border-t border-t-line text-[12px] text-muted bg-[#fafbfc]">
                      <span><span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">↑</span> <span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">↓</span> Di chuyển</span>
                      <span><span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">↵</span> Mở</span>
                      <span><span className="inline-flex items-center justify-center min-w-5.5 h-5 py-0 px-1.25 border border-[#d5dbe6] [border-bottom-width:2px] rounded-md bg-white text-[11px] text-[#4b5563] font-mono">Esc</span> Đóng</span>
                      <span className="grow" />
                      <span>{footNote}</span>
                    </div>
                  </div>
                </div>
              </section>
              <section className="card flex flex-col gap-2.5" aria-label="Bản tin email">
                <div className="row-between"><h3 className="m-0">Bản tin qua email</h3><span className="chip chip-info">{digest.badge}</span></div>
                {digest.show ? (
                  <div className="border border-line-strong rounded-xl overflow-hidden bg-white">
                    <div className="py-2.5 px-3.5 bg-[#fafbfc] border-b border-b-line text-[12.5px] text-[#4b5563] leading-[1.6]"><b>Từ:</b> MiraiKobo (thư tự động)<br /><b>Tiêu đề:</b> {digest.subject}</div>
                    <div className="py-3 px-3.5 text-[13px] leading-[1.6]">
                      Chào chị Thu Hà, {digest.lead}{" "}
                      <ul className="mt-1.5 mx-0 mb-0 pl-4.5">
                        {(digest.lines || []).map((l, i_l) => (
                          <li key={i_l}>{l}</li>
                        ))}
                      </ul>
                      <p className="mt-2 mb-0 mx-0"><a href="#">Mở trung tâm thông báo</a> · <a href="#">Đổi nhịp gửi</a></p>
                    </div>
                  </div>
                ) : null}
                {digest.hide ? (
                  <p className="small muted m-0">{digest.lead}</p>
                ) : null}
              </section>
            </div>
          </div>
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
