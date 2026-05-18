/* ═══════════════════════════════════════════════════════════
   PIE & DONUT CHARTS — هوية التوزيع النسبي
   PIE:   أنيميشن افتراضي: rotateIn — الشرائح تدور للمكان
   DONUT: أنيميشن افتراضي: scaleIn — الحلقة تكبر من المركز
   ═══════════════════════════════════════════════════════════ */

const _PIE_PALETTE = ['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF','#FF6B6B','#4ECDC4','#F59E0B'];

function _pieAnimCSS(animId, dur, isDonut) {
  const d = `${dur}ms`;
  const map = {
    // rotateIn: الشرائح تظهر بدوران — مناسب للدائري
    rotateIn: `@keyframes ri{from{transform:rotate(-90deg) scale(0);opacity:0}to{transform:rotate(0deg) scale(1);opacity:1}} .a{animation:ri ${d} cubic-bezier(.4,0,.2,1) forwards;transform-box:fill-box;transform-origin:center;}`,
    // scaleIn: يكبر من المركز — مناسب للحلقي
    scaleIn:  `@keyframes si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;}`,
    fadeIn:   `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
    bounceIn: `@keyframes bi{0%{transform:scale(0);opacity:0}55%{transform:scale(1.08);opacity:1}75%{transform:scale(.95)}100%{transform:scale(1)}} .a{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:center;}`,
    pulsate:  `@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}} .a{animation:pu 2.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}`,
    fadeUp:   `@keyframes fu{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} ease forwards;}`,
  };
  return map[animId] || (isDonut ? map.scaleIn : map.rotateIn);
}

function _renderPieDonut(c, isDonut) {
  const { W, H, c1, ts, tm, data, dur, anim: an, stagger: sg } = c;
  if (!data.length) return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' style='background:${c.bg};'><text x='${W/2}' y='${H/2}' text-anchor='middle' font-size='14' fill='${ts}'>${isDonut ? 'Donut' : 'Pie'} — أضف بيانات</text></svg>`;
  const animCSS = _pieAnimCSS(an, dur, isDonut);
  const CX = W * 0.36, CY = H * 0.56;
  const R = Math.min(W, H) * (isDonut ? 0.24 : 0.27);
  const SW = isDonut ? 34 : 42;
  const total = data.reduce((s, r) => s + (+r.val), 0) || 1;
  let cum = 0;
  const slices = data.map((r, i) => {
    const pct = +r.val / total;
    const s = cum; cum += pct;
    const a1 = (s * 2 * Math.PI) - Math.PI / 2;
    const a2 = ((cum - (data.length > 1 ? 0.007 : 0)) * 2 * Math.PI) - Math.PI / 2;
    const sx = CX + R * Math.cos(a1), sy = CY + R * Math.sin(a1);
    const ex = CX + R * Math.cos(a2), ey = CY + R * Math.sin(a2);
    const col = _PIE_PALETTE[i % _PIE_PALETTE.length];
    const dly = (i * sg).toFixed(2);
    const tip = c.tips ? `<title>${_s(r.label)}: ${(pct * 100).toFixed(1)}%</title>` : '';
    return data.length === 1
      ? `<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R}" fill="none" stroke="${col}" stroke-width="${SW}" stroke-linecap="round" class="a"/>`
      : `<path d="M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${R} ${R} 0 ${pct > 0.5 ? 1 : 0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" fill="none" stroke="${col}" stroke-width="${SW}" stroke-linecap="round" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 0 8px ${col}60)">${tip}</path>`;
  }).join('');
  const legs = data.slice(0, 8).map((r, i) => {
    const col = _PIE_PALETTE[i % _PIE_PALETTE.length];
    const ly = 150 + i * 32;
    const dly = (i * 0.1 + 0.6).toFixed(2);
    return `<circle cx="${(W * 0.73 + 5).toFixed(0)}" cy="${ly}" r="6" fill="${col}" class="a" style="animation-delay:${dly}s"/>
<text x="${(W * 0.73 + 20).toFixed(0)}" y="${ly + 5}" font-size="12" fill="${ts}" class="a" style="animation-delay:${(+dly + .1).toFixed(2)}s">${_s(r.label).substring(0, 13)}</text>
<text x="${W - 22}" y="${ly + 5}" text-anchor="end" font-size="12" font-weight="800" fill="${tm}" class="a" style="animation-delay:${(+dly + .1).toFixed(2)}s">${(+r.val / total * 100).toFixed(1)}%</text>`;
  }).join('');
  const bg2 = isDonut
    ? `<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R}" fill="none" stroke="${ts}" stroke-opacity=".07" stroke-width="${SW + 4}"/>`
    : `<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R + 20}" fill="${ts}" opacity=".04"/>`;
  return `${_head(c, animCSS)}${bg2}${slices}
<text x="${CX.toFixed(1)}" y="${(CY - 10).toFixed(1)}" font-size="10" fill="${ts}" text-anchor="middle" font-weight="700">TOTAL</text>
<text x="${CX.toFixed(1)}" y="${(CY + 22).toFixed(1)}" font-size="25" font-weight="900" fill="${c1}" text-anchor="middle">${_f(total)} ${c.cur}</text>
<line x1="${(W * 0.7).toFixed(0)}" y1="130" x2="${W - 18}" y2="130" stroke="${ts}" stroke-opacity=".15" stroke-width="1"/>
${legs}</svg>`;
}

function _generatePieDonutDAX(c, opts, isDonut) {
  const { measureName, tableName, xField, yMeasure, topN, dur, isbl, topNF, daxCmt } = opts;
  const { c1, c2, bg, tm, ts, W, H, tSz, tCol, tWt, font, cur } = c;
  const CX = Math.round(W * 0.36), CY = Math.round(H * 0.56);
  const R = Math.round(Math.min(W, H) * (isDonut ? 0.24 : 0.27));
  const SW = isDonut ? 34 : 42;
  const label = isDonut ? 'DONUT' : 'PIE';
  return `${measureName} =
${daxCmt ? `-- ${daxCmt}\n` : ''}-- ${label} CHART — ${c.title} | Generated by DAX SVG Studio
-- ============================================================
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}"
VAR TitleX       = ${c.titleX||40}
VAR TitleY       = ${c.titleY||Math.round(c.tSz*1.1+32)}
VAR FontFamily="${font}" VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR CX=${CX} VAR CY=${CY} VAR Radius=${R} VAR StrokeW=${SW}
VAR vMain=${yMeasure}
${isbl ? 'VAR vSafe=IF(ISBLANK(vMain),0,vMain)' : ''}
VAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}),[SalesVal]>0&&NOT(ISBLANK([SalesVal])))
${topNF ? `VAR TopData=TOPN(${topN},RawData,[SalesVal],DESC)` : 'VAR TopData=RawData'}
VAR TotalSales=SUMX(TopData,[SalesVal])
VAR RowCount=COUNTROWS(TopData)
VAR TotalFmt=IF(TotalSales>=1000000,FORMAT(TotalSales/1000000,"0.0")&"M",FORMAT(TotalSales/1000,"0")&"K")&" ${cur}"
VAR RankedData=ADDCOLUMNS(TopData,"Rank",RANKX(TopData,[SalesVal],,DESC,DENSE),"Color",SWITCH(MOD(RANKX(TopData,[SalesVal],,DESC,DENSE),7),1,"#00E5FF",2,"#FF00FF",3,"#39FF14",4,"#FFEA00",5,"#FF3D00",6,"#7D1DFF",0,MainColor,AccentColor))
VAR DataWithAngles=ADDCOLUMNS(RankedData,
    "StartPct",VAR CR=[Rank] RETURN SUMX(FILTER(RankedData,[Rank]<CR),DIVIDE([SalesVal],TotalSales,0)),
    "EndPct",  VAR CR=[Rank] RETURN SUMX(FILTER(RankedData,[Rank]<=CR),DIVIDE([SalesVal],TotalSales,0)))
VAR SlicesTable=ADDCOLUMNS(DataWithAngles,
    "LA",IF([EndPct]-[StartPct]>0.5,1,0),
    "SX",CX+Radius*SIN([StartPct]*2*PI()),
    "SY",CY-Radius*COS([StartPct]*2*PI()),
    "EX",CX+Radius*SIN(([EndPct]-IF(RowCount>1,0.007,0))*2*PI()),
    "EY",CY-Radius*COS(([EndPct]-IF(RowCount>1,0.007,0))*2*PI()))
VAR SlicesHTML=CONCATENATEX(SlicesTable,
    IF(RowCount=1,
        "<circle cx='"&CX&"' cy='"&CY&"' r='"&Radius&"' fill='none' stroke='"&[Color]&"' stroke-width='"&StrokeW&"' stroke-linecap='round' class='a'/>",
        "<path d='M "&[SX]&" "&[SY]&" A "&Radius&" "&Radius&" 0 "&[LA]&" 1 "&[EX]&" "&[EY]&"' fill='none' stroke='"&[Color]&"' stroke-width='"&StrokeW&"' stroke-linecap='round' class='a' style='animation-delay:"&FORMAT(([Rank]-1)*0.1,"0.##")&"s;filter:drop-shadow(0 0 8px "&[Color]&"60)'/>"
    ),"",[Rank],ASC)
VAR LegendsHTML=CONCATENATEX(TOPN(8,SlicesTable,[Rank],ASC),
    VAR LY=150+([Rank]-1)*32
    RETURN
    "<circle cx='"&(W*0.73+5)&"' cy='"&LY&"' r='6' fill='"&[Color]&"' class='a' style='animation-delay:"&FORMAT(([Rank]-1)*0.1+0.6,"0.##")&"s'/>"&
    "<text x='"&(W*0.73+20)&"' y='"&(LY+5)&"' font-size='12' fill='"&TextSoft&"'>"&LEFT('${tableName}'${xField},13)&"</text>"&
    "<text x='"&(W-22)&"' y='"&(LY+5)&"' text-anchor='end' font-size='12' font-weight='800' fill='"&TextMain&"'>"&FORMAT(DIVIDE([SalesVal],TotalSales,0),"0.0%")&"</text>",
    "",[Rank],ASC)
RETURN
"<style>@keyframes ${isDonut ? 'si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si' : 'ri{from{transform:rotate(-90deg) scale(0);opacity:0}to{transform:rotate(0deg) scale(1);opacity:1}} .a{animation:ri'} "&AnimDur&" cubic-bezier(${isDonut ? '.34,1.56,.64,1' : '.4,0,.2,1'}) forwards;transform-box:fill-box;transform-origin:center;} text{font-family:"&FontFamily&";}</style>"&
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "&W&" "&H&"' style='background:"&BG&";'>"&
"<text x='${c.titleX||40}' y='${c.titleY||Math.round(c.tSz*1.1+32)}' font-size='"&TitleSize&"' font-weight='"&TitleWeight&"' fill='"&TitleColor&"'>${_s(c.title)}</text>"&
"${isDonut ? `<circle cx='"&CX&"' cy='"&CY&"' r='"&Radius&"' fill='none' stroke='"&TextSoft&"' stroke-opacity='.07' stroke-width='"&(StrokeW+4)&"'/>` : `<circle cx='"&CX&"' cy='"&CY&"' r='"&(Radius+20)&"' fill='"&TextSoft&"' opacity='.04'/>`}"&
SlicesHTML&
"<text x='"&CX&"' y='"&(CY-10)&"' font-size='10' fill='"&TextSoft&"' text-anchor='middle' font-weight='700'>TOTAL</text>"&
"<text x='"&CX&"' y='"&(CY+22)&"' font-size='25' font-weight='900' fill='"&MainColor&"' text-anchor='middle'>"&TotalFmt&"</text>"&
LegendsHTML&"</svg>"`;
}

/* ── Pie ── */
window.ChartPie = {
  id: 'pie', label: 'Pie', icon: '🥧', sub: 'دائري',
  anims: ['rotateIn', 'fadeIn', 'scaleIn', 'bounceIn', 'pulsate', 'fadeUp'],
  animDefault: 'rotateIn',
  getAnimCSS: (id, dur) => _pieAnimCSS(id, dur, false),
  renderSVG:  c => _renderPieDonut(c, false),
  generateDAX: (c, opts) => _generatePieDonutDAX(c, opts, false),
  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}' font-family='Almarai,sans-serif'>Pie Chart — أضف بيانات</text></svg>`,
};

/* ── Donut ── */
window.ChartDonut = {
  id: 'donut', label: 'Donut', icon: '🍩', sub: 'حلقي',
  anims: ['scaleIn', 'fadeIn', 'rotateIn', 'bounceIn', 'pulsate', 'fadeUp'],
  animDefault: 'scaleIn',
  getAnimCSS: (id, dur) => _pieAnimCSS(id, dur, true),
  renderSVG:  c => _renderPieDonut(c, true),
  generateDAX: (c, opts) => _generatePieDonutDAX(c, opts, true),
  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}' font-family='Almarai,sans-serif'>Donut Chart — أضف بيانات</text></svg>`,
};
