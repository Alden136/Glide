// Each site is attached to the district charging hub. The columns give
// vehicle spaces, construction price and extra public charging ports.
const facilities=[
 ['Starter garage',5,0,0],['Small depot',25,5000,2],['Medium depot',75,35000,4],
 ['Large depot',200,150000,8],['Regional headquarters',500,750000,16],
 ['Autonomous fleet center',1000,3000000,32]
];
const depotSpaces=t=>facilities[t][1]+Math.max(1,Math.floor(facilities[t][1]/10))*level(18);
const depotPrice=(t,from=0)=>(facilities[t][2]-facilities[from][2])*(ownedProject(2)?.75:1);
const siteSpaces=(site,i)=>depotSpaces(site.tier)+(site.annex||0)+(i===0&&ownedProject(2)?25:0);
const capacity=()=>state.depots.reduce((total,site,i)=>total+siteSpaces(site,i),0);
const sitePorts=z=>state.depots.reduce((sum,s)=>sum+(s.zone===z?facilities[s.tier][3]:0),0);
const hubLimit=z=>portLimit()+sitePorts(z);
const maintenanceBays=()=>Math.max(1,Math.ceil(capacity()/25))*(1+level(21));
const runningRate=(n=state.cars)=>2*n;
const fmt=n=>n.toLocaleString('en-US');
function initDepots(branch,oldSave=false){
 if(!branch||branch.depots)return;
 const garage={zone:0,tier:0};
 // Preserve pre-depot entitlements once, including both company branches.
 const oldLimit=oldSave?4+4*branch.zones.length+4*level(18)+(ownedProject(2)?24:0):0;
 const extra=Math.max(oldLimit,branch.cars)-siteSpaces(garage,0);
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
 return {cost:depotPrice(tier,from),spaces:depotSpaces(tier)-(existing?depotSpaces(from):0),
   ports:facilities[tier][3]-facilities[from][3]};
}
function buildDepot(){
 const q=depotQuote();
 if(!q||q.cost>state.balance)return;
 const {site,zone,tier}=depotDraft;
 state.balance-=q.cost;
 if(site===-1)state.depots.push({zone,tier});
 else state.depots[site].tier=tier;
 state.ports[zone]=(state.ports[zone]||0)+q.ports;
 markChange('depots');planCharging();fillPorts();fillWorkshops(fleet);
 chooseSite(-1,zone);drawMap();show('depots');
 toast('Depot online · +'+q.spaces+' spaces');
}
const depotIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V8l9-5 9 5v13H3ZM7 21V11h10v10M7 14h10M7 17h10"/></svg>';
function depotArt(t){
 const colors=['#8bd6ff','#93eac0','#fabf2c','#acbaff','#ffab79','#acedd4'];
 const bays=Math.min(4,2+Math.floor(t/2)),w=bays*23+10;
 return '<svg class="depot-art" viewBox="0 0 126 85" aria-hidden="true">'+
 '<path fill="#131d21" d="M1 65 59 47 125 65 65 84Z"/><g transform="translate('+((126-w)/2-5)+' 0)">'+
 '<path fill="#60747b" stroke="#152123" stroke-width="2" d="M0 32 12 23h'+w+'v32l-12 10H0Z"/>'+
 '<rect y="32" width="'+w+'" height="33" rx="1" fill="'+colors[t]+'" stroke="#142023" stroke-width="2"/>'+
 '<path fill="#e5e8d8" stroke="#142023" stroke-width="2" d="M-2 33 11 21h'+(w+4)+'l-13 12Z"/>'+
 Array.from({length:bays},(_,i)=>'<g transform="translate('+(6+23*i)+' 0)"><path fill="#303e43" stroke="#142023" stroke-width="2" d="M0 65V43h19v22Z"/><path stroke="#708a8b" d="M2 46h15M2 50h15M2 54h15"/><path stroke="#f8f5d0" stroke-width="3" d="M6 38h7"/><path fill="#f9bf32" d="M2 63v-4l3-3h9l3 3v4Z"/><path stroke="#fcf7d7" stroke-width="2" d="M4 61h3m5 0h3"/></g>').join('')+'</g></svg>';
}
function spaceMeter(){
 const cap=capacity(),left=cap-fleet.length;
 return '<div class="depot-summary"><div class="ledger"><b>'+fmt(fleet.length)+' / '+fmt(cap)+' cars</b><small>'+fmt(left)+' free</small></div>'+
 '<div class="bay-meter"><i style="width:'+100*fleet.length/cap+'%"></i></div></div>';
}
function depotPanel(){
 const bays=maintenanceBays(),focus=depotDraft.zone;
 let html=garageTabs('depots')+spaceMeter()+'<div class="ledger"><small>'+bays+' service bay'+(bays===1?'':'s')+' · '+state.depots.length+' site'+(state.depots.length===1?'':'s')+'</small>'+cash+'</div>'+
 (state.zones.some(buildable)?button('newdepot',icon('plus')+'Build a depot'):button('expand',icon('map-pin')+'Open another district'))+
 '<p>Build at a charging hub or upgrade for the price difference. Each district can add another depot once its current one reaches full size. The starter garage has its own site.</p>';
 const sites=state.depots.map((s,i)=>({...s,i})).sort((a,b)=>Number(b.zone===focus)-Number(a.zone===focus));
 for(const s of sites){
   html+='<section class="site"><div class="site-main">'+depotArt(s.tier)+'<div><small>'+byName(s.zone)+' · #'+(s.i+1)+'</small><b>'+facilities[s.tier][0]+'</b><span>'+fmt(siteSpaces(s,s.i))+' spaces</span></div></div>'+
     (s.annex?'<small>Includes '+s.annex+' spaces from your previous garage.</small>':'')+
     (s.i===0&&ownedProject(2)?'<small>Includes 25 regional office spaces.</small>':'')+
     '<div class="site-actions">'+button('finddepot-'+s.zone,icon('locate-fixed')+'Locate','branch')+
     (s.tier<facilities.length-1?button('improve-'+s.i,'Upgrade · '+short(depotPrice(s.tier+1,s.tier)),'cost'):'<b>Max size</b>')+'</div></section>';
 }
 return html+button('tab-3',icon('chevrons-up')+'Depot research'+icon('chevron-right'),'entry op-link');
}
function depotOrder(){
 const {site,zone,tier}=depotDraft,q=depotQuote(),existing=state.depots[site];
 const select=(key,label,options,value)=>'<label class="depot-field">'+label+'<select data-depot="'+key+'">'+options.map(([i,name])=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 return button('depots','‹ All depots','back-fleet')+'<div class="ledger"><b>'+cityName()+'</b>'+cash+'</div>'+
 (existing?'<p>'+facilities[existing.tier][0]+' #'+(site+1)+' · '+byName(zone)+'</p>':select('zone','District',state.zones.filter(buildable).map(z=>[z,byName(z)]),zone))+
 select('tier','Facility',facilities.flatMap(([name],t)=>t>(existing?.tier||0)?[[t,name+' · '+fmt(depotSpaces(t))+' spaces']]:[]),tier)+
 '<div class="op-card build-preview">'+depotArt(tier)+'<small>'+byName(zone)+'</small><strong>+'+fmt(q.spaces)+'</strong><b>Vehicle spaces</b></div>'+
 summaryRow('Fleet capacity',fmt(capacity())+' → '+fmt(capacity()+q.spaces))+
 summaryRow('Local charging ports',(state.ports[zone]||0)+' → '+((state.ports[zone]||0)+q.ports))+
 summaryRow(existing?'Upgrade cost':'Construction',money(q.cost))+
 (ownedProject(2)?'<p>Regional headquarters discount applied · 25%</p>':'')+
 button('construct',(existing?'Upgrade':'Build')+' · '+money(q.cost))+'<small id="depot-gap"></small>';
}
function locateDepot(zone){
 const [x,y]=stops[chargers[zone]].point;
 following=false;sheet.close();Object.assign(view,{x,y,k:Math.max(fit,.21),auto:false});drawMap();
}
function openDepotAction(a,id){
 if(a==='depots'||a.startsWith('depotmap-')){
   chooseSite(-1,id||0);show('depots');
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
 const carry=state.arrivalCarry??={};
 const pending=(carry[z]||0)+seconds*rate/60;
 const added=Math.floor(pending+1e-9);
 carry[z]=pending-added;
 const requests=state.queue[z]+added,limit=Math.ceil(rate/2);
 if(requests>limit)d.missed=(d.missed||0)+requests-limit;
 state.queue[z]=Math.min(limit,requests);
 adArrivals(z,seconds);
}
function served(n=1){
 const d=currentDay();
 d.accepted=(d.accepted||0)+n;
}
function missedText(d){
 const missed=Math.round(d.missed||0),total=missed+(d.accepted||0);
 return total?fmt(missed)+' · '+Math.round(100*missed/total)+'%':'—';
}
function smartTopUp(c){
 if(!level(10)||c.battery>=.55||tier(stops[c.drop].zone)>0)return false;
 const hub=nearest[c.drop].station;
 // Leave one plug for mandatory charging and include cars already en route.
 let spare=state.ports[hub]-1;
 for(const v of workingCars||fleet){
   if(v.station===hub&&['heading','queue','charging'].includes(v.power))spare--;
   if(spare<=0)return false;
 }
 return spare>0;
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
 const seconds=2-.25*level(20)+(miles+.45)*secondsPerMile/fleet.length*traffic/Math.max(1,requests);
 f.target=Math.max(1,Math.ceil(requests*seconds/(60*.80*(shared/fleet.length))));
 f.used=f.pickup+f.loaded;
 f.utilization=Math.round(100*f.used/fleet.length);
 return f;
}
function fleetAdvice(f){
 const gap=f.target-fleet.length;
 if(f.queue>Math.max(1,.1*fleet.length))return 'Charging queues are high. Add local ports before buying more cars.';
 if(f.workshop>Math.max(1,.05*fleet.length))return 'Service bays are full. Upgrade Maintenance Centers to reduce the wait.';
 if(gap>0)return 'At 80% utilization, you may need '+fmt(gap)+' more '+(gap===1?'car.':'cars.');
 if(gap<0)return fmt(-gap)+' above the current target. Check peak hours before expanding.';
 return 'Fleet size matches current demand.';
}
function fleetReport(d){
 if(d!==state.reports[0]){
   return '<h3>Service coverage</h3>'+summaryRow('Trip utilization',Math.round(100*d.trip/Math.max(1,totalTime(d)))+'%')+
     summaryRow('Missed requests',missedText(d));
 }
 const f=fleetStats();
 return '<h3>Fleet now</h3><div class="util-card"><div class="op-grid">'+stat('Cars owned',fmt(fleet.length))+stat('Utilization',f.utilization+'%')+stat('Suggested',fmt(f.target))+'</div>'+
 '<div class="timebar">'+[f.loaded,f.pickup,f.charge,f.service,f.moving,f.idle].map((n,i)=>'<span style="width:'+100*n/fleet.length+'%;background:var(--seg'+i+')"></span>').join('')+'</div>'+
 '<div class="fleet-keys">'+['On board','To pickup','Charging¹','Service','Moving','Idle'].map((name,i)=>'<span><i style="background:var(--seg'+i+')"></i>'+name+'<b>'+fmt([f.loaded,f.pickup,f.charge,f.service,f.moving,f.idle][i])+'</b></span>').join('')+'</div></div>'+
 summaryRow('Missed today',missedText(d))+summaryRow('Waiting for a plug',fmt(f.queue))+
 summaryRow('Service bays in use',(f.service-f.workshop)+' / '+maintenanceBays())+
 summaryRow('Waiting for service',fmt(f.workshop))+
 '<small>¹ Includes cars driving to a charger and waiting. Utilization counts pickups and passenger trips. The target uses current requests, traffic, trip length, car speeds and sharing.</small>'+
 button('garage','<b>Fleet planning</b>'+fleetAdvice(f)+icon('chevron-right'),'tip');
}
function fleetGuide(add=0){
 const f=fleetStats(),n=fleet.length+add;
 return '<div class="fleet-guide" id="fleet-plan" data-hour="'+hour()+'" data-add="'+add+'"><div class="ledger"><span>Suggested now</span><b>'+fmt(f.target)+(f.target===1?' car':' cars')+'</b></div>'+
 '<div class="ledger"><span>'+(add?'After purchase':'Ownership cost')+'</span><b>'+short(runningRate(n))+'/min</b></div>'+
 '<small>'+(add&&n>f.target?'This would put you '+fmt(n-f.target)+' above the current target. Idle cars still cost $2/min.':fleetAdvice(f))+'</small></div>';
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
 for(const z of state.zones){
   const q=idx.idle[z];
   if(!q.size)continue;
   let remaining=Math.floor(state.queue[z])+(state.contracts[z]||0);
   // Try one nearby or scheduled booking as well. This keeps very large
   // queues from all driving toward a single open pickup.
   if(priority!=null||city().neighbors[z].some(i=>state.queue[i]>=1)||level(3)&&state.clock%5===0)remaining++;
   for(const c of q){
     if(remaining--<=0)break;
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
 if(c.waiting)return {idle:[c.drop,c.model||0,c.battery,c.tripsDone||0,c.waitingSince,c.packBase||0,c.heading||0,c.justMoved||false]};
 const {approach,ride,route,period,progress,needsRoute,startProgress,...saved}=c;
 if(c.power&&c.power!=='moving'&&!c.intercity&&!c.airport){
   delete saved.roadIds;delete saved.parts;delete saved.pool;
 }
 return saved;
}
function restoreIdle(saved){
 const [drop,model,battery,tripsDone,waitingSince,packBase,heading,justMoved]=saved.idle;
 const c={drop,model,battery,tripsDone,waitingSince,packBase,heading,justMoved};
 park(c,drop);return c;
}
function hasExpress(key){
 for(const c of workingCars||fleet)if(c[key])return true;
 return false;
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
   const c={battery:1,model:type};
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
 let html=button('garage','‹ My cars','back-fleet')+'<p>Recover half the base price and stop paying ownership costs for idle cars. Keep at least one car. Sales renumber the remaining fleet.</p>';
 if(!choices.length||fleet.length<=1)return html+'<div class="tip">No spare idle cars right now.</div>';
 const max=saleLimit();
 return html+'<label class="depot-field">Model<select id="sale-model">'+choices.join('')+'</select></label>'+
 '<label class="op-select">Quantity · up to '+max+'<input type="number" id="sale-qty" value="'+sale.qty+'" min="1" max="'+max+'"></label>'+
 summaryRow('New ownership cost',short(runningRate(fleet.length-sale.qty))+'/min')+
 summaryRow('Sale proceeds',money(resale()))+
 '<p>Only parked cars will be sold. Pause service to hold the current selection.</p>'+
 button('sell','Sell '+sale.qty+' × '+models[sale.model][0]+' for '+money(resale()))+button('garage','Cancel','entry');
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
