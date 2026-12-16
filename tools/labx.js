/* labx.js — التجربة في شاشة واحدة: الرسم وبجانبه النتيجة، وأدوات التحكم تحتهما.
   يُحمَّل قبل kstd.js، ويعمل على المحطات المذكورة في window.LABX فقط:
   window.LABX = { lab1:{}, lab2:{pull:1}, s6:{after:1}, lab4:{cols:'1fr 1fr'} }
     pull  : عدد البطاقات التي تلي التجربة وتُضم إلى عمود النتائج
     after : رقم أول بطاقة في عمود النتائج تُنقل إلى الشريحة التالية
     up    : محدد عنصر (مثل قائمة العينات) يُنقل من عمود النتائج إلى صف الأدوات، ويُخفى عنوانه
     dense : 1 لجداول كثيرة الصفوف
     cols  : نسبة عرض الرسم إلى عمود النتائج */
(function () {
  "use strict";
  if (window.__labx || !window.LABX) return; window.__labx = 1;
  if (window.innerWidth < 700) return;
  var D = document, H = 'html.kslide .st.has-labx .st-head';
  var css = D.createElement('style');
  css.textContent = [
    '.labx{display:grid;grid-template-columns:var(--lc,minmax(0,1.5fr) minmax(0,1fr));grid-template-rows:minmax(0,1fr) auto;gap:10px;align-items:stretch;box-sizing:border-box}',
    '.labx>.stage{background:var(--wall,var(--surface));position:relative;min-height:0}',
    '.labx>.stage>svg{position:absolute;inset:0;width:100%!important;height:100%!important;max-height:none}',
    '.labx>.side{min-height:0;overflow:hidden;gap:10px}',
    '.labx>.side>.card{margin:0;padding:12px 16px;flex:none}.labx>.side>.card:only-child{flex:1 0 auto}',
    '.labx .card h3{margin:0 0 6px}.labx .side .step-text,.labx .side .muted{color:var(--ink)}',
    '.labx .side svg{display:block;width:100%;height:auto;max-height:21vh;margin-inline:auto}',
    '.labx .hint-line{margin:4px 0 0;line-height:1.35;max-width:none}',
    '.labx .c6-table th,.labx .c6-table td{padding:4px 7px;font-size:.88rem;line-height:1.3;white-space:normal}.labx.dense .c6-table th,.labx.dense .c6-table td{padding:2px 5px}.labx.dense>.side>.card{padding:8px 12px}.labx.dense>.side{gap:6px}.labx .side ol,.labx .side ul{margin-block:4px}',
    '.labx>.labx-b{grid-column:1/-1;border:1px solid var(--line);border-radius:16px;background:var(--surface-2);padding:8px 14px;display:flex;align-items:center;flex-wrap:wrap;gap:8px 20px}',
    '.labx>.labx-b.toolbar{display:grid;gap:8px;padding:8px}.labx>.labx-b.toolbar .tool{font-size:1rem;min-height:52px;padding:4px 8px;flex-direction:row;justify-content:center;gap:10px}.labx>.labx-b.toolbar>.c6-chips{grid-column:1/-1;justify-content:center;margin:0}',
    '.labx>.labx-b>label{flex:1 1 240px;margin:0}.labx>.labx-b input[type=range]{display:block;margin:4px 0 0}',
    '.labx>.labx-b .row-actions,.labx>.labx-b .c6-chips{margin:0}.labx>.labx-b button{flex:none}',
    H + '{column-gap:12px}' + H + ' .eyebrow,' + H + ' .goal{display:none!important}',
    H + ' h2{font-size:1.2rem!important}',
    H + ' .stgs{padding:3px 10px;border-width:2px;gap:6px}' + H + ' .stgs::before{font-size:.85rem}',
    H + ' .stgs .stg{font-size:.85rem!important;padding:2px 9px!important}',
    H + ' .kgoal,' + H + ' .kgoal *{font-size:.82rem!important;line-height:1.35!important}'
  ].join('\n');
  D.head.appendChild(css);

  function build(st, o) {
    var t = st.querySelector('.two'), g = t && t.querySelector(':scope > .stage'), s = t && t.querySelector(':scope > .side');
    if (!g || !s) return null;
    t.classList.remove('two'); t.classList.add('labx'); t.setAttribute('data-atom', ''); st.classList.add('has-labx');
    if (o.cols) t.style.setProperty('--lc', o.cols.split(' ').map(function (c) { return 'minmax(0,' + c + ')'; }).join(' '));
    /* أدوات التحكم كانت داخل إطار الرسم: تنزل إلى صف كامل تحت التجربة */
    var ctl = Array.prototype.filter.call(g.children, function (c) { return c.tagName.toLowerCase() !== 'svg'; })[0];
    if (ctl) { ctl.classList.add('labx-b'); if (!ctl.classList.contains('toolbar')) ctl.removeAttribute('style'); t.appendChild(ctl); }
    if (o.dense) t.classList.add('dense');
    var up = o.up && s.querySelector(o.up);
    if (up && ctl) { var ph = up.previousElementSibling; if (ph && /^H\d$/.test(ph.tagName)) ph.remove(); ctl.insertBefore(up, ctl.firstChild); }
    for (var i = 0; i < (o.pull || 0); i++) { var nx = t.nextElementSibling; if (nx) s.appendChild(nx); }
    if (o.after != null) { var ref = t; Array.prototype.slice.call(s.children, o.after).forEach(function (c) { ref.after(c); ref = c; }); }
    return t;
  }
  function fit(st) {
    var t = st.__lx, host = D.getElementById('stations'); if (!t || st.hidden || !host || !t.getClientRects().length) return;
    var hd = st.querySelector('.st-head'), h = host.clientHeight - (hd ? hd.offsetHeight : 0) - 22; if (h < 200) return;
    t.style.height = h + 'px';
    var s = t.querySelector(':scope > .side'), z = 1; s.style.zoom = '';
    Array.prototype.forEach.call(s.children, function (c) { c.style.zoom = ''; });
    while (z > 0.6 && s.scrollHeight > s.clientHeight + 1) { z -= 0.03; Array.prototype.forEach.call(s.children, function (c) { c.style.zoom = z; }); }
    t.setAttribute('data-z', z.toFixed(2));
  }
  function init() {
    var host = D.getElementById('stations'); if (!host || !host.querySelector('section.st')) return false;
    Object.keys(window.LABX).forEach(function (id) {
      var st = D.getElementById('st-' + id); if (!st) return;
      st.__lx = build(st, window.LABX[id] || {}); if (!st.__lx) return;
      var q = 0, f = function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; fit(st); }); };
      new MutationObserver(function () { fit(st); }).observe(st, { attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(f).observe(st.__lx.querySelector(':scope > .side'), { childList: true, subtree: true, characterData: true });
      if (window.ResizeObserver) { var ro = new ResizeObserver(f); ro.observe(host); var hd = st.querySelector('.st-head'); if (hd) ro.observe(hd); var b = st.__lx.querySelector(':scope > .labx-b'); if (b) ro.observe(b); }
      fit(st);
    });
    return true;
  }
  (function wait(k) { if (init()) return; if (k < 200) setTimeout(function () { wait(k + 1); }, 50); })(0);
})();
