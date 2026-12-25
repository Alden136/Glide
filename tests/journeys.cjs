// Run against game/ served on port 3000 or with GLIDE_HTML=/path/to/Glide.html.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await page.addInitScript(()=>{
   let seed=39476;
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  });
  const url='http://127.0.0.1:3000/';
  if(process.env.GLIDE_HTML)await page.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  const ready=()=>page.waitForSelector('#loading',{state:'detached',timeout:10000});
  await page.goto(url);await ready();
  const ev=f=>page.evaluate(f);
  const legacy=await ev(()=>{
   act('pause');
   const c=fleet[0];
   c.p=.45;state.levels=upgrades.slice(0,30).map(()=>0);state.levels[0]=2;
   delete c.parts;delete c.curb;delete c.dwell;
   save();
   return [c.pickup,c.drop,c.p,c.fare];
  });
  await page.reload();await ready();
  assert.deepEqual(await ev(()=>[fleet[0].pickup,fleet[0].drop,fleet[0].p,fleet[0].fare]),legacy);
  assert.deepEqual(await ev(()=>[level(0),level(30),state.levels.length]),[2,0,43]);
  const mix=await ev(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   advance(30,false);
   check(fleet[0].roadIds&&fleet[0].kind===0,'New local booking on a legacy save');
   const setup=zones=>{
     state={...initial(),paused:true,zones,legacyFare:0,balance:1e8};
     resetFleet();
   };
   // Trading down on the outbound leg must not leave an undersized battery
   // for the reserved flight back. The next local charge ends the exception.
   setup([0]);state.levels[23]=1;
   const expressCar=fleet[0];
   expressCar.model=1;park(expressCar,33);express(expressCar,33,false);connect(expressCar);
   check(expressCar.waitingSince==null,'Airport departure still parked');
   advance(10,false);convertCar(expressCar,0);
   for(let i=0;i<300&&expressCar.pickup!==terminal;i++)advance(1,false);
   check(expressCar.pickup===terminal&&batteryRange(expressCar)>=expressCar.miles,'Airport return pack');
   for(let i=0;i<300&&expressCar.airport;i++){
     advance(1,false);
     check(expressCar.battery>0,'Airport car stranded on return');
   }
   check(!expressCar.airport&&expressCar.power==='charging','Airport car did not reach Downtown charger');
   for(let i=0;i<80&&expressCar.power==='charging';i++)advance(1,false);
   check(batteryRange(expressCar)===22,'Temporary airport pack kept after charging in town');
   setup([0,3,8,20]);
   check(!roadPath(14,stops.find(s=>s.zone===6).id),'Locked district reachable');
   const routed=roadPath(14,districts[20].stationIds[0]);
   check(routed?.length>1&&routed.every(i=>state.zones.includes(streets[i].zone)&&!streets[i].kind),'Partial coverage');
   check(new Set(routed.map(i=>streets[i].zone)).size>=3,'Missing intermediate districts');
   const c={pickup:14,drop:districts[20].stationIds[0],from:14,emptyMiles:0,battery:1,boardLevel:0,model:0};
   measureJourney(c,routed);quote(c);schedule(c);
   check(Math.abs(c.miles-rideShape(c).len/mile)<1e-7,'Road mileage');
   check(c.fare===Math.round(price(c.miles,c.busy)*1.1),'Cross-district price');
   const period=tripPeriod(c);
   state.levels[22]=1;state.centerZone=8;
   check(tripPeriod(c)<period,'Center ignored an intermediate district');
   state.levels[22]=0;state.clock=7*15;
   check(tripPeriod(c)>period,'Rush hour had no effect');
   state.clock=0;state.levels[0]=1;
   check(tripPeriod(c)<period&&period>35,'Smart Routing or distance scaling');
   c.battery=.08;check(!safeJourney(c),'Unsafe battery accepted');
   c.battery=1;check(safeJourney(c),'Feasible ride rejected');
   state.levels[31]=4;
   check(Math.abs(energyMiles(c,0,c.miles)-c.miles*.52)<1e-7,'Long-distance energy');
   check(energyMiles({...c,miles:2},0,2)===2,'Short ride discount');
   state.queue={0:0,3:2,8:2,20:0};state.levels[15]=1;
   pool(c);schedule(c);
   check(c.pool&&[3,8].includes(c.pool.zone)&&state.queue[c.pool.zone]===1,'Shared curb charged to wrong district');
   c.p=1;
   const h=emptyWindow(),d=currentDay();
   recordBoards(c,0,d,h,null);
   check(h.pickups[0]===1&&h.pickups[c.pool.zone]===1,'Shared rider boarding analytics');
   check(Math.abs(rideProgress(c,1)-1)<1e-7,'Shared trip completion');
   setup(districts.map((_,i)=>i));
   const tally=[0,0,0,0];let named=0;
   for(let i=0;i<3000;i++){
     const trip={pickup:14,from:14,emptyMiles:0,model:2,battery:1};
     check(planJourney(trip),'No citywide booking');
     tally[trip.kind]++;
     if(trip.place)named++;
     check(trip.drop!==14&&trip.roadIds.every(k=>!streets[k].kind),'Unauthorized highway or zero trip');
     if(i<100)check(Math.abs(trip.miles-rideShape(trip).len/mile)<1e-6,'Mileage mismatch');
   }
   check(tally.every((n,i)=>Math.abs(n/3000-(.4-.1*i))<.05)&&named>100,'Distance mix or named landmarks '+tally);
   state.clock=22*15;
   check(destinationMarket(3).time==='w'&&destinationMarket(3).groups[1].some(o=>o.z===0&&o.targets.length),'Morning commute destinations');
   state.clock=9*15;state.levels[27]=1;
   check(destinationMarket(3).groups[1].find(o=>o.z===0).special,'Evening venue demand');
   state.clock=0;
   const before=pathsFrom(14);
   state.levels[4]=state.levels[5]=state.levels[3]=1;
   lab().topics.push(33);show('upgrades');act('tab-5');act('level-33');
   check(level(33)&&pathsFrom(14)!==before,'Highway cache invalidation');
   let via=false;
   for(let j=0;j<terminal;j++)if(roadPath(14,j)?.some(id=>streets[id].kind===2)){via=true;break}
   check(via,'No actual highway routes');
   check(cost(34)===Infinity,'Intercity needs coverage');
   act('level-30');act('level-32');act('close');
   check(level(30)===1&&level(32)===1,'Trip research');
   const match={model:2,p:0,battery:1};
   for(let i=0;i<100&&!match.returning;i++){
     for(const z of state.zones)state.queue[z]=10;
     match.justDropped=true;
     requestRide(match,14);
   }
   check(match.returning&&match.emptyMiles===0,'Curb return match');
   const stage={model:5,battery:1,p:0,waiting:true,waitingSince:state.clock};
   state.plan={z:20,cap:1,start:0,end:60,run:emptyWindow()};
   check(stageCar(stage,14,20),'Priority staging across districts');
   check(stage.waitingSince==null,'Staging drive still counts as parked time');
   powerPosition(stage);
   check(stage.power==='moving'&&Math.abs(stage.route.len/mile-stage.toStation)<1e-8,'Staging distance');
   state.plan=null;
   state.levels[15]=1;
   state.cars=12;state.trips=[];resetFleet();
   advance(123,false);
   const index=fleet.findIndex(c=>c.kind>=1&&c.roadIds&&!c.waiting&&!c.power);
   check(index>=0,'No active cross-city rider');
   selectedCar=fleet[index];show('dispatch');save();
   return {tally,named,index};
  });
  // A car on its way to a charger saves that drive, not the route of its last ride.
  const snapshot=()=>ev(()=>fleet.map(c=>[c.fare,c.battery,c.p,c.drop,c.power==='heading'?stationRoute(c).len:c.roadIds,c.ride?.len||0].slice(0,c.power||c.waiting?5:6)));
  const booked=await snapshot();
  for(const w of [320,390,430]){
    await page.setViewportSize({width:w,height:780});
    assert.ok(await ev(()=>sheet.scrollWidth===sheet.clientWidth&&$('ticket-miles').textContent.includes('mi')&&sheet.querySelector('.follow-ride').offsetHeight>=44));
  }
  await page.locator('[data-action=track]').tap();
  assert.equal(await ev(()=>following&&fleet.indexOf(selectedCar)),mix.index);
  await page.reload();await ready();
  assert.deepEqual(await snapshot(),booked);
  await ev(()=>{
   advance(365,false);
   if(!dayContent(state.reports[1]).includes('Top drop-offs')||state.earned!==state.reports.reduce((n,d)=>n+earned(d),0))throw Error('Trip reports');
   show('company');
  });
  await page.locator('[data-action=switchcity-1]').tap();await page.waitForFunction(()=>ready&&city().id===1);
  await ev(()=>{
   if(cityName()!=='Aurora'||!linkedCities())throw Error('Aurora access');
   lab().topics.push(34);show('upgrades');act('tab-5');act('level-34');act('close');
   if(!intercityOpen())throw Error('Gate unlock');
   state.zones=districts.map((_,i)=>i);initDemand();planCharging();
   for(let i=1;i<terminal;i++)if(!roadPath(0,i))throw Error('Aurora reach '+i);
   const c=fleet[0];
   for(let n=0;n<100&&c.drop!==exchange;n++){ // it may already hold a border ride
     state.queue[0]=15;requestRide(c,crossings[0].gateway);
   }
   if(!c.intercity||c.drop!==exchange||!safeJourney(c))throw Error('No Colfax rider');
   connect(c);c.tripsDone=9;
   if(Math.abs(c.miles-c.ride.len/mile)>1e-7)throw Error('Corridor geometry');
   for(let i=0;i<150&&c.power!=='service';i++)advance(1,false);
   if(c.power!=='service'||c.drop!==exchange)throw Error('Colfax maintenance');
   save();
  });
  await page.reload();await ready();
  await ev(()=>{
   advance(6,false);
   const c=fleet[0];
   if(c.intercity!==2||c.pickup!==exchange||c.drop!==crossings[0].gateway)throw Error('No return reservation');
   for(let i=0;i<150&&c.intercity===2;i++)advance(1,false);
   if(currentDay().journeys[5]!==2||currentDay().pickups[-2]!==1||c.battery<=0)throw Error('Intercity round trip');
   act('dispatch');act('colfax');
   if(sheet.open||!Number.isFinite(view.x))throw Error('Colfax map');
  });
  await ev(async()=>{
   // A large offline session yields between batches, without advancing the
   // live clock or saving a partially simulated day.
   state.cars=12;state.trips=[];state.paused=false;resetFleet();
   const before=state.earned,start=state.clock,rides=state.rides;
   const pending=away(Date.now()-900000);
   if(ready||!document.querySelector('.catchup[open]'))throw Error('Offline progress');
   await pending;
   state.paused=true;
   if(!ready||document.querySelector('.catchup')||state.earned-before!==state.awayReport.gain||
      state.rides-rides!==state.awayReport.rides||Math.abs(state.clock-start-900)>.5)throw Error('Offline accounting');
   if(fleet.some(c=>!c.route?.points?.length||c.needsRoute||c.battery<=0))throw Error('Offline route reconstruction');
   renderTraffic();save();
  });
  assert.deepEqual(errors,[]);
  console.log('Citywide routing, battery, research, mobile UI, reload and Colfax return passed',mix);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
