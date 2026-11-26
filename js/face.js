/* ==========================================================
   الروبوت كـ SVG — نفس الوجه في المعلم الأونلاين وفي الروبوت
   mode: 'head' (وجه المساعد الأونلاين) | 'full' (الروبوت كامل)
   ========================================================== */
let _robotUid = 0;
function robotSVG({ accent = '#38bdf8', mode = 'full', label = 'DTA' } = {}) {
  const u = 'r' + (++_robotUid);
  const head = `
    <g class="r-head">
      <rect x="114" y="22" width="72" height="20" rx="10" fill="#1e293b"/>
      <circle cx="138" cy="32" r="5" fill="#334155"/><circle cx="162" cy="32" r="5" fill="#334155"/>
      <circle class="cam-led" cx="150" cy="32" r="2.4" fill="#475569"/>
      <rect x="34" y="34" width="232" height="178" rx="84" fill="url(#${u}shell)" stroke="#cbd5e1" stroke-width="1.5"/>
      <g class="ear"><circle cx="34" cy="122" r="26" fill="#e2e8f0"/><circle class="ear-ring" cx="34" cy="122" r="18" fill="none" stroke="${accent}" stroke-width="7"/></g>
      <g class="ear"><circle cx="266" cy="122" r="26" fill="#e2e8f0"/><circle class="ear-ring" cx="266" cy="122" r="18" fill="none" stroke="${accent}" stroke-width="7"/></g>
      <rect x="58" y="58" width="184" height="132" rx="58" fill="#0b1220"/>
      <g class="face" stroke="${accent}" fill="none" stroke-linecap="round" style="filter:url(#${u}glow)">
        <g class="brows" stroke-width="5"><path d="M92 86 Q112 74 130 84"/><path d="M170 84 Q188 74 208 86"/></g>
        <g class="eyes">
          <g class="eye-open">
            <circle cx="113" cy="118" r="21" stroke-width="5"/><circle class="pupil" cx="113" cy="118" r="9" fill="${accent}" stroke="none"/>
            <circle cx="187" cy="118" r="21" stroke-width="5"/><circle class="pupil" cx="187" cy="118" r="9" fill="${accent}" stroke="none"/>
          </g>
          <g class="eye-happy" stroke-width="6"><path d="M93 124 Q113 100 133 124"/><path d="M167 124 Q187 100 207 124"/></g>
        </g>
        <path class="mouth" d="M130 158 Q150 174 170 158" stroke-width="5"/>
        <g class="think-dots" fill="${accent}" stroke="none"><circle cx="136" cy="164" r="4"/><circle cx="150" cy="164" r="4"/><circle cx="164" cy="164" r="4"/></g>
      </g>
    </g>`;
  const body = `
    <rect x="118" y="208" width="64" height="20" rx="6" fill="#1e293b"/>
    <ellipse class="arm" cx="58" cy="300" rx="16" ry="44" fill="url(#${u}shell)" stroke="#cbd5e1"/>
    <ellipse class="arm" cx="242" cy="300" rx="16" ry="44" fill="url(#${u}shell)" stroke="#cbd5e1"/>
    <path d="M64 300 Q64 222 150 222 Q236 222 236 300 L236 360 Q236 384 212 384 L88 384 Q64 384 64 360 Z" fill="url(#${u}shell)" stroke="#cbd5e1" stroke-width="1.5"/>
    <rect x="102" y="250" width="96" height="78" rx="12" fill="#0b1220" stroke="#94a3b8" stroke-width="2"/>
    <g stroke="${accent}" fill="none" stroke-width="2.4" stroke-linejoin="round">
      <path d="M134 266 L150 259 L166 266 L150 273 Z"/><path d="M140 270 V276 Q150 281 160 276 V270"/>
      <path d="M126 284 Q138 280 150 286 Q162 280 174 284 V296 Q162 292 150 298 Q138 292 126 296 Z"/>
    </g>
    <text x="150" y="318" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="15" fill="#e2e8f0">${label}</text>
    <g fill="#94a3b8">${Array.from({ length: 18 }, (_, i) => `<circle cx="${176 + (i % 6) * 7}" cy="${346 + Math.floor(i / 6) * 7}" r="1.8"/>`).join('')}</g>
    <ellipse class="base-glow" cx="150" cy="388" rx="104" ry="9" fill="${accent}" opacity=".55" style="filter:url(#${u}blur)"/>
    <rect x="58" y="382" width="184" height="10" rx="5" fill="${accent}" opacity=".85"/>`;
  const vb = mode === 'head' ? '8 6 284 214' : '0 0 300 400';
  return `<svg class="robot-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="روبوت مساعد المعلم الرقمي">
    <defs>
      <linearGradient id="${u}shell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe3ec"/></linearGradient>
      <filter id="${u}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${u}blur"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    ${mode === 'full' ? body : ''}${head}
  </svg>`;
}

/* يضبط حالة الوجه: idle | listening | thinking | speaking | happy | concerned */
function setFace(el, state) {
  if (!el) return;
  el.dataset.face = state;
}
