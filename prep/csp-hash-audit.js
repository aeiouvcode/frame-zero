// FRAME ZERO CSP hash audit. The page pins its own inline script and style by sha256 in a meta tag, so ANY edit to
// either one makes the browser refuse to execute it: the page loads as a blank shell with no FZ, no engine, no
// begin button, and nothing throws where a Node harness can see it. All fifteen harnesses passed on a build that
// could not run at all, which is exactly the failure this file exists to make impossible.
// The failure case is required: flip one byte of the script text and the same comparison must report a mismatch.
const fs = require('fs');
const crypto = require('crypto');
const html = fs.readFileSync('index.html', 'utf8');
let pass = 0, fail = 0;
const T = (n, c, x) => { if (c) { pass++; } else { fail++; console.log('FAIL', n, x || ''); } };

const scriptAt = (h) => { const i = h.indexOf('<script'), j = h.indexOf('>', i) + 1, k = h.lastIndexOf('</script>'); return h.slice(j, k); };
const styleAt = (h) => { const i = h.indexOf('<style'), j = h.indexOf('>', i) + 1, k = h.lastIndexOf('</style>'); return i < 0 ? null : h.slice(j, k); };
const sha = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('base64');
const pin = (h, kind) => { const m = h.match(new RegExp(kind + "-src 'sha256-([^']+)'")); return m ? m[1] : null; };

const sPin = pin(html, 'script'), tPin = pin(html, 'style');
T('CSP0 the page pins its script by hash', !!sPin, 'no script-src hash found');
T('CSP0 the page pins its style by hash', !!tPin, 'no style-src hash found');
const sHash = sha(scriptAt(html));
T('CSP1 the script pin matches the script text', sPin === sHash,
  'pin ' + sPin + ' but the text hashes to ' + sHash + ' - the browser will refuse to run it and the page will be blank');
const st = styleAt(html);
if (st !== null) T('CSP1 the style pin matches the style text', tPin === sha(st), 'pin ' + tPin + ' vs ' + sha(st));

/* failure case: one flipped byte in the script text must be reported as a mismatch by the same comparison */
const mutated = scriptAt(html) + ' ';
T('CSP2 mutation guard: the mutated script text differs', mutated !== scriptAt(html), 'mutation was a no-op');
T('CSP2 failure case: a one-byte change IS caught', sha(mutated) !== sPin, 'a changed script still matched its pin');

console.log(`csp-hash: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
