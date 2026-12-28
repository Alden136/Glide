// People leaving the stadiums, parks and shops on foot for a ride home.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Stand over a place on a weekday (0 is Monday) and hour with the live loop stopped.
const visit=([name,day,h,k=.2,queue=20])=>{
 ready=false;state.balance=1e7;state.rides=5e5;state.milestone=99;state.rank=2;state.zones=[0,1,2,3,4];
 const p=window.p=spots().list.find(p=>p.name===name);if(!state.zones.includes(p.zone))state.zones.push(p.zone);
 for(const z of state.zones)state.ports[z]=6;state.depots=[{zone:0,tier:3}];if(state.cars<12)deployCars(12-state.cars,1);initDemand();planCharging();state.paused=false;
 for(const c of fleet){c.power=null;c.waiting=true}
 state.clock=360*7+((day-3+7)%7)*360+((h-9)*15)+1;if(weekday()!==day||hour()!==h)throw Error('Clock');
 state.queue[p.zone]=queue;recenter();view.auto=false;view.k=k;[view.x,view.y]=p.at;drawMap();p.people=null;renderTraffic();
};
// Let some of the hour pass with the same riders waiting.
const pass=(s,queue)=>{const at=state.clock;for(let i=0;i<s*10;i++){if(queue!=null)state.queue[p.zone]=queue;state.clock=at+Math.min(12,s)*(i+1)/(s*10);crowdClock=state.clock-.1;crowdsAt=-1e9;renderTraffic()}state.clock=at;crowdClock=at};
const count=()=>{const n=[0,0,0,0];for(const o of p.people||[])if(!o.gone)n[o.stage]++;return n};
const sum=a=>a.reduce((x,y)=>x+y,0);
const checks={
 async 'a crowd gathers when a game lets out, not before or on other days'({see,ev}){
  await see(['Coors Field',4,21]);const [,gates,walking,curbs]=await ev(count);assert.ok(gates>8&&walking>8&&curbs>4,String([gates,walking,curbs]));
  for(const [d,h] of [[4,12],[4,19],[3,21],[4,2]]){await see(['Coors Field',d,h]);assert.equal(sum(await ev(count)),0,d+' '+h)}
  await see(['Denver Zoo',5,15]);assert.ok(sum(await ev(count))>10);
  await see(['Denver Zoo',5,23]);assert.equal(sum(await ev(count)),0,'Closed');
 },
 async 'more waiting riders make a bigger crowd, and cars shrink it'({see,ev}){
  await see(['Coors Field',4,21,.2,2]);const few=await ev(count);await see(['Coors Field',4,21,.2,40]);const many=await ev(count);
  assert.ok(many[1]+many[3]>3*(few[1]+few[3]),String([few,many]));
  await ev(([s,q])=>pass(s,q),[8,40]);const still=await ev(count);await ev(([s,q])=>pass(s,q),[8,2]);const after=await ev(count);
  assert.ok(still[1]+still[3]>25&&after[1]+after[3]<.6*(still[1]+still[3]),String([still,after]));
  assert.ok(await ev(()=>{state.queue[p.zone]=1e5;p.people=null;renderTraffic();pass(8,1e5);return p.people.length<=crowdMost}),'Never too many to draw');
 },
 async 'people come out, wait at the gates, walk to a curb and leave'({see,ev}){
  await see(['Coors Field',4,21]);
  const r=await ev(()=>{const seen=new Map();for(let i=0;i<500;i++){pass(.1,8);for(const o of p.people){const s=seen.get(o)||[];if(s.at(-1)!==(o.gone?'gone':o.stage))s.push(o.gone?'gone':o.stage);seen.set(o,s)}}return [...seen.values()].filter(s=>s[0]===0).map(String)});
  assert.ok(r.includes('0,1,2,3,gone'),[...new Set(r)].join(' '));// Someone may reach the curb and get in at once.
  assert.ok(r.every(s=>'0,1,2,3,gone'.startsWith(s)||s==='0,1,2,gone'),[...new Set(r)].join(' '));
 },
 async 'a car that arrives picks its group up at its own curb'({see,ev}){
  await see(['Coors Field',4,21,.2,40]);
  const r=await ev(()=>{
   const stop=p.curbs[1],c=fleet[2],at=()=>p.curbs.map((_,i)=>p.people.filter(o=>o.curb===i&&o.stage===3&&!o.gone).length);
   while(at()[1]<5){const o=p.people.find(o=>o.stage===1);sendToCurb(p,o,3,1);o.curb=1}
   c.waiting=false;c.pickup=stop;c.p=0;c.arrival=.5;watchBookings();const coming=p.coming,a=at();
   watchBookings();const same=at();c.p=.6;watchBookings();return [coming,p.coming,a,same,at()]});
  assert.deepEqual(r.slice(0,2),[1,0]);assert.deepEqual(r[2],r[3]);assert.equal(r[4][1],r[2][1]-4);r[2][1]=r[4][1]=0;assert.deepEqual(r[4],r[2]);
 },
 async 'nobody stands under the building'({see,ev}){
  for(const [name,d,h] of [['Coors Field',4,21],['Empower Field',6,16],['Ball Arena',5,22],['Elitch Gardens',5,15]])for(const k of [.1,.2,.4]){
   await see([name,d,h,k,40]);
   const r=await ev(()=>{const [px,py]=screen(...p.at),w=p.el.offsetWidth;return p.people.filter(o=>o.stage%2).map(o=>{const [x,y]=o.stage===1?gateSpot(p,o,px,py,w):curbSpot(p,{...o,slot:-.4},px,py,w,0);return Math.abs(x-px)/(w*crowdWidth)+Math.abs(y-py)/(w*crowdDepth)})});
   assert.ok(r.length>8&&Math.min(...r)>=1,name+' '+k+' '+r.length+' '+Math.min(...r));
  }
 },
 async 'nothing shows from far away, in a closed district, with less motion or to save battery'({see,ev}){
  await see(['Coors Field',4,21,.06]);assert.equal(await ev(()=>p.people),null);
  await see(['Coors Field',4,21]);assert.ok(await ev(()=>!!p.people));
  for(const key of ['motion','performance'])assert.equal(await ev(key=>{state.display[key]=true;renderTraffic();const n=p.people;state.display[key]=false;renderTraffic();return n},key),null,key);
  assert.equal(await ev(()=>{state.zones=state.zones.filter(z=>z!==p.zone);drawMap();renderTraffic();return p.people}),null);
 },
 async 'they hold still while the game is paused'({see,ev}){
  await see(['Coors Field',4,21]);
  const r=await ev(()=>{state.paused=true;const look=()=>JSON.stringify(p.people);const a=look();for(let i=0;i<5;i++){crowdsAt=-1e9;renderTraffic()}return a===look()});assert.ok(r);
 },
 async 'a crowd is really drawn, and moves with the map'({see,ev}){
  await see(['Empower Field',6,16,.24,40]);
  const r=await ev(()=>{state.paused=true;for(const z of [0,1,2,3,4])if(z!==p.zone)state.zones=state.zones.filter(n=>n!==z);spots().list=[p];drawMap();const grab=()=>{let n=0,x=0;const keep=traffic.drawImage;traffic.drawImage=(...a)=>{if(a[0].width<40*pixel){n++;x+=a[1]}keep.apply(traffic,a)};renderTraffic();delete traffic.drawImage;return [n,x/n]};fleet.length=0;const a=grab();view.x+=20/view.k;drawMap();const b=grab();return [a,b]});
  assert.ok(r[0][0]>30,String(r));assert.equal(r[0][0],r[1][0]);assert.ok(Math.abs(r[0][1]-20-r[1][1])<.6,String(r));
 },
 async 'a rider waves at the curb, steps in and is gone once on board'({see,ev}){
  await see(['Coors Field',3,12,.2]);
  const r=await ev(()=>{
   const c=fleet[0];clearJourney(c);c.waiting=false;c.power=null;c.pickup=districts[p.zone].stationIds[0];c.from=stops[c.pickup].links[0][0];c.drop=stops[c.pickup].links[1][0];connect(c);[view.x,view.y]=stops[c.pickup].point;selectedCar=c;for(const o of fleet)if(o!==c)o.waiting=true;
   const calls=[],keep=drawRider;drawRider=(...a)=>{calls.push(a);keep(...a)};
   const at=p=>{c.p=p;locateCar(c);calls.length=0;drawTraffic();return calls.map(a=>[Math.round(a[1]-screen(...stops[c.pickup].point)[0]),Math.round(a[2]-screen(...stops[c.pickup].point)[1]),+a[5].toFixed(1),a[4]])};
   const out={coming:at(0),boarding:at(c.arrival+c.board*.5),aboard:at(c.arrival+c.board+.05)};
   state.display.markers=false;out.off=at(0);state.display.markers=true;drawRider=keep;return out});
  assert.deepEqual(r.coming.map(a=>a.slice(0,3)),[[0,0,0]]);assert.deepEqual(r.boarding.map(a=>a.slice(0,3)),[[0,0,.5]]);assert.equal(r.coming[0][3],r.boarding[0][3],'The same person');
  assert.deepEqual(r.aboard,[]);assert.deepEqual(r.off,[]);
 },
 async 'riders wave only while the game runs and motion is on'({ev,see}){
  await see(['Coors Field',3,12]);
  const r=await ev(()=>{const el=document.createElement('canvas');el.width=el.height=80;const c=el.getContext('2d'),shot=clock=>{const was=state.clock;state.clock=clock;c.clearRect(0,0,80,80);drawRider(c,40,60,30,4,0);state.clock=was;return c.getImageData(0,0,80,80).data.join()};
   const moves=new Set([1,1.3,1.6,1.9,2.2].map(shot)).size;state.display.motion=true;const still=new Set([1,1.3,1.6,1.9,2.2].map(shot)).size;state.display.motion=false;
   const looks=new Set(Array.from({length:20},(_,i)=>{c.clearRect(0,0,80,80);drawRider(c,40,60,30,i,0);return c.getImageData(0,0,80,80).data.join()})).size;return [moves,still,looks]});
  assert.ok(r[0]>=4,String(r));assert.equal(r[1],1);assert.ok(r[2]>12,String(r));
 },
 async 'the cars do the same with and without them'({ev}){
  const r=await ev(()=>{
   state.balance=1e7;state.zones=[0,1,2,3,4];for(const z of state.zones)state.ports[z]=6;state.depots=[{zone:0,tier:3}];deployCars(11,1);initDemand();planCharging();
   ready=false;state.paused=false;state.clock=360*8+180;const keep=Math.random;save();const start=JSON.stringify(state);
   const run=show=>{let seed=7;Math.random=()=>(seed=seed*16807%2147483647)/2147483647;const at=JSON.parse(start);for(const k in state)if(!(k in at))delete state[k];Object.assign(state,at);lately={};;resetFleet();const s=spots().list.find(p=>p.name==='Coors Field');let most=0;
    for(let i=0;i<150;i++){advance(.4,true);if(show){view.auto=false;view.k=.2;[view.x,view.y]=s.at;drawMap();crowdsAt=-1e9;renderTraffic();most=Math.max(most,s.people?.length||0)}}
    return [[Math.round(state.balance*100),state.rides,fleet.map(c=>[c.pickup,c.drop,c.p])],most]};
   const a=run(false),b=run(true);Math.random=keep;return [a[0],b[0],b[1]]});
  assert.deepEqual(r[0],r[1]);assert.ok(r[2]>10,'Seen '+r[2]);
 },
 async 'every place in every city can draw its crowd'({ev,p}){
  for(const c of await ev(()=>cityList.map(c=>c.id))){
   const r=await ev(async c=>{ready=false;if(c!==city().id){await switchCity(c)}
    ready=false;state.paused=true;state.display.markers=false;state.zones=[...new Set([...state.zones,...spots().list.map(p=>p.zone)])];initDemand();const out=[];
    for(const p of spots().list){let best=[0];for(let d=0;d<7;d++)for(let h=0;h<24;h++)if(leaving(p,d,h)>best[0])best=[leaving(p,d,h),d,h];
     state.clock=360*7+((best[1]-3+7)%7)*360+((best[2]-9)*15)+1;state.queue[p.zone]=20;view.auto=false;view.k=.25;[view.x,view.y]=p.at;drawMap();p.people=null;renderTraffic();
     if(!(p.people?.length>5)||p.ways.some(w=>!(w.len>0&&w.len<2500)))out.push(p.name+' '+p.people?.length+' '+p.ways?.map(w=>Math.round(w.len)))}
    return out},c);
   assert.deepEqual(r,[],'City '+c);
  }
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2];let failed=0;
 await Promise.all(Object.entries(checks).filter(([n])=>!only||n.includes(only)).map(async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await p.evaluate(list=>{for(const [k,f] of list)window[k]=eval(f)},[['pass',String(pass)],['count',String(count)]]);
   const ev=(f,a)=>p.evaluate(f,a);
   await run({p,ev,see:a=>ev(visit,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 }));
 await browser.close();if(failed)process.exit(1);console.log('Crowds passed');
})();
