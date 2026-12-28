// Run against the local HTTP build or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
  await p.addInitScript(()=>{let seed=751;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)});
  const url='http://127.0.0.1:3000/';
  if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  const ev=(f,arg)=>p.evaluate(f,arg);
  const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:8000});
  const shot=async name=>{if(process.env.SHOTS){await p.waitForTimeout(300);await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}};
  const tap=action=>p.locator('[data-action="'+action+'"]:visible').last().tap({timeout:4000});
  await p.goto(url);await ready();await tap('pause');
  assert.deepEqual(await ev(()=>[fleet.length,capacity(),state.depots.length]),[1,5,1]);
  await shot('starter-map');
  await tap('garage');await shot('garage');await tap('depots');await shot('sites');
  await tap('newdepot');await shot('insufficient');
  assert.ok(await p.locator('[data-action=construct]').isDisabled());
  await ev(()=>{act('construct');if(capacity()!==5)throw Error('unfunded depot');state.balance=1e9;state.rides=10000;state.milestone=8;show('zone',1);act('unlock')});
  assert.equal(await ev(()=>capacity()),5);
  await tap('garage');await tap('depots');await tap('newdepot');
  await p.selectOption('[data-depot=zone]','1');await shot('new-site');
  const before=await ev(()=>state.balance);
  await tap('construct');await shot('two-sites');
  assert.deepEqual(await ev(()=>[capacity(),state.balance,state.ports[1],state.depots[1].zone]),[30,before-5000,2,1]);
  await ev(()=>{
    chooseSite(-1,1);if(depotQuote())throw Error('Spare lot before center upgrade');
    if(!buildable(0))throw Error('First site blocked');
  });
  await tap('improve-1');await shot('improve');
  await tap('construct');
  assert.deepEqual(await ev(()=>[capacity(),state.balance,state.ports[1]]),[80,before-35000,4]);
  await tap('finddepot-1');
  await p.locator('[data-action=depotmap-1]').tap();await tap('garage');
  await tap('most');assert.equal(await p.inputValue('#buy-qty'),'79');await shot('purchase');await tap('purchase');
  assert.equal(await ev(()=>fleet.length),80);
  await tap('buy');
  assert.ok(await ev(()=>sheet.textContent.includes('Manage depots')&&!sheet.querySelector('[data-action=purchase]')));
  await ev(()=>{act('purchase');if(fleet.length!==80)throw Error('Over capacity');act('bulk');batch.qty=1;act('applybatch');if(fleet.length!==80)throw Error('Batch over capacity');act('close');advance(70,false);act('report')});
  await shot('analytics');
  await ev(()=>{
    if(!/missed/.test(sheet.querySelector('.receipt .specs')?.textContent))throw Error('No live utilization');
    if(currentDay().ownership!==Math.floor(70*80*1/60))throw Error('Ownership on idle cars');
    const f=fleetStats();
    if(f.idle===0||f.idle+f.loaded+f.pickup+f.service+f.charge+f.moving!==80)throw Error('Fleet breakdown');
    if(earned(currentDay())!==state.earned)throw Error('Income does not reconcile');
    if(sumValues(currentDay().ledger)!==currentDay().expenses)throw Error('Ledger');
    act('close');act('garage');
  });
  await tap('cars');await tap('sale');await shot('sale');await tap('sell');
  assert.equal(await ev(()=>state.cars),79);
  await p.selectOption('#roster-page','1');await tap('trade-24');await tap('convert-24-1');
  assert.ok(await ev(()=>fleet[24].model===1&&rosterPage===1));
  await ev(()=>{act('close');save()});
  await p.reload();await ready();
  assert.deepEqual(await ev(()=>[capacity(),fleet.length,fleet[24].model,state.ports[1]]),[80,79,1,4]);
  // Exercise a v2 local and managed garage, including prior project bonuses.
  await ev(()=>{
   ready=false;
   const old=JSON.parse(saveText(snapshot()));delete old.depots;delete old.others;
   old.version=2;old.zones=districts.slice(0,34).map((_,i)=>i);old.levels[18]=5;
   old.projects={2:true};old.remote={city:1,cars:4,zones:[0,1,2,3,4,5],ports:{0:2},dividend:0};
   return storeGame(old);
  });
  await p.reload();await ready();
  assert.deepEqual(await ev(()=>[capacity(),state.others[1].depots[0].annex+siteSpaces({tier:0},0),state.cars,level(18)]),[184,72,79,5]);
  await p.reload();await ready();assert.equal(await ev(()=>capacity()),184);
  assert.equal(await ev(()=>state.others[1].dividend),-8);
  const remaining=await ev(()=>{
   state.balance=1e12;for(let i=34;i<48;i++){show("zone",i);act("unlock")}state.levels=upgrades.map(u=>u[2]);planCharging();
   for(let i=1;i<8;i++){
     act('depots');act('newdepot');depotDraft.tier=5;depotDraft.zone=i;act('construct');
   }
   if(!buildable(1))throw Error('No spare lot at full-size center');
   act('bulk');
   return String(10000-fleet.length);
  });
  const qty=p.locator('[data-batch=qty]');
  await qty.fill(remaining);await qty.blur();await tap('applybatch');
  const stats=await ev(async()=>{
   if(fleet.length!==10000)throw Error('Large batch');
   const start=performance.now();
   advance(45,false);
   const elapsed=performance.now()-start;
   for(let i=0;i<25;i++){advance(.033,true);renderTraffic()}
   if(!await saveNow()||stored.id!==state.gameId)throw Error('Save failed');
   const size=(await readGame(state.gameId)).text.length;
   if(size>2500000)throw Error('Large branch save '+size);
   const f=fleetStats();
   if(f.used<=0||f.idle<=0||!Number.isFinite(state.balance))throw Error('Fleet did not run');
   if(fleet.some(c=>!Number.isFinite(c.battery)||c.battery<0||c.battery>1))throw Error('Energy');
   if(earned(currentDay())!==state.earned)throw Error('Large fleet ledger');
   act('dispatch');
   return {elapsed,size,stats:f,rides:state.rides};
  });
  await shot('dispatch');
  assert.ok(await ev(()=>sheet.querySelectorAll('[id^="ride-"]').length<=24));
  await p.selectOption('#roster-page','416');await p.selectOption('#inspect','9999');await tap('track');
  assert.ok(await ev(()=>following&&selectedCar===fleet[9999]&&selectedCar.route?.points.length));
  await p.reload();await ready();
  assert.deepEqual(await ev(()=>[fleet.length,state.rides]),[10000,stats.rides]);
  await p.setViewportSize({width:320,height:660});
  for(const panel of ['garage','cars','depots','newdepot','bulk','power','report','dispatch']){
    await ev(async a=>{act(a);for(const m of document.getAnimations())if(m.id==='tab'){m.finish();await m.finished}},panel);await shot(panel+'-small');
    assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),'Overflow in '+panel);
  }
  await ev(()=>{
    const before=state.rides;
    advance(30,false);
    const c=fleet.find(v=>!v.power&&!v.waiting&&v.roadIds);
    if(!c||state.rides===before)throw Error('Large resumed bookings');
    act('locate-'+fleet.indexOf(c));renderTraffic();
    if(!lastVisible.has(c)||!c.route.points.length)throw Error('Large active follow');
  });
  const forecast=await ev(()=>{
    sheet.close();selectedCar=null;following=false;
    state={...initial(),paused:true};resetFleet();
    const morning=fleetStats().target;
    act('buy');advance(135,false);
    const rush=fleetStats().target;
    // Riders arrive at random, so allow a little longer for the first miss.
    for(let i=0;i<20&&!currentDay().missed;i++)advance(5,false);
    const missed=currentDay().missed;
    if(!(rush>morning&&missed>0))throw Error('Rush or missed requests '+[morning,rush,missed]);
    if(!$('fleet-plan').textContent.includes(rush+' cars'))throw Error('Stale showroom forecast');
    const service=[3,2,1].map(joined=>({power:'workshop',joined}));
    fillWorkshops(service);
    if(service[2].power!=='service'||service[1].power!=='workshop')throw Error('Workshop order');
    state.levels[21]=1;fillWorkshops(service);
    if(service[0].power!=='workshop'||service[1].remaining!==3.5)throw Error('Maintenance Centers');
    state.levels[10]=1;state.clock=255;workingCars=new Set();
    if(needsCharge({drop:33,battery:.4}))throw Error('Smart Charging sent a car to the plug early');
    workingCars=null;
    state.zones.push(1);initDemand();planCharging();
    state.clock=0;state.queue={0:0,1:0};state.levels[3]=1;
    const idle=Array.from({length:10},()=>({drop:0,waiting:true,battery:1}));
    fleet=idle;state.cars=idle.length;
    if(rebalance(idle[0],0))throw Error('Unneeded standard move');
    state.levels[7]=1;
    if(!rebalance(idle[0],0)||allocation[1]!==1||allocation[0]!==9)throw Error('Predictive allocation');
    return {morning,rush,missed};
  });
  console.log('Demand, service, charging and AI dispatch passed',forecast);
  assert.deepEqual(errors,[]);
  console.log('Depots, costs, selling, migration, mobile layout and 10,000 cars passed',stats);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
