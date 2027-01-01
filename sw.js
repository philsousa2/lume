const base=new URL('./',self.location.href),prefix='lumia-'+base.pathname+'-',cacheName=prefix+'icons2-9321458934'
self.addEventListener('install',e=>e.waitUntil((async()=>{
const c=await caches.open(cacheName)
await c.addAll(['./','catalogo.js','lumia.js','app.webmanifest','icon192.png','icon512.png','apple.png','offline.html'])
await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
const u=new URL(e.request.url)
if(e.request.method!=='GET'||!u.href.startsWith(base.href))return
const path=u.pathname.slice(base.pathname.length)
if(!/^(index(\.html)?|livros\/[\w-]+(\.html)?|arte\/[\w-]+\.jpg|catalogo\.js|lumia\.js|app\.webmanifest|icon(192|512)\.png|apple\.png)?$/.test(path))return
const key=new URL(path.replace(/^index(\.html)?$/,'').replace(/\.html$/,''),base).href
const op=(async()=>{
 const c=await caches.open(path.startsWith('livros/')?'lumia-books-v1':cacheName)
 try{
 const r=await fetch(e.request)
 if(!r.ok)throw Error()
 if(!r.redirected)return {r,save:c.put(key,r.clone()).catch(()=>{})}
 const clean=new Response(r.body,{headers:r.headers,status:r.status});return {r:clean,save:c.put(key,clean.clone()).catch(()=>{})}
 }catch{
 const old=await c.match(key)
 return {r:old||(e.request.mode==='navigate'?await caches.match(new URL('offline.html',base)):Response.error())}
 }
})()
e.respondWith(op.then(x=>x.r));e.waitUntil(op.then(x=>x.save))
})

