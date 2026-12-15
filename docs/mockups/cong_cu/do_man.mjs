// Đo các màn bằng Edge không giao diện (giao thức DevTools): chiều cao trang và tràn ngang.
// Chạy từ docs/mockups sau `npx vite build`:
//   node cong_cu/do_man.mjs                    # mọi màn, rộng 1440 và 1366
//   node cong_cu/do_man.mjs --write            # ghi chiều cao ở 1440 vào src/screens.js (cột thứ tư)
//   node cong_cu/do_man.mjs Main GvPack        # vài màn
//   W=1366,1920 node cong_cu/do_man.mjs        # chiều rộng khác
// Báo "TRÀN" khi trang cuộn ngang, hoặc khi một phần tử bị đẩy ra ngoài mép phải vùng nội dung.
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SCREENS } from "../src/screens.js";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const only = args.filter((a) => !a.startsWith("--"));
const widths = (process.env.W || "1440,1366").split(",").map(Number);
const EDGE = process.env.EDGE_EXE || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 5181, DBG = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const preview = spawn(`npx --no-install vite preview --host 127.0.0.1 --port ${PORT} --strictPort`, { shell: true, stdio: "ignore" });
const edge = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${DBG}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "mk_do_"))}`, "about:blank"], { stdio: "ignore" });
const stop = () => { try { edge.kill(); } catch {} try { process.platform === "win32" ? spawn("taskkill", ["/pid", String(preview.pid), "/T", "/F"], { stdio: "ignore" }) : preview.kill(); } catch {} };

async function waitFor(url) {
  for (let i = 0; i < 60; i++) { try { const r = await fetch(url); if (r.ok) return r; } catch {} await sleep(500); }
  throw new Error("Không kết nối được " + url);
}

try {
  await waitFor(`http://127.0.0.1:${PORT}/`);
  const list = await (await waitFor(`http://127.0.0.1:${DBG}/json/list`)).json();
  const page = list.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0; const wait = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true })).result?.result?.value;

  const heights = {};
  let bad = 0;
  for (const s of SCREENS) {
    if (only.length && !only.includes(s.name)) continue;
    const out = [];
    for (const w of widths) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 600 });
      await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/?w=${w}&t=${Date.now()}#/${s.name}` });
      await sleep(900);
      const r = await evalJs(`(() => {
        const de = document.documentElement;
        const h = Math.ceil(Math.max(de.scrollHeight, document.body.scrollHeight));
        const page = document.querySelector('.page') || document.querySelector('main') || document.body;
        const edge = page.getBoundingClientRect().right;
        let worst = null;
        for (const el of page.querySelectorAll('*')) {
          const b = el.getBoundingClientRect();
          if (!b.width || getComputedStyle(el).position === 'fixed') continue;
          let p = el.parentElement, clipped = false;
          while (p && p !== page) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'hidden' || o === 'scroll') { clipped = true; break; } p = p.parentElement; }
          if (clipped) continue;
          const over = b.right - edge;
          if (over > 2 && (!worst || over > worst.over)) worst = { over: Math.round(over), tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 60), text: (el.textContent || '').trim().slice(0, 40) };
        }
        return { h, sx: de.scrollWidth > innerWidth + 1, worst };
      })()`);
      if (w === 1440) heights[s.name] = r.h;
      const tran = r.sx || r.worst;
      if (tran) bad++;
      out.push(`${w}: ${r.h}px${tran ? ` TRÀN${r.worst ? ` ${r.worst.over}px <${r.worst.tag} class="${r.worst.cls}"> "${r.worst.text}"` : " (cuộn ngang)"}` : ""}`);
    }
    console.log(`${s.code.padEnd(3)} ${s.name.padEnd(14)} ${out.join(" · ")}`);
  }
  ws.close();
  if (WRITE) {
    const path = new URL("../src/screens.js", import.meta.url);
    let src = readFileSync(path, "utf8");
    for (const [name, h] of Object.entries(heights)) src = src.replace(new RegExp(`(\\["${name}", "[^"]+", "[^"]+", )\\d+(\\])`), `$1${h}$2`);
    writeFileSync(path, src);
    console.log(`Đã ghi chiều cao ${Object.keys(heights).length} màn vào src/screens.js`);
  }
  console.log(bad ? `\n${bad} lần tràn.` : "\nKhông tràn.");
  process.exitCode = bad ? 1 : 0;
} finally {
  stop();
}
