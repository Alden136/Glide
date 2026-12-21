// Each city's first N junctions match its stable passenger stop IDs. The
// remaining nodes are actual OSM intersections, including motorway ramps.
// Rows are [x,y,[destination,road class,coverage rule,...via coordinates],...].
const mile=1609.344, cruiseSeconds=13.5;
let junctions,streets,links,streetKey,trees,hops,markets,exchange,gateway,connector;
const cityGates=()=>denver()?[19,0]:[0,19];
function linkedCities(){
 const [local,remote]=cityGates();
 return state.zones.includes(local)&&!!state.remote?.zones.includes(remote);
}
const intercityOpen=()=>level(34)&&linkedCities();
const remoteDistrict=()=>denver()?'Northwest Aurora':'Montclair';
const remoteName=()=>denver()?'Aurora':'Denver';
// Preserve the exact path of a booking saved on the 34-district graph.
// Most edge IDs shift by a constant within each run. A few border edges
// now split into several pieces at the new districts' junctions.
function migrateDenverPaths(){
 if(!denver()||state.roadVersion)return;
 const [runs,splits]=[[[1,0],[4942,671],[4944,672],[5276,673],[5278,695],[5393,702],[5421,703],[5433,708],[5500,709],[5503,711],[5611,717],[7108,723],[7298,724],[7304,727],[7499,733],[7655,739],[7690,745],[7697,756],[7701,759],[7703,760],[7755,834],[7796,835],[7798,854],[7851,858],[7909,872],[7919,873],[7921,880],[8066,885],[8114,904],[8209,905],[8286,911],[8292,913],[8300,914],[8302,932],[8381,998],[8453,1001],[8493,1016],[8569,1039],[8651,1042],[8853,1062],[9025,1063],[9156,1078],[9232,1100],[9661,1118],[9812,1121],[10048,1124],[10217,1141],[10303,1147],[10832,1150],[10954,1157],[11507,1194],[11667,1201],[11670,1210],[11702,1297],[11799,1301],[12166,1304],[12251,1305],[12252,1313],[12272,1316],[12310,1350],[12387,1351],[12389,1362],[12392,1363],[12578,1369],[12870,1376],[13027,1379],[13031,1385],[13053,1393],[13231,1404],[13282,1419],[13389,1436],[13457,1453],[13717,1454],[13741,1503],[13761,1524],[13943,1538],[14457,1544],[14593,1550],[14634,1565],[14685,1566],[14865,1573],[14904,1574],[14906,1578],[14916,1641],[15269,1644],[15272,1645],[15286,1649],[15368,1653],[15409,1654],[15411,1661],[15449,1662],[15451,1674],[15586,1688],[15812,1694],[15818,1697],[16095,1711],[16450,1718],[16510,1721],[16617,1726],[16690,1729],[16704,1741],[16738,1744],[16872,1752],[16906,1756],[16911,1770],[16915,1777],[16918,1784],[16978,1787],[17119,1795],[17326,1796],[17330,1797],[17349,1800],[17498,1806],[17561,1842],[17614,1852],[17623,1859],[17658,1863],[17716,1866],[17817,1868],[17880,1869],[17924,1875],[17970,1876],[17982,1877],[17985,1878],[17988,1879],[17989,1880],[17999,1883],[18093,1887],[18104,1888],[18136,1897],[18151,1903],[18179,1907],[18183,1910],[18198,1927],[18219,1931],[18235,1935],[18253,1938],[18265,1940],[18269,1943],[18272,1950],[18276,1954],[18282,1957],[18301,1964],[18304,1973],[18307,1979],[18313,1989],[19082,1992],[19133,1996],[19135,1999],[19209,2003],[19227,2035],[19344,2037],[19571,2038],[19609,2040],[19615,2053],[19673,2055],[19676,2057],[19678,2059],[19724,2062],[19814,2065],[20026,2068],[20141,2071],[20199,2072],[20237,2073],[20238,2074],[20291,2075],[20346,2084],[20347,2087],[20350,2090],[20352,2096],[20354,2123],[20402,2130],[20595,2132],[20600,2134],[21951,2137],[21955,2144],[21967,2155],[22017,2158],[22030,2159],[22099,2162],[22104,2166],[22280,2167],[22388,2168],[22401,2172],[22764,2175],[22767,2178],[22774,2180],[22917,2184],[23583,2185],[23588,2206],[23663,2208],[23743,2225],[23769,2228],[23771,2231],[23814,2235],[23821,2236],[23928,2238],[23944,2243],[23947,2248],[23950,2254],[23982,2255],[23999,2257],[24020,2260],[24030,2263],[24038,2266],[24103,2284],[24130,2287],[24139,2296],[24246,2298],[24399,2299],[24445,2301],[24446,2302],[24466,2305],[24488,2309],[24521,2310],[24721,2313]],{"5280":[5975,5971,5966,9191,9195],"5505":[6216,17270,24937,17273],"5529":[6240,22309],"7293":[8016,14411],"7303":[8027,8028],"7631":[8364,26185],"7651":[8384,9194,9193,5969,5972],"7700":[8459,8458],"8111":[8996,18696],"9021":[10083,17792,17798],"9024":[10087,17795,17794],"9658":[10758,8030],"10202":[11326,14410],"10953":[12103,21127],"11571":[12765,21727],"12391":[13754,8456],"12590":[13959,17272,24938,17269],"13310":[14729,14687],"13312":[14731,18699],"13313":[14732,14688],"13454":[14890,14895,18434,19797,17017],"13762":[15286,15283],"13764":[15288,17020,19798,18435,14893],"15271":[16916,21126],"15450":[17112,15282],"16916":[18693,18697],"17325":[19121,10219],"17972":[19848,10220],"19180":[21179,24097],"19288":[21323,24086],"19616":[21669,18700],"20235":[22307,19881],"20236":[22308,24555],"23943":[26186,26184],"23946":[26189,19879],"24138":[26434,26543],"24522":[26832,21735,26744]}];
 const offsets=new Int32Array(24732);
 for(const [start,offset] of runs)offsets.fill(offset,start);
 for(const trip of state.trips){
   if(trip?.roadIds)trip.roadIds=trip.roadIds.flatMap(i=>splits[i]??i+offsets[i]);
 }
 state.roadVersion=1;
}
function loadStreets([rows,corridor]){
 migrateDenverPaths();
 junctions=rows.map(r=>r.slice(0,2));
 streets=[null]; // zero means unreachable in a shortest-path tree
 rows.forEach((row,a)=>{
   for(let i=2;i<row.length;i++){
     const edge=row[i], [b,kind,rule]=edge;
     let last=junctions[a],meters=0;
     for(let j=3;j<=edge.length;j+=2){
       const next=j===edge.length?junctions[b]:[edge[j],edge[j+1]];
       meters+=Math.hypot(next[0]-last[0],next[1]-last[1]);last=next;
     }
     streets.push({a,b,kind,rule,edge,meters,cost:meters*(kind===2?.53:kind===1?.84:1),zone:0});
   }
 });
 gateway=denver()?977:9;
 connector=corridor.map(makeRoute);
 exchange=stops.length;
 stops.push({id:exchange,zone:stops[gateway].zone,street:denver()?'East Colfax Avenue':'East 14th Avenue',point:connector[0].points.at(-1),links:[]});
 streetKey=null;
}
function planStreets(){
 const key=state.zones.join(',')+'|'+level(33);
 if(key===streetKey)return;
 streetKey=key;
 const open=new Set(state.zones);
 links=junctions.map(()=>[]);trees=[];markets=new Map();
 for(let i=1;i<streets.length;i++){
   const s=streets[i], rule=s.rule;
   if(s.kind&&!level(33))continue;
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
 hops=districts.map((_,z)=>{
   const list=[z],depth=[];
   depth[z]=0;
   for(const from of list)for(const to of adjacent[from]){
     if(!open.has(to)||depth[to]!=null)continue;
     depth[to]=depth[from]+1;list.push(to);
   }
   return depth;
 });
}
// Cache one compact predecessor edge per reachable junction and origin.
// Only new coverage or highway permission invalidates these trees. Traffic
// changes journey time during a ride without rewriting its booked path.
function pathsFrom(start){
 if(trees[start])return trees[start];
 const n=links.length,prev=new Uint16Array(n),distance=new Float64Array(n);
 const heap=new Uint16Array(n+1),at=new Int32Array(n);
 let size=1;
 heap[1]=start;at[start]=1;distance.fill(Infinity);distance[start]=0;
 while(size){
   const a=heap[1],tail=heap[size--];
   at[a]=-1;
   if(size){
     let i=1;
     while(i*2<=size){
       let j=i*2;
       if(j<size&&distance[heap[j+1]]<distance[heap[j]])j++;
       if(distance[heap[j]]>=distance[tail])break;
       at[heap[i]=heap[j]]=i;i=j;
     }
     at[heap[i]=tail]=i;
   }
   const outgoing=links[a];
   for(let k=0;k<outgoing.length;k++){
     const index=outgoing[k],s=streets[index],b=s.b;
     const value=distance[a]+s.cost;
     if(value>=distance[b])continue;
     distance[b]=value;prev[b]=index;
     let i=at[b]||++size;
     while(i>1&&distance[heap[i>>1]]>value){
       at[heap[i]=heap[i>>1]]=i;i>>=1;
     }
     at[heap[i]=b]=i;
   }
 }
 return trees[start]=prev;
}
function roadPath(start,end){
 const prev=pathsFrom(start),ids=[];
 for(let node=end;node!==start;){
   const id=prev[node];
   if(!id)return null;
   ids.push(id);node=streets[id].a;
 }
 return ids.reverse();
}
function rideShape(c){
 if(c.intercity===2)return connector[1];
 const points=[stops[c.pickup].point];
 function add(p){
   const prev=points.at(-1);
   if(prev[0]!==p[0]||prev[1]!==p[1])points.push(p);
 }
 for(const id of c.roadIds){
   const {edge,b}=streets[id];
   for(let i=3;i<edge.length;i+=2)add([edge[i],edge[i+1]]);
   add(junctions[b]);
 }
 if(c.intercity)for(const p of connector[0].points)add(p);
 return makeRoute(points);
}
function clearJourney(c){
 c.roadIds=null;c.parts=null;c.intercity=0;c.returning=false;c.corporate=false;
 c.highway=false;c.place='';c.pool=null;c.kind=null;c.airport=false;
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
 for(const id of ids){
   const e=streets[id];
   add(e.zone,e.meters,e.cost);
   if(e.kind===2)c.highway=true;
 }
 if(intercity){
   const len=connector[intercity-1].len;
   add(stops[gateway].zone,len,len);
 }
 c.miles=meters/mile;c.driveMiles=weighted/mile;c.parts=parts;
}
const longSavings=miles=>miles>=3?1-.06*level(31):1;
function energyMiles(c,before,after){
 if(c.airport)return after-before;
 const paid=c.power?0:Math.max(0,after-c.emptyMiles)-Math.max(0,before-c.emptyMiles);
 return ((after-before)-paid*(1-longSavings(c.miles)))*(1-.08*level(8));
}
function safeJourney(c){
 const home=c.intercity?gateway:c.drop;
 const remaining=nearest[home].meters/mile+(c.intercity?connector[1].len/mile:0);
 const drive=energyMiles(c,0,c.emptyMiles+c.miles);
 return c.battery*batteryRange(c)>=drive+remaining+.15;
}
function trafficMiles(c){
 let distance=0;
 for(let i=0;i<c.parts.length;i+=2)distance+=c.parts[i+1]*speedFactor(c.parts[i]);
 return distance;
}
function journeyPeriod(c,boarding=c.boardLevel||0){
 const seconds=(1+(c.pool?1:0))*(1-.25*boarding)+1;
 const distance=c.emptyMiles*speedFactor(stops[c.pickup].zone)+trafficMiles(c);
 return (seconds+cruiseSeconds*distance*routeFactor())/model(c)[5];
}
const routeFactor=()=>.9**level(0);
function typicalMiles(){
 const history=(state.reports||[]).slice(0,3);
 const trips=history.reduce((n,d)=>n+sumValues(d.journeys||{}),0);
 return trips?Math.min(4,history.reduce((n,d)=>n+(d.tripMiles||0),0)/trips):.9;
}
const typicalPeriod=miles=>2-.25*level(20)+cruiseSeconds*(.45+miles)*routeFactor();
function movePeriod(c){
 return Math.max(1,cruiseSeconds*trafficMiles(c)*routeFactor()/model(c)[5]);
}
// Both automatic repositioning and scheduled staging can cross district
// boundaries. Compare road times to the nearest candidate curbs.
function moveInto(c,from,z,limit){
 const [x,y]=stops[from].point;
 const distance=i=>(stops[i].point[0]-x)**2+(stops[i].point[1]-y)**2;
 const ids=[...districts[z].stationIds].sort((a,b)=>distance(a)-distance(b)).slice(0,6);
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
 Object.assign(c,{from,drop:best.drop,roadIds:best.roadIds,parts:best.parts,station:z,
   power:'moving',toStation:best.miles,p:0,waiting:false,needsRoute:true,fare:0,justMoved:true});
 return true;
}
const tripNames=['Local','Neighboring','Cross-city','Long distance','DEN express','Intercity'];
function tripType(z,to){
 const steps=hops[z][to];
 return steps<2?steps:steps<=3?2:3;
}
// Landmark stop IDs are the nearest mapped curb to each point of interest.
// Tags correspond to work, lunch, home, evening and late-night travel.
const landmarks=[
 [[49,'Union Station','wlne'],[14,'Coors Field','e'],[10,'Ball Arena','e'],[26,'Convention Center','w'],
  [50,'16th Street','lw'],[243,'Denver Art Museum','le'],[234,'State Capitol','w'],
  [505,'Cherry Creek Shopping Center','le'],[226,'Botanic Gardens','le'],[271,'Denver Health','w'],
  [1327,'Regis University','w'],[760,'Tennyson Street','le'],[94,'Highland Square','le'],
  [178,'Denver Central Market','le'],[7,'Larimer Square','le'],[693,'Washington Park','h'],
  [577,'Sloan’s Lake','h'],[166,'The Source','le'],[656,'South Broadway','e'],[397,'East High School','w'],
  [72,'Lower Highland','le'],[1270,'Old South Pearl','le'],[11,'Brown Palace Hotel','n'],[339,'Empower Field','e'],
  [1616,'University of Denver','wl'],[1559,'Evans Station','wh']],
 [[114,'Anschutz Medical Campus','w'],[118,'Children’s Hospital','w'],[31,'Fletcher Plaza','le'],
  [86,'Aurora Central High','w'],[170,'Del Mar Park','h'],[72,'Lowry Park','h'],[119,'University Hospital','w']]
];
function marketTime(h=hour()){
 if(h>=6&&h<9)return 'w';
 if(h>=11&&h<14)return 'l';
 if(h>=16&&h<19)return 'h';
 if(h>=19&&h<23)return 'e';
 if(h>=23||h<3)return 'n';
 return 'a';
}
const marketLabel={w:'Morning commute',l:'Lunch & shopping',h:'Heading home',e:'Evening outings',n:'Late returns',a:'Everyday travel'};
function destinationMarket(origin,work=false){
 const event=eventActive(0),time=work?'w':marketTime();
 const key=origin+time+Number(event);
 if(markets.has(key))return markets.get(key);
 const groups=[[],[],[],[]],venues=districts.map(()=>[]);
 for(const spot of landmarks[state.city||0])venues[stops[spot[0]].zone].push(spot);
 for(const z of state.zones){
   if(hops[origin][z]==null)continue;
   const special=event&&z===0&&!work;
   const all=venues[z],targets=special?all.filter(v=>[10,14].includes(v[0])):all.filter(v=>v[2].includes(time));
   const residential=!all.some(v=>v[2].includes('w'))&&z!==0;
   const attraction=special?6:time==='h'||time==='n'?(residential?2.6:1):targets.length?3.5:1;
   const weight=(.6+baseDemand[z]/32)*attraction;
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
 const {z,targets,all,special}=target;
 const prefer=(c.corporate||special) ? .9 : market.time==='h' ? .16 : .7;
 const place=targets.length&&Math.random()<prefer?pick(targets):
   all.length&&Math.random()<.18?pick(all):null;
 let drop=place?.[0]??pick(districts[z].stationIds);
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
 c.drop=drop;c.place=place?.[0]===drop?place[1]:'';
 c.kind=tripType(origin,stops[drop].zone);
 return safeJourney(c);
}
function planJourney(c){
 const origin=stops[c.pickup].zone;
 if(intercityOpen()&&origin===stops[gateway].zone&&Math.random()<.2&&!hasExpress('intercity')){
   const ids=roadPath(c.pickup,gateway);
   if(ids){
     measureJourney(c,ids,1);c.drop=exchange;c.kind=5;
     if(safeJourney(c))return true;
   }
 }
 for(let attempt=0;attempt<8;attempt++)if(destination(c,attempt))return true;
 clearJourney(c);
 return false;
}
// The remote branch remains managed. The gateway reservation includes a
// second rider back, with enough charge for both legs and a local charger.
function returnShuttle(c){
 clearJourney(c);
 Object.assign(c,{from:exchange,pickup:exchange,drop:gateway,p:0,emptyMiles:0,
   power:null,station:null,kind:5,rider:pick(riders),needsRoute:true,period:0});
 measureJourney(c,[],2);quote(c);schedule(c);
}
function stopZone(id){
 return id===terminal?-1:id===exchange?-2:stops[id].zone;
}
function labelTrip(c){
 return tripNames[c.airport?4:c.kind??(stops[c.pickup].zone===stops[c.drop].zone?0:1)];
}
function recordJourney(c,d){
 const i=c.airport?4:c.kind??(stops[c.pickup].zone===stops[c.drop].zone?0:1);
 increase(d.journeys??={},i,1);
 increase(d.destinations??={},stopZone(c.drop),1);
 d.tripMiles=(d.tripMiles||0)+c.miles;
 if(c.returning)d.matched=(d.matched||0)+1;
}

// Dispatch keeps the inspected vehicle selected as its bookings change.
function dispatchTicket(){
 const active=fleet.findIndex(c=>!c.power&&!c.waiting&&c.kind>0);
 const preferred=fleet.includes(selectedCar)?fleet.indexOf(selectedCar):Math.max(0,active);
 const index=Math.floor(preferred/pageSize)===rosterPage?preferred:rosterPage*pageSize;
 const options=pageCars((c,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>#'+(i+1)+' · '+model(c)[0]+'</option>').join('');
 return '<section class="ticket"><div class="ticket-top"><select id="inspect" aria-label="Inspect car">'+options+'</select>'+
 '<b id="ticket-kind"></b></div><div id="ticket-trip">'+
 '<div id="ticket-rider"></div><div class="timeline"><div><b id="origin"></b><small id="curb-start"></small></div>'+
 '<div><b id="destination"></b><small id="curb-end"></small></div></div>'+
 '<div class="ticket-stats"><span>Distance<b id="ticket-miles"></b></span><span>Fare<b id="ticket-fare"></b></span>'+
 '<span>Battery<b id="ticket-charge"></b></span><span>ETA at 1×<b id="ticket-time"></b></span></div></div>'+
 '<p id="ticket-idle" hidden></p>'+button('track',icon('locate-fixed')+'Follow car','follow-ride')+'</section>'+
 '<div class="trip-note">'+icon('clock-3')+'<span id="travel-window"></span></div>';
}
function refreshTicket(){
 const i=Number($('inspect').value),c=fleet[i],active=!c.waiting&&!c.power;
 const set=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value};
 $('ticket-trip').hidden=!active;$('ticket-idle').hidden=active;
 set('travel-window',timeText()+' · '+marketLabel[marketTime()]+(eventActive(0)?' · Game night':''));
 set('ticket-kind',active?labelTrip(c):phases[c.phase]);
 if(!active){set('ticket-idle',rideSummary(c));return}
 set('ticket-rider',[c.rider+(c.pool?' + '+c.pool.extra:''),phases[c.phase],c.returning?'Return match':'',c.highway?'Highway':'',c.corporate?'Corporate':'',c.busy?'Busy':''].filter(Boolean).join(' · '));
 set('origin',byName(stopZone(c.pickup)));
 set('curb-start',stops[c.pickup].street);
 set('destination',byName(stopZone(c.drop)));
 set('curb-end',(c.place?'Near '+c.place+' · ':'')+stops[c.drop].street);
 set('ticket-miles',c.miles.toFixed(2)+' mi');
 set('ticket-fare',money(c.fare));
 set('ticket-charge',percent(c));
 set('ticket-time',spanText(Math.ceil(tripPeriod(c)*(1-c.p))));
}
