import { useRef, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import { MotionBanner, MOTION_VARIANTS, motion } from "../shared/motion.jsx";

const ACCOUNTS = [
  { u: "quan.tm", name: "Trần Minh Quân", role: "Quản trị hệ thống" },
  { u: "an.nv", name: "Nguyễn Văn An", role: "Trưởng phòng Tổng hợp" },
  { u: "ha.pt", name: "Phạm Thu Hà", role: "Chuyên viên" },
  { u: "bao.tq", name: "Trần Quốc Bảo", role: "Giám đốc" },
];

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("quan.tm");
  const [password, setPassword] = useState("miraikobo123");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (submittingRef.current) return;
    const u = username.trim();
    if (!u) {
      setError("Vui lòng nhập tài khoản.");
      return;
    }
    if (!password) {
      setError("Vui lòng nhập mật khẩu.");
      return;
    }
    submittingRef.current = true;
    setBusy(true);
    setError("");
    try {
      await login(u, password);
      if (!location.hash || location.hash === "#") {
        location.hash = "#/Workspace";
      }
    } catch (err) {
      setError(err?.message || "Đăng nhập không thành công.");
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="mk-login-bg min-h-screen text-fg flex flex-col">
      <div className="h-[3px] w-full bg-primary" aria-hidden="true" />
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10">
        <motion.div
          className="w-full max-w-[440px]"
          variants={MOTION_VARIANTS.modal}
          initial="initial"
          animate="animate"
        >
          <header className="mb-6 flex items-center gap-3">
            <span className="ds-logo" style={{ width: 36, height: 36, fontSize: 18 }} aria-hidden="true">M</span>
            <div>
              <div className="text-xl font-bold tracking-tight text-strong leading-6">MiraiKobo</div>
              <div className="text-sm text-muted">Nền tảng dữ liệu và vận hành nội bộ</div>
            </div>
          </header>

          <section className="rounded-xl border border-line bg-white p-7 shadow-[0_8px_28px_-12px_rgba(12,18,32,0.12)]">
            <h1 className="m-0 mb-5 text-2xl font-bold tracking-tight text-strong">Đăng nhập</h1>

            <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-strong">
                <span>Tài khoản</span>
                <input
                  className="input"
                  style={{ height: 40 }}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="username"
                  required
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-strong">
                <span>Mật khẩu</span>
                <div className="relative">
                  <input
                    className="input w-full pr-14"
                    style={{ height: 40 }}
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError("");
                    }}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-muted hover:text-strong bg-transparent border-0 cursor-pointer"
                  >
                    {showPw ? "Ẩn" : "Hiện"}
                  </button>
                </div>
              </label>

              <MotionBanner show={Boolean(error)} tone="err" onClose={() => setError("")}>
                {error}
              </MotionBanner>

              <button className="btn primary w-full" style={{ minHeight: 40 }} type="submit" disabled={busy}>
                {busy ? "Đang đăng nhập…" : "Đăng nhập"}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-line">
              <div className="text-sm font-medium text-muted mb-2.5">Chọn nhanh tài khoản</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Chọn nhanh tài khoản">
                {ACCOUNTS.map((a) => {
                  const selected = username === a.u;
                  return (
                    <label
                      key={a.u}
                      className={
                        "flex flex-col gap-0.5 rounded-md border px-3 py-2.5 cursor-pointer transition-colors " +
                        (selected ? "border-primary bg-primary-50" : "border-line bg-white hover:border-line-strong")
                      }
                    >
                      <input
                        type="radio"
                        name="quick-account"
                        className="sr-only"
                        checked={selected}
                        onChange={() => {
                          setUsername(a.u);
                          setPassword("miraikobo123");
                        }}
                      />
                      <span className="text-sm font-semibold text-strong truncate">{a.name}</span>
                      <span className="text-sm text-muted truncate">{a.role}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
}
