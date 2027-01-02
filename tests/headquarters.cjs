// Exercise live manager orders, company policies, and a real crossing.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const errors=[],ev=f=>p.evaluate(f),tap=s=>p.locator(s).tap();
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  p.setDefaultTimeout(15000);
  await p.goto('http://127.0.0.1:3000/');
  await p.waitForSelector('#loading',{state:'detached',timeout:45000});
  await ev(async()=>{
   state.paused=true;state.balance=1e7;state.rides=5000;state.milestone=99;state.rank=1;
   await loadWorld(cityList[1]);
   state.others={1:{...initial(1),city:1,clock:0,trips:[{idle:[53,0,1,0,0]}],ports:{0:2},dividend:300,depots:[{zone:0,tier:0}]}};
   initDemand();planCharging();hud();
  });
  await tap('#operations-key');
  await tap('.ops-staff [data-action=manager-0]');
  await tap('[data-action=aim-1]');await tap('[data-action=hire-0]');
  await tap('#panel .back');
  assert.deepEqual(await ev(()=>[menu,state.automation.enabled,level(47)]),['automation',false,0]);
  await tap('[data-rule=enabled]');
  assert.deepEqual(await ev(()=>{
   sheet.close();state.paused=false;
   const a=state.automation;a.budget=1e6;
   const z=state.zones.length;
   // A little over 15 seconds, or rounding can leave it just short.
   checkAutomation();state.clock+=15.01;checkAutomation();
   const grew=state.zones.length===z+1;
   state.levels[47]=1;promoteManagerRules();state.levels[48]=4;
   state.paused=true;act('automation');
   return [grew,a.spent>0,a.expand,a.priority,a.buy];
  }),[true,true,true,3,true]);
  console.log('Active manager and upgrade continuity passed');
  const field=s=>p.locator('[data-policy='+s+']');
  await p.locator('[data-rule=limit]').fill('2');await p.locator('[data-rule=limit]').blur();
  await tap('[data-rule=away]');
  if(process.env.SHOTS){await p.waitForTimeout(3500);await p.screenshot({path:process.env.SHOTS+'/managers.png'})}
  await tap('.ops-tabs [data-action=regional]');await tap('#panel [data-action=bulk]');
  await tap('#panel .back');assert.equal(await ev(()=>menu),'regional');
  await tap('.ops-tabs [data-action=policies]');
  await field('standard').selectOption('1');
  for(const k of ['reuse','forecast','charging'])await field(k).check();
  await field('invest').fill('250');await field('invest').blur();
  await field('floor').fill('10000');await field('floor').blur();
  for(const [width,height] of [[320,568],[844,390],[390,844]]){
   await p.setViewportSize({width,height});
   assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),'Company fits '+width);
  }
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/company.png'});
  assert.deepEqual(await ev(()=>{
   sheet.close();
   const a=state.automation;a.expand=a.charge=a.refit=false;
   state.paused=false;checkAutomation();state.clock+=15.01;currentDay().trip+=15.01;checkAutomation();
   state.paused=true;
   return [a.away,a.limit,fleet.length,fleet.at(-1).model,policyValue('floor')];
  }),[true,2,2,1,10000]);
  console.log('Cap, minimum model and mobile policy settings passed');
  const result=await ev(()=>{
   const b=state.others[1],r=regionBook();
   b.manager={goal:2,share:.5,fund:0,log:freshLog()};
   const plan=cityPlan(b,cityList[1]);
   state.balance=10100;const invested=investCapital();
   const funds=[invested,b.manager.fund,state.balance,investCapital()];
   state.zones=[0,1,3,8,19,44,49];state.depots.push({zone:0,tier:4});
   initDemand();planCharging();
   for(let i=0;i<450;i++)fleet.push(restoreIdle({idle:[2191,plan.t,.72,7,0,48]}));
   state.cars=fleet.length;invalidateFleet();plans=new WeakMap();
   const volume=batchQuote({source:-1,target:1,qty:5}).volume;
   state.clock=6*15;
   const forecast=forecastLoad(0)>regionalLoad(0);
   regionPair(0,1).auto=true;
   const count=totalCars();
   b.manager.fund=plan.price;
   checkRegionalOrders(1);
   const t=r.trips[0],sent=t?.model===plan.t&&cityPlan(b,cityList[1])?.kind!=='car';
   const file=()=>JSON.stringify({game:'glide',format:1,save:snapshot()});
   const valid=readSave(file()).regional.policy.reuse;
   const bad=JSON.parse(file());bad.save.regional.policy.invest=-1;
   let refused=false;try{readSave(JSON.stringify(bad))}catch{refused=true}
   const shared=leaveFor(1).regional===r;
   advanceRegional(600,false);
   return {plan,funds,volume,forecast,sent,charged:t?.stopTime>0&&b.trips.at(-1).idle[2]===.8,valid,refused,shared,kept:totalCars()===count};
  });
  assert.deepEqual(result.funds,[true,100,10000,false],JSON.stringify(result));
  assert.ok(result.volume>0&&result.forecast&&result.sent&&result.charged&&result.valid&&result.refused&&result.shared&&result.kept,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  console.log('Investment reserve, discount, forecast, transfer, charging and saves passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
