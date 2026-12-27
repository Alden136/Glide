// Upgrades: honest payback times, and an effect for every one.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=([zones,cars])=>{
 state.paused=true;state.rides=1e5;state.milestone=99;state.zones=zones==='all'?districts.map((_,i)=>i):zones;state.balance=5e8;state.depots.push({zone:0,tier:4});
 for(const z of state.zones)state.ports[z]=8;initDemand();planCharging();deployCars(cars-state.cars,1);advance(360,false,true);recenter();hud();save();
};
const few=[0,1,2],ten=[0,1,2,3,8,6,19,20,44,45];
const checks={
 async 'payback times do not depend on the time of day'({ev}){
  await ev(company,[ten,40]);
  const r=await ev(()=>{const at=state.clock,o={};for(const id of [0,4,5,6,13,26,27,29]){o[upgrades[id][0]]=[];for(let h=0;h<24;h+=3){state.clock=at+15*h;o[upgrades[id][0]].push(payback(id))}}state.clock=at;return o});
  for(const [name,times] of Object.entries(r)){
   if(times.every(t=>t===null))continue;
   assert.ok(times.every(t=>t>0)&&Math.max(...times)<=Math.min(...times)*1.1+1,name+': '+times);
  }
  assert.ok(r['Advanced Sensors'][0]>0&&r['Traffic Prediction'][0]>0&&r['Vehicle Communication'][0]>0,JSON.stringify(r));
 },
 async 'the best early buys are listed'({ev}){
  await ev(company,[few,8]);
  const r=await ev(()=>{state.levels[2]=state.levels[13]=1;lab().topics.push(15);return {share:payback(15),repeat:payback(30),listed:quickest().map(([i])=>i),text:estimate(15)}});
  assert.ok(r.share>0&&r.share<60,'Ride Sharing '+r.share);assert.ok(r.repeat>0,'Return Trip Matching');assert.ok(r.listed.includes(15),r.listed.join());assert.match(r.text,/Pays back in/);
 },
 async 'a fleet with spare cars is told to find riders'({ev}){
  await ev(company,[few,60]);const spare=await ev(()=>[25,26,29,0].map(i=>payback(i)));
  assert.ok(spare.slice(0,3).every(t=>t>0),'Spare: '+spare);assert.ok(!spare[3]||spare[3]>spare[1],'Spare: '+spare);
 },
 async 'a busy fleet is told to drive faster'({ev}){
  await ev(company,[ten,20]);const busy=await ev(()=>[25,26,29,0].map(i=>payback(i)));
  assert.ok(busy[3]>0&&busy.slice(0,3).every(t=>!t||t>busy[3]),'Busy: '+busy);
 },
 async 'working out payback changes nothing in the game'({ev}){
  await ev(company,[ten,40]);
  const r=await ev(()=>{const look=()=>JSON.stringify([state.clock,state.levels,state.queue,state.balance,streetKey,wholeDay,speedFactor(0),fleet.map(c=>[c.parts,c.miles,c.emptyMiles,c.pool,c.fare])]),a=look(),net=[links,trees,markets,hops];
   for(let i=0;i<upgrades.length;i++)estimate(i);quickest();return [look()===a,links===net[0]&&trees===net[1]&&markets===net[2]&&hops===net[3]]});
  assert.deepEqual(r,[true,true]);
 },
 async 'predictive dispatch and the fleet manager shorten pickups'({ev}){
  await ev(company,[ten,20]);
  const r=await ev(()=>{
   const c={...fleet.find(c=>c.parts&&!c.power&&!c.waiting&&!c.intercity),emptyMiles:1,pool:null,boardLevel:0},out=[];
   for(const [a,b] of [[0,0],[1,0],[1,1]]){state.levels[3]=a;state.levels[7]=b;schedule(c);const far=journeyPeriod(c);c.emptyMiles=0;const paid=journeyPeriod(c);c.emptyMiles=1;out.push([far-paid,paid,c.arrival])}return out});
  assert.ok(Math.abs(r[1][0]/r[0][0]-.85)<.001,'Predictive '+r);assert.ok(Math.abs(r[2][0]/r[0][0]-.55)<.001,'Manager '+r);
  assert.equal(r[2][1],r[0][1]);
  const sooner=await ev(()=>{const a=pickupFactor();state.levels[32]=1;return a-pickupFactor()});assert.ok(Math.abs(sooner-.1)<.001,'Destination Prediction '+sooner);assert.ok(r[2][2]<r[1][2]&&r[1][2]<r[0][2],'The car reaches the rider sooner');
 },
 async 'booked riders pay half as much again'({ev}){
  await ev(company,[ten,20]);
  const r=await ev(()=>{const c={...fleet.find(c=>c.parts&&!c.power&&!c.waiting&&!c.intercity)};c.corporate=false;quote(c);const a=c.fare;c.corporate=true;quote(c);return [a,c.fare,payback(16)]});
  assert.ok(Math.abs(r[1]-1.5*r[0])<=1,String(r));assert.ok(r[2]>0,'Corporate Contracts has a payback time');
 },
 async 'the Colfax express takes several cars and pays double'({ev}){
  await ev(company,[[0,1,3,8,19,44,49],20]);
  const r=await ev(()=>{const x=crossings[0];if(!state.zones.includes(x.zone))state.zones.push(x.zone);state.others={[x.to]:{zones:[x.farZone],cars:1,dividend:0,ports:{},depots:[{zone:0,tier:0}],trips:[],balance:0}};state.levels[34]=1;initDemand();planCharging();
   const full=[];for(let n=0;n<8;n++){full.push(!freeWays([0]).length);Object.assign(fleet[n],{intercity:1,crossing:0})}
   const border=[];for(let n=0;n<8;n++)fleet[n].intercity=0;for(let n=0;n<4;n++){border.push(!freeWays([1]).length);Object.assign(fleet[n],{intercity:1,crossing:1})}
   for(let n=0;n<20;n++)Object.assign(fleet[n],{intercity:1,crossing:1+n%4});const apart=freeWays([0,1,5]);for(const v of fleet)v.intercity=0;
   const c={...fleet[10],intercity:2,crossing:0,pickup:x.exchange,drop:x.gateway,corporate:false,miles:3};delete c.roadIds;c.roadIds=[];quote(c);const express=c.fare;c.crossing=1;quote(c);return {full,border,apart,express,plain:c.fare,text:estimate(34)}});
  assert.deepEqual(r.full,[false,false,false,false,false,false,true,true]);assert.deepEqual(r.border,[false,false,false,true]);assert.deepEqual(r.apart,[0],'Border rides leave the express its places');
  assert.ok(Math.abs(r.express-2*r.plain)<=1,r.express+' and '+r.plain);assert.match(r.text,/[Ss]ix cars/);
 },
 async 'the four dear upgrades cost less and do more'({ev}){
  await ev(company,[ten,40]);
  const r=await ev(()=>{
   const o={prices:[4,20,21,32].map(i=>upgrades[i][1]),costs:[]};
   for(const n of [0,1,3]){state.levels[21]=n;o.costs.push(overhead())}state.levels[21]=0;
   const at=h=>{state.clock=15*((h-9+24)%24);return speedFactor(0)};o.traffic=[at(8),at(14),at(2)];state.levels[4]=5;o.clear=[at(8),at(14),at(2)];return o});
  assert.deepEqual(r.prices,[900,1200,2150,3200]);assert.deepEqual(r.costs,[18,17,15]);
  assert.ok(r.clear[0]<r.traffic[0]*.75&&r.clear[1]<r.traffic[1]*.95&&r.clear[2]===r.traffic[2],JSON.stringify(r));
 },
 async 'highway navigation says when there is no highway to use'({ev}){
  // Three trips on a highway would be enough for a payback time.
  await ev(company,[few,2]);assert.match(await ev(()=>estimate(33)),/No highway/);
 },
 async 'a card without a payback time says why'({ev}){
  await ev(company,[few,60]);
  const spare=await ev(()=>{state.levels[0]=6;return [15,30,20].map(estimate)});
  await ev(()=>{fleet.length=10;state.cars=10;advance(60,false,true)});
  const busy=await ev(()=>[25,29].map(estimate));
  for(const t of spare)assert.match(t,/every car is busy|Pays back/,spare.join());assert.ok(spare.some(t=>/every car is busy/.test(t)),spare.join());
  for(const t of busy)assert.match(t,/spare cars|Pays back/,busy.join());
 },
 async 'highway navigation has a payback time across the city'({ev}){
  await ev(company,['all',90]);const r=await ev(()=>[payback(33),estimate(33)]);assert.ok(r[0]>0,String(r));assert.match(r[1],/Pays back in/);
 },
 async 'the upgrades page opens quickly with a big company'({ev}){
  await ev(company,['all',400]);
  const t=await ev(()=>{quickest();const T=performance.now();for(let i=0;i<5;i++)quickest();return (performance.now()-T)/5});
  assert.ok(t<60,'Took '+t.toFixed(0)+' ms');if(process.env.TIMES)console.log('Quickest takes '+t.toFixed(1)+' ms');
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await check({p,ev:(f,arg)=>p.evaluate(f,arg)});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,8).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Upgrade estimates and effects passed');
})().catch(e=>{console.error(e);process.exit(1)});
