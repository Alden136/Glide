// Depot pages and the add-ons a depot can hold.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const [WORKSHOP,CHARGERS,WASH,SOLAR,PARKING]=[0,1,2,3,4];
// Districts 0 to 13 with a depot in district 3. Sites: 0 garage, 1 depot.
const company=([cars,tier=2,addons=[]])=>{
 state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.zones=[...Array(14).keys()];
 for(const z of state.zones)state.ports[z]=4;
 state.depots.push({zone:3,tier});if(addons.length)state.depots[1].addons=addons;
 initDemand();planCharging();if(cars>1)deployCars(cars-1,1);
};
const total=k=>Object.values(k||{}).reduce((n,v)=>n+v,0);
const checks={
 async 'a depot holds one add-on per size, each once, and gives half back'({ev}){
  const r=await ev(company=>{eval('('+company+')')([1]);act('site-1');const out=[],left=()=>out.push([[...(state.depots[1].addons||[])],state.balance]);
   const price=[0,1,2,3,4].map(k=>addonPrice(k,2));
   act('addon-0');left();act('addon-0');left();act('addon-3');left();act('addon-4');left();
   act('dropaddon-0');left();act('dropaddon-0');left();act('addon-4');left();return {out,price}},String(company));
  const p=r.price,b=1e7;assert.ok(p.every(v=>v>0));
  const back=Math.floor(p[0]/2);
  assert.deepEqual(r.out,[[[0],b-p[0]],[[0],b-p[0]],[[0,3],b-p[0]-p[3]],[[0,3],b-p[0]-p[3]],
   [[0,3],b-p[0]-p[3]],[[3],b-p[0]-p[3]+back],[[3,4],b-p[0]-p[3]+back-p[4]]]);
 },
 async 'too little money buys nothing, and a starter garage has no room'({ev}){
  await ev(company,[1]);
  assert.deepEqual(await ev(()=>{act('site-1');state.balance=addonPrice(0,2)-1;act('addon-0');const a=state.depots[1].addons||[];state.balance=1e7;act('site-0');act('addon-0');return [a,state.depots[0].addons||[],sheet.querySelectorAll('[data-action^=addon-]').length]}),[[],[],0]);
 },
 async 'a bigger depot brings its add-ons along for the difference'({ev}){
  await ev(company,[1,1,[3]]);
  const r=await ev(()=>{const want=depotPrice(2,1)+addonPrice(3,2)-addonPrice(3,1),was=state.balance;act('site-1');act('improve-1');const shown=sheet.textContent.includes(money(want));act('construct');return [was-state.balance===want,shown,state.depots[1].tier,state.depots[1].addons,menu,zoneId]});
  assert.deepEqual(r,[true,true,2,[3],'site',1]);
 },
 async 'a workshop sends cars from nearby out fully charged, and adds no bays'({ev}){
  await ev(company,[1]);
  const r=await ev(()=>{
   const near=city().neighbors[3].find(z=>state.zones.includes(z)),far=state.zones.find(z=>z!==3&&!city().neighbors[3].includes(z));
   const run=z=>{const c=fleet[0];invalidateFleet();Object.assign(c,{power:'service',phase:9,remaining:1,battery:.5,station:z,drop:districts[z].stationIds[0],waiting:false,pathIds:null});for(const k of ['airport','intercity','chargeNext'])delete c[k];
    const real=requestRide;let seen;requestRide=(car,...a)=>{seen??=car.battery;return real(car,...a)};try{advance(1.01,false)}finally{requestRide=real}return seen};
   const bays=maintenanceBays(),before=run(3);state.depots[1].addons=[0];
   return {bays:maintenanceBays()-bays,before,home:run(3),near:run(near),far:run(far),n:currentDay().addons[1][0]}});
  assert.deepEqual(r,{bays:0,before:.5,home:1,near:1,far:.5,n:2});
 },
 async 'fast chargers fill a battery in half the time nearby'({ev}){
  await ev(company,[1,2,[CHARGERS]]);
  const r=await ev(()=>{
   const near=city().neighbors[3].find(z=>state.zones.includes(z)),far=state.zones.find(z=>z!==3&&!city().neighbors[3].includes(z));
   const run=z=>{Object.assign(fleet[0],{power:'charging',phase:7,battery:.2,station:z,drop:chargers[z],waiting:false,pathIds:null});invalidateFleet();advance(8,false);return +((fleet[0].battery-.2)*30).toFixed(4)};
   return [run(3),run(near),run(far),!!currentDay().addons]});
  assert.deepEqual(r,[16,16,8,false]);
  assert.equal(await ev(()=>{Object.assign(fleet[0],{power:'charging',battery:.9,station:3,drop:chargers[3]});advance(2,false);return currentDay().addons[1][1]}),1);
  assert.equal(await ev(()=>{state.depots[1].addons=[];state.levels[12]=1;for(const z of state.zones)state.stations[z]=2;act('site-1');const was=state.balance;act('addon-1');return state.balance===was&&sheet.querySelector('[data-action=addon-1]').disabled}),true,'Swap stations leave nothing to speed up');
  assert.equal(await ev(()=>{state.stations[3]=0;act('site-1');return sheet.querySelector('[data-action=addon-1]').disabled}),false,'Curb plugs do');
 },
 async 'a washed car earns a tenth more for ten rides'({ev}){
  await ev(company,[1,2,[WASH]]);
  const r=await ev(()=>{
   const c=fleet[0];Object.assign(c,{power:'service',phase:9,remaining:.5,station:3,drop:districts[3].stationIds[0],waiting:false,tripsDone:10});for(const k of ['airport','intercity','chargeNext'])delete c[k];
   advance(.51,false);const fares=[],real=recordJourney;let extra=0;
   recordJourney=(car,d)=>{const plain=passengerFare({...car,shine:0},car.miles,car.busy,false,null),now=passengerFare(car,car.miles,car.busy,false,null);fares.push(+(now/plain).toFixed(1));if(fares.length<=10)extra=1;return real(car,d)};
   state.depots[1].addons=[];try{for(let i=0;i<4000&&fares.length<12;i++)advance(1,false)}finally{recordJourney=real}
   return {fares,tally:state.reports.reduce((n,d)=>n+(d.addons?.[1]?.[2]||0),0),shine:c.shine||0}});
  assert.deepEqual(r.fares,[...Array(10).fill(1.1),1,1]);assert.ok(r.tally>0);assert.equal(r.shine,0);
 },
 async 'bigger depots reach further with their add-ons'({ev}){
  await ev(company,[1]);
  const r=await ev(()=>{const near=city().neighbors,one=new Set([3,...near[3]]),two=new Set([...one].flatMap(z=>[z,...near[z]])),out=[];
   for(const kind of [0,1,2,5])for(const tier of [1,2,3,4,5]){state.depots[1]={zone:3,tier,addons:[kind]};const got=new Set(servedBy(kind).keys()),want=tier<3?one:tier<4?two:new Set(districts.keys());out.push(got.size===want.size&&[...want].every(z=>got.has(z)))}
   state.depots[1]={zone:3,tier:3,addons:[1]};act('site-1');const three=sheet.textContent;state.depots[1].tier=4;act('site-1');return {out,sizes:[one.size,two.size],three,four:sheet.textContent}});
  assert.ok(r.out.every(Boolean),r.out.join());assert.ok(r.sizes[1]>r.sizes[0]);assert.match(r.three,/2 districts/i);assert.match(r.four,/whole city/i);
 },
 async 'the nearest depot looks after a car, and a full car wash hands it to the next'({ev}){
  await ev(company,[1]);
  const r=await ev(()=>{
   const near=city().neighbors[3].find(z=>state.zones.includes(z));state.depots=[{zone:0,tier:0},{zone:near,tier:5,addons:[2,0]},{zone:3,tier:1,addons:[2,0]}];
   const wash=n=>{const c=fleet[0];invalidateFleet();fleet=fleet.slice(0,1);for(let i=0;i<n;i++){const x={...blankCar(),model:0,battery:1,shine:5,washer:2};park(x,chargers[0]);fleet.push(x)}state.cars=fleet.length;
    Object.assign(c,{power:'service',phase:9,remaining:.5,battery:.5,station:3,drop:districts[3].stationIds[0],waiting:false,shine:undefined,washer:undefined});for(const k of ['airport','intercity','chargeNext'])delete c[k];invalidateFleet();advance(.51,false);return c.washer};
   return [wash(0),wash(siteSpaces(state.depots[2],2)),currentDay().addons]});
  assert.equal(r[0],2);assert.equal(r[1],1);assert.equal(r[2][2][0],2);
 },
 async 'a wash lasts until the next service, also with fewer visits'({ev}){
  await ev(company,[1,2,[WASH]]);
  assert.deepEqual(await ev(()=>{const real=hasSkill,run=()=>{const c=fleet[0];Object.assign(c,{power:'service',phase:9,remaining:.5,station:3,drop:districts[3].stationIds[0],waiting:false,shine:undefined,washer:undefined});for(const k of ['airport','intercity','chargeNext'])delete c[k];advance(.51,false);return c.shine};
   const plain=run();hasSkill=(b,k)=>k==='sturdy'||real(b,k);try{return [plain,run()]}finally{hasSkill=real}}),[10,40]);
 },
 async 'the time to fill a battery counts fast chargers'({ev}){
  await ev(company,[1,2,[]]);
  const r=await ev(()=>{const time=()=>{act('station-3');return sheet.querySelector('.specs').textContent};const was=[usualFill(),time()];state.depots[1].addons=[1];const near=[usualFill(),time()];state.depots[1].tier=5;return {was,near,all:usualFill()}});
  assert.ok(r.near[0]<r.was[0]);assert.equal(r.all,r.was[0]/2);assert.equal(parseFloat(r.near[1]),parseFloat(r.was[1])/2);
 },
 async 'a car wash keeps up with as many cars as the depot has spaces'({ev}){
  await ev(company,[90,1,[WASH]]);
  const r=await ev(()=>{for(const c of fleet)c.tripsDone=9;let most=0;for(let i=0;i<150;i++){advance(4,false,true);most=Math.max(most,fleet.filter(c=>c.shine).length)}return [most,siteSpaces(state.depots[1],1)]});
  assert.ok(r[0]>r[1]*.6&&r[0]<=r[1],r.join(' of '));
 },
 async 'a solar roof pays the power bill for the cars it has room for'({ev}){
  await ev(company,[70,1,[]]);
  const r=await ev(()=>{const full=1-solarShare();state.depots[1].addons=[3];const part=1-solarShare();state.depots[1].tier=2;const all=1-solarShare();
   state.depots[1].tier=1;state.reports=[];advance(300,false,true);const d=state.reports;return {full,part,all,power:d.reduce((n,d)=>n+d.power,0),saved:d.reduce((n,d)=>n+d.addons[1][3],0),fares:d.reduce((n,d)=>n+d.fares,0),ledger:d.every(d=>sumValues(d.ledger)===d.expenses)}});
  assert.equal(r.full,1);assert.ok(Math.abs(r.all)<1e-9,'All cars covered '+r.all);
  assert.ok(Math.abs(r.part-(1-25/70))<1e-9,'25 of 70 covered '+r.part);
  assert.ok(r.ledger);assert.ok(r.power>0&&Math.abs(r.saved/(r.power*25/45)-1)<.02,'Saved '+r.saved+' of '+r.power);
 },
 async 'empty spaces earn from public parking until cars fill them'({ev}){
  await ev(company,[10,1,[PARKING]]);
  const r=await ev(()=>{const run=()=>{state.reports=[];const was=state.earned;advance(60,false,true);const d=currentDay();if(Math.abs(earned(d)-(state.earned-was))>1e-6)throw Error('Does not add up');return [d.parking||0,d.addons?.[1]?.[4]||0]};
   const free=capacity()-fleet.length,some=run();deployCars(15,0);const fewer=capacity()-fleet.length,less=run();deployCars(fewer,0);return {free,some,fewer,less,none:run(),row:(()=>{state.reports[0].parking=5;return receiptRows(state.reports[0]).some(r=>r[0]==='Public parking')})()}});
  assert.equal(r.some[0],r.some[1]);assert.ok(r.some[0]>0);assert.ok(Math.abs(r.some[0]/r.less[0]-r.free/r.fewer)<.3);assert.deepEqual(r.none,[0,0]);assert.ok(r.row);
 },
 async 'add-ons, shine and today’s figures survive a reload and a game file'({ev,p}){
  await ev(company,[120,3,[0,2,4]]);
  const was=await ev(()=>{advance(200,false);const idle=fleet.find(c=>c.waiting)||fleet[0];if(!idle.waiting){invalidateFleet();delete idle.power;park(idle,idle.drop)}idle.shine=4;idle.washer=1;act('save');save();
   const file=JSON.stringify({game:'glide',format:1,save:snapshot()}),bad=v=>{const f=JSON.parse(file);f.save.depots[1].addons=v;try{readSave(JSON.stringify(f));return false}catch{return true}};
   readSave(file);if(![[0,0],[7],[0,1,2,3],'x',[-1]].every(bad))throw Error('Accepts bad add-ons');
   return [state.depots[1].addons,fleet.map(c=>c.shine||0),currentDay().addons]});
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>[state.depots[1].addons,fleet.map(c=>c.shine||0),currentDay().addons]),was);
 },
 async 'a manager keeps the parking income and the solar savings'({ev}){
  await ev(company,[20,2,[]]);
  const r=await ev(()=>{advance(200,false,true);const plain=[delegateRate(),rate()];state.depots[1].addons=[4];const park=[delegateRate(),rate()];state.depots[1].addons=[3];return {plain,park,sun:[delegateRate(),rate()]}});
  for(const i of [0,1]){assert.ok(r.park[i]>r.plain[i],'Parking '+i);assert.ok(r.sun[i]>r.plain[i],'Solar '+i)}
 },
 async 'depots open from the list, the map and their district'({ev,p}){
  await ev(company,[20,2,[3]]);
  const go=a=>p.locator('[data-action="'+a+'"]:visible').last().click();
  await go('garage');await go('depots');await go('site-1');assert.equal(await p.locator('#title').innerText(),'Depot #2');
  await p.locator('#panel .back').click();assert.equal(await ev(()=>menu),'depots');
  await ev(()=>act('depotmap-3'));assert.deepEqual(await ev(()=>[menu,zoneId]),['site',1]);
  await ev(()=>act('district-3'));await go('site-1');await p.locator('#panel .back').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['district',3]);
  await ev(()=>act('site-1'));await go('improve-1');await p.locator('#panel .back').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['site',1]);
  assert.equal(await p.locator('.keys [aria-current=true]').getAttribute('data-action'),'garage');
  assert.match(await ev(()=>{drawMap();return districts[3].depot.dataset.model}),/^2,3,/);
 },
 async 'charging stations stand on the map as buildings that grow with their plugs'({ev,p}){
  await ev(company,[20,2]);
  const kinds=await ev(()=>[0,1,2,3].flatMap(n=>['day','dusk','night'].map(l=>stationModel(n,l).svg)));
  assert.equal(new Set(kinds).size,12);assert.ok(kinds.every(s=>!/NaN|undefined|Infinity/.test(s)));
  assert.deepEqual(await ev(()=>[2,3,6,7,12,13,60].map(n=>stationSize(n))),[0,1,1,2,2,3,3]);
  // Without a garage it stands on its curb. With one it stands beside it.
  const look=z=>ev(z=>{view.auto=false;view.k=.2;[view.x,view.y]=stops[chargers[z]].point;drawMap();
   const {hub,depot}=districts[z],h=hub.getBoundingClientRect(),g=depot.getBoundingClientRect(),m=$('map').getBoundingClientRect(),[x,y]=screen(...stops[chargers[z]].point);
   return {hidden:hub.hidden,model:hub.dataset.model,wide:h.width,on:h.left<x+m.left&&h.right>x+m.left&&h.top<y+m.top&&h.bottom>y+m.top,left:depot.hidden||h.left+h.width/2<g.left};
  },z);
  const alone=await look(1);assert.ok(alone.wide>=25&&alone.on&&!alone.hidden);assert.equal(alone.model,'1,day');
  await ev(()=>{state.ports[1]=14});assert.equal((await look(1)).model,'3,day');
  await p.locator('[data-action=district-1].hub').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['district',1]);await ev(()=>sheet.close());
  assert.ok((await look(3)).left);
  // A name never covers the station or garage of its district.
  assert.deepEqual(await ev(()=>{const bad=[];view.auto=false;for(let k=.05;k<.4;k*=1.07)for(const i of [1,3,6,9]){view.k=k;[view.x,view.y]=[districts[i].x,districts[i].y];drawMap();const z=districts[i],n=z.el.querySelector('.place')?.getBoundingClientRect();if(z.el.hidden||!n)continue;for(const e of [z.hub,z.depot])if(!e.hidden){const b=e.getBoundingClientRect();if(n.left<b.right-4&&n.right>b.left+4&&n.top<b.bottom-4&&n.bottom>b.top+4)bad.push([z.name,k.toFixed(3),e.className].join())}}return bad}),[]);
  await look(3);
  // The Resume service button covers the middle of a paused map.
  await ev(()=>{view.y-=90/view.k;drawMap()});await p.locator('[data-action=district-3].hub').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['district',3]);
 },
 async 'garages stand on the map as buildings that show what they are'({ev,p}){
  await ev(company,[20,2,[3]]);await ev(()=>{recenter()});
  const look=()=>ev(()=>{drawMap();const g=districts[3].depot;return {hidden:g.hidden,model:g.dataset.model,art:g.innerHTML,wide:g.offsetWidth,count:g.dataset.count}});
  const day=await look();assert.ok(!day.hidden&&day.wide>=20&&day.art.startsWith('<svg'));
  // Every size, add-on and time of day looks different.
  const kinds=await ev(()=>[0,1,2,3,4,5].map(t=>garageModel(t,[],'day').svg).concat([0,1,2,3,4].map(a=>garageModel(5,[a],'day').svg),['dusk','night'].map(l=>garageModel(5,[],l).svg)));
  assert.equal(new Set(kinds).size,kinds.length);assert.ok(kinds.every(s=>!/NaN|undefined/.test(s)));
  await ev(()=>{view.auto=false;view.k=.3;[view.x,view.y]=stops[chargers[3]].point});const near=await look();
  assert.ok(near.wide>day.wide*1.5);
  // It stands on its curb, clear of the charger, and a tap opens it.
  const at=await ev(()=>{const g=districts[3].depot.getBoundingClientRect(),h=districts[3].hub.getBoundingClientRect(),m=$('map').getBoundingClientRect(),[x,y]=screen(...stops[chargers[3]].point);return [g.left<x+m.left&&g.right>x+m.left&&g.top<y+m.top&&g.bottom>y+m.top,h.left<g.left]});
  assert.deepEqual(at,[true,true]);
  await p.locator('[data-action=depotmap-3]').click();assert.deepEqual(await ev(()=>[menu,zoneId]),['site',1]);
  // The pages show the same building, and an upgrade shows the next one.
  const art=()=>ev(()=>sheet.querySelector('.depot-art').innerHTML),model=t=>ev(t=>new DOMParser().parseFromString(garageModel(t,[3],'day').svg,'text/html').querySelector('svg').innerHTML,t);
  assert.equal(await art(),await model(2));await ev(()=>act('improve-1'));assert.equal(await art(),await model(3));
  // Other pins find a spot clear of a station and garage, and of names.
  assert.deepEqual(await ev(()=>{sheet.close();drawMap();const z=districts[3],name=[z.garageBox[0],z.garageBox[1]-50,40],all=[z.stationBox,z.garageBox,[...name,11]],[cx,cy]=z.garageBox,bad=[];
   for(let x=cx-90;x<cx+90;x+=9)for(let y=cy-80;y<cy+80;y+=9){const to=freeSpot(x,y,20,14,[name]);if(to==null||all.some(([a,b,w,h])=>Math.abs(a-x)<w+20&&Math.abs(b-to)<h+14))bad.push([x,y,to])}
   return [bad,freeSpot(cx+400,cy,20,14,[name])===cy]}),[[],true]);
  assert.equal(await ev(()=>{state.depots.push({zone:3,tier:4});drawMap();return districts[3].depot.dataset.count+districts[3].depot.dataset.model[0]}),'24');
 },
 async 'only a couple of stations and depots show in one area'({ev}){
  await ev(company,[20,2]);
  const r=await ev(()=>{
   state.zones=districts.map((_,i)=>i);for(const z of state.zones)state.ports[z]=4+z%9;
   state.depots=state.zones.filter(z=>z%2).map(z=>({zone:z,tier:z%5}));state.depots.push({zone:districts.length-1,tier:1});initDemand();view.auto=false;drawMap();
   const at=z=>stops[chargers[z]].point,shown=(k,x=0,y=0)=>{Object.assign(view,{k,x,y});drawMap();return state.zones.filter(z=>!districts[z].depot.hidden||!districts[z].hub.hidden)};
   const out={crowded:[],gone:[],moved:[]};let was=[];
   for(let k=.03;k<.7;k*=1.15){
    const now=state.zones.filter(z=>uncrowded(z,k));
    // None touch, and no area has a crowd of them.
    for(const z of now){const [x,y]=at(z);if(now.filter(o=>Math.hypot(at(o)[0]-x,at(o)[1]-y)*k<69).length>1)out.crowded.push([z,k]);if(now.filter(o=>o!==z&&Math.hypot(at(o)[0]-x,at(o)[1]-y)*k<109).length>5)out.crowded.push(['many',z,k])}
    // Zooming in only ever adds some.
    out.gone.push(...was.filter(z=>!now.includes(z)));was=now;
   }
   out.all=was.length===districts.length;
   out.far=state.zones.filter(z=>uncrowded(z,.03)).length;
   // The same ones wherever the map is, and nothing else is shown.
   const [x,y]=at(0),a=shown(.06,x,y),b=shown(.06,x+300,y+200);out.moved=a.filter(z=>!b.includes(z)&&Math.abs(at(z)[0]-x)<2000&&Math.abs(at(z)[1]-y)<2000);
   out.stray=a.concat(b).filter(z=>!uncrowded(z,.06));out.shown=a.length;
   // The biggest depots come first, and a new one counts at once.
   const big=state.zones.filter(z=>state.depots.some(s=>s.zone===z&&s.tier===4)),small=state.zones.filter(z=>!state.depots.some(s=>s.zone===z)),share=l=>l.filter(z=>uncrowded(z,.05)).length/l.length;
   out.shares=[share(big),share(small)];
   const hidden=small.find(z=>!uncrowded(z,.05));state.depots.push({zone:hidden,tier:5});drawMap();out.grown=uncrowded(hidden,.05);
   // With only a few there is nothing to hide.
   state.zones=[0,20];state.depots=[{zone:0,tier:0}];drawMap();out.two=[0,20].map(z=>uncrowded(z,.03));
   return out});
  assert.deepEqual([r.crowded,r.gone,r.moved,r.stray],[[],[],[],[]]);assert.ok(r.all,'Close up, all of them show');
  assert.ok(r.far<26&&r.shown>2,JSON.stringify(r));assert.ok(r.shares[0]>r.shares[1]+.2,String(r.shares));assert.ok(r.grown);assert.deepEqual(r.two,[true,true]);
 },
 async 'removing takes a second tap, and leaving forgets the first'({ev,p}){
  await ev(company,[5,2,[3]]);await ev(()=>act('site-1'));
  const drop=p.locator('[data-action=dropaddon-3]');await drop.click();assert.match(await drop.innerText(),/\$/);
  await ev(()=>{act('depots');act('site-1')});assert.doesNotMatch(await drop.innerText(),/\$/);
  await drop.click();assert.deepEqual(await ev(()=>state.depots[1].addons),[3]);await drop.click();assert.deepEqual(await ev(()=>state.depots[1].addons),[]);
 },
 async 'the depot page fits a small phone and keeps its numbers fresh'({ev,p}){
  await p.setViewportSize({width:320,height:568});await ev(company,[60,5,[0,1,2,3,4]]);
  await ev(()=>act('site-1'));assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1));
  assert.ok(await ev(()=>{const r=document.createRange();r.selectNodeContents(sheet.querySelector('.site-view strong'));return r.getBoundingClientRect().right<=sheet.querySelector('.site-view .depot-art').getBoundingClientRect().left+4}),'Spaces run under the picture');
  const text=()=>ev(()=>sheet.querySelector('[data-today="4"]').textContent);const was=await text();
  await ev(()=>{advance(60,false);refreshClock(true)});assert.notEqual(await text(),was);
  for(const i of [0,1]){await ev(i=>act('site-'+i),i);assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1))}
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
    p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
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
 console.log('Depot add-ons passed');
})().catch(e=>{console.error(e);process.exit(1)});
