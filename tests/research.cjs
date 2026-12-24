// Research opens areas of districts and a few upgrades, one project at a time.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{state.paused=true;state.rides=1200;state.milestone=99;state.balance=1e9;state.zones=[0,1,2,3];state.depots.push({zone:0,tier:4});for(const z of state.zones)state.ports[z]=8;initDemand();planCharging();deployCars(20,1);hud();save()};
const second=()=>{const b={...initial(1),cars:40,startingCars:1,ports:{0:4},trips:Array(40).fill(null),depots:[{zone:0,tier:4}],clock:100,zones:[...regions[1][0][1]]};delete b.balance;
 state.others={1:b};b.dividend=2e6;b.manager={goal:1,share:1,fund:0,log:freshLog()};hud();return b};
const checks={
 async 'every district is in one area and every area can be reached'({ev}){
  const r=await ev(()=>cityList.map(c=>{const list=regions[c.id],all=list.flatMap(r=>r[1]),problems=[];
   if(all.length!==c.sites.length||new Set(all).size!==all.length||all.some(z=>!c.sites[z]))problems.push('districts');
   if(!list[0][1].includes(0))problems.push('start');if(new Set(list.map(r=>r[0])).size!==list.length)problems.push('names');
   for(const [name,ids] of list){const seen=new Set([ids[0]]);for(const z of seen)for(const n of c.neighbors[z])if(ids.includes(n))seen.add(n);if(seen.size!==ids.length)problems.push(name+' is split')
    if(c.sites.some(s=>s[0]===name))problems.push(name+' is also a district')}
   const open=new Set([0]);for(let more=true;more;){more=false;list.forEach(([,ids],i)=>{if(!open.has(i)&&ids.some(z=>c.neighbors[z].some(n=>[...open].some(o=>list[o][1].includes(n))))){open.add(i);more=true}})}
   if(open.size!==list.length)problems.push('unreachable');return problems}));
  assert.deepEqual(r,r.map(()=>[]));
 },
 async 'only researched areas have districts for sale'({ev,p}){
  await ev(company);
  const r=await ev(()=>{const start=regions[0][0][1];return [nextZones().every(z=>start.includes(z)),nextZones().length>0]});assert.deepEqual(r,[true,true]);
  await ev(()=>{state.zones=[...regions[0][0][1]];initDemand();planCharging();act('expand')});
  assert.equal(await ev(()=>nextZones().length),0);assert.ok(Number.isFinite(await ev(()=>zonePrice())));
  assert.doesNotMatch(await p.locator('#panel').innerText(),/is open/);assert.equal(await p.locator('#panel [data-action=research]').count(),1);
  await ev(()=>act('zone-9'));assert.match(await p.locator('#panel').innerText(),/Northwest Denver/);assert.equal(await p.locator('[data-action=unlock]').count(),0);
  assert.equal(await ev(()=>{const n=state.zones.length;zoneId=9;act('unlock');return state.zones.length-n}),0);
 },
 async 'an area is paid for, takes its time and then opens'({ev,p}){
  await ev(company);await ev(()=>act('research'));await p.locator('[data-action=region-1]').first().click();
  const r=await ev(()=>{const was=state.balance,o=studyOffer({city:0,region:1});act('study');return [was-state.balance===o.price,o.price>0,state.research.now.region,state.research.now.left===o.seconds,o.seconds]});
  assert.deepEqual(r.slice(0,4),[true,true,1,true]);assert.ok(r[4]>=240&&r[4]<=420);
  // One at a time.
  assert.equal(await ev(()=>{const was=state.balance;act('region-2');act('study');return state.research.now.region===1&&state.balance===was}),true);
  const steps=await ev(()=>{state.paused=false;const left=state.research.now.left;advance(left-5,false);const before=[!!state.research.now,nextZones().includes(9)];advance(6,true);return [...before,!!state.research.now,nextZones().includes(9)]});
  assert.deepEqual(steps,[true,false,false,true]);assert.match(await p.locator('#notice').innerText(),/Northwest Denver/);
 },
 async 'tapping an area on the small map picks it'({ev,p}){
  await ev(company);await ev(()=>act('research'));await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('#panel')));
  const at=await ev(()=>{const path=sheet.querySelector('.regions [data-action=region-4]'),r=path.getBoundingClientRect();for(let x=r.left;x<r.right;x+=3)for(let y=r.top;y<r.bottom;y+=3)if(document.elementFromPoint(x,y)===path)return [x,y]});
  await p.mouse.click(...at);assert.match(await p.locator('.card').innerText(),/East Denver/);
 },
 async 'later research takes longer, up to two hours'({ev}){
  await ev(company);const r=await ev(()=>{const at=()=>studyOffer({city:0,region:1}).seconds/60,o=[at()];
   state.others={1:{...initial(1),zones:districtsOf(1,5)},2:{...initial(2),zones:districtsOf(2,4)}};o.push(at());
   for(let i=1;i<6;i++)state.others[i]={...initial(i),zones:cityList[i].sites.map((_,z)=>z)};o.push(at());return o;
   function districtsOf(c,n){return regions[c].slice(0,n).flatMap(r=>r[1])}});
  assert.ok(r[0]<r[1]&&r[1]<r[2]&&r[2]===120,r.join());
 },
 async 'research goes on while away and is reported'({ev,reload,p}){
  await ev(company);await ev(()=>{act('research');act('region-1');act('study');state.paused=false;save();const s=JSON.parse(localStorage[saveKey]);s.saved=Date.now()-3600e3;ready=false;localStorage[saveKey]=JSON.stringify(s)});await reload();
  assert.deepEqual(await ev(()=>[state.research.now,nextZones().includes(9)]),[null,true]);
  await ev(()=>act('report'));assert.match(await p.locator('#panel').innerText(),/Northwest Denver/);
 },
 async 'stopping gives the money back'({ev}){
  await ev(company);assert.deepEqual(await ev(()=>{const was=state.balance;act('research');act('region-1');act('study');act('stopstudy');return [state.balance===was,state.research.now]}),[true,null]);
 },
 async 'five upgrades need research and the rest do not'({ev,p}){
  await ev(company);
  const r=await ev(()=>{state.levels=upgrades.map(()=>0);const all=upgrades.map((_,i)=>i).filter(i=>missingFor(i).includes('research'));for(const i of [13,15,14])state.levels[i]=i===13?1:0;return [all,cost(15)]});
  assert.deepEqual(r,[[15,16,23,33,34],Infinity]);
  await ev(()=>{act('upgrades');act('tab-2');act('pick-15')});await p.locator('.card [data-action^=lesson]').click();
  assert.match(await p.locator('.card').innerText(),/Ride Sharing/);await p.locator('[data-action=study]').click();
  assert.ok(await ev(()=>{state.paused=false;advance(state.research.now.left+1,false);return Number.isFinite(cost(15))&&!missingFor(15).length}));
  // One that is owned already never asks for it.
  assert.ok(await ev(()=>{state.research=undefined;state.levels[23]=1;return !missingFor(23).includes('research')}));
 },
 async 'an older game keeps its areas open'({ev,reload}){
  await ev(company);await ev(()=>{state.zones=[0,1,2,3,9,12];initDemand();delete state.research;save()});await reload();
  assert.deepEqual(await ev(()=>[regions[0].map((_,i)=>i).filter(i=>regionOpen(city(),state,i)),nextZones().includes(13),nextZones().includes(10)]),[[0,1],true,false]);
 },
 async 'research follows you to another city'({ev}){
  await ev(company);const left=await ev(async()=>{state.rank=1;act('research');act('region-1');act('study');const left=state.research.now.left;await switchCity(1);act('research');state.paused=false;advance(30,false);return left-state.research.now.left});
  assert.ok(Math.abs(left-30)<1,left);
  assert.ok(await ev(async()=>{advance(state.research.now.left+1,false);const o=state.research.done[0].includes(1);await switchCity(0);return o&&nextZones().includes(9)}));
 },
 async 'a manager researches the next area alone'({ev,p}){
  await ev(company);await ev(second);
  const r=await ev(()=>{const b=state.others[1],o=[];act('region-1');o.push(cityPlan(b,cityList[1]).kind);runCities(120);o.push(!!b.manager.study,state.research?.now??null);act('company');o.push(sheet.innerText);
   const need=b.manager.study.left;runCities(need+1);o.push(!!b.manager.study&&b.manager.study.region,state.research.done[1].length);runCities(3600);o.push(b.zones.length>regions[1][0][1].length);return o});
  assert.equal(r[0],'study');assert.equal(r[1],true);assert.equal(r[2],null);assert.match(r[3],/Research|Buy/);assert.ok(r[5]>=1);assert.equal(r[6],true);
  // It is never the one you are working on.
  assert.ok(await ev(()=>{const b=state.others[1];b.zones=[...regions[1][0][1]];b.manager.study=undefined;state.research={done:{},topics:[],now:null};plans=new WeakMap();const first=cityPlan(b,cityList[1]).region;state.research.now={city:1,region:first,left:1e6,total:1e6,price:1};plans=new WeakMap();return cityPlan(b,cityList[1]).region!==first}));
  // Letting it go gives back what an unfinished project cost.
  assert.ok(await ev(()=>{const b=state.others[1];b.manager.study={region:1,left:50,total:100,price:12345};b.manager.fund=0;act('manager-1');act('dismiss-1');const was=state.balance;act('dismiss-1');return state.balance-was===12345&&!b.manager}));
 },
 async 'saved files keep research and refuse nonsense'({ev}){
  await ev(company);const r=await ev(()=>{act('research');act('region-1');act('study');const file=f=>{const s=JSON.parse(JSON.stringify(snapshot()));f(s);try{return readSave(JSON.stringify({game:'glide',format:1,save:s})).research?.now?.region??'none'}catch(e){return 'refused'}};
   return [file(()=>{}),file(s=>delete s.research),file(s=>s.research.now.region=99),file(s=>s.research.now.left='x'),file(s=>s.research.done={0:[77]}),file(s=>s.research.topics=5),file(s=>s.research=3)]});
  assert.deepEqual(r,[1,'none',...Array(5).fill('refused')]);
 },
 async 'the map shows progress and the pages fit'({ev,p}){
  await ev(company);assert.ok(await p.locator('#research-chip').isHidden());
  await ev(()=>{act('research');act('region-1');act('study');sheet.close();hud()});assert.ok(await p.locator('#research-chip').isVisible());
  await p.locator('#research-chip').click();assert.match(await p.locator('#panel').innerText(),/min left/);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){await p.setViewportSize({width:w,height:h});await ev(()=>act('research'));await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('#panel')));
   assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1&&[...sheet.querySelectorAll('.tabs button')].every(b=>b.scrollWidth<=b.clientWidth+1)),w+' overflows')}
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),failures=[],only=process.argv[2]||'';
 const queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,8).join('\n  ').slice(0,600))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Research passed');
})();
