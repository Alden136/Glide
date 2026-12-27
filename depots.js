// Each site is attached to the district charging hub. The columns give
// vehicle spaces, construction price and extra public charging ports.
const facilities=[
 ['Starter garage',5,0,0],['Small depot',25,5000,2],['Medium depot',75,35000,4],
 ['Large depot',200,150000,8],['Regional headquarters',500,750000,16],
 ['Autonomous fleet center',1000,3000000,32]
];
const depotSpaces=(t,b=state)=>Math.floor((facilities[t][1]+Math.max(1,Math.floor(facilities[t][1]/10))*level(18))*(hasSkill(b,'roomy')?1.25:1));
const depotPrice=(t,from=0,b=state)=>Math.round((facilities[t][2]-facilities[from][2])*(ownedProject(2)?.75:1)*staffPrice(b,fleetCare)/50)*50;
const siteSpaces=(site,i,b=state)=>depotSpaces(site.tier,b)+(site.annex||0)+(i===0&&ownedProject(2)?25:0);
// Cars that came while there was more room can stay.
const capacity=()=>Math.max(fleet.length,state.depots.reduce((total,site,i)=>total+siteSpaces(site,i),0));
const sitePorts=z=>state.depots.reduce((sum,s)=>sum+(s.zone===z?facilities[s.tier][3]:0),0);
const hubLimit=z=>kindRoom(kindAt(z))+sitePorts(z);
const maintenanceBays=()=>Math.max(1,Math.ceil(capacity()/25))*(1+level(21))+2*state.depots.filter(s=>hasAddon(s,workshop)).length;
const growPrice=(site,tier,b=state)=>depotPrice(tier,site.tier,b)+addonGrowth(site,tier,b);
const runningRate=(cars=fleet)=>cars.reduce((sum,c)=>sum+model(c)[7],0);
const fmt=n=>n.toLocaleString('en-US');
function initDepots(branch,oldSave=false){
 if(!branch||branch.depots)return;
 const garage={zone:0,tier:0};
 // Preserve pre-depot entitlements once, including both company branches.
 const oldLimit=oldSave?4+4*branch.zones.length+4*level(18)+(ownedProject(2)?24:0):0;
 const extra=Math.max(oldLimit,branch.cars)-siteSpaces(garage,0,branch);
 if(extra>0)garage.annex=extra;
 branch.depots=[garage];
}
function upkeep(d,step){
 // No retroactive ownership charges for a period before the depot update.
 if(state.version<3)return 0;
 const accrued=(state.accruedCost||0)+runningRate()*step/60;
 const cost=Math.floor(accrued+1e-9);
 state.accruedCost=accrued-cost;
 if(!cost)return 0;
 d.expenses=(d.expenses||0)+cost;
 d.ownership=(d.ownership||0)+cost;
 const ledger=d.ledger??=[0,0,0,0,0];
 ledger[5]=(ledger[5]||0)+cost;
 return cost;
}
function fillWorkshops(cars){
 let free=maintenanceBays();
 const waiting=[];
 for(const c of cars){
   if(c.power==='service')free--;
   else if(c.power==='workshop')waiting.push(c);
 }
 if(free<1)return;
 waiting.sort((a,b)=>a.joined-b.joined);
 for(const c of waiting.slice(0,free)){
   c.power='service';c.phase=9;c.remaining=5*(1-.3*level(21));
 }
}
// A hub expands its current building first. Fully developed centers can
// open another site, and the original garage has a separate lot.
const buildable=z=>!state.depots.some((s,i)=>i>0&&s.zone===z&&s.tier<facilities.length-1);
let depotDraft={zone:0,tier:1,site:-1};
function chooseSite(i=-1,z=0){
 const site=state.depots[i];
 depotDraft={site:i,zone:site?.zone??z,tier:(site?.tier||0)+1};
}
function depotQuote(){
 const {site,zone,tier}=depotDraft,existing=state.depots[site],from=existing?.tier||0;
 if(!Number.isInteger(tier)||tier<=from||!facilities[tier]||!state.zones.includes(zone)||
    (site===-1?!buildable(zone):!existing||existing.zone!==zone))return null;
 return {cost:depotPrice(tier,from)+addonGrowth(existing,tier),spaces:depotSpaces(tier)-(existing?depotSpaces(from):0),
   ports:facilities[tier][3]-facilities[from][3]};
}
function buildDepot(){
 const q=depotQuote();
 if(!q||q.cost>state.balance)return;
 const {site,zone,tier}=depotDraft;
 state.balance-=q.cost;
 if(site===-1)state.depots.push({zone,tier});
 else state.depots[site].tier=tier;
 if(!state.ports[zone])state.stations[zone]=curbPlugs;
 state.ports[zone]=(state.ports[zone]||0)+q.ports;
 markChange('depots');planCharging();fillPorts();fillWorkshops(fleet);
 chooseSite(-1,zone);drawMap();openSite(site===-1?state.depots.length-1:site);
 toast('Depot online · +'+q.spaces+' spaces');
}
// The same building as on the map, always by day.
const depotArt=(tier,extras=[])=>garageLook(tier,extras,'day').svg.replace('<svg','<svg class="depot-art"');
const addonSlots=s=>s.tier?'<span class="slots">'+Array.from({length:addonRoom(s)},(_,i)=>s.addons?.[i]!=null?icon(depotAddons[s.addons[i]].icon):'<i></i>').join('')+'</span>':'';
function spaceMeter(){
 const cap=capacity(),left=cap-fleet.length;
 return '<div class="depot-summary"><div class="ledger"><b>'+fmt(fleet.length)+' / '+fmt(cap)+' cars</b><small>'+fmt(left)+' free</small></div>'+
 '<div class="bay-meter"><i style="width:'+100*fleet.length/cap+'%"></i></div></div>';
}
function depotPanel(){
 const focus=depotDraft.zone;
 let html=garagePages('depots')+spaceMeter()+
 (state.zones.some(buildable)?button('newdepot',icon('plus')+'Build a depot'):
   state.zones.length<districts.length?button('expand',icon('map-pin')+'Open another district'):
   '<p>Upgrade a depot to make room for more cars.</p>');
 const sites=state.depots.map((s,i)=>({...s,i})).sort((a,b)=>Number(b.zone===focus)-Number(a.zone===focus));
 for(const s of sites){
   html+=button('site-'+s.i,depotArt(s.tier,s.addons)+'<div class="detail"><small>'+byName(s.zone)+' · #'+(s.i+1)+'</small><b>'+facilities[s.tier][0]+'</b><small>'+fmt(siteSpaces(s,s.i))+' spaces</small>'+addonSlots(s)+'</div>'+icon('chevron-right'),'site');
 }
 return html+button('tab-3',icon('chevrons-up')+'<span class="detail">Depot upgrades</span>'+icon('chevron-right'),'row quiet');
}
function depotOrder(){
 const {site,zone,tier}=depotDraft,q=depotQuote(),existing=state.depots[site];
 const select=(key,label,options,value)=>'<label class="depot-field">'+label+'<select data-depot="'+key+'">'+options.map(([i,name])=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 return (existing?'':select('zone','District',state.zones.filter(buildable).map(z=>[z,byName(z)]),zone))+
 select('tier','Facility',facilities.flatMap(([name],t)=>t>(existing?.tier||0)?[[t,name+' · '+fmt(depotSpaces(t))+' spaces']]:[]),tier)+
 '<div class="op-card build-preview plan">'+depotArt(tier,existing?.addons)+'<small>'+byName(zone)+'</small><strong>+'+fmt(q.spaces)+'</strong><b>spaces</b></div>'+
 summaryRow('Fleet spaces',fmt(capacity()+q.spaces))+
 summaryRow('Plugs here',(state.ports[zone]||0)+q.ports)+
 '<div class="foot"><small id="depot-gap"></small>'+button('construct',(existing?'Upgrade':'Build')+' for '+money(q.cost))+'</div>';
}
function locateDepot(zone){
 const [x,y]=stops[chargers[zone]].point,k=Math.max(fit,.21);
 // While paused, the garage shows below the Resume service button.
 following=false;sheet.close();Object.assign(view,{x,y:y-(state.paused?85/k:0),k,auto:false});drawMap();
}
function openDepotAction(a,id){
 if(a==='depots'||a.startsWith('depotmap-')){
   const here=a==='depots'?[]:sitesIn(id);
   chooseSite(-1,id||0);if(here.length===1)openSite(here[0]);else show('depots');
 }else if(a.startsWith('site-')){
   if(state.depots[id])openSite(id);
 }else if(a.startsWith('addon-'))buyAddon(id);
 else if(a.startsWith('dropaddon-')){
   dropAddon(id);
 }else if(a.startsWith('finddepot-')&&state.zones.includes(id))locateDepot(id);
 else if(a==='newdepot'||a.startsWith('improve-')){
   if(a!=='newdepot'&&(!state.depots[id]||state.depots[id].tier>=facilities.length-1))return true;
   const zone=buildable(depotDraft.zone)?depotDraft.zone:state.zones.find(buildable);
   if(a==='newdepot'&&zone==null)return true;
   chooseSite(a==='newdepot'?-1:id,zone);
   show('construction');
 }else if(a==='construct'&&menu==='construction')buildDepot();
 else return false;
 return true;
}

// Ordinary requests have a finite waiting queue. Record missed and matched
// requests only when resolved, so an open request isn't counted as a loss.
function arrivals(d,z,rate,seconds){
 jobArrivals(z,rate,seconds);
 const carry=state.arrivalCarry??={};
 const pending=(carry[z]||0)+seconds*rate/60;
 const added=Math.floor(pending+1e-9);
 carry[z]=pending-added;
 const requests=state.queue[z]+added,limit=queueLimit(rate);
 if(requests>limit){
   d.missed=(d.missed||0)+requests-limit;
   const where=d.missedIn??={};
   where[z]=(where[z]||0)+requests-limit;
 }
 state.queue[z]=Math.min(limit,requests);
 adArrivals(z,seconds);
}
function served(n=1){
 const d=currentDay();
 d.accepted=(d.accepted||0)+n;
}
function missedText(d){
 const missed=Math.round(d.missed||0),total=missed+(d.accepted||0);
 return total?fmt(missed):'—';
}
function fleetStats(){
 const f={loaded:0,pickup:0,charge:0,idle:0,service:0,moving:0,queue:0,workshop:0};
 let secondsPerMile=0,shared=0,traffic=0;
 for(const c of fleet){
   if(c.waiting)f.idle++;
   else if(c.power==='moving')f.moving++;
   else if(c.power==='service'||c.power==='workshop'){f.service++;if(c.power==='workshop')f.workshop++}
   else if(c.power){f.charge++;if(c.power==='queue')f.queue++}
   else if(c.phase<2)f.pickup++;
   else f.loaded++;
   secondsPerMile+=cruiseSeconds*routeFactor()/model(c)[5];
   shared+=c.model>=4?1.5:level(15)?1.3:1;
 }
 const requests=totalDemand();
 for(const z of state.zones)traffic+=speedFactor(z)*demand(z);
 // Smooth incomplete days toward an estimate based on the current area.
 const prior=Math.min(2.7,.9+.31*Math.sqrt(state.zones.length-1));
 const history=(state.reports||[]).slice(0,3);
 const samples=history.reduce((s,d)=>s+sumValues(d.journeys||{}),0);
 const weight=samples/(samples+20);
 const miles=prior*(1-weight)+typicalMiles()*weight;
 const seconds=2-.25*level(20)+(miles+.45*pickupFactor())*secondsPerMile/fleet.length*traffic/Math.max(1,requests);
 f.target=Math.max(1,Math.ceil(requests*seconds/(60*.80*(shared/fleet.length))));
 f.used=f.pickup+f.loaded;
 f.utilization=Math.round(100*f.used/fleet.length);
 return f;
}
function fleetAdvice(f){
 const gap=f.target-fleet.length;
 if(f.queue>Math.max(1,.1*fleet.length))return 'Cars are queuing for plugs. Add plugs first.';
 if(f.workshop>Math.max(1,.05*fleet.length))return 'Service bays are full. Add a depot Workshop.';
 if(gap>0)return 'About '+fmt(gap)+' more '+(gap===1?'car':'cars')+' would keep up with riders.';
 if(gap<0)return 'You have '+fmt(-gap)+' more '+(gap===-1?'car':'cars')+' than you need now.';
 return 'Your fleet matches demand.';
}
function fleetNow(){
 const f=fleetStats(),groups=[['On board',f.loaded],['To pickup',f.pickup],['Charging',f.charge],['Service',f.service],['Moving',f.moving],['Idle',f.idle]];
 return '<div class="timebar">'+groups.map(([,n],i)=>'<span style="width:'+100*n/fleet.length+'%;background:var(--seg'+i+')"></span>').join('')+'</div>'+
 '<div class="fleet-keys">'+groups.map(([name,n],i)=>'<span><i style="background:var(--seg'+i+')"></i>'+name+'<b>'+fmt(n)+'</b></span>').join('')+'</div>'+
 summaryRow('Waiting for a plug',fmt(f.queue))+summaryRow('Service bays',(f.service-f.workshop)+' of '+maintenanceBays());
}
// One line on how many cars the city needs right now.
function fleetGuide(add=0){
 const f=fleetStats();
 return '<p id="fleet-plan" data-hour="'+hour()+'" data-add="'+add+'">About '+fmt(f.target)+(f.target===1?' car':' cars')+' needed. You have '+fmt(fleet.length)+'.</p>';
}

// Parked vehicles are kept in district queues. They wake for demand rather
// than forcing a route search per car per second in an oversupplied city.
const largeFleet=()=>fleet.length>96;
let fleetIndex=null,workingCars=null,allocation=null;
function invalidateFleet(){
 fleetIndex=null;allocation=null;
}
function indexFleet(){
 if(!largeFleet())return null;
 if(fleetIndex?.fleet===fleet&&fleetIndex.size===fleet.length)return fleetIndex;
 const active=new Set(),idle=districts.map(()=>new Set());
 for(const c of fleet){
   if(c.waiting)idle[stops[c.drop].zone].add(c);
   else active.add(c);
 }
 for(const [z,set] of idle.entries())idle[z]=new Set([...set].sort((a,b)=>a.waitingSince-b.waitingSince));
 return fleetIndex={fleet,size:fleet.length,active,idle};
}
function dispatchStandby(idx,available){
 const priority=state.plan?.z;
 // A change in reserve can make a parked car need power even without
 // a waiting passenger. Its charge can only increase while it is parked.
 const reserve=lowEnough(),check=reserve!==idx.reserve,topUp=topUpAt();
 idx.reserve=reserve;
 const spare=topUp?freePlugs(idx.active):null;
 for(const z of state.zones){
   const q=idx.idle[z];
   if(!q.size)continue;
   let remaining=Math.floor(state.queue[z])+(state.contracts[z]||0);
   // Try one nearby or scheduled booking as well. This keeps very large
   // queues from all driving toward a single open pickup.
   if(priority!=null||city().neighbors[z].some(i=>state.queue[i]>=1)||level(3)&&state.clock%5===0)remaining++;
   if(!remaining&&!check&&!topUp)continue;
   const ready=jobs.some((_,job)=>jobWaiting(job,z))?
     [...q].sort((a,b)=>jobWaiting(jobOf(b),z)-jobWaiting(jobOf(a),z)):q;
   for(const c of ready){
     if(!check&&!topUp&&remaining<=0)break;
     if(!check||!needsCharge(c)){
       const station=topUp&&nearest[c.drop].station;
       if(topUp&&c.battery<topUp&&spare[station]>0)spare[station]--;
       else if(remaining>0)remaining--;
       else continue;
     }
     q.delete(c);idx.active.add(c);available.push(c);
   }
 }
}
function forecastAllocation(){
 const local=districts.map((_,z)=>workingCars?fleetIndex.idle[z].size:0);
 for(const c of workingCars||fleet){
   const z=stops[c.drop].zone;
   if(c.power==='queue'||c.power==='charging'||c.power==='service'||c.power==='workshop')continue;
   local[z]++;
 }
 return local;
}
function saveVehicle(c){
 // The parked majority of a mature fleet needs no old booking geometry.
 if(c.waiting)return {idle:[c.drop,c.model||0,c.battery,c.tripsDone||0,c.waitingSince,c.packBase||0,c.heading||0,c.justMoved||false,...(c.shine?[c.shine,c.washer]:[])]};
 const {farIds,approach,ride,route,period,progress,needsRoute,startProgress,...saved}=c;
 if(c.power&&c.power!=='moving'&&!c.intercity&&!c.airport){
   delete saved.roadIds;delete saved.parts;delete saved.pool;
 }
 return packCar(saved);
}
// A browser keeps about five million characters. Thousands of cars in many
// cities only fit without names and in one character per street. The order of
// this list is part of every save, so new names go at the end.
const carKeys=['p','battery','model','from','pickup','drop','rider','miles','busy','fullFare','fare','emptyMiles','curb','dwell','board','arrival','phase','tripsDone','airport','intercity','roadIds','returning','corporate','highway','place','pool','kind','boardLevel','justMoved','driveMiles','waiting','station','pathIds','toStation','power','joined','remaining','call','far','farBack','crossing','packBase','heading','shine','washer','waitingSince'];
// Characters that mean something in a page or stand in pairs are left out.
const packRoads=ids=>Array.isArray(ids)&&ids.every(id=>id>0&&id<62000)?ids.map(id=>String.fromCharCode(id+(id<0xd700?256:2304))).join(''):ids;
const openRoads=text=>typeof text==='string'?Array.from(text,s=>{const n=s.charCodeAt(0);return n-(n<0xd800?256:2304)}):text;
function packCar(c){
 if(!c||c.idle||c.car||Array.isArray(c)||typeof c!=='object')return c;
 // The miles in each district follow from the streets.
 const {parts,...rest}=c,more=parts&&!c.roadIds?{parts}:{},car=[];
 for(const [k,v] of Object.entries(rest)){
   if(v===undefined)continue;
   const i=carKeys.indexOf(k);
   if(i<0)more[k]=v;else car[i]=k==='roadIds'?packRoads(v):v;
 }
 for(let i=0;i<car.length;i++)car[i]??=i in car?null:[]; // an empty list is a gap
 return Object.keys(more).length?{car,more}:{car};
}
function openCar(t){
 if(!Array.isArray(t?.car))return t;
 const c={...t.more};
 t.car.forEach((v,i)=>{if(carKeys[i]&&!(Array.isArray(v)&&!v.length))c[carKeys[i]]=v});
 if(c.roadIds!=null)c.roadIds=openRoads(c.roadIds); // empty at the border itself
 return c;
}
// Browsers read objects of one form fastest. Every car has all of its fields
// from the start, empty at first, and none is ever added or deleted.
const blankCar=u=>({
 p:u,battery:u,model:u,from:u,pickup:u,drop:u,rider:u,miles:u,busy:u,fullFare:u,fare:u,
 emptyMiles:u,curb:u,dwell:u,board:u,arrival:u,phase:u,tripsDone:u,airport:u,intercity:u,roadIds:u,
 returning:u,corporate:u,highway:u,place:u,pool:u,kind:u,boardLevel:u,justMoved:u,driveMiles:u,
 waiting:u,station:u,pathIds:u,toStation:u,power:u,joined:u,remaining:u,call:u,far:u,farBack:u,
 crossing:u,packBase:u,heading:u,shine:u,washer:u,waitingSince:u,farIds:u,parts:u,ride:u,
 approach:u,route:u,progress:u,period:u,startProgress:u,dispatchAt:u,needsRoute:u,justDropped:u,
 chargeNext:u
});
function restoreIdle(saved){
 const [drop,model,battery,tripsDone,waitingSince,packBase,heading,justMoved,shine,washer]=saved.idle;
 const c=Object.assign(blankCar(),{drop,model,battery,tripsDone,waitingSince,packBase,heading,justMoved});
 if(shine)Object.assign(c,{shine,washer});
 park(c,drop);return c;
}
function ensureRoute(c){
 if(c?.needsRoute&&!c.power&&!c.waiting){connect(c);c.needsRoute=false}
}
function deployCars(qty,type){
 invalidateFleet();
 if(fleet.length+qty<=96){
   for(let i=0;i<qty;i++){state.cars++;fleet.push(newCar(fleet.length,type))}
   return;
 }
 // Stage large purchases in proportion to the current pickup forecast.
 const zones=state.zones.map(z=>({z,requests:demand(z),n:0}));
 for(const c of fleet)zones.find(v=>v.z===stops[c.drop].zone).n++;
 for(let i=0;i<qty;i++){
   const area=zones.reduce((a,b)=>a.requests/(a.n+1)>b.requests/(b.n+1)?a:b);
   const ids=districts[area.z].stationIds;
   const c=blankCar();c.battery=1;c.model=type;
   park(c,ids[area.n++%ids.length]);fleet.push(c);state.cars++;
 }
}

const pageSize=24;
let rosterPage=0;
function pageCars(fn){
 const start=rosterPage*pageSize;
 return fleet.slice(start,start+pageSize).map((c,i)=>fn(c,start+i));
}
function rosterPager(){
 const count=Math.ceil(fleet.length/pageSize);
 if(count<2)return '';
 return '<label class="pager">Car numbers<select aria-label="Car numbers" id="roster-page">'+
 Array.from({length:count},(_,i)=>'<option value="'+i+'" '+(i===rosterPage?'selected':'')+'>#'+(i*pageSize+1)+' – #'+Math.min(fleet.length,(i+1)*pageSize)+'</option>').join('')+'</select></label>';
}

// Sell only parked, unassigned cars. Validate again on confirmation since
// demand can change while the player reviews an offer.
let sale;
function idleStock(){
 const counts=models.map(()=>0);
 for(const c of fleet)if(c.waiting)counts[c.model||0]++;
 return counts;
}
function saleLimit(){return Math.min(fleet.length-1,idleStock()[sale.model]||0)}
function resale(){return Math.floor(models[sale.model][1]/2)*sale.qty}
function salePanel(){
 const choices=idleStock().flatMap((n,i)=>n?['<option value="'+i+'" '+(i===sale.model?'selected':'')+'>'+models[i][0]+' · '+n+' idle</option>']:[]);
 if(!choices.length||fleet.length<=1)return '<div class="empty"><b>No spare idle cars right now</b></div>';
 const max=saleLimit();
 return '<label class="op-select">Model<select id="sale-model">'+choices.join('')+'</select></label>'+
 '<label class="op-select">How many, up to '+fmt(max)+'<input type="number" id="sale-qty" value="'+sale.qty+'" min="1" max="'+max+'"></label>'+
 summaryRow('Saves',short(models[sale.model][7]*sale.qty)+' a minute')+
 '<div class="foot">'+button('sell','Sell '+fmt(sale.qty)+' for '+money(resale()))+'</div>';
}
function sellParked(){
 if(!Number.isInteger(sale.qty)||sale.qty<1||sale.qty>saleLimit()){
   toast('Idle fleet changed · review quantity');openSale();return;
 }
 let left=sale.qty;
 const remove=new Set();
 for(let i=fleet.length-1;i>=0&&left>0;i--){
   const c=fleet[i];
   if(c.waiting&&(c.model||0)===sale.model){remove.add(c);left--}
 }
 fleet=fleet.filter(c=>!remove.has(c));
 if(remove.has(selectedCar)){following=false;selectedCar=null}
 lastVisible.clear();invalidateFleet();
 state.balance+=resale();state.cars=fleet.length;
 if(state.plan)state.plan.cap=Math.min(fleet.length,state.plan.cap);
 markChange('fleet size');garageScroll=0;show('garage');
 toast('Sold '+sale.qty+' · +'+money(resale()));
}
function openSale(){
 sale={model:Math.max(0,idleStock().findIndex(n=>n)),qty:1};show('sale');
}
