import fs from 'node:fs';
const BASE='http://127.0.0.1:9334'; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function newTab(){ const r=await fetch(BASE+'/json/new?about:blank',{method:'PUT'}); return await r.json(); }
function conn(u){ const ws=new WebSocket(u); let id=0; const p=new Map();
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&p.has(m.id)){p.get(m.id)(m); p.delete(m.id);}});
  const ready=new Promise(res=>ws.addEventListener('open',res));
  const send=(method,params={})=>new Promise(res=>{const i=++id; p.set(i,res); ws.send(JSON.stringify({id:i,method,params}));});
  return {ready,send,close:()=>ws.close()}; }
const PROBE=`(function(){var o={};
 ['fz-settings-overlay','fz-clues-overlay','fz-chapters-overlay'].forEach(function(id){
   var ov=document.getElementById(id); var g=ov.querySelector('.fz-gap,div[style*="height:26px"]');
   var panel=ov.querySelector('.panel-box')||ov.firstElementChild;
   var pb=panel?panel.getBoundingClientRect():null; var gb=g?g.getBoundingClientRect():null; var cs=g?getComputedStyle(g):null;
   o[id]={disp:getComputedStyle(ov).display, gapH:gb?Math.round(gb.height):null, gapFlexShrink:cs?cs.flexShrink:null,
          panelTop:pb?Math.round(pb.top):null, panelH:pb?Math.round(pb.height):null};});
 return o;})()`;
const MOTE=`(function(){return [].map.call(document.querySelectorAll('.mote'),function(m){var cs=getComputedStyle(m);return cs.animationDuration+'|'+cs.animationDelay;})})()`;
async function run(tag,url){
  const t=await newTab(); const {ready,send,close}=conn(t.webSocketDebuggerUrl); await ready;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:411,height:914,deviceScaleFactor:2,mobile:true});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.__viol=[];document.addEventListener('securitypolicyviolation',function(e){window.__viol.push(e.violatedDirective);});"});
  await send('Page.navigate',{url}); await sleep(1200); await send('Page.bringToFront'); await sleep(2400);
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true}); return r.result&&r.result.result?r.result.result.value:null;};
  const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync('/downloads/fz3-'+n+'-'+tag+'.png',Buffer.from(s.result.data,'base64'));};
  const back=async()=>{ await ev("FZ.ui.closeOverlays(); document.getElementById('fz-title-screen').classList.remove('hidden')"); await sleep(500); };
  const out={viol:await ev("(window.__viol||[]).length"), motes:await ev(MOTE), moteOpacity:await ev("(function(){var m=document.querySelector('.mote');return m?getComputedStyle(m).opacity:null;})()")};
  await shot('title-a'); await sleep(1300); await shot('title-b');
  await ev("document.getElementById('fz-title-settings').click()"); await sleep(700); await shot('settings'); out.settings=await ev(PROBE);
  await back();
  await ev("document.getElementById('fz-title-chapters').click()"); await sleep(700); await shot('chapters'); out.chapters=await ev(PROBE);
  await back();
  await ev("document.getElementById('fz-title-screen').classList.add('hidden'); FZ.ui.openClues()"); await sleep(700); await shot('clues'); out.clues=await ev(PROBE);
  close(); return out; }
const before=await run('before','file:///tmp/tb/index.html');
const after =await run('after','file:///downloads/gen29/index.html');
console.log(JSON.stringify({before,after},null,1));
