/* photo.js — المقدمة الواقعية: ثلاث لقطات مصوّرة لكل درس بحركة كاميرا سينمائية ومؤثرات حية (نار، مطر، برق، فقاعات، غبار ضوئي…).
   البيانات في window.CINEP (tools/cine/photo-data.js): لكل لقطة [الصورة، المؤثرات، مركز الاهتمام س، ص، اتجاه الحركة، التكبير].
   إن تعذر تحميل صور درس يعود cine.js إلى المشهد المرسوم تلقائيًا. */
(function () {
  'use strict';
  var TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, mx = Math.max, mn = Math.min;
  function fr(x) { return x - Math.floor(x); }
  function rn(i, k) { return fr(sin(i * 127.1 + (k || 1) * 311.7) * 43758.5453); }
  function ez(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function spr(stops, n) { var c = document.createElement('canvas'); c.width = c.height = n || 64; var g = c.getContext('2d'), r = c.width / 2, q = g.createRadialGradient(r, r, 0, r, r, r); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; }
  var P = null;
  function sprites() {
    if (P) return P;
    P = { ember: spr([[0, 'rgba(255,240,190,1)'], [.18, 'rgba(255,170,60,.95)'], [.5, 'rgba(255,80,10,.35)'], [1, 'rgba(255,40,0,0)']]),
      mote: spr([[0, 'rgba(255,250,235,.9)'], [.3, 'rgba(255,240,210,.35)'], [1, 'rgba(255,240,210,0)']]),
      blue: spr([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(150,215,255,.9)'], [.55, 'rgba(40,130,255,.3)'], [1, 'rgba(20,80,255,0)']]),
      warm: spr([[0, 'rgba(255,190,90,.85)'], [.45, 'rgba(255,130,40,.3)'], [1, 'rgba(255,90,10,0)']], 256),
      white: spr([[0, 'rgba(255,255,255,.95)'], [.35, 'rgba(235,242,255,.35)'], [1, 'rgba(220,235,255,0)']], 256),
      puff: spr([[0, 'rgba(236,236,240,.42)'], [.5, 'rgba(225,225,232,.18)'], [1, 'rgba(220,220,228,0)']], 256),
      dark: spr([[0, 'rgba(60,58,60,.5)'], [.5, 'rgba(60,58,60,.2)'], [1, 'rgba(60,58,60,0)']], 256) };
    var b = document.createElement('canvas'); b.width = b.height = 64; var g = b.getContext('2d'), q = g.createRadialGradient(32, 32, 20, 32, 32, 30);
    q.addColorStop(0, 'rgba(190,230,255,.04)'); q.addColorStop(.8, 'rgba(210,240,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(22, 20, 6, 3.6, -.7, 0, TAU); g.fill(); P.bub = b; return P;
  }
  function dot(g, s, x, y, r, a) { g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); }
  /* كل مؤثر: (g, W, H, T الزمن, u تقدم اللقطة, X مركز الاهتمام على الشاشة, Y, K شدة) */
  var FX = {
    embers: function (g, W, H, T) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 70; i++) { var k = fr(rn(i) + T * (.09 + rn(i, 3) * .13)), x = rn(i, 2) * W + sin(T * (.8 + rn(i, 4)) + i) * W * .035, y = H * (1.05 - k * 1.1); dot(g, P.ember, x, y, H * (.004 + rn(i, 5) * .011), (1 - k) * (.6 + .4 * sin(T * 9 + i))); } },
    fire: function (g, W, H, T, u, X, Y) { var f = .55 + .2 * sin(T * 11) * sin(T * 7.3) + .15 * sin(T * 3.1); g.globalCompositeOperation = 'lighter'; dot(g, P.warm, X, Y, H * .75, f * .55); FX.embers(g, W, H, T); },
    glow: function (g, W, H, T, u, X, Y) { g.globalCompositeOperation = 'lighter'; dot(g, P.warm, X, Y, H * (.42 + .02 * sin(T * 5)), .6); },
    cool: function (g, W, H, T, u, X, Y) { g.globalCompositeOperation = 'lighter'; dot(g, P.white, X, Y, H * (.5 + .05 * sin(T * 1.7)), .22 + .1 * sin(T * 1.7)); },
    dust: function (g, W, H, T) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 46; i++) { var x = fr(rn(i) + T * (.006 + rn(i, 6) * .012)) * W, y = fr(rn(i, 2) - T * .008 * rn(i, 7)) * H + sin(T * .5 + i) * H * .015; dot(g, P.mote, x, y, H * (.003 + rn(i, 3) * .012), .25 + .45 * Math.abs(sin(T * .7 + i))); } },
    rays: function (g, W, H, T, u, X, Y, sx) { if (sx !== 1) { X = W * .86; Y = -H * .16; } g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 7; i++) { var a = (sx === 1 ? i * .9 : 1.45 + i * .2) + .06 * sin(T * .25 + i), L = W * 1.25, q = g.createLinearGradient(X, Y, X + cos(a) * L, Y + sin(a) * L); q.addColorStop(0, 'rgba(255,238,195,.13)'); q.addColorStop(1, 'rgba(255,238,195,0)'); g.fillStyle = q; for (var j = 1; j < 6; j++) { var w = (.02 + .022 * rn(i)) * j * .55; g.globalAlpha = .55 + .4 * sin(T * .5 + i * 1.9); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + cos(a - w) * L, Y + sin(a - w) * L); g.lineTo(X + cos(a + w) * L, Y + sin(a + w) * L); g.fill(); } } g.globalAlpha = 1; },
    rain: function (g, W, H, T) { for (var l = 0; l < 2; l++) { g.strokeStyle = 'rgba(205,225,245,' + (l ? .42 : .2) + ')'; g.lineWidth = H * (l ? .0026 : .0014); g.beginPath(); for (var i = 0; i < 130; i++) { var k = fr(rn(i, l + 1) + T * (1.5 + l * .9 + rn(i, 3) * .5)), L = H * (l ? .075 : .04), x = rn(i, 5 + l) * W * 1.25 - k * H * .16, y = k * H * 1.15 - H * .1; g.moveTo(x, y); g.lineTo(x - L * .16, y + L); } g.stroke(); } },
    bolt: function (g, W, H, T) { var c = fr(T / 2.7), a = c < .05 ? 1 - c * 14 : c > .09 && c < .15 ? .75 - (c - .09) * 11 : 0; if (a > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .6; g.fillStyle = '#b9ccff'; g.fillRect(0, 0, W, H); } },
    snow: function (g, W, H, T) { for (var i = 0; i < 90; i++) { var k = fr(rn(i) + T * (.05 + rn(i, 3) * .08)); dot(g, P.mote, fr(rn(i, 2) + .03 * sin(T + i)) * W, k * H, H * (.004 + rn(i, 4) * .01), .85); } },
    stars: function (g, W, H, T) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 90; i++) dot(g, P.blue, rn(i) * W, rn(i, 2) * H * .9, H * (.002 + rn(i, 3) * rn(i, 4) * .012), .25 + .7 * Math.abs(sin(T * (.6 + rn(i, 5)) + i))); },
    comet: function (g, W, H, T) { FX.stars(g, W, H, T); var k = fr(T / 3.4) * 1.7; if (k > 1) return; g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 26; i++) { var q = k - i * .007; dot(g, P.blue, W * (1.05 - q * 1.05), H * (.08 + q * .42), H * .016 * (1 - i / 27), (1 - i / 26) * sin(mn(1, mx(0, k)) * Math.PI)); } },
    nova: function (g, W, H, T, u, X, Y) { FX.stars(g, W, H, T); var k = ez(u * 1.5), f = .85 + .15 * sin(T * 14); dot(g, P.white, X, Y, H * (.05 + .75 * k), .9 * (1 - .45 * k)); dot(g, P.warm, X, Y, H * (.1 + 1.1 * k), .8 * f); dot(g, P.white, X, Y, H * .1 * f, 1); },
    bubbles: function (g, W, H, T) { for (var i = 0; i < 34; i++) { var k = fr(rn(i) + T * (.07 + rn(i, 3) * .1)), r = H * (.005 + rn(i, 4) * .022) * (.7 + k * .5); dot(g, P.bub, rn(i, 2) * W + sin(T * 2.2 + i * 2) * H * .014, H * (1.06 - k * 1.15), r, .85); } },
    caust: function (g, W, H, T) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 7; i++) { var x = W * (rn(i) * 1.1 - .05 + .03 * sin(T * .4 + i * 2)), w = W * (.03 + .05 * rn(i, 2)), q = g.createLinearGradient(0, 0, 0, H * .95); q.addColorStop(0, 'rgba(170,225,255,.16)'); q.addColorStop(1, 'rgba(120,200,255,0)'); g.globalAlpha = .35 + .35 * sin(T * .8 + i * 1.7); g.fillStyle = q; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.6 - W * .12, H); g.lineTo(x - W * .14, H); g.fill(); } },
    steam: function (g, W, H, T, u, X, Y) { for (var i = 0; i < 16; i++) { var k = fr(rn(i) + T * (.1 + .05 * rn(i, 2))); dot(g, P.puff, X + (rn(i, 3) - .5) * W * .12 + sin(T * .8 + i) * W * .025 * k, Y - k * H * .55, H * (.05 + k * .17), sin(k * Math.PI) * .6); } },
    smoke: function (g, W, H, T, u, X, Y) { for (var i = 0; i < 18; i++) { var k = fr(rn(i) + T * (.06 + .04 * rn(i, 2))); dot(g, P.dark, X + (rn(i, 3) - .5) * W * .16 + k * W * .16, Y - k * H * .6, H * (.08 + k * .24), sin(k * Math.PI) * .8); } },
    blast: function (g, W, H, T, u, X, Y) { for (var i = 0; i < 44; i++) { var k = fr(rn(i) + T * (.16 + .1 * rn(i, 2))), a = (rn(i, 3) - .5) * 2; dot(g, P.puff, X + a * W * .5 * k, Y + H * .05 - (1 - a * a) * H * .1 * k + rn(i, 4) * H * .05, H * (.06 + k * .2), sin(k * Math.PI)); } g.globalCompositeOperation = 'lighter'; dot(g, P.warm, X, Y - H * .04, H * (.3 + .03 * sin(T * 23)), .85); },
    shake: function () { },
    dim: function (g, W, H) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a5670'; g.fillRect(0, 0, W, H); },
    speed: function (g, W, H, T) { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (var i = 0; i < 26; i++) { var k = fr(rn(i) + T * (1 + rn(i, 2) * 1.3)), y = rn(i, 3) * H, L = W * (.06 + rn(i, 4) * .16); g.globalAlpha = .05 + rn(i, 5) * .16; g.lineWidth = H * (.0014 + rn(i, 6) * .003); g.beginPath(); g.moveTo(k * (W + L) - L, y); g.lineTo(k * (W + L), y); g.stroke(); } },
    pulse: function (g, W, H, T, u, X, Y) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 26; i++) { var k = fr(rn(i) + T * (.28 + rn(i, 2) * .2)), a = rn(i, 3) * TAU, R = H * (.08 + k * .85); dot(g, P.blue, X + cos(a) * R, Y + sin(a) * R * .75, H * (.005 + .014 * rn(i, 4)), sin(k * Math.PI)); } },
    ring: function (g, W, H, T, u, X, Y) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 4; i++) { var k = fr(T * .38 + i / 4); g.globalAlpha = (1 - k) * .55; g.strokeStyle = '#fff6da'; g.lineWidth = H * .007 * (1 - k * .6); g.beginPath(); g.ellipse(X, Y, H * (.08 + k * .75), H * (.05 + k * .42), 0, 0, TAU); g.stroke(); } },
    dry: function (g, W, H, T, u) { g.globalCompositeOperation = 'color'; g.globalAlpha = .3 + .62 * ez(u * 1.4); g.fillStyle = '#9a6a1c'; g.fillRect(0, 0, W, H); },
    noon: function (g, W, H, T, u, X, Y) { g.globalCompositeOperation = 'lighter'; dot(g, P.white, X, Y, H * (.3 + .015 * sin(T * 2)), .5); dot(g, P.warm, X, Y, H * .7, .3); FX.rays(g, W, H, T, u, X, Y, 1); },
    g0: function (g, W, H, T, u) { gauge(g, W, H, .08 + .04 * sin(T * 2)); }, g1: function (g, W, H, T, u) { gauge(g, W, H, .15 + .8 * ez(u * 1.5)); }, g2: function (g, W, H, T, u) { gauge(g, W, H, .95 - .8 * ez(u * 1.2)); }
  };
  function gauge(g, W, H, v) {
    var r = mn(W, H) * .105, x = r * 1.5, y = H * .1 + r * 1.45, a0 = Math.PI * .8, a1 = Math.PI * 2.2;
    g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = r * .3; var q = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r * 1.25); q.addColorStop(0, '#3b4557'); q.addColorStop(1, '#0a0f1a'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.25, 0, TAU); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = '#c9d2de'; g.lineWidth = r * .07; g.stroke(); g.lineCap = 'butt'; g.lineWidth = r * .16;
    [['#22c55e', 0, .4], ['#facc15', .4, .72], ['#ef4444', .72, 1]].forEach(function (s) { g.strokeStyle = s[0]; g.beginPath(); g.arc(x, y, r * .95, a0 + (a1 - a0) * s[1], a0 + (a1 - a0) * s[2]); g.stroke(); });
    var a = a0 + (a1 - a0) * v; g.strokeStyle = '#ff5a3c'; g.lineWidth = r * .08; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * r * .8, y + sin(a) * r * .8); g.stroke(); g.fillStyle = '#e8edf4'; g.beginPath(); g.arc(x, y, r * .13, 0, TAU); g.fill();
    g.font = '800 ' + r * .36 + 'px Cairo,"Readex Pro",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('السرعة', x, y + r * .68);
  }
  function shot(g, W, H, T, u, s, im) {
    var iw = im.naturalWidth, ih = im.naturalHeight, d = s[4] || 1, z0 = s[5] || 1, e = ez(u) * .35 + u * .65, z = z0 * (d > 0 ? 1.03 + .15 * e : 1.18 - .15 * e), cover = mx(W / iw, H / ih), fx = s[1] ? s[1].split(' ') : [];
    var narrow = cover * iw > W * 1.75, k = (narrow ? mx(W / iw * 1.35, cover * .55) : cover) * z, w = iw * k, h = ih * k, px = s[2] == null ? .5 : s[2], py = s[3] == null ? .5 : s[3];
    var x = mn(0, mx(W - w, W / 2 - px * w)), y = h < H ? (H - h) * .4 : mn(0, mx(H - h, H * .45 - py * h)); if (w < W) x = (W - w) / 2;
    if (w > W) x = mn(0, mx(W - w, x + (u - .5) * W * .035 * (d === 2 || d === -2 ? 2 : 1) * (d > 0 ? -1 : 1)));
    if (fx.indexOf('shake') >= 0) { var q = H * .009 * (1 - u * .5); x += sin(T * 47) * q; y += cos(T * 39) * q; }
    if (h < H) { g.save(); g.filter = 'blur(' + Math.round(H * .03) + 'px) brightness(.55)'; var c2 = H / ih * 1.15; g.drawImage(im, (W - iw * c2) / 2, -H * .07, iw * c2, H * 1.15); g.restore(); }
    if (fx.indexOf('water') >= 0) { var n = 60, sh = ih / n; for (var i = 0; i < n; i++) { var f = mx(0, (i / n - .25) / .75), o = sin(T * 2.1 + i * .55) * H * .0045 * f; g.drawImage(im, 0, i * sh, iw, sh + .6, x + o - H * .005, y + i * h / n, w + H * .01, h / n + 1.2); } }
    else g.drawImage(im, x, y, w, h);
    var X = x + px * w, Y = y + py * h; fx.forEach(function (n) { if (FX[n]) { g.save(); FX[n](g, W, H, T, u, X, Y); g.restore(); } });
  }
  window.CinePhoto = {
    FX: FX,
    /* يعيد دالة رسم، أو null إن لم توجد صور للدرس */
    make: function (id, base) {
      var S = (window.CINEP || {})[id]; if (!S) return null; sprites();
      var IM = S.map(function (s) { var i = new Image(); i.decoding = 'async'; i.src = base + 'assets/cine/' + s[0] + '.webp'; return i; }), bad = false;
      IM.forEach(function (i) { i.onerror = function () { bad = true; }; });
      var vg = null, VW = 0, VH = 0;
      function draw(g, W, H, T, t) {
        var a = mn(S.length - 1, Math.floor(t)), u = mn(1, t - a), im = IM[a]; g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H);
        if (im.complete && im.naturalWidth) { shot(g, W, H, T, u, S[a], im); }
        var pv = IM[a - 1], k = u / .13; if (a && k < 1 && pv.complete && pv.naturalWidth) { g.save(); g.globalAlpha = 1 - ez(k); shotSafe(g, W, H, T, S[a - 1], pv, 1 - ez(k)); g.restore(); }
        if (VW !== W || VH !== H) { VW = W; VH = H; vg = g.createRadialGradient(W / 2, H * .45, mn(W, H) * .42, W / 2, H * .5, mx(W, H) * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,10,.62)'); }
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        if (T < .9) { g.globalAlpha = 1 - T / .9; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      }
      function shotSafe(g, W, H, T, s, im, al) { var c = shotSafe.c || (shotSafe.c = document.createElement('canvas')), w = Math.round(W * .75), h = Math.round(H * .75); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } shot(c.getContext('2d'), w, h, T, 1, s, im); g.globalAlpha = al; g.drawImage(c, 0, 0, W, H); }
      return { draw: draw, ready: function () { return !bad; }, loaded: function () { return IM[0].complete && IM[0].naturalWidth > 0; }, all: function () { return IM.every(function (i) { return i.complete && i.naturalWidth > 0; }); } };
    }
  };
})();
