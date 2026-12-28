// The Ferris wheel, stadium beams, fireworks, garage doors and stations.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Own the middle of Denver, close enough to see, on a weekday (0 is Monday) and hour.
const company=([day,h,name='Coors Field'])=>{
 state.balance=1e7;state.rides=5e5;state.milestone=99;state.rank=2;state.zones=[0,1,2,3,4];for(const z of state.zones)state.ports[z]=6;
 state.depots=[{zone:0,tier:3}];deployCars(11,1);initDemand();planCharging();state.paused=false;
 state.clock=360*7+((day-3+7)%7)*360+((h-9)*15);if(weekday()!==day||hour()!==Math.floor(h))throw Error('Clock');
 const p=spots().list.find(p=>p.name===name);if(!state.zones.includes(p.zone))state.zones.push(p.zone);
 recenter();view.auto=false;[view.x,view.y]=p.at;view.k=.14;drawMap();scenesAt=0;moveScenes(performance.now());
};
const pin=name=>spots().list.find(p=>p.name===name).el;
const names=()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>a.animationName);
const setup=p=>p.evaluate(([a,b])=>{window.pin=eval(a);window.names=eval(b)},[String(pin),String(names)]);
// The models of every place with games or shows.
const folder=require('path').join(__dirname,'../cities'),night=[...new Set(require('fs').readdirSync(folder).flatMap(f=>[...require('fs').readFileSync(folder+'/'+f,'utf8').matchAll(/look:\[?'(\w+)'[^{}]*games:/g)].map(m=>m[1])))];
assert.ok(night.length>6,night.join());
const checks={
 async 'searchlights shine from lamps that are lit'({ev}){
  const far=await ev(names=>names.map(name=>{
   const svg=sightModel([name,'#7a4fc4'],{light:'night',playing:true}).svg,box=document.createElement('div');box.innerHTML=svg;document.body.append(box);
   const lamps=[...box.querySelectorAll('path')].filter(p=>[p.getAttribute('fill'),p.getAttribute('stroke')].includes('#fffbe0')).map(p=>p.getBBox()),beams=[...box.querySelectorAll('.beam')].map(b=>b.parentNode.getAttribute('transform').match(/-?[\d.]+/g).map(Number));
   box.remove();
   return [name,beams.length,Math.max(...beams.map(([x,y])=>Math.min(...lamps.map(l=>Math.hypot(Math.max(l.x-x,0,x-l.x-l.width),Math.max(l.y-y,0,y-l.y-l.height))))))]}),night);
  for(const [name,beams,gap] of far){assert.equal(beams,2,name);assert.ok(gap<.6,name+' has a beam '+gap+' away from its lamps')}
 },
 async 'the detailed stadiums light up for a night game and stay light enough to draw'({ev}){
  for(const name of night.filter(name=>name!=='mile')){
   const r=await ev(name=>{name=[name,'#7a4fc4'];const at=o=>sightModel(name,{light:'night',...o}).svg;
    return {open:at({}).includes('#fffbe0'),shut:at({open:false}).includes('#fffbe0'),beams:(at({playing:true}).match(/class="beam/g)||[]).length,day:sightModel(name).svg.includes('#fffbe0'),bad:/NaN|undefined/.test(at({})+sightModel(name,{yours:false}).svg),size:at({}).length/sightModel(['mile','#fb4f14'],{light:'night'}).svg.length}},name);
   assert.deepEqual([r.open,r.shut,r.beams,r.day,r.bad],[true,false,2,false,false],name);assert.ok(r.size<1.3,name+' compared to Empower Field '+r.size);
  }
 },
 async 'the wheel turns while the park is open, with its cabins upright'({ev,p}){
  await ev(company,[1,14,'Elitch Gardens']);
  const read=()=>ev(()=>{const w=pin('Elitch Gardens').querySelector('.wheel'),c=w.querySelector('.cabin'),turn=e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return Math.round(Math.atan2(m.b,m.a)*1800/Math.PI)/10};return {on:w.classList.contains('turns'),wheel:turn(w),cabin:turn(c)}});
  const a=await read();await p.waitForTimeout(700);const b=await read();
  assert.ok(a.on&&b.wheel>a.wheel+4,JSON.stringify([a,b]));assert.ok(Math.abs(b.wheel+b.cabin)<1.5,JSON.stringify(b));
  assert.match(await ev(()=>placeStatus(spots().list.find(p=>p.name==='Elitch Gardens'))),/10 PM/);
  await ev(company,[1,21,'Elitch Gardens']);assert.equal((await read()).on,true);
  await ev(company,[1,23,'Elitch Gardens']);assert.equal((await read()).on,false);
 },
 async 'the elevator goes up the tower and back while the park is open'({ev}){
  await ev(company,[1,14,'Elitch Gardens']);
  const at=s=>ev(s=>{const el=pin('Elitch Gardens'),lift=el.querySelector('.lift'),a=lift.getAnimations()[0];if(!a)return null;a.pause();a.currentTime=s*1000;const k=el.offsetWidth/el.querySelector('svg').viewBox.baseVal.width;return -new DOMMatrix(getComputedStyle(lift).transform).f*k/el.offsetHeight},s);
  const r=[];for(const s of [1,5,8.5,13,16.5])r.push(await at(s));
  assert.ok(r[0]===0&&r[1]>.1&&r[2]>.3&&r[2]<.6&&r[3]>.02&&r[3]<r[2]&&r[4]===0,String(r));
  await ev(company,[1,23,'Elitch Gardens']);assert.equal(await at(5),null,'Closed');
 },
 async 'the park’s later closing changes no crowds'({ev}){
  const r=await ev(()=>{const p=spots().list.find(p=>p.name==='Elitch Gardens');return [18,19,20,21,22].map(h=>arriving(p,5,h)+leaving(p,5,h))});assert.deepEqual(r,[0,0,0,0,0]);
 },
 async 'beams sweep during a night game only'({ev}){
  const beams=()=>ev(()=>pin('Coors Field').querySelectorAll('.beam').length);
  await ev(company,[4,20]);assert.equal(await beams(),2);assert.equal(await ev(()=>names().filter(n=>n==='sweep').length),2);
  await ev(company,[4,21]);assert.equal(await beams(),0,'After the game');
  await ev(company,[3,20]);assert.equal(await beams(),0,'No game');
  await ev(company,[6,14,'Empower Field']);assert.equal(await ev(()=>pin('Empower Field').querySelectorAll('.beam').length),0,'By day');
 },
 async 'fireworks end a game once and clear away'({ev,p}){
  await ev(company,[4,20.9]);
  await ev(()=>advance(3,true));assert.equal(await ev(()=>pin('Coors Field').querySelectorAll('.fireworks svg').length),7);
  await ev(()=>celebrate(spots().list.find(p=>p.name==='Coors Field')));assert.equal(await ev(()=>document.querySelectorAll('.fireworks').length),1);
  await p.waitForFunction(()=>!document.querySelector('.fireworks,.cheering'),null,{timeout:12000});
 },
 async 'time away sets off nothing'({ev}){
  await ev(company,[4,20]);assert.equal(await ev(()=>{ready=false;advance(400,false);return document.querySelectorAll('.fireworks').length}),0);
 },
 async 'a garage door opens for a car that leaves or comes in'({ev,p}){
  await ev(company,[1,12]);
  const r=await ev(()=>{
   ready=false;const el=districts[0].depot,look=()=>{scenesAt=0;moveScenes(1e9)},car=fleet[3],shut=()=>{delete el.dataset.door;el.querySelectorAll('.door').forEach(d=>d.classList.remove('open','leaving'))};
   for(const c of fleet){c.power=null;c.waiting=false;c.station=null}
   fleet[5].waiting=true;fleet[5].drop=stops.findIndex(s=>s.zone===1);
   look();shut();look();const out=[el.dataset.door||''];
   car.power='charging';car.station=0;look();out.push(el.querySelectorAll('.door.open').length+' '+el.querySelectorAll('.leaving').length,districts[0].hub.classList.contains('charging'));shut();
   look();out.push(el.dataset.door||'');
   car.power=null;car.station=null;look();out.push(el.querySelectorAll('.door.open').length+' '+el.querySelectorAll('.leaving .out').length,districts[0].hub.classList.contains('charging'));
   return out});
  assert.deepEqual(r,['','1 0',true,'','1 1',false]);
  await p.waitForFunction(()=>!districts[0].depot.dataset.door&&!document.querySelector('.door.open'),null,{timeout:6000});
 },
 async 'everything stops with the game, with less motion and from far away'({ev}){
  await ev(company,[4,20]);assert.ok(await ev(()=>names().includes('sweep')));
  const look=f=>ev(f=>{eval('('+f+')')();scenesAt=0;moveScenes(performance.now()+1e4);return names().filter(n=>['sweep','spin','juice','hum'].includes(n)).length},String(f));
  assert.equal(await look(()=>{state.paused=true}),0,'Paused');assert.ok(await look(()=>{state.paused=false})>0);
  assert.equal(await look(()=>{state.display.motion=true;showMotion()}),0,'Reduce motion');
  await ev(()=>celebrate(spots().list.find(p=>p.name==='Coors Field')));assert.equal(await ev(()=>document.querySelectorAll('.fireworks').length),0);
  assert.equal(await look(()=>{state.display.motion=false;showMotion();state.display.performance=true}),0,'Save battery');
  assert.equal(await look(()=>{state.display.performance=false;view.k=.03}),0,'Far away');
 },
 async 'the cars do the same with and without them'({ev}){
  const r=await ev(()=>{const run=show=>{let seed=7;Math.random=()=>(seed=seed*16807%2147483647)/2147483647;const at=JSON.parse(start);for(const k in state)if(!(k in at))delete state[k];Object.assign(state,at);lately={};resetFleet();for(let i=0;i<120;i++){advance(.5,true);if(show){const r=Math.random;Math.random=()=>.5;scenesAt=0;moveScenes(i*1000);Math.random=r}}return [Math.round(state.balance),state.rides,+state.clock.toFixed(2),fleet.map(c=>c.battery.toFixed(4)).join()]};
   ready=false;state.paused=false;save();const start=JSON.stringify(state);return [run(false),run(true)]});
  assert.deepEqual(r[0],r[1]);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2];let failed=0;
 await Promise.all(Object.entries(checks).filter(([n])=>!only||n.includes(only)).map(async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});await setup(p);
   await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 }));
 await browser.close();if(failed)process.exit(1);console.log('Moving places passed');
})();
