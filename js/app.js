/* ==========================================================
   DTA — واجهة الموقع: التنقل، الصفحة الرئيسية، المعلم الأونلاين، الروبوت
   ========================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMBED = window.self !== window.top;
if (EMBED) document.documentElement.classList.add('embed');
const ico = id => `<svg><use href="#i-${id}"/></svg>`;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------------- الثيم والقائمة ---------------- */
(function theme() {
  const root = document.documentElement;
  const saved = Store.get('dta.theme', null);
  if (saved) root.dataset.theme = saved;
  const sync = () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $('#themeBtn use').setAttribute('href', dark ? '#i-sun' : '#i-moon');
  };
  sync();
  $('#themeBtn').onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    Store.set('dta.theme', root.dataset.theme); sync();
  };
  $('#menuBtn').onclick = () => document.body.classList.toggle('menu-open');
})();

/* ---------------- التوجيه ---------------- */
function route() {
  const r = location.hash.replace(/^#\/?/, '') || 'home';
  const view = ['home', 'online', 'robot'].includes(r) ? r : 'home';
  $$('.view').forEach(v => v.hidden = v.dataset.view !== view);
  $$('#nav a[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === view));
  document.body.classList.remove('menu-open');
  document.body.dataset.view = view;
  if (view === 'robot') Robot.render();
  if (view !== 'online' && Session.engine) Voice.stop();
  const target = route._goto && document.getElementById(route._goto);
  route._goto = null;
  if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
$$('[data-goto]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const id = a.dataset.goto;
  route._goto = id;
  if (!['', '#home', '#/'].includes(location.hash)) location.hash = '#home';
  else route();
  document.body.classList.remove('menu-open');
}));

/* ==========================================================
   الصفحة الرئيسية
   ========================================================== */
const PROBLEMS = [
  ['الاعتماد على الدروس الخصوصية', 'تكاليف على الأسر وجدول مزدحم', 'مساند منزلي مستمر قد يقلل الحاجة لبعض الدروس'],
  ['صعوبة الشرح الفردي المستمر', 'الشرح العام لا يناسب سرعة كل طالب', 'شرح متدرج وإعادة صياغة وأسئلة تشخيصية'],
  ['التشتت بين الكتب والمنصات وأدوات AI العامة', 'ضعف التركيز وصعوبة ربط المراجعة بالمنهاج', 'نقطة واحدة مرتبطة بأهداف المنهاج المرخصة'],
  ['الاعتماد المتزايد على الشاشات', 'إجهاد ومخاوف أسرية', 'صوت أولًا + كتاب ودفتر وأوراق مطبوعة'],
  ['صعوبة ممارسة الإنجليزية بتصحيح فوري', 'قلة فرص المحادثة والنطق', 'محادثة موجهة وتغذية راجعة مناسبة للعمر'],
  ['انقطاع السجل التعليمي بين الصفوف', 'الفجوات تتراكم ويُعاد التشخيص كل عام', 'ملف تعلّم متصل ينتقل مع الطالب']
];
const FLOW = [
  ['بدء الجلسة', 'تحديد الطالب والصف والدرس، وقبول سؤال صوتي', 'سياق تعليمي محدد'],
  ['ربط السؤال', 'استخراج المفهوم والهدف التعليمي من المنهاج المصرح به', 'هدف أو مهارة محل المساعدة'],
  ['التقدير الأولي', 'مراجعة مستوى الطالب من الملف أو طرح سؤال تشخيصي', 'خطة شرح أولية'],
  ['التدريس التفاعلي', 'شرح صوتي بجمل قصيرة + مثال واقعي + سؤال متدرج', 'إجابة الطالب'],
  ['التحقق', 'تقييم الإجابة ورصد نمط الخطأ مع تقدير حدود الثقة', 'تصحيح أو تلميح أو شرح عربي'],
  ['التثبيت', 'تمرين جديد شفهي أو ورقي وربط النتيجة بالمهارة', 'مؤشر تعلم قابل للمراجعة'],
  ['المتابعة', 'اقتراح مراجعة وتنبيه وإظهار تقرير مناسب', 'خطوة تعلم لاحقة']
];
const TRANSITION = [
  ['لقطة إتقان نهاية العام', 'ملخص بما أُتقن وما يحتاج مراجعة يُعرض على ولي الأمر لمراجعته وتعديله'],
  ['مطابقة الأهداف للصف الجديد', 'ربط الأهداف المتقنة بأهداف الصف التالي: ما نبني عليه وما يلزم إعادة بنائه'],
  ['تشخيص قصير بداية العام', 'اختبار شفهي وورقي يتحقق من بقاء الإتقان بعد الإجازة'],
  ['وحدة جسر', 'ترحيل الفجوات الحرجة فقط إلى وحدة مراجعة قصيرة'],
  ['تغيير المنهاج أو المدرسة', 'جدول مطابقة بين أهداف المنهجين، والنتائج تقديرية حتى يُعاد التحقق'],
  ['مراجعة سنوية للإذن', 'تأكيد موافقة ولي الأمر وتحديث الصلاحيات ومدد الاحتفاظ']
];
const PRIVACY = [
  ['shield', 'حماية بيانات الأطفال', 'أقل قدر من البيانات المرتبطة بأهداف التعلم، تشفير النقل والتخزين، وفصل الهوية عن سجل التعلم.'],
  ['users', 'موافقة ولي الأمر', 'موافقة قبل جمع أي بيانات، مع إمكانية سحبها وحذف السجل وتصديره.'],
  ['mic-off', 'ميكروفون وكاميرا تحت السيطرة', 'مؤشر تسجيل واضح وزر كتم فعلي، والكاميرا اختيارية بإذن ومؤشر استخدام.'],
  ['book', 'إجابات مقيّدة بالمحتوى المرخص', 'حدود ثقة وتصعيد لشخص بالغ عند الشك، ومراجعة معلمين لعينات.'],
  ['spark', 'الإنسان في الحلقة', 'المعلم وولي الأمر هم المرجع؛ لا يُعتمد الروبوت وحده في أي قرار مدرسي.'],
  ['chat', 'لا اعتماد عاطفي', 'مساعد تعليمي وليس صديقًا بديلًا: لا يدّعي مشاعر، وحدود لطول الجلسات، وتنبيه للاستخدام المفرط.']
];

const Home = {
  render() {
    $('#brandMark').innerHTML = robotSVG({ mode: 'head' });
    $('#heroRobot').innerHTML = robotSVG({ mode: 'full' });
    $('#edFace').innerHTML = `<div class="screen-frame">${robotSVG({ mode: 'head' })}</div>`;
    $('#edRobot').innerHTML = robotSVG({ mode: 'full' });
    const faces = ['idle', 'listening', 'thinking', 'speaking', 'happy'];
    let fi = 0;
    setInterval(() => { if (document.body.dataset.view === 'home') { fi = (fi + 1) % faces.length; setFace($('#heroRobot'), faces[fi]); } }, 2200);

    $('#problemGrid').innerHTML = PROBLEMS.map((p, i) => `
      <article class="problem"><span class="num">${i + 1}</span><h3>${p[0]}</h3><p>${p[1]}</p>
      <div class="fix">${ico('check')}<span>${p[2]}</span></div></article>`).join('');

    $('#parity-list').innerHTML = FEATURES.map(f => `
      <details class="par">
        <summary><span class="par-ico">${ico(f.icon)}</span><span class="par-t"><b>${f.title}</b><small>${f.en}</small></span>
          <span class="par-marks"><span class="mk on" title="أونلاين">${ico('globe')}</span><span class="mk on" title="الروبوت">${ico('box')}</span></span></summary>
        <div class="par-body"><div><span class="tag tag-live">أونلاين</span><p>${f.online}</p></div><div><span class="tag">الروبوت</span><p>${f.robot}</p></div></div>
      </details>`).join('');

    const fs = $('#flowSteps');
    fs.innerHTML = FLOW.map((f, i) => `<li><button data-i="${i}" ${i === 0 ? 'aria-current="true"' : ''}><span>${i + 1}</span>${f[0]}</button></li>`).join('');
    const showFlow = i => {
      $$('button', fs).forEach(b => b.toggleAttribute('aria-current', +b.dataset.i === i));
      const f = FLOW[i];
      $('#flowDetail').innerHTML = `<span class="kicker">المرحلة ${i + 1} من 7</span><h3>${f[0]}</h3>
        <div class="io"><div><small>المدخل / الإجراء</small><p>${f[1]}</p></div><div class="io-arrow">${ico('arrow')}</div><div><small>الناتج</small><p>${f[2]}</p></div></div>`;
    };
    fs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showFlow(+b.dataset.i); });
    showFlow(0);

    const jt = $('#journeyTrack');
    jt.innerHTML = STAGES.map((s, i) => `<button role="tab" data-i="${i}" class="${s.pilot ? 'pilot' : ''}"><b>${s.label}</b><span>${s.role}</span>${s.pilot ? '<em>النموذج الأولي</em>' : ''}</button>`).join('');
    const showStage = i => {
      $$('button', jt).forEach(b => b.setAttribute('aria-selected', +b.dataset.i === i));
      const s = STAGES[i];
      $('#journeyPanel').innerHTML = `
        <div class="jp-grid">
          <div><small>دور الروبوت</small><p><b>${s.role}</b></p></div>
          <div><small>نمط التفاعل</small><p>${s.interaction}</p></div>
          <div><small>تركيز الملف</small><p>${s.focus}</p></div>
          <div><small>ضوابط خاصة</small><p>${s.controls}</p></div>
        </div>
        <div class="jp-foot"><span>مدة الجلسة المقترحة: ${s.sessionMin} دقيقة</span>
        <a class="btn btn-sm btn-primary" href="#online" data-stage="${s.id}">جرّب هذه المرحلة أونلاين</a></div>`;
      $('#journeyPanel a[data-stage]').onclick = () => Setup.preset(s.id);
    };
    jt.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showStage(+b.dataset.i); });
    showStage(1);

    $('#transition').innerHTML = TRANSITION.map((t, i) => `<div class="tr-step"><span>${i + 1}</span><h4>${t[0]}</h4><p>${t[1]}</p></div>`).join('');
    $('#privacyCards').innerHTML = PRIVACY.map(p => `<article class="pcard">${ico(p[0])}<h3>${p[1]}</h3><p>${p[2]}</p></article>`).join('');
    $('#roadmapList').innerHTML = ROADMAP.map(r => `
      <article class="rm rm-${r.track}">
        <span class="rm-n">${r.n}</span>
        <div><h3>${r.t}</h3><p>${r.goal}</p>
        <div class="rm-meta"><span><b>المخرجات:</b> ${r.out}</span><span><b>شرط الانتقال:</b> ${r.gate}</span></div></div>
      </article>`).join('');
  }
};

/* ==========================================================
   المعلم الأونلاين — الإعداد
   ========================================================== */
const TOGGLES = [
  { id: 'bilingual', label: 'دعم عربي عند التعثر', sub: 'لما يكون الشرح بالإنجليزي', on: true },
  { id: 'lowScreen', label: 'تقليل الشاشة', sub: 'توجيه للكتاب والورق', on: true },
  { id: 'schedule', label: 'الجدول والتنبيهات', sub: 'تذكير قبل الاختبارات', on: true },
  { id: 'print', label: 'أوراق تدريب للطباعة', sub: 'مبنية على الفجوات', on: true },
  { id: 'reading', label: 'قراءة الواجبات', sub: 'كاميرا/صورة بإذن', on: true },
  { id: 'reports', label: 'تقارير ولي الأمر', sub: 'ملخص مفهوم', on: true }
];

const Setup = {
  cfg: Object.assign({ lang: 'ar', gender: 'f' }, Store.get('dta.cfg', { name: 'Sara', stage: 'g36', grade: 'Grade 5', subjects: ['English', 'Math', 'Science'], features: Object.fromEntries(TOGGLES.map(t => [t.id, t.on])) })),
  preset(stageId) {
    const s = STAGES.find(x => x.id === stageId);
    this.cfg.stage = stageId; this.cfg.grade = s.grades[Math.min(2, s.grades.length - 1)];
    this.render();
  },
  render() {
    const c = this.cfg;
    $('#fName').value = c.name;
    $('#fStage').innerHTML = STAGES.map(s => `<button type="button" data-id="${s.id}" aria-pressed="${s.id === c.stage}">${s.label}${s.pilot ? '<em>النموذج الأولي</em>' : ''}</button>`).join('');
    const st = STAGES.find(s => s.id === c.stage);
    if (!st.grades.includes(c.grade)) c.grade = st.grades[Math.min(2, st.grades.length - 1)];
    $('#fGrade').innerHTML = st.grades.map(g => `<option ${g === c.grade ? 'selected' : ''}>${g}</option>`).join('');
    $('#fLang').innerHTML = [['ar', 'عربي', 'شرح بالعامية الأردنية'], ['en', 'English', 'إنجليزي بسيط + عربي عند التعثر']]
      .map(([v, l, d]) => `<button type="button" data-v="${v}" aria-pressed="${c.lang === v}"><b>${l}</b><small>${d}</small></button>`).join('');
    $('#fGender').innerHTML = [['f', 'بنت (جرّبي، شاطرة)'], ['m', 'ولد (جرّب، شاطر)']]
      .map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${c.gender === v}">${l}</button>`).join('');
    $('#stageNote').innerHTML = `<b>${st.role}</b> · ${st.interaction}. مدة الجلسة: ${st.sessionMin} دقيقة.${st.pilot ? '' : ' <span class="muted">(مرحلة توسّع لاحقة — متاح هنا للعرض)</span>'}`;
    $('#fSubjects').innerHTML = SUBJECTS.map(s => `<button type="button" data-id="${s.id}" aria-pressed="${c.subjects.includes(s.id)}">${s.id}<small>${s.ar}</small></button>`).join('')
      + `<button type="button" disabled title="مرحلة التوسّع">المناهج العربية<small>قريبًا</small></button>`;
    $('#fFeatures').innerHTML = TOGGLES.map(t => `<label class="switch"><input type="checkbox" data-id="${t.id}" ${c.features[t.id] !== false ? 'checked' : ''}><i></i><span><b>${t.label}</b><small>${t.sub}</small></span></label>`).join('');
    $('#voiceSupport').textContent = Voice.canListen
      ? 'المتصفح يدعم التعرف على الصوت ✓ — سيُطلب إذن الميكروفون عند أول ضغطة.'
      : 'ملاحظة: هذا المتصفح لا يدعم التعرف على الصوت. استخدم Chrome أو Edge للتجربة الصوتية، أو اكتب الإجابات.';
  },
  bind() {
    $('#fStage').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.cfg.stage = b.dataset.id; this.render(); });
    $('#fGrade').onchange = e => this.cfg.grade = e.target.value;
    $('#fLang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.cfg.lang = b.dataset.v; this.render(); });
    $('#fGender').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.cfg.gender = b.dataset.v; this.render(); });
    $('#fSubjects').addEventListener('click', e => {
      const b = e.target.closest('button:not([disabled])'); if (!b) return;
      const s = this.cfg.subjects, id = b.dataset.id;
      this.cfg.subjects = s.includes(id) ? (s.length > 1 ? s.filter(x => x !== id) : s) : [...s, id];
      this.render();
    });
    $('#fFeatures').addEventListener('change', e => { this.cfg.features[e.target.dataset.id] = e.target.checked; });
    $('#setupForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!$('#fConsent').checked) { $('#formErr').textContent = 'مطلوبة موافقة ولي الأمر قبل بدء الجلسة.'; $('#fConsent').focus(); return; }
      $('#formErr').textContent = '';
      this.cfg.name = ($('#fName').value.trim() || 'Student').replace(/[^\p{L}\s'-]/gu, '').slice(0, 20) || 'Student';
      Store.set('dta.cfg', this.cfg);
      Session.start(this.cfg);
    });
  }
};

/* ==========================================================
   المعلم الأونلاين — الجلسة
   ========================================================== */
const Session = {
  engine: null, micLang: 'en-US', muted: false, timerId: null, tab: 'report', breakShown: false,

  start(cfg) {
    $('#setup').hidden = true; $('#session').hidden = false;
    $('#robotFace').innerHTML = `<div class="screen-frame">${robotSVG({ mode: 'head' })}</div>`;
    $('#transcript').innerHTML = ''; $('#log').innerHTML = ''; $('#decision').innerHTML = '';
    $('#objective').innerHTML = '<span class="muted">لم يُربط هدف بعد — اختر موضوعًا أو اسأل سؤالًا.</span>';
    const st = STAGES.find(s => s.id === cfg.stage);
    $('#sbName').textContent = cfg.name;
    $('#sbMeta').textContent = ` · ${cfg.grade} · ${st.role}`;
    $('#quick').hidden = false;
    $('#sbAvatar').textContent = cfg.gender === 'm' ? '👦' : '👧';
    $('#visual').innerHTML = ''; $('#choices').innerHTML = '';
    this.breakShown = false;
    this.engine = new Engine(cfg, this.ui);
    this.syncLang();
    this.ui.reward(0, this.engine.p.stars || 0);
    this.limit = st.sessionMin * 60;
    clearInterval(this.timerId);
    this.timerId = setInterval(() => this.tick(), 1000);
    this.tick();
    this.ui.refresh();
    this.showTab(cfg.features.reports === false ? 'privacy' : 'report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.engine.greet();
  },

  syncLang() {
    const l = this.engine.lang;
    $$('#explainLang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    this.micLang = l === 'ar' ? 'ar-JO' : 'en-US';
    $('#micLang').textContent = l === 'ar' ? 'ع' : 'EN';
    $('#micHelp').dir = l === 'ar' ? 'rtl' : 'ltr';
    $('#micHelp').textContent = l === 'ar' ? 'اختار جواب من البطاقات، أو اضغط الميكروفون واحكي، أو اكتب.' : 'Tap an answer card, press the mic and speak, or type.';
    $$('#quick button').forEach(b => b.hidden = /[a-z]/i.test(b.dataset.q) ? l === 'ar' : l === 'en');
    $('#textIn').placeholder = l === 'ar' ? 'اكتب جوابك هون…' : 'Type your answer here…';
  },

  tick() {
    if (!this.engine) return;
    const s = Math.floor((Date.now() - this.engine.started) / 1000);
    const f = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
    $('#timer').textContent = `${f(s)} / ${f(this.limit)}`;
    $('#timer').classList.toggle('over', s > this.limit);
    if (s > this.limit && !this.breakShown) {
      this.breakShown = true;
      toast('انتهت المدة المقترحة لهذه المرحلة — وقت استراحة (ضابط عدم الاعتماد المفرط)');
    }
  },

  end() {
    clearInterval(this.timerId); Voice.stop(); Voice.cancelListen();
    this.engine = null;
    $('#session').hidden = true; $('#setup').hidden = false;
    Setup.render();
  },

  async listen() {
    if (!this.engine) return;
    if (this.muted) { toast('الميكروفون مكتوم — فعّله من زر الكتم'); return; }
    if (!Voice.canListen) { toast('المتصفح لا يدعم التعرف على الصوت — جرّب Chrome، أو اكتب إجابتك'); $('#textIn').focus(); return; }
    Voice.stop();
    this.setRec('listening');
    setFace($('#robotFace'), 'listening');
    try {
      const said = await Voice.listen(this.micLang);
      this.setRec('idle');
      if (said) this.engine.input(said);
      else toast('ما سمعت شي — جرّب مرة ثانية');
    } catch (err) {
      this.setRec('idle');
      toast(EMBED ? 'الميكروفون غير متاح بهذا العرض — اكتب إجابتك أو استخدم الردود السريعة' : err.message === 'not-allowed' ? 'لم يُسمح باستخدام الميكروفون من المتصفح' : 'تعذّر الاستماع — جرّب مرة ثانية أو اكتب');
    }
  },

  setRec(state) {
    const r = $('#recInd');
    r.dataset.state = state;
    $('span', r).textContent = { listening: 'يستمع الآن…', idle: 'جاهز', muted: 'الميكروفون مكتوم', waiting: 'بانتظار إجابتك' }[state];
    $('#micBtn').classList.toggle('on', state === 'listening');
  },

  /* واجهة تربط المحرك بالشاشة */
  ui: {
    async robotSay(text, opts = {}) {
      const ar = opts.lang === 'ar';
      const b = document.createElement('div');
      b.className = `msg bot ${opts.kind || ''} ${ar ? 'ar' : 'en'}`;
      b.dir = ar ? 'rtl' : 'ltr';
      const tag = { hint: 'تلميح', arabic: 'شرح عربي', question: 'سؤال', book: 'بعيدًا عن الشاشة', reminder: 'تنبيه', explain: 'شرح' }[opts.kind];
      b.innerHTML = (tag ? `<span class="mtag" dir="rtl">${tag}</span>` : '') + esc(text);
      $('#transcript').append(b); $('#transcript').scrollTop = 1e6;
      $('#caption').innerHTML = `<p dir="${ar ? 'rtl' : 'ltr'}" class="${ar ? 'ar' : ''}">${esc(text)}</p>`;
      setFace($('#robotFace'), 'speaking');
      await Voice.speak(text, ar ? 'ar-SA' : 'en-US');
      if ($('#robotFace').dataset.face === 'speaking') setFace($('#robotFace'), 'idle');
    },
    studentSay(text) {
      const b = document.createElement('div');
      b.className = 'msg me'; b.dir = 'auto'; b.textContent = text;
      $('#transcript').append(b); $('#transcript').scrollTop = 1e6;
    },
    decision(title, detail) {
      $('#decision').innerHTML = `<small>قرار المحرك الآن</small><b>${esc(title)}</b><p>${esc(detail)}</p>`;
      $('#decision').classList.remove('flash'); void $('#decision').offsetWidth; $('#decision').classList.add('flash');
      const li = document.createElement('li');
      li.innerHTML = `<b>${esc(title)}</b> — ${esc(detail)}`;
      $('#log').prepend(li);
      while ($('#log').children.length > 14) $('#log').lastChild.remove();
    },
    face(state) { setFace($('#robotFace'), state); },
    chips(list) {
      $('#chips').innerHTML = (list || []).map(c => `<button class="lesson-card" data-v="${esc(c.value)}"><span class="lc-ico">${c.icon || '📘'}</span><b>${esc(c.label)}</b><small>${esc(c.sub || '')}</small></button>`).join('');
    },
    visual(spec, lang) {
      const v = $('#visual');
      v.innerHTML = renderVis(spec, lang);
      v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop');
    },
    choices(list) {
      $('#choices').innerHTML = (list || []).map(c => `<button class="choice" data-v="${esc(c.value)}" data-l="${esc(c.label)}">
        ${c.frac ? pieSVG(+c.frac.split('/')[0], +c.frac.split('/')[1], 56) : c.e ? `<span class="ch-e">${c.e}</span>` : ''}
        <span class="ch-t" dir="auto">${esc(c.label)}</span></button>`).join('');
    },
    reward(n, total) {
      $('#stars b').textContent = total;
      if (!n) return;
      $('#stars').classList.remove('bump'); void $('#stars').offsetWidth; $('#stars').classList.add('bump');
      const burst = document.createElement('div'); burst.className = 'burst';
      burst.innerHTML = Array.from({ length: 10 }, (_, i) => `<span style="--x:${Math.round(Math.cos(i * .63) * 120)}px;--y:${Math.round(Math.sin(i * .63) * 90)}px">${i % 3 ? '⭐' : '✨'}</span>`).join('');
      $('#visual').appendChild(burst); setTimeout(() => burst.remove(), 1100);
    },
    progress(done, total) {
      $('#lessonDots').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : i === done ? 'now' : ''}"></i>`).join('');
    },
    objective(lesson, obj) {
      if (!obj) return;
      $('#objective').innerHTML = `<small>الهدف المرتبط (محتوى مرخص)</small>
        <div class="obj-row"><code>${obj.id}</code><span class="subj">${lesson.subject} · ${lesson.grade}</span></div>
        <b>${esc(obj.ar)}</b><span class="en-sub" dir="ltr">${esc(obj.title)}</span>`;
    },
    hintLevel(n, total) {
      $('#hintLbl').textContent = total ? `${n} / ${total}` : '—';
      $('#ladder').innerHTML = Array.from({ length: total || 3 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    },
    awaiting(on) { Session.setRec(Session.muted ? 'muted' : on ? 'waiting' : 'idle'); $('#choices').classList.toggle('locked', !on); },
    refresh() { Session.renderMastery(); Session.renderLang(); if (['report', 'worksheet'].includes(Session.tab)) Session.showTab(Session.tab); },
    lessonDone(l) { toast(`انتهى درس: ${l.titleAr} — تم تحديث ملف الإتقان`); }
  },

  renderMastery() {
    const e = this.engine; if (!e) return;
    const lessons = e.stage.lessons.map(id => LESSONS[id]);
    $('#mastery').innerHTML = lessons.map(l => `
      <div class="m-group"><div class="m-h">${l.subject} · ${esc(l.titleAr)}</div>
      ${l.objectives.map(o => { const st = (e.p.mastery[o.id] || {}).status || 'new'; return `<div class="m-row"><i class="st st-${st}"></i><code>${o.id}</code><span>${esc(o.ar)}</span></div>`; }).join('')}
      </div>`).join('');
  },
  renderLang() {
    const e = this.engine; if (!e) return;
    if (e.lang === 'ar') {
      $('#langTitle').textContent = 'لغة الشرح';
      $('#langLbl').textContent = 'عربي (اختيار الطالب)';
      $('#langBar').style.width = '100%';
      $('#langNote').textContent = 'الشرح بالعامية الأردنية، والمصطلحات الإنجليزية بتضل موجودة';
      return;
    }
    const lv = e.support;
    $('#langTitle').textContent = 'الدعم العربي';
    $('#langBar').style.width = (lv / 3 * 100) + '%';
    $('#langLbl').textContent = ['لا شيء — English فقط', 'منخفض', 'متوسط', 'مرتفع — شرح عربي'][lv];
    $('#langNote').textContent = 'يرتفع عند التعثر، ويتراجع مع كل إجابة صحيحة بالإنجليزية';
  },

  /* ---------------- التبويبات ---------------- */
  showTab(tab) {
    this.tab = tab;
    $$('#toolTabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    const body = $('#tabBody');
    const e = this.engine; if (!e) return;
    const p = e.p;
    if (tab === 'report') body.innerHTML = this.reportHTML(p, e);
    if (tab === 'worksheet') body.innerHTML = this.worksheetHTML(p, e);
    if (tab === 'homework') body.innerHTML = this.homeworkHTML(p, e);
    if (tab === 'schedule') body.innerHTML = this.scheduleHTML(p);
    if (tab === 'privacy') body.innerHTML = this.privacyHTML(p);
  },

  objName(id) { for (const l of Object.values(LESSONS)) { const o = l.objectives.find(x => x.id === id); if (o) return o.ar; } return id; },

  reportHTML(p, e) {
    if (e.cfg.features.reports === false) return `<p class="muted">التقارير معطّلة من إعدادات الجلسة.</p>`;
    const ms = Object.entries(p.mastery);
    const by = s => ms.filter(([, m]) => m.status === s).map(([id]) => `<li><code>${id}</code> ${esc(this.objName(id))}</li>`).join('') || '<li class="muted">—</li>';
    const st = p.stats;
    const ft = st.questions ? Math.round(st.firstTry / st.questions * 100) : 0;
    const mins = p.sessions.reduce((a, s) => a + s.minutes, 0);
    const errs = p.errors.slice(-4).reverse().map(x => `<li><code>${x.obj}</code> ${esc(x.type)}</li>`).join('') || '<li class="muted">لا أنماط أخطاء متكررة بعد</li>';
    const next = ms.find(([, m]) => m.status === 'review') || ms.find(([, m]) => m.status === 'learning');
    return `
      <div class="report">
        <div class="rep-head"><div><small>ملخص ولي الأمر</small><h3>${esc(p.name)} · ${esc(p.grade)}</h3></div><span class="muted">دروس مكتملة: ${p.sessions.length} · ${mins} دقيقة</span></div>
        <div class="kpis">
          <div><b>${st.questions}</b><span>إجابات</span></div>
          <div><b>${ft}%</b><span>صحيحة من أول محاولة</span></div>
          <div><b>${st.hints}</b><span>تلميحات مستخدمة</span></div>
          <div><b>${st.arabicFallbacks}</b><span>مرات الشرح العربي</span></div>
          <div><b>${st.answerRequests}</b><span>طلبات إجابة جاهزة (رُفضت)</span></div>
        </div>
        <div class="rep-cols">
          <div><h4><i class="st st-mastered"></i> متقن</h4><ul>${by('mastered')}</ul></div>
          <div><h4><i class="st st-learning"></i> قيد التعلم</h4><ul>${by('learning')}</ul></div>
          <div><h4><i class="st st-review"></i> يحتاج مراجعة</h4><ul>${by('review')}</ul></div>
          <div><h4>أنماط الأخطاء</h4><ul>${errs}</ul></div>
        </div>
        <p class="rec"><b>الخطوة التالية المقترحة:</b> ${next ? `مراجعة قصيرة لـ «${esc(this.objName(next[0]))}» + ورقة تدريب مطبوعة.` : 'ابدأ درسًا لتظهر التوصيات.'}</p>
        <div class="teacher ${p.privacy.teacherShare ? '' : 'locked'}">
          <h4>${ico('users')} عرض المعلم</h4>
          ${p.privacy.teacherShare
            ? `<p>مؤشرات مساندة فقط (بدون محادثات): ${ms.length} هدف متابَع، ${ms.filter(([, m]) => m.status === 'mastered').length} متقن، ${ms.filter(([, m]) => m.status === 'review').length} يحتاج دعم. المعلم هو المرجع النهائي.</p>`
            : `<p>مقفل — يتطلب إذن ولي الأمر. فعّله من تبويب «الخصوصية».</p>`}
        </div>
      </div>`;
  },

  worksheetHTML(p, e) {
    if (e.cfg.features.print === false) return `<p class="muted">أوراق التدريب معطّلة من إعدادات الجلسة.</p>`;
    let ids = Object.entries(p.mastery).filter(([, m]) => m.status !== 'mastered').map(([id]) => id);
    const targeted = ids.length > 0;
    if (!ids.length) ids = e.stage.lessons.flatMap(id => LESSONS[id].objectives.map(o => o.id)).slice(0, 3);
    const items = ids.flatMap(id => (WORKSHEET_BANK[id] || []).slice(0, 2).map(q => ({ id, q })));
    this._ws = { ids, items };
    return `
      <div class="ws-wrap">
        <div class="ws-side">
          <h3>ورقة تدريب ${targeted ? 'مستهدفة للفجوات' : 'عامة'}</h3>
          <p class="muted">${targeted ? 'مولّدة من الأهداف «قيد التعلم» و«تحتاج مراجعة» في ملف الطالب.' : 'لا توجد فجوات مسجلة بعد — هذه ورقة عامة للمرحلة.'} في الروبوت تُرسل لاسلكيًا لطابعة متوافقة.</p>
          <button class="btn btn-primary" data-act="print">${ico('print')} طباعة الورقة</button><p class="embed-note">الطباعة متاحة في النسخة الكاملة من الموقع.</p>
          <h4>إغلاق الحلقة: سجّل نتيجة الورقة</h4>
          ${ids.map(id => `<label class="ws-res"><code>${id}</code><select data-obj="${id}"><option value="">—</option><option value="1">صحيح</option><option value="0.5">جزئي</option><option value="0">بحاجة دعم</option></select></label>`).join('')}
          <button class="btn btn-ghost btn-sm" data-act="ws-save">تحديث الملف بالنتائج</button>
        </div>
        <div class="ws-paper" id="wsPaper">${this.paperHTML(p, items)}</div>
      </div>`;
  },
  paperHTML(p, items) {
    return `<div class="paper-h"><b>DTA Practice Sheet</b><span>${esc(p.name)} · ${esc(p.grade)} · ${new Date().toLocaleDateString('en-GB')}</span></div>
      <ol class="paper-q">${items.map(it => `<li><span>${esc(it.q)}</span><small>${it.id}</small><div class="lines"></div></li>`).join('')}</ol>
      <div class="paper-f">Try first, then check with your teacher or parent. ✎</div>`;
  },

  homeworkHTML(p, e) {
    if (e.cfg.features.reading === false) return `<p class="muted">قراءة الواجبات معطّلة من إعدادات الجلسة.</p>`;
    if (!p.privacy.camera) return `<div class="hw-locked">${ico('camera')}<div><h3>الكاميرا مطفأة افتراضيًا</h3><p>قراءة الواجب تحتاج إذن ولي الأمر. في الروبوت يظهر مؤشر ضوئي عند استخدام الكاميرا.</p>
      <button class="btn btn-primary btn-sm" data-act="cam-on">السماح بالكاميرا (ولي الأمر)</button></div></div>`;
    return `<div class="hw">
      <label class="drop">${ico('camera')}<span>صوّر ورقة الواجب أو ارفع صورة</span><small>تُعالج الصورة على هذا الجهاز فقط ولا تُرفع لأي خادم</small>
        <input type="file" accept="image/*" capture="environment" id="hwFile"></label>
      <div id="hwOut" class="hw-out"></div></div>`;
  },

  scheduleHTML(p) {
    const today = dayOffset(0);
    const rows = p.schedule.slice().sort((a, b) => a.date.localeCompare(b.date)).map(s => {
      const d = Math.round((new Date(s.date) - new Date(today)) / 864e5);
      const when = d === 0 ? 'اليوم' : d === 1 ? 'غدًا' : d > 1 ? `بعد ${d} أيام` : 'فات موعده';
      return `<li class="${d <= 2 && d >= 0 ? 'soon' : ''}"><span class="tag">${esc(s.type)}</span><b dir="auto">${esc(s.title)}</b><span class="when">${when}</span><button class="icon-btn" data-del="${s.id}" aria-label="حذف">${ico('trash')}</button></li>`;
    }).join('');
    return `<div class="sched">
      <ul class="sched-list">${rows || '<li class="muted">لا مواعيد</li>'}</ul>
      <form class="sched-form" id="schedForm">
        <input id="sTitle" placeholder="عنوان (مثال: English quiz)" required dir="auto">
        <select id="sType"><option>واجب</option><option>اختبار</option><option>مراجعة</option></select>
        <input id="sDate" type="date" value="${dayOffset(1)}" required>
        <button class="btn btn-primary btn-sm">إضافة</button>
      </form>
      <p class="muted">المواعيد خلال يومين يذكّر بها المساعد صوتيًا في بداية الجلسة. التنبيهات قابلة للتعديل أو التعطيل من ولي الأمر.</p></div>`;
  },

  privacyHTML(p) {
    const pv = p.privacy;
    return `<div class="priv">
      <div class="priv-toggles">
        <label class="switch"><input type="checkbox" data-pv="camera" ${pv.camera ? 'checked' : ''}><i></i><span><b>السماح بالكاميرا</b><small>لقراءة الواجبات فقط، بمؤشر استخدام</small></span></label>
        <label class="switch"><input type="checkbox" data-pv="teacherShare" ${pv.teacherShare ? 'checked' : ''}><i></i><span><b>مشاركة مؤشرات مع المعلم</b><small>مؤشرات إتقان فقط، بدون محادثات</small></span></label>
        <label class="switch disabled"><input type="checkbox" disabled><i></i><span><b>حفظ التسجيلات الصوتية</b><small>غير مفعّل — لا يُحفظ أي صوت</small></span></label>
        <label class="field"><span>مدة الاحتفاظ بالبيانات</span><select data-pv="retention">
          ${['30', '90', '365'].map(v => `<option value="${v}" ${pv.retention === v ? 'selected' : ''}>${v} يوم</option>`).join('')}</select></label>
      </div>
      <div class="priv-actions">
        <h4>ملكية الملف للأسرة</h4>
        <button class="btn btn-ghost btn-sm" data-act="export">${ico('download')} تصدير ملف التعلّم (JSON)</button>
        <button class="btn btn-danger btn-sm" data-act="delete">${ico('trash')} سحب الموافقة وحذف الملف</button>
        <ul class="muted small-list">
          <li>الطالب يعرف أنه يتحدث مع نظام آلي.</li>
          <li>زر الكتم يوقف الميكروفون فورًا (في الروبوت: كتم فعلي بالعتاد).</li>
          <li>المعالجة وفق قانون حماية البيانات الشخصية رقم 24 لسنة 2023 (يتطلب مراجعة قانونية).</li>
        </ul>
      </div></div>`;
  },

  bind() {
    $('#micBtn').onclick = () => this.listen();
    $('#micLang').onclick = e => {
      this.micLang = this.micLang === 'en-US' ? 'ar-JO' : 'en-US';
      e.currentTarget.textContent = this.micLang === 'en-US' ? 'EN' : 'ع';
      toast(this.micLang === 'en-US' ? 'الميكروفون يستمع بالإنجليزية' : 'الميكروفون يستمع بالعربية');
    };
    $('#muteBtn').onclick = e => {
      this.muted = !this.muted;
      e.currentTarget.classList.toggle('active', this.muted);
      $('#micBtn').disabled = this.muted;
      if (this.muted) Voice.cancelListen();
      this.setRec(this.muted ? 'muted' : 'idle');
    };
    $('#speakerBtn').onclick = e => {
      Voice.setSpeaker(!Voice.speakerOn);
      $('use', e.currentTarget).setAttribute('href', Voice.speakerOn ? '#i-speaker' : '#i-speaker-off');
    };
    $('#screenBtn').onclick = e => {
      const on = $('#session').classList.toggle('voice-only');
      e.currentTarget.classList.toggle('active', on);
      toast(on ? 'وضع تقليل الشاشة: الصوت فقط — كما في الروبوت' : 'تم إظهار النص');
    };
    $('#endBtn').onclick = () => this.end();
    $('#viewBtn').onclick = e => {
      const kid = $('#session').classList.toggle('kid-mode');
      e.currentTarget.classList.toggle('active', !kid);
      $('span', e.currentTarget).textContent = kid ? 'عرض المحرك' : 'عرض الطالب';
      toast(kid ? 'عرض الطالب: صور وبطاقات وبس' : 'عرض المحرك: قرارات المحرك وتقارير الأهل (للمموّل)');
    };
    $('#choices').addEventListener('click', e => {
      const b = e.target.closest('button.choice'); if (!b || !this.engine || $('#choices').classList.contains('locked')) return;
      Voice.stop(); b.classList.add('picked');
      this.engine.input('@pick:' + b.dataset.v + '|' + b.dataset.l);
    });
    $('#explainLang').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !this.engine) return;
      Voice.stop();
      this.engine.setLang(b.dataset.l);
      Setup.cfg.lang = b.dataset.l; Store.set('dta.cfg', Setup.cfg);
      this.syncLang();
    });
    $('#textForm').addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#textIn').value.trim(); if (!v || !this.engine) return;
      Voice.stop(); $('#textIn').value = ''; this.engine.input(v);
    });
    $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b && this.engine) { Voice.stop(); this.engine.input(b.dataset.v); } });
    $('#quick').addEventListener('click', e => { const b = e.target.closest('button'); if (b && this.engine) { Voice.stop(); this.engine.input(b.dataset.q); } });
    $('#toolTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.showTab(b.dataset.tab); });

    const body = $('#tabBody');
    body.addEventListener('click', e => {
      const t = e.target.closest('[data-act],[data-del]'); if (!t || !this.engine) return;
      const p = this.engine.p;
      const act = t.dataset.act;
      if (t.dataset.del) { p.schedule = p.schedule.filter(s => String(s.id) !== t.dataset.del); this.engine.save(); this.showTab('schedule'); }
      if (act === 'print') this.print();
      if (act === 'ws-save') {
        let n = 0;
        $$('select[data-obj]', body).forEach(s => { if (s.value !== '') { this.engine.recordMastery(s.dataset.obj, Number(s.value)); n++; } });
        toast(n ? `تم ربط نتائج الورقة بالملف (${n} أهداف)` : 'اختر نتيجة لهدف واحد على الأقل');
      }
      if (act === 'cam-on') { p.privacy.camera = true; this.engine.save(); this.showTab('homework'); }
      if (act === 'export') {
        const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `dta-profile-${p.name}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      if (act === 'delete') {
        if (!t.dataset.armed) { t.dataset.armed = '1'; t.lastChild.textContent = ' اضغط مرة ثانية لتأكيد الحذف'; return; }
        Store.del(PROFILE_KEY); toast('تم حذف الملف وسحب الموافقة'); this.end();
      }
      if (act === 'start-hw') { this.engine.input('@lesson:' + t.dataset.lesson); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    body.addEventListener('change', e => {
      if (!this.engine) return;
      const p = this.engine.p, el = e.target;
      if (el.dataset.pv) { p.privacy[el.dataset.pv] = el.type === 'checkbox' ? el.checked : el.value; this.engine.save(); toast('تم حفظ إعداد الخصوصية'); }
      if (el.id === 'hwFile' && el.files[0]) this.readHomework(el.files[0]);
    });
    body.addEventListener('submit', e => {
      if (e.target.id !== 'schedForm' || !this.engine) return;
      e.preventDefault();
      const p = this.engine.p;
      p.schedule.push({ id: Date.now(), title: $('#sTitle').value.trim().slice(0, 60), type: $('#sType').value, date: $('#sDate').value });
      this.engine.save(); this.showTab('schedule'); toast('تمت الإضافة — سيذكّر المساعد بها صوتيًا');
    });
  },

  readHomework(file) {
    const e = this.engine;
    const url = URL.createObjectURL(file);
    const lesson = e.availableLessons().find(l => l.subject === 'Math') || e.availableLessons()[0];
    const obj = lesson.objectives[lesson.objectives.length - 1];
    $('#hwOut').innerHTML = `<img src="${url}" alt="صورة الواجب"><div class="scan"><span class="scanline"></span></div>
      <div class="hw-res"><span class="tag">محاكاة للعرض</span><h4>تم التعرف على الواجب</h4>
      <p>نوع المسائل: <b>${esc(lesson.titleAr)}</b><br>الهدف المرتبط: <code>${obj.id}</code> ${esc(obj.ar)}</p>
      <p class="muted">المساعد سيسأل عن محاولتك أولًا ثم يعطي تلميحات متدرجة — لا يحل الواجب عنك.</p>
      <button class="btn btn-primary btn-sm" data-act="start-hw" data-lesson="${lesson.id}">ابدأ جلسة على هذا الواجب</button></div>`;
  },

  print() {
    const pa = $('#printArea');
    pa.innerHTML = `<div class="ws-paper">${$('#wsPaper').innerHTML}</div>`;
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); pa.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
    setTimeout(done, 1500);
  }
};

/* ==========================================================
   الروبوت — التصميم والطلب المسبق
   ========================================================== */
const COLORS = [
  { name: 'أزرق سماوي', c: '#38bdf8' }, { name: 'نعناعي', c: '#34d399' }, { name: 'مرجاني', c: '#fb7185' },
  { name: 'بنفسجي', c: '#a78bfa' }, { name: 'برتقالي', c: '#fb923c' }
];
const MODULES = [
  { id: 'core-mic', t: 'ميكروفون وسماعة + مؤشر استماع', inc: true },
  { id: 'core-face', t: 'وجه رقمي بسيط بالتعبيرات', inc: true },
  { id: 'core-mute', t: 'زر كتم فعلي للميكروفون', inc: true },
  { id: 'core-wifi', t: 'اتصال لاسلكي لتحديث المحتوى', inc: true },
  { id: 'camera', t: 'كاميرا قراءة الواجبات', sub: 'اختيارية، بإذن ولي الأمر ومؤشر ضوئي' },
  { id: 'printer', t: 'ربط مع طابعة متوافقة', sub: 'لأوراق التدريب المستهدفة' },
  { id: 'arabic', t: 'حزمة المناهج العربية', sub: 'مرحلة التوسّع', soon: true }
];
const HOTSPOTS = [
  { x: 58, y: 6, t: 'كاميرا ذكية', d: 'لقراءة الواجبات — اختيارية وبإذن' },
  { x: 22, y: 23, t: 'مؤشر الاستماع', d: 'حلقة ضوئية تظهر حالة التسجيل' },
  { x: 60, y: 24, t: 'الوجه الرقمي', d: 'تعبيرات: استماع، تفكير، تشجيع — ليس شاشة دروس' },
  { x: 68, y: 59, t: 'شاشة الشعار', d: 'هوية DTA وحالة الجهاز' },
  { x: 71, y: 77, t: 'مكبر الصوت', d: 'صوت واضح للشرح والمحادثة' },
  { x: 52, y: 86, t: 'قاعدة ثابتة', d: 'حواف دائرية واستقرار ميكانيكي' }
];

const Robot = {
  st: Store.get('dta.robot', { color: '#38bdf8', stage: 'g36', subjects: ['English', 'Math', 'Science'], camera: true, printer: false }),
  bound: false,
  render() {
    const s = this.st;
    $('#rpRobot').innerHTML = robotSVG({ accent: s.color, mode: 'full' });
    $('#rpRobot').classList.toggle('has-cam', s.camera);
    $('#swatches').innerHTML = COLORS.map(c => `<button type="button" style="--sw:${c.c}" aria-pressed="${c.c === s.color}" title="${c.name}"><i></i><span>${c.name}</span></button>`).join('');
    $('#rStage').innerHTML = STAGES.map(x => `<button type="button" data-id="${x.id}" aria-pressed="${x.id === s.stage}">${x.label}</button>`).join('');
    $('#rSubjects').innerHTML = SUBJECTS.map(x => `<button type="button" data-id="${x.id}" aria-pressed="${s.subjects.includes(x.id)}">${x.id}<small>${x.ar}</small></button>`).join('');
    $('#modules').innerHTML = MODULES.map(m => m.inc
      ? `<div class="mod inc">${ico('check')}<span><b>${m.t}</b><small>مضمّن</small></span></div>`
      : `<label class="mod switch ${m.soon ? 'disabled' : ''}"><input type="checkbox" data-mod="${m.id}" ${s[m.id] ? 'checked' : ''} ${m.soon ? 'disabled' : ''}><i></i><span><b>${m.t}</b><small>${m.sub}</small></span></label>`).join('');
    const prof = Store.get(PROFILE_KEY, null);
    const n = prof ? Object.keys(prof.mastery).length : 0;
    $('#carry').innerHTML = `
      <div class="carry-row ${prof ? 'ok' : ''}">${ico(prof ? 'check' : 'chart')}<span><b>ملف الإتقان</b><small>${prof ? `${esc(prof.name)} · ${n} أهداف متابَعة — جاهز للانتقال` : 'جرّب المعلم الأونلاين أولًا ليُبنى الملف'}</small></span></div>
      <div class="carry-row ok">${ico('check')}<span><b>نفس المحرك والمحتوى</b><small>سُلّم التلميحات، الدعم اللغوي، الأهداف المرخصة</small></span></div>
      <div class="carry-row ok">${ico('check')}<span><b>الجدول والتقارير</b><small>نفس لوحة ولي الأمر + ملخص صوتي</small></span></div>
      <div class="carry-row">${ico('shield')}<span><b>إعادة تأكيد الموافقة</b><small>يُطلب إذن ولي الأمر من جديد عند ربط الجهاز</small></span></div>`;
    $('#hotspots').querySelectorAll('.hs').forEach(h => h.remove());
    HOTSPOTS.forEach((h, i) => {
      const b = document.createElement('button');
      b.className = 'hs'; b.type = 'button'; b.style.left = h.x + '%'; b.style.top = h.y + '%';
      b.innerHTML = `<span>${i + 1}</span><div class="hs-tip"><b>${h.t}</b>${h.d}</div>`;
      $('#hotspots').appendChild(b);
    });
    this.summary();
    if (!this.bound) this.bind();
  },
  summary() {
    const s = this.st;
    const c = COLORS.find(x => x.c === s.color);
    const st = STAGES.find(x => x.id === s.stage);
    const opts = MODULES.filter(m => !m.inc && s[m.id]).map(m => m.t);
    $('#orderSummary').innerHTML = `<b>ملخص الطلب:</b> روبوت DTA · ${c ? c.name : ''} · ${st.label} (${st.role}) · ${s.subjects.join('، ')}${opts.length ? ' · ' + opts.join('، ') : ''} · ${$('#oQty').value || 1} جهاز`;
  },
  save() { Store.set('dta.robot', this.st); },
  bind() {
    this.bound = true;
    $('#swatches').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.st.color = b.style.getPropertyValue('--sw').trim(); this.save(); this.render(); });
    $('#rStage').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; this.st.stage = b.dataset.id; this.save(); this.render(); });
    $('#rSubjects').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const s = this.st.subjects, id = b.dataset.id;
      this.st.subjects = s.includes(id) ? (s.length > 1 ? s.filter(x => x !== id) : s) : [...s, id];
      this.save(); this.render();
    });
    $('#modules').addEventListener('change', e => { this.st[e.target.dataset.mod] = e.target.checked; this.save(); this.render(); });
    $('#syncOnline').onclick = () => {
      const c = Store.get('dta.cfg', null);
      if (!c) { toast('ما في إعدادات أونلاين محفوظة بعد — جرّب المعلم الأونلاين أولًا'); return; }
      Object.assign(this.st, { stage: c.stage, subjects: c.subjects.slice(), camera: c.features.reading !== false, printer: c.features.print !== false });
      this.save(); this.render(); toast('تم نسخ نفس مواصفات المعلم الأونلاين للروبوت');
    };
    $('#faceDemo').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setFace($('#rpRobot'), b.dataset.f); });
    $('#oQty').addEventListener('input', () => this.summary());
    $('#orderForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#oName').value.trim(), email = $('#oEmail').value.trim();
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) { $('#orderErr').textContent = 'الرجاء إدخال الاسم وبريد إلكتروني صحيح.'; return; }
      $('#orderErr').textContent = '';
      const list = Store.get('dta.preorders', []);
      const ref = 'DTA-PRE-' + String(1000 + list.length + 1) + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
      const order = { ref, name, email, phone: $('#oPhone').value.trim(), type: $('#oType').value, qty: Math.max(1, +$('#oQty').value || 1), config: { ...this.st }, at: new Date().toISOString() };
      list.push(order); Store.set('dta.preorders', list);
      const total = list.reduce((a, o) => a + o.qty, 0);
      $('#orderForm').hidden = true;
      $('#orderDone').hidden = false;
      $('#orderDone').innerHTML = `
        <div class="done-ico">${ico('check')}</div>
        <h2>تم تسجيل طلبك المسبق</h2>
        <p>رقم المرجع: <code dir="ltr">${ref}</code></p>
        <p>${$('#orderSummary').innerHTML}</p>
        <p class="muted">سنتواصل معك عند جاهزية النموذج الأولي. بانتظار الروبوت، المعلم الرقمي الأونلاين متاح لك الآن بنفس المواصفات — وملفك بينتقل للجهاز.</p>
        <div class="done-stats"><div><b>${list.length}</b><span>طلبات مسجلة (هذا الجهاز)</span></div><div><b>${total}</b><span>أجهزة مطلوبة</span></div></div>
        <div class="cta-row"><a class="btn btn-primary" href="#online">${ico('mic')} ابدأ مع المعلم الأونلاين</a><button class="btn btn-ghost" id="againBtn" type="button">طلب آخر</button></div>`;
      $('#againBtn').onclick = () => { $('#orderDone').hidden = true; $('#orderForm').hidden = false; $('#orderForm').reset(); this.summary(); };
    });
  }
};

/* ---------------- تشغيل ---------------- */
Home.render();
Setup.render(); Setup.bind();
Session.bind();
route();
