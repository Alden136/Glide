// Operations navigation on touch screens. Serve the game on port 3000.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const errors=[],ev=f=>p.evaluate(f),tap=s=>p.locator(s).tap({timeout:5000});
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:3000/');
   await p.waitForSelector('#loading',{state:'detached'});
   const key='#operations-key',close='#panel .close',tabs='.ops-tabs ';
   assert.equal(await p.isVisible(key),false);
   await ev(()=>{state.levels[47]=1;hud()});
   await tap(key);
   assert.equal(await ev(()=>menu),'automation');
   await tap(tabs+'[data-action=pick-48]');
   assert.deepEqual(await ev(()=>[menu,picked]),['upgrades',48]);
   await tap(close);
   await ev(()=>{state.levels[47]=0;state.levels[48]=1;hud()});
   await tap(key);
   assert.equal(await ev(()=>menu),'regional');
   await tap(tabs+'[data-action=pick-47]');
   assert.deepEqual(await ev(()=>[menu,picked]),['upgrades',47]);
   await tap(close);
   await ev(()=>{state.levels[47]=1;hud()});
   for(const [width,height] of [[390,844],[320,568],[844,390],[1280,800]]){
     await p.setViewportSize({width,height});
     if(process.env.OPS_PREVIEW&&width===390)await p.screenshot({path:'/tmp/mapops.png'});
     await tap(key);
     assert.deepEqual(await ev(()=>[menu,backTo,$('title').textContent]),['regional',null,'Operations']);
     await ev(()=>regionDraft.qty=7);
     await tap(tabs+'[data-action=automation]');
     if(process.env.OPS_PREVIEW&&width===390)await p.screenshot({path:'/tmp/ops.png'});
     assert.equal(await ev(()=>sheet.scrollWidth<=sheet.clientWidth&&menu==='automation'),true);
     await tap(tabs+'[data-action=regional]');
     assert.deepEqual(await ev(()=>[menu,regionDraft.qty]),['regional',7]);
     await tap(close);
   }
   for(const [source,initialTab,other] of [['stats','automation','regional'],['company','regional','automation']]){
     await p.evaluate(a=>act(a),source);
     await tap('#panel [data-action='+initialTab+']');
     await tap(tabs+'[data-action='+other+']');
     await tap('#panel .back');
     assert.equal(await ev(()=>menu),source);
     await tap(close);
   }
   assert.deepEqual(errors,[]);
   console.log('Operations menu passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
