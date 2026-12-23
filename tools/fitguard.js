/* fitguard.js — حارس الازدحام: لا يختفي أي محتوى في الشاشة.
   يراقب الشاشة المعروضة؛ إذا زاد محتوى عمود أو بطاقة عن مساحته (مثل ظهور بطاقة جديدة بعد تجربة)
   يُصغَّر المحتوى تدريجيًّا حتى يظهر كله، وإن لم يكفِ ذلك يصبح العمود قابلًا للتمرير بدل أن يُخفى شيء. */
(function () {
  "use strict";
  if (window.__fitguard) return; window.__fitguard = 1;
  var MIN = 0.74, busy = false, timer = 0, obs = null, cur = null;
  var st = document.createElement('style');
  st.textContent = '.fg-col>*{flex-shrink:0}.fg-col>.grow,.fg-col>[data-lab],.fg-col>.lab{flex-shrink:1}.fg-scroll{overflow-y:auto!important;overscroll-behavior:contain}';
  document.head.appendChild(st);

  function over(el) { return el.scrollHeight > el.clientHeight + 2; }
  function kids(c) { return Array.prototype.filter.call(c.children, function (k) { return k.offsetParent !== null || k.getClientRects().length; }); }
  function hasLab(c) { return !!c.querySelector(':scope > [data-lab], :scope > .lab, :scope > canvas, :scope > svg'); }

  function fitCol(c) {
    if (c.__bxp) return; /* صندوق مقسّم إلى صفحات (boxpager): لا تصغير حتى لا تتصارع الأدوات فتهتز القائمة */
    /* حماية من الدوران: إن أُعيد ضبط العمود أكثر من ٤ مرات خلال ٤ ثوانٍ نُبقي حالته كما هي (كان يتناوب مع أدوات أخرى فتهتز الشاشة) */
    var now = Date.now(); if (!c.__fgT || now - c.__fgT > 6000) { c.__fgT = now; c.__fgN = 0; } if (++c.__fgN > 3) return;
    var ks = kids(c);
    ks.forEach(function (k) { k.style.zoom = ''; });
    c.classList.remove('fg-scroll');
    var cardOver = ks.some(function (k) { return k.clientHeight > 40 && over(k) && !k.classList.contains('lr') && getComputedStyle(k).overflowY === 'visible'; });
    if (!over(c) && !cardOver) { c.classList.remove('fg-col'); return; }
    if (hasLab(c)) { if (over(c)) c.classList.add('fg-scroll'); return; }
    c.classList.add('fg-col');
    var z = 1, i = 0;
    while (over(c) && z > MIN && i < 20) { z -= 0.03; i++; ks.forEach(function (k) { k.style.zoom = z; }); }
    if (over(c)) c.classList.add('fg-scroll');
  }

  function cols(scr) {
    var b = scr.querySelector('.body') || scr;
    var out = Array.prototype.filter.call(b.children, function (x) { return x.classList.contains('col') || x.classList.contains('lr'); });
    if (getComputedStyle(b).flexDirection === 'column' && !out.length) out = [b];
    return out;
  }

  function run() {
    if (!cur || busy) return; busy = true;
    if (obs) obs.disconnect();
    try { cols(cur).forEach(fitCol); } catch (e) { }
    busy = false;
    watch();
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(run, ms || 120); }
  function watch() {
    if (!cur || !window.MutationObserver) return;
    obs = obs || new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var m = ms[i]; if (m.type === 'attributes' && m.oldValue === m.target.getAttribute(m.attributeName)) continue; if (m.target.classList && /bxp-/.test(m.target.className) ) continue; later(140); return; } });
    obs.observe(cur, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'] });
  }
  function pick() {
    var s = document.querySelector('.scr.on');
    if (s !== cur) { if (obs) obs.disconnect(); cur = s; }
    [60, 450, 1200].forEach(function (t) { setTimeout(run, t); });
  }
  function hook() {
    var E = window.E;
    if (E && E.go && !E.go.__fg) { var g = E.go; E.go = function () { var r = g.apply(this, arguments); pick(); return r; }; E.go.__fg = 1; }
  }
  /* راقب تبدّل الشاشات حتى لو تغيّر التنقل داخليًّا */
  var tick = setInterval(function () { hook(); var s = document.querySelector('.scr.on'); if (s && s !== cur) pick(); }, 400);
  window.addEventListener('resize', function () { later(250); });
  window.fitGuard = { run: run };
})();
