import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, ConfirmDialog, EmptyState, HelpTip, Tip, Toast, Icon, IC } from "../shared/ui.jsx";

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
  F('data[].attendees', 'Danh sách mã', 'Gợi ý: liên kết Nhân sự', { off: 1, roleCls: 'chip chip-plain' })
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
const SEC = "flex flex-col gap-3 pt-4 border-t border-line first:pt-0 first:border-t-0";
const SEC_T = "m-0 text-sm font-semibold text-strong";
const DD_I = "flex gap-2 items-center h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm text-left cursor-pointer w-full";
const ddiCls = (on) => DD_I + (on ? " bg-primary-50 text-primary font-medium" : " bg-transparent hover:bg-hover text-fg");
const JT = "font-mono text-xs leading-5 whitespace-pre flex gap-2 items-center rounded-sm pr-1.5";
const pickCls = (on) => "ml-auto [font-family:var(--app-font)] text-xs font-medium border rounded-sm py-0 px-1.5 cursor-pointer leading-[18px] "
  + (on ? "bg-primary border-primary text-white" : "border-primary-200 bg-surface text-primary hover:bg-primary-50");
const SCH = "grid grid-cols-[40px_minmax(0,1.2fr)_minmax(0,.8fr)_minmax(0,1.4fr)] gap-2 items-center px-2";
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
  const L = (t, pad, extra) => ({ t, pad, cls: JT + (extra && extra.sel ? ' sel bg-primary-50' : ''), hasPick: !!(extra && extra.pick), pickLabel: extra && extra.pickLabel, pickCls: pickCls(extra && extra.on), pick: extra && extra.pick });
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
  const RECS = [['one', 'Một bản ghi', 'Cả phản hồi là một bản ghi. Hợp tiêu đề, văn bản, thẻ số liệu.'], ['list', 'Danh sách bản ghi', 'Một danh sách trong phản hồi. Hợp lưới, bảng, lịch, lặp lại.']];
  return {
    nav: NAV,
    integOpen, toggleInteg: () => setState({ integOpen: !integOpen }),
    integLabel: integNew ? 'Kết nối mới (chưa lưu)' : cur.name + ' · ' + cur.host,
    integCode: integNew ? 'thiet_bi_api' : cur.host,
    saveAsk: !!s.saveAsk, saved: !!s.saved && !s.saveAsk,
    askSave: () => setState({ saveAsk: true, saved: false }),
    cancelSave: () => setState({ saveAsk: false }),
    doSave: () => setState({ saveAsk: false, saved: true }),
    dismissSaved: () => setState({ saved: false }),
    integGroups: INTEG.map((g) => ({ label: g.label, items: g.items.map((x) => ({ ...x, on: x.id === integ && !integNew, cls: ddiCls(x.id === integ && !integNew), pick: () => setState({ integ: x.id, integOpen: false, integNew: false }) })) })),
    newInteg: () => setState({ integNew: true, integOpen: false }),
    cancelNew: () => setState({ integNew: false }),
    integNewOpen: integNew, integSummary: !integNew, integHint: cur.hint,
    auths: [['none', 'Không'], ['bearer', 'Bearer'], ['key', 'Khóa API'], ['basic', 'Tài khoản']].map(([id, label]) => ({ label, on: id === auth, cls: id === auth ? 'on' : '', pick: () => setState({ auth: id }) })),
    authNeedsSecret: auth !== 'none',
    shareAll, toggleShare: () => setState({ shareAll: !shareAll }),
    params: PARAMS,
    recs: RECS.map(([id, label, desc]) => ({ label, desc, on: id === rec, cls: id === rec ? 'on' : '', pick: () => setState({ rec: id }) })),
    recNote: RECS.find((r) => r[0] === rec)[2],
    isList,
    modes: MODES.map(([id, label]) => ({ label, on: id === mode, cls: id === mode ? 'on' : '', pick: () => setState({ mode: id }) })),
    modeNote: MODES.find((m) => m[0] === mode)[2],
    tested, notTested: !tested,
    runTest: () => setState({ tested: true, tab: 'resp' }),
    recCount: isList ? '12 bản ghi' : '1 bản ghi',
    testTabs: [['resp', 'Phản hồi'], ['schema', 'Trường nhận diện được'], ['head', 'Tiêu đề phản hồi']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabResp: tab === 'resp', tabSchema: tab === 'schema', tabHead: tab === 'head',
    expandLabel: expand ? 'Thu gọn' : 'Mở rộng',
    toggleExpand: () => setState({ expand: !expand }),
    lines,
    schema, fieldCount: schema.length, usedCount: schema.filter((f) => f.on).length,
    events: EV,
    days: DAYS,
    views: VIEWS.map((v) => ({ ...v, on: v.id === view, cls: v.id === view ? 'on' : '', pick: () => setState({ view: v.id }) })),
    isTable: view === 'table',
    isCards: view === 'cards',
    isCal: view === 'calendar',
    isDetail: view === 'detail',
    uses: USES
  };
}

const HELP = (
  <>
    <h3>Dịch vụ dùng chung</h3>
    <p>Nguồn API là một dịch vụ dùng chung. Trang, luồng tự động, tiện ích và trợ lý trỏ tới dịch vụ, không chép cấu hình, nên lưu là có hiệu lực ngay ở mọi nơi dùng.</p>
    <p>Muốn thử trước thì Nhân bản, sửa bản sao, rồi đổi nơi dùng sang bản sao.</p>
    <h3>Kết nối và bí mật</h3>
    <p>Chỉ dùng được máy chủ đã khai. Bí mật được mã hóa; người dựng trang dùng được kết nối nhưng không xem được giá trị.</p>
    <h3>Tham số</h3>
    <p>Tham số gửi kèm địa chỉ dạng <code>?from=…&amp;to=…&amp;room=…</code>. Giá trị chạy thử chỉ dùng khi chạy thử; mỗi nơi dùng tự truyền giá trị khi gọi.</p>
    <h3>Chạy thử</h3>
    <p>Chạy thử để xem dữ liệu nguồn trả về. Sau đó các trường dùng được trong trang, luồng tự động và Trang của tôi. Kiểu của trường suy ra từ phản hồi thử.</p>
  </>
);

/* Ô chọn của mockup: chỉ hiện giá trị đang chọn. */
function SelBox({ label, children }) {
  return (
    <div className="sel">
      <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={label}>
        <span className="sel-val">{children}</span>
        <Icon d={IC.chevD} />
      </button>
    </div>
  );
}

function LabelTip({ children, tip }) {
  return (
    <span className="af-label-row">
      <span className="af-label">{children}</span>
      <HelpTip>{tip}</HelpTip>
    </span>
  );
}

const PLAY = "M7 4v16l13-8z";

export default function ApiSource() {
  const { nav, askSave, saveAsk, cancelSave, doSave, saved, dismissSaved, integOpen, toggleInteg, integLabel, integGroups, newInteg, integSummary, integHint, integNewOpen, cancelNew, auths, authNeedsSecret, shareAll, toggleShare, integCode, params, recs, recNote, isList, modes, modeNote, notTested, runTest, tested, recCount, testTabs, tabResp, toggleExpand, expandLabel, lines, tabSchema, usedCount, fieldCount, schema, tabHead, views, isTable, isCards, events, isCal, days, isDetail, uses } = useApiSource();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Dữ liệu", ["Nguồn dữ liệu", "#/Main"]]}
            title="API Lịch công tác"
            status={<Badge tone="info">Dịch vụ dùng chung</Badge>}
            meta={
              <>
                <a href="#dung-o"><b>4</b> nơi dùng</a>
                <span>Sửa lần cuối 04/12 08:51 bởi Trần Minh Quân</span>
              </>
            }
            help={HELP}
            actions={
              <>
                <button className="btn" type="button"><Icon d="M8 8h12v12H8zM4 16V4h12" />Nhân bản</button>
                <button className="btn primary" type="button" onClick={askSave}>Lưu</button>
              </>
            }
          />
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-start">
            <section className="card flex flex-col gap-4" aria-label="Cấu hình nguồn dữ liệu">
              <div className={SEC}>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                  <div className="af m-0">
                    <span className="af-label">Tên</span>
                    <input className="input" defaultValue="Lịch công tác tuần" aria-label="Tên nguồn" readOnly />
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Hành động</span>
                    <SelBox label="Hành động">Gọi HTTP · lấy dữ liệu (GET)</SelBox>
                  </div>
                </div>
                <div className="af m-0">
                  <span className="af-label">Kết nối</span>
                  <div className="relative">
                    <div className="sel">
                      <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-expanded={integOpen} onClick={toggleInteg} aria-label="Chọn kết nối">
                        <span className="sel-val">{integLabel}</span>
                        <Icon d={IC.chevD} />
                      </button>
                    </div>
                    {integOpen ? (
                      <div className="absolute left-0 right-0 top-9 z-5 border border-line rounded-lg bg-surface shadow-pop p-1 flex flex-col gap-px" role="listbox" aria-label="Kết nối">
                        {(integGroups || []).map((gr, i_gr) => (
                          <Fragment key={i_gr}>
                            <div className="sel-group">{gr.label}</div>
                            {(gr.items || []).map((x, i_x) => (
                              <button key={i_x} className={x.cls} type="button" role="option" aria-selected={x.on} onClick={x.pick}>
                                <span className="flex-1">{x.name}</span>
                                <span className="font-mono text-xs text-muted">{x.host}</span>
                              </button>
                            ))}
                          </Fragment>
                        ))}
                        <div className="border-t border-line mt-1 pt-1">
                          <button className={DD_I + " bg-transparent hover:bg-hover text-primary font-medium"} type="button" onClick={newInteg}><Icon d={IC.plus} size={14} />Thêm kết nối mới</button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {integSummary ? (
                    <span className="af-hint">{integHint}</span>
                  ) : null}
                </div>
                {integNewOpen ? (
                  <div className="rounded-md bg-subtle-bg p-3 flex flex-col gap-3" role="group" aria-labelledby="mk-newinteg">
                    <div className="flex items-center gap-2">
                      <h3 id="mk-newinteg" className="m-0 flex-1 text-sm">Kết nối mới</h3>
                      <button className="btn ghost sm" type="button" onClick={cancelNew}>Hủy</button>
                    </div>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                      <div className="af m-0">
                        <span className="af-label">Tên kết nối</span>
                        <input className="input" defaultValue="Cổng thiết bị phòng họp" aria-label="Tên kết nối" readOnly />
                      </div>
                      <div className="af m-0">
                        <LabelTip tip="Chỉ dùng được máy chủ đã khai.">Máy chủ đã khai</LabelTip>
                        <SelBox label="Máy chủ đã khai"><span className="font-mono">thiet_bi_api</span> · Danh mục thiết bị</SelBox>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Xác thực</span>
                      <div className="segmented grid-cols-4 self-start" role="radiogroup" aria-label="Xác thực">
                        {(auths || []).map((a, i_a) => (
                          <button key={i_a} className={a.cls} type="button" role="radio" aria-checked={a.on} onClick={a.pick}>{a.label}</button>
                        ))}
                      </div>
                    </div>
                    {authNeedsSecret ? (
                      <div className="af m-0">
                        <LabelTip tip="Bí mật được mã hóa; người dựng trang dùng được kết nối nhưng không xem được giá trị.">Bí mật</LabelTip>
                        <SelBox label="Bí mật"><span className="font-mono">TBI_TOKEN</span> · đặt lúc 02/12 bởi Trần Minh Quân</SelBox>
                      </div>
                    ) : null}
                    <label className="setting-row py-1 px-0 hover:bg-transparent">
                      <span><b className="text-sm">Dùng cho toàn công ty</b><small>Tắt thì chỉ gói Đặt phòng họp dùng được. Bật rồi thì chỉ quản trị sửa hoặc xóa.</small></span>
                      <input className="switch" type="checkbox" checked={shareAll} onChange={toggleShare} />
                    </label>
                  </div>
                ) : null}
              </div>
              <div className={SEC}>
                <h2 className={SEC_T}>Yêu cầu</h2>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2 items-center">
                  <SelBox label="Phương thức">GET</SelBox>
                  <div className="input font-mono flex items-center gap-1.5 text-sm" aria-label="Đường dẫn">
                    <span className="chip chip-info font-mono">{integCode}</span>/api/v1/events
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <LabelTip tip="Gửi kèm địa chỉ dạng ?from=…&to=…&room=…. Nơi dùng truyền giá trị khi gọi.">Tham số</LabelTip>
                  <div className={PRM + " text-xs font-medium text-muted"}><span>Tên</span><span>Kiểu</span><span>Giá trị chạy thử</span><span /></div>
                  {(params || []).map((p, i_p) => (
                    <div key={i_p} className={PRM}>
                      <input className="input font-mono" defaultValue={p.k} aria-label="Tên tham số" readOnly />
                      <input className="input" defaultValue={p.type} aria-label="Kiểu tham số" readOnly />
                      <input className="input" defaultValue={p.test} placeholder={p.ph} aria-label="Giá trị chạy thử" readOnly />
                      <button className="icon-btn" type="button" aria-label={`Xóa tham số ${p.k}`}><Icon d={IC.x} size={14} /></button>
                    </div>
                  ))}
                  <button className="btn ghost sm self-start -ml-2.5" type="button"><Icon d={IC.plus} />Thêm tham số</button>
                </div>
                <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-3">
                  <div className="af m-0">
                    <LabelTip tip="Giá trị tiêu đề bị bỏ khi xuất gói tính năng.">Tiêu đề</LabelTip>
                    <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-1.5 items-center">
                      <input className="input font-mono" defaultValue="Accept" aria-label="Tên tiêu đề" readOnly />
                      <input className="input font-mono" defaultValue="application/json" aria-label="Giá trị tiêu đề" readOnly />
                    </div>
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Thời gian chờ</span>
                    <input className="input" defaultValue="10 giây (tối đa 30)" aria-label="Thời gian chờ" readOnly />
                  </div>
                </div>
              </div>
              <div className={SEC}>
                <h2 className={SEC_T}>Bản ghi trong phản hồi</h2>
                <div className="af m-0">
                  <div className="segmented grid-cols-2 self-start" role="radiogroup" aria-label="Bản ghi trong phản hồi">
                    {(recs || []).map((r, i_r) => (
                      <button key={i_r} className={r.cls} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                    ))}
                  </div>
                  <span className="af-hint">{recNote}</span>
                </div>
                {isList ? (
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    <div className="af m-0">
                      <LabelTip tip="Các khóa cách nhau bằng dấu chấm. Để trống nếu phản hồi là danh sách.">Đường dẫn tới danh sách</LabelTip>
                      <input className="input font-mono" defaultValue="data" aria-label="Đường dẫn tới danh sách" readOnly />
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Phân trang</span>
                      <input className="input font-mono" defaultValue="paging.page · tự lấy hết các trang" aria-label="Phân trang" readOnly />
                      <span className="af-hint">Tối đa 1.000 bản ghi mỗi lần đọc.</span>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className={SEC}>
                <h2 className={SEC_T}>Cách lấy dữ liệu</h2>
                <div className="af m-0">
                  <div className="segmented self-start" role="radiogroup" aria-label="Cách lấy dữ liệu">
                    {(modes || []).map((m, i_m) => (
                      <button key={i_m} className={m.cls} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                    ))}
                  </div>
                  <span className="af-hint">{modeNote}</span>
                </div>
              </div>
            </section>
            <section className="card p-0" aria-labelledby="mk-test">
              {notTested ? (
                <>
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                    <h2 id="mk-test" className="m-0 text-sm">Chạy thử</h2>
                  </div>
                  <EmptyState icon={PLAY} title="Chưa chạy thử" action={<button className="btn primary" type="button" onClick={runTest}><Icon d={PLAY} />Chạy thử nguồn dữ liệu</button>}>
                    Chạy thử để xem dữ liệu nguồn trả về và các trường dùng được.
                  </EmptyState>
                </>
              ) : null}
              {tested ? (
                <>
                  <div className="flex flex-col gap-1.5 px-4 pt-3">
                    <div className="flex items-center gap-2">
                      <h2 id="mk-test" className="m-0 flex-1 text-sm">Phản hồi gần nhất</h2>
                      <button className="btn sm" type="button" onClick={runTest}><Icon d={PLAY} />Chạy thử lại</button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone="ok">Thành công · 200 OK · 142 ms</Badge>
                      <Badge>{recCount}</Badge>
                      <span className="text-xs text-muted">04/12 08:51 · from 07/12, to 11/12, room trống</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 [box-shadow:inset_0_-1px_0_var(--border)]">
                      <div className="tabs flex-1 shadow-none" role="tablist" aria-label="Kết quả chạy thử">
                        {(testTabs || []).map((t, i_t) => (
                          <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                        ))}
                      </div>
                      {tabResp ? <button className="btn ghost sm" type="button" onClick={toggleExpand}>{expandLabel}</button> : null}
                    </div>
                  </div>
                  <div className="p-4 pt-3 flex flex-col gap-2" role="tabpanel">
                    {tabResp ? (
                      <>
                        <div className="bg-subtle-bg rounded-md py-2 px-3 max-h-110 overflow-auto">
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
                        <div className="flex items-center justify-end">
                          <Badge tone="info">{usedCount} / {fieldCount} trường dùng</Badge>
                        </div>
                        <div>
                          <div className={SCH + " h-8 bg-subtle-bg rounded-md text-xs font-medium text-muted"}><span>Dùng</span><span>Đường dẫn</span><span>Kiểu</span><span>Dùng làm</span></div>
                          {(schema || []).map((f, i_f) => (
                            <div key={i_f} className={SCH + " min-h-9 py-1.5 border-b border-line text-sm last:border-b-0"}>
                              <input className="cb" type="checkbox" checked={f.on} disabled={f.key} onChange={f.toggle} aria-label={f.aria} />
                              <span className="font-mono text-xs truncate">{f.p}</span>
                              <span>{f.t}</span>
                              <span>{f.roleCls ? <span className={f.roleCls}>{f.role}</span> : f.role}{f.note ? <span className="block text-xs text-muted">{f.note}</span> : null}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                    {tabHead ? (
                      <dl className="kv plain m-0">
                        <div><dt className="font-mono">content-type</dt><dd className="font-mono">application/json; charset=utf-8</dd></div>
                        <div><dt className="font-mono">x-total-count</dt><dd className="font-mono">12</dd></div>
                        <div><dt className="font-mono">cache-control</dt><dd className="font-mono">max-age=60</dd></div>
                        <div><dt className="font-mono">x-request-id</dt><dd className="font-mono">7f3c1e9a-2b04-4d6e</dd></div>
                      </dl>
                    ) : null}
                  </div>
                </>
              ) : null}
            </section>
          </div>
          <section className="card p-0 overflow-hidden" aria-labelledby="mk-views">
            <div className="flex items-center gap-3 flex-wrap px-4 py-3 border-b border-line">
              <h2 id="mk-views" className="m-0 text-sm">Kiểu hiển thị mặc định</h2>
              <HelpTip>Dùng khi bộ dữ liệu được mở hoặc thêm vào trang.</HelpTip>
              <div className="segmented flex ml-auto" role="radiogroup" aria-label="Kiểu hiển thị mặc định">
                {(views || []).map((v, i_v) => (
                  <Tip key={i_v} content={v.desc} side="below">
                    <button className={`${v.cls} gap-1.5`} type="button" role="radio" aria-checked={v.on} onClick={v.pick}>
                      <Icon d={v.d} size={14} />{v.label}
                    </button>
                  </Tip>
                ))}
              </div>
            </div>
            <div className="bg-subtle-bg p-4">
              {isTable ? (
                <div className="bg-surface border border-line rounded-lg overflow-hidden">
                  <table className="table">
                    <thead><tr><th>Tiêu đề</th><th>Thời gian</th><th>Địa điểm</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      {(events || []).slice(0, 4).map((e, i_e) => (
                        <tr key={i_e}>
                          <td className="font-medium text-strong">{e.t}</td>
                          <td className="tabular-nums">{e.day} {e.date} · {e.time}</td>
                          <td>{e.room}</td>
                          <td><span className={e.chipCls}>{e.chipText}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              {isCards ? (
                <div className="grid grid-cols-3 gap-3">
                  {(events || []).map((e, i_e) => (
                    <div key={i_e} className="bg-surface border border-line rounded-lg p-3 flex flex-col gap-1">
                      <b className="text-sm font-semibold text-strong">{e.t}</b>
                      <span className="text-xs text-muted tabular-nums">{e.day} {e.date} · {e.time}</span>
                      <div className="flex items-center gap-2 mt-1"><span className="text-xs text-subtle flex-1">{e.room}</span><span className={e.chipCls}>{e.chipText}</span></div>
                    </div>
                  ))}
                </div>
              ) : null}
              {isCal ? (
                <div className="grid grid-cols-5 gap-2">
                  {(days || []).map((d, i_d) => (
                    <div key={i_d} className="flex flex-col gap-2 min-w-0">
                      <div className="text-sm"><b className="font-semibold text-strong">{d.label}</b> <span className="text-muted tabular-nums">{d.date}</span></div>
                      {(d.ev || []).map((e, i_e) => (
                        <div key={i_e} className="bg-surface border border-line rounded-md py-2 px-2.5">
                          <div className="text-xs font-medium text-primary tabular-nums">{e.time}</div>
                          <div className="text-sm font-medium text-strong leading-5 mt-0.5">{e.t}</div>
                          <div className="text-xs text-muted mt-0.5">{e.room}</div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
              {isDetail ? (
                <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-3 items-start">
                  <div className="bg-surface border border-line rounded-lg p-1">
                    <ul className="mlist m-0">
                      {(events || []).map((e, i_e) => (
                        <li key={i_e}>
                          <button className={e.listCls} type="button">
                            <span className="ml-body"><b className="text-sm">{e.t}</b><small>{e.day} {e.date} · {e.time}</small></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-surface border border-line rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2"><h3 className="m-0 flex-1 text-base">Giao ban tuần phòng PTPM</h3><Badge tone="ok">Đã xác nhận</Badge></div>
                    <dl className="kv plain m-0">
                      <div><dt>Thời gian</dt><dd>Thứ Hai 07/12/2026 · 08:00–09:00</dd></div>
                      <div><dt>Địa điểm</dt><dd>Phòng họp 3A</dd></div>
                      <div><dt>Người tham dự</dt><dd>Lê Thị Hoa, Vũ Hoàng Nam, Hoàng Văn Em</dd></div>
                      <div><dt>Nguồn</dt><dd className="font-mono">EV-2026-1207-01</dd></div>
                    </dl>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
          <section id="dung-o" className="card table-card p-0 overflow-hidden" aria-labelledby="mk-uses">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
              <h2 id="mk-uses" className="m-0 text-sm">Dùng ở</h2>
              <span className="tab-count">{(uses || []).length}</span>
              <HelpTip>Thay đổi có hiệu lực ngay ở mọi nơi dưới đây. Mỗi nơi tự truyền giá trị tham số.</HelpTip>
            </div>
            <table className="table">
              <thead>
                <tr><th className="w-40">Loại</th><th>Nơi dùng</th><th className="w-[34%]">Giá trị tham số</th><th className="w-1"><span className="sr-only">Mở</span></th></tr>
              </thead>
              <tbody>
                {(uses || []).map((u, i_u) => (
                  <tr key={i_u} className="align-top">
                    <td className="whitespace-nowrap">
                      <span className="inline-flex items-center gap-2 text-sm text-fg"><Icon d={u.d} className="text-muted flex-none" />{u.kind}</span>
                    </td>
                    <td>
                      <div className="font-medium text-strong">{u.name}</div>
                      <div className="text-xs text-muted mt-0.5">{u.how}</div>
                    </td>
                    <td>
                      <dl className="m-0 grid grid-cols-[44px_minmax(0,1fr)] gap-x-2 gap-y-0.5 text-xs">
                        {(u.binds || []).map((b, i_b) => (
                          <Fragment key={i_b}><dt className="font-mono text-muted">{b.k}</dt><dd className="m-0 text-fg">{b.v}</dd></Fragment>
                        ))}
                      </dl>
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <a className="text-sm font-medium" href={u.href}>{u.link}</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </main>
      <ConfirmDialog open={saveAsk} title="Lưu thay đổi?" confirm="Lưu" onConfirm={doSave} onClose={cancelSave}>
        Có hiệu lực ngay ở 4 nơi: trang “Lịch họp phòng PTPM”, luồng “Nhắc họp sáng thứ Hai”, tiện ích “Lịch tuần này”, công cụ trợ lý <span className="font-mono">lich_cong_tac.tim</span>.
      </ConfirmDialog>
      {saved ? (
        <Toast onDone={dismissSaved}><Icon d={IC.check} />Đã lưu. 4 nơi dùng nhận cấu hình mới.</Toast>
      ) : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
