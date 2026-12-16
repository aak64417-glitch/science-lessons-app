/* kstd.js — وضع الشرائح لدروس محرك «المحطات» (K) بطريقة دروس الفصل الخامس (الأول المتوسط):
   ١) الشاشة ثابتة لا تتحرك إلى الأسفل أبدًا: رأس مختصر في الأعلى، وشريط تنقّل ثابت في الأسفل.
   ٢) الانتقال أفقي من اليمين إلى اليسار بين الشرائح.
   ٣) المحطة الطويلة تُقسَّم تلقائيًّا إلى شرائح تتسع للشاشة (حتى القوائم والبطاقات الطويلة تُقسَّم)،
      ويُتحقّق من كل شريحة بعد عرضها حتى لا يختفي أي جزء.
   ٤) خط أكبر وأعرض يناسب ضعاف النظر.
   ٥) شريط «الاستراتيجية المطبقة» أعلى كل محطة بدل الزر العائم. */
(function () {
  "use strict";
  if (window.__kstd) return; window.__kstd = 1;
  var D = document, H = D.documentElement, AR = '٠١٢٣٤٥٦٧٨٩';
  function n(x) { return String(x).replace(/\d/g, function (d) { return AR[d]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  H.classList.add('kslide');

  var css = D.createElement('style');
  css.textContent = [
    'html.kslide{font-size:21px;scroll-behavior:auto!important}',
    'html.kslide,html.kslide body{height:100%;overflow:hidden!important;overscroll-behavior:none}',
    'html.kslide .app{height:100vh;height:100dvh;box-sizing:border-box;max-width:none!important;padding:8px 18px 76px!important;gap:8px!important;overflow:hidden}',
    /* رأس مختصر */
    'html.kslide .app>.top{flex:none;align-items:center!important;padding:0 0 4px!important;gap:10px!important}',
    'html.kslide .app>.top>div:first-child{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}',
    'html.kslide .app>.top .eyebrow{display:none}',
    'html.kslide .app>.top h1{font-size:28px!important;margin:0!important;line-height:1.2}',
    'html.kslide .app>.top .lesson-name{font-size:19px!important;margin:0!important}',
    'html.kslide .app>.top .hud{gap:8px}html.kslide .app>.top .hud>*{font-size:15px!important}',
    'html.kslide .app>.snav{flex:none;padding-block:0 2px!important}html.kslide .app>.snav button{font-size:16px!important;padding-block:6px!important}',
    'html.kslide .app>footer{display:none!important}',
    'html.kslide #stations{flex:1 1 auto;min-height:0;overflow:hidden!important;position:relative;margin:0!important}',
    'html.kslide .st{gap:10px!important}',
    'html.kslide .st .next-row{display:none!important}',
    /* خط واضح لضعاف النظر */
    'html.kslide #stations p,html.kslide #stations li,html.kslide #stations td,html.kslide #stations th,html.kslide #stations label,html.kslide #stations .step-text{font-weight:600}',
    'html.kslide #stations small{font-size:.85rem}',
    /* رأس المحطة مختصر */
    'html.kslide .st-head{display:flex;flex-wrap:wrap;align-items:center;column-gap:16px;row-gap:4px}',
    'html.kslide .st-head .eyebrow{flex-basis:100%;font-size:.75rem}',
    'html.kslide .st-head h2{font-size:1.6rem!important;flex:0 1 auto}',
    'html.kslide .st-head h2::after{display:none!important}',
    'html.kslide .st-head .goal{flex-basis:100%;margin:0!important;font-size:.95rem}',
    'html.kslide .st.kpg-cont .st-head .eyebrow,html.kslide .st.kpg-cont .st-head .goal{display:none!important}',
    'html.kslide .st-head .kgoal{width:auto!important;flex:1 1 100%;max-width:100%;flex-wrap:nowrap!important;margin:2px 0 0!important;padding:3px 6px 3px 12px!important}html.kslide .st-head .kgoal .kgt{flex:1 1 auto!important}html.kslide .st-head .kgoal .gq-btn{flex:0 0 auto;white-space:nowrap}',
    /* الشرائح التالية من المحطة: العنوان وشريط الاستراتيجية في سطر واحد لتتسع المساحة للمحتوى */
    'html.kslide .st.kpg-cont .st-head h2{font-size:1.3rem!important}html.kslide .st.kpg-cont .st-head .gq-note{display:none!important}',
    'html.kslide .st.kpg-cont .st-head .stgs{padding:3px 12px}html.kslide .st.kpg-cont .st-head .stgs::before{font-size:.95rem}html.kslide .st.kpg-cont .st-head .stgs .stg{font-size:.92rem!important;padding:2px 10px!important}html.kslide .st.kpg-cont .st-head .kgoal,html.kslide .st.kpg-cont .st-head .kgoal *{font-size:1rem}',
    /* حركة الدخول للشريحة كلها مرة واحدة: حركات العناصر الداخلية كانت تُعاد مع كل قياس فتومض الصورة مرتين */
    'html.kslide .st.enter>*,html.kslide .sl.in .sl-media figure,html.kslide .sl.in .sl-text>*{animation:none!important}',
    /* شرائح الصورة والنص: ارتفاع الصورة يتكيف مع المساحة (--slh) ويبقى النص كبيرًا */
    'html.kslide .sl{min-height:0!important;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}html.kslide .sl-media{align-self:center}html.kslide .sl-media figure{min-height:0!important;height:var(--slh,300px)}html.kslide .sl-media figure img.ph{height:100%!important;width:100%!important}html.kslide .sl-media figure:has(figcaption) img.ph{height:calc(100% - 1.9rem)!important}html.kslide .sl-media figcaption{background:#24324a;padding:0 8px;height:1.9rem;line-height:1.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    'html.kslide .sl-text p,html.kslide .sl-text li{font-size:1.2rem;line-height:1.6}html.kslide .sl-text p{margin-bottom:8px}html.kslide .sl-text ul,html.kslide .sl-text ol{margin:0 0 6px}html.kslide .sl-text .eyebrow{font-size:.95rem}html.kslide .sl-media figcaption{font-size:1rem}html.kslide .sl-nav{margin-top:8px}',
    /* أسئلة المرحلة: الخيارات في عمودين دائمًا حتى تظهر الأربعة كلها بخط كبير */
    'html.kslide .gq-stage .gq-os{grid-template-columns:repeat(2,minmax(0,1fr))!important}html.kslide .gq-stage .gq-o{line-height:1.35}html.kslide .gq-stage .gq-stu{font-size:1.1rem}html.kslide .gq-stage .gq-top{margin-bottom:6px}html.kslide .gq-stage .gq-q{margin:2px 0 8px}',
    '#skfab{display:none!important}',
    /* شريط الاستراتيجية المطبقة */
    '.st-head .stgs{display:inline-flex!important;flex-wrap:wrap;align-items:center;gap:8px;margin:0!important;padding:6px 14px;border-radius:14px;background:linear-gradient(135deg,#5b3fb8,#7b5ae0);border:3px solid #e2a43a;box-shadow:0 3px 0 rgba(40,20,90,.35)}',
    '.st-head .stgs::before{content:"🎯 الاستراتيجية المطبقة:";color:#ffe08a;font-weight:800;font-size:1.05rem;line-height:1.3}',
    '.st-head .stgs .stg{background:rgba(255,255,255,.16)!important;color:#fff!important;border:1.5px solid rgba(255,255,255,.45)!important;box-shadow:none!important;font-size:1rem!important;font-weight:700!important;padding:3px 12px!important;border-radius:999px!important}',
    'html.kslide .st-head .gq-btn{margin:0!important;font-size:1rem!important;padding:6px 14px!important}',
    /* التقسيم */
    '.kpg-hide,html .kpg-hide.kpg-row,html .kpg-hide.kpg-stack,html .kpg-hide.kpg-c2l{display:none!important}',
    '.kpg-row{display:grid!important;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)!important;gap:12px!important;align-items:center!important}.kpg-row>svg,.kpg-row>canvas{width:100%!important;height:auto!important;max-height:100%}',
    '.kpg-c2l{display:block!important;column-count:2!important;column-gap:16px!important}.kpg-c2l>li{break-inside:avoid;page-break-inside:avoid;margin:0 0 8px!important}',
    '.opts.kpg-c2{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}',
    '.kpg-stack{display:flex!important;flex-direction:column!important;align-items:stretch!important;grid-template-columns:none!important}.kpg-stack>*{width:auto!important;max-width:none!important}',
    /* شريط التنقل السفلي الثابت (كما في الفصل الخامس) */
    '#kpager{position:fixed;z-index:8800;left:0;right:0;bottom:0;height:64px;box-sizing:border-box;display:none;align-items:center;gap:12px;padding:8px 22px;background:#fffdf8;border-top:2px solid #e6e1d6;box-shadow:0 -4px 16px rgba(0,0,0,.08);font-family:inherit;direction:rtl}',
    'html.kslide #kpager{display:flex}',
    '#kpager button{font:inherit;font-weight:800;font-size:20px;border:2px solid #d9dee8;border-radius:14px;padding:7px 22px;cursor:pointer;background:#fff;color:#1f2937}',
    '#kpager button.nx{background:var(--accent,#be185d);border-color:transparent;color:#fff;margin-inline-start:auto}',
    '#kpager button:disabled{opacity:.35;cursor:default}',
    '#kpager .pg{font-weight:800;font-size:17px;color:#374151;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:28vw}',
    '#kpager .dots{display:flex;gap:6px}#kpager .dots i{width:11px;height:11px;border-radius:50%;background:#cbd5e1}#kpager .dots i.on{background:var(--accent,#be185d)}',
    '@keyframes kpgIn{from{opacity:0;transform:translateX(90px)}to{opacity:1;transform:none}}',
    '@keyframes kpgBk{from{opacity:0;transform:translateX(-90px)}to{opacity:1;transform:none}}',
    '.kpg-in{animation:kpgIn .36s ease both}.kpg-bk{animation:kpgBk .36s ease both}',
    '@media (prefers-reduced-motion:reduce){.kpg-in,.kpg-bk{animation:none}}'
  ].join('\n');
  D.head.appendChild(css);

  var sTo = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    if (a && typeof a === 'object') { var o = {}; for (var k in a) o[k] = a[k]; o.behavior = 'auto'; return sTo(o); }
    return sTo(a, b);
  };

  var media = [], host = null, cur = null, pages = [], managed = [], pi = 0, wantLast = false, mo = null, busy = false, tmr = 0;
  var pager = D.createElement('div'); pager.id = 'kpager';
  pager.innerHTML = '<button type="button" class="pv">→ السابق</button><span class="dots"></span><span class="pg"></span><button type="button" class="nx">التالي ←</button>';

  function secs() { return $$('#stations section.st'); }
  function visible() { return secs().filter(function (s) { return !s.hidden; })[0] || null; }
  function vis(el) { return el.offsetParent !== null || el.getClientRects().length > 0; }
  function kidsOf(el) { return Array.prototype.filter.call(el.children, function (c) { return c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE' && vis(c) && c.offsetHeight > 0; }); }
  function stepBtn(s, dir) {
    var row = $('.next-row', s), r = null;
    if (row) {
      var bs = $$('[data-go]', row);
      r = dir > 0 ? bs.filter(function (b) { return !b.classList.contains('alt'); }).pop() : bs.filter(function (b) { return b.classList.contains('alt'); })[0];
    }
    return r || navBtn(s, dir);
  }
  /* محطة بلا أزرار انتقال (مثل الافتتاحية): ننتقل بأزرار شريط المحطات العلوي */
  function navBtn(s, dir) {
    var id = String(s.id || '').replace(/^st-/, ''); if (!id) return null;
    var bs = $$('#snav [data-go]').filter(function (b) { return !b.hidden && b.style.display !== 'none'; });
    var i = -1; bs.forEach(function (b, k) { if (b.getAttribute('data-go') === id) i = k; });
    if (i < 0) return null;
    return bs[i + (dir > 0 ? 1 : -1)] || null;
  }
  function over() { return host.scrollHeight > host.clientHeight + 2 || cur.scrollHeight > host.clientHeight + 2; }

  function anim(el, dir) {
    if (!el) return;
    el.classList.remove('kpg-in', 'kpg-bk'); void el.offsetWidth;
    el.classList.add(dir < 0 ? 'kpg-bk' : 'kpg-in');
    setTimeout(function () { el.classList.remove('kpg-in', 'kpg-bk'); }, 400);
  }

  /* يقسم عنصرًا طويلًا إلى وحدات (صفوف من عناصره) لا تتجاوز كل منها المساحة */
  function rowsOf(kids) {
    var rows = [], last = null;
    kids.forEach(function (k) {
      var t = k.offsetTop, b = t + k.offsetHeight;
      if (last && t < last.b - 4) { last.els.push(k); last.b = Math.max(last.b, b); last.t = Math.min(last.t, t); }
      else { last = { els: [k], t: t, b: b }; rows.push(last); }
    });
    return rows;
  }
  /* وحدات لا تُقسَّم: السؤال وخياراته، ولعبة المطابقة، وشرائح الصور والنص، وأي لعبة تفاعلية أجزاؤها متصلة */
  /* والسؤال مع حلّه وحدة واحدة: لا ينتقل الحل إلى شريحة أخرى عند كشفه */
  var ATOM = '.prob,.opts,.qpbar,[data-atom],.match,.sl,.flips,.tf-stage,.ba-wrap,.levels,.story-card,.stage';
  function isAtom(el) {
    try {
      if (el.matches(ATOM)) return true;
      if (el.querySelector(':scope > .arena, :scope > .ch-top, :scope > .gq-top, :scope > .bins3, :scope > .opts, :scope > p.q, :scope > .q, :scope > .sl, :scope > .match, :scope > .flips, :scope > .pool, :scope > .cmbank')) return true;
      /* لعبة واحدة لها شريط «من يجيب؟» (مثل آلة الزمن)، لا قائمة أسئلة مستقلة (مثل اختبر نفسك) */
      return !!el.querySelector(':scope > .qpbar') && !el.querySelector('.prob-list, .st-q ~ .st-q, .prob ~ .prob');
    } catch (e) { return false; }
  }
  function units(el, room, anc, depth) {
    var h = el.offsetHeight;
    if (h <= room || depth > 5) return [{ els: [el], anc: anc, h: h }];
    /* السؤال وخياراته وحدة واحدة: لا يُقسَّم على شريحتين (يُصغَّر إن لزم) */
    if (isAtom(el)) return [{ els: [el], anc: anc, h: h }];
    var kids = kidsOf(el); if (!kids.length) return [{ els: [el], anc: anc, h: h }];
    var rows = rowsOf(kids);
    if (rows.some(function (r) { return r.els.length > 1 && r.b - r.t > room; }) || (rows.length === 1 && kids.length > 1)) {
      el.classList.add('kpg-stack'); managed.push(el); rows = rowsOf(kidsOf(el));
    }
    var a2 = anc.concat([el]), out = [];
    rows.forEach(function (r) {
      var rh = r.b - r.t;
      if (rh <= room || r.els.length > 1) out.push({ els: r.els, anc: a2, h: rh });
      else out = out.concat(units(r.els[0], room, a2, depth + 1));
    });
    return out;
  }

  function apply(page) {
    var show = new Set();
    (page || []).forEach(function (u) { u.els.forEach(function (e) { show.add(e); }); u.anc.forEach(function (e) { show.add(e); }); });
    managed.forEach(function (e) { e.classList.toggle('kpg-hide', !show.has(e)); });
  }

  function paginate(keepFirst) {
    if (!cur || busy || !host) return; busy = true; if (mo) mo.disconnect();
    var firstEl = keepFirst && pages[pi] && pages[pi][0] ? pages[pi][0].els[0] : null;
    managed.forEach(function (e) { e.classList.remove('kpg-hide', 'kpg-stack'); e.style.zoom = ''; });
    $$('.kpg-stack', cur).forEach(function (e) { e.classList.remove('kpg-stack'); });
    $$('.kpg-c2', cur).forEach(function (e) { e.classList.remove('kpg-c2'); });
    $$('.kpg-c2l', cur).forEach(function (e) { e.classList.remove('kpg-c2l'); });
    $$('.kpg-row', cur).forEach(function (e) { e.classList.remove('kpg-row'); });
    media.forEach(function (m) { ['height', 'width', 'maxWidth', 'marginInline', 'display'].forEach(function (k) { m.style[k] = ''; }); }); media = [];
    $$('.sl', cur).forEach(function (e) { if (e.parentElement) e.parentElement.style.removeProperty('--slh'); });
    managed = []; pages = []; cur.classList.remove('kpg-cont'); host.scrollTop = 0;
    var head = $('.st-head', cur), top = Array.prototype.filter.call(cur.children, function (c) { return c !== head && !c.classList.contains('next-row'); });
    var hh0 = head ? head.offsetHeight : 0;
    cur.classList.add('kpg-cont'); var hh1 = head ? head.offsetHeight : 0; cur.classList.remove('kpg-cont');
    var gap = 10, avail = host.clientHeight - 4;
    if (!over()) { pages = [[{ els: top, anc: [], h: 0 }]]; finish(firstEl); return; }
    var room = avail - Math.max(hh0, hh1) - gap;
    var us = [];
    top.forEach(function (b) { if (vis(b) && b.offsetHeight > 0) us = us.concat(units(b, room, [], 0)); });
    /* العنوان يلتصق بما بعده (لا يبقى عنوان وحده في شريحة) */
    for (var ui = us.length - 2; ui >= 0; ui--) {
      var hu = us[ui], nu = us[ui + 1], he = hu.els[hu.els.length - 1];
      if (hu.els.length === 1 && (/^H[1-4]$/.test(he.tagName) || he.classList.contains('nb-head')) && hu.anc[hu.anc.length - 1] === nu.anc[nu.anc.length - 1])
        us.splice(ui, 2, { els: hu.els.concat(nu.els), anc: nu.anc, h: hu.h + nu.h + gap });
    }
    us.forEach(function (u) { u.els.forEach(function (e) { if (managed.indexOf(e) < 0) managed.push(e); }); u.anc.forEach(function (e) { if (managed.indexOf(e) < 0) managed.push(e); }); });
    /* تعبئة أولية */
    var pg = [], h = 0, r0 = avail - hh0 - gap;
    us.forEach(function (u) {
      var r = pages.length ? avail - hh1 - gap : r0;
      if (pg.length && h + u.h > r) { pages.push(pg); pg = []; h = 0; }
      pg.push(u); h += u.h + gap;
    });
    if (pg.length) pages.push(pg);
    /* تحقّق فعلي: انقل ما يزيد إلى الشريحة التالية، وصغّر العنصر المنفرد الكبير */
    for (var i = 0; i < pages.length && i < 60; i++) {
      cur.classList.toggle('kpg-cont', i > 0 || !!pages[i].compact); apply(pages[i]);
      var guard = 0;
      while (over() && pages[i].length > 1 && guard++ < 40) {
        var u = pages[i].pop(); if (!pages[i + 1]) pages[i + 1] = []; pages[i + 1].unshift(u); apply(pages[i]);
      }
      /* لا يبقى عنوان وحيد في آخر الشريحة منفصلًا عن محتواه */
      var g3 = 0;
      while (pages[i].length > 1 && pages[i + 1] && g3++ < 4) {
        var lu = pages[i][pages[i].length - 1], le = lu.els[0];
        if (lu.els.length === 1 && (/^H[1-4]$/.test(le.tagName) || le.classList.contains('nb-head'))) { pages[i].pop(); pages[i + 1].unshift(lu); apply(pages[i]); } else break;
      }
      /* سؤال لا يتسع: خياراته في عمودين قبل أي تصغير */
      if (over()) {
        var qo = []; pages[i].forEach(function (u) { u.els.forEach(function (e) { qo = qo.concat(e.matches('.opts') ? [e] : $$('.opts', e)); }); });
        qo.forEach(function (o) { if (o.querySelectorAll('.opt').length >= 2) o.classList.add('kpg-c2'); });
        if (over()) {
          var ls = []; pages[i].forEach(function (u) { u.els.forEach(function (e) { ls = ls.concat(e.matches('ol,ul') ? [e] : $$('ol,ul', e)); }); });
          ls.forEach(function (l) { if (l.children.length >= 4 && !l.closest('.sl,.kpg-c2l')) l.classList.add('kpg-c2l'); });
        }
        /* مسرح تجربة: الرسم فوق أدوات التحكم؛ نضعهما جنبًا إلى جنب بدل التصغير */
        if (over()) {
          var stg = []; pages[i].forEach(function (u) { u.els.forEach(function (e) { stg = stg.concat(e.matches('.stage') ? [e] : $$('.stage', e)); }); });
          stg.forEach(function (st) {
            var k = Array.prototype.filter.call(st.children, function (c) { return c.getClientRects().length > 0 && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE'; }); if (k.length !== 2) return;
            if (!/^(svg|canvas)$/i.test(k[0].tagName) && !k[0].querySelector(':scope > svg, :scope > canvas')) return;
            if ((st.parentElement || st).getBoundingClientRect().width < 640) return;
            st.classList.add('kpg-row');
          });
        }
      }
      /* بعد ترتيب العمودين أو المسرح جنبًا إلى جنب قد تتسع الشريحة لما بعدها: نعيده إليها */
      var g6 = 0;
      while (!over() && pages[i + 1] && pages[i + 1].length && g6++ < 6) {
        var nu2 = pages[i + 1][0]; pages[i].push(nu2); pages[i + 1].shift(); apply(pages[i]);
        if (over()) { pages[i].pop(); pages[i + 1].unshift(nu2); apply(pages[i]); break; }
        if (!pages[i + 1].length) pages.splice(i + 1, 1);
      }
      /* الشريحة الأولى لا تتسع لعنصرها: نخفي سطر الوصف كما في الشرائح التالية قبل أي تصغير */
      if (i === 0 && over() && pages[i].length === 1 && !pages[i].compact) { pages[i].compact = true; cur.classList.add('kpg-cont'); }
      /* شريحة صورة ونص: نقلّص ارتفاع الصورة لا حجم الخط */
      if (over()) {
        var sls = []; pages[i].forEach(function (u) { u.els.forEach(function (e) { sls = sls.concat(e.matches('.sl') ? [e] : $$('.sl', e)); }); });
        sls.filter(vis).forEach(function (e) {
          /* لا فائدة من تصغير الصورة عن ارتفاع النص المجاور لها */
          var tx = $('.sl-text', e), th = tx ? tx.offsetHeight : 0, fg = $$('.sl-media figure', e), tops = {}; fg.forEach(function (x) { tops[x.offsetTop] = 1; });
          var rows = Math.max(1, Object.keys(tops).length), low = Math.max(110, Math.min(290, Math.floor((th - 8 * (rows - 1)) / rows)));
          for (var sh = 290; over() && sh > low; ) { sh = Math.max(low, sh - 10); e.parentElement.style.setProperty('--slh', sh + 'px'); }
        });
      }
      if (over() && pages[i].length === 1) {
        /* صورة أو مسرح تجربة أكبر من الشاشة: يُصغَّر مع الحفاظ على أبعاده */
        for (var g4 = 0; g4 < 3 && over(); g4++) {
          var cand = [];
          pages[i][0].els.forEach(function (e) { cand = cand.concat(e.matches('svg,canvas,img,video') ? [e] : $$('svg,canvas,img,video', e)); });
          cand = cand.filter(function (m) { return m.offsetHeight > 140 && !m.closest('.sl-media figure') && !(m.parentElement && m.parentElement.closest('svg')); }).sort(function (a, b) { return b.offsetHeight - a.offsetHeight; });
          if (!cand.length) break;
          var m = cand[0], ov = Math.max(cur.scrollHeight, host.scrollHeight) - host.clientHeight + 8;
          var nh = Math.max(150, m.offsetHeight - ov);
          if (media.indexOf(m) < 0) media.push(m);
          m.style.height = nh + 'px'; m.style.width = 'auto'; m.style.maxWidth = '100%'; m.style.marginInline = 'auto'; if (m.tagName !== 'svg') m.style.display = 'block';
          if (m.tagName.toLowerCase() === 'svg' && !m.getAttribute('viewBox')) break;
        }
        var u0 = pages[i][0], zt = u0.anc.length ? [u0.anc[u0.anc.length - 1]] : u0.els, z = 1, g2 = 0;
        if (u0.anc.length) u0.els.forEach(function (e) { e.style.zoom = ''; });
        zt.forEach(function (e) { if (managed.indexOf(e) < 0) managed.push(e); });
        /* عنصر يتحدد ارتفاعه من عرضه (مسرح تجربة بنسبة أبعاد ثابتة): نصغّر عرضه فيصغر كله بتناسب */
        var t0 = zt[0], h0 = t0.getBoundingClientRect().height, w0 = t0.getBoundingClientRect().width;
        if (media.indexOf(t0) < 0) media.push(t0);
        t0.style.maxWidth = Math.round(w0 * 0.9) + 'px'; t0.style.marginInline = 'auto';
        if (t0.getBoundingClientRect().height < h0 * 0.95) {
          var f = 0.9, g5 = 0;
          while (over() && f > 0.42 && g5++ < 30) { f -= 0.03; t0.style.maxWidth = Math.round(w0 * f) + 'px'; }
        } else { t0.style.maxWidth = ''; t0.style.marginInline = ''; }
        while (over() && z > 0.55 && g2++ < 25) { z -= 0.03; zt.forEach(function (e) { e.style.zoom = z; }); }
      }
    }
    finish(firstEl);
  }
  function finish(firstEl) {
    if (wantLast) { pi = pages.length - 1; wantLast = false; }
    else if (firstEl) { pi = 0; pages.forEach(function (p, i) { p.forEach(function (u) { if (u.els.indexOf(firstEl) >= 0) pi = i; }); }); }
    else pi = Math.min(pi, pages.length - 1);
    show(0);
    busy = false; watch();
  }

  function title() { var h = cur && $('.st-head h2', cur); return h ? h.textContent.trim() : ''; }
  function show(dir) {
    if (!cur) return;
    cur.classList.toggle('kpg-cont', pi > 0 || !!(pages[pi] && pages[pi].compact));
    if (pages.length > 1) apply(pages[pi]); else apply(null), managed.forEach(function (e) { e.classList.remove('kpg-hide'); });
    host.scrollTop = 0;
    /* محتوى زاد وهو مخفي (مثل «إظهار كل الحلول»): يُعاد ضبط المقاس عند الوصول إليه فلا يختفي منه شيء */
    if (dir && !busy && over()) { paginate(true); anim(cur, dir); return; }
    $('.pg', pager).textContent = title() + (pages.length > 1 ? ' · الشريحة ' + n(pi + 1) + ' من ' + n(pages.length) : '');
    $('.dots', pager).innerHTML = pages.length > 1 ? pages.map(function (_, i) { return '<i' + (i === pi ? ' class="on"' : '') + '></i>'; }).join('') : '';
    var ss = secs(), at = ss.indexOf(cur);
    $('.pv', pager).disabled = at <= 0 && pi === 0;
    $('.nx', pager).disabled = !stepBtn(cur, 1) && pi >= pages.length - 1;
    if (dir) anim(cur, dir);
  }

  function go(dir) {
    if (!cur) return;
    if (dir > 0 && pi < pages.length - 1) { pi++; show(1); return; }
    if (dir < 0 && pi > 0) { pi--; show(-1); return; }
    var b = stepBtn(cur, dir); if (!b) return;
    if (dir < 0) wantLast = true;
    b.click();
  }
  pager.querySelector('.nx').onclick = function () { go(1); };
  pager.querySelector('.pv').onclick = function () { go(-1); };

  function onStation() {
    var v = visible(); if (!v || v === cur) return;
    var ss = secs(), dir = cur ? (ss.indexOf(v) >= ss.indexOf(cur) ? 1 : -1) : 1;
    if (cur) { managed.forEach(function (e) { e.classList.remove('kpg-hide', 'kpg-stack'); e.style.zoom = ''; }); media.forEach(function (m) { ['height', 'width', 'maxWidth', 'marginInline', 'display'].forEach(function (k) { m.style[k] = ''; }); }); media = []; cur.classList.remove('kpg-cont'); }
    managed = []; cur = v; pi = 0; pages = [];
    anim(v, dir);
    setTimeout(function () { paginate(false); }, 30);
    setTimeout(function () { paginate(true); }, 650);
  }

  function watch() {
    if (!cur || !window.MutationObserver) return;
    mo = mo || new MutationObserver(function (ms) {
      clearTimeout(tmr);
      /* تبديل شريحة الصورة والنص، أو ظهور سؤال جديد: يُضبط المقاس فورًا قبل أن يُرسم على الشاشة (لا قفزة بعد العرض) */
      var now = ms.some(function (m) { return Array.prototype.some.call(m.addedNodes, function (x) { return x.nodeType === 1 && (x.matches('.sl,.gq-q') || x.querySelector('.sl,.gq-q')); }) || (m.target.nodeType === 1 && m.target.matches('.gq-x')); });
      if (now && !busy) { paginate(true); return; }
      tmr = setTimeout(function () { if (!busy && over()) paginate(true); }, 220);
    });
    mo.observe(cur, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    host = $('#stations'); if (!host || !secs().length) return false;
    D.body.appendChild(pager);
    new MutationObserver(function () { onStation(); }).observe(host, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
    host.addEventListener('scroll', function () { if (host.scrollTop) host.scrollTop = 0; });
    window.addEventListener('resize', function () { clearTimeout(tmr); tmr = setTimeout(function () { paginate(true); }, 250); });
    D.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IMG' && cur && cur.contains(e.target) && (!e.target.closest('.sl-media') || over())) { clearTimeout(tmr); tmr = setTimeout(function () { paginate(true); }, 200); } }, true);
    D.addEventListener('keydown', function (e) {
      if (e.target.matches && e.target.matches('input,select,textarea')) return;
      var m = $('#modal'); if (m && !m.hidden) return;
      if (e.key === 'ArrowLeft' || e.key === 'PageDown') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    });
    var sx = null, sy = 0;
    D.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { sx = null; return; } var t = e.target; if (t.closest && t.closest('input,canvas,svg,.no-swipe,[draggable],.sort,.match,.slides,#pnCv')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    D.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.8) go(dx < 0 ? 1 : -1); }, { passive: true });
    onStation();
    return true;
  }
  (function wait(k) { if (init()) return; if (k < 100) setTimeout(function () { wait(k + 1); }, 100); })(0);
  /* العناصر الثابتة أسفل الشاشة (تنبيه «انتهى الوقت المقترح»، الرسائل…) كانت تختفي خلف شريط التنقل: نرفعها فوقه */
  function lift() {
    var bar = D.getElementById('kpager'); if (!bar || !bar.getClientRects().length) return;
    var top = bar.getBoundingClientRect().top;
    Array.prototype.forEach.call(D.body.querySelectorAll('body > *, #nudge, .nudge, #toast, .toast'), function (e) {
      if (e === bar || bar.contains(e) || /^(SCRIPT|STYLE)$/.test(e.tagName) || e.id === 'pnFab' || e.id === 'prtHost' || e.id === 'gqhost') return;
      var cs = getComputedStyle(e); if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || e.hidden) return;
      var r = e.getBoundingClientRect(); if (r.height < 8 || r.height > innerHeight * 0.6 || r.width > innerWidth * 0.98 && r.height > 120) return;
      if (r.bottom > top + 2 && r.top < innerHeight) { var b = parseFloat(cs.bottom); if (!isNaN(b)) e.style.setProperty('bottom', (b + (r.bottom - top) + 10) + 'px', 'important'); }
    });
  }
  setInterval(lift, 700);
  window.kstd = { paginate: paginate, go: go, lift: lift };
})();
