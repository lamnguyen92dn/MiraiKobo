import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import { PageHeader, Badge, Icon, IC } from "../shared/ui.jsx";

const ST = { 'Đang xử lý': 'chip chip-warn', 'Chờ vật tư': 'chip chip-err', 'Mới': 'chip chip-info', 'Hoàn thành': 'chip chip-ok' };
const BASE = [
  { ma: 'YC-0386', nd: 'Sửa ổ cắm phòng họp 3A', md: 'Bình thường', tt: 'Đang xử lý', han: '02/12', pt: 'Đỗ Văn Long', late: 2 },
  { ma: 'YC-0390', nd: 'Thay vòi nước phòng họp 2B', md: 'Bình thường', tt: 'Đang xử lý', han: '01/12', pt: 'Đỗ Văn Long', late: 3 },
  { ma: 'YC-0393', nd: 'Sửa cửa kho tầng 1', md: 'Khẩn', tt: 'Chờ vật tư', han: '01/12', pt: 'Lê Minh Tâm', late: 3 },
  { ma: 'YC-0398', nd: 'Thay bóng đèn hành lang tầng 3', md: 'Bình thường', tt: 'Mới', han: '06/12', pt: 'Lê Minh Tâm', late: 0 },
  { ma: 'YC-0401', nd: 'Bảo dưỡng điều hòa phòng 5A', md: 'Bình thường', tt: 'Hoàn thành', han: '02/12', pt: 'Đỗ Văn Long', late: 0 }
];
const NODES = [
  ['Nguồn', 'Bảng Yêu cầu sửa chữa'], ['Công thức', 'Số ngày quá hạn, Tình trạng'], ['Tự động lọc', 'Dịch vụ Phiếu quá hạn'],
  ['Luồng', 'Nhắc phiếu quá hạn'], ['Giao diện', 'Trang Theo dõi sửa chữa'], ['Chạy thật', 'Bấm “Nhắc ngay”']
];
const ARROWS = ['thêm trường tính', 'lọc theo Tình trạng', 'bước Tìm dòng trỏ tới', 'nguồn dữ liệu và nút chạy luồng', 'người dùng bấm'];
const RUN_AT = '09:05';
const TL = (over, urgent) => [
  ['Khởi chạy từ trang', 'Nguyễn Văn An (Trưởng phòng) bấm “Nhắc ngay” · ngoài lịch 08:00 · đã kiểm quyền người bấm'],
  ['Tìm dòng · Phiếu quá hạn', `Tình trạng = “Quá hạn” · quyền người xuất bản luồng · ${over} dòng`],
  ['Gửi thông báo', `${over} thông báo, mỗi phiếu một thông báo tới người phụ trách · ${urgent} email tới trưởng đơn vị (phiếu khẩn)`],
  ['Sửa dòng hàng loạt', `Đã nhắc lúc = 04/12 ${RUN_AT} · ${over} dòng · đã ghi lịch sử dòng`],
  ['Làm mới nguồn dữ liệu', 'Trang Theo dõi sửa chữa và tiện ích Phiếu quá hạn đã cập nhật']
];

// Lớp Tailwind dùng chung của màn.
const JN = "flex-1 min-w-0 flex flex-col gap-0.5 py-2 px-2.5 rounded-md border-0 [font-family:inherit] text-left cursor-pointer";
const JN_STEP = {
  cur: "bg-primary-50 ring-1 ring-inset ring-primary",
  past: "bg-transparent hover:bg-hover",
  next: "bg-transparent hover:bg-hover"
};
const JA = "flex-[0_0_88px] flex flex-col items-center justify-center gap-1 px-1 text-center";
const JA_LINE = "block w-full h-px relative after:content-[''] after:absolute after:-right-px after:-top-1 after:border-4 after:border-transparent after:border-l-6 after:border-r-0";
const MINI_H = "flex gap-2 items-center flex-wrap px-4 py-2.5 border-b border-line bg-subtle-bg text-sm text-muted";
const MINI_B = "text-strong font-semibold";
const WIN = "border border-line rounded-lg bg-surface overflow-hidden";
const JG = "grid [&>div]:py-2 [&>div]:px-3 [&>div]:border-b [&>div]:border-line [&>div]:whitespace-nowrap [&>div]:overflow-hidden [&>div]:text-ellipsis";
const JG_HEAD = JG + " bg-subtle-bg text-muted font-medium text-xs";
const JG_ROW = JG + " text-sm last:[&>div]:border-b-0";
const LATE = "chip chip-err";
const PILL = "inline-flex items-center gap-1 py-px px-1.5 rounded-sm bg-primary-100 text-primary text-xs font-medium whitespace-nowrap";
const FROW = "grid grid-cols-[132px_minmax(0,1fr)] gap-3 items-center text-sm";
const FBOX = "input h-auto min-h-8 py-1 flex flex-wrap items-center gap-1 text-sm";
const WN_C = "w-90 rounded-md bg-surface py-2 px-3 flex flex-col gap-1 text-sm";
const WN_B = "text-sm text-strong";
const KPI = "bg-surface border border-line rounded-lg p-3";
const KPI_B = "block text-xl font-semibold text-strong tabular-nums";
const SIDE_H = "m-0 mb-2 text-sm font-semibold text-strong";
const SIDE_UL = "m-0 p-0 list-none flex flex-col gap-1.5";
const SIDE_LI = "text-sm leading-5 flex gap-2 items-start";
const WAIT = "text-muted";
const LINK_IC = "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1";
const CHEV_L = "M15 6l-6 6 6 6";

/* Tham chiếu tới thứ đã tạo ở chặng trước. */
function Ref({ children }) {
  return <span className={PILL}><Icon d={LINK_IC} size={11} stroke={2.2} />{children}</span>;
}

/* Dấu nối: đã nối hoặc chưa nối. */
function Mark({ done }) {
  return done
    ? <Icon d={IC.check} size={14} stroke={2.4} className="text-success flex-none mt-0.5" />
    : <span className="w-3 h-3 mt-1 mx-px rounded-full border border-line-strong flex-none" aria-hidden="true" />;
}

function useJourney() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const step = s.step || 1;
  const played = s.played || 0;
  const done0393 = !!s.done0393;
  const rowsData = BASE.map((r) => (done0393 && r.ma === 'YC-0393') ? { ...r, tt: 'Hoàn thành', late: 0 } : r);
  const reminded = played >= 4;
  const rows = rowsData.map((r) => ({ ...r, stCls: ST[r.tt], tinh: r.late > 0 ? 'Quá hạn' : 'Trong hạn', tinhCls: r.late > 0 ? LATE : 'text-muted', nhac: r.late > 0 ? '04/12 ' + (reminded ? RUN_AT : '08:00') : '—' }));
  const overRows = rows.filter((r) => r.late > 0).sort((a, b) => b.late - a.late || (a.md === 'Khẩn' ? -1 : 1));
  const over = overRows.length;
  const notiRows = overRows.filter((r) => r.pt === 'Đỗ Văn Long').map((r) => ({ msg: `Phiếu ${r.ma} đã quá hạn ${r.late} ngày` }));
  const urgentOver = overRows.filter((r) => r.md === 'Khẩn').length;
  const rail = [];
  NODES.forEach(([k, t], i) => {
    const n = i + 1;
    const meta = [`${BASE.length} dòng · 7 trường`, `${over} phiếu quá hạn`, `trả về ${over} dòng`, '08:00 T2–T6 · gọi được từ trang', `+ tiện ích Trang của tôi`, played >= 5 ? 'đã chạy xong' : 'chưa chạy'][i];
    rail.push({ isNode: true, isArrow: false, n, k, t, m: meta, cur: n === step, past: n < step, next: n > step, cls: JN + ' ' + JN_STEP[n === step ? 'cur' : n < step ? 'past' : 'next'], pick: () => setState({ step: n }) });
    if (i < ARROWS.length) rail.push({ isNode: false, isArrow: true, t: ARROWS[i], tCls: 'text-xs leading-4 ' + (n < step ? 'text-primary font-medium' : 'text-muted'), lineCls: JA_LINE + (n < step ? ' bg-primary after:border-l-primary' : ' bg-line-strong after:border-l-line-strong') });
  });
  const usedSvc = [
    { t: 'Luồng Nhắc phiếu quá hạn · bước Tìm dòng', at: 4 }, { t: 'Trang Theo dõi sửa chữa · nguồn dữ liệu', at: 5 },
    { t: 'Tiện ích “Phiếu quá hạn” trên Trang của tôi', at: 5 }, { t: 'Trợ lý · công cụ đọc “phiếu quá hạn của phòng”', at: 5 }
  ].map((u) => ({ t: u.at <= step ? u.t : `${u.t} (nối ở chặng ${u.at})`, cls: u.at <= step ? '' : WAIT, mark: u.at <= step ? '✓' : '○' }));
  const P = {
    1: { title: 'Nguồn dữ liệu', lead: 'Phòng Tổng hợp có bảng nội bộ Yêu cầu sửa chữa trong nhóm bảng Hành chính, gốc của cả chuỗi. Bảng đồng bộ từ nguồn ngoài cũng dùng được như vậy.',
      reuse: [{ from: 'có sẵn', t: 'Kết nối nội bộ của MiraiKobo, không cần khai gì thêm' }],
      creates: ['Bảng Yêu cầu sửa chữa · 7 trường'],
      usedBy: [{ t: '2 trường công thức (chặng 2)', cls: step >= 2 ? '' : WAIT, mark: step >= 2 ? '✓' : '○' }, { t: 'Dịch vụ Phiếu quá hạn (chặng 3)', cls: step >= 3 ? '' : WAIT, mark: step >= 3 ? '✓' : '○' }, { t: 'Luồng ghi lại Đã nhắc lúc (chặng 4)', cls: step >= 4 ? '' : WAIT, mark: step >= 4 ? '✓' : '○' }],
      impact: 'Xóa hoặc đổi tên trường Hạn, Trạng thái thì hệ thống liệt kê công thức, dịch vụ, luồng, trang đang dùng và hỏi lại trước khi làm.' },
    2: { title: 'Công thức', lead: 'Thêm hai trường tính. Giá trị là cột thật trong CSDL, lọc và sắp xếp được như cột thường.',
      reuse: [{ from: 'chặng 1', t: 'Trường Trạng thái, Hạn' }],
      creates: ['Số ngày quá hạn', 'Tình trạng'],
      usedBy: [{ t: 'Dịch vụ Phiếu quá hạn: điều kiện và sắp xếp (chặng 3)', cls: step >= 3 ? '' : WAIT, mark: step >= 3 ? '✓' : '○' }, { t: 'Nội dung thông báo trong luồng (chặng 4)', cls: step >= 4 ? '' : WAIT, mark: step >= 4 ? '✓' : '○' }, { t: 'Cột Quá hạn trên trang (chặng 5)', cls: step >= 5 ? '' : WAIT, mark: step >= 5 ? '✓' : '○' }],
      impact: 'Đổi công thức thì cột tính lại ngay; dịch vụ, luồng, trang, tiện ích thấy kết quả mới mà không phải sửa gì.' },
    3: { title: 'Tự động lọc bằng dịch vụ', lead: 'Gói điều kiện “phiếu quá hạn” thành một dịch vụ dùng chung, đặt tên một lần, dùng nhiều nơi.',
      reuse: [{ from: 'chặng 2', t: 'Tình trạng (điều kiện), Số ngày quá hạn (sắp xếp, trả về)' }, { from: 'chặng 1', t: 'Bảng Yêu cầu sửa chữa qua kết nối nội bộ' }],
      creates: ['Dịch vụ Phiếu quá hạn · Tìm dòng'],
      usedBy: usedSvc,
      impact: 'Sửa điều kiện thì màn này báo trước 4 nơi bị ảnh hưởng; khi lưu, luồng, trang, tiện ích và trợ lý dùng điều kiện mới ngay.' },
    4: { title: 'Luồng tự động', lead: 'Luồng không tự viết truy vấn: bước Tìm dòng trỏ tới dịch vụ ở chặng 3, các bước sau dùng kết quả qua công thức.',
      reuse: [{ from: 'chặng 3', t: 'Dịch vụ Phiếu quá hạn (bước Tìm dòng)' }, { from: 'chặng 2', t: 'Số ngày quá hạn trong nội dung thông báo' }, { from: 'chặng 1', t: 'Ghi Đã nhắc lúc vào bảng' }],
      creates: ['Luồng Nhắc phiếu quá hạn · đã xuất bản'],
      usedBy: [{ t: 'Nút Nhắc ngay trên trang (chặng 5)', cls: step >= 5 ? '' : WAIT, mark: step >= 5 ? '✓' : '○' }, { t: 'Lịch 08:00 các ngày làm việc', cls: '', mark: '✓' }],
      impact: 'Bản đang sửa không ảnh hưởng bản đang chạy cho tới khi bấm Xuất bản. Mất quyền ghi bảng thì luồng dừng và báo người xuất bản.' },
    5: { title: 'Giao diện', lead: 'Trang và tiện ích lấy dữ liệu từ cùng dịch vụ; nút trên trang gọi luồng.',
      reuse: [{ from: 'chặng 3', t: 'Dịch vụ Phiếu quá hạn làm nguồn dữ liệu của trang và tiện ích' }, { from: 'chặng 4', t: 'Luồng Nhắc phiếu quá hạn trong sự kiện của nút' }, { from: 'chặng 2', t: 'Số ngày quá hạn hiện ở cột Quá hạn' }],
      creates: ['Trang Theo dõi sửa chữa', 'Tiện ích Phiếu quá hạn'],
      usedBy: [{ t: 'Menu Phòng Tổng hợp: trang bật “Hiện trong menu” (màn 2e)', cls: '', mark: '✓' }, { t: 'Tiện ích ghim cho cả phòng ở Bố cục đơn vị (màn 2c)', cls: '', mark: '✓' }],
      impact: 'Trang chạy dịch vụ với quyền người xem: người phòng khác mở trang cũng không thấy dòng của Phòng Tổng hợp.' },
    6: { title: 'Chạy thật', lead: 'Bấm Nhắc ngay để xem lời gọi đi qua đủ các chặng, rồi thử sửa một ô dữ liệu để thấy cả chuỗi đổi theo.',
      reuse: [{ from: 'chặng 5', t: 'Nút Nhắc ngay' }, { from: 'chặng 4', t: 'Luồng' }, { from: 'chặng 3', t: 'Dịch vụ' }, { from: 'chặng 2', t: 'Công thức' }, { from: 'chặng 1', t: 'Bảng' }],
      creates: ['Lần chạy #31 trong lịch sử luồng', `${over} thông báo, ${urgentOver} email`],
      usedBy: [{ t: 'Lịch sử luồng (màn 3e) ghi từng bước', cls: '', mark: '✓' }, { t: 'Lịch sử dòng ghi Đã nhắc lúc (màn 3a)', cls: '', mark: '✓' }],
      impact: 'Luồng tự động không thể gửi hay duyệt hồ sơ thay người; luồng chỉ ghi bảng nội bộ và gửi thông báo.' }
  };
  const timeline = TL(over, urgentOver).map(([t, d], i) => ({ n: i + 1, t, d, done: i < played }));
  return {
    rail, step, rows, overRows, over, urgentOver,
    remindedCount: over,
    runAt: RUN_AT,
    notiRows, notiCount: notiRows.length,
    s1: step === 1, s2: step === 2, s3: step === 3, s4: step === 4, s5: step === 5, s6: step === 6,
    prev: () => setState({ step: Math.max(1, step - 1) }),
    next: () => setState({ step: Math.min(6, step + 1) }),
    panel: P[step],
    timeline,
    runNow: () => setState({ played: 5 }),
    runDone: played >= 5,
    play: () => setState({ played: Math.min(5, played + 1) }),
    playLabel: played < 5 ? `Chạy từng bước (${played}/5)` : 'Đã chạy xong',
    reset: () => setState({ played: 0 }),
    runState: played === 0 ? 'Chưa chạy' : played < 5 ? 'Đang chạy' : 'Hoàn thành',
    runChip: played === 0 ? 'chip chip-plain' : played < 5 ? 'chip chip-info' : 'chip chip-ok',
    showNoti: played >= 3,
    done0393, toggle0393: () => setState({ done0393: !done0393 })
  };
}

const HELP = (
  <>
    <h3>Tình huống</h3>
    <p>Theo một phiếu sửa chữa quá hạn đi qua 6 chặng: bảng, công thức, dịch vụ, luồng, giao diện, chạy thật. Mỗi chặng dùng lại thứ chặng trước tạo ra, bằng tham chiếu chứ không chép.</p>
    <h3>Cách xem</h3>
    <p>Bấm từng chặng ở thanh chặng, hoặc dùng nút Chặng tiếp. Bảng bên phải cho biết chặng dùng lại gì, tạo ra gì và nơi nào đang trỏ tới.</p>
    <h3>Chạy thật</h3>
    <p>Ở chặng 6, bấm Nhắc ngay hoặc chạy từng bước để xem lời gọi đi qua đủ các chặng; bật “Giả sử YC-0393 chuyển Hoàn thành” để thấy cả chuỗi đổi theo.</p>
  </>
);

export default function Journey() {
  const { rail, s1, rows, s2, s3, over, overRows, s4, s5, urgentOver, remindedCount, s6, runNow, runDone, showNoti, notiCount, notiRows, runAt, runChip, runState, timeline, prev, step, next, panel, play, playLabel, reset, done0393, toggle0393 } = useJourney();
  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="page mx-auto max-w-400">
        <PageHeader
          crumbs={["Tình huống xuyên suốt"]}
          title="Từ công thức tới luồng tự động và giao diện"
          meta={<><span>Phòng Tổng hợp</span><span className="tabular-nums">04/12/2026</span></>}
          help={HELP}
        />
        <nav className="card p-2 flex items-stretch" aria-label="Các chặng">
          {(rail || []).map((r, i_r) => (
            <Fragment key={i_r}>
              {r.isNode ? (
                <button className={r.cls} type="button" onClick={r.pick} aria-current={r.cur ? "step" : undefined}>
                  <span className={"flex items-center gap-1.5 text-xs font-medium " + (r.cur ? "text-primary" : "text-muted")}>
                    <span className={"w-4.5 h-4.5 rounded-full inline-grid place-items-center text-xs font-semibold tabular-nums flex-none " + (r.cur ? "bg-primary text-white" : r.past ? "bg-primary-100 text-primary" : "border border-line-strong text-muted")}>{r.n}</span>
                    {r.k}
                  </span>
                  <span className={"text-sm font-semibold leading-5 " + (r.next ? "text-subtle" : "text-strong")}>{r.t}</span>
                  <span className="text-xs text-muted">{r.m}</span>
                </button>
              ) : null}
              {r.isArrow ? (
                <div className={JA} aria-hidden="true"><span className={r.tCls}>{r.t}</span><i className={r.lineCls} /></div>
              ) : null}
            </Fragment>
          ))}
        </nav>
        <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
          <section className="flex flex-col gap-3 min-w-0" aria-label={`Chặng ${step}`}>
            {s1 ? (
              <div className={WIN}>
                <div className={MINI_H}>
                  <span>Bảng dữ liệu / Hành chính /</span>
                  <b className={MINI_B}>Yêu cầu sửa chữa</b>
                  <Badge>Bảng nội bộ</Badge>
                  <span className="grow" />
                  <span>Lưới · Tất cả phiếu</span>
                </div>
                <div className={JG_HEAD + " grid-cols-[90px_minmax(0,1fr)_110px_120px_80px_130px_110px]"}>
                  <div>Mã</div>
                  <div>Nội dung</div>
                  <div>Mức độ</div>
                  <div>Trạng thái</div>
                  <div>Hạn</div>
                  <div>Phụ trách</div>
                  <div>Đã nhắc lúc</div>
                </div>
                {(rows || []).map((x, i_x) => (
                  <div key={i_x} className={JG_ROW + " grid-cols-[90px_minmax(0,1fr)_110px_120px_80px_130px_110px]"}>
                    <div className="font-medium text-strong">{x.ma}</div>
                    <div>{x.nd}</div>
                    <div>{x.md}</div>
                    <div><span className={x.stCls}>{x.tt}</span></div>
                    <div className="tabular-nums">{x.han}</div>
                    <div>{x.pt}</div>
                    <div className="tabular-nums">{x.nhac}</div>
                  </div>
                ))}
              </div>
            ) : null}
            {s2 ? (
              <>
                <div className="grid grid-cols-[1fr_1fr] gap-3">
                  <div className={WIN}>
                    <div className={MINI_H}><span>Thêm trường /</span><b className={MINI_B}>Số ngày quá hạn</b><Badge tone="info">Công thức · số</Badge></div>
                    <div className="p-4 flex flex-col gap-2">
                      <div className="font-mono text-xs leading-5 bg-subtle-bg rounded-md py-2 px-3">if(field('Trạng thái') = 'Hoàn thành', 0,<br />  max(0, date_diff('dd', field('Hạn'), today())))</div>
                      <p className="m-0 flex items-center gap-1.5 text-xs text-success"><Icon d={IC.check} size={14} stroke={2.4} />Hợp lệ · kết quả: số · phụ thuộc: Trạng thái, Hạn</p>
                    </div>
                  </div>
                  <div className={WIN}>
                    <div className={MINI_H}><span>Thêm trường /</span><b className={MINI_B}>Tình trạng</b><Badge tone="info">Công thức · văn bản</Badge></div>
                    <div className="p-4 flex flex-col gap-2">
                      <div className="font-mono text-xs leading-5 bg-subtle-bg rounded-md py-2 px-3">{"if(field('Số ngày quá hạn') > 0,"}<br />  'Quá hạn', 'Trong hạn')</div>
                      <p className="m-0 flex items-center gap-1.5 text-xs text-success"><Icon d={IC.check} size={14} stroke={2.4} />Hợp lệ · kết quả: văn bản · phụ thuộc: Số ngày quá hạn</p>
                    </div>
                  </div>
                </div>
                <div className={WIN}>
                  <div className={MINI_H}>
                    <span>Bảng dữ liệu / Hành chính /</span>
                    <b className={MINI_B}>Yêu cầu sửa chữa</b>
                    <span className="grow" />
                    <span>Lưới · Tất cả phiếu</span>
                  </div>
                  <div className={JG_HEAD + " grid-cols-[90px_minmax(0,1fr)_120px_80px_140px_110px]"}>
                    <div>Mã</div>
                    <div>Nội dung</div>
                    <div>Trạng thái</div>
                    <div>Hạn</div>
                    <div className="text-primary">ƒ Số ngày quá hạn</div>
                    <div className="text-primary">ƒ Tình trạng</div>
                  </div>
                  {(rows || []).map((x, i_x) => (
                    <div key={i_x} className={JG_ROW + " grid-cols-[90px_minmax(0,1fr)_120px_80px_140px_110px]"}>
                      <div className="font-medium text-strong">{x.ma}</div>
                      <div>{x.nd}</div>
                      <div><span className={x.stCls}>{x.tt}</span></div>
                      <div className="tabular-nums">{x.han}</div>
                      <div className="bg-primary-50 text-right tabular-nums">{x.late}</div>
                      <div className="bg-primary-50"><span className={x.tinhCls}>{x.tinh}</span></div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
            {s3 ? (
              <div className={WIN}>
                <div className={MINI_H}>
                  <span>Dịch vụ dùng chung /</span>
                  <b className={MINI_B}>Phiếu quá hạn</b>
                  <Badge>Tìm dòng</Badge>
                  <span className="grow" />
                  <span>Kết nối: Nội bộ</span>
                </div>
                <div className="flex flex-col gap-2.5 p-4">
                  <div className={FROW}><span className="text-muted">Bảng</span><span>Yêu cầu sửa chữa</span></div>
                  <div className={FROW}>
                    <span className="text-muted">Điều kiện</span>
                    <span className={FBOX}><Ref>Tình trạng</Ref> = 'Quá hạn'</span>
                  </div>
                  <div className={FROW}>
                    <span className="text-muted">Sắp xếp</span>
                    <span className={FBOX}><Ref>Số ngày quá hạn</Ref> giảm dần, rồi <span className={PILL}>Mức độ</span></span>
                  </div>
                  <div className={FROW}>
                    <span className="text-muted">Trả về các trường</span>
                    <span className="flex gap-1 flex-wrap">
                      <span className={PILL}>Mã</span>
                      <span className={PILL}>Nội dung</span>
                      <span className={PILL}>Mức độ</span>
                      <Ref>Số ngày quá hạn</Ref>
                      <span className={PILL}>Phụ trách</span>
                      <span className={PILL}>Đã nhắc lúc</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 border-y border-line">
                  <b className="text-sm font-semibold text-strong flex-1">Chạy thử: {over} dòng</b>
                  <Badge tone="ok">Thành công · 38 ms</Badge>
                </div>
                <div className={JG_HEAD + " grid-cols-[90px_minmax(0,1fr)_110px_130px_130px]"}>
                  <div>Mã</div>
                  <div>Nội dung</div>
                  <div>Mức độ</div>
                  <div>Số ngày quá hạn</div>
                  <div>Phụ trách</div>
                </div>
                {(overRows || []).map((x, i_x) => (
                  <div key={i_x} className={JG_ROW + " grid-cols-[90px_minmax(0,1fr)_110px_130px_130px]"}>
                    <div className="font-medium text-strong">{x.ma}</div>
                    <div>{x.nd}</div>
                    <div>{x.md}</div>
                    <div><span className={LATE}>{x.late} ngày</span></div>
                    <div>{x.pt}</div>
                  </div>
                ))}
              </div>
            ) : null}
            {s4 ? (
              <div className={WIN}>
                <div className={MINI_H}>
                  <span>Tự động hóa /</span>
                  <b className={MINI_B}>Nhắc phiếu quá hạn</b>
                  <Badge tone="ok" dot>Đang chạy</Badge>
                  <span className="grow" />
                  <span>Chạy với quyền: Phạm Thu Hà (người xuất bản)</span>
                </div>
                <div className="flex flex-col items-center bg-subtle-bg py-4 px-4">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted">Bắt đầu khi</span>
                    <div className={WN_C + " border border-line-strong"}><b className={WN_B}>Theo lịch</b><span className="text-xs text-muted">08:00 thứ Hai đến thứ Sáu · hoặc khi được gọi từ trang</span></div>
                  </div>
                  <span className="w-px h-4 bg-line-strong" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted">Sau đó</span>
                    <div className={WN_C + " border border-primary ring-1 ring-primary"}>
                      <b className={WN_B}>Tìm dòng</b>
                      <span className="flex items-center gap-1.5 flex-wrap">Dịch vụ: <Ref>Phiếu quá hạn</Ref> <span className="text-xs text-muted">dùng chung</span></span>
                    </div>
                  </div>
                  <span className="w-px h-4 bg-line-strong" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted">Với mỗi mục</span>
                    <div className={WN_C + " border border-line-strong"}>
                      <b className={WN_B}>Gửi thông báo</b>
                      <span>Tới <span className={PILL}>Mục › Phụ trách</span></span>
                      <span className={FBOX}>
                        {"Phiếu "}
                        <span className={PILL}>Mã</span>
                        {" đã quá hạn "}
                        <Ref>Số ngày quá hạn</Ref>
                        {" ngày"}
                      </span>
                    </div>
                  </div>
                  <span className="w-px h-4 bg-line-strong" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted">Nếu Mức độ là Khẩn</span>
                    <div className={WN_C + " border border-line-strong"}><b className={WN_B}>Gửi email</b><span>Tới trưởng đơn vị của <span className={PILL}>Mục › Phụ trách</span></span></div>
                  </div>
                  <span className="w-px h-4 bg-line-strong" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted">Sau vòng lặp</span>
                    <div className={WN_C + " border border-line-strong"}><b className={WN_B}>Sửa dòng hàng loạt</b><span><span className={PILL}>Đã nhắc lúc</span> = now() cho các dòng tìm được</span></div>
                  </div>
                </div>
              </div>
            ) : null}
            {s5 ? (
              <div className="grid grid-cols-[minmax(0,1fr)_248px] gap-3 items-start">
                <div className={WIN}>
                  <div className={MINI_H}>
                    <span>Trình dựng trang /</span>
                    <b className={MINI_B}>Theo dõi sửa chữa</b>
                    <Badge>Bản nháp</Badge>
                    <span className="grow" />
                    <span className="flex items-center gap-1.5">Nguồn dữ liệu: <Ref>Phiếu quá hạn</Ref></span>
                  </div>
                  <div className="bg-subtle-bg p-4 flex flex-col gap-3">
                    <h3 className="m-0 text-base">Theo dõi sửa chữa · Phòng Tổng hợp</h3>
                    <div className="grid grid-cols-[repeat(3,1fr)] gap-2">
                      <div className={KPI}><span className="text-xs text-muted">Phiếu quá hạn</span><b className={KPI_B}>{over}</b></div>
                      <div className={KPI}><span className="text-xs text-muted">Trong đó khẩn</span><b className={KPI_B}>{urgentOver}</b></div>
                      <div className={KPI}><span className="text-xs text-muted">Đã nhắc hôm nay</span><b className={KPI_B}>{remindedCount}</b></div>
                    </div>
                    <div className="bg-surface border border-line rounded-lg overflow-hidden">
                      <div className={JG_HEAD + " grid-cols-[86px_minmax(0,1fr)_112px_88px_110px]"}>
                        <div>Mã</div>
                        <div>Nội dung</div>
                        <div>Mức độ</div>
                        <div>Quá hạn</div>
                        <div>Đã nhắc lúc</div>
                      </div>
                      {(overRows || []).map((x, i_x) => (
                        <div key={i_x} className={JG_ROW + " grid-cols-[86px_minmax(0,1fr)_112px_88px_110px]"}>
                          <div className="font-medium text-strong">{x.ma}</div>
                          <div>{x.nd}</div>
                          <div>{x.md}</div>
                          <div><span className={LATE}>{x.late} ngày</span></div>
                          <div className="tabular-nums">{x.nhac}</div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-5">
                      <span className="relative inline-block rounded-md p-1 ring-1 ring-primary">
                        <span className="absolute -top-5.5 -left-px bg-primary text-white rounded-md rounded-bl-none py-0.5 px-2 text-xs whitespace-nowrap">Nút · đang chọn</span>
                        <span className="btn primary pointer-events-none">Nhắc ngay</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="card p-3">
                    <h3 className="m-0 text-sm">Sự kiện: Khi bấm</h3>
                    <ol className="mt-2 mb-0 mx-0 pl-4.5 text-sm leading-6">
                      <li>Chạy luồng <Ref>Nhắc phiếu quá hạn</Ref></li>
                      <li>Hiện thông báo “Đã gửi nhắc”</li>
                      <li>Làm mới nguồn dữ liệu <Ref>Phiếu quá hạn</Ref></li>
                    </ol>
                    <p className="text-xs text-muted mt-2 mb-0 mx-0">Hiển thị: chỉ Trưởng phòng và người phụ trách.</p>
                  </div>
                  <div className="card p-3">
                    <span className="text-xs text-muted">Trang của tôi · tiện ích</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <b className="text-xl font-semibold text-strong tabular-nums">{over}</b>
                      <span className="text-sm">phiếu quá hạn của phòng</span>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-muted mt-1.5 mb-0 mx-0">Nguồn: <Ref>Phiếu quá hạn</Ref></p>
                  </div>
                </div>
              </div>
            ) : null}
            {s6 ? (
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 items-start">
                <div className="flex flex-col gap-3">
                  <div className={WIN}>
                    <div className={MINI_H}><span>Trang /</span><b className={MINI_B}>Theo dõi sửa chữa</b><Badge tone="ok">Đã xuất bản</Badge></div>
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line">
                      <b className="text-sm font-semibold text-strong flex-1">Phiếu quá hạn · {over}</b>
                      {runDone ? <Badge tone="ok"><Icon d={IC.check} size={12} stroke={2.4} />Đã gửi nhắc</Badge> : null}
                      <button className="btn primary sm" type="button" onClick={runNow}>Nhắc ngay</button>
                    </div>
                    <div className={JG_HEAD + " grid-cols-[88px_minmax(0,1fr)_84px_104px]"}><div>Mã</div><div>Nội dung</div><div>Quá hạn</div><div>Đã nhắc lúc</div></div>
                    {(overRows || []).map((x, i_x) => (
                      <div key={i_x} className={JG_ROW + " grid-cols-[88px_minmax(0,1fr)_84px_104px]"}>
                        <div className="font-medium text-strong">{x.ma}</div>
                        <div>{x.nd}</div>
                        <div><span className={LATE}>{x.late} ngày</span></div>
                        <div className="tabular-nums">{x.nhac}</div>
                      </div>
                    ))}
                  </div>
                  {showNoti ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs text-muted">Thông báo của Đỗ Văn Long · {notiCount} mới</span>
                      {(notiRows || []).map((nt, i_nt) => (
                        <div key={i_nt} className="border border-line rounded-lg bg-surface py-2.5 px-3 flex gap-2.5">
                          <span className="w-7 h-7 rounded-md bg-warning-bg text-warning inline-flex items-center justify-center flex-none">
                            <Icon d={IC.bell} size={15} />
                          </span>
                          <div><b className="text-sm font-medium text-strong">{nt.msg}</b><span className="block text-xs text-muted">Từ luồng Nhắc phiếu quá hạn · {runAt}</span></div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="card p-4">
                  <div className="flex items-start gap-2 mb-3">
                    <b className="text-sm font-semibold text-strong flex-1">Lần chạy #31 · khởi chạy từ trang Theo dõi sửa chữa</b>
                    <span className={runChip}>{runState}</span>
                  </div>
                  <ul className="flex flex-col m-0 p-0 list-none">
                    {(timeline || []).map((t, i_t) => (
                      <li key={i_t} className={"grid grid-cols-[24px_minmax(0,1fr)] gap-2.5 pb-3 relative before:content-[''] before:absolute before:left-[11.5px] before:top-6 before:bottom-0 before:w-px before:bg-line-strong last:before:hidden last:pb-0" + (t.done ? "" : " text-muted")}>
                        <span className={"w-6 h-6 rounded-full text-xs font-semibold inline-flex items-center justify-center tabular-nums " + (t.done ? "bg-primary text-white" : "border border-line-strong bg-surface text-muted")}>{t.n}</span>
                        <div><b className={"text-sm font-medium " + (t.done ? "text-strong" : "text-muted")}>{t.t}</b><p className="mt-0.5 mb-0 mx-0 text-xs text-muted leading-5">{t.d}</p></div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
            <div className="flex items-center gap-3">
              <button className="btn" type="button" onClick={prev}><Icon d={CHEV_L} />Chặng trước</button>
              <span className="flex-1 text-center text-sm text-muted tabular-nums">Chặng {step} / 6</span>
              <button className={step < 6 ? "btn primary" : "btn"} type="button" onClick={next}>Chặng tiếp<Icon d={IC.chevR} /></button>
            </div>
          </section>
          <aside className="card p-0" aria-label="Liên kết ở chặng này">
            <div className="p-4 border-b border-line">
              <span className="text-xs text-muted">Chặng {step}</span>
              <h2 className="mt-0.5 mb-0 mx-0 text-base">{panel.title}</h2>
              <p className="text-sm text-subtle mt-1.5 mb-0 mx-0">{panel.lead}</p>
            </div>
            <div className="p-4 flex flex-col gap-4">
              <div>
                <h3 className={SIDE_H}>Dùng lại từ chặng trước</h3>
                <ul className={SIDE_UL}>
                  {(panel.reuse || []).map((u, i_u) => (
                    <li key={i_u} className={SIDE_LI}><Badge className="flex-none">{u.from}</Badge><span>{u.t}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={SIDE_H}>Tạo ra ở chặng này</h3>
                <ul className={SIDE_UL}>
                  {(panel.creates || []).map((u, i_u) => (
                    <li key={i_u} className={SIDE_LI}><span className={PILL}>{u}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={SIDE_H}>Nơi đang trỏ tới thứ vừa tạo</h3>
                <ul className={SIDE_UL}>
                  {(panel.usedBy || []).map((u, i_u) => (
                    <li key={i_u} className={`${SIDE_LI} ${u.cls}`}><Mark done={u.mark === '✓'} /><span>{u.t}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={SIDE_H}>Nếu sửa ở đây</h3>
                <p className="m-0 text-sm text-subtle">{panel.impact}</p>
              </div>
            </div>
            {s6 ? (
              <div className="p-4 border-t border-line flex flex-col gap-3">
                <h3 className={SIDE_H + " mb-0"}>Thử ở chặng này</h3>
                <div className="flex gap-2 items-center">
                  <button className="btn sm primary" type="button" onClick={play}>{playLabel}</button>
                  <button className="btn sm" type="button" onClick={reset}>Làm lại</button>
                </div>
                <label className="setting-row p-0 hover:bg-transparent">
                  <span><b className="text-sm">Giả sử YC-0393 chuyển Hoàn thành</b><small>Không sửa cấu hình nào, chỉ sửa một ô dữ liệu</small></span>
                  <input className="switch" type="checkbox" checked={done0393} onChange={toggle0393} />
                </label>
                {done0393 ? (
                  <p className="text-sm text-subtle m-0">
                    Công thức trả 0 → Tình trạng “Trong hạn” → dịch vụ chỉ còn 2 dòng → trang, tiện ích và lần chạy 08:00 thứ Hai 07/12 đều thấy 2. Xem lại các chặng 2, 3, 5: số đã đổi theo.
                  </p>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>
      </main>
    </div>
  );
}
