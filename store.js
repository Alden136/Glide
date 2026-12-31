// Where games are kept. The database of the browser (IndexedDB) has room for
// companies of any size. Local storage, where the game used to be, takes about
// five million characters for the whole site, and half of that on some phones.
// It now holds a few notes, and the game itself in browsers without a database.
//
// In the database a game is one text, without the cars in its other cities, and
// one more text with the cars of each of those. They rarely change, so most
// saves only write the first. A change is written as a whole or not at all.
const saveKey='glide-denver-v1';
// Says that the game is in the database. If that cannot be opened, nothing new may start.
const homeKey=saveKey+'-home';
// How the game stood when the page was left, in case the browser cuts the last write short.
const lastKey=saveKey+'-last';
// Unreadable saves and replaced games that were kept here before.
const damagedKey=saveKey+'-damaged-',previousKey=saveKey+'-previous';
const restoredKey=saveKey+'-restored';
let storeOK=true,storeFull=false,localOnly=false;
// Read at the start and stored with the first save: a text that could not be
// read, and a game an older version began without knowing of this one.
let damagedSave=null,strayGame=null;
const storeTrouble=()=>storeFull?'Storage full':'Storage unavailable';
const readNote=key=>{try{return localStorage.getItem(key)}catch{return null}};
const dropNote=key=>{try{localStorage.removeItem(key)}catch{}};
const damagedNotes=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(damagedKey))}catch{return []}};

// The newest tab owns the save. An older one stops instead of writing over it.
const tabKey=saveKey+'-tab',tabId=Date.now()+'-'+Math.random();
const takenOver=()=>{const owner=readNote(tabKey);return owner!=null&&owner!==tabId};
function stepAside(){
 ready=false;resetSoundscape();
 if($('elsewhere'))return;
 const box=document.createElement('dialog');
 box.id='elsewhere';box.className='catchup';
 box.innerHTML='<h2>Glide is open in another tab</h2><button class="primary">Play here</button>';
 box.oncancel=e=>e.preventDefault();
 box.onclose=()=>box.showModal(); // a second Escape closes it regardless
 box.querySelector('button').onclick=()=>location.reload();
 document.body.append(box);box.showModal();
}
window.addEventListener('storage',e=>{if(e.key===tabKey&&e.newValue&&e.newValue!==tabId)stepAside()});

let gameStore=null;
const tooSlow=ms=>pause(ms).then(()=>{throw Error('The database does not answer')});
function openStore(){
 return gameStore??=Promise.race([new Promise((done,failed)=>{
   const request=indexedDB.open('glide-games',1);
   request.onupgradeneeded=()=>{request.result.createObjectStore('games',{keyPath:'id'});request.result.createObjectStore('saves')};
   request.onsuccess=()=>{
     const store=request.result;
     store.onclose=()=>{gameStore=null};
     store.onversionchange=()=>{store.close();gameStore=null};
     done(store);
   };
   request.onerror=()=>failed(request.error);
 }),tooSlow(10000)]).catch(e=>{gameStore=null;throw e});
}
// Settles only once the browser has written the change, or fails if that takes
// too long. The result is what the request found, or what the returned function
// makes of several.
async function withGames(mode,run){
 let change;
 for(let again=true;!change;again=false){
   const store=await openStore();
   try{change=store.transaction(['games','saves'],mode,{durability:'strict'})}
   // A phone may have closed the connection while the game was away.
   catch(e){gameStore=null;if(!again)throw e}
 }
 return Promise.race([tooSlow(15000),new Promise((done,failed)=>{
   let result;
   change.oncomplete=()=>done(typeof result==='function'?result():result?.result);
   change.onabort=change.onerror=()=>failed(change.error||Error('Storage unavailable'));
   try{
     if(mode==='readwrite'&&takenOver())throw Error('Glide is open in another tab');
     result=run(change.objectStore('games'),change.objectStore('saves'));
     // Everything is asked for, so the write need not wait for this page.
     if(mode==='readwrite')change.commit?.();
   }catch(e){failed(e);try{change.abort()}catch{}}
 })]);
}

// Cars in other cities stand still while you are away from them, so their part
// of the save is written out once.
const tripTexts=new WeakMap();
function tripText(trips){
 let kept=tripTexts.get(trips);
 if(kept?.cars!==trips.length)tripTexts.set(trips,kept={cars:trips.length,text:JSON.stringify(trips)});
 return kept.text;
}
function packGame({others,...own}){
 const trips={},rest={};
 for(const [id,{trips:cars=[],...b}] of Object.entries(others||{})){trips[id]=tripText(cars);rest[id]=b}
 return {text:JSON.stringify(others?{...own,others:rest}:own),trips};
}
function openSave({text,trips}){
 const s=JSON.parse(text);
 for(const [id,b] of Object.entries(s?.others||{}))b.trips??=JSON.parse(trips[id]);
 return s;
}
// The whole game as one text, for files and browsers without a database.
function saveText({others,...own}){
 if(!others)return JSON.stringify(own);
 const cities=Object.entries(others).map(([id,{trips=[],...rest}])=>'"'+id+'":{"trips":'+tripText(trips)+JSON.stringify(rest).replace(/^{(?!})/,',')).join();
 return JSON.stringify(own).slice(0,-1)+',"others":{'+cities+'}}';
}
function snapshot(){
 // Record settled time. A timer can run before the first frame after sleep.
 state.saved=prev;nameGame(state);
 state.trips=fleet.map(saveVehicle);
 state.version=4;return state;
}

const cityKey=(id,city)=>id+':'+city,cityKeys=id=>IDBKeyRange.bound(id+':',id+';');
function aboutGame(s){
 const branches=[s,...Object.values(s.others||{})],sum=f=>branches.reduce((n,b)=>n+f(b),0);
 return {id:s.gameId,name:s.gameName,city:s.city??0,cities:branches.length,cars:sum(b=>b.cars),zones:sum(b=>b.zones.length),balance:s.balance,saved:s.saved};
}
function putGame(games,saves,s,{text,trips}=packGame(s)){
 games.put(aboutGame(s));saves.put(text,s.gameId);saves.delete(cityKeys(s.gameId));
 for(const [city,cars] of Object.entries(trips))saves.put(cars,cityKey(s.gameId,city));
}
const storeGame=s=>withGames('readwrite',(games,saves)=>putGame(games,saves,s));
const forgetGame=id=>withGames('readwrite',(games,saves)=>{games.delete(id);saves.delete(id);saves.delete(cityKeys(id))});
const readGame=id=>withGames('readonly',(games,saves)=>{
 const about=games.get(id),text=saves.get(id),keys=saves.getAllKeys(cityKeys(id)),cars=saves.getAll(cityKeys(id));
 return ()=>text.result===undefined?null:{id,saved:about.result?.saved,text:text.result,trips:Object.fromEntries(keys.result.map((k,i)=>[k.split(':')[1],cars.result[i]]))};
});

// What the database surely holds of the other cities in this game. A city that
// is being written is not in here until that has worked.
let stored={id:0,trips:{}};
let writing=null,unsaved=false,pausing=0,turns=0,asideAt=0;
const saveGap=200;
// Purchases in a row share their writes, and each write is of the game as it is by then.
function save(){
 if(!ready)return;
 if(takenOver()){stepAside();return}
 unsaved=true;
 if(!writing&&!pausing)write();
}
function write(){
 unsaved=false;clearTimeout(pausing);pausing=0;
 return writing=writeGame().catch(e=>{console.warn(e);return false}).then(ok=>{
   writing=null;
   pausing=setTimeout(()=>{pausing=0;if(unsaved)save()},saveGap);
   return ok;
 });
}
// Says whether the game as it is now is kept.
async function saveNow(){
 while(writing)await writing;
 if(!ready)return false;
 if(takenOver()){stepAside();return false}
 return write();
}
// The page may be gone in a moment, and a database takes longer than that. So
// a note is left at once. The next start uses it if the write did not finish.
function saveLast(){
 if(!ready)return;
 if(takenOver()){stepAside();return}
 if(stored.id===state.gameId){
   const {text,trips}=packGame(snapshot());
   const cities=Object.entries(trips).filter(([city,cars])=>cars!==stored.trips[city]);
   try{localStorage.setItem(lastKey,[state.gameId,state.saved,text,...cities.flat()].join('\n'));asideAt=turns+1}catch{}
 }else if(!localOnly)try{keepLocally();asideAt=turns+1}catch{}
 writeGame().catch(console.warn);
}
async function writeGame(){
 const turn=++turns,s=snapshot(),packed=localOnly?null:packGame(s);
 const put=()=>withGames('readwrite',(games,saves)=>{
   const known=stored.id===s.gameId?stored.trips:null;
   if(!known)putGame(games,saves,s,packed);
   else{
     games.put(aboutGame(s));saves.put(packed.text,s.gameId);
     for(const city of new Set([...Object.keys(known),...Object.keys(packed.trips)])){
       const cars=packed.trips[city];
       if(cars===known[city])continue;
       if(cars==null)saves.delete(cityKey(s.gameId,city));else saves.put(cars,cityKey(s.gameId,city));
       delete known[city];
     }
   }
   saves.put(s.gameId,'playing');
   if(strayGame)putGame(games,saves,strayGame);
   if(damagedSave!=null)saves.put(damagedSave,'damaged-'+Date.now());
   const notes=damagedNotes();
   for(const k of notes)saves.put(readNote(k),'damaged-'+k.slice(damagedKey.length));
   return ()=>notes;
 });
 let problem;
 for(let tries=localOnly?0:2;tries--;){
   try{
     const moved=await put();
     if(turn===turns)stored={id:s.gameId,trips:{...packed.trips}};
     strayGame=damagedSave=null;
     try{localStorage.setItem(homeKey,s.gameId)}catch{}
     // A note left after this write began is newer than what it wrote.
     for(const k of turn>=asideAt?[saveKey,lastKey,...moved]:moved)dropNote(k);
     storeOK=true;storeFull=false;noteSaved();askToStay();return true;
   }catch(e){
     problem=e;
     if(takenOver()){if(ready)stepAside();return false}
     // A newer write is on its way and holds more than this one.
     if(turn!==turns)return false;
     if(tries)await makeRoom(e);
   }
 }
 try{
   if(turn!==turns)return false;
   keepLocally();storeOK=true;storeFull=false;noteSaved();return true;
 }catch(e){
   storeFull=[problem,e].some(e=>e?.name==='QuotaExceededError');
   for(const x of [problem,e])if(x&&!(x instanceof DOMException))console.warn(x);
   if(storeOK)toast(storeTrouble()+' · progress is not saved');
   storeOK=false;return false;
 }
}
// The old way, for browsers without a database or while it fails.
function keepLocally(){
 if(strayGame)throw Error('Another game is in the way');
 if(damagedSave!=null){localStorage.setItem(damagedKey+Date.now(),damagedSave);damagedSave=null}
 localStorage.setItem(saveKey,saveText(snapshot()));
}
// Maps can be downloaded again, so they go first when the browser is full.
async function makeRoom(problem){
 gameStore?.then(store=>store.close()).catch(()=>{});gameStore=null;
 if(problem?.name==='QuotaExceededError'&&window.caches)await caches.delete('glide-maps').catch(()=>{});
}
// Browsers clear out sites when a device runs low, but not those that asked.
let asked=false;
function askToStay(){
 if(asked)return;
 asked=true;navigator.storage?.persist?.().catch(()=>{});
}

function playable(s){
 // New games have no trips yet. Older games may lack newer features,
 // but all playable saves have these core fields.
 if(!Array.isArray(s?.trips)||!Array.isArray(s.levels)||!Array.isArray(s.zones)||!s.zones.length||
    !Number.isInteger(s.cars)||s.cars<1||!Number.isFinite(s.balance))throw Error('Incomplete save');
 return upgradeSave(s);
}
// The game to go on with: the newest copy that can be read. None is a new
// player, or a save nobody can read. Fails when there is a game out of reach.
async function findGame(){
 const old=readNote(saveKey),last=readNote(lastKey)?.split('\n');
 let kept=null,s=null,unread=false;
 for(let tries=2;tries--;){
   try{
     const id=await withGames('readonly',(games,saves)=>saves.get('playing'));
     kept=id==null?null:await readGame(id);break;
   }catch(e){
     console.warn(e);
     if(!tries)localOnly=true;
   }
 }
 if(localOnly&&readNote(homeKey)&&old==null)throw Object.assign(Error('The saved game is out of reach'),{outOfReach:true});
 if(old!=null)try{s=playable(JSON.parse(old))}catch{damagedSave=old}
 if(!kept)return {game:s,unread:damagedSave!=null};
 stored={id:kept.id,trips:kept.trips};
 if(s&&s.gameId!==kept.id){
   // Offline, an older copy of Glide can open. It knows only the old place.
   nameGame(s);
   const waiting=await withGames('readonly',games=>games.get(s.gameId)).catch(()=>null);
   if(s.rides>0&&!(waiting?.saved>=s.saved))strayGame=s;
   s=null;
 }
 if(s&&s.saved<kept.saved)s=null;
 if(last&&+last[0]===kept.id&&+last[1]>=Math.max(kept.saved||0,s?.saved||0))try{
   const trips={...kept.trips};
   for(let i=3;i<last.length;i+=2)trips[last[i]]=last[i+1];
   s=playable(openSave({text:last[2],trips}));
 }catch(e){console.warn(e)}
 if(!s)try{s=playable(openSave(kept))}catch(e){console.warn(e);unread=true}
 return {game:s,unread};
}
// Put a whole game in the place of the one being played. Nothing changes if it fails.
async function replaceGame(s,also=()=>{}){
 if(localOnly)localStorage.setItem(saveKey,saveText(s));
 else{
   await withGames('readwrite',(games,saves)=>{putGame(games,saves,s);saves.put(s.gameId,'playing');also(saves)});
   try{localStorage.setItem(homeKey,s.gameId)}catch{}
   dropNote(saveKey);
 }
 dropNote(lastKey);
}
async function resetGame(){
 if(!ready)return;
 if(takenOver()){stepAside();return}
 while(writing)await writing;
 ready=false;
 try{await replaceGame({...initial(),gameId:state.gameId,gameName:state.gameName},saves=>saves.delete(IDBKeyRange.bound('damaged','damaged.')))}
 catch(e){
   console.warn(e);ready=true;
   if(takenOver())stepAside();else toast('Browser storage unavailable · Game unchanged');
   return;
 }
 for(const k of damagedNotes())dropNote(k);
 location.reload();
}
