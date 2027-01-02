// Days of the week, and the zoos, stadiums, shops and parks that draw crowds.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Move the clock to a weekday (0 is Monday) and hour in the second week.
const at=([day,h])=>{state.clock=360*7+((day-3+7)%7)*360+((h-9)*15);if(weekday()!==day||hour()!==h)throw Error('Clock '+[weekday(),hour()])};
const company=([zones,cars=1])=>{
 state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.zones=zones==='all'?districts.map((_,i)=>i):zones;
 for(const z of state.zones)state.ports[z]=6;state.depots.push({zone:0,tier:4});initDemand();planCharging();if(cars>1)deployCars(cars-1,1);
};
// Move the company to Austin.
const toAustin=async()=>{
 state.paused=true;state.balance=1e7;state.rank=5;state.styleTold=true;state.others={20:{...initial(20),cars:1,zones:[0],dividend:0}};
 for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[20][k];
 await loadWorld(cityList[20]);await switchCity(20);if(city().id!==20)throw Error('Still in '+cityName());
};
// Move the company to Washington.
const toDC=async()=>{
 state.paused=true;state.balance=1e7;state.rank=5;state.styleTold=true;state.others={22:{...initial(22),cars:1,zones:[0],dividend:0}};
 for(const k of ['balance','earned','rides','levels','milestone'])delete state.others[22][k];
 await loadWorld(cityList[22]);await switchCity(22);if(city().id!==22)throw Error('Still in '+cityName());
};
const spot=name=>spots().list.find(p=>p.name.includes(name));
const [MON,WED,FRI,SAT,SUN]=[0,2,4,5,6];
const checks={
 async 'the week starts on a Thursday and turns at midnight'({ev,p}){
  await ev(()=>{state.paused=true;state.clock=0;refreshClock(true)});
  assert.match(await p.locator('#time').innerText(),/^Thu\s+9:00 AM/);
  assert.deepEqual(await ev(()=>[0,224.9,225,225+360*2,225+360*6].map(weekday)),[3,3,4,6,3]);
  await ev(()=>{state.reports=[];state.clock=360*3+10;currentDay();act('report')});
  assert.match(await p.locator('#report-day').innerText(),/Sunday/);
 },
 async 'weekends start late, fill up at noon and quiet the commute'({ev}){
  await ev(company,['all']);
  const r=await ev(at=>{at=eval('('+at+')');const read=(d,h)=>{at([d,h]);return state.zones.map(z=>localDemand(z))},sum=v=>v.reduce((a,b)=>a+b,0);
   return {rush:[sum(read(2,7)),sum(read(5,7))],noon:[sum(read(2,13)),sum(read(5,13))],late:[sum(read(2,21)),sum(read(5,21))],office:[read(2,8)[70],read(5,8)[70]],traffic:(at([5,8]),[trafficLevel(0),(at([2,8]),trafficLevel(0))]),market:(at([5,8]),marketTime()),usual:(at([2,8]),marketTime())}},String(at));
  assert.ok(r.rush[1]<r.rush[0]*.75,'Morning '+r.rush);assert.ok(r.noon[1]>r.noon[0]*1.05,'Noon '+r.noon);assert.ok(r.late[1]>r.late[0]*1.1,'Night '+r.late);
  assert.ok(r.office[1]<r.office[0]*.6,'Offices '+r.office);assert.ok(r.traffic[0]<r.traffic[1]);assert.equal(r.usual,'w');assert.notEqual(r.market,'w');
 },
 async 'a whole week brings only slightly more riders than before'({ev}){
  // Before weekdays existed every day looked like a plain Thursday.
  const r=await ev(async()=>{const out=[];
   for(const c of cityList){await loadWorld(c);const w=built[c.id],kept=[state.city,stops,districts];state.city=c.id;stops=w.stops;districts=w.districts;
    let before=0,after=0;for(const [z,base] of c.demand.entries())for(let h=0;h<24;h++){before+=7*base*localDemand(z,h,3);for(let d=0;d<7;d++)after+=(base-usualVisitors(z))*localDemand(z,h,d)+crowdIn(z,d,h)}
    out.push([c.name,after/before]);[state.city,stops,districts]=kept}
   return out});
  for(const [name,n] of r)assert.ok(n>.98&&n<1.05,name+' '+n.toFixed(3));
 },
 async 'cruise ships empty in the morning and fill up around noon, most of all on weekends'({ev}){
  const r=await ev(()=>{const c=cityList[19],i=c.places.findIndex(p=>p.kind==='cruises'),p=c.places[i],hours=way=>Array.from({length:24},(_,h)=>flow(p,way,5,h)),top=v=>v.indexOf(Math.max(...v)),sum=d=>Array.from({length:24},(_,h)=>flow(p,'go',d,h)).reduce((a,b)=>a+b);
   return {name:p.name,home:top(hours('leave')),board:top(hours('go')),late:hours('go').slice(16).some(Boolean)||hours('leave').slice(12).some(Boolean),open:openHours(p),week:[0,1,2,3,4,5,6].map(sum)}});
  assert.equal(r.name,'PortMiami');assert.ok(r.home>=8&&r.home<=9&&r.board>=11&&r.board<=13,JSON.stringify(r));assert.equal(r.late,false);assert.deepEqual(r.open,[7,16]);
  assert.ok(r.week[5]>2*r.week[1]&&r.week[6]>2*r.week[2],String(r.week));
 },
 async 'Sixth Street fills up at night, and its crowd goes home after midnight'({ev}){
  await ev(toAustin);await ev(company,['all']);
  const r=await ev(([at,spot])=>{at=eval('('+at+')');spot=eval('('+spot+')');const p=spot('Sixth Street'),read=(d,h)=>{at([d,h]);return {in:arriving(p),out:leaving(p),lit:placeLit(p),text:placeStatus(p)}};
   return {kind:p.kind,open:openHours(p),noon:read(4,12),eve:read(4,21),late:read(5,1),after:read(5,4),monday:read(0,1),tuesday:read(1,1)}},[String(at),String(spot)]);
  assert.equal(r.kind,'nights');assert.deepEqual(r.open,[17,26]);
  assert.deepEqual(r.noon,{in:0,out:0,lit:false,text:'Opens 5 PM'});assert.ok(r.eve.in>r.eve.out&&r.eve.lit,JSON.stringify(r.eve));
  assert.ok(r.late.out>r.eve.in*.7&&r.late.lit);assert.equal(r.late.text,'Crowd heading home');assert.equal(r.after.lit,false);assert.equal(r.after.out,0);
  // After midnight it is still the night of the day before.
  assert.ok(r.monday.out>r.tuesday.out&&r.late.out>2*r.tuesday.out,JSON.stringify(r));
 },
 async 'people come to the Congress Avenue Bridge at dusk to see the bats'({ev}){
  await ev(toAustin);await ev(company,['all']);
  const r=await ev(([at,spot])=>{at=eval('('+at+')');spot=eval('('+spot+')');const p=spot('Congress Avenue Bridge'),read=h=>{at([5,h]);return [arriving(p),leaving(p),playing(p)]};
   return {before:read(14),dusk:read(18),bats:read(19),after:read(21),text:(at([5,19]),placeStatus(p))}},[String(at),String(spot)]);
  assert.deepEqual(r.before,[0,0,false]);assert.ok(r.dusk[0]>0&&r.dusk[1]===0);assert.equal(r.bats[2],true);assert.ok(r.after[1]>0&&r.after[0]===0&&!r.after[2],JSON.stringify(r));assert.equal(r.text,'Bats are flying');
 },
 async 'a movie plays at the Mesa Drive-In after dark'({ev}){
  const r=await ev(at=>{at=eval('('+at+')');const c=cityList[21],p=c.places.find(p=>p.kind==='dusk');return [p.name,...[19,23].map(h=>(at([5,h]),placeStatus(p)))]},String(at));
  assert.equal(r[0],'Mesa Drive-In');assert.equal(r[1],'A movie is on');assert.match(r[2],/^Opens/);
 },
 async 'two festivals a year fill their places for three days'({ev,p}){
  await ev(toAustin);await ev(company,['all']);
  const r=await ev(()=>{const go=(d,h)=>{state.clock=(d*24+h-9)*15},names=Array.from({length:56},(_,d)=>{go(d,12);return [...new Set(spots().list.map(p=>festivalAt(p)?.name).filter(Boolean))].join()}),zilker=spots().list.find(p=>p.name==='Zilker Park');
   weatherOn=()=>({kind:'clear',from:0,to:0});
   const read=(d,h)=>{go(d,h);return [arriving(zilker),leaving(zilker)]},sum=d=>Array.from({length:24},(_,h)=>read(d,h)[1]).reduce((a,b)=>a+b);
   return {names,days:names.map((n,d)=>n&&shortDay((d+3)%7)),usual:sum(8),festival:sum(15),noon:read(15,13)[0]/read(8,13)[0],end:read(15,22)[1],plainEnd:read(8,22)[1],open:(go(15,21),[openHours(zilker),placeLit(zilker),playing(zilker)]),plain:(go(8,21),[openHours(zilker),placeLit(zilker),playing(zilker)]),
    stages:[8,15].map(d=>(go(d,13),garageLight()+' '+JSON.stringify(placeModel(zilker)[1]).length)),
    text:(go(15,12),placeStatus(zilker)),guess:(()=>{const n=d=>{go(d,12);wholeDay=true;try{return marketDemand(zilker.zone)}finally{wholeDay=false}};return [n(8),n(15)]})()}});
  const on=name=>r.names.map((n,d)=>n===name?d:-1).filter(d=>d>=0);
  assert.deepEqual(on('South by Southwest'),[1,2,3,29,30,31]);assert.deepEqual(on('Austin City Limits'),[15,16,17,43,44,45]);
  assert.deepEqual(r.days.filter(Boolean).slice(0,6),['Fri','Sat','Sun','Fri','Sat','Sun']);
  // The stages and their crowd stand in the park by day too.
  const [[light,plain],[,busy]]=r.stages.map(v=>v.split(' '));assert.equal(light,'day');assert.notEqual(plain,busy);
  assert.ok(r.festival>3*r.usual,'Festival '+[r.festival,r.usual]);assert.ok(r.end>0&&!r.plainEnd);
  assert.deepEqual(r.open,[[6,23],true,true]);assert.deepEqual(r.plain,[[6,20],false,false]);assert.match(r.text,/^Austin City Limits/);
  assert.ok(Math.abs(r.guess[1]/r.guess[0]-1)<1e-9,'Estimates for a usual day leave festivals out '+r.guess);
  // The forecast tells when the next one is.
  await ev(()=>{state.clock=(8*24+3)*15;act('conditions')});
  assert.match(await p.locator('.festival').innerText(),/Austin City Limits\s+Next week, Friday to Sunday\s+Zilker Park\s+Barton Springs/);
  await ev(()=>{state.clock=(16*24+3)*15;act('conditions')});
  assert.match(await p.locator('.festival').innerText(),/Until Sunday/);
  assert.equal(await ev(()=>{state.clock=(0*24+3)*15;act('conditions');return document.querySelector('.festival').innerText.includes('Tomorrow to Sunday')}),true);
 },
 async 'the East End fills up in summer, and weekend riders go out there and back'({ev,p}){
  const r=await ev(async()=>{ready=true;state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[24]);await switchCity(24);state.paused=true;
   state.zones=districts.map((_,i)=>i);planStreets();const away=new Set(city().getaways),at=n=>districts.findIndex(d=>d.name===n),[east,home]=[at('Southampton'),at('Hicksville')];
   const year=z=>[5,12,19,26].map(d=>marketDemand(z,(d*24+1)*15)),out={count:away.size,shares:{},east:year(east),home:year(home)};
   wholeDay=true;out.usual=[5,19].map(d=>marketDemand(east,(d*24+1)*15));wholeDay=false;
   // How much of the way to choose from leads out to the East End. Day 8 is a
   // Friday in summer, 10 the Sunday after it, and 15 a Friday in fall.
   const share=(day,h,from)=>{state.clock=(day*24+h-9)*15;let sum=0,part=0;for(const g of destinationMarket(from).groups)for(const {z,weight} of g){sum+=weight;if(away.has(z))part+=weight}return part/sum};
   for(const [k,...a] of [['usual',6,17,home],['friday',8,17,home],['fall',15,17,home],['back',6,17,east],['sunday',10,17,east]])out.shares[k]=share(...a);
   out.days=[8,10,15].map(d=>[weekday((d*24+8)*15),seasonOf(d)]);out.zones=[east,home];return out});
  assert.ok(r.count>10&&r.count<30);assert.deepEqual(r.days,[[4,1],[6,1],[4,2]]);
  const [summer,fall,winter,spring]=r.east.map((v,i)=>v/r.home[i]*r.home[0]/r.east[0]);
  [[fall,.9],[winter,.4],[spring,.9]].forEach(([v,gain])=>assert.ok(Math.abs(v-gain/1.8)<.01,String([summer,fall,winter,spring])));
  assert.equal(r.usual[0],r.usual[1]);
  const {usual,friday,fall:later,back,sunday}=r.shares;
  assert.ok(friday>2*usual&&friday<.8,JSON.stringify(r.shares));assert.ok(Math.abs(later-usual)<1e-9);assert.ok(1-sunday>1.1*(1-back),JSON.stringify(r.shares));
  for(const [z,on] of [[r.zones[0],1],[r.zones[1],0]]){await ev(z=>show('zone',z),z);assert.equal(await p.locator('#panel .summary-row,#panel .row,#panel div').filter({hasText:/^Busy seasonSummer$/}).count()>0,!!on)}
 },
 async 'winter visitors fill their districts of Mesa in winter and leave for summer'({ev,p}){
  const r=await ev(async()=>{ready=true;state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[23]);await switchCity(23);state.paused=true;
   const [resort,plain]=['Venture Out','Whitman'].map(n=>districts.findIndex(d=>d.name===n));
   // Ten in the morning on a Tuesday of each season, away from its busy hours.
   const year=z=>[5,12,19,26].map(d=>marketDemand(z,(d*24+1)*15)),out={resort:year(resort),plain:year(plain),seasons:[5,12,19,26].map(seasonOf)};
   wholeDay=true;out.usual=[5,19].map(d=>marketDemand(resort,(d*24+1)*15));wholeDay=false;
   out.zones=[resort,plain];return out});
  // Weather changes both alike.
  const [summer,fall,winter,spring]=r.resort.map((v,i)=>v/r.plain[i]*r.plain[0]/r.resort[0]);assert.deepEqual(r.seasons,[1,2,3,0]);
  [[fall,.85],[winter,1.4],[spring,1.15]].forEach(([v,gain])=>assert.ok(Math.abs(v-gain/.6)<.01,String([fall,winter,spring])));
  // Estimates are for the average of a year.
  assert.equal(r.usual[0],r.usual[1]);
  for(const [z,on] of [[r.zones[0],1],[r.zones[1],0]]){await ev(z=>show('zone',z),z);assert.equal(await p.locator('#panel .summary-row,#panel .row,#panel div').filter({hasText:/^Busy seasonWinter$/}).count()>0,!!on)}
 },
 async 'public holidays close the offices of Washington and fill the Mall'({ev,p}){
  await ev(toDC);await ev(company,['all']);
  const r=await ev(()=>{const go=(d,h)=>{state.clock=(d*24+h-9)*15},z=n=>districts.findIndex(d=>d.name===n),spot=n=>spots().list.find(p=>p.name===n);weatherOn=()=>({kind:'clear',from:0,to:0});
   const days=Array.from({length:28},(_,d)=>{go(d,12);return dayOff()?d:-1}).filter(d=>d>=0);
   // A Monday that is a holiday, the same Monday hour a week later, and the Sunday before.
   const read=(d,h)=>{go(d,h);return {office:marketDemand(z('Farragut Square')),capitol:leaving(spot('U.S. Capitol')),house:leaving(spot('White House')),traffic:trafficLevel(z('Farragut Square')),pay:planRiders(h,kindOfDay())}};
   const guess=d=>{go(d,12);wholeDay=true;try{return [marketDemand(z('Farragut Square')),dayOff()]}finally{wholeDay=false}},week=()=>Array.from({length:7},(_,d)=>{let n=0;for(let h=0;h<24;h++)n+=usualLeaving(spot('U.S. Capitol'),d,h);return n}).join();
   return {days,names:days.map(d=>dayNames[(d+3)%7]),off:read(11,8),on:read(25,8),noonOff:read(11,15),noonOn:read(25,15),sunday:read(24,15),game:(go(11,12),[weekday(),kindOfDay()]),plain:(go(25,12),[weekday(),kindOfDay()]),guess:[guess(11),guess(25)],week:[(go(11,12),week()),(go(25,12),week())]}});
  assert.deepEqual(r.days,[4,7,11,18]);assert.deepEqual(r.names,['Monday','Thursday','Monday','Monday']);
  assert.ok(r.off.office<.6*r.on.office,'Offices '+[r.off.office,r.on.office]);assert.ok(r.off.traffic<r.on.traffic);assert.ok(r.off.pay<=r.on.pay);
  assert.ok(r.noonOff.capitol>1.8*r.noonOn.capitol,'Capitol '+[r.noonOff.capitol,r.noonOn.capitol]);assert.ok(Math.abs(r.noonOff.house/r.sunday.house-1)<.01,'White House '+[r.noonOff.house,r.sunday.house]);
  // Games keep to the real day of the week, and estimates are for a usual day.
  assert.deepEqual(r.game,[0,6]);assert.deepEqual(r.plain,[0,0]);assert.equal(r.guess[0][1],false);assert.ok(Math.abs(r.guess[0][0]/r.guess[1][0]-1)<1e-9,String(r.guess));assert.equal(r.week[0],r.week[1]);
  await ev(()=>{state.clock=(9*24+3)*15;act('conditions')});
  assert.match(await p.locator('.festival').innerText(),/Labor Day\s+Next week, Monday · Offices closed/);
  await ev(()=>{state.clock=(11*24+3)*15;act('conditions')});
  assert.match(await p.locator('.festival').innerText(),/Labor Day\s+Today · Offices closed/);
  await ev(()=>{state.clock=(10*24+3)*15;act('conditions')});
  assert.match(await p.locator('.festival').innerText(),/Labor Day\s+Tomorrow · Offices closed/);
  // The rest of the country has none.
  assert.deepEqual(await ev(()=>cityList.filter(c=>c.festivals?.some(f=>f.off)).map(c=>c.name)),['Washington, D.C.']);
 },
 async 'the Strip and downtown Las Vegas stay awake until 3 AM'({ev}){
  // Everywhere else 1 AM is quieter than noon. The casinos of Las Vegas are busier then.
  const r=await ev(at=>{at=eval('('+at+')');const out=[];
   for(const c of cityList){const was=state.city;state.city=c.id;const middle=[0,...c.nightlife],read=h=>(at([2,h]),middle.reduce((n,z)=>n+c.demand[z]*localDemand(z),0));out.push([c.name,read(1)/read(12),read(4)/read(12)]);state.city=was}return out},at.toString());
  for(const [name,one,four] of r){if(name==='Las Vegas')assert.ok(one>1.3&&four<.8,name+' '+one+' '+four);else assert.ok(one<1,name+' '+one)}
 },
 async 'a company that owns every place earns only a little more'({ev}){
  // Its visitors were always part of a district's riders. The week moves them.
  await ev(company,[[...Array(12).keys()]]);
  const r=await ev(at=>{at=eval('('+at+')');weatherOn=()=>({kind:'clear',from:0,to:0});let before=0,after=0;const one={};
   for(let d=0;d<7;d++)for(let h=0;h<24;h++){at([d,h]);for(const z of state.zones){const n=marketDemand(z)/appeal(z),was=city().demand[z]*localDemand(z,h,3)*cycles[(Math.floor(state.clock/45)+z*3)%8];before+=was;after+=n;(one[z]??=[0,0])[0]+=was;one[z][1]+=n}}
   return [after/before,Object.entries(one).map(([z,[a,b]])=>[districts[z].name,b/a])]},String(at));
  assert.ok(r[0]>1&&r[0]<1.05,'All '+r[0].toFixed(3));for(const [name,n] of r[1])assert.ok(n>.95&&n<1.15,name+' '+n.toFixed(3));
 },
 async 'the zoo is about twice as busy on weekends and closed at night'({ev}){
  await ev(company,[[0,3,6]]);
  const r=await ev(([at,spot])=>{at=eval('('+at+')');spot=eval('('+spot+')');const zoo=spot('Denver Zoo'),out=(d,h)=>{at([d,h]);return [leaving(zoo),marketDemand(6)]};
   return {zone:districts[zoo.zone].name,wed:out(2,15),sat:out(5,15),night:out(5,23),plain:(()=>{at([5,15]);const real=spots().byZone;const n=marketDemand(1);return n===city().demand[1]*localDemand(1)*cycles[(Math.floor(state.clock/45)+3)%8]})()}},[String(at),String(spot)]);
  assert.equal(r.zone,'City Park');assert.ok(Math.abs(r.sat[0]/r.wed[0]-2)<.3,'Leaving '+[r.wed[0],r.sat[0]]);assert.equal(r.night[0],0);assert.ok(r.sat[1]>r.wed[1]+8);assert.ok(r.plain,'Other districts are left alone');
 },
 async 'a college is busy on class days and nearly empty on Sunday'({ev,p}){
  await ev(()=>{state.rank=9;state.rewarded=9;state.styleTold=true;state.milestone=99;state.balance=9e10;act('company')});
  await p.locator('[data-action=switchcity-10]').click();await p.waitForFunction(()=>ready&&city().id===10);
  await ev(()=>{state.zones=[...districts.keys()];initDemand();planCharging()});
  const r=await ev(([at,spot])=>{at=eval('('+at+')');spot=eval('('+spot+')');weatherOn=()=>({kind:'clear',from:0,to:0});const acc=spot('Arapahoe Community College'),day=d=>{let n=0;for(let h=0;h<24;h++){at([d,h]);n+=leaving(acc)}return n},says=(d,h)=>{at([d,h]);return [placeStatus(acc),nextCrowd(acc)]};
   return {zone:districts[acc.zone].name,mon:day(0),fri:day(4),sun:day(6),noon:says(1,12),sunday:says(6,12),sunNight:says(6,20),night:says(1,2)}},[String(at),String(spot)]);
  assert.deepEqual(await ev(()=>spots().list.filter(p=>!p.curbs.includes(p.stop)).map(p=>p.name)),[],'Its own curb belongs to another place');
  assert.equal(r.zone,'Downtown Littleton');assert.ok(r.mon>r.fri&&r.fri>3*r.sun&&r.sun>0,JSON.stringify(r));
  assert.deepEqual(r.noon,['Crowd heading home',0]);assert.equal(r.sunday[0],'Quiet today');assert.equal(r.sunday[1],-1);assert.equal(r.sunNight[1],16);assert.equal(r.night[0],'Opens 7 AM');
 },
 async 'riders go to a place in the morning and are picked up there later'({ev}){
  await ev(company,[[0,2,3,6,8,15,16,17],30]);
  const r=await ev(at=>{at=eval('('+at+')');const zoo=spots().list.filter(p=>p.zone===6),curb=new Set(zoo.flatMap(p=>p.curbs));
   const share=(d,h)=>{at([d,h]);markets.clear();let n=0;for(let i=0;i<12000;i++){const t={pickup:234,from:234,emptyMiles:0,model:2,battery:1};if(planJourney(t)&&curb.has(t.drop)&&zoo.some(p=>p.name===t.place))n++}return n/12000};
   const go=[share(5,11),share(5,22),share(2,11)];
   const picked=(d,h)=>{at([d,h]);state.queue=Object.fromEntries(state.zones.map(z=>[z,5]));let n=0;for(let i=0;i<400;i++){const c={drop:353,model:1,battery:1};state.queue[6]=5;requestRide(c,353,new Set());if(curb.has(c.pickup))n++}return n/400};
   return {go,home:[picked(5,16),picked(5,22)]}},String(at));
  assert.ok(r.go[0]>.04&&r.go[0]>3*r.go[1]&&r.go[0]>1.4*r.go[2],'Going '+r.go);assert.ok(r.home[0]>r.home[1]+.15,'Leaving '+r.home);
 },
 async 'nobody is taken to a place in a closed district'({ev}){
  await ev(company,[[0,3]]);
  assert.equal(await ev(at=>{eval('('+at+')')([5,11]);let n=0;for(let i=0;i<600;i++){const t={pickup:234,from:234,emptyMiles:0,model:2,battery:1};if(planJourney(t)&&/Zoo|Science/.test(t.place))n++}return n},String(at)),0);
 },
 async 'game days follow a calendar, and the crowd heads home after the game'({ev}){
  await ev(company,[[0,1,5]]);
  const r=await ev(([at,spot])=>{at=eval('('+at+')');spot=eval('('+spot+')');const ball=spots().list.filter(p=>p.games);
   const p=spot('Coors Field'),[d,h]=p.games[0],read=(d,h)=>{at([d,h]);return [arriving(p),leaving(p),placeStatus(p)]};
   return {all:ball.length,before:read(d,h-1),after:read(d,h+3),none:p.games.some(g=>g[0]===(d+6)%7)?null:read((d+6)%7,h+3),today:read(d,9),h}},[String(at),String(spot)]);
  assert.ok(r.all>=3);assert.ok(r.before[0]>0&&r.before[1]===0);assert.ok(r.after[1]>20&&/heading home/i.test(r.after[2]),r.after.join());
  if(r.none)assert.equal(r.none[1],0);assert.match(r.today[2],/Game today/);
 },
 async 'rides to and from a place are counted once, with their fares'({ev}){
  await ev(company,[[0,2,3,6,8,15,16,17],40]);
  const r=await ev(at=>{eval('('+at+')')([5,10]);state.reports=[];resetFleet();const seen={},real=recordJourney,where=id=>spots().byStop.get(id);
   recordJourney=(c,d)=>{for(const i of new Set([where(c.pickup),where(c.drop)]))if(i!=null){const s=seen[i]??=[0,0];s[0]+=1+(c.pool?.extra||0);s[1]+=c.fare}return real(c,d)};
   try{advance(105,false)}finally{recordJourney=real}
   return [seen,Object.assign({},...state.reports.map(d=>d.places||{}))]},String(at));
  assert.ok(Object.keys(r[0]).length>=2,'Places visited '+JSON.stringify(r[0]));assert.deepEqual(r[1],r[0]);
 },
 async 'the end of a game is announced, and saved days keep their places'({ev,p}){
  await ev(company,[[0,1,2,3,5,6,8],20]);
  assert.deepEqual(await ev(at=>{eval('('+at+')')([1,20]);state.clock+=14.5;const said=[],real=toast;toast=m=>{said.push(m);real(m)};try{for(let i=0;i<60;i++)advance(1/60,true)}finally{toast=real}return said.filter(m=>/Game over/.test(m))},String(at)),['Game over at Coors Field · Crowd heading home']);
  const was=await ev(()=>{advance(300,false);save();return JSON.stringify(state.reports.map(d=>d.places))});assert.match(was,/"\d+":\[\d/);
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.equal(await ev(()=>{state.paused=true;return JSON.stringify(state.reports.map(d=>d.places))}),was);
 },
 async 'payback times do not depend on the day of the week'({ev}){
  await ev(company,[[0,1,2,3,6,8,15],20]);
  const r=await ev(at=>{at=eval('('+at+')');advance(60,false);return [2,5].map(d=>{at([d,12]);return [2,26,4].map(i=>payback(i))})},String(at));
  r[0].forEach((v,i)=>assert.ok(Math.abs(v/r[1][i]-1)<.12,JSON.stringify(r)));
 },
 async 'time away knows the days of the week'({ev}){
  await ev(company,[[0,1,2,3,4,5,6,8],90]);
  const r=await ev(at=>{at=eval('('+at+')');advance(720,false,true);return [5,1].map(d=>{at([d,9]);const was=state.rides;passTime(360);return state.rides-was})},String(at));
  assert.ok(Math.abs(r[0]/r[1]-1)>.02,'Saturday and Tuesday '+r);
 },
 async 'places open from the map, the list and their district'({ev,p}){
  await ev(company,[[0,3,6],5]);await ev(at=>eval('('+at+')')([5,15]),String(at));
  const go=a=>p.locator('[data-action="'+a+'"]:visible').last().click(),zoo=await ev(spot=>eval('('+spot+')')('Denver Zoo').i,String(spot));
  await ev(z=>{const s=spots().list[z];Object.assign(view,{x:s.at[0],y:s.at[1]+900,k:.12,auto:false});drawMap()},zoo);
  await p.locator('.place-pin[data-action=place-'+zoo+']').click();assert.equal(await p.locator('#title').innerText(),'Denver Zoo');
  assert.equal(await ev(()=>focusZone()),6,'Its district stands out');
  await go('close');await go('expand');await go('places');await go('place-'+zoo);await p.locator('#panel .back').click();assert.equal(await ev(()=>menu),'places');
  await ev(()=>act('district-6'));await go('place-'+zoo);await p.locator('#panel .back').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['district',6]);
  await go('place-'+zoo);await go('crowd-'+zoo);assert.deepEqual(await ev(()=>[menu,draft.z]),['strategy',6]);await p.locator('#panel .back').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['place',zoo]);
  assert.equal(await p.locator('.keys [aria-current=true]').getAttribute('data-action'),'expand');
 },
 async 'the page of a place shows its model large, as it looks right now'({ev,p}){
  await ev(company,['all',5]);const i=await ev(spot=>eval('('+spot+')')('Denver Zoo').i,String(spot)),art=()=>ev(()=>({key:$('place-art').dataset.model,svg:$('place-art').innerHTML}));
  await ev(([at,i])=>{eval('('+at+')')([2,12]);act('place-'+i)},[String(at),i]);
  const day=await art();assert.match(day.key,/day/);assert.match(day.svg,/<svg/);
  // With the browser's own bars a phone has little more than 660 pixels.
  for(const h of [844,664]){
   await p.setViewportSize({width:390,height:h});await ev(i=>act('place-'+i),i);
   const box=await p.locator('#place-art svg').boundingBox(),button=await p.locator('[data-action=crowd-'+i+']').boundingBox(),keys=await p.locator('.keys').boundingBox();
   assert.ok(box.width>=200,'Wide '+box.width);assert.ok(button.y+button.height<=keys.y+1,'Send cars is in sight without scrolling at '+h);
  }
  await ev(at=>{eval('('+at+')')([2,22]);updatePanel()},String(at));const night=await art();assert.match(night.key,/night/);assert.notEqual(night.svg,day.svg);
  await ev(i=>act('partner-'+i),i);const flag=await art();assert.notEqual(flag.svg,night.svg);
  // The searchlights of a night game sweep behind the words, not past the page.
  const wide=await ev(async([at,spot])=>{const c=eval('('+spot+')')('Coors Field'),[d,h]=c.games[0];eval('('+at+')')([d,h+1]);act('place-'+c.i);const beams=document.querySelectorAll('#place-art.lively .beam').length;let most=0;for(let i=0;i<50;i++){for(const a of $('place-art').getAnimations({subtree:true}))a.currentTime=i*160;most=Math.max(most,sheet.scrollWidth-sheet.clientWidth)}return [beams,most,h]},[String(at),String(spot)]);
  assert.equal(wide[0],2);assert.ok(wide[1]<=1,'Sideways '+wide[1]);
  // A closed district shows what there is to win, in full color.
  await ev(([at,i])=>{eval('('+at+')')([2,12]);state.partners={};state.zones=[0];act('place-'+i)},[String(at),i]);assert.equal((await art()).svg,day.svg);
 },
 async 'cars can be booked ahead for the way home'({ev}){
  await ev(company,[[0,1,5],10]);
  assert.deepEqual(await ev(([at,spot])=>{eval('('+at+')')([5,9]);const p=eval('('+spot+')')('Denver Zoo')||spots().list[0];const c=eval('('+spot+')')('Coors Field'),[d,h]=c.games[0];eval('('+at+')')([d,9]);act('place-'+c.i);act('crowd-'+c.i);return [draft.z,draft.when===h+3,draft.length]},[String(at),String(spot)]),[0,true,2]);
 },
 async 'a place in a closed district leads to opening it'({ev,p}){
  await ev(company,[[0,3]]);const zoo=await ev(spot=>eval('('+spot+')')('Denver Zoo').i,String(spot));
  await ev(z=>act('place-'+z),zoo);assert.equal(await p.locator('[data-action^=crowd-]').count(),0);
  await p.locator('[data-action=zone-6]:visible').last().click();assert.deepEqual(await ev(()=>[menu,zoneId]),['zone',6]);assert.match(await ev(()=>sheet.textContent),/Denver Zoo/);
 },
 async 'the clock, the pages and the pins fit every screen'({ev,p}){
  await ev(company,['all',5]);await ev(()=>{state.display.motion=true});await ev(at=>eval('('+at+')')([5,15]),String(at));
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await ev(()=>{refreshClock(true);drawMap()});
   const bar=await ev(()=>[...document.querySelectorAll('.topbar .cluster')].map(e=>e.getBoundingClientRect()).map(r=>[r.left,r.right]));
   assert.ok(bar[0][1]<=bar[1][0]+1&&bar.at(-1)[1]<=w,w+' top bar '+JSON.stringify(bar));
   for(const n of await ev(()=>spots().list.map(s=>s.i))){await ev(n=>act('place-'+n),n);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1&&$('title').scrollWidth<=$('title').clientWidth+1),w+' place '+n)}
   await ev(()=>act('places'));assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),w+' list');await ev(()=>act('close'));
  }
 },
 async 'Ford Amphitheater comes with Flying Horse and fills the curb on Spectrum Loop'({ev}){
  const r=await ev(async at=>{at=eval('('+at+')');state.paused=true;(state.others??={})[3]={...initial(3),cars:1,zones:[0],dividend:0};delete state.others[3].balance;await loadWorld(cityList[3]);await switchCity(3);
   const p=spots().list.find(p=>p.name==='Ford Amphitheater'),c=city(),read=(d,h)=>{at([d,h]);return [arriving(p),leaving(p),placeStatus(p)]};if(!p)return null;
   state.zones=[0,p.zone];const [d,h]=p.games[0],said=[],real=toast;const before=read(d,h-1),after=read(d,h+3),quiet=read(2,22);
   at([d,h+2]);state.clock+=14.5;toast=m=>said.push(m);try{for(let i=0;i<60;i++)advance(1/60,true)}finally{toast=real}
   return {zone:districts[p.zone].name,curbs:p.curbs,busy:c.peaks[p.zone][2],hall:c.landmarks.find(l=>l[1]===p.name)[0],nights:p.games.map(g=>g[0]),others:spots().list.filter(q=>q.games&&q!==p).flatMap(q=>q.games.map(g=>g[0])),before,after,quiet,said:said.filter(m=>/over at/.test(m))}},String(at));
  assert.ok(r,'It is on the map');assert.equal(r.zone,'Flying Horse');assert.equal(r.curbs[0],2082);assert.equal(r.hall,2082);assert.match(r.busy,/Concert nights/);
  assert.ok(r.nights.length>1&&r.nights.every(d=>!r.others.includes(d)),'Not on the nights of Weidner Field: '+r.nights);
  assert.ok(r.before[0]>0&&r.before[1]===0);assert.match(r.before[2],/Fans arriving/);assert.ok(r.after[1]>20&&/heading home/.test(r.after[2]),r.after.join());assert.equal(r.quiet[1],0);assert.match(r.quiet[2],/Next show/);
  assert.deepEqual(r.said,['Show over at Ford Amphitheater · Crowd heading home']);
 },
 async 'every place has a model of its own, and no model is left over'({ev}){
  const r=await ev(()=>({looks:cityList.flatMap(c=>c.places.map(p=>[p.look].flat()[0])),models:Object.keys(sights)}));
  assert.ok(r.looks.length>=33);assert.deepEqual(r.looks.sort(),r.models.sort());
 },
 async 'every place stands on its spot as a model that shows how it is doing'({ev}){
  await ev(company,['all',5]);
  for(let n=0;n<6;n++){
   const r=await ev(async n=>{
    state.display.labels='All';state.paused=true;
    if(n){(state.others??={})[n]={...initial(n),cars:1,zones:[0],dividend:0};delete state.others[n].balance;await loadWorld(cityList[n]);await switchCity(n)}
    state.zones=districts.map((_,i)=>i);for(const z of state.zones)state.ports[z]=6;
    const bad=[],list=spots().list;
    for(const p of list){
     const svgs=[{},{partner:true},{yours:false},{light:'night'},{light:'night',open:false}].map(o=>sightModel(p.look,o).svg);
     if(new Set(svgs).size<5||svgs.some(s=>/NaN|undefined|Infinity/.test(s)))bad.push(p.name+' looks');
     for(const k of [.065,.1,.2,.4]){
      Object.assign(view,{x:p.at[0],y:p.at[1],k,auto:false});drawMap();
      const [x,y]=screen(...p.at),l=parseFloat(p.el.style.left),t=parseFloat(p.el.style.top),h=parseFloat(p.el.style.height);
      if(p.el.hidden||Math.abs(l-x)>12||Math.abs(t-y)>2.5*h+34)bad.push([p.name,k,p.el.hidden,l-x,t-y].join());
     }
    }
    return {n:list.length,bad};
   },n);
   assert.ok(r.n>=4);assert.deepEqual(r.bad,[],'City '+n);
  }
 },
 async 'a change of light redraws the places one at a time, those in sight first'({ev}){
  await ev(company,['all',5]);
  const r=await ev(async at=>{at=eval('('+at+')');
   const list=spots().list,has=(p,light)=>p.el.dataset.model?.includes(light),count=light=>list.filter(p=>has(p,light)).length,frame=()=>new Promise(requestAnimationFrame);
   const all=async(light,each=()=>{})=>{for(const end=Date.now()+8000;count(light)<list.length&&Date.now()<end;){await frame();each()}};
   Object.assign(view,{x:list[0].at[0],y:list[0].at[1],k:.1,auto:false});at([2,12]);drawMap();
   const seen=list.filter(p=>!p.el.hidden);await all('day');
   const steps=[count('day')],early=[];
   at([2,22]);drawMap(false,true);steps.push(count('day'));
   await all('night',()=>{steps.push(count('day'));if(seen.some(p=>!has(p,'night')))early.push(...list.filter(p=>!seen.includes(p)&&has(p,'night')).map(p=>p.name))});
   const slow={places:list.length,seen:seen.length,start:steps[0],call:steps[0]-steps[1],most:Math.max(...steps.slice(1).map((n,i)=>steps[i]-n)),night:count('night'),early};
   // What the player does shows at once.
   at([2,12]);drawMap();return {...slow,now:seen.every(p=>has(p,'day'))};
  },String(at));
  assert.ok(r.seen>1&&r.seen<r.places,'In sight '+r.seen);assert.equal(r.start,r.places,'All drawn by day');
  assert.equal(r.call,0,'The change itself draws no model');assert.equal(r.most,1,'Most in one frame');assert.deepEqual(r.early,[]);
  assert.equal(r.night,r.places,'All drawn by night');assert.ok(r.now);
 },
 async 'the lights of a place follow its hours and games'({ev}){
  await ev(company,['all',5]);
  assert.deepEqual(await ev(()=>{const p=n=>spots().list.find(p=>p.name===n),coors=p('Coors Field'),[d,h]=coors.games[0],zoo=p('Denver Zoo');
   return [placeLit(coors,d,h),placeLit(coors,d,h+4),placeLit(coors,(d+1)%7,h),placeLit(zoo,2,12),placeLit(zoo,2,21)]}),[true,false,false,true,false]);
 },
 async 'fewer labels hides the pins, and other cities have their own'({ev}){
  await ev(company,[[0,3,6]]);
  assert.deepEqual(await ev(()=>{Object.assign(view,{x:districts[6].x,y:districts[6].y,k:.12,auto:false});drawMap();const shown=()=>document.querySelectorAll('.place-pin:not([hidden])').length;const a=shown();state.display.labels='Fewer';drawMap();return [a>0,shown()]}),[true,0]);
  const names=await ev(async()=>{state.display.labels='All';state.others={2:{...initial(2),cars:1,zones:[0],dividend:0}};delete state.others[2].balance;await loadWorld(cityList[2]);await switchCity(2);drawMap();return spots().list.map(p=>p.name)});
  assert.ok(names.some(n=>/Pearl/.test(n))&&!names.some(n=>/Denver/.test(n)),names.join());
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks).filter(([name])=>!process.argv[2]||name.includes(process.argv[2]));let failed=0;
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
 console.log('The week and major places passed');
})().catch(e=>{console.error(e);process.exit(1)});
