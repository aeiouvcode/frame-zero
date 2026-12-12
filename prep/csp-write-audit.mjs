/* WHICH INLINE-STYLE WRITES DOES THE PINNED style-src REFUSE, AND ON WHAT?
   Two instruments at once. A securitypolicyviolation listener installed before load reports the source line and
   column of each refused write; a wrapper on the CSSStyleDeclaration setters for every property the source writes
   reports the element and the value. Between them each refusal is attributed to a site and an element.
   Paths covered: chapter 1 by presses, the settings overlay, the ending, and a jump into chapters 2-5, because a
   write that only fires on a later chapter is the easiest to miss.
   Also measures the chapter title's clearance from the edge above it, which the label-width audit never measured. */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ver = await (await fetch('http://127.0.0.1:9334/json/version')).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl); let id = 0; const waiters = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } });
await new Promise(r => ws.addEventListener('open', r));
function raw(method, params = {}, sid) { const i = ++id; ws.send(JSON.stringify({ id: i, method, params, ...(sid ? { sessionId: sid } : {}) })); return new Promise(r => waiters.set(i, r)); }
const send = (m, p = {}, s, ms = 30000) => Promise.race([raw(m, p, s), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + m)), ms))]);
const { result: { targetInfos } } = await send('Target.getTargets');
const pages = targetInfos.filter(t => t.type === 'page');
for (const t of pages.slice(1)) await raw('Target.closeTarget', { targetId: t.targetId });
const { result: { sessionId: S } } = await send('Target.attachToTarget', { targetId: pages[0].targetId, flatten: true });
await send('Runtime.enable', {}, S); await send('Page.enable', {}, S);
await send('Emulation.setDeviceMetricsOverride', { width: 411, height: 914, deviceScaleFactor: 2, mobile: true }, S);
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__viol = []; window.__writes = []; window.__capped = false;
  document.addEventListener('securitypolicyviolation', function (e) {
    if (!/style-src/.test(e.violatedDirective)) return;
    window.__viol.push({ line: e.lineNumber, col: e.columnNumber });
  });
  (function () {
    var PROPS = ['top','opacity','display','transition','width','left','transform','height','cssText','animationDelay','fontSize','background','zIndex','overflow','cursor','animationDuration'];
    var proto = CSSStyleDeclaration.prototype;
    function owner(decl) {
      var els = document.querySelectorAll('body *');
      for (var i = 0; i < els.length; i++) if (els[i].style === decl) return els[i];
      return null;
    }
    PROPS.forEach(function (p) {
      var d = Object.getOwnPropertyDescriptor(proto, p);
      if (!d || !d.set) return;
      Object.defineProperty(proto, p, { configurable: true, get: d.get, set: function (v) {
        if (window.__writes.length < 400) {
          var el = owner(this);
          window.__writes.push({ p: p, v: String(v).slice(0, 48),
            el: el ? (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + String(el.className || '').slice(0, 36)) : '(no element)' });
        }
        return d.set.call(this, v);
      } });
    });
  })();` }, S);
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, S)).result?.result?.value;
const click = async (x, y) => { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' }, S); await sleep(16); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' }, S); };
const nb = { x: 345, y: 879 };
const mark = async (label) => console.log('  [' + label + '] refusals so far:', (JSON.parse(await ev('JSON.stringify(window.__viol)'))).length);
await send('Page.navigate', { url: 'http://127.0.0.1:8099/index.html' }, S); await sleep(4200);
await mark('load');
await ev("document.querySelector('#fz-begin').click()"); await sleep(900);
for (let i = 0; i < 18; i++) { await click(nb.x, nb.y); await sleep(420); }
await mark('chapter 1 by presses');
await ev("document.querySelector('#fz-title-settings') && document.querySelector('#fz-title-settings').click()"); await sleep(600);
await ev("(function(){var o=document.querySelector('.fz-overlay:not(.hidden)');return !!o;})()");
await ev("document.querySelector('#set-motion .fz-btn[data-v=reduced]') && document.querySelector('#set-motion .fz-btn[data-v=reduced]').click()"); await sleep(700);
await ev("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))"); await sleep(500);
await mark('settings overlay');
for (const sc of ['ch2_s1', 'ch3_s1', 'ch4_s1', 'ch5_s1']) { await ev("FZ.engine.Engine.goto('" + sc + "')"); await sleep(1500); await click(nb.x, nb.y); await sleep(500); }
await mark('chapters 2-5');
const endScene = await ev("FZ.engine.Engine.order[FZ.engine.Engine.order.length - 1]");
await ev("FZ.engine.Engine.goto('" + endScene + "')"); await sleep(2000);
await mark('ending (' + endScene + ')');
const viol = JSON.parse(await ev('JSON.stringify(window.__viol)'));
const writes = JSON.parse(await ev('JSON.stringify(window.__writes)'));
const sites = new Map(); for (const v of viol) { const k = v.line + ':' + v.col; sites.set(k, (sites.get(k) || 0) + 1); }
console.log('TOTAL refusals', viol.length, '| distinct sites', sites.size);
for (const [k, n] of [...sites.entries()].sort((a, b) => b[1] - a[1])) console.log('  site', k, 'x' + n);
const byEl = new Map();
for (const w of writes) { const k = w.el + ' :: ' + w.p; if (!byEl.has(k)) byEl.set(k, new Set()); byEl.get(k).add(w.v); }
console.log('WRITE ATTEMPTS', writes.length, 'on', byEl.size, 'element/property pairs');
for (const [k, vs] of [...byEl.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 24)) console.log('  ' + k.padEnd(56) + ' values: ' + [...vs].slice(0, 4).join(' | '));
const title = await ev("(function(){var t=document.getElementById('fz-chapter-label');if(!t)return 'no label';var r=t.getBoundingClientRect();var page=document.getElementById('fz-page').getBoundingClientRect();var cam=document.getElementById('fz-camera').getBoundingClientRect();return JSON.stringify({labelTop:Math.round(r.top),labelBottom:Math.round(r.bottom),labelLeft:Math.round(r.left),labelRight:Math.round(r.right),pageTop:Math.round(page.top),pageLeft:Math.round(page.left),pageRight:Math.round(page.right),camTop:Math.round(cam.top),clearanceFromCamTop:Math.round(r.top-cam.top),clearanceRight:Math.round(page.right-r.right)});})()");
console.log('TITLE CLEARANCE at 411:', title);
process.exit(0);
