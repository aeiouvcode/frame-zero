// THE CONTROL FOR THE BOOT FLAG, and it has to be a build that DIES rather than a build that lacks the line.
// Pointing the audit at an older file only proves the assertion fires when the flag is absent; it says nothing about
// whether the flag tracks the boot. So this makes a copy of the CURRENT tree, replaces the flag assignment with a
// throw - everything before that line still runs, so the engine exists - updates the CSP pin so the script is
// actually executed, and requires the audit to fail on the boot assertion and on nothing else.
const fs = require('fs');
const { execFileSync } = require('child_process');
const path = '/tmp/boot-control/index.html';
fs.mkdirSync('/tmp/boot-control', { recursive: true });
const src = fs.readFileSync('index.html', 'utf8');
const FLAG = '    window.__FZ_BOOTED = true;';
if (src.indexOf(FLAG) < 0) { console.error('CONTROL ERROR: the flag line is not where this control expects it'); process.exit(2); }
fs.writeFileSync(path, src.replace(FLAG, "    throw new Error('mid-boot death');"));
execFileSync('node', ['prep/build-pin.js', path], { stdio: 'ignore' });
let out = '', code = 0;
try { out = execFileSync('node', ['prep/browser-audit.js', path], { encoding: 'utf8' }); } catch (e) { out = e.stdout || ''; code = e.status; }
const bootFailed = /FAIL B1b/.test(out);
const enginePassed = !/FAIL B1\b/.test(out);
console.log(out.trim().split('\n').slice(-2).join('\n'));
console.log('control: exit ' + code + ', boot assertion failed ' + bootFailed + ', engine assertion passed ' + enginePassed);
if (code === 0 || !bootFailed || !enginePassed) { console.error('CONTROL FAILED: the boot flag does not discriminate a mid-boot death from a live page'); process.exit(1); }
console.log('control: the flag catches what the engine check cannot');
