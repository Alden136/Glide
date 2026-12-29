// Opens the last complete copy of the game when its site cannot be reached.
// With a connection everything comes from the site. It lets browsers reuse files
// for ten minutes, so ask whether they are still good, or an update would show
// late or only in part.
const patience=6000,fromCopy=new Set();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// The newest copy that was stored to the end.
async function kept(request){
 for(const name of (await caches.keys()).filter(n=>n.startsWith('glide-shell-')).sort().reverse()){
   const copy=await caches.open(name);
   if(await copy.match('stamp'))return copy.match(request);
 }
}
async function openPage(e){
 const site=fetch(e.request,{cache:'no-cache'}),answer=site.then(r=>r.status<500&&r,()=>null);
 const soon=await Promise.race([answer,new Promise(done=>setTimeout(done,patience))]);
 if(soon)return soon;
 const page=await kept('./');
 if(!page)return site;
 // This page gets all its files from the copy, so versions never mix.
 fromCopy.add(e.resultingClientId);
 return page;
}
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url),home=new URL('./',self.location);
 if(e.request.method!=='GET'||url.origin!==home.origin)return;
 if(e.request.mode==='navigate'){
   if(url.pathname===home.pathname||url.pathname===home.pathname+'index.html')e.respondWith(openPage(e));
 }else if(fromCopy.has(e.clientId))e.respondWith(kept(e.request).then(r=>r||fetch(e.request)));
 else if(/\.(js|css)$/.test(url.pathname)&&e.request.cache==='default')e.respondWith(fetch(e.request,{cache:'no-cache'}));
});
