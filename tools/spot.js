/* spot.js — «🔍 تكبير» لطلاب آخر الفصل:
   يضغط المعلم الزر ثم يلمس أي جزء في الشريحة، فيُكبَّر ذلك الجزء ليملأ الشاشة (تكبير حقيقي يحافظ على الشكل والألوان).
   لمسة أخرى أو زر Esc تعيد العرض كما كان. */
(function () {
  "use strict";
  if (window.__spot) return; window.__spot = 1;
  var D = document, H = D.documentElement, armed = false, zoomed = false, btn = null;
  var css = D.createElement('style');
  css.textContent = [
    '.spotb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:8px 14px;cursor:pointer;font:inherit;font-weight:800;font-size:17px;background:#1f6feb;color:#fff;box-shadow:0 3px 0 #0d4fb8;white-space:nowrap;line-height:1.2}',
    '.spotb.on{background:#e2a43a;color:#2b1d05;box-shadow:0 3px 0 #a8741c}',
    'html.spot-armed,html.spot-armed *{cursor:zoom-in!important}',
    'html.spot-zoomed,html.spot-zoomed *{cursor:grab!important}',
    'html.spot-zoomed{overflow:hidden!important;touch-action:none}html.spot-zoomed body{touch-action:none}',
    'body.spot-body{transition:transform .35s ease}',
    /* شريط أيقونات صغير (مثل .ctl في دروس ملف القضية): الزر أيقونة مربعة واضحة بلا نص متداخل */
    '.ctl .gqb,.ctl .spotb,.ctl .toolsb{width:44px!important;height:44px!important;padding:0!important;font-size:0!important;gap:0!important;justify-content:center;place-items:center;display:inline-flex!important;overflow:hidden;margin:0!important}',
    '.ctl .gqb::before{content:"🧠";font-size:23px}.ctl .spotb::before{content:"🔍";font-size:23px}.ctl .spotb.on::before{content:"✕";font-size:23px}.ctl .toolsb::before{content:"🧰";font-size:23px}',
    '.k1sbar .k1tb{display:none!important}.k1sbar{left:372px!important;right:146px!important;pointer-events:none}.k1sbar>*{pointer-events:auto}',
    /* خطوة التجربة الافتراضية: كانت تُعرض أعمدة ضيقة متقطعة (نص مختلط داخل flex) */
    '.labstep{display:block!important;line-height:1.65}.labstep>.labn{display:inline-grid!important;vertical-align:middle;margin-inline-end:6px}',
    /* شريط العنوان العلوي: الأزرار المضافة لا تجعله أعرض من الشاشة (كان يدفع الشريحة كلها خارج الشاشة يسارًا) */
    'header.top{min-width:0!important;max-width:100vw;box-sizing:border-box}header.top>.ttl{min-width:0!important;flex:1 1 auto;overflow:hidden}header.top>.ttl>*{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    'header.top .gqb,header.top .spotb,header.top .toolsb{font-size:15px;padding:6px 10px;flex:0 0 auto}',
    '#pnFab:not(.on){opacity:.6;width:40px!important;height:40px!important;font-size:19px!important}',
    '#bot .spotb,#bot .prtb{font-size:17px!important;padding:7px 14px!important;border-radius:12px!important}#bot .prtb b{font-size:15px}',
    '.spotb.navx{background:#475569!important;box-shadow:0 3px 0 #1e293b!important;margin-inline:4px}.spotb.navx[hidden]{display:none!important}',
    '.ctl .spotb.navx{font-size:0!important}.ctl .spotb.navx::before{content:"↺";font-size:20px}.ctl .spotb.navx+.spotb.navx::before{content:"✕"}.ctl .spotb.navx[data-ok]::before{content:"✔"}',
    /* شريط التنقل في دروس المحطات: أزرار مختصرة حتى يتسع الشريط للسابق والتالي وعنوان الشريحة */
    '#kpager .navx,#kpager .toolsb{font-size:0!important;width:48px;height:44px;padding:0!important;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}',
    '#kpager .navx::before{content:"↺";font-size:22px}#kpager .navx+.navx::before{content:"✕"}#kpager .navx[data-ok]::before{content:"✔↺";font-size:18px}#kpager .toolsb::before{content:"🧰";font-size:22px}',
    '#kpager .prtb{font-size:0!important;padding:6px 10px!important;gap:6px}#kpager .prtb::before{content:"📊";font-size:20px}#kpager .prtb b{font-size:15px}',
    '#kpager .spotb:not(.navx):not(.toolsb){padding:6px 12px!important;font-size:15px!important;flex:0 0 auto}',
    '#kpager .pv,#kpager .nx{flex:0 0 auto;white-space:nowrap}',
    '#spotTip{position:fixed;z-index:2147483600;left:50%;top:14px;transform:translateX(-50%);background:#1f2937;color:#fff;font-weight:800;font-size:20px;padding:10px 20px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.3);pointer-events:none;display:none;direction:rtl}'
  ].join('\n');
  D.head.appendChild(css);
  var tip = D.createElement('div'); tip.id = 'spotTip';
  function say(t) { if (!tip.parentNode) D.documentElement.appendChild(tip); tip.textContent = t; tip.style.display = t ? 'block' : 'none'; }

  /* الجزء المقصود: أقرب حاوية ذات معنى حول نقطة اللمس */
  function blockAt(el) {
    var vw = innerWidth, vh = innerHeight, first = null;
    for (var e = el; e && e !== D.body; e = e.parentElement) {
      var r = e.getBoundingClientRect(), a = r.width * r.height / (vw * vh);
      if (a > 0.6) break;
      if (a < 0.02) continue;
      if (!first) first = e;
      var cs = getComputedStyle(e);
      var boxed = (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || parseFloat(cs.borderTopWidth) > 0 || cs.boxShadow !== 'none' || /^(TABLE|FIGURE|IMG|SVG|CANVAS)$/i.test(e.tagName);
      if (boxed) return e;
    }
    return first || el;
  }
  function zoomTo(el) {
    var r = el.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    var z = Math.min(0.94 * vw / r.width, 0.9 * vh / r.height, 3.2); if (z < 1.15) z = 1.4;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var tx = vw / 2 - cx * z, ty = vh / 2 - cy * z;
    D.body.classList.add('spot-body');
    D.body.style.transformOrigin = '0 0';
    V = { tx: tx, ty: ty, z: z }; apply();
    H.classList.add('spot-zoomed'); zoomed = true; say('✋ اسحب بإصبعك لتحريك الجزء المكبّر • بإصبعين للتكبير والتصغير • لمسة واحدة للإلغاء');
    clearTimeout(tipT); tipT = setTimeout(function () { if (zoomed) say(''); }, 3500);
  }
  /* التحريك بعد التكبير: سحب بإصبع واحد، وتكبير/تصغير بإصبعين؛ اللمسة دون سحب تلغي التكبير */
  var V = { tx: 0, ty: 0, z: 1 }, P = {}, drag = null, moved = false, tipT = 0;
  function apply() {
    var vw = innerWidth, vh = innerHeight, m = 120;
    V.z = Math.max(1.1, Math.min(5, V.z));
    V.tx = Math.min(m, Math.max(vw - vw * V.z - m, V.tx)); V.ty = Math.min(m, Math.max(vh - vh * V.z - m, V.ty));
    D.body.style.transform = 'translate(' + V.tx + 'px,' + V.ty + 'px) scale(' + V.z + ')';
  }
  function pts() { return Object.keys(P).map(function (k) { return P[k]; }); }
  D.addEventListener('pointerdown', function (e) {
    if (!zoomed || (btn && btn.contains(e.target))) return;
    P[e.pointerId] = { x: e.clientX, y: e.clientY };
    var a = pts(); D.body.classList.remove('spot-body');
    if (a.length === 1) { drag = { x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty }; moved = false; }
    else if (a.length === 2) { var dx = a[0].x - a[1].x, dy = a[0].y - a[1].y; drag = { d: Math.hypot(dx, dy) || 1, z: V.z, mx: (a[0].x + a[1].x) / 2, my: (a[0].y + a[1].y) / 2, tx: V.tx, ty: V.ty }; moved = true; }
  }, true);
  D.addEventListener('pointermove', function (e) {
    if (!zoomed || !P[e.pointerId] || !drag) return;
    P[e.pointerId] = { x: e.clientX, y: e.clientY }; var a = pts();
    if (a.length >= 2 && drag.d) {
      var d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), nz = drag.z * d / drag.d, k = nz / drag.z;
      var mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
      V.z = nz; V.tx = mx - (drag.mx - drag.tx) * k; V.ty = my - (drag.my - drag.ty) * k; apply();
    } else if (a.length === 1 && drag.x !== undefined) {
      var ddx = e.clientX - drag.x, ddy = e.clientY - drag.y;
      if (!moved && Math.hypot(ddx, ddy) > 8) moved = true;
      if (moved) { V.tx = drag.tx + ddx; V.ty = drag.ty + ddy; apply(); }
    }
    e.preventDefault();
  }, { capture: true, passive: false });
  function up(e) { if (!P[e.pointerId]) return; delete P[e.pointerId]; var a = pts(); if (!a.length) drag = null; else if (a.length === 1) drag = { x: a[0].x, y: a[0].y, tx: V.tx, ty: V.ty }; }
  D.addEventListener('pointerup', up, true); D.addEventListener('pointercancel', up, true);
  D.addEventListener('wheel', function (e) { if (!zoomed) return; e.preventDefault(); D.body.classList.remove('spot-body'); if (e.ctrlKey) { var k = Math.exp(-e.deltaY / 200); V.tx = e.clientX - (e.clientX - V.tx) * k; V.ty = e.clientY - (e.clientY - V.ty) * k; V.z *= k; } else { V.tx -= e.deltaX; V.ty -= e.deltaY; } apply(); }, { passive: false });
  function reset() {
    D.body.classList.add('spot-body'); P = {}; drag = null; moved = false; D.body.style.transform = ''; H.classList.remove('spot-zoomed', 'spot-armed'); zoomed = false; armed = false;
    if (btn) { btn.classList.remove('on'); btn.textContent = '🔍 تكبير'; }
    say(''); setTimeout(function () { D.body.classList.remove('spot-body'); }, 400);
  }
  function arm() {
    if (zoomed || armed) { reset(); return; }
    armed = true; H.classList.add('spot-armed');
    if (btn) { btn.classList.add('on'); btn.textContent = '✕ إلغاء التكبير'; }
    say('🔍 المس الجزء الذي تريد تكبيره');
  }
  function stopAll(e) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (ev) {
    D.addEventListener(ev, function (e) {
      if (!(armed || zoomed)) return;
      if (btn && btn.contains(e.target)) return;
      stopAll(e);
    }, true);
  });
  D.addEventListener('click', function (e) {
    if (!(armed || zoomed)) return;
    if (btn && btn.contains(e.target)) return;
    stopAll(e);
    if (zoomed) { if (moved) { moved = false; return; } reset(); return; }
    armed = false; H.classList.remove('spot-armed');
    if (btn) btn.textContent = '✕ إلغاء التكبير';
    zoomTo(blockAt(e.target));
  }, true);
  D.addEventListener('keydown', function (e) { if ((armed || zoomed) && e.key === 'Escape') { stopAll(e); reset(); } }, true);
  window.addEventListener('resize', function () { if (zoomed) reset(); });

  var tries = 0;
  function mount() {
    if (btn && D.body.contains(btn)) return true;
    tries++;
    var g = D.querySelector('.gqb'), host = null, before = null; if (g && !g.title) g.title = 'تحقّق من فهمك';
    if (g) { host = g.parentElement; before = g.nextSibling; }
    else if (D.querySelector('#kpager')) { host = D.querySelector('#kpager'); before = host.querySelector('.nx'); }
    else if (D.querySelector('footer#bot')) {
      /* دروس الفصلين الخامس والسادس (أول متوسط): الشريط السفلي، قبل زر «تحقّق من فهمك» */
      var bot = D.querySelector('footer#bot'), ck = Array.prototype.filter.call(bot.querySelectorAll('button'), function (b) { return /تحقّق من فهمك|كشف/.test(b.textContent); })[0];
      if (ck) { host = ck.parentElement; before = ck; } else host = bot;
    }
    else if (tries < 8) return false;
    else { var sels = (window.SPOT_MOUNT ? [window.SPOT_MOUNT] : []).concat(['#ctl', '.ctl', 'header.top', '.foot', 'footer.nav', '.bot']); for (var i = 0; i < sels.length; i++) { var m = Array.prototype.filter.call(D.querySelectorAll(sels[i]), function (x) { return x.tagName !== 'BUTTON'; })[0]; if (m) { host = m; break; } } }
    if (!host) return false;
    btn = D.createElement('button'); btn.type = 'button'; btn.className = 'spotb'; btn.textContent = '🔍 تكبير'; btn.title = 'تكبير جزء من الشريحة';
    btn.onclick = function (e) { e.stopPropagation(); arm(); };
    host.insertBefore(btn, before || null);
    return true;
  }
  /* زر قائمة الأدوات الصفية (عجلة الأسماء، القرعة، المؤقت…) بجانب زر التكبير بدل الزر العائم */
  var tb = null;
  function mountTools() {
    var fab = D.getElementById('skfab') || D.querySelector('.k1tb'); if (!fab || !btn || !D.body.contains(btn)) return;
    if (tb && D.body.contains(tb)) return;
    tb = D.createElement('button'); tb.type = 'button'; tb.className = 'spotb toolsb'; tb.textContent = '🧰 الأدوات'; tb.title = 'الأدوات الصفية';
    tb.style.background = '#6d28d9'; tb.style.boxShadow = '0 3px 0 #4c1d95'; tb.style.marginInline = '6px';
    tb.onclick = function (e) { e.stopPropagation(); var f = D.getElementById('skfab') || D.querySelector('.k1tb'); if (f) f.click(); };
    btn.parentNode.insertBefore(tb, btn.nextSibling);
  }
  /* «↺ من البداية» و«✕ إغلاق» داخل الدرس: تظهر حين يغطي الدرس الشاشة كلها (فيختفي شريط المنصة العلوي) */
  var rb = null, cb = null, rbT = 0;
  function isFS() { return !!(D.fullscreenElement || D.webkitFullscreenElement) || window.top === window.self; }
  function exitFS() { try { if (D.fullscreenElement) D.exitFullscreen(); else if (D.webkitFullscreenElement) D.webkitExitFullscreen(); } catch (e) { } }
  function mountNav() {
    if (!btn || !D.body.contains(btn)) return;
    if (!rb || !D.body.contains(rb)) {
      rb = D.createElement('button'); rb.type = 'button'; rb.className = 'spotb navx'; rb.textContent = '↺ البداية'; rb.title = 'إعادة الدرس من البداية';
      rb.onclick = function (e) {
        e.stopPropagation();
        if (!rb.dataset.ok) { rb.dataset.ok = '1'; rb.textContent = '↺ اضغط للتأكيد'; clearTimeout(rbT); rbT = setTimeout(function () { delete rb.dataset.ok; rb.textContent = '↺ البداية'; }, 3000); return; }
        exitFS(); setTimeout(function () { location.reload(); }, 150);
      };
      cb = D.createElement('button'); cb.type = 'button'; cb.className = 'spotb navx'; cb.textContent = '✕ إغلاق'; cb.title = 'إغلاق الدرس';
      cb.onclick = function (e) {
        e.stopPropagation(); exitFS();
        setTimeout(function () { if (window.top !== window.self) { try { window.parent.postMessage('sci-close-player', '*'); } catch (er) { } } else if (history.length > 1) history.back(); else location.href = '../index.html'; }, 150);
      };
      var host = btn.parentNode, last = D.querySelector('.prtb') || D.querySelector('.toolsb') || btn;
      host.insertBefore(rb, (last.parentNode === host ? last.nextSibling : btn.nextSibling)); host.insertBefore(cb, rb.nextSibling);
    }
    var on = isFS(); rb.hidden = !on; cb.hidden = !on;
    /* شريط الاستراتيجية في «ملف القضية» يبدأ بعد آخر أيقونة حتى لا يغطيها */
    var sb = D.querySelector('.k1sbar'), ct = btn.closest('.ctl');
    if (sb && ct) {
      var r = ct.getBoundingClientRect(), avail = innerWidth - 146 - (r.right + 10);
      if (!r.width) return;
      if (avail >= 520) { sb.style.setProperty('left', Math.round(r.right + 10) + 'px', 'important'); sb.style.removeProperty('bottom'); }
      else { sb.style.setProperty('left', Math.round(r.left) + 'px', 'important'); sb.style.setProperty('bottom', Math.round(innerHeight - r.top + 8) + 'px', 'important'); }
    }
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { D.addEventListener(ev, function () { setTimeout(mountNav, 60); }); });
  (function wait(k) { var ok = mount(); mountTools(); mountNav(); if (!ok && k < 150) setTimeout(function () { wait(k + 1); }, 250); })(0);
  setInterval(function () { mount(); mountTools(); mountNav(); }, 2000);
  /* الضغط السريع المتكرر على «التالي» قد يترك شريحتين ظاهرتين فوق بعضهما: نُبقي الشريحة الحالية فقط */
  (function () {
    var host = D.getElementById('screens'); if (!host || !window.MutationObserver) return;
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t); t = setTimeout(function () {
        var on = host.querySelectorAll(':scope > .scr.on'); if (on.length < 2) return;
        var cur = null; try { cur = window.E && E.curSt && E.curSt() && E.curSt().el; } catch (e) { }
        if (!cur || !cur.classList.contains('on')) cur = on[on.length - 1];
        Array.prototype.forEach.call(on, function (x) { if (x !== cur) x.classList.remove('on'); });
      }, 120);
    }).observe(host, { attributes: true, subtree: true, attributeFilter: ['class'] });
  })();
  window.spot = { arm: arm, reset: reset };
})();
