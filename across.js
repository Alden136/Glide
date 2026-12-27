// Rides between touching cities. A rider leaves over an open border street and
// goes on to any curb the company can reach in the next city, on its real
// streets. That curb is c.far. In this city the border stop stands in for it.
let farSides=[],farStreets=[];
// The next city's end of a street over the border. Null while that city still
// loads, and for the express, which keeps its own last stop.
function farSide(i){
 const x=crossings[i],world=built[x.to],branch=state.others?.[x.to];
 if(isExpress(i)||!world||!branch)return null;
 const key=[city().id,x.to,level(33),...branch.zones].join();
 if(farSides[i]?.key===key)return farSides[i];
 let net=farStreets[x.to];
 if(net?.key!==key){
   const out=openStreets(world.streets,world.junctions.length,new Set(branch.zones),!!level(33)),home=out.map(()=>[]);
   for(const list of out)for(const id of list)home[world.streets[id].b].push(id);
   net=farStreets[x.to]={key,out,home};
 }
 // Both cities list their shared streets in the same order.
 const shared=(c,to)=>c.crossings.filter(v=>v.to===to),target=cityList[x.to];
 const gate=shared(target,city().id)[shared(city(),x.to).indexOf(waysOut(city())[i])].gateway;
 return farSides[i]={key,world,net,gate,steps:hopsFrom(target,x.farZone,branch.zones),point:x.out.points.at(-1)};
}
// Street numbers from the border to a curb over there, or back from it.
function farPath(i,stop,home){
 const side=farSide(i);
 if(!side)return null;
 const {world:{streets},net,gate}=side,ids=[];
 const prev=home?side.home??=shortestPaths(net.home,streets,gate,true):side.out??=shortestPaths(net.out,streets,gate);
 for(let node=stop;node!==gate;){
   const id=prev[node];
   if(!id)return null;
   ids.push(id);node=home?streets[id].b:streets[id].a;
 }
 return home?ids:ids.reverse();
}
const farCurb=c=>c.far==null?null:built[crossingOf(c).to]?.stops[c.far];
// A stop as riders know it. The far curb takes the place of the border stop.
const curbOf=(c,id)=>isExchange(id)&&farCurb(c)||stops[id];
function curbPoint(c,id){
 const curb=curbOf(c,id);
 if(curb===stops[id])return curb.point;
 const [dx,dy]=cityOffset(cityList[crossingOf(c).to]);
 return [curb.point[0]+dx,curb.point[1]+dy];
}
// Reports keep districts of another city apart from the ones here.
const farZoneKey=(to,z)=>-1000*(to+1)-z;
function farZoneName(key){
 const to=Math.floor(-key/1000)-1;
 return built[to]?.districts[-key%1000].name??cityList[to].name;
}
// Streets over the border these cars can use, fewest districts away first.
function openWays(origin){
 const ways=[];
 for(let i=0;i<crossings.length;i++){
   const z=crossings[i].zone;
   if(hops[origin][z]!=null&&(!isExpress(i)||z===origin)&&crossingOpen(i))ways.push(i);
 }
 return ways;
}
// Leave most of the fleet at home, and do not send everyone down one street.
// Border Lanes lets more of them go.
// The express has six places of its own.
const borderShare=(n=level(44))=>15+5*n; // percent of the fleet
const borderPay=()=>1+.25*level(44);
function freeWays(ways){
 const busy=crossings.map(()=>0),street=Math.max(3,Math.ceil(state.cars*borderShare()/500));
 for(const c of workingCars||fleet)if(c.intercity)busy[c.crossing||0]++;
 const away=sumValues(busy.filter((_,i)=>!isExpress(i)))>=Math.max(3,state.cars*borderShare()/100);
 return ways.filter(i=>isExpress(i)?busy[i]<6:!away&&busy[i]<street);
}
// Pick a district over there, then a curb in it, then the street to take.
function farGoal(c,ways,origin,attempt){
 const goals=new Map();
 for(const i of ways)farSide(i)?.steps.forEach((n,z)=>{
   const to=crossings[i].to,key=farZoneKey(to,z),steps=hops[origin][crossings[i].zone]+n+1;
   if(!(goals.get(key)?.steps<=steps))goals.set(key,{to,z,steps});
 });
 if(!goals.size)return null;
 const time=marketTime(),options=[...goals.values()].map(g=>{
   const {landmarks,demand}=cityList[g.to],all=landmarks.filter(v=>built[g.to].stops[v[0]].zone===g.z),targets=all.filter(v=>v[2].includes(time));
   // Every try looks closer to home, in case the battery is short.
   return {...g,targets,weight:(.6+demand[g.z]/32)*(targets.length?2:1)/(1+g.steps)**(1+attempt/2)};
 });
 const {to,z,targets}=chooseArea(options),place=targets.length&&Math.random()<.7?pick(targets):null;
 const stop=place?.[0]??pick(built[to].districts[z].stationIds),[dx,dy]=cityOffset(cityList[to]);
 const [ax,ay]=stops[c.pickup].point,[bx,by]=built[to].stops[stop].point;
 let best=Infinity,way;
 for(const i of ways){
   const x=crossings[i],side=farSide(i);
   if(x.to!==to||side?.steps[z]==null)continue;
   const [gx,gy]=stops[x.gateway].point,[fx,fy]=side.point;
   const meters=Math.hypot(gx-ax,gy-ay)+x.out.len+Math.hypot(bx+dx-fx,by+dy-fy);
   if(meters<best){best=meters;way=i}
 }
 return {way,stop,place:place?.[1]||''};
}
function bookCrossing(c,i,goal){
 const x=crossings[i],ids=roadPath(c.pickup,x.gateway);
 let back=0;
 if(goal){
   const out=farPath(i,goal.stop),home=farPath(i,goal.stop,true);
   if(!out||!home)return false;
   for(const id of home)back+=built[x.to].streets[id].meters;
   c.far=goal.stop;c.farIds=out;c.farBack=back;
 }
 if(!ids)return false;
 c.crossing=i;c.drop=x.exchange;c.kind=5;c.place=goal?.place||'';
 measureJourney(c,ids,1);
 return safeJourney(c);
}
function planCrossing(c){
 const origin=stops[c.pickup].zone,ways=openWays(origin);
 if(!ways.length)return false;
 // One rider in five at the border, and fewer further away from it.
 const steps=Math.min(...ways.map(i=>hops[origin][crossings[i].zone]));
 if(Math.random()>=Math.max(.05,.2*.8**steps))return false;
 const free=freeWays(ways),forget=()=>{c.crossing=c.far=c.farIds=c.farBack=undefined;c.place=''};
 // The express goes first, because it is researched and pays the most.
 if(isExpress(free[0])){if(bookCrossing(c,free[0]))return true;forget()}
 const streets=free.filter(i=>!isExpress(i));
 for(let attempt=0;attempt<4;attempt++){
   const goal=farGoal(c,streets,origin,attempt);
   if(!goal)break;
   if(bookCrossing(c,goal.way,goal))return true;
   forget();
 }
 // Without the charge for more, or before the next city has loaded, cross
 // the street and no further.
 const near=streets.filter(i=>crossings[i].zone===origin);
 if(near.length&&bookCrossing(c,pick(near)))return true;
 forget();
 return false;
}
// The other city stays managed. The gateway reservation includes a second
// rider back, with enough charge for both legs and a local charger.
function returnShuttle(c){
 const i=c.crossing||0,x=crossings[i],{far}=c;
 clearJourney(c);
 Object.assign(c,{crossing:i,from:x.exchange,pickup:x.exchange,drop:x.gateway,p:0,emptyMiles:0,
   power:null,station:null,kind:5,rider:pick(riders),needsRoute:true,period:0});
 if(far!=null){c.far=far;rejoinFar(c)}
 // Take the rider past the border too, if the charge allows it.
 for(let n=0;n<4&&c.far!=null;n++){
   const {groups,available,time}=destinationMarket(x.zone),{z,targets}=chooseArea(groups[pick(available)]);
   const place=targets.length&&Math.random()<(time==='h'?.16:.7)?pick(targets):null,drop=place?.[0]??pick(districts[z].stationIds);
   const ids=drop!==x.gateway&&roadPath(x.gateway,drop);
   if(!ids)continue;
   c.drop=drop;c.place=place?.[1]||'';measureJourney(c,ids,2);
   if(safeJourney(c)){quote(c);schedule(c);return}
 }
 c.drop=x.gateway;c.place='';
 measureJourney(c,[],2);quote(c);schedule(c);
}
// Find the way through the next city again. Saves hold only the curb.
function rejoinFar(c){
 if(c.far==null)return;
 c.farIds=built[crossingOf(c).to]?.stops[c.far]&&farPath(c.crossing||0,c.far,c.intercity===2||isExchange(c.pickup));
 if(!c.farIds){c.far=c.farIds=c.farBack=undefined}
}
// Cars out there need the streets they are on before they return to the map.
function loadFarSides(c,branch){
 const list=waysOut(c);
 const cities=new Set((branch?.trips||[]).map(openCar).flatMap(t=>t?.far==null?[]:[list[t.crossing||0]?.to]));
 return Promise.all([...cities].filter(to=>cityList[to]).map(to=>loadWorld(cityList[to]).catch(()=>{})));
}
// With a street open over the border, the map goes on into the next city.
// The first picture leaves it out, to open sooner.
let nextDoor=[],nextDoorKey='',opening=true;
function groundBeyond(){
 const near=metroOn()||opening?[]:cityList.filter(c=>c!==city()&&built[c.id]&&crossings.some((x,i)=>x.to===c.id&&crossingOpen(i)));
 const key=city().id+'|'+near.map(c=>c.id+':'+state.others[c.id].zones).join('|');
 if(key!==nextDoorKey){
   nextDoorKey=key;for(const n of nextDoor)n.el.remove();
   nextDoor=near.map(c=>({...cityGround(c,built[c.id]),el:cityMarker(c,true)}));
   $('districts').append(...nextDoor.map(n=>n.el));
   if(nextDoor.length)loadRegion();
 }
 for(const n of metroCities)if(!metroOn())n.el.hidden=true;
 return metroOn()?metroCities:nextDoor;
}
