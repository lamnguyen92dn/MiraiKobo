// Usage: node static_dc.js <file.dc.html> <out.html> '<json state patch>' <styles.css path>
// Expands sc-for / sc-if / holes with renderVals() into static HTML for a screenshot.
const fs = require('fs');
const [, , inp, out, patch, css] = process.argv;
const src = fs.readFileSync(inp, 'utf8');
const m = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
global.DCLogic = class { constructor() { this.state = {}; } setState(p) { this.state = { ...this.state, ...p }; } };
const C = new Function(m[1] + '\nreturn Component;')();
const c = new C(); c.setState(JSON.parse(patch || '{}'));
const v = c.renderVals();
let body = src.slice(src.indexOf('<x-dc>') + 6, src.indexOf('</x-dc>'));
const helmet = body.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
body = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
const look = (expr, sc) => expr.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), sc);
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function findClose(s, tag, from) {
  const re = new RegExp('<' + tag + '(?=[ >])|</' + tag + '>', 'g'); re.lastIndex = from; let d = 0, mm;
  while ((mm = re.exec(s))) { if (mm[0][1] === '/') { if (d === 0) return mm.index; d--; } else d++; }
  throw new Error('no close ' + tag + ' from ' + from + ' len ' + s.length + ' :: ' + s.slice(Math.max(0, from - 200), from + 100));
}
function expand(s, sc) {
  let outS = '', i = 0;
  const re = /<(sc-for|sc-if)\b([^>]*)>/g; let mm;
  while ((mm = re.exec(s))) {
    outS += holes(s.slice(i, mm.index), sc);
    const tag = mm[1], attrs = mm[2];
    const start = mm.index + mm[0].length, end = findClose(s, tag, start);
    const inner = s.slice(start, end);
    if (tag === 'sc-for') {
      const list = look(attrs.match(/list="\{\{([^}]+)\}\}"/)[1], sc) || [];
      const as = attrs.match(/as="([^"]+)"/)[1];
      for (const it of list) outS += expand(inner, { ...sc, [as]: it });
    } else {
      const val = look(attrs.match(/value="\{\{([^}]+)\}\}"/)[1], sc);
      if (val) outS += expand(inner, sc);
    }
    i = end + tag.length + 3; re.lastIndex = i;
  }
  return outS + holes(s.slice(i), sc);
}
function val(e, sc) { const t = e.trim(); if (t === 'true') return true; if (t === 'false') return false; return look(t, sc); }
function holes(s, sc) {
  s = s.replace(/\son[A-Z][a-zA-Z]*="\{\{[^}]+\}\}"/g, '');
  // thuộc tính đúng/sai: false hoặc rỗng thì bỏ hẳn thuộc tính, không để checked="false"
  s = s.replace(/\s(checked|disabled|selected|open|hidden|readonly)="\{\{([^}]+)\}\}"/g, (_, a, e) => (val(e, sc) ? ' ' + a : ''));
  return s.replace(/\{\{([^}]+)\}\}/g, (_, e) => { const x = val(e, sc); return x == null ? '' : esc(x); });
}
const html = '<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>' + fs.readFileSync(css, "utf8") + '</style>' + helmet + '</head><body>' + expand(body, v) + '</body></html>';
fs.writeFileSync(out, html);
console.log('wrote', out, html.length);
