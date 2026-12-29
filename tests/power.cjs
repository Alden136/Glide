// Power prices: what a charge costs by the hour, and when cars plug in.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=([zones,cars=1,ports=4])=>{
 Math.random=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))(7);
 state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.rank=5;state.rewarded=5;state.styleTold=true;state.goals={count:{},done:[0,1,2]};
 state.zones=[...Array(zones).keys()];for(const z of state.zones)state.ports[z]=ports;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,1);save();
};
const at=h=>{const d=Math.floor(state.clock/360);state.clock=360*(d+1)+((h-9+24)%24)*15;state.reports=[];currentDay()};
// Fill every battery from half at one hour, with no rides, and read the bill.
const bill=([h,z=1])=>{
 const day=Math.floor(state.clock/360);state.clock=360*(day+7)+((h+24)%24)*15+.01;while(Math.abs(hour()-h)>.01)state.clock+=15;state.reports=[];state.accruedPower=0;
 const real=requestRide;requestRide=(c,from)=>park(c,from);
 for(const c of fleet){clearJourney(c);Object.assign(c,{power:null,waiting:true,waitingSince:state.clock,battery:1,drop:chargers[0],from:chargers[0],fare:0,p:0})}
 const c=fleet[0];Object.assign(c,{waiting:false,power:'charging',phase:7,station:z,drop:chargers[z],battery:.5,pathIds:[chargers[z]]});delete c.waitingSince;invalidateFleet();
 const miles=.5*batteryRange(c),was=state.balance;advance(14.9,false);
 for(let i=0;i<8&&c.power;i++)advance(.1,false);
 requestRide=real;const d=currentDay();return {miles:(c.battery-.5)*batteryRange(c),paid:(d.ledger?.[0]||0)+state.accruedPower,power:(d.power||0),rate:powerRate(h),d:[sumValues(d.ledger||{}),d.expenses||0]};
};
const close=(a,b,by=.01)=>assert.ok(Math.abs(a-b)<=by*Math.max(1,Math.abs(b)),a+' instead of '+b);
const checks={
 async 'power is half price at night and double in the evening'({ev}){
  await ev(company,[4,60]);
  const r=await ev(()=>[...Array(24).keys()].map(h=>powerRate(h)/powerRate(12)));
  assert.deepEqual(r,[...Array(6).fill(.5),...Array(10).fill(1),...Array(5).fill(2),...Array(3).fill(1)]);
  close(await ev(()=>powerRate(12)),await ev(()=>.08*price(1,false)));
 },
 async 'the first eight cars charge for free, and the full price comes with 33'({ev}){
  await ev(company,[4,1]);
  assert.deepEqual(await ev(()=>[1,8,20,33,300].map(n=>{const was=state.cars;state.cars=n;const r=powerRate(12)/(.08*price(1,false));state.cars=was;return +r.toFixed(4)})),[0,0,.48,1,1]);
  // The other costs grow along with it.
  assert.deepEqual(await ev(()=>[8,20,33,300].map(n=>{const was=state.cars;state.cars=n;const r=gridOverhead();state.cars=was;return +r.toFixed(4)})),[0,8.64,18,18]);
 },
 async 'you pay for the miles that go into a battery'({ev}){
  await ev(company,[4,60]);
  for(const h of [2,12,18]){const r=await ev(bill,[h]);assert.ok(r.miles>3);close(r.paid,r.miles*r.rate,.02);assert.equal(r.d[0],r.d[1])}
 },
 async 'solar roofs, the Boulder goal and the Power Plant lower the bill'({ev}){
  await ev(company,[4,60]);
  const rate=()=>ev(()=>powerRate(12)),full=await rate();
  await ev(()=>{state.levels[36]=2});close(await rate(),.7*full);
  await ev(()=>{state.levels[36]=0;state.depots=[{zone:0,tier:4,addons:[3]}]});
  const r=await ev(bill,[12]);const share=await ev(()=>solarShare());assert.ok(share>.3);close(r.paid,r.miles*r.rate*(1-share),.03);
  const saved=await ev(()=>currentDay().addons[0][3]);close(saved,r.miles*r.rate*share,.03);
 },
 async 'a battery bank gives the night price around the clock, as far as its depot reaches'({ev}){
  await ev(company,[4,60]);await ev(()=>{state.depots=[{zone:0,tier:2,addons:[5]}]});
  const near=await ev(()=>city().neighbors[0].find(z=>state.zones.includes(z))),far=await ev(()=>state.zones.find(z=>z&&!city().neighbors[0].includes(z))??-1);
  let r=await ev(bill,[18,near]);close(r.paid,r.miles*r.rate/4,.03);assert.ok(await ev(()=>currentDay().addons[0][5]>0));
  r=await ev(bill,[12,near]);close(r.paid,r.miles*r.rate/2,.03);
  r=await ev(bill,[3,near]);close(r.paid,r.miles*r.rate,.03);
  if(far>=0){r=await ev(bill,[18,far]);close(r.paid,r.miles*r.rate,.03);await ev(()=>{state.depots[0].tier=4});r=await ev(bill,[18,far]);close(r.paid,r.miles*r.rate/4,.03)}
 },
 async 'no other cost holds power any more, and every dollar is in the report'({ev}){
  await ev(company,[8,120,6]);
  assert.equal(await ev(()=>overhead()),18);assert.equal(await ev(()=>costWeights()[0]),0);
  const r=await ev(()=>{state.reports=[];state.earned=0;const was=state.balance;for(let i=0;i<40;i++)advance(17,false);return {gain:state.balance-was,sum:state.reports.reduce((n,d)=>n+earned(d),0),ok:state.reports.every(d=>sumValues(d.ledger)===d.expenses),power:state.reports.reduce((n,d)=>n+d.power,0),ledger:state.reports.reduce((n,d)=>n+d.ledger[0],0),fares:state.reports.reduce((n,d)=>n+d.fares,0)}});
  assert.equal(r.gain,r.sum);assert.ok(r.ok);assert.equal(r.power,r.ledger);assert.ok(r.power/r.fares>.03&&r.power/r.fares<.13,'Share '+r.power/r.fares);
 },
 async 'avoiding evenings holds cars back, but never strands them'({ev}){
  await ev(company,[8,120,6]);
  const need=(h,b,plan)=>ev(([h,b,plan])=>{state.charging=plan;while(Math.abs(hour()-h)>.01)state.clock+=1;const c={battery:b,model:2,drop:chargers[1]};return needsCharge(c)},[h,b,plan]);
  assert.equal(await need(17,.25,0),true);assert.equal(await need(17,.25,1),false);assert.equal(await need(12,.25,1),true);assert.equal(await need(17,.1,1),true);
  const r=await ev(()=>{const out=[];for(const plan of [0,1]){state.charging=plan;state.reports=[];for(let i=0;i<48;i++)advance(15,false);state.reports=[];for(let i=0;i<96;i++)advance(15,false);out.push([state.reports.reduce((n,d)=>n+d.power,0)/state.reports.reduce((n,d)=>n+d.fares,0),fleet.filter(c=>c.battery<=0).length])}return out});
  assert.ok(r[1][0]<r[0][0],JSON.stringify(r));assert.equal(r[1][1],0);
 },
 async 'the wireless pads rest in the evening, unless cars charge anytime'({ev}){
  await ev(company,[4,60]);
  const r=await ev(()=>{const real=requestRide;requestRide=(c,from)=>park(c,from);state.levels[11]=1;const out=[];
   for(const [plan,h] of [[0,17],[1,17],[1,12]]){state.charging=plan;while(Math.abs(hour()-h)>.01)advance(1,false);for(const c of fleet){clearJourney(c);Object.assign(c,{power:null,waiting:true,waitingSince:state.clock,battery:.5,p:0})}invalidateFleet();advance(5,false);out.push(+(fleet[0].battery-.5).toFixed(3))}
   requestRide=real;return out});
  assert.deepEqual(r,[.05,0,.05]);
 },
 async 'parked cars charge and pay only for the right side of an hour boundary'({ev}){
  const results=await ev(()=>{
   state.paused=true;state.levels[11]=1;state.charging=offPeak;
   const original=requestRide,rows=[];
   requestRide=(c,from)=>park(c,from);
   try{
    for(const n of [33,120]){
     for(const [start,elapsed,bank=false] of [[104,2],[179,2],[104,77],[104,2,true],[179,2,true]]){
      state.depots=[{zone:0,tier:4,addons:bank?[powerBank]:[]}];
      state.charging=bank?anytime:offPeak;
      state.clock=start;state.cars=n;state.accruedPower=0;state.reports=[];state.queue[0]=0;
      fleet=Array.from({length:n},()=>{const c={battery:.5,model:0};park(c,chargers[0]);return c});
      invalidateFleet();
      advance(elapsed,false);
      rows.push({n,start,elapsed,bank,charge:fleet.reduce((v,c)=>v+c.battery,0)/n,
       cost:((currentDay().power||0)+state.accruedPower)/(n*batteryRange(fleet[0])*powerRate(12))});
     }
    }
   }finally{requestRide=original}
   return rows;
  });
  for(const r of results){
   const fraction=r.elapsed===77||r.bank?.02:.01;
   close(r.charge,.5+fraction,.00001);
   // With a bank, both seconds are at half price.
   close(r.cost,r.bank?.01:fraction,.00001);
  }
 },
 async 'Smart Charging reserves the last plug for an empty battery'({ev}){
  const rows=await ev(()=>{
   state.paused=true;state.levels[10]=1;state.charging=smartPlan;state.ports[0]=1;
   const original=requestRide,rows=[];
   requestRide=(c,from)=>park(c,from);
   try{
    for(const count of [2,96,97,120])for(const requests of [0,1]){
     for(const levels of [[.4,.2],[.2,.4],[.4,.9]]){
      state.clock=223;state.cars=count;state.queue[0]=requests;state.arrivalCarry={};state.reports=[];
      fleet=Array.from({length:count},(_,i)=>{const c={battery:levels[i]??1,model:0};park(c,chargers[0]);return c});
      invalidateFleet();advance(2,false); // Midnight raises the reserve and enables top-ups.
      rows.push({count,requests,levels,result:fleet.slice(0,2).map(c=>c.power||'idle')});
     }
    }
   }finally{requestRide=original}
   return rows;
  });
  for(const row of rows)assert.deepEqual(row.result,row.levels[1]===.2?['idle','charging']:['charging','idle'],JSON.stringify(row));
 },
 async 'Smart Charging starts by itself and pays the least'({ev}){
  await ev(company,[8,120,6]);
  assert.equal(await ev(()=>chargePlan()),0);
  await ev(()=>{state.charging=1;state.levels[1]=state.levels[9]=1;show('upgrades');act('level-10')});assert.equal(await ev(()=>chargePlan()),2);
  // What a mile costs, not the share of fares: that depends on luck with rides.
  const r=await ev(()=>{const out=[],real=meterPower;let miles=0,paid=0;
   meterPower=fx=>{const m=real(fx),use=m.use;m.use=(n,z,d)=>{miles+=n;paid+=n*powerRate();use(n,z,d)};return m};
   for(const plan of [0,1,2]){state.charging=plan;for(let i=0;i<48;i++)advance(15,false);miles=paid=0;for(let i=0;i<120;i++)advance(15,false);out.push(paid/miles)}
   meterPower=real;return out});
  assert.ok(r[2]<r[1]&&r[1]<r[0],r.join());
 },
 async 'cities you left and the rate on the dash count power too'({ev}){
  await ev(company,[8,120,6]);await ev(()=>{for(let i=0;i<60;i++)advance(15,false)});
  const r=await ev(()=>[usualPower(),runningShare(),overhead(),rate(),(()=>{state.levels[36]=4;state.reports=[];return [usualPower(),rate()]})()]);
  assert.ok(r[0]>2&&r[0]<14);close(r[1],r[0]+r[2]);assert.ok(r[4][0]<r[0]);assert.ok(r[4][1]>r[3]);
  const pay=await ev(()=>{state.levels[36]=0;const a=cityOutlook(10,120,[0,40,0,0,0,0]).income;state.levels[36]=4;return [a,cityOutlook(10,120,[0,40,0,0,0,0]).income]});assert.ok(pay[1]>pay[0]);
 },
 async 'upgrades that save power say when they pay back'({ev}){
  await ev(company,[8,120,6]);
  const r=await ev(()=>{state.levels[1]=state.levels[9]=1;for(let i=0;i<30;i++)advance(15,false);return [payback(10),payback(8),estimate(10),(()=>{const n=state.cars;state.cars=5;const t=estimate(10);state.cars=n;return t})()]});
  assert.ok(r[0]>0&&r[1]>0,r.join());assert.match(r[2],/Pays back/);assert.equal(r[3],'Applies from 9 cars');
 },
 async 'the Charging page shows the price through the day and the plan'({ev,p}){
  await ev(company,[4,60]);await ev(()=>act('power'));const body=p.locator('#panel .body');
  assert.equal(await body.locator('.hours i').count(),24);assert.match(await body.innerText(),/a mile now/);assert.match(await body.innerText(),/power today/);
  await p.locator('[data-action=charging-1]').click();assert.equal(await ev(()=>chargePlan()),1);
  assert.equal(await p.locator('[data-action=charging-1]').getAttribute('aria-pressed'),'true');
  await p.locator('[data-action=charging-2]').click();assert.deepEqual(await ev(()=>[menu,picked]),['upgrades',10]);
  await ev(()=>{state.levels[10]=1;delete state.charging;act('power')});assert.equal(await p.locator('[data-action=charging-2]').getAttribute('aria-pressed'),'true');
  for(const w of [320,390]){await p.setViewportSize({width:w,height:844});await ev(()=>{act('close');act('power')});await p.waitForTimeout(500);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1&&[...sheet.querySelectorAll('.body *')].every(e=>e.closest('svg')||e.getBoundingClientRect().right<=innerWidth+1)))}
 },
 async 'a game from before this update goes on in the middle of a day'({ev,p}){
  await ev(company,[8,60,6]);
  await ev(()=>{advance(100,false);const d=currentDay();delete state.stations;delete state.accruedPower;for(const d of state.reports){delete d.power;d.addons={0:[0,0,0,5,0]}}state.depots[0].addons=[3];save()});
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.ok(await ev(()=>{state.paused=true;advance(200,false);return state.reports.every(d=>sumValues(d.ledger)===d.expenses&&Object.values(d.ledger).every(n=>Number.isFinite(n)&&n>=0))&&Number.isFinite(state.balance)}));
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
    p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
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
 console.log('Power prices passed');
})().catch(e=>{console.error(e);process.exit(1)});
