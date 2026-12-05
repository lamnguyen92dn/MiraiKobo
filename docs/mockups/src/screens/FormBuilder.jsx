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
  text: "M5 6h14M12 6v13M9 19h6"
};
const ACTIVE = 'forms';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const BASE = [
  { id: 'type', name: 'Loại vật phẩm', req: true, kind: 'select', desc: 'Mỗi đề nghị một loại vật phẩm' },
  { id: 'qty', name: 'Số lượng', req: true, kind: 'number', desc: '' },
  { id: 'reason', name: 'Lý do', req: true, kind: 'text', desc: '' },
  { id: 'urgent', name: 'Cần gấp?', req: false, kind: 'bool', desc: '' },
  { id: 'need', name: 'Ngày cần', req: true, kind: 'date', desc: 'Bắt buộc khi đang hiện', cond: 'Cần gấp? = Có' },
  { id: 'attach', name: 'Đính kèm', req: false, kind: 'file', desc: 'Báo giá hoặc danh sách học viên' }
];
const EXTRA = [
  { id: 'budget', name: 'Mã ngân sách', req: false, kind: 'short', desc: '' },
  { id: 'note', name: 'Ghi chú cấp phát', req: false, kind: 'short', desc: '' }
];
// Nút trên thanh biểu mẫu. view: nút tên biểu mẫu, chữ đậm hơn.
const HB_B = 'inline-flex gap-1.5 items-center py-1.75 px-2.5 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer whitespace-nowrap';
const HB = (on, view) => HB_B + (on ? ' bg-[#f2f5fc]' : ' bg-transparent hover:bg-bg') + (view ? ' font-semibold text-strong' : on ? ' font-semibold text-primary' : ' [font-weight:inherit] text-fg');
// Trường ở cột trái; SF_OFF là trường không đưa vào biểu mẫu được.
const SF_B = 'flex gap-2 items-center w-full py-1.75 px-2.5 border-0 rounded-[10px] bg-transparent [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-left';
const SF = SF_B + ' text-fg cursor-pointer hover:bg-bg';
const SF_OFF = SF_B + ' text-[#9aa1ad] cursor-default';
const LOGO = 'px-3 h-8 gap-1.5 border-[1.5px] border-dashed border-[#d5dbe6] rounded-[10px] flex items-center justify-center text-muted text-[12px]';
// Tiêu đề, mô tả sửa tại chỗ: hiện viền nét đứt khi rê chuột.
const EDT = 'border-[1.5px] border-dashed border-transparent rounded-lg py-0.5 px-1.5 hover:border-[#c9d3ea]';
// Trường trên biểu mẫu (trường đang chọn viền xanh) và nút thao tác góc phải của nó.
const FF = 'relative flex flex-col gap-1.5 py-3 px-3.5 rounded-xl border-[1.5px]';
const FTOOL_BTN = 'w-6.5 h-6.5 border border-line-strong rounded-lg bg-white text-muted cursor-pointer [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px]';
// Lựa chọn đích của biểu mẫu, kèm chấm tròn.
const DEST = 'flex gap-2.5 items-start text-left [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit w-full p-3 border-[1.5px] rounded-xl cursor-pointer';
const DOT = 'w-4 h-4 rounded-full flex-none mt-0.5';
const STEP_I = 'not-italic w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[12px] font-bold inline-flex items-center justify-center flex-none';
const DESTS = [
  { id: 'row', title: 'Lưu thành dòng', desc: 'Ghi vào bảng nội bộ. Không qua phê duyệt.' },
  { id: 'request', title: 'Tạo hồ sơ thủ tục', desc: 'Kiểm tra quy tắc, xác nhận gửi, phê duyệt nhiều cấp, có lịch sử hồ sơ.' }
];

function useFormBuilder() {
  const [state, setState] = useMergeState(() => ({}));
  
  const s = state || {};
  const dest = s.dest || 'request';
  const fsel = s.fsel || 'need';
  const preview = !!s.preview;
  const urgent = s.urgent === undefined ? true : s.urgent;
  const added = s.added || [];
  const notify = s.notify === undefined ? true : s.notify;
  const inForm = BASE.concat(EXTRA.filter((x) => added.includes(x.id)));
  const visible = preview ? inForm.filter((f) => !(f.cond && !urgent)) : inForm;
  const fields = visible.map((f) => {
    const selected = !preview && f.id === fsel;
    return {
      ...f, selected,
      cls: FF + (selected ? ' border-primary bg-[#fbfcff] cursor-default' : ' border-transparent cursor-pointer hover:border-line-strong'),
      pick: () => { if (!preview) setState({ fsel: f.id }); },
      hasDesc: !!f.desc && !selected, hasCond: !!f.cond, showCondChip: !!f.cond && !preview,
      isSelect: f.kind === 'select', isNumber: f.kind === 'number', isText: f.kind === 'text', isBool: f.kind === 'bool', isDate: f.kind === 'date', isFile: f.kind === 'file', isShort: f.kind === 'short'
    };
  });
  const sideFields = EXTRA.filter((x) => !added.includes(x.id)).map((x) => ({ ...x, d: I.text, add: () => setState({ added: added.concat([x.id]), fsel: x.id }) }));
  return {
    nav: NAV,
    isPreview: preview, isEdit: !preview,
    previewBtnCls: HB(preview),
    previewLabel: preview ? 'Thôi xem trước' : 'Xem trước',
    togglePreview: () => setState({ preview: !preview }),
    gridTpl: preview ? 'minmax(0, 1fr)' : '250px minmax(0, 1fr) 340px',
    sideFields, allAdded: sideFields.length === 0,
    addAll: () => setState({ added: EXTRA.map((x) => x.id) }),
    removeExtra: () => setState({ added: [], fsel: added.includes(fsel) ? 'need' : fsel }),
    notify, toggleNotify: () => setState({ notify: !notify }),
    fields,
    urgent, notUrgent: !urgent,
    urgYesCls: urgent ? 'on' : '', urgNoCls: urgent ? '' : 'on',
    setUrgent: () => setState({ urgent: true }),
    setNotUrgent: () => setState({ urgent: false }),
    dests: DESTS.map((d) => ({ ...d, on: d.id === dest,
      cls: DEST + (d.id === dest ? ' border-primary bg-[#f8faff]' : ' border-line bg-white'),
      dotCls: DOT + (d.id === dest ? ' border-5 border-primary' : ' border-2 border-[#c3c9d4]'), pick: () => setState({ dest: d.id }) })),
    isRow: dest === 'row',
    isRequest: dest === 'request',
    submitLabel: dest === 'request' ? 'Kiểm tra và gửi đề nghị' : 'Gửi',
    submitHint: dest === 'request' ? 'Bạn sẽ xem kết quả kiểm tra trước khi xác nhận gửi.' : '',
    doneMsg: dest === 'request' ? 'Đã tạo hồ sơ đề nghị. Bạn theo dõi tiến độ duyệt trong “Hồ sơ của tôi”.' : 'Cảm ơn bạn, đề nghị đã được ghi nhận.',
    noop: () => {}
  };
}

export default function FormBuilder() {
  const { nav, togglePreview, isPreview, previewBtnCls, previewLabel, gridTpl, isEdit, addAll, removeExtra, sideFields, allAdded, notify, toggleNotify, fields, notUrgent, setNotUrgent, urgNoCls, urgent, setUrgent, urgYesCls, noop, submitLabel, submitHint, doneMsg, dests, isRow, isRequest } = useFormBuilder();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head mb-0">
            <div><p className="eyebrow">Phòng Tổng hợp › Biểu mẫu › Văn phòng phẩm</p><h1>Đề nghị cấp văn phòng phẩm</h1></div>
          </header>
          <div className="flex gap-0.5 items-center p-1.5 border border-line rounded-[14px] bg-white flex-wrap" role="toolbar" aria-label="Thanh công cụ biểu mẫu">
            <button className={HB(false, true)} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h4" />
              </svg>
              Đề nghị cấp văn phòng phẩm
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {" "}
            <button className={HB()} type="button" aria-label="Tùy chọn biểu mẫu">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5h.01M12 12h.01M12 19h.01" />
              </svg>
            </button>
            {" "}
            <span className="chip chip-warn text-[11.5px] my-0 mx-1" title="Người điền đang dùng bản xuất bản 28/11/2026">Có thay đổi chưa xuất bản</span>
            {" "}
            <span className="w-px h-5.5 bg-line my-0 mx-1" />
            {" "}
            <button className={HB()} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h10" />
              </svg>
              Chế độ: Biểu mẫu
            </button>
            {" "}
            <button className={previewBtnCls} type="button" onClick={togglePreview} aria-pressed={isPreview}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
              </svg>
              {previewLabel}
            </button>
            {" "}
            <button className={HB()} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
              </svg>
              Chia sẻ biểu mẫu
            </button>
            {" "}
            <span className="grow" />
            {" "}
            <button className="btn sm primary" type="button">Xuất bản</button>
          </div>
          {isPreview ? (
            <div className="banner info">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5" />
              </svg>
              <span>Đang xem trước như người điền. Dữ liệu nhập ở đây không được lưu.</span>
            </div>
          ) : null}
          <div className="grid gap-4 items-start" style={{ gridTemplateColumns: `${gridTpl}` }}>
            {isEdit ? (
              <section className="card p-3 flex flex-col gap-1" aria-label="Trường của bảng">
                <div className="row-between py-0 px-1">
                  <h3 className="m-0">Trường</h3>
                  <span className="flex gap-2.5">
                    <button className="link text-[12.5px] min-h-6" type="button" onClick={addAll}>Thêm tất cả</button>
                    <button className="link text-[12.5px] min-h-6 text-muted" type="button" onClick={removeExtra}>Bỏ tất cả</button>
                  </span>
                </div>
                {(sideFields || []).map((f, i_f) => (
                  <button key={i_f} className={SF} type="button" onClick={f.add}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={f.d} />
                    </svg>
                    <span>{f.name}</span>
                    <span className="ml-auto text-muted text-[15px]">+</span>
                  </button>
                ))}
                {allAdded ? (
                  <p className="small muted my-1 mx-2.5">Mọi trường nhập được đã có trong biểu mẫu.</p>
                ) : null}
                <div className="nav-label pt-2.5 pb-0.5 px-2.5">Không đưa vào được</div>
                <div className={SF_OFF} title="Trường chỉ đọc không hiện trong biểu mẫu">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />
                  </svg>
                  <span>Số phiếu</span>
                  <small className="ml-auto">tự tăng</small>
                </div>
                <div className={SF_OFF} title="Trường chỉ đọc không hiện trong biểu mẫu">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3" />
                  </svg>
                  <span>Còn trong định mức</span>
                  <small className="ml-auto">công thức</small>
                </div>
                <div className="border-t border-t-line mt-2 pt-2.5 pb-0 px-1.5 flex flex-col gap-1.5">
                  <b className="text-[13px] text-strong">Tự điền khi gửi</b>
                  <p className="small muted m-0">Người đề nghị, Đơn vị, Ngày gửi lấy từ tài khoản đang đăng nhập; người điền không sửa được.</p>
                </div>
                <div className="border-t border-t-line mt-2 pt-2.5 pb-0 px-1.5 flex flex-col gap-1.5">
                  <button className="link text-[13px] min-h-6 self-start" type="button">Điền sẵn hoặc ẩn trường bằng đường dẫn</button>
                  <div className="mono small bg-bg rounded-lg py-1.75 px-2.25 break-all leading-[1.5] font-mono">
                    ?prefill_Loại+vật+phẩm=Giấy+A4&prefill_Số+lượng=5&hide_Đính+kèm
                  </div>
                  <label className="setting-row py-1 px-0">
                    <span><b>Nhận thông báo khi có người gửi</b></span>
                    <input className="switch" type="checkbox" checked={notify} onChange={toggleNotify} />
                  </label>
                </div>
              </section>
            ) : null}
            <div className="bg-bg rounded-2xl p-4.5 flex justify-center">
              <div className="w-full max-w-155 bg-white rounded-[14px] [box-shadow:0_1px_3px_rgb(16_24_40_/_.08)] overflow-hidden">
                <div className="pt-5 pb-1.5 px-5.5 flex flex-col gap-2">
                  {isEdit ? (
                    <div className="flex gap-2">
                      <span className={LOGO}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5" />
                        </svg>
                        Thêm ảnh bìa
                      </span>
                      <span className={LOGO}>Thêm logo</span>
                    </div>
                  ) : null}
                  <h2 className={EDT + ' text-[21px] m-0'}>Đề nghị cấp văn phòng phẩm</h2>
                  <p className={EDT + ' small m-0 text-muted'}>
                    Văn phòng phẩm cấp theo định mức tháng của đơn vị. Đề nghị vượt định mức vẫn gửi được, người duyệt sẽ thấy lưu ý.
                  </p>
                </div>
                <div className="py-1.5 px-2 flex flex-col gap-0.5">
                  {(fields || []).map((f, i_f) => (
                    <div key={i_f} className={f.cls} onClick={f.pick}>
                      {f.selected ? (
                        <div className="absolute right-2.5 top-2.5 flex gap-0.5">
                          <button className={FTOOL_BTN} type="button" aria-label="Chuyển lên">↑</button>
                          <button className={FTOOL_BTN} type="button" aria-label="Chuyển xuống">↓</button>
                          <button className={FTOOL_BTN} type="button" aria-label="Bỏ khỏi biểu mẫu">✕</button>
                        </div>
                      ) : null}
                      <span className="text-[13.5px] font-semibold text-strong flex gap-2 items-center">
                        {f.name}
                        {f.req ? (
                          <span className="text-[#d14343]">*</span>
                        ) : null}
                        {f.showCondChip ? (
                          <span className="chip chip-info text-[11px] font-medium">Hiện khi {f.cond}</span>
                        ) : null}
                      </span>
                      {" "}
                      {f.hasDesc ? (
                        <small className="-mt-0.5">{f.desc}</small>
                      ) : null}
                      {f.isSelect ? (
                        <div className="sel">
                          <button className="sel-trigger" type="button" aria-haspopup="listbox">
                            <span className="sel-val">Giấy A4</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      ) : null}
                      {f.isNumber ? (
                        <div className="flex gap-2 items-center">
                          <input className="input max-w-30" defaultValue="5" aria-label="Số lượng" readOnly />
                          <small>ram · định mức còn 3 ram trong tháng</small>
                        </div>
                      ) : null}
                      {f.isText ? (
                        <textarea className="input" aria-label="Lý do" rows="2" readOnly defaultValue={"In tài liệu đào tạo HRM cho 40 học viên"} />
                      ) : null}
                      {f.isBool ? (
                        <div className="segmented two max-w-50" role="radiogroup" aria-label="Cần gấp">
                          <button className={urgNoCls} type="button" role="radio" aria-checked={notUrgent} onClick={setNotUrgent}>Không</button>
                          <button className={urgYesCls} type="button" role="radio" aria-checked={urgent} onClick={setUrgent}>Có</button>
                        </div>
                      ) : null}
                      {f.isDate ? (
                        <input className="input max-w-45" defaultValue="08/12/2026" aria-label="Ngày cần" readOnly />
                      ) : null}
                      {f.isFile ? (
                        <div className="border-[1.5px] border-dashed border-line-strong rounded-xl p-3 text-center">
                          <small>Kéo tệp vào đây hoặc bấm để chọn · tối đa 10 MB</small>
                        </div>
                      ) : null}
                      {f.isShort ? (
                        <input className="input" defaultValue="" placeholder={f.name} aria-label={f.name} readOnly />
                      ) : null}
                      {f.selected ? (
                        <div className="border-t border-t-line mt-1.5 pt-2.5 flex flex-col gap-2">
                          <input className="input text-[13px]" defaultValue={f.desc} placeholder="Mô tả" aria-label="Mô tả trường" readOnly />
                          {f.isSelect ? (
                            <>
                              <div className="flex gap-2.5 items-center text-[13px]">
                                <span className="small muted w-22.5">Hiện dạng</span>
                                <div className="segmented two max-w-65" role="radiogroup" aria-label="Hiện dạng">
                                  <button className="on" type="button" role="radio" aria-checked="true">Danh sách thả</button>
                                  <button type="button" role="radio" aria-checked="false">Nút chọn</button>
                                </div>
                              </div>
                              <div className="flex gap-2.5 items-center text-[13px]">
                                <span className="small muted w-22.5">Lựa chọn</span>
                                <span className="small">Gồm mọi lựa chọn (Giấy A4, Bút bi, Sổ, Mực in, Kẹp tài liệu)</span>
                              </div>
                            </>
                          ) : null}
                          <label className="flex gap-2.5 items-center text-[13px]"><input className="switch" type="checkbox" checked={f.req} onChange={noop} /><span>Bắt buộc</span></label>
                          {" "}
                          <label className="flex gap-2.5 items-center text-[13px]">
                            <input className="switch" type="checkbox" checked={f.hasCond} onChange={noop} />
                            <span>Hiện khi thỏa điều kiện</span>
                          </label>
                          {f.hasCond ? (
                            <>
                              <div className="grid grid-cols-[52px_minmax(0,1fr)_70px_minmax(0,1fr)_24px] gap-1.5 items-center">
                                <span className="small muted">Khi</span>
                                <span className="border border-line-strong rounded-lg py-1.25 px-2.25 text-[12.5px] bg-white whitespace-nowrap overflow-hidden text-ellipsis">Cần gấp?</span>
                                <span className="border border-line-strong rounded-lg py-1.25 px-2.25 text-[12.5px] bg-white whitespace-nowrap overflow-hidden text-ellipsis">là</span>
                                <span className="border border-line-strong rounded-lg py-1.25 px-2.25 text-[12.5px] bg-white whitespace-nowrap overflow-hidden text-ellipsis">Có</span>
                                <button className="icon-btn w-6 h-6" type="button" aria-label="Xóa điều kiện">✕</button>
                              </div>
                              <div className="flex gap-3.5">
                                <button className="link text-[12.5px] min-h-5.5" type="button">+ Thêm điều kiện</button>
                                <button className="link text-[12.5px] min-h-5.5" type="button">+ Thêm nhóm điều kiện</button>
                              </div>
                            </>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="pt-2.5 pb-4.5 px-5.5 flex gap-2.5 items-center">
                  <button className="btn primary" type="button">{submitLabel}</button>
                  <small>{submitHint}</small>
                </div>
                {isEdit ? (
                  <div className="border-t border-t-line pt-3.5 pb-4.5 px-5.5 flex flex-col gap-2 bg-[#fafbfc]">
                    <b className="text-[13.5px] text-strong">Khi biểu mẫu được gửi</b>
                    <div className="segmented two max-w-80" role="radiogroup" aria-label="Khi biểu mẫu được gửi">
                      <button className="on" type="button" role="radio" aria-checked="true">Hiện thông báo</button>
                      <button type="button" role="radio" aria-checked="false">Chuyển tới đường dẫn</button>
                    </div>
                    <textarea className="input" rows="2" aria-label="Nội dung thông báo" readOnly defaultValue={doneMsg} />
                  </div>
                ) : null}
              </div>
            </div>
            {isEdit ? (
              <section className="card flex flex-col gap-3.5" aria-label="Đích của biểu mẫu">
                <h3 className="m-0">Dữ liệu gửi đi đâu?</h3>
                <div className="flex flex-col gap-2">
                  {(dests || []).map((d, i_d) => (
                    <Fragment key={i_d}>
                      {" "}
                      <button className={d.cls} type="button" onClick={d.pick} aria-pressed={d.on}>
                        <span className={d.dotCls} />
                        <span><b className="block font-semibold text-[14px] text-strong">{d.title}</b><small>{d.desc}</small></span>
                      </button>
                      {" "}
                    </Fragment>
                  ))}
                </div>
                {isRow ? (
                  <>
                    <div className="af m-0">
                      <span className="af-label">Ghi vào bảng</span>
                      <div className="sel">
                        <button className="sel-trigger" type="button">
                          <span className="sel-val">Hành chính › Văn phòng phẩm</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="small muted m-0">Mỗi lần gửi thành một dòng mới trong bảng. Luồng tự động có thể chạy khi có dòng mới.</p>
                  </>
                ) : null}
                {isRequest ? (
                  <>
                    <div className="af m-0">
                      <span className="af-label">Thủ tục</span>
                      <div className="sel">
                        <button className="sel-trigger" type="button">
                          <span className="sel-val">Cấp văn phòng phẩm</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="mt-0 mb-1.5 mx-0">Quy tắc kiểm tra trước khi gửi</h4>
                      <ul className="chk-list compact">
                        <li className="chk chk-wait">
                          <span className="chk-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 7.5v5.5M12 16.5v.5" />
                            </svg>
                          </span>
                          <div><b>Vượt định mức tháng của đơn vị</b><small>Lưu ý người duyệt · không chặn</small></div>
                        </li>
                        <li className="chk chk-wait">
                          <span className="chk-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 7.5v5.5M12 16.5v.5" />
                            </svg>
                          </span>
                          <div><b>Cần gấp nhưng Ngày cần quá 3 ngày làm việc</b><small>Lưu ý người duyệt · không chặn</small></div>
                        </li>
                      </ul>
                      <button className="link text-[13px] min-h-6.5" type="button">+ Thêm quy tắc</button>
                    </div>
                    <div>
                      <h4 className="mt-0 mb-2 mx-0">Tuyến phê duyệt</h4>
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2.5 items-start text-[13.5px]">
                          <i className={STEP_I}>1</i>
                          <span>Trưởng đơn vị của người đề nghị<small className="block">Với bạn: Nguyễn Văn An</small></span>
                        </div>
                        <div className="flex gap-2.5 items-start text-[13.5px]"><i className={STEP_I}>2</i><span>Phó phòng Tổng hợp (cấp phát)<small className="block">Vũ Thị Lan</small></span></div>
                      </div>
                    </div>
                  </>
                ) : null}
              </section>
            ) : null}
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
