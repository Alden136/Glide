// Special requests: what is offered, how a job is counted, paid and ended.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=([zones,cars])=>{
 ready=false;state.paused=true;state.balance=5e6;state.rides=1e5;state.milestone=99;
 const open=[0];while(open.length<zones)open.push([...new Set(open.flatMap(z=>city().neighbors[z]))].filter(z=>!open.includes(z)).sort((a,b)=>a-b)[0]);
 state.zones=open;for(const z of open)state.ports[z]=10;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,1);
 window.ask=(kind,more)=>({kind,from:state.clock,to:state.clock+120,last:state.clock+60,need:50,pay:5000,...more});
 window.job=(...a)=>{state.asks={offers:[],next:1e9,past:[],job:ask(...a)};return state.asks.job};
 ready=true;hud();
};
const checks={
 async 'a new company gets no requests, a small one does'({ev}){
  await ev(company,[1,1]);assert.equal(await ev(()=>{advance(360,true);return state.asks?.offers.length||0}),0);
  await ev(company,[4,12]);
  const r=await ev(()=>{ready=false;let most=0,seen=new Set();for(let i=0;i<24*14;i++){advance(15,true);const a=asksOf();most=Math.max(most,a.offers.length);for(const o of a.offers){seen.add(o.kind);if(o.last<=state.clock||!(o.need>0)||!(o.pay>0||o.riders>=0))throw Error(JSON.stringify(o))}}return [most,seen.size]});
  assert.equal(r[0],2);assert.ok(r[1]>=3,'Different kinds: '+r[1]);
 },
 async 'offers follow the forecast and the games'({ev}){
  await ev(company,[30,60]);
  const r=await ev(()=>{ready=false;advance(360,false);const out=[];
   for(let day=1;day<90;day++)for(const h of [8,14]){state.clock=hourAt(day,h);for(const a of possibleAsks()){
    if(a.kind<2){const w=weatherOn(day);if(!['snow','rain|storm'][a.kind].split('|').includes(w.kind)||a.to!==hourAt(day,w.to))out.push(a)}
    if(a.kind===2&&!spots().list[a.place].games.some(g=>g[0]===weekday()&&hourAt(day,g[1]-2)===a.from))out.push(a);
    if(a.kind===3&&spots().list[a.place].games)out.push(a);
    if(a.to<=a.from||a.last<=a.from-600||a.need<1)out.push(a);
    (window.kinds??=new Set()).add(a.kind)}}
   return [out,[...kinds].sort()]});
  assert.deepEqual(r[0],[]);for(const k of [0,1,2,3,6])assert.ok(r[1].includes(k),'Kind '+k);
 },
 async 'airport requests need the airport'({ev}){
  await ev(company,[8,60]);
  const r=await ev(()=>{const has=()=>possibleAsks().some(a=>a.kind===4),out=[has()];ready=false;for(const i of [21,22,23])state.levels[i]=1;state.levels[1]=8;out.push(!airportLack());currentDay().journeys={4:40};currentDay().seconds=300;out.push(has());return out});
  assert.deepEqual(r,[false,true,true]);
 },
 async 'taking one shows its bar on the map and finishing it pays once'({p,ev}){
  await ev(company,[8,30]);assert.ok(await p.locator('#request-chip').isHidden());
  await ev(()=>{state.asks={offers:[ask(6)],next:1e9,past:[],fresh:state.clock+30};hud()});
  assert.match(await p.locator('#request-chip').innerText(),/^New request · Night shift/);
  await p.locator('#request-chip').click();await p.locator('[data-action=takeask-0]').click();
  assert.match(await p.locator('#panel').innerText(),/0 of 50/);
  await ev(()=>{sheet.close();state.asks.job.have=20;hud()});assert.match(await p.locator('#request-chip').innerText(),/20 of 50 · Night shift/);
  const r=await ev(()=>{const was=[state.balance,state.earned];for(let i=0;i<40;i++)countAsk(fleet[0],1);hud();return [state.balance-was[0],state.earned-was[1],currentDay().requests,!!state.asks.job]});
  assert.deepEqual(r,[5000,5000,5000,false]);assert.ok(await p.locator('#request-chip').isHidden());
  assert.match(await p.locator('#promotion').innerText(),/Request done/);
  await ev(()=>act('report'));assert.match(await p.locator('#day-content').textContent(),/Requests/);
 },
 async 'only the right rides count, and only in time'({ev}){
  await ev(company,[8,30]);
  const r=await ev(()=>{const c={pickup:stops.findIndex(s=>s?.zone===1),drop:stops.findIndex(s=>s?.zone===0),kind:1},out=[];
   const n=(a,ride)=>{job(...a);countAsk(ride,2);return state.asks.job.have||0};
   const at=spots().list[0];
   return [n([5,{zone:1}],c),n([5,{zone:0}],c),n([4],c),n([4],{...c,airport:true}),n([7],c),n([7],{...c,kind:3}),n([2,{place:0}],{...c,pickup:at.curbs[0]}),n([2,{place:0}],{...c,pickup:at.curbs[0],drop:at.curbs[0]})>0,
    n([6,{from:state.clock+30}],c),n([6,{from:state.clock-90,to:state.clock-1}],c)]});
  assert.deepEqual(r,[2,0,0,2,0,2,2,true,0,0]);
 },
 async 'snow is judged when it stops'({p,ev}){
  await ev(company,[8,30]);
  const end=async(missed,taken)=>ev(([missed,taken])=>{const a=job(0,{need:30});weighAsk(missed,taken);const was=state.balance;state.clock=a.to;askHour(false);const n=state.balance-was;hud();return [n,!!state.asks.job]},[missed,taken]);
  assert.deepEqual(await end(20,80),[5000,false]);
  assert.deepEqual(await end(40,60),[0,false],'Nothing is taken away');
  assert.deepEqual(await end(0,0),[0,false]);
  assert.match(await p.locator('#notice').innerText(),/is over/);
 },
 async 'the other reward doubles the riders of a district for a day'({ev}){
  await ev(company,[8,30]);
  assert.deepEqual(await ev(()=>{const was=state.balance;job(6,{pay:undefined,riders:3});countAsk({},60);return [state.fresh[3],state.balance-was,freshRiders(state,3)]}),[360,0,2]);
 },
 async 'cars go to the place of a request, without the upgrade'({ev}){
  await ev(company,[20,60]);
  const r=await ev(()=>{const i=spots().list.findIndex(p=>p.games);const before=hasShuttles(i);job(2,{place:i});const now=[hasShuttles(i),hasShuttles(i+1)];state.asks.job.from=state.clock+30;return [before,...now,hasShuttles(i)]});
  assert.deepEqual(r,[false,true,false,false]);
 },
 async 'dropping one costs nothing and another comes later'({p,ev}){
  await ev(company,[8,30]);
  await ev(()=>{job(6);act('requests')});const was=await ev(()=>state.balance);await p.locator('[data-action=dropask]').click();
  assert.deepEqual(await ev(()=>[!!state.asks.job,state.asks.next>state.clock]),[false,true]);assert.ok(await ev(()=>state.balance)>=was);
  assert.match(await p.locator('#panel').innerText(),/No requests right now/);
  await ev(()=>{job(6);act('requests');countAsk({},60);hud()});
  assert.equal(await p.locator('#promotion').count(),0);
  assert.match(await ev(()=>state.activity[0][2]),/Request done/);
  await ev(()=>sheet.close());assert.match(await p.locator('#promotion').innerText(),/Request done/);
  assert.ok(await ev(()=>{ready=false;state.asks.next=state.clock;for(let i=0;i<48;i++){advance(15,true);if(state.asks.offers.length)return true}return false}));
 },
 async 'time away settles the job and offers nothing'({ev}){
  await ev(company,[8,30]);
  const r=await ev(()=>{ready=false;job(6,{need:10});state.asks.next=0;advance(360*30,false);return [!!state.asks.job,state.asks.offers.length,state.asks.done]});
  assert.deepEqual(r,[false,0,1]);
 },
 async 'each city keeps its own request, and a save keeps it too'({ev}){
  await ev(company,[8,30]);
  const r=await ev(async()=>{state.rank=9;state.balance=1e9;job(6,{have:7});await switchCity(1);const there=!!state.asks?.job;await switchCity(0);const text=JSON.stringify({game:'glide',format:saveFormat,save:JSON.parse(saveText(state))});const back=readSave(text).asks.job.have;
   const bad=[{kind:99},{need:-1},{kind:2},{pay:'x'}].map(more=>{const f=JSON.parse(text);Object.assign(f.save.asks.job,more);try{readSave(JSON.stringify(f));return 'read'}catch{return 'refused'}});return [there,state.asks.job.have>=7,back>=7,bad]});
  assert.deepEqual(r,[false,true,true,['refused','refused','refused','refused']]);
 },
 async 'the page and the bar fit a small phone'({p,ev}){
  await p.setViewportSize({width:320,height:640});await ev(company,[8,30]);
  const wide=await ev(()=>{const out=[],long=spots().list.reduce((m,p)=>p.name.length>spots().list[m].name.length?p.i:m,0),worst={riders:3,pay:undefined,from:state.clock+360,to:state.clock+480};
   job(3,{place:long});state.asks.offers=[ask(3,{place:long,...worst}),ask(5,{zone:7,...worst})];
   state.plan={z:0,cap:1,start:state.clock,end:state.clock+30,run:null,repeat:false};hud();
   const chips=['priority-chip','request-chip'].map(i=>$(i).getBoundingClientRect());if(chips[1].bottom>chips[0].top)out.push('chips overlap');if(chips[1].right>320-52)out.push('chip under the buttons '+chips[1].right);
   delete state.asks.job;act('requests');
   for(const el of sheet.querySelectorAll('.request *')){const b=el.getBoundingClientRect();if(b.right>320||b.left<0)out.push(el.outerHTML.slice(0,80));if(el.children.length===0&&el.innerText&&parseFloat(getComputedStyle(el).fontSize)<13)out.push('small '+el.innerText)}
   for(const l of sheet.querySelectorAll('.ask-line')){const [a,b]=[...l.children].map(e=>e.getBoundingClientRect());if(a.right>b.left+1&&a.bottom>b.top&&b.bottom>a.top)out.push('overlap '+l.innerText)}
   return out});
  assert.deepEqual(wide,[]);
 }
};
(async()=>{
 const browser=await chromium.launch(),todo=Object.entries(checks);let failed=0;
 const worker=async()=>{
  for(let next;next=todo.shift();){
   const [name,check]=next,p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   try{
    await p.goto(process.env.GLIDE_HTML?'file://'+process.env.GLIDE_HTML:url);await p.waitForSelector('#loading',{state:'detached'});
    await check({p,ev:p.evaluate.bind(p)});assert.deepEqual(errors,[]);console.log('ok: '+name);
   }catch(e){failed++;console.error('FAILED '+name+'\n'+String(e.stack).slice(0,600))}
   await p.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Requests passed');
})().catch(e=>{console.error(e);process.exit(1)});
