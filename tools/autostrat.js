/* autostrat.js — شريط «🎯 الاستراتيجية المطبقة» للمحركات التي ليس فيها بيانات استراتيجيات:
   يحدد الاستراتيجية من نوع الشريحة (عنوانها ومحتواها: تجربة، مفردات، أسئلة، مسابقة…)
   ويضعها تحت عنوان الشريحة المعروضة. الإعداد: window.AUTOSTRAT = {slide:'محدد الشريحة الظاهرة', head:'محدد العنوان'} */
(function () {
  "use strict";
  if (window.__autostrat) return; window.__autostrat = 1;
  var C = window.AUTOSTRAT || {}, D = document;
  var SLIDE = C.slide || '.pg.on,.slide.on,.slide.active,section.on', HEAD = C.head || 'h1,h2';
  var RULES = [
    [/تجرب|مختبر|محاكا|استقصا|نشاط عملي|جرّب/, '🧪 التعلم بالتجريب (المختبر الافتراضي)'],
    [/لغز|تحقيق|محقق/, '🕵 اللغز العلمي (التعلم بالاكتشاف)'],
    [/توقع|توقّع/, '🔮 توقّع، لاحظ، فسّر'],
    [/مفرد|مصطلح/, '🔲 نموذج فراير'],
    [/هدف|أهداف/, '🎯 خريطة الأهداف'],
    [/تهيئة|الخبرات|مراجعة المفردات|ماذا نعرف|قبل القراءة/, '🧠 استدعاء الخبرات السابقة (KWL)'],
    [/قصة|تاريخ|اكتشاف|العالم |العلماء|آلة الزمن/, '📖 القصة العلمية'],
    [/نموذج|بناء|ابن |سلم|مجسم/, '🧩 التعلم بالنمذجة'],
    [/مربع بانيت|احسب|مسأل|تطبيق/, '🧮 حل المشكلات'],
    [/قارن|مقارنة|الفرق بين/, '⚖ المقارنة (المنظم التخطيطي)'],
    [/رتّب|ترتيب|أطوار|مراحل|خطوات/, '🔢 الترتيب والتسلسل'],
    [/صنّف|تصنيف/, '🗂 التصنيف'],
    [/مسابق|تحدّ|تحدي|سباق|لعبة|من سيربح/, '🏆 التعلم باللعب (المسابقات)'],
    [/اختبر|تقويم|أسئلة|سؤال|تحقق|قيّم/, '🔢 الرؤوس المرقمة'],
    [/ملخص|خلاصة|خريطة المفاهيم|الفكرة الرئيسة/, '🗺 خريطة المفاهيم'],
    [/الخروج|ختام/, '🚪 بطاقة الخروج'],
    [/صورة|شاهد|لاحظ|مشهد/, '👁 القراءة البصرية للصور']
  ];
  function pick(text) {
    var out = [];
    RULES.forEach(function (r) { if (out.length < 2 && r[0].test(text) && out.indexOf(r[1]) < 0) out.push(r[1]); });
    if (!out.length) out.push('💬 المناقشة الموجّهة');
    return out;
  }
  function run() {
    var s = D.querySelector(SLIDE); if (!s) return;
    var h = s.querySelector(HEAD); if (!h) return;
    var key = (h.firstChild && h.firstChild.textContent || h.textContent).trim().slice(0, 80);
    var old = s.querySelector('.stgs.auto');
    if (old && old.dataset.k === key) return;
    if (s.querySelector('.stgs:not(.auto)')) return;
    if (old) old.remove();
    var title = key + ' ' + (s.querySelector('.eyebrow,.tag,.kick,small') || { textContent: '' }).textContent;
    var body = (s.textContent || '').slice(0, 600);
    var st = pick(title); if (st[0] === '💬 المناقشة الموجّهة') st = pick(title + ' ' + body);
    var b = D.createElement('div'); b.className = 'stgs auto'; b.dataset.k = key;
    b.innerHTML = st.map(function (x) { return '<span class="stg">' + x + '</span>'; }).join('');
    if (C.inside) { b.style.display = 'inline-flex'; b.style.margin = '0 12px'; b.style.verticalAlign = 'middle'; h.appendChild(b); } else h.insertAdjacentElement('afterend', b);
  }
  var css = D.createElement('style');
  css.textContent = '.stgs.auto{display:flex!important;width:max-content;max-width:100%;margin:6px 0 8px;font-size:' + (C.size || '18px') + '}.stgs.auto{flex-wrap:nowrap!important}.stgs.auto .stg{padding:3px 12px;border-radius:999px;white-space:nowrap}';
  D.head.appendChild(css);
  var t = 0;
  /* مهلة ثابتة: لا تتأخر مع الرسوم المتحركة */
  new MutationObserver(function () { if (!t) t = setTimeout(function () { t = 0; run(); }, 80); }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  setTimeout(run, 500);
})();
