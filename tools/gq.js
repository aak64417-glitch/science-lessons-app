/* gq.js — «🧠 تحقّق من فهمك» و«قياس تحقق الأهداف» لأي محرك دروس (بطريقة دروس الفصل الخامس).
   • زر في شريط أدوات الدرس (GOALQ.mount) يفتح نافذة أسئلة مرتبطة بأهداف الدرس.
   • اختيار الهدف، و«من يجيب؟» من كشف الفصل الموحّد، ومؤشر لنسبة تحقق كل هدف (٧٥٪ فأكثر = تحقق).
   • يدعم ملفًا فيه أكثر من درس: GOALQ.banks = [{id,title,match,goals,qs:[{g,q,o,a,x}]}]. */
(function () {
  "use strict";
  var G = window.GOALQ; if (!G || window.__gq) return; window.__gq = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩', LT = 'أبجدهو';
  var banks = G.banks || [G];
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function kz(k) { return String(k == null ? '' : k).replace(/\s/g, '').replace(/\d/g, function (d) { return AR[d]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  var CSS = [
    '.gqb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:8px 16px;cursor:pointer;font:inherit;font-weight:800;font-size:17px;background:#e2a43a;color:#2b1d05;box-shadow:0 3px 0 #a8741c;white-space:nowrap;line-height:1.2}',
    '.gqb:hover{filter:brightness(1.06)}',
    '#gqo{position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,30,.62);display:none;align-items:center;justify-content:center;direction:rtl;font-family:inherit}',
    '#gqo.on{display:flex}',
    '#gqo .box{width:min(1180px,96vw);height:min(760px,94vh);background:#fffdf8;color:#1d1a2e;border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.45);display:flex;flex-direction:column;overflow:hidden}',
    '#gqo .hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 18px;background:linear-gradient(120deg,#3b1f7a,#6a3fd0);color:#fff}',
    '#gqo .hd h2{margin:0;font-size:26px;font-weight:800}',
    '#gqo .hd .sp{flex:1}',
    '#gqo .x{border:0;border-radius:12px;background:rgba(255,255,255,.18);color:#fff;font:inherit;font-weight:800;font-size:18px;padding:6px 16px;cursor:pointer}',
    '#gqo .tabs{display:flex;gap:6px;flex-wrap:wrap;padding:10px 18px 0}',
    '#gqo .tab{border:2px solid #e3dccb;background:#fff;border-radius:999px;padding:6px 16px;font:inherit;font-weight:800;font-size:17px;cursor:pointer;color:#3a3350}',
    '#gqo .tab.on{background:#6a3fd0;border-color:#6a3fd0;color:#fff}',
    '#gqo .bd{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,2.3fr) minmax(250px,1fr);gap:14px;padding:12px 18px 16px}',
    '#gqo .pane{background:#fff;border:2px solid #efe8d8;border-radius:18px;padding:14px 16px;min-height:0;display:flex;flex-direction:column}',
    '#gqo .gt{font-weight:800;font-size:18px;color:#6a3fd0;margin-bottom:6px}',
    '#gqo .stu{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff7e0;border:2px solid #f0d58a;border-radius:14px;padding:6px 12px;margin-bottom:8px;font-weight:700;font-size:17px}',
    '#gqo .stu select{font:inherit;font-weight:700;border-radius:10px;padding:3px 8px;border:1.5px solid #e0c46e;background:#fff}',
    '#gqo .stu b.nm{font-size:26px;color:#1f4e79;flex:1;text-align:center}',
    '#gqo .stu button,#gqo .nav button{font:inherit;font-weight:800;font-size:17px;border:2px solid #e3dccb;background:#fff;border-radius:12px;padding:5px 14px;cursor:pointer}',
    '#gqo .q{font-size:28px;font-weight:800;line-height:1.55;margin:4px 0 10px}',
    '#gqo .os{display:grid;grid-template-columns:1fr 1fr;gap:10px}#gqo .os.one{grid-template-columns:1fr}',
    '#gqo .o{display:flex;align-items:center;gap:10px;text-align:start;font:inherit;font-weight:700;font-size:23px;padding:10px 14px;border-radius:16px;border:2.5px solid #e3dccb;background:#fff;cursor:pointer;color:inherit;line-height:1.35}',
    '#gqo .o i{font-style:normal;display:grid;place-items:center;min-width:38px;height:38px;border-radius:50%;background:#efe7ff;color:#6a3fd0;font-weight:800}',
    '#gqo .o.ok{border-color:#2e8b57;background:#dcf3e5}#gqo .o.no{border-color:#c0392b;background:#fbe0e1}',
    '#gqo .fb{margin-top:10px;padding:10px 14px;border-radius:14px;font-weight:700;font-size:20px;display:none}#gqo .fb.on{display:block}#gqo .fb.ok{background:#dcf3e5;color:#1f6b42}#gqo .fb.no{background:#fbe0e1;color:#8e2a20}',
    '#gqo .nav{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:10px}#gqo .nav .c{font-weight:800;color:#6b6480;font-size:17px}#gqo .nav .sp{flex:1}',
    '#gqo .nav button.nx{background:#6a3fd0;border-color:#6a3fd0;color:#fff}',
    '#gqo .mt h3{margin:0 0 8px;font-size:20px}#gqo .mi{margin-bottom:10px}#gqo .mi div{font-weight:700;font-size:15px;line-height:1.4;margin-bottom:4px}',
    '#gqo .bar{height:14px;border-radius:99px;background:#ece7dc;overflow:hidden}#gqo .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e2a43a,#2e8b57);transition:width .5s}',
    '#gqo .mi small{font-weight:700;color:#7a7390}#gqo .mi small.ok{color:#2e8b57}#gqo .mi small.no{color:#c0392b}',
    '#gqo .rst{margin-top:auto;font:inherit;font-weight:700;font-size:14px;border:1.5px solid #e3dccb;background:#fff;border-radius:10px;padding:5px 10px;cursor:pointer}',
    '#gqo .mt{overflow:auto}',
    '#gqo .crit{font-size:16px;font-weight:700;color:#7a5a10;background:#fff4d6;border:1.5px dashed #e2a43a;border-radius:12px;padding:5px 10px;margin-top:6px}',
    '#gqo .rs{font-size:20px;font-weight:700;line-height:1.6;padding:10px 14px;border-radius:14px;margin-bottom:8px;background:#f4f1ea}#gqo .rs.ok{background:#dcf3e5;color:#1f6b42}#gqo .rs.no{background:#fbe0e1;color:#8e2a20}',
    '#gqo .qa{overflow:auto;min-height:0;flex:1 1 auto}',
    '#gqo .stu{flex-wrap:nowrap;padding:4px 10px;font-size:16px}#gqo .stu>span{white-space:nowrap}#gqo .stu select{width:auto;max-width:9em;flex:0 0 auto}#gqo .stu b.nm{font-size:23px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#gqo .stu button{white-space:nowrap}',
    '#gqo .crit{padding:4px 10px;font-size:15px}#gqo .gt{margin-bottom:4px}',
    '@media (max-width:820px){#gqo .bd{grid-template-columns:1fr}#gqo .mt{display:none}}'
  ].join('\n');
  var css = D.createElement('style'); css.textContent = CSS.split('\n').filter(function (l) { return l.indexOf('.gqb') === 0; }).join('\n'); D.head.appendChild(css);
  var MODALCSS = CSS.split('\n').filter(function (l) { return l.indexOf('.gqb') !== 0; }).join('\n');

  /* ---- اختيار درس الملف ---- */
  function pickBank() {
    if (banks.length < 2) return 0;
    var t = (D.title + ' ' + ($$('header,h1,.lesson-name,.eyebrow').filter(function (e) { return e.offsetParent; }).map(function (e) { return e.textContent; }).join(' '))).replace(/\s+/g, ' ');
    for (var i = 0; i < banks.length; i++) { var m = banks[i].match || banks[i].title; if (m && t.indexOf(m) >= 0) return i; }
    /* لا عنوان يميّز الدرس: يُختار بنك الدرس الذي تنتمي إليه مفردات الشريحة الحالية */
    var el = window.AUTOZOOM && D.querySelector(window.AUTOZOOM.target);
    if (el) {
      if (!VOC) VOC = banks.map(function (b) { var o = {}; [].concat(b.goals || [], (b.qs || []).map(function (q) { return q.q + ' ' + (q.o ? q.o.join(' ') : '') + ' ' + (q.x || ''); })).forEach(function (t) { wds(t).forEach(function (w) { o[w] = 1; }); }); return o; });
      var sc = banks.map(function () { return 0; }), seen = {};
      wds(el.textContent).forEach(function (w) {
        if (seen[w]) return; seen[w] = 1;
        var hit = VOC.map(function (v) { return v[w] ? 1 : 0; }), k = hit.reduce(function (a, c) { return a + c; }, 0);
        if (k === 1) sc[hit.indexOf(1)]++;
      });
      var best = 0; sc.forEach(function (v, i) { if (v > sc[best]) best = i; });
      var sorted = sc.slice().sort(function (a, c) { return c - a; });
      /* ثبات: لا يتبدّل الدرس المختار إلا بدليل قوي (حتى لا تقفز شريحة مشتركة المفردات إلى بنك الدرس الآخر) */
      var strong = sorted[0] >= 3 && sorted[0] >= sorted[1] * 1.5;
      if (lastPick >= 0 && best !== lastPick) strong = sorted[0] >= 6 && sc[best] >= sc[lastPick] * 3;
      if (strong) { lastPick = best; return best; }
      if (lastPick >= 0) return lastPick;
    }
    return Math.min(load('gq-bank-' + location.pathname, 0), banks.length - 1);
  }
  var VOC = null, lastPick = -1;
  function wds(t) {
    return String(t || '').replace(/<[^>]+>/g, ' ').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[^\u0621-\u064Aa-zA-Z]+/g, ' ').split(' ').map(function (w) { return w.replace(/^(وال|بال|فال|لل|ال)/, ''); }).filter(function (w) { return w.length >= 4; });
  }
  var bi = 0, gsel = 0;
  function bank() { return banks[bi]; }
  function sk() { return 'goalq-' + (bank().key || bank().id || location.pathname + bi); }
  function stats() { return load(sk(), {}); }

  /* ---- كشف الفصل الموحّد ---- */
  function roster() { var s = load('durus-classes', null); return s && s.classes ? s : null; }
  function classes() {
    var r = roster(); if (!r) return [];
    var g = G.grade ? kz(G.grade) : null;
    return Object.keys(r.classes).filter(function (k) { return (!g || kz(k).split('/').pop() === g) && (r.classes[k] || []).length; }).sort(function (a, b) { return kz(a) < kz(b) ? -1 : 1; });
  }
  function lbl(k) { var p = kz(k).split('/'); return 'الفصل ' + (p.length === 2 ? p[0] + '/' + p[1] : kz(k)); }

  var O = null, used = {};
  /* ---- كل جزء من النافذة يتسع لمكانه: لا نزول ولا صعود داخل النافذة ---- */
  function fitBox(el, minZ) {
    if (!el) return; var kids = Array.prototype.slice.call(el.children);
    kids.forEach(function (c) { c.style.zoom = ''; });
    var z = 1, n = 0;
    (function step() {
      requestAnimationFrame(function () {
        if (!el.isConnected || !el.clientHeight) return;
        var need = el.scrollHeight, have = el.clientHeight;
        if (need <= have + 2 || z <= minZ || n++ > 8) return;
        z = Math.max(minZ, z * Math.min(0.97, have / need));
        kids.forEach(function (c) { c.style.zoom = z.toFixed(3); }); step();
      });
    })();
  }
  var fitT = 0;
  function fitAll() { clearTimeout(fitT); fitT = setTimeout(function () { if (!O || !O.classList.contains('on')) return; fitBox(O.querySelector('.qa'), 0.66); fitBox(O.querySelector('.mt'), 0.6); }, 30); }
  window.addEventListener('resize', fitAll);
  function build() {
    var host = D.createElement('div'); host.id = 'gqhost'; D.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    root.innerHTML = '<style>:host{all:initial}#gqo,#gqo *{box-sizing:border-box;font-family:inherit}\n' + MODALCSS + '</style><div id="gqo"></div>';
    O = root.querySelector('#gqo'); O.style.fontFamily = getComputedStyle(D.body).fontFamily;
    try { new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType !== 1) t = t.parentNode; if (t && t.closest && t.closest('.stu')) continue; if (ms[i].type === 'childList' || (ms[i].attributeName === 'class' && (ms[i].target === O || (t.classList && t.classList.contains('fb'))))) { fitAll(); return; } } }).observe(O, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) { }
    O.innerHTML = '<div class="box"><div class="hd"><h2>🧠 تحقّق من فهمك</h2><span class="bk"></span><span class="sp"></span><button type="button" class="x">إغلاق ✕</button></div><div class="tabs"></div><div class="bd"><div class="pane qp"><div class="gt"></div><div class="stu"></div><div class="qa"></div><div class="nav"><button type="button" class="pv">→ السابق</button><span class="c"></span><span class="sp"></span><button type="button" class="nx">التالي ←</button></div></div><div class="pane mt"></div></div></div>';
    $('.x', O).onclick = close;
    O.addEventListener('click', function (e) { if (e.target === O) close(); });
    D.addEventListener('keydown', function (e) { if (O.classList.contains('on') && e.key === 'Escape') close(); }, true);
    ['keydown', 'keyup', 'wheel', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click'].forEach(function (ev) { O.addEventListener(ev, function (e) { e.stopPropagation(); }, false); });
  }
  function close() { O.classList.remove('on'); }

  function tabs() {
    var b = bank(), h = '';
    if (banks.length > 1) h += banks.map(function (x, i) { return '<button type="button" class="tab' + (i === bi ? ' on' : '') + '" data-b="' + i + '">📘 ' + esc(x.title || ('الدرس ' + n(i + 1))) + '</button>'; }).join('') + '<span style="flex-basis:100%"></span>';
    h += b.goals.map(function (_, i) { var c = b.qs.filter(function (q) { return q.g === i + 1; }).length; return '<button type="button" class="tab' + (gsel === i + 1 ? ' on' : '') + '" data-g="' + (i + 1) + '"' + (c ? '' : ' disabled style="opacity:.4"') + '>الهدف ' + n(i + 1) + '</button>'; }).join('');
    h += '<button type="button" class="tab' + (gsel === 0 ? ' on' : '') + '" data-g="0">🎯 قياس جميع الأهداف</button>';
    var T = $('.tabs', O); T.innerHTML = h;
    $$('[data-b]', T).forEach(function (x) { x.onclick = function () { bi = +x.dataset.b; store('gq-bank-' + location.pathname, bi); gsel = 1; run(); }; });
    $$('[data-g]', T).forEach(function (x) { x.onclick = function () { gsel = +x.dataset.g; run(); }; });
  }

  function meter() {
    var b = bank(), st = stats(), M = $('.mt', O);
    M.innerHTML = '<h3>📊 مؤشر تحقق الأهداف</h3>' + b.goals.map(function (g, i) {
      var m = st[i + 1], p = m && m[1] ? Math.round(m[0] / m[1] * 100) : 0;
      return '<div class="mi"><div><b style="color:#6a3fd0">الهدف ' + n(i + 1) + ':</b> ' + esc(g) + '</div><div class="bar"><i style="width:' + p + '%"></i></div><small class="' + (m ? (p >= 75 ? 'ok' : 'no') : '') + '">' + (m ? n(p) + '٪ · ' + n(m[0]) + ' من ' + n(m[1]) + (p >= 75 ? ' · تحقق ✔' : ' · يحتاج دعمًا') : 'لم يُقس بعد') + '</small></div>';
    }).join('') + '<button type="button" class="rst">↺ تصفير المؤشر لفصل جديد</button>';
    $('.rst', M).onclick = function () { store(sk(), {}); meter(); };
  }

  var who = '';
  function stuBar() {
    who = '';
    var el = $('.stu', O), ks = classes();
    if (!ks.length) { el.style.display = 'none'; return function () { }; }
    var cur = load('gq-cls-' + (G.grade || ''), ks[0]); if (ks.indexOf(cur) < 0) cur = ks[0];
    el.style.display = ''; el.setAttribute('data-prt-off', '');   // اختيار الاسم لا يُحسب مشاركة: تُحسب بعد الإجابة الصحيحة واعتماد المعلم
    el.innerHTML = '<span>🎲 من يجيب؟</span><select>' + ks.map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + lbl(k) + '</option>'; }).join('') + '</select><b class="nm">—</b><button type="button">🎲 طالب آخر</button>';
    var nm = $('.nm', el);
    function spin() { who = ''; var vis = O && O.isConnected && O.getClientRects().length; if (vis && window.durusSpinWait) window.durusSpinWait(run); else run(); }
    function run() {
      var list = (roster().classes[cur] || []).slice(); if (!list.length) return;
      var left = list.filter(function (x) { return !used[cur + '|' + x]; }); if (!left.length) { used = {}; left = list; }
      var pick = left[Math.floor(Math.random() * left.length)], t = 0;
      var F = window.durusFocus && window.durusFocus(cur, list); if (F) { pick = F.pick; list = F.show; }   // الأقل مشاركة أولًا، ويُستبعد من أكمل ١٠
      var iv = setInterval(function () { nm.textContent = list[Math.floor(Math.random() * list.length)]; if (++t > 12) { clearInterval(iv); nm.textContent = pick; used[cur + '|' + pick] = 1; who = pick; } }, 55);
    }
    $('select', el).onchange = function () { cur = this.value; store('gq-cls-' + (G.grade || ''), cur); spin(); };
    $('button', el).onclick = spin;
    return spin;
  }

  function run() {
    tabs(); meter(); $('.qp > .nav', O).style.display = '';
    var b = bank(), qs;
    var lg = [];
    if (NONE) qs = [];
    else if (LIST) { qs = shuffle(LIST.slice()); qs.forEach(function (q) { if (lg.indexOf(q.g) < 0) lg.push(q.g); }); lg.sort(function (a, c) { return a - c; }); }
    else if (gsel) qs = shuffle(b.qs.filter(function (q) { return q.g === gsel; }));
    else { qs = []; b.goals.forEach(function (_, i) { shuffle(b.qs.filter(function (q) { return q.g === i + 1; })).slice(0, 2).forEach(function (q) { qs.push(q); }); }); }
    $('.gt', O).innerHTML = NONE ? '🎯 هذه الشريحة بلا أسئلة تحقّق<div class="crit"></div>' : (LIST ? '🎯 أسئلة هذه الشريحة — ' + (lg.length === 1 ? 'الهدف ' + n(lg[0]) + ': ' + esc(b.goals[lg[0] - 1] || '') : (lg.length === 2 ? 'الهدفان ' : 'الأهداف ') + lg.map(n).join(' و')) : gsel ? '🎯 الهدف ' + n(gsel) + ': ' + esc(b.goals[gsel - 1]) : '🎯 قياس جميع الأهداف: سؤالان لكل هدف') + '<div class="crit"></div>';
    var spin = stuBar(), k = 0, res = {};
    $('.crit', O).textContent = '✔ كيف تتأكد أنك حققت ' + (LIST || gsel ? 'الهدف؟ أجب إجابة صحيحة عن ' + n(Math.ceil(qs.length * 0.75)) + ' من ' + n(qs.length) + (qs.length === 1 ? ' سؤال' : qs.length === 2 ? ' سؤالين' : ' أسئلة') : 'كل هدف؟ أجب إجابة صحيحة عن سؤاليه كليهما') + ' (٧٥٪ فأكثر)، وتظهر لك النتيجة في آخر الأسئلة.';
    function draw() {
      var q = qs[k]; if (!q) { $('.qa', O).innerHTML = '<p class="q">' + (NONE ? 'أسئلة «تحقّق من فهمك» تظهر في شرائح الشرح، وكل شريحة تعرض أسئلة الجزء الذي تشرحه فقط.' : 'لا توجد أسئلة لهذا الهدف.') + '</p>'; if (NONE) { $('.qp > .nav', O).style.display = 'none'; $('.crit', O).style.display = 'none'; } return; }
      var idx = shuffle(q.o.map(function (_, i) { return i; })), tf = q.o.length === 2;
      var one = tf ? false : q.o.some(function (o) { return String(o).replace(/<[^>]+>/g, '').length > 40; });
      $('.qa', O).innerHTML = (gsel || LIST ? '' : '<div class="gt" style="color:#a8741c">الهدف ' + n(q.g) + '</div>') + '<div class="q">' + q.q + '</div><div class="os' + (one ? ' one' : '') + '">' + idx.map(function (i, j) { return '<button type="button" class="o" data-i="' + i + '"><i>' + LT[j] + '</i><span>' + q.o[i] + '</span></button>'; }).join('') + '</div><div class="fb"></div>';
      var os = $('.os', O), fb = $('.fb', O), done = false;
      $$('.o', O).forEach(function (bt) {
        bt.onclick = function () {
          if (done) return; done = true;
          var ok = +bt.dataset.i === q.a; bt.classList.add(ok ? 'ok' : 'no');
          if (!ok) $$('.o', O).forEach(function (c) { if (+c.dataset.i === q.a) c.classList.add('ok'); });
          fb.className = 'fb on ' + (ok ? 'ok' : 'no'); fb.innerHTML = (ok ? '✔ إجابة صحيحة. ' : '✗ الإجابة الصحيحة: ' + q.o[q.a] + '. ') + (q.x || '');
          if (who && window.durusAnswer) window.durusAnswer(fb, who, ok);
          res[k] = { g: q.g, ok: ok };
          var st = stats(), m = st[q.g] || [0, 0]; m[1]++; if (ok) m[0]++; st[q.g] = m; store(sk(), st); meter();
          try { if (window.E && E.sfx) E.sfx(ok ? 'ok' : 'no'); } catch (e) { }
        };
      });
      $('.c', O).textContent = 'السؤال ' + n(k + 1) + ' من ' + n(qs.length);
      $('.pv', O).disabled = k === 0; $('.nx', O).textContent = k < qs.length - 1 ? 'التالي ←' : 'إنهاء ✔';
      spin();
    }
    function result() {
      var per = {}; Object.keys(res).forEach(function (i) { var r = res[i], m = per[r.g] || [0, 0]; m[1]++; if (r.ok) m[0]++; per[r.g] = m; });
      var gs = Object.keys(per).map(Number).sort(function (a, c) { return a - c; });
      var h = '<div class="q">📋 النتيجة</div>';
      if (!gs.length) h += '<p class="rs">لم تُجب عن أي سؤال بعد.</p>';
      gs.forEach(function (g) {
        var m = per[g], p = Math.round(m[0] / m[1] * 100), ok = p >= 75;
        h += '<div class="rs ' + (ok ? 'ok' : 'no') + '"><b>الهدف ' + n(g) + ':</b> ' + esc(b.goals[g - 1]) + '<br>' + n(m[0]) + ' صحيحة من ' + n(m[1]) + ' (' + n(p) + '٪) — ' + (ok ? '✔ تحقق الهدف' : '✗ لم يتحقق بعد: راجع الشريحة التي تشرحه ثم أعد المحاولة') + '</div>';
      });
      h += '<div class="nav rnav"><button type="button" class="again">↺ أعد الأسئلة</button><span class="sp"></span><button type="button" class="nx2">إغلاق ✕</button></div>';
      $('.qa', O).innerHTML = h; $('.qp > .nav', O).style.display = 'none';
      $('.again', O).onclick = function () { $('.qp > .nav', O).style.display = ''; run(); };
      $('.nx2', O).onclick = function () { $('.qp > .nav', O).style.display = ''; close(); };
    }
    $('.nx', O).onclick = function () { if (k < qs.length - 1) { k++; draw(); } else result(); };
    $('.pv', O).onclick = function () { if (k > 0) { k--; draw(); } };
    draw();
  }

  function ensure() { if (G.build && !G._built) { var b = G.build(); if (b && b.goals && b.goals.length) banks = [b]; G._built = 1; } }
  var LIST = null;
  var NONE = false;
  function open(g, list, strict) {
    LIST = Array.isArray(list) && list.length ? list : null; NONE = !!strict && !LIST;
    ensure(); if (!banks[0] || !banks[0].goals) return;
    if (!O) build();
    var nb = pickBank(); if (nb !== bi) { bi = nb; gsel = 0; }
    if (typeof g !== 'number') g = window.__slideGoal;
    if (g === 0) gsel = 0;
    if (typeof g === 'number' && g >= 1 && g <= bank().goals.length && bank().qs.some(function (q) { return q.g === g; })) gsel = g;
    if (O) $('.qp > .nav', O).style.display = '';
    if (gsel > bank().goals.length) gsel = 0;
    O.classList.add('on'); run();
  }
  window.gqOpen = open;
  window.gqBank = function () { ensure(); return banks[pickBank()]; };

  /* ---- الزر في شريط أدوات الدرس ---- */
  function mount() {
    ensure(); if (!banks[0] || !banks[0].goals || !banks[0].qs || !banks[0].qs.length) return true;
    var sels = (G.mount ? [G.mount] : []).concat(['#ctl', '.ctl', 'header.top', '.foot', 'footer.nav']);
    for (var i = 0; i < sels.length; i++) {
      var m = $(sels[i]); if (!m || !m.offsetParent && getComputedStyle(m).position !== 'fixed') continue;
      if ($('.gqb', m)) return true;
      var b = D.createElement('button'); b.type = 'button'; b.className = 'gqb'; b.textContent = '🧠 تحقّق من فهمك';
      b.onclick = function (e) { e.stopPropagation(); if (window.slideGoal) { if (window.__slideGoal === 0) open(0); else open(window.__slideGoal, window.__slideQs || [], true); } else open(); };
      var ref = G.mountBefore ? $(G.mountBefore, m) : null;
      if (ref) ref.parentNode.insertBefore(b, ref); else if (G.mountFirst) m.insertBefore(b, m.firstChild); else m.appendChild(b);
      return true;
    }
    return false;
  }
  (function wait(k) { if (!mount() && k < 150) setTimeout(function () { wait(k + 1); }, 200); })(0);
  /* بعض المحركات تعيد بناء الشريط: أعد تركيب الزر عند الحاجة */
  setInterval(mount, 1500);
})();
