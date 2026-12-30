// Приложение открывается без интернета: сначала сеть, при неудаче сохранённая копия.
const C='kalorazh-1',SHELL=['./','index.html','foods.js','manifest.webmanifest','icon-180.png','icon-512.png'];
const EXTRA=['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kalorazh-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET'||!own&&!EXTRA.includes(u.host))return; // Gemini и Open Food Facts не кэшируются
  const save=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r};
  e.respondWith(own?fetch(e.request).then(save).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('./'):Response.error())):caches.match(e.request).then(r=>r||fetch(e.request).then(save)));
});
