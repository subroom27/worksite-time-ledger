const PREFIX = 'worksite-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v3.0.0';
const ROOT = new URL('./',self.registration.scope).href;
const INDEX = new URL('index.html',ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request;const url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(ROOT))return;
 if(req.mode==='navigate'&&(url.pathname===new URL(ROOT).pathname||url.pathname===new URL(INDEX).pathname)){
  event.respondWith((async()=>{try{const res=await fetch(req);if(!res.ok)throw new Error('HTTP '+res.status);return res;}catch(e){return (await caches.open(CACHE)).match(INDEX);}})());return;
 }
 if(ASSETS.includes(url.href)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());}
});
