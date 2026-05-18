/* ═══════════════════════ COLUMN CHART ═══════════════════════ */
window.ChartColumn = {
  id:'column',label:'Column',icon:'📈',sub:'عمودي',
  anims:['scaleIn','bounceIn','fadeUp','fadeIn','elastic','sequential'],
  animDefault:'scaleIn',

  getAnimCSS(animId,dur){
    const d=`${dur}ms`;
    const map={
      scaleIn:   `@keyframes si{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;}`,
      bounceIn:  `@keyframes bi{0%{transform:scaleY(0);opacity:0}55%{transform:scaleY(1.1);opacity:1}75%{transform:scaleY(.94)}100%{transform:scaleY(1)}} .a{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:bottom;}`,
      fadeUp:    `@keyframes fu{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} cubic-bezier(.4,0,.2,1) forwards;}`,
      fadeIn:    `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
      elastic:   `@keyframes el{0%{transform:scaleY(0)}60%{transform:scaleY(1.08)}80%{transform:scaleY(.96)}100%{transform:scaleY(1)}} .a{animation:el ${d} cubic-bezier(.68,-.55,.265,1.55) forwards;transform-box:fill-box;transform-origin:bottom;}`,
      sequential:`@keyframes sq{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:sq ${d} ease forwards;}`,
    };
    return map[animId]||map.scaleIn;
  },

  renderSVG(c){
    const {W,H,ts,data,dur,anim:an,xSz,xCol,dlSz,dlCol,stagger:sg}=c;
    if(!data.length)return this._empty(c);
    const animCSS=this.getAnimCSS(an,dur);
    const PT=Math.round(c.tSz*1.1+52),PL=44,PB=64,iH=H-PT-PB,n=data.length;
    const slotW=(W-PL*2)/n,cw=Math.min(55,slotW*.56);
    const maxV=Math.max(...data.map(r=>+r.val),1);
    const PALETTE=['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF','#FF6B6B','#4ECDC4','#F59E0B'];
    const gl=c.showGrid?Array.from({length:4},(_,k)=>`<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${W-PL}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".07" stroke-width="1" stroke-dasharray="4"/>`).join(''):'';
    const cols=data.map((r,i)=>{
      const bh=Math.max((+r.val/maxV)*iH,4),x=PL+i*slotW+(slotW-cw)/2,y=PT+iH-bh;
      const col=PALETTE[i%PALETTE.length],dly=(i*sg).toFixed(2);
      return `<g style="cursor:pointer">
<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw}" height="${bh.toFixed(1)}" rx="6" fill="${col}" opacity=".9" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 0 8px ${col}40)"/>
<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cw}" height="${Math.min(bh,12)}" rx="6 6 0 0" fill="#fff" opacity=".18"/>
<text x="${(x+cw/2).toFixed(1)}" y="${(y-8).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}" class="a" style="animation-delay:${(+dly+.2).toFixed(2)}s">${_f(r.val)}</text>
<text x="${(x+cw/2).toFixed(1)}" y="${PT+iH+22}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(r.label).substring(0,6)}</text>
</g>`;}).join('');
    return `${_head(c,animCSS)}${gl}<line x1="${PL}" y1="${PT+iH}" x2="${W-PL}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".2" stroke-width="1.5"/>${cols}</svg>`;
  },

  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,xSz,xCol,dlSz,dlCol,cur,anim:an}=c;
    const PT=Math.round(c.tSz*1.1+52);
    return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- COLUMN CHART — ${c.title}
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
VAR DataLabelSz = ${dlSz}
VAR DataLabelCl = "${dlCol}"
VAR FontFamily  = "${font}"
VAR W = ${W}
VAR H = ${H}
VAR AnimDur = "${dur}ms"

VAR vMain = ${yMeasure}
${isbl?'VAR vSafe = IF(ISBLANK(vMain), 0, vMain)':''}

VAR RawData =
    FILTER(
        ADDCOLUMNS(
            SUMMARIZE('${tableName}', '${tableName}'${xField}),
            "SalesVal", ${yMeasure}
        ),
        [SalesVal] > 0 && NOT(ISBLANK([SalesVal]))
    )

${topNF?`VAR TopData  = TOPN(${topN}, RawData, [SalesVal], DESC)`:'VAR TopData = RawData'}
VAR MaxSales   = MAXX(TopData, [SalesVal])
VAR TotalSales = SUMX(TopData, [SalesVal])
VAR RowCount   = COUNTROWS(TopData)

VAR RankedData =
    ADDCOLUMNS(
        TopData,
        "Rank",  RANKX(TopData, [SalesVal], , DESC, DENSE),
        "Color", SWITCH(MOD(RANKX(TopData,[SalesVal],,DESC,DENSE),7),
                    1,"#00E5FF",2,"#FF00FF",3,"#39FF14",
                    4,"#FFEA00",5,"#FF3D00",6,"#7D1DFF",0,MainColor,AccentColor)
    )

VAR PadL   = 44
VAR PadT   = ${PT}
VAR PadB   = 64
VAR InnerH = H - PadT - PadB
VAR InnerW = W - PadL * 2
VAR SlotW  = DIVIDE(InnerW, RowCount, InnerW)
VAR ColW   = MIN(55, SlotW * 0.56)

VAR ColsHTML =
    CONCATENATEX(
        RankedData,
        VAR R     = [Rank]
        VAR BH    = MAX(DIVIDE([SalesVal], MaxSales, 0) * InnerH, 4)
        VAR X     = PadL + (R-1)*SlotW + (SlotW-ColW)/2
        VAR Y     = PadT + InnerH - BH
        VAR Color = [Color]
        VAR Delay = FORMAT((R-1)*0.1,"0.##")
        VAR FmtV  = IF([SalesVal]>=1000000,FORMAT([SalesVal]/1000000,"0.0")&"M",FORMAT([SalesVal]/1000,"0")&"K") & " ${cur}"
        RETURN
        "<g style='cursor:pointer'>" &
        "<rect x='" & FORMAT(X,"0.#") & "' y='" & FORMAT(Y,"0.#") & "' width='" & ColW & "' height='" & FORMAT(BH,"0.#") & "' rx='6' fill='" & Color & "' opacity='.9' class='a' style='animation-delay:" & Delay & "s;filter:drop-shadow(0 0 8px " & Color & "40)'/>" &
        "<text x='" & FORMAT(X+ColW/2,"0.#") & "' y='" & FORMAT(Y-8,"0.#") & "' text-anchor='middle' font-size='" & DataLabelSz & "' font-weight='800' fill='" & DataLabelCl & "'>" & FmtV & "</text>" &
        "<text x='" & FORMAT(X+ColW/2,"0.#") & "' y='" & (PadT+InnerH+22) & "' text-anchor='middle' font-size='" & XLabelSz & "' fill='" & TextSoft & "'>" & LEFT('${tableName}'${xField},6) & "</text>" &
        "</g>",
        "", [Rank], ASC
    )

RETURN
"<style>@keyframes si{from{transform:scaleY(0);opacity:0}to{transform:scaleY(1);opacity:1}} .a{animation:si " & AnimDur & " cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:bottom;} text{font-family:" & FontFamily & ";}</style>" &
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " & W & " " & H & "' style='background:" & BG & ";'>" &
"<defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='" & MainColor & "'/><stop offset='100%' stop-color='" & AccentColor & "'/></linearGradient></defs>" &
"<text x='40' y='" & (TitleSize*1.1+32) & "' font-size='" & TitleSize & "' font-weight='" & TitleWeight & "' fill='" & TitleColor & "'>${_s(c.title)}</text>" &
"<line x1='" & PadL & "' y1='" & (PadT+InnerH) & "' x2='" & (PadL+InnerW) & "' y2='" & (PadT+InnerH) & "' stroke='" & TextSoft & "' stroke-opacity='.2' stroke-width='1.5'/>" &
ColsHTML &
"</svg>"`;
  },

  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Column Chart — أضف بيانات</text></svg>`,
};

/* ═══════════════════════ PIE / DONUT ═══════════════════════ */
function _makePieDonut(isDonut){
  const id=isDonut?'donut':'pie';
  const label=isDonut?'Donut':'Pie';
  return {
    id,label,icon:isDonut?'🍩':'🥧',sub:isDonut?'حلقي':'دائري',
    anims:['fadeIn','scaleIn','rotateIn','bounceIn','pulsate','fadeUp'],
    animDefault:'fadeIn',

    getAnimCSS(animId,dur){
      const d=`${dur}ms`;
      const map={
        fadeIn:   `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
        scaleIn:  `@keyframes si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;}`,
        rotateIn: `@keyframes ri{from{transform:rotate(-90deg) scale(0);opacity:0}to{transform:rotate(0) scale(1);opacity:1}} .a{animation:ri ${d} cubic-bezier(.4,0,.2,1) forwards;transform-box:fill-box;transform-origin:center;}`,
        bounceIn: `@keyframes bi{0%{transform:scale(0)}55%{transform:scale(1.1)}100%{transform:scale(1)}} .a{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:center;}`,
        pulsate:  `@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}} .a{animation:pu 2.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}`,
        fadeUp:   `@keyframes fu{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} ease forwards;}`,
      };
      return map[animId]||map.fadeIn;
    },

    renderSVG(c){
      const {W,H,c1,ts,tm,data,dur,anim:an,stagger:sg}=c;
      if(!data.length)return this._empty(c);
      const animCSS=this.getAnimCSS(an,dur);
      const CX=W*.36,CY=H*.56,R=Math.min(W,H)*(isDonut?.24:.27),SW=isDonut?34:42;
      const total=data.reduce((s,r)=>s+(+r.val),0)||1;
      const PALETTE=['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF','#FF6B6B','#4ECDC4','#F59E0B'];
      let cum=0;
      const slices=data.map((r,i)=>{
        const pct=+r.val/total;const s=cum;cum+=pct;
        const a1=(s*2*Math.PI)-Math.PI/2,a2=((cum-(data.length>1?.007:0))*2*Math.PI)-Math.PI/2;
        const sx=CX+R*Math.cos(a1),sy=CY+R*Math.sin(a1),ex=CX+R*Math.cos(a2),ey=CY+R*Math.sin(a2);
        const col=PALETTE[i%PALETTE.length],dly=(i*sg).toFixed(2);
        return data.length===1?`<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R}" fill="none" stroke="${col}" stroke-width="${SW}" stroke-linecap="round" class="a"/>`:
          `<path d="M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${R} ${R} 0 ${pct>.5?1:0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}" fill="none" stroke="${col}" stroke-width="${SW}" stroke-linecap="round" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 0 8px ${col}60)"/>`;
      }).join('');
      const legs=data.slice(0,8).map((r,i)=>{const col=PALETTE[i%PALETTE.length],ly=150+i*32;return `<circle cx="${(W*.73+5).toFixed(0)}" cy="${ly}" r="6" fill="${col}" class="a" style="animation-delay:${(i*.1+.6).toFixed(2)}s"/><text x="${(W*.73+20).toFixed(0)}" y="${ly+5}" font-size="12" fill="${ts}" class="a" style="animation-delay:${(i*.1+.7).toFixed(2)}s">${_s(r.label).substring(0,13)}</text><text x="${W-22}" y="${ly+5}" text-anchor="end" font-size="12" font-weight="800" fill="${tm}" class="a" style="animation-delay:${(i*.1+.7).toFixed(2)}s">${(+r.val/total*100).toFixed(1)}%</text>`;}).join('');
      const bg2=isDonut?`<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R}" fill="none" stroke="${ts}" stroke-opacity=".07" stroke-width="${SW+4}"/>`:`<circle cx="${CX.toFixed(1)}" cy="${CY.toFixed(1)}" r="${R+20}" fill="${ts}" opacity=".04"/>`;
      return `${_head(c,animCSS)}${bg2}${slices}<text x="${CX.toFixed(1)}" y="${(CY-10).toFixed(1)}" font-size="10" fill="${ts}" text-anchor="middle" font-weight="700">TOTAL</text><text x="${CX.toFixed(1)}" y="${(CY+22).toFixed(1)}" font-size="25" font-weight="900" fill="${c1}" text-anchor="middle">${_f(total)} ${c.cur}</text><line x1="${(W*.7).toFixed(0)}" y1="130" x2="${W-18}" y2="130" stroke="${ts}" stroke-opacity=".15" stroke-width="1"/>${legs}</svg>`;
    },

    generateDAX(c,opts){
      const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
      const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,cur,anim:an}=c;
      const CX=Math.round(W*.36),CY=Math.round(H*.56),R=Math.round(Math.min(W,H)*(isDonut?.24:.27)),SW=isDonut?34:42;
      return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- ${label.toUpperCase()} CHART — ${c.title}
-- ============================================================

VAR MainColor   = "${c1}"
VAR AccentColor = "${c2}"
VAR BG          = "${bg}"
VAR TextMain    = "${tm}"
VAR TextSoft    = "${ts}"
VAR TitleColor  = "${tCol}"
VAR TitleSize   = ${tSz}
VAR TitleWeight = "${tWt}"
VAR FontFamily  = "${font}"
VAR W = ${W}
VAR H = ${H}
VAR AnimDur = "${dur}ms"
VAR CX = ${CX}
VAR CY = ${CY}
VAR Radius = ${R}
VAR StrokeW = ${SW}

VAR vMain = ${yMeasure}
${isbl?'VAR vSafe = IF(ISBLANK(vMain), 0, vMain)':''}

VAR RawData =
    FILTER(
        ADDCOLUMNS(
            SUMMARIZE('${tableName}', '${tableName}'${xField}),
            "SalesVal", ${yMeasure}
        ),
        [SalesVal] > 0 && NOT(ISBLANK([SalesVal]))
    )

${topNF?`VAR TopData  = TOPN(${topN}, RawData, [SalesVal], DESC)`:'VAR TopData = RawData'}
VAR TotalSales = SUMX(TopData, [SalesVal])
VAR RowCount   = COUNTROWS(TopData)
VAR TotalFmt   = IF(TotalSales>=1000000,FORMAT(TotalSales/1000000,"0.0")&"M",FORMAT(TotalSales/1000,"0")&"K") & " ${cur}"

VAR RankedData =
    ADDCOLUMNS(TopData,
        "Rank",  RANKX(TopData,[SalesVal],,DESC,DENSE),
        "Color", SWITCH(MOD(RANKX(TopData,[SalesVal],,DESC,DENSE),7),
                    1,"#00E5FF",2,"#FF00FF",3,"#39FF14",
                    4,"#FFEA00",5,"#FF3D00",6,"#7D1DFF",0,MainColor,AccentColor))

VAR DataWithAngles =
    ADDCOLUMNS(RankedData,
        "StartPct", VAR CR=[Rank] RETURN SUMX(FILTER(RankedData,[Rank]<CR),DIVIDE([SalesVal],TotalSales,0)),
        "EndPct",   VAR CR=[Rank] RETURN SUMX(FILTER(RankedData,[Rank]<=CR),DIVIDE([SalesVal],TotalSales,0)))

VAR SlicesTable =
    ADDCOLUMNS(DataWithAngles,
        "LA", IF([EndPct]-[StartPct]>0.5,1,0),
        "SX", CX + Radius * SIN([StartPct]*2*PI()),
        "SY", CY - Radius * COS([StartPct]*2*PI()),
        "EX", CX + Radius * SIN(([EndPct]-IF(RowCount>1,0.007,0))*2*PI()),
        "EY", CY - Radius * COS(([EndPct]-IF(RowCount>1,0.007,0))*2*PI()))

VAR SlicesHTML =
    CONCATENATEX(SlicesTable,
        IF(RowCount=1,
            "<circle cx='" & CX & "' cy='" & CY & "' r='" & Radius & "' fill='none' stroke='" & [Color] & "' stroke-width='" & StrokeW & "' stroke-linecap='round' class='a'/>",
            "<path d='M " & [SX] & " " & [SY] & " A " & Radius & " " & Radius & " 0 " & [LA] & " 1 " & [EX] & " " & [EY] & "' fill='none' stroke='" & [Color] & "' stroke-width='" & StrokeW & "' stroke-linecap='round' class='a' style='animation-delay:" & FORMAT(([Rank]-1)*0.1,"0.##") & "s;filter:drop-shadow(0 0 8px " & [Color] & "60)'/>"
        ), "", [Rank], ASC)

VAR LegendsHTML =
    CONCATENATEX(TOPN(8,SlicesTable,[Rank],ASC),
        VAR LY = ${Math.round(H*.22)} + ([Rank]-1)*32
        RETURN
        "<circle cx='${Math.round(W*.73+5)}' cy='" & LY & "' r='6' fill='" & [Color] & "'/>" &
        "<text x='${Math.round(W*.73+20)}' y='" & (LY+5) & "' font-size='12' fill='" & TextSoft & "'>" & LEFT('${tableName}'${xField},13) & "</text>" &
        "<text x='${W-22}' y='" & (LY+5) & "' text-anchor='end' font-size='12' font-weight='800' fill='" & TextMain & "'>" & FORMAT(DIVIDE([SalesVal],TotalSales,0),"0.0%") & "</text>",
        "", [Rank], ASC)

RETURN
"<style>@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi " & AnimDur & " ease forwards;} text{font-family:" & FontFamily & ";}</style>" &
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " & W & " " & H & "' style='background:" & BG & ";'>" &
"<text x='40' y='" & (TitleSize*1.1+32) & "' font-size='" & TitleSize & "' font-weight='" & TitleWeight & "' fill='" & TitleColor & "'>${_s(c.title)}</text>" &
${isDonut?`"<circle cx='" & CX & "' cy='" & CY & "' r='" & Radius & "' fill='none' stroke='" & TextSoft & "' stroke-opacity='.07' stroke-width='" & (StrokeW+4) & "'/>" &`:`"<circle cx='" & CX & "' cy='" & CY & "' r='" & (Radius+20) & "' fill='" & TextSoft & "' opacity='.04'/>" &`}
SlicesHTML &
"<text x='" & CX & "' y='" & (CY-10) & "' font-size='10' fill='" & TextSoft & "' text-anchor='middle' font-weight='700'>TOTAL</text>" &
"<text x='" & CX & "' y='" & (CY+22) & "' font-size='25' font-weight='900' fill='" & MainColor & "' text-anchor='middle'>" & TotalFmt & "</text>" &
LegendsHTML &
"</svg>"`;
    },
    _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>${label} — أضف بيانات</text></svg>`,
  };
}
window.ChartPie   = _makePieDonut(false);
window.ChartDonut = _makePieDonut(true);

/* ═══════════════════════ KPI CARDS ═══════════════════════ */
window.ChartKPI = {
  id:'kpi',label:'KPI Cards',icon:'💎',sub:'بطاقات',
  anims:['fadeUp','scaleIn','bounceIn','slideRight','fadeIn','sequential'],
  animDefault:'fadeUp',
  getAnimCSS(animId,dur){
    const d=`${dur}ms`,map={
      fadeUp:    `@keyframes fu{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} cubic-bezier(.4,0,.2,1) forwards;}`,
      scaleIn:   `@keyframes si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;}`,
      bounceIn:  `@keyframes bi{0%{transform:scale(0);opacity:0}55%{transform:scale(1.08)}100%{transform:scale(1);opacity:1}} .a{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:bottom;}`,
      slideRight:`@keyframes sr{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}} .a{opacity:0;animation:sr ${d} ease forwards;}`,
      fadeIn:    `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
      sequential:`@keyframes sq{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:sq ${d} ease forwards;}`,
    };return map[animId]||map.fadeUp;
  },
  renderSVG(c){
    const {W,H,c1,c2,ts,tm,data,dur,anim:an,stagger:sg,xSz}=c;
    const animCSS=this.getAnimCSS(an,dur);
    const PALETTE=['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF'];
    const n=Math.min(data.length||1,6),cw=(W-60)/n-12,ch=H-80;
    const items=data.length?data.slice(0,6):[{label:'KPI',val:0,val2:0}];
    const cards=items.map((r,i)=>{
      const x=30+i*(cw+12),col=i===0?c1:i===1?c2:PALETTE[(i+2)%PALETTE.length],dly=(i*sg).toFixed(2);
      return `<rect x="${x}" y="26" width="${cw}" height="${ch}" rx="16" fill="${tm}" fill-opacity=".04" stroke="${col}" stroke-opacity=".22" stroke-width="1.5" class="a" style="animation-delay:${dly}s"/>
<rect x="${x}" y="${H-20}" width="${cw}" height="4" rx="2" fill="${col}" opacity=".8"/>
<text x="${x+cw/2}" y="${H*.38+10}" text-anchor="middle" font-size="${xSz}" font-weight="700" fill="${ts}" letter-spacing="1.5">${_s(r.label).toUpperCase().substring(0,10)}</text>
<text x="${x+cw/2}" y="${H*.65}" text-anchor="middle" font-size="${Math.min(30,Math.round(cw*.22))}" font-weight="900" fill="${tm}" class="a" style="animation-delay:${(+dly+.12).toFixed(2)}s">${_f(r.val)}</text>
${r.val2?`<text x="${x+cw/2}" y="${H*.65+20}" text-anchor="middle" font-size="11" fill="${ts}" opacity=".6">${_f(r.val2)}</text>`:''}`;
    }).join('');
    return `${_head(c,animCSS)}${cards}</svg>`;
  },
  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,y2Msr,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,cur,anim:an}=c;
    return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- KPI CARDS — ${c.title}
-- ============================================================
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"
VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR v1=${yMeasure}${y2Msr?`\nVAR v2=${y2Msr}`:''}
${isbl?`VAR s1=IF(ISBLANK(v1),0,v1)${y2Msr?'\nVAR s2=IF(ISBLANK(v2),0,v2)':''}`:'VAR s1=v1'}
VAR CardW=DIVIDE(W-60,6,100)-12
VAR CardH=H-80
RETURN
"<style>@keyframes fu{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu " & AnimDur & " cubic-bezier(.4,0,.2,1) forwards;} text{font-family:" & FontFamily & ";}</style>" &
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " & W & " " & H & "' style='background:" & BG & ";'>" &
"<text x='40' y='" & (TitleSize*1.1+32) & "' font-size='" & TitleSize & "' font-weight='" & TitleWeight & "' fill='" & TitleColor & "'>${_s(c.title)}</text>" &
"<rect x='30' y='26' width='" & CardW & "' height='" & CardH & "' rx='16' fill='" & TextMain & "' fill-opacity='.04' stroke='" & MainColor & "' stroke-opacity='.22' stroke-width='1.5' class='a'/>" &
"<rect x='30' y='" & (H-20) & "' width='" & CardW & "' height='4' rx='2' fill='" & MainColor & "' opacity='.8'/>" &
"<text x='" & (30+CardW/2) & "' y='" & (H*0.65) & "' text-anchor='middle' font-size='28' font-weight='900' fill='" & TextMain & "' class='a'>" & IF(s1>=1000000,FORMAT(s1/1000000,"0.0")&"M",FORMAT(s1/1000,"0")&"K") & " ${cur}</text>" &
"</svg>"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>KPI Cards — أضف بيانات</text></svg>`,
};

/* ═══════════════════════ GAUGE ═══════════════════════ */
window.ChartGauge = {
  id:'gauge',label:'Gauge',icon:'⏱️',sub:'مؤشر',
  anims:['fillGauge','fadeIn','scaleIn','bounceIn'],
  animDefault:'fillGauge',
  getAnimCSS(animId,dur){
    return `@keyframes fg{to{stroke-dashoffset:0}} .gp{animation:fg ${dur}ms cubic-bezier(.4,0,.2,1) forwards;} @keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${dur}ms ease forwards;}`;
  },
  renderSVG(c){
    const {W,H,c1,ts,tm,data,dur}=c;
    const animCSS=this.getAnimCSS(c.anim,dur);
    const val=+(data[0]?.val||75),max=+(data[1]?.val||100)||100;
    const pct=Math.min(Math.max(val/max,0),1);
    const CX=W/2,CY=H*.62,R=Math.min(W,H)*.33;
    const a0=Math.PI*.75,aRng=Math.PI*1.5,aEnd=a0+aRng*pct;
    const sx=CX+R*Math.cos(a0),sy=CY+R*Math.sin(a0);
    const bx=CX+R*Math.cos(a0+aRng),by=CY+R*Math.sin(a0+aRng);
    const px=CX+R*Math.cos(aEnd),py=CY+R*Math.sin(aEnd);
    const circ=2*Math.PI*R,dl=(circ*pct*.75).toFixed(2),gl=(circ*.75-circ*pct*.75).toFixed(2);
    const gaugeCSS=`@keyframes fg{to{stroke-dashoffset:0}} .gp{stroke-dasharray:${dl} ${gl};stroke-dashoffset:${dl};animation:fg ${dur}ms cubic-bezier(.4,0,.2,1) forwards;}`;
    return `${_head(c,gaugeCSS)}<path d="M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${R} ${R} 0 1 1 ${bx.toFixed(2)} ${by.toFixed(2)}" fill="none" stroke="${ts}" stroke-opacity=".12" stroke-width="26" stroke-linecap="round"/><path class="gp" d="M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${R} ${R} 0 ${pct>.666?1:0} 1 ${px.toFixed(2)} ${py.toFixed(2)}" fill="none" stroke="url(#g1)" stroke-width="26" stroke-linecap="round" filter="url(#gf)"/><circle cx="${CX}" cy="${CY}" r="10" fill="${c1}"/><text x="${CX}" y="${CY-18}" font-size="46" font-weight="900" fill="${tm}" text-anchor="middle">${Math.round(pct*100)}%</text><text x="${CX}" y="${CY+18}" font-size="13" fill="${ts}" text-anchor="middle">${_f(val)} / ${_f(max)} ${c.cur}</text></svg>`;
  },
  generateDAX(c,opts){
    const {measureName,yMeasure,y2Msr,dur,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,cur}=c;
    return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- GAUGE CHART — ${c.title}
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"
VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR vV  = ${yMeasure}
VAR vTg = ${y2Msr||'[Target]'}
VAR SafeV = IF(ISBLANK(vV),0,vV)
VAR SafeT = IF(ISBLANK(vTg),100,vTg)
VAR Pct   = MIN(DIVIDE(SafeV,SafeT,0),1)
VAR CX    = W/2  VAR CY = H*0.62  VAR Rad = MIN(W,H)*0.33
VAR Circ  = 2*PI()*Rad
VAR DashL = Circ*Pct*0.75
VAR GapL  = Circ*0.75-DashL
VAR a0    = PI()*0.75
VAR aE    = a0+PI()*1.5*Pct
VAR SX=CX+Rad*COS(a0)  VAR SY=CY+Rad*SIN(a0)
VAR BX=CX+Rad*COS(a0+PI()*1.5)  VAR BY=CY+Rad*SIN(a0+PI()*1.5)
VAR PX=CX+Rad*COS(aE)  VAR PY=CY+Rad*SIN(aE)
VAR AF    = IF(Pct>0.666,1,0)
VAR FmtPct= FORMAT(Pct,"0%")
RETURN
"<style>@keyframes fg{to{stroke-dashoffset:0}} .gp{stroke-dasharray:" & DashL & " " & GapL & ";stroke-dashoffset:" & DashL & ";animation:fg " & AnimDur & " cubic-bezier(.4,0,.2,1) forwards;} text{font-family:" & FontFamily & ";}</style>" &
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " & W & " " & H & "' style='background:" & BG & ";'>" &
"<defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='" & MainColor & "'/><stop offset='100%' stop-color='" & AccentColor & "'/></linearGradient><filter id='gf'><feGaussianBlur stdDeviation='5' result='b'/><feMerge><feMergeNode in='b'/><feMergeNode in='SourceGraphic'/></feMerge></filter></defs>" &
"<text x='40' y='" & (TitleSize*1.1+32) & "' font-size='" & TitleSize & "' font-weight='" & TitleWeight & "' fill='" & TitleColor & "'>${_s(c.title)}</text>" &
"<path d='M " & SX & " " & SY & " A " & Rad & " " & Rad & " 0 1 1 " & BX & " " & BY & "' fill='none' stroke='" & TextSoft & "' stroke-opacity='.12' stroke-width='26' stroke-linecap='round'/>" &
"<path class='gp' d='M " & SX & " " & SY & " A " & Rad & " " & Rad & " 0 " & AF & " 1 " & PX & " " & PY & "' fill='none' stroke='url(#g1)' stroke-width='26' stroke-linecap='round' filter='url(#gf)'/>" &
"<text x='" & CX & "' y='" & (CY-18) & "' font-size='46' font-weight='900' fill='" & TextMain & "' text-anchor='middle'>" & FmtPct & "</text>" &
"</svg>"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Gauge — أضف قيمة وهدف</text></svg>`,
};

/* ═══════════════════════ RADAR ═══════════════════════ */
window.ChartRadar = {
  id:'radar',label:'Radar',icon:'🕸️',sub:'شبكي',
  anims:['scaleIn','fadeIn','fadeUp','bounceIn','pulsate'],
  animDefault:'scaleIn',
  getAnimCSS(animId,dur){
    const d=`${dur}ms`,map={
      scaleIn: `@keyframes si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;}`,
      fadeIn:  `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
      fadeUp:  `@keyframes fu{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} ease forwards;}`,
      bounceIn:`@keyframes bi{0%{transform:scale(0)}55%{transform:scale(1.1)}100%{transform:scale(1)}} .a{animation:bi ${d} forwards;transform-box:fill-box;transform-origin:center;}`,
      pulsate: `@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}} .a{animation:pu 2.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center;}`,
    };return map[animId]||map.scaleIn;
  },
  renderSVG(c){
    const {W,H,c1,ts,data,dur,anim:an}=c;
    if(!data.length)return this._empty(c);
    const animCSS=this.getAnimCSS(an,dur);
    const CX=W/2,CY=H*.56,R=Math.min(W,H)*.3,n=data.length;
    const maxV=Math.max(...data.map(r=>+r.val),1);
    const angs=data.map((_,i)=>(2*Math.PI*i/n)-Math.PI/2);
    const web=Array.from({length:5},(_,k)=>{const r=R*(k+1)/5;return `<polygon points="${angs.map(a=>`${(CX+r*Math.cos(a)).toFixed(1)},${(CY+r*Math.sin(a)).toFixed(1)}`).join(' ')}" fill="none" stroke="${ts}" stroke-opacity=".1" stroke-width="1"/>`;}).join('')+angs.map(a=>`<line x1="${CX}" y1="${CY}" x2="${(CX+R*Math.cos(a)).toFixed(1)}" y2="${(CY+R*Math.sin(a)).toFixed(1)}" stroke="${ts}" stroke-opacity=".1" stroke-width="1"/>`).join('');
    const dPts=data.map((r,i)=>{const p=+r.val/maxV;return `${(CX+R*p*Math.cos(angs[i])).toFixed(1)},${(CY+R*p*Math.sin(angs[i])).toFixed(1)}`;}).join(' ');
    const lbls=data.map((r,i)=>{const lx=CX+(R+26)*Math.cos(angs[i]),ly=CY+(R+26)*Math.sin(angs[i]);return `<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="${ts}">${_s(r.label).substring(0,7)}</text>`;}).join('');
    const pts2=c.showPts?data.map((r,i)=>{const p=+r.val/maxV;return `<circle cx="${(CX+R*p*Math.cos(angs[i])).toFixed(1)}" cy="${(CY+R*p*Math.sin(angs[i])).toFixed(1)}" r="5" fill="#fff" stroke="${c1}" stroke-width="2"/>`;}).join(''):'';
    return `${_head(c,animCSS)}${web}<polygon points="${dPts}" fill="${c1}" fill-opacity=".14" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round" class="a"/><polygon points="${dPts}" fill="none" stroke="url(#g1)" stroke-width="2.5" stroke-linejoin="round"/>${pts2}${lbls}</svg>`;
  },
  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,anim:an}=c;
    return `${measureName} =
${daxCmt?`-- ${daxCmt}\n`:''}-- RADAR CHART — ${c.title}
VAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"
VAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"
VAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"
VAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"
VAR CX=W/2  VAR CY=H*0.56  VAR R=MIN(W,H)*0.3
VAR vMain=${yMeasure}
${isbl?'VAR vSafe=IF(ISBLANK(vMain),0,vMain)':''}
VAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}),[SalesVal]>0)
${topNF?`VAR TopData=TOPN(${topN},RawData,[SalesVal],DESC)`:'VAR TopData=RawData'}
VAR MaxSales=MAXX(TopData,[SalesVal])
VAR RowCount=COUNTROWS(TopData)
VAR SortedData=ADDCOLUMNS(TopData,"Idx",RANKX(TopData,[SalesVal],,ASC,DENSE)-1)
VAR PointsT=ADDCOLUMNS(SortedData,"Angle",DIVIDE([Idx],RowCount,0)*2*PI()-PI()/2,"Pct",DIVIDE([SalesVal],MaxSales,0))
VAR DataPath=CONCATENATEX(PointsT,VAR PX=CX+R*[Pct]*COS([Angle]) VAR PY=CY+R*[Pct]*SIN([Angle]) RETURN IF([Idx]=0,"M ","L ")&FORMAT(PX,"0.#")&","&FORMAT(PY,"0.#")," ",[Idx],ASC)
VAR LabelsHTML=CONCATENATEX(PointsT,VAR LX=CX+(R+26)*COS([Angle]) VAR LY=CY+(R+26)*SIN([Angle]) RETURN "<text x='"&FORMAT(LX,"0.#")&"' y='"&FORMAT(LY+4,"0.#")&"' text-anchor='middle' font-size='11' fill='"&TextSoft&"'>"&LEFT('${tableName}'${xField},7)&"</text>","",[Idx],ASC)
RETURN
"<style>@keyframes si{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}} .a{animation:si "&AnimDur&" cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;} text{font-family:"&FontFamily&";}</style>"&
"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "&W&" "&H&"' style='background:"&BG&";'>"&
"<defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='0'><stop offset='0%' stop-color='"&MainColor&"'/><stop offset='100%' stop-color='"&AccentColor&"'/></linearGradient></defs>"&
"<text x='40' y='"&(TitleSize*1.1+32)&"' font-size='"&TitleSize&"' font-weight='"&TitleWeight&"' fill='"&TitleColor&"'>${_s(c.title)}</text>"&
"<polygon points='"&DataPath&"' fill='"&MainColor&"' fill-opacity='.14' stroke='url(#g1)' stroke-width='2.5' stroke-linejoin='round' class='a'/>"&
LabelsHTML&"</svg>"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Radar — أضف بيانات</text></svg>`,
};

/* ═══════════════════════ SCATTER ═══════════════════════ */
window.ChartScatter = {
  id:'scatter',label:'Scatter',icon:'✦',sub:'مشتت',
  anims:['scaleIn','bounceIn','fadeIn','fadeUp','pulsate'],
  animDefault:'scaleIn',
  getAnimCSS(animId,dur){return window.ChartRadar.getAnimCSS(animId,dur);},
  renderSVG(c){
    const {W,H,ts,data,dur,anim:an,xSz,xCol,stagger:sg}=c;
    if(!data.length)return this._empty(c);
    const animCSS=this.getAnimCSS(an,dur);
    const PT=Math.round(c.tSz*1.1+52),PL=68,PB=64,iW=W-PL-55,iH=H-PT-PB,n=data.length;
    const maxV=Math.max(...data.map(r=>+r.val),1),maxV2=Math.max(...data.map(r=>+r.val2||20),1);
    const PALETTE=['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF','#FF6B6B'];
    const cx=(i)=>n<=1?(PL+PL+iW)/2:PL+(i/(n-1))*iW;
    const cy=(v)=>PT+iH-(v/maxV)*iH;
    const gl=c.showGrid?Array.from({length:4},(_,k)=>`<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${PL+iW}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".07" stroke-width="1" stroke-dasharray="4"/>`).join(''):'';
    const dots=data.map((r,i)=>{
      const x=cx(i),y=cy(+r.val),sz=Math.max(7,Math.min(22,(+r.val2||20)/maxV2*20+6));
      const col=PALETTE[i%PALETTE.length],dly=(i*sg).toFixed(2);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${sz}" fill="${col}" opacity=".75" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 0 5px ${col}60)"/><text x="${x.toFixed(1)}" y="${(y-sz-5).toFixed(1)}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(r.label).substring(0,5)}</text>`;
    }).join('');
    return `${_head(c,animCSS)}${gl}<line x1="${PL}" y1="${PT}" x2="${PL}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".15" stroke-width="1"/><line x1="${PL}" y1="${PT+iH}" x2="${PL+iW}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".15" stroke-width="1"/>${dots}</svg>`;
  },
  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,cur,anim:an}=c;
    return `${measureName} =\n${daxCmt?`-- ${daxCmt}\n`:''}-- SCATTER CHART — ${c.title}\nVAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"\nVAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"\nVAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"\nVAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"\n-- نفس هيكل Bar مع تغيير العناصر إلى دوائر متغيرة الحجم\nRETURN "-- يتطلب تخصيص إضافي حسب بياناتك"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Scatter — أضف بيانات</text></svg>`,
};

/* ═══════════════════════ FUNNEL ═══════════════════════ */
window.ChartFunnel = {
  id:'funnel',label:'Funnel',icon:'📐',sub:'قمعي',
  anims:['fadeUp','slideRight','scaleIn','fadeIn','sequential'],
  animDefault:'fadeUp',
  getAnimCSS(animId,dur){
    const d=`${dur}ms`,map={
      fadeUp:    `@keyframes fu{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu ${d} ease forwards;}`,
      slideRight:`@keyframes sr{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:translateX(0)}} .a{opacity:0;animation:sr ${d} ease forwards;}`,
      scaleIn:   `@keyframes si{from{transform:scaleX(0);opacity:0}to{transform:scaleX(1);opacity:1}} .a{animation:si ${d} cubic-bezier(.34,1.56,.64,1) forwards;transform-box:fill-box;transform-origin:center;}`,
      fadeIn:    `@keyframes fi{from{opacity:0}to{opacity:1}} .a{opacity:0;animation:fi ${d} ease forwards;}`,
      sequential:`@keyframes sq{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:sq ${d} ease forwards;}`,
    };return map[animId]||map.fadeUp;
  },
  renderSVG(c){
    const {W,H,data,dur,anim:an,stagger:sg}=c;
    if(!data.length)return this._empty(c);
    const animCSS=this.getAnimCSS(an,dur);
    const PALETTE=['#00E5FF','#FF00FF','#39FF14','#FFEA00','#FF3D00','#7D1DFF','#0088FF','#FF6B6B'];
    const maxV=+(data[0]?.val)||1,segH=(H-180)/data.length,CX=W/2,mW=W*.54;
    const segs=data.map((r,i)=>{
      const pct=+r.val/maxV,np=data[i+1]?+data[i+1].val/maxV:pct*.55;
      const w=mW*pct,nw=mW*np,y=155+i*segH,col=PALETTE[i%PALETTE.length],dly=(i*sg).toFixed(2);
      return `<polygon points="${CX-w/2},${y} ${CX+w/2},${y} ${CX+nw/2},${y+segH} ${CX-nw/2},${y+segH}" fill="${col}" fill-opacity=".85" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 4px 8px ${col}40)"/><text x="${CX}" y="${y+segH/2+5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${_s(r.label)}: ${_f(r.val)}</text>`;
    }).join('');
    return `${_head(c,animCSS)}${segs}</svg>`;
  },
  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,anim:an}=c;
    return `${measureName} =\n${daxCmt?`-- ${daxCmt}\n`:''}-- FUNNEL CHART — ${c.title}\nVAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"\nVAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"\nVAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"\nVAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"\nVAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}),[SalesVal]>0)\n${topNF?`VAR TopData=TOPN(${topN},RawData,[SalesVal],DESC)`:'VAR TopData=RawData'}\nVAR MaxSales=MAXX(TopData,[SalesVal])\nVAR RowCount=COUNTROWS(TopData)\nVAR RankedData=ADDCOLUMNS(TopData,"Rank",RANKX(TopData,[SalesVal],,DESC,DENSE),"Color",SWITCH(MOD(RANKX(TopData,[SalesVal],,DESC,DENSE),7),1,"#00E5FF",2,"#FF00FF",3,"#39FF14",4,"#FFEA00",5,"#FF3D00",6,"#7D1DFF",0,MainColor,AccentColor))\nVAR CX=W/2 VAR MaxW=W*0.54 VAR SegH=(H-180)/RowCount\nVAR SegsHTML=CONCATENATEX(RankedData,VAR R=[Rank] VAR Pct=DIVIDE([SalesVal],MaxSales,0) VAR W1=MaxW*Pct VAR W2=MaxW*(Pct*0.75) VAR Y=155+(R-1)*SegH RETURN "<polygon points='"&(CX-W1/2)&","&Y&" "&(CX+W1/2)&","&Y&" "&(CX+W2/2)&","&(Y+SegH)&" "&(CX-W2/2)&","&(Y+SegH)&"' fill='"&[Color]&"' fill-opacity='.85' class='a' style='animation-delay:"&FORMAT((R-1)*0.12,"0.##")&"s'/><text x='"&CX&"' y='"&(Y+SegH/2+5)&"' text-anchor='middle' font-size='13' font-weight='700' fill='#FFFFFF'>"&LEFT('${tableName}'${xField},20)&": "&IF([SalesVal]>=1000000,FORMAT([SalesVal]/1000000,"0.0M"),FORMAT([SalesVal]/1000,"0K"))&"</text>","",[Rank],ASC)\nRETURN\n"<style>@keyframes fu{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}} .a{opacity:0;animation:fu "&AnimDur&" ease forwards;} text{font-family:"&FontFamily&";}</style>"&\n"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "&W&" "&H&"' style='background:"&BG&";'>"&\n"<text x='40' y='"&(TitleSize*1.1+32)&"' font-size='"&TitleSize&"' font-weight='"&TitleWeight&"' fill='"&TitleColor&"'>${_s(c.title)}</text>"&\nSegsHTML&"</svg>"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Funnel — أضف بيانات</text></svg>`,
};

/* ═══════════════════════ WATERFALL ═══════════════════════ */
window.ChartWaterfall = {
  id:'waterfall',label:'Waterfall',icon:'🏔️',sub:'شلال',
  anims:['fadeUp','scaleIn','bounceIn','slideRight','fadeIn','sequential'],
  animDefault:'fadeUp',
  getAnimCSS(animId,dur){return window.ChartFunnel.getAnimCSS(animId,dur);},
  renderSVG(c){
    const {W,H,c1,c2,ts,data,dur,anim:an,xSz,xCol,dlSz,dlCol,stagger:sg}=c;
    if(!data.length)return this._empty(c);
    const animCSS=this.getAnimCSS(an,dur);
    const PT=Math.round(c.tSz*1.1+52),PL=50,PB=64,iW=W-PL*2,iH=H-PT-PB,n=data.length;
    const maxTot=data.reduce((s,r)=>s+Math.abs(+r.val),0)*1.2||1;
    const cw=Math.min(60,iW/n-8);let run=0;
    const gl=c.showGrid?Array.from({length:4},(_,k)=>`<line x1="${PL}" y1="${(PT+((k+1)/4)*iH).toFixed(0)}" x2="${W-PL}" y2="${(PT+((k+1)/4)*iH).toFixed(0)}" stroke="${ts}" stroke-opacity=".07" stroke-width="1" stroke-dasharray="4"/>`).join(''):'';
    const bars=data.map((r,i)=>{
      const vl=+r.val,base=PT+iH-(run/maxTot)*iH,bh=Math.max(Math.abs(vl/maxTot)*iH,3);
      const by=vl>=0?base-bh:base,x=PL+i*(iW/n)+(iW/n-cw)/2;run+=vl;
      const col=vl>=0?c1:c2,dly=(i*.1).toFixed(2);
      return `<rect x="${x.toFixed(1)}" y="${by.toFixed(1)}" width="${cw}" height="${bh.toFixed(1)}" rx="4" fill="${col}" opacity=".9" class="a" style="animation-delay:${dly}s;filter:drop-shadow(0 0 6px ${col}40)"/><text x="${(x+cw/2).toFixed(1)}" y="${(by-7).toFixed(1)}" text-anchor="middle" font-size="${dlSz}" font-weight="800" fill="${dlCol}">${vl>0?'+':''}${_f(vl)}</text><text x="${(x+cw/2).toFixed(1)}" y="${PT+iH+22}" text-anchor="middle" font-size="${xSz}" fill="${xCol}">${_s(r.label).substring(0,5)}</text>`;
    }).join('');
    return `${_head(c,animCSS)}${gl}<line x1="${PL}" y1="${PT+iH}" x2="${W-PL}" y2="${PT+iH}" stroke="${ts}" stroke-opacity=".18" stroke-width="1.5"/>${bars}</svg>`;
  },
  generateDAX(c,opts){
    const {measureName,tableName,xField,yMeasure,topN,dur,isbl,topNF,daxCmt}=opts;
    const {c1,c2,bg,tm,ts,W,H,tSz,tCol,tWt,font,cur,anim:an}=c;
    return `${measureName} =\n${daxCmt?`-- ${daxCmt}\n`:''}-- WATERFALL CHART — ${c.title}\nVAR MainColor="${c1}" VAR AccentColor="${c2}" VAR BG="${bg}"\nVAR TextMain="${tm}" VAR TextSoft="${ts}" VAR TitleColor="${tCol}"\nVAR TitleSize=${tSz} VAR TitleWeight="${tWt}" VAR FontFamily="${font}"\nVAR W=${W} VAR H=${H} VAR AnimDur="${dur}ms"\nVAR RawData=FILTER(ADDCOLUMNS(SUMMARIZE('${tableName}','${tableName}'${xField}),"SalesVal",${yMeasure}),NOT ISBLANK([SalesVal]))\n${topNF?`VAR TopData=TOPN(${topN},RawData,[SalesVal],DESC)`:'VAR TopData=RawData'}\nVAR TotalAbs=SUMX(TopData,ABS([SalesVal]))*1.2\nVAR RowCount=COUNTROWS(TopData)\nVAR RankedData=ADDCOLUMNS(TopData,"Rank",RANKX(TopData,[SalesVal],,ASC,DENSE))\nVAR PadL=${Math.round(50)} VAR PadT=${Math.round(c.tSz*1.1+52)} VAR PadB=64\nVAR InnerH=H-PadT-PadB VAR InnerW=W-PadL*2\nVAR ColW=MIN(60,DIVIDE(InnerW,RowCount,60)-8)\nVAR SlotW=DIVIDE(InnerW,RowCount,InnerW)\n-- Running total يحتاج EARLIER() في Power BI — راجع التوثيق\nRETURN "-- Waterfall يحتاج حساب Running Total بـ EARLIER() أو بـ التسلسل"\n& "-- اتصل بفريق الدعم لتوليد كود متقدم"`;
  },
  _empty:c=>`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${c.W} ${c.H}' style='background:${c.bg};'><text x='${c.W/2}' y='${c.H/2}' text-anchor='middle' font-size='14' fill='${c.ts}'>Waterfall — أضف بيانات</text></svg>`,
};
