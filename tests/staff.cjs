// The people who manage cities: specialties, levels, skills and moves.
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
const staff=(kind,rides=0,skills=[],goal=0,share=1,fund=0)=>({goal,share,fund,who:20,kind,rides,skills,log:{zones:[],cars:0,depots:0,plugs:0,spent:0}});
const checks={
 async 'every city offers three people with different specialties'({ev,p,tap}){
  await ev(company,{pay:3000});
  const r=await ev(()=>cityList.map(c=>candidates(c.id)));
  for(const list of r){assert.equal(list.length,3);assert.equal(new Set(list.map(w=>w%4)).size,3)}
  assert.deepEqual(await ev(()=>[people.length,new Set(people.map(p=>p[0])).size,people.some(p=>/[<>&"]/.test(p[0]))]),[24,24,false]);
  await tap('company');await tap('manager-1');assert.equal(await p.locator('.candidate').count(),3);
  await tap('candidate-2');const who=r[1][2];await tap('hire-1');
  assert.deepEqual(await ev(()=>{const m=state.others[1].manager;return [m.who,m.kind,staffLevel(m),m.goal,m.share,m.fund]}),[who,who%4,1,0,.5,0]);
  assert.match(await p.locator('.person').innerText(),/Level 1/);
  // Someone with a job is not offered elsewhere.
  assert.ok(await ev(who=>cityList.every(c=>!candidates(c.id).includes(who)&&new Set(candidates(c.id).map(w=>w%4)).size===3),who));
 },
 async 'levels follow the rides and make a specialty stronger'({ev}){
  const r=await ev(()=>[0,299,300,12999,13000,159999,160000,1e9].map(rides=>staffLevel({rides})));
  assert.deepEqual(r,[1,1,2,5,6,9,10,10]);
  const cut=await ev(()=>[0,1,2,3].map(kind=>[0,160000].map(rides=>+staffPower({manager:{kind,rides}},kind).toFixed(4))));
  assert.deepEqual(cut,[[.2,.38],[.15,.285],[.25,.475],[.08,.125]]);
  assert.deepEqual(await ev(()=>[staffPower({},0),staffPower({manager:{kind:1,rides:0}},0),staffPower({manager:{}},0)]),[0,0,0]);
 },
 async 'you and the manager pay the same reduced prices'({ev}){
  const prices=()=>ev(()=>{const c=cityList[1],b=branchOf(1);b.startingCars=1;
   return {zone:districtPrice(c,b.zones,3,undefined,staffPrice(b,0)),area:regionPrice(c,b,1),car:vehiclePrice(1,b.cars-1,b),depot:depotPrice(2,0,b),grow:growPrice({tier:1,addons:[2]},2,b),plug:growCost(1,4,chargingFor(b,1)),hub:stationPrice(1,2,{...b,stations:{}, ports:{}},chargingFor(b,1))}});
  await ev(company,{pay:3000});const full=await prices();
  for(const [kind,cheaper] of [[0,['zone','area']],[1,['car','depot','grow']],[2,['plug','hub']],[3,[]]]){
   await ev(m=>{state.others[1].manager=m},staff(kind,160000));const away=await prices();
   for(const k in full){const share=away[k]/full[k],want=cheaper.includes(k)?[.62,.715,.525][kind]:1;assert.ok(Math.abs(share-want)<.03,k+' with '+kind+': '+share)}
   await ev(()=>switchCity(1));
   assert.deepEqual(await prices(),away);
   assert.deepEqual(await ev(()=>[zonePrice(level(28),3),carPrice(1),portCost(0)]),[away.zone,away.car,away.plug]);
   await ev(()=>switchCity(0));
  }
  // Five percent off everything on top.
  await ev(m=>{state.others[1].manager=m},staff(3,160000,[null,null,0]));const all=await prices();
  for(const k in full)assert.ok(Math.abs(all[k]/full[k]-.95)<.03,k+' '+all[k]/full[k]);
 },
 async 'a negotiator gets everything for the city cheaper'({ev}){
  const r=await ev(m=>{state.zones=districts.map((_,i)=>i);initDemand();
   const look=()=>[perkPrice(0,0),partnerPrice(0),campaignPrice({kind:0,zone:0}),campaignPrice({kind:1,zone:0})],full=look();state.manager=m;adRates={};
   return look().map((v,i)=>v/full[i])},staff(3,160000,[null,null,0]));
  for(const v of r)assert.ok(Math.abs(v-.95)<.04,r.join());
 },
 async 'nothing sells for more than it costs'({ev}){
  assert.ok(await ev(m=>{state.manager=m;state.projects=[];state.projects[6]=state.projects[1]=true;state.levels[39]=upgrades[39][2];
   return models.every(([,list],t)=>vehiclePrice(t,0,state)*.9>=Math.floor(list/2))},staff(1,160000,[null,null,0])));
 },
 async 'the specialty works in the city you play'({ev}){
  const r=await ev(([service,energy])=>{
   state.zones=[0,1,2];initDemand();planCharging();deployCars(40,0);
   const c={miles:3,pickup:0,drop:5},look=()=>[goalPay(c,3),powerRate(),overhead(),goalRiders(state,0)];
   const none=look();state.manager=service;const a=look();state.manager=energy;const b=look();return {none,a,b};
  },[staff(3,0,[0,0]),staff(2,160000,[0,0])]);
  assert.ok(Math.abs(r.a[0]/r.none[0]-1.08)<1e-9);assert.equal(r.a[3],r.none[3]);assert.equal(r.a[1],r.none[1]);
  assert.ok(Math.abs(r.b[1]/r.none[1]-.525)<1e-9);assert.ok(r.b[2]<r.none[2]);assert.ok(Math.abs(r.b[3]/r.none[3]-1.08)<1e-9);assert.equal(r.b[0],r.none[0]);
 },
 async 'rides teach a manager, here and away'({ev}){
  await ev(company,{pay:3000,manager:staff(3)});
  const r=await ev(m=>{
   state.zones=[0,1,2];initDemand();planCharging();deployCars(20,0);state.manager=m;
   const rides=state.rides;advance(600,false);
   return {here:state.manager.rides,done:state.rides-rides,away:state.others[1].manager.rides};
  },staff(1));
  assert.ok(r.done>20);assert.equal(r.here,r.done);assert.ok(r.away>50,JSON.stringify(r));
  // A mentor elsewhere doubles that.
  const gain=mentor=>ev(([mentor,a])=>{state.manager=mentor;state.others[1].manager=a;const was=a.rides;runCities(1);return state.others[1].manager.rides-was},[mentor,staff(3)]);
  const alone=await gain(staff(0,160000,[null,null,0])),taught=await gain(staff(0,160000,[null,null,1])),young=await gain(staff(0,1000,[null,null,1]));
  assert.ok(Math.abs(taught/alone-2)<1e-6&&Math.abs(young/alone-1)<1e-6,[alone,taught,young].join());
 },
 async 'one long run equals many short ones, over several levels'({ev}){
  for(const kind of [0,1,2,3]){
   const run=async steps=>{await ev(company,{manager:staff(kind,200,[0,0,0],kind===3?3:0,.75),pay:4000});return ev(steps=>{delete state.research;let kept=0;for(let i=0;i<steps;i++)kept+=runCities(14400/steps);const b=state.others[1];return [kept,b.cars,b.zones,b.dividend,b.manager.fund,b.depots.length,b.manager.rides,b.perks||{}]},steps)};
   const once=await run(1),often=await run(3600);
   once.forEach((v,i)=>typeof v==='number'?assert.ok(Math.abs(v-often[i])<=1e-5*Math.abs(v)+.02,kind+' '+i+': '+v+' '+often[i]):assert.deepEqual(v,often[i]));
   assert.ok(await ev(()=>staffLevel(state.others[1].manager)>=4));
  }
 },
 async 'a city earns more with its manager, and as before without'({ev}){
  await ev(company,{pay:3000,cars:40});
  const r=await ev(([service,energy])=>{
   const b=state.others[1],was=b.dividend,out={};state.balance=1e9;
   for(const [k,m] of Object.entries({service,energy})){
    improveCities(()=>{b.manager=m});out[k]=b.dividend/was;improveCities(()=>{delete b.manager});out[k+'After']=b.dividend/was;
   }
   return out;
  },[staff(3),staff(2)]);
  assert.ok(r.service>1.05&&r.service<1.2,JSON.stringify(r));assert.ok(r.energy>1.01&&r.energy<1.12,JSON.stringify(r));
  assert.ok(Math.abs(r.serviceAfter-1)<1e-6&&Math.abs(r.energyAfter-1)<1e-6,JSON.stringify(r));
 },
 async 'skills open at levels 3, 6 and 9 and can be switched'({ev,p,tap}){
  await ev(company,{pay:3000,manager:staff(0,999)});await ev(()=>act('manager-1'));
  assert.equal(await p.locator('.skill').count(),0);assert.match(await p.locator('#panel').innerText(),/Next skill\s+Level 3/);
  await ev(()=>act('skill-0'));assert.deepEqual(await ev(()=>state.others[1].manager.skills),[]);
  await ev(()=>{state.others[1].manager.rides=1000;act('company')});assert.match(await p.locator('.staff').nth(1).innerText(),/Pick a skill/);
  await tap('manager-1');assert.equal(await p.locator('.skill').count(),2);await tap('skill-1');
  assert.ok(await ev(()=>hasSkill(state.others[1],1)&&!hasSkill(state.others[1],0)));await tap('skill-0');
  assert.ok(await ev(()=>hasSkill(state.others[1],0)&&!hasSkill(state.others[1],1)));
  await ev(()=>act('skill-4'));assert.ok(!await ev(()=>hasSkill(state.others[1],4)));
  await ev(()=>{state.others[1].manager.rides=90000;act('manager-1')});assert.equal(await p.locator('.skill').count(),6);
 },
 async 'new districts open with two cars'({ev}){
  await ev(company,{manager:staff(0,1000,[0],1,1,1e6),pay:3000});
  const r=await ev(()=>{const b=state.others[1],cars=b.cars,price=vehiclePrice(0,b.cars-b.startingCars,b);b.manager.fund=cityPlan(b,cityList[1]).price;runCities(1);return {cars:b.cars-cars,zones:b.zones.length,same:vehiclePrice(0,b.cars-b.startingCars,b)===price,room:b.cars<=citySpaces(b),trips:b.trips.length===b.cars}});
  assert.deepEqual(r,{cars:2,zones:4,same:true,room:true,trips:true});
  // The same when you open one yourself, even with a full garage.
  const here=await ev(async m=>{state.manager=m;while(fleet.length<capacity())deployCars(1,0);const cars=state.cars,price=carPrice();zoneId=nextZones()[0];act('zone-'+zoneId);act('unlock');return {cars:state.cars-cars,fleet:fleet.length-cars,same:carPrice()===price,room:fleet.length<=capacity()}},staff(0,1000,[0]));
  assert.deepEqual(here,{cars:2,fleet:2,same:true,room:true});
 },
 async 'a scout halves the rides that research takes'({ev}){
  const r=await ev(m=>{const at=()=>studyOffer({city:0,region:nearest()}).rides,nearest=()=>regions[0].findIndex((_,i)=>!regionOpen(cityList[0],state,i)&&regionNear(cityList[0],state,i));
   state.zones=[0,1,2,3,4,5,6,7,8,11];const full=at();state.manager=m;return [full,at()]},staff(0,1000,[1]));
  assert.equal(r[1],r[0]/2);
 },
 async 'the riders goal buys district upgrades and partnerships'({ev}){
  await ev(company,{id:2,cars:60,zones:await ev(near,8,2),depots:[{zone:0,tier:2}],manager:staff(3,0,[],3,1),pay:9000});
  const r=await ev(()=>{const b=state.others[2],zones=b.zones.length,was=b.dividend;runCities(36000);
   return {perks:Object.values(b.perks||{}).flat().reduce((a,b)=>a+b,0),partners:Object.values(b.partners||{}).reduce((a,b)=>a+b,0),same:b.zones.length===zones,log:b.manager.log.upgrades,better:b.dividend>was,ok:soundBranch(b,2)}});
  assert.ok(r.perks>5&&r.partners>0&&r.better&&r.same&&r.ok,JSON.stringify(r));assert.equal(r.log,r.perks+r.partners);
  // Every one bought: all the money is yours again.
  assert.deepEqual(await ev(()=>{const b=state.others[2];b.perks=Object.fromEntries(b.zones.map(z=>[z,[5,5,5]]));b.partners=Object.fromEntries(cityList[2].places.map((_,i)=>[i,3]));b.cars=60;plans=new WeakMap();return [cityPlan(b,cityList[2]),managerText(b,cityList[2])]}),[null,'Every upgrade is bought']);
  // Prices and districts are the ones on the map.
  assert.deepEqual(await ev(async()=>{await switchCity(2);return [spots().list.every(p=>placeZone(city(),p.i)===p.zone),perkKinds.every((_,k)=>{const n=perk(0,k);return n===5||perkCost(city(),0,k,n)===perkPrice(0,k)})]}),[true,true]);
 },
 async 'the zones of all places come from the district table'({ev}){
  assert.deepEqual(await ev(async()=>{const bad=[];for(const c of cityList){const w=await loadWorld(c);(c.places||[]).forEach((p,i)=>{if(w.stops[p.stop].zone!==placeZone(c,i))bad.push(p.name)})}return bad}),[]);
 },
 async 'managers move and swap, and no money is lost'({ev,p,tap}){
  await ev(company,{pay:3000,manager:{...staff(1,5000,[0],1,.75,700),who:4}});
  await ev(company,{id:2,pay:2000});
  const cash=()=>ev(()=>Math.round(state.balance+[state,...Object.values(state.others)].reduce((n,b)=>n+(b.manager?.fund||0),0)));
  const before=await cash();
  await ev(()=>act('manager-1'));await tap('relocate');await tap('sendto-2');
  const r=await ev(()=>[state.others[1].manager,state.others[2].manager]);
  assert.equal(r[0],undefined);assert.deepEqual([r[1].who,r[1].kind,r[1].rides,r[1].skills,r[1].goal,r[1].share,r[1].fund],[4,1,5000,[0],1,.75,0]);
  assert.equal(await cash(),before);assert.match(await p.locator('.person').innerText(),/Boulder/);
  // Two managers trade places, and each city keeps its savings and orders.
  await ev(m=>{state.others[1].manager={...m,who:7}},staff(0,90000,[1,1,1],2,.25,300));
  await ev(()=>act('manager-2'));await tap('relocate');await tap('sendto-1');
  const s=await ev(()=>[1,2].map(id=>{const m=state.others[id].manager;return [m.who,m.kind,m.rides,m.goal,m.share,m.fund]}));
  assert.deepEqual(s,[[4,1,5000,2,.25,300],[7,0,90000,1,.75,0]]);
  // To the city you are in, too, and not to one you do not own.
  await ev(()=>act('manager-1'));await tap('relocate');await tap('sendto-0');assert.equal(await ev(()=>state.manager.who),4);
  await ev(()=>{act('manager-2');act('sendto-5')});assert.deepEqual(await ev(()=>[state.others[2].manager.who,state.others[5]]),[7,undefined]);
 },
 async 'a manager from an older game stays and picks a specialty'({ev,p,tap}){
  const old={goal:1,share:.25,fund:1234,log:{zones:[3],cars:2,depots:0,plugs:4,spent:900}};
  await ev(company,{pay:3000,manager:old});
  await ev(()=>act('manager-1'));assert.match(await p.locator('.person').innerText(),/Level 1/);assert.equal(await p.locator('.trait').count(),4);
  await tap('trait-1');assert.equal(await p.locator('.trait').count(),0);
  assert.deepEqual(await ev(()=>{const m=state.others[1].manager;act('trait-2');return [m.kind,m.goal,m.share,m.fund]}),[1,1,.25,1234]);
 },
 async 'a broken manager in a file is refused'({ev}){
  await ev(company,{pay:3000,manager:staff(1,5000,[1,null])});
  const r=await ev(()=>{
   const text=s=>JSON.stringify({game:'glide',format:1,save:s}),good=JSON.parse(JSON.stringify(snapshot())),read=s=>{try{return !!readSave(text(s))}catch(e){return e.message}};
   const bad=change=>{const s=structuredClone(good);change(s.others[1].manager);return read(s)};
   return [read(good),bad(m=>m.who=99),bad(m=>m.who='x'),bad(m=>m.kind=4),bad(m=>m.rides=-1),bad(m=>m.rides=null),bad(m=>m.skills=[7]),bad(m=>m.skills='x'),bad(m=>m.log.upgrades='x')];
  });
  assert.equal(r[0],true);r.slice(1).forEach((v,i)=>assert.match(String(v),/damaged/,'Change '+i));
 },
 async 'news of a skill leads to its page'({ev,p}){
  await ev(company,{pay:3000,manager:staff(1,999.9)});
  await ev(()=>{runCities(60)});await p.waitForSelector('#promotion');assert.match(await p.locator('#promotion').innerText(),/level 3[\s\S]*skill/i);
  await p.locator('#promotion').click();assert.equal(await ev(()=>menu+managed),'manager1');
 },
 async 'the pages fit every screen'({ev,p}){
  await ev(company,{pay:3000,manager:staff(2,95000,[0,1])});await ev(m=>{for(const id of [2,3,4,5])state.others[id]=structuredClone(state.others[1]);delete state.others[4].manager;state.others[5].manager={goal:0,share:.5,fund:0};state.others[2].manager.rides=2e5;state.manager=m;state.balance=1.234e9},staff(3,12000,[1]));
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});
   for(const page of ['company','manager-0','manager-1','manager-2','manager-4','manager-5','relocate']){
    await ev(a=>act(a),page);await p.waitForTimeout(80);await p.waitForFunction(()=>!document.getAnimations().some(m=>m.id==='tab')&&!sheet.getAnimations({subtree:true}).some(m=>m.playState==='running'&&m.effect.getComputedTiming().iterations<9));
    assert.deepEqual(await ev(()=>[sheet.scrollWidth>sheet.clientWidth+1,[...sheet.querySelectorAll('button,button *,.person *,.staff-card *')].filter(e=>!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)]),[false,[]],page+' at '+w);
   }
  }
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
 console.log('Manager people passed');
})();
