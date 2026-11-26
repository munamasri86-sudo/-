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

/* ---------- أدوات فحص الإجابات (إنجليزي + عربي) ---------- */
const WORD_NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, twenty: 20, half: 0.5, quarter: 0.25,
  'صفر': 0, 'واحد': 1, 'وحده': 1, 'اثنين': 2, 'اتنين': 2, 'ثنتين': 2, 'تنتين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'تلات': 3, 'تلاته': 3,
  'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثمانيه': 8, 'ثمنيه': 8, 'تمنيه': 8, 'تمان': 8,
  'تسع': 9, 'تسعه': 9, 'عشر': 10, 'عشره': 10, 'اطنعش': 12, 'اثنعش': 12, 'نص': 0.5, 'نصف': 0.5, 'ربع': 0.25 };

function normalize(s) {
  return String(s || '')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[ً-ْ]/g, '')          // تشكيل
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/(\d)\s*(?:علي|على|من|over)\s*(\d)/g, '$1/$2')
    .replace(/\s+over\s+/g, '/')
    .replace(/\s*\/\s*/g, '/')
    .trim();
}

/* يحول أول رقم/كسر في النص إلى قيمة */
function numVal(s) {
  const t = normalize(s);
  if (/three quarters|(ثلاث|تلات|تلت) ارباع/.test(t)) return 0.75;
  if (/\bone half\b|\ba half\b|^half$/.test(t)) return 0.5;
  const m = t.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/);
  if (m) {
    if (m[0].includes('/')) { const [a, b] = m[0].split('/').map(Number); return b ? a / b : NaN; }
    return Number(m[0]);
  }
  for (const w of t.split(/[^a-zء-ي]+/)) {
    const k = w.replace(/^(ال|و|ب)/, '');
    if (w in WORD_NUM) return WORD_NUM[w];
    if (k in WORD_NUM) return WORD_NUM[k];
  }
  return NaN;
}
function fracParts(s) {
  const m = normalize(s).match(/(\d+)\/(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}
const eqNum = target => ans => Math.abs(numVal(ans) - target) < 1e-6;
const hasAny = words => ans => { const t = normalize(ans); return words.some(w => t.includes(normalize(w))); };

/* ---------- الدروس ----------
   كل نص فيه نسختين: en (إنجليزي بسيط) و ar (عامية أردنية قريبة للطالب).
   {i} = ي للمؤنث، {a} = ة للمؤنث (صيغة المخاطبة)
   ask.ar = شرح عربي مختصر يُستخدم عند التعثر */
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
      { say: { en: 'Great choice! Today we will learn to add fractions with different bottom numbers.', ar: 'حلو! اليوم رح نتعلم نجمع كسور مقاماتها مختلفة. ولا يهمك، خطوة خطوة.' } },
      { ask: {
        obj: 'M5.NF.1', diagnostic: true,
        q: { en: 'Quick question first: what number can be divided by 2 and by 3?', ar: 'سؤال سريع قبل ما نبلش: شو الرقم اللي بينقسم على 2 وعلى 3 مع بعض؟' },
        check: a => { const v = numVal(a); return v > 0 && v % 6 === 0; },
        hints: [
          { en: 'Count by 2s: 2, 4, 6. Now count by 3s: 3, 6. Is there a number in both?', ar: 'عِدّ{i} بالـ 2: اثنين، أربعة، ستة. وهلأ عِدّ{i} بالـ 3: ثلاثة، ستة. في رقم موجود بالعدّتين؟' },
          { en: 'Look for the number that shows up in both lists.', ar: 'دوّر{i} على الرقم اللي طلع بالعدّتين مع بعض.' }
        ],
        ar: 'يعني بدنا رقم بينقسم على 2 وعلى 3 بدون باقي. لو عدّينا بالاثنين وبالثلاثة، أول رقم بيلتقوا فيه هو 6.',
        retry: { q: { en: 'Now try this one: what number can be divided by 2 and by 4?', ar: 'هلأ جرّب{i} هاي: شو الرقم اللي بينقسم على 2 وعلى 4؟' }, check: a => { const v = numVal(a); return v > 0 && v % 4 === 0; } }
      } },
      { explain: {
        obj: 'M5.NF.2',
        en: 'To add one half and one third, we make the bottom numbers the same. One half is three sixths. One third is two sixths. Three sixths plus two sixths is five sixths. We add the top numbers. The bottom number stays the same.',
        ar: 'عشان نجمع نص وتلت، لازم نخلّي المقامات، يعني الأرقام اللي تحت، زي بعض. النص بصير 3 من 6، والتلت بصير 2 من 6. هلأ بنجمع اللي فوق: 3 زائد 2 بساوي 5، واللي تحت بضل 6. يعني الجواب 5 من 6. سهلة صح؟',
        book: { en: 'You can look at the fraction bars in your book. No screen needed.', ar: 'إذا بدك، افتح{i} الكتاب على صفحة أشرطة الكسور وشوف{i}ها بعينك، مش لازم شاشة.' }
      } },
      { ask: {
        obj: 'M5.NF.2',
        q: { en: 'Your turn! What is one fourth plus one half?', ar: 'هلأ دورك! قديش ربع زائد نص؟' },
        check: eqNum(0.75),
        misconception: a => { const p = fracParts(a); return p && p[0] === 2 && p[1] === 6 ? 'جمع البسط مع البسط والمقام مع المقام (خطأ مفاهيمي)' : null; },
        hints: [
          { en: 'What number can be divided by 4 and by 2?', ar: 'شو الرقم اللي بينقسم على 4 وعلى 2؟' },
          { en: 'One half is the same as two fourths.', ar: 'النص هو نفسه 2 من 4.' },
          { en: 'So: one fourth plus two fourths. How many fourths?', ar: 'يعني صار عنا: 1 من 4 زائد 2 من 4. قديش من 4 صاروا؟' }
        ],
        ar: 'انتبه{i}، ما بنجمع اللي تحت مع بعض! أول إشي بنوحّد المقام: النص بصير 2 من 4. بعدين بنجمع اللي فوق بس، واللي تحت بضل 4.',
        retry: { q: { en: 'Back to English! What is one third plus one sixth?', ar: 'يلا جرّب{i} هاي: قديش تلت زائد سدس؟' }, check: eqNum(0.5) }
      } },
      { ask: {
        obj: 'M5.NF.2',
        q: { en: 'Great! One more: what is two fifths plus one tenth?', ar: 'برافو! كمان وحدة: قديش 2 من 5 زائد 1 من 10؟' },
        check: eqNum(0.5),
        misconception: a => { const p = fracParts(a); return p && p[0] === 3 && p[1] === 15 ? 'جمع البسط مع البسط والمقام مع المقام (خطأ مفاهيمي)' : null; },
        hints: [
          { en: 'What number can be divided by 5 and by 10?', ar: 'شو الرقم اللي بينقسم على 5 وعلى 10؟' },
          { en: 'Use 10. Two fifths is four tenths.', ar: 'خلّينا نستعمل 10. الـ 2 من 5 بصيروا 4 من 10.' },
          { en: 'Four tenths plus one tenth. How many tenths?', ar: 'هلأ: 4 من 10 زائد 1 من 10. قديش صاروا؟' }
        ],
        ar: 'بنحوّل الـ 2 من 5 لأعشار: بنضرب اللي فوق واللي تحت باثنين، فبصيروا 4 من 10. بعدين بنزيد 1 من 10.',
        retry: { q: { en: 'Try this: what is one fifth plus three tenths?', ar: 'جرّب{i} هاي: قديش 1 من 5 زائد 3 من 10؟' }, check: eqNum(0.5) }
      } },
      { end: { en: 'Well done! Today you learned how to add fractions. I saved your progress.', ar: 'يعطيك العافية! اليوم تعلّمت{i} كيف نجمع الكسور، وأنا سجّلت تقدمك بالملف.' } }
    ]
  },

  evaporation: {
    id: 'evaporation', subject: 'Science', grade: 'Grade 5', title: 'Evaporation and the water cycle',
    titleAr: 'التبخر ودوره في دورة الماء',
    keywords: ['evaporat', 'water cycle', 'vapor', 'vapour', 'تبخر', 'دورة الماء', 'بخار'],
    objectives: [
      { id: 'S5.WC.1', title: 'Explain evaporation', ar: 'شرح التبخر' },
      { id: 'S5.WC.2', title: 'Role of heat in evaporation', ar: 'دور الحرارة في التبخر' }
    ],
    script: [
      { say: { en: 'Let\'s learn about evaporation. It is part of the water cycle.', ar: 'يلا نحكي عن التبخر. هو جزء من دورة الماء.' } },
      { explain: {
        obj: 'S5.WC.1',
        en: 'Think of wet clothes in the sun. After a few hours, they are dry. Where did the water go? It turned into a gas we can\'t see. We call it water vapour. It went up into the air. This is called evaporation.',
        ar: 'تخيّل{i} الغسيل المبلول على الحبل بالشمس. بعد كم ساعة بنشف، صح؟ طيب وين راحت المي؟ المي ما اختفت، تحوّلت لغاز ما بنشوفه اسمه بخار الماء، وطلعت على الهوا. هاد اسمه التبخر.',
        book: { en: 'Open your science book to the water cycle picture. Find the arrow going up from the sea.', ar: 'افتح{i} كتاب العلوم على صورة دورة الماء، ودوّر{i} على السهم اللي طالع من البحر لفوق.' }
      } },
      { ask: {
        obj: 'S5.WC.1',
        q: { en: 'When clothes dry in the sun, where does the water go?', ar: 'لما الغسيل ينشف بالشمس، وين بتروح المي؟' },
        check: hasAny(['air', 'vapo', 'gas', 'sky', 'evapor', 'cloud', 'هوا', 'بخار', 'غاز', 'جو', 'سما', 'غيوم', 'فوق']),
        hints: [
          { en: 'After the clothes dry, can you see the water?', ar: 'لما الغسيل ينشف، بتشوف{i} المي؟' },
          { en: 'It turns into a gas. Where do gases go?', ar: 'المي تحوّلت لغاز. والغاز وين بروح؟' },
          { en: 'It goes up into the a…?', ar: 'بتطلع على الـ هـ…؟' }
        ],
        ar: 'المي ما اختفت، صارت بخار، يعني غاز ما بنشوفه، وطلعت على الهوا. هاي العملية اسمها التبخر.',
        retry: { q: { en: 'Water turns into vapour and goes into the …?', ar: 'المي بتصير بخار وبتطلع على …؟' }, check: hasAny(['air', 'sky', 'atmos', 'هوا', 'جو', 'سما']) }
      } },
      { ask: {
        obj: 'S5.WC.2',
        q: { en: 'Does water dry faster on a hot day or a cold day?', ar: 'المي بتنشف أسرع بيوم شوب ولا بيوم برد؟' },
        check: a => hasAny(['hot', 'warm', 'sun', 'حار', 'حر', 'شوب', 'صيف', 'شمس', 'دافي'])(a) && !hasAny(['cold', 'برد', 'بارد', 'شتا'])(a),
        hints: [
          { en: 'When do clothes dry faster, in summer or in winter?', ar: 'الغسيل بنشف أسرع بالصيف ولا بالشتا؟' },
          { en: 'Heat gives water energy to fly up.', ar: 'الحرارة بتعطي المي طاقة عشان تطير لفوق.' }
        ],
        ar: 'الحرارة بتعطي المي طاقة تتحوّل لبخار، عشان هيك بالشوب المي بتنشف أسرع.',
        retry: { q: { en: 'So, does heat make water dry faster or slower?', ar: 'يعني الحرارة بتخلّي المي تنشف أسرع ولا أبطأ؟' }, check: hasAny(['fast', 'quick', 'اسرع', 'بسرعه']) }
      } },
      { ask: {
        obj: 'S5.WC.1',
        q: { en: 'Last question: is water vapour a solid, a liquid, or a gas?', ar: 'آخر سؤال: بخار الماء صلب، سائل، ولا غاز؟' },
        check: hasAny(['gas', 'غاز']),
        hints: [
          { en: 'We can\'t see it, and it moves in the air.', ar: 'ما بنشوفه، وبتحرك بالهوا.' },
          { en: 'Ice is solid. Water is liquid. Vapour is…?', ar: 'التلج صلب، والمي سائل، والبخار…؟' }
        ],
        ar: 'بخار الماء غاز: ما إله شكل ثابت وبنتشر بالهوا.',
        retry: { q: { en: 'Ice is a solid, water is a liquid, and vapour is a …?', ar: 'التلج صلب، والمي سائل، والبخار …؟' }, check: hasAny(['gas', 'غاز']) }
      } },
      { end: { en: 'Great job! Now you know what evaporation is, and how heat makes it faster.', ar: 'عاش! هلأ صرت{i} تعرف{i} شو التبخر، وكيف الحرارة بتسرّعه.' } }
    ]
  },

  daynight: {
    id: 'daynight', subject: 'Science', grade: 'Grade 4', title: 'Why do we have day and night?',
    titleAr: 'ليش في ليل ونهار؟',
    keywords: ['day and night', 'night', 'earth spin', 'rotate', 'ليل', 'نهار'],
    objectives: [{ id: 'S4.ES.1', title: 'Earth rotation causes day and night', ar: 'دوران الأرض يسبب الليل والنهار' }],
    script: [
      { explain: {
        obj: 'S4.ES.1',
        en: 'The Earth spins like a top. It turns all the way around once every day, in 24 hours. The side facing the Sun has day. The other side has night.',
        ar: 'الأرض بتلف حول حالها زي الدوّامة. بتكمّل لفة كاملة كل يوم، يعني كل 24 ساعة. الجهة اللي مقابل الشمس بكون عندها نهار، والجهة الثانية بكون عندها ليل.',
        book: { en: 'Try it at home with a lamp and a ball. The lamp is the Sun!', ar: 'جرّب{i} بالبيت: جيب{i} لمبة وطابة، واللمبة هي الشمس!' }
      } },
      { ask: {
        obj: 'S4.ES.1',
        q: { en: 'What does the Earth do every day?', ar: 'شو بتعمل الأرض كل يوم؟' },
        check: hasAny(['spin', 'rotat', 'turn', 'تلف', 'بتلف', 'تدور', 'بتدور', 'لف', 'دور', 'دوران']),
        hints: [
          { en: 'Think of a spinning top.', ar: 'تذكّر{i} الدوّامة كيف بتعمل.' },
          { en: 'It turns all the way…?', ar: 'بتلف حول …؟' }
        ],
        ar: 'الأرض بتلف حول حالها، يعني بتدور، لفة كاملة كل 24 ساعة.',
        retry: { q: { en: 'The Earth s… around once a day. What is the word?', ar: 'الأرض بتـ… حول حالها مرة كل يوم. شو الكلمة؟' }, check: hasAny(['spin', 'rotat', 'turn', 'تلف', 'لف', 'تدور', 'دور']) }
      } },
      { ask: {
        obj: 'S4.ES.1',
        q: { en: 'When your side of the Earth faces the Sun, is it day or night?', ar: 'لما جهتنا من الأرض تكون مقابل الشمس، بكون نهار ولا ليل؟' },
        check: a => hasAny(['day', 'نهار', 'صبح'])(a) && !hasAny(['night', 'ليل'])(a),
        hints: [
          { en: 'The Sun gives us light.', ar: 'الشمس بتعطينا ضو.' },
          { en: 'Light from the Sun means…?', ar: 'إذا في ضو شمس، يعني…؟' }
        ],
        ar: 'لما جهتنا تكون مقابل الشمس بيكون عنا نهار.',
        retry: { q: { en: 'Facing the Sun means day or night?', ar: 'مقابل الشمس يعني نهار ولا ليل؟' }, check: a => hasAny(['day', 'نهار'])(a) && !hasAny(['night', 'ليل'])(a) }
      } },
      { end: { en: 'Now you know why we have day and night. Tell your family tonight!', ar: 'هلأ بتعرف{i} ليش في ليل ونهار. احكي لأهلك الليلة!' } }
    ]
  },

  hobby: {
    id: 'hobby', subject: 'English', grade: 'Grade 3–9', title: 'Conversation: My favourite hobby',
    titleAr: 'محادثة: هوايتي المفضلة',
    keywords: ['hobby', 'conversation', 'talk', 'speak', 'english', 'محادثة', 'هوايه', 'انجليزي'],
    objectives: [
      { id: 'E.SP.1', title: 'Talk about likes using -ing', ar: 'التعبير عن الهوايات بصيغة ing' },
      { id: 'E.SP.2', title: 'Give reasons with "because"', ar: 'إعطاء سبب باستخدام because' }
    ],
    script: [
      { say: { en: 'Let\'s talk a little in English. Use full sentences. There are no wrong answers!', ar: 'يلا نحكي شوي إنجليزي! الأسئلة رح تكون بالإنجليزي، وإنت{i} جاوب{i} بجملة كاملة. ما في جواب غلط.' } },
      { chat: { obj: 'E.SP.1', q: { en: 'What is your favourite hobby?', ar: 'What is your favourite hobby? يعني شو هوايتك المفضلة؟' }, expect: 'like' } },
      { chat: { obj: 'E.SP.2', q: { en: 'Nice! Why do you like it? Try to use the word "because".', ar: 'Why do you like it? يعني ليش بتحبها؟ حاول{i} تستعمل{i} كلمة because.' }, expect: 'because' } },
      { chat: { obj: 'E.SP.1', q: { en: 'How often do you do it? For example: every day, or at the weekend.', ar: 'How often do you do it? يعني قديش بتعملها؟ مثلًا: every day أو at the weekend.' }, expect: 'freq' } },
      { end: { en: 'Wonderful talk! You talked about your hobby and gave a reason.', ar: 'محادثة بتجنن! حكيت{i} عن هوايتك وأعطيت{i} سبب بالإنجليزي.' } }
    ]
  },

  kg_count: {
    id: 'kg_count', subject: 'Math', grade: 'KG – Grade 2', title: 'Counting game',
    titleAr: 'لعبة العدّ',
    keywords: ['count', 'number', 'game', 'عد', 'ارقام', 'لعبه'],
    objectives: [
      { id: 'K.CC.1', title: 'Count objects to 10', ar: 'عدّ الأشياء حتى 10' },
      { id: 'K.CC.2', title: 'Number that comes next', ar: 'العدد التالي' }
    ],
    script: [
      { say: { en: 'Let\'s play a counting game! Ready?', ar: 'يلا نلعب لعبة العدّ! جاهز{a}؟' } },
      { ask: { obj: 'K.CC.1', q: { en: 'How many legs does a cat have?', ar: 'القطة قديش إلها إجر؟' }, check: eqNum(4),
        hints: [{ en: 'Count the legs: one, two…', ar: 'عِدّ{i} الإجرين: وحدة، ثنتين…' }, { en: 'Two in front and two at the back.', ar: 'ثنتين قدّام وثنتين ورا.' }],
        ar: 'القطة إلها إجرين قدّام وإجرين ورا. قديش صاروا مع بعض؟',
        retry: { q: { en: 'How many legs does a dog have?', ar: 'والكلب قديش إله إجر؟' }, check: eqNum(4) } } },
      { ask: { obj: 'K.CC.2', q: { en: 'What number comes after seven?', ar: 'شو الرقم اللي بيجي بعد السبعة؟' }, check: eqNum(8),
        hints: [{ en: 'Let\'s count: five, six, seven…', ar: 'يلا نعدّ مع بعض: خمسة، ستة، سبعة…' }],
        ar: 'بعد السبعة بيجي الثمانية.',
        retry: { q: { en: 'What comes after five?', ar: 'شو بيجي بعد الخمسة؟' }, check: eqNum(6) } } },
      { ask: { obj: 'K.CC.1', q: { en: 'You have two apples. You get one more. How many apples now?', ar: 'معك تفاحتين، وأخذت{i} كمان وحدة. قديش صار معك؟' }, check: eqNum(3),
        hints: [{ en: 'Show two fingers. Now add one more.', ar: 'طلّع{i} إصبعين، وزيد{i} إصبع كمان.' }],
        ar: 'عندك تفاحتين وزدنا وحدة. عدّ{i} أصابعك: وحدة، ثنتين، ثلاثة.',
        retry: { q: { en: 'One apple and one more apple. How many?', ar: 'تفاحة وكمان تفاحة، قديش صاروا؟' }, check: eqNum(2) } } },
      { end: { en: 'Super counting! Let\'s take a break and play again tomorrow.', ar: 'شاطر{a} كثير بالعدّ! يلا نرتاح شوي ونرجع نلعب بكرا.' } }
    ]
  },

  ratios: {
    id: 'ratios', subject: 'Math', grade: 'Grade 7', title: 'Ratios and proportional reasoning',
    titleAr: 'النسب والتناسب',
    keywords: ['ratio', 'proportion', 'نسبه', 'تناسب'],
    objectives: [
      { id: 'M7.RP.1', title: 'Simplify ratios', ar: 'تبسيط النسب' },
      { id: 'M7.RP.2', title: 'Solve unit-rate problems', ar: 'حل مسائل معدل الوحدة' }
    ],
    script: [
      { explain: { obj: 'M7.RP.1',
        en: 'A ratio compares two things. We can make it simpler, like a fraction. Divide both numbers by the same number. For example, 4 to 6 becomes 2 to 3.',
        ar: 'النسبة بتقارن بين شغلتين. وبنقدر نبسّطها زي الكسر: بنقسم الرقمين على نفس الرقم. مثلًا 4 إلى 6 بتصير 2 إلى 3.' } },
      { ask: { obj: 'M7.RP.1', q: { en: 'Make the ratio 6 to 8 simpler.', ar: 'بسّط{i} النسبة 6 إلى 8.' }, check: a => /3\D+4/.test(normalize(a)) || eqNum(0.75)(a),
        hints: [{ en: 'Which number divides both 6 and 8?', ar: 'شو الرقم اللي بيقسم 6 و 8 مع بعض؟' }, { en: 'Divide both by 2.', ar: 'اقسم{i} الاثنين على 2.' }],
        ar: 'بنقسم الطرفين على نفس الرقم، اللي هو 2: ستة على اثنين، وثمانية على اثنين.',
        retry: { q: { en: 'Make 10 to 15 simpler.', ar: 'بسّط{i} 10 إلى 15.' }, check: a => /2\D+3/.test(normalize(a)) } } },
      { ask: { obj: 'M7.RP.2', q: { en: '3 pens cost 6 dinars. How much do 5 pens cost?', ar: '3 أقلام حقهم 6 دنانير. قديش حق 5 أقلام؟' }, check: eqNum(10),
        hints: [{ en: 'First, find the price of one pen.', ar: 'أول إشي: قديش حق القلم الواحد؟' }, { en: 'One pen is 2 dinars. Now multiply by 5.', ar: 'القلم بدينارين. هلأ اضرب{i} بـ 5.' }],
        ar: 'بنلاقي حق القلم الواحد أول: ستة تقسيم ثلاثة بساوي دينارين، وبعدين بنضرب بعدد الأقلام.',
        retry: { q: { en: '2 books cost 8 dinars. How much do 3 books cost?', ar: 'كتابين حقهم 8 دنانير. قديش حق 3 كتب؟' }, check: eqNum(12) } } },
      { end: { en: 'Great! You used ratios like fractions. Next time: percentages.', ar: 'عاش! استعملت{i} النسب زي الكسور. الدرس الجاي: النسب المئوية.' } }
    ]
  },

  revision: {
    id: 'revision', subject: 'Math', grade: 'Grade 10–12', title: 'Exam revision sprint',
    titleAr: 'جلسة مراجعة للامتحان',
    keywords: ['exam', 'revision', 'review', 'test', 'امتحان', 'مراجعه'],
    objectives: [
      { id: 'A10.EQ.1', title: 'Solve linear equations', ar: 'حل المعادلات الخطية' },
      { id: 'P10.F.1', title: 'Apply F = m × a', ar: 'تطبيق قانون نيوتن الثاني' }
    ],
    script: [
      { say: { en: 'I looked at your progress and made a revision plan. We start with what you need most. Answer like in the exam.', ar: 'شفت ملفك وعملتلك خطة مراجعة. رح نبلش بالمواضيع اللي بتحتاجها أكثر. جاوب{i} كأنك بالامتحان.' } },
      { ask: { obj: 'A10.EQ.1', q: { en: 'Solve for x: 2x plus 3 equals 11.', ar: 'حُل{i} المعادلة: 2x زائد 3 بساوي 11. قديش x؟' }, check: eqNum(4),
        hints: [{ en: 'First, take away 3 from both sides.', ar: 'أول إشي اطرح{i} 3 من الطرفين.' }, { en: 'Now 2x equals 8. Divide by 2.', ar: 'صار 2x بساوي 8. هلأ اقسم{i} على 2.' }],
        ar: 'بدنا نخلّي x لحالها: بنطرح 3 من الطرفين، وبعدين بنقسم على 2.',
        retry: { q: { en: 'Solve: 3x minus 2 equals 10.', ar: 'حُل{i}: 3x ناقص 2 بساوي 10.' }, check: eqNum(4) } } },
      { ask: { obj: 'P10.F.1', q: { en: 'A 2 kilogram box speeds up at 3 metres per second squared. What is the force in newtons?', ar: 'صندوق كتلته 2 كيلو، وتسارعه 3 متر لكل ثانية تربيع. قديش القوة بالنيوتن؟' }, check: eqNum(6),
        hints: [{ en: 'Use F equals m times a.', ar: 'استعمل{i} القانون: القوة بتساوي الكتلة ضرب التسارع.' }, { en: 'Multiply the mass by the acceleration.', ar: 'اضرب{i} الكتلة بالتسارع.' }],
        ar: 'القوة بتساوي الكتلة ضرب التسارع، يعني 2 ضرب 3.',
        retry: { q: { en: 'A 5 kilogram box speeds up at 2 metres per second squared. What is the force?', ar: 'صندوق 5 كيلو وتسارعه 2. قديش القوة؟' }, check: eqNum(10) } } },
      { end: { en: 'Revision done! I updated your readiness. Remember, it is only a guide, not your exam mark.', ar: 'خلصنا المراجعة! حدّثت مؤشر جاهزيتك. بس تذكّر{i}، هو مؤشر إرشادي مش علامتك بالامتحان.' } }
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
