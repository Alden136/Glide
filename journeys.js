// Each city's first N junctions match its stable passenger stop IDs. The
// remaining nodes are actual OSM intersections, including motorway ramps.
// Rows are [x,y,[destination,road class,coverage rule,...via coordinates],...].
const mile=1609.344, cruiseSeconds=13.5;
let junctions,streets,links,streetKey,trees,hops,markets,exchange;
// Ways into the next city. The Colfax express comes first where a city has
// one, and needs research. The others open once the company owns both sides
// of the border.
let crossings=[];
const farSideOpen=x=>!!state.others?.[x.to]?.zones.includes(x.farZone);
const joined=x=>!!x&&state.zones.includes(x.zone)&&farSideOpen(x);
const owns=(id,z)=>!!(id===city().id?state:state.others?.[id])?.zones.includes(z);
// The research can be bought from any city. Only the two it links use it.
const linkedCities=()=>cityList.some(({id,express:x})=>x&&owns(id,x.zone)&&owns(x.to,x.farZone));
const intercityOpen=()=>level(34)&&joined(city().express);
const isExpress=i=>!!crossings[i]?.express;
const crossingOpen=i=>isExpress(i)?!!intercityOpen():joined(crossings[i]);
const crossingOf=c=>crossings[c.crossing||0];
const isExchange=id=>id>=exchange&&id<exchange+crossings.length;
const waysOut=c=>[...(c.express?[c.express]:[]),...(c.crossings||[])];
// Street numbers change whenever a road graph is rebuilt. Convert the saved
// paths when the city knows how, or let restoreCar plan them again.
let staleRoads=false;
function convertRoads(){
 const {roadVersion,oldRoads}=city(),convert=oldRoads?.[state.roadVersion||0];
 if(state.roadVersion===roadVersion)return;
 state.trips=state.trips.map(openCar);
 if(convert)for(const trip of state.trips){if(trip?.roadIds)trip.roadIds=convert(trip.roadIds)}
 else staleRoads=true;
 state.roadVersion=roadVersion;
}
// Keep the rider, fare, curbs and progress of a booking on the new streets.
function replan(c){
 if(c.airport||c.power&&!['heading','moving'].includes(c.power))return;
 const linked=(a,b)=>a===b||stops[a].links.some(([id])=>id===b);
 if(c.power==='heading'){
   const p=c.p;c.drop=c.pathIds[0];sendToStation(c);
   if(c.power==='heading')c.p=p;
   return;
 }
 if(c.waiting)return;
 if(c.intercity===2){
   const {gateway}=crossingOf(c),ids=c.drop===gateway?[]:roadPath(gateway,c.drop);
   if(!ids)c.drop=gateway;
   measureJourney(c,ids||[],2);return;
 }
 const start=c.power?c.from:c.pickup,ids=roadPath(start,c.intercity?crossingOf(c).gateway:c.drop);
 if(!ids){for(const key of Object.keys(c))if(!['model','battery','tripsDone','packBase','pickup','drop'].includes(key))delete c[key];park(c,c.pickup??c.drop);return}
 if(!c.power&&!linked(c.from,c.pickup))c.from=c.pickup;
 measureJourney(c,ids,c.intercity);
 if(c.power)c.toStation=c.miles;
}
async function loadStreets(c,[rows,corridor],stops,rest){
 const junctions=rows.map(r=>r.slice(0,2));
 const streets=[null]; // zero means unreachable in a shortest-path tree
 for(const [a,row] of rows.entries()){
   if(a%500===499)await rest();
   for(let i=2;i<row.length;i++){
     const edge=row[i], [b,kind,rule]=edge;
     let last=junctions[a],meters=0;
     for(let j=3;j<=edge.length;j+=2){
       const next=j===edge.length?junctions[b]:[edge[j],edge[j+1]];
       meters+=Math.hypot(next[0]-last[0],next[1]-last[1]);last=next;
     }
     streets.push({a,b,kind,rule,edge,meters,cost:meters*(kind===2?.53:kind===1?.84:1),zone:0});
   }
 }
 // Each crossing ends at a virtual stop, numbered after the city's own.
 const exchange=stops.length;
 const crossings=waysOut(c).map((x,i)=>({...x,express:x===c.express,exchange:exchange+i,out:makeRoute(corridor[2*i]),back:makeRoute(corridor[2*i+1])}));
 for(const x of crossings)stops.push({id:x.exchange,zone:x.zone,street:x.street,point:x.out.points.at(-1),links:[]});
 return {junctions,streets,exchange,crossings};
}
function planStreets(){
 const key=state.zones.join(',')+'|'+level(33);
 if(key===streetKey)return;
 streetKey=key;
 const open=new Set(state.zones);
 links=openStreets(streets,junctions.length,open,!!level(33));trees=new Map();markets=new Map();
 hops=districts.map((_,z)=>hopsFrom(city(),z,state.zones));
}
// Streets that these open districts allow, listed by the junction they leave.
function openStreets(streets,count,open,highways){
 const links=Array.from({length:count},()=>[]);
 for(let i=1;i<streets.length;i++){
   const s=streets[i], rule=s.rule;
   if(s.kind&&!highways)continue;
   // Border streets can be served from either side. A segment spanning
   // multiple districts requires an open district for every section.
   if(typeof rule==='number'){
     if(!open.has(rule))continue;
     s.zone=rule;
   }else{
     if(!rule.every(part=>part.some(z=>open.has(z))))continue;
     s.zone=rule[0].find(z=>open.has(z));
   }
   links[s.a].push(i);
 }
 return links;
}
// Open districts between one district and each of the others.
function hopsFrom(c,z,zones){
 const list=[z],depth=[];
 depth[z]=0;
 for(const from of list)for(const to of c.neighbors[from]){
   if(!zones.includes(to)||depth[to]!=null)continue;
   depth[to]=depth[from]+1;list.push(to);
 }
 return depth;
}
// Keep one compact predecessor edge per reachable junction for recent origins.
// Only new coverage or highway permission invalidates these trees. Traffic
// changes journey time during a ride without rewriting its booked path.
// Most rides are short, so a search ends once it reaches its goal.
const keptPaths=400;
function pathsFrom(start,goal=-1){
 const kept=trees.get(start);
 if(kept&&(!kept.part||goal>=0&&(kept[goal]||goal===start)))return kept;
 const prev=shortestPaths(links,streets,start,false,goal);
 trees.delete(start);trees.set(start,prev);
 if(trees.size>keptPaths)trees.delete(trees.keys().next().value);
 return prev;
}
// The same streets as plain numbers, which are much quicker to walk.
const flatStreets=new WeakMap(),buckets=4096;
function flatten(links,streets,back){
 const n=links.length,from=new Uint32Array(n+1),size=links.reduce((sum,l)=>sum+l.length,0);
 const ids=new Uint16Array(size),ends=new Uint16Array(size),costs=new Float64Array(size);
 let k=0,longest=0;
 for(let a=0;a<n;a++){
   from[a]=k;
   for(const id of links[a]){
     const s=streets[id];
     ids[k]=id;ends[k]=back?s.a:s.b;costs[k++]=s.cost;longest=Math.max(longest,s.cost);
   }
 }
 from[n]=k;
 // A bucket holds junctions about ten meters apart in distance. Together they
 // have to reach past the longest street.
 return {n,from,ids,ends,costs,scale:1/Math.max(10,longest/(buckets-2)),
   distance:new Float64Array(n),head:new Int32Array(buckets),next:new Int32Array(n),last:new Int32Array(n),slot:new Int32Array(n)};
}
// Backwards, it finds the way from every junction to this one. Junctions wait
// in buckets by distance, nearest first. One that turns out to be closer than
// it seemed moves to an earlier bucket and passes the better distance on.
// With a goal, it stops there and marks the result as part of the city.
function shortestPaths(links,streets,start,back,goal=-1){
 let flat=flatStreets.get(links);
 if(!flat)flatStreets.set(links,flat=flatten(links,streets,back));
 const {n,from,ids,ends,costs,scale,distance,head,next,last,slot}=flat,prev=new Uint16Array(n);
 distance.fill(Infinity);head.fill(-1);slot.fill(-1);
 distance[start]=0;head[0]=start;next[start]=last[start]=-1;slot[start]=0;
 for(let waiting=1,bucket=0;waiting;bucket=(bucket+1)%buckets){
  if(goal>=0&&distance[goal]<Infinity&&slot[goal]<0){
    // A better way to the junctions still waiting may yet turn up.
    // Only scan as far as the last pending junction, wrapping as needed.
    for(let i=bucket;waiting;i=(i+1)%buckets){
      for(let a=head[i];a>=0;a=next[a]){prev[a]=0;waiting--}
    }
    prev.part=true;break;
  }
  for(let a;(a=head[bucket])>=0;){
   head[bucket]=next[a];if(next[a]>=0)last[next[a]]=-1;
   slot[a]=-1;waiting--;
   for(let k=from[a],end=from[a+1],near=distance[a];k<end;k++){
     const b=ends[k],value=near+costs[k];
     if(value>=distance[b])continue;
     distance[b]=value;prev[b]=ids[k];
     const to=(value*scale|0)%buckets,at=slot[b];
     if(at===to)continue;
     if(at<0)waiting++;
     else{
       if(last[b]>=0)next[last[b]]=next[b];else head[at]=next[b];
       if(next[b]>=0)last[next[b]]=last[b];
     }
     next[b]=head[to];last[b]=-1;
     if(head[to]>=0)last[head[to]]=b;
     head[to]=b;slot[b]=to;
   }
  }
 }
 return prev;
}
function roadPath(start,end){
 const prev=pathsFrom(start,end),ids=[];
 for(let node=end;node!==start;){
   const id=prev[node];
   if(!id)return null;
   ids.push(id);node=streets[id].a;
 }
 return ids.reverse();
}
function rideShape(c){
 const points=[curbPoint(c,c.pickup)];
 function add(p){
   const prev=points.at(-1);
   if(prev[0]!==p[0]||prev[1]!==p[1])points.push(p);
 }
 const follow=(ids,{streets,junctions},dx=0,dy=0)=>{
   for(const id of ids){
     const {edge,b}=streets[id];
     for(let i=3;i<edge.length;i+=2)add([edge[i]+dx,edge[i+1]+dy]);
     add([junctions[b][0]+dx,junctions[b][1]+dy]);
   }
 };
 const x=c.intercity&&crossingOf(c),beyond=()=>c.farIds&&follow(c.farIds,built[x.to],...cityOffset(cityList[x.to]));
 if(c.intercity===2){beyond();x.back.points.forEach(add)}
 follow(c.roadIds,{streets,junctions});
 if(c.intercity===1){x.out.points.forEach(add);beyond()}
 return makeRoute(points);
}
// Browsers read an object much more slowly once a field has been deleted from
// it, and every car is read many times a second. So fields are only emptied.
function clearJourney(c){
 c.roadIds=null;c.parts=null;c.intercity=0;c.returning=false;c.corporate=false;
 c.highway=false;c.place='';c.pool=null;c.kind=null;c.airport=false;
 c.call=c.crossing=c.far=c.farIds=c.farBack=undefined;
 c.boardLevel=level(20);
}
// Distances for fares and battery use include every curve. Only the clock
// uses speed-adjusted distances. Keep the zone weights fixed across saves.
function measureJourney(c,ids,intercity=0){
 c.roadIds=ids;c.intercity=intercity;c.highway=false;
 let meters=0,weighted=0;
 const parts=[];
 function add(zone,length,cost){
   meters+=length;weighted+=cost;
   if(parts.at(-2)===zone)parts[parts.length-1]+=cost/mile;
   else parts.push(zone,cost/mile);
 }
 const local=()=>{for(const id of ids){
   const e=streets[id];
   add(e.zone,e.meters,e.cost);
   if(e.kind===2)c.highway=true;
 }};
 // Traffic past the border is that of the last district before it.
 const across=()=>{
   const x=crossingOf(c),len=(intercity===1?x.out:x.back).len;
   add(x.zone,len,len);
   for(const id of c.farIds||[]){
     const e=built[x.to].streets[id];
     add(x.zone,e.meters,e.cost);
     if(e.kind===2)c.highway=true;
   }
 };
 if(intercity===2)across();
 local();
 if(intercity===1)across();
 c.miles=meters/mile;c.driveMiles=weighted/mile;c.parts=parts;
}
const longSavings=miles=>miles>=3?1-.12*level(31):1;
function energyMiles(c,before,after){
 if(c.airport)return after-before;
 const paid=c.power?0:Math.max(0,after-c.emptyMiles)-Math.max(0,before-c.emptyMiles);
 return ((after-before)-paid*(1-longSavings(c.miles)))*(1-.08*level(8));
}
function safeJourney(c){
 // Going out, keep enough for the way back to the border and a charger.
 const x=c.intercity===1&&crossingOf(c);
 const remaining=(nearest[x?x.gateway:c.drop].meters+(x?x.back.len+(c.farBack||0):0))/mile;
 const drive=energyMiles(c,0,c.emptyMiles+c.miles);
 return c.battery*batteryRange(c,60)>=drive+remaining+.15;
}
function trafficMiles(c,speeds){
 let distance=0;
 for(let i=0;i<c.parts.length;i+=2)distance+=c.parts[i+1]*speedFactor(c.parts[i],speeds);
 return distance;
}
function journeyPeriod(c,boarding=c.boardLevel||0,speeds){
 const seconds=(1+(c.pool?1:0))*(1-.25*boarding)+1;
 const distance=c.emptyMiles*pickupFactor()*speedFactor(stops[c.pickup].zone,speeds)+trafficMiles(c,speeds);
 return (seconds+cruiseSeconds*distance*routeFactor())/model(c)[5]/fullSpeed(c);
}
const driveTime=()=>.9**level(0)*.96**level(35);
const routeFactor=driveTime;
// Better dispatch shortens the empty drive to a rider.
const pickupFactor=()=>1-.15*level(3)-.3*level(7)-.1*level(32);
function typicalMiles(){
 const history=(state.reports||[]).slice(0,3);
 const trips=history.reduce((n,d)=>n+sumValues(d.journeys||{}),0);
 return trips?Math.min(4,history.reduce((n,d)=>n+(d.tripMiles||0),0)/trips):.9;
}
const typicalPeriod=miles=>2-.25*level(20)+cruiseSeconds*(.45*pickupFactor()+miles)*routeFactor();
function movePeriod(c,speeds){
 return Math.max(1,cruiseSeconds*trafficMiles(c,speeds)*routeFactor()/model(c)[5]/fullSpeed(c));
}
// Both automatic repositioning and scheduled staging can cross district
// boundaries. Compare road times to the nearest candidate curbs.
function moveInto(c,from,z,limit,stopIds=districts[z].stationIds){
 const [x,y]=stops[from].point;
 const distance=i=>(stops[i].point[0]-x)**2+(stops[i].point[1]-y)**2;
 const ids=[...stopIds].sort((a,b)=>distance(a)-distance(b)).slice(0,6);
 let best;
 for(const stop of ids){
   const path=roadPath(from,stop);
   if(!path)continue;
   const trip={model:c.model,drop:stop};
   measureJourney(trip,path);
   const time=movePeriod(trip);
   if(time>=limit||c.battery*batteryRange(c)<trip.miles+nearest[stop].meters/mile+3.1)continue;
   best=trip;limit=time;
 }
 if(!best)return false;
 c.waitingSince=undefined;
 Object.assign(c,{from,drop:best.drop,roadIds:best.roadIds,parts:best.parts,station:z,
   power:'moving',toStation:best.miles,p:0,waiting:false,needsRoute:true,fare:0,justMoved:true});
 return true;
}
const tripNames=['Local','Neighboring','Cross-city','Long distance','DEN express','Intercity'];
function tripType(z,to){
 const steps=hops[z][to];
 return steps<2?steps:steps<=3?2:3;
}
function marketTime(h=hour()){
 const off=weekendDay(kindOfDay());
 if(h>=6&&h<9)return off?'a':'w';
 if(h>=(off?10:11)&&h<(off?16:14))return 'l';
 if(h>=16&&h<19)return 'h';
 if(h>=19&&h<23)return 'e';
 if(h>=23||h<3)return 'n';
 return 'a';
}
function destinationMarket(origin,work=false){
 const event=gameNight(),time=work?'w':marketTime(),flow=work?0:getawayFlow();
 const key=origin+time+Number(event)+flow;
 if(markets.has(key))return markets.get(key);
 const groups=[[],[],[],[]],venues=districts.map(()=>[]);
 for(const spot of city().landmarks)venues[stops[spot[0]].zone].push(spot);
 for(const z of state.zones){
   if(hops[origin][z]==null)continue;
   const special=event&&z===city().event.zone&&!work;
   const all=venues[z],targets=special?all.filter(v=>city().event.stops.includes(v[0])):all.filter(v=>v[2].includes(time));
   const residential=!all.some(v=>v[2].includes('w'))&&z!==0;
   const attraction=special?6:time==='h'||time==='n'?(residential?2.6:1):targets.length?3.5:1;
   const weight=(.6+city().demand[z]/32)*attraction*(flow&&city().getaways.includes(z)===flow>0?3:1);
   groups[tripType(origin,z)].push({z,weight,targets,all,special});
 }
 const available=[];
 // Redistribute missing distance bands proportionally in small networks.
 groups.forEach((g,i)=>{if(g.length)for(let j=0;j<4-i;j++)available.push(i)});
 const market={groups,available,time};
 markets.set(key,market);
 return market;
}
function chooseArea(group){
 let sum=0;
 for(const {weight} of group)sum+=weight;
 let r=Math.random()*sum;
 for(const item of group)if((r-=item.weight)<0)return item;
 return group.at(-1);
}
function futureDemand(origin,z){
 const a=districts[origin],b=districts[z];
 const seconds=cruiseSeconds*(.65+1.25*Math.hypot(a.x-b.x,a.y-b.y)/mile)*routeFactor();
 return demand(z,state.clock+seconds);
}
function destination(c,attempt){
 const origin=stops[c.pickup].zone,market=destinationMarket(origin,c.corporate);
 let kind=attempt>=4?0:pick(market.available);
 if(!kind&&c.returning&&attempt<3)kind=pick(market.available);
 if(c.call===1&&attempt<4)kind=pick(market.available.filter(k=>k>1))??kind;
 let options=market.groups[kind];
 if(c.corporate&&attempt<3){
   const offices=options.filter(o=>o.targets.length);
   if(offices.length)options=offices;
 }else if(c.returning&&attempt<3){
   const busy=options.filter(o=>o.z!==origin&&tier(o.z)===2);
   if(busy.length)options=busy;
 }
 let target=chooseArea(options);
 if(level(32)&&options.length>1){
   const other=chooseArea(options);
   if(futureDemand(origin,other.z)>futureDemand(origin,target.z))target=other;
 }
 const visit=attempt<3&&!c.corporate&&!c.returning&&c.call!==1?chooseVisit(origin,c.pickup):null;
 const {z,targets,all,special}=target;
 const prefer=(c.corporate||special) ? .9 : market.time==='h' ? .16 : .7;
 const place=targets.length&&Math.random()<prefer?pick(targets):
   all.length&&Math.random()<.18?pick(all):null;
 let drop=visit?pick(visit.curbs):place?.[0]??pick(districts[z].stationIds);
 // Avoid zero-length fares and immediate backtracking. Last tries use
 // nearby, in-district stops when the battery cannot support a long ride.
 if(attempt>=4){
   const local=stops[c.pickup].links.filter(([id])=>stops[id].zone===origin&&id!==c.from);
   if(local.length)drop=pick(local)[0];
 }
 if(drop===c.pickup||drop===c.from)return false;
 const ids=roadPath(c.pickup,drop);
 if(!ids)return false;
 measureJourney(c,ids);
 if(c.miles<.19&&attempt<4)return false;
 c.drop=drop;c.place=visit?visit.name:place?.[0]===drop?place[1]:'';
 c.kind=tripType(origin,stops[drop].zone);
 return safeJourney(c);
}
function planJourney(c){
 if(planCrossing(c))return true;
 for(let attempt=0;attempt<8;attempt++)if(destination(c,attempt))return true;
 clearJourney(c);
 return false;
}
function stopZone(id,c){
 if(id===terminal)return -1;
 if(!isExchange(id))return stops[id].zone;
 const curb=c&&farCurb(c);
 return curb?farZoneKey(crossingOf(c).to,curb.zone):-2-(id-exchange);
}
function labelTrip(c){
 return tripNames[c.airport?4:c.kind??(stops[c.pickup].zone===stops[c.drop].zone?0:1)];
}
function recordJourney(c,d){
 const i=c.airport?4:c.kind??(stops[c.pickup].zone===stops[c.drop].zone?0:1);
 increase(d.journeys??={},i,1);
 increase(d.destinations??={},stopZone(c.drop,c),1);
 d.tripMiles=(d.tripMiles||0)+c.miles;
 if(c.returning)d.matched=(d.matched||0)+1;
}

// Dispatch keeps the inspected vehicle selected as its bookings change.
function dispatchTicket(){
 if(filteredIds&&!filteredIds.length)return '';
 const active=fleet.findIndex(c=>!c.power&&!c.waiting&&c.kind>0);
 const preferred=fleet.includes(selectedCar)?fleet.indexOf(selectedCar):Math.max(0,active);
 const page=pageCars((c,i)=>i);
 const index=page.includes(inspectedId)?inspectedId:page.includes(preferred)?preferred:page[0];
 const options=pageCars((c,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>#'+(i+1)+' · '+model(c)[0]+'</option>').join('');
 return '<section class="ticket"><div class="ticket-top"><select id="inspect" aria-label="Car">'+options+'</select>'+
 '<b id="ticket-kind"></b></div><div id="ticket-trip">'+
 '<div id="ticket-rider"></div><div class="timeline"><div><b id="origin"></b><small id="curb-start"></small></div>'+
 '<div><b id="destination"></b><small id="curb-end"></small></div></div>'+
 '<div class="ticket-stats"><span>Distance<b id="ticket-miles"></b></span><span>Fare<b id="ticket-fare"></b></span>'+
 '<span>Battery<b id="ticket-charge"></b></span><span>Arrives in<b id="ticket-time"></b></span></div></div>'+
 '<p id="ticket-idle" hidden></p>'+button('track',icon('locate-fixed')+'Follow this car','primary follow-ride')+'</section>';
}
function refreshTicket(){
 if(!$('inspect'))return;
 const i=Number($('inspect').value),c=fleet[i],active=!c.waiting&&!c.power;
 const set=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
 $('ticket-trip').hidden=!active;$('ticket-idle').hidden=active;
 set('ticket-kind',active?labelTrip(c):phases[c.phase]);
 if(!active){set('ticket-idle',rideSummary(c));return}
 set('ticket-rider',[c.rider+(c.pool?' + '+c.pool.extra:''),phases[c.phase],c.returning?'Return match':'',c.highway?'Highway':'',c.corporate?'Corporate':'',callName(c),c.busy?'Busy':''].filter(Boolean).join(' · '));
 set('origin',byName(stopZone(c.pickup,c)));
 set('curb-start',curbOf(c,c.pickup).street);
 set('destination',byName(stopZone(c.drop,c)));
 set('curb-end',(c.place?'Near '+c.place+' · ':'')+curbOf(c,c.drop).street);
 set('ticket-miles',c.miles.toFixed(2)+' mi');
 set('ticket-fare',money(c.fare));
 set('ticket-charge',percent(c));
 set('ticket-time',spanText(Math.ceil(tripPeriod(c)*(1-c.p))));
}
