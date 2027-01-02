const initial=(id=0)=>({roadVersion:cityList[id].roadVersion,balance:1250,cars:1,startingCars:1,zones:[0],stations:{},levels:[0,0,0],unlocked:0,rides:0,earned:0,speed:1,paused:false,saved:Date.now(),trips:[],milestone:0});
let state=initial(),fleet=[],menu='',zoneId=0,prev=0,ready=false;
const rewards=[[25,350],[100,1000],[250,2500],[500,5000],[1000,10000],[2500,25000],[5000,50000],[10000,75000],[25000,125000],[50000,250000],[100000,500000],[250000,1000000],[500000,2000000],[1000000,5000000],[5000000,5e7],[25000000,5e8],[100000000,5e9]];
const bordering=()=>districts.map((_,i)=>i).filter(i=>!state.zones.includes(i)&&city().neighbors[i].some(j=>state.zones.includes(j)));
// Only districts in a researched area are for sale.
const nextZones=()=>bordering().filter(i=>districtOpen(city(),state,i));
const money=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const short=n=>n<0?'−'+short(-n):n>=1e9?'$'+(n/1e9).toFixed(2)+'B':n<1e6?money(n):'$'+(n/1e6).toFixed(2)+'M';
const carPrice=(t=0,extra=0)=>vehiclePrice(t,extra+fleet.length-(state.startingCars??1));
const expansionGrant=()=>state.zones.length===1&&city().firstGrant||0;
function zonePrice(partnerships=level(28),id){
 return id==null?Math.min(...(nextZones().length?nextZones():bordering()).map(z=>zonePrice(partnerships,z))):districtPrice(city(),state.zones,id,partnerships,districtDeal(state));
}
// What a district costs in any city, by the districts already open there.
function stepPrice(c,n){
 let base=c.basePrice;
 for(let i=3;i<=n;i++)base*=i<=5?1.45:i<=10?1.30:i<=20?1.20:i<=40?1.12:i<=60?1.07:1.04;
 return base;
}
function districtPrice(c,open,id,partnerships=level(28),deal=1){
 const n=open.length+1,[,x,y,stopCount]=c.sites[id],base=stepPrice(c,n);
 const distance=Math.min(...open.map(i=>Math.hypot(x-c.sites[i][1],y-c.sites[i][2])));
 const premium=n===2&&c.flatSecond?1:.60+c.demand[id]/60+c.areas[id]*.09+distance/25000+stopCount/900;
 return Math.round(base*premium*(1-.1*partnerships)*deal*rankLess('districts')/25)*25;
}
const duration=()=>20*driveTime();
// Simulated local demand in requests per game minute. Different districts
// peak at different times. Requests expire once a 30-second backlog builds up.
// One hour takes 15 simulation seconds. Demand, traffic and light share the
// same clock, including offline catch-up. Traffic is simulated per district.
const commuterTime=Array(Math.max(...cityList.map(c=>c.neighbors.length))).fill(0);
const hour=()=> (9+Math.floor(state.clock/15))%24;
const night=()=>hour()<6||hour()>=20;
const twilight=()=>[6,18,19].includes(hour());
const rush=()=>[7,8,16,17,18].includes(hour());
const timeText=()=>shortDay(weekday())+' '+(hour()%12||12)+':'+String(Math.floor(state.clock%15*4)).padStart(2,'0')+(hour()<12?' AM':' PM');
function trafficLevel(id,day=kindOfDay()){
 const central=city().central.includes(id);
 if(rush())return (central?2:1)-weekendDay(day);
 if(night())return hour()>=20&&city().nightlife.includes(id)?1:0;
 return central||hour()===12?1:0;
}
const trafficNames=['Light','Moderate','Heavy'];
const delays=[.88,1,1.45];
const rangeGain=()=>(1+.15*level(1))*staffRange(state);
const rangeMiles=c=>model(c)[3]*rangeGain();
const airportRange=27; // Minimum miles for one express leg, including its reserve.
// The airport's terminal has fast plugs too.
const chargeSeconds=(fast=level(9))=>fillTime(fastHub,fast);
// Wireless pads top a car up at each curb where riders get in or out.
const curbCharge=c=>.01*level(11)*(c.pool?3:2);
const percent=c=>Math.round(100*c.battery)+'%';
// Two more plugs or packs, or the first station of a district.
const portCost=i=>state.ports[i]?growCost(kindAt(i),state.ports[i],chargingDeal()):stationPrice(curbPlugs,i);
let chargers=[],reverseLinks=[],nearest=[];
function prepareStations(c,districts,stops){
 // Flat pairs of origin and distance avoid an array per incoming street.
 const reverseLinks=stops.map(()=>[]);
 for(const s of stops){
   for(const [id,m] of s.links)reverseLinks[id].push(s.id,m);
 }
 const chargers=districts.map((d,i)=>{
   if(!i)return c.firstCharger;
   const distance=id=>Math.hypot(stops[id].point[0]-d.x-430,stops[id].point[1]-d.y-380);
   let best,meters=Infinity;
   for(const id of d.stationIds){
     const n=distance(id);
     if(n<meters){meters=n;best=id}
   }
   return best;
 });
 return {reverseLinks,chargers};
}
// Stops waiting for a route to a charger, nearest first. Keep the order in
// which stops were discovered for ties, even when a shorter path turns up.
function chargingQueue(size){
 const heap=[],at=new Int32Array(size),order=new Int32Array(size);
 let sequence=0;
 const earlier=(a,b)=>nearest[a].meters<nearest[b].meters||
   nearest[a].meters===nearest[b].meters&&order[a]<order[b];
 const put=(i,id)=>{heap[i]=id;at[id]=i+1};
 function offer(id){
   let i=at[id]-1;
   if(i<0){i=heap.length;order[id]=sequence++}
   while(i){
     const parent=(i-1)>>1;
     if(!earlier(id,heap[parent]))break;
     put(i,heap[parent]);i=parent;
   }
   put(i,id);
 }
 function take(){
   const best=heap[0],last=heap.pop();
   at[best]=0;
   if(heap.length){
     let i=0;
     while(2*i+1<heap.length){
       let child=2*i+1;
       if(child+1<heap.length&&earlier(heap[child+1],heap[child]))child++;
       if(!earlier(heap[child],last))break;
       put(i,heap[child]);i=child;
     }
     put(i,last);
   }
   return best;
 }
 return {offer,take,get size(){return heap.length}};
}
// Reverse multi-source shortest paths. Only unlocked roads can be used.
function planCharging(){
 planStreets();
 nearest=stops.map(()=>({meters:Infinity}));
 const pending=chargingQueue(stops.length),open=new Set(state.zones);
 for(const id of state.zones){
   if(!state.ports[id])continue;
   const stop=chargers[id];
   nearest[stop]={meters:0,station:id};
   pending.offer(stop);
 }
 while(pending.size){
   const best=pending.take(),route=nearest[best];
   const incoming=reverseLinks[best];
   for(let i=0;i<incoming.length;i+=2){
     const from=incoming[i],m=incoming[i+1];
     if(!open.has(stops[from].zone)||nearest[from].meters<=route.meters+m)continue;
     nearest[from]={meters:route.meters+m,station:route.station,next:best};
     pending.offer(from);
   }
 }
}
function stationRoute(c){
 const points=[stops[c.pathIds[0]].point];
 for(let i=1;i<c.pathIds.length;i++){
   const segment=routeBetween(c.pathIds[i-1],c.pathIds[i]);
   points.push(...segment.points.slice(1));
 }
 return makeRoute(points);
}
function joinQueue(c){
 c.power='queue';c.joined=state.clock;c.p=0;
 c.drop=chargers[c.station];
 c.phase=6;
}
function fillPorts(cars=fleet){
 const free=allPlugs(),waiting=[];
 for(const c of cars){
   if(c.power==='charging'&&!usesPacks(c.station))free[c.station]--;
   else if(c.power==='queue')waiting.push(c);
 }
 // One pass across the fleet even with a station in every district.
 waiting.sort((a,b)=>a.joined-b.joined);
 for(const c of waiting)if(free[c.station]>0){
   free[c.station]--;c.power='charging';c.phase=7;
   if(usesPacks(c.station))takePack(c.station);
 }
}
function sendToStation(c){
 let node=c.drop;
 if(nearest[node].station==null)return towToStation(c);
 c.station=nearest[node].station;
 c.pathIds=[node];
 c.toStation=nearest[node].meters/1609.344;
 while(nearest[node].next!=null){
   node=nearest[node].next;
   c.pathIds.push(node);
 }
 c.waiting=false;c.fare=0;c.rider='';c.p=0;
 c.waitingSince=c.chargeNext=undefined;
 c.power='heading';c.phase=5;c.needsRoute=true;
 if(!c.toStation)joinQueue(c);
}
// With no open streets to any charger, a truck takes the car to the closest.
function towToStation(c){
 const [x,y]=stops[c.drop].point,away=z=>Math.hypot(stops[chargers[z]].point[0]-x,stops[chargers[z]].point[1]-y);
 c.station=state.zones.filter(z=>state.ports[z]).sort((a,b)=>away(a)-away(b))[0]??0;
 c.pathIds=[c.drop];c.toStation=0;c.waiting=false;c.fare=0;c.rider='';
 c.waitingSince=c.chargeNext=undefined;
 joinQueue(c);
}
function powerPosition(c){
 if(c.power==='heading'||c.power==='moving'){
   if(c.needsRoute)c.route=c.power==='moving'&&c.roadIds?rideShape({pickup:c.from,roadIds:c.roadIds}):stationRoute(c);
   c.progress=c.p;c.phase=c.power==='moving'?8:5;
 }else{
   c.phase=c.power==='workshop'?10:c.power==='service'?9:c.power==='queue'?6:7;
   c.route={points:[curbPoint(c,c.drop)]};c.progress=0;
 }
 c.needsRoute=false;
}
// Snow takes a fifth of the range, but not on the airport express.
const batteryRange=(c,ahead=0)=>Math.max(model(c)[3],c.packBase||0)*rangeGain()*(c.airport?1:coldRange(ahead));
function needsCharge(c){
 // Keep a working buffer. Each new itinerary also gets a full range check.
 return c.chargeNext||c.battery<=lowEnough()||c.battery*batteryRange(c)<nearest[c.drop].meters/1609.344+3.1;
}
function tripPeriod(c,speeds){
 if(!c.power&&c.parts)return journeyPeriod(c,undefined,speeds);
 if(c.power==='moving'&&c.parts)return movePeriod(c,speeds);
 const id=c.power?stops[c.drop].zone:stops[c.pickup].zone;
 const scale=c.power?Math.max(.1,c.toStation/1.5):c.airport?(level(33)?5:6):1-.0125*(c.boardLevel||0)+(c.pool ? .07:0);
 return speedFactor(id,speeds)*duration()*scale/model(c)[5]/fullSpeed(c);
}
function motion(c,p){
 if(c.power)return c.toStation*p;
 if(p<c.arrival)return c.emptyMiles*ease(p/c.arrival);
 return c.emptyMiles+c.miles*rideProgress(c,p);
}
function ease(u){
 const r=.09;
 return u<r?u*u/(2*r*(1-r)):u>1-r?1-(1-u)**2/(2*r*(1-r)):(u-r/2)/(1-r);
}
function pickupMiles(c){
 if(c.from===c.pickup)return 0;
 return stops[c.from].links.find(l=>l[0]===c.pickup)[1]/1609.344;
}
const cycles=[1.2,.85,.6,1,1.4,.75,1.05,.9];
// Requests a district draws by itself, before any campaign.
const cityAppeal=()=>(ownedProject(7)?1.1:1)*(ownedProject(11)?1.15:1)*rankMore('riders')*(1+.08*level(26)+.2*level(29))*(1+.1*level(41));
const appeal=(id,base=cityAppeal(),goals=goalRiders(state,city().id))=>base*perkGain(id,1)*freshRiders(state,id)*goals;
function marketDemand(id,clock=state.clock,h=(9+Math.floor(clock/15))%24,gain=appeal(id)){
 const day=wholeDay?-1:weekday(clock),kind=wholeDay?-1:kindOfDay(clock);
 return gain*planRiders(h,kind)*((city().demand[id]-usualVisitors(id))*localDemand(id,h,kind)*seasonGain(id,clock)*(eventActive(id,h)?3:1)*cycles[(Math.floor(clock/45)+id*3)%cycles.length]*weatherGain('riders',clock,h)+crowdIn(id,day,h));
}
const demand=(id,clock=state.clock,h,gain)=>Math.round(marketDemand(id,clock,h,gain)*(1+adLift(id,clock)));
// Only the perks and opening bonuses differ across districts at this instant.
function demandByZone(out){
 const base=cityAppeal(),goals=goalRiders(state,city().id),h=hour();
 let total=0;
 for(const z of state.zones)total+=out[z]=demand(z,state.clock,h,appeal(z,base,goals));
 return total;
}
const tier=id=>demand(id)>=20?2:demand(id)>=12?1:0;
const totalDemand=()=>state.zones.reduce((sum,i)=>sum+demand(i),0);
const network=(n=state.zones.length)=>1+.20*Math.min(n-1,3)+.04*Math.min(10,Math.max(0,n-4));
const rawPrice=(miles,busy)=>(5+(10+level(42))*miles+4*state.legacyFare)*network()*(ownedProject(8)?1.1:1)*(ownedProject(13)?1.15:1)*rankMore('fares')*(1+.2*state.levels[2])*(1+.08*level(37))*(busy?1.2+.1*level(13):1);
const price=(miles,busy)=>Math.round(rawPrice(miles,busy));
// A zone's own fare upgrades count for rides that start there.
function passengerFare(c,miles,busy,crossing,zone){
 return Math.round(price(miles,busy)*weatherGain('fares')*perkGain(zone,0)*model(c)[4]*jobPay(c)*shine(c)*partnerPay(c)*eventPay(c)*goalPay(c,miles)*rankMore('here')*(crossing?1.10:1)+3*level(14));
}
// Booked company rides and the Colfax express pay more than a usual ride.
const contractPay=1.5,expressPay=2;
function quote(car){
 const origin=stops[car.pickup];
 // Legacy bookings use a single saved stop link. New ones use all street segments.
 if(!car.roadIds)car.miles=origin.links.find(l=>l[0]===car.drop)[1]/mile;
 car.busy=!isExchange(car.pickup)&&tier(origin.zone)===2;
 const bonus=car.corporate?contractPay:car.intercity?isExpress(car.crossing||0)?expressPay:borderPay():1;
 car.fullFare=Math.round(bonus*passengerFare(car,car.miles,car.busy,!!car.intercity||origin.zone!==stops[car.drop].zone,isExchange(car.pickup)?null:origin.zone));
 car.fare=Math.round(car.fullFare*(1-(car.corporate||car.intercity===2?0:adCut(origin.zone))));
}
function rate(n=state.cars){
 const speeds=[],extra=n-state.cars;
 let gross=0,supply=0;
 for(const c of fleet){
   if(c.waiting||c.power)continue;
   const trips=60/tripPeriod(c,speeds);
   gross+=trips*c.fare;supply+=trips*(1+(c.pool?.extra||0));
 }
 if(extra){
   const miles=typicalMiles(),trips=extra*60/typicalPeriod(miles);
   gross+=trips*price(miles,false);supply+=trips;
 }
 return Math.round(backgroundRate()+parkingRate()-runningRate()-2*extra+gross*(1-runningShare()/100)*Math.min(1,totalDemand()/(supply||1))+dailyPay()/6);
}
function initDemand(){
 initDepots(state);
 state.display={...mapDefaults,...state.display};delete state.display.colors;showMotion();
 state.clock??=0;state.reserve??=.3;state.ports??={0:2};initStations();
 state.queue??={};state.contracts??={};currentDay();
 state.centerZone??=0;delete state.promoZone;
 state.perks??={};state.partners??={};goalsOf(state);state.campaigns??=[];state.adResults??=[];state.adBase??={};
 state.legacyFare??=level(1);
 while(state.levels.length<upgrades.length)state.levels.push(0);
 for(const id of state.zones)state.queue[id]=Math.floor(state.queue[id]??Math.ceil(demand(id)/3));
}
const sheet=$('panel');
function funds(value){state.balance+=value;state.earned+=value}
function toast(text){
 const box=document.createElement('span');box.className='toast';box.textContent=text;
 $('notice').replaceChildren(box);box.onanimationend=()=>box.remove();
}
function receipt(car){
 fareSound(car);
 if(!lastVisible.has(car))return;
 if($('receipts').childElementCount>=(width<700?2:4))return;
 const el=document.createElement('span');
 el.className='receipt-pop';el.textContent='+'+short(car.fare-Math.round(car.fare*overhead()/100));
 const [x,y]=screen(...curbPoint(car,car.drop));
 if(x<32||x>width-32||Math.abs(y-midY)>available/2)return;
 el.style.left=x+'px';el.style.top=y+'px';
 $('receipts').append(el);el.onanimationend=()=>el.remove();
}
// Zones share edges but never overlap. Round only after summing.
// Ground served in one city, then in all of them. Tenths per city, so the
// parts on screen always add up to the total. Areas are kept in square miles.
const inKilometers=()=>state.display?.area==='Square kilometers';
const shownArea=area=>inKilometers()?area*2.58998811:area;
const areaUnit=()=>inKilometers()?'square kilometers':'square miles';
const coverageIn=(c,zones)=>Math.round(10*shownArea(zones.reduce((sum,z)=>sum+c.areas[z],0)))/10;
const coverage=()=>otherCities().reduce((sum,[c,b])=>sum+coverageIn(c,b.zones),coverageIn(city(),state.zones));
const areaText=area=>shownArea(area).toFixed(2)+(inKilometers()?' km²':' mi²');
function refreshIncome(){
 const estimate=rate();
 setText($('income'),dashMetric(estimate));
 if(sheet.open&&menu==='stats')$('projection').textContent=money(estimate)+'/min';
 return estimate;
}
function hud(){
 checkRank();checkGoals();nextNews();
 $('operations-key').hidden=!hasOperations();
 $('quick-city').hidden=totalCities()<2;
 trafficDirty=true;
 refreshClock(true);
 setText($('balance'),short(state.balance));
 const net=refreshIncome();
 $('balance').classList.toggle('long',short(state.balance).length>7);
 const target=rewards[state.milestone];
 setText($('goal'),state.rides<1e6?state.rides.toLocaleString():(state.rides/1e6).toFixed(2)+'M');
 $('mission').setAttribute('aria-label',state.rides.toLocaleString()+(target?' of '+target[0].toLocaleString():'')+' rides'+(target?', then a '+money(target[1])+' reward':''));
 setRing($('mission'),target?100*state.rides/target[0]:100);
 setText($('bonus'),target?'of '+target[0].toLocaleString():'rides');
 const n=upgrades.filter((_,i)=>cost(i)<=state.balance).length;
 $('available').textContent=n||'';
 $('available').title=n+' you can afford';
 $('speed').textContent=state.speed+'×';
 $('speed').classList.toggle('active',state.speed!==1);
 $('pause').classList.toggle('active',state.paused);
 const action=state.paused?'play':'pause';
 if($('pause').dataset.icon!==action){
   $('pause').dataset.icon=action;$('pause').innerHTML=icon(action);
   $('pause').setAttribute('aria-label',state.paused?'Resume':'Pause');
 }
 $('paused').hidden=!state.paused;
 if(sheet.open&&menu==='upgrades'&&tab===-2&&!pressing&&sheet.querySelectorAll('.upgrade').length!==n)show('upgrades');
 else if(sheet.open)updatePanel(net);
}
// Stop IDs are stable across saves. Each link is a directed street path.
let stops=[];
const riders='Mia Theo Avery Leo June Mateo Emma Sam Noah Isla Kai Zoe Amara Eli Priya Jordan Jade Oscar Max Liv Ben Maya Rosa Imani Ari Lucas Finn Nia'.split(' ');
function loadStops(districts){
 const stops=[];
 for(const [zone,d] of districts.entries()){
   d.stationIds=d.stops.map(([point,street,links])=>{
     const id=stops.length;
     stops.push({id,zone,point,street,links});
     return id;
   });
 }
 return stops;
}
// Reuse immutable street geometry across bookings and shared ride calculations.
const routeCache=new Map();
function linkRoute(stops,from,to){
 const start=stops[from],link=start.links.find(l=>l[0]===to);
 return makeRoute([start.point,...link[2],stops[to].point]);
}
function routeBetween(from,to){
 const key=from*stops.length+to;
 if(routeCache.has(key))return routeCache.get(key);
 const route=linkRoute(stops,from,to);
 if(routeCache.size>=1024)routeCache.delete(routeCache.keys().next().value);
 routeCache.set(key,route);
 return route;
}
function makeRoute(points){
 let len=0;
 const steps=points.slice(1).map(([x,y],i)=>{
   const a=points[i],dx=x-a[0],dy=y-a[1],d=Math.hypot(dx,dy);
   len+=d;
   return {a,dx,dy,end:len,d,angle:Math.atan2(dy,dx)};
 });
 return {points,len,steps};
}
const pick=list=>list[Math.floor(Math.random()*list.length)];
function connect(car){
 car.emptyMiles=pickupMiles(car);
 car.ride=car.airport?makeRoute(airportRoads[+(car.pickup===terminal)][1]):car.roadIds?rideShape(car):routeBetween(car.pickup,car.drop);
 car.approach=car.from===car.pickup?makeRoute([car.ride.points[0]]):routeBetween(car.from,car.pickup);
 // Reserve one second at each curb at base speed. Both legs share a cruise speed.
 schedule(car);
 locateCar(car);
}
function locateCar(car){
 const t=car.p,h=car.arrival;
 car.phase=t<h?0:t<h+car.board?1:t<car.curb?2:3;
 car.route=car.phase<2?car.approach:car.ride;
 // Ease away from and brake into each curb without changing ride duration.
 car.progress=car.phase===0?ease(t/h):car.phase===1?1:rideProgress(car,t);
}
function requestRide(car,from,occupied){
 // Match a nearby waiting rider, then choose their destination independently.
 // Stops in a newly unlocked district become eligible at the next dispatch.
 car.dispatchAt=undefined;
 const finishedRide=car.justDropped;car.justDropped=undefined;
 clearJourney(car);
 const originRange=car.battery*batteryRange(car);
 if(airportOpen()&&originRange>=airportRange&&(from===33||stops[from].links.some(l=>l[0]===33&&originRange>=airportRange+l[1]/1609.344))&&
    state.queue[0]>=1&&airportTurn()){
   state.queue[0]--;served(0);express(car,from,false);creditAds(0,1,adRiders(0),car.fare,car.fare);schedule(car);return;
 }
 const targetZone=priorityZone();
 const favor=state.plan?.run?targetZone:-1;
 if(targetZone>=0&&car.waiting&&stageCar(car,from,targetZone))return;
 if(favor<0&&(sendToAirport(car,from)||sendShuttle(car,from)))return;
 let preferred=false;
 function choose(id,ideal,avoid){
   let best=-Infinity,chosen;
   const [x,y]=stops[id].point;
   let nearby=Infinity;
   if(favor>=0){
     for(const [to,m] of stops[id].links){
       const z=stops[to].zone;
       if(state.zones.includes(z)&&(state.contracts[z]||state.queue[z]>=1-1e-8))nearby=Math.min(nearby,m);
     }
   }
   const incoming=stops[avoid]?.links.find(l=>l[0]===id);
   const previous=incoming?.[2].at(-1)??stops[avoid]?.point;
   const back=previous ? .96*Math.hypot(previous[0]-x,previous[1]-y):0;
   for(const [to,meters,via] of stops[id].links){
     const zone=stops[to].zone;
     if(!state.zones.includes(zone))continue;
     if(!state.contracts[zone]&&state.queue[zone]<1-1e-8)continue;
     const [nx,ny]=via[0]??stops[to].point;
     const reversing=previous && (previous[0]-x)*(nx-x)+(previous[1]-y)*(ny-y)>
       back*Math.hypot(nx-x,ny-y);
     const eligible=zone===favor&&meters<=nearby+500;
     const score=(eligible?1800:0)+Math.random()*900-Math.abs(meters-ideal)-(reversing?1600:0)
       -(to===avoid?2500:0)-(occupied?.has(to)?3000:0)
       +(zone!==stops[id].zone?250:0)
       +(state.contracts[zone]?5000:0)+(jobWaiting(job,zone)?3000:0)+40*demand(zone)+45*state.queue[zone]+crowdPull(to);
     if(score>best){best=score;chosen=to;preferred=eligible}
   }
   return chosen;
 }
 car.from=from;
 const job=jobOf(car);
 const local=stops[from].zone;
 car.returning=!!(finishedRide&&level(30)&&state.zones.length>1&&favor<0&&
   state.queue[local]>=1&&Math.random()<level(30)*.2);
 const pickup=car.returning||favor<0&&crowdHere(from)?from:choose(from,710,car.pickup);
 if(pickup==null){
   if(stageCar(car,from,targetZone)||sendShuttle(car,from,true))return;
   if(!rebalance(car,from))park(car,from);
   return;
 }
 car.justMoved=false;
 const zone=stops[pickup].zone;
 car.corporate=!!state.contracts[zone];
 car.pickup=pickup;
 if(!car.corporate&&jobWaiting(job,zone))car.call=job+1;
 car.emptyMiles=pickupMiles(car);
 if(!planJourney(car)){
   // A full pack cannot improve until a new destination becomes available.
   if(car.battery===1&&nearest[from].meters===0){park(car,from);return}
   car.drop=from;sendToStation(car);return;
 }
 const source=car.corporate?state.contracts:state.queue;
 source[zone]--;served(zone);
 car.waiting=false;
 car.waitingSince=undefined;
 car.rider=pick(riders);
 quote(car);
 if(car.call===1&&car.miles<2){car.call=undefined;quote(car)} // too short for the higher fare
 if(car.call)state.calls[zone][job]--;
 if(!car.corporate)creditAds(zone,1,adRiders(zone),car.fullFare,car.fare);
 if(preferred)assignPriority(car);
 if(!fillSeats(car))pool(car);
 schedule(car);
}
function newCar(index,type=0){
 const pressure=id=>demand(id)/(1+fleet.filter(c=>stops[c.waiting||c.power?c.drop:c.pickup].zone===id).length);
 const zone=[...state.zones].sort((a,b)=>pressure(b)-pressure(a))[0];
 const c=Object.assign(blankCar(),{p:0,battery:1,model:type});
 const first=!index&&city().firstRide;
 if(first){
   Object.assign(c,first);
   state.queue[0]--;served(0);quote(c);
 }
 else{
   const busy=new Set(fleet.flatMap(v=>[v.from,v.pickup,v.drop]));
   const ids=districts[zone].stationIds;
   const launch=airportOpen()&&rangeMiles(c)>=airportRange&&airportTurn();
   requestRide(c,launch?33:pick(ids.filter(id=>!busy.has(id)))??pick(ids),busy);
 }
 c.battery??=1;
 if(c.power){c.needsRoute=true;powerPosition(c)}
 else if(c.waiting)park(c,c.drop);
 else{if(!c.fare)quote(c);connect(c)}
 return c;
}
function restoreCar(saved,index){
 if(saved?.idle)return restoreIdle(saved);
 if(!saved)return newCar(index);
 saved=openCar(saved);
 let c;
 if(Array.isArray(saved)){
   // Migrate legacy trip saves at a stop close to their scheduled drop-off.
   const [zone,i,p]=saved,d=districts[zone],end=d.legacy[i];
   const distance=id=>Math.hypot(stops[id].point[0]-end[0],stops[id].point[1]-end[1]);
   c=Object.assign(blankCar(),{p,battery:1});
   requestRide(c,[...d.stationIds].sort((a,b)=>distance(a)-distance(b))[0]);
 }else c=Object.assign(blankCar(),saved);
 // The virtual airport stop follows all city stops and shifts when the map grows.
 if(c.intercity===1)c.drop=crossingOf(c).exchange;
 if(c.intercity===2)c.from=c.pickup=crossingOf(c).exchange;
 if(c.airport){
   if(c.drop===33)c.from=c.pickup=terminal;
   else c.drop=terminal;
 }
 const far=c.far!=null;
 if(far)rejoinFar(c);
 if(staleRoads)replan(c);
 else if(c.roadIds&&(far&&c.intercity||!c.parts))measureJourney(c,c.roadIds,c.intercity);
 // Older saves can hold a car that was sent charging with no station to go to.
 if(c.power&&(!stops[c.drop]||c.station==null&&['heading','queue','charging'].includes(c.power))){
   c.drop=[c.drop,c.pathIds?.[0],c.from].find(id=>stops[id])??districts[0].stationIds[0];
   sendToStation(c);
 }
 c.battery??=1;
 if(c.power){c.needsRoute=true;powerPosition(c)}
 else if(c.waiting)park(c,c.drop);
 else{if(!c.fare)quote(c);connect(c)}
 return c;
}
const phases=['Picking up','Boarding','On board','Dropping off','Waiting','To charger','In line','Charging','Rebalancing','Maintenance','Service line'];
function rideSummary(c){
 if(c.power)return phases[c.phase]+' · '+(c.drop===terminal?'DEN':districts[c.station].name)+' · '+percent(c);
 if(c.waiting)return 'Waiting for riders · '+districts[stops[c.drop].zone].name;
 const street=curbOf(c,c.phase<2?c.pickup:c.drop).street;
 return phases[c.phase]+' · '+c.rider+' · '+street;
}
function dispatchHud(){
 const electric=fleet.filter(c=>c.power).length;
 const idle=fleet.filter(c=>c.waiting).length;
 const single=fleet.length===1,busy=fleet.length-idle-electric;
 const c=fleet[0],paying=single&&!c.waiting&&!c.power;
 const title=single&&paying&&c.airport?(c.pickup===terminal?'DEN → Downtown':'Downtown → DEN'):single&&paying&&c.pool?'Shared · '+(1+c.pool.extra)+' riders':single?(paying?['Picking up '+c.rider,'Boarding '+c.rider,c.rider+' on board','Dropping off '+c.rider][c.phase]:phases[c.phase]):fmt(busy)+' busy';
 const sub=single?(paying?money(c.fare)+' · '+(c.phase<2?curbOf(c,c.pickup).street:(c.place||byName(stopZone(c.drop,c)))+', '+c.miles.toFixed(1)+' mi'):c.power?(c.drop===terminal?'DEN':districts[c.station].name)+' · '+percent(c):'Waiting for a rider'):'of '+fmt(fleet.length)+' cars';
 const btn=$('dispatch');
 setRing(btn,single?100*(c.power==='charging'?c.battery:c.waiting?0:c.p):100*busy/fleet.length);
 btn.parentNode.classList.toggle('single',single);
 if(btn.dataset.label!==title+sub){
   btn.dataset.label=title+sub;
   $('status').textContent=title;
   $('address').textContent=sub;
 }
 if(sheet.open&&menu==='dispatch'){
   refreshTicket();
   if($('airport-traffic'))$('airport-traffic').textContent=airportTraffic();
   pageCars((c,i)=>{
     const line=$('ride-'+i);
     if(!line)return;
     line.parentElement.classList.toggle('on-priority',!!state.plan&&c.dispatchAt===state.plan.start);
     if(c.power){
       line.firstChild.textContent=model(c)[0]+' #'+(i+1);
       line.children[1].textContent=phases[c.phase]+' · '+percent(c);
       line.lastChild.textContent=c.drop===terminal?'Airport':districts[c.station].name;
       return;
     }
     const area=byName(stopZone(c.waiting?c.drop:c.pickup,c));
     line.firstChild.textContent=model(c)[0]+' #'+(i+1);
     line.children[1].textContent=phases[c.phase]+(c.waiting?'':' · '+money(c.fare));
     line.lastChild.textContent=c.waiting?area:area+' to '+byName(stopZone(c.drop,c));
     line.parentElement.classList.toggle('blue',c.phase<2);
   });
 }
}
function park(c,from){
 c.waitingSince??=state.clock;
 if(!c.waiting&&c.ride)c.heading=c.ride.steps.at(-1).angle;
 c.needsRoute=false;c.from=c.drop=from;c.waiting=true;c.rider='';c.fare=0;
 c.phase=4;c.p=c.progress=0;
 c.route={points:[stops[from].point]};
}
// What happens on the hour, whether or not the cars were driven.
function turnHour(d,index,live){
 ageOpenings(state,15);weighDistricts();askHour(live);
 if(hour()===0)d.subs+=dailyPay();
 if((index+1)%24===0)dayOver(d);
 dailyEvents();
}
function advance(seconds,live,intermediate=false){
 if(live&&seconds>0&&state.regional?.policy?.reuse)checkRegionalOrders(seconds);
 driveFleet(seconds,live,intermediate);
 if(seconds>0&&state.regional)advanceRegional(seconds,live);
}
function driveFleet(seconds,live,intermediate){
 if(seconds<=0)return;
 const idx=indexFleet(),cars=idx?.active||fleet;
 const coarse=idx&&!live&&seconds>1;
 workingCars=idx?.active||null;allocation=null;
 const started=state.clock;
 let count=0,profit=0,bonus=0,changed=false,market=false;
 // During catch-up only a new trip or an hourly change invalidates travel time.
 let recalc=true;
 const occupied=new Set();
 const requestsByZone=[],fleetRate=runningRate();
 const fills=stationKinds.map((_,kind)=>fillTime(kind)),wireless=level(11);
 const fx=addonEffects(),operatingPercent=overhead(),meter=meterPower(fx),startSecond=Math.floor(state.clock);
 // What goes into a battery is on the bill, by the place where the car stands.
 const charge=(c,part,d)=>{
   const was=c.battery;
   c.battery=Math.min(1,was+part);
   meter.use((c.battery-was)*batteryRange(c),c.power==='terminal'?-1:c.power?c.station:stops[c.drop].zone,d);
 };
 // Large fleets settle parked cars in batches. Never carry their charging
 // time over an hour boundary, where the tariff or charging plan can change.
 let padStart=started;
 const pace=c=>c.power==='terminal'?fills[fastHub]:usesPacks(c.station)?fills[swapStation]:fills[kindAt(c.station)]/(fx?.plugs.has(c.station)?2:1);
 const previous=idx?null:fleet.map(c=>c.phase);
 const oldPlan=state.plan,oldRun=oldPlan?.run;
 // Stop at each simulated hour, vehicle arrival and charging completion.
 // All cars share the same timeline during both play and catch-up.
 while(seconds>1e-8){
   syncPriority();
   const d=currentDay(),index=Math.floor(state.clock/15);
   if(!d.hours[index]){learnPace(index-1);d.hours[index]=openHour(d)}
   const h=d.hours[index],run=state.plan?.run;
   const nextHour=(index+1)*15;
   const boundary=Math.min(nextHour,state.plan?.end??Infinity,nextAdEnd());
   let step=Math.min(seconds,boundary-state.clock);
   let idle=idx&&cars.size<fleet.length;
   // For large offline fleets, group events on one-second boundaries.
   // Every active car retains its real path, fare, battery and passengers.
   if(coarse)step=Math.min(step,Math.floor(state.clock)+1-state.clock);
   // Share district speeds only until this step moves the clock or changes the fleet.
   const speeds=recalc&&fleet.length>1?[]:undefined;
   for(const c of cars){
     if(c.waiting){idle=true;continue}
     if(c.power==='queue'){if(!coarse&&usesPacks(c.station))step=Math.min(step,Math.max(.01,nextPack(c.station)));continue}
     if(c.power==='workshop')continue;
     if(c.power==='service'){if(!coarse)step=Math.min(step,c.remaining)}
     else if(c.power==='charging'||c.power==='terminal'){if(!coarse)step=Math.min(step,(1-c.battery)*pace(c))}
     else{
       if(recalc||!c.period)c.period=tripPeriod(c,speeds);
       if(!coarse)step=Math.min(step,(1-c.p)*c.period);
     }
   }
   if(idle)step=Math.min(step,Math.floor(state.clock)+1-state.clock);
   if(recalc)meter.tick();
   const pads=wireless&&!(chargePlan()&&isPeak());
   if(recalc)demandByZone(requestsByZone);
   for(const id of state.zones)arrivals(d,id,requestsByZone[id],step);
   if(live){
     for(let i=0;i<commuterTime.length;i++)commuterTime[i]+=step/delays[trafficLevel(i)];
   }
   recordBackground(d,step);profit+=rentSpaces(fx,d,step)-upkeep(d,step,fleetRate);
   d.seconds+=step;h.seconds+=step;
   if(run)run.seconds+=step;
   state.clock+=step;
   seconds-=step;
   recalc=state.clock>=boundary;
   if(recalc&&endCampaigns(live))market=true;
   if(state.clock>=nextHour){
     market=true;turnHour(d,index,live);
     if(live){announceCrowds();announceWeather()}
   }
   const available=[];
   let portsChanged=false,workChanged=false;
   if(idx){
     d.wait+=step*(fleet.length-cars.size);
     if(state.clock>=nextHour||seconds<=1e-8){
       if(pads)for(const queue of idx.idle)for(const c of queue){
         if(c.battery<1)charge(c,.01*(state.clock-Math.max(padStart,c.waitingSince)),d);
       }
       padStart=state.clock;
     }
   }
   for(const c of cars){
     if(c.waiting){
       d.wait+=step;
       if(pads)charge(c,step*.01,d);
       if(Number.isInteger(state.clock))available.push(c);
       continue;
     }
     if(c.power==='queue'){d.queue+=step;increase(d.queues,c.station,step);if(usesPacks(c.station)&&packsReady(c.station))portsChanged=true;continue}
     if(c.power==='workshop'){d.service+=step;continue}
     if(c.power==='service'){
       d.service+=step;
       c.remaining-=step;
       if(c.remaining<=1e-8){
         workChanged=true;
         if(isExchange(c.drop))returnShuttle(c);
         else if(c.drop===terminal)c.power='terminal';
         else{if(fx)finishService(fx,c,d);c.power=null;available.push(c)}
       }
       continue;
     }
     if(c.power==='charging'||c.power==='terminal'){
       d.charge+=step;
       charge(c,step/pace(c),d);
       if(c.battery>=1-1e-9){
         // A smaller replacement pack must still get the booked return
         // passenger from DEN to Downtown. Retire the old pack back in town.
         if(c.power!=='terminal'||rangeMiles(c)>=airportRange)c.packBase=undefined;
         if(c.power==='terminal'){
           c.chargeNext=undefined;
           c.battery=1;c.power=null;c.station=null;express(c,terminal,true);schedule(c);c.period=0;continue;
         }
         if(fx?.plugs.has(c.station)&&!usesPacks(c.station))tally(d,fx.plugs.get(c.station)[0],quickPlugs,1);
         c.battery=1;c.power=null;c.station=null;c.pathIds=null;
         available.push(c);portsChanged=true;
       }
       continue;
     }
     if(c.power==='heading'){
       d.heading+=step;increase(d.returns,stops[c.drop].zone,step);
     }else if(c.power==='moving')d.moving+=step;
     else d.trip+=step;
     const oldP=c.p;
     if(c.startProgress==null)c.startProgress=c.p;
     c.p=Math.min(1,c.p+step/c.period);
     // Settle distance once per leg or at the end of this tick. Other cars'
     // arrivals do not affect the energy used between these two positions.
     if(!c.power)recordBoards(c,oldP,d,h,run);
     if(c.p>=1-1e-9||seconds<=1e-8||recalc){
       const before=motion(c,c.startProgress),after=motion(c,c.p);
       recordMotion(c,before,after,d,h,run);
       c.battery=Math.max(0,c.battery-energyMiles(c,before,after)/batteryRange(c));
       c.startProgress=null;
     }
     if(c.p<1-1e-9)continue;
     c.dispatchAt=undefined;
     if(c.power==='heading'){joinQueue(c);portsChanged=true;continue}
     if(c.power==='moving'){c.power=null;c.station=null;available.push(c);continue}
     if(live&&seconds<1)receipt(c);
     recordJourney(c,d);
     if(pads)charge(c,curbCharge(c),d);
     const passengers=1+(c.pool?.extra||0);
     recordVisits(c,d,passengers);countGoals(c,passengers);countAsk(c,passengers);learn(state,passengers);
     const expense=chargeExpense(d,c.fare,operatingPercent);
     profit+=c.fare-expense;count+=passengers;
     d.rides+=passengers;d.fares+=c.fare;h.fares+=c.fare;
     if(run)run.fares+=c.fare;
     if(fx||c.shine)creditRide(fx,c,d);
     while(rewards[state.milestone]?.[0]<=state.rides+count){
       const reward=rewards[state.milestone++][1];
       d.bonus+=reward;bonus+=reward;
     }
     c.tripsDone=(c.tripsDone||0)+1;
     // An outbound express trip counts toward the same maintenance cycle.
     // Keep the airport reservation through service and terminal charging.
     if(c.drop===terminal)c.chargeNext=undefined;
     else if(!isExchange(c.drop)){
       c.airport=false;c.intercity=0;c.justDropped=true;
       if(level(25)&&Math.random()<.1*level(25)){const z=stops[c.drop].zone;state.queue[z]++;if(state.adBase[z])state.adBase[z].queue++}
     }
     if(c.tripsDone%workshopEvery()===0){
       c.power='workshop';c.joined=state.clock;c.station=stops[c.drop].zone;c.p=0;workChanged=true;continue;
     }
     if(isExchange(c.drop)){returnShuttle(c);continue}
     if(c.drop===terminal){c.power='terminal';c.station=0;c.p=0;continue}
     available.push(c);
   }
   if(recalc)syncPriority();
   if(idx&&idle&&Number.isInteger(state.clock))dispatchStandby(idx,available);
   if(available.length){
     allocation=null;
     occupied.clear();
     for(const c of cars)if(!c.power&&!c.waiting&&c.p<1-1e-9)occupied.add(c.pickup);
     const suited=c=>jobWaiting(jobOf(c),stops[c.drop]?.zone);
     if(idle)available.sort((a,b)=>suited(b)-suited(a)||(a.waitingSince??state.clock)-(b.waitingSince??state.clock));
     // Reserve plugs for every car that needs one before offering top-ups.
     for(const c of available){
       if(idx&&c.waiting&&wireless){
         if(pads&&state.clock>padStart)charge(c,.01*(state.clock-Math.max(padStart,c.waitingSince)),d);
         c.waitingSince=state.clock;
       }
       c.p=0;c.period=0;
       if(needsCharge(c)){c.justDropped=undefined;sendToStation(c);portsChanged=true}
     }
     const topUp=topUpAt(),free=topUp?freePlugs(cars):null;
     for(const c of available){
       if(c.power)continue;
       if(topUp&&c.battery<topUp&&free[nearest[c.drop].station]>0){
         c.justDropped=undefined;sendToStation(c);free[c.station]--;portsChanged=true;continue;
       }
       requestRide(c,c.drop,occupied);
       if(c.power){
         if(free&&(c.power==='queue'||c.power==='heading'))free[c.station]--;
         portsChanged=true;continue;
       }
       if(!c.waiting){
         occupied.add(c.pickup);
         c.needsRoute=true;
       }else if(idx){
         cars.delete(c);idx.idle[stops[c.drop].zone].add(c);
       }
     }
   }
   if(workChanged)fillWorkshops(cars);
   if(portsChanged)fillPorts(cars);
   profit-=meter.pay(d);
 }
 workingCars=null;allocation=null;
 // During long catch-up, settle each batch exactly but defer route
 // geometry, layout and map drawing until the final batch.
 if(intermediate){
   state.rides+=count;creditResearch(count);funds(profit+bonus);
   return;
 }
 cars.forEach((c,i)=>{
   if(c.power)powerPosition(c);
   else if(!c.waiting){
     if(c.needsRoute&&(!idx||c===selectedCar||lastVisible.has(c)))ensureRoute(c);
     else locateCar(c);
   }
   if(!idx&&previous[i]!==c.phase)changed=true;
 });
 currentDay();
 if(market)drawMap(false,true);
 if(live&&oldRun&&!oldPlan.automatic&&state.lastPlan?.start===oldPlan?.start&&!state.plan){toast('Priority complete · View strategy recap');playSound('call')}
 // Model unlocks and rewards always refresh an open purchase screen.
 const unlocked=count&&models.some(m=>state.rides<m[2]&&state.rides+count>=m[2]);
 if(idx&&live&&!market&&!unlocked&&!bonus&&Math.floor(started*4)===Math.floor(state.clock*4)){
   state.rides+=count;creditResearch(count);funds(profit);return;
 }
 if(!idx&&!profit&&!count&&!market&&(totalCities()===1||Math.floor(state.clock)===startSecond)&&(!changed||live)){
   if(live){
     // An idle or charging car can resume paid work between drop-offs.
     if(changed&&fleet.some((c,i)=>previous[i]>=4&&c.phase<4))refreshIncome();
     refreshClock();
   }
   return;
 }
 state.rides+=count;creditResearch(count);funds(profit);
 if(unlocked&&sheet.open&&['garage','trade','buy','bulk','automation'].includes(menu)){
   show(menu);
 }

 if(bonus){
   recordEvent('Ride milestone · +'+money(bonus));
   funds(bonus);
   if(live){toast('Ride milestone!  +'+money(bonus));playSound('milestone')}
 }
 hud();
}
// Computers can sleep with the game on screen, without hiding the page.
const longestGap=30000;
function tick(now){
 if(ready&&!state.paused&&now-prev>=longestGap){
   const since=prev;prev=now;
   away(since);save();return;
 }
 if(!state.paused)advance(Math.max(0,now-prev)/1000*state.speed,true);
 prev=now;
 if(state.automation?.enabled&&(state.manager||level(47)))checkAutomation();
}
let lastFrame=0,lastDrawn=0,napping=0;
// A paused map only changes when something is touched. So after a moment it
// checks ten times a second, instead of asking the browser for every frame.
const napAfter=500,napTime=100;
function wakeMap(){
 lastDrawn=performance.now();
 if(napping){clearTimeout(napping);napping=0;requestAnimationFrame(animate)}
}
function animate(t=0){
 napping=0;
 if(ready&&!document.hidden && t-lastFrame>=1000/(state.display.performance?20:36)-.5){
   lastFrame=t;
   tick(Date.now());paintLights();moveScenes(t);
   if(!state.paused||trafficDirty||held||focusZone()!==shownFocus){
     // A map on the move draws its cars itself.
     if(!globeOn()&&!mapQueued&&trafficAt!==t)renderTraffic();
     lastDrawn=t;
   }
   if(desk)updateSoundscape(t);
 }
 if(ready&&state.paused&&!document.hidden&&t-lastDrawn>napAfter)napping=setTimeout(()=>animate(performance.now()),napTime);
 else requestAnimationFrame(animate);
}
function resetFleet(){
 invalidateFleet();rosterPage=0;
 lastVisible.clear();
 initDemand();planCharging();
 fleet=[];
 for(let i=0;i<state.cars;i++)fleet.push(restoreCar(state.trips[i],i));
 staleRoads=false;
 hud();recenter();
}
function button(action,text,cls='primary'){
 return '<button class="'+cls+'" data-action="'+action+'">'+text+'</button>';
}
function entry(name,desc,value,ic='',cls=''){
 return '<div class="entry '+cls+'">'+(ic?'<span class="symbol">'+icon(ic)+'</span>':'')+'<div class="detail">'+name+(desc?'<small>'+desc+'</small>':'')+'</div>'+value+'</div>';
}
const strong=v=>'<strong>'+v+'</strong>';
function meter(id){
 return '<span class="signal level'+tier(id)+'" aria-hidden="true"><b></b><b></b><b></b></span>';
}
let lastClock=-1;
function refreshClock(force=false){
 paintScheme();
 const minute=Math.floor(state.clock*4);
 if(!force&&minute===lastClock)return;
 lastClock=minute;
 const level=trafficLevel(0),now=timeText(),sky=skyName().toLowerCase(),symbol=skyIcon();
 const label=now+', '+sky+', '+trafficNames[level].toLowerCase()+' traffic',clock=$('time');
 // A fare can update the HUD several times in the same game minute.
 if(clock.getAttribute('aria-label')!==label||clock.dataset.icon!==symbol){
   clock.innerHTML=icon(symbol)+'<span>'+now.replace(' ','</span> <span>')+'</span><i data-level="'+level+'"></i>';
   clock.dataset.sky=sky;clock.dataset.icon=symbol;clock.setAttribute('aria-label',label);
 }
 paintWeather();
 const average=Math.round(fleet.reduce((v,c)=>v+c.battery,0)*100/fleet.length);
 $('energy').textContent=average+'%';
 setRing(document.querySelector('.battery'),average);
 $('energy').classList.toggle('low',average<=state.reserve*100);
 dispatchHud();refreshOperations();
 if(sheet.open){
   updatePowerPanel();
   if(menu==='garage')updateGarage();
   updateDistrict();updateSite();updateStation();updatePlaces();updateGoals();
   const plan=$('fleet-plan');
   if(plan&&plan.dataset.hour!==String(hour()))plan.outerHTML=fleetGuide(+plan.dataset.add);
 }
}
function updatePowerPanel(){
 if(menu==='conditions'){
   $('time-title').textContent=timeText()+' · '+seasons[seasonOf(dayAt())][0]+(gameNight()?' · Concert night':'');updateForecast();
   state.zones.forEach(id=>{
     const level=trafficLevel(id),el=$('delay-'+id);
     el.dataset.level=level;
     el.textContent=trafficNames[level]+' · '+(cruiseSeconds*routeFactor()*speedFactor(id)).toFixed(1)+'s / mi';
   });
 }
 
 if(menu!=='power'&&menu!=='cells')return;
 if(menu==='power'){
 updatePower();
 const charging={},waiting={};
 for(const c of fleet){
   if(c.power==='charging')increase(charging,c.station,1);
   if(c.power==='queue')increase(waiting,c.station,1);
 }
 for(const id of state.zones){
   const n=state.ports[id]||0;
   const btn=$('port-'+id);
   btn.disabled=n>=hubLimit(id)||state.balance<portCost(id);
   const used=usesPacks(id)?plugsAt(id)-packsReady(id):charging[id]||0;
   const meter=$('station-'+id);
   meter.dataset.load=loadClass(id,used,waiting[id]);
   meter.textContent=(n?stationKinds[kindAt(id)].name+' · ':'')+stationUse(id,charging[id]||0,waiting[id]).replace(' packs ready',' ready');
 }
 return;
 }
 pageCars((c,i)=>{
   const el=$('cell-'+i);
   el.textContent=percent(c)+' · '+(c.chargeNext?'Charge after ride':phases[c.phase]);
   const btn=$('plug-'+i);
   btn.disabled=!!c.power;
   btn.textContent=c.power?'Auto':c.chargeNext?'Cancel':'Charge';
 });
}
function powerPanel(){
 let html=chargeTabs('power')+powerPrices()+
 entry('Charge below','',button('reserve',Math.round(state.reserve*100)+'%','cost'));
 html+=button('ports','Upgrade several stations','plain')+'<h3>Stations</h3>';
 for(const id of [...state.zones].sort((a,b)=>(state.ports[a]||0)-(state.ports[b]||0))){
   const n=state.ports[id]||0;
   html+='<div class="entry">'+button('station-'+id,'<span>'+districts[id].name+icon('chevron-right')+'</span><small id="station-'+id+'"></small>','city-name')+
    '<button class="cost" id="port-'+id+'" data-action="port-'+id+'">'+(n>=hubLimit(id)?'Max':(n?'+2':'Build')+' · '+money(portCost(id)))+'</button></div>';
 }
 return html;
}
function chargingCars(){
 let html=chargeTabs('cells')+fleetTools()+rosterPager();
 pageCars((c,i)=>{
   html+=entry(model(c)[0]+' #'+(i+1),'<span id="cell-'+i+'"></span>','<button class="cost quiet" id="plug-'+i+'" data-action="plug-'+i+'"></button>');
 });
 return html;
}
function conditionsPanel(){
 let html='<p id="time-title"></p><div id="forecast"></div><h3>Traffic</h3><div class="specs">'+spec('','7–9 AM','rush hour')+spec('','4–7 PM','rush hour')+'</div>';
 for(const id of state.zones)html+=entry(districts[id].name,'','<small id="delay-'+id+'"></small>');
 return html;
}
let districtPurchaseFromTab=false;
function show(type,id=0){
 wakeMap();
 const was=sheet.open?menu:'',wasZone=zoneId,left=panelView();
 if(type==='zone'&&was!=='zone')districtPurchaseFromTab=keyFor[was]==='expand';
 rememberPanel(was,type);
 prepareRoster(type,was);
 const same=was===type&&(!lowPanel(type)||id===wasZone);
 menu=type;zoneId=id;setBack(type,was,wasZone);
 let title='',html='';
 if(Object.hasOwn(extraPanels,type)){
   [title,html]=extraPanels[type]();
 }else if(type==='sale'){
   title='Sell idle cars';html=salePanel();
 }else if(type==='depots'){
   title='Garage';html=depotPanel();
 }else if(type==='site'){
   title='Depot #'+(id+1);html=sitePanel(id);
 }else if(type==='construction'){
   title=depotDraft.site===-1?'Build a depot':'Upgrade depot';html=depotOrder();
 }else if(type==='company'){
   title='Company';html=companyPanel();warm(cityList.filter((_,i)=>canMove(i)));
 }else if(type==='manager'){
   title='City manager';html=managerPanel();sheet.dataset.staff=managerStamp();
 }else if(type==='requests'){
   title='Requests';html=requestsPanel();sheet.dataset.asks=askStamp();
 }else if(type==='goals'){
   title=cityList[id].name;html=goalsPanel(id);
 }else if(type==='ranks'){
   title='Ranks';html=ranksPanel();
 }else if(type==='bulk'){
   title='Buy or switch';html=batchPanel();
 }else if(type==='marketing'){
   title='Marketing';html=marketingPanel();sheet.dataset.ads=adStamp();
 }else if(type==='report'){
   title='Report';reportStamp='';html=reportPanel();
 }else if(type==='strategy'){
   title='Send cars';html=strategyPanel();
 }else if(type==='station'){
   title=districts[id].name;html=stationPanel(id);
 }else if(type==='power'){
   title='Charging';html=powerPanel();
 }else if(type==='conditions'){
   title='Weather and traffic';html=conditionsPanel();
 }else if(type==='demand'){
   title='Districts';html=demandPanel();
 }else if(type==='place'){
   title=spots().list[id].name;html=placePanel(id);
 }else if(type==='places'){
   title='Districts';html=placesPanel();
 }else if(type==='district'){
   title=districts[id].name;html=districtPanel(id);
 }else if(type==='dispatch'){
   title='Live rides';
   html=fleetTools()+rosterPager()+dispatchTicket();
   if(intercityOpen())html+=button('colfax',icon('route')+'<span class="detail">Colfax express</span>'+icon('chevron-right'),'row quiet');
   if(airportOpen())html+=button('airport',icon('route')+'<span class="detail">Airport express<small id="airport-traffic">'+airportTraffic()+'</small></span>'+icon('chevron-right'),'row quiet');
   html+=pageCars((c,i)=>button('locate-'+i,miniCar(c.model||0)+'<span id="ride-'+i+'" class="detail"><b></b><small class="quote"></small><small></small></span>'+icon('locate-fixed'),'row')).join('');
 }else if(type==='buy'){
   title='Garage';html=showroom();
 }else if(type==='garage'){
   title='Garage';html=garage();
 }else if(type==='trade'){
   title='Switch car';html=tradePanel();
 }else if(type==='expand'){
   title='Districts';html=expandPanel();
 }else if(type==='zone'){
   title=districts[id].name;
   const price=zonePrice(level(28),id);
   html='<figure class="zone-preview"><canvas id="district-preview" width="900" height="525" role="img" aria-label="'+title+' boundary on the street map"></canvas></figure>'+
     '<div class="specs">'+spec('',demand(id),'requests a min')+spec('',areaText(districts[id].area),'area')+spec('','×'+network(state.zones.length+1).toFixed(2),'fares after')+'</div>'+
     (city().peaks[id]?summaryRow('Busy time',city().peaks[id][2].replace(' · ',', ')):'')+(city().snowbirds?.includes(id)?summaryRow('Busy season','Winter'):city().getaways?.includes(id)?summaryRow('Busy season','Summer'):'')+ridesTo(id)+(spots().byZone[id]?summaryRow('Comes\u00a0with',spots().byZone[id].map(p=>p.name).join(', ')):'')+
     (nextZones().includes(id)?(expansionGrant()?summaryRow('Paid back after opening',money(expansionGrant())):'')+'<div class="foot">'+button('unlock',price?'Open for '+money(price):'Open for free')+'</div>':
     !districtOpen(city(),state,id)?researchNeeded(id):'<p>Open '+city().neighbors[id].map(i=>districts[i].name).join(' or ')+' first.</p>');
 }else if(type==='upgrades'){
   title='Upgrades';html=tree();
 }else if(type==='research'){
   title='Research';html=researchPanel();
 }else if(type==='stats'){
   title=cityName();html=overviewPanel();
 }else if(type==='settings'){
   title='Settings';
   html=mapSettings()+activityLink();
   html+=button('games',icon('ticket')+'<span class="detail">Your games</span>'+icon('chevron-right'),'row quiet');
   html+=button('transfer',icon('arrow-up-right')+'<span class="detail">Back up or move game</span>'+icon('chevron-right'),'row quiet');
   html+=button('reset',icon('rotate-ccw')+'<span class="detail">Reset game</span>'+icon('chevron-right'),'row quiet danger');
   html+=storeOK?'<p id="last-save">'+saveLabel()+'</p>':'<p class="file-problem">'+storeTrouble()+'. Progress ends when this page closes.</p>'+button('download','Download my game');
   html+='<p class="legal">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL), via BBBike and Overture Maps. Service zones and fares are fictional.</p>';
 }else if(type==='transfer'){
   title='Move game';html=transferPanel();
 }else if(type==='games'){
   title='Your games';html=gamesPanel();
 }else if(type==='dropgame'){
   title='Delete game?';html=dropPanel(id);
 }else if(type==='reset'){
   title='Reset game?';
   html='<p>This deletes the cars, upgrades and districts of '+state.gameName+'. It cannot be undone.</p><div class="foot">'+button('settings','Keep playing')+button('erase','Reset game','primary danger')+'</div>';
 }
 const scroll=sheet.scrollTop;
 sheet.dataset.menu=type;
 $('promotion')?.remove();
 sheet.innerHTML=panelHead(title)+'<div class="body">'+html+'</div>';
 if(type==='zone')drawDistrictPreview($('district-preview'),districts[id]);
 updatePanel();
 const opening=!sheet.open;
 if(opening){sheet.show();showGlobe(false)}
 lightKey();
 if(opening&&view.auto&&!lowPanel(type)&&besidePanel())recenter();
 if(lowPanel(type)&&!same)lookAt(type==='place'?spots().list[id].zone:id);else if(lowPanel(was)&&!lowPanel(type))leaveDistrict();
 if(menu==='dispatch')dispatchHud();
 refreshOperations();
 restorePanel(type,same,scroll);
 slidePanel(left);
}
const clampQuantity=(value,max,blank=1)=>value===''?blank:Math.max(1,Math.min(max,Math.floor(Number(value))||1));
const isQuantity=el=>el.type==='number'&&(el.id==='sale-qty'||el.dataset.batch==='qty');
// Refresh the order below a quantity box as it is typed. Redrawing on blur
// would replace the order button between the press and release of a click.
function typeQuantity(input){
 const order=input.id==='sale-qty'?sale:batch;
 const qty=clampQuantity(input.value,order===sale?saleLimit():batchQuote().free);
 if(qty===order.qty)return qty;
 order.qty=qty;
 const next=document.createElement('template');
 next.innerHTML=order===sale?salePanel():batchPanel();
 const label=input.closest('label'),fresh=next.content.querySelector('input[type=number]')?.closest('label');
 if(!fresh){show(menu);return qty} // the last idle car was just booked
 while(label.nextSibling)label.nextSibling.remove();
 while(fresh.nextSibling)label.parentNode.append(fresh.nextSibling);
 updatePanel();
 return qty;
}
function updatePanel(net){
 updateGarage();updateMarketing();updateManagers();
 updateShowroom();updateDistrict();updateSite();updateStation();updatePlaces();updateGoals();
 updatePowerPanel();
 if($('projection'))$('projection').textContent=money(net??rate())+'/min';
 if($('request-rate'))$('request-rate').textContent=fmt(totalDemand());
 sheet.querySelectorAll('[data-market]').forEach(el=>{
   const id=Number(el.dataset.market);
   const label=demand(id)+' requests a min'+(eventActive(id)?' · Concert night':'')+(state.contracts[id]?' · '+state.contracts[id]+' corporate':'');
   if(el.textContent!==label)el.innerHTML=meter(id)+label;
 });
 refreshControls(net);
 if($('cash'))$('cash').textContent=short(state.balance);
 if(menu==='construction'){
   const gap=depotQuote().cost-state.balance;
   $('depot-gap').textContent=gap>0?money(gap)+' more needed':'';
 }
 if($('rides')){
   $('rides').textContent=state.rides.toLocaleString();
   $('total').textContent=money(state.earned);
   let r=rewards[state.milestone];
   $('reward').innerHTML='<div class="goal">'+icon('trophy')+'<span class="detail"><b>'+(r?fmt(r[0])+' rides':'Every ride reward earned')+'</b><span class="track"><span style="width:'+(r?100*state.rides/r[0]:100)+'%"></span></span></span>'+(r?'<b>+'+money(r[1])+'</b>':'')+'</div>';
 }
 sheet.querySelectorAll('button[data-action]').forEach(btn=>{
   const a=btn.dataset.action;
   const price=a.startsWith('port-')||a.startsWith('plug-')||a==='purchase'?0:priceOf(a);
   if(a!=='growports'&&!a.startsWith('port-')&&!a.startsWith('plug-')&&a!=='purchase')btn.disabled=price>0&&price>state.balance;
 });
}
function openServiceDistrict(z,focus=false){
    const grant=expansionGrant();
    markChange('districts');state.balance-=zonePrice(level(28),z);state.zones.push(z);openWeek(state,z);
    if(hasSkill(state,'headStart')){giveCars(state,capacity()-fleet.length);deployCars(startCars,0)}
    initDemand();planCharging();
    if(grant){funds(grant);currentDay().grant=grant}
    if(focus)keepView(z);else drawMap();
    return grant;
}
function act(a){
 if(!ready)return;
 tick(Date.now());
 const id=+a.split('-')[1];
 if(lens)layerStamp='';
 if(globeAction(a,id))return;
 if(controlAction(a,id)){hud();save();return}
 if(a==='sale'){openSale();return}
 if(a==='sell'&&menu==='sale'){sellParked();hud();save();return}
 plans=new WeakMap(); // prices and research may change
 if(openDepotAction(a,id)||openMarketingAction(a,id)||openManagerAction(a,id)||openStaffAction(a,id)||openGameAction(a,id)||openResearchAction(a,id)){hud();save();return}
 if(a==='track'&&menu==='dispatch'&&$('inspect'))return act('locate-'+$('inspect').value);
 if(a.startsWith('switchcity-')&&(menu==='company'||menu==='branches'&&state.others?.[id]))return switchCity(id);
 if(a.startsWith('cities-')&&menu==='company'){foldState(a.slice(7));save();return}
 if(a.startsWith('visit-'))return visitCity(id);
 else if(a.startsWith('project-')&&menu==='company')acquireProject(id);
 else if(a.startsWith('scheme-')&&menu==='settings')pickScheme(a.slice(7));
 else if(a.startsWith('style-')&&['company','ranks'].includes(menu))pickStyle(id);
 else if(a==='several'){
   const source=Math.max(0,models.findIndex((_,i)=>fleet.some(c=>(c.model||0)===i)));
   batch={source,target:nextModel(source),qty:1};show('bulk');
 }else if(a==='bulk'){batch={source:-1,target:0,qty:1};show('bulk')}
 else if(a==='applybatch'&&menu==='bulk')applyBatch();
 else if(a==='report'){reportDay=null;show('report')}
 else if(a==='strategy'||a.startsWith('favor-'))openStrategy(id);
 else if(a==='startplan'&&menu==='strategy')startPriority();
 else if(a==='stopplan'&&menu==='strategy'){endPriority(true);openStrategy()}
 else if(a==='in'||a==='out')glideZoom(a==='in'?1.35:1/1.35);
 else if(a==='center')recenter();
 else if(a==='metro'){if(sheet.open)sheet.close();showMetro(!state.display.both).then(save);return}
 else if(a.startsWith('charging-'))choosePlan(id);
 else if(a==='reserve'){
   state.reserve=state.reserve===.15 ? .3 : state.reserve===.3 ? .45 : .15;
   show('power');
 }else if(a.startsWith('port-')){
   if(!state.zones.includes(id)||state.ports[id]>=hubLimit(id)||state.balance<portCost(id))return;
   markChange('ports');state.balance-=portCost(id);
   if(state.ports[id])state.ports[id]+=2;else{state.ports[id]=kindStart(curbPlugs);state.stations[id]=curbPlugs}
   planCharging();fillPorts();drawMap();const page=['district','station'].includes(menu)?menu:'power';show(page,page==='power'?0:id);
 }else if(a.startsWith('kind-')&&menu==='station'){
   setStation(zoneId,id);show('station',zoneId);
 }else if(a.startsWith('plug-')){
   const c=fleet[id];
   if(c.power)return;
   if(c.waiting){invalidateFleet();sendToStation(c);fillPorts();powerPosition(c)}
   else c.chargeNext=!c.chargeNext;
 }
 else if(a.startsWith('locate-')){
   sheet.close();
   selectedCar=fleet[id];ensureRoute(selectedCar);following=true;
   const car=fleet[id],[x,y]=position(car.route,car.progress);
   Object.assign(view,{x,y,k:Math.max(fit,.18),auto:false});
   drawMap();
 }
 else if(a==='close')sheet.close();
 else if(a==='pause'||a==='speed'){
    if(a==='pause')state.paused=!state.paused;
    else state.speed=state.speed===4?1:state.speed*2;
 }else if(a.startsWith('zone-'))show('zone',id);
 else if(a==='best'||a.startsWith('tab-')){tab=a==='best'?-1:id;picked=null;show('upgrades');sheet.scrollTop=0}
 else if(a.startsWith('pick-')&&upgrades[id]){pickUpgrade(id)}
 else if(a.startsWith('station-')){if(state.zones.includes(id))show('station',id)}
 else if(a==='requests')show('requests');
 else if(a.startsWith('takeask-'))takeAsk(id);
 else if(a==='dropask')dropAsk();
 else if(a.startsWith('goals-')){if(cityList[id])show('goals',id)}
 else if(a.startsWith('place-')){if(spots().list[id])show('place',id)}
 else if(a.startsWith('crowd-'))sendToPlace(id);
 else if(a.startsWith('district-')&&state.zones.includes(id))show('district',id);
 else if(a.startsWith('center-')&&level(22)&&state.zones.includes(id)){state.centerZone=id;markChange('dispatch center');drawMap();show('district',id)}
 else if(a.startsWith('depotsite-')&&state.zones.includes(id)){chooseSite(-1,id);show('construction')}
 else if(a==='fewer'||a==='more')setQuantity(buyQty+(a==='more'?1:-1));
 else if(a==='most')setQuantity(mostCars());
 else if(a==='upgrades'){tab=-1;picked=null;show('upgrades')}
 else if(a==='garage'||a==='buy'){if(menu!=='buy')buyQty=1;show('buy')}
 else if(a==='cars'){
    show('garage');
 }else if(a.startsWith('trade-')){
    const c=fleet[id];
    if(!c)return;
    garageCar=id;tradeTarget=nextModel(c.model||0);show('trade');
 }else if(a.startsWith('target-')){
    if(menu!=='trade'||!models[id]||id===(fleet[garageCar].model||0))return;
    tradeTarget=id;show('trade');
 }else if(a.startsWith('convert-')){
    const c=fleet[id],t=Number(a.split('-')[2]);
    if(menu!=='trade'||id!==garageCar||t!==tradeTarget||!models[t]||t===(c.model||0)||!modelOpen(t))return;
    const price=tradeCost(c,t);
    if(price>0&&price>state.balance)return;
    state.balance-=price;
    // Keep enough range for trips already accepted, even for a smaller pack.
    convertCar(c,t);markChange('models');
    show('garage');
    const row=$('garage-car-'+id)?.closest('button');
    row?.classList.add('converted');
    row?.scrollIntoView({block:'nearest'});
 }else if(a.startsWith('model-')&&models[id]){selectedModel=id;buyQty=1;show('buy')}
 else if(a==='colfax'&&intercityOpen()){
   following=false;sheet.close();
   const {out}=crossings[0],a=out.points[0],b=out.points.at(-1);
   Object.assign(view,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,k:Math.min(width/4200,available/2000),auto:false});drawMap();
 }
 else if(a==='airport'){
   following=false;sheet.close();Object.assign(view,{x:13500,y:-6600,k:Math.min(width/33000,available/17000),auto:false});drawMap();
 }
 else if(a==='purchase'){
    const order=batchQuote(buying());
    if(!order.ok||order.cost>state.balance)return;
    markChange('fleet size');state.balance-=order.cost;countBought(state,selectedModel,buyQty);deployCars(buyQty,selectedModel);
    toast(buyQty>1?fmt(buyQty)+' cars are online':'Car #'+fmt(state.cars)+' is online');
    buyQty=1;show('buy');
 }else if(a==='unlock'){
    if(!nextZones().includes(zoneId)||state.balance<zonePrice(level(28),zoneId))return;
    const district=zoneId;
    const keepTab=sheet.open&&menu==='zone'&&districtPurchaseFromTab;
    if(!keepTab)sheet.close();
    const grant=openServiceDistrict(district,!keepTab);
    if(keepTab)show('expand');
    toast(grant?'First expansion grant  +'+money(grant):state.zones.length===districts.length?cityName()+' complete!':districts[district].name+' is online');
 }else if(a.startsWith('partner-')){
    buyPartner(id);
 }else if(a.startsWith('perk-')){
    buyPerk(id);
 }else if(a.startsWith('level-')){
    if(state.balance<cost(id))return;
    markChange('research');state.balance-=cost(id);improveCities(()=>state.levels[id]++);
    if(id===47)promoteManagerRules();
    if(id===18||id===21)fillWorkshops(fleet);
    if(id===10)for(const b of [state,...Object.values(state.others||{})])delete b.charging;
    if(id===33)planStreets();
    if(id===34)toast('Colfax express is online');
    if(id===23&&city().airport)toast('DEN express open · 27 mi range needed');
    if(id===19){for(const [,b] of otherCities())for(const z of b.zones)if(b.ports[z]&&kindAt(z,b)===fastHub)b.ports[z]+=2;for(const z of state.zones)if(state.ports[z]&&kindAt(z)===fastHub)state.ports[z]+=2;fillPorts()}
    drawMap();
    if(id===47||id===48){
      if(id===48)regionAction('regional');else show('automation');
      hud();save();return;
    }
    if(level(id)>=upgrades[id][2]&&tab<0)picked=null;
    show('upgrades');
 }else if(a==='transfer'){
    chosenSave=null;fileProblem='';show('transfer');
 }else if(a==='download'){
    downloadGame();
 }else if(a==='loadsave'){
    loadChosenSave();return;
 }else if(a==='erase'){
    resetGame();return;
 }else show(a);
 hud();save();
}
let mapMissing=false;
async function boot(){
 document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
 try{localStorage.setItem(tabKey,tabId)}catch{}
 const {game,unread}=await findGame();
 if(unread&&!game&&(await restorePrevious()||await returnToLast()))return;
 state=game||upgradeSave(initial());
 nameGame(state);
 const oldSave=state.version<3||(!state.version&&state.trips.length>0);
 if(oldSave)state.version=2;
 initDepots(state,oldSave);
 for(const [,branch] of otherCities())initDepots(branch,oldSave);
 // With the lettering at hand, the map is drawn only once.
 const letters=document.fonts.load('600 12px '+lettering).catch(()=>{});
 const [world]=await Promise.all([loadWorld(city()).catch(e=>{mapMissing=true;throw e}),loadFarSides(city(),state),Promise.race([letters,pause(1500)])]);
 initDemand();enterWorld(world);bindMap();bindGlobe();resize();resetFleet();
 if(!document.fonts.check('600 12px '+lettering))document.fonts.ready.then(repaintMap);
 away(state.saved);
 if(oldSave&&totalCities()>1){
   for(const [,branch] of otherCities())branch.dividend=(branch.dividend||0)-2*branch.cars;
   refreshIncome();
 }
 prev=Date.now();ready=true;save();
 $('loading').remove();
 requestAnimationFrame(()=>setTimeout(()=>{opening=false;drawMap(false,true)}));
 metroButton();if(state.display.both)showMetro(true);
 if(unread)saveNow().then(()=>toast(damagedSave==null?'Saved game could not be read · Copy kept':'Saved game could not be read · Autosave off'));
 sheet.oninput=e=>{if(e.target.id==='district-query')findDistricts(e.target.value);else if(e.target.id==='buy-qty')setQuantity(Number(e.target.value),true);else if(isQuantity(e.target))typeQuantity(e.target)};
 // Put the map and keys back before anything that follows a close moves the map.
 const close=sheet.close.bind(sheet);
 sheet.close=()=>{if(!sheet.open)return;rememberPanel(menu,'');const beside=besidePanel();close();lightKey();leaveDistrict();nextNews();if(beside&&view.auto)recenter()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.open&&!document.querySelector('dialog:modal')){sheet.close();playSound('close')}});
 sheet.onchange=e=>{
   if(changeControl(e.target))return;
   if(e.target.id==='buy-qty'){setQuantity(Number(e.target.value));return}
   if(e.target.id==='game-name'){renameGame(e.target);return}
   if(e.target.id==='save-file'){chooseSave(e.target.files[0]);return}
   if(isQuantity(e.target)&&(e.target.id!=='sale-qty'||saleLimit())){
     e.target.value=typeQuantity(e.target);return;
   }
   if(e.target.id==='sale-model'||e.target.id==='sale-qty'){
     if(e.target.id==='sale-model'){sale.model=+e.target.value;sale.qty=1}
     if(!saleLimit())openSale();else show('sale');
     return;
   }
   if(e.target.id==='roster-page'){rosterPage=Number(e.target.value);resetScroll=true;show(menu);return}
   if(e.target.id==='inspect'){inspectedId=+e.target.value;refreshTicket();return}
   if(e.target.dataset.depot&&menu==='construction'){
     depotDraft[e.target.dataset.depot]=Number(e.target.value);show('construction');return;
   }
   if(e.target.dataset.batch){
     const key=e.target.dataset.batch;
     batch[key]=key==='qty'?Math.max(1,Math.min(batchQuote().free,Math.floor(Number(e.target.value))||1)):Number(e.target.value);
     if(key==='source'){batch.target=batch.source<0?0:nextModel(batch.source);batch.qty=1}
     show('bulk');return;
   }
   if(e.target.id==='report-day'){
     reportDay=e.target.value==='live'?null:Number(e.target.value);reportStamp='';refreshReport();return;
   }
   if(e.target.id==='auto-moves'){
     state.autoMoves=e.target.checked;markChange('automatic repositioning');save();return;
   }
   const field=e.target.dataset.plan;
   if(field==='cap'){
     // Keep the previous limit when the box is left blank.
     draft.cap=clampQuantity(e.target.value,fleet.length,draft.cap);e.target.value=draft.cap;previewPlan();return;
   }
   if(field){
     draft[field]=field==='repeat'?e.target.checked:Number(e.target.value);previewPlan();return;
   }
   const option=e.target.dataset.display;
   if(Object.hasOwn(mapDefaults,option)){
     changeSetting(option,e.target.type==='checkbox'?e.target.checked:e.target.value);return;
   }
   if(e.target.dataset.ad){
     if(e.target.dataset.ad==='zone')adDraft.zone=Number(e.target.value);else adDraft.repeat=e.target.checked;
     show('marketing');return;
   }
   const key=e.target.dataset.district,z=Number(e.target.value);
   if(key==='centerZone'&&state.zones.includes(z)){
     state[key]=z;drawMap();hud();save();show('upgrades');
   }
 };
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,wakeMap,true);
 sheet.addEventListener('close',wakeMap);
 document.onclick=e=>{
    const target=e.target.closest('[data-action]');
    if(!target)return;
    // The lit key puts its own panel away. From an inner page it leads back.
    const root=target.dataset.action==='garage'?['buy','garage','depots']:target.dataset.action==='expand'?['expand','demand','places']:[target.dataset.action];
    const away=target.closest('.keys')&&sheet.open&&root.includes(menu);
    const action=target.dataset.action;
    if(away)withSound(action,()=>sheet.close());else spendCheck(action,()=>withSound(action,()=>act(action)));
 };
 document.addEventListener('visibilitychange',async()=>{
   if(!ready)return;
   if(document.hidden){tick(Date.now());saveLast()}
   else{away(prev);prev=Date.now();save()}
 });
 window.addEventListener('pagehide',()=>{if(ready&&!document.hidden){tick(Date.now());saveLast()}});
 // Purchases and leaving the page save at once. After a crash, the time since
 // the last save is settled like any other absence.
 setInterval(()=>{if(!document.hidden)save()},15000);
 animate();settleLoad();
 setTimeout(warmOwned,1500);setTimeout(()=>{if(!navigator.connection?.saveData)loadGlobe().catch(()=>{})},5000);
 setTimeout(()=>keepGame().catch(()=>{}),4000);watchUpdates();
}
boot().catch(async e=>{
 console.error(e);
 if(e.outOfReach){
   $('loading').innerHTML='<div>Your saved game could not be opened.<button class="primary">Try again</button></div>';
   $('loading').querySelector('button').onclick=()=>location.reload();return;
 }
 // A failed download says nothing about the loaded save, so keep it.
 if(!mapMissing&&(await restorePrevious()||await returnToLast()))return;
 $('loading').textContent='Map unavailable. Reload to retry.';
});
