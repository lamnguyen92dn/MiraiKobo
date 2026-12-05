import { useMergeState } from "../shared/dc.js";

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
    scen: scen.map((x) => ({ label: x.label, on: x.id === cur, cls: 'btn sm' + (x.id === cur ? ' primary' : ''), pick: () => setState({ cur: x.id }) })),
    title: cur ? SCEN[cur].label : 'Đọc sơ đồ',
    steps: cur ? SCEN[cur].steps : ALL_STEPS
  };
}

export default function LinkMap() {
  const { scen, c, title, steps } = useLinkMap();
  return (
    <div className="bg-bg font-['Be_Vietnam_Pro',ui-sans-serif,system-ui,sans-serif] text-fg py-7 px-9 flex flex-col gap-4">
      <header className="page-head m-0">
        <div>
          <p className="eyebrow">Kiến trúc</p>
          <h1>Trang, luồng và nguồn dữ liệu nối với nhau qua Kết nối và Dịch vụ</h1>
          <p className="sub">
            Trang, luồng tự động và Trang của tôi không tự truy vấn. Mọi nơi dùng chỉ trỏ tới một Dịch vụ; dịch vụ đi qua chuỗi kiểm quyền và một Kết nối để tới nguồn.
          </p>
        </div>
      </header>
      <div className="flex gap-2 items-center flex-wrap">
        <span className="small muted">Xem một tình huống:</span>
        {" "}
        {(scen || []).map((s, i_s) => (
          <button key={i_s} className={s.cls} type="button" onClick={s.pick} aria-pressed={s.on}>{s.label}</button>
        ))}
      </div>
      <figure className="card m-0 py-4 px-4.5">
        <svg className="w-full h-auto text-fg [font-family:inherit]" viewBox="0 0 1440 690" role="img" aria-label="Trang, luồng, Trang của tôi, biểu mẫu và trợ lý đều trỏ tới Dịch vụ dùng chung; dịch vụ qua chuỗi kiểm quyền và Kết nối để tới nguồn dữ liệu">
          <defs>
            <marker id="lmArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
            </marker>
          </defs>
          <text x="30" y="40" fontSize="13" fontWeight="700" fill="#141820">Nguồn dữ liệu</text>
          <text x="340" y="40" fontSize="13" fontWeight="700" fill="#141820">Kết nối</text>
          <text x="660" y="40" fontSize="13" fontWeight="700" fill="#141820">Dịch vụ dùng chung</text>
          <text x="1050" y="40" fontSize="13" fontWeight="700" fill="#141820">Nơi dùng</text>
          <text x="660" y="58" fontSize="11.5" fill="#6b7280">mỗi loại khai một lần, dùng ở mọi nơi</text>
          <g>
            <rect x="584" y="60" width="44" height="530" rx="10" fill="#fdf1dc" stroke="#e8c88a" />
            <text x="606" y="325" fontSize="12.5" fontWeight="600" fill="#8a5300" textAnchor="middle" transform="rotate(-90 606 325)">Chuỗi kiểm quyền</text>
          </g>
          <rect x="650" y="66" width="290" height="524" rx="14" fill="#f7f8fa" stroke="#e3e6eb" />
          <text x="660" y="76" fontSize="10.5" fontWeight="700" fill="#9aa1ad" letterSpacing=".06em">ĐỌC</text>
          <text x="660" y="268" fontSize="10.5" fontWeight="700" fill="#9aa1ad" letterSpacing=".06em">GHI VÀ GỬI</text>
          <text x="660" y="420" fontSize="10.5" fontWeight="700" fill="#9aa1ad" letterSpacing=".06em">KÍCH HOẠT</text>
          <g className={c.e_page}>
            <path d="M1050 105 L934 105" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
            <text x="990.0" y="97" fontSize="11.5" fill="currentColor" textAnchor="middle">trỏ tới dịch vụ</text>
          </g>
          <g className={c.e_flow}><path d="M1050 185 L934 185" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.e_home}><path d="M1050 285 L934 285" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.e_form}><path d="M1050 375 L934 375" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.e_ai}><path d="M1050 465 L934 465" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.e_trig}>
            <path d="M934 444 L944 444 L944 564 L934 564" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M944 504 L1000 504 L1000 210 L1046 210" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
            <text x="1006" y="336" fontSize="11.5" fill="currentColor" textAnchor="start">khởi chạy luồng</text>
          </g>
          <g className={c.e_btn}>
            <path d="M1270 140 L1270 156" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
            <text x="1306" y="152" fontSize="11.5" fill="currentColor" textAnchor="start">nút khởi chạy luồng</text>
          </g>
          <g className={c.g_int}><path d="M660 133 L544 133" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.g_db}><path d="M660 238 L544 238" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.g_http}><path d="M660 308 L544 308" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.g_mail}><path d="M660 378 L544 378" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.l_int}><path d="M340 98 L274 98" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.l_core}><path d="M340 168 L274 168" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.l_db}>
            <path d="M340 238 L274 238" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" />
            <text x="305" y="230" fontSize="11.5" fill="currentColor" textAnchor="middle">chỉ đọc</text>
          </g>
          <g className={c.l_http}><path d="M340 308 L274 308" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.l_mail}><path d="M340 378 L274 378" fill="none" stroke="currentColor" strokeWidth="1.4" markerEnd="url(#lmArrow)" /></g>
          <g className={c.sig}>
            <path d="M540 186 L560 186 L560 444 L656 444" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#lmArrow)" />
          </g>
          <g className={c.e_hook}>
            <path d="M270 524 L656 524" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#lmArrow)" />
            <text x="300" y="516" fontSize="11.5" fill="currentColor" textAnchor="start">webhook vào, kiểm khóa bí mật</text>
          </g>
          <g className={c.s_find}>
            <rect x="660" y="84" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="104" fontSize="12.5" fill="#141820">Tìm dòng</text>
          </g>
          <g className={c.s_get}>
            <rect x="660" y="124" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="144" fontSize="12.5" fill="#141820">Đọc một dòng</text>
          </g>
          <g className={c.s_agg}>
            <rect x="660" y="164" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="184" fontSize="12.5" fill="#141820">Tổng hợp dòng</text>
          </g>
          <g className={c.s_api}>
            <rect x="660" y="204" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="224" fontSize="12.5" fill="#141820">Gọi API đã khai</text>
          </g>
          <g className={c.s_write}>
            <rect x="660" y="276" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="296" fontSize="12.5" fill="#141820">Tạo, sửa, xóa dòng nội bộ</text>
          </g>
          <g className={c.s_http}>
            <rect x="660" y="316" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="336" fontSize="12.5" fill="#141820">Gọi HTTP tới máy chủ đã khai</text>
          </g>
          <g className={c.s_send}>
            <rect x="660" y="356" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="376" fontSize="12.5" fill="#141820">Gửi thông báo, email, Teams</text>
          </g>
          <g className={c.t_row}>
            <rect x="660" y="428" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="448" fontSize="12.5" fill="#141820">Khi dòng được thêm, sửa, xóa</text>
          </g>
          <g className={c.t_sched}>
            <rect x="660" y="468" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="488" fontSize="12.5" fill="#141820">Theo lịch</text>
          </g>
          <g className={c.t_hook}>
            <rect x="660" y="508" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="528" fontSize="12.5" fill="#141820">Webhook vào</text>
          </g>
          <g className={c.t_form}>
            <rect x="660" y="548" width="270" height="32" rx="8" fill="#fff" stroke="#d5dbe6" />
            <text x="672" y="568" fontSize="12.5" fill="#141820">Khi biểu mẫu gửi, hồ sơ đổi trạng thái</text>
          </g>
          <g className={c.src_int}>
            <rect x="30" y="70" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="93" fontSize="13" fontWeight="600" fill="#141820">Bảng nội bộ</text>
            <text x="42" y="110" fontSize="11.5" fill="#6b7280">kobo_data, ghi được</text>
          </g>
          <g className={c.src_core}>
            <rect x="30" y="140" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="163" fontSize="13" fontWeight="600" fill="#141820">Thủ tục lõi</text>
            <text x="42" y="180" fontSize="11.5" fill="#6b7280">hồ sơ, nghỉ phép, phòng họp</text>
          </g>
          <g className={c.src_ext}>
            <rect x="30" y="210" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="233" fontSize="13" fontWeight="600" fill="#141820">CSDL ngoài</text>
            <text x="42" y="250" fontSize="11.5" fill="#6b7280">đồng bộ hoặc đọc trực tiếp, chỉ đọc</text>
          </g>
          <g className={c.src_api}>
            <rect x="30" y="280" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="303" fontSize="13" fontWeight="600" fill="#141820">Máy chủ HTTP đã khai</text>
            <text x="42" y="320" fontSize="11.5" fill="#6b7280">đọc API, nhận lời gọi gửi ra</text>
          </g>
          <g className={c.src_mail}>
            <rect x="30" y="350" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="373" fontSize="13" fontWeight="600" fill="#141820">Máy chủ thư, Teams</text>
            <text x="42" y="390" fontSize="11.5" fill="#6b7280">kênh gửi</text>
          </g>
          <g className={c.src_in}>
            <rect x="30" y="496" width="240" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="42" y="519" fontSize="13" fontWeight="600" fill="#141820">Hệ thống ngoài gọi vào</text>
            <text x="42" y="536" fontSize="11.5" fill="#6b7280">gọi địa chỉ webhook của luồng</text>
          </g>
          <g className={c.c_int}>
            <rect x="340" y="70" width="200" height="126" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="352" y="131" fontSize="13" fontWeight="600" fill="#141820">Kết nối nội bộ</text>
          </g>
          <g className={c.c_db}>
            <rect x="340" y="210" width="200" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="352" y="233" fontSize="13" fontWeight="600" fill="#141820">Kết nối CSDL</text>
            <text x="352" y="250" fontSize="11.5" fill="#6b7280">mật khẩu mã hóa</text>
          </g>
          <g className={c.c_http}>
            <rect x="340" y="280" width="200" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="352" y="303" fontSize="13" fontWeight="600" fill="#141820">Kết nối HTTP</text>
            <text x="352" y="320" fontSize="11.5" fill="#6b7280">mã máy chủ, khóa bí mật</text>
          </g>
          <g className={c.c_mail}>
            <rect x="340" y="350" width="200" height="56" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="352" y="376" fontSize="13" fontWeight="600" fill="#141820">Kết nối thư, Teams</text>
          </g>
          <g className={c.u_page}>
            <rect x="1050" y="70" width="250" height="70" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="1062" y="100" fontSize="13" fontWeight="600" fill="#141820">Trang</text>
            <text x="1062" y="117" fontSize="11.5" fill="#6b7280">nguồn dữ liệu, sự kiện → hành động · 2a</text>
          </g>
          <g className={c.u_flow}>
            <rect x="1050" y="160" width="250" height="70" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="1062" y="190" fontSize="13" fontWeight="600" fill="#141820">Luồng tự động</text>
            <text x="1062" y="207" fontSize="11.5" fill="#6b7280">bước kích hoạt, bước hành động · 3e</text>
          </g>
          <g className={c.u_home}>
            <rect x="1050" y="250" width="250" height="70" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="1062" y="280" fontSize="13" fontWeight="600" fill="#141820">Trang của tôi</text>
            <text x="1062" y="297" fontSize="11.5" fill="#6b7280">nguồn dữ liệu của tiện ích · 2c</text>
          </g>
          <g className={c.u_form}>
            <rect x="1050" y="340" width="250" height="70" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="1062" y="370" fontSize="13" fontWeight="600" fill="#141820">Biểu mẫu</text>
            <text x="1062" y="387" fontSize="11.5" fill="#6b7280">đích “dòng” · 3d</text>
          </g>
          <g className={c.u_ai}>
            <rect x="1050" y="430" width="250" height="70" rx="10" fill="#fff" stroke="#d5dbe6" />
            <text x="1062" y="460" fontSize="13" fontWeight="600" fill="#141820">Trợ lý</text>
            <text x="1062" y="477" fontSize="11.5" fill="#6b7280">công cụ đọc, ghi nháp</text>
          </g>
          <g className={c.formula}>
            <rect x="650" y="620" width="650" height="52" rx="12" fill="#eef2fb" stroke="#c9d3ea" />
            <text x="666" y="642" fontSize="12.5" fontWeight="600" fill="#1746a2">Công thức chạy lúc dùng</text>
            <text x="666" y="660" fontSize="11.5" fill="#2b2f36">
              nối dữ liệu giữa các phần: tham số trang, người dùng hiện tại, dữ liệu biểu mẫu, kết quả bước trước
            </text>
          </g>
          <text x="30" y="436" fontSize="11.5" fill="#6b7280">Kết nối nguồn ngoài chỉ đọc.</text>
          <text x="30" y="453" fontSize="11.5" fill="#6b7280">Ghi dữ liệu chỉ vào bảng nội bộ.</text>
          <text x="30" y="470" fontSize="11.5" fill="#6b7280">Gọi ra chỉ tới máy chủ đã khai.</text>
          <text x="340" y="436" fontSize="11.5" fill="#6b7280">Một kết nối dùng cho</text>
          <text x="340" y="453" fontSize="11.5" fill="#6b7280">nhiều dịch vụ.</text>
          <g className={c.sig}>
            <text x="555" y="315" fontSize="11.5" fill="currentColor" textAnchor="middle" transform="rotate(-90 555 315)">tín hiệu khi dòng đổi</text>
          </g>
        </svg>
        <figcaption className="small muted mt-1.5">
          Mũi tên liền: lời gọi. Mũi tên đứt: tín hiệu vào, từ bảng nội bộ hoặc từ hệ thống ngoài gọi webhook. Khối vàng: mọi lời gọi tới nguồn đều qua chuỗi kiểm quyền, với quyền của người xem (trang), người xuất bản (luồng) hoặc người hỏi (trợ lý).
        </figcaption>
      </figure>
      <section className="card py-4 px-5">
        <h3 className="mt-0 mb-2 mx-0">{title}</h3>
        <ol className="m-0 pl-5.5 flex flex-col gap-1.5 text-[14px] leading-[1.5]">
          {(steps || []).map((st, i_st) => (
            <li key={i_st}>{st}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
