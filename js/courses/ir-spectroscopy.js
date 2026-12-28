/* Dorq Chemistry (دورق الكيمياء) — Interactive IR / FTIR Spectroscopy Course
 * Standalone vanilla JS (zero external dependencies)
 * Mounts inside: <div id="dq-ir"></div>
 * Note: Spectra are educational reference curves generated from standard IR diagnostic peaks.
 */
(function () {
  'use strict';
  const ROOT = document.getElementById('dq-ir');
  if (!ROOT) return;

  const NS = 'http://www.w3.org/2000/svg';
  const PK = 'dq:ir:pass:';
  const PASS = 0.8;

  const STAGES = [
    'أساسيات الطيف',
    'القمم التشخيصية',
    'مختبر المقارنة',
    'المجاهيل والاختبار'
  ];

  // Diagnostic reference IR spectra (educational models from standard textbook bands)
  // peak: { wn: wavenumber cm^-1, d: depth (0..0.92), w: half-width cm^-1, lbl: short bond, desc: full note, int: intensity, shape: shape }
  const SPECTRA = {
    hexane: {
      name: 'هكسان (n-Hexane)',
      formula: 'C₆H₁₄',
      family: 'ألكان مشبع',
      summary: 'يُظهر امتصاصات C–H الأليفاتية (sp³) دون 3000 cm⁻¹ فقط، ويخلو تماماً من قمم O–H أو C=O أو C=C.',
      peaks: [
        { wn: 2955, d: 0.68, w: 28, lbl: 'C–H (CH₃)', int: 'قوية', shape: 'متعددة', desc: 'تمدّد غير متماثل لروابط C–H في مجموعات الميثيل (sp³).' },
        { wn: 2925, d: 0.78, w: 26, lbl: 'C–H (CH₂)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لروابط C–H في مجموعات الميثيلين (sp³).' },
        { wn: 2860, d: 0.60, w: 28, lbl: 'C–H (sym)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H الأليفاتية (تحت 3000 cm⁻¹).' },
        { wn: 1465, d: 0.42, w: 18, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء (مقصّ) لروابط C–H في منطقة البصمة.' },
        { wn: 1380, d: 0.28, w: 15, lbl: 'CH₃ bend', int: 'متوسطة–ضعيفة', shape: 'حادة', desc: 'انحناء متماثل لمجموعة الميثيل CH₃.' },
        { wn: 725,  d: 0.24, w: 16, lbl: '(CH₂)n rock', int: 'ضعيفة', shape: 'حادة', desc: 'اهتزاز أرجحة لسلسلة ميثيلين طويلة.' }
      ]
    },
    hexene: {
      name: '1-هكسين (1-Hexene)',
      formula: 'C₆H₁₂',
      family: 'ألكين طرفي',
      summary: 'يشبه الألكان، لكنه يضيف علامتين تشخيصيتين للألكين: قمة C–H (sp²) فوق 3000 cm⁻¹ وقمة C=C قرب 1640 cm⁻¹.',
      peaks: [
        { wn: 3080, d: 0.34, w: 22, lbl: '=C–H (sp²)', int: 'متوسطة–ضعيفة', shape: 'حادة', desc: 'تمدّد C–H على كربون مزدوج الرابطة (فوق 3000 cm⁻¹).' },
        { wn: 2960, d: 0.62, w: 28, lbl: 'C–H (sp³)', int: 'قوية', shape: 'متعددة', desc: 'تمدّد C–H للأجزاء المشبعة من السلسلة.' },
        { wn: 2928, d: 0.72, w: 26, lbl: 'C–H (sp³)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لمجموعات CH₂.' },
        { wn: 2860, d: 0.50, w: 24, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H الأليفاتية.' },
        { wn: 1642, d: 0.40, w: 16, lbl: 'C=C', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد الرابطة المزدوجة C=C (أضعف وأدنى تردداً من C=O).' },
        { wn: 1465, d: 0.34, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 990,  d: 0.45, w: 18, lbl: '=CH bend', int: 'متوسطة–قوية', shape: 'حادة', desc: 'انحناء خارج المستوى للألكين الطرفي.' },
        { wn: 910,  d: 0.62, w: 18, lbl: '=CH₂ bend', int: 'قوية', shape: 'حادة', desc: 'بصمة مميزة للرابطة المزدوجة الطرفية CH=CH₂.' }
      ]
    },
    ethanol: {
      name: 'إيثانول (Ethanol)',
      formula: 'C₂H₅OH',
      family: 'كحول',
      summary: 'أوضح علامة هي حزمة O–H العريضة والقوية بين 3200–3550 cm⁻¹ (بسبب الروابط الهيدروجينية)، ترافقها قمة C–O قرب 1050 cm⁻¹.',
      peaks: [
        { wn: 3340, d: 0.76, w: 165, lbl: 'O–H (كحول)', int: 'قوية', shape: 'عريضة ملساء', desc: 'تمدّد O–H مرتبطة هيدروجينياً؛ لا تتداخل عادةً بشكل حاد مع كامل منطقة C–H.' },
        { wn: 2975, d: 0.58, w: 28, lbl: 'C–H (sp³)', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية في مجموعة الإيثيل.' },
        { wn: 2890, d: 0.40, w: 28, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H.' },
        { wn: 1380, d: 0.32, w: 22, lbl: 'C–H bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H وO–H في المستوى.' },
        { wn: 1090, d: 0.42, w: 24, lbl: 'C–O', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–O ثانوي/مساعد.' },
        { wn: 1050, d: 0.74, w: 26, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد الرابطة C–O في الكحول الأولي.' },
        { wn: 880,  d: 0.36, w: 22, lbl: 'C–C', int: 'متوسطة', shape: 'حادة', desc: 'اهتزاز هيكلي في منطقة البصمة.' }
      ]
    },
    acetone: {
      name: 'أسيتون (Acetone)',
      formula: 'CH₃COCH₃',
      family: 'كيتون',
      summary: 'يتميّز بقمة كربونيل C=O قوية وحادة جداً عند ~1715 cm⁻¹ مع غياب تام لحزمة O–H وثنائية C–H الألدهيدية.',
      peaks: [
        { wn: 3005, d: 0.22, w: 26, lbl: 'C–H', int: 'ضعيفة', shape: 'حادة', desc: 'تمدّد غير متماثل لـ C–H (قرب 3000 cm⁻¹).' },
        { wn: 2925, d: 0.28, w: 26, lbl: 'C–H (sp³)', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–H في مجموعتي الميثيل.' },
        { wn: 1715, d: 0.88, w: 18, lbl: 'C=O (كيتون)', int: 'قوية جداً', shape: 'حادة', desc: 'قمة الكربونيل التشخيصية للكيتون الأليفاتي المشبع.' },
        { wn: 1420, d: 0.44, w: 20, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء غير متماثل لمجموعتي الميثيل.' },
        { wn: 1362, d: 0.62, w: 18, lbl: 'CH₃ bend', int: 'قوية', shape: 'حادة', desc: 'انحناء متماثل مميز للميثيل المجاور للكربونيل.' },
        { wn: 1222, d: 0.72, w: 20, lbl: 'C–C–C', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لهيكل الكيتون.' }
      ]
    },
    propanal: {
      name: 'بروبانال (Propanal)',
      formula: 'CH₃CH₂CHO',
      family: 'ألدهيد',
      summary: 'قمة كربونيل قوية عند ~1725 cm⁻¹ مع العلامة الفارقة للألدهيد: ثنائية فيرمي لـ C–H الألدهيدية عند ~2720 و2820 cm⁻¹.',
      peaks: [
        { wn: 2980, d: 0.50, w: 26, lbl: 'C–H (sp³)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد C–H في مجموعتي CH₃ وCH₂.' },
        { wn: 2940, d: 0.52, w: 26, lbl: 'C–H (sp³)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية.' },
        { wn: 2820, d: 0.34, w: 18, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'إحدى ذؤابتي C–H الألدهيدية (ثنائية فيرمي).' },
        { wn: 2720, d: 0.32, w: 18, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'الذؤابة الثانية عند ~2720 cm⁻¹؛ دليل قاطع على الألدهيد.' },
        { wn: 1725, d: 0.86, w: 18, lbl: 'C=O (ألدهيد)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد الكربونيل في الألدهيد الأليفاتي.' },
        { wn: 1460, d: 0.34, w: 18, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 1390, d: 0.36, w: 18, lbl: 'CHO bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H الألدهيدية.' }
      ]
    },
    acetic: {
      name: 'حمض الخليك (Acetic Acid)',
      formula: 'CH₃COOH',
      family: 'حمض كربوكسيلي',
      summary: 'أوسع حزمة O–H في أطياف IR (2500–3300 cm⁻¹) تتداخل مع C–H، مصحوبة بقمة C=O قوية عند ~1710 cm⁻¹.',
      peaks: [
        { wn: 3000, d: 0.72, w: 300, lbl: 'O–H (حمض)', int: 'قوية', shape: 'عريضة جداً', desc: 'تمدّد O–H للثنائيات المرتبطة هيدروجينياً (2500–3300 cm⁻¹) وتغطي C–H.' },
        { wn: 2940, d: 0.22, w: 28, lbl: 'C–H', int: 'متداخلة', shape: 'حادة', desc: 'تمدّد C–H لمجموعة الميثيل يظهر كـ"نتوء" فوق حزمة O–H العريضة.' },
        { wn: 1710, d: 0.88, w: 22, lbl: 'C=O (حمض)', int: 'قوية جداً', shape: 'حادة', desc: 'كربونيل الحمض الكربوكسيلي (ثنائي مرتبط هيدروجينياً).' },
        { wn: 1410, d: 0.50, w: 24, lbl: 'O–H / C–O', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تداخل انحناء O–H مع تمدّد C–O.' },
        { wn: 1290, d: 0.68, w: 26, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O المميز للأحماض الكربوكسيلية.' },
        { wn: 935,  d: 0.45, w: 40, lbl: 'O–H bend', int: 'متوسطة', shape: 'عريضة', desc: 'انحناء O–H خارج المستوى في ثنائيات الحمض.' }
      ]
    },
    ethylacetate: {
      name: 'إيثيل أسيتات (Ethyl Acetate)',
      formula: 'CH₃COOC₂H₅',
      family: 'إستر',
      summary: 'كربونيل أعلى تردداً قليلاً (~1740 cm⁻¹) من الكيتون والألدهيد، مع حزمتي C–O قويتين عند ~1240 و1050 cm⁻¹.',
      peaks: [
        { wn: 2985, d: 0.46, w: 28, lbl: 'C–H (sp³)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية في مجموعتي الميثيل والإيثيل.' },
        { wn: 2940, d: 0.30, w: 24, lbl: 'C–H (sp³)', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 1740, d: 0.88, w: 18, lbl: 'C=O (إستر)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد كربونيل الإستر (عادة 1735–1750 cm⁻¹).' },
        { wn: 1375, d: 0.48, w: 18, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء CH₃ المجاورة للكربونيل.' },
        { wn: 1240, d: 0.84, w: 26, lbl: 'C–O (أصيل)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد C–O المرتبط بالكربونيل؛ علامة فارقة للإستر.' },
        { wn: 1050, d: 0.66, w: 24, lbl: 'C–O (ألكوكسي)', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O الثاني في الإستر.' }
      ]
    },
    acetonitrile: {
      name: 'أسيتونيتريل (Acetonitrile)',
      formula: 'CH₃CN',
      family: 'نيتريل',
      summary: 'يمتلك قمة حادة فريدة في المنطقة الهادئة (2210–2260 cm⁻¹) للرابطة الثلاثية C≡N، ولا يظهر فيه C=O أو O–H.',
      peaks: [
        { wn: 3002, d: 0.30, w: 24, lbl: 'C–H', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد غير متماثل لـ C–H.' },
        { wn: 2945, d: 0.36, w: 22, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لـ C–H في مجموعة CH₃.' },
        { wn: 2253, d: 0.62, w: 14, lbl: 'C≡N', int: 'متوسطة–قوية', shape: 'حادة جداً', desc: 'تمدّد الرابطة الثلاثية C≡N في المنطقة الفارغة 2100–2260 cm⁻¹.' },
        { wn: 1445, d: 0.40, w: 20, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء غير متماثل لمجموعة الميثيل.' },
        { wn: 1376, d: 0.46, w: 18, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء متماثل لمجموعة الميثيل.' },
        { wn: 920,  d: 0.28, w: 18, lbl: 'C–C', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–C.' }
      ]
    }
  };

  const REGIONS = [
    { id: 'func', name: 'منطقة المجموعات الوظيفية (4000–1500)', x1: 4000, x2: 1500 },
    { id: 'fp',   name: 'منطقة البصمة (1500–500)', x1: 1500, x2: 500 }
  ];

  const UNITS = [
    {
      id: 'u1', st: 0, type: 'learn', spec: 'hexane',
      title: 'تشريح طيف IR',
      intro: [
        'يُقرأ المحور الأفقي في أطياف IR من اليسار إلى اليمين بقيم متناقصة للرقم الموجي (4000 ← 500 cm⁻¹)، أما المحور الرأسي فيمثل النسبة المئوية للنفاذية (%T)؛ لذا تتجه القمم للأسفل.',
        'نُقسّم الطيف عملياً إلى منطقتين: منطقة المجموعات الوظيفية (4000–1500 cm⁻¹) وهي الأسهل للتشخيص، ومنطقة البصمة (1500–500 cm⁻¹) المعقدة والمميزة لكل مركّب.'
      ],
      tip: 'جرّب أزرار التكبير وإظهار المنطقتين، واضغط على أي قمة لقراءة تفاصيلها. في الهكسان لا توجد أي قمة مهمة بين 1500 و2800 cm⁻¹.'
    },
    {
      id: 'u2', st: 0, type: 'learn', spec: 'ethanol',
      title: 'شكل القمة وشدتها (الروابط الهيدروجينية)',
      intro: [
        'لا يكفي موقع القمة وحده؛ بل نراقب شدتها (قوية/متوسطة/ضعيفة) وشكلها (حادة أم عريضة).',
        'في الإيثانول تُنتج الروابط الهيدروجينية بين جزيئات الكحول حزمة O–H عريضة ملساء بين 3200 و3550 cm⁻¹، وهو ما يميزها فوراً عن قمم C–H الحادة.'
      ],
      tip: 'قارن عرض قمة O–H عند ~3340 cm⁻¹ بحدة قمة C–O عند ~1050 cm⁻¹.'
    },
    {
      id: 'u3', st: 1, type: 'learn', spec: 'hexene',
      title: 'منطقة الروابط مع الهيدروجين (2700–3600)',
      intro: [
        'الرقم 3000 cm⁻¹ هو خط الفصل الأشهر: قمم C–H المشبعة (sp³) تظهر تحته مباشرة (2850–2960)، بينما قمم C–H غير المشبعة (sp² مثل الألكينات والعطريات) تظهر فوقه (3000–3100).',
        'لاحظ في 1-هكسين وجود قمة ضعيفة–متوسطة عند ~3080 cm⁻¹ فوق حاجز الـ 3000، مع ظهور قمة C=C قرب 1642 cm⁻¹.'
      ],
      tip: 'اضغط على زر التكبير (3700–2500) لترى حاجز 3000 cm⁻¹ بوضوح.'
    },
    {
      id: 'u4', st: 1, type: 'learn', spec: 'acetonitrile',
      title: 'الروابط الثلاثية (2100–2260)',
      intro: [
        'المنطقة بين 2000 و2600 cm⁻¹ شبه فارغة في معظم المركبات العضوية، ولذلك فإن أي قمة حادة فيها تُعد دليلاً قوياً جداً.',
        'في الأسيتونيتريل تظهر رابطة النيتريل الثلاثية C≡N كإبرة حادة واضحة عند ~2253 cm⁻¹.'
      ],
      tip: 'اضغط على القمة عند ~2253 cm⁻¹ وتأمّل خلوّ المنطقة المحيطة بها.'
    },
    {
      id: 'u5', st: 1, type: 'learn', spec: 'acetone',
      title: 'منطقة الكربونيل C=O (1680–1750)',
      intro: [
        'قمة الكربونيل C=O هي الأقوى والأكثر لفتاً للنظر في معظم الأطياف العضوية لأنها ناتجة عن تغير كبير في عزم ثنائي القطب.',
        'لكن وجود قمة C=O عند ~1715–1740 cm⁻¹ لا يحدد العائلة وحده؛ علينا البحث عن قمم مساعدة (O–H، أو ثنائية C–H الألدهيدية، أو قمم C–O).'
      ],
      tip: 'الأسيتون مثال الكيتون النقي: C=O قوية وحادة عند ~1715 cm⁻¹ بلا O–H وبلا ثنائية عند 2720/2820.'
    },
    {
      id: 'u6', st: 1, type: 'learn', spec: 'ethylacetate',
      title: 'تمدّد C–O وبصمة الإستر',
      intro: [
        'تمتلك الكحولات والإيثرات والإسترات والأحماض الكربوكسيلية قمم تمدّد C–O قوية في المنطقة 1050–1300 cm⁻¹.',
        'في إيثيل أسيتات نرى قمة كربونيل أعلى تردداً قليلاً (~1740 cm⁻¹) ترافقها قمتان قويتان جداً لـ C–O عند ~1240 و~1050 cm⁻¹.'
      ],
      tip: 'استخدم التكبير (1850–900) لملاحظة ثلاثية الإستر (C=O + قمتا C–O).'
    },
    {
      id: 'u7', st: 2, type: 'compare', specs: ['ethanol', 'acetic'],
      title: 'مقارنة 1: كحول أم حمض كربوكسيلي؟',
      intro: [
        'كلاهما يملك مجموعة O–H، لكن الفرق البصري فوري: في الكحول تكون O–H ملساء ومنفصلة نسبياً (3200–3550 cm⁻¹) ولا توجد C=O.',
        'في الحمض الكربوكسيلي تمتد O–H بعرض هائل (2500–3300 cm⁻¹) فتبتلع منطقة C–H، وتظهر معها قمة C=O قوية جداً قرب 1710 cm⁻¹.'
      ],
      tip: 'بدّل بين الإيثانول وحمض الخليك أو اعرضهما معاً للمقارنة المباشرة.'
    },
    {
      id: 'u8', st: 2, type: 'compare', specs: ['acetone', 'propanal', 'ethylacetate'],
      title: 'مقارنة 2: كيتون أم ألدهيد أم إستر؟',
      intro: [
        'عندما ترى قمة C=O قوية بين 1710 و1750 cm⁻¹ بلا حزمة O–H عريضة، اسأل نفسك سؤالين بالترتيب:',
        '1) هل توجد ثنائية C–H الألدهيدية عند ~2720 و2820 cm⁻¹؟ نعم = ألدهيد. 2) إن لم توجد، هل تظهر حزمتا C–O قويتان (1050–1300) مع C=O قرب 1740؟ نعم = إستر، وإلا فأغلب الظن كيتون.'
      ],
      tip: 'بدّل بين المركّبات الثلاثة وقارن منطقتَي 2850–2650 و1300–1000 cm⁻¹.'
    },
    {
      id: 'u9', st: 3, type: 'unknown',
      title: 'تحدّي 3 مركّبات مجهولة',
      intro: [
        'أمامك 3 أطياف بدون أسماء. اضغط على القمم المهمة لقراءة موقعها، ثم حدّد العائلة الوظيفية الصحيحة.',
        'تذكّر: ابحث أولاً عن O–H، ثم C=O، ثم C≡N، ثم موقع C–H مقارنة بحاجز 3000 cm⁻¹.'
      ],
      cases: [
        {
          label: 'المجهول A',
          spec: 'propanal',
          hint: 'انظر إلى C=O عند ~1725 cm⁻¹، ثم تفحّص منطقة 2700–2850 cm⁻¹ جيداً.',
          options: ['كيتون', 'ألدهيد', 'حمض كربوكسيلي', 'إستر'],
          answer: 1,
          explain: 'وجود C=O عند 1725 cm⁻¹ مع ثنائية فيرمي الواضحة عند 2720 و2820 cm⁻¹ يحسم أنه ألدهيد (بروبانال).'
        },
        {
          label: 'المجهول B',
          spec: 'acetonitrile',
          hint: 'لا توجد O–H ولا C=O، لكن هناك قمة حادة جداً في منطقة 2100–2260 cm⁻¹.',
          options: ['ألكين', 'كحول', 'نيتريل', 'ألكان'],
          answer: 2,
          explain: 'القمة الحادة عند ~2253 cm⁻¹ في المنطقة الهادئة هي البصمة المميزة للرابطة الثلاثية C≡N (أسيتونيتريل).'
        },
        {
          label: 'المجهول C',
          spec: 'acetic',
          hint: 'لاحظ العرض الهائل للحزمة التي تغطي 2500–3300 cm⁻¹، ومعها قمة قوية عند ~1710 cm⁻¹.',
          options: ['كحول', 'كيتون', 'حمض كربوكسيلي', 'إستر'],
          answer: 2,
          explain: 'الاقتران بين O–H العريضة جداً المتداخلة مع C–H وقمة C=O عند 1710 cm⁻¹ يدل بوضوح على حمض كربوكسيلي (حمض الخليك).'
        }
      ]
    },
    {
      id: 'u10', st: 3, type: 'quiz',
      title: 'الاختبار الختامي (8 أسئلة)',
      intro: [
        'اختبر قدرتك على قراءة أطياف IR. تحتاج الإجابة الصحيحة عن 7 من 8 أسئلة (أو 80%) لاجتياز الاختبار وتسجيل الدورة مكتملة على جهازك.'
      ],
      questions: [
        { q: 'ماذا يُمثّل المحور الأفقي في طيف IR التقليدي؟', o: ['الطول الموجي بالنانومتر', 'الرقم الموجي بوحدة cm⁻¹ (تنازلياً من اليسار لليمين)', 'الإزاحة الكيميائية ppm'], c: 1 },
        { q: 'أي منطقة تُعد الأكثر سهولة ومباشرة لتحديد المجموعات الوظيفية؟', o: ['4000–1500 cm⁻¹', '1500–500 cm⁻¹', '500–100 cm⁻¹'], c: 0 },
        { q: 'ما سبب كون قمة O–H في الكحول عريضة جداً؟', o: ['وجود رابطة مزدوجة', 'تكوين روابط هيدروجينية بين الجزيئات', 'زيادة الكتلة المولية'], c: 1 },
        { q: 'قمة حادة وقوية عند ~1715 cm⁻¹ مع غياب O–H وغياب قمم 2720/2820 cm⁻¹ ترجّح:', o: ['كحولاً', 'كيتوناً', 'نيتريلاً'], c: 1 },
        { q: 'أي إشارتين تميّزان الألدهيد عن الكيتون مباشرةً؟', o: ['ثنائية C–H الألدهيدية عند ~2720 و2820 cm⁻¹', 'قمة عند ~2250 cm⁻¹', 'حزمة عريضة عند 3400 cm⁻¹'], c: 0 },
        { q: 'أين تظهر قمة تمدّد الرابطة الثلاثية C≡N عادةً؟', o: ['1680–1750 cm⁻¹', '2210–2260 cm⁻¹', '3200–3550 cm⁻¹'], c: 1 },
        { q: 'ما الفرق الأساسي بين قمة O–H في الكحول والحمض الكربوكسيلي؟', o: ['في الحمض تكون أعرض كثيراً (2500–3300) وتصاحبها C=O', 'في الكحول تكون أضيق وأدنى من 1500', 'لا فرق بينهما'], c: 0 },
        { q: 'قمة C–H فوق حاجز 3000 cm⁻¹ مباشرة (3000–3100) مع قمة قرب 1640 cm⁻¹ تدل على:', o: ['ألكان مشبع', 'ألكين (C=C و=C–H)', 'إستر'], c: 1 }
      ]
    }
  ];

  // Utility helpers
  const bidi = (t) => {
    const s = String(t);
    if (!/[\u0600-\u06ff]/.test(s)) return '\u2066' + s + '\u2069';
    return s.replace(/[A-Za-z0-9\u2013\u2212\u207a\u207b\u2080-\u2089\u00b2\u00b3\u00b9\u2261\u2190\u2192=()+/\-]+(?:\s+[A-Za-z0-9\u2013\u2212\u207a\u207b\u2080-\u2089\u00b2\u00b3\u00b9\u2261\u2190\u2192=()+/\-]+)*/g, (m) => {
      if (!/[A-Za-z0-9]/.test(m)) return m;
      return '\u2066' + m + '\u2069';
    });
  };
  const el = (tag, cls, parent, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = bidi(text);
    if (parent) parent.appendChild(n);
    return n;
  };
  const svgEl = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const isPassed = (id) => load(PK + id) === 'pass';

  // Compute educational transmittance curve (%T from 100 down to ~8)
  function buildCurvePoints(spec, minWn, maxWn, samples) {
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const wn = maxWn - (i / samples) * (maxWn - minWn);
      let absorb = 0.02; // gentle baseline offset
      for (const p of spec.peaks) {
        const dx = (wn - p.wn) / p.w;
        // Blend Lorentzian + Gaussian for realistic band tails
        const g = Math.exp(-0.5 * dx * dx);
        const l = 1 / (1 + dx * dx);
        absorb += p.d * (0.65 * g + 0.35 * l);
      }
      const T = Math.max(6, Math.min(99, 100 * (1 - Math.min(0.93, absorb))));
      pts.push([wn, T]);
    }
    return pts;
  }

  // State
  let cur = 0;
  let stage = 0;
  let zoom = [4000, 500];
  let showRegions = true;
  let selectedPeak = null;
  let cmpActive = 'both';
  let unkIdx = 0;
  let unkDone = {};

  // Theme auto-detection via MutationObserver ONLY (no setInterval)
  function lum(c) {
    const m = c && c.match(/[\d.]+/g);
    if (!m || (m.length > 3 && parseFloat(m[3]) === 0)) return null;
    const v = [0, 1, 2].map((i) => {
      const x = parseFloat(m[i]) / 255;
      return x > 0.03928 ? Math.pow((x + 0.055) / 1.055, 2.4) : x / 12.92;
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function detectTheme() {
    let L = null;
    let node = ROOT.parentElement;
    while (node && L === null) {
      L = lum(getComputedStyle(node).backgroundColor);
      node = node.parentElement;
    }
    const dark = L === null
      ? (() => { try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } })()
      : L < 0.4;
    const t = dark ? 'dark' : 'light';
    if (ROOT.getAttribute('data-dq-theme') !== t) ROOT.setAttribute('data-dq-theme', t);
  }
  detectTheme();
  try {
    const mo = new MutationObserver(() => {
      setTimeout(detectTheme, 60);
      setTimeout(detectTheme, 400);
    });
    [document.documentElement, document.body].forEach((n) => mo.observe(n, { attributes: true }));
  } catch (e) {}

  // Build Shell DOM
  ROOT.innerHTML = '';
  const top = el('div', 'dqi-top', ROOT);
  el('h2', 'dqi-h', top, 'دورة قراءة وتفسير أطياف IR / FTIR');
  const progTxt = el('span', 'dqi-sub', top);
  const bar = el('div', 'dqi-bar', ROOT);
  const barFill = el('i', '', bar);

  const navDetails = el('details', 'dqi-dt', ROOT);
  const navSum = el('summary', '', navDetails);
  const stageRow = el('div', 'dqi-stages', navDetails);
  const unitList = el('div', '', navDetails);

  const body = el('div', 'dqi-body', ROOT);
  const foot = el('p', 'dqi-foot', ROOT);
  const resetBtn = el('button', 'dqi-link', foot, 'مسح تقدمي في هذه الدورة');
  resetBtn.type = 'button';
  resetBtn.addEventListener('click', () => {
    UNITS.forEach((u) => { try { localStorage.removeItem(PK + u.id); } catch (e) {} });
    unkDone = {};
    loadUnit(0);
  });

  function updateShell() {
    const doneCount = UNITS.filter((u) => isPassed(u.id)).length;
    progTxt.textContent = `الوحدات المنجزة: ${doneCount} / ${UNITS.length}`;
    barFill.style.width = `${Math.round((doneCount / UNITS.length) * 100)}%`;

    stageRow.innerHTML = '';
    STAGES.forEach((name, idx) => {
      const b = el('button', 'dqi-st' + (idx === stage ? ' dqi-on' : ''), stageRow, name);
      b.type = 'button';
      b.addEventListener('click', () => { stage = idx; updateShell(); });
    });

    unitList.innerHTML = '';
    UNITS.forEach((u, i) => {
      if (u.st !== stage) return;
      const b = el('button', 'dqi-u' + (i === cur ? ' dqi-cur' : ''), unitList);
      b.type = 'button';
      el('span', '', b, u.title);
      el('span', isPassed(u.id) ? 'dqi-okt' : 'dqi-sub', b, isPassed(u.id) ? 'مكتملة' : 'متاحة');
      b.addEventListener('click', () => loadUnit(i));
    });
  }

  // Interactive SVG Spectrum Plotter
  function renderSpectrumWidget(container, specKeys, opts) {
    const hideNames = Boolean(opts && opts.hideNames);
    const maxWn = zoom[0];
    const minWn = zoom[1];
    const W = 680, H = 260;
    const padL = 44, padR = 16, padT = 20, padB = 38;
    const pW = W - padL - padR;
    const pH = H - padT - padB;

    const xOf = (wn) => padL + ((maxWn - wn) / (maxWn - minWn)) * pW;
    const yOf = (T) => padT + ((100 - T) / 100) * pH;

    // Controls strip
    const ctl = el('div', 'dqi-ctl', container);
    const zooms = [
      { label: 'الطيف الكامل (4000–500)', range: [4000, 500] },
      { label: 'تكبير (3700–2500)', range: [3700, 2500] },
      { label: 'تكبير (1850–900)', range: [1850, 900] }
    ];
    zooms.forEach((z) => {
      const b = el('button', 'dqi-chip' + (zoom[0] === z.range[0] && zoom[1] === z.range[1] ? ' dqi-on' : ''), ctl, z.label);
      b.type = 'button';
      b.addEventListener('click', () => { zoom = z.range; render(); });
    });
    const regBtn = el('button', 'dqi-chip' + (showRegions ? ' dqi-on' : ''), ctl, 'المناطق المرجعية');
    regBtn.type = 'button';
    regBtn.addEventListener('click', () => { showRegions = !showRegions; render(); });

    const svgWrap = el('div', 'dqi-svg-wrap', container);
    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'dqi-svg',
      role: 'img',
      'aria-label': hideNames ? 'طيف IR مجهول' : `طيف IR لـ ${SPECTRA[specKeys[0]].name}`
    }, svgWrap);

    // Optional shaded regions
    if (showRegions) {
      const f1 = Math.max(minWn, Math.min(maxWn, 4000));
      const f2 = Math.max(minWn, Math.min(maxWn, 1500));
      if (f1 > f2) {
        svgEl('rect', { x: xOf(f1), y: padT, width: xOf(f2) - xOf(f1), height: pH, class: 'dqi-reg-func' }, svg);
        svgEl('text', { x: (xOf(f1) + xOf(f2)) / 2, y: padT - 6, 'text-anchor': 'middle', class: 'dqi-reg-tx' }, svg, 'منطقة المجموعات الوظيفية');
      }
      const p1 = Math.max(minWn, Math.min(maxWn, 1500));
      const p2 = Math.max(minWn, Math.min(maxWn, 500));
      if (p1 > p2) {
        svgEl('rect', { x: xOf(p1), y: padT, width: xOf(p2) - xOf(p1), height: pH, class: 'dqi-reg-fp' }, svg);
        svgEl('text', { x: (xOf(p1) + xOf(p2)) / 2, y: padT - 6, 'text-anchor': 'middle', class: 'dqi-reg-tx' }, svg, 'منطقة البصمة');
      }
    }

    // Gridlines
    [100, 80, 60, 40, 20, 0].forEach((T) => {
      const y = yOf(T);
      svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: 'dqi-grid' }, svg);
      svgEl('text', { x: padL - 6, y: y + 4, 'text-anchor': 'end', class: 'dqi-ax-tx' }, svg, String(T));
    });

    const step = (maxWn - minWn) <= 1500 ? 200 : 500;
    const firstTick = Math.floor(maxWn / step) * step;
    for (let wn = firstTick; wn >= minWn; wn -= step) {
      const x = xOf(wn);
      svgEl('line', { x1: x, y1: padT, x2: x, y2: H - padB, class: 'dqi-grid' }, svg);
      svgEl('text', { x, y: H - padB + 15, 'text-anchor': 'middle', class: 'dqi-ax-tx' }, svg, String(wn));
    }

    // Highlight 3000 cm^-1 divider if visible
    if (3000 <= maxWn && 3000 >= minWn) {
      const x3 = xOf(3000);
      svgEl('line', { x1: x3, y1: padT, x2: x3, y2: H - padB, class: 'dqi-ref3k' }, svg);
    }

    // Axes labels
    svgEl('text', { x: padL + pW / 2, y: H - 6, 'text-anchor': 'middle', direction: 'rtl', 'unicode-bidi': 'plaintext', class: 'dqi-ax-lbl' }, svg, 'الرقم الموجي (\u2066cm⁻¹\u2069)');
    svgEl('text', { x: 14, y: padT + pH / 2, 'text-anchor': 'middle', transform: `rotate(-90 14 ${padT + pH / 2})`, class: 'dqi-ax-lbl' }, svg, '% النفاذية');

    // Curves
    const colors = ['dqi-c0', 'dqi-c1', 'dqi-c2'];
    specKeys.forEach((key, idx) => {
      const spec = SPECTRA[key];
      const pts = buildCurvePoints(spec, minWn, maxWn, 240);
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p[0]).toFixed(1)} ${yOf(p[1]).toFixed(1)}`).join(' ');
      svgEl('path', { d, class: `dqi-curve ${colors[idx % colors.length]}` }, svg);
    });

    // Peak markers (only for single-spectrum mode to stay super clean)
    const infoBox = el('div', 'dqi-info', container);
    if (specKeys.length === 1) {
      const spec = SPECTRA[specKeys[0]];
      const visiblePeaks = spec.peaks.filter((p) => p.wn <= maxWn && p.wn >= minWn);

      const chipRow = el('div', 'dqi-chips', container);
      visiblePeaks.forEach((p, idx) => {
        const px = xOf(p.wn);
        const py = yOf(Math.max(8, 100 * (1 - Math.min(0.92, p.d + 0.04))));
        const isSel = selectedPeak && selectedPeak.wn === p.wn && selectedPeak.spec === specKeys[0];
        const dot = svgEl('circle', {
          cx: px, cy: py, r: isSel ? 7 : 5,
          class: 'dqi-dot' + (isSel ? ' dqi-dot-on' : '')
        }, svg);
        dot.addEventListener('click', () => {
          selectedPeak = { spec: specKeys[0], wn: p.wn, data: p };
          render();
        });

        const label = hideNames ? `~${p.wn} cm⁻¹` : `\u2066${p.wn} cm⁻¹ · ${p.lbl}\u2069`;
        const cb = el('button', 'dqi-chip' + (isSel ? ' dqi-on' : ''), chipRow, label);
        cb.type = 'button';
        cb.addEventListener('click', () => {
          selectedPeak = { spec: specKeys[0], wn: p.wn, data: p };
          render();
        });
      });

      if (selectedPeak && selectedPeak.spec === specKeys[0]) {
        const p = selectedPeak.data;
        if (hideNames) {
          el('strong', '', infoBox, `قمة عند ~${p.wn} cm⁻¹`);
          el('span', '', infoBox, ` — الشدة: ${p.int} | الشكل: ${p.shape}`);
        } else {
          el('strong', '', infoBox, `${p.lbl} (~${p.wn} cm⁻¹)`);
          el('p', 'dqi-p', infoBox, `الشدة: ${p.int} • الشكل: ${p.shape} — ${p.desc}`);
        }
      } else {
        el('span', 'dqi-sub', infoBox, 'اضغط على أي قمة في الرسم أو من الأزرار أسفله لقراءة موقعها ودلالتها.');
      }
    } else {
      // Legend for comparison overlay
      const leg = el('div', 'dqi-leg', infoBox);
      specKeys.forEach((key, idx) => {
        const sp = el('span', 'dqi-leg-it', leg);
        el('i', `dqi-sw ${colors[idx % colors.length]}`, sp);
        el('span', '', sp, `${SPECTRA[key].name} (${SPECTRA[key].family})`);
      });
    }
  }

  function render() {
    const u = UNITS[cur];
    navSum.textContent = `${cur + 1}/${UNITS.length} — ${u.title}`;
    body.innerHTML = '';

    // Intro box
    const intro = el('div', 'dqi-intro', body);
    u.intro.forEach((t) => el('p', 'dqi-p', intro, t));

    if (u.type === 'learn') {
      const spec = SPECTRA[u.spec];
      const meta = el('div', 'dqi-meta', body);
      el('strong', '', meta, `${spec.name} (${spec.formula})`);
      el('span', 'dqi-badge', meta, spec.family);
      renderSpectrumWidget(body, [u.spec], { hideNames: false });
      el('p', 'dqi-p dqi-sum', body, spec.summary);
      if (u.tip) el('p', 'dqi-sub', body, u.tip);

      const nav = el('div', 'dqi-ctl', body);
      if (!isPassed(u.id)) {
        const mark = el('button', 'dqi-b', nav, 'فهمت الوحدة — تحديد كمكتملة');
        mark.type = 'button';
        mark.addEventListener('click', () => { save(PK + u.id, 'pass'); updateShell(); render(); });
      } else {
        el('span', 'dqi-okt', nav, '✓ وحدة مكتملة');
      }
      if (cur < UNITS.length - 1) {
        const next = el('button', 'dqi-b dqi-sec', nav, 'الوحدة التالية ←');
        next.type = 'button';
        next.addEventListener('click', () => loadUnit(cur + 1));
      }
    } else if (u.type === 'compare') {
      const toggle = el('div', 'dqi-ctl', body);
      const bothBtn = el('button', 'dqi-chip' + (cmpActive === 'both' ? ' dqi-on' : ''), toggle, 'عرض متراكب للمقارنة');
      bothBtn.type = 'button';
      bothBtn.addEventListener('click', () => { cmpActive = 'both'; selectedPeak = null; render(); });
      u.specs.forEach((k) => {
        const b = el('button', 'dqi-chip' + (cmpActive === k ? ' dqi-on' : ''), toggle, SPECTRA[k].name);
        b.type = 'button';
        b.addEventListener('click', () => { cmpActive = k; selectedPeak = null; render(); });
      });

      const keys = cmpActive === 'both' ? u.specs : [cmpActive];
      renderSpectrumWidget(body, keys, { hideNames: false });
      if (u.tip) el('p', 'dqi-sub', body, u.tip);

      const nav = el('div', 'dqi-ctl', body);
      if (!isPassed(u.id)) {
        const mark = el('button', 'dqi-b', nav, 'أكملت المقارنة');
        mark.type = 'button';
        mark.addEventListener('click', () => { save(PK + u.id, 'pass'); updateShell(); render(); });
      } else {
        el('span', 'dqi-okt', nav, '✓ وحدة مكتملة');
      }
      if (cur < UNITS.length - 1) {
        const next = el('button', 'dqi-b dqi-sec', nav, 'الوحدة التالية ←');
        next.type = 'button';
        next.addEventListener('click', () => loadUnit(cur + 1));
      }
    } else if (u.type === 'unknown') {
      const tabs = el('div', 'dqi-ctl', body);
      u.cases.forEach((cs, idx) => {
        const b = el('button', 'dqi-chip' + (idx === unkIdx ? ' dqi-on' : ''), tabs,
          cs.label + (unkDone[idx] ? ' ✓' : ''));
        b.type = 'button';
        b.addEventListener('click', () => { unkIdx = idx; selectedPeak = null; zoom = [4000, 500]; render(); });
      });

      const cs = u.cases[unkIdx];
      renderSpectrumWidget(body, [cs.spec], { hideNames: !unkDone[unkIdx] });
      el('p', 'dqi-sub', body, `تلميح: ${cs.hint}`);

      const msg = el('p', 'dqi-msg', body);
      cs.options.forEach((opt, oi) => {
        const b = el('button', 'dqi-b dqi-o', body, opt);
        b.type = 'button';
        if (unkDone[unkIdx] && oi === cs.answer) b.classList.add('dqi-right');
        b.addEventListener('click', () => {
          if (oi === cs.answer) {
            unkDone[unkIdx] = true;
            msg.className = 'dqi-msg ok';
            msg.textContent = `✓ صحيح! ${cs.explain}`;
            b.classList.add('dqi-right');
            if (u.cases.every((_, idx) => unkDone[idx])) {
              save(PK + u.id, 'pass');
              updateShell();
            }
          } else {
            msg.className = 'dqi-msg er';
            msg.textContent = '✗ ليس هذا. اضغط على القمم التشخيصية وراجع التلميح.';
            b.classList.add('dqi-wrong');
          }
        });
      });
      if (unkDone[unkIdx]) {
        msg.className = 'dqi-msg ok';
        msg.textContent = `✓ ${cs.explain}`;
      }
      if (cur < UNITS.length - 1) {
        const nav = el('div', 'dqi-ctl', body);
        const next = el('button', 'dqi-b dqi-sec', nav, 'الانتقال إلى الاختبار الختامي ←');
        next.type = 'button';
        next.addEventListener('click', () => loadUnit(cur + 1));
      }
    } else if (u.type === 'quiz') {
      const ans = [];
      const boxes = [];
      u.questions.forEach((q, qi) => {
        const bx = el('div', 'dqi-qb', body);
        el('p', 'dqi-qt', bx, `${qi + 1}) ${q.q}`);
        q.o.forEach((opt, oi) => {
          const b = el('button', 'dqi-b dqi-o', bx, opt);
          b.type = 'button';
          b.addEventListener('click', () => {
            ans[qi] = oi;
            bx.querySelectorAll('.dqi-o').forEach((x) => {
              x.classList.remove('dqi-on', 'dqi-right', 'dqi-wrong');
            });
            boxes[qi].note.textContent = '';
            b.classList.add('dqi-on');
          });
        });
        boxes[qi] = { bx, note: el('p', 'dqi-note', bx) };
      });
      const res = el('p', 'dqi-msg', body);
      const go = el('button', 'dqi-b', body, 'تحقق من الإجابات');
      go.type = 'button';
      go.addEventListener('click', () => {
        let score = 0;
        u.questions.forEach((q, i) => {
          const ok = ans[i] === q.c;
          if (ok) score++;
          boxes[i].bx.querySelectorAll('.dqi-o').forEach((x, oi) => {
            x.classList.remove('dqi-right', 'dqi-wrong');
            if (ans[i] === oi) x.classList.add(ok ? 'dqi-right' : 'dqi-wrong');
          });
          boxes[i].note.className = 'dqi-note ' + (ok ? 'ok' : 'er');
          boxes[i].note.textContent = ans[i] === undefined ? 'لم تجب عن هذا السؤال.' : (ok ? '✓ صحيحة' : '✗ غير صحيحة');
        });
        const passed = score / u.questions.length >= PASS;
        res.className = 'dqi-msg ' + (passed ? 'ok' : 'er');
        res.textContent = `${score} / ${u.questions.length} — ` +
          (passed ? 'ممتاز! اجتزت اختبار دورة قراءة وتفسير أطياف IR.' : 'لم تبلغ حد الاجتياز (80%) بعد. راجع الوحدات وأعد المحاولة.');
        if (passed) { save(PK + u.id, 'pass'); updateShell(); }
      });
    }

    el('p', 'dqi-disc', body, 'ملاحظة علمية: المنحنيات المعروضة أطياف تعليمية مبنية على القمم المرجعية القياسية لتبسيط التدريب، وليست ملفات خاماً مسجلة من جهاز بعينه.');
  }

  function loadUnit(i) {
    cur = i;
    stage = UNITS[i].st;
    selectedPeak = null;
    zoom = [4000, 500];
    cmpActive = 'both';
    navDetails.open = false;
    updateShell();
    render();
  }

  loadUnit(0);
})();
