// Autonomous Operations, using the real research, order, dispatch and save paths.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const ev=f=>p.evaluate(f),errors=[];
  p.on('pageerror',e=>errors.push(e.stack));
  const ready=()=>p.waitForSelector('#loading',{state:'detached'});
  await p.goto('http://127.0.0.1:3000/');await ready();
  const click=a=>p.locator('#panel [data-action="'+a+'"]').first().click();
  const field=k=>p.locator('[data-rule="'+k+'"]');
  assert.deepEqual(await ev(()=>{
   state.paused=true;state.balance=1e6;state.rides=1200;state.milestone=99;
   const locked=studyOffer({topic:47});act('automation');
   const closed=!sheet.open;
   state.levels[7]=1;act('pick-47');
   return [locked,closed,studied(47),cost(47)];
  }),[null,true,false,Infinity]);
  await click('lesson-47');await click('study');
  assert.deepEqual(await ev(()=>{
   const n=lab().now.total;creditResearch(n);
   return [n,level(47),cost(47),state.balance];
  }),[1500,1,Infinity,967500]);
  await click('automation');
  assert.deepEqual(await ev(()=>[menu,state.balance,state.automation.enabled,state.automation.budget]),['automation',967500,false,0]);
  for(const key of ['buy','refit','send','charge','enabled'])await field(key).check();
  await field('budget').fill('100000');await field('budget').blur();
  await field('reserve').fill('9000');await field('reserve').blur();
  await field('qty').fill('5');await field('qty').blur();
  await field('target').selectOption('2');
  for(const width of [320,390,800]){
   await p.setViewportSize({width,height:width===800?390:740});
   assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),'fits at '+width);
  }
  await ev(()=>{sheet.close();act('stats')});await click('automation');
  await ev(()=>saveNow());await p.reload();await ready();
  assert.deepEqual(await ev(()=>{
   const a=state.automation;
   return [a.enabled,a.budget,a.reserve,a.target,ruleKeys.every(k=>a[k]),level(47)];
  }),[true,100000,9000,2,true,1]);
  console.log('Research, upgrade, mobile layout, overview link and saved rules passed');
  const run=await ev(()=>{
   const a=state.automation,d=currentDay(),out=[];
   Object.assign(a,{refit:false,send:false,charge:false});
   const qty=capacity()-fleet.length,price=batchQuote({source:-1,target:0,qty}).cost;
   state.balance=price+9000;
   // A whole second, as rounding can make an hour a hair too short.
   state.clock=Math.ceil(state.clock);state.paused=false;checkAutomation();
   const interval=busy=>{state.clock+=15;d.trip+=15*fleet.length*busy;checkAutomation()};
   a.budget=0;interval(1);out.push(fleet.length);
   a.budget=price-1;interval(1);out.push(fleet.length);
   a.budget=price;a.reserve=9001;interval(1);out.push(fleet.length);
   a.reserve=9000;interval(.89);out.push(fleet.length);
   interval(1);out.push(fleet.length===capacity(),state.balance,a.spent===price,a.log.length);
   interval(1);out.push(a.log.length);
   a.buy=false;a.refit=true;state.balance=1e6;
   interval(1);out.push(fleet[0].model||0);
   state.clock=360;checkAutomation();out.push(spentToday(a));
   a.budget=1e5;checkAutomation();const expected=swapCost(0,2);
   state.clock+=15;checkAutomation();
   out.push(fleet[0].model,a.spent===expected,a.log.length);
   a.target=0;state.clock+=15;checkAutomation();out.push(fleet[0].model);
   state.paused=true;return out;
  });
  assert.deepEqual(run,[1,1,1,1,true,9000,true,1,1,0,0,2,true,2,2]);
  console.log('Thresholds, capacity, reserve, daily budget, rollover and refits passed');
  const rules=await ev(()=>{
   const a=state.automation,d=currentDay(),out=[];
   Object.assign(a,{refit:false,charge:true,send:true,budget:1e6,misses:5});
   state.zones=[0,1];state.ports[1]=2;initDemand();planCharging();
   const at=state.clock,step=()=>{state.clock+=15;checkAutomation()};
   state.paused=false;ruleSample=null;checkAutomation();
   const queue=(i,station,seconds)=>Object.assign(fleet[i],{power:'queue',station,joined:at-seconds});
   queue(0,0,10);queue(1,0,0);queue(2,1,9);
   const cost=portCost(1),spent=a.spent;
   d.missedIn={0:5,1:9};step();
   out.push(state.ports[0],state.ports[1],a.spent-spent===cost,state.plan.z,state.plan.cap,state.plan.length,state.plan.automatic);
   a.charge=false;endPriority(true);
   beginPriority({z:0,when:6,cap:1,length:2,repeat:true},state.clock+60);
   d.missedIn[1]+=20;step();out.push(state.plan.z,state.plan.repeat);
   endPriority(true);d.missedIn[1]+=1;step();out.push(state.plan===null);
   d.missedIn[1]+=7;state.paused=true;step();out.push(state.plan===null);
   state.paused=false;step();out.push(state.plan===null);
   show('automation');d.missedIn[1]+=10;step();out.push(state.plan===null);
   sheet.close();state.paused=true;
   out.push(state.activity.some(e=>e[2].includes('Auto ·')),a.log.length);
   return out;
  });
  assert.deepEqual(rules,[2,4,true,1,3,1,true,0,true,true,true,true,true,true,4]);
  console.log('Average queue, new missed rides, protected shifts, pause, panels and activity passed');
  assert.deepEqual(await ev(()=>{
   const a=state.automation;
   // Count only new misses across 9 AM. A zero budget must still allow dispatch.
   Object.assign(a,{budget:0,send:true,buy:true});ruleSample=null;
   state.paused=false;state.clock=712;checkAutomation();
   currentDay().missedIn[1]+=3;state.clock=727;currentDay().missedIn[1]=2;checkAutomation();
   const automatic=state.plan?.automatic,free=spentToday(a)===0;
   state.paused=true;show('automation');
   sheet.querySelector('[data-rule=enabled]').click();
   const stopped=!state.plan;
   beginPriority({z:0,when:6,cap:1,length:2,repeat:true},state.clock+60);
   sheet.querySelector('[data-rule=send]').click();
   const manual=state.plan?.repeat;endPriority(true);sheet.close();
   return [automatic,free,stopped,manual];
  }),[true,true,true,true]);
  console.log('Overnight demand, zero-cost dispatch and manual override passed');
  assert.deepEqual(await ev(()=>{
   const a=state.automation;
   const file=()=>JSON.stringify({game:'glide',format:1,save:snapshot()});
   const valid=readSave(file()).automation.spent===a.spent;
   const other=leaveFor(1),kept=other.others[0].automation===a&&!other.automation;
   let rejected=false;a.reserve=-1;
   try{readSave(file())}catch{rejected=true}
   return [valid,kept,rejected];
  }),[true,true,true]);
  console.log('Save validation and city isolation passed');
  // Use a real tick with a large fleet. Check no purchases while away, then
  // a single refit through the same order path used by the garage.
  await p.reload();await ready();
  const large=await ev(()=>{
   sheet.close();state.paused=true;state.balance=1e9;state.rides=1200;
   state.depots.push({zone:0,tier:5});initDemand();planCharging();
   deployCars(1000-fleet.length,0);
   const a=state.automation={...newAutomation(),enabled:true,budget:1e9,refit:true,target:1};
   state.paused=false;state.speed=1;
   const compact=()=>fleet.filter(c=>!c.model).length;
   const count=compact();advance(16,false);
   const offline=compact()===count;
   prev=Date.now();tick(prev);tick(prev+15100);state.paused=true;
   return [offline,count-compact(),fleet.length,a.log.length,a.spent>0];
  });
  assert.deepEqual(large,[true,1,1000,1,true]);
  assert.deepEqual(errors,[]);console.log('Live tick, 1,000 cars and offline protection passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
