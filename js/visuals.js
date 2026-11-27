/* ==========================================================
   لوح الصور — رسومات توضيحية لكل شرح وسؤال (SVG داخل الصفحة)
   كل رسمة: { t: نوعها, ...بياناتها, cap: {en, ar} }
   ========================================================== */

const K = { // ألوان الرسومات (تتبع متغيرات CSS حتى تشتغل بالوضعين)
  a: 'var(--k-sky)', b: 'var(--k-coral)', c: 'var(--k-sun)', d: 'var(--k-grass)', e: 'var(--k-grape)',
  ink: 'var(--k-ink)', soft: 'var(--k-soft)', line: 'var(--k-line)', paper: 'var(--k-paper)'
};

function vTxt(x, lang) { return !x ? '' : typeof x === 'string' ? x : (x[lang] || x.en); }

function pieSVG(n, d, size = 84, color = K.b) {
  const r = size / 2 - 4, c = size / 2;
  let s = `<svg class="pie" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="${K.paper}" stroke="${K.ink}" stroke-width="2.5"/>`;
  for (let i = 0; i < d; i++) {
    const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    const big = a1 - a0 > Math.PI ? 1 : 0;
    const path = d === 1 ? `M${c} ${c - r} A${r} ${r} 0 1 1 ${c - .01} ${c - r} Z` : `M${c} ${c} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z`;
    s += `<path d="${path}" fill="${i < n ? color : 'transparent'}" stroke="${K.ink}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  return s + '</svg>';
}

function barSVG(n, d, color, w = 300, h = 42) {
  const seg = w / d;
  let s = `<svg class="fbar" viewBox="-2 -2 ${w + 4} ${h + 4}" aria-hidden="true">`;
  for (let i = 0; i < d; i++) s += `<rect x="${i * seg}" y="0" width="${seg}" height="${h}" rx="6" fill="${i < n ? color : K.paper}" stroke="${K.ink}" stroke-width="2"/>`;
  return s + '</svg>';
}

const emojiRow = (e, n) => Array.from({ length: n }, () => `<span class="em">${e}</span>`).join('');

const VIS = {
  /* أشرطة كسور: rows = [[n, d, label]] */
  bars(v) {
    const colors = [K.b, K.a, K.d, K.e];
    return `<div class="bars">${v.rows.map((r, i) => `<div class="bar-row"><span class="frac">${r[2] || r[0] + '/' + r[1]}</span>${barSVG(r[0], r[1], colors[i % 4])}</div>`).join('')}</div>`;
  },
  /* فطائر كسور مع عملية: items = [[n,d]], op */
  pies(v) {
    const colors = [K.b, K.a, K.d];
    const parts = v.items.map((it, i) => `<div class="pie-item">${pieSVG(it[0], it[1], 96, colors[i % 3])}<span class="frac">${it[0]}/${it[1]}</span></div>`);
    return `<div class="pies">${parts.join(`<span class="op">${v.op || '+'}</span>`)}<span class="op">=</span><span class="qmark">?</span></div>`;
  },
  /* العدّ بقفزات: a و b، والعدد المشترك يلمع */
  skip(v) {
    const row = (k, col) => `<div class="skip-row"><span class="skip-l">${k}، ${2 * k}، ${3 * k}…</span>${Array.from({ length: v.max }, (_, i) => {
      const n = i + 1, on = n % k === 0, both = n % v.a === 0 && n % v.b === 0;
      return `<span class="num ${on ? 'on' : ''} ${on && both ? 'both' : ''}" style="--c:${col}">${n}</span>`;
    }).join('')}</div>`;
    return `<div class="skip">${row(v.a, K.a)}${row(v.b, K.b)}</div>`;
  },
  /* غسيل بنشف بالشمس */
  clothes() {
    const shirt = (x, col) => `<path d="M${x} 70 l14 -8 h20 l14 8 l-8 14 l-6 -3 v40 h-40 v-40 l-6 3 z" fill="${col}" stroke="${K.ink}" stroke-width="2" stroke-linejoin="round"/>`;
    const steam = x => `<path class="steam" d="M${x} 52 q-6 -8 0 -16 q6 -8 0 -16" fill="none" stroke="${K.a}" stroke-width="3" stroke-linecap="round"/>`;
    return `<svg class="scene" viewBox="0 0 320 190" role="img" aria-label="غسيل على الحبل تحت الشمس">
      <rect width="320" height="190" rx="18" fill="var(--k-skybg)"/>
      <g class="sun"><circle cx="270" cy="38" r="22" fill="${K.c}"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<line x1="${270 + 28 * Math.cos(a)}" y1="${38 + 28 * Math.sin(a)}" x2="${270 + 36 * Math.cos(a)}" y2="${38 + 36 * Math.sin(a)}" stroke="${K.c}" stroke-width="4" stroke-linecap="round"/>`; }).join('')}</g>
      <line x1="14" y1="64" x2="236" y2="64" stroke="${K.ink}" stroke-width="2.5"/>
      ${shirt(30, K.b)}${shirt(104, K.a)}${shirt(178, K.d)}
      ${steam(54)}${steam(128)}${steam(202)}
      <rect y="166" width="320" height="24" fill="var(--k-grassbg)"/>
    </svg>`;
  },
  /* دورة الماء */
  cycle(v, lang) {
    const L = { evap: { en: 'Evaporation', ar: 'تبخّر' }, cloud: { en: 'Cloud', ar: 'غيمة' }, rain: { en: 'Rain', ar: 'مطر' }, sea: { en: 'Sea', ar: 'بحر' } };
    const t = k => vTxt(L[k], lang);
    return `<svg class="scene" viewBox="0 0 320 200" role="img" aria-label="دورة الماء">
      <rect width="320" height="200" rx="18" fill="var(--k-skybg)"/>
      <circle cx="275" cy="38" r="20" fill="${K.c}"/>
      <g fill="${K.paper}" stroke="${K.ink}" stroke-width="2"><circle cx="70" cy="44" r="20"/><circle cx="96" cy="36" r="24"/><circle cx="122" cy="46" r="18"/></g>
      <text x="96" y="80" text-anchor="middle" class="lbl">${t('cloud')}</text>
      <g stroke="${K.a}" stroke-width="3" stroke-linecap="round" class="rain"><line x1="74" y1="92" x2="68" y2="106"/><line x1="94" y1="96" x2="88" y2="110"/><line x1="114" y1="92" x2="108" y2="106"/></g>
      <text x="40" y="128" class="lbl">${t('rain')}</text>
      <path d="M0 160 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V200 H0 Z" fill="${K.a}" opacity=".85"/>
      <text x="250" y="190" class="lbl lbl-w">${t('sea')}</text>
      <g class="up" stroke="${K.b}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M200 150 V90"/><path d="M190 100 l10 -12 l10 12"/><path d="M236 150 V100"/><path d="M226 110 l10 -12 l10 12"/>
      </g>
      <text x="218" y="76" text-anchor="middle" class="lbl lbl-b">${t('evap')}</text>
    </svg>`;
  },
  /* حار ولا بارد */
  hotcold(v, lang) {
    const T = { hot: { en: 'Hot day: dries fast', ar: 'يوم شوب: بنشف بسرعة' }, cold: { en: 'Cold day: dries slowly', ar: 'يوم برد: بنشف ببطء' } };
    return `<div class="two">
      <div class="panel-k hot"><span class="em big">☀️</span><span class="em">👕💨</span><b>${vTxt(T.hot, lang)}</b></div>
      <div class="panel-k cold"><span class="em big">❄️</span><span class="em">👕💧</span><b>${vTxt(T.cold, lang)}</b></div></div>`;
  },
  /* حالات المادة */
  states(v, lang) {
    const S = [['🧊', { en: 'Solid', ar: 'صلب' }, { en: 'Ice', ar: 'تلج' }], ['💧', { en: 'Liquid', ar: 'سائل' }, { en: 'Water', ar: 'مي' }], ['☁️', { en: 'Gas', ar: 'غاز' }, { en: 'Vapour', ar: 'بخار' }]];
    return `<div class="three">${S.map(s => `<div class="tile-k"><span class="em big">${s[0]}</span><b>${vTxt(s[1], lang)}</b><small>${vTxt(s[2], lang)}</small></div>`).join('<span class="op">→</span>')}</div>`;
  },
  /* الأرض والشمس: ليل ونهار */
  earth(v, lang) {
    const D = { en: 'Day', ar: 'نهار' }, N = { en: 'Night', ar: 'ليل' }, S = { en: 'Sun', ar: 'الشمس' };
    return `<svg class="scene" viewBox="0 0 320 200" role="img" aria-label="الأرض تدور أمام الشمس">
      <rect width="320" height="200" rx="18" fill="var(--k-nightbg)"/>
      <g fill="#fff" opacity=".7"><circle cx="40" cy="170" r="1.6"/><circle cx="300" cy="24" r="1.6"/><circle cx="290" cy="170" r="1.4"/><circle cx="150" cy="20" r="1.2"/></g>
      <circle cx="58" cy="100" r="38" fill="${K.c}"/>
      ${Array.from({ length: 4 }, (_, i) => `<line x1="104" y1="${70 + i * 20}" x2="150" y2="${70 + i * 20}" stroke="${K.c}" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/>`).join('')}
      <text x="58" y="160" text-anchor="middle" class="lbl lbl-w">${vTxt(S, lang)}</text>
      <g transform="translate(225 100)">
        <circle r="56" fill="#1e3a8a"/>
        <path d="M0 -56 A56 56 0 0 0 0 56 Z" fill="#38bdf8"/>
        <path d="M-30 -20 q10 -14 22 -4 q8 10 -4 18 q-14 6 -18 -14 Z M-18 22 q12 -6 18 6 q-6 12 -18 -6 Z" fill="#4ade80"/>
        <g class="spin"><path d="M-40 -66 A72 72 0 0 1 48 -60" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M40 -70 l10 10 l-14 4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
      </g>
      <text x="196" y="186" text-anchor="middle" class="lbl lbl-w">☀ ${vTxt(D, lang)}</text>
      <text x="262" y="186" text-anchor="middle" class="lbl lbl-w">☾ ${vTxt(N, lang)}</text>
    </svg>`;
  },
  /* صورة كبيرة */
  big(v, lang) { return `<div class="bigpic"><span class="em huge">${v.e}</span>${v.sub ? `<span class="em">${v.sub}</span>` : ''}</div>`; },
  /* خط الأعداد */
  numline(v) {
    return `<div class="numline">${Array.from({ length: v.to - v.from + 1 }, (_, i) => {
      const n = v.from + i, hl = (v.mark || []).includes(n), q = n === v.q;
      return `<span class="nl ${hl ? 'on' : ''} ${q ? 'q' : ''}">${q ? '?' : n}</span>`;
    }).join('')}</div>`;
  },
  /* جمع أشياء: a + b = ? */
  add(v) { return `<div class="addrow"><span class="grp">${emojiRow(v.e, v.a)}</span><span class="op">+</span><span class="grp">${emojiRow(v.e, v.b)}</span><span class="op">=</span><span class="qmark">?</span></div>`; },
  /* نسبة بمربعات */
  ratio(v) {
    const sq = (n, col) => Array.from({ length: n }, (_, i) => `<i style="background:${col}" class="${(i + 1) % v.g === 0 ? 'gap' : ''}"></i>`).join('');
    return `<div class="ratio"><div class="rrow"><b>${v.a}</b><span>${sq(v.a, K.a)}</span></div><div class="rrow"><b>${v.b}</b><span>${sq(v.b, K.b)}</span></div><p class="rnote">÷ ${v.g}</p></div>`;
  },
  /* أسعار */
  price(v, lang) {
    const cur = vTxt({ en: 'JD', ar: 'دينار' }, lang);
    return `<div class="price"><div class="prow"><span class="grp">${emojiRow(v.e, v.n)}</span><span class="op">=</span><b>${v.cost} ${cur}</b></div>
      <div class="prow"><span class="grp">${emojiRow(v.e, v.ask)}</span><span class="op">=</span><span class="qmark">?</span></div></div>`;
  },
  /* ميزان المعادلة */
  balance(v) {
    return `<svg class="scene" viewBox="0 0 320 190" role="img" aria-label="ميزان المعادلة ${v.l} = ${v.r}">
      <rect width="320" height="190" rx="18" fill="var(--k-skybg)"/>
      <path d="M160 70 L140 160 H180 Z" fill="${K.e}"/>
      <rect x="40" y="62" width="240" height="8" rx="4" fill="${K.ink}"/>
      <path d="M60 70 L40 110 H120 L100 70" fill="none" stroke="${K.ink}" stroke-width="2"/>
      <path d="M220 70 L200 110 H280 L260 70" fill="none" stroke="${K.ink}" stroke-width="2"/>
      <rect x="34" y="110" width="92" height="40" rx="10" fill="${K.a}"/><text x="80" y="137" text-anchor="middle" class="eq" direction="ltr">${v.l}</text>
      <rect x="194" y="110" width="92" height="40" rx="10" fill="${K.b}"/><text x="240" y="137" text-anchor="middle" class="eq" direction="ltr">${v.r}</text>
    </svg>`;
  },
  /* قوة وتسارع */
  force(v) {
    return `<svg class="scene" viewBox="0 0 320 170" role="img" aria-label="صندوق كتلته ${v.m} كغ وتسارعه ${v.a}">
      <rect width="320" height="170" rx="18" fill="var(--k-skybg)"/>
      <rect y="130" width="320" height="40" fill="var(--k-grassbg)"/>
      <rect x="60" y="66" width="80" height="64" rx="8" fill="${K.c}" stroke="${K.ink}" stroke-width="2"/>
      <text x="100" y="104" text-anchor="middle" class="eq">${v.m} kg</text>
      <path d="M150 98 H262" stroke="${K.b}" stroke-width="6" stroke-linecap="round"/><path d="M248 84 l16 14 l-16 14" fill="none" stroke="${K.b}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="206" y="80" text-anchor="middle" class="eq">a = ${v.a}</text>
      <text x="160" y="40" text-anchor="middle" class="eq big-eq">F = m × a = ?</text>
    </svg>`;
  },
  /* هوايات */
  hobbies() {
    const H = [['⚽', 'football'], ['🎨', 'drawing'], ['📚', 'reading'], ['🏊', 'swimming'], ['🎮', 'gaming'], ['🎵', 'singing']];
    return `<div class="hob">${H.map(h => `<div class="tile-k"><span class="em big">${h[0]}</span><small dir="ltr">${h[1]}</small></div>`).join('')}</div>`;
  },
  /* قالب جملة */
  frame(v) { return `<div class="frame" dir="ltr">${v.html}</div>`; },
  /* تكرار */
  freq() {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const row = (on, l) => `<div class="frow"><span class="fl" dir="ltr">${l}</span>${days.map((d, i) => `<i class="${on.includes(i) ? 'on' : ''}">${d}</i>`).join('')}</div>`;
    return `<div class="freq">${row([0, 1, 2, 3, 4, 5, 6], 'every day')}${row([5, 6], 'at the weekend')}${row([1, 4], 'twice a week')}</div>`;
  },
  /* بطاقات الدروس (البداية) */
  welcome(v, lang) {
    return `<div class="welcome"><span class="em huge">👋</span><b>${vTxt({ en: 'Pick a lesson card below!', ar: 'اختار درس من البطاقات تحت!' }, lang)}</b></div>`;
  }
};

/* يرسم الرسمة + التعليق */
function renderVis(spec, lang) {
  if (!spec || !VIS[spec.t]) return '';
  return `<div class="vis vis-${spec.t}">${VIS[spec.t](spec, lang)}${spec.cap ? `<p class="vis-cap" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">${vTxt(spec.cap, lang)}</p>` : ''}</div>`;
}

/* صور الدروس على البطاقات */
const LESSON_ICON = { fractions: '🍕', evaporation: '💧', daynight: '🌍', hobby: '⚽', kg_count: '🍎', ratios: '✏️', revision: '📝' };

/* ربط الرسومات وخيارات الإجابة بالدروس (حسب رقم الخطوة) */
const C = (v, en, ar, e) => ({ v, en, ar, e });
const LESSON_MEDIA = {
  fractions: {
    0: { vis: { t: 'pies', items: [[1, 2], [1, 3]], cap: { en: 'One half + one third = ?', ar: 'نص + تلت = ؟' } } },
    1: { ask: { vis: { t: 'skip', a: 2, b: 3, max: 12, cap: { en: 'Count by 2s and by 3s. Which number is in both?', ar: 'عِدّ بالاثنين وبالثلاثة. شو الرقم اللي بالصفين؟' } }, choices: ['4', '5', '6'] },
         retry: { vis: { t: 'skip', a: 2, b: 4, max: 12 }, choices: ['3', '4', '6'] } },
    2: { explain: { vis: { t: 'bars', rows: [[1, 2, '1/2'], [3, 6, '3/6'], [1, 3, '1/3'], [2, 6, '2/6']], cap: { en: '1/2 = 3/6 and 1/3 = 2/6, so 3/6 + 2/6 = 5/6', ar: 'النص = 3 من 6، والتلت = 2 من 6، يعني المجموع 5 من 6' } } } },
    3: { ask: { vis: { t: 'pies', items: [[1, 4], [1, 2]] }, choices: ['3/4', '2/6', '1/2'], hintVis: [null, { t: 'bars', rows: [[1, 2, '1/2'], [2, 4, '2/4']], cap: { en: 'One half = two fourths', ar: 'النص = 2 من 4' } }] },
         retry: { vis: { t: 'pies', items: [[1, 3], [1, 6]] }, choices: ['1/2', '2/9', '1/6'] } },
    4: { ask: { vis: { t: 'pies', items: [[2, 5], [1, 10]] }, choices: ['1/2', '3/15', '3/5'], hintVis: [null, { t: 'bars', rows: [[2, 5, '2/5'], [4, 10, '4/10']], cap: { en: 'Two fifths = four tenths', ar: '2 من 5 = 4 من 10' } }] },
         retry: { vis: { t: 'pies', items: [[1, 5], [3, 10]] }, choices: ['1/2', '4/15', '2/5'] } },
    5: { vis: { t: 'big', e: '🏆', sub: '⭐⭐⭐' } }
  },
  evaporation: {
    0: { vis: { t: 'cycle' } },
    1: { explain: { vis: { t: 'clothes', cap: { en: 'The water goes up into the air as vapour', ar: 'المي بتطلع على الهوا وهي بخار' } } } },
    2: { ask: { vis: { t: 'clothes' }, choices: [C('air', 'Into the air', 'طلعت على الهوا', '☁️'), C('ground', 'Into the ground', 'نزلت على الأرض', '🟫'), C('gone', 'It is gone forever', 'اختفت للأبد', '✨')] },
         retry: { choices: [C('air', 'air', 'الهوا', '☁️'), C('sea', 'sea', 'البحر', '🌊')] } },
    3: { ask: { vis: { t: 'hotcold' }, choices: [C('hot', 'Hot day', 'يوم شوب', '☀️'), C('cold', 'Cold day', 'يوم برد', '❄️')] },
         retry: { choices: [C('faster', 'Faster', 'أسرع', '🐇'), C('slower', 'Slower', 'أبطأ', '🐢')] } },
    4: { ask: { vis: { t: 'states' }, choices: [C('solid', 'Solid', 'صلب', '🧊'), C('liquid', 'Liquid', 'سائل', '💧'), C('gas', 'Gas', 'غاز', '☁️')] },
         retry: { choices: [C('solid', 'Solid', 'صلب', '🧊'), C('gas', 'Gas', 'غاز', '☁️')] } },
    5: { vis: { t: 'big', e: '🏆', sub: '⭐⭐⭐' } }
  },
  daynight: {
    0: { explain: { vis: { t: 'earth', cap: { en: 'The side facing the Sun has day', ar: 'الجهة اللي مقابل الشمس عندها نهار' } } } },
    1: { ask: { vis: { t: 'earth' }, choices: [C('spins', 'It spins around', 'بتلف حول حالها', '🔄'), C('stops', 'It stops', 'بتوقف', '⏸️'), C('jumps', 'It jumps', 'بتنط', '🦘')] },
         retry: { choices: [C('spins', 'spins', 'بتلف', '🔄'), C('sleeps', 'sleeps', 'بتنام', '😴')] } },
    2: { ask: { vis: { t: 'earth' }, choices: [C('day', 'Day', 'نهار', '☀️'), C('night', 'Night', 'ليل', '🌙')] },
         retry: { choices: [C('day', 'Day', 'نهار', '☀️'), C('night', 'Night', 'ليل', '🌙')] } },
    3: { vis: { t: 'big', e: '🌍', sub: '⭐⭐⭐' } }
  },
  hobby: {
    0: { vis: { t: 'hobbies' } },
    1: { chat: { vis: { t: 'hobbies', cap: { en: 'Say: I like playing football.', ar: 'قول مثلًا: I like playing football' } }, choices: [C('I like playing football', 'I like playing football', 'I like playing football', '⚽'), C('I like drawing', 'I like drawing', 'I like drawing', '🎨'), C('I like reading books', 'I like reading books', 'I like reading books', '📚')] } },
    2: { chat: { vis: { t: 'frame', html: 'I like it <b>because</b> it is ______.' }, choices: [C('I like it because it is fun', 'because it is fun', 'because it is fun', '😄'), C('I like it because it makes me happy', 'because it makes me happy', 'because it makes me happy', '😊')] } },
    3: { chat: { vis: { t: 'freq' }, choices: [C('I do it every day', 'every day', 'every day', '📅'), C('I do it at the weekend', 'at the weekend', 'at the weekend', '🎉'), C('I do it twice a week', 'twice a week', 'twice a week', '✌️')] } },
    4: { vis: { t: 'big', e: '🎤', sub: '⭐⭐⭐' } }
  },
  kg_count: {
    0: { vis: { t: 'big', e: '🔢' } },
    1: { ask: { vis: { t: 'big', e: '🐈', cap: { en: 'Count the legs!', ar: 'عِدّ الإجرين!' } }, choices: ['2', '3', '4'] },
         retry: { vis: { t: 'big', e: '🐕' }, choices: ['2', '4', '6'] } },
    2: { ask: { vis: { t: 'numline', from: 1, to: 10, mark: [5, 6, 7], q: 8 }, choices: ['6', '8', '9'] },
         retry: { vis: { t: 'numline', from: 1, to: 10, mark: [3, 4, 5], q: 6 }, choices: ['4', '6', '7'] } },
    3: { ask: { vis: { t: 'add', e: '🍎', a: 2, b: 1 }, choices: ['2', '3', '4'] },
         retry: { vis: { t: 'add', e: '🍎', a: 1, b: 1 }, choices: ['1', '2', '3'] } },
    4: { vis: { t: 'big', e: '🏆', sub: '⭐⭐⭐' } }
  },
  ratios: {
    0: { explain: { vis: { t: 'ratio', a: 4, b: 6, g: 2, cap: { en: '4 : 6 = 2 : 3', ar: '4 إلى 6 = 2 إلى 3' } } } },
    1: { ask: { vis: { t: 'ratio', a: 6, b: 8, g: 2 }, choices: ['3:4', '6:4', '2:3'] },
         retry: { vis: { t: 'ratio', a: 10, b: 15, g: 5 }, choices: ['2:3', '5:3', '1:5'] } },
    2: { ask: { vis: { t: 'price', e: '✏️', n: 3, cost: 6, ask: 5 }, choices: ['8', '10', '12'] },
         retry: { vis: { t: 'price', e: '📘', n: 2, cost: 8, ask: 3 }, choices: ['10', '12', '16'] } },
    3: { vis: { t: 'big', e: '🏆', sub: '⭐⭐⭐' } }
  },
  revision: {
    0: { vis: { t: 'big', e: '📝', sub: '⏱️' } },
    1: { ask: { vis: { t: 'balance', l: '2x + 3', r: '11' }, choices: ['3', '4', '7'] },
         retry: { vis: { t: 'balance', l: '3x − 2', r: '10' }, choices: ['3', '4', '6'] } },
    2: { ask: { vis: { t: 'force', m: 2, a: 3 }, choices: ['5', '6', '1.5'] },
         retry: { vis: { t: 'force', m: 5, a: 2 }, choices: ['7', '10', '2.5'] } },
    3: { vis: { t: 'big', e: '🏆', sub: '⭐⭐⭐' } }
  }
};

/* دمج الرسومات مع الدروس */
(function mergeMedia() {
  for (const id in LESSON_MEDIA) {
    const l = LESSONS[id]; if (!l) continue;
    for (const idx in LESSON_MEDIA[id]) {
      const step = l.script[idx], m = LESSON_MEDIA[id][idx]; if (!step) continue;
      if (m.vis) step.vis = m.vis;
      for (const k of ['ask', 'explain', 'chat']) {
        if (!m[k] || !step[k]) continue;
        const { hintVis, ...rest } = m[k];
        Object.assign(step[k], rest);
        if (hintVis && step[k].hints) hintVis.forEach((hv, i) => { if (hv && step[k].hints[i]) step[k].hints[i] = { ...step[k].hints[i], vis: hv }; });
      }
      if (m.retry && step.ask && step.ask.retry) Object.assign(step.ask.retry, m.retry);
    }
  }
})();
