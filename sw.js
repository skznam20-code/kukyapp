const V="kuky-v3a278fea";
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

/* recordatorio diario, cuando el navegador lo permite */
function leerDatos(){return new Promise(res=>{let r;try{r=indexedDB.open("kukyapp",1)}catch(_){return res(null)}
  r.onsuccess=()=>{try{const t=r.result.transaction("kv","readonly").objectStore("kv").get("datos");
    t.onsuccess=()=>res(t.result||null);t.onerror=()=>res(null)}catch(_){res(null)}};
  r.onerror=()=>res(null)});}
function guardar(k,v){return new Promise(res=>{let r;try{r=indexedDB.open("kukyapp",1)}catch(_){return res()}
  r.onsuccess=()=>{try{const t=r.result.transaction("kv","readwrite").objectStore("kv").put(v,k);t.onsuccess=()=>res();t.onerror=()=>res()}catch(_){res()}};
  r.onerror=()=>res()});}
function leer(k){return new Promise(res=>{let r;try{r=indexedDB.open("kukyapp",1)}catch(_){return res(null)}
  r.onsuccess=()=>{try{const t=r.result.transaction("kv","readonly").objectStore("kv").get(k);t.onsuccess=()=>res(t.result||null);t.onerror=()=>res(null)}catch(_){res(null)}};
  r.onerror=()=>res(null)});}
const diaLocal=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
async function avisar(){
  const d=await leerDatos();if(!d)return;
  const aj=(d.ajustes&&d.ajustes.general)||{};
  const h=aj.aviso;if(!h)return;
  const n=new Date(),hoy=diaLocal(n),dow=n.getDay();
  if(aj.finde!==false&&(dow===0||dow===6))return;
  if(((d.dias&&d.dias[hoy]||{}).hechos||0)>0)return;
  const ahora=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");
  if(ahora<h)return;
  if(await leer("avisado")===hoy)return;
  await guardar("avisado",hoy);
  await self.registration.showNotification("Tu ratito de hoy",{body:"Aunque sea 25 minutos. Abre KukyApp y partimos.",icon:"./icon-192.png",tag:"kuky-aviso"});
}
self.addEventListener("periodicsync",e=>{if(e.tag==="kuky-aviso")e.waitUntil(avisar())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./"))});
