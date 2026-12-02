#!/usr/bin/env node
// Adds a stepped scenario player to a finalized Architecture diagram.
//
//   node local/scenario.mjs <diagram.html> <scenario.json> <out.html>
//
// The player lights the hops of one step, moves a labelled token along each hop,
// and shows the step text in a side panel. It owns the motion of the page: the
// viewer's ambient flow, relay comets and relationship pulses stay off.
// Exit 1 when a hop names a pair of nodes that has no relationship in the diagram.

import fs from 'node:fs';

const [, , diagramPath, scenarioPath, outPath] = process.argv;
if (!diagramPath || !scenarioPath || !outPath) {
  console.error('usage: node local/scenario.mjs <diagram.html> <scenario.json> <out.html>');
  process.exit(2);
}
if (outPath === diagramPath) {
  console.error('scenario: write to a new file; the finalized HTML keeps its receipts');
  process.exit(2);
}

const html = fs.readFileSync(diagramPath, 'utf8');
const scenario = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
const chapters = scenario.chapters;
if (!Array.isArray(chapters) || chapters.length === 0) {
  console.error('scenario: "chapters" must be a non-empty array');
  process.exit(1);
}

const edges = new Set([...html.matchAll(/<path [^>]*data-edge-from="([^"]+)" data-edge-to="([^"]+)"/g)].map((m) => `${m[1]}>${m[2]}`));
const nodes = new Set([...html.matchAll(/<g [^>]*data-node-id="([^"]+)"/g)].map((m) => m[1]));
if (edges.size === 0) {
  console.error('scenario: no relationship paths found; the player supports Architecture diagrams');
  process.exit(1);
}

const problems = [];
let total = 0;
chapters.forEach((chapter, ci) => {
  if (!chapter.name || !Array.isArray(chapter.steps) || chapter.steps.length === 0) problems.push(`chapter ${ci + 1}: needs "name" and a non-empty "steps"`);
  (chapter.steps || []).forEach((step, si) => {
    total += 1;
    const where = `chapter ${ci + 1} step ${si + 1}`;
    if (!step.title || !step.text) problems.push(`${where}: needs "title" and "text"`);
    if (!step.payload && (step.hops || []).some((h) => !h[2])) problems.push(`${where}: every hop needs a payload, from the step or as the third item of the hop`);
    if (!Array.isArray(step.hops) || step.hops.length === 0) problems.push(`${where}: needs a non-empty "hops"`);
    (step.hops || []).forEach(([a, b, payload]) => {
      if (payload !== undefined && typeof payload !== 'string') problems.push(`${where}: the third item of a hop is its payload text`);
      for (const id of [a, b]) if (!nodes.has(id)) problems.push(`${where}: unknown node "${id}"`);
      if (!edges.has(`${a}>${b}`) && !edges.has(`${b}>${a}`)) problems.push(`${where}: no relationship between "${a}" and "${b}"; add one to the candidate`);
    });
  });
});
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const ru = (scenario.locale || '').startsWith('ru');
const T = ru
  ? { step: 'шаг', of: 'из', all: 'всего', play: '▶ Пуск', pause: '❚❚ Пауза', speeds: ['очень медленно', 'медленно', 'быстрее'], label: 'Пошаговый плеер' }
  : { step: 'step', of: 'of', all: 'total', play: '▶ Play', pause: '❚❚ Pause', speeds: ['very slow', 'slow', 'faster'], label: 'Step player' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

const style = `
<style id="scenario-style">
html{--sc-bg:#2a211c;--sc-ink:#f1e6d6;--sc-ink2:#e2d5c2;--sc-mute:#9c8e7b;--sc-code:#1b1512;--sc-codeink:#9fe3d8;--sc-btn:#3a2f28;--sc-rule:#5a4a3e;--sc-on:#2fb8a6;--sc-onink:#10201d;--sc-token:#e0569b}
html[data-theme="light"]{--sc-bg:#f6ecd9;--sc-ink:#2a211c;--sc-ink2:#3d3129;--sc-mute:#8a7a66;--sc-code:#eadcc3;--sc-codeink:#0f6f63;--sc-btn:#efe2c9;--sc-rule:#cdbb9f;--sc-on:#1f9c8b;--sc-onink:#fff}
body{padding-right:390px!important}
.ambient-edge-flow,.ambient-flow-head,.ambient-flow-fill,.ambient-flow-ripple,.relationship-pulse-overlay,.relationship-flow-pulse,.relationship-flow-token,.semantic-flow-token,.semantic-lens-flow,.pulse-dot,[class*="relay-"]{display:none!important}
html .diagram-container::before{display:none!important}
svg[data-animation] *:not(.sc-pulse){animation:none!important}
html{--sc-ease-move:cubic-bezier(.77,0,.175,1);--sc-ease-out:cubic-bezier(.23,1,.32,1)}
.sc-dim,.sc-was,.sc-on{transition:opacity 280ms var(--sc-ease-out),filter 280ms var(--sc-ease-out)}
g.sc-dim{opacity:.32!important}
[data-edge-from].sc-dim{opacity:.2!important}
.sc-was{opacity:.6!important}
.sc-on{opacity:1!important}
path.sc-on{stroke:var(--sc-on)!important;stroke-width:2!important}
path.sc-was{stroke:var(--sc-on)!important}
g.sc-node-on rect{stroke:var(--sc-on)!important;stroke-width:2.5!important;transition:stroke-width 280ms var(--sc-ease-out)}
g.sc-arrive{animation:sc-arrive 900ms var(--sc-ease-out) 1}
@keyframes sc-arrive{0%{filter:none}35%{filter:drop-shadow(0 0 12px var(--sc-on))}100%{filter:drop-shadow(0 0 4px var(--sc-on))}}
#sc{position:fixed;top:16px;right:16px;bottom:16px;width:356px;z-index:9999;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:16px;background:var(--sc-bg);color:var(--sc-ink);border:2px solid var(--sc-ink);box-shadow:5px 5px 0 rgba(0,0,0,.85);font:15px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden}
#sc .cnt{font:600 12px ui-monospace,Menlo,monospace;color:var(--sc-mute);letter-spacing:.02em}
#sc h3{margin:0;font:700 21px/1.25 system-ui,sans-serif;color:var(--sc-ink)}
#sc p{margin:0;color:var(--sc-ink2)}
#sc pre{margin:0;padding:10px 12px;background:var(--sc-code);border-radius:10px;font:500 12.5px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;color:var(--sc-codeink)}
#sc pre:empty{display:none}
#sc .row{display:flex;gap:6px;flex-wrap:wrap}
#sc button,#sc select{font:600 13px system-ui,sans-serif;color:var(--sc-ink);background:var(--sc-btn);border:1.5px solid var(--sc-ink);border-radius:10px;padding:6px 10px;cursor:pointer}
#sc button.cur{background:var(--sc-on);color:var(--sc-onink);border-color:var(--sc-on)}
#sc button.big{font-size:15px;padding:8px 14px}
#sc ol{flex:1;min-height:120px;overflow:auto;border-top:1px solid var(--sc-rule);padding:6px 0 0;margin:0;list-style:none;font-size:13.5px;color:var(--sc-mute)}
#sc li{cursor:pointer;padding:1px 0}#sc li.cur{color:var(--sc-ink);font-weight:700}#sc li.was{color:var(--sc-ink2)}
#sc li.ch{cursor:default;margin:8px 0 2px;font:700 12px ui-monospace,Menlo,monospace;color:var(--sc-on)}
html{--sc-head:color-mix(in srgb,var(--sc-on) 45%,white)}
html[data-theme="light"]{--sc-head:color-mix(in srgb,var(--sc-on) 70%,black)}
.sc-layer path{fill:none!important;stroke-linecap:round;pointer-events:none}
.sc-wake{stroke:var(--sc-on);stroke-width:3;opacity:.85;transition:opacity 600ms var(--sc-ease-out)}
.sc-glow{stroke:var(--sc-on);stroke-width:10;opacity:.45;filter:blur(3px)}
.sc-halo{stroke:var(--sc-on);stroke-width:5;opacity:.5}
.sc-tail{stroke:var(--sc-head);stroke-width:2.4;opacity:.7}
.sc-head{stroke:var(--sc-head);stroke-width:3.2}
.sc-chip{pointer-events:none}
.sc-chip rect.box{fill:var(--sc-bg);stroke:var(--sc-on);stroke-width:1.5}
.sc-chip rect.bar{fill:var(--sc-on)}
.sc-chip text{font:700 12px ui-monospace,Menlo,monospace;fill:var(--sc-ink);dominant-baseline:central}
.sc-chip .shadow{fill:rgba(0,0,0,.28);filter:blur(4px)}
@media (max-width:900px){body{padding-right:0!important;padding-bottom:46vh!important}#sc{top:auto;left:8px;right:8px;width:auto;height:44vh}}
</style>`;

const panel = `
<aside id="sc" aria-label="${esc(T.label)}">
 ${scenario.title ? `<div class="cnt">${esc(scenario.title)}</div>` : ''}
 <div class="row" id="sc-ch"></div>
 <div class="cnt" id="sc-cnt" aria-live="polite"></div>
 <h3 id="sc-t"></h3>
 <p id="sc-d"></p>
 <pre id="sc-c"></pre>
 <div class="row">
  <button id="sc-prev" type="button" class="big" aria-label="prev">◀</button>
  <button id="sc-play" type="button" class="big"></button>
  <button id="sc-next" type="button" class="big" aria-label="next">▶|</button>
  <select id="sc-speed" aria-label="speed"><option value="0.5">${esc(T.speeds[0])}</option><option value="0.75" selected>${esc(T.speeds[1])}</option><option value="1.2">${esc(T.speeds[2])}</option></select>
 </div>
 <ol id="sc-list"></ol>
</aside>`;

const script = `
<script id="scenario-player">
(function(){
const C=${json(chapters)},T=${json(T)};
const S=[];C.forEach((ch,ci)=>ch.steps.forEach(s=>S.push(Object.assign({ch:ci},s))));
const $=id=>document.getElementById(id);
let i=0,playing=false,token=0,timer=null,layer,chip,fx=[],chipW=0,ox=0,oy=-20;
const NS='http://www.w3.org/2000/svg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function own(){const h=document.documentElement;h.setAttribute('data-motion-owner','scenario');h.dataset.motion='still'}
function path(a,b){return document.querySelector('path[data-edge-from="'+a+'"][data-edge-to="'+b+'"]')}
function hop(a,b){let p=path(a,b);if(p)return{p,rev:false,k:a+'>'+b};p=path(b,a);return p?{p,rev:true,k:b+'>'+a}:null}
function mark(e,c){e.classList.remove('sc-dim','sc-was','sc-on');if(c)e.classList.add(c)}
function init(){
  const any=document.querySelector('path[data-edge-from]');if(!any)return setTimeout(init,200);
  own();
  layer=el('g',{class:'sc-layer'},any.ownerSVGElement);
  chip=el('g',{class:'sc-chip',opacity:'0'},layer);
  el('rect',{class:'shadow',rx:'8',y:'-9',height:'22'},chip);el('rect',{class:'box',rx:'7',y:'-11',height:'22'},chip);el('rect',{class:'bar',rx:'1.5',y:'-6',width:'3',height:'12'},chip);el('text',{},chip);
  C.forEach((ch,ci)=>{const b=document.createElement('button');b.type='button';b.textContent=ch.name;b.onclick=()=>{playing=true;show(S.findIndex(s=>s.ch===ci))};$('sc-ch').appendChild(b)});
  const ol=$('sc-list');let last=-1;
  S.forEach((s,k)=>{if(s.ch!==last){last=s.ch;const h=document.createElement('li');h.className='ch';h.textContent=C[s.ch].name;ol.appendChild(h)}
    const li=document.createElement('li');li.textContent=(k+1)+'. '+s.title;li.dataset.k=k;li.onclick=()=>{playing=false;show(k)};ol.appendChild(li)});
  $('sc-prev').onclick=()=>{playing=false;show(Math.max(0,i-1))};
  $('sc-next').onclick=()=>{playing=false;show(Math.min(S.length-1,i+1))};
  $('sc-play').onclick=()=>{playing=!playing;if(playing)show(i);else{clearTimeout(timer);ui()}};
  show(0,true);
}
function light(){
  const ch=S[i].ch,cur=new Set(),was=new Set(),on=new Set();
  S[i].hops.forEach(([a,b])=>{const h=hop(a,b);if(h)cur.add(h.k);on.add(a);on.add(b)});
  S.forEach((s,k)=>{if(s.ch===ch&&k<i)s.hops.forEach(([a,b])=>{const h=hop(a,b);if(h)was.add(h.k)})});
  document.querySelectorAll('[data-edge-from]').forEach(e=>{const k=e.dataset.edgeFrom+'>'+e.dataset.edgeTo;mark(e,cur.has(k)?'sc-on':was.has(k)?'sc-was':'sc-dim')});
  document.querySelectorAll('g[data-node-id]').forEach(n=>{const x=on.has(n.dataset.nodeId);mark(n,x?'sc-on':'sc-dim');n.classList.toggle('sc-node-on',x);n.classList.remove('sc-arrive')});
}
function ui(){
  const s=S[i],mine=S.filter(x=>x.ch===s.ch);
  [...$('sc-ch').children].forEach((b,k)=>b.classList.toggle('cur',k===s.ch));
  $('sc-cnt').textContent=C[s.ch].name+' · '+T.step+' '+(mine.indexOf(s)+1)+' '+T.of+' '+mine.length+' · '+T.all+' '+(i+1)+' / '+S.length;
  $('sc-t').textContent=s.title;$('sc-d').textContent=s.text;$('sc-c').textContent=s.code||'';
  $('sc-play').textContent=playing?T.pause:T.play;
  const ol=$('sc-list');
  ol.querySelectorAll('li[data-k]').forEach(li=>{const k=+li.dataset.k;li.className=k===i?'cur':k<i?'was':'';if(k===i)ol.scrollTop=li.offsetTop-ol.offsetTop-ol.clientHeight/3});
}
const speed=()=>Number($('sc-speed').value);
const bez=(x1,y1,x2,y2)=>t=>{let lo=0,hi=1,u=t;for(let n=0;n<24;n++){u=(lo+hi)/2;const x=3*x1*u*(1-u)**2+3*x2*u*u*(1-u)+u**3;if(x<t)lo=u;else hi=u}return 3*y1*u*(1-u)**2+3*y2*u*u*(1-u)+u**3};
const move=bez(.77,0,.175,1),out=bez(.23,1,.32,1);
function clearFx(){fx.forEach(e=>{e.style.transition='opacity 280ms';e.style.opacity='0';setTimeout(()=>e.remove(),320)});fx=[]}
function matrixOf(p){const m=layer.getCTM().inverse().multiply(p.getCTM());return m}
function strand(p,cls,m){const c=el('path',{d:p.getAttribute('d'),class:cls,transform:'matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].join(',')+')'});layer.insertBefore(c,chip);fx.push(c);return c}
function chipText(text,width){chipW=width;
  const tx=chip.querySelector('text');tx.textContent=text;
  chip.querySelectorAll('rect.box,rect.shadow').forEach(r=>{r.setAttribute('x',-width/2);r.setAttribute('width',width)});
  chip.querySelector('rect.bar').setAttribute('x',-width/2+7);tx.setAttribute('x',-width/2+16);
}
function fadeChip(to,ms){return chip.animate([{opacity:chip.getAttribute('opacity')},{opacity:to}],{duration:ms,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).finished.then(()=>chip.setAttribute('opacity',to))}
function widthFor(texts){const tx=chip.querySelector('text');let w=0;texts.forEach(t=>{tx.textContent=t;w=Math.max(w,tx.getComputedTextLength())});return Math.ceil(w)+26}
function setChip(x,y,scale){chip.setAttribute('transform','translate('+x+','+(y)+') scale('+scale+')')}
function travel(h,my,first,last){return new Promise(res=>{
  const p=h.p,len=p.getTotalLength(),m=matrixOf(p),stop=Math.max(0,len-9);
  const dur=Math.min(1700,Math.max(1000,len*4))/speed(),t0=performance.now();
  const wake=strand(p,'sc-wake',m),glow=strand(p,'sc-glow',m),halo=strand(p,'sc-halo',m),tail=strand(p,'sc-tail',m),head=strand(p,'sc-head',m);
  const hl=Math.min(14,Math.max(7,len*.03)),gl=Math.min(24,Math.max(12,len*.07));
  const tp=len>=120?[2.5,2,4,3,5.5,4.5,8]:[3,3,7],tl=tp.reduce((a,b)=>a+b,0);
  wake.setAttribute('stroke-dasharray',len+' '+len);
  head.setAttribute('stroke-dasharray',hl+' '+len*2);glow.setAttribute('stroke-dasharray',gl+' '+len*2);halo.setAttribute('stroke-dasharray',gl+' '+len*2);
  tail.setAttribute('stroke-dasharray',(h.rev?tp.slice().reverse():tp).join(' ')+' '+len*2);
  const at=(seg,pos,behind)=>h.rev?-(pos-behind):seg-pos+behind;
  (function f(t){
    if(my!==token)return res(false);
    const k=reduce?1:Math.min(1,(t-t0)/dur),e=move(k),d=e*stop,pos=h.rev?len-d:d;
    wake.setAttribute('stroke-dashoffset',h.rev?-(len-d):len-d);
    if(h.rev){head.setAttribute('stroke-dashoffset',-pos);glow.setAttribute('stroke-dashoffset',-(pos-(gl-hl)/2));halo.setAttribute('stroke-dashoffset',-(pos-(gl-hl)/2));tail.setAttribute('stroke-dashoffset',-(pos+hl))}
    else{head.setAttribute('stroke-dashoffset',hl-pos);glow.setAttribute('stroke-dashoffset',gl-(gl-hl)/2-pos);halo.setAttribute('stroke-dashoffset',gl-(gl-hl)/2-pos);tail.setAttribute('stroke-dashoffset',tl+hl-pos)}
    const a=Math.min(1,k/.12);[glow,halo,tail,head].forEach(x=>x.style.opacity=a);
    const pt=new DOMPoint(p.getPointAtLength(pos).x,p.getPointAtLength(pos).y).matrixTransform(m);
    const q=p.getPointAtLength(Math.min(len,pos+2)),r0=p.getPointAtLength(Math.max(0,pos-2)),vert=Math.abs(q.y-r0.y)>Math.abs(q.x-r0.x);
    const tx=vert?chipW/2+14:0,ty=vert?0:-20;ox+=(tx-ox)*.18;oy+=(ty-oy)*.18;if(first&&k<.02){ox=tx;oy=ty}
    setChip(pt.x+ox,pt.y+oy,first?.92+.08*out(Math.min(1,k/.25)):1);
    if(k<1)requestAnimationFrame(f);else{[glow,halo,tail,head].forEach(x=>{x.style.transition='opacity 220ms';x.style.opacity='0'});res(true)}
  })(t0);
})}
async function show(k,still){
  own();clearTimeout(timer);const my=++token;i=k;light();ui();clearFx();
  chip.getAnimations().forEach(a=>a.cancel());chip.setAttribute('opacity','0');
  if(still)return;
  const s=S[i],texts=s.hops.map(h=>h[2]||s.payload||''),w=widthFor(texts);
  for(let n=0;n<s.hops.length;n++){
    const [a,b]=s.hops[n],h=hop(a,b),text=texts[n];
    if(n===0){chipText(text,w);fadeChip('1',220)}
    else if(text!==texts[n-1]){await fadeChip('0.15',140);if(my!==token)return;chipText(text,w);fadeChip('1',180)}
    if(h&&!(await travel(h,my,n===0,n===s.hops.length-1)))return;
    const node=document.getElementById('node-'+b);if(node){node.classList.remove('sc-arrive');void node.getBBox();node.classList.add('sc-arrive')}
  }
  await wait(700/speed());if(my!==token)return;
  await fadeChip('0',260);
  if(playing)timer=setTimeout(()=>{if(my!==token)return;if(i<S.length-1)show(i+1);else{playing=false;ui()}},1800/speed());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
</script>`;

const at = html.lastIndexOf('</body>');
if (at < 0) {
  console.error('scenario: no </body> in the diagram');
  process.exit(1);
}
fs.writeFileSync(outPath, html.slice(0, at) + style + panel + script + html.slice(at));
console.log(JSON.stringify({ ok: true, output: outPath, chapters: chapters.length, steps: total }));
