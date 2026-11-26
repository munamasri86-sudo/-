/* ==========================================================
   DTA — البيانات المشتركة بين المعلم الرقمي الأونلاين والروبوت
   كل ميزة هنا متوفرة في النسختين (محرك واحد، جسمان)
   ========================================================== */

const STAGES = [
  {
    id: 'kg2', label: 'KG – Grade 2', role: 'رفيق تعلّم صوتي',
    grades: ['KG1', 'KG2', 'Grade 1', 'Grade 2'], sessionMin: 10,
    interaction: 'ألعاب شفوية، قصص قصيرة، أصوات الحروف والأرقام، مفردات أساسية',
    focus: 'مهارات أولية وعادات تعلّم',
    controls: 'جلسات قصيرة، إشراف أسري مباشر، أقل قدر من البيانات، الكاميرا بإذن صريح فقط',
    lessons: ['kg_count'], phase: 'توسّع لاحق'
  },
  {
    id: 'g36', label: 'Grade 3 – 6', role: 'معلّم ظل ومدرّب', pilot: true,
    grades: ['Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'], sessionMin: 20,
    interaction: 'شرح المفاهيم الأساسية، أسئلة تشخيصية، تلميحات متدرجة، أوراق عمل',
    focus: 'خريطة الإتقان في English وMath وScience',
    controls: 'جلسات متوسطة الطول، تقارير للأهل، صلاحيات معلّم محدودة بإذن',
    lessons: ['fractions', 'evaporation', 'daynight', 'hobby'], phase: 'النموذج الأولي'
  },
  {
    id: 'g79', label: 'Grade 7 – 9', role: 'مرشد دراسة',
    grades: ['Grade 7', 'Grade 8', 'Grade 9'], sessionMin: 30,
    interaction: 'بناء المهارات التحليلية، ربط المفاهيم بين الوحدات، تنظيم الوقت والواجبات',
    focus: 'الفجوات المرحّلة ومهارات التفكير والدراسة',
    controls: 'استقلالية أكبر مع شفافية تجاه الأسرة، تنبيه على الاستخدام المفرط',
    lessons: ['ratios', 'hobby'], phase: 'توسّع لاحق'
  },
  {
    id: 'g1012', label: 'Grade 10 – 12', role: 'مراجعة وتحضير للامتحانات',
    grades: ['Grade 10', 'Grade 11', 'Grade 12'], sessionMin: 40,
    interaction: 'خطط مراجعة من سجل الإتقان، نماذج أسئلة، محاكاة شفوية وورقية',
    focus: 'الجاهزية والثغرات الأعلى أثرًا',
    controls: 'مراعاة خصوصية المراهق في التقارير، لا يحل محل المعلم أو التقييم الرسمي',
    lessons: ['revision'], phase: 'توسّع لاحق'
  }
];

/* الميزات — نفس القدرة، طريقة تنفيذ مختلفة بين الأونلاين والروبوت */
const FEATURES = [
  { id: 'voice', icon: 'mic', title: 'التعليم الصوتي التفاعلي', en: 'Voice-First Learning',
    online: 'ميكروفون المتصفح + صوت مُركّب ووجه رقمي متحرك', robot: 'ميكروفون وسماعة مدمجة ومؤشر استماع ضوئي', core: true },
  { id: 'curriculum', icon: 'book', title: 'ربط المناهج والأهداف', en: 'Curriculum Integration',
    online: 'نفس المحرك ومكتبة الأهداف', robot: 'نفس المحرك ومكتبة الأهداف (تحديث لاسلكي)', core: true },
  { id: 'bilingual', icon: 'lang', title: 'الشرح التكيفي ثنائي اللغة', en: 'Bilingual Adaptive Teaching',
    online: 'إنجليزي أولًا، شرح عربي عند التعثر ثم عودة', robot: 'نفس السياسة بالصوت فقط', core: true },
  { id: 'shadow', icon: 'spark', title: 'معلّم الظل الرقمي', en: 'Digital Shadow Teacher',
    online: 'أسئلة تشخيصية وإعادة شرح بطرق مختلفة', robot: 'نفس السلوك بتعبيرات وجه الروبوت', core: true },
  { id: 'hints', icon: 'ladder', title: 'الواجبات بسُلّم تلميحات', en: 'Attempt-first Hint Ladder',
    online: 'لا إجابة جاهزة قبل محاولة الطالب', robot: 'نفس القاعدة', core: true },
  { id: 'language', icon: 'chat', title: 'ممارسة اللغة الإنجليزية', en: 'Conversation Practice',
    online: 'محادثة موجهة وتصحيح لطيف', robot: 'محادثة صوتية على المكتب', core: true },
  { id: 'mastery', icon: 'chart', title: 'ملف الإتقان المتصل', en: 'Mastery Profile KG→12',
    online: 'يُحفظ بحساب الأسرة', robot: 'ينتقل للروبوت عند وصوله — نفس الملف', core: true },
  { id: 'schedule', icon: 'bell', title: 'الجدول والتنبيهات', en: 'Schedule & Reminders',
    online: 'تنبيهات داخل التطبيق', robot: 'تنبيه صوتي لطيف من الجهاز', core: true },
  { id: 'reading', icon: 'camera', title: 'قراءة الواجبات', en: 'Homework Reading',
    online: 'رفع صورة أو كاميرا الجهاز (بإذن)', robot: 'كاميرا مدمجة اختيارية بمؤشر استخدام', core: false },
  { id: 'print', icon: 'print', title: 'أوراق تدريب مطبوعة', en: 'Targeted Worksheets',
    online: 'طباعة من المتصفح', robot: 'ربط لاسلكي مع طابعة متوافقة', core: false },
  { id: 'reports', icon: 'users', title: 'تقارير الأهل والمعلم', en: 'Parent & Teacher Reports',
    online: 'لوحة ولي الأمر + عرض للمعلم بإذن', robot: 'نفس اللوحة + ملخص صوتي', core: true },
  { id: 'privacy', icon: 'shield', title: 'الخصوصية والكتم', en: 'Privacy by Design',
    online: 'زر كتم في الواجهة + أذونات المتصفح', robot: 'زر كتم فعلي يفصل الميكروفون', core: true }
];

const SUBJECTS = [
  { id: 'English', ar: 'اللغة الإنجليزية' },
  { id: 'Math', ar: 'الرياضيات' },
  { id: 'Science', ar: 'العلوم' }
];

/* ---------- أدوات فحص الإجابات ---------- */
const WORD_NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, twenty: 20, half: 0.5, quarter: 0.25 };

function normalize(s) {
  return String(s || '')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .toLowerCase()
    .replace(/\s+over\s+/g, '/')
    .replace(/\s*\/\s*/g, '/')
    .trim();
}

/* يحول أول رقم/كسر في النص إلى قيمة */
function numVal(s) {
  const t = normalize(s);
  if (/three quarters/.test(t)) return 0.75;
  if (/\bone half\b|\ba half\b|^half$/.test(t)) return 0.5;
  const m = t.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/);
  if (m) {
    if (m[0].includes('/')) { const [a, b] = m[0].split('/').map(Number); return b ? a / b : NaN; }
    return Number(m[0]);
  }
  for (const w of t.split(/[^a-z]+/)) if (w in WORD_NUM) return WORD_NUM[w];
  return NaN;
}
function fracParts(s) {
  const m = normalize(s).match(/(\d+)\/(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
const eqNum = target => ans => Math.abs(numVal(ans) - target) < 1e-6;
const hasAny = words => ans => { const t = normalize(ans); return words.some(w => t.includes(w)); };

/* ---------- الدروس (سيناريوهات المحرك التجريبي) ---------- */
const LESSONS = {
  fractions: {
    id: 'fractions', subject: 'Math', grade: 'Grade 5', title: 'Adding fractions with unlike denominators',
    titleAr: 'جمع الكسور ذات المقامات المختلفة',
    keywords: ['fraction', 'denominator', 'add fractions', 'كسور', 'كسر', 'مقام'],
    objectives: [
      { id: 'M5.NF.1', title: 'Find a common denominator', ar: 'إيجاد مقام مشترك' },
      { id: 'M5.NF.2', title: 'Add fractions with unlike denominators', ar: 'جمع كسور بمقامات مختلفة' }
    ],
    script: [
      { say: 'Great choice! Today\'s goal: adding fractions with different denominators.' },
      { ask: {
        obj: 'M5.NF.1', diagnostic: true,
        q: 'First, a quick check. What is a common denominator for one half and one third?',
        check: a => { const v = numVal(a); return v > 0 && v % 6 === 0; },
        hints: [
          'Think of a number that both 2 and 3 divide into evenly.',
          'Count by 2s: 2, 4, 6… and by 3s: 3, 6… Which number appears in both lists?',
          'Look at the number that is in both lists — the smallest one.'
        ],
        ar: 'المقام المشترك هو رقم يقبل القسمة على المقامين معًا. للعددين 2 و 3: نعدّ 2، 4، 6 و 3، 6 — فالرقم المشترك هو 6.',
        retry: { q: 'Now in English: what is a common denominator for one half and one fourth?', check: a => { const v = numVal(a); return v > 0 && v % 4 === 0; } }
      } },
      { explain: {
        obj: 'M5.NF.2',
        en: 'To add one half plus one third, rewrite both with denominator 6: three sixths plus two sixths equals five sixths. We add the tops, and keep the bottom the same.',
        book: 'If you want, look at the fraction bars on your textbook page — no screen needed.'
      } },
      { ask: {
        obj: 'M5.NF.2',
        q: 'Your turn: what is one fourth plus one half?',
        check: eqNum(0.75),
        misconception: a => { const p = fracParts(a); return p && p[0] === 2 && p[1] === 6 ? 'جمع البسط مع البسط والمقام مع المقام (خطأ مفاهيمي)' : null; },
        hints: [
          'What is the common denominator of 4 and 2?',
          'The common denominator is 4. How many fourths is one half?',
          'One half is two fourths. Now add: one fourth plus two fourths.'
        ],
        ar: 'لا نجمع المقامات! نوحّد المقام أولًا: النصف = 2 من 4، فنجمع 1 من 4 + 2 من 4، والمقام يبقى 4.',
        retry: { q: 'Back to English! What is one third plus one sixth?', check: eqNum(0.5) }
      } },
      { ask: {
        obj: 'M5.NF.2',
        q: 'Excellent. One more: what is two fifths plus one tenth?',
        check: eqNum(0.5),
        misconception: a => { const p = fracParts(a); return p && p[0] === 3 && p[1] === 15 ? 'جمع البسط مع البسط والمقام مع المقام (خطأ مفاهيمي)' : null; },
        hints: [
          'Which number can both 5 and 10 divide into?',
          'Use 10 as the denominator. How many tenths is two fifths?',
          'Two fifths is four tenths. Add one tenth.'
        ],
        ar: 'نحوّل الخُمسين إلى أعشار: 2 من 5 = 4 من 10، ثم نضيف 1 من 10.',
        retry: { q: 'Let\'s try in English again: what is one fifth plus three tenths?', check: eqNum(0.5) }
      } },
      { end: 'Today you practised common denominators and adding fractions. I updated your learning profile.' }
    ]
  },

  evaporation: {
    id: 'evaporation', subject: 'Science', grade: 'Grade 5', title: 'Evaporation and the water cycle',
    titleAr: 'التبخر ودوره في دورة الماء',
    keywords: ['evaporat', 'water cycle', 'vapor', 'vapour', 'تبخر', 'دورة الماء'],
    objectives: [
      { id: 'S5.WC.1', title: 'Explain evaporation', ar: 'شرح التبخر' },
      { id: 'S5.WC.2', title: 'Role of heat in evaporation', ar: 'دور الحرارة في التبخر' }
    ],
    script: [
      { say: 'Let\'s explore evaporation — it is part of the water cycle.' },
      { explain: {
        obj: 'S5.WC.1',
        en: 'Think about wet clothes on a sunny day. After a few hours they are dry. The water did not disappear — it turned into an invisible gas called water vapour and went into the air. That change is called evaporation.',
        book: 'Open your Science book to the water cycle picture and find the arrow going up from the sea.'
      } },
      { ask: {
        obj: 'S5.WC.1',
        q: 'Quick check: when clothes dry in the sun, where does the water go?',
        check: hasAny(['air', 'vapo', 'gas', 'sky', 'evapor', 'cloud', 'هواء', 'بخار']),
        hints: [
          'Can you see the water after the clothes dry? Where could it be hiding?',
          'It turns into a gas we cannot see. Where do gases go?',
          'It goes up into the …?'
        ],
        ar: 'الماء ما اختفى — تحوّل لبخار ماء (غاز ما بنشوفه) وطلع على الهواء. هاي العملية اسمها التبخر.',
        retry: { q: 'In English: water turns into water vapour and goes into the …?', check: hasAny(['air', 'sky', 'atmos']) }
      } },
      { ask: {
        obj: 'S5.WC.2',
        q: 'Does water evaporate faster on a hot day or a cold day?',
        check: a => hasAny(['hot', 'warm', 'sun', 'حار', 'حر'])(a) && !hasAny(['cold'])(a),
        hints: [
          'When do clothes dry faster — in summer or in winter?',
          'Heat gives water energy to change into gas.'
        ],
        ar: 'الحرارة بتعطي الماء طاقة عشان يتحول لغاز، فالتبخر بكون أسرع بالجو الحار.',
        retry: { q: 'So in English: heat makes evaporation faster or slower?', check: hasAny(['fast', 'quick']) }
      } },
      { ask: {
        obj: 'S5.WC.1',
        q: 'Last one: is water vapour a solid, a liquid, or a gas?',
        check: hasAny(['gas', 'غاز']),
        hints: ['We cannot see it and it spreads in the air.', 'Ice is a solid, water is a liquid, and vapour is a …'],
        ar: 'بخار الماء غاز: ما إله شكل ثابت وبنتشر بالهواء.',
        retry: { q: 'In English: ice is a solid, water is a liquid, vapour is a …?', check: hasAny(['gas']) }
      } },
      { end: 'You explained evaporation and how heat affects it. Great scientific thinking!' }
    ]
  },

  daynight: {
    id: 'daynight', subject: 'Science', grade: 'Grade 4', title: 'Why do we have day and night?',
    titleAr: 'لماذا يحدث الليل والنهار؟',
    keywords: ['day and night', 'night', 'earth spin', 'rotate', 'ليل', 'نهار'],
    objectives: [{ id: 'S4.ES.1', title: 'Earth rotation causes day and night', ar: 'دوران الأرض يسبب الليل والنهار' }],
    script: [
      { explain: {
        obj: 'S4.ES.1',
        en: 'The Earth spins like a top. It makes one full turn every 24 hours. The side facing the Sun has day, and the side facing away has night.',
        book: 'Try it with a lamp and a ball at home — the lamp is the Sun!'
      } },
      { ask: {
        obj: 'S4.ES.1', q: 'What does the Earth do every 24 hours?',
        check: hasAny(['spin', 'rotat', 'turn', 'دور', 'يلف']),
        hints: ['Think of a spinning top.', 'It makes one full …'],
        ar: 'الأرض بتلف حول نفسها (تدور) لفة كاملة كل 24 ساعة.',
        retry: { q: 'In English: the Earth s… around once a day?', check: hasAny(['spin', 'rotat', 'turn']) }
      } },
      { ask: {
        obj: 'S4.ES.1', q: 'When your side of the Earth faces the Sun, is it day or night?',
        check: a => hasAny(['day', 'نهار'])(a) && !hasAny(['night'])(a),
        hints: ['The Sun gives us light.', 'Light from the Sun means …'],
        ar: 'لما جهتنا تكون مقابل الشمس بيكون عنا نهار.',
        retry: { q: 'In English: facing the Sun means day or night?', check: hasAny(['day']) }
      } },
      { end: 'Now you know why we have day and night. Tell your family tonight!' }
    ]
  },

  hobby: {
    id: 'hobby', subject: 'English', grade: 'Grade 3–9', title: 'Conversation: My favourite hobby',
    titleAr: 'محادثة: هوايتي المفضلة',
    keywords: ['hobby', 'conversation', 'talk', 'speak', 'english', 'محادثة', 'هواية', 'انجليزي'],
    objectives: [
      { id: 'E.SP.1', title: 'Talk about likes using -ing', ar: 'التعبير عن الهوايات بصيغة ing' },
      { id: 'E.SP.2', title: 'Give reasons with "because"', ar: 'إعطاء سبب باستخدام because' }
    ],
    script: [
      { say: 'Let\'s have a short conversation. Speak in full sentences — there are no wrong answers.' },
      { chat: { obj: 'E.SP.1', q: 'What is your favourite hobby?', expect: 'like' } },
      { chat: { obj: 'E.SP.2', q: 'Nice! Why do you like it? Try to use the word "because".', expect: 'because' } },
      { chat: { obj: 'E.SP.1', q: 'How often do you do it? For example: every day, at the weekend, twice a week.', expect: 'freq' } },
      { end: 'Wonderful conversation! You practised talking about hobbies and giving reasons.' }
    ]
  },

  kg_count: {
    id: 'kg_count', subject: 'Math', grade: 'KG – Grade 2', title: 'Counting game',
    titleAr: 'لعبة العدّ',
    keywords: ['count', 'number', 'game', 'عد', 'ارقام', 'لعبة'],
    objectives: [
      { id: 'K.CC.1', title: 'Count objects to 10', ar: 'عدّ الأشياء حتى 10' },
      { id: 'K.CC.2', title: 'Number that comes next', ar: 'العدد التالي' }
    ],
    script: [
      { say: 'Let\'s play a counting game! Ready?' },
      { ask: { obj: 'K.CC.1', q: 'How many legs does a cat have?', check: eqNum(4),
        hints: ['Think of a cat walking. Count the legs: one, two…', 'It has two legs at the front and two at the back.'],
        ar: 'القطة إلها رجلين قدام ورجلين ورا — كم صاروا؟', retry: { q: 'In English: how many legs does a dog have?', check: eqNum(4) } } },
      { ask: { obj: 'K.CC.2', q: 'What number comes after seven?', check: eqNum(8),
        hints: ['Let\'s count together: five, six, seven…'],
        ar: 'بعد السبعة بيجي الثمانية.', retry: { q: 'What comes after five?', check: eqNum(6) } } },
      { ask: { obj: 'K.CC.1', q: 'If you have two apples and get one more, how many apples do you have?', check: eqNum(3),
        hints: ['Hold up two fingers. Now add one more finger.'],
        ar: 'عندك تفاحتين وأخذت وحدة كمان — عدّ أصابعك.', retry: { q: 'One apple and one more apple make…?', check: eqNum(2) } } },
      { end: 'Super counting! Let\'s take a little break and play again tomorrow.' }
    ]
  },

  ratios: {
    id: 'ratios', subject: 'Math', grade: 'Grade 7', title: 'Ratios and proportional reasoning',
    titleAr: 'النسب والتناسب',
    keywords: ['ratio', 'proportion', 'نسبة', 'تناسب'],
    objectives: [
      { id: 'M7.RP.1', title: 'Simplify ratios', ar: 'تبسيط النسب' },
      { id: 'M7.RP.2', title: 'Solve unit-rate problems', ar: 'حل مسائل معدل الوحدة' }
    ],
    script: [
      { explain: { obj: 'M7.RP.1', en: 'A ratio compares two quantities. We simplify it like a fraction: divide both parts by the same number. For example, 4 to 6 becomes 2 to 3.' } },
      { ask: { obj: 'M7.RP.1', q: 'Simplify the ratio 6 to 8.', check: a => /3\D+4/.test(normalize(a)) || eqNum(0.75)(a),
        hints: ['What is the biggest number that divides both 6 and 8?', 'Divide both by 2.'],
        ar: 'بنقسم الطرفين على نفس العدد (2): 6÷2 و 8÷2.', retry: { q: 'Simplify 10 to 15.', check: a => /2\D+3/.test(normalize(a)) } } },
      { ask: { obj: 'M7.RP.2', q: 'If 3 pens cost 6 dinars, how much do 5 pens cost?', check: eqNum(10),
        hints: ['First find the price of one pen.', 'One pen costs 2 dinars. Now multiply by 5.'],
        ar: 'نلاقي سعر القلم الواحد أولًا: 6 ÷ 3 = 2، وبعدين نضرب بعدد الأقلام.', retry: { q: 'If 2 books cost 8 dinars, how much do 3 books cost?', check: eqNum(12) } } },
      { end: 'You connected ratios with fractions and unit rates — that skill links to percentages next unit.' }
    ]
  },

  revision: {
    id: 'revision', subject: 'Math', grade: 'Grade 10–12', title: 'Exam revision sprint',
    titleAr: 'جلسة مراجعة للامتحان',
    keywords: ['exam', 'revision', 'review', 'test', 'امتحان', 'مراجعة'],
    objectives: [
      { id: 'A10.EQ.1', title: 'Solve linear equations', ar: 'حل المعادلات الخطية' },
      { id: 'P10.F.1', title: 'Apply F = m × a', ar: 'تطبيق قانون نيوتن الثاني' }
    ],
    script: [
      { say: 'Based on your mastery profile, I built a revision plan that starts with your highest-impact gaps. Timer on: answer as in the exam.' },
      { ask: { obj: 'A10.EQ.1', q: 'Solve for x: 2x plus 3 equals 11.', check: eqNum(4),
        hints: ['Subtract 3 from both sides first.', 'Now 2x equals 8. Divide both sides by 2.'],
        ar: 'بنعزل x: نطرح 3 من الطرفين، وبعدين نقسم على 2.', retry: { q: 'Solve: 3x minus 2 equals 10.', check: eqNum(4) } } },
      { ask: { obj: 'P10.F.1', q: 'A 2 kilogram object accelerates at 3 metres per second squared. What is the net force in newtons?', check: eqNum(6),
        hints: ['Use F equals m times a.', 'Multiply the mass by the acceleration.'],
        ar: 'القوة = الكتلة × التسارع: 2 × 3.', retry: { q: 'A 5 kg box accelerates at 2 metres per second squared. Force?', check: eqNum(10) } } },
      { end: 'Revision sprint done. Your readiness indicator is updated — remember, it is guidance, not a predicted grade.' }
    ]
  }
};

/* بنك أسئلة أوراق التدريب المطبوعة لكل هدف */
const WORKSHEET_BANK = {
  'M5.NF.1': ['Find a common denominator for 1/3 and 1/4.', 'Find a common denominator for 1/2 and 1/5.', 'List three common multiples of 4 and 6.'],
  'M5.NF.2': ['1/2 + 1/4 = ____', '1/3 + 1/6 = ____', '3/10 + 1/5 = ____', '2/3 + 1/9 = ____'],
  'S5.WC.1': ['Draw the water cycle and label "evaporation".', 'Where does water go when a puddle dries?', 'Is water vapour a solid, liquid or gas?'],
  'S5.WC.2': ['Will a puddle dry faster in July or January? Why?', 'Name two things that make evaporation faster.'],
  'S4.ES.1': ['How long does the Earth take to spin once?', 'Draw the Earth and the Sun. Colour the day side yellow.'],
  'E.SP.1': ['Complete: I like ______ (swim) at the weekend.', 'Write two sentences about your hobby.'],
  'E.SP.2': ['Finish the sentence: I like reading because ______.', 'Write one reason you enjoy your favourite sport.'],
  'K.CC.1': ['Count the stars: ★ ★ ★ ★ ★  = ____', 'Draw 4 apples.'],
  'K.CC.2': ['What comes after 3? ____', 'Fill in: 5, 6, ___, 8'],
  'M7.RP.1': ['Simplify 8:12', 'Simplify 15:25', 'Write the ratio of 6 boys to 9 girls in simplest form.'],
  'M7.RP.2': ['4 notebooks cost 12 JD. Find the cost of 7.', 'A car travels 120 km in 2 hours. Speed per hour?'],
  'A10.EQ.1': ['Solve 5x − 7 = 18', 'Solve 3(x + 2) = 21'],
  'P10.F.1': ['m = 4 kg, a = 2.5 m/s². Find F.', 'F = 30 N, m = 6 kg. Find a.']
};

const ROADMAP = [
  { n: 0, t: 'المتطلبات والمراجعة', goal: 'تثبيت المتطلبات التربوية والتقنية والقانونية', out: 'مواصفات المنتج وخريطة الأهداف ومراجعة قانونية', gate: 'مراجعة تربوية وتقنية وقانونية', track: 'both' },
  { n: 1, t: 'إثبات الفكرة — أونلاين', goal: 'تفاعل صوتي بالإنجليزية في وحدة Math أو Science لطلاب Grade 3–6', out: 'المعلم الرقمي الأونلاين (هذا النموذج)', gate: 'اختبار دقة الصوت وتتبع الهدف', track: 'online' },
  { n: 2, t: 'المحرك التعليمي وملف الطالب', goal: 'الشرح المتدرج والأسئلة التشخيصية وسجل الإتقان', out: 'محرك تعليمي وملف طالب وتقرير للأهل', gate: 'حقوق استخدام المحتوى وإثبات الجودة', track: 'online' },
  { n: 3, t: 'تجربة التفاعل الصوتي', goal: 'اختبار الحوار مع أطفال بموافقة الأهل', out: 'نتائج دقة الكلام وسلاسة الحوار', gate: 'سلامة وتحسين موثق', track: 'online' },
  { n: 4, t: 'اختبار التقييم', goal: 'قياس دقة تقييم الإجابات ورصد الأخطاء', out: 'مقارنة مع تقييم المعلمين', gate: 'اتساق مقبول مع تقييم المعلم', track: 'online' },
  { n: 5, t: 'الطباعة وقراءة الأوراق + النموذج المادي', goal: 'توليد أوراق عمل وقراءتها، وبناء الروبوت حول نفس المحرك', out: 'نموذج روبوت أولي + طباعة وقراءة اختيارية', gate: 'اختبار أجهزة وأمان', track: 'robot' },
  { n: 6, t: 'تجربة محدودة', goal: 'دراسة مع طلاب بموافقة أولياء الأمور', out: 'تقرير نتائج السلامة والأثر', gate: 'نتائج موثقة وإقرار أخلاقي', track: 'robot' },
  { n: 7, t: 'التوسع التدريجي', goal: 'مواد وصفوف أخرى ثم المناهج العربية والمراحل الأعلى', out: 'نسخ موسعة من المحتوى والملف', gate: 'نتائج المرحلة السابقة', track: 'both' }
];
