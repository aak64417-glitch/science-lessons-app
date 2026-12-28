/* يحفظ التطبيق ودروسه على الجهاز ليعمل دون إنترنت، ويحدّثها عند توفر الاتصال */
const CACHE='science-app-v273';
const ASSETS='science-assets-v1'; /* صور وخطوط ومكتبات مشتركة بأسماء ثابتة المحتوى: تُحفظ مرة واحدة ولا تُحذف عند التحديث */
const SHELL=['./','index.html','catalog-v4.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
 'fonts/lalezar.woff2','fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2','fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2','fonts/ibm-plex-sans-arabic-latin-400-normal.woff2','fonts/ibm-plex-sans-arabic-latin-600-normal.woff2',
 'img/scene.webp','img/jabir.webp','img/g7.webp','img/g8.webp','img/g9.webp','img/flask.webp','img/books.webp',
 'pen.js','tools/kit.css','tools/kit.js','tools/gradeview.js','tools/fitguard.js','tools/kstd.js','tools/labx.js','tools/gq.js','tools/spot.js','tools/autozoom.js','tools/bold.css','tools/lessonplus.js','tools/cine.js','tools/cine/scenes.js','tools/cine/data.js','tools/cine/photo.js','tools/cine/photo-data.js', 'tools/realtex.js','tools/realmap.js','tools/boxpager.js','tools/slidegoal.js','tools/partlog.js','tools/namefix.js','tools/guide.js','tools/guide/g9c6l1.js','tools/guide/g9c6l2.js','tools/guide/g9c6l3.js','tools/autostrat.js','tools/s2std.js','tools/s2fit.css','tools/anim.js','tools/stratbanner.css','tools/goalcheck.js','tools/lessoncard.js','tools/modes.js','tools/games.js','img/t_lab.webp','img/t_activity.webp','img/t_contest.webp','img/t_assess.webp','img/t_video.webp','img/t_sheet.webp','img/t_extra.webp','img/t_game.webp','tools/arena.js','tools/strat8.js','tools/strat8-d1.js','tools/strat8-d2.js','tools/party.js','img/pk-stadium.webp','img/pk-keeper.webp','img/pk-ball.webp','img/tg-volcano.webp','img/tg-magnet.webp','img/tg-planets.webp','img/tg-bell.webp','img/tg-volcano-t.webp','img/tg-magnet-t.webp','img/tg-planets-t.webp','img/tg-bell-t.webp','img/tg-pen-t.webp','img/tg-mm-t.webp','tools/challenge-all.html','img/mm-challenge-studio.webp','img/mm-challenge-logo.webp','fonts/readex-pro-arabic-600.woff2','fonts/readex-pro-arabic-700.woff2','fonts/readex-pro-latin-700.woff2'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==ASSETS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())) });
/* حفظ الدروس للعمل دون إنترنت: ملفًا واحدًا كل مرة وبعد مهلة، حتى لا ينافس الدرس الذي يفتحه المستخدم */
let Q=[],busy=false;
async function drain(){ if(busy) return; busy=true; const c=await caches.open(CACHE); await new Promise(r=>setTimeout(r,8000));
  while(Q.length){ const u=Q.shift(); try{ if(!(await c.match(u,{ignoreSearch:true}))) await c.add(u) }catch(_){} await new Promise(r=>setTimeout(r,150)) } busy=false }
self.addEventListener('message',e=>{ if(e.data&&e.data.cache){ const seen=new Set(Q); e.data.cache.forEach(u=>{ if(!seen.has(u)) Q.push(u) }); drain() } });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||new URL(req.url).origin!==location.origin) return;
  const path=new URL(req.url).pathname;
  /* مقاطع الفيديو: تُترك للمتصفح مباشرة (طلبات تشغيل جزئية) */
  if(/\.mp4$/i.test(path)) return;
  /* الملفات المشتركة (assets): من الجهاز مباشرة، وتُحمَّل من الشبكة مرة واحدة فقط */
  if(/\/assets\//.test(path)&&!/\/assets\/narr\//.test(path)){ e.respondWith(caches.open(ASSETS).then(async c=>{ const hit=await c.match(req); if(hit) return hit;
    const r=await fetch(req).catch(()=>null); if(r&&r.ok) c.put(req,r.clone()); return r||new Response('',{status:503}) })); return; }
  /* الشرح الصوتي: من الجهاز فورًا إن وُجد، ويُحدَّث من الشبكة في الخلفية */
  if(/\/assets\/narr\//.test(path)){ e.respondWith(caches.open(CACHE).then(async c=>{ const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(new Request(req.url,{cache:'no-cache'})).then(r=>{ if(r&&r.status===200) c.put(req.url,r.clone()); else if(r&&r.status===404) c.delete(req.url,{ignoreSearch:true}); return r }).catch(()=>null);
    if(hit){ e.waitUntil(net); return hit } return (await net)||new Response('',{status:404}) })); return; }
  /* الفهرس والدروس والأدوات: أحدث نسخة من الشبكة، وإن تأخرت الشبكة أكثر من ثانيتين تُعرض النسخة المحفوظة فورًا */
  const fresh=/catalog(-v4)?\.json$|\/tools\/|\/lessons\/|\/sheets\/|\/cards\/|\/$|index\.html$|manifest\.webmanifest$|sw\.js$|pen\.js$/.test(path);
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(fresh?new Request(req,{cache:'no-cache'}):req).then(r=>{ if(r&&r.ok) c.put(req,r.clone()); return r }).catch(()=>null);
    if(fresh){ if(!hit){ const r=await net; return r||new Response('غير متصل',{status:503}) }
      const r=await Promise.race([net,new Promise(ok=>setTimeout(()=>ok(null),2000))]); return r||hit }
    return hit||(await net)||new Response('غير متاح دون اتصال',{status:503});
  }));
});
