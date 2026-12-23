// Battery upgrades: each one has to do something a player would notice.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=cars=>{
 state.paused=true;state.rides=1e5;state.milestone=99;state.zones=[0,1,2,8];state.balance=5e6;state.depots.push({zone:0,tier:3});
 for(const z of state.zones)state.ports[z]=6;initDemand();planCharging();deployCars(cars-1,1);recenter();hud();save();
};
const checks={
 async 'fast charging is complete once batteries are swapped'({ev,p}){
  await ev(company,12);
  await ev(()=>{state.levels[1]=1;state.levels[9]=1;act('upgrades');act('tab-1');act('pick-9')});
  assert.equal(await p.locator('[data-action=level-9]').count(),1,'Sold before swapping');
  const r=await ev(()=>{
   state.levels[8]=state.levels[10]=state.levels[11]=state.levels[12]=1;act('upgrades');act('tab-1');act('pick-9');
   const before=[state.balance,level(9)];act('level-9');
   return {before,after:[state.balance,level(9)],offered:quickest().some(([i])=>i===9),done:sheet.querySelector('[data-action=pick-9]').classList.contains('done'),
    gaps:sheet.querySelectorAll('[data-action=pick-9] .segments i:not(.filled)').length,card:sheet.querySelector('.foot').innerText};
  });
  assert.deepEqual(r.after,r.before);assert.equal(r.offered,false);assert.equal(r.done,true);assert.equal(r.gaps,0);
  assert.match(r.card,/Battery Swapping/);assert.doesNotMatch(r.card,/Buy for|Level 1 of 4/);assert.match(r.card,/1\.0s/);
 },
 async 'smart charging lowers operating costs'({ev}){
  await ev(company,40);
  const r=await ev(()=>{const o=[overhead()];o.push(payback(10));state.levels[10]=1;o.push(overhead());
   const d=currentDay(),fares=d.fares,paid=()=>(d.expenses||0)-(d.ownership||0),costs=paid(),power=d.ledger?.[0]||0;advance(120,false,true);if(currentDay()!==d)throw Error('Day ended');return [...o,(paid()-costs)/(d.fares-fares),((d.ledger[0]-power)/(paid()-costs))]});
  assert.equal(r[0],25);assert.ok(r[1]>0,'It has a payback time');assert.equal(r[2],22);assert.ok(Math.abs(r[3]-.22)<.01,'Paid '+r[3]);assert.ok(Math.abs(r[4]-4/22)<.01,'Power is the cost that falls: '+r[4]);
 },
 async 'smart charging never goes below zero and says when it starts'({ev}){
  await ev(company,8);
  const r=await ev(()=>{const text=estimate(10);state.levels[10]=1;return [text,overhead()]});
  assert.match(r[0],/9 cars/);assert.equal(r[1],0);
 },
 async 'wireless charging tops cars up on every ride'({ev}){
  await ev(company,30);
  const r=await ev(()=>{
   const plugged=on=>{state.levels[11]=on;advance(360,false,true);let n=0;for(let i=0;i<240;i++){advance(15,false,true);n+=fleet.filter(c=>c.power==='charging').length}return n};
   return [plugged(0),plugged(1)];
  });
  assert.ok(r[1]<r[0]*.85,'Cars at the plug: '+r);
 },
 async 'wireless charging has a payback time and never overfills'({ev}){
  await ev(company,12); // few enough that cars run out before riders
  const r=await ev(()=>{const minutes=payback(11);state.levels[11]=1;let top=0;for(let i=0;i<60;i++){advance(5,false,true);top=Math.max(top,...fleet.map(c=>c.battery))}return [minutes,top]});
  assert.ok(r[0]>0,'Payback '+r[0]);assert.ok(r[1]<=1,'Battery at '+r[1]);
 },
 async 'long trips save 12% a level for about half the old price'({ev}){
  await ev(company,8);
  const r=await ev(()=>{const c={emptyMiles:1,miles:4},use=n=>{state.levels[31]=n;return energyMiles(c,0,5)};
   const o=[use(0),use(1),use(4)];state.levels[31]=0;o.push(techPrice(31),upgrades[31][4](1));return o});
  [5,4.52,3.08].forEach((v,i)=>assert.ok(Math.abs(r[i]-v)<1e-9,String(r)));assert.equal(r[3],2100);assert.match(r[4],/12%/);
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
 console.log('Battery upgrades passed');
})().catch(e=>{console.error(e);process.exit(1)});
