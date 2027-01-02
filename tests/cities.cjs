// City data, any number of cities in one save, and rebuilt road maps.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const url='http://127.0.0.1:3000/',root=path.join(__dirname,'..');
const cityList=require('./cityData.cjs')();
// Saves point at stops by number. New districts must go after these, with
// earlier stops unchanged. Append a line here whenever a city grows.
const published={
 0:[[38,1646,'d7e2bd4f66c0'],[48,2148,'b32afc897558'],[54,2385,'502228ae4c8a'],[71,3092,'f8532aa11d75'],[81,3596,'e3ba9625370e']],
 1:[[6,255,'b18cfd16f237'],[18,785,'a7d8ce0f6039'],[27,1113,'b9cbac5986c6'],[69,2581,'5984fba19d4d']],
 2:[[16,641,'61c26a0d789b'],[18,681,'b97cb992a75d'],[22,763,'19f3df56c82e']],
 3:[[35,1982,'6121cb925031'],[44,2413,'d3408eb3a0e5']],
 4:[[47,1386,'51a38b4a8c0b']],
 5:[[46,1491,'8e9dc2df66ea']],
 6:[[49,1499,'3eb408534fd9']],
 7:[[61,1420,'89db8a54df89']],
 8:[[34,926,'9860dca0ddfc'],[64,1644,'579e29bcb1b5']],
 9:[[59,1254,'efba164cf97a']],
 10:[[79,2214,'485b0bf3563d']],
 11:[[81,1794,'265d29ca9c44']],
 12:[[99,2887,'06bc7b629075']],
 13:[[95,2629,'4f7ddb9ea3a3'],[129,3609,'505d4e68d43f']],
 14:[[85,2251,'23385562b2ff']],
 15:[[105,2768,'1982ad21992f'],[138,4158,'1774cfc2e1b8']],
 16:[[113,4279,'ba62e6c7f316']],
 17:[[85,1968,'667bb62bfa07']],
 18:[[123,4123,'d1787fbc8c27']],
 19:[[136,4167,'52eeeff753a8']],
 20:[[134,3735,'b850616fc9e8']],
 21:[[75,2071,'9d579459251d']],
 22:[[135,3512,'ecbc48191086']],
 23:[[90,2580,'6e6377375603']],
 24:[[109,2946,'3693c64f6497']]
};
function checkData(){
 // Income grows more slowly the bigger a company gets, so the later cities may
 // not cost many times the one before.
 const permits=cityList.map(c=>c.permit||0).sort((a,b)=>a-b);
 permits.forEach((v,i)=>assert.ok(permits[i-1]<5e7||!i||v<=3*permits[i-1],'A city for $'+v+' after one for $'+permits[i-1]));
 assert.ok(permits.at(-1)<=5.1e9,'The dearest city costs $'+permits.at(-1));
 for(const [id,c] of cityList.entries()){
  assert.equal(c.id,id,'City ids follow their order');
  const zones=JSON.parse(fs.readFileSync(path.join(root,'assets',c.files[1]+'.json')));
  const stops=zones.flatMap(z=>z.stops),n=zones.length;
  assert.equal(c.neighbors.length,n,c.name+' neighbors');assert.equal(c.demand.length,n,c.name+' demand');
  c.neighbors.forEach((list,a)=>list.forEach(b=>assert.ok(c.neighbors[b]?.includes(a),c.name+' '+a+' and '+b)));
  for(const z of [...Object.keys(c.peaks),...c.hubs,...c.central,...c.nightlife])assert.ok(+z<n,c.name+' district '+z);
  assert.ok(c.firstCharger<zones[0].stops.length,c.name+' first charger');
  for(const [stop,name] of c.landmarks)assert.ok(stops[stop],name);
  // Bookings keep these names, and a save file with markup in it is refused.
  for(const name of [c.name,...c.landmarks.map(l=>l[1]),...zones.map(z=>z.name),...stops.map(s=>s[1])])assert.ok(!/[<>&"]/.test(name),c.name+': a save cannot hold the name '+name);
  // Places keep their order too: a day's report refers to them by number.
  for(const p of c.places){const z=zones.findIndex((_,k)=>zones.slice(0,k+1).reduce((n,q)=>n+q.stops.length,0)>p.stop);
   assert.ok(stops[p.stop]&&p.size>0&&['trip','shops','outdoors','stadium','flights','campus','cruises','nights','dusk'].includes(p.kind),p.name);assert.ok(!/[<>&"]/.test(p.name),p.name);
   assert.ok(Math.hypot(stops[p.stop][0][0]-p.at[0],stops[p.stop][0][1]-p.at[1])<1300,p.name+' is far from its curb in '+zones[z].name);
   assert.equal(p.kind==='stadium',!!p.games?.every(([d,h])=>d>=0&&d<7&&h>=10&&h<=19),p.name+' games')}
  if(c.event)assert.ok(c.event.stops.every(s=>zones.findIndex((_,z)=>zones.slice(0,z+1).reduce((k,q)=>k+q.stops.length,0)>s)===c.event.zone),c.name+' event stops');
  if(c.express){
   const far=cityList[c.express.to];
   assert.equal(far.express.to,id);assert.equal(far.express.zone,c.express.farZone);
  }
  const area=s=>Math.abs(s.reduce((sum,[x,y],i)=>sum+s.at(i-1)[0]*y-x*s.at(i-1)[1],0))/2/1609.344**2;
  // Managers plan with this table instead of the map. tools/sites.py writes it.
  assert.deepEqual(c.sites,zones.map((z,i)=>[z.name,z.x,z.y,z.stops.length,c.sites[i]?.[4]]),c.name+' sites, run tools/sites.py');
  // The map draws the cities of Colorado and Utah with Denver's scale. On the ground, a degree of
  // longitude is shorter further north.
  const ground=s=>{const ys=s.map(p=>p[1]),f=(c.origin[0]-(Math.min(...ys)+Math.max(...ys))/2/111100)*Math.PI/180;
   return (111412.84*Math.cos(f)-93.5*Math.cos(3*f)+.118*Math.cos(5*f))*(111132.954-559.822*Math.cos(2*f)+1.175*Math.cos(4*f))/((c.degree||85650)*111100)};
  assert.deepEqual(c.areas.length,zones.length);
  zones.forEach((z,i)=>assert.ok(Math.abs(c.areas[i]-area(z.shape)*ground(z.shape))<.0051,z.name+' is not '+c.areas[i]+' square miles, run tools/sites.py'));
  // Districts open one neighbor at a time, so every stop must be able to drive
  // into each neighboring district, or its cars could never reach a charger.
  const from=zones.map((_,i)=>zones.slice(0,i).reduce((k,z)=>k+z.stops.length,0)),home=stops.map((_,s)=>from.findLastIndex(f=>f<=s));
  c.neighbors.forEach((list,a)=>list.forEach(b=>{
   const back=new Map(),ok=new Set(zones[b].stops.map((_,k)=>from[b]+k)),near=[0,a,b];
   stops.forEach((s,i)=>{if(near.includes(home[i]))for(const [to] of s[2])back.set(to,[...back.get(to)||[],i])});
   for(const s of ok)for(const i of back.get(s)||[])ok.add(i);
   assert.ok(zones[a].stops.every((_,k)=>ok.has(from[a]+k)),c.name+': no way from '+zones[a].name+' to '+zones[b].name);
  }));
  // Every pair with drives between them can be bought one after the other, a bridge included.
  // Denver's first districts, drawn by hand, leave out two such pairs.
  stops.forEach((s,i)=>{for(const [to] of s[2])assert.ok(!id||home[to]===home[i]||c.neighbors[home[i]].includes(home[to]),c.name+': '+zones[home[i]].name+' and '+zones[home[to]].name+' are not neighbors')});
  stops.forEach((s,i)=>assert.ok(s[2].some(([to])=>home[to]===home[i]),c.name+': no ride at home from stop '+i));
  // On a wide screen the drawn streets go 9 km south of zero, or as far as the city says.
  const low=Math.max(...zones.flatMap(z=>z.shape.map(p=>p[1]))),drawn=[...Object.values(JSON.parse(fs.readFileSync(path.join(root,'assets',c.files[0]+'.json')))).join('').matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);
  assert.ok(low<(c.south||9000),c.name+' districts run off the drawn map');
  if(c.south)for(const side of [-1,1])assert.ok(drawn.some(([x,y])=>x*side>11000&&y>c.south-500),c.name+' ground beside its southern districts');
  if(c.north)for(const side of [-1,1])assert.ok(drawn.some(([x,y])=>x*side>11000&&y<500-c.north),c.name+' ground in its north corners');
  if(c.east)assert.ok(Math.max(...zones.flatMap(z=>z.shape.map(p=>p[0])))<c.east,c.name+' districts run off the east side');
  // Bare mountains can leave a far corner empty, so the drawn ground only has to come close there.
  if(c.west)for(const [side,end] of [[-1,c.west],[1,c.east||11500]])for(const down of [-1,1])assert.ok(drawn.some(([x,y])=>x*side>end*.8&&y*down>5000),c.name+' ground far to its sides');
  assert.ok(published[id],'Record the published stops of '+c.name);
  for(const [districts,count,hash] of published[id]){
   const kept=zones.slice(0,districts).flatMap(z=>z.stops.map(s=>s[0]));
   assert.equal(kept.length,count,c.name+' stops');
   assert.equal(crypto.createHash('md5').update(JSON.stringify(kept)).digest('hex').slice(0,12),hash,c.name+' stops moved. Saves would point at the wrong curb');
  }
 }
}
const checks={
 async 'an older two-city save keeps both cities'({ev,p,reload}){
  await company(ev);
  await ev(()=>{
   const old=JSON.parse(saveText(snapshot()));delete old.others;
   old.version=3;old.remote={city:1,cars:4,zones:[0,1,2],ports:{0:2},depots:[{zone:0,tier:1}],trips:[null,null,null,null],levels:undefined,dividend:321};
   ready=false;return storeGame(old);
  });
  await reload();
  assert.deepEqual(await ev(()=>[totalCars(),totalZones(),state.others[1].cars,state.others[1].dividend,'remote' in state]),[24,6,4,321,false]);
  assert.equal(await ev(()=>backgroundRate()),321);
 },
 async 'cities sit under their state and each state folds up'({ev,p,reload}){
  await company(ev);
  await ev(()=>{state.others={8:{...initial(8),dividend:10}};act('company')});
  const look=()=>ev(()=>[...sheet.querySelectorAll('.state')].map(s=>{const head=s.querySelector('.state-head');
   return [head.querySelector('b').textContent,head.querySelector('small').textContent,head.getAttribute('aria-expanded'),[...s.querySelectorAll('[data-action^=switchcity],[data-action^=goals]')].map(b=>+b.dataset.action.split('-')[1])]}));
  // The state being played comes first, then the rest by name. States with a city of yours start open.
  assert.deepEqual(await look(),[['Colorado','1 of 13 cities open','true',[0,1,2,3,4,5,6,7,9,10,11,17,21]],['Arizona','0 of 2 cities open','false',[]],['California','0 of 2 cities open','false',[]],['District of Columbia','Washington, D.C.','false',[]],['Florida','Miami','false',[]],['Illinois','Chicago','false',[]],['Louisiana','New Orleans','false',[]],['Nevada','Las Vegas','false',[]],['Texas','Austin','false',[]],['Utah','Salt Lake City','true',[8,8]],['Washington','Seattle','false',[]]]);
  const tap=code=>p.locator('#panel [data-action=cities-'+code+']').click();
  await tap('CO');await tap('NV');
  const after=await look();assert.deepEqual([after[0][2],after[0][3],after[7][2],after[7][3]],['false',[],'true',[14]]);
  assert.equal(await p.locator('#panel [data-action=metro]').count(),0,'The state map belongs to the state');
  assert.equal(await ev(()=>document.activeElement.dataset.action),'cities-NV');
  await ev(()=>save());await reload();await ev(()=>act('company'));assert.deepEqual(await look(),after,'Folds are remembered');
  await tap('CO');assert.match(await p.locator('#panel [data-action=metro]').innerText(),/Colorado/);
  assert.equal(await ev(()=>cityList.every(c=>stateNames[c.stateCode])),true);
 },
 async 'three cities keep separate fleets and share the money'({ev,p,travel}){
  await company(ev);
  await ev(()=>{cityList.forEach(c=>(state.display.states??={})[c.stateCode]=true);act('company')});
  const text=await p.locator('#panel').innerText();
  assert.match(text,/Aurora\s+69 districts\s+Open · \$12,000/);assert.match(text,/Boulder[^$]*Open · \$3\.00M/);assert.match(text,/Colorado Springs\s+44 districts\s+Open · \$20\.00M/);assert.match(text,/Fort Collins\s+47 districts\s+Open · \$75\.00M/);assert.match(text,/Lakewood\s+46 districts\s+Open · \$200\.00M/);assert.match(text,/Arvada\s+49 districts\s+Open · \$400\.00M/);assert.match(text,/Westminster\s+61 districts\s+Open · \$700\.00M/);assert.match(text,/Thornton\s+59 districts\s+Open · \$1\.50B/);assert.match(text,/Centennial\s+79 districts\s+Open · \$2\.00B/);assert.match(text,/Broomfield\s+81 districts\s+Open · \$2\.50B/);
  const cash=await ev('state.balance');
  await travel(1);
  assert.deepEqual(await ev(()=>[cityName(),state.cars,state.zones.length,state.balance]),['Aurora',1,1,cash-12000]);
  await ev(()=>{state.zones=[0,1];initDemand();planCharging();deployCars(3,1)});
  await travel(2);
  assert.deepEqual(await ev(()=>[cityName(),state.cars,state.balance]),['Boulder',1,cash-3012000]);
  assert.deepEqual(await ev(()=>[totalCars(),totalZones(),Object.keys(state.others)]),[25,6,['0','1']]);
  const pay=await ev(()=>[backgroundRate(),state.others[0].dividend+state.others[1].dividend]);
  assert.equal(pay[0],pay[1]);
  await ev(()=>act('company'));
  assert.equal(await p.locator('#panel [data-action^=switchcity]').count(),cityList.length-1);
  await travel(0);
  assert.deepEqual(await ev(()=>[cityName(),state.cars,state.zones.length,state.balance]),['Denver',20,3,cash-3012000]);
  await travel(1);
  assert.deepEqual(await ev(()=>[state.cars,state.zones]),[4,[0,1]]);
 },
 async 'coverage counts square miles in every city'({ev,p,travel}){
  await company(ev);
  const page=async()=>{await ev(()=>act('expand'));return (await p.locator('#panel .coverage').innerText()).replace(/\s+/g,' ')};
  const sum=(id,zones)=>Math.round(10*zones.reduce((n,z)=>n+cityList[id].areas[z],0))/10,mi=v=>v.toFixed(1);
  const here=await ev(()=>state.zones);
  // One city: the total, and how much of that city it is.
  const all=cityList[0].areas.reduce((a,b)=>a+b);
  assert.equal(await page(),mi(sum(0,here))+' square miles covered '+Math.round(100*sum(0,here)/all)+'% of Denver');
  // It grows with the next district.
  await ev(()=>{state.zones.push(8);initDemand();planCharging()});here.push(8);
  assert.ok((await page()).startsWith(mi(sum(0,here))+' '));
  // Two cities: the total and each part, the same from either side.
  await travel(1);await ev(()=>{state.zones=[0,1];initDemand();planCharging()});
  const total=mi(sum(0,here)+sum(1,[0,1]));
  assert.equal(await page(),total+' square miles '+mi(sum(1,[0,1]))+' in Aurora '+mi(sum(0,here))+' in Denver');
  await ev(()=>act('stats'));assert.match(await p.locator('#panel').innerText(),new RegExp('Coverage\\s+'+total.replace('.','\\.')+' square miles'));
  await travel(0);
  assert.equal(await page(),total+' square miles '+mi(sum(0,here))+' in Denver '+mi(sum(1,[0,1]))+' in Aurora');
  // The same ground in square kilometers, and the parts still add up.
  await ev(()=>act('settings'));await p.locator('[data-display=area]').selectOption('Square kilometers');
  const km=(id,zones)=>Math.round(25.8998811*zones.reduce((n,z)=>n+cityList[id].areas[z],0))/10,large=mi(km(0,here)+km(1,[0,1]));
  assert.equal(await page(),large+' square kilometers '+mi(km(0,here))+' in Denver '+mi(km(1,[0,1]))+' in Aurora');
  await ev(()=>act('stats'));assert.match(await p.locator('#panel').innerText(),new RegExp('Coverage\\s+'+large.replace('.','\\.')+' square kilometers'));
  assert.equal(await ev(()=>areaText(1)),'2.59 km²');
  await ev(()=>{changeSetting('area','Square miles')});assert.equal(await ev(()=>areaText(1)),'1.00 mi²');
  await travel(2);
  assert.match(await page(),/ in Boulder [\d.]+ in 2 other cities$/);
 },
 async 'managed cities all pay in'({ev,travel}){
  await company(ev);await travel(1);await travel(2);
  const gain=await ev(()=>{
   state.others[0].dividend=600;state.others[1].dividend=60;state.fractionalPay=0;state.reports=[];
   advance(60,false,true);return state.reports.reduce((n,d)=>n+(d.dividends||0),0);
  });
  assert.ok(Math.abs(gain-660)<=1,'paid '+gain);
 },
 async 'a city with no express or airport runs a full day'({ev,travel}){
  await company(ev);await travel(1);await travel(2);
  const result=await ev(()=>{
   state.levels=upgrades.map(u=>u[2]);state.zones=districts.map((_,i)=>i);state.depots.push({zone:0,tier:3});
   initDemand();planCharging();deployCars(30,4);advance(400,false,true);show('upgrades');act('tab-5');act('close');drawMap();
   return [intercityOpen(),airportOpen(),state.rides>1200,fleet.every(c=>c.battery>0)];
  });
  assert.deepEqual(result,[false,0,true,true]);
 },
 async 'a city opens only with the rank and the money'({ev}){
  assert.equal(await ev(()=>{state.balance=1e6;switchCity(1);return ready}),true);
  await company(ev);
  assert.equal(await ev(()=>{state.balance=2999999;switchCity(2);return ready}),true);
  assert.equal(await ev(()=>{switchCity(99);switchCity(0);return ready}),true);
 },
 async 'every city moves in a saved file'({ev,travel}){
  await company(ev);await ev(()=>{state.balance=1e9});await travel(1);
  for(const [id,kept] of [[3,['0','1']],[4,['0','1','3']],[5,['0','1','3','4']]]){
   await travel(id);
   await ev(()=>{state.zones=districts.map((_,i)=>i);initDemand();planCharging();deployCars(60,2);advance(200,false,true)});
   assert.deepEqual(await ev(()=>Object.keys(readSave(JSON.stringify({game:'glide',format:1,save:snapshot()})).others)),kept);
  }
  await travel(2);
  const ok=await ev(()=>{const text=JSON.stringify({game:'glide',format:1,save:snapshot()});return Object.keys(readSave(text).others)});
  assert.deepEqual(ok,['0','1','3','4','5']);
  const refuse=change=>ev(change=>{const s=JSON.parse(JSON.stringify(snapshot()));new Function('s',change)(s);
   try{readSave(JSON.stringify({game:'glide',format:1,save:s}));return 'accepted'}catch(e){return e.message}},change);
  assert.match(await refuse('s.others[0].zones=[99]'),/damaged/);
  assert.match(await refuse('s.others[2]={...s.others[1],roadVersion:1}'),/damaged/);
  assert.match(await refuse('s.others=[]; s.others[0]=5'),/damaged/);
  assert.match(await refuse('s.others[99]=s.others[1]'),/newer version/);
  assert.match(await refuse('s.others[0].roadVersion=99'),/newer version/);
 },
 async 'Intercity Service sells from any city'({ev}){
  await company(ev);
  const seen=await ev(async()=>{
   state.rides=2e4;state.balance=1e9;state.depots.push({zone:0,tier:4});state.zones=districts.map((_,i)=>i).filter(i=>i!==19);
   initDemand();planCharging();deployCars(40,1);state.levels[4]=state.levels[5]=state.levels[32]=state.levels[33]=1;lab().topics.push(34);
   const out=[],look=()=>out.push([cityName(),cost(34)<Infinity,missingFor(34).length]);
   await switchCity(1);state.paused=true;look();await switchCity(2);state.paused=true;look();
   await switchCity(0);state.paused=true;state.zones.push(19);initDemand();planCharging();look();
   await switchCity(2);state.paused=true;look();
   show('upgrades');act('tab-5');act('level-34');out.push(level(34),intercityOpen());
   advance(60,false);for(const t of ['dispatch','upgrades','company'])act(t);
   await switchCity(1);out.push(intercityOpen());return out;
  });
  assert.deepEqual(seen,[['Aurora',false,1],['Boulder',false,1],['Denver',true,0],['Boulder',true,0],1,false,true]);
 },
 async 'bookings survive a rebuilt road map'({ev,reload}){
  await company(ev);
  await ev(()=>{state.zones=districts.map((_,i)=>i);state.depots.push({zone:0,tier:4});state.levels[3]=state.levels[33]=1;for(const z of state.zones)state.ports[z]=2;initDemand();planCharging();deployCars(80,1);
   advance(140,false,true);
   const riding=fleet.filter(c=>!c.power&&!c.waiting&&!c.airport);
   riding.slice(0,8).forEach(c=>{clearJourney(c);sendToStation(c)});riding.slice(8,16).forEach(c=>{clearJourney(c);park(c,c.drop)});
   riding.slice(16,24).forEach(c=>{clearJourney(c);if(moveInto(c,c.drop,(stops[c.drop].zone+1)%districts.length,1e9))powerPosition(c);else park(c,c.drop)});save()});
  const before=await ev(()=>{
   const s=JSON.parse(saveText(snapshot()));
   // Stand in for a new graph: every street number and stop link has changed.
   s.trips=s.trips.map(openCar);
   for(const t of s.trips){if(t.roadIds)t.roadIds=t.roadIds.map(()=>999999);if(t.pathIds)t.pathIds=[t.pathIds[0],999999]}
   s.roadVersion=.5;s.paused=true;ready=false;window.moved=storeGame({...s,trips:s.trips.map(packCar)});
   return s.trips.map(t=>t.idle?['idle',t.idle[0]]:t.power?[t.power]:['ride',t.rider,t.fare,t.pickup,t.drop,t.p]);
  });
  const kinds=new Set(before.map(t=>t[0]));
  assert.ok(['ride','idle','heading','moving'].every(k=>kinds.has(k)),'Fixture needs rides, idle and charging cars: '+[...kinds]);
  await reload();
  const after=await ev(()=>fleet.map(c=>c.waiting?['idle',c.drop]:c.power?[c.power]:['ride',c.rider,c.fare,c.pickup,c.drop,c.p]));
  assert.deepEqual(after.filter((_,i)=>before[i][0]==='ride'),before.filter(t=>t[0]==='ride'));
  assert.equal(after.length,before.length);
  assert.ok(await ev(()=>fleet.every(c=>!c.roadIds||c.roadIds.every(id=>streets[id]))));
  await ev(()=>{if(state.roadVersion!==cityList[0].roadVersion)throw Error('Version');state.paused=false;advance(400,false,true);save()});
  await reload();
 }
};
const company=ev=>ev(()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2];state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(19,1);state.balance=1e9;hud();save();
});
(async()=>{
 checkData();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
    const ev=(f,arg)=>p.evaluate(f,arg),ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await p.goto(url);await ready();
    await check({p,ev,ready,reload:async()=>{await p.reload();await ready()},
     travel:async id=>{await ev(()=>act('company'));await p.locator('#panel [data-action=switchcity-'+id+']').click();await p.waitForFunction(id=>ready&&city().id===id,id)}});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,14).join('\n  '))}
   finally{await context.close()}
  }
 }
 try{await Promise.all([worker(),worker(),worker(),worker()])}finally{await browser.close()}
 if(failed){process.exitCode=1;console.error(failed+' of '+Object.keys(checks).length+' checks failed')}
 else console.log('City data, three cities, saved files and rebuilt roads passed');
})().catch(error=>{console.error(error);process.exitCode=1});
