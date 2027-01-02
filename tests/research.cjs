// Research opens areas of districts and a few upgrades, on separate tracks.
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
  assert.doesNotMatch(await p.locator('#panel').innerText(),/is open/);assert.equal(await p.locator('#panel [data-action=research-coverage]').count(),1);
  await ev(()=>act('zone-9'));assert.match(await p.locator('#panel').innerText(),/Northwest Denver/);assert.equal(await p.locator('[data-action=unlock]').count(),0);
  assert.equal(await ev(()=>{const n=state.zones.length;zoneId=9;act('unlock');return state.zones.length-n}),0);
 },
 async 'selecting research is free until the action button is pressed'({ev,p}){
  await ev(company);
  for(const kind of ['region','topic']){
   await ev(kind=>{lab().now=null;state.balance=1e9;hud();act('pick-0');act('research-coverage');if(kind==='topic'){for(let need;(need=requirements(15)).length;)for(const i of need)state.levels[i]++;act('topic-15')}},kind);
   const box=p.locator('#panel .row.upgrade.chosen');assert.match(await box.getAttribute('data-action'),RegExp('^'+kind));
   const want=await ev(()=>({name:studyName(chosenStudy),price:studyPrice(),levels:state.levels.join(),had:state.balance}));assert.ok(want.price>0);
   await box.click();
   assert.equal(await ev(()=>state.balance),want.had);
   await p.locator('[data-action=study]').click();
   const got=await ev(()=>({name:lab().now&&studyName(lab().now),paid:state.balance,levels:state.levels.join(),menu}));
   assert.deepEqual(got,{name:want.name,paid:want.had-want.price,levels:want.levels,menu:'research'});
   // Tapping it again while it runs, or another box, spends nothing.
   await box.click();for(const other of [1,2])await p.locator('#panel .row.upgrade').nth(other).click();await p.locator('#panel .row.upgrade.chosen').click();
   assert.deepEqual(await ev(()=>({name:studyName(lab().now),paid:state.balance,levels:state.levels.join(),menu})),got);
  }
  // Without the money, or out of reach, a tap leaves everything as it was.
  await ev(()=>{lab().now=null;state.balance=5;hud();act('research-coverage')});await p.locator('#panel .row.upgrade.chosen').click();
  assert.deepEqual(await ev(()=>[lab().now,state.balance,menu]),[null,5,'research']);
  await ev(()=>{state.balance=1e9;hud();act('research-coverage')});const far=p.locator('#panel .row.upgrade.locked').first();await far.click();await p.locator('#panel .row.upgrade.chosen').click();
  assert.deepEqual(await ev(()=>[lab().now,state.balance,menu]),[null,1e9,'research']);
 },
 async 'an area is paid for, needs rides and then opens'({ev,p}){
  await ev(company);await ev(()=>act('research-coverage'));await p.locator('[data-action=region-1]').first().click();
  const r=await ev(()=>{const was=state.balance,o=studyOffer({city:0,region:1});act('study');return [was-state.balance===o.price,o.price>0,state.research.now.region,state.research.now.left===o.rides,o.rides,o.seconds]});
  assert.deepEqual(r.slice(0,4),[true,true,1,true]);assert.deepEqual(r.slice(4),[2060,300]);
  // One at a time.
  assert.equal(await ev(()=>{const was=state.balance;act('region-2');act('study');return state.research.now.region===1&&state.balance===was}),true);
  const steps=await ev(()=>{state.paused=false;const before=[];advance(20,false);{const now=state.research.now;creditResearch(now.total-now.done-.5)}before.push(!!state.research.now,nextZones().includes(9));creditResearch(1);return [...before,!!state.research.now,nextZones().includes(9)]});
  assert.deepEqual(steps,[true,false,false,true]);assert.match(await p.locator('#notice').innerText(),/Northwest Denver/);
 },
 async 'research has a key of its own, apart from the upgrades'({ev,p}){
  await ev(company);await p.locator('.keys [data-action=upgrades]').click();
  assert.equal(await p.locator('#panel .tabs [data-action=research]').count(),0);
  const rows=await ev(()=>{const list=[...sheet.querySelectorAll('.tabs button')].map(b=>b.getBoundingClientRect()),by={};for(const b of list)(by[Math.round(b.top)]??=[]).push(b);return Object.values(by).map(r=>[Math.round(r[0].left),Math.round(r.at(-1).right)])});
  assert.ok(rows.every(r=>Math.abs(r[0]-rows[0][0])<2&&Math.abs(r[1]-rows[0][1])<2),'Full rows '+JSON.stringify(rows));
  // An upgrade that needs research leads there, and research back to the upgrades it needs.
  await ev(()=>{for(let need;(need=requirements(15)).length;)for(const i of need)state.levels[i]++;act('pick-15')});await p.locator('#panel [data-action=lesson-15]').click();
  assert.deepEqual(await ev(()=>[$('title').textContent,chosenStudy.topic,document.querySelector('.keys [aria-current]').dataset.action]),['Research',15,'research']);
  assert.equal(await p.locator('#panel .tabs').count(),0);
  await p.locator('.keys [data-action=research]').click();assert.equal(await ev(()=>sheet.open),false,'The lit key closes it');
 },
 async 'tapping an area on the small map picks it'({ev,p}){
  await ev(company);await ev(()=>act('research-coverage'));await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('#panel')));
  const at=await ev(()=>{const path=sheet.querySelector('.regions [data-action=region-4]'),r=path.getBoundingClientRect();for(let x=r.left;x<r.right;x+=3)for(let y=r.top;y<r.bottom;y+=3)if(document.elementFromPoint(x,y)===path)return [x,y]});
  await p.mouse.click(...at);assert.match(await p.locator('.card').innerText(),/East Denver/);
 },
 async 'rides do the research, and more cars do it sooner'({ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=false;const run=cars=>{while(fleet.length<cars)deployCars(1,1);state.research={done:{},topics:[],now:null};chosenStudy={city:0,region:1};beginStudy(chosenStudy);
    const now=state.research.now,rides=state.rides;now.total=now.left=1e6;now.most=1e9;advance(120,false);return [now.done,state.rides-rides,now.total-now.left]};return [run(20),run(60)]});
  for(const [done,rides,gone] of r){assert.equal(done,rides);assert.ok(Math.abs(gone-rides)<1e-3)}
  assert.ok(r[1][0]>r[0][0]*1.8,r.join(' | '));
 },
 async 'nobody waits more than ten minutes'({ev}){
  await ev(company);
  const r=await ev(()=>{const at=()=>{const o=studyOffer({city:0,region:1});return [o.rides,o.seconds]},o=[at()];
   for(let i=1;i<6;i++)state.others={...state.others,[i]:{...initial(i),zones:cityList[i].sites.map((_,z)=>z)}};o.push(at());delete state.others;
   // Without a single ride the clock alone finishes it, exactly then.
   beginStudy({city:0,region:1});const now=state.research.now;progressResearch(now.most-1);o.push(!!state.research.now);progressResearch(1.01);o.push(!!state.research.now,Math.max(...Object.values(topics).map(t=>t[2])));return o});
  assert.deepEqual(r[0],[2060,300]);assert.ok(r[1][0]>2000&&r[1][1]===600,r.join(' | '));assert.deepEqual(r.slice(2),[true,false,10]);
 },
 async 'coverage ride targets use all four growth tiers'({ev,p,reload}){
  assert.deepEqual(await ev(()=>[0,1,2,10,50,100,554,555,556,565,632,633,634,643,731,732,733,742].map(areaRides)),
   [2000,2020,2040,2210,3290,5410,495530,500490,504990,547400,997730,1006710,1013750,1079440,1994300,2008260,2018310,2110970]);
  await ev(company);const need=()=>ev(()=>studyOffer({city:0,region:1}).rides);
  await ev(()=>{state.zones=[0]});assert.equal(await need(),2000,'The first district came with the city');
  await ev(()=>{act('zone-'+nextZones()[0]);act('unlock')});assert.deepEqual(await ev(()=>state.zones.length),2);assert.equal(await need(),2020);
  // Those in your other cities count, and so do new ones there.
  await ev(second);const both=await need();assert.equal(both,await ev(()=>areaRides(1+state.others[1].zones.length-1)));
  await ev(()=>{state.others[1].zones.push(7)});assert.ok(await need()>both);
  await ev(()=>{sheet.close();act('research-coverage');act('region-1')});assert.ok((await p.locator('#panel').innerText()).includes(await ev(()=>studyRides(studyOffer({city:0,region:1}).rides))));
  await ev(()=>{delete state.others;state.zones=[0];act('close')});
  // One that began with a higher count keeps its share, and what it still needs shrinks with it.
  await ev(company);await ev(()=>{beginStudy({city:0,region:1});Object.assign(state.research.now,{total:40000,done:10000,left:30000,time:30});save()});await reload();
  const now=await ev(()=>state.research.now);assert.deepEqual([now.total,now.done,now.left,now.time],[2060,515,1545,30]);
 },
 async 'rides in your other cities count too'({ev}){
  await ev(company);await ev(second);
  const r=await ev(()=>{const b=state.others[1];b.manager=null;chosenStudy={city:0,region:1};beginStudy(chosenStudy);progressResearch(60);const now=state.research.now,few=now.done;now.done=0;b.cars*=2;b.trips=Array(b.cars).fill(null);progressResearch(60);const many=now.done;now.done=0;b.dividend=0;progressResearch(60);return [few,many,now.done]});
  assert.ok(r[0]>40&&r[0]<400,r.join());assert.ok(r[1]>r[0]*1.3);assert.equal(r[2],0);
 },
 async 'timed research from an older game goes on where it was'({ev,reload}){
  await ev(company);await ev(second);
  await ev(()=>{state.research={done:{0:[2,3]},topics:[],now:{city:0,region:1,left:1800,total:7200,price:9}};state.others[1].manager.study={region:1,left:3600,total:7200,price:5};save()});await reload();
  const r=await ev(()=>[state.research.now,state.others[1].manager.study]);
  assert.equal(r[0].left/r[0].total,.25);assert.equal(r[0].total,2230);assert.equal(r[0].most-r[0].time,150);assert.equal(r[0].price,9);assert.ok(r[1].total===600&&r[1].left<=300&&r[1].left>280,JSON.stringify(r[1]));
 },
 async 'research goes on while away and is reported'({ev,reload,p}){
  await ev(company);await ev(()=>{act('research-coverage');act('region-1');act('study');state.paused=false;const s=JSON.parse(saveText(snapshot()));s.saved=Date.now()-3600e3;ready=false;return storeGame(s)});await reload();
  assert.deepEqual(await ev(()=>[state.research.now,nextZones().includes(9)]),[null,true]);
  await ev(()=>act('report'));assert.match(await p.locator('#panel').innerText(),/Northwest Denver/);
 },
 async 'stopping gives the money back'({ev}){
  await ev(company);assert.deepEqual(await ev(()=>{const was=state.balance;act('research-coverage');act('region-1');act('study');act('stopstudy');return [state.balance===was,state.research.now]}),[true,null]);
 },
 async 'first-level technologies and existing gated upgrades require research'({ev,p}){
  await ev(company);
  const r=await ev(()=>{state.levels=upgrades.map(()=>0);const all=upgrades.map((_,i)=>i).filter(i=>missingFor(i).includes('research'));for(const i of [13,15,14])state.levels[i]=i===13?1:0;return [all,cost(15)]});
  assert.deepEqual(r,[[3,9,15,16,23,33,34,47,48],Infinity]);
  await ev(()=>{act('upgrades');act('tab-2');act('pick-15')});await p.locator('.card [data-action^=lesson]').click();
  assert.match(await p.locator('.card').innerText(),/Ride Sharing/);await p.locator('[data-action=study]').click();
  assert.ok(await ev(()=>{state.paused=false;progressResearch(600);return Number.isFinite(cost(15))&&!missingFor(15).length}));
  // One that is owned already never asks for it.
  assert.ok(await ev(()=>{state.research=undefined;state.levels[23]=1;return !missingFor(23).includes('research')}));
 },
 async 'an older game keeps its areas open'({ev,reload}){
  await ev(company);await ev(()=>{state.zones=[0,1,2,3,9,12];initDemand();delete state.research;save()});await reload();
  assert.deepEqual(await ev(()=>[regions[0].map((_,i)=>i).filter(i=>regionOpen(city(),state,i)),nextZones().includes(13),nextZones().includes(10)]),[[0,1],true,false]);
 },
 async 'research follows you to another city'({ev}){
  await ev(company);const left=await ev(async()=>{state.rank=1;act('research-coverage');act('region-1');act('study');const left=state.research.now.left;await switchCity(1);act('research-coverage');state.paused=false;advance(30,false);return left-state.research.now.left});
  assert.ok(left>=2000*30/300-1&&left<1000,left);
  assert.ok(await ev(async()=>{progressResearch(600);const o=state.research.done[0].includes(1);await switchCity(0);return o&&nextZones().includes(9)}));
 },
 async 'a manager researches the next area alone'({ev,p}){
  await ev(company);await ev(second);
  const r=await ev(()=>{const b=state.others[1],o=[];act('region-1');o.push(cityPlan(b,cityList[1]).kind);runCities(120);o.push(!!b.manager.study,state.research?.now??null);act('company');o.push(sheet.innerText);
   const need=b.manager.study.left;runCities(need+1);o.push(!!b.manager.study&&b.manager.study.region,state.research.done[1].length);runCities(3600);o.push(b.zones.length>regions[1][0][1].length);return o});
  assert.equal(r[0],'study');assert.equal(r[1],true);assert.equal(r[2],null);assert.match(r[3],/Research|Buy/);assert.ok(r[5]>=1);assert.equal(r[6],true);
  // It is never the one you are working on.
  assert.ok(await ev(()=>{const b=state.others[1];b.zones=[...regions[1][0][1]];b.manager.study=undefined;state.research={done:{},topics:[],now:null};plans=new WeakMap();const first=cityPlan(b,cityList[1]).region;state.research.now={city:1,region:first,left:1e6,total:1e6,done:0,time:0,most:1e6,price:1};plans=new WeakMap();return cityPlan(b,cityList[1]).region!==first}));
  // Letting it go gives back what an unfinished project cost.
  assert.ok(await ev(()=>{const b=state.others[1];b.manager.study={region:1,left:50,total:100,price:12345};b.manager.fund=0;act('manager-1');act('dismiss-1');const was=state.balance;act('dismiss-1');return state.balance-was===12345&&!b.manager}));
 },
 async 'saved files keep research and refuse nonsense'({ev}){
  await ev(company);const r=await ev(()=>{act('research-coverage');act('region-1');act('study');const file=f=>{const s=JSON.parse(JSON.stringify(snapshot()));f(s);try{return readSave(JSON.stringify({game:'glide',format:1,save:s})).research?.now?.region??'none'}catch(e){return 'refused'}};
   return [file(()=>{}),file(s=>delete s.research),file(s=>s.research.now.region=99),file(s=>s.research.now.left='x'),file(s=>s.research.done={0:[77]}),file(s=>s.research.topics=5),file(s=>s.research=3),file(s=>s.research.now.done='x')]});
  assert.deepEqual(r,[1,'none',...Array(6).fill('refused')]);
 },
 async 'Research Queue starts the next project by itself'({ev,p,reload}){
  await ev(company);
  // Without it, nothing can wait behind the running project.
  await ev(()=>{state.levels[46]=0;act('research-coverage');act('region-2');act('study')});
  const other=await ev(()=>regions[0].findIndex((_,i)=>i>2&&regionNear(city(),state,i)));
  await ev(i=>act('region-'+i),other);assert.equal(await p.locator('[data-action=study]').count(),0);
  assert.ok(await p.locator('#panel .foot [data-action=pick-46]').isVisible());
  await ev(()=>{state.levels[46]=2;act('research-coverage')});
  // An area that only touches the one being researched can wait for it.
  const far=await ev(()=>regions[0].findIndex((_,i)=>i>2&&!regionNear(city(),state,i)&&nextOffer({city:0,region:i})));assert.ok(far>1);
  const had=await ev(()=>state.balance);
  await ev(i=>act('region-'+i),far);await p.locator('[data-action=study]').click();
  await ev(i=>act('region-'+i),other);assert.match(await p.locator('[data-action=study]').innerText(),/^Line up for \$/);
  await p.locator('[data-action=study]').click();
  const r=await ev(()=>({list:linedUp().map(s=>s.region),paid:linedUp().reduce((n,s)=>n+s.price,0),left:state.balance,room:queueRoom()}));
  assert.deepEqual(r,{list:[far,other],paid:had-r.left,left:r.left,room:0});assert.ok(r.paid>0);
  assert.equal(await p.locator('[data-action^=study-queued-]').count(),2);
  // Full: a third one is not sold.
  const third=await ev(()=>{const i=regions[0].findIndex((_,i)=>nextOffer({city:0,region:i}));act('region-'+i);return [i>0,studyPrice(),linedUp().length]});assert.deepEqual(third,[true,0,2]);
  await ev(()=>save());await reload();
  assert.deepEqual(await ev(()=>linedUp().map(s=>s.region)),[far,other]);
  // Each starts when the one before it is done, also while away.
  const run=await ev(()=>{const seen=[];ready=false;for(let i=0;i<4&&lab().now;i++){seen.push(lab().now.region);creditResearch(1e9)}ready=true;return [seen,state.research.done[0],linedUp().length,lab().now]});
  assert.deepEqual(run,[[2,far,other],[2,far,other],0,null]);
 },
 async 'what can no longer be researched gives its money back'({ev}){
  await ev(company);
  const r=await ev(()=>{state.levels[46]=3;act('research-coverage');act('region-2');act('study');
   const far=regions[0].findIndex((_,i)=>i>2&&!regionNear(city(),state,i)&&nextOffer({city:0,region:i})),near=regions[0].findIndex((_,i)=>i>2&&regionNear(city(),state,i));
   const out=[],had=state.balance,first=lab().now.price;
   for(const i of [far,near]){act('region-'+i);act('study')}
   // Taking one off the list.
   act('region-'+near);act('dropstudy');out.push(linedUp().length===1&&linedUp()[0].region===far);
   act('region-'+near);act('study');
   // Stopping the first one ends the area that needed it, and the other starts.
   const price=linedUp()[1].price;act('region-2');act('stopstudy');
   out.push(lab().now.region===near,linedUp().length,state.balance===had+first-price);
   // An area that opened some other way is not researched twice.
   act('region-2');act('study');lab().done[0]=[2];creditResearch(1e9);out.push(lab().now===null,linedUp().length,state.balance===had+first-price);
   return out});
  assert.deepEqual(r,[true,true,0,true,true,0,true]);
 },
 async 'a file with a broken queue is refused'({ev}){
  await ev(company);
  const r=await ev(()=>{state.levels[46]=3;act('research-coverage');act('region-1');act('study');state.research.queue=[{topic:16,price:5}];save();
   const file=edit=>{const s=structuredClone(snapshot());edit(s.research.queue,s.research);try{readSave(JSON.stringify({game:'glide',format:1,save:s}));return 'ok'}catch{return 'refused'}};
   return [file(()=>{}),file(q=>q[0].price='x'),file(q=>q[0].topic=99),file(q=>q.push({city:0,region:88,price:1})),file(q=>q.push(null)),file((q,r)=>r.queue=4),file((q,r)=>r.queue=Array(4).fill(q[0]))]});
  assert.deepEqual(r,['ok',...Array(6).fill('refused')]);
 },
 async 'technology and coverage run together across a reload'({ev,p,reload}){
  await ev(company);
  await ev(()=>{state.levels[0]=state.levels[1]=1;state.levels[46]=1;act('research')});
  const panel=p.locator('#panel');
  await panel.locator('[data-action=topic-3]').click();
  assert.match(await panel.locator('.foot').innerText(),/Cut pickup drive time/);
  await panel.locator('[data-action=study]').click();
  await panel.locator('[data-action=topic-9]').click();
  await panel.locator('[data-action=study]').click();
  await panel.locator('[data-action=research-coverage]').click();
  await panel.locator('button[data-action=region-1]').click();
  await panel.locator('[data-action=study]').click();
  const check=()=>ev(()=>[activeStudies().map(s=>[studyName(s),s.done,s.price]),linedUp().map(s=>s.price),state.balance]);
  await ev(()=>{creditResearch(10);return saveNow()});
  const before=await check();
  assert.deepEqual(before[0],[['Pickup Prediction',10,1250],['Northwest Denver',10,before[0][1][2]]]);
  assert.deepEqual(before[1],[1600]);
  await reload();
  assert.deepEqual(await check(),before);
  assert.deepEqual(await ev(()=>{
   const cash=state.balance;
   creditResearch(25);const next=activeStudies().find(s=>s.topic===9);
   const pickup=pickupFactor();
   creditResearch(35);
   return [level(3),pickup,level(9),next.done,activeStudies()[0].region,fillTime(fastHub),state.balance===cash];
  }),[1,.85,1,35,1,27,true]);
  await ev(()=>{act('research');act('topic-3')});
  await panel.locator('[data-action=strategy]').click();
  assert.equal(await ev(()=>menu),'strategy');
 },
 async 'legacy active and queued projects keep their price and refund terms'({ev,reload}){
  await ev(company);
  await ev(()=>{
   state.levels[7]=1;state.levels[46]=1;
   state.research={done:{},topics:[],now:{topic:47,price:7500,left:1400,total:1500,done:100,time:20,most:480},
     queue:[{topic:48,price:12000}]};
   return saveNow();
  });
  await reload();
  assert.deepEqual(await ev(()=>{
   const old=lab().now,had=state.balance;
   const prior=[old.done,old.time,old.price];
   creditResearch(1400);
   const next=lab().now;
   act('lesson-48');act('stopstudy');
   return [...prior,level(47),studied(47),cost(47),next.price,state.balance-had];
  }),[100,20,7500,0,true,25000,12000,12000]);
 },
 async 'Fleet Pooling authorizes eligible pairs without changing regional levels'({ev,p}){
  await ev(company);await ev(second);
  await ev(()=>{
   state.levels[48]=1;
   act('lesson-49');
  });
  assert.match(await p.locator('#panel .foot').innerText(),/both sides of a shared border/);
  await ev(()=>{
   state.zones=[0,1,3,8,19,44,49];
   initDemand();planCharging();act('lesson-49');
  });
  await p.locator('#panel [data-action=study]').click();
  await ev(()=>creditResearch(2000));
  await p.locator('#panel [data-action=policies]').click();
  await p.locator('[data-policy=reuse]').check();
  await p.locator('.ops-tabs [data-action=regional]').click();
  await p.locator('[data-region-field=balance]').check();
  assert.deepEqual(await ev(()=>{
   const r=readSave(JSON.stringify({game:'glide',format:1,save:snapshot()})).regional;
   return [level(48),r.pairs[0].auto,r.policy.reuse,policyAllowed('forecast')];
  }),[1,true,true,false]);
 },
 async 'the map shows progress and the pages fit'({ev,p}){
  await ev(company);assert.ok(await p.locator('#research-chip').isHidden());
  await ev(()=>{act('research-coverage');act('region-1');act('study');sheet.close();hud()});assert.ok(await p.locator('#research-chip').isVisible());
  await p.locator('#research-chip').click();assert.match(await p.locator('#panel').innerText(),/rides to go/);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){await p.setViewportSize({width:w,height:h});await ev(()=>act('research-coverage'));await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('#panel')));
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
