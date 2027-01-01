// Charging stations. A district has one, of one kind: curb plugs, a fast hub or
// a swap station. `size` is what it starts with and can grow to, `price` what
// the first one costs, and `more` how much dearer each further one gets.
const curbPlugs=0,fastHub=1,swapStation=2;
const stationKinds=[
 {name:'Curb plugs',seconds:60,size:[2,8],price:1200,more:1,unit:'plug',grow:450,good:'Quiet areas'},
 {name:'Fast hub',seconds:30,size:[4,12],price:3000,more:1.03,unit:'plug',grow:450,good:'Most areas'},
 {name:'Swap station',seconds:3,size:[6,12],price:9000,more:1.04,unit:'pack',grow:1000,good:'Busy areas'}
];
// branch.stations holds the kind by district. One without an entry is a fast
// hub: the first station Downtown, and all from before there were kinds.
const kindAt=(z,b=state)=>b.stations?.[z]??fastHub;
const usesPacks=z=>kindAt(z)===swapStation;
const kindRoom=kind=>stationKinds[kind].size[1]+(kind===fastHub?4*level(19):0);
const kindStart=kind=>stationKinds[kind].size[0]+(kind===fastHub?2*level(19):0);
const fillTime=(kind,fast=level(9),branch=state)=>stationKinds[kind].seconds*(kind===swapStation?1:1-.1*fast)/fillPace(branch);
// What a station really has, with what a manager adds.
const plugsAt=z=>state.ports[z]?state.ports[z]+extraPlugs(state):0;
// The same at one district, where a depot may have fast chargers.
const fillAt=(z,kind=kindAt(z))=>fillTime(kind)/(kind!==swapStation&&servedBy(quickPlugs).has(z)?2:1);
// How long a battery takes on average over the stations of this city.
function usualFill(){
 const own=state.zones.filter(z=>state.ports[z]);
 return own.length?own.reduce((n,z)=>n+fillAt(z),0)/own.length:fillTime(fastHub);
}
// Stations that came for free do not make the next one dearer.
const kindCount=(kind,b)=>Object.entries(b.stations||{}).filter(([z,k])=>k===kind&&b.ports?.[z]).length-(kind===swapStation?b.freeSwaps||0:0);
// What it costs to have this kind here. An existing station counts toward it.
function stationPrice(kind,z,b=state,deal=chargingDeal()){
 const {price,more}=stationKinds[kind],now=b.ports?.[z]?kindAt(z,b):-1;
 return kind<=now?Infinity:Math.round(deal*(price*more**kindCount(kind,b)-(stationKinds[now]?.price||0))/50)*50;
}
const kindLocked=kind=>kind===swapStation&&!level(12);
const growCost=(kind,n,deal)=>Math.round(deal*stationKinds[kind].grow*n);
function setStation(z,kind){
 const price=stationPrice(kind,z);
 if(!state.zones.includes(z)||kindLocked(kind)||!(price<=state.balance))return;
 markChange('ports');state.balance-=price;
 state.ports[z]=Math.max(kindStart(kind),Math.min(state.ports[z]||0,kindRoom(kind)+sitePorts(z)));
 state.stations[z]=kind;delete state.packs?.[z];
 planCharging();fillPorts();drawMap();
}

// A swap takes a full pack at once. The used one is ready again some time later.
const packTime=()=>45*(1-.1*level(9))/fillPace(state);
const packsOut=z=>(state.packs?.[z]||[]).filter(t=>t>state.clock+1e-8);
const packsReady=z=>Math.max(0,plugsAt(z)-packsOut(z).length);
// What every open district has for cars that come to charge.
const allPlugs=()=>{const list=[];for(const z of state.zones)list[z]=usesPacks(z)?packsReady(z):plugsAt(z);return list};
const nextPack=z=>Math.min(...packsOut(z))-state.clock;
function takePack(z){(state.packs??={})[z]=[...packsOut(z),state.clock+packTime()]}

// Games from before there were kinds. Battery Swapping used to work at every
// station, so its owners get swap stations in their ten busiest districts.
function initStations(){
 for(const [c,b] of [[city(),state],...otherCities()]){
   if(b.stations)continue;
   b.stations={};b.ports??={0:2};
   if(!level(12))continue;
   const busy=b.zones.filter(z=>b.ports[z]).sort((x,y)=>c.demand[y]-c.demand[x]).slice(0,10);
   for(const z of busy)b.stations[z]=swapStation;
   b.freeSwaps=busy.length;
 }
}
const soundStations=b=>(b.stations==null||typeof b.stations==='object'&&!Array.isArray(b.stations)&&Object.values(b.stations).every(k=>whole(k)&&k<stationKinds.length))&&
 (b.packs==null||typeof b.packs==='object'&&Object.values(b.packs).every(l=>Array.isArray(l)&&l.every(Number.isFinite)))&&(b.freeSwaps==null||whole(b.freeSwaps));

// One station's own page.
const countUnits=(n,kind)=>n+' '+stationKinds[kind].unit+(n===1?'':'s');
const stationArt=(kind,n)=>stationLook(kind,stationSize(n||1,kind),'day').svg.replace('<svg','<svg class="depot-art"');
function stationUse(z,used,queued){
 const n=plugsAt(z);
 return n?(usesPacks(z)?packsReady(z)+' of '+n+' packs ready':used+' of '+n+' plugs in use')+(queued?' · '+queued+' waiting':''):'No station';
}
function stationPanel(z){
 const n=state.ports[z]||0,now=n?kindAt(z):-1;
 const row=(k,kind)=>{
  if(kind<=now)return '';
  const price=stationPrice(kind,z);
  return '<div class="entry kind">'+stationArt(kind,k.size[0])+'<div class="detail"><b>'+k.name+'</b><small>'+Number(fillAt(z,kind).toFixed(1))+' s · up to '+countUnits(kindRoom(kind)+sitePorts(z),kind)+'</small><small>'+(kindLocked(kind)?'Needs Battery Swapping':k.good)+'</small></div>'+
   '<button class="cost" data-action="kind-'+kind+'"'+(kindLocked(kind)?' disabled':' data-price="'+price+'"')+'>'+money(price)+'</button></div>';
 };
 return (n?'<div class="op-card build-preview site-view">'+stationArt(now,n)+'<small>'+stationKinds[now].name+'</small><strong>'+countUnits(plugsAt(z),now)+'</strong><b id="station-use"></b></div><div class="specs">'+spec('',Number(fillAt(z).toFixed(1))+' s','to fill a battery')+(now===swapStation?spec('',Math.round(packTime())+' s','to refill a pack'):'')+spec('',hubLimit(z),stationKinds[now].unit+'s at most')+'</div>':'')+
 (now<swapStation?'<h3>'+(now<0?'Build a station':'Upgrade')+'</h3>':'')+stationKinds.map(row).join('')+
 (n?'<div class="foot"><div class="pair">'+button('finddepot-'+z,icon('locate-fixed')+'Locate','plain')+
 (n<hubLimit(z)?button('port-'+z,'+2 '+stationKinds[now].unit+'s · '+money(portCost(z))):'<b class="max">Max size</b>')+'</div></div>':'');
}
function updateStation(){
 if(menu!=='station'||!sheet.open)return;
 let used=0,queued=0;
 for(const c of fleet)if(c.station===zoneId){if(c.power==='charging')used++;if(c.power==='queue')queued++}
 setText($('station-use'),stationUse(zoneId,used,queued));
 sheet.querySelectorAll('.kind [data-price]').forEach(el=>{el.disabled=+el.dataset.price>state.balance});
 const grow=sheet.querySelector('.foot [data-action^=port-]');
 if(grow)grow.disabled=portCost(zoneId)>state.balance;
}
