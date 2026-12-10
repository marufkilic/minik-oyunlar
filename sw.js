// Minik Oyunlar: internetsiz oynamak için önbellek.
// Önce internetten taze sürümü dener (güncellemeler kendiliğinden gelir),
// bağlantı yoksa ya da 3 saniyede cevap gelmezse kayıtlı kopyayı açar.
const CACHE='minik-oyunlar-v2';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(CORE);
  try{const m=await(await fetch('ses/index.json')).json();await c.addAll(['ses/index.json',...Object.values(m).map(f=>'ses/'+f)])}catch(_){}}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const key=req.mode==='navigate'?'./':req;
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(key,{ignoreSearch:true}).then(r=>r||caches.match(req));
    const t=setTimeout(()=>fromCache().then(r=>{if(r&&!done){done=true;resolve(r);}}),3000);
    fetch(req).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(key,copy));}
      clearTimeout(t);if(!done){done=true;resolve(res);}
    }).catch(()=>fromCache().then(r=>{clearTimeout(t);if(!done){done=true;resolve(r||Response.error());}}));
  }));
});
