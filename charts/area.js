/* ═══════════════════════════════════════════════════════════
   AREA CHART — هوية المساحة والنمو
   الشخصية: ناعم، متدفق، يعبر عن الاتجاهات والنمو التراكمي
   أنيميشن افتراضي: drawLine — الخط يُرسم ثم المساحة تمتلئ
   ═══════════════════════════════════════════════════════════ */

window.ChartArea = {
  id: 'area', label: 'Area', icon: '🌊', sub: 'مساحة',

  anims: ['drawLine', 'fadeUp', 'fadeIn', 'scaleIn', 'elastic'],
  animDefault: 'drawLine',

  PALETTE: ['#3B82F6','#8B5CF6','#06B6D4','#10B981','#F59E0B','#EC4899','#0EA5E9','#6366F1','#14B8A6','#F97316'],

  getAnimCSS(animId, dur) {
    const d = `${dur}ms`;
    const ptFade = `@keyframes ptShow{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}} .pt{opacity:0;animation:ptShow .5s ease forwards;}`;
    const map = {
      drawLine: `@keyframes dl{to{stroke-dashoffset:0}} .ml{stroke-dasharray:6000;stroke-dashoffset:6000;animation:dl ${d} cubic-bezier(.4,0,.2,1) forwards;} @keyframes af{from{opacity:0}to{opacity:1}} .area-path{opacity:0;animation:af ${d} .3s ease forwards;}`,
      fadeUp:   `@keyframes fu{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}} .ml,.area-path{opacity:0;animation:fu ${d} cubic-bezier(.4,0,.2,1) forwards;}`,
      fadeIn:   `@keyframes fi{from{opacity:0}to{opacity:1}} .ml,.area-path{opacity:0;animation:fi ${d} ease forwards;}`,
      scaleIn:  `@keyframes si{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .ml,.area-path{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;}`,
      elastic:  `@keyframes el{0%{transform:scaleY(0)}60%{transform:scaleY(1.06)}80%{transform:scaleY(.97)}100%{transform:scaleY(1)}} .ml,.area-path{animation:el ${d} cubic-bezier(.68,-.55,.265,1.55) forwards;transform-box:fill-box;transform-origin:bottom;}`,
    };
    return (map[animId] || map.drawLine) + ' ' + ptFade;
  },

  renderSVG(c) {
    const { W, H, c1, c2, ts, data, dur, anim: an, xSz, xCol, dlSz, dlCol, stagger: sg } = c;
    if (!data.length) return this._empty(c);
    const animCSS = this.getAnimCSS(an, dur);
    const PT = Math.round(c.tSz * 1.1 + 52), PL = 68, PB = 64;
    const iW = W - PL - 55, iH = H - PT - PB, n = data.length;
    const maxV = Math.max(...data.map(r => Math.max(+r.val, +r.val2 || 0)), 1);
    const hasV2 = data.some(r => +r.val2);
    const gX = i => n <= 1 ? PL + iW / 2 : PL + (i / (n - 1)) * iW;
    const gY = v => PT + iH - (v / maxV) * iH;
    const pts  = data.map((r, i) => ({ x: gX(i), y: gY(+r.val) }));
    const pts2 = hasV2 ? data.map((r, i) => ({ x: gX(i), y: gY(+r.val2) })) : [];
    const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `M ${pts[0].x.toFixed(1)} ${PT+iH} ${pts.map(p => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} L ${pts[n-1].x.toFixed(1)} ${PT+iH} Z`;
    const line2D = pts2.length > 1 ? pts2.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') : '';
    const tot = data.reduce((s, r) => s + (+r.val), 0);
    const gr = n > 1 ? ((+data[n-1].val - +data[0].val) / (+data[0].val || 1) * 100).toFixed(1) : '0';
    const gl = c.showGrid ? Array.from({ length: 4 }, (_, k) => `<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${PL+iW}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".06" stroke-width="1" stroke-dasharray="4"/>`).join('') : '';
    const circles = c.showPts ? pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="#fff" stroke="${c1}" stroke-width="2.5" class="pt" style="animation-delay:${(i*sg+.9).toFixed(2)}s"/><text x="${p.x.toFixed(1)}" y="${(p.y-14).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}" class="pt" style="animation-delay:${(i*sg+1).toFixed(2)}s">${_f(data[i].val)}</text>`).join('') : '';
    const xLbls = pts.map((p, i) => `<text x="${p.x.toFixed(1)}" y="${PT+iH+24}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(data[i].label).substring(0, 6)}</text>`).join('');
    const sX = W - 320;
    const stats = c.showKPI ? `<rect x="${sX}" y="36" width="115" height="58" rx="10" fill="${ts}" fill-opacity=".07" stroke="${ts}" stroke-opacity=".12" stroke-width="1"/><text x="${sX+12}" y="59" font-size="9" fill="${ts}" font-weight="700">TOTAL</text><text x="${sX+12}" y="85" font-size="21" font-weight="900" fill="${c1}">${_f(tot)} ${c.cur}</text><rect x="${sX+128}" y="36" width="115" height="58" rx="10" fill="${ts}" fill-opacity=".07" stroke="${ts}" stroke-opacity=".12" stroke-width="1"/><text x="${sX+140}" y="59" font-size="9" fill="${ts}" font-weight="700">GROWTH</text><text x="${sX+140}" y="85" font-size="21" font-weight="900" fill="${+gr>=0?'#10B981':'#EF4444'}">${+gr>=0?'+':''}${gr}%</text>` : '';
    return `${_head(c, animCSS)}${stats}${gl}<line x1="${PL}" y1="${PT+iH}" x2="${PL+iW}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".18" stroke-width="1.5"/><path class="area-path" d="${areaD}" fill="url(#g2)"/>${line2D ? `<path d="${line2D}" fill="none" stroke="${c2}" stroke-width="2.5" stroke-dasharray="7 5" opacity=".5" class="ml" style="animation-delay:.2s"/>` : ''}<path class="ml" d="${lineD}" fill="none" stroke="url(#g1)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${circles}${xLbls}</svg>`;
  },

  generateDAX(c, opts) {
    const { measureName, tableName, xField, yMeasure, y2Msr, topN, dur, isbl, topNF, daxCmt } = opts;
    const { c1, c2, bg, tm, ts, W, H, tSz, tCol, tWt, font, xSz, xCol, dlSz, dlCol, cur } = c;
    const PT = Math.round(c.tSz * 1.1 + 52);
    return `${measureName} =
${daxCmt ? `-- ${daxCmt}\n` : ''}-- AREA CHART — ${c.title} | Generated by DAX SVG Studio
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}"
VAR TitleX       = ${c.titleX||40}
VAR TitleY       = ${c.titleY||Math.round(c.tSz*1.1+32)}
VAR XLabelSz=${xSz} VAR XLabelCol="${xCol}"
VAR DataLabelSz=${dlSz} VAR DataLabelCl="${dlCol}"
VAR FontFamily="${font}" VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR vMain=${yMeasure}${y2Msr ? `\nVAR vSecond=${y2Msr}` : ''}
${isbl ? 'VAR vSafe=IF(ISBLANK(vMain),0,vMain)' : ''}
VAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}${y2Msr ? `,"SalesVal2",${y2Msr}` : ''}),[SalesVal]>0&&NOT(ISBLANK([SalesVal])))
${topNF ? `VAR TopData=TOPN(${topN},RawData,[SalesVal],ASC)` : 'VAR TopData=RawData'}
VAR MaxSales=MAXX(TopData,[SalesVal])
VAR TotalSales=SUMX(TopData,[SalesVal])
VAR RowCount=COUNTROWS(TopData)
VAR TotalFmt=IF(TotalSales>=1000000,FORMAT(TotalSales/1000000,"0.0")&"M",FORMAT(TotalSales/1000,"0")&"K")&" ${cur}"
VAR SortedData=ADDCOLUMNS(TopData,"Idx",RANKX(TopData,[SalesVal],,ASC,DENSE))
VAR PadL=68 VAR PadT=${PT} VAR PadB=64
VAR InnerW=W-PadL-55 VAR InnerH=H-PadT-PadB VAR N=RowCount
VAR Points=ADDCOLUMNS(SortedData,"PX",PadL+DIVIDE([Idx]-1,IF(N<=1,1,N-1),0)*InnerW,"PY",(PadT+InnerH)-DIVIDE([SalesVal],MaxSales,0)*InnerH${y2Msr ? `,"PY2",(PadT+InnerH)-DIVIDE([SalesVal2],MaxSales,0)*InnerH` : ''})
VAR LinePathD=CONCATENATEX(Points,IF([Idx]=1,"M ","L ")&FORMAT([PX],"0.#")&","&FORMAT([PY],"0.#")," ",[Idx],ASC)
VAR AreaPathD="M "&PadL&" "&(PadT+InnerH)&" L "&CONCATENATEX(Points,FORMAT([PX],"0.#")&","&FORMAT([PY],"0.#")," L ",[Idx],ASC)&" L "&(PadL+InnerW)&" "&(PadT+InnerH)&" Z"
VAR LabelsHTML=CONCATENATEX(Points,"<circle cx='"&FORMAT([PX],"0.#")&"' cy='"&FORMAT([PY],"0.#")&"' r='5.5' fill='#FFFFFF' stroke='"&MainColor&"' stroke-width='2.5' class='pt' style='animation-delay:"&FORMAT(([Idx]-1)*0.08+0.9,"0.##")&"s'/><text x='"&FORMAT([PX],"0.#")&"' y='"&FORMAT([PY]-14,"0.#")&"' text-anchor='middle' font-size='"&DataLabelSz&"' font-weight='800' fill='"&DataLabelCl&"' class='pt'>"&IF([SalesVal]>=1000000,FORMAT([SalesVal]/1000000,"0.0")&"M",FORMAT([SalesVal]/1000,"0")&"K")&" ${cur}</text><text x='"&FORMAT([PX],"0.#")&"' y='"&(PadT+InnerH+24)&"' text-anchor='middle' font-size='"&XLabelSz&"' fill='"&XLabelCol&"'>"&LEFT('${tableName}'${xField},6)&"</text>","",[Idx],ASC)
RETURN
"<style>@keyframes dl{to{stroke-dashoffset:0}} .ml{stroke-dasharray:6000;stroke-dashoffset:6000;animation:dl "&AnimDur&" cubic-bezier(.4,0,.2,1) forwards;} @keyframes af{from{opacity:0}to{opacity:1}} .area-path{opacity:0;animation:af "&AnimDur&" .3s ease forwards;} @keyframes ptShow{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}} .pt{opacity:0;animation:ptShow .5s ease forwards;} text{font-family:"&FontFamily&";}</style>"&
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "&W&" "&H&"' style='background:"&BG&";'>"&
"<defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='"&MainColor&"'/><stop offset='100%' stop-color='"&AccentColor&"'/></linearGradient><linearGradient id='g2' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' stop-color='"&MainColor&"' stop-opacity='.28'/><stop offset='100%' stop-color='"&MainColor&"' stop-opacity='0'/></linearGradient></defs>"&
"<text x='${c.titleX||40}' y='${c.titleY||Math.round(c.tSz*1.1+32)}' font-size='"&TitleSize&"' font-weight='"&TitleWeight&"' fill='"&TitleColor&"'>${_s(c.title)}</text>"&
"<line x1='"&PadL&"' y1='"&(PadT+InnerH)&"' x2='"&(PadL+InnerW)&"' y2='"&(PadT+InnerH)&"' stroke='"&TextSoft&"' stroke-opacity='.18' stroke-width='1.5'/>"&
"<path class='area-path' d='"&AreaPathD&"' fill='url(#g2)'/>"&
"<path class='ml' d='"&LinePathD&"' fill='none' stroke='url(#g1)' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/>"&
LabelsHTML&"</svg>"`;
  },

  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}' font-family='Almarai,sans-serif'>Area Chart — أضف بيانات</text></svg>`,
};
