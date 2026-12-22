// Upgrades bought for one district: fares, riders and speed.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2,8];state.balance=5e5;state.depots.push({zone:0,tier:3});
 for(const z of [1,2])state.ports[z]=2;initDemand();planCharging();deployCars(20,1);
 const b={...initial(1),cars:12,startingCars:1,zones:[0,1],dividend:300,ports:{0:3}};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};recenter();hud();save();
};
const checks={
 async 'buying a level costs its price and stays in that district'({p,ev}){
  await ev(company);await ev(()=>show('district',8));
  const tiles=p.locator('#panel .perk');assert.equal(await tiles.count(),3);
  const [price,before]=await ev(()=>[perkPrice(8,0),state.balance]);
  assert.match(await tiles.nth(0).innerText(),new RegExp('Fares\\s+0 → 5%\\s+\\$'+price.toLocaleString('en-US')));
  await tiles.nth(0).click();
  assert.deepEqual(await ev(()=>[state.balance,perk(8,0),perk(8,1),perk(2,0),sheet.open,menu,zoneId]),[before-price,1,0,0,true,'district',8]);
  assert.match(await tiles.nth(0).innerText(),/5 → 10%/);
  assert.ok(await ev(()=>perkPrice(8,0))>price,'The next level costs more');
  assert.equal(await tiles.nth(0).locator('.filled').count(),1);
  assert.ok(await ev(()=>state.reports[0].changes.includes('district upgrades')));
 },
 async 'levels end at five and need the money'({p,ev}){
  await ev(company);await ev(()=>{state.balance=perkPrice(8,2)-1;show('district',8)});
  assert.ok(await p.locator('#panel .perk').nth(2).isDisabled());
  await ev(()=>act('perk-2'));assert.equal(await ev(()=>perk(8,2)),0);
  await ev(()=>{state.balance=1e7;show('district',8);for(let i=0;i<9;i++)act('perk-2')});
  assert.equal(await ev(()=>perk(8,2)),5);
  assert.match(await p.locator('#panel .perk').nth(2).innerText(),/\+20%/);
  assert.ok(await p.locator('#panel .perk').nth(2).isDisabled());
  const kept=await ev(()=>state.balance);await ev(()=>act('perk-2'));assert.equal(await ev(()=>state.balance),kept);
  // Nothing sells outside the page of a district you own.
  await ev(()=>{act('close');act('perk-0');show('zone',3);act('perk-0');show('district',8);act('perk-7');act('perk-x')});
  assert.deepEqual(await ev(()=>[state.balance,state.perks]),[kept,{8:[0,0,5]}]);
 },
 async 'fares rise only for rides that start there'({ev}){
  await ev(company);
  const fares=()=>ev(()=>[0,1,2,8].map(z=>{
   const c={model:0,battery:1,p:0};for(let i=0;i<60&&!c.roadIds;i++)requestRide(c,districts[z].stationIds[3]);
   return passengerFare(c,4,false,false,z);
  }));
  const before=await fares();await ev(()=>{state.perks={8:[4,0,0]}});const after=await fares();
  assert.deepEqual(after.slice(0,3),before.slice(0,3));assert.ok(Math.abs(after[3]-1.2*before[3])<=1.2,before[3]+' to '+after[3]);
  // The booking itself carries it, and a rider coming back from the next city does not.
  const r=await ev(()=>{
   const at=c=>{quote(c);return c.fullFare},c={model:0,battery:1,p:0};
   for(let i=0;i<60&&!(c.roadIds&&!c.intercity);i++)requestRide(c,districts[1].stationIds[3]);
   if(!c.roadIds)throw Error('No ride');
   state.perks={};const plain=at(c);state.perks={[stops[c.pickup].zone]:[5,0,0]};return [plain,at(c)];
  });
  assert.ok(Math.abs(r[1]-1.25*r[0])<=1.2,String(r)); // whole dollars
 },
 async 'more riders ask for cars and cars drive faster'({ev}){
  await ev(company);
  const read=()=>ev(()=>[marketDemand(8),marketDemand(2),speedFactor(8),speedFactor(2)]);
  const a=await read();await ev(()=>{state.perks={8:[0,3,5]}});const b=await read();
  assert.ok(Math.abs(b[0]/a[0]-1.3)<1e-9);assert.equal(b[1],a[1]);assert.ok(Math.abs(a[2]/b[2]-1.2)<1e-9);assert.equal(b[3],a[3]);
 },
 async 'levels are kept per city, in saves and in files'({p,ev,ready}){
  await ev(company);await ev(()=>{show('district',1);act('perk-1');act('perk-0');save()});
  await p.reload();await ready();assert.deepEqual(await ev(()=>state.perks),{1:[1,1,0]});
  await ev(()=>switchCity(1));assert.deepEqual(await ev(()=>[perk(1,1),marketDemand(1)===city().demand[1]*localDemand(1,hour())*cycles[(Math.floor(state.clock/45)+3)%8]]),[0,true]);
  await ev(()=>{show('district',1);act('perk-2')});
  await ev(()=>switchCity(0));assert.deepEqual(await ev(()=>[state.perks,state.others[1].perks]),[{1:[1,1,0]},{1:[0,0,1]}]);
  const file=change=>ev(change=>{const s=JSON.parse(JSON.stringify(snapshot()));new Function('s',change)(s);
   try{return JSON.stringify(readSave(JSON.stringify({game:'glide',format:1,save:s})).perks)}catch(e){return e.message}},change);
  assert.equal(await file(''),'{"1":[1,1,0]}');assert.equal(await file('delete s.perks;delete s.others[1].perks'),undefined);
  for(const bad of ['s.perks={1:[9,0,0]}','s.perks={99:[1,0,0]}','s.perks={1:[1,0]}','s.perks={1:5}','s.perks=[]','s.perks=7','s.others[1].perks={1:[-1,0,0]}','s.perks={1:[.5,0,0]}'])assert.match(await file(bad),/damaged/,bad);
 },
 async 'the whole district stays in sight above its page'({ev}){
  await ev(company);
  for(const z of [0,1,2,8]){
   const r=await ev(z=>{state.levels[22]=1;show('district',z);const ys=districts[z].shape.map(p=>screen(...p)[1]+$('map').getBoundingClientRect().top);
    return [Math.min(...ys)-$('time').getBoundingClientRect().top,sheet.getBoundingClientRect().top-Math.max(...ys)]},z);
   assert.ok(r[0]>0&&r[1]>0,z+': '+r);
  }
 },
 async 'the upgrades fit the page'({p,ev}){
  await ev(company);await ev(()=>{state.perks={8:[4,5,2]}});
  for(const [w,h] of [[390,844],[320,568],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await ev(()=>show('district',8));await p.waitForTimeout(100);
   const r=await ev(()=>{const b=sheet.querySelector('.body'),box=sheet.getBoundingClientRect();return {wide:sheet.scrollWidth-sheet.clientWidth,
    cut:[...sheet.querySelectorAll('.perk')].filter(e=>e.scrollWidth>e.clientWidth+1||[...e.children].some(c=>c.getBoundingClientRect().right>e.getBoundingClientRect().right)).length,
    bottom:Math.max(...[...sheet.querySelectorAll('.offer')].map(e=>e.getBoundingClientRect().bottom))-box.bottom,tops:new Set([...sheet.querySelectorAll('.perk')].map(e=>Math.round(e.getBoundingClientRect().top))).size}});
   assert.ok(r.wide<=0&&r.cut===0&&r.tops===1,w+' '+JSON.stringify(r));if(h>600)assert.ok(r.bottom<=0,'Needs scrolling at '+w+': '+r.bottom);
  }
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
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await p.goto(url);await ready();
    await check({p,ready,ev:(f,arg)=>p.evaluate(f,arg)});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,10).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('District upgrades passed');
})().catch(e=>{console.error(e);process.exit(1)});
