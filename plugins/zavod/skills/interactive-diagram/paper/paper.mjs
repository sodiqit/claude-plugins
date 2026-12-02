import { render as peleRender } from './vendor/pele-1.12.0/dist/pele.js';

export const PALETTE = {
    paper: '#EFE3C9', plate: '#F7EFDD', shade: '#E2D1B0', deep: '#CDB58C',
    ink: '#2A1C13', ink2: '#5B4331', ink3: '#8A735C',
    teal: '#3C8783', tealDeep: '#285F5D', onTeal: '#FBF6EA',
    yellow: '#EAB530', yellowSoft: '#F4E2AE', magenta: '#E43D8C',
    red: '#BF3F2C', redSoft: '#F2D0C2', ochre: '#D39A36', crate: '#D9B98A',
    hatchBg: '#E6D6B6', hatchLn: '#B7A07F',
};

export const STYLE = `:root{
  color-scheme:light;
  --paper:#EFE3C9;--plate:#F7EFDD;--shade:#E2D1B0;--deep:#CDB58C;
  --ink:#2A1C13;--ink2:#5B4331;--ink3:#8A735C;
  --teal:#3C8783;--tealDeep:#285F5D;--onTeal:#FBF6EA;--okMark:#FBF6EA;
  --yellow:#EAB530;--yellowSoft:#F4E2AE;--magenta:#E43D8C;--bugPath:#B8527F;
  --red:#BF3F2C;--redSoft:#F2D0C2;--ochre:#D39A36;--crate:#D9B98A;
  --hatchBg:#E6D6B6;--hatchLn:#B7A07F;
  --sans:"Onest",system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    color-scheme:dark;
    --paper:#231912;--plate:#2E231A;--shade:#3A2C21;--deep:#4B3A2B;
    --ink:#F1E6CF;--ink2:#D3BF9E;--ink3:#9E886B;
    --teal:#3E8A84;--tealDeep:#79BDB4;--onTeal:#FBF6EA;--okMark:#1E1510;
    --yellow:#E6B640;--yellowSoft:#4F3D1C;--magenta:#EE5A9F;--bugPath:#C77A9B;
    --red:#DA5A41;--redSoft:#55291F;--ochre:#D6A247;--crate:#8A6A45;
    --hatchBg:#382A20;--hatchLn:#6E5842;
  }
}
:root[data-theme="dark"]{
  color-scheme:dark;
  --paper:#231912;--plate:#2E231A;--shade:#3A2C21;--deep:#4B3A2B;
  --ink:#F1E6CF;--ink2:#D3BF9E;--ink3:#9E886B;
  --teal:#3E8A84;--tealDeep:#79BDB4;--onTeal:#FBF6EA;--okMark:#1E1510;
  --yellow:#E6B640;--yellowSoft:#4F3D1C;--magenta:#EE5A9F;--bugPath:#C77A9B;
  --red:#DA5A41;--redSoft:#55291F;--ochre:#D6A247;--crate:#8A6A45;
  --hatchBg:#382A20;--hatchLn:#6E5842;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font:16px/1.55 var(--sans);-webkit-font-smoothing:antialiased}
.wrap{max-width:1300px;margin:0 auto;padding:40px max(16px,env(safe-area-inset-right,0px)) 80px max(16px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;gap:44px}
@media (min-width:760px){.wrap{padding-inline:32px}}
header{display:flex;flex-direction:column;gap:12px}
h1{font:300 clamp(32px,5.4vw,56px)/1.05 var(--sans);letter-spacing:.07em;text-transform:lowercase;margin:0}
.lede{margin:0;max-width:78ch;color:var(--ink2);font-size:15.5px}
.lede code,figcaption code,td code,li code,p code{font:500 .9em var(--mono);color:var(--ink)}
.keys{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13.5px;color:var(--ink2);align-items:center}
.key{display:inline-flex;align-items:center;gap:7px}
.key svg{display:block}
section{display:flex;flex-direction:column;gap:12px}
h2{margin:0;font:600 21px/1.3 var(--sans);display:flex;gap:12px;align-items:baseline;text-wrap:balance}
h2 .n{font:600 13px var(--mono);color:var(--ink3);flex:none}
.plate{background:var(--plate);border:2px solid var(--ink);border-radius:18px;box-shadow:6px 6px 0 var(--deep);padding:14px 10px}
@media (min-width:760px){.plate{padding:18px 18px}}
.scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
svg.film{display:block;width:100%;height:auto;margin:0 auto}
figure{margin:0;display:flex;flex-direction:column;gap:12px}
figcaption{color:var(--ink2);font-size:14.5px;max-width:92ch}
.tools{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:28px}
.hint{display:none;font:500 12px var(--mono);color:var(--ink3)}
@media (max-width:1000px){.hint{display:block}}
.replay{margin-left:auto;font:500 12px var(--mono);color:var(--ink2);background:var(--plate);border:1.6px solid var(--ink2);border-radius:999px;padding:4px 12px;cursor:pointer;line-height:1.4}
.replay:hover{background:var(--shade);color:var(--ink)}
.replay:disabled{opacity:.45;cursor:default}
.replay:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.zoom{display:flex;gap:6px;margin-left:auto}
.zoom+.replay{margin-left:0}
.zoom button{font:500 13px var(--mono);color:var(--ink2);background:var(--plate);border:1.6px solid var(--ink2);border-radius:999px;min-width:34px;padding:4px 10px;cursor:pointer;line-height:1.4}
.zoom button:hover{background:var(--shade);color:var(--ink)}
.zoom button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.zbox svg{display:block;width:100%!important;max-width:none!important;height:auto!important;margin:0 auto}
table{border-collapse:collapse;width:100%;min-width:760px;font-size:14px}
th,td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--deep)}
th{font:600 12px var(--mono);color:var(--ink3)}
tr:last-child td{border-bottom:0}
td.no{color:var(--red)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.card{background:var(--plate);border:2px solid var(--ink);border-radius:14px;box-shadow:4px 4px 0 var(--deep);padding:12px 14px;min-width:0}
.card h3{margin:0 0 6px;font:600 13px var(--mono);color:var(--ink3);text-transform:lowercase;letter-spacing:.04em}
.card ul,.plate ol{margin:0;padding-left:18px;display:grid;gap:5px;font-size:14px}
.plate ol{font-size:15px;gap:8px}
.ledger{font-size:13.5px}
.ledger th{text-align:right}.ledger th:nth-child(2){text-align:left}
.ledger td.n{text-align:right;font:500 13px var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.ledger td.pos{color:var(--tealDeep)}.ledger td.neg{color:var(--red)}.ledger td.zero{color:var(--ink3)}
.ledger .sep-l{border-left:2px solid var(--ink)}
.ledger tr.ph td{font:600 12px var(--mono);color:var(--ink3);background:var(--shade);letter-spacing:.06em}
.ledger tr.gate td{background:var(--redSoft)}
.ledger tr.tot td{font-weight:700;border-top:2px solid var(--ink)}
.ledger td.ok{text-align:center;color:var(--tealDeep);font-weight:700}
.ledger td.ok.bad{color:var(--red)}
.note{margin:12px 6px 2px;font-size:14.5px;color:var(--ink2);max-width:100ch}
.pele{--pele-bg:var(--plate);--pele-fg:var(--ink);--pele-muted:var(--ink2);--pele-line:var(--ink);--pele-surface:var(--plate);--pele-surface-alt:var(--shade);--pele-border:var(--ink);--pele-accent:var(--teal);--pele-font:var(--sans);--pele-font-mono:var(--mono);--pele-radius:10px;
  --pele-series-1:var(--teal);--pele-series-2:var(--ochre);--pele-series-3:var(--tealDeep);--pele-series-4:var(--ink2);--pele-series-5:var(--red);--pele-series-6:var(--magenta);--pele-series-7:var(--ink3);--pele-series-8:var(--crate);display:block;margin:0 auto}
.pele-flowchart .pele-node>:first-child,.pele-flowchart .pele-node>a>:first-child,.pele-node.pele-state>rect{stroke:var(--ink);stroke-width:2}
.pele .pele-label{stroke:none;fill:var(--ink)}
.pele-flowchart a .pele-label{text-decoration:underline;text-decoration-color:var(--ink3)}
.pele .pele-cluster rect{fill:var(--shade);fill-opacity:1;stroke:var(--ink);stroke-width:2}
.pele .pele-cluster>path{stroke:var(--ink);stroke-width:1.6}
.pele .pele-cluster-label{fill:var(--ink);font-weight:600}
.pele-flowchart .pele-edges,.pele-state .pele-edges{stroke-width:2.2}
.pele-node.new>:first-child,.pele-node.new>a>:first-child{fill:var(--teal)}.pele-node.new .pele-label{fill:var(--onTeal)}
.pele-node.crate{stroke:none}
.pele-node.old>:first-child,.pele-node.old>a>:first-child{fill:url(#pf-hatch);stroke:var(--ink2)}
.pele-node.soft>:first-child,.pele-node.soft>a>:first-child{fill:var(--yellowSoft)}
.pele-node.gate>:first-child,.pele-node.gate>a>:first-child{fill:var(--redSoft);stroke:var(--red);stroke-width:2.5}
.pele-node.crate>:first-child,.pele-node.crate>a>:first-child{fill:var(--crate)}
.pele-node.teal>rect{fill:var(--teal)}.pele-node.teal .pele-label{fill:var(--onTeal)}
.pele-node.yellow>rect{fill:var(--yellowSoft)}.pele-node.tan>rect{fill:var(--crate)}
.pele-node.orange>rect{fill:var(--ochre)}.pele-node.pink>rect{fill:var(--redSoft)}
.pele-node.blue>rect{fill:var(--shade)}.pele-node.purple>rect{fill:var(--deep)}
.pele-node.breaks>rect{fill:var(--redSoft)!important;stroke:var(--red)!important;stroke-width:2.5px!important}
.pele-node.mayBreak>rect{fill:var(--yellowSoft)!important;stroke:var(--ochre)!important;stroke-width:2.5px!important}
.pele-node.breaks .pele-label,.pele-node.mayBreak .pele-label{fill:var(--ink)!important}
.pele-node.bugPath>rect{stroke:var(--bugPath)!important;stroke-width:2.2px!important}
.pele-node.repeats>rect{stroke:var(--bugPath)!important;stroke-width:2.2px!important;stroke-dasharray:6 3}
.k-may{fill:var(--yellowSoft);stroke:var(--ochre);stroke-width:2.5}
.k-path{fill:var(--plate);stroke:var(--bugPath);stroke-width:2.2}
.k-loop{fill:var(--plate);stroke:var(--bugPath);stroke-width:2.2;stroke-dasharray:6 3}

svg text{font-family:var(--sans)}
.t{font:600 15px var(--sans);fill:var(--ink)}
.sb{font:600 13.5px var(--sans);fill:var(--ink)}
.s{font:500 13px var(--sans);fill:var(--ink2)}
.m{font:600 14px var(--mono);fill:var(--ink)}
.ms{font:500 12px var(--mono);fill:var(--ink2)}
.lane-t{font:600 15px var(--sans);fill:var(--ink)}
.lane-s{font:500 11.5px var(--mono);fill:var(--ink3)}
.on{fill:var(--onTeal)}
.dim{fill:var(--ink2)}
.pt{font:700 12.5px var(--sans);fill:#2A1C13}
.ptw{fill:#FFF7EE}
.numt{font:700 12px var(--mono);fill:var(--plate)}

.c-plain{fill:var(--plate);stroke:var(--ink);stroke-width:2}
.c-old{fill:url(#pf-hatch);stroke:var(--ink2);stroke-width:2}
.c-new{fill:var(--teal);stroke:var(--ink);stroke-width:2}
.c-soft{fill:var(--yellowSoft);stroke:var(--ink);stroke-width:2}
.c-gate{fill:var(--redSoft);stroke:var(--red);stroke-width:2.5}
.c-shade{fill:var(--shade);stroke:var(--ink);stroke-width:2}
.crate{fill:var(--crate);stroke:var(--ink);stroke-width:2}
.lid{stroke:var(--ink);stroke-width:1.6}
.chip{fill:var(--plate);stroke:var(--ink2);stroke-width:1.6}
.chip-ok{fill:var(--plate);stroke:var(--teal);stroke-width:2.2}
.chip-mark{fill:var(--ochre);stroke:var(--ink);stroke-width:1.6}
.bubble{fill:var(--plate);stroke:var(--ink);stroke-width:2;stroke-linejoin:round}
.edge{fill:none;stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.edge.add{stroke:var(--ochre);stroke-width:3.2}
.edge.brk{stroke:var(--magenta);stroke-width:3.2}
.edge.ok{stroke:var(--teal);stroke-width:3.2}
.edge.cmd{stroke:var(--ink2);stroke-width:2.2}
.edge.soft{stroke:var(--ink3);stroke-width:1.8;stroke-dasharray:5 6}
.head{fill:var(--ink)}
.head.add{fill:var(--ochre)}.head.brk{fill:var(--magenta)}.head.ok{fill:var(--teal)}.head.cmd{fill:var(--ink2)}.head.soft{fill:var(--ink3)}
.ring{fill:none;stroke-width:3.2}
.ring.ok{stroke:var(--teal)}.ring.mag{stroke:var(--magenta)}.ring.red{stroke:var(--red)}
.pill-add{fill:var(--yellow);stroke:var(--ink);stroke-width:1.6}
.pill-brk{fill:var(--magenta);stroke:var(--ink);stroke-width:1.6}
.pill-ok{fill:var(--teal);stroke:var(--ink);stroke-width:1.6}
.okc{fill:var(--tealDeep)}
.okm{fill:none;stroke:var(--okMark);stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.flagp{stroke:var(--ink);stroke-width:2;stroke-linecap:round}
.flagf{fill:var(--tealDeep);stroke:var(--ink);stroke-width:1.3;stroke-linejoin:round}
.sep{stroke:var(--ink3);stroke-width:1;opacity:.5}
.hl{fill:var(--yellowSoft)}
.seg{fill:none;stroke:var(--ink3);stroke-width:1.6}
.bar{fill:var(--red)}
.num{fill:var(--ink)}
.hatch-bg{fill:var(--hatchBg)}
.hatch-ln{stroke:var(--hatchLn);stroke-width:2.2}

[data-k="pop"],[data-k="ring"]{transform-box:fill-box;transform-origin:center}
[data-k="move"]{transform-box:view-box;transform-origin:0 0}
[data-k="out"]{transform-box:fill-box}`;

// One look in both colour schemes: three :root beat the dark-mode guards above it.
export const BLUEPRINT = `:root:root:root{color-scheme:dark;
  --paper:#0B2E57;--plate:#0E3766;--shade:#124478;--deep:#2C609A;
  --ink:#D3E3F4;--ink2:#A9C4E0;--ink3:#7D9FC4;
  --teal:#1E7C80;--tealDeep:#7FD8D2;--onTeal:#EAFBFA;--okMark:#0B2E57;
  --yellow:#D9BC62;--yellowSoft:#3F4F4A;--magenta:#E583B0;--bugPath:#CF97B2;
  --red:#E895A5;--redSoft:#4D3457;--ochre:#D2AB66;--crate:#3A4F6E;
  --hatchBg:#124478;--hatchLn:#2C609A;
  --sans:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
.plate,.card{border:1px dashed var(--ink2);border-radius:4px;box-shadow:none}
.plate{background-image:linear-gradient(rgba(150,195,240,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(150,195,240,.13) 1px,transparent 1px);background-size:44px 44px}
.pele .pele-cluster rect{fill-opacity:.55;stroke:var(--ink2);stroke-dasharray:7 5}
.pele .pele-cluster>path{stroke:var(--ink2)}`;

// The look of the pstack /statechart charts (references/render.md of pstack): white sheet, grey lines,
// pastel group colours, red breaks, orange mayBreak, blue bugPath, purple dashed repeats. Light and dark.
const PSTACK_LIGHT = `--paper:#F6F6F6;--plate:#FFFFFF;--shade:#F1F1F1;--deep:#C9C9C9;
  --ink:#1C1C1C;--ink2:#656565;--ink3:#808080;
  --teal:#2E9387;--tealDeep:#1E6E65;--onTeal:#1C1C1C;--okMark:#FFFFFF;
  --yellow:#E8A33C;--yellowSoft:#F0DCBF;--magenta:#D63384;--bugPath:#1680F3;
  --red:#E72E3B;--redSoft:#FFECEE;--ochre:#E8730C;--crate:#E5D9CE;
  --hatchBg:#F1F1F1;--hatchLn:#C9C9C9;
  --g-blue:#C3E0FF;--g-orange:#F0D3BF;--g-purple:#E3D5FF;--g-yellow:#F0DCBF;--g-teal:#BFE3DF;--g-tan:#E5D9CE;--g-pink:#FFCBE6;
  --breakText:#CD2834;--mayFill:#FFF3E6;--mayLine:#E8730C;--mayText:#B85A06;--repeats:#9B35D6`;
const PSTACK_DARK = `--paper:#181818;--plate:#1F1F1F;--shade:#2C2C2C;--deep:#4E4E4E;
  --ink:#F5F5F5;--ink2:#ACACAC;--ink3:#939393;
  --teal:#3FB0A3;--tealDeep:#7FD0C6;--onTeal:#F5F5F5;--okMark:#1F1F1F;
  --yellow:#E0A64A;--yellowSoft:#573D17;--magenta:#F06AAE;--bugPath:#116DD2;
  --red:#CF2B35;--redSoft:#2E2021;--ochre:#D0700F;--crate:#3D3127;
  --hatchBg:#2C2C2C;--hatchLn:#4E4E4E;
  --g-blue:#1B3857;--g-orange:#573117;--g-purple:#3C2E57;--g-yellow:#573D17;--g-teal:#174641;--g-tan:#3D3127;--g-pink:#57233E;
  --breakText:#FF6463;--mayFill:#2E2619;--mayLine:#D0700F;--mayText:#FFA257;--repeats:#9A3FCF`;
export const PSTACK = `:root:root{color-scheme:light;${PSTACK_LIGHT};
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
@media (prefers-color-scheme:dark){:root:root:not([data-theme="light"]){color-scheme:dark;${PSTACK_DARK}}}
:root:root[data-theme="dark"]{color-scheme:dark;${PSTACK_DARK}}
h1{font-weight:400;letter-spacing:.02em}
.plate,.card{border:1px solid var(--deep);border-radius:8px;box-shadow:none}
.ledger .sep-l{border-left:1px solid var(--deep)}.ledger tr.tot td{border-top:1px solid var(--deep)}
.pele{--pele-line:var(--ink3);--pele-border:var(--deep);--pele-surface:var(--plate);--pele-surface-alt:var(--shade);--pele-radius:4px}
.pele-flowchart .pele-node>:first-child,.pele-flowchart .pele-node>a>:first-child,.pele-node.pele-state>rect{stroke:var(--deep);stroke-width:1}
.pele .pele-cluster rect{fill:var(--shade);stroke:var(--deep);stroke-width:1}
.pele .pele-cluster>path{stroke:var(--deep);stroke-width:1}
.pele-flowchart .pele-edges,.pele-state .pele-edges{stroke-width:1.4}
.pele-node.new>:first-child,.pele-node.new>a>:first-child{fill:var(--g-teal)}.pele-node.new .pele-label{fill:var(--ink)}
.pele-node.old>:first-child,.pele-node.old>a>:first-child{stroke:var(--ink3)}
.pele-node.soft>:first-child,.pele-node.soft>a>:first-child{fill:var(--g-yellow)}
.pele-node.gate>:first-child,.pele-node.gate>a>:first-child{fill:var(--redSoft);stroke:var(--red);stroke-width:2.5}
.pele-node.gate .pele-label{fill:var(--breakText)}
.pele-node.crate>:first-child,.pele-node.crate>a>:first-child{fill:var(--g-tan)}
.pele-node.blue>rect{fill:var(--g-blue)}.pele-node.orange>rect{fill:var(--g-orange)}.pele-node.purple>rect{fill:var(--g-purple)}
.pele-node.yellow>rect{fill:var(--g-yellow)}.pele-node.teal>rect{fill:var(--g-teal)}.pele-node.tan>rect{fill:var(--g-tan)}.pele-node.pink>rect{fill:var(--g-pink)}
.pele-node.teal .pele-label{fill:var(--ink)}
.pele-node.breaks>rect{fill:var(--redSoft)!important;stroke:var(--red)!important;stroke-width:2.5px!important}
.pele-node.breaks .pele-label{fill:var(--breakText)!important}
.pele-node.mayBreak>rect{fill:var(--mayFill)!important;stroke:var(--mayLine)!important;stroke-width:2.5px!important}
.pele-node.mayBreak .pele-label{fill:var(--mayText)!important}
.pele-node.bugPath>rect{stroke:var(--bugPath)!important;stroke-width:2.5px!important}
.pele-node.repeats>rect{stroke:var(--repeats)!important;stroke-width:2.5px!important;stroke-dasharray:6 3}
.k-may{fill:var(--mayFill);stroke:var(--mayLine)}.k-path{stroke:var(--bugPath)}.k-loop{stroke:var(--repeats)}
.c-plain,.c-soft,.c-shade,.crate,.c-new{stroke:var(--deep);stroke-width:1.2}
.c-new{fill:var(--g-teal)}.on{fill:var(--ink)}.c-soft{fill:var(--g-yellow)}.crate{fill:var(--g-tan)}
.c-gate{fill:var(--redSoft);stroke:var(--red)}
.edge{stroke:var(--ink3);stroke-width:1.6}.head{fill:var(--ink3)}`;

const THEMES = {
    paper: { css: '', font: 'Onest' },
    pstack: { css: PSTACK, font: 'sans-serif' },
    // JetBrains Mono advances 0.6 em on every glyph, Cyrillic included.
    blueprint: { css: BLUEPRINT, font: 'JetBrains Mono', measurer: { width: (text, size) => [...text].length * size * 0.6 } },
};
let theme = THEMES.paper;
export const setTheme = (name) => {
    if (!THEMES[name]) throw new Error(`unknown theme ${name}`);
    theme = THEMES[name];
};

export const SCRIPT = `(function(){
document.querySelectorAll('figure[data-zoom]').forEach(function(fig){
  var box=fig.querySelector('.zbox'),sc=fig.querySelector('.scroll'),nat=+fig.dataset.zoom,min=+fig.dataset.min;
  if(!box||!sc)return;
  function size(w){var view=sc.clientWidth;w=Math.max(view,Math.min(w,nat*3));box.style.width=w+'px';box.style.minWidth='0';box.style.maxWidth='none';}
  function fit(){box.style.width=Math.min(nat,sc.clientWidth)+'px';box.style.minWidth='0';box.style.maxWidth='none';}
  fig.querySelectorAll('.zoom button').forEach(function(b){b.addEventListener('click',function(){
    var cur=box.getBoundingClientRect().width,z=b.dataset.z,mid=(sc.scrollLeft+sc.clientWidth/2)/cur;
    if(z==='fit'){fit();return;}
    size(z==='in'?cur*1.4:cur/1.4);
    sc.scrollLeft=mid*box.getBoundingClientRect().width-sc.clientWidth/2;
  });});
  if(sc.clientWidth<700&&nat>sc.clientWidth*1.2)size(Math.max(min,nat*0.72));
});
"use strict";
var BEAT=1;
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function cl(x){return x<0?0:x>1?1:x;}
function outExpo(p){return p>=1?1:1-Math.pow(2,-10*p);}
function outBack(p){var c=1.2,c3=c+1;return 1+c3*Math.pow(p-1,3)+c*Math.pow(p-1,2);}
function inOut(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;}
function setup(svg){
  var stage=svg.querySelector('.stage');
  var len=+svg.getAttribute('data-len');
  var items=[].slice.call(stage.querySelectorAll('[data-k]')).map(function(el){
    var k=el.getAttribute('data-k');
    var dd=el.getAttribute('data-d');
    var o={el:el,k:k,a:+el.getAttribute('data-a'),d:dd!=null?+dd:(k==='draw'?0.7:k==='ring'?1:k==='move'?1:0.45),z:el.hasAttribute('data-z')?+el.getAttribute('data-z'):Infinity,dy:el.hasAttribute('data-dy')?+el.getAttribute('data-dy'):16,pre:el.getAttribute('data-pre')==='1'};
    if(k==='move'){o.path=svg.querySelector(el.getAttribute('data-path'));o.L=o.path.getTotalLength();}
    if(k==='draw'){el.setAttribute('pathLength','1');el.style.strokeDasharray='1 1';}
    return o;});
  var end=0.3;
  items.forEach(function(o){end=Math.max(end,o.a+o.d+0.3,isFinite(o.z)?o.z+0.6:0);});
  var still=Math.min(len,end);
  function place(o,q){var pt=o.path.getPointAtLength(q*o.L);o.el.style.transform='translate('+pt.x+'px,'+pt.y+'px)';}
  function render(t){
    stage.style.opacity=t<0.3?t/0.3:1;
    for(var i=0;i<items.length;i++){
      var o=items[i],el=o.el,k=o.k;
      if(t<o.a){
        if(k==='out'){el.style.opacity=1;el.style.transform='none';}
        else if(k==='move'&&o.pre){place(o,0);el.style.opacity=1;}
        else el.style.opacity=0;
        continue;}
      var p=cl((t-o.a)/o.d),zf=t>=o.z?1-cl((t-o.z)/0.3):1;
      if(k==='fade'){el.style.opacity=outExpo(p)*zf;}
      else if(k==='pop'){el.style.opacity=cl(p*3)*zf;el.style.transform='scale('+(0.6+0.4*outBack(p))+')';}
      else if(k==='draw'){el.style.strokeDashoffset=1-outExpo(p);el.style.opacity=zf;}
      else if(k==='out'){var e=outExpo(p);el.style.opacity=1-e;el.style.transform='translateY('+(o.dy*e)+'px)';}
      else if(k==='ring'){el.style.opacity=p>=1?0:0.95*(1-p);el.style.transform='scale('+(1+0.12*outExpo(p))+')';}
      else if(k==='move'){place(o,inOut(p));el.style.opacity=zf*(o.pre?1:cl(p/0.08));}
      else if(k==='blink'){if(t<o.z){el.style.opacity=0.3+0.7*(0.5+0.5*Math.cos(Math.PI*2*(t-o.a)));}else{el.style.opacity=zf;}}
    }
  }
  render(still);
  var raf=0,t0=0,played=false;
  var figure=svg.closest('figure');
  var btn=figure?figure.querySelector('.replay'):null;
  function frame(now){
    var t=(now-t0)/1000/BEAT;
    if(t>=still){render(still);if(btn)btn.disabled=false;return;}
    render(t);raf=requestAnimationFrame(frame);
  }
  function play(){
    cancelAnimationFrame(raf);
    if(btn)btn.disabled=true;
    t0=performance.now();
    raf=requestAnimationFrame(frame);
  }
  if(btn)btn.addEventListener('click',play);
  if(reduce)return;
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting&&!played){played=true;io.disconnect();setTimeout(play,1500);}});
    },{threshold:0.35});
    io.observe(svg);
  }
}
[].forEach.call(document.querySelectorAll('svg.film'),setup);
})();`;

export const HATCH_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="pf-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="8" height="8" class="hatch-bg"/>
      <line x1="0" y1="0" x2="0" y2="8" class="hatch-ln"/>
    </pattern>
  </defs>
</svg>`;

export const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">`;

export const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const cut = (text, length) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);
export const fit = (text, width, size = 13) => {
    const unit = size / 13;
    const wide = [...text].reduce((sum, letter) => sum + ((/[A-ZА-ЯЁ0-9_@#%&MWmw]/.test(letter) ? 9 : /[а-яё]/.test(letter) ? 7.7 : 6.8) * unit), 0);
    return wide > width ? `textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
};
export const A = (k, a, d, z, x) => `data-k="${k}" data-a="${a}"${d != null ? ` data-d="${d}"` : ''}${z != null ? ` data-z="${z}"` : ''}${x ? ` ${x}` : ''}`;
export const T = (x, y, s, c, an, extra) => `<text x="${x}" y="${y}" class="${c || 't'}" text-anchor="${an || 'start'}" ${extra || ''}>${esc(s)}</text>`;
export const R = (x, y, w, h, c, rx, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx == null ? 10 : rx}" class="${c}" ${extra || ''}/>`;
export const G = (extra, inner) => `<g ${extra || ''}>${inner}</g>`;
export const L = (x1, y1, x2, y2, c) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${c}"/>`;

const BOX_CLASS = { plain: 'c-plain', new: 'c-new', old: 'c-old', soft: 'c-soft', gate: 'c-gate', crate: 'crate' };
const TITLE_CLASS = { plain: 'm', new: 'm on', old: 'm dim', soft: 'm', gate: 'm', crate: 'm' };
const LINE_CLASS = { plain: 's', new: 's on', old: 's dim', soft: 's', gate: 's', crate: 'ms' };

export function node(x, y, w, h, title, lines = [], kind = 'plain', anim) {
    const rows = lines.length;
    const total = 18 + rows * 15;
    const top = y + (h - total) / 2 + 14;
    let inner = R(x, y, w, h, BOX_CLASS[kind], kind === 'crate' ? 6 : 10);
    if (kind === 'crate') inner += L(x, y + 11, x + w, y + 11, 'lid');
    inner += T(x + w / 2, top, title, TITLE_CLASS[kind], 'middle', fit(title, w - 16, 14));
    lines.forEach((line, index) => {
        inner += T(x + w / 2, top + 17 + index * 15, line, LINE_CLASS[kind], 'middle', fit(line, w - 14));
    });
    return G(anim, inner);
}
export const frame = (x, y, w, h, title, anim, cls = 'c-shade') => G(anim, R(x, y, w, h, cls, 10) + L(x, y + 30, x + w, y + 30, 'lid') + T(x + 12, y + 20.5, title, 'm', 'start', fit(title, w - 24, 14)));
export const chip2 = (x, y, w, h, name, desc, c, anim) => G(anim, R(x, y, w, h, c || 'chip', 8) + T(x + w / 2, y + 17, name, 'm', 'middle', fit(name, w - 12, 14)) + T(x + w / 2, y + 32, desc, 'ms', 'middle', fit(desc, w - 12, 12)));
export const chip = (x, y, w, h, label, c, tc, anim) => G(anim, R(x, y, w, h, c || 'chip', 8) + T(x + w / 2, y + h / 2 + 4.5, label, tc || 'ms', 'middle', fit(label, w - 12, 12)));
export const pill = (cx, cy, label, c, tc, anim) => {
    const w = Math.round([...label].length * 7.4 + 26);
    return G(anim, R(cx - w / 2, cy - 13, w, 26, c, 13) + T(cx, cy + 4.5, label, tc, 'middle'));
};
export const ok = (cx, cy, anim) => G(anim, `<circle cx="${cx}" cy="${cy}" r="11" class="okc"/><path d="M${cx - 5},${cy + 0.5} l3.6,3.8 l6.6,-7.6" class="okm"/>`);
export const num = (cx, cy, n, anim) => G(anim, `<circle cx="${cx}" cy="${cy}" r="12" class="num"/>` + T(cx, cy + 4.5, String(n), 'numt', 'middle'));
export const ring = (x, y, w, h, c, a, d) => R(x - 2, y - 2, w + 4, h + 4, `ring ${c}`, 12, A('ring', a, d == null ? 1 : d));
export const edge = (d, c, a, dur) => `<path d="${d}" class="edge ${c || ''}" ${a == null ? '' : A('draw', a, dur == null ? 0.7 : dur)}/>`;
export const head = (x, y, dir, c, anim) => {
    const points = {
        r: [[x - 11, y - 6.5], [x, y], [x - 11, y + 6.5]],
        l: [[x + 11, y - 6.5], [x, y], [x + 11, y + 6.5]],
        d: [[x - 6.5, y - 11], [x, y], [x + 6.5, y - 11]],
        u: [[x - 6.5, y + 11], [x, y], [x + 6.5, y + 11]],
    }[dir];
    return `<polygon points="${points.map((point) => point.join(',')).join(' ')}" class="head ${c || ''}" ${anim || ''}/>`;
};
export const arrow = (d, endX, endY, dir, c, a, dur) => edge(d, c, a, dur) + head(endX, endY, dir, c, a == null ? '' : A('pop', a + (dur == null ? 0.7 : dur)));
export const flag = (x, y, anim) => G(anim, L(x, y, x, y + 22, 'flagp') + `<path d="M${x},${y} L${x + 15},${y + 5.5} L${x},${y + 11} Z" class="flagf"/>`);
export const bubble = (x, y, w, h, label, anim) =>
    G(anim, `<path d="M${x + 16},${y + h - 2} L${x + 10},${y + h + 10} L${x + 30},${y + h - 2}" class="bubble"/>` + R(x, y, w, h, 'bubble', h / 2) + T(x + w / 2, y + h / 2 + 5, label, 't', 'middle'));
export const lane = (y, title, sub, width, anim) => G(anim, T(16, y - 3, title, 'lane-t') + (sub ? T(16, y + 16, sub, 'lane-s') : '')) + (width ? '' : '');
export const sep = (y, width) => L(12, y, width - 12, y, 'sep');
export const band = (x, y, w, title) => R(x, y, w, 32, 'hl', 10) + R(x, y, w, 32, 'seg', 10) + T(x + w / 2, y + 21, title, 't', 'middle');

export const KEY_SHAPES = {
    plain: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-plain"/>',
    new: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-new"/>',
    old: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-old"/>',
    soft: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-soft"/>',
    gate: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-gate"/>',
    crate: '<rect x="1" y="1" width="28" height="16" rx="3" class="crate"/><line x1="1" y1="6" x2="29" y2="6" class="lid"/>',
    add: '<rect x="1" y="2" width="28" height="14" rx="7" class="pill-add"/>',
    brk: '<rect x="1" y="2" width="28" height="14" rx="7" class="pill-brk"/>',
    okPill: '<rect x="1" y="2" width="28" height="14" rx="7" class="pill-ok"/>',
    chip: '<rect x="1" y="2" width="28" height="14" rx="7" class="chip"/>',
    mark: '<rect x="1" y="1" width="28" height="16" rx="4" class="chip-mark"/>',
    flag: '<line x1="8" y1="1" x2="8" y2="17" class="flagp"/><path d="M8,1 L23,6 L8,11 Z" class="flagf"/>',
    edge: '<path d="M2,9 H22" class="edge"/><polygon points="19,4 28,9 19,14" class="head"/>',
    soft_edge: '<path d="M2,9 H22" class="edge soft"/><polygon points="19,4 28,9 19,14" class="head soft"/>',
    breaks: '<rect x="1" y="1" width="28" height="16" rx="4" class="c-gate"/>',
    mayBreak: '<rect x="1" y="1" width="28" height="16" rx="4" class="k-may"/>',
    bugPath: '<rect x="1" y="1" width="28" height="16" rx="4" class="k-path"/>',
    repeats: '<rect x="1" y="1" width="28" height="16" rx="4" class="k-loop"/>',
};
export const keys = (items) => items.map(([shape, text]) => `<span class="key"><svg width="30" height="18" aria-hidden="true">${KEY_SHAPES[shape] ?? shape}</svg>${esc(text)}</span>`).join('\n    ');

const SHAPE_OF_CLASS = { 'c-plain': 'plain', 'c-new': 'new', 'c-old': 'old', 'c-soft': 'soft', 'c-gate': 'gate', crate: 'crate', 'pill-add': 'add', 'pill-brk': 'brk', 'pill-ok': 'okPill', 'chip-mark': 'mark', flagf: 'flag' };
const PELE_KINDS = ['new', 'old', 'soft', 'gate', 'crate', 'breaks', 'mayBreak', 'bugPath', 'repeats'];
const usedShapes = (html) => {
    const used = new Set();
    for (const [, value] of html.matchAll(/class="([^"]*)"/g)) {
        const tokens = value.split(/\s+/);
        if (tokens.includes('pele-node')) {
            const kinds = tokens.filter((token) => PELE_KINDS.includes(token));
            if (kinds.length) kinds.forEach((kind) => used.add(kind));
            else if (!tokens.some((token) => /^pele-state-(start|end)$/.test(token))) used.add('plain');
        } else if (tokens.includes('edge') && tokens.includes('soft')) used.add('soft_edge');
        else tokens.forEach((token) => SHAPE_OF_CLASS[token] && used.add(SHAPE_OF_CLASS[token]));
    }
    return used;
};
// A legend given as { shape: text } must match the page exactly.
const legendOf = (named, html) => {
    const used = usedShapes(html);
    const missing = [...used].filter((shape) => !(shape in named));
    const extra = Object.keys(named).filter((shape) => !used.has(shape));
    if (missing.length || extra.length) throw new Error(`legend: not named ${missing.join(', ') || '-'}; named but not drawn ${extra.join(', ') || '-'}`);
    return keys(Object.entries(named));
};

export const labels = { replay: '↺ replay', scroll: '← scroll the figure →', table: '← scroll the table →', fit: 'fit', zoomIn: 'zoom in', zoomOut: 'zoom out' };
const zoomTools = () => `<span class="zoom"><button type="button" data-z="out" aria-label="${esc(labels.zoomOut)}">−</button><button type="button" data-z="fit">${esc(labels.fit)}</button><button type="button" data-z="in" aria-label="${esc(labels.zoomIn)}">+</button></span>`;
export const setLabels = (next) => Object.assign(labels, next);

export function film({ inner, width, height, length, label, caption, minWidth }) {
    const min = minWidth ?? Math.min(width, 980);
    return `<figure class="plate" data-zoom="${Math.round(width)}" data-min="${min}">
    <div class="scroll"><div class="zbox" style="min-width:${min}px;max-width:${Math.round(width * 1.15)}px;margin:0 auto"><svg class="film" viewBox="0 0 ${width} ${height}" data-len="${length}" role="img" aria-label="${esc(label)}"><g class="stage">${inner}</g></svg></div></div>
    <div class="tools"><span class="hint">${esc(labels.scroll)}</span>${zoomTools()}<button class="replay" type="button">${esc(labels.replay)}</button></div>
    ${caption ? `<figcaption>${caption}</figcaption>` : ''}
  </figure>`;
}

export const money = (v) => (v < 0 ? '−' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// Reconciliation table. rows: a phase title string, or { n, event (html), d: [delta per account], owed, gate }.
// Every row must net to zero; the held column is the running sum of accounts[hold].
export function ledger({ accounts, hold, rows, labels = {}, note }) {
    const lab = { n: '#', event: 'event', held: 'held', owed: 'owed', check: 'check', total: 'total', ...labels };
    const cols = accounts.length + 5;
    const sums = accounts.map(() => 0);
    let held = 0, owed = 0;
    const cell = (v) => `<td class="n ${v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero'}">${v ? (v > 0 ? '+' : '') + money(v) : '·'}</td>`;
    const check = (a, b) => `<td class="n sep-l">${money(a)}</td><td class="n">${money(b)}</td><td class="ok${a === b ? '' : ' bad'}">${a === b ? '✓' : '✗'}</td>`;
    const body = rows.map((r) => {
        if (typeof r === 'string') return `<tr class="ph"><td colspan="${cols}">${esc(r)}</td></tr>`;
        if (r.d.length !== accounts.length) throw new Error(`ledger row ${r.n}: ${r.d.length} deltas for ${accounts.length} accounts`);
        const net = r.d.reduce((a, b) => a + b, 0);
        if (net !== 0) throw new Error(`ledger row ${r.n} nets ${net}, not 0`);
        r.d.forEach((v, i) => { sums[i] += v; });
        held += r.d[hold];
        owed = r.owed;
        return `<tr${r.gate ? ' class="gate"' : ''}><td class="n">${r.n}</td><td>${r.event}</td>${r.d.map(cell).join('')}${check(held, owed)}</tr>`;
    });
    const head = `<tr><th>${esc(lab.n)}</th><th>${esc(lab.event)}</th>${accounts.map((a) => `<th>${esc(a)}</th>`).join('')}<th class="sep-l">${esc(lab.held)}</th><th>${esc(lab.owed)}</th><th>${esc(lab.check)}</th></tr>`;
    const total = `<tr class="tot"><td></td><td>${esc(lab.total)}</td>${sums.map(cell).join('')}${check(held, owed)}</tr>`;
    return `<div class="plate"><div class="scroll"><table class="ledger" style="min-width:${300 + accounts.length * 100}px">
<thead>${head}</thead>
<tbody>${body.join('\n')}
${total}
</tbody></table></div>${note ? `\n<p class="note">${note}</p>` : ''}</div>`;
}

// Mermaid text → static SVG via Pele, rendered at build time (no runtime script).
// Flowchart nodes take the paper kinds through `class X new` or `X:::new`: new, old, soft, gate, crate.
const PAPER_KINDS = ['new', 'old', 'soft', 'gate', 'crate'];
export function mermaid(src, { label, caption, minWidth, ...options } = {}) {
    let text = src.trim();
    if (/^(flowchart|graph)\b/.test(text)) {
        const [first, ...rest] = text.split('\n');
        const used = PAPER_KINDS.filter((k) => new RegExp(`(:::${k}\\b|^\\s*class\\s+[^\\n]*\\s${k}\\s*$)`, 'm').test(text));
        text = [first, ...used.map((k) => `  classDef ${k} stroke-width:2px`), ...rest].join('\n');
    }
    const { font, measurer } = theme;
    const { svg, width } = peleRender(text, { fontFamily: font, ...(measurer && { measurer }), ...options });
    const labelled = label ? svg.replace('<svg ', `<svg aria-label="${esc(label)}" `) : svg;
    const w = Math.round(width);
    const min = minWidth ?? Math.min(w, 760);
    return `<figure class="plate" data-zoom="${w}" data-min="${min}">
    <div class="scroll"><div class="zbox" style="min-width:${min}px;max-width:${w}px;margin:0 auto">${labelled}</div></div>
    <div class="tools"><span class="hint">${esc(labels.scroll)}</span>${zoomTools()}</div>
    ${caption ? `<figcaption>${caption}</figcaption>` : ''}
  </figure>`;
}

// Model → checked statechart. Bounded search over every reachable state, so the chart cannot
// disagree with the model. Rules are predicates that must hold; only safety rules, no liveness.
export function statechart({ init, actions, rules = {}, state, step, group, limit = 20000 }, figure = {}) {
    const text = (value, where) => {
        if (typeof value !== 'string' || !value || /\bundefined\b|\bNaN\b|\[object Object\]/.test(value)) throw new Error(`${where} returned ${JSON.stringify(value)}`);
        if (/[;#\n]|-->|%%/.test(value)) throw new Error(`${where} label breaks Mermaid: ${value}`);
        return value;
    };
    const nameOf = (vars) => text(state(vars), 'state()');
    const stepOf = (action) => text(step(action), `step(${action})`);
    const seen = new Map([[JSON.stringify(init), { vars: init, prev: null, action: null }]]);
    const queue = [init], edges = [], first = new Map(), broken = new Map(), total = new Map();
    for (let i = 0; i < queue.length; i++) {
        if (seen.size > limit) throw new Error(`model exceeds ${limit} states: make it smaller or raise limit`);
        const vars = queue[i], label = nameOf(vars);
        total.set(label, (total.get(label) ?? 0) + 1);
        const failed = Object.entries(rules).filter(([, holds]) => !holds(vars)).map(([rule]) => rule);
        if (failed.length) broken.set(label, (broken.get(label) ?? 0) + 1);
        failed.forEach((rule) => first.has(rule) || first.set(rule, vars));
        for (const [action, next] of Object.entries(actions)) {
            for (const to of [next(vars)].flat().filter(Boolean)) {
                edges.push({ from: vars, to, action });
                const key = JSON.stringify(to);
                if (!seen.has(key)) { seen.set(key, { vars: to, prev: vars, action }); queue.push(to); }
            }
        }
    }
    const pathTo = (vars) => {
        const path = [];
        for (let at = seen.get(JSON.stringify(vars)); at.prev; at = seen.get(JSON.stringify(at.prev))) path.unshift({ from: at.prev, to: at.vars, action: at.action });
        return path;
    };
    const edgeKey = (e) => `${nameOf(e.from)}\n${nameOf(e.to)}\n${e.action}`;
    const tags = new Map(), onPath = new Set();
    const bugs = [...first].map(([rule, end], index) => {
        const path = pathTo(end);
        path.forEach((e, at) => {
            if (nameOf(e.from) === nameOf(e.to)) throw new Error(`step ${e.action} on the path to rule "${rule}" leaves the label "${nameOf(e.to)}": put what it changes into state()`);
            const tag = `${first.size > 1 ? String.fromCharCode(65 + index) : ''}${at + 1}`;
            tags.set(edgeKey(e), [...(tags.get(edgeKey(e)) ?? []), tag]);
            onPath.add(nameOf(e.from));
        });
        return { rule, end: nameOf(end), path: path.map((e) => stepOf(e.action)) };
    });
    const ids = new Map();
    const id = (label) => { if (!ids.has(label)) ids.set(label, `s${ids.size}`); return ids.get(label); };
    const lines = ['stateDiagram-v2', `  [*] --> ${id(nameOf(init))}`], drawn = new Set();
    for (const e of edges) {
        const key = edgeKey(e);
        if (drawn.has(key) || nameOf(e.from) === nameOf(e.to)) continue;
        drawn.add(key);
        const tag = tags.get(key);
        lines.push(`  ${id(nameOf(e.from))} --> ${id(nameOf(e.to))}: ${tag ? `${tag.join(' ')}. ` : ''}${stepOf(e.action)}`);
    }
    for (const [label, sid] of ids) lines.push(`  ${sid}: ${label}`);
    if (group) for (const { vars } of seen.values()) { const kind = group(vars); if (kind) lines.push(`  class ${id(nameOf(vars))} ${kind}`); }
    for (const label of onPath) if (!broken.has(label)) lines.push(`  class ${id(label)} bugPath`);
    for (const [label, count] of broken) lines.push(`  class ${id(label)} ${count === total.get(label) ? 'breaks' : 'mayBreak'}`);
    const mmd = [...new Set(lines)].join('\n');
    return { figure: mermaid(mmd, figure), mmd, states: seen.size, drawn: ids.size, bugs };
}

export const section = (n, title, body) => `<section>
  <h2><span class="n">${n}</span>${title}</h2>
  ${body}
</section>`;

export function page({ title, h1, lede, keys: named, sections, standalone = true, lang = 'en', meta = '' }) {
    const legend = named && typeof named === 'object' ? legendOf(named, sections.join('\n')) : named;
    const style = STYLE + (theme.css ? `\n${theme.css}` : '');
    const body = `${HATCH_DEFS}

<div class="wrap">
<header>
  <h1>${h1 ?? title}</h1>
  ${lede ? `<p class="lede">${lede}</p>` : ''}
  ${legend ? `<div class="keys" aria-label="Legend">\n    ${legend}\n  </div>` : ''}
</header>

${sections.join('\n\n')}
</div>

<script>
${SCRIPT}
</script>`;
    if (!standalone) return `<title>${esc(title)}</title>\n${meta}\n${FONTS}\n<style>\n${style}\n</style>\n${body}\n`;
    return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${meta}
${FONTS}
<style>
${style}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}
