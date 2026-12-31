// Airport cars: how many drive the route, how they leave, and what they bring.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/';
// A Denver company with the airport route. Every goal is done, so none finish.
const company=([zones,cars,type=1])=>{
 Math.random=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))(7);
 // Start the first trip and clock under the same seed, independent of how
 // many animation frames the browser ran before the test took control.
 state={...initial(),paused:true,gameId:state.gameId,gameName:state.gameName};
 resetFleet();
 state.balance=1e7;state.rides=2e6;state.milestone=99;state.rank=5;state.goals={count:{},done:[0,1,2]};
 for(const i of [21,22,23])state.levels[i]=1;
 state.zones=[...Array(zones).keys()];for(const z of state.zones)state.ports[z]=6;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,type);fleet[0].model=type;save();
};
// Play some days in short steps, noting who is on the route and who leaves it.
const watch=([days,step=1,most=Infinity])=>{
 const left=[],wrong=[];let top=0,last=new Set(fleet.filter(c=>c.airport&&c.drop===terminal));
 for(let t=0;t<days*360;t+=step){
  advance(step,false);const on=fleet.filter(c=>c.airport),out=new Set(on.filter(c=>c.drop===terminal));top=Math.max(top,on.length);
  for(const c of out)if(!last.has(c)){left.push(state.clock);if(c.battery*rangeMiles(c)<26)wrong.push(c.battery)}
  last=out;if(on.length>most)wrong.push(on.length+' cars');
 }
 return {top,left,wrong,empty:fleet.filter(c=>c.battery<=0).length};
};
const checks={
 async 'one airport car for every 25 cars, and none without the permit'({ev}){
  const see=()=>ev(()=>[1,25,26,120,300,500,2000].map(n=>airportCars(n)));
  assert.deepEqual(await see(),[0,0,0,0,0,0,0]);
  await ev(company,[4,1]);assert.deepEqual(await see(),[1,1,2,5,10,10,10]);
  assert.equal(await ev(()=>airportCars()),1);
 },
 async 'a small company still sends one'({ev}){
  await ev(company,[4,20]);const r=await ev(watch,[2,1,1]);
  assert.equal(r.top,1);assert.ok(r.left.length>=2,'Left '+r.left.length+' times');assert.deepEqual(r.wrong,[]);
 },
 async 'a larger one sends more, a few minutes apart'({ev}){
  await ev(company,[14,120]);await ev(()=>{state.levels[1]=4});const r=await ev(watch,[2,1,5]);
  assert.equal(r.top,5);assert.deepEqual(r.wrong,[]);assert.equal(r.empty,0);assert.ok(r.left.length>=7,'Left '+r.left.length+' times');
  const gaps=r.left.slice(1).map((t,i)=>t-r.left[i]);assert.ok(Math.min(...gaps)>=9,'Left '+Math.min(...gaps)+' seconds apart');
 },
 async 'the rule holds with parked cars and long steps'({ev}){
  await ev(company,[14,300]);assert.ok(await ev(()=>{state.levels[1]=8;return largeFleet()}));const r=await ev(watch,[2,15,10]);
  assert.ok(r.top>=6,'At most '+r.top);assert.deepEqual(r.wrong,[]);assert.equal(r.empty,0);
 },
 async 'cars without the range stay in the city'({ev}){
  await ev(company,[4,60,0]);assert.equal((await ev(watch,[1])).top,0);
 },
 async 'cars on the way finish their trip after you sell'({ev}){
  await ev(company,[14,120]);await ev(watch,[1]);
  const r=await ev(()=>{for(let i=0;i<400&&fleet.filter(c=>c.airport).length<4;i++)advance(1,false);const on=fleet.filter(c=>c.airport);fleet=[...on,...fleet.filter(c=>!c.airport).slice(0,16)];state.cars=fleet.length;invalidateFleet();const n=[on.length,airportCars()];
   let more=0;for(let i=0;i<500;i++){const was=fleet.filter(c=>c.airport).length;advance(1,false);const now=fleet.filter(c=>c.airport).length;if(now>was&&now>1)more++}return [...n,more,fleet.filter(c=>c.airport).length]});
  assert.ok(r[0]>=4);assert.equal(r[1],1);assert.equal(r[2],0);assert.ok(r[3]<=1);
 },
 async 'every airport car is still on the route after a reload'({ev,p}){
  await ev(company,[14,120]);await ev(watch,[1]);
  const where=()=>ev(()=>fleet.map((c,i)=>c.airport?[i,c.pickup,c.drop,c.power||'',Math.round(c.p*50)]:0).filter(Boolean));
  const was=await ev(()=>{for(let i=0;i<400&&fleet.filter(c=>c.airport).length<4;i++)advance(1,false);state.paused=true;save()})??await where();assert.ok(was.length>=4);
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.deepEqual(await where(),was);
 },
 async 'Live rides says how many are on the route'({ev,p}){
  await ev(company,[14,120]);await ev(()=>{for(const c of fleet)c.airport=false;act('dispatch')});
  const row=p.locator('[data-action="airport"]');assert.match(await row.innerText(),/Airport express\s+0 of 5 cars/);
  await ev(()=>{const c=fleet.find(c=>!c.power);express(c,33,false);schedule(c);connect(c);hud()});assert.match(await row.innerText(),/1 of 5 cars/);
  await ev(()=>act('airport'));assert.ok(await ev(()=>!sheet.open));
  for(const w of [320,390]){await p.setViewportSize({width:w,height:844});await ev(()=>act('dispatch'));await p.waitForTimeout(500);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1));await ev(()=>act('close'))}
 },
 async 'the route view shows the cars that drive it'({ev,p}){
  await ev(company,[30,250]);await ev(()=>{for(let i=0;i<60;i++)advance(1,false)});
  const n=await ev(()=>{const last=fleet.splice(-9),on=()=>fleet.filter(c=>c.airport);for(const c of fleet)if(c.airport){c.airport=false;requestRide(c,c.drop===terminal?33:c.drop)}
   last.forEach((c,i)=>{delete c.waiting;delete c.power;express(c,33,false);schedule(c);connect(c);c.p=.1+.09*i;c.battery=1});fleet.push(...last);invalidateFleet();lastVisible.clear();act('airport');return fleet.filter(c=>c.airport).length});
  for(const [w,h] of [[390,844],[1200,800]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300);await ev(()=>act('airport'));
   assert.equal(await ev(()=>visibleCars(view.k).filter(v=>v.car.airport).length),n);
   assert.ok(await ev(()=>visibleCars(view.k).length>visibleCars(view.k).filter(v=>v.car.airport).length),'No city cars');
   // Both ends are in view, and the ground goes on past Denver's own map.
   assert.ok(await ev(()=>airportRoads[0][1].every(pt=>{const [x,y]=screen(...pt);return x>0&&x<width&&y>50&&y<midY+available/2})),w+' cuts the route');
   await p.waitForFunction(()=>region&&mapDone(),null,{timeout:15000});await p.waitForTimeout(700);
   for(const at of w<500?[[8000,-19000],[26500,3000],[8000,18000]]:[[26500,3000],[18000,-3000]]){
    const n=await ev(at=>{const [x,y]=screen(...at),half=24,d=seeMap(x-half,y-half,2*half,2*half),seen=new Set();for(let i=0;i<d.length;i+=4)seen.add(d[i]>>2<<16|d[i+1]>>2<<8|d[i+2]>>2);return seen.size},at);
    assert.ok(n>=4,w+': nothing at '+at+', '+n+' colors');
   }
  }
 },
 async 'the permit says how many cars it brings'({ev}){
  await ev(company,[4,60]);const text=await ev(()=>{state.levels[23]=0;tab=branches.findIndex(b=>b[2].includes(23));show('upgrades');pickUpgrade(23);return sheet.textContent});
  assert.match(text,/One car for every 25 you own/);
 },
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const only=process.argv[2],queue=Object.entries(checks).filter(([name])=>!only||name.includes(only));let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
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
 console.log('Airport cars passed');
})().catch(e=>{console.error(e);process.exit(1)});
