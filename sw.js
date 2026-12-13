/* ConferePro - service worker: permite abrir o app sem internet */
const C='conferepro-v2',SHELL=['./','./index.html'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(C);
    for(const u of SHELL){try{const r=await fetch(u,{cache:'reload'});if(r.ok&&!r.redirected)await c.put(u,r)}catch(_){}}
  })());
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{
      if(res.ok&&!res.redirected){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}
      return res;
    }).catch(async()=>(await caches.match('./index.html'))||(await caches.match('./'))||Response.error()));
    return;
  }
  e.respondWith(fetch(r).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true})));
});
