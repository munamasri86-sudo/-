/* ==========================================================
   المحرك التعليمي (نسخة تجريبية بسيناريوهات محلية)
   يطبّق منطق الجلسة كما في الملف:
   بدء → ربط السؤال بالهدف → تقدير أولي → تدريس تفاعلي → تحقق → تثبيت → متابعة
   + سُلّم تلميحات مشروط بالمحاولة + سياسة تراجع الدعم اللغوي + ملف إتقان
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
  answer: /(just )?(tell|give) me the answer|what('s| is) the answer|\banswer please|اعطيني الحل|عطيني الجواب|قلي الجواب|قول الجواب|الحل/i,
  confused: /(i )?(don'?t|do not) (understand|get it)|i'?m confused|explain again|ما فهمت|مش فاهم|مش فاهمة|لم افهم|لم أفهم|ما فهمتش|اشرح بالعربي/i,
  stop: /\b(stop|bye|goodbye|that'?s all|break)\b|خلص|بكفي|استراحة/i
};

class Engine {
  constructor(cfg, ui) {
    this.ui = ui;
    this.cfg = cfg;
    this.p = Store.get(PROFILE_KEY, null);
    if (!this.p || this.p.stage !== cfg.stage || this.p.name !== (cfg.name || 'Student')) this.p = newProfile(cfg);
    Object.assign(this.p, { grade: cfg.grade, subjects: cfg.subjects, features: cfg.features });
    this.stage = STAGES.find(s => s.id === cfg.stage);
    this.lesson = null; this.i = -1; this.q = null;
    this.support = 0;           // مستوى الدعم العربي 0..3
    this.busy = false;
    this.started = Date.now();
    this.save();
  }
  save() { Store.set(PROFILE_KEY, this.p); }
  get bilingual() { return this.cfg.features.bilingual !== false; }

  /* -------- الدروس المتاحة حسب المرحلة والمواد -------- */
  availableLessons() {
    const all = this.stage.lessons.map(id => LESSONS[id]);
    const mine = all.filter(l => this.p.subjects.includes(l.subject));
    return mine.length ? mine : all;
  }

  async say(text, opts = {}) { await this.ui.robotSay(text, opts); }

  async greet() {
    this.ui.face('happy');
    this.ui.decision('بدء الجلسة', `تحديد الطالب والصف: ${this.p.grade} · ${this.stage.role}`);
    const due = this.p.schedule.filter(s => s.date >= dayOffset(0) && s.date <= dayOffset(2));
    await this.say(`Hi ${this.p.name}! I'm your Digital Teacher Assistant. What would you like to learn or review today?`);
    if (due.length && this.cfg.features.schedule !== false) {
      const s = due.find(x => x.type === 'اختبار') || due[0];
      await this.say(`Friendly reminder: "${s.title}" is coming up. A short review today will help.`, { kind: 'reminder' });
    }
    this.offerLessons();
  }

  offerLessons() {
    this.ui.chips(this.availableLessons().map(l => ({ label: `${l.titleAr} · ${l.subject}`, value: `@lesson:${l.id}` })), 'lessons');
    this.ui.face('idle');
  }

  route(text) {
    const t = normalize(text);
    const pool = this.availableLessons().length ? this.availableLessons() : Object.values(LESSONS);
    return (pool.find(l => l.keywords.some(k => t.includes(k))) || Object.values(LESSONS).find(l => l.keywords.some(k => t.includes(k))) || null);
  }

  /* -------- إدخال الطالب (صوت أو نص) -------- */
  async input(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    if (this.busy) { this.queued = text; return; }
    this.busy = true;
    try {
      if (text.startsWith('@lesson:')) {
        const l = LESSONS[text.slice(8)];
        this.ui.studentSay(l.title);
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
          await this.say('Good question! I can only answer from your licensed school content. Pick one of today\'s topics, or ask your teacher about that one.');
          this.offerLessons();
        }
        return;
      }
      const step = this.lesson.script[this.i];
      if (step.ask) await this.handleAnswer(step.ask, text);
      else if (step.chat) await this.handleChat(step.chat, text);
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
    l.objectives.forEach(o => { if (!this.p.mastery[o.id]) this.p.mastery[o.id] = { status: 'learning', hist: [], lesson: l.id }; else if (this.p.mastery[o.id].status === 'new') this.p.mastery[o.id].status = 'learning'; });
    this.lessonStart = Date.now();
    await this.next();
  }

  async next() {
    this.i++;
    const step = this.lesson.script[this.i];
    if (!step) return;
    if (step.say) { this.ui.face('speaking'); await this.say(step.say); return this.next(); }
    if (step.explain) {
      const e = step.explain;
      this.ui.objective(this.lesson, this.lesson.objectives.find(o => o.id === e.obj));
      this.ui.decision('تدريس تفاعلي: شرح', 'جمل قصيرة بالإنجليزية + مثال من الحياة');
      await this.say(e.en, { kind: 'explain' });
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
      this.ui.face('speaking');
      await this.say(a.q, { kind: 'question' });
      this.ui.face('listening');
      this.ui.awaiting(true);
      return;
    }
    if (step.chat) {
      this.q = { c: step.chat, phase: 'answer', corrected: false };
      this.ui.objective(this.lesson, this.lesson.objectives.find(o => o.id === step.chat.obj));
      this.ui.decision('ممارسة المحادثة', 'سؤال مفتوح — تغذية راجعة لطيفة مناسبة للعمر');
      this.ui.face('speaking');
      await this.say(step.chat.q, { kind: 'question' });
      this.ui.face('listening'); this.ui.awaiting(true);
      return;
    }
    if (step.end) { await this.endLesson(step.end); }
  }

  /* -------- تقييم الإجابة: سُلّم التلميحات + التحول اللغوي -------- */
  async handleAnswer(a, text) {
    this.ui.awaiting(false);
    this.ui.face('thinking');
    await wait(450);
    const q = this.q;

    if (INTENT.answer.test(text)) {
      this.p.stats.answerRequests++;
      if (!q.attempted) {
        this.ui.decision('سُلّم التلميحات', 'طلب الإجابة قبل المحاولة → لا تُكشف الإجابة (آلية ضبط تمنع التحول لمُجيب جاهز)');
        await this.say('I believe you can do it! Tell me your attempt first, even a guess — then I\'ll help step by step.');
        this.ui.face('listening'); this.ui.awaiting(true); return;
      }
      return this.giveHint(a);
    }

    if (INTENT.confused.test(text)) {
      this.ui.decision('مؤشر تعثر', 'الطالب عبّر عن عدم الفهم — يُدمج مع نتائج الأسئلة لقرار التحول اللغوي');
      return this.arabicFallback(a, 'confused');
    }

    q.attempted = true;
    this.p.stats.questions++;
    const check = q.retry ? a.retry.check : a.check;
    const ok = check(text);
    if (ok) {
      const first = q.wrong === 0 && q.hint === 0;
      if (first) this.p.stats.firstTry++;
      this.recordMastery(a.obj, first ? 1 : 0.5);
      this.ui.face('happy');
      if (this.support > 0) {
        this.support = Math.max(0, this.support - 1);
        this.logLang(`إجابة صحيحة بالإنجليزية → تقليل الدعم العربي إلى ${this.support}`);
      }
      this.ui.decision('تحقق: إجابة صحيحة', first ? 'من أول محاولة — مؤشر إتقان إيجابي' : 'بعد تلميح — تحسّن، يحتاج تثبيت');
      await this.say(pick(first ? ['Excellent! That\'s exactly right.', 'Brilliant — correct on your first try!', 'Yes! Great thinking.'] : ['Yes, you got it! Well done for not giving up.', 'Correct! See how the hint helped you think it through.']));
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
      await this.say('That\'s okay — learning takes time. I\'ve marked this for a short review and added it to your practice sheet. Let\'s keep going!');
      this.q = null; return this.next();
    }
    if (q.wrong >= 2 && !q.fellBack) return this.arabicFallback(a, 'twoWrong');
    return this.giveHint(a, true);
  }

  async giveHint(a, afterWrong) {
    const q = this.q;
    if (q.hint >= a.hints.length) return this.arabicFallback(a, 'hintsDone');
    const h = a.hints[q.hint];
    q.hint++;
    this.p.stats.hints++;
    this.ui.hintLevel(q.hint, a.hints.length);
    this.ui.decision(`تلميح ${q.hint}/${a.hints.length}`, 'تلميح متدرج بحسب المحاولة — بدون كشف الناتج');
    this.ui.face('speaking');
    await this.say((afterWrong ? pick(['Not quite. ', 'Close! ', 'Good try. ']) : 'Here\'s a hint: ') + h, { kind: 'hint' });
    this.ui.face('listening'); this.ui.awaiting(true);
  }

  async arabicFallback(a, reason) {
    const q = this.q;
    q.fellBack = true;
    if (!this.bilingual) {
      this.ui.decision('إعادة صياغة', 'الدعم ثنائي اللغة معطّل من الإعدادات → إعادة الشرح بالإنجليزية بطريقة أبسط');
      await this.say('Let me explain it another way. ' + a.hints[a.hints.length - 1], { kind: 'hint' });
    } else {
      this.support = 3;
      this.p.stats.arabicFallbacks++;
      const why = { twoWrong: 'خطأين متتاليين', confused: 'تعبير الطالب عن عدم الفهم', hintsDone: 'استنفاد التلميحات' }[reason];
      this.logLang(`تحوّل للشرح العربي بسبب ${why}`);
      this.ui.decision('سياسة الدعم اللغوي', `${why} → شرح عربي مختصر (جملتان) ثم العودة للإنجليزية بتمرين جديد`);
      this.ui.face('speaking');
      await this.say(a.ar, { lang: 'ar', kind: 'arabic' });
    }
    q.retry = true; q.wrong = 0; q.hint = 0;
    this.ui.hintLevel(0, a.hints.length);
    this.ui.decision('العودة للإنجليزية', 'تمرين جديد مشابه — ليس نفس السؤال حتى لا يُحفظ الجواب');
    await this.say(a.retry.q, { kind: 'question' });
    this.ui.face('listening'); this.ui.awaiting(true);
  }

  /* -------- المحادثة الإنجليزية: تصحيح لطيف بإعادة الصياغة -------- */
  async handleChat(c, text) {
    this.ui.awaiting(false);
    this.ui.face('thinking');
    await wait(400);
    const q = this.q;
    const words = text.split(/\s+/).filter(Boolean).length;
    if (q.phase === 'repeat') {
      this.recordMastery(c.obj, words >= 3 ? 0.6 : 0.3);
      this.ui.face('happy');
      await this.say(words >= 3 ? 'Perfect sentence! I love how you said that.' : 'Good! Let\'s keep practising full sentences.');
      this.q = null; return this.next();
    }
    const fix = recast(text, c.expect);
    if (fix) {
      q.phase = 'repeat';
      this.recordMastery(c.obj, 0.3);
      this.p.errors.push({ obj: c.obj, type: 'لغوي: ' + fix.note, at: Date.now() });
      this.ui.decision('تصحيح لطيف (Recast)', fix.note);
      this.ui.face('speaking');
      await this.say(`${fix.praise} You can say: "${fix.model}". Can you say it again?`, { kind: 'hint' });
      this.ui.face('listening'); this.ui.awaiting(true);
      return;
    }
    this.recordMastery(c.obj, 1);
    this.ui.face('happy');
    this.ui.decision('تحقق: جملة سليمة', `${words} كلمات — مؤشر طلاقة إيجابي`);
    await this.say(pick(['That\'s a great answer!', 'Wonderful sentence!', 'Very clear — well done!']));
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
    if (review.length && this.cfg.features.print !== false) await this.say('I prepared a short practice sheet for the parts that need more practice. You can print it from the Worksheet tab.');
    this.p.sessions.push({ lesson: l.id, title: l.titleAr, at: Date.now(), minutes: Math.max(1, Math.round((Date.now() - this.lessonStart) / 60000)) });
    this.save();
    this.lesson = null; this.q = null;
    this.ui.lessonDone(l);
    await this.say('What would you like to do next?');
    this.offerLessons();
  }

  async finishSession() {
    this.lesson = null; this.q = null;
    this.ui.decision('إنهاء الجلسة', 'ملخص مفهوم + تحديث الملف + تقرير لولي الأمر');
    this.ui.face('happy');
    await this.say(`Great work today, ${this.p.name}! Time for a break. Your parents can see today's summary in the report.`);
    this.offerLessons();
  }
}

/* -------- قواعد التصحيح اللطيف -------- */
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
  const words = t.split(/\s+/).filter(Boolean).length;
  if (expect === 'like' && words < 3) return { praise: 'Cool!', model: `My favourite hobby is ${t.toLowerCase()}`, note: 'إجابة بكلمة واحدة → نموذج جملة كاملة' };
  if (expect === 'because' && !/because/i.test(t)) return { praise: 'Nice idea!', model: `I like it because ${words < 4 ? 'it is fun' : t.charAt(0).toLowerCase() + t.slice(1)}`, note: 'استخدام because لإعطاء سبب' };
  if (expect === 'freq' && !/(every|week|day|twice|once|always|usually|sometimes|often|weekend|month)/i.test(t)) return { praise: 'Okay!', model: 'I do it every weekend', note: 'تعبير التكرار (every weekend / twice a week)' };
  return null;
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
