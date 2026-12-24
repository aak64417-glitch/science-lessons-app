/* realtex.js — خامات واقعية لرسوم الشرح (canvas): صخر، تربة، رمل، جليد، عشب، ماء، طبقات، وحجارة وأشجار مصوّرة.
   RX.fill(x,'#لون','soil') يعيد تعبئة بخامة حقيقية مصبوغة باللون نفسه، وإن لم تُحمَّل الصورة يعيد اللون كما هو. */
(function () {
  'use strict';
  var me = document.currentScript, B = (me && me.src || '').replace(/tools\/realtex\.js.*$/, '') || '../', IM = {}, P = {}, TAU = Math.PI * 2;
  ['tx-rock', 'tx-lump', 'tx-granite', 'tx-soil', 'tx-sand', 'tx-ice', 'tx-grass', 'tx-water', 'tx-lime', 'tx-strata', 'tx-st1', 'tx-st2', 'tx-st3', 'tx-st4', 'tx-cactus', 'tx-leaf', 'sp-tree', 'sp-sun', 'sp-cloud', 'sp-car'].forEach(function (n) { var i = new Image(); i.src = B + 'assets/cine/' + n + '.webp'; IM[n] = i; });
  function ok(n) { var i = IM[n]; return i && i.complete && i.naturalWidth ? i : null; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* خامة رمادية + لون: hard-light تحفظ اللون المتوسط وتضيف التفاصيل */
  function tile(n, col) { var i = ok('tx-' + n); if (!i) return null; var k = n + col; if (P[k]) return P[k]; var c = cv(i.naturalWidth, i.naturalHeight), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'hard-light'; g.drawImage(i, 0, 0); return P[k] = c; }
  function fill(x, col, n, sc, dx, dy) { var c = tile(n, col); if (!c) return col; var p = x.createPattern(c, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix([sc || .55, 0, 0, sc || .55, dx || 0, dy || 0])); return p; }
  function tinted(n, col) { var i = ok(n); if (!i) return null; if (!col) return i; var k = 's' + n + col; if (P[k]) return P[k]; var w = Math.min(260, i.naturalWidth), h = Math.round(w * i.naturalHeight / i.naturalWidth), c = cv(w, h), g = c.getContext('2d'); g.drawImage(i, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0, w, h); return P[k] = c; }
  function lite(col) { var m = /^#(..)(..)(..)$/.exec(col); if (!m) return col; return 'rgb(' + [1, 2, 3].map(function (i) { return Math.min(255, Math.round(parseInt(m[i], 16) * 1.45 + 18)); }).join(',') + ')'; }
  function stone(x, X, Y, r, a, col) { var i = tinted('tx-st' + (1 + Math.abs(Math.round(r * 7)) % 4), lite(col || '#8b8b88')); if (!i) return false; x.save(); x.translate(X, Y); x.rotate(a || 0); var w = r * 2.5, h = w * (i.naturalHeight || i.height) / (i.naturalWidth || i.width); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); return true; }
  function tree(x, X, Y, h, a) { var i = ok('sp-tree'); if (!i) return false; h *= 1.18; var w = h * i.naturalWidth / i.naturalHeight; x.save(); x.translate(X, Y); x.rotate(a || 0); x.drawImage(i, -w / 2, -h, w, h); x.restore(); return true; }
  function sun(x, X, Y, t, r) { var i = ok('sp-sun'); if (!i) return false; r = r || 36; x.save(); [[4.6, .35], [2.3, .6]].forEach(function (q) { var g = x.createRadialGradient(X, Y, r * .6, X, Y, r * q[0]); g.addColorStop(0, 'rgba(255,222,140,' + q[1] + ')'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * q[0], 0, TAU); x.fill(); }); x.translate(X, Y); x.rotate((t || 0) * .05); x.drawImage(i, -r, -r, r * 2, r * 2); x.rotate(-(t || 0) * .05); var q = x.createRadialGradient(0, 0, r * .1, 0, 0, r); q.addColorStop(0, 'rgba(255,253,230,.85)'); q.addColorStop(1, 'rgba(255,214,110,.25)'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.restore(); return true; }
  function clouds(x, W, y, t, col, a) { var i = tinted('sp-cloud', col); if (!i) return; x.save(); x.globalAlpha = a == null ? .85 : a; [[.12, 0, .30, .010], [.55, .35, .22, .014], [.86, -.1, .34, .008]].forEach(function (q) { var w = W * q[2], X = ((q[0] + (t || 0) * q[3] * .3) % 1.3 - .15) * W; x.drawImage(i, X - w / 2, y + q[1] * 70, w, w * .5); }); x.restore(); }
  function cactus(x, X, Y, h) { var i = ok('tx-cactus'); if (!i) return false; var w = h * i.naturalWidth / i.naturalHeight; x.drawImage(i, X - w / 2, Y - h, w, h); return true; }
  function leaf(x, X, Y, r, a) { var i = ok('tx-leaf'); if (!i) return false; x.save(); x.translate(X, Y); x.rotate(a); x.drawImage(i, -r * 1.4, -r * .8, r * 2.8, r * 1.6); x.restore(); return true; }
  function rain(x, t, x0, x1, y1, n) { x.save(); x.lineCap = 'round'; for (var l = 0; l < 2; l++) { x.strokeStyle = l ? 'rgba(235,245,255,.75)' : 'rgba(150,180,205,.55)'; x.lineWidth = l ? 2 : 1.3; x.beginPath(); for (var i = 0; i < n * 1.6; i++) { var a = Math.sin(i * 127.1 + l * 31.7) * 43758.5453, b = Math.sin(i * 311.7 + l * 17.3) * 24634.6345, u = a - Math.floor(a), v = ((b - Math.floor(b)) + t * (1.25 + l * .4)) % 1, L = l ? 24 : 15, X = x0 + u * (x1 - x0), Y = v * y1; x.moveTo(X, Y - L); x.lineTo(X - 3, Y); } x.stroke(); } x.restore(); }
  /* ضباب/غبار ناعم بدل الدوائر المسطحة */
  function puff(x, X, Y, r, col, a) { var g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); }
  function shade(x, x0, y0, x1, y1, a, b) { var g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,246,225,' + (a == null ? .2 : a) + ')'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(15,8,0,' + (b == null ? .4 : b) + ')'); return g; }
  /* يضيف الخامة فوق المسار الحالي بلا تلوين مسبق (للألوان المتغيرة) */
  function over(x, n, sc, dx, dy) { var i = ok('tx-' + n); if (!i) return; var p = x.createPattern(i, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix([sc || .5, 0, 0, sc || .5, dx || 0, dy || 0])); x.save(); x.globalCompositeOperation = 'hard-light'; x.fillStyle = p; x.fill(); x.restore(); }
  /* رسوم SVG: map = {'#لون': ['خامة', مقياس]}، و data-rxo="خامة" طبقة تضاف فوق شكل متغيّر اللون */
  function svg(map) {
    var defs, ids = {}, NS = 'http://www.w3.org/2000/svg';
    function pat(n, col, sc, grad) {
      if (n === 'sky' && !ok('sp-cloud')) return null; var k = 'rx' + (n + (col || '') + sc).replace(/[^a-z0-9]/gi, ''); if (ids[k]) return ids[k];
      if (n === 'sky') return ids[k] = skyPat(k, col);
      var i = ok('tx-' + n); if (!i) return null;
      mk();
      var c, w, H;
      if (grad) { w = 760; H = 520; c = cv(w, H); var g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, H); grad.forEach(function (z, j) { q.addColorStop(j / (grad.length - 1), z); }); g.fillStyle = q; g.fillRect(0, 0, w, H); g.globalCompositeOperation = 'hard-light'; g.fillStyle = fill0(g, i, sc); g.fillRect(0, 0, w, H); }
      else { c = cv(512, Math.round(512 * i.naturalHeight / i.naturalWidth)); var g2 = c.getContext('2d'); if (col) { g2.fillStyle = col; g2.fillRect(0, 0, c.width, c.height); g2.globalCompositeOperation = 'hard-light'; } g2.drawImage(i, 0, 0, c.width, c.height); w = i.naturalWidth * sc; H = i.naturalHeight * sc; }
      var P0 = document.createElementNS(NS, 'pattern'), m = document.createElementNS(NS, 'image'); P0.id = k; P0.setAttribute('patternUnits', 'userSpaceOnUse'); [P0, m].forEach(function (e) { e.setAttribute('width', w); e.setAttribute('height', H); }); m.setAttribute('preserveAspectRatio', 'none'); m.setAttribute('href', c.toDataURL('image/jpeg', .86)); P0.appendChild(m); defs.appendChild(P0); return ids[k] = 'url(#' + k + ')';
    }
    function mk() { if (!defs && document.body) { var h = document.createElementNS(NS, 'svg'); h.setAttribute('width', 0); h.setAttribute('height', 0); h.style.position = 'absolute'; defs = document.createElementNS(NS, 'defs'); h.appendChild(defs); document.body.appendChild(h); } }
    function skyPat(k, col) { mk(); var c = cv(900, 420), g = c.getContext('2d'); skyRect(g, 0, 0, 900, 420, col); var P0 = document.createElementNS(NS, 'pattern'), m = document.createElementNS(NS, 'image'); P0.id = k; P0.setAttribute('patternContentUnits', 'objectBoundingBox'); [P0, m].forEach(function (e) { e.setAttribute('width', 1); e.setAttribute('height', 1); }); m.setAttribute('preserveAspectRatio', 'none'); m.setAttribute('href', c.toDataURL('image/jpeg', .88)); P0.appendChild(m); defs.appendChild(P0); return 'url(#' + k + ')'; }
    function fill0(g, i, sc) { var p = g.createPattern(i, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0])); return p; }
    function one(e) {
      if (!document.body) return; var o = e.getAttribute('data-rxo'), f = e.getAttribute('fill'), u;
      if (o) { if (!e._rx && (u = pat(o, '', .4))) { e._rx = 1; e.setAttribute('fill', u); e.style.mixBlendMode = 'hard-light'; } return; }
      var m = f && map[f]; if (!m) return; var sv = e.ownerSVGElement; if (!sv || (sv.viewBox.baseVal && sv.viewBox.baseVal.width && sv.viewBox.baseVal.width < 150)) return; if (u = pat(m[0], m[2] ? '' : f, m[1], m[2])) { e.setAttribute('fill', u); if (!sv._rx) { sv._rx = 1; sv.classList.add('rxs'); } }
    }
    function scan(r) { if (r.nodeType !== 1) return; if (r.getAttribute('fill')) one(r); r.querySelectorAll('svg [fill]').forEach(one); if (r.ownerSVGElement) r.querySelectorAll('[fill]').forEach(one); }
    new MutationObserver(function (l) { l.forEach(function (r) { r.addedNodes.forEach(scan); }); }).observe(document.documentElement, { childList: true, subtree: true });
    var n = 0; (function again() { if (document.body) scan(document.body); if (n++ < 12) setTimeout(again, n < 5 ? 300 : 1500); })();
  }
  function skyRect(g, X, Y, W, H, col) { var q = g.createLinearGradient(0, Y, 0, Y + H); q.addColorStop(0, '#7fb8e6'); q.addColorStop(.6, '#cfe6f6'); q.addColorStop(1, '#eef6fa'); g.fillStyle = q; g.fillRect(X, Y, W, H); var i = ok('sp-cloud'); if (!i) return; g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.globalAlpha = .85; [[.14, .16, .26], [.55, .1, .2], [.86, .24, .28]].forEach(function (z) { var w = Math.min(W * z[2], H * .7); g.drawImage(i, X + W * z[0] - w / 2, Y + H * z[1] - w * .25, w, w * .5); }); g.restore(); }
  /* رسوم canvas القديمة: كل تعبئة كبيرة بلون معروف تكتسي خامتها تلقائيًا */
  function canvas(map) {
    var P0 = CanvasRenderingContext2D.prototype, fr = P0.fillRect, fl = P0.fill, busy = 0;
    function get(x) { var f = x.fillStyle; return !busy && typeof f === 'string' && x.canvas.width > 300 && x.globalCompositeOperation === 'source-over' ? map[f] : null; }
    P0.fillRect = function (a, b, c, d) { var m = get(this); if (!m) return fr.apply(this, arguments); busy = 1; try { if (m[0] === 'sky') { this.save(); skyRect(this, a, b, c, d); this.restore(); } else { fr.apply(this, arguments); var i = ok('tx-' + m[0]); if (i) { this.save(); var p = this.createPattern(i, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix([m[1], 0, 0, m[1], a, b])); this.globalCompositeOperation = 'hard-light'; this.fillStyle = p; fr.apply(this, arguments); this.restore(); } } } finally { busy = 0; } };
    P0.fill = function () { var m = get(this); fl.apply(this, arguments); if (!m || m[0] === 'sky') return; var i = ok('tx-' + m[0]); if (!i) return; this.save(); var p = this.createPattern(i, 'repeat'); if (p.setTransform) p.setTransform(new DOMMatrix([m[1], 0, 0, m[1], 0, 0])); this.globalCompositeOperation = 'hard-light'; this.fillStyle = p; fl.apply(this, arguments); this.restore(); };
  }
  function car(x, X, Y, w, flip) { var i = ok('sp-car'); if (!i) return false; var h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(X, Y); if (flip) x.scale(-1, 1); x.drawImage(i, -w / 2, -h, w, h); x.restore(); return true; }
  window.RX = { canvas: canvas, car: car, sky: skyRect, over: over, svg: svg, ok: ok, im: IM, tile: tile, fill: fill, tinted: tinted, stone: stone, tree: tree, sun: sun, clouds: clouds, cactus: cactus, leaf: leaf, rain: rain, puff: puff, shade: shade };
})();
