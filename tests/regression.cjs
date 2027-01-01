// Serve game/ on port 3000, then run with Node and Playwright.
// Set GLIDE_HTML to an absolute path to exercise the single-file export.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:3000/';
  if(process.env.GLIDE_HTML)await page.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  const ready=()=>page.waitForSelector('#loading',{state:'detached',timeout:8000});
  await page.goto(url);
  await ready();
  await page.evaluate(()=>act('pause'));

  // Drag from a marker, release over the HUD, then hover back over the map.
  const box=await page.locator('[data-zone="1"]').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+16);
  await page.mouse.down();
  await page.mouse.move(95,125,{steps:10});
  await page.mouse.up();
  // The map may coast for a moment after the drag.
  await page.waitForFunction(()=>!mapMove&&!mapQueued);
  const center=await page.evaluate(()=>[view.x,view.y]);
  await page.mouse.move(132,335);
  // The end of a drag may still line up with the pixels of the screen.
  assert.ok(await page.evaluate(([x,y])=>Math.hypot(view.x-x,view.y-y)*view.k<1,center));
  await page.locator('[data-action=center]').tap();
  await page.locator('[data-zone="1"]').tap();
  assert.equal(await page.evaluate(()=>menu),'zone');
  await page.locator('[data-action=unlock]').tap();
  assert.equal(await page.evaluate(()=>sheet.open),false,'A purchase from the map returns to the map');
  assert.deepEqual(await page.evaluate(()=>[state.balance,state.earned,earned(currentDay()),currentDay().grant]),[500,250,250,250]);
  await page.evaluate(()=>{state.levels[3]=state.levels[7]=1;openStrategy()});
  await page.locator('#auto-moves').uncheck();
  await page.reload();await ready();
  await page.evaluate(()=>{
   if(state.autoMoves!==false||expansionGrant()||state.balance!==500)throw Error('expansion reload');
   state.balance=zonePrice(0,2);show('zone',2);act('unlock');
   if(state.balance!==0||state.earned!==250)throw Error('repeated expansion grant');
   state.autoMoves=true;
   state.queue={0:2,1:30,2:0};
   requestRide(fleet[0],0);
   if(fleet[0].power||fleet[0].waiting)throw Error('AI moved before matching');
   state.research={done:Object.fromEntries(cityList.map(c=>[c.id,regions[c.id].map((_,i)=>i)])),topics:Object.keys(topics).map(Number),now:null};
   for(let n=1;n<districts.length;n++){
    state.zones=Array.from({length:n},(_,i)=>i);
    const prices=nextZones().map(i=>zonePrice(0,i));
    if(!Number.isFinite(zonePrice())||Math.min(...prices)!==zonePrice()||Math.abs(zonePrice(4)-.6*zonePrice())>25)throw Error('district price '+n);
   }
  });

  await page.evaluate(()=>{
   const check=(ok,name)=>{if(!ok)throw Error(name)};
   const fresh=()=>{sheet.close();state={...initial(),paused:true};resetFleet();return fleet[0]};
   let c=fresh();
   c.drop=33;c.battery=.93;sendToStation(c);fillPorts();powerPosition(c);hud();
   show('stats');advance(3,true);
   check(rate()>0&&$('income').textContent==='+'+short(rate())+' a minute'&&$('projection').textContent===money(rate())+'/min','income after charging');

   c=fresh();selectedModel=1;show('buy');advance(21,true);
   check($('unlock-model').textContent===fmt(models[1][2]-1)+' more rides to unlock','showroom progress');
   state.levels[13]=3;show('demand');
   check(sheet.textContent.includes('50%'),'surge display');

   c=fresh();advance(361,false);
   const yesterday=state.reports[1];
   yesterday.seconds=359.9999999999996;
   check(dayContent(yesterday).includes('9:00 AM – 9:00 AM'),'service day end');
   check(state.earned===state.reports.reduce((n,d)=>n+earned(d),0),'income reconciliation');

   c=fresh();state.zones.push(1);initDemand();planCharging();
   // This contract is 1,650 m away. The closest Downtown pickup is 521 m away.
   state.contracts[1]=6;openStrategy(1);act('startplan');requestRide(c,0);
   check(stops[c.pickup].zone===1&&assigned(state.plan)===0&&state.plan.run.sent===0,'contract outside priority radius');

   c=fresh();
   for(const id of districts[0].stationIds)if(id!==33)nearest[id].meters=Infinity;
   requestRide(c,33);
   check(c.waiting&&!c.power,'full car must wait when no safe trip exists');

   c=fresh();state.levels[23]=1;state.levels[1]=3;
   express(c,33,false);connect(c);c.tripsDone=9;c.chargeNext=true;
   for(let t=0;t<180&&c.tripsDone===9;t++)advance(1,false);
   check(c.power==='service'&&c.drop===terminal&&!c.chargeNext,'tenth trip at DEN');
   save();
  });
  await page.reload();await ready();
  await page.evaluate(()=>{
   const c=fleet[0];
   if(!state.paused||c.power!=='service')throw Error('maintenance reload');
   advance(60,false);
   if(c.power||c.pickup!==terminal||c.drop!==33||c.chargeNext||Math.abs(currentDay().service-5)>1e-6)throw Error('DEN return');
   // Page hide will autosave once more before reloading.
   delete state.reports;
   save();
  });
  await page.reload();await ready();
  assert.ok(await page.evaluate(()=>state.rides===1&&fleet[0].pickup===terminal&&currentDay().seconds===0));
  assert.deepEqual(errors,[]);
  console.log('Glide regressions passed');
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
