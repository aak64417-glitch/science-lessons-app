/* slidegoal.js — «🎯 هدف الشريحة»: يبيّن في كل شريحة الهدف الذي تحققه من أهداف الدرس،
   وبجانبه زر «🧠 تحقّق» يفتح أسئلة هذا الهدف مباشرة مع معيار التحقق (٧٥٪ فأكثر).
   يحدَّد الهدف بمطابقة كلمات الشريحة مع نص الهدف وأسئلته في بنك تحقق الأهداف (GOALQ).
   الشريحة التي لا تطابق هدفًا بوضوح تأخذ هدف الشريحة التي قبلها، والغلاف وشرائح عرض الأهداف بلا شارة. */
(function () {
  "use strict";
  if (window.__slidegoal) return; window.__slidegoal = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩', C = window.SLIDEGOAL || {};
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STOP = ' من في على الى عن التي الذي الذين هذه هذا ذلك تلك كل بين ما ماذا لماذا كيف اي هل او ثم قد لا ان مع عند بعد قبل كان يكون تكون هي هو لها له فيها بها منها عليها اذا لم لن حتى غير بعض عندما اكثر اقل احد ايضا كما مثل جدا فقط نحو خلال حول اجب اختر ضع صحيحه صحيح خطا عبارة العباره الاتيه التاليه يلي اكتب اذكر وضح ';
  function norm(s) {
    return String(s || '').replace(/[ً-ْـٰ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^ء-يa-zA-Z]+/g, ' ');
  }
  function toks(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (w.length < 3) return;
      w = w.replace(/^(وال|بال|كال|فال|لل)/, '').replace(/^ال/, '');
      if (w.length > 4 && /^[وفب]/.test(w)) w = w.slice(1);
      w = w.replace(/(ات|ون|ين|يه|ها|هم|ان)$/, function (m) { return w.length - m.length >= 3 ? '' : m; });
      if (w.length >= 5) w = w.replace(/[هي]$/, '');
      if (w.length >= 6) w = w.replace(/[هي]$/, '');
      if (w.length >= 5 && /^[يتنا]/.test(w)) w = w.slice(1);
      if (w.length < 3 || STOP.indexOf(' ' + w + ' ') >= 0) return;
      out.push(w);
    });
    return out;
  }

  var P = null, IDF = {}, GOALS = [];
  function build() {
    var b = window.gqBank && window.gqBank(); if (!b || !b.goals || !b.qs) return false;
    GOALS = b.goals; P = GOALS.map(function () { return {}; });
    function add(i, s, w) { toks(s).forEach(function (t) { P[i][t] = (P[i][t] || 0) + w; }); }
    GOALS.forEach(function (g, i) { add(i, g, 3); });
    b.qs.forEach(function (q) { var i = q.g - 1; if (!P[i]) return; add(i, q.q, 1); if (q.o && q.o[q.a] != null) add(i, q.o[q.a], 1); add(i, q.x, 0.7); });
    var df = {}; P.forEach(function (p) { Object.keys(p).forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });
    Object.keys(df).forEach(function (t) { IDF[t] = Math.log(1 + GOALS.length / df[t]); });
    return true;
  }
  function slideText(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('.sgoal,.stgs,.qpbar,.gqb,.spotb,.toolsb,script,style,.k1sbar,nav,button.next,.nextbig'), function (x) { x.remove(); });
    return c.textContent || '';
  }
  function score(text) {
    var ts = toks(text), seen = {}, sc = GOALS.map(function () { return 0; });
    ts.forEach(function (t) {
      if (seen[t]) return; seen[t] = 1;
      P.forEach(function (p, i) { if (p[t]) sc[i] += IDF[t] * Math.min(1.5, 0.6 + p[t] / 3); });
    });
    return { sc: sc, n: Object.keys(seen).length };
  }
  function isGoalList(text) {
    var nt = norm(text), hits = 0;
    GOALS.forEach(function (g) { var k = norm(g).trim().split(' ').slice(0, 4).join(' '); if (k.length > 8 && nt.indexOf(k) >= 0) hits++; });
    return hits >= 2;
  }

  var last = 0, lastKey = '', mem = {};
  function slideEl() {
    if (C.target) return D.querySelector(C.target);
    var a = window.AUTOZOOM && D.querySelector(window.AUTOZOOM.target);
    return a || null;
  }
  function keyOf(el) { var h = el.querySelector('h1,h2,h3'); return (h ? h.textContent : '').trim() + '|' + slideText(el).replace(/\s+/g, '').length; }
  /* خطة الدرس في المحرك (صف لكل شريحة فيه رقم الهدف): هي المرجع الأول */
  var ROW = null;
  if (window.SK && typeof SK.badges === 'function' && !SK.__sg) {
    var ob = SK.badges; SK.__sg = 1;
    SK.badges = function (r) { ROW = r; return ob.apply(this, arguments); };
  }
  function goalsOf(txt) {
    txt = String(txt || '').replace(/\d/g, function (d) { return AR[d]; });
    var nums = (txt.match(/[٠-٩]+/g) || []).map(function (x) { return +x.replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }); });
    if (!nums.length) return null;
    if (/[–\-]/.test(txt) && nums.length === 2) { var a = []; for (var i = nums[0]; i <= nums[1]; i++) a.push(i); return a; }
    return nums.filter(function (x) { return x >= 1 && x <= GOALS.length; });
  }
  function planGoals() {
    if (!ROW || !D.querySelector('.k1sbar .stgs')) return null;
    var gs = goalsOf(ROW.g); return gs && gs.length ? gs : null;
  }
  function decide(el) {
    var pg = planGoals(); if (pg) return pg;
    /* الشريحة الأولى (الغلاف/المقدمة التشويقية) بلا شارة */
    var sib = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.tagName === el.tagName && c.className.split(' ')[0] === el.className.split(' ')[0]; }) : [];
    if (window.E && typeof E.idx === 'number') { if (E.idx === 0) return 0; } else if (sib.length > 2 && sib[0] === el) return 0;
    if (/(cover|hero|intro|splash)/i.test(el.className + ' ' + (el.id || ''))) return 0;
    if (ROW !== null && D.querySelector('.k1sbar')) return 0;
    var text = slideText(el), k = keyOf(el);
    if (mem[k] !== undefined) return mem[k];
    var hd = el.querySelector('h1,h2,h3'), ht = hd ? hd.textContent : text.slice(0, 80);
    if (/(التقويم الختامي|تقويم ختامي|اختبر نفسك|تحديات|بطاقة الخروج|مراجعة الدرس|مراجعة الفصل|الخلاصة|ملخص|خريطة المفاهيم|قياس تحقق)/.test(ht)) return (mem[k] = GOALS.map(function (_, i) { return i + 1; }));
    if (/(تقويم قبلي|استرجاع|شريط الذكريات|لغز|تهيئة|الافتتاحية|مقدمة|قبل القراءة|أهداف الدرس|الأهداف والمفردات|المفردات|خطة الدرس|توجيه القراءة|المطوي)/.test(ht)) return (mem[k] = 0);
    var g = 0;
    if (!isGoalList(text)) {
      var r = score(text), best = 0, sec = 0, bi = -1;
      r.sc.forEach(function (v, i) { if (v > best) { sec = best; best = v; bi = i; } else if (v > sec) sec = v; });
      if (bi >= 0 && best >= (C.min || 2.2) && best >= sec * 1.2) g = bi + 1;
      else if (r.n > 6) g = last;
    }
    mem[k] = g; return g;
  }

  var css = D.createElement('style');
  css.textContent = [
    '.sgoal{display:flex;letter-spacing:normal;text-transform:none;white-space:normal;font-family:inherit;text-shadow:none;align-items:center;gap:8px 10px;flex-wrap:wrap;width:auto;min-width:0;flex:1 1 auto;max-width:100%;box-sizing:border-box;margin:6px 0 8px;padding:5px 6px 5px 14px;border-radius:14px;background:#fff6d8;border:2.5px solid #e2a43a;color:#4a3205;font-weight:800;font-size:19px;line-height:1.45;direction:rtl;text-align:start;}',
    '.sgoal .sgl{color:#8a5a00;white-space:nowrap}',
    '.sgoal .sgt{flex:0 1 auto;min-width:0}',
    '.sgoal button{border:0;border-radius:11px;padding:5px 14px;font:inherit;font-weight:800;font-size:17px;background:#6a3fd0;color:#fff;cursor:pointer;white-space:nowrap;box-shadow:0 3px 0 #45278f}'
  ].join('\n');
  D.head.appendChild(css);

  /* الشارة داخل عنوان الشريحة نفسه: لا تغيّر تخطيط الشبكات والصفوف في المحركات المختلفة */
  function place(el, chip) {
    var h = el.querySelector('h1,h2,h3');
    if (!h) { el.insertBefore(chip, el.firstChild); return; }
    h.appendChild(chip);
  }
  var busy = false, tm = 0;
  function update() {
    if (busy) return; busy = true;
    try {
      if (!P && !build()) { busy = false; return; }
      var el = slideEl(); if (!el || el.offsetParent === null) { busy = false; return; }
      var old = el.querySelector('.sgoal');
      var g = decide(el), gs = Array.isArray(g) ? g : (g ? [g] : []);
      var all = gs.length > 2 && gs.length >= GOALS.length;
      window.__slideGoal = all ? 0 : (gs[0] || undefined);
      if (!gs.length) { if (old) old.remove(); busy = false; return; }
      if (!Array.isArray(g)) last = g;
      var sig = gs.join(',');
      if (old && old.dataset.g === sig) { busy = false; return; }
      if (old) old.remove();
      var chip = D.createElement('div'); chip.className = 'sgoal'; chip.dataset.g = sig;
      var lab = all ? '🎯 هذه الشريحة تخدم جميع أهداف الدرس' : gs.length === 1 ? '🎯 هدف الشريحة ' + n(gs[0]) + ':' : '🎯 هدفا الشريحة ' + gs.map(n).join(' و') + ':';
      var txt = all ? '' : gs.map(function (i) { return esc(GOALS[i - 1] || ''); }).join(' • ');
      chip.innerHTML = '<span class="sgl">' + lab + '</span>' + (txt ? '<span class="sgt">' + txt + '</span>' : '') + '<button type="button">🧠 ' + (all ? 'قِس تحقق الأهداف' : 'تحقّق من فهمك') + '</button>';
      chip.querySelector('button').onclick = function (e) { e.stopPropagation(); if (window.gqOpen) window.gqOpen(all ? 0 : gs[0]); };
      place(el, chip);
    } catch (e) { }
    busy = false;
  }
  var t0 = 0;
  new MutationObserver(function () { if (busy) return; var now = Date.now(); if (!t0) t0 = now; clearTimeout(tm); tm = setTimeout(function () { t0 = 0; update(); }, now - t0 > 500 ? 0 : 120); })
    .observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  setTimeout(update, 600);
  window.slideGoal = { dbg: function () { var el = slideEl(); return el ? JSON.stringify(score(slideText(el)).sc.map(function (x) { return Math.round(x * 10) / 10; })) + ' row:' + JSON.stringify(ROW) : 'noel'; }, update: update, decide: function () { var el = slideEl(); return el ? decide(el) : -1; } };
})();
