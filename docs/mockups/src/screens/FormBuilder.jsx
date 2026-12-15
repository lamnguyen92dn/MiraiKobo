import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Tip, HelpTip, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  text: "M5 6h14M12 6v13M9 19h6",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  braces: "M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  rows: "M4 6h16M4 12h16M4 18h10",
  image: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  upload: "M12 16V4M7 9l5-5 5 5M5 20h14"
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
// Không đưa vào biểu mẫu được (chỉ đọc) và tự điền khi gửi.
const READONLY = [{ name: 'Số phiếu', kind: 'tự tăng', d: I.hash }, { name: 'Còn trong định mức', kind: 'công thức', d: I.braces }];
const AUTOFILL = ['Người đề nghị', 'Đơn vị', 'Ngày gửi'];
// Dòng trường ở cột trái: bấm được (SF) hoặc chỉ để xem (SF_OFF).
const SF_B = 'flex gap-2 items-center w-full h-8 px-2 border-0 rounded-md bg-transparent [font-family:inherit] text-sm text-left';
const SF = SF_B + ' text-fg cursor-pointer hover:bg-hover';
const SF_OFF = SF_B + ' text-muted';
// Tiêu đề, mô tả sửa tại chỗ: hiện viền nét đứt khi rê chuột.
const EDT = 'border border-dashed border-transparent rounded-md py-0.5 px-1.5 hover:border-primary-200';
// Trường trên biểu mẫu; trường đang chọn viền xanh.
const FF = 'relative flex flex-col gap-1.5 py-3 px-3 rounded-lg border';
const DESTS = [
  { id: 'row', title: 'Lưu thành dòng', desc: 'Ghi vào bảng nội bộ. Không qua phê duyệt.' },
  { id: 'request', title: 'Tạo hồ sơ thủ tục', desc: 'Kiểm tra quy tắc, xác nhận gửi, phê duyệt nhiều cấp, có lịch sử hồ sơ.' }
];
const RULES = ['Vượt định mức tháng của đơn vị', 'Cần gấp nhưng Ngày cần quá 3 ngày làm việc'];
const ROUTE = [
  { who: 'Trưởng đơn vị của người đề nghị', sub: 'Với bạn: Nguyễn Văn An' },
  { who: 'Phó phòng Tổng hợp (cấp phát)', sub: 'Vũ Thị Lan' }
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
      cls: FF + (selected ? ' border-primary bg-primary-50' : preview ? ' border-transparent' : ' border-transparent cursor-pointer hover:border-line-strong'),
      pick: () => { if (!preview) setState({ fsel: f.id }); },
      hasDesc: !!f.desc && !selected, hasCond: !!f.cond, showCondChip: !!f.cond && !preview,
      isSelect: f.kind === 'select', isNumber: f.kind === 'number', isText: f.kind === 'text', isBool: f.kind === 'bool', isDate: f.kind === 'date', isFile: f.kind === 'file', isShort: f.kind === 'short'
    };
  });
  const sideFields = EXTRA.filter((x) => !added.includes(x.id)).map((x) => ({ ...x, d: I.text, add: () => setState({ added: added.concat([x.id]), fsel: x.id }) }));
  return {
    nav: NAV,
    isPreview: preview, isEdit: !preview,
    showEdit: () => setState({ preview: false }),
    showPreview: () => setState({ preview: true }),
    gridTpl: preview ? 'minmax(0, 1fr)' : '252px minmax(0, 1fr) 320px',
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
      cls: 'flex gap-2.5 items-start w-full p-2 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ' + (d.id === dest ? 'bg-primary-50' : 'bg-transparent hover:bg-hover'),
      dotCls: 'w-4 h-4 rounded-full flex-none mt-0.5 bg-white ' + (d.id === dest ? 'border-5 border-primary' : 'border-2 border-line-strong'),
      pick: () => setState({ dest: d.id }) })),
    isRow: dest === 'row',
    isRequest: dest === 'request',
    submitLabel: dest === 'request' ? 'Kiểm tra và gửi đề nghị' : 'Gửi',
    submitHint: dest === 'request' ? 'Bạn sẽ xem kết quả kiểm tra trước khi xác nhận gửi.' : '',
    doneMsg: dest === 'request' ? 'Đã tạo hồ sơ đề nghị. Bạn theo dõi tiến độ duyệt trong “Hồ sơ của tôi”.' : 'Cảm ơn bạn, đề nghị đã được ghi nhận.',
    noop: () => {}
  };
}

const HELP = (
  <>
    <h3>Dữ liệu gửi đi đâu</h3>
    <dl>
      <dt>Lưu thành dòng</dt><dd>Mỗi lần gửi thành một dòng mới trong bảng. Luồng tự động có thể chạy khi có dòng mới.</dd>
      <dt>Tạo hồ sơ thủ tục</dt><dd>Chạy quy tắc kiểm tra, người điền xác nhận gửi, hồ sơ đi qua tuyến phê duyệt và có lịch sử.</dd>
    </dl>
    <h3>Xuất bản</h3>
    <p>Người điền luôn dùng bản đã xuất bản. Thay đổi ở đây chỉ đến người điền sau khi bấm Xuất bản.</p>
    <h3>Trường tự điền và trường chỉ đọc</h3>
    <p>Người đề nghị, Đơn vị, Ngày gửi lấy từ tài khoản đang đăng nhập; người điền và đường dẫn điền sẵn không đổi được. Trường chỉ đọc (số tự tăng, công thức) không đưa vào biểu mẫu được.</p>
    <h3>Trường hiện theo điều kiện</h3>
    <p>Trường chỉ hiện khi thỏa điều kiện, và chỉ bắt buộc khi đang hiện.</p>
    <h3>Điền sẵn hoặc ẩn trường bằng đường dẫn</h3>
    <p>Thêm tham số vào đường dẫn chia sẻ, ví dụ:</p>
    <p className="font-mono text-xs break-all bg-subtle-bg rounded-md px-2 py-1.5">?prefill_Loại+vật+phẩm=Giấy+A4&amp;prefill_Số+lượng=5&amp;hide_Đính+kèm</p>
    <h3>Ai mở được biểu mẫu</h3>
    <p>Chỉ người đã đăng nhập và có quyền. Không có liên kết công khai.</p>
  </>
);
const ChevD = ({ size = 14 }) => <Icon d={IC.chevD} size={size} stroke={2} />;
// Ô chọn tĩnh của mockup.
const Sel = ({ v, label, sm }) => (
  <div className={`sel min-w-0${sm ? " sel-sm" : ""}`}>
    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={label ? `${label}: ${v}` : undefined}><span className="sel-val">{v}</span><ChevD /></button>
  </div>
);
const H3 = "m-0 text-sm font-semibold text-strong";

export default function FormBuilder() {
  const { nav, isPreview, isEdit, showEdit, showPreview, gridTpl, addAll, removeExtra, sideFields, allAdded, notify, toggleNotify, fields, notUrgent, setNotUrgent, urgNoCls, urgent, setUrgent, urgYesCls, noop, submitLabel, submitHint, doneMsg, dests, isRow, isRequest } = useFormBuilder();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", "Biểu mẫu", "Văn phòng phẩm"]}
            title="Đề nghị cấp văn phòng phẩm"
            status={<>
              <button className="icon-btn -ml-1" type="button" aria-haspopup="listbox" aria-label="Chọn biểu mẫu khác"><ChevD size={16} /></button>
              <Badge tone="warn">Có thay đổi chưa xuất bản</Badge>
            </>}
            meta={<Tip content="Người điền đang dùng bản xuất bản 28/11/2026" side="below"><span tabIndex={0}>Đã xuất bản <b>28/11/2026</b></span></Tip>}
            helpTitle="Hướng dẫn: Biểu mẫu"
            help={HELP}
            actions={<>
              <button className="btn" type="button"><Icon d={I.share} />Chia sẻ</button>
              <button className="btn w-8 px-0 justify-center" type="button" aria-haspopup="menu" aria-label="Tùy chọn biểu mẫu"><Icon d={IC.more} /></button>
              <button className="btn primary" type="button">Xuất bản</button>
            </>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Chế độ">
                <button className={isEdit ? "on" : ""} type="button" role="tab" aria-selected={isEdit} onClick={showEdit}>Thiết kế</button>
                <button className={isPreview ? "on" : ""} type="button" role="tab" aria-selected={isPreview} onClick={showPreview}>Xem trước</button>
              </div>
            }
          />
          <div className="grid gap-4 items-start" style={{ gridTemplateColumns: gridTpl }}>
            {isEdit ? (
              <aside className="border border-line rounded-lg bg-white p-2 flex flex-col gap-px" aria-label="Trường của bảng">
                <div className="flex items-center gap-3 h-8 pl-2 pr-1">
                  <h2 className={H3 + " flex-1"}>Trường</h2>
                  <button className="link text-xs min-h-6" type="button" onClick={addAll}>Thêm tất cả</button>
                  <button className="link text-xs min-h-6 text-muted" type="button" onClick={removeExtra}>Bỏ tất cả</button>
                </div>
                {(sideFields || []).map((f, i_f) => (
                  <button key={i_f} className={SF} type="button" onClick={f.add} aria-label={`Thêm trường ${f.name}`}>
                    <Icon d={f.d} size={15} className="text-muted flex-none" />
                    <span className="truncate">{f.name}</span>
                    <Icon d={IC.plus} size={14} className="ml-auto text-faint flex-none" />
                  </button>
                ))}
                {allAdded ? (
                  <p className="text-xs text-muted m-0 px-2 py-1.5">Mọi trường nhập được đã có trong biểu mẫu.</p>
                ) : null}
                <div className="nav-label flex items-center gap-1">Không đưa vào được<HelpTip label="Vì sao không đưa vào được">Trường chỉ đọc không hiện trong biểu mẫu.</HelpTip></div>
                {READONLY.map((f) => (
                  <div key={f.name} className={SF_OFF}>
                    <Icon d={f.d} size={15} className="text-faint flex-none" />
                    <span className="truncate">{f.name}</span>
                    <span className="ml-auto text-xs whitespace-nowrap">{f.kind}</span>
                  </div>
                ))}
                <div className="nav-label flex items-center gap-1">Tự điền khi gửi<HelpTip label="Giải thích Tự điền khi gửi">Lấy từ tài khoản đang đăng nhập. Người điền không sửa được.</HelpTip></div>
                {AUTOFILL.map((n) => (
                  <div key={n} className={SF_OFF}>
                    <Icon d={I.lock} size={15} className="text-faint flex-none" />
                    <span className="truncate">{n}</span>
                  </div>
                ))}
                <div className="border-t border-line mt-2 pt-1.5 px-2">
                  <button className="link text-sm min-h-7 inline-flex items-start gap-1.5 text-left whitespace-normal py-1" type="button"><Icon d={I.link} size={14} className="flex-none mt-0.5" />Điền sẵn hoặc ẩn trường bằng đường dẫn</button>
                </div>
              </aside>
            ) : null}
            <div className={isPreview ? "w-full max-w-170 mx-auto flex flex-col gap-3" : "min-w-0"}>
              {isPreview ? (
                <div className="banner info">
                  <Icon d={IC.info} />
                  <span>Đang xem trước như người điền. Dữ liệu nhập ở đây không được lưu.</span>
                </div>
              ) : null}
              <section className="border border-line rounded-lg bg-white min-w-0" aria-label="Biểu mẫu">
                {isEdit ? (
                  <div className="flex items-center gap-1 px-2 py-1.5 border-b border-line">
                    <button className="btn ghost sm" type="button" aria-haspopup="listbox"><Icon d={I.rows} />Chế độ: Biểu mẫu<ChevD size={12} /></button>
                    <span className="grow" />
                    <button className="btn ghost sm" type="button"><Icon d={I.image} />Thêm ảnh bìa</button>
                    <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm logo</button>
                  </div>
                ) : null}
                <div className="pt-5 pb-2 px-4.5 flex flex-col gap-1">
                  <h2 className={EDT + " text-xl m-0 text-strong"}>Đề nghị cấp văn phòng phẩm</h2>
                  <p className={EDT + " text-sm m-0 text-muted"}>
                    Văn phòng phẩm cấp theo định mức tháng của đơn vị. Đề nghị vượt định mức vẫn gửi được, người duyệt sẽ thấy lưu ý.
                  </p>
                </div>
                <div className="py-1 px-3 flex flex-col gap-0.5">
                  {(fields || []).map((f, i_f) => (
                    <div key={i_f} className={f.cls} onClick={f.pick}>
                      {f.selected ? (
                        <div className="absolute right-2 top-2 flex gap-0.5">
                          <button className="icon-btn" type="button" aria-label="Chuyển lên"><Icon d={I.up} size={15} /></button>
                          <button className="icon-btn" type="button" aria-label="Chuyển xuống"><Icon d={I.down} size={15} /></button>
                          <button className="icon-btn" type="button" aria-label="Bỏ khỏi biểu mẫu"><Icon d={IC.x} size={15} /></button>
                        </div>
                      ) : null}
                      <span className="text-sm font-semibold text-strong flex gap-1.5 items-center min-h-5">
                        {isEdit ? (
                          <button className="p-0 border-0 bg-transparent [font:inherit] text-inherit cursor-pointer" type="button" onClick={f.pick} aria-pressed={f.selected}>{f.name}</button>
                        ) : f.name}
                        {f.req ? <span className="text-error" title="Bắt buộc">*</span> : null}
                        {f.showCondChip ? <span className="chip chip-info ml-1">Hiện khi {f.cond}</span> : null}
                      </span>
                      {f.hasDesc ? <span className="text-xs text-muted -mt-1">{f.desc}</span> : null}
                      {f.isSelect ? <Sel v="Giấy A4" label="Loại vật phẩm" /> : null}
                      {f.isNumber ? (
                        <div className="flex gap-2 items-center">
                          <input className="input max-w-30" defaultValue="5" aria-label="Số lượng" readOnly />
                          <span className="text-xs text-muted">ram · định mức còn 3 ram trong tháng</span>
                        </div>
                      ) : null}
                      {f.isText ? (
                        <textarea className="input h-auto" aria-label="Lý do" rows="2" readOnly defaultValue={"In tài liệu đào tạo HRM cho 40 học viên"} />
                      ) : null}
                      {f.isBool ? (
                        <div className="segmented max-w-50" role="radiogroup" aria-label="Cần gấp">
                          <button className={urgNoCls} type="button" role="radio" aria-checked={notUrgent} onClick={setNotUrgent}>Không</button>
                          <button className={urgYesCls} type="button" role="radio" aria-checked={urgent} onClick={setUrgent}>Có</button>
                        </div>
                      ) : null}
                      {f.isDate ? (
                        <input className="input max-w-45" defaultValue="08/12/2026" aria-label="Ngày cần" readOnly />
                      ) : null}
                      {f.isFile ? (
                        <button className="flex items-center justify-center gap-2 h-14 border border-dashed border-line-strong rounded-md bg-white [font-family:inherit] text-xs text-muted cursor-pointer hover:border-primary-200" type="button">
                          <Icon d={I.upload} size={15} />Kéo tệp vào đây hoặc bấm để chọn · tối đa 10 MB
                        </button>
                      ) : null}
                      {f.isShort ? (
                        <input className="input" defaultValue="" placeholder={f.name} aria-label={f.name} readOnly />
                      ) : null}
                      {f.selected ? (
                        <div className="border-t border-primary-200 mt-1.5 pt-3 flex flex-col gap-2.5">
                          <label className="flex flex-col gap-1">
                            <span className="text-xs text-muted">Mô tả</span>
                            <input className="input" defaultValue={f.desc} placeholder="Mô tả" readOnly />
                          </label>
                          {f.isSelect ? (
                            <>
                              <div className="flex gap-2.5 items-center text-sm">
                                <span className="text-xs text-muted w-20 flex-none">Hiện dạng</span>
                                <div className="segmented max-w-65 flex-1" role="radiogroup" aria-label="Hiện dạng">
                                  <button className="on" type="button" role="radio" aria-checked="true">Danh sách thả</button>
                                  <button type="button" role="radio" aria-checked="false">Nút chọn</button>
                                </div>
                              </div>
                              <div className="flex gap-2.5 items-center text-sm">
                                <span className="text-xs text-muted w-20 flex-none">Lựa chọn</span>
                                <span>Gồm mọi lựa chọn (Giấy A4, Bút bi, Sổ, Mực in, Kẹp tài liệu)</span>
                              </div>
                            </>
                          ) : null}
                          <div className="flex gap-5 items-center">
                            <label className="flex gap-2 items-center text-sm"><input className="switch" type="checkbox" checked={f.req} onChange={noop} /><span>Bắt buộc</span></label>
                            <label className="flex gap-2 items-center text-sm"><input className="switch" type="checkbox" checked={f.hasCond} onChange={noop} /><span>Hiện khi thỏa điều kiện</span></label>
                          </div>
                          {f.hasCond ? (
                            <div className="flex flex-col gap-1">
                              <div className="grid grid-cols-[36px_minmax(0,1fr)_72px_minmax(0,1fr)_28px] gap-1.5 items-center">
                                <span className="text-sm text-muted">Khi</span>
                                <Sel v="Cần gấp?" label="Trường" sm />
                                <Sel v="là" label="Phép so sánh" sm />
                                <Sel v="Có" label="Giá trị" sm />
                                <button className="icon-btn" type="button" aria-label="Xóa điều kiện"><Icon d={IC.x} size={14} /></button>
                              </div>
                              <div className="flex gap-1 -ml-2.5">
                                <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm điều kiện</button>
                                <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm nhóm điều kiện</button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="pt-3 pb-5 px-6 flex gap-3 items-center">
                  <button className="btn primary" type="button">{submitLabel}</button>
                  {submitHint ? <span className="text-xs text-muted">{submitHint}</span> : null}
                </div>
              </section>
            </div>
            {isEdit ? (
              <aside className="border border-line rounded-lg bg-white" aria-label="Cài đặt gửi">
                <div className="p-4 flex flex-col gap-3">
                  <h2 className={H3}>Dữ liệu gửi đi đâu?</h2>
                  <div className="flex flex-col gap-0.5 -mx-2 -mt-1" role="radiogroup" aria-label="Đích của biểu mẫu">
                    {(dests || []).map((d) => (
                      <button key={d.id} className={d.cls} type="button" role="radio" aria-checked={d.on} onClick={d.pick}>
                        <span className={d.dotCls} />
                        <span className="min-w-0"><b className="block text-sm font-semibold text-strong">{d.title}</b><span className="block text-xs text-muted">{d.desc}</span></span>
                      </button>
                    ))}
                  </div>
                  {isRow ? (
                    <div className="af m-0">
                      <span className="af-label inline-flex items-center gap-1">Ghi vào bảng<HelpTip>Mỗi lần gửi thành một dòng mới trong bảng. Luồng tự động có thể chạy khi có dòng mới.</HelpTip></span>
                      <Sel v="Hành chính › Văn phòng phẩm" label="Ghi vào bảng" />
                    </div>
                  ) : null}
                  {isRequest ? (
                    <div className="af m-0">
                      <span className="af-label">Thủ tục</span>
                      <Sel v="Cấp văn phòng phẩm" label="Thủ tục" />
                    </div>
                  ) : null}
                </div>
                {isRequest ? (
                  <>
                    <div className="border-t border-line px-4 py-3 flex flex-col gap-2">
                      <h3 className={H3}>Quy tắc kiểm tra trước khi gửi</h3>
                      <ul className="m-0 p-0 list-none flex flex-col gap-2">
                        {RULES.map((r) => (
                          <li key={r} className="flex gap-2 items-start">
                            <Icon d={IC.alert} size={15} className="text-warning flex-none mt-px" />
                            <span className="min-w-0"><span className="block text-sm text-fg">{r}</span><span className="block text-xs text-muted">Lưu ý người duyệt · không chặn</span></span>
                          </li>
                        ))}
                      </ul>
                      <button className="btn ghost sm self-start -ml-2.5" type="button"><Icon d={IC.plus} />Thêm quy tắc</button>
                    </div>
                    <div className="border-t border-line px-4 py-3 flex flex-col gap-2">
                      <h3 className={H3}>Tuyến phê duyệt</h3>
                      <ol className="m-0 p-0 list-none flex flex-col gap-2">
                        {ROUTE.map((r, i) => (
                          <li key={r.who} className="flex gap-2.5 items-start">
                            <span className="w-5 h-5 rounded-full bg-sunken text-subtle text-xs font-semibold inline-flex items-center justify-center flex-none tabular-nums">{i + 1}</span>
                            <span className="min-w-0"><span className="block text-sm text-fg">{r.who}</span><span className="block text-xs text-muted">{r.sub}</span></span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </>
                ) : null}
                <div className="border-t border-line px-4 py-3 flex flex-col gap-2">
                  <h3 className={H3}>Khi biểu mẫu được gửi</h3>
                  <div className="segmented" role="radiogroup" aria-label="Khi biểu mẫu được gửi">
                    <button className="on" type="button" role="radio" aria-checked="true">Hiện thông báo</button>
                    <button type="button" role="radio" aria-checked="false">Chuyển tới đường dẫn</button>
                  </div>
                  <textarea key={doneMsg} className="input h-auto" rows="3" aria-label="Nội dung thông báo" readOnly defaultValue={doneMsg} />
                  <label className="flex gap-2 items-center text-sm pt-1">
                    <input className="switch" type="checkbox" checked={notify} onChange={toggleNotify} />
                    <span>Nhận thông báo khi có người gửi</span>
                  </label>
                </div>
              </aside>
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
