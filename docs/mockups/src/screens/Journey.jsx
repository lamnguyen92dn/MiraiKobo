import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";

const ST = { 'Đang xử lý': ['#fdf1dc', '#8a5300'], 'Chờ vật tư': ['#fde7e7', '#a12a2a'], 'Mới': ['#e8edf8', '#1746a2'], 'Hoàn thành': ['#e3f4ec', '#0f6b4e'] };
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
const JN = "flex-1 min-w-0 flex flex-col gap-0.5 rounded-xl [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer";
const JN_STEP = {
  cur: "border-2 border-primary py-[9.5px] px-[11.5px] shadow-[0_0_0_4px_rgb(23_70_162_/_.08)] bg-white",
  past: "py-2.5 px-3 border-[1.5px] border-line-strong hover:border-[#b9c6e4] bg-[#f7f9fd]",
  next: "py-2.5 px-3 border-[1.5px] border-line-strong hover:border-[#b9c6e4] bg-white opacity-55"
};
const JA = "flex-[0_0_96px] flex flex-col items-center justify-center gap-1 py-0 px-1 text-center";
const JA_LINE = "block w-full h-0.5 relative after:content-[''] after:absolute after:-right-px after:-top-1 after:border-5 after:border-transparent after:border-l-7 after:border-r-0";
const MINI_H = "flex gap-2 items-center py-2.25 px-3.5 border-b border-b-line bg-[#fafbfc] text-[12.5px] text-muted";
const MINI_B = "text-strong font-semibold";
const JG = "grid [&>div]:py-1.75 [&>div]:px-2.5 [&>div]:border-b [&>div]:border-b-[#f0f1f4] [&>div]:whitespace-nowrap [&>div]:overflow-hidden [&>div]:text-ellipsis";
const JG_HEAD = JG + " bg-[#fafbfc] text-muted font-semibold text-[11.5px]";
const JG_ROW = JG + " text-[12.5px]";
const LATE = "inline-block py-px px-2 rounded-full text-[11.5px] font-semibold bg-[#fde7e7] text-[#a12a2a]";
const PILL = "inline-flex items-center gap-1 py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap";
const PILL_LINK = "link " + PILL + " before:content-['⛓'] before:text-[10px]";
const FROW = "grid grid-cols-[120px_minmax(0,1fr)] gap-2 items-center text-[12.5px]";
const WN_C = "w-90 rounded-xl bg-white py-2.25 px-3 flex flex-col gap-1 text-[12.5px]";
const WN_B = "text-[13px] text-strong";
const KPI = "bg-white border border-line rounded-xl py-2.5 px-3";
const KPI_B = "block text-[24px] text-strong leading-[1.2]";
const SIDE_H4 = "mt-0 mb-1.5 mx-0 text-[12px] tracking-[.06em] uppercase text-[#9aa1ad]";
const SIDE_UL = "m-0 p-0 list-none flex flex-col gap-1.5";
const SIDE_LI = "text-[13px] leading-[1.45] flex gap-2 items-start";
const WAIT = "text-[#9aa1ad]";

function useJourney() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const step = s.step || 1;
  const played = s.played || 0;
  const done0393 = !!s.done0393;
  const rowsData = BASE.map((r) => (done0393 && r.ma === 'YC-0393') ? { ...r, tt: 'Hoàn thành', late: 0 } : r);
  const reminded = played >= 4;
  const rows = rowsData.map((r) => ({ ...r, bg: ST[r.tt][0], fg: ST[r.tt][1], tinh: r.late > 0 ? 'Quá hạn' : 'Trong hạn', tinhCls: r.late > 0 ? LATE : 'text-[#9aa1ad]', nhac: r.late > 0 ? '04/12 ' + (reminded ? RUN_AT : '08:00') : '—' }));
  const overRows = rows.filter((r) => r.late > 0).sort((a, b) => b.late - a.late || (a.md === 'Khẩn' ? -1 : 1));
  const over = overRows.length;
  const notiRows = overRows.filter((r) => r.pt === 'Đỗ Văn Long').map((r) => ({ msg: `Phiếu ${r.ma} đã quá hạn ${r.late} ngày` }));
  const urgentOver = overRows.filter((r) => r.md === 'Khẩn').length;
  const rail = [];
  NODES.forEach(([k, t], i) => {
    const n = i + 1;
    const meta = [`${BASE.length} dòng · 7 trường`, `${over} phiếu quá hạn`, `trả về ${over} dòng`, '08:00 T2–T6 · gọi được từ trang', `+ tiện ích Trang của tôi`, played >= 5 ? 'đã chạy xong' : 'chưa chạy'][i];
    rail.push({ isNode: true, isArrow: false, n, k, t, m: meta, cur: n === step, cls: JN + ' ' + JN_STEP[n === step ? 'cur' : n < step ? 'past' : 'next'], pick: () => setState({ step: n }) });
    if (i < ARROWS.length) rail.push({ isNode: false, isArrow: true, t: ARROWS[i], tCls: 'text-[10.5px] leading-[1.25] ' + (n < step ? 'text-primary font-medium' : 'text-muted'), lineCls: JA_LINE + (n < step ? ' bg-primary after:border-l-primary' : ' bg-[#c9d0dc] after:border-l-[#c9d0dc]') });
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
      impact: 'xóa hoặc đổi tên trường Hạn, Trạng thái thì hệ thống liệt kê công thức, dịch vụ, luồng, trang đang dùng và hỏi lại trước khi làm.' },
    2: { title: 'Công thức', lead: 'Thêm hai trường tính. Giá trị là cột thật trong CSDL, lọc và sắp xếp được như cột thường.',
      reuse: [{ from: 'chặng 1', t: 'Trường Trạng thái, Hạn' }],
      creates: ['Số ngày quá hạn', 'Tình trạng'],
      usedBy: [{ t: 'Dịch vụ Phiếu quá hạn: điều kiện và sắp xếp (chặng 3)', cls: step >= 3 ? '' : WAIT, mark: step >= 3 ? '✓' : '○' }, { t: 'Nội dung thông báo trong luồng (chặng 4)', cls: step >= 4 ? '' : WAIT, mark: step >= 4 ? '✓' : '○' }, { t: 'Cột Quá hạn trên trang (chặng 5)', cls: step >= 5 ? '' : WAIT, mark: step >= 5 ? '✓' : '○' }],
      impact: 'đổi công thức thì cột tính lại ngay; dịch vụ, luồng, trang, tiện ích thấy kết quả mới mà không phải sửa gì.' },
    3: { title: 'Tự động lọc bằng dịch vụ', lead: 'Gói điều kiện “phiếu quá hạn” thành một dịch vụ dùng chung, đặt tên một lần, dùng nhiều nơi.',
      reuse: [{ from: 'chặng 2', t: 'Tình trạng (điều kiện), Số ngày quá hạn (sắp xếp, trả về)' }, { from: 'chặng 1', t: 'Bảng Yêu cầu sửa chữa qua kết nối nội bộ' }],
      creates: ['Dịch vụ Phiếu quá hạn · Tìm dòng'],
      usedBy: usedSvc,
      impact: 'sửa điều kiện thì màn này báo trước 4 nơi bị ảnh hưởng; khi lưu, luồng, trang, tiện ích và trợ lý dùng điều kiện mới ngay.' },
    4: { title: 'Luồng tự động', lead: 'Luồng không tự viết truy vấn: bước Tìm dòng trỏ tới dịch vụ ở chặng 3, các bước sau dùng kết quả qua công thức.',
      reuse: [{ from: 'chặng 3', t: 'Dịch vụ Phiếu quá hạn (bước Tìm dòng)' }, { from: 'chặng 2', t: 'Số ngày quá hạn trong nội dung thông báo' }, { from: 'chặng 1', t: 'Ghi Đã nhắc lúc vào bảng' }],
      creates: ['Luồng Nhắc phiếu quá hạn · đã xuất bản'],
      usedBy: [{ t: 'Nút Nhắc ngay trên trang (chặng 5)', cls: step >= 5 ? '' : WAIT, mark: step >= 5 ? '✓' : '○' }, { t: 'Lịch 08:00 các ngày làm việc', cls: '', mark: '✓' }],
      impact: 'bản đang sửa không ảnh hưởng bản đang chạy cho tới khi bấm Xuất bản. Mất quyền ghi bảng thì luồng dừng và báo người xuất bản.' },
    5: { title: 'Giao diện', lead: 'Trang và tiện ích lấy dữ liệu từ cùng dịch vụ; nút trên trang gọi luồng.',
      reuse: [{ from: 'chặng 3', t: 'Dịch vụ Phiếu quá hạn làm nguồn dữ liệu của trang và tiện ích' }, { from: 'chặng 4', t: 'Luồng Nhắc phiếu quá hạn trong sự kiện của nút' }, { from: 'chặng 2', t: 'Số ngày quá hạn hiện ở cột Quá hạn' }],
      creates: ['Trang Theo dõi sửa chữa', 'Tiện ích Phiếu quá hạn'],
      usedBy: [{ t: 'Menu Phòng Tổng hợp: trang bật “Hiện trong menu” (màn 2e)', cls: '', mark: '✓' }, { t: 'Tiện ích ghim cho cả phòng ở Bố cục đơn vị (màn 2c)', cls: '', mark: '✓' }],
      impact: 'trang chạy dịch vụ với quyền người xem: người phòng khác mở trang cũng không thấy dòng của Phòng Tổng hợp.' },
    6: { title: 'Chạy thật', lead: 'Bấm Nhắc ngay để xem lời gọi đi qua đủ các chặng, rồi thử sửa một ô dữ liệu để thấy cả chuỗi đổi theo.',
      reuse: [{ from: 'chặng 5', t: 'Nút Nhắc ngay' }, { from: 'chặng 4', t: 'Luồng' }, { from: 'chặng 3', t: 'Dịch vụ' }, { from: 'chặng 2', t: 'Công thức' }, { from: 'chặng 1', t: 'Bảng' }],
      creates: ['Lần chạy #31 trong lịch sử luồng', `${over} thông báo, ${urgentOver} email`],
      usedBy: [{ t: 'Lịch sử luồng (màn 3e) ghi từng bước', cls: '', mark: '✓' }, { t: 'Lịch sử dòng ghi Đã nhắc lúc (màn 3a)', cls: '', mark: '✓' }],
      impact: 'luồng tự động không thể gửi hay duyệt hồ sơ thay người; luồng chỉ ghi bảng nội bộ và gửi thông báo.' }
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

export default function Journey() {
  const { rail, s1, rows, s2, s3, over, overRows, s4, s5, urgentOver, remindedCount, s6, runNow, runDone, showNoti, notiCount, notiRows, runAt, runChip, runState, timeline, prev, step, next, panel, play, playLabel, reset, done0393, toggle0393 } = useJourney();
  return (
    <div className="bg-bg [font-family:'Be_Vietnam_Pro',ui-sans-serif,system-ui,sans-serif] text-fg pt-6.5 pb-10 px-8 flex flex-col gap-4">
      <header className="page-head m-0">
        <div>
          <p className="eyebrow">Tình huống xuyên suốt · Phòng Tổng hợp · 04/12/2026</p>
          <h1>Từ công thức tới luồng tự động và giao diện</h1>
          <p className="sub">
            Theo một phiếu sửa chữa quá hạn đi qua 6 chặng. Mỗi chặng dùng lại thứ chặng trước tạo ra, bằng tham chiếu chứ không chép. Bấm từng chặng ở thanh dưới, hoặc dùng nút Chặng tiếp.
          </p>
        </div>
      </header>
      <nav className="flex items-stretch gap-0 bg-white border border-line rounded-2xl p-3" aria-label="Các chặng">
        {(rail || []).map((r, i_r) => (
          <Fragment key={i_r}>
            {" "}
            {r.isNode ? (
              <button className={r.cls} type="button" onClick={r.pick} aria-current={r.cur}>
                <span className={"text-[11px] font-bold tracking-[.06em] uppercase " + (r.cur ? "text-primary" : "text-[#9aa1ad]")}>Chặng {r.n} · {r.k}</span>
                <span className="text-[13.5px] font-semibold text-strong leading-[1.3]">{r.t}</span>
                <span className="text-[11.5px] text-muted">{r.m}</span>
              </button>
            ) : null}
            {r.isArrow ? (
              <div className={JA}><span className={r.tCls}>{r.t}</span><i className={r.lineCls} /></div>
            ) : null}
          </Fragment>
        ))}
      </nav>
      <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
        <section className="flex flex-col gap-3">
          {s1 ? (
            <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
              <div className={MINI_H}>
                <span>Bảng dữ liệu › Hành chính ›</span>
                <b className={MINI_B}>Yêu cầu sửa chữa</b>
                <span className="chip chip-plain text-[11px]">Bảng nội bộ</span>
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
                  <div><b>{x.ma}</b></div>
                  <div>{x.nd}</div>
                  <div>{x.md}</div>
                  <div><span className="inline-block py-px px-2 rounded-full text-[11.5px] font-medium" style={{ background: `${x.bg}`, color: `${x.fg}` }}>{x.tt}</span></div>
                  <div>{x.han}</div>
                  <div>{x.pt}</div>
                  <div>{x.nhac}</div>
                </div>
              ))}
            </div>
          ) : null}
          {s2 ? (
            <>
              <div className="grid grid-cols-[1fr_1fr] gap-3">
                <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
                  <div className={MINI_H}><span>Thêm trường ›</span><b className={MINI_B}>Số ngày quá hạn</b><span className="chip chip-info text-[11px]">Công thức · số</span></div>
                  <div className="p-3.5">
                    <div className="mono font-mono border border-line-strong rounded-[10px] py-2 px-2.5 text-[12.5px] leading-[1.9] bg-white">if(field('Trạng thái') = 'Hoàn thành', 0,<br />  max(0, date_diff('dd', field('Hạn'), today())))</div>
                    <p className="small mt-2 mb-0 mx-0 text-[#0f6b4e]">✓ Hợp lệ · kết quả: số · phụ thuộc: Trạng thái, Hạn</p>
                  </div>
                </div>
                <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
                  <div className={MINI_H}><span>Thêm trường ›</span><b className={MINI_B}>Tình trạng</b><span className="chip chip-info text-[11px]">Công thức · văn bản</span></div>
                  <div className="p-3.5">
                    <div className="mono font-mono border border-line-strong rounded-[10px] py-2 px-2.5 text-[12.5px] leading-[1.9] bg-white">{"if(field('Số ngày quá hạn') > 0,"}<br />  'Quá hạn', 'Trong hạn')</div>
                    <p className="small mt-2 mb-0 mx-0 text-[#0f6b4e]">✓ Hợp lệ · kết quả: văn bản · phụ thuộc: Số ngày quá hạn</p>
                  </div>
                </div>
              </div>
              <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
                <div className={MINI_H}>
                  <span>Bảng dữ liệu › Hành chính ›</span>
                  <b className={MINI_B}>Yêu cầu sửa chữa</b>
                  <span className="grow" />
                  <span>Lưới · Tất cả phiếu</span>
                </div>
                <div className={JG_HEAD + " grid-cols-[90px_minmax(0,1fr)_120px_80px_130px_110px]"}>
                  <div>Mã</div>
                  <div>Nội dung</div>
                  <div>Trạng thái</div>
                  <div>Hạn</div>
                  <div className="text-primary">ƒ Số ngày quá hạn</div>
                  <div className="text-primary">ƒ Tình trạng</div>
                </div>
                {(rows || []).map((x, i_x) => (
                  <div key={i_x} className={JG_ROW + " grid-cols-[90px_minmax(0,1fr)_120px_80px_130px_110px]"}>
                    <div><b>{x.ma}</b></div>
                    <div>{x.nd}</div>
                    <div><span className="inline-block py-px px-2 rounded-full text-[11.5px] font-medium" style={{ background: `${x.bg}`, color: `${x.fg}` }}>{x.tt}</span></div>
                    <div>{x.han}</div>
                    <div className="bg-[#f2f5fc]">{x.late}</div>
                    <div className="bg-[#f2f5fc]"><span className={x.tinhCls}>{x.tinh}</span></div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {s3 ? (
            <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
              <div className={MINI_H}>
                <span>Dịch vụ dùng chung ›</span>
                <b className={MINI_B}>Phiếu quá hạn</b>
                <span className="chip chip-plain text-[11px]">Tìm dòng</span>
                <span className="grow" />
                <span>Kết nối: Nội bộ</span>
              </div>
              <div className="flex flex-col gap-2 p-3.5">
                <div className={FROW}><span className="text-muted">Bảng</span><span>Yêu cầu sửa chữa</span></div>
                <div className={FROW}>
                  <span className="text-muted">Điều kiện</span>
                  <span className="py-0.5 px-2.5 border border-line-strong rounded-[10px] text-[12.5px] leading-[1.9] bg-white"><span className={PILL_LINK}>Tình trạng</span> = 'Quá hạn'</span>
                </div>
                <div className={FROW}>
                  <span className="text-muted">Sắp xếp</span>
                  <span className="py-0.5 px-2.5 border border-line-strong rounded-[10px] text-[12.5px] leading-[1.9] bg-white"><span className={PILL_LINK}>Số ngày quá hạn</span> giảm dần, rồi <span className={PILL}>Mức độ</span></span>
                </div>
                <div className={FROW}>
                  <span className="text-muted">Trả về các trường</span>
                  <span className="flex gap-1 flex-wrap">
                    <span className={PILL}>Mã</span>
                    <span className={PILL}>Nội dung</span>
                    <span className={PILL}>Mức độ</span>
                    <span className={PILL_LINK}>Số ngày quá hạn</span>
                    <span className={PILL}>Phụ trách</span>
                    <span className={PILL}>Đã nhắc lúc</span>
                  </span>
                </div>
                <div className="row-between border-t border-t-line pt-2.5">
                  <b className="text-[13px]">Chạy thử: {over} dòng</b>
                  <span className="chip chip-ok">Thành công · 38 ms</span>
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
                    <div><b>{x.ma}</b></div>
                    <div>{x.nd}</div>
                    <div>{x.md}</div>
                    <div><span className={LATE}>{x.late} ngày</span></div>
                    <div>{x.pt}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {s4 ? (
            <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
              <div className={MINI_H}>
                <span>Tự động hóa ›</span>
                <b className={MINI_B}>Nhắc phiếu quá hạn</b>
                <span className="chip chip-ok text-[11px]">Đang chạy</span>
                <span className="grow" />
                <span>Chạy với quyền: Phạm Thu Hà (người xuất bản)</span>
              </div>
              <div className="flex flex-col items-center bg-[#fbfbfc] [background-image:radial-gradient(#dfe3ea_1.2px,transparent_1.2px)] [background-size:16px_16px] p-3.5">
                <div className="flex flex-col items-center gap-0.75">
                  <span className="text-[11px] text-muted">Bắt đầu khi</span>
                  <div className={WN_C + " border-[1.5px] border-line-strong"}><b className={WN_B}>Theo lịch</b><span className="small muted">08:00 thứ Hai đến thứ Sáu · hoặc khi được gọi từ trang</span></div>
                </div>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <div className="flex flex-col items-center gap-0.75">
                  <span className="text-[11px] text-muted">Sau đó</span>
                  <div className={WN_C + " border-2 border-primary shadow-[0_0_0_4px_rgb(23_70_162_/_.08)]"}>
                    <b className={WN_B}>Tìm dòng</b>
                    <span>Dịch vụ: <span className={PILL_LINK}>Phiếu quá hạn</span> <small className="muted">dùng chung</small></span>
                  </div>
                </div>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <div className="flex flex-col items-center gap-0.75">
                  <span className="text-[11px] text-muted">Với mỗi mục</span>
                  <div className={WN_C + " border-[1.5px] border-line-strong"}>
                    <b className={WN_B}>Gửi thông báo</b>
                    <span>Tới <span className={PILL}>Mục › Phụ trách</span></span>
                    <span className="py-0.5 px-2 border border-line-strong rounded-[10px] text-[12.5px] leading-[1.9] bg-white">
                      {"Phiếu "}
                      <span className={PILL}>Mã</span>
                      {" đã quá hạn "}
                      <span className={PILL_LINK}>Số ngày quá hạn</span>
                      {" ngày"}
                    </span>
                  </div>
                </div>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <div className="flex flex-col items-center gap-0.75">
                  <span className="text-[11px] text-muted">Nếu Mức độ là Khẩn</span>
                  <div className={WN_C + " border-[1.5px] border-line-strong"}><b className={WN_B}>Gửi email</b><span>Tới trưởng đơn vị của <span className={PILL}>Mục › Phụ trách</span></span></div>
                </div>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <div className="flex flex-col items-center gap-0.75">
                  <span className="text-[11px] text-muted">Sau vòng lặp</span>
                  <div className={WN_C + " border-[1.5px] border-line-strong"}><b className={WN_B}>Sửa dòng hàng loạt</b><span><span className={PILL}>Đã nhắc lúc</span> = now() cho các dòng tìm được</span></div>
                </div>
              </div>
            </div>
          ) : null}
          {s5 ? (
            <div className="grid grid-cols-[minmax(0,1fr)_260px] gap-3 items-start">
              <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
                <div className={MINI_H}>
                  <span>Trình dựng trang ›</span>
                  <b className={MINI_B}>Theo dõi sửa chữa</b>
                  <span className="chip chip-warn text-[11px]">Bản nháp</span>
                  <span className="grow" />
                  <span>Nguồn dữ liệu: <span className={PILL_LINK}>Phiếu quá hạn</span></span>
                </div>
                <div className="p-3.5">
                  <div className="bg-bg rounded-xl p-3.5 flex flex-col gap-2.5">
                    <h3 className="m-0">Theo dõi sửa chữa · Phòng Tổng hợp</h3>
                    <div className="grid grid-cols-[repeat(3,1fr)] gap-2">
                      <div className={KPI}><small className="text-muted">Phiếu quá hạn</small><b className={KPI_B}>{over}</b></div>
                      <div className={KPI}><small className="text-muted">Trong đó khẩn</small><b className={KPI_B}>{urgentOver}</b></div>
                      <div className={KPI}><small className="text-muted">Đã nhắc hôm nay</small><b className={KPI_B}>{remindedCount}</b></div>
                    </div>
                    <div className="bg-white border border-line rounded-xl overflow-hidden">
                      <div className={JG_HEAD + " grid-cols-[86px_minmax(0,1fr)_96px_96px_110px]"}>
                        <div>Mã</div>
                        <div>Nội dung</div>
                        <div>Mức độ</div>
                        <div>Quá hạn</div>
                        <div>Đã nhắc lúc</div>
                      </div>
                      {(overRows || []).map((x, i_x) => (
                        <div key={i_x} className={JG_ROW + " grid-cols-[86px_minmax(0,1fr)_96px_96px_110px]"}>
                          <div><b>{x.ma}</b></div>
                          <div>{x.nd}</div>
                          <div>{x.md}</div>
                          <div><span className={LATE}>{x.late} ngày</span></div>
                          <div>{x.nhac}</div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <span className="relative [outline:1.5px_solid_#1746a2] rounded-[10px] p-1 inline-block">
                        <span className="absolute -top-6 -left-px bg-primary text-white rounded-[6px_6px_6px_0] py-0.5 px-2 text-[11px] whitespace-nowrap">Nút · đang chọn</span>
                        <span className="btn primary pointer-events-none">Nhắc ngay</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="card p-3">
                  <b className="text-[13px] text-strong">Sự kiện: Khi bấm</b>
                  <ol className="mt-2 mb-0 mx-0 pl-4.5 text-[12.5px] leading-[1.7]">
                    <li>Chạy luồng <span className={PILL_LINK}>Nhắc phiếu quá hạn</span></li>
                    <li>Hiện thông báo “Đã gửi nhắc”</li>
                    <li>Làm mới nguồn dữ liệu <span className={PILL_LINK}>Phiếu quá hạn</span></li>
                  </ol>
                  <p className="small muted mt-2 mb-0 mx-0">Hiển thị: chỉ Trưởng phòng và người phụ trách.</p>
                </div>
                <div className="card p-3">
                  <small className="muted">Trang của tôi · tiện ích</small>
                  <div className="flex items-baseline gap-2 mt-1">
                    <b className="text-[26px] text-strong">{over}</b>
                    <span className="small">phiếu quá hạn của phòng</span>
                  </div>
                  <p className="small muted mt-1.5 mb-0 mx-0">Nguồn: <span className={PILL_LINK}>Phiếu quá hạn</span></p>
                </div>
              </div>
            </div>
          ) : null}
          {s6 ? (
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 items-start">
              <div className="flex flex-col gap-2.5">
                <div className="border border-line-strong rounded-[14px] bg-white overflow-hidden">
                  <div className={MINI_H}><span>Trang ›</span><b className={MINI_B}>Theo dõi sửa chữa</b><span className="chip chip-ok text-[11px]">Đã xuất bản</span></div>
                  <div className="flex flex-col gap-2.5 p-3.5">
                    <div className="row-between">
                      <b className="text-[13.5px] text-strong">Phiếu quá hạn · {over}</b>
                      <button className="btn primary" type="button" onClick={runNow}>Nhắc ngay</button>
                    </div>
                    {runDone ? (
                      <div className="banner ok">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12l5 5 9-11" />
                        </svg>
                        <span>Đã gửi nhắc</span>
                      </div>
                    ) : null}
                    <div className={JG_HEAD + " grid-cols-[88px_minmax(0,1fr)_84px_104px]"}><div>Mã</div><div>Nội dung</div><div>Quá hạn</div><div>Đã nhắc lúc</div></div>
                    {(overRows || []).map((x, i_x) => (
                      <div key={i_x} className={JG_ROW + " grid-cols-[88px_minmax(0,1fr)_84px_104px]"}>
                        <div><b>{x.ma}</b></div>
                        <div>{x.nd}</div>
                        <div><span className={LATE}>{x.late} ngày</span></div>
                        <div>{x.nhac}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {showNoti ? (
                  <div className="flex flex-col gap-1.5">
                    <small className="muted">Thông báo của Đỗ Văn Long · {notiCount} mới</small>
                    {(notiRows || []).map((nt, i_nt) => (
                      <div key={i_nt} className="border border-line-strong rounded-xl bg-white py-2.5 px-3 flex gap-2.5 shadow-[0_6px_18px_rgb(16_24_40_/_.08)]">
                        <span className="w-7.5 h-7.5 rounded-full bg-[#fdf1dc] text-[#8a5300] inline-flex items-center justify-center text-[12px] font-bold flex-none">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
                          </svg>
                        </span>
                        <div><b className="text-[13px] text-strong">{nt.msg}</b><br /><small className="muted">Từ luồng Nhắc phiếu quá hạn · {runAt}</small></div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="card py-3.5 px-4">
                <div className="row-between mb-2.5">
                  <b className="text-[13.5px] text-strong">Lần chạy #31 · khởi chạy từ trang Theo dõi sửa chữa</b>
                  <span className={runChip}>{runState}</span>
                </div>
                <ul className="flex flex-col gap-0 m-0 p-0 list-none">
                  {(timeline || []).map((t, i_t) => (
                    <li key={i_t} className={"grid grid-cols-[26px_minmax(0,1fr)] gap-2.5 pt-0 pb-3 px-0 relative before:content-[''] before:absolute before:left-3 before:top-6 before:bottom-0 before:w-0.5 before:bg-line-strong last:before:hidden" + (t.done ? "" : " opacity-35")}><span className={"w-6.5 h-6.5 rounded-full text-[12px] font-bold inline-flex items-center justify-center " + (t.done ? "bg-primary text-white" : "bg-[#e8edf8] text-primary")}>{t.n}</span><div><b className="text-[13px] text-strong">{t.t}</b><p className="mt-0.5 mb-0 mx-0 text-[12.5px] text-[#4b5563] leading-[1.5]">{t.d}</p></div></li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
          <div className="row-between">
            <button className="btn" type="button" onClick={prev}>← Chặng trước</button>
            {" "}
            <span className="small muted">Chặng {step} / 6</span>
            {" "}
            <button className="btn primary" type="button" onClick={next}>Chặng tiếp →</button>
          </div>
        </section>
        <aside className="card flex flex-col gap-3.5 py-4 px-4.5" aria-label="Liên kết ở chặng này">
          <div>
            <small className="muted">Chặng {step}</small>
            <h3 className="mt-0.5 mb-0 mx-0">{panel.title}</h3>
            <p className="small mt-1.5 mb-0 mx-0">{panel.lead}</p>
          </div>
          <div>
            <h4 className={SIDE_H4}>Dùng lại từ chặng trước</h4>
            <ul className={SIDE_UL}>
              {(panel.reuse || []).map((u, i_u) => (
                <li key={i_u} className={SIDE_LI}><span className="flex-none text-[11px] text-muted border border-line-strong rounded-full py-0 px-1.5 mt-px">{u.from}</span><span>{u.t}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className={SIDE_H4}>Tạo ra ở chặng này</h4>
            <ul className={SIDE_UL}>
              {(panel.creates || []).map((u, i_u) => (
                <li key={i_u} className={SIDE_LI}><span className={PILL}>{u}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className={SIDE_H4}>Nơi đang trỏ tới thứ vừa tạo</h4>
            <ul className={SIDE_UL}>
              {(panel.usedBy || []).map((u, i_u) => (
                <li key={i_u} className={`${SIDE_LI} ${u.cls}`}><span>{u.mark}</span><span>{u.t}</span></li>
              ))}
            </ul>
          </div>
          <div className="callout warn text-[12.5px]"><span><b>Nếu sửa ở đây:</b> {panel.impact}</span></div>
          {s6 ? (
            <div className="border-t border-t-line pt-3 flex flex-col gap-2.5">
              <h4 className={SIDE_H4}>Thử ở chặng này</h4>
              <div className="flex gap-2 items-center">
                <button className="btn sm primary" type="button" onClick={play}>{playLabel}</button>
                <button className="btn sm" type="button" onClick={reset}>Làm lại</button>
              </div>
              <label className="setting-row p-0">
                <span><b>Giả sử YC-0393 chuyển Hoàn thành</b><small>Không sửa cấu hình nào, chỉ sửa một ô dữ liệu</small></span>
                <input className="switch" type="checkbox" checked={done0393} onChange={toggle0393} />
              </label>
              {done0393 ? (
                <p className="small m-0">
                  Công thức trả 0 → Tình trạng “Trong hạn” → dịch vụ chỉ còn 2 dòng → trang, tiện ích và lần chạy 08:00 thứ Hai 07/12 đều thấy 2. Xem lại các chặng 2, 3, 5: số đã đổi theo.
                </p>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
