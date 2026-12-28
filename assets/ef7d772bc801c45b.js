/* محاكاة الفصل السابع: الغلاف الجوي المتحرك */
window.SIMS = (function () {
  var S = {};
  function mk(c, w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; c.appendChild(cv); return cv; }
  function ctrl(c, html) { var d = document.createElement('div'); d.className = 'ctrl'; d.innerHTML = html; c.appendChild(d); return d; }
  function loop(f) { var on = true; (function k(t) { if (!on) return; f(t); requestAnimationFrame(k); })(performance.now()); return function () { on = false; }; }
  function F(x, sz, w) { x.font = (w || 800) + ' ' + sz + 'px Cairo, Tahoma, sans-serif'; }
  function txt(x, s, X, Y, sz, col, al) { F(x, sz); x.fillStyle = col || '#fff'; x.textAlign = al || 'center'; x.direction = 'rtl'; x.fillText(s, X, Y); }
  var AR = '٠١٢٣٤٥٦٧٨٩'; function n(v) { return String(v).replace(/\d/g, function (d) { return AR[d]; }).replace('.', '٫'); }

  // خصائص الهواء + طاقة الشمس = الطقس اليومي
  S.airprops = function (c, b, U) {
    var cv = mk(c, 1000, 460), x = cv.getContext('2d');
    var ct = ctrl(c, '<div class="seg" role="group" aria-label="مكوّنات الطقس">' + [['s', '☀ طاقة الشمس'], ['h', '🌡 يخزّن الحرارة'], ['v', '💧 يحمل البخار'], ['p', '⬇ يولّد ضغطًا']].map(function (q) { return '<button type="button" data-k="' + q[0] + '" aria-pressed="false">' + q[1] + '</button>'; }).join('') + '</div><div class="read" id="apR" aria-live="polite"></div>');
    var on = { s: 0, h: 0, v: 0, p: 0 }, lv = { s: 0, h: 0, v: 0, p: 0, cl: 0 }, R = ct.querySelector('#apR'), i;
    var vap = [], rain = [], wind = [], warm = [];
    for (i = 0; i < 40; i++) vap.push({ x: 40 + Math.random() * 380, p: Math.random() });
    for (i = 0; i < 80; i++) rain.push({ x: Math.random(), p: Math.random() });
    for (i = 0; i < 9; i++) wind.push({ y: 235 + (i % 5) * 26, p: i / 9 });
    for (i = 0; i < 7; i++) warm.push({ x: 590 + i * 58, p: (i * 0.37) % 1 });
    function say() {
      var m, k = on.h + on.v + on.p;
      if (!on.s) m = k ? 'خصائص الهواء موجودة، لكن <b>لا طاقة</b> تحرّكها. فعّل طاقة الشمس.' : 'ابدأ بتفعيل <b>طاقة الشمس</b>.';
      else if (k === 3) m = '🎉 اكتمل <b>الطقس اليومي</b>: حرارة وغيوم وأمطار ورياح.';
      else if (!k) m = 'وصلت الطاقة. أضف الآن <b>خصائص الهواء</b>.';
      else m = [on.h ? 'خزّن الهواء الحرارة ← <b>ارتفعت حرارة الجو</b>.' : '', on.v ? 'حمل الهواء البخار ← <b>غيوم وأمطار</b>.' : '', on.p ? (on.h ? 'اختلف الضغط ← <b>هبّت الرياح</b>.' : 'للهواء ضغط، لكنه <b>متساوٍ</b> ما لم يسخن الهواء، فلا رياح.') : ''].filter(Boolean).join('<br>');
      R.innerHTML = m;
    }
    ct.querySelectorAll('[data-k]').forEach(function (bt) { bt.onclick = function () { var k = bt.dataset.k; on[k] = on[k] ? 0 : 1; bt.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); say(); }; });
    say();
    function mix(a, b2, f) { return 'rgb(' + a.map(function (v, j) { return Math.round(v + (b2[j] - v) * f); }).join(',') + ')'; }
    function puff(X, Y, r, a, d) { var g = x.createRadialGradient(X - r * .25, Y - r * .35, r * .1, X, Y, r); g.addColorStop(0, 'rgba(' + d + ',' + a + ')'); g.addColorStop(.6, 'rgba(' + d + ',' + a * .75 + ')'); g.addColorStop(1, 'rgba(' + d + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 6.3); x.fill(); }
    function arrow(x1, y1, x2, y2, col, w) { var a = Math.atan2(y2 - y1, x2 - x1); x.strokeStyle = x.fillStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.beginPath(); x.moveTo(x2 + Math.cos(a) * w * 2.4, y2 + Math.sin(a) * w * 2.4); x.lineTo(x2 + Math.cos(a + 2.2) * w * 2.2, y2 + Math.sin(a + 2.2) * w * 2.2); x.lineTo(x2 + Math.cos(a - 2.2) * w * 2.2, y2 + Math.sin(a - 2.2) * w * 2.2); x.fill(); }
    function pill(s, X, Y, col) { F(x, 24); x.direction = 'rtl'; var w = x.measureText(s).width + 30; x.fillStyle = 'rgba(8,20,40,.78)'; x.beginPath(); x.roundRect ? x.roundRect(X - w / 2, Y - 27, w, 40, 12) : x.rect(X - w / 2, Y - 27, w, 40); x.fill(); txt(x, s, X, Y + 2, 24, col); }
    var t0 = 0;
    return loop(function (tm) {
      var dt = Math.min(.05, (tm - t0) / 1000); t0 = tm; var T = tm / 1000, g;
      var go = { s: on.s, h: on.s && on.h, v: on.s && on.v, p: on.p, cl: on.s && on.v };
      Object.keys(lv).forEach(function (k) { var sp = k === 'cl' ? .35 : 1.4; lv[k] += Math.max(-dt * 1.4, Math.min(dt * sp, go[k] - lv[k])); });
      var blow = Math.min(lv.p, lv.h);
      g = x.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, mix([22, 34, 62], [52, 132, 205], lv.s)); g.addColorStop(1, mix([58, 72, 104], [200, 230, 248], lv.s)); x.fillStyle = g; x.fillRect(0, 0, 1000, 460);
      if (lv.s > .02) { x.globalAlpha = lv.s; puff(880, 70, 150, .55, '255,226,130'); g = x.createRadialGradient(872, 62, 4, 880, 70, 44); g.addColorStop(0, '#FFFBE6'); g.addColorStop(1, '#FBBF24'); x.fillStyle = g; x.beginPath(); x.arc(880, 70, 44, 0, 6.3); x.fill();
        for (i = 0; i < 4; i++) { var o = (T * .5 + i / 4) % 1; x.globalAlpha = lv.s * (1 - Math.abs(o - .5) * 1.6); arrow(850 - i * 62 - o * 34, 118 + o * 120, 838 - i * 62 - o * 34, 158 + o * 120, '#FDE047', 5); } x.globalAlpha = 1; }
      // تلال ويابسة وبحر
      x.fillStyle = mix([44, 56, 70], [126, 150, 140], lv.s); x.beginPath(); x.moveTo(470, 350); x.quadraticCurveTo(600, 235, 730, 320); x.quadraticCurveTo(850, 225, 1000, 300); x.lineTo(1000, 400); x.lineTo(470, 400); x.fill();
      g = x.createLinearGradient(0, 340, 0, 460); g.addColorStop(0, mix([64, 60, 50], [214, 178, 112], lv.s)); g.addColorStop(1, mix([40, 36, 30], [150, 112, 62], lv.s)); x.fillStyle = g; x.beginPath(); x.moveTo(430, 460); x.quadraticCurveTo(480, 352, 600, 346); x.lineTo(1000, 338); x.lineTo(1000, 460); x.fill();
      g = x.createLinearGradient(0, 350, 0, 460); g.addColorStop(0, mix([26, 48, 78], [44, 142, 190], lv.s)); g.addColorStop(1, mix([12, 24, 44], [10, 72, 120], lv.s)); x.fillStyle = g; x.beginPath(); x.moveTo(0, 460); x.lineTo(0, 358); for (i = 0; i <= 500; i += 10) x.lineTo(i, 358 + Math.sin(i / 26 + T * 1.6) * (2 + blow * 4)); x.quadraticCurveTo(470, 400, 440, 460); x.fill();
      // نخلتان تميلان مع الرياح
      [[700, 352, 92], [930, 346, 78]].forEach(function (q) { var bn = blow * (26 + Math.sin(T * 5 + q[0]) * 6), tx = q[0] + bn, ty = q[1] - q[2]; x.strokeStyle = '#6B4A2B'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(q[0], q[1]); x.quadraticCurveTo(q[0] + 2, q[1] - q[2] * .6, tx, ty); x.stroke(); x.strokeStyle = mix([28, 54, 40], [46, 125, 62], lv.s); x.lineWidth = 7; for (var j = 0; j < 7; j++) { var a = -2.9 + j * .45, ex = tx + Math.cos(a) * 46 + bn * .8, ey = ty + Math.sin(a) * 26 + 16; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * 26 + bn * .3, ty + Math.sin(a) * 34 - 6, ex, ey); x.stroke(); } });
      // الحرارة: هواء دافئ يصعد فوق اليابسة
      if (lv.h > .02) { g = x.createLinearGradient(0, 200, 0, 350); g.addColorStop(0, 'rgba(249,115,22,0)'); g.addColorStop(1, 'rgba(249,115,22,' + .38 * lv.h + ')'); x.fillStyle = g; x.fillRect(560, 200, 440, 150);
        warm.forEach(function (w) { var p = (w.p + T * .22) % 1, y = 335 - p * 130; x.globalAlpha = lv.h * Math.sin(p * 3.14); x.strokeStyle = '#EA580C'; x.lineWidth = 5; x.beginPath(); for (var j = 0; j <= 34; j += 4) x.lineTo(w.x + Math.sin(j / 7 + T * 3) * 6, y - j); x.stroke(); }); x.globalAlpha = 1; }
      // البخار والغيمة والمطر
      if (lv.v > .02) vap.forEach(function (d) { var p = (d.p + T * .13) % 1; x.globalAlpha = lv.v * Math.sin(p * 3.14) * .95; x.fillStyle = '#E0F2FE'; x.beginPath(); x.arc(d.x + (330 - d.x) * p * .5 + Math.sin(T * 2 + d.p * 9) * 6, 352 - p * 215, 5, 0, 6.3); x.fill(); }); x.globalAlpha = 1;
      if (lv.cl > .02) { var sh = blow * 60, cl = lv.cl, dk = Math.max(0, cl - .6) * 2.2, col = [255 - 95 * dk, 255 - 88 * dk, 255 - 74 * dk].map(Math.round).join(',');
        if (cl > .85) { x.strokeStyle = 'rgba(191,227,255,.9)'; x.lineWidth = 3; rain.forEach(function (r) { var p = (r.p + T * 1.1) % 1, X = 215 + sh + r.x * 260 + p * blow * 40, Y = 165 + p * 190; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + blow * 5, Y + 15); x.stroke(); }); }
        [[230, 130, 62], [300, 100, 82], [385, 96, 86], [455, 128, 64], [340, 140, 74], [410, 142, 66], [275, 144, 60]].forEach(function (q) { puff(q[0] + sh, q[1], q[2] * (.45 + .6 * cl), Math.min(1, cl * 1.3), col); }); }
      // الضغط والرياح
      if (lv.p > .02) { x.globalAlpha = lv.p; if (blow < .5) { for (i = 0; i < 6; i++) arrow(90 + i * 165, 205 + Math.sin(T * 2 + i) * 5, 90 + i * 165, 250 + Math.sin(T * 2 + i) * 5, 'rgba(30,64,175,.85)', 7); pill('ضغط متساوٍ: لا رياح', 500, 300, '#FDE68A'); }
        else { wind.forEach(function (w) { var p = (w.p + T * .3) % 1, X = 110 + p * 560; x.globalAlpha = blow * Math.sin(p * 3.14); arrow(X, w.y, X + 62, w.y - 3, '#1D4ED8', 6); }); x.globalAlpha = blow; pill('ضغط مرتفع', 95, 305, '#93C5FD'); pill('ضغط منخفض', 800, 300, '#FCA5A5'); } x.globalAlpha = 1; }
      // مقياس الحرارة
      x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.arc(40, 172, 20, 0, 6.3); x.fill(); x.fillRect(29, 40, 22, 125); x.fillStyle = '#DC2626'; x.beginPath(); x.arc(40, 172, 13, 0, 6.3); x.fill(); var th = 22 + lv.s * 12 + lv.h * 66; x.fillRect(34, 165 - th, 12, th);
      if (lv.s < .5) txt(x, 'لا توجد طاقة من الشمس', 500, 60, 30, '#FDE68A');
      else if (blow > .8 && lv.cl > .85) pill('الطقس اليومي: حرارة + غيوم وأمطار + رياح', 500, 440, '#86EFAC');
    });
  };

  // ١) جزيئات الغاز والغشاء الصابوني
  S.gas = function (c, b, U) {
    var cv = mk(c, 1000, 460), x = cv.getContext('2d');
    var ct = ctrl(c, '<div class="seg" role="group" aria-label="حرارة الماء"><button data-t="80">🔥 ماء ساخن</button><button data-t="25" aria-pressed="true">🌡 حرارة الغرفة</button><button data-t="2">🧊 ماء مثلج</button></div><label>درجة حرارة الهواء داخل القنينة <input type="range" min="0" max="80" value="25" id="gT"></label><div class="read" id="gR"></div>');
    var T = 25, film = 0, P = [];
    for (var i = 0; i < 60; i++) P.push({ x: 380 + Math.random() * 240, y: 170 + Math.random() * 220, a: Math.random() * 6.28 });
    var rg = ct.querySelector('#gT');
    function set(v) { T = +v; rg.value = T; ct.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', Math.abs(+b.dataset.t - T) < 1); }); }
    ct.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { set(b.dataset.t); }; });
    rg.oninput = function () { set(rg.value); };
    return loop(function () {
      var target = (T - 25) * 1.6; film += (target - film) * 0.04;
      var sp = 0.6 + T / 14;
      x.clearRect(0, 0, 1000, 460);
      // وعاء الماء
      var hot = T > 40, cold = T < 12;
      x.fillStyle = hot ? 'rgba(239,68,68,.35)' : cold ? 'rgba(96,165,250,.4)' : 'rgba(148,163,184,.25)';
      x.fillRect(300, 300, 400, 140); x.strokeStyle = '#94A3B8'; x.lineWidth = 4; x.strokeRect(300, 240, 400, 200);
      if (cold) { x.fillStyle = '#E0F2FE'; for (var k = 0; k < 6; k++) x.fillRect(320 + k * 62, 306 + (k % 2) * 14, 34, 28); }
      if (hot) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; for (var k2 = 0; k2 < 5; k2++) { x.beginPath(); var bx = 340 + k2 * 75; x.moveTo(bx, 290); x.bezierCurveTo(bx - 14, 270, bx + 14, 250, bx, 230); x.stroke(); } }
      // القنينة
      x.strokeStyle = '#BAE6FD'; x.lineWidth = 6; x.beginPath();
      x.moveTo(440, 150); x.lineTo(440, 175); x.quadraticCurveTo(370, 200, 370, 260); x.lineTo(370, 410); x.lineTo(630, 410); x.lineTo(630, 260); x.quadraticCurveTo(630, 200, 560, 175); x.lineTo(560, 150); x.stroke();
      // الغشاء
      x.strokeStyle = 'rgba(244,114,182,.95)'; x.fillStyle = 'rgba(244,114,182,.22)'; x.lineWidth = 5; x.beginPath(); x.moveTo(440, 150); x.quadraticCurveTo(500, 150 - film * 2, 560, 150); x.closePath(); x.fill(); x.stroke();
      // الجزيئات
      P.forEach(function (p) {
        p.a += (Math.random() - .5) * 0.6; p.x += Math.cos(p.a) * sp; p.y += Math.sin(p.a) * sp;
        if (p.x < 385) { p.x = 385; p.a = Math.PI - p.a; } if (p.x > 615) { p.x = 615; p.a = Math.PI - p.a; }
        var topY = p.x > 450 && p.x < 550 ? 160 - film * 1.2 : 200; if (p.y < topY) { p.y = topY; p.a = -p.a; } if (p.y > 398) { p.y = 398; p.a = -p.a; }
        x.fillStyle = hot ? '#FCA5A5' : cold ? '#93C5FD' : '#FDE68A'; x.beginPath(); x.arc(p.x, p.y, 7, 0, 6.3); x.fill();
      });
      txt(x, 'جزيئات الهواء', 800, 230, 26, '#FDE68A');
      txt(x, n(T) + ' °س', 160, 230, 40, hot ? '#FCA5A5' : cold ? '#93C5FD' : '#fff');
      txt(x, hot ? 'تتحرك أسرع وتتباعد' : cold ? 'تتحرك أبطأ وتتقارب' : 'حركة معتدلة', 160, 285, 26, '#fff');
      ct.querySelector('#gR').innerHTML = 'الغشاء: <b>' + (film > 6 ? 'ينتفخ إلى الخارج ⬆' : film < -6 ? 'ينسحب إلى الداخل ⬇' : 'مستوٍ تقريبًا') + '</b>';
    });
  };

  // ٢) طبقات الغلاف الجوي: مستكشف الارتفاع
  S.layers = function (c, b, U) {
    var cv = mk(c, 1000, 520), x = cv.getContext('2d');
    var ct = ctrl(c, '<label>🎈 الارتفاع <input type="range" min="0" max="1000" value="40" id="lA"></label><div class="read" id="lR"></div>');
    var rg = ct.querySelector('#lA');
    function alt(v) { v = +v; return v <= 800 ? v * 120 / 800 : 120 + (v - 800) * 480 / 200; } // كم
    function yOf(h) { return h <= 120 ? 500 - h * 400 / 120 : 100 - (h - 120) * 80 / 480; }
    function temp(h) { if (h <= 10) return 15 - 6.5 * h; if (h <= 50) return -50 + (h - 10) * 1.2; if (h <= 85) return -2 - (h - 50) * 88 / 35; if (h <= 500) return -90 + (h - 85) * 1790 / 415; return 1700; }
    var LY = [[0, 10, 'التروبوسفير', '#38BDF8', 'تحدث فيها الغيوم وتغيرات الطقس، وتضم ثلاثة أرباع مادة الغلاف الجوي.'], [10, 50, 'الستراتوسفير', '#818CF8', 'يتركز فيها الأوزون الذي يمتص الأشعة فوق البنفسجية فترتفع حرارتها.'], [50, 85, 'الميزوسفير', '#A78BFA', 'أبرد الطبقات؛ لقلة الأوزون فيها.'], [85, 500, 'الثيرموسفير', '#F472B6', 'ترتفع حرارتها إلى أكثر من ١٧٠٠ °س، وفيها جزء من الأيونوسفير الذي يعكس أمواج AM.'], [500, 600, 'الإكسوسفير', '#334155', 'ذرات قليلة جدًا، وتتلاشى عند حدود الفضاء.']];
    var t0 = 0;
    return loop(function (t) {
      var h = alt(rg.value), L = LY.filter(function (l) { return h >= l[0] && h <= l[1]; })[0] || LY[4];
      x.clearRect(0, 0, 1000, 520);
      LY.forEach(function (l) { var y1 = yOf(l[1]), y0 = yOf(l[0]); x.fillStyle = l[3]; x.globalAlpha = l === L ? .55 : .22; x.fillRect(420, y1, 560, y0 - y1); x.globalAlpha = 1; txt(x, l[2], 700, (y0 + y1) / 2 + 9, l === L ? 30 : 22, l === L ? '#fff' : '#CBD5E1'); x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(420, y1); x.lineTo(980, y1); x.stroke(); });
      // منحنى الحرارة (الجزء حتى ١٢٠ كم)
      x.fillStyle = '#0F2740'; x.fillRect(20, 20, 380, 490);
      x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 1; for (var g = -100; g <= 40; g += 20) { var gx = 60 + (g + 100) * 2.2; x.beginPath(); x.moveTo(gx, 100); x.lineTo(gx, 500); x.stroke(); }
      txt(x, 'درجة الحرارة (°س) ← الارتفاع', 210, 60, 20, '#FDE68A');
      x.strokeStyle = '#EF4444'; x.lineWidth = 5; x.beginPath();
      for (var hh = 0; hh <= 120; hh += 1) { var tt = Math.min(40, temp(hh)); var px = 60 + (tt + 100) * 2.2, py = yOf(hh); if (hh) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke();
      txt(x, '↑ تستمر بالارتفاع حتى ١٧٠٠ °س', 210, 92, 18, '#FCA5A5');
      // البالون
      var y = yOf(h), tc = temp(h), dx = Math.sin(t / 500) * 6;
      x.fillStyle = '#FACC15'; x.beginPath(); x.arc(560 + dx, y - 22, 18, 0, 6.3); x.fill(); x.strokeStyle = '#FACC15'; x.lineWidth = 2; x.beginPath(); x.moveTo(560 + dx, y - 4); x.lineTo(560 + dx, y + 10); x.stroke();
      if (h <= 120) { x.fillStyle = '#FACC15'; x.beginPath(); x.arc(60 + (Math.min(40, tc) + 100) * 2.2, y, 10, 0, 6.3); x.fill(); }
      ct.querySelector('#lR').innerHTML = 'الارتفاع: <b>' + n(Math.round(h)) + ' كم</b> · الطبقة: <b>' + L[2] + '</b> · الحرارة ≈ <b>' + n(Math.round(tc)) + ' °س</b><br>' + L[4];
    });
  };

  // ٣) دورة الماء التفاعلية
  S.water = function (c, b, U) {
    var cv = mk(c, 1000, 470), x = cv.getContext('2d');
    var ct = ctrl(c, '<label>☀ شدة أشعة الشمس <input type="range" min="0" max="100" value="60" id="wS"></label><div class="read" id="wR"></div>');
    var rg = ct.querySelector('#wS'), V = [], R = [], cloud = 10, runoff = [], counts = { e: 0, t: 0, c: 0, p: 0 };
    return loop(function (t) {
      var sun = +rg.value / 100;
      x.clearRect(0, 0, 1000, 470);
      var sky = x.createLinearGradient(0, 0, 0, 470); sky.addColorStop(0, '#0EA5E9'); sky.addColorStop(1, '#BAE6FD'); x.fillStyle = sky; x.fillRect(0, 0, 1000, 470);
      x.fillStyle = 'rgba(250,204,21,' + (0.3 + sun * 0.7) + ')'; x.beginPath(); x.arc(90, 70, 40 + sun * 15, 0, 6.3); x.fill();
      x.fillStyle = '#0369A1'; x.fillRect(0, 380, 480, 90); // البحر
      x.fillStyle = '#65A30D'; x.beginPath(); x.moveTo(480, 470); x.lineTo(480, 380); x.lineTo(700, 300); x.lineTo(820, 200); x.lineTo(1000, 260); x.lineTo(1000, 470); x.fill();
      for (var tr = 0; tr < 3; tr++) { var tx0 = 560 + tr * 60, ty0 = 360 - tr * 30; x.fillStyle = '#78350F'; x.fillRect(tx0 - 4, ty0, 8, 26); x.fillStyle = '#15803D'; x.beginPath(); x.arc(tx0, ty0, 20, 0, 6.3); x.fill(); }
      if (Math.random() < sun * 0.5) { V.push({ x: 40 + Math.random() * 420, y: 378, k: 'e' }); counts.e++; }
      if (Math.random() < sun * 0.15) { V.push({ x: 560 + Math.random() * 120, y: 320, k: 't' }); counts.t++; }
      V = V.filter(function (p) { p.y -= 1.2 + sun; p.x += (620 - p.x) * 0.004; if (p.y < 110) { cloud += 0.6; counts.c++; return false; } x.fillStyle = p.k === 't' ? 'rgba(134,239,172,.9)' : 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(p.x, p.y, 4, 0, 6.3); x.fill(); return true; });
      cloud = Math.min(cloud, 100);
      var cs = 0.5 + cloud / 70, gray = Math.round(255 - cloud * 1.3);
      x.fillStyle = 'rgb(' + gray + ',' + gray + ',' + (gray + 10 > 255 ? 255 : gray + 10) + ')';
      [[560, 90, 50], [610, 70, 60], [670, 92, 48], [520, 100, 36], [720, 100, 34]].forEach(function (q) { x.beginPath(); x.arc(q[0], q[1], q[2] * cs * 0.8, 0, 6.3); x.fill(); });
      if (cloud > 60) { for (var k = 0; k < 3; k++) R.push({ x: 500 + Math.random() * 260, y: 130 }); cloud -= 0.5; counts.p++; }
      R = R.filter(function (p) { p.y += 9; x.strokeStyle = '#1D4ED8'; x.lineWidth = 3; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - 2, p.y + 12); x.stroke(); if (p.y > 300 + (p.x > 700 ? -60 : 0)) { if (Math.random() < 0.08) runoff.push({ x: p.x, y: 330 }); return false; } return true; });
      runoff = runoff.filter(function (p) { p.x -= 3; p.y = p.x > 480 ? 380 - (p.x - 480) * 0.36 : 380; x.fillStyle = '#38BDF8'; x.beginPath(); x.arc(p.x, p.y - 4, 5, 0, 6.3); x.fill(); return p.x > 470; });
      txt(x, 'تبخّر ↑', 250, 350, 26, '#fff'); txt(x, 'نتح ↑', 620, 300, 24, '#14532D'); txt(x, 'تكاثف', 620, 40, 26, '#0F172A'); if (cloud > 55) txt(x, 'هطول ↓', 860, 160, 26, '#1E3A8A'); txt(x, '← جريان سطحي', 760, 440, 22, '#fff');
      ct.querySelector('#wR').innerHTML = 'كثافة الغيمة: <b>' + n(Math.round(cloud)) + '٪</b> · ' + (sun < 0.15 ? 'الشمس ضعيفة: يكاد التبخر يتوقف!' : cloud > 60 ? 'الغيمة ثقيلة: هطول 🌧' : 'البخار يصعد ويتكاثف…');
    });
  };

  // ٤) الحمل والرياح بين اليابسة والبحر
  S.wind = function (c, b, U) {
    var cv = mk(c, 1000, 440), x = cv.getContext('2d');
    var ct = ctrl(c, '<div class="seg"><button data-m="day" aria-pressed="true">☀ نهار</button><button data-m="night">🌙 ليل</button></div><label>فرق درجة الحرارة <input type="range" min="0" max="20" value="10" id="dT"></label><div class="read" id="wdR"></div>');
    var mode = 'day', P = [], ang = 0;
    ct.querySelectorAll('[data-m]').forEach(function (b2) { b2.onclick = function () { mode = b2.dataset.m; ct.querySelectorAll('[data-m]').forEach(function (y) { y.setAttribute('aria-pressed', y === b2); }); }; });
    for (var i = 0; i < 70; i++) P.push({ t: Math.random() });
    function path(tt, dir) { // مسار حلقي: نصف بحر ونصف يابسة
      var cx = 500, cy = 220, rx = 330, ry = 120, a = tt * 6.283 * dir; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    }
    return loop(function () {
      var d = +ct.querySelector('#dT').value, sp = d / 20;
      var landHot = mode === 'day';
      x.clearRect(0, 0, 1000, 440);
      x.fillStyle = mode === 'day' ? '#7DD3FC' : '#1E293B'; x.fillRect(0, 0, 1000, 440);
      x.fillStyle = '#0369A1'; x.fillRect(0, 360, 500, 80); x.fillStyle = '#A16207'; x.fillRect(500, 360, 500, 80);
      txt(x, 'البحر', 250, 410, 28, '#fff'); txt(x, 'اليابسة', 750, 410, 28, '#fff');
      var hotX = landHot ? 750 : 250, coldX = landHot ? 250 : 750;
      txt(x, 'L', hotX, 330, 56, '#DC2626'); txt(x, 'ضغط منخفض (هواء ساخن يصعد)', hotX, 290, 20, '#fff');
      txt(x, 'H', coldX, 330, 56, '#1D4ED8'); txt(x, 'ضغط مرتفع (هواء بارد ينزل)', coldX, 290, 20, '#fff');
      // الحلقة: صعود فوق الساخن، نزول فوق البارد، رياح سطحية من البارد إلى الساخن
      var dir = landHot ? -1 : 1;
      P.forEach(function (p) { p.t = (p.t + 0.0015 + sp * 0.006) % 1; var q = path(p.t, dir); var hotSide = (q[0] > 500) === landHot; x.fillStyle = hotSide ? '#FCA5A5' : '#BFDBFE'; x.beginPath(); x.arc(q[0], q[1], 6, 0, 6.3); x.fill(); });
      // سهم الرياح السطحية
      var len = 60 + sp * 260; x.strokeStyle = '#FACC15'; x.fillStyle = '#FACC15'; x.lineWidth = 10;
      var x0 = 500 - (landHot ? len / 2 : -len / 2), x1 = 500 + (landHot ? len / 2 : -len / 2);
      if (d > 0) { x.beginPath(); x.moveTo(x0, 345); x.lineTo(x1, 345); x.stroke(); x.beginPath(); x.moveTo(x1 + (landHot ? 16 : -16), 345); x.lineTo(x1, 330); x.lineTo(x1, 360); x.fill(); }
      // أنيمومتر
      ang += sp * 0.35; var ax = 500, ay = 120; x.strokeStyle = '#fff'; x.lineWidth = 4; for (var k = 0; k < 3; k++) { var a = ang + k * 2.094; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + Math.cos(a) * 46, ay + Math.sin(a) * 18); x.stroke(); x.fillStyle = '#F97316'; x.beginPath(); x.arc(ax + Math.cos(a) * 46, ay + Math.sin(a) * 18, 9, 0, 6.3); x.fill(); }
      x.fillStyle = '#fff'; x.fillRect(ax - 3, ay, 6, 70); txt(x, 'أنيمومتر', ax, ay + 100, 20, '#fff');
      var spd = Math.round(d * 2.5);
      ct.querySelector('#wdR').innerHTML = (d === 0 ? 'لا فرق في الحرارة ⇐ <b>لا رياح تقريبًا</b>' : (landHot ? 'نسيم بحري: الرياح من البحر نحو اليابسة' : 'نسيم بري: الرياح من اليابسة نحو البحر') + ' · السرعة ≈ <b>' + n(spd) + ' كم/ساعة</b>');
    });
  };

  // ٥) الرطوبة النسبية ودرجة الندى
  S.humid = function (c, b, U) {
    var cv = mk(c, 1000, 430), x = cv.getContext('2d');
    var CAP = [[0, 4.8], [5, 6.8], [10, 9.4], [15, 12.8], [20, 17.3], [25, 23], [30, 30.4], [35, 39.6], [40, 51.1], [45, 65.4], [50, 83]];
    function cap(T) { for (var i = 1; i < CAP.length; i++) if (T <= CAP[i][0]) { var a = CAP[i - 1], b2 = CAP[i]; return a[1] + (b2[1] - a[1]) * (T - a[0]) / (b2[0] - a[0]); } return 83; }
    function dew(v) { for (var T = 0; T <= 50; T += 0.1) if (cap(T) >= v) return T; return 50; }
    var ct = ctrl(c, '<label>🌡 درجة الحرارة <input type="range" min="0" max="50" value="30" id="hT"></label><label>💧 بخار الماء (جم/م³) <input type="range" min="1" max="40" value="16" id="hV"></label><button class="btn y sm" id="hC">❄ برّد الهواء حتى درجة الندى</button><div class="read" id="hR"></div>');
    var rT = ct.querySelector('#hT'), rV = ct.querySelector('#hV'), cooling = false, drops = [];
    ct.querySelector('#hC').onclick = function () { cooling = true; };
    return loop(function () {
      var T = +rT.value, v = +rV.value;
      if (cooling) { var dp = dew(v); if (T > Math.ceil(dp)) { rT.value = T - 0.2 < dp ? dp : (T - 0.2); T = +rT.value; } else cooling = false; }
      var C = cap(T), rh = Math.min(100, v / C * 100), sat = v >= C - 0.05;
      x.clearRect(0, 0, 1000, 430);
      // أعمدة السعة
      CAP.forEach(function (p) { var bx = 60 + p[0] * 9, bh = p[1] * 3.6; x.fillStyle = Math.abs(p[0] - T) < 2.5 ? '#38BDF8' : 'rgba(56,189,248,.35)'; x.fillRect(bx, 360 - bh, 30, bh); txt(x, n(p[0]), bx + 15, 392, 18, '#CBD5E1'); });
      txt(x, 'أقصى بخار يحمله الهواء (جم/م³) حسب درجة الحرارة (°س)', 290, 30, 20, '#FDE68A');
      var vy = 360 - v * 3.6; x.strokeStyle = '#FACC15'; x.setLineDash([10, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(50, vy); x.lineTo(560, vy); x.stroke(); x.setLineDash([]); txt(x, 'البخار الموجود', 470, vy - 10, 18, '#FACC15');
      // مقياس الرطوبة
      x.fillStyle = '#1E293B'; x.fillRect(640, 60, 320, 46); x.fillStyle = sat ? '#22C55E' : '#38BDF8'; x.fillRect(640, 60, 320 * rh / 100, 46);
      txt(x, 'الرطوبة النسبية ' + n(Math.round(rh)) + '٪', 800, 94, 26, '#fff');
      // صندوق الهواء
      x.strokeStyle = '#94A3B8'; x.lineWidth = 3; x.strokeRect(660, 140, 280, 220);
      if (sat) { if (drops.length < 90) drops.push({ x: 670 + Math.random() * 260, y: 150 + Math.random() * 200 }); } else drops = [];
      drops.forEach(function (d) { x.fillStyle = 'rgba(226,232,240,.95)'; x.beginPath(); x.arc(d.x, d.y, 7, 0, 6.3); x.fill(); });
      txt(x, sat ? 'مشبع: تكاثف ☁' : 'غير مشبع', 800, 395, 24, sat ? '#86EFAC' : '#fff');
      ct.querySelector('#hR').innerHTML = 'يستطيع الهواء عند ' + n(T.toFixed ? Math.round(T) : T) + ' °س حمل نحو <b>' + n(C.toFixed(1)) + ' جم/م³</b> · الرطوبة النسبية = ' + n(v) + ' ÷ ' + n(C.toFixed(1)) + ' × ١٠٠ ≈ <b>' + n(Math.round(rh)) + '٪</b> · درجة الندى ≈ <b>' + n(dew(v).toFixed(0)) + ' °س</b>';
    });
  };

  // ٦) الجبهات الهوائية
  S.fronts = function (c, b, U) {
    var cv = mk(c, 1000, 450), x = cv.getContext('2d');
    var ct = ctrl(c, '<div class="seg"><button data-f="cold" aria-pressed="true">❄ جبهة باردة</button><button data-f="warm">🔥 جبهة دافئة</button><button data-f="stat">⏸ جبهة ثابتة</button></div><button class="btn y sm" id="fP">▶ تشغيل</button><div class="read" id="fR"></div>');
    var kind = 'cold', pos = 0, play = false, t = 0;
    ct.querySelectorAll('[data-f]').forEach(function (b2) { b2.onclick = function () { kind = b2.dataset.f; pos = 0; play = false; ct.querySelector('#fP').textContent = '▶ تشغيل'; ct.querySelectorAll('[data-f]').forEach(function (y) { y.setAttribute('aria-pressed', y === b2); }); }; });
    ct.querySelector('#fP').onclick = function () { play = !play; if (pos >= 1) pos = 0; this.textContent = play ? '⏸ إيقاف' : '▶ تشغيل'; };
    var INFO = { cold: ['كتلة باردة كثيفة تندفع أسفل الكتلة الدافئة وترفعها بسرعة', 'غيوم ركامية وعواصف قصيرة وأمطار غزيرة', 'تصفو السماء وتنخفض الحرارة', 22, 12], warm: ['كتلة دافئة تنزلق ببطء فوق الكتلة الباردة', 'غيوم ريشية عالية ثم أمطار منتظمة طويلة فوق منطقة واسعة', 'تصفو السماء وترتفع الحرارة', 12, 22], stat: ['كتلتان تتقابلان دون أن تتقدم إحداهما على الأخرى', 'غيوم وأمطار مستمرة على طول الجبهة عدة أيام', 'تبقى الأحوال كما هي مدة طويلة', 16, 16] };
    return loop(function () {
      t++; if (play && kind !== 'stat') { pos += 0.0025; if (pos >= 1) { pos = 1; play = false; ct.querySelector('#fP').textContent = '↺ إعادة'; } } if (play && kind === 'stat') pos = Math.min(1, pos + 0.0025);
      var I = INFO[kind], fx = kind === 'stat' ? 500 : kind === 'cold' ? 150 + pos * 650 : 850 - pos * 650;
      x.clearRect(0, 0, 1000, 450);
      x.fillStyle = '#FECACA'; x.fillRect(0, 0, 1000, 400); // دافئ
      x.fillStyle = '#BFDBFE'; x.beginPath();
      if (kind === 'cold') { x.moveTo(0, 400); x.lineTo(0, 120); x.quadraticCurveTo(fx - 60, 130, fx, 400); }
      else if (kind === 'warm') { x.moveTo(1000, 400); x.lineTo(1000, 300); x.quadraticCurveTo(fx + 250, 330, fx, 400); x.lineTo(1000, 400); }
      else { x.moveTo(0, 400); x.lineTo(0, 60); x.quadraticCurveTo(420, 90, 500, 400); }
      x.closePath(); x.fill();
      x.strokeStyle = kind === 'warm' ? '#DC2626' : kind === 'cold' ? '#1D4ED8' : '#7C3AED'; x.lineWidth = 6; x.stroke();
      txt(x, 'كتلة باردة', kind === 'warm' ? 900 : 120, 360, 26, '#1E3A8A'); txt(x, 'كتلة دافئة', kind === 'warm' ? 120 : 880, 360, 26, '#991B1B');
      // سهم الحركة
      var ay = 250; x.fillStyle = kind === 'warm' ? '#DC2626' : '#1D4ED8';
      if (kind !== 'stat') { var ax = kind === 'cold' ? fx - 140 : fx + 40; x.fillRect(ax, ay, 100, 12); x.beginPath(); if (kind === 'cold') { x.moveTo(ax + 120, ay + 6); x.lineTo(ax + 96, ay - 12); x.lineTo(ax + 96, ay + 24); } else { x.moveTo(ax - 20, ay + 6); x.lineTo(ax + 4, ay - 12); x.lineTo(ax + 4, ay + 24); } x.fill(); }
      // غيوم وأمطار
      var cx = kind === 'stat' ? 470 : kind === 'cold' ? fx + 20 : fx + 120, cw = kind === 'cold' ? 1.4 : 1;
      x.fillStyle = kind === 'cold' ? '#64748B' : '#94A3B8';
      [[0, 0, 50], [45, -25, 60], [95, 0, 48], [-45, 8, 40]].forEach(function (q) { x.beginPath(); x.arc(cx + q[0] * cw, (kind === 'cold' ? 90 : 120) + q[1] * cw, q[2] * cw, 0, 6.3); x.fill(); });
      if (kind === 'warm') { x.fillStyle = 'rgba(255,255,255,.8)'; for (var k = 0; k < 4; k++) x.fillRect(fx + 300 + k * 90, 40 + k * 6, 70, 6); txt(x, 'غيوم ريشية', fx + 430, 30, 18, '#7F1D1D'); }
      x.strokeStyle = '#1D4ED8'; x.lineWidth = 2; for (var r = 0; r < (kind === 'cold' ? 26 : 16); r++) { var rx = cx - 60 + ((r * 37 + t * 3) % (kind === 'warm' ? 260 : 170)), ry = 150 + ((r * 53 + t * 9) % 220); x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx - 3, ry + 14); x.stroke(); }
      if (kind === 'cold' && t % 90 < 6) { x.strokeStyle = '#FACC15'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, 130); x.lineTo(cx - 20, 190); x.lineTo(cx + 5, 200); x.lineTo(cx - 15, 270); x.stroke(); }
      // المدينة ومقياس الحرارة
      x.fillStyle = '#334155'; [[480, 40], [520, 60], [560, 35]].forEach(function (h) { x.fillRect(h[0], 400 - h[1], 32, h[1]); });
      var passed = kind === 'cold' ? fx > 560 : kind === 'warm' ? fx < 480 : false, Tm = passed ? I[4] : I[3];
      x.fillStyle = '#0F172A'; x.fillRect(0, 400, 1000, 50); txt(x, '🏙 المدينة: ' + n(Tm) + ' °س — ' + (kind === 'stat' ? 'أمطار مستمرة' : passed ? 'بعد مرور الجبهة' : pos > 0 ? 'الجبهة تقترب' : 'قبل وصول الجبهة'), 520, 435, 24, '#FDE68A');
      ct.querySelector('#fR').innerHTML = '<b>' + I[0] + '</b><br>الطقس عند الجبهة: ' + I[1] + ' · بعد مرورها: ' + I[2];
    });
  };

  // ٧) تجربة تكوين مركز ضغط منخفض (افتراضية)
  S.candle = function (c, b, U) {
    var cv = mk(c, 1000, 440), x = cv.getContext('2d');
    var ct = ctrl(c, '<button class="btn sm" id="cA">١ أشعل الشمعة 🔥</button><button class="btn sm" id="cB" disabled>٢ اقلب الكأس فوقها 🥛</button><button class="btn gh sm" id="cR">↺ إعادة</button><div class="read" id="cRd"></div>');
    var st = 0, t = 0, glassY = -200, water = 0, flame = 1, bubbles = [];
    var A = ct.querySelector('#cA'), Bb = ct.querySelector('#cB');
    A.onclick = function () { st = 1; A.disabled = true; Bb.disabled = false; };
    Bb.onclick = function () { st = 2; t = 0; Bb.disabled = true; };
    ct.querySelector('#cR').onclick = function () { st = 0; t = 0; glassY = -200; water = 0; flame = 1; bubbles = []; A.disabled = false; Bb.disabled = true; };
    return loop(function () {
      t++; x.clearRect(0, 0, 1000, 440);
      // الصحن والماء الملون
      x.fillStyle = '#E2E8F0'; x.fillRect(250, 360, 500, 20);
      var outW = 340 - water * 0.15; x.fillStyle = 'rgba(59,130,246,.75)'; x.fillRect(260, outW, 480, 360 - outW);
      // الشمعة
      x.fillStyle = '#FEF3C7'; x.fillRect(485, 270, 30, 90);
      if (st >= 1 && flame > 0.02) { var fh = 34 * flame * (0.9 + Math.random() * 0.2); x.fillStyle = 'rgba(251,146,60,.95)'; x.beginPath(); x.ellipse(500, 262 - fh / 2, 10 * flame, fh / 2, 0, 0, 6.3); x.fill(); x.fillStyle = '#FDE047'; x.beginPath(); x.ellipse(500, 264 - fh / 3, 5 * flame, fh / 4, 0, 0, 6.3); x.fill(); }
      // الكأس
      if (st === 2) { glassY = Math.min(110, glassY + 8); if (glassY >= 110) { if (t < 260) flame = Math.max(0, 1 - t / 220); if (t < 90 && t % 12 === 0) bubbles.push({ x: 405 + Math.random() * 10, y: 345 }); if (flame === 0) water = Math.min(150, water + 0.7); } }
      if (st === 2) {
        var inY = 345 - water; x.fillStyle = 'rgba(59,130,246,.75)'; x.fillRect(405, inY, 190, 360 - inY);
        x.strokeStyle = 'rgba(186,230,253,.95)'; x.lineWidth = 6; x.beginPath(); x.moveTo(400, glassY + 240); x.lineTo(400, glassY); x.lineTo(600, glassY); x.lineTo(600, glassY + 240); x.stroke();
        bubbles = bubbles.filter(function (p) { p.x -= 2; p.y -= 2; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, 6, 0, 6.3); x.stroke(); return p.y > 300; });
      }
      // مقياسا الضغط
      var inside = st === 2 && glassY >= 110 ? (flame > 0 && t < 90 ? 'أعلى قليلًا (تمدد)' : flame === 0 ? 'أقل (ضغط منخفض)' : 'يتغير') : '—';
      txt(x, 'الضغط داخل الكأس: ' + inside, 800, 120, 22, '#FDE68A'); txt(x, 'الضغط الجوي خارج الكأس: ثابت', 800, 160, 22, '#BFDBFE');
      if (st === 2 && flame === 0 && water > 10) { x.fillStyle = '#FACC15'; for (var k = 0; k < 2; k++) { var ax = 300 + k * 380; x.beginPath(); x.moveTo(ax, 330); x.lineTo(ax + (k ? -40 : 40), 330); x.lineTo(ax + (k ? -40 : 40), 318); x.lineTo(ax + (k ? -60 : 60), 336); x.lineTo(ax + (k ? -40 : 40), 354); x.lineTo(ax + (k ? -40 : 40), 342); x.lineTo(ax, 342); x.fill(); } }
      var msg = st === 0 ? 'ابدأ بإشعال الشمعة.' : st === 1 ? 'الشمعة مشتعلة؛ الآن اقلب الكأس فوقها.' : glassY < 110 ? 'تُنزَل الكأس…' : flame > 0 ? 'الهواء داخل الكأس يسخن ويتمدد فيخرج بعضه (فقاعات).' : 'انطفأت الشمعة: برد الهواء وانكمش فقلّ ضغطه، فدفع الضغط الخارجي الماء إلى داخل الكأس ⬆';
      ct.querySelector('#cRd').innerHTML = msg;
    });
  };

  // ٨) دوران الرياح حول المرتفع والمنخفض
  S.cyclone = function (c, b, U) {
    var cv = mk(c, 1000, 440), x = cv.getContext('2d');
    var ct = ctrl(c, '<div class="seg"><button data-p="H" aria-pressed="true">H ضغط مرتفع</button><button data-p="L">L ضغط منخفض</button></div><div class="seg"><button data-h="N" aria-pressed="true">النصف الشمالي</button><button data-h="S">النصف الجنوبي</button></div><div class="read" id="cyR"></div>');
    var P = 'H', Hm = 'N', pts = [];
    ct.querySelectorAll('[data-p]').forEach(function (b2) { b2.onclick = function () { P = b2.dataset.p; pts = []; ct.querySelectorAll('[data-p]').forEach(function (y) { y.setAttribute('aria-pressed', y === b2); }); }; });
    ct.querySelectorAll('[data-h]').forEach(function (b2) { b2.onclick = function () { Hm = b2.dataset.h; pts = []; ct.querySelectorAll('[data-h]').forEach(function (y) { y.setAttribute('aria-pressed', y === b2); }); }; });
    return loop(function () {
      x.fillStyle = P === 'H' ? '#0C4A6E' : '#1F2937'; x.fillRect(0, 0, 1000, 440);
      if (pts.length < 120) pts.push({ r: P === 'H' ? 20 + Math.random() * 20 : 180 + Math.random() * 30, a: Math.random() * 6.28 });
      var cw = (P === 'H') === (Hm === 'N') ? 1 : -1; // اتجاه الدوران على الشاشة (موجب = مع عقارب الساعة)
      pts = pts.filter(function (p) { p.a += cw * 0.02; p.r += P === 'H' ? 0.9 : -0.9; var px = 500 + Math.cos(p.a) * p.r * 1.6, py = 220 + Math.sin(p.a) * p.r; x.fillStyle = P === 'H' ? '#7DD3FC' : '#E5E7EB'; x.beginPath(); x.arc(px, py, 5, 0, 6.3); x.fill(); return p.r > 8 && p.r < 220; });
      txt(x, P, 500, 245, 72, P === 'H' ? '#60A5FA' : '#F87171');
      txt(x, cw > 0 ? '↻ مع عقارب الساعة' : '↺ عكس عقارب الساعة', 500, 420, 28, '#FDE68A');
      txt(x, P === 'H' ? '☀ جو صافٍ مشمس' : '🌧 جو غائم ماطر', 160, 60, 30, '#fff');
      ct.querySelector('#cyR').innerHTML = P === 'H' ? 'تيارات <b>هابطة</b> تنتشر مبتعدة عن المركز؛ الهواء يسخن ويجف' : 'تيارات <b>صاعدة</b> تتجه نحو المركز؛ الهواء يبرد ويتكاثف بخاره';
    });
  };

  // ٩) البرق والرعد: قدّر بُعد العاصفة
  S.thunder = function (c, b, U) {
    var cv = mk(c, 1000, 360), x = cv.getContext('2d');
    var ct = ctrl(c, '<button class="btn y" id="tS">⚡ أطلق البرق</button><button class="btn" id="tH" disabled>👂 سمعتُ الرعد!</button><div class="read" id="tR">اضغط «أطلق البرق»، ثم اضغط «سمعت الرعد» فور سماع الصوت.</div>');
    var flash = 0, t0 = 0, dist = 0, timer = null, AC = null, heard = false;
    function boom() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var len = AC.sampleRate * 1.6, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); var s = AC.createBufferSource(); s.buffer = buf; var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; var g = AC.createGain(); g.gain.value = 0.9; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch (e) {} }
    var S2 = ct.querySelector('#tS'), H = ct.querySelector('#tH'), R = ct.querySelector('#tR');
    S2.onclick = function () { dist = [1, 1.5, 2, 2.5, 3][Math.floor(Math.random() * 5)]; flash = 18; t0 = performance.now(); heard = false; S2.disabled = true; H.disabled = false; R.innerHTML = 'رأيت البرق! انتظر الرعد…'; clearTimeout(timer); timer = setTimeout(boom, dist / 0.34 * 1000); };
    H.onclick = function () { var s = (performance.now() - t0) / 1000; heard = true; H.disabled = true; S2.disabled = false; var est = s * 0.34; R.innerHTML = 'مرّ <b>' + n(s.toFixed(1)) + ' ث</b> ⇐ بُعد العاصفة ≈ ' + n(s.toFixed(1)) + ' × ٠٫٣٤ ≈ <b>' + n(est.toFixed(1)) + ' كم</b> (البعد الحقيقي ' + n(dist) + ' كم). الضوء يصلنا فورًا تقريبًا، أما الصوت فيقطع نحو ٣٤٠ م كل ثانية.'; };
    return loop(function () {
      x.fillStyle = flash > 0 ? '#E0E7FF' : '#111827'; x.fillRect(0, 0, 1000, 360);
      x.fillStyle = '#374151'; [[300, 80, 70], [380, 60, 90], [470, 85, 70], [230, 95, 50]].forEach(function (q) { x.beginPath(); x.arc(q[0], q[1], q[2], 0, 6.3); x.fill(); });
      if (flash > 0) { x.strokeStyle = '#FACC15'; x.lineWidth = 6; x.beginPath(); x.moveTo(360, 130); x.lineTo(330, 200); x.lineTo(365, 210); x.lineTo(320, 320); x.stroke(); flash--; }
      x.fillStyle = '#15803D'; x.fillRect(0, 320, 1000, 40); x.fillStyle = '#FDE68A'; x.beginPath(); x.arc(860, 300, 18, 0, 6.3); x.fill(); txt(x, 'أنت هنا', 860, 270, 22, '#FDE68A');
      if (!S2.disabled || heard) return; var el2 = (performance.now() - t0) / 1000; txt(x, '⏱ ' + n(el2.toFixed(1)) + ' ث', 860, 60, 34, '#FDE68A');
    });
  };
  return S;
})();

/* التجارب الافتراضية: ينفّذ الطالب خطوات التجربة بنفسه خطوة خطوة ويسجّل البيانات */
(function () {
  var S = window.SIMS = window.SIMS || {};
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function n(v) { return String(v).replace(/\d/g, function (d) { return AR[d]; }).replace('.', '٫'); }
  function F(x, sz) { x.font = '700 ' + sz + 'px Cairo, Tahoma, sans-serif'; }
  function T(x, s, X, Y, sz, col, al) { F(x, sz); x.fillStyle = col || '#fff'; x.textAlign = al || 'center'; x.direction = 'rtl'; x.fillText(s, X, Y); }
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  // مشغّل عام: خطوات بأزرار، وتقدّم تلقائي عند تحقق شرط الخطوة، وجدول بيانات، واستنتاج
  function lab(c, api, o) {
    var cv = document.createElement('canvas'); cv.width = 1000; cv.height = o.h || 460; c.appendChild(cv); var x = cv.getContext('2d');
    var panel = document.createElement('div'); panel.className = 'labp'; c.appendChild(panel);
    panel.innerHTML = '<div class="labstep"></div><div class="labbtns"></div><div class="labtab"></div><div class="labend" hidden></div>';
    var st = o.init ? o.init() : {}, k = -1, lastTab = '';
    st.T = 0; st.click = null;
    cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); st.click = [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * cv.height / r.height]; });
    function next() {
      k++; api.step(k);
      if (k >= o.steps.length) { panel.querySelector('.labstep').innerHTML = '✅ أتممت خطوات التجربة!'; panel.querySelector('.labbtns').innerHTML = ''; var e = panel.querySelector('.labend'); e.hidden = false; e.innerHTML = '🔎 <b>الملاحظة والاستنتاج:</b> ' + o.end(st); api.done && api.done(); return; }
      var s = o.steps[k]; panel.querySelector('.labstep').innerHTML = '<span class="labn">' + n(k + 1) + '</span> ' + s.say;
      var bx = panel.querySelector('.labbtns'); bx.innerHTML = s.ui || '';
      (s.btns || []).forEach(function (b) { var e = document.createElement('button'); e.className = 'btn sm'; e.innerHTML = b[0]; e.onclick = function () { b[1](st, e); }; bx.appendChild(e); });
      if (s.bind) s.bind(st, bx);
    }
    next();
    var on = true;
    (function loop(t) {
      if (!on) return; st.T = t;
      o.draw(x, st, t, k);
      st.click = null;
      if (k < o.steps.length && o.steps[k].ok && o.steps[k].ok(st)) { if (!st._w) st._w = t; if (t - st._w > 700) { st._w = 0; next(); } }
      var tb = o.table ? o.table(st) : '';
      if (tb !== lastTab) { panel.querySelector('.labtab').innerHTML = tb; lastTab = tb; }
      requestAnimationFrame(loop);
    })(performance.now());
    return function () { on = false; };
  }
  function table(head, rows) { if (!rows.length) return ''; return '<table class="labt"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + n(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
  function bg(x, w, h, c1, c2) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  function table0(x) { x.fillStyle = '#8B5E3C'; x.fillRect(0, 400, 1000, 60); x.fillStyle = '#A47148'; x.fillRect(0, 395, 1000, 10); }

  // ===== الفصل السابع · الدرس الأول: التكثف والتبخر =====
  S.lab_cond = function (c, api) {
    return lab(c, api, {
      init: function () { return { fill: 0, min: 0, run: 0, basin: 0, day: 0, rows: [] }; },
      steps: [
        { say: 'املأ الكأس الزجاجية بالماء المثلّج (سطحها الخارجي جاف).', btns: [['🧊 املأ الكأس', function (s) { s.fill = 1; }]], ok: function (s) { return s.fill; } },
        { say: 'راقب الكأس 10 دقائق… شغّل المؤقت ولاحظ السطح الخارجي.', btns: [['⏱ شغّل المؤقت', function (s) { s.run = 1; }]], ok: function (s) { return s.min >= 10; } },
        { say: 'اسكب 500 مل من الماء في الحوض الواسع.', btns: [['💧 اسكب الماء', function (s) { s.basin = 1; s.rows = [[1, '4.0']]; s.day = 1; }]], ok: function (s) { return s.basin; } },
        { say: 'اترك الحوض أيامًا، وقِس ارتفاع الماء بالمسطرة كل يوم.', btns: [['📏 اليوم التالي: قِس', function (s) { if (s.day < 4) { s.day++; s.rows.push([s.day, (4.5 - s.day * 0.5).toFixed(1)]); } }]], ok: function (s) { return s.day >= 4; } }
      ],
      table: function (s) { return table(['اليوم', 'ارتفاع الماء (سم)'], s.rows); },
      end: function () { return 'تكوّنت قطرات على السطح الخارجي للكأس الباردة: بخار الماء في الهواء <b>تكاثف</b> عند ملامسته السطح البارد. وانخفض ماء الحوض من 4٫0 إلى 2٫5 سم في 3 أيام (0٫5 سم كل يوم) لأن الماء <b>تبخّر</b> إلى الهواء.'; },
      draw: function (x, s, t) {
        bg(x, 1000, 460, '#DBEAFE', '#F8FAFC'); table0(x);
        if (s.run && s.min < 10) s.min = Math.min(10, s.min + 0.04);
        // الكأس
        var gx = 640, gy = 170;
        x.fillStyle = 'rgba(186,230,253,.35)'; x.strokeStyle = '#64748B'; x.lineWidth = 4; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + 20, 398); x.lineTo(gx + 160, 398); x.lineTo(gx + 180, gy); x.stroke(); x.fill();
        if (s.fill) { x.fillStyle = 'rgba(56,189,248,.55)'; x.beginPath(); x.moveTo(gx + 8, 220); x.lineTo(gx + 21, 395); x.lineTo(gx + 159, 395); x.lineTo(gx + 172, 220); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; [[30, 240], [80, 260], [120, 232], [60, 300]].forEach(function (p) { rr(x, gx + p[0], p[1], 34, 30, 6); x.fill(); }); }
        var drops = Math.floor(s.min * 4);
        var R = rnd(7); for (var i = 0; i < drops; i++) { var yy = 200 + R() * 190, side = i % 2; var xx = side ? gx + 180 - (yy - gy) * 20 / 228 + 4 : gx + (yy - gy) * 20 / 228 - 4; x.fillStyle = '#0EA5E9'; x.beginPath(); x.ellipse(xx, yy, 5, 7, 0, 0, 6.3); x.fill(); }
        T(x, '⏱ ' + n(Math.floor(s.min)) + ' دقيقة', gx + 90, 150, 26, '#0F172A');
        // الحوض
        var bx = 90, by = 300;
        x.fillStyle = '#E2E8F0'; x.strokeStyle = '#475569'; rr(x, bx, by, 360, 98, 10); x.fill(); x.stroke();
        if (s.basin) { var hh = s.rows.length ? +s.rows[s.rows.length - 1][1] : 4; x.fillStyle = 'rgba(59,130,246,.6)'; x.fillRect(bx + 6, 392 - hh * 20, 348, hh * 20); }
        // مسطرة
        x.fillStyle = '#FDE68A'; x.fillRect(bx + 370, 290, 28, 108); x.fillStyle = '#92400E'; for (var m = 0; m <= 5; m++) { x.fillRect(bx + 370, 392 - m * 20, 14, 2); T(x, n(m), bx + 392, 396 - m * 20, 14, '#92400E'); }
        T(x, 'الحوض · اليوم ' + n(s.day || 0), bx + 180, 280, 22, '#0F172A');
        if (s.min >= 10) T(x, '💧 قطرات على السطح الخارجي!', gx + 90, 120, 24, '#0369A1');
      }
    });
  };

  // ===== الفصل السابع · الدرس الثاني: تكوين مركز ضغط منخفض =====
  S.lab_candle = function (c, api) {
    return lab(c, api, {
      init: function () { return { candle: 0, water: 0, lit: 0, cup: 0, f: 1, lvl: 0 }; },
      steps: [
        { say: 'ثبّت شمعة صغيرة في وسط الصحن.', btns: [['🕯 ثبّت الشمعة', function (s) { s.candle = 1; }]], ok: function (s) { return s.candle; } },
        { say: 'صبّ الماء الملوّن في الصحن.', btns: [['💧 صبّ الماء', function (s) { s.water = 1; }]], ok: function (s) { return s.water; } },
        { say: 'يُشعل المعلم الشمعة (ارتدِ النظارة الواقية).', btns: [['🔥 أشعل الشمعة', function (s) { s.lit = 1; }]], ok: function (s) { return s.lit; } },
        { say: 'اقلب الكأس فوق الشمعة في الماء (مع قطعة نقدية تحتها)، وراقب.', btns: [['🥛 اقلب الكأس', function (s) { s.cup = 1; }]], ok: function (s) { return s.cup && s.f <= 0 && s.lvl >= 60; } }
      ],
      end: function () { return 'انطفأت الشمعة بعد استهلاك الأكسجين، وبرد الهواء داخل الكأس فانكمش وقلّ <b>ضغطه</b>؛ فدفع الضغط الجوي الأعلى خارج الكأس الماءَ إلى داخلها فارتفع مستواه. وهذا يشبه تكوّن <b>مركز ضغط منخفض</b> يتحرك إليه الهواء.'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#FEF3C7', '#FFFBEB'); table0(x);
        if (s.cup && s.f > 0) s.f -= 0.004; if (s.cup && s.f <= 0 && s.lvl < 60) s.lvl += 0.5;
        var cx = 500;
        x.fillStyle = '#CBD5E1'; x.beginPath(); x.ellipse(cx, 392, 260, 16, 0, 0, 6.3); x.fill();
        if (s.water) { x.fillStyle = 'rgba(37,99,235,.55)'; x.beginPath(); x.ellipse(cx, 386, 240, 10, 0, 0, 6.3); x.fill(); }
        if (s.candle) { x.fillStyle = '#F8FAFC'; x.fillRect(cx - 14, 320, 28, 68); x.fillStyle = '#334155'; x.fillRect(cx - 1, 310, 2, 10); }
        if (s.lit && s.f > 0) { var fl = 1 + Math.sin(s.T / 80) * .1; x.fillStyle = '#F97316'; x.beginPath(); x.ellipse(cx, 296, 9 * s.f, 20 * s.f * fl, 0, 0, 6.3); x.fill(); x.fillStyle = '#FDE047'; x.beginPath(); x.ellipse(cx, 300, 5 * s.f, 11 * s.f, 0, 0, 6.3); x.fill(); }
        if (s.lit && s.f <= 0) { x.strokeStyle = 'rgba(100,116,139,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, 305); x.bezierCurveTo(cx - 15, 270, cx + 15, 250, cx, 225); x.stroke(); }
        if (s.cup) {
          if (s.water) { x.fillStyle = 'rgba(37,99,235,.55)'; x.fillRect(cx - 88, 388 - s.lvl, 176, s.lvl); }
          x.strokeStyle = '#64748B'; x.lineWidth = 4; x.fillStyle = 'rgba(186,230,253,.25)'; x.beginPath(); x.moveTo(cx - 90, 390); x.lineTo(cx - 90, 180); x.lineTo(cx + 90, 180); x.lineTo(cx + 90, 390); x.fill(); x.stroke();
          T(x, s.f > 0 ? 'الشمعة تستهلك الأكسجين…' : 'ارتفع الماء داخل الكأس! ⬆', cx, 160, 26, '#7C2D12');
        }
      }
    });
  };

  // ===== الفصل السابع · المراجعة: محطة رصد جوي =====
  S.lab_station = function (c, api) {
    var D = [[1, 32, 1012, 12, 'شمالية غربية', 0], [2, 29, 1006, 18, 'شمالية', 2], [3, 26, 1003, 25, 'جنوبية غربية', 8]];
    return lab(c, api, {
      init: function () { return { rain: 0, wind: 0, therm: 0, rows: [] }; },
      steps: [
        { say: 'ضع مقياس المطر في مكان مكشوف بعيد عن المباني والأشجار.', btns: [['🧪 ثبّت مقياس المطر', function (s) { s.rain = 1; }]], ok: function (s) { return s.rain; } },
        { say: 'ثبّت الأنيمومتر ودوارة الرياح في مكان مرتفع.', btns: [['🌀 ثبّت الأنيمومتر', function (s) { s.wind = 1; }]], ok: function (s) { return s.wind; } },
        { say: 'ضع الثرمومتر في الظل بعيدًا عن أشعة الشمس المباشرة، والبارومتر بجانبه.', btns: [['☀ في الشمس', function (s) { s.therm = 2; }], ['🌳 في الظل', function (s) { s.therm = 1; }]], ok: function (s) { return s.therm === 1; } },
        { say: 'سجّل قراءات المحطة ثلاثة أيام متتالية.', btns: [['📝 سجّل قراءة اليوم', function (s) { if (s.rows.length < 3) s.rows.push(D[s.rows.length]); }]], ok: function (s) { return s.rows.length >= 3; } }
      ],
      table: function (s) { return table(['اليوم', 'الحرارة °س', 'الضغط (ملّي بار)', 'الرياح كم/س', 'الاتجاه', 'المطر (مم)'], s.rows); },
      end: function () { return 'قراءات محاكاة: انخفض الضغط من 1012 إلى 1003 ملّي بار، وازدادت سرعة الرياح والهطول، وانخفضت الحرارة؛ وهذا يدل على اقتراب <b>منخفض جوي/جبهة باردة</b>، فأتنبأ بطقس غائم ماطر في اليوم التالي.'; },
      draw: function (x, s, t) {
        bg(x, 1000, 460, '#BAE6FD', '#ECFEFF'); x.fillStyle = '#86EFAC'; x.fillRect(0, 380, 1000, 80);
        x.fillStyle = '#166534'; x.beginPath(); x.arc(160, 260, 80, 0, 6.3); x.fill(); x.fillStyle = '#78350F'; x.fillRect(150, 300, 20, 90);
        if (s.therm === 1) { x.fillStyle = '#fff'; rr(x, 200, 300, 26, 80, 12); x.fill(); x.fillStyle = '#DC2626'; x.fillRect(208, 330, 10, 44); T(x, 'ثرمومتر', 213, 295, 18, '#0F172A'); x.fillStyle = '#E5E7EB'; x.beginPath(); x.arc(270, 350, 26, 0, 6.3); x.fill(); T(x, 'بارومتر', 270, 312, 18, '#0F172A'); }
        if (s.therm === 2) T(x, '⚠ أشعة الشمس المباشرة ترفع القراءة خطأً! ضعه في الظل.', 600, 200, 24, '#B91C1C');
        if (s.rain) { x.fillStyle = 'rgba(186,230,253,.7)'; x.strokeStyle = '#475569'; x.lineWidth = 3; x.fillRect(470, 280, 50, 100); x.strokeRect(470, 280, 50, 100); var mm = s.rows.length ? s.rows[s.rows.length - 1][5] : 0; x.fillStyle = '#2563EB'; x.fillRect(472, 378 - mm * 6, 46, mm * 6); T(x, 'مقياس المطر', 495, 270, 18, '#0F172A'); }
        if (s.wind) { var sp = s.rows.length ? s.rows[s.rows.length - 1][3] : 10; x.strokeStyle = '#334155'; x.lineWidth = 5; x.beginPath(); x.moveTo(760, 380); x.lineTo(760, 200); x.stroke(); var a = t / (1200 / sp); for (var i = 0; i < 3; i++) { var aa = a + i * 2.09; x.beginPath(); x.moveTo(760, 200); x.lineTo(760 + Math.cos(aa) * 50, 200 + Math.sin(aa) * 14); x.stroke(); x.fillStyle = '#F59E0B'; x.beginPath(); x.arc(760 + Math.cos(aa) * 50, 200 + Math.sin(aa) * 14, 12, 0, 6.3); x.fill(); } T(x, 'أنيمومتر', 760, 170, 18, '#0F172A'); }
        if (s.rows.length) { var d = s.rows[s.rows.length - 1]; T(x, 'اليوم ' + n(d[0]) + ': ' + n(d[1]) + ' °س · ' + n(d[2]) + ' ملّي بار', 600, 60, 26, '#0F172A'); }
      }
    });
  };

  // ===== الفصل الثامن · الدرس الأول: نموذج فصول الأرض =====
  S.lab_seasons = function (c, api) {
    var P = { jun: ['يونيو', 'الصيف', 89.5, 1.00, 0], sep: ['سبتمبر', 'الخريف', 66, 0.91, 1], dec: ['ديسمبر', 'الشتاء', 42.5, 0.68, 2], mar: ['مارس', 'الربيع', 66, 0.91, 3] };
    return lab(c, api, {
      init: function () { return { lamp: 0, tilt: 0, pos: null, rec: {} }; },
      steps: [
        { say: 'أضئ المصباح (يمثل الشمس)، ثم أطفئ أنوار الغرفة.', btns: [['💡 أضئ المصباح وأطفئ الأنوار', function (s) { s.lamp = 1; }]], ok: function (s) { return s.lamp; } },
        { say: 'أمِل محور الكرة الأرضية حتى تصبح الزاوية 23.5°.', ui: '<label>ميل المحور <input type="range" min="0" max="40" step="0.5" value="0"> <b class="tv">٠°</b></label>', bind: function (s, b) { var r = b.querySelector('input'); r.oninput = function () { s.tilt = +r.value; b.querySelector('.tv').textContent = n(s.tilt) + '°'; }; }, ok: function (s) { return Math.abs(s.tilt - 23.5) < 0.01; } },
        { say: 'ضع الكرة في المواقع الأربعة (بالميل نفسه)، وقِس شدة الإضاءة على النصف الشمالي.', btns: Object.keys(P).map(function (k) { return ['📍 ' + P[k][0], function (s) { s.pos = k; s.rec[k] = 1; }]; }), ok: function (s) { return Object.keys(s.rec).length === 4; } }
      ],
      table: function (s) { return table(['الموقع', 'الفصل في الشمال', 'ارتفاع الشمس ظهرًا', 'شدة الإضاءة النسبية'], Object.keys(P).filter(function (k) { return s.rec[k]; }).map(function (k) { return [P[k][0], P[k][1], P[k][2] + '°', Math.round(P[k][3] * 100) + '%']; })); },
      end: function () { return 'أشد ما تكون الأشعة في <b>الصيف</b> (يونيو): النصف الشمالي مائل نحو الشمس والأشعة شبه عمودية، وأقلها في <b>الشتاء</b> (ديسمبر): مائل بعيدًا والأشعة مائلة. فميل المحور الثابت مع الدوران حول الشمس هو سبب الفصول. (القيم لمدينة عند خط عرض 24° شمالًا تقريبًا.)'; },
      draw: function (x, s, t) {
        x.fillStyle = s.lamp ? '#0B1022' : '#CBD5E1'; x.fillRect(0, 0, 1000, 460);
        var cx = 500, cy = 230;
        x.strokeStyle = s.lamp ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.15)'; x.setLineDash([6, 8]); x.beginPath(); x.ellipse(cx, cy, 370, 150, 0, 0, 6.3); x.stroke(); x.setLineDash([]);
        if (s.lamp) { var g = x.createRadialGradient(cx, cy, 10, cx, cy, 140); g.addColorStop(0, '#FFF7C2'); g.addColorStop(.4, '#FDB813'); g.addColorStop(1, 'rgba(253,184,19,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 140, 0, 6.3); x.fill(); }
        x.fillStyle = '#94A3B8'; x.fillRect(cx - 30, cy + 20, 60, 30); x.fillStyle = s.lamp ? '#FEF08A' : '#E5E7EB'; x.beginPath(); x.arc(cx, cy, 34, 0, 6.3); x.fill();
        var ang = { jun: Math.PI, sep: Math.PI * 1.5, dec: 0, mar: Math.PI * .5 }[s.pos || 'dec'];
        var ex = cx + 370 * Math.cos(ang), ey = cy + 150 * Math.sin(ang), tr = s.tilt * Math.PI / 180;
        x.fillStyle = '#2563EB'; x.beginPath(); x.arc(ex, ey, 46, 0, 6.3); x.fill(); x.fillStyle = '#22C55E'; x.beginPath(); x.ellipse(ex - 8, ey - 12, 16, 22, .5, 0, 6.3); x.fill();
        if (s.lamp) { var aw = Math.atan2(ey - cy, ex - cx); x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(ex, ey, 46, aw - Math.PI / 2, aw + Math.PI / 2); x.fill(); }
        x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(ex + Math.sin(tr) * 70, ey - Math.cos(tr) * 70); x.lineTo(ex - Math.sin(tr) * 70, ey + Math.cos(tr) * 70); x.stroke();
        T(x, 'ش', ex + Math.sin(tr) * 84, ey - Math.cos(tr) * 84 + 8, 20, '#FDE68A');
        Object.keys(P).forEach(function (k) { var a = { jun: Math.PI, sep: Math.PI * 1.5, dec: 0, mar: Math.PI * .5 }[k]; T(x, P[k][0], cx + 440 * Math.cos(a), cy + 205 * Math.sin(a) + 8, 20, s.rec[k] ? '#FDE68A' : '#94A3B8'); });
        if (s.pos) { var v = P[s.pos]; x.fillStyle = 'rgba(255,255,255,.92)'; rr(x, 20, 20, 250, 92, 14); x.fill(); T(x, '🔆 مقياس الضوء', 145, 52, 20, '#0F172A'); T(x, n(Math.round(v[3] * 100)) + '٪ · ' + v[1], 145, 92, 28, '#B45309'); }
        T(x, 'الميل: ' + n(s.tilt) + '°', 880, 440, 22, s.lamp ? '#fff' : '#0F172A');
      }
    });
  };

  // ===== الفصل الثامن · الدرس الثاني: أثر التلوث الضوئي =====
  S.lab_pollution = function (c, api) {
    var SITES = [['🏙 وسط المدينة', 4, '#1E293B'], ['🏘 قرية', 11, '#0F172A'], ['🏜 الصحراء', 22, '#020617']];
    return lab(c, api, {
      init: function () { return { site: -1, stars: [], hit: {}, trial: 0, res: [[], [], []], sites: {} }; },
      steps: [
        { say: 'اختر موقع الرصد في ليلة صافية.', btns: SITES.map(function (z, i) { return [z[0], function (s) { s.site = i; s.sites[i] = 1; gen(s); }]; }), ok: function (s) { return s.site >= 0; } },
        { say: 'انظر عبر الأنبوب دون تحريكه، وعُدّ النجوم بالنقر على كل نجم تراه، ثم سجّل العدّ. كرر 3 مرات.', btns: [['✔ سجّل العدّ', function (s) { if (s.res[s.site].length < 3) { s.res[s.site].push(Object.keys(s.hit).length); gen(s); } }]], ok: function (s) { return s.res[s.site].length >= 3; } },
        { say: 'جرّب موقعًا آخر، وكرر العدّ 3 مرات، ثم قارن المتوسطين.', btns: SITES.map(function (z, i) { return [z[0], function (s) { s.site = i; s.sites[i] = 1; gen(s); }]; }).concat([['✔ سجّل العدّ', function (s) { if (s.res[s.site].length < 3) { s.res[s.site].push(Object.keys(s.hit).length); gen(s); } }]]), ok: function (s) { return s.res.filter(function (r) { return r.length >= 3; }).length >= 2; } }
      ],
      table: function (s) { return table(['الموقع', 'المحاولة ١', 'المحاولة ٢', 'المحاولة ٣', 'المتوسط'], SITES.map(function (z, i) { var r = s.res[i]; return r.length ? [z[0], r[0] != null ? r[0] : '—', r[1] != null ? r[1] : '—', r[2] != null ? r[2] : '—', r.length === 3 ? ((r[0] + r[1] + r[2]) / 3).toFixed(1) : '—'] : null; }).filter(Boolean)); },
      end: function () { return 'عدد النجوم المرئية أقل كثيرًا في المدينة؛ لأن <b>الإضاءة الصناعية (التلوث الضوئي)</b> تجعل السماء ساطعة فتحجب النجوم الخافتة، بينما يرى من يرصد في مكان مظلم نجومًا أكثر.'; },
      draw: function (x, s) {
        var site = SITES[Math.max(0, s.site)];
        x.fillStyle = s.site < 0 ? '#0F172A' : site[2]; x.fillRect(0, 0, 1000, 460);
        if (s.site === 0) { var g = x.createLinearGradient(0, 300, 0, 460); g.addColorStop(0, 'rgba(251,146,60,0)'); g.addColorStop(1, 'rgba(251,146,60,.6)'); x.fillStyle = g; x.fillRect(0, 200, 1000, 260); }
        var cx = 500, cy = 220, R = 190;
        x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 6.3); x.clip();
        x.fillStyle = s.site === 0 ? '#334155' : '#020617'; x.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        s.stars.forEach(function (p, i) { if (s.click && Math.hypot(s.click[0] - p[0], s.click[1] - p[1]) < 16) s.hit[i] = 1; x.fillStyle = s.hit[i] ? '#FACC15' : '#fff'; x.beginPath(); x.arc(p[0], p[1], s.hit[i] ? 7 : p[2], 0, 6.3); x.fill(); if (s.hit[i]) { x.strokeStyle = '#FACC15'; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], 13, 0, 6.3); x.stroke(); } });
        x.restore();
        x.strokeStyle = '#78716C'; x.lineWidth = 26; x.beginPath(); x.arc(cx, cy, R + 13, 0, 6.3); x.stroke();
        if (s.site >= 0) { T(x, site[0], 150, 60, 26); T(x, 'عددت: ' + n(Object.keys(s.hit).length), 850, 60, 28, '#FACC15'); T(x, 'المحاولة ' + n(Math.min(3, s.res[s.site].length + 1)), 850, 100, 22, '#CBD5E1'); }
        else T(x, 'اختر موقع الرصد أولًا', cx, cy, 28, '#CBD5E1');
      }
    });
    function gen(s) { var r = rnd(s.site * 17 + s.res[s.site].length * 5 + 3), N = SITES[s.site][1] + Math.floor(r() * 3) - 1; s.stars = []; s.hit = {}; while (s.stars.length < N) { var a = r() * 6.28, d = Math.sqrt(r()) * 165; s.stars.push([500 + Math.cos(a) * d, 220 + Math.sin(a) * d, 2 + r() * 2.5]); } }
  };

  // ===== الفصل الثامن · الدرس الثاني: نموذج المجموعات النجمية =====
  S.lab_constel = function (c, api) {
    var C = { 'الدب الأكبر': [[300, 140], [370, 160], [430, 200], [500, 190], [520, 270], [430, 290], [420, 210]], 'ذات الكرسي': [[280, 170], [360, 250], [440, 180], [520, 260], [600, 190]], 'الجبار': [[330, 120], [470, 130], [370, 230], [400, 235], [430, 240], [320, 330], [480, 340]] };
    return lab(c, api, {
      init: function () { return { name: null, hole: {}, lamp: 0, room: 1, fade: 0 }; },
      steps: [
        { say: 'اختر مجموعة نجمية وارسم نقاطها على الورقة السوداء.', btns: Object.keys(C).map(function (k) { return ['✏ ' + k, function (s) { s.name = k; s.hole = {}; }]; }), ok: function (s) { return !!s.name; } },
        { say: 'اثقب كل نقطة تمثل نجمًا بالنقر عليها.', ok: function (s) { return s.name && Object.keys(s.hole).length === C[s.name].length; } },
        { say: 'ضع المصباح داخل الأسطوانة.', btns: [['🔦 ضع المصباح', function (s) { s.lamp = 1; }]], ok: function (s) { return s.lamp; } },
        { say: 'أطفئ ضوء الغرفة، وانظر إلى السقف.', btns: [['🌑 أطفئ ضوء الغرفة', function (s) { s.room = 0; }]], ok: function (s) { return s.room === 0 && s.fade > .95; } },
        { say: 'توقّع ثم جرّب: أضئ نور الغرفة… هل ما زلت ترى مجموعتك؟', btns: [['💡 أضئ نور الغرفة', function (s) { s.room = 1; }]], ok: function (s) { return s.room === 1 && s.lamp && s.fade < .15 && s.seen; } }
      ],
      end: function () { return 'تظهر المجموعة على السقف في الظلام، وتختفي تقريبًا عند إضاءة الغرفة؛ لأن الضوء الساطع يطغى على النقاط الخافتة. وكذلك ضوء الشمس يجعل الغلاف الجوي ساطعًا فيحجب النجوم نهارًا رغم وجودها.'; },
      draw: function (x, s) {
        if (s.room === 0) s.seen = 1;
        var tgt = s.lamp && s.room === 0 ? 1 : (s.lamp ? .1 : 0); s.fade += (tgt - s.fade) * .05;
        x.fillStyle = s.room ? '#E2E8F0' : '#0B0F1A'; x.fillRect(0, 0, 1000, 460);
        // السقف (يمين)
        x.fillStyle = s.room ? '#F8FAFC' : '#111827'; x.fillRect(640, 20, 340, 300); T(x, 'السقف', 810, 350, 22, s.room ? '#334155' : '#94A3B8');
        // الورقة السوداء على الأسطوانة (يسار)
        x.fillStyle = '#111'; rr(x, 230, 90, 420, 290, 18); x.fill();
        if (s.lamp) { x.fillStyle = '#FDE047'; x.beginPath(); x.arc(440, 400, 14, 0, 6.3); x.fill(); T(x, '🔦', 440, 440, 26); }
        if (s.name) C[s.name].forEach(function (p, i) {
          if (s.click && Math.hypot(s.click[0] - p[0], s.click[1] - p[1]) < 20) s.hole[i] = 1;
          x.fillStyle = s.hole[i] ? (s.lamp ? '#FEF08A' : '#475569') : '#fff'; x.beginPath(); x.arc(p[0], p[1], s.hole[i] ? 7 : 6, 0, 6.3); x.fill();
          if (!s.hole[i]) { x.strokeStyle = '#FACC15'; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], 14, 0, 6.3); x.stroke(); }
          if (s.fade > .02) { x.globalAlpha = s.fade; x.fillStyle = '#FEF9C3'; x.beginPath(); x.arc(640 + (p[0] - 230) * .78, 40 + (p[1] - 90) * .85, 6, 0, 6.3); x.fill(); x.globalAlpha = 1; }
        });
        T(x, s.name ? s.name : 'اختر مجموعة', 440, 70, 24, s.room ? '#0F172A' : '#E2E8F0');
      }
    });
  };

  // ===== الفصل الثامن · المراجعة: صمّم مستعمرة فضائية =====
  S.lab_colony = function (c, api) {
    var PL = { 'المريخ': ['صلب', 'بارد جدًا', 'رقيق', 'خافتة', ['air', 'dome', 'heat', 'water', 'shield', 'farm']], 'القمر': ['صلب', 'متفاوت جدًا', 'معدوم', 'ساطعة نهارًا', ['air', 'dome', 'heat', 'water', 'shield', 'farm']], 'الزهرة': ['صلب', 'ساخن جدًا (472 °س)', 'كثيف جدًا', 'خافتة (غيوم)', ['air', 'dome', 'cool', 'water', 'farm']], 'المشتري': ['غاز (لا سطح صلب)', 'بارد', 'كثيف', 'خافتة', null] };
    var M = { air: '🫁 مولّد أكسجين', dome: '🛖 قبة مغلقة مضغوطة', heat: '🔥 تدفئة', cool: '❄ تبريد قوي', water: '💧 استخراج الماء من الجليد/إعادة تدويره', shield: '🛡 درع من الإشعاع', farm: '🌱 بيت زراعي للغذاء' };
    return lab(c, api, {
      init: function () { return { p: null, mods: {}, tested: 0 }; },
      steps: [
        { say: 'اختر كوكبًا وادرس ظروف سطحه.', btns: Object.keys(PL).map(function (k) { return ['🪐 ' + k, function (s) { s.p = k; s.mods = {}; s.tested = 0; }]; }), ok: function (s) { return !!s.p; } },
        { say: 'اختر وحدات المستعمرة التي تحتاج إليها ليعيش الإنسان، ثم اختبرها.', bind: function (s, b) { Object.keys(M).forEach(function (k) { var e = document.createElement('button'); e.className = 'btn sm gh'; e.innerHTML = M[k]; e.onclick = function () { s.mods[k] = !s.mods[k]; e.className = 'btn sm ' + (s.mods[k] ? '' : 'gh'); s.tested = 0; }; b.appendChild(e); }); var t = document.createElement('button'); t.className = 'btn sm y'; t.innerHTML = '🧪 اختبر المستعمرة'; t.onclick = function () { s.tested = 1; }; b.appendChild(t); }, ok: function (s) { return s.tested && ok(s); } }
      ],
      end: function (s) { return PL[s.p][4] ? 'مستعمرة ' + s.p + ' توفر الهواء والضغط والحرارة المناسبة والماء والغذاء والحماية. لكن التقنية الحالية لا تكفي بعدُ لبناء مستعمرة كاملة.' : ''; },
      draw: function (x, s) {
        x.fillStyle = '#0B1022'; x.fillRect(0, 0, 1000, 460);
        if (!s.p) { T(x, 'اختر كوكبًا', 500, 230, 30, '#CBD5E1'); return; }
        var P = PL[s.p], col = { 'المريخ': '#B45309', 'القمر': '#9CA3AF', 'الزهرة': '#D97706', 'المشتري': '#C2410C' }[s.p];
        x.fillStyle = col; x.fillRect(0, 350, 1000, 110);
        x.fillStyle = 'rgba(255,255,255,.94)'; rr(x, 640, 24, 340, 170, 16); x.fill();
        [['السطح', P[0]], ['الحرارة', P[1]], ['الغلاف الجوي', P[2]], ['الإضاءة', P[3]]].forEach(function (r, i) { T(x, r[0] + ': ' + r[1], 960, 62 + i * 38, 20, '#0F172A', 'right'); });
        var have = Object.keys(s.mods).filter(function (k) { return s.mods[k]; });
        if (s.mods.dome) { x.fillStyle = 'rgba(186,230,253,.35)'; x.strokeStyle = '#E0F2FE'; x.lineWidth = 3; x.beginPath(); x.arc(330, 350, 190, Math.PI, 0); x.fill(); x.stroke(); }
        have.forEach(function (k, i) { T(x, M[k].split(' ')[0], 190 + i * 50, 330, 30); });
        if (s.tested) {
          if (!P[4]) { T(x, '⛔ المشتري غازي بلا سطح صلب: لا يمكن بناء مستعمرة على سطحه!', 500, 220, 24, '#FCA5A5'); T(x, 'اختر كوكبًا آخر من الخطوة الأولى.', 500, 262, 22, '#FDE68A'); return; }
          var miss = P[4].filter(function (k) { return !s.mods[k]; });
          T(x, miss.length ? '⚠ ينقص: ' + miss.map(function (k) { return M[k].replace(/^\S+ /, ''); }).join('، ') : '✅ المستعمرة تدعم حياة الإنسان!', 500, 240, miss.length ? 20 : 30, miss.length ? '#FCA5A5' : '#86EFAC');
        }
      }
    });
    function ok(s) { var need = PL[s.p][4]; if (!need) return false; return need.every(function (k) { return s.mods[k]; }); }
  };

  // ===== الفصل التاسع · التجربة الاستهلالية: مشاهدة خلايا البصل بمكبّر قطرة الماء =====
  S.lab_onion = function (c, api) {
    return lab(c, api, {
      init: function () { return { hole: 0, fold: 0, slide: 0, drop: 0, look: 0 }; },
      steps: [
        { say: 'اثقب الورق المقوى (قطر 2 سم) وثبّت فوقه شريطًا بلاستيكيًا شفافًا.', btns: [['✂ اثقب وثبّت الشريط', function (s) { s.hole = 1; }]], ok: function (s) { return s.hole; } },
        { say: 'اثنِ طرفي القطعة بعرض 1 سم إلى أسفل لتكون قاعدة.', btns: [['📐 اثنِ الطرفين', function (s) { s.fold = 1; }]], ok: function (s) { return s.fold; } },
        { say: 'ضع بشرة البصل على الشريحة الزجاجية تحت الثقب.', btns: [['🧅 ضع البشرة', function (s) { s.slide = 1; }]], ok: function (s) { return s.slide; } },
        { say: 'ضع قطرة ماء فوق الشريط الشفاف (تعمل عدسة مكبّرة).', btns: [['💧 ضع القطرة', function (s) { s.drop = 1; }]], ok: function (s) { return s.drop; } },
        { say: 'انظر من خلال القطرة ولاحظ بشرة البصل.', btns: [['👁 انظر', function (s) { s.look = 1; }]], ok: function (s) { return s.look && s.zoom > .95; } }
      ],
      end: function () { return 'تظهر بشرة البصل مكوّنة من <b>خلايا</b> متراصة متجاورة تشبه الطوب، لكل منها حدود واضحة؛ فقطرة الماء المحدبة عملت <b>عدسة مكبّرة</b>. وهكذا تتكون أجسام المخلوقات الحية من وحدات صغيرة هي الخلايا.'; },
      draw: function (x, s, t) {
        bg(x, 1000, 460, '#E0F2FE', '#F8FAFC'); table0(x);
        s.zoom = s.zoom || 0; if (s.look && s.zoom < 1) s.zoom += .02;
        // الشريحة والبشرة
        x.fillStyle = 'rgba(186,230,253,.6)'; x.fillRect(150, 378, 380, 14);
        if (s.slide) { x.fillStyle = 'rgba(254,240,138,.8)'; x.beginPath(); x.ellipse(340, 377, 70, 6, 0, 0, 6.3); x.fill(); }
        // الورق المقوى
        if (s.hole) { x.fillStyle = '#D6B98C'; x.fillRect(180, 300, 320, 16); if (s.fold) { x.fillRect(180, 300, 14, 78); x.fillRect(486, 300, 14, 78); } x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(310, 298, 60, 20); x.fillStyle = '#E0F2FE'; x.fillRect(325, 300, 30, 16); }
        if (s.drop) { x.fillStyle = 'rgba(56,189,248,.65)'; x.beginPath(); x.ellipse(340, 297, 18, 10, 0, Math.PI, 0); x.fill(); }
        // ما تراه العين
        x.save(); x.beginPath(); x.arc(780, 210, 170, 0, 6.3); x.clip(); x.fillStyle = '#FEFCE8'; x.fillRect(600, 30, 360, 360);
        var z = .25 + s.zoom * .9;
        x.translate(780, 210); x.scale(z, z); x.translate(-780, -210);
        if (s.look) { x.strokeStyle = '#A16207'; x.lineWidth = 3 / z; for (var r = 0; r < 14; r++) for (var q = 0; q < 8; q++) { var X = 600 + q * 60 + (r % 2) * 30, Y = 40 + r * 28; x.fillStyle = 'rgba(254,240,138,.75)'; x.fillRect(X, Y, 56, 24); x.strokeRect(X, Y, 56, 24); x.fillStyle = '#92400E'; x.beginPath(); x.arc(X + 34, Y + 12, 4, 0, 6.3); x.fill(); } }
        x.restore(); x.strokeStyle = '#334155'; x.lineWidth = 10; x.beginPath(); x.arc(780, 210, 174, 0, 6.3); x.stroke();
        T(x, s.look ? 'خلايا بشرة البصل' : 'مجال الرؤية', 780, 420, 22, '#0F172A');
      }
    });
  };

  // ===== الفصل التاسع · الدرس الأول: بناء نموذج خلية =====
  S.lab_cellmodel = function (c, api) {
    var KEY = { mem: ['🧴 كيس شفاف', 'الغشاء البلازمي'], cyto: ['🍮 هلام', 'السيتوبلازم'], nuc: ['🟣 كرة صلصال كبيرة', 'النواة'], mito: ['🔴 حبات فاصوليا حمراء', 'الميتوكندريا'], vac: ['🎈 بالون ماء', 'الفجوة'], wall: ['📦 علبة كرتون', 'الجدار الخلوي'], chl: ['🟢 خرز أخضر', 'البلاستيدات الخضراء'] };
    return lab(c, api, {
      init: function () { return { type: null, put: {}, tested: 0 }; },
      steps: [
        { say: 'اختر نوع الخلية التي ستصنع نموذجها.', btns: [['🐾 خلية حيوانية', function (s) { s.type = 'a'; s.put = {}; }], ['🌿 خلية نباتية', function (s) { s.type = 'p'; s.put = {}; }]], ok: function (s) { return !!s.type; } },
        { say: 'أضف المواد المنزلية التي تمثل أجزاء خليتك، ثم اختبر النموذج.', bind: function (s, b) { Object.keys(KEY).forEach(function (k) { var e = document.createElement('button'); e.className = 'btn sm gh'; e.innerHTML = KEY[k][0]; e.onclick = function () { s.put[k] = !s.put[k]; e.className = 'btn sm ' + (s.put[k] ? '' : 'gh'); s.tested = 0; }; b.appendChild(e); }); var t = document.createElement('button'); t.className = 'btn sm y'; t.innerHTML = '🔎 اختبر النموذج'; t.onclick = function () { s.tested = 1; }; b.appendChild(t); }, ok: function (s) { return s.tested && check(s).ok; } }
      ],
      table: function (s) { var r = Object.keys(KEY).filter(function (k) { return s.put[k]; }).map(function (k) { return [KEY[k][0], KEY[k][1]]; }); return r.length ? table(['المادة', 'تمثّل'], r) : ''; },
      end: function (s) { return s.type === 'p' ? 'نموذج <b>الخلية النباتية</b> مكتمل: فيه الجدار الخلوي والبلاستيدات الخضراء وفجوة كبيرة إضافة إلى الغشاء والسيتوبلازم والنواة والميتوكندريا.' : 'نموذج <b>الخلية الحيوانية</b> مكتمل: غشاء بلازمي وسيتوبلازم ونواة وميتوكندريا وفجوات صغيرة، ولا جدار خلوي ولا بلاستيدات خضراء.'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#FFF7ED', '#FFFBEB'); table0(x);
        if (!s.type) { T(x, 'اختر نوع الخلية', 500, 220, 30, '#7C2D12'); return; }
        var P = s.put, cx = 500, cy = 210;
        if (s.type === 'p' && P.wall) { x.fillStyle = '#D6B98C'; x.fillRect(250, 40, 500, 340); }
        if (P.mem) { x.fillStyle = 'rgba(219,234,254,.6)'; x.strokeStyle = '#3B82F6'; x.lineWidth = 4; if (s.type === 'p') { x.fillRect(265, 55, 470, 310); x.strokeRect(265, 55, 470, 310); } else { x.beginPath(); x.ellipse(cx, cy, 240, 160, 0, 0, 6.3); x.fill(); x.stroke(); } }
        if (P.cyto) { x.fillStyle = 'rgba(253,230,138,.55)'; if (s.type === 'p') x.fillRect(275, 65, 450, 290); else { x.beginPath(); x.ellipse(cx, cy, 230, 150, 0, 0, 6.3); x.fill(); } }
        if (P.vac) { x.fillStyle = 'rgba(96,165,250,.7)'; x.beginPath(); if (s.type === 'p') x.ellipse(620, 150, 90, 60, 0, 0, 6.3); else x.arc(400, 270, 24, 0, 6.3); x.fill(); }
        if (P.nuc) { x.fillStyle = '#8B5CF6'; x.beginPath(); x.arc(cx, cy, 52, 0, 6.3); x.fill(); }
        if (P.mito) [[360, 140], [640, 290], [420, 300], [580, 120]].forEach(function (p) { x.fillStyle = '#DC2626'; x.beginPath(); x.ellipse(p[0], p[1], 24, 12, .5, 0, 6.3); x.fill(); });
        if (P.chl) [[330, 220], [680, 250], [470, 320], [400, 110]].forEach(function (p) { x.fillStyle = '#16A34A'; x.beginPath(); x.ellipse(p[0], p[1], 20, 11, 0, 0, 6.3); x.fill(); });
        if (s.tested) { var r = check(s); T(x, r.msg, 500, 425, 22, r.ok ? '#15803D' : '#B91C1C'); }
      }
    });
    function check(s) {
      var need = s.type === 'p' ? ['wall', 'mem', 'cyto', 'nuc', 'mito', 'vac', 'chl'] : ['mem', 'cyto', 'nuc', 'mito', 'vac'];
      var miss = need.filter(function (k) { return !s.put[k]; }), extra = s.type === 'a' ? ['wall', 'chl'].filter(function (k) { return s.put[k]; }) : [];
      if (extra.length) return { ok: false, msg: '⚠ الخلية الحيوانية لا تحتوي على: ' + extra.map(function (k) { return KEY[k][1]; }).join('، ') };
      if (miss.length) return { ok: false, msg: '⚠ ينقص: ' + miss.map(function (k) { return KEY[k][1]; }).join('، ') };
      return { ok: true, msg: '✅ نموذج صحيح مكتمل!' };
    }
  };

  // ===== الفصل التاسع · الاستقصاء: انتقال الماء في نبات الكرفس =====
  S.lab_celery = function (c, api) {
    return lab(c, api, {
      init: function () { return { water: 0, dye: 0, cut: 0, hr: 0, run: 0, rows: [], sliced: 0 }; },
      steps: [
        { say: 'اسكب الماء في الكأسين، وأضف ملون الطعام الأحمر إلى كأس واحدة (الأخرى ضابطة).', btns: [['💧 اسكب الماء', function (s) { s.water = 1; }], ['🔴 أضف الملون', function (s) { if (s.water) s.dye = 1; }]], ok: function (s) { return s.water && s.dye; } },
        { say: 'اقطع طرف ساقي الكرفس بالمقص، وضع كل ساق في كأس.', btns: [['✂ اقطع وضع الساقين', function (s) { s.cut = 1; }]], ok: function (s) { return s.cut; } },
        { say: 'راقب الساقين وسجّل ارتفاع اللون الأحمر كل ساعة.', btns: [['⏱ مرّت ساعة: سجّل', function (s) { if (s.hr < 6) { s.hr++; s.rows.push([s.hr, Math.min(20, s.hr * 3.5).toFixed(1), '٠']); } }]], ok: function (s) { return s.hr >= 6; } },
        { say: 'اقطع الساق الملوّنة عرضيًا ولاحظ المقطع.', btns: [['🔪 اقطع مقطعًا عرضيًا', function (s) { s.sliced = 1; }]], ok: function (s) { return s.sliced; } }
      ],
      table: function (s) { return table(['الساعة', 'ارتفاع الأحمر (سم) · الكأس الملوّنة', 'الكأس الضابطة'], s.rows); },
      end: function () { return 'صعد الماء الملوّن في الساق خلال خطوط (أوعية) حتى وصل إلى الأوراق، وظهرت في المقطع العرضي <b>نقاط حمراء</b> هي الخلايا الطويلة شبه الأنبوبية التي تنقل الماء. ولم يتغير لون الساق الضابطة. (القيم توضيحية؛ تختلف السرعة باختلاف النبات والحرارة.)'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#F0FDF4', '#FFFFFF'); table0(x);
        function cup(X, red) { x.fillStyle = 'rgba(186,230,253,.35)'; x.strokeStyle = '#64748B'; x.lineWidth = 3; x.fillRect(X - 60, 260, 120, 138); x.strokeRect(X - 60, 260, 120, 138); if (s.water) { x.fillStyle = red && s.dye ? 'rgba(220,38,38,.65)' : 'rgba(96,165,250,.45)'; x.fillRect(X - 57, 310, 114, 86); } }
        cup(330, 1); cup(640, 0);
        T(x, 'ماء + ملون أحمر', 330, 250, 18, '#7F1D1D'); T(x, 'ماء فقط (ضابطة)', 640, 250, 18, '#1E3A8A');
        if (s.cut) [330, 640].forEach(function (X, i) {
          x.fillStyle = '#86EFAC'; x.fillRect(X - 14, 70, 28, 320);
          var h = i === 0 ? Math.min(1, s.hr / 6) : 0; x.fillStyle = 'rgba(220,38,38,.75)'; for (var l = -8; l <= 8; l += 8) x.fillRect(X + l - 2, 390 - h * 320, 4, h * 320);
          x.fillStyle = i === 0 && s.hr >= 6 ? '#F87171' : '#22C55E'; [[-40, 60], [0, 40], [40, 60]].forEach(function (p) { x.beginPath(); x.ellipse(X + p[0], p[1], 26, 16, 0, 0, 6.3); x.fill(); });
        });
        if (s.sliced) { x.fillStyle = '#BBF7D0'; x.strokeStyle = '#15803D'; x.lineWidth = 3; x.beginPath(); x.arc(870, 140, 70, 0, 6.3); x.fill(); x.stroke(); x.fillStyle = '#DC2626'; for (var a = 0; a < 8; a++) { x.beginPath(); x.arc(870 + Math.cos(a * .785) * 48, 140 + Math.sin(a * .785) * 48, 8, 0, 6.3); x.fill(); } T(x, 'مقطع عرضي', 870, 240, 20, '#14532D'); }
        T(x, '⏱ ' + n(s.hr) + ' ساعة', 120, 60, 24, '#0F172A');
      }
    });
  };
  // ===== الفصل العاشر · التجربة الاستهلالية: كيف تُصنَّف الحيوانات؟ (لوحة الإعلانات والمغلفات) =====
  S.lab_classify = function (c, api) {
    var G = [['إسفنجيات', '#CA8A04'], ['لاسعات', '#DB2777'], ['ديدان', '#B45309'], ['رخويات', '#0891B2'], ['مفصليات', '#DC2626'], ['شوكيات الجلد', '#7C3AED']];
    var CARDS = [['🧽', 'الإسفنج', 0, 'جالس، يتغذى بتصفية الماء'], ['🪼', 'قنديل البحر', 1, 'مجسات بخلايا لاسعة، تماثل شعاعي'], ['🪱', 'دودة الأرض', 2, 'جسم من حلقات متكررة'], ['🐌', 'الحلزون', 3, 'جسم طري، صدفة وقدم عضلية'], ['🐙', 'الأخطبوط', 3, 'جسم طري، جهاز دوران مغلق'], ['🐜', 'النملة', 4, 'هيكل خارجي و6 أرجل مفصلية'], ['🕷', 'العنكبوت', 4, 'هيكل خارجي و8 أرجل مفصلية'], ['⭐', 'نجم البحر', 5, 'أشواك وأقدام أنبوبية، تماثل شعاعي']];
    return lab(c, api, {
      init: function () { return { env: 0, cards: 0, k: 0, placed: [], msg: '' }; },
      steps: [
        { say: 'اكتب أسماء مجموعات الحيوانات على المغلفات وثبّتها على اللوحة.', btns: [['✉ ثبّت المغلفات', function (s) { s.env = 1; }]], ok: function (s) { return s.env; } },
        { say: 'اعمل بطاقة لكل حيوان: صورته على وجه، وخصائصه على الوجه الآخر.', btns: [['🃏 جهّز البطاقات', function (s) { s.cards = 1; }]], ok: function (s) { return s.cards; } },
        { say: 'اقرأ خصائص البطاقة، ثم اضغط على المغلف المناسب على اللوحة.', ok: function (s) { return s.k >= CARDS.length; } }
      ],
      table: function (s) { return table(['الحيوان', 'المجموعة', 'الخاصية المستخدمة'], s.placed.map(function (i) { return [CARDS[i][1], G[CARDS[i][2]][0], CARDS[i][3]]; })); },
      end: function () { return 'الخصائص المشتركة: كلها حيوانات عديدة الخلايا لا تصنع غذاءها وتهضمه، و<b>ليس لها عمود فقري</b> (لافقاريات). واستخدمنا في تصنيفها إلى مجموعات أصغر: <b>نوع التماثل، وشكل الجسم، ووجود الصدفة أو الهيكل الخارجي، وعدد الأرجل، وطريقة التغذي</b>.'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#FEF3C7', '#FFFBEB');
        x.fillStyle = '#92400E'; x.fillRect(20, 20, 960, 300); x.fillStyle = '#D6A35C'; x.fillRect(30, 30, 940, 280);
        if (s.env) G.forEach(function (g, i) { var X = 830 - i * 155, Y = 60; x.fillStyle = '#fff'; x.fillRect(X, Y, 140, 100); x.strokeStyle = g[1]; x.lineWidth = 4; x.strokeRect(X, Y, 140, 100); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + 70, Y + 45); x.lineTo(X + 140, Y); x.stroke(); T(x, g[0], X + 70, Y + 130, 19, '#422006');
          var inn = s.placed.filter(function (p) { return CARDS[p][2] === i; }); x.font = '26px serif'; x.textAlign = 'center'; inn.forEach(function (p, j) { x.fillText(CARDS[p][0], X + 30 + j * 40, Y + 90); });
          if (s.click && s.k < CARDS.length && s.cards && s.click[0] > X && s.click[0] < X + 140 && s.click[1] > Y && s.click[1] < Y + 140) { if (CARDS[s.k][2] === i) { s.placed.push(s.k); s.k++; s.msg = '✅ أحسنت!'; } else s.msg = '❌ راجع خصائص البطاقة'; } });
        if (s.cards && s.k < CARDS.length) { var cd = CARDS[s.k]; x.fillStyle = '#fff'; x.fillRect(330, 335, 340, 110); x.strokeStyle = '#B45309'; x.lineWidth = 3; x.strokeRect(330, 335, 340, 110); x.font = '54px serif'; x.textAlign = 'center'; x.fillText(cd[0], 620, 410); T(x, cd[1], 470, 375, 24, '#7C2D12'); T(x, cd[3], 470, 415, 17, '#334155'); }
        if (s.msg) T(x, s.msg, 160, 400, 24, s.msg[0] === '✅' ? '#15803D' : '#B91C1C');
        T(x, n(s.placed.length) + ' / ' + n(CARDS.length), 860, 400, 26, '#7C2D12');
      }
    });
  };

  // ===== الفصل العاشر · الدرس الثاني: مراقبة قمل الخشب =====
  S.lab_woodlice = function (c, api) {
    var R = rnd(17);
    return lab(c, api, {
      init: function () { return { put: 0, sponge: 0, cover: 0, sec: 0, trial: 0, rows: [], pos: [] }; },
      steps: [
        { say: 'ضع 6 من قمل الخشب في وعاء مسطح نظيف.', btns: [['🐞 ضع ٦ من قمل الخشب', function (s) { s.put = 1; s.pos = [0, 1, 2, 3, 4, 5].map(function () { return [250 + R() * 500, 170 + R() * 160]; }); }]], ok: function (s) { return s.put; } },
        { say: 'ضع قطعة إسفنج مبللة بالماء في أحد طرفي الوعاء.', btns: [['🧽 ضع الإسفنج المبلل', function (s) { s.sponge = 1; }]], ok: function (s) { return s.sponge; } },
        { say: 'غطِّ الوعاء 60 ثانية، ثم ارفع الغطاء وعُدّ قمل الخشب في كل طرف. كرّر ثلاث مرات.', btns: [['⏱ غطِّ الوعاء 60 ثانية', function (s) { if (!s.cover && s.trial < 3) { s.cover = 1; s.sec = 0; } }]], ok: function (s) { return s.trial >= 3 && !s.cover; } }
      ],
      table: function (s) { return table(['المحاولة', 'قرب الإسفنج المبلل', 'في الطرف الجاف'], s.rows); },
      end: function (s) { var w = s.rows.reduce(function (a, r) { return a + r[1]; }, 0); return 'تجمّع معظم قمل الخشب (' + n(w) + ' من ' + n(18) + ') <b>قرب الإسفنج المبلل</b>؛ فهو يفضّل <b>البيئة الرطبة المظلمة</b>. لذا نجده قرب المنزل تحت الحجارة والأخشاب وأصص النباتات والأوراق المتساقطة الرطبة. <i>(أعداد المحاكاة توضيحية.)</i>'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#F1F5F9', '#FFFFFF'); table0(x);
        x.fillStyle = '#E2E8F0'; x.strokeStyle = '#64748B'; x.lineWidth = 4; x.fillRect(200, 140, 600, 220); x.strokeRect(200, 140, 600, 220);
        if (s.sponge) { x.fillStyle = '#FDE047'; x.fillRect(215, 200, 90, 100); x.fillStyle = 'rgba(59,130,246,.35)'; x.fillRect(205, 150, 150, 200); T(x, 'رطب', 280, 135, 20, '#1D4ED8'); T(x, 'جاف', 720, 135, 20, '#92400E'); }
        if (s.cover) { s.sec = Math.min(60, s.sec + .5); if (s.sec >= 60) { s.cover = 0; s.trial++; var wet = 4 + Math.floor(R() * 3); s.rows.push([s.trial, wet, 6 - wet]); s.pos = [0, 1, 2, 3, 4, 5].map(function (i) { return i < wet ? [230 + R() * 110, 165 + R() * 175] : [560 + R() * 220, 165 + R() * 175]; }); } }
        s.pos.forEach(function (p) { x.fillStyle = '#475569'; x.beginPath(); x.ellipse(p[0], p[1], 16, 10, 0, 0, 6.3); x.fill(); x.strokeStyle = '#94A3B8'; x.lineWidth = 1; for (var q = -8; q <= 8; q += 4) { x.beginPath(); x.moveTo(p[0] + q, p[1] - 9); x.lineTo(p[0] + q, p[1] + 9); x.stroke(); } });
        if (s.cover) { x.fillStyle = 'rgba(30,41,59,.92)'; x.fillRect(190, 130, 620, 240); T(x, '⏱ ' + n(Math.floor(s.sec)) + ' ث', 500, 260, 40, '#FDE68A'); }
        T(x, 'المحاولة ' + n(Math.min(3, s.trial + (s.cover ? 1 : 0))) + ' من ٣', 500, 60, 24, '#0F172A');
      }
    });
  };

  // ===== الفصل العاشر · استقصاء من واقع الحياة: ديدان تأكل الفضلات =====
  S.lab_worms = function (c, api) {
    var DAYS = [0, 3, 7, 10, 14];
    return lab(c, api, {
      init: function () { return { soil: 0, paper: 0, food: 0, worms: 0, d: 0, rows: [], spray: 0 }; },
      steps: [
        { say: 'جهّز وعاءين مثقوبين متماثلين: ضع في كل منهما التربة وشرائح الصحف.', btns: [['🟫 أضف التربة', function (s) { s.soil = 1; }], ['📰 أضف شرائح الصحف', function (s) { if (s.soil) s.paper = 1; }]], ok: function (s) { return s.paper; } },
        { say: 'أضف الكمية نفسها من فضلات الطعام المطحونة (قشور فاكهة وخضار، قشر بيض، أكياس شاي) إلى الوعاءين.', btns: [['🍎 أضف الفضلات', function (s) { s.food = 1; s.rows = [[0, '100٪', '100٪', 'فاتحة متماسكة', 'فاتحة متماسكة']]; }]], ok: function (s) { return s.food; } },
        { say: 'أضف ديدان الأرض إلى الوعاء (أ) فقط؛ الوعاء (ب) ضابط بلا ديدان.', btns: [['🪱 أضف الديدان إلى (أ)', function (s) { s.worms = 1; }]], ok: function (s) { return s.worms; } },
        { say: 'رشّ الوعاءين بالكمية نفسها من الماء، وسجّل ملاحظاتك على مدى أسبوعين.', btns: [['💦 رُشّ وانتقل إلى الملاحظة التالية', function (s) { if (s.d < 4) { s.spray = 30; s.d++; var D = DAYS[s.d]; s.rows.push([D, Math.max(10, 100 - D * 6.5).toFixed(0) + '٪', Math.max(80, 100 - D * 1.4).toFixed(0) + '٪', D >= 7 ? 'داكنة مفككة' : 'تبدأ بالتفكك', 'فاتحة متماسكة']); } }]], ok: function (s) { return s.d >= 4; } }
      ],
      table: function (s) { return table(['اليوم', 'الفضلات المتبقية (أ) بالديدان', 'الفضلات المتبقية (ب) ضابط', 'التربة (أ)', 'التربة (ب)'], s.rows); },
      end: function () { return 'في الوعاء (أ) تحللت الفضلات وشرائح الصحف أسرع، وصارت التربة <b>أغمق وأكثر تفككًا وتهوية</b>؛ فالديدان تلتهم المواد العضوية وتحفر الأنفاق. فالنتائج تؤيد فرضية أن <b>ديدان الأرض تحسّن التربة</b>. الضابط: الوعاء (ب) · المتغير المستقل: وجود الديدان · التابع: حالة التربة · الثوابت: التربة والفضلات والماء والمكان والمدة. <i>(النسب توضيحية لمحاكاة الملاحظة.)</i>'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#ECFDF5', '#FFFFFF'); table0(x);
        var D = DAYS[s.d] || 0;
        [[330, 1], [680, 0]].forEach(function (b) { var X = b[0];
          x.fillStyle = 'rgba(226,232,240,.6)'; x.strokeStyle = '#64748B'; x.lineWidth = 4; x.fillRect(X - 130, 170, 260, 225); x.strokeRect(X - 130, 170, 260, 225);
          if (s.soil) { var dk = b[1] && s.worms ? Math.min(1, D / 10) : 0; x.fillStyle = 'rgb(' + Math.round(146 - dk * 70) + ',' + Math.round(100 - dk * 50) + ',' + Math.round(60 - dk * 30) + ')'; x.fillRect(X - 126, 250, 252, 141); if (dk > .3) { x.fillStyle = 'rgba(0,0,0,.25)'; for (var i = 0; i < 25; i++) { x.beginPath(); x.arc(X - 110 + (i * 37) % 220, 265 + (i * 23) % 115, 4, 0, 6.3); x.fill(); } } }
          if (s.paper) { var keep = b[1] && s.worms ? Math.max(.15, 1 - D / 14) : 1; x.fillStyle = '#F8FAFC'; for (var p = 0; p < Math.round(12 * keep); p++) x.fillRect(X - 115 + p * 19, 238 + (p % 3) * 4, 14, 6); }
          if (s.food) { var fk = b[1] && s.worms ? Math.max(.1, 1 - D * .065) : Math.max(.8, 1 - D * .014); x.font = '24px serif'; x.textAlign = 'center'; for (var f = 0; f < Math.round(6 * fk); f++) x.fillText(['🍎', '🥕', '🥚'][f % 3], X - 90 + f * 36, 232); }
          if (b[1] && s.worms) { x.strokeStyle = '#F472B6'; x.lineWidth = 7; x.lineCap = 'round'; for (var w = 0; w < 3; w++) { x.beginPath(); var wx = X - 80 + w * 70, wy = 300 + (w % 2) * 40; x.moveTo(wx, wy); x.quadraticCurveTo(wx + 20, wy - 20 + Math.sin(s.T / 300 + w) * 8, wx + 45, wy); x.stroke(); } }
          T(x, b[1] ? '(أ) مع ديدان' : '(ب) ضابط بلا ديدان', X, 160, 22, '#14532D'); });
        if (s.spray > 0) { s.spray--; x.fillStyle = 'rgba(59,130,246,.6)'; for (var q = 0; q < 30; q++) { x.beginPath(); x.arc(200 + Math.random() * 600, 120 + Math.random() * 60, 3, 0, 6.3); x.fill(); } }
        T(x, '📅 اليوم ' + n(D), 120, 60, 26, '#0F172A');
      }
    });
  };
  // ===== الفصل الحادي عشر · التجربة الاستهلالية: نموذج عمود فقري =====
  S.lab_spine = function (c, api) {
    return lab(c, api, {
      init: function () { return { wire: 0, rings: 0, gel: 0, ends: 0, bend: 0, max: 0, rows: [] }; },
      steps: [
        { say: 'أدخل الحلقات البلاستيكية في السلك المرن، وضع المادة الجيلاتينية بين كل حلقتين.', btns: [['🧵 جهّز السلك', function (s) { s.wire = 1; }], ['⭕ أضف الحلقات', function (s) { if (s.wire && s.rings < 12) s.rings += 3; }], ['🟡 أضف المادة الجيلاتينية', function (s) { if (s.rings >= 12) s.gel = 1; }]], ok: function (s) { return s.gel; } },
        { say: 'اثنِ طرفي السلك لمنع انزلاق الحلقات.', btns: [['🔧 اثنِ الطرفين', function (s) { s.ends = 1; }]], ok: function (s) { return s.ends; } },
        { say: 'اثنِ النموذج ببطء بالمنزلق، ولاحظ إلى أي مدى ينثني.', ui: '<label>الثني <input type="range" class="sb" min="0" max="100" value="0"></label>', bind: function (s, b) { var r = b.querySelector('.sb'); r.oninput = function () { s.bend = Math.min(+r.value, 70) / 70; if (+r.value > s.max) { s.max = +r.value; } if (+r.value >= 100 && !s.rows.length) s.rows = [['قليل', 'ينثني بسهولة'], ['متوسط', 'ينثني بسهولة'], ['كبير', 'تتلامس الحلقات ويتوقف الانثناء']]; }; }, ok: function (s) { return s.max >= 100; } }
      ],
      table: function (s) { return table(['مقدار الثني', 'الملاحظة'], s.rows); },
      end: function () { return 'ينثني النموذج <b>بسهولة إلى حد معين</b>، ثم تتلامس الحلقات فيتوقف. فالفقرات (الحلقات) والأقراص المرنة بينها (المادة الجيلاتينية) تسمح بالحركة، وتحيط الفقرات بالحبل العصبي (السلك) وتحميه، وتمنع الانثناء الزائد.'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#F5F3FF', '#FFFFFF'); table0(x);
        var N = s.rings, R = 520, cx = 500, base = 380;
        if (s.wire) { x.strokeStyle = '#64748B'; x.lineWidth = 4; x.beginPath(); for (var i = 0; i <= 12; i++) { var a = -Math.PI / 2 + s.bend * (i / 12) * 1.1; var X = cx + (s.bend ? (Math.cos(a) * R - Math.cos(-Math.PI / 2) * R) : 0), Y = base - (s.bend ? (Math.sin(-a) * R - R + R) : i * 25); if (!s.bend) X = cx; if (s.bend) { X = cx + R * (1 - Math.cos(s.bend * i / 12 * 1.1)); Y = base - R * Math.sin(s.bend * i / 12 * 1.1); } i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
        for (var j = 0; j < N; j++) { var th = s.bend * j / 12 * 1.1, X2 = cx + R * (1 - Math.cos(th)), Y2 = base - R * Math.sin(th); if (!s.bend) { X2 = cx; Y2 = base - j * 25; }
          x.save(); x.translate(X2, Y2); x.rotate(-th); x.fillStyle = '#F97316'; x.fillRect(-30, -9, 60, 18); if (s.gel) { x.fillStyle = '#FDE047'; x.fillRect(-24, 9, 48, 7); } x.restore(); }
        if (s.ends) { x.fillStyle = '#334155'; x.beginPath(); x.arc(cx, base + 14, 8, 0, 6.3); x.fill(); }
        T(x, 'الحلقات = الفقرات · الجيلاتين = الأقراص · السلك = الحبل العصبي', 500, 40, 20, '#4C1D95');
      }
    });
  };

  // ===== الفصل الحادي عشر · الدرس الثاني: نمذجة عمل الريش =====
  S.lab_feather = function (c, api) {
    return lab(c, api, {
      init: function () { return { cotton: 0, bag: 0, dip: 0, sec: 0, rows: [] }; },
      steps: [
        { say: 'لف القطن حول مستودع المقياس (أ)، وضع المقياسين (أ) و(ب) في كيسين بلاستيكيين، وسجّل الحرارة.', btns: [['☁ لف القطن حول (أ)', function (s) { s.cotton = 1; }], ['🛍 ضعهما في الكيسين وسجّل', function (s) { if (s.cotton) { s.bag = 1; s.rows = [[0, '25', '25']]; } }]], ok: function (s) { return s.bag; } },
        { say: 'اغمر طرفي المقياسين في ماء بارد، وسجّل الحرارة كل 30 ثانية لمدة دقيقتين.', btns: [['🧊 اغمر في الماء البارد', function (s) { s.dip = 1; }], ['⏱ مرّت 30 ثانية: سجّل', function (s) { if (s.dip && s.sec < 120) { s.sec += 30; var k = s.sec / 30; s.rows.push([s.sec, (25 - k * 1.5).toFixed(1), (25 - k * 4).toFixed(1)]); } }]], ok: function (s) { return s.sec >= 120; } }
      ],
      table: function (s) { return table(['الزمن (ث)', '(أ) ملفوف بالقطن °س', '(ب) دون قطن °س'], s.rows); },
      end: function () { return 'انخفضت حرارة المقياس (ب) دون قطن <b>أكثر</b> من المقياس (أ)؛ لأن القطن حبس الهواء وعزل المستودع. فالقطن يمثّل <b>الزغب</b> الذي يحتفظ بالهواء الدافئ قرب جلد الطائر. <i>(القراءات توضيحية للمحاكاة.)</i>'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#EFF6FF', '#FFFFFF'); table0(x);
        if (s.dip) { x.fillStyle = 'rgba(96,165,250,.45)'; x.fillRect(220, 260, 560, 135); x.strokeStyle = '#64748B'; x.lineWidth = 4; x.strokeRect(220, 200, 560, 195); T(x, '🧊 ماء بارد', 500, 385, 20, '#1E3A8A'); }
        var last = s.rows[s.rows.length - 1] || [0, 25, 25];
        [[380, 1, +last[1]], [620, 0, +last[2]]].forEach(function (m) { var X = m[0], y0 = s.dip ? 120 : 60;
          x.fillStyle = '#fff'; x.strokeStyle = '#334155'; x.lineWidth = 2; x.fillRect(X - 10, y0, 20, 230); x.strokeRect(X - 10, y0, 20, 230);
          x.fillStyle = '#DC2626'; x.beginPath(); x.arc(X, y0 + 240, 16, 0, 6.3); x.fill(); var h = (m[2] - 5) / 25 * 200; x.fillRect(X - 5, y0 + 228 - h, 10, h);
          if (m[1] && s.cotton) { x.fillStyle = 'rgba(255,255,255,.95)'; for (var q = 0; q < 14; q++) { x.beginPath(); x.arc(X - 18 + (q % 4) * 12, y0 + 225 + Math.floor(q / 4) * 10, 12, 0, 6.3); x.fill(); } }
          if (s.bag) { x.strokeStyle = 'rgba(100,116,139,.6)'; x.strokeRect(X - 40, y0 - 10, 80, 290); }
          T(x, (m[1] ? '(أ) ' : '(ب) ') + n(m[2].toFixed ? m[2].toFixed(1) : m[2]) + ' °س', X, y0 - 20, 22, '#0F172A'); });
        T(x, '⏱ ' + n(s.sec) + ' ث', 120, 60, 26, '#0F172A');
      }
    });
  };

  // ===== الفصل الحادي عشر · استقصاء: مأوى للحيوانات المهددة بالانقراض =====
  S.lab_shelter = function (c, api) {
    var AN = { oryx: ['🦌 المها العربي', 'صحراوي يرعى الأعشاب، مهدد بالصيد الجائر وفقدان الموطن', ['sand', 'grass', 'water', 'shade', 'fence', 'big']], turtle: ['🐢 السلحفاة البحرية', 'بحرية تعشش على الشواطئ، مهددة بالتلوث والصيد وفقد مواطن التعشيش', ['sea', 'beach', 'clean', 'fence']], ibex: ['🐐 الوعل النوبي', 'يعيش في المناطق الصخرية الجبلية ويرعى النباتات', ['rock', 'grass', 'water', 'fence', 'big']] };
    var EL = { sand: '🏜 رمال وكثبان', grass: '🌿 نباتات رعوية', water: '💧 مصدر ماء', shade: '🌳 ظل وأشجار', fence: '🚧 سور يمنع الصيد', big: '📐 مساحة واسعة', sea: '🌊 حوض ماء مالح', beach: '🏖 شاطئ رملي للتعشيش', clean: '♻ مياه نظيفة بلا بلاستيك', rock: '🪨 صخور ومنحدرات', cage: '🔒 قفص صغير' };
    return lab(c, api, {
      init: function () { return { a: null, put: {}, tested: 0, msg: '' }; },
      steps: [
        { say: 'اختر حيوانًا مهددًا بالانقراض لتبحث عن موطنه وحاجاته.', btns: Object.keys(AN).map(function (k) { return [AN[k][0], function (s) { s.a = k; s.put = {}; s.tested = 0; }]; }), ok: function (s) { return !!s.a; } },
        { say: 'صمّم نموذج المحمية: أضف العناصر التي تلبي حاجات الحيوان، ثم اختبر النموذج.', bind: function (s, b) { Object.keys(EL).forEach(function (k) { var e = document.createElement('button'); e.className = 'btn sm gh'; e.innerHTML = EL[k]; e.onclick = function () { s.put[k] = !s.put[k]; e.className = 'btn sm ' + (s.put[k] ? '' : 'gh'); s.tested = 0; }; b.appendChild(e); }); var t = document.createElement('button'); t.className = 'btn sm y'; t.innerHTML = '🔎 اختبر النموذج'; t.onclick = function () { s.tested = 1; var need = AN[s.a][2], miss = need.filter(function (k) { return !s.put[k]; }), bad = Object.keys(s.put).filter(function (k) { return s.put[k] && need.indexOf(k) < 0; }); s.ok = !miss.length && !bad.length; s.msg = s.ok ? '✅ المحمية تلبي حاجات الحيوان!' : (miss.length ? 'ينقصها: ' + miss.map(function (k) { return EL[k]; }).join('، ') + '. ' : '') + (bad.length ? 'لا يناسبه: ' + bad.map(function (k) { return EL[k]; }).join('، ') + '.' : ''); }; b.appendChild(t); }, ok: function (s) { return s.tested && s.ok; } }
      ],
      table: function (s) { if (!s.a) return ''; return table(['الحاجة', 'العنصر في النموذج'], AN[s.a][2].map(function (k) { return [k === 'fence' ? 'الحماية' : k === 'big' ? 'المساحة' : k === 'water' || k === 'sea' || k === 'clean' ? 'الماء' : k === 'grass' ? 'الغذاء' : 'الموطن', s.put[k] ? EL[k] : '—']; })); },
      end: function (s) { return 'صمّمت موطنًا لـ<b>' + AN[s.a][0] + '</b> (' + AN[s.a][1] + '). المحميات الحديثة تحاكي الموطن الطبيعي بدل الأقفاص الصغيرة، فتمكّن الحيوان من التكاثر والعناية بصغاره. ومن مشكلات التصميم: المساحة والماء والغذاء، وفصل المفترس عن الفريسة، ومنع الصيد.'; },
      draw: function (x, s) {
        bg(x, 1000, 460, '#FEF9C3', '#ECFCCB');
        x.strokeStyle = '#78350F'; x.lineWidth = 4; x.setLineDash(s.put.fence ? [] : [10, 10]); x.strokeRect(150, 60, 700, 330); x.setLineDash([]);
        var pos = { sand: [230, 330], grass: [400, 140], water: [700, 300], shade: [260, 140], fence: [820, 80], big: [500, 360], sea: [640, 200], beach: [380, 300], clean: [740, 140], rock: [560, 140], cage: [500, 240] };
        Object.keys(s.put).forEach(function (k) { if (s.put[k]) { x.font = '44px serif'; x.textAlign = 'center'; x.fillText(EL[k].split(' ')[0], pos[k][0], pos[k][1]); } });
        if (s.a) { x.font = '70px serif'; x.fillText(AN[s.a][0].split(' ')[0], 500, 250); T(x, AN[s.a][0].slice(3), 500, 40, 24, '#14532D'); }
        if (s.msg) T(x, s.msg.slice(0, 70), 500, 430, 18, s.ok ? '#15803D' : '#B91C1C');
      }
    });
  };
})();

/* استراتيجيات أسماء الطلاب: الشعب والأسماء، عجلة الأسماء، سحب القرعة، الكرسي الساخن، المجموعات العشوائية، لوحة الشرف، و«من يجيب؟» */

/* ===== كشف الطلاب الموحّد لكل المنصة (الدروس والأنشطة والمسابقات وأوراق العمل) — durus-classes ===== */
window.DROS = window.DROS || (function () {
  var AR = '٠١٢٣٤٥٦٧٨٩', KEY = 'durus-classes', API = 'https://script.google.com/macros/s/AKfycbxp-t4JgGO5WiK6hoacjTyBqFnG-9bSWClplOpVV4VDuTV7T4tY0swB1Ll36kr_djJ7nQ/exec';
  var LISTS = [['1/1', '2/1', '3/1', '4/1'], ['1/2'], ['1/3', '2/3', '3/3', '4/3']];
  function kz(k) { return String(k == null ? '' : k).replace(/\s/g, '').replace(/\d/g, function (d) { return AR[d]; }); }
  function nz(s) { return String(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+بن\s+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function ld() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.classes) return { cur: s.cur || '', classes: s.classes || {}, stars: s.stars || {}, moves: s.moves || {} }; } catch (e) {} return { cur: '', classes: {}, stars: {}, moves: {} }; }
  function sv(D) { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function flag(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function findKey(D, k) { var ks = Object.keys(D.classes); for (var i = 0; i < ks.length; i++) if (kz(ks[i]) === kz(k)) return ks[i]; return null; }
  function move(D, nm, from, to) {
    var a = D.classes[from] || [], i = a.indexOf(nm); if (i < 0 || from === to) return false;
    a.splice(i, 1); D.classes[to] = D.classes[to] || []; if (D.classes[to].indexOf(nm) < 0) D.classes[to].push(nm);
    var s1 = D.stars[from + '|' + nm]; if (s1) { D.stars[to + '|' + nm] = (D.stars[to + '|' + nm] || 0) + s1; delete D.stars[from + '|' + nm]; }
    return true;
  }
  // تطبيق عمليات النقل المحفوظة (حتى لا يرجع الطالب لشعبته القديمة عند تحميل الكشوف من جديد)
  function applyMoves(D) {
    var ch = false, rule = !flag('durus-rule-off');
    Object.keys(D.classes).forEach(function (from) {
      (D.classes[from] || []).slice().forEach(function (nm) {
        var to = D.moves[nz(nm)];
        // طلب المعلم: محمد سامي الدليم من ١/١ إلى ٣/١
        if (!to && rule && kz(from) === '١/١') { var z = nz(nm); if (z.indexOf('محمد سامي') === 0 && z.indexOf('الدليم') > 0) to = '٣/١'; }
        if (to) { to = findKey(D, to) || kz(to); if (to !== from && move(D, nm, from, to)) ch = true; }
      });
    });
    return ch;
  }
  // دمج الأسماء التي حُمّلت سابقًا داخل الدروس (مرة واحدة)
  function bootstrap(D) {
    if (flag('durus-roster-merged')) return false; var ch = false;
    LISTS.forEach(function (L) {
      var C = null; try { C = JSON.parse(localStorage.getItem('strat-roster-' + L.join('_') + '-classes') || 'null'); } catch (e) {}
      (C || []).forEach(function (x) { if (x && x.s && x.s.length) { var k = kz(x.n); if (!findKey(D, k)) { D.classes[k] = x.s.slice(); ch = true; } } });
    });
    if (applyMoves(D)) ch = true;
    flag('durus-roster-merged', '1'); return ch;
  }
  function load() { var D = ld(); if (bootstrap(D)) sv(D); if (D.cur && !D.classes[D.cur]) D.cur = Object.keys(D.classes)[0] || ''; if (!D.cur) D.cur = Object.keys(D.classes)[0] || ''; return D; }
  function jsonp(params, cb) {
    var name = 'drosCb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8), sc = document.createElement('script'), fin = false;
    var q = Object.keys(params).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&') + '&callback=' + name + '&_=' + Date.now();
    function end(r) { if (fin) return; fin = true; clearTimeout(t); try { sc.remove(); } catch (e) {} try { delete window[name]; } catch (e) {} cb(r); }
    var t = setTimeout(function () { end(null); }, 30000); window[name] = function (d) { end(d); }; sc.onerror = function () { end(null); }; sc.src = API + '?' + q; document.head.appendChild(sc);
  }
  // تحميل كشوف الفصول من منصة رحلة العلوم لكل الصفوف
  function importAll(cb) {
    var all = [].concat.apply([], LISTS), G = {}, done = 0, okc = 0;
    all.forEach(function (k) {
      jsonp({ action: 'getStudents', className: k }, function (r) {
        if (r && r.ok) okc++;
        var ok = r && r.ok && Array.isArray(r.students) && (r.className == null || String(r.className) === String(k));
        var arr = ok ? r.students.filter(Boolean) : [], cf = function (x) { return x.className != null ? x.className : x['class']; };
        var mine = arr.filter(function (x) { return cf(x) != null && String(cf(x)) === String(k); });
        var ss = (mine.length ? mine : arr).map(function (x) { return String(x.name || '').trim(); }).filter(Boolean);
        if (ss.length) G[k] = ss;
        if (++done === all.length) {
          var got = all.filter(function (k) { return G[k]; });
          if (got.length) {
            var D = ld();
            got.forEach(function (k) { var ex = findKey(D, k); if (ex && ex !== kz(k)) delete D.classes[ex]; D.classes[kz(k)] = G[k].slice(); });
            applyMoves(D); if (!D.cur || !D.classes[D.cur]) D.cur = kz(got[0]); sv(D); flag('durus-roster-merged', '1'); flag('durus-roster-at', String(Date.now()));
          }
          cb(got.map(function (k) { return kz(k) + ' (' + kz(G[k].length) + ')'; }), okc > 0);
        }
      });
    });
  }
  return { kz: kz, nz: nz, load: load, save: sv, move: move, findKey: findKey, applyMoves: applyMoves, importAll: importAll, flag: flag, LISTS: LISTS };
})();

window.STU = (function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var KEY = 'durus-classes';
  var D = DROS.load();
  function save() { DROS.save(D); }
  function sync() { D = DROS.load(); }
  var kz = DROS.kz;
  function findKey(list) { for (var i = 0; i < list.length; i++) { var k = DROS.findKey(D, list[i]); if (k) return k; } return null; }
  function moveStudent(nm, from, to) { var ok = DROS.move(D, nm, from, to); if (ok) D.moves[DROS.nz(nm)] = to; return ok; }
  function migrate() { if (DROS.applyMoves(D)) save(); }
  migrate();
  function names() { sync(); return (D.classes[D.cur] || []).slice(); }
  var pool = [], groups = null, onGroups = null;
  function nextName() { var all = names(); if (!all.length) return null; pool = pool.filter(function (x) { return all.indexOf(x) >= 0; }); if (!pool.length) pool = shuffle(all); return pool.pop(); }
  function star(nm, d) { sync(); var k = D.cur + '|' + nm; D.stars[k] = Math.max(0, (D.stars[k] || 0) + d); save(); }
  function stars(nm) { return D.stars[D.cur + '|' + nm] || 0; }
  function arm(btn, label, fn) { btn.onclick = function () { if (btn.dataset.arm) { fn(); return; } var o = btn.textContent; btn.dataset.arm = '1'; btn.textContent = label; btn.style.background = '#DC2626'; btn.style.color = '#fff'; setTimeout(function () { if (btn.isConnected && btn.dataset.arm) { delete btn.dataset.arm; btn.textContent = o; btn.style.background = ''; btn.style.color = ''; } }, 4000); }; }
  var msg = '', autoTried = false;
  var COLS = ['#DC2626', '#2563EB', '#16A34A', '#CA8A04', '#7C3AED', '#0891B2'];

  // ---------- النافذة ----------
  var TABS = [['cls', '📋 الشعب والأسماء'], ['wheel', '🎡 عجلة الأسماء'], ['draw', '🎟 سحب القرعة'], ['hot', '🔥 الكرسي الساخن'], ['web', '🕸 شبكة العنكبوت'], ['heads', '🔢 الرؤوس المرقمة'], ['duel', '⚔ تحدّي الثنائي'], ['grp', '👥 المجموعات'], ['hon', '⭐ لوحة الشرف']];
  function open(tab) {
    sync(); migrate();
    var bg = el('div', 'stu-bg'), box = el('div', 'stu-box'); bg.appendChild(box);
    box.innerHTML = '<div class="stu-head"><b>👥 الطلاب · الشعبة <span class="stu-cur">' + (D.cur ? esc(D.cur) : '—') + '</span></b><button class="stu-x" aria-label="إغلاق">✕</button></div><div class="stu-tabs">' + TABS.map(function (t) { return '<button data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="stu-body"></div>';
    var stop = null;
    function close() { if (stop) stop(); bg.remove(); document.removeEventListener('keydown', esc2); }
    function esc2(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc2);
    box.querySelector('.stu-x').onclick = close; bg.onclick = function (e) { if (e.target === bg) close(); };
    function show(t) {
      if (stop) { stop(); stop = null; }
      box.querySelectorAll('.stu-tabs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === t); });
      var body = box.querySelector('.stu-body'); body.innerHTML = '';
      box.querySelector('.stu-cur').textContent = D.cur || '—';
      if (t !== 'cls' && !names().length) { body.innerHTML = '<p class="stu-empty">اكتب أسماء طلاب الشعبة أولًا من تبويب «📋 الشعب والأسماء».</p>'; return; }
      stop = R[t](body, show) || null;
    }
    box.querySelectorAll('.stu-tabs button').forEach(function (b) { b.onclick = function () { show(b.dataset.t); }; });
    document.body.appendChild(bg);
    show(tab || (names().length ? 'wheel' : 'cls'));
  }

  var R = {
    cls: function (body, show) {
      var ks = Object.keys(D.classes);
      body.innerHTML = '<div class="stu-row"><label>الشعبة: <select class="stu-sel">' + ks.map(function (k) { return '<option' + (k === D.cur ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '<option value="__new">➕ شعبة جديدة…</option></select></label><input class="stu-new" placeholder="مثال: ٤/١" hidden><button class="b stu-del">🗑 حذف الشعبة</button><button class="b c stu-imp">⬇ تحميل كشوف الفصول من المنصة</button></div><p class="stu-impm stu-note" style="margin:0"></p>' +
        '<label class="stu-lab">أسماء الطلاب (اسم في كل سطر):</label><textarea class="stu-ta" rows="9" placeholder="أحمد محمد&#10;خالد علي&#10;…"></textarea><div class="stu-row"><button class="b c stu-save">💾 حفظ الأسماء</button><span class="stu-cnt"></span></div>' +
        '<div class="stu-row stu-mv"' + (names().length ? '' : ' hidden') + ' style="background:#F1F5F9;border-radius:12px;padding:8px 10px"><label>🔀 نقل طالب: <select class="stu-mn">' + names().map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label><label>إلى الشعبة: <select class="stu-mt">' + ks.filter(function (k) { return k !== D.cur; }).map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '<option value="__new">➕ شعبة جديدة…</option></select></label><input class="stu-mtn" placeholder="مثال: ٣/١" hidden><button class="b c stu-mvb">نقل</button></div>' +
        '<p class="stu-note">تُحفظ الأسماء في هذا الجهاز فقط، وتظهر في جميع الدروس والأنشطة والمسابقات. لحذف طالب: احذف سطره ثم «حفظ الأسماء».</p>' +
        '<div class="stu-row" style="border-top:2px dashed var(--line);padding-top:10px"><button class="b stu-year">🗓 سنة دراسية جديدة: حذف جميع الشعب والأسماء</button></div>';
      var sel = body.querySelector('.stu-sel'), nw = body.querySelector('.stu-new'), ta = body.querySelector('.stu-ta');
      function load() { ta.value = (D.classes[D.cur] || []).join('\n'); body.querySelector('.stu-cnt').textContent = (D.cur ? n((D.classes[D.cur] || []).length) + ' طالبًا' : '') + (msg ? '  ' + msg : ''); msg = ''; }
      var imb = body.querySelector('.stu-imp'), imm = body.querySelector('.stu-impm');
      function doImp() { imb.disabled = true; imm.textContent = 'جاري تحميل الكشوف…'; DROS.importAll(function (got, ok) { sync(); pool = []; msg = got.length ? '✓ تم تحميل: ' + got.join('، ') : (ok ? 'لا توجد أسماء مسجلة في المنصة بعد.' : 'تعذّر التحميل، تأكد من الاتصال بالإنترنت.'); if (imb.isConnected) show('cls'); }); }
      imb.onclick = doImp;
      if (!ks.length && !DROS.flag('durus-roster-at') && !autoTried) { autoTried = true; doImp(); }
      var mt = body.querySelector('.stu-mt'), mtn = body.querySelector('.stu-mtn');
      if (mt.value === '__new') mtn.hidden = false;
      mt.onchange = function () { mtn.hidden = mt.value !== '__new'; if (!mtn.hidden) mtn.focus(); };
      body.querySelector('.stu-mvb').onclick = function () {
        sync(); var nm = body.querySelector('.stu-mn').value, to = mt.value === '__new' ? kz(mtn.value) : mt.value; if (!nm) return; if (!to) { mtn.focus(); return; }
        var ex = findKey([kz(to)]); if (ex) to = ex;
        if (moveStudent(nm, D.cur, to)) { save(); pool = []; msg = '✓ نُقل «' + nm + '» إلى الشعبة ' + to; }
        show('cls');
      };
      arm(body.querySelector('.stu-year'), '⚠ اضغط مرة أخرى للتأكيد: سيُحذف كل شيء', function () { D = { cur: '', classes: {}, stars: {}, moves: {} }; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('strat-roster-') === 0 && /-classes$|-curName$|-usedN$/.test(k)) localStorage.removeItem(k); }); localStorage.removeItem('durus-roster-at'); } catch (e) {} DROS.flag('durus-roster-merged', '1'); DROS.flag('durus-rule-off', '1'); pool = []; groups = null; save(); msg = '✓ بدأت سنة جديدة، أضف الشعب الجديدة'; show('cls'); });
      if (!ks.length) { sel.value = '__new'; nw.hidden = false; }
      sel.onchange = function () { if (sel.value === '__new') { nw.hidden = false; nw.focus(); ta.value = ''; } else { nw.hidden = true; sync(); D.cur = sel.value; pool = []; save(); load(); show('cls'); } };
      body.querySelector('.stu-save').onclick = function () {
        sync(); var k = sel.value === '__new' ? nw.value.trim() : D.cur; if (!k) { nw.focus(); return; }
        k = k.replace(/\d/g, function (d) { return AR[d]; });
        D.classes[k] = ta.value.split(/\n|،|,/).map(function (x) { return x.trim(); }).filter(Boolean); D.cur = k; pool = []; save(); show('cls');
      };
      arm(body.querySelector('.stu-del'), '⚠ اضغط مرة أخرى لحذف الشعبة', function () { sync(); if (!D.cur || !D.classes[D.cur]) return; var c = D.cur; delete D.classes[c]; Object.keys(D.stars).forEach(function (k) { if (k.indexOf(c + '|') === 0) delete D.stars[k]; }); D.cur = Object.keys(D.classes)[0] || ''; pool = []; save(); show('cls'); });
      load();
    },
    wheel: function (body) {
      var ns = names(), F = 1, gone = ''; if (window.durusEligible) ns = window.durusEligible(D.cur, ns);   // من أكمل ١٠ درجات لا يظهر في العجلة
      body.innerHTML = '<div class="stu-wheel"><div class="stu-wc"><canvas width="560" height="560"></canvas><i class="stu-ptr">▼</i></div><div class="stu-side"><button class="b c big stu-spin">🎡 أدِر العجلة</button><label class="stu-chk"><input type="checkbox" checked> استبعد من اختير</label><div class="stu-win"></div></div></div>';
      var cv = body.querySelector('canvas'), x = cv.getContext('2d'), ang = 0, v = 0, on = true, left = ns.slice(), chk = body.querySelector('input');
      function draw() {
        var N = left.length || 1, R = 270; x.clearRect(0, 0, 560, 560);
        left.forEach(function (nm, i) { var a0 = ang + i * 2 * Math.PI / N, a1 = a0 + 2 * Math.PI / N; x.beginPath(); x.moveTo(280, 280); x.arc(280, 280, R, a0, a1); x.fillStyle = COLS[i % 6]; x.fill(); var mid = (a0 + a1) / 2, mm = ((mid % 6.2832) + 6.2832) % 6.2832, flip = mm > Math.PI / 2 && mm < 3 * Math.PI / 2; x.save(); x.translate(280, 280); x.rotate(flip ? mid + Math.PI : mid); x.fillStyle = '#fff'; x.font = '700 ' + Math.max(14, Math.min(26, 300 / N + 8)) + 'px Cairo, Tahoma'; x.direction = 'rtl'; x.textAlign = flip ? 'left' : 'right'; x.fillText(nm.length > 16 ? nm.slice(0, 16) + '…' : nm, flip ? -(R - 14) : R - 14, 8); x.restore(); });
        x.beginPath(); x.arc(280, 280, 34, 0, 6.3); x.fillStyle = '#fff'; x.fill();
      }
      (function loop() { if (!on) return; if (v > 0.0005) { ang += v * F; v *= 0.985; if (v <= 0.0005) { v = 0; pick(); } } draw(); requestAnimationFrame(loop); })();
      function pick() { var N = left.length, a = ((-Math.PI / 2 - ang) % (2 * Math.PI) + 4 * Math.PI) % (2 * Math.PI), i = Math.floor(a / (2 * Math.PI / N)) % N, nm = left[i]; body.querySelector('.stu-win').innerHTML = win(nm); bindWin(body, nm); gone = chk.checked ? nm : ''; }   // يبقى الاسم تحت المؤشر، ويُحذف عند الدورة التالية
      body.querySelector('.stu-spin').onclick = function () { if (v) return; if (gone) { left = left.filter(function (z) { return z !== gone; }); gone = ''; if (!left.length) left = ns.slice(); } v = 0.25 + Math.random() * 0.2; body.querySelector('.stu-win').innerHTML = ''; aim(); };
      /* تتوقف العجلة عند الأقل مشاركة: نحسب مسار الدوران كله ثم نعدّل سرعته قليلًا ليقف المؤشر داخل خانة الاسم */
      function aim() {
        F = 1; var f = window.durusFocus && left.length ? window.durusFocus(D.cur, left) : null; if (!f) return;
        var T = 2 * Math.PI, N = left.length, tot = 0, q = v; while (q > 0.0005) { tot += q; q *= 0.985; }
        var need = -Math.PI / 2 - (left.indexOf(f.pick) + 0.2 + Math.random() * 0.6) * T / N - ang, d = (((need - tot) % T) + T) % T; F = (tot + d) / tot;
      }
      return function () { on = false; };
    },
    draw: function (body) {
      var ns = shuffle(names());
      body.innerHTML = '<p class="stu-lead">اختر بطاقة مقلوبة لتسحب اسمًا… لا يتكرر الاسم حتى تنتهي البطاقات.</p><div class="stu-cards">' + ns.map(function (_, i) { return '<button class="stu-card" data-i="' + i + '">' + n(i + 1) + '</button>'; }).join('') + '</div><div class="stu-win"></div>';
      body.querySelectorAll('.stu-card').forEach(function (b) { b.onclick = function () { if (b.classList.contains('on')) return; var nm = ns[+b.dataset.i]; b.classList.add('on'); b.textContent = nm; body.querySelector('.stu-win').innerHTML = win(nm); bindWin(body, nm); }; });
    },
    hot: function (body) {
      body.innerHTML = '<div class="stu-hot"><div class="stu-chair">🪑</div><div class="stu-hn">—</div><div class="stu-tm">٣٠</div><div class="stu-row" style="justify-content:center"><button class="b c big stu-go">🔥 اختر طالبًا للكرسي الساخن</button></div><div class="stu-row stu-res" hidden style="justify-content:center"><button class="b g stu-ok">✓ أجاب إجابة صحيحة (+⭐)</button><button class="b stu-no">✗ لم يُجب</button></div></div>';
      var tm = null;
      body.querySelector('.stu-go').onclick = function () {
        var nm = nextName(); clearInterval(tm); var left = 30, h = body.querySelector('.stu-hn'), t = body.querySelector('.stu-tm'); body.querySelector('.stu-res').hidden = false;
        var k = 0, sp = setInterval(function () { var all = names(); h.textContent = all[Math.floor(Math.random() * all.length)]; if (++k > 14) { clearInterval(sp); h.textContent = nm; h.classList.add('pop'); t.textContent = n(left); tm = setInterval(function () { left--; t.textContent = n(Math.max(0, left)); t.classList.toggle('low', left <= 10); if (left <= 0) clearInterval(tm); }, 1000); } }, 70);
        h.classList.remove('pop'); body.querySelector('.stu-ok').onclick = function () { star(nm, 1); clearInterval(tm); h.textContent = '⭐ ' + nm; };
        body.querySelector('.stu-no').onclick = function () { clearInterval(tm); };
      };
      return function () { clearInterval(tm); };
    },
    web: function (body) {
      // شبكة العنكبوت: كل طالب يجيب ثم «يرمي الخيط» إلى زميل؛ تُرسم الشبكة بين الأسماء
      var all = names().slice(0, 40), chain = [];
      body.innerHTML = '<div class="stu-web"><canvas width="640" height="460"></canvas><div class="stu-side"><div class="stu-hn">—</div><button class="b c big stu-go">🕸 ابدأ الشبكة</button><button class="b g stu-pass" disabled>✓ أجاب… مرّر الخيط</button><button class="b stu-skip" disabled>↷ تخطَّ</button><button class="b stu-rst">⟲ شبكة جديدة</button><p class="stu-note">يجيب الطالب ثم يُمرَّر الخيط إلى زميل لم يُسأل بعد؛ وتكبر الشبكة مع كل إجابة.</p></div></div>';
      var cv = body.querySelector('canvas'), g = cv.getContext('2d'), h = body.querySelector('.stu-hn');
      var P = all.map(function (nm, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / all.length; return { nm: nm, x: 320 + 270 * Math.cos(a), y: 230 + 190 * Math.sin(a) }; });
      function draw() {
        g.clearRect(0, 0, 640, 460); g.strokeStyle = '#94A3B8'; g.lineWidth = 1;
        for (var r = 1; r <= 3; r++) { g.beginPath(); g.ellipse(320, 230, 90 * r, 63 * r, 0, 0, 7); g.stroke(); }
        g.strokeStyle = '#B45309'; g.lineWidth = 3;
        for (var i = 1; i < chain.length; i++) { var a = P[chain[i - 1]], b = P[chain[i]]; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        P.forEach(function (p, i) { var k = chain.indexOf(i), last = i === chain[chain.length - 1]; g.font = '600 ' + (all.length > 24 ? 13 : 16) + 'px Cairo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          var w = g.measureText(p.nm).width + 14; g.fillStyle = last ? '#DC2626' : k >= 0 ? '#FEF3C7' : '#F1F5F9'; g.fillRect(p.x - w / 2, p.y - 13, w, 26); g.fillStyle = last ? '#fff' : '#0F172A'; g.fillText(p.nm, p.x, p.y + 1); });
      }
      function pick() { var free = P.map(function (_, i) { return i; }).filter(function (i) { return chain.indexOf(i) < 0; }); if (!free.length) { h.textContent = '🎉 اكتملت الشبكة!'; body.querySelector('.stu-pass').disabled = body.querySelector('.stu-skip').disabled = true; return; } var i = free[Math.floor(Math.random() * free.length)]; chain.push(i); h.textContent = P[i].nm; h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); draw(); }
      body.querySelector('.stu-go').onclick = function () { chain = []; pick(); body.querySelector('.stu-pass').disabled = body.querySelector('.stu-skip').disabled = false; };
      body.querySelector('.stu-pass').onclick = function () { if (chain.length) star(P[chain[chain.length - 1]].nm, 1); pick(); };
      body.querySelector('.stu-skip').onclick = function () { pick(); };
      body.querySelector('.stu-rst').onclick = function () { chain = []; h.textContent = '—'; draw(); };
      draw();
    },
    heads: function (body) {
      // الرؤوس المرقمة: لكل طالب رقم داخل مجموعته؛ يُسحب رقم فيقف صاحبه من كل مجموعة
      if (!groups) { var s0 = shuffle(names()), k0 = Math.min(4, s0.length); groups = []; for (var i = 0; i < k0; i++) groups.push([]); s0.forEach(function (nm, i) { groups[i % k0].push(nm); }); if (onGroups) onGroups(groups); }
      var mx = Math.max.apply(null, groups.map(function (m) { return m.length; }));
      body.innerHTML = '<div class="stu-row"><button class="b c big stu-go">🔢 اسحب رقمًا</button><span class="stu-num">—</span><span class="stu-note">تتشاور كل مجموعة في الإجابة، ثم يجيب صاحب الرقم المسحوب من كل مجموعة.</span></div><div class="stu-grps"></div>';
      function render(num) { body.querySelector('.stu-grps').innerHTML = groups.map(function (m, i) { return '<div class="stu-grp" style="--gc:' + COLS[i % 6] + '"><b>المجموعة ' + n(i + 1) + '</b><ol>' + m.map(function (nm, j) { return '<li' + (j + 1 === num ? ' class="on"' : '') + '>' + esc(nm) + (j + 1 === num ? ' <button class="stu-st" data-n="' + esc(nm) + '">⭐</button>' : '') + '</li>'; }).join('') + '</ol></div>'; }).join('');
        body.querySelectorAll('.stu-st').forEach(function (b) { b.onclick = function () { star(b.dataset.n, 1); b.textContent = '✓⭐'; b.disabled = true; }; }); }
      body.querySelector('.stu-go').onclick = function () { var num = 1 + Math.floor(Math.random() * mx), k = 0, t = body.querySelector('.stu-num'); var sp = setInterval(function () { t.textContent = n(1 + Math.floor(Math.random() * mx)); if (++k > 12) { clearInterval(sp); t.textContent = n(num); render(num); } }, 70); };
      render(0);
    },
    duel: function (body) {
      // تحدّي الثنائي: يُسحب طالبان يتنافسان على السؤال نفسه، ويختار المعلم الفائز
      body.innerHTML = '<div class="stu-duel"><div class="stu-dn a">—</div><div class="stu-vs">⚔</div><div class="stu-dn b">—</div></div><div class="stu-row" style="justify-content:center"><button class="b c big stu-go">⚔ اسحب ثنائيًا</button></div><div class="stu-row stu-res" hidden style="justify-content:center"><button class="b g stu-wa">🏆 فاز الأول</button><button class="b g stu-wb">🏆 فاز الثاني</button><button class="b stu-tie">🤝 تعادل</button></div><p class="stu-note">يجيب الطالبان على السؤال نفسه؛ من يجيب أولًا إجابة صحيحة يفوز بنجمة.</p>';
      var A = body.querySelector('.stu-dn.a'), Bn = body.querySelector('.stu-dn.b'), pa = null, pb = null;
      body.querySelector('.stu-go').onclick = function () { pa = nextName(); pb = nextName(); if (pb === pa) pb = nextName(); body.querySelector('.stu-res').hidden = false; [A, Bn].forEach(function (e) { e.classList.remove('win'); });
        var k = 0, all = names(), sp = setInterval(function () { A.textContent = all[Math.floor(Math.random() * all.length)]; Bn.textContent = all[Math.floor(Math.random() * all.length)]; if (++k > 14) { clearInterval(sp); A.textContent = pa; Bn.textContent = pb || '—'; } }, 70); };
      body.querySelector('.stu-wa').onclick = function () { if (pa) { star(pa, 1); A.classList.add('win'); A.textContent = '⭐ ' + pa; } };
      body.querySelector('.stu-wb').onclick = function () { if (pb) { star(pb, 1); Bn.classList.add('win'); Bn.textContent = '⭐ ' + pb; } };
      body.querySelector('.stu-tie').onclick = function () { if (pa) star(pa, 1); if (pb) star(pb, 1); };
    },
    grp: function (body) {
      body.innerHTML = '<div class="stu-row"><label>عدد المجموعات: <select class="stu-g">' + [2, 3, 4, 5, 6].map(function (k) { return '<option' + (k === 4 ? ' selected' : '') + '>' + n(k) + '</option>'; }).join('') + '</select></label><button class="b c stu-mk">🔀 وزّع الطلاب عشوائيًا</button></div><div class="stu-grps"></div>';
      function render() { var g = body.querySelector('.stu-grps'); if (!groups) { g.innerHTML = ''; return; } g.innerHTML = groups.map(function (m, i) { return '<div class="stu-grp" style="--gc:' + COLS[i % 6] + '"><b>المجموعة ' + n(i + 1) + '</b><ol>' + m.map(function (nm) { return '<li>' + esc(nm) + '</li>'; }).join('') + '</ol></div>'; }).join(''); }
      body.querySelector('.stu-mk').onclick = function () { var k = AR.indexOf(body.querySelector('.stu-g').value), s = shuffle(names()); groups = []; for (var i = 0; i < k; i++) groups.push([]); s.forEach(function (nm, i) { groups[i % k].push(nm); }); render(); if (onGroups) onGroups(groups); };
      render();
    },
    hon: function (body) {
      var ns = names().sort(function (a, b) { return stars(b) - stars(a); });
      body.innerHTML = '<p class="stu-lead">اضغط ⭐ لمنح نجمة، أو − لسحبها. تُحفظ النجوم لكل شعبة.</p><div class="stu-hon">' + ns.map(function (nm) { return '<div class="stu-hr"><span>' + esc(nm) + '</span><b>' + '⭐'.repeat(Math.min(stars(nm), 10)) + (stars(nm) > 10 ? ' ' + n(stars(nm)) : '') + '</b><button data-d="1">⭐</button><button data-d="-1">−</button></div>'; }).join('') + '</div>';
      body.querySelectorAll('.stu-hr').forEach(function (r, i) { r.querySelectorAll('button').forEach(function (b) { b.onclick = function () { star(ns[i], +b.dataset.d); R.hon(body); }; }); });
    }
  };
  function win(nm) { return '<div class="stu-name">🎯 ' + esc(nm) + '</div><div class="stu-row" style="justify-content:center"><button class="b g stu-st">⭐ نجمة</button></div>'; }
  function bindWin(body, nm) { var b = body.querySelector('.stu-st'); if (b) b.onclick = function () { star(nm, 1); b.textContent = '⭐ +١'; b.disabled = true; }; }

  // «من يجيب؟» داخل بطاقة السؤال
  // صوت خفيف لدوران الأسماء والتوقف
  var AC = null;
  function beep(f, d, v) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.08, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.05); } catch (e) {} }
  if (!document.getElementById('stu-spin-css')) { var cs = document.createElement('style'); cs.id = 'stu-spin-css'; cs.textContent = '.stu-badge b.sp{display:inline-block;min-width:8em;opacity:.75;filter:blur(.4px)}.stu-badge b.go{display:inline-block;animation:stuPop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes stuPop{0%{transform:scale(.6)}60%{transform:scale(1.25)}100%{transform:scale(1)}}'; document.head.appendChild(cs); }
  // «من يجيب؟»: الأسماء تدور ثم تتوقف عند اسم واحد (مثل الدروس)
  function who(card) {
    var all = names(), F = window.durusFocus && all.length ? window.durusFocus(D.cur, all) : null, nm = F ? F.pick : nextName(); if (!nm) { open('cls'); return; }
    if (F) all = F.show;   // الأقل مشاركة أولًا، ويُستبعد من أكمل ١٠
    var old = card.querySelector('.stu-badge'); if (old) { if (old._spin) return; old.remove(); }
    var b = el('div', 'stu-badge', '<span>🎯 يجيب الآن:</span> <b class="sp">…</b> <button aria-label="نجمة" disabled>⭐</button> <button aria-label="طالب آخر" disabled>🔄</button>');
    var nmEl = b.querySelector('b'), bs = b.querySelectorAll('button'), k = 0, steps = 16;
    b._spin = true; card.insertBefore(b, card.firstChild);
    (function spin() {
      if (++k <= steps) { var x = all[Math.floor(Math.random() * all.length)]; if (all.length > 1) while (x === nmEl.textContent) x = all[Math.floor(Math.random() * all.length)]; nmEl.textContent = x; beep(520 + k * 18, 0.05); setTimeout(spin, 45 + k * k * 1.1); return; }
      nmEl.textContent = '🎓 ' + nm; nmEl.className = 'go'; b._spin = false; bs[0].disabled = bs[1].disabled = false;
      beep(660, 0.12, 0.1); setTimeout(function () { beep(990, 0.18, 0.1); }, 110);
    })();
    bs[0].onclick = function () { star(nm, 1); this.textContent = '⭐ +١'; this.disabled = true; };
    bs[1].onclick = function () { who(card); };
  }
  return { open: open, who: who, has: function () { return names().length > 0; }, groups: function () { return groups; }, onGroups: function (f) { onGroups = f; } };
})();
