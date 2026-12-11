/* guide.js — شخصية تشرح الدرس (لدروس المحطات): زر «💬 … يشرح» في شريط التنقل يفتح فقاعة
   فيها شرح المحطة الحالية بصوت المعلّم المولَّد مسبقًا (assets/narr/<prefix>-<station>.mp3 بصوت شرح الدروس نفسه).
   إن لم يكن الصوت جاهزًا بعد يظهر الشرح مكتوبًا. البيانات في window.GUIDE = {name, prefix, lines:{stationId:text}}. */
(function () {
  "use strict";
  if (window.__guide) return; window.__guide = 1;
  var D = document, G = window.GUIDE; if (!G || !G.lines) return;
  var base = (function () { var sc = D.querySelector('script[src*="tools/guide.js"]'); return sc ? sc.src.replace(/tools\/guide\.js.*$/, '') : '../'; })();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* الشخصية: معلّم كيمياء بنظارة مختبر ومعطف أبيض (رسم أصلي) */
  function face(id) {
    return '<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><defs><clipPath id="gdc' + id + '"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#gdc' + id + ')"><rect width="120" height="120" fill="#e3f2ef"/>' +
      '<path d="M12 120c4-27 22-37 48-37s44 10 48 37z" fill="#fff"/><path d="M50 84l10 16 10-16" fill="#0e7490"/><path d="M44 86l-6 34M76 86l6 34" stroke="#cbd5e1" stroke-width="2"/><rect x="52" y="73" width="16" height="13" fill="#d9a07a"/>' +
      '<ellipse cx="60" cy="57" rx="27" ry="30" fill="#e8b48e"/><ellipse cx="33" cy="60" rx="5" ry="8" fill="#d9a07a"/><ellipse cx="87" cy="60" rx="5" ry="8" fill="#d9a07a"/>' +
      '<path d="M32 50c-2-22 12-32 28-32s30 10 28 32c-4-9-10-14-28-14s-24 5-28 14z" fill="#2b2118"/>' +
      '<path d="M40 76q20 18 40 0q-4 14-20 15q-16-1-20-15z" fill="#2b2118" opacity=".85"/>' +
      '<g class="gd-eyes"><circle cx="48" cy="58" r="3.6" fill="#231a12"/><circle cx="72" cy="58" r="3.6" fill="#231a12"/></g>' +
      '<rect x="36" y="49" width="22" height="17" rx="7" fill="rgba(186,230,253,.35)" stroke="#0e7490" stroke-width="3"/><rect x="62" y="49" width="22" height="17" rx="7" fill="rgba(186,230,253,.35)" stroke="#0e7490" stroke-width="3"/><path d="M58 56h4M36 55l-5-2M84 55l5-2" stroke="#0e7490" stroke-width="3"/>' +
      '<path class="gd-m" d="M51 75q9 6 18 0" stroke="#7a2a1a" stroke-width="3" fill="#7a2a1a" stroke-linecap="round"/></g></svg>';
  }
  var MOUTH = ['M51 75q9 6 18 0', 'M51 74q9 11 18 0', 'M52 73q8 15 16 0', 'M51 75q9 3 18 0'];
  var css = D.createElement('style');
  css.textContent = [
    '.gdb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:4px 12px 4px 6px;font:inherit;font-weight:800;font-size:16px;background:#0e7490;color:#fff;cursor:pointer;box-shadow:0 3px 0 #0b5566;white-space:nowrap}',
    '.gdb .gdf{width:34px;height:34px;border-radius:50%;overflow:hidden;background:#fff;flex:0 0 auto}',
    '.gdp{position:fixed;z-index:9000;right:18px;bottom:80px;width:min(560px,92vw);display:flex;gap:14px;align-items:flex-start;background:#fffdf7;border:3px solid #0e7490;border-radius:22px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.28);direction:rtl;font-family:inherit;animation:gdIn .3s ease}',
    '@keyframes gdIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    '.gdp .gdf{width:96px;height:96px;border-radius:50%;overflow:hidden;flex:0 0 auto;box-shadow:0 0 0 4px #ccfbf1}',
    '.gdp.talk .gdf{box-shadow:0 0 0 4px #5eead4,0 0 18px #2dd4bf}',
    '.gdp .gdx{flex:1;min-width:0}.gdp h4{margin:0 0 4px;font-size:19px;color:#0e7490}.gdp p{margin:0;font-size:20px;line-height:1.75;font-weight:700;color:#1f2937}',
    '.gdp .gdr{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}.gdp button{border:0;border-radius:11px;padding:7px 14px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;background:#0e7490;color:#fff}.gdp button.gs{background:#e2e8f0;color:#1e293b}',
    '.gdp .gdn{font-size:14px;font-weight:700;color:#64748b}',
    '#kpager .gdb{font-size:15px;flex:0 0 auto}\n.ctl .gdb{width:44px!important;height:44px!important;padding:0!important;font-size:0!important;justify-content:center}.ctl .gdb .gdf{width:36px;height:36px}'
  ].join('\n');
  D.head.appendChild(css);

  var btn = null, P = null, AU = null, talkT = 0, cur = '', open = false;
  function station() { var s = D.querySelector('#stations section.st:not([hidden])'); return s ? s.id : ''; }
  function mouth(on) {
    clearInterval(talkT); if (!P) return; P.classList.toggle('talk', on);
    var ms = D.querySelectorAll('.gd-m'); if (!on) { Array.prototype.forEach.call(ms, function (m) { m.setAttribute('d', MOUTH[0]); }); return; }
    var i = 0; talkT = setInterval(function () { i = (i + 1 + Math.floor(Math.random() * 2)) % MOUTH.length; Array.prototype.forEach.call(ms, function (m) { m.setAttribute('d', MOUTH[i]); }); }, 130);
  }
  setInterval(function () { Array.prototype.forEach.call(D.querySelectorAll('.gd-eyes'), function (e) { e.style.transformOrigin = '60px 58px'; e.style.transform = 'scaleY(.1)'; setTimeout(function () { e.style.transform = ''; }, 140); }); }, 4300);
  function stop() { if (AU) { try { AU.pause(); } catch (e) { } } mouth(false); }
  function close() { stop(); open = false; if (P) { P.remove(); P = null; } }
  function show() {
    var id = station(), txt = G.lines[id];
    if (!txt) txt = 'تابعوا هذه المحطة جيدًا، وأجيبوا عن أسئلتها، واسألوا معلمكم عمّا لم يتضح.';
    cur = id; stop();
    if (!P) { P = D.createElement('div'); P.className = 'gdp'; D.body.appendChild(P); }
    P.innerHTML = '<div class="gdf">' + face('p') + '</div><div class="gdx"><h4>' + esc(G.name) + ' يشرح</h4><p>' + esc(txt) + '</p><div class="gdr"><button type="button" data-pl>▶ استمع</button><button type="button" class="gs" data-cl>✕ إغلاق</button><span class="gdn" data-n></span></div></div>';
    var pl = P.querySelector('[data-pl]'), note = P.querySelector('[data-n]');
    P.querySelector('[data-cl]').onclick = close;
    var src = G.lines[id] ? base + 'assets/narr/' + G.prefix + '-' + id + '.mp3' : '';
    function play() {
      if (!src) return;
      if (!AU) { AU = new Audio(); AU.onended = function () { mouth(false); if (P) P.querySelector('[data-pl]').textContent = '▶ استمع مرة أخرى'; }; AU.onpause = function () { mouth(false); }; }
      AU.onerror = function () { mouth(false); if (P && cur === id) { pl.hidden = true; note.textContent = '🎙 صوت هذه المحطة قيد التجهيز، والشرح مكتوب أمامك.'; } };
      if (AU.getAttribute('src') !== src) AU.src = src;
      AU.currentTime = 0; var pr = AU.play(); mouth(true); pl.textContent = '⏸ إيقاف';
      if (pr && pr.catch) pr.catch(function () { mouth(false); pl.textContent = '▶ استمع'; });
    }
    pl.onclick = function () { if (AU && !AU.paused && AU.getAttribute('src') === src) { stop(); pl.textContent = '▶ استمع'; } else play(); };
    if (!src) pl.hidden = true; else play();
    open = true;
  }
  /* تنتقل الفقاعة مع المحطة: عند فتح محطة جديدة والفقاعة مفتوحة يُعرض شرحها */
  setInterval(function () { if (open && station() !== cur) show(); }, 500);
  function mount() {
    if (btn && D.body.contains(btn)) return true;
    var host = D.getElementById('kpager'); if (!host) return false;
    var before = host.querySelector('.spotb') || host.querySelector('.nx');
    btn = D.createElement('button'); btn.type = 'button'; btn.className = 'gdb'; btn.title = G.name + ' يشرح';
    btn.innerHTML = '<span class="gdf">' + face('b') + '</span>' + esc(G.name) + ' يشرح';
    btn.onclick = function (e) { e.stopPropagation(); if (open && station() === cur) close(); else show(); };
    host.insertBefore(btn, before || null); return true;
  }
  (function w(k) { if (!mount() && k < 150) setTimeout(function () { w(k + 1); }, 200); })(0);
  setInterval(mount, 3000);
  window.lessonGuide = { show: show, close: close };
})();
