/* lessoncard.js — «📋 بطاقة الدرس»: شاشة في بداية الدرس تربط كل هدف من أهدافه
   بالأنشطة والاستراتيجيات والموارد وأساليب التقويم المستخدمة فعلًا في محطاته.
   البيانات مستخرجة من محتوى الدرس نفسه وتُقرأ من window.LCARD (ملف tools/lcard/<الدرس>.js).
   تظهر عند فتح الدرس، وتنتقل أفقيًّا عند «ابدأ الدرس»، ويعيد فتحها لسان «📋 بطاقة الدرس» أو الحرف B. */
(function () {
  "use strict";
  var C = window.LCARD; if (!C || window.__lcard) return; window.__lcard = 1;
  var D = document, AR = '٠١٢٣٤٥٦٧٨٩';
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var GR = { '7': 'الأول المتوسط', '8': 'الثاني المتوسط', '9': 'الثالث المتوسط' }[C.grade] || '';

  var css = D.createElement('style');
  css.textContent = [
    '#lcard{position:fixed;inset:0;z-index:2147482500;direction:rtl;font-family:inherit;font-weight:600;background:#f4f1fb;color:#1d1a2e;display:flex;flex-direction:column;transition:transform .55s cubic-bezier(.65,0,.35,1);overflow:hidden}',
    '#lcard.off{transform:translateX(-102%)}',
    '#lcard *{box-sizing:border-box;white-space:normal;letter-spacing:normal;word-spacing:normal;text-transform:none;text-shadow:none}',
    '#lcard th,#lcard td{text-align:right;float:none;position:static;height:auto}',
    '#lcard .lc-hd{display:flex;align-items:center;gap:.7em;flex-wrap:wrap;padding:.55em 1.1em;background:linear-gradient(120deg,#2e1765,#6a3fd0);color:#fff}',
    '#lcard .lc-hd .ic{font-size:1.9em;line-height:1}',
    '#lcard .lc-hd h1{margin:0;font-size:1.55em;font-weight:800;line-height:1.25}',
    '#lcard .lc-hd .sub{font-size:.95em;color:#e6dcff;line-height:1.4}',
    '#lcard .lc-hd .sp{flex:1}',
    '#lcard .lc-hd .tag{background:#e2a43a;color:#2b1d05;border-radius:999px;padding:.2em .9em;font-weight:800;font-size:.95em;white-space:nowrap}',
    '#lcard .lc-bd{flex:1;min-height:0;padding:.6em 1em .4em;display:flex;flex-direction:column}',
    '#lcard .lc-q{margin:0 0 .45em;font-size:1.02em;color:#4b3f72}',
    '#lcard .lc-vp{flex:1;min-height:0;overflow:hidden;position:relative}',
    '#lcard .lc-track{display:flex;height:100%;transition:transform .5s cubic-bezier(.65,0,.35,1)}',
    '#lcard .lc-pg{flex:0 0 100%;height:100%;overflow:hidden}',
    '#lcard .lc-nav{display:none;align-items:center;justify-content:center;gap:1em;padding-top:.3em}',
    '#lcard .lc-nav.on{display:flex}',
    '#lcard .lc-nav button{border:2px solid #d9cff5;background:#fff;border-radius:12px;padding:.2em 1em;font:inherit;font-weight:800;color:#3b1f7a;cursor:pointer}',
    '#lcard .lc-nav button:disabled{opacity:.35;cursor:default}',
    '#lcard .dots i{display:inline-block;width:.7em;height:.7em;border-radius:50%;background:#d9cff5;margin:0 .2em}#lcard .dots i.on{background:#6a3fd0}',
    '#lcard table{width:100%;border-collapse:separate;border-spacing:0 .35em;table-layout:fixed}',
    '#lcard th{background:#3b1f7a;color:#fff;font-weight:800;padding:.4em .6em;text-align:right;font-size:1em}',
    '#lcard th:first-child{border-radius:0 14px 14px 0}#lcard th:last-child{border-radius:14px 0 0 14px}',
    '#lcard td{background:#fff;vertical-align:top;padding:.45em .6em;border-top:2px solid #e8e1f7;border-bottom:2px solid #e8e1f7;line-height:1.45}',
    '#lcard td:first-child{border-right:2px solid #e8e1f7;border-radius:0 14px 14px 0}#lcard td:last-child{border-left:2px solid #e8e1f7;border-radius:14px 0 0 14px}',
    '#lcard td.g{font-weight:800;color:#1f1650}',
    '#lcard td.g b{display:inline-grid;place-items:center;min-width:1.6em;height:1.6em;border-radius:50%;background:#6a3fd0;color:#fff;margin-left:.35em;font-size:.95em}',
    '#lcard td.g small{display:block;color:#7a6ea3;font-weight:600;font-size:.82em;margin-top:.2em}',
    '#lcard ul{margin:0;padding:0;list-style:none}',
    '#lcard li{position:relative;padding-right:1em;margin:.08em 0}',
    '#lcard li::before{content:"";position:absolute;right:.1em;top:.62em;width:.42em;height:.42em;border-radius:50%;background:var(--dot,#6a3fd0)}',
    '#lcard td.a{--dot:#e2a43a}#lcard td.r{--dot:#0f8b6e}#lcard td.s{--dot:#c2410c}',
    '#lcard tr.all td{background:#fff8e6;border-color:#f0d58a}',
    '#lcard tr.all td.g b{background:#e2a43a;color:#2b1d05}',
    '#lcard .em{color:#9b93b8}',
    '#lcard .lc-ft{display:flex;align-items:center;gap:.6em 1em;flex-wrap:wrap;padding:.5em 1.1em;background:#fff;border-top:2px solid #e8e1f7}',
    '#lcard .st{display:inline-flex;align-items:center;gap:.35em;background:#f1ecfd;border-radius:12px;padding:.25em .75em;font-weight:800;color:#3b1f7a;white-space:nowrap}',
    '#lcard .st i{font-style:normal;font-size:1.25em;color:#6a3fd0}',
    '#lcard .lc-ft .sp{flex:1}',
    '#lcard .by{color:#6b6390;font-size:.92em}',
    '#lcard .go{border:0;border-radius:16px;padding:.45em 1.4em;font:inherit;font-weight:800;font-size:1.15em;background:#e2a43a;color:#2b1d05;box-shadow:0 4px 0 #a8741c;cursor:pointer;white-space:nowrap}',
    '#lcard .go:active{transform:translateY(3px);box-shadow:0 1px 0 #a8741c}',
    '#lctab{position:fixed;left:0;bottom:92px;z-index:2147482400;border:0;border-radius:0 12px 12px 0;padding:.35em .6em;font:inherit;font-weight:800;font-size:15px;background:#3b1f7a;color:#fff;opacity:.82;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25);direction:rtl}',
    '#lctab:hover{opacity:1}',
    '@media print{#lctab{display:none}}'
  ].join('\n');
  D.head.appendChild(css);

  function list(a) {
    if (!a || !a.length) return '<span class="em">—</span>';
    return '<ul>' + a.map(function (x) { return '<li>' + n(esc(x)) + '</li>'; }).join('') + '</ul>';
  }
  function rowHTML(g, i) {
    return '<tr><td class="g"><b>' + n(i + 1) + '</b>' + n(esc(g.t)) + (g.st && g.st.length ? '<small>في: ' + n(esc(g.st.join('، '))) + '</small>' : '') + '</td>' +
      '<td class="a">' + list(g.acts) + '</td><td class="r">' + list(g.res) + '</td><td class="s">' + list(g.ass) + '</td></tr>';
  }
  var WIDE = C.wide ? '<tr class="all"><td class="g"><b>★</b>جميع الأهداف<small>التهيئة والختام والمسابقات</small></td>' +
    '<td class="a">' + list(C.wide.acts) + '</td><td class="r">' + list(C.wide.res) + '</td><td class="s">' + list(C.wide.ass) + '</td></tr>' : '';
  var HEAD = '<table><colgroup><col style="width:29%"><col style="width:24%"><col style="width:24%"><col style="width:23%"></colgroup>' +
    '<thead><tr><th>🎯 الهدف</th><th>🧩 الأنشطة والاستراتيجيات</th><th>🧪 الموارد والوسائل</th><th>📊 أساليب التقويم</th></tr></thead><tbody>';
  /* صفحات أفقية: عدد محدود من الأهداف في كل صفحة حتى يبقى الخط كبيرًا */
  function pagesHTML(per) {
    var G = C.goals || [], out = [], i;
    for (i = 0; i < G.length; i += per) out.push(G.slice(i, i + per).map(function (g, k) { return rowHTML(g, i + k); }).join(''));
    if (!out.length) out.push('');
    if (WIDE) { if ((G.length % per) && (G.length % per) < per) out[out.length - 1] += WIDE; else out.push(WIDE); }
    return out.map(function (r) { return '<div class="lc-pg">' + HEAD + r + '</tbody></table></div>'; }).join('');
  }
  var S = C.stats || {};

  var el = D.createElement('section'); el.id = 'lcard'; el.className = 'off'; el.setAttribute('aria-label', 'بطاقة الدرس');
  el.innerHTML =
    '<div class="lc-hd"><span class="ic">📋</span><div><h1>بطاقة الدرس: ' + esc(C.title) + '</h1>' +
    '<div class="sub">مواءمة أهداف الدرس مع الأنشطة والموارد وأساليب التقويم' + (GR ? ' · علوم الصف ' + GR : '') + (C.chapter ? ' · ' + esc(C.chapter) : '') + '</div></div>' +
    '</div>' +
    '<div class="lc-bd"><p class="lc-q">لكل هدف: ماذا يفعل الطالب؟ وبأي مورد؟ وكيف نتحقق من تعلّمه؟</p>' +
    '<div class="lc-vp"><div class="lc-track"></div></div><div class="lc-nav"><button type="button" class="pv">→ السابق</button><span class="dots"></span><button type="button" class="nx">التالي ←</button></div></div>' +
    '<div class="lc-ft">' +
    (S.goals ? '<span class="st"><i>' + n(S.goals) + '</i> أهداف</span>' : '') +
    (S.acts ? '<span class="st"><i>' + n(S.acts) + '</i> استراتيجية ونشاط</span>' : '') +
    (S.labs ? '<span class="st"><i>' + n(S.labs) + '</i> مختبر ومحاكاة</span>' : '') +
    (S.ass ? '<span class="st"><i>' + n(S.ass) + '</i> أداة تقويم</span>' : '') +
    (S.q ? '<span class="st"><i>' + n(S.q) + '</i> سؤال تحقق مرتبط بالأهداف</span>' : '') +
    '<span class="sp"></span><span class="by">معلم العلوم: أ. علي طاهر البقاشي</span>' +
    '<button class="go" type="button">ابدأ الدرس ←</button></div>';

  var tab = D.createElement('button'); tab.id = 'lctab'; tab.type = 'button'; tab.textContent = '📋 بطاقة الدرس'; tab.title = 'بطاقة الدرس (B)';

  /* ملاءمة الشاشة دون تمرير: يصغر الخط عند الحاجة فقط */
  var track = el.querySelector('.lc-track'), nav = el.querySelector('.lc-nav'), cur = 0, NP = 1;
  function over() {
    var vp = el.querySelector('.lc-vp'), h = vp.clientHeight;
    return Array.prototype.some.call(track.children, function (p) { return p.scrollHeight > h + 2; });
  }
  function go(i) {
    cur = Math.max(0, Math.min(NP - 1, i));
    track.style.transform = 'translateX(' + (cur * 100) + '%)';
    nav.querySelector('.pv').disabled = cur === 0; nav.querySelector('.nx').disabled = cur === NP - 1;
    Array.prototype.forEach.call(nav.querySelectorAll('.dots i'), function (d, k) { d.className = k === cur ? 'on' : ''; });
  }
  function fit() {
    var top = Math.max(17, Math.min(24, Math.round(Math.min(innerWidth / 58, innerHeight / 32)))), G = (C.goals || []).length;
    var per = [4, 3, 2, 1].filter(function (x) { return x <= Math.max(1, G); }), done = false;
    if (G <= 3) per.unshift(G);
    for (var a = 0; a < per.length && !done; a++) {
      track.innerHTML = pagesHTML(per[a]); NP = track.children.length;
      nav.className = 'lc-nav' + (NP > 1 ? ' on' : '');
      nav.querySelector('.dots').innerHTML = new Array(NP + 1).join('<i></i>');
      for (var fs = top; fs >= 16; fs--) { el.style.fontSize = fs + 'px'; if (!over()) { done = true; break; } }
    }
    if (!done) { for (fs = 15; fs >= 12 && over(); fs--) el.style.fontSize = fs + 'px'; }
    go(0);
  }
  nav.querySelector('.pv').addEventListener('click', function () { go(cur - 1); });
  nav.querySelector('.nx').addEventListener('click', function () { go(cur + 1); });
  function open() { el.style.display = 'flex'; fit(); requestAnimationFrame(function () { el.classList.remove('off'); }); tab.style.display = 'none'; }
  function close() { el.classList.add('off'); tab.style.display = ''; setTimeout(function () { if (el.classList.contains('off')) el.style.display = 'none'; }, 600); }
  el.querySelector('.go').addEventListener('click', close);
  tab.addEventListener('click', open);
  D.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'Escape' && !el.classList.contains('off')) { close(); e.stopPropagation(); }
    else if ((e.key === 'b' || e.key === 'B' || e.key === 'لا') && !e.ctrlKey && !e.metaKey) { if (el.classList.contains('off')) open(); else close(); }
  }, true);
  window.addEventListener('resize', function () { if (!el.classList.contains('off')) fit(); });
  window.LCARD_OPEN = open;

  function mount() {
    D.body.appendChild(el); /* لسان «بطاقة الدرس» العائم أُلغي بطلب المعلم؛ تُفتح البطاقة بالحرف B */
    if (/[?&#]nocard\b/.test(location.href)) { el.style.display = 'none'; return; }
    open();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
})();
