// Denver touches Aurora and Lakewood, and riders cross the shared borders.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/',cityList=require('./cityData.cjs')();
const asset=n=>require(path.join(__dirname,'../assets',n+'.json'));
const places=c=>asset(c.files[1]).flatMap((d,zone)=>d.stops.map(([pt,street])=>({pt,street,zone})));
// Meters from a point to the nearest edge of a shape.
const gap=([x,y],shape)=>Math.min(...shape.map(([ax,ay],i)=>{
 const [bx,by]=shape.at(i-1),dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(ax+t*dx-x,ay+t*dy-y);
}));
const data={
 'both cities list the same crossings'(){
  for(const c of cityList)for(const [i,x] of (c.crossings||[]).entries()){
   const far=cityList[x.to],shared=(a,b)=>a.crossings.filter(v=>v.to===b.id),back=shared(far,c)[shared(c,far).indexOf(x)],names=asset(far.files[1]).map(d=>d.name);
   assert.deepEqual([back.to,back.zone,back.farZone],[c.id,x.farZone,x.zone]);assert.equal(x.farName,names[x.farZone]);
   const here=places(c)[x.gateway],there=places(far)[back.gateway];
   assert.equal(here.zone,x.zone);assert.equal(x.street,there.street);
   const [out,home]=asset(c.files[2])[1].slice((c.express?2:0)+2*i),shift=[(far.origin[1]-c.origin[1])*(c.degree||85650),(c.origin[0]-far.origin[0])*111100];
   assert.deepEqual(out[0],here.pt);assert.deepEqual(home.at(-1),here.pt);assert.deepEqual(out.at(-1),home[0]);
   assert.ok(Math.hypot(out.at(-1)[0]-there.pt[0]-shift[0],out.at(-1)[1]-there.pt[1]-shift[1])<3,c.name+' '+x.farName+' curb');
   for(const road of [out,home])for(let k=1;k<road.length;k++)assert.ok(Math.hypot(road[k][0]-road[k-1][0],road[k][1]-road[k-1][1])<700,'A jump in the road to '+x.farName);
  }
 },
 'Mesa begins where Phoenix ends'(){
  const [west,east]=[12,23].map(id=>cityList[id]),phoenix=asset(west.files[1]),mesa=asset(east.files[1]).map(d=>d.shape.map(([x,y])=>[x+(east.origin[1]-west.origin[1])*east.degree,y+(west.origin[0]-east.origin[0])*111100]));
  assert.equal(west.degree,east.degree);
  assert.deepEqual(east.crossings.map(x=>asset(east.files[1])[x.zone].name),['Riverview','Asian District','Daumler Park','Ehrhardt Park']);
  for(const {zone,farZone,farName} of west.crossings){
   const touching=mesa[farZone].filter(p=>gap(p,phoenix[zone].shape)<3).length+phoenix[zone].shape.filter(p=>gap(p,mesa[farZone])<3).length;
   assert.ok(touching>1,phoenix[zone].name+' does not touch '+farName);
  }
 },
 'districts meet along the city border'(){
  const [denver,aurora]=cityList,west=asset(denver.files[1]);
  const moved=c=>asset(c.files[1]).map(d=>d.shape.map(([x,y])=>[x+(c.origin[1]-denver.origin[1])*85650,y+(denver.origin[0]-c.origin[0])*111100]));
  for(const {to,zone,farZone,farName} of denver.crossings){
   const theirs=moved(cityList[to])[farZone],touching=theirs.filter(p=>gap(p,west[zone].shape)<3).length+west[zone].shape.filter(p=>gap(p,theirs)<3).length;
   assert.ok(touching>1,west[zone].name+' does not touch '+farName);
  }
  const east=moved(aurora);
  // Walk down the west side of Aurora. Every step belongs to a Denver district.
  const inside=([x,y],s)=>s.reduce((on,[ax,ay],i)=>{const [bx,by]=s.at(i-1);return (ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax?!on:on},false);
  for(let y=-500;y<5050;y+=50){
   let x=7000;while(!east.some(s=>inside([x,y+.5],s))&&x<12000){assert.ok(west.some(d=>inside([x,y+.5],d.shape)||gap([x,y+.5],d.shape)<4),'Nobody covers '+x+','+y);x+=25}
  }
  // The same from Denver into Lakewood, along Colfax, Alameda, Jewell and Hampden.
  const all=[...west.map(d=>d.shape),...moved(cityList[5])];
  for(const y of [500,3900,6500,8500,10600])for(let x=-13000;x<-3500;x+=25)assert.ok(all.some(s=>inside([x+.5,y+.5],s)||gap([x,y],s)<30),'Nobody covers '+x+','+y);
  // Arvada fills the ground between the two, down to 32nd Avenue and over to Sheridan.
  const corner=[...all,...moved(cityList[6])],boxes=new Map(),boxOf=s=>boxes.get(s)||boxes.set(s,[0,1].flatMap(k=>[Math.min(...s.map(p=>p[k]))-30,Math.max(...s.map(p=>p[k]))+30])).get(s);
  const covered=(x,y)=>{const close=corner.filter(s=>{const [l,r,t,b]=boxOf(s);return x>=l&&x<=r&&y>=t&&y<=b});return close.some(s=>inside([x+.5,y+.5],s))||close.some(s=>gap([x,y],s)<30)};
  for(const y of [-5400,-4300,-3000,-2100])for(let x=-13800;x<-4400;x+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  for(const x of [-12600,-10600,-8600,-6200])for(let y=-9000;y<3000;y+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  // Westminster goes on to the north, from Standley Lake over to I-25.
  corner.push(...moved(cityList[7]));
  for(const x of [-12600,-10000,-7500,-5500,-3500,-1000,-100])for(let y=x<-11500?-14600:x<-6500?-17000:-18600;y<0;y+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  // Thornton begins where Westminster ends, along I-25.
  corner.push(...moved(cityList[9]));
  for(const y of [-23000,-20000,-17000,-14000,-11500])for(let x=-800;x<3000;x+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  // Centennial lies along the south side of Denver and Aurora.
  corner.push(...moved(cityList[10]),...moved(aurora));
  for(const x of [-2000,0,2500,4500,6500,8000,9600,12500])for(let y=8000;y<19800;y+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  for(const x of [16500,18000,20000])for(let y=8000;y<18000;y+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  // Broomfield joins Boulder, Westminster and Thornton.
  corner.push(...moved(cityList[11]),...moved(cityList[2]));
  for(const x of [-10000,-7500,-5500,-3500,-1000])for(let y=x<-1000?-29500:-28900;y<-14000;y+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  for(const y of [-27000,-26000,-25000])for(let x=-12000;x<(y<-25000?1300:3000);x+=25)assert.ok(covered(x,y),'Nobody covers '+x+','+y);
  for(let x=-24000;x<-10000;x+=25)assert.ok(covered(x,-28600),'Nobody covers '+x);
 }
};
const company=()=>{
 Math.random=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))(39476);
 state.paused=true;state.rides=1200;state.milestone=5;state.balance=2e5;state.zones=[0,1,3,8,19,44,49];state.levels[20]=0;state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(18,0);
 const b={...initial(1),cars:9,startingCars:1,zones:[0,1],dividend:640,ports:{0:4,1:2}};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};save();
};
// Plan many rides at the open crossings and see where they end up.
const riders=async([next,zones])=>{
 state.paused=true;for(const id of next)await loadWorld(cityList[id]);state.zones=zones;initDemand();planCharging();const cities={},wrong=[],ways=crossings.filter((_,i)=>crossingOpen(i));
 for(let n=0;n<9000;n++){
  const from=ways[n%ways.length].gateway,t={from,pickup:from,emptyMiles:0,model:2,battery:1};
  if(!planJourney(t)||!t.intercity)continue;
  const x=crossingOf(t),name=cityList[x.to].name;cities[name]=(cities[name]||0)+1;
  if(!branchOf(x.to).zones.includes(built[x.to].stops[t.far]?.zone))wrong.push(name);
 }
 return {cities,wrong,open:crossings.filter((_,i)=>crossingOpen(i)).map(x=>x.farName)};
};
const checks={
 async 'owning both sides opens a crossing, without research'({ev}){
  await ev(company);
  assert.deepEqual(await ev(()=>crossings.map((_,i)=>crossingOpen(i))),[false,false,true,...Array(62).fill(false)]);
  await ev(()=>{state.zones.push(50,48)});
  assert.deepEqual(await ev(()=>crossings.map((_,i)=>crossingOpen(i))),[false,true,true,true,true,...Array(60).fill(false)]);
  // A district added later joins its own street, and leaves the others alone.
  await ev(()=>{state.others[1].zones.push(10)});
  assert.deepEqual(await ev(()=>crossings.flatMap((x,i)=>crossingOpen(i)?[x.farName]:[])),['Northwest Aurora','Northwest Aurora','Northwest Aurora','Delmar Parkway','Morris Heights']);
  await ev(()=>{state.others={}});
  assert.equal(await ev(()=>crossings.some((_,i)=>crossingOpen(i))),false);
 },
 async 'a rider crosses, survives a reload, and another rides back'({ev,reload}){
  await ev(company);
  const trip=await ev(()=>{
   const c=fleet[0],x=crossings[2];
   for(let n=0;n<200&&!c.intercity;n++){state.queue[49]=15;requestRide(c,x.gateway)}
   connect(c);if(c.crossing)save();
   return {way:c.intercity,to:stopZone(c.drop),name:byName(stopZone(c.drop)),crossing:c.crossing,off:Math.abs(c.miles-c.ride.len/mile),plain:c.miles<4,end:c.ride.points.at(-1),want:x.out.points.at(-1),safe:safeJourney(c)};
  });
  assert.deepEqual([trip.way,trip.to,trip.name,trip.crossing,trip.safe],[1,-4,'Northwest Aurora',2,true]);assert.ok(trip.off<1e-7&&trip.plain);assert.deepEqual(trip.end,trip.want);
  await reload();
  const back=await ev(()=>{
   const c=fleet[0],x=crossings[2],was=[c.intercity,c.crossing,c.drop===x.exchange];
   for(let i=0;i<300&&c.intercity===1;i++)advance(1,false);
   const mid=[c.intercity,c.crossing,c.pickup===x.exchange,c.drop===x.gateway];
   save();return {was,mid};
  });
  assert.deepEqual(back,{was:[1,2,true],mid:[2,2,true,true]});
  await reload();
  const done=await ev(()=>{
   const c=fleet[0];for(let i=0;i<300&&c.intercity===2;i++)advance(1,false);
   const d=currentDay();return {left:c.intercity===2,battery:c.battery>0,trips:d.journeys[5],there:d.destinations[-4]};
  });
  assert.equal(done.left,false);assert.ok(done.battery&&done.trips>=2&&done.there>=1,JSON.stringify(done));
 },
 async 'a downtown rider goes deep into the next city, and the car brings one back'({ev,reload}){
  await ev(company);
  const go=await ev(async()=>{
   state.others[1].zones=[0,1,2,3,6,8];await loadWorld(cityList[1]);
   const seen=new Set();let c;
   for(let n=0;n<4000&&seen.size<4;n++){
     const t={from:10,pickup:10,emptyMiles:0,model:2,battery:1};
     if(planJourney(t)&&t.intercity){seen.add(stopZone(t.drop,t));c=t}
   }
   const names=[...seen].map(z=>byName(z)),all=built[1].districts.map(d=>d.name);
   // Put one such ride on a real car.
   const car=fleet[0];car.model=2;car.battery=1;
   for(let n=0;n<4000&&!(car.intercity&&built[1].stops[car.far]?.zone===6);n++){for(const z of state.zones)state.queue[z]=15;car.battery=1;requestRide(car,10)}
   connect(car);car.p=.6;locateCar(car);save();
   const s=built[1].stops[car.far],[dx,dy]=cityOffset(cityList[1]);
   show('dispatch');$('inspect').value='0';refreshTicket();const ticket=$('destination').textContent+' · '+$('curb-end').textContent;sheet.close();
   return {names,known:names.every(n=>all.includes(n)),from:stops[car.pickup].zone,off:Math.abs(car.miles-car.ride.len/mile),end:car.ride.points.at(-1).map((v,i)=>v-s.point[i]-[dx,dy][i]),
     jump:Math.max(...car.ride.steps.map(q=>q.d)),safe:safeJourney(car),far:car.far,miles:car.miles,ticket,street:s.street,area:all[6],fare:car.fare};
  });
  assert.ok(go.names.length>=4&&go.known,'Goes to '+go.names);
  assert.ok(go.off<.01,'Miles differ by '+go.off);assert.ok(go.end.every(v=>Math.abs(v)<1),'Ends at '+go.end);assert.ok(go.jump<1500,'A jump of '+go.jump);
  assert.ok(go.safe&&go.miles>6);assert.ok(go.ticket.startsWith(go.area)&&go.ticket.endsWith(go.street),go.ticket);
  await reload();
  const back=await ev(()=>{
   const c=fleet[0],was=[c.far,c.fare,+c.p.toFixed(1),c.intercity,Math.abs(c.miles-c.ride.len/mile)<.01],end=c.ride.points.at(-1);
   for(let i=0;i<900&&c.intercity===1;i++)advance(1,false);
   connect(c);const start=c.ride.points[0],drop=c.drop,home=stops[drop].point,last=c.ride.points.at(-1);
   const mid=[c.intercity,c.fare>0,Math.hypot(start[0]-end[0],start[1]-end[1])<1,Math.hypot(home[0]-last[0],home[1]-last[1])<1,Math.abs(c.miles-c.ride.len/mile)<.01];save();
   return {was,mid,drop};
  });
  assert.deepEqual(back.was,[go.far,go.fare,.6,1,true]);assert.deepEqual(back.mid,[2,true,true,true,true]);
  await reload();
  const done=await ev(()=>{
   const c=fleet[0],drop=c.drop;let low=1;
   for(let i=0;i<900&&c.intercity===2;i++){advance(1,false);low=Math.min(low,c.battery)}
   return {drop,left:c.intercity===2,low,far:c.far,there:Object.keys(currentDay().destinations).map(z=>byName(z))};
  });
  assert.equal(done.drop,back.drop);assert.equal(done.left,false);assert.ok(done.low>0,'Ran flat');assert.ok(done.there.includes(go.area),''+done.there);
 },
 async 'a trip survives when the next city cannot load'({ev,p,reload}){
  await ev(company);
  await ev(async()=>{
   await loadWorld(cityList[1]);const c=fleet[0];
   for(let n=0;n<4000&&c.far==null;n++){for(const z of state.zones)state.queue[z]=15;c.model=2;c.battery=1;requestRide(c,10)}
   connect(c);save();
  });
  await ev(()=>caches.delete('glide-maps'));await p.route('**/aurora*.json',r=>r.abort());await reload();
  const r=await ev(()=>{
   const c=fleet[0],x=crossingOf(c),was=[c.far??null,c.intercity,c.ride.points.at(-1).join()===x.out.points.at(-1).join(),c.fare>0];
   for(let i=0;i<900&&c.intercity;i++)advance(1,false);
   return {was,home:!c.intercity,battery:c.battery>0};
  });
  assert.deepEqual(r,{was:[null,1,true,true],home:true,battery:true});
 },
 async 'only connected districts take part'({ev}){
  await ev(company);
  const r=await ev(async()=>{
   await loadWorld(cityList[1]);
   const goes=pickup=>{const out=new Set();for(let n=0;n<3000;n++){const t={from:pickup,pickup,emptyMiles:0,model:2,battery:1};planStreets();if(planJourney(t)&&t.intercity)out.add(byName(stopZone(t.drop,t)))}return [...out].sort()};
   // Sable Ridge is owned, but nothing links it to the border yet.
   state.others[1].zones=[0,1,7];const island=goes(10);
   state.zones=state.zones.filter(z=>z!==19);planStreets();const cut=goes(10);
   state.zones.push(19);state.others={};planStreets();const alone=goes(10);
   return {island,cut,alone,names:built[1].districts.slice(0,2).map(d=>d.name).sort()};
  });
  assert.deepEqual(r.island,r.names);assert.deepEqual(r.cut,[]);assert.deepEqual(r.alone,[]);
 },
 async 'riders keep crossing on their own, a few at a time'({ev,p}){
  await ev(company);await p.waitForFunction(()=>built[1]); // rides over wait for the next city's map
  const r=await ev(()=>{
   let most=0;
   for(let i=0;i<720;i++){advance(1,false);most=Math.max(most,fleet.filter(c=>c.intercity).length)}
   return {most,trips:state.reports.reduce((n,d)=>n+(d.journeys?.[5]||0),0),all:state.reports.reduce((n,d)=>n+sumValues(d.journeys||{}),0)};
  });
  assert.ok(r.trips>=4,'Only '+r.trips+' of '+r.all+' trips crossed');assert.ok(r.most<=3,'At once: '+r.most);
 },
 async 'it works from Aurora too'({ev,p,reload}){
  await ev(company);
  await ev(()=>switchCity(1));
  const r=await ev(()=>{
   state.paused=true;for(const v of fleet)v.intercity=0;const c=fleet[0],i=crossings.findIndex((_,i)=>crossingOpen(i));
   for(let n=0;n<200&&!c.intercity;n++){state.queue[0]=15;requestRide(c,crossings[i].gateway)}
   return [cityName(),i,crossings[c.crossing].farName];
  });
  assert.deepEqual(r,['Aurora',2,'Yosemite']);
  // Riders in Aurora reach downtown Denver as well.
  assert.ok(await ev(()=>{for(let n=0;n<4000;n++){const t={from:5,pickup:5,emptyMiles:0,model:2,battery:1};if(planJourney(t)&&t.intercity&&byName(stopZone(t.drop,t))===built[0].districts[0].name)return true}return false}),'Nobody goes downtown');
 },
 async 'Denver rides go to both neighbors'({ev}){
  await ev(company);
  const r=await ev(async()=>{
   state.others[5]={...structuredClone(state.others[1]),city:5,zones:[0,1,3,4]};state.zones.push(4,7,10,25,24);initDemand();planCharging();
   await Promise.all([1,5].map(id=>loadWorld(cityList[id])));planStreets();
   const cities={},wrong=[];
   for(let n=0;n<9000;n++){
    const t={from:10,pickup:10,emptyMiles:0,model:2,battery:1};
    if(!planJourney(t)||!t.intercity)continue;
    const x=crossingOf(t),name=cityList[x.to].name;cities[name]=(cities[name]||0)+1;
    if(built[x.to].stops[t.far]?.zone==null||!state.others[x.to].zones.includes(built[x.to].stops[t.far].zone))wrong.push(name);
   }
   show('district-24');const page=$('panel').innerText;
   return {cities,wrong,page};
  });
  assert.ok(r.cities.Aurora>5&&r.cities.Lakewood>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
 },
 async 'Lakewood riders cross into Denver at the usual fare, with no express'({ev,reload}){
  await ev(company);
  await ev(()=>{state.others[5]={...structuredClone(state.others[1]),city:5,zones:[0,3]};state.zones.push(10,24);initDemand();return switchCity(5)});
  // The first street on Lakewood's list is number 0, which is the express elsewhere.
  const go=await ev(()=>{
   state.paused=true;const c=fleet[0],open=crossings.map((_,i)=>crossingOpen(i));for(const v of fleet)v.intercity=0;
   for(let n=0;n<4000&&!(c.intercity&&!c.crossing&&c.far!=null&&!c.corporate&&!c.pool);n++){state.queue[0]=15;c.model=2;c.battery=1;requestRide(c,crossings[0].gateway)}
   connect(c);save();const x=crossingOf(c),s=built[0].stops[c.far],[dx,dy]=cityOffset(cityList[0]);
   return {open:open.map((o,i)=>o?i:-1).filter(i=>i>=0),to:x.farName,way:c.crossing,zone:stopZone(c.drop,c)<=-1000,usual:c.fullFare/passengerFare(c,c.miles,c.busy,true,0),end:c.ride.points.at(-1).map((v,i)=>Math.round((v-s.point[i]-[dx,dy][i])/4)),off:Math.abs(c.miles-c.ride.len/mile),far:c.far,express:intercityOpen(),level:level(34)};
  });
  assert.deepEqual([go.open,go.to,go.way,go.zone,go.usual,go.end.map(Math.abs)],[[0,2],'Westwood',0,true,1,[0,0]],JSON.stringify(go));assert.ok(go.off<.01);
  await reload();
  const back=await ev(()=>{
   const c=fleet[0],was=[c.far,c.intercity,crossingOf(c).farName];
   for(let i=0;i<900&&c.intercity===1;i++)advance(1,false);const mid=c.intercity;
   for(let i=0;i<900&&c.intercity;i++)advance(1,false);
   for(const p of ['dispatch','expand','district-0','stats','company'])act(p);act('close');drawMap();
   return {was,mid,home:!c.intercity,battery:c.battery>0,rides:state.reports.reduce((n,d)=>n+(d.journeys?.[5]||0),0)};
  });
  assert.deepEqual([back.was,back.mid,back.home,back.battery],[[go.far,1,'Westwood'],2,true,true]);assert.ok(back.rides>=2);
 },
 async 'Arvada riders cross into Lakewood and Denver'({ev}){
  await ev(company);
  await ev(()=>{state.others[5]={...structuredClone(state.others[1]),city:5,zones:[6,8]};state.others[6]={...structuredClone(state.others[1]),city:6,zones:[8,15,19],ports:{8:4,15:4}};state.zones.push(12,13);initDemand();return switchCity(6)});
  const r=await ev(riders,[[0,5],[8,9,15,19]]);
  assert.deepEqual(r.open,['Edgewater','Crown Hill','Berkeley','West Highland']);assert.ok(r.cities.Denver>5&&r.cities.Lakewood>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
 },
 async 'Westminster riders cross into Arvada and Denver'({ev}){
  await ev(company);
  await ev(()=>{state.others[6]={...structuredClone(state.others[1]),city:6,zones:[18,28]};state.others[7]={...structuredClone(state.others[1]),city:7,zones:[16,43,0],ports:{16:4,43:4}};state.zones.push(30);initDemand();return switchCity(7)});
  const r=await ev(riders,[[0,6],[0,14,16,43]]);
  assert.deepEqual(r.open,['Tennyson Knolls','Tennyson Knolls','Lake Arbor','Lake Arbor','Regis']);assert.ok(r.cities.Denver>5&&r.cities.Arvada>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
 },
 async 'Thornton and Westminster riders cross I-25'({ev}){
  await ev(company);
  await ev(()=>{state.others[7]={...structuredClone(state.others[1]),city:7,zones:[31,56],ports:{31:4,56:4}};state.others[9]={...structuredClone(state.others[1]),city:9,zones:[16,14,24],ports:{16:4,24:4}};return switchCity(9)});
  let r=await ev(riders,[[7],[14,16,24]]);
  assert.deepEqual(r.open,['Westbury','Timber Lake']);assert.deepEqual(Object.keys(r.cities),['Westminster']);assert.ok(r.cities.Westminster>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
  await ev(()=>switchCity(7));r=await ev(riders,[[9],[31,56]]);
  assert.deepEqual(r.open,['Webster Lake','Carr']);assert.ok(r.cities.Thornton>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
 },
 async 'Centennial riders cross into Denver and Aurora'({ev}){
  await ev(company);
  await ev(()=>{state.others[1].zones=[18,24,41];state.others[1].ports={18:4,24:4,41:4};state.others[10]={...structuredClone(state.others[1]),city:10,zones:[18,36,43,68,71],ports:{18:4,36:4,43:4,68:4,71:4}};state.zones.push(62,70);initDemand();return switchCity(10)});
  let r=await ev(riders,[[0,1],[18,36,43,68,71]]);
  assert.deepEqual(r.open,['Rosedale','Denver Tech Center','Heather Gardens','Sagebrush','Copperleaf']);assert.ok(r.cities.Denver>5&&r.cities.Aurora>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
  await ev(()=>switchCity(1));r=await ev(riders,[[10],[18,24,41]]);
  assert.deepEqual(r.open,['Cherry Creek Reservoir','Piney Creek','Park View']);assert.ok(r.cities.Centennial>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
 },
 async 'Broomfield riders cross into Boulder, Westminster and Thornton'({ev}){
  await ev(company);
  await ev(()=>{const b=state.others[1];for(const [id,zones,ports] of [[2,[15],{15:4}],[7,[27,28],{27:4,28:4}],[9,[47,50],{47:4,50:4}],[11,[13,14,30,78,79],{13:4,14:4,30:4,78:4,79:4}]])state.others[id]={...structuredClone(b),city:id,zones,ports};return switchCity(11).then(()=>{fleet=[]})});
  let r=await ev(riders,[[2,7,9],[13,14,30,78,79]]);
  assert.deepEqual(r.open,['Cherryvale','Cherryvale','Greenway Park','Walnut Creek','The Grove','Quail Valley']);assert.ok(['Boulder','Westminster','Thornton'].every(c=>r.cities[c]>5),JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
  for(const [id,zones,open] of [[2,[15],['Legion Park','Baseline Reservoir']],[9,[47,50],['Grant Street','Grant Street']]]){
   await ev(id=>switchCity(id).then(()=>{fleet=[]}),id);r=await ev(riders,[[11],zones]);
   assert.deepEqual(r.open,open);assert.ok(r.cities.Broomfield>5,JSON.stringify(r.cities));assert.deepEqual(r.wrong,[]);
  }
 },
 async 'district pages name the districts across the border'({ev,p}){
  await ev(company);
  const page=async a=>{await ev(a=>act(a),a);return p.locator('#panel').innerText()};
  assert.match(await page('district-49'),/Rides to\s+Aurora$/);assert.match(await page('district-0'),/Rides to\s+Aurora$/);
  await ev(()=>{state.zones.push(48)});
  assert.match(await page('district-48'),/Rides to\s+Aurora, Fitzsimons \(closed\), Morris Heights \(closed\)/);
  assert.match(await page('zone-50'),/Rides to\s+Northwest Aurora, Delmar Parkway/);
  await ev(()=>{state.others={}});assert.doesNotMatch(await page('district-0'),/Rides to/);
 },
 async 'the Aurora label keeps clear of the districts beside it'({ev,p}){
  await ev(company);await ev(()=>{state.zones.push(48,50,45,43);for(const z of state.zones)state.ports[z]=2;initDemand();planCharging();save()});
  await p.locator('[data-action=metro]:visible').first().click();await p.waitForFunction(()=>metroCities.length);
  for(const [w,h] of [[390,844],[360,640],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth&&height===$('map').clientHeight);
   const r=await ev(()=>{recenter();const n=metroCities[0],a=n.el.querySelector('.place').getBoundingClientRect(),m=$('map').getBoundingClientRect(),dash=document.querySelector('.keys').getBoundingClientRect();
    const hit=[...document.querySelectorAll('.hub,#metro,#metro~button')].filter(e=>e.offsetParent).filter(e=>{const b=e.getBoundingClientRect();return a.left<b.right-3&&a.right>b.left+3&&a.top<b.bottom-3&&a.bottom>b.top+3}).map(e=>e.getAttribute('aria-label'));
    return {hit,shown:!n.el.hidden,free:a.bottom<=dash.top&&a.right<=m.right+1};
   });
   assert.deepEqual(r,{hit:[],shown:true,free:true},w+' x '+h);
  }
 },
 async 'the drawn map reaches past the border'({ev}){
  await ev(company);await ev(()=>{state.others={}});
  // Streets, not bare ground, in the strip east of the old edge.
  const r=await ev(()=>{const c=document.createElement('canvas').getContext('2d');c.lineWidth=12;let hits=0;for(let x=11600;x<12700;x+=10)for(const k of ['0','1','3'])if(c.isPointInStroke(nearPath(layers[k],[11e3,-1e3,13e3,1e3]),x,0))hits++;Object.assign(view,{x:12e3,y:0,k:.1,auto:false});drawMap();return {hits,end:city().east,right:view.x+width/2/view.k}});
  assert.ok(r.hits>3,'streets '+r.hits);assert.ok(r.right<=r.end+10,'The view ends with the map: '+r.right);
 },
 async 'the map goes on into a joined city'({ev}){
  await ev(company);
  const r=await ev(async()=>{
   await loadWorld(cityList[1]);const at=()=>{Object.assign(view,{x:3e4,y:3e3,k:.08,auto:false});drawMap();return view.x+width/2/view.k};
   const wide=at(),px=seeMap(width/2-150,height/2-150,300,300),shades=new Set();
   for(let i=0;i<px.length;i+=4)shades.add(px[i]+','+px[i+1]);
   state.others={};return {wide,shades:shades.size,alone:at(),end:city().east};
  });
  assert.ok(r.wide>18e3&&r.wide>=r.alone,'Ends at '+r.wide);assert.ok(r.shades>20,'Bare ground '+r.shades);assert.ok(r.alone<=r.end+10,'Alone '+r.alone);
 }
};
(async()=>{
 const failures=[],only=process.argv[2]||'';
 for(const [name,run] of Object.entries(data))if(name.includes(only))try{run()}catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,5).join('\n  '))}
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks).filter(([n])=>n.includes(only));
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,6).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Border crossings passed');
})();
