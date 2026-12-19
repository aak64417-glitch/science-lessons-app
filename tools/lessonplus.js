/* lessonplus.js — إضافات مشتركة لكل الدروس: زر «🖨 طباعة» داخل شريط الاستراتيجية المطبقة في كل شريحة.
   يطلب من المنصة فتح ورقة الاستراتيجية (sheets/<الدرس>.html) للشريحة المعروضة جاهزةً للطباعة، وإن فُتح الدرس وحده يفتح ملف PDF. */
(function () {
  "use strict";
  if (window.__lplus) return; window.__lplus = 1;
  var D = document, id = ((location.pathname.match(/lessons\/([^\/]+)\.html/) || [])[1] || '').replace(/-(r|v)\d+$/, '').replace(/-review$/, '-rv');
  if (!/-(l\d|rv)$/.test(id)) { var h = (location.hash.match(/^#l1?(\d)$/) || [])[1]; id += '-l' + (h || 1); }
  var css = D.createElement('style');
  css.textContent = '.stprt{border:0!important;border-radius:999px!important;background:#ffe08a!important;color:#3b1f7a!important;font:inherit;font-weight:800!important;font-size:1em!important;line-height:1.3!important;padding:4px 14px!important;margin:0!important;min-height:0!important;width:auto!important;height:auto!important;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.3)!important}.stprt:active{transform:translateY(2px)}@media print{.stprt{display:none}}';
  D.head.appendChild(css);
  function clean(e) { var c = e.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('.sgoal,.kgoal,.stgs,button,script,style'), function (x) { x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); }
  function ask(bar) {
    var st = Array.prototype.map.call(bar.querySelectorAll('.stg'), function (x) { return x.textContent.trim(); }).filter(function (x) { return x.indexOf('الأدوات الصفية') < 0; }); if (!st.length) st = [bar.textContent.trim()];
    var k = D.querySelector('#stations section.st:not([hidden])'), p = k || bar.closest('section,.scr,.pg,.wrap,.st') || D.body, hh = p.querySelector('h1,h2'), t = '';
    if (!hh) hh = Array.prototype.filter.call(D.querySelectorAll('h1,h2'), function (x) { return x.getClientRects().length; })[0];
    if (hh) t = clean(hh);
    var inApp = false; try { inApp = window.parent !== window && !!window.parent.document.getElementById('shOv'); } catch (e) { }
    if (inApp) window.parent.postMessage({ type: 'durus-sheet', id: id, st: st, title: t }, location.origin);
    else window.open('../sheets/' + id + '.pdf', '_blank');
  }
  function run() {
    Array.prototype.forEach.call(D.querySelectorAll('.stgs'), function (b) {
      if (!b.getClientRects().length || b.querySelector('.stprt') || !b.querySelector('.stg')) return;
      var x = D.createElement('button'); x.type = 'button'; x.className = 'stprt'; x.textContent = '🖨 طباعة'; x.title = 'طباعة ورقة هذه الاستراتيجية';
      x.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); ask(b); }); b.appendChild(x);
    });
  }
  /* دروس الفصلين ٥ و٦ (أول متوسط): زر الاستراتيجية في رأس الشريحة */
  function run5() {
    Array.prototype.forEach.call(D.querySelectorAll('.stb'), function (b) {
      if (!b.getClientRects().length || b.closest('table') || b.__pr) return; b.__pr = 1;
      var x = D.createElement('button'); x.type = 'button'; x.className = 'stprt'; x.style.cssText = 'margin-inline-start:8px!important;font-size:17px!important'; x.textContent = '🖨 طباعة'; x.title = 'طباعة ورقة هذه الاستراتيجية';
      x.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); ask(b); }); b.insertAdjacentElement('afterend', x);
    });
  }
  setInterval(run5, 600); setInterval(run, 600); setTimeout(run, 200);
})();
