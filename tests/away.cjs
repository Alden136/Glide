// Long breaks with a big fleet: quick to settle, and worth the same.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/',day=360;
const company=cars=>{
 state.paused=true;state.balance=1e8;state.rides=2e6;state.milestone=99;state.zones=[...Array(12).keys()];
 for(const z of state.zones)state.ports[z]=6;for(const i of [0,1,2,3,16,17,24])state.levels[i]=1;
 state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(cars-fleet.length,2);advance(400,false);state.paused=false;
};
// Settle a break, and count how much of it was played ride by ride.
const leave=async days=>{
 const real=advance;let played=0;advance=(s,...rest)=>{played+=s;return real(s,...rest)};
 const was=[state.balance,state.rides,state.clock,state.earned];
 try{await away(Date.now()-days*360e3)}finally{advance=real;state.paused=true}
 return {gain:state.balance-was[0],rides:state.rides-was[1],days:(state.clock-was[2])/360,earned:state.earned-was[3],played:played/360,report:state.awayReport};
};
const checks={
 async 'a long break plays the last days and pays the rest at their average'({ev}){
  await ev(company,90);const r=await ev(leave,60);
  assert.ok(r.played<25&&r.played>=9,'Played '+r.played);assert.ok(Math.abs(r.days-60)<.02,'Clock moved '+r.days);
  assert.equal(r.report.gain,r.gain);assert.equal(r.report.rides,r.rides);assert.ok(Math.abs(r.earned-r.gain)<.01);assert.ok(Number.isInteger(r.rides));
  const log=await ev(()=>state.reports.map(d=>[d.day,Math.round(d.seconds)]));
  assert.equal(log.length,8);log.forEach(([d,s],i)=>{assert.equal(d,log[0][0]-i,'Days in a row');if(i)assert.equal(s,360,'A whole day')});
  assert.ok(await ev(()=>fleet.every(c=>c.battery>0&&c.battery<=1&&(c.waitingSince==null||c.waitingSince<=state.clock)&&!c.needsRoute||c.waiting||c.power)));
 },
 async 'it earns what playing every day would'({ev}){
  await ev(company,90);const quick=await ev(leave,40);
  await ev(()=>{state.paused=false;fullDays=()=>Infinity});const full=await ev(leave,40);
  assert.ok(Math.abs(full.played-40)<.02&&quick.played<30,[full.played,quick.played].join());
  for(const k of ['gain','rides'])assert.ok(Math.abs(quick[k]/full[k]-1)<.03,k+' '+quick[k]+' against '+full[k]);
 },
 async 'small fleets and short breaks are played in full'({ev}){
  await ev(company,10);const small=await ev(leave,40);assert.ok(Math.abs(small.played-40)<.02,'Small fleet '+small.played);
  await ev(()=>{state.paused=false;deployCars(80,1)});const brief=await ev(leave,9);assert.ok(Math.abs(brief.played-9)<.02,'Short break '+brief.played);
 },
 async 'milestones passed on skipped days are paid once'({ev}){
  await ev(company,90);const r=await ev(async leave=>{state.rides=20000;state.milestone=rewards.findIndex(r=>r[0]>20000);const from=state.milestone,x=await eval('('+leave+')')(60);
   return {...x,from,to:state.milestone,next:rewards[state.milestone]?.[0]??Infinity,last:rewards[state.milestone-1][0],total:state.rides,bonus:rewards.slice(from,state.milestone).reduce((n,r)=>n+r[1],0)}},String(leave));
  assert.ok(r.to>r.from,'Passed '+(r.to-r.from));assert.ok(r.total>=r.last&&r.total<r.next);
  const plain=await ev(leave=>{state.paused=false;return eval('('+leave+')')(60)},String(leave)).then(x=>x.gain);
  const again=await ev(from=>rewards.slice(from,state.milestone).reduce((n,r)=>n+r[1],0),r.to);
  assert.ok(Math.abs((r.gain-r.bonus)/(plain-again)-1)<.04,'Without rewards '+(r.gain-r.bonus)+' against '+(plain-again));
 },
 async 'a single campaign or priority runs its course before days are skipped'({ev}){
  await ev(company,90);
  await ev(()=>{adDraft={kind:1,zone:0,repeat:false};if(!launchCampaign())throw Error('No campaign');state.plan={z:1,start:state.clock+30,end:state.clock+90,length:4,cap:10,repeat:false,prepared:0}});
  const end=await ev(()=>state.campaigns[0].end);const r=await ev(leave,60);
  assert.ok(r.played<30,'Played '+r.played);assert.ok(Math.abs(r.days-60)<.02);
  assert.deepEqual(await ev(()=>[state.campaigns.length,state.adResults.length,state.plan]),[0,1,null]);
  assert.equal(await ev(()=>state.adResults[0].end),end);assert.ok(await ev(()=>state.adResults[0].riders>0&&state.lastPlan.seconds>0));
 },
 async 'an opening week runs its course before days are skipped'({ev}){
  // Twice the riders for a week in half the districts, out of ten weeks. The
  // fleet has cars to spare for them.
  await ev(company,400);const plain=await ev(leave,70);
  await ev(()=>{state.paused=false;state.fresh=Object.fromEntries(state.zones.slice(0,6).map(z=>[z,openingWeek]))});const r=await ev(leave,70);
  assert.ok(r.played<30,'Played '+r.played);assert.ok(Math.abs(r.days-70)<.02);assert.equal(await ev(()=>state.fresh),undefined);
  const more=r.rides/plain.rides-1;assert.ok(more>-.02&&more<.1,'It brought '+Math.round(100*more)+'% more rides');
 },
 async 'repeating ones move along with the clock'({ev}){
  await ev(company,90);
  await ev(()=>{adDraft={kind:2,zone:0,repeat:true};if(!launchCampaign())throw Error('No campaign');state.plan={z:1,start:state.clock+30,end:state.clock+90,length:4,cap:10,repeat:true,prepared:0}});
  const at=await ev(()=>[state.plan.start%360,state.campaigns[0].end%360]);const r=await ev(leave,60);assert.ok(r.played<30,'Played '+r.played);
  const now=await ev(()=>({plan:[state.plan.start-state.clock,state.plan.end-state.plan.start],ad:state.campaigns[0].end-state.clock,phase:[state.plan.start%360,state.campaigns[0].end%360]}));
  assert.ok(now.plan[0]>-90&&now.plan[0]<=360&&now.plan[1]===60&&now.ad>0&&now.ad<=720,JSON.stringify(now));
  now.phase.forEach((v,i)=>assert.ok(Math.abs(v-at[i])<1e-6));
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
