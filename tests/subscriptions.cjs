// Plans for members: Commuter Plan, Family Plan, Night Pass and Event Pass, on top of Subscription Service and Glide Pass.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const names=['Commuter Plan','Family Plan','Night Pass','Event Pass'];
const company=(cars=40)=>{
 state.paused=true;state.rides=1e5;state.milestone=99;state.rank=9;state.balance=1e12;state.zones=districts.map((_,i)=>i).slice(0,30);state.depots.push({zone:0,tier:5});
 for(const z of state.zones)state.ports[z]=8;state.levels=upgrades.map((u,i)=>i<35&&i!==27?u[2]:0);initDemand();planCharging();deployCars(cars-1,1);hud();
};
// Another city left to itself.
const other=([id,zones=40,cars=400])=>{const b={...initial(id),cars,startingCars:1,zones:[...Array(zones).keys()],ports:{},trips:Array(cars).fill(null),depots:[{zone:0,tier:5}],clock:100};delete b.balance;
 (state.others??={})[id]=b;b.dividend=Math.round(cityOutlook(...Object.values(citySize(b,cityList[id]))).income)};
// Riders who ask with a plan at its top level, compared with none, by weekday from Monday and hour.
const lift=([id,times])=>times.map(([day,h])=>{
 state.clock=15*(((day+4)%7)*24+h-9+168);const read=n=>{state.levels[id]=n;const sum=state.zones.reduce((t,z)=>t+marketDemand(z),0);state.levels[id]=0;return sum},was=read(0);
 if(weekday()!==day||hour()!==h)throw Error('wrong hour '+weekday()+' '+hour());
 return Math.round(1000*read(3)/was)/1000});
const checks={
 async 'four plans follow Subscription Service, each with its own rank'({ev}){
  const r=await ev(()=>[49,50,51,52].map(i=>[upgrades[i]?.[0],upgrades[i]?.[1],upgrades[i]?.[2],upgrades[i]?.[3],ranks[upgrades[i]?.[8]]?.[0],branches[2][2].includes(i)]));
  assert.deepEqual(r,[['Commuter Plan',6e4,3,[17],'City Operator',true],['Family Plan',25e4,4,[17],'Regional Operator',true],['Night Pass',2e6,3,[17],'Metro Network',true],['Event Pass',4e6,3,[17],'Front Range Operator',true]]);
  await ev(company);
  // None of them waits for research, also not the one that shares its number with Fleet Pooling.
  assert.deepEqual(await ev(()=>[49,50,51,52].map(i=>[missingFor(i).length,cost(i)===upgrades[i][1]])),Array(4).fill([0,true]));
  assert.deepEqual(await ev(()=>{state.levels[48]=1;const was=studied(fleetPoolingTopic);state.levels[49]=3;const same=studied(fleetPoolingTopic);lab().topics.push(fleetPoolingTopic);return [!!was,!!same,studied(fleetPoolingTopic),topicTitle(fleetPoolingTopic)]}),[false,false,true,'Fleet Pooling']);
  assert.deepEqual(await ev(()=>{state.levels[17]=0;return [49,50,51,52].map(cost)}),Array(4).fill(Infinity));
 },
 async 'a game from before the plans still opens'({ev,reload}){
  await ev(()=>{state.levels=[1,2,3];while(state.levels.length<49)state.levels.push(0);const s=JSON.parse(saveText(snapshot()));ready=false;return storeGame(s)});await reload();
  assert.deepEqual(await ev(()=>[state.levels.length,state.levels.slice(0,3),state.levels.slice(49)]),[53,[1,2,3],[0,0,0,0]]);
 },
 async 'Commuter Plan brings riders in the weekday rush only'({ev}){
  await ev(company);
  assert.deepEqual(await ev(lift,[49,[[1,7],[1,8],[3,16],[4,18]]]),Array(4).fill(1.24));
  assert.deepEqual(await ev(lift,[49,[[1,6],[1,9],[1,12],[1,19],[5,8],[6,17]]]),Array(6).fill(1));
 },
 async 'Night Pass brings riders late, every day'({ev}){
  await ev(company);
  assert.deepEqual(await ev(lift,[51,[[1,22],[1,23],[2,0],[5,2],[6,22]]]),Array(5).fill(1.3));
  assert.deepEqual(await ev(lift,[51,[[1,21],[1,3],[5,12]]]),Array(3).fill(1));
 },
 async 'Family Plan raises every subscription, and Glide Pass pays $10,000'({ev}){
  await ev(company);
  const r=await ev(()=>{const see=()=>dailyPay()/state.zones.length,o=[];state.levels[17]=3;o.push(see());state.levels[38]=1;o.push(see());state.levels[50]=2;o.push(see());state.levels[50]=4;o.push(see());return o});
  assert.deepEqual(r,[1200,11200,16800,22400]);
  // The money really arrives at midnight, and the report shows it.
  const paid=await ev(()=>{state.clock=15*15;const was=currentDay().subs,cash=state.balance;let gain=0;const real=funds;funds=n=>{gain=n;real(n)};try{dailyEvents()}finally{funds=real}return [gain,state.balance-cash,was]});
  assert.equal(paid[1]>=paid[0]&&paid[0],22400*30);
  await ev(()=>{act('upgrades');act('pick-38')});assert.match(await ev(()=>sheet.querySelector('.card').textContent),/\$20,000/);
 },
 async 'Event Pass raises fares to and from major places only'({ev}){
  await ev(company);
  const r=await ev(()=>{const {byStop}=spots(),at=[...byStop.keys()][0],plain=stops.map((_,i)=>i).filter(i=>!byStop.has(i));
   const fare=(pickup,drop)=>passengerFare({model:0,pickup,drop,miles:5},5,false,false,0),see=()=>[fare(at,plain[0]),fare(plain[0],at),fare(plain[0],plain[1])],extra=3*level(14),was=see();state.levels[52]=3;
   return see().map((n,i)=>(n-extra)/(was[i]-extra))});
  assert.ok(Math.abs(r[0]-1.3)<.02&&Math.abs(r[1]-1.3)<.02&&r[2]===1,r.join());
 },
 async 'cities you are not in gain too, each in its own way'({ev}){
  await ev(company);for(const id of [14,18,21])await ev(other,[id]);
  const r=await ev(()=>Object.fromEntries([14,18,21].map(id=>{const see=()=>cityOutlook(...Object.values(citySize(state.others[id],cityList[id]))),was=see();
   return [id,[49,50,51,52].map(i=>{state.levels[i]=upgrades[i][2];const now=see();state.levels[i]=0;return {riders:now.most/was.most,fare:now.fare/was.fare,income:now.income/was.income}})]})));
  for(const id in r){const [commuter,family,night,event]=r[id];
   assert.ok(commuter.riders>1.01&&commuter.riders<1.24&&night.riders>1.01&&night.riders<1.3,id+' '+JSON.stringify(r[id]));
   assert.ok(family.riders===1&&family.fare===1&&event.riders===1&&event.fare>1&&event.fare<1.3,id+' '+JSON.stringify(r[id]));
   for(const plan of r[id])assert.ok(plan.income>1,id+' '+JSON.stringify(r[id]))}
  assert.ok(r[18][0].riders>r[14][0].riders,'rush hour matters more in Chicago than in Las Vegas');
  assert.ok(r[14][2].riders>r[18][2].riders&&r[14][2].riders>r[21][2].riders,'nights matter most in Las Vegas');
  // Buying one raises the cities right away.
  assert.ok(await ev(()=>{const was=state.others[18].dividend;act('upgrades');act('pick-49');act('level-49');return level(49)===1&&state.others[18].dividend>was}));
 },
 async 'a managed city is valued close to the riders it really has'({ev}){
  await ev(company);
  // The same share of riders by the table as by the map, over a whole week.
  const r=await ev(()=>{const size=citySize(state,city()).members,sum=[0,0,0],at=state.clock;
   for(let d=0;d<7;d++)for(let h=0;h<24;h++)for(const z of state.zones){const n=city().demand[z]*localDemand(z,h,d);sum[0]+=n;if(d<5&&[7,8,16,17,18].includes(h))sum[1]+=n;if(h>=22||h<3)sum[2]+=n}
   state.clock=at;return [size.rush,sum[1]/sum[0],size.night,sum[2]/sum[0]]});
  assert.ok(Math.abs(r[0]-r[1])<1e-9&&Math.abs(r[2]-r[3])<1e-9,r.join());
 },
 async 'each plan tells when it pays back'({ev,p}){
  await ev(company,600);await ev(()=>{advance(360,false,true);hud()});
  const r=await ev(()=>[49,50,51,52,38].map(i=>[payback(i),estimate(i)]));
  for(const [minutes,text] of r.slice(0,3))assert.ok(minutes>0&&/Pays back/.test(text),JSON.stringify(r));
  assert.ok(r[3][0]>0||/major places/.test(r[3][1]),JSON.stringify(r));
  for(const w of [320,390]){await p.setViewportSize({width:w,height:844});
   for(const i of [49,50,51,52]){await ev(i=>{act('upgrades');act('pick-'+i)},i);await p.waitForTimeout(350);const text=await ev(()=>sheet.querySelector('.card').innerText);assert.ok(text.includes(names[i-49]),text);assert.ok(!/undefined|NaN/.test(text),text);
    assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),'too wide at '+w)}}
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
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,14).join('\n  ').slice(0,900))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Subscriptions passed');
})();
