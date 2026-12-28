  /* ═════ لوحة الصور التوضيحية بجانب نص الشرح ═════ */
  window.ILLCAR = new Image(); if (/g9s2-c9/.test(location.pathname)) window.ILLCAR.src = RB + 'assets/cine/sp-car.webp';
  var ILAR = /g[78]s2/.test(location.pathname);
  function ild(s) { return ILAR ? String(s).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : String(s); }
  /* رسم خطوات المطوية: اطوِ ← قصّ/افتح ← اكتب العناوين */
  function ilfold(ty, a) {
    var o = '', n = a.length, C = ['#2563eb', '#0f766e', '#b45309', '#7c3aed', '#be123c', '#15803d'];
    function R(x, y, w, h, f, s, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + f + '" stroke="' + (s || '#94a3b8') + '" stroke-width="3" ' + (e || '') + '/>'; }
    function P(d, s, e) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="5" stroke-linecap="round" ' + (e || '') + '/>'; }
    function X(s, x, y, z, c) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '" fill="' + (c || '#14213d') + '" text-anchor="middle" dominant-baseline="middle" direction="rtl">' + ild(s) + '</text>'; }
    function wrap(s, x, y, w, z, c) { var q = s.split(' '), L1 = [], cu = ''; q.forEach(function (k) { if ((cu + ' ' + k).length * z * .5 > w && cu) { L1.push(cu); cu = k; } else cu = cu ? cu + ' ' + k : k; }); L1.push(cu); var m = L1.reduce(function (r, k) { return mx(r, k.length); }, 1); z = mn(z, w / (m * .54)); return L1.map(function (k, i) { return X(k, x, y + (i - (L1.length - 1) / 2) * z * 1.35, z, c); }).join(''); }
    function step(i, s, x, y) { return '<circle cx="' + (x + 178) + '" cy="' + y + '" r="24" fill="#0f172a"/>' + X(i, x + 178, y + 2, 30, '#fff') + X(s, x - 10, y + 2, 31); }
    var dsh = 'stroke-dasharray="14 11"', ah = ' marker-end="url(#ilah)"';
    /* ١ و٢ */
    var x1 = 660, x2 = 225, T1 = 'اطوِ الورقة', T2 = 'قُصّ الطبقة العليا', T3 = 'اكتب العناوين';
    if (ty === 'layers') { T1 = 'رتّب ٣ أوراق مدرجة'; T2 = 'اطوِها معًا'; rep(3, function (i) { o += R(x1 - 130 + i * 6, 75 + i * 22, 250, 130, ['#e0ecff', '#eef4ff', '#fff'][i]); }); o += P('M' + (x1 + 160) + ' 215 C ' + (x1 + 195) + ' 170 ' + (x1 + 195) + ' 130 ' + (x1 + 160) + ' 95', '#dc2626', ah); rep(6, function (i) { o += R(x2 - 120, 190 - i * 24, 240, 36, i % 2 ? '#e0ecff' : '#fff'); }); }
    else if (ty === 'fan') { T1 = 'اطوِ طوليًّا مرتين'; T2 = 'اجعلها كالمروحة'; o += R(x1 - 130, 80, 260, 145, '#fff'); [1, 2, 3].forEach(function (i) { o += P('M' + (x1 - 130 + i * 65) + ' 82 V 223', '#2563eb', dsh); }); rep(6, function (i) { var x = x2 - 135 + i * 45; o += '<polygon points="' + [x, i % 2 ? 105 : 80, x + 45, i % 2 ? 80 : 105, x + 45, i % 2 ? 205 : 230, x, i % 2 ? 230 : 205].join(' ') + '" fill="' + (i % 2 ? '#dbe7fb' : '#fff') + '" stroke="#94a3b8" stroke-width="3"/>'; }); }
    else if (ty === 'doors') { T1 = 'علّم منتصف الورقة'; T2 = 'اطوِ الحافتين إليه'; o += R(x1 - 140, 80, 280, 145, '#fff') + P('M' + x1 + ' 70 V 98', '#dc2626'); o += P('M' + (x1 - 70) + ' 82 V 223', '#2563eb', dsh) + P('M' + (x1 + 70) + ' 82 V 223', '#2563eb', dsh); o += R(x2 - 75, 80, 150, 145, '#e0ecff') + P('M' + x2 + ' 82 V 223', '#475569') + P('M' + (x2 - 165) + ' 150 H ' + (x2 - 100), '#dc2626', ah) + P('M' + (x2 + 165) + ' 150 H ' + (x2 + 100), '#dc2626', ah); }
    else {
      var hz = ty === 'strips';
      o += R(x1 - 140, 80, 280, 145, '#fff') + (P('M' + (x1 - 138) + ' 152 H ' + (x1 + 138), '#2563eb', dsh)) + P('M' + (x1 + 158) + ' 215 C ' + (x1 + 195) + ' 185 ' + (x1 + 195) + ' 125 ' + (x1 + 158) + ' 98', '#dc2626', ah);
      if (ty === 'cols') { T2 = 'افتحها وقسّمها'; o += R(x2 - 140, 80, 280, 145, '#fff'); }
      else o += R(x2 - 140, 90, 280, 125, '#e0ecff');
      for (var i = 1; i < n; i++) o += P('M' + (x2 - 140 + i * 280 / n) + ' ' + (ty === 'cols' ? 82 : 92) + ' V ' + (ty === 'cols' ? 223 : 213), ty === 'cols' ? '#2563eb' : '#dc2626', dsh);
      if (ty !== 'cols') o += '<text x="' + (x2 - 140 + 280 / n) + '" y="240" font-size="44" text-anchor="middle">✂</text>';
    }
    o += step('1', T1, x1, 36) + step('2', T2, x2, 36) + step('3', T3, 450, 290);
    /* ٣: المطوية جاهزة (أول عنوان على اليمين) */
    var X0 = 60, WW = 780, Y0 = 330, HH = 250;
    if (ty === 'layers') a.forEach(function (s, i) { var h = HH / n; o += R(X0 + 90, Y0 + i * h, WW - 180, h + 4, i % 2 ? '#eef4ff' : '#fff') + X(s, 450, Y0 + (i + .52) * h, 30, C[i % 6]); });
    else { o += R(X0, Y0 - 6, WW, HH + 6, ty === 'cols' ? '#fff' : '#cbd5e1'); a.forEach(function (s, i) { var w = WW / n, x = X0 + WW - (i + 1) * w; o += R(x + 4, Y0, w - 8, HH - 6, ty === 'fan' && i % 2 ? '#e3ecfb' : '#fff', C[i % 6]) + (ty === 'venn' ? '' : wrap(s, x + w / 2, Y0 + HH / 2, w - 26, 40, C[i % 6])); }); if (ty === 'venn') { o += '<ellipse cx="575" cy="' + (Y0 + 122) + '" rx="238" ry="104" fill="#2563eb" fill-opacity=".16" stroke="#2563eb" stroke-width="5"/><ellipse cx="325" cy="' + (Y0 + 122) + '" rx="238" ry="104" fill="#be123c" fill-opacity=".14" stroke="#be123c" stroke-width="5"/>' + wrap(a[0], 690, Y0 + 122, 200, 36, C[0]) + wrap(a[1], 450, Y0 + 122, 120, 31, '#111827') + wrap(a[2], 210, Y0 + 122, 200, 36, C[4]); } }
    return '<svg viewBox="0 0 900 600" role="img" aria-label="خطوات عمل المطوية"><defs><marker id="ilah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#dc2626"/></marker></defs><g font-family="Cairo,Tahoma,sans-serif" font-weight="800">' + o + '</g></svg>';
  }
  function illHtml(A, cls) {
    var pane = !cls;
    return (pane ? '<div class="ilp">' : '') + '<div class="ilg n' + A.length + ' ' + (cls || 'side') + '">' + A.map(function (q) {
      var s = q[0], m = s[0] === '@' ? '<canvas data-anim="' + s.slice(1) + '" width="900" height="560" role="img" aria-label="' + (q[1] || 'رسم متحرك يوضح الفكرة') + '"></canvas>' : s.slice(0, 5) === 'fold:' ? (function (p) { return ilfold(p[1], p[2].split(',')); })(s.split(':')) : '<img decoding="async" src="' + RB + 'assets/' + s + '" alt="' + (q[1] || '') + '">';
      return '<figure class="ilt ' + (s[0] === '@' ? 'cv' : s.slice(0, 5) === 'fold:' ? 'fo' : q[2] || 'ph') + '" role="button" tabindex="0" title="اضغط للتكبير"><div class="ilm">' + m + '</div>' + (q[1] ? '<figcaption>' + ild(q[1]) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>' + (pane ? '</div>' : '');
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.ilt'); if (!f) return; e.stopPropagation();
    if (f.closest('.ilov')) { f.closest('.ilov').remove(); return; }
    var o = document.createElement('div'); o.className = 'aov ilov'; o.appendChild(f.cloneNode(true)); o.onclick = function () { o.remove(); }; document.body.appendChild(o);
  }, true);
  document.addEventListener('keydown', function (e) { var a = document.activeElement; if (e.key === 'Enter' && a && a.classList && a.classList.contains('ilt')) a.click(); });
  /* تحميل صور الدرس كلها مسبقًا لتبقى محفوظة وتعمل دون إنترنت */
  addEventListener('load', function () { setTimeout(function () { var k = (location.pathname.match(/(g[789]s2-c\d+-l\d)/) || [])[1], I = ILLD[k] || {}; (JSON.stringify(I).match(/"[^"]+\.webp"/g) || []).forEach(function (u) { new Image().src = RB + 'assets/' + u.slice(1, -1); }); }, 2500); });
