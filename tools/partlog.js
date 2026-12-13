/* partlog.js — «📊 المشاركون اليوم»: إحصائية الطلاب المشاركين في الدروس، تتجدد كل يوم.
   تُسجَّل المشاركة تلقائيًا كلما اختيرت إحدى أدوات «من يجيب؟» اسم طالب (عجلة الأسماء، القرعة، أسئلة التحقق…)،
   ويستطيع المعلم إضافة مشاركة أو حذفها بلمسة على الاسم.
   تُحفظ في localStorage ‹durus-part-log› على نطاق الموقع نفسه، فيقرؤها «سجل المتابعة» وينقلها إلى خانات المشاركة. */
(function () {
  "use strict";
  if (window.__partlog) return; window.__partlog = 1;
  var D = document, KEY = 'durus-part-log', AR = '٠١٢٣٤٥٦٧٨٩', KEEP = 60;
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function kz(s) { return String(s || '').replace(/\d/g, function (d) { return AR[d]; }).trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayLabel(k) {
    try { var p = k.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-arab', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return n(k); }
  }
  var LESSON = (location.pathname.split('/').pop() || '').replace(/\.html?$/, '');
  var GRADE = (LESSON.match(/^g([789])/) || [])[1];
  var GDIG = GRADE ? String(+GRADE - 6) : '';          // g7→١ ، g8→٢ ، g9→٣ (آخر رقم في مفتاح الفصل)

  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); o.days = o.days || {}; o.sent = o.sent || {}; return o; } catch (e) { return { days: {}, sent: {} }; } }
  function save(o) {
    var ks = Object.keys(o.days).sort(); while (ks.length > KEEP) delete o.days[ks.shift()];
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { }
  }
  function roster() { try { return JSON.parse(localStorage.getItem('durus-classes') || '{}'); } catch (e) { return {}; } }
  function myClasses() {
    var r = roster(), cs = r.classes || {};
    return Object.keys(cs).filter(function (k) { var m = kz(k).match(/([١٢٣])$/); return !GDIG || !m || m[1] === AR[GDIG]; })
      .sort(function (a, b) { return kz(a).localeCompare(kz(b), 'ar'); });
  }
  var NORM = function (s) { return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); };
  /* اسم ظاهر على الشاشة → (الفصل، الاسم) من الكشف المشترك؛ الفصل الحالي أولًا */
  function find(name) {
    var t = NORM(String(name).replace(/^[^ء-ي]+/, '')), r = roster(), cs = r.classes || {};
    if (t.length < 3) return null;
    var order = myClasses(); var cur = r.cur; if (cur && order.indexOf(cur) > 0) { order.splice(order.indexOf(cur), 1); order.unshift(cur); }
    for (var i = 0; i < order.length; i++) { var L = cs[order[i]] || []; for (var j = 0; j < L.length; j++) if (NORM(L[j]) === t) return { c: order[i], nm: L[j] }; }
    return null;
  }
  function add(cls, nm, d) {
    var o = load(), day = today(), dd = o.days[day] || (o.days[day] = {}), c = dd[cls] || (dd[cls] = {});
    var e = c[nm] || (c[nm] = { n: 0, l: {} });
    e.n = Math.max(0, e.n + (d || 1)); if (d > 0 && LESSON) e.l[LESSON] = 1;
    if (!e.n) delete c[nm];
    delete o.sent[day + '|' + cls];
    save(o); if (panelOpen) render();
  }
  var lastRec = {};
  function record(name) {
    var f = find(name); if (!f) return false;
    var k = f.c + '|' + f.nm, now = Date.now(); if (lastRec[k] && now - lastRec[k] < 4000) return true;   // نفس الاختيار لا يُحسب مرتين
    lastRec[k] = now; add(f.c, f.nm, 1); pulse(); return true;
  }
  /* صوت «أ. جيو» عند بدء اختيار طالب: «لنرَ من سيجيب هذه المرة» (المقطع نفسه المولَّد لشرح الدروس).
     لا يُنطق اسم الطالب: يظهر مكتوبًا فقط، ولا تُحفظ أصوات أسماء في الموقع. */
  var SPK = 'durus-speak-names';
  function spkOn() { try { return localStorage.getItem(SPK) !== '0'; } catch (e) { return true; } }
  var base = (function () { var sc = D.querySelector('script[src*="partlog.js"]'); return sc ? sc.src.replace(/tools\/partlog\.js.*$/, '') : '../'; })();
  var AU = null, lastPick = 0;
  function au() { if (!AU) { AU = new Audio(base + 'assets/narr/phrases/pick.mp3'); AU.preload = 'auto'; } return AU; }
  function pickVoice() {
    if (!spkOn()) return; var now = Date.now(); if (now - lastPick < 7000) return; lastPick = now;
    try { var a = au(); a.currentTime = 0; a.volume = 1; var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
  }
  window.durusPickVoice = pickVoice;
  /* إن قال الدرس نفسه «لنرَ من سيجيب» فلا نكرّرها عند دوران الأسماء */
  window.durusPickSaid = function () { lastPick = Date.now(); };
  try {
    var mp = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      try { if (this !== AU && /phrases\/pick\.mp3/.test(this.currentSrc || this.src || '')) lastPick = Date.now(); } catch (e) { }
      return mp.apply(this, arguments);
    };
  } catch (e) { }
  /* الصوت أولًا ثم دوران الأسماء: «لنرَ من سيجيب هذه المرة» يُقال كاملًا قبل أن تبدأ الأسماء بالحركة */
  function spinWait(fn) {
    var now = Date.now();
    if (!spkOn() || now - lastPick < 7000) { fn(); return; }
    lastPick = now; var done = false, a;
    function go() { if (done) return; done = true; try { a && a.removeEventListener('ended', go); } catch (e) { } fn(); }
    try {
      a = au(); a.currentTime = 0; a.volume = 1; a.addEventListener('ended', go);
      var pr = a.play(); if (pr && pr.catch) pr.catch(go);
      setTimeout(go, ((a.duration && isFinite(a.duration)) ? a.duration * 1000 : 2400) + 250);
    } catch (e) { go(); }
  }
  window.durusSpinWait = spinWait;
  /* أزرار «من يجيب؟ / طالب آخر» في جميع الأدوات: نؤخر الضغطة حتى ينتهي المقطع ثم نمررها */
  var SPINBTN = /من يجيب|طالب آخر|اختر طالب|سحب القرعة|أدر العجلة/;
  D.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button'); if (!b || b.__pass || b.disabled) return;
    if (!(b.classList.contains('qpb') || SPINBTN.test(b.textContent || ''))) return;
    if (!spkOn() || Date.now() - lastPick < 7000) return;
    e.preventDefault(); e.stopImmediatePropagation();
    spinWait(function () { b.__pass = true; try { b.click(); } finally { b.__pass = false; } });
  }, true);
  window.addEventListener('durus-spin', pickVoice);
  /* أجهزة آبل لا تشغّل الصوت إلا بعد لمسة: نجهّز المقطع بأول لمسة */
  var unlocked = false;
  D.addEventListener('pointerdown', function () { if (unlocked) return; unlocked = true; try { var a = au(); a.muted = true; var pr = a.play(); var done = function () { a.pause(); a.currentTime = 0; a.muted = false; }; if (pr && pr.then) pr.then(done, function () { a.muted = false; }); else done(); } catch (e) { } }, true);
  window.durusPart = record;
  /* المحاولة (إجابة خاطئة) تُعرض دون أن تُحتسب مشاركة */
  var ATK = 'durus-part-att';
  function attLoad() { try { return JSON.parse(localStorage.getItem(ATK) || '{}'); } catch (e) { return {}; } }
  function attempt(name) {
    var f = find(name); if (!f) return false; var o = attLoad(), day = today(), dd = o[day] || (o[day] = {}), c = dd[f.c] || (dd[f.c] = {});
    c[f.nm] = (c[f.nm] || 0) + 1; Object.keys(o).sort().slice(0, -60).forEach(function (k) { delete o[k]; });
    try { localStorage.setItem(ATK, JSON.stringify(o)); } catch (e) { } if (panelOpen) render(); return true;
  }
  window.durusAttempt = attempt;
  window.addEventListener('durus-part', function (e) { if (e.detail && e.detail.name) record(e.detail.name); });
  D.addEventListener('stu-picked', function (e) { if (e.detail && e.detail.name) record(e.detail.name); }, true);

  /* التقاط تلقائي: أدوات «من يجيب؟» في الدروس تُدير الأسماء بسرعة ثم تتوقف عند اسم واحد.
     نراقب كل عنصر يتغيّر نصه بسرعة (٣ مرات فأكثر) ثم يستقر ثانية: إن كان النص اسمًا من الكشف سُجّلت مشاركته. */
  var watch = new Map();
  function textOf(el) { return (el.textContent || '').trim(); }
  function touch(el) {
    if (!el || el.nodeType !== 1 || el.closest('#prtHost') || el.closest('[data-prt-off]')) return;   // أسئلة الدروس: تُحتسب بالإجابة الصحيحة لا بالاختيار
    var t = textOf(el); if (t.length < 3 || t.length > 60) return;
    var w = watch.get(el), now = Date.now();
    if (!w) { w = { c: 0, t0: now, tm: 0 }; watch.set(el, w); }
    if (now - w.t0 > 4000) { w.c = 0; w.t0 = now; }
    w.c++; clearTimeout(w.tm);
    if (w.c === 3 && find(t) && vis(el)) pickVoice();
    w.tm = setTimeout(function () { var ok = w.c >= 3; watch.delete(el); if (ok) cand(el); }, 1100);
  }
  /* عجلات الاختيار تعرض أحيانًا عدة أسماء معًا (السابق والحالي والتالي): نأخذ الأكبر خطًا والظاهر فقط */
  var batch = [], bt = 0;
  function cand(el) { batch.push(el); clearTimeout(bt); bt = setTimeout(flush, 300); }
  function vis(el) {
    if (!el.isConnected) return 0; var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) return 0;
    for (var e = el; e && e !== D.body; e = e.parentElement) { var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.3) return 0; }
    var h = D.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    if (h && h !== el && !el.contains(h) && !h.contains(el)) return 0;
    return parseFloat(getComputedStyle(el).fontSize) || 1;
  }
  function flush() {
    var best = null, bv = 0; batch.forEach(function (el) { var v = vis(el); if (v > bv && find(textOf(el))) { bv = v; best = el; } }); batch = [];
    if (best) record(textOf(best));
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var el = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (el && el.childElementCount <= 2) touch(el);
    });
  }).observe(D.documentElement, { subtree: true, childList: true, characterData: true });

  /* ===== زر الشريط ولوحة الإحصائية ===== */
  var btn = null, host = null, R = null, panelOpen = false, cls = '', edit = null, justSent = false;
  function pulse() { if (!btn) return; btn.classList.remove('pp'); void btn.offsetWidth; btn.classList.add('pp'); count(); }
  function count() {
    if (!btn) return; var o = load(), dd = o.days[today()] || {}, s = 0;
    myClasses().forEach(function (c) { s += Object.keys(dd[c] || {}).length; });
    var b = btn.querySelector('b'); if (b) b.textContent = n(s);
  }
  var css = D.createElement('style');
  css.textContent = '.prtb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:800;font-size:16px;background:#0f766e;color:#fff;cursor:pointer;box-shadow:0 3px 0 #0b4f4a;white-space:nowrap}.prtb b{background:#fff;color:#0f766e;border-radius:99px;padding:0 8px;font-size:15px}.prtb.pp{animation:prtP .6s}@keyframes prtP{40%{transform:scale(1.18)}}' +
    '.ctl .prtb{width:44px!important;height:44px!important;padding:0!important;font-size:0!important;justify-content:center;position:relative}.ctl .prtb::before{content:"📊";font-size:22px}.ctl .prtb b{position:absolute;top:-6px;left:-6px;font-size:12px;padding:0 5px}' +
    'header.top .prtb{font-size:15px;padding:6px 10px;flex:0 0 auto}';
  D.head.appendChild(css);
  function mount() {
    if (btn && D.body.contains(btn)) return true;
    var after = D.querySelector('.toolsb') || D.querySelector('.spotb'); if (!after) return false;
    btn = D.createElement('button'); btn.type = 'button'; btn.className = 'prtb'; btn.title = 'المشاركون اليوم';
    btn.innerHTML = '📊 المشاركون <b>٠</b>';
    btn.onclick = function (e) { e.stopPropagation(); openPanel(); };
    after.parentNode.insertBefore(btn, after.nextSibling); count(); return true;
  }
  (function w(k) { if (!mount() && k < 150) setTimeout(function () { w(k + 1); }, 200); })(0);
  setInterval(function () { mount(); count(); }, 3000);

  function openPanel() {
    if (!host) {
      host = D.createElement('div'); host.id = 'prtHost'; D.body.appendChild(host);
      R = host.attachShadow({ mode: 'open' });
    }
    var cs = myClasses(), r = roster(); cls = cs.indexOf(cls) >= 0 ? cls : (cs.indexOf(r.cur) >= 0 ? r.cur : cs[0] || '');
    panelOpen = true; render();
  }
  /* نص النقل: على الآيباد لكل تطبيق مثبّت تخزين مستقل، فتنتقل المشاركات إلى السجل بالنسخ واللصق */
  function payload(D0) {
    var o = load(), days = D0 || o.days, out = { v: 1, days: {} }, ks = Object.keys(days).sort().slice(-45);
    ks.forEach(function (d) { var dd = days[d] || {}, keep = {}; Object.keys(dd).forEach(function (c) { var m = {}; Object.keys(dd[c] || {}).forEach(function (nm) { m[nm] = { n: dd[c][nm].n }; }); if (Object.keys(m).length) keep[c] = m; }); if (Object.keys(keep).length) out.days[d] = keep; });
    return 'DURUS-PARTS:' + btoa(unescape(encodeURIComponent(JSON.stringify(out))));
  }
  function close() { panelOpen = false; edit = null; justSent = false; if (R) R.innerHTML = ''; count(); }
  function render() {
    if (!R) return;
    /* تثبيت القائمة: نحفظ موضع التمرير ونعيده بعد كل تحديث فلا تقفز إلى الأعلى */
    var bd0 = R.querySelector('.bd'), keepTop = bd0 ? bd0.scrollTop : 0;
    var o = load(), day = today(), dd = o.days[day] || {}, cs = myClasses(), r = roster();
    var names = (r.classes && r.classes[cls]) || [], got = dd[cls] || {}, att = (attLoad()[day] || {})[cls] || {};
    var part = names.filter(function (x) { return got[x]; }).length, extra = Object.keys(got).filter(function (x) { return names.indexOf(x) < 0; });
    var pct = names.length ? Math.round(part / names.length * 100) : 0;
    var pend = Object.keys(o.days).sort().reverse().map(function (dk) {
      return cs.map(function (c) { var m = o.sent[dk + '|' + c] ? 0 : Object.keys((o.days[dk] || {})[c] || {}).filter(function (nm) { return !o.sent[dk + '|' + c + '|' + nm]; }).length; return m ? { d: dk, c: c, m: m } : null; }).filter(Boolean);
    }).reduce(function (a, b) { return a.concat(b); }, []);
    var sent = o.sent[day + '|' + cls];
    R.innerHTML = '<style>' +
      '.bg{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:2147483000;display:grid;place-items:center;font-family:inherit;direction:rtl}' +
      '.pn{width:min(980px,94vw);max-height:92vh;background:#fffdf7;border-radius:22px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;color:#1f2937}' +
      '.hd{background:#0f766e;color:#fff;padding:12px 18px;display:flex;align-items:center;gap:12px}.hd h2{margin:0;font-size:24px;flex:1}.x{border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:800;background:rgba(255,255,255,.18);color:#fff;cursor:pointer;font-size:17px}' +
      '.bd{padding:14px 18px;overflow:auto;display:flex;flex-direction:column;gap:12px}' +
      '.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}select{font:inherit;font-size:18px;font-weight:700;padding:6px 10px;border-radius:10px;border:2px solid #cbd5e1}' +
      '.st{font-size:22px;font-weight:800}.bar{height:16px;background:#e5e7eb;border-radius:99px;overflow:hidden;flex:1;min-width:160px}.bar i{display:block;height:100%;background:linear-gradient(90deg,#14b8a6,#16a34a)}' +
      '.tip{font-size:16px;font-weight:700;color:#475569;background:#f1f5f9;border-radius:12px;padding:8px 12px}' +
      '.gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}' +
      '.nm{display:flex;align-items:center;gap:6px;border:2px solid #e2e8f0;background:#fff;border-radius:12px;padding:8px 10px;font:inherit;font-size:17px;font-weight:700;cursor:pointer;text-align:start;color:#334155}' +
      '.nm.on{background:#dcfce7;border-color:#22c55e;color:#14532d}.nm span{flex:1}.nm b{background:#16a34a;color:#fff;border-radius:99px;padding:0 8px;font-size:14px}.nm i{font-style:normal;border-radius:8px;padding:0 6px;background:#fee2e2;color:#991b1b;font-size:14px}.nm em{font-style:normal;border-radius:8px;padding:0 6px;background:#fef3c7;color:#92400e;font-size:13px}' +
      '.ft{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 18px;border-top:1px solid #e5e7eb;background:#f8fafc}' +
      '.pn{position:relative}.nm{min-height:56px}.nm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nm b{font-size:16px!important;padding:2px 10px!important;min-width:30px;text-align:center}.nm b.z0{visibility:hidden}' +
      '.edb{position:absolute;inset:0;background:rgba(15,23,42,.45);display:grid;place-items:center;z-index:5}' +
      '.ed{width:min(560px,90%);background:#fff;border-radius:22px;padding:20px 22px;box-shadow:0 16px 50px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center}' +
      '.ed h3{margin:0;font-size:28px;color:#0f766e}.ed .sub{font-size:17px;font-weight:700;color:#64748b}' +
      '.ed .ctr{display:flex;align-items:center;gap:18px;justify-content:center}' +
      '.ed .big{width:92px;height:92px;border-radius:50%;border:0;font:inherit;font-size:52px;font-weight:900;cursor:pointer;line-height:1;color:#fff;box-shadow:0 5px 0 rgba(0,0,0,.18)}' +
      '.ed .pl{background:#16a34a}.ed .mi{background:#dc2626}.ed .big:disabled{opacity:.3;cursor:default}' +
      '.ed .num{min-width:120px;font-size:72px;font-weight:900;color:#14532d}.ed .num small{display:block;font-size:17px;color:#64748b;font-weight:700}' +
      '.ed .rw{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.ed .rw button{border:0;border-radius:14px;padding:12px 22px;font:inherit;font-size:20px;font-weight:800;cursor:pointer}' +
      '.ed .dn{background:#0f766e;color:#fff;min-width:180px}.ed .z{background:#fee2e2;color:#991b1b}' +
      '.go{border:0;border-radius:14px;padding:10px 18px;font:inherit;font-weight:800;font-size:18px;background:#7c3aed;color:#fff;cursor:pointer;box-shadow:0 3px 0 #4c1d95}.go2{background:#e2e8f0;color:#1e293b;box-shadow:none}' +
      '.cp{margin:0 18px 14px;padding:10px 14px;border-radius:14px;background:#ecfdf5;border:2px solid #10b981;color:#065f46;font-weight:700;font-size:17px;line-height:1.7}.cp textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;height:44px;font-size:12px;direction:ltr;border-radius:8px;border:1px solid #a7f3d0}' +
      '.pd{font-size:15px;font-weight:700;color:#7c2d12;background:#ffedd5;border-radius:10px;padding:6px 10px}.ok{color:#166534;background:#dcfce7}' +
      '</style><div class="bg"><div class="pn"><div class="hd"><h2>📊 المشاركون اليوم · ' + esc(dayLabel(day)) + '</h2><button class="x" data-sp>' + (spkOn() ? '🔊 صوت أ. جيو عند الاختيار: يعمل' : '🔇 صوت أ. جيو عند الاختيار: متوقف') + '</button><button class="x" data-x>إغلاق ✕</button></div><div class="bd">' +
      (cs.length ? '<div class="row"><select data-c>' + cs.map(function (c) { return '<option value="' + esc(c) + '"' + (c === cls ? ' selected' : '') + '>الفصل ' + esc(kz(c)) + '</option>'; }).join('') + '</select>' +
        '<span class="st">شارك ' + n(part) + ' من ' + n(names.length) + ' (' + n(pct) + '٪)</span><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="tip">✔ في «تحقّق من فهمك» بالدروس تُحتسب المشاركة عند <b>الإجابة الصحيحة</b> بعد ضغط المعلم «✔ اعتماد الدرجة»، والإجابة الخاطئة تظهر «محاولة» دون درجة. وفي بقية الأدوات تُسجَّل عند اختيار الطالب بأدوات «من يجيب؟». ✋ لتعديل درجة طالب: المس اسمه، ثم استخدم الزرين الكبيرين ＋ و −. بعد «انقل المشاركات للسجل» تُصفَّر المشاركات هنا ويبدأ العدّ من جديد.</div>' +
        '<div class="gr">' + names.map(function (x, i) { var g = got[x]; return '<button class="nm' + (g ? ' on' : '') + '" data-i="' + i + '"><span>' + esc(x) + '</span><b' + (g ? '' : ' class="z0"') + '>' + n(g ? g.n : 0) + '</b>' + (att[x] ? '<em>محاولة ' + n(att[x]) + '</em>' : '') + '</button>'; }).join('') + '</div>' +
        (extra.length ? '<div class="tip">أسماء مسجلة ليست في كشف الفصل الحالي: ' + extra.map(esc).join('، ') + '</div>' : '')
        : '<div class="tip">لا توجد فصول بأسماء الطلاب بعد. أضفها من زر «🏫 الفصول».</div>') +
      '</div><div class="ft"><button class="go" data-t>📋 انقل المشاركات للسجل (ثم تصفير)</button>' +
      (o.arch ? '<span class="pd ok">✓ آخر نقل: ' + esc(o.arch.t) + ' (' + n(o.arch.k) + ' تسجيل) — صُفّرت وبدأ العدّ من جديد</span><button class="go go2" data-rc>📋 انسخ آخر نقل مرة أخرى</button><button class="go go2" data-ud>↩ تراجع عن التصفير</button>' : '') +
      (sent ? '<span class="pd ok">✓ نُقلت مشاركات اليوم لهذا الفصل</span>' : '') +
      (pend.length ? '<span class="pd">لم يُنقل بعد: ' + pend.slice(0, 4).map(function (p) { return esc(dayLabel(p.d)) + ' (' + esc(kz(p.c)) + '): ' + n(p.m); }).join(' • ') + (pend.length > 4 ? ' …' : '') + '</span>' : '') +
      '</div><div class="cp" data-cp' + (justSent ? '' : ' hidden') + '><b>✓ نُسخت المشاركات وصُفّرت هنا.</b> افتح «سجل المتابعة» من أيقونته، ثم اضغط «📥 مشاركات الدروس» ← «📋 لصق المشاركات المنسوخة».<textarea readonly data-code>' + (justSent && o.arch ? esc(o.arch.code) : '') + '</textarea></div>' + edHTML() + '</div></div>';
    var $ = function (s) { return R.querySelector(s); };
    var bd1 = R.querySelector('.bd'); if (bd1 && keepTop) bd1.scrollTop = keepTop;
    $('[data-x]').onclick = close;
    $('[data-sp]').onclick = function () { try { localStorage.setItem(SPK, spkOn() ? '0' : '1'); } catch (e) { } lastPick = 0; if (spkOn()) pickVoice(); render(); };
    $('.bg').onclick = function (e) { if (e.target === this) close(); };
    var sel = $('[data-c]'); if (sel) sel.onchange = function () { cls = this.value; edit = null; render(); };
    /* حل جذري للتعديل: لمس الاسم لا يغيّر الدرجة، بل يفتح بطاقة كبيرة بزرين واضحين ＋ و − */
    function edHTML() {
      if (edit == null || !names[edit]) return '';
      var nm = names[edit], g = got[nm], v = g ? g.n : 0;
      return '<div class="edb" data-edb><div class="ed"><h3>' + esc(nm) + '</h3><div class="sub">الفصل ' + esc(kz(cls)) + ' · مشاركات اليوم' + (att[nm] ? ' · محاولات: ' + n(att[nm]) : '') + '</div>' +
        '<div class="ctr"><button class="big pl" data-pl aria-label="زيادة">＋</button><div class="num">' + n(v) + '<small>مشاركة</small></div><button class="big mi" data-mi aria-label="إنقاص"' + (v ? '' : ' disabled') + '>−</button></div>' +
        '<div class="rw"><button class="dn" data-dn>تم ✔</button>' + (v ? '<button class="z" data-z>تصفير درجة اليوم</button>' : '') + '</div></div></div>';
    }
    R.querySelectorAll('.nm').forEach(function (b) { b.onclick = function () { edit = +b.dataset.i; render(); }; });
    var eb = $('[data-edb]');
    if (eb) {
      var nm0 = names[edit];
      eb.onclick = function (e) { if (e.target === eb) { edit = null; render(); } };
      $('[data-pl]').onclick = function () { add(cls, nm0, 1); };
      $('[data-mi]').onclick = function () { add(cls, nm0, -1); };
      $('[data-dn]').onclick = function () { edit = null; render(); };
      var z = $('[data-z]'); if (z) z.onclick = function () { var g = got[nm0]; if (g) add(cls, nm0, -g.n); };
    }
    /* النقل إلى سجل المتابعة = نسخ ثم تصفير فوري، فتبدأ المشاركات من جديد بعد كل نقل (يوميًا أو أسبوعيًا).
       تُحفظ نسخة من آخر نقل لإعادة نسخها أو التراجع عن التصفير. */
    function copyText(code, ta, cb) {
      var fb = function () { try { ta.value = code; ta.focus(); ta.select(); ta.setSelectionRange(0, code.length); D.execCommand('copy'); } catch (e) { } cb(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(cb, fb); else fb();
    }
    $('[data-t]').onclick = function () {
      var o = load(), has = Object.keys(o.days).some(function (d) { return Object.keys(o.days[d] || {}).some(function (c) { return Object.keys(o.days[d][c] || {}).length; }); });
      if (!has) { $('[data-cp]').hidden = false; $('[data-cp]').innerHTML = '<b>لا توجد مشاركات جديدة منذ آخر نقل.</b>'; return; }
      var code = payload(), ta = $('[data-code]');
      ta.value = code;
      copyText(code, ta, function () {
        var o2 = load(), k = 0; Object.keys(o2.days).forEach(function (d) { Object.keys(o2.days[d] || {}).forEach(function (c) { k += Object.keys(o2.days[d][c] || {}).length; }); });
        o2.arch = { t: new Date().toLocaleString('ar-SA-u-ca-gregory-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }), days: o2.days, att: attLoad(), k: k, code: code };
        /* إن كان «سجل المتابعة» على الموقع نفسه يقرأ المشاركات مباشرة: نضعها في صندوق الوارد الخاص به قبل التصفير */
        try { var IB = 'st_part_inbox_v1', b = JSON.parse(localStorage.getItem(IB) || '{}') || {}; b.days = b.days || {};
          Object.keys(o2.days).forEach(function (d) { Object.keys(o2.days[d] || {}).forEach(function (c) { var t = (b.days[d] = b.days[d] || {})[c] = b.days[d][c] || {}; Object.keys(o2.days[d][c] || {}).forEach(function (nm) { t[nm] = { n: o2.days[d][c][nm].n }; }); }); });
          localStorage.setItem(IB, JSON.stringify(b)); } catch (e) { }
        o2.days = {}; o2.sent = {}; o2.copied = ''; save(o2); justSent = true;
        try { localStorage.setItem(ATK, '{}'); } catch (e) { }
        lastRec = {}; edit = null; render(); count();
      });
    };
    var rc = $('[data-rc]'); if (rc) rc.onclick = function () { var o = load(); if (!o.arch) return; copyText(o.arch.code, $('[data-code]'), function () { rc.textContent = '✓ نُسخت مرة أخرى'; }); };
    var ud = $('[data-ud]'); if (ud) ud.onclick = function () {
      var o = load(), A = o.arch; if (!A) return;
      Object.keys(A.days || {}).forEach(function (d) { Object.keys(A.days[d] || {}).forEach(function (c) { Object.keys(A.days[d][c] || {}).forEach(function (nm) {
        var t = ((o.days[d] = o.days[d] || {})[c] = o.days[d][c] || {}), e = A.days[d][c][nm], x = t[nm] || (t[nm] = { n: 0, l: {} }); x.n += e.n || 0; Object.keys(e.l || {}).forEach(function (l) { x.l[l] = 1; }); }); }); });
      try { var at = attLoad(), aa = A.att || {}; Object.keys(aa).forEach(function (d) { Object.keys(aa[d] || {}).forEach(function (c) { Object.keys(aa[d][c] || {}).forEach(function (nm) { var z = ((at[d] = at[d] || {})[c] = at[d][c] || {}); z[nm] = (z[nm] || 0) + aa[d][c][nm]; }); }); }); localStorage.setItem(ATK, JSON.stringify(at)); } catch (e) { }
      delete o.arch; save(o); render(); count();
    };
  }
})();
