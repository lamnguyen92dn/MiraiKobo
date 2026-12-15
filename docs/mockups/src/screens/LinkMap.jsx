import { useMergeState } from "../shared/dc.js";
import { PageHeader, HelpTip } from "../shared/ui.jsx";

const KEYS = ["src_int", "src_core", "src_ext", "src_api", "src_mail", "src_in", "c_int", "c_db", "c_http", "c_mail", "u_page", "u_flow", "u_home", "u_form", "u_ai", "s_find", "s_get", "s_agg", "s_api", "s_write", "s_http", "s_send", "t_row", "t_sched", "t_hook", "t_form", "e_page", "e_flow", "e_home", "e_form", "e_ai", "e_trig", "e_btn", "g_int", "g_db", "g_http", "g_mail", "l_int", "l_core", "l_db", "l_http", "l_mail", "sig", "e_hook", "formula"];
const SCEN = {"book": {"label": "Đặt phòng từ trang", "keys": ["u_page", "e_page", "s_write", "g_int", "c_int", "l_int", "src_int", "sig", "t_row", "e_trig", "u_flow", "e_flow", "s_send", "g_mail", "c_mail", "l_mail", "src_mail", "s_find", "formula"], "steps": ["Người dùng bấm “Đặt phòng” trên trang 2a. Sự kiện “Khi gửi biểu mẫu” chạy hành động Tạo dòng, tức là gọi dịch vụ ghi.", "Chuỗi kiểm quyền xác nhận chính người đang xem được ghi vào bảng Lịch đặt phòng.", "Dòng mới vào bảng nội bộ qua kết nối nội bộ.", "Bảng phát tín hiệu “dòng được thêm”. Dịch vụ kích hoạt khởi chạy luồng báo người phụ trách phòng.", "Luồng gọi dịch vụ Gửi thông báo. Dữ liệu dòng mới đi vào bước gửi qua công thức.", "Trang chạy tiếp hành động Làm mới nguồn dữ liệu: dịch vụ Tìm dòng trả về lịch đặt có dòng vừa thêm."]}, "remind": {"label": "Nhắc phiếu quá hạn", "keys": ["t_sched", "e_trig", "u_flow", "e_flow", "s_find", "s_write", "s_send", "g_int", "c_int", "l_int", "src_int", "g_mail", "c_mail", "l_mail", "src_mail", "formula"], "steps": ["Dịch vụ kích hoạt Theo lịch, 08:00 thứ Hai đến thứ Sáu, khởi chạy luồng “Nhắc phiếu quá hạn” ở màn 3e.", "Bước Tìm dòng trỏ tới dịch vụ “Phiếu quá hạn”. Luồng chạy với quyền của người xuất bản luồng, kiểm lại mỗi lần chạy.", "Với mỗi phiếu tìm được, luồng gửi một thông báo tới người phụ trách; phiếu khẩn thêm một email. Dữ liệu giữa các bước đi qua công thức (kết quả bước trước).", "Email đi qua kết nối thư đã khai.", "Bước Sửa dòng hàng loạt ghi “Đã nhắc lúc” vào bảng nội bộ."]}, "home": {"label": "Tiện ích trên Trang của tôi", "keys": ["u_home", "e_home", "s_find", "s_api", "g_int", "c_int", "l_int", "src_int", "g_http", "c_http", "l_http", "src_api"], "steps": ["Tiện ích “Phiếu quá hạn” trỏ tới dịch vụ Tìm dòng “Phiếu quá hạn”, cùng dịch vụ với trang “Theo dõi sửa chữa” và luồng “Nhắc phiếu quá hạn”. Dịch vụ chạy với quyền của người đang xem.", "Tiện ích “Lịch tuần này” trỏ tới dịch vụ “Lịch công tác tuần” (Gọi API đã khai) và tự truyền tham số from, to theo bộ lọc ngày của Trang của tôi. Trang và luồng dùng cùng dịch vụ, mỗi nơi truyền tham số của mình; màn 1b liệt kê đủ ở mục “Dùng ở”.", "Sửa dịch vụ thì mọi nơi dùng thấy kết quả mới ngay. Chỉ những trường tiện ích thực sự hiển thị được trả về trình duyệt."]}, "stock": {"label": "Trao đổi với kho vật tư", "keys": ["src_int", "c_int", "sig", "t_row", "e_trig", "u_flow", "e_flow", "s_http", "g_http", "c_http", "l_http", "src_api", "src_in", "e_hook", "t_hook", "s_write", "g_int", "l_int", "formula"], "steps": ["Phiếu sửa chữa chuyển sang “Chờ vật tư”. Bảng phát tín hiệu “dòng được sửa”, dịch vụ kích hoạt khởi chạy luồng đề nghị vật tư.", "Luồng gọi dịch vụ Gọi HTTP: gửi phiếu tới máy chủ đã khai của kho vật tư qua kết nối HTTP có khóa bí mật. Luồng gọi tới máy chủ chưa khai bị từ chối ngay lúc lưu.", "Khi xuất vật tư, kho gọi địa chỉ webhook của luồng nhận vật tư. Dịch vụ kích hoạt Webhook vào kiểm khóa bí mật rồi khởi chạy luồng.", "Luồng sửa dòng trong bảng nội bộ: Trạng thái về “Đang xử lý”, ghi “Đã nhận vật tư lúc”. Không có lệnh ghi nào vào CSDL của kho."]}, "ai": {"label": "Trợ lý trả lời", "keys": ["u_ai", "e_ai", "s_find", "s_agg", "g_int", "c_int", "l_int", "src_int", "src_core", "l_core"], "steps": ["Trợ lý chọn công cụ theo câu hỏi. Mỗi công cụ đọc là một dịch vụ đọc sinh theo bộ dữ liệu.", "Công cụ chạy với quyền của người hỏi, qua cùng chuỗi kiểm quyền.", "Muốn ghi thì trợ lý chỉ tạo nháp. Người dùng xem rồi tự bấm lưu, gửi hoặc bật."]}};
const ALL_STEPS = [
  "Nơi dùng (trang, luồng, Trang của tôi, biểu mẫu, trợ lý) chỉ giữ khóa trỏ tới một dịch vụ, không tự viết truy vấn.",
  "Dịch vụ là một thao tác đã cấu hình: đọc, ghi và gửi, hoặc kích hoạt. Một dịch vụ dùng được ở nhiều nơi; sửa dịch vụ thì mọi nơi dùng thấy ngay.",
  "Mọi lời gọi đi qua chuỗi kiểm quyền rồi qua một Kết nối (thông tin đăng nhập, máy chủ đã khai) để tới nguồn. Ghi dữ liệu chỉ vào bảng nội bộ; Gọi HTTP chỉ tới máy chủ đã khai.",
  "Bảng nội bộ phát tín hiệu khi dòng đổi, hệ thống ngoài gọi webhook vào; dịch vụ kích hoạt nhận tín hiệu và khởi chạy luồng. Nút trên trang cũng khởi chạy được luồng.",
  "Dữ liệu chảy giữa các phần qua công thức chạy lúc dùng. Chọn một tình huống ở trên để xem đường đi."
];

// Khối được chọn tô xanh, khối khác làm mờ.
const HL = "[&_rect]:stroke-primary [&_rect]:stroke-2 [&_path]:text-primary [&_path]:stroke-[2.2] [&_text]:fill-primary";

function useLinkMap() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const cur = s.cur || null;
  const on = cur ? new Set(SCEN[cur].keys) : null;
  const c = {};
  KEYS.forEach((k) => { c[k] = on ? (on.has(k) ? HL : 'opacity-16') : ''; });
  const scen = [{ id: null, label: 'Cả sơ đồ' }].concat(Object.keys(SCEN).map((id) => ({ id, label: SCEN[id].label })));
  return {
    c,
    scen: scen.map((x) => ({ label: x.label, on: x.id === cur, cls: x.id === cur ? 'on' : '', pick: () => setState({ cur: x.id }) })),
    title: cur ? SCEN[cur].label : 'Đọc sơ đồ',
    steps: cur ? SCEN[cur].steps : ALL_STEPS
  };
}

export default function LinkMap() {
  const { scen, c, title, steps } = useLinkMap();
  return (
    <div className="min-h-screen bg-bg font-sans text-fg">
      <main className="page mx-auto max-w-400">
        <PageHeader
          crumbs={["Kiến trúc"]}
          title="Kết nối và dịch vụ dùng chung"
          help={
            <>
              <h3>Sơ đồ này nói gì</h3>
              <p>Trang, luồng tự động và Trang của tôi không tự truy vấn. Mọi nơi dùng chỉ trỏ tới một Dịch vụ; dịch vụ đi qua chuỗi kiểm quyền và một Kết nối để tới nguồn.</p>
              <h3>Chạy với quyền của ai</h3>
              <p>Mọi lời gọi tới nguồn đều qua chuỗi kiểm quyền, với quyền của người xem (trang), người xuất bản (luồng) hoặc người hỏi (trợ lý).</p>
              <h3>Cách đọc</h3>
              <p>Chọn một tình huống ở hàng thẻ để làm sáng các khối và mũi tên của tình huống đó, kèm các bước bên dưới sơ đồ.</p>
            </>
          }
          tabs={
            <div className="tabs" role="tablist" aria-label="Tình huống">
              {(scen || []).map((s, i_s) => (
                <button key={i_s} className={s.cls} type="button" role="tab" aria-selected={s.on} onClick={s.pick}>{s.label}</button>
              ))}
            </div>
          }
        />
        <figure className="card m-0 p-0 overflow-hidden">
          <figcaption className="flex items-center gap-5 flex-wrap px-4 py-2.5 border-b border-line text-xs text-subtle">
            <span className="inline-flex items-center gap-2"><svg width="28" height="8" aria-hidden="true"><path d="M0 4h26" stroke="currentColor" strokeWidth="1.4" /></svg>Lời gọi</span>
            <span className="inline-flex items-center gap-2"><svg width="28" height="8" aria-hidden="true"><path d="M0 4h26" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" /></svg>Tín hiệu vào, từ bảng nội bộ hoặc webhook</span>
            <span className="inline-flex items-center gap-2"><span className="w-3 h-3 rounded-sm bg-sunken border border-line-strong" aria-hidden="true" />Chuỗi kiểm quyền
              <HelpTip>Mọi lời gọi tới nguồn đều qua chuỗi kiểm quyền, với quyền của người xem (trang), người xuất bản (luồng) hoặc người hỏi (trợ lý).</HelpTip>
            </span>
          </figcaption>
          <div className="p-4">
            <svg className="w-full h-auto text-fg [font-family:inherit]" viewBox="0 0 1440 690" role="img" aria-label="Trang, luồng, Trang của tôi, biểu mẫu và trợ lý đều trỏ tới Dịch vụ dùng chung; dịch vụ qua chuỗi kiểm quyền và Kết nối để tới nguồn dữ liệu">
              <defs>
                <marker id="lmArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
                </marker>
              </defs>
              <text x="30" y="40" fontSize="14" fontWeight="600" className="fill-strong">Nguồn dữ liệu</text>
              <text x="340" y="40" fontSize="14" fontWeight="600" className="fill-strong">Kết nối</text>
              <text x="660" y="40" fontSize="14" fontWeight="600" className="fill-strong">Dịch vụ dùng chung</text>
              <text x="1050" y="40" fontSize="14" fontWeight="600" className="fill-strong">Nơi dùng</text>
              <text x="660" y="58" fontSize="12" className="fill-muted">mỗi loại khai một lần, dùng ở mọi nơi</text>
              <g>
                <rect x="584" y="60" width="44" height="530" rx="10" className="fill-sunken stroke-line-strong" />
                <text x="606" y="325" fontSize="13" fontWeight="600" className="fill-subtle" textAnchor="middle" transform="rotate(-90 606 325)">Chuỗi kiểm quyền</text>
              </g>
              <rect x="650" y="66" width="290" height="524" rx="14" className="fill-subtle-bg stroke-line" />
              <text x="660" y="79" fontSize="11" fontWeight="600" className="fill-muted">Đọc</text>
              <text x="660" y="270" fontSize="11" fontWeight="600" className="fill-muted">Ghi và gửi</text>
              <text x="660" y="422" fontSize="11" fontWeight="600" className="fill-muted">Kích hoạt</text>
              <g className={c.e_page}>
                <path d="M1050 105 L934 105" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
                <text x="990.0" y="97" fontSize="12" fill="currentColor" textAnchor="middle">trỏ tới dịch vụ</text>
              </g>
              <g className={c.e_flow}><path d="M1050 185 L934 185" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.e_home}><path d="M1050 285 L934 285" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.e_form}><path d="M1050 375 L934 375" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.e_ai}><path d="M1050 465 L934 465" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.e_trig}>
                <path d="M934 444 L944 444 L944 564 L934 564" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <path d="M944 504 L1000 504 L1000 210 L1046 210" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
                <text x="1006" y="336" fontSize="12" fill="currentColor" textAnchor="start">khởi chạy luồng</text>
              </g>
              <g className={c.e_btn}>
                <path d="M1270 140 L1270 156" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
                <text x="1306" y="152" fontSize="12" fill="currentColor" textAnchor="start">nút khởi chạy luồng</text>
              </g>
              <g className={c.g_int}><path d="M660 133 L544 133" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.g_db}><path d="M660 238 L544 238" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.g_http}><path d="M660 308 L544 308" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.g_mail}><path d="M660 378 L544 378" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.l_int}><path d="M340 98 L274 98" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.l_core}><path d="M340 168 L274 168" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.l_db}>
                <path d="M340 238 L274 238" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
                <text x="305" y="230" fontSize="12" fill="currentColor" textAnchor="middle">chỉ đọc</text>
              </g>
              <g className={c.l_http}><path d="M340 308 L274 308" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.l_mail}><path d="M340 378 L274 378" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
              <g className={c.sig}>
                <path d="M540 186 L560 186 L560 444 L656 444" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#lmArrow)" />
              </g>
              <g className={c.e_hook}>
                <path d="M270 524 L656 524" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#lmArrow)" />
                <text x="300" y="516" fontSize="12" fill="currentColor" textAnchor="start">webhook vào, kiểm khóa bí mật</text>
              </g>
              <g className={c.s_find}>
                <rect x="660" y="84" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="104" fontSize="13" className="fill-strong">Tìm dòng</text>
              </g>
              <g className={c.s_get}>
                <rect x="660" y="124" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="144" fontSize="13" className="fill-strong">Đọc một dòng</text>
              </g>
              <g className={c.s_agg}>
                <rect x="660" y="164" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="184" fontSize="13" className="fill-strong">Tổng hợp dòng</text>
              </g>
              <g className={c.s_api}>
                <rect x="660" y="204" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="224" fontSize="13" className="fill-strong">Gọi API đã khai</text>
              </g>
              <g className={c.s_write}>
                <rect x="660" y="276" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="296" fontSize="13" className="fill-strong">Tạo, sửa, xóa dòng nội bộ</text>
              </g>
              <g className={c.s_http}>
                <rect x="660" y="316" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="336" fontSize="13" className="fill-strong">Gọi HTTP tới máy chủ đã khai</text>
              </g>
              <g className={c.s_send}>
                <rect x="660" y="356" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="376" fontSize="13" className="fill-strong">Gửi thông báo, email, Teams</text>
              </g>
              <g className={c.t_row}>
                <rect x="660" y="428" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="448" fontSize="13" className="fill-strong">Khi dòng được thêm, sửa, xóa</text>
              </g>
              <g className={c.t_sched}>
                <rect x="660" y="468" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="488" fontSize="13" className="fill-strong">Theo lịch</text>
              </g>
              <g className={c.t_hook}>
                <rect x="660" y="508" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="528" fontSize="13" className="fill-strong">Webhook vào</text>
              </g>
              <g className={c.t_form}>
                <rect x="660" y="548" width="270" height="32" rx="8" className="fill-surface stroke-line-strong" />
                <text x="672" y="568" fontSize="13" className="fill-strong">Khi biểu mẫu gửi, hồ sơ đổi trạng thái</text>
              </g>
              <g className={c.src_int}>
                <rect x="30" y="70" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="93" fontSize="13" fontWeight="600" className="fill-strong">Bảng nội bộ</text>
                <text x="42" y="110" fontSize="12" className="fill-muted">kobo_data, ghi được</text>
              </g>
              <g className={c.src_core}>
                <rect x="30" y="140" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="163" fontSize="13" fontWeight="600" className="fill-strong">Thủ tục lõi</text>
                <text x="42" y="180" fontSize="12" className="fill-muted">hồ sơ, nghỉ phép, phòng họp</text>
              </g>
              <g className={c.src_ext}>
                <rect x="30" y="210" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="233" fontSize="13" fontWeight="600" className="fill-strong">CSDL ngoài</text>
                <text x="42" y="250" fontSize="12" className="fill-muted">đồng bộ hoặc đọc trực tiếp, chỉ đọc</text>
              </g>
              <g className={c.src_api}>
                <rect x="30" y="280" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="303" fontSize="13" fontWeight="600" className="fill-strong">Máy chủ HTTP đã khai</text>
                <text x="42" y="320" fontSize="12" className="fill-muted">đọc API, nhận lời gọi gửi ra</text>
              </g>
              <g className={c.src_mail}>
                <rect x="30" y="350" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="373" fontSize="13" fontWeight="600" className="fill-strong">Máy chủ thư, Teams</text>
                <text x="42" y="390" fontSize="12" className="fill-muted">kênh gửi</text>
              </g>
              <g className={c.src_in}>
                <rect x="30" y="496" width="240" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="42" y="519" fontSize="13" fontWeight="600" className="fill-strong">Hệ thống ngoài gọi vào</text>
                <text x="42" y="536" fontSize="12" className="fill-muted">gọi địa chỉ webhook của luồng</text>
              </g>
              <g className={c.c_int}>
                <rect x="340" y="70" width="200" height="126" rx="10" className="fill-surface stroke-line-strong" />
                <text x="352" y="131" fontSize="13" fontWeight="600" className="fill-strong">Kết nối nội bộ</text>
              </g>
              <g className={c.c_db}>
                <rect x="340" y="210" width="200" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="352" y="233" fontSize="13" fontWeight="600" className="fill-strong">Kết nối CSDL</text>
                <text x="352" y="250" fontSize="12" className="fill-muted">mật khẩu mã hóa</text>
              </g>
              <g className={c.c_http}>
                <rect x="340" y="280" width="200" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="352" y="303" fontSize="13" fontWeight="600" className="fill-strong">Kết nối HTTP</text>
                <text x="352" y="320" fontSize="12" className="fill-muted">mã máy chủ, khóa bí mật</text>
              </g>
              <g className={c.c_mail}>
                <rect x="340" y="350" width="200" height="56" rx="10" className="fill-surface stroke-line-strong" />
                <text x="352" y="376" fontSize="13" fontWeight="600" className="fill-strong">Kết nối thư, Teams</text>
              </g>
              <g className={c.u_page}>
                <rect x="1050" y="70" width="250" height="70" rx="10" className="fill-surface stroke-line-strong" />
                <text x="1062" y="100" fontSize="13" fontWeight="600" className="fill-strong">Trang</text>
                <text x="1062" y="117" fontSize="12" className="fill-muted">nguồn dữ liệu, sự kiện → hành động · 2a</text>
              </g>
              <g className={c.u_flow}>
                <rect x="1050" y="160" width="250" height="70" rx="10" className="fill-surface stroke-line-strong" />
                <text x="1062" y="190" fontSize="13" fontWeight="600" className="fill-strong">Luồng tự động</text>
                <text x="1062" y="207" fontSize="12" className="fill-muted">bước kích hoạt, bước hành động · 3e</text>
              </g>
              <g className={c.u_home}>
                <rect x="1050" y="250" width="250" height="70" rx="10" className="fill-surface stroke-line-strong" />
                <text x="1062" y="280" fontSize="13" fontWeight="600" className="fill-strong">Trang của tôi</text>
                <text x="1062" y="297" fontSize="12" className="fill-muted">nguồn dữ liệu của tiện ích · 2c</text>
              </g>
              <g className={c.u_form}>
                <rect x="1050" y="340" width="250" height="70" rx="10" className="fill-surface stroke-line-strong" />
                <text x="1062" y="370" fontSize="13" fontWeight="600" className="fill-strong">Biểu mẫu</text>
                <text x="1062" y="387" fontSize="12" className="fill-muted">đích “dòng” · 3d</text>
              </g>
              <g className={c.u_ai}>
                <rect x="1050" y="430" width="250" height="70" rx="10" className="fill-surface stroke-line-strong" />
                <text x="1062" y="460" fontSize="13" fontWeight="600" className="fill-strong">Trợ lý</text>
                <text x="1062" y="477" fontSize="12" className="fill-muted">công cụ đọc, ghi nháp</text>
              </g>
              <g className={c.formula}>
                <rect x="650" y="620" width="650" height="52" rx="12" className="fill-primary-50 stroke-primary-200" />
                <text x="666" y="642" fontSize="13" fontWeight="600" className="fill-primary">Công thức chạy lúc dùng</text>
                <text x="666" y="660" fontSize="12" className="fill-fg">
                  nối dữ liệu giữa các phần: tham số trang, người dùng hiện tại, dữ liệu biểu mẫu, kết quả bước trước
                </text>
              </g>
              <text x="30" y="436" fontSize="12" className="fill-muted">Kết nối nguồn ngoài chỉ đọc.</text>
              <text x="30" y="453" fontSize="12" className="fill-muted">Ghi dữ liệu chỉ vào bảng nội bộ.</text>
              <text x="30" y="470" fontSize="12" className="fill-muted">Gọi ra chỉ tới máy chủ đã khai.</text>
              <text x="340" y="436" fontSize="12" className="fill-muted">Một kết nối dùng cho</text>
              <text x="340" y="453" fontSize="12" className="fill-muted">nhiều dịch vụ.</text>
              <g className={c.sig}>
              </g>
              <text x="555" y="315" fontSize="12" fill="currentColor" className="stroke-surface [paint-order:stroke]" strokeWidth="5" strokeLinejoin="round" textAnchor="middle" transform="rotate(-90 555 315)">tín hiệu khi dòng đổi</text>
            </svg>
          </div>
        </figure>
        <section className="card p-4" aria-labelledby="mk-steps">
          <h2 id="mk-steps" className="m-0 mb-2 text-sm">{title}</h2>
          <ol className="m-0 pl-5 flex flex-col gap-1.5 text-base leading-6 marker:text-muted">
            {(steps || []).map((st, i_st) => (
              <li key={i_st} className="pl-1">{st}</li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
