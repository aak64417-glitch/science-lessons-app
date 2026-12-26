/* partlog.js — «📊 المشاركون اليوم»: إحصائية الطلاب المشاركين في الدروس، تتجدد كل يوم.
   الدرجة لمن يجيب: اختيار الاسم لا يُحسب مشاركة في أي أداة. يظهر بجانب الاسم «✔ أجاب: اعتماد الدرجة» و«✗ لم يُجب»، والمعلم يعتمد.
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

  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); o.days = o.days || {}; o.sent = o.sent || {}; o.up = o.up || {}; return o; } catch (e) { return { days: {}, sent: {}, up: {} }; } }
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
  var NORM = function (s) { return String(s || '').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\u06cc/g, 'ي').replace(/\u06a9/g, 'ك').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); };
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
    if (!e.t) e.t = term();
    e.n = Math.max(0, e.n + (d || 1)); if (d > 0 && LESSON) e.l[LESSON] = 1;
    if (!e.n) delete c[nm];
    delete o.sent[day + '|' + cls];
    save(o); pushSoon(1200); if (panelOpen) render();
  }

  /* ===== الربط الآلي بسجل المتابعة =====
     بعد «✔ اعتماد الدرجة» تُرسل المشاركة تلقائيًّا إلى صندوق خاص بالمعلم في حسابه (Google Apps Script)،
     ويستلمها «سجل المتابعة» ويرصدها في الفصل الدراسي والفترة المختارين. لا نسخ ولا لصق.
     • العنوان والمفتاح يحفظهما المعلم على جهازه فقط (‹durus-link-v1›) ولا يوجدان في ملفات الموقع.
     • ما لم يصل (انقطاع الإنترنت) يبقى في الجهاز ويُعاد إرساله تلقائيًّا.
     • إنقاص الدرجة إلى صفر أو تغيير الفترة لليوم نفسه يُرسل تصحيحًا إلى السجل. */
  var LINK = 'durus-link-v1', TERM = 'durus-part-term', TERMS = { '1|1': 'الفصل الدراسي الأول · الفترة الأولى', '1|2': 'الفصل الدراسي الأول · الفترة الثانية', '2|1': 'الفصل الدراسي الثاني · الفترة الأولى', '2|2': 'الفصل الدراسي الثاني · الفترة الثانية' };
  var upState = '', upBusy = false, upT = 0, setup = false;
  /* نسخة ثانية من الربط في IndexedDB لأن التخزين المحلي قد يكون ممتلئًا */
  var LM = null;
  function ldb(cb) { try { var q = indexedDB.open('durus-link', 1); q.onupgradeneeded = function () { q.result.createObjectStore('kv'); }; q.onsuccess = function () { cb(q.result); }; } catch (e) { } }
  function saveLink(l) { LM = l; try { if (l) localStorage.setItem(LINK, JSON.stringify(l)); else localStorage.removeItem(LINK); } catch (e) { } ldb(function (d) { try { d.transaction('kv', 'readwrite').objectStore('kv').put(l ? JSON.stringify(l) : '', 'link'); } catch (e) { } }); }
  ldb(function (d) { try { var g = d.transaction('kv').objectStore('kv').get('link'); g.onsuccess = function () { try { var l = JSON.parse(g.result || 'null'); if (l && l.u && l.k && !link()) { LM = l; pushSoon(800); } } catch (e) { } }; } catch (e) { } });
  function link() { if (LM) return LM; try { var l = JSON.parse(localStorage.getItem(LINK) || 'null'); return l && l.u && l.k ? l : null; } catch (e) { return null; } }
  function term() { var t = ''; try { t = localStorage.getItem(TERM) || ''; } catch (e) { } return TERMS[t] ? t : ''; }
  function setTerm(t) {
    try { localStorage.setItem(TERM, t); } catch (e) { }
    var o = load(), dd = o.days[today()] || {}; Object.keys(dd).forEach(function (c) { Object.keys(dd[c]).forEach(function (nm) { dd[c][nm].t = t; }); });   // اليوم كله في فترة واحدة
    save(o); pushSoon(100); paintDest();
  }
  /* ===== «📒 يُرصد في»: فصل الطالب والفترة ظاهران بجانب زر الاعتماد، وتُغيَّر الفترة بلمسة =====
     وإن لم تُحدَّد الفترة بعد: يُسأل المعلم عنها فور الاعتماد، والدرجة محفوظة لا تضيع. */
  var LSEM = GRADE ? (/^g[789]s2/.test(LESSON) ? '2' : '1') : '';
  function destText(c) { var t = term(); return '📒 الفصل ' + kz(c) + ' · ' + (t ? TERMS[t] : 'حدّد الفترة') + ' ▾'; }
  function paintDest() { D.querySelectorAll('.prtd').forEach(function (b) { b.textContent = destText(b.getAttribute('data-c')); b.classList.toggle('no', !term() || !!LSEM && term().charAt(0) !== LSEM); }); }
  function destBtn(c) {
    var b = D.createElement('button'); b.type = 'button'; b.className = 'prtd'; b.setAttribute('data-c', c); b.setAttribute('data-prt-off', ''); b.title = 'تغيير الفترة';
    b.onclick = function (e) { e.stopPropagation(); e.preventDefault(); askTerm(); }; setTimeout(paintDest, 0); return b;
  }
  window.durusDest = function (el, name) {
    var f = find(name); if (!el || !el.parentNode || !f) return; Array.prototype.forEach.call(el.parentNode.querySelectorAll('.prtd'), function (x) { x.remove(); });
    el.parentNode.appendChild(destBtn(f.c));
  };
  function askTerm(cb) {
    D.querySelectorAll('.prtdlg').forEach(function (x) { x.remove(); });
    var g = D.createElement('div'), t = term(); g.className = 'prtdlg'; g.setAttribute('data-prt-off', '');
    g.innerHTML = '<div><h3>📒 في أي فترة تُرصد الدرجات؟</h3><p>تُحفظ لبقية الحصص، وتشمل كل درجات اليوم.' + (LSEM ? ' هذا الدرس من الفصل الدراسي ' + (LSEM === '2' ? 'الثاني' : 'الأول') + '.' : '') + '</p>' +
      Object.keys(TERMS).map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === t ? ' class="on"' : '') + '>' + (k === t ? '✓ ' : '') + TERMS[k] + '</button>'; }).join('') + '<button type="button" class="c">إغلاق</button></div>';
    g.onclick = function (e) {
      e.stopPropagation(); var b = e.target.closest('button'); if (!b && e.target !== g) return; g.remove();
      if (b && b.dataset.k) { setTerm(b.dataset.k); if (panelOpen) render(); cb && cb(); }
    };
    (D.fullscreenElement || D.webkitFullscreenElement || D.body).appendChild(g);
  }
  function told(f) {
    D.querySelectorAll('.prttold').forEach(function (x) { x.remove(); });
    var b = D.createElement('div'); b.className = 'prttold'; b.setAttribute('data-prt-off', '');
    b.textContent = '✔ رُصدت لـ' + f.nm.split(' ').slice(0, 2).join(' ') + ' · الفصل ' + kz(f.c) + ' · ' + TERMS[term()];
    (D.fullscreenElement || D.webkitFullscreenElement || D.body).appendChild(b); setTimeout(function () { b.remove(); }, 4000);
  }
  function decodeLink(x) {
    var m = String(x || '').match(/DURUS-LINK:([A-Za-z0-9+\/=]+)/); if (!m) return null;
    try { var l = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(l.u) && l.k ? { u: l.u, k: l.k } : null; } catch (e) { return null; }
  }
  function api(l, body) {
    body.key = l.k;
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
    return fetch(l.u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(tm); if (!j || !j.ok) throw new Error(j && j.error || 'server'); return j; }, function (e) { clearTimeout(tm); throw e; });
  }
  /* الفرق بين الموجود هنا وما وصل: [المعرّف، الحالة المطلوبة] */
  function diff() {
    var o = load(), now = term(), out = [], td = today();
    Object.keys(o.days).forEach(function (d) { Object.keys(o.days[d] || {}).forEach(function (c) { if (o.sent[d + '|' + c]) return; Object.keys(o.days[d][c] || {}).forEach(function (nm) {
      var id = d + '|' + c + '|' + nm, t = o.days[d][c][nm].t || now; if (!t || (o.sent[id] && !o.up[id])) return;   // نُقل سابقًا بالنسخ واللصق
      if (o.up[id] !== t) out.push([id, t]); }); }); });
    Object.keys(o.up).forEach(function (id) { var p = id.split('|'); if (p[0] === td && o.up[id] && !((o.days[p[0]] || {})[p[1]] || {})[p[2]]) out.push([id, '']); });
    return out;
  }
  /* التصفير بعد النقل: z = ما وصل إلى السجل. المعروض = الجديد بعد آخر نقل، ويبقى n لتصحيح الدرجة أو سحبها */
  function fresh(e) { return e ? Math.max(0, e.n - (e.z || 0)) : 0; }
  function settle(o) {
    var td = today(), dd = o.days[td] || {}, at = attLoad(), ch = false, ca = false;
    Object.keys(dd).forEach(function (c) { Object.keys(dd[c]).forEach(function (nm) { var e = dd[c][nm]; if (!e.t || o.up[td + '|' + c + '|' + nm] !== e.t) return; if (e.z !== e.n) { e.z = e.n; ch = true; }
      if (((at[td] || {})[c] || {})[nm]) { delete at[td][c][nm]; ca = true; } }); });
    if (ca) try { localStorage.setItem(ATK, JSON.stringify(at)); } catch (e) { }
    return ch;
  }
  function pushSoon(ms) { if (!link()) return; clearTimeout(upT); upT = setTimeout(push, ms || 1200); }
  function push() {
    var l = link(); if (!l || upBusy) return; var q = diff().slice(0, 150); if (!q.length) { var o0 = load(), c0 = settle(o0); if (c0) save(o0); if (upState || c0) { upState = ''; if (panelOpen) render(); count(); } return; }
    upBusy = true; upState = 'busy'; if (panelOpen) render();
    api(l, { action: 'push', items: q }).then(function () {
      var o = load(), ts = Date.now(); q.forEach(function (x) { if (x[1]) { o.up[x[0]] = x[1]; o.sent[x[0]] = ts; var p = x[0].split('|'), e = ((o.days[p[0]] || {})[p[1]] || {})[p[2]]; if (e && !e.t) e.t = x[1]; } else { delete o.up[x[0]]; delete o.sent[x[0]]; } });
      var ks = Object.keys(o.days).sort(), min = ks[0] || today(); Object.keys(o.up).forEach(function (id) { if (id.split('|')[0] < min) delete o.up[id]; });
      settle(o); save(o); upBusy = false; upState = ''; if (panelOpen) render(); count(); if (diff().length) pushSoon(300);
    }, function (e) { upBusy = false; upState = String(e && e.message) === 'key' ? 'key' : 'err'; if (panelOpen) render(); });
  }
  setInterval(function () { if (link() && !D.hidden) push(); }, 45000);
  window.addEventListener('online', function () { pushSoon(500); });
  setTimeout(function () { pushSoon(500); }, 3000);

  /* ===== كشف الأسماء من سجل المتابعة =====
     السجل هو المرجع: يرسل كشوفه إلى الصندوق، ويعرض الدرس الفروق ليعتمدها المعلم بضغطة واحدة. */
  var RIN = 'durus-roster-in', showDiff = false;
  function rin() { try { return JSON.parse(localStorage.getItem(RIN) || 'null') || { seq: 0, v: 0, c: {} }; } catch (e) { return { seq: 0, v: 0, c: {} }; } }
  function fetchRoster(cb) {
    var l = link(); if (!l) return; var R0 = rin();
    api(l, { action: 'pull', since: Math.min(R0.seq, sin().seq) }).then(function (j) {
      takeScores(j.items || [], j.seq);
      var V = 0, L = []; (j.items || []).forEach(function (x) { var p = x[0].split('|'), m = /^R(\d\/\d)$/.exec(p[1]), q = String(x[1]).split(','); if (!m || !+q[0]) return; L.push([+q[0], kz(m[1]), p[2], +q[1]]); V = Math.max(V, +q[0]); });
      R0.seq = j.seq; if (V > R0.v) { R0.v = V; R0.c = {}; L.filter(function (x) { return x[0] === V; }).sort(function (a, b) { return a[3] - b[3]; }).forEach(function (x) { (R0.c[x[1]] = R0.c[x[1]] || []).push(window.durusFixName ? window.durusFixName(x[2]) : x[2]); }); }
      try { localStorage.setItem(RIN, JSON.stringify(R0)); } catch (e) { } if (panelOpen) render(); cb && cb();
    }, function () { clearTimeout(reT); reT = setTimeout(function () { fetchRoster(); }, 15000); cb && cb(); });
  }
  var reT = 0, lastF = 0;
  function refresh() { readLocal(); if (link() && !D.hidden && Date.now() - lastF > 10000) { lastF = Date.now(); fetchRoster(); } }
  setTimeout(refresh, 900); setTimeout(refresh, 12000);   // الثانية احتياط إن تأخرت قراءة الربط
  D.addEventListener('visibilitychange', function () { if (!D.hidden) setTimeout(refresh, 300); });
  function toks(x) { var T = String(x || '').trim().split(/\s+/), o = []; for (var i = 0; i < T.length; i++) { var w = T[i]; if (/^(بن|ابن|إبن)$/.test(w)) continue; if (/^(عبد|ال|آل)$/.test(w) && T[i + 1]) { w += T[i + 1]; i++; } o.push(NORM(w)); } return o; }
  function same(a, b) { if (a.join('') === b.join('')) return 2; var s = a.length < b.length ? a : b, l = s === a ? b : a; if (s.length < 3 || s[0] !== l[0] || s[1] !== l[1] || s[s.length - 1] !== l[l.length - 1]) return 0; var j = 0; l.forEach(function (w) { if (w === s[j]) j++; }); return j === s.length ? 1 : 0; }
  function fullRoster() { try { return JSON.parse((window.__durusFullRaw ? window.__durusFullRaw() : localStorage.getItem('durus-classes')) || '{}') || {}; } catch (e) { return {}; } }
  /* الفروق بين كشف الدروس وكشف السجل للصف المعروض (أو كل الصفوف): نقل، تصحيح كتابة، إضافة، حذف */
  function rosterDiff(all) {
    var N = rin().c, D = fullRoster(), O = D.classes || {}, ok = function (c) { return all || !GDIG || c.split('/')[1] === AR[GDIG]; };
    var nw = [], od = [], map = [], added = [], gone = [], grades = {};
    Object.keys(N).filter(ok).forEach(function (c) { grades[c.split('/')[1]] = 1; N[c].forEach(function (nm) { nw.push({ c: c, n: nm, t: toks(nm) }); }); });
    Object.keys(O).forEach(function (k) { var c = kz(k).replace(/\s/g, ''); if (!grades[c.split('/')[1]]) return; (O[k] || []).forEach(function (nm) { od.push({ k: k, c: c, n: nm, t: toks(nm) }); }); });
    var pass = function (lv, sameCls) { od.forEach(function (o) { if (o.m) return; var h = nw.filter(function (x) { return !x.m && x.c.split('/')[1] === o.c.split('/')[1] && (!sameCls || x.c === o.c) && same(o.t, x.t) >= lv; }); if (h.length !== 1) return; var rev = od.filter(function (y) { return !y.m && y.c.split('/')[1] === o.c.split('/')[1] && (!sameCls || y.c === o.c) && same(y.t, h[0].t) >= lv; }); if (rev.length === 1) { o.m = h[0]; h[0].m = o; } }); };
    pass(2, true); pass(1, true); pass(2, false); pass(1, false);
    od.forEach(function (o) { if (!o.m) { if (N[o.c]) gone.push(o); } else if (o.m.c !== o.c || o.m.n !== o.n) map.push(o); });
    nw.forEach(function (x) { if (!x.m) added.push(x); });
    return { N: N, D: D, od: od, map: map, added: added, gone: gone, k: map.length + added.length + gone.length, grades: grades };
  }
  /* ===== 🎯 الدور العادل في «تحقّق من فهمك» وعجلة الأسماء والأعواد و«من يجيب؟» =====
     لكل فصل «دورة» واحدة مشتركة بين كل الدروس والأدوات: يُختار عشوائيًّا ممن لم يأتِ دوره بعد، ولا يتكرر اسم حتى يُختار كل طلاب الفصل،
     ثم تبدأ دورة جديدة. الجميع متساوون مهما كانت درجاتهم. تُحفظ الدورة على الجهاز وتُستكمل في الحصة التالية. */
  var SIN = 'durus-score-in', RND = 'durus-round', SM = null, RM = null;
  function dstr(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function ck(c) { return kz(c).replace(/\s/g, ''); }
  function sin() {
    if (!SM) { try { SM = JSON.parse(localStorage.getItem(SIN) || 'null'); } catch (e) { } if (!SM || !SM.c) SM = { seq: 0, c: {} }; }
    return SM;
  }
  /* نسخة ثانية من الدرجات في IndexedDB (قد يكون التخزين المحلي ممتلئًا)، و«scores-local» يكتبها «سجل المتابعة» مباشرة إن كان على الجهاز نفسه */
  function rd(k, cb) { ldb(function (d) { try { var g = d.transaction('kv').objectStore('kv').get(k); g.onsuccess = function () { try { cb(JSON.parse(g.result || 'null')); } catch (e) { } }; } catch (e) { } }); }
  function readLocal() { rd('scores-local', function (L) { if (L && L.length) takeScores(L.map(function (x) { return ['|' + x[0], x[1]]; })); }); }
  rd('scores-in', function (o) { if (!o || !o.c) return; var L = []; Object.keys(o.c).forEach(function (c) { Object.keys(o.c[c]).forEach(function (nm) { L.push(['|R' + c.replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }) + 's|' + nm, o.c[c][nm].join(',')]); }); }); takeScores(L); });
  readLocal();
  function takeScores(items, seq) {
    var S = sin(), old = Date.now() / 1000 - 70 * 86400;
    items.forEach(function (x) {
      var p = String(x[0]).split('|'), m = /^R(\d\/\d)s$/.exec(p[1]), v = String(x[1]).split(',').map(Number); if (!m || v.length !== 7 || v.some(isNaN)) return;
      var c = kz(m[1]), T = S.c[c] = S.c[c] || {}, nm = window.durusFixName ? window.durusFixName(p[2]) : p[2]; if (!T[nm] || T[nm][0] <= v[0]) T[nm] = v;
    });
    Object.keys(S.c).forEach(function (c) { Object.keys(S.c[c]).forEach(function (nm) { if (S.c[c][nm][0] < old) delete S.c[c][nm]; }); });
    if (seq != null) S.seq = seq; if (!items.length && seq == null) return; var t = JSON.stringify(S); try { localStorage.setItem(SIN, t); } catch (e) { }
    ldb(function (d) { try { d.transaction('kv', 'readwrite').objectStore('kv').put(t, 'scores-in'); } catch (e) { } });
    if (panelOpen && edit == null) render();
  }
  /* الدورة: { t: وقت آخر تغيير، c: { الفصل: { u: [من جاء دورهم]، l: آخر اسم، k: رقم الدورة } } } */
  function rounds() {
    var o = null; try { o = JSON.parse(localStorage.getItem(RND) || 'null'); } catch (e) { }
    if (o && o.c && (!RM || o.t > RM.t)) RM = o; return RM || (RM = { t: 0, c: {} });
  }
  rd('round', function (o) { if (o && o.c && o.t > rounds().t) RM = o; });
  function saveRounds() {
    RM.t = Date.now(); var t = JSON.stringify(RM); try { localStorage.setItem(RND, t); } catch (e) { }
    ldb(function (d) { try { d.transaction('kv', 'readwrite').objectStore('kv').put(t, 'round'); } catch (e) { } });
  }
  function clsNames(c, list) { var C = roster().classes || {}, A = null; Object.keys(C).forEach(function (k) { if (ck(k) === c && (C[k] || []).length) A = C[k]; }); return A && list.every(function (x) { return A.indexOf(x) >= 0; }) ? A : list; }
  function round(cls, list) {
    var M = rounds(), c = ck(cls), T = M.c[c] || (M.c[c] = { u: [], l: '', k: 1 }), all = clsNames(c, list);
    return { T: T, all: all, left: all.filter(function (x) { return T.u.indexOf(x) < 0; }) };
  }
  window.durusEligible = function (cls, list) { return (list || []).slice(); };   // كل الطلاب لهم فرصة، ولا يُستبعد أحد
  /* يعيد { pick: الاسم المختار، show: الأسماء التي تدور على الشاشة } */
  window.durusFocus = function (cls, list) {
    if (!list || !list.length) return null;
    var X = round(cls, list), T = X.T;
    if (!X.left.length) { T.u = []; T.k = (T.k || 1) + 1; }   // أخذ الجميع دورهم: دورة جديدة
    var P = list.filter(function (x) { return T.u.indexOf(x) < 0; }); if (!P.length) P = list.slice();
    if (P.length > 1) P = P.filter(function (x) { return x !== T.l; });   // لا يتتالى الاسم نفسه بين نهاية دورة وبداية أخرى
    var w = P[Math.floor(Math.random() * P.length)]; if (T.u.indexOf(w) < 0) T.u.push(w); T.l = w; saveRounds();
    return { pick: w, show: list.slice() };
  };
  /* تنبيه قصير للمعلم، مرة واحدة لكل رسالة في الدرس */
  var noted = {};
  function note(t) {
    if (noted[t]) return; noted[t] = 1; var b = D.createElement('div'); b.setAttribute('data-prt-off', ''); b.textContent = t;
    b.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483000;max-width:86vw;background:#7c2d12;color:#fff;border-radius:14px;padding:10px 20px;font:700 19px/1.6 inherit;font-family:inherit;direction:rtl;box-shadow:0 8px 26px rgba(0,0,0,.35);cursor:pointer';
    b.onclick = function () { b.remove(); }; (D.fullscreenElement || D.body).appendChild(b); setTimeout(function () { b.remove(); }, 8000);
  }
  function wipeIfNew() { if (Object.keys(fullRoster().classes || {}).length) return; SM = RM = null; try { localStorage.removeItem(SIN); localStorage.removeItem(RND); } catch (e) { } ldb(function (d) { try { var o = d.transaction('kv', 'readwrite').objectStore('kv'); o.delete('scores-in'); o.delete('round'); o.delete('scores-local'); } catch (e) { } }); }   // سنة دراسية جديدة
  setTimeout(wipeIfNew, 1500);
  setInterval(refresh, 60000);
  function applyRoster() {
    var X = rosterDiff(true), D = X.D, S = D.stars || {}, C = {}; if (!Object.keys(X.grades).length) return;
    Object.keys(D.classes || {}).forEach(function (k) { if (!X.N[kz(k).replace(/\s/g, '')]) C[k] = (D.classes[k] || []).filter(function (nm) { return !X.map.some(function (m) { return m.k === k && m.n === nm; }); }); });
    var keyOf = {}; Object.keys(D.classes || {}).forEach(function (k) { keyOf[kz(k).replace(/\s/g, '')] = k; });
    Object.keys(X.N).forEach(function (c) { C[keyOf[c] || c] = X.N[c].slice(); });
    var o = load(), td = o.days[today()] || {};
    X.map.forEach(function (m) {
      var nk = keyOf[m.m.c] || m.m.c, a = m.k + '|' + m.n, b = nk + '|' + m.m.n; if (S[a]) { S[b] = (S[b] || 0) + S[a]; S[a] = 0; }
      /* مشاركة اليوم تنتقل مع الطالب إلى فصله واسمه الصحيحين، ويُرسل التصحيح إلى السجل */
      var e = (td[m.k] || {})[m.n]; if (e) { var t = td[nk] = td[nk] || {}; if (t[m.m.n]) { t[m.m.n].n += e.n; t[m.m.n].z = (t[m.m.n].z || 0) + (e.z || 0); } else t[m.m.n] = e; delete td[m.k][m.n]; }
    });
    o.days[today()] = td; save(o);
    /* الكتابة على الكشف الكامل مباشرة: لكل الصفوف */
    var cur = D.cur && C[D.cur] ? D.cur : Object.keys(C)[0] || '', G = D.curG || {}; Object.keys(G).forEach(function (g) { if (!C[G[g]]) delete G[g]; });
    D.classes = C; D.stars = S; D.cur = cur; D.curG = G; D.moves = {};
    var fr = null; try { fr = document.createElement('iframe'); fr.style.display = 'none'; document.body.appendChild(fr); fr.contentWindow.localStorage.setItem('durus-classes', JSON.stringify(D)); } catch (e) { try { localStorage.setItem('durus-classes', JSON.stringify(D)); } catch (e2) { } } if (fr) fr.remove();
    try { window.dispatchEvent(new Event('durus-roster')); } catch (e) { }
    edit = null; showDiff = false; pushSoon(300); render(); count();
  }
  /* زرا «✔ اعتماد الدرجة» و«✗ لم يُجب» المشتركان لأسئلة «تحقّق من فهمك»: الصحيحة لا تُحسب إلا بعد اعتماد المعلم */
  window.durusAnswer = function (box, name, ok) {
    if (!box || !name) return; if (!ok) { attempt(name); return; } if (!find(name)) return;
    var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-prt-off', '');
    b.style.cssText = 'display:inline-block;margin:8px 10px 0 0;border:0;border-radius:14px;padding:10px 20px;font:inherit;font-weight:800;background:#15803d;color:#fff;cursor:pointer;box-shadow:0 3px 0 #14532d';
    b.textContent = '✔ اعتماد الدرجة لـ' + String(name).split(' ').slice(0, 2).join(' ');
    var x = b.cloneNode(false); x.style.background = '#b91c1c'; x.style.boxShadow = '0 3px 0 #7f1d1d'; x.textContent = '✗ لم يُجب';
    x.onclick = function (e) { e.stopPropagation(); if (x.disabled) return; x.disabled = true; b.remove(); attempt(name); x.textContent = 'سُجّلت محاولة دون درجة'; x.style.opacity = .75; };
    b.onclick = function (e) { e.stopPropagation(); if (b.disabled) return; b.disabled = true; x.remove(); record(name); b.textContent = '✔ رُصدت الدرجة' + (link() && term() ? ' وتُرسل إلى السجل' : ''); b.style.opacity = .75; };
    var w = D.createElement('span'); w.style.cssText = 'display:inline-block;white-space:nowrap'; w.style.whiteSpace = 'normal'; w.appendChild(b); w.appendChild(x); w.appendChild(destBtn(find(name).c)); box.appendChild(w);
  };
  var lastRec = {};
  function record(name) {
    var f = find(name); if (!f) return false;
    var k = f.c + '|' + f.nm, now = Date.now(); if (lastRec[k] && now - lastRec[k] < 4000) return true;   // نفس الاختيار لا يُحسب مرتين
    lastRec[k] = now; add(f.c, f.nm, 1); pulse(); if (term()) told(f); else askTerm(function () { told(f); }); return true;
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
  D.addEventListener('stu-picked', function (e) { var c = e.target, b = c && c.querySelector && c.querySelector('.stu-badge b'); if (b && e.detail && e.detail.name) offer(e.detail.name, b); }, true);

  /* ===== الدرجة لمن يجيب =====
     بعد توقف أي أداة عند اسم طالب يظهر زرا الاعتماد في شريط الأداة نفسه (وإلا ففي شريط عائم أسفل الشاشة). */
  var chips = [];
  function unchip(el) { chips = chips.filter(function (c) { if (!c.b.isConnected || c.el === el || !c.el.isConnected) { c.b.remove(); return false; } return true; }); }
  function offer(name, el) {
    var f = find(name); if (!f || !el || !el.isConnected) return;
    var old = chips.filter(function (c) { return c.el === el && c.b.isConnected; })[0]; if (old && old.nm === f.nm && Date.now() - old.t < 3000) return;
    unchip(el);
    var b = D.createElement('span'), x; b.setAttribute('data-prt-off', ''); b.className = 'prtok';
    b.innerHTML = '<button type="button" class="y">✔ أجاب: اعتماد الدرجة</button><button type="button" class="x">✗ لم يُجب</button>';
    b.appendChild(destBtn(f.c));
    var Y = b.querySelector('.y'), X = b.querySelector('.x');
    Y.onclick = function (e) { e.stopPropagation(); if (Y.disabled) return; Y.disabled = true; X.remove(); record(f.nm); Y.textContent = '✔ رُصدت الدرجة لـ' + f.nm.split(' ')[0]; done(); };
    X.onclick = function (e) { e.stopPropagation(); if (X.disabled) return; X.disabled = true; Y.remove(); attempt(f.nm); X.textContent = 'سُجّلت محاولة دون درجة'; done(); };
    function done() { if (b.classList.contains('fl')) setTimeout(function () { b.remove(); }, 1800); }
    if ((x = el.closest('.qpbar,.stu-badge'))) x.appendChild(b);
    else if ((x = el.closest('.stu-win')) && x.querySelector('.stu-row')) x.querySelector('.stu-row').appendChild(b);
    else if (el.id === 'nm' && el.parentElement.querySelector('.sgacts')) { x = el.parentElement.querySelector('.sgacts'); x.parentNode.insertBefore(b, x); }
    else if (el.id === 'stuN') el.parentNode.insertBefore(b, el.nextSibling);
    else { D.querySelectorAll('.prtok.fl').forEach(function (z) { z.remove(); }); b.classList.add('fl'); var t = D.createElement('b'); t.textContent = f.nm; b.insertBefore(t, b.firstChild); (D.fullscreenElement || D.webkitFullscreenElement || D.body).appendChild(b); later(b, el); }
    chips.push({ el: el, b: b, nm: f.nm, t: Date.now() });
  }
  /* الشريط العائم لا يظهر لحظة اختيار الاسم فيغطي خيارات السؤال، بل بعد أن يجيب الطالب
     (أول لمسة على السؤال نفسه: خيار، كشف الحل، تحقّق…)؛ لمسات اختيار الطالب والتنقل لا تُظهره */
  var NOSHOW = '[data-stu],.stu-row,.stu-win,.qpbar,.stu-badge,select,.prtok,.prtd,.prtdlg,#prtHost,.ctl,.bot,footer,header,.tool,[data-pv],[data-nx]';
  /* في دروس محرك المحطات: يوضع الشريط فوق وسط الشريط السفلي، فلا يغطي السؤال ولا تفسير الإجابة */
  function dock(b, el) {
    if (!el.closest('.stus')) return; var f = Array.prototype.filter.call(D.querySelectorAll('footer,.bot,.foot'), function (x) { return x.offsetWidth > innerWidth * 0.6; })[0]; if (!f) return;
    var r = f.getBoundingClientRect(), h = b.offsetHeight; b.style.top = Math.max(r.top + 2, r.top + (r.height - h) / 2) + 'px'; b.style.bottom = 'auto';
  }
  function later(b, el) {
    b.style.display = 'none';
    var h = function (ev) {
      if (!b.isConnected) { D.removeEventListener('click', h, true); return; }
      var t = ev.target; if (!t || !t.closest) return; var bt = t.closest('button');
      if (t.closest(NOSHOW) && !(bt && /كشف/.test(bt.textContent))) return;
      D.removeEventListener('click', h, true);
      setTimeout(function () { if (!b.isConnected) return; b.style.display = ''; dock(b, el); }, 700);
    };
    D.addEventListener('click', h, true);
  }
  /* أدوات تكتب الاسم مرة واحدة بلا دوران: نتيجة عجلة الأسماء والقرعة، وبطاقة «يجيب الآن» */
  function fixedName(node) {
    if (!node || node.nodeType !== 1 || !node.querySelector) return;
    var e = node.matches('.stu-name,.stu-badge') ? node : node.querySelector('.stu-name,.stu-badge'); if (!e) return;
    if (e.classList.contains('stu-badge')) { e = e.querySelector('b'); if (!e || e.classList.contains('sp')) return; }
    setTimeout(function () { if (e.isConnected) offer(textOf(e), e); }, 0);
  }

  /* التقاط تلقائي: أدوات «من يجيب؟» في الدروس تُدير الأسماء بسرعة ثم تتوقف عند اسم واحد.
     نراقب كل عنصر يتغيّر نصه بسرعة (٣ مرات فأكثر) ثم يستقر ثانية: إن كان النص اسمًا من الكشف ظهر بجانبه زر اعتماد الدرجة. */
  var watch = new Map();
  function textOf(el) { return (el.textContent || '').trim(); }
  function touch(el) {
    if (!el || el.nodeType !== 1 || el.closest('#prtHost') || el.closest('[data-prt-off]')) return;   // أسئلة الدروس: تُحتسب بالإجابة الصحيحة لا بالاختيار
    if (chips.length && chips.some(function (c) { return c.el === el && textOf(el).indexOf(c.nm) < 0; })) unchip(el);   // بدأ اختيار جديد: لا تُعتمد درجة للاسم السابق
    var t = textOf(el); if (t.length < 3 || t.length > 60) return;
    var w = watch.get(el), now = Date.now();
    if (!w) { w = { c: 0, t0: now, tm: 0 }; watch.set(el, w); }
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
    if (best) offer(textOf(best), best);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      var el = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (el && el.childElementCount <= 2) touch(el);
      if (m.addedNodes) for (var i = 0; i < m.addedNodes.length; i++) fixedName(m.addedNodes[i]);
    });
  }).observe(D.documentElement, { subtree: true, childList: true, characterData: true });

  /* ===== زر الشريط ولوحة الإحصائية ===== */
  var btn = null, host = null, R = null, panelOpen = false, cls = '', edit = null, justSent = false;
  function pulse() { if (!btn) return; btn.classList.remove('pp'); void btn.offsetWidth; btn.classList.add('pp'); count(); }
  function count() {
    if (!btn) return; var o = load(), dd = o.days[today()] || {}, s = 0;
    myClasses().forEach(function (c) { s += Object.keys(dd[c] || {}).filter(function (nm) { return fresh(dd[c][nm]) > 0; }).length; });
    var b = btn.querySelector('b'), v = n(s); if (b && b.textContent !== v) b.textContent = v;
  }
  var css = D.createElement('style');
  css.textContent = '.prtok{display:inline-flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin:4px 6px;direction:rtl}.prtok button,.qpbar .prtok button{font:inherit;font-size:18px;font-weight:800;border:0;border-radius:14px;padding:8px 16px;cursor:pointer;color:#fff;background:#15803d;box-shadow:0 3px 0 #14532d;width:auto;height:auto}.prtok button.x,.qpbar .prtok button.x{background:#b91c1c;box-shadow:0 3px 0 #7f1d1d}.prtok button:disabled{opacity:.8;cursor:default}.prtok.fl{position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:2147482000;background:#fffdf7;border:2px solid #0f766e;border-radius:18px;padding:8px 14px;box-shadow:0 8px 28px rgba(0,0,0,.35);margin:0;color:#1f2937;font-size:20px}.prtok.fl{flex-wrap:nowrap;white-space:nowrap;bottom:70px;padding:6px 12px;font-size:18px}.prtok.fl button{padding:6px 14px;font-size:17px}' +
    '.prtd,.prtok button.prtd,.qpbar .prtok button.prtd{font:inherit;font-size:18px;font-weight:800;line-height:1.5;border:2px solid #0f766e;border-radius:14px;padding:6px 14px;margin:4px 6px;background:#ecfdf5;color:#134e4a;cursor:pointer;box-shadow:none;width:auto;height:auto;white-space:normal}.prtok button.prtd{margin:0}.prtd.no,.prtok button.prtd.no,.qpbar .prtok button.prtd.no{border-color:#b45309;background:#fef3c7;color:#7c2d12}.prtok.fl button.prtd{font-size:16px;padding:4px 10px}.prtok.fl{width:max-content;max-width:96vw;box-sizing:border-box;flex-wrap:wrap}' +
    '.prtdlg{position:fixed;inset:0;z-index:2147483200;background:rgba(15,23,42,.6);display:grid;place-items:center;direction:rtl}.prtdlg>div{width:min(560px,92vw);max-height:94vh;overflow:auto;box-sizing:border-box;background:#fffdf7;color:#1f2937;border-radius:22px;padding:20px 22px;display:flex;flex-direction:column;gap:10px;text-align:center}.prtdlg h3{margin:0;font-size:26px;color:#0f766e}.prtdlg p{margin:0;font-size:18px;font-weight:700;color:#475569}.prtdlg button{font:inherit;font-size:21px;font-weight:800;border:2px solid #0f766e;border-radius:14px;padding:11px;background:#fff;color:#134e4a;cursor:pointer;width:auto;height:auto}.prtdlg button.on{background:#0f766e;color:#fff}.prtdlg button.c{border-color:#cbd5e1;color:#475569;font-size:18px;padding:7px}' +
    '.prttold{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483100;width:max-content;box-sizing:border-box;max-width:92vw;background:#14532d;color:#fff;border-radius:14px;padding:10px 22px;font-size:20px;font-weight:800;direction:rtl;pointer-events:none;box-shadow:0 8px 26px rgba(0,0,0,.35)}' +
    '.prtb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:8px 14px;font:inherit;font-weight:800;font-size:16px;background:#0f766e;color:#fff;cursor:pointer;box-shadow:0 3px 0 #0b4f4a;white-space:nowrap}.prtb b{background:#fff;color:#0f766e;border-radius:99px;padding:0 8px;font-size:15px}.prtb.pp{animation:prtP .6s}@keyframes prtP{40%{transform:scale(1.18)}}' +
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
    panelOpen = true; render(); fetchRoster();
  }
  /* نص النقل: على الآيباد لكل تطبيق مثبّت تخزين مستقل، فتنتقل المشاركات إلى السجل بالنسخ واللصق */
  function payload(D0) {
    var o = load(), days = D0 || o.days, out = { v: 1, days: {} }, ks = Object.keys(days).sort().slice(-45);
    ks.forEach(function (d) { var dd = days[d] || {}, keep = {}; Object.keys(dd).forEach(function (c) { var m = {}; Object.keys(dd[c] || {}).forEach(function (nm) { if (o.up[d + '|' + c + '|' + nm]) return; m[nm] = { n: dd[c][nm].n, t: dd[c][nm].t || term() }; }); if (Object.keys(m).length) keep[c] = m; }); if (Object.keys(keep).length) out.days[d] = keep; });
    return 'DURUS-PARTS:' + btoa(unescape(encodeURIComponent(JSON.stringify(out))));
  }
  function close() { panelOpen = false; edit = null; setup = false; justSent = false; if (R) R.innerHTML = ''; count(); }
  function render() {
    if (!R) return;
    /* تثبيت القائمة: نحفظ موضع التمرير ونعيده بعد كل تحديث فلا تقفز إلى الأعلى */
    var bd0 = R.querySelector('.bd'), keepTop = bd0 ? bd0.scrollTop : 0;
    var o = load(), day = today(), dd = o.days[day] || {}, cs = myClasses(), r = roster();
    var names = (r.classes && r.classes[cls]) || [], got = dd[cls] || {}, att = (attLoad()[day] || {})[cls] || {};
    var isUp = function (x) { return !!(got[x] && o.up[day + '|' + cls + '|' + x]); }, moved = names.filter(isUp).length, nNew = names.filter(function (x) { return fresh(got[x]) > 0; }).length;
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
      '.nm u{text-decoration:none;color:#4338ca;font-weight:900}.ft{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 18px;border-top:1px solid #e5e7eb;background:#f8fafc}' +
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
      '.lk{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#eef2ff;border:2px solid #6366f1;border-radius:14px;padding:10px 14px;font-size:18px;font-weight:700;color:#312e81}.lk.col{flex-direction:column;align-items:stretch}.lk input{font:inherit;font-size:16px;padding:10px;border-radius:10px;border:2px solid #a5b4fc}.ul{margin-inline-start:auto;border:0;background:none;font:inherit;font-size:14px;color:#64748b;text-decoration:underline;cursor:pointer}' +
      '</style><div class="bg"><div class="pn"><div class="hd"><h2>📊 المشاركون اليوم · ' + esc(dayLabel(day)) + '</h2><button class="x" data-sp>' + (spkOn() ? '🔊 صوت أ. جيو عند الاختيار: يعمل' : '🔇 صوت أ. جيو عند الاختيار: متوقف') + '</button><button class="x" data-x>إغلاق ✕</button></div><div class="bd">' + linkHTML() +
      (cs.length ? focusHTML() + '<div class="row"><select data-c>' + cs.map(function (c) { return '<option value="' + esc(c) + '"' + (c === cls ? ' selected' : '') + '>الفصل ' + esc(kz(c)) + '</option>'; }).join('') + '</select>' +
        (link() ? '<span class="st">جديد: ' + n(nNew) + '</span><span class="pd ok">✓ نُقل اليوم إلى السجل: ' + n(moved) + ' من ' + n(names.length) + '</span>' : '<span class="st">شارك ' + n(part) + ' من ' + n(names.length) + ' (' + n(pct) + '٪)</span>') + '<div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="tip">✔ <b>الدرجة لمن يجيب:</b> اختيار الاسم وحده لا يُحسب في أي أداة. تُرصد الدرجة بعد ضغط المعلم «✔ اعتماد الدرجة»، وإجابة الخطأ أو «✗ لم يُجب» تظهر «محاولة» دون درجة. ✋ لتعديل درجة طالب: المس اسمه، ثم استخدم الزرين الكبيرين ＋ و −.' + (link() ? ' 🔄 بعد وصول الدرجة إلى السجل يعود عدد الطالب إلى الصفر وتبقى علامة ✓. كل يوم شارك فيه الطالب = درجة واحدة في السجل.' : ' بعد «انقل المشاركات للسجل» تُصفَّر المشاركات هنا ويبدأ العدّ من جديد.') + '</div>' +
        '<div class="gr">' + names.map(function (x, i) { var g = fresh(got[x]); return '<button class="nm' + (g ? ' on' : '') + '" data-i="' + i + '"><span>' + esc(x) + '</span><b' + (g ? '' : ' class="z0"') + '>' + n(g) + '</b>' + (isUp(x) ? '<u title="وصلت إلى السجل">✓</u>' : '') + (att[x] ? '<em>محاولة ' + n(att[x]) + '</em>' : '') + '</button>'; }).join('') + '</div>' +
        (extra.length ? '<div class="tip">أسماء مسجلة ليست في كشف الفصل الحالي: ' + extra.map(esc).join('، ') + '</div>' : '')
        : '<div class="tip">لا توجد فصول بأسماء الطلاب بعد. أضفها من زر «🏫 الفصول».</div>') +
      '</div><div class="ft"' + (link() ? ' hidden style="display:none"' : '') + '><button class="go" data-t>📋 انقل المشاركات للسجل (ثم تصفير)</button>' +
      (o.arch ? '<span class="pd ok">✓ آخر نقل: ' + esc(o.arch.t) + ' (' + n(o.arch.k) + ' تسجيل) — صُفّرت وبدأ العدّ من جديد</span><button class="go go2" data-rc>📋 انسخ آخر نقل مرة أخرى</button><button class="go go2" data-ud>↩ تراجع عن التصفير</button>' : '') +
      (sent ? '<span class="pd ok">✓ نُقلت مشاركات اليوم لهذا الفصل</span>' : '') +
      (pend.length ? '<span class="pd">لم يُنقل بعد: ' + pend.slice(0, 4).map(function (p) { return esc(dayLabel(p.d)) + ' (' + esc(kz(p.c)) + '): ' + n(p.m); }).join(' • ') + (pend.length > 4 ? ' …' : '') + '</span>' : '') +
      '</div><div class="cp" data-cp' + (justSent ? '' : ' hidden') + '><b>✓ نُسخت المشاركات وصُفّرت هنا.</b> افتح «سجل المتابعة» من أيقونته، ثم اضغط «📥 مشاركات الدروس» ← «📋 لصق المشاركات المنسوخة».<textarea readonly data-code>' + (justSent && o.arch ? esc(o.arch.code) : '') + '</textarea></div>' + edHTML() + '</div></div>';
    var $ = function (s) { return R.querySelector(s); };
    /* بطاقة الربط الآلي: الفترة + حالة الإرسال */
    function linkHTML() {
      var l = link(), t = term(), q = l ? diff().length : 0, noT = 0;
      if (l && !t) Object.keys(dd).forEach(function (c) { noT += Object.keys(dd[c]).length; });
      if (!l) return '<div class="lk"><b>🔗 النقل الآلي إلى سجل المتابعة غير مفعّل</b><span>الفترة:</span><select data-tm><option value="">— اختر الفترة —</option>' + Object.keys(TERMS).map(function (k) { return '<option value="' + k + '"' + (k === t ? ' selected' : '') + '>' + TERMS[k] + '</option>'; }).join('') + '</select><button class="go go2" data-lk>تفعيل النقل الآلي</button></div>' +
        (setup ? '<div class="lk col"><span>من «سجل المتابعة» ← «📥 مشاركات الدروس» ← «🔗 الربط الآلي» انسخ <b>رمز الربط</b>، ثم الصقه هنا مرة واحدة فقط:</span><input data-li placeholder="DURUS-LINK:…" dir="ltr" autocomplete="off"><span data-lm></span></div>' : '');
      return '<div class="lk"><b>🔗 ترصد آليًّا في:</b><select data-tm><option value="">— اختر الفترة —</option>' + Object.keys(TERMS).map(function (k) { return '<option value="' + k + '"' + (k === t ? ' selected' : '') + '>' + TERMS[k] + '</option>'; }).join('') + '</select>' +
        (!t ? '<span class="pd">اختر الفترة ليبدأ النقل' + (noT ? ' (' + n(noT) + ' بانتظارك)' : '') + '</span>' : upState === 'key' ? '<span class="pd">رمز الربط لم يعد صالحًا: ألغِ الربط وأعد لصقه من السجل</span>' : upState === 'err' ? '<span class="pd">⚠ تعذّر الاتصال، ' + n(q) + ' محفوظة هنا وستُرسل تلقائيًّا</span><button class="go go2" data-ps>أرسل الآن</button>' : q ? '<span class="pd">⏳ جارٍ الإرسال: ' + n(q) + '</span>' : '<span class="pd ok">✓ كل المشاركات المعتمدة أُرسلت إلى السجل</span>') +
        '<button class="ul" data-ul>إلغاء الربط</button></div>' + rosterHTML();
    }
    /* أعداد فقط دون أسماء ولا درجات: اللوحة قد تظهر أمام الطلاب */
    function focusHTML() {
      if (!names.length) return ''; var X = round(cls, names), d = X.all.length - X.left.length;
      return '<div class="tip">🎯 <b>الدور العادل:</b> يُختار كل طالب مرة واحدة، ولا يتكرر اسم حتى يأخذ الجميع دورهم. جاء دور <b>' + n(d) + '</b> من ' + n(X.all.length) + '، وبقي <b>' + n(X.left.length) + '</b>. <button class="ul" data-nr>ابدأ الدورة من جديد</button></div>';
    }
    function rosterHTML() {
      var X = rosterDiff(false); if (!X.k) return '';
      var li = function (t, A, f) { return A.length ? '<div><b>' + t + ' (' + n(A.length) + '):</b> ' + A.slice(0, 40).map(f).join('، ') + '</div>' : ''; };
      return '<div class="lk" style="background:#fff7ed;border-color:#f59e0b;color:#7c2d12"><b>👥 أسماء الدروس تختلف عن سجل المتابعة في ' + n(X.k) + ' موضعًا</b><button class="go go2" data-rv>' + (showDiff ? 'إخفاء' : 'عرض الفروق') + '</button><button class="go" data-ra>✔ اعتمد أسماء السجل</button>' +
        (showDiff ? '<div style="flex:1 1 100%;font-size:17px;line-height:1.8">' +
          li('↔ نقل إلى فصله في السجل', X.map.filter(function (m) { return m.m.c !== m.c; }), function (m) { return esc(m.m.n) + ' من ' + esc(m.c) + ' إلى ' + esc(m.m.c); }) +
          li('✎ تصحيح الكتابة', X.map.filter(function (m) { return m.m.c === m.c; }), function (m) { return esc(m.n) + ' ← ' + esc(m.m.n); }) +
          li('＋ إضافة', X.added, function (x) { return esc(x.n) + ' (' + esc(x.c) + ')'; }) +
          li('✕ حذف من الدروس (غير موجود في السجل)', X.gone, function (x) { return esc(x.n) + ' (' + esc(x.c) + ')'; }) + '</div>' : '') + '</div>';
    }
    if ($('[data-rv]')) $('[data-rv]').onclick = function () { showDiff = !showDiff; render(); };
    if ($('[data-ra]')) $('[data-ra]').onclick = function () { if (!this.dataset.s) { this.dataset.s = 1; this.textContent = 'اضغط مرة أخرى للتأكيد'; return; } applyRoster(); };
    if ($('[data-nr]')) $('[data-nr]').onclick = function () { if (!this.dataset.s) { this.dataset.s = 1; this.textContent = 'اضغط مرة أخرى للتأكيد'; return; } var T = round(cls, names).T; T.u = []; saveRounds(); render(); };
    if ($('[data-lk]')) $('[data-lk]').onclick = function () { setup = !setup; render(); };
    if ($('[data-li]')) $('[data-li]').oninput = function () {
      var l = decodeLink(this.value), m = $('[data-lm]'); if (!this.value.trim()) { m.textContent = ''; return; } if (!l) { m.textContent = 'الرمز غير مكتمل. انسخه من السجل كما هو.'; return; }
      m.textContent = '⏳ جارٍ التحقق من الربط…';
      api(l, { action: 'ping' }).then(function () { saveLink(l); setup = false; upState = ''; render(); pushSoon(300); }, function () { m.textContent = '⚠ لم ينجح الاتصال. تأكد من الإنترنت ثم الصق الرمز مرة أخرى.'; });
    };
    if ($('[data-tm]')) $('[data-tm]').onchange = function () { setTerm(this.value); render(); };
    if ($('[data-ps]')) $('[data-ps]').onclick = push;
    if ($('[data-ul]')) $('[data-ul]').onclick = function () { if (this.dataset.s) { saveLink(null); upState = ''; render(); } else { this.dataset.s = 1; this.textContent = 'اضغط مرة أخرى للتأكيد'; } };
    var bd1 = R.querySelector('.bd'); if (bd1 && keepTop) bd1.scrollTop = keepTop;
    $('[data-x]').onclick = close;
    $('[data-sp]').onclick = function () { try { localStorage.setItem(SPK, spkOn() ? '0' : '1'); } catch (e) { } lastPick = 0; if (spkOn()) pickVoice(); render(); };
    $('.bg').onclick = function (e) { if (e.target === this) close(); };
    var sel = $('[data-c]'); if (sel) sel.onchange = function () { cls = this.value; edit = null; render(); };
    /* حل جذري للتعديل: لمس الاسم لا يغيّر الدرجة، بل يفتح بطاقة كبيرة بزرين واضحين ＋ و − */
    function edHTML() {
      if (edit == null || !names[edit]) return '';
      var nm = names[edit], g = got[nm], v = fresh(g), u = isUp(nm);
      return '<div class="edb" data-edb><div class="ed"><h3>' + esc(nm) + '</h3><div class="sub">الفصل ' + esc(kz(cls)) + (u ? ' · ✓ درجة اليوم وصلت إلى السجل' : ' · مشاركات اليوم') + (att[nm] ? ' · محاولات: ' + n(att[nm]) : '') + '</div>' +
        '<div class="ctr"><button class="big pl" data-pl aria-label="زيادة">＋</button><div class="num">' + n(v) + '<small>مشاركة</small></div><button class="big mi" data-mi aria-label="إنقاص"' + (v ? '' : ' disabled') + '>−</button></div>' +
        '<div class="rw"><button class="dn" data-dn>تم ✔</button>' + (u ? '<button class="z" data-z>↩ سحب درجة اليوم من السجل</button>' : v ? '<button class="z" data-z>تصفير درجة اليوم</button>' : '') + '</div></div></div>';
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
          Object.keys(o2.days).forEach(function (d) { Object.keys(o2.days[d] || {}).forEach(function (c) { var t = (b.days[d] = b.days[d] || {})[c] = b.days[d][c] || {}; Object.keys(o2.days[d][c] || {}).forEach(function (nm) { t[nm] = { n: o2.days[d][c][nm].n, t: o2.days[d][c][nm].t || term() }; }); }); });
          localStorage.setItem(IB, JSON.stringify(b)); } catch (e) { }
        o2.days = {}; o2.sent = {}; o2.up = {}; o2.copied = ''; save(o2); justSent = true;
        try { localStorage.setItem(ATK, '{}'); } catch (e) { }
        lastRec = {}; edit = null; render(); count();
      });
    };
    var rc = $('[data-rc]'); if (rc) rc.onclick = function () { var o = load(); if (!o.arch) return; copyText(o.arch.code, $('[data-code]'), function () { rc.textContent = '✓ نُسخت مرة أخرى'; }); };
    var ud = $('[data-ud]'); if (ud) ud.onclick = function () {
      var o = load(), A = o.arch; if (!A) return;
      Object.keys(A.days || {}).forEach(function (d) { Object.keys(A.days[d] || {}).forEach(function (c) { Object.keys(A.days[d][c] || {}).forEach(function (nm) {
        var t = ((o.days[d] = o.days[d] || {})[c] = o.days[d][c] || {}), e = A.days[d][c][nm], x = t[nm] || (t[nm] = { n: 0, l: {} }); x.n += e.n || 0; if (!x.t && e.t) x.t = e.t; Object.keys(e.l || {}).forEach(function (l) { x.l[l] = 1; }); }); }); });
      try { var at = attLoad(), aa = A.att || {}; Object.keys(aa).forEach(function (d) { Object.keys(aa[d] || {}).forEach(function (c) { Object.keys(aa[d][c] || {}).forEach(function (nm) { var z = ((at[d] = at[d] || {})[c] = at[d][c] || {}); z[nm] = (z[nm] || 0) + aa[d][c][nm]; }); }); }); localStorage.setItem(ATK, JSON.stringify(at)); } catch (e) { }
      delete o.arch; save(o); render(); count();
    };
  }
})();
