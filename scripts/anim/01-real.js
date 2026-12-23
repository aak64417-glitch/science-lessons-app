
  /* ═════ المظهر الواقعي: خامات مصوّرة (أرض، قمر، شمس، سحب، أشجار، عشب، تربة، بيت، سيارة) تحل محل الرسوم المبسطة.
     ما لم تُحمَّل الصورة يبقى الرسم الأصلي. الصور في assets/cine/sp-*.webp */
  var RB = (document.currentScript && document.currentScript.src || '').replace(/tools\/anim\.js.*$/, '') || '../', RI = {};
  ['earth', 'moon', 'sun', 'cloud', 'tree', 'grass', 'soil', 'house', 'car'].forEach(function (n) { var i = new Image(); i.src = RB + 'assets/cine/sp-' + n + '.webp'; RI[n] = i; });
  function rok(n) { var i = RI[n]; return i.complete && i.naturalWidth ? i : null; }
  var tints = {};
  /* نسخة ملوّنة من الصورة بلون المشهد (سحب رمادية، شجر ذابل…) */
  function tint(n, c) { var i = rok(n); if (!i) return null; if (!c) return i; var k = n + c; if (tints[k]) return tints[k]; var v = document.createElement('canvas'), w = v.width = mn(420, i.naturalWidth), h = v.height = Math.round(w * i.naturalHeight / i.naturalWidth), q = v.getContext('2d'); q.drawImage(i, 0, 0, w, h); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(i, 0, 0, w, h); return tints[k] = v; }
  function opaque(c) { var h = hx(c); return 'rgb(' + h.join(',') + ')'; }
  function alphaOf(c) { var m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c); return m ? +m[1] : 1; }

  var ball0 = ball, sun0 = sun, moon0 = moon, cloud0 = cloud, tree0 = tree, ground0 = ground, earth0 = earth, em0 = em, sky0 = sky;
  /* كرة لامعة بظل وحافة مضيئة */
  ball = function (x, y, r, c) {
    if (r <= 0) return; if (r < 7) return ball0(x, y, r, c);
    var q = g.createRadialGradient(x - r * .32, y - r * .38, r * .05, x, y, r); q.addColorStop(0, mc(c, '#ffffff', .55)); q.addColorStop(.3, mc(c, '#ffffff', .12)); q.addColorStop(.62, c[0] === '#' ? c : opaque(c)); q.addColorStop(1, mc(c, '#000014', .52)); ci(x, y, r, q);
    g.save(); g.translate(x - r * .36, y - r * .44); g.rotate(-.7); var s = g.createRadialGradient(0, 0, 0, 0, 0, r * .3); s.addColorStop(0, 'rgba(255,255,255,.95)'); s.addColorStop(.5, 'rgba(255,255,255,.5)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.scale(1.25, .7); g.fillStyle = s; g.beginPath(); g.arc(0, 0, r * .3, 0, TAU); g.fill(); g.restore();
  };
  sun = function (x, y, r, a) {
    var i = rok('sun'); if (!i) return sun0(x, y, r, a); g.save(); g.globalAlpha *= a == null ? 1 : a; var p = 1 + .03 * sin(T * 1.6);
    glow(x, y, r * 3.6 * p, '#ffb52e', .5); glow(x, y, r * 2 * p, '#ffd98a', .75); g.save(); g.translate(x, y); g.rotate(T * .03); g.drawImage(i, -r, -r, r * 2, r * 2); g.restore();
    var q = g.createRadialGradient(x, y, r * .2, x, y, r * 1.08); q.addColorStop(0, 'rgba(255,250,215,.55)'); q.addColorStop(.75, 'rgba(255,205,90,.12)'); q.addColorStop(1, 'rgba(255,120,20,.5)'); ci(x, y, r, q); g.restore();
  };
  moon = function (x, y, r) { var i = rok('moon'); if (!i) return moon0(x, y, r); glow(x, y, r * 2.2, '#cfdcff', .32); g.drawImage(i, x - r, y - r, r * 2, r * 2); };
  earth = function (x, y, r, rot) {
    var i = rok('earth'); if (!i) return earth0(x, y, r, rot);
    var n = r < 34 ? 14 : 40, w = i.naturalWidth, h = i.naturalHeight, o = 1 - fr((rot || 0) + .1); glow(x, y, r * 1.22, '#5fb4ff', .55);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); ci(x, y, r, '#0b2a55');
    for (var k = 0; k < n; k++) { var a = -PI / 2 + PI * k / n, b = a + PI / n, x1 = x + sin(a) * r, x2 = x + sin(b) * r, u = fr(o + a / TAU) * w, sw = w / n / 2; if (u + sw > w) u = w - sw; g.drawImage(i, u, 0, sw, h, x1 - .4, y - r, x2 - x1 + .9, r * 2); }
    var q = g.createRadialGradient(x - r * .3, y - r * .35, r * .2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(.55, 'rgba(0,0,0,0)'); q.addColorStop(.88, 'rgba(0,8,30,.42)'); q.addColorStop(1, 'rgba(120,190,255,.6)'); ci(x, y, r, q); g.restore();
  };
  cloud = function (x, y, s, c, a) { var i = tint('cloud', c && c !== '#fff' && c !== '#ffffff' ? opaque(c) : ''); if (!i) return cloud0(x, y, s, c, a); var w = s * 4.1, h = s * 2.05; g.save(); g.globalAlpha *= mn(1, (a == null ? 1 : a) * alphaOf(c || '')); g.drawImage(i, x - w / 2 + sin(T * .35 + s) * s * .05, y - h * .56, w, h); g.restore(); };
  tree = function (x, y, s, c) { var i = tint('tree', c ? mc(c, '#ffffff', .35) : ''); if (!i) return tree0(x, y, s, c); var iw = i.naturalWidth || i.width, ih = i.naturalHeight || i.height, h = s * 1.32, w = h * iw / ih; el(x, y, w * .3, h * .035, 'rgba(0,0,0,.28)'); g.save(); g.translate(x, y); g.transform(1, 0, sin(T * 1.1 + x) * .012, 1, 0, 0); g.drawImage(i, -w / 2, -h, w, h); g.restore(); };
  ground = function (y, c, c2) {
    var v = hx(c), gr = v[1] > v[0] * 1.05 && v[1] > v[2] * 1.15, br = v[0] > v[1] * 1.12 && v[1] > v[2], i = gr ? rok('grass') : br ? rok('soil') : null; ground0(y, c, c2); if (!i || H - y < 4) return;
    var hh = H - y, L0 = (v[0] * .3 + v[1] * .6 + v[2] * .1) / 255, t = gr ? mx(110, mn(230, hh)) : 300, w = t * i.naturalWidth / i.naturalHeight; g.save(); g.beginPath(); g.rect(0, y, W, hh); g.clip();
    for (var yy = y; yy < H; yy += t) for (var xx = 0; xx < W; xx += w) g.drawImage(i, xx, yy, w + 1, t + 1);
    if (gr ? L0 < .4 : L0 < .32) { g.fillStyle = 'rgba(8,12,24,.5)'; g.fillRect(0, y, W, hh); } else if (!gr) { g.fillStyle = al(c, .42); g.fillRect(0, y, W, hh); }
    var q = g.createLinearGradient(0, y, 0, y + mn(hh, 60)); q.addColorStop(0, gr ? 'rgba(225,240,250,.35)' : 'rgba(0,0,0,.25)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, y, W, hh); g.restore();
  };
  sky = function () { bg('#3f8fd0', '#9fcdee', '#e6f2fa'); if (!rok('cloud')) return; cloud(fr(.18 + T * .004) * W * 1.3 - W * .15, H * .3, 52, '#fff', .5); cloud(fr(.72 + T * .003) * W * 1.3 - W * .15, H * .42, 36, '#fff', .42); };
  var hills0 = hills;
  hills = function (y, h, c, sd, v) { hills0(y, h, c, sd, v); };
  /* الرموز الشائعة ← صور */
  var EMI = { '🏠': ['house', 1, 0], '🏘️': ['house', 1.05, 0], '🚗': ['car', 1.35, 1], '🌳': ['tree', 1.15, 0] };
  em = function (e, x, y, s, o) { var m = EMI[e], i = m && rok(m[0]); if (!i) return em0(e, x, y, s, o); o = o || {}; if (o.a === 0 || s <= 0) return; var w = s * m[1], h = w * i.naturalHeight / i.naturalWidth; if (m[0] === 'tree') { h = s * 1.25; w = h * i.naturalWidth / i.naturalHeight; } g.save(); g.globalAlpha *= o.a == null ? 1 : o.a; g.translate(x, y); if (o.r) g.rotate(o.r); if (!!o.f !== !!m[2]) g.scale(-1, 1); g.drawImage(i, -w / 2, s * .5 - h, w, h); g.restore(); };
  /* نار بجسيمات مضيئة بدل الرسم المسطح */
  var fire1 = fire;
  fire = function (x, y, s, a) {
    if (a === 0) return; g.save(); g.globalAlpha *= a == null ? 1 : a; glow(x, y - s * .5, s * 1.9, '#ff8a1e', .38); g.save(); g.globalAlpha *= .72; fire1(x, y, s * .92, 1); g.restore(); g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 16; i++) { var k = fr(rn(i, 5) + T * (.7 + rn(i, 2) * .7)), r = s * (.36 * (1 - k) + .05); glow(x + (rn(i, 3) - .5) * s * .85 * (1 - k * .7) + sin(T * 8 + i) * s * .05, y - k * s * 1.75, r, k < .4 ? '#ffc24a' : '#ff5a14', .4 * (1 - k)); }
    for (i = 0; i < 6; i++) { k = fr(rn(i, 7) + T * .5); ci(x + (rn(i, 8) - .5) * s * 1.1 + sin(T * 4 + i) * s * .15, y - s * (1 + k * 1.6), s * .025, 'rgba(255,190,80,' + (1 - k) + ')'); } g.restore();
  };
