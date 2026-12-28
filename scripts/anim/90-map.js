  /* ═════ الربط: الدرس ← «المحطة.البطاقة» (أول وثاني) أو رقم الشاشة (ثالث) ← المشهد ═════ */
  var MAP = {
    'g7s2-c7-l1': '4.6 airmix|5.0 atm|5.4 ozone|6.2 wcycle|6.6 convect|6.7 press|7.2 humid|7.6 cloudform|7.8 hailup|7.10 windhl|7.12 coriolis',
    'g7s2-c7-l2': '5.0 coldf|5.1 warmf|5.3 statf|6.0 hilo|7.1 thunder|7.4 tornado|7.6 hurri',
    'g7s2-c8-l1': '4.0 daynight|4.3 seasons|6.1 moonorb|6.3 phases|7.0 solecl|7.3 lunecl|7.7 tides|8.5 inner|8.9 asteroid|8.11 outer|8.14 comet',
    'g7s2-c8-l2': '4.0 emlight|5.0 refr|5.5 radio|7.0 starcol|7.2 starlife|8.0 milky|8.5 expand',
    'g7s2-c9-l1': '4.5 micro|5.3 cellp|5.5 cella|7.0 mito|7.2 photos',
    'g7s2-c9-l2': '4.0 special|5.0 xylem|6.2 organ',
    'g7s2-c10-l1': '5.0 sym3|7.3 budsp|8.0 jelly|8.1 hydra|9.0 flatw',
    'g7s2-c10-l2': '4.0 snail|5.0 worm|6.0 molt|6.2 insect|7.0 spider|9.0 starf',
    'g7s2-c11-l1': '6.0 gills|6.1 swimb|8.0 frogl|9.0 snake|9.1 egg',
    'g7s2-c11-l2': '4.1 wing|5.0 feath|8.0 kang|8.2 placen',
    'g7s2-c12-l1': '4.0 ecosys|6.0 soilw|7.0 climz|8.1 drought',
    'g7s2-c12-l2': '4.0 levels|5.2 migr|6.1 compete|8.0 decomp|8.4 matter',
    'g7s2-c13-l1': '4.0 defor|5.0 resor|7.0 renew|8.3 hybrid',
    'g7s2-c13-l2': '4.0 habit|5.0 landf|6.1 waterp|7.0 airp|8.0 recyc',
    'g8s2-c7-l1': '5.0 skin|5.2 melan|6.1 sweat|7.0 wound|8.3 mtype|9.0 levr|9.2 muscl',
    'g8s2-c7-l2': '4.1 bone|5.0 joint|6.2 neuron|7.1 reflex|8.0 eyef|8.3 earv|8.5 balan',
    'g8s2-c8-l1': '5.1 horm|7.0 feedb',
    'g8s2-c8-l2': '5.1 twins|6.1 placen|8.2 growth',
    'g8s2-c9-l1': '5.1 vascu|7.0 pionr|8.0 fernl|9.1 peat',
    'g8s2-c9-l2': '5.0 xylem|5.3 roots|7.0 conif|8.0 flowr|9.0 plife',
    'g8s2-c10-l1': '6.1 renew|7.0 fossl|9.1 hydro|9.3 windn|9.5 geoth|10.0 pvcel',
    'g8s2-c10-l2': '4.0 airp|4.2 acidr|6.0 green|6.1 gwarm|7.0 ozone|8.0 waterp|8.1 gwatr|9.0 erode|9.2 landf|10.1 recyc',
    'g8s2-c11-l1': '6.0 tempp|6.1 therme|7.0 expnd|8.0 thmtr',
    'g8s2-c11-l2': '4.0 heat3|4.1 condu|6.0 radia|6.2 boilw|7.0 metal|7.2 insul|8.0 sphea|8.2 thpol',
    'g8s2-c11-l3': '4.1 pistn|5.0 four|6.0 fridg',
    'g8s2-c12-l1': '5.0 boat|6.0 trans|6.1 longi|7.0 wfreq|7.1 wampl|9.0 wrefl|9.1 diffr',
    'g8s2-c12-l2': '4.0 drumw|4.1 bellv|6.0 loudn|7.0 pitch|8.0 echo',
    'g8s2-c12-l3': '4.0 radia|5.0 emfld|6.0 spect|6.2 prism|8.0 eyef|8.1 myopi|8.3 cones',
    'g9s2-c7-l1': '8 balln!|22 bond9',
    'g9s2-c7-l2': '5 ionic+|13 cryst+',
    'g9s2-c8-l1': '10 vineg|19 hoxy|22 elysi',
    'g9s2-c8-l2': '1 ripen!|7 candl|13 catal|15 enzym',
    'g9s2-c9-l1': '7 relat+|15 veloc',
    'g9s2-c9-l2': '1 raccl|6 proj',
    'g9s2-c9-l3': '1 racke!|3 inert|7 billi|9 catch',
    'g9s2-c10-l1': '7 force|8 netf|11 fricz|12 hocky|14 fric3+|18 fmaa|23 spdup+|24 turnn|26 orbit+',
    'g9s2-c10-l2': '3 jackk|4 bumpr|6 walkk|8 rockt|10 freef|13 orbit',
    'g9s2-c11-l1': '8 ionsw|13 efild|17 statc+|20 circt|22 eflow|23 battr|24 resis',
    'g9s2-c11-l2': '3 bucke|6 serie|8 paral|12 fusee|15 meter',
    'g9s2-c12-l1': '8 magat+|9 mfild|11 mpole|14 domns|17 emag9|20 compa',
    'g9s2-c12-l2': '3 wiref|4 emgnt|6 belle|8 galva|9 motr|10 auror|11 gener|13 acdcc|15 grid|17 trafo|19 levit'
  };
  var D = document, id = (location.pathname.match(/(g[789]s2-c\d+-l\d)/) || [])[1], M = {}, QT = {}, BT = {};
  (MAP[id] || '').split('|').forEach(function (x) { x = x.split(' '); if (x[1]) { if (/!$/.test(x[1])) { x[1] = x[1].slice(0, -1); QT[x[1]] = 1; } if (/\+$/.test(x[1])) { x[1] = x[1].slice(0, -1); BT[x[0]] = 1; } M[x[0]] = x[1]; } });
  function bar(bk) { return '<div class="abar"><button type="button" data-ap aria-label="إيقاف الحركة أو تشغيلها">⏸ إيقاف</button><button type="button" data-ar>↺ من البداية</button>' + '<button type="button" data-az>🔍 تكبير</button>' + (bk ? '<button type="button" data-ab>🖼 صورة الكتاب</button>' : '') + '</div>'; }
  function cv(n) { return '<canvas data-anim="' + n + '" width="900" height="560" role="img" aria-label="رسم متحرك يوضح الفكرة"></canvas>'; }
  var F = window.ANIMFIG = {
    scenes: S, map: MAP,
    /* يُستدعى قبل محرك الدرس (أول وثاني متوسط) */
    prep: function (L) { if (!L) return;
      /* لوحة صور: بجانب النص القصير، وشريطًا فوق النص الطويل (الخلاصات) */
      var I = ILLD[id] || {}; Object.keys(I).forEach(function (k) { var q = k.split('.'), hd = (ILLH[id] || {})[k], nh = function (x) { return String(x || '').replace(/<[^>]+>|[\d٠-٩()]/g, '').trim(); }, b = L.stages[q[0]] && L.stages[q[0]].blocks[q[1]];
        if (hd && (!b || b.t !== 'text' || nh(b.h) !== hd)) { b = null; L.stages.forEach(function (st) { st.blocks.forEach(function (x) { if (!b && x.t === 'text' && nh(x.h) === hd) b = x; }); }); }
        if (!b || b.t !== 'text' || b.img) return; if (((b.lead || '') + (b.html || '') + (b.list || []).join('')).replace(/<[^>]+>/g, '').length > 250 && I[k].length > 1 && I[k][0][0].slice(0, 5) !== 'fold:') b.html = illHtml(I[k], 'ilrow') + (b.html || ''); else b.img = '@@' + k; }); Object.keys(M).forEach(function (k) { var q = k.split('.'), b = L.stages[q[0]] && L.stages[q[0]].blocks[q[1]]; if (b && b.t === 'text' && S[M[k]]) b.img = '@' + M[k] + '|' + (b.img || ''); }); },
    html: function (src, cap) { if (src.slice(0, 2) === '@@') return illHtml(ILLD[id][src.slice(2)]); var q = src.slice(1).split('|'), im = q[1] && (window.IMG && IMG[q[1]] || q[1]); return '<figure class="fig afig" style="margin:0">' + cv(q[0]) + (im ? '<img loading="lazy" decoding="async" src="' + im + '" alt="' + (cap || '') + '">' : '') + bar(im) + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>'; },
    /* ثالث متوسط: بعد بناء الشاشات */
g9: function () {
      var sc = D.querySelectorAll('#stage>.screen');
      var I = ILLD[id] || {}; Object.keys(I).forEach(function (k) {
        var bd = sc[k] && sc[k].querySelector('.body'), cs = bd && [].filter.call(bd.querySelectorAll('.card'), function (x) { return !x.parentElement.closest('.card'); }); if (!bd || bd.__il) return; bd.__il = 1; bd.classList.add('ilb');
        Object.keys(I[k]).forEach(function (c) { var t = c[0] === 'r' ? bd.children[+c.slice(1)] : cs[+c.slice(1)]; if (t) { t.classList.add('ilc'); if (c[0] === 'r') t.classList.add('ilh'); t.insertAdjacentHTML('beforeend', illHtml(I[k][c], 'in')); } else console.error('ill', id, k, c); });
      });
      Object.keys(M).forEach(function (k) {
        var el = sc[k]; if (!el || !S[M[k]] || el.__an) return; el.__an = 1;
        var bd = el.querySelector('.body'), im = !BT[k] && bd.querySelector('img'), col = im;
        while (col && col.parentElement !== bd) col = col.parentElement;
        if (col && col.classList.contains('hero')) { col.classList.add('ahero'); im.insertAdjacentHTML('afterend', cv(M[k])); im.remove(); return; }
        if (col) {
          var b = D.createElement('div'); b.className = 'imgbox afig'; b.innerHTML = cv(M[k]) + bar(1); bd.insertBefore(b, col); col.classList.add('aorig'); b.__o = col;
          var bk = D.createElement('div'); bk.className = 'abar aback'; bk.innerHTML = '<button type="button" data-aq>🎬 الصورة المتحركة</button>'; col.appendChild(bk); bk.__o = b; return;
        }
        var t = D.createElement('button'); t.type = 'button'; t.className = 'awatch'; t.textContent = '🎬 شاهد الحركة'; t.onclick = function (e) { e.stopPropagation(); F.open(M[k]); };
        (el.querySelector('h2') || el).appendChild(t);
      });
    },
    open: function (n, t) {
      var o = D.createElement('div'); o.className = 'aov'; o.innerHTML = '<div class="afig">' + cv(n) + '<div class="abar"><button type="button" data-ap>⏸ إيقاف</button><button type="button" data-ar>↺ من البداية</button><button type="button" data-ax>✕ إغلاق</button></div></div>';
      o.addEventListener('click', function (e) { if (e.target === o) o.remove(); }); D.body.appendChild(o); o.querySelector('canvas').__t = t || 0;
    }
  };
  if (window.LESSON && window.LESSON.stages) F.prep(window.LESSON);
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.abar button'); if (!b) return; e.stopPropagation();
    if (b.hasAttribute('data-aq')) { var q = b.parentElement; q.__o.classList.remove('aoff'); q.__o.__o.classList.remove('on'); if (window.autoZoom) setTimeout(autoZoom, 60); return; }
    var f = b.closest('.afig'), c = f.querySelector('canvas');
    if (b.hasAttribute('data-ap')) { c.__p = !c.__p; b.textContent = c.__p ? '▶ تشغيل' : '⏸ إيقاف'; }
    else if (b.hasAttribute('data-ar')) { c.__t = 0; c.__d = 0; }
    else if (b.hasAttribute('data-az')) F.open(c.dataset.anim, c.__t);
    else if (b.hasAttribute('data-ax')) f.parentElement.remove();
    else if (f.__o) { f.classList.add('aoff'); f.__o.classList.add('on'); if (window.autoZoom) setTimeout(autoZoom, 60); }
    else { var on = f.classList.toggle('book'); b.textContent = on ? '🎬 الصورة المتحركة' : '🖼 صورة الكتاب'; }
  }, true);
  try { D.fonts.load('800 28px Cairo', 'أب'); D.fonts.load('800 28px Cairo', 'Na'); } catch (e) { }
  var last = 0;
  F.draw = function (c, t) { var r = c.getBoundingClientRect(), w = Math.max(450, Math.min(1500, Math.round(Math.min(r.width, r.height * 900 / 560 || r.width) * mn(2, window.devicePixelRatio || 1)))); w -= w % 10; if (c.width !== w) { c.width = w; c.height = Math.round(w * 560 / 900); } g = c.getContext('2d'); W = 900; H = 560; U = 5.6; T = t; Q = QT[c.dataset.anim] || 0; g.setTransform(w / 900, 0, 0, w / 900, 0, 0); g.clearRect(0, 0, W, H); g.save(); try { S[c.dataset.anim](); } catch (e) { if (!c.__e) { c.__e = 1; console.error('anim', c.dataset.anim, e); } } g.restore(); };
  function loopA(n) {
    requestAnimationFrame(loopA); if (n - last < 30) return; var dt = mn(.1, (n - last) / 1000); last = n;
    D.querySelectorAll('canvas[data-anim]').forEach(function (c) {
      var r = c.getClientRects()[0], v = r && r.width > 20 && r.bottom > 0 && r.top < innerHeight;
      if (!v) { c.__h = (c.__h || 0) + dt; return; }
      if (c.__h > .3) { c.__t = 0; c.__d = 0; } c.__h = 0;
      if (F.freeze != null) { F.draw(c, F.freeze); return; }
      if (c.__p && c.__d) return; c.__t = (c.__t || 0) + (c.__p ? 0 : dt); c.__d = 1; F.draw(c, c.__t);
    });
  }
  requestAnimationFrame(loopA);
  function late() { if (id && id[1] === '9') F.g9(); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', late); else late();
})();
