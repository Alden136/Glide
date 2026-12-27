// Missed riders: how bad it is, why, and a pin that is only there when needed.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=([zones,cars])=>{
 state.paused=true;state.balance=5e6;state.rides=1e5;state.milestone=99;state.zones=Array.from({length:zones},(_,i)=>i);for(const z of state.zones)state.ports[z]=10;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,1);
 Object.assign(view,{x:districts[0].x,y:districts[0].y+400,k:.12,auto:false});drawMap();hud();
};
// An hour in which these riders of a district were missed and served.
const hourOf=(z,missed,taken)=>{noteRiders(z,missed,taken);state.clock=(Math.floor(state.clock/15)+1)*15;weighDistricts();drawMap()};
const pin=()=>{const e=$('missed-pin');return e.hidden?null:[e.dataset.action,e.innerText.trim()]};
const checks={
 async 'a district only gets the pin while it misses many of its riders'({ev}){
  await ev(company,[8,10]);await ev(`window.hourOf=${hourOf};window.pin=${pin}`);
  assert.equal(await ev(()=>pin()),null);
  // Hundreds missed today, but few of those who asked.
  assert.equal(await ev(()=>{currentDay().missedIn={0:300};hourOf(0,4,60);return pin()}),null,'A small share');
  assert.equal(await ev(()=>{hourOf(1,2,1);return pin()}),null,'Too few riders to tell');
  const shown=await ev(()=>{hourOf(0,40,40);return pin()});assert.equal(shown[0],'district-0');assert.match(shown[1],/^4\d% missed$/);
  assert.ok(await ev(()=>{hourOf(0,20,60);return pin()}),'It does not come and go around one number');
  assert.equal(await ev(()=>{hourOf(0,0,70);hourOf(0,0,70);return pin()}),null,'Gone once the riders are served');
  assert.ok(await ev(()=>currentDay().missedIn[0]>=300));
 },
 async 'the pin marks the district that misses the most'({ev}){
  await ev(company,[8,10]);await ev(`window.hourOf=${hourOf};window.pin=${pin}`);
  await ev(()=>{noteRiders(0,20,10);hourOf(5,60,20)});
  assert.equal(await ev(()=>worstDistrict()),5);
 },
 async 'one small district does not raise the pin in a big city'({ev}){
  await ev(company,[60,10]);await ev(`window.hourOf=${hourOf}`);
  assert.deepEqual(await ev(()=>{for(const z of state.zones)noteRiders(z,1,20);hourOf(9,12,2);return [worstDistrict(),!!isShort(9)]}),[-1,true]);
  assert.equal(await ev(()=>{hourOf(9,60,2);return worstDistrict()}),9);
 },
 async 'nothing is carried over to another game or city'({ev}){
  await ev(company,[8,10]);await ev(`window.hourOf=${hourOf}`);
  assert.equal(await ev(()=>{hourOf(0,60,20);return worstDistrict()}),0);
  assert.equal(await ev(()=>{const was=state;state={...state};const n=worstDistrict();state=was;return n}),-1,'Another game');
  assert.equal(await ev(()=>{hourOf(0,60,20);state.city=1;const n=worstDistrict();state.city=0;return n}),-1,'Another city');
 },
 async 'the share is counted in every district and adds up'({ev}){
  await ev(company,[8,14]);
  const r=await ev(()=>{state.reports=[];for(let i=0;i<300;i++)advance(1,false);const d=currentDay(),sum=o=>Object.values(o).reduce((a,b)=>a+b,0);return {missed:[sum(d.missedIn),d.missed],taken:[sum(d.acceptedIn),d.accepted]}});
  assert.ok(r.missed[1]>20&&r.taken[1]>20);assert.ok(Math.abs(r.missed[0]-r.missed[1])<1e-6);assert.equal(r.taken[0],r.taken[1]);
 },
 async 'every count comes with its share'({p,ev}){
  await ev(company,[8,10]);
  await ev(()=>{const d=currentDay();Object.assign(d,{missed:224,accepted:5376,missedIn:{0:224,2:3},acceptedIn:{0:776,2:997}});act('district-0')});
  assert.match(await p.locator('#here-missed').innerText(),/^224 missed today · 22%$/);
  await ev(()=>act('demand'));assert.equal(await p.locator('[data-missed="0"]').innerText(),'224 missed · 22%');assert.equal(await p.locator('[data-missed="2"]').innerText(),'3 missed · under 1%');
  await ev(()=>act('report'));assert.match(await p.locator('.receipt .specs').innerText(),/224\s+missed · 4%/i);
 },
 async 'a day that began before the update shows no wrong share'({p,ev}){
  await ev(company,[8,10]);
  await ev(()=>{const d=currentDay();delete d.acceptedIn;d.missedIn={0:30};noteRiders(0,0,5);act('district-0')});
  assert.equal(await p.locator('#here-missed').innerText(),'30 missed today');
 },
 async 'the district page names the cause and leads to what helps'({p,ev}){
  await ev(company,[8,30]);await ev(`window.hourOf=${hourOf}`);
  assert.equal(await ev(()=>{act('district-0');return ($('here-why').innerText+$('here-cause').innerText).trim()}),'','No advice without a problem');
  await ev(()=>{hourOf(0,60,20);for(const c of fleet){c.power=null;c.waiting=false}});
  const read=async change=>{await ev(change);await ev(()=>{act('district-0');updateDistrict()});return (await p.locator('#here-why').innerText())+' · '+(await p.locator('#here-cause').innerText())};
  assert.equal(await read(()=>{}),'Not enough cars · Buy cars');await p.locator('#here-cause button').click();assert.equal(await ev(()=>menu),'buy');
  assert.equal(await read(()=>{state.depots[0].tier=0}),'Your garage is full · Depots');await p.locator('#here-cause button').click();assert.equal(await ev(()=>menu),'depots');
  assert.equal(await read(()=>{state.depots[0].tier=4;fleet.forEach((c,i)=>c.waiting=i<8)}),'Free cars are elsewhere · Send cars');await p.locator('#here-cause button').click();assert.equal(await ev(()=>menu),'strategy');
  assert.equal(await read(()=>fleet.forEach((c,i)=>{c.waiting=false;c.power=i<9?'queue':null;c.station=i<6?3:1})),'Cars wait for plugs · Add plugs');await p.locator('#here-cause button').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['station',3]);
  assert.equal(await read(()=>fleet.forEach((c,i)=>{c.power=i<9?'workshop':null})),'Cars wait for service · Depots');
 },
 async 'the button stays put and usable while the numbers refresh'({p,ev}){
  await ev(company,[8,30]);await ev(`window.hourOf=${hourOf}`);await ev(()=>{hourOf(0,60,20);act('district-0');window.was=$('here-cause').querySelector('button')});
  assert.ok(await ev(()=>{for(let i=0;i<3;i++){currentDay().missedIn[0]=70+i;updateDistrict()}return was.isConnected}));
  const top=()=>ev(()=>sheet.querySelector('.offers').offsetTop);
  let y=await top();await ev(()=>{hourOf(0,0,200);hourOf(0,0,200);updateDistrict()});assert.equal(await ev(()=>!!isShort(0)),false);assert.equal(await top(),y,'Advice that goes does not move the page');
  await ev(()=>act('district-0'));y=await top();assert.equal(await ev(()=>$('here-cause').innerText),'');
  await ev(()=>{hourOf(0,900,20);updateDistrict()});assert.ok(await ev(()=>!!isShort(0)));assert.equal(await top(),y,'Nor does advice that comes');
  await ev(()=>{act('district-0');window.was=$('here-cause').querySelector('button')});
  for(const width of [320,390]){await p.setViewportSize({width,height:740});assert.ok(await ev(()=>{const b=was.getBoundingClientRect(),s=sheet.getBoundingClientRect();return b.height>=44&&b.right<=s.right&&sheet.scrollWidth<=sheet.clientWidth+1}),width+' wide')}
 },
 async 'enough cars keep the pin away, too few bring it'({ev}){
  await ev(company,[3,9]);
  const run=n=>ev(n=>{ready=false;if(n>fleet.length)deployCars(n-fleet.length,1);advance(360,false);let on=0;for(let i=0;i<360;i++){advance(1,false);if(worstDistrict()>=0)on++}return on/360},n);
  const few=await run(9),many=await run(60);assert.ok(few>.6,'Few cars '+few);assert.ok(many<.1,'Many cars '+many);
 }
};
(async()=>{
 const browser=await chromium.launch(),todo=Object.entries(checks);let failed=0;
 const worker=async()=>{
  for(let next;next=todo.shift();){
   const [name,check]=next,p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   try{
    await p.goto(process.env.GLIDE_HTML?'file://'+process.env.GLIDE_HTML:url);await p.waitForSelector('#loading',{state:'detached'});
    await check({p,ev:p.evaluate.bind(p)});assert.deepEqual(errors,[]);console.log('ok: '+name);
   }catch(e){failed++;console.error('FAILED '+name+'\n'+String(e.stack).slice(0,600))}
   await p.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Missed riders passed');
})().catch(e=>{console.error(e);process.exit(1)});
