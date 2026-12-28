/* autozoom.js — خط أوضح للطلاب في آخر الفصل:
   يكبّر محتوى الشريحة المعروضة إلى أقصى حد تتسع له الشاشة (حتى ١٫٧ ضعف)،
   ويصغّره قليلًا إذا زاد عن مساحته، فلا يختفي أي جزء ولا تحتاج الشريحة إلى تمرير.
   الإعداد: window.AUTOZOOM = { target: 'العنصر الذي يُكبَّر', box: 'الإطار الذي يجب ألا يتجاوزه', max: 1.7, min: 0.75, skip: 'محددات لا تُكبَّر' } */
(function () {
  "use strict";
  if (window.__autozoom) return; window.__autozoom = 1;
  var C = window.AUTOZOOM || {}, D = document;
  var AVOID = C.avoid || '#kpager,.k1sbar>*,.ctl,.nextbig,#ctl,.bot,.foot,footer.nav,#nextBtn,.hud', MAX = C.max || 1.7, MIN = C.min || (/#stage/.test(String(C.target)) ? 0.68 : 0.75), PAD = C.pad == null ? 6 : C.pad;
  var cur = null, busy = false, t = 0, last = '';
  function $(s, r) { return (r || D).querySelector(s); }
  function target() { var e = typeof C.target === 'function' ? C.target() : $(C.target); return e && e.offsetParent !== null ? e : null; }
  function boxOf(el) { var b = C.box ? (typeof C.box === 'function' ? C.box(el) : (el.closest(C.box) || $(C.box))) : el.parentElement; return b || el.parentElement; }
  function limits(el, box) {
    var br0 = box.getBoundingClientRect(); if (!br0.height) return null;
    var br = { top: br0.top, left: br0.left, right: br0.right, bottom: Math.min(br0.bottom, innerHeight) };
    /* أشرطة الأزرار الثابتة أسفل الشاشة: يجب ألا يختفي المحتوى تحتها */
    D.querySelectorAll(AVOID).forEach(function (a) {
      if (el.contains(a) || a.contains(el) || !a.getClientRects().length) return;
      var cs = getComputedStyle(a); if (cs.visibility === 'hidden' || cs.display === 'none') return;
      var r = a.getBoundingClientRect(); if (r.height < 10 || r.right < br.left || r.left > br.right) return;
      if (r.bottom > br.top && r.bottom < br.top + 150 && r.top <= br.top + 4) { br.top = r.bottom; return; }
      if (r.top < br.top + 120) return;
      if (r.top < br.bottom) br.bottom = r.top;
    });
    return br;
  }
  /* مناطق مرنة (صناديق التصنيف ومناطق الإفلات) تنضغط عند التكبير دون أن «تفيض»: نمنع انضغاطها */
  var FLEX = [];
  /* دروس الفصل الدراسي الثاني: لا تنضغط الرسوم عند التكبير، ولا يُقص نص في بطاقة صغيرة */
  var S2 = /s2-c/.test(location.pathname), MED = [], ZN = 1;
  function medScan(el) { MED = []; if (!S2) return; el.querySelectorAll('svg,canvas,img').forEach(function (e) { if (MED.length > 60 || e.closest('.afig,.ilg') || !e.getClientRects().length || (e.parentElement && e.parentElement.closest('svg'))) return; var h = e.getBoundingClientRect().height; if (h > 24) MED.push([e, h]); }); }
  function flexScan(el) {
    FLEX = [];
    var all = el.querySelectorAll('*'), n = Math.min(all.length, 900);
    for (var i = 0; i < n && FLEX.length < 80; i++) {
      var e = all[i], cs = getComputedStyle(e); if (!e.getClientRects().length) continue;
      if (cs.borderTopStyle === 'dashed' || (parseFloat(cs.flexGrow) > 0 && /(^|[ _-])(bin|bins|drop|zone|slot|bucket|target)([ _-]|$)/i.test(String(e.className)))) {
        var h = e.getBoundingClientRect().height; if (h >= 24) FLEX.push([e, Math.min(h * 0.92, 110)]);
      }
    }
  }
  function squeeze() {
    var p = 0, z = S2 ? Math.min(1, ZN) : 1;
    FLEX.forEach(function (f) { var h = f[0].getBoundingClientRect().height, n = f[1] * z; if (h < n - 1) p = Math.max(p, n - h); });
    MED.forEach(function (f) { var h = f[0].getBoundingClientRect().height, n = f[1] * 0.86 * z; if (h < n) p = Math.max(p, n - h + 2); });
    return p;
  }
  /* مقدار ما يفيض من المحتوى. BASE (إن وُجد) يحفظ ما كان يفيض عند ١٠٠٪ لكل عنصر على حدة،
     فيُطرح فيض الزخارف الثابت ولا يحجب فيضًا حقيقيًا يزداد بالتكبير. */
  var BASE = null, REC = null;
  function put(k, v) { if (REC) { if (v > (REC.get(k) || 0)) REC.set(k, v); return v; } return BASE ? v - (BASE.get(k) || 0) : v; }
  function excess(el, box) {
    var br = limits(el, box); if (!br) return 0;
    var all = el.querySelectorAll('*'), n = Math.min(all.length, 700), ex = 0;
    for (var i = 0; i < n; i++) {
      var e = all[i]; if (!e.getClientRects().length) continue;
      var tag = e.tagName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION') continue; if (e.closest('[data-azfree]')) continue; /* صندوق يضبط مقاسه بنفسه (خطوات الحل): لا يغيّر تكبير الشاشة كلها فلا تقفز مع كل سؤال */
      var r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
      var d = Math.max(r.bottom - (br.bottom - PAD), br.top - r.top, r.right - br.right, br.left - r.left);
      if (d > 0) { var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.visibility !== 'hidden') ex = Math.max(ex, put(e, d)); }
      if (e.clientHeight > (S2 ? 6 : 30) && e.scrollHeight > e.clientHeight + 3 && (e.clientHeight > 30 || getComputedStyle(e).overflowY === 'hidden')) { var cz = getComputedStyle(e), o = cz.overflowY; if (cz.webkitLineClamp && cz.webkitLineClamp !== 'none') o = ''; /* نص مختصر عمدًا بنقاط (…) ليس فيضًا */ if (o === 'hidden' || o === 'auto' || o === 'scroll' || o === 'clip') ex = Math.max(ex, put(e.__azk || (e.__azk = {}), e.scrollHeight - e.clientHeight)); else if (o === 'visible' && /^(DIV|SECTION|ARTICLE|UL|OL|MAIN|ASIDE|FORM)$/.test(tag)) ex = Math.max(ex, put(e.__azk || (e.__azk = {}), e.scrollHeight - e.clientHeight - 6)); }
    }
    var hx = D.documentElement.scrollWidth - innerWidth; if (hx > 2) ex = Math.max(ex, put('hx', hx));
    var bx = box.scrollWidth - box.clientWidth; if (bx > 2) ex = Math.max(ex, put('bx', bx));
    var sh = el.scrollHeight - el.clientHeight; if (sh > 0) ex = Math.max(ex, put('sh', sh));
    var sq = squeeze(); if (sq > 0) ex = Math.max(ex, put('sq', sq));
    return ex;
  }
  function run() {
    var el = target(); if (!el || busy) return;
    /* منصات التجارب ارتفاعها ثابت بالشاشة: يضبطها محرك الدرس نفسه */
    if (S2 && el.querySelector('.pgc:not([hidden]) .labsim,.pgc.labsim:not([hidden])')) { el.style.zoom = 1; el.style.setProperty('--azi', 1); el.dataset.az = '1'; return; }
    /* أثناء حركة دخول الشريحة تكون المقاسات غير نهائية: ننتظر انتهاءها */
    try {
      var an = [];
      for (var a = el; a && a !== D.body; a = a.parentElement) if (a.getAnimations) an = an.concat(a.getAnimations().filter(function (x) { return x.playState === 'running' && x.effect && x.effect.getComputedTiming && isFinite(x.effect.getComputedTiming().endTime); }));
      if (an.length && (run.wait = (run.wait || 0) + 1) < 20) { later(120); return; }
      run.wait = 0;
    } catch (e) { }
    busy = true;
    /* أثناء البحث عن مقدار التكبير تتغير المقاسات مرات كثيرة: نوقف «الانتقالات» مؤقتًا حتى لا تتحرك الحدود والأزرار بعدها (اهتزاز بسيط) */
    if (!D.getElementById('azNoTr')) { var stl = D.createElement('style'); stl.id = 'azNoTr'; stl.textContent = 'html.az-run *,html.az-run *::before,html.az-run *::after{transition:none!important}'; D.head.appendChild(stl); }
    D.documentElement.classList.add('az-run');
    try {
      var box = boxOf(el);
      var SIDES = ['top', 'right', 'bottom', 'left'];
      if (el.__azPad === undefined) { el.__azPad = el.style.padding || ''; el.__azPos = SIDES.map(function (k) { return el.style[k] || ''; }); }
      el.style.padding = el.__azPad; SIDES.forEach(function (k, i) { el.style[k] = el.__azPos[i]; }); el.style.zoom = 1; if (S2) el.style.setProperty('--azi', 1);
      /* التكبير يغيّر الحشوة أيضًا: نثبّتها كما هي حتى لا يصعد المحتوى تحت الشريط العلوي أو ينزل تحت السفلي */
      var cs0 = getComputedStyle(el), P0 = ['Top', 'Right', 'Bottom', 'Left'].map(function (k) { return parseFloat(cs0['padding' + k]) || 0; });
      var pos = cs0.position !== 'static', O0 = SIDES.map(function (k) { var v = cs0[k]; return pos && /px$/.test(v) ? parseFloat(v) : null; });
      /* إطار الشريحة الممتد تحت شريط الأزرار السفلي (أو تحت العلوي): نرفعه/ننزله ليقع في المساحة الظاهرة */
      if (cs0.position === 'absolute' && C.fit !== false) {
        var L = limits(el, box), er = el.getBoundingClientRect();
        if (L && O0[2] !== null && er.bottom > L.bottom + 2 && er.height - (er.bottom - L.bottom) > 200) O0[2] += er.bottom - L.bottom + 2;
        if (L && O0[0] !== null && er.top < L.top - 2) O0[0] += L.top - er.top;
      }
      var setZ = function (z) {
        el.style.zoom = z; ZN = z; if (S2) el.style.setProperty('--azi', Math.min(1.47, 1 / z).toFixed(3)); el.style.padding = P0.map(function (v) { return (v / z).toFixed(2) + 'px'; }).join(' ');
        SIDES.forEach(function (k, i) { if (O0[i] !== null && O0[i] !== 0) el.style[k] = (O0[i] / z).toFixed(2) + 'px'; });
      };
      setZ(1); FLEX = []; MED = []; flexScan(el); medScan(el); BASE = null;
      var A1 = Math.max(0, excess(el, box)), real = el.scrollHeight > el.clientHeight + 2;
      if (!real && A1 > 1) {
        /* فيض موجود عند ١٠٠٪: إن قلّ بالتصغير فهو محتوى حقيقي مقصوص، لا زخرفة */
        setZ(MIN); var em = excess(el, box); setZ(1);
        if (em < A1 - 8) real = true;
      }
      /* الأساس لكل عنصر عند ١٠٠٪ */
      REC = new Map(); excess(el, box); var M = REC; REC = null;
      var okAbs = function (z) { setZ(z); BASE = null; return excess(el, box) <= 1; };
      var okRel = function (z) { setZ(z); BASE = M; var v = excess(el, box); BASE = null; return v <= 1; };
      var lo = 1, hi = MAX, ok = okRel;
      if (real) { if (okAbs(1)) { lo = 1; hi = MAX; } else { lo = MIN; hi = 1; ok = okAbs; } }
      if (ok(hi)) lo = hi;
      else for (var k = 0; k < 7; k++) { var m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
      lo = Math.floor(lo * 100) / 100; if (lo > 1) lo = Math.max(1, Math.floor(lo * 98) / 100);
      if (!ok(lo) && lo > 1) lo = 1;
      var pz = parseFloat(el.__azLast); if (pz && Math.abs(pz - lo) < 0.03 && ok(pz)) lo = pz;
      setZ(lo); BASE = null; el.__azLast = lo;
      el.dataset.az = el.style.zoom;
    } catch (e) { }
    void el.offsetHeight;
    requestAnimationFrame(function () { requestAnimationFrame(function () { D.documentElement.classList.remove('az-run'); }); });
    busy = false;
  }
  /* الرسوم المتحركة تغيّر الصفحة باستمرار: لا نؤجل الضبط أكثر من نصف ثانية، وإلا بقيت الشريحة مقصوصة */
  var t0 = 0, runs = 0, rw = 0;
  function later(ms) {
    var n = performance.now(); if (t && n - t0 > 500) return; if (!t) t0 = n; clearTimeout(t);
    if (n - rw > 4000) { rw = n; runs = 0; }
    if (S2) { var ct = target(); if (ct !== cur) { cur = ct; runs = 0; rw = n; } }
    t = setTimeout(function () { t = 0; runs++; run(); }, runs > 3 ? 1200 : (ms || 150));
  }
  var mo = new MutationObserver(function (list) {
    if (busy) return;
    var tg = target();
    for (var i = 0; i < list.length; i++) { var x = list[i]; if (x.type === 'attributes' && x.attributeName === 'style' && x.target.dataset && x.target.dataset.az !== undefined) continue; if (tg && tg.dataset.az !== undefined && !tg.contains(x.target) && !x.target.contains(tg)) continue; if (x.type === 'attributes' && x.oldValue === x.target.getAttribute(x.attributeName)) continue; later(160); return; }
  });
  mo.observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'] });
  window.addEventListener('resize', function () { later(250); });
  D.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') { if (S2) { var tt = target(); if (tt && tt.contains(e.target)) { clearTimeout(run.im); run.im = setTimeout(run, 30); } } else later(200); } }, true);
  setTimeout(run, 400);
  if (S2) setTimeout(function () { var I = window.IMG || {}; Object.keys(I).forEach(function (k) { if (typeof I[k] === 'string') (new Image()).src = I[k]; }); }, 2500);
  window.autoZoom = run; run.limits = function () { var el = target(); return el ? limits(el, boxOf(el)) : null; }; run.excess = function () { var el = target(); BASE = null; return el ? excess(el, boxOf(el)) : -1; };
})();
