// Usage: node run_dc.js <file.dc.html> '<json list of state patches>'
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const m = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
global.DCLogic = class { constructor() { this.state = {}; } setState(p) { this.state = { ...this.state, ...p }; } };
const C = new Function(m[1] + '\nreturn Component;')();
const c = new C();
const patches = JSON.parse(process.argv[3] || '[{}]');
for (const p of patches) {
  c.setState(p);
  const v = c.renderVals();
  const fns = []; const walk = (o, path, d) => { if (d > 5 || !o) return; if (typeof o === 'function') { fns.push(path); return; } if (typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], path + '.' + k, d + 1); };
  walk(v, '', 0);
  console.log(JSON.stringify(p), 'keys', Object.keys(v).length, 'fns', fns.length);
}
