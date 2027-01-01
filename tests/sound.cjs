// Sound effects: when they play, how loud and long they are, and that they stay out of the way.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.balance=2e6;state.zones=[0,1,2,3];
 state.depots.push({zone:0,tier:3});for(const z of state.zones)state.ports[z]=6;
 state.levels[24]=2;initDemand();planCharging();deployCars(60,1);advance(200,false,true);recenter();hud();save();
};
// Record what is asked for, in place of playing it.
const listen=()=>{window.heard=[];const real=playSound;window.playSound=(name,n)=>{heard.push(name);return real(name,n)}};
const heard=()=>{const all=window.heard;window.heard=[];return all};
const checks={
 async 'every sound is clean, prompt and short'({ev}){
  const all=await ev(async()=>{
   const out={};
   for(const name of Object.keys(sounds))for(const n of [1,4,99]){
    const ctx=new OfflineAudioContext(1,44100*4,44100);
    sounds[name](soundDesk(ctx,volumes.Loud),0,n);
    const d=(await ctx.startRendering()).getChannelData(0);
    let peak=0,first=-1,last=0,sum=0;
    d.forEach((v,i)=>{const a=Math.abs(v);if(a>peak)peak=a;sum+=v*v;if(a>.004){if(first<0)first=i;last=i}});
    out[name+' '+n]={peak,first:first/44100,last:last/44100,energy:Math.sqrt(sum/44100)};
   }
   return out;
  });
  assert.ok(Object.keys(all).length>=36);
  for(const [name,s] of Object.entries(all)){
   assert.ok(s.peak>.02&&s.peak<.95,name+' peaks at '+s.peak);
   assert.ok(s.first>=0&&s.first<.03,name+' starts after '+s.first);
   assert.ok(s.last<2.6,name+' lasts '+s.last);
  }
  // What plays most often is the softest.
  assert.ok(all['tap 1'].energy<all['upgrade 1'].energy/2);assert.ok(all['fare 1'].energy<all['milestone 1'].energy/2);
 },
 async 'each action has its own sound, once'({ev,p}){
  await ev(company);await ev(listen);
  await ev(()=>{state.display.fares=false}); // the game runs for a moment below
  const press=async a=>{await p.locator('[data-action="'+a+'"]:visible').first().click();return ev(heard)};
  assert.deepEqual(await press('garage'),['open']);
  assert.deepEqual(await press('more'),['more']);assert.deepEqual(await press('fewer'),['fewer']);
  assert.deepEqual(await press('purchase'),['car']);
  assert.deepEqual(await press('depots'),['tap']);
  assert.deepEqual(await press('newdepot'),['tap']);
  await ev(()=>{depotDraft.zone=1;show('construction')});
  assert.deepEqual(await press('construct'),['build']);
  assert.deepEqual(await press('upgrades'),['tap']);
  await ev(()=>act('pick-0'));assert.deepEqual(await press('level-0'),['upgrade']);
  assert.deepEqual(await press('report'),['print']);
  await ev(()=>act('marketing'));assert.deepEqual(await press('launchad'),['radio']);
  await ev(()=>act('district-1'));assert.deepEqual(await press('port-1'),['plug']);
  await ev(()=>act('zone-4'));assert.deepEqual(await press('unlock'),['district']);
  // Coming from the Districts tab, it opens again after the purchase and covers the speed key.
  assert.equal(await ev(()=>menu),'expand');await ev(()=>act('close'));await ev(heard);
  assert.deepEqual(await press('speed'),['speed']);
  assert.deepEqual(await press('pause'),['resume']);assert.deepEqual(await press('pause'),['pause']);
  await press('expand');assert.deepEqual(await press('close'),['close']);
 },
 async 'a purchase that did not happen does not sound like one'({ev,p}){
  await ev(company);await ev(listen);await ev(()=>act('garage'));
  await ev(()=>{const b=sheet.querySelector('[data-action=purchase]');state.balance=0;b.disabled=false;b.click()});
  assert.deepEqual(await ev(heard),['tap']);
 },
 async 'nothing starts before the first tap'({ev,p}){
  assert.equal(await ev(()=>{playSound('milestone');return audio}),null);
  await p.locator('.keys [data-action=garage]').click();
  assert.equal(await ev(()=>audio.state),'running');
 },
 async 'fares ring now and then, not all at once'({ev}){
  await ev(company);await ev(listen);
  assert.deepEqual(await ev(()=>{for(let i=0;i<50;i++)fareSound();const n=heard.length;window.heard=[];return n}),1);
  // Quiet while a panel is open, and when turned off.
  assert.equal(await ev(()=>{lastFare=-1e9;act('garage');fareSound();sheet.close();const n=heard.length;state.display.fares=false;fareSound();return n+heard.length}),0);
 },
 async 'a finished ride on the map rings and a milestone plays its fanfare'({ev,p}){
  await ev(listen);
  await ev(()=>{state.rides=24;lastFare=-1e9;for(let i=0;i<4000&&state.rides<25;i++){tick(Date.now());advance(.05,true);renderTraffic()}});
  const all=await ev(heard);
  assert.ok(all.includes('fare')&&all.includes('milestone'),all.join());
 },
 async 'the volume is a setting that is kept'({ev,p,ready}){
  await ev(()=>act('settings'));
  assert.equal(await p.locator('[data-display=sound]').inputValue(),'Normal');
  await p.selectOption('[data-display=sound]','Off');
  await ev(()=>{sheet.close();save()});
  await p.locator('.keys [data-action=garage]').click();
  assert.notEqual(await ev(()=>audio?.state),'running');
  await p.reload();await ready();
  assert.equal(await ev(()=>state.display.sound),'Off');
 },
 async 'a save from before sound starts at the normal volume'({ev,p,ready}){
  await ev(()=>{delete state.display.sound;delete state.display.fares;state.display.routes='Off';return saveNow().then(()=>{ready=false})});
  await p.reload();await ready();
  assert.deepEqual(await ev(()=>[state.display.sound,state.display.fares,state.display.routes]),['Normal',true,'Off']);
 },
 async 'sound stops when the game is out of sight'({ev,p}){
  await p.locator('.keys [data-action=garage]').click();
  const set=v=>ev(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))},v);
  await set(true);await p.waitForFunction(()=>audio.state==='suspended');
  await set(false);await p.locator('#panel .close').click();await p.waitForFunction(()=>audio.state==='running');
 },
 async 'taps work on older saves and when choosing a sound fails'({ev,p}){
  await ev(()=>{state.projects={2:true};state.balance=1e4});
  await p.locator('.keys [data-action=garage]').click();await p.locator('#panel [data-action=purchase]').click();
  assert.equal(await ev(()=>fleet.length),2);
  await ev(()=>{window.tapSound=window.soundMark=()=>{throw Error('broken')}});
  await p.locator('#panel [data-action=purchase]').click();assert.equal(await ev(()=>fleet.length),3);
 },
 async 'the game plays on when sound is not available'({ev,p}){
  await ev(()=>{window.AudioContext=function(){throw Error('no sound')}});
  await p.locator('.keys [data-action=garage]').click();await p.locator('#panel [data-action=purchase]').click();
  assert.equal(await ev(()=>fleet.length),2);
 }
};
(async()=>{
 const failures=[],only=process.argv[2];
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks).filter(([n])=>!only||n.includes(only));
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ready,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+String(e.message).split('\n').slice(0,14).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 console.log(failures.length?failures.length+' of '+Object.keys(checks).length+' checks failed':'Sound passed');
 process.exitCode=failures.length?1:0;
})();
