/* ===== party.js — ألعاب الفرق الكبرى: ركلات الترجيح بالأسماء، خلية الحروف، من سيربح التحدي، المزاد العلمي، الهروب من المختبر، من أنا؟، السلّم والثعبان =====
   تُحمَّل من arena.js عند الطلب، وتستخدم بنك أسئلة الدرس + بقية دروس الفصل. */
(function () {
  'use strict';
  if (window.PARTY) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const AD = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const MON = n => Number(n).toLocaleString('en-US');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3), easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const LET = ['أ', 'ب', 'ج', 'د'];
  let G = null, BACK = null, ROOT = null, RAF = 0, TIMERS = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); TIMERS.push(id); return id; };
  function clearAll() { TIMERS.forEach(clearTimeout); TIMERS = []; cancelAnimationFrame(RAF); AU.stopLoop(); if (typeof CS !== 'undefined') CS.stopAll(); }

  /* ---------------- الصوت: مؤثرات مركّبة بالكامل (لا ملفات) ---------------- */
  const AU = {
    ctx: null, out: null, muted: false, loop: null,
    init() { try { if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = .85; const comp = this.ctx.createDynamicsCompressor(); this.out.connect(comp); comp.connect(this.ctx.destination); } if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) { } return this.ctx; },
    tone(f, d, o) { o = o || {}; if (this.muted || !this.init()) return; const c = this.ctx, t0 = c.currentTime + (o.at || 0), os = c.createOscillator(), g = c.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + d); if (o.det) os.detune.value = o.det;
      let node = os; if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); node = fl; }
      if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vd || 20; l.connect(lg); lg.connect(os.frequency); l.start(t0); l.stop(t0 + d + .1); }
      const v = o.vol == null ? .2 : o.vol, a = o.a || .01; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); if (o.hold) g.gain.setValueAtTime(v, t0 + a + o.hold); g.gain.exponentialRampToValueAtTime(.0005, t0 + d); node.connect(g); g.connect(this.out); os.start(t0); os.stop(t0 + d + .05); },
    noise(d, o) { o = o || {}; if (this.muted || !this.init()) return; const c = this.ctx, t0 = c.currentTime + (o.at || 0), len = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t0); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t0 + d); f.Q.value = o.q || 1; const g = c.createGain(), v = o.vol == null ? .2 : o.vol, a = o.a || .01;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); if (o.hold) g.gain.setValueAtTime(v, t0 + a + o.hold); g.gain.exponentialRampToValueAtTime(.0005, t0 + d); if (o.trem) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.trem; lg.gain.value = v * .6; l.connect(lg); lg.connect(g.gain); l.start(t0); l.stop(t0 + d); }
      s.connect(f); f.connect(g); g.connect(this.out); s.start(t0); s.stop(t0 + d); },
    chord(fs, d, o) { fs.forEach((f, i) => this.tone(f, d, Object.assign({}, o, { at: (o && o.at || 0) + (o && o.arp ? i * o.arp : 0) }))); },
    startLoop(fn, ms) { clearInterval(this.loop); let k = 0; fn(k++); this.loop = setInterval(() => fn(k++), ms); },
    stopLoop() { clearInterval(this.loop); this.loop = null; CS.stopAll(); }
  };
  /* ---------------- أصوات يضعها المعلم بنفسه (تُحفظ على الجهاز في IndexedDB) ---------------- */
  const CS = {
    db: null, urls: {}, cur: {},
    open() { return new Promise(res => { if (this.db) return res(this.db); try { const r = indexedDB.open('party-sounds', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => res(null); } catch (e) { res(null); } }); },
    async loadAll() { const db = await this.open(); if (!db) return; await new Promise(res => { try { const rq = db.transaction('s').objectStore('s').openCursor(); rq.onsuccess = () => { const c = rq.result; if (c) { if (this.urls[c.key]) URL.revokeObjectURL(this.urls[c.key]); this.urls[c.key] = URL.createObjectURL(c.value); c.continue(); } else res(); }; rq.onerror = () => res(); } catch (e) { res(); } }); },
    async put(k, blob) { const db = await this.open(); if (!db) return false; return new Promise(res => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').put(blob, k); tx.oncomplete = () => { if (this.urls[k]) URL.revokeObjectURL(this.urls[k]); this.urls[k] = URL.createObjectURL(blob); res(true); }; tx.onerror = () => res(false); }); },
    async del(k) { const db = await this.open(); this.stop(k); if (this.urls[k]) URL.revokeObjectURL(this.urls[k]); delete this.urls[k]; if (!db) return; return new Promise(res => { const tx = db.transaction('s', 'readwrite'); tx.objectStore('s').delete(k); tx.oncomplete = () => res(); tx.onerror = () => res(); }); },
    has(k) { return !!this.urls[k]; }, count() { return Object.keys(this.urls).length; },
    play(k, o) { if (!this.urls[k]) return false; if (AU.muted) return true; this.stop(k); const a = new Audio(this.urls[k]); a.loop = !!(o && o.loop); a.play().catch(() => { }); this.cur[k] = a; a.onended = () => { if (this.cur[k] === a) delete this.cur[k]; }; return true; },
    stop(k, fade) { const a = this.cur[k]; if (!a) return; delete this.cur[k]; if (!fade) { try { a.pause(); } catch (e) { } return; } const v0 = a.volume; let i = 0; const id = setInterval(() => { i++; a.volume = Math.max(0, v0 * (1 - i / 10)); if (i >= 10) { clearInterval(id); try { a.pause(); } catch (e) { } } }, fade / 10); },
    stopAll() { Object.keys(this.cur).forEach(k => this.stop(k)); }
  };
  async function readZip(file) {
    const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer); let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('zip');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = [];
    for (let i = 0; i < n; i++) { const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true); const name = new TextDecoder('utf-8').decode(buf.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl; const st = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true); out.push({ name, method, data: buf.slice(st, st + csize) }); }
    return out;
  }
  async function unzipEntry(z) { if (z.method === 0) return new Blob([z.data]); const ds = new DecompressionStream('deflate-raw'); return new Response(new Blob([z.data]).stream().pipeThrough(ds)).blob(); }
  /* يطابق ملفات الحزمة مع لحظات اللعبة حسب رقم الملف أو كلمات اسمه */
  function slotFor(name) { const b = name.split('/').pop(), num = parseInt(b, 10), byNum = { 1: 'intro', 2: 'loop1', 3: 'q', 4: 'lock', 5: 'wrong', 6: 'right', 7: 'trans', 8: 'hover', 9: 'click' };
    const kw = [[/مقدم/, 'intro'], [/خلفي|اثناء|أثناء/, 'loop1'], [/بدء|بداية_السؤال/, 'q'], [/ترقب|تفكير/, 'lock'], [/خاطئ/, 'wrong'], [/صحيح/, 'right'], [/فاصل|انتقال/, 'trans'], [/تمرير|مؤشر/, 'hover'], [/نقر/, 'click'], [/مليون/, 'million'], [/جمهور/, 'aud'], [/صديق|اتصال/, 'phone'], [/50|٥٠|حذف/, 'fifty'], [/انسحاب/, 'walk']];
    for (const [re, k] of kw) if (re.test(b)) return k; return byNum[num] || null; }
  async function importZip(file) { const ents = (await readZip(file)).filter(z => /\.(mp3|m4a|wav|ogg|aac)$/i.test(z.name)); let n = 0; for (const z of ents) { const k = slotFor(z.name); if (!k) continue; const blob = await unzipEntry(z); const ext = z.name.split('.').pop().toLowerCase(); await CS.put(k, new Blob([blob], { type: { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac' }[ext] || 'audio/mpeg' })); n++; } return n; }
  const SLOTS = [['intro', 'بداية اللعبة'], ['q', 'ظهور السؤال'], ['loop1', 'موسيقى الأسئلة ١–٥'], ['loop2', 'موسيقى الأسئلة ٦–١٠'], ['loop3', 'موسيقى الأسئلة ١١–١٥'], ['lock', 'الإجابة النهائية (الترقّب)'], ['right', 'إجابة صحيحة'], ['wrong', 'إجابة خاطئة'], ['fifty', 'حذف إجابتين'], ['aud', 'رأي الجمهور'], ['phone', 'الاتصال بصديق'], ['walk', 'الانسحاب'], ['million', 'الفوز بالتحدي'], ['trans', 'الفاصل والنتيجة النهائية'], ['hover', 'مرور المؤشر على الإجابة'], ['click', 'النقر على الإجابة']];
  try { AU.muted = localStorage.getItem('arena-snd') === '0'; } catch (e) { }
  const SFX = {
    click() { AU.tone(880, .06, { type: 'square', vol: .04 }); },
    tick() { AU.tone(700, .12, { type: 'triangle', vol: .12 }); },
    whistle() { AU.tone(2650, .45, { vib: 32, vd: 160, vol: .14, hold: .3 }); },
    kick() { AU.tone(150, .18, { to: 40, vol: .7 }); AU.noise(.06, { f: 1800, vol: .3 }); },
    cheer(big) { AU.noise(big ? 3.2 : 2, { f: 1100, q: .6, vol: big ? .32 : .22, a: .25, hold: big ? 1.2 : .6 }); AU.noise(big ? 3 : 1.8, { f: 2600, q: .8, vol: .1, a: .3, at: .1 }); for (let k = 0; k < (big ? 7 : 3); k++) AU.tone(500 + Math.random() * 500, .5, { type: 'sawtooth', lp: 1400, vol: .03, at: .2 + Math.random() * 1.2, to: 700 + Math.random() * 400 }); },
    groan() { AU.noise(1.3, { f: 1400, q: .7, vol: .14, a: .2 }); AU.noise(1.1, { f: 2600, q: .9, vol: .06, a: .25 }); AU.tone(659, .3, { type: 'triangle', vol: .09, at: .05 }); AU.tone(523, .55, { type: 'triangle', vol: .09, at: .3 }); },
    post() { [1180, 1770, 2360].forEach((f, i) => AU.tone(f, 1.1 - i * .25, { type: 'triangle', vol: .12 / (i + 1) })); AU.tone(90, .2, { vol: .3 }); },
    horn() { AU.chord([233, 294, 349], .9, { type: 'sawtooth', lp: 1600, vol: .07, hold: .5 }); },
    ok() { AU.chord([523, 659, 784, 1047], .35, { type: 'triangle', vol: .14, arp: .07 }); },
    no() { AU.tone(587, .22, { type: 'triangle', vol: .15 }); AU.tone(440, .45, { type: 'triangle', vol: .15, at: .18 }); AU.tone(880, .4, { vol: .03, at: .18 }); },
    flip() { AU.noise(.25, { f: 900, f2: 3000, vol: .12 }); AU.tone(660, .25, { to: 990, type: 'triangle', vol: .1 }); },
    win() { [[523, 0], [659, .14], [784, .28], [1047, .42], [784, .6], [1047, .74]].forEach(([f, at]) => AU.tone(f, .45, { type: 'triangle', vol: .16, at })); AU.chord([262, 330, 392], 1.6, { type: 'sawtooth', lp: 1800, vol: .05, at: .74, hold: .6 }); },
    whoosh() { AU.noise(.6, { f: 300, f2: 4000, q: 1.2, vol: .22, a: .15 }); }
  };

  /* ---------------- بنك الأسئلة: الدرس + بقية دروس الفصل، والأسئلة الجديدة أولًا ---------------- */
  let POOL = null, POOL_NO = 0;
  async function loadPool() {
    if (POOL) return POOL;
    const seen = new Set(), out = [];
    const add = (qs, src, lt, no) => (qs || []).forEach(q => { if (!q || !q.q || !Array.isArray(q.o) || q.o.length < 2) return; const k = q.q.trim(); if (seen.has(k)) return; seen.add(k); out.push(Object.assign({ src, lt, no }, q)); });
    if (G.groups) { G.groups.forEach(g => add(g.qs, 'lesson', g.t, g.no || 0)); POOL = out; return POOL; }
    add(G.qs, 'lesson', G.lesson.title, 0);
    try {
      const cat = await (await fetch('../catalog-v4.json', { cache: 'force-cache' })).json();
      const me = location.pathname.split('/').pop();
      const myNo = ((cat.items || []).find(i => i.file && i.file.split('/').pop() === location.pathname.split('/').pop()) || {}).no || 0; POOL_NO = myNo; out.forEach(q => q.no = myNo);
      const sib = (cat.items || []).filter(i => i.type === 'game' && i.grade === G.lesson.grade && i.chapter === G.lesson.chapter && i.file && i.file.split('/').pop() !== me);
      await Promise.all(sib.map(async i => { try { const t = await (await fetch('../' + i.file)).text(); const m = t.match(/window\.GAME=(\{[\s\S]*?\});<\/script>/); if (m) { const gm = JSON.parse(m[1]); add(gm.qs, 'chapter', gm.lesson && gm.lesson.title, i.no || 0); } } catch (e) { } }));
    } catch (e) { }
    POOL = out; return POOL;
  }
  const SEENK = () => 'party-seen-' + (G.lesson.grade || '') + '-' + (G.lesson.chapter || G.lesson.id || '');
  function seenSet() { try { return new Set(JSON.parse(localStorage.getItem(SEENK()) || '[]')); } catch (e) { return new Set(); } }
  function markSeen(list) { try { const s = seenSet(); list.forEach(q => s.add(q.q.trim())); let a = [...s]; if (a.length > 400) a = a.slice(-400); localStorage.setItem(SEENK(), JSON.stringify(a)); } catch (e) { } }
  /* ترتيب جديد في كل مرة: غير المستخدمة أولًا ثم المستخدمة، مع خلط الخيارات */
  function freshOrder(pool, filter) {
    let p = pool.filter(filter || (() => true)); const s = seenSet(); let un = shuffle(p.filter(q => !s.has(q.q.trim()))), old = shuffle(p.filter(q => s.has(q.q.trim())));
    if (!un.length) { try { localStorage.removeItem(SEENK()); } catch (e) { } }
    if (G && G.groups) { const mix = a => { const by = {}; a.forEach(q => (by[q.lt] = by[q.lt] || []).push(q)); const ks = shuffle(Object.keys(by)), r = []; let more = true; while (more) { more = false; ks.forEach(k => { if (by[k].length) { r.push(by[k].shift()); more = true; } }); } return r; }; un = mix(un); old = mix(old); }
    return un.concat(old);
  }
  function mixQ(q) { const idx = shuffle(q.o.map((_, i) => i)); return { q: q.q, o: idx.map(i => q.o[i]), a: idx.indexOf(q.a), ex: q.ex || '', raw: q }; }
  /* ---------------- مقياس صعوبة السؤال (لـ«من سيربح التحدي»): متدرج من السهل إلى الصعب ----------------
     يعتمد على: مستوى التفكير المطلوب (تذكّر ← فهم ← تطبيق ← تحليل)، والنفي، والحساب، وطول السؤال والخيارات،
     وتشابه الخيارات، ثم يتعلّم من نتائج الطلاب الفعلية (نسبة الخطأ في كل سؤال) ويضبط الترتيب مع الوقت.
     ويمكن تحديد الصعوبة يدويًا في السؤال بالحقل d (١ سهل … ٥ صعب جدًا). */
  const QSTATK = 'mm-qstat-v1';
  function qStat() { try { return JSON.parse(localStorage.getItem(QSTATK) || '{}'); } catch (e) { return {}; } }
  function qStatAdd(q, ok) { try { const s = qStat(), k = q.q.trim(), v = s[k] || [0, 0]; v[0]++; if (!ok) v[1]++; s[k] = v; const ks = Object.keys(s); if (ks.length > 1500) ks.slice(0, ks.length - 1500).forEach(x => delete s[x]); localStorage.setItem(QSTATK, JSON.stringify(s)); } catch (e) { } }
  const normA = t => String(t || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  const DIF_HARD3 = /(ماذا يحدث|ماذا تتوقع|ماذا يحصل|ماذا سيحدث|توقع|تتوقع|استنتج|نستنتج|يستنتج|فسر|تفسير|علل|لماذا|ما السبب|بسبب|يعود ذلك|حلل|صمم|اقترح|المتغير المستقل|المتغير التابع|الثابت في التجربه|الضابط|الفرضيه|افضل طريقه|افضل تفسير|يدل علي|دليل|العلاقه بين)/;
  const DIF_HARD2 = /(قارن|الفرق بين|يختلف|يتشابه|يشترك|اي العبارات|اي مما يلي صحيح|العباره الصحيحه|اي الاتي|اي التالي|رتب|ترتيب|صنف|اذا كان|اذا كانت|عندما|في حال|لو |الشكل|الجدول|الرسم|المخطط|التجربه|مثال علي|من امثله|يمثل|طبق)/;
  const DIF_NEG = /(ليس|ليست|لا يعد|لا تعد|لا يمثل|لا تمثل|لا يوجد|لا توجد|لا ينتمي|عدا|ماعدا|ما عدا|غير صحيح|خطا|الخاطئه|لا يُ|لا تُ)/;
  const DIF_EASY = /(يسمي|تسمي|يطلق|تطلق|ما اسم|اسم |يعرف|تعرف|تعريف|يرمز|وحده قياس|تتكون من|يتكون من|اين |اين$|من مكونات|العالم الذي|مكتشف)/;
  function qDiff(q, st) {
    if (q.d != null && !isNaN(+q.d)) return +q.d * 2;
    const t = normA(q.q), o = (q.o || []).map(normA); let d = 0;
    if (DIF_HARD3.test(t)) d += 3; else if (DIF_HARD2.test(t)) d += 1.8;
    if (DIF_NEG.test(t)) d += 1.6;
    if (/[A-Z]{4,}/.test(q.q) || /(المقابل|المكمل|الناتج|الناتجه|ينتج عن|احتمال|نسبه)/.test(t)) d += 2.2;
    if (DIF_EASY.test(t) && !DIF_HARD3.test(t)) d -= 1.6;
    if (/[0-9٠-٩]/.test(t + o.join(' ')) && /(احسب|مقدار|كم|يساوي|=|÷|×|\/|سرعه|كثافه|كتله|حجم|قوه|شغل|تسارع)/.test(t)) d += 2.2;
    const wq = t.split(/\s+/).filter(Boolean).length; d += Math.min(2.4, Math.max(0, (wq - 6) * .17));
    const wo = o.reduce((a, x) => a + x.split(/\s+/).filter(Boolean).length, 0) / Math.max(1, o.length); d += Math.min(2.2, Math.max(0, (wo - 1.5) * .35));
    if (o.some(x => /(جميع ما سبق|كل ما سبق|لا شيء مما سبق|ليس مما سبق|كلاهما)/.test(x))) d += .9;
    /* الخيارات المتقاربة (تشترك في كلمات) أصعب في التمييز */
    const toks = o.map(x => new Set(x.split(/\s+/).filter(w => w.length > 2))); let sh = 0, pr = 0;
    for (let i = 0; i < toks.length; i++) for (let j = i + 1; j < toks.length; j++) { pr++; const a = toks[i], b = toks[j]; let c = 0; a.forEach(w => { if (b.has(w)) c++; }); if (c) sh++; }
    if (pr) d += 1.6 * sh / pr;
    /* التعلّم من نتائج الطلاب: نسبة الخطأ المرجّحة */
    const v = st && st[q.q.trim()]; if (v && v[0] >= 2) { const rate = (v[1] + 1) / (v[0] + 3); d = d * .55 + rate * 10 * .45; }
    return d;
  }
  /* يختار N سؤالًا ويرتبها تصاعديًا بالصعوبة: الجديدة أولًا، وسؤال من كل شريحة صعوبة */
  function GradedQueue(filter, want) {
    const st = qStat(), all = freshOrder(POOL, filter); const N0 = Math.min(want, all.length);
    const cand = all.slice(0, Math.max(N0 * 3, Math.min(all.length, 45))).map(q => ({ q, d: qDiff(q, st) + (Math.random() - .5) * .6 }));
    cand.sort((a, b) => a.d - b.d); const used = new Set(), list = [];
    for (let i = 0; i < N0; i++) {
      const lo = Math.floor(i * cand.length / N0), hi = Math.max(lo + 1, Math.floor((i + 1) * cand.length / N0));
      let box = cand.slice(lo, hi).filter(c => !used.has(c)); if (!box.length) box = cand.filter(c => !used.has(c));
      const prevLt = list.length ? list[list.length - 1].q.lt : null; const vary = box.filter(c => c.q.lt !== prevLt);
      const pick = (vary.length ? vary : box)[Math.floor(Math.random() * (vary.length ? vary : box).length)]; used.add(pick); list.push(pick);
    }
    list.sort((a, b) => a.d - b.d); let k = 0; const shown = [];
    return {
      size: () => all.length, n: list.length,
      next() { const c = list[k++] || list[list.length - 1]; shown.push(c.q); return mixQ(c.q); },
      swap() { const cur = list[k - 1]; const rest = cand.filter(c => !used.has(c)); if (!rest.length) return mixQ(cur.q); rest.sort((a, b) => Math.abs(a.d - cur.d) - Math.abs(b.d - cur.d)); const r = rest[0]; used.add(r); list[k - 1] = r; shown.push(r.q); return mixQ(r.q); },
      result(q, ok) { if (q && q.raw) qStatAdd(q.raw, ok); },
      done() { markSeen(shown); }
    };
  }
  function Queue(filter) { let list = [], used = []; const self = { next() { if (!list.length) { list = freshOrder(POOL, filter); if (!list.length) list = shuffle(POOL); } const q = list.shift(); used.push(q); return mixQ(q); }, size: () => POOL.filter(filter || (() => true)).length, done() { markSeen(used); } }; return self; }

  /* ---------------- كشف الطلاب الموحّد (durus-classes) ---------------- */
  function roster() { try { const s = JSON.parse(localStorage.getItem('durus-classes') || 'null'); if (s && s.classes) return { cur: s.cur || '', classes: s.classes }; } catch (e) { } return { cur: '', classes: {} }; }
  /* تحميل كشوف الفصول من منصة رحلة العلوم عند خلوّ الجهاز منها (مثلًا بعد إعادة تثبيت التطبيق) */
  const ROSTER_API = 'https://script.google.com/macros/s/AKfycbxp-t4JgGO5WiK6hoacjTyBqFnG-9bSWClplOpVV4VDuTV7T4tY0swB1Ll36kr_djJ7nQ/exec', ROSTER_LISTS = ['1/1', '2/1', '3/1', '4/1', '1/2', '1/3', '2/3', '3/3', '4/3'];
  function jsonp(params) { return new Promise(res => { const name = 'ptyCb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8), sc = document.createElement('script'); let fin = false; const end = r => { if (fin) return; fin = true; clearTimeout(t); sc.remove(); try { delete window[name]; } catch (e) { } res(r); }; const t = setTimeout(() => end(null), 25000); window[name] = d => end(d); sc.onerror = () => end(null); sc.src = ROSTER_API + '?' + Object.keys(params).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&') + '&callback=' + name + '&_=' + Date.now(); document.head.appendChild(sc); }); }
  let rosterTry = null;
  function fetchRoster(force) {
    if (rosterTry && !force) return rosterTry;
    rosterTry = (async () => {
      if (window.DROS && DROS.importAll) return new Promise(r => DROS.importAll(got => r(got.length)));
      const kz = k => String(k).replace(/\s/g, '').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), G = {};
      await Promise.all(ROSTER_LISTS.map(async k => { const r = await jsonp({ action: 'getStudents', className: k }); if (!r || !r.ok || !Array.isArray(r.students)) return; const cf = x => x.className != null ? x.className : x['class']; const arr = r.students.filter(Boolean), mine = arr.filter(x => cf(x) != null && String(cf(x)) === String(k)); const ss = (mine.length ? mine : arr).map(x => String(x.name || '').trim()).filter(Boolean); if (ss.length) G[k] = ss; }));
      const got = Object.keys(G); if (!got.length) return 0;
      let D; try { D = JSON.parse(localStorage.getItem('durus-classes') || 'null'); } catch (e) { } D = D && D.classes ? D : { cur: '', classes: {}, stars: {}, moves: {} };
      got.forEach(k => { D.classes[kz(k)] = G[k]; }); if (!D.cur || !D.classes[D.cur]) D.cur = kz(got[0]);
      try { localStorage.setItem('durus-classes', JSON.stringify(D)); localStorage.setItem('durus-roster-at', String(Date.now())); } catch (e) { } return got.length;
    })();
    return rosterTry;
  }
  function rosterUI(box, keysLen, redraw) { /* زر التحديث وحالة التحميل داخل بطاقة الطلاب */
    const row = document.createElement('div'); row.style.cssText = 'margin-top:.5em;display:flex;gap:.6em;align-items:center;flex-wrap:wrap;font-size:.85em;color:#cbd5e1';
    row.innerHTML = `<button class="mini" type="button" data-r="sync">🔄 تحديث كشوف الفصول من منصة رحلة العلوم</button><button class="mini" type="button" data-r="out">📤 نسخ الكشوف</button><button class="mini" type="button" data-r="in">📥 لصق الكشوف</button><span></span>`; box.appendChild(row);
    /* نقل الكشوف بين نسختين من التطبيق: نسخ نص الكشوف من نسخة ولصقه في الأخرى */
    const xfer = mode => { const m = document.createElement('div'); m.style.cssText = 'position:fixed;inset:0;z-index:95;background:rgba(2,6,23,.75);display:flex;align-items:center;justify-content:center;padding:2vmin';
      let raw = ''; try { raw = (window.__durusFullRaw ? window.__durusFullRaw() : localStorage.getItem('durus-classes')) || ''; } catch (e) { } let full = raw; try { const D = JSON.parse(raw); full = JSON.stringify({ classes: D.classes || {}, cur: D.cur || '', moves: D.moves || {}, stars: D.stars || {} }); } catch (e) { }
      m.innerHTML = `<div class="pt-card pop" style="width:min(760px,100%);background:#0b1a4d;color:#fff"><h3>${mode === 'out' ? '📤 نسخ كشوف الفصول' : '📥 لصق كشوف الفصول'}</h3><p style="margin:0 0 .4em;color:#cbd5e1;font-size:.85em">${mode === 'out' ? 'انسخ هذا النص كاملًا، ثم افتح النسخة الأخرى من التطبيق واضغط «📥 لصق الكشوف» والصقه هناك.' : 'الصق النص الذي نسخته من النسخة الأخرى ثم اضغط «حفظ».'}</p><textarea class="pt-ta" style="min-height:9em;direction:ltr;font-size:.7em" ${mode === 'out' ? 'readonly' : ''}>${mode === 'out' ? esc(full) : ''}</textarea><div class="row" style="justify-content:center"><button class="mini" data-k="ok">${mode === 'out' ? '📋 نسخ' : '💾 حفظ'}</button><button class="mini" data-k="x">إغلاق</button></div><div class="xm" style="color:#fde68a;text-align:center;min-height:1.2em"></div></div>`;
      ROOT.appendChild(m); const ta = $('textarea', m), xm = $('.xm', m);
      $('[data-k=x]', m).onclick = () => m.remove();
      $('[data-k=ok]', m).onclick = async () => {
        if (mode === 'out') { ta.select(); let ok = false; try { await navigator.clipboard.writeText(ta.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (er) { } } xm.textContent = ok ? '✔ نُسخ النص' : 'حدّد النص وانسخه يدويًا'; return; }
        try { const N = JSON.parse(ta.value.trim()); if (!N.classes || !Object.keys(N.classes).length) throw 0; let D = {}; try { D = JSON.parse(localStorage.getItem('durus-classes') || '{}') || {}; } catch (e) { } D.classes = Object.assign(D.classes || {}, N.classes); D.moves = Object.assign(D.moves || {}, N.moves || {}); D.stars = Object.assign(D.stars || {}, N.stars || {}); if (!D.cur || !D.classes[D.cur]) D.cur = N.cur || Object.keys(D.classes)[0]; localStorage.setItem('durus-classes', JSON.stringify(D)); m.remove(); redraw(); } catch (e) { xm.textContent = 'النص غير صحيح — انسخه كاملًا من النسخة الأخرى'; } };
    };
    $('[data-r=out]', row).onclick = () => xfer('out'); $('[data-r=in]', row).onclick = () => xfer('in');
    const msg = $('span', row), go = force => { msg.textContent = '⏳ جارٍ تحميل كشوف الفصول…'; fetchRoster(force).then(n => { if (n) redraw(); else msg.textContent = 'تعذّر تحميل الكشوف — تحقق من الاتصال بالإنترنت، أو اكتب الأسماء.'; }); };
    $('[data-r=sync]', row).onclick = () => go(true); if (!keysLen) go(false);
  }
  const clean = a => (a || []).map(x => String(typeof x === 'string' ? x : (x && (x.n || x.name)) || '').trim()).filter(Boolean);

  /* ---------------- واجهة مشتركة ---------------- */
  const CSS = `
#pty{position:fixed;inset:0;z-index:60;background:#0b1220;direction:rtl;font-family:'IBM Plex Sans Arabic',Tahoma,sans-serif;font-weight:600;color:#0f172a;overflow:hidden;font-size:clamp(12px,1.05vmin + .55vw,24px);-webkit-tap-highlight-color:transparent;user-select:none}
#pty button{font:inherit;font-family:'Readex Pro','IBM Plex Sans Arabic',Tahoma,sans-serif;cursor:pointer;border:0}
#pty .ptb{position:absolute;top:8px;left:8px;z-index:40;display:flex;gap:6px}#pty .ptb button{width:2.4em;height:2.4em;border-radius:12px;background:rgba(15,23,42,.78);color:#fff;border:2px solid rgba(255,255,255,.3);font-size:1em;display:grid;place-items:center}
#pty .ptb button.wide{width:auto;padding:0 .8em}
.pt-scr{position:absolute;inset:0;overflow:auto;display:flex;align-items:center;justify-content:center;padding:3.2em 2vmin 2vmin}
.pt-set{width:min(1180px,100%);color:#fff;text-align:center}
.pt-set h1{font-family:'Readex Pro',sans-serif;font-size:2.1em;margin:0 0 .1em}.pt-set .sub{color:#bfdbfe;margin:0 0 .8em}
.pt-card{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:20px;padding:.9em 1.1em;margin:.6em 0;text-align:right}
.pt-card h3{margin:0 0 .5em;font-family:'Readex Pro',sans-serif;font-size:1.05em;color:#fde68a}
.chips{display:flex;flex-wrap:wrap;gap:.4em}.chip{background:rgba(255,255,255,.12);color:#fff;border-radius:99px;padding:.35em 1em;border:2px solid rgba(255,255,255,.22)!important}.chip[aria-pressed=true]{background:#fde047;color:#1f2937;border-color:#fde047!important}
.pt-ta{width:100%;min-height:5.5em;border-radius:12px;border:2px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;font:inherit;padding:.5em;margin-top:.5em;direction:rtl}
.teams2{display:grid;grid-template-columns:1fr 1fr;gap:.8em}.tcol{border-radius:16px;padding:.6em .8em;background:color-mix(in srgb,var(--tc) 22%,rgba(0,0,0,.25));border:2px solid var(--tc)}
.tcol input{width:100%;font:inherit;font-family:'Readex Pro',sans-serif;background:transparent;border:0;border-bottom:2px dashed rgba(255,255,255,.35);color:#fff;font-size:1.1em;margin-bottom:.4em;text-align:right}
.tcol ol{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;column-gap:1em;font-size:.9em;color:#e2e8f0;max-height:12em;overflow:auto;counter-reset:n}.tcol li{padding:.1em 0;counter-increment:n;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tcol li::before{content:counter(n,arabic-indic) '. ';color:#fde68a}
.row{display:flex;gap:.6em;align-items:center;flex-wrap:wrap;margin:.35em 0}.row>span{color:#cbd5e1;min-width:7.5em}
.gobtn{background:linear-gradient(#22c55e,#15803d);color:#fff;font-size:1.45em;padding:.45em 2.4em;border-radius:18px;box-shadow:0 6px 0 #14532d;margin-top:.6em}
.gobtn:active{transform:translateY(3px);box-shadow:0 3px 0 #14532d}
.mini{background:rgba(255,255,255,.14);color:#fff;border-radius:12px;padding:.35em .9em;border:2px solid rgba(255,255,255,.25)!important}
.vh{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;overflow:hidden!important;pointer-events:none}
.pt-confetti{position:fixed;inset:0;pointer-events:none;z-index:90}
.pop{animation:pop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
.fadeup{animation:fadeup .5s ease both}@keyframes fadeup{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
`;
  function confetti(n, dur) { const c = document.createElement('canvas'); c.className = 'pt-confetti'; ROOT.appendChild(c); const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'), P = []; for (let i = 0; i < (n || 160); i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * H * .5, v: 2 + Math.random() * 4, r: 5 + Math.random() * 6, c: ['#FFC53D', '#2F7BF6', '#F2545B', '#18A058', '#A855F7', '#fff'][i % 6], w: Math.random() * 6, s: Math.random() * 6 }); const t0 = performance.now(); (function f(t) { x.clearRect(0, 0, W, H); P.forEach(p => { p.y += p.v; p.x += Math.sin(t / 300 + p.w) * 1.8; x.save(); x.translate(p.x, p.y); x.rotate(p.s + t / 200); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r * .3, p.r, p.r * .6); x.restore(); }); if (t - t0 < (dur || 3200) && c.isConnected) requestAnimationFrame(f); else c.remove(); })(t0); }
  function toolbar(extra) {
    const b = document.createElement('div'); b.className = 'ptb';
    b.innerHTML = `<button class="wide" data-k="back">${RET ? '↩ الساحة' : window.PARTY_SOLO ? '↩ المنصة' : '↩ الألعاب'}</button><button data-k="snd">${AU.muted ? '🔇' : '🔊'}</button><button data-k="fs">⛶</button>${extra || ''}`;
    b.onclick = e => { const k = e.target.closest('button') && e.target.closest('button').dataset.k; if (k === 'back') close(); else if (k === 'snd') { AU.muted = !AU.muted; e.target.textContent = AU.muted ? '🔇' : '🔊'; try { localStorage.setItem('arena-snd', AU.muted ? '0' : '1'); } catch (er) { } } else if (k === 'fs') { const d = document, el = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (el.requestFullscreen || el.webkitRequestFullscreen || function () { }).call(el); } };
    ROOT.appendChild(b); return b;
  }
  function close() { clearAll(); if (typeof RET === 'function') { const r = RET; r(); return; } window.PARTY_ON = false; if (ROOT) ROOT.remove(); ROOT = null; if (BACK) BACK(); }
  /* تصغير النص تلقائيًا حتى يظهر كاملًا داخل إطاره (أسماء الفرق والطلاب واللوحات) */
  const FIT_SEL = '.tq,.fitn,.pill,.vb .nm,.stat .who,.tq-team,.tq-pl,.tg-ban .nm,.tg-end .fs>div,.hb-c b,.pk-hd span,.pk-st,.pk-cur .nm span,.hx-turn,.hx-hd span,.mm-pill,.tcol input';
  function fitEl(el) {
    if (!el.isConnected || !el.clientWidth) return;
    if (el.dataset.fs0 === undefined) el.dataset.fs0 = el.style.fontSize || '';
    el.style.fontSize = el.dataset.fs0;
    const base = parseFloat(getComputedStyle(el).fontSize); let f = base, n = 0;
    const rg = document.createRange(); rg.selectNodeContents(el);
    const over = () => { if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2) return true; const e = el.getBoundingClientRect(), r = rg.getBoundingClientRect(); return r.width > 0 && (r.left < e.left - 1 || r.right > e.right + 1 || r.top < e.top - 2 || r.bottom > e.bottom + 2); };
    while (over() && f > base * .4 && n++ < 30) { f *= .93; el.style.fontSize = f + 'px'; }
  }
  let fitQ = 0;
  function fitAll() { if (fitQ) return; fitQ = requestAnimationFrame(() => { fitQ = 0; if (!ROOT) return; const all = [...ROOT.querySelectorAll(FIT_SEL)]; all.filter(e => !e.querySelector(FIT_SEL)).forEach(fitEl); all.filter(e => e.querySelector(FIT_SEL)).forEach(fitEl); }); }
  addEventListener('resize', () => setTimeout(fitAll, 60));
  function mount() { clearAll(); if (!$('#pty-css')) document.head.insertAdjacentHTML('beforeend', '<style id="pty-css">' + CSS + '</style>'); if (ROOT) ROOT.remove(); ROOT = document.createElement('div'); ROOT.id = 'pty'; window.PARTY_ON = true; try { new MutationObserver(fitAll).observe(ROOT, { childList: true, subtree: true, characterData: true }); } catch (e) { } document.body.appendChild(ROOT); return ROOT; }

  /* شاشة إعداد الفريقين (مشتركة بين ركلات الترجيح وخلية الحروف) */
  /* ---------------- اللعب كأفراد: يتنافس طلاب مختارون كلٌّ وحده ---------------- */
  const SOLO_CSS = `.solo-n{display:flex;flex-wrap:wrap;gap:.35em;max-height:11em;overflow:auto;margin-top:.5em}#pty .solo-n button{background:rgba(255,255,255,.1);color:#fff;border-radius:10px;padding:.3em .7em;border:2px solid transparent!important;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:700}#pty .solo-n button.on{background:var(--tc);color:#fff;border-color:#fff!important;transform:scale(1.05)}.solo-msg{color:#fca5a5;min-height:1.2em;font-size:.9em;margin-top:.3em}`;
  function soloCss() { if (!$('#solo-css')) document.head.insertAdjacentHTML('beforeend', '<style id="solo-css">' + SOLO_CSS + '</style>'); }
  const modeChips = mode => `<span class="chips" data-md><button class="chip" data-v="team" aria-pressed="${mode === 'team'}">👥 اللعب كفرق</button><button class="chip" data-v="solo" aria-pressed="${mode === 'solo'}">👤 اللعب كأفراد</button></span>`;
  function soloHtml(list, picks, min, max, cols) {
    return `<div class="row" style="justify-content:space-between;gap:.5em;flex-wrap:wrap"><span>اختر ${min === max ? AD(max) : 'من ' + AD(min) + ' إلى ' + AD(max)} ${max === 2 ? 'طالبين' : 'طلاب'} يتنافس كلٌّ منهم وحده — المختارون: <b class="solo-c">${AD(picks.length)}</b></span><button class="mini" id="rp">🎲 اختيار عشوائي</button></div>
      <div class="solo-n">${list.length ? list.map((nm, i) => { const k = picks.indexOf(nm); return `<button data-s="${i}" class="${k >= 0 ? 'on' : ''}" style="${k >= 0 ? '--tc:' + cols[k] : ''}">${k >= 0 ? AD(k + 1) + '. ' : ''}${esc(nm)}</button>`; }).join('') : '<span style="color:#fca5a5">لا توجد أسماء: اختر فصلًا أو اكتب الأسماء</span>'}</div><div class="solo-msg"></div>`;
  }
  function soloBind(box, list, picks, min, max, cols) {
    const paint = () => { box.querySelector('.solo-wrap').innerHTML = soloHtml(list(), picks, min, max, cols); bind(); };
    function bind() {
      $$('.solo-n button', box).forEach(b => b.onclick = () => { const nm = list()[+b.dataset.s], k = picks.indexOf(nm); SFX.click(); if (k >= 0) picks.splice(k, 1); else { if (picks.length >= max) picks.shift(); picks.push(nm); } paint(); });
      const rp = $('#rp', box); if (rp) rp.onclick = () => { const L = list(); if (!L.length) return; const c = Math.min(L.length, Math.max(min, picks.length || Math.min(max, min === 1 ? 1 : 2))); picks.splice(0, picks.length, ...shuffle(L).slice(0, c)); SFX.flip(); paint(); };
    }
    bind(); return paint;
  }
  function teamSetup(o, onStart) {
    mount(); soloCss(); let mode = 'team', picks = []; let R = roster(), keys = Object.keys(R.classes); let cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''), manual = !keys.length, typed = '', T = null, names = o.names.slice(), opts = Object.assign({}, o.defaults);
    function src() { if (manual) return typed.split(/[\n،,]+/).map(s => s.trim()).filter(Boolean); return clean(R.classes[cls]); }
    function split() { const s = shuffle(src()); if (!s.length) { const k = o.anon || 6; T = [Array.from({ length: k }, (_, i) => 'لاعب ' + AD(i + 1)), Array.from({ length: k }, (_, i) => 'لاعب ' + AD(i + 1))]; return; } T = [[], []]; s.forEach((n, i) => T[i % 2].push(n)); }
    split();
    function draw() {
      const sc = ROOT.querySelector('.pt-scr'); if (sc) sc.remove();
      const d = document.createElement('div'); d.className = 'pt-scr'; d.style.background = o.bg;
      d.innerHTML = `<div class="pt-set"><h1>${o.icon} ${esc(o.title)}</h1><p class="sub">${esc(o.sub)} — ${esc(G.lesson.title)}</p>
        <div class="pt-card"><h3>👥 الطلاب</h3><div class="chips">${keys.map(k => `<button class="chip" data-c="${esc(k)}" aria-pressed="${!manual && k === cls}">الفصل ${esc(k)} (${AD(clean(R.classes[k]).length)})</button>`).join('')}<button class="chip" data-c="__m" aria-pressed="${manual}">✍ أسماء أكتبها</button></div>
          ${manual ? `<textarea class="pt-ta" placeholder="اكتب أسماء الطلاب، كل اسم في سطر (أو اتركها فارغة للعب بأرقام اللاعبين)">${esc(typed)}</textarea>` : ''}
          ${!keys.length ? '<p style="color:#fca5a5;margin:.4em 0 0;font-size:.85em">لا توجد كشوف فصول محفوظة على هذا الجهاز — سأحمّلها من منصة رحلة العلوم، أو اكتب الأسماء هنا.</p>' : ''}</div>
        <div class="pt-card tm-card">${modeChips(mode)}${mode === 'solo' ? '<div class="solo-wrap">' + soloHtml(src(), picks, 2, 2, o.colors) + '</div>' : `<h3 style="display:flex;justify-content:space-between;align-items:center">⚖ الفريقان <button class="mini" id="rs">🔀 توزيع عشوائي جديد</button></h3>
          <div class="teams2">${[0, 1].map(i => `<div class="tcol" style="--tc:${o.colors[i]}"><input data-t="${i}" value="${esc(names[i])}"><ol>${T[i].map(n => `<li>${esc(n)}</li>`).join('')}</ol></div>`).join('')}</div>`}</div>
        <div class="pt-card">${o.options.map(op => `<div class="row"><span>${op.label}</span><span class="chips" data-o="${op.k}">${op.v.map(([val, lab]) => `<button class="chip" data-v="${val}" aria-pressed="${String(opts[op.k]) === String(val)}">${lab}</button>`).join('')}</span></div>`).join('')}</div>
        <button class="gobtn" id="go">${o.go}</button></div>`;
      ROOT.appendChild(d);
      rosterUI($('.pt-card', d), keys.length, () => { R = roster(); keys = Object.keys(R.classes); cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''); manual = !keys.length; split(); draw(); });
      $$('.chip[data-c]', d).forEach(b => b.onclick = () => { SFX.click(); if (b.dataset.c === '__m') manual = true; else { manual = false; cls = b.dataset.c; } split(); draw(); });
      const solo = mode === 'solo' ? soloBind($('.tm-card', d), src, picks, 2, 2, o.colors) : null;
      $$('[data-md] .chip', d).forEach(b => b.onclick = () => { SFX.click(); mode = b.dataset.v; draw(); });
      const ta = $('.pt-ta', d); if (ta) ta.oninput = () => { typed = ta.value; split(); if (solo) { const L = src(); for (let i = picks.length - 1; i >= 0; i--) if (L.indexOf(picks[i]) < 0) picks.splice(i, 1); solo(); } $$('.tcol ol', d).forEach((ol, i) => ol.innerHTML = T[i].map(n => `<li>${esc(n)}</li>`).join('')); };
      $$('.tcol input', d).forEach(inp => inp.oninput = () => { names[+inp.dataset.t] = inp.value || o.names[+inp.dataset.t]; });
      if ($('#rs', d)) $('#rs', d).onclick = () => { SFX.flip(); split(); $$('.tcol ol', d).forEach((ol, i) => { ol.innerHTML = T[i].map(n => `<li>${esc(n)}</li>`).join(''); ol.classList.remove('pop'); void ol.offsetWidth; ol.classList.add('pop'); }); };
      $$('[data-o]', d).forEach(g => $$('button', g).forEach(b => b.onclick = () => { SFX.click(); const v = b.dataset.v; opts[g.dataset.o] = isNaN(+v) ? v : +v; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      $('#go', d).onclick = () => { if (mode === 'solo') { if (picks.length < 2) { $('.solo-msg', d).textContent = 'اختر طالبين للتنافس'; SFX.no(); return; } AU.init(); return onStart({ teams: picks.map((nm, i) => ({ name: nm, col: o.colors[i], players: [nm] })), opts, solo: true }); } AU.init(); onStart({ teams: [{ name: names[0], col: o.colors[0], players: T[0].slice() }, { name: names[1], col: o.colors[1], players: T[1].slice() }], opts }); };
    }
    toolbar(); draw();
  }

  /* =====================================================================
     ١) ركلات الترجيح بالأسماء
     ===================================================================== */
  const PK_CSS = `
.pk{position:absolute;inset:0;display:flex;flex-direction:column;background:#0b1220}
.pk-top{flex:1 1 0;min-height:0;position:relative;overflow:hidden}.pk-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pk-side{position:absolute;top:3.4em;bottom:.7em;width:20.5%;display:flex;flex-direction:column;background:#fdf8ec;border-radius:20px;border:4px solid #fde7a8;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:box-shadow .3s,transform .3s}
.pk-side.r{right:1%}.pk-side.l{left:1%}
.pk-side.on{box-shadow:0 0 0 4px #fbbf24,0 0 30px rgba(251,191,36,.7);transform:translateY(-2px)}
.pk-hd{border-radius:15px 15px 0 0;display:flex;align-items:center;justify-content:space-between;gap:.5em;background:linear-gradient(color-mix(in srgb,var(--tc) 80%,#fff),var(--tc));color:#fff;padding:.35em .7em;font-family:'Readex Pro',sans-serif}
.pk-hd span{font-size:1.25em;white-space:nowrap;overflow:hidden;min-width:0}.pk-hd b{font-size:1.9em;line-height:1;padding-inline-start:.4em;border-inline-start:2px solid rgba(255,255,255,.5)}
.pk-badge{position:absolute;top:-.1em;right:50%;transform:translate(50%,-50%);background:#fde68a;color:#7c4a03;border-radius:99px;padding:.15em .9em;font-family:'Readex Pro',sans-serif;font-size:.85em;display:none;box-shadow:0 2px 8px rgba(0,0,0,.25)}
.pk-side.on .pk-badge{display:block}
.pk-cur{text-align:center;padding:.4em .5em .3em}.pk-cur small{display:block;color:#a16207;font-size:.78em}
.pk-cur .nm{display:flex;align-items:center;justify-content:center;gap:.4em;font-family:'Readex Pro',sans-serif;font-size:1.3em;color:#1e293b;margin:.15em 0;line-height:1.3;min-height:2.7em}.pk-cur .nm span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pk-cur .nm i{flex:none;width:1.9em;height:1.9em;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--tc) 45%,#fff),var(--tc));color:#fff;display:grid;place-items:center;font-style:normal;font-size:.75em;box-shadow:0 0 0 3px #fff,0 3px 8px rgba(0,0,0,.3)}
.pk-dots{display:flex;flex-wrap:wrap;gap:.25em;justify-content:center;margin:.25em 0}.pk-dots i{width:.85em;height:.85em;border-radius:50%;background:#e2e8f0;box-shadow:inset 0 1px 2px rgba(0,0,0,.2)}.pk-dots i.g{background:#22c55e}.pk-dots i.m{background:#ef4444}.pk-dots i.n{background:#60a5fa;box-shadow:0 0 0 3px rgba(96,165,250,.35)}
.pk-list{list-style:none;margin:0;padding:.3em .5em .5em;overflow:auto;flex:1;min-height:0;border-radius:0 0 16px 16px}.pk-list li{display:flex;justify-content:space-between;align-items:center;gap:.4em;background:#fff;border-radius:10px;padding:.32em .6em;margin:.25em 0;font-size:.86em;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.pk-list li em{font-style:normal;color:#94a3b8;font-size:.9em;white-space:nowrap}.pk-list li.g em{color:#16a34a}.pk-list li.m em{color:#dc2626}.pk-list li.now{background:#fef3c7;box-shadow:0 0 0 2px #f59e0b}
.pk-sb{position:absolute;top:2.6%;right:50%;transform:translateX(50%);display:flex;align-items:center;gap:.35em;background:linear-gradient(#1e3a5f,#0f2440);border:3px solid #cbd5e1;border-radius:16px;padding:.05em .7em;font-family:'Readex Pro',sans-serif;font-size:2.6em;line-height:1.2;box-shadow:0 8px 20px rgba(0,0,0,.4);direction:ltr}
.pk-sb b{min-width:.8em;text-align:center}.pk-sb b.bump{animation:bump2 .8s}@keyframes bump2{30%{transform:scale(1.6)}}
.pk-st{position:absolute;top:calc(2.6% + 3.9em);right:50%;transform:translateX(50%);background:rgba(30,58,95,.92);color:#fff;border-radius:99px;padding:.3em 1.2em;font-family:'Readex Pro',sans-serif;font-size:1.15em;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.35);max-width:48%;overflow:hidden;text-overflow:ellipsis}
.pk-q{flex:0 0 auto;padding:.5em 1.2%;background:linear-gradient(#123d1c,#0b2612)}
.pk-qb{max-width:1500px;margin:0 auto;background:linear-gradient(#fffaf0,#f8ecd2);border-radius:22px;padding:.5em .7em;border:3px solid #f2d78f;box-shadow:0 -4px 20px rgba(0,0,0,.3);text-align:center}
.pk-qt{font-size:1.3em;line-height:1.45;color:#1f2937;padding:.15em .5em}.pk-qt small{display:block;font-size:.62em;color:#92400e}
.pk-tm{height:7px;border-radius:5px;background:#e2e8f0;margin:.35em auto;width:86%;overflow:hidden}.pk-tm i{display:block;height:100%;width:100%;background:#22c55e;transform-origin:right}
.pk-op{display:grid;grid-template-columns:repeat(4,1fr);gap:.45em;margin-top:.3em}.pk-op.two{grid-template-columns:repeat(2,1fr)}
.pk-op button{display:flex;align-items:center;gap:.5em;background:#fff;border:4px solid var(--c)!important;border-radius:16px;padding:.4em .6em;min-height:2.9em;text-align:right;line-height:1.35;box-shadow:0 4px 0 rgba(0,0,0,.18);color:#1f2937;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:600}
.pk-op button b{flex:none;width:1.8em;height:1.8em;border-radius:50%;display:grid;place-items:center;color:#fff;background:var(--c);font-family:'Readex Pro',sans-serif}
.pk-op button.ok{background:#dcfce7;border-color:#16a34a!important}.pk-op button.no{background:#fee2e2;border-color:#dc2626!important}.pk-op button.dim{opacity:.45}
.pk-res{display:flex;gap:.8em;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:.35em;color:#334155;font-size:.95em}.pk-res b{color:#15803d}.pk-res b.x{color:#b91c1c}
.pk-nx{background:linear-gradient(#f59e0b,#d97706);color:#fff;border-radius:14px;padding:.4em 1.4em;box-shadow:0 4px 0 #92400e;font-size:1.05em}
.pk-big{background:linear-gradient(#4ade80,#16a34a);color:#fff;font-size:1.7em;padding:.35em 2.2em;border-radius:22px;box-shadow:0 6px 0 #166534,0 10px 24px rgba(0,0,0,.25)}
.pk-skip{background:#e2e8f0;color:#475569;border-radius:12px;padding:.3em .9em;font-size:.85em}
.pk-end{position:absolute;inset:0;z-index:30;background:radial-gradient(circle,rgba(15,23,42,.75),rgba(2,6,23,.92));display:flex;align-items:center;justify-content:center;padding:2vmin;color:#fff;text-align:center}
.pk-end .card{width:min(980px,100%);background:linear-gradient(#1e3a5f,#0f2440);border:3px solid #fde68a;border-radius:26px;padding:1em 1.4em;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.pk-end h2{font-family:'Readex Pro',sans-serif;font-size:2.3em;margin:.1em 0}.pk-end .fs{display:flex;justify-content:center;gap:1em;align-items:stretch;margin:.6em 0}
.pk-end .fs>div{flex:1;border-radius:18px;padding:.5em;background:color-mix(in srgb,var(--tc) 30%,#0f172a);border:3px solid var(--tc)}.pk-end .fs>div.w{box-shadow:0 0 0 4px #fde047}
.pk-end .fs b{display:block;font-family:'Readex Pro',sans-serif;font-size:2.8em;line-height:1.1}.pk-end .fs p{margin:.2em 0 0;font-size:.82em;color:#e2e8f0;line-height:1.6}
`;
  function penalty() {
    teamSetup({ icon: '⚽', title: 'ركلات الترجيح بالأسماء', sub: 'كل طالب يسدد ركلة بعد أن يجيب عن سؤاله', bg: 'radial-gradient(circle at 50% 20%,#166534,#052e16 75%)', names: ['الفريق الأحمر', 'الفريق الأزرق'], colors: ['#dc3545', '#2563eb'], go: '⚽ إلى الملعب',
      defaults: { k: 5, time: 30 },
      options: [{ k: 'k', label: 'ركلات كل فريق', v: [[3, '٣'], [5, '٥'], [10, '١٠'], ['all', 'كل الطلاب']] }, { k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }]
    }, cfg => pkGame(cfg));
  }
  function pkGame(cfg) {
    mount(); if (!$('#pk-css')) document.head.insertAdjacentHTML('beforeend', '<style id="pk-css">' + PK_CSS + '</style>');
    const T = cfg.teams, Q = Queue(), K0 = cfg.opts.k === 'all' ? Math.max(T[0].players.length, T[1].players.length) : cfg.opts.k;
    T.forEach(t => t.players = shuffle(t.players));
    const st = { idx: [0, 0], res: [[], []], sc: [0, 0], turn: 0, K: K0, phase: 'ready', q: null, timer: 0, kicks: [] };
    ROOT.innerHTML = `<div class="pk"><div class="pk-top"><canvas></canvas>
      ${[0, 1].map(i => `<div class="pk-side ${i ? 'l' : 'r'}" data-t="${i}" style="--tc:${T[i].col}"><div class="pk-badge">الدور الآن</div><div class="pk-hd"><span>${esc(T[i].name)}</span><b>0</b></div><div class="pk-cur"></div><ul class="pk-list"></ul></div>`).join('')}
      <div class="pk-sb"><b style="color:${T[1].col}">0</b><span style="color:#cbd5e1">:</span><b style="color:${T[0].col}">0</b></div><div class="pk-st">الفريقان جاهزان</div></div>
      <div class="pk-q"><div class="pk-qb"></div></div></div>`;
    toolbar();
    const cv = $('canvas', ROOT), ctx = cv.getContext('2d'), SS = pkScene();
    let last = performance.now(), t = 0;
    (function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (r.width > 4) { if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); } SS.draw(ctx, cv.width, cv.height, t, dt, T); } RAF = requestAnimationFrame(frame); })(last);
    const player = i => T[i].players.length ? T[i].players[st.idx[i] % T[i].players.length] : '—';
    const resTxt = { goal: '⚽ هدف', save: '🧤 تصدّى', post: '🥅 القائم', over: '⬆ فوق العارضة', skip: 'غائب' };
    function sides() {
      [0, 1].forEach(i => {
        const el = $(`.pk-side[data-t="${i}"]`, ROOT), on = st.turn === i && st.phase !== 'end', P = T[i].players, cur = player(i), n = P.length;
        el.classList.toggle('on', on); $('.pk-hd b', el).textContent = st.sc[i];
        const kk = Math.max(st.K, st.res[i].length + (on ? 1 : 0));
        $('.pk-cur', el).innerHTML = `<small>${on ? 'دور الطالب' : 'الطالب التالي'}</small><div class="nm"><i>${esc(cur.trim()[0] || '؟')}</i><span>${esc(cur)}</span></div><small>الطالب ${AD((st.idx[i] % Math.max(1, n)) + 1)} من ${AD(n)}</small><div class="pk-dots">${Array.from({ length: kk }, (_, j) => { const r = st.res[i][j]; return `<i class="${r === true ? 'g' : r === false ? 'm' : (on && j === st.res[i].length ? 'n' : '')}"></i>`; }).join('')}</div>`;
        const last = {}; st.kicks.filter(k => k.t === i).forEach(k => last[k.p] = k.r);
        const lst = $('.pk-list', el); lst.innerHTML = P.map((p, j) => { const r = last[p], isNow = on && j === st.idx[i] % n; return `<li class="${r === 'goal' ? 'g' : r && r !== 'skip' ? 'm' : ''}${isNow ? ' now' : ''}"><span>${esc(p)}</span><em>${r ? resTxt[r] : 'لم يسدد بعد'} ${isNow ? '⬅' : ''}</em></li>`; }).join('');
        const nowLi = $('li.now', lst); if (nowLi) nowLi.scrollIntoView({ block: 'nearest' });
      });
      const sb = $$('.pk-sb b', ROOT); [[1, 0], [0, 1]].forEach(([ti, bi]) => { if (sb[bi].textContent !== String(st.sc[ti])) { sb[bi].textContent = st.sc[ti]; sb[bi].classList.remove('bump'); void sb[bi].offsetWidth; sb[bi].classList.add('bump'); } });
    }
    const status = s => { $('.pk-st', ROOT).textContent = s; };
    const QB = $('.pk-qb', ROOT);
    function ready() { st.phase = 'ready'; sides(); status('الفريقان جاهزان'); QB.innerHTML = `<button class="pk-big" id="pkgo">⚽ ابدأ المباراة</button><div style="color:#92400e;margin-top:.3em;font-size:.85em">توزيع عشوائي جاهز — ${AD(K0)} ركلات لكل فريق، ثم ركلات حاسمة عند التعادل</div>`; $('#pkgo').onclick = () => { SFX.whistle(); ask(); }; }
    function ask() {
      st.phase = 'q'; st.q = Q.next(); const q = st.q, i = st.turn; sides(); status('دور: ' + player(i)); SS.reset();
      QB.innerHTML = `<div class="pk-qt fadeup"><small>سؤال ${esc(T[i].name)} — ${esc(player(i))}</small>${esc(q.q)}</div>${cfg.opts.time ? '<div class="pk-tm"><i></i></div>' : ''}<div class="pk-op${q.o.length <= 2 ? ' two' : ''}">${q.o.map((o, k) => `<button data-k="${k}" style="--c:${['#d62f2f', '#16803a', '#2547a8', '#d9600f'][k]}" class="fadeup"><b>${LET[k]}</b><span>${esc(o)}</span></button>`).join('')}</div><div class="pk-res"><button class="pk-skip" id="pksk">⏭ الطالب غائب — التالي</button></div>`;
      $$('.pk-op button', QB).forEach(b => b.onclick = () => answer(+b.dataset.k));
      $('#pksk').onclick = () => { st.kicks.push({ t: i, p: player(i), r: 'skip' }); st.idx[i]++; ask(); };
      clearInterval(st.timer); if (cfg.opts.time) { const t0 = performance.now(), bar = $('.pk-tm i', QB), T0 = cfg.opts.time; let ls = -1; st.timer = setInterval(() => { const el = (performance.now() - t0) / 1000, f = 1 - el / T0, sec = Math.ceil(T0 - el); if (sec <= 5 && sec > 0 && sec !== ls) { ls = sec; SFX.tick(); } bar.style.transform = `scaleX(${Math.max(0, f)})`; bar.style.background = f < .3 ? '#ef4444' : f < .6 ? '#f59e0b' : '#22c55e'; if (f <= 0) answer(-1); }, 100); TIMERS.push(st.timer); }
    }
    function answer(k) {
      if (st.phase !== 'q') return; st.phase = 'kick'; clearInterval(st.timer); const q = st.q, ok = k === q.a, i = st.turn, who = player(i);
      $$('.pk-op button', QB).forEach((b, j) => { b.onclick = null; b.classList.add(j === q.a ? 'ok' : j === k ? 'no' : 'dim'); }); const sk = $('#pksk'); if (sk) sk.remove();
      ok ? SFX.ok() : SFX.no();
      const out = ok ? 'goal' : ['save', 'save', 'post', 'over'][Math.floor(Math.random() * 4)];
      status(ok ? 'إجابة صحيحة… ' + who + ' يسدد!' : (k < 0 ? 'انتهى الوقت… ' : 'إجابة خاطئة… ') + who + ' يسدد');
      later(() => SS.kick(out, i, () => {
        st.res[i].push(ok); if (ok) st.sc[i]++; st.kicks.push({ t: i, p: who, r: out }); st.idx[i]++;
        status({ goal: '⚽ هدف! ' + who, save: '🧤 الحارس يتصدى!', post: '🥅 ارتطمت بالقائم!', over: '⬆ فوق العارضة!' }[out]);
        st.turn = 1 - i; const done = checkEnd(); sides();
        const res = document.createElement('div'); res.className = 'pk-res fadeup'; res.innerHTML = `<span>${ok ? '<b>✔ إجابة صحيحة</b>' : '<b class="x">✘ الإجابة الصحيحة: ' + esc(q.o[q.a]) + '</b>'}${q.ex ? ' — ' + esc(q.ex) : ''}</span><button class="pk-nx">${done ? 'النتيجة النهائية 🏆' : 'الركلة التالية ←'}</button>`;
        QB.appendChild(res); $('.pk-nx', res).onclick = () => done ? end() : ask();
      }), 900);
    }
    function checkEnd() {
      const [a, b] = st.sc, ka = st.res[0].length, kb = st.res[1].length, K = st.K;
      if (ka <= K && kb <= K && !(ka === K && kb === K)) { if (a + (K - ka) < b || b + (K - kb) < a) return true; return false; }
      if (ka === kb) { if (a !== b) return true; st.K = ka + 1; status('تعادل! ركلات حاسمة ⚡'); return false; }
      return false;
    }
    function end() {
      st.phase = 'end'; Q.done(); sides(); const [a, b] = st.sc, w = a > b ? 0 : 1; SFX.win(); SFX.cheer(true); confetti(220);
      const scorers = i => st.kicks.filter(k => k.t === i && k.r === 'goal').map(k => k.p);
      const e = document.createElement('div'); e.className = 'pk-end'; e.innerHTML = `<div class="card pop"><div style="font-size:3.4em">🏆</div><h2>فاز ${esc(T[w].name)}!</h2>
        <div class="fs">${[0, 1].map(i => `<div class="${i === w ? 'w' : ''}" style="--tc:${T[i].col}">${i === w ? '👑 ' : ''}${esc(T[i].name)}<b>${st.sc[i]}</b><p>${scorers(i).length ? '⚽ ' + scorers(i).map(esc).join('، ') : 'لا أهداف'}</p></div>`).join('')}</div>
        <button class="gobtn" id="pka">↺ مباراة جديدة بأسئلة جديدة</button> <button class="gobtn" id="pkb" style="background:linear-gradient(#3b82f6,#1d4ed8);box-shadow:0 6px 0 #1e3a8a">🔀 فرق جديدة</button></div>`;
      ROOT.appendChild(e); $('#pka').onclick = () => pkGame(cfg); $('#pkb').onclick = penalty;
    }
    ready();
  }

  /* ---------- مشهد الملعب: صورة ملعب ثلاثية الأبعاد + حارس وكرة متحركان ---------- */
  const PKIMG = {}; ['stadium', 'keeper', 'ball'].forEach(k => { const im = new Image(); im.src = '../img/pk-' + k + '.webp'; PKIMG[k] = im; });
  function pkScene() {
    const IW = 1672, IH = 941, GL = 262, GR = 1418, GT = 168, GB = 636, SPOT = { x: 833, y: 784, r: 86 }, KC = { x: 833, y: 450, w: 386, h: 382 };
    const S = { k: null, cheer: [0, 0], shake: 0, net: { x: 0, y: 0, a: 0 }, fl: null, post: 0, flash: 0, spark: [] };
    const ready = () => PKIMG.stadium.complete && PKIMG.stadium.naturalWidth && PKIMG.keeper.complete && PKIMG.ball.complete;
    function txt(c, s, x, y, size, col, sc) { c.font = `700 ${size}px 'Readex Pro','IBM Plex Sans Arabic',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.lineJoin = 'round'; c.lineWidth = size * .16; c.strokeStyle = sc || 'rgba(0,0,0,.6)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.direction = 'ltr'; }
    function ball(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(PKIMG.ball, -r * 1.023, -r * 1.023, r * 2.046, r * 2.046); c.restore(); }
    function shadow(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }
    function keeper(c, x, y, rot, t, idle) { const br = idle ? 1 + Math.sin(t * 3.2) * .012 : 1; shadow(c, x, GB + 6, 150 - Math.abs(rot) * 30, 16, .28); c.save(); c.translate(x, y); c.rotate(rot); c.scale(1 / br * 1, br); c.drawImage(PKIMG.keeper, -KC.w / 2, -KC.h / 2, KC.w, KC.h); c.restore(); }
    function plate(c, cw, s, ox, oy) {
      const st = PKIMG.stadium, w = IW * s, h = IH * s;
      if (oy > 0) { const g = c.createLinearGradient(0, 0, 0, oy + 2); g.addColorStop(0, '#2f7fdc'); g.addColorStop(1, '#4b98e6'); c.fillStyle = g; c.fillRect(0, 0, cw, oy + 2); }
      c.drawImage(st, ox, oy, w, h);
      if (ox > 0) { c.save(); c.translate(ox, 0); c.scale(-1, 1); c.drawImage(st, 0, 0, Math.min(IW, ox / s + 4), IH, 0, oy, Math.min(IW, ox / s + 4) * s, h); c.restore();
        c.save(); c.translate(ox + w, 0); c.scale(-1, 1); const sw = Math.min(IW, ox / s + 4); c.drawImage(st, IW - sw, 0, sw, IH, -sw * s, oy, sw * s, h); c.restore(); }
    }
    const self = {
      reset() { S.k = null; S.fl = null; },
      kick(res, team, cb) {
        const cols = [-1, 0, 1], col = cols[Math.floor(Math.random() * 3)], high = Math.random() < .5;
        let tx = 840 + col * 380, ty = high ? 290 : 540, kd = col, kh = high;
        if (res === 'goal') { kd = col ? -col : (Math.random() < .5 ? -1 : 1); kh = Math.random() < .5; if (col === 0) { tx = 840 + (Math.random() < .5 ? -1 : 1) * 90; ty = 250; kd = Math.random() < .5 ? -1 : 1; kh = false; } }
        if (res === 'save' && col === 0) { kd = 0; kh = high; }
        if (res === 'post') { const sd = Math.random() < .5 ? -1 : 1; tx = sd < 0 ? GL : GR; ty = 260 + Math.random() * 280; kd = -sd; kh = Math.random() < .5; }
        if (res === 'over') { tx = 840 + (Math.random() - .5) * 700; ty = GT - 50; kd = cols[Math.floor(Math.random() * 3)]; kh = true; }
        S.k = { t0: null, res, tx, ty, kd, kh, team, cb, done: false, snd: false };
      },
      draw(c, cw, ch, t, dt, T) {
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2f7fdc'; c.fillRect(0, 0, cw, ch); if (!ready()) return;
        const s = Math.min(.55 * cw / (GR - GL), ch / 860), ox = cw / 2 - 840 * s, oy = ch - 905 * s;
        S.shake = Math.max(0, S.shake - dt * 1.6); const shx = S.shake ? (Math.random() - .5) * 18 * S.shake : 0, shy = S.shake ? (Math.random() - .5) * 12 * S.shake : 0;
        c.save(); c.translate(shx, shy); plate(c, cw, s, ox, oy); c.restore();
        c.setTransform(s, 0, 0, s, ox + shx, oy + shy);
        S.cheer = S.cheer.map(x => Math.max(0, x - dt * .35));
        /* ومضات كاميرات الجمهور عند الهتاف */
        const ch2 = Math.max(S.cheer[0], S.cheer[1]); if (ch2 > .1 && Math.random() < ch2 * .9) S.spark.push({ x: Math.random() < .5 ? Math.random() * 240 : Math.random() < .5 ? 1440 + Math.random() * 232 : 300 + Math.random() * 1070, y: 230 + Math.random() * 300, a: 1 });
        S.spark = S.spark.filter(p => (p.a -= dt * 4) > 0); S.spark.forEach(p => { c.fillStyle = `rgba(255,255,240,${p.a})`; c.beginPath(); c.arc(p.x, p.y, 5 * p.a + 2, 0, 7); c.fill(); });
        /* انتفاخ الشباك */
        const n = S.net; n.a = Math.max(0, n.a - dt * 1.1); if (n.a > 0) { const R = 95, k = 1 + .14 * n.a * (1 + Math.sin(t * 30) * .3); c.save(); c.beginPath(); c.arc(n.x, n.y, R, 0, 7); c.clip(); c.drawImage(PKIMG.stadium, n.x - R, n.y - R, R * 2, R * 2, n.x - R * k, n.y - R * k + 8 * n.a, R * 2 * k, R * 2 * k); c.restore(); }
        const kk = S.k; let ta = 0; if (kk) { if (kk.t0 == null) kk.t0 = t; ta = t - kk.t0; }
        /* الحارس */
        let kx = KC.x + Math.sin(t * 2) * 7, ky = KC.y, kr = 0, idle = true;
        if (kk) { idle = false; const p = easeOut(clamp((ta - .4) / .45, 0, 1)), fall = clamp((ta - 1.15) / .45, 0, 1);
          if (kk.kd) { kx = KC.x + kk.kd * p * (kk.kh ? 320 : 330); kr = kk.kd * p * (kk.kh ? 1.0 : 1.38); ky = kk.kh ? KC.y - p * 85 + fall * fall * 130 : KC.y + p * 30; }
          else { ky = kk.kh ? KC.y - Math.sin(p * Math.PI) * 95 : KC.y + p * 40; } }
        /* الكرة */
        let bx = SPOT.x, by = SPOT.y, br = SPOT.r, rot = 0, behind = false, shY = SPOT.y + SPOT.r * .85;
        if (kk) {
          if (ta > .38 && !kk.snd) { kk.snd = true; SFX.kick(); }
          const T1 = .38, T2 = .95;
          if (ta >= T1) { const f = clamp((ta - T1) / (T2 - T1), 0, 1), e = easeOut(f); bx = lerp(SPOT.x, kk.tx, e); by = lerp(SPOT.y, kk.ty, e) - Math.sin(f * Math.PI) * (kk.kh ? 110 : 45); br = lerp(SPOT.r, 30, e); rot = ta * 14; shY = lerp(SPOT.y + SPOT.r * .85, GB + 6, e); }
          if (ta > T2) { const g = ta - T2;
            if (kk.res === 'goal') { behind = true; const dir = Math.sign(kk.tx - 840) || 1; bx = kk.tx + dir * Math.min(g, .25) * 70; const fl = Math.max(0, g - .2); by = Math.min(GB - 30, kk.ty + Math.min(g, .25) * 50 + fl * fl * 1400); br = 27; rot = ta * 5; shY = GB - 4;
              if (!kk.done) { kk.done = true; S.net = { x: kk.tx, y: kk.ty, a: 1 }; S.cheer[kk.team] = 2.6; S.shake = 1; S.flash = 1; S.fl = { s: 'هدف!!', col: '#fde047', t0: t }; SFX.cheer(true); setTimeout(SFX.horn, 250); } }
            else if (kk.res === 'save') { const dir = kk.kd || (Math.random() < .5 ? -1 : 1); bx = kk.tx + dir * g * 600; by = kk.ty - g * 380 + g * g * 1100; br = 30 + g * 22; rot = ta * 18; shY = GB + 6 + g * 120;
              if (!kk.done) { kk.done = true; S.cheer[1 - kk.team] = 2; S.fl = { s: 'تصدّى الحارس!', col: '#fca5a5', t0: t }; AU.tone(160, .15, { vol: .4 }); SFX.groan(); setTimeout(() => SFX.cheer(false), 200); } }
            else if (kk.res === 'post') { const dir = kk.tx < 840 ? 1 : -1; bx = kk.tx + dir * g * 380; by = kk.ty + g * 300 + g * g * 600; br = 30 + g * 45; rot = -ta * 18; shY = GB + 6 + g * 200;
              if (!kk.done) { kk.done = true; S.post = 1; S.shake = .4; S.fl = { s: 'القائم!', col: '#fdba74', t0: t }; SFX.post(); setTimeout(SFX.groan, 300); } }
            else { bx = kk.tx + (kk.tx - 840) * g * .3; by = kk.ty - g * 700; br = Math.max(8, 30 - g * 16); rot = ta * 14; shY = GB + 30;
              if (!kk.done) { kk.done = true; S.fl = { s: 'فوق العارضة!', col: '#fdba74', t0: t }; SFX.groan(); } }
            if (g > 1.6 && kk.cb) { const cb = kk.cb; kk.cb = null; cb(); } }
        }
        if (S.post > 0) { S.post = Math.max(0, S.post - dt * 2); const px = kk && kk.tx < 840 ? GL : GR; c.fillStyle = `rgba(255,255,255,${S.post * .6})`; c.fillRect(px - 16 + Math.sin(t * 90) * S.post * 5, GT - 10, 32, GB - GT + 10); }
        shadow(c, bx, shY, br * 1.05, br * .28, .35);
        if (behind) ball(c, bx, by, br, rot);
        keeper(c, kx, ky, kr, t, idle);
        if (!behind) ball(c, bx, by, br, rot);
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (S.flash > 0) { S.flash = Math.max(0, S.flash - dt * 2.5); c.fillStyle = `rgba(255,255,255,${S.flash * .45})`; c.fillRect(0, 0, cw, ch); }
        if (S.fl) { const a = t - S.fl.t0, sc = a < .35 ? easeOut(a / .35) * 1.15 : a < .5 ? 1.15 - (a - .35) : 1; if (a < 2.2) { c.save(); c.globalAlpha = a > 1.8 ? (2.2 - a) / .4 : 1; c.translate(cw / 2, oy + 330 * s); c.scale(sc * s, sc * s); txt(c, S.fl.s, 0, 0, S.fl.s.length > 6 ? 110 : 170, S.fl.col, 'rgba(20,20,40,.85)'); c.restore(); } }
      }
    };
    return self;
  }

  /* =====================================================================
     ٢) خلية الحروف
     ===================================================================== */
  const HX_CSS = `
.hx{position:absolute;inset:0;display:grid;grid-template-columns:22% 1fr 22%;gap:1%;padding:3.3em 1% 1%;background:linear-gradient(#f8fafc,#e2e8f0)}
.hx-side{display:flex;flex-direction:column;min-height:0;background:#fff;border-radius:18px;box-shadow:0 4px 18px rgba(15,23,42,.12);overflow:hidden;border:3px solid transparent;transition:.3s}
.hx-side.on{border-color:var(--tc);box-shadow:0 0 0 4px color-mix(in srgb,var(--tc) 35%,transparent),0 8px 24px rgba(15,23,42,.18)}
.hx-hd{display:flex;align-items:center;gap:.5em;padding:.5em .7em;font-family:'Readex Pro',sans-serif;font-size:1.2em;color:#0f172a}.hx-hd i{width:1.3em;height:1.3em;border-radius:50%;background:var(--tc);flex:none}.hx-hd b{margin-inline-start:auto;background:var(--tc);color:#fff;border-radius:10px;padding:0 .45em;font-size:1.1em}
.hx-goal{font-size:.75em;color:#64748b;padding:0 .9em .3em}
.hx-pl{list-style:none;margin:0;padding:.2em .5em .6em;overflow:auto;flex:1;min-height:0}.hx-pl li{background:#f1f5f9;border-radius:10px;padding:.42em .7em;margin:.28em 0;font-size:.92em;transition:.25s}.hx-pl li.now{background:var(--tc);color:#fff;transform:scale(1.03);box-shadow:0 3px 10px rgba(0,0,0,.2)}
.hx-mid{display:flex;flex-direction:column;align-items:center;min-height:0;gap:.4em}
.hx-info{display:flex;gap:.6em;align-items:center;font-family:'Readex Pro',sans-serif;color:#0f172a}.hx-turn{background:var(--tc);color:#fff;border-radius:99px;padding:.3em 1.2em;font-size:1.1em;box-shadow:0 4px 12px rgba(0,0,0,.2);transition:.3s}
.hx-rounds{background:#0f172a;color:#fff;border-radius:12px;padding:.25em .8em;direction:ltr}
.hx-board{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}.hx-board svg{max-width:100%;max-height:100%;filter:drop-shadow(0 10px 18px rgba(15,23,42,.25))}
.hx-c{cursor:pointer}.hx-c polygon{transition:fill .35s}.hx-c:hover polygon.f{fill:#fef9c3}.hx-c text{font-family:'Readex Pro','IBM Plex Sans Arabic',sans-serif;font-weight:700;pointer-events:none}
.hx-c.own{cursor:default}.hx-c.flip{animation:hflip .6s ease}@keyframes hflip{0%{transform:scaleX(1)}50%{transform:scaleX(0)}100%{transform:scaleX(1)}}
.hx-c.sel polygon.f{fill:#fde047;animation:hpulse 1s infinite}@keyframes hpulse{50%{fill:#facc15}}
.hx-c.win polygon.f{animation:hwin .5s infinite alternate}@keyframes hwin{to{filter:brightness(1.35)}}
.hx-start{background:#2563eb;color:#fff;border-radius:16px;padding:.5em 3em;font-size:1.15em;box-shadow:0 5px 0 #1e3a8a}
.hx-help{color:#475569;font-size:.85em;text-align:center}
.hx-modal{position:absolute;inset:0;z-index:30;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:2vmin;backdrop-filter:blur(3px)}
.hx-card{width:min(1050px,100%);background:#fff;border-radius:26px;padding:1em 1.3em;box-shadow:0 24px 60px rgba(0,0,0,.4);text-align:center;border-top:10px solid var(--tc)}
.hx-lt{display:inline-grid;place-items:center;width:3.2em;height:3.2em;font-size:1.6em;font-family:'Readex Pro',sans-serif;color:#fff;background:var(--tc);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);margin-bottom:.2em}
.hx-who{font-family:'Readex Pro',sans-serif;color:var(--tc);font-size:1.1em}.hx-qt{font-size:1.4em;line-height:1.5;color:#0f172a;margin:.35em 0}
.hx-ops{display:grid;grid-template-columns:repeat(2,1fr);gap:.5em;margin-top:.4em}.hx-ops button{display:flex;gap:.5em;align-items:center;text-align:right;background:#f8fafc;border:3px solid #cbd5e1!important;border-radius:16px;padding:.5em .7em;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:600;color:#0f172a;font-size:1.05em;line-height:1.4}
.hx-ops button b{flex:none;width:1.8em;height:1.8em;border-radius:50%;display:grid;place-items:center;background:var(--tc);color:#fff;font-family:'Readex Pro',sans-serif}
.hx-ops button.ok{background:#dcfce7;border-color:#16a34a!important}.hx-ops button.no{background:#fee2e2;border-color:#dc2626!important}.hx-ops button.dim{opacity:.4}
.hx-tm{height:8px;border-radius:5px;background:#e2e8f0;margin:.5em auto 0;width:80%;overflow:hidden}.hx-tm i{display:block;height:100%;width:100%;background:var(--tc);transform-origin:right}
.hx-msg{margin-top:.5em;font-size:1.05em;color:#334155;line-height:1.6}.hx-msg b{color:#15803d}.hx-msg b.x{color:#b91c1c}
.hx-btns{display:flex;gap:.6em;justify-content:center;margin-top:.6em;flex-wrap:wrap}.hx-btns button{border-radius:14px;padding:.45em 1.4em;color:#fff;font-size:1.05em}
`;
  const NORM = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ء': 'ا', 'ؤ': 'و', 'ئ': 'ي', 'ى': 'ي', 'ة': 'ه' };
  function letterOf(ans) { let s = String(ans).trim().replace(/[ً-ْـ]/g, '').replace(/^[«"'(\[\s]+/, ''); if (/^ال/.test(s) && s.length > 3) s = s.slice(2); const c = s[0]; if (!c || !/[ء-ي]/.test(c)) return null; return NORM[c] || c; }
  function hexGame() {
    teamSetup({ icon: '🔤', title: 'خلية الحروف', sub: 'صِل ضفتي اللوحة بخلايا فريقك: كل خلية سؤال يبدأ جوابه بحرفها', bg: 'radial-gradient(circle at 50% 20%,#1e40af,#0b1220 75%)', names: ['الفريق الأزرق', 'الفريق الأخضر'], colors: ['#2563eb', '#16a34a'], go: '🔤 ابدأ اللعبة',
      defaults: { time: 30, mode: 'mcq', steal: 'yes' },
      options: [{ k: 'mode', label: 'طريقة الإجابة', v: [['mcq', 'اختيار من متعدد'], ['oral', 'شفهيًا — المعلم يحكم']] }, { k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }, { k: 'steal', label: 'عند الخطأ', v: [['yes', 'فرصة للفريق الآخر'], ['no', 'ينتقل الدور فقط']] }]
    }, cfg => hxMatch(cfg, [0, 0]));
  }
  function hxMatch(cfg, rounds) {
    mount(); if (!$('#hx-css')) document.head.insertAdjacentHTML('beforeend', '<style id="hx-css">' + HX_CSS + '</style>');
    const T = cfg.teams, valid = POOL.filter(q => letterOf(q.o[q.a])), Q = Queue(q => !!letterOf(q.o[q.a])), Qany = Queue();
    const N = valid.length >= 25 ? 5 : valid.length >= 16 ? 4 : 3;
    /* اختيار أسئلة متنوعة الحروف */
    const order = freshOrder(POOL, q => !!letterOf(q.o[q.a])), groups = {}; order.forEach(q => { const l = letterOf(q.o[q.a]); (groups[l] = groups[l] || []).push(q); });
    const picks = []; let ls = shuffle(Object.keys(groups)); while (picks.length < N * N && ls.length) { ls = ls.filter(l => groups[l].length); ls.forEach(l => { if (picks.length < N * N && groups[l].length) picks.push(groups[l].shift()); }); }
    while (picks.length < N * N) picks.push(POOL[Math.floor(Math.random() * POOL.length)]);
    const cells = shuffle(picks).map((q, i) => ({ i, r: Math.floor(i / N), c: i % N, q: mixQ(q), l: letterOf(q.o[q.a]) || '؟', own: -1 }));
    markSeen(picks);
    /* هندسة الخلايا: سداسيات مدببة، الصفوف الفردية مزاحة، العمود ٠ على اليمين */
    const s = 60, w = Math.sqrt(3) * s, pad = 46, BW = N * w + w / 2 + pad * 2, BH = 2 * s + (N - 1) * 1.5 * s + pad * 2;
    cells.forEach(cl => { cl.x = BW - pad - w / 2 - cl.c * w - (cl.r % 2 ? w / 2 : 0); cl.y = pad + s + cl.r * 1.5 * s; });
    cells.forEach(a => a.nb = cells.filter(b => b !== a && Math.hypot(a.x - b.x, a.y - b.y) < w * 1.1).map(b => b.i));
    const st = { turn: (rounds[0] + rounds[1]) % 2, pi: [0, 0], busy: false, over: false };
    ROOT.innerHTML = `<div class="hx">${[1, 'mid', 0].map(k => k === 'mid' ? `<div class="hx-mid"><div class="hx-info"><span class="hx-rounds" title="الجولات">${rounds[1]} : ${rounds[0]}</span><span class="hx-turn"></span></div><div class="hx-board"></div><div class="hx-help">اضغط خلية ليظهر سؤالها · ${esc(T[0].name)} يصل الأعلى بالأسفل · ${esc(T[1].name)} يصل اليمين باليسار</div></div>`
      : `<div class="hx-side" data-t="${k}" style="--tc:${T[k].col}"><div class="hx-hd"><i></i><span>${esc(T[k].name)}</span><b>0</b></div><div class="hx-goal">${k === 0 ? '⬆⬇ يصل الأعلى بالأسفل' : '⬅➡ يصل اليمين باليسار'}</div><ul class="hx-pl">${T[k].players.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    toolbar();
    const hexPts = (x, y, r) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 180 * (60 * k - 90); return (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1); }).join(' ');
    const c0 = T[0].col, c1 = T[1].col, edge = pad + s * .6;
    $('.hx-board', ROOT).innerHTML = `<svg viewBox="0 0 ${BW.toFixed(0)} ${BH.toFixed(0)}"><rect width="${BW}" height="${BH}" rx="18" fill="${c1}"/>
      <polygon points="0,0 ${BW},0 ${BW - edge},${edge} ${edge},${edge}" fill="${c0}"/><polygon points="0,${BH} ${BW},${BH} ${BW - edge},${BH - edge} ${edge},${BH - edge}" fill="${c0}"/>
      ${cells.map(cl => `<g class="hx-c" data-i="${cl.i}" style="transform-origin:${cl.x.toFixed(1)}px ${cl.y.toFixed(1)}px"><polygon class="f" points="${hexPts(cl.x, cl.y, s - 2)}" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><text x="${cl.x.toFixed(1)}" y="${(cl.y + 4).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="${s * .78}" fill="#0f172a">${esc(cl.l)}</text></g>`).join('')}</svg>`;
    $$('.hx-c', ROOT).forEach(g => g.onclick = () => pick(+g.dataset.i));
    const cur = k => T[k].players.length ? T[k].players[st.pi[k] % T[k].players.length] : T[k].name;
    function ui() {
      [0, 1].forEach(k => { const el = $(`.hx-side[data-t="${k}"]`, ROOT); el.classList.toggle('on', st.turn === k && !st.over); $('.hx-hd b', el).textContent = cells.filter(c => c.own === k).length; $$('.hx-pl li', el).forEach((li, j) => li.classList.toggle('now', st.turn === k && T[k].players.length && j === st.pi[k] % T[k].players.length)); const n = $('.hx-pl li.now', el); if (n) n.scrollIntoView({ block: 'nearest' }); });
      const tb = $('.hx-turn', ROOT); tb.style.setProperty('--tc', T[st.turn].col); tb.textContent = st.over ? '🏆' : 'الدور: ' + T[st.turn].name + ' — ' + cur(st.turn);
    }
    function paint(cl, k) { const g = $(`.hx-c[data-i="${cl.i}"]`, ROOT); g.classList.remove('sel'); g.classList.remove('flip'); void g.getBoundingClientRect(); g.classList.add('flip'); setTimeout(() => { $('polygon', g).setAttribute('fill', k < 0 ? '#fff' : T[k].col); $('polygon', g).setAttribute('stroke', k < 0 ? '#cbd5e1' : '#fff'); $('text', g).setAttribute('fill', k < 0 ? '#0f172a' : '#fff'); $('text', g).textContent = cl.l; }, 300); g.classList.toggle('own', k >= 0); }
    function path(k) { const start = cells.filter(c => c.own === k && (k === 0 ? c.r === 0 : c.c === 0)), goal = c => k === 0 ? c.r === N - 1 : c.c === N - 1, prev = {}, seen = new Set(start.map(c => c.i)), qq = start.slice();
      while (qq.length) { const a = qq.shift(); if (goal(a)) { const p = [a.i]; let x = a.i; while (prev[x] != null) { x = prev[x]; p.push(x); } return p; } a.nb.forEach(j => { if (!seen.has(j) && cells[j].own === k) { seen.add(j); prev[j] = a.i; qq.push(cells[j]); } }); } return null; }
    function pick(i) {
      const cl = cells[i]; if (st.busy || st.over || cl.own >= 0) return; st.busy = true; SFX.click(); $(`.hx-c[data-i="${i}"]`, ROOT).classList.add('sel');
      later(() => askCell(cl, st.turn, false), 350);
    }
    function askCell(cl, k, steal) {
      const q = cl.q, m = document.createElement('div'); m.className = 'hx-modal'; let tmr = 0, done = false;
      m.innerHTML = `<div class="hx-card pop" style="--tc:${T[k].col}"><div class="hx-lt">${esc(cl.l)}</div><div class="hx-who">${steal ? '⚡ فرصة ' + esc(T[k].name) + '!' : esc(T[k].name) + ' — ' + esc(cur(k))} · الجواب يبدأ بحرف «${esc(cl.l)}»</div><div class="hx-qt">${esc(q.q)}</div>
        ${cfg.opts.mode === 'mcq' ? `<div class="hx-ops">${q.o.map((o, j) => `<button data-j="${j}"><b>${LET[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>` : `<div class="hx-btns"><button id="hxr" style="background:#475569">👁 إظهار الإجابة</button></div><div class="hx-msg" id="hxa" style="display:none">الإجابة: <b>${esc(q.o[q.a])}</b></div><div class="hx-btns" id="hxj" style="display:none"><button data-v="1" style="background:#16a34a">✔ أجاب صحيحًا</button><button data-v="0" style="background:#dc2626">✘ أخطأ</button></div>`}
        ${cfg.opts.time ? '<div class="hx-tm"><i></i></div>' : ''}<div class="hx-msg" id="hxm"></div></div>`;
      ROOT.appendChild(m); SFX.whoosh();
      const finish = (ok, j) => {
        if (done) return; done = true; clearInterval(tmr);
        if (cfg.opts.mode === 'mcq') $$('.hx-ops button', m).forEach((b, x) => { b.onclick = null; b.classList.add(x === q.a ? 'ok' : x === j ? 'no' : 'dim'); });
        else { $('#hxa', m).style.display = 'block'; const jj = $('#hxj', m); if (jj) jj.remove(); const rb = $('#hxr', m); if (rb) rb.remove(); }
        ok ? SFX.ok() : SFX.no();
        const msg = $('#hxm', m), canSteal = !ok && !steal && cfg.opts.steal === 'yes';
        msg.innerHTML = (ok ? '<b>✔ صحيح! الخلية لـ' + esc(T[k].name) + '</b>' : '<b class="x">✘ ' + (j === -1 ? 'انتهى الوقت' : 'إجابة خاطئة') + (cfg.opts.mode === 'mcq' ? ' — الصحيح: ' + esc(q.o[q.a]) : '') + '</b>') + (q.ex && (ok || !canSteal) ? '<br>' + esc(q.ex) : '');
        const btn = document.createElement('div'); btn.className = 'hx-btns'; btn.innerHTML = `<button style="background:${canSteal ? T[1 - k].col : '#0f172a'}">${canSteal ? '⚡ فرصة ' + esc(T[1 - k].name) : 'متابعة ←'}</button>`; $('.hx-card', m).appendChild(btn);
        $('button', btn).onclick = () => {
          m.remove();
          if (canSteal) { cl.q = cfg.opts.mode === 'mcq' ? mixQ(q.raw) : q; askCell(cl, 1 - k, true); return; }
          if (ok) { cl.own = k; paint(cl, k); SFX.flip(); } else { $(`.hx-c[data-i="${cl.i}"]`, ROOT).classList.remove('sel'); const nq = Q.next(); cl.q = nq; cl.l = letterOf(nq.o[nq.a]) || '؟'; paint(cl, -1); }
          st.pi[st.turn]++; if (steal) st.pi[k]++; st.turn = 1 - st.turn; st.busy = false;
          const p = ok ? path(k) : null; if (p) win(k, p); else ui();
        };
      };
      if (cfg.opts.mode === 'mcq') $$('.hx-ops button', m).forEach(b => b.onclick = () => finish(+b.dataset.j === q.a, +b.dataset.j));
      else { $('#hxr', m).onclick = () => { $('#hxa', m).style.display = 'block'; $('#hxj', m).style.display = 'flex'; $('#hxr', m).remove(); }; $$('#hxj button', m).forEach(b => b.onclick = () => finish(b.dataset.v === '1', b.dataset.v === '1' ? q.a : -2)); }
      if (cfg.opts.time) { const t0 = performance.now(), bar = $('.hx-tm i', m), TT = cfg.opts.time; let lsec = -1; tmr = setInterval(() => { const el = (performance.now() - t0) / 1000, f = 1 - el / TT; bar.style.transform = `scaleX(${Math.max(0, f)})`; const sec = Math.ceil(TT - el); if (sec <= 5 && sec !== lsec && sec > 0) { lsec = sec; SFX.tick(); } if (f <= 0) { if (cfg.opts.mode === 'mcq') finish(false, -1); else { clearInterval(tmr); bar.style.background = '#ef4444'; } } }, 100); TIMERS.push(tmr); }
    }
    function win(k, p) {
      st.over = true; rounds[k]++; ui(); p.forEach((i, n) => setTimeout(() => { $(`.hx-c[data-i="${i}"]`, ROOT).classList.add('win'); SFX.tick(); }, n * 120));
      setTimeout(() => { SFX.win(); confetti(200); const m = document.createElement('div'); m.className = 'hx-modal'; m.innerHTML = `<div class="hx-card pop" style="--tc:${T[k].col}"><div style="font-size:3.2em">🏆</div><h2 style="font-family:'Readex Pro';font-size:2.2em;margin:.1em 0;color:${T[k].col}">فاز ${esc(T[k].name)} بالجولة!</h2><div style="font-size:1.4em;font-family:'Readex Pro';direction:ltr">${esc(T[1].name)} ${rounds[1]} : ${rounds[0]} ${esc(T[0].name)}</div><div class="hx-btns"><button id="hxn" style="background:#2563eb">↺ جولة جديدة بحروف وأسئلة جديدة</button><button id="hxv" style="background:#475569">👁 عرض اللوحة</button><button id="hxs" style="background:#0f172a">🔀 فرق جديدة</button></div></div>`; ROOT.appendChild(m);
        $('#hxn', m).onclick = () => hxMatch(cfg, rounds); $('#hxs', m).onclick = hexGame; $('#hxv', m).onclick = () => { m.remove(); const b = document.createElement('button'); b.className = 'hx-start'; b.textContent = '↺ جولة جديدة'; b.onclick = () => hxMatch(cfg, rounds); $('.hx-help', ROOT).replaceWith(b); }; }, p.length * 120 + 500);
    }
    ui();
  }

  /* =====================================================================
     ٣) من سيربح التحدي
     ===================================================================== */
  const MM_CSS = `
.mm{position:absolute;inset:0;color:#fff;background:#020617;overflow:hidden}
.mm canvas.bg{position:absolute;inset:0;width:100%;height:100%}
.mm-wrap{position:absolute;inset:0;display:grid;grid-template-columns:1fr 23%;gap:1.2%;padding:3.3em 1.2% 1%}
.mm-stage{display:flex;flex-direction:column;min-height:0;min-width:0;position:relative}
.mm-photo{position:absolute;top:0;left:0;width:100%;aspect-ratio:1972/934;max-height:84%;object-fit:cover;object-position:50% 25%;border-radius:18px;z-index:0;pointer-events:none;-webkit-mask-image:linear-gradient(#000 72%,transparent);mask-image:linear-gradient(#000 72%,transparent);transition:transform 1.4s cubic-bezier(.2,.8,.2,1),opacity 1.2s;image-rendering:auto}
.mm-head,.mm-qa{position:relative;z-index:1}.mm-center{z-index:1}
.mm-head{display:flex;align-items:center;gap:.6em;flex-wrap:wrap}
.mm-pill{background:rgba(2,6,23,.7);border:2px solid rgba(250,204,21,.55);border-radius:99px;padding:.3em 1em;font-family:'Readex Pro',sans-serif}
.mm-pill b{color:#fde047}
.mm-walk{margin-inline-start:auto;background:linear-gradient(#475569,#1e293b);color:#fff;border:2px solid #94a3b8!important;border-radius:99px;padding:.3em 1.1em}
.mm-clock{width:3.4em;height:3.4em;position:relative;display:none}.mm-clock.on{display:block}.mm-clock svg{width:100%;height:100%;transform:rotate(-90deg)}.mm-clock span{position:absolute;inset:0;display:grid;place-items:center;font-family:'Readex Pro',sans-serif;font-size:1.25em}
.mm-center{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative}
.mm-emb{height:min(92%,15em);aspect-ratio:1;transition:transform .6s,opacity .6s}.mm-emb.sp{animation:embsp 6s linear infinite}@keyframes embsp{to{transform:rotate(360deg)}}
.mm-qa{flex:none;padding-bottom:.2em}
.mm-row{position:relative;display:flex;gap:2.2%;margin:.42em 0;padding:0 1.5%}
.mm-row::before{content:'';position:absolute;top:50%;left:-2%;right:-2%;height:2px;background:linear-gradient(90deg,transparent,#c9a227 12%,#f7e08a 50%,#c9a227 88%,transparent);z-index:0}
.lz{--hx:polygon(3.2% 0,96.8% 0,100% 50%,96.8% 100%,3.2% 100%,0 50%);--bd:linear-gradient(#7a5c12,#f9e27d 45%,#8f6b16);--fill:linear-gradient(#11225e,#040b2b 55%,#0e1d52);position:relative;flex:1;display:flex;align-items:center;min-height:2.9em;padding:.35em 4.5%;color:#fff;text-align:right;line-height:1.35;background:none;z-index:1}
.lz::before{content:'';position:absolute;inset:0;clip-path:var(--hx);background:var(--bd);z-index:-2}
.lz::after{content:'';position:absolute;inset:3px 5px;clip-path:var(--hx);background:var(--fill);z-index:-1;transition:background .25s}
.mm-q{min-height:4.4em;justify-content:center;text-align:center;font-size:1.32em;padding:.4em 6%}
.mm-q span{transition:opacity .45s,transform .45s}.mm-q.hide span{opacity:0;transform:translateY(10px)}
button.lz{font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:600;font-size:1.12em;cursor:pointer}
button.lz b{color:#f9a825;font-family:'Readex Pro',sans-serif;margin-inline-end:.45em;flex:none}
button.lz span{transition:opacity .3s}
button.lz.hide span,button.lz.hide b{opacity:0}
button.lz:not(:disabled):hover{--fill:linear-gradient(#1c3a8f,#0a1a4d 55%,#1a3480)}
button.lz.sel{--fill:linear-gradient(#ffb02e,#e07b00 55%,#f39c12);color:#111}button.lz.sel b{color:#fff}
button.lz.ok{--fill:linear-gradient(#4ade80,#16a34a 55%,#22c55e);color:#04210f;animation:okfl .32s steps(1) 6}button.lz.ok b{color:#fff}
@keyframes okfl{50%{--fill:linear-gradient(#11225e,#040b2b 55%,#0e1d52);color:#fff}}
button.lz.gone span,button.lz.gone b{opacity:0}button.lz.gone{pointer-events:none}
button.lz:disabled{cursor:default}
.mm-ctl{min-height:3.3em;display:flex;align-items:center;justify-content:center;gap:.7em;flex-wrap:wrap;text-align:center;font-size:.98em;line-height:1.5}
.mm-ctl .ex{color:#cbd5e1;max-width:70%}.mm-ctl .ex b{color:#86efac}.mm-ctl .ex b.x{color:#fca5a5}
.mm-btn{border-radius:99px;padding:.4em 1.4em;font-size:1.05em;color:#111;background:linear-gradient(#fde68a,#f59e0b);border:2px solid #fff7d6!important;box-shadow:0 0 16px rgba(245,158,11,.45)}
.mm-btn.g{background:linear-gradient(#86efac,#16a34a);color:#03140a}.mm-btn.n{background:linear-gradient(#64748b,#334155);color:#fff;box-shadow:none}
.mm-lad{display:flex;flex-direction:column;min-height:0;background:linear-gradient(rgba(10,20,70,.82),rgba(2,6,23,.88));border:2px solid #2741a0;border-radius:18px;padding:.5em .55em;box-shadow:0 0 30px rgba(37,99,235,.25)}
.mm-ll{display:flex;justify-content:space-between;gap:.3em;margin-bottom:.45em}
.mm-ll button{flex:1;aspect-ratio:1.55;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#2b4fc4,#0b1a5c 70%);border:2px solid #c9a227!important;color:#fff;font-size:.95em;position:relative;font-family:'Readex Pro',sans-serif;box-shadow:inset 0 2px 6px rgba(255,255,255,.2)}
.mm-ll button:disabled{opacity:.5}.mm-ll button.used::after{content:'';position:absolute;inset:18% 8%;background:linear-gradient(45deg,transparent 46%,#ef4444 46%,#ef4444 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,#ef4444 46%,#ef4444 54%,transparent 54%)}
.mm-rows{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between}
.mm-r{display:flex;align-items:center;gap:.5em;padding:.06em .6em;border-radius:99px;font-family:'Readex Pro',sans-serif;color:#f6c343;font-size:.98em;transition:background .4s,transform .4s;flex:1;max-height:2em}
.mm-r i{font-style:normal;width:1.6em;color:#e2e8f0;font-size:.85em}.mm-r s{text-decoration:none;width:.8em;color:#fbbf24;font-size:.75em}.mm-r span{margin-inline-start:auto;direction:rtl}
.mm-r.safe{color:#fff}.mm-r.safe span::after{content:' ✦';color:#fde047}
.mm-r.cur{background:linear-gradient(90deg,#f59e0b,#ffcb52,#f59e0b);color:#111;transform:scale(1.04);box-shadow:0 0 14px rgba(245,158,11,.6)}.mm-r.cur i{color:#111}
.mm-r.up{animation:rup .9s ease}@keyframes rup{0%{background:#16a34a;color:#fff}100%{}}
.mm-aud{display:flex;gap:1.4em;align-items:flex-end;height:88%;padding:.6em 1.2em .3em;background:rgba(2,6,23,.75);border:2px solid #c9a227;border-radius:18px}
.mm-aud div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;width:3.4em}
.mm-aud em{font-style:normal;font-family:'Readex Pro',sans-serif;color:#fde047;margin-bottom:.2em}
.mm-aud i{display:block;width:100%;height:0;background:linear-gradient(#7dd3fc,#2563eb);border-radius:6px 6px 0 0;transition:height 2s cubic-bezier(.3,1.2,.4,1);box-shadow:0 0 12px rgba(56,189,248,.6)}
.mm-aud b{margin-top:.25em;font-family:'Readex Pro',sans-serif;color:#f9a825;font-size:1.2em}
.mm-ph{width:min(34em,92%);background:rgba(2,6,23,.82);border:2px solid #c9a227;border-radius:20px;padding:.7em 1em;text-align:center}
.mm-ph .ic{font-size:2.4em;animation:ring .25s infinite alternate}@keyframes ring{to{transform:rotate(14deg)}}.mm-ph .ic.stop{animation:none}
.mm-ph .nm{font-family:'Readex Pro',sans-serif;font-size:1.2em;color:#fde047}.mm-ph .cd{font-family:'Readex Pro',sans-serif;font-size:2em}
.mm-ph .bub{background:#fff;color:#0f172a;border-radius:16px;padding:.5em .9em;margin-top:.4em;min-height:2.4em;line-height:1.55;text-align:right}
.mm-ov{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;padding:2vmin;background:radial-gradient(circle,rgba(2,6,23,.55),rgba(2,6,23,.92))}
.mm-chk{width:min(900px,100%);text-align:center;background:linear-gradient(135deg,#fffbeb,#fde68a 60%,#fbbf24);color:#422006;border-radius:24px;padding:1em 1.4em;border:4px solid #fff7d6;box-shadow:0 0 60px rgba(250,204,21,.45)}
.mm-chk h2{font-family:'Readex Pro',sans-serif;font-size:2.1em;margin:.1em 0}.mm-chk .amt{font-family:'Readex Pro',sans-serif;font-size:3.4em;color:#7c2d12;line-height:1.1}
.mm-chk .line{border-top:2px dashed rgba(66,32,6,.4);margin:.5em 0;padding-top:.4em;font-size:.95em}
.mm-set .names{display:flex;flex-wrap:wrap;gap:.35em;max-height:9.5em;overflow:auto;margin-top:.5em}.mm-set .names button{background:rgba(255,255,255,.1);color:#fff;border-radius:10px;padding:.3em .7em;border:2px solid transparent!important;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:600}
.mm-set .names button.on{background:#f59e0b;color:#111;border-color:#fff!important;transform:scale(1.08)}
.mm-set input.nm{font:inherit;font-family:'Readex Pro',sans-serif;font-size:1.3em;text-align:center;width:min(28em,100%);border-radius:14px;border:3px solid #c9a227;background:rgba(2,6,23,.6);color:#fde047;padding:.3em}
`;
  /* الجائزة الكبرى ١٠٠ ريال موزعة تصاعديًا على ١٥ سؤالًا — المبلغان المضمونان عند السؤال ٥ و١٠ */
  const LADDER = [1, 2, 3, 5, 7, 10, 13, 16, 20, 25, 30, 40, 50, 70, 100];
  function emblem(big) {
    const rays = Array.from({ length: 24 }, (_, k) => { const a = k * 15 * Math.PI / 180, r1 = 92, r2 = k % 2 ? 112 : 120; return `<line x1="${(120 + Math.cos(a) * r1).toFixed(1)}" y1="${(120 + Math.sin(a) * r1).toFixed(1)}" x2="${(120 + Math.cos(a) * r2).toFixed(1)}" y2="${(120 + Math.sin(a) * r2).toFixed(1)}" stroke="url(#eg)" stroke-width="${k % 2 ? 2 : 4}" stroke-linecap="round"/>`; }).join('');
    return `<svg class="mm-emb${big ? ' big' : ''}" viewBox="0 0 240 240"><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#f4c542"/><stop offset="1" stop-color="#9a6b0e"/></linearGradient><radialGradient id="eb" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#2b4fc4"/><stop offset="1" stop-color="#040b2b"/></radialGradient></defs>
      <g class="rot">${rays}</g><circle cx="120" cy="120" r="88" fill="url(#eb)" stroke="url(#eg)" stroke-width="6"/><circle cx="120" cy="120" r="76" fill="none" stroke="url(#eg)" stroke-width="1.5" stroke-dasharray="3 5"/>
      <text x="120" y="88" text-anchor="middle" font-family="Readex Pro,sans-serif" font-weight="700" font-size="20" fill="#e2e8f0">مَن سيربح</text>
      <text x="120" y="132" text-anchor="middle" font-family="Readex Pro,sans-serif" font-weight="700" font-size="40" fill="url(#eg)">التحدي</text>
      <text x="120" y="172" text-anchor="middle" font-family="Readex Pro,sans-serif" font-weight="700" font-size="30" fill="#f9a825">؟</text></svg>`;
  }
  /* موسيقى ومؤثرات الاستوديو */
  const MS = {
    intro() { if (CS.play('intro')) return; AU.noise(2.2, { ft: 'highpass', f: 3000, f2: 9000, vol: .16, a: 1.9 }); AU.tone(55, 2.4, { at: 2, vol: .55, to: 40 }); AU.noise(1.2, { ft: 'lowpass', f: 300, vol: .4, at: 2 });
      [[2, [130.8, 155.6, 196]], [2.45, [146.8, 174.6, 220]], [2.9, [164.8, 196, 246.9, 329.6]]].forEach(([at, ch], i) => AU.chord(ch, i === 2 ? 2.2 : .4, { type: 'sawtooth', lp: 1800, vol: .07, at, hold: i === 2 ? .8 : .1 })); AU.tone(1318, 2, { at: 2.9, vol: .06, type: 'triangle' }); },
    q() { CS.stop('intro', 700); CS.stop('right', 500); CS.stop('trans', 500); if (CS.play('q')) return; AU.noise(.5, { f: 400, f2: 3000, vol: .15, a: .2 }); AU.tone(82, .8, { vol: .35, to: 60 }); },
    tick() { AU.tone(988, .14, { type: 'triangle', vol: .09 }); AU.tone(1976, .1, { vol: .03 }); },
    loop(L) { const lk = L < 5 ? 'loop1' : L < 10 ? 'loop2' : 'loop3'; ['loop1', 'loop2', 'loop3'].forEach(k => CS.stop(k)); clearInterval(AU.loop); const lkk = [lk, 'loop1', 'loop2', 'loop3'].find(k => CS.has(k)); if (lkk && CS.play(lkk, { loop: true })) return; const bpm = 72 + L * 4, beat = 60000 / bpm, notes = [[55, 65.4, 82.4], [49, 58.3, 73.4], [43.7, 55, 65.4], [49, 61.7, 73.4]]; let bar = 0;
      AU.startLoop(k => { const b = k % 4; if (b === 0) { const ch = notes[bar++ % 4]; AU.chord(ch.map(f => f * 4), beat * 4 / 1000, { type: 'sawtooth', lp: 650 + L * 40, vol: .022, a: .3 }); }
        AU.tone(notes[(bar + 3) % 4][0] * (b === 2 ? 1.5 : 1), .25, { vol: .28, to: 40 }); AU.noise(.05, { ft: 'highpass', f: 7000, vol: .05 }); AU.noise(.05, { ft: 'highpass', f: 7000, vol: .03, at: beat / 2000 });
        if (L > 9 && b % 2) AU.tone(880 * (1 + (k % 3) * .25), .08, { type: 'triangle', vol: .03 }); }, beat); },
    lock() { AU.stopLoop(); if (CS.play('lock')) return; AU.tone(49, 2.2, { vol: .55, to: 36 }); AU.noise(1.5, { ft: 'lowpass', f: 250, vol: .45 }); AU.chord([196, 233, 293.7], 2.4, { type: 'sawtooth', lp: 1100, vol: .05, vib: 6, vd: 4, a: .05, hold: 1.2 });
      let k = 0; AU.startLoop(() => { AU.tone(60, .14, { vol: .35, to: 40, at: 0 }); AU.tone(56, .14, { vol: .25, to: 38, at: .18 }); AU.noise(1.2, { f: 220 + k * 40, q: 3, vol: .05 }); k++; }, 620); },
    right(L) { AU.stopLoop(); if (CS.play('right')) return; AU.chord([523, 659, 784], .7, { type: 'triangle', vol: .13, arp: .06 }); AU.chord([1047, 1319], 1.4, { vol: .06, at: .2, type: 'triangle' }); AU.tone(2093, 1.6, { vol: .05, at: .25 }); AU.noise(1, { ft: 'highpass', f: 6000, vol: .08, a: .1 }); if (L >= 4) AU.chord([262, 330, 392, 523], 1.6, { type: 'sawtooth', lp: 2000, vol: .05, at: .35, hold: .5 }); },
    wrong() { AU.stopLoop(); if (CS.play('wrong')) return; [[311, 0], [294, .3], [277, .6], [262, .9]].forEach(([f, at], i) => AU.tone(f, i === 3 ? 1.4 : .32, { type: 'sawtooth', lp: 900, vol: .1, at, vib: i === 3 ? 5 : 0, vd: 8 })); AU.tone(55, 1.8, { vol: .5, at: .9, to: 35 }); },
    fifty() { if (CS.play('fifty')) return; AU.noise(.35, { f: 2500, f2: 300, vol: .2 }); AU.noise(.35, { f: 2500, f2: 300, vol: .2, at: .35 }); AU.tone(600, .3, { to: 150, type: 'square', vol: .05 }); AU.tone(600, .3, { to: 150, type: 'square', vol: .05, at: .35 }); },
    drum() { if (CS.play('aud')) return; AU.noise(2.2, { ft: 'lowpass', f: 600, vol: .3, trem: 22, a: .3, hold: 1.4 }); AU.tone(110, .5, { at: 2.1, vol: .4 }); },
    ring() { if (CS.play('phone')) return; for (let r = 0; r < 2; r++) for (let p = 0; p < 2; p++) { AU.tone(440, .38, { at: r * 1.4 + p * .5, vol: .07, hold: .3 }); AU.tone(480, .38, { at: r * 1.4 + p * .5, vol: .07, hold: .3 }); } },
    walk() { AU.stopLoop(); if (!CS.play('walk') && !CS.play('trans')) SFX.whoosh(); },
    million() { AU.stopLoop(); if (CS.play('million')) return; SFX.win(); setTimeout(() => SFX.cheer(true), 300); [0, .5, 1].forEach(at => AU.chord([392, 494, 587, 784], .6, { type: 'sawtooth', lp: 2400, vol: .06, at: 1.2 + at })); }
  };
  function millionaire() {
    mount(); if (!$('#mm-css')) document.head.insertAdjacentHTML('beforeend', '<style id="mm-css">' + MM_CSS + '</style>');
    let R = roster(), keys = Object.keys(R.classes); let cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''), name = '', opts = { timer: 1, confirm: 1 }, spin = 0;
    const mmPool = POOL.filter(q => q.o.length === 4).length;
    function draw() {
      const old = $('.pt-scr', ROOT); if (old) old.remove(); const list = keys.length ? clean(R.classes[cls]) : [];
      const d = document.createElement('div'); d.className = 'pt-scr mm-set'; d.style.background = 'radial-gradient(circle at 50% 30%,#1e3a8a,#040b2b 70%)';
      d.innerHTML = `<div class="pt-set"><div style="height:min(28vh,13em);display:flex;justify-content:center"><img src="../img/mm-challenge-logo.webp" alt="من سيربح التحدي؟" style="height:100%;width:auto;filter:drop-shadow(0 0 22px rgba(250,204,21,.45))" onerror="this.style.display='none'"></div>
        <p class="sub" style="margin-top:.3em">${esc(G.lesson.title)} — ${G.groups ? AD(Math.min(15, mmPool)) + ' سؤالًا متنوعًا من ' + AD(G.groups.length) + ' درسًا' : AD(Math.min(15, mmPool)) + ' سؤالًا من بنك الفصل'} متدرجة من السهل إلى الصعب وتتجدد في كل لعبة · الجائزة الكبرى ١٠٠ ريال</p>
        <div class="pt-card"><h3>🎤 المتسابق</h3>${keys.length ? `<div class="chips">${keys.map(k => `<button class="chip" data-c="${esc(k)}" aria-pressed="${k === cls}">الفصل ${esc(k)}</button>`).join('')} <button class="chip" id="spin" style="background:#f59e0b;color:#111">🎲 اختيار عشوائي</button></div><div class="names">${list.map((n, i) => `<button data-i="${i}" class="${n === name ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : ''}
          <div style="text-align:center;margin-top:.6em"><input class="nm" placeholder="اسم المتسابق" value="${esc(name)}"></div></div>
        <div class="pt-card"><div class="row"><span>المؤقت</span><span class="chips" data-o="timer"><button class="chip" data-v="1" aria-pressed="${opts.timer === 1}">٣٠ ث ثم ٤٥ ث</button><button class="chip" data-v="0" aria-pressed="${opts.timer === 0}">بلا وقت</button></span></div>
          <div class="row"><span>تأكيد الإجابة</span><span class="chips" data-o="confirm"><button class="chip" data-v="1" aria-pressed="${opts.confirm === 1}">«هل هي إجابتك النهائية؟»</button><button class="chip" data-v="0" aria-pressed="${opts.confirm === 0}">مباشرة</button></span></div></div>
        <div class="pt-card"><div class="row"><span>🎵 الأصوات</span><span style="min-width:0;color:#e2e8f0">${CS.count() ? `${AD(CS.count())} من ${AD(SLOTS.length)} أصوات من ملفاتك، والباقي أصوات المنصة` : 'أصوات المنصة المركّبة'}</span><button class="mini" id="snds">🎵 ضع ملفاتك الصوتية</button></div></div>
        <button class="gobtn" id="go" style="background:linear-gradient(#fde68a,#f59e0b);color:#111;box-shadow:0 6px 0 #92400e">💰 لنبدأ اللعب</button> <button class="gobtn" id="mmlog" style="background:linear-gradient(#3b82f6,#1d4ed8);box-shadow:0 6px 0 #1e3a8a">📋 سجل النتائج${mmRes().length ? ' (' + AD(mmRes().length) + ')' : ''}</button></div>`;
      ROOT.appendChild(d);
      rosterUI($('.pt-card', d), keys.length, () => { R = roster(); keys = Object.keys(R.classes); cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''); draw(); });
      const inp = $('input.nm', d); inp.oninput = () => { name = inp.value.trim(); $$('.names button', d).forEach(b => b.classList.toggle('on', b.textContent === name)); };
      $$('.chip[data-c]', d).forEach(b => b.onclick = () => { cls = b.dataset.c; SFX.click(); draw(); });
      $$('.names button', d).forEach(b => b.onclick = () => { name = list[+b.dataset.i]; inp.value = name; SFX.click(); $$('.names button', d).forEach(x => x.classList.toggle('on', x === b)); });
      const sp = $('#spin', d); if (sp) sp.onclick = () => { if (!list.length || spin) return; AU.init(); const bs = $$('.names button', d), target = Math.floor(Math.random() * bs.length), steps = bs.length * 2 + target; let k = 0; spin = 1;
        (function step() { bs.forEach(x => x.classList.remove('on')); const b = bs[k % bs.length]; b.classList.add('on'); b.scrollIntoView({ block: 'nearest' }); SFX.tick(); if (k >= steps) { name = list[target]; inp.value = name; spin = 0; SFX.ok(); return; } k++; setTimeout(step, 40 + Math.pow(k / steps, 3) * 380); })(); };
      $$('[data-o]', d).forEach(g => $$('button', g).forEach(b => b.onclick = () => { opts[g.dataset.o] = +b.dataset.v; SFX.click(); $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      $('#go', d).onclick = () => { AU.init(); opts.cls = keys.length && list.indexOf(name) >= 0 ? cls : ''; mmGame(name || 'المتسابق', opts, list); };
      $('#mmlog', d).onclick = () => mmLog(draw);
      $('#snds', d).onclick = () => soundPanel(draw);
    }
    toolbar(); draw();
  }
  /* ---------- سجل نتائج المتسابقين (محفوظ على هذا الجهاز) ---------- */
  const MMK = 'mm-results';
  function mmRes() { try { const a = JSON.parse(localStorage.getItem(MMK) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function mmPut(a) { try { localStorage.setItem(MMK, JSON.stringify(a.slice(0, 1000))); } catch (e) { } }
  function mmSave(r) { const a = mmRes(); a.unshift(Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now() }, r)); mmPut(a); }
  function mmLog(onClose) {
    const m = document.createElement('div'); m.className = 'mm-ov'; m.style.zIndex = 46; let sort = 'new', fc = '', armAll = 0, armId = '';
    const KIND = { million: ['🏆', 'فاز بالتحدي', '#16a34a'], walk: ['🚪', 'انسحب', '#d97706'], wrong: ['✘', 'إجابة خاطئة', '#dc2626'] };
    const dt = t => { try { return new Date(t).toLocaleString('ar-SA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
    const draw = () => {
      const all = mmRes(), cs = [...new Set(all.map(r => r.cls).filter(Boolean))];
      let a = all.filter(r => !fc || r.cls === fc); if (sort === 'top') a = a.slice().sort((x, y) => y.amt - x.amt || y.ok - x.ok || y.at - x.at);
      const best = a.reduce((v, r) => Math.max(v, r.amt || 0), 0), sum = a.reduce((v, r) => v + (r.amt || 0), 0);
      m.innerHTML = `<div class="pt-card pop" style="width:min(1100px,100%);background:#0b1a4d;border-color:#c9a227;color:#fff;max-height:94vh;display:flex;flex-direction:column">
        <h3 style="display:flex;justify-content:space-between;align-items:center;gap:.5em;flex-wrap:wrap;margin:0 0 .4em">📋 سجل نتائج المتسابقين <span><button class="mini" id="lgx" style="background:#f59e0b;color:#111">✔ إغلاق</button></span></h3>
        <div style="display:flex;gap:.5em;flex-wrap:wrap;align-items:center;font-size:.9em;margin-bottom:.5em">
          <span class="chips"><button class="chip" data-s="new" aria-pressed="${sort === 'new'}">🕒 الأحدث</button><button class="chip" data-s="top" aria-pressed="${sort === 'top'}">🏆 الأعلى مبلغًا</button></span>
          ${cs.length ? `<span class="chips"><button class="chip" data-f="" aria-pressed="${!fc}">كل الفصول</button>${cs.map(c => `<button class="chip" data-f="${esc(c)}" aria-pressed="${fc === c}">الفصل ${esc(c)}</button>`).join('')}</span>` : ''}
          <span style="margin-inline-start:auto;color:#fde68a">${AD(a.length)} متسابق · أعلى مبلغ ${MON(best)} ريال · المجموع ${MON(sum)} ريال</span></div>
        <div style="overflow:auto;flex:1;min-height:0;border-radius:12px">
        ${a.length ? `<table style="width:100%;border-collapse:collapse;font-size:.92em;text-align:center"><thead><tr style="background:#1e3a8a;color:#fde68a;position:sticky;top:0">
          <th style="padding:.5em">#</th><th>المتسابق</th><th>الفصل</th><th>المسابقة</th><th>أين وصل</th><th>الإجابات الصحيحة</th><th>المبلغ</th><th>النتيجة</th><th>التاريخ</th><th>حذف</th></tr></thead><tbody>
          ${a.map((r, i) => { const k = KIND[r.kind] || KIND.wrong; return `<tr style="border-bottom:1px solid #1e3a8a;background:${i % 2 ? '#0f2160' : 'transparent'}">
            <td style="padding:.45em">${AD(i + 1)}</td><td style="font-weight:800">${esc(r.name)}</td><td>${r.cls ? esc(r.cls) : '—'}</td>
            <td style="font-size:.85em;color:#cbd5e1">${r.all ? '🏆 شاملة: ' : ''}${esc(r.src || '')}</td>
            <td>${r.kind === 'million' ? 'أنهى الأسئلة كلها' : 'السؤال ' + AD(r.reached) + ' من ' + AD(r.N)}</td><td>${AD(r.ok)} / ${AD(r.N)}</td>
            <td style="font-family:'Readex Pro';color:#fde68a;font-size:1.15em">${MON(r.amt)} <small>ريال</small></td>
            <td><span style="background:${k[2]};border-radius:99px;padding:.1em .7em;font-size:.85em;white-space:nowrap">${k[0]} ${k[1]}</span></td>
            <td style="font-size:.8em;color:#cbd5e1;white-space:nowrap">${dt(r.at)}</td>
            <td><button class="mini" data-del="${esc(r.id)}" style="${armId === r.id ? 'background:#dc2626;color:#fff' : ''}">${armId === r.id ? 'تأكيد؟' : '🗑️'}</button></td></tr>`; }).join('')}</tbody></table>`
          : '<p style="text-align:center;color:#cbd5e1;padding:2em 0">لا توجد نتائج مسجلة بعد — تُسجَّل نتيجة كل متسابق تلقائيًا عند انتهاء لعبته.</p>'}</div>
        ${all.length ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:.5em;margin-top:.6em;flex-wrap:wrap"><small style="color:#94a3b8">تُحفظ النتائج على هذا الجهاز فقط.</small><button class="mini" id="lgall" style="background:${armAll ? '#dc2626' : '#7f1d1d'};color:#fff">${armAll ? '⚠️ اضغط مرة أخرى لحذف ' + (fc ? 'نتائج الفصل ' + esc(fc) : 'كل النتائج') : '🗑️ حذف ' + (fc ? 'نتائج هذا الفصل' : 'كل النتائج')}</button></div>` : ''}
      </div>`;
      $('#lgx', m).onclick = () => { m.remove(); if (onClose) onClose(); };
      $$('[data-s]', m).forEach(b => b.onclick = () => { sort = b.dataset.s; armAll = 0; armId = ''; draw(); });
      $$('[data-f]', m).forEach(b => b.onclick = () => { fc = b.dataset.f; armAll = 0; armId = ''; draw(); });
      $$('[data-del]', m).forEach(b => b.onclick = () => { const id = b.dataset.del; if (armId !== id) { armId = id; armAll = 0; draw(); return; } mmPut(mmRes().filter(r => r.id !== id)); armId = ''; SFX.click(); draw(); });
      const la = $('#lgall', m); if (la) la.onclick = () => { if (!armAll) { armAll = 1; armId = ''; draw(); return; } mmPut(fc ? mmRes().filter(r => r.cls !== fc) : []); armAll = 0; fc = ''; SFX.click(); draw(); };
    };
    draw(); ROOT.appendChild(m);
  }
  function soundPanel(onClose) {
    const m = document.createElement('div'); m.className = 'mm-ov'; m.style.zIndex = 45;
    const draw = () => { m.innerHTML = `<div class="pt-card pop" style="width:min(820px,100%);background:#0b1a4d;border-color:#c9a227;color:#fff;max-height:92vh;overflow:auto">
      <h3 style="display:flex;justify-content:space-between;align-items:center;gap:.5em;flex-wrap:wrap">🎵 أصوات «من سيربح التحدي» <span><button class="mini" data-pick="zipin" style="background:#f59e0b;color:#111">📦 استيراد حزمة أصوات (zip)</button><input type="file" accept=".zip,application/zip,application/x-zip-compressed,application/octet-stream" id="zipin" class="vh"> <button class="mini" id="sx">✔ تم</button></span></h3><div id="zipmsg" style="color:#fde68a;font-size:.9em;min-height:1.2em"></div>
      <p style="margin:0 0 .5em;color:#cbd5e1;font-size:.85em;line-height:1.6">اختر ملفًا صوتيًا (mp3 أو m4a أو wav) لكل لحظة من اللعبة. تُحفظ الملفات على هذا الجهاز فقط، وأي لحظة بلا ملف تعمل بصوت المنصة. ملفات الموسيقى تتكرر تلقائيًا حتى تُختار الإجابة.</p>
      ${SLOTS.map(([k, lab]) => `<div class="row" style="justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding:.25em 0"><span style="min-width:11em">${lab}</span><span style="color:${CS.has(k) ? '#86efac' : '#94a3b8'};font-size:.85em;flex:1">${CS.has(k) ? '✔ ملفك' : 'صوت المنصة'}</span>
        <button class="mini" data-pick="f-${k}">📂 اختيار ملف</button><input type="file" accept="audio/*,.mp3,.m4a,.wav" data-k="${k}" id="f-${k}" class="vh"><button class="mini" data-p="${k}">▶</button>${CS.has(k) ? `<button class="mini" data-d="${k}">✖</button>` : ''}</div>`).join('')}</div>`;
      $$('[data-pick]', m).forEach(b => b.onclick = () => { const i = m.querySelector('#' + b.dataset.pick); if (i) { i.value = ''; i.click(); } });
      $('#zipin', m).onchange = async e => { const f = e.target.files && e.target.files[0]; if (!f) return; const msg = $('#zipmsg', m); msg.textContent = '⏳ جارٍ استيراد الأصوات…'; try { const n = await importZip(f); draw(); $('#zipmsg', m).textContent = n ? `✔ تم وضع ${AD(n)} أصوات في أماكنها` : 'لم أجد في الملف أصواتًا مسماة بأرقام أو أسماء معروفة'; } catch (er) { msg.textContent = 'تعذّر فتح الملف المضغوط على هذا المتصفح — اختر الملفات واحدًا واحدًا'; } };
      $$('input[type=file][data-k]', m).forEach(inp => inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; await CS.put(inp.dataset.k, f); draw(); });
      $$('[data-p]', m).forEach(b => b.onclick = () => { AU.init(); CS.stopAll(); const k = b.dataset.p; if (CS.play(k)) return; ({ intro: MS.intro, q: MS.q, loop1: () => { MS.loop(0); later(() => AU.stopLoop(), 4000); }, loop2: () => { MS.loop(7); later(() => AU.stopLoop(), 4000); }, loop3: () => { MS.loop(12); later(() => AU.stopLoop(), 4000); }, lock: () => { MS.lock(); later(() => AU.stopLoop(), 3000); }, right: () => MS.right(5), wrong: MS.wrong, fifty: MS.fifty, aud: MS.drum, phone: MS.ring, walk: () => SFX.whoosh(), million: () => { SFX.win(); }, trans: () => SFX.whoosh(), hover: () => SFX.tick(), click: () => SFX.click() })[k](); });
      $$('[data-d]', m).forEach(b => b.onclick = async () => { await CS.del(b.dataset.d); draw(); });
      $('#sx', m).onclick = () => { CS.stopAll(); AU.stopLoop(); m.remove(); onClose && onClose(); }; };
    ROOT.appendChild(m); draw();
  }
  function mmGame(name, opts, classmates) {
    mount(); if (!$('#mm-css')) document.head.insertAdjacentHTML('beforeend', '<style id="mm-css">' + MM_CSS + '</style>');
    const Q = GradedQueue(q => q.o.length === 4, 15), N = Math.max(1, Q.n), LAD = LADDER.slice(15 - N), SAFE = new Set([4, 9].map(i => i - (15 - N)).filter(i => i >= 0 && i < N - 1));
    const st = { L: 0, q: null, used: {}, gone: new Set(), phase: 'intro', sel: -1, tmr: 0, mood: 0, moodT: 0 };
    ROOT.innerHTML = `<div class="mm"><canvas class="bg"></canvas><div class="mm-wrap"><div class="mm-stage"><img class="mm-photo" src="../img/mm-challenge-studio.webp" alt="" decoding="async">
        <div class="mm-head"><span class="mm-pill">🎤 <b>${esc(name)}</b></span><span class="mm-pill" id="mmq"></span><div class="mm-clock"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="rgba(2,6,23,.75)" stroke="#1e3a8a" stroke-width="4"/><circle id="mmcr" cx="20" cy="20" r="17" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="106.8" stroke-dashoffset="0" stroke-linecap="round"/></svg><span></span></div><button class="mm-walk" id="mmw">🚪 انسحب بالمبلغ</button></div>
        <div class="mm-center"></div>
        <div class="mm-qa"><div class="mm-row"><div class="lz mm-q hide"><span></span></div></div>
          <div class="mm-row">${[0, 1].map(i => `<button class="lz mm-a hide" data-i="${i}"><b>${LET[i]}:</b><span></span></button>`).join('')}</div>
          <div class="mm-row">${[2, 3].map(i => `<button class="lz mm-a hide" data-i="${i}"><b>${LET[i]}:</b><span></span></button>`).join('')}</div>
          <div class="mm-ctl"></div></div></div>
      <aside class="mm-lad"><div class="mm-ll"><button data-l="f" title="حذف إجابتين">50:50</button><button data-l="a" title="رأي الجمهور">👥</button><button data-l="p" title="اتصال بصديق">📞</button><button data-l="s" title="تغيير السؤال">🔄</button></div>
        <div class="mm-rows">${LAD.map((v, i) => ({ v, i })).reverse().map(({ v, i }) => `<div class="mm-r${SAFE.has(i) || i === N - 1 ? ' safe' : ''}" data-i="${i}"><i>${AD(i + 1)}</i><s></s><span>${MON(v)}</span></div>`).join('')}</div></aside></div></div>`;
    toolbar();
    const C = $('.mm-center', ROOT), CTL = $('.mm-ctl', ROOT), QE = $('.mm-q', ROOT), AE = $$('.mm-a', ROOT);
    /* خلفية الاستوديو المتحركة */
    const cv = $('canvas.bg', ROOT), cx = cv.getContext('2d'), SP = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: .02 + Math.random() * .05, r: .5 + Math.random() * 1.8 })); let lt = performance.now(), tt = 0;
    (function bg(now) { const dt = Math.min(.05, (now - lt) / 1000); lt = now; tt += dt; const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (r.width > 4) { if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); } const W = cv.width, H = cv.height, c = cx, m = st.mood; st.moodT = Math.max(0, st.moodT - dt);
        const base = m === 1 ? ['#3b1a7a', '#150a3d'] : ['#1d3a9e', '#0a1546']; let g = c.createRadialGradient(W * .4, H * .62, 10, W * .4, H * .62, Math.max(W, H) * .8); g.addColorStop(0, base[0]); g.addColorStop(.5, base[1]); g.addColorStop(1, '#01030f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.save(); c.globalCompositeOperation = 'lighter'; const nb = 9, conv = m === 1 ? 1 : 0;
        for (let k = 0; k < nb; k++) { const sx = W * (k + .5) / nb, ang = Math.sin(tt * (.25 + k * .03) + k) * .5 * (1 - conv * .7) + (W * .4 - sx) / W * (.6 + conv * .8), len = H * 1.25; c.save(); c.translate(sx, -10); c.rotate(-ang); const bg2 = c.createLinearGradient(0, 0, 0, len); const col = m === 2 && st.moodT > 0 ? '120,255,170' : m === 3 && st.moodT > 0 ? '255,140,80' : conv ? '190,140,255' : '140,180,255'; bg2.addColorStop(0, `rgba(${col},${.16 + conv * .08 + (k % 2) * .04})`); bg2.addColorStop(1, `rgba(${col},0)`); c.fillStyle = bg2; c.beginPath(); c.moveTo(-6 * d, 0); c.lineTo(6 * d, 0); c.lineTo(len * .14, len); c.lineTo(-len * .14, len); c.fill(); c.restore(); }
        const fx = W * .4, fy = H * .9; for (let k = 0; k < 7; k++) { const rx = W * (.08 + k * .07), pulse = 1 + Math.sin(tt * (m === 1 ? 6 : 1.5) - k * .6) * .03; c.strokeStyle = `rgba(${m === 1 ? '200,150,255' : '90,160,255'},${.35 - k * .04})`; c.lineWidth = (3 - k * .3) * d; c.setLineDash(k % 2 ? [14 * d, 10 * d] : []); c.lineDashOffset = -tt * 40 * (k % 2 ? 1 : -1) * d; c.beginPath(); c.ellipse(fx, fy, rx * pulse, rx * .22 * pulse, 0, 0, 7); c.stroke(); } c.setLineDash([]);
        SP.forEach(p => { p.y -= p.v * dt; if (p.y < 0) { p.y = 1; p.x = Math.random(); } c.fillStyle = `rgba(255,240,200,${.35 + Math.sin(tt * 3 + p.x * 20) * .25})`; c.beginPath(); c.arc(p.x * W, p.y * H, p.r * d, 0, 7); c.fill(); });
        if (st.moodT > 0 && (m === 2 || m === 3)) { c.fillStyle = m === 2 ? `rgba(34,197,94,${st.moodT * .12})` : `rgba(239,68,68,${st.moodT * .12})`; c.fillRect(0, 0, W, H); }
        c.restore(); }
      RAF = requestAnimationFrame(bg); })(lt);
    function ladder(up) { $$('.mm-r', ROOT).forEach(r => { const i = +r.dataset.i; r.classList.toggle('cur', i === st.L && st.phase !== 'end'); $('s', r).textContent = i < st.L ? '◆' : ''; if (up && i === st.L - 1) { r.classList.remove('up'); void r.offsetWidth; r.classList.add('up'); } }); }
    const won = () => st.L > 0 ? LAD[st.L - 1] : 0, safeWon = () => { let v = 0; SAFE.forEach(i => { if (i < st.L) v = Math.max(v, LAD[i]); }); return v; };
    function head() { const f = st.L / Math.max(1, N - 1), lv = f < .34 ? ['سهل', '#22c55e'] : f < .67 ? ['متوسط', '#f59e0b'] : f < .9 ? ['صعب', '#ef4444'] : ['صعب جدًا', '#a855f7']; $('#mmq').innerHTML = `السؤال <b>${AD(st.L + 1)}</b> من ${AD(N)} · مقابل <b>${MON(LAD[st.L])}</b> ريال <span style="background:${lv[1]};color:#fff;border-radius:99px;padding:.05em .6em;margin-inline-start:.3em;font-size:.85em">${lv[0]}</span>`; }
    function lifelines(on) { $$('.mm-ll button', ROOT).forEach(b => { b.classList.toggle('used', !!st.used[b.dataset.l]); b.disabled = !on || !!st.used[b.dataset.l]; }); $('#mmw').disabled = !on; }
    function clock(stop) { clearInterval(st.tmr); const ce = $('.mm-clock', ROOT); const TT = opts.timer ? (st.L < 5 ? 30 : st.L < 10 ? 45 : 0) : 0; if (stop || !TT) { ce.classList.remove('on'); return; } ce.classList.add('on'); const t0 = performance.now(), cr = $('#mmcr', ROOT), sp = $('span', ce); let ls = -1;
      st.tmr = setInterval(() => { const el = (performance.now() - t0) / 1000, left = Math.max(0, TT - el), sec = Math.ceil(left); sp.textContent = AD(sec); cr.style.strokeDashoffset = (106.8 * (1 - left / TT)).toFixed(1); cr.style.stroke = left < 6 ? '#ef4444' : left < 12 ? '#f59e0b' : '#fde047'; if (sec <= 5 && sec !== ls && sec > 0) { ls = sec; AU.tone(1200, .08, { type: 'square', vol: .05 }); } if (left <= 0) { clearInterval(st.tmr); timeUp(); } }, 100); TIMERS.push(st.tmr); }
    async function intro() { st.phase = 'intro'; lifelines(false); ladder(); head(); const e = $('.mm-photo', ROOT); e.style.transition = 'none'; e.style.transform = 'scale(1.18)'; e.style.opacity = '0'; MS.intro(); await wait(60); e.style.transition = ''; e.style.transform = 'scale(1)'; e.style.opacity = '1'; CTL.innerHTML = `<span class="fadeup" style="font-family:'Readex Pro';font-size:1.3em;color:#fde047">أهلًا بك يا ${esc(name)}… لنبدأ!</span>`; await wait(1800); if (!CS.has('intro')) { await wait(1200); return show(); } const b = document.createElement('button'); b.className = 'mm-btn fadeup'; b.textContent = '▶ السؤال الأول'; b.onclick = () => show(); CTL.appendChild(b); }
    async function show(replace) {
      st.phase = 'show'; st.gone = new Set(); st.sel = -1; st.mood = 0; if (!replace) st.q = Q.next(); const q = st.q; head(); ladder(); lifelines(false); clock(true);
      C.innerHTML = ''; CTL.innerHTML = ''; QE.classList.add('hide'); AE.forEach(b => { b.className = 'lz mm-a hide'; b.disabled = true; });
      await wait(350); MS.q(); $('span', QE).textContent = q.q; QE.classList.remove('hide'); await wait(1100);
      for (let i = 0; i < 4; i++) { $('span', AE[i]).textContent = q.o[i]; AE[i].classList.remove('hide'); MS.tick(); await wait(420); }
      st.phase = 'q'; AE.forEach(b => b.disabled = false); lifelines(true); MS.loop(st.L); clock();
    }
    AE.forEach(b => b.onpointerenter = e => { if (e.pointerType === 'mouse' && (st.phase === 'q' || st.phase === 'sel') && !st.gone.has(+b.dataset.i)) CS.play('hover'); });
    AE.forEach(b => b.onclick = () => { const i = +b.dataset.i; if (st.phase !== 'q' && st.phase !== 'sel') return; if (st.gone.has(i)) return; if (!CS.play('click')) SFX.click(); AE.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); st.sel = i;
      if (!opts.confirm) return lock(); st.phase = 'sel'; CTL.innerHTML = `<span style="font-family:'Readex Pro'">هل هذه إجابتك النهائية؟</span><button class="mm-btn" id="mmy">✔ إجابة نهائية</button><button class="mm-btn n" id="mmn">↩ تراجع</button>`;
      $('#mmy').onclick = lock; $('#mmn').onclick = () => { AE.forEach(x => x.classList.remove('sel')); st.sel = -1; st.phase = 'q'; CTL.innerHTML = ''; }; });
    async function lock() {
      st.phase = 'lock'; clock(true); lifelines(false); AE.forEach(b => b.disabled = true); CTL.innerHTML = '<span style="color:#fde68a;font-family:\'Readex Pro\'">⏳ لحظات…</span>'; st.mood = 1; MS.lock();
      await wait(Math.min(4200, 1600 + st.L * 180)); reveal(st.sel === st.q.a);
    }
    function reveal(ok) {
      const q = st.q; Q.result(q, ok); AE[q.a].classList.remove('sel'); AE[q.a].classList.add('ok'); st.mood = ok ? 2 : 3; st.moodT = 1.5;
      if (ok) { MS.right(st.L); st.L++; ladder(true); if (st.L >= N) { st.phase = 'end'; return setTimeout(() => finish('million'), 2200); } if (SAFE.has(st.L - 1)) confetti(90, 2000);
        st.phase = 'reveal'; CTL.innerHTML = `<span class="ex"><b>✔ إجابة صحيحة! رصيدك ${MON(won())} ريال</b>${q.ex ? ' — ' + esc(q.ex) : ''}${G.groups && q.raw && q.raw.lt ? '<br><small style="color:#93c5fd">📘 من درس: ' + esc(q.raw.lt) + '</small>' : ''}${SAFE.has(st.L - 1) ? '<br>✦ وصلت إلى مبلغ مضمون!' : ''}</span><button class="mm-btn g" id="mmx">السؤال التالي ←</button>`; $('#mmx').onclick = () => show(); }
      else { MS.wrong(); st.phase = 'end'; CTL.innerHTML = `<span class="ex"><b class="x">✘ الإجابة الصحيحة: ${esc(q.o[q.a])}</b>${q.ex ? ' — ' + esc(q.ex) : ''}${G.groups && q.raw && q.raw.lt ? '<br><small style="color:#93c5fd">📘 من درس: ' + esc(q.raw.lt) + '</small>' : ''}</span><button class="mm-btn" id="mmx">النتيجة</button>`; $('#mmx').onclick = () => finish('wrong'); }
    }
    function timeUp() { if (st.phase !== 'q' && st.phase !== 'sel') return; Q.result(st.q, false); st.phase = 'end'; AU.stopLoop(); AE.forEach(b => b.disabled = true); lifelines(false); MS.wrong(); AE[st.q.a].classList.add('ok'); CTL.innerHTML = `<span class="ex"><b class="x">⏰ انتهى الوقت! الإجابة الصحيحة: ${esc(st.q.o[st.q.a])}</b></span><button class="mm-btn" id="mmx">النتيجة</button>`; $('#mmx').onclick = () => finish('walk'); }
    $('#mmw').onclick = () => { if (st.phase !== 'q' && st.phase !== 'sel') return; const prev = st.phase; st.phase = 'ask'; CTL.innerHTML = `<span style="font-family:'Readex Pro'">تنسحب بمبلغ ${MON(won())} ريال؟</span><button class="mm-btn" id="mmy">نعم، أنسحب</button><button class="mm-btn n" id="mmn">أكمل اللعب</button>`;
      $('#mmn').onclick = () => { st.phase = prev; CTL.innerHTML = ''; }; $('#mmy').onclick = () => { st.phase = 'end'; clock(true); AU.stopLoop(); AE.forEach(b => b.disabled = true); lifelines(false); AE[st.q.a].classList.add('ok'); MS.walk(); CTL.innerHTML = `<span class="ex">الإجابة الصحيحة كانت: <b>${esc(st.q.o[st.q.a])}</b></span><button class="mm-btn" id="mmx">النتيجة</button>`; $('#mmx').onclick = () => finish('walk'); }; };
    /* وسائل المساعدة */
    $$('.mm-ll button', ROOT).forEach(b => b.onclick = () => { if (st.phase !== 'q' || st.used[b.dataset.l]) return; st.used[b.dataset.l] = 1; lifelines(true); ({ f: fifty, a: audience, p: phone, s: swap })[b.dataset.l](); });
    function fifty() { MS.fifty(); const wrong = shuffle([0, 1, 2, 3].filter(i => i !== st.q.a && i !== st.sel)).slice(0, 2); wrong.forEach((i, n) => setTimeout(() => { st.gone.add(i); AE[i].classList.add('gone'); AE[i].classList.remove('sel'); }, n * 350)); }
    function audience() { MS.drum(); const q = st.q, live = [0, 1, 2, 3].filter(i => !st.gone.has(i)), pc = st.L < 5 ? .72 : st.L < 10 ? .55 : .42; let fav = q.a; if (st.L >= 10 && Math.random() < .2) fav = live.filter(i => i !== q.a)[0] ?? q.a;
      const v = {}; let rest = 100; const top = Math.round(clamp(pc * 100 + (Math.random() - .5) * 18, 30, 92)); v[fav] = top; rest -= top; const others = shuffle(live.filter(i => i !== fav)); others.forEach((i, n) => { const x = n === others.length - 1 ? rest : Math.round(Math.random() * rest * .7); v[i] = x; rest -= x; });
      C.innerHTML = `<div class="mm-aud pop">${[0, 1, 2, 3].map(i => `<div><em>${v[i] || 0}%</em><i data-h="${v[i] || 0}"></i><b>${LET[i]}</b></div>`).join('')}</div>`; setTimeout(() => $$('.mm-aud i', C).forEach(x => x.style.height = (x.dataset.h * .82) + '%'), 80); }
    function phone() { const q = st.q, mates = (classmates || []).filter(n => n !== name), friend = mates.length ? mates[Math.floor(Math.random() * mates.length)] : 'صديقك'; MS.ring(); clock(true);
      C.innerHTML = `<div class="mm-ph pop"><div class="ic">📞</div><div class="nm">اتصال بـ ${esc(friend)}</div><div class="cd">${AD(30)}</div><div class="bub">…يرنّ الهاتف</div></div>`;
      const pc = st.L < 5 ? .9 : st.L < 10 ? .72 : .52, live = [0, 1, 2, 3].filter(i => !st.gone.has(i)), sure = Math.random() < pc, pickA = sure ? q.a : shuffle(live.filter(i => i !== q.a))[0] ?? q.a, conf = sure ? 70 + Math.floor(Math.random() * 25) : 40 + Math.floor(Math.random() * 25);
      const say = conf > 80 ? `متأكد تقريبًا! الإجابة هي (${LET[pickA]}) «${q.o[pickA]}».` : conf > 60 ? `أظن أنها (${LET[pickA]}) «${q.o[pickA]}»… متأكد بنسبة ${AD(conf)}٪ تقريبًا.` : `صعب… لكن أميل إلى (${LET[pickA]}) «${q.o[pickA]}»، لست متأكدًا تمامًا.`;
      let left = 30; later(() => { $('.mm-ph .ic', C) && $('.mm-ph .ic', C).classList.add('stop'); const bub = $('.mm-ph .bub', C); if (!bub) return; bub.textContent = ''; let k = 0; const ty = setInterval(() => { if (!bub.isConnected) return clearInterval(ty); bub.textContent = 'مرحبًا! ' + say.slice(0, ++k); if (k >= say.length) clearInterval(ty); }, 38); TIMERS.push(ty); }, 2600);
      const cd = setInterval(() => { const e = $('.mm-ph .cd', C); if (!e || st.phase === 'lock' || st.phase === 'end') return clearInterval(cd); left--; e.textContent = AD(Math.max(0, left)); if (left <= 0) { clearInterval(cd); e.textContent = 'انتهت المكالمة'; } }, 1000); TIMERS.push(cd); }
    function swap() { SFX.whoosh(); AU.stopLoop(); st.q = Q.swap(); show(true); }
    function finish(kind) {
      if (st.fin) return; st.fin = 1; clock(true); clearInterval(AU.loop); ['loop1', 'loop2', 'loop3', 'lock'].forEach(k => CS.stop(k)); Q.done(); const amt = kind === 'million' ? LAD[N - 1] : kind === 'walk' ? won() : safeWon(); st.phase = 'end'; ladder();
      if (kind === 'million') { MS.million(); confetti(300, 5000); } else { if (!CS.cur.wrong && !CS.cur.walk) CS.play('trans'); if (amt > 0) { if (!CS.has('trans')) SFX.win(); confetti(140); } }
      const reached = kind === 'million' ? N : Math.min(N, st.L + 1); mmSave({ name, cls: opts.cls || '', src: G.lesson.title, all: !!G.groups, ok: kind === 'million' ? N : st.L, reached, N, amt, kind });
      const o = document.createElement('div'); o.className = 'mm-ov'; o.innerHTML = `<div class="mm-chk pop"><div style="font-size:2.6em">${kind === 'million' ? '🏆💰' : amt ? '🎉' : '💪'}</div><h2>${kind === 'million' ? 'مبروك! ' + esc(name) + ' فاز بالتحدي!' : amt ? 'أحسنت يا ' + esc(name) + '!' : 'حظًّا أوفر يا ' + esc(name)}</h2>
        <div>${kind === 'wrong' ? 'إجابة خاطئة — تحصل على المبلغ المضمون' : kind === 'walk' ? 'انسحبت بالمبلغ الذي ربحته' : 'أجبت عن كل الأسئلة!'}</div><div class="amt" id="mma">٠</div><div>ريال</div>
        <div class="line">أجبت صحيحًا عن ${AD(kind === 'million' ? N : st.L)} من ${AD(N)} أسئلة · ${esc(G.lesson.title)}</div>
        <button class="gobtn" id="mm1">↺ لعبة جديدة بأسئلة جديدة</button> <button class="gobtn" id="mm2" style="background:linear-gradient(#3b82f6,#1d4ed8);box-shadow:0 6px 0 #1e3a8a">🎤 متسابق آخر</button> <button class="gobtn" id="mm3" style="background:linear-gradient(#10b981,#047857);box-shadow:0 6px 0 #064e3b">📋 سجل النتائج</button></div>`;
      ROOT.appendChild(o); const ae = $('#mma', o), t0 = performance.now(); (function cnt(now) { const f = clamp((now - t0) / 1600, 0, 1); ae.textContent = MON(Math.round(amt * easeOut(f))); if (f < 1 && ae.isConnected) requestAnimationFrame(cnt); })(t0);
      $('#mm1', o).onclick = () => mmGame(name, opts, classmates); $('#mm2', o).onclick = millionaire; $('#mm3', o).onclick = () => mmLog();
    }
    intro();
  }


  /* =====================================================================
     ساحة العلماء: إطار مشترك لألعاب الفرق ذات الملصقات (ثوران البركان، قوة المغناطيس، رحلة إلى الكواكب، جرس العالِم)
     ===================================================================== */
  const TG_CSS = `
.ps{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#000}
.ps-bg{position:absolute;inset:-40px;background-size:cover;background-position:center;filter:blur(20px) brightness(.5)}
.ps-st{position:relative;flex:none;box-shadow:0 0 60px rgba(0,0,0,.6)}.ps-st>img{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none}
.ps-st>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.ps-ov{position:absolute;inset:0;z-index:2}.ps-ov>*{position:absolute;box-sizing:border-box}
.ps-top{position:absolute;inset:0;z-index:5;pointer-events:none}.ps-top>*{pointer-events:auto}
.tq-wrap{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.45);backdrop-filter:blur(2px)}
.tq{max-height:96%;overflow:hidden;width:66%;background:linear-gradient(#0b1f4d,#081433);border:.3em solid var(--tc);border-radius:1.6em;padding:1.2em 1.6em;color:#fff;box-shadow:0 0 0 .25em rgba(255,255,255,.15),0 1.5em 4em rgba(0,0,0,.6),0 0 2.5em color-mix(in srgb,var(--tc) 60%,transparent);text-align:center}
.tq.inl{max-height:none;overflow:hidden;width:100%;height:100%;border-radius:0;border:0;padding:.9em 1.4em;display:flex;flex-direction:column;justify-content:center;background:transparent;box-shadow:none}
.tq-h{display:flex;justify-content:space-between;align-items:center;gap:.6em;font-family:'Readex Pro',sans-serif;font-size:1.25em;margin-bottom:.35em}
.tq-team{background:var(--tc);border-radius:99px;padding:.15em .9em}.tq-pl{color:#fde68a}
.tq-q{font-size:2.3em;line-height:1.45;font-weight:700;margin:.2em 0 .45em}.tq.inl .tq-q{font-size:1.75em}
.tq-tm{height:.45em;border-radius:1em;background:rgba(255,255,255,.15);overflow:hidden;margin:0 auto .6em;width:80%}.tq-tm i{display:block;height:100%;background:#22c55e;transform-origin:right;width:100%}
.tq-o{display:grid;grid-template-columns:1fr 1fr;gap:.6em}
#pty .tq-o button{display:flex;align-items:center;gap:.6em;text-align:right;background:linear-gradient(#f8fafc,#dbe4ee);color:#0f172a;border-radius:99px!important;padding:.45em .7em;font-size:1.7em;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:700;line-height:1.3;box-shadow:0 .25em 0 rgba(0,0,0,.25);min-height:2.4em}
#pty .tq-o button b{flex:none;width:1.75em;height:1.75em;border-radius:50%;display:grid;place-items:center;background:linear-gradient(#2563eb,#1e3a8a);color:#fff;font-family:'Readex Pro',sans-serif;border:.12em solid #fff}
#pty .tq-o button.ok{background:linear-gradient(#86efac,#16a34a);color:#04210f;box-shadow:0 0 1.2em rgba(34,197,94,.9)}#pty .tq-o button.no{background:linear-gradient(#fca5a5,#dc2626);color:#fff}#pty .tq-o button.dim{opacity:.4}
.tq-res{margin-top:.6em;font-size:1.25em;line-height:1.6;min-height:1.6em}.tq-res b{color:#86efac}.tq-res b.x{color:#fca5a5}
#pty .tg-btn{font-family:'Readex Pro',sans-serif!important;border-radius:99px!important;padding:.4em 1.6em;font-size:1.3em;color:#111;background:linear-gradient(#fde68a,#f59e0b);border:.15em solid #fff7d6!important;box-shadow:0 .3em 0 #92400e,0 0 1em rgba(245,158,11,.5);margin:.3em}
#pty .tg-btn.b{background:linear-gradient(#60a5fa,#1d4ed8);color:#fff;box-shadow:0 .3em 0 #1e3a8a}#pty .tg-btn.g{background:linear-gradient(#86efac,#16a34a);box-shadow:0 .3em 0 #14532d}
.tg-ban{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.35)}
.tg-ban>div{background:linear-gradient(#0b1f4d,#081433);border:.3em solid var(--tc);border-radius:1.6em;padding:1em 2.2em;text-align:center;color:#fff;box-shadow:0 0 2.5em color-mix(in srgb,var(--tc) 70%,transparent)}
.tg-ban h3{margin:0;font-family:'Readex Pro',sans-serif;font-size:1.5em;color:var(--tc2,#fde68a)}.tg-ban .nm{font-family:'Readex Pro',sans-serif;font-size:2.6em;margin:.15em 0 .3em;display:flex;align-items:center;gap:.4em;justify-content:center}
.tg-ban .nm i{width:1.6em;height:1.6em;border-radius:50%;background:var(--tc);display:grid;place-items:center;font-style:normal;font-size:.7em;box-shadow:0 0 0 .15em #fff}
.tg-end{position:absolute;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(2,6,23,.6),rgba(2,6,23,.92))}
.tg-end>div{width:70%;background:linear-gradient(#1e3a8a,#0b1a4d);border:.3em solid #fde68a;border-radius:2em;padding:1.2em 1.6em;text-align:center;color:#fff;box-shadow:0 0 4em rgba(250,204,21,.4)}
.tg-end h2{font-family:'Readex Pro',sans-serif;font-size:2.8em;margin:.1em 0}.tg-end .fs{display:flex;gap:1em;justify-content:center;margin:.6em 0}.tg-end .fs>div{flex:1;border-radius:1.2em;padding:.5em;background:color-mix(in srgb,var(--tc) 30%,#0f172a);border:.2em solid var(--tc);font-family:'Readex Pro',sans-serif;font-size:1.4em}.tg-end .fs>div.w{box-shadow:0 0 0 .2em #fde047}
.tg-end .fs b{display:block;font-size:2.2em;line-height:1.1}.tg-end .star{background:rgba(250,204,21,.15);border:.15em dashed #fde047;border-radius:1em;padding:.5em;margin:.5em 0;font-size:1.35em}
.vb{display:flex;align-items:center;gap:.6em;padding:0 1.1em;border-radius:1.2em;background:linear-gradient(color-mix(in srgb,var(--tc) 55%,#020617),color-mix(in srgb,var(--tc) 25%,#020617));border:.25em solid var(--tc);box-shadow:0 0 1.4em color-mix(in srgb,var(--tc) 70%,transparent),inset 0 0 1em rgba(255,255,255,.15);color:#fff;font-family:'Readex Pro',sans-serif}
.vb .nm{flex:1;min-width:0;font-size:2.2em;white-space:nowrap;overflow:hidden}.vb .tsc{font-size:3.3em;min-width:1.8em;text-align:center;background:rgba(2,6,23,.65);border-radius:.3em;padding:0 .2em;color:#fde68a;direction:ltr}.vb .ic{font-size:2.4em}
.vb.on{animation:vbon 1.2s infinite alternate}@keyframes vbon{to{box-shadow:0 0 2.4em var(--tc),0 0 0 .25em #fde047}}
.tsc.bump{animation:scb .7s}@keyframes scb{40%{transform:scale(1.35);color:#fff}}
.pill{display:flex;align-items:center;justify-content:center;text-align:center;font-family:'Readex Pro',sans-serif;font-weight:700;line-height:1.25;overflow:hidden}
.note{background:linear-gradient(#fdf6e3,#efe2c0);color:#3b2a12;border-radius:.4em;box-shadow:0 .3em .8em rgba(0,0,0,.3);transform:rotate(-6deg);padding:.4em .6em;font-size:1.7em;flex-direction:column}
.note small{font-size:.75em;color:#7c5a2a}
.dig{display:flex;gap:4%;justify-content:center;align-items:stretch;direction:ltr}.dig span{flex:1;display:grid;place-items:center;background:#fff;border:.2em solid var(--tc);border-radius:.5em;font-family:'Readex Pro',sans-serif;font-size:3.6em;color:#0f172a;box-shadow:inset 0 -.15em 0 rgba(0,0,0,.12)}
.stat{background:#fff;border:.2em dashed var(--tc);border-radius:1em;flex-direction:column;gap:.15em;color:#0f172a;padding:.4em}
.stat .who{font-size:2.2em;color:var(--tc);white-space:nowrap;max-width:100%;overflow:hidden;display:flex;align-items:center;gap:.35em;justify-content:center}.stat .who i{width:1.5em;height:1.5em;border-radius:50%;background:var(--tc);color:#fff;font-style:normal;display:grid;place-items:center;font-size:.75em}
.stat small{font-size:1.35em;color:#475569}.stat.on{background:#fffbeb;border-style:solid;box-shadow:0 0 1.4em color-mix(in srgb,var(--tc) 70%,transparent)}
.hb{position:absolute;inset:0;overflow:auto;background:radial-gradient(circle at 50% 0%,#312e81,#0b1220 60%);color:#fff;padding:3.4em 2vw 2vw;text-align:center}
.hb h1{font-family:'Readex Pro',sans-serif;font-size:2.6em;margin:.1em 0;background:linear-gradient(90deg,#fde047,#f472b6,#38bdf8);-webkit-background-clip:text;background-clip:text;color:transparent}
.hb .sub{color:#c7d2fe;margin:0 0 .8em}.hb-g{display:grid;grid-template-columns:repeat(4,1fr);gap:1em;max-width:1400px;margin:0 auto}
#pty .hb-c{position:relative;border-radius:1.2em;overflow:hidden;aspect-ratio:4/3.1;background:#0f172a;border:3px solid rgba(255,255,255,.18)!important;box-shadow:0 10px 26px rgba(0,0,0,.45);transition:transform .25s,box-shadow .25s;color:#fff;padding:0}
.hb-c img,.hb-c .em{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hb-c .em{display:grid;place-items:center;font-size:4.5em}
.hb-c span{position:absolute;bottom:0;inset-inline:0;padding:1.6em .6em .5em;background:linear-gradient(transparent,rgba(0,0,0,.88));text-align:right}.hb-c span b{display:block;font-family:'Readex Pro',sans-serif;font-size:1.25em}.hb-c span small{color:#cbd5e1;font-size:.82em}
.hb-c:hover,.hb-c.hl{transform:translateY(-4px) scale(1.03);border-color:#fde047!important;box-shadow:0 0 0 4px #fde047,0 16px 30px rgba(0,0,0,.5)}
.hb-c .new{position:absolute;top:.5em;right:.5em;background:#f43f5e;color:#fff;border-radius:99px;padding:.1em .7em;font-family:'Readex Pro',sans-serif;font-size:.8em;z-index:2}
#pty .hb-r{background:linear-gradient(90deg,#f59e0b,#ec4899);color:#fff;font-size:1.25em;border-radius:99px;padding:.45em 2em;margin:.2em 0 1em;box-shadow:0 6px 18px rgba(236,72,153,.4)}
`;
  let RET = null, HUB_BACK = null;
  function tgCss() { if (!$('#tg-css')) document.head.insertAdjacentHTML('beforeend', '<style id="tg-css">' + TG_CSS + '</style>'); }
  const TC2 = ['#e23b3b', '#2563eb'];
  function tgStage(img, W, H) {
    mount(); tgCss();
    ROOT.innerHTML = `<div class="ps"><div class="ps-bg" style="background-image:url(../img/${img})"></div><div class="ps-st"><img src="../img/${img}" alt=""><div class="ps-ov"></div><canvas></canvas><div class="ps-top"></div></div></div>`;
    toolbar();
    const st = $('.ps-st', ROOT), cv = $('canvas', st), ov = $('.ps-ov', st), top = $('.ps-top', st), S = { k: 1 };
    function fit() { if (!st.isConnected) return removeEventListener('resize', fit); let w = innerWidth, h = w * H / W; if (h > innerHeight) { h = innerHeight; w = h * W / H; } st.style.width = w + 'px'; st.style.height = h + 'px'; st.style.fontSize = (w / 100) + 'px'; const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); S.k = cv.width / W; }
    fit(); addEventListener('resize', fit);
    const box = (x, y, w, h) => `left:${(x / W * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(3)}%;width:${(w / W * 100).toFixed(3)}%;height:${(h / H * 100).toFixed(3)}%`;
    const add = (html, where) => { (where || ov).insertAdjacentHTML('beforeend', html); return (where || ov).lastElementChild; };
    const ctx = cv.getContext('2d');
    return { st, cv, ctx, ov, top, box, add, S, W, H,
      loop(fn) { let lt = performance.now(); const f = now => { if (!cv.isConnected) return; const dt = Math.min(.05, (now - lt) / 1000); lt = now; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(S.k, 0, 0, S.k, 0, 0); fn(ctx, dt, now / 1000); RAF = requestAnimationFrame(f); }; RAF = requestAnimationFrame(f); },
      shake(a) { st.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-8 * a}px,${5 * a}px)` }, { transform: `translate(${7 * a}px,${-6 * a}px)` }, { transform: `translate(${-5 * a}px,${-3 * a}px)` }, { transform: `translate(${4 * a}px,${4 * a}px)` }, { transform: 'translate(0,0)' }], { duration: 550 }); }
    };
  }
  /* سؤال: نافذة فوق المشهد أو داخل لوحة محددة. يعيد {ok,k} بعد ضغط «متابعة» */
  function tgAsk(g, o) {
    return new Promise(res => {
      const q = o.q, inl = !!o.into, host = o.into || g.top, wrap = document.createElement('div'); let done = false, tmr = 0;
      wrap.className = inl ? '' : 'tq-wrap'; if (inl) { wrap.style.cssText = 'position:absolute;inset:0'; host.innerHTML = ''; }
      wrap.innerHTML = `<div class="tq${inl ? ' inl' : ''} pop" style="--tc:${o.col}"><div class="tq-h"><span class="tq-team">${o.steal ? '⚡ فرصة ' : ''}${esc(o.team)}</span><span class="tq-pl">👤 ${esc(o.player)}</span></div><div class="tq-q">${esc(q.q)}</div>${o.time ? '<div class="tq-tm"><i></i></div>' : ''}<div class="tq-o">${q.o.map((x, j) => `<button data-j="${j}"><b>${LET[j]}</b><span>${esc(x)}</span></button>`).join('')}</div><div class="tq-res"></div></div>`;
      host.appendChild(wrap); SFX.whoosh();
      const fin = k => {
        if (done) return; done = true; clearInterval(tmr); if (o.onTime) o.onTime(null); const ok = k === q.a;
        $$('.tq-o button', wrap).forEach((b, j) => { b.onclick = null; b.classList.add(j === q.a ? 'ok' : j === k ? 'no' : 'dim'); }); ok ? SFX.ok() : SFX.no(); if (o.onAnswer) o.onAnswer(ok);
        const r = $('.tq-res', wrap); r.innerHTML = `${ok ? '<b>✔ إجابة صحيحة!</b>' : `<b class="x">✘ ${k === -1 ? 'انتهى الوقت' : 'إجابة خاطئة'}${o.hideAns ? '' : ' — الصحيح: ' + esc(q.o[q.a])}</b>`}${q.ex && (ok || !o.hideAns) ? '<br>' + esc(q.ex) : ''}<br><button class="tg-btn">${o.next || 'متابعة ←'}</button>`;
        $('button', r).onclick = () => { if (!inl) wrap.remove(); res({ ok, k }); };
      };
      $$('.tq-o button', wrap).forEach(b => b.onclick = () => fin(+b.dataset.j));
      if (o.time) { const t0 = performance.now(), bar = $('.tq-tm i', wrap); let ls = -1; tmr = setInterval(() => { const el = (performance.now() - t0) / 1000, f = 1 - el / o.time, sec = Math.ceil(o.time - el); bar.style.transform = `scaleX(${Math.max(0, f)})`; bar.style.background = f < .3 ? '#ef4444' : f < .6 ? '#f59e0b' : '#22c55e'; if (o.onTime) o.onTime(Math.max(0, sec)); if (sec <= 5 && sec > 0 && sec !== ls) { ls = sec; SFX.tick(); } if (f <= 0) fin(-1); }, 100); TIMERS.push(tmr); }
    });
  }
  function tgBanner(g, o) { return new Promise(res => { const b = document.createElement('div'); b.className = 'tg-ban'; b.innerHTML = `<div class="pop" style="--tc:${o.col}"><h3>${esc(o.title)}</h3><div class="nm"><i>${esc((o.player || '؟').trim()[0])}</i>${esc(o.player)}</div><button class="tg-btn">▶ عرض السؤال</button></div>`; (o.into || g.top).appendChild(b); if (o.into) { b.style.position = 'absolute'; } $('button', b).onclick = () => { b.remove(); res(); }; }); }
  function tgEnd(g, o) {
    SFX.win(); SFX.cheer(true); confetti(220);
    const s = o.sc, w = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1, cnt = o.cnt || {}, mx = Math.max(0, ...Object.values(cnt)), stars = mx ? Object.keys(cnt).filter(k => cnt[k] === mx) : [];
    const e = document.createElement('div'); e.className = 'tg-end'; e.innerHTML = `<div class="pop"><div style="font-size:4em">🏆</div><h2>${w < 0 ? 'تعادل!' : 'فاز ' + esc(o.T[w].name) + '!'}</h2>
      <div class="fs">${[0, 1].map(i => `<div class="${i === w ? 'w' : ''}" style="--tc:${o.T[i].col}">${i === w ? '👑 ' : ''}${esc(o.T[i].name)}<b>${o.fmt ? o.fmt(s[i]) : s[i]}</b></div>`).join('')}</div>
      ${stars.length ? `<div class="star">🔬 عالِم الحصة: <b>${stars.map(esc).join('، ')}</b> — ${AD(mx)} إجابات صحيحة</div>` : ''}
      <button class="tg-btn g" data-k="a">↺ لعبة جديدة بأسئلة جديدة</button><button class="tg-btn b" data-k="b">🔀 فرق جديدة</button><button class="tg-btn" data-k="c">🧪 ساحة العلماء</button></div>`;
    g.top.appendChild(e); $('[data-k=a]', e).onclick = o.again; $('[data-k=b]', e).onclick = o.setup; $('[data-k=c]', e).onclick = hub;
  }
  const tgPlayer = (T, st, i) => T[i].players.length ? T[i].players[st.pi[i] % T[i].players.length] : T[i].name;
  function tgSetup(o, start) { teamSetup(Object.assign({ colors: TC2, defaults: { k: 5, time: 30 }, options: [{ k: 'k', label: 'أسئلة كل فريق', v: [[3, '٣'], [5, '٥'], [8, '٨'], [10, '١٠']] }, { k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }] }, o), cfg => { cfg.teams.forEach(t => t.players = shuffle(t.players)); start(cfg); }); }
  /* إطار الأدوار المتناوبة: فريق ثم فريق، وطالب بعد طالب */
  async function tgTurns(g, cfg, h) {
    const T = cfg.teams, Q = Queue(h.filter), st = { turn: 0, pi: [0, 0], sc: [0, 0], cnt: {}, n: 0, res: [] };
    h.ui(st);
    while (!h.done(st)) {
      const i = st.turn, p = tgPlayer(T, st, i); h.ui(st);
      await tgBanner(g, { col: T[i].col, title: 'الدور على ' + T[i].name, player: p, into: h.into && h.into() });
      const r = await tgAsk(g, { q: Q.next(), col: T[i].col, team: T[i].name, player: p, time: cfg.opts.time, into: h.into && h.into(), onTime: h.onTime, onAnswer: h.onAnswer ? ok => h.onAnswer(ok, i, st) : null });
      if (r.ok) st.cnt[p] = (st.cnt[p] || 0) + 1; st.res.push({ t: i, ok: r.ok });
      await h.after(r.ok, i, st); st.pi[i]++; st.turn = 1 - i; st.n++; h.ui(st);
    }
    Q.done(); h.ui(st, true); h.end(st);
  }
  function teamBoxes(g, T, pos, opts) { /* لوحات أسماء ونقاط الفريقين */
    return [0, 1].map(i => { const [x, y, w, h] = pos[i]; return g.add(`<div class="vb" style="${g.box(x, y, w, h)};--tc:${T[i].col}">${i === 0 ? `<span class="ic">${opts.icon || '👥'}</span><b class="nm">${esc(T[i].name)}</b><span class="tsc">0</span>` : `<span class="tsc">0</span><b class="nm">${esc(T[i].name)}</b><span class="ic">${opts.icon || '👥'}</span>`}</div>`); });
  }
  function setScore(el, v) { const s = $('.tsc', el); if (s.textContent !== String(v)) { s.textContent = v; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } }

  /* ---------- ثوران البركان ---------- */
  function volcano() { tgSetup({ icon: '🌋', title: 'ثوران البركان', sub: 'كل إجابة صحيحة تُثير البركان وتمنح فريقك ١٠ نقاط', bg: 'radial-gradient(circle at 50% 20%,#9a3412,#1c0a05 75%)', names: ['فريق البراكين', 'فريق الصقور'], go: '🌋 ابدأ المسابقة' }, cfg => vcGame(cfg)); }
  function vcGame(cfg) {
    const g = tgStage('tg-volcano.webp', 1672, 941), T = cfg.teams, N = cfg.opts.k * 2;
    const tb = teamBoxes(g, T, [[1168, 16, 486, 134], [20, 20, 490, 130]], { icon: '👥' });
    g.add(`<div class="pill" style="${g.box(622, 131, 432, 60)};background:linear-gradient(#5b2a0a,#2a1204);border:.2em solid #f59e0b;border-radius:1em;color:#fde68a;font-size:1.65em">مسابقة العلوم – ${esc(G.lesson.title)}</div>`);
    const tm = g.add(`<div class="pill" style="${g.box(1376, 176, 258, 98)};background:linear-gradient(#0b2a6b,#061638);border:.25em solid #38bdf8;border-radius:1em;color:#fff;font-size:3.4em;direction:ltr;box-shadow:0 0 1.2em rgba(56,189,248,.6)">⏱ --</div>`);
    const qp = g.add(`<div style="${g.box(396, 408, 904, 394)};background:linear-gradient(#071a44,#040e2a);border:.3em solid #38bdf8;border-radius:1.4em;box-shadow:0 0 1.4em rgba(56,189,248,.55);overflow:hidden"></div>`);
    const turn = g.add(`<div class="pill" style="${g.box(1342, 302, 326, 236)};flex-direction:column;background:linear-gradient(#0b1f4d,#06102b);border:.25em solid #a78bfa;border-radius:1em;color:#fff;gap:.2em"></div>`);
    const prog = g.add(`<div class="pill" style="${g.box(490, 812, 684, 108)};background:linear-gradient(#0b1f4d,#06102b);border:.25em solid #38bdf8;border-radius:1.2em;gap:.5em;padding:0 1em"></div>`);
    const P = []; let erupt = 0, ecol = null, wonBy = null, wonT = 0;
    g.loop((c, dt) => {
      if (erupt > 0) { const n = Math.ceil(erupt * 14); for (let k = 0; k < n; k++) P.push({ x: 830 + (Math.random() - .5) * 40, y: 250, vx: (Math.random() - .5) * 520 * erupt, vy: -300 - Math.random() * 700 * erupt, r: 5 + Math.random() * 12, life: 1.6 + Math.random(), lava: Math.random() < .8, tc: ecol && Math.random() < .45 ? ecol : null }); erupt = Math.max(0, erupt - dt * .9); }
      for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life -= dt; if (p.life <= 0 || p.y > 950) { P.splice(i, 1); continue; } p.vy += (p.lava ? 900 : -40) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.lava) { const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.2); gr.addColorStop(0, 'rgba(255,240,170,1)'); gr.addColorStop(.35, p.tc || 'rgba(255,140,30,.95)'); gr.addColorStop(1, 'rgba(220,40,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(p.x, p.y, p.r * 2.2, 0, 7); c.fill(); }
        else { c.fillStyle = `rgba(60,55,55,${Math.min(.5, p.life * .3)})`; c.beginPath(); c.arc(p.x, p.y, p.r * 3, 0, 7); c.fill(); } }
      if (wonBy) { wonT += dt; const a = Math.min(1, wonT * 2), sc = .6 + Math.min(1, wonT * 2.5) * .4 + Math.sin(wonT * 6) * .02; c.save(); c.globalAlpha = a; c.translate(830, 215); c.scale(sc, sc); c.font = "700 64px 'Readex Pro','IBM Plex Sans Arabic',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; const tx = '🌋 البركان يثور لـ' + wonBy.name + '!'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = 'rgba(20,8,0,.9)'; c.strokeText(tx, 0, 0); c.fillStyle = '#fde047'; c.fillText(tx, 0, 0); c.lineWidth = 4; c.strokeStyle = wonBy.col; c.strokeText(tx, 0, 0); c.restore(); }
      if (erupt > 0) { const gl = c.createRadialGradient(830, 260, 10, 830, 260, 420); gl.addColorStop(0, `rgba(255,160,40,${erupt * .55})`); gl.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = gl; c.fillRect(380, 0, 900, 700); }
    });
    const rumble = big => { AU.noise(big ? 3 : 1.8, { ft: 'lowpass', f: 180, vol: big ? .6 : .45, a: .05, hold: big ? 1 : .4 }); AU.tone(45, big ? 2.5 : 1.4, { vol: .5, to: 28 }); AU.noise(1.2, { f: 1200, f2: 300, vol: .15, at: .1 }); };
    tgTurns(g, cfg, {
      into: () => qp,
      onAnswer(ok, i) { if (ok) { ecol = T[i].col; erupt = 1; rumble(false); g.shake(1); SFX.cheer(false); } },
      onTime: s => { tm.textContent = s == null ? '⏱ --' : '⏱ 00:' + String(s).padStart(2, '0'); },
      ui(st, fin) { [0, 1].forEach(i => { setScore(tb[i], st.sc[i]); tb[i].classList.toggle('on', !fin && st.turn === i); }); const i = st.turn, p = tgPlayer(T, st, i);
        turn.innerHTML = fin ? '<div style="font-size:4em">🏆</div>' : `<div style="font-size:1.5em;color:#c4b5fd">الدور الآن</div><div style="flex:none;width:3.2em;height:3.2em;border-radius:50%;background:${T[i].col};display:grid;place-items:center;font-size:1.6em;font-family:'Readex Pro',sans-serif;box-shadow:0 0 0 .2em #fff">${esc(p.trim()[0] || '؟')}</div><div class="fitn" style="font-size:1.75em;font-family:'Readex Pro',sans-serif;line-height:1.2;padding:0 .3em;white-space:nowrap;overflow:hidden;max-width:100%">${esc(p)}</div><div style="font-size:1.4em;color:${T[i].col};background:#fff;border-radius:99px;padding:0 .8em">${esc(T[i].name)}</div>`;
        prog.innerHTML = Array.from({ length: N }, (_, k) => { const r = st.res[k]; return `<span style="flex:1;max-width:3.6em;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:1.8em;border:.15em solid ${r ? T[r.t].col : '#94a3b8'};background:${r ? (r.ok ? '#22c55e' : '#7f1d1d') : k === st.n && !fin ? '#fbbf24' : '#334155'};color:#fff;${k === st.n && !fin ? 'box-shadow:0 0 1em #fbbf24' : ''}">${r ? (r.ok ? '✔' : '✘') : ''}</span>`; }).join('') + '<span style="font-size:2.6em">🏁</span>'; },
      done: st => st.n >= N,
      async after(ok, i, st) { qp.innerHTML = '<div class="pill" style="position:absolute;inset:0;font-size:6em">🌋</div>'; if (ok) { st.sc[i] += 10; erupt = Math.max(erupt, .5); await wait(900); } else { AU.noise(.8, { ft: 'lowpass', f: 300, vol: .2 }); await wait(500); } },
      end(st) { const w = st.sc[0] === st.sc[1] ? -1 : st.sc[0] > st.sc[1] ? 0 : 1; ecol = w < 0 ? null : T[w].col; wonBy = w < 0 ? { name: 'الفريقين — تعادل', col: '#fde047' } : T[w]; erupt = 2.6; rumble(true); g.shake(2); setTimeout(() => { rumble(true); g.shake(1.5); erupt = 2; SFX.cheer(true); }, 1300); setTimeout(() => tgEnd(g, { T, sc: st.sc, cnt: st.cnt, again: () => vcGame(cfg), setup: volcano }), 3800); }
    });
  }

  /* ---------- قوة المغناطيس ---------- */
  function posterCommon(g, T, L) { /* عناصر الملصقين: موضوع الدرس، العنوان الفرعي، أسماء الفريقين، النقاط، حالة الدور */
    g.add(`<div class="pill note" style="${g.box(...L.note)}"><small>موضوع الدرس:</small>${esc(G.lesson.title)}</div>`);
    g.add(`<div class="pill" style="${g.box(...L.sub)};background:#fff;border-radius:99px;border:.15em solid #c7d2fe;color:#1e293b;font-size:1.55em;padding:0 1em">🎯 لعبة تنافسية لاختبار معرفتك في درس: ${esc(G.lesson.title)}</div>`);
    const nm = [0, 1].map(i => g.add(`<div class="pill" style="${g.box(...L.name[i])};background:linear-gradient(${i ? '#3b82f6,#1d4ed8' : '#ef4444,#b91c1c'});border-radius:99px;color:#fff;font-size:2.6em;text-shadow:0 .08em 0 rgba(0,0,0,.35);border:.12em solid #fff">${esc(T[i].name)}</div>`));
    const pts = [0, 1].map(i => g.add(`<div class="dig" style="${g.box(...L.pts[i])};--tc:${T[i].col}"><span>0</span><span>0</span><span>0</span><span>0</span></div>`));
    const stat = [0, 1].map(i => g.add(`<div class="pill stat" style="${g.box(...L.stat[i])};--tc:${T[i].col}"></div>`));
    return {
      ui(st, fin, extra) { [0, 1].forEach(i => { const v = String(st.pts ? st.pts[i] : st.sc[i] * 10).padStart(4, '0').slice(-4); $$('span', pts[i]).forEach((s, k) => s.textContent = v[k]); const on = !fin && st.turn === i, p = tgPlayer(T, { pi: st.pi }, i);
        stat[i].classList.toggle('on', on); stat[i].innerHTML = `<small>${on ? '🎤 دور الطالب' : 'الطالب التالي'}</small><div class="who"><i>${esc(p.trim()[0] || '؟')}</i>${esc(p)}</div><small>${extra ? extra(i) : ''}</small>`; }); }
    };
  }
  function magnet() { tgSetup({ icon: '🧲', title: 'قوة المغناطيس', sub: 'كل إجابة صحيحة يجذب بها المغناطيس قطعة إلى مجموعة فريقك', bg: 'radial-gradient(circle at 50% 20%,#1d4ed8,#0b1220 75%)', names: ['الفريق الأول', 'الفريق الثاني'], go: '🧲 ابدأ اللعب' }, cfg => mgGame(cfg)); }
  function mgGame(cfg) {
    const g = tgStage('tg-magnet.webp', 1448, 1086), T = cfg.teams, N = cfg.opts.k * 2;
    const ui = posterCommon(g, T, { note: [36, 10, 268, 132], sub: [456, 204, 556, 60], name: [[1112, 238, 276, 76], [176, 236, 276, 76]], pts: [[1014, 378, 340, 74], [94, 381, 340, 72]], stat: [[980, 520, 432, 152], [40, 520, 432, 152]] });
    const badge = [0, 1].map(i => g.add(`<div class="pill" style="${g.box(i ? 410 : 1320, 676, 92, 92)};border-radius:50%;background:${T[i].col};color:#fff;font-size:2.4em;border:.15em solid #fff;box-shadow:0 .2em .6em rgba(0,0,0,.4);z-index:2">0</div>`));
    const ITEMS = ['📎', '🔩', '🧷', '⚙️', '🔧', '🪛'], fly = [], pile = [[], []]; let glow = 0;
    const tray = i => i ? { x: 270, y: 765 } : { x: 1170, y: 765 };
    g.loop((c, dt, t) => {
      glow = Math.max(0, glow - dt * .8);
      if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { c.strokeStyle = `rgba(125,211,252,${glow * (.5 - k * .08)})`; c.lineWidth = 6 - k; c.beginPath(); c.ellipse(725, 470, 210 + k * 38 + Math.sin(t * 8) * 6, 160 + k * 30, 0, 0, 7); c.stroke(); } c.fillStyle = `rgba(255,255,255,${glow * .8})`; [[610, 560], [845, 560]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 22 + Math.sin(t * 20) * 4, 0, 7); c.fill(); }); c.restore(); }
      pile.forEach((pl, i) => pl.forEach(p => { c.font = `${p.s}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillText(p.e, 0, 0); c.restore(); }));
      for (let k = fly.length - 1; k >= 0; k--) { const f = fly[k]; f.t += dt; let x, y, s = 64; const a = clamp(f.t / .55, 0, 1), b = clamp((f.t - .75) / .7, 0, 1);
        if (f.t < .75) { x = lerp(725, 728, a) + Math.sin(f.t * 30) * 6 * (1 - a); y = lerp(720, 600, easeOut(a)); s = lerp(50, 80, a); }
        else { const tr = tray(f.i), e = easeIO(b); x = lerp(728, tr.x + f.dx, e); y = lerp(600, tr.y + f.dy, e) - Math.sin(e * Math.PI) * 180; s = lerp(80, 56, e); }
        c.font = `${s}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.shadowColor = '#7dd3fc'; c.shadowBlur = 25; c.translate(x, y); c.rotate(f.t * 4); c.fillText(f.e, 0, 0); c.restore();
        if (b >= 1) { pile[f.i].push({ x: tray(f.i).x + f.dx, y: tray(f.i).y + f.dy, e: f.e, s: 56, r: (Math.random() - .5) * 1.2 }); fly.splice(k, 1); AU.tone(1500, .25, { type: 'triangle', vol: .12 }); AU.tone(2100, .2, { type: 'triangle', vol: .06, at: .05 }); } }
    });
    tgTurns(g, cfg, {
      ui(st, fin) { ui.ui(st, fin, i => `🧲 ${AD(st.sc[i])} قطعة جُذبت`); [0, 1].forEach(i => badge[i].textContent = st.sc[i]); },
      done: st => st.n >= N,
      async after(ok, i, st) { if (ok) { st.sc[i]++; glow = 1.2; AU.tone(300, .8, { to: 1400, type: 'sine', vol: .18, vib: 12, vd: 30 }); fly.push({ i, t: 0, e: ITEMS[Math.floor(Math.random() * ITEMS.length)], dx: (Math.random() - .5) * 260, dy: (Math.random() - .5) * 60 - 20 }); await wait(1700); } else { SFX.groan(); await wait(500); } },
      end(st) { tgEnd(g, { T, sc: st.sc, cnt: st.cnt, fmt: v => AD(v) + ' قطعة', again: () => mgGame(cfg), setup: magnet }); }
    });
  }

  /* ---------- رحلة إلى الكواكب ---------- */
  const PLANETS = [['عطارد', 818, 348], ['الزهرة', 906, 405], ['الأرض', 908, 510], ['المريخ', 836, 568], ['المشتري', 684, 597], ['زحل', 558, 520], ['أورانوس', 520, 420], ['نبتون', 628, 342]];
  function planets() { tgSetup({ icon: '🚀', title: 'رحلة إلى الكواكب', sub: 'كل إجابة صحيحة تنقل صاروخ فريقك إلى الكوكب التالي', bg: 'radial-gradient(circle at 50% 20%,#4c1d95,#020617 75%)', names: ['الفريق الأول', 'الفريق الثاني'], go: '🚀 انطلق',
    defaults: { k: 8, time: 30 }, options: [{ k: 'k', label: 'الوجهة', v: [[4, 'إلى المريخ (٤ كواكب)'], [8, 'إلى نبتون (٨ كواكب)']] }, { k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }] }, cfg => plGame(cfg)); }
  function plGame(cfg) {
    const g = tgStage('tg-planets.webp', 1448, 1086), T = cfg.teams, TGT = cfg.opts.k;
    const ui = posterCommon(g, T, { note: [36, 10, 268, 138], sub: [316, 196, 816, 54], name: [[1122, 238, 268, 76], [168, 238, 272, 76]], pts: [[1044, 378, 324, 70], [88, 378, 326, 70]], stat: [[1012, 512, 408, 146], [34, 512, 410, 146]] });
    const START = [740, 660], SUN = [718, 455], R = [{ at: 0, f: null }, { at: 0, f: null }], trail = [];
    const pos = (i, k) => { const p = k ? PLANETS[k - 1] : [0, ...START]; const off = (i ? -1 : 1) * 22; return [p[1] + off, p[2] - 30 + (i ? 10 : -10)]; };
    function rocket(c, x, y, ang, col, t) { c.save(); c.translate(x, y); c.rotate(ang); const fl = 10 + Math.sin(t * 40) * 4;
      c.fillStyle = 'rgba(255,170,40,.9)'; c.beginPath(); c.moveTo(-18, -6); c.lineTo(-18 - fl - 10, 0); c.lineTo(-18, 6); c.fill(); c.fillStyle = '#fff7c2'; c.beginPath(); c.moveTo(-18, -3); c.lineTo(-18 - fl, 0); c.lineTo(-18, 3); c.fill();
      c.fillStyle = col; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-24, -18); c.lineTo(-6, -10); c.fill(); c.beginPath(); c.moveTo(-14, 10); c.lineTo(-24, 18); c.lineTo(-6, 10); c.fill();
      const gb = c.createLinearGradient(0, -11, 0, 11); gb.addColorStop(0, '#ffffff'); gb.addColorStop(1, '#cbd5e1'); c.fillStyle = gb; c.beginPath(); c.moveTo(-18, -10); c.lineTo(10, -10); c.quadraticCurveTo(30, 0, 10, 10); c.lineTo(-18, 10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = col; c.beginPath(); c.moveTo(10, -10); c.quadraticCurveTo(30, 0, 10, 10); c.closePath(); c.fill(); c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.restore(); }
    g.loop((c, dt, t) => {
      for (let k = trail.length - 1; k >= 0; k--) { const p = trail[k]; p.l -= dt; if (p.l <= 0) { trail.splice(k, 1); continue; } c.fillStyle = `rgba(255,200,120,${p.l})`; c.beginPath(); c.arc(p.x, p.y, 6 * p.l, 0, 7); c.fill(); }
      R.forEach((r, i) => { for (let k = 1; k <= r.at; k++) { const p = PLANETS[k - 1]; c.strokeStyle = T[i].col; c.lineWidth = 5; c.globalAlpha = .85; c.beginPath(); c.arc(p[1], p[2], 44 + i * 9, 0, 7); c.stroke(); c.globalAlpha = 1; } });
      if (TGT < 8) { const p = PLANETS[TGT - 1]; c.font = '40px serif'; c.textAlign = 'center'; c.fillText('🏁', p[1] + 40, p[2] - 50); }
      R.forEach((r, i) => { let x, y, ang = -Math.PI / 2 + Math.sin(t * 2 + i) * .1;
        if (r.f) { r.f.t += dt; const e = easeIO(clamp(r.f.t / 1.2, 0, 1)), a = pos(i, r.f.from), b = pos(i, r.f.to), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cx = m[0] + (m[0] - SUN[0]) * .5, cy = m[1] + (m[1] - SUN[1]) * .5;
          x = (1 - e) * (1 - e) * a[0] + 2 * (1 - e) * e * cx + e * e * b[0]; y = (1 - e) * (1 - e) * a[1] + 2 * (1 - e) * e * cy + e * e * b[1];
          const dx = 2 * (1 - e) * (cx - a[0]) + 2 * e * (b[0] - cx), dy = 2 * (1 - e) * (cy - a[1]) + 2 * e * (b[1] - cy); ang = Math.atan2(dy, dx); trail.push({ x: x - Math.cos(ang) * 26, y: y - Math.sin(ang) * 26, l: .8 });
          if (r.f.t >= 1.2) { r.at = r.f.to; r.f = null; AU.chord([784, 988, 1175], .5, { type: 'triangle', vol: .1, arp: .06 }); } }
        else { const p = pos(i, r.at); x = p[0]; y = p[1] + Math.sin(t * 2.4 + i * 2) * 5; }
        rocket(c, x, y, ang, T[i].col, t); });
    });
    tgTurns(g, cfg, {
      ui(st, fin) { st.pts = R.map(r => r.at * 100); ui.ui(st, fin, i => `🚀 ${R[i].at ? 'وصل إلى ' + PLANETS[R[i].at - 1][0] : 'على منصة الإطلاق'}`); },
      done: st => R.some(r => r.at >= TGT),
      async after(ok, i, st) { if (ok) { st.sc[i]++; R[i].f = { from: R[i].at, to: R[i].at + 1, t: 0 }; AU.noise(1.2, { f: 300, f2: 2500, vol: .25, a: .2 }); AU.tone(80, 1.2, { to: 200, vol: .3 }); await wait(1500); } else { SFX.no(); await wait(400); } },
      end(st) { tgEnd(g, { T, sc: R.map(r => r.at), cnt: st.cnt, fmt: v => AD(v) + ' كواكب', again: () => plGame(cfg), setup: planets }); }
    });
  }

  /* ---------- جرس العالِم (لوحة التحدي) ---------- */
  function bell() { tgSetup({ icon: '🔔', title: 'جرس العالِم', sub: 'لوحة تحدٍّ بأعمدة دروس الفصل: اختر الدرس والقيمة، وعند الخطأ يرنّ الجرس للفريق الآخر', bg: 'radial-gradient(circle at 50% 20%,#1e40af,#020617 75%)', names: ['فريق المستكشفين', 'فريق العلماء'], go: '🔔 ابدأ التحدي',
    defaults: { time: 30 }, options: [{ k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }] }, cfg => blGame(cfg)); }
  function blGame(cfg) {
    const g = tgStage('tg-bell.webp', 1672, 941), T = cfg.teams, COLS = ['#7c3aed', '#16a34a', '#ea8a0c', '#2563eb', '#dc2626'], ICONS = ['⚛️', '🌿', '⚗️', '🪐', '⚙️'];
    /* أعمدة اللوحة = دروس الفصل */
    const seen = seenSet(), by = {}; POOL.forEach(q => { const k = q.lt || G.lesson.title; (by[k] = by[k] || { t: k, no: q.no || 0, qs: [] }).qs.push(q); });
    let cols = Object.values(by).filter(c => c.qs.length >= 5).sort((a, b) => a.no - b.no).slice(0, 5);
    while (cols.length && cols.length < 3) { const big = cols.slice().sort((a, b) => b.qs.length - a.qs.length)[0]; if (big.qs.length < 10) break; const h = Math.ceil(big.qs.length / 2), a = { t: big.t + ' (١)', no: big.no, qs: big.qs.slice(0, h) }, b2 = { t: big.t + ' (٢)', no: big.no + .5, qs: big.qs.slice(h) }; cols.splice(cols.indexOf(big), 1, a, b2); }
    cols.forEach(c => { const un = shuffle(c.qs.filter(q => !seen.has(q.q.trim()))), old = shuffle(c.qs.filter(q => seen.has(q.q.trim()))); c.pick = un.concat(old).slice(0, 5); });
    markSeen([].concat(...cols.map(c => c.pick)));
    const st = { turn: 0, pi: [0, 0], sc: [0, 0], cnt: {}, used: 0, busy: false }, total = cols.length * 5;
    const nm = [0, 1].map(i => g.add(`<div class="pill" style="${g.box(...[[1286, 90, 262, 78], [146, 98, 232, 66]][i])};background:linear-gradient(${i ? '#1e3a8a,#0b1f4d' : '#991b1b,#450a0a'});border-radius:.8em;color:#fff;font-size:1.8em;white-space:nowrap;border:.15em solid ${T[i].col};box-shadow:0 0 1em ${T[i].col}">${esc(T[i].name)}</div>`));
    const sc = [0, 1].map(i => g.add(`<div class="pill" style="${g.box(...[[1333, 161, 216, 94], [126, 163, 214, 92]][i])};background:#0a0a0a;border-radius:.4em;border:.25em solid #1f2937;color:#fbbf24;font-size:3.6em;line-height:1;font-family:'Readex Pro',sans-serif;direction:ltr;text-shadow:0 0 .3em #f59e0b"><span class="tsc">0</span></div>`));
    const turn = g.add(`<div class="pill" style="${g.box(470, 832, 732, 62)};border-radius:99px;color:#fff;font-size:1.7em;white-space:nowrap;border:.15em solid #fff"></div>`);
    const board = g.add(`<div style="${g.box(342, 292, 988, 528)};background:linear-gradient(#0b1440,#050a24);border:.3em solid #3b82f6;border-radius:1.4em;box-shadow:0 0 2em rgba(59,130,246,.6);display:grid;grid-template-columns:repeat(${cols.length},1fr);grid-template-rows:100%;gap:.8em;padding:1em"></div>`);
    board.innerHTML = cols.map((c, ci) => `<div style="display:grid;grid-template-rows:1.55fr repeat(5,1fr);gap:.55em;height:100%;min-height:0"><div class="pill" style="flex-direction:column;border-radius:.8em;background:linear-gradient(${COLS[ci]},color-mix(in srgb,${COLS[ci]} 55%,#000));color:#fff;font-size:1.45em;line-height:1.25;padding:.2em .3em;min-height:0;border:.12em solid rgba(255,255,255,.4)"><span style="font-size:1.3em">${ICONS[ci]}</span>${esc(c.t.replace(/^(ألعاب:\s*)/, ''))}</div>${c.pick.map((q, ri) => `<button class="pill bt" data-c="${ci}" data-r="${ri}" style="border-radius:.7em;background:linear-gradient(color-mix(in srgb,${COLS[ci]} 85%,#fff),${COLS[ci]});color:#fff;font-size:2.5em;line-height:1;padding:0;min-height:0;font-family:'Readex Pro',sans-serif;border:.08em solid rgba(255,255,255,.5)!important;box-shadow:0 .12em 0 rgba(0,0,0,.4);text-shadow:0 .05em 0 rgba(0,0,0,.4)">${(ri + 1) * 100}</button>`).join('')}</div>`).join('');
    const ui = fin => { [0, 1].forEach(i => { setScore(sc[i], st.sc[i]); nm[i].style.outline = !fin && st.turn === i ? '.2em solid #fde047' : ''; }); const i = st.turn; turn.style.background = fin ? '#0f172a' : T[i].col; turn.textContent = fin ? '🏆 انتهت اللوحة' : `🔔 ${T[i].name}: ${tgPlayer(T, st, i)} — اختر سؤالًا`; };
    const ding = () => { AU.tone(1318, 1.4, { type: 'triangle', vol: .18 }); AU.tone(1976, 1.1, { vol: .08 }); AU.tone(2637, .8, { vol: .04 }); };
    $$('.bt', board).forEach(b => b.onclick = async () => {
      if (st.busy || b.disabled) return; st.busy = true; const ci = +b.dataset.c, ri = +b.dataset.r, val = (ri + 1) * 100, raw = cols[ci].pick[ri]; b.disabled = true; b.style.opacity = '.35'; ding();
      const i = st.turn, p = tgPlayer(T, st, i); let q = mixQ(raw);
      let r = await tgAsk(g, { q, col: T[i].col, team: T[i].name + ' · ' + val, player: p, time: cfg.opts.time, hideAns: true, next: 'متابعة' });
      let owner = -1; if (r.ok) { owner = i; st.cnt[p] = (st.cnt[p] || 0) + 1; }
      else { ding(); const j = 1 - i, pj = tgPlayer(T, st, j); r = await tgAsk(g, { q: mixQ(raw), col: T[j].col, team: T[j].name + ' · ' + val, player: pj, time: cfg.opts.time, steal: true }); if (r.ok) { owner = j; st.cnt[pj] = (st.cnt[pj] || 0) + 1; } st.pi[j]++; }
      if (owner >= 0) { st.sc[owner] += val; b.style.opacity = '1'; b.style.background = T[owner].col; b.style.fontSize = '1.6em'; b.dataset.fs0 = '1.6em'; b.style.whiteSpace = 'nowrap'; b.textContent = '✔ ' + T[owner].name; SFX.cheer(false); }
      else b.textContent = '—';
      st.pi[i]++; st.turn = 1 - i; st.used++; st.busy = false; ui();
      if (st.used >= total) { ui(true); tgEnd(g, { T, sc: st.sc, cnt: st.cnt, again: () => blGame(cfg), setup: bell }); }
    });
    ui();
  }

  /* ---------- ساحة العلماء ---------- */
  /* =====================================================================
     ألعاب الفرق الجديدة: المزاد العلمي · الهروب من المختبر · من أنا؟ · السلّم والثعبان العلمي
     (٢–٤ فرق بأسماء الطلاب، وأسئلة من بنك الدرس والفصل بترتيب متدرج)
     ===================================================================== */
  const T4N = ['فريق الذرّة', 'فريق الخلية', 'فريق البركان', 'فريق المجرّة'], T4C = ['#22c55e', '#0ea5e9', '#ef4444', '#a855f7'], T4I = ['⚛️', '🧫', '🌋', '🌌'];
  const LVL = f => f < .34 ? ['سهل', '#4ade80'] : f < .67 ? ['متوسط', '#fbbf24'] : f < .9 ? ['صعب', '#f87171'] : ['صعب جدًا', '#c084fc'];
  const MMSS = s => { s = Math.max(0, Math.ceil(s)); return AD(String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')); };
  const X_CSS = `
.x-title{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;font-family:'Readex Pro',sans-serif;font-size:4em;line-height:1.1;text-shadow:0 0 .4em rgba(56,189,248,.55)}
.x-title small{font-size:.36em;color:#cbd5e1;margin-top:.3em;text-shadow:none}.x-title.st{align-items:flex-start;text-align:right}
.x-tc{border-radius:1.2em;border:.22em solid var(--tc);background:linear-gradient(color-mix(in srgb,var(--tc) 24%,#071027),#050b1e);box-shadow:0 0 1.3em color-mix(in srgb,var(--tc) 45%,transparent);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:.6em;text-align:center;transition:box-shadow .3s}
.x-tc .hd{font-family:'Readex Pro',sans-serif;font-size:2em;max-width:100%;white-space:nowrap;overflow:hidden}
.x-tc .sv .tsc{font-family:'Readex Pro',sans-serif;font-size:4.2em;color:var(--tc);line-height:1.05;direction:ltr;display:inline-block;filter:brightness(1.3)}.x-tc .sv small{display:block;font-size:1.3em;color:#cbd5e1}
.x-tc .bids{display:grid;grid-template-columns:repeat(4,1fr);gap:.35em;width:100%}
#pty .x-tc .bids button{direction:ltr;background:rgba(255,255,255,.1);color:#fff;border:.12em solid var(--tc)!important;border-radius:.6em;padding:.35em 0;font-size:1.3em}#pty .x-tc .bids button:active{transform:scale(.93)}
.x-tc.lead{box-shadow:0 0 2.4em var(--tc),0 0 0 .25em #fde047}.x-bad{animation:xbad .4s}@keyframes xbad{25%{transform:translateX(-.5em)}75%{transform:translateX(.5em)}}
.x-card{border-radius:1.4em;border:.25em solid #38bdf8;background:linear-gradient(#0b1f4d,#060f2b);box-shadow:0 0 2em rgba(56,189,248,.45),inset 0 0 2em rgba(56,189,248,.15);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:.6em 1em}
.x-card small{color:#38bdf8;font-family:'Readex Pro',sans-serif;font-size:1.6em}.x-card b{font-family:'Readex Pro',sans-serif;font-size:2.6em;line-height:1.25;margin:.1em 0;max-width:100%}
.x-card hr{width:60%;border:0;border-top:.12em solid rgba(56,189,248,.5);margin:.35em 0}.x-card .rd{color:#fde68a;font-size:1.4em;margin-top:.35em}
.x-bid{border-radius:1.2em;border:.2em solid rgba(148,163,184,.4);background:rgba(5,11,30,.85);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.x-bid small{color:#38bdf8;font-family:'Readex Pro',sans-serif;font-size:1.5em}.x-bid b{font-family:'Readex Pro',sans-serif;font-size:4.2em;line-height:1.05;direction:ltr}.x-bid .who{font-size:1.6em;font-family:'Readex Pro',sans-serif}
.x-bar{width:80%;height:.6em;border-radius:1em;background:rgba(255,255,255,.12);overflow:hidden;margin-top:.35em}.x-bar i{display:block;height:100%;width:0;background:#22c55e;margin-inline-start:auto}
.x-ctl{display:flex;justify-content:center;align-items:center;gap:.4em;flex-wrap:wrap}
.x-fl{position:absolute;z-index:9;font-family:'Readex Pro',sans-serif;font-size:3.6em;pointer-events:none;animation:xfl 1.7s forwards;text-shadow:0 0 .3em #000;direction:ltr;transform:translate(-50%,-50%)}@keyframes xfl{to{margin-top:-1.4em;opacity:0}}
.x-rank{display:flex;flex-direction:column;gap:.4em;margin:.6em 0}
.x-rank>div{display:flex;align-items:center;gap:.6em;border-radius:1em;padding:.35em .8em;background:color-mix(in srgb,var(--tc) 28%,#0f172a);border:.18em solid var(--tc);font-family:'Readex Pro',sans-serif;font-size:1.6em}
.x-rank>div.w{box-shadow:0 0 1.4em var(--tc)}.x-rank i{font-style:normal;width:1.6em}.x-rank span{flex:1;text-align:right}.x-rank b{color:#fde68a}
.teams4{display:grid;grid-template-columns:repeat(auto-fit,minmax(11em,1fr));gap:.7em}.teams4 ol{max-height:9em;overflow:auto}
.x-clue{display:flex;align-items:center;gap:.7em;border-radius:1.1em;border:.18em solid rgba(148,163,184,.3);background:rgba(8,15,40,.78);color:#64748b;padding:.3em .9em;transition:all .4s}
.x-clue .pt{flex:none;width:2.6em;text-align:center;font-family:'Readex Pro',sans-serif;font-size:2.6em;line-height:1}.x-clue .pt small{display:block;font-size:.4em}
.x-clue .tx{flex:1;min-width:0;max-height:100%;font-size:2em;line-height:1.35;text-align:right;overflow:hidden}
.x-clue.on{color:#fff;border-color:var(--cc);box-shadow:0 0 1.1em color-mix(in srgb,var(--cc) 45%,transparent)}.x-clue.on .pt{color:var(--cc)}.x-clue.cur{background:rgba(14,40,96,.95)}
.x-myst{border-radius:1.6em;border:.3em solid #38bdf8;background:radial-gradient(circle at 50% 40%,#11306e,#040b22 70%);box-shadow:0 0 3em rgba(56,189,248,.55);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:1em;transition:transform .6s}
.x-myst .q{font-family:'Readex Pro',sans-serif;font-size:15em;line-height:1;color:#e0f2fe;text-shadow:0 0 .2em #38bdf8;animation:xq 2.4s ease-in-out infinite}@keyframes xq{50%{transform:scale(1.06)}}
.x-myst .a{display:none}.x-myst.rev{border-color:#4ade80;box-shadow:0 0 3em rgba(74,222,128,.6);animation:xflip .6s}.x-myst.rev .q{display:none}.x-myst.rev .a{display:block}
.x-myst .a small{display:block;color:#86efac;font-size:1.7em;font-family:'Readex Pro',sans-serif}.x-myst .a b{display:block;font-family:'Readex Pro',sans-serif;font-size:4.4em;line-height:1.2;margin:.15em 0}.x-myst .a p{font-size:1.5em;color:#cbd5e1;margin:.3em 0 0;line-height:1.5}
@keyframes xflip{0%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}
#pty .x-buz{border-radius:1.1em;border:.22em solid var(--tc)!important;background:linear-gradient(color-mix(in srgb,var(--tc) 38%,#071027),#050b1e);color:#fff;display:flex;align-items:center;justify-content:center;gap:.45em;font-size:1.8em;padding:0 .6em;box-shadow:0 0 1em color-mix(in srgb,var(--tc) 45%,transparent)}
#pty .x-buz b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-align:right}#pty .x-buz .tsc{font-family:'Readex Pro',sans-serif;font-size:1.5em;color:#fde68a;direction:ltr}#pty .x-buz .bl{font-size:1.2em}
#pty .x-buz.off{opacity:.3;filter:grayscale(1)}#pty .x-buz:not(.off):active{transform:scale(.96)}
.x-pan{border-radius:1.3em;border:.15em solid rgba(56,189,248,.35);background:rgba(3,9,26,.82);color:#fff;padding:.7em 1em}
.x-steps{display:flex;justify-content:space-between;align-items:flex-start}.x-steps>div{flex:1;text-align:center;position:relative;font-family:'Readex Pro',sans-serif;color:#94a3b8;font-size:1.35em}
.x-steps>div i{display:grid;place-items:center;margin:0 auto .2em;width:2.3em;height:2.3em;border-radius:50%;border:.15em solid #475569;font-style:normal;font-size:1.25em;background:#0b1530}
.x-steps>div.ok{color:#86efac}.x-steps>div.ok i{border-color:#22c55e;box-shadow:0 0 .8em rgba(34,197,94,.6)}.x-steps>div.cur{color:#7dd3fc}.x-steps>div.cur i{border-color:#38bdf8;box-shadow:0 0 1em #38bdf8;animation:vbon 1.2s infinite alternate}
.x-rq{display:flex;flex-direction:column}.x-rq .h{display:flex;justify-content:space-between;gap:.5em;font-family:'Readex Pro',sans-serif;font-size:1.35em;color:#7dd3fc}.x-rq .h span:last-child{color:#fde68a}
.x-rq .qq{font-size:2.1em;line-height:1.45;margin:.35em 0 .45em;flex:1;min-height:0;overflow:hidden}
.x-opts{display:grid;grid-template-columns:1fr 1fr;gap:.5em}
#pty .x-opts button{display:flex;align-items:center;gap:.55em;text-align:right;background:rgba(255,255,255,.08);color:#fff;border:.14em solid rgba(125,211,252,.45)!important;border-radius:.8em;padding:.4em .6em;font-size:1.55em;line-height:1.3;font-family:'IBM Plex Sans Arabic',sans-serif!important;font-weight:700}
#pty .x-opts button b{flex:none;width:1.7em;height:1.7em;border-radius:.4em;display:grid;place-items:center;background:#0e7490;font-family:'Readex Pro',sans-serif}
#pty .x-opts button.sel{background:rgba(56,189,248,.28);border-color:#38bdf8!important;box-shadow:0 0 .9em rgba(56,189,248,.6)}#pty .x-opts button.sel b{background:#38bdf8;color:#04121f}
#pty .x-opts button.gone{visibility:hidden}
.x-code{display:flex;gap:.6em;justify-content:center;align-items:center}
#pty .x-code button{width:2.8em;height:2.5em;border-radius:.5em;border:.16em solid #38bdf8!important;background:#030a1c;color:#fff;font-family:'Readex Pro',sans-serif;font-size:2em;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
#pty .x-code button small{font-size:.38em;color:#94a3b8;margin-top:.25em}#pty .x-code button.cur{box-shadow:0 0 1em #38bdf8;background:#0b2447}#pty .x-code.bad button{border-color:#ef4444!important;animation:xbad .4s}
.x-tm{display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:1em;border:.18em solid #ef4444;background:rgba(40,5,10,.65);color:#fca5a5;font-family:'Readex Pro',sans-serif}.x-tm small{font-size:1.4em}.x-tm b{font-size:3.4em;line-height:1.05;direction:ltr}.x-tm.low{animation:vbon .6s infinite alternate;--tc:#ef4444}
.x-msg{display:flex;align-items:center;justify-content:center;text-align:center;font-size:1.4em;line-height:1.4;color:#e2e8f0;font-family:'Readex Pro',sans-serif}
.x-sl{display:flex;align-items:center;gap:.5em;border-radius:1em;border:.2em solid var(--tc);background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 32%,#071027),#050b1e);color:#fff;padding:0 .8em;font-size:1.8em}
.x-sl i{font-style:normal;font-size:1.2em}.x-sl b{flex:1;min-width:0;white-space:nowrap;overflow:hidden}.x-sl span{font-family:'Readex Pro',sans-serif;color:#fde68a}.x-sl.on{box-shadow:0 0 1.6em var(--tc),0 0 0 .18em #fde047}
.x-leg{display:flex;justify-content:space-around;align-items:center;gap:.6em;color:#e2e8f0;font-size:1.3em;white-space:nowrap;font-family:'Readex Pro',sans-serif;border-radius:1em;background:rgba(3,9,26,.75);border:.12em solid rgba(148,163,184,.3)}.x-leg b{color:#7dd3fc}.x-leg b.r{color:#f87171}.x-leg b.g{color:#4ade80}
`;
  function xCss() { tgCss(); if (!$('#x4-css')) document.head.insertAdjacentHTML('beforeend', '<style id="x4-css">' + X_CSS + '</style>'); }
  /* مسرح بلا صورة: خلفية مرسومة بالتدرجات (١٦٠٠×٩٠٠) */
  function xStage(bg) {
    const g = tgStage('tg-mm-t.webp', 1600, 900); xCss();
    const im = $('.ps-st>img', ROOT); if (im) im.remove();
    $('.ps-bg', ROOT).style.cssText = 'background:' + bg + ';filter:brightness(.55)'; g.st.style.background = bg; return g;
  }
  const xPl = t => { const p = t.players; if (!p.length) return t.name; const v = p[(t.pi || 0) % p.length]; t.pi = (t.pi || 0) + 1; return v; };
  function xFloat(g, x, y, txt, col) { const e = g.add(`<div class="x-fl" style="left:${x / 16}%;top:${y / 9}%;color:${col}">${txt}</div>`); later(() => e.remove(), 1800); }
  /* إعداد ٢–٤ فرق (أو الصف كله فريقًا واحدًا) من كشوف الفصول */
  function x4Setup(o, onStart) {
    mount(); xCss(); soloCss(); let mode = 'team', picks = []; const sMax = Math.max(...o.ns), sMin = o.ns[0] === 1 ? 1 : 2; let R = roster(), keys = Object.keys(R.classes); let cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''), manual = !keys.length, typed = '', n = o.n0 || 4, T = null, opts = Object.assign({}, o.defaults);
    const names = T4N.slice(); let n1 = 'فريق الصف';
    const src = () => manual ? typed.split(/[\n،,]+/).map(s => s.trim()).filter(Boolean) : clean(R.classes[cls]);
    function split() { const s = shuffle(src()); T = Array.from({ length: n }, () => []); s.forEach((x, i) => T[i % n].push(x)); }
    const nameOf = i => n === 1 ? n1 : names[i];
    const lists = d => $$('.tcol ol', d).forEach((ol, i) => { ol.innerHTML = T[i].map(x => `<li>${esc(x)}</li>`).join('') || '<li style="opacity:.6">بلا أسماء</li>'; });
    const NL = { 1: 'الصف كله فريق واحد', 2: 'فريقان', 3: '٣ فرق', 4: '٤ فرق' };
    split();
    function draw() {
      const sc = $('.pt-scr', ROOT); if (sc) sc.remove();
      const d = document.createElement('div'); d.className = 'pt-scr'; d.style.background = o.bg;
      d.innerHTML = `<div class="pt-set"><h1>${o.icon} ${esc(o.title)}</h1><p class="sub">${esc(o.sub)} — ${esc(G.lesson.title)}</p>
        <div class="pt-card"><h3>👥 الطلاب</h3><div class="chips">${keys.map(k => `<button class="chip" data-c="${esc(k)}" aria-pressed="${!manual && k === cls}">الفصل ${esc(k)} (${AD(clean(R.classes[k]).length)})</button>`).join('')}<button class="chip" data-c="__m" aria-pressed="${manual}">✍ أسماء أكتبها</button></div>
          ${manual ? `<textarea class="pt-ta" placeholder="اكتب أسماء الطلاب، كل اسم في سطر (أو اتركها فارغة للعب بأسماء الفرق فقط)">${esc(typed)}</textarea>` : ''}</div>
        <div class="pt-card tm-card">${modeChips(mode)}${mode === 'solo' ? '<div class="solo-wrap">' + soloHtml(src(), picks, sMin, sMax, T4C) + '</div>' : `<h3 style="display:flex;justify-content:space-between;align-items:center;gap:.5em;flex-wrap:wrap"><span class="chips" data-n>${o.ns.map(k => `<button class="chip" data-v="${k}" aria-pressed="${k === n}">${NL[k]}</button>`).join('')}</span><button class="mini" id="rs">🔀 توزيع عشوائي جديد</button></h3>
          <div class="teams4">${T.map((_, i) => `<div class="tcol" style="--tc:${T4C[i]}"><input data-t="${i}" value="${esc(nameOf(i))}"><ol></ol></div>`).join('')}</div></div>`}</div>
        ${o.options.length ? `<div class="pt-card">${o.options.map(op => `<div class="row"><span>${op.label}</span><span class="chips" data-o="${op.k}">${op.v.map(([val, lab]) => `<button class="chip" data-v="${val}" aria-pressed="${String(opts[op.k]) === String(val)}">${lab}</button>`).join('')}</span></div>`).join('')}</div>` : ''}
        <button class="gobtn" id="go">${o.go}</button></div>`;
      ROOT.appendChild(d); lists(d);
      rosterUI($('.pt-card', d), keys.length, () => { R = roster(); keys = Object.keys(R.classes); cls = R.cur && R.classes[R.cur] ? R.cur : (keys[0] || ''); manual = !keys.length; split(); draw(); });
      $$('.chip[data-c]', d).forEach(b => b.onclick = () => { SFX.click(); if (b.dataset.c === '__m') manual = true; else { manual = false; cls = b.dataset.c; } split(); draw(); });
      $$('[data-n] .chip', d).forEach(b => b.onclick = () => { SFX.click(); n = +b.dataset.v; split(); draw(); });
      const solo = mode === 'solo' ? soloBind($('.tm-card', d), src, picks, sMin, sMax, T4C) : null;
      $$('[data-md] .chip', d).forEach(b => b.onclick = () => { SFX.click(); mode = b.dataset.v; draw(); });
      const ta = $('.pt-ta', d); if (ta) ta.oninput = () => { typed = ta.value; split(); lists(d); if (solo) { const L = src(); for (let i = picks.length - 1; i >= 0; i--) if (L.indexOf(picks[i]) < 0) picks.splice(i, 1); solo(); } };
      $$('.tcol input', d).forEach(inp => inp.oninput = () => { const i = +inp.dataset.t, v = inp.value.trim(); if (n === 1) n1 = v || 'فريق الصف'; else names[i] = v || T4N[i]; });
      if ($('#rs', d)) $('#rs', d).onclick = () => { SFX.flip(); split(); lists(d); };
      $$('[data-o]', d).forEach(gp => $$('button', gp).forEach(b => b.onclick = () => { SFX.click(); const v = b.dataset.v; opts[gp.dataset.o] = isNaN(+v) ? v : +v; $$('button', gp).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
      $('#go', d).onclick = () => { if (mode === 'solo') { if (picks.length < sMin) { $('.solo-msg', d).textContent = sMin === 1 ? 'اختر طالبًا واحدًا على الأقل' : 'اختر طالبين على الأقل للتنافس'; SFX.no(); return; } AU.init(); SFX.horn(); return onStart({ teams: picks.map((nm, i) => ({ name: nm, col: T4C[i], ic: '👤', players: [nm], pi: 0 })), opts, solo: true }); } AU.init(); SFX.horn(); onStart({ teams: T.map((p, i) => ({ name: nameOf(i), col: T4C[i], ic: T4I[i], players: shuffle(p), pi: 0 })), opts }); };
    }
    toolbar(); draw();
  }
  /* شاشة الختام: ترتيب الفرق */
  function x4End(g, o) {
    SFX.win(); SFX.cheer(true); confetti(220);
    const cmp = o.cmp || ((a, b) => b.v - a.v), rows = o.rows.slice().sort(cmp), tie = rows.length > 1 && cmp(rows[0], rows[1]) === 0;
    const e = document.createElement('div'); e.className = 'tg-end'; e.innerHTML = `<div class="pop"><div style="font-size:3.6em">${o.emoji || '🏆'}</div><h2>${o.title || (tie ? 'تعادل!' : 'فاز ' + esc(rows[0].t.name) + '!')}</h2>
      <div class="x-rank">${rows.map((r, i) => `<div style="--tc:${r.t.col}" class="${i === 0 && !tie ? 'w' : ''}"><i>${['🥇', '🥈', '🥉', '٤'][i] || ''}</i><span>${r.t.ic} ${esc(r.t.name)}</span><b>${r.txt != null ? r.txt : AD(r.v)}</b></div>`).join('')}</div>${o.extra || ''}
      <button class="tg-btn g" data-k="a">↺ لعبة جديدة بأسئلة جديدة</button><button class="tg-btn b" data-k="b">🔀 فرق جديدة</button><button class="tg-btn" data-k="c">🧪 ساحة العلماء</button></div>`;
    g.top.appendChild(e); $('[data-k=a]', e).onclick = o.again; $('[data-k=b]', e).onclick = o.setup; $('[data-k=c]', e).onclick = hub;
  }

  /* ---------- ١) المزاد العلمي ---------- */
  const AUC_BG = 'radial-gradient(ellipse at 50% 62%,#17337f,#060b24 58%,#02030c)';
  function auction() { x4Setup({ icon: '🔨', title: 'المزاد العلمي', sub: 'يرى الفريق موضوع السؤال ومستواه فقط فيزايد بقدر ثقته: الإجابة الصحيحة تربحه ما زايد به، والخاطئة تخسره', bg: AUC_BG, ns: [2, 3, 4], defaults: { k: 8, start: 500, time: 30 }, options: [{ k: 'k', label: 'عدد الجولات', v: [[6, '٦'], [8, '٨'], [10, '١٠'], [12, '١٢']] }, { k: 'start', label: 'رصيد البداية', v: [[300, '٣٠٠'], [500, '٥٠٠'], [1000, '١٠٠٠']] }, { k: 'time', label: 'زمن الإجابة', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }], go: '🔨 افتح المزاد' }, cfg => aucGame(cfg)); }
  function aucGame(cfg) {
    const g = xStage(AUC_BG), T = cfg.teams, n = T.length, K = cfg.opts.k, Q = GradedQueue(null, K + 2), sc = T.map(() => cfg.opts.start);
    T.forEach(t => t.pi = 0);
    g.add(`<div class="x-title" style="${g.box(450, 14, 700, 120)}">المزاد العلمي<small>زايد بذكاء… اربح المعرفة</small></div>`);
    const POS = n === 2 ? [[1170, 280, 380, 300], [50, 280, 380, 300]] : [[1170, 150, 380, 300], [1170, 480, 380, 300], [50, 150, 380, 300], [50, 480, 380, 300]];
    const TE = T.map((t, i) => g.add(`<div class="x-tc" style="${g.box(...POS[i])};--tc:${t.col}"><div class="hd">${t.ic} ${esc(t.name)}</div><div class="sv"><span class="tsc">${AD(sc[i])}</span><small>نقطة</small></div><div class="bids">${[50, 100, 200].map(v => `<button data-i="${i}" data-v="${v}">+${AD(v)}</button>`).join('')}<button data-i="${i}" data-v="all">الكل</button></div></div>`));
    const CARD = g.add(`<div class="x-card" style="${g.box(470, 150, 660, 330)}"><small>الموضوع</small><b class="fitn tp"></b><hr><small>المستوى</small><b class="lv"></b><div class="rd"></div></div>`);
    const BID = g.add(`<div class="x-bid" style="${g.box(470, 500, 660, 180)}"><small>أعلى مزايدة</small><b>—</b><span class="who">بانتظار أول مزايدة</span><div class="x-bar"><i></i></div></div>`);
    const CTL = g.add(`<div class="x-ctl" style="${g.box(430, 700, 740, 90)}"><button class="tg-btn g" id="ham">🔨 رسا المزاد</button><button class="tg-btn b" id="skp">⏭ لا مزايدة — سؤال آخر</button></div>`);
    const HINT = g.add(`<div class="x-msg" style="${g.box(300, 800, 1000, 80)}">ارفع مزايدة فريقك بالأزرار · يُغلق المزاد تلقائيًا بعد ثوانٍ من آخر مزايدة</div>`);
    let r = 0, st = null;
    const refresh = () => {
      T.forEach((t, i) => { setScore(TE[i], AD(sc[i])); TE[i].classList.toggle('lead', !!st && st.team === i); });
      $('b', BID).textContent = st && st.team >= 0 ? AD(st.amt) : '—'; const w = $('.who', BID); w.textContent = st && st.team >= 0 ? T[st.team].name : 'بانتظار أول مزايدة'; w.style.color = st && st.team >= 0 ? T[st.team].col : '#94a3b8';
      $('#ham', CTL).style.display = st && st.open && st.team >= 0 ? '' : 'none'; $('#skp', CTL).style.display = st && st.open && st.team < 0 ? '' : 'none';
    };
    function bid(i, v) {
      if (!st || !st.open) return; const cap = Math.max(sc[i], 100), amt = v === 'all' ? cap : (st.amt || 0) + v;
      if (amt <= st.amt || amt > cap || st.team === i && v === 'all' && amt === st.amt) { SFX.no(); TE[i].classList.remove('x-bad'); void TE[i].offsetWidth; TE[i].classList.add('x-bad'); return; }
      const first = st.team < 0, now = performance.now(); st.team = i; st.amt = amt; st.end = now + (first ? 12000 : Math.max(st.end - now, 7000)); st.dur = st.end - now;
      AU.tone(1320, .12, { type: 'triangle', vol: .14 }); AU.tone(1760, .18, { type: 'triangle', vol: .1, at: .08 }); refresh();
    }
    $$('.bids button', g.ov).forEach(b => b.onclick = () => bid(+b.dataset.i, b.dataset.v === 'all' ? 'all' : +b.dataset.v));
    function hammer() { if (!st || !st.open || st.team < 0) return; st.open = false; SFX.post(); AU.tone(120, .25, { to: 50, vol: .6 }); g.shake(.6); refresh(); st.res(st.team); }
    $('#ham', CTL).onclick = hammer; $('#skp', CTL).onclick = () => { if (!st || !st.open || st.team >= 0) return; st.open = false; SFX.whoosh(); st.res(-2); };
    let lastS = -1; const tm = setInterval(() => { if (!BID.isConnected) return clearInterval(tm); const bar = $('.x-bar i', BID); if (!st || !st.open || st.team < 0) { bar.style.width = '0'; return; } const left = st.end - performance.now(); bar.style.width = Math.max(0, left / st.dur * 100) + '%'; bar.style.background = left < 3000 ? '#ef4444' : left < 6000 ? '#f59e0b' : '#22c55e'; const s = Math.ceil(left / 1000); if (s <= 3 && s > 0 && s !== lastS) { lastS = s; SFX.tick(); } if (left <= 0) hammer(); }, 100); TIMERS.push(tm);
    async function round() {
      if (r >= K) return finish();
      const q = Q.next(), lv = LVL(K > 1 ? r / (K - 1) : 0);
      $('.tp', CARD).textContent = (q.raw && q.raw.lt) || G.lesson.title; const L = $('.lv', CARD); L.textContent = lv[0]; L.style.color = lv[1]; $('.rd', CARD).textContent = `الجولة ${AD(r + 1)} من ${AD(K)} · 🔒 السؤال مغلق حتى يرسو المزاد`;
      CARD.classList.remove('pop'); void CARD.offsetWidth; CARD.classList.add('pop'); fitAll();
      const win = await new Promise(res => { st = { q, team: -1, amt: 0, end: 0, dur: 1, open: true, res }; refresh(); });
      if (win >= 0) {
        const t = T[win], amt = st.amt, p = xPl(t);
        const a = await tgAsk(g, { q, col: t.col, team: t.name + ' · المزايدة ' + AD(amt), player: p, time: cfg.opts.time });
        Q.result(q, a.ok); sc[win] += a.ok ? amt : -amt; const [x, y, w] = POS[win]; xFloat(g, x + w / 2, y + 140, (a.ok ? '+' : '−') + AD(amt), a.ok ? '#4ade80' : '#f87171');
      }
      st = null; refresh(); r++; later(round, 500);
    }
    function finish() { Q.done(); x4End(g, { rows: T.map((t, i) => ({ t, v: sc[i], txt: AD(sc[i]) + ' نقطة' })), again: () => aucGame(cfg), setup: auction }); }
    refresh(); round();
  }

  /* ---------- ٢) من أنا؟ ---------- */
  const WHO_BG = 'radial-gradient(ellipse at 75% 45%,#0f3a7a,#050c26 55%,#02030c)';
  const whoOk = q => q.o.length === 4 && String(q.o[q.a] || '').trim().split(/\s+/).length <= 3 && String(q.o[q.a]).trim().length <= 30 && !/(سبق|كلاهما|لا شيء|جميع|^صح|^خطأ|^نعم|^لا$)/.test(String(q.o[q.a]).trim()) && q.q.trim().split(/\s+/).length >= 3;
  function whoami() { x4Setup({ icon: '❓', title: 'من أنا؟', sub: 'تلميحات تظهر تباعًا وتقلّ نقاطها (٤٠ ثم ٣٠ ثم ٢٠ ثم ١٠): يضغط الفريق جرسه متى عرف الإجابة', bg: WHO_BG, ns: [2, 3, 4], defaults: { k: 8, time: 20 }, options: [{ k: 'k', label: 'عدد البطاقات', v: [[5, '٥'], [8, '٨'], [10, '١٠'], [12, '١٢']] }, { k: 'time', label: 'زمن الإجابة بعد الجرس', v: [[10, '١٠ ث'], [20, '٢٠ ث'], [30, '٣٠ ث'], [0, 'بلا وقت']] }], go: '❓ ابدأ' }, cfg => whoGame(cfg)); }
  function whoGame(cfg) {
    const g = xStage(WHO_BG), T = cfg.teams, n = T.length, K = cfg.opts.k, PTS = [40, 30, 20, 10], CC = ['#2dd4bf', '#4ade80', '#38bdf8', '#94a3b8'];
    const Q = GradedQueue(POOL.some(whoOk) ? whoOk : (q => q.o.length === 4), K), sc = T.map(() => 0), cnt = {}; T.forEach(t => t.pi = 0);
    g.add(`<div class="x-title st" style="${g.box(60, 16, 760, 120)}">من أنا؟<small>تابع التلميحات… واضغط جرس فريقك</small></div>`);
    const CL = PTS.map((p, i) => g.add(`<div class="x-clue" style="${g.box(60, 150 + i * 148, 760, 132)};--cc:${CC[i]}"><b class="pt">${AD(p)}<small>نقطة</small></b><span class="tx fitn">🔒 التلميح ${AD(i + 1)}</span></div>`));
    const NO = g.add(`<div class="x-msg" style="${g.box(930, 30, 560, 70)}"></div>`);
    const MY = g.add(`<div class="x-myst" style="${g.box(960, 110, 500, 500)}"><div class="q">؟</div><div class="a"><small>أنا…</small><b class="fitn"></b><p></p></div></div>`);
    const CTL = g.add(`<div class="x-ctl" style="${g.box(880, 625, 660, 100)}"></div>`);
    const BW = 1480 / n, BZ = T.map((t, i) => g.add(`<button class="x-buz" style="${g.box(60 + (n - 1 - i) * BW + 8, 755, BW - 16, 115)};--tc:${t.col}"><span class="bl">🔔</span><b>${t.ic} ${esc(t.name)}</b><span class="tsc">٠</span></button>`));
    let ci = 0, q = null, lvl = 0, locked = new Set(), done = false, busy = false, two = null;
    const ans = () => String(q.o[q.a]).trim();
    function clueText(k) {
      if (k === 0) return q.q.trim();
      if (k === 1) { const a = ans(), w = a.split(/\s+/).length, L = a.replace(/[\sً-ْــ.\-()]/g, '').length, al = /^ال/.test(a) && a.length > 3, f = al ? a[2] : a[0];
        return `إجابتي ${w === 1 ? 'كلمة واحدة' : w === 2 ? 'كلمتان' : AD(w) + ' كلمات'} من ${AD(L)} ${L >= 3 && L <= 10 ? 'أحرف' : 'حرفًا'}، ${al ? 'وبعد «ال» يأتي' : 'تبدأ بـ'} حرف «${f}»`; }
      if (k === 2) return 'أنا أحد هؤلاء: ' + q.o.map(esc).join(' · ');
      return 'بقي احتمالان فقط: ' + two.map(j => esc(q.o[j])).join(' أو ');
    }
    function showClue(k) {
      lvl = k; if (k === 3 && !two) two = shuffle([q.a, shuffle([0, 1, 2, 3].filter(j => j !== q.a))[0]]);
      CL.forEach((c, i) => { c.classList.toggle('on', i <= k); c.classList.toggle('cur', i === k); if (i <= k) { const tx = $('.tx', c); if (i === k) { tx.innerHTML = i >= 2 ? clueText(i) : esc(clueText(i)); delete tx.dataset.fs0; } } });
      SFX.flip(); fitAll(); ctl();
    }
    function ctl() {
      if (done) { CTL.innerHTML = `<button class="tg-btn g" id="nx">${ci + 1 >= K ? '🏁 النتيجة' : 'البطاقة التالية ←'}</button>`; $('#nx', CTL).onclick = () => { ci++; card(); }; return; }
      CTL.innerHTML = `${lvl < 3 ? `<button class="tg-btn b" id="nc">💡 التلميح التالي (${AD(PTS[lvl + 1])})</button>` : ''}<button class="tg-btn" id="rv">👁 اكشف الإجابة</button>`;
      const nc = $('#nc', CTL); if (nc) nc.onclick = () => { if (!busy) showClue(lvl + 1); }; $('#rv', CTL).onclick = () => { if (!busy) reveal(-1); };
    }
    function buzzUI() { BZ.forEach((b, i) => { b.classList.toggle('off', done || locked.has(i)); setScore(b, AD(sc[i])); }); }
    async function buzz(i) {
      if (done || busy || locked.has(i)) return; busy = true; const t = T[i], p = xPl(t), val = PTS[lvl];
      AU.chord([1047, 1319], .5, { type: 'triangle', vol: .14 }); BZ[i].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 400 });
      const opt = lvl >= 3 ? two : [0, 1, 2, 3], qq = { q: `من أنا؟ — الإجابة الآن بـ ${AD(val)} نقطة`, o: opt.map(j => q.o[j]), a: opt.indexOf(q.a), ex: q.ex };
      const r = await tgAsk(g, { q: qq, col: t.col, team: t.name, player: p, time: cfg.opts.time, hideAns: true, next: 'متابعة ←' });
      busy = false;
      if (r.ok) { sc[i] += val; cnt[p] = (cnt[p] || 0) + 1; Q.result(q, true); reveal(i, val); }
      else { locked.add(i); buzzUI(); if (locked.size >= n) reveal(-1); }
    }
    BZ.forEach((b, i) => b.onclick = () => buzz(i));
    function reveal(w, val) {
      done = true; MY.classList.add('rev'); $('.a b', MY).textContent = ans(); $('.a p', MY).textContent = w >= 0 ? `✔ ${T[w].name} +${AD(val)}` + (q.ex ? ' — ' + q.ex : '') : (q.ex || 'لم يعرفني أحد هذه المرة!');
      $('.a p', MY).style.color = w >= 0 ? T[w].col : '#cbd5e1'; delete $('.a b', MY).dataset.fs0;
      if (w >= 0) { SFX.ok(); confetti(90, 1600); } else { SFX.groan(); if (locked.size) Q.result(q, false); }
      buzzUI(); ctl(); fitAll();
    }
    function card() {
      if (ci >= K) return finish();
      q = Q.next(); lvl = 0; locked = new Set(); done = false; two = null; MY.classList.remove('rev');
      NO.textContent = `البطاقة ${AD(ci + 1)} من ${AD(K)} · ${LVL(K > 1 ? ci / (K - 1) : 0)[0]}`;
      CL.forEach((c, i) => { $('.tx', c).textContent = '🔒 التلميح ' + AD(i + 1); });
      buzzUI(); showClue(0);
    }
    function finish() { Q.done(); const mx = Math.max(0, ...Object.values(cnt)), stars = mx ? Object.keys(cnt).filter(k => cnt[k] === mx) : [];
      x4End(g, { rows: T.map((t, i) => ({ t, v: sc[i], txt: AD(sc[i]) + ' نقطة' })), extra: stars.length ? `<div class="star">🔬 عالِم الحصة: <b>${stars.map(esc).join('، ')}</b></div>` : '', again: () => whoGame(cfg), setup: whoami }); }
    card();
  }

  /* ---------- ٣) السلّم والثعبان العلمي ---------- */
  const SL_BG = 'radial-gradient(ellipse at 65% 50%,#0d2b66,#050b22 60%,#02030c)';
  const SL_LAD = [[4, 15], [9, 31], [21, 42], [28, 36]], SL_SNK = [[17, 6], [34, 14], [45, 25], [49, 30]];
  function snakes() { x4Setup({ icon: '🐍', title: 'السلّم والثعبان العلمي', sub: 'أجب صحيحًا لترمي النرد. السلّم سؤال صعب يرفعك، والثعبان سؤال تصحّح فيه المفهوم لتنجو من النزول', bg: SL_BG, ns: [2, 3, 4], defaults: { time: 30 }, options: [{ k: 'time', label: 'زمن السؤال', v: [[20, '٢٠ ث'], [30, '٣٠ ث'], [45, '٤٥ ث'], [0, 'بلا وقت']] }], go: '🎲 ابدأ اللعب' }, cfg => slGame(cfg)); }
  function slGame(cfg) {
    const g = xStage(SL_BG), T = cfg.teams, n = T.length, BX = 570, BY = 140, CZ = 98, cnt = {}; T.forEach(t => t.pi = 0);
    const QN = Queue(), stq = qStat(), byD = POOL.slice().sort((a, b) => qDiff(b, stq) - qDiff(a, stq));
    let hardL = shuffle(byD.slice(0, Math.max(4, Math.ceil(byD.length * .4)))), negL = shuffle(POOL.filter(q => DIF_NEG.test(normA(q.q)))); if (negL.length < 3) negL = shuffle(byD.slice(0, Math.max(4, Math.ceil(byD.length * .5))));
    let hi = 0, ni = 0; const hardQ = () => mixQ(hardL[hi++ % hardL.length]), negQ = () => mixQ(negL[ni++ % negL.length]);
    const cxy = k => { k = clamp(k, 1, 50); const r = Math.floor((k - 1) / 10), c = (k - 1) % 10, cr = r % 2 === 0 ? c : 9 - c; return [BX + (9 - cr) * CZ + CZ / 2, BY + (4 - r) * CZ + CZ / 2]; };
    const OFF = [[-22, -20], [22, -20], [-22, 22], [22, 22]], pos = T.map(() => 0), PX = T.map((_, i) => [1577, 400 + i * 50]);
    const TGT = PX.map(p => p.slice());
    g.add(`<div class="x-title st" style="${g.box(30, 14, 520, 110)};font-size:3.2em">السلّم والثعبان<small>سلالم DNA وثعابين المفاهيم الخاطئة</small></div>`);
    const SL = T.map((t, i) => g.add(`<div class="x-sl" style="${g.box(40, 150 + i * 105, 490, 88)};--tc:${t.col}"><i>${t.ic}</i><b>${esc(t.name)}</b><span>الخانة ٠</span></div>`));
    const MSG = g.add(`<div class="x-msg" style="${g.box(40, 150 + n * 105 + 10, 490, 110)}"></div>`);
    g.add(`<div class="x-leg" style="${g.box(570, 660, 980, 80)}"><span>🧬 <b>السلّم</b> = سؤال صعب يرفعك</span><span>🐍 <b class="r">الثعبان</b> = صحّح المفهوم لتنجو</span><span>🎲 ارمِ <b class="g">النرد</b> بعد الإجابة الصحيحة</span></div>`);
    let die = { v: 1, rot: 0, roll: false, x: 280, y: 790, s: 120 }, turn = 0, over = false;
    const ui = cur => SL.forEach((e, i) => { e.classList.toggle('on', i === cur); $('span', e).textContent = 'الخانة ' + AD(pos[i]); });
    const say = t => { MSG.innerHTML = '<span>' + t + '</span>'; };
    function drawDNA(c, a, b, t) {
      const [x1, y1] = cxy(a), [x2, y2] = cxy(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, N = Math.max(3, Math.round(L / 55));
      for (let s = 0; s < 2; s++) { c.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60, o = Math.sin(u * Math.PI * N + t * 1.5 + s * Math.PI) * 13; c.lineTo(x1 + dx * u + nx * o, y1 + dy * u + ny * o); } c.strokeStyle = s ? '#a78bfa' : '#38bdf8'; c.lineWidth = 5; c.shadowColor = c.strokeStyle; c.shadowBlur = 10; c.stroke(); }
      c.shadowBlur = 0; for (let k = 1; k < N * 2; k++) { const u = k / (N * 2), o = Math.sin(u * Math.PI * N + t * 1.5) * 13; c.beginPath(); c.moveTo(x1 + dx * u + nx * o, y1 + dy * u + ny * o); c.lineTo(x1 + dx * u - nx * o, y1 + dy * u - ny * o); c.strokeStyle = 'rgba(224,242,254,.8)'; c.lineWidth = 2.5; c.stroke(); }
    }
    function drawSnake(c, a, b, t) {
      const [x1, y1] = cxy(a), [x2, y2] = cxy(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, W = Math.max(2, Math.round(L / 90)), P = [];
      for (let k = 0; k <= 50; k++) { const u = k / 50, o = Math.sin(u * Math.PI * W + t * 2) * 20 * Math.sin(u * Math.PI * .9 + .1); P.push([x1 + dx * u + nx * o, y1 + dy * u + ny * o, u]); }
      for (let k = 1; k < P.length; k++) { c.beginPath(); c.moveTo(P[k - 1][0], P[k - 1][1]); c.lineTo(P[k][0], P[k][1]); c.lineWidth = 16 - P[k][2] * 11; c.lineCap = 'round'; c.strokeStyle = k % 6 < 3 ? '#dc2626' : '#b91c1c'; c.stroke(); }
      c.fillStyle = '#ef4444'; c.beginPath(); c.ellipse(x1, y1, 17, 13, Math.atan2(dy, dx) + Math.PI, 0, 7); c.fill(); c.fillStyle = '#fff'; [-6, 6].forEach(e => { c.beginPath(); c.arc(x1 - nx * e - dx / L * 5, y1 - ny * e - dy / L * 5, 3.2, 0, 7); c.fill(); });
      c.strokeStyle = '#fde047'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1 - dx / L * 16, y1 - dy / L * 16); c.lineTo(x1 - dx / L * (24 + Math.sin(t * 9) * 3), y1 - dy / L * (24 + Math.sin(t * 9) * 3)); c.stroke();
    }
    function drawDie(c, t) {
      const { x, y, s } = die, v = die.roll ? 1 + Math.floor(t * 18) % 6 : die.v, a = die.roll ? Math.sin(t * 25) * .35 : 0;
      c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(56,189,248,.6)'; c.shadowBlur = 24; c.fillStyle = '#f8fafc'; c.beginPath(); if (c.roundRect) c.roundRect(-s / 2, -s / 2, s, s, 22); else c.rect(-s / 2, -s / 2, s, s); c.fill(); c.shadowBlur = 0;
      const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
      c.fillStyle = '#0f172a'; P.forEach(([px, py]) => { c.beginPath(); c.arc(px * s * .27, py * s * .27, s * .085, 0, 7); c.fill(); }); c.restore();
    }
    g.loop((c, dt, t) => {
      for (let k = 1; k <= 50; k++) { const [x, y] = cxy(k), r = Math.floor((k - 1) / 10); c.fillStyle = k === 50 ? '#78350f' : (k + r) % 2 ? '#10295e' : '#0c2050'; c.fillRect(x - CZ / 2 + 1.5, y - CZ / 2 + 1.5, CZ - 3, CZ - 3);
        c.strokeStyle = 'rgba(56,189,248,.35)'; c.lineWidth = 1.5; c.strokeRect(x - CZ / 2 + 1.5, y - CZ / 2 + 1.5, CZ - 3, CZ - 3); c.fillStyle = k === 50 ? '#fde68a' : 'rgba(186,230,253,.85)'; c.font = "700 22px 'Readex Pro',sans-serif"; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(AD(k), x + CZ / 2 - 8, y - CZ / 2 + 6);
        if (k === 50) { c.font = '34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🏁', x, y + 10); } }
      c.strokeStyle = 'rgba(56,189,248,.8)'; c.lineWidth = 3; c.strokeRect(BX, BY, CZ * 10, CZ * 5);
      SL_LAD.forEach(([a, b]) => drawDNA(c, a, b, t)); SL_SNK.forEach(([a, b]) => drawSnake(c, a, b, t));
      T.forEach((tm, i) => { const p = PX[i], q = TGT[i]; p[0] = lerp(p[0], q[0], Math.min(1, dt * 12)); p[1] = lerp(p[1], q[1], Math.min(1, dt * 12));
        c.save(); c.shadowColor = tm.col; c.shadowBlur = i === turn % n && !over ? 22 : 8; c.fillStyle = tm.col; c.beginPath(); c.arc(p[0], p[1], 19, 0, 7); c.fill(); c.shadowBlur = 0; c.lineWidth = 3.5; c.strokeStyle = '#fff'; c.stroke();
        c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tm.ic, p[0], p[1] + 1); c.restore(); });
      drawDie(c, t);
    });
    const place = (i, k) => { if (k <= 0) return; const [x, y] = cxy(k); TGT[i] = [x + OFF[i][0], y + OFF[i][1] + 8]; };
    async function roll() { die.roll = true; for (let k = 0; k < 8; k++) { SFX.tick(); await wait(110); } die.roll = false; die.v = 1 + Math.floor(Math.random() * 6); AU.tone(220, .2, { to: 90, vol: .4 }); return die.v; }
    async function walk(i, to) { while (pos[i] < to) { pos[i]++; place(i, pos[i]); AU.tone(500 + pos[i] * 9, .1, { type: 'triangle', vol: .12 }); ui(turn % n); await wait(260); } }
    async function jump(i, to, up) { if (up) { AU.chord([523, 659, 784, 1047], .5, { type: 'triangle', vol: .13, arp: .08 }); } else { AU.tone(700, .9, { to: 120, type: 'sawtooth', lp: 1500, vol: .1 }); g.shake(.5); } pos[i] = to; place(i, to); ui(turn % n); await wait(800); }
    async function play() {
      while (!over) {
        const i = turn % n, t = T[i]; ui(i); const p = xPl(t); say(`الدور على <b style="color:${t.col}">${esc(t.name)}</b> — يجيب ${esc(p)}`);
        await tgBanner(g, { col: t.col, title: 'الدور على ' + t.name + ' · الخانة ' + AD(pos[i]), player: p });
        const r = await tgAsk(g, { q: QN.next(), col: t.col, team: t.name, player: p, time: cfg.opts.time });
        if (r.ok) { cnt[p] = (cnt[p] || 0) + 1; say('🎲 ارمِ النرد…'); await wait(350); const dv = await roll(); say(`🎲 النرد: <b>${AD(dv)}</b>`); const to = Math.min(50, pos[i] + dv); await walk(i, to);
          if (pos[i] < 50) { const L = SL_LAD.find(l => l[0] === pos[i]), S = SL_SNK.find(s => s[0] === pos[i]);
            if (L) { say(`🧬 سلّم! أجب عن سؤال صعب لتصعد إلى الخانة ${AD(L[1])}`); await tgBanner(g, { col: '#38bdf8', title: `🧬 سلّم! سؤال صعب يرفعك إلى ${AD(L[1])}`, player: p });
              const r2 = await tgAsk(g, { q: hardQ(), col: t.col, team: t.name + ' · سؤال السلّم', player: p, time: cfg.opts.time }); if (r2.ok) { cnt[p]++; await jump(i, L[1], true); say(`⬆ صعد ${esc(t.name)} إلى ${AD(L[1])}`); } else say('لم يصعد هذه المرة'); }
            else if (S) { say(`🐍 ثعبان! صحّح المفهوم لتنجو من النزول إلى ${AD(S[1])}`); await tgBanner(g, { col: '#ef4444', title: `🐍 ثعبان! صحّح المفهوم لتنجو من النزول إلى ${AD(S[1])}`, player: p });
              const r2 = await tgAsk(g, { q: negQ(), col: t.col, team: t.name + ' · سؤال الثعبان', player: p, time: cfg.opts.time }); if (r2.ok) { cnt[p]++; SFX.cheer(); say('🛡 نجا الفريق من الثعبان!'); } else { await jump(i, S[1], false); say(`⬇ نزل ${esc(t.name)} إلى ${AD(S[1])}`); } } }
          if (pos[i] >= 50) { over = true; return finish(i); }
        } else say('لم يتحرك الفريق هذه المرة');
        turn++; await wait(500);
      }
    }
    function finish(w) { QN.done(); const mx = Math.max(0, ...Object.values(cnt)), stars = mx ? Object.keys(cnt).filter(k => cnt[k] === mx) : [];
      x4End(g, { emoji: '🏁', title: 'وصل ' + esc(T[w].name) + ' إلى خط النهاية!', rows: T.map((t, i) => ({ t, v: i === w ? 99 : pos[i], txt: 'الخانة ' + AD(pos[i]) })), extra: stars.length ? `<div class="star">🔬 عالِم الحصة: <b>${stars.map(esc).join('، ')}</b> — ${AD(mx)} إجابات صحيحة</div>` : '', again: () => slGame(cfg), setup: snakes }); }
    ui(0); play();
  }

  /* ---------- ٤) الهروب من المختبر ---------- */
  const ESC_BG = 'linear-gradient(90deg,#050d24 0%,#081633 50%,#030817 100%)';
  const LOCKS = [['المجهر', '🔬'], ['الخزانة', '🗄️'], ['الثلاجة', '🧊'], ['باب الخروج', '🚪']];
  function escapeLab() { x4Setup({ icon: '🚪', title: 'الهروب من المختبر', sub: 'أربعة أقفال متتالية تزداد صعوبة: رقم كل إجابة صحيحة هو رقم من الرمز السري للقفل — اهربوا قبل نفاد الوقت', bg: 'radial-gradient(circle at 30% 30%,#0e3a5c,#030817 70%)', ns: [1, 2, 3, 4], n0: 1, defaults: { min: 10 }, options: [{ k: 'min', label: 'الوقت لكل فريق', v: [[6, '٦ دقائق'], [8, '٨ دقائق'], [10, '١٠ دقائق'], [15, '١٥ دقيقة']] }], go: '🔦 ادخلوا المختبر' }, cfg => escGame(cfg, 0, [])); }
  function escGame(cfg, ti, results) {
    const g = xStage(ESC_BG), T = cfg.teams, team = T[ti], Q = GradedQueue(q => q.o.length === 4, 12), QS = Array.from({ length: Q.n }, () => Q.next());
    const per = Math.max(1, Math.floor(QS.length / 4)), NL = Math.min(4, Math.ceil(QS.length / per) || 1);
    let L = 0, k = 0, sel = [], gone = {}, who = {}, left = cfg.opts.min * 60, endT = 0, over = false, opened = [false, false, false, false], missed = new Set(), glow = 0, hold = false;
    const qOf = (l, j) => QS[Math.min(QS.length - 1, l * per + j)], cnt = l => l === NL - 1 ? Math.max(1, QS.length - l * per) : per;
    g.add(`<div class="x-title st" style="${g.box(830, 14, 740, 100)};font-size:3.4em">الهروب من المختبر<small style="color:${team.col}">${team.ic} ${esc(team.name)}${T.length > 1 ? ` · الفريق ${AD(ti + 1)} من ${AD(T.length)}` : ''}</small></div>`);
    const STP = g.add(`<div class="x-pan x-steps" style="${g.box(830, 125, 740, 125)}">${LOCKS.slice(0, NL).map(([nm, ic], i) => `<div><i>${ic}</i>${AD(i + 1)}. ${nm}</div>`).join('')}</div>`);
    const RQ = g.add(`<div class="x-pan x-rq" style="${g.box(830, 262, 740, 395)}"><div class="h"><span class="lh"></span><span class="pl"></span></div><div class="qq fitn"></div><div class="x-opts"></div></div>`);
    const CODE = g.add(`<div class="x-pan" style="${g.box(830, 668, 430, 120)};display:flex;flex-direction:column;justify-content:center;padding:.4em"><div style="text-align:center;color:#7dd3fc;font-family:'Readex Pro';font-size:1.25em">🔐 الرمز السري</div><div class="x-code"></div></div>`);
    const BT = g.add(`<div class="x-ctl" style="${g.box(1265, 664, 310, 128)};flex-direction:column;gap:0"><button class="tg-btn g" id="op">🔓 افتح القفل</button><button class="tg-btn b" id="hn">💡 تلميح (−٣٠ ث)</button></div>`);
    const TM = g.add(`<div class="x-tm" style="${g.box(830, 800, 330, 90)}"><small>الوقت</small><b></b></div>`);
    const MSG = g.add(`<div class="x-msg" style="${g.box(1170, 800, 400, 90)}"></div>`);
    const say = (t, c) => { MSG.innerHTML = '<span>' + t + '</span>'; MSG.style.color = c || '#e2e8f0'; };
    const steps = () => $$('div', STP).forEach((d, i) => { d.className = opened[i] ? 'ok' : i === L ? 'cur' : ''; $('i', d).textContent = opened[i] ? '✔' : LOCKS[i][1]; });
    function render() {
      const q = qOf(L, k), key = L + '-' + k; if (!who[key]) who[key] = xPl(team);
      $('.lh', RQ).textContent = `لغز القفل ${AD(L + 1)}: ${LOCKS[L][0]} — اللغز ${AD(k + 1)} من ${AD(cnt(L))}`; $('.pl', RQ).textContent = '👤 يجيب: ' + who[key];
      const qq = $('.qq', RQ); qq.textContent = q.q; delete qq.dataset.fs0;
      $('.x-opts', RQ).innerHTML = q.o.map((o, j) => `<button data-j="${j}" class="${sel[k] === j + 1 ? 'sel' : ''}${gone[key] && gone[key].includes(j) ? ' gone' : ''}"><b>${AD(j + 1)}</b><span>${esc(o)}</span></button>`).join('');
      $$('.x-opts button', RQ).forEach(b => b.onclick = () => pick(+b.dataset.j));
      $('.x-code', CODE).classList.remove('bad'); $('.x-code', CODE).innerHTML = Array.from({ length: cnt(L) }, (_, m) => `<button data-m="${m}" class="${m === k ? 'cur' : ''}">${sel[m] ? AD(sel[m]) : ''}<small>لغز ${AD(m + 1)}</small></button>`).join('');
      $$('.x-code button', CODE).forEach(b => b.onclick = () => { if (over) return; k = +b.dataset.m; SFX.click(); render(); });
      steps(); fitAll();
    }
    function pick(j) { if (over || hold) return; sel[k] = j + 1; SFX.click(); render(); if (k < cnt(L) - 1) { hold = true; later(() => { hold = false; k++; render(); }, 380); } else say('اكتمل الرمز؟ اضغطوا «افتح القفل»', '#fde68a'); }
    function penal(s, why) { endT -= s * 1000; say(why + ` (−${AD(s)} ث)`, '#fca5a5'); g.shake(.3); }
    $('#hn', BT).onclick = () => { if (over) return; const q = qOf(L, k), key = L + '-' + k; if (gone[key]) return say('استُخدم التلميح في هذا اللغز', '#fde68a');
      gone[key] = shuffle([0, 1, 2, 3].filter(j => j !== q.a && sel[k] !== j + 1)).slice(0, 2); if (gone[key].includes((sel[k] || 0) - 1)) sel[k] = 0; penal(30, '💡 حُذف خياران خاطئان'); SFX.flip(); render(); };
    $('#op', BT).onclick = () => {
      if (over || hold) return; const m = cnt(L); if (sel.filter(Boolean).length < m || sel.slice(0, m).some(v => !v)) return say('أكملوا ألغاز هذا القفل أولًا', '#fde68a');
      let ok = 0; for (let j = 0; j < m; j++) { const q = qOf(L, j); if (sel[j] === q.a + 1) ok++; else if (!missed.has(L + '-' + j)) { missed.add(L + '-' + j); Q.result(q, false); } }
      if (ok === m) { for (let j = 0; j < m; j++) if (!missed.has(L + '-' + j)) Q.result(qOf(L, j), true); opened[L] = true; glow = 1; SFX.ok(); AU.noise(.4, { f: 3000, vol: .15 }); say(`🔓 فُتح قفل ${LOCKS[L][0]}!`, '#86efac');
        L++; k = 0; sel = []; if (L >= NL) return finish(true); confetti(70, 1400); hold = true; later(() => { hold = false; render(); }, 900); steps(); }
      else { const c = $('.x-code', CODE); c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); SFX.no(); penal(30, `🔒 رمز خاطئ — ${ok === 0 ? 'لا رقم صحيح' : ok === 1 ? 'رقم واحد صحيح' : ok === 2 ? 'رقمان صحيحان' : AD(ok) + ' أرقام صحيحة'}`); }
    };
    /* المشهد: مختبر مظلم بأربعة أهداف (المجهر · الخزانة · الثلاجة · باب الخروج) */
    const OBJ = [[70, 520, 150, 150], [270, 300, 160, 420], [450, 340, 150, 380], [630, 250, 150, 500]];
    g.loop((c, dt, t) => {
      glow = Math.max(0, glow - dt * .8);
      let gr = c.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#071430'); gr.addColorStop(.72, '#0a1a3c'); gr.addColorStop(.72, '#050c20'); gr.addColorStop(1, '#02060f'); c.fillStyle = gr; c.fillRect(0, 0, 810, 900);
      c.fillStyle = 'rgba(186,230,253,.9)'; c.fillRect(220, 40, 380, 10); c.fillStyle = 'rgba(125,211,252,.08)'; c.beginPath(); c.moveTo(220, 50); c.lineTo(600, 50); c.lineTo(720, 650); c.lineTo(100, 650); c.fill();
      c.fillStyle = '#0b1733'; c.fillRect(20, 640, 240, 26); c.fillRect(36, 666, 16, 100); c.fillRect(226, 666, 16, 100);
      OBJ.forEach(([x, y, w, h], i) => { const cur = i === L && !over, ok = opened[i];
        c.save(); if (cur) { c.shadowColor = '#38bdf8'; c.shadowBlur = 28 + Math.sin(t * 4) * 10; } if (ok) { c.shadowColor = '#22c55e'; c.shadowBlur = 24; }
        if (i === 0) { c.fillStyle = '#94a3b8'; c.fillRect(x + 40, y + 120, 80, 18); c.fillRect(x + 70, y + 40, 16, 85); c.save(); c.translate(x + 85, y + 40); c.rotate(-.5); c.fillStyle = '#cbd5e1'; c.fillRect(-10, -60, 22, 70); c.restore(); c.fillStyle = '#475569'; c.fillRect(x + 55, y + 95, 50, 10); }
        else if (i === 1) { c.fillStyle = '#13244a'; c.fillRect(x, y, w, h); c.strokeStyle = '#2b4a80'; c.lineWidth = 4; c.strokeRect(x, y, w, h); c.fillStyle = 'rgba(56,189,248,.12)'; c.fillRect(x + 10, y + 12, w / 2 - 15, h * .55); c.fillRect(x + w / 2 + 5, y + 12, w / 2 - 15, h * .55); for (let s = 1; s < 4; s++) { c.fillStyle = '#2b4a80'; c.fillRect(x + 10, y + 12 + s * h * .55 / 4, w - 20, 3); } c.fillStyle = '#64748b'; c.fillRect(x + w / 2 - 12, y + h * .4, 6, 30); c.fillRect(x + w / 2 + 6, y + h * .4, 6, 30); }
        else if (i === 2) { c.fillStyle = '#0f1d3d'; c.fillRect(x, y, w, h); const lg = c.createLinearGradient(x, y, x, y + h); lg.addColorStop(0, 'rgba(56,189,248,.55)'); lg.addColorStop(1, 'rgba(14,116,144,.35)'); c.fillStyle = lg; c.fillRect(x + 12, y + 14, w - 24, h - 70); for (let s = 1; s < 5; s++) { c.fillStyle = 'rgba(224,242,254,.6)'; c.fillRect(x + 14, y + 14 + s * (h - 70) / 5, w - 28, 3); for (let b = 0; b < 4; b++) { c.fillStyle = b % 2 ? '#f87171' : '#60a5fa'; c.fillRect(x + 22 + b * 28, y + 14 + s * (h - 70) / 5 - 26, 9, 24); } } c.fillStyle = '#0b1530'; c.fillRect(x + w - 30, y + 40, 18, 34); c.fillStyle = ok ? '#22c55e' : '#ef4444'; c.beginPath(); c.arc(x + w - 21, y + 48, 4, 0, 7); c.fill(); }
        else { c.fillStyle = '#101d3a'; c.fillRect(x, y, w, h); c.strokeStyle = '#2b4a80'; c.lineWidth = 6; c.strokeRect(x, y, w, h); if (ok) { c.fillStyle = 'rgba(253,230,138,.85)'; c.fillRect(x + 8, y + 8, w - 16, h - 16); } c.fillStyle = 'rgba(56,189,248,.25)'; c.fillRect(x + w / 2 - 15, y + 60, 30, 110); c.fillStyle = '#64748b'; c.fillRect(x + 18, y + h * .55, w - 36, 10);
          c.fillStyle = '#064e3b'; c.fillRect(x + 10, y - 70, w - 20, 46); c.fillStyle = '#4ade80'; c.font = "700 30px 'Readex Pro',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('خروج', x + w / 2, y - 46); }
        c.restore();
        c.font = "700 22px 'Readex Pro',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ok ? '#4ade80' : cur ? '#7dd3fc' : '#64748b'; c.fillText((ok ? '✔ ' : '🔒 ') + LOCKS[i][0], x + w / 2, Math.min(y + h + 30, 880)); });
      if (glow > 0) { c.fillStyle = `rgba(34,197,94,${glow * .25})`; c.fillRect(0, 0, 810, 900); }
      if (!over) { const lf = (endT - performance.now()) / 1000; $('b', TM).textContent = MMSS(lf); TM.classList.toggle('low', lf < 60); if (lf <= 0) finish(false); }
    });
    let lastTick = -1; const tk = setInterval(() => { if (!TM.isConnected || over) return clearInterval(tk); const lf = Math.ceil((endT - performance.now()) / 1000); if (lf <= 10 && lf > 0 && lf !== lastTick) { lastTick = lf; SFX.tick(); } }, 200); TIMERS.push(tk);
    function finish(esc_) {
      if (over) return; over = true; const lf = Math.max(0, (endT - performance.now()) / 1000); $('b', TM).textContent = MMSS(lf); Q.done(); steps();
      const nOpen = opened.filter(Boolean).length; results.push({ t: team, v: nOpen * 100000 + Math.round(lf), locks: nOpen, lf });
      if (esc_) { SFX.win(); SFX.cheer(true); confetti(200); } else { SFX.groan(); }
      const next = ti + 1 < T.length;
      const e = document.createElement('div'); e.className = 'tg-end'; e.innerHTML = `<div class="pop"><div style="font-size:3.6em">${esc_ ? '🎉' : '⏰'}</div><h2>${esc_ ? 'هرب ' + esc(team.name) + ' من المختبر!' : 'انتهى الوقت!'}</h2>
        <p style="font-size:1.6em;margin:.3em 0">${esc_ ? 'الوقت المتبقي: <b style="color:#fde68a">' + MMSS(lf) + '</b>' : 'فتحتم ' + AD(nOpen) + ' من ' + AD(NL) + ' أقفال'}</p>
        ${next ? `<button class="tg-btn g" data-k="n">▶ دور ${esc(T[ti + 1].name)}</button>` : `<button class="tg-btn g" data-k="r">${T.length > 1 ? '🏆 الترتيب النهائي' : '✔ إنهاء'}</button>`}</div>`;
      g.top.appendChild(e);
      const nb = $('[data-k=n]', e); if (nb) nb.onclick = () => escGame(cfg, ti + 1, results);
      const rb = $('[data-k=r]', e); if (rb) rb.onclick = () => { e.remove(); x4End(g, { emoji: '🚪', title: T.length > 1 ? 'ترتيب الهروب من المختبر' : (esc_ ? 'أحسنتم! نجحتم في الهروب' : 'حاولوا مرة أخرى!'), rows: results.map(r => ({ t: r.t, v: r.v, txt: `${AD(r.locks)} أقفال · ${MMSS(r.lf)}` })), again: () => escGame(cfg, 0, []), setup: escapeLab }); };
    }
    endT = performance.now() + left * 1000; render(); say('حلّوا الألغاز: رقم الإجابة الصحيحة هو رقم الرمز', '#7dd3fc');
  }

  const HUB = [['volcano', 'ثوران البركان', 'tg-volcano-t.webp', 'كل إجابة صحيحة تُثير البركان', 1], ['magnet', 'قوة المغناطيس', 'tg-magnet-t.webp', 'اجذب أكبر عدد من القطع', 1], ['planets', 'رحلة إلى الكواكب', 'tg-planets-t.webp', 'سباق الصواريخ بين الكواكب', 1], ['bell', 'جرس العالِم', 'tg-bell-t.webp', 'لوحة تحدٍّ بدروس الفصل', 1],
    ['pen', 'ركلات الترجيح بالأسماء', 'tg-pen-t.webp', 'كل طالب يجيب ثم يسدد', 0], ['hex', 'خلية الحروف', '🔤|linear-gradient(135deg,#2563eb,#16a34a)', 'صِل ضفتي اللوحة بخلايا فريقك', 0], ['mm', 'من سيربح التحدي', 'tg-mm-t.webp', '١٥ سؤالًا وسلّم الجوائز', 0],
    ['auction', 'المزاد العلمي', '🔨|radial-gradient(circle at 50% 70%,#1e40af,#020617)', 'زايد على السؤال قبل أن تراه', 1], ['escape', 'الهروب من المختبر', '🚪|linear-gradient(135deg,#020617,#0e7490)', 'أربعة أقفال ورمز سري ووقت ينفد', 1], ['who', 'من أنا؟', '❓|radial-gradient(circle,#1d4ed8,#0b1033)', 'تلميحات تقلّ نقاطها: ٤٠ · ٣٠ · ٢٠ · ١٠', 1], ['snakes', 'السلّم والثعبان العلمي', '🐍|linear-gradient(135deg,#7f1d1d,#1e3a8a)', 'سلالم DNA وثعابين المفاهيم', 1]];
  const GAMES = () => ({ pen: penalty, hex: hexGame, mm: millionaire, volcano, magnet, planets, bell, auction, escape: escapeLab, who: whoami, snakes });
  function hub() {
    mount(); tgCss(); RET = null;
    ROOT.innerHTML = `<div class="hb"><h1>🧪 ساحة العلماء</h1><p class="sub">ألعاب الفرق بأسماء الطلاب — ${esc(G.lesson.title)}</p><button class="hb-r">🎲 اختر لعبة عشوائيًا</button>
      <div class="hb-g">${HUB.map(([k, t, im, d, nw]) => { const [e, bg] = im.split('|'); return `<button class="hb-c" data-k="${k}">${nw ? '<i class="new">جديد</i>' : ''}${bg ? `<div class="em" style="background:${bg}">${e}</div>` : `<img src="../img/${im}" alt="">`}<span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`; }).join('')}</div></div>`;
    toolbar();
    const go = k => { AU.init(); SFX.whoosh(); RET = hub; GAMES()[k](); };
    $$('.hb-c', ROOT).forEach(b => b.onclick = () => go(b.dataset.k));
    let spin = 0; $('.hb-r', ROOT).onclick = () => { if (spin) return; spin = 1; AU.init(); const cs = $$('.hb-c', ROOT), tg = Math.floor(Math.random() * cs.length), steps = cs.length * 2 + tg; let k = 0;
      (function st() { cs.forEach(x => x.classList.remove('hl')); cs[k % cs.length].classList.add('hl'); SFX.tick(); if (k >= steps) { SFX.ok(); setTimeout(() => go(cs[tg].dataset.k), 700); return; } k++; setTimeout(st, 60 + Math.pow(k / steps, 3) * 380); })(); };
  }

  /* ---------------- نقطة الدخول ---------------- */
  window.PARTY = {
    async open(kind, game, back) {
      if (G !== game) POOL = null; G = game; BACK = back; mount(); ROOT.innerHTML = '<div class="pt-scr" style="color:#fff;font-family:Readex Pro;font-size:1.4em">⏳ تجهيز الأسئلة…</div>';
      await Promise.all([loadPool(), CS.loadAll()]); if (!POOL.length) { ROOT.innerHTML = '<div class="pt-scr" style="color:#fff">لا توجد أسئلة لهذا الدرس.</div>'; toolbar(); return; }
      if (kind === 'hub') return hub(); RET = null; ({ pen: penalty, hex: hexGame, mm: millionaire, volcano, magnet, planets, bell, auction, escape: escapeLab, who: whoami, snakes })[kind]();
    }
  };
})();
