/* s2std.js — توحيد دروس «محرك الفصل الدراسي الثاني» مع طريقة دروس الفصل الخامس:
   ١) شريط «🎯 الاستراتيجية المطبقة» في رأس كل محطة، يُشتق من نوع أنشطتها (تجربة، مفردات، أسئلة…).
   ٢) «🧠 تحقّق من فهمك» بأسئلة الدرس نفسه (اختيار من متعدد، صح وخطأ، أكمل الفراغ) مرتبطةً بأهدافه،
      مع مؤشر تحقق كل هدف (يعمل مع gq.js). */
(function () {
  "use strict";
  if (window.__s2std) return; window.__s2std = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩';
  function $(s, r) { return (r || D).querySelector(s); }
  var gm = (location.pathname.match(/\/g(\d)/) || [])[1];
  var GRADE = { '7': '١', '8': '٢', '9': '٣' }[gm] || '';

  /* نوع النشاط ← الاستراتيجية (مرتبة حسب الأولوية) */
  var ST = [
    ['exp', '🔬 التعلم بالاستقصاء'], ['sim', '🧪 التعلم بالتجريب (المختبر الافتراضي)'], ['poe', '🔮 توقّع، لاحظ، فسّر'], ['hero', '🔮 توقّع، لاحظ، فسّر'],
    ['detective', '🕵 المحقق العلمي (التعلم بالاكتشاف)'], ['mystery', '🕵 اللغز العلمي (التعلم بالاكتشاف)'], ['tps', '👥 فكّر، زاوج، شارك'], ['vocab', '🔲 نموذج فراير'], ['match', '🃏 البطاقات المتطابقة'],
    ['memory', '🧠 استدعاء الخبرات السابقة'], ['tf', '📋 توجيه القراءة (موافق/غير موافق)'], ['goals', '🎯 خريطة الأهداف'],
    ['calc', '🧮 حل المشكلات'], ['cmap', '🗺 خريطة المفاهيم'], ['order', '🔢 الترتيب والتسلسل'], ['sort', '🗂 التصنيف'],
    ['uno', '🏆 التعلم باللعب (المسابقات)'], ['challenge', '🏆 التعلم باللعب (المسابقات)'], ['exit', '🚪 بطاقة الخروج'], ['achieve', '🏅 التعزيز الإيجابي'],
    ['mcq', '🔢 الرؤوس المرقمة'], ['fill', '✍ أكمل الفراغ'], ['book', '📖 القراءة الموجّهة']
  ];
  function stratsOf(stage) {
    var types = {}; (stage.blocks || []).forEach(function (b) { types[b.t] = 1; });
    var out = [];
    ST.forEach(function (p) { if (types[p[0]] && out.indexOf(p[1]) < 0 && out.length < 2) out.push(p[1]); });
    if (!out.length) out.push('💬 المناقشة الموجّهة');
    return out;
  }
  function stageByTitle(t) {
    var L = window.LESSON; if (!L) return null;
    t = (t || '').trim();
    for (var i = 0; i < L.stages.length; i++) if ((L.stages[i].title || '').trim() === t) return L.stages[i];
    for (i = 0; i < L.stages.length; i++) if (t && (L.stages[i].title || '').indexOf(t.slice(0, 18)) === 0) return L.stages[i];
    return null;
  }
  function banner() {
    var sh = $('#stage .sh'); if (!sh) return;
    var h = $('h1', sh), st = stageByTitle(h ? h.textContent : ''); if (!st) return;
    var key = st.title, old = $('.stgs', sh);
    if (old && old.dataset.k === key) return;
    if (old) old.remove();
    var b = D.createElement('span'); b.className = 'stgs'; b.dataset.k = key;
    b.innerHTML = stratsOf(st).map(function (s) { return '<span class="stg">' + s + '</span>'; }).join('');
    if (h) h.insertAdjacentElement('afterend', b); else sh.appendChild(b);
  }
  var css = D.createElement('style');
  css.textContent = '#stage .sh{flex-wrap:wrap;row-gap:6px}#stage .sh .stgs{font-size:17px;margin-inline-start:10px}#stage .sh .stg{padding:3px 12px;border-radius:999px;white-space:nowrap}';
  D.head.appendChild(css);
  var t = 0;
  /* مهلة ثابتة لا تُعاد مع كل تغيير: الرسوم المتحركة تغيّر الصفحة باستمرار فكان الشريط لا يظهر في محطات المختبر */
  new MutationObserver(function () { if (!t) t = setTimeout(function () { t = 0; banner(); }, 60); }).observe(D.documentElement, { childList: true, subtree: true });
  setTimeout(banner, 400);

  /* ---- بناء أسئلة تحقق الأهداف من أسئلة الدرس نفسه ---- */
  var STOP = ' في من على إلى عن ما ماذا لماذا كيف هل أي أيّ التي الذي الذين هذا هذه ذلك تلك بين عند كل بعض أو ثم قد لا لم لن مع كان تكون يكون يتم وهو وهي هو هي التالية الآتية العبارة العبارات الصحيحة صحيحة يلي مما أكثر أقل تصف توضح تقارن تحدد تتعرف تفسر تميز تشرح تذكر تبين تعرف ';
  function norm(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function toks(s) {
    return norm(s).split(/[^ء-ي0-9A-Za-z]+/).map(function (w) { w = w.replace(/^(و|ف|ب|ل|ك)?(ال)/, ''); if (w.length > 4) w = w.replace(/(ات|ون|ين|ها|هم|يه|ه)$/, ''); return w; })
      .filter(function (w) { return w.length >= 3 && STOP.indexOf(' ' + w + ' ') < 0; });
  }
  function build() {
    var L = window.LESSON; if (!L) return null;
    var goals = [], qs = [];
    L.stages.forEach(function (s) { (s.blocks || []).forEach(function (b) { if (b.t === 'goals' && b.list) goals = b.list.slice(); }); });
    if (!goals.length) return null;
    var gt = goals.map(function (g) { return toks(g); });
    var expl = L.stages.map(function (s, i) { return /الشرح|الاستقصاء|التطبيق/.test(s.title || '') ? i : -1; }).filter(function (i) { return i >= 0; });
    function assign(text, si) {
      var tk = toks(text), best = -1, bs = 0;
      gt.forEach(function (g, i) { var sc = 0; g.forEach(function (w) { tk.forEach(function (x) { if (x === w) sc += 2; else if (x.length > 3 && w.length > 3 && (x.indexOf(w) === 0 || w.indexOf(x) === 0)) sc += 1; }); }); if (sc > bs) { bs = sc; best = i; } });
      if (best < 0) { var p = expl.indexOf(si); best = p >= 0 ? Math.min(goals.length - 1, Math.floor(p * goals.length / Math.max(1, expl.length))) : Math.floor(si / L.stages.length * goals.length); }
      return best + 1;
    }
    function clean(s) { return String(s || '').replace(/^[\s٠-٩0-9]+[.\-)]\s*/, '').trim(); }
    L.stages.forEach(function (s, si) {
      (s.blocks || []).forEach(function (b) {
        if (b.t === 'mcq' && b.q && b.o && b.o.length >= 2 && typeof b.a === 'number') qs.push({ g: assign(b.q + ' ' + b.o[b.a] + ' ' + (b.why || ''), si), q: b.q, o: b.o.slice(), a: b.a, x: b.why || '' });
        if (b.t === 'tf' && b.items) b.items.forEach(function (it) { if (!it.s) return; qs.push({ g: assign(it.s + ' ' + (it.fix || ''), si), q: 'صح أم خطأ: ' + clean(it.s), o: ['صح', 'خطأ'], a: it.ans ? 0 : 1, x: it.fix || '' }); });
        if (b.t === 'fill' && b.items && b.answers) {
          var pool = b.answers.concat(b.extra || []);
          b.items.forEach(function (it, k) {
            var ans = b.answers[k]; if (!ans) return;
            var opts = [ans].concat(pool.filter(function (x) { return x !== ans; }).slice(0, 3));
            if (opts.length < 3) return;
            qs.push({ g: assign(it + ' ' + ans, si), q: 'أكمل: ' + it.replace('___', '……'), o: opts, a: 0, x: '' });
          });
        }
      });
    });
    (window.GOALQ_EXTRA || []).forEach(function (q) { qs.push(q); });
    /* ربط مصحَّح يدويًّا لكل سؤال بهدفه (يتقدّم على المطابقة التلقائية بالكلمات) */
    var MAP = window.GOALQ_MAP || {};
    qs = qs.filter(function (q) { if (!Object.prototype.hasOwnProperty.call(MAP, q.q)) return true; if (!MAP[q.q]) return false; q.g = MAP[q.q]; return true; });
    return { key: 'goalq-' + (L.id || location.pathname), title: L.title, goals: goals, qs: qs };
  }
  if (!window.GOALQ && !window.S2BANNER) window.GOALQ = { grade: GRADE, mount: 'header.top', build: build };
})();
