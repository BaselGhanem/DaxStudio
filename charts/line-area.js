/* ═══════════════════════════════════════════════
   LINE CHART — هوية الخط والاتجاه
   أنيميشن افتراضي: drawLine (رسم الخط تدريجياً)
   ═══════════════════════════════════════════════ */
window.ChartLine = {
  id: 'line', label: 'Line', icon: '📉', sub: 'اتجاه',
  anims: ['drawLine','fadeUp','fadeIn','scaleIn','bounceIn','pulsate'],
  animDefault: 'drawLine',

  getAnimCSS(animId, dur) {
    const d = `${dur}ms`;
    const lineAnim = `@keyframes dl{to{stroke-dashoffset:0}} .ml{stroke-dasharray:6000;stroke-dashoffset:6000;animation:dl ${d} cubic-bezier(.4,0,.2,1) forwards;}`;
    const ptAnim = `@keyframes fu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} .pt{opacity:0;animation:fu .5s ease forwards;}`;
    const extra = {
      drawLine:  lineAnim,
      fadeUp:    `@keyframes fu2{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}} .ml{opacity:0;animation:fu2 ${d} ease forwards;}`,
      fadeIn:    `@keyframes fi{from{opacity:0}to{opacity:1}} .ml{opacity:0;animation:fi ${d} ease forwards;}`,
      scaleIn:   `@keyframes si{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .ml{animation:si ${d} var(--spring,cubic-bezier(.34,1.56,.64,1)) forwards;transform-box:fill-box;transform-origin:bottom;}`,
      bounceIn:  `@keyframes bi{0%{opacity:0;transform:translateY(20px)}60%{opacity:1;transform:translateY(-6px)}100%{transform:translateY(0)}} .ml{opacity:0;animation:bi ${d} ease forwards;}`,
      pulsate:   `@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}} .ml{animation:pu 2.5s ease-in-out infinite;}`,
    };
    return (extra[animId]||extra.drawLine) + ' ' + ptAnim;
  },

  renderSVG(c) {
    const {W,H,c1,c2,ts,data,dur,anim:an,xSz,xCol,dlSz,dlCol,stagger:sg} = c;
    if (!data.length) return this._empty(c);
    const animCSS = this.getAnimCSS(an, dur);
    const PT = Math.round(c.tSz*1.1+52), PL=68, PB=64, iW=W-PL-55, iH=H-PT-PB, n=data.length;
    const maxV = Math.max(...data.map(r=>Math.max(+r.val,+r.val2||0)),1);
    const hasV2 = data.some(r=>+r.val2);
    const cx = (i,n) => n<=1?(PL+PL+iW)/2 : PL+(i/(n-1))*iW;
    const cy = (v) => PT+iH - (v/maxV)*iH;
    const pts = data.map((r,i)=>({x:cx(i,n), y:cy(+r.val)}));
    const pts2 = hasV2 ? data.map((r,i)=>({x:cx(i,n), y:cy(+r.val2)})) : [];
    const pathD = n===1?`M ${pts[0].x} ${pts[0].y}` : pts.map((p,i)=>`${i===0?'M':'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const p2D = pts2.length>1 ? pts2.map((p,i)=>`${i===0?'M':'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') : '';
    const gl = c.showGrid ? Array.from({length:4},(_,k)=>`<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${PL+iW}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".07" stroke-width="1" stroke-dasharray="4"/>`).join('') : '';
    const circles = c.showPts ? pts.map((p,i)=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#fff" stroke="${c1}" stroke-width="2.5" class="pt" style="animation-delay:${(i*sg+.85).toFixed(2)}s"/><text x="${p.x.toFixed(1)}" y="${(p.y-14).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}" class="pt" style="animation-delay:${(i*sg+.95).toFixed(2)}s">${_f(data[i].val)}</text>`).join('') : '';
    const xLbls = pts.map((p,i)=>`<text x="${p.x.toFixed(1)}" y="${PT+iH+24}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(data[i].label).substring(0,6)}</text>`).join('');
    return `${_head(c, animCSS)}${gl}
<line x1="${PL}" y1="${PT+iH}" x2="${PL+iW}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".18" stroke-width="1.5"/>
${p2D?`<path d="${p2D}" fill="none" stroke="${c2}" stroke-width="2.5" stroke-dasharray="7 5" opacity=".5" class="ml" style="animation-delay:.2s"/>`:''}
${n>1?`<path class="ml" d="${pathD}" fill="none" stroke="url(#g1)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`:`<circle cx="${pts[0].x}" cy="${pts[0].y}" r="9" fill="${c1}"/>`}
${circles}${xLbls}
</svg>`;
  },

  generateDAX(c, opts) {
    const {measureName,tableName,xField,yMeasure,y2Msr,topN,dur,isbl,topNF,daxCmt} = opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,xSz,xCol,dlSz,dlCol,cur,anim:an} = c;
    return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- LINE CHART — ${c.title}
-- ============================================================

VAR MainColor   = "${c1}"
VAR AccentColor = "${c2}"
VAR BG          = "${bg}"
VAR TextMain    = "${tm}"
VAR TextSoft    = "${ts}"
VAR TitleColor  = "${tCol}"
VAR TitleSize   = ${tSz}
VAR TitleWeight = "${tWt}"
VAR XLabelSz    = ${xSz}
VAR XLabelCol   = "${xCol}"
VAR DataLabelSz = ${dlSz}
VAR DataLabelCl = "${dlCol}"
VAR FontFamily  = "${font}"
VAR W = ${W}
VAR H = ${H}
VAR AnimDur = "${dur}ms"

VAR vMain   = ${yMeasure}${y2Msr?`\nVAR vSecond = ${y2Msr}`:''}
${isbl?`VAR vSafe = IF(ISBLANK(vMain), 0, vMain)`:''}

VAR RawData =
    FILTER(
        ADDCOLUMNS(
            SUMMARIZE('${tableName}', '${tableName}'${xField}),
            "SalesVal", ${yMeasure}${y2Msr?`,\n            "SalesVal2", ${y2Msr}`:''}
        ),
        [SalesVal] > 0 && NOT(ISBLANK([SalesVal]))
    )

${topNF?`VAR TopData  = TOPN(${topN}, RawData, [SalesVal], DESC)`:'VAR TopData = RawData'}
VAR MaxSales   = MAXX(TopData, [SalesVal])
VAR TotalSales = SUMX(TopData, [SalesVal])
VAR RowCount   = COUNTROWS(TopData)

VAR SortedData = ADDCOLUMNS(TopData, "Idx", RANKX(TopData, [SalesVal], , ASC, DENSE))

VAR PadL   = 68
VAR PadT   = ${Math.round(c.tSz*1.1+52)}
VAR PadB   = 64
VAR InnerW = W - PadL - 55
VAR InnerH = H - PadT - PadB
VAR N      = RowCount

VAR Points =
    ADDCOLUMNS(SortedData,
        "PX", PadL + DIVIDE([Idx]-1, IF(N<=1,1,N-1), 0) * InnerW,
        "PY", (PadT+InnerH) - DIVIDE([SalesVal], MaxSales, 0) * InnerH${y2Msr?`,\n        "PY2", (PadT+InnerH) - DIVIDE([SalesVal2], MaxSales, 0) * InnerH`:''}
    )

VAR PathD =
    CONCATENATEX(Points,
        IF([Idx]=1, "M ", "L ") & FORMAT([PX],"0.#") & "," & FORMAT([PY],"0.#"),
        " ", [Idx], ASC)

VAR LabelsHTML =
    CONCATENATEX(Points,
        "<circle cx='" & FORMAT([PX],"0.#") & "' cy='" & FORMAT([PY],"0.#") & "' r='5.5' fill='#FFFFFF' stroke='" & MainColor & "' stroke-width='2.5' class='pt' style='animation-delay:" & FORMAT(([Idx]-1)*0.08+0.85,"0.##") & "s'/>" &
        "<text x='" & FORMAT([PX],"0.#") & "' y='" & FORMAT([PY]-14,"0.#") & "' text-anchor='middle' font-size='" & DataLabelSz & "' font-weight='800' fill='" & DataLabelCl & "' class='pt' style='animation-delay:" & FORMAT(([Idx]-1)*0.08+0.95,"0.##") & "s'>" & IF([SalesVal]>=1000000,FORMAT([SalesVal]/1000000,"0.0")&"M",FORMAT([SalesVal]/1000,"0")&"K") & " ${cur}</text>" &
        "<text x='" & FORMAT([PX],"0.#") & "' y='" & (PadT+InnerH+24) & "' text-anchor='middle' font-size='" & XLabelSz & "' fill='" & XLabelCol & "'>" & LEFT('${tableName}'${xField},6) & "</text>",
        "", [Idx], ASC)

RETURN
"<style>@keyframes dl{to{stroke-dashoffset:0}} .ml{stroke-dasharray:6000;stroke-dashoffset:6000;animation:dl " & AnimDur & " cubic-bezier(.4,0,.2,1) forwards;} @keyframes fu{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} .pt{opacity:0;animation:fu .5s ease forwards;} text{font-family:" & FontFamily & ";}</style>" &
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " & W & " " & H & "' style='background:" & BG & ";'>" &
"<defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='" & MainColor & "'/><stop offset='100%' stop-color='" & AccentColor & "'/></linearGradient></defs>" &
"<text x='40' y='" & (TitleSize*1.1+32) & "' font-size='" & TitleSize & "' font-weight='" & TitleWeight & "' fill='" & TitleColor & "'>${_s(c.title)}</text>" &
"<line x1='" & PadL & "' y1='" & (PadT+InnerH) & "' x2='" & (PadL+InnerW) & "' y2='" & (PadT+InnerH) & "' stroke='" & TextSoft & "' stroke-opacity='.18' stroke-width='1.5'/>" &
"<path class='ml' d='" & PathD & "' fill='none' stroke='url(#g1)' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/>" &
LabelsHTML &
"</svg>"`;
  },

  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Line Chart — أضف بيانات</text></svg>`,
};

/* ═══════════════════════════════════════════════
   AREA CHART — هوية المساحة والنمو
   أنيميشن افتراضي: drawLine مع ظل متدرج
   ═══════════════════════════════════════════════ */
window.ChartArea = {
  id: 'area', label: 'Area', icon: '🌊', sub: 'مساحة',
  anims: ['drawLine','fadeUp','fadeIn','scaleIn','elastic'],
  animDefault: 'drawLine',

  getAnimCSS(animId, dur) { return window.ChartLine.getAnimCSS(animId, dur); },

  renderSVG(c) {
    const {W,H,c1,c2,ts,data,dur,anim:an,xSz,xCol,dlSz,dlCol,stagger:sg} = c;
    if (!data.length) return this._empty(c);
    const animCSS = this.getAnimCSS(an, dur);
    const PT = Math.round(c.tSz*1.1+52), PL=68, PB=64, iW=W-PL-55, iH=H-PT-PB, n=data.length;
    const maxV = Math.max(...data.map(r=>Math.max(+r.val,+r.val2||0)),1);
    const cx = (i,n) => n<=1?(PL+PL+iW)/2 : PL+(i/(n-1))*iW;
    const cy = (v) => PT+iH-(v/maxV)*iH;
    const pts = data.map((r,i)=>({x:cx(i,n),y:cy(+r.val)}));
    const hasV2 = data.some(r=>+r.val2);
    const pts2 = hasV2?data.map((r,i)=>({x:cx(i,n),y:cy(+r.val2)})):[];
    const pathD = pts.map((p,i)=>`${i===0?'M':'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `M ${pts[0].x.toFixed(1)} ${PT+iH} ${pts.map(p=>`L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} L ${pts[n-1].x.toFixed(1)} ${PT+iH} Z`;
    const p2D = pts2.length>1?pts2.map((p,i)=>`${i===0?'M':'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '):'';
    const tot = data.reduce((s,r)=>s+(+r.val),0);
    const gr = n>1?(((+data[n-1].val)-(+data[0].val))/(+data[0].val||1)*100).toFixed(1):'0';
    const gl = c.showGrid?Array.from({length:3},(_,k)=>`<line x1="${PL}" y1="${(PT+((k+1)/3)*iH).toFixed(0)}" x2="${PL+iW}" y2="${(PT+((k+1)/3)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".06" stroke-width="1" stroke-dasharray="4"/>`).join(''):'';
    const circles = c.showPts?pts.map((p,i)=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#fff" stroke="${c1}" stroke-width="2.5" class="pt" style="animation-delay:${(i*sg+.9).toFixed(2)}s"/><text x="${p.x.toFixed(1)}" y="${(p.y-14).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}" class="pt" style="animation-delay:${(i*sg+1).toFixed(2)}s">${_f(data[i].val)}</text>`).join(''):'';
    const xLbls = pts.map((p,i)=>`<text x="${p.x.toFixed(1)}" y="${PT+iH+24}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(data[i].label).substring(0,6)}</text>`).join('');
    const sX = W-320;
    const stats = c.showKPI?`<rect x="${sX}" y="36" width="115" height="58" rx="10" fill="${ts}" fill-opacity=".07" stroke="${ts}" stroke-opacity=".12" stroke-width="1"/><text x="${sX+12}" y="60" font-size="9" fill="${ts}" font-weight="700">TOTAL</text><text x="${sX+12}" y="85" font-size="21" font-weight="900" fill="${c1}">${_f(tot)}</text><rect x="${sX+128}" y="36" width="115" height="58" rx="10" fill="${ts}" fill-opacity=".07" stroke="${ts}" stroke-opacity=".12" stroke-width="1"/><text x="${sX+140}" y="60" font-size="9" fill="${ts}" font-weight="700">GROWTH</text><text x="${sX+140}" y="85" font-size="21" font-weight="900" fill="${+gr>=0?'#10B981':'#EF4444'}">${+gr>=0?'+':''}${gr}%</text>`:'';
    return `${_head(c, animCSS+' @keyframes fu2{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}} .pt{opacity:0;animation:fu2 .5s ease forwards;}')}${stats}${gl}
<line x1="${PL}" y1="${PT+iH}" x2="${PL+iW}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".18" stroke-width="1.5"/>
<path d="${areaD}" fill="url(#g2)"/>
${p2D?`<path d="${p2D}" fill="none" stroke="${c2}" stroke-width="2.5" stroke-dasharray="7 5" opacity=".5" class="ml" style="animation-delay:.18s"/>`:''}
<path class="ml" d="${pathD}" fill="none" stroke="url(#g1)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
${circles}${xLbls}
</svg>`;
  },

  generateDAX(c, opts) {
    // يستخدم نفس هيكل Line مع إضافة Area path
    const dax = window.ChartLine.generateDAX(c, opts);
    return dax.replace('-- LINE CHART', '-- AREA CHART').replace(
      '"<path class=\'ml\' d=\'" & PathD',
      '"<path d=\'M " & PadL & " " & (PadT+InnerH) & " L " & PathD & " L " & (PadL+InnerW) & " " & (PadT+InnerH) & " Z\' fill=\'url(#g2)\'/>" &\n"<path class=\'ml\' d=\'" & PathD'
    );
  },

  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Area Chart — أضف بيانات</text></svg>`,
};
