/* قلم التعليق والممحاة: يعمل فوق أي درس أو أداة دون تغيير محتواها.
   - زر عائم ✏️ يفتح شريط الأدوات: قلم، قلم تظليل، ممحاة، ألوان، سُمك، تراجع، مسح، إخفاء.
   - الكتابة تُحفظ لكل شاشة على حدة (محطة/مرحلة)، فتختفي عند الانتقال وتعود عند الرجوع.
   - عند إغلاق القلم يبقى التعليق ظاهرًا ويعود الدرس قابلًا للضغط.
   - ✍️ الخط الجميل: ما يُكتب باليد يتحوّل بعد توقف قصير إلى نص مطبوع بخط الدرس (عربي/إنجليزي)، مع بدائل للاختيار.
     بأداة ✍️: اسحب النص لتحريكه، واسحب المقبض الدائري لتكبيره أو تصغيره، أو اضغط النص لأزرار الحجم والحذف. */
(function(){
  if (window.__penLoaded) return; window.__penLoaded = true;
  var D = document;
  function start(){
    if (!D.body) { D.addEventListener('DOMContentLoaded', start); return; }

    var css = D.createElement('style');
    css.textContent =
      '#pnCv{position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483000;pointer-events:none;touch-action:auto}' +
      '#pnCv.on{pointer-events:auto;touch-action:none;cursor:crosshair}' +
      '#pnCv.er{cursor:cell}' +
      '#pnFab,#pnBar{position:fixed;z-index:2147483001;font-family:inherit;direction:rtl;user-select:none;-webkit-user-select:none;touch-action:none}' +
      '#pnFab{left:10px;top:50%;width:50px;height:50px;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:linear-gradient(145deg,#f5b52e,#e8890c);color:#1b1b1b;font-size:24px;line-height:1;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:grab;display:flex;align-items:center;justify-content:center;padding:0;opacity:.9}' +
      '#pnFab:hover,#pnFab.on{opacity:1}' +
      '#pnFab.on{background:linear-gradient(145deg,#ff5d5d,#c62828);color:#fff}' +
      '#pnFab .dot{position:absolute;top:1px;right:1px;width:12px;height:12px;border-radius:50%;background:#2ecc71;border:2px solid #fff;display:none}' +
      '#pnFab.ink .dot{display:block}' +
      '#pnBar{display:none;flex-direction:column;align-items:center;gap:4px;padding:5px;width:50px;box-sizing:border-box;border-radius:16px;background:rgba(20,28,48,.94);border:1px solid rgba(255,255,255,.2);box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
      '#pnBar.show{display:flex}' +
      '#pnBar button{width:38px;height:38px;flex:none;border-radius:11px;border:2px solid transparent;background:rgba(255,255,255,.1);color:#fff;font-size:19px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}' +
      '#pnBar button.sel{border-color:#ffd54a;background:rgba(255,213,74,.22)}' +
      '#pnBar .grip{height:22px;background:none;font-size:16px;color:#aab6cc;cursor:grab;letter-spacing:-2px}' +
      '#pnBar .sw{width:22px;height:22px;border-radius:50%;border:2px solid #fff;display:block}' +
      '#pnBar .wd{border-radius:50%;background:#fff;display:block}' +
      '#pnBar hr{border:0;border-top:1px solid rgba(255,255,255,.18);margin:1px 0;width:80%}' +
      '#pnPop{position:fixed;display:none;flex-wrap:wrap;gap:7px;padding:9px;width:150px;box-sizing:border-box;justify-content:center;border-radius:14px;background:rgba(20,28,48,.96);border:1px solid rgba(255,255,255,.2);box-shadow:0 8px 24px rgba(0,0,0,.4)}' +
      '#pnPop.show{display:flex}' +
      '#pnPop button.c{width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.35)}' +
      '#pnPop button.c.sel{border-color:#fff;transform:scale(1.15)}' +
      '#pnPop button.w.sel{border-color:#ffd54a}' +
      '@media (max-height:620px){#pnBar button{width:32px;height:32px;font-size:16px}#pnBar{width:44px;gap:3px}#pnBar .grip{height:16px}#pnFab{width:44px;height:44px;font-size:20px}}' +
      '#pnBar button[data-t=tx]{position:relative}#pnBar .lg{position:absolute;bottom:-3px;left:-3px;min-width:17px;height:15px;padding:0 2px;border-radius:7px;background:#ffd54a;color:#1b1b1b;font-size:10px;font-weight:800;line-height:15px}' +
      '#pnAlt{position:fixed;z-index:2147483002;display:none;gap:6px;align-items:center;padding:6px;border-radius:14px;background:rgba(20,28,48,.96);border:1px solid rgba(255,255,255,.25);box-shadow:0 8px 24px rgba(0,0,0,.4);direction:rtl;font-family:inherit;max-width:92vw;flex-wrap:wrap}' +
      '#pnAlt.show{display:flex}#pnAlt button{min-width:38px;height:38px;padding:0 12px;border-radius:10px;border:2px solid transparent;background:rgba(255,255,255,.12);color:#fff;font-size:18px;font-weight:700;font-family:inherit;cursor:pointer}' +
      '#pnAlt input{height:44px;min-width:min(520px,70vw);padding:0 12px;border-radius:10px;border:2px solid #ffd54a;background:#fff;color:#111;font-size:22px;font-weight:700;font-family:inherit;unicode-bidi:plaintext}#pnAlt button.ok{background:#2e7d32}' +
      '#pnAlt button.sel{border-color:#ffd54a;background:rgba(255,213,74,.25)}#pnAlt .wait{color:#ffd54a;font-size:16px;padding:0 8px}' +
      '#pnTip{position:fixed;z-index:2147483002;left:50%;bottom:22px;transform:translateX(-50%);background:rgba(20,28,48,.95);color:#fff;padding:9px 16px;border-radius:12px;font-size:17px;font-family:inherit;direction:rtl;display:none;max-width:90vw;text-align:center}#pnTip.show{display:block}' +
      '@media print{#pnCv,#pnFab,#pnBar,#pnAlt,#pnTip{display:none!important}}';
    D.head.appendChild(css);

    var cv = D.createElement('canvas'); cv.id = 'pnCv';
    var fab = D.createElement('button'); fab.id = 'pnFab'; fab.type = 'button';
    fab.title = 'قلم التعليق (اسحبه لتغيير مكانه)'; fab.setAttribute('aria-label', 'قلم التعليق');
    fab.innerHTML = '✏️<span class="dot"></span>';
    var bar = D.createElement('div'); bar.id = 'pnBar';
    var COLORS = ['#e53935', '#1e63d6', '#16a34a', '#ffd400', '#111111', '#ffffff', '#8e24aa', '#ff7a00'];
    var SIZES = [3, 6, 11];
    bar.innerHTML =
      '<button class="grip" data-g="1" title="اسحب لتحريك الأدوات">⠿⠿</button>' +
      '<button data-t="pen" title="قلم">🖊️</button><button data-t="tx" title="خط جميل: اكتب بيدك فتتحول الكتابة إلى خط مطبوع (اضغط مرة أخرى لتبديل العربية/الإنجليزية)">✍️<span class="lg">ع</span></button><button data-t="hl" title="قلم تظليل">🖍️</button><button data-t="er" title="ممحاة">🧽</button>' +
      '<button data-p="c" title="اللون"><span class="sw"></span></button><button data-p="w" title="السُّمك"><span class="wd"></span></button><hr>' +
      '<button data-a="undo" title="تراجع">↶</button><button data-a="redo" title="إعادة">↷</button><button data-a="clear" title="مسح كتابة هذه الشاشة">🗑️</button><button data-a="hide" title="إخفاء الكتابة / إظهارها">👁️</button>' +
      '<div id="pnPop"></div>';
    var alt = D.createElement('div'); alt.id = 'pnAlt'; var tip = D.createElement('div'); tip.id = 'pnTip';
    D.body.appendChild(cv); D.body.appendChild(bar); D.body.appendChild(fab); D.body.appendChild(alt); D.body.appendChild(tip);
    var pop = bar.querySelector('#pnPop'), popKind = '';
    var ctx = cv.getContext('2d');
    var st = { on: false, tool: 'pen', color: COLORS[0], w: 1, hidden: false, lang: 'ar' };
    try { st.lang = localStorage.getItem('pn-lang') === 'en' ? 'en' : 'ar'; } catch (x) {}
    var pages = {}, redo = {}, key = '', cur = null;

    /* مفتاح الشاشة الحالية: الرابط + أول عنوان ظاهر */
    function shown(e){
      if (bar.contains(e) || e === fab) return false;
      var r = e.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth)) return false;
      var s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity !== 0;
    }
    /* العنوان ظاهر فعلًا في الأعلى وليس خلف شاشة أخرى أثناء الانتقال */
    function onTop(e){
      var r = e.getBoundingClientRect(), x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
      var list = D.elementsFromPoint ? D.elementsFromPoint(x, y) : [];
      for (var i = 0; i < list.length; i++) { var h = list[i]; if (h === cv || h === fab || bar.contains(h)) continue; return e.contains(h); }
      return false;
    }
    function label(e){ return (e.getAttribute('title') || e.textContent || '').replace(/[✓✔☑✅★⭐]/g, '').replace(/\s+/g, ' ').trim().slice(0, 50); }
    /* مؤشر المحطة الحالية في شريط التنقل (cur/active/aria-current...)، وإلا العناوين الظاهرة */
    function screenId(){
      var out = [], els = D.querySelectorAll('[aria-current=true],[aria-current=page],[aria-current=step],.cur,.current,.active');
      for (var i = 0; i < els.length && out.length < 4; i++) {
        var e = els[i], aria = e.hasAttribute('aria-current');
        if (!aria && !(e.parentElement && e.parentElement.children.length >= 6)) continue;
        if (!shown(e)) continue;
        var t = label(e); if (t) out.push(t);
      }
      var hs = D.querySelectorAll('h1,h2,h3,#pg,.pg,.pager,.counter'), n = 0;
      for (var j = 0; j < hs.length && n < 3; j++) if (shown(hs[j]) && onTop(hs[j])) { out.push(label(hs[j])); n++; }
      return out.join('¦');
    }
    function computeKey(){ return location.pathname + location.hash + '|' + screenId(); }
    function strokes(){ return pages[key] || (pages[key] = []); }

    function size(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
    }
    function baseW(){ return Math.max(1, Math.min(innerWidth, innerHeight) / 700); }
    function px(p){ return [p[0] * innerWidth, p[1] * innerWidth - scrollY]; }
    function font(){ var f = ''; try { f = getComputedStyle(D.body).fontFamily || ''; } catch (x) {} return (f ? f + ',' : '') + '"IBM Plex Sans Arabic","Readex Pro",Tahoma,Arial,sans-serif'; }
    function dark(c){ var m = /^#(..)(..)(..)$/.exec(c || ''); if (!m) return true; return (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 1000 < 150; }
    function paintText(s){
      var fs = s.h * innerWidth, y = s.y * innerWidth - scrollY, rtl = s.dir !== 'ltr';
      ctx.save();
      ctx.font = '700 ' + fs + 'px ' + font(); ctx.textBaseline = 'middle';
      try { ctx.direction = rtl ? 'rtl' : 'ltr'; } catch (x) {}
      ctx.textAlign = rtl ? 'right' : 'left';
      var x = (rtl ? s.x : s.xl) * innerWidth;
      ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, fs * .14);
      ctx.strokeStyle = dark(s.c) ? 'rgba(255,255,255,.92)' : 'rgba(20,20,20,.85)';
      ctx.strokeText(s.s, x, y); ctx.fillStyle = s.c; ctx.fillText(s.s, x, y);
      ctx.restore();
    }
    function paint(s){
      if (s.t === 'tx') { paintText(s); return; }
      var pts = s.p; if (!pts.length) return;
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var b = baseW();
      if (s.t === 'er') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = 'rgba(0,0,0,1)'; ctx.lineWidth = (SIZES[s.w] * 4 + 14) * b; }
      else if (s.t === 'hl') { ctx.globalAlpha = .35; ctx.strokeStyle = s.c; ctx.lineWidth = (SIZES[s.w] * 3 + 12) * b; ctx.lineCap = 'butt'; }
      else { ctx.strokeStyle = s.c; ctx.lineWidth = SIZES[s.w] * b; }
      ctx.beginPath();
      var a = px(pts[0]); ctx.moveTo(a[0], a[1]);
      if (pts.length === 1) ctx.lineTo(a[0] + .01, a[1]);
      for (var i = 1; i < pts.length - 1; i++) {
        var p = px(pts[i]), q = px(pts[i + 1]);
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      }
      if (pts.length > 1) { var z = px(pts[pts.length - 1]); ctx.lineTo(z[0], z[1]); }
      ctx.stroke(); ctx.restore();
    }
    function draw(){
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (!st.hidden) strokes().forEach(paint);
      if (SEL && (!st.on || st.hidden || strokes().indexOf(SEL) < 0)) SEL = null;
      if (SEL && st.tool === 'tx') {
        var bx = tbox(SEL), sy = scrollY, hx = bx.rtl ? bx.l : bx.r, hy = bx.b - sy;
        ctx.save(); ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeStyle = '#1e88e5';
        ctx.strokeRect(bx.l, bx.t - sy, bx.r - bx.l, bx.b - bx.t); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fillStyle = '#1e88e5'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 6, hy - 6); ctx.lineTo(hx + 6, hy + 6); ctx.moveTo(hx + 6, hy - 1); ctx.lineTo(hx + 6, hy + 6); ctx.lineTo(hx - 1, hy + 6); ctx.moveTo(hx - 6, hy + 1); ctx.lineTo(hx - 6, hy - 6); ctx.lineTo(hx + 1, hy - 6); ctx.stroke();
        ctx.restore();
      }
      var has = strokes().some(function(s){ return s.t !== 'er'; });
      fab.classList.toggle('ink', has && !st.on);
    }
    function refreshKey(){ var k = computeKey(); if (k !== key) { if (HW && HW.pend.length) hwFlush(); if (alt) hideAlt(); SEL = null; key = k; draw(); } }
    /* تحريك النص المطبوع وتغيير حجمه */
    var SEL = null, TX = null;
    function tbox(s){
      var fs = s.h * innerWidth, rtl = s.dir !== 'ltr';
      ctx.save(); ctx.font = '700 ' + fs + 'px ' + font(); var w = ctx.measureText(s.s).width; ctx.restore();
      var l = rtl ? s.x * innerWidth - w : s.xl * innerWidth, r = l + w, cy = s.y * innerWidth, pad = Math.max(8, fs * .12);
      return { l: l - pad, r: r + pad, t: cy - fs * .62, b: cy + fs * .62, w: w, fs: fs, rtl: rtl, cy: cy };
    }
    function hitText(e){
      var x = e.clientX, y = e.clientY + scrollY, arr = strokes();
      if (SEL && arr.indexOf(SEL) >= 0) { var b = tbox(SEL), hx = b.rtl ? b.l : b.r; if (Math.hypot(x - hx, y - b.b) < 32) return { it: SEL, rs: true, b: b }; }
      for (var i = arr.length - 1; i >= 0; i--) { var s = arr[i]; if (s.t !== 'tx') continue; var q = tbox(s); if (x >= q.l - 6 && x <= q.r + 6 && y >= q.t - 6 && y <= q.b + 6) return { it: s, rs: false, b: q }; }
      return null;
    }
    function setH(it, h){ var bx = tbox(it); h = Math.max(12 / innerWidth, Math.min(420 / innerWidth, h)); it.h = h; var nb = tbox(it); if (it.dir === 'ltr') it.x = (nb.r - Math.max(8, nb.fs * .12)) / innerWidth; else it.xl = (nb.l + Math.max(8, nb.fs * .12)) / innerWidth; }

    /* الرسم */
    function pt(e){ return [e.clientX / innerWidth, (e.clientY + scrollY) / innerWidth]; }
    cv.addEventListener('pointerdown', function(e){
      if (!st.on) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      if (st.hidden) { st.hidden = false; }
      refreshKey();
      if (st.tool === 'tx') {
        var hit = hitText(e);
        if (hit) {
          clearTimeout(HW.t); hideAlt(); SEL = hit.it;
          var ax = hit.b.rtl ? hit.it.x * innerWidth : hit.it.xl * innerWidth, ay = hit.b.cy - scrollY;
          TX = { it: hit.it, rs: hit.rs, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, h0: hit.it.h, ax: ax, ay: ay, d0: Math.max(10, Math.hypot(e.clientX - ax, e.clientY - ay)) };
          draw(); return;
        }
        if (SEL) { SEL = null; draw(); }
        hwDown(pt(e));
      }
      cur = { t: st.tool === 'tx' ? 'pen' : st.tool, c: st.color, w: st.w, p: [pt(e)] };
      if (st.tool === 'tx') { cur.hw = 1; cur.tm = [Date.now() - HW.t0]; cur.k = key; HW.pend.push(cur); }
      strokes().push(cur); redo[key] = []; draw();
    });
    cv.addEventListener('pointermove', function(e){
      if (TX) {
        e.preventDefault(); var it = TX.it;
        if (Math.hypot(e.clientX - TX.x0, e.clientY - TX.y0) > 4) TX.moved = true;
        if (TX.rs) setH(it, TX.h0 * Math.hypot(e.clientX - TX.ax, e.clientY - TX.ay) / TX.d0);
        else { var dx = (e.clientX - TX.lx) / innerWidth, dy = (e.clientY - TX.ly) / innerWidth; it.x += dx; it.xl += dx; it.y += dy; }
        TX.lx = e.clientX; TX.ly = e.clientY; draw(); return;
      }
      if (!cur) return; e.preventDefault();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (var i = 0; i < list.length; i++) { cur.p.push(pt(list[i])); if (cur.tm) cur.tm.push(Date.now() - HW.t0); }
      draw();
    });
    function end(){ if (TX) { var t = TX; TX = null; draw(); if (!t.moved || t.rs) showAlt(t.it, tbox(t.it)); return; } var was = cur; cur = null; draw(); if (was && was.hw) { clearTimeout(HW.t); HW.t = setTimeout(hwFlush, 950); } }

    /* ✍️ الخط الجميل: التعرّف على الكتابة اليدوية وتحويلها إلى نص مطبوع */
    var HW = { pend: [], t: 0, t0: Date.now(), warned: false, altT: 0 };
    function bbox(list){
      var a = [1e9, 1e9, -1e9, -1e9];
      list.forEach(function(s){ s.p.forEach(function(p){ var x = p[0] * innerWidth, y = p[1] * innerWidth; if (x < a[0]) a[0] = x; if (y < a[1]) a[1] = y; if (x > a[2]) a[2] = x; if (y > a[3]) a[3] = y; }); });
      return { l: a[0], t: a[1], r: a[2], b: a[3], w: Math.max(1, a[2] - a[0]), h: Math.max(1, a[3] - a[1]) };
    }
    function hwDown(p){
      clearTimeout(HW.t); hideAlt();
      if (!HW.pend.length) { HW.t0 = Date.now(); return; }
      var b = bbox(HW.pend), x = p[0] * innerWidth, y = p[1] * innerWidth, m = Math.max(40, b.h * 1.3);
      if (HW.pend[0].k !== key || x < b.l - m * 2 || x > b.r + m * 2 || y < b.t - m || y > b.b + m) { hwFlush(); HW.t0 = Date.now(); }
    }
    function tipMsg(m, ms){ tip.textContent = m; tip.classList.add('show'); clearTimeout(tip._t); tip._t = setTimeout(function(){ tip.classList.remove('show'); }, ms || 2600); }
    function recognize(ink, lang){
      var W = innerWidth, H = innerHeight;
      function google(){
        return fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ options: 'enable_pre_space', requests: [{ writing_guide: { writing_area_width: W, writing_area_height: H }, ink: ink, language: lang }] })
        }).then(function(r){ return r.json(); }).then(function(d){
          if (!d || d[0] !== 'SUCCESS' || !d[1] || !d[1][0] || !d[1][0][1]) throw new Error('no result');
          return d[1][0][1];
        });
      }
      var N = navigator;
      if (N.queryHandwritingRecognizer && N.createHandwritingRecognizer && window.HandwritingStroke) {
        return N.queryHandwritingRecognizer({ languages: [lang] }).then(function(ok){
          if (!ok) return google();
          return N.createHandwritingRecognizer({ languages: [lang] }).then(function(rec){
            var dr = rec.startDrawing({ recognitionType: 'text', alternatives: 4 });
            ink.forEach(function(s){ var k = new HandwritingStroke(); for (var i = 0; i < s[0].length; i++) k.addPoint({ x: s[0][i], y: s[1][i], t: s[2][i] }); dr.addStroke(k); });
            return dr.getPrediction().then(function(ps){ try { rec.finish(); } catch (x) {} var out = (ps || []).map(function(p){ return p.text; }).filter(Boolean); if (!out.length) throw new Error('empty'); return out; });
          });
        }).catch(google);
      }
      return google();
    }
    function hwFlush(){
      clearTimeout(HW.t);
      var g = HW.pend.splice(0); if (!g.length) return;
      var k = g[0].k, list = pages[k] || [];
      g = g.filter(function(s){ return list.indexOf(s) >= 0 && s.p.length; }); if (!g.length) return;
      var b = bbox(g), sy = scrollY;
      var ink = g.map(function(s){ var xs = [], ys = [], ts = []; s.p.forEach(function(p, i){ xs.push(Math.round(p[0] * innerWidth)); ys.push(Math.round(p[1] * innerWidth - sy)); ts.push(s.tm && s.tm[i] != null ? s.tm[i] : i * 10); }); return [xs, ys, ts]; });
      var lang = st.lang;
      showAlt(null, b, '⏳ جارٍ التحويل…');
      recognize(ink, lang).then(function(c){
        c = (c || []).map(function(x){ return String(x).trim(); }).filter(Boolean);
        if (!c.length) throw new Error('empty');
        var arr = pages[k] || [], at = arr.indexOf(g[0]); if (at < 0) { hideAlt(); return; }
        g.forEach(function(s){ var i = arr.indexOf(s); if (i >= 0) arr.splice(i, 1); });
        var rtl = /[\u0600-\u06FF]/.test(c[0]) || lang === 'ar';
        var fs = Math.max(18, Math.min(b.h * .55, innerWidth * .045));
        ctx.save(); ctx.font = '700 ' + fs + 'px ' + font(); var tw = ctx.measureText(c[0]).width; ctx.restore();
        if (tw > b.w * 1.6 && b.w > 30) fs = Math.max(16, fs * b.w * 1.6 / tw);
        var it = { t: 'tx', s: c[0], alts: c.slice(0, 5), c: g[0].c, w: g[0].w, x: b.r / innerWidth, xl: b.l / innerWidth, y: (b.t + b.h / 2) / innerWidth, h: fs / innerWidth, dir: rtl ? 'rtl' : 'ltr', src: g };
        setH(it, it.h);
        arr.splice(Math.min(at, arr.length), 0, it); pages[k] = arr; redo[k] = [];
        if (k === key) { SEL = it; draw(); showAlt(it, tbox(it)); } else { draw(); hideAlt(); }
      }).catch(function(){
        hideAlt();
        if (!HW.warned) { HW.warned = true; tipMsg('تعذّر تحويل الكتابة إلى خط مطبوع. تحتاج هذه الميزة اتصالًا بالإنترنت؛ ستبقى كتابتك كما هي.', 4200); }
      });
    }
    function hideAlt(){ clearTimeout(HW.altT); alt.classList.remove('show'); alt._it = null; }
    function showAlt(it, b, msg){
      alt.innerHTML = msg ? '<span class="wait">' + msg + '</span>' :
        it.alts.map(function(a, i){ return '<button data-i="' + i + '" class="' + (a === it.s ? 'sel' : '') + '">' + a.replace(/[&<>]/g, '') + '</button>'; }).join('') +
        '<button data-e="1" title="تعديل النص بلوحة المفاتيح">⌨️ تعديل</button><button data-z="-1" title="تصغير">A−</button><button data-z="1" title="تكبير">A+</button><button data-r="1" title="إعادة الكتابة اليدوية">✍️↩</button><button data-d="1" title="حذف النص">🗑️</button><button data-x="1" title="إغلاق">✖</button>';
      alt._it = it; alt.classList.add('show');
      var top = b.t - scrollY, h = alt.offsetHeight || 50, w = alt.offsetWidth || 200;
      var y = top - h - 10; if (y < 6) y = Math.min(innerHeight - h - 6, b.b - scrollY + 10);
      var x = Math.max(6, Math.min(innerWidth - w - 6, b.r - w));
      alt.style.left = x + 'px'; alt.style.top = y + 'px';
      clearTimeout(HW.altT); if (!msg) HW.altT = setTimeout(hideAlt, 7000);
    }
    alt.addEventListener('pointerdown', function(e){ e.stopPropagation(); });
    ['keydown', 'keyup', 'keypress'].forEach(function(t){ alt.addEventListener(t, function(e){ e.stopPropagation(); if (t === 'keydown' && alt._it) { if (e.key === 'Enter') { e.preventDefault(); saveEdit(alt._it); } else if (e.key === 'Escape') { e.preventDefault(); var it = alt._it; showAlt(it, tbox(it)); } } }); });
    /* تعديل النص بلوحة المفاتيح */
    function editText(it){
      clearTimeout(HW.altT);
      alt.innerHTML = '<input type="text" dir="auto" autocomplete="off" spellcheck="false"><button class="ok" data-ok="1" title="حفظ">✔ حفظ</button><button data-x="1" title="إلغاء">✖</button>';
      alt._it = it; alt.classList.add('show');
      var inp = alt.querySelector('input'); inp.value = it.s;
      alt.style.top = '12px'; alt.style.left = Math.max(6, (innerWidth - alt.offsetWidth) / 2) + 'px';
      setTimeout(function(){ try { inp.focus(); inp.select(); } catch (x) {} }, 30);
    }
    function saveEdit(it){
      var inp = alt.querySelector('input'); if (!inp) return;
      var v = inp.value.replace(/\s+/g, ' ').trim(), arr = strokes();
      try { inp.blur(); } catch (x) {}
      if (!v) { var i = arr.indexOf(it); if (i >= 0) arr.splice(i, 1); SEL = null; hideAlt(); draw(); return; }
      var bx = tbox(it), rtl = /[\u0600-\u06FF]/.test(v);
      it.s = v; if (it.alts.indexOf(v) < 0) it.alts = [v].concat(it.alts).slice(0, 5);
      if (rtl !== bx.rtl) { if (rtl) it.x = (bx.r - Math.max(8, bx.fs * .12)) / innerWidth; else it.xl = (bx.l + Math.max(8, bx.fs * .12)) / innerWidth; }
      it.dir = rtl ? 'rtl' : 'ltr'; setH(it, it.h); SEL = it; draw(); showAlt(it, tbox(it));
    }
    alt.addEventListener('click', function(e){
      var btn = e.target.closest('button'), it = alt._it; if (!btn || !it) return; e.stopPropagation();
      if (btn.dataset.x) { hideAlt(); return; }
      var arr = strokes();
      if (btn.dataset.e) { editText(it); return; }
      if (btn.dataset.ok) { saveEdit(it); return; }
      if (btn.dataset.z) { setH(it, it.h * (btn.dataset.z === '1' ? 1.2 : 1 / 1.2)); draw(); showAlt(it, tbox(it)); return; }
      if (btn.dataset.d) { var di = arr.indexOf(it); if (di >= 0) arr.splice(di, 1); SEL = null; hideAlt(); draw(); return; }
      if (btn.dataset.r) { var i = arr.indexOf(it); if (i >= 0) { arr.splice.apply(arr, [i, 1].concat(it.src.map(function(s){ var c = { t: 'pen', c: s.c, w: s.w, p: s.p }; return c; }))); } hideAlt(); draw(); return; }
      it.s = it.alts[+btn.dataset.i]; it.dir = /[\u0600-\u06FF]/.test(it.s) ? 'rtl' : 'ltr'; draw();
      [].forEach.call(alt.querySelectorAll('[data-i]'), function(x){ x.classList.toggle('sel', x === btn); });
      clearTimeout(HW.altT); HW.altT = setTimeout(hideAlt, 5000);
    });
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

    /* شريط الأدوات */
    function sync(){
      cv.classList.toggle('on', st.on); cv.classList.toggle('er', st.tool === 'er');
      fab.classList.toggle('on', st.on); bar.classList.toggle('show', st.on);
      if (!st.on) closePop();
      fab.innerHTML = (st.on ? '✖' : '✏️') + '<span class="dot"></span>';
      fab.title = st.on ? 'إغلاق القلم (اسحبه لتغيير مكانه)' : 'قلم التعليق (اسحبه لتغيير مكانه)';
      [].forEach.call(bar.querySelectorAll('[data-t]'), function(b){ b.classList.toggle('sel', b.dataset.t === st.tool); });
      bar.querySelector('.sw').style.background = st.color;
      var d = SIZES[st.w] + 4; var wd = bar.querySelector('.wd'); wd.style.width = d + 'px'; wd.style.height = d + 'px';
      bar.querySelector('[data-a=hide]').textContent = st.hidden ? '🙈' : '👁️';
      bar.querySelector('.lg').textContent = st.lang === 'ar' ? 'ع' : 'En';
      if (!st.on) { hwFlush(); hideAlt(); }
      if (popKind) fillPop();
      draw(); place();
    }
    function fillPop(){
      pop.innerHTML = popKind === 'c'
        ? COLORS.map(function(c){ return '<button class="c' + (c === st.color ? ' sel' : '') + '" data-c="' + c + '" title="لون" style="background:' + c + '"></button>'; }).join('')
        : SIZES.map(function(z, i){ return '<button class="w' + (i === st.w ? ' sel' : '') + '" data-w="' + i + '" title="السُّمك"><span class="wd" style="width:' + (z + 4) + 'px;height:' + (z + 4) + 'px"></span></button>'; }).join('');
    }
    function closePop(){ popKind = ''; pop.classList.remove('show'); }
    bar.addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b || b.dataset.g) return;
      e.stopPropagation();
      if (b.dataset.t) {
        if (b.dataset.t === 'tx' && st.tool === 'tx') { st.lang = st.lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('pn-lang', st.lang); } catch (x) {} tipMsg(st.lang === 'ar' ? '✍️ الخط الجميل: الكتابة بالعربية' : '✍️ Handwriting: English'); }
        else if (b.dataset.t === 'tx') tipMsg('✍️ اكتب بيدك ثم توقّف لحظة فتتحوّل الكتابة إلى خط مطبوع. اسحب النص لتحريكه، واسحب المقبض الأزرق لتغيير حجمه. اضغط ✍️ مرة أخرى للتبديل بين العربية والإنجليزية.', 5000);
        if (b.dataset.t !== 'tx') hwFlush();
        st.tool = b.dataset.t; closePop();
      }
      else if (b.dataset.p) { if (popKind === b.dataset.p) closePop(); else { popKind = b.dataset.p; fillPop(); pop.classList.add('show'); } }
      else if (b.dataset.c) { st.color = b.dataset.c; if (st.tool === 'er') st.tool = 'pen'; closePop(); }
      else if (b.dataset.w) { st.w = +b.dataset.w; closePop(); }
      else {
        var a = b.dataset.a, s = strokes(), r = redo[key] || (redo[key] = []);
        clearTimeout(HW.t); HW.pend = []; hideAlt(); SEL = null;
        if (a === 'undo' && s.length) r.push(s.pop());
        else if (a === 'redo' && r.length) s.push(r.pop());
        else if (a === 'clear' && s.length) { redo[key] = s.slice().reverse(); pages[key] = []; }
        else if (a === 'hide') st.hidden = !st.hidden;
        closePop();
      }
      sync();
    });
    cv.addEventListener('pointerdown', closePop, true);

    /* المكان: الزر والأدوات عمود واحد يُسحب معًا، ويُحفظ مكانه على الجهاز */
    var pos = null;
    try { pos = JSON.parse(localStorage.getItem('pn-pos') || 'null'); } catch (x) {}
    function fabSize(){ return fab.offsetWidth || 50; }
    function place(){
      var f = fabSize(), bw = bar.offsetWidth || f, bh = st.on ? (bar.offsetHeight || 0) : 0, gap = 6;
      var x, y;
      if (pos) { x = pos.x * innerWidth; y = pos.y * innerHeight; }
      else { x = 10; y = (innerHeight - f - (st.on ? bh + gap : 0)) / 2; }
      x = Math.max(4, Math.min(innerWidth - f - 4, x));
      y = Math.max(4, Math.min(innerHeight - f - 4, y));
      fab.style.left = x + 'px'; fab.style.top = y + 'px';
      if (!st.on) return;
      var bx = x + (f - bw) / 2, by = y + f + gap;
      if (by + bh > innerHeight - 4) {                     /* لا مكان تحت الزر: فوقه */
        by = y - gap - bh;
        if (by < 4) {                                       /* ولا فوقه: بجانبه */
          by = Math.max(4, Math.min(innerHeight - bh - 4, y + f / 2 - bh / 2));
          bx = x + f / 2 < innerWidth / 2 ? x + f + gap : x - gap - bw;
        }
      }
      bar.style.left = bx + 'px'; bar.style.top = by + 'px';
      if (pop.classList.contains('show')) {
        var btn = bar.querySelector('[data-p=' + popKind + ']').getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
        var px2 = bx + bw / 2 < innerWidth / 2 ? bx + bw + 8 : bx - pw - 8;
        pop.style.left = px2 + 'px'; pop.style.top = Math.max(4, Math.min(innerHeight - ph - 4, btn.top + btn.height / 2 - ph / 2)) + 'px';
      }
    }
    var drag = null;
    function dragStart(e, isFab){
      drag = { x: e.clientX, y: e.clientY, moved: false, fx: fab.getBoundingClientRect().left, fy: fab.getBoundingClientRect().top, fab: isFab, el: e.currentTarget };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault();
    }
    function dragMove(e){
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
      drag.moved = true; fab.style.cursor = 'grabbing';
      pos = { x: (drag.fx + dx) / innerWidth, y: (drag.fy + dy) / innerHeight };
      place();
    }
    function dragEnd(){
      if (!drag) return;
      var d = drag; drag = null; fab.style.cursor = '';
      if (d.moved) { try { localStorage.setItem('pn-pos', JSON.stringify(pos)); } catch (x) {} return; }
      if (d.fab) { st.on = !st.on; if (st.on) { refreshKey(); st.hidden = false; } sync(); }
    }
    fab.addEventListener('pointerdown', function(e){ dragStart(e, true); });
    var grip = bar.querySelector('.grip');
    grip.addEventListener('pointerdown', function(e){ dragStart(e, false); });
    [fab, grip].forEach(function(el){
      el.addEventListener('pointermove', dragMove);
      el.addEventListener('pointerup', dragEnd);
      el.addEventListener('pointercancel', function(){ drag = null; fab.style.cursor = ''; });
    });
    fab.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); });
    fab.addEventListener('dblclick', function(e){ e.preventDefault(); pos = null; try { localStorage.removeItem('pn-pos'); } catch (x) {} place(); });

    /* متابعة تغيّر الشاشة (المحطات والمراحل) والتمرير وتغيير الحجم */
    var tm = 0;
    function later(){ clearTimeout(tm); tm = setTimeout(refreshKey, 120); }
    new MutationObserver(function(ms){
      for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t === bar || bar.contains(t) || t === fab || fab.contains(t)) continue; later(); return; }
    }).observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    addEventListener('hashchange', later);
    addEventListener('scroll', function(){ draw(); later(); }, { passive: true });
    addEventListener('resize', function(){ size(); place(); });

    window.__penKey = function(){ return key; };
    window.__penPages = function(){ return pages; };
    setInterval(function(){ if (!cur && !D.hidden) refreshKey(); }, 700);
    key = computeKey(); size(); sync();
  }
  start();
})();

