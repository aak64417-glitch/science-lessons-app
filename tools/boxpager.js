/* boxpager.js — لا تمرير داخل الشاشة:
   أي صندوق داخلي في الشريحة يحتاج إلى تمرير (قائمة أسئلة، بطاقات متتالية…) يُقسَّم إلى صفحات
   تُعرض واحدة بعد الأخرى بزرّين صغيرين «السابق / التالي» داخل الصندوق نفسه، بدل شريط التمرير.
   لا يمس الصناديق التي ليست قائمة عناصر متكررة، ولا النوافذ المنبثقة، ولا أدوات المعلم. */
(function () {
  "use strict";
  if (window.__boxpager) return; window.__boxpager = 1;
  var D = document, SKIP = '#gqhost,#modal,.modal,.gd,.gdp,.gdb,[data-nopage],select,textarea,.pen,#pnPanel,.lcard,#lcard';
  var css = D.createElement('style');
  css.textContent = '.bxp-hide{display:none!important}' +
    '.bxp-bar{position:sticky;bottom:0;z-index:3;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:6px;padding:5px 8px;border-radius:12px;background:rgba(255,255,255,.92);box-shadow:0 -2px 10px rgba(0,0,0,.08);font:inherit;font-weight:800;color:#2b2a3a;direction:rtl}' +
    '.bxp-bar button{font:inherit;font-weight:800;font-size:1rem;border:1.5px solid #d8d2c4;background:#fff;color:#2b2a3a;border-radius:10px;padding:3px 14px;cursor:pointer}' +
    '.bxp-bar button:disabled{opacity:.35;cursor:default}.bxp-bar span{min-width:4.5em;text-align:center;font-size:.95rem}';
  (D.head || D.documentElement).appendChild(css);

  function vis(e) { return e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function inView(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.right > 10 && r.left < innerWidth - 10 && r.bottom > 10 && r.top < innerHeight - 10; }
  function kids(box) { return Array.prototype.filter.call(box.children, function (c) { return !c.classList.contains('bxp-bar') && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE'; }); }
  /* حاوية العناصر: ننزل عبر الأغلفة المفردة، وفي الجداول نقسّم صفوف tbody مع بقاء رأس الجدول */
  function listOf(box) {
    var c = box, d = 0;
    while (d++ < 4) { var k = kids(c); if (k.length !== 1) break; c = k[0]; }
    if (c.tagName === 'TABLE') c = c.tBodies[0] || c;
    if (kids(c).length < 3) { var t = box.querySelector('table'); if (t && t.tBodies[0] && t.tBodies[0].rows.length >= 4) c = t.tBodies[0]; }
    return c;
  }
  function isHead(c) { return /^H[1-6]$/.test(c.tagName) || c.classList.contains('hd') || c.classList.contains('ttl') || c.classList.contains('title'); }

  function candidate(box) {
    if (box.__bxp || !vis(box) || !inView(box) || box.closest(SKIP)) return false;
    var cs = getComputedStyle(box); if (!/(auto|scroll)/.test(cs.overflowY)) return false;
    if (box.clientWidth < 240 || box.clientHeight < 180) return false;
    if (box.scrollHeight <= box.clientHeight + 24) return false;
    var list = listOf(box), k = kids(list).filter(function (c) { return !isHead(c) && c.offsetHeight > 0; });
    if (k.length < 3) return false;
    return k.every(function (c) { return c.offsetHeight < box.clientHeight * 0.85; });
  }

  function setup(box) {
    var st = { page: 0, pages: [], list: listOf(box) }; box.__bxp = st;
    /* الصندوق المقسّم لا يُصغَّر: نزيل تصغير الأدوات الأخرى مرة واحدة فلا تتناوب معه */
    Array.prototype.forEach.call(box.children, function (k) { k.style.zoom = ''; }); box.removeAttribute('data-fitz'); box.classList.remove('fg-col', 'fg-scroll');
    var bar = D.createElement('div'); bar.className = 'bxp-bar';
    bar.innerHTML = '<button type="button" data-p>→ السابق</button><span></span><button type="button" data-n>التالي ←</button>';
    box.appendChild(bar);
    bar.querySelector('[data-p]').onclick = function (e) { e.stopPropagation(); if (st.page > 0) { st.page--; show(box); } };
    bar.querySelector('[data-n]').onclick = function (e) { e.stopPropagation(); if (st.page < st.pages.length - 1) { st.page++; show(box); } };
    layout(box, true);
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t === bar || bar.contains(t)) continue; clearTimeout(st.t); st.t = setTimeout(function () { layout(box, false); }, 120); return; }
      }).observe(box, { childList: true, subtree: true, characterData: true });
    } catch (e) { }
  }

  function layout(box, first) {
    var st = box.__bxp, bar = box.querySelector(':scope > .bxp-bar'), all = kids(st.list);
    all.forEach(function (c) { c.classList.remove('bxp-hide'); });
    bar.style.display = 'none';
    if (box.scrollHeight <= box.clientHeight + 4) { st.heads = []; st.pages = [all]; st.page = 0; return; }
    bar.style.display = '';
    var heads = [], rest = [];
    all.forEach(function (c) { (rest.length === 0 && isHead(c) ? heads : rest).push(c); });
    /* بناء الصفحات بالقياس الفعلي: نضيف العناصر حتى يمتلئ الصندوق */
    var pages = [], i = 0;
    while (i < rest.length && pages.length < 40) {
      rest.forEach(function (c, j) { c.classList.toggle('bxp-hide', j < i); });
      var j = i, g = 0;
      rest.forEach(function (c, q) { if (q >= i) c.classList.add('bxp-hide'); });
      var pg = [];
      while (j < rest.length && g++ < 200) {
        rest[j].classList.remove('bxp-hide');
        if (pg.length && box.scrollHeight > box.clientHeight + 2) { rest[j].classList.add('bxp-hide'); break; }
        pg.push(rest[j]); j++;
      }
      pages.push(pg); i = j;
    }
    st.heads = heads; st.pages = pages; if (first || st.page >= pages.length) st.page = first ? 0 : pages.length - 1;
    show(box);
  }

  function show(box) {
    var st = box.__bxp, bar = box.querySelector(':scope > .bxp-bar');
    if (st.pages.length < 2) { bar.style.display = 'none'; return; }
    var on = new Set(st.heads.concat(st.pages[st.page]));
    kids(st.list).forEach(function (c) { c.classList.toggle('bxp-hide', !on.has(c)); });
    bar.querySelector('span').textContent = (st.page + 1).toLocaleString('ar-SA') + ' / ' + st.pages.length.toLocaleString('ar-SA');
    bar.querySelector('[data-p]').disabled = st.page === 0;
    bar.querySelector('[data-n]').disabled = st.page >= st.pages.length - 1;
    box.scrollTop = 0;
  }

  function scan() {
    var all = D.querySelectorAll('body *');
    for (var i = 0; i < all.length; i++) { var e = all[i]; if (e.__bxp || e.clientHeight < 180 || e.scrollHeight <= e.clientHeight + 24) continue; try { if (candidate(e)) setup(e); } catch (x) { } }
  }
  var t = 0; function later() { clearTimeout(t); t = setTimeout(scan, 250); }
  addEventListener('resize', function () { D.querySelectorAll('*').forEach(function (e) { if (e.__bxp) layout(e, false); }); later(); });
  addEventListener('click', later, true); addEventListener('keyup', later, true); addEventListener('hashchange', later);
  setInterval(scan, 1500);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', later); else later();
})();
