/* ═══════════════════════════════════════════════════════════
   WATERFALL CHART — هوية التراكم والتغيير التدريجي
   الشخصية: تحليلي، يُظهر كيف تتراكم القيم إيجاباً وسلباً
   أنيميشن افتراضي: riseAndFall — الأعمدة تصعد للموجب وتنزل للسالب
   ═══════════════════════════════════════════════════════════ */

window.ChartWaterfall = {
  id: 'waterfall', label: 'Waterfall', icon: '🏔️', sub: 'شلال',

  anims: ['riseAndFall', 'fadeUp', 'scaleIn', 'bounceIn', 'slideRight', 'fadeIn'],
  animDefault: 'riseAndFall',

  // Waterfall يستخدم لونين فقط: إيجابي وسلبي + رمادي للمجموع
  POS_COLOR: '#10B981',   // أخضر للزيادة
  NEG_COLOR: '#EF4444',   // أحمر للنقصان
  TOT_COLOR: '#6366F1',   // بنفسجي للمجموع/النهاية

  getAnimCSS(animId, dur) {
    const d = `${dur}ms`;
    const map = {
      // riseAndFall: الموجب يصعد من الأسفل، السالب ينزل من الأعلى
      riseAndFall: `@keyframes rise{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} @keyframes fall{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .a-pos{animation:rise ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;} .a-neg{animation:fall ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:top;} .a{animation:rise ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;}`,
      fadeUp:     `@keyframes fu{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}} .a,.a-pos,.a-neg{opacity:0;animation:fu ${d} ease forwards;}`,
      scaleIn:    `@keyframes si{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .a,.a-pos{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;} .a-neg{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:top;}`,
      bounceIn:   `@keyframes bi{0%{transform:scaleY(0);opacity:0}55%{transform:scaleY(1.1)}100%{transform:scaleY(1);opacity:1}} .a,.a-pos,.a-neg{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:bottom;}`,
      slideRight: `@keyframes sr{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:translateX(0)}} .a,.a-pos,.a-neg{opacity:0;animation:sr ${d} cubic-bezier(.4,0,.2,1) forwards;}`,
      fadeIn:     `@keyframes fi{from{opacity:0}to{opacity:1}} .a,.a-pos,.a-neg{opacity:0;animation:fi ${d} ease forwards;}`,
    };
    return map[animId] || map.riseAndFall;
  },

  renderSVG(c) {
    const { W, H, ts, data, dur, anim: an, xSz, xCol, dlSz, dlCol, stagger: sg } = c;
    if (!data.length) return this._empty(c);
    const animCSS = this.getAnimCSS(an, dur);
    const PT = Math.round(c.tSz * 1.1 + 52), PL = 50, PB = 64;
    const iW = W - PL * 2, iH = H - PT - PB, n = data.length;
    const cw = Math.min(60, iW / n - 10);
    // حساب القيم الإجمالية لتحديد المحور الصفري
    const maxAbs = data.reduce((s, r) => s + Math.abs(+r.val), 0) * 1.2 || 1;
    let run = 0;
    const gl = c.showGrid ? Array.from({ length: 4 }, (_, k) => `<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${W-PL}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".07" stroke-width="1" stroke-dasharray="4"/>`).join('') : '';
    // خط الصفر
    const zeroY = PT + iH - (0 / maxAbs) * iH;
    const bars = data.map((r, i) => {
      const vl = +r.val;
      const base = PT + iH - (run / maxAbs) * iH;
      const bh = Math.max(Math.abs(vl / maxAbs) * iH, 4);
      const by = vl >= 0 ? base - bh : base;
      const x = PL + i * (iW / n) + (iW / n - cw) / 2;
      // تحديد اللون: آخر عنصر = مجموع
      const isLast = i === data.length - 1;
      const col = isLast ? this.TOT_COLOR : (vl >= 0 ? this.POS_COLOR : this.NEG_COLOR);
      const cls = isLast ? 'a' : (vl >= 0 ? 'a-pos' : 'a-neg');
      const dly = (i * sg).toFixed(2);
      run += vl;
      // خط الربط بين الأعمدة
      const connLine = i > 0 && i < data.length - 1
        ? `<line x1="${(x + cw).toFixed(1)}" y1="${vl >= 0 ? by.toFixed(1) : (by + bh).toFixed(1)}" x2="${(x + cw + (iW/n - cw)).toFixed(1)}" y2="${vl >= 0 ? by.toFixed(1) : (by + bh).toFixed(1)}" stroke="${ts}" stroke-opacity=".2" stroke-width="1" stroke-dasharray="4"/>` : '';
      return `<g>
${connLine}
<rect x="${x.toFixed(1)}" y="${by.toFixed(1)}" width="${cw}" height="${bh.toFixed(1)}" rx="4" fill="${col}" opacity=".88" class="${cls}" style="animation-delay:${dly}s;filter:drop-shadow(0 0 8px ${col}40)"/>
<text x="${(x+cw/2).toFixed(1)}" y="${(by - 8).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}">${vl > 0 ? '+' : ''}${_f(vl)}</text>
<text x="${(x+cw/2).toFixed(1)}" y="${PT+iH+22}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(r.label).substring(0, 5)}</text>
</g>`;
    }).join('');
    // أيقونات الإشارة
    const legend = `<rect x="${W-200}" y="36" width="10" height="10" rx="2" fill="${this.POS_COLOR}"/><text x="${W-186}" y="46" font-size="10" fill="${ts}">زيادة</text><rect x="${W-140}" y="36" width="10" height="10" rx="2" fill="${this.NEG_COLOR}"/><text x="${W-126}" y="46" font-size="10" fill="${ts}">نقصان</text><rect x="${W-80}" y="36" width="10" height="10" rx="2" fill="${this.TOT_COLOR}"/><text x="${W-66}" y="46" font-size="10" fill="${ts}">مجموع</text>`;
    return `${_head(c, animCSS)}${legend}${gl}<line x1="${PL}" y1="${PT+iH}" x2="${W-PL}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".18" stroke-width="1.5"/>${bars}</svg>`;
  },

  generateDAX(c, opts) {
    const { measureName, tableName, xField, yMeasure, topN, dur, isbl, topNF, daxCmt } = opts;
    const { c1, c2, bg, tm, ts, W, H, tSz, tCol, tWt, font, xSz, xCol, dlSz, dlCol } = c;
    const PT = Math.round(c.tSz * 1.1 + 52);
    return `${measureName} =
${daxCmt ? `-- ${daxCmt}\n` : ''}-- WATERFALL CHART — ${c.title} | Generated by DAX SVG Studio
-- ============================================================
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}"
VAR TitleX       = ${c.titleX||40}
VAR TitleY       = ${c.titleY||Math.round(c.tSz*1.1+32)}
VAR XLabelSz=${xSz} VAR XLabelCol="${xCol}"
VAR DataLabelSz=${dlSz} VAR DataLabelCl="${dlCol}"
VAR FontFamily="${font}" VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR PosColor="#10B981"   -- أخضر للزيادة
VAR NegColor="#EF4444"   -- أحمر للنقصان
VAR TotColor="#6366F1"   -- بنفسجي للمجموع
VAR vMain=${yMeasure}
${isbl ? 'VAR vSafe=IF(ISBLANK(vMain),0,vMain)' : ''}
VAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}),NOT ISBLANK([SalesVal]))
${topNF ? `VAR TopData=TOPN(${topN},RawData,[SalesVal],DESC)` : 'VAR TopData=RawData'}
VAR TotalAbs=SUMX(TopData,ABS([SalesVal]))*1.2
VAR RowCount=COUNTROWS(TopData)
VAR RankedData=ADDCOLUMNS(TopData,"Rank",RANKX(TopData,${yMeasure},,ASC,DENSE))
VAR PadL=50 VAR PadT=${PT} VAR PadB=64
VAR InnerH=H-PadT-PadB VAR InnerW=W-PadL*2
VAR ColW=MIN(60,DIVIDE(InnerW,RowCount,60)-10)
VAR SlotW=DIVIDE(InnerW,RowCount,InnerW)

-- ملاحظة: Running Total يتطلب EARLIER() في Power BI
-- هاد مثال بالهيكل — راجع توثيق Power BI لـ Running Total بـ EARLIER()
VAR BarsHTML=CONCATENATEX(RankedData,
    VAR R=[Rank]
    VAR IsLast=R=RowCount
    VAR X=PadL+(R-1)*SlotW+(SlotW-ColW)/2
    VAR Color=IF(IsLast,TotColor,IF([SalesVal]>=0,PosColor,NegColor))
    VAR Cls=IF(IsLast,"a",IF([SalesVal]>=0,"a-pos","a-neg"))
    VAR BH=MAX(ABS(DIVIDE([SalesVal],TotalAbs,0))*InnerH,4)
    VAR Delay=FORMAT((R-1)*0.1,"0.##")
    VAR FmtV=(IF([SalesVal]>0,"+","")&IF(ABS([SalesVal])>=1000000,FORMAT(ABS([SalesVal])/1000000,"0.0")&"M",FORMAT(ABS([SalesVal])/1000,"0")&"K"))
    RETURN
    "<rect x='"&FORMAT(X,"0.#")&"' y='"&(PadT+InnerH-BH)&"' width='"&ColW&"' height='"&FORMAT(BH,"0.#")&"' rx='4' fill='"&Color&"' opacity='.88' class='"&Cls&"' style='animation-delay:"&Delay&"s;filter:drop-shadow(0 0 8px "&Color&"40)'/>"&
    "<text x='"&FORMAT(X+ColW/2,"0.#")&"' y='"&(PadT+InnerH-BH-8)&"' text-anchor='middle' font-size='"&DataLabelSz&"' font-weight='800' fill='"&DataLabelCl&"'>"&FmtV&"</text>"&
    "<text x='"&FORMAT(X+ColW/2,"0.#")&"' y='"&(PadT+InnerH+22)&"' text-anchor='middle' font-size='"&XLabelSz&"' fill='"&XLabelCol&"'>"&LEFT('${tableName}'${xField},5)&"</text>",
    "",[Rank],ASC)

RETURN
"<style>@keyframes rise{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .a-pos{animation:rise "&AnimDur&" cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;} .a-neg,.a{animation:rise "&AnimDur&" cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;} text{font-family:"&FontFamily&";}</style>"&
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "&W&" "&H&"' style='background:"&BG&";'>"&
"<text x='${c.titleX||40}' y='${c.titleY||Math.round(c.tSz*1.1+32)}' font-size='"&TitleSize&"' font-weight='"&TitleWeight&"' fill='"&TitleColor&"'>${_s(c.title)}</text>"&
"<rect x='"&(W-200)&"' y='36' width='10' height='10' rx='2' fill='"&PosColor&"'/><text x='"&(W-186)&"' y='46' font-size='10' fill='"&TextSoft&"'>زيادة</text>"&
"<rect x='"&(W-140)&"' y='36' width='10' height='10' rx='2' fill='"&NegColor&"'/><text x='"&(W-126)&"' y='46' font-size='10' fill='"&TextSoft&"'>نقصان</text>"&
"<line x1='"&PadL&"' y1='"&(PadT+InnerH)&"' x2='"&(PadL+InnerW)&"' y2='"&(PadT+InnerH)&"' stroke='"&TextSoft&"' stroke-opacity='.18' stroke-width='1.5'/>"&
BarsHTML&"</svg>"`;
  },

  _empty: c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}' font-family='Almarai,sans-serif'>Waterfall — أضف بيانات (موجب = زيادة، سالب = نقصان)</text></svg>`,
};
