// Prices stay in proportion and each specialist gets its own kind of rider.
const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const open=async()=>{await page.goto('http://127.0.0.1:3000/');await page.waitForSelector('#loading',{state:'detached'})};
 await open();
 const prices=await page.evaluate(()=>[0,10,40,120,300,900].map(n=>models.map((_,t)=>vehiclePrice(t,n))));
 for(const row of prices)for(let t=1;t<6;t++){
   assert.ok(row[t]>=1.9*row[t-1],'each model costs about twice the one below, or more');
   assert.ok(Math.abs(row[t]/row[0]/(prices[0][t]/prices[0][0])-1)<.02,'a bigger garage keeps the models as far apart');
 }
 assert.deepEqual(prices[0],[500,1000,2200,6400,15000,50000]);
 for(let i=1;i<5;i++)assert.ok(prices[i][0]>prices[i-1][0],'a bigger garage costs more to grow');

 const r=await page.evaluate(()=>{
   ready=false;state.paused=true;state.balance=1e7;state.rides=1200;state.milestone=8;state.unlocked=5;state.research={done:Object.fromEntries(cityList.map(c=>[c.id,regions[c.id].map((_,i)=>i)])),topics:Object.keys(topics).map(Number),now:null};
   while(state.zones.length<12)state.zones.push(nextZones()[0]);
   for(const z of state.zones)state.ports[z]=6;
   state.depots=[{zone:0,tier:4}];initDepots(state);initDemand();planCharging();
   deployCars(29,0);fleet.forEach((c,i)=>c.model=i%6);advance(60,false);
   const seen={},pay=[],old=recordJourney;
   recordJourney=(c,d)=>{if(c.call){(seen[c.call]??=new Set()).add(c.model);pay.push([c.call,c.miles,c.pool?1:0])}return old(c,d)};
   advance(900,false);recordJourney=old;
   const fare=(model,call)=>passengerFare({model,call},4,1,false,0),ads=passengerFare({model:0},4,1,false,0);
   return {seen:Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,[...v]])),trips:pay.length,
     shortLong:pay.filter(p=>p[0]===1&&p[1]<2).length,shared:pay.filter(p=>p[0]>1&&p[2]).length,
     premium:fare(3,2)/fare(3),group:fare(4,3)/fare(4),ads,
     calls:Object.values(state.calls).flat().every(n=>n>=0&&Number.isFinite(n)),
     cost:[runningRate([{model:0}]),runningRate([{model:4}]),runningRate([{model:0},{model:5}])]};
 });
 assert.deepEqual(r.seen,{1:[2],2:[3],3:[4]},'each call goes only to its own car');
 assert.ok(r.trips>30);assert.equal(r.shortLong,0);assert.equal(r.shared,0,'a premium or group ride is not shared');
 assert.ok(r.premium>3&&r.group>4);assert.ok(r.calls);
 assert.deepEqual(r.cost,[1,4,5]);

 // Trades go both ways. Down pays half the difference, so it is never a profit.
 const swap=await page.evaluate(()=>{
   ready=true;
   const i=fleet.findIndex(c=>c.model===3),before=state.balance;
   act('garage');act('cars');act('trade-'+i);act('target-0');act('convert-'+i+'-0');
   const back=state.balance-before,down=fleet[i].model,cost=tradeCost(fleet[i],3);
   act('trade-'+i);act('target-3');act('convert-'+i+'-3');
   const up=fleet[i].model;
   batch={source:5,target:0,qty:2};const q=batchQuote(),had=state.balance,n=fleet.filter(c=>c.model===5).length;show('bulk');applyBatch();
   return {back,down,up,cost,total:before-state.balance+(q.cost<0?-q.cost:0),q:q.cost,gain:state.balance-had,left:n-fleet.filter(c=>c.model===5).length};
 });
 assert.equal(swap.down,0);assert.equal(swap.up,3);assert.equal(swap.back,2950);
 assert.ok(swap.cost>swap.back);assert.ok(swap.q<0);assert.equal(swap.gain,-swap.q);assert.equal(swap.left,2);

 // Prices are on every model button, and the ticket names the ride.
 const ui=await page.evaluate(()=>{
   act('garage');act('buy');const shown=[...document.querySelectorAll('.model small')].map(e=>e.textContent);
   act('model-4');const job=document.querySelector('.job').textContent;
   const row=document.querySelector('.job').getBoundingClientRect().height;
   return {shown,job,row,names:[callName({call:1,pickup:0}),callName({call:2,pickup:0}),callName({call:3,pickup:1}),callName({})],
     wide:document.querySelector('.models').scrollWidth<=document.querySelector('.models').clientWidth};
 });
 assert.equal(new Set(ui.shown).size,6);assert.match(ui.job,/Groups pay 6×/);assert.ok(ui.wide);assert.ok(ui.row<30,'the job fits on one line');
 assert.deepEqual(ui.names,['Long trip','Premium','Group of 5','']);

 // A special ride under way survives a reload.
 const saved=await page.evaluate(()=>{sheet.close();for(let i=0;i<200&&!fleet.some(c=>c.call);i++)advance(1,false);ready=true;save();
   return {calls:state.calls,cars:fleet.map(c=>[c.model,c.call||0,c.fare])}});
 assert.ok(saved.cars.some(c=>c[1]));
 await open();
 const again=await page.evaluate(()=>({calls:JSON.parse(JSON.stringify(state.calls)),cars:fleet.map(c=>[c.model,c.call||0,c.fare])}));
 assert.deepEqual(again.cars,saved.cars);assert.deepEqual(Object.keys(again.calls),Object.keys(saved.calls));
 assert.deepEqual(errors,[]);await browser.close();console.log('cars ok');
})().catch(e=>{console.error(e);process.exit(1)});
