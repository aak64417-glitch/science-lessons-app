/* kstd.js — توحيد العرض في دروس محرك «المحطات» (K):
   ١) شريط «الاستراتيجية المطبقة» واضح أعلى كل محطة بدل الزر العائم.
   ٢) الانتقال أفقي من اليمين إلى اليسار بدل التمرير من الأعلى إلى الأسفل.
   ٣) المحطة الطويلة تُقسَّم تلقائيًّا إلى صفحات تتسع لها الشاشة، فلا يختفي شيء بسبب الازدحام.
   يعمل بعد تشغيل الدرس ولا يغيّر محتواه. */
(function () {
  "use strict";
  if (window.__kstd) return; window.__kstd = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩', GAP = 14;
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

  var css = D.createElement('style');
  css.textContent = [
    'html{scroll-behavior:auto!important}',
    'body.kpg-anim{overflow-x:hidden}',
    '#skfab{display:none!important}',
    /* شريط الاستراتيجية المطبقة */
    '.st-head .stgs{display:inline-flex!important;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0!important;padding:8px 16px;border-radius:14px;background:linear-gradient(135deg,#5b3fb8,#7b5ae0);border:3px solid #e2a43a;box-shadow:0 4px 0 rgba(40,20,90,.35)}',
    '.st-head .stgs::before{content:"🎯 الاستراتيجية المطبقة:";color:#ffe08a;font-weight:800;font-size:1.3rem;line-height:1.3}',
    '.st-head .stgs .stg{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.45)!important;box-shadow:none!important;font-size:1.2rem!important;font-weight:700!important;padding:4px 14px!important;border-radius:999px!important}',
    '.st-head .stgs .stg:hover{background:rgba(255,255,255,.28)!important}',
    /* الصفحات */
    '.kpg-hide{display:none!important}',
    '#kpager{position:fixed;z-index:8800;left:50%;bottom:14px;transform:translateX(-50%);display:none;align-items:center;gap:10px;background:rgba(255,255,255,.96);border:2px solid #d9dee8;border-radius:999px;padding:6px 10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-family:inherit;direction:rtl}',
    '#kpager.on{display:flex}',
    '#kpager button{font:inherit;font-weight:800;font-size:18px;border:0;border-radius:999px;padding:8px 18px;cursor:pointer;background:#eef1f6;color:#1f2937}',
    '#kpager button.nx{background:var(--accent,#be185d);color:#fff}',
    '#kpager button:disabled{opacity:.35;cursor:default}',
    '#kpager .pg{font-weight:800;font-size:17px;color:#374151;min-width:120px;text-align:center}',
    '#kpager .dots{display:flex;gap:6px}#kpager .dots i{width:10px;height:10px;border-radius:50%;background:#cbd5e1}#kpager .dots i.on{background:var(--accent,#be185d)}',
    '@keyframes kpgIn{from{opacity:0;transform:translateX(70px)}to{opacity:1;transform:none}}',
    '@keyframes kpgBk{from{opacity:0;transform:translateX(-70px)}to{opacity:1;transform:none}}',
    '.kpg-in{animation:kpgIn .38s ease both}.kpg-bk{animation:kpgBk .38s ease both}',
    '@media (prefers-reduced-motion:reduce){.kpg-in,.kpg-bk{animation:none}}'
  ].join('\n');
  D.head.appendChild(css);

  /* التمرير الفوري بدل الانزلاق العمودي */
  var sTo = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    if (a && typeof a === 'object') { var o = {}; for (var k in a) o[k] = a[k]; o.behavior = 'auto'; return sTo(o); }
    return sTo(a, b);
  };

  var cur = null, pages = [], pi = 0, wantLast = false, mo = null, busy = false, tmr = 0;
  var pager = D.createElement('div'); pager.id = 'kpager';
  pager.innerHTML = '<button type="button" class="pv">→ السابق</button><span class="dots"></span><span class="pg"></span><button type="button" class="nx">التالي ←</button>';

  function secs() { return $$('#stations section.st'); }
  function visible() { return secs().filter(function (s) { return !s.hidden; })[0] || null; }
  function blocks(s) { return Array.prototype.filter.call(s.children, function (c) { return !c.classList.contains('st-head'); }); }
  function stepBtn(s, dir) {
    var row = $('.next-row', s); if (!row) return null;
    var bs = $$('[data-go]', row);
    if (dir > 0) return bs.filter(function (b) { return !b.classList.contains('alt'); }).pop() || null;
    return bs.filter(function (b) { return b.classList.contains('alt'); })[0] || null;
  }

  function anim(el, dir) {
    if (!el) return; D.body.classList.add('kpg-anim');
    el.classList.remove('kpg-in', 'kpg-bk'); void el.offsetWidth;
    el.classList.add(dir < 0 ? 'kpg-bk' : 'kpg-in');
    setTimeout(function () { el.classList.remove('kpg-in', 'kpg-bk'); D.body.classList.remove('kpg-anim'); }, 420);
  }

  function paginate(keepFirst) {
    if (!cur || busy) return; busy = true; if (mo) mo.disconnect();
    var bl = blocks(cur), first = keepFirst && pages[pi] ? pages[pi][0] : null;
    bl.forEach(function (b) { b.classList.remove('kpg-hide'); b.style.zoom = ''; });
    sTo(0, 0);
    var top = cur.getBoundingClientRect().top + window.scrollY;
    var avail = window.innerHeight - top - 74;
    var head = $('.st-head', cur), hh = head ? head.offsetHeight + GAP : 0;
    var room = Math.max(220, avail - hh);
    pages = []; var pg = [], h = 0;
    var tot = hh; bl.forEach(function (b) { var x = b.offsetHeight; if (x) tot += x + GAP; });
    var nr = bl.filter(function (b) { return b.classList.contains('next-row'); });
    if (tot <= window.innerHeight - top - 10) bl = [{ offsetHeight: 0, _all: bl }];
    else bl = bl.filter(function (b) { return nr.indexOf(b) < 0; });
    bl.forEach(function (b) {
      if (b._all) { pg = b._all.slice(); return; }
      var bh = b.offsetHeight;
      if (bh > room) { var z = Math.max(0.62, room / bh); b.style.zoom = z; bh = b.offsetHeight * z; }
      if (pg.length && bh > 60 && h + bh > room) { pages.push(pg); pg = []; h = 0; }
      pg.push(b); if (bh > 0) h += bh + GAP;
    });
    if (pg.length) pages.push(pg);
    if (wantLast) { pi = pages.length - 1; wantLast = false; }
    else if (first) { pi = 0; pages.forEach(function (p, i) { if (p.indexOf(first) >= 0) pi = i; }); }
    else pi = Math.min(pi, pages.length - 1);
    show(0, true);
    busy = false; watch();
  }

  function show(dir, quiet) {
    if (!cur) return;
    var on = pages[pi] || [];
    blocks(cur).forEach(function (b) { b.classList.toggle('kpg-hide', pages.length > 1 && on.indexOf(b) < 0); });
    if (pages.length > 1) {
      pager.classList.add('on');
      $('.pg', pager).textContent = 'الصفحة ' + n(pi + 1) + ' من ' + n(pages.length);
      $('.dots', pager).innerHTML = pages.map(function (_, i) { return '<i' + (i === pi ? ' class="on"' : '') + '></i>'; }).join('');
      $('.pv', pager).disabled = false; $('.nx', pager).disabled = false;
    } else pager.classList.remove('on');
    if (!quiet && dir) { sTo(0, 0); anim(cur, dir); }
  }

  function go(dir) {
    if (!cur) return;
    if (dir > 0 && pi < pages.length - 1) { pi++; show(1); return; }
    if (dir < 0 && pi > 0) { pi--; show(-1); return; }
    var b = stepBtn(cur, dir); if (!b) return;
    if (dir < 0) wantLast = true;
    b.click();
  }
  pager.querySelector('.nx').onclick = function () { go(1); };
  pager.querySelector('.pv').onclick = function () { go(-1); };

  function onStation() {
    var v = visible(); if (!v || v === cur) return;
    var ss = secs(), dir = cur ? (ss.indexOf(v) >= ss.indexOf(cur) ? 1 : -1) : 1;
    cur = v; pi = 0; pages = [];
    anim(v, dir);
    setTimeout(function () { paginate(false); }, 30);
    setTimeout(function () { paginate(true); }, 700);
  }

  function watch() {
    if (!cur || !window.MutationObserver) return;
    mo = mo || new MutationObserver(function () {
      clearTimeout(tmr);
      tmr = setTimeout(function () {
        var over = D.documentElement.scrollHeight > window.innerHeight + 4;
        if (over) paginate(true);
      }, 220);
    });
    mo.observe(cur, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    var st = $('#stations'); if (!st || !secs().length) return false;
    D.body.appendChild(pager);
    new MutationObserver(function () { onStation(); }).observe(st, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', function () { clearTimeout(tmr); tmr = setTimeout(function () { paginate(true); }, 250); });
    D.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG' && cur && cur.contains(e.target)) { clearTimeout(tmr); tmr = setTimeout(function () { paginate(true); }, 200); } }, true);
    D.addEventListener('keydown', function (e) {
      if (e.target.matches && e.target.matches('input,select,textarea')) return;
      var m = $('#modal'); if (m && !m.hidden) return;
      if (e.key === 'ArrowLeft' || e.key === 'PageDown') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    });
    /* سحب أفقي على التابلت: من اليمين إلى اليسار = التالي */
    var sx = null, sy = 0;
    D.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { sx = null; return; } var t = e.target; if (t.closest && t.closest('input,canvas,svg,.no-swipe,[draggable],.sort,.match,.slides')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    D.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.8) go(dx < 0 ? 1 : -1); }, { passive: true });
    onStation();
    return true;
  }
  (function wait(k) { if (init()) return; if (k < 100) setTimeout(function () { wait(k + 1); }, 100); })(0);
  window.kstd = { paginate: paginate, go: go };
})();
