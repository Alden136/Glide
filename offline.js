// Keeps the maps and a copy of the game in this browser, so later visits load
// faster and work without a connection. Everything here is optional: if the
// browser has no room or no such storage, the game downloads as usual.
// Fingerprints of the map files. tools/prints.py updates them.
const mapPrints={
 aurora:'422ada06159ac677',
 auroraroads:'b7318cb6f8917bae',
 aurorazones:'f0e5375407b3bd7e',
 boulder:'3b4cc2c735634fb1',
 boulderroads:'12e8dabe45a26a39',
 boulderzones:'165e1851e66d55e7',
 collins:'6877c80ee0098440',
 collinsroads:'91752d592634e55d',
 collinszones:'cbc0f05ffa8fac5a',
 denver:'e8671e897bd2c74e',
 denverroads:'e3db26e7303befe8',
 lakewood:'3ab96967fc532168',
 lakewoodroads:'29db6118c315abe4',
 lakewoodzones:'62a47d8905b6b750',
 region:'4a27852048bab79b',
 springs:'03afff4acdefea0b',
 springsroads:'9d3261eb114648a2',
 springszones:'8df1b74f3931d602',
 zones:'e24b176c9b0cb126',
};
const mapStore=()=>window.caches?caches.open('glide-maps').catch(()=>null):Promise.resolve(null);
async function printOf(bytes){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return [...hash.slice(0,8)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function readMap(name){
 const url='assets/'+name+'.json',print=mapPrints[name],key=url+'?'+print,store=await mapStore();
 try{
   const copy=await store?.match(key);
   if(copy)return await copy.json();
 }catch{store.delete(key).catch(()=>{})}
 const load=async options=>{const r=await fetch(url,options);if(!r.ok)throw Error(name);return r.arrayBuffer()};
 let bytes=await load();
 if(store&&crypto.subtle){
   let right=await printOf(bytes)===print;
   // The browser may still hold the file from before an update.
   if(!right)try{const fresh=await load({cache:'reload'});bytes=fresh;right=await printOf(fresh)===print}catch{}
   if(right)keepMap(store,url,key,bytes).catch(()=>{});
 }
 return JSON.parse(new TextDecoder().decode(bytes));
}
async function keepMap(store,url,key,bytes){
 await store.put(key,new Response(bytes,{headers:{'content-type':'application/json'}}));
 const path=new URL(url,location).pathname;
 for(const old of await store.keys()){const at=new URL(old.url);if(at.pathname===path&&at.search!==new URL(key,location).search)await store.delete(old)}
}
const shellFiles=()=>['./',...[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean),
 ...[...document.querySelectorAll('link[href]')].map(l=>l.getAttribute('href')),'assets/saira.woff2','assets/pixels.svg','assets/tear.svg'];
// Copy the files this page just ran on. The stamp goes in last, so a copy that
// was cut short is never used.
async function keepGame(){
 if(!window.caches||!navigator.serviceWorker)return;
 await navigator.serviceWorker.register('sw.js');
 const files=shellFiles(),got=await Promise.all(files.map(f=>fetch(f,{cache:'force-cache'})));
 if(got.some(r=>!r.ok))return;
 const stamp=got.map((r,i)=>files[i]+' '+(r.headers.get('etag')||r.headers.get('last-modified'))).join('\n');
 const names=(await caches.keys()).filter(n=>n.startsWith('glide-shell-')).sort();
 if(names.length&&await (await (await caches.open(names.at(-1))).match('stamp'))?.text()===stamp)return;
 const copy=await caches.open('glide-shell-'+Date.now());
 await Promise.all(files.map((f,i)=>copy.put(f,got[i])));
 await copy.put('stamp',new Response(stamp));
 for(const n of names)await caches.delete(n);
}
