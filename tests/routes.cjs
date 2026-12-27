// Event Shuttles, Border Lanes and Airport Fleet: upgrades that send cars places.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// A busy Denver company. Every car always finds a rider.
const company=async([cars,levels={},zones=81])=>{
 state.paused=true;state.balance=1e12;state.rides=50000;state.milestone=99;state.rank=9;state.goals={done:cityGoals.flatMap((_,k)=>k<3?[k]:[]),parts:{}};
 state.levels=upgrades.map((u,i)=>i>42?0:u[2]);Object.assign(state.levels,levels);
 state.zones=[...Array(zones).keys()];state.depots=[{zone:0,tier:4}];for(const z of state.zones)state.ports[z]=6;
 initDemand();planStreets();planCharging();deployCars(cars-fleet.length,1);
};
const next=()=>{state.others={};for(const id of [1,5,6,7]){const b=state.others[id]={...initial(id),zones:cityList[id].neighbors.map((_,i)=>i)};for(const k of ['balance','earned','rides','levels','milestone'])delete b[k]}return Promise.all([1,5,6,7].map(id=>loadWorld(cityList[id]))).then(()=>{})};
const noon=(day,h)=>{state.clock=360*7+((day-3+7)%7)*360+(h-9)*15+.01;if(weekday()!==day||hour()!==h)throw Error('Clock')};
const setup=p=>p.evaluate(f=>{window.at=eval(f)},'('+noon+')');
const checks={
 async 'with Event Shuttles cars leave a crowd with more riders'({ev,p}){
  await ev(company,[60]);await setup(p);
  const ride=()=>ev(()=>{at(5,16);const place=spots().list.find(p=>p.name==='Cherry Creek Shopping Center'),z=place.zone,out=[];
   for(let n=0;n<40;n++){state.queue[z]=50;const c=fleet[n%20];Object.assign(c,{battery:1,waiting:false,power:null,p:0,justMoved:true});delete c.call;requestRide(c,place.curbs[0]);
    if(c.pickup===place.curbs[0]&&!c.intercity&&!c.waiting&&!c.power&&!c.call)out.push([c.pool?.extra||0,c.pool?.fraction,50-state.queue[z],c.fare/passengerFare(c,c.miles,true,stops[c.drop].zone!==z,z)])}
   return out});
  assert.ok((await ride()).every(([extra,at])=>extra<2&&at!==0));
  for(const n of [1,3]){await ev(n=>{state.levels[43]=n},n);const list=await ride();assert.ok(list.length>15,'Only '+list.length+' left from the curb');
   for(const [extra,at,gone,pay] of list){assert.deepEqual([extra,at,gone],[1+n,0,2+n]);assert.ok(Math.abs(pay-2-n)<.1,'Pays '+pay)}}
  // The usual rides start again once the crowd is gone.
  assert.equal(await ev(()=>{at(5,6);return crowdHere(spots().list.find(p=>p.name==='Cherry Creek Shopping Center').curbs[0])}),false);
 },
 async 'idle cars set off before a crowd leaves, but only a few'({ev,p}){
  await ev(company,[80]);await setup(p);
  const go=()=>ev(()=>{const z=1,place=spots().list.find(p=>p.name==='Ball Arena'),day=place.games[0][0],end=place.games[0][1]+3;at(day,end-1);shuttles={at:null};
   let sent=0;for(const c of fleet){Object.assign(c,{battery:1,waiting:true,power:null,p:0,justMoved:false,from:districts[z].stationIds[0],drop:districts[z].stationIds[0]})}
   for(const c of fleet)if(sendShuttle(c,c.drop,true)&&place.curbs.includes(c.drop)&&c.power==='moving')sent++;return sent});
  assert.equal(await go(),0);await ev(()=>{state.levels[43]=1});assert.equal(await go(),3);
  await ev(()=>{state.autoMoves=false});assert.equal(await go(),0);
 },
 async 'twice as many visitors ride with Event Shuttles, and it pays'({ev}){
  await ev(company,[250]);
  const r=await ev(()=>{const run=n=>{state.levels[43]=n;for(let i=0;i<60;i++)advance(1,false);const start=structuredClone(state.reports[0]),clock=state.clock;const sum=()=>{let places=0,fares=0;for(const d of state.reports){places+=Object.values(d.places||{}).reduce((n,v)=>n+v[0],0);fares+=d.fares}return [places,fares]};const was=sum();for(let i=0;i<360;i++)advance(1,false);const now=sum();return now.map((v,i)=>v-was[i])};const a=run(0),b=run(3);return [b[0]/a[0],b[1]/a[1]]});
  assert.ok(r[0]>1.4,'Visitors '+r[0]);assert.ok(r[1]>.98,'Fares '+r[1]);
 },
 async 'Border Lanes lets more cars cross and pays more for it'({ev}){
  await ev(next);await ev(company,[200]);
  const see=n=>ev(n=>{state.levels[44]=n;let most=0;for(let i=0;i<240;i++){advance(1,false);most=Math.max(most,fleet.filter(c=>c.intercity&&!isExpress(c.crossing||0)).length)}
   const c=fleet.find(c=>c.intercity===1&&!isExpress(c.crossing||0)&&!c.corporate);quote(c);return [most,c.fullFare/passengerFare(c,c.miles,c.busy,true,stops[c.pickup].zone)]},n);
  const usual=await see(0),more=await see(4);
  assert.ok(usual[0]<=31&&more[0]>50&&more[0]<=71,usual[0]+' then '+more[0]);
  assert.ok(Math.abs(usual[1]-1)<.01&&Math.abs(more[1]-2)<.01,usual[1]+' then '+more[1]);
 },
 async 'Airport Fleet puts more cars on the route'({ev}){
  await ev(company,[250]);
  assert.deepEqual(await ev(()=>[0,1,4].map(n=>{state.levels[45]=n;return [4,40,120,250,2000].map(airportCars)})),[[1,2,5,10,10],[1,5,8,13,13],[1,10,17,22,22]]);
  const see=n=>ev(n=>{state.levels[45]=n;for(let i=0;i<90;i++)advance(1,false);let sum=0,top=0;for(let i=0;i<180;i++){advance(1,false);const on=fleet.filter(c=>c.airport).length;sum+=on;top=Math.max(top,on)}const c=fleet.find(c=>c.airport);express(c,33,false);return [sum/180,top,c.fare]},n);
  const usual=await see(0),more=await see(4);
  assert.ok(more[0]>2*usual[0]&&more[1]<=22,usual+' then '+more);assert.ok(more[2]>1.2*usual[2],'Fares '+usual[2]+' then '+more[2]);
 },
 async 'the four upgrades have their place on the pages'({ev,p}){
  await ev(company,[20]);
  for(const [id,name,first] of [[43,'Event Shuttles','Up to 2 riders'],[44,'Border Lanes','15% of cars'],[45,'Airport Fleet','10 cars'],[46,'Research Queue','None']]){
   await ev(id=>act('pick-'+id),id);const text=await p.locator('#panel .foot.card').innerText();assert.ok(text.includes(name)&&text.includes(first),text);
   const r=await ev(id=>{const was=state.balance,price=techPrice(id);act('level-'+id);return [level(id),was-state.balance===price,sheet.scrollWidth<=sheet.clientWidth+1]},id);assert.deepEqual(r,[1,true,true]);
  }
  assert.equal(await ev(()=>{const all=branches.flatMap(b=>b[2]);return all.length===upgrades.length&&new Set(all).size===all.length}),true);
  // Where a city has no border or airport, the page says where it helps.
  await ev(async()=>{(state.others??={})[8]={...initial(8)};for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[8][k];await switchCity(8)});
  for(const [id,text] of [[44,/Applies in Denver, Aurora, Boulder, Lakewood, Arvada, Westminster, Thornton, Centennial, Broomfield/],[45,/Applies in Denver/]]){await ev(id=>act('pick-'+id),id);assert.match(await p.locator('#panel .foot.card').innerText(),text)}
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),failures=[],only=process.argv[2]||'';
 const queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,8).join('\n  ').slice(0,600))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Upgrades that send cars places passed');
})();
