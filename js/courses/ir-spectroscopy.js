/* Dorq Chemistry (دورق الكيمياء) — Interactive IR / FTIR Spectroscopy Course (v2.2.0)
 * Standalone vanilla JS (zero external dependencies)
 * Mounts inside: <div id="dq-ir"></div>
 * Note: Spectra are educational models using Beer–Lambert absorbance T = 100 * 10^(-A).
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

  // Diagnostic reference IR spectra (educational models from standard IR bands)
  // a: peak absorbance (Beer-Lambert: T = 100 * 10^(-A)), w: half-width cm^-1
  const SPECTRA = {
    hexane: {
      name: 'هكسان (n-Hexane)',
      formula: 'C₆H₁₄',
      family: 'ألكان مشبع',
      summary: 'يُظهر امتصاصات C–H الأليفاتية (sp³) دون 3000 cm⁻¹ فقط، ويخلو تماماً من قمم O–H أو C=O أو C=C.',
      peaks: [
        { wn: 2955, a: 0.56, w: 17, lbl: 'C–H (CH₃)', int: 'قوية', shape: 'متعددة', desc: 'تمدّد غير متماثل لروابط C–H في مجموعات الميثيل (sp³).' },
        { wn: 2925, a: 0.78, w: 16, lbl: 'C–H (CH₂)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لروابط C–H في مجموعات الميثيلين (sp³).' },
        { wn: 2860, a: 0.48, w: 18, lbl: 'C–H (sym)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H الأليفاتية (تحت 3000 cm⁻¹).' },
        { wn: 1465, a: 0.34, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء (مقصّ) لروابط C–H في منطقة البصمة.' },
        { wn: 1380, a: 0.22, w: 14, lbl: 'CH₃ bend', int: 'متوسطة–ضعيفة', shape: 'حادة', desc: 'انحناء متماثل لمجموعة الميثيل CH₃.' },
        { wn: 725,  a: 0.20, w: 15, lbl: '(CH₂)n rock', int: 'ضعيفة', shape: 'حادة', desc: 'اهتزاز أرجحة لسلسلة ميثيلين متصلة.' }
      ]
    },
    hexene: {
      name: '1-هكسين (1-Hexene)',
      formula: 'C₆H₁₂',
      family: 'ألكين طرفي',
      summary: 'يشبه الألكان، لكنه يضيف علامتين تشخيصيتين للألكين: قمة C–H (sp²) فوق 3000 cm⁻¹ وقمة C=C قرب 1642 cm⁻¹.',
      peaks: [
        { wn: 3080, a: 0.28, w: 18, lbl: '=C–H (sp²)', int: 'متوسطة–ضعيفة', shape: 'حادة', desc: 'تمدّد C–H على كربون مزدوج الرابطة (فوق 3000 cm⁻¹).' },
        { wn: 2960, a: 0.50, w: 17, lbl: 'C–H (CH₃)', int: 'قوية', shape: 'متعددة', desc: 'تمدّد C–H للأجزاء المشبعة من السلسلة.' },
        { wn: 2928, a: 0.68, w: 16, lbl: 'C–H (CH₂)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لمجموعات CH₂.' },
        { wn: 2860, a: 0.40, w: 17, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H الأليفاتية.' },
        { wn: 1642, a: 0.34, w: 15, lbl: 'C=C', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد الرابطة المزدوجة C=C (أضعف وأدنى تردداً من C=O).' },
        { wn: 1465, a: 0.28, w: 15, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 990,  a: 0.38, w: 16, lbl: '=CH bend', int: 'متوسطة–قوية', shape: 'حادة', desc: 'انحناء خارج المستوى للألكين الطرفي.' },
        { wn: 910,  a: 0.56, w: 16, lbl: '=CH₂ bend', int: 'قوية', shape: 'حادة', desc: 'بصمة مميزة للرابطة المزدوجة الطرفية CH=CH₂.' }
      ]
    },
    ethanol: {
      name: 'إيثانول (Ethanol)',
      formula: 'C₂H₅OH',
      family: 'كحول',
      summary: 'أوضح علامة هي حزمة O–H العريضة والقوية بين 3200–3550 cm⁻¹ (بسبب الروابط الهيدروجينية)، ترافقها قمة C–O قرب 1050 cm⁻¹.',
      peaks: [
        { wn: 3340, a: 0.72, w: 160, lbl: 'O–H (كحول)', int: 'قوية', shape: 'عريضة ملساء', desc: 'تمدّد O–H المرتبطة هيدروجينياً؛ تظهر على شكل حزمة ملساء منفصلة أعلى من منطقة C–H.' },
        { wn: 2975, a: 0.46, w: 19, lbl: 'C–H (sp³)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لروابط C–H في مجموعة الإيثيل.' },
        { wn: 2890, a: 0.32, w: 19, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لروابط C–H الأليفاتية.' },
        { wn: 1380, a: 0.25, w: 18, lbl: 'C–H / O–H bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H مع مساهمة O–H في المستوى.' },
        { wn: 1090, a: 0.34, w: 18, lbl: 'C–O / C–C', int: 'متوسطة', shape: 'حادة', desc: 'اهتزاز مقترن لروابط C–O وC–C في الكحول الأولي.' },
        { wn: 1050, a: 0.74, w: 20, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد الرابطة C–O المميز للكحول الأولي.' },
        { wn: 880,  a: 0.28, w: 18, lbl: 'C–C', int: 'متوسطة', shape: 'حادة', desc: 'اهتزاز هيكلي في منطقة البصمة.' }
      ]
    },
    acetone: {
      name: 'أسيتون (Acetone)',
      formula: 'CH₃COCH₃',
      family: 'كيتون',
      summary: 'يتميّز بقمة كربونيل C=O قوية وحادة جداً عند ~1715 cm⁻¹ مع غياب تام لحزمة O–H وثنائية C–H الألدهيدية.',
      peaks: [
        { wn: 3005, a: 0.16, w: 20, lbl: 'C–H', int: 'ضعيفة', shape: 'حادة', desc: 'تمدّد غير متماثل لـ C–H (قرب 3000 cm⁻¹).' },
        { wn: 2925, a: 0.20, w: 20, lbl: 'C–H (sp³)', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–H في مجموعتي الميثيل.' },
        { wn: 1715, a: 0.96, w: 15, lbl: 'C=O (كيتون)', int: 'قوية جداً', shape: 'حادة', desc: 'قمة الكربونيل التشخيصية للكيتون الأليفاتي المشبع.' },
        { wn: 1420, a: 0.34, w: 18, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء غير متماثل لمجموعتي الميثيل.' },
        { wn: 1362, a: 0.52, w: 16, lbl: 'CH₃ bend', int: 'قوية', shape: 'حادة', desc: 'انحناء متماثل مميز للميثيل المجاور للكربونيل.' },
        { wn: 1222, a: 0.64, w: 18, lbl: 'C–C–C', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لهيكل الكيتون.' }
      ]
    },
    propanal: {
      name: 'بروبانال (Propanal)',
      formula: 'CH₃CH₂CHO',
      family: 'ألدهيد',
      summary: 'قمة كربونيل قوية عند ~1725 cm⁻¹ مع العلامة الفارقة للألدهيد: قمتا فيرمي لـ C–H الألدهيدية عند ~2720 و2820 cm⁻¹.',
      peaks: [
        { wn: 2980, a: 0.42, w: 17, lbl: 'C–H (sp³)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد C–H في مجموعتي CH₃ وCH₂.' },
        { wn: 2940, a: 0.44, w: 17, lbl: 'C–H (sp³)', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية.' },
        { wn: 2820, a: 0.28, w: 15, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'إحدى قمتي C–H الألدهيدية (ثنائية فيرمي).' },
        { wn: 2720, a: 0.26, w: 15, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'القمة الثانية عند ~2720 cm⁻¹؛ دليل قوي على الألدهيد.' },
        { wn: 1725, a: 0.94, w: 16, lbl: 'C=O (ألدهيد)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد الكربونيل في الألدهيد الأليفاتي.' },
        { wn: 1460, a: 0.26, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 1390, a: 0.28, w: 16, lbl: 'CHO bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H الألدهيدية.' }
      ]
    },
    acetic: {
      name: 'حمض الخليك (Acetic Acid)',
      formula: 'CH₃COOH',
      family: 'حمض كربوكسيلي',
      summary: 'أوسع حزمة O–H في أطياف IR (2500–3300 cm⁻¹) تتداخل مع C–H، مصحوبة بقمة C=O قوية عند ~1710 cm⁻¹.',
      peaks: [
        { wn: 3000, a: 0.62, w: 290, lbl: 'O–H (حمض)', int: 'قوية', shape: 'عريضة جداً', desc: 'تمدّد O–H للثنائيات المرتبطة هيدروجينياً (2500–3300 cm⁻¹) وتغطي C–H.' },
        { wn: 2940, a: 0.18, w: 20, lbl: 'C–H', int: 'متداخلة', shape: 'حادة', desc: 'تمدّد C–H لمجموعة الميثيل يظهر كبروز فوق حزمة O–H العريضة.' },
        { wn: 1710, a: 0.96, w: 18, lbl: 'C=O (حمض)', int: 'قوية جداً', shape: 'حادة', desc: 'كربونيل الحمض الكربوكسيلي (ثنائي مرتبط هيدروجينياً).' },
        { wn: 1410, a: 0.40, w: 20, lbl: 'O–H / C–O', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تداخل انحناء O–H مع تمدّد C–O.' },
        { wn: 1290, a: 0.60, w: 22, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O المميز للأحماض الكربوكسيلية.' },
        { wn: 935,  a: 0.36, w: 36, lbl: 'O–H bend', int: 'متوسطة', shape: 'عريضة', desc: 'انحناء O–H خارج المستوى في ثنائيات الحمض.' }
      ]
    },
    ethylacetate: {
      name: 'إيثيل أسيتات (Ethyl Acetate)',
      formula: 'CH₃COOC₂H₅',
      family: 'إستر',
      summary: 'كربونيل أعلى تردداً قليلاً (~1740 cm⁻¹) من الكيتون والألدهيد، مع حزمتي C–O قويتين عند ~1240 و1050 cm⁻¹.',
      peaks: [
        { wn: 2985, a: 0.38, w: 20, lbl: 'C–H (sp³)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية في مجموعتي الميثيل والإيثيل.' },
        { wn: 2940, a: 0.24, w: 18, lbl: 'C–H (sp³)', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 1740, a: 0.96, w: 16, lbl: 'C=O (إستر)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد كربونيل الإستر (عادة 1735–1750 cm⁻¹).' },
        { wn: 1375, a: 0.38, w: 16, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء CH₃ المجاورة للكربونيل.' },
        { wn: 1240, a: 0.88, w: 22, lbl: 'C–O (أسيلي)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد C–O الأسيلي المرتبط بالكربونيل؛ علامة فارقة للإستر.' },
        { wn: 1050, a: 0.56, w: 20, lbl: 'C–O (ألكوكسي)', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O الثاني في الإستر.' }
      ]
    },
    acetonitrile: {
      name: 'أسيتونيتريل (Acetonitrile)',
      formula: 'CH₃CN',
      family: 'نيتريل',
      summary: 'يمتلك قمة حادة فريدة في المنطقة الهادئة (2210–2260 cm⁻¹) للرابطة الثلاثية C≡N، ولا يظهر فيه C=O أو O–H.',
      peaks: [
        { wn: 3002, a: 0.24, w: 18, lbl: 'C–H', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد غير متماثل لـ C–H.' },
        { wn: 2945, a: 0.30, w: 18, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لـ C–H في مجموعة CH₃.' },
        { wn: 2253, a: 0.58, w: 12, lbl: 'C≡N', int: 'متوسطة–قوية', shape: 'حادة جداً', desc: 'تمدّد الرابطة الثلاثية C≡N في المنطقة الفارغة 2100–2260 cm⁻¹.' },
        { wn: 1445, a: 0.30, w: 18, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء غير متماثل لمجموعة الميثيل.' },
        { wn: 1376, a: 0.38, w: 16, lbl: 'CH₃ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء متماثل لمجموعة الميثيل.' },
        { wn: 920,  a: 0.22, w: 16, lbl: 'C–C', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد C–C.' }
      ]
    },
    // New unseen compounds dedicated to Unknown Challenges & Visual Quiz Questions
    butanal: {
      name: 'بوتانال (Butanal)',
      formula: 'C₃H₇CHO',
      family: 'ألدهيد',
      summary: 'يجمع قمة C=O عند ~1725 cm⁻¹ مع قمتي C–H الألدهيدية عند ~2720 و2820 cm⁻¹.',
      peaks: [
        { wn: 2962, a: 0.50, w: 17, lbl: 'C–H (CH₃)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لمجموعة CH₃.' },
        { wn: 2932, a: 0.56, w: 17, lbl: 'C–H (CH₂)', int: 'قوية', shape: 'حادة', desc: 'تمدّد غير متماثل لمجموعات CH₂.' },
        { wn: 2820, a: 0.32, w: 15, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'القمة الأولى لثنائية C–H الألدهيدية.' },
        { wn: 2720, a: 0.28, w: 15, lbl: 'CHO C–H', int: 'متوسطة', shape: 'حادة', desc: 'القمة الثانية لثنائية فيرمي الألدهيدية.' },
        { wn: 1725, a: 0.94, w: 16, lbl: 'C=O (ألدهيد)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد كربونيل الألدهيد.' },
        { wn: 1460, a: 0.30, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 1390, a: 0.26, w: 15, lbl: 'CHO bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H الألدهيدية.' }
      ]
    },
    propionitrile: {
      name: 'بروبيونيتريل (Propionitrile)',
      formula: 'CH₃CH₂CN',
      family: 'نيتريل',
      summary: 'قمة حادة بارزة للرابطة الثلاثية C≡N عند ~2250 cm⁻¹ دون O–H أو C=O.',
      peaks: [
        { wn: 2985, a: 0.40, w: 17, lbl: 'C–H (CH₃)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H في مجموعة الإيثيل.' },
        { wn: 2945, a: 0.36, w: 17, lbl: 'C–H (CH₂)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 2885, a: 0.26, w: 16, lbl: 'C–H (sym)', int: 'ضعيفة–متوسطة', shape: 'حادة', desc: 'تمدّد متماثل لـ C–H.' },
        { wn: 2250, a: 0.62, w: 12, lbl: 'C≡N', int: 'متوسطة–قوية', shape: 'حادة جداً', desc: 'تمدّد الرابطة الثلاثية C≡N.' },
        { wn: 1460, a: 0.34, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 1425, a: 0.28, w: 16, lbl: 'CH₂ adj CN', int: 'متوسطة', shape: 'حادة', desc: 'انحناء CH₂ المجاورة لمجموعة CN.' }
      ]
    },
    butanoic: {
      name: 'حمض البيوتانويك (Butanoic Acid)',
      formula: 'C₃H₇COOH',
      family: 'حمض كربوكسيلي',
      summary: 'حزمة O–H شديدة العرض (2500–3300 cm⁻¹) تتداخل مع C–H، مع C=O قوية عند ~1710 cm⁻¹ وC–O عند ~1285 cm⁻¹.',
      peaks: [
        { wn: 2965, a: 0.36, w: 18, lbl: 'C–H (sp³)', int: 'متداخلة', shape: 'حادة', desc: 'تمدّد C–H للسلسلة الأليفاتية يبرز فوق O–H العريضة.' },
        { wn: 2930, a: 0.60, w: 280, lbl: 'O–H (حمض)', int: 'قوية', shape: 'عريضة جداً', desc: 'تمدّد O–H لثنائيات الحمض الكربوكسيلي (2500–3300 cm⁻¹).' },
        { wn: 1710, a: 0.96, w: 17, lbl: 'C=O (حمض)', int: 'قوية جداً', shape: 'حادة', desc: 'كربونيل الحمض الكربوكسيلي.' },
        { wn: 1415, a: 0.42, w: 18, lbl: 'O–H / C–O', int: 'متوسطة–قوية', shape: 'حادة', desc: 'انحناء O–H مقترن بـ C–O.' },
        { wn: 1285, a: 0.64, w: 22, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O المميز للحمض.' },
        { wn: 935,  a: 0.38, w: 34, lbl: 'O–H bend', int: 'متوسطة', shape: 'عريضة', desc: 'انحناء O–H خارج المستوى.' }
      ]
    },
    butanone: {
      name: '2-بيوتانون (2-Butanone)',
      formula: 'CH₃COCH₂CH₃',
      family: 'كيتون',
      summary: 'كربونيل قوية عند ~1716 cm⁻¹ بلا O–H وبلا ثنائية الألدهيد عند 2720/2820 cm⁻¹.',
      peaks: [
        { wn: 2978, a: 0.42, w: 17, lbl: 'C–H (CH₃)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H الأليفاتية.' },
        { wn: 2935, a: 0.38, w: 17, lbl: 'C–H (CH₂)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 1716, a: 0.96, w: 15, lbl: 'C=O (كيتون)', int: 'قوية جداً', shape: 'حادة', desc: 'تمدّد كربونيل الكيتون.' },
        { wn: 1415, a: 0.34, w: 17, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء CH₂.' },
        { wn: 1365, a: 0.50, w: 16, lbl: 'CH₃ bend', int: 'قوية', shape: 'حادة', desc: 'انحناء CH₃ المجاورة لـ C=O.' },
        { wn: 1170, a: 0.48, w: 18, lbl: 'C–C–C', int: 'متوسطة–قوية', shape: 'حادة', desc: 'تمدّد هيكلي للكيتون.' }
      ]
    },
    butanol: {
      name: '1-بيوتانول (1-Butanol)',
      formula: 'C₄H₉OH',
      family: 'كحول',
      summary: 'حزمة O–H عريضة ملساء قرب 3340 cm⁻¹ مع تمدّد C–H أليفاتي وقمة C–O قوية قرب 1050 cm⁻¹.',
      peaks: [
        { wn: 3340, a: 0.72, w: 155, lbl: 'O–H (كحول)', int: 'قوية', shape: 'عريضة ملساء', desc: 'تمدّد O–H المرتبطة هيدروجينياً.' },
        { wn: 2960, a: 0.52, w: 17, lbl: 'C–H (CH₃)', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 2932, a: 0.62, w: 17, lbl: 'C–H (CH₂)', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–H.' },
        { wn: 2875, a: 0.42, w: 17, lbl: 'C–H (sym)', int: 'متوسطة', shape: 'حادة', desc: 'تمدّد متماثل.' },
        { wn: 1465, a: 0.30, w: 16, lbl: 'CH₂ bend', int: 'متوسطة', shape: 'حادة', desc: 'انحناء C–H.' },
        { wn: 1055, a: 0.70, w: 20, lbl: 'C–O', int: 'قوية', shape: 'حادة', desc: 'تمدّد C–O في الكحول الأولي.' }
      ]
    }
  };

  const UNITS = [
    {
      id: 'u1', st: 0, type: 'learn', spec: 'hexane',
      title: 'تشريح طيف IR',
      intro: [
        'يُقرأ المحور الأفقي في أطياف IR من اليسار إلى اليمين بقيم متناقصة للرقم الموجي (4000 ← 500 cm⁻¹)، أما المحور الرأسي فيمثل النسبة المئوية للنفاذية (%T)؛ لذا تتجه القمم للأسفل.',
        'نُقسّم الطيف عملياً إلى منطقتين: منطقة المجموعات الوظيفية (4000–1500 cm⁻¹) وهي الأسهل للتشخيص، ومنطقة البصمة (1500–500 cm⁻¹) المعقدة والمميزة لكل مركّب.'
      ],
      tip: 'جرّب أزرار التكبير (3700–2500) لترى كيف تتميّز قمم C–H الثلاث عند 2955 و2925 و2860 cm⁻¹ بوضوح.'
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
      title: 'منطقة تمدّد O–H وC–H (2700–3600)',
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
        'لكن وجود قمة C=O عند ~1715–1740 cm⁻¹ لا يحدد العائلة وحده؛ علينا البحث عن قمم مساعدة (O–H، أو قمتا C–H الألدهيدية، أو قمم C–O).'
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
        'في الحمض الكربوكسيلي تمتد O–H بعرض هائل (2500–3300 cm⁻¹) فتغطي منطقة C–H، وتظهر معها قمة C=O قوية جداً قرب 1710 cm⁻¹.'
      ],
      tip: 'بدّل بين الإيثانول وحمض الخليك أو اعرضهما معاً للمقارنة المباشرة.'
    },
    {
      id: 'u8', st: 2, type: 'compare', specs: ['acetone', 'propanal', 'ethylacetate'],
      title: 'مقارنة 2: كيتون أم ألدهيد أم إستر؟',
      intro: [
        'عندما ترى قمة C=O قوية بين 1710 و1750 cm⁻¹ بلا حزمة O–H عريضة، اسأل نفسك سؤالين بالترتيب:',
        '1) هل توجد قمتا C–H الألدهيدية عند ~2720 و2820 cm⁻¹؟ نعم = ألدهيد. 2) إن لم توجد، هل تظهر حزمتا C–O قويتان (1050–1300) مع C=O قرب 1740؟ نعم = إستر، وإلا فأغلب الظن كيتون.'
      ],
      tip: 'بدّل بين المركّبات الثلاثة وقارن منطقتَي 2850–2650 و1300–1000 cm⁻¹.'
    },
    {
      id: 'u9', st: 3, type: 'unknown',
      title: 'تحدّي 3 مركّبات مجهولة جديدة',
      intro: [
        'أمامك 3 أطياف لمركّبات جديدة لم تظهر في الدروس السابقة. اضغط على القمم المهمة لقراءة موقعها، ثم حدّد العائلة الوظيفية الصحيحة.',
        'تذكّر: ابحث أولاً عن O–H، ثم C=O، ثم C≡N، ثم موقع C–H مقارنة بحاجز 3000 cm⁻¹.'
      ],
      cases: [
        {
          label: 'المجهول A',
          spec: 'butanal',
          hint: 'ابدأ بمنطقة الكربونيل ثم قارن الإشارات المجاورة لـ C–H الأليفاتية.',
          options: ['كيتون', 'ألدهيد', 'حمض كربوكسيلي', 'إستر'],
          answer: 1,
          explain: 'وجود C=O عند 1725 cm⁻¹ مع قمتَي فيرمي عند 2720 و2820 cm⁻¹ يؤكد أنه ألدهيد (بوتانال).'
        },
        {
          label: 'المجهول B',
          spec: 'propionitrile',
          hint: 'تفحّص المنطقة الهادئة بين 2000 و2600 cm⁻¹.',
          options: ['ألكين', 'كحول', 'نيتريل', 'ألكان'],
          answer: 2,
          explain: 'القمة الحادة عند ~2250 cm⁻¹ هي البصمة المميزة للرابطة الثلاثية C≡N (بروبيونيتريل).'
        },
        {
          label: 'المجهول C',
          spec: 'butanoic',
          hint: 'انظر معاً إلى عرض الامتصاص في أعلى الطيف وما يوجد قرب 1710 cm⁻¹.',
          options: ['كحول', 'كيتون', 'حمض كربوكسيلي', 'إستر'],
          answer: 2,
          explain: 'الاقتران بين O–H شديدة العرض المتداخلة مع C–H وقمة C=O عند 1710 cm⁻¹ يدل على حمض كربوكسيلي (حمض البيوتانويك).'
        }
      ]
    },
    {
      id: 'u10', st: 3, type: 'quiz',
      title: 'الاختبار الختامي (10 أسئلة)',
      intro: [
        'اختبر قدرتك على قراءة أطياف IR (يتضمن سؤالين بطيف بصري مباشر). يتم خلط ترتيب الخيارات في كل مرة، وتحتاج 8 من 10 إجابات صحيحة (80%) للاجتياز.'
      ],
      questions: [
        { q: 'ماذا يُمثّل المحور الأفقي في طيف IR التقليدي؟', o: ['الطول الموجي (nm)', 'الرقم الموجي (cm⁻¹)', 'الإزاحة الكيميائية (ppm)'], c: 1 },
        { q: 'أي منطقة أسهل مباشرةً لتشخيص المجموعات الوظيفية؟', o: ['4000–1500 cm⁻¹', '1500–500 cm⁻¹', '500–100 cm⁻¹'], c: 0 },
        { q: 'ما سبب اتساع حزمة O–H في طيف الكحول؟', o: ['الرابطة المزدوجة', 'الروابط الهيدروجينية', 'زيادة الكتلة المولية'], c: 1 },
        { q: 'أي عائلة تُرجّح لقمة C=O حادة (~1715) بلا O–H وبلا 2720/2820؟', o: ['كحول أولي', 'كيتون مشبع', 'نيتريل خطي'], c: 1 },
        { q: 'أي علامة تميّز الألدهيد عن الكيتون؟', o: ['قمتا 2720 و2820', 'قمة حادة عند 2250', 'حزمة عريضة عند 3400'], c: 0 },
        { q: 'أين تظهر قمة تمدّد الرابطة الثلاثية C≡N عادةً؟', o: ['1680–1750 cm⁻¹', '2210–2260 cm⁻¹', '3200–3550 cm⁻¹'], c: 1 },
        { q: 'ما أبرز فرق بين O–H الحمضية وO–H الكحولية؟', o: ['الحمضية أعرض مع C=O', 'الكحولية أعرض مع C=O', 'الحمضية دون 1500 فقط'], c: 0 },
        { q: 'قمة C–H فوق 3000 cm⁻¹ مع قمة قرب 1640 cm⁻¹ تدل على:', o: ['ألكان مشبع', 'ألكين غير مشبع', 'إستر أليفاتي'], c: 1 },
        { q: 'انظر إلى الطيف التالي: ما العائلة الوظيفية الأرجح لهذا المركّب؟', spec: 'butanone', o: ['كحول أولي', 'كيتون مشبع', 'حمض كربوكسيلي'], c: 1 },
        { q: 'انظر إلى الطيف التالي: ما العائلة الوظيفية الأرجح لهذا المركّب؟', spec: 'butanol', o: ['كحول مشبع', 'نيتريل خطي', 'إستر أليفاتي'], c: 0 }
      ]
    }
  ];

  // BiDi isolation helper for Arabic/English inline harmony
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

  // Beer–Lambert model: sum absorbance A, then T = 100 * 10^(-A)
  function transmittanceAt(spec, wn) {
    let A = 0.008; // slight baseline offset (~98.2% T)
    for (const p of spec.peaks) {
      const dx = (wn - p.wn) / p.w;
      const g = Math.exp(-0.5 * dx * dx);
      const l = 1 / (1 + dx * dx);
      A += p.a * (0.68 * g + 0.32 * l);
    }
    return 100 * Math.pow(10, -A);
  }
  function buildCurvePoints(spec, minWn, maxWn, samples) {
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const wn = maxWn - (i / samples) * (maxWn - minWn);
      pts.push([wn, transmittanceAt(spec, wn)]);
    }
    return pts;
  }

  // Deterministic/fresh Fisher-Yates shuffle
  function shuffleOrder(len) {
    const arr = Array.from({ length: len }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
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
  let quizOrders = null;
  let pendingFocusKey = null;

  // Theme auto-detection via MutationObserver ONLY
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
    quizOrders = null;
    loadUnit(0);
  });

  function updateShell() {
    const doneCount = UNITS.filter((u) => isPassed(u.id)).length;
    progTxt.textContent = bidi(`الوحدات المنجزة: ${doneCount} / ${UNITS.length}`);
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

  // Compact read-only mini spectrum SVG (used inside visual quiz questions)
  function renderMiniSpectrum(container, specKey) {
    const W = 680, H = 190;
    const padL = 40, padR = 14, padT = 14, padB = 32;
    const pW = W - padL - padR;
    const pH = H - padT - padB;
    const xOf = (wn) => padL + ((4000 - wn) / 3500) * pW;
    const yOf = (T) => padT + ((100 - T) / 100) * pH;
    const wrap = el('div', 'dqi-svg-wrap', container);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'dqi-svg', role: 'img', 'aria-label': 'طيف IR لسؤال الاختبار' }, wrap);
    [100, 60, 20].forEach((T) => {
      const y = yOf(T);
      svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: 'dqi-grid' }, svg);
      svgEl('text', { x: padL - 5, y: y + 4, 'text-anchor': 'end', class: 'dqi-ax-tx' }, svg, String(T));
    });
    for (let wn = 4000; wn >= 500; wn -= 500) {
      const x = xOf(wn);
      svgEl('line', { x1: x, y1: padT, x2: x, y2: H - padB, class: 'dqi-grid' }, svg);
      svgEl('text', { x, y: H - padB + 14, 'text-anchor': 'middle', class: 'dqi-ax-tx' }, svg, String(wn));
    }
    svgEl('line', { x1: xOf(3000), y1: padT, x2: xOf(3000), y2: H - padB, class: 'dqi-ref3k' }, svg);
    svgEl('text', { x: padL + pW / 2, y: H - 4, 'text-anchor': 'middle', direction: 'rtl', 'unicode-bidi': 'plaintext', class: 'dqi-ax-lbl' }, svg, 'الرقم الموجي (\u2066cm⁻¹\u2069)');
    const pts = buildCurvePoints(SPECTRA[specKey], 500, 4000, 260);
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p[0]).toFixed(1)} ${yOf(p[1]).toFixed(1)}`).join(' ');
    svgEl('path', { d, class: 'dqi-curve dqi-c0' }, svg);
  }

  // Interactive SVG Spectrum Plotter
  function renderSpectrumWidget(container, specKeys, opts) {
    const hideNames = Boolean(opts && opts.hideNames);
    const maxWn = zoom[0];
    const minWn = zoom[1];
    const W = 680, H = 266;
    const padL = 44, padR = 16, padT = 26, padB = 38;
    const pW = W - padL - padR;
    const pH = H - padT - padB;

    const xOf = (wn) => padL + ((maxWn - wn) / (maxWn - minWn)) * pW;
    const yOf = (T) => padT + ((100 - T) / 100) * pH;

    // Controls strip
    const ctl = el('div', 'dqi-ctl', container);
    const zooms = [
      { key: 'z-full', label: 'الطيف الكامل (4000–500)', range: [4000, 500] },
      { key: 'z-high', label: 'تكبير (3700–2500)', range: [3700, 2500] },
      { key: 'z-mid',  label: 'تكبير (1850–900)', range: [1850, 900] }
    ];
    zooms.forEach((z) => {
      const b = el('button', 'dqi-chip' + (zoom[0] === z.range[0] && zoom[1] === z.range[1] ? ' dqi-on' : ''), ctl, z.label);
      b.type = 'button';
      b.setAttribute('data-fkey', z.key);
      b.addEventListener('click', () => { zoom = z.range; pendingFocusKey = z.key; render(); });
    });
    const regBtn = el('button', 'dqi-chip' + (showRegions ? ' dqi-on' : ''), ctl, 'المناطق المرجعية');
    regBtn.type = 'button';
    regBtn.setAttribute('data-fkey', 'reg-toggle');
    regBtn.addEventListener('click', () => { showRegions = !showRegions; pendingFocusKey = 'reg-toggle'; render(); });

    const svgWrap = el('div', 'dqi-svg-wrap', container);
    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'dqi-svg',
      role: 'img',
      'aria-label': hideNames ? 'طيف IR مجهول' : `طيف IR لـ ${SPECTRA[specKeys[0]].name}`
    }, svgWrap);

    if (showRegions) {
      const f1 = Math.max(minWn, Math.min(maxWn, 4000));
      const f2 = Math.max(minWn, Math.min(maxWn, 1500));
      if (f1 > f2) {
        svgEl('rect', { x: xOf(f1), y: padT, width: xOf(f2) - xOf(f1), height: pH, class: 'dqi-reg-func' }, svg);
        svgEl('text', { x: (xOf(f1) + xOf(f2)) / 2, y: padT - 7, 'text-anchor': 'middle', class: 'dqi-reg-tx' }, svg, 'منطقة المجموعات الوظيفية');
      }
      const p1 = Math.max(minWn, Math.min(maxWn, 1500));
      const p2 = Math.max(minWn, Math.min(maxWn, 500));
      if (p1 > p2) {
        svgEl('rect', { x: xOf(p1), y: padT, width: xOf(p2) - xOf(p1), height: pH, class: 'dqi-reg-fp' }, svg);
        svgEl('text', { x: (xOf(p1) + xOf(p2)) / 2, y: padT - 7, 'text-anchor': 'middle', class: 'dqi-reg-tx' }, svg, 'منطقة البصمة');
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

    if (3000 <= maxWn && 3000 >= minWn) {
      const x3 = xOf(3000);
      svgEl('line', { x1: x3, y1: padT, x2: x3, y2: H - padB, class: 'dqi-ref3k' }, svg);
    }

    // Axes labels (RTL safe)
    svgEl('text', { x: padL + pW / 2, y: H - 6, 'text-anchor': 'middle', direction: 'rtl', 'unicode-bidi': 'plaintext', class: 'dqi-ax-lbl' }, svg, 'الرقم الموجي (\u2066cm⁻¹\u2069)');
    svgEl('text', { x: 14, y: padT + pH / 2, 'text-anchor': 'middle', transform: `rotate(-90 14 ${padT + pH / 2})`, class: 'dqi-ax-lbl' }, svg, '% النفاذية');

    // Curves (high resolution so sharp peaks hit their exact minimum)
    const colors = ['dqi-c0', 'dqi-c1', 'dqi-c2'];
    specKeys.forEach((key, idx) => {
      const pts = buildCurvePoints(SPECTRA[key], minWn, maxWn, 360);
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p[0]).toFixed(1)} ${yOf(p[1]).toFixed(1)}`).join(' ');
      svgEl('path', { d, class: `dqi-curve ${colors[idx % colors.length]}` }, svg);
    });

    // Peak markers snapped EXACTLY onto transmittanceAt(spec, p.wn)
    const infoBox = el('div', 'dqi-info', container);
    if (specKeys.length === 1) {
      const spec = SPECTRA[specKeys[0]];
      const visiblePeaks = spec.peaks.filter((p) => p.wn <= maxWn && p.wn >= minWn);

      const chipRow = el('div', 'dqi-chips', container);
      visiblePeaks.forEach((p) => {
        const px = xOf(p.wn);
        const py = yOf(transmittanceAt(spec, p.wn));
        const fkey = `pk-${specKeys[0]}-${p.wn}`;
        const isSel = selectedPeak && selectedPeak.wn === p.wn && selectedPeak.spec === specKeys[0];
        const dot = svgEl('circle', {
          cx: px.toFixed(1), cy: py.toFixed(1), r: isSel ? 7 : 5,
          class: 'dqi-dot' + (isSel ? ' dqi-dot-on' : '')
        }, svg);
        dot.addEventListener('click', () => {
          selectedPeak = { spec: specKeys[0], wn: p.wn, data: p };
          pendingFocusKey = fkey;
          render();
        });

        const label = hideNames ? `\u2066~${p.wn} cm⁻¹\u2069` : `\u2066${p.wn} cm⁻¹ · ${p.lbl}\u2069`;
        const cb = el('button', 'dqi-chip' + (isSel ? ' dqi-on' : ''), chipRow, label);
        cb.type = 'button';
        cb.setAttribute('data-fkey', fkey);
        cb.addEventListener('click', () => {
          selectedPeak = { spec: specKeys[0], wn: p.wn, data: p };
          pendingFocusKey = fkey;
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
    navSum.textContent = bidi(`${cur + 1}/${UNITS.length} — ${u.title}`);
    body.innerHTML = '';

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
      bothBtn.setAttribute('data-fkey', 'cmp-both');
      bothBtn.addEventListener('click', () => { cmpActive = 'both'; selectedPeak = null; pendingFocusKey = 'cmp-both'; render(); });
      u.specs.forEach((k) => {
        const b = el('button', 'dqi-chip' + (cmpActive === k ? ' dqi-on' : ''), toggle, SPECTRA[k].name);
        b.type = 'button';
        b.setAttribute('data-fkey', `cmp-${k}`);
        b.addEventListener('click', () => { cmpActive = k; selectedPeak = null; pendingFocusKey = `cmp-${k}`; render(); });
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
        const fkey = `unk-${idx}`;
        const b = el('button', 'dqi-chip' + (idx === unkIdx ? ' dqi-on' : ''), tabs,
          cs.label + (unkDone[idx] ? ' ✓' : ''));
        b.type = 'button';
        b.setAttribute('data-fkey', fkey);
        b.addEventListener('click', () => {
          unkIdx = idx; selectedPeak = null; zoom = [4000, 500]; pendingFocusKey = fkey; render();
        });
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
            msg.textContent = bidi(`✓ صحيح! ${cs.explain}`);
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
        msg.textContent = bidi(`✓ ${cs.explain}`);
      }
      if (cur < UNITS.length - 1) {
        const nav = el('div', 'dqi-ctl', body);
        const next = el('button', 'dqi-b dqi-sec', nav, 'الانتقال إلى الاختبار الختامي ←');
        next.type = 'button';
        next.addEventListener('click', () => loadUnit(cur + 1));
      }
    } else if (u.type === 'quiz') {
      if (!quizOrders || quizOrders.length !== u.questions.length) {
        quizOrders = u.questions.map((q) => shuffleOrder(q.o.length));
      }
      const ans = [];
      const boxes = [];
      u.questions.forEach((q, qi) => {
        const bx = el('div', 'dqi-qb', body);
        el('p', 'dqi-qt', bx, `${qi + 1}) ${q.q}`);
        if (q.spec) renderMiniSpectrum(bx, q.spec);
        const order = quizOrders[qi];
        order.forEach((origIdx) => {
          const b = el('button', 'dqi-b dqi-o', bx, q.o[origIdx]);
          b.type = 'button';
          b.setAttribute('data-orig', String(origIdx));
          b.addEventListener('click', () => {
            ans[qi] = origIdx;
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
      const ctl = el('div', 'dqi-ctl', body);
      const go = el('button', 'dqi-b', ctl, 'تحقق من الإجابات');
      go.type = 'button';
      go.addEventListener('click', () => {
        let score = 0;
        u.questions.forEach((q, i) => {
          const ok = ans[i] === q.c;
          if (ok) score++;
          boxes[i].bx.querySelectorAll('.dqi-o').forEach((x) => {
            const orig = Number(x.getAttribute('data-orig'));
            x.classList.remove('dqi-right', 'dqi-wrong');
            if (ans[i] === orig) x.classList.add(ok ? 'dqi-right' : 'dqi-wrong');
          });
          boxes[i].note.className = 'dqi-note ' + (ok ? 'ok' : 'er');
          boxes[i].note.textContent = ans[i] === undefined ? 'لم تجب عن هذا السؤال.' : (ok ? '✓ صحيحة' : '✗ غير صحيحة');
        });
        const passed = score / u.questions.length >= PASS;
        res.className = 'dqi-msg ' + (passed ? 'ok' : 'er');
        res.textContent = bidi(`${score} / ${u.questions.length} — ` +
          (passed ? 'ممتاز! اجتزت اختبار دورة قراءة وتفسير أطياف IR.' : 'لم تبلغ حد الاجتياز (80%) بعد. راجع الوحدات وأعد المحاولة.'));
        if (passed) { save(PK + u.id, 'pass'); updateShell(); }
      });
      const reshuf = el('button', 'dqi-b dqi-sec', ctl, 'إعادة ترتيب الأسئلة');
      reshuf.type = 'button';
      reshuf.addEventListener('click', () => { quizOrders = null; render(); });
    }

    el('p', 'dqi-disc', body, 'ملاحظة علمية: المنحنيات المعروضة أطياف تعليمية مبنية على القمم المرجعية القياسية بنموذج بير–لامبرت لتبسيط التدريب، وليست ملفات خاماً مسجلة من جهاز بعينه.');

    // Restore keyboard focus cleanly after re-render
    if (pendingFocusKey) {
      const target = body.querySelector(`[data-fkey="${pendingFocusKey}"]`);
      pendingFocusKey = null;
      if (target) { try { target.focus(); } catch (e) {} }
    }
  }

  function loadUnit(i) {
    cur = i;
    stage = UNITS[i].st;
    selectedPeak = null;
    zoom = [4000, 500];
    cmpActive = 'both';
    navDetails.open = false;
    pendingFocusKey = null;
    if (UNITS[i].type === 'quiz') quizOrders = null;
    updateShell();
    render();
  }

  loadUnit(0);
})();
