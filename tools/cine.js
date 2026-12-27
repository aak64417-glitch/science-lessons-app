/* cine.js — «🎬 المقدمة المتحركة»: مشهد واقعي متحرك بملء الشاشة في بداية الدرس (tools/cine/photo.js)، والمشهد المرسوم بديل احتياطي،
   يعرض لغز الدرس على ثلاث لقطات ثم يطرح سؤاله. البيانات في window.CINE (tools/cine/data.js) والمشاهد في tools/cine/scenes.js.
   يظهر بعد «ابدأ الدرس»، ويُعاد من زر «🎬 المقدمة المتحركة» في الشريحة الأولى. الصوت: assets/narr/cine/<id>.mp3 إن وُجد. */
(function () {
  "use strict";
  if (window.__cine) return; window.__cine = 1;
  var D = document, id = (location.pathname.match(/lessons\/([^\/]+)\.html/) || [])[1] || '';
  id = id.replace(/-(r|v)\d+$/, '');
  /* ملف واحد يضم درسين: الدرس من الرابط (#l1 / #l2 / #l11 / #l12) */
  if (!/-l\d$/.test(id)) { var hs = (location.hash.match(/^#l1?(\d)$/) || [])[1]; if (!hs) return; id += '-l' + hs; }
  var C = (window.CINE || {})[id]; if (!C || !window.CineScenes) return;
  var fn = window.CineScenes[C.s]; if (!fn) return;
  var me = D.querySelector('script[src*="tools/cine.js"]'), base = me ? me.src.replace(/tools\/cine\.js.*$/, '') : '../';
  /* المقدمة الواقعية (صور + مؤثرات): تُحمَّل مبكرًا أثناء عرض بطاقة الدرس، وإن تعذرت يبقى المشهد المرسوم */
  var PH = null, PHW = 0;
  (function load(L) { var f = L.shift(); if (!f) { try { PH = window.CinePhoto && CinePhoto.make(id, base); } catch (e) { PH = null; } PHW = 1; return; } var x = D.createElement('script'); x.src = base + 'tools/cine/' + f; x.onload = function () { load(L); }; x.onerror = function () { PHW = 1; }; D.head.appendChild(x); })(['photo-data.js', 'photo.js']);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = D.createElement('style');
  css.textContent = [
    '#cine{position:fixed;inset:0;z-index:2147482000;direction:rtl;background:#0b1528;color:#fff;overflow:hidden;font-family:inherit;font-weight:700;transition:transform .55s cubic-bezier(.65,0,.35,1);touch-action:manipulation}',
    '#cine.off{transform:translateX(-102%)}#cine *{box-sizing:border-box}',
    '#cine canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '#cine .cn-t{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:12px;padding:12px 18px;background:linear-gradient(180deg,rgba(6,12,28,.82),rgba(6,12,28,0))}',
    '#cine .cn-t b{flex:1;font-size:clamp(18px,2.5vw,32px);font-weight:800;text-shadow:0 2px 6px #000}',
    '#cine button{border:0;border-radius:14px;font:inherit;font-weight:800;font-size:clamp(16px,1.8vw,23px);padding:9px 20px;cursor:pointer;background:rgba(255,255,255,.94);color:#14213d;box-shadow:0 4px 0 rgba(0,0,0,.35)}',
    '#cine button:active{transform:translateY(3px);box-shadow:none}#cine button.y{background:#facc15}',
    '#cine .cn-c{position:absolute;left:0;right:0;bottom:0;padding:46px 5vw 26px;text-align:center;background:linear-gradient(0deg,rgba(6,12,28,.93) 45%,rgba(6,12,28,0));pointer-events:none}',
    '#cine .cn-c p{margin:0 auto;max-width:1300px;font-size:clamp(24px,3.5vw,50px);line-height:1.5;font-weight:800;text-shadow:0 3px 8px #000;animation:cnUp .6s ease both}',
    '@keyframes cnUp{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:none}}',
    '#cine .cn-d{display:flex;justify-content:center;gap:9px;margin-top:14px}#cine .cn-d i{width:64px;height:7px;border-radius:9px;background:rgba(255,255,255,.28);overflow:hidden}#cine .cn-d i u{display:block;height:100%;width:0;background:#facc15}',
    '#cine .cn-q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(6,12,28,.5);animation:cnIn .5s ease both}#cine .cn-q[hidden],#cine .cn-c[hidden]{display:none}',
    '@keyframes cnIn{from{opacity:0}to{opacity:1}}',
    '#cine .cn-k{width:min(1150px,90vw);background:#fffdf5;color:#14213d;border:6px solid #facc15;border-radius:30px;padding:28px 34px;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.55);animation:cnPop .55s cubic-bezier(.3,1.5,.5,1) both}',
    '@keyframes cnPop{from{transform:scale(.7)}to{transform:none}}',
    '#cine .cn-k span{display:inline-block;background:#14213d;color:#facc15;border-radius:99px;padding:5px 24px;font-size:clamp(17px,2vw,28px);font-weight:800}',
    '#cine .cn-k h2{margin:16px 0 22px;font-size:clamp(27px,3.9vw,54px);line-height:1.5;font-weight:800;color:#14213d}',
    '#cine .cn-k div{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}#cine .cn-k button{font-size:clamp(19px,2.2vw,29px);padding:11px 30px}',
    '.cineb{border:0;border-radius:14px;font:inherit;font-weight:800;font-size:18px;line-height:1.3;padding:8px 16px;margin:4px 8px;background:#0b1528;color:#facc15;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.35);vertical-align:middle;white-space:nowrap}',
    '@media print{#cine,.cineb{display:none!important}}'
  ].join('\n');
  D.head.appendChild(css);

  var R = null, raf = 0, AU = null;
  function lens() { var L = C.c.map(function (x) { return Math.max(4.2, 1.9 + x.length * 0.068); }); return L; }
  function close() {
    cancelAnimationFrame(raf); if (AU) { try { AU.pause(); } catch (e) { } AU = null; }
    var r = R; R = null; if (!r) return; r.classList.add('off'); D.removeEventListener('keydown', key, true); setTimeout(function () { r.remove(); }, 600);
  }
  function key(e) { if (!R) return; e.stopPropagation(); if (e.key === 'Escape') close(); }
  function open() {
    if (R) return;
    R = D.createElement('div'); R.id = 'cine'; R.setAttribute('role', 'dialog'); R.setAttribute('aria-label', 'المقدمة المتحركة');
    R.innerHTML = '<canvas></canvas><div class="cn-t"><b>🎬 ' + esc(C.t) + '</b><button type="button" data-p>⏸ إيقاف</button><button type="button" data-x>تخطّي ⏭</button></div>' +
      '<div class="cn-c"><p></p><div class="cn-d">' + C.c.map(function () { return '<i><u></u></i>'; }).join('') + '</div></div>' +
      '<div class="cn-q" hidden><div class="cn-k"><span>❓ لغز الدرس</span><h2>' + esc(C.q) + '</h2><div><button type="button" data-r>↺ أعد المشهد</button><button type="button" class="y" data-g>ابدأ الدرس ←</button></div></div></div>';
    D.body.appendChild(R); D.addEventListener('keydown', key, true);
    var cv = R.querySelector('canvas'), g = cv.getContext('2d'), cap = R.querySelector('.cn-c'), p = cap.querySelector('p'), qb = R.querySelector('.cn-q'), us = cap.querySelectorAll('u'), pb = R.querySelector('[data-p]');
    var W, H, L = lens(), tot = L.reduce(function (a, b) { return a + b; }, 0), T = 0, last = 0, stop = false, cur = -1, done = false;
    function size() { var k = Math.min(window.devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); }
    size(); window.addEventListener('resize', size);
    function scale(d) { var k = (d + 0.6) / tot; if (k > 0.75 && k < 3) { L = L.map(function (x) { return x * k; }); tot *= k; T *= k; } }
    AU = new Audio(base + 'assets/narr/cine/' + id + '.mp3'); var au = AU;
    au.onloadedmetadata = function () { if (isFinite(au.duration)) scale(au.duration); }; au.onerror = function () { };
    var hold = 0, go = false, ph = false;
    function begin() { go = true; ph = !!(PH && PH.ready() && PH.loaded()); if (!stop) { var pr = au.play(); if (pr && pr.catch) pr.catch(function () { }); } }
    function frame(now) {
      if (!R || R.querySelector('canvas') !== cv) { window.removeEventListener('resize', size); return; }
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (stop) return;
      if (!go) { hold += dt; if ((PH ? PH.loaded() || !PH.ready() : PHW) || hold > 3) begin(); else { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); return; } }
      T += dt; draw();
    }
    function draw() {
      var a = 0, b = 0; while (b < L.length - 1 && T > a + L[b]) { a += L[b]; b++; }
      var u = Math.max(0, Math.min(1, (T - a) / L[b])); if (b !== cur) { cur = b; p.textContent = C.c[b]; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
      for (var i = 0; i < us.length; i++) us[i].style.width = (i < b ? 100 : i === b ? u * 100 : 0) + '%';
      g.save(); try { if (ph && PH.ready()) PH.draw(g, W, H, T, b + u); else fn(g, W, H, T, b + u, C); } catch (e) { if (!window.__cineErr) { window.__cineErr = String(e && e.stack || e); } } g.restore();
      if (T >= tot && !done) { done = true; qb.hidden = false; cap.hidden = true; pb.hidden = true; }
    }
    function restart() { T = 0; cur = -1; done = false; stop = false; qb.hidden = true; cap.hidden = false; pb.hidden = false; pb.textContent = '⏸ إيقاف'; try { au.currentTime = 0; var r = au.play(); if (r && r.catch) r.catch(function () { }); } catch (e) { } }
    pb.onclick = function () { stop = !stop; pb.textContent = stop ? '▶ متابعة' : '⏸ إيقاف'; if (stop) au.pause(); else if (au.currentTime > 0 && !au.ended) au.play().catch(function () { }); };
    R.querySelector('[data-x]').onclick = close; R.querySelector('[data-g]').onclick = close; R.querySelector('[data-r]').onclick = restart;
    R.__seek = function (x) { stop = true; if (!go) begin(); var a = 0, b = Math.min(L.length - 1, Math.floor(x)); for (var i = 0; i < b; i++) a += L[i]; T = a + (x - b) * L[b]; draw(); };
    raf = requestAnimationFrame(frame);
  }
  /* زر الإعادة في الشريحة الأولى */
  var first = null;
  function slide() {
    var k = D.querySelector('#stations section.st:not([hidden])'); if (k) return k;
    var t = window.AUTOZOOM && AUTOZOOM.target, c = t && D.querySelector(t); if (c) return c;
    return D.querySelector('#main > .scr.on,#screens > .scr.on,section.screen.active,#stage .wrap,.pg.on,#view > .st');
  }
  function title(el) { var h = el && el.querySelector('h1,h2'); return h ? (h.firstChild && h.firstChild.textContent || h.textContent).trim().slice(0, 40) : ''; }
  function mount() {
    var s = slide(); if (!s) return; var k = title(s); if (!k) return; if (first === null) first = title(D.querySelector('section.screen')) || k; /* الأولى في الدرس لا أول ما يُفتح */
    if (k !== first || s.querySelector('.cineb')) return;
    var h = s.querySelector('h1,h2'), b = D.createElement('button'); b.type = 'button'; b.className = 'cineb'; b.textContent = '🎬 المقدمة'; 
    b.onclick = function (e) { e.stopPropagation(); open(); };
    var at = s.querySelector('.stgs'); if (at && at.getClientRects().length) at.insertAdjacentElement('afterend', b); else h.insertAdjacentElement('afterend', b);
  }
  setInterval(mount, 700);
  window.lessonCine = { open: open, close: close };
  (function wait(n) {
    var c = D.getElementById('lcard');
    if (c && !c.classList.contains('off')) { setTimeout(function () { wait(99); }, 120); return; }
    if (n < 8 && window.LCARD && !c) { setTimeout(function () { wait(n + 1); }, 150); return; }
    if (!/[#?&]s?\d|nocine/.test(location.search)) open();
  })(0);
})();
