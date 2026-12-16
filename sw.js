const C='tg-banner-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon.svg'])));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>{const f=fetch(e.request).then(n=>{if(n&&(n.ok||n.type==='opaque')){const cl=n.clone();caches.open(C).then(c=>c.put(e.request,cl))}return n}).catch(()=>r);return r||f}))});
