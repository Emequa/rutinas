// Al publicar cambios, sube este número para que el iPhone descargue la versión nueva.
const V='rutinas-1',IMG='rutinas-fotos';
const SHELL=['./','index.html','app.css','app.js','data.js','saira.woff2','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rutinas-')&&x!==V&&x!==IMG).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('message',e=>{if(e.data==='actualizar')skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const foto=u.pathname.includes('/img/');
  e.respondWith((async()=>{
    const c=await caches.open(foto?IMG:V);
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    try{const r=await fetch(e.request);if(foto&&r.ok)c.put(e.request,r.clone());return r}
    catch(err){if(e.request.mode==='navigate')return c.match('index.html');throw err}
  })());
});
