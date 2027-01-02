// A world is everything built from one city's files: streets, stops, districts
// and their map buttons. Built worlds stay ready, so moving is a quick swap.
const worlds=[],built=[];
const worldReady=c=>!!built[c.id];
function loadWorld(c){
 rushed.add(c.id);return startWorld(c);
}
function startWorld(c){
 return worlds[c.id]??=buildWorld(c).then(w=>{built[c.id]=w;if(ready)drawMap(false,true);return w},e=>{worlds[c.id]=null;throw e});
}
// Cities the player is waiting for. The rest get ready behind the game.
const rushed=new Set();
const pause=ms=>new Promise(done=>setTimeout(done,ms));
// Work in short steps while a game is running, so its cars keep moving. Work
// ahead of time takes longer breaks and makes way for taps and rushed cities.
function pacer(c){
 let since=performance.now();
 return async()=>{
   const rush=rushed.has(c.id);
   if(!ready||performance.now()-since<(rush?30:6))return;
   await pause(rush?0:25);
   while(!rushed.has(c.id)&&(pressing||[...rushed].some(id=>worlds[id]&&!built[id])))await pause(50);
   since=performance.now();
 };
}
async function buildWorld(c){
 const rest=pacer(c),files=[];
 if(rushed.has(c.id)||!ready)files.push(...await Promise.all(c.files.map(name=>readMap(name,rest))));
 else for(const name of c.files)files.push(await readMap(name,rest));
 const [base,districts,roads]=files;
 await rest();const map=await prepareMap(base,districts,rest);lampSources.set(map.layers,{data:base,city:c,zones:districts});
 await rest();const stops=loadStops(districts),terminal=installTerminal(stops);
 await rest();const network=await loadStreets(c,roads,stops,rest);
 await rest();const commuters=seedCommuters(districts,stops);
 await rest();
 return {...map,districts,stops,terminal,...network,commuters,...prepareStations(c,districts,stops)};
}
// Put the active city's world on the board.
function enterWorld(w){
 ({layers,reachBox,districts,stops,terminal,junctions,streets,exchange,crossings,commuters,reverseLinks,chargers}=w);
 $('districts').replaceChildren(...w.pins);
 routeCache.clear();streetKey=null;coverageKey='';painted=null;lastClock=-1;
 convertRoads();
 cityButton();
 document.title='Glide · '+cityName();
 $('map').setAttribute('aria-label',cityName()+' service map');
}
// The city's name at the top. A finished one wears its gold badge.
function cityButton(){
 const place=document.querySelector('.city');
 place.dataset.city=cityName();place.classList.toggle('long',cityName().length>10);
 place.innerHTML=(cityDone(city().id)?goldBadge():icon('map-pin'))+'<span>'+cityName()+'</span>';
}
// Fetch cities the player is likely to visit next. A failure can wait until
// they actually go. The page on top opens first, then one city at a time.
let upNext=[],warming=false;
async function warm(list){
 if(navigator.connection?.saveData)return;
 upNext=[...new Set([...list,...upNext])].filter(c=>!worlds[c.id]);
 if(warming||!upNext.length)return;
 warming=true;await pause(600);
 for(let c;c=upNext.shift();)await startWorld(c).catch(()=>{});
 warming=false;
}
const warmOwned=()=>warm(otherCities().map(([c])=>c));

const permitFor=to=>state.others?.[to]?0:Math.round((cityList[to].permit||0)*rankLess('permits'));
const canMove=to=>ready&&!!cityList[to]&&cityList[to]!==city()&&(!!state.others?.[to]||rankIndex()>=1&&state.balance>=permitFor(to));
let moving=false;
// From its name on the map. The shared map stays on but moves in on the city.
async function visitCity(to){
 if(!state.others?.[to])return;
 await switchCity(to);
 if(city().id===to&&metroOn())lookHome();
}
// Leave this city to a manager and take over another, opening it if needed.
async function switchCity(to){
 if(moving||!canMove(to))return;
 const target=cityList[to];
 let world,cover;
 moving=true;
 if(!worldReady(target)){
   cover=document.createElement('div');cover.id='loading';cover.className='moving';cover.textContent='Driving to '+target.name+'…';
   $('board').append(cover);
 }
 try{[world]=await Promise.all([loadWorld(target),loadFarSides(target,state.others?.[to])])}
 catch{toast(target.name+' could not load · Try again');return}
 finally{moving=false;cover?.remove()}
 // The game kept running during a download, so check again.
 if(!canMove(to))return;
 if(takenOver()){stepAside();return}
 const openingNew=!state.others?.[to],here=snapshot(),next=leaveFor(to),there=JSON.parse(packGame(next).text);
 // The cars of all other cities stay as they are.
 for(const [id,b] of Object.entries(there.others))b.trips=next.others[id].trips??[];
 let arrived=false;
 try{
   rememberCity();clearBoard();
   state=there;leaveRegion();
   initDepots(state);for(const [,branch] of otherCities())initDepots(branch);
   initDemand();enterWorld(world);
   // Have the neighbors in place before the map is painted.
   const near=neighboringCities();
   if(state.display.both&&near.every(worldReady))placeMetro(near.map(c=>metroCity(c,built[c.id])));
   resetFleet();
   prev=Date.now();arrived=true;save();
   if(logText(state.manager?.log))toast('While you were gone: '+logText(state.manager.log));
   metroButton();if(state.display.both&&!metroCities.length)await showMetro(true);
   if(city()===target){restoreCity();if(openingNew)playSound('city')}
 }catch(e){
   // Start again, in the city that worked.
   console.error(e);ready=false;
   await Promise.race([arrived?writing:replaceGame(here),pause(5000)]).catch(()=>{});location.reload();
 }
}
// The save as it will be in the next city.
function leaveFor(to){
 const joined=state.others?.[to];
 const {others,...branch}=state,rest={...others,[city().id]:branch};
 delete rest[to];
 const shared={};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','projects','rank','rewarded','styles','styleTold','calm','unlocked','gameId','gameName','research','saved','fractionalPay','activity','regional']){
   shared[k]=branch[k];delete branch[k];
 }
 const size=sizeNow(),now=cityOutlook(...Object.values(size)).income,visit=state.visit;
 // A visit that began before upgrades counted was measured without them.
 if(visit&&!visit.full)visit.size+=now-cityOutlook(size.zones,goalGain(state,city().id,'riders')*state.zones.reduce((n,z)=>n+city().demand[z],0),size.counts).income;
 branch.dividend=leavingRate(now);
 delete branch.size;
 delete branch.visit;
 if(branch.manager)branch.manager={...branch.manager,log:freshLog()};
 shared.balance-=permitFor(to);
 return {...(joined?arriveAt(joined,cityList[to]):initial(to)),...shared,city:to,others:rest,version:4};
}
// Remember how the city stood, to tell later what this visit brought.
function arriveAt(b,c){
 const today=b.reports?.[0];
 if(!Number.isFinite(b.dividend))return b;
 return {...b,visit:{full:true,rate:b.dividend,size:cityOutlook(...Object.values(citySize(b,c))).income,day:today?.day??0,seconds:today?.seconds||0,fares:today?paidFares(today):0}};
}
// Close panels and forget anything picked, drafted or followed.
function clearBoard(){
 resetSoundscape();
 resetControls();
 HTMLDialogElement.prototype.close.call(sheet);
 menu='';lightKey();
 delete sheet.dataset.menu;sheet.innerHTML='';
 $('receipts').replaceChildren();
 metroCities=[];metroFiles=null;
 selectedCar=held=null;following=false;returnToAuto=false;lookedAt=null;backTo=null;
 zoneId=0;buyQty=1;batch=sale=draft=undefined;
 depotDraft={zone:0,tier:1,site:-1};adDraft={kind:0,zone:0,repeat:false};adHour=-1;adRates={};
 fleetIndex=workingCars=allocation=null;rosterPage=0;
 tab=-1;picked=null;selectedModel=0;garageCar=0;tradeTarget=1;garageScroll=0;
 reportDay=null;reportStamp='';
}
