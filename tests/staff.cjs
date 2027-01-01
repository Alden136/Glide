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
const staff=(kind,rides=0,picks=[],goal=0,share=1,fund=0,both=null)=>({goal,share,fund,who:20,kind,rides,picks,both,log:{zones:[],cars:0,depots:0,plugs:0,spent:0}});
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
  const r=await ev(()=>[0,299,300,12999,13000,159999,160000,999999,1e6,4999999,5e6,1e9].map(rides=>staffLevel({rides})));
  assert.deepEqual(r,[1,1,2,5,6,9,10,14,15,19,20,20]);
  assert.ok(await ev(()=>levelRides.every((n,i)=>!i||n>levelRides[i-1])));
  const cut=await ev(()=>[0,1,2,3].map(kind=>[0,160000,5e6].map(rides=>+staffPower({manager:{kind,rides}},kind).toFixed(4))));
  assert.deepEqual(cut,[[.2,.38,.48],[.15,.285,.36],[.25,.475,.6],[.08,.125,.2]]);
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
 },
 async 'nothing sells for more than it costs'({ev}){
  assert.ok(await ev(m=>{state.manager=m;state.projects=[];state.projects[6]=state.projects[1]=true;state.levels[39]=upgrades[39][2];
   return models.every(([,list],t)=>vehiclePrice(t,0,state)*.81>=Math.floor(list/2))},staff(1,5e6,[0,0,0])));
 },
 async 'the specialty works in the city you play'({ev}){
  const r=await ev(([service,energy])=>{
   state.zones=[0,1,2];initDemand();planCharging();deployCars(40,0);
   const c={miles:3,pickup:0,drop:5},look=()=>[goalPay(c,3),powerRate(),overhead(),goalRiders(state,0)];
   const none=look();state.manager=service;const a=look();state.manager=energy;const b=look();return {none,a,b};
  },[staff(3,0),staff(2,160000)]);
  assert.ok(Math.abs(r.a[0]/r.none[0]-1.08)<1e-9);assert.equal(r.a[3],r.none[3]);assert.equal(r.a[1],r.none[1]);
  assert.ok(Math.abs(r.b[1]/r.none[1]-.525)<1e-9);assert.ok(r.b[2]<r.none[2]);assert.ok(r.b[3]===r.none[3]);assert.equal(r.b[0],r.none[0]);
 },
 async 'rides teach a manager, here and away'({ev}){
  await ev(company,{pay:3000,manager:staff(3)});
  const r=await ev(m=>{
   state.zones=[0,1,2];initDemand();planCharging();deployCars(20,0);state.manager=m;
   const rides=state.rides;advance(600,false);
   return {here:state.manager.rides,done:state.rides-rides,away:state.others[1].manager.rides};
  },staff(1));
  assert.ok(r.done>20);assert.equal(r.here,r.done);assert.ok(r.away>50,JSON.stringify(r));
  // Nobody makes them learn faster.
  const gain=boss=>ev(([boss,a])=>{state.manager=boss;state.others[1].manager=a;const was=a.rides;runCities(1);return state.others[1].manager.rides-was},[boss,staff(3)]);
  assert.equal(await gain(staff(0,5e6,[1,1,1])),await gain(staff(0)));
 },
 async 'one long run equals many short ones, over several levels'({ev}){
  for(const kind of [0,1,2,3]){
   const run=async steps=>{await ev(company,{manager:staff(kind,200,[0,1,1],kind===3?3:0,.75),pay:4000});return ev(steps=>{delete state.research;state.rewarded=1;let kept=0;for(let i=0;i<steps;i++)kept+=runCities(14400/steps);const b=state.others[1];return [kept,b.cars,b.zones,b.dividend,b.manager.fund,b.depots.length,b.manager.rides,b.perks||{}]},steps)};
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
 async 'perks open with the levels, and level 15 brings back one you passed on'({ev,p,tap}){
  await ev(company,{pay:3000,manager:staff(0,999)});await ev(()=>act('manager-1'));const m=()=>ev(()=>state.others[1].manager),has=k=>ev(k=>hasSkill(state.others[1],k),k);
  assert.equal(await p.locator('.skill').count(),0);assert.match(await p.locator('#panel').innerText(),/Next perk\s+Level 3/);assert.match(await p.locator('#panel').innerText(),/Level\s20\s+35% more riders/);
  await ev(()=>act('skill-0'));assert.deepEqual((await m()).picks,[]);
  await ev(()=>{state.others[1].manager.rides=1000;act('company')});assert.match(await p.locator('.staff').nth(1).innerText(),/Pick a perk/);
  await tap('manager-1');assert.equal(await p.locator('.skill').count(),2);await tap('skill-1');assert.ok(await has('scout')&&!await has('headStart'));
  await tap('skill-0');assert.ok(await has('headStart')&&!await has('scout'));await ev(()=>act('skill-4'));assert.ok(!await has('freeDistrict'));
  await ev(()=>{Object.assign(state.others[1].manager,{rides:90000,picks:[0,1,0]});act('manager-1')});assert.equal(await p.locator('.skill').count(),6);assert.equal(await p.locator('.extra').count(),0);
  await ev(()=>act('extra-1'));assert.equal((await m()).both??null,null);assert.ok(!await has('goodName'));
  // Level 15: a second one, and it can be changed as well.
  await ev(()=>{state.others[1].manager.rides=1e6;act('company')});assert.match(await p.locator('.staff').nth(1).innerText(),/Pick a perk/);await tap('manager-1');
  assert.equal(await p.locator('.extra').count(),3);await tap('extra-1');assert.ok(await has('goodName')&&await has('builder')&&!await has('scout'));
  await tap('extra-0');assert.ok(await has('scout')&&await has('headStart')&&!await has('goodName'));assert.ok(!await has('boomtown'));
  await ev(()=>{state.others[1].manager.rides=5e6});assert.ok(await has('boomtown'));assert.ok(!await has('racing'));
 },
 async 'a manager only has the perks of its specialty'({ev}){
  const r=await ev(m=>[0,1,2,3].map(kind=>staffKinds.flatMap(k=>[...k.perks,k.top]).filter(([key])=>hasSkill({manager:{...m,kind}},key)).map(([key])=>staffKinds.findIndex(k=>[...k.perks,k.top].some(p=>p[0]===key)))),staff(0,5e6,[0,1,0],0,1,0,2));
  assert.deepEqual(r,[0,1,2,3].map(k=>Array(5).fill(k)));assert.equal(await ev(()=>new Set(staffKinds.flatMap(k=>[...k.perks,k.top].map(p=>p[0]))).size),28);
 },
 async 'new districts open with four cars'({ev}){
  await ev(company,{manager:staff(0,1000,[0],1,1,1e6),pay:3000});
  const r=await ev(()=>{const b=state.others[1];const reach=()=>{for(let i=0;i<500&&cityPlan(b,cityList[1]).kind!=='district';i++){b.manager.fund=cityPlan(b,cityList[1]).price;carryOut(b,cityList[1],cityPlan(b,cityList[1]))}};reach();const cars=b.cars,price=vehiclePrice(0,b.cars-b.startingCars,b);b.manager.fund=cityPlan(b,cityList[1]).price;runCities(1);return {cars:b.cars-cars,zones:b.zones.length,same:vehiclePrice(0,b.cars-b.startingCars,b)===price,room:b.cars<=citySpaces(b),trips:b.trips.length===b.cars}});
  assert.deepEqual(r,{cars:4,zones:4,same:true,room:true,trips:true});
  // The same when you open one yourself, even with a full garage.
  const here=await ev(async m=>{state.manager=m;while(fleet.length<capacity())deployCars(1,0);const cars=state.cars,price=carPrice();zoneId=nextZones()[0];act('zone-'+zoneId);act('unlock');return {cars:state.cars-cars,fleet:fleet.length-cars,same:carPrice()===price,room:fleet.length<=capacity()}},staff(0,1000,[0]));
  assert.deepEqual(here,{cars:4,fleet:4,same:true,room:true});
 },
 async 'a scout halves the rides that research takes'({ev}){
  const r=await ev(m=>{const at=()=>studyOffer({city:0,region:nearest()}).rides,nearest=()=>regions[0].findIndex((_,i)=>!regionOpen(cityList[0],state,i)&&regionNear(cityList[0],state,i));
   state.zones=[0,1,2,3,4,5,6,7,8,11];const full=at();state.manager=m;return [full,at()]},staff(0,1000,[1]));
  assert.equal(r[1],r[0]/2);
 },
 async 'expansion: cheaper upgrades, a free fifth district and a grand opening'({ev}){
  assert.ok(await ev(m=>{const full=perkPrice(0,0);state.manager=m;return Math.abs(perkPrice(0,0)/full-.7)<.03},staff(0,160000,[0,1,0])));
  const r=await ev(m=>{state.manager=m;state.balance=1e8;const out=[];for(let i=0;i<6;i++){const z=nextZones()[0];act('zone-'+z);const was=state.balance,row=[state.zones.length+1,zonePrice(level(28),z)===0,/free/.test(sheet.querySelector('.foot').textContent)];act('unlock');out.push([...row,state.balance>=was])}return out},staff(0,160000,[1,1,0]));
  assert.deepEqual(r.map(([n,free,says])=>[n,free,says]),r.map(([n])=>[n,n%5===0,n%5===0]));assert.ok(r.some(x=>x[1]&&x[3]));
  // Twice the riders for seven days, and not a day longer.
  const o=await ev(m=>{state.manager=m;const z=nextZones()[0],usual=marketDemand(z,0);act('zone-'+z);act('unlock');const now=marketDemand(z,0)/usual;state.fresh[z]=30;advance(15,false);const still=!!state.fresh;advance(20,false);return [now,still,state.fresh,marketDemand(z,0)/usual]},staff(0,160000,[1,1,1]));
  assert.ok(Math.abs(o[0]-2)<1e-9&&Math.abs(o[3]-1)<1e-9);assert.deepEqual([o[1],o[2]],[true,undefined]);
  // Managers get the same in a city of their own.
  for(const pick of [0,1]){await ev(company,{zones:[0,1,2,3],cars:60,depots:[{zone:0,tier:2}],pay:3000,manager:staff(0,160000,[1,1,pick],1,1,1e7)});
   const a=await ev(()=>{const b=state.others[1];const reach=()=>{for(let i=0;i<500&&cityPlan(b,cityList[1]).kind!=='district';i++){b.manager.fund=cityPlan(b,cityList[1]).price;carryOut(b,cityList[1],cityPlan(b,cityList[1]))}};reach();b.manager.fund=1e7;const p=cityPlan(b,cityList[1]),station=stationPrice(curbPlugs,p.z,b,chargingFor(b,1)),was=b.dividend;runCities(1);const fresh=b.fresh?.[p.z],high=b.dividend;b.manager.fund=0;b.manager.share=.25;b.dividend=high;const n=b.zones.length;return {plan:[p.kind,p.price,station],free:p.price===station,fresh,n,better:high>was,ok:soundBranch(b,1)}});
   assert.equal(a.free,!pick,JSON.stringify(a));assert.equal(a.fresh>2500,!!pick,JSON.stringify(a));assert.ok(a.n>=5&&a.better&&a.ok,JSON.stringify(a))}
  // Its rate comes down again once the week is over.
  const w=await ev(company,{zones:[0,1,2,3],cars:60,depots:[{zone:0,tier:2}],pay:3000})??await ev(()=>{const b=state.others[1];const was=b.dividend;improveCities(()=>{b.fresh={3:2520}});const high=b.dividend;runCities(2519);const late=b.dividend;runCities(2);return [high>was,late===high,Math.abs(b.dividend-was)<1,b.fresh??null]});
  assert.deepEqual(w,[true,true,true,null]);
 },
 async 'fleet: a free tenth car, more space, less repair and cheaper luxury'({ev}){
  const r=await ev(([a,b,c,d])=>{
   state.balance=1e9;state.rides=1e6;state.zones=[0,1,2,3];state.depots=[{zone:0,tier:3}];initDemand();planCharging();const out={};
   state.manager=a;const paid=(t,n)=>{selectedModel=t;show('buy');buyQty=n;const was=state.balance;act('purchase');return was-state.balance},want=(t,n)=>{let s=0;for(let i=0;i<n;i++)s+=carPrice(t,i);return s};
   const nine=want(1,9);out.nine=paid(1,9)===nine;show('buy');out.says=sheet.querySelector('[data-action=model-1]').textContent;out.other=newCarPrice(2)>0;out.tenth=paid(1,1);out.next=newCarPrice(1)>0;
   const all=want(2,12),free=carPrice(2,9);out.twelve=paid(2,12)===all-free;out.count=[...Object.entries(state.bought)];
   state.manager={...d,picks:[1,0]};const lux=vehiclePrice(3,9),std=vehiclePrice(1,9);state.manager=d;out.lux=[vehiclePrice(3,9)/lux,vehiclePrice(1,9)/std];
   delete state.manager;const plain=capacity();state.manager=b;out.room=capacity()/plain;while(fleet.length<capacity())deployCars(1,0);const n=fleet.length;delete state.manager;out.full=capacity()===n&&spaces()===0;
   const over=overhead();state.manager=c;out.less=overhead()<over;delete state.manager;
   // Every car is about to finish its 10th, 20th, 30th or 40th ride.
   state.manager=c;out.visits=[10,20,30,40].map(n=>{let seen=0;for(const c of fleet)Object.assign(c,{tripsDone:n-1,power:null});advance(60,false);for(const c of fleet)if(c.power==='service'||c.power==='workshop')seen++;return seen>0});
   return out},
   [staff(1,1000,[0]),staff(1,1000,[1]),staff(1,13000,[1,1]),staff(1,90000,[1,0,0])]);
  assert.ok(r.nine&&r.other&&r.next&&r.twelve,JSON.stringify(r));assert.equal(r.tenth,0);assert.match(r.says,/Free/);assert.deepEqual(r.count,[['1',0],['2',2]]);
  assert.ok(Math.abs(r.lux[0]-.75)<.01&&r.lux[1]===1,r.lux.join());assert.ok(Math.abs(r.room-1.25)<.01&&r.full&&r.less,JSON.stringify(r));assert.deepEqual(r.visits,[false,false,false,true]);
  // Trading up and back down never pays, whatever the manager takes off.
  const trades=await ev(list=>{
   const out=[];while(fleet.length>1)fleet.pop();
   for(const m of list)for(const factory of [false,true])for(const n of [1,3,5,9]){state.manager=m;state.projects=factory?{6:true}:{};while(fleet.length<n)fleet.push({...fleet[0]});
    for(let a=0;a<models.length;a++)for(let t=a+1;t<models.length;t++){const both=swapCost(a,t)+swapCost(t,a);if(both<0)out.push(models[a][0]+' to '+models[t][0]+' '+both)}fleet.length=1}
   state.projects={};delete state.manager;return out},[staff(1,1000,[1]),staff(1,90000,[1,1,0]),staff(1,5e6,[1,1,1])]);
  assert.deepEqual(trades,[]);
  // Managers get their tenth car as well.
  await ev(company,{cars:30,zones:await ev(near,12),depots:[{zone:0,tier:3}],pay:9000,manager:staff(1,1000,[0],2,1)});
  assert.equal(await ev(()=>{const b=state.others[1],c=cityList[1];b.ports=Object.fromEntries(b.zones.map(z=>[z,8]));let free=0;b.bought={};models.forEach((_,t)=>b.bought[t]=9);plans=new WeakMap();const p=cityPlan(b,c);free=p.kind==='car'&&p.price===0;if(!free)return JSON.stringify(p);const cars=b.cars,fund=b.manager.fund;runCities(.001);return free&&b.cars>cars&&b.bought[p.t]===0&&b.manager.fund>=fund&&soundBranch(b,1)}),true);
 },
 async 'energy: faster plugs, more range, more plugs and free power'({ev}){
  const r=await ev(([a,b,c,d,e,f])=>{
   state.balance=1e9;state.zones=[0,1,2,3];state.depots=[{zone:0,tier:3}];initDemand();planCharging();deployCars(60,1);const full=()=>[fillTime(1),rangeMiles({model:1}),plugsAt(0),...[3,12,18,22].map(h=>powerRate(h))];
   const none=full(),out={};for(const [k,m] of Object.entries({a,b,c,d,e,f})){state.manager=m;out[k]=full().map((v,i)=>v/none[i])}out.plugs=[none[2]];state.manager=c;out.plugs.push(plugsAt(0));
   for(const c of fleet){Object.assign(c,{power:'queue',station:0,joined:0,waiting:false,drop:chargers[0]})}fillPorts();out.used=fleet.filter(c=>c.station===0&&c.power==='charging').length;return out},[staff(2,1000,[0]),staff(2,1000,[1]),staff(2,13000,[0,0]),staff(2,13000,[0,1]),staff(2,90000,[0,0,0]),staff(2,5e6,[0,0,1])]);
  assert.ok(Math.abs(r.a[0]-.5)<1e-9&&r.a[1]===1);assert.ok(Math.abs(r.b[1]-1.3)<1e-9&&r.b[0]===1);assert.equal(r.plugs[1],r.plugs[0]+4);assert.equal(r.used,r.plugs[1]);
  const free=k=>r[k].slice(3).map(v=>v===0);assert.deepEqual([free('d'),free('e'),free('f')],[[true,false,false,true],[false,true,false,false],[true,true,true,true]]);
 },
 async 'speed, riders and pay change by what the perk says'({ev}){
  const r=await ev(list=>{
   state.zones=[0,1,2,3,4,5,6];initDemand();planCharging();const at=(h,d=1)=>{state.clock=360*7+((d-3+7)%7)*360+(h-9)*15};const spot=spots().list.find(p=>state.zones.includes(p.zone));
   const [from,to]=stops.map(s=>s.id).filter(id=>!spots().byStop.has(id)),near={pickup:from,drop:to,miles:2},far={...near,miles:6},trip={...near,pickup:spot.curbs[0]};
   const look=()=>{at(12);const noon=goalPay(near,2),long=goalPay(far,6),there=goalPay(trip,2),riders=staffRiders(state),speed=speedFactor(0),wait=riderPatience(),crowd=visitorGain(0);at(19);return [noon,goalPay(near,2),long,there,riders,1/speed,wait,crowd,fullSpeed({battery:.9}),fullSpeed({battery:.4})]};
   delete state.manager;const none=look();return list.map(([m,was])=>{state.manager=m;const now=look();state.manager={...m,picks:[],rides:was};const base=look();return now.map((v,i)=>+(v/base[i]).toFixed(3))})},
   [[staff(0,6000+7000,[0,0]),13000],[staff(0,5e6,[0,1,0]),4.9e6],[staff(1,13000,[0,0]),13000],[staff(1,90000,[0,1,1]),90000],[staff(1,5e6,[0,1,0]),4.9e6],[staff(2,90000,[0,0,1]),90000],[staff(3,1000,[0]),1000],[staff(3,1000,[1]),1000],[staff(3,13000,[1,0]),13000],[staff(3,13000,[1,1]),13000],[staff(3,90000,[1,1,0]),90000],[staff(3,90000,[1,0,1]),90000],[staff(2,90000,[0,0,0]),90000],[staff(2,5e6,[0,0,1]),4.9e6]].map(([m,w])=>[m,w]));
  const [name,boom,tune,show,race,full,patient,warm,evening,long,crowd,vip,day,plant]=r;
  assert.equal(name[4],1.12);assert.equal(boom[4],1.35);assert.equal(tune[5],1.1);assert.equal(show[0],1.08);assert.equal(race[5],1.35);assert.deepEqual(full.slice(8),[1.15,1]);
  assert.equal(patient[6],2);assert.equal(warm[4],1.1);assert.deepEqual([evening[0],evening[1]],[1,1.2]);assert.deepEqual([long[0],long[2]],[1,1.2]);assert.equal(crowd[7],1.4);assert.deepEqual([vip[0],vip[3]],[1,1.4]);assert.deepEqual([day[0],day[1],plant[0],plant[1]],[1.1,1,1.2,1.2]);
  assert.deepEqual(await ev(m=>{state.manager=m;return [3,8,18,22].map(greenPay)},staff(2,90000,[0,1])),[1.2,1,1,1.2]);
 },
 async 'every perk helps a city without you as well'({ev}){
  const r=await ev(()=>{const c=cityList[1],zones=[...Array(12).keys()],b={...initial(1),cars:150,zones,ports:{},depots:[{zone:0,tier:3}],dividend:9e3,trips:[]};state.others={1:b};
   // Without the plans for members, which would bring more riders than these cars can take.
   state.levels=upgrades.map((_,i)=>i<49?2:0);
   const income=m=>{b.manager=m;return cityOutlook(...Object.values(citySize(b,c))).income},out={};
   staffKinds.forEach((k,kind)=>{const own=income({kind,rides:90000,picks:[]});k.perks.forEach(([key],i)=>{const picks=[];picks[i>>1]=i%2;out[key]=income({kind,rides:90000,picks})/own});out[k.top[0]]=income({kind,rides:5e6,picks:[]})/income({kind,rides:4999999,picks:[]})});return out});
  for(const k of ['headStart','scout','builder','freeDistrict','opening','tenthCar','roomy','luxury'])assert.ok(Math.abs(r[k]-1)<1e-9,k+' '+r[k]);
  for(const k of ['goodName','boomtown','tuneUp','sturdy','showpiece','racing','fastPlugs','longRange','morePlugs','nightPower','dayPower','fullSpeed','freePower','patient','welcome','evening','longPay','crowds','vip','fiveStars'])assert.ok(r[k]>1.001&&r[k]<1.4,k+' '+r[k]);
 },
 async 'managers from before pick new perks, and nobody starts beyond level 10'({ev,reload}){
  await ev(company,{pay:3000,manager:{...staff(3,7e6),skills:[0,1,1],picks:undefined,both:undefined}});
  await ev(m=>{state.manager=m;save()},{...staff(0,5000),skills:[1],picks:undefined,both:undefined});await reload();
  assert.deepEqual(await ev(()=>[state.manager,state.others[1].manager].map(m=>[m.rides,m.picks,m.skills??null,skillDue(m)])),[[5000,[],null,0],[160000,[],null,0]]);
  await ev(()=>{state.others[1].manager.rides=7e6;save()});await reload();assert.ok(await ev(()=>state.others[1].manager.rides)>=7e6);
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
 async 'a balanced manager buys district upgrades that pay off, next to everything else'({ev}){
  await ev(company,{id:2,cars:60,zones:await ev(near,8,2),depots:[{zone:0,tier:2}],manager:staff(3,0,[],0,1),pay:9000});
  const r=await ev(()=>{const b=state.others[2],kinds=new Set,was=b.dividend,run=carryOut;carryOut=(b,c,p)=>{kinds.add(p.kind);run(b,c,p)};runCities(36000);carryOut=run;
   return {kinds:[...kinds],perks:Object.values(b.perks||{}).flat().reduce((a,b)=>a+b,0),partners:Object.values(b.partners||{}).reduce((a,b)=>a+b,0),log:b.manager.log.upgrades,better:b.dividend>was,ok:soundBranch(b,2)}});
  for(const k of ['perk','partner','district','car'])assert.ok(r.kinds.includes(k),JSON.stringify(r));
  assert.ok(r.better&&r.ok&&r.log===r.perks+r.partners,JSON.stringify(r));
  // What an upgrade brings is worked out from its own district, and is what the whole city would say.
  assert.ok(await ev(()=>{const b=state.others[2],c=cityList[2],income=s=>cityOutlook(...Object.values(s)).income;b.perks={[b.zones[0]]:[2,0,4]};b.partners={0:2};b.fresh={[b.zones[1]]:99};b.manager.rides=90000;b.manager.picks=[0,1,0];
   const full=citySize(b,c),list=riderOptions(b,c,full,income(full)).filter(o=>o.kind==='perk');
   return list.length>10&&list.every(({z,k,gain})=>{const levels=[...b.perks?.[z]||[0,0,0]];levels[k]++;return Math.abs(income(citySize({...b,perks:{...b.perks,[z]:levels}},c))-income(full)-gain)<1e-6*income(full)})}));
  // The cars goal keeps to cars.
  await ev(company,{id:2,cars:60,zones:await ev(near,8,2),depots:[{zone:0,tier:2}],manager:staff(3,0,[],2,1),pay:9000});
  assert.deepEqual(await ev(()=>{runCities(7200);const b=state.others[2];return [b.perks||{},b.partners||{},b.zones.length]}),[{},{},8]);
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
  assert.equal(r[0],undefined);assert.deepEqual([r[1].who,r[1].kind,r[1].rides,r[1].picks,r[1].goal,r[1].share,r[1].fund],[4,1,5000,[0],1,.75,0]);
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
   return [read(good),bad(m=>m.who=99),bad(m=>m.who='x'),bad(m=>m.kind=4),bad(m=>m.rides=-1),bad(m=>m.rides=null),bad(m=>m.picks=[7]),bad(m=>m.picks='x'),bad(m=>m.both=3),bad(m=>m.log.upgrades='x')];
  });
  assert.equal(r[0],true);r.slice(1).forEach((v,i)=>assert.match(String(v),/damaged/,'Change '+i));
 },
 async 'news of a skill leads to its page'({ev,p}){
  await ev(company,{pay:3000,manager:staff(1,999.9)});
  await ev(()=>{runCities(60)});await p.waitForSelector('#promotion');assert.match(await p.locator('#promotion').innerText(),/level 3[\s\S]*perk/i);
  await p.locator('#promotion').click();assert.equal(await ev(()=>menu+managed),'manager1');
 },
 async 'the pages fit every screen'({ev,p}){
  await ev(company,{pay:3000,manager:staff(2,1.2e6,[0,1,0])});await ev(m=>{for(const id of [2,3,4,5])state.others[id]=structuredClone(state.others[1]);delete state.others[4].manager;state.others[5].manager={goal:0,share:.5,fund:0};state.others[2].manager.rides=2e5;state.manager=m;state.balance=1.234e9},staff(3,12000,[1]));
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
