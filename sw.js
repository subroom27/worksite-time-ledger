const PREFIX = 'worksite-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v3.1.0';
const ROOT = new URL('./',self.registration.scope).href;
const INDEX = new URL('index.html',ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const req=event.request;const url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(ROOT))return;
 if(req.mode==='navigate'&&(url.pathname===new URL(ROOT).pathname||url.pathname===new URL(INDEX).pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const saved=await cache.match(INDEX);if(saved)return saved;try{return await fetch(req);}catch(e){return new Response('Offline: open once while connected.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}})());return;
 }
 if(ASSETS.includes(url.href)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(req))||fetch(req);})());}
});
