// Keeps the maps and a copy of the game in this browser, so later visits load
// faster and work without a connection. Everything here is optional: if the
// browser has no room or no such storage, the game downloads as usual.
// Fingerprints of the map files. tools/prints.py updates them.
const mapPrints={
 arizona:'06c6c1902ae696fe',
 arvada:'40ebec4ef2bc8daf',
 arvadaroads:'e2391898b31e9fc1',
 arvadazones:'8385ef4b1529adbf',
 aurora:'422ada06159ac677',
 auroraroads:'00b6af5380bce436',
 aurorazones:'f0e5375407b3bd7e',
 austin:'5b60b2f98c767dd7',
 austinroads:'07eb49af92529aec',
 austinzones:'5019442c5bad8d32',
 boulder:'3b4cc2c735634fb1',
 boulderroads:'f01fe6ddd7311359',
 boulderzones:'165e1851e66d55e7',
 broomfield:'dd915d58d0ef83ce',
 broomfieldroads:'7f1806202f7358b0',
 broomfieldzones:'4f16a391d27e5f93',
 centennial:'ce6bb20261f0dafc',
 centennialroads:'00732f249f544501',
 centennialzones:'5c24956756c45ac5',
 chicago:'c6e5d8a49792347c',
 chicagoroads:'d0a1587bedfd14c8',
 chicagozones:'02e9c4d4405263f7',
 collins:'6877c80ee0098440',
 collinsroads:'91752d592634e55d',
 collinszones:'cbc0f05ffa8fac5a',
 dc:'575296ef451d039b',
 dcroads:'58f7bf1bf211904d',
 dczones:'4e9fd23cefda1bc0',
 denver:'e8671e897bd2c74e',
 denverroads:'496460c3a5e472d8',
 junction:'16f8982544dbe300',
 junctionroads:'a12c27e037a75455',
 junctionzones:'9dc754ce84b1c64b',
 la:'275b409dee2c7dc4',
 lakewood:'3ab96967fc532168',
 lakewoodroads:'18c5443caf3bdb44',
 lakewoodzones:'62a47d8905b6b750',
 laroads:'a6acbe2c6f76b9c9',
 lazones:'10127e5fce90d1b4',
 longisland:'a3ea3f93f26e996a',
 longislandroads:'b19ed9355f08cda6',
 longislandzones:'ac35f8c1ccf18980',
 mesa:'d8b1aa1aadd46a95',
 mesaroads:'6cc4a77c7be7791d',
 mesazones:'3ab12bca2fa740d1',
 miami:'ce11735d7be4944d',
 miamiroads:'23945225d6f789db',
 miamizones:'7a3809eafe926e55',
 newyork:'ad6da5c24393827a',
 phoenix:'950cb98acb875a0e',
 phoenixroads:'b5392583dc729dc9',
 phoenixzones:'e0a026a6e6497051',
 pueblo:'e472c32a6ab685ba',
 puebloroads:'1e3b75ed61c03daf',
 pueblozones:'dcc1a87d2d382935',
 region:'1440f243756674c4',
 seattle:'fa9dc2b671f50562',
 seattleroads:'07836fe581631651',
 seattlezones:'84e7ef39e9f7231a',
 sf:'28410126904d5848',
 sfroads:'2cda26530b256465',
 sfzones:'df2543c23de77029',
 slc:'dc893b3bf132c781',
 slcroads:'6b6feedff7ac115d',
 slczones:'9223bceb900a833f',
 springs:'e4b75b2d564557ee',
 springsroads:'e28b6584910c4c03',
 springszones:'44c6aa4cf1756a1c',
 thornton:'5cb55d436003ec56',
 thorntonroads:'c11ccb1f4a7fa8d8',
 thorntonzones:'92bec2cb204015f3',
 vegas:'34b9c823323471e0',
 vegasroads:'11274f70abe2280a',
 vegaszones:'06fed9d86ea9236a',
 westminster:'51e317449cb0d568',
 westminsterroads:'d5f978e74230b3a9',
 westminsterzones:'89e20370d1c579ee',
 world:'415d812c465ad355',
 zones:'e24b176c9b0cb126',
};
const mapStore=()=>window.caches?caches.open('glide-maps').catch(()=>null):Promise.resolve(null);
async function printOf(bytes){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return [...hash.slice(0,8)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
// Pickup paths overlap heavily. Share their read-only points within the
// city as we parse, so duplicate arrays can be collected between districts.
// Only pack pairs of signed 16-bit integers. Larger maps keep their originals.
function sharePathPoints(district,points){
 for(const stop of district.stops||[])for(const link of stop[2]){
   const via=link[2];
   for(let i=0;i<via.length;i++){
     const p=via[i],x=p[0],y=p[1];
     if((x<<16>>16)!==x||(y<<16>>16)!==y)continue;
     const key=(x<<16)|(y&65535),shared=points.get(key);
     if(shared)via[i]=shared;
     else points.set(key,p);
   }
 }
}
// Read the large district files one district at a time.
async function readPieces(text,rest){
 const gap='},{"name":',list=[],points=new Map();
 if(!text.startsWith('[{"name":')||!text.includes(gap))return JSON.parse(text);
 for(let from=1;from;){
   const end=text.indexOf(gap,from);
   const district=JSON.parse(text.slice(from,end<0?text.lastIndexOf(']'):end+1));
   sharePathPoints(district,points);list.push(district);
   from=end<0?0:end+2;await rest();
 }
 return list;
}
async function readMap(name,rest=()=>{}){
 const url='assets/'+name+'.json',print=mapPrints[name],key=url+'?'+print,store=await mapStore();
 try{
   const copy=await store?.match(key);
   if(copy)return await readPieces(await copy.text(),rest);
 }catch{store.delete(key).catch(()=>{})}
 const load=async options=>{const r=await fetch(url,options);if(!r.ok)throw Error(name);return r.arrayBuffer()};
 let bytes=await load();
 if(store&&crypto.subtle){
   await rest();let right=await printOf(bytes)===print;
   // The browser may still hold the file from before an update.
   if(!right)try{const fresh=await load({cache:'reload'});bytes=fresh;right=await printOf(fresh)===print}catch{}
   await rest();if(right)keepMap(store,url,key,bytes).catch(()=>{});
 }
 const decoder=new TextDecoder(),size=1e6;
 let text='';
 for(let at=0;at<bytes.byteLength;at+=size){await rest();text+=decoder.decode(new Uint8Array(bytes,at,Math.min(size,bytes.byteLength-at)),{stream:true})}
 await rest();
 return readPieces(text+decoder.decode(),rest);
}
async function keepMap(store,url,key,bytes){
 await store.put(key,new Response(bytes,{headers:{'content-type':'application/json'}}));
 const path=new URL(url,location).pathname;
 for(const old of await store.keys()){const at=new URL(old.url);if(at.pathname===path&&at.search!==new URL(key,location).search)await store.delete(old)}
}
const shellFiles=()=>['./',...[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean),
 ...[...document.querySelectorAll('link[href]')].map(l=>l.getAttribute('href')),'assets/inter.woff2','assets/tear.svg'];
// Copy the files this page just ran on. The stamp goes in last, so a copy that
// was cut short is never used.
// A game that stays open, or that a phone brings back from the background, still
// runs the version it was opened with. Look for a newer one now and then.
const lookEvery=600000;
async function lookForUpdate(){
 if(document.hidden||!$('update-chip').hidden)return;
 const r=await fetch('./',{method:'HEAD',cache:'no-store'}).catch(()=>null),at=r?.ok?Date.parse(r.headers.get('last-modified')):NaN;
 if(at>Date.parse(document.lastModified)+1000)$('update-chip').hidden=false;
}
async function loadUpdate(){
 if(!await saveNow().catch(()=>false)){toast('Could not save · Update postponed');return}
 location.reload();
}
function watchUpdates(){
 document.addEventListener('visibilitychange',lookForUpdate);setInterval(lookForUpdate,lookEvery);
 $('update-chip').addEventListener('click',loadUpdate);
}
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
