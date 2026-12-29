// Company ranks: what they ask, what they unlock, and that they stay.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// A company of a chosen size, spread over the first cities, and over other
// states where a rank asks for them. Its tasks are done unless `idle`.
const grow=([cars,zones,sites,states=1],idle)=>{
 state.paused=true;state.others={};state.depots=[];while(fleet.length>1)fleet.pop();state.cars=1;let left=zones;
 const far=[8,12,13].slice(0,states-1),ids=[...far,...cityList.map(c=>c.id).filter(id=>id&&(![8,12,13].includes(id)||sites>11)&&!far.includes(id)).sort((a,b)=>sites>6?cityList[b].neighbors.length-cityList[a].neighbors.length:a-b)].slice(0,sites-1);
 ids.forEach((id,i)=>{const n=Math.min(cityList[id].neighbors.length,Math.ceil(left/(sites-i)));left-=n;
  const b={...initial(id),cars:1,zones:Array.from({length:n},(_,i)=>i),dividend:1000,depots:[{zone:0,tier:5}]};delete b.balance;state.others[id]=b});
 state.zones=Array.from({length:Math.min(left,districts.length)},(_,i)=>i);left-=state.zones.length;
 for(const [id,b] of otherCities().map(([c,b])=>[c.id,b]))while(left>0&&b.zones.length<cityList[id].neighbors.length){b.zones.push(b.zones.length);left--}
 for(const z of state.zones)state.ports[z]??=2;initDemand();planCharging();
 ids.length?(state.others[ids[0]].cars+=cars-totalCars()):(state.depots.push({zone:0,tier:5}),deployCars(cars-1,0));
 // City goals have their own tests. Here, the districts opened earlier.
 for(const [c,b] of ownedCities())goalsOf(b).done.push(...goalsDue(c,b));
 if(idle){state.rides=state.calm=0;state.perks={};state.partners={};delete state.manager;delete state.asks;for(const [,b] of ownedCities())goalsOf(b).done=[];return}
 state.rides=Math.max(state.rides,100);state.calm=30;
 for(const [c,b] of ownedCities()){b.goals.done=[0,1,2];b.perks=Object.fromEntries(b.zones.map(z=>[z,[1,1,1]]));b.partners=Object.fromEntries(c.places.map((_,i)=>[i,1]));b.asks={offers:[],next:0,past:[],done:50}}
 for(const [i,[,b]] of otherCities().entries())b.manager={who:i,goal:0,share:.25,fund:0,log:freshLog()};
};
const checks={
 async 'every rank asks for more, can be reached and unlocks a project'({ev}){
  const r=await ev(()=>({ranks,projects:projects.map(p=>[p[0],p[1]]),districts:cityList.reduce((n,c)=>n+c.neighbors.length,0),cities:cityList.length,states:new Set(cityList.map(c=>c.stateCode)).size,tasks:rankTasks.length,rewards:rankRewards.length,lost:projects.findIndex(p=>!p[2])}));
  assert.equal(r.ranks.length,15);assert.equal(r.projects.length,14);
  for(let i=1;i<15;i++){for(const k of [1,2,3,4])assert.ok(r.ranks[i][k]>=r.ranks[i-1][k]);assert.ok(r.ranks[i][1]>r.ranks[i-1][1])}
  for(let i=1;i<14;i++)assert.ok(r.projects[i][1]>r.projects[i-1][1]);
  const last=r.ranks.at(-1);assert.ok(last[2]<=r.districts&&last[3]<=r.cities&&last[4]<=r.states);assert.deepEqual([r.tasks,r.rewards,r.lost],[15,15,-1]);
  // Saves name ranks and projects by number.
  assert.deepEqual(r.ranks.slice(0,5).map(x=>x.slice(0,4)),[['Startup',1,1,1],['Local Operator',10,3,1],['City Operator',50,10,1],['Regional Operator',150,20,2],['Metro Network',200,36,2]]);
  assert.deepEqual(r.projects.slice(0,3).map(p=>p[0]),['Group insurance','Factory contracts','Regional Fleet Headquarters']);
 },
 async 'a company climbs all fifteen ranks'({ev}){
  const all=await ev(()=>ranks.map(r=>r.slice(1,5)));
  for(const [i,need] of all.entries()){
   if(!i)continue;
   const got=await ev(([grow,need])=>{eval('('+grow+')')(need);hud();return [...rankSize(),rankIndex(),state.rank]},[String(grow),need]);
   assert.deepEqual([got[0],got[1],got[2],got[3]>=need[3],got[4],got[5]],[need[0],need[1],need[2],true,i,i]);
  }
 },
 async 'size alone is not enough: each rank has a task'({ev}){
  const r=await ev(grow=>{const G=eval('('+grow+')'),out=[];
   for(let i=1;i<ranks.length;i++){G(ranks[i].slice(1,5),true);state.rank=i-1;const idle=rankIndex();
    G(ranks[i].slice(1,5));state.rank=i-1;out.push([idle-i+1,rankIndex()-i,taskSoFar(i)===rankTasks[i][0]])}
   // A rank ahead waits for the one before it.
   G(ranks[8].slice(1,5));state.rank=6;state.calm=4;const held=rankIndex();state.calm=5;return {out,held,then:rankIndex()}},String(grow));
  assert.deepEqual(r,{out:Array(14).fill([0,0,true]),held:6,then:8});
 },
 async 'tasks count what the company did'({ev}){
  const r=await ev(grow=>{eval('('+grow+')')([20,6,2],true);const see=()=>rankTasks.map(t=>t&&t[1]()),o=[see()];
   state.perks={0:[2,1,0]};state.others[1].perks={1:[0,0,4]};state.partners={0:2};state.others[1].partners={0:1,1:0};state.others[1].manager={goal:0,share:1,fund:0};asksOf().done=3;state.others[1].asks={done:4};
   state.goals.done=[0,1,2];
   const day=(missed,accepted,seconds=360)=>dayOver({missed,accepted,seconds});day(9,91);day(11,89);day(1,99,200);day(0,0);o.push(see());return o},String(grow));
  assert.equal(r[0][2],0);const [,,perks,goals,partners,managers,asks,calm,,,,badges]=r[1];
  assert.deepEqual([perks,goals,partners,managers,asks,calm,badges],[7,3,2,1,7,1,1]);
 },
 async 'a reward starts with its rank, once, in every city'({ev}){
  const r=await ev(grow=>{const G=eval('('+grow+')'),kinds=['spaces','riders','cars','fares','research','away','permits','districts','here'],out=[];
   const see=()=>({spaces:siteSpaces({tier:1},0,state),riders:cityAppeal(),cars:vehiclePrice(3,0),fares:rawPrice(3,false),research:researchPace(state),away:awayBonus(),permits:permitFor(12)});
   G([5,2,2]);state.styleTold=true;
   for(let i=1;i<ranks.length;i++){state.rank=i-1;state.rewarded=i-1;delete state.others[12];const a=see();state.rewarded=i;const b=see();out.push([rankRewards[i][0],...Object.keys(a).filter(k=>a[k]!==b[k])])}
   // Once only, and the cities you are not in earn more from then on.
   G(ranks[4].slice(1,5));state.rank=3;state.rewarded=3;const before=state.others[1].dividend;hud();const first=state.others[1].dividend;hud();
   return {out,sum:kinds.map(k=>{state.rewarded=14;return +rankSum(k).toFixed(3)}),grew:first>before,same:state.others[1].dividend===first,rewarded:state.rewarded}},String(grow));
  for(const [kind,...changed] of r.out)assert.deepEqual(changed,[kind]);
  assert.deepEqual(r.sum,[55,.11,.08,.16,.1,.15,.2,0,0]);assert.deepEqual([r.grew,r.same],[true,true]);
 },
 async 'a company from before the rewards gets them quietly, and its choices'({ev,p,reload}){
  await ev(([grow,n])=>{eval('('+grow+')')(n);state.rank=9;delete state.rewarded;delete state.styles;delete state.styleTold;state.calm=0;hud()},[String(grow),[2000,300,6]]);
  assert.match(await p.locator('#promotion').innerText(),/Pick a company style/);assert.deepEqual(await ev(()=>[state.rank,state.rewarded]),[9,9]);
  await p.locator('#promotion').click();
  for(const [k,pick] of [[0,0],[1,1],[2,0]]){
   assert.equal(await p.locator('.offer.style').count(),2);assert.equal(await ev(()=>styleDue()),k);
   await p.locator('[data-action=style-'+(2*k+pick)+']').click();assert.equal(await ev(k=>styleOf(k),k),pick);
  }
  assert.equal(await p.locator('.offer.style').count(),0);
  // For good, and only in turn.
  await ev(()=>{pickStyle(1);pickStyle(7);pickStyle(99)});assert.deepEqual(await ev(()=>state.styles),[0,1,0]);
  await ev(()=>save());await reload();await ev(()=>hud());assert.deepEqual(await ev(()=>[state.styles,state.rewarded,!!$('promotion')]),[[0,1,0],9,false]);
  await ev(()=>act('ranks'));const text=await p.locator('#panel').innerText();assert.match(text,/First class/);assert.match(text,/Big garages/);assert.match(text,/Fleet deals/);
 },
 async 'each style does what it says'({ev}){
  const r=await ev(grow=>{eval('('+grow+')')([400,60,3]);state.rank=14;state.rewarded=14;for(const z of state.zones)state.ports[z]=4;const c={pickup:districts[0].stops?.[0]??0};
   const see=()=>({fares:rawPrice(3,false),riders:cityAppeal(),districts:districtPrice(cityList[1],[0,1,2],3),spaces:siteSpaces({tier:1},0,state),cars:vehiclePrice(3,0),research:researchPace(state),here:rankMore('here'),away:awayBonus()});
   const o=[];for(let k=0;k<4;k++)for(const side of [0,1]){state.styles=[null,null,null,null];const a=see();state.styles[k]=side;const b=see();o.push([styles[k][side+1][0],...Object.keys(a).filter(k=>a[k]!==b[k])])}
   state.styles=['x',5,null,-1];return {o,odd:[0,1,2,3].map(styleOf)}},String(grow));
  for(const [kind,...changed] of r.o)assert.deepEqual(changed,[kind]);assert.deepEqual(r.odd,[null,null,null,null]);
 },
 async 'hands on pays more where you are and leaves other cities alone'({ev}){
  const r=await ev(grow=>{eval('('+grow+')')([60,20,2]);state.rank=12;state.rewarded=12;state.paused=false;advance(400,false);
   const away=state.others[1].dividend,left=[],styles0=[1,0,0];state.styles=styles0;left.push(delegateRate());const ride=fleet.find(c=>c.pickup!=null&&c.miles)||fleet[0];
   state.styles=[1,0,0,0];const same=state.others[1].dividend===away;return {ratio:delegateRate()/left[0],same,here:rankMore('here')}},String(grow));
  // Fares collected with it come down again before they set what the city earns alone.
  assert.ok(r.ratio<=1&&r.ratio>.8,''+r.ratio);assert.equal(r.same,true);assert.equal(r.here,1.15);
 },
 async 'a new rank is announced once and never lost'({ev,p,reload}){
  await ev(([grow,n])=>{state.balance=1e7;hud();eval('('+grow+')')(n)},[String(grow),[10,3,1]]);
  await ev(()=>hud());
  const card=p.locator('#promotion');await card.waitFor();
  assert.match(await card.innerText(),/Local Operator[\s\S]*5 more spaces/);
  await ev(()=>{while(fleet.length>4){fleet.pop();state.cars--}hud();save()});
  assert.equal(await ev(()=>rankIndex()),1);
  await card.click();assert.equal(await p.locator('#promotion').count(),0);
  assert.equal(await ev(()=>menu),'company');
  assert.equal(await p.locator('[data-action=project-0]').count(),1,'The project stays open');
  await reload();await ev(()=>hud());
  assert.deepEqual(await ev(()=>[rankIndex(),!!$('promotion')]),[1,false]);
 },
 async 'the card never covers the buttons of an open page'({ev,p}){
  await ev(()=>{state.balance=1e9;state.depots.push({zone:0,tier:1});for(const z of [1,2]){show('zone',z);act('unlock')}act('buy');setQuantity(9);act('purchase');act('cars')});
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await ev(()=>{announceRank(1)});await p.waitForTimeout(700);
   const hit=await ev(()=>[...sheet.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,at=document.elementFromPoint(x,y);return at&&$('promotion').contains(at)}).length);
   assert.equal(hit,0,'At '+w);
   assert.ok(await ev(()=>{const r=$('promotion').getBoundingClientRect(),tabs=sheet.querySelector('.body').getBoundingClientRect();return r.bottom<=tabs.top||r.right<=tabs.left+1}),'Covers the page at '+w);
  }
 },
 async 'an older save keeps its rank quietly and hears of the new ones'({ev,p,reload}){
  await ev(([grow,n])=>{eval('('+grow+')')(n);state.rank=undefined;state.styleTold=true;hud()},[String(grow),[200,36,2]]);
  assert.deepEqual(await ev(()=>[state.rank,!!$('promotion')]),[4,false]);
  await ev(([grow,n])=>{eval('('+grow+')')(n);state.rank=undefined;hud()},[String(grow),[600,100,4]]);
  assert.match(await p.locator('#promotion').innerText(),/Statewide Operator/);assert.equal(await ev(()=>state.rank),6);
  await ev(()=>act('ranks'));assert.equal(await p.locator('#promotion').count(),0,'It covers the page it opens');
  // A rank out of range does not break the page.
  for(const bad of [99,-3,'x',2.5]){await ev(bad=>{state.rank=bad;hud();show('company')},bad);assert.ok(await ev(()=>Number.isInteger(state.rank)&&!!ranks[state.rank]),''+bad)}
 },
 async 'the rank moves with you to another city'({ev}){
  await ev(([grow,n])=>{eval('('+grow+')')(n);hud();state.balance=1e9},[String(grow),[200,36,2]]);
  await ev(()=>switchCity(2));
  assert.deepEqual(await ev(()=>[city().id,state.rank,rankIndex(),state.others[0].rank]),[2,4,4,undefined]);
 },
 async 'the pages show the next goal and every rank'({ev,p}){
  await ev(([grow,n])=>{eval('('+grow+')')(n);hud();state.balance=1e9;act('company')},[String(grow),[200,36,2]]);
  let text=await p.locator('#panel').innerText();
  assert.match(text,/Metro Network/);assert.match(text,/200 \/ 350/);assert.match(text,/Next: Front Range Operator/);
  // The projects list ends with the next one to come.
  assert.match(text,/Night office/);assert.match(text,/Regional managers/);assert.doesNotMatch(text,/Statewide license/);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});
   for(const page of ['company','ranks']){await ev(a=>act(a),page);await p.waitForTimeout(100);await p.waitForFunction(()=>!document.getAnimations().some(m=>m.id==='tab')&&!sheet.getAnimations({subtree:true}).some(m=>m.playState==='running'&&m.effect.getComputedTiming().iterations<9)); // until the page has slid in
    const wide=await ev(()=>[sheet.scrollWidth>sheet.clientWidth+1,...[...sheet.querySelectorAll('.rank-card *,.rank-row *')].filter(e=>e.children.length===0&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)]);
    assert.deepEqual(wide,[false],page+' at '+w)}
  }
  text=await p.locator('#panel').innerText();
  for(const name of await ev(()=>ranks.map(r=>r[0])))assert.ok(text.includes(name),name);
  assert.equal(await p.locator('.rank-row').count(),15);
  assert.ok(await ev(()=>ranks.map((_,i)=>rankBadge(i)).every((s,i,a)=>a.indexOf(s)===i&&!/NaN|undefined/.test(s))));
  await p.locator('[data-action=company]:visible').first().click();assert.equal(await ev(()=>menu),'company');
 },
 async 'each project does what it says'({ev}){
  const r=await ev(grow=>{
   eval('('+grow+')')([2000,300,6],true);hud();state.balance=1e9;const own=(...a)=>{state.projects=[];for(const i of a)state.projects[i]=true};
   const both=(i,f)=>{own();const a=f();own(i);return [a,f()]};
   state.others[2].dividend=-40;const loss=()=>cityPay(state.others[2]);
   return {away:both(3,awayLimit),managers:both(4,backgroundRate),loss:both(4,loss),license:both(5,overhead),car:both(6,()=>carPrice(5)),riders:both(7,()=>marketDemand(3)),fare:both(8,()=>price(10,false)),
    weights:(own(0,5),[costWeights(),gridOverhead()])};
  },String(grow));
  assert.deepEqual(r.away,[28800,86400]);assert.ok(Math.abs(r.managers[1]/r.managers[0]-1.25)<.005,''+r.managers);assert.deepEqual(r.loss,[-40,-40]);
  assert.equal(r.license[0]-r.license[1],8);assert.ok(Math.abs(r.car[1]/r.car[0]-.8)<.001);assert.ok(Math.abs(r.riders[1]/r.riders[0]-1.1)<.001);assert.ok(Math.abs(r.fare[1]/r.fare[0]-1.1)<.01);
  // The categories add up to the share of fares that is charged.
  assert.equal(r.weights[0].reduce((a,b)=>a+b),r.weights[1]);
 },
 async 'projects need their rank and their price'({ev}){
  const r=await ev(grow=>{
   const out=[];
   for(let i=0;i<projects.length;i++){
    state.projects=[];eval('('+grow+')')(ranks[i+1].slice(1,5));state.rank=i;state.balance=1e12;const low=ranks[i].slice(1,5);
    eval('('+grow+')')(low);acquireProject(i);const early=ownedProject(i);
    state.rank=i+1;state.balance=projects[i][1]-1;acquireProject(i);const poor=ownedProject(i);
    state.balance=projects[i][1];acquireProject(i);out.push([early,poor,ownedProject(i),state.balance]);
   }
   return out;
  },String(grow));
  assert.deepEqual(r,Array(14).fill([false,false,true,0]));
 },
 async 'the night office earns for a whole day away'({ev,p}){
  for(const [own,hours] of [[false,8],[true,24]]){
   const got=await ev(async own=>{state.projects=own?{3:true}:{};state.paused=false;const at=state.clock;await away(Date.now()-40*36e5);state.paused=true;return [state.clock-at,state.awayReport.seconds]},own);
   assert.ok(Math.abs(got[0]-hours*3600)<5&&got[1]===hours*3600,own+' '+got);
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
    await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,8).join('\n  '))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Company ranks passed');
})();
