// Run on port 3000. Exercise real border roads, persistence and both fleet stores.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});
 const ev=f=>p.evaluate(f),ready=()=>p.waitForSelector('#loading',{state:'detached'});
 await p.goto('http://127.0.0.1:3000/');await ready();
 const boot=await ev(async()=>{
  state.paused=true;state.balance=1e9;state.rides=1200;state.milestone=99;
  if(studyOffer({topic:48}))throw Error('Missing prerequisite');
  state.levels[7]=1;beginStudy({topic:48});creditResearch(2000);
  act('pick-48');act('level-48');
  if(level(48)!==1||menu!=='regional')throw Error('Unlock failed');
  sheet.close();await loadWorld(cityList[1]);
  const b={...initial(1),city:1,clock:0,trips:[{idle:[53,0,1,0,0]}],ports:{0:2},dividend:300,depots:[{zone:0,tier:0}]};
  state.others={1:b};
  const closed=regionGates(0,1).length;
  state.zones=[0,1,3,8,19,44,49];state.depots.push({zone:0,tier:3});
  initDemand();planCharging();
  for(let i=0;i<5;i++)fleet.push(restoreIdle({idle:[2191,1,i===0?.01:1,7,0,36]}));
  state.cars=fleet.length;invalidateFleet();act('regional');
  return [closed,regionGates(0,1).length,regionQuote({...regionOrder(),qty:5}).rows?.length];
 });
 assert.equal(boot[0],0);assert.ok(boot[1]>0);assert.equal(boot[2],4);
 const field=k=>p.locator('[data-region-field='+k+']');
 await field('qty').fill('2');await field('qty').blur();
 await field('model').selectOption('1');
 if(process.env.SHOTS)await p.waitForTimeout(3600);
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/regional.png'});
 await p.locator('[data-action=regional-send]').click();
 assert.deepEqual(await ev(()=>{
  const r=state.regional,t=r.trips[0],b=state.others[1];
  drawTraffic();sheet.close();
  return [totalCars(),fleet.length,b.cars,r.trips.length,citySpaces(b),t.battery<1,t.duration>0,t.model,t.done,t.pack];
 }),[7,4,1,2,3,true,true,1,7,36]);
 await ev(()=>saveNow());await p.reload();await ready();
 assert.deepEqual(await ev(async()=>{
  const r=state.regional;
  const file=JSON.stringify({game:'glide',format:1,save:snapshot()});
  if(readSave(file).regional.trips.length!==2)throw Error('Backup');
  await switchCity(1);
  const before=capacity();advanceRegional(600,false);
  return [city().id,before,capacity(),fleet.length,totalCars(),state.regional.trips.length,fleet.at(-1).model,fleet.at(-1).tripsDone];
 }),[1,3,5,3,7,0,1,7]);
 console.log('Manual transfers, road routes, charge, capacity, save and city switching passed');
 await ev(async()=>{
  await loadWorld(cityList[0]);state.levels[48]=4;act('regional');
 });
 await field('qty').fill('1');await field('qty').blur();await field('delay').selectOption('1');await field('stay').selectOption('3');
 await p.locator('[data-action=regional-send]').click();
 assert.deepEqual(await ev(()=>{
  const r=state.regional;advanceRegional(10,true);const pending=r.orders.length;
  advanceRegional(6,true);const sent=r.trips.length;
  advanceRegional(600,false);const n=state.others[0].cars;
  advanceRegional(2,true);
  const back=r.trips.length;advanceRegional(600,false);
  return [pending,sent,n,back,r.orders.length,totalCars(),fleet.length];
 }),[1,1,5,1,0,7,3]);
 await ev(()=>{act('regional');act('regional-share')});
 assert.deepEqual(await ev(()=>[capacity(),citySpaces(state.others[0])]),[4,206]);
 await p.locator('[data-action=regional-reverse]').click();await p.locator('[data-action=regional-share]').click();
 assert.deepEqual(await ev(()=>[capacity(),citySpaces(state.others[0])]),[5,205]);
 await field('delay').selectOption('3');await p.locator('[data-action=regional-send]').click();
 await field('delay').selectOption('6');await p.locator('[data-action=regional-send]').click();
 await p.locator('[data-action^=regional-cancel-]').last().click();
 assert.equal(await ev(()=>state.regional.orders[0].due-state.regional.time),45);
 await p.locator('[data-action^=regional-cancel-]').click();
 assert.equal(await ev(()=>state.regional.orders.length),0);
 await field('balance').check();
 assert.ok(await ev(()=>state.regional.pairs[0].auto));
 for(const width of [320,390,800]){
  await p.setViewportSize({width,height:width===800?390:740});
  assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),'fits '+width);
 }
 console.log('Scheduled return, shared spaces and mobile controls passed');
 const balance=await ev(()=>{
  sheet.close();const r=state.regional,pair=r.pairs[0],b=state.others[0];
  state.depots.push({zone:0,tier:4});
  for(let i=0;i<450;i++)fleet.push(restoreIdle({idle:[53,2,1,0,state.clock]}));
  state.cars=fleet.length;invalidateFleet();
  const loads=[regionalLoad(1),regionalLoad(0)],before=totalCars();
  r.next=r.balanceAt=0;advanceRegional(1,true);
  const moved=r.trips.length;
  advanceRegional(1,true);
  const limited=r.trips.length===moved;
  const file=JSON.parse(JSON.stringify({game:'glide',format:1,save:snapshot()}));
  const malformed=()=>{try{readSave(JSON.stringify(file));return false}catch{return true}};
  const valid=!malformed();
  if(moved)file.save.regional.trips[0].gate=999;
  const refused=malformed();pair.auto=false;advanceRegional(600,false);
  return {loads,moved,limited,valid,refused,kept:before===totalCars(),delivered:b.cars===4+moved};
 });
 assert.ok(balance.moved>0&&balance.moved<=10&&balance.kept&&balance.limited&&balance.valid&&balance.refused&&balance.delivered,JSON.stringify(balance));
 assert.deepEqual(errors,[]);console.log('Automatic balancing, conservation and damaged saves passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
