/* ════════════════════════════════════════════════════════
   DAX SVG Studio v6 — المتحكم الرئيسي
   ════════════════════════════════════════════════════════ */

/* ── مساعدات مشتركة (تُستخدم في ملفات الشارت) ── */
window._s = s => String(s||'').replace(/[<>"'&]/g, c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
window._f = n => { n=+n; if(isNaN(n))return'0'; if(n>=1e6)return(n/1e6).toFixed(1)+'M'; if(n>=1e3)return Math.round(n/1e3)+'K'; return Math.round(n).toLocaleString(); };
window._kpi = (c,tot,x) => !c.showKPI?'' : `<rect x="${x}" y="36" width="176" height="58" rx="10" fill="${c.ts}" fill-opacity=".07" stroke="${c.ts}" stroke-opacity=".12" stroke-width="1"/><text x="${x+12}" y="60" font-size="9" fill="${c.ts}" font-weight="700">TOTAL</text><text x="${x+12}" y="85" font-size="21" font-weight="900" fill="${c.c1}">${_f(tot)} ${c.cur}</text>`;
window._head = (c, animCSS, extra='') => {
  const {W,H,bg,c1,c2,font,tSz,tCol,tWt,title,cr} = c;
  const bgVal = bg==='transparent'?'transparent':bg;
  const crEl = cr>0 ? `<rect width="${W}" height="${H}" rx="${cr}" fill="${bgVal}"/>` : '';
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' style='font-family:${font};background:${cr>0?'transparent':bgVal};'>
<defs>
  <linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/></linearGradient>
  <linearGradient id='g2' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='${c1}' stop-opacity='.28'/><stop offset='100%' stop-color='${c1}' stop-opacity='0'/></linearGradient>
  <filter id='gf'><feGaussianBlur stdDeviation='5' result='b'/><feMerge><feMergeNode in='b'/><feMergeNode in='SourceGraphic'/></feMerge></filter>
  ${extra}
</defs>
<style>text{font-family:${font};}${animCSS}</style>
${crEl}
<text x='${c.titleX||40}' y='${c.titleY||Math.round(40+tSz*.85)}' font-size='${tSz}' font-weight='${tWt}' fill='${tCol}'>${_s(title)}</text>`;
};

/* ── ثوابت ── */
const CHARTS = [
  window.ChartBar, window.ChartColumn, window.ChartLine, window.ChartArea,
  window.ChartPie, window.ChartDonut, window.ChartKPI, window.ChartGauge,
  window.ChartRadar, window.ChartScatter, window.ChartFunnel, window.ChartWaterfall,
].filter(Boolean);

const CHART_MAP = {};
CHARTS.forEach(c => CHART_MAP[c.id] = c);

const THEMES = [
  {id:'corp',lb:'Corporate',bg:'transparent',c1:'#2563EB',c2:'#7C3AED',tm:'#1E293B',ts:'#64748B',strip:'linear-gradient(135deg,#2563EB,#7C3AED)'},
  {id:'neon',lb:'Neon',bg:'#060810',c1:'#00E5FF',c2:'#FF00FF',tm:'#FFFFFF',ts:'#8B949E',strip:'linear-gradient(135deg,#00E5FF,#FF00FF)'},
  {id:'dark',lb:'Dark Pro',bg:'#0F172A',c1:'#3B82F6',c2:'#6366F1',tm:'#F8FAFC',ts:'#94A3B8',strip:'linear-gradient(135deg,#3B82F6,#6366F1)'},
  {id:'glass',lb:'Glass',bg:'rgba(15,23,42,.9)',c1:'#60A5FA',c2:'#C4B5FD',tm:'#FFFFFF',ts:'#CBD5E1',strip:'linear-gradient(135deg,#60A5FA,#C4B5FD)'},
  {id:'cyber',lb:'Cyberpunk',bg:'#0D0221',c1:'#FFEA00',c2:'#FF0090',tm:'#FFFFFF',ts:'#FF0090',strip:'linear-gradient(135deg,#FFEA00,#FF0090)'},
  {id:'ocean',lb:'Ocean',bg:'#0C4A6E',c1:'#0EA5E9',c2:'#06B6D4',tm:'#E0F2FE',ts:'#7DD3FC',strip:'linear-gradient(135deg,#0EA5E9,#06B6D4)'},
  {id:'sunset',lb:'Sunset',bg:'#1C1917',c1:'#F97316',c2:'#EF4444',tm:'#FEF3C7',ts:'#FCD34D',strip:'linear-gradient(135deg,#F97316,#EF4444)'},
  {id:'min',lb:'Minimal',bg:'#FFFFFF',c1:'#18181B',c2:'#52525B',tm:'#09090B',ts:'#71717A',strip:'linear-gradient(135deg,#18181B,#52525B)'},
];

const PAL1 = ['#2563EB','#0EA5E9','#10B981','#F59E0B','#EF4444','#EC4899','#8B5CF6','#06B6D4','#0F172A','#64748B'];
const PAL2 = ['#7C3AED','#6366F1','#F97316','#EF4444','#10B981','#0EA5E9','#EC4899','#A78BFA','#FFEA00','#94A3B8'];
const BGP  = ['#0F172A','#060810','#1C1917','#0D0221','#0C4A6E','#1E1B4B','#111827','#18181B'];

const ANIMS_ALL = [
  {id:'comet',    ic:'☄️', lb:'Comet Trail'},
  {id:'fillBar',  ic:'▶',  lb:'Fill Bar'},
  {id:'drawLine', ic:'✏️',lb:'Draw Line'},
  {id:'fadeUp',   ic:'↑',  lb:'Fade Up'},
  {id:'fadeIn',   ic:'◎',  lb:'Fade In'},
  {id:'scaleIn',  ic:'⊕',  lb:'Scale In'},
  {id:'slideRight',ic:'→', lb:'Slide Right'},
  {id:'bounceIn', ic:'⚡', lb:'Bounce In'},
  {id:'elastic',  ic:'〜',lb:'Elastic'},
  {id:'rotateIn', ic:'↻',  lb:'Rotate In'},
  {id:'pulsate',  ic:'○',  lb:'Pulsate'},
  {id:'sequential',ic:'⋯',lb:'Sequential'},
  {id:'fillGauge',ic:'⏱',  lb:'Gauge Fill'},
];

/* ── حالة التطبيق ── */
const S = {
  step:0, TOTAL:9,
  name:'',
  chart:'bar', theme:'corp',
  c1:'#2563EB', c2:'#7C3AED',
  bgMode:'transparent', bgSolid:'#0F172A',
  gradDir:'to bottom right', bgCustom:'',
  anim:'comet', cur:'JOD',
  data:[], dax:'', svg:'',
};

/* ── الأمان ── */
const Sec = {
  i:(s,n=200) => String(s||'').slice(0,n).replace(/[<>"'`]/g,''),
  n:(v,a,b,fb) => { const x=parseFloat(v); return isNaN(x)?fb:Math.min(Math.max(x,a),b); },
  c:(s) => { const v=String(s||'').trim(); return /^(#[0-9A-Fa-f]{3,8}|rgba?\([^)]+\)|transparent|none)$/.test(v)?v:'#2563EB'; },
};

/* ── مساعدات DOM ── */
const $ = id => document.getElementById(id);
const V = id => ($( id)||{}).value||'';
const C = id => ($( id)||{}).checked!==false;
const sN = (id,a,b,fb) => Sec.n(V(id),a,b,fb);

/* ── حل الخلفية ── */
function resolveBG() {
  const m=S.bgMode;
  if(m==='transparent') return 'transparent';
  if(m==='solid') return Sec.c(S.bgSolid);
  if(m==='gradient') return `linear-gradient(${S.gradDir},${V('gradC1')||S.gradC1||'#0F172A'},${V('gradC2')||S.gradC2||'#1E1B4B'})`;
  if(m==='dark') return '#0F172A';
  if(m==='mesh') return `radial-gradient(ellipse at 20% 30%,${S.c1}22 0%,transparent 55%),radial-gradient(ellipse at 80% 70%,${S.c2}18 0%,transparent 55%),#0a0d1a`;
  if(m==='custom') return V('bgCustom')||'transparent';
  return 'transparent';
}

/* ── بناء السياق ── */
function ctx() {
  const t = THEMES.find(x=>x.id===S.theme)||THEMES[0];
  return {
    W: sN('cW',400,3000,1150), H: sN('cH',200,2000,610),
    dur: sN('animDur',200,5000,1200), stagger: sN('staggerMs',0,400,100)/1000,
    c1:S.c1, c2:S.c2, bg:resolveBG(),
    tm:t.tm, ts:t.ts,
    font: V('fontFam')||"'Segoe UI',sans-serif",
    tSz: sN('titleSz',16,52,34), tCol:Sec.c(V('titleCol')||'#1E293B'), tWt: V('titleWt')||'900',
    xSz: sN('xSz',8,20,11), xCol: Sec.c(V('xCol')||'#64748B'),
    dlSz: sN('dlSz',8,22,12), dlCol: Sec.c(V('dlCol')||'#1E293B'),
    cr: sN('cornerR',0,40,0),
    title: _s(V('chTitle')||'Chart'),
    titleX: Math.max(0, parseInt(V('titleX')||'40')),
    titleY: Math.max(10, parseInt(V('titleY')||'60')),
    data: S.data.filter(r=>r.label&&+r.val),
    showGrid:C('showGrid'), showPts:C('showPts'), showKPI:C('showKPI'),
    tips:C('tips'), anim:S.anim, cur:S.cur, chartType:S.chart,
  };
}

/* ── توليد SVG ── */
function genSVG() {
  const c = ctx();
  const ch = CHART_MAP[S.chart];
  if (!ch) return '';
  try { return ch.renderSVG(c); } catch(e) { console.warn('SVG error:', e); return ch._empty(c); }
}

/* ── توليد DAX ── */
function genDAX() {
  const c = ctx();
  const ch = CHART_MAP[S.chart];
  if (!ch) return '';
  const opts = {
    measureName: Sec.i(V('msrN'),100)||'My_Chart',
    tableName:   Sec.i(V('tblN'),100)||'Master',
    xField:      Sec.i(V('xFld'),100)||'[Month Name]',
    yMeasure:    Sec.i(V('yMsr'),100)||'[Total Sales]',
    y2Msr:       Sec.i(V('y2Msr'),100),
    topN:        sN('topN',1,100,6),
    dur:         c.dur,
    isbl:        C('isbl'),
    topNF:       C('topNF'),
    daxCmt:      Sec.i(V('daxCmt'),200),
  };
  try { return ch.generateDAX(c, opts); }
  catch(e) { console.warn('DAX error:', e); return `-- خطأ في توليد الكود: ${e.message}`; }
}

/* ── تحديث مباشر ── */
let _t = null;
function liveUpdate() {
  clearTimeout(_t);
  _t = setTimeout(() => {
    try {
      const svg = genSVG(); S.svg = svg;
      const out = $('svgOutput');
      if (out) {
        out.innerHTML = svg;
        const el = out.querySelector('svg');
        if (el) {
          el.classList.remove('chart-anim'); void el.offsetWidth; el.classList.add('chart-anim');
          // Apply background to wrapper so it shows even for SVGs with transparent bg
          const svgBg = el.style.background || el.getAttribute('style')?.match(/background:([^;]+)/)?.[1] || 'transparent';
          const wrap = $('svgWrap');
          if (wrap) wrap.style.background = svgBg === 'transparent' ? '' : svgBg;
        }
      }
      const dax = genDAX(); S.dax = dax;
      const daxOut = $('daxOut'); if (daxOut) daxOut.innerHTML = hlDAX(_s(dax));
      const srcOut = $('srcOut'); if (srcOut) srcOut.textContent = svg;
      updateBGPreview();
    } catch(e) { console.warn('Update error:', e); }
  }, 80);
}

/* ── تمييز DAX ── */
function hlDAX(c) {
  return c
    .replace(/--[^\n]*/g, m=>`<span class="cmt">${m}</span>`)
    .replace(/\b(VAR|RETURN|FILTER|ADDCOLUMNS|CONCATENATEX|SUMMARIZE|TOPN|MAXX|MINX|SUMX|COUNTROWS|RANKX|VALUES|CALCULATE|DIVIDE|FORMAT|IF|NOT|ISBLANK|LEFT|LEN|MOD|SWITCH|ASC|DESC|DENSE|AND|OR|MIN|MAX|PI|COS|SIN|ABS|BLANK)\b/g, m=>`<span class="kw">${m}</span>`)
    .replace(/"([^"]*)"/g, m=>`<span class="str">${m}</span>`)
    .replace(/#[0-9A-Fa-f]{6,8}/g, m=>`<span class="hex" style="color:${m.substring(0,7)}">${m}</span>`)
    .replace(/\b(\d+\.?\d*)\b/g, m=>`<span class="num">${m}</span>`);
}

/* ════════════════════════ بناء الواجهة ════════════════════════ */
function buildChartGrid() {
  $('ctGrid').innerHTML = CHARTS.map(c =>
    `<div class="oc${c.id===S.chart?' sel':''}" onclick="selChart('${c.id}',this)">
      <div class="chk"><svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg></div>
      <span class="oi">${c.icon}</span>
      <div class="ol">${c.label}</div>
      <div class="os">${c.sub}</div>
    </div>`).join('');
}

function buildThemeGrid() {
  $('thGrid').innerHTML = THEMES.map(t =>
    `<div class="topt${t.id===S.theme?' sel':''}" onclick="selTheme('${t.id}',this)">
      <div class="tstrip" style="background:${t.strip}"></div>
      <div class="tnm">${t.lb}</div>
    </div>`).join('');
}

function buildColorGrids() {
  const mk = (arr, sel, fn) => arr.map(c =>
    `<div class="csw${c===sel?' a':''}" style="background:${c}" onclick="${fn}('${c}',this)" title="${c}"></div>`
  ).join('');
  $('cp1').innerHTML = mk(PAL1,S.c1,'selC1') + `<div class="csc${!PAL1.includes(S.c1)?' a':''}" title="Custom"><input type="color" value="${S.c1}" oninput="selC1(this.value,this.parentElement)"></div>`;
  $('cp2').innerHTML = mk(PAL2,S.c2,'selC2') + `<div class="csc${!PAL2.includes(S.c2)?' a':''}" title="Custom"><input type="color" value="${S.c2}" oninput="selC2(this.value,this.parentElement)"></div>`;
  updateChips();
}

function buildBGColors() {
  if (!$('bgcp')) return;
  $('bgcp').innerHTML = BGP.map(c =>
    `<div class="csw${c===S.bgSolid?' a':''}" style="background:${c}" onclick="selBgColor('${c}',this)"></div>`
  ).join('') + `<div class="csc" title="Custom BG"><input type="color" value="${S.bgSolid}" onchange="selBgColor(this.value,this.parentElement)"></div>`;
}

function buildAnimGrid() {
  const ch = CHART_MAP[S.chart];
  const compatible = ch ? ch.anims : ANIMS_ALL.map(a=>a.id);
  $('animGrid').innerHTML = ANIMS_ALL.map(a => {
    const ok = compatible.includes(a.id);
    const isSel = a.id===S.anim;
    if (!isSel && !ok && S.anim !== a.id) {
      // أنيميشن غير متوافق — اعرضه باهتاً
      return `<div class="oc" style="opacity:.4" title="غير متوافق مع هذا الشارت">
        <span class="oi">${a.ic}</span><div class="ol">${a.lb}</div><div class="os">غير متاح</div>
      </div>`;
    }
    return `<div class="oc${isSel?' sel':''}" onclick="selAnim('${a.id}',this)">
      <div class="chk"><svg viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3"/></svg></div>
      <span class="oi">${a.ic}</span><div class="ol">${a.lb}</div>
    </div>`;
  }).join('');
}

function updateChips() {
  const c1=$('chip1'),c2=$('chip2');
  if(c1){c1.style.background=S.c1;$('c1hex').textContent=S.c1;}
  if(c2){c2.style.background=S.c2;$('c2hex').textContent=S.c2;}
}

function buildDots() {
  const d=$('dots'); if(!d)return;
  d.innerHTML = Array.from({length:S.TOTAL},(_,i) =>
    `<div class="dot${i===S.step?' on':i<S.step?' done':''}"></div>`
  ).join('');
}

function renderTable() {
  $('dtBody').innerHTML = S.data.map((r,i) =>
    `<tr>
      <td style="color:var(--ink4);font-size:10px;padding-right:10px">${i+1}</td>
      <td><input value="${_s(String(r.label))}" onchange="updRow(${r.id},'label',this.value)"></td>
      <td><input value="${+r.val}" type="number" onchange="updRow(${r.id},'val',+this.value)"></td>
      <td><input value="${+r.val2||0}" type="number" onchange="updRow(${r.id},'val2',+this.value)"></td>
      <td><button class="dbtn" onclick="delRow(${r.id})">✕</button></td>
    </tr>`).join('');
}

function updateBGPreview() {
  const bg=resolveBG(), pr=$('bgPrev');
  if (!pr) return;
  pr.style.background=bg;
  const t=$('bgPrevTxt');
  if(t) { t.style.color='rgba(255,255,255,.6)'; t.textContent=bg.length>40?bg.substring(0,38)+'…':bg; }
}

/* ════════════════════════ الاختيارات ════════════════════════ */
function selChart(id,el) {
  S.chart=id;
  document.querySelectorAll('#ctGrid .oc').forEach(c=>c.classList.remove('sel'));
  el?.classList.add('sel');
  $('pfC').textContent = CHARTS.find(c=>c.id===id)?.label||id;
  // تحقق الأنيميشن الحالي متوافق
  const ch = CHART_MAP[id];
  if (ch && !ch.anims.includes(S.anim)) { S.anim=ch.animDefault; }
  buildAnimGrid();
  liveUpdate();
  // كشف الموبايل
  if (window.innerWidth < 900) {
    const mn = $('mobileNotice');
    if (mn) mn.style.display = 'flex';
  }
}

function selTheme(id,el) {
  S.theme=id;
  const t=THEMES.find(x=>x.id===id);
  if(t){S.c1=t.c1;S.c2=t.c2;}
  document.querySelectorAll('.topt').forEach(c=>c.classList.remove('sel'));
  el?.classList.add('sel');
  $('pfTh').textContent=t?.lb||id;
  buildColorGrids();
  liveUpdate();
}

function selC1(c,el) {
  c=Sec.c(c); S.c1=c;
  document.querySelectorAll('#cp1 .csw,#cp1 .csc').forEach(x=>x.classList.remove('a'));
  el?.classList.add('a');
  updateChips(); liveUpdate();
}
function selC2(c,el) {
  c=Sec.c(c); S.c2=c;
  document.querySelectorAll('#cp2 .csw,#cp2 .csc').forEach(x=>x.classList.remove('a'));
  el?.classList.add('a');
  updateChips(); liveUpdate();
}
function selBgColor(c,el) {
  S.bgSolid=Sec.c(c);
  document.querySelectorAll('#bgcp .csw,#bgcp .csc').forEach(x=>x.classList.remove('a'));
  el?.classList.add('a');
  const pi=$('bgColorPicker'),hi=$('bgColorHex');
  if(pi) try{pi.value=c.substring(0,7);}catch(e){}
  if(hi) hi.value=c;
  liveUpdate();
}
function selBgMode(mode,el) {
  S.bgMode=mode;
  document.querySelectorAll('.bgm').forEach(x=>x.classList.remove('sel'));
  el?.classList.add('sel');
  const solid=$('bgSolidRow'),grad=$('bgGradRow'),custom=$('bgCustomRow');
  if(solid) solid.style.display=mode==='solid'?'':'none';
  if(grad)  grad.style.display=mode==='gradient'?'':'none';
  if(custom)custom.style.display=mode==='custom'?'':'none';
  buildBGColors();
  liveUpdate();
}
function selGradDir(dir,el) {
  S.gradDir=dir;
  document.querySelectorAll('#gradDirGrid .oc').forEach(x=>x.classList.remove('sel'));
  el?.classList.add('sel');
  liveUpdate();
}
function selAnim(id,el) {
  const ch=CHART_MAP[S.chart];
  if(ch && !ch.anims.includes(id)) return; // لا تقبل أنيميشن غير متوافق
  S.anim=id;
  document.querySelectorAll('#animGrid .oc').forEach(c=>c.classList.remove('sel'));
  el?.classList.add('sel');
  liveUpdate();
}
function selCur(v,el) {
  S.cur=v;
  document.querySelectorAll('#s5 .oc[data-v]').forEach(c=>c.classList.remove('sel'));
  el?.classList.add('sel');
  liveUpdate();
}

/* ════════════════════════ البيانات ════════════════════════ */
function loadSampleData() {
  S.data=[
    {id:1,label:'يناير',val:285000,val2:260000},
    {id:2,label:'فبراير',val:320000,val2:298000},
    {id:3,label:'مارس',val:418000,val2:380000},
    {id:4,label:'أبريل',val:375000,val2:390000},
    {id:5,label:'مايو',val:445000,val2:410000},
    {id:6,label:'يونيو',val:512000,val2:475000},
  ];
  renderTable();
}
function addRow(){S.data.push({id:Date.now(),label:'عنصر',val:100000,val2:90000});renderTable();liveUpdate();}
function updRow(id,k,v){const r=S.data.find(x=>x.id===id);if(r){r[k]=k==='label'?Sec.i(v,100):+v;liveUpdate();}}
function delRow(id){S.data=S.data.filter(r=>r.id!==id);renderTable();liveUpdate();}

/* ════════════════════════ التنقل ════════════════════════ */
const CHEERS = [
  'اختار نوع الشارت اللي يعبر عن بياناتك!',
  'ممتاز! هلأ نحدد الثيم العام.',
  'شو حلو! الثيم حلو. هلأ الألوان!',
  'إبداع! الألوان رائعة. نضبط الخلفية.',
  'جميل! هلأ نخليها تبين بأحسن شكل.',
  'أشطر خطوة! وصل بياناتك الحقيقية.',
  'واو! البيانات جاهزة. هلأ الأنيميشن.',
  'سينمائي! الأنيميشن نار. ضبط الأبعاد.',
  'آخر خطوة! اضغط وولّد الكود.',
];

function goStep(n) {
  const old=$('s'+S.step);
  if(old){old.classList.remove('on');old.classList.add('out');setTimeout(()=>old?.classList.remove('out'),420);}
  S.step=n;
  const el=$('s'+n);
  if(el){el.classList.remove('out');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));}
  $('pf').style.width=Math.round(((n+1)/S.TOTAL)*100)+'%';
  $('sc').textContent=`${n+1} / ${S.TOTAL}`;
  $('bk').style.visibility=n===0?'hidden':'visible';
  const nb=$('nb');
  if(nb){
    if(n===S.TOTAL-1){nb.classList.add('fin');nb.innerHTML='توليد الكود ✨';}
    else{nb.classList.remove('fin');nb.innerHTML='التالي ←';}
  }
  buildDots();
  // تحديث رسالة التشجيع
  const ct=$('cheer-'+n);
  if(ct) ct.textContent = (S.name?S.name+'، ':'')+CHEERS[n];
}

function goNext(){if(S.step<S.TOTAL-1)goStep(S.step+1);else showFin();}
function goBack(){if(S.step>0)goStep(S.step-1);}

function showFin(){
  liveUpdate();
  setTimeout(()=>{
    $('svp').style.display='none';
    $('ff').style.display='none';
    $('sc').textContent='مكتمل ✓';
    const nm=S.name?'، '+S.name:'';
    $('finT').textContent=`كودك جاهز${nm}! 🎉`;
    $('finScr').classList.add('show');
    swTab('dax',document.querySelectorAll('.ptab')[1]);
  }, 200);
}

function restart(){
  document.querySelectorAll('.step').forEach(s=>{s.classList.remove('on','out');});
  $('svp').style.display='';$('ff').style.display='';
  $('finScr').classList.remove('show');
  S.step=0;
  requestAnimationFrame(()=>{const f=$('s0');if(f)f.classList.add('on');});
  buildDots();
  $('pf').style.width='11%';$('sc').textContent='1 / '+S.TOTAL;$('bk').style.visibility='hidden';
  const nb=$('nb');if(nb){nb.classList.remove('fin');nb.innerHTML='التالي ←';}
  swTab('svg',document.querySelectorAll('.ptab')[0]);
}

/* ════════════════════════ التبويبات ════════════════════════ */
function swTab(id,el) {
  document.querySelectorAll('.ptab').forEach(t=>t.classList.remove('on'));
  el?.classList.add('on');
  $('svgPanel').style.display=id==='svg'?'':'none';
  $('daxPanel').style.display=id==='dax'?'':'none';
  $('srcPanel').style.display=id==='src'?'':'none';
  $('daxPanel').classList.toggle('show',id==='dax');
  $('srcPanel').classList.toggle('show',id==='src');
}

/* ════════════════════════ الانترو ════════════════════════ */
function startApp() {
  const nm=($('iname')?.value||'').trim();
  S.name=Sec.i(nm,30);
  const g=$('greet');
  if(g&&S.name) g.innerHTML=`أهلاً <strong>${_s(S.name)}</strong> 👋`;
  for(let i=0;i<S.TOTAL;i++){
    const ct=$('cheer-'+i);
    if(ct) ct.textContent=(S.name?S.name+'، ':'')+CHEERS[i];
  }
  const intro=$('intro');
  intro.classList.add('gone');
  setTimeout(()=>intro.style.display='none',750);
}
$('iname')?.addEventListener('keydown',e=>{if(e.key==='Enter')startApp();});

/* ════════════════════════ نسخ / تحميل ════════════════════════ */
function copyDAX(){
  if(!S.dax)return toast('⚠️ ولّد الكود أول!');
  navigator.clipboard.writeText(S.dax).then(()=>toast('✅ تم نسخ كود DAX!'));
}
function copySVG(){
  if(!S.svg)return;
  navigator.clipboard.writeText(S.svg).then(()=>toast('✅ تم نسخ SVG!'));
}
function dlDAX(){
  if(!S.dax)return toast('⚠️ ولّد الكود أول!');
  const n=Sec.i(V('msrN'),80)||'measure';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([S.dax],{type:'text/plain'}));
  a.download=n+'.dax'; a.click();
  toast('✅ تم تحميل ملف .dax!');
}
function toast(m){
  const el=$('toast');el.textContent=m;el.classList.add('show');
  setTimeout(()=>el.classList.remove('show'),2800);
}

/* ── لوحة المفاتيح ── */
document.addEventListener('keydown',e=>{
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
  if(e.key==='Enter'||e.key==='ArrowLeft')goNext();
  if(e.key==='Backspace'||e.key==='ArrowRight')goBack();
});

/* ════════════════════════ التهيئة ════════════════════════ */
function init() {
  buildChartGrid();
  buildThemeGrid();
  buildColorGrids();
  buildAnimGrid();
  buildDots();
  loadSampleData();

  const f=$('s0');if(f)f.classList.add('on');
  $('svgPanel').style.display='';$('daxPanel').style.display='none';$('srcPanel').style.display='none';
  $('daxPanel').classList.remove('show');$('srcPanel').classList.remove('show');
  updateBGPreview();
  liveUpdate();
}

document.addEventListener('DOMContentLoaded', init);
