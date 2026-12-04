import { useState } from "react";
import { post, setCsrf, get } from "../api";
import { useApp } from "../AppContext";
import Icon from "../components/Icon";

const DEMO = [
  { u: "nv.an", role: "Nhân viên", tone: "blue" }, { u: "ld.hoa", role: "Phê duyệt", tone: "amber" },
  { u: "cg.lan", role: "Chuyên gia", tone: "teal" }, { u: "nghiencuu", role: "Nghiên cứu", tone: "violet" },
];
const MORE = ["nv.binh", "nv.cuong", "nv.dung", "nv.em", "ld.khanh", "giamdoc", "ht.owner", "cv.attt", "sim.provision"];

export default function Login() {
  const { setUser } = useApp();
  const [u, setU] = useState("nv.an");
  const [p, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await post("/api/auth/login", { username: u, password: p });
      setCsrf(r.csrf_token);
      setUser((await get("/api/me")).user);
    } catch (x: any) { setErr(x.status === 401 ? "Sai tài khoản hoặc mật khẩu." : x.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="login">
      <section className="login-hero">
        <div className="brand-lg"><b>TTHC Agent</b><span>CPCIT</span></div>
        <h1>Trợ lý thủ tục hành chính nội bộ</h1>
        <p className="lead">Tra cứu quy định. Lập hồ sơ. Theo dõi xử lý.</p>
        <ul className="hero-list">
          <li><span><Icon name="file" size={22} /></span><div><b>Tra cứu có căn cứ</b><small>Hỏi đáp quy định, thành phần hồ sơ, quy trình xử lý nội bộ.</small></div></li>
          <li><span><Icon name="calendar" size={22} /></span><div><b>Hỗ trợ lập hồ sơ</b><small>Trợ lý kiểm tra điều kiện, mở và điền sẵn bản nháp để bạn xem lại.</small></div></li>
          <li><span><Icon name="checkCircle" size={22} /></span><div><b>Theo dõi trạng thái</b><small>Bạn tự bấm gửi; người có thẩm quyền phê duyệt.</small></div></li>
        </ul>
      </section>
      <section className="login-side">
        <form className="login-card" onSubmit={go} noValidate>
          <h2>Đăng nhập</h2>
          <p className="muted">Đăng nhập bằng tài khoản được cấp</p>
          <label htmlFor="l-user">Tài khoản</label>
          <input id="l-user" className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" />
          <label htmlFor="l-pass">Mật khẩu</label>
          <div className="pw">
            <input id="l-pass" className={`input ${err ? "invalid" : ""}`} type={show ? "text" : "password"} value={p} onChange={(e) => setP(e.target.value)}
              autoComplete="current-password" aria-invalid={!!err} aria-describedby={err ? "l-err" : undefined} />
            <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}><Icon name={show ? "eyeOff" : "eye"} /></button>
          </div>
          {err && <div id="l-err" className="field-error" role="alert">{err}</div>}
          <button className="btn primary block" disabled={busy}>{busy ? <span className="spinner" /> : null} Đăng nhập</button>
          
          <div className="divider"><span>Chọn nhanh tài khoản</span></div>
          <div className="demo-grid">
            {DEMO.map((d) => <button type="button" key={d.u} className={`demo-acc tone-${d.tone} ${u === d.u ? "on" : ""}`} onClick={() => setU(d.u)}>
              <Icon name="user" /><span><b>{d.role}</b><small>{d.u}</small></span></button>)}
          </div>
          <details className="soft small"><summary>Tài khoản khác</summary>
            <div className="more-acc">{MORE.map((m) => <button type="button" key={m} className="link" onClick={() => setU(m)}>{m}</button>)}</div></details>
        </form>
        <p className="login-foot">Công ty Công nghệ thông tin Điện lực miền Trung</p>
      </section>
    </div>
  );
}
