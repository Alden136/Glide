// A Colorado company opens its first Utah branch, expands and comes back.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const url=process.env.GLIDE_URL||'http://127.0.0.1:3000/';
  if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  const ev=f=>p.evaluate(f),load=()=>p.waitForSelector('#loading',{state:'detached'});
  const shot=async name=>{if(process.env.SHOTS){await p.waitForTimeout(550);await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}};
  await p.goto(url);await load();
  await ev(()=>{state.paused=true;state.rank=5;state.rides=15000;state.milestone=9;state.balance=9e9;save();cityList.forEach(c=>(state.display.states??={})[c.stateCode]=true);act('company')});
  await p.locator('[data-action=switchcity-8]').tap();
  await p.waitForFunction(()=>ready&&city().id===8);
  assert.deepEqual(await ev(()=>[cityName(),state.balance,fleet.length,districts.length,stops.length,$('metro').hidden]),['Salt Lake City',8e9,1,64,1645,true]);
  await shot('downtown');
  const info=await ev(()=>{
   const started=state.rides;advance(200,false);save();
   const s=readSave(JSON.stringify({game:'glide',format:1,save:snapshot()}));
   chosenSave=s;const title=transferPanel();chosenSave=null;
   return [s.city,s.rides>started,s.others[0].cars,title.includes('Salt Lake City, UT')];
  });
  assert.deepEqual(info,[8,true,1,true]);
  await ev(()=>{act('zone-1')});await shot('gateway');
  await ev(()=>{act('unlock');act('close');save()});
  await p.reload();await load();
  assert.deepEqual(await ev(()=>[city().id,state.zones]),[8,[0,1]]);
  const r=await ev(()=>{
   lab().done[8]=regions[8].map((_,i)=>i);
   for(let n=0;n<districts.length;n++){
    const next=nextZones()[0];if(next==null)break;
    show('zone',next);act('unlock');
   }
   if(sheet.open)act('close');
   state.depots.push({zone:0,tier:4});deployCars(55,1);
   for(const z of state.zones)state.ports[z]=3;
   initDemand();planCharging();advance(60,false);recenter();hud();save();
   const places=spots().list;
   return [state.zones.length,places.length,places.filter(p=>!p.curbs.length||new Set([{}, {partner:true},{yours:false},{light:'night'},{light:'night',open:false}].map(opts=>sightModel(p.look,opts).svg)).size!==5).map(p=>p.name),nearest.slice(0,terminal).every(n=>Number.isFinite(n.meters))];
  });
  assert.deepEqual(r,[64,9,[],true]);await shot('coverage');
  await ev(()=>{Object.assign(view,{x:300,y:-950,k:.104,auto:false});drawMap();renderTraffic()});await shot('center');
  await ev(()=>{act('place-0')});await shot('capitol');
  await ev(()=>{act('close');act('place-6')});await shot('airport');
  // The airport cars work here too, and the zoo is at its busiest on a weekend day.
  assert.equal(await ev(()=>!!spots().list.find(p=>p.kind==='flights'&&p.zone===37)),true);
  await ev(async()=>{act('close');await switchCity(0);await showMetro(true)});
  assert.deepEqual(await ev(()=>[city().id,metroCities.length,metroCities.every(n=>n.city.id!==8),state.others[8].cars]),[0,11,true,56]);
  await ev(async()=>{await switchCity(8);save()});await p.reload();await load();
  assert.deepEqual(await ev(()=>[city().id,fleet.length,state.zones.length,metroOn(),$('metro').hidden]),[8,56,64,false,true]);
  assert.deepEqual(errors,[]);
  console.log('Salt Lake City purchase, rides, districts, sights, Colorado map and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
