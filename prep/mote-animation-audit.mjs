// Asserts the title-screen motes actually animate: each .mote-N must compute to its declared duration and delay.
// The defect this exists for: the class rules were outranked by the ID-scoped `animation` shorthand at line 410,
// which reset animation-duration to 0s, so the drift never happened while the CSP violation count read zero.
// Fail-loud: a zero-mote page FAILS (an empty population must not pass), and a missing element FAILS.
import fs from 'node:fs';
const BASE='http://127.0.0.1:9334'; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const WANT=[['mote-1','11s','0s'],['mote-2','14s','-4s'],['mote-3','12s','-7s'],['mote-4','16s','-2s'],
            ['mote-5','13s','-9s'],['mote-6','10s','-5s'],['mote-7','15s','-11s']];
const url=process.argv[2]||'http://127.0.0.1:8099/index.html';
async function newTab(){ const r=await fetch(BASE+'/json/new?about:blank',{method:'PUT'}); return await r.json(); }
function conn(u){ const ws=new WebSocket(u); let id=0; const p=new Map();
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){p.get(m.id)(m); p.delete(m.id);}});
  const ready=new Promise(res=>ws.addEventListener('open',res));
  const send=(method,params={})=>new Promise(res=>{const i=++id; p.set(i,res); ws.send(JSON.stringify({id:i,method,params}));});
  return {ready,send,close:()=>ws.close()}; }
const t=await newTab(); const {ready,send,close}=conn(t.webSocketDebuggerUrl); await ready;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:411,height:914,deviceScaleFactor:2,mobile:true});
await send('Page.navigate',{url}); await sleep(1200); await send('Page.bringToFront'); await sleep(2600);
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true}); return r.result&&r.result.result?r.result.result.value:null;};
const flagPresent=await ev("typeof window.__FZ_BOOTED !== 'undefined'");
const booted=await ev('window.__FZ_BOOTED===true');
const rows=await ev(`(function(){return [].map.call(document.querySelectorAll('.mote'),function(m){var cs=getComputedStyle(m);
  var onScreen=m.getBoundingClientRect().width>0; return {cls:(m.getAttribute('class')||''),dur:cs.animationDuration,delay:cs.animationDelay,name:cs.animationName,op:cs.opacity,onScreen:onScreen};});})()`);
close();
let fail=0; const say=s=>console.log(s);
say('url '+url);
let bootFail=0;
if(!flagPresent){ say('note: this build has no __FZ_BOOTED flag, so the boot assertion is SKIPPED here (it exists for builds after f4897de)'); }
else if(!booted){ say('FAIL page did not boot (__FZ_BOOTED false) - the audit would otherwise pass on a dead page'); bootFail++; }
if(!rows||rows.length===0){ say('FAIL zero motes found - an empty population is a failure, not a pass'); fail++; }
else {
  const byCls={}; rows.forEach(r=>{ (r.cls.split(/\s+/)||[]).forEach(c=>{ if(c&&c!=='mote') byCls[c]=r; }); });
  for(const [cls,dur,delay] of WANT){
    const r=byCls[cls];
    if(!r){ say('FAIL '+cls+': no element carries this class'); fail++; continue; }
    const ok = r.dur===dur && r.delay===delay && r.name!=='none' && +r.op>0.01 && r.onScreen;
    if(!ok){ say('FAIL '+cls+': dur '+r.dur+' (want '+dur+'), delay '+r.delay+' (want '+delay+'), name '+r.name+', opacity '+r.op+', onScreen '+r.onScreen); fail++; }
    else say('ok   '+cls+': '+r.dur+' delay '+r.delay+' opacity '+r.op);
  }
}
say('mote failures: '+fail+'  boot failures: '+bootFail);
say((fail+bootFail)? ('MOTE-ANIMATION: '+(fail+bootFail)+' FAILED') : 'MOTE-ANIMATION: 7 passed, 0 failed');
process.exit((fail+bootFail)?1:0);
