// City goals: three in every city, each with a lasting reward there.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// A company in one city, with some or all of its districts.
const company=([id,zones,cars=1])=>{
 state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.rank=5;state.styleTold=true;state.goals={count:{},done:[]};
 state.zones=zones==='all'?districts.map((_,i)=>i):zones;for(const z of state.zones)state.ports[z]=6;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();if(cars>1)deployCars(cars-1,1);save();
};
const move=async id=>{
 state.paused=true;state.balance=1e7;state.rank=5;state.styleTold=true;state.others={[id]:{...initial(id),cars:1,zones:[0],dividend:0}};
 for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[id][k];
 await loadWorld(cityList[id]);await switchCity(id);if(city().id!==id)throw Error('Still in '+cityName());
};
// Set the clock to a weekday (0 is Monday) and hour in the second week.
const at=([day,h])=>{state.clock=360*7+((day-3+7)%7)*360+((h-9)*15);if(weekday()!==day||hour()!==h)throw Error('Clock '+[weekday(),hour()])};
const finish=list=>{state.goals.done=list};
// Finish rides between curbs, as the ride loop does. Places go by their number.
const ride=trips=>{for(const [from,to,extra={},riders=1] of trips){
 const curb=x=>typeof x==='string'?spots().list[+x].curbs[0]:x;
 countGoals({model:1,pickup:curb(from),drop:curb(to),miles:2,...extra},riders);
}};
const table=[
 ['Denver',['Open 40 districts','5% more riders'],['Season tickets','Game rides pay 25% more'],['50 airport rides','Airport rides pay 15% more']],
 ['Aurora',['Open 35 districts','5% more riders'],['Shopping spree','Both get 20% more visitors'],['Good neighbors','Those rides pay 15% more']],
 ['Boulder',['Open all 22 districts','10% more riders'],['Game day','Folsom rides pay 25% more'],['Sunny city','Charging costs 25% less']],
 ['Colorado Springs',['Open 20 districts','5% more riders'],['Sightseeing','All three get 20% more visitors'],['Long roads','Long rides pay 10% more']],
 ['Fort Collins',['Open 25 districts','5% more riders'],['Old Town nights','Evening rides pay 10% more'],['Nobody left behind','Riders wait longer']],
 ['Lakewood',['Open 25 districts','5% more riders'],['Encore','Red Rocks rides pay 25% more'],['Dinner rush','Casa Bonita gets 25% more visitors']],
 ['Arvada',['Open 25 districts','5% more riders'],['Night on the town','All three get 20% more visitors'],['Two neighbors','Those rides pay 15% more']],
 ['Westminster',['Open 30 districts','5% more riders'],['Wings and waves','Both get 25% more visitors'],['Early birds','Those rides pay 15% more']],
 ['Salt Lake City',['Open 20 districts','5% more riders'],['Capitol to campus','Both get 20% more visitors'],['Home crowd','Game rides pay 25% more']],
 ['Thornton',['Open 30 districts','5% more riders'],['Family day out','All three get 20% more visitors'],['Weekend town','Weekend rides pay 10% more']],
 ['Centennial',['Open 40 districts','5% more riders'],['Grand tour','All five get 15% more visitors'],['Office crowd','Those rides pay 15% more']],
 ['Broomfield',['Open 40 districts','5% more riders'],['Street fair','Main Street gets 25% more visitors'],['In the middle','Those rides pay 15% more']],
 ['Phoenix',['Open 45 districts','5% more riders'],['Frequent flyers','The airport gets 25% more visitors'],['After sunset','Those rides pay 15% more']],
 ['San Francisco',['Open 45 districts','5% more riders'],['Postcards','All three get 20% more visitors'],['Into the fog','Those rides pay 15% more']],
 ['Las Vegas',['Open 45 districts','5% more riders'],['Showtime','Show and game rides pay 25% more'],['Wide awake','Those rides pay 15% more']],
 ['Seattle',['Open 50 districts','5% more riders'],['Over the canal','Those rides pay 15% more'],['Rain or shine','Those rides pay 15% more']],
 ['Los Angeles',['Open 50 districts','5% more riders'],['Beach weekend','Both get 25% more visitors'],['Rush hour','Those rides pay 15% more']],
 ['Grand Junction',['Open 45 districts','5% more riders'],['Canyons and vineyards','Both get 25% more visitors'],['Over the river','Those rides pay 15% more']],
 ['Chicago',['Open 50 districts','5% more riders'],['Both sides of town','Game rides pay 25% more'],['Loop commuters','Those rides pay 15% more']],
 ['Miami',['Open 50 districts','5% more riders'],['Fly and cruise','Both get 25% more visitors'],['Over the bay','Those rides pay 15% more']],
 ['Austin',['Open 50 districts','5% more riders'],['Live music','Both get 25% more visitors'],['Festival season','Those rides pay 50% more']],
 ['Pueblo',['Open 40 districts','5% more riders'],['Steel City','All four get 20% more visitors'],['Out to Pueblo West','Those rides pay 15% more']],
 ['Washington, D.C.',['Open 50 districts','5% more riders'],['Capital sights','All three get 20% more visitors'],['Days off','Those rides pay 50% more']],
 ['Mesa',['Open 35 districts','5% more riders'],['Mesa sights','All three get 20% more visitors'],['Winter visitors','Those rides pay 30% more']],
 ['Long Island',['Open 50 districts','5% more riders'],['Island sights','All three get 20% more visitors'],['Summer weekends','Those rides pay 40% more']]
];
const close=(a,b,by=.02)=>assert.ok(Math.abs(a-b)<by,a+' instead of '+b);
const checks={
 async 'every city has the three goals it was promised'({ev}){
  const r=await ev(()=>cityList.map((c,i)=>[c.name,...cityGoals[i].map(g=>[g.name,g.gain])]));
  assert.deepEqual(r.map(c=>c[0]),table.map(c=>c[0]));
  r.forEach((c,i)=>c.slice(1).forEach(([name,gain],k)=>{assert.equal(name,table[i][k+1][0]);assert.ok(gain.startsWith(table[i][k+1][1]),gain)}));
  const used=await ev(()=>cityList.map((c,i)=>cityGoals[i].flatMap(g=>g.places||[]).every(p=>c.places[p])));assert.ok(used.every(Boolean));
 },
 async 'opening districts finishes the first goal of every city'({ev}){
  const r=await ev(()=>{state.rank=5;state.styleTold=true;const need=[40,35,22,20,25,25,25,30,20,30,40,40,45,45,45,50,50,45,50,50,50,40,50,35,50],out=[];
   for(const c of cityList){const n=need[c.id],b=c.id?(state.others??={})[c.id]={...initial(c.id),cars:1,zones:[...Array(n-1).keys()],dividend:100,size:100}:state;
    if(!c.id){state.zones=[...Array(n-1).keys()];initDemand()}
    checkGoals();const was=goalDone(c.id,0),paid=b.dividend;b.zones=[...Array(n).keys()];if(!c.id)initDemand();checkGoals();out.push([was,goalDone(c.id,0),n===c.neighbors.length||n<c.neighbors.length,c.id?b.dividend>paid:true])}
   return out});
  for(const x of r)assert.deepEqual(x,[false,true,true,true],JSON.stringify(r));
  assert.equal(await ev(()=>cityList[2].neighbors.length),22);
 },
 async 'more riders come once the districts are open'({ev}){
  await ev(company,[0,'all']);
  const r=await ev(()=>{const sum=()=>state.zones.reduce((n,z)=>n+marketDemand(z),0),a=sum();state.goals.done=[1,2];const b=sum();state.goals.done=[0];return [a,b,sum()]});
  assert.equal(r[0],r[1]);close(r[2]/r[0],1.05,1e-6);
  // A city without you grows by the same share.
  const o=await ev(()=>{const b=state.others={2:{...initial(2),zones:[...Array(22).keys()],cars:20,goals:{count:{},done:[]}}},was=citySize(b[2],cityList[2]).demand;b[2].goals.done=[0];return citySize(b[2],cityList[2]).demand/was});close(o,1.1,1e-6);
 },
 async 'season tickets need all four places'({ev}){
  await ev(company,[0,'all']);
  await ev(ride,Array(25).fill(['6',300]));await ev(ride,Array(20).fill([300,'4']));await ev(ride,Array(20).fill(['5',300]));
  assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(0,1)]),[[20,20,20,0],false]);
  await ev(ride,Array(18).fill(['9',300]));await ev(ride,[['9',300,{},2]]);
  assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(0,1)]),[[20,20,20,20],true]);
  await ev(ride,[['6',300]]);assert.deepEqual(await ev(()=>state.goals.done),[1]);
  // From one of them to another is a ride for both.
  await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[['6','5']]);assert.deepEqual(await ev(()=>state.goals.count[1]),[1,0,1,0]);
 },
 async 'game rides pay more around a game, at every ground'({ev}){
  await ev(company,[0,'all']);
  const fare=()=>ev(()=>{const f=(a,b)=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),far=300,[coors,ball]=[4,5].map(i=>spots().list[i].curbs[0]);return [f(far,coors),f(coors,far),f(far,ball),f(far,301)]});
  const see=async when=>{await ev(at,when);await ev(finish,[]);const a=await fare();await ev(finish,[1]);const b=await fare();return b.map((v,i)=>+(v/a[i]).toFixed(2))};
  assert.deepEqual(await see([1,17]),[1.25,1.25,1,1]); // Tuesday, before Coors Field at 6 PM
  assert.deepEqual(await see([1,21]),[1.25,1.25,1,1]);
  assert.deepEqual(await see([1,11]),[1,1,1,1]);assert.deepEqual(await see([0,18]),[1,1,1,1]);
  assert.deepEqual(await see([3,20]),[1,1,1.25,1]); // Thursday at Ball Arena
 },
 async 'airport rides count both ways and then pay more'({ev}){
  await ev(company,[0,'all']);
  await ev(()=>{for(let i=0;i<9;i++){countGoals({pickup:33,drop:terminal,airport:true,miles:25},1);countGoals({pickup:terminal,drop:33,airport:true,miles:25},1)}});
  assert.deepEqual(await ev(()=>state.goals.count[2]),[18]);
  await ev(ride,[[300,301,{miles:25}]]);assert.deepEqual(await ev(()=>state.goals.count[2]),[18]);
  const fare=()=>ev(()=>{const c={model:1,tripsDone:0,battery:1};state.levels[23]=1;express(c,33,false);return c.fare}),was=await fare();
  assert.equal(await ev(()=>goalDone(0,2)),false);await ev(()=>{for(let i=0;i<32;i++)countGoals({pickup:33,drop:terminal,airport:true,miles:25},1)});assert.ok(await ev(()=>goalDone(0,2)));
  close(await fare()/was,1.15);
 },
 async 'the airport goal says what keeps cars from going'({ev,p}){
  await ev(company,[0,'all',40]);await ev(()=>{for(const i of [1,21,22,23])state.levels[i]=0;fleet.forEach(c=>c.model=0)});
  const hint=async()=>{await ev(()=>act('stats'));const card=await p.locator('#panel .goal-card').innerText();await ev(()=>act('goals-0'));const row=p.locator('#panel .goal-lack');return [await row.count()?(await row.innerText()).trim():'',/Needs|range/.test(card)]};
  assert.deepEqual(await hint(),['Needs Airport Permit',true]);
  await p.locator('#panel .goal-lack').click();assert.deepEqual(await ev(()=>[menu,picked]),['upgrades',23]);
  // A Compact cannot make it that far until its battery is better.
  await ev(()=>{for(const i of [21,22,23])state.levels[i]=1});assert.deepEqual(await hint(),['Cars need 27 mi of range',true]);
  await p.locator('#panel .goal-lack').click();assert.deepEqual(await ev(()=>[menu,picked]),['upgrades',1]);
  await ev(()=>fleet[3].model=2);assert.deepEqual(await hint(),['',false]);
  await ev(()=>{fleet[3].model=0;state.levels[1]=3});assert.deepEqual(await hint(),['',false]);
  await ev(()=>{state.levels[23]=0;state.goals.done=[2]});assert.deepEqual(await hint(),['',false]);
 },
 async 'the ride loop counts what it brings, and saves keep it'({ev,p}){
  await ev(company,[0,'all',160]);
  await ev(()=>advance(1440,false));
  const r=await ev(()=>[state.goals.count[1],[6,4,5,9].map(i=>state.reports.reduce((n,d)=>n+(d.places?.[i]?.[0]||0),0))]);
  assert.ok(r[1].some(n=>n>3),JSON.stringify(r));assert.deepEqual(r[0],r[1].map(n=>Math.min(20,n)));
  await ev(()=>{save()});await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.deepEqual(await ev(()=>state.goals.count[1]),r[0]);
 },
 async 'rides between Aurora and Denver count from both sides'({ev}){
  await ev(async()=>{state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.rank=5;state.styleTold=true;state.zones=districts.map((_,i)=>i);for(const z of state.zones)state.ports[z]=6;state.depots=[{zone:0,tier:4}];
   state.others={1:{...initial(1),cars:1,zones:cityList[1].neighbors.map((_,i)=>i),dividend:0}};for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[1][k];
   await loadWorld(cityList[1]);initDemand();planCharging();deployCars(150,2);advance(600,false)});
  const from=await ev(()=>({n:state.others[1].goals.count[2]?.[0]||0,own:state.goals.count[2],rides:currentDay().accepted}));
  assert.ok(from.n>10&&from.n<=300,JSON.stringify(from));assert.equal(from.own,undefined);
  const pay=()=>ev(()=>{const i=crossings.findIndex(x=>x.to===1&&!x.express),f=o=>passengerFare({model:1,pickup:300,drop:301,...o},4,false,true,3);return [f({intercity:1,crossing:i}),f({intercity:2,crossing:i}),f({})]});
  const was=await pay();await ev(()=>{state.others[1].goals.done=[2]});const now=await pay();close(now[0]/was[0],1.15);close(now[1]/was[1],1.15);assert.equal(now[2],was[2]);
  await ev(()=>{state.others[1].goals.done=[]});await ev(()=>switchCity(1));assert.equal(await ev(()=>city().id),1);
  assert.equal(await ev(()=>state.goals.count[2][0]),from.n);
  await ev(()=>{countGoals({pickup:5,drop:6,intercity:1,crossing:crossings.findIndex(x=>x.to===0),miles:3},1)});assert.equal(await ev(()=>state.goals.count[2][0]),Math.min(300,from.n+1));
  // Rides into Centennial neither count nor pay more.
  const far=await ev(()=>{const i=crossings.findIndex(x=>x.to===10),ride={model:1,pickup:300,drop:301,intercity:1,crossing:i},fare=()=>passengerFare(ride,4,false,true,3);
   state.goals.count={};state.goals.done=[];countGoals({...ride,miles:3},5);const plain=fare();state.goals.done=[2];return [state.goals.count[2],fare()/plain]});
  assert.deepEqual(far,[undefined,1]);
 },
 async 'Arvada counts rides with each neighbor from both sides'({ev,p}){
  await ev(async()=>{state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.rank=5;state.styleTold=true;state.others={};for(const id of [5,6]){state.others[id]={...initial(id),cars:1,zones:cityList[id].neighbors.map((_,i)=>i),dividend:0};for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[id][k]}});
  // Rides between Denver and Arvada. Those into Lakewood are none of Arvada's business.
  const go=(to,n)=>ev(([to,n])=>{const i=crossings.findIndex(x=>x.to===to&&!x.express);countGoals({pickup:5,drop:6,intercity:1,crossing:i,miles:3},n)},[to,n]),count=()=>ev(()=>branchOf(6).goals?.count[2]);
  await go(5,9);assert.equal(await count(),undefined);await go(6,30);assert.deepEqual(await count(),[30,0]);
  await ev(()=>switchCity(5));await go(0,9);assert.deepEqual(await count(),[30,0]);await go(6,99);assert.deepEqual(await count(),[30,99]);
  await ev(()=>switchCity(6));await go(5,1);await go(0,69);assert.deepEqual([await count(),await ev(()=>goalDone(6,2))],[[99,100],false]);
  await ev(()=>act('goals-6'));const page=await p.locator('.goal-page').nth(2).innerText();assert.match(page,/Denver\s+99 \/ 100/);assert.match(page,/Lakewood\s+100 \/ 100/);
  await go(0,1);assert.equal(await ev(()=>goalDone(6,2)),true);
  // The two it names pay more, and Westminster does not.
  assert.deepEqual(await ev(()=>[0,5,7].map(to=>{const i=crossings.findIndex(x=>x.to===to),fare=done=>{state.goals.done=done;return passengerFare({model:1,pickup:300,drop:301,intercity:1,crossing:i},4,false,true,3)};return +(fare([2])/fare([])).toFixed(2)})),[1.15,1.15,1]);
 },
 async 'a night on the town only counts after five'({ev}){
  await ev(move,6);await ev(company,[6,'all']);
  const go=list=>ev(ride,list),many=(n,x)=>Array(n).fill([x,300]);
  await ev(at,[4,14]);await go(many(9,'0'));assert.equal(await ev(()=>state.goals?.count[1]),undefined);
  await ev(at,[4,19]);await go([...many(20,'0'),...many(20,'1'),...many(19,'2')]);assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(6,1)]),[[20,20,19],false]);
  await go(many(1,'2'));assert.equal(await ev(()=>goalDone(6,1)),true);
 },
 async 'Westminster counts early rides, and pays more for them after'({ev}){
  await ev(move,7);await ev(company,[7,'all']);
  const early=n=>ev(ride,[[300,301,{},n]]),count=()=>ev(()=>state.goals.count[2]);
  for(const h of [5,9]){await ev(at,[2,h]);await early(50)}assert.equal(await count(),undefined,'Only from 6 to 9 AM');
  await ev(at,[2,6]);await early(250);await ev(at,[6,8]);await early(149);assert.deepEqual([await count(),await ev(()=>goalDone(7,2))],[[399],false]);
  await early(1);assert.equal(await ev(()=>goalDone(7,2)),true);
  const fare=()=>ev(()=>passengerFare({model:1,pickup:300,drop:301},400,false,true,3));
  for(const [h,gain] of [[5,1],[6,1.15],[8,1.15],[9,1]]){await ev(at,[2,h]);await ev(finish,[]);const was=await fare();await ev(finish,[2]);close(await fare()/was,gain)}
 },
 async 'Westminster fills its butterfly house and water park'({ev}){
  await ev(move,7);await ev(company,[7,'all']);
  assert.deepEqual(await ev(()=>spots().list.slice(0,2).map(p=>p.name).sort()),['Butterfly Pavilion','Water World']);
  await ev(ride,[...Array(50).fill(['0',300]),...Array(49).fill([300,'1'])]);assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(7,1)]),[[50,49],false]);
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();
  await ev(ride,[['1',300]]);assert.equal(await ev(()=>goalDone(7,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1.25,1.25,1,1,1]);
 },
 async 'Thornton counts its family places and its weekends'({ev}){
  await ev(move,9);await ev(company,[9,'all']);
  assert.deepEqual(await ev(()=>[0,1,3].map(i=>spots().list[i].name)),['Carpenter Park','Denver Premium Outlets','Boondocks Fun Center']);
  await ev(at,[2,12]);await ev(ride,[...Array(40).fill(['0',300]),...Array(40).fill([300,'1']),...Array(39).fill(['3',300])]);
  assert.deepEqual(await ev(()=>[state.goals.count[1],state.goals.count[2],goalDone(9,1)]),[[40,40,39],undefined,false]);
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();
  await ev(ride,[['3',300]]);assert.equal(await ev(()=>goalDone(9,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1.2,1.2,1,1.2,1]);
  const go=n=>ev(ride,[[300,301,{},n]]);
  await ev(at,[4,23]);await go(50);assert.equal(await ev(()=>state.goals.count[2]),undefined,'Friday is no weekend');
  await ev(at,[5,10]);await go(600);await ev(at,[6,20]);await go(399);assert.deepEqual(await ev(()=>[state.goals.count[2],goalDone(9,2)]),[[999],false]);
  await go(1);assert.equal(await ev(()=>goalDone(9,2)),true);
  const fare=()=>ev(()=>passengerFare({model:1,pickup:300,drop:301},400,false,true,3));
  for(const [d,gain] of [[4,1],[5,1.1],[6,1.1],[0,1]]){await ev(at,[d,12]);await ev(finish,[]);const plain=await fare();await ev(finish,[2]);close(await fare()/plain,gain)}
 },
 async 'Centennial counts the five places of its tour and rides home from the offices'({ev}){
  await ev(move,10);await ev(company,[10,'all']);
  assert.deepEqual(await ev(()=>spots().list.map(p=>p.name)),['Fiddler’s Green Amphitheatre','Park Meadows','Hudson Gardens','Main Street Littleton','Centennial Airport','Arapahoe Community College']);
  await ev(at,[2,12]);await ev(ride,[0,1,2,3,4].flatMap(i=>Array(i<4?75:74).fill([''+i,300])));
  assert.deepEqual(await ev(()=>[state.goals.count[1],state.goals.count[2],goalDone(10,1)]),[[75,75,75,75,74],undefined,false]);
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();
  await ev(ride,[[300,'4']]);assert.equal(await ev(()=>goalDone(10,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1.15,1.15,1.15,1.15,1.15,1]);
  const go=n=>ev(ride,[[300,301,{},n]]);
  for(const t of [[2,15],[2,19],[5,17],[6,17]]){await ev(at,t);await go(50)}assert.equal(await ev(()=>state.goals.count[2]),undefined,'Only on weekdays from 4 to 7 PM');
  await ev(at,[0,16]);await go(250);await ev(at,[4,18]);await go(149);assert.deepEqual(await ev(()=>[state.goals.count[2],goalDone(10,2)]),[[399],false]);
  await go(1);assert.equal(await ev(()=>goalDone(10,2)),true);
  const fare=()=>ev(()=>passengerFare({model:1,pickup:300,drop:301},400,false,true,3));
  for(const [t,gain] of [[[1,15],1],[[1,16],1.15],[[4,18],1.15],[[1,19],1],[[5,17],1]]){await ev(at,t);await ev(finish,[]);const plain=await fare();await ev(finish,[2]);close(await fare()/plain,gain)}
 },
 async 'Broomfield counts Friday evenings on Main Street and rides with three neighbors'({ev,p}){
  await ev(move,11);await ev(company,[11,'all']);
  assert.deepEqual(await ev(()=>spots().list.map(p=>p.name)),['FlatIron Crossing','Rocky Mountain Metro Airport','Main Street Louisville','Waneka Lake','Broomfield Amphitheater']);
  for(const t of [[4,16],[3,19],[5,19]]){await ev(at,t);await ev(ride,Array(9).fill(['2',300]))}
  await ev(at,[4,19]);assert.ok(await ev(()=>[17,18,19,20].every(h=>flow(spots().list[2],'leave',4,h)>.3)),'Main Street has visitors on Friday evenings');
  await ev(ride,[['0',300],['4',300]]);assert.equal(await ev(()=>state.goals.count[1]),undefined,'Only Main Street on Friday from 5 PM');
  await ev(ride,Array(19).fill(['2',300]));assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(11,1)]),[[19],false]);
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();
  await ev(ride,[[300,'2']]);assert.equal(await ev(()=>goalDone(11,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1,1,1.25,1,1]);
  const go=(to,n)=>ev(([to,n])=>countGoals({pickup:5,drop:6,intercity:1,crossing:crossings.findIndex(x=>x.to===to),miles:3},n),[to,n]);
  await go(2,35);await go(7,30);await go(9,29);assert.deepEqual(await ev(()=>[state.goals.count[2],goalDone(11,2)]),[[30,30,29],false]);
  await ev(()=>act('goals-11'));const page=await p.locator('.goal-page').nth(2).innerText();for(const line of [/Boulder\s+30 \/ 30/,/Westminster\s+30 \/ 30/,/Thornton\s+29 \/ 30/])assert.match(page,line);
  await go(9,1);assert.equal(await ev(()=>goalDone(11,2)),true);
  assert.deepEqual(await ev(()=>[2,7,9].map(to=>{const i=crossings.findIndex(x=>x.to===to),fare=done=>{state.goals.done=done;return passengerFare({model:1,pickup:300,drop:301,intercity:1,crossing:i},4,false,true,3)};return +(fare([2])/fare([])).toFixed(2)})),[1.15,1.15,1.15]);
 },
 async 'Phoenix counts airport rides and rides after sunset'({ev}){
  await ev(move,12);await ev(company,[12,'all']);
  await ev(at,[2,12]);await ev(ride,[['1',300]]);assert.deepEqual(await ev(()=>state.goals.count),{});
  await ev(ride,Array(399).fill(['0',300]));assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(12,1)]),[[399],false]);
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();await ev(ride,[[300,'0']]);assert.equal(await ev(()=>goalDone(12,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1.25,...Array(9).fill(1)]);
  const go=n=>ev(n=>countGoals({pickup:300,drop:301,miles:3},n),n);
  for(const h of [4,12,18]){await ev(at,[2,h]);await go(50)}assert.equal(await ev(()=>state.goals.count[2]),undefined);
  await ev(at,[2,19]);await go(1500);await ev(at,[2,3]);await go(1500);assert.equal(await ev(()=>goalDone(12,2)),true);
  const fare=()=>ev(()=>passengerFare({model:1,pickup:300,drop:301},4,false,true,3));
  for(const [h,gain] of [[18,1],[19,1.15],[2,1.15],[4,1]]){await ev(at,[2,h]);await ev(finish,[]);const plain=await fare();await ev(finish,[2]);close(await fare()/plain,gain)}
 },
 async 'San Francisco counts postcard places and rides in the fog'({ev}){
  await ev(move,13);await ev(company,[13,'all']);await ev(at,[2,12]);
  await ev(()=>{window.sky=kind=>{const day={kind,from:0,to:24};weatherOn=()=>day;skyMemo={}};sky('clear')});
  const crowd=()=>ev(()=>spots().list.map((_,i)=>visitorGain(i))),was=await crowd();
  for(const [k,n] of [['0',75],['4',75],['5',74]])await ev(ride,Array(n).fill([k,300]));
  assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(13,1)]),[[75,75,74],false]);await ev(ride,[[300,'5']]);assert.equal(await ev(()=>goalDone(13,1)),true);
  assert.deepEqual((await crowd()).map((n,i)=>+(n/was[i]).toFixed(2)),[1.2,1,1,1,1.2,1.2,1,1,1,1,1,1]);
  const go=n=>ev(n=>countGoals({pickup:300,drop:301,miles:3},n),n);
  await go(50);await ev(()=>sky('rain'));await go(50);assert.equal(await ev(()=>state.goals.count[2]),undefined);
  await ev(()=>sky('fog'));await go(1999);assert.equal(await ev(()=>goalDone(13,2)),false);await go(1);assert.equal(await ev(()=>goalDone(13,2)),true);
  const fare=()=>ev(()=>passengerFare({model:1,pickup:300,drop:301},4,false,true,3));
  for(const [kind,gain] of [['clear',1],['rain',1],['fog',1.15]]){await ev(k=>sky(k),kind);await ev(finish,[]);const plain=await fare();await ev(finish,[2]);close(await fare()/plain,gain)}
 },
 async 'Los Angeles counts weekend trips to the beach and rides at rush hour'({ev}){
  await ev(move,16);await ev(company,[16,'all']);
  assert.deepEqual(await ev(()=>cityGoals[16][1].places.map(i=>city().places[i].name)),['Santa Monica Pier','Venice Beach']);
  await ev(at,[4,14]);await ev(ride,[['2','3',{},50]]);assert.equal(await ev(()=>state.goals.count[1]?.[0]||0),0,'Friday is no weekend');
  await ev(at,[5,14]);await ev(ride,[['2','7',{},75],['3','7',{},74]]);assert.equal(await ev(()=>goalDone(16,1)),false);
  await ev(at,[6,14]);await ev(ride,[['7','3']]);assert.equal(await ev(()=>goalDone(16,1)),true);
  const visitors=()=>ev(()=>[2,3,1].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.25,1.25,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  // Weekdays from 6 to 9 AM and from 4 to 7 PM.
  const fare=()=>ev(()=>passengerFare({model:1,pickup:0,drop:9},4,false,true,3));
  for(const [day,h,gain] of [[1,5,1],[1,6,1.15],[1,8,1.15],[1,9,1],[2,15,1],[2,16,1.15],[4,18,1.15],[4,19,1],[5,8,1],[6,17,1]]){
   await ev(at,[day,h]);await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[0,9]]);
   assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),gain>1?1:0,day+' at '+h);
   const was=await fare();await ev(finish,[2]);close(await fare()/was,gain);
  }
  await ev(at,[0,17]);await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[0,9,{},2999]]);assert.equal(await ev(()=>goalDone(16,2)),false);
  await ev(ride,[[0,9]]);assert.equal(await ev(()=>goalDone(16,2)),true);
 },
 async 'Chicago counts games at both ballparks and rush hours downtown'({ev}){
  await ev(move,18);await ev(company,[18,'all']);
  assert.deepEqual(await ev(()=>cityGoals[18][1].places.map(i=>city().places[i].name)),['Wrigley Field','Rate Field']);
  await ev(at,[2,19]);await ev(ride,[['4','1',{},50]]);assert.equal(await ev(()=>state.goals.count[1]?.[0]||0),0,'No game at Wrigley Field on a Wednesday');
  await ev(ride,[['9','1',{},50]]);await ev(at,[1,20]);await ev(ride,[['1','4',{},49],['9','1']]);assert.deepEqual(await ev(()=>state.goals.count[1]),[49,50]);
  await ev(ride,[['4','1']]);assert.equal(await ev(()=>goalDone(18,1)),true);
  // Downtown reaches from the river to the museums.
  assert.deepEqual(await ev(()=>districts.map((_,i)=>i).filter(downtown).map(byName)),['The Loop','River North','West Loop','South Loop','Grant Park','Streeterville','Museum Campus']);
  const curb=name=>ev(name=>stops.findIndex(s=>s?.zone===districts.findIndex((_,i)=>byName(i)===name)),name),loop=await curb('The Loop'),north=await curb('Lakeview'),south=await curb('Hyde Park');
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  for(const [day,h,a,b,gain] of [[1,8,north,loop,1.15],[1,17,loop,south,1.15],[1,17,north,south,1],[1,12,north,loop,1],[5,8,north,loop,1]]){
   await ev(at,[day,h]);await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[a,b]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),gain>1?1:0,day+' at '+h);
   const was=await fare(a,b);await ev(finish,[2]);close(await fare(a,b)/was,gain);
  }
  await ev(at,[0,17]);await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[loop,north,{},1999]]);assert.equal(await ev(()=>goalDone(18,2)),false);
  await ev(ride,[[loop,south]]);assert.equal(await ev(()=>goalDone(18,2)),true);
 },
 async 'Pueblo counts visits to its sights and rides to Pueblo West'({ev}){
  await ev(move,21);await ev(company,[21,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>cityGoals[21][1].places.map(i=>city().places[i].name)),['Arkansas Riverwalk','Union Depot','Rosemount Museum','Pueblo Steel Mill']);
  await ev(ride,[['1','9',{},30],['2','9',{},30],['9','3',{},30],['5','9',{},29]]);assert.equal(await ev(()=>goalDone(21,1)),false);
  await ev(ride,[['5','9']]);assert.equal(await ev(()=>goalDone(21,1)),true);
  const visitors=()=>ev(()=>[1,2,3,5,0].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.2,1.2,1.2,1.2,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  const [town,mall,west,lake]=await ev(()=>['Downtown Pueblo','Dillon','Pueblo West','Lake Pueblo'].map(n=>districts.findIndex(d=>d.name===n)).map(z=>stops.findIndex(s=>s.zone===z)));
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  for(const [a,b,gain] of [[town,west,1.15],[lake,mall,1.15],[town,mall,1],[west,lake,1]]){
   await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[a,b]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),gain>1?1:0);
   const was=await fare(a,b);await ev(finish,[2]);close(await fare(a,b)/was,gain);
  }
 },
 async 'Washington counts visits to its sights and rides on public holidays'({ev}){
  await ev(move,22);await ev(company,[22,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>cityGoals[22][1].places.map(i=>city().places[i].name)),['U.S. Capitol','White House','Lincoln Memorial']);
  await ev(ride,[['0','4',{},75],['4','1',{},75],['3','4',{},74]]);assert.equal(await ev(()=>goalDone(22,1)),false);
  await ev(ride,[['3','4']]);assert.equal(await ev(()=>goalDone(22,1)),true);
  const visitors=()=>ev(()=>[0,1,3,2].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.2,1.2,1.2,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  // Independence Day is a Thursday in summer; the day before it is an ordinary one.
  const noon=day=>ev(day=>{state.clock=(day*24+3)*15;return dayOff()},day),fare=()=>ev(()=>passengerFare({model:1,pickup:0,drop:300},4,false,true,3));
  for(const [day,off] of [[6,false],[7,true]]){
   await ev(()=>{state.goals={count:{},done:[]}});assert.equal(await noon(day),off);
   await ev(ride,[[0,300,{},1499]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),off?1499:0);
   const was=await fare();await ev(finish,[2]);close(await fare()/was,off?1.5:1);
  }
  await ev(()=>{state.goals={count:{2:[1499]},done:[]}});await ev(ride,[[0,300]]);assert.equal(await ev(()=>goalDone(22,2)),true);
 },
 async 'Mesa counts visits to its sights and winter rides of its visitors'({ev}){
  await ev(move,23);await ev(company,[23,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>cityGoals[23][1].places.map(i=>city().places[i].name)),['Sloan Park','Mesa Arizona Temple','Mesa Arts Center']);
  const [resort,plain,other]=await ev(()=>['Venture Out','Dobson Ranch','Whitman'].map(n=>districts.findIndex(d=>d.name===n)).map(z=>stops.findIndex(s=>s.zone===z)));
  await ev(ride,[['0',plain,{},40],[plain,'1',{},40],['2',plain,{},39]]);assert.equal(await ev(()=>goalDone(23,1)),false);
  await ev(ride,[['2',plain]]);assert.equal(await ev(()=>goalDone(23,1)),true);
  const visitors=()=>ev(()=>[0,1,2].map(i=>visitorGain(i)));
  await ev(finish,[]);const before=await visitors();await ev(finish,[1]);(await visitors()).forEach((v,i)=>close(v/before[i],1.2));
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  // The first winter starts on day 18, and day 11 is in fall.
  for(const [day,a,b,gain] of [[19,resort,plain,1.3],[19,plain,resort,1.3],[19,plain,other,1],[11,resort,plain,1]]){
   await ev(day=>{state.goals={count:{},done:[]};state.clock=(day*24+3)*15},day);assert.equal(await ev(()=>seasonOf(dayAt())),day===19?3:2);
   await ev(ride,[[a,b]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),gain>1?1:0);
   const was=await fare(a,b);await ev(finish,[2]);close(await fare(a,b)/was,gain);
  }
 },
 async 'Long Island counts visits to its sights and summer weekends at the East End'({ev}){
  await ev(move,24);await ev(company,[24,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>cityGoals[24][1].places.map(i=>city().places[i].name)),['Jones Beach','Montauk Point Lighthouse','The Big Duck']);
  const [east,plain,other]=await ev(()=>['Southampton','Hicksville','Syosset'].map(n=>districts.findIndex(d=>d.name===n)).map(z=>stops.findIndex(s=>s.zone===z)));
  await ev(ride,[['0',plain,{},50],[plain,'2',{},50],['3',plain,{},49]]);assert.equal(await ev(()=>goalDone(24,1)),false);
  await ev(ride,[['3',plain]]);assert.equal(await ev(()=>goalDone(24,1)),true);
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  // Day 8 is a Friday in summer, day 7 the day before and day 15 a Friday in fall.
  for(const [day,a,b,gain] of [[8,east,plain,1.4],[10,plain,east,1.4],[8,plain,other,1],[7,east,plain,1],[15,east,plain,1]]){
   await ev(day=>{state.goals={count:{},done:[]};state.clock=(day*24+3)*15},day);
   await ev(ride,[[a,b]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),gain>1?1:0);
   const was=await fare(a,b);await ev(finish,[2]);close(await fare(a,b)/was,gain);
  }
 },
 async 'Austin counts late rides to the music and rides to festivals'({ev}){
  await ev(move,20);await ev(company,[20,'all']);
  assert.deepEqual(await ev(()=>cityGoals[20][1].places.map(i=>city().places[i].name)),['Sixth Street','South Congress']);
  await ev(at,[2,19]);await ev(ride,[['4',null,{},5]]);assert.equal(await ev(()=>state.goals.count[1]?.[0]||0),0);
  await ev(at,[2,21]);await ev(ride,[['4',null,{},75],['8',null,{},74]]);assert.equal(await ev(()=>goalDone(20,1)),false);
  await ev(at,[3,1]);await ev(ride,[[null,'8']]);assert.equal(await ev(()=>goalDone(20,1)),true);
  const visitors=()=>ev(()=>[4,8,6].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.25,1.25,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  // Austin City Limits is at Zilker Park on the days 15 to 17, and nothing is on a week before.
  await ev(()=>{state.goals={count:{},done:[]};state.clock=(8*24+5)*15});await ev(ride,[['6',null,{},9]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),0);
  await ev(()=>{state.clock=(15*24+5)*15});await ev(ride,[['4',null,{},9]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),0,'Not every place has the festival');
  await ev(ride,[['6',null,{},100],[null,'7',{},49]]);assert.equal(await ev(()=>goalDone(20,2)),false);await ev(ride,[['6']]);assert.equal(await ev(()=>goalDone(20,2)),true);
  const fare=i=>ev(i=>passengerFare({model:1,pickup:spots().list[i].curbs[0],drop:spots().list[2].curbs[0]},4,false,true,3),i);
  for(const [i,gain] of [[4,1],[6,1.5]]){await ev(finish,[]);const plain=await fare(i);await ev(finish,[2]);close(await fare(i)/plain,gain)}
 },
 async 'Miami counts trips to the planes and ships and rides over the bay'({ev}){
  await ev(move,19);await ev(company,[19,'all']);await ev(at,[5,12]);
  assert.deepEqual(await ev(()=>cityGoals[19][1].places.map(i=>city().places[i].name)),['Miami International Airport','PortMiami']);
  await ev(ride,[['0','4',{},150],['3','4',{},149]]);assert.equal(await ev(()=>goalDone(19,1)),false);
  await ev(ride,[['4','3']]);assert.equal(await ev(()=>goalDone(19,1)),true);
  const visitors=()=>ev(()=>[0,3,4].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.25,1.25,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  // Miami Beach, the port, the islands and Key Biscayne lie across the bay.
  const out=await ev(()=>districts.map((_,i)=>i).filter(offshore).map(byName));
  assert.equal(out.length,28);for(const name of ['Art Deco District','PortMiami','Venetian Islands','Mid-Beach','Key Biscayne','Virginia Key','North Bay Village','Surfside','Bay Harbor Islands'])assert.ok(out.includes(name),name);
  for(const name of ['Downtown','Edgewater','Bay Point','Vizcaya','Cocoplum','Sans Souci','Keystone Point'])assert.ok(!out.includes(name),name);
  const curb=name=>ev(name=>stops.findIndex(s=>s?.zone===districts.findIndex((_,i)=>byName(i)===name)),name),town=await curb('Downtown'),wyn=await curb('Wynwood'),beach=await curb('Art Deco District'),key=await curb('Key Biscayne');
  await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[town,wyn],[beach,key]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),0);
  await ev(ride,[[town,beach,{},1000],[key,wyn,{},999]]);assert.equal(await ev(()=>goalDone(19,2)),false);await ev(ride,[[beach,town]]);assert.equal(await ev(()=>goalDone(19,2)),true);
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  for(const [b,gain] of [[wyn,1],[beach,1.15]]){await ev(finish,[]);const plain=await fare(town,b);await ev(finish,[2]);close(await fare(town,b)/plain,gain)}
 },
 async 'Grand Junction counts trips to the canyons and vineyards and rides over the river'({ev}){
  await ev(move,17);await ev(company,[17,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>cityGoals[17][1].places.map(i=>city().places[i].name)),['Colorado National Monument','Palisade Vineyards']);
  await ev(ride,[['1','7',{},75],['10','7',{},74]]);assert.equal(await ev(()=>goalDone(17,1)),false);
  await ev(ride,[['7','10']]);assert.equal(await ev(()=>goalDone(17,1)),true);
  const visitors=()=>ev(()=>[1,10,7].map(i=>visitorGain(i)));
  await ev(finish,[]);const plain=await visitors();await ev(finish,[1]);const more=await visitors();
  [1.25,1.25,1].forEach((gain,i)=>close(more[i]/plain[i],gain));
  // Orchard Mesa, the Redlands and the monument lie south of the Colorado River.
  const south=await ev(()=>districts.map((_,i)=>i).filter(southBank).map(byName));
  assert.equal(south.length,20);for(const name of ['Orchard Mesa','Fairgrounds','The Ridges','Tiara Rado','Kings View','National Monument'])assert.ok(south.includes(name),name);
  for(const name of ['Downtown','Las Colonias','Corn Lake','Palisade','River Bend','Downtown Fruita','Adobe Creek'])assert.ok(!south.includes(name),name);
  const curb=name=>ev(name=>stops.findIndex(s=>s?.zone===districts.findIndex((_,i)=>byName(i)===name)),name),mesa=await curb('Orchard Mesa'),ridges=await curb('The Ridges'),town=await curb('Downtown'),fruita=await curb('Downtown Fruita');
  await ev(()=>{state.goals={count:{},done:[]}});await ev(ride,[[mesa,ridges],[town,fruita]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),0);
  await ev(ride,[[town,mesa,{},1000],[ridges,fruita,{},999]]);assert.equal(await ev(()=>goalDone(17,2)),false);await ev(ride,[[mesa,town]]);assert.equal(await ev(()=>goalDone(17,2)),true);
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  for(const [b,gain] of [[fruita,1],[mesa,1.15]]){await ev(finish,[]);const plain=await fare(town,b);await ev(finish,[2]);close(await fare(town,b)/plain,gain)}
 },
 async 'Seattle counts rides over the ship canal and rides in the rain'({ev}){
  await ev(move,15);await ev(company,[15,'all']);await ev(at,[2,12]);
  // The canal and Lake Union part the city: Ballard to the university lie north.
  const sides=await ev(()=>{const y=i=>cityList[15].sites[i][2],n=canalNorth,all=districts.map((_,i)=>i);return {north:all.filter(n).map(byName),low:Math.max(...all.filter(n).map(y)),south:all.filter(i=>!n(i)&&y(i)<-9000).map(byName)}});
  assert.equal(sides.north.length,42);for(const name of ['Fremont','Ballard','UW Campus','Magnuson Park','Blue Ridge','Northgate','Lake City'])assert.ok(sides.north.includes(name),name);
  assert.ok(sides.low<-9000,'Reaches '+sides.low);assert.deepEqual(sides.south.sort(),['Discovery Park','Downtown Kirkland','Houghton','Lawton Park','North Queen Anne']);
  const curb=name=>ev(name=>stops.findIndex(s=>s?.zone===districts.findIndex((_,i)=>byName(i)===name)),name),north=await curb('Fremont'),far=await curb('Ballard'),south=await curb('Belltown');
  await ev(ride,[[north,far],[south,south]]);assert.equal(await ev(()=>state.goals.count[1]?.[0]||0),0);
  await ev(ride,[[north,south,{},1000],[south,far,{},999]]);assert.equal(await ev(()=>goalDone(15,1)),false);await ev(ride,[[far,south]]);assert.equal(await ev(()=>goalDone(15,1)),true);
  const fare=(a,b)=>ev(([a,b])=>passengerFare({model:1,pickup:a,drop:b},4,false,true,3),[a,b]);
  for(const [b,gain] of [[far,1],[south,1.15]]){await ev(finish,[]);const plain=await fare(north,b);await ev(finish,[1]);close(await fare(north,b)/plain,gain)}
  // Rain and drizzle both count.
  const sky=kind=>ev(kind=>{let day=dayAt();while(weatherOn(day).kind!==kind)day++;const d=weatherOn(day);state.clock=(day*24+d.from-9+(kind==='clear'?12:1))*15},kind);
  await ev(()=>{state.goals={count:{},done:[]}});
  await sky('clear');await ev(ride,[[south,south,{},50]]);assert.equal(await ev(()=>state.goals.count[2]?.[0]||0),0);
  await sky('drizzle');await ev(ride,[[south,south,{},2000]]);await sky('rain');await ev(ride,[[south,south,{},999]]);assert.equal(await ev(()=>goalDone(15,2)),false);
  await ev(ride,[[south,south]]);assert.equal(await ev(()=>goalDone(15,2)),true);
  for(const [kind,gain] of [['clear',1],['drizzle',1.15],['rain',1.15]]){await sky(kind);await ev(finish,[]);const plain=await fare(south,south);await ev(finish,[2]);close(await fare(south,south)/plain,gain)}
 },
 async 'Las Vegas counts its three arenas and rides after midnight'({ev}){
  await ev(move,14);await ev(company,[14,'all']);await ev(at,[2,12]);
  assert.deepEqual(await ev(()=>[1,7,8].map(i=>spots().list[i].name)),['Sphere','Allegiant Stadium','T-Mobile Arena']);
  for(const [k,n] of [['1',75],['7',75],['8',74]])await ev(ride,Array(n).fill([k,300]));
  assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(14,1)]),[[75,75,74],false]);await ev(ride,[[300,'8']]);assert.equal(await ev(()=>goalDone(14,1)),true);
  const fare=pickup=>ev(k=>passengerFare({model:1,pickup:k==null?300:spots().list[k].curbs[0],drop:301},4,false,true,3),pickup);
  // The Sphere has a show on Friday from 7 PM.
  for(const [t,gain] of [[[4,12],1],[[4,18],1.25],[[4,22],1.25]]){await ev(at,t);await ev(finish,[]);const plain=await fare(1);await ev(finish,[1]);close(await fare(1)/plain,gain)}
  await ev(finish,[1]);const go=n=>ev(n=>countGoals({pickup:300,drop:301,miles:3},n),n);
  for(const h of [5,12,23]){await ev(at,[2,h]);await go(50)}assert.equal(await ev(()=>state.goals.count[2]),undefined);
  await ev(at,[2,0]);await go(1200);await ev(at,[2,4]);await go(1299);assert.equal(await ev(()=>goalDone(14,2)),false);await go(1);assert.equal(await ev(()=>goalDone(14,2)),true);
  for(const [h,gain] of [[23,1],[0,1.15],[4,1.15],[5,1]]){await ev(at,[2,h]);await ev(finish,[]);const plain=await fare();await ev(finish,[2]);close(await fare()/plain,gain)}
 },
 async 'shopping in Aurora brings its malls more visitors'({ev}){
  await ev(move,1);await ev(company,[1,'all']);
  await ev(ride,Array(80).fill(['0',300]));await ev(ride,Array(69).fill([300,'1']));assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(1,1)]),[[149],false]);
  const crowd=()=>ev(()=>spots().list.map(p=>{let n=0;for(let d=0;d<7;d++)for(let h=0;h<24;h++)n+=leaving(p,d,h)+arriving(p,d,h);return n}));
  const town=()=>ev(()=>{let n=0;for(let c=0;c<7*360;c+=15)for(const z of state.zones)n+=marketDemand(z,c)/4;return n}),price=()=>ev(()=>[0,1].map(partnerPrice));
  const [a,wasTown,wasPrice]=[await crowd(),await town(),await price()];await ev(ride,[['0','1']]);assert.ok(await ev(()=>goalDone(1,1)));const b=await crowd();
  assert.deepEqual(b.map((n,i)=>+(n/a[i]).toFixed(2)),[1.2,1.2,1,1]);
  // They come on top of the riders the city already had, and a partnership costs the same.
  const more=await town()-wasTown,visitors=await ev(()=>{let n=0;for(const p of spots().list.slice(0,2))for(let d=0;d<7;d++)for(let h=0;h<24;h++)n+=leaving(p,d,h)/4;return n/6});
  assert.ok(Math.abs(more/visitors-1)<.05,more+' of '+visitors);assert.deepEqual(await price(),wasPrice);
 },
 async 'Boulder counts its game days, and every ride there pays more after'({ev}){
  await ev(move,2);await ev(company,[2,'all']);
  await ev(at,[1,13]);await ev(ride,[['2',50]]);assert.equal(await ev(()=>state.goals.count[1]),undefined);
  await ev(at,[5,12]);await ev(ride,Array(10).fill([50,'2']));await ev(at,[5,17]);await ev(ride,Array(4).fill(['2',50]));assert.deepEqual(await ev(()=>state.goals.count[1]),[14]);
  await ev(at,[5,8]);await ev(ride,[['2',50]]);assert.deepEqual(await ev(()=>state.goals.count[1]),[14]);
  await ev(at,[5,13]);await ev(ride,[['2',50]]);assert.ok(await ev(()=>goalDone(2,1)));
  await ev(at,[1,10]);const f=()=>ev(()=>{const a=spots().list[2].curbs[0];return [passengerFare({model:1,pickup:a,drop:50},4,false,true,3),passengerFare({model:1,pickup:51,drop:50},4,false,true,3)]});
  const now=await f();await ev(finish,[]);const was=await f();close(now[0]/was[0],1.25);assert.equal(now[1],was[1]);
 },
 async 'three solar roofs make charging cheaper in Boulder, for good'({ev}){
  await ev(move,2);await ev(company,[2,'all',40]);
  const costs=()=>ev(()=>{const d={fares:0};chargeExpense(d,10000,overhead());return [overhead(),d.ledger,portCost(3),portCost(4),powerRate(12),stationPrice(2,3)]});
  await ev(()=>{state.depots=[{zone:0,tier:4,addons:[3]},{zone:1,tier:1,addons:[3]},{zone:2,tier:1,addons:[0]}];state.ports[4]=0;hud()});assert.equal(await ev(()=>goalDone(2,2)),false);
  await ev(()=>{state.depots[2].addons=[3];hud()});assert.ok(await ev(()=>goalDone(2,2)));
  await ev(()=>{state.depots=[{zone:0,tier:4}];hud()});assert.ok(await ev(()=>goalDone(2,2)),'It was taken back');
  const now=await costs();await ev(finish,[]);const was=await costs();
  // Power and stations are a quarter cheaper, and nothing else changes.
  const part=i=>now[1][i]/was[1][i];close(now[4]/was[4],.75);close(part(3),.75);for(const i of [1,2,4])close(part(i),1);
  assert.ok(now[0]<was[0]);assert.deepEqual(now.slice(2),was.slice(2).map(n=>.75*n));
  close(now[1].reduce((a,b)=>a+b)/100,now[0],.02);
  assert.equal(await ev(()=>'deal' in window),false,'A stray global');
  // Prices stay whole dollars, and a manager pays the same as you.
  const plugs=await ev(()=>{state.goals.done=[2];state.ports[5]=3;const cost=portCost(5),c=cityList[2],b={cars:200,zones:[0,1],ports:{0:2,1:2},depots:[{zone:0,tier:5}]},ask=done=>roomFor({...b,goals:{count:{},done}},c);return [cost,ask([]),ask([2])]});
  assert.equal(plugs[0],1013);assert.equal(plugs[1].kind,'plug');assert.equal(plugs[2].price,.75*plugs[1].price);
  // What the roofs save is not mixed up with the reward.
  const saved=await ev(()=>{state.goals.done=[2];state.depots[0].addons=[3];return [solarShare(),powerRate(12),(state.goals.done=[],solarShare()),powerRate(12)]});close(saved[0],saved[2],1e-9);close(saved[1]/saved[3],.75);
 },
 async 'sights and long roads around Colorado Springs'({ev}){
  await ev(move,3);await ev(company,[3,'all']);
  await ev(ride,[...Array(50).fill(['1',200]),...Array(30).fill(['0',200]),...Array(29).fill([200,'3'])]);assert.deepEqual(await ev(()=>[state.goals.count[1],goalDone(3,1)]),[[30,30,29],false]);
  const crowd=()=>ev(()=>spots().list.map(p=>arriving(p,5,10)+leaving(p,5,15))),a=await crowd();await ev(ride,[['3',200]]);assert.ok(await ev(()=>goalDone(3,1)));
  const b=await crowd();[0,1,3].forEach(i=>close(b[i]/a[i],1.2));assert.equal(a[2],b[2]);
  await ev(ride,[[200,201,{miles:5}],[200,201,{miles:4}]]);assert.equal(await ev(()=>state.goals.count[2]),undefined);
  await ev(ride,[[200,201,{miles:5.1},3]]);assert.deepEqual(await ev(()=>state.goals.count[2]),[3]);
  const f=()=>ev(()=>[3,8].map(m=>passengerFare({model:1,pickup:200,drop:201},m,false,true,3)));const was=await f();await ev(finish,[2]);const now=await f();assert.equal(now[0],was[0]);close(now[1]/was[1],1.1);
 },
 async 'evenings in Old Town Square'({ev}){
  await ev(move,4);await ev(company,[4,'all']);
  await ev(at,[2,14]);await ev(ride,[['0',200]]);await ev(at,[2,19]);await ev(ride,[[200,'0']]);assert.equal(await ev(()=>state.goals.count[1]),undefined);
  await ev(ride,Array(40).fill(['0',200]));assert.ok(await ev(()=>goalDone(4,1)));
  const f=()=>ev(()=>passengerFare({model:1,pickup:200,drop:201},3,false,true,3)),now=await f();await ev(at,[2,14]);const noon=await f();await ev(finish,[]);assert.equal(await f(),noon);await ev(at,[2,19]);close(now/await f(),1.1);
 },
 async 'a full day with few riders missed, and then more patience'({ev}){
  await ev(move,4);await ev(company,[4,[0,1]]);
  const day=(missed,seconds=360)=>ev(([missed,seconds])=>{state.goals.done=state.goals.done.filter(k=>k!==2);dayOver({seconds,accepted:100-missed,missed});return [goalDone(4,2),state.goals.count[2]?.[0]]},[missed,seconds]);
  assert.deepEqual(await day(0,200),[false,undefined]);assert.deepEqual(await day(20),[false,200]);assert.deepEqual(await day(30),[false,200]);assert.deepEqual(await day(8),[false,80]);assert.deepEqual(await day(5),[false,50]);
  assert.equal((await day(4))[0],true);
  assert.equal(await ev(()=>{state.goals={count:{},done:[]};dayOver({seconds:360});return goalDone(4,2)}),false,'A day without riders');
  const queue=()=>ev(()=>{const d={};state.queue[1]=0;state.arrivalCarry={};state.calls={};arrivals(d,1,40,120);return [state.queue[1],d.missed]});
  const was=await queue();await ev(finish,[2]);const now=await queue();assert.deepEqual(was,[20,60]);assert.deepEqual(now,[30,50]);
  // So do riders who want a certain kind of car.
  const calls=()=>ev(()=>{state.calls={};jobArrivals(1,200,600);return state.calls[1][1]}),longer=await calls();await ev(finish,[]);close(longer/await calls(),1.5);
  // The real day ends at 9 AM.
  await ev(()=>{state.goals={count:{},done:[]};state.clock=360*8;state.reports=[];advance(361,false)});assert.ok(await ev(()=>state.goals.count[2]?.[0]>0||goalDone(4,2)));
 },
 async 'shows at Red Rocks and dinner at Casa Bonita'({ev}){
  await ev(move,5);await ev(company,[5,'all']);
  await ev(at,[2,18]);await ev(ride,Array(30).fill([200,'1']));assert.ok(await ev(()=>goalDone(5,1)));
  await ev(ride,Array(74).fill(['3',200]));assert.equal(await ev(()=>goalDone(5,2)),false);const a=await ev(()=>arriving(spots().list[3],5,13));
  await ev(ride,[[200,'3']]);assert.ok(await ev(()=>goalDone(5,2)));close(await ev(()=>arriving(spots().list[3],5,13))/a,1.25);
  await ev(at,[0,10]);const f=()=>ev(()=>passengerFare({model:1,pickup:spots().list[1].curbs[0],drop:200},4,false,true,3)),now=await f();await ev(finish,[]);close(now/await f(),1.25);
 },
 async 'time away counts as well'({ev}){
  await ev(company,[0,'all']);
  const r=await ev(()=>{state.goals={count:{1:[2,0,0,5],2:[2]},done:[]};state.reports=[newDay(state.clock),{...newDay(state.clock-360),rides:100,goals:{0:{1:{0:20,3:10},2:{0:10}}}}];passGoals(usualDay(),50);return [state.goals.count,state.goals.done]});
  assert.deepEqual(r,[{1:[12,0,0,10],2:[7]},[]]);
  assert.deepEqual(await ev(()=>{state.goals.count[2]=[48];delete state.reports[0].goals;passGoals(usualDay(),50);return [state.goals.count[2],state.goals.done]}),[[50],[2]]);
 },
 async 'the card shows three bars on the city page, and its own page explains them'({ev,p}){
  await ev(company,[0,[0,1,2,3,4,5,6,7,8,9]]);await ev(()=>{state.goals.count={1:[20,8,0,2],2:[5]}});await ev(()=>{act('stats')});
  const card=p.locator('#panel .goal-card');assert.equal(await card.count(),1);assert.equal(await card.locator('.goal-bars').count(),3);
  const text=await card.innerText();for(const t of ['Open 40 districts','10 / 40','Season tickets','30 / 80','50 airport rides','5 / 50'])assert.ok(text.includes(t),t+' in '+text);
  await ev(()=>{state.goals.count[2]=[6];updatePanel()});assert.match(await card.innerText(),/6 \/ 50/);
  await card.click();assert.deepEqual(await ev(()=>[menu,zoneId]),['goals',0]);assert.equal(await p.locator('#title').innerText(),'Denver');
  const page=await p.locator('#panel .body').innerText();for(const t of ['5% more riders','Game rides pay 25% more','Airport rides pay 15% more','Coors Field','8 / 20'])assert.ok(page.includes(t),t+' in '+page);
  await ev(()=>{countGoals({pickup:spots().list[4].curbs[0],drop:300,miles:2},1);updatePanel()});assert.match(await p.locator('#panel .body').innerText(),/9 \/ 20/);
  // A place leads to its own page, and back.
  await p.locator('#panel [data-action=place-4]').click();assert.equal(await ev(()=>menu),'place');await p.locator('.back').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['goals',0]);
  await p.locator('.back').click();assert.equal(await ev(()=>menu),'stats');
  for(const w of [320,390,1200]){await p.setViewportSize({width:w,height:760});for(const id of [0,1,2,3,4,5]){await ev(id=>act('goals-'+id),id);if(!id)await p.waitForTimeout(500);assert.ok(await ev(()=>{const b=sheet.querySelector('.body');return b.scrollWidth<=b.clientWidth+1}),'Too wide at '+w+' in '+id)}}
 },
 async 'the Company page shows how far each city is'({ev,p}){
  await ev(company,[0,[0,1]]);await ev(()=>{state.others={2:{...initial(2),cars:3,zones:[0,1],dividend:50,goals:{count:{1:[12]},done:[1]}}};act('company')});
  assert.deepEqual(await ev(()=>[0,2].map(id=>sheet.querySelectorAll('[data-action="goals-'+id+'"] .won').length)),[0,1]);
  await p.locator('#panel [data-action=goals-2]').click();assert.deepEqual(await ev(()=>[menu,zoneId,$('title').textContent]),['goals',2,'Boulder']);
  // Its places cannot be opened from here.
  assert.equal(await p.locator('#panel .body [data-action^=place-]').count(),0);await p.locator('.back').click();assert.equal(await ev(()=>menu),'company');
  // A goal finished meanwhile leaves you on the page you are reading.
  await ev(()=>{show('goals',2);state.goals.count[2]=[49];countGoals({pickup:33,drop:terminal,airport:true,miles:25},1);hud()});assert.deepEqual(await ev(()=>[menu,zoneId,$('title').textContent]),['goals',2,'Boulder']);await ev(()=>act('company'));
  await ev(()=>act('goals-99'));assert.equal(await ev(()=>menu),'company');
 },
 async 'a finished goal says so once, one after another'({ev,p}){
  await ev(company,[0,[0,1,2,3]]);await ev(()=>{hud();state.goals.count={1:[20,20,20,19]};countGoals({pickup:spots().list[9].curbs[0],drop:300,miles:2},1);hud()});
  const note=p.locator('#promotion');assert.match(await note.innerText(),/Season tickets[\s\S]*Game rides pay 25% more/);
  await ev(()=>{state.goals.count[2]=[49];countGoals({pickup:33,drop:terminal,airport:true,miles:25},1);hud()});assert.match(await note.innerText(),/Season tickets/);
  await note.click();assert.deepEqual(await ev(()=>[menu,zoneId]),['goals',0]);await ev(()=>hud());assert.equal(await note.count(),0,'It covers the page it opens');
  await ev(()=>act('close'));assert.match(await note.innerText(),/50 airport rides/);
  await ev(()=>$('promotion').click());await ev(()=>act('close'));assert.equal(await note.count(),0);
 },
 async 'an older company hears about its districts in one message'({ev,p}){
  await ev(company,[0,'all']);
  await ev(()=>{delete state.goals;state.others={2:{...initial(2),cars:3,zones:[...Array(22).keys()],dividend:500,size:400}};for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[2][k];save()});
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});await ev(()=>hud());
  assert.match(await p.locator('#promotion').innerText(),/2 city goals[\s\S]*Denver[\s\S]*Boulder/);assert.deepEqual(await ev(()=>[goalDone(0,0),goalDone(2,0),state.others[2].dividend>500]),[true,true,true]);
  await p.locator('#promotion').click();assert.equal(await ev(()=>menu),'company');
 },
 async 'all three bring a gold badge and city paint, only there'({ev,p}){
  await ev(company,[0,[0,1,2]]);
  const look=()=>ev(()=>({badge:!!document.querySelector('.city .gold-badge'),paint:carPaint(1)[0],side:sideCar(1).includes(cityPaints[0][0]),map:carArt(1,0)===vehicles[1]}));
  assert.deepEqual(await look(),{badge:false,paint:await ev(()=>paints[1][0]),side:false,map:true});
  await ev(()=>{state.goals.done=[0,1];state.goals.count[2]=[49];countGoals({pickup:33,drop:terminal,airport:true,miles:25},1);hud()});
  const r=await look();assert.ok(r.badge&&r.side&&!r.map);assert.equal(r.paint,await ev(()=>cityPaints[0][0]));
  assert.match(await p.locator('#promotion').innerText(),/50 airport rides/);await ev(()=>$('promotion').click());await ev(()=>act('close'));assert.match(await p.locator('#promotion').innerText(),/Denver complete[\s\S]*paint/i);await ev(()=>$('promotion').click());
  await ev(()=>act('stats'));assert.equal(await p.locator('.goal-card .gold-badge').count(),1);
  assert.notEqual(await ev(()=>carPaint(1,2)[0]),r.paint);assert.ok(await ev(()=>carPaint(1,2)===paints[1]));
  // Every model is told apart by its shape, and every city by its color.
  assert.equal(await ev(()=>new Set(cityPaints.map(c=>c[0])).size),table.length);
  // The painted cars reach the map.
  await p.waitForFunction(()=>carArt(1,0).naturalWidth>0);
  const rgb=await ev(()=>{sheet.close();sprites=[];const c=carSprite(1,60),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;const want=[1,3,5].map(i=>parseInt(cityPaints[0][0].slice(i,i+2),16));for(let i=0;i<d.length;i+=4)if(d[i+3]>250&&want.every((v,k)=>Math.abs(v-d[i+k])<26))n++;return n});assert.ok(rgb>40,'Painted pixels '+rgb);
  // The next city has its own cars.
  await ev(move,2);assert.deepEqual(await ev(()=>[!!document.querySelector('.city .gold-badge'),carPaint(1)[0]===paints[1][0]]),[false,true]);
 },
 async 'cities keep their own, and saves hold only sound ones'({ev}){
  await ev(company,[0,[0,3]]);await ev(()=>{state.goals={count:{1:[1,2,3,4]},done:[2]}});await ev(move,2);
  assert.deepEqual(await ev(()=>[state.goals,state.others[0].goals]),[{count:{},done:[]},{count:{1:[1,2,3,4]},done:[2]}]);
  const file=change=>ev(change=>{const s=JSON.parse(saveText(snapshot()));eval(change);try{return JSON.stringify(readSave(JSON.stringify({game:'glide',format:1,save:s})).others[0].goals)}catch(e){return 'refused'}},change);
  assert.equal(await file(''),'{"count":{"1":[1,2,3,4]},"done":[2]}');assert.equal(await file('delete s.others[0].goals;delete s.goals'),undefined);
  for(const bad of ['s.goals=5','s.goals=[]','s.goals={}','s.goals={count:{},done:[3]}','s.goals={count:{},done:[1,1]}','s.goals={count:{7:[1]},done:[]}','s.goals={count:{1:5},done:[]}','s.goals={count:{1:[-1]},done:[]}','s.goals={count:{1:[1,2]},done:[]}','s.others[0].goals={count:{1:[.5]},done:[]}'])assert.equal(await file(bad),'refused',bad);
 },
 async 'a manager who opens the last district earns the goal while you are away'({ev}){
  const r=await ev(()=>{state.rank=5;state.styleTold=true;const b=(state.others={2:{...initial(2),cars:30,zones:[...Array(21).keys()],dividend:5000,manager:{goal:1,share:1,fund:0,log:freshLog()}}})[2];
   for(const k of ['balance','earned','rides','levels','milestone'])delete b[k];b.depots=[{zone:0,tier:4}];const c=cityList[2];b.goals={count:{},done:[]};
   const was=b.dividend,plain=cityOutlook(...Object.values(citySize({...b,zones:[...b.zones,21]},c))).income-cityOutlook(...Object.values(citySize(b,c))).income;
   carryOut(b,c,{kind:'district',z:21,price:1000});return [goalDone(2,0),b.dividend-was,plain]});
  assert.equal(r[0],true);assert.ok(r[1]>r[2]*1.5,JSON.stringify(r));
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const only=process.argv[2],queue=Object.entries(checks).filter(([name])=>!only||name.includes(only));let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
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
 console.log('City goals passed');
})().catch(e=>{console.error(e);process.exit(1)});
