const version="bhumi-2.1.0";
const files=["./","./index.html","./style.css","./icons.js","./app.js","./logo.svg","./fields.svg","./icon-192.png","./icon-512.png","./manrope.woff2","./app.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(version).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("bhumi-")&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const url=new URL(e.request.url);
  if(url.origin!==location.origin || e.request.method!=="GET" || !files.includes("."+url.pathname)) return;
  e.respondWith(caches.open(version).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
});
