// Company ranks: what they ask, what they unlock, and that they stay.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// A company of a chosen size, spread over the first cities.
const grow=([cars,zones,sites])=>{
 state.paused=true;state.others={};state.depots=[];while(fleet.length>1)fleet.pop();state.cars=1;let left=zones;
 for(let id=1;id<sites;id++){const n=Math.min(cityList[id].neighbors.length,Math.ceil(left/(sites-id+1)));left-=n;
  const b={...initial(id),cars:1,zones:Array.from({length:n},(_,i)=>i),dividend:1000};delete b.balance;state.others[id]=b}
 state.zones=Array.from({length:Math.min(left,districts.length)},(_,i)=>i);left-=state.zones.length;
 for(const [id,b] of otherCities().map(([c,b])=>[c.id,b]))while(left>0&&b.zones.length<cityList[id].neighbors.length){b.zones.push(b.zones.length);left--}
 for(const z of state.zones)state.ports[z]??=2;initDemand();planCharging();
 state.others[1]?(state.others[1].cars+=cars-totalCars()):(state.depots.push({zone:0,tier:5}),deployCars(cars-1,0));
 // City goals have their own tests. Here, the districts opened earlier.
 for(const [c,b] of ownedCities())goalsOf(b).done.push(...goalsDue(c,b));
};
const checks={
 async 'every rank asks for more, can be reached and unlocks a project'({ev}){
  const r=await ev(()=>({ranks,projects:projects.map(p=>[p[0],p[1]]),districts:cityList.reduce((n,c)=>n+c.neighbors.length,0),cities:cityList.length}));
  assert.equal(r.ranks.length,10);assert.equal(r.projects.length,9);
  for(let i=1;i<10;i++){for(const k of [1,2,3])assert.ok(r.ranks[i][k]>=r.ranks[i-1][k]);assert.ok(r.ranks[i][1]>r.ranks[i-1][1])}
  for(let i=1;i<9;i++)assert.ok(r.projects[i][1]>r.projects[i-1][1]);
  const last=r.ranks.at(-1);assert.ok(last[2]<=r.districts&&last[3]<=r.cities);
  // Saves name ranks and projects by number.
  assert.deepEqual(r.ranks.slice(0,5).map(x=>x.slice(0,4)),[['Startup',1,1,1],['Local Operator',10,3,1],['City Operator',50,10,1],['Regional Operator',150,20,2],['Metro Network',200,36,2]]);
  assert.deepEqual(r.projects.slice(0,3).map(p=>p[0]),['Group insurance','Factory contracts','Regional Fleet Headquarters']);
 },
 async 'a company climbs all ten ranks'({ev}){
  const all=await ev(()=>ranks.map(r=>r.slice(1,4)));
  for(const [i,need] of all.entries()){
   if(!i)continue;
   const got=await ev(([grow,need])=>{eval('('+grow+')')(need);hud();return [totalCars(),totalZones(),totalCities(),rankIndex(),state.rank]},[String(grow),need]);
   assert.deepEqual(got,[...need,i,i]);
  }
 },
 async 'a new rank is announced once and never lost'({ev,p,reload}){
  await ev(([grow,n])=>{state.balance=1e7;hud();eval('('+grow+')')(n)},[String(grow),[10,3,1]]);
  await ev(()=>hud());
  const card=p.locator('#promotion');await card.waitFor();
  assert.match(await card.innerText(),/Local Operator[\s\S]*Group insurance/);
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
  await ev(([grow,n])=>{eval('('+grow+')')(n);state.rank=undefined;hud()},[String(grow),[200,36,2]]);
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
  assert.equal(await p.locator('.rank-row').count(),10);
  assert.ok(await ev(()=>ranks.map((_,i)=>rankBadge(i)).every((s,i,a)=>a.indexOf(s)===i&&!/NaN|undefined/.test(s))));
  await p.locator('[data-action=company]:visible').first().click();assert.equal(await ev(()=>menu),'company');
 },
 async 'each project does what it says'({ev}){
  const r=await ev(grow=>{
   eval('('+grow+')')([2000,300,6]);hud();state.balance=1e9;const own=(...a)=>{state.projects=[];for(const i of a)state.projects[i]=true};
   const both=(i,f)=>{own();const a=f();own(i);return [a,f()]};
   state.others[2].dividend=-40;const loss=()=>cityPay(state.others[2]);
   return {away:both(3,awayLimit),managers:both(4,backgroundRate),loss:both(4,loss),license:both(5,overhead),car:both(6,()=>carPrice(5)),riders:both(7,()=>marketDemand(3)),fare:both(8,()=>price(10,false)),
    weights:(own(0,5),[costWeights(),gridOverhead()])};
  },String(grow));
  assert.deepEqual(r.away,[28800,86400]);assert.deepEqual(r.managers,[3960,4960]);assert.deepEqual(r.loss,[-40,-40]);
  assert.equal(r.license[0]-r.license[1],8);assert.ok(Math.abs(r.car[1]/r.car[0]-.8)<.001);assert.ok(Math.abs(r.riders[1]/r.riders[0]-1.1)<.001);assert.ok(Math.abs(r.fare[1]/r.fare[0]-1.1)<.01);
  // The categories add up to the share of fares that is charged.
  assert.equal(r.weights[0].reduce((a,b)=>a+b),r.weights[1]);
 },
 async 'projects need their rank and their price'({ev}){
  const r=await ev(grow=>{
   const out=[];
   for(let i=0;i<projects.length;i++){
    state.projects=[];eval('('+grow+')')(ranks[i+1].slice(1,4));state.rank=i;state.balance=2e9;const low=ranks[i].slice(1,4);
    eval('('+grow+')')(low);acquireProject(i);const early=ownedProject(i);
    state.rank=i+1;state.balance=projects[i][1]-1;acquireProject(i);const poor=ownedProject(i);
    state.balance=projects[i][1];acquireProject(i);out.push([early,poor,ownedProject(i),state.balance]);
   }
   return out;
  },String(grow));
  assert.deepEqual(r,Array(9).fill([false,false,true,0]));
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
