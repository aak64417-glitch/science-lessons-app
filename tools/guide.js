/* guide.js — «جابر بن حيان» يشرح الدرس: زر في شريط الدرس يفتح فقاعة فيها شرح الشريحة/المحطة الحالية بصوت المعلّم المولَّد مسبقًا (assets/narr/<prefix>-<station>.mp3 بصوت شرح الدروس نفسه).
   إن لم يكن الصوت جاهزًا بعد يظهر الشرح مكتوبًا. البيانات في window.GUIDE = {name, prefix, lines:{stationId:text}}. */
(function () {
  "use strict";
  if (window.__guide) return; window.__guide = 1;
  var D = document, G = window.GUIDE; if (!G || !G.lines) return;
  G.name = G.name || 'جابر بن حيان';
  var base = (function () { var sc = D.querySelector('script[src*="tools/guide.js"]'); return sc ? sc.src.replace(/tools\/guide\.js.*$/, '') : '../'; })();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* الشخصية: معلّم كيمياء بنظارة مختبر ومعطف أبيض (رسم أصلي) */
  /* الشخصية: عالم مسلم بعمامة ولحية وجبّة، وأمامه دورق (رسم أصلي مبسّط) */
  /* الشخصية: صورة «جابر بن حيان» في مختبره */
  function face(id) {
    return '<img src="' + base + 'img/jabir.webp" alt="" draggable="false" style="width:100%;height:100%;object-fit:cover;display:block">';
  }
  var MOUTH = ['M51 75q9 6 18 0', 'M51 74q9 11 18 0', 'M52 73q8 15 16 0', 'M51 75q9 3 18 0'];
  var css = D.createElement('style');
  css.textContent = [
    '.gdb{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:12px;padding:4px 12px 4px 6px;font:inherit;font-weight:800;font-size:16px;background:#0e7490;color:#fff;cursor:pointer;box-shadow:0 3px 0 #0b5566;white-space:nowrap}',
    '.gdb .gdf{width:34px;height:34px;border-radius:50%;overflow:hidden;background:#fff;flex:0 0 auto}',
    '.gdp{position:fixed;z-index:9000;right:18px;bottom:80px;width:min(560px,92vw);display:flex;gap:14px;align-items:flex-start;background:#fffdf7;border:3px solid #0e7490;border-radius:22px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.28);direction:rtl;font-family:inherit;animation:gdIn .3s ease}',
    '@keyframes gdIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
    '.gdp .gdf{width:96px;height:96px;border-radius:50%;overflow:hidden;flex:0 0 auto;box-shadow:0 0 0 4px #ccfbf1}',
    '.gdp.talk .gdf{box-shadow:0 0 0 4px #5eead4,0 0 18px #2dd4bf}',
    '.gdp .gdx{flex:1;min-width:0}.gdp h4{margin:0 0 4px;font-size:19px;color:#0e7490}.gdp p{margin:0;font-size:20px;line-height:1.75;font-weight:700;color:#1f2937}',
    '.gdp .gdr{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}.gdp button{border:0;border-radius:11px;padding:7px 14px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;background:#0e7490;color:#fff}.gdp button.gs{background:#e2e8f0;color:#1e293b}',
    '.gdp .gdn{font-size:14px;font-weight:700;color:#64748b}',
    '#kpager .gdb{font-size:15px;flex:0 0 auto}\n.gdb.gdfloat{position:fixed;left:14px;bottom:70px;z-index:8000}\n.gdb:not(#kpager .gdb){margin-inline:4px}\n.ctl .gdb{width:44px!important;height:44px!important;padding:0!important;font-size:0!important;justify-content:center}.ctl .gdb .gdf{width:36px;height:36px}'
  ].join('\n');
  D.head.appendChild(css);

  var mountTries = 0, btn = null, P = null, AU = null, talkT = 0, cur = '', open = false;
  /* الشريحة الحالية في كل محركات الدروس، ومفتاحها: معرّف المحطة، أو بصمة عنوان الشريحة */
  function slideEl() {
    var k = D.querySelector('#stations section.st:not([hidden])'); if (k) return k;
    var t = window.AUTOZOOM && AUTOZOOM.target, c = t && D.querySelector(t); if (c) return c;
    return D.querySelector('#main > .scr.on, #screens > .scr.on, section.screen.active, #card, #stage .wrap, .pg.on, #view > .st');
  }
  function slideKey(el) {
    if (!el) return '';
    if (el.matches('#stations section.st') && el.id) return el.id;
    var h = el.querySelector('h1,h2,h3'), s;
    if (h) { var c = h.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('.sgoal,.kgoal,button,script,style'), function (x) { x.remove(); }); s = c.textContent; }
    else s = (el.innerText || el.textContent || '').slice(0, 80);
    s = s.replace(/[\sً-ْــ:،.!؟?«»"'()\-–—]+/g, '');
    if (!s) return '';
    var x = 5381; for (var i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'h' + x.toString(36);
  }
  /* دروس المراحل: لكل بطاقة شرحها (مفتاح المحطة + عنوان البطاقة)، وبطاقات الأسئلة والأنشطة لها توجيه مشترك بحسب نوعها */
  var TYPES = {"type-mcq": "اقرؤوا السؤال جيدًا، وفكّروا في كل اختيار، واستبعدوا ما لا يناسب، ثم اختاروا الإجابة الصحيحة.", "type-tf": "اقرؤوا كل عبارة بتمعّن، واحكموا عليها، ثم صحّحوا الخطأ إن وجدتموه.", "type-vocab": "هذه مفردات الدرس. اقرؤوا المفردة، وحاولوا تعريفها بأسلوبكم، ثم اقلبوا البطاقة لتتأكدوا.", "type-memory": "لنستعد ما تعلمناه من قبل. أجيبوا من ذاكرتكم أولًا، ثم اكشفوا الإجابة.", "type-fill": "اقرؤوا الجملة كاملة، ثم اختاروا من بنك الكلمات ما يكمل معناها العلمي.", "type-order": "فكّروا في التسلسل العلمي الصحيح: ما الذي يحدث أولًا؟ وما الذي يليه؟ ثم رتّبوا.", "type-sort": "انظروا إلى خصائص كل بطاقة، ثم ضعوها في المجموعة التي تنتمي إليها، وكونوا مستعدين لتفسير اختياركم.", "type-match": "صِلوا كل عبارة بما يناسبها. ابدؤوا بما تعرفونه جيدًا، ثم استنتجوا الباقي.", "type-book": "هذا سؤال من كتابكم. أجيبوا عنه بأسلوبكم أولًا، ثم قارنوا إجابتكم بالإجابة النموذجية.", "type-calc": "حدّدوا المعطيات والمطلوب، ثم اكتبوا القانون، وعوّضوا بالأرقام، ولا تنسوا وحدة القياس.", "type-poe": "توقّعوا أولًا ماذا سيحدث، ثم لاحظوا النتيجة، ثم فسّروها تفسيرًا علميًا.", "type-tps": "فكّروا وحدكم دقيقة، ثم ناقشوا زميلكم، ثم شاركونا ما توصلتم إليه.", "type-map": "أكملوا خريطة المفاهيم، وانتبهوا إلى العلاقة المكتوبة بين كل مفهوم وآخر.", "type-game": "حان وقت المنافسة! أنصتوا إلى السؤال جيدًا، وتشاوروا مع فريقكم، ثم أجيبوا.", "type-goals": "هذه أهداف درسنا اليوم. اقرؤوها جيدًا، فسوف نتحقق من كل هدف منها قبل نهاية الدرس.", "type-exit": "وصلنا إلى نهاية الدرس. أجيبوا عن سؤال بطاقة الخروج، وفكّروا: ماذا تعلمتم اليوم؟", "type-end": "أحسنتم! أكملتم هذا الجزء بنجاح. راجعوا ما تعلمتموه، واستعدوا للخطوة التالية.", "type-read": "اقرؤوا ما في هذه البطاقة بتمعّن، ثم لخّصوا فكرتها في جملة واحدة."};
  function cardKey() {
    var el = slideEl(), st = slideKey(el), c = D.querySelector('#stage .pgc:not([hidden])'); if (!c) return st;
    var h = c.querySelector('h2,h3,.labh'); if (h) { var w = D.createElement('div'), x = D.createElement('h2'); x.textContent = h.textContent; w.appendChild(x); var k = st + '-' + slideKey(w); if (G.lines[k]) return k; }
    var q = function (s) { return c.matches(s) || c.querySelector(s); };
    return q('.film') ? 'type-memory' : q('.blank') ? 'type-fill' : q('.slots') ? 'type-order' : q('.cats') ? 'type-sort' : q('.tfi') ? 'type-tf' : q('.inp') ? 'type-calc' : q('.bq') ? 'type-book' :
      (q('[data-o]') && q('[data-e]')) ? 'type-poe' : /فكّر – زاوج/.test(c.textContent) ? 'type-tps' : q('.cmap') ? 'type-map' : q('.unog,.boxes,.teams') ? 'type-game' : /بطاقة الخروج/.test((el && el.querySelector('h1') || {}).textContent || '') && q('.opts') ? 'type-exit' :
      q('.opts') ? 'type-mcq' : /صِل|العمود الأيمن/.test(c.textContent) ? 'type-match' : q('.flip') ? 'type-vocab' : /🎯 الأهمية/.test(c.textContent) || /ستتعلم|الأهداف|ستكتشف/.test((el && el.querySelector('h1') || {}).textContent || '') ? 'type-goals' : q('a[href],.badge,.medal') ? 'type-end' : 'type-read';
  }
  function station() { return G.cards ? cardKey() : slideKey(slideEl()); }
  function lineOf(id) { return G.lines[id] || (G.cards && TYPES[id]) || ''; }
  function srcOf(id) { return base + 'assets/narr/' + (G.lines[id] ? G.prefix + '-' : 'phrases/') + id + '.mp3'; }
  function mouth(on) {
    clearInterval(talkT); if (!P) return; P.classList.toggle('talk', on);
    var ms = D.querySelectorAll('.gd-m'); if (!on) { Array.prototype.forEach.call(ms, function (m) { m.setAttribute('d', MOUTH[0]); }); return; }
    var i = 0; talkT = setInterval(function () { i = (i + 1 + Math.floor(Math.random() * 2)) % MOUTH.length; Array.prototype.forEach.call(ms, function (m) { m.setAttribute('d', MOUTH[i]); }); }, 130);
  }
  setInterval(function () { Array.prototype.forEach.call(D.querySelectorAll('.gd-eyes'), function (e) { e.style.transformOrigin = '60px 58px'; e.style.transform = 'scaleY(.1)'; setTimeout(function () { e.style.transform = ''; }, 140); }); }, 4300);
  function stop() { if (AU) { try { AU.pause(); } catch (e) { } } mouth(false); }
  function close() { stop(); open = false; if (P) { P.remove(); P = null; } }
  function show() {
    var id = station(), txt = lineOf(id);
    if (!txt) txt = 'تابعوا هذه الشريحة جيدًا، وأجيبوا عن أسئلتها، واسألوا معلمكم عمّا لم يتضح.';
    cur = id; stop();
    if (!P) { P = D.createElement('div'); P.className = 'gdp'; D.body.appendChild(P); }
    P.innerHTML = '<div class="gdf">' + face('p') + '</div><div class="gdx"><h4>' + esc(G.name) + ' يشرح</h4><p>' + esc(txt) + '</p><div class="gdr"><button type="button" data-pl>▶ استمع</button><button type="button" class="gs" data-cl>✕ إغلاق</button><span class="gdn" data-n></span></div></div>';
    var pl = P.querySelector('[data-pl]'), note = P.querySelector('[data-n]');
    P.querySelector('[data-cl]').onclick = close;
    var src = lineOf(id) ? srcOf(id) : '';
    function play() {
      if (!src) return;
      if (!AU) { AU = new Audio(); AU.onended = function () { mouth(false); if (P) P.querySelector('[data-pl]').textContent = '▶ استمع مرة أخرى'; }; AU.onpause = function () { mouth(false); }; }
      AU.onerror = function () { mouth(false); if (P && cur === id) { pl.hidden = true; note.textContent = '🎙 صوت هذه الشريحة قيد التجهيز، والشرح مكتوب أمامك.'; } };
      if (AU.getAttribute('src') !== src) AU.src = src;
      AU.currentTime = 0; var pr = AU.play(); mouth(true); pl.textContent = '⏸ إيقاف';
      if (pr && pr.catch) pr.catch(function () { mouth(false); pl.textContent = '▶ استمع'; });
    }
    pl.onclick = function () { if (AU && !AU.paused && AU.getAttribute('src') === src) { stop(); pl.textContent = '▶ استمع'; } else play(); };
    if (!src) pl.hidden = true; else play();
    open = true;
  }
  /* تنتقل الفقاعة مع المحطة: عند فتح محطة جديدة والفقاعة مفتوحة يُعرض شرحها */
  setInterval(function () { if (open && station() !== cur) show(); }, 500);
  function mount() {
    if (btn && D.body.contains(btn)) return true;
    var host = D.getElementById('kpager'), before = null;
    if (host) before = host.querySelector('.spotb') || host.querySelector('.nx');
    else { var sp = D.querySelector('.spotb:not(.toolsb):not(.navx)'); if (sp) { host = sp.parentNode; before = sp; } }
    if (!host && !D.querySelector('script[src*="tools/spot.js"]')) { var tb = D.querySelector('header.top'); if (tb) { host = tb; before = D.getElementById('bFull'); } }
    btn = D.createElement('button'); btn.type = 'button'; btn.className = 'gdb'; btn.title = G.name + ' يشرح';
    btn.innerHTML = '<span class="gdf">' + face('b') + '</span>' + esc(G.name) + ' يشرح';
    btn.onclick = function (e) { e.stopPropagation(); if (open && station() === cur) close(); else show(); };
    if (!host) { if (mountTries++ < 25) { btn = null; return false; } btn.classList.add('gdfloat'); D.body.appendChild(btn); return true; }
    host.insertBefore(btn, before || null); return true;
  }
  (function w(k) { if (!mount() && k < 150) setTimeout(function () { w(k + 1); }, 200); })(0);
  setInterval(mount, 3000);
  window.lessonGuide = { show: show, close: close };
})();
