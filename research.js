// Stable numeric IDs keep existing saves compatible. The first three are legacy upgrades.
const branches=[
 ['Driving','route',[0,3,4,5,6,7]],['Energy','zap',[1,8,9,10,11,12]],
 ['Revenue','coins',[2,13,14,15,16,17]],['City','map',[18,19,20,21,22,23]],['Growth','trophy',[24,25,26,27,28,29]],
 ['Trips','map-pin',[30,31,32,33,34]]
];
const models=[
 ['Compact',500,0,22,1,1,'Starter EV'],
 ['Standard',2500,25,28,1.18,1.12,'Balanced'],
 ['Long Range',8000,100,48,1.25,1.14,'Airport specialist'],
 ['Luxury',20000,250,32,2,1,'Double fares'],
 ['RoboVan',45000,500,38,1.35,1.12,'Three riders on shared trips'],
 ['Next-Gen Robotaxi',150000,1000,64,2.25,1.6,'Fastest car · three riders']
];
const model=c=>models[c?.model||0];
const level=id=>state.levels[id]||0;
const upgrades=[
 ['Smart Routing',350,8,[],null,'Cut driving time by 10% per level · per mile in normal traffic',n=>(cruiseSeconds*.9**n).toFixed(1)+'s / mi'],
 ['Battery Density',475,8,[],null,'Add 15% of base range per level · Compact shown',n=>(22*(1+.15*n)).toFixed(1)+' mi'],
 ['Premium Interiors',750,8,[],n=>'+'+20*n+'% fares','Upgrade the entire fleet'],
 ['Predictive Dispatch',1250,1,[0],null,'Reposition idle cars toward the next hour’s pickup demand'],
 ['Traffic Prediction',1750,5,[0],n=>'-'+15*n+'% rush delay','Avoid rush-hour congestion'],
 ['Vehicle Communication',3700,1,[4],null,'Cars share traffic data and cut remaining delays by 30%'],
 ['Advanced Sensors',2600,1,[3],null,'Remove night and storm slowdowns'],
 ['AI Fleet Manager',11500,1,[5,6],null,'Automatically send surplus cars toward predicted shortages and enable repeating daily shifts'],
 ['Regenerative Braking',1350,4,[1],n=>8*n+'% recovered','Recover energy on city streets'],
 ['Fast Charging',1600,4,[1],null,'Reduce full charge time by 20% per level',n=>(32*(1-.2*n)).toFixed(1)+'s'],
 ['Smart Charging',3200,1,[9],null,'Coordinate top-ups below 55% during quiet periods. Keep plugs free for low batteries.'],
 ['Wireless Charging',6500,1,[8],null,'Gain 1% per second while waiting for riders'],
 ['Battery Swapping',24500,1,[10,11],null,'Swap an empty battery in one second'],
 ['Dynamic Pricing',1250,3,[2],n=>'+'+10*n+'% surge','Extra fare on busy pickups'],
 ['In-Car Advertising',1900,5,[2],n=>'+$'+3*n+' per rider','Paid on every completed trip'],
 ['Ride Sharing',5800,1,[13],null,'Take another passenger along the route. They pay for the miles from their pickup to the same destination.'],
 ['Corporate Contracts',7200,1,[14],null,'Six reserved pickups per district at 8 AM. Riders favor workplaces and campuses.'],
 ['Subscription Service',15500,3,[15,16],n=>money(n*400)+'/zone/day','Automatic payment at midnight'],
 ['Depot Expansion',900,5,[],n=>'+'+10*n+'% space','Expand every current and future site. Each level adds 10% of base capacity, rounded down with a minimum of one space per site.'],
 ['Charging Hubs',1800,3,[18],n=>12+4*n+' ports max','Expand station limits and add two free ports per station each level'],
 ['Dedicated Pickup Zones',2400,3,[18],n=>'-'+25*n+'% boarding time','Board faster at both the first and shared pickup'],
 ['Maintenance Centers',4300,3,[19],n=>(1+n)+'× service bays','Service more cars at once. Cut service time by 30% per level after every tenth trip.'],
 ['Regional Dispatch Centers',6500,1,[20],null,'Drive 25% faster on each part of a route inside your selected district'],
 ['Airport Permit',18000,1,[21,22],null,'Open DEN express via I-70 with a terminal charger. Needs 27 mi of available range at departure'],
 ['Local Marketing',650,5,[],n=>n+' at once','Run campaigns that bring in more riders. Each level lets you run one more at the same time.'],
 ['Customer Loyalty',1550,4,[24],n=>10*n+'% repeat chance','Drop-offs can add another request to the destination queue'],
 ['Safety Certification',2250,3,[24],n=>'+'+8*n+'% demand','Raise trust across all zones'],
 ['Event Partnerships',4000,1,[25],null,'Triple Downtown demand and attract riders to Coors Field and Ball Arena from 6–10 PM in Denver'],
 ['City Partnerships',5400,4,[26],n=>'-'+10*n+'% expansion cost','Reduce the price of every new zone'],
 ['Brand Recognition',12000,5,[27,28],n=>'+'+20*n+'% demand','Attract passengers citywide'],
 ['Return Trip Matching',3000,3,[3],n=>20*n+'% chance','After drop-off, take a waiting rider from the same curb. Favor trips back to busy districts when available.'],
 ['Long-Distance Optimization',4200,4,[8],n=>6*n+'% saved','Save battery on passenger miles for journeys of 3 mi or more, excluding DEN express.'],
 ['Destination Prediction',6500,1,[3],null,'Compare two destinations in the same distance band. Favor the one with more pickups forecast at arrival.'],
 ['Highway Navigation',12500,1,[4,5],null,'Use open highway ramps and faster motorway routes where available. Cut DEN express travel time by one sixth.'],
 ['Intercity Service',28000,1,[32,33],null,'Connect Montclair and Northwest Aurora via Colfax. Reserve a rider back and enough battery for both legs.']
];
const requirements=id=>upgrades[id][3].filter(i=>!level(i));
const techPrice=i=>Math.round(upgrades[i][1]*1.85**level(i));
const cost=i=>!upgrades[i]||(i===34&&!linkedCities())||level(i)>=upgrades[i][2]||requirements(i).length?Infinity:techPrice(i);
const portLimit=()=>12+4*level(19);
const dailyPay=()=>400*level(17)*state.zones.length;
const storm=()=>Math.floor(state.clock/15)%31===5;
const eventActive=(id,h=hour())=>city().event?.zone===id&&level(27)&&h>=18&&h<22;
const gameNight=()=>!!city().event&&!!eventActive(city().event.zone);
const speedFactor=id=>{
 const delay=delays[trafficLevel(id)];
 return (delay<=1?delay:1+(delay-1)*(1-.15*level(4))*(level(5)?.7:1))*
   (level(6)?1:1+(night()?.12:0)+(storm()?.25:0))/(level(22)&&id===state.centerZone?1.25:1);
};
let tab=0,selectedModel=0;
function estimate(id){
 // Use current routes as a sample for the *next* bookings. Keep live
 // contracts and fares locked while comparing adjacent research levels.
 const active=fleet.filter(c=>!c.waiting&&!c.power&&!c.airport);
 function income(){
   let supply=0,value=0;
   for(const c of active){
     const z=stops[c.pickup].zone,other=stops[c.drop].zone;
     const time=(c.parts?journeyPeriod(c,level(20)):tripPeriod(c))+
       chargeSeconds()*energyMiles(c,0,c.emptyMiles+c.miles)/rangeMiles(c)+.5*(1-.3*level(21));
     const extra=c.pool?.extra||0,second=c.pool?.zone??z;
     const gross=passengerFare(c,c.miles,c.busy,!!c.intercity||z!==other)+
       extra*passengerFare(c,c.miles*(1-(c.pool?.fraction||0)),tier(second)===2,second!==other);
     supply+=(1+extra)*60/time;value+=gross*60/time;
   }
   return value*(1-overhead()/100)*Math.min(1,totalDemand()/(supply||1))+dailyPay()/6;
 }
 if(id===28&&state.zones.length===districts.length)return 'All districts open';
 if(id===28)return 'Save '+money(zonePrice()-zonePrice(level(28)+1))+' on the cheapest zone';
 if(id===23&&!city().airport)return "Applies in Denver";
 if(id===23)return '≈ '+money(price(25.8,false))+' per outbound ride';
 if(id===30)return 'Needs a spare request at drop-off and at least two districts';
 if(id===31)return 'Starts at 3.00 passenger miles';
 if(id===32)return 'Looks ahead using distance and fleet routing speed';
 if(id===33)return 'Requires a continuous route through open districts';
 if(id===34)return 'One express car at a time per active city';
 if(id===27&&!city().event)return 'Applies in Denver';
 if(id===24)return 'You choose where and when to spend on each campaign';
 const before=income();
 state.levels[id]++;
 let gain;
 try{gain=income()-before}finally{state.levels[id]--}
 return gain>.01?'≈ '+Math.ceil(techPrice(id)/gain)+' min to repay':'Payback varies with use';
}
function tree(){
 const [name,,ids]=branches[tab];
 let html='<div class="tabs">'+branches.map(([label,ic],i)=>button('tab-'+i,icon(ic)+label,'branch'+(i===tab?' chosen':''))).join('')+'</div>';
 html+='<div class="ledger"><b>'+name+' · '+ids.reduce((a,i)=>a+level(i),0)+' / '+ids.reduce((a,i)=>a+upgrades[i][2],0)+'</b>'+cash+'</div>';
 if(tab===5)html+='<div class="trip-note">'+icon('route')+'<span>Passengers can travel between all connected districts. These upgrades improve how the fleet handles longer trips.</span></div>';
 html+='<div class="tree">';
 for(const i of ids){
   const [label,,max,,effect,detail,metric]=upgrades[i],n=level(i),done=n===max,missing=requirements(i);
   const value=v=>String(metric?metric(v):effect?effect(v):v?'On':'Off').replace(/^[+-]0%/,'0%');
   const needs=missing.map(j=>upgrades[j][0]);
   if(i===34&&!linkedCities())needs.push('Montclair and Northwest Aurora coverage');
   const lock=needs.length?'Needs '+needs.join(' + '):'';
   const action=done?strong('Max'):button('level-'+i,money(techPrice(i)),'cost');
   html+='<section class="tech '+(done?'owned':lock?'locked':'')+'"><div class="ledger"><b>'+label+'</b><small>'+n+' / '+max+'</small></div>'+
     '<div class="segments">'+Array.from({length:max},(_,j)=>'<i class="'+(j<n?'filled':'')+'"></i>').join('')+'</div>'+
     '<small>'+detail+'</small><div class="ledger"><span class="effect">'+value(n)+(done?'':' → '+value(n+1))+'</span>'+action+'</div>'+
     (done?'':'<small class="hint">'+(lock||estimate(i))+'</small>');
   if(n&&i===24)html+=button('marketing',icon('megaphone')+'Open Marketing'+icon('chevron-right'),'entry op-link');
   if(n&&i===22){
     const key='centerZone';
     html+='<select aria-label="'+label+' district" data-district="'+key+'">'+state.zones.map(z=>'<option value="'+z+'" '+(state[key]===z?'selected':'')+'>'+districts[z].name+'</option>').join('')+'</select>';
   }
   if(n&&i===34&&intercityOpen())html+=button('colfax','View Colfax express','entry');
   if(n&&i===23&&city().airport)html+=button('airport','View airport corridor','entry');
   html+='</section>';
 }
 return html+'</div><p>Payback uses current city routes, fares, charging and traffic at 1×. Estimates change with the mix of rides. Existing bookings keep their quoted fares.</p>';
}
function showroom(){
 const t=selectedModel,m=models[t],locked=state.rides<m[2],full=state.cars>=capacity();
 return button('bulk','Buy or upgrade in batches','primary')+'<div class="ledger"><b>Fleet '+fmt(state.cars)+' / '+fmt(capacity())+'</b>'+cash+'</div><div class="models">'+
 models.map(([label,,rides],i)=>button('model-'+i,'<span class="art"></span>'+label+'<small>'+(state.rides<rides?rides+' rides':money(carPrice(i)))+'</small>','model car'+(i===t?' chosen':''))).join('')+
 '</div>'+entry(m[0],m[6],strong(fleet.filter(c=>(c.model||0)===t).length+' owned'))+
 entry('Range · fare · speed','Including battery research',strong(rangeMiles({model:t}).toFixed(1)+' mi · '+m[4]+'× · '+m[5]+'×'))+
 (full?'':fleetGuide(1))+
 (locked?'<p id="unlock-model">Unlock at '+m[2]+' rides · '+state.rides+' completed</p>':full?button('depots','Full · Manage depots'):button('purchase','Buy '+m[0]+' · '+money(carPrice(t))))+
 '<p>Prices rise 14% for ten steps, then 6% for ten, then by a fixed amount until step 100. Build or upgrade depots to add spaces.</p>';
}

let terminal;
function installTerminal(){
 terminal=stops.length;
 stops.push({id:terminal,zone:0,street:'DEN · Terminal East',point:airportRoads[0][1].at(-1),links:[]});
}
function express(car,from,inbound){
 clearJourney(car);
 Object.assign(car,{from,pickup:inbound?terminal:33,drop:inbound?33:terminal,airport:true,
   miles:airportRoads[+inbound][0]/1609.344,rider:pick(riders),busy:false,waiting:false,p:0,needsRoute:true});
 car.emptyMiles=pickupMiles(car);
 car.fare=Math.round(price(car.miles,false)*model(car)[4]+3*level(14));
}
function pool(car){
 if(!(level(15)||car.model>=4)||car.intercity||car.airport)return;
 // Use a real curb on the existing route. Never stop on a ramp or freeway.
 let best,meters=0;
 for(let i=0;i<car.roadIds.length-1;i++){
   const link=streets[car.roadIds[i]],zone=link.zone;
   meters+=link.meters;
   const fraction=meters/(car.miles*mile);
   if(link.kind||streets[car.roadIds[i+1]].kind||state.queue[zone]<1||fraction<.15||fraction>.85)continue;
   if(!best||Math.abs(fraction-.5)<Math.abs(best.fraction-.5)){
     best={fraction,point:junctions[link.b],zone};
   }
 }
 if(!best)return;
 const z=best.zone;
 best.extra=Math.min(Math.floor(state.queue[z]),car.model>=4?2:1);
 state.queue[z]-=best.extra;served(best.extra);car.pool=best;
 const full=passengerFare(car,car.miles*(1-best.fraction),tier(z)===2,z!==stops[car.drop].zone),paid=Math.round(full*(1-adCut(z)));
 creditAds(z,best.extra,adRiders(z,best.extra),full,paid);
 car.fare+=best.extra*paid;
}
function rebalance(car,from){
 if(!level(3)||state.autoMoves===false||car.justMoved||state.zones.length<2)return false;
 const home=stops[from].zone;
 const localCars=level(7)?(allocation??=forecastAllocation()):[];
 const pressure=z=>(demand(z,state.clock+15)+3*state.queue[z])/(1+(localCars[z]||0));
 let best=pressure(home),target;
 for(const z of state.zones){
   const depth=hops[home][z];
   if(!depth||depth>3)continue;
   const score=pressure(z)/(1+.45*(depth-1));
   if(score>best){target=z;best=score}
 }
 if(target==null||!moveInto(car,from,target,45))return false;
 if(level(7)){localCars[home]=Math.max(0,localCars[home]-1);localCars[target]++}
 return true;
}
function rideProgress(c,p){
 const u=Math.min(1,Math.max(0,(p-c.arrival-c.board)/(c.curb-c.arrival-c.board)));
 if(!c.pool)return ease(u);
 const f=c.pool.fraction,h=f*(1-c.dwell);
 return u<h?f*ease(u/h):u<h+c.dwell?f:f+(1-f)*ease((u-h-c.dwell)/(1-c.dwell-h));
}
function schedule(c){
 // Existing single-link saves and airport trips retain the original timeline.
 if(!c.parts){
   c.curb=.95;c.dwell=.07;c.board=.05*(1-.25*(c.boardLevel||0));
   c.arrival=(c.curb-c.board)*c.emptyMiles/(c.emptyMiles+c.miles);
   return;
 }
 const board=1-.25*c.boardLevel;
 const drive=cruiseSeconds*(c.emptyMiles+c.driveMiles);
 const time=1+board*(c.pool?2:1)+drive;
 c.board=board/time;c.curb=1-1/time;
 c.arrival=c.emptyMiles*cruiseSeconds/time;
 c.dwell=c.pool?board/(board+cruiseSeconds*c.driveMiles):0;
}
function dailyEvents(){
 if(hour()===0&&dailyPay())funds(dailyPay());
 if(hour()===8&&level(16))for(const z of state.zones)state.contracts[z]=(state.contracts[z]||0)+6;
}

// A trade changes the existing vehicle in place. No new slot or trip is created.
let garageCar=0,tradeTarget=1,garageScroll=0;
const tradeCost=(c,t)=>carPrice(t)-model(c)[1];
function garageTabs(view){
 const active=view==='depots'?2:view?1:0;
 return '<div class="garage-tabs fleet-tabs">'+[['garage',icon('car-front'),'My cars'],['buy',icon('plus'),'Buy car'],['depots',depotIcon,'Depots']].map(([a,ic,name],i)=>button(a,ic+name,'branch'+(i===active?' chosen':''))).join('')+'</div>';
}
function carArt(t){
 return '<span class="car paint-'+t+'"><span class="art"></span></span>';
}
function garage(){
 let html=garageTabs(false)+button('bulk','Buy or upgrade in batches','primary')+'<div class="ledger"><b>Fleet '+fmt(fleet.length)+' / '+fmt(capacity())+'</b>'+cash+'</div>'+
 fleetGuide()+'<p>Upgrade a car in place. Its base price goes toward the new model.</p>';
 const costs=models.map((_,t)=>carPrice(t));
 return html+(fleet.length>1?button('sale','Sell idle cars'+icon('chevron-right'),'entry op-link'):'')+rosterPager()+pageCars((c,i)=>{
   const t=c.model||0,next=models[t+1];
   const note=!next?'Top model':state.rides<next[2]?'Unlock at '+next[2]+' rides':'From '+money(Math.min(...costs.slice(t+1).filter((_,i)=>state.rides>=models[t+1+i][2]))-models[t][1]);
   return button(next?'trade-'+i:'locate-'+i,carArt(t)+'<span class="detail">'+models[t][0]+' #'+(i+1)+
     '<small id="garage-car-'+i+'"></small></span><span class="garage-link">'+(next?'Upgrade':'Locate')+'<small>'+note+'</small></span>','entry garage-car');
 }).join('');
}
function tradePanel(){
 const c=fleet[garageCar],from=c.model||0,to=tradeTarget,m=models[to],price=tradeCost(c,to);
 const compare=(label,a,b,suffix)=>'<div class="compare"><span>'+label+'</span><b>'+a+suffix+'</b>'+icon('arrow-right')+
   '<b class="'+(a>b?'loss':a<b?'gain':'')+'">'+b+suffix+'</b></div>';
 const stats=t=>[rangeMiles({model:t}).toFixed(1),models[t][4],models[t][5],t>=4?3:level(15)?2:1];
 const a=stats(from),b=stats(to);
 return button('garage','‹ My cars','back-fleet')+'<div class="ledger"><b>'+model(c)[0]+' #'+(garageCar+1)+'</b>'+cash+'</div>'+
 '<div class="models targets">'+models.map(([name,,rides],i)=>i<=from?'':button('target-'+i,carArt(i)+name+
 '<small>'+(state.rides<rides?rides+' rides':money(tradeCost(c,i)))+'</small>','model'+(i===to?' chosen':''))).join('')+'</div>'+
 '<div class="comparison"><b>'+m[0]+'</b><small>'+m[6]+'</small>'+
 ['Range','Fare','Speed','Riders'].map((label,j)=>compare(label,+a[j],+b[j],[' mi','×','×',''][j])).join('')+'</div>'+
 '<div class="ledger"><small>Model price</small><b>'+money(carPrice(to))+'</b></div>'+
 '<div class="ledger gain"><small>Trade-in credit</small><b>−'+money(model(c)[1])+'</b></div>'+
 (state.rides<m[2]?'<p id="trade-locked">Upgrade for '+money(price)+' · Unlock at '+m[2]+' rides</p>':
 button('convert-'+garageCar+'-'+to,'Upgrade for '+money(price))+'<small id="trade-short"></small>')+
 '<p>Car number, charge and current booking stay with the car. New fares apply to future rides.'+
 (+a[0]>+b[0]?' The smaller battery takes effect after the next charge.':'')+'</p>';
}
function updateGarage(){
 if(menu==='garage'){
   pageCars((c,i)=>{
     const el=$('garage-car-'+i),line=percent(c)+' · '+phases[c.phase];
     if(el&&el.textContent!==line)el.textContent=line;
   });
 }
 if(menu==='trade'){
   const shortfall=tradeCost(fleet[garageCar],tradeTarget)-state.balance;
   if($('trade-short'))$('trade-short').textContent=shortfall>0?money(shortfall)+' more needed':'';
 }
}
