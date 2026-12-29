// The long middle: cars and big upgrades that come with ranks, and prices that keep rising.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const big=[35,36,37,38,39,40,41,42];
const company=(rank=0,cars=20)=>{
 state.paused=true;state.rides=2000;state.milestone=99;state.rank=rank;state.balance=1e13;state.zones=[0,1,2,3];state.depots.push({zone:0,tier:5});
 for(const z of state.zones)state.ports[z]=8;initDemand();planCharging();deployCars(cars-1,1);hud();
};
// A second city left to itself.
const second=()=>{const b={...initial(1),cars:40,startingCars:1,zones:[0,1,2,3],ports:{0:4},trips:Array(40).fill(null),depots:[{zone:0,tier:2}],clock:100};delete b.balance;
 state.others={1:b};b.dividend=Math.round(cityOutlook(...Object.values(citySize(b,cityList[1]))).income);hud()};
const checks={
 async 'a new game opens cars by rides, then by rank'({ev,p}){
  assert.deepEqual(await ev(()=>{const o=[];state.rides=0;o.push(models.map((_,t)=>modelOpen(t)));state.rides=1e6;for(const r of [0,1,2,3,4,5,9]){state.rank=r;o.push(models.filter((_,t)=>modelOpen(t)).length)}return o}),
   [[true,false,false,false,false,false],3,3,4,4,5,6,6]);
  await ev(()=>{state.rank=1;state.balance=1e9;hud();act('buy');act('model-5')});
  assert.match(await p.locator('#unlock-model').innerText(),/Front Range Operator/);assert.equal(await p.locator('[data-action=purchase]').count(),0);
  await ev(()=>{const n=fleet.length;act('purchase');if(fleet.length!==n)throw Error('bought a locked car')});
  // The page opens up by itself when the rank arrives.
  await ev(()=>{for(let i=1;i<=5;i++)(state.others??={})[i]={...initial(i),cars:200,zones:Array.from({length:20},(_,z)=>z),trips:Array(200).fill(null),dividend:0,goals:{count:{},done:[0]},perks:{0:[3,3,3]},partners:{0:1},manager:{who:i,goal:0,share:1,fund:0}};hud()});
  assert.equal(await p.locator('[data-action=purchase]').count(),1);
 },
 async 'an older game keeps the cars it had'({ev,reload}){
  await ev(()=>{state.rides=1200;state.rank=1;delete state.unlocked;const s=JSON.parse(saveText(snapshot()));ready=false;return storeGame(s)});await reload();
  assert.deepEqual(await ev(()=>[state.unlocked,models.every((_,t)=>modelOpen(t))]),[5,true]);
  assert.equal(await ev(()=>{const s=structuredClone(snapshot());delete s.unlocked;s.rides=300;return readSave(JSON.stringify({game:'glide',format:1,save:s})).unlocked}),3);
  assert.equal(await ev(()=>{const s=structuredClone(snapshot());s.unlocked='x';s.rides=30;return readSave(JSON.stringify({game:'glide',format:1,save:s})).unlocked}),1);
  await ev(async()=>{state.balance=1e9;await switchCity(1)});assert.equal(await ev(()=>state.unlocked),5);
 },
 async 'ranks bring something to buy'({ev,p}){
  const r=await ev(()=>ranks.map((_,i)=>rankUnlocks(i)));
  r.forEach((list,i)=>assert.ok(i<1||list.length>=(i>=3&&i<10?2:1),i+': '+list));assert.equal(new Set(r.flat()).size,r.flat().length);
  for(const w of [320,390]){await p.setViewportSize({width:w,height:844});await ev(()=>act('ranks'));await p.waitForTimeout(500);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1));
   await ev(()=>{act('close');announceRank(5)});await p.waitForTimeout(500);assert.ok(await ev(()=>{const r=$('promotion').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}));await ev(()=>$('promotion').remove())}
 },
 async 'a big upgrade waits for its rank and then costs more each time'({ev,p}){
  await ev(company,2);
  for(const id of big){
   const need=await ev(id=>{state.levels=upgrades.map((u,i)=>i<35?u[2]:0);state.rank=2;const r=upgrades[id][8],o=[cost(id)];state.rank=r-1;o.push(cost(id));state.rank=r;o.push(cost(id));state.levels[id]=1;o.push(cost(id));state.levels[id]=0;return [r,o]},id);
   assert.ok(need[0]>=3&&need[0]<=9);assert.deepEqual(need[1].slice(0,2),[Infinity,Infinity]);assert.ok(need[1][2]>=1e6&&need[1][3]>1.4*need[1][2],id+' '+need[1]);
  }
  await ev(()=>{state.rank=2;hud();act('upgrades');act('pick-37')});assert.match(await p.locator('.card').innerText(),/Needs Regional Operator/);
  const cash=await ev(()=>{const was=state.balance;act('level-37');return [state.levels[37],state.balance===was]});assert.deepEqual(cash,[0,true]);
 },
 async 'each big upgrade does what it says'({ev}){
  await ev(company,9);await ev(second);
  const r=await ev(()=>{const see=()=>({mile:routeFactor(),street:duration(),costs:gridOverhead(),power:powerRate(12)/price(1,false),fare:price(3,false),long:price(10,false)-price(9,false),daily:dailyPay(),car:vehiclePrice(3,50),away:cityPay(state.others[1]),riders:demand(0)});
   state.cars=60;state.levels=upgrades.map((u,i)=>i<35?u[2]:0);const base=see(),o={};for(const id of [35,36,37,38,39,40,41,42]){state.levels[id]=2;o[id]=see();state.levels[id]=0}state.cars=fleet.length;return {base,o}});
  const b=r.base,only=(id,keys)=>{for(const k in b)if(keys.includes(k))assert.notEqual(r.o[id][k],b[k],id+' '+k);else assert.equal(r.o[id][k],b[k],id+' also changes '+k)};
  only(35,['mile','street']);only(36,['power']);only(37,['fare','long']);only(38,['daily']);only(39,['car']);only(40,['away']);only(41,['riders']);only(42,['fare','long']);
  assert.ok(Math.abs(r.o[36].power/b.power-.7)<1e-9);assert.ok(r.o[35].mile<b.mile&&r.o[39].car<b.car&&r.o[40].away>b.away&&r.o[41].riders>b.riders);
  // The cost shares still add up at the top level.
  assert.deepEqual(await ev(()=>{state.projects=projects.map(()=>true);state.levels=upgrades.map(u=>u[2]);const w=costWeights();return [w.every(n=>n>=0),sumValues(w)>0,Number.isFinite(overhead()),Number.isFinite(delegateRate())]}),[true,true,true,true]);
 },
 async 'research helps every city at once'({ev}){
  await ev(company,9);await ev(second);
  const r=await ev(()=>{state.levels=upgrades.map((u,i)=>i<35?u[2]:0);act('upgrades');const b=state.others[1],o=[b.dividend];act('pick-37');act('level-37');o.push(b.dividend);act('pick-35');act('level-35');o.push(b.dividend);const was=b.dividend;act('company');act('project-8');o.push(was,b.dividend);return o});
  assert.ok(r[1]>1.03*r[0]&&r[2]>r[1]&&r[4]>r[3],r.join());
  // Going there and leaving again does not count it twice.
  assert.ok(Math.abs(await ev(async()=>{const was=state.others[1].dividend;await switchCity(1);await switchCity(0);return state.others[1].dividend/was})-1)<.02);
 },
 async 'the payback time counts every city'({ev}){
  await ev(company,9);const alone=await ev(()=>{state.levels=upgrades.map((u,i)=>i<35?u[2]:0);advance(60,false);return payback(37)});await ev(second);
  const both=await ev(()=>payback(37));assert.ok(both<alone,both+' and '+alone);
  assert.match(await ev(()=>estimate(39)),/^Saves \$.* on the next car/);assert.match(await ev(()=>estimate(40)),/Pays back/);
 },
 async 'cars keep getting dearer'({ev}){
  const r=await ev(()=>[1,100,300,301,600,2000].map(n=>vehiclePrice(0,n)));for(let i=1;i<r.length;i++)assert.ok(r[i]>r[i-1],r.join());
  // Selling a car never pays more than buying it.
  assert.ok(await ev(()=>{state.projects=projects.map(()=>true);state.levels=upgrades.map(u=>u[2]);return models.every((m,t)=>.9*vehiclePrice(t,0)>=m[1]/2)}));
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
    await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,8).join('\n  ').slice(0,700))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Progression passed');
})();
