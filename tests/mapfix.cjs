// Pin interaction and keeping the district preview through a research update.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  await p.goto(url);
  await p.waitForSelector('#loading',{state:'detached',timeout:45000});

  // The pin must keep the click through pointer capture, including a click on its icon.
  for(const method of ['click','tap']){
   await p.evaluate(()=>{
    if(sheet.open)act('close');
    state.paused=true;noteRiders(0,12,6);weighDistricts();
    Object.assign(view,{x:districts[0].x,y:districts[0].y+500,k:.12,auto:false});
    drawMap();hud();
   });
   await p.locator('#missed-pin')[method]();
   assert.deepEqual(await p.evaluate(()=>[sheet.open,menu,zoneId]),[true,'district',0],method);
  }

  // The overlay and the map must always agree, even when tabbing to a distant hub.
  assert.deepEqual(await p.evaluate(()=>{
   act('close');
   Object.assign(view,{x:-2600,y:-2400,k:.28,auto:false});drawMap();
   districts[0].hub.focus();
   return [$('districts').scrollLeft,$('districts').scrollTop];
  }),[0,0]);

  // Sloan's Lake becomes available while its preview is on screen.
  assert.deepEqual(await p.evaluate(()=>{
   state.zones=[0,1,2,3];initDemand();planCharging();state.balance=1e9;
   beginStudy({city:0,region:1});act('zone-9');
   const before=!!sheet.querySelector('[data-action=unlock]');
   creditResearch(lab().now.total);
   return [before,zoneId,$('title').textContent===districts[9].name,!!sheet.querySelector('[data-action=unlock]')];
  }),[false,9,true,true]);
  assert.deepEqual(errors,[]);
  console.log('Map pin clicks, taps, keyboard focus and district preview refresh passed');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
