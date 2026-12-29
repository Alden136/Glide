// Time away: settled at once for a company of any size, and worth about what
// driving every ride would bring.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=([cars,zones=12,levels=[0,1,2,3,16,17,24],days=3])=>{
 state.paused=true;state.balance=1e8;state.rides=2e6;state.milestone=99;state.zones=[0];
 for(const z of state.zones)for(const n of city().neighbors[z])if(state.zones.length<zones&&!state.zones.includes(n))state.zones.push(n);
 for(const z of state.zones)state.ports[z]=6;for(const i of levels)state.levels[i]=1;
 state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(cars-fleet.length,2);
 for(let left=360*days+25;left>0;left-=5)advance(5,false,left>5);state.paused=false;
};
// Settle a break, and count the work: a car driven for a second.
const leave=async days=>{
 const real=advance;let work=0;advance=(s,...rest)=>{work+=s*fleet.length;return real(s,...rest)};
 const was=[state.balance,state.rides,state.clock,state.earned],from=performance.now();
 try{await away(Date.now()-days*360e3)}finally{advance=real;state.paused=true}
 return {gain:state.balance-was[0],rides:state.rides-was[1],days:(state.clock-was[2])/360,earned:state.earned-was[3],work,ms:performance.now()-from,report:state.awayReport};
};
// The same break with every ride driven.
const drive=async days=>{
 const was=[state.earned,state.rides];
 for(let i=0;i<days*72;i++){advance(5,false,true);if(i%20===0)await new Promise(r=>setTimeout(r))}
 return {gain:state.earned-was[0],rides:state.rides-was[1]};
};
const near=(a,b,most,text)=>assert.ok(Math.abs(a/b-1)<most,text+': '+a+' against '+b);
const checks={
 async 'opening a big company does not wait for its rides'({ev}){
  await ev(company,[400,40,[0,1,2,3,16,17,24],1]);
  for(const days of [.2,80]){
   const r=await ev(leave,days);await ev(()=>{state.paused=false});
   assert.ok(r.work<4000,days+' days drove '+r.work+' car seconds');assert.ok(r.ms<1500,days+' days took '+Math.round(r.ms)+' ms');
   assert.ok(Math.abs(r.days-days)<.01,'Clock moved '+r.days);assert.ok(r.gain>0&&r.rides>0);
  }
 },
 async 'a small company does not wait either'({ev}){
  await ev(company,[12,6]);const r=await ev(leave,80);assert.ok(r.work<4000,'Drove '+r.work);assert.ok(r.gain>0);
 },
 async 'the report and the last days are complete'({ev}){
  await ev(company,[90]);const r=await ev(leave,60);
  assert.ok(Math.abs(r.days-60)<.01);assert.equal(r.report.gain,r.gain);assert.equal(r.report.rides,r.rides);assert.ok(Math.abs(r.earned-r.gain)<.01);assert.ok(Number.isInteger(r.rides)&&Number.isInteger(r.gain));
  const log=await ev(()=>state.reports.map(d=>({day:d.day,seconds:Math.round(d.seconds),rides:d.rides,fares:d.fares,open:sumValues(d.pickups),power:d.power,costs:d.expenses,ledger:sumValues(d.ledger||{}),time:totalTime(d)/d.seconds/state.cars,trips:sumValues(d.journeys),hours:Object.values(d.hours).filter(h=>h.seconds>14.99).length,placed:Object.keys(d.places||{}).length,whole:[d.rides,d.missed||0,...Object.values(d.pickups),...Object.values(d.journeys),...Object.values(d.destinations)].every(Number.isInteger)})));
  assert.equal(log.length,8);
  log.forEach((d,i)=>{assert.equal(d.day,log[0].day-i,'Days in a row');if(!i)return;
   assert.equal(d.seconds,360);assert.equal(d.hours,24);assert.ok(d.fares>0&&d.rides>0&&d.power>0&&d.placed>0&&d.whole,JSON.stringify(d));
   assert.equal(d.open,d.rides);near(d.costs,d.ledger,.01,'Costs');near(d.time,1,.02,'Time of the cars');assert.ok(d.trips>.6*d.rides&&d.trips<=1.1*d.rides,JSON.stringify(d))});
  assert.ok(await ev(()=>fleet.every(c=>c.battery>0&&c.battery<=1&&(c.waitingSince==null||c.waitingSince<=state.clock))));
  assert.ok(await ev(()=>{state.paused=false;const was=state.rides;advance(60,true);return state.rides>was}),'And the cars drive on');
 },
 async 'it earns about what every ride would, with too few cars'({ev}){
  await ev(company,[40,12]);const quick=await ev(leave,14),full=await ev(drive,14);
  near(quick.gain,full.gain,.1,'Gain');near(quick.rides,full.rides,.1,'Rides');
 },
 async 'it earns about what every ride would, with cars to spare'({ev}){
  await ev(company,[150,8]);const quick=await ev(leave,14),full=await ev(drive,14);
  near(quick.gain,full.gain,.12,'Gain');near(quick.rides,full.rides,.12,'Rides');
 },
 async 'cars and upgrades bought since count'({ev}){
  await ev(company,[40,12]);await ev(()=>{deployCars(40,2);state.levels[2]=3;initDemand()});
  const quick=await ev(leave,14),full=await ev(drive,14);near(quick.gain,full.gain,.15,'Gain');near(quick.rides,full.rides,.15,'Rides');
 },
 async 'breaks one after the other do not drift'({ev}){
  await ev(company,[60,12]);const gains=[];
  for(let i=0;i<12;i++){gains.push((await ev(leave,28)).gain);await ev(()=>{state.paused=false})}
  near(gains.at(-1),gains[0],.06,'The last');
 },
 async 'milestones are paid once'({ev}){
  await ev(company,[90]);
  const r=await ev(async leave=>{state.rides=20000;state.milestone=rewards.findIndex(r=>r[0]>20000);const from=state.milestone;await eval('('+leave+')')(60);
   return {from,to:state.milestone,next:rewards[state.milestone]?.[0]??Infinity,last:rewards[state.milestone-1][0],total:state.rides,paid:state.reports.reduce((n,d)=>n+d.bonus,0),due:rewards.slice(from,state.milestone).reduce((n,r)=>n+r[1],0)}},String(leave));
  assert.ok(r.to>r.from,'Passed '+(r.to-r.from));assert.ok(r.total>=r.last&&r.total<r.next);assert.ok(r.paid<=r.due);
 },
 async 'a campaign and a priority run their course'({ev}){
  await ev(company,[150,8]);
  await ev(()=>{adDraft={kind:1,zone:0,repeat:false};if(!launchCampaign())throw Error('No campaign');state.plan={z:1,start:state.clock+30,end:state.clock+90,length:4,cap:10,repeat:false,prepared:0}});
  const end=await ev(()=>state.campaigns[0].end),r=await ev(leave,60);assert.ok(Math.abs(r.days-60)<.01);
  assert.deepEqual(await ev(()=>[state.campaigns.length,state.adResults.length,state.plan]),[0,1,null]);
  assert.ok(await ev(end=>{const a=state.adResults[0];return Math.abs(a.end-end)<1e-6&&a.riders>0&&a.fares>0&&Math.abs(state.lastPlan.seconds-60)<.1&&state.lastPlan.fares>0},end),await ev(()=>JSON.stringify([state.adResults[0],state.lastPlan])));
 },
 async 'a campaign brings about the riders it would have'({ev}){
  await ev(company,[150,8]);const run=()=>{state.adResults=[];state.campaigns=[];state.adBase={};adDraft={kind:2,zone:0,repeat:false};if(!launchCampaign())throw Error('No campaign')};
  await ev(run);await ev(leave,3);const quick=await ev(()=>state.adResults[0].riders);await ev(run);await ev(drive,3);const full=await ev(()=>state.adResults[0].riders);
  assert.ok(quick>.6*full&&quick<1.6*full,quick+' against '+full);
 },
 async 'an opening week brings its riders and ends'({ev}){
  await ev(company,[400]);const plain=await ev(leave,14);
  await ev(()=>{state.paused=false;state.fresh=Object.fromEntries(state.zones.slice(0,6).map(z=>[z,openingWeek]))});const r=await ev(leave,14);
  assert.equal(await ev(()=>state.fresh),undefined);const more=r.rides/plain.rides-1;assert.ok(more>.1&&more<.4,'It brought '+Math.round(100*more)+'% more rides');
 },
 async 'repeating ones start again on time'({ev}){
  await ev(company,[90]);
  await ev(()=>{adDraft={kind:2,zone:0,repeat:true};if(!launchCampaign())throw Error('No campaign');state.plan={z:1,start:state.clock+30,end:state.clock+90,length:4,cap:10,repeat:true,prepared:0}});
  const at=await ev(()=>[state.plan.start%360,state.campaigns[0].end%360]);await ev(leave,60);
  const now=await ev(()=>({plan:[state.plan.start-state.clock,state.plan.end-state.plan.start],ad:state.campaigns[0].end-state.clock,phase:[state.plan.start%360,state.campaigns[0].end%360]}));
  assert.ok(now.plan[0]>-90&&now.plan[0]<=360&&Math.abs(now.plan[1]-60)<1e-6&&now.ad>0&&now.ad<=720,JSON.stringify(now));
  now.phase.forEach((v,i)=>assert.ok(Math.abs(v-at[i])<1e-6));
 },
 async 'goals, places and add-ons go on'({ev}){
  await ev(company,[90]);const get=()=>ev(()=>state.goals.count);assert.ok(await ev(()=>state.reports.some(d=>d.goals)));await ev(()=>{state.goals={count:{},done:[]}});const was=await get();await ev(leave,20);const now=await get();
  const sum=o=>Object.values(o).flat().reduce((a,b)=>a+b,0);assert.ok(sum(now)>sum(was)||await ev(()=>state.goals.done.length>0),JSON.stringify([was,now]));
 },
 async 'a request that was taken ends'({ev}){
  await ev(company,[60]);
  assert.deepEqual(await ev(()=>{const asks=asksOf();asks.job={kind:6,from:state.clock,to:state.clock+90,need:50,last:state.clock+90,pay:777};passTime(45);const half=asks.job.have;passTime(600);return [half>15&&half<40,!!asks.job,asks.done,state.reports.some(d=>d.requests===777)]}),[true,false,1,true]);
 },
 async 'a company saved before this settles from its reports'({ev}){
  await ev(company,[60,12]);const with_=await ev(async leave=>{const kept=JSON.stringify(state.reports);const a=await eval('('+leave+')')(14);state.paused=false;delete state.pace;state.reports=JSON.parse(kept);for(const d of state.reports)for(const h of Object.values(d.hours))delete h.at;state.clock=state.reports[0].start+state.reports[0].seconds;return [a.gain,(await eval('('+leave+')')(14)).gain]},String(leave));
  near(with_[1],with_[0],.12,'From the reports');
  await ev(()=>{state.paused=false;delete state.pace;state.reports=[]});assert.ok((await ev(leave,5)).gain>0,'Without any');
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await check({p,ev:(f,arg)=>p.evaluate(f,arg)});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,8).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Time away passed');
})().catch(e=>{console.error(e);process.exit(1)});
