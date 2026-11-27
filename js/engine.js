/* ==========================================================
   المحرك التعليمي (نسخة تجريبية بسيناريوهات محلية)
   يطبّق منطق الجلسة كما في الملف:
   بدء → ربط السؤال بالهدف → تقدير أولي → تدريس تفاعلي → تحقق → تثبيت → متابعة
   + سُلّم تلميحات مشروط بالمحاولة + سياسة تراجع الدعم اللغوي + ملف إتقان
   لغة الشرح: 'ar' عامية أردنية قريبة للطالب | 'en' إنجليزي بسيط مع دعم عربي عند التعثر
   ========================================================== */

const PROFILE_KEY = 'dta.profile.v1';

const Store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

function newProfile(cfg) {
  return {
    name: cfg.name || 'Student', stage: cfg.stage, grade: cfg.grade, subjects: cfg.subjects,
    features: cfg.features, createdAt: Date.now(),
    mastery: {}, sessions: [], errors: [],
    stats: { questions: 0, firstTry: 0, hints: 0, arabicFallbacks: 0, answerRequests: 0 },
    langTrail: [],
    schedule: [
      { id: 1, title: 'Science test — Water cycle', type: 'اختبار', date: dayOffset(2) },
      { id: 2, title: 'Math homework — Fractions p.42', type: 'واجب', date: dayOffset(0) }
    ],
    privacy: { camera: false, teacherShare: false, retention: '90', recordings: false }
  };
}
function dayOffset(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

const INTENT = {
  answer: /(just )?(tell|give) me the answer|what('s| is) the answer|\banswer please|اعطيني|عطيني|قلي الجواب|قلّي الجواب|قول الجواب|شو الجواب|الحل/i,
  confused: /(i )?(don'?t|do not) (understand|get it)|i'?m confused|explain again|ما فهمت|مش فاهم|مش فاهمة|لم افهم|لم أفهم|ما فهمتش|اشرح بالعربي|مش واضح/i,
  stop: /\b(stop|bye|goodbye|that'?s all|break)\b|خلص|بكفي|استراحة|باي/i
};

/* عبارات المحرك الثابتة بالنسختين */
const PHRASES = {
  greet: { en: 'Hi {name}! I\'m your Digital Teacher Assistant. What do you want to learn today?', ar: 'أهلين {name}! أنا مساعدك الرقمي. شو حاب{a} نتعلم أو نراجع اليوم؟' },
  reminder: { en: 'Don\'t forget: "{t}" is coming soon. A short review today will help.', ar: 'تذكير صغير: «{t}» صار قريب. مراجعة صغيرة اليوم بتفرق كثير.' },
  outOfScope: { en: 'Good question! I only answer from your school topics. Pick a topic below, or ask your teacher.', ar: 'سؤال حلو! بس أنا بجاوب من مواضيع منهاجك بس. اختار{i} موضوع من تحت، أو اسأل{i} المعلم بالمدرسة.' },
  tryFirst: { en: 'I know you can do it! Tell me your answer first, even a guess. Then I\'ll help you step by step.', ar: 'أنا متأكد إنك بتقدر{i}! احكيلي محاولتك أول، حتى لو تخمين، وبعدين بساعدك خطوة خطوة.' },
  praiseFirst: { en: ['Excellent! That\'s right.', 'Yes! Great thinking.', 'Correct on your first try!'], ar: ['برافو عليك! صح.', 'يا سلام! جواب صح.', 'صح من أول مرة! شاطر{a}.'] },
  praiseAfter: { en: ['Yes, you got it! Good job not giving up.', 'Correct! The hint helped you.'], ar: ['صح! عاش إنك ما استسلمت{i}.', 'زي الفل! شفت{i} كيف التلميح ساعدك؟'] },
  wrong: { en: ['Not quite. ', 'Let\'s think again. ', 'Good try. '], ar: ['مش بالزبط. ', 'لأ، بس ولا يهمك. ', 'محاولة حلوة. '] },
  hint: { en: 'Here\'s a hint: ', ar: 'خذ{i} تلميح: ' },
  markReview: { en: 'That\'s OK, learning takes time. I added this to your practice sheet. Let\'s keep going!', ar: 'ولا يهمك، التعلّم بدو وقت. حطيتها بورقة التدريب عشان نراجعها. يلا نكمّل!' },
  anotherWay: { en: 'Let me explain it another way. ', ar: 'خليني أشرحها بطريقة ثانية: ' },
  worksheet: { en: 'I made a short practice sheet for you. Find it in the Worksheet tab.', ar: 'جهزتلك ورقة تدريب صغيرة للأشياء اللي بدها تمرين. بتلاقيها بتبويب «ورقة تدريب».' },
  next: { en: 'What do you want to do next?', ar: 'شو بدك نعمل هلأ؟' },
  bye: { en: 'Great work today, {name}! Time for a break. Your parents can see today\'s summary.', ar: 'يعطيك العافية يا {name}! هلأ وقت استراحة. أهلك بيقدروا يشوفوا ملخص اليوم بالتقرير.' },
  chatGood: { en: ['That\'s a great answer!', 'Wonderful sentence!', 'Very clear, well done!'], ar: ['جواب بجنن!', 'جملة حلوة كثير!', 'واضح وممتاز، عاش!'] },
  repeatGood: { en: 'Perfect sentence! Well said.', ar: 'جملة ممتازة! برافو عليك.' },
  repeatShort: { en: 'Good! Let\'s keep using full sentences.', ar: 'حلو! يلا نضل نحكي جمل كاملة.' },
  recast: { en: '{p} You can say: "{m}". Can you say it again?', ar: 'حلو! بتقدر{i} تحكيها هيك: "{m}". يلا عيد{i}ها.' },
  switchedAr: { en: '', ar: 'تمام، من هلأ رح أشرحلك بالعربي.' },
  switchedEn: { en: 'Okay! From now on I will explain in English.', ar: '' }
};

class Engine {
  constructor(cfg, ui) {
    this.ui = ui;
    this.cfg = cfg;
    this.lang = cfg.lang === 'en' ? 'en' : 'ar';
    this.gender = cfg.gender === 'm' ? 'm' : 'f';
    this.p = Store.get(PROFILE_KEY, null);
    if (!this.p || this.p.stage !== cfg.stage || this.p.name !== (cfg.name || 'Student')) this.p = newProfile(cfg);
    Object.assign(this.p, { grade: cfg.grade, subjects: cfg.subjects, features: cfg.features });
    this.stage = STAGES.find(s => s.id === cfg.stage);
    this.lesson = null; this.i = -1; this.q = null;
    this.support = 0;           // مستوى الدعم العربي 0..3 (في وضع الإنجليزي)
    this.busy = false; this.queued = null;
    this.started = Date.now();
    this.save();
  }
  save() { Store.set(PROFILE_KEY, this.p); }
  get bilingual() { return this.cfg.features.bilingual !== false; }

  /* يختار نص اللغة الحالية ويطبّق صيغة المخاطبة والمتغيرات */
  t(x, vars = {}, lang = this.lang) {
    let s = typeof x === 'string' ? x : (x[lang] || x.en || '');
    if (Array.isArray(s)) s = pick(s);
    const f = this.gender === 'f';
    s = s.replace(/\{i\}/g, f ? 'ي' : '').replace(/\{a\}/g, f ? 'ة' : '').replace(/\{name\}/g, this.p.name);
    for (const k in vars) s = s.split(`{${k}}`).join(vars[k]);
    return s;
  }

  /* -------- لوح الصور وبطاقات الإجابة -------- */
  showVis(spec) { if (spec) { this.vis = spec; this.ui.visual(spec, this.lang); } }
  showChoices(raw) {
    this.rawChoices = raw || [];
    this.ui.choices(this.rawChoices.map(c => typeof c === 'string'
      ? { value: c, label: c, frac: /^\d+\/\d+$/.test(c) ? c : null }
      : { value: c.v, label: this.t(c), e: c.e }));
  }
  progress() {
    if (!this.lesson) return this.ui.progress(0, 0);
    const qs = this.lesson.script.map((st, i) => (st.ask || st.chat) ? i : -1).filter(i => i >= 0);
    this.ui.progress(qs.filter(i => i < this.i).length, qs.length);
  }
  reward(n) { this.p.stars = (this.p.stars || 0) + n; this.save(); this.ui.reward(n, this.p.stars); }

  /* -------- الدروس المتاحة حسب المرحلة والمواد -------- */
  availableLessons() {
    const all = this.stage.lessons.map(id => LESSONS[id]);
    const mine = all.filter(l => this.p.subjects.includes(l.subject));
    return mine.length ? mine : all;
  }

  async say(x, opts = {}, vars) {
    const lang = opts.lang || this.lang;
    const text = this.t(x, vars, lang);
    if (text) await this.ui.robotSay(text, { ...opts, lang });
  }

  async greet() {
    this.ui.face('happy');
    this.ui.decision('بدء الجلسة', `تحديد الطالب والصف: ${this.p.grade} · ${this.stage.role} · لغة الشرح: ${this.lang === 'ar' ? 'عربي (لهجة أردنية)' : 'English + دعم عربي'}`);
    const due = this.p.schedule.filter(s => s.date >= dayOffset(0) && s.date <= dayOffset(2));
    await this.say(PHRASES.greet);
    if (due.length && this.cfg.features.schedule !== false) {
      const s = due.find(x => x.type === 'اختبار') || due[0];
      await this.say(PHRASES.reminder, { kind: 'reminder' }, { t: s.title });
    }
    this.offerLessons();
  }

  offerLessons() {
    this.ui.chips(this.availableLessons().map(l => ({ label: l.titleAr, sub: l.subject, icon: LESSON_ICON[l.id] || '📘', value: `@lesson:${l.id}` })), 'lessons');
    this.showVis({ t: 'welcome' }); this.showChoices([]); this.ui.progress(0, 0);
    this.ui.face('idle');
  }

  route(text) {
    const t = normalize(text);
    const has = l => l.keywords.some(k => t.includes(normalize(k)));
    return this.availableLessons().find(has) || Object.values(LESSONS).find(has) || null;
  }

  /* تغيير لغة الشرح أثناء الجلسة */
  async setLang(lang) {
    if (lang === this.lang) return;
    this.lang = lang; this.cfg.lang = lang;
    if (lang === 'ar') this.support = 0;
    if (this.vis) this.ui.visual(this.vis, lang);
    if (this.rawChoices) this.showChoices(this.rawChoices);
    this.ui.decision('تغيير لغة الشرح', lang === 'ar' ? 'الطالب اختار الشرح بالعربي (لهجة أردنية) — المصطلحات الإنجليزية بتضل موجودة' : 'الطالب اختار الشرح بالإنجليزي — الدعم العربي بيظهر بس عند التعثر');
    this.ui.refresh();
    if (this.busy) return;
    this.busy = true;
    try {
      await this.say(lang === 'ar' ? PHRASES.switchedAr : PHRASES.switchedEn);
      const step = this.lesson && this.lesson.script[this.i];
      if (step && step.ask && this.q) { await this.say(this.q.retry ? step.ask.retry.q : step.ask.q, { kind: 'question' }); this.ui.face('listening'); this.ui.awaiting(true); }
      else if (step && step.chat) { await this.say(step.chat.q, { kind: 'question' }); this.ui.face('listening'); this.ui.awaiting(true); }
    } finally { this.busy = false; }
  }

  /* -------- إدخال الطالب (صوت أو نص) -------- */
  async input(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    if (this.busy) { this.queued = text; return; }
    this.busy = true;
    try {
      if (text.startsWith('@pick:')) {
        const [val, label] = text.slice(6).split('|');
        this.ui.studentSay(label || val);
        const step = this.lesson && this.lesson.script[this.i];
        if (step && step.ask && this.q) await this.handleAnswer(step.ask, val, true);
        else if (step && step.chat && this.q) await this.handleChat(step.chat, val, true);
        return;
      }
      if (text.startsWith('@lesson:')) {
        const l = LESSONS[text.slice(8)];
        this.ui.studentSay(this.lang === 'ar' ? l.titleAr : l.title);
        await this.startLesson(l);
        return;
      }
      this.ui.studentSay(text);
      if (INTENT.stop.test(text)) { await this.finishSession(); return; }
      if (!this.lesson) {
        const l = this.route(text);
        if (l) { await this.startLesson(l, text); }
        else {
          this.ui.face('concerned');
          this.ui.decision('ربط السؤال', 'لم يُطابق السؤال هدفًا في المحتوى المرخص — لا يجيب النظام خارج المنهاج');
          await this.say(PHRASES.outOfScope);
          this.offerLessons();
        }
        return;
      }
      const step = this.lesson.script[this.i];
      if (step && step.ask) await this.handleAnswer(step.ask, text);
      else if (step && step.chat) await this.handleChat(step.chat, text);
    } finally {
      this.busy = false; this.ui.refresh();
      if (this.queued) { const q = this.queued; this.queued = null; this.input(q); }
    }
  }

  async startLesson(l, question) {
    this.lesson = l; this.i = -1; this.q = null;
    this.ui.chips([]);
    this.ui.face('thinking');
    const obj = l.objectives[0];
    this.ui.objective(l, obj);
    this.ui.decision('ربط السؤال بالهدف', `${question ? '«' + question + '» ← ' : ''}${obj.id}: ${obj.ar} (${l.subject} · ${l.grade})`);
    await wait(700);
    const known = l.objectives.filter(o => this.p.mastery[o.id] && this.p.mastery[o.id].status === 'mastered');
    if (known.length) this.ui.decision('التقدير الأولي', `الملف يُظهر إتقانًا سابقًا لـ ${known.map(o => o.id).join(', ')} — مراجعة سريعة بدل البدء من الصفر`);
    else this.ui.decision('التقدير الأولي', 'لا يوجد سجل سابق لهذا الهدف — نبدأ بسؤال تشخيصي/شرح مختصر');
    l.objectives.forEach(o => { if (!this.p.mastery[o.id]) this.p.mastery[o.id] = { status: 'learning', hist: [], lesson: l.id }; });
    this.lessonStart = Date.now();
    await this.next();
  }

  async next() {
    this.i++;
    const step = this.lesson.script[this.i];
    if (!step) return;
    this.progress();
    if (step.vis) this.showVis(step.vis);
    if (step.say) { this.ui.face('speaking'); await this.say(step.say); return this.next(); }
    if (step.explain) {
      const e = step.explain;
      this.showVis(e.vis); this.showChoices([]);
      this.ui.objective(this.lesson, this.lesson.objectives.find(o => o.id === e.obj));
      this.ui.decision('تدريس تفاعلي: شرح', this.lang === 'ar' ? 'شرح بالعامية بجمل قصيرة + مثال من الحياة' : 'جمل قصيرة بإنجليزي بسيط + مثال من الحياة');
      await this.say(e, { kind: 'explain' });
      if (e.book && this.cfg.features.lowScreen !== false) {
        this.ui.decision('تقليل الشاشة', 'توجيه الطالب إلى الكتاب/الورقة بدل عرض صورة على الشاشة');
        await this.say(e.book, { kind: 'book' });
      }
      return this.next();
    }
    if (step.ask) {
      const a = step.ask;
      this.q = { a, hint: 0, wrong: 0, attempted: false, retry: false, fellBack: false };
      this.ui.objective(this.lesson, this.lesson.objectives.find(o => o.id === a.obj));
      this.ui.decision(a.diagnostic ? 'سؤال تشخيصي' : 'تحقق: سؤال متدرج', `الهدف ${a.obj}`);
      this.ui.hintLevel(0, a.hints.length);
      this.showVis(a.vis); this.showChoices(a.choices);
      this.ui.face('speaking');
      await this.say(a.q, { kind: 'question' });
      this.ui.face('listening');
      this.ui.awaiting(true);
      return;
    }
    if (step.chat) {
      this.q = { c: step.chat, phase: 'answer' };
      this.ui.objective(this.lesson, this.lesson.objectives.find(o => o.id === step.chat.obj));
      this.ui.decision('ممارسة المحادثة', 'سؤال مفتوح بالإنجليزي — تغذية راجعة لطيفة مناسبة للعمر');
      this.showVis(step.chat.vis); this.showChoices(step.chat.choices);
      this.ui.face('speaking');
      await this.say(step.chat.q, { kind: 'question' });
      this.ui.face('listening'); this.ui.awaiting(true);
      return;
    }
    if (step.end) { this.showChoices([]); this.ui.progress(1, 1); await this.endLesson(step.end); }
  }

  /* -------- تقييم الإجابة: سُلّم التلميحات + التحول اللغوي -------- */
  async handleAnswer(a, text, picked) {
    this.ui.awaiting(false);
    this.ui.face('thinking');
    await wait(450);
    const q = this.q;

    if (INTENT.answer.test(text)) {
      this.p.stats.answerRequests++;
      if (!q.attempted) {
        this.ui.decision('سُلّم التلميحات', 'طلب الإجابة قبل المحاولة → لا تُكشف الإجابة (آلية ضبط تمنع التحول لمُجيب جاهز)');
        await this.say(PHRASES.tryFirst);
        this.ui.face('listening'); this.ui.awaiting(true); return;
      }
      return this.giveHint(a);
    }

    if (INTENT.confused.test(text)) {
      this.ui.decision('مؤشر تعثر', 'الطالب عبّر عن عدم الفهم — يُدمج مع نتائج الأسئلة لقرار إعادة الشرح');
      return this.fallback(a, 'confused');
    }

    q.attempted = true;
    this.p.stats.questions++;
    const ok = (q.retry ? a.retry.check : a.check)(text);
    if (ok) {
      const first = q.wrong === 0 && q.hint === 0 && !q.fellBack;
      if (first) this.p.stats.firstTry++;
      this.recordMastery(a.obj, first ? 1 : 0.5);
      this.ui.face('happy');
      if (this.lang === 'en' && this.support > 0) {
        this.support = Math.max(0, this.support - 1);
        this.logLang(`إجابة صحيحة بالإنجليزية → تقليل الدعم العربي إلى ${this.support}`);
      }
      this.ui.decision('تحقق: إجابة صحيحة', first ? 'من أول محاولة — مؤشر إتقان إيجابي' : 'بعد تلميح — تحسّن، يحتاج تثبيت');
      this.showChoices([]);
      this.reward(first ? 2 : 1);
      await this.say(first ? PHRASES.praiseFirst : PHRASES.praiseAfter);
      this.q = null; this.ui.hintLevel(0, 0);
      return this.next();
    }

    q.wrong++;
    const mis = a.misconception && a.misconception(text);
    if (mis) {
      this.p.errors.push({ obj: a.obj, type: mis, at: Date.now() });
      this.ui.decision('رصد نمط الخطأ', mis);
    }
    this.recordMastery(a.obj, 0);
    this.ui.face('concerned');

    if (q.retry && q.wrong >= 2) {
      this.ui.decision('متابعة', 'تعثّر متكرر بعد الدعم → يُعلَّم الهدف «يحتاج مراجعة» ويُضاف لورقة التدريب. لا إحباط: ننتقل.');
      await this.say(PHRASES.markReview);
      this.q = null; return this.next();
    }
    if (q.wrong >= 2 && !q.fellBack) return this.fallback(a, 'twoWrong');
    return this.giveHint(a, true);
  }

  async giveHint(a, afterWrong) {
    const q = this.q;
    if (q.hint >= a.hints.length) return this.fallback(a, 'hintsDone');
    if (a.hints[q.hint].vis) this.showVis(a.hints[q.hint].vis);
    const h = this.t(a.hints[q.hint]);
    q.hint++;
    this.p.stats.hints++;
    this.ui.hintLevel(q.hint, a.hints.length);
    this.ui.decision(`تلميح ${q.hint}/${a.hints.length}`, 'تلميح متدرج بحسب المحاولة — بدون كشف الناتج');
    this.ui.face('speaking');
    await this.say(this.t(afterWrong ? PHRASES.wrong : PHRASES.hint) + h, { kind: 'hint' });
    this.ui.face('listening'); this.ui.awaiting(true);
  }

  /* عند التعثر: بالإنجليزي → شرح عربي ثم عودة للإنجليزي. بالعربي → إعادة الشرح بطريقة ثانية */
  async fallback(a, reason) {
    const q = this.q;
    q.fellBack = true;
    const why = { twoWrong: 'خطأين متتاليين', confused: 'تعبير الطالب عن عدم الفهم', hintsDone: 'استنفاد التلميحات' }[reason];
    this.ui.face('speaking');
    if (this.lang === 'ar') {
      this.ui.decision('إعادة الشرح بطريقة ثانية', `${why} → شرح مختصر بالعامية ثم تمرين جديد مشابه`);
      await this.say(this.t(PHRASES.anotherWay) + this.t(a.ar), { kind: 'arabic' });
    } else if (!this.bilingual) {
      this.ui.decision('إعادة صياغة', 'الدعم ثنائي اللغة معطّل من الإعدادات → إعادة الشرح بالإنجليزية بطريقة أبسط');
      await this.say(this.t(PHRASES.anotherWay) + this.t(a.hints[a.hints.length - 1]), { kind: 'hint' });
    } else {
      this.support = 3;
      this.p.stats.arabicFallbacks++;
      this.logLang(`تحوّل للشرح العربي بسبب ${why}`);
      this.ui.decision('سياسة الدعم اللغوي', `${why} → شرح عربي مختصر ثم العودة للإنجليزية بتمرين جديد`);
      await this.say(a.ar, { lang: 'ar', kind: 'arabic' });
    }
    q.retry = true; q.wrong = 0; q.hint = 0;
    this.ui.hintLevel(0, a.hints.length);
    this.showVis(a.retry.vis || a.vis); this.showChoices(a.retry.choices);
    this.ui.decision(this.lang === 'en' ? 'العودة للإنجليزية' : 'تمرين جديد', 'سؤال جديد مشابه — مش نفس السؤال حتى ما ينحفظ الجواب');
    await this.say(a.retry.q, { kind: 'question' });
    this.ui.face('listening'); this.ui.awaiting(true);
  }

  /* -------- المحادثة الإنجليزية: تصحيح لطيف بإعادة الصياغة -------- */
  async handleChat(c, text, picked) {
    this.ui.awaiting(false);
    this.ui.face('thinking');
    await wait(400);
    const q = this.q;
    const words = text.split(/\s+/).filter(Boolean).length;
    if (q.phase === 'repeat') {
      this.recordMastery(c.obj, words >= 3 ? 0.6 : 0.3);
      this.ui.face('happy');
      this.reward(1); this.showChoices([]);
      await this.say(words >= 3 ? PHRASES.repeatGood : PHRASES.repeatShort);
      this.q = null; return this.next();
    }
    const fix = recast(text, c.expect);
    if (fix) {
      q.phase = 'repeat';
      this.recordMastery(c.obj, 0.3);
      this.p.errors.push({ obj: c.obj, type: 'لغوي: ' + fix.note, at: Date.now() });
      this.ui.decision('تصحيح لطيف (Recast)', fix.note);
      this.showChoices([{ v: fix.model, en: fix.model, ar: fix.model, e: '🔁' }]);
      this.ui.face('speaking');
      await this.say(PHRASES.recast, { kind: 'hint' }, { p: fix.praise, m: fix.model });
      this.ui.face('listening'); this.ui.awaiting(true);
      return;
    }
    this.recordMastery(c.obj, 1);
    this.ui.face('happy');
    this.ui.decision('تحقق: جملة سليمة', `${words} كلمات — مؤشر طلاقة إيجابي`);
    this.showChoices([]); this.reward(2);
    await this.say(PHRASES.chatGood);
    this.q = null; return this.next();
  }

  recordMastery(id, score) {
    const m = this.p.mastery[id] || (this.p.mastery[id] = { status: 'learning', hist: [] });
    m.hist.push(score); m.hist = m.hist.slice(-6);
    const last = m.hist.slice(-3);
    const avg = last.reduce((s, x) => s + x, 0) / last.length;
    const goods = m.hist.filter(x => x >= 0.5).length;
    // يُحدَّث الإتقان من نتائج متعددة لا من محاولة واحدة
    m.status = goods >= 2 && avg >= 0.6 ? 'mastered' : (m.hist.length >= 2 && avg < 0.4 ? 'review' : 'learning');
    m.updated = Date.now();
    this.save(); this.ui.refresh();
  }

  logLang(msg) {
    this.p.langTrail.push({ at: Date.now(), support: this.support, msg });
    this.p.langTrail = this.p.langTrail.slice(-30);
    this.save(); this.ui.refresh();
  }

  async endLesson(msg) {
    const l = this.lesson;
    this.ui.face('happy');
    this.ui.decision('التثبيت والمتابعة', 'تحديث ملف الإتقان + اقتراح مراجعة + ورقة تدريب مستهدفة');
    await this.say(msg);
    const review = l.objectives.filter(o => (this.p.mastery[o.id] || {}).status !== 'mastered');
    if (review.length && this.cfg.features.print !== false) await this.say(PHRASES.worksheet);
    this.p.sessions.push({ lesson: l.id, title: l.titleAr, at: Date.now(), minutes: Math.max(1, Math.round((Date.now() - this.lessonStart) / 60000)) });
    this.save();
    this.lesson = null; this.q = null;
    this.ui.lessonDone(l);
    await this.say(PHRASES.next);
    this.offerLessons();
  }

  async finishSession() {
    this.lesson = null; this.q = null;
    this.ui.decision('إنهاء الجلسة', 'ملخص مفهوم + تحديث الملف + تقرير لولي الأمر');
    this.ui.face('happy');
    await this.say(PHRASES.bye);
    this.offerLessons();
  }
}

/* -------- قواعد التصحيح اللطيف (المحادثة بالإنجليزي) -------- */
function recast(text, expect) {
  const t = text.trim().replace(/[.!?]+$/, '');
  const low = t.toLowerCase();
  const ING = { play: 'playing', read: 'reading', draw: 'drawing', swim: 'swimming', ride: 'riding', cook: 'cooking', dance: 'dancing', sing: 'singing', watch: 'watching', write: 'writing', paint: 'painting', run: 'running', go: 'going', make: 'making', build: 'building' };
  let m;
  if (/\bi likes\b/i.test(t)) return { praise: 'Nice!', model: t.replace(/\bi likes\b/i, 'I like'), note: 'I likes → I like (تصريف الفعل مع I)' };
  if ((m = low.match(/\b(i|we|they|you) (like|love|enjoy) (play|read|draw|swim|ride|cook|dance|sing|watch|write|paint|run|go|make|build)\b/))) {
    return { praise: 'Great hobby!', model: t.replace(new RegExp(`\\b${m[2]} ${m[3]}\\b`, 'i'), `${m[2]} ${ING[m[3]]}`), note: `${m[2]} ${m[3]} → ${m[2]} ${ING[m[3]]} (صيغة ‎-ing بعد like)` };
  }
  if (/\b(he|she) like\b/i.test(t)) return { praise: 'Good!', model: t.replace(/\b(he|she) like\b/i, '$1 likes'), note: 'he like → he likes' };
  if (/\bbecause is\b/i.test(t)) return { praise: 'Good reason!', model: t.replace(/\bbecause is\b/i, 'because it is'), note: 'because is → because it is' };
  const arabic = /[؀-ۿ]/.test(t);
  const words = t.split(/\s+/).filter(Boolean).length;
  if (arabic) {
    const model = { like: 'My favourite hobby is football', because: 'I like it because it is fun', freq: 'I do it every weekend' }[expect];
    return { praise: 'Good idea!', model, note: 'جواب بالعربي → نموذج جملة إنجليزية ليكررها الطالب' };
  }
  if (expect === 'like' && words < 3) return { praise: 'Cool!', model: `My favourite hobby is ${t.toLowerCase()}`, note: 'إجابة بكلمة واحدة → نموذج جملة كاملة' };
  if (expect === 'because' && !/because/i.test(t)) return { praise: 'Nice idea!', model: `I like it because ${words < 4 ? 'it is fun' : t.charAt(0).toLowerCase() + t.slice(1)}`, note: 'استخدام because لإعطاء سبب' };
  if (expect === 'freq' && !/(every|week|day|twice|once|always|usually|sometimes|often|weekend|month)/i.test(t)) return { praise: 'Okay!', model: 'I do it every weekend', note: 'تعبير التكرار (every weekend / twice a week)' };
  return null;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
