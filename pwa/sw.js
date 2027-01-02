const C='kora-pwa-v8';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 /* Purge every older cache so a phone can never stay on a stale build. */
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return; /* API calls: never intercepted */
 const isApp=/\/(pwa\/)?(index\.html)?$|\.(?:html|js|css|webmanifest)$/.test(url.pathname);
 if(isApp||e.request.mode==='navigate'){
  /* App shell: network-first, bypass HTTP cache, no stale JS/CSS ever. */
  e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match(e.request)));
  return;
 }
 e.respondWith(fetch(e.request).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request)));
});
