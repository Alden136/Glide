// Weather: a forecast that comes true, bad days that pay, and a map that shows it.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=48210;state.milestone=99;state.balance=5e6;state.zones=[0,1,2,3,4,5,6,7];for(const z of state.zones)state.ports[z]=6;
 state.depots=[{zone:0,tier:4}];initDemand();planCharging();deployCars(30,1);hud();
};
// Added to each page: the first coming day with this sky, the clock at an hour
// of a day, and a sky that lasts until `real` is put back.
const helpers=()=>{
 window.find=kind=>{let d=dayAt();while(weatherOn(d).kind!==kind)d++;return {...weatherOn(d),day:d}};
 window.at=(day,h)=>{state.clock=(day*24+h-9)*15;hud()};
 window.real=weatherOn;
 window.force=(kind,from=0,to=24)=>{const day={kind,from,to};weatherOn=()=>day;skyMemo={}};
 window.unforce=()=>{weatherOn=real;skyMemo={}};
};
const checks={
 async 'the first two days are dry, and snow never falls two days in a row'({ev}){
  const r=await ev(()=>cityList.filter(c=>typeof c.climate!=='string').map(c=>{const days=Array.from({length:2800},(_,d)=>weatherOn(d,c).kind),n=k=>days.filter(d=>d===k).length/2800;
   return [c.name,days[0]+days[1],days.some((d,i)=>d==='snow'&&days[i+1]==='snow'),n('rain'),n('snow'),n('hot')]}));
  for(const [name,first,twice,rain,snow,hot] of r){
   assert.ok(!/rain|snow/.test(first),name);assert.ok(!twice,name+' has snow twice');
   assert.ok(rain>.12&&rain<.3,name+' rain '+rain);assert.ok(snow>.02&&snow<.12&&snow<rain,name+' snow '+snow);assert.ok(hot>.02&&hot<.2,name+' hot '+hot);
  }
 },
 async 'each city has its own weather'({ev}){
  const r=await ev(()=>{const kinds=c=>Array.from({length:560},(_,d)=>weatherOn(d,cityList[c]).kind),[denver,boulder,collins,slc]=[0,2,4,8].map(kinds),n=(a,x,b,y)=>a.filter((k,i)=>k===x&&b[i]===y).length;
   return {boulder:n(boulder,'snow',denver,'rain'),collins:n(collins,'snow',denver,'rain'),never:n(denver,'snow',boulder,'rain'),apart:slc.filter((k,i)=>k!==denver[i]).length,near:kinds(5).join()===denver.join()}});
  assert.ok(r.boulder>0&&r.collins>=r.boulder,JSON.stringify(r));assert.equal(r.never,0);assert.ok(r.apart>100);assert.ok(r.near);
 },
 async 'the desert has no snow, little rain and a very hot summer'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='desert'),days=Array.from({length:2800},(_,d)=>[weatherOn(d,c).kind,seasons[seasonOf(d)][0]]),n=k=>days.filter(d=>d[0]===k);
   return {snow:n('snow').length,hot:n('hot').length,first:days[0][0]+days[1][0],rain:n('rain').length/2800,heat:n('heat').length/2800,when:[...new Set(n('heat').map(d=>d[1]))],apart:days.filter(([k],d)=>k!==weatherOn(d,cityList[0]).kind).length,year:usualSky(c)}});
  assert.equal(r.snow+r.hot,0);assert.equal(r.first,'clearclear');assert.ok(r.rain>.08&&r.rain<.2,'Rain '+r.rain);
  assert.ok(r.heat>.12&&r.heat<.25,'Heat '+r.heat);assert.ok(r.when.includes('Summer')&&!r.when.includes('Winter'),r.when.join());assert.ok(r.apart>300);
  assert.ok(r.year.riders>1&&r.year.riders<1.08&&r.year.outdoors<1,JSON.stringify(r.year));
 },
 async 'extreme heat sends riders into cool cars and visitors indoors'({p,ev}){
  await ev(company);
  const r=await ev(()=>{const read=()=>[marketDemand(1),passengerFare(fleet[0],3,false,false,1),batteryRange({model:1}),roadSpeed(1)];at(9,14);force('clear');const mild=read();force('heat',11,21);const heat=read();
   return {ratio:heat.map((v,i)=>v/mild[i]),out:skyAt().outdoors}});
  assert.ok(Math.abs(r.ratio[0]-1.25)<.01&&r.ratio[1]>1.05,JSON.stringify(r));assert.ok(Math.abs(r.ratio[2]-.9)<.01);assert.equal(r.ratio[3],1);assert.equal(r.out,.5);
  await ev(()=>act('conditions'));
  assert.match(await p.locator('.next-sky').innerText(),/Extreme heat\s+Until 9 PM\s+\+25%\s+riders\s+\+10%\s+fares\s+−50%\s+visitors outdoors\s+−10%\s+range/);
 },
 async 'the coast has fog, some winter rain, and neither snow nor heat'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='coast'),days=Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length,fog=days.filter(d=>d.kind==='fog');
   return {other:days.filter(d=>!['clear','fog','rain'].includes(d.kind)).length,first:days[0].kind+days[1].kind,rain:n('rain')/2800,fog:fog.length/2800,wet:[n('rain','Winter'),n('rain','Summer')],misty:[n('fog','Summer'),n('fog','Winter')],hours:fog.every(d=>d.from<d.to&&d.to<=24&&d.to-d.from>=4),
    morning:fog.some(d=>d.from<7),evening:fog.some(d=>d.to===24),apart:days.filter((d,i)=>d.kind!==weatherOn(i,cityList[0]).kind).length,year:usualSky(c)}});
  assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.ok(r.rain>.12&&r.rain<.3,'Rain '+r.rain);assert.ok(r.fog>.2&&r.fog<.45,'Fog '+r.fog);
  assert.ok(r.wet[0]>4*r.wet[1]&&r.misty[0]>4*r.misty[1],JSON.stringify(r));assert.ok(r.hours&&r.morning&&r.evening);assert.ok(r.apart>300);
  assert.ok(r.year.riders>1&&r.year.riders<1.08&&r.year.outdoors<1,JSON.stringify(r.year));
 },
 async 'Los Angeles is dry and sunny, with fog on early summer mornings'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='sunny'),days=Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length,fog=days.filter(d=>d.kind==='fog');
   return {name:c.name,other:days.filter(d=>!['clear','fog','rain','hot'].includes(d.kind)).length,first:days[0].kind+days[1].kind,rain:n('rain')/2800,fog:fog.length/2800,hot:n('hot')/2800,clear:n('clear')/2800,wet:['Winter','Summer'].map(s=>n('rain',s)),misty:['Summer','Winter'].map(s=>n('fog',s)),
    warm:['Summer','Winter'].map(s=>n('hot',s)),mornings:fog.every(d=>d.from<7&&d.to>=9&&d.to<=12),year:usualSky(c),coast:Array.from({length:2800},(_,d)=>weatherOn(d,cityList[13]).kind).filter(k=>k==='hot').length}});
  assert.equal(r.name,'Los Angeles');assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.ok(r.rain>.06&&r.rain<.18,'Rain '+r.rain);assert.ok(r.fog>.1&&r.fog<.25,'Fog '+r.fog);
  assert.ok(r.hot>.05&&r.hot<.2,'Hot '+r.hot);assert.ok(r.clear>.5,'Clear '+r.clear);assert.ok(r.wet[0]>5*r.wet[1]&&r.misty[0]>r.misty[1]&&r.warm[0]>0&&!r.warm[1]&&r.mornings,JSON.stringify(r));
  assert.equal(r.coast,0);assert.ok(r.year.riders>1&&r.year.riders<1.08&&r.year.outdoors>1,JSON.stringify(r.year));
 },
 async 'Chicago has long snows, icy winds off the lake and rainy springs'({p,ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='windy'),read=c=>Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),days=read(c),denver=read(cityList[0]),n=(k,s,all=days)=>all.filter(d=>d.kind===k&&(!s||d.season===s)).length;
   return {name:c.name,other:days.filter(d=>!['clear','rain','snow','hot','cold'].includes(d.kind)).length,first:days[0].kind+days[1].kind,rain:n('rain')/2800,snow:[n('snow'),n('snow','',denver)],row:days.some((d,i)=>i&&d.kind==='snow'&&days[i-1].kind==='snow'),
    long:days.filter(d=>d.kind==='snow').every(d=>d.to-d.from>=10&&d.to<=24),cold:[n('cold','Winter'),n('cold')],hot:n('hot')/2800,elsewhere:cityList.filter(o=>o!==c&&read(o).some(d=>d.kind==='cold')).length,year:usualSky(c)}});
  assert.equal(r.name,'Chicago');assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.ok(r.rain>.15&&r.rain<.32,'Rain '+r.rain);assert.ok(r.snow[0]>1.5*r.snow[1],'Snow '+r.snow);assert.ok(r.row&&r.long);
  assert.ok(r.cold[0]>.2*700&&r.cold[0]<.55*700&&r.cold[0]>.85*r.cold[1],'Cold '+r.cold);assert.equal(r.elsewhere,0);assert.ok(r.hot>.02&&r.hot<.15,'Hot '+r.hot);assert.ok(r.year.riders>1.03&&r.year.riders<1.2,JSON.stringify(r.year));
  // Icy wind: more riders and better fares, but less range and empty parks.
  await ev(company);
  const s=await ev(()=>{const read=()=>[marketDemand(1),passengerFare(fleet[0],3,false,false,1),batteryRange({model:1}),roadSpeed(1)];at(9,14);force('clear');const mild=read();force('cold',5,22);return read().map((v,i)=>v/mild[i])});
  assert.ok(Math.abs(s[0]-1.2)<.01&&s[1]>1.05,String(s));assert.ok(Math.abs(s[2]-.85)<.01,String(s));assert.equal(s[3],1);
  await ev(()=>act('conditions'));
  assert.match(await p.locator('.next-sky').innerText(),/Icy wind\s+Until 10 PM\s+\+20%\s+riders\s+\+10%\s+fares\s+−50%\s+visitors outdoors\s+−15%\s+range/);
 },
 async 'Long Island has warm summers, snow and rain in winter, and some fog off the ocean'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='shore'),days=Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length;
   return {name:c.name,first:days[0].kind+days[1].kind,other:days.filter(d=>!['clear','rain','snow','hot','fog'].includes(d.kind)).length,rain:n('rain')/2800,snow:['Winter','Summer'].map(s=>n('snow',s)/700),wetWinter:n('rain','Winter')/700,fog:['Spring','Winter'].map(s=>n('fog',s)/700),hot:['Summer','Winter'].map(s=>n('hot',s)/700),year:usualSky(c)}});
  assert.equal(r.name,'Long Island');assert.equal(r.other,0);assert.equal(r.first,'clearclear');
  assert.ok(r.rain>.18&&r.rain<.35,'Rain '+r.rain);assert.ok(r.snow[0]>.06&&r.snow[0]<.2&&!r.snow[1],'Snow '+r.snow);assert.ok(r.wetWinter>.1,'Winter rain '+r.wetWinter);
  assert.ok(r.fog[0]>.06&&r.fog[0]<.25&&r.fog[0]>r.fog[1],'Fog '+r.fog);assert.ok(r.hot[0]>.05&&r.hot[0]<.4&&!r.hot[1],'Hot '+r.hot);assert.ok(r.year.riders>1&&r.year.riders<1.12,JSON.stringify(r.year));
 },
 async 'Austin has long hot summers, storms on warm days and mild winters'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='hills'),days=Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length,storms=days.filter(d=>d.kind==='storm');
   return {name:c.name,other:days.filter(d=>!['clear','rain','hot','heat','storm'].includes(d.kind)).length,first:days[0].kind+days[1].kind,storm:['Spring','Summer','Fall','Winter'].map(s=>n('storm',s)/700),rain:n('rain')/2800,heat:['Summer','Spring','Winter'].map(s=>n('heat',s)/700),hot:n('hot')/2800,hours:storms.every(d=>d.from>=12&&d.to-d.from<=5),year:usualSky(c)}});
  assert.equal(r.name,'Austin');assert.equal(r.other,0);assert.doesNotMatch(r.first,/rain|storm/);assert.ok(r.hours);
  assert.ok(r.storm[0]>.12&&r.storm[0]<.35&&r.storm[0]>r.storm[1]&&r.storm[1]>.08&&r.storm[3]===0,'Storms '+r.storm);
  assert.ok(r.rain>.06&&r.rain<.2,'Rain '+r.rain);assert.ok(r.heat[0]>.15&&r.heat[0]<.45&&!r.heat[1]&&!r.heat[2],'Heat '+r.heat);assert.ok(r.hot>.15&&r.hot<.4,'Hot '+r.hot);
  assert.ok(r.year.riders>1.02&&r.year.riders<1.12,JSON.stringify(r.year));
 },
 async 'Miami is warm all year, with summer storms in the afternoon and dry winters'({p,ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='tropical'),read=c=>Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),days=read(c),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length,storms=days.filter(d=>d.kind==='storm');
   return {name:c.name,other:days.filter(d=>!['clear','rain','hot','storm'].includes(d.kind)).length,first:days[0].kind+days[1].kind,storm:['Summer','Fall','Spring','Winter'].map(s=>n('storm',s)/700),rain:n('rain')/2800,winter:n('rain','Winter')/700,hot:['Summer','Winter'].map(s=>n('hot',s)/700),
    hours:storms.every(d=>d.from>=12&&d.from<=16&&d.to-d.from>=2&&d.to-d.from<=5),elsewhere:cityList.filter(o=>o!==c&&o.climate!=='hills'&&read(o).some(d=>d.kind==='storm')).length,year:usualSky(c)}});
  assert.equal(r.name,'Miami');assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.equal(r.elsewhere,0);assert.ok(r.hours);
  assert.ok(r.storm[0]>.4&&r.storm[0]<.65&&r.storm[0]>r.storm[1]&&r.storm[1]>r.storm[2]&&r.storm[2]>r.storm[3],'Storms '+r.storm);
  assert.ok(r.rain>.03&&r.rain<.2&&r.winter<.25,'Rain '+[r.rain,r.winter]);assert.ok(r.hot[0]>.25&&r.hot[1]<.02,'Hot '+r.hot);assert.ok(r.year.riders>1.02&&r.year.riders<1.12,JSON.stringify(r.year));
  // A storm: more riders and better fares, slower streets and empty beaches.
  await ev(company);
  const s=await ev(()=>{const read=()=>[marketDemand(1),passengerFare(fleet[0],3,false,false,1),batteryRange({model:1}),roadSpeed(1)];at(9,14);force('clear');const mild=read();force('storm',13,17);const out=read().map((v,i)=>v/mild[i]);paintWeather();return [...out,$('weather').dataset.sky]});
  assert.ok(Math.abs(s[0]-1.4)<.01&&s[1]>1.15,String(s));assert.equal(s[2],1);assert.ok(s[3]>1.1&&s[3]<1.2,String(s));assert.equal(s[4],'rain','It rains on the map');
  await ev(()=>act('conditions'));
  assert.match(await p.locator('.next-sky').innerText(),/Thunderstorm\s+Until 5 PM\s+\+40%\s+riders\s+\+30%\s+fares\s+−50%\s+visitors outdoors\s+−13%\s+speed/);
 },
 async 'Grand Junction shares Colorado fronts, but is drier and hotter than Denver'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='valley'),read=c=>Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),days=read(c),denver=read(cityList[0]),wet=d=>d.kind==='rain'||d.kind==='snow',n=(k,s,all=days)=>all.filter(d=>d.kind===k&&(!s||d.season===s)).length;
   return {name:c.name,other:days.filter(d=>!['clear','rain','snow','hot'].includes(d.kind)).length,first:days[0].kind+days[1].kind,wet:days.filter(wet).length/2800,front:days.filter((d,i)=>wet(d)&&!wetDay(i,1)).length,snow:n('snow'),row:days.some((d,i)=>i&&d.kind==='snow'&&days[i-1].kind==='snow'),summer:n('hot','Summer')/n('hot'),hot:[n('hot'),n('hot','',denver)],year:usualSky(c)}});
  assert.equal(r.name,'Grand Junction');assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.ok(r.wet>.1&&r.wet<.2,'Wet '+r.wet);assert.equal(r.front,0,'It never rains there without a front');
  assert.ok(r.snow>20&&!r.row,'Snow '+r.snow);assert.ok(r.summer>.8,'Hot in summer '+r.summer);assert.ok(r.hot[0]>1.2*r.hot[1],JSON.stringify(r.hot));assert.ok(r.year.riders>1&&r.year.riders<1.12,JSON.stringify(r.year));
 },
 async 'Seattle has long days of drizzle, a dry summer and never snow'({ev}){
  const r=await ev(()=>{const c=cityList.find(c=>c.climate==='rainy'),days=Array.from({length:2800},(_,d)=>({...weatherOn(d,c),season:seasons[seasonOf(d)][0]})),n=(k,s)=>days.filter(d=>d.kind===k&&(!s||d.season===s)).length,grey=days.filter(d=>d.kind==='drizzle');
   return {other:days.filter(d=>!['clear','rain','drizzle'].includes(d.kind)).length,first:days[0].kind+days[1].kind,rain:n('rain')/2800,grey:grey.length/2800,wet:['Winter','Summer'].map(s=>n('rain',s)+n('drizzle',s)),long:grey.every(d=>d.from<d.to&&d.to<=24&&d.to-d.from>=9),year:usualSky(c)}});
  assert.equal(r.other,0);assert.equal(r.first,'clearclear');assert.ok(r.rain>.08&&r.rain<.25,'Rain '+r.rain);assert.ok(r.grey>.25&&r.grey<.45,'Drizzle '+r.grey);
  assert.ok(r.wet[0]>3*r.wet[1]&&r.long,JSON.stringify(r));assert.ok(r.year.riders>1&&r.year.riders<1.08,JSON.stringify(r.year));
 },
 async 'drizzle brings a few riders, slows cars a little and falls softly over the map'({p,ev}){
  await ev(company);
  const r=await ev(()=>{const read=()=>[marketDemand(1),passengerFare(fleet[0],3,false,false,1),batteryRange({model:1}),roadSpeed(1)];at(9,14);force('clear');const mild=read();force('drizzle',8,22);const grey=read();state.speed=0;state.paused=false;hud();
   const el=$('weather'),look=getComputedStyle(el),layer=getComputedStyle(el.firstElementChild);
   return {ratio:grey.map((v,i)=>v/mild[i]),out:skyAt().outdoors,sky:el.dataset.sky,seen:look.visibility,moves:layer.animationName,drops:layer.backgroundImage.length>200,name:skyName()}});
  assert.ok(Math.abs(r.ratio[0]-1.1)<.01&&r.ratio[1]>1.02,JSON.stringify(r));assert.equal(r.ratio[2],1);assert.ok(r.ratio[3]>1&&r.ratio[3]<1.08,'Speed '+r.ratio[3]);assert.equal(r.out,.75);
  assert.deepEqual([r.sky,r.seen,r.name,r.moves,r.drops],['drizzle','visible','Drizzle','fall',true]);
  await ev(()=>act('conditions'));
  assert.match(await p.locator('.next-sky').innerText(),/Drizzle\s+Until 10 PM\s+\+10%\s+riders\s+\+5%\s+fares\s+−25%\s+visitors outdoors\s+−5%\s+speed/);
  assert.ok(await p.locator('.forecast svg').first().evaluate(e=>e.childElementCount>1),'The icon is drawn');
 },
 async 'fog brings some riders, keeps visitors indoors and drifts over the map'({p,ev}){
  await ev(company);
  const r=await ev(()=>{const read=()=>[marketDemand(1),passengerFare(fleet[0],3,false,false,1),batteryRange({model:1}),roadSpeed(1)];at(9,14);force('clear');const mild=read();force('fog',12,24);const fog=read();state.speed=0;state.paused=false;hud();
   const el=$('weather'),look=getComputedStyle(el),layer=getComputedStyle(el.firstElementChild);
   return {ratio:fog.map((v,i)=>v/mild[i]),out:skyAt().outdoors,sky:el.dataset.sky,seen:look.visibility,moves:layer.animationName,name:skyName()}});
  assert.ok(Math.abs(r.ratio[0]-1.15)<.01&&r.ratio[1]>1.05,JSON.stringify(r));assert.equal(r.ratio[2],1);assert.ok(r.ratio[3]>1&&r.ratio[3]<1.08,'Speed '+r.ratio[3]);assert.equal(r.out,.75);
  assert.deepEqual([r.sky,r.seen,r.name],['fog','visible','Fog']);assert.notEqual(r.moves,'none');
  await ev(()=>act('conditions'));
  assert.match(await p.locator('.next-sky').innerText(),/Fog\s+Until midnight\s+\+15%\s+riders\s+\+10%\s+fares\s+−25%\s+visitors outdoors\s+−5%\s+speed/);
  assert.ok(await p.locator('.forecast svg').first().evaluate(e=>e.childElementCount>1),'The icon is drawn');
 },
 async 'the same day brings the same weather after a reload'({p,ev}){
  const read=()=>JSON.stringify(cityList.map(c=>Array.from({length:60},(_,d)=>weatherOn(d,c))));
  const was=await ev(read);await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.equal(await ev(read),was);
 },
 async 'rain and snow bring riders and fares, and slow the cars'({ev}){
  await ev(company);
  const r=await ev(()=>{const out={},f=find('snow');at(f.day,14);
   for(const kind of ['clear','rain','snow']){force(kind);out[kind]=[marketDemand(1),passengerFare(fleet[0],3,false,false,1),roadSpeed(1),batteryRange({model:1}),batteryRange({model:1,airport:'to'})];state.levels[6]=1;out[kind].push(roadSpeed(1));state.levels[6]=0}
   return out});
  const gain=(k,i)=>r[k][i]/r.clear[i];
  assert.ok(Math.abs(gain('rain',0)-1.25)<.01&&Math.abs(gain('snow',0)-1.5)<.01,'Riders');assert.ok(gain('rain',1)>1.1&&gain('snow',1)>1.3,'Fares');
  assert.ok(gain('rain',2)>1.05&&gain('snow',2)>gain('rain',2),'Speed');assert.equal(gain('rain',3),1);assert.ok(Math.abs(gain('snow',3)-.8)<.01,'Range');
  assert.equal(gain('snow',4),1,'The airport express keeps its range');assert.equal(gain('snow',5),1,'Advanced Sensors');
 },
 async 'a snowy day earns more than a clear one, and no car runs dry'({ev}){
  await ev(company);
  const r=await ev(()=>{const out={};ready=false;
   for(const kind of ['clear','snow']){let sum=0,low=1;for(let k=0;k<4;k++){
    state.reports=[];state.queue={};fleet=[];state.clock=(8*24+7-9)*15;force(kind,9,18);initDemand();deployCars(25,1);
    const was=state.balance;for(let i=0;i<12*15;i++){advance(1,false);low=Math.min(low,...fleet.map(c=>c.battery))}sum+=state.balance-was}
    out[kind]=[sum,low]}
   return out});
  assert.ok(r.snow[0]>r.clear[0]*1.05,'Snow '+r.snow+' clear '+r.clear);assert.ok(r.snow[1]>.01,'Lowest battery '+r.snow[1]);
 },
 async 'estimates use the average of a year and stay the same in a storm'({ev}){
  await ev(company);
  const r=await ev(()=>{const f=find('snow'),sum=()=>JSON.stringify(hourlyDemand());u=usualSky();at(f.day,14);force('clear');const before=sum();force('snow');return {same:before===sum(),u,left:wholeDay}});
  assert.ok(r.same);assert.ok(!r.left);assert.ok(r.u.riders>1&&r.u.riders<1.08);assert.ok(r.u.range<1&&r.u.range>.95);
 },
 async 'a hot day fills the lakes and open-air stages'({ev}){
  const r=await ev(async()=>{await loadWorld(cityList[11]);const w=built[11];state.city=11;stops=w.stops;districts=w.districts;
   const read=kind=>{force(kind);return spots().list.map(p=>[p.name,openAir(p),Array.from({length:24},(_,h)=>arriving(p,weekday(),h)).reduce((a,b)=>a+b)])},cool=read('clear'),hot=read('hot');
   return cool.map((c,i)=>[c[0],c[1],c[2]?hot[i][2]/c[2]:null])});
  assert.ok(r.find(p=>p[0]==='Waneka Lake')[1]&&r.find(p=>p[0]==='Broomfield Amphitheater')[1]);
  for(const [name,open,gain] of r)if(gain)assert.ok(Math.abs(gain-(open?1.5:1))<.01,name+' '+gain);
 },
 async 'the forecast shows five days that come true'({p,ev}){
  await ev(company);await ev(()=>act('conditions'));
  const shown=await p.locator('.forecast>div').evaluateAll(a=>a.map(e=>e.dataset.sky)),coming=await ev(()=>Array.from({length:5},(_,i)=>weatherOn(dayAt()+i).kind));
  assert.equal(shown.length,5);assert.deepEqual(shown.slice(1),coming.slice(1));
  await ev(()=>{const f=find('snow');at(f.day,f.from-2);updatePanel()});
  assert.match(await p.locator('.next-sky').innerText(),/Snow\s+Today, .*\s+\+50%\s+riders\s+\+40%\s+fares/);
  await ev(()=>{state.clock+=45;hud();updatePanel()});assert.match(await p.locator('.next-sky').innerText(),/Snow\s+Until /);
  assert.equal(await ev(()=>$('time').dataset.sky),'snow');assert.match(await p.locator('#time').getAttribute('aria-label'),/snow/);
 },
 async 'snow is announced three hours ahead and when it starts'({ev}){
  await ev(company);
  const r=await ev(()=>{const f=find('snow'),out=[];toast=t=>out.push(t);for(let h=f.from-4;h<=f.from+2;h++){at(f.day,h);announceWeather()}return out});
  assert.equal(r.length,2,r.join());assert.match(r[0],/^Snow from .* · Charge your cars$/);assert.match(r[1],/^Snow until /);
 },
 async 'rain and snow show on the map, stop when paused and can be turned off'({p,ev}){
  await ev(company);const look=()=>({sky:$('weather').dataset.sky,seen:getComputedStyle($('weather')).visibility,ground:groundColor(),riders:marketDemand(1),touch:getComputedStyle($('weather')).pointerEvents});
  await ev(()=>{const f=find('snow');state.speed=0;state.paused=false;at(f.day,f.from+2);state.paused=true;hud()});
  const on=await ev(look);assert.equal(on.sky,'snow');assert.equal(on.seen,'visible');assert.equal(on.touch,'none');
  assert.equal(await ev(()=>getComputedStyle($('weather').firstElementChild).animationPlayState),'paused');
  await ev(()=>act('settings'));await p.locator('[data-display=weather]').setChecked(false);await ev(()=>hud());const off=await ev(look);
  assert.equal(off.sky,'');assert.notEqual(off.ground,on.ground,'The ground is not white any more');assert.equal(off.riders,on.riders,'It still snows');
  await p.locator('[data-display=weather]').setChecked(true);await p.locator('[data-display=motion]').setChecked(true);await ev(()=>hud());assert.equal(await ev(()=>$('weather').dataset.sky),'','Nothing moves with less motion');
 },
 async 'the ground stays white for a while and then clears'({ev}){
  await ev(company);
  assert.deepEqual(await ev(()=>{const f=find('snow');return [f.from,f.from+2,f.to-1,f.to+8,f.to+11].map(h=>{at(f.day,h);return snowCover()})}),[false,true,true,true,false]);
 },
 async 'the clock fits its icon beside the day on every phone'({p,ev}){
  await ev(company);
  for(const width of [320,360,390,430,768,1280]){
   await p.setViewportSize({width,height:800});await ev(()=>hud());
   const r=await ev(()=>{const box=e=>e.getBoundingClientRect(),bar=box($('time')),i=box($('time').querySelector('svg')),day=box($('time').querySelector('span')),spans=[...$('time').querySelectorAll('span')].map(box);
    return {inside:i.top>=bar.top&&i.bottom<=bar.bottom&&i.left>=bar.left&&i.right<=bar.right,size:i.width,level:Math.abs((i.top+i.bottom)-(day.top+day.bottom))/2,over:spans.some(s=>i.right>s.left+1&&i.left<s.right-1&&i.bottom>s.top+1&&i.top<s.bottom-1)}});
   assert.ok(r.size>0&&r.inside&&!r.over&&r.level<3,width+' '+JSON.stringify(r));
  }
 }
};
(async()=>{
 const browser=await chromium.launch(),todo=Object.entries(checks);let failed=0;
 const worker=async()=>{
  for(let next;next=todo.shift();){
   const [name,check]=next,p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   try{
    await p.goto(process.env.GLIDE_HTML?'file://'+process.env.GLIDE_HTML:url);await p.waitForSelector('#loading',{state:'detached'});await p.evaluate(helpers);
    await check({p,ev:p.evaluate.bind(p)});assert.deepEqual(errors,[]);console.log('ok: '+name);
   }catch(e){failed++;console.error('FAILED '+name+'\n'+String(e.stack).slice(0,700))}
   await p.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Weather passed');
})().catch(e=>{console.error(e);process.exit(1)});
