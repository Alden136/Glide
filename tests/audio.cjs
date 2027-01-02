// Run against a local server on port 3000 with the shipped audio assets.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 try{
  const page=await browser.newPage({viewport:{width:360,height:780}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(r.url().endsWith('.mp3'))requests.push(r.url())});
  const ready=()=>page.waitForSelector('#loading',{state:'detached'});
  const settings=async()=>{
   await page.evaluate(()=>{state.paused=true;act('settings')});
   await page.click('.mix summary');
  };
  await page.goto('http://127.0.0.1:3000/');await ready();
  assert.equal(requests.length,0);
  await settings();
  const ev=f=>page.evaluate(f);
  assert.equal(await ev(()=>sheet.scrollWidth<=sheet.clientWidth),true);
  assert.deepEqual(await ev(()=>mixLevels()),[85,79,40,81,67,29]);
  await page.selectOption('[data-display=soundPreset]','Minimal');
  assert.deepEqual(await ev(()=>mixLevels()),[73,0,0,80,53,0]);
  await page.locator('[data-mix="1"]').press('ArrowRight');
  assert.equal(await ev(()=>state.display.soundPreset),'Custom');
  await ev(()=>saveNow());await page.reload();await ready();await settings();
  assert.deepEqual(await ev(()=>mixLevels()),[73,1,0,80,53,0]);
  await page.selectOption('[data-display=soundPreset]','Immersive');
  await page.click('#play-example');
  await page.waitForFunction(()=>example?.sources.length===testRide.length);
  await page.click('#play-example');
  await page.selectOption('#sound-example','reel');await page.click('#play-example');
  await page.waitForFunction(()=>example?.sources.length===1);
  await page.click('#play-example');
  assert.equal(await ev(()=>example),null);
  const decoded=await ev(async()=>{
   const keys=Object.values(soundGroups).flatMap(Object.keys),bad=[];
   for(const id of keys){
    const clip=await getClip(id).pending;
    if(!clip||clip.duration<.025||!clip.getChannelData(0).some(v=>Math.abs(v)>.01))bad.push(id);
   }
   return {bad,total:keys.length,bytes:decodedBytes,cities:cityList.every(c=>!!soundGroups.Cities[cityAudio[c.id]])};
  });
  assert.deepEqual(decoded.bad,[]);assert.equal(decoded.total,83);
  assert.ok(decoded.bytes<=20*1024*1024&&decoded.cities);
  console.log('All 83 clips decoded, previews and saved mixes passed');
  const result=await ev(()=>{
   sheet.close();state.paused=false;resetSoundscape();
   const original={k:view.k,mapHits,following,selectedCar};
   view.k=.01;updateSoundscape(1000);
   const wide=soundLayers.get('map').id;
   view.k=.2;updateSoundscape(1500);
   const street=soundLayers.get('map').id;
   const heard=[],real=playClip;window.playClip=id=>heard.push(id);
   mapHits=Array.from({length:1000},(_,i)=>({x:width/2+i/10,y:midY,car:{phase:0,model:3,p:.2,arrival:.4,board:.1,curb:.92,period:30}}));
   const car=mapHits[0].car;resetSoundscape();
   nearbySounds(2000);
   const count=heardCars.size;
   following=true;selectedCar=car;
   for(const [phase,p] of [[0,.39],[1,.4],[1,.47],[2,.5],[3,.93]]){
    Object.assign(car,{phase,p});nearbySounds(2200+p*1000);
   }
   const focused=heardCars.size;
   state.paused=true;updateSoundscape(4000);
   window.playClip=real;view.k=original.k;({mapHits,following,selectedCar}=original);
   return {wide,street,count,focused,heard,layers:soundLayers.size};
  });
  assert.equal(result.wide,'region');assert.equal(result.street,'curb');
  assert.equal(result.count,4);assert.equal(result.focused,1);assert.equal(result.layers,0);
  assert.deepEqual(result.heard,['motor3','coast','unlock','handle','boarding','shut','motor3','arrive']);
  console.log('Zoom, pause, 1,000 visible cars and curb transitions passed');
  // A menu over the map leaves the background sound playing; pausing does not.
  const menus=await ev(()=>{
   const layers=()=>[...soundLayers].map(([slot,l])=>slot+':'+l.id).sort();
   state.paused=false;resetSoundscape();updateSoundscape(1000);const map=layers();
   const seen=['upgrades','settings'].map((m,i)=>{show(m);updateSoundscape(2000+i*500);return {open:sheet.open,layers:layers(),cars:heardCars.size}});
   sheet.close();state.paused=true;updateSoundscape(5000);
   return {map,seen,paused:layers()};
  });
  assert.ok(menus.map.length>=3);
  for(const m of menus.seen){assert.ok(m.open);assert.deepEqual(m.layers,menus.map);assert.equal(m.cars,0)}
  assert.deepEqual(menus.paused,[]);
  console.log('Background sound stays on under menus');
  const cues=await ev(()=>{
   const real=playSound,heard=[];window.playSound=id=>heard.push(id);
   const ride=n=>{lastFare=performance.now()-n;fareSound({fare:10,miles:1})};
   resetSoundscape();ride(9000);ride(10);ride(15);ride(4500);
   for(let i=0;i<15;i++)ride(100);
   ride(7000);
   const reports=state.reports;state.paused=false;const d=newDay(0);state.reports=[d,{...d,fares:50}];
   reportSounds(1000);d.fares=60;reportSounds(2000);reportSounds(3000);
   d.queue=10;reportSounds(4000);d.missed=4;reportSounds(5000);
   d.missed=9;reportSounds(50000);
   state.paused=true;state.reports=reports;window.playSound=real;return heard;
  });
  assert.deepEqual(cues,['fare','batch','payout','record','queue','missed']);
  await page.reload();await ready();await settings();
  await page.selectOption('[data-display=sound]','Off');
  await page.waitForFunction(()=>audio.state==='suspended');
  assert.ok(await page.isDisabled('#play-example'));
  await page.selectOption('[data-display=sound]','Normal');
  await page.waitForFunction(()=>audio.state==='running');
  assert.deepEqual(errors,[]);
  console.log('Fare grouping, alert cooldown, mute and resume passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
