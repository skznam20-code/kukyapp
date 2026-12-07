const V="kuky-vd60d16f94";
const CORE=["./","./index.html","./app.webmanifest","./contenido.json","./icon-192.png","./icon-512.png","./icon-maskable.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:"reload"}))));
    self.skipWaiting();
  })());
});
self.addEventListener("activate",e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V)await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
async function swr(req){
  const c=await caches.open(V);
  const hit=await c.match(req,{ignoreSearch:true});
  const net=fetch(req).then(r=>{if(r&&r.ok&&(r.type==="basic"||r.type==="cors"))c.put(req,r.clone());return r}).catch(()=>null);
  return hit||(await net)||new Response("",{status:504});
}
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(r.mode==="navigate"){
    e.respondWith((async()=>{
      const c=await caches.open(V);
      const hit=await c.match("./index.html");
      if(hit){fetch("./index.html",{cache:"no-cache"}).then(x=>{if(x&&x.ok)c.put("./index.html",x.clone())}).catch(()=>{});return hit}
      try{return await fetch(r)}catch(_){return new Response("<h1>Sin conexión</h1>",{headers:{"content-type":"text/html; charset=utf-8"}})}
    })());
    return;
  }
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(swr(r));
  }
});
