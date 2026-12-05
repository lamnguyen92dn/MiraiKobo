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
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"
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
const EVENTS = [
  ['rows.created', 'Dòng được tạo', ''],
  ['rows.updated', 'Dòng được sửa', 'fields'],
  ['rows.deleted', 'Dòng bị xóa', ''],
  ['field.created', 'Trường được tạo', ''],
  ['field.updated', 'Trường được sửa', ''],
  ['field.deleted', 'Trường bị xóa', ''],
  ['view.created', 'Kiểu xem được tạo', ''],
  ['view.updated', 'Kiểu xem được sửa', ''],
  ['view.deleted', 'Kiểu xem bị xóa', ''],
  ['view.rows_entered', 'Dòng lọt vào kiểu xem', 'view']
];
const ROW_NAMED = '    {\n      "id": 393,\n      "order": "393.00000000000000000000",\n      "Mã": "YC-0393",\n      "Nội dung": "Sửa cửa kho tầng 1",\n      "Trạng thái": "Chờ vật tư",\n      "Mức độ": "Khẩn",\n      "Phụ trách": [\n        { "id": 14, "name": "Đỗ Văn Long" }\n      ],\n      "Hạn": "2026-12-01"\n    }';
const ROW_IDS = '    {\n      "id": 393,\n      "order": "393.00000000000000000000",\n      "field_1021": "YC-0393",\n      "field_1022": "Sửa cửa kho tầng 1",\n      "field_1024": "Chờ vật tư",\n      "field_1025": "Khẩn",\n      "field_1027": [\n        { "id": 14, "name": "Đỗ Văn Long" }\n      ],\n      "field_1028": "2026-12-01"\n    }';
const OLD_NAMED = '    {\n      "id": 393,\n      "Trạng thái": "Đang xử lý"\n    }';
const OLD_IDS = '    {\n      "id": 393,\n      "field_1024": "Đang xử lý"\n    }';
const payloadFor = (names, hookNo) => '{\n  "table_id": 112,\n  "group_id": 7,\n  "unit_id": 3,\n  "webhook_id": ' + hookNo + ',\n  "event_id": "0f5d3c4e-9a71-4c1b-8d2e-6b0f2a7c1e93",\n  "event_type": "rows.updated",\n  "items": [\n' + (names ? ROW_NAMED : ROW_IDS) + '\n  ],\n  "old_items": [\n' + (names ? OLD_NAMED : OLD_IDS) + '\n  ]\n}';
const ST = (ok) => 'chip ' + (ok ? 'chip-ok' : 'chip-err');

// Lớp Tailwind dùng chung của màn.
const TB = 'inline-flex gap-1.5 items-center py-1.5 px-2.5 rounded-[9px] text-[13px]';
const FONT_INHERIT = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
const itemCls = (on) => `grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 gap-x-4 items-center w-full rounded-xl bg-white ${FONT_INHERIT} text-inherit text-left cursor-pointer `
  + (on ? 'border-2 border-primary py-2.75 px-3.25' : 'py-3 px-3.5 border border-line-strong hover:border-[#b9c6e4]');
const radioCls = (on) => 'flex gap-2.5 items-center w-full py-2 px-2.5 border rounded-[10px] [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-inherit cursor-pointer text-left '
  + (on ? 'border-primary bg-[#f6f8fd]' : 'border-line-strong bg-white');
const dotCls = (on) => 'size-4 rounded-full border-[1.5px] flex-none inline-flex items-center justify-center '
  + (on ? "border-primary after:content-[''] after:size-2 after:rounded-full after:bg-primary" : 'border-[#9aa1ad]');
const BOX = 'flex items-center gap-2 min-h-9.5 py-0 px-3 border border-line-strong rounded-[10px] bg-white text-[13.5px]';
const SEC = 'border-t border-t-line pt-3.5 flex flex-col gap-2.5';

function useWebhooks() {
  const [state, setState] = useMergeState(() => ({}));
  
  const s = state || {};
  const selId = s.sel || 'ts';
  const tab = s.tab || 'edit';
  const modes = s.modes || {};
  const names = s.names || {};
  const actives = s.actives || {};
  const tested = s.tested === undefined ? true : s.tested;
  const openCall = s.call === undefined ? 'a1' : s.call;
  const idx = HOOKS.findIndex((h) => h.id === selId);
  const h = HOOKS[idx];
  const mode = modes[h.id] || h.mode;
  const useNames = names[h.id] === undefined ? h.names : names[h.id];
  const active = actives[h.id] === undefined ? h.active : actives[h.id];
  const set = (patch) => setState(patch);
  const url = h.host + ' › ' + h.path;
  const reqText = (type, id, ts) => h.method + ' ' + url + '\ncontent-type: application/json\nuser-agent: MiraiKobo-Webhook/1.0\n' + SIGN(id, ts) + (h.headers.length ? '\n' + h.headers.map((x) => x.k.toLowerCase() + ': ' + (x.k === 'Authorization' ? '••••••' : x.v)).join('\n') : '') + '\n\n{ "event_type": "' + type + '", "items": [ … 1 dòng … ] }';
  return {
    nav: NAV,
    hooks: HOOKS.map((w) => {
      const wm = modes[w.id] || w.mode;
      const wa = actives[w.id] === undefined ? w.active : actives[w.id];
      return { ...w, on: w.id === selId, cls: itemCls(w.id === selId), pick: () => set({ sel: w.id, call: w.calls[0].id }),
        trigger: wm === 'all' ? 'Gửi mọi sự kiện' : 'Gửi khi có ' + w.events.length + ' sự kiện', stChip: ST(w.ok), off: !wa && w.auto };
    }),
    cur: { ...h, names: useNames, active, showDeact: !active && h.auto,
      activeChip: active ? 'chip chip-ok' : 'chip chip-err', activeLabel: active ? 'Đang bật' : (h.auto ? 'Đã tự tắt' : 'Đang tắt'),
      callSummary: h.calls.length + ' lần gọi gần nhất · ' + h.calls.filter((c) => c.ok).length + ' thành công' + (h.auto ? ' · 5 sự kiện lỗi liên tiếp' : '') },
    tabs: [['edit', 'Sửa'], ['log', 'Nhật ký gọi']].map(([id, label]) => ({ label, cls: id === tab ? 'on' : '', pick: () => set({ tab: id }) })),
    tabEdit: tab === 'edit', tabLog: tab === 'log',
    modeAll: { on: mode === 'all', cls: radioCls(mode === 'all'), dotCls: dotCls(mode === 'all'), pick: () => set({ modes: { ...modes, [h.id]: 'all' } }) },
    modeCustom: { on: mode === 'custom', cls: radioCls(mode === 'custom'), dotCls: dotCls(mode === 'custom'), pick: () => set({ modes: { ...modes, [h.id]: 'custom' } }) },
    events: EVENTS.map(([type, name, kind]) => {
      const on = h.events.includes(type);
      let filter = '';
      if (kind === 'fields') filter = on && h.fields ? 'Khi đổi: ' + h.fields : 'Chỉ khi các trường này đổi…';
      if (kind === 'view') filter = 'Chọn kiểu xem…';
      return { type, name, on, filter, filterCls: kind ? 'text-[12px] border border-line-strong rounded-lg py-1 px-2 whitespace-nowrap overflow-hidden text-ellipsis ' + (on ? 'text-[#4b5563] bg-white' : 'text-[#b0b6c0] bg-[#f7f8fa]') : '' };
    }),
    toggleNames: () => set({ names: { ...names, [h.id]: !useNames } }),
    toggleActive: () => set({ actives: { ...actives, [h.id]: !active } }),
    reactivate: () => set({ actives: { ...actives, [h.id]: true } }),
    runTest: () => set({ tested: true }),
    tested, notTested: !tested,
    test: h.ok
      ? { chip: 'chip chip-ok', st: '200 OK · 176 ms', note: 'Gửi 1 dòng mẫu (YC-0393) tới ' + h.host + ' lúc 04/12 10:25.', req: reqText('rows.updated', 'msg_test_7f2a', '1796365500'), res: 'HTTP/1.1 200 OK\ncontent-type: application/json\n\n{\n  "nhan": true\n}' }
      : { chip: 'chip chip-err', st: '503 · 1,2 giây', note: 'Máy chủ ' + h.host + ' vẫn trả lỗi. Chưa nên bật lại.', req: reqText('rows.updated', 'msg_test_7f2b', '1796365510'), res: 'HTTP/1.1 503 Service Unavailable\n\n{\n  "loi": "bao tri he thong"\n}' },
    calls: h.calls.map((c, i) => ({ ...c, url, open: c.id === openCall, caret: c.id === openCall ? '▴' : '▾', chip: ST(c.ok),
      toggle: () => set({ call: c.id === openCall ? null : c.id }),
      req: reqText(c.type, 'msg_' + (c.ev || c.id) + '_2Yk3', String(1796360000 + i * 3600)), res: 'HTTP/1.1 ' + c.st + ' · ' + (c.ms >= 1000 ? (c.ms / 1000).toLocaleString('vi-VN') + ' giây' : c.ms + ' ms') + '\n\n' + c.res })),
    payloadType: 'rows.updated · ' + (useNames ? 'tên trường' : 'mã trường'),
    payload: payloadFor(useNames, 30 + idx)
  };
}

export default function Webhooks() {
  const { nav, hooks, cur, tabs, tabEdit, reactivate, toggleNames, modeAll, modeCustom, events, toggleActive, runTest, tabLog, calls, tested, test, notTested, payloadType, payload } = useWebhooks();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head mb-0">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Yêu cầu sửa chữa</p>
              <h1>Webhook của bảng Yêu cầu sửa chữa</h1>
              <p className="sub">
                Báo cho hệ thống khác khi dòng, trường hoặc kiểu xem thay đổi. Chỉ gửi tới máy chủ đã khai; mỗi lần gửi đều được ký và ghi nhật ký.
              </p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn primary" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Tạo webhook
            </button>
          </header>
          <div className="flex gap-1 items-center p-1.5 border border-line rounded-[14px] bg-white flex-wrap" role="toolbar" aria-label="Thanh công cụ bảng">
            <span className={TB + " font-semibold text-strong"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5h16v14H4zM4 10h16M10 10v9" />
              </svg>
              Lưới · Tất cả phiếu ▾
            </span>
            {" "}
            <span className="w-px h-5 bg-line my-0 mx-1" />
            {" "}
            <span className={TB + " text-[#4b5563]"}>Lọc</span>
            <span className={TB + " text-[#4b5563]"}>Sắp xếp</span>
            <span className={TB + " text-[#4b5563]"}>Gom nhóm</span>
            <span className={TB + " text-[#4b5563]"}>Ẩn trường</span>
            {" "}
            <span className="grow" />
            {" "}
            <span className={TB + " text-[#4b5563]"}>Chia sẻ kiểu xem</span>
            {" "}
            <span className={TB + " bg-[#f2f5fc] text-primary font-semibold"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
              </svg>
              Webhook 3
            </span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
            <div className="flex flex-col gap-3.5">
              <section className="card flex flex-col gap-2" aria-label="Danh sách webhook">
                <div className="card-head mb-1"><h3>3 webhook</h3></div>
                {(hooks || []).map((w, i_w) => (
                  <Fragment key={i_w}>
                    {" "}
                    <button className={w.cls} type="button" onClick={w.pick} aria-pressed={w.on}>
                      <span className="flex flex-col gap-0.75 min-w-0">
                        <span className="font-semibold text-[14px] text-strong">{w.name}</span>
                        <span className="mono font-mono text-[12.5px] text-muted">{w.method} · {w.host} › {w.path}</span>
                      </span>
                      {" "}
                      <span className="flex flex-col items-end gap-1 text-[12px] text-muted">
                        <span>{w.trigger}</span>
                        <span>Lần gọi cuối: {w.last} <span className={w.stChip}>{w.lastSt}</span></span>
                        {w.off ? (
                          <span className="chip chip-err">Đã tự tắt</span>
                        ) : null}
                      </span>
                    </button>
                    {" "}
                  </Fragment>
                ))}
              </section>
              <section className="card flex flex-col gap-3.5" aria-label="Chi tiết webhook">
                <div className="row-between">
                  <div><small>Đang mở</small><h3 className="mt-0.5 mb-0 mx-0">{cur.name}</h3></div>
                  <span className={cur.activeChip}>{cur.activeLabel}</span>
                </div>
                <div className="tabs">
                  {(tabs || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                  ))}
                </div>
                {tabEdit ? (
                  <>
                    {cur.showDeact ? (
                      <div className="callout warn flex gap-3 items-start">
                        <span className="flex-1">
                          <b>Webhook đã bị tắt</b>
                          <br />
                          Hệ thống đã tự tắt webhook này vì 5 sự kiện liên tiếp đều gửi lỗi. Xem nhật ký gọi để tìm nguyên nhân, rồi bấm Bật lại. Nhớ bấm Lưu sau khi bật.
                        </span>
                        <button className="btn sm" type="button" onClick={reactivate}>Bật lại</button>
                      </div>
                    ) : null}
                    <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-y-3 gap-x-3.5">
                      <div className="af m-0 col-span-full">
                        <span className="af-label">Tên</span>
                        <input className="input" defaultValue={cur.name} aria-label="Tên webhook" readOnly />
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Phương thức</span>
                        <div className={BOX}><b>{cur.method}</b><span className="grow" /><small className="text-muted">▾</small></div>
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Máy chủ đã khai</span>
                        <div className={BOX}><b className="mono text-[13px] font-mono">{cur.host}</b><span className="grow" /><small className="text-muted">▾</small></div>
                      </div>
                      <div className="af m-0 col-span-full">
                        <span className="af-label">Đường dẫn</span>
                        <input className="input mono text-[13px] font-mono" defaultValue={cur.path} aria-label="Đường dẫn" readOnly />
                      </div>
                      <div className="af m-0 col-span-full">
                        <span className="af-label">Tên trường trong dữ liệu gửi</span>
                        <label className="setting-row py-1 px-0">
                          <input className="switch" type="checkbox" checked={cur.names} onChange={toggleNames} />
                          <span><b>Dùng tên trường thay cho mã</b><small>Bật: "Trạng thái": "Chờ vật tư". Tắt: "field_1024": "Chờ vật tư".</small></span>
                        </label>
                      </div>
                    </div>
                    <div className={SEC}>
                      <h4 className="m-0">Sự kiện nào gửi webhook?</h4>
                      <button className={modeAll.cls} type="button" onClick={modeAll.pick} role="radio" aria-checked={modeAll.on}>
                        <span className={modeAll.dotCls} />
                        Gửi mọi sự kiện
                      </button>
                      {" "}
                      <button className={modeCustom.cls} type="button" onClick={modeCustom.pick} role="radio" aria-checked={modeCustom.on}>
                        <span className={modeCustom.dotCls} />
                        Tự chọn từng sự kiện
                      </button>
                      {modeCustom.on ? (
                        <>
                          <div className="border border-line rounded-xl py-1 px-2.5">
                            {(events || []).map((e, i_e) => (
                              <div key={i_e} className="grid grid-cols-[20px_minmax(0,1fr)_230px] gap-2 items-center py-1.5 px-1 border-b border-b-[#f0f1f4] text-[13px] last:border-b-0">
                                <input type="checkbox" readOnly checked={e.on} aria-label={e.name} />
                                <span>{e.name} <small className="muted mono font-mono">{e.type}</small></span>
                                <span className={e.filterCls}>{e.filter}</span>
                              </div>
                            ))}
                          </div>
                          <p className="small muted m-0">“Dòng được sửa” chỉ gửi khi giá trị của các trường đã chọn thay đổi.</p>
                        </>
                      ) : null}
                    </div>
                    <div className={SEC}>
                      <h4 className="m-0">Tiêu đề bổ sung</h4>
                      {(cur.headers || []).map((h, i_h) => (
                        <div key={i_h} className="grid grid-cols-[200px_minmax(0,1fr)_32px] gap-2 items-center mb-1.5">
                          <input className="input mono text-[12.5px] font-mono" defaultValue={h.k} aria-label="Tên tiêu đề" readOnly />
                          <input className="input mono text-[12.5px] font-mono" defaultValue={h.v} aria-label="Giá trị tiêu đề" readOnly />
                          <button className="icon-btn w-8 h-8" type="button" aria-label="Xóa tiêu đề">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      <div className="grid grid-cols-[200px_minmax(0,1fr)_32px] gap-2 items-center mb-1.5">
                        <input className="input" placeholder="Tên" aria-label="Tên tiêu đề mới" readOnly />
                        <input className="input" placeholder="Giá trị" aria-label="Giá trị tiêu đề mới" readOnly />
                        <span />
                      </div>
                      <p className="small muted m-0">Giá trị tiêu đề lưu mã hóa và không đi theo khi xuất gói. Muốn dùng mã bí mật thì chọn từ kho bí mật.</p>
                    </div>
                    <div className={SEC}>
                      <h4 className="m-0">Ký và gửi lại</h4>
                      <dl className="kv plain m-0">
                        <div>
                          <dt>Khóa ký</dt>
                          <dd>
                            <span className="mono font-mono">whsec_••••••••3f2a</span>
                            {" "}
                            <small className="muted">· trong kho bí mật</small>
                            {" "}
                            <button className="link min-h-0 text-[13px]" type="button">Xoay khóa</button>
                          </dd>
                        </div>
                        <div><dt>Tiêu đề ký</dt><dd className="mono text-[12.5px] font-mono">webhook-id · webhook-timestamp · webhook-signature</dd></div>
                        <div><dt>Gửi lại khi lỗi</dt><dd>Mỗi sự kiện gửi tối đa 5 lần: lần đầu và 4 lần gửi lại sau 1, 5, 15, 60 phút</dd></div>
                        <div><dt>Tự tắt</dt><dd>Khi 5 sự kiện liên tiếp đều lỗi, báo người tạo webhook</dd></div>
                      </dl>
                    </div>
                    <label className="setting-row py-1 px-0">
                      <input className="switch" type="checkbox" checked={cur.active} onChange={toggleActive} />
                      <span><b>Đang bật</b><small>Tắt thì sự kiện mới không được gửi; sự kiện đã xếp hàng vẫn ghi vào nhật ký là Bỏ qua.</small></span>
                    </label>
                    <div className="actions-bar m-0">
                      <button className="btn" type="button" onClick={runTest}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M7 4v16l13-8z" />
                        </svg>
                        Gọi thử
                      </button>
                      {" "}
                      <span className="grow" />
                      {" "}
                      <button className="link text-[#a12a2a]" type="button">Xóa webhook</button>
                      {" "}
                      <button className="btn primary" type="button">Lưu</button>
                    </div>
                  </>
                ) : null}
                {tabLog ? (
                  <>
                    <div className="row-between"><small>{cur.callSummary}</small><small className="muted">Giữ nhật ký 30 ngày</small></div>
                    {(calls || []).map((c, i_c) => (
                      <div key={i_c} className="border border-line rounded-xl bg-white overflow-hidden">
                        <button className={`grid grid-cols-[minmax(0,1fr)_auto_auto] gap-3 items-center w-full py-2.5 px-3 border-0 bg-white hover:bg-[#fafbfc] ${FONT_INHERIT} text-inherit text-left cursor-pointer`} type="button" onClick={c.toggle} aria-expanded={c.open}>
                          <span className="flex flex-col gap-0.5 min-w-0">
                            <span className="font-mono text-[12.5px] text-strong font-semibold">{c.type}</span>
                            <small className="muted mono overflow-hidden text-ellipsis whitespace-nowrap font-mono">{c.url}</small>
                          </span>
                          <small className="muted">{c.at} · {c.attempt}</small>
                          <span className={c.chip}>{c.st} {c.caret}</span>
                        </button>
                        {c.open ? (
                          <div className="grid grid-cols-[1fr_1fr] gap-2.5 pt-0 pb-3 px-3">
                            <div><span className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] uppercase">Yêu cầu</span><pre className="pl-pre max-h-55">{c.req}</pre></div>
                            <div><span className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] uppercase">Phản hồi</span><pre className="pl-pre max-h-55">{c.res}</pre></div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </>
                ) : null}
              </section>
            </div>
            <aside className="flex flex-col gap-3.5">
              <section className="card flex flex-col gap-2.5" aria-label="Kết quả gọi thử">
                <div className="row-between">
                  <h3 className="m-0">Gọi thử</h3>
                  {tested ? (
                    <span className={test.chip}>{test.st}</span>
                  ) : null}
                </div>
                {tested ? (
                  <>
                    {" "}
                    <small className="muted">{test.note}</small>
                    {" "}
                    <span className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] uppercase">Yêu cầu</span>
                    <pre className="pl-pre max-h-57.5">{test.req}</pre>
                    <span className="text-[11px] tracking-[.06em] font-bold text-[#9aa1ad] uppercase">Phản hồi</span>
                    <pre className="pl-pre max-h-30">{test.res}</pre>
                  </>
                ) : null}
                {notTested ? (
                  <p className="small muted m-0">
                    Bấm “Gọi thử” để gửi một dữ liệu mẫu tới máy chủ đã khai và xem phản hồi. Lần gọi thử không ghi vào nhật ký chính thức.
                  </p>
                ) : null}
              </section>
              <section className="card flex flex-col gap-2" aria-label="Mẫu dữ liệu gửi">
                <div className="row-between"><h3 className="m-0">Mẫu dữ liệu gửi</h3><small className="mono muted font-mono">{payloadType}</small></div>
                <pre className="pl-pre max-h-82.5">{payload}</pre>
              </section>
              <section className="card flex flex-col gap-1.5" aria-label="Giới hạn">
                <h3 className="m-0">Giới hạn an toàn</h3>
                <ul className="small m-0 pl-4.5 leading-[1.7]">
                  <li>Chỉ gửi tới máy chủ đã khai trong cấu hình hệ thống.</li>
                  <li>Không gửi trường nhạy cảm (như Lương), kể cả khi chọn “Gửi mọi sự kiện”.</li>
                  <li>Tối đa 10 webhook mỗi bảng, 200 sự kiện mỗi lần gửi; dữ liệu lớn hơn được chia lô.</li>
                  <li>Webhook chạy với quyền của người tạo, kiểm lại mỗi lần gửi.</li>
                </ul>
              </section>
            </aside>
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
