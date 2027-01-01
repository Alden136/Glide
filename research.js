// Stable numeric IDs keep existing saves compatible. The first three are legacy upgrades.
const branches=[
 ['Driving','route',[0,3,4,5,6,7,43,35,47]],['Energy','zap',[1,8,9,10,11,12,36]],
 ['Revenue','coins',[2,13,14,15,16,17,49,50,51,52,37,38]],['City','map',[18,19,20,21,22,23,45,39,40]],['Growth','trophy',[24,25,26,27,28,29,46,41]],
 ['Trips','map-pin',[30,31,32,33,34,44,42,48]]
];
const models=[
 // name, price, rides to unlock, range, fare, speed, in a few words, cost to run a minute
 ['Compact',500,0,22,1,1,'Cheapest to buy and run',1],
 ['Standard',1000,25,28,1.18,1.12,'Takes any ride',2],
 ['Long Range',2200,100,48,1.25,1.14,'Long trips',2],
 ['Luxury',6400,0,32,2,1,'Premium riders',3],
 ['RoboVan',15000,0,38,1.35,1.12,'Groups',4],
 ['Next-Gen Robotaxi',50000,0,64,2.25,1.6,'Fastest on every ride',4]
];
// The dearer models come with a company rank. Older games keep the ones they
// had opened by rides, up to `state.unlocked`.
const modelRanks=[0,0,0,2,4,5],oldRides=[0,25,100,250,500,1000];
const modelOpen=t=>!!models[t]&&(t<=(state.unlocked||0)||state.rides>=models[t][2]&&rankIndex()>=modelRanks[t]);
const modelNeeds=t=>modelRanks[t]?'Unlocks at '+ranks[modelRanks[t]][0]:fmt(Math.max(0,models[t][2]-state.rides))+' more rides to unlock';
const model=c=>models[c?.model||0];
const nextModel=t=>t<models.length-1?t+1:t-1;
const level=id=>state.levels[id]||0;
const upgrades=[
 ['Smart Routing',350,8,[],null,'Faster trips on every street.',n=>(cruiseSeconds*.9**n).toFixed(1)+'s a mile'],
 ['Battery Density',475,8,[],null,'Cars go farther on a charge.',n=>(22*(1+.15*n)).toFixed(1)+' mi'],
 ['Premium Interiors',750,8,[],n=>'+'+20*n+'% fares','Nicer cabins, higher fares.'],
 ['Predictive Dispatch',1250,1,[0],n=>'-'+15*n+'% pickup time','Cars set off for riders sooner.'],
 ['Traffic Prediction',900,5,[0],n=>'-'+15*n+'% traffic delay','Cars steer around traffic.'],
 ['Vehicle Communication',3700,1,[4],null,'Cars warn each other. 30% less delay.'],
 ['Advanced Sensors',2600,1,[3],null,'Night and bad weather no longer slow cars.'],
 ['AI Fleet Manager',11500,1,[5,6],n=>'-'+30*n+'% pickup time','Sends the best car. Shifts can repeat daily.'],
 ['Regenerative Braking',1350,4,[1],n=>8*n+'% recovered','Win back energy while braking.'],
 ['Fast Charging',1600,4,[1],null,'Plugs and spare packs fill faster.',n=>chargeSeconds(n).toFixed(0)+'s at a hub'],
 ['Smart Charging',3200,1,[9],null,'Each car charges when power is cheap and riders are few.'],
 ['Wireless Charging',6500,1,[8],null,'Cars charge at every pickup and drop-off, and while parked.'],
 ['Battery Swapping',24500,1,[10,11],null,'Opens swap stations. A full battery in three seconds.'],
 ['Dynamic Pricing',1250,3,[2],n=>'+'+10*n+'% surge','Busy pickups pay more.'],
 ['In-Car Advertising',1900,5,[2],n=>'+$'+3*n+' per rider','A little extra from every ride.'],
 ['Ride Sharing',5800,1,[13],null,'Pick up a second rider on the way.'],
 ['Corporate Contracts',7200,1,[14],null,'Six bookings a district at 8 AM, at +50% fares.'],
 ['Subscription Service',15500,3,[15,16],n=>money(n*400*familyPay())+'/zone/day','Paid every midnight.'],
 ['Depot Expansion',900,5,[],n=>'+'+10*n+'% space','More spaces at every depot.'],
 ['Charging Hubs',1800,3,[18],n=>12+4*n+' plugs max','Bigger fast hubs, plus two free plugs at each.'],
 ['Dedicated Pickup Zones',1200,3,[18],n=>'-'+25*n+'% boarding time','Riders get in faster.'],
 ['Maintenance Centers',2150,3,[19],n=>'-'+n+'% costs','Cheaper upkeep, faster service, more bays.'],
 ['Regional Dispatch Centers',6500,1,[20],null,'25% faster driving in one district you choose.'],
 ['Airport Permit',18000,1,[21,22],null,'Rides to the airport. One car for every 25 you own, up to 10. Cars need 27 mi of range.'],
 ['Local Marketing',650,5,[],n=>n+' at once','Run campaigns that bring in riders.'],
 ['Customer Loyalty',1550,4,[24],n=>10*n+'% repeat chance','Happy riders book again.'],
 ['Safety Certification',2250,3,[24],n=>'+'+8*n+'% demand','More people trust the ride.'],
 ['Event Partnerships',4000,1,[25],null,'Concerts every night in the stadium district. Triple requests, 6–10 PM.'],
 ['City Partnerships',5400,4,[26],n=>'-'+10*n+'% expansion cost','Cheaper new districts.'],
 ['Brand Recognition',12000,5,[27,28],n=>'+'+20*n+'% demand','More riders all over the city.'],
 ['Return Trip Matching',3000,3,[3],n=>20*n+'% chance','Take the next rider from the same curb.'],
 ['Long-Distance Optimization',2100,4,[8],n=>12*n+'% saved','Long trips use less battery.'],
 ['Destination Prediction',3200,1,[3],n=>'-'+10*n+'% pickup time','Prefer rides that end where riders are waiting.'],
 ['Highway Navigation',12500,1,[4,5],null,'Cars take the highway when it is faster.'],
 ['Intercity Service',28000,1,[32,33],null,'Double fares between Denver and Aurora on Colfax.'],
 // Big upgrades. After the usual fields: how much dearer each level gets, and the rank they need.
 ['Robotaxi Lanes',2e7,10,[4],n=>'-'+Math.round(100-100*.96**n)+'% drive time','Lanes of their own, on every street.',,2.1,4],
 ['Power Plant',4e8,4,[10],n=>'-'+15*n+'% power bill','Glide makes its own electricity.',,2.5,6],
 ['Glide Black',5e6,10,[2],n=>'+'+8*n+'% fares','A finer ride at a finer price.',,2.1,3],
 ['Glide Pass',3e9,5,[17],n=>'+'+money(1e4*n*familyPay())+'/zone/day','Members pay every midnight.',,2.2,8],
 ['Parts Supply',1e8,5,[21],n=>'-'+5*n+'% car prices','Every car costs less.',,3.5,5],
 ['Manager Academy',1e9,5,[],n=>'+'+5*n+'% income','Cities you are not in earn more.',,2.3,7],
 ['Statewide Ads',4e7,10,[29],n=>'+'+10*n+'% demand','More riders in every city.',,2.1,5],
 ['Distance Rates',3e9,10,[31],n=>'+$'+n+' a mile','Long rides pay more.',,1.5,9],
 ['Event Shuttles',150000,3,[7,15],null,'Cars go to big places as crowds leave, and fill more seats there.',n=>'Up to '+(2+n)+' riders',4,2],
 ['Border Lanes',3e6,4,[4],n=>borderShare(n)+'% of cars'+(n?', +'+25*n+'% fares':''),'More cars can drive to the next city at once, and those rides pay more.',,3,3],
 ['Airport Fleet',1e7,4,[23],n=>airportMost(n)+' cars'+(n?', +'+10*n+'% fares':''),'More cars on the airport route, and those rides pay more.',,3,4],
 ['Research Queue',10000,3,[3],n=>n?n+' lined up':'None','Line up what to research next.',,6],
 ['Autonomous Operations',25000,1,[7],null,'Customize manager priorities, fleet targets, district expansion and dispatch. Works in cities without staff too.'],
 ['Regional Fleet Management',30000,4,[7],n=>['Off','Transfers','Schedules','Balancing','Shared space'][n],'Transfer cars, set fleet standards, invest and save on bulk orders. Add charging, forecasts and shared parking at higher levels.',,3],
 // Plans for members of Subscription Service.
 ['Commuter Plan',60000,3,[17],n=>'+'+8*n+'% riders','More riders from 7 to 9 AM and 4 to 7 PM on weekdays.',,4,2],
 ['Family Plan',250000,4,[17],n=>'+'+25*n+'% subscriptions','Every subscription pays more.',,2.5,3],
 ['Night Pass',2e6,3,[17],n=>'+'+10*n+'% riders','More riders from 10 PM to 3 AM.',,4,4],
 ['Event Pass',4e6,3,[17],n=>'+'+10*n+'% fares','Rides to and from major places pay more.',,4,5]
];
const requirements=id=>upgrades[id][3].filter(i=>!level(i));
const techPrice=i=>Math.round(upgrades[i][1]*(upgrades[i][7]||1.85)**level(i));
const rankShort=i=>rankIndex()<(upgrades[i][8]||0);
const finished=i=>level(i)>=upgrades[i][2];
const cost=i=>!upgrades[i]||(i===34&&!linkedCities())||finished(i)||requirements(i).length||rankShort(i)||needsStudy(i)?Infinity:techPrice(i);
const familyPay=()=>1+.25*level(50);
const passes=()=>(400*level(17)+1e4*level(38))*familyPay();
// The hours when Commuter Plan and Night Pass bring riders. For an average day,
// five in seven are weekdays.
const commuteHour=(h,day)=>[7,8,16,17,18].includes(h)?day<0?5/7:+!weekendDay(day):0;
const lateHour=h=>+(h>=22||h<3);
const planRiders=(h,day)=>(1+.08*level(49)*commuteHour(h,day))*(1+.1*level(51)*lateHour(h));
const placeRide=c=>spots().byStop.has(c.pickup)||spots().byStop.has(c.drop);
const eventPay=c=>level(52)&&placeRide(c)?1+.1*level(52):1;
const dailyPay=()=>passes()*state.zones.length;
const eventActive=(id,h=hour())=>city().event?.zone===id&&level(27)&&h>=18&&h<22;
const gameNight=()=>!!city().event&&!!eventActive(city().event.zone);
// Traffic Prediction and Vehicle Communication bring streets closer to the
// speed of an empty road.
function roadSpeed(id){
 const clear=delays[0],usual=wholeDay?(5*delays[trafficLevel(id,2)]+2*delays[trafficLevel(id,5)])/7:delays[trafficLevel(id)],delay=clear+(usual-clear)*(1-.15*level(4))*(level(5)?.7:1);
 return delay*(level(6)?1:1+(night()?.12:0)+weatherGain('slow'))/
   (level(22)&&id===state.centerZone?1.25:1)/perkGain(id,2)/staffSpeed(state);
}
const speedFactor=(id,speeds=daySpeeds)=>speeds?speeds[id]??=roadSpeed(id):roadSpeed(id);
// A tab below zero shows the quickest upgrades from every branch.
let tab=-1,picked=null,selectedModel=0;
const missingFor=i=>[...requirements(i),...i===34&&!linkedCities()?['Montclair and Northwest Aurora']:[],...rankShort(i)?[ranks[upgrades[i][8]][0]]:[],...needsStudy(i)?['research']:[]];
function pickUpgrade(id){
 const branch=branches.findIndex(([,,ids])=>ids.includes(id));
 if(finished(id))state.display.hideOwned=false;
 if(tab>=0||menu!=='upgrades'||!sheet.querySelector('[data-action=pick-'+id+']'))tab=branch;
 picked=id;show('upgrades');
}
function tree(){
 const best=tab===-1?quickest():[];
 if(tab===-1&&!best.length)tab=0;
 const list=tab===-3?savedUpgrades().filter(i=>Number.isInteger(i)&&upgrades[i]):tab===-2?upgrades.flatMap((u,i)=>cost(i)<=state.balance?[i]:[]):tab===-1?best.map(([i])=>i):branches[tab][2];
 const ids=state.display.hideOwned?list.filter(i=>!finished(i)):list;
 const head=upgradeTabs(tab+1)+upgradeFilters();
 if(!ids.length)return head+'<p>'+(tab===-2?'No affordable upgrades right now.':tab===-3?'No saved upgrades to show.':'All upgrades here are owned.')+'</p>';
 if(!ids.includes(picked))picked=ids.find(i=>cost(i)<=state.balance)??ids.find(i=>cost(i)<Infinity)??ids[0];
 const row=i=>{
   const n=level(i),max=upgrades[i][2],done=finished(i),locked=!done&&missingFor(i).length;
   const minutes=best.find(([j])=>j===i)?.[1];
   return '<button data-action="pick-'+i+'" class="row upgrade'+(i===picked?' chosen':'')+(done?' done':locked?' locked':'')+'" aria-pressed="'+(i===picked)+'"><span class="detail"><b>'+upgrades[i][0]+'</b>'+(minutes?'<small>'+paysBack(minutes)+'</small>':'')+'</span>'+
     (done?icon('check'):locked?icon('lock-keyhole'):'<span class="price" data-price="'+techPrice(i)+'">'+money(techPrice(i))+'</span>')+
     '<span class="segments">'+Array.from({length:max},(_,j)=>'<i class="'+(j<n||done?'filled':'')+'"></i>').join('')+'</span></button>';
 };
 return head+ids.map(row).join('')+upgradeCard(picked);
}
function upgradeCard(i){
 const [label,,max,,effect,detail,metric]=upgrades[i],n=level(i),done=finished(i),missing=missingFor(i);
 const value=v=>String(metric?metric(v):effect?effect(v):v?'On':'Off').replace(/^[+-]0%/,'0%');
 let html='<section class="foot card"><div class="card-top"><h3>'+label+'</h3><span>'+(max>1?'Level '+n+' of '+max:done?'Owned':'')+'</span></div><p>'+detail+'</p>';
 html+='<div class="change"><b>'+value(n)+'</b>'+(done?'':icon('arrow-right')+'<b>'+value(n+1)+'</b>')+(done||missing.length||tab<0?'':'<small>'+estimate(i)+'</small>')+'</div>';
 if(n&&i===48)html+=button('regional','Regional fleet'+icon('chevron-right'),'plain');
 if(n&&i===47)html+=button('automation','Manager controls'+icon('chevron-right'),'plain');
 if(n&&i===24)html+=button('marketing',icon('megaphone')+'Open Marketing','plain');
 if(n&&i===22)html+='<select aria-label="'+label+' district" data-district="centerZone">'+state.zones.map(z=>'<option value="'+z+'" '+(state.centerZone===z?'selected':'')+'>'+districts[z].name+'</option>').join('')+'</select>';
 if(n&&i===34&&intercityOpen())html+=button('colfax',icon('route')+'See the route','plain');
 if(n&&i===23&&city().airport)html+=button('airport',icon('route')+'See the route','plain');
 if(!done||savedUpgrades().includes(i))html+=techFooter(i);
 if(done)return html+'</section>';
 return html+(missing.length?'<div class="needs">'+missing.map(j=>typeof j==='number'?button('pick-'+j,'Needs '+upgrades[j][0]+icon('arrow-right'),'plain need'):j==='research'?button('lesson-'+i,(lab().now?.topic===i?'Being researched':'Needs research')+icon('arrow-right'),'plain need'):'<small>Needs '+j+'</small>').join('')+'</div>':button('level-'+i,'Buy for '+money(techPrice(i))))+'</section>';
}
let terminal;
function installTerminal(stops){
 const terminal=stops.length;
 stops.push({id:terminal,zone:0,street:'DEN · Terminal East',point:airportRoads[0][1].at(-1),links:[]});
 return terminal;
}
// One car for every 25 in the fleet can drive the airport route. They leave
// Downtown at least 10 seconds apart, so they spread out along the way.
// Airport Fleet adds three cars a level, up to a quarter of the fleet, and they
// leave more often to match.
const airportMost=(n=level(45))=>10+3*n;
const airportCars=(cars=fleet.length)=>{
 const usual=Math.max(1,Math.min(10,Math.ceil(cars/25)));
 return airportOpen()?Math.max(usual,Math.min(usual+3*level(45),Math.floor(cars/4))):0;
};
const airportGap=()=>10/(1+level(45));
const airportTraffic=()=>fmt(fleet.filter(c=>c.airport).length)+' of '+fmt(airportCars())+(airportCars()===1?' car':' cars');
// Airport Fleet also calls in cars from Downtown and the districts around it.
const airportStop=33;
let airportCalls={at:null};
function sendToAirport(c,from){
 if(!level(45)||!airportOpen()||state.autoMoves===false||c.justMoved||state.queue[0]<1||!(hops[stops[from].zone]?.[0]<=1)||c.battery*batteryRange(c)<airportRange+3)return false;
 const at=Math.floor(state.clock);
 if(airportCalls.at!==at||airportCalls.fleet!==fleet){
   airportCalls={at,fleet,wanted:airportCars(),coming:0};
   for(const v of workingCars||fleet)if(v.airport)airportCalls.wanted--;else if(v.power==='moving'&&v.drop===airportStop)airportCalls.coming++;
 }
 if(airportCalls.coming>=Math.min(2,airportCalls.wanted)||!moveInto(c,from,0,8,[airportStop]))return false;
 airportCalls.coming++;
 return true;
}
function airportTurn(){
 let free=airportCars();
 for(const c of workingCars||fleet){
   if(!c.airport)continue;
   if(!--free||!c.power&&c.drop===terminal&&c.p*(c.period||0)<airportGap())return false;
 }
 return free>0;
}
function express(car,from,inbound){
 clearJourney(car);
 car.waitingSince=undefined;
 Object.assign(car,{from,pickup:inbound?terminal:33,drop:inbound?33:terminal,airport:true,
   miles:airportRoads[+inbound][0]/1609.344,rider:pick(riders),busy:false,waiting:false,p:0,needsRoute:true});
 car.emptyMiles=pickupMiles(car);
 car.fare=Math.round(price(car.miles,false)*model(car)[4]*(car.model===2?jobs[0][2]:1)*goalPay(car,car.miles)*(1+.1*level(45))+3*level(14)); // always a long trip
}
function pool(car){
 if(!(level(15)||car.model>=4)||car.intercity||car.airport||car.call>1)return;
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
 state.queue[z]-=best.extra;served(z,best.extra);car.pool=best;
 const full=passengerFare({model:car.model,drop:car.drop},car.miles*(1-best.fraction),tier(z)===2,z!==stops[car.drop].zone,z),paid=Math.round(full*(1-adCut(z)));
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
 const approach=cruiseSeconds*c.emptyMiles*pickupFactor(),drive=approach+cruiseSeconds*c.driveMiles;
 const time=1+board*(c.pool?2:1)+drive;
 c.board=board/time;c.curb=1-1/time;
 c.arrival=approach/time;
 c.dwell=c.pool?board/(board+cruiseSeconds*c.driveMiles):0;
}
function dailyEvents(){
 if(hour()===0&&dailyPay())funds(dailyPay());
 if(hour()===8&&level(16))for(const z of state.zones)state.contracts[z]=(state.contracts[z]||0)+6;
}

// A trade changes the existing vehicle in place. No new slot or trip is created.
// Going down returns half the difference, like selling does. Going up never
// costs less than that, or a manager's discount would make it pay to go back.
let garageCar=0,tradeTarget=1,garageScroll=0;
const swapCost=(from,to,n=fleet.length-(state.startingCars??1),b=state)=>{const half=Math.ceil((models[to][1]-models[from][1])/2);return half>0?Math.max(half,vehiclePrice(to,n,b)-vehiclePrice(from,n,b)):half};
const tradeCost=(c,t)=>swapCost(c.model||0,t);
const swapText=(n,cost)=>cost<0?'Switch'+n+' and get '+money(-cost):(n?'Switch'+n:'Switch')+' for '+money(cost);
function garage(){
 let html=garagePages('cars')+fleetTools()+'<div class="pair">'+button('several',icon('chevrons-up')+'Switch several','plain')+(fleet.length>1?button('sale',icon('coins')+'Sell idle cars','plain'):'')+'</div>';
  return html+button('composition','Fleet by model','plain')+rosterPager()+pageCars((c,i)=>{
   const t=c.model||0;
   return button('trade-'+i,miniCar(t)+'<span class="detail"><b>'+models[t][0]+' #'+(i+1)+'</b><small id="garage-car-'+i+'"></small></span>'+
     icon('chevron-right'),'row garage-car');
 }).join('');
}
function tradePanel(){
 const c=fleet[garageCar],from=c.model||0,to=tradeTarget,m=models[to],price=tradeCost(c,to);
 const compare=(label,a,b,suffix)=>'<div class="compare"><span>'+label+'</span><b>'+a+suffix+'</b>'+icon('arrow-right')+
   '<b class="'+(a>b?'loss':a<b?'gain':'')+'">'+b+suffix+'</b></div>';
 const stats=t=>[rangeMiles({model:t}).toFixed(1),models[t][4],models[t][5],t>=4?3:level(15)?2:1];
 const a=stats(from),b=stats(to);
 return '<section class="stage" style="--paint:'+carPaint(to)[0]+'"><div class="stage-name"><h3>'+m[0]+'</h3></div><span class="owned-count">From '+models[from][0]+' #'+(garageCar+1)+'</span>'+sideCar(to)+'</section>'+
 '<div class="models">'+models.map((_,i)=>i===from?'':modelButton('target',i,i===to)).join('')+'</div>'+jobLine(to)+
 '<div class="comparison">'+['Range','Usual fare','Speed','Shared riders'].map((label,j)=>compare(label,+a[j],+b[j],[' mi','×','×',''][j])).join('')+'</div>'+
 '<div class="foot">'+(!modelOpen(to)?'<p class="lock-note" id="trade-locked">'+modelNeeds(to)+'</p>':
 '<small id="trade-short"></small>'+button('convert-'+garageCar+'-'+to,swapText('',price)))+'</div>';
}
function updateGarage(){
 if(menu==='garage'){
   pageCars((c,i)=>{
     const el=$('garage-car-'+i),line=percent(c)+' · '+phases[c.phase];
     if(el&&el.textContent!==line)el.textContent=line;
   });
 }
 if(menu==='trade'){
   const price=tradeCost(fleet[garageCar],tradeTarget);
   if($('trade-short'))$('trade-short').textContent=price>0&&price>state.balance?money(price-state.balance)+' more needed':'';
 }
}
