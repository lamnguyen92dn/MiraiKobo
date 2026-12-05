import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  chat: "M4 5h16v11H8l-4 4z",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  layers: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5"
};
const ACTIVE = 'src';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('access', 'Quyền truy cập', 'key'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file'), it('gv', 'Giao việc', 'task', '#/GvInterface')] },
  { label: 'Dữ liệu', items: [it('src', 'Nguồn dữ liệu', 'db', '#/Main'), it('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
  { label: 'Quản trị', items: [it('store', 'Kho tính năng', 'store', '#/FeatureStore'), it('packs', 'Quản lý gói', 'layers', '#/PackManage'), it('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), it('gvadmin', 'Quản trị Giao việc', 'sliders', '#/GvAdmin'), it('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), it('menu', 'Cấu hình menu', 'menu', '#/MenuConfig'), it('acl', 'Phân quyền', 'shield'), it('log', 'Nhật ký', 'book')] }
];
const INTEG = [
  { label: 'Toàn công ty', items: [{ id: 'lct', name: 'Lịch công tác', host: 'lich_cong_tac', hint: 'Bearer · bí mật LCT_TOKEN · dùng cho toàn công ty, chỉ quản trị sửa được' }, { id: 'hrm', name: 'Cổng HRM', host: 'hrm_api', hint: 'Khóa API · bí mật HRM_API_KEY · dùng cho toàn công ty' }] },
  { label: 'Riêng gói Đặt phòng họp', items: [{ id: 'tbi', name: 'Danh mục thiết bị', host: 'thiet_bi_api', hint: 'Không xác thực · chỉ gói Đặt phòng họp dùng' }] }
];
const ALL_INTEG = INTEG.flatMap((g) => g.items);
const PARAMS = [
  { k: 'from', type: 'Ngày', test: '07/12/2026', ph: '' },
  { k: 'to', type: 'Ngày', test: '11/12/2026', ph: '' },
  { k: 'room', type: 'Văn bản', test: '', ph: 'Trống: mọi phòng' }
];
const MODES = [['live', 'Đọc trực tiếp', 'Gọi API mỗi lần xem, nhớ đệm 60 giây. Hợp dữ liệu đổi liên tục như lịch công tác.'], ['sync', 'Đồng bộ 15 phút', 'Chép vào bảng của hệ thống theo lịch. Dùng khi API chậm hoặc giới hạn số lần gọi.'], ['once', 'Nhập một lần', 'Chép một lần thành bảng nội bộ, không gọi API nữa.']];
const F = (p, t, role, opts) => ({ p, t, role, note: '', ...(opts || {}) });
const SCHEMA = [
  F('data[].id', 'Văn bản', 'Mã (khóa)', { key: 1, roleCls: 'chip chip-info' }),
  F('data[].title', 'Văn bản', 'Tiêu đề'),
  F('data[].start', 'Ngày giờ', 'Bắt đầu'),
  F('data[].end', 'Ngày giờ', 'Kết thúc'),
  F('data[].room.name', 'Văn bản', 'Địa điểm'),
  F('data[].status', '2 giá trị', 'Trạng thái', { note: 'confirmed → Đã xác nhận · tentative → Chờ xác nhận' }),
  F('data[].attendees', 'Danh sách mã', 'Gợi ý: liên kết Nhân sự', { off: 1, roleCls: 'chip chip-warn' })
];
const EV = [
  { t: 'Giao ban tuần phòng PTPM', day: 'T2', date: '07/12', time: '08:00–09:00', room: 'Phòng họp 3A', ok: true },
  { t: 'Rà soát hợp đồng bảo trì', day: 'T2', date: '07/12', time: '14:00–15:30', room: 'Phòng họp 2B', ok: false },
  { t: 'Đào tạo an toàn thông tin', day: 'T3', date: '08/12', time: '09:00–11:00', room: 'Hội trường', ok: true },
  { t: 'Họp triển khai phần mềm HRM', day: 'T4', date: '09/12', time: '13:30–15:00', room: 'Phòng họp 3A', ok: true },
  { t: 'Tiếp đoàn khảo sát', day: 'T5', date: '10/12', time: '10:00–11:00', room: 'Phòng khách tầng 1', ok: false },
  { t: 'Tổng kết tháng 12', day: 'T6', date: '11/12', time: '15:00–16:30', room: 'Hội trường', ok: true }
].map((e, i) => ({ ...e, chipCls: e.ok ? 'chip chip-ok' : 'chip chip-warn', chipText: e.ok ? 'Đã xác nhận' : 'Chờ xác nhận', listCls: i === 0 ? 'on' : '' }));
const DAYS = [['Thứ Hai', '07/12', 'T2'], ['Thứ Ba', '08/12', 'T3'], ['Thứ Tư', '09/12', 'T4'], ['Thứ Năm', '10/12', 'T5'], ['Thứ Sáu', '11/12', 'T6']]
  .map(([label, date, k]) => ({ label, date, ev: EV.filter((e) => e.day === k) }));
const VIEWS = [
  { id: 'table', label: 'Lưới', desc: 'Lọc, sắp xếp, xuất tệp', d: I.table },
  { id: 'cards', label: 'Thẻ', desc: 'Gọn, hợp màn hình hẹp', d: I.grid },
  { id: 'calendar', label: 'Lịch tuần', desc: 'Theo trường Bắt đầu, Kết thúc', d: I.cal },
  { id: 'detail', label: 'Danh sách và chi tiết', desc: 'Xem từng bản ghi', d: I.list }
];
const B = (pairs) => pairs.map(([k, v]) => ({ k, v }));
const USES = [
  { kind: 'Trang', d: I.grid, name: 'Lịch họp phòng PTPM', how: 'Phần tử Bảng “Lịch tuần này”', binds: B([['from', 'Bộ chọn tuần › ngày đầu'], ['to', 'Bộ chọn tuần › ngày cuối'], ['room', 'Tham số trang › phong']]), link: 'Mở trình dựng trang', href: '#/PageBuilder' },
  { kind: 'Luồng tự động', d: I.bolt, name: 'Nhắc họp sáng thứ Hai', how: 'Bước 2 · lặp theo từng phòng, gửi thông báo người tham dự', binds: B([['from', 'start_of_week(today())'], ['to', 'end_of_week(today())'], ['room', 'Bước 1 › Phòng họp › mã']]), link: 'Mở luồng', href: '#/Automations' },
  { kind: 'Trang của tôi', d: I.home, name: 'Tiện ích “Lịch tuần này”', how: 'Phòng PTPM ghim cho 46 người · người tham dự = người xem', binds: B([['from', 'Bộ lọc ngày của trang › từ'], ['to', 'Bộ lọc ngày của trang › đến'], ['room', 'Trống']]), link: 'Xem Trang của tôi', href: '#/Workspace' },
  { kind: 'Trợ lý', d: I.chat, name: 'Công cụ lich_cong_tac.tim', how: 'Chỉ đọc · chỉ trả bản ghi người hỏi được xem', binds: B([['from', 'Theo câu hỏi'], ['to', 'Theo câu hỏi'], ['room', 'Theo câu hỏi']]), link: 'Xem trong danh mục công cụ', href: '#' }
];

// Lớp Tailwind dùng chung của màn.
const SEC = "border-t border-t-line pt-3.5 flex flex-col gap-2.5 first:border-t-0 first:pt-0";
const DD_I = "flex gap-2 items-center py-1.75 px-2 border-0 rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] text-left cursor-pointer w-full";
const ddiCls = (on) => DD_I + (on ? " bg-[#f2f5fc] text-primary font-semibold" : " bg-transparent hover:bg-bg text-inherit [font-weight:inherit]");
const JT = "[font:12px/1.7_ui-monospace,SFMono-Regular,Menlo,monospace] whitespace-pre flex gap-2 items-center rounded-md pr-1.5";
const pickCls = (on) => "ml-auto [font-weight:inherit] [font-style:inherit] font-['Be_Vietnam_Pro',ui-sans-serif,system-ui,sans-serif] text-[11px] border rounded-full py-0 px-2 cursor-pointer leading-[18px] "
  + (on ? "bg-primary border-primary text-white" : "border-[#c9d3ea] bg-white text-primary");
const SCH = "grid grid-cols-[36px_minmax(0,1.2fr)_minmax(0,.8fr)_minmax(0,1.4fr)] gap-2 items-center py-1.75 px-1.5 border-b border-b-[#f0f1f4]";
const PRM = "grid grid-cols-[92px_104px_minmax(0,1fr)_28px] gap-1.5 items-center";

function useApiSource() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const integ = s.integ || 'lct';
  const integOpen = !!s.integOpen;
  const integNew = !!s.integNew;
  const auth = s.auth || 'bearer';
  const shareAll = !!s.shareAll;
  const rec = s.rec || 'list';
  const tested = s.tested === undefined ? true : s.tested;
  const tab = s.tab || 'resp';
  const expand = !!s.expand;
  const mode = s.mode || 'live';
  const view = s.view || 'calendar';
  const skip = s.skip || {};
  const cur = ALL_INTEG.find((x) => x.id === integ);
  const isList = rec === 'list';
  const L = (t, pad, extra) => ({ t, pad, cls: JT + (extra && extra.sel ? ' sel bg-[#eef3fc]' : ''), hasPick: !!(extra && extra.pick), pickLabel: extra && extra.pickLabel, pickCls: pickCls(extra && extra.on), pick: extra && extra.pick });
  const inList = isList;
  const lines = [
    L('{', 0, { sel: !isList, pick: () => setState({ rec: 'one' }), pickLabel: !isList ? 'Đang chọn: một bản ghi' : 'Chọn cả phản hồi', on: !isList }),
    L('"data": [', 14, { sel: inList, pick: () => setState({ rec: 'list' }), pickLabel: isList ? 'Đang chọn: danh sách 12' : 'Chọn danh sách', on: isList }),
    L('{', 28, { sel: inList }),
    L('"id": "EV-2026-1207-01",', 42, { sel: inList }),
    L('"title": "Giao ban tuần phòng PTPM",', 42, { sel: inList }),
    L('"start": "2026-12-07T08:00:00+07:00",', 42, { sel: inList }),
    L('"end": "2026-12-07T09:00:00+07:00",', 42, { sel: inList })
  ].concat(expand ? [
    L('"room": {', 42, { sel: inList }),
    L('"code": "P3A",', 56, { sel: inList }),
    L('"name": "Phòng họp 3A"', 56, { sel: inList }),
    L('},', 42, { sel: inList })
  ] : [L('"room": { … 2 khóa },', 42, { sel: inList })]).concat([
    L('"attendees": ["NV0047", "NV0203", "NV0158"],', 42, { sel: inList }),
    L('"status": "confirmed"', 42, { sel: inList }),
    L('},', 28, { sel: inList })
  ]).concat(expand ? [
    L('{', 28, { sel: inList }),
    L('"id": "EV-2026-1207-02",', 42, { sel: inList }),
    L('"title": "Rà soát hợp đồng bảo trì",', 42, { sel: inList }),
    L('"status": "tentative", …', 42, { sel: inList }),
    L('},', 28, { sel: inList }),
    L('… 10 bản ghi nữa', 28, { sel: inList })
  ] : [L('… 11 bản ghi nữa', 28, { sel: inList })]).concat([
    L('],', 14, { sel: inList }),
    L('"paging": { "page": 1, "size": 20, "total": 12 }', 14),
    L('}', 0)
  ]);
  const schema = SCHEMA.map((f) => {
    const on = f.key ? true : (skip[f.p] === undefined ? !f.off : !skip[f.p]);
    return { ...f, p: isList ? f.p : f.p.replace('data[].', 'data[0].'), on, key: !!f.key, roleCls: f.roleCls || '', aria: 'Dùng trường ' + f.p, toggle: () => setState({ skip: { ...skip, [f.p]: on } }) };
  });
  return {
    nav: NAV,
    integOpen, toggleInteg: () => setState({ integOpen: !integOpen }),
    integLabel: integNew ? 'Kết nối mới (chưa lưu)' : cur.name + ' · ' + cur.host,
    integCode: integNew ? 'thiet_bi_api' : cur.host,
    saveAsk: !!s.saveAsk, saved: !!s.saved && !s.saveAsk,
    askSave: () => setState({ saveAsk: true, saved: false }),
    cancelSave: () => setState({ saveAsk: false }),
    doSave: () => setState({ saveAsk: false, saved: true }),
    integGroups: INTEG.map((g) => ({ label: g.label, items: g.items.map((x) => ({ ...x, cls: ddiCls(x.id === integ && !integNew), pick: () => setState({ integ: x.id, integOpen: false, integNew: false }) })) })),
    newInteg: () => setState({ integNew: true, integOpen: false }),
    cancelNew: () => setState({ integNew: false }),
    integNewOpen: integNew, integSummary: !integNew, integHint: cur.hint,
    auths: [['none', 'Không'], ['bearer', 'Bearer'], ['key', 'Khóa API'], ['basic', 'Tài khoản']].map(([id, label]) => ({ label, on: id === auth, cls: id === auth ? 'on' : '', pick: () => setState({ auth: id }) })),
    authNeedsSecret: auth !== 'none',
    shareAll, toggleShare: () => setState({ shareAll: !shareAll }),
    params: PARAMS,
    recs: [['one', 'Một bản ghi', 'Cả phản hồi là một bản ghi. Hợp tiêu đề, văn bản, thẻ số liệu.'], ['list', 'Danh sách bản ghi', 'Một danh sách trong phản hồi. Hợp lưới, bảng, lịch, lặp lại.']].map(([id, label, desc]) => ({ label, desc, cls: 'pl-source-opt' + (id === rec ? ' on' : ''), pick: () => setState({ rec: id }) })),
    isList,
    modes: MODES.map(([id, label]) => ({ label, on: id === mode, cls: id === mode ? 'on' : '', pick: () => setState({ mode: id }) })),
    modeNote: MODES.find((m) => m[0] === mode)[2],
    tested, notTested: !tested,
    runTest: () => setState({ tested: true, tab: 'resp' }),
    recCount: isList ? '12 bản ghi' : '1 bản ghi',
    testTabs: [['resp', 'Phản hồi'], ['schema', 'Trường nhận diện được'], ['head', 'Tiêu đề phản hồi']].map(([id, label]) => ({ label, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabResp: tab === 'resp', tabSchema: tab === 'schema', tabHead: tab === 'head',
    expandLabel: expand ? 'Thu gọn' : 'Mở rộng',
    toggleExpand: () => setState({ expand: !expand }),
    lines,
    schema, fieldCount: schema.length, usedCount: schema.filter((f) => f.on).length,
    events: EV,
    days: DAYS,
    views: VIEWS.map((v) => ({ ...v, on: v.id === view, cls: 'mode-card' + (v.id === view ? ' on' : ''), pick: () => setState({ view: v.id }) })),
    isTable: view === 'table',
    isCards: view === 'cards',
    isCal: view === 'calendar',
    isDetail: view === 'detail',
    uses: USES
  };
}

export default function ApiSource() {
  const { nav, askSave, saveAsk, cancelSave, doSave, saved, integOpen, toggleInteg, integLabel, integGroups, newInteg, integSummary, integHint, integNewOpen, cancelNew, auths, authNeedsSecret, shareAll, toggleShare, integCode, params, recs, isList, modes, modeNote, notTested, runTest, tested, recCount, testTabs, tabResp, toggleExpand, expandLabel, lines, tabSchema, usedCount, fieldCount, schema, tabHead, views, isTable, isCards, events, isCal, days, isDetail, uses } = useApiSource();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Dữ liệu › Nguồn dữ liệu › API Lịch công tác</p>
              <h1 className="flex gap-2.5 items-center">API Lịch công tác <span className="chip chip-info text-[12px]">Dịch vụ dùng chung · 4 nơi dùng</span></h1>
              <p className="sub">Sửa lần cuối 04/12 08:51 bởi Trần Minh Quân</p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 8h12v12H8zM4 16V4h12" />
              </svg>
              Nhân bản
            </button>
            {" "}
            <button className="btn primary" type="button" onClick={askSave}>Lưu</button>
          </header>
          {saveAsk ? (
            <div className="banner warn items-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
              </svg>
              <span className="flex-1">
                <b>Lưu thay đổi?</b>
                {" Có hiệu lực ngay ở 4 nơi: trang “Lịch họp phòng PTPM”, luồng “Nhắc họp sáng thứ Hai”, tiện ích “Lịch tuần này”, công cụ trợ lý "}
                <span className="mono font-mono">lich_cong_tac.tim</span>
                .
              </span>
              <button className="btn sm" type="button" onClick={cancelSave}>Hủy</button>
              <button className="btn sm primary" type="button" onClick={doSave}>Lưu</button>
            </div>
          ) : null}
          {saved ? (
            <div className="banner ok">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-11" />
              </svg>
              <span>Đã lưu. 4 nơi dùng nhận cấu hình mới.</span>
            </div>
          ) : null}
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-start">
            <section className="card flex flex-col gap-3.5" aria-label="Cấu hình nguồn dữ liệu">
              <div className={SEC}>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
                  <div className="af m-0">
                    <span className="af-label">Tên</span>
                    <input className="input" defaultValue="Lịch công tác tuần" aria-label="Tên nguồn" readOnly />
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Hành động</span>
                    <div className="sel">
                      <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label="Hành động">
                        <span className="sel-val">Gọi HTTP · lấy dữ liệu (GET)</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <div className="af m-0">
                  <span className="af-label">Kết nối</span>
                  <div className="relative">
                    <div className="sel">
                      <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-expanded={integOpen} onClick={toggleInteg} aria-label="Chọn kết nối">
                        <span className="sel-val">{integLabel}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                    </div>
                    {integOpen ? (
                      <div className="absolute left-0 right-0 top-11 z-5 border border-line-strong rounded-xl bg-white shadow-[0_12px_32px_rgb(16_24_40_/_.14)] p-2 flex flex-col gap-0.5" role="listbox" aria-label="Kết nối">
                        {(integGroups || []).map((gr, i_gr) => (
                          <Fragment key={i_gr}>
                            <div className="nav-label pt-1 pb-0.5 px-2">{gr.label}</div>
                            {(gr.items || []).map((x, i_x) => (
                              <button key={i_x} className={x.cls} type="button" onClick={x.pick}>
                                <span className="flex-1">{x.name}</span>
                                <small className="mono font-mono muted">{x.host}</small>
                              </button>
                            ))}
                            {" "}
                          </Fragment>
                        ))}
                        {" "}
                        <button className={DD_I + " bg-transparent hover:bg-bg text-primary font-medium"} type="button" onClick={newInteg}>+ Thêm kết nối mới</button>
                      </div>
                    ) : null}
                  </div>
                  {integSummary ? (
                    <small className="muted">{integHint}</small>
                  ) : null}
                </div>
                {integNewOpen ? (
                  <div className="border border-[#dbe3f5] rounded-xl bg-[#f8faff] p-3 flex flex-col gap-2.5">
                    <div className="row-between">
                      <b className="text-[13.5px] text-strong">Kết nối mới</b>
                      <button className="link min-h-6 text-[13px]" type="button" onClick={cancelNew}>Hủy</button>
                    </div>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
                      <div className="af m-0">
                        <span className="af-label">Tên kết nối</span>
                        <input className="input" defaultValue="Cổng thiết bị phòng họp" aria-label="Tên kết nối" readOnly />
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Máy chủ đã khai</span>
                        <div className="sel">
                          <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label="Máy chủ đã khai">
                            <span className="sel-val"><span className="mono font-mono">thiet_bi_api</span> · Danh mục thiết bị</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Xác thực</span>
                      <div className="segmented" role="radiogroup" aria-label="Xác thực">
                        {(auths || []).map((a, i_a) => (
                          <button key={i_a} className={a.cls} type="button" role="radio" aria-checked={a.on} onClick={a.pick}>{a.label}</button>
                        ))}
                      </div>
                    </div>
                    {authNeedsSecret ? (
                      <div className="af m-0">
                        <span className="af-label">Bí mật</span>
                        <div className="sel">
                          <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label="Bí mật">
                            <span className="sel-val mono font-mono">TBI_TOKEN · đặt lúc 02/12 bởi Trần Minh Quân</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ) : null}
                    <label className="setting-row py-1 px-0">
                      <span><b>Dùng cho toàn công ty</b><small>Tắt thì chỉ gói Đặt phòng họp dùng được. Bật rồi thì chỉ quản trị sửa hoặc xóa.</small></span>
                      <input className="switch" type="checkbox" checked={shareAll} onChange={toggleShare} />
                    </label>
                    <div className="callout info">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5" />
                      </svg>
                      <span>Chỉ dùng được máy chủ đã khai. Bí mật được mã hóa; người dựng trang dùng được kết nối nhưng không xem được giá trị.</span>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className={SEC}>
                <div className="text-[13px] font-semibold text-strong flex gap-2 items-center">Yêu cầu</div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2 items-center">
                  <div className="sel">
                    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label="Phương thức">
                      <span className="sel-val">GET</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                  </div>
                  <div className="mono font-mono border border-line-strong rounded-[10px] py-1.25 px-2.5 text-[13px] leading-[1.9] bg-white min-h-9.5 flex flex-wrap gap-1 items-center"><span className="inline-flex items-center py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap">{integCode}</span>/api/v1/events</div>
                </div>
                <div>
                  <span className="af-label">Tham số <small className="muted">gửi kèm địa chỉ dạng ?from=…&to=…&room=…</small></span>
                  <div className="flex flex-col gap-1.5 mt-1.5">
                    <div className={PRM + " text-[11.5px] text-muted font-semibold"}><span>Tên</span><span>Kiểu</span><span>Giá trị chạy thử</span><span /></div>
                    {(params || []).map((p, i_p) => (
                      <div key={i_p} className={PRM}>
                        <input className="input mono font-mono" defaultValue={p.k} aria-label="Tên tham số" readOnly />
                        <input className="input" defaultValue={p.type} aria-label="Kiểu tham số" readOnly />
                        <input className="input" defaultValue={p.test} placeholder={p.ph} aria-label="Giá trị chạy thử" readOnly />
                        <button className="icon-btn w-7 h-7" type="button" aria-label="Xóa tham số">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    <div className="row-between">
                      <button className="link min-h-6 text-[13px]" type="button">+ thêm tham số</button>
                      <small className="muted">Nơi dùng truyền giá trị khi gọi</small>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-2.5">
                  <div>
                    <span className="af-label">Tiêu đề</span>
                    <div className="mt-1.5 grid-cols-[110px_minmax(0,1fr)] grid gap-1.5 items-center">
                      <input className="input mono font-mono" defaultValue="Accept" aria-label="Tên tiêu đề" readOnly />
                      <div className="mono font-mono border border-line-strong rounded-[10px] py-1.25 px-2.5 text-[13px] leading-[1.9] bg-white min-h-9.5 flex flex-wrap gap-1 items-center">application/json</div>
                    </div>
                    <small className="muted">Giá trị tiêu đề bị bỏ khi xuất gói tính năng.</small>
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Thời gian chờ</span>
                    <input className="input" defaultValue="10 giây (tối đa 30)" aria-label="Thời gian chờ" readOnly />
                  </div>
                </div>
              </div>
              <div className={SEC}>
                <div className="text-[13px] font-semibold text-strong flex gap-2 items-center">Bản ghi trong phản hồi</div>
                <div className="pl-source">
                  {(recs || []).map((r, i_r) => (
                    <button key={i_r} className={`${r.cls} [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left`} type="button" onClick={r.pick}>
                      <span className="flex flex-col"><b>{r.label}</b><small className="muted">{r.desc}</small></span>
                    </button>
                  ))}
                </div>
                {isList ? (
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2.5">
                    <div className="af m-0">
                      <span className="af-label">Đường dẫn tới danh sách</span>
                      <input className="input mono font-mono" defaultValue="data" aria-label="Đường dẫn tới danh sách" readOnly />
                      <small className="muted">Các khóa cách nhau bằng dấu chấm. Để trống nếu phản hồi là danh sách.</small>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Phân trang</span>
                      <input className="input mono font-mono" defaultValue="paging.page · tự lấy hết các trang" aria-label="Phân trang" readOnly />
                      <small className="muted">Tối đa 1.000 bản ghi mỗi lần đọc.</small>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className={SEC}>
                <div className="text-[13px] font-semibold text-strong flex gap-2 items-center">Cách lấy dữ liệu</div>
                <div className="segmented" role="radiogroup" aria-label="Cách lấy dữ liệu">
                  {(modes || []).map((m, i_m) => (
                    <button key={i_m} className={m.cls} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                  ))}
                </div>
                <small className="muted">{modeNote}</small>
              </div>
            </section>
            <section className="card flex flex-col gap-3" aria-label="Chạy thử">
              {notTested ? (
                <>
                  <h3 className="m-0">Chạy thử</h3>
                  <p className="small m-0">Chạy thử để xem dữ liệu nguồn trả về. Sau đó các trường dùng được trong trang, luồng tự động và Trang của tôi.</p>
                  <button className="btn primary self-start" type="button" onClick={runTest}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M7 4v16l13-8z" />
                    </svg>
                    Chạy thử nguồn dữ liệu
                  </button>
                  {" "}
                </>
              ) : null}
              {tested ? (
                <>
                  <div className="row-between">
                    <h3 className="m-0">Phản hồi gần nhất</h3>
                    <button className="btn sm" type="button" onClick={runTest}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 4v16l13-8z" />
                      </svg>
                      Chạy thử lại
                    </button>
                  </div>
                  <div className="pl-row">
                    <span className="chip chip-ok">Thành công · 200 OK · 142 ms</span>
                    <span className="chip chip-plain">{recCount}</span>
                    <small className="muted">04/12 08:51 · from 07/12, to 11/12, room trống</small>
                  </div>
                  <div className="tabs">
                    {(testTabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {tabResp ? (
                    <>
                      <div className="row-between">
                        <small className="muted">Bấm “Chọn” ở dòng có danh sách để lấy nó làm bản ghi.</small>
                        <button className="link min-h-6 text-[13px]" type="button" onClick={toggleExpand}>{expandLabel}</button>
                      </div>
                      <div className="bg-bg rounded-[10px] py-2.5 px-3 max-h-110 overflow-auto">
                        {(lines || []).map((l, i_l) => (
                          <div key={i_l} className={l.cls}>
                            <span style={{ paddingLeft: `${l.pad}px` }}>{l.t}</span>
                            {l.hasPick ? (
                              <button className={l.pickCls} type="button" onClick={l.pick}>{l.pickLabel}</button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {tabSchema ? (
                    <>
                      <div className="row-between">
                        <small className="muted">Kiểu suy ra từ phản hồi thử. Bỏ chọn trường không cần dùng.</small>
                        <span className="chip chip-info">{usedCount} / {fieldCount} trường dùng</span>
                      </div>
                      <div>
                        <div className={SCH + " text-[11.5px] text-muted font-semibold"}><span>Dùng</span><span>Đường dẫn</span><span>Kiểu</span><span>Dùng làm</span></div>
                        {(schema || []).map((f, i_f) => (
                          <div key={i_f} className={SCH + " text-[13px]"}>
                            <input className="cb" type="checkbox" checked={f.on} disabled={f.key} onChange={f.toggle} aria-label={f.aria} />
                            <span className="mono font-mono text-[12.5px]">{f.p}</span>
                            <span>{f.t}</span>
                            <span><span className={f.roleCls}>{f.role}</span><small className="block muted">{f.note}</small></span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {tabHead ? (
                    <dl className="kv plain m-0">
                      <div><dt className="mono font-mono">content-type</dt><dd className="mono font-mono">application/json; charset=utf-8</dd></div>
                      <div><dt className="mono font-mono">x-total-count</dt><dd className="mono font-mono">12</dd></div>
                      <div><dt className="mono font-mono">cache-control</dt><dd className="mono font-mono">max-age=60</dd></div>
                      <div><dt className="mono font-mono">x-request-id</dt><dd className="mono font-mono">7f3c1e9a-2b04-4d6e</dd></div>
                    </dl>
                  ) : null}
                </>
              ) : null}
            </section>
          </div>
          <section className="card">
            <div className="card-head">
              <div><h3 className="mt-0 mb-0.5 mx-0">Kiểu hiển thị mặc định</h3><p className="sub small">Dùng khi bộ dữ liệu được mở hoặc thêm vào trang.</p></div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {(views || []).map((v, i_v) => (
                <Fragment key={i_v}>
                  {" "}
                  <button className={`${v.cls} [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left w-full`} type="button" aria-pressed={v.on} onClick={v.pick}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={v.d} />
                    </svg>
                    {" "}
                    <span><b className="block font-semibold">{v.label}</b><small>{v.desc}</small></span>
                  </button>
                  {" "}
                </Fragment>
              ))}
            </div>
            <div className="mt-4 p-4 rounded-xl bg-bg">
              {isTable ? (
                <div className="card table-card">
                  <div className="table-wrap">
                    <table className="table">
                      <thead><tr><th>Tiêu đề</th><th>Thời gian</th><th>Địa điểm</th><th>Trạng thái</th></tr></thead>
                      <tbody>
                        <tr>
                          <td><b className="font-medium">Giao ban tuần phòng PTPM</b></td>
                          <td>T2 07/12 · 08:00–09:00</td>
                          <td>Phòng họp 3A</td>
                          <td><span className="chip chip-ok">Đã xác nhận</span></td>
                        </tr>
                        <tr>
                          <td><b className="font-medium">Rà soát hợp đồng bảo trì</b></td>
                          <td>T2 07/12 · 14:00–15:30</td>
                          <td>Phòng họp 2B</td>
                          <td><span className="chip chip-warn">Chờ xác nhận</span></td>
                        </tr>
                        <tr>
                          <td><b className="font-medium">Đào tạo an toàn thông tin</b></td>
                          <td>T3 08/12 · 09:00–11:00</td>
                          <td>Hội trường</td>
                          <td><span className="chip chip-ok">Đã xác nhận</span></td>
                        </tr>
                        <tr>
                          <td><b className="font-medium">Họp triển khai phần mềm HRM</b></td>
                          <td>T4 09/12 · 13:30–15:00</td>
                          <td>Phòng họp 3A</td>
                          <td><span className="chip chip-ok">Đã xác nhận</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
              {isCards ? (
                <div className="grid grid-cols-3 gap-3">
                  {(events || []).map((e, i_e) => (
                    <div key={i_e} className="card p-4 flex flex-col gap-1.5">
                      <b className="font-semibold text-strong">{e.t}</b>
                      {" "}
                      <small>{e.day} {e.date} · {e.time}</small>
                      <div className="row-between"><small>{e.room}</small><span className={e.chipCls}>{e.chipText}</span></div>
                    </div>
                  ))}
                </div>
              ) : null}
              {isCal ? (
                <div className="grid grid-cols-5 gap-2.5">
                  {(days || []).map((d, i_d) => (
                    <div key={i_d} className="flex flex-col gap-2 min-w-0">
                      <div className="py-1 px-0.5"><b className="font-semibold text-strong">{d.label}</b> <span className="small muted">{d.date}</span></div>
                      {(d.ev || []).map((e, i_e) => (
                        <div key={i_e} className="card py-2.5 px-3 rounded-xl shadow-none border-l-0">
                          <small className="text-primary font-semibold">{e.time}</small>
                          <div className="font-medium text-strong leading-[1.35] mt-0.5 mb-1 mx-0">{e.t}</div>
                          <small>{e.room}</small>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
              {isDetail ? (
                <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
                  <div className="card p-2">
                    <ul className="mlist m-0">
                      {(events || []).map((e, i_e) => (
                        <li key={i_e}>
                          <button className={e.listCls} type="button">
                            <span className="ml-body"><b>{e.t}</b><small>{e.day} {e.date} · {e.time}</small></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="card">
                    <div className="card-head"><h3>Giao ban tuần phòng PTPM</h3><span className="chip chip-ok">Đã xác nhận</span></div>
                    <dl className="kv plain">
                      <div><dt>Thời gian</dt><dd>Thứ Hai 07/12/2026 · 08:00–09:00</dd></div>
                      <div><dt>Địa điểm</dt><dd>Phòng họp 3A</dd></div>
                      <div><dt>Người tham dự</dt><dd>Lê Thị Hoa, Vũ Hoàng Nam, Hoàng Văn Em</dd></div>
                      <div><dt>Nguồn</dt><dd className="mono font-mono">EV-2026-1207-01</dd></div>
                    </dl>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
          <section className="card">
            <div className="card-head">
              <div>
                <h3 className="mt-0 mb-0.5 mx-0">Dùng ở</h3>
                <p className="sub small">Thay đổi có hiệu lực ngay ở mọi nơi dưới đây. Mỗi nơi tự truyền giá trị tham số.</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {(uses || []).map((u, i_u) => (
                <div key={i_u} className="flex flex-col gap-1.5 p-3.5 border border-line rounded-[14px] bg-white">
                  <div className="flex gap-2 items-center font-semibold text-[13.5px] text-strong">
                    <span className="w-7 h-7 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={u.d} />
                      </svg>
                    </span>
                    {u.kind}
                  </div>
                  <b className="font-medium text-[13.5px]">{u.name}</b>
                  {" "}
                  <small className="muted">{u.how}</small>
                  <div className="flex flex-col gap-0.5 pt-1.5 pb-0.5 px-0 border-t border-t-[#f0f1f4]">
                    {(u.binds || []).map((b, i_b) => (
                      <div key={i_b} className="grid grid-cols-[44px_minmax(0,1fr)] gap-1.5 items-baseline text-[12px] leading-[1.5]"><span className="mono font-mono text-primary">{b.k}</span><span>{b.v}</span></div>
                    ))}
                  </div>
                  <a className="text-[13px] font-medium" href={u.href}>{u.link}</a>
                </div>
              ))}
            </div>
          </section>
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
