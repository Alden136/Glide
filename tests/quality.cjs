// End-to-end checks for the controls on a touch screen, using the real save store.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=process.env.GLIDE_URL||'http://127.0.0.1:3000/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',err=>{console.error(err.message);errors.push(err.message)});
  p.setDefaultTimeout(6000);
  const ev=(f,arg)=>p.evaluate(f,arg),tap=a=>p.locator('#panel [data-action="'+a+'"]').first().tap();
  const open=page=>ev(a=>act(a),page);
  const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:45000});
  await p.goto(url,{timeout:45000});await ready();
  console.log('Inspect a car on the map and change layers');
  const [x,y]=await ev(()=>{
   state.paused=true;state.display.labels='Off';hud();
   const [x,y]=position(fleet[0].route,fleet[0].progress);
   Object.assign(view,{x,y:y+220,k:.38,auto:false});drawMap();drawTraffic();
   const pt=mapHits[0],box=$('map').getBoundingClientRect();return [pt.x+box.left,pt.y+box.top];
  });
  await p.touchscreen.tap(x,y);
  assert.deepEqual(await ev(()=>[menu,$('inspect')?.value]),['dispatch','0']);
  await tap('close');
  for(const i of [1,2,3,4,0]){
   await p.locator('#map-tools').tap();await tap('layer-'+i);
   assert.deepEqual(await ev(()=>[lens,$('layer-key').hidden,!!layerCanvas]),[i,!i,!!i]);
  }
  await open('explore');
  await p.fill('#district-query',await ev(()=>districts[3].name));
  await tap('findarea-3');
  assert.ok(await ev(()=>!sheet.open&&view.x===districts[3].x&&view.y===districts[3].y));
  console.log('Preview fleet purchases, save an upgrade and reload');
  await open('buy');await tap('matchfleet');
  assert.ok(await ev(()=>buyQty===Math.min(spaces(),fleetStats().target-fleet.length)));
  await tap('fillgarage');
  assert.ok(await ev(()=>buyQty===spaces()&&fleet.length===1&&$('run-cost').textContent.includes('/min')));
  await open('upgrades');
  const [id,balance]=await ev(()=>[picked,state.balance]);
  await tap('pick-'+id);assert.equal(await ev(()=>state.balance),balance);
  await tap('bookmark-'+id);await tap('savedtech');await tap('hideowned');
  assert.equal(await p.locator('.row.upgrade').count(),1);
  await tap('affordable');
  assert.ok(await ev(()=>[...sheet.querySelectorAll('.row.upgrade')].every(el=>cost(+el.dataset.action.split('-')[1])<=state.balance)));
  await ev(()=>{state.balance=0;hud()});
  assert.equal(await p.locator('.row.upgrade').count(),0);
  await ev(()=>{state.balance=1e6;hud()});
  assert.ok(await p.locator('.row.upgrade').count()>0);
  await open('settings');await p.selectOption('[data-display=metric]','Fleet');
  assert.ok(await ev(()=>{recordEvent('Test activity');return saveNow()}));
  assert.match(await p.innerText('#last-save'),/Saved at/);
  await p.reload({timeout:45000});await ready();
  assert.deepEqual(await ev(()=>[state.display.metric,savedUpgrades(),state.display.hideOwned]),['Fleet',[id],true]);
  await open('settings');await tap('history');
  assert.match(await p.innerText('#panel'),/Test activity/);
  await p.locator('.back').tap();assert.equal(await ev(()=>menu),'settings');
  console.log('Reorder prepaid projects without breaking dependencies');
  const queue=await ev(()=>{
   state.paused=true;state.rides=1200;state.milestone=99;state.balance=1e8;state.zones=[0,1,2,3];state.levels[46]=2;
   state.depots.push({zone:0,tier:4});for(const z of state.zones)state.ports[z]=4;
   initDemand();planCharging();hud();beginStudy({city:0,region:2});
   const options=regions[0].map((_,region)=>({city:0,region})).filter(nextOffer);
   for(const s of options.slice(0,2))beginStudy(s);
   act('research');return [linedUp().map(s=>s.region),state.balance];
  });
  assert.equal(queue[0].length,2);await tap('earlier-1');
  assert.deepEqual(await ev(()=>[linedUp().map(s=>s.region),state.balance]),[queue[0].reverse(),queue[1]]);
  const dependent=await ev(()=>{
   lab().queue=[];
   const options=regions[0].map((_,region)=>({city:0,region})),first=options.filter(nextOffer);
   for(const s of first){
    beginStudy(s);
    const after=options.find(t=>!first.includes(t)&&nextOffer(t));
    if(after){beginStudy(after);break}
    lab().queue=[];
   }
   act('research');return linedUp().map(s=>s.region);
  });
  assert.equal(dependent.length,2);await tap('later-0');
  assert.deepEqual(await ev(()=>linedUp().map(s=>s.region)),dependent);
  console.log('Bulk charging, prices and confirmation');
  await ev(()=>{state.display.confirm='Always';act('power')});
  await tap('ports');await tap('allports');
  const [cost,cash]=await ev(()=>[portQuote(),state.balance]);
  assert.ok(cost>0&&cost<cash);
  await ev(()=>{state.balance=0;hud()});
  assert.ok(await p.isDisabled('[data-action=growports]'));
  await ev(n=>{state.balance=n;hud()},cash);
  await tap('growports');await p.locator('.confirm .plain').tap();
  assert.equal(await ev(()=>state.balance),cash);
  await tap('growports');await p.locator('.confirm .primary').tap();
  assert.deepEqual(await ev(()=>[state.balance,...state.zones.map(z=>state.ports[z])]),[cash-cost,6,6,6,6]);
  console.log('Search a 240-car fleet, including empty results');
  await ev(()=>{deployCars(239,1);hud()});
  await tap('cells');
  const filter=async n=>{
   await p.locator('.fleet-search summary').tap();
   await p.fill('#filter-cars [name=number]',n);
   await p.locator('#filter-cars .primary').tap();
  };
  await filter('239');
  assert.ok(await ev(()=>filteredIds.length===1&&$('cell-238')&&!$('cell-0')));
  await filter('241');assert.match(await p.innerText('.filter-note'),/No matches/);
  await p.locator('.filter-note [data-action=clearfilters]').tap();
  assert.equal(await p.locator('#roster-page option').count(),10);
  await p.selectOption('#roster-page','3');await tap('power');await tap('cells');
  assert.equal(await p.inputValue('#roster-page'),'3');
  await open('dispatch');await p.locator('.fleet-search summary').tap();
  await p.selectOption('#filter-cars [name=status]','Idle');await p.locator('#filter-cars .primary').tap();
  assert.ok(await ev(()=>filteredIds.length>0&&filteredIds.every(i=>fleet[i].waiting)));
  await open('cars');await tap('composition');await tap('switchmodel-1');
  assert.deepEqual(await ev(()=>[menu,batch.source,batch.qty]),['bulk',1,239]);
  console.log('Restore long lists and per-city camera positions');
  await ev(()=>{state.zones=districts.map((_,i)=>i);initDemand();planCharging();act('demand');sheet.scrollTop=370;act('district-3')});
  await p.locator('.back').tap();assert.equal(await ev(()=>sheet.scrollTop),370);
  await ev(()=>{sheet.close();state.others={1:{...initial(1),dividend:640}};hud();Object.assign(view,{x:500,y:600,k:.24,auto:false});drawMap()});
  await p.locator('#quick-city').tap();await tap('switchcity-1');
  await p.waitForFunction(()=>ready&&city().id===1,null,{timeout:45000});
  await ev(()=>switchCity(0));
  assert.deepEqual(await ev(()=>[city().id,view.x,view.y,view.k]),[0,500,600,.24]);
  assert.deepEqual(errors,[]);
  console.log('Quality of life passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
