/* autozoom.js — خط أوضح للطلاب في آخر الفصل:
   يكبّر محتوى الشريحة المعروضة إلى أقصى حد تتسع له الشاشة (حتى ١٫٧ ضعف)،
   ويصغّره قليلًا إذا زاد عن مساحته، فلا يختفي أي جزء ولا تحتاج الشريحة إلى تمرير.
   الإعداد: window.AUTOZOOM = { target: 'العنصر الذي يُكبَّر', box: 'الإطار الذي يجب ألا يتجاوزه', max: 1.7, min: 0.75, skip: 'محددات لا تُكبَّر' } */
(function () {
  "use strict";
  if (window.__autozoom) return; window.__autozoom = 1;
  var C = window.AUTOZOOM || {}, D = document;
  var MAX = C.max || 1.7, MIN = C.min || 0.75, PAD = C.pad == null ? 6 : C.pad;
  var cur = null, busy = false, t = 0, last = '';
  function $(s, r) { return (r || D).querySelector(s); }
  function target() { var e = typeof C.target === 'function' ? C.target() : $(C.target); return e && e.offsetParent !== null ? e : null; }
  function boxOf(el) { var b = C.box ? (typeof C.box === 'function' ? C.box(el) : (el.closest(C.box) || $(C.box))) : el.parentElement; return b || el.parentElement; }
  function excess(el, box) {
    var br = box.getBoundingClientRect(); if (!br.height) return 0;
    var all = el.querySelectorAll('*'), n = Math.min(all.length, 700), ex = 0;
    for (var i = 0; i < n; i++) {
      var e = all[i]; if (!e.getClientRects().length) continue;
      var tag = e.tagName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION') continue;
      var r = e.getBoundingClientRect(); if (!r.width && !r.height) continue;
      var d = Math.max(r.bottom - (br.bottom - PAD), br.top - r.top, r.right - br.right, br.left - r.left);
      if (d > ex) { var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.visibility !== 'hidden') ex = d; }
      if (e.clientHeight > 30 && e.scrollHeight > e.clientHeight + 3) { var o = getComputedStyle(e).overflowY; if (o === 'hidden' || o === 'auto' || o === 'scroll') ex = Math.max(ex, e.scrollHeight - e.clientHeight); }
    }
    return Math.max(ex, el.scrollHeight - el.clientHeight);
  }
  function run() {
    var el = target(); if (!el || busy) return;
    busy = true;
    try {
      var box = boxOf(el);
      el.style.zoom = 1;
      var B = Math.max(0, excess(el, box)), real = el.scrollHeight > el.clientHeight + 2;
      var ok = function (z) { el.style.zoom = z; return excess(el, box) <= B + 1; };
      var lo = 1, hi = MAX;
      if (real) { lo = MIN; hi = 1; B = 0; if (ok(1)) { lo = 1; hi = MAX; } }
      if (ok(hi)) lo = hi;
      else for (var k = 0; k < 7; k++) { var m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
      el.style.zoom = Math.round(lo * 100) / 100;
      el.dataset.az = el.style.zoom;
    } catch (e) { }
    busy = false;
  }
  function later(ms) { clearTimeout(t); t = setTimeout(run, ms || 150); }
  var mo = new MutationObserver(function (list) {
    if (busy) return;
    for (var i = 0; i < list.length; i++) { var x = list[i]; if (x.type === 'attributes' && x.attributeName === 'style' && x.target.dataset && x.target.dataset.az !== undefined) continue; later(160); return; }
  });
  mo.observe(D.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  window.addEventListener('resize', function () { later(250); });
  D.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG') later(200); }, true);
  setTimeout(run, 400);
  window.autoZoom = run;
})();
