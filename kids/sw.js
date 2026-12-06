/* علبة ألواني: يحفظ الصفحة والأصوات على الجهاز لتعمل دون إنترنت */
const CACHE='alwani-v1';
const SHELL=['./','index.html','voices.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('alwani-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin!==location.origin){ /* الخط من Google: يُحفظ بعد أول تحميل */
    if(/fonts\.(googleapis|gstatic)\.com/.test(u.host))e.respondWith(caches.open(CACHE).then(async c=>{const h=await c.match(req);if(h)return h;const r=await fetch(req).catch(()=>null);if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r||new Response('',{status:503})}));
    return}
  /* الأصوات: من الجهاز إن وُجدت، وإلا من الشبكة ثم تُحفظ */
  if(/\/assets\/narr\/kids\//.test(u.pathname)){e.respondWith(caches.open(CACHE).then(async c=>{const h=await c.match(req,{ignoreSearch:true});if(h)return h;
    const r=await fetch(req).catch(()=>null);if(r&&r.status===200)c.put(req,r.clone());return r||new Response('',{status:404})}));return}
  /* الصفحة وقائمة الأصوات: أحدث نسخة، وإن انقطع الاتصال فالمحفوظة */
  e.respondWith(caches.open(CACHE).then(async c=>{const r=await fetch(req,{cache:'no-cache'}).catch(()=>null);if(r&&r.ok){c.put(req,r.clone());return r}
    return (await c.match(req,{ignoreSearch:true}))||new Response('غير متصل',{status:503})}));
});
