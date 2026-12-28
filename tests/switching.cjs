// Moving between cities happens in place, without loading the page again.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2,7];state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(29,1);state.balance=5e5;advance(90,false,true);
 const b={...initial(1),cars:12,startingCars:1,zones:[0,1],dividend:300,ports:{0:3}};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};hud();save();
};
// A large fleet on the road, with rides over the border and cars at chargers.
const busy=n=>{
 state.paused=true;state.rides=6e6;state.milestone=99;state.rank=5;state.balance=1e9;state.zones=districts.map((_,i)=>i);
 for(const z of state.zones)state.ports[z]=6;state.depots=state.zones.slice(0,12).map(zone=>({zone,tier:4}));
 const b={...initial(1),cars:12,startingCars:1,zones:cityList[1].neighbors.map((_,i)=>i),dividend:300};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};initDemand();planCharging();deployCars(n,2);advance(600,false);save();
};
// How saves used to hold a car on the road.
const oldCar=c=>{
 if(c.waiting)return saveVehicle(c);
 const {farIds,approach,ride,route,period,progress,needsRoute,startProgress,...saved}=c;
 if(c.power&&c.power!=='moving'&&!c.intercity&&!c.airport){delete saved.roadIds;delete saved.parts;delete saved.pool}
 return saved;
};
// Everything built for a city, and everything a new page would start with.
const world=()=>{
 const s=snapshot();delete s.saved;
 const box=el=>[el.className,el.hidden,el.style.left,el.style.top,el.dataset.action||el.dataset.zone||el.id,el.textContent];
 const painted=$('streets').getContext('2d').getImageData(0,0,$('streets').width,$('streets').height).data;
 let ink=0;for(let i=0;i<painted.length;i+=16)ink=(ink*31+painted[i]*7+painted[i+1]*3+painted[i+2])%1e9;
 return JSON.parse(JSON.stringify({
  save:s,name:cityName(),title:document.title,place:document.querySelector('.city').innerText,map:$('map').getAttribute('aria-label'),
  stops:[stops.length,stops[0].street,stops.at(-1).street,terminal,exchange],roads:[junctions.length,streets.length,links.flat().length,links.flat().reduce((n,v)=>(n*7+v)%1e9,0)],
  crossings:crossings.map(x=>[x.exchange,x.out.len]),chargers,reverse:reverseLinks.flat().length,nearest:nearest.map(n=>Number.isFinite(n.meters)?Math.round(n.meters):null),
  commuters:commuters.length+':'+Math.round(commuters.reduce((n,c)=>n+c.path.len,0)),
  hops,reachBox,view:[view.x,view.y,view.k,view.auto,overviewScale],pins:[...$('districts').children].map(box),ink,
  cars:fleet.map(c=>[c.waiting,c.power,c.p,c.route?.len]),
  panels:[sheet.open,sheet.open?menu:'',backTo,buyQty,returnToAuto,lookedAt,depotDraft,rosterPage,adDraft,reportDay,tab,picked,selectedModel,garageCar,garageScroll,following,!!selectedCar,document.body.className],
  keys:[...document.querySelectorAll('.keys [aria-current]')].length,receipts:$('receipts').childElementCount
 }));
};
const checks={
 async 'a switch keeps the page and matches a fresh start'({p,ev,go,reload}){
  await ev(company);
  for(const to of [1,0]){
   // Leave panels, drafts and a followed car behind.
   await ev(()=>{act('depots');act('newdepot');depotDraft.tier=2;act('upgrades');act('tab-2');act('report');act('buy');buyQty=4;show('district',1);act('close');
    selectedCar=fleet[3];following=true;zoom(1.4);show('district',0)});
   await go(to);
   const moved=await ev(world);
   await reload();
   const fresh=await ev(world);
   for(const key of Object.keys(fresh))assert.deepEqual(moved[key],fresh[key],'To city '+to+': '+key);
  }
 },
 async 'the city you own is ready ahead of time'({p,ev,go,reload}){
  await ev(company);await reload();
  await p.waitForFunction(()=>worldReady(cityList[1]));
  // No map is downloaded and the page never reloads.
  const asked=[];p.on('request',r=>(/\.json$/.test(r.url())||r.isNavigationRequest())&&asked.push(r.url()));
  await go(1);await go(0);await go(1);
  // The Company page may fetch a city you could open next.
  assert.deepEqual(asked.filter(u=>!/boulder|springs|collins|lakewood|arvada|westminster|slc|thornton|centennial|broomfield|phoenix/.test(u)),[]);
  assert.equal(await p.locator('#loading').count(),0);
 },
 async 'a city you have not opened waits until you look'({p,ev}){
  const asked=[];p.on('request',r=>asked.push(r.url()));
  await p.waitForTimeout(3500);assert.deepEqual(asked.filter(u=>/assets.*aurora/.test(u)),[]);
  await ev(()=>{state.paused=true;state.rides=1200;state.zones=[0,1,2];state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(19,1);state.balance=5e5;act('company')});
  await p.waitForFunction(()=>worldReady(cityList[1]));
 },
 async 'cities get ready one at a time, and the one you tap goes first'({p,ev,reload}){
  await ev(()=>{state.paused=true;state.rides=1200;state.rank=5;state.balance=1e11;save()});await reload();
  const begun=()=>worlds.filter((w,i)=>w&&!built[i]).length;
  await ev(()=>act('company'));assert.equal(await ev(begun),0,'The page opens first');
  // Look at every moment from here until all are ready.
  const most=await ev(async()=>{let most=0;while(cityList.some(c=>!worldReady(c))){most=Math.max(most,worlds.filter((w,i)=>w&&!built[i]).length);await new Promise(done=>setTimeout(done,4))}return most});
  assert.equal(most,1);
  await reload();const last=await ev(()=>cityList.length-1);
  const others=await ev(async to=>{act('company');await new Promise(done=>setTimeout(done,900));await switchCity(to);return [city().id,cityList.filter(c=>c.id&&c.id!==to&&worldReady(c)).length]},last);
  assert.equal(others[0],last);assert.ok(others[1]<=1,others[1]+' other cities went first');
 },
 async 'a city file read in pieces is the same file'({ev}){
  const wrong=await ev(async()=>{const wrong=[];for(const c of cityList)for(const name of c.files){
   const text=await (await fetch('assets/'+name+'.json')).text();let rests=0;
   if(JSON.stringify(await readPieces(text,async()=>{rests++}))!==JSON.stringify(JSON.parse(text)))wrong.push(name);
   if(name.endsWith('zones')&&rests<JSON.parse(text).length-1)wrong.push(name+' in '+rests);
  }return wrong});
  assert.deepEqual(wrong,[]);
 },
 async 'a failed download changes nothing'({p,ev,go}){
  await p.route('**/aurora*.json',r=>r.abort());
  await ev(company);
  const before=await ev(()=>JSON.stringify([state.balance,state.city||0,state.others,fleet.length]));
  await ev(()=>switchCity(1));
  assert.match(await p.locator('#notice').innerText(),/Aurora could not load/i);
  assert.equal(await ev(()=>JSON.stringify([state.balance,state.city||0,state.others,fleet.length])),before);
  assert.equal(await p.locator('#loading').count(),0);
  await p.unroute('**/aurora*.json');
  await go(1);
 },
 async 'a slow download shows a cover and pays once'({p,ev}){
  await ev('('+company+')();delete state.others;save()'); // in one step, or Aurora could load early
  await p.route('**/aurora*.json',async r=>{await new Promise(d=>setTimeout(d,700));await r.continue()});
  const before=await ev(()=>state.balance);
  await ev(()=>{act('company');switchCity(1);switchCity(1)});
  await p.locator('#loading',{hasText:'Aurora'}).waitFor();
  await p.waitForFunction(()=>ready&&city().id===1);
  assert.equal(await p.locator('#loading').count(),0);
  assert.equal(await ev(()=>state.balance),before-12000);
  assert.deepEqual(await ev(()=>Object.keys(state.others)),['0']);
 },
 async 'both cities on one map swap sides'({p,ev,go}){
  await ev(company);await ev(()=>act('metro'));await p.waitForFunction(()=>metroCities.length);
  for(const [to,other] of [[1,'Denver'],[0,'Aurora'],[1,'Denver']]){
   await go(to);await p.waitForFunction(()=>metroCities.length);
   assert.equal(await p.locator('.city-marker').count(),10);
   assert.match(await p.locator('.city-marker.open').innerText(),new RegExp(other));
   assert.ok(await ev(()=>metroCities[0].cars.length>0&&metroOn()));
  }
  // The street map is the slow part, so a move paints it once.
  const paints=await ev(async()=>{let n=0;window.drawStreetLayers=(f=>function(k,line,fill,ground,set){if(!set)n++;return f.apply(this,arguments)})(drawStreetLayers);await switchCity(0);return n});
  assert.equal(paints,1);
 },
 async 'turning the map on while leaving keeps the right neighbor'({p,ev}){
  await ev(company);await ev(()=>{act('metro');return switchCity(1)});
  await p.waitForFunction(()=>city().id===1&&metroCities.length);await p.waitForTimeout(300);
  assert.deepEqual(await ev(()=>metroCities.map(n=>n.city.name)),['Denver','Boulder','Colorado Springs','Fort Collins','Lakewood','Arvada','Westminster','Thornton','Centennial','Broomfield']);
  assert.equal(await p.locator('.city-marker').count(),10);
 },
 async 'play goes on after many moves'({ev,go}){
  await ev(company);
  for(let i=0;i<6;i++){
   await go(i%2?0:1);
   await ev(()=>{state.paused=false;advance(200,false,true);renderTraffic();save();state.paused=true;
    for(const c of fleet)if(c.roadIds&&!c.roadIds.every(id=>streets[id]))throw Error('Road from another city');
    if(!Number.isFinite(state.balance)||!fleet.some(c=>c.roadIds))throw Error('Play stopped')});
  }
  assert.deepEqual(await ev(()=>[state.cars,state.others[1].cars]),[30,12]);
 },
 async 'a saved car comes back the same from little room'({ev}){
  await ev(busy,200);
  const r=await ev(()=>{
   const raw=fleet.map(oldCar),saved=JSON.parse(JSON.stringify(snapshot().trips)),wrong=[];
   // Everything about the ride and its way is there again on the same streets.
   const pick=c=>JSON.stringify(Object.fromEntries(Object.keys(oldCar(c)).sort().map(k=>[k,c[k]??null])));
   const before=fleet.map(c=>c.power?null:pick(c)),before2=fleet.map(c=>[c.p,c.power,c.drop,c.battery,c.route?.len]);
   state.trips=saved;resetFleet();
   fleet.forEach((c,i)=>{if(before[i]&&before[i]!==pick(c))wrong.push(before[i]+' became '+pick(c));ensureRoute(c);
    if(JSON.stringify([c.p,c.power,c.drop,c.battery])!==JSON.stringify(before2[i].slice(0,4)))wrong.push('power '+before2[i])});
   return {wrong:wrong.slice(0,2),driving:before.filter(Boolean).length,models:JSON.stringify(countModels({...state,trips:saved}))===JSON.stringify(models.map((_,m)=>fleet.filter(c=>(c.model||0)===m).length)),size:JSON.stringify(saved).length/JSON.stringify(raw).length};
  });
  assert.deepEqual(r.wrong,[]);assert.ok(r.driving>100,r.driving+' driving');assert.equal(r.models,true);assert.ok(r.size<.4,'Still '+Math.round(r.size*100)+'% of the old size');
 },
 async 'a company in every city with a full storage gets room again'({ev,go,reload}){
  await ev(busy,400);
  // An older game: every city holds its cars the long way, as much as storage takes.
  const was=await ev(()=>{
   const s=JSON.parse(JSON.stringify(snapshot())),trips=JSON.stringify(fleet.map(oldCar));s.trips=JSON.parse(trips);
   for(const c of cityList.slice(2)){
    const b={...initial(c.id),cars:fleet.length,zones:[0,1],dividend:300,trips:JSON.parse(trips)};
    for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
    for(const t of b.trips){delete t.far;delete t.pathIds}
    s.others[c.id]=b;const text=JSON.stringify(s);
    if(text.length>5e6){delete s.others[c.id];break}
   }
   ready=false;localStorage.setItem(saveKey,JSON.stringify(s));return [localStorage.getItem(saveKey).length,Object.keys(s.others).length];
  });
  assert.ok(was[0]>4e6,was.join());
  await reload();
  assert.ok(await ev(()=>localStorage.getItem(saveKey).length)<was[0]*.45,await ev(()=>localStorage.getItem(saveKey).length)+' from '+was[0]);
  await go(1);assert.deepEqual(await ev(()=>[fleet.length,state.others[0].cars]),[12,401]);
 },
 async 'a full storage is said once, not kept quiet'({ev,p}){
  await ev(company);
  const said=()=>p.locator('#notice .toast').allInnerTexts();
  await ev(()=>{window.write=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};$('notice').replaceChildren();save()});
  assert.match((await said()).join(),/storage full.*not saved/i);
  await ev(()=>{$('notice').replaceChildren();save()});assert.deepEqual(await said(),[]);
  await ev(()=>switchCity(1));assert.match((await said()).join(),/storage full.*stayed in Denver/i);
  await ev(()=>{Storage.prototype.setItem=window.write;save()});assert.equal(await ev('storeOK'),true);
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
    p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ev=(f,arg)=>p.evaluate(f,arg),ready=()=>p.waitForSelector('#loading',{state:'detached'});
    await p.goto(url);await ready();await ev('window.oldCar='+oldCar);
    await check({p,ev,reload:async()=>{await p.reload();await ready()},go:async id=>{
     await ev(()=>{window.samePage=true;act('company')});await p.locator('#panel [data-action=switchcity-'+id+']').click();
     await p.waitForFunction(id=>typeof ready!=='undefined'&&ready&&city().id===id,id);
     assert.equal(await ev(()=>window.samePage),true,'The page loaded again');
    }});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,14).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Switching cities passed');
})().catch(e=>{console.error(e);process.exit(1)});
