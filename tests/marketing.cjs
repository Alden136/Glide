// Marketing campaigns: prices, boosts, results, repeats, saves and screens.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// A small company with one car in every space it needs.
const company=(cars=60)=>{
 state.paused=true;state.rides=1200;state.milestone=99;state.balance=2e6;state.zones=[0,1,2,3];
 state.depots.push({zone:0,tier:4});for(const z of state.zones)state.ports[z]=12;
 state.levels[24]=3;initDemand();planCharging();deployCars(cars,1);advance(60,false,true);recenter();save();
};
const launch=([kind,zone,repeat=false])=>{adDraft={kind,zone,repeat};launchCampaign()};
const checks={
 async 'each campaign lifts the right districts for the right time'({ev}){
  await ev(company);
  const r=await ev(()=>{
   const at=(z,t)=>demand(z,t)/marketDemand(z,t),t=state.clock,near=city().neighbors[0].filter(z=>state.zones.includes(z)),far=state.zones.filter(z=>z&&!near.includes(z));
   const run=kind=>{state.campaigns=[];adDraft={kind,zone:0,repeat:false};launchCampaign();
    const c=state.campaigns[0];return {zones:c.zones,days:(c.end-c.start)/360,on:at(0,t+1),last:at(0,c.end-1),over:at(0,c.end+1),near:near.map(z=>at(z,t+1)),far:far.map(z=>at(z,t+1))}};
   return {near,far,runs:[0,1,2].map(run)};
  });
  const close=(a,b)=>assert.ok(Math.abs(a-b)<.08,a+' is not near '+b);
  assert.ok(r.near.length);
  [[1.4,1],[1.25,3],[2.5,2]].forEach(([lift,days],i)=>{
   const c=r.runs[i];assert.equal(c.days,days);close(c.on,lift);close(c.last,lift);close(c.over,1);
   assert.deepEqual(c.zones,i===1?[0,...r.near]:[0]);
   c.near.forEach(v=>close(v,i===1?1.25:1));c.far.forEach(v=>close(v,1));
  });
 },
 async 'the upgrade sets how many can run'({ev}){
  await ev(company);
  await ev(()=>{state.levels[24]=0});await ev(launch,[0,0]);assert.equal(await ev(()=>state.campaigns.length),0);
  await ev(()=>{state.levels[24]=2});
  await ev(launch,[0,0]);await ev(launch,[0,0]);assert.equal(await ev(()=>state.campaigns.length),1,'The same campaign ran twice');
  await ev(launch,[0,1]);await ev(launch,[0,2]);assert.equal(await ev(()=>state.campaigns.length),2);
  // The old permanent boost is gone.
  assert.ok(await ev(()=>{state.campaigns=[];state.promoZone=0;return state.zones.every(z=>demand(z)===Math.round(marketDemand(z)))}));
 },
 async 'the price is charged once and shows in the report'({ev}){
  await ev(company);
  const r=await ev(()=>{const b=state.balance,e=state.earned,n=earned(currentDay());adDraft={kind:0,zone:0,repeat:false};const price=campaignPrice(adDraft);launchCampaign();
   show('report');return {price,paid:b-state.balance,life:e-state.earned,net:n-earned(currentDay()),row:$('day-content').textContent}});
  assert.ok(r.price>0&&r.price%5===0);assert.deepEqual([r.paid,r.life,r.net],[r.price,r.price,r.price]);
  assert.match(r.row,/Marketing−\$/);
  assert.equal(await ev(()=>{state.campaigns=[];state.balance=5;adDraft={kind:0,zone:0,repeat:false};launchCampaign();return state.campaigns.length+state.balance}),5);
 },
 async 'spare cars turn a campaign into extra riders'({ev}){
  await ev(company);await ev(launch,[0,0]);
  const r=await ev(()=>{const c=state.campaigns[0],want=campaignForecast({kind:0,zone:0}).requests;advance(361,false,true);const d=state.adResults[0];return {left:state.campaigns.length,want,...d}});
  assert.equal(r.left,0);assert.equal(r.kind,0);assert.equal(r.zone,0);
  assert.ok(r.riders>r.want*.4&&r.riders<=r.want*1.15,r.riders+' riders of '+r.want);
  assert.ok(r.fares>r.cost,'Earned '+r.fares+' for '+r.cost);
 },
 async 'too few cars bring no extra riders and a warning'({ev,p}){
  await ev(company,1);await ev(()=>{advance(200,false,true)});
  await ev(()=>act('marketing'));
  assert.match(await p.locator('#panel').innerText(),/short on cars[\s\S]*about \d+ more/i);
  await ev(launch,[0,0]);await ev(()=>advance(361,false,true));
  const r=await ev(()=>({...state.adResults[0]}));
  assert.ok(r.riders<3,r.riders+' extra riders from one car');
 },
 async 'the weekend cuts fares and counts the discount'({ev}){
  await ev(company,1);
  const r=await ev(()=>{
   const c={...fleet.find(c=>!c.power&&!c.waiting&&!c.airport)||fleet[0]};c.pickup=districts[1].stationIds[0];c.drop=districts[1].stops[0][2][0][0];delete c.roadIds;delete c.corporate;
   const fare=()=>{quote(c);return c.fare},before=fare();
   adDraft={kind:2,zone:1,repeat:false};launchCampaign();const during=fare();c.corporate=true;const contract=fare();
   return {before,during,contract};
  });
  assert.ok(Math.abs(r.during/r.before-.75)<.04,JSON.stringify(r));
  assert.ok(r.contract>r.during,'A corporate fare was discounted');
  await ev(()=>{state.campaigns=[];state.adResults=[]});await ev(launch,[2,0]);await ev(()=>advance(721,false,true));
  assert.ok(await ev(()=>state.adResults[0].fares)<0,'Discounts with no spare cars should lose money');
 },
 async 'repeats renew, and stop when the money runs out'({ev}){
  await ev(company);await ev(launch,[0,0,true]);
  const r=await ev(()=>{const first=state.campaigns[0].end;advance(361,false,true);const c=state.campaigns[0];
   const again={start:c?.start,first,results:state.adResults.length};state.balance=-1e7;advance(361,false,true);return {...again,left:state.campaigns.length,total:state.adResults.length}});
  assert.equal(r.start,r.first);assert.equal(r.results,1);assert.equal(r.left,0);assert.equal(r.total,2);
 },
 async 'campaigns keep running through a reload and time away'({ev,p,ready}){
  await ev(company);await ev(launch,[1,0]);
  const before=await ev(()=>{save();return JSON.stringify(state.campaigns[0])});
  await p.reload();await ready();
  assert.equal(await ev(()=>JSON.stringify(state.campaigns[0])),before);
  await ev(()=>{state.paused=false;ready=false;const s=JSON.parse(localStorage.getItem(saveKey));s.paused=false;s.saved=Date.now()-1100e3;localStorage.setItem(saveKey,JSON.stringify(s))});
  await p.reload();await p.waitForSelector('#loading',{state:'detached',timeout:30000});
  assert.deepEqual(await ev(()=>[state.campaigns.length,state.adResults.length]),[0,1]);
 },
 async 'campaigns wait while a manager runs the city'({ev,p,ready}){
  await ev(company);await ev(launch,[1,0]);
  const left=await ev(()=>{state.reports[0].fares+=9000;const plain=delegateRate();state.reports[0].adFares=(state.reports[0].adFares||0)+9000;if(delegateRate()>=plain)throw Error('Manager income counts campaign fares');
   save();return state.campaigns[0].end-state.clock});
  await Promise.all([p.waitForEvent('load'),ev(()=>switchCity(1))]);await ready();
  assert.equal(await ev(()=>(state.campaigns||[]).length),0);
  await ev(()=>{state.paused=true;advance(400,false,true)});
  await Promise.all([p.waitForEvent('load'),ev(()=>switchCity(0))]);await ready();
  assert.equal(await ev(()=>state.campaigns[0].end-state.clock),left);
 },
 async 'the page launches a campaign and the map shows it'({ev,p}){
  await ev(company);
  await ev(()=>{act('tab-4');act('pick-24')});await p.locator('#panel [data-action=marketing]').click();
  await p.selectOption('#panel [data-ad=zone]','2');
  await p.locator('#panel [data-action=adkind-2]').click();
  assert.match(await p.locator('#panel').innerText(),/2 days/);
  assert.match(await p.locator('#panel').innerText(),/fares 25% lower/);
  await p.locator('#panel [data-action=launchad]').click();
  assert.deepEqual(await ev(()=>state.campaigns.map(c=>[c.kind,c.zone])),[[2,2]]);
  assert.match(await p.locator('#panel').innerText(),/Free-ride weekend[\s\S]*left/);
  await p.locator('#panel .close').click();
  const pin=p.locator('.ad-pin:visible');assert.equal(await pin.count(),1);
  assert.match(await pin.innerText(),/^2d$/);
  await pin.click();assert.match(await p.locator('#title').innerText(),/Marketing/);
  await p.locator('#panel [data-action=adrepeat-0]').click();assert.equal(await ev(()=>state.campaigns[0].repeat),true);
  await ev(()=>{sheet.close();advance(721,true)});
  await ev(()=>{state.campaigns=[];drawMap();show('marketing')});
  assert.equal(await p.locator('.ad-pin:visible').count(),0);
  assert.match(await p.locator('#panel').innerText(),/extra riders/i);
 },
 async 'the strategy page opens marketing for that district'({ev,p}){
  await ev(company);await ev(()=>act('favor-3'));
  await p.locator('#panel [data-action=advertise]').click();
  assert.equal(await p.locator('#panel [data-ad=zone]').inputValue(),'3');
 },
 async 'the page explains itself before the upgrade'({ev,p}){
  await ev(company);await ev(()=>{state.levels[24]=0;act('marketing')});
  assert.equal(await p.locator('#panel [data-action=launchad]').count(),0);
  await p.locator('#panel [data-action=pick-24]').click();
  assert.match(await p.locator('#title').innerText(),/Upgrades/);
  assert.match(await p.locator('#panel .card').innerText(),/Local Marketing/);
 },
 async 'broken campaign data in a file is refused'({ev}){
  await ev(company);await ev(launch,[0,0]);
  const r=await ev(()=>{
   const test=f=>{const s=JSON.parse(JSON.stringify(snapshot()));f(s);try{readSave(JSON.stringify({game:'glide',format:1,save:s}));return 'ok'}catch(e){return e.message}};
   return [test(()=>{}),test(s=>{s.campaigns[0].kind=9}),test(s=>{s.campaigns[0].zones=[99]}),test(s=>{s.campaigns[0].end=null}),test(s=>{s.campaigns={}}),test(s=>{s.adResults=[{kind:7}]}),test(s=>{delete s.campaigns;delete s.adResults;delete s.adBase})];
  });
  assert.equal(r[0],'ok');assert.equal(r[6],'ok');r.slice(1,6).forEach(m=>assert.match(m,/damaged/));
 },
 async 'the page fits small and wide screens'({ev,p}){
  await ev(company);await ev(()=>{adDraft={kind:1,zone:0,repeat:true};launchCampaign();adDraft={kind:0,zone:1,repeat:false};launchCampaign();advance(361,false);act('marketing')});
  for(const [w,h] of [[320,568],[390,844],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(80);
   assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1&&[...sheet.querySelectorAll('button,select')].every(b=>{const r=b.getBoundingClientRect(),s=sheet.getBoundingClientRect();return r.left>=s.left-1&&r.right<=s.right+1})),w+' px');
  }
 }
};
(async()=>{
 const failures=[],only=process.argv[2];
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks).filter(([n])=>!only||n.includes(only));
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),ready});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,6).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' of '+Object.keys(checks).length+' checks failed');process.exit(1)}
 console.log('Marketing campaigns passed');
})();
