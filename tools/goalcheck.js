/* goalcheck.js — «تحقّق من فهمك» و«التقويم الختامي: هل تحققت الأهداف؟» لدروس محرك المحطات (K)
   بالطريقة نفسها المتبعة في دروس الفصلين الخامس والسادس (الأول المتوسط):
   • زر «✔ تحقّق من فهمك» في رأس كل محطة: أسئلة مرتبطة بهدف المحطة، مع «من يجيب؟» من كشف الفصل.
   • محطة تقويم ختامي بأسئلة كل هدف ومؤشر لنسبة تحقق كل هدف (٧٥٪ فأكثر = تحقق).
   يُحمَّل بعد المحرك وقبل ملف الدرس، ويقرأ الأسئلة من window.GOALQ. */
(function () {
  "use strict";
  var Q = window.GOALQ, K = window.K;
  if (!Q || !K || !K.def || window.__goalcheck) return; window.__goalcheck = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩', L = 'أبجد';
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function kz(k) { return String(k == null ? '' : k).replace(/\s/g, '').replace(/\d/g, function (d) { return AR[d]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SK = 'goalq-' + (Q.key || location.pathname);
  var ST = (function () { try { return JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) { return {}; } })();
  function save() { try { localStorage.setItem(SK, JSON.stringify(ST)); } catch (e) { } }
  function sfx(ok) { try { var S = K.SFX; if (S) ok ? S.correct() : S.wrong(); } catch (e) { } }

  var css = D.createElement('style');
  css.textContent = [
    '.gq-stage .gq-q{font-size:1.75rem!important;line-height:1.5}.gq-stage .gq-o{font-size:1.5rem!important;padding:14px 16px!important}.gq-stage .gq-top{font-size:1.2rem}.gq-stage .gq-stu b.nm{font-size:1.6rem}.gq-stage h3{font-size:1.45rem!important}',
    '#l4b .tool{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px}#l4b .tool span{font-size:1rem;white-space:nowrap}',
    '.gq-btn{display:inline-flex;align-items:center;gap:6px;margin:10px 10px 0 0;padding:8px 18px;border-radius:999px;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:1.15rem;background:#e2a43a;color:#2b1d05;box-shadow:0 3px 0 #a8741c}',
    '.gq-btn:hover{filter:brightness(1.05)}',
    '.kgoal{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0 0;padding:5px 6px 5px 14px;border-radius:14px;background:#fff6d8;border:2.5px solid #e2a43a;color:#4a3205;font-weight:800;font-size:1.1rem;line-height:1.45;width:max-content;max-width:100%;box-sizing:border-box}',
    '.kgoal .kgl{color:#8a5a00}.kgoal .kgt{flex:1 1 280px;min-width:0}.kgoal .gq-btn{margin:0;background:#6a3fd0;color:#fff;box-shadow:0 3px 0 #45278f;font-size:1.05rem;padding:6px 16px}',
    '.kcrit{margin-top:8px;font-weight:700;color:#7a5a10;background:#fff4d6;border:1.5px dashed #e2a43a;border-radius:12px;padding:6px 12px}',
    '.kres{font-size:1.4rem;font-weight:800;padding:14px 16px;border-radius:14px;line-height:1.6}.kres.ok{background:#dcf3e5;color:#1f6b42}.kres.no{background:#fbe0e1;color:#8e2a20}',
    '.gq-wrap{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:14px;align-items:start}',
    '@media (max-width:900px){.gq-wrap{grid-template-columns:1fr}}',
    '.gq-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}',
    '.gq-gb{background:var(--accent,#be185d);color:#fff;border-radius:10px;padding:3px 12px;font-weight:800}',
    '.gq-cnt{color:var(--muted,#64748b);font-weight:700}.gq-sp{flex:1}',
    '.gq-nav{border:1.5px solid var(--line,#d9dee8);background:var(--surface,#fff);border-radius:12px;padding:6px 16px;font:inherit;font-weight:800;font-size:1.1rem;cursor:pointer}',
    '.gq-stu{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;background:#fff7e0;border:2px solid #f0d58a;border-radius:12px;padding:4px 10px;margin-bottom:8px;font-size:.95rem}.gq-stu>span{white-space:nowrap}.gq-stu .gq-nav{white-space:nowrap;padding:4px 10px}',
    '.gq-stu select{font:inherit;font-weight:700;border-radius:10px;padding:2px 6px;border:1.5px solid #e0c46e;background:#fff;width:auto!important;max-width:9em;flex:0 0 auto;margin:0!important}',
    '.gq-stu b.nm{font-size:1.3rem;color:#1f4e79;flex:1 1 auto;min-width:0;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gq-stu b.nm.spin{opacity:.6}',
    '.gq-q{font-size:1.45rem;font-weight:800;line-height:1.6;margin:4px 0 12px}',
    '.gq-os{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gq-os.one{grid-template-columns:1fr}',
    '.gq-o{display:flex;align-items:center;gap:10px;text-align:start;font:inherit;font-weight:700;font-size:1.2rem;padding:12px 14px;border-radius:14px;border:2px solid var(--line,#d9dee8);background:var(--surface,#fff);cursor:pointer;color:inherit}',
    '.gq-o i{font-style:normal;display:flex;align-items:center;justify-content:center;flex:0 0 auto;width:1.75em;height:1.75em;box-sizing:border-box;line-height:1;border-radius:50%;background:var(--accent,#be185d);color:#fff;font-weight:800}.gq-o i u{text-decoration:none;position:relative;display:block}',
    '.gq-o.ok{border-color:#2e8b57;background:#dcf3e5}.gq-o.no{border-color:#c0392b;background:#fbe0e1}.gq-os.done .gq-o{cursor:default}',
    '.gq-x{margin-top:12px;padding:10px 14px;border-radius:12px;font-weight:700;font-size:1.1rem;display:none}.gq-x.on{display:block}.gq-x.ok{background:#dcf3e5;color:#1f6b42}.gq-x.no{background:#fbe0e1;color:#8e2a20}',
    '.gq-m h3{margin:0 0 10px}.gq-mi{margin-bottom:12px}.gq-mi div{font-weight:700;line-height:1.4;margin-bottom:4px}',
    '.gq-bar{height:14px;border-radius:99px;background:#e9edf3;overflow:hidden}.gq-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e2a43a,#2e8b57);transition:width .5s}',
    '.gq-mi small{color:var(--muted,#64748b);font-weight:700}.gq-mi small.ok{color:#2e8b57}.gq-mi small.no{color:#c0392b}',
    '.gq-hd{display:flex;align-items:center;gap:10px}.gq-hd h2{margin:0}',
    '#modal:has(.gq-hd){place-items:start center;padding-top:10px}#modal>.card:has(.gq-hd){width:min(940px,100%);max-height:calc(100vh - 112px)}#modal .kcrit{padding:6px 12px!important;margin:6px 0!important;font-size:1rem!important}'
  ].join('\n');
  D.head.appendChild(css);

  /* ---- كشف الطلاب الموحّد (durus-classes) ---- */
  function roster() { try { var s = JSON.parse(localStorage.getItem('durus-classes') || 'null'); return s && s.classes ? s : null; } catch (e) { return null; } }
  function classes() {
    var r = roster(); if (!r) return [];
    var g = Q.grade ? kz(Q.grade) : null;
    return Object.keys(r.classes).filter(function (k) { var z = kz(k); return (!g || z.split('/').pop() === g) && (r.classes[k] || []).length; })
      .sort(function (a, b) { return kz(a) < kz(b) ? -1 : 1; });
  }
  function lbl(k) { var p = kz(k).split('/'); return 'الفصل ' + (p.length === 2 ? p[0] + '/' + p[1] : kz(k)); }
  function stuBar(el) {
    var ks = classes(); if (!ks.length) { el.innerHTML = ''; el.style.display = 'none'; return { spin: function () { }, who: function () { return ''; } }; }
    var cur = localStorage.getItem(SK + '-cls'); if (ks.indexOf(cur) < 0) cur = ks[0];
    el.style.display = '';
    el.innerHTML = '<span>🎲 من يجيب؟</span><select>' + ks.map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + lbl(k) + '</option>'; }).join('') + '</select><b class="nm">—</b><button type="button" class="gq-nav">🎲 طالب آخر</button>';
    var nm = $('.nm', el), used = {}, who = '';
    /* اختيار الاسم لا يُحسب مشاركة: تُحسب بعد الإجابة الصحيحة واعتماد المعلم */
    el.setAttribute('data-prt-off', '');
    function spin() { who = ''; (window.durusSpinWait || function (f) { f(); })(run); }
    function run() {
      var list = (roster().classes[cur] || []).slice(); if (!list.length) return;
      var left = list.filter(function (x) { return !used[cur + '|' + x]; }); if (!left.length) { used = {}; left = list; }
      var pick = left[Math.floor(Math.random() * left.length)], t = 0; nm.classList.add('spin');
      var F = window.durusFocus && window.durusFocus(cur, list); if (F) { pick = F.pick; list = F.show; }   // الأقل مشاركة أولًا، ويُستبعد من أكمل ١٠
      var iv = setInterval(function () { nm.textContent = list[Math.floor(Math.random() * list.length)]; if (++t > 12) { clearInterval(iv); nm.textContent = pick; used[cur + '|' + pick] = 1; who = pick; nm.classList.remove('spin');  } }, 60);
    }
    $('select', el).onchange = function () { cur = this.value; try { localStorage.setItem(SK + '-cls', cur); } catch (e) { } spin(); };
    $('button', el).onclick = spin;
    return { spin: spin, who: function () { return who; } };
  }

  /* ---- النافذة تتسع للشاشة دائمًا: لا نزول ولا صعود ---- */
  function fitModal(box) {
    var card = box && box.closest && box.closest('#modal > .card'); if (!card) return;
    var body = card.querySelector('#modalBody') || card; body.style.zoom = '';
    var z = 1, tries = 0;
    (function step() {
      requestAnimationFrame(function () {
        var need = card.scrollHeight, have = card.clientHeight;
        if (need <= have + 2 || z <= 0.7 || tries++ > 6) return;
        z = Math.max(0.7, z * Math.min(0.97, (have - 4) / need)); body.style.zoom = z.toFixed(3); step();
      });
    })();
  }
  /* الحروف العربية تختلف ارتفاعًا ونزولًا: يُقاس كل حرف ويوضع في وسط دائرته تمامًا */
  var mctx = null;
  function midLetters(box) {
    var go = function () {
      try {
        mctx = mctx || D.createElement('canvas').getContext('2d');
        $$('.gq-o i u', box).forEach(function (u) {
          mctx.font = '800 100px ' + getComputedStyle(u).fontFamily; var m = mctx.measureText(u.textContent);
          u.style.top = (-((m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)) / 200).toFixed(3) + 'em';
        });
      } catch (e) { }
    };
    go(); try { D.fonts.load('800 100px ' + getComputedStyle($('.gq-o', box)).fontFamily, 'أبجد').then(go, go); } catch (e) { } setTimeout(go, 1500);
  }
  /* ---- عرض سؤال واحد ---- */
  function render(box, q, after) {
    var idx = shuffle(q.o.map(function (_, i) { return i; }));
    var one = q.o.some(function (o) { return o.length > 42; }) || q.o.length < 3;
    box.innerHTML = '<div class="gq-q">' + q.q + '</div><div class="gq-os' + (one ? ' one' : '') + '">' + idx.map(function (i, j) { return '<button type="button" class="gq-o" data-i="' + i + '"><i><u>' + (q.o.length === 2 && /^(صح|خطأ)$/.test(q.o[0]) ? (j ? 'ب' : 'أ') : L[j]) + '</u></i><span>' + q.o[i] + '</span></button>'; }).join('') + '</div><div class="gq-x"></div>';
    var os = $('.gq-os', box), x = $('.gq-x', box);
    midLetters(box);
    $$('.gq-o', box).forEach(function (b) {
      b.onclick = function () {
        if (os.classList.contains('done')) return; os.classList.add('done');
        var ok = +b.dataset.i === q.a; b.classList.add(ok ? 'ok' : 'no');
        if (!ok) $$('.gq-o', box).forEach(function (c) { if (+c.dataset.i === q.a) c.classList.add('ok'); });
        x.className = 'gq-x on ' + (ok ? 'ok' : 'no'); x.innerHTML = (ok ? '✔ إجابة صحيحة. ' : '✗ الإجابة الصحيحة: ' + q.o[q.a] + '. ') + (q.x || '');
        var m = ST[q.g] || [0, 0]; m[1]++; if (ok) m[0]++; ST[q.g] = m; save(); sfx(ok);
        after && after(ok); fitModal(box);
      };
    });
  }

  function meterHTML() {
    return '<div class="gq-m"><h3>📊 مؤشر تحقق الأهداف</h3>' + Q.goals.map(function (g, i) {
      return '<div class="gq-mi"><div><b style="color:var(--accent,#be185d)">الهدف ' + n(i + 1) + ':</b> ' + g + '</div><div class="gq-bar"><i data-m="' + (i + 1) + '"></i></div><small data-mt="' + (i + 1) + '">لم يُقس بعد</small></div>';
    }).join('') + '<button type="button" class="gq-nav" data-rst style="margin-top:6px;font-size:.95rem">↺ تصفير المؤشر لفصل جديد</button></div>';
  }
  function meter(root) {
    Q.goals.forEach(function (_, i) {
      var m = ST[i + 1], p = m && m[1] ? Math.round(m[0] / m[1] * 100) : 0, bar = $('[data-m="' + (i + 1) + '"]', root), t = $('[data-mt="' + (i + 1) + '"]', root);
      if (!bar) return; bar.style.width = p + '%';
      t.className = m ? (p >= 75 ? 'ok' : 'no') : '';
      t.textContent = m ? n(p) + '٪ · ' + n(m[0]) + ' صحيحة من ' + n(m[1]) + (p >= 75 ? ' · تحقق ✔' : ' · يحتاج دعمًا') : 'لم يُقس بعد';
    });
  }

  /* ---- مجموعة أسئلة: داخل المحطة أو في نافذة ---- */
  function runner(box, qs, opts) {
    opts = opts || {}; var k = 0;
    box.innerHTML = '<div class="gq-top"><span class="gq-gb" data-g></span><span class="gq-cnt" data-c></span><span class="gq-sp"></span><button type="button" class="gq-nav" data-pv>→ السابق</button><button type="button" class="gq-nav" data-nx>التالي ←</button></div><div class="gq-stu" data-stu></div><div data-q></div>';
    var sb = stuBar($('[data-stu]', box));
    function draw() {
      var q = qs[k]; $('[data-g]', box).textContent = 'الهدف ' + n(q.g); $('[data-c]', box).textContent = 'السؤال ' + n(k + 1) + ' من ' + n(qs.length);
      $('[data-pv]', box).disabled = k === 0; $('[data-nx]', box).textContent = k < qs.length - 1 ? 'التالي ←' : (opts.endTxt || 'إنهاء');
      render($('[data-q]', box), q, function (ok) { var w = sb.who(); if (w && window.durusAnswer) window.durusAnswer($('.gq-x', box), w, ok); opts.onAnswer && opts.onAnswer(ok, q); });
      sb.spin(); fitModal(box);
    }
    $('[data-nx]', box).onclick = function () { if (k < qs.length - 1) { k++; draw(); } else if (opts.onEnd) opts.onEnd(); };
    $('[data-pv]', box).onclick = function () { if (k > 0) { k--; draw(); } };
    draw();
  }

  function byGoals(gs) {
    var out = []; Q.qs.forEach(function (q) { if (!gs || gs.indexOf(q.g) >= 0) out.push(q); }); return out;
  }
  /* ---- ربط كل سؤال بمحتوى المحطة التي شُرح فيها (لا يظهر سؤال عن جزء لم يُشرح في المحطة) ---- */
  var STOP = ' من في على الى عن ان او ما لا هل كل التي الذي الذين هذه هذا ذلك تلك مع عند بين ثم قد كان كانت تكون يكون هو هي هم لها له لماذا كيف اي ايّ اذا لان لذا مثل غير او ام بعد قبل حتى عندما كلما نفس نفسها نفسه فقط ايضا جدا اكثر اقل ';
  function normA(t) { return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }); }
  function stem(w) {
    if (/^[0-9]+$/.test(w)) return w;
    w = w.replace(/^(وال|بال|فال|كال|لل)/, '').replace(/^ال(?=...)/, '');
    if (w.length >= 5) w = w.replace(/(ات|ين|ون|يه|ها)$/, '');
    if (w.length >= 4) w = w.replace(/ه$/, '');
    return w;
  }
  function toks(t) { var o = {}; normA(t).split(/[^\u0621-\u064A0-9]+/).forEach(function (w) { if (!w || STOP.indexOf(' ' + w + ' ') >= 0) return; if (!/^[0-9]+$/.test(w) && w.length < 3) return; w = stem(w); if (w.length >= 2 || /^[0-9]+$/.test(w)) o[w] = 1; }); return o; }
  function stText(s) { var c = s.cloneNode(true); $$('.kgoal,.gq-btn,.stgs,script,style', c).forEach(function (x) { x.remove(); }); return c.textContent || ''; }
  var SKIP = { intro: 1, goals: 1, plan: 1, final: 1, gchk: 1, fold: 1, self: 1, ch: 1, starter: 1, sum: 1 };
  function assign() {
    var secs = $$('#stations section.st').filter(function (s) { return !SKIP[s.id.slice(3)] && !/^(x|ev)\d/.test(s.id.slice(3)); });
    var T = {}, df = {}, N = secs.length;
    secs.forEach(function (s) { var t = toks(stText(s)); T[s.id.slice(3)] = t; Object.keys(t).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    var A = {}, tagged = Q.qs.some(function (q) { return q.st; });
    Q.qs.forEach(function (q) {
      if (tagged && !q.st) return;
      if (q.st) { [].concat(q.st).forEach(function (id) { (A[id] = A[id] || []).push(q); }); return; }
      var qt = toks(q.q + ' ' + q.o[q.a] + ' ' + (q.x || '')), sc = {}, best = 0;
      Object.keys(T).forEach(function (id) { var v = 0, c = 0; Object.keys(qt).forEach(function (w) { if (T[id][w]) { var f = Math.log((N + 1) / (df[w] + 0.5)); v += f; if (f > 0.9) c++; } }); sc[id] = c >= 2 ? v : 0; if (sc[id] > best) best = sc[id]; });
      if (best < 2.2) return;
      Object.keys(sc).forEach(function (id) { if (sc[id] >= best * 0.9) (A[id] = A[id] || []).push(q); });
    });
    return A;
  }
  function stationPool(id, gs) {
    /* ربط مراجَع لكل سؤال بمحطته (GOALQ_ST)، ما لم تكن الأسئلة موسومة بمحطاتها داخل البنك */
    var STM = window.GOALQ_ST;
    if (STM && !Q.qs.some(function (q) { return q.st; })) return Q.qs.filter(function (q) { return STM[q.q] === id; });
    var a = assign()[id] || [];
    if (a.some(function (q) { return q.st; })) return a;
    var inG = a.filter(function (q) { return !gs || gs.indexOf(q.g) >= 0; });
    return inG.length ? inG : a;
  }
  function goalsOf(txt) {
    txt = kz(txt || ''); var nums = (txt.match(/[٠-٩]/g) || []).map(function (d) { return AR.indexOf(d); });
    if (!nums.length) return null;
    if (/[–-]/.test(txt) && nums.length === 2) { var a = []; for (var i = nums[0]; i <= nums[1]; i++) a.push(i); return a; }
    return nums;
  }

  /* ---- محطة التقويم الختامي ---- */
  K.def('gchk', {
    n: '🎯 قياس تحقق الأهداف', after: Q.after || 'self', eyebrow: 'التقويم الختامي · أسئلة مرتبطة بأهداف الدرس',
    title: 'التقويم الختامي: هل تحققت الأهداف؟', goal: 'أجب عن أسئلة كل هدف، وراقب مؤشر تحقّقه؛ الهدف الذي لم يتحقق يُعاد شرحه.', plan: 4,
    icon: '<path d="M14 42l16 16 36-36" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    body: '<div class="gq-wrap"><div class="card" data-gq-run></div><div class="card" data-gq-m></div></div>',
    init: function (el) {
      var h = $('.st-head', el);
      if (h) { var b = D.createElement('span'); b.className = 'stgs'; b.style.cssText = 'display:flex;margin:6px 0 0'; b.innerHTML = '<span class="stg">🔢 الرؤوس المرقّمة</span><span class="stg c2">📊 مؤشر تحقق الأهداف</span>'; h.appendChild(b); }
      var mBox = $('[data-gq-m]', el); mBox.innerHTML = meterHTML(); meter(mBox);
      $('[data-rst]', mBox).onclick = function () { ST = {}; save(); meter(D); };
      var qs = []; Q.goals.forEach(function (_, i) { byGoals([i + 1]).forEach(function (q) { if (q.fin !== false) qs.push(q); }); });
      runner($('[data-gq-run]', el), qs, { onAnswer: function () { meter(D); }, endTxt: 'انتهت الأسئلة', onEnd: function () { meter(D); } });
    },
    enter: function () { meter(D); try { K.G.complete('gchk'); } catch (e) { } },
    reset: function () { }, explain: '<p>كل سؤال مرتبط بهدف من أهداف الدرس، ويبيّن المؤشر نسبة الإجابات الصحيحة لكل هدف عند الفصل؛ ٧٥٪ فأكثر يعني أن الهدف تحقق.</p>'
  });

  /* ---- وضع «أسئلة نهاية المرحلة» (Q.stages): لا تظهر الأسئلة داخل شرح المحطة، بل تتجمع في شاشة
         «✔ تحقّق من فهمك» بعد نهاية كل مرحلة (المحطة وما يتبعها من فيديو أو تجربة) ---- */
  var STAGE_OF = {}, STQ = {}, STAGES = [];
  if (Q.stages) {
    var STOPID = /^(sum|self|ev\d*|x\d*|ch|final|gchk|plan|goals|intro|fold|starter)$/;
    var om = K.mcq;
    K.mcq = function (el, q, st, done) {
      if (st && STAGE_OF[st] && !q.fig) {
        (STQ[st] = STQ[st] || []).push({ q: q.q, o: q.o, a: q.a, x: q.why || '', _st: st, _done: done, _in: 1 });
        if (el) {
          el.innerHTML = ''; el.style.display = 'none';
          /* عنوان السؤال المنقول (مثل «قارن») لا يبقى وحده */
          var ph = el.previousElementSibling; if (ph && /^H[2-4]$/.test(ph.tagName) && !el.nextElementSibling && ph.previousElementSibling) ph.style.display = 'none';
          /* بطاقة «سؤال» صارت فارغة: تُخفى كلها حتى لا يبقى عنوان بلا محتوى */
          setTimeout(function () { var c = el.closest && el.closest('.card'); if (!c) return; var t = c.cloneNode(true); $$('h1,h2,h3,h4,[style*="display: none"],[style*="display:none"]', t).forEach(function (x) { x.remove(); });
            if (!t.textContent.trim() && !t.querySelector('img,svg,canvas,video,button,input')) { c.style.display = 'none'; var tw = c.parentElement; if (tw && /\b(two|three)\b/.test(tw.className)) { var vis = Array.prototype.filter.call(tw.children, function (x) { return x.style.display !== 'none'; }); if (vis.length === 1) tw.style.gridTemplateColumns = 'minmax(0,1fr)'; } } }, 0);
        }
        return;
      }
      return om.apply(this, arguments);
    };
    var ob = K.boot;
    K.boot = function (meta) {
      try {
        /* نحاكي ترتيب المحطات النهائي كما يرتبه المحرك (after) لنعرف آخر شاشة في كل مرحلة */
        var L = Object.keys(K.STN).map(function (k) { return K.STN[k]; });
        L.filter(function (d) { return d.after; }).forEach(function (d) { var i = L.indexOf(d); L.splice(i, 1); var j = -1; L.forEach(function (x, k) { if (j < 0 && x.id === d.after) j = k; }); L.splice(j + 1, 0, d); });
        var cur = null;
        L.forEach(function (d) {
          if (/^s\d+$/.test(d.id)) { cur = { id: d.id, d: d, m: [d.id] }; STAGES.push(cur); }
          else if (cur && !STOPID.test(d.id) && !/^gq_/.test(d.id)) cur.m.push(d.id);
          else cur = null;
        });
        STAGES.forEach(function (sg) { sg.m.forEach(function (id) { STAGE_OF[id] = sg; }); });
      } catch (e) { console.error('goalcheck stages', e); }
      var ret = ob.apply(this, arguments);
      /* أسئلة كل مرحلة تُضاف شريحةً أخيرة داخل آخر شاشة في المرحلة (دون شاشات جديدة ودون تغيير شريط المحطات) */
      STAGES.forEach(function (sg) {
        try {
          var last = sg.m[sg.m.length - 1], sec = $('#st-' + last); if (!sec || $('.gq-stage', sec)) return;
          var nm = String(sg.d.n || '').replace(/^\s*\d+\s*·\s*/, '');
          var c = D.createElement('div'); c.className = 'card gq-stage'; c.setAttribute('data-atom', '');
          c.innerHTML = '<h3 style="margin:0 0 6px;color:#5b21b6">✔ تحقّق من فهمك: ' + esc(nm) + '</h3><div data-gq-run></div>';
          var nr = $(':scope > .next-row', sec); if (nr) sec.insertBefore(c, nr); else sec.appendChild(c);
          sg.box = $('[data-gq-run]', c); stageRun(sg);
        } catch (e) { console.error('goalcheck stage card', e); }
      });
      return ret;
    };
  }
  function stageGoal(id) { var tr = $('#planBox tr[data-go="' + id + '"]'), gs = tr && tr.children[2] ? goalsOf(tr.children[2].textContent) : null; return gs && gs.length ? gs[0] : 1; }
  function stageRun(sg) {
    var box = sg.box; if (!box) return; if (sg.built) return; sg.built = 1;
    var qs = [], seen = {}, g0 = stageGoal(sg.id);
    sg.m.forEach(function (id) { (STQ[id] || []).forEach(function (q) { if (seen[q.q]) return; seen[q.q] = 1; q.g = q.g || g0; qs.push(q); }); });
    var pool = []; sg.m.forEach(function (id) { stationPool(id, null).forEach(function (q) { if (!seen[q.q]) { seen[q.q] = 1; pool.push(q); } }); });
    qs = qs.concat(shuffle(pool).slice(0, Math.max(0, 4 - qs.length)));
    if (!qs.length) { box.innerHTML = '<p style="font-size:1.3rem;font-weight:700">لا توجد أسئلة لهذه المرحلة.</p>'; return; }
    var right = 0, done = 0;
    runner(box, qs, { endTxt: 'النتيجة ✔', onAnswer: function (ok, q) {
      done++; if (ok) right++;
      if (q && q._in) { try { if (ok && K.G && K.G.add) K.G.add(10, q._st); } catch (e) { } try { q._done && q._done(ok, ok ? 0 : 2); } catch (e) { } }
    }, onEnd: function () {
      var p = done ? Math.round(right / done * 100) : 0, okk = done && p >= 75;
      box.innerHTML = '<div class="kres ' + (okk ? 'ok' : 'no') + '">' + n(right) + ' صحيحة من ' + n(done || qs.length) + ' (' + n(p) + '٪) — ' + (okk ? '✔ تحققت أهداف هذه المرحلة' : '✗ تحتاج المرحلة مراجعة قبل المتابعة') + '</div><button type="button" class="gq-btn" data-again>↺ أعد أسئلة المرحلة</button>';
      $('[data-again]', box).onclick = function () { sg.built = 0; stageRun(sg); };
    } });
  }

  /* ---- زر «تحقّق من فهمك» في رأس كل محطة (بعد تشغيل الدرس) ---- */
  function addButtons() {
    var rows = $$('#planBox tr[data-go]'); if (!$('#stations section.st')) return false;
    if (!rows.length && !window.__gqWaited) { window.__gqWaited = 1; return false; }
    var map = {}; rows.forEach(function (tr) { var td = tr.children[2]; map[tr.dataset.go] = goalsOf(td ? td.textContent : ''); });
    $$('#stations section.st').forEach(function (s) {
      var id = s.id.slice(3); if (SKIP[id] || /^gq_/.test(id) || $('.gq-btn', s) || $('.gq-note', s)) return;
      var gs = map[id]; if (gs === undefined) { if (rows.length) return; gs = null; } var pool = stationPool(id, gs); if (!pool.length) return;
      var qg = []; pool.forEach(function (q) { if (qg.indexOf(q.g) < 0) qg.push(q.g); }); qg.sort(); if (!gs || pool.some(function (q) { return q.st; }) || qg.some(function (g) { return gs.indexOf(g) < 0; })) gs = qg;
      var h = $('.st-head', s); if (!h) return;
      var some = gs && gs.length < Q.goals.length;
      var chip = D.createElement('div'); chip.className = 'kgoal';
      chip.innerHTML = '<span class="kgl">' + (some ? (gs.length === 1 ? '🎯 هدف المحطة ' + n(gs[0]) + ':' : '🎯 هدفا المحطة ' + gs.map(n).join(' و') + ':') : '🎯 هذه المحطة تخدم أهداف الدرس كلها') + '</span>' + (some ? '<span class="kgt">' + gs.map(function (i) { return Q.goals[i - 1] || ''; }).join(' • ') + '</span>' : '');
      var b = D.createElement('button'); b.type = 'button'; b.className = 'gq-btn'; b.textContent = '🧠 تحقّق من فهمك لهذا الهدف';
      b.onclick = function () {
        var fresh = stationPool(id, gs); if (fresh.length) pool = fresh; var qs = shuffle(pool).slice(0, Math.min(4, pool.length)), right = 0, done = 0;
        K.modal('<div class="gq-hd"><h2>🧠 تحقّق من فهمك</h2><span class="gq-gb">' + (some ? 'الهدف ' + gs.map(n).join(' و') : 'أهداف الدرس') + '</span></div><div class="kcrit">✔ كيف تتأكد أنك حققت الهدف؟ أجب إجابة صحيحة عن ' + n(Math.ceil(qs.length * 0.75)) + ' من ' + n(qs.length) + (qs.length === 1 ? ' سؤال' : qs.length === 2 ? ' سؤالين' : ' أسئلة') + ' (٧٥٪ فأكثر)، وتظهر النتيجة في آخر الأسئلة.</div><div data-gq-pop style="margin-top:10px"></div>');
        var pop = $('[data-gq-pop]');
        runner(pop, qs, { endTxt: 'النتيجة ✔', onAnswer: function (ok) { done++; if (ok) right++; }, onEnd: function () {
          var p = done ? Math.round(right / done * 100) : 0, okk = done && p >= 75;
          pop.innerHTML = '<div class="kres ' + (okk ? 'ok' : 'no') + '">' + n(right) + ' صحيحة من ' + n(done || qs.length) + ' (' + n(p) + '٪) — ' + (okk ? '✔ تحقق الهدف' : '✗ لم يتحقق بعد: راجع شرح المحطة ثم أعد المحاولة') + '</div><div style="display:flex;gap:10px;margin-top:12px"><button type="button" class="gq-nav" data-again>↺ أعد الأسئلة</button><button type="button" class="gq-nav" data-cl>إغلاق</button></div>';
          $('[data-again]', pop).onclick = function () { var c = $('#modalClose'); if (c) c.click(); setTimeout(function () { b.click(); }, 60); };
          $('[data-cl]', pop).onclick = function () { var c = $('#modalClose'); if (c) c.click(); };
        } });
      };
      if (STAGE_OF[id]) { var nt = D.createElement('span'); nt.className = 'gq-note'; nt.style.cssText = 'font-weight:800;color:#5b21b6'; nt.textContent = '📝 أسئلة هذه المرحلة تأتي في نهايتها'; chip.appendChild(nt); }
      else chip.appendChild(b);
      h.appendChild(chip);
    });
    return true;
  }
  (function wait(k) { if (addButtons()) return; if (k < 100) setTimeout(function () { wait(k + 1); }, 120); })(0);
  window.goalCheck = { stats: function () { return ST; }, pools: function () { var A = assign(), o = {}; Object.keys(A).forEach(function (k) { o[k] = A[k].map(function (q) { return q.q; }); }); return o; } };
})();
