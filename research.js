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
 ['RoboVan',45000,500,38,1.35,1.12,'Shared rides'],
 ['Next-Gen Robotaxi',150000,1000,64,2.25,1.6,'Fastest car']
];
const model=c=>models[c?.model||0];
const level=id=>state.levels[id]||0;
const upgrades=[
 ['Smart Routing',350,8,[],null,'Faster trips on every street.',n=>(cruiseSeconds*.9**n).toFixed(1)+'s a mile'],
 ['Battery Density',475,8,[],null,'Cars go farther on a charge.',n=>(22*(1+.15*n)).toFixed(1)+' mi'],
 ['Premium Interiors',750,8,[],n=>'+'+20*n+'% fares','Nicer cabins, higher fares.'],
 ['Predictive Dispatch',1250,1,[0],null,'Idle cars drive to where riders will be next.'],
 ['Traffic Prediction',1750,5,[0],n=>'-'+15*n+'% rush delay','Cars steer around rush-hour jams.'],
 ['Vehicle Communication',3700,1,[4],null,'Cars warn each other. 30% less delay.'],
 ['Advanced Sensors',2600,1,[3],null,'Night and storms no longer slow cars.'],
 ['AI Fleet Manager',11500,1,[5,6],null,'Spare cars cover shortages. Shifts can repeat daily.'],
 ['Regenerative Braking',1350,4,[1],n=>8*n+'% recovered','Win back energy while braking.'],
 ['Fast Charging',1600,4,[1],null,'Less time on the plug.',n=>chargeSeconds(n).toFixed(1)+'s'],
 ['Smart Charging',3200,1,[9],n=>'-'+3*n+'% costs','Cars charge when power is cheap.'],
 ['Wireless Charging',6500,1,[8],null,'Cars charge at every pickup and drop-off, and while parked.'],
 ['Battery Swapping',24500,1,[10,11],null,'A full battery in one second.'],
 ['Dynamic Pricing',1250,3,[2],n=>'+'+10*n+'% surge','Busy pickups pay more.'],
 ['In-Car Advertising',1900,5,[2],n=>'+$'+3*n+' per rider','A little extra from every ride.'],
 ['Ride Sharing',5800,1,[13],null,'Pick up a second rider on the way.'],
 ['Corporate Contracts',7200,1,[14],null,'Six booked rides per district at 8 AM.'],
 ['Subscription Service',15500,3,[15,16],n=>money(n*400)+'/zone/day','Paid every midnight.'],
 ['Depot Expansion',900,5,[],n=>'+'+10*n+'% space','More spaces at every depot.'],
 ['Charging Hubs',1800,3,[18],n=>12+4*n+' plugs max','Bigger stations, plus two free plugs at each.'],
 ['Dedicated Pickup Zones',2400,3,[18],n=>'-'+25*n+'% boarding time','Riders get in faster.'],
 ['Maintenance Centers',4300,3,[19],n=>(1+n)+'× service bays','Service more cars at once, 30% faster.'],
 ['Regional Dispatch Centers',6500,1,[20],null,'25% faster driving in one district you choose.'],
 ['Airport Permit',18000,1,[21,22],null,'Rides to the airport. Cars need 27 mi of range.'],
 ['Local Marketing',650,5,[],n=>n+' at once','Run campaigns that bring in riders.'],
 ['Customer Loyalty',1550,4,[24],n=>10*n+'% repeat chance','Happy riders book again.'],
 ['Safety Certification',2250,3,[24],n=>'+'+8*n+'% demand','More people trust the ride.'],
 ['Event Partnerships',4000,1,[25],null,'Triple Downtown requests on game nights, 6–10 PM.'],
 ['City Partnerships',5400,4,[26],n=>'-'+10*n+'% expansion cost','Cheaper new districts.'],
 ['Brand Recognition',12000,5,[27,28],n=>'+'+20*n+'% demand','More riders all over the city.'],
 ['Return Trip Matching',3000,3,[3],n=>20*n+'% chance','Take the next rider from the same curb.'],
 ['Long-Distance Optimization',2100,4,[8],n=>12*n+'% saved','Long trips use less battery.'],
 ['Destination Prediction',6500,1,[3],null,'Prefer rides that end where riders are waiting.'],
 ['Highway Navigation',12500,1,[4,5],null,'Cars take the highway when it is faster.'],
 ['Intercity Service',28000,1,[32,33],null,'Rides between Denver and Aurora on Colfax.']
];
const requirements=id=>upgrades[id][3].filter(i=>!level(i));
const techPrice=i=>Math.round(upgrades[i][1]*1.85**level(i));
// Swapped batteries leave nothing for faster plugs to improve.
const replaced=i=>i===9&&!!level(12);
const finished=i=>level(i)>=upgrades[i][2]||replaced(i);
const cost=i=>!upgrades[i]||(i===34&&!linkedCities())||finished(i)||requirements(i).length?Infinity:techPrice(i);
const portLimit=()=>12+4*level(19);
const dailyPay=()=>400*level(17)*state.zones.length;
const storm=()=>Math.floor(state.clock/15)%31===5;
const eventActive=(id,h=hour())=>city().event?.zone===id&&level(27)&&h>=18&&h<22;
const gameNight=()=>!!city().event&&!!eventActive(city().event.zone);
const speedFactor=id=>{
 const delay=delays[trafficLevel(id)];
 return (delay<=1?delay:1+(delay-1)*(1-.15*level(4))*(level(5)?.7:1))*
   (level(6)?1:1+(night()?.12:0)+(storm()?.25:0))/(level(22)&&id===state.centerZone?1.25:1)/perkGain(id,2);
};
// A tab below zero shows the quickest upgrades from every branch.
let tab=-1,picked=null,selectedModel=0;
// Minutes until an upgrade has earned back its price, or null if it varies.
function payback(id){
 // Use current routes as a sample for the *next* bookings. Keep live
 // contracts and fares locked while comparing adjacent research levels.
 const active=fleet.filter(c=>!c.waiting&&!c.power&&!c.airport);
 function income(){
   let supply=0,value=0;
   for(const c of active){
     const z=stops[c.pickup].zone,other=stops[c.drop].zone;
     const time=(c.parts?journeyPeriod(c,level(20)):tripPeriod(c))+
       chargeSeconds()*Math.max(0,energyMiles(c,0,c.emptyMiles+c.miles)/rangeMiles(c)-curbCharge(c))+.5*(1-.3*level(21));
     const extra=c.pool?.extra||0,second=c.pool?.zone??z;
     const gross=passengerFare(c,c.miles,c.busy,!!c.intercity||z!==other,isExchange(c.pickup)?null:z)+
       extra*passengerFare(c,c.miles*(1-(c.pool?.fraction||0)),tier(second)===2,second!==other,second);
     supply+=(1+extra)*60/time;value+=gross*60/time;
   }
   return value*(1-overhead()/100)*Math.min(1,totalDemand()/(supply||1))+dailyPay()/6;
 }
 if(id===23||id>27||(id===27&&!city().event)||id===24)return null;
 const before=income();
 state.levels[id]++;
 let gain;
 try{gain=income()-before}finally{state.levels[id]--}
 return gain>.01?Math.ceil(techPrice(id)/gain):null;
}
function estimate(id){
 if(id===28&&state.zones.length===districts.length)return 'All districts open';
 if(id===28)return 'Saves '+money(zonePrice()-zonePrice(level(28)+1))+' on the next district';
 if(id===23&&!city().airport)return "Applies in Denver";
 if(id===23)return 'About '+money(price(25.8,false))+' a ride out';
 if(id===30)return 'Needs two districts';
 if(id===31)return 'Trips of 3 miles or more';
 if(id===33)return 'Needs open districts along the way';
 if(id===34)return 'One car at a time';
 if(id===27&&!city().event)return 'Applies in Denver';
 if(id===24)return '';
 const free=9+(ownedProject(0)?4:0);
 if(id===10&&totalCars()<free)return 'Applies from '+free+' cars';
 const minutes=payback(id);
 return minutes?'Pays back in '+fmt(minutes)+' min':'';
}
const quickest=()=>upgrades.map((_,i)=>[i,cost(i)<Infinity?payback(i):null]).filter(([,m])=>m).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).slice(0,6);
const missingFor=i=>i===34&&!linkedCities()?[...requirements(i),'Montclair and Northwest Aurora']:requirements(i);
function pickUpgrade(id){
 const branch=branches.findIndex(([,,ids])=>ids.includes(id));
 if(tab>=0||menu!=='upgrades'||!sheet.querySelector('[data-action=pick-'+id+']'))tab=branch;
 picked=id;show('upgrades');
}
function tree(){
 const best=tab<0?quickest():[];
 if(tab<0&&!best.length)tab=0;
 const ids=tab<0?best.map(([i])=>i):branches[tab][2];
 if(!ids.includes(picked))picked=ids.find(i=>cost(i)<=state.balance)??ids.find(i=>cost(i)<Infinity)??ids[0];
 const row=i=>{
   const n=level(i),max=upgrades[i][2],done=finished(i),locked=!done&&missingFor(i).length;
   const minutes=best.find(([j])=>j===i)?.[1];
   return '<button data-action="pick-'+i+'" class="row upgrade'+(i===picked?' chosen':'')+(done?' done':locked?' locked':'')+'" aria-pressed="'+(i===picked)+'"><span class="detail"><b>'+upgrades[i][0]+'</b>'+(minutes?'<small>Pays back in '+fmt(minutes)+' min</small>':'')+'</span>'+
     (done?icon('check'):locked?icon('lock-keyhole'):'<span class="price" data-price="'+techPrice(i)+'">'+money(techPrice(i))+'</span>')+
     '<span class="segments">'+Array.from({length:max},(_,j)=>'<i class="'+(j<n||done?'filled':'')+'"></i>').join('')+'</span></button>';
 };
 return '<div class="tabs">'+[['Quickest',-1],...branches.map(([label],i)=>[label,i])].map(([label,i])=>button(i<0?'best':'tab-'+i,label,i===tab?'chosen':'')).join('')+'</div>'+ids.map(row).join('')+upgradeCard(picked);
}
function upgradeCard(i){
 const [label,,max,,effect,detail,metric]=upgrades[i],n=level(i),done=finished(i),missing=missingFor(i);
 const value=v=>String(metric?metric(v):effect?effect(v):v?'On':'Off').replace(/^[+-]0%/,'0%');
 let html='<section class="foot card"><div class="card-top"><h3>'+label+'</h3><span>'+(replaced(i)?'Complete':max>1?'Level '+n+' of '+max:done?'Owned':'')+'</span></div><p>'+(replaced(i)?'Battery Swapping does this now.':detail)+'</p>';
 html+='<div class="change"><b>'+value(n)+'</b>'+(done?'':icon('arrow-right')+'<b>'+value(n+1)+'</b>')+(done||missing.length||tab<0?'':'<small>'+estimate(i)+'</small>')+'</div>';
 if(n&&i===24)html+=button('marketing',icon('megaphone')+'Open Marketing','plain');
 if(n&&i===22)html+='<select aria-label="'+label+' district" data-district="centerZone">'+state.zones.map(z=>'<option value="'+z+'" '+(state.centerZone===z?'selected':'')+'>'+districts[z].name+'</option>').join('')+'</select>';
 if(n&&i===34&&intercityOpen())html+=button('colfax',icon('route')+'See the route','plain');
 if(n&&i===23&&city().airport)html+=button('airport',icon('route')+'See the route','plain');
 if(done)return html+'</section>';
 return html+(missing.length?'<div class="needs">'+missing.map(j=>typeof j==='number'?button('pick-'+j,'Needs '+upgrades[j][0]+icon('arrow-right'),'plain need'):'<small>Needs '+j+'</small>').join('')+'</div>':button('level-'+i,'Buy for '+money(techPrice(i))))+'</section>';
}
let terminal;
function installTerminal(stops){
 const terminal=stops.length;
 stops.push({id:terminal,zone:0,street:'DEN · Terminal East',point:airportRoads[0][1].at(-1),links:[]});
 return terminal;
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
 const full=passengerFare(car,car.miles*(1-best.fraction),tier(z)===2,z!==stops[car.drop].zone,z),paid=Math.round(full*(1-adCut(z)));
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
function garage(){
 let html=garagePages('cars')+'<div class="pair">'+button('several',icon('chevrons-up')+'Upgrade several','plain')+(fleet.length>1?button('sale',icon('coins')+'Sell idle cars','plain'):'')+'</div>';
 const costs=models.map((_,t)=>carPrice(t));
 return html+rosterPager()+pageCars((c,i)=>{
   const t=c.model||0,next=models[t+1];
   const from=!next||state.rides<next[2]?0:Math.min(...costs.slice(t+1).filter((_,i)=>state.rides>=models[t+1+i][2]))-models[t][1];
   return button(next?'trade-'+i:'locate-'+i,miniCar(t)+'<span class="detail"><b>'+models[t][0]+' #'+(i+1)+'</b><small id="garage-car-'+i+'"></small></span>'+
     (from?'<span class="price" data-price="'+from+'">'+money(from)+'</span>':icon(next?'lock-keyhole':'locate-fixed')),'row garage-car');
 }).join('');
}
function tradePanel(){
 const c=fleet[garageCar],from=c.model||0,to=tradeTarget,m=models[to],price=tradeCost(c,to);
 const compare=(label,a,b,suffix)=>'<div class="compare"><span>'+label+'</span><b>'+a+suffix+'</b>'+icon('arrow-right')+
   '<b class="'+(a>b?'loss':a<b?'gain':'')+'">'+b+suffix+'</b></div>';
 const stats=t=>[rangeMiles({model:t}).toFixed(1),models[t][4],models[t][5],t>=4?3:level(15)?2:1];
 const a=stats(from),b=stats(to);
 return '<section class="stage" style="--paint:'+paints[to][0]+'"><div class="stage-name"><h3>'+m[0]+'</h3></div><span class="owned-count">From '+models[from][0]+' #'+(garageCar+1)+'</span>'+sideCar(to)+'</section>'+
 '<div class="models">'+models.map(([name,,rides],i)=>i<=from?'':'<button data-action="target-'+i+'" class="model'+(i===to?' chosen':'')+(state.rides<rides?' locked':'')+'" aria-label="'+name+'" aria-pressed="'+(i===to)+'">'+miniCar(i)+(state.rides<rides?icon('lock-keyhole'):'')+'</button>').join('')+'</div>'+
 '<div class="comparison">'+['Range','Fare','Speed','Riders'].map((label,j)=>compare(label,+a[j],+b[j],[' mi','×','×',''][j])).join('')+'</div>'+
 '<div class="foot">'+(state.rides<m[2]?'<p class="lock-note" id="trade-locked">'+fmt(m[2]-state.rides)+' more rides to unlock</p>':
 '<small id="trade-short"></small>'+button('convert-'+garageCar+'-'+to,'Upgrade for '+money(price)))+'</div>';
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
