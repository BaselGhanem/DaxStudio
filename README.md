# DAX SVG Studio

توليد مرئيات Power BI احترافية بكود DAX جاهز للنسخ.

## هيكل المشروع

```
dax-studio/
├── index.html          ← الصفحة الرئيسية
├── style.css           ← نظام التصميم الكامل
├── app.js              ← المتحكم الرئيسي والـ Wizard
└── charts/
    ├── bar.js          ← Bar Chart (أفقي)
    ├── column.js       ← Column Chart (عمودي)
    ├── line.js         ← Line Chart (خط اتجاه)
    ├── area.js         ← Area Chart (مساحة)
    ├── pie-donut.js    ← Pie + Donut Charts
    ├── kpi.js          ← KPI Cards
    ├── gauge.js        ← Gauge Chart
    ├── radar.js        ← Radar Chart
    ├── scatter.js      ← Scatter Chart
    ├── funnel.js       ← Funnel Chart
    └── waterfall.js    ← Waterfall Chart
```

## رفع على GitHub Pages

1. أنشئ repository جديد على GitHub
2. ارفع كل الملفات كما هي (مع مجلد `charts/`)
3. روح على **Settings → Pages**
4. اختار **Source: Deploy from a branch**
5. اختار **Branch: main** والمجلد **/ (root)**
6. اضغط **Save** — الموقع يكون جاهز خلال دقيقة

الرابط يكون: `https://username.github.io/repo-name/`

## تعديل شارت معين

كل شارت ملف مستقل وسهل التعديل:

- **Bar**: `charts/bar.js` — عدّل `getAnimCSS()` أو `renderSVG()` أو `generateDAX()`
- **Line/Area**: `charts/line-area.js`
- **باقي الشارتات**: `charts/charts.js`

كل شارت يحتوي على:
- `anims[]` — الأنيميشنات المتوافقة معه
- `animDefault` — الأنيميشن الافتراضي
- `getAnimCSS()` — CSS الأنيميشن الخاص به
- `renderSVG()` — رسم الشارت للبريفيو
- `generateDAX()` — توليد كود DAX الحقيقي
