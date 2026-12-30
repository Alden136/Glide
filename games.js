// More than one game. All are in the database (see store.js), with a note of
// which one is being played.
const cameFromKey='glide-came-from';
let gameList=[],swapping=false;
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
const listGames=async()=>(await withGames('readonly',games=>games.getAll())).filter(g=>g.id!==state.gameId).sort((a,b)=>b.saved-a.saved);

// Put this game away and play another: a new one, or the number of one that
// waits. This game is stored before the note changes, so a failure at any step
// leaves everything as it was.
async function swapGame(next){
 if(swapping||!ready)return;
 swapping=true;
 try{
   const to=await next();
   if(!ready)return;
   if(!to)return await openGames();
   const kept=await saveNow();
   if(!ready)return;
   if(!kept||stored.id!==state.gameId||readNote(saveKey)!=null)throw Error('Storage unavailable');
   ready=false;
   if(to.gameId)await replaceGame(to);
   else await playNext(to);
   try{sessionStorage.setItem(cameFromKey,state.gameId)}catch{}
   location.reload();
 }catch(e){
   console.warn(e);
   ready=true;
   if(takenOver())stepAside();else toast('Not enough browser storage · Game unchanged');
 }finally{swapping=false}
}
async function playNext(id){
 await withGames('readwrite',(games,saves)=>saves.put(id,'playing'));
 dropNote(lastKey);
}
const takenNames=async()=>[state.gameName,...(await listGames()).map(g=>g.name)];
const startGame=()=>swapGame(async()=>({...initial(),display:{...state.display,both:false,bookmarks:[]},gameId:newGameId(),gameName:freeName(await takenNames())}));
const addChosenSave=(s=chosenSave)=>s&&swapGame(async()=>{
 const taken=await takenNames(),name=cleanName(s.gameName);
 return {...s,gameId:newGameId(),gameName:name&&!taken.includes(name)?name:freeName(taken)};
});
function renameGame(input){
 state.gameName=cleanName(input.value)||freeName(gameList.map(g=>g.name));
 input.value=state.gameName;save();
}
// This game did not start. Go back to the one played before it.
async function returnToLast(){
 try{
   const id=+sessionStorage.getItem(cameFromKey);
   return !!id&&!!await readGame(id)&&resume(()=>playNext(id));
 }catch{return false}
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
 else if(a.startsWith('playgame-'))swapGame(async()=>(await listGames()).some(g=>g.id===id)&&id);
 else if(a.startsWith('dropgame-')){if(gameList.some(g=>g.id===id))show('dropgame',id)}
 else if(a.startsWith('deletegame-')&&menu==='dropgame')forgetGame(id).then(openGames,()=>toast('Browser storage unavailable'));
 else return false;
 return true;
}
