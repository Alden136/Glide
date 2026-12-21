const saveKey='glide-denver-v1';
const initial=()=>({roadVersion:1,balance:1250,cars:1,startingCars:1,zones:[0],levels:[0,0,0],rides:0,earned:0,speed:1,paused:false,saved:Date.now(),trips:[],milestone:0});
let state=initial(),fleet=[],menu='',zoneId=0,prev=0,storeOK=true,ready=false;
const rewards=[[25,350],[100,1000],[250,2500],[500,5000],[1000,10000],[2500,25000],[5000,50000],[10000,75000],[25000,125000],[50000,250000],[100000,500000],[250000,1000000],[500000,2000000],[1000000,5000000]];
const roadsByCity=[[[1,2,3,4,5],[0,2,5,9,12,13,14],[0,1,3,6,16],[0,2,4,6,8,11],[0,3,5,7,10,11],[0,1,4,9,10],[2,3,8,15,17,18,19],[4,10,11,23,25,36],[3,6,11,19,20,26],[1,5,10,12],[4,5,7,9,21,22,23],[3,4,7,8,26,28],[1,9,13],[1,12,14,30],[1,13,31],[6,18,19],[2,17],[6,16,18],[6,15,17,32],[6,8,15,20],[8,19,26],[10,22,23,24],[10,21,24],[7,10,21,24,25],[21,22,23,25,33],[7,23,24,29,36],[8,11,20,27],[26],[11,36,37],[25,33,35,36],[13,31],[14,30],[18],[24,29,34],[33,35],[29,34,36],[7,25,28,29,35],[28]],[[1,2,3],[0,3,4,5],[0,3],[0,1,2,4],[1,3,5],[1,4]]];
let adjacent=roadsByCity[0];
const nextZones=()=>districts.map((_,i)=>i).filter(i=>!state.zones.includes(i)&&adjacent[i].some(j=>state.zones.includes(j)));
const money=n=>(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US');
const short=n=>n<0?'−'+short(-n):n>=1e9?'$'+(n/1e9).toFixed(2)+'B':n<1e6?money(n):'$'+(n/1e6).toFixed(2)+'M';
const carPrice=(t=0,extra=0)=>vehiclePrice(t,Math.max(0,extra+fleet.filter(c=>(c.model||0)===t).length-(t?0:state.startingCars??1)));
const expansionGrant=()=>denver()&&state.zones.length===1?250:0;
function zonePrice(partnerships=level(28),id){
 const n=state.zones.length+1;
 if(id==null)return Math.min(...nextZones().map(z=>zonePrice(partnerships,z)));
 let base=denver()?1000:6000;
 for(let i=3;i<=n;i++)base*=i<=5?1.45:i<=10?1.30:i<=20?1.18:i<=40?1.10:i<=60?1.06:1.03;
 const d=districts[id];
 const distance=Math.min(...state.zones.map(i=>Math.hypot(d.x-districts[i].x,d.y-districts[i].y)));
 const premium=n===2&&denver()?1:.60+baseDemand[id]/60+d.area*.09+distance/25000+d.stops.length/900;
 return Math.round(base*premium*(1-.1*partnerships)/25)*25;
}
const duration=()=>20*.9**level(0);
// Simulated local demand in requests per game minute. Different districts
// peak at different times. Requests expire once a 30-second backlog builds up.
// One hour takes 15 simulation seconds. Demand, traffic and light share the
// same clock, including offline catch-up. Traffic is simulated per district.
const commuterTime=Array(adjacent.length).fill(0);
const hour=()=> (9+Math.floor(state.clock/15))%24;
const night=()=>hour()<6||hour()>=20;
const twilight=()=>[6,18,19].includes(hour());
const rush=()=>[7,8,16,17,18].includes(hour());
const timeText=()=> (hour()%12||12)+':'+String(Math.floor(state.clock%15*4)).padStart(2,'0')+(hour()<12?' AM':' PM');
function trafficLevel(id){
 const central=[0,2,3,8].includes(id);
 if(rush())return central?2:1;
 if(night())return hour()>=20&&[0,2,7].includes(id)?1:0;
 return central||hour()===12?1:0;
}
const trafficNames=['Light','Moderate','Heavy'];
const delays=[.88,1,1.45];
// Local peak windows are simulated. Hours use the game clock, end exclusive.
const districtPeaks={
 16:[18,23,1.65,'Evening outings · 6–11 PM'],
 17:[6,10,1.55,'Early shifts · 6–10 AM'],
 18:[7,10,1.6,'Morning commute · 7–10 AM'],
 19:[10,15,1.45,'Daytime errands · 10 AM–3 PM'],
 20:[14,17,1.55,'School pickup · 2–5 PM'],
 21:[16,20,1.6,'Evening commute · 4–8 PM'],
 22:[8,12,1.45,'Morning errands · 8 AM–noon'],
 23:[5,9,1.7,'Shift change · 5–9 AM'],
 24:[17,22,1.65,'Dinner rush · 5–10 PM'],
 25:[11,14,1.55,'Lunch rush · 11 AM–2 PM'],
 30:[8,11,1.7,'Campus arrivals · 8–11 AM'],
 31:[6,9,1.6,'Morning commute · 6–9 AM'],
 32:[14,17,1.65,'Shift change · 2–5 PM'],
 33:[17,21,1.55,'Evening outings · 5–9 PM'],
 34:[16,20,1.6,'Homeward commute · 4–8 PM'],
 35:[7,10,1.55,'Morning commute · 7–10 AM'],
 36:[17,22,1.65,'Evening outings · 5–10 PM'],
 37:[8,12,1.8,'Campus arrivals · 8 AM–noon']
};
function localDemand(id,h=hour()){
 if(!denver()&&id===2&&[6,7,14,15,22,23].includes(h))return 2.4;
 // West Highland dining, Berkeley retail, Sunnyside commutes and Park Hill schools.
 const peak=districtPeaks[id],commute=[7,8,16,17,18].includes(h);
 if(peak&&h>=peak[0]&&h<peak[1])return peak[2];
 if(id===12&&h>=17&&h<22)return 1.6;
 if(id===13&&h>=11&&h<16)return 1.45;
 if(id===14&&commute)return 1.65;
 if(id===15&&[7,8,14,15].includes(h))return 1.55;
 if(commute)return [0,1,2,3,8].includes(id)?1.48:1.22;
 if(h<6||h>=20)return h>=20&&[0,2,7].includes(id)?1.38:.55;
 return 1;
}
const rangeMiles=c=>model(c)[3]*(1+.15*level(1));
const chargeSeconds=()=>level(12)?1:32*(1-.2*level(9));
const percent=c=>Math.round(100*c.battery)+'%';
const portCost=i=>state.ports[i]?450*state.ports[i]:1200;
const atHub=(id,mode)=>fleet.filter(c=>c.station===id&&c.power===mode).length;
let chargers=[],reverseLinks=[],nearest=[];
function prepareStations(){
 reverseLinks=stops.map(()=>[]);
 for(const s of stops){
   for(const [id,m] of s.links)reverseLinks[id].push([s.id,m]);
 }
 chargers=districts.map((d,i)=>{
   if(!i)return 33;
   const distance=id=>Math.hypot(stops[id].point[0]-d.x-430,stops[id].point[1]-d.y-380);
   return [...d.stationIds].sort((a,b)=>distance(a)-distance(b))[0];
 });
}
// Reverse multi-source shortest paths. Only unlocked roads can be used.
function planCharging(){
 planStreets();
 nearest=stops.map(()=>({meters:Infinity}));
 const pending=new Set();
 for(const id of state.zones){
   if(!state.ports[id])continue;
   const stop=chargers[id];
   nearest[stop]={meters:0,station:id};
   pending.add(stop);
 }
 while(pending.size){
   let best;
   for(const id of pending)if(best==null||nearest[id].meters<nearest[best].meters)best=id;
   pending.delete(best);
   const route=nearest[best];
   for(const [from,m] of reverseLinks[best]){
     if(!state.zones.includes(stops[from].zone)||nearest[from].meters<=route.meters+m)continue;
     nearest[from]={meters:route.meters+m,station:route.station,next:best};
     pending.add(from);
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
 const free={...state.ports},waiting=[];
 for(const c of cars){
   if(c.power==='charging')free[c.station]--;
   else if(c.power==='queue')waiting.push(c);
 }
 // One pass across the fleet even with a station in every district.
 waiting.sort((a,b)=>a.joined-b.joined);
 for(const c of waiting)if(free[c.station]>0){
   free[c.station]--;c.power='charging';c.phase=7;
 }
}
function sendToStation(c){
 let node=c.drop;
 c.station=nearest[node].station;
 c.pathIds=[node];
 c.toStation=nearest[node].meters/1609.344;
 while(nearest[node].next!=null){
   node=nearest[node].next;
   c.pathIds.push(node);
 }
 c.waiting=false;c.fare=0;c.rider='';c.p=0;
 delete c.waitingSince;delete c.chargeNext;
 c.power='heading';c.phase=5;c.needsRoute=true;
 if(!c.toStation)joinQueue(c);
}
function powerPosition(c){
 if(c.power==='heading'||c.power==='moving'){
   if(c.needsRoute)c.route=c.power==='moving'&&c.roadIds?rideShape({pickup:c.from,roadIds:c.roadIds}):stationRoute(c);
   c.progress=c.p;c.phase=c.power==='moving'?8:5;
 }else{
   c.phase=c.power==='workshop'?10:c.power==='service'?9:c.power==='queue'?6:7;
   c.route={points:[stops[c.drop].point]};c.progress=0;
 }
 c.needsRoute=false;
}
const batteryRange=c=>Math.max(model(c)[3],c.packBase||0)*(1+.15*level(1));
function needsCharge(c){
 // Keep a working buffer. Each new itinerary also gets a full range check.
 return c.chargeNext||smartTopUp(c)||c.battery<=state.reserve||c.battery*batteryRange(c)<nearest[c.drop].meters/1609.344+3.1;
}
function tripPeriod(c){
 if(!c.power&&c.parts)return journeyPeriod(c);
 if(c.power==='moving'&&c.parts)return movePeriod(c);
 const id=c.power?stops[c.drop].zone:stops[c.pickup].zone;
 const scale=c.power?Math.max(.1,c.toStation/1.5):c.airport?(level(33)?5:6):1-.0125*(c.boardLevel||0)+(c.pool ? .07:0);
 return speedFactor(id)*duration()*scale/model(c)[5];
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
let baseDemand=[21,14,17,19,10,9,12,11,20,8,10,13,13,16,15,18,14,12,18,17,16,13,11,15,19,14,15,13,19,14,17,14,18,16,14,15,18,21];
const cycles=[1.2,.85,.6,1,1.4,.75,1.05,.9];
const demand=(id,clock=state.clock,h=(9+Math.floor(clock/15))%24)=>Math.round(baseDemand[id]*localDemand(id,h)*(1+.15*level(24)*(id===state.promoZone)+.08*level(26)+.2*level(29))*(eventActive(id,h)?3:1)*cycles[(Math.floor(clock/45)+id*3)%cycles.length]);
const tier=id=>demand(id)>=20?2:demand(id)>=12?1:0;
const demandLabel=id=>['Quiet','Steady','Busy'][tier(id)];
const totalDemand=()=>state.zones.reduce((sum,i)=>sum+demand(i),0);
const network=(n=state.zones.length)=>1+.20*Math.min(n-1,3)+.04*Math.min(10,Math.max(0,n-4));
const price=(miles,busy)=>Math.round((5+10*miles+4*state.legacyFare)*network()*(1+.2*state.levels[2])*(busy?1.2+.1*level(13):1));
function passengerFare(c,miles,busy,crossing){
 return Math.round(price(miles,busy)*model(c)[4]*(crossing?1.10:1)+3*level(14));
}
function quote(car){
 const origin=stops[car.pickup];
 // Legacy bookings use a single saved stop link. New ones use all street segments.
 if(!car.roadIds)car.miles=origin.links.find(l=>l[0]===car.drop)[1]/mile;
 car.busy=car.pickup!==exchange&&tier(origin.zone)===2;
 car.fare=passengerFare(car,car.miles,car.busy,!!car.intercity||origin.zone!==stops[car.drop].zone);
}
function rate(n=state.cars){
 const active=fleet.filter(c=>!c.waiting&&!c.power);
 const extra=n-state.cars;
 let gross=0,supply=0;
 for(const c of active){
   const trips=60/tripPeriod(c);
   gross+=trips*c.fare;supply+=trips*(1+(c.pool?.extra||0));
 }
 if(extra){
   const miles=typicalMiles(),trips=extra*60/typicalPeriod(miles);
   gross+=trips*price(miles,false);supply+=trips;
 }
 return Math.round(backgroundRate()-runningRate(n)+gross*(1-overhead()/100)*Math.min(1,totalDemand()/(supply||1))+dailyPay()/6);
}
const mapDefaults={limit:'Auto',traffic:'Medium',routes:'All visible',markers:true,performance:false};
function mapSettings(){
 const select=(key,label,values)=>'<label class="map-option">'+label+'<select data-display="'+key+'">'+
   values.map(v=>'<option'+(state.display[key]===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const toggle=(key,label)=>'<label class="map-option">'+label+'<input type="checkbox" role="switch" data-display="'+key+'" '+(state.display[key]?'checked':'')+'></label>';
 return '<section class="map-prefs"><h3>'+icon('layers-3')+'Map &amp; performance</h3>'+
   select('limit','Visible fleet cars',['Auto','5','10','20','40','All'])+
   '<small>Auto shows up to 10 cars citywide, 20 at neighborhood zoom and 40 at street level. Hidden cars still earn fares.</small>'+
   select('traffic','Background traffic',['Off','Low','Medium','High'])+
   select('routes','Route lines',['Off','Selected car','All visible'])+
   '<small>Tap a ride in Live dispatch to select its car.</small>'+
   toggle('markers','Passenger markers')+toggle('performance','Performance mode')+
   '<small>Lowers map resolution and caps animation at 20 fps. Game speed stays the same.</small></section>';
}
function initDemand(){
 initDepots(state);
 state.display??={...mapDefaults};
 state.clock??=0;state.reserve??=.3;state.ports??={0:2};
 state.queue??={};state.contracts??={};currentDay();
 state.promoZone??=0;state.centerZone??=0;
 state.legacyFare??=level(1);
 while(state.levels.length<upgrades.length)state.levels.push(0);
 for(const id of state.zones)state.queue[id]=Math.floor(state.queue[id]??Math.ceil(demand(id)/3));
}
const sheet=$('panel');
// An unreadable save is copied aside before anything can replace it.
const damagedKey=saveKey+'-damaged-';
// Loading a file keeps the replaced game here until the new one has started.
const previousKey=saveKey+'-previous',restoredKey=saveKey+'-restored';
let damagedSave=null;
function snapshot(){
 // Record settled time. A timer can run before the first frame after sleep.
 state.saved=prev;
 state.trips=fleet.map(saveVehicle);
 state.version=3;return state;
}
function save(){
 if(!ready)return;
 try{
   if(damagedSave!=null){
     localStorage.setItem(damagedKey+Date.now(),damagedSave);damagedSave=null;
   }
   localStorage.setItem(saveKey,JSON.stringify(snapshot()));storeOK=true;return true;
 }catch{storeOK=false}
}
function funds(value){state.balance+=value;state.earned+=value}
function toast(text){
 const box=document.createElement('span');box.className='toast';box.textContent=text;
 $('notice').replaceChildren(box);box.onanimationend=()=>box.remove();
}
function receipt(car){
 if(!lastVisible.has(car))return;
 if($('receipts').childElementCount>=(width<700?2:4))return;
 const el=document.createElement('span');
 el.className='receipt';el.textContent='+'+short(car.fare-Math.round(car.fare*overhead()/100));
 const [x,y]=screen(...stops[car.drop].point);
 if(x<32||x>width-32||Math.abs(y-midY)>available/2)return;
 el.style.left=x+'px';el.style.top=y+'px';
 $('receipts').append(el);el.onanimationend=()=>el.remove();
}
// Zones share edges but never overlap. Round only after summing.
const coverage=()=>state.zones.reduce((total,id)=>total+districts[id].area,0);
const areaText=area=>area.toFixed(2)+' mi²';
function refreshIncome(){
 const estimate=rate();
 $('income').textContent='≈'+short(estimate)+'/min';
 if(sheet.open&&menu==='stats')$('projection').textContent=money(estimate)+'/min';
}
function hud(){
 trafficDirty=true;
 refreshClock(true);
 $('balance').textContent=short(state.balance);
 refreshIncome();
 $('cars').textContent=state.cars;
 $('balance').classList.toggle('long',short(state.balance).length>7);
 const target=rewards[state.milestone];
 $('goal').textContent=target?state.rides.toLocaleString()+' / '+target[0].toLocaleString()+' rides':state.rides.toLocaleString()+' rides';
 $('completed').style.width=(target?100*state.rides/target[0]:100)+'%';
 $('bonus').textContent=target?'+'+money(target[1]):'★';
 $('coverage').textContent=areaText(coverage());
 $('zones').textContent=state.zones.length+'/'+districts.length;

 $('zone-price').textContent=state.zones.length===districts.length?'Complete':short(zonePrice());
 const n=upgrades.filter((_,i)=>cost(i)<=state.balance).length;
 $('available').textContent=upgrades.every((u,i)=>level(i)===u[2])?'Max level':n?n+' available':'View tech';
 $('speed').lastElementChild.textContent=state.speed+'×';
 $('speed').classList.toggle('active',state.speed!==1);
 $('pause').classList.toggle('active',state.paused);
 $('pause').innerHTML=icon(state.paused?'play':'pause');
 $('pause').setAttribute('aria-label',state.paused?'Resume':'Pause');
 $('paused').hidden=!state.paused;
 if(sheet.open)updatePanel();
}
// Stop IDs are stable across saves. Each link is a directed street path.
const stops=[];
const riders='Mia Theo Avery Leo June Mateo Emma Sam Noah Isla Kai Zoe Amara Eli Priya Jordan Jade Oscar Max Liv Ben Maya Rosa Imani Ari Lucas Finn Nia'.split(' ');
function loadStops(){
 for(const [zone,d] of districts.entries()){
   d.stationIds=d.stops.map(([point,street,links])=>{
     const id=stops.length;
     stops.push({id,zone,point,street,links});
     return id;
   });
 }
}
// Reuse immutable street geometry across bookings and shared ride calculations.
const routeCache=new Map();
function routeBetween(from,to){
 const key=from*stops.length+to;
 if(routeCache.has(key))return routeCache.get(key);
 const start=stops[from],link=start.links.find(l=>l[0]===to);
 const points=[start.point,...link[2],stops[to].point];
 const route=makeRoute(points);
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
 car.approach=car.from===car.pickup?makeRoute([stops[car.from].point]):routeBetween(car.from,car.pickup);
 car.ride=car.airport?makeRoute(airportRoads[+(car.pickup===terminal)][1]):car.roadIds?rideShape(car):routeBetween(car.pickup,car.drop);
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
 delete car.dispatchAt;
 const finishedRide=car.justDropped;delete car.justDropped;
 clearJourney(car);
 const originRange=car.battery*batteryRange(car);
 if(airportOpen()&&originRange>=27&&(from===33||stops[from].links.some(l=>l[0]===33&&originRange>=27+l[1]/1609.344))&&
    state.queue[0]>=1&&!hasExpress('airport')){
   state.queue[0]--;served();express(car,from,false);schedule(car);return;
 }
 const targetZone=priorityZone();
 const favor=state.plan?.run?targetZone:-1;
 if(targetZone>=0&&car.waiting&&stageCar(car,from,targetZone))return;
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
       +(state.contracts[zone]?5000:0)+40*demand(zone)+45*state.queue[zone];
     if(score>best){best=score;chosen=to;preferred=eligible}
   }
   return chosen;
 }
 car.from=from;
 const local=stops[from].zone;
 car.returning=!!(finishedRide&&level(30)&&state.zones.length>1&&favor<0&&
   state.queue[local]>=1&&Math.random()<level(30)*.2);
 const pickup=car.returning?from:choose(from,710,car.pickup);
 if(pickup==null){
   if(stageCar(car,from,targetZone))return;
   if(!rebalance(car,from))park(car,from);
   return;
 }
 car.justMoved=false;
 const zone=stops[pickup].zone;
 car.corporate=!!state.contracts[zone];
 car.pickup=pickup;
 car.emptyMiles=pickupMiles(car);
 if(!planJourney(car)){
   // A full pack cannot improve until a new destination becomes available.
   if(car.battery===1&&nearest[from].meters===0){park(car,from);return}
   car.drop=from;sendToStation(car);return;
 }
 const source=car.corporate?state.contracts:state.queue;
 source[zone]--;served();
 car.waiting=false;
 delete car.waitingSince;
 car.rider=pick(riders);
 quote(car);
 if(preferred)assignPriority(car);
 pool(car);schedule(car);

}
function newCar(index,type=0){
 const pressure=id=>demand(id)/(1+fleet.filter(c=>stops[c.waiting||c.power?c.drop:c.pickup].zone===id).length);
 const zone=[...state.zones].sort((a,b)=>pressure(b)-pressure(a))[0];
 const c={p:0,battery:1,model:type};
 if(!index&&denver()){
   Object.assign(c,{from:8,pickup:14,drop:16,rider:'Mia'});
   state.queue[0]--;served();quote(c);
 }
 else{
   const busy=new Set(fleet.flatMap(v=>[v.from,v.pickup,v.drop]));
   const ids=districts[zone].stationIds;
   const launch=airportOpen()&&rangeMiles(c)>=27&&!fleet.some(v=>v.airport);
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
 let c;
 if(Array.isArray(saved)){
   // Migrate legacy trip saves at a stop close to their scheduled drop-off.
   const [zone,i,p]=saved,d=districts[zone],end=d.legacy[i];
   const distance=id=>Math.hypot(stops[id].point[0]-end[0],stops[id].point[1]-end[1]);
   c={p,battery:1};
   requestRide(c,[...d.stationIds].sort((a,b)=>distance(a)-distance(b))[0]);
 }else c={...saved};
 // The virtual airport stop follows all city stops and shifts when the map grows.
 if(c.intercity===1)c.drop=exchange;
 if(c.intercity===2)c.from=c.pickup=exchange;
 if(c.airport){
   if(c.drop===33)c.from=c.pickup=terminal;
   else c.drop=terminal;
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
 const street=stops[c.phase<2?c.pickup:c.drop].street;
 return phases[c.phase]+' · '+c.rider+' · '+street;
}
function dispatchHud(){
 const occupied=fleet.filter(c=>!c.waiting&&!c.power&&c.phase>=2).length;
 const electric=fleet.filter(c=>c.power).length;
 const idle=fleet.filter(c=>c.waiting).length;
 const single=fleet.length===1;
 const c=fleet[0],paying=single&&!c.waiting&&!c.power;
 const title=single&&paying&&c.airport?(c.pickup===terminal?'DEN → Downtown':'Downtown → DEN'):single&&paying&&c.pool?'Shared · '+(1+c.pool.extra)+' riders':single?(paying?['Picking up '+c.rider,'Boarding '+c.rider,c.rider+' on board','Dropping off '+c.rider][c.phase]:phases[c.phase]):'Live dispatch';
 const sub=single?(paying?(c.phase<2?stops[c.pickup].street:'→ '+(c.place||byName(stopZone(c.drop)))+' · '+c.miles.toFixed(1)+' mi'):c.power?(c.drop===terminal?'DEN':districts[c.station].name)+' · '+percent(c):'Waiting for a rider'):(fleet.length-occupied-idle-electric)+' pickups · '+occupied+' on board'+(electric?' · '+electric+' support':'');
 const btn=$('dispatch');
 if(btn.dataset.label!==title+sub){
   btn.dataset.label=title+sub;
   btn.classList.toggle('onboard',single&&occupied>0);
   $('passenger').innerHTML=icon(single?(electric?'zap':occupied?'flag':'user-round'):'users-round');
   $('status').textContent=title;
   $('address').textContent=sub;
 }
 $('ticket-label').textContent=paying?'Fare':single?'Charge':'Cars';
 $('quote').textContent=paying?money(c.fare):single?percent(c):fleet.length;
 $('progress').style.transform='scaleX('+(single?(c.power==='charging'?c.battery:c.p):occupied/fleet.length)+')';
 if(sheet.open&&menu==='dispatch'){
   refreshTicket();
   pageCars((c,i)=>{
     const line=$('ride-'+i);
     if(!line)return;
     line.parentElement.classList.toggle('on-priority',!!state.plan&&c.dispatchAt===state.plan.start);
     if(c.power){
       line.firstChild.textContent=model(c)[0]+' #'+(i+1)+' · '+phases[c.phase];
       line.children[1].textContent=percent(c)+' · '+(c.drop===terminal?'DEN':districts[c.station].name);
       line.lastChild.textContent=c.drop===terminal?'Terminal charger':c.power==='moving'||c.power==='service'||c.power==='workshop'?stops[c.drop].street:stops[chargers[c.station]].street;
       return;
     }
     const area=byName(stopZone(c.waiting?c.drop:c.pickup));
     line.firstChild.textContent=model(c)[0]+' #'+(i+1)+' · '+(c.waiting?area:c.rider+(c.pool?' + '+c.pool.extra:''))+' · '+phases[c.phase]+' · '+percent(c);
     line.lastChild.textContent=c.waiting?'Waiting for a nearby request':area+' → '+byName(stopZone(c.drop))+(c.place?' · Near '+c.place:'');
     line.children[1].textContent=c.waiting?'':labelTrip(c)+' · '+c.miles.toFixed(2)+' mi · '+money(c.fare)+(c.busy?' · Busy':'');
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
function advance(seconds,live,intermediate=false){
 if(seconds<=0)return;
 const idx=indexFleet(),cars=idx?.active||fleet;
 const coarse=idx&&!live&&seconds>1;
 workingCars=idx?.active||null;allocation=null;
 const started=state.clock;
 let count=0,profit=0,bonus=0,changed=false,market=false;
 // During catch-up only a new trip or an hourly change invalidates travel time.
 let recalc=true;
 const occupied=new Set();
 const requestsByZone=[];
 const chargeTime=chargeSeconds(),wireless=level(11);
 const operatingPercent=overhead(),startSecond=Math.floor(state.clock);
 const previous=idx?null:fleet.map(c=>c.phase);
 const oldPlan=state.plan,oldRun=oldPlan?.run;
 // Stop at each simulated hour, vehicle arrival and charging completion.
 // All cars share the same timeline during both play and catch-up.
 while(seconds>1e-8){
   syncPriority();
   const d=currentDay(),index=Math.floor(state.clock/15);
   const h=d.hours[index]??=emptyWindow(),run=state.plan?.run;
   const nextHour=(index+1)*15;
   const boundary=Math.min(nextHour,state.plan?.end??Infinity);
   let step=Math.min(seconds,boundary-state.clock);
   let idle=idx&&cars.size<fleet.length;
   // For large offline fleets, group events on one-second boundaries.
   // Every active car retains its real path, fare, battery and passengers.
   if(coarse)step=Math.min(step,Math.floor(state.clock)+1-state.clock);
   for(const c of cars){
     if(c.waiting){idle=true;continue}
     if(c.power==='queue'||c.power==='workshop')continue;
     if(c.power==='service'){if(!coarse)step=Math.min(step,c.remaining)}
     else if(c.power==='charging'||c.power==='terminal'){if(!coarse)step=Math.min(step,(1-c.battery)*chargeTime)}
     else{
       if(recalc||!c.period)c.period=tripPeriod(c);
       if(!coarse)step=Math.min(step,(1-c.p)*c.period);
     }
   }
   if(idle)step=Math.min(step,Math.floor(state.clock)+1-state.clock);
   for(const id of state.zones){
     if(recalc)requestsByZone[id]=demand(id);
     const requests=requestsByZone[id];
     arrivals(d,id,requests,step);
   }
   if(live){
     for(let i=0;i<commuterTime.length;i++)commuterTime[i]+=step/delays[trafficLevel(i)];
   }
   recordBackground(d,step);profit-=upkeep(d,step);
   d.seconds+=step;h.seconds+=step;
   if(run)run.seconds+=step;
   state.clock+=step;
   seconds-=step;
   recalc=state.clock>=boundary;
   if(state.clock>=nextHour){
     market=true;
     if(hour()===0)d.subs+=dailyPay();
     dailyEvents();
   }
   const available=[];
   let portsChanged=false,workChanged=false;
   if(idx)d.wait+=step*(fleet.length-cars.size);
   for(const c of cars){
     if(c.waiting){
       d.wait+=step;
       if(wireless)c.battery=Math.min(1,c.battery+step*.01);
       if(Number.isInteger(state.clock))available.push(c);
       continue;
     }
     if(c.power==='queue'){d.queue+=step;increase(d.queues,c.station,step);continue}
     if(c.power==='workshop'){d.service+=step;continue}
     if(c.power==='service'){
       d.service+=step;
       c.remaining-=step;
       if(c.remaining<=1e-8){
         workChanged=true;
         if(c.drop===exchange)returnShuttle(c);
         else if(c.drop===terminal)c.power='terminal';
         else{c.power=null;available.push(c)}
       }
       continue;
     }
     if(c.power==='charging'||c.power==='terminal'){
       d.charge+=step;
       c.battery=Math.min(1,c.battery+step/chargeTime);
       if(c.battery>=1-1e-9){
         delete c.packBase;
         if(c.power==='terminal'){
           delete c.chargeNext;
           c.battery=1;c.power=null;c.station=null;express(c,terminal,true);schedule(c);c.period=0;continue;
         }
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
     delete c.dispatchAt;
     if(c.power==='heading'){joinQueue(c);portsChanged=true;continue}
     if(c.power==='moving'){c.power=null;c.station=null;available.push(c);continue}
     if(live&&seconds<1)receipt(c);
     recordJourney(c,d);
     const passengers=1+(c.pool?.extra||0);
     const expense=chargeExpense(d,c.fare,operatingPercent);
     profit+=c.fare-expense;count+=passengers;
     d.rides+=passengers;d.fares+=c.fare;h.fares+=c.fare;
     if(run)run.fares+=c.fare;
     while(rewards[state.milestone]?.[0]<=state.rides+count){
       const reward=rewards[state.milestone++][1];
       d.bonus+=reward;bonus+=reward;
     }
     c.tripsDone=(c.tripsDone||0)+1;
     // An outbound express trip counts toward the same maintenance cycle.
     // Keep the airport reservation through service and terminal charging.
     if(c.drop===terminal)delete c.chargeNext;
     else if(c.drop!==exchange){
       c.airport=false;c.intercity=0;c.justDropped=true;
       if(level(25)&&Math.random()<.1*level(25))state.queue[stops[c.drop].zone]++;
     }
     if(c.tripsDone%10===0){
       c.power='workshop';c.joined=state.clock;c.station=stops[c.drop].zone;c.p=0;workChanged=true;continue;
     }
     if(c.drop===exchange){returnShuttle(c);continue}
     if(c.drop===terminal){c.power='terminal';c.station=0;c.p=0;continue}
     available.push(c);
   }
   if(recalc)syncPriority();
   if(idx&&idle&&Number.isInteger(state.clock))dispatchStandby(idx,available);
   if(available.length){
     allocation=null;
     occupied.clear();
     for(const c of cars)if(!c.power&&!c.waiting&&c.p<1-1e-9)occupied.add(c.pickup);
     if(idle)available.sort((a,b)=>(a.waitingSince??state.clock)-(b.waitingSince??state.clock));
     for(const c of available){
       if(idx&&c.waiting&&wireless){
         c.battery=Math.min(1,c.battery+.01*(state.clock-Math.max(started,c.waitingSince)));
         c.waitingSince=state.clock;
       }
       c.p=0;c.period=0;
       if(needsCharge(c)){delete c.justDropped;sendToStation(c);portsChanged=true;continue}
       requestRide(c,c.drop,occupied);
       if(c.power){portsChanged=true;continue}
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
 }
 workingCars=null;allocation=null;
 if(idx&&wireless)for(const c of fleet)if(c.waiting&&c.battery<1){
   c.battery=Math.min(1,c.battery+.01*(state.clock-Math.max(started,c.waitingSince)));
 }
 // During long catch-up, settle each batch exactly but defer route
 // geometry, layout and map drawing until the final batch.
 if(intermediate){
   state.rides+=count;funds(profit+bonus);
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
 if(market)drawMap();
 if(live&&oldRun&&state.lastPlan?.start===oldPlan?.start&&!state.plan)toast('Priority complete · View strategy recap');
 // Model unlocks and rewards always refresh an open purchase screen.
 const unlocked=count&&models.some(m=>state.rides<m[2]&&state.rides+count>=m[2]);
 if(idx&&live&&!market&&!unlocked&&!bonus&&Math.floor(started*4)===Math.floor(state.clock*4)){
   state.rides+=count;funds(profit);return;
 }
 if(!idx&&!profit&&!count&&!market&&(!state.remote||Math.floor(state.clock)===startSecond)&&(!changed||live)){
   if(live){
     // An idle or charging car can resume paid work between drop-offs.
     if(changed&&fleet.some((c,i)=>previous[i]>=4&&c.phase<4))refreshIncome();
     refreshClock();
   }
   return;
 }
 state.rides+=count;funds(profit);
 if(unlocked&&sheet.open&&['garage','trade','buy','bulk'].includes(menu)){
   if(menu==='garage')garageScroll=sheet.scrollTop;
   show(menu);
 }

 if(bonus){
   funds(bonus);
   if(live)toast('Ride milestone!  +'+money(bonus));
 }
 hud();
}
// Computers can sleep with the game on screen, without hiding the page.
const longestGap=30000;
function tick(now){
 if(ready&&!state.paused&&now-prev>=longestGap){
   const since=prev;prev=now;
   away(since).then(()=>{if(ready){prev=Date.now();save()}});
   return;
 }
 if(!state.paused)advance(Math.max(0,now-prev)/1000*state.speed,true);
 prev=now;
}
let lastFrame=0;
function animate(t=0){
 if(ready&&!document.hidden && t-lastFrame>=1000/(state.display.performance?20:36)-.5){
   lastFrame=t;
   tick(Date.now());
   if(!state.paused||trafficDirty)renderTraffic();
 }
 requestAnimationFrame(animate);
}
async function away(since){
 const seconds=Math.max(0,Math.min(28800,(Date.now()-since)/1000));
 if(state.paused)return;
 const before=state.balance,rides=state.rides;
 if(seconds*fleet.length<8000&&!(fleet.length>60&&seconds>5)){
   advance(seconds,false);
 }else{
   // Suppress live ticks and autosaves until the whole interval is settled.
   // If the page closes, the last complete save can still replay the interval.
   const wasReady=ready;
   ready=false;
   const box=document.createElement('dialog');
   box.className='catchup';
   box.setAttribute('aria-label','Processing offline rides');
   box.innerHTML='<h2>While you were away</h2><progress max="1" value="0"></progress><b></b>';
   box.oncancel=e=>e.preventDefault();
   document.body.append(box);box.showModal();
   const bar=box.querySelector('progress'),caption=box.querySelector('b');
   let done=0,batch=Math.max(1,Math.floor(360/fleet.length));
   try{
     while(done<seconds){
       bar.value=done/seconds;
       caption.textContent='Settling rides · '+Math.floor(100*bar.value)+'%';
       await new Promise(resolve=>setTimeout(resolve,0));
       const start=performance.now(),size=Math.min(batch,seconds-done);
       advance(size,false,size<seconds-done);
       done+=size;
       const elapsed=Math.max(1,performance.now()-start);
       batch=Math.max(1,Math.round(batch*Math.min(2,50/elapsed)));
     }
   }finally{
     box.close();box.remove();ready=wasReady;
   }
   if(sheet.open&&['garage','trade','buy','bulk'].includes(menu))show(menu);
   hud();
 }
 if(seconds>=30){
   state.awayReport={seconds,rides:state.rides-rides,gain:state.balance-before};
   if(sheet.open&&menu==='report')show('report');
 }
 if(seconds>=30&&before<state.balance)toast('While away  +'+money(state.balance-before));
}
function resetFleet(){
 invalidateFleet();rosterPage=0;
 lastVisible.clear();
 initDemand();planCharging();
 fleet=[];
 for(let i=0;i<state.cars;i++)fleet.push(restoreCar(state.trips[i],i));
 hud();recenter();
}
function button(action,text,cls='primary'){
 return '<button class="'+cls+'" data-action="'+action+'">'+text+'</button>';
}
function entry(name,desc,value,ic='',cls=''){
 return '<div class="entry '+cls+'">'+(ic?'<span class="symbol">'+icon(ic)+'</span>':'')+'<div class="detail">'+name+(desc?'<small>'+desc+'</small>':'')+'</div>'+value+'</div>';
}
const strong=v=>'<strong>'+v+'</strong>';
const cash='<span class="amount" id="cash"></span>';
function meter(id){
 return '<span class="signal level'+tier(id)+'" aria-hidden="true"><b></b><b></b><b></b></span>';
}
const peakHours={12:'Dinner rush · 5–10 PM',13:'Shopping · 11 AM–4 PM',14:'Commuters · 7–9 AM and 4–7 PM',15:'School runs · 7–9 AM and 2–4 PM'};
for(const [i,peak] of Object.entries(districtPeaks))peakHours[i]=peak[3];
const demandInfo=i=>'<small data-market="'+i+'"></small>'+(peakHours[i]?'<small>'+peakHours[i]+'</small>':'');
const demandButton=()=>button('demand',icon('chart-no-axes-combined')+'<span class="detail">Neighborhood demand</span>'+icon('chevron-right'),'entry demand-link');
let lastClock=-1;
function refreshClock(force=false){
 const minute=Math.floor(state.clock*4);
 if(!force&&minute===lastClock)return;
 lastClock=minute;
 const level=trafficLevel(0);
 $('flow').title='central traffic';
 $('time').innerHTML=icon(night()?'moon':twilight()?'sunset':'sun')+timeText();
 $('flow').textContent=trafficNames[level]+' traffic';
 $('flow').dataset.level=level;
 const average=Math.round(fleet.reduce((v,c)=>v+c.battery,0)*100/fleet.length);
 $('energy').textContent=average+'%';
 document.querySelector('.charge').style.setProperty('--charge',average+'%');
 $('energy').classList.toggle('low',average<=state.reserve*100);
 dispatchHud();refreshOperations();
 if(sheet.open){
   updatePowerPanel();
   if(menu==='garage')updateGarage();
   const plan=$('fleet-plan');
   if(plan&&plan.dataset.hour!==String(hour()))plan.outerHTML=fleetGuide(+plan.dataset.add);
 }
}
function updatePowerPanel(){
 if(menu==='conditions'){
   $('time-title').textContent=timeText()+(storm()?' · Storm':'')+(eventActive(0)?' · Game night':'')+' · '+(night()?'Night':twilight()?'Twilight':'Day');
   state.zones.forEach(id=>{
     const level=trafficLevel(id),el=$('delay-'+id);
     el.dataset.level=level;
     el.textContent=trafficNames[level]+' · '+(cruiseSeconds*routeFactor()*speedFactor(id)).toFixed(1)+'s / mi';
   });
 }
 
 if(menu!=='power')return;
 const charging={},waiting={};
 for(const c of fleet){
   if(c.power==='charging')increase(charging,c.station,1);
   if(c.power==='queue')increase(waiting,c.station,1);
 }
 for(const id of state.zones){
   const n=state.ports[id]||0;
   const btn=$('port-'+id);
   btn.disabled=n>=hubLimit(id)||state.balance<portCost(id);
   $('station-'+id).textContent=n?(charging[id]||0)+'/'+n+' ports in use · '+(waiting[id]||0)+' waiting':'No station';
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
 let html='<p>Cars check the full route and the drive to a charger before taking a ride. Charging from empty takes '+Number(chargeSeconds().toFixed(1))+' game seconds. Each station supports '+portLimit()+' ports plus any depot ports.</p>';
 html+=entry('Auto-charge below','Tap to cycle 15%, 30% or 45%',button('reserve',Math.round(state.reserve*100)+'%','cost'),'battery-charging');
 html+=entry('Charging stations','New stations start with '+(2+2*level(19))+' ports',cash);
 for(const id of state.zones){
   const n=state.ports[id]||0;
   html+=entry(districts[id].name,'<span id="station-'+id+'"></span>',
    '<button class="cost" id="port-'+id+'" data-action="port-'+id+'">'+(n>=hubLimit(id)?'Max':(n?'Add 2':'Build')+' · '+money(portCost(id)))+'</button>','zap','gold');
 }
 html+='<p>Power is included in operating costs. Cars keep enough power to reach a station. Tap Charge to send a car after its ride or express return.</p>';
 html+=rosterPager();
 pageCars((c,i)=>{
   html+=entry(model(c)[0]+' #'+(i+1)+' · '+rangeMiles(c).toFixed(1)+' mi','<span id="cell-'+i+'"></span>','<button class="cost" id="plug-'+i+'" data-action="plug-'+i+'"></button>','car-front','blue');
 });
 return html;
}
function conditionsPanel(){
 let html='<p id="time-title"></p><p>The clock shows central traffic. A local day lasts six minutes at 1×. Rush hours run from 7–9 AM and 4–7 PM. More passengers request rides, but traffic slows cars on the road.</p>';
 html+=entry('District traffic','Compact driving time at 1×, excluding stops',icon('clock-3'));
 for(const id of state.zones)html+=entry(districts[id].name,'','<small id="delay-'+id+'"></small>');
 return html+'<p>Travel time reflects the districts along each route. Orange roads show congestion. Red roads show heavy traffic. Late nights are quieter except in nightlife districts. Storms slow trips by 25% and night adds 12% until Advanced Sensors are installed. Conditions are simulated.</p>'+demandButton();
}
function show(type,id=0){
 if(type!==menu&&type!=='trade'&&!(menu==='trade'&&type==='garage'))rosterPage=0;
 if(type==='dispatch'&&menu!=='dispatch'&&fleet.includes(selectedCar))rosterPage=Math.floor(fleet.indexOf(selectedCar)/pageSize);
 menu=type;zoneId=id;
 let title='',html='';
 if(type==='sale'){
   title='Sell idle cars';html=salePanel();
 }else if(type==='depots'){
   title='Garage';html=depotPanel();
 }else if(type==='construction'){
   title=depotDraft.site===-1?'Build a depot':'Upgrade depot';html=depotOrder();
 }else if(type==='company'){
   title='Company';html=companyPanel();
 }else if(type==='bulk'){
   title='Fleet batches';html=batchPanel();
 }else if(type==='report'){
   title=cityName()+' analytics';reportStamp='';html=reportPanel();
 }else if(type==='strategy'){
   title='Dispatch strategy';html=strategyPanel();
 }else if(type==='power'){
   title='Battery & charging';html=powerPanel();
 }else if(type==='conditions'){
   title='Time & traffic';html=conditionsPanel();
 }else if(type==='demand'){
   title='Neighborhood demand';
   html='<p>Demand varies by time of day. Busy zones add '+(20+10*level(13))+'% to the base fare. Cars wait when nearby requests run out.</p>';
   html+=planLink()+entry('Active zones','Combined requests per minute','<strong id="request-rate"></strong>','users-round','blue');
   for(const i of [...state.zones,...nextZones()]){
     const open=state.zones.includes(i);
     const detail='<span class="detail">'+districts[i].name+demandInfo(i)+'</span>';
     html+=open?button('favor-'+i,detail+'<small class="online">Plan ›</small>','entry'):button('zone-'+i,detail+icon('lock-keyhole'),'entry');
   }
   html+='<p>Open zones and neighboring expansion options are shown. Demand is simulated.</p>';
 }else if(type==='dispatch'){
   title='Live dispatch';
   html=rosterPager()+dispatchTicket()+'<div class="quick">'+button('strategy',icon('route')+'Strategy','branch')+
     button('report',icon('chart-no-axes-combined')+'Reports','branch')+button('tab-5',icon('map-pin')+'Trip tech','branch')+'</div>';
   html+='<details class="fares"><summary>How routes and fares work</summary><p>Riders can travel anywhere in connected coverage. Each pays $5 plus $10 per mile, with a 10% bonus for crossing districts. Your network multiplier is '+network().toFixed(2)+'×. The blue pickup drive is unpaid. Fares lock at booking.</p></details>';
   html+=demandButton()+button('garage',icon('car-front')+'Upgrade a car'+icon('chevron-right'),'entry');
   if(intercityOpen())html+=button('colfax',icon('route')+'View Colfax express','entry');
   if(airportOpen())html+=button('airport',icon('route')+'View DEN express','entry');
   html+=pageCars((c,i)=>button('locate-'+i,'<span class="symbol">'+icon('car-front')+'</span><span id="ride-'+i+'" class="detail"><span></span><small class="quote"></small><small></small></span>'+icon('locate-fixed'),'entry')).join('');
 }else if(type==='buy'){
   title='Garage';html=garageTabs(true)+showroom();
 }else if(type==='garage'){
   title='Garage';html=garage();
 }else if(type==='trade'){
   title='Upgrade car';html=tradePanel();
 }else if(type==='expand'){
   title='Expand service';
   html='<p>'+state.zones.length+' of '+districts.length+' zones online. Open nearby districts for more riders. Build depots in the Garage to house more cars. Riders can travel between all connected districts. Cross-district fares earn 10% extra. Prices reflect area, demand, street stops and distance.</p>';
   html+=button('company',icon('map-pin')+'Company & cities'+icon('chevron-right'),'entry op-link');
   if(nextZones().length){
     html+=entry('From '+money(zonePrice()),'Available balance',cash);
     if(expansionGrant())html+='<p>Earn a one-time '+money(expansionGrant())+' grant when you open your first new district.</p>';
     html+=nextZones().map(i=>button('zone-'+i,'<span class="symbol">'+icon('map-pin')+'</span><span class="detail">'+districts[i].name+' · '+money(zonePrice(level(28),i))+demandInfo(i)+'</span>'+icon('chevron-right'),'entry blue')).join('');
   }else html+=entry(cityName()+' complete','Every zone is in service.',icon('trophy'),'map');
 }else if(type==='zone'){
   title=districts[id].name;
   const valid=nextZones().includes(id);
   html='<figure class="zone-preview"><canvas id="district-preview" width="900" height="525" role="img" aria-label="'+title+' boundary on the street map"></canvas>'+
     '<figcaption><span>Selected · '+areaText(districts[id].area)+'</span><span>In service</span></figcaption></figure>';
   html+=entry('Local demand'+demandInfo(id),'','','users-round','blue');
   if(valid){
     html+=entry('Coverage','After expansion',areaText(coverage())+' → '+strong(areaText(coverage()+districts[id].area)),'map','purple');
     html+=entry('Fare multiplier',network()===network(state.zones.length+1)?'At cap · crossings still earn extra':'For future bookings',network().toFixed(2)+'× → '+strong(network(state.zones.length+1).toFixed(2)+'×'),'trending-up');
     html+=entry('Balance','',cash);
     if(expansionGrant())html+=entry('First expansion grant','Paid after opening','+'+money(expansionGrant()),'coins','gold');
     html+=button('unlock','Open zone · '+money(zonePrice(level(28),id)));
     html+=button('expand','Other zones','entry');
   }else{
     html+='<p>Connect your service to this zone by opening '+adjacent[id].map(i=>districts[i].name).join(' or ')+' first.</p>'+button('expand','See available zones');
   }
 }else if(type==='upgrades'){
   title='Upgrades';html=tree();
 }else if(type==='stats'){
   title=cityName()+', CO';
   html='<p>Each car earns a fare at drop-off and drives to its next pickup. Tap the trip status on the map for live dispatch.</p>';
   html+=button('company','Company & cities','primary')+reportLink()+planLink()+entry('Balance','',cash,'wallet')+entry('Estimated income','After costs at 1×','<strong id="projection"></strong>','trending-up')+demandButton();
   if(level(17))html+=entry('Subscriptions','Paid at midnight',strong(money(dailyPay())+'/day'),'coins');
   html+=entry('Fleet',fmt(fleet.length)+' of '+fmt(capacity())+' spaces used',button('depots','Depots','cost'),'car-front','blue');
   html+=entry('Service area',state.zones.map(i=>districts[i].name).join(', '),strong(areaText(coverage())),'map','purple');
   html+=entry('Rides completed','Lifetime earnings <span id="total"></span>','<span id="rides"></span>','route');
   html+='<div id="reward"></div>'+button('expand','View expansion zones');
 }else if(type==='settings'){
   title='Settings';
   html=mapSettings();
   html+=entry('Game speed','Estimated income at 1×.',button('speed',state.speed+'×','cost'),'gauge');
   html+=entry('Service',state.paused?'Paused':'Online',button('pause',state.paused?'Resume':'Pause','cost'),'radio');
   html+=entry(storeOK?'Autosave enabled':'Storage unavailable',storeOK?'Progress saves in this browser. Earn at 1× for up to 8 hours away while service is online.':'Progress will end when this page closes.','','shield-check');
   html+=button('transfer',icon('arrow-up-right')+'<span class="detail">Back up or move game</span>','entry');
   html+=button('reset',icon('rotate-ccw')+'<span class="detail">Reset game</span>','entry danger');
   html+='<p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (ODbL), via BBBike. Service zones and fares are fictional.</p>';
 }else if(type==='transfer'){
   title='Back up or move game';html=transferPanel();
 }else if(type==='reset'){
   title='Reset game?';
   html='<p>This removes all progress for this game in this browser, including your cars, upgrades and zones.</p>'+button('erase','Reset progress','primary danger')+button('settings','Cancel','entry');
 }
 const scroll=sheet.scrollTop;
 sheet.innerHTML='<div class="row"><h2 id="title">'+title+'</h2>'+button('close',icon('x'),'close')+'</div>'+html;
 if(type==='zone')drawDistrictPreview($('district-preview'),districts[id]);
 sheet.querySelector('.close').setAttribute('aria-label','Close');
 updatePanel();
 if(!sheet.open)sheet.showModal();
 if(menu==='dispatch')dispatchHud();
 refreshOperations();
 sheet.scrollTop=type==='garage'?garageScroll:type==='upgrades'||type==='power'?scroll:0;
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
function updatePanel(){
 updateGarage();
 if(menu==='buy'&&$('unlock-model'))$('unlock-model').textContent='Unlock at '+models[selectedModel][2]+' rides · '+state.rides+' completed';
 updatePowerPanel();
 if($('projection'))$('projection').textContent=money(rate())+'/min';
 if($('marginal'))$('marginal').textContent='+'+money(rate(state.cars+1)-rate())+'/min';
 if($('request-rate'))$('request-rate').textContent=totalDemand()+'/min';
 sheet.querySelectorAll('[data-market]').forEach(el=>{
   const id=Number(el.dataset.market);
   const label=demandLabel(id)+' · '+demand(id)+' requests/min'+(eventActive(id)?' · Game night ×3':'')+(state.contracts[id]?' · '+state.contracts[id]+' corporate':'');
   if(el.textContent!==label)el.innerHTML=meter(id)+label;
 });
 if($('cash'))$('cash').textContent=short(state.balance);
 if(menu==='construction'){
   const gap=depotQuote().cost-state.balance;
   $('depot-gap').textContent=gap>0?money(gap)+' more needed':'';
 }
 if($('rides')){
   $('rides').textContent=state.rides.toLocaleString();
   $('total').textContent=money(state.earned);
   let r=rewards[state.milestone];
   $('reward').innerHTML=entry(r?'Next milestone':'All milestones reached',r?r[0]+' rides':'',r?strong('+'+money(r[1])):'','trophy');
 }
 sheet.querySelectorAll('button[data-action]').forEach(btn=>{
   const a=btn.dataset.action;
   let price=a==='construct'?depotQuote().cost:a.startsWith('convert-')?tradeCost(fleet[garageCar],tradeTarget):a==='purchase'?carPrice(selectedModel):a==='unlock'?zonePrice(level(28),zoneId):a==='applybatch'?batchQuote().cost:a==='switchcity'&&!state.remote?permitFee:a.startsWith('project-')?projects[+a.split('-')[1]][1]:a.startsWith('level-')?cost(+a.slice(6)):0;
   if(!a.startsWith('port-')&&!a.startsWith('plug-'))btn.disabled=price>0&&price>state.balance;
 });
}
function act(a){
 if(!ready)return;
 tick(Date.now());
 if(!ready)return; // a large fleet is still settling a sleep gap
 const id=+a.split('-')[1];
 if(a==='sale'){openSale();return}
 if(a==='sell'&&menu==='sale'){sellParked();hud();save();return}
 if(openDepotAction(a,id)){hud();save();return}
 if(a==='track'&&menu==='dispatch')return act('locate-'+$('inspect').value);
 if(a==='switchcity'&&menu==='company')return switchCity();
 else if(a.startsWith('project-')&&menu==='company')acquireProject(id);
 else if(a==='bulk'){batch={source:-1,target:0,qty:1};show('bulk')}
 else if(a==='applybatch'&&menu==='bulk')applyBatch();
 else if(a==='report'){reportDay=null;show('report')}
 else if(a==='strategy'||a.startsWith('favor-'))openStrategy(id);
 else if(a==='startplan'&&menu==='strategy')startPriority();
 else if(a==='stopplan'&&menu==='strategy'){endPriority(true);openStrategy()}
 else if(a==='in'||a==='out')zoom(a==='in'?1.35:1/1.35);
 else if(a==='center')recenter();
 else if(a==='reserve'){
   state.reserve=state.reserve===.15 ? .3 : state.reserve===.3 ? .45 : .15;
   show('power');
 }else if(a.startsWith('port-')){
   if(!state.zones.includes(id)||state.ports[id]>=hubLimit(id)||state.balance<portCost(id))return;
   markChange('ports');state.balance-=portCost(id);
   state.ports[id]=state.ports[id]?state.ports[id]+2:2+2*level(19);
   planCharging();fillPorts();drawMap();show('power');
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
    if(sheet.open)show('settings');
 }else if(a.startsWith('zone-'))show('zone',id);
 else if(a.startsWith('tab-')){tab=id;show('upgrades');sheet.scrollTop=0}
 else if(a==='garage'){
    if(!sheet.open||menu!=='trade')garageScroll=0;
    show('garage');
 }else if(a.startsWith('trade-')){
    const c=fleet[id];
    if(!c||(c.model||0)>=models.length-1)return;
    garageScroll=sheet.scrollTop;garageCar=id;tradeTarget=(c.model||0)+1;show('trade');
 }else if(a.startsWith('target-')){
    if(menu!=='trade'||!models[id]||id<=(fleet[garageCar].model||0))return;
    tradeTarget=id;show('trade');
 }else if(a.startsWith('convert-')){
    const c=fleet[id],t=Number(a.split('-')[2]);
    if(menu!=='trade'||id!==garageCar||t!==tradeTarget||!models[t]||t<=(c.model||0)||state.rides<models[t][2])return;
    const price=tradeCost(c,t);
    if(price>state.balance)return;
    state.balance-=price;
    // Keep enough range for trips already accepted, even for a smaller pack.
    convertCar(c,t);markChange('models');
    show('garage');
    const row=$('garage-car-'+id)?.closest('button');
    row.classList.add('converted');
    row.scrollIntoView({block:'nearest'});
 }else if(a==='buy'){selectedModel=0;show('buy')}
 else if(a.startsWith('model-')){selectedModel=id;show('buy',id)}
 else if(a==='colfax'&&intercityOpen()){
   following=false;sheet.close();
   const a=stops[gateway].point,b=stops[exchange].point;
   Object.assign(view,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,k:Math.min(width/4200,available/2000),auto:false});drawMap();
 }
 else if(a==='airport'){
   following=false;sheet.close();Object.assign(view,{x:13500,y:-6600,k:Math.min(width/33000,available/17000),auto:false});drawMap();
 }
 else if(a==='purchase'){
    if(state.rides<models[selectedModel][2]||state.balance<carPrice(selectedModel)||state.cars>=capacity())return;
    markChange('fleet size');state.balance-=carPrice(selectedModel);deployCars(1,selectedModel);sheet.close();
    toast('Car #'+state.cars+' is online');
 }else if(a==='unlock'){
    if(!nextZones().includes(zoneId)||state.balance<zonePrice(level(28),zoneId))return;
    const grant=expansionGrant();
    markChange('districts');state.balance-=zonePrice(level(28),zoneId);state.zones.push(zoneId);initDemand();planCharging();
    if(grant){funds(grant);currentDay().grant=grant}
    sheet.close();recenter();
    toast(grant?'First expansion grant  +'+money(grant):state.zones.length===districts.length?cityName()+' complete!':districts[zoneId].name+' is online');
 }else if(a.startsWith('level-')){
    if(state.balance<cost(id))return;
    markChange('research');state.balance-=cost(id);state.levels[id]++;
    if(id===18||id===21)fillWorkshops(fleet);
    if(id===33)planStreets();
    if(id===34)toast('Colfax express is online');
    if(id===23&&denver())toast('DEN express open · 27 mi range needed');
    if(id===19){if(state.remote)for(const z of state.remote.zones)if(state.remote.ports[z])state.remote.ports[z]+=2;for(const z of state.zones)if(state.ports[z])state.ports[z]+=2;fillPorts()}
    drawMap();
    show('upgrades');
 }else if(a==='transfer'){
    chosenSave=null;fileProblem='';show('transfer');
 }else if(a==='download'){
    downloadGame();
 }else if(a==='loadsave'){
    loadChosenSave();return;
 }else if(a==='erase'){
    try{
      for(const key of Object.keys(localStorage))if(key===saveKey||key.startsWith(damagedKey))localStorage.removeItem(key);
    }catch{} ready=false;location.reload();return;
 }else show(a);
 hud();save();
}
let mapMissing=false;
async function boot(){
 document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
 let stored=null;
 try{stored=localStorage.getItem(saveKey)}catch{storeOK=false}
 try{state=JSON.parse(stored)||initial()}catch{damagedSave=stored}
 const damaged=damagedSave!=null;
 const oldSave=state.version<3||(!state.version&&state.trips.length>0);
 if(oldSave)state.version=2;
 initDepots(state,oldSave);initDepots(state.remote,oldSave);
 adjacent=roadsByCity[state.city||0];
 if(!denver()){
   baseDemand=[23,18,24,17,13,12];
   peakHours[2]='Medical shifts · 6–8 AM, 2–4 PM and 10 PM–midnight';
   streetLabels.length=0;
 }
 const names=denver()?['denver','zones','denverroads']:['aurora','aurorazones','auroraroads'];
 const [base,zones,roadData]=await Promise.all(names.map(n=>fetch('assets/'+n+'.json').then(r=>r.json()))).catch(e=>{mapMissing=true;throw e});
 const city=document.querySelector('.city');
 city.dataset.city=cityName();city.innerHTML=icon('map-pin')+cityName()+', CO'+icon('chevron-down');
 document.title='Glide · '+cityName();
 $('map').setAttribute('aria-label',cityName()+' service map');
 initDemand();prepareMap(base,zones);loadStops();installTerminal();loadStreets(roadData);seedCommuters();prepareStations();resize();resetFleet();
 await away(state.saved);
 if(oldSave&&state.remote){
   state.remote.dividend=(state.remote.dividend||0)-runningRate(state.remote.cars);
   refreshIncome();
 }
 prev=Date.now();ready=true;save();
 $('loading').remove();
 if(damaged)toast(damagedSave==null?'Saved game could not be read · Copy kept':'Saved game could not be read · Autosave off');
 sheet.oninput=e=>{if(isQuantity(e.target))typeQuantity(e.target)};
 sheet.onchange=e=>{
   if(e.target.id==='save-file'){chooseSave(e.target.files[0]);return}
   if(isQuantity(e.target)&&(e.target.id!=='sale-qty'||saleLimit())){
     e.target.value=typeQuantity(e.target);return;
   }
   if(e.target.id==='sale-model'||e.target.id==='sale-qty'){
     if(e.target.id==='sale-model'){sale.model=+e.target.value;sale.qty=1}
     if(!saleLimit())openSale();else show('sale');
     return;
   }
   if(e.target.id==='roster-page'){rosterPage=Number(e.target.value);garageScroll=0;show(menu);return}
   if(e.target.id==='inspect'){refreshTicket();return}
   if(e.target.dataset.depot&&menu==='construction'){
     depotDraft[e.target.dataset.depot]=Number(e.target.value);show('construction');return;
   }
   if(e.target.dataset.batch){
     const key=e.target.dataset.batch;
     batch[key]=key==='qty'?Math.max(1,Math.min(batchQuote().free,Math.floor(Number(e.target.value))||1)):Number(e.target.value);
     if(key==='source'){batch.target=batch.source+1;batch.qty=1}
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
     state.display[option]=e.target.type==='checkbox'?e.target.checked:e.target.value;
     if(option==='performance')resize();
     trafficDirty=true;
     save();
     return;
   }
   const key=e.target.dataset.district,z=Number(e.target.value);
   if(['promoZone','centerZone'].includes(key)&&state.zones.includes(z)){
     state[key]=z;drawMap();hud();save();show('upgrades');
   }
 };
 document.onclick=e=>{
    const target=e.target.closest('[data-action]');
    if(target)act(target.dataset.action);
    if(e.target===sheet){
      let r=sheet.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
    }
 };
 document.addEventListener('visibilitychange',async()=>{
   if(!ready)return;
   if(document.hidden){tick(Date.now());save()}
   else{await away(prev);prev=Date.now();save()}
 });
 window.addEventListener('pagehide',()=>{if(ready&&!document.hidden){tick(Date.now());save()}});
 setInterval(()=>{if(!document.hidden)save()},4000);
 animate();settleLoad();
}
boot().catch(e=>{
 console.error(e);
 // A failed download says nothing about the loaded save, so keep it.
 if(!mapMissing&&restorePrevious())return;
 $('loading').textContent='Map unavailable. Reload to retry.';
});
