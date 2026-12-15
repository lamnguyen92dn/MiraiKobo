import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, ConfirmDialog, HelpTip, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  play: "M7 4v16l13-8z"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const SIGN = (id, ts) => 'webhook-id: ' + id + '\nwebhook-timestamp: ' + ts + '\nwebhook-signature: v1,K5oZfzN95Z9UVu1EsfQmfVNQhnkZ2pj9o9NDN/H/pI4=';
const HOOKS = [
  { id: 'ts', name: 'Báo hệ thống quản lý tài sản', method: 'POST', host: 'tai_san', path: '/api/hooks/sua-chua', mode: 'custom', events: ['rows.created', 'rows.updated'], fields: 'Trạng thái, Phụ trách', active: true, auto: false, last: '04/12 09:12', lastSt: '200 OK', ok: true, names: true,
    headers: [{ k: 'X-Nguon', v: 'miraikobo' }, { k: 'X-Don-vi', v: 'phong-tong-hop' }],
    calls: [
      { id: 'a1', type: 'rows.updated', at: '04/12 09:12:04', attempt: 'lần 1/5', st: '200 OK', ok: true, ms: 182, res: '{\n  "nhan": true,\n  "ma_tai_san": "TS-2291"\n}' },
      { id: 'a2', type: 'rows.created', at: '04/12 08:47:31', attempt: 'lần 1/5', st: '201 Created', ok: true, ms: 240, res: '{\n  "nhan": true\n}' },
      { id: 'a3', ev: 'a4', type: 'rows.updated', at: '03/12 16:21:12', attempt: 'lần 2/5', st: '200 OK', ok: true, ms: 205, res: '{\n  "nhan": true\n}' },
      { id: 'a4', type: 'rows.updated', at: '03/12 16:20:10', attempt: 'lần 1/5', st: '502 Bad Gateway', ok: false, ms: 30000, res: '<html>502 Bad Gateway</html>\n\nSẽ gửi lại sau 1 phút.' }
    ] },
  { id: 'teams', name: 'Đẩy tin sang Teams kênh Hành chính', method: 'POST', host: 'teams_hanh_chinh', path: '/webhookb2/7c1e…/IncomingWebhook', mode: 'all', events: [], fields: '', active: true, auto: false, last: '04/12 08:00', lastSt: '200 OK', ok: true, names: true,
    headers: [],
    calls: [
      { id: 'b1', type: 'rows.updated', at: '04/12 08:00:12', attempt: 'lần 1/5', st: '200 OK', ok: true, ms: 310, res: '1' },
      { id: 'b2', type: 'field.created', at: '03/12 14:02:45', attempt: 'lần 1/5', st: '200 OK', ok: true, ms: 290, res: '1' }
    ] },
  { id: 'kho', name: 'Báo sang kho vật tư', method: 'POST', host: 'kho_vat_tu', path: '/api/v2/bao-sua-chua', mode: 'custom', events: ['rows.updated'], fields: 'Trạng thái', active: false, auto: true, last: '03/12 17:40', lastSt: '503', ok: false, names: false,
    headers: [{ k: 'Authorization', v: '(kho bí mật) kho_vat_tu_token' }],
    calls: [
      { id: 'c1', type: 'rows.updated', at: '03/12 17:40:02', attempt: 'lần 5/5', st: '503 Service Unavailable', ok: false, ms: 1200, res: '{\n  "loi": "bao tri he thong"\n}\n\nĐã gửi đủ 5 lần. 5 sự kiện liên tiếp đều lỗi: webhook tự tắt.' },
      { id: 'c2', ev: 'c1', type: 'rows.updated', at: '03/12 16:40:01', attempt: 'lần 4/5', st: '503 Service Unavailable', ok: false, ms: 1100, res: '{\n  "loi": "bao tri he thong"\n}\n\nSẽ gửi lại sau 60 phút.' },
      { id: 'c3', ev: 'c1', type: 'rows.updated', at: '03/12 16:25:01', attempt: 'lần 3/5', st: '503 Service Unavailable', ok: false, ms: 1150, res: '{\n  "loi": "bao tri he thong"\n}\n\nSẽ gửi lại sau 15 phút.' },
      { id: 'c4', type: 'rows.updated', at: '02/12 15:10:22', attempt: 'lần 1/5', st: '200 OK', ok: true, ms: 160, res: '{\n  "cap_nhat": 1\n}' }
    ] }
];
// Sự kiện theo nhóm đối tượng: Dòng, Trường, Kiểu xem.
const EVENT_GROUPS = [
  ['Dòng', [['rows.created', 'Dòng được tạo', ''], ['rows.updated', 'Dòng được sửa', 'fields'], ['rows.deleted', 'Dòng bị xóa', '']]],
  ['Trường', [['field.created', 'Trường được tạo', ''], ['field.updated', 'Trường được sửa', ''], ['field.deleted', 'Trường bị xóa', '']]],
  ['Kiểu xem', [['view.created', 'Kiểu xem được tạo', ''], ['view.updated', 'Kiểu xem được sửa', ''], ['view.deleted', 'Kiểu xem bị xóa', ''], ['view.rows_entered', 'Dòng lọt vào kiểu xem', 'view']]]
];
const ROW_NAMED = '    {\n      "id": 393,\n      "order": "393.00000000000000000000",\n      "Mã": "YC-0393",\n      "Nội dung": "Sửa cửa kho tầng 1",\n      "Trạng thái": "Chờ vật tư",\n      "Mức độ": "Khẩn",\n      "Phụ trách": [\n        { "id": 14, "name": "Đỗ Văn Long" }\n      ],\n      "Hạn": "2026-12-01"\n    }';
const ROW_IDS = '    {\n      "id": 393,\n      "order": "393.00000000000000000000",\n      "field_1021": "YC-0393",\n      "field_1022": "Sửa cửa kho tầng 1",\n      "field_1024": "Chờ vật tư",\n      "field_1025": "Khẩn",\n      "field_1027": [\n        { "id": 14, "name": "Đỗ Văn Long" }\n      ],\n      "field_1028": "2026-12-01"\n    }';
const OLD_NAMED = '    {\n      "id": 393,\n      "Trạng thái": "Đang xử lý"\n    }';
const OLD_IDS = '    {\n      "id": 393,\n      "field_1024": "Đang xử lý"\n    }';
const payloadFor = (names, hookNo) => '{\n  "table_id": 112,\n  "group_id": 7,\n  "unit_id": 3,\n  "webhook_id": ' + hookNo + ',\n  "event_id": "0f5d3c4e-9a71-4c1b-8d2e-6b0f2a7c1e93",\n  "event_type": "rows.updated",\n  "items": [\n' + (names ? ROW_NAMED : ROW_IDS) + '\n  ],\n  "old_items": [\n' + (names ? OLD_NAMED : OLD_IDS) + '\n  ]\n}';
const ST = (ok) => 'chip ' + (ok ? 'chip-ok' : 'chip-err');
const activeOf = (w, actives) => (actives[w.id] === undefined ? w.active : actives[w.id]);
const statusOf = (on, auto) => (on ? { chip: 'chip chip-ok', label: 'Đang bật' } : auto ? { chip: 'chip chip-err', label: 'Đã tự tắt' } : { chip: 'chip chip-plain', label: 'Đang tắt' });

// Lớp Tailwind dùng chung của màn.
const PRE = 'pl-pre m-0 rounded-md bg-subtle-bg border border-line';
const LBL = 'text-xs font-medium text-muted';
const H = 'm-0 text-sm font-semibold text-strong';
const LIST_COLS = 'grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_150px_176px_96px] gap-3 items-center';
const LOG_COLS = 'grid grid-cols-[16px_112px_minmax(0,1fr)_104px_52px_164px] gap-3 items-center';

function useWebhooks() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const selId = s.sel || 'ts';
  const tab = s.tab || 'edit';
  const modes = s.modes || {};
  const names = s.names || {};
  const actives = s.actives || {};
  const evts = s.evts || {};
  const tested = s.tested === undefined ? true : s.tested;
  const openCall = s.call === undefined ? 'a1' : s.call;
  const idx = HOOKS.findIndex((h) => h.id === selId);
  const h = HOOKS[idx];
  const mode = modes[h.id] || h.mode;
  const useNames = names[h.id] === undefined ? h.names : names[h.id];
  const active = activeOf(h, actives);
  const evOf = (w) => evts[w.id] || w.events;
  const curEvents = evOf(h);
  const set = (patch) => setState(patch);
  const url = h.host + ' › ' + h.path;
  const reqText = (type, id, ts) => h.method + ' ' + url + '\ncontent-type: application/json\nuser-agent: MiraiKobo-Webhook/1.0\n' + SIGN(id, ts) + (h.headers.length ? '\n' + h.headers.map((x) => x.k.toLowerCase() + ': ' + (x.k === 'Authorization' ? '••••••' : x.v)).join('\n') : '') + '\n\n{ "event_type": "' + type + '", "items": [ … 1 dòng … ] }';
  const st = statusOf(active, h.auto);
  return {
    nav: NAV,
    hooks: HOOKS.map((w) => {
      const wm = modes[w.id] || w.mode;
      const ws = statusOf(activeOf(w, actives), w.auto);
      return { ...w, on: w.id === selId, pick: () => set({ sel: w.id, call: w.calls[0].id }),
        trigger: wm === 'all' ? 'Gửi mọi sự kiện' : 'Gửi khi có ' + evOf(w).length + ' sự kiện', stChip: ST(w.ok), statusChip: ws.chip, statusLabel: ws.label };
    }),
    cur: { ...h, names: useNames, active, showDeact: !active && h.auto,
      activeChip: st.chip, activeLabel: st.label,
      callSummary: h.calls.length + ' lần gọi gần nhất · ' + h.calls.filter((c) => c.ok).length + ' thành công' + (h.auto ? ' · 5 sự kiện lỗi liên tiếp' : '') },
    tabs: [['edit', 'Sửa'], ['log', 'Nhật ký gọi']].map(([id, label]) => ({ label, on: id === tab, count: id === 'log' ? h.calls.length : null, pick: () => set({ tab: id }) })),
    tabEdit: tab === 'edit', tabLog: tab === 'log', showLog: () => set({ tab: 'log' }),
    modes: [['all', 'Gửi mọi sự kiện'], ['custom', 'Tự chọn từng sự kiện']].map(([id, label]) => ({ label, on: mode === id, pick: () => set({ modes: { ...modes, [h.id]: id } }) })),
    modeCustom: mode === 'custom',
    groups: EVENT_GROUPS.map(([label, items]) => ({ label, items: items.map(([type, name, kind]) => {
      const on = curEvents.includes(type);
      let filter = '';
      if (kind === 'fields') filter = on && h.fields ? 'Khi đổi: ' + h.fields : 'Chỉ khi các trường này đổi…';
      if (kind === 'view') filter = 'Chọn kiểu xem…';
      return { type, name, on, filter, kind, toggle: () => set({ evts: { ...evts, [h.id]: on ? curEvents.filter((x) => x !== type) : curEvents.concat(type) } }) };
    }) })),
    toggleNames: () => set({ names: { ...names, [h.id]: !useNames } }),
    toggleActive: () => set({ actives: { ...actives, [h.id]: !active } }),
    reactivate: () => set({ actives: { ...actives, [h.id]: true } }),
    runTest: () => set({ tested: true }),
    tested, notTested: !tested,
    test: h.ok
      ? { chip: 'chip chip-ok', st: '200 OK · 176 ms', note: 'Gửi 1 dòng mẫu (YC-0393) tới ' + h.host + ' lúc 04/12 10:25.', req: reqText('rows.updated', 'msg_test_7f2a', '1796365500'), res: 'HTTP/1.1 200 OK\ncontent-type: application/json\n\n{\n  "nhan": true\n}' }
      : { chip: 'chip chip-err', st: '503 · 1,2 giây', note: 'Máy chủ ' + h.host + ' vẫn trả lỗi. Chưa nên bật lại.', req: reqText('rows.updated', 'msg_test_7f2b', '1796365510'), res: 'HTTP/1.1 503 Service Unavailable\n\n{\n  "loi": "bao tri he thong"\n}' },
    calls: h.calls.map((c, i) => ({ ...c, url, open: c.id === openCall, chip: ST(c.ok),
      toggle: () => set({ call: c.id === openCall ? null : c.id }),
      req: reqText(c.type, 'msg_' + (c.ev || c.id) + '_2Yk3', String(1796360000 + i * 3600)), res: 'HTTP/1.1 ' + c.st + ' · ' + (c.ms >= 1000 ? (c.ms / 1000).toLocaleString('vi-VN') + ' giây' : c.ms + ' ms') + '\n\n' + c.res })),
    payloadType: 'rows.updated · ' + (useNames ? 'tên trường' : 'mã trường'),
    payload: payloadFor(useNames, 30 + idx),
    delOpen: !!s.delDlg, askDel: () => set({ delDlg: true }), closeDel: () => set({ delDlg: false })
  };
}

const HELP = (
  <>
    <h3>Webhook</h3>
    <p>Báo cho hệ thống khác khi dòng, trường hoặc kiểu xem của bảng thay đổi. Chỉ gửi tới máy chủ đã khai; mỗi lần gửi đều được ký và ghi nhật ký 30 ngày.</p>
    <h3>Giới hạn an toàn</h3>
    <ul>
      <li>Chỉ gửi tới máy chủ đã khai trong cấu hình hệ thống.</li>
      <li>Không gửi trường nhạy cảm (như Lương), kể cả khi chọn “Gửi mọi sự kiện”.</li>
      <li>Tối đa 10 webhook mỗi bảng, 200 sự kiện mỗi lần gửi; dữ liệu lớn hơn được chia lô.</li>
      <li>Webhook chạy với quyền của người tạo, kiểm lại mỗi lần gửi.</li>
    </ul>
    <h3>Gọi thử</h3>
    <p>Gửi một dữ liệu mẫu tới máy chủ đã khai và xem phản hồi. Lần gọi thử không ghi vào nhật ký chính thức.</p>
  </>
);
const ChevD = () => <Icon d={IC.chevD} size={14} stroke={2} />;
// Ô chọn tĩnh của mockup.
const Sel = ({ v, label, mono, sm, disabled }) => (
  <div className={`sel min-w-0${sm ? " sel-sm" : ""}`}>
    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={label ? `${label}: ${v}` : undefined} disabled={disabled}>
      <span className={`sel-val${mono ? " font-mono text-xs" : ""}${disabled ? " text-faint" : ""}`}>{v}</span><ChevD />
    </button>
  </div>
);
const TOOL = 'btn ghost sm text-subtle';

export default function Webhooks() {
  const { nav, hooks, cur, tabs, tabEdit, showLog, reactivate, toggleNames, modes, modeCustom, groups, toggleActive, runTest, tabLog, calls, tested, test, notTested, payloadType, payload, delOpen, askDel, closeDel } = useWebhooks();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", ["Bảng dữ liệu", "#/Tables"], ["Yêu cầu sửa chữa", "#/Tables"]]}
            title="Webhook"
            meta={<span>3 / 10 webhook của bảng</span>}
            help={HELP}
            actions={<button className="btn primary" type="button"><Icon d={IC.plus} size={15} stroke={2} />Tạo webhook</button>}
          />
          <div className="flex gap-1 items-center p-1 border border-line rounded-lg bg-white flex-wrap" role="toolbar" aria-label="Thanh công cụ bảng">
            <button className="btn ghost sm font-semibold text-strong" type="button" aria-haspopup="listbox"><Icon d={I.table} size={15} />Lưới · Tất cả phiếu<ChevD /></button>
            <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
            <button className={TOOL} type="button">Lọc</button>
            <button className={TOOL} type="button">Sắp xếp</button>
            <button className={TOOL} type="button">Gom nhóm</button>
            <button className={TOOL} type="button">Ẩn trường</button>
            <span className="grow" />
            <button className={TOOL} type="button">Chia sẻ kiểu xem</button>
            <button className="btn sm bg-primary-50 text-primary border-primary-200 font-semibold" type="button" aria-pressed="true"><Icon d={I.link} size={15} />Webhook 3</button>
          </div>
          <section className="border border-line rounded-lg bg-white" aria-label="Danh sách webhook">
            <div className={LIST_COLS + " px-4 h-9 border-b border-line bg-subtle-bg text-xs font-medium text-muted rounded-t-lg"}>
              <span>Tên</span><span>Đích</span><span>Sự kiện</span><span>Lần gọi cuối</span><span>Trạng thái</span>
            </div>
            {(hooks || []).map((w) => (
              <button key={w.id} className={LIST_COLS + ` w-full h-10 px-4 border-0 border-b border-line last:border-b-0 last:rounded-b-lg [font-family:inherit] text-sm text-left cursor-pointer ${w.on ? "bg-primary-50 shadow-[inset_2px_0_0_var(--color-primary)]" : "bg-white hover:bg-hover"}`} type="button" onClick={w.pick} aria-pressed={w.on}>
                <span className={`truncate font-medium ${w.on ? "text-primary" : "text-strong"}`}>{w.name}</span>
                <span className="truncate font-mono text-xs text-muted">{w.method} · {w.host} › {w.path}</span>
                <span className="text-muted">{w.trigger}</span>
                <span className="flex items-center gap-2 text-muted tabular-nums">{w.last}<span className={w.stChip}>{w.lastSt}</span></span>
                <span><span className={w.statusChip}>{w.statusLabel}</span></span>
              </button>
            ))}
          </section>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(300px,360px)] gap-4 items-start">
            <section className="border border-line rounded-lg bg-white min-w-0" aria-label="Chi tiết webhook">
              <div className="px-4 pt-3 border-b border-line flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h2 className="m-0 text-base font-semibold text-strong truncate">{cur.name}</h2>
                  <span className={cur.activeChip}>{cur.activeLabel}</span>
                </div>
                <div className="tabs border-b-0 mb-0" role="tablist" aria-label="Chi tiết webhook">
                  {(tabs || []).map((t) => (
                    <button key={t.label} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                      {t.label}{t.count != null ? <span className="tab-count">{t.count}</span> : null}
                    </button>
                  ))}
                </div>
              </div>
              {tabEdit ? (
                <>
                  <div className="p-4 flex flex-col gap-4">
                    {cur.showDeact ? (
                      <div className="callout warn flex gap-3 items-start">
                        <Icon d={IC.alert} />
                        <span className="flex-1">
                          <b>Webhook đã tự tắt</b> vì 5 sự kiện liên tiếp đều gửi lỗi. Xem{" "}
                          <button className="link min-h-0" type="button" onClick={showLog}>nhật ký gọi</button>
                          {" "}để tìm nguyên nhân, rồi bấm Bật lại. Nhớ bấm Lưu sau khi bật.
                        </span>
                        <button className="btn sm" type="button" onClick={reactivate}>Bật lại</button>
                      </div>
                    ) : null}
                    <div className="grid grid-cols-[96px_160px_minmax(0,1fr)] gap-x-3 gap-y-3">
                      <label className="af m-0 col-span-2">
                        <span className="af-label">Tên</span>
                        <input key={cur.id} className="input" defaultValue={cur.name} readOnly />
                      </label>
                      <div className="af m-0 justify-end">
                        <label className="flex items-center gap-2 text-sm h-8">
                          <input className="switch" type="checkbox" checked={cur.active} onChange={toggleActive} />
                          <span>Đang bật</span>
                          <HelpTip>Tắt thì sự kiện mới không được gửi; sự kiện đã xếp hàng vẫn ghi vào nhật ký là Bỏ qua.</HelpTip>
                        </label>
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Phương thức</span>
                        <Sel v={cur.method} label="Phương thức" />
                      </div>
                      <div className="af m-0">
                        <span className="af-label inline-flex items-center gap-1">Máy chủ đã khai<HelpTip>Chỉ chọn trong danh sách mã máy chủ đã khai trong cấu hình hệ thống.</HelpTip></span>
                        <Sel v={cur.host} label="Máy chủ đã khai" mono />
                      </div>
                      <label className="af m-0">
                        <span className="af-label">Đường dẫn</span>
                        <input key={cur.id} className="input font-mono text-xs" defaultValue={cur.path} readOnly />
                      </label>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <input className="switch" type="checkbox" checked={cur.names} onChange={toggleNames} />
                      <span>Dùng tên trường thay cho mã trong dữ liệu gửi</span>
                      <HelpTip>Bật: "Trạng thái": "Chờ vật tư". Tắt: "field_1024": "Chờ vật tư".</HelpTip>
                    </label>
                    <div className="flex flex-col gap-3 border-t border-line pt-4">
                      <div className="flex items-center gap-3">
                        <h3 className={H + " flex-1"}>Sự kiện nào gửi webhook?</h3>
                        <div className="segmented w-80" role="radiogroup" aria-label="Chế độ sự kiện">
                          {(modes || []).map((m) => (
                            <button key={m.label} className={m.on ? "on" : ""} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                          ))}
                        </div>
                      </div>
                      {modeCustom ? (
                        <div className="grid grid-cols-3 gap-4">
                          {(groups || []).map((g) => (
                            <fieldset key={g.label} className="m-0 p-0 border-0 min-w-0 flex flex-col gap-1">
                              <legend className={LBL + " mb-1 p-0"}>{g.label}</legend>
                              {(g.items || []).map((e) => (
                                <div key={e.type} className="flex flex-col gap-1">
                                  <label className="flex items-start gap-2 py-0.5 text-sm cursor-pointer">
                                    <input className="cb mt-0.5" type="checkbox" checked={e.on} onChange={e.toggle} />
                                    <span className="min-w-0 flex flex-col">
                                      <span className="inline-flex items-center gap-1">{e.name}{e.kind === "fields" ? <HelpTip>“Dòng được sửa” chỉ gửi khi giá trị của các trường đã chọn thay đổi.</HelpTip> : null}</span>
                                      <span className="font-mono text-xs text-muted">{e.type}</span>
                                    </span>
                                  </label>
                                  {e.kind ? <div className="pl-6"><Sel v={e.filter} label={e.kind === "fields" ? "Trường cần đổi" : "Kiểu xem"} sm disabled={!e.on} /></div> : null}
                                </div>
                              ))}
                            </fieldset>
                          ))}
                        </div>
                      ) : (
                        <p className="m-0 text-sm text-muted">Gửi mọi sự kiện của dòng, trường và kiểu xem trong bảng. Trường nhạy cảm vẫn không được gửi.</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 border-t border-line pt-4">
                      <h3 className={H + " inline-flex items-center gap-1"}>Tiêu đề bổ sung<HelpTip>Giá trị tiêu đề lưu mã hóa và không đi theo khi xuất gói. Muốn dùng mã bí mật thì chọn từ kho bí mật.</HelpTip></h3>
                      {(cur.headers || []).map((x) => (
                        <div key={cur.id + x.k} className="grid grid-cols-[200px_minmax(0,1fr)_28px] gap-2 items-center">
                          <input className="input font-mono text-xs" defaultValue={x.k} aria-label="Tên tiêu đề" readOnly />
                          <input className="input font-mono text-xs" defaultValue={x.v} aria-label="Giá trị tiêu đề" readOnly />
                          <button className="icon-btn" type="button" aria-label={`Xóa tiêu đề ${x.k}`}><Icon d={I.trash} size={15} /></button>
                        </div>
                      ))}
                      <div className="grid grid-cols-[200px_minmax(0,1fr)_28px] gap-2 items-center">
                        <input className="input" placeholder="Tên" aria-label="Tên tiêu đề mới" readOnly />
                        <input className="input" placeholder="Giá trị" aria-label="Giá trị tiêu đề mới" readOnly />
                        <span />
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 border-t border-line pt-4">
                      <h3 className={H}>Ký và gửi lại</h3>
                      <dl className="m-0 grid grid-cols-[112px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
                        <dt className="text-muted">Khóa ký</dt>
                        <dd className="m-0 flex items-center gap-2 flex-wrap"><span className="font-mono text-xs text-fg">whsec_••••••••3f2a</span><span className="text-xs text-muted">trong kho bí mật</span><button className="link min-h-0 text-sm" type="button">Xoay khóa</button></dd>
                        <dt className="text-muted">Tiêu đề ký</dt>
                        <dd className="m-0 font-mono text-xs text-fg self-center">webhook-id · webhook-timestamp · webhook-signature</dd>
                        <dt className="text-muted">Gửi lại khi lỗi</dt>
                        <dd className="m-0 text-fg">Mỗi sự kiện gửi tối đa 5 lần: lần đầu và 4 lần gửi lại sau 1, 5, 15, 60 phút</dd>
                        <dt className="text-muted">Tự tắt</dt>
                        <dd className="m-0 text-fg">Khi 5 sự kiện liên tiếp đều lỗi, báo người tạo webhook</dd>
                      </dl>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-3 border-t border-line">
                    <button className="btn" type="button" onClick={runTest}><Icon d={I.play} size={14} />Gọi thử</button>
                    <span className="grow" />
                    <button className="btn ghost text-error" type="button" onClick={askDel}>Xóa webhook</button>
                    <button className="btn primary" type="button">Lưu</button>
                  </div>
                </>
              ) : null}
              {tabLog ? (
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-4 py-2.5 text-xs">
                    <span className="flex-1 text-fg">{cur.callSummary}</span>
                    <span className="text-muted">Giữ nhật ký 30 ngày</span>
                  </div>
                  <div className={LOG_COLS + " px-4 h-8 border-y border-line bg-subtle-bg text-xs font-medium text-muted"}>
                    <span /><span>Sự kiện</span><span>Đích</span><span>Lúc</span><span>Lần thử</span><span>Kết quả</span>
                  </div>
                  {(calls || []).map((c) => (
                    <div key={c.id} className="border-b border-line last:border-b-0">
                      <button className={LOG_COLS + ` w-full min-h-10 px-4 border-0 [font-family:inherit] text-sm text-left cursor-pointer ${c.open ? "bg-subtle-bg" : "bg-white hover:bg-hover"}`} type="button" onClick={c.toggle} aria-expanded={c.open}>
                        <Icon d={c.open ? IC.chevD : IC.chevR} size={14} stroke={2} className="text-muted" />
                        <span className="font-mono text-xs font-semibold text-strong truncate">{c.type}</span>
                        <span className="font-mono text-xs text-muted truncate">{c.url}</span>
                        <span className="text-xs text-muted tabular-nums">{c.at}</span>
                        <span className="text-xs text-muted tabular-nums">{c.attempt}</span>
                        <span><span className={c.chip}>{c.st}</span></span>
                      </button>
                      {c.open ? (
                        <div className="grid grid-cols-2 gap-3 px-4 pb-3 pt-1 bg-subtle-bg">
                          <div className="flex flex-col gap-1 min-w-0"><span className={LBL}>Yêu cầu</span><pre className={PRE + " bg-white max-h-55"}>{c.req}</pre></div>
                          <div className="flex flex-col gap-1 min-w-0"><span className={LBL}>Phản hồi</span><pre className={PRE + " bg-white max-h-55"}>{c.res}</pre></div>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
            <aside className="flex flex-col gap-4 min-w-0">
              <section className="border border-line rounded-lg bg-white" aria-label="Kết quả gọi thử">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                  <h2 className={H + " flex-1"}>Gọi thử</h2>
                  {tested ? <span className={test.chip}>{test.st}</span> : null}
                </div>
                <div className="p-4 flex flex-col gap-2">
                  {tested ? (
                    <>
                      <span className="text-xs text-muted">{test.note}</span>
                      <span className={LBL + " mt-1"}>Yêu cầu</span>
                      <pre className={PRE + " max-h-50"}>{test.req}</pre>
                      <span className={LBL + " mt-1"}>Phản hồi</span>
                      <pre className={PRE + " max-h-30"}>{test.res}</pre>
                    </>
                  ) : null}
                  {notTested ? (
                    <p className="m-0 text-sm text-muted">Chưa gọi thử. Bấm “Gọi thử” để gửi một dữ liệu mẫu tới máy chủ đã khai và xem phản hồi. Lần gọi thử không ghi vào nhật ký chính thức.</p>
                  ) : null}
                </div>
              </section>
              <section className="border border-line rounded-lg bg-white" aria-label="Mẫu dữ liệu gửi">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                  <h2 className={H + " flex-1"}>Mẫu dữ liệu gửi</h2>
                  <span className="font-mono text-xs text-muted">{payloadType}</span>
                </div>
                <div className="p-4">
                  <pre className={PRE + " max-h-75"}>{payload}</pre>
                </div>
              </section>
            </aside>
          </div>
          <ConfirmDialog open={delOpen} title="Xóa webhook?" confirm="Xóa webhook" danger onConfirm={closeDel} onClose={closeDel}>
            <p className="m-0">Webhook “{cur.name}” sẽ bị xóa và ngừng gửi sự kiện. Không hoàn tác được.</p>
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
