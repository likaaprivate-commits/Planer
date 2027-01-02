// Сначала свежая версия из сети, без интернета - сохранённая копия.
// Папка ocr (чтение чеков) большая и не меняется: один раз скачали и дальше берём свою копию.
const C='moy-den-1',O='ocr-1',FILES=['./','manifest.json','icon.png?v=2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/ocr/')){e.respondWith((async()=>{
    const c=await caches.open(O),old=await c.match(u.pathname);if(old)return old;
    const r=await fetch(e.request);if(r.status===200)try{await c.put(u.pathname,r.clone())}catch(_){}return r;
  })());return}
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(e.request).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!old)return net;
    net.catch(()=>{});
    return Promise.race([net.then(r=>r.ok?r:old),new Promise(r=>setTimeout(()=>r(old),3000))]).catch(()=>old);
  })());
});
