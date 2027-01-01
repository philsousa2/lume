(()=>{
if(location.protocol.startsWith('http')&&'serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',document.currentScript.src)).then(async()=>{
 if(navigator.serviceWorker.controller)return
 await navigator.serviceWorker.ready
 const cache=await caches.open('lumia-books-v1')
 if(location.pathname.includes('/livros/')){
 const dest=location.href.split('#')[0].split('?')[0]
 const r=await fetch(dest)
 if(r.ok)await cache.put(dest.replace(/\.html$/,''),r)
 }
}).catch(()=>{})
const el=id=>document.getElementById(id)
if(!el('openapp'))return
let pending
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;el('installnow').hidden=false})
el('installnow').onclick=async()=>{if(pending){await pending.prompt();pending=null;el('installnow').hidden=true}}
el('openapp').onclick=()=>el('appbox').showModal()
const keys=['lumeFav',...window.LUME.flatMap(b=>[b.chave,b.chave+'-caderno'])]
el('copyout').onclick=()=>{
 try{
 let data=Object.fromEntries(keys.filter(k=>localStorage.getItem(k)!=null).map(k=>[k,JSON.parse(localStorage.getItem(k))]))
 if(!Object.keys(data).length)throw Error('Ainda não há dados para exportar.')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({lumia:1,data})],{type:'application/json'}));a.download='Lumia-minha-leitura.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);el('notice').textContent='Guarde o arquivo em um lugar privado.'
 }catch(e){el('notice').textContent=e.message}
}
el('copyin').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value=''
 try{
 if(file.size>10000000)throw Error()
 const {lumia,data}=JSON.parse(await file.text())
 if(lumia!==1||!data||typeof data!=='object'||!Object.keys(data).length)throw Error()
 const changes=[]
 for(const [k,v] of Object.entries(data)){
 if(!keys.includes(k)||!v||typeof v!=='object'||(k==='lumeFav')!==Array.isArray(v))throw Error()
 if(k==='lumeFav'&&!v.every(x=>typeof x==='string'))throw Error()
 if(k.endsWith('-caderno')&&Object.entries(v).some(([id,x])=>!/^c\d+$/.test(id)||typeof x?.note!=='string'||typeof x.done!=='boolean'))throw Error()
 if(v.mode&&!['guided','source','full','short'].includes(v.mode))throw Error()
 if([v.mark,v.last].some(x=>x&&!/^p\d+$/.test(x.id)))throw Error()
 changes.push([k,JSON.stringify(v),localStorage.getItem(k)])
 }
 if(!confirm('Importar sua leitura? Os dados correspondentes neste navegador serão substituídos.'))return
 try{for(const [k,v] of changes)localStorage.setItem(k,v)}catch{for(const [k,v,old] of changes)old===null?localStorage.removeItem(k):localStorage.setItem(k,old);throw Error()}
 location.reload()
 }catch{el('notice').textContent='Não foi possível importar. Escolha o arquivo JSON exportado pela Lumia e confira o espaço disponível.'}
}
})()
