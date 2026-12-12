// Writes the CSP pins from the file they describe. The pin desynced because a human edit changed the script and did
// not change the pin, which left the page blank while every Node harness passed; the fix is not to remember, it is
// to make nothing write one without the other. Run this in the same step that produces index.html.
const fs = require('fs');
const crypto = require('crypto');
const path = process.argv[2] || 'index.html';
let html = fs.readFileSync(path, 'utf8');
const sha = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('base64');
const between = (h, open, close) => { const i = h.indexOf(open); if (i < 0) return null; const j = h.indexOf('>', i) + 1, k = h.lastIndexOf(close); return h.slice(j, k); };
let changed = 0;
for (const [kind, open, close] of [['script', '<script', '</script>'], ['style', '<style', '</style>']]) {
  const text = between(html, open, close);
  if (text === null) continue;
  const want = sha(text);
  const re = new RegExp('(' + kind + "-src 'sha256-)([^']+)(')");
  const m = html.match(re);
  if (!m) { console.log(kind + ': no pin in the meta, nothing to write'); continue; }
  if (m[2] === want) { console.log(kind + ': pin already correct (' + want.slice(0, 12) + '...)'); continue; }
  html = html.replace(re, '$1' + want + '$3');
  changed++;
  console.log(kind + ': pin written ' + m[2].slice(0, 12) + '... -> ' + want.slice(0, 12) + '...');
}
if (changed) { fs.writeFileSync(path, html); console.log('wrote ' + path); } else { console.log('no change'); }
