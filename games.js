// More than one game. The one being played stays in local storage, where it
// always was. The others wait in IndexedDB, which has room for large companies.
const cameFromKey='glide-came-from';
let gameStore=null,gameList=[],swapping=false;
const newGameId=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const cleanName=name=>String(name??'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,24).trim();
// Older saves have neither. A game keeps its number for as long as it lives.
function nameGame(s){
 if(!Number.isSafeInteger(s.gameId)||s.gameId<=0)s.gameId=newGameId();
 s.gameName=cleanName(s.gameName)||'Game 1';
}
function freeName(taken){
 for(let n=1;;n++)if(!taken.includes('Game '+n))return 'Game '+n;
}
function openStore(){
 return gameStore??=new Promise((done,failed)=>{
   const request=indexedDB.open('glide-games',1);
   request.onupgradeneeded=()=>{request.result.createObjectStore('games',{keyPath:'id'});request.result.createObjectStore('saves')};
   request.onsuccess=()=>{request.result.onclose=()=>{gameStore=null};done(request.result)};
   request.onerror=()=>failed(request.error);
 }).catch(e=>{gameStore=null;throw e});
}
// Settles only once the browser has written the change.
async function withGames(mode,run){
 const store=await openStore(),change=store.transaction(['games','saves'],mode,{durability:'strict'});
 return new Promise((done,failed)=>{
   let request;
   change.oncomplete=()=>done(request?.result);
   change.onabort=change.onerror=()=>failed(change.error||Error('Storage unavailable'));
   try{request=run(change.objectStore('games'),change.objectStore('saves'))}catch(e){failed(e);change.abort()}
 });
}
function storeGame(s){
 const branches=[s,...Object.values(s.others||{})],sum=f=>branches.reduce((n,b)=>n+f(b),0);
 const about={id:s.gameId,name:s.gameName,city:s.city??0,cities:branches.length,cars:sum(b=>b.cars),zones:sum(b=>b.zones.length),balance:s.balance,saved:s.saved};
 const text=JSON.stringify(s);
 return withGames('readwrite',(games,saves)=>{games.put(about);saves.put(text,s.gameId)});
}
const readGame=id=>withGames('readonly',(games,saves)=>saves.get(id));
const forgetGame=id=>withGames('readwrite',(games,saves)=>{games.delete(id);saves.delete(id)});
// The game being played can have an older copy here if a switch was cut short.
const listGames=async()=>(await withGames('readonly',games=>games.getAll())).filter(g=>g.id!==state.gameId).sort((a,b)=>b.saved-a.saved);

// Put this game away and start another. Its copy is written before anything
// is replaced, so a failure at any step leaves the game as it was.
async function swapGame(next){
 if(swapping||!ready)return;
 swapping=true;
 let put=false;
 try{
   const s=await next();
   if(!ready)return;
   if(!s)return await openGames();
   if(!save()){if(ready)throw Error('Storage unavailable');return}
   ready=false;
   await storeGame(state);put=true;
   if(takenOver()){stepAside();return}
   localStorage.setItem(saveKey,typeof s==='string'?s:JSON.stringify(s));
   try{sessionStorage.setItem(cameFromKey,state.gameId)}catch{}
   location.reload();
 }catch(e){
   console.warn(e);
   if(put)await forgetGame(state.gameId).catch(()=>{});
   ready=true;toast('Not enough browser storage · Game unchanged');
 }finally{swapping=false}
}
const takenNames=async()=>[state.gameName,...(await listGames()).map(g=>g.name)];
const startGame=()=>swapGame(async()=>({...initial(),display:{...state.display,both:false},gameId:newGameId(),gameName:freeName(await takenNames())}));
const addChosenSave=()=>chosenSave&&swapGame(async()=>{
 const taken=await takenNames(),name=cleanName(chosenSave.gameName);
 return {...chosenSave,gameId:newGameId(),gameName:name&&!taken.includes(name)?name:freeName(taken)};
});
function renameGame(input){
 state.gameName=cleanName(input.value)||freeName(gameList.map(g=>g.name));
 input.value=state.gameName;save();
}
// This game started, so its waiting copy is out of date.
function settleGame(){
 try{sessionStorage.removeItem(cameFromKey)}catch{}
 if(storeOK)forgetGame(state.gameId).catch(()=>{});
}
// It did not start. Go back to the one played before it.
async function returnToLast(){
 try{
   const id=+sessionStorage.getItem(cameFromKey);
   sessionStorage.removeItem(cameFromKey);
   const text=id&&await readGame(id);
   if(!text)return false;
   ready=false;localStorage.setItem(saveKey,text);sessionStorage.setItem(restoredKey,'1');
 }catch{return false}
 location.reload();return true;
}

async function openGames(){
 try{gameList=await listGames()}catch{gameList=[];toast('Browser storage unavailable')}
 if(ready)show('games');
}
const gameLine=g=>cityList[g.city].name+(g.cities>1?' + '+(g.cities-1):'')+' · '+fmt(g.cars)+' car'+(g.cars===1?'':'s')+' · '+short(g.balance);
function gamesPanel(){
 const here={city:city().id,cities:totalCities(),cars:totalCars(),balance:state.balance};
 return '<div class="entry game here"><div class="detail"><input id="game-name" aria-label="Name of this game" maxlength="24" autocomplete="off" value="'+state.gameName+'"><small>'+gameLine(here)+'</small></div>'+strong('Playing')+'</div>'+
  gameList.map(g=>'<div class="entry game"><div class="detail">'+cleanName(g.name)+'<small>'+gameLine(g)+'</small></div>'+button('playgame-'+g.id,'Play','cost')+
   '<button data-action="dropgame-'+g.id+'" class="round" aria-label="Delete '+cleanName(g.name)+'">'+icon('x')+'</button></div>').join('')+
  '<div class="foot">'+button('newgame','New game')+'</div>';
}
function dropPanel(id){
 const g=gameList.find(g=>g.id===id);
 return '<div class="entry game"><div class="detail">'+cleanName(g.name)+'<small>'+gameLine(g)+'</small></div></div><p>This cannot be undone.</p>'+
  '<div class="foot">'+button('games','Keep it')+button('deletegame-'+id,'Delete game','primary danger')+'</div>';
}
function openGameAction(a,id){
 if(a==='games')openGames();
 else if(a==='newgame')startGame();
 else if(a==='addsave')addChosenSave();
 else if(a.startsWith('playgame-'))swapGame(()=>readGame(id));
 else if(a.startsWith('dropgame-')){if(gameList.some(g=>g.id===id))show('dropgame',id)}
 else if(a.startsWith('deletegame-')&&menu==='dropgame')forgetGame(id).then(openGames,()=>toast('Browser storage unavailable'));
 else return false;
 return true;
}
