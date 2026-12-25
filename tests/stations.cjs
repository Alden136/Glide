// Charging stations: curb plugs, fast hubs and swap stations.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const [CURB,HUB,SWAP]=[0,1,2];
const company=([zones,cars=1,ports=4])=>{
 Math.random=(seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))(7);
 state.paused=true;state.balance=1e8;state.rides=2e6;state.milestone=99;state.rank=5;state.goals={count:{},done:[0,1,2]};
 state.zones=[...Array(zones).keys()];for(const z of state.zones)state.ports[z]=ports;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,1);save();
};
// One car that plugs in at a district with a given charge.
const plugIn=([z,battery,n=1])=>{for(const c of fleet.slice(0,n)){clearJourney(c);Object.assign(c,{power:'queue',joined:state.clock,station:z,drop:chargers[z],battery,phase:6,p:0,waiting:false,fare:0,rider:'',pathIds:[chargers[z]],toStation:0});delete c.waitingSince}invalidateFleet();fillPorts()};
// Seconds until that car is full.
const fill=()=>{const c=fleet[0],from=state.clock;for(let i=0;i<4000&&(c.power==='queue'||c.power==='charging');i++)advance(.05,false);return state.clock-from};
const close=(a,b,by=.06)=>assert.ok(Math.abs(a-b)<=by,a+' instead of '+b);
const checks={
 async 'each kind fills a battery at its own speed'({ev}){
  await ev(company,[4]);
  for(const [kind,secs] of [[CURB,60],[HUB,30],[SWAP,3]]){await ev(k=>{state.stations={1:k};state.levels[12]=1},kind);await ev(plugIn,[1,0]);close(await ev(fill),secs)}
  // Fast Charging takes a tenth off per level, but not off a swap.
  await ev(()=>{state.levels[9]=4});
  for(const [kind,secs] of [[CURB,36],[HUB,18],[SWAP,3]]){await ev(k=>{state.stations={1:k};state.packs={}},kind);await ev(plugIn,[1,0]);close(await ev(fill),secs)}
 },
 async 'fast chargers at a depot halve plugs, and do nothing for swaps'({ev}){
  await ev(company,[4]);
  for(const [kind,secs] of [[CURB,30],[HUB,15],[SWAP,3]]){await ev(k=>{state.stations={1:k};state.packs={};state.depots=[{zone:0,tier:4},{zone:1,tier:1,addons:[1]}]},kind);await ev(plugIn,[1,0]);close(await ev(fill),secs)}
 },
 async 'a used pack is ready again after 45 seconds'({ev}){
  await ev(company,[4,12,2]);
  const r=await ev(plugIn=>{state.stations={1:2};state.ports[1]=2;eval('('+plugIn+')')([1,.1,3]);
   const now=()=>[packsReady(1),fleet.slice(0,3).filter(c=>c.power==='queue').length],o=[now()];const real=requestRide;requestRide=(c,from)=>park(c,from);
   for(let i=0;i<44;i++)advance(1,false);o.push(now());for(let i=0;i<4;i++)advance(1,false);o.push(now());for(let i=0;i<48;i++)advance(1,false);o.push(now());requestRide=real;return o},String(plugIn));
  assert.deepEqual(r[0],[0,1]);assert.deepEqual(r[1],[0,1]);assert.equal(r[2][1],0);assert.equal(r[3][0],2);
 },
 async 'long steps handle packs as well'({ev}){
  await ev(company,[6,200,6]);
  const r=await ev(()=>{state.levels[12]=1;for(const z of state.zones)state.stations[z]=2;let low=9,most=0;for(let i=0;i<24;i++){advance(60,false);for(const z of state.zones){low=Math.min(low,packsReady(z));most=Math.max(most,packsReady(z))}}return [low,most,fleet.filter(c=>c.battery<=0).length,fleet.filter(c=>c.power==='queue').length,largeFleet()]});
  assert.ok(r[0]>=0);assert.ok(r[1]<=6);assert.equal(r[2],0);assert.ok(r[3]<20);assert.ok(r[4]);
 },
 async 'prices grow with each one you own, and an upgrade costs the difference'({ev}){
  await ev(company,[12,1,0]);
  const r=await ev(()=>{state.ports={0:2};state.stations={};const o=[portCost(1),stationPrice(1,1),stationPrice(1,0),stationPrice(2,1)];
   const buy=(z,k)=>{const was=state.balance;setStation(z,k);return was-state.balance};
   o.push(buy(1,0),state.ports[1],stationPrice(1,1),buy(1,1),state.ports[1]);o.push(buy(2,1),state.ports[2]);
   o.push(buy(3,2),state.stations[3]);state.levels[12]=1;o.push(buy(3,2),state.ports[3],stationPrice(2,2),stationPrice(1,3));return o});
  assert.deepEqual(r,[1200,3000,Infinity,9000,1200,2,1800,1800,4,3100,4,0,undefined,9000,6,6350,Infinity]);
 },
 async 'each kind has its own room to grow'({ev}){
  await ev(company,[4]);
  const grow=k=>ev(k=>{state.stations={1:k};state.ports={0:2,1:k===1?4:k===2?6:2};planCharging();show('power');for(let i=0;i<30;i++)act('port-1');return state.ports[1]},k);
  assert.deepEqual([await grow(CURB),await grow(HUB),await grow(SWAP)],[8,12,12]);
  await ev(()=>{state.levels[19]=2});assert.deepEqual([await grow(CURB),await grow(HUB),await grow(SWAP)],[8,20,12]);
  await ev(()=>{state.depots.push({zone:1,tier:1})});assert.equal(await grow(CURB),8+await ev(()=>sitePorts(1)));
 },
 async 'a new station is a curb, and a depot brings one too'({ev}){
  await ev(company,[4]);
  const r=await ev(()=>{state.ports={0:2};act('port-2');chooseSite(-1,3);buildDepot();return [state.stations[2],state.ports[2],state.stations[3],state.ports[3]>0,kindAt(0)]});
  assert.deepEqual(r,[0,2,0,true,1]);
 },
 async 'older games keep fast hubs, and Battery Swapping brings ten swap stations'({ev,p}){
  await ev(company,[14,40,6]);
  const reload=async change=>{await ev(change);await ev(()=>save());await p.reload();await p.waitForSelector('#loading',{state:'detached'});return ev(()=>[state.zones.map(z=>kindAt(z)),state.freeSwaps||0,state.zones.map(z=>state.ports[z]),stationPrice(2,state.zones.find(z=>kindAt(z)===1))])};
  let r=await reload(()=>{delete state.stations});assert.deepEqual(r[0],Array(14).fill(1));assert.equal(r[1],0);assert.deepEqual(r[2],Array(14).fill(6));
  r=await reload(()=>{delete state.stations;state.levels[12]=1});
  assert.equal(r[0].filter(k=>k===2).length,10);assert.equal(r[1],10);assert.equal(r[3],6000);
  const busy=await ev(()=>[...state.zones].sort((a,b)=>city().demand[b]-city().demand[a]).slice(0,10).every(z=>kindAt(z)===2));assert.ok(busy);
  // Only once.
  r=await reload(()=>{state.stations={}});assert.equal(r[0].filter(k=>k===2).length,0);
 },
 async 'cities you are not in are brought along'({ev,p}){
  await ev(company,[4,10]);
  const r=await ev(()=>{state.levels[12]=1;const b={...initial(1),cars:9,startingCars:1,zones:[0,1,2],dividend:640,ports:{0:4,1:2},trips:Array(9).fill(null),depots:[{zone:0,tier:1}]};delete b.stations;for(const k of ['balance','earned','rides','levels','milestone'])delete b[k];state.others={1:b};initDemand();
   return [b.stations,b.freeSwaps,initial(3).stations]});
  assert.deepEqual(r,[{0:2,1:2},2,{}]);
 },
 async 'managers build curb plugs, then hubs where those are full'({ev}){
  await ev(company,[4,10]);
  const r=await ev(()=>{const c=cityList[1],b={cars:30,zones:[0,1],ports:{0:90,1:8},stations:{1:0},depots:[{zone:0,tier:5}],dividend:900,manager:{goal:0,share:.5,fund:1e6}},p=roomFor({...b,cars:300},c);
   carryOut(b,c,p);const o=[p.kind,p.z,p.price,b.stations[1],b.ports[1],planTitle(p,c)];carryOut(b,c,{kind:'district',z:2,price:1});return [...o,b.stations[2],b.ports[2]]});
  assert.deepEqual(r,['station',1,1800,1,8,'Better station in '+r[5].split(' in ')[1],0,2]);
 },
 async 'the station page shows the three kinds and builds them'({ev,p}){
  await ev(company,[4,20]);await ev(()=>{state.stations={1:0};state.ports[1]=2;act('power')});
  await p.locator('#panel [data-action=station-1]').click();
  const body=p.locator('#panel .body');for(const t of ['Curb plugs','Fast hub','Swap station','60 s','30 s','3 s'])assert.ok((await body.innerText()).includes(t),t);
  assert.ok(await p.locator('[data-action=kind-2]').isDisabled());assert.match(await body.innerText(),/Needs Battery Swapping/);
  await p.locator('[data-action=kind-1]').click();assert.deepEqual(await ev(()=>[state.stations[1],state.ports[1],menu,zoneId]),[1,4,'station',1]);
  await ev(()=>{state.levels[12]=1;show('station',1)});await p.locator('[data-action=kind-2]').click();assert.deepEqual(await ev(()=>[state.stations[1],state.ports[1]]),[2,6]);
  assert.match(await body.innerText(),/6 of 6 packs ready/);
  await p.locator('.head .back').click();assert.equal(await ev(()=>menu),'power');
  await ev(()=>act('district-1'));await p.locator('#panel [data-action=station-1]').click();await p.locator('.head .back').click();assert.equal(await ev(()=>menu),'district');
  for(const w of [320,390])for(const page of ['station-1','district-1','power']){await p.setViewportSize({width:w,height:844});await ev(a=>{act('close');act(a)},page);await p.waitForTimeout(500);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1&&[...sheet.querySelectorAll('.body *')].every(e=>e.closest('svg')||e.getBoundingClientRect().right<=innerWidth+1)),page+' at '+w)}
 },
 async 'each kind has its own building on the map, by day and night'({ev}){
  await ev(company,[4]);
  const r=await ev(()=>{const o=[];for(const kind of [0,1,2])for(const light of ['day','dusk','night'])o.push(stationLook(kind,0,light).svg);
   state.stations={1:0,2:2};Object.assign(view,{x:0,y:0,k:.1,auto:false});drawMap();return [o.length,new Set(o).size,o.every(s=>!/NaN|undefined/.test(s)),[0,1,2].map(z=>districts[z].hub.dataset.model)]});
  assert.equal(r[1],r[0]);assert.ok(r[2]);assert.equal(new Set(r[3]).size,3);
 },
 async 'a damaged save is refused'({ev}){
  await ev(company,[4]);
  const load=change=>ev(change=>{const s=JSON.parse(JSON.stringify(snapshot()));eval(change);try{readSave(JSON.stringify({game:'glide',format:1,save:s}));return 'ok'}catch(e){return e.message}},change);
  assert.equal(await load('s.stations={1:2};s.packs={1:[5]}'),'ok');
  for(const bad of ['s.stations={1:7}','s.stations=[1]','s.stations={1:"a"}','s.packs={1:4}','s.packs={1:[null]}','s.freeSwaps=-1'])assert.match(await load(bad),/damaged/,bad);
 },
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const only=process.argv[2],queue=Object.entries(checks).filter(([name])=>!only||name.includes(only));let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await check({p,ev:(f,arg)=>p.evaluate(f,arg)});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,8).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Charging stations passed');
})().catch(e=>{console.error(e);process.exit(1)});
