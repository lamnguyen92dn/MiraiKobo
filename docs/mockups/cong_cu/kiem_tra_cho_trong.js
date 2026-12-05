const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const m = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
const html = src.replace(m[0], '');
const aliases = new Set([...html.matchAll(/as="([a-zA-Z]+)"/g)].map((x) => x[1]));
global.DCLogic = class { constructor() { this.state = {}; } setState(p) { this.state = { ...this.state, ...p }; } };
const C = new Function(m[1] + '\nreturn Component;')();
const v = new C().renderVals();
const missing = new Set();
for (const h of html.matchAll(/\{\{\s*([a-zA-Z_][\w]*)(?:\.([\w]+))?/g)) {
  const [_, a, b] = h;
  if (aliases.has(a)) continue;
  if (!(a in v)) missing.add(a);
  else if (b && v[a] && typeof v[a] === 'object' && !(b in v[a])) missing.add(a + '.' + b);
}
console.log(process.argv[2], missing.size ? 'missing: ' + [...missing].join(' ') : 'all holes resolve');
