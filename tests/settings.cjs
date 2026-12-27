// Settings: each one has to change what it says, and survive a reload.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2,8];state.balance=1e5;for(const z of state.zones)state.ports[z]=2;
 initDemand();planCharging();state.depots.push({zone:0,tier:3});deployCars(6,1);Object.assign(view,{x:districts[0].x,y:districts[0].y,k:.12,auto:false});drawMap();hud();save();
};
const pick=async(p,key,value)=>{
 await p.evaluate(()=>act('settings'));const box=p.locator('[data-display="'+key+'"]');
 if(typeof value==='boolean')await box.setChecked(value);else await box.selectOption(value);
 await p.evaluate(()=>act('close'));
};
const shown=()=>{const n=q=>[...document.querySelectorAll('#districts '+q)].filter(e=>!e.hidden).length;return {names:n('.marker'),pins:n('.hub'),missed:n('#missed-pin')}};
const checks={
 async 'map labels can be thinned out or turned off'({p,ev}){
  await ev(company);await ev(()=>{noteRiders(0,50,20);weighDistricts();drawMap()});
  const all=await ev(shown);assert.ok(all.names>1&&all.pins>=1&&all.missed===1,JSON.stringify(all));
  await pick(p,'labels','Fewer');const few=await ev(shown);
  assert.equal(few.pins,0);assert.ok(few.names>=1&&few.names<=all.names);assert.equal(few.missed,1);
  await ev(()=>{view.k=.08;drawMap()});assert.equal((await ev(shown)).names,1,'Only the city from afar');
  await pick(p,'labels','Off');assert.deepEqual(await ev(shown),{names:0,pins:0,missed:0});
  await ev(()=>{view.k=.12;drawMap()});assert.deepEqual(await ev(shown),{names:0,pins:0,missed:0});
  await pick(p,'labels','All');assert.deepEqual(await ev(shown),all);
 },
 async 'city names stay on the shared map'({p,ev}){
  await ev(company);await pick(p,'labels','Off');await ev(()=>showMetro(true));await ev(()=>{recenter();drawMap()});
  const r=await ev(()=>[!districts[0].el.hidden,metroCities.filter(n=>!n.el.hidden).length]);assert.ok(r[0]&&r[1]>0,String(r));
 },
 async 'map colors follow the clock or stay put'({p,ev}){
  await ev(company);
  const ground=h=>ev(h=>{state.clock=((h-9+24)%24)*15+1;drawMap();return [hour(),groundColor(),$('time').innerHTML]},h);
  const day=await ground(12),dusk=await ground(18),dark=await ground(23);
  assert.deepEqual([day[0],dusk[0],dark[0]],[12,18,23]);assert.equal(new Set([day[1],dusk[1],dark[1]]).size,3);
  await pick(p,'colors','Always day');for(const h of [12,18,23])assert.equal((await ground(h))[1],day[1]);
  await pick(p,'colors','Always night');for(const h of [12,18,23])assert.equal((await ground(h))[1],dark[1]);
  // Only the look changes. Riders still keep to the clock.
  assert.deepEqual(await ev(()=>{const at=c=>{state.display.colors=c;return districts.map((_,z)=>demand(z)).join()};return at('Always day')===at('Always night')}),true);
 },
 async 'reduce motion stops the movement and keeps the sharp map'({p,ev}){
  await ev(company);assert.equal(await ev(()=>calm()),false);const sharp=await ev(()=>pixel);
  await pick(p,'motion',true);
  assert.deepEqual(await ev(()=>[calm(),pixel]),[true,sharp]);
  await ev(()=>{act('buy');act('cars')});assert.equal(await ev(()=>document.getAnimations().filter(a=>a.effect.getComputedTiming().duration>20).length),0);
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.equal(await ev(()=>calm()&&document.body.classList.contains('still')),true);
  await pick(p,'motion',false);assert.equal(await ev(()=>calm()),false);
 },
 async 'purchases go through at once unless you ask'({p,ev}){
  await ev(company);const r=await ev(()=>[state.balance,state.cars]);await ev(()=>act('buy'));await p.click('[data-action=purchase]');
  assert.ok(await ev(r=>state.cars===r[1]+1&&state.balance<r[0],r));assert.equal(await p.locator('dialog.confirm').count(),0);
 },
 async 'big purchases can ask first'({p,ev}){
  await ev(company);await pick(p,'confirm','Over 25% of cash');const money=()=>ev(()=>[Math.round(state.balance),state.cars,sumValues(state.levels),state.zones.length]);
  await ev(()=>act('buy'));let was=await money();
  await p.click('[data-action=purchase]');assert.equal((await money())[1],was[1]+1,'A small one is not worth asking');
  await ev(()=>{state.balance=batchQuote(buying()).cost*2;hud()});was=await money();
  await p.click('[data-action=purchase]');const box=p.locator('dialog.confirm');
  assert.match(await box.innerText(),/Spend \$[\d,.K]+\?[\s\S]*50% of your cash/);assert.deepEqual(await money(),was);
  await box.getByText('Cancel').click();assert.equal(await box.count(),0);assert.deepEqual(await money(),was);
  await p.click('[data-action=purchase]');await p.keyboard.press('Escape');await box.waitFor({state:'detached'});
  assert.deepEqual(await money(),was);assert.equal(await ev(()=>sheet.open&&menu==='buy'),true,'Escape only leaves the question');
  await p.click('[data-action=purchase]');await box.locator('.primary').click();assert.equal((await money())[1],was[1]+1);assert.equal(await box.count(),0);
 },
 async 'every kind of purchase asks'({p,ev}){
  await ev(company);await pick(p,'confirm','Always');await ev(()=>{state.balance=1e9;state.rides=1e6;state.milestone=99;state.levels[24]=1;hud()});
  // A company big enough for the other cities and the projects.
  await ev(()=>{state.zones=[...Array(30).keys()];for(const z of state.zones)state.ports[z]=2;initDemand();planCharging();deployCars(120,1);hud()});
  const steps=[["act('buy')",'purchase'],["zoneId=nextZones()[0];show('zone',zoneId)",'unlock'],["act('upgrades');act('tab-1')",'level-'],["show('district',1)",'port-1'],["show('district',1)",'perk-'],
   ["act('newdepot')",'construct'],["act('bulk')",'applybatch'],["act('trade-0')",'convert-'],["act('marketing')",'launchad'],["act('company')",'project-'],["act('company')",'switchcity-']];
  for(const [open,a] of steps){
   await ev(open);if(a==='level-')await ev(()=>{const i=upgrades.findIndex((u,i)=>level(i)<u[2]&&cost(i)>0&&cost(i)<1e9);act('pick-'+i)});
   const cash=await ev(()=>state.balance);
   const at=p.locator('#panel [data-action^="'+a+'"]:not([disabled])').first();await at.click({timeout:4000}).catch(e=>{throw Error(a+': '+e.message.slice(0,200))});
   assert.equal(await p.locator('dialog.confirm').count(),1,a+' did not ask');assert.equal(await ev(()=>state.balance),cash,a);
   await p.locator('dialog.confirm').getByText('Cancel').click();
  }
 },
 async 'vibration marks purchases and can be turned off'({p,ev,touch}){
  await ev(()=>{window.felt=[];Object.defineProperty(navigator,'vibrate',{configurable:true,value:v=>{felt.push(v);return true}})});
  await ev(company);await ev(()=>act('settings'));assert.equal(await p.locator('[data-display=vibrate]').count(),touch?1:0,'Only where there is something to buzz');
  if(!touch)return;
  await ev(()=>act('buy'));await p.click('[data-action=purchase]');assert.equal(await ev(()=>felt.length),1);
  await p.click('[data-action=more]');assert.equal(await ev(()=>felt.length),1,'Not for every tap');
  const cdp=await p.context().newCDPSession(p),hold=async()=>{
   await ev(()=>{act('close');felt.length=0});const [x,y]=await ev(()=>{const b=$('map').getBoundingClientRect(),[x,y]=screen(districts[0].x+500,districts[0].y+900);return [x+b.left,y+b.top]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.waitForFunction(()=>sheet.open);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return ev(()=>felt.length);
  };
  assert.equal(await hold(),1,'Holding a district');
  await pick(p,'vibrate',false);await ev(()=>{felt.length=0;act('buy')});await p.click('[data-action=purchase]');assert.equal(await ev(()=>felt.length),0);
  assert.equal(await hold(),0,'Holding with vibration off');
 },
 async 'settings come in three groups and are remembered'({p,ev}){
  await ev(company);await ev(()=>act('settings'));
  assert.deepEqual(await p.locator('#panel h3').allInnerTexts(),['Map','Sound and feel','Your game']);
  const wide=await ev(()=>[...document.querySelectorAll('.map-option select')].filter(s=>{const c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(s).font;return [...s.options].some(o=>c.measureText(o.text).width>s.clientWidth-40)}).map(s=>s.dataset.display));
  assert.deepEqual(wide,[],'Every choice fits its box');assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth));
  await pick(p,'labels','Fewer');await pick(p,'colors','Always night');await pick(p,'confirm','Always');
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>[state.display.labels,state.display.colors,state.display.confirm]),['Fewer','Always night','Always']);
 },
 async 'an older save gets the new settings'({p,ev}){
  await ev(company);await ev(()=>{save();const s=JSON.parse(localStorage.getItem(saveKey));for(const k of ['labels','colors','motion','confirm','vibrate'])delete s.display[k];s.display.limit='20';ready=false;localStorage.setItem(saveKey,JSON.stringify(s))});
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>['limit','labels','colors','motion','confirm','vibrate'].map(k=>state.display[k])),['20','All','Follow the clock',false,'Off',true]);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=[true,false].flatMap(touch=>Object.entries(checks).map(([name,check])=>[touch,name,check]));let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [touch,name,check]=next,context=await browser.newContext(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await check({p,ev:(f,arg)=>p.evaluate(f,arg),touch});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+(touch?'phone':'desktop')+' · '+name+'\n  '+error.message.split('\n').slice(0,8).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Settings passed');
})().catch(e=>{console.error(e);process.exit(1)});
