// City managers: what they buy, what it costs, and that no dollar goes missing.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Denver with a few cars, and a second city left to itself.
const company=({id=1,cars=12,zones=[0,1,2],pay,...rest}={})=>{
 state.paused=true;state.balance=1e6;state.rides=5000;state.milestone=99;state.rank=1;
 const b={...initial(id),cars,startingCars:1,zones,dividend:pay,ports:Object.fromEntries(zones.map(z=>[z,4])),clock:100,trips:Array(cars).fill(null),depots:[{zone:0,tier:1}],...rest};
 delete b.balance;b.dividend??=Math.round(cityOutlook(...Object.values(citySize(b,cityList[id]))).income);
 state.others={...state.others,[id]:b};initDemand();hud();
};
// The first n districts to open, each next to an earlier one.
const near=(n,id=1)=>{const c=cityList[id],list=[0];for(const z of list)for(const k of c.neighbors[z])if(list.length<n&&!list.includes(k))list.push(k);return list};
const staff=(goal,share=1,fund=0)=>({goal,share,fund,log:{zones:[],cars:0,depots:0,plugs:0,spent:0}});
const sound=()=>{for(const [c,b] of otherCities()){
 const own=new Set(b.zones);
 if(own.size!==b.zones.length)return 'twice';
 if(b.trips.length!==b.cars)return 'trips '+b.trips.length+' cars '+b.cars;
 if(b.cars>citySpaces(b))return 'no room';
 if(b.zones.some((z,i)=>i&&!c.neighbors[z].some(n=>b.zones.slice(0,i).includes(n))))return 'cut off';
 if(!soundBranch(b,c.id))return 'unsound';
}return 'ok'};
const checks={
 async 'the district tables name the same chargers as the maps'({ev}){
  assert.deepEqual(await ev(async()=>{const wrong=[];for(const c of cityList){const w=await loadWorld(c);if(w.chargers.length!==c.sites.length||w.chargers.some((s,z)=>s!==c.sites[z][4]))wrong.push(c.name)}return wrong}),[]);
 },
 async 'a manager pays what you would pay'({ev}){
  await ev(company,{zones:[0,1,2,5]});
  const theirs=await ev(()=>{const c=cityList[1],b=state.others[1];return {zones:[3,4,6,7].map(z=>districtPrice(c,b.zones,z)),car:vehiclePrice(1,b.cars-1)}});
  await ev(()=>switchCity(1));
  assert.deepEqual(await ev(()=>({zones:[3,4,6,7].map(z=>zonePrice(level(28),z)),car:carPrice(1)})),theirs);
 },
 async 'a city without a manager earns its flat rate and stays as it is'({ev}){
  await ev(company,{pay:600});
  const r=await ev(()=>{const was=JSON.stringify(state.others[1]),kept=runCities(600);return [kept,backgroundRate(),JSON.stringify(state.others[1])===was]});
  assert.deepEqual(r,[6000,600,true]);
 },
 async 'every dollar goes to you, the fund or a purchase'({ev}){
  for(const share of [.25,.5,1])for(const goal of [0,1,2]){
   await ev(company,{manager:staff(goal,share),pay:3000,zones:await ev(near,12)});
   const r=await ev(()=>{
    // Follow what the city earns from one purchase to the next.
    const b=state.others[1];let least=0,most=0,kept=0;
    for(let i=0;i<3000;i++){least+=cityPay(b)/60;kept+=runCities(1);most+=cityPay(b)/60}
    return {least,most,kept,fund:b.manager.fund,spent:b.manager.log.spent,done:!cityPlan(b,cityList[1])};
   });
   assert.ok(r.spent>0&&r.fund>=0&&!r.done,JSON.stringify(r));
   // A second with a purchase in it runs at two rates.
   const total=r.kept+r.fund+r.spent;assert.ok(total>=r.least-.01&&total<=r.most+.01,JSON.stringify(r));
   if(share<1)assert.ok(Math.abs(r.kept/(r.fund+r.spent)/((1-share)/share)-1)<.001,'Share '+share+' '+JSON.stringify(r));else assert.equal(r.kept,0);
   assert.equal(await ev(sound),'ok');
  }
 },
 async 'one long run equals many short ones'({ev}){
  const run=async steps=>{await ev(company,{manager:staff(0,.75),pay:4000});return ev(steps=>{delete state.research;let kept=0;for(let i=0;i<steps;i++)kept+=runCities(28800/steps);const b=state.others[1];return [kept,b.cars,b.zones,b.dividend,b.manager.fund,b.depots.length]},steps)};
  const once=await run(1),often=await run(28800);
  once.forEach((v,i)=>typeof v==='number'?assert.ok(Math.abs(v-often[i])<=1e-6*Math.abs(v)+.01,i+': '+v+' '+often[i]):assert.deepEqual(v,often[i]));
  assert.ok(once[1]>12&&once[2].length>3);
 },
 async 'each goal buys its own kind of thing'({ev}){
  const grow=async goal=>{await ev(()=>{state.others={};delete state.research});await ev(company,{id:14,manager:staff(goal),cars:60,zones:await ev(near,12,14),depots:[{zone:0,tier:3}]});return ev(()=>{runCities(3*86400);const l=state.others[14].manager.log;return {zones:l.zones.length,cars:l.cars}})};
  const [mixed,zones,cars]=[await grow(0),await grow(1),await grow(2)];
  assert.ok(mixed.zones>0&&mixed.cars>0,JSON.stringify(mixed));assert.equal(cars.zones,0);assert.ok(cars.cars>20);assert.ok(zones.zones>mixed.zones,JSON.stringify([mixed,zones,cars]));
 },
 async 'a manager knows what each kind of car is worth'({ev}){
  // The same city played with plain cars and with a mix, next to what was expected of both.
  const play=async mix=>{await ev(()=>{state.rank=5;state.rides=1e6});await ev(company,{});
   return ev(async mix=>{state.paused=true;state.balance=1e9;state.rides=1e6;state.rank=state.rewarded=5;
    const c=cityList[1],zones=[0];for(const z of zones)for(const k of c.neighbors[z])if(zones.length<14&&!zones.includes(k))zones.push(k);
    const trips=mix.flatMap((n,t)=>Array.from({length:n},(_,i)=>({idle:[c.sites[zones[i%14]][4],t,1,0,100]}))),b={...initial(1),cars:trips.length,startingCars:1,zones,trips,ports:Object.fromEntries(zones.map(z=>[z,5])),clock:100,depots:[{zone:0,tier:5}]};
    delete b.balance;const expected=b.dividend=cityOutlook(...Object.values(citySize(b,c))).income;state.others={1:b};
    await switchCity(1);advance(360,false);state.reports=[];advance(720,false);const real=delegateRate();await switchCity(0);return expected/real},mix)};
  const plain=await play([120,0,0,0,0,0]),mixed=await play([42,42,14,12,10,0]),luxury=await play([80,20,0,20,0,0]);
  for(const n of [plain,luxury])assert.ok(n/mixed>.75&&n/mixed<1.35,[plain,luxury,mixed].join());
 },
 async 'a dear model never keeps a manager from buying the others'({ev}){
  // Only plain cars, in a city with room for many more riders.
  await ev(()=>{state.rides=1e6});
  await ev(company,{id:19,cars:300,zones:await ev(z=>{const c=cityList[19],list=[0];for(const z of list)for(const k of c.neighbors[z])if(list.length<40&&!list.includes(k))list.push(k);return list}),depots:[{zone:0,tier:4}],manager:staff(0)});
  const r=await ev(()=>{state.rank=state.rewarded=5;improveCities(()=>{});const b=state.others[19],was=b.dividend,out=[];for(let i=0;i<3;i++){runCities(86400);out.push(b.dividend/was)}return {out,mix:countModels(b),cars:b.cars}});
  assert.ok(r.out[0]>1.5&&r.out[2]>2,JSON.stringify(r));assert.ok(r.mix.filter(n=>n>5).length>=4,'A car for every kind of rider '+r.mix);assert.equal(await ev(sound),'ok');
 },
 async 'plain cars are traded in for better ones at your price'({ev}){
  await ev(()=>{state.rides=1e6});
  await ev(company,{id:2,cars:300,zones:[...Array(22).keys()],depots:[{zone:0,tier:4}],pay:9000,manager:staff(2)});
  const r=await ev(()=>{state.rank=state.rewarded=5;plans=new WeakMap();const b=state.others[2],c=cityList[2],was=countModels(b);let paid=0,swaps=0,wrong=0;
   for(let i=0;i<4000;i++){const p=cityPlan(b,c);if(!p)break;if(p.kind==='swap'){const n=countModels(b),cars=b.cars;if(p.price!==swapCost(p.from,p.t,b.cars-1,b))wrong++;b.manager.fund=p.price;carryOut(b,c,p);const m=countModels(b);if(b.cars!==cars||m[p.from]!==n[p.from]-1||m[p.t]!==n[p.t]+1)wrong++;swaps++}else{b.manager.fund=p.price;carryOut(b,c,p)}}
   return {swaps,wrong,was,now:countModels(b),log:b.manager.log.swaps,text:logText({zones:[],swaps:3})}});
  assert.ok(r.swaps>5,JSON.stringify(r));assert.equal(r.wrong,0);assert.equal(r.log,r.swaps);assert.match(r.text,/3 better cars/);
  await ev(()=>switchCity(2));assert.deepEqual(await ev(()=>models.map((_,t)=>fleet.filter(c=>(c.model||0)===t).length)),r.now);
 },
 async 'a finished city sends everything to you'({ev}){
  await ev(company,{id:2,cars:900,zones:[...Array(22).keys()],pay:9000,depots:[{zone:0,tier:5}],ports:Object.fromEntries([...Array(22).keys()].map(z=>[z,12])),manager:staff(1,1,500),goals:{count:{},done:[0]}});
  const r=await ev(()=>{const b=state.others[2],goals=[1,2].map(g=>{b.manager.goal=g;plans=new WeakMap();return cityPlan(b,cityList[2])});b.manager.goal=2;return {goals,kept:runCities(60),fund:b.manager.fund,rate:backgroundRate()}});
  assert.equal(r.kept,9500);assert.equal(r.fund,0);assert.equal(r.rate,9000);
  // A city that loses money has nothing to spend.
  await ev(company,{pay:-40,manager:staff(0)});await ev(()=>{delete state.others[2]});
  assert.deepEqual(await ev(()=>[runCities(60),state.others[1].manager.fund,state.others[1].cars]),[-40,0,12]);
 },
 async 'the grown city plays on when you arrive, and earns about what was expected'({ev}){
  for(const [id,hours] of [[1,10],[5,16]]){
   await ev(company,{id,cars:20,depots:[{zone:0,tier:1}],manager:staff(0)});
   const r=await ev(async([id,hours])=>{
    runCities(hours*3600);const b=state.others[id],was={cars:b.cars,zones:b.zones.length,pay:b.dividend};
    await switchCity(id);
    const start={cars:fleet.length,zones:state.zones.length,mix:new Set(fleet.map(c=>c.model||0)).size,valid:fleet.every(c=>stops[c.drop]&&c.battery>0)};
    advance(720,false);let waiting=0; // on average, as a few always arrive together
    for(let i=0;i<12;i++){advance(30,false);waiting+=fleet.filter(c=>c.power==='queue').length/12}
    return {was,start,now:delegateRate(),waiting,city:city().id};
   },[id,hours]);
   assert.equal(r.city,id);assert.equal(r.start.cars,r.was.cars);assert.equal(r.start.zones,r.was.zones);assert.ok(r.start.valid&&r.start.mix>1,JSON.stringify(r));
   assert.ok(r.was.cars>40&&r.was.zones>6,JSON.stringify(r));
   assert.ok(r.now/r.was.pay>.65&&r.now/r.was.pay<1.6,'Expected '+Math.round(r.was.pay)+', earns '+r.now+' '+JSON.stringify(r));
   assert.ok(r.waiting<r.was.cars*.08,r.waiting+' wait for a plug');
   await ev(async()=>{await switchCity(0)});await ev(()=>{state.others={}});
  }
 },
 async 'the manager waits while you are there and goes on after'({ev,p}){
  await ev(company,{manager:staff(0,.5,100),pay:3000});
  await ev(()=>{runCities(9000)});
  await ev(()=>switchCity(1));
  assert.match(await p.locator('#notice').innerText(),/While you were gone: .*new/);
  const here=await ev(()=>{const cars=state.cars,fund=state.manager.fund;advance(300,false);return [state.cars===cars,state.manager.fund===fund,managerText(state,city())]});
  assert.deepEqual(here,[true,true,'Takes over when you leave']);
  await ev(()=>switchCity(0));
  assert.deepEqual(await ev(()=>[state.others[1].manager.log.spent,!!cityPlan(state.others[1],cityList[1]),state.manager]),[0,true,undefined]);
 },
 async 'special riders and upgrades still count after a visit'({ev}){
  await ev(company,{cars:120,zones:await ev(near,14),depots:[{zone:0,tier:4}]});
  const r=await ev(async()=>{const b=state.others[1],c=cityList[1];b.trips=b.trips.map((_,i)=>({idle:[c.sites[b.zones[i%14]][4],i%3?2:3,1,0,100]}));b.perks=Object.fromEntries(b.zones.map(z=>[z,[5,5,5]]));for(const z of b.zones)b.ports[z]=8;
   await switchCity(1);advance(360,false);state.reports=[];advance(720,false);const d=state.reports,fares=d.reduce((n,x)=>n+x.fares,0)/d.reduce((n,x)=>n+x.seconds,0)*60;
   return delegateRate()/(.8*fares*(1-runningShare()/100)-runningRate())});
  assert.ok(r>.95&&r<1.1,'Leaves with '+r+' of what it earned');
 },
 async 'a short visit keeps the rate a grown city had'({ev}){
  // A small Aurora that is really played, so it has reports from that time.
  await ev(async()=>{state.paused=true;state.rides=20000;state.milestone=99;state.rank=3;state.balance=1e7;await switchCity(1);
   state.zones.push(1,2,3);for(const z of state.zones)state.ports[z]=6;state.depots.push({zone:0,tier:2});initDemand();planCharging();deployCars(11,1);advance(1500,false);await switchCity(0)});
  await ev(m=>{state.others[1].manager=m;runCities(3600)},staff(0,1,4e6));
  const grown=await ev(()=>{const b=state.others[1];return {text:JSON.stringify(b),pay:b.dividend,cars:b.cars}});assert.ok(grown.cars>50);
  const visit=(secs,buy=0)=>ev(async([text,secs,buy])=>{state.others[1]=JSON.parse(text);initDepots(state.others[1]);await switchCity(1);advance(secs,false);
   if(buy){state.balance=1e9;state.depots.push({zone:0,tier:5});deployCars(buy,1)}
   await switchCity(0);return state.others[1].dividend},[grown.text,secs,buy]);
  for(const secs of [0,5,45])assert.ok(Math.abs(await visit(secs)/grown.pay-1)<.02,secs+' s: '+await visit(secs)+' from '+grown.pay);
  // In between it moves toward what the visit really earned.
  const long=await visit(1500);assert.ok(long>.6*grown.pay,long+' after a long visit');
  const mid=await visit(200);assert.ok(mid>=.95*Math.min(grown.pay,long)&&mid<=1.05*Math.max(grown.pay,long),[grown.pay,mid,long].join());
  // Cars bought on the way out count at once.
  {const more=await visit(5,40);assert.ok(more>1.1*grown.pay,more+" from "+grown.pay)}
  // Coming back for a moment again and again changes nothing.
  const last=await ev(async()=>{const was=state.others[1].dividend;for(let i=0;i<6;i++){await switchCity(1);advance(20,false);await switchCity(0)}return state.others[1].dividend/was});
  assert.ok(Math.abs(last-1)<.01,'Drifted to '+last);
 },
 async 'cities grow while the game is closed, on skipped days too'({ev,p,reload}){
  await ev(company,{manager:staff(0,.5),pay:4000});
  await ev(()=>{state.zones=[...Array(12).keys()];for(const z of state.zones)state.ports[z]=6;state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(150,1)});
  const twin=await ev(()=>{const was=JSON.stringify(state.others);const kept=runCities(28800),b=state.others[1],out={kept,cars:b.cars,zones:b.zones.length};state.others=JSON.parse(was);delete state.research;return out});
  await ev(()=>{state.paused=false;
   const s=JSON.parse(saveText(snapshot()));s.saved-=12*36e5;ready=false;return storeGame(s)});
  await reload();
  const r=await ev(()=>{state.paused=true;const b=state.others[1];return {cars:b.cars,zones:b.zones.length,report:state.awayReport,row:awayCard()}});
  assert.ok(Math.abs(r.cars-twin.cars)<=1&&r.zones===twin.zones,JSON.stringify([r,twin]));
  assert.match(r.report.grew,/new district.*new car.*better car/);assert.match(r.row,/City managers added/);assert.equal(await ev(sound),'ok');
 },
 async 'you hire, direct, fund and let go of a manager'({ev,p,tap}){
  await ev(company,{pay:3000});
  await tap('company');assert.match(await p.locator('.city-row').nth(1).innerText(),/Aurora[\s\S]*Hire a manager/);
  await tap('manager-1');await tap('aim-1');await tap('slice-25');
  assert.equal(await p.locator('[data-action=hire-1]').innerText(),'Hire June for $12,000');await tap('hire-1');
  assert.deepEqual(await ev(()=>[state.balance,state.others[1].manager.goal,state.others[1].manager.share]),[988000,1,.25]);
  assert.match(await p.locator('.staff-card').innerText(),/Aurora · Next\s+(Open|Buy|Trade) /);
  await tap('slice-100');await tap('gift-90000');
  assert.deepEqual(await ev(()=>[state.balance,state.others[1].manager.fund]),[898000,90000]);
  await ev(()=>{runCities(1);hud()});
  assert.match(await p.locator('#panel').innerText(),/Since you left\s+(New districts|New cars|Cars traded in)/);
  const fund=await ev(()=>Math.floor(state.others[1].manager.fund)),cash=await ev(()=>state.balance);
  await tap('dismiss-1');assert.ok(await ev(()=>state.others[1].manager));await tap('dismiss-1');
  assert.deepEqual(await ev(()=>[state.others[1].manager,state.balance]),[undefined,cash+fund]);
  // Not enough cash, one city only, or a made-up amount.
  await ev(()=>{state.balance=10;hud()});assert.ok(await p.locator('[data-action=hire-1]').isDisabled());
  await ev(()=>{act('hire-1');act('gift--5');act('gift-NaN')});assert.deepEqual(await ev(()=>[state.balance,state.others[1].manager]),[10,undefined]);
  await ev(()=>{state.others={};act('company')});assert.equal(await p.locator('.staff').count(),0);
 },
 async 'the pages keep up and fit every screen'({ev,p}){
  await ev(company,{pay:3000,manager:staff(0,.5)});await ev(()=>{for(const id of [2,3,4,5])state.others[id]={...structuredClone(state.others[1])};state.balance=1.234e9});
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});
   for(const page of ['company','manager-3']){
    await ev(a=>act(a),page);await p.waitForTimeout(100);await p.waitForFunction(()=>!document.getAnimations().some(m=>m.id==='tab')&&!sheet.getAnimations({subtree:true}).some(m=>m.playState==='running'&&m.effect.getComputedTiming().iterations<9));
    assert.deepEqual(await ev(()=>[sheet.scrollWidth>sheet.clientWidth+1,[...sheet.querySelectorAll('button,.specs b,.staff-card *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)]),[false,[]],page+' at '+w);
   }
  }
  await ev(()=>act('company'));const line=()=>p.locator('[data-city="1"]').innerText(),before=await line();
  await ev(()=>{runCities(7200);hud()});assert.notEqual(await line(),before);
  await ev(()=>act('manager-1'));const width=await ev(()=>sheet.querySelector('[data-fund]').style.width);
  await ev(()=>{state.others[1].manager.fund=cityPlan(state.others[1],cityList[1]).price*.77;hud()});assert.notEqual(await ev(()=>sheet.querySelector('[data-fund]').style.width),width);
 },
 async 'a purchase does not swallow a tap or lose the focus'({ev,p}){
  await ev(company,{pay:3000,manager:staff(0,.5)});await ev(()=>act('manager-1'));await p.waitForTimeout(400);
  const buy=()=>ev(()=>{state.others[1].manager.fund=1e5;runCities(1);hud()});
  const box=await p.locator('[data-action=aim-2]').boundingBox();
  await p.mouse.move(box.x+20,box.y+20);await p.mouse.down();await buy();await p.mouse.up();
  assert.equal(await ev(()=>state.others[1].manager.goal),2);
  await p.locator('[data-action=slice-75]').focus();const text=()=>p.locator('#panel').innerText(),was=await text();await buy();
  assert.notEqual(await text(),was);assert.equal(await ev(()=>document.activeElement.dataset.action),'slice-75');
 },
 async 'the shared map shows a new district'({ev,p}){
  await ev(company,{pay:3000,manager:staff(1,1,1e5)});
  await ev(()=>showMetro(true));const was=await ev(()=>metroCities.find(n=>n.city.id===1).open.length);
  await ev(()=>{runCities(5)});await p.waitForFunction(was=>metroCities.find(n=>n.city.id===1).open.length>was,was);
  assert.ok(await ev(()=>metroCities.every(n=>n.el.isConnected)&&document.querySelectorAll('.city-marker').length===neighboringCities().length));
  assert.match(await p.locator('#notice').innerText(),/opened in Aurora/);
 },
 async 'a saved manager travels in a file, and a broken one is refused'({ev}){
  await ev(company,{pay:3000,manager:staff(0,.5)});
  const r=await ev(()=>{
   runCities(5000);const text=s=>JSON.stringify({game:'glide',format:1,save:s}),good=JSON.parse(JSON.stringify(snapshot())),read=s=>{try{return !!readSave(text(s))}catch(e){return e.message}};
   const bad=change=>{const s=structuredClone(good);change(s.others[1].manager);return read(s)};
   return [read(good),bad(m=>m.goal=9),bad(m=>m.goal='x'),bad(m=>m.share=5),bad(m=>m.fund=null),bad(m=>m.log.zones=[999]),bad(m=>m.log='x'),(()=>{const s=structuredClone(good);s.others[1].manager=null;return read(s)})()];
  });
  assert.equal(r[0],true);for(const v of r.slice(1))assert.match(String(v),/damaged/);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),failures=[],only=process.argv[2]||'';
 const queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),tap:a=>p.locator('[data-action="'+a+'"]:visible').first().click(),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,10).join('\n  ').slice(0,900))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('City managers passed');
})();
