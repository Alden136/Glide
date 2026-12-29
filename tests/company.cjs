const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});p.setDefaultTimeout(5000);
 let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 const ev=s=>p.evaluate(s),wait=()=>p.waitForSelector('#loading',{state:'detached'}),tap=a=>p.locator('[data-action="'+a+'"]:visible').first().tap();
 const shot=async n=>{await p.waitForTimeout(240);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
 const url='http://127.0.0.1:3000/';
 if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
 await p.goto(url);await wait();await tap('pause');
 await tap('company');await shot('newcompany');await tap('close');
 await ev("state.research={done:Object.fromEntries(cityList.map(c=>[c.id,regions[c.id].map((_,i)=>i)])),topics:Object.keys(topics).map(Number),now:null};state.balance=1e9;state.rides=1500;state.milestone=5;for(let i=1;i<=2;i++){show('zone',i);act('unlock')}");
 await tap('garage');await tap('depots');await tap('newdepot');await tap('construct');
 assert.equal(await ev('capacity()'),30);
 await tap('garage');await p.fill('#buy-qty','9');await shot('buy');await tap('purchase');
 assert.equal(await ev('fleet.length'),10);
 await tap('cars');await tap('several');await shot('bulk');assert.equal(await p.inputValue('[data-batch=source]'),'0');await p.selectOption('[data-batch=qty]','5');await tap('applybatch');
 assert.equal(await ev('fleet.filter(c=>c.model===1).length'),5);
 await ev('advance(360,false);hud()');
 assert.ok(await ev('state.reports[1].expenses>0&&state.earned===state.reports.reduce((n,d)=>n+earned(d),0)'));
 await tap('company');await shot('operator');
 const prev=await ev('[state.balance,fleet[0].p,state.rides]');
 async function switchCity(id){await tap('switchcity-'+id);await p.waitForFunction(id=>ready&&city().id===id,id)}
 await switchCity(1);await shot('aurora');
 assert.deepEqual(await ev('[state.city,districts.length,state.balance,state.rides]'),[1,69,prev[0]-12000,prev[2]]);
 await ev("state.levels[23]=1;for(let i;(i=nextZones()[0])!=null&&state.balance>=zonePrice(level(28),i);){show('zone',i);act('unlock')}advance(361,false);hud()");
 // Opening them all at once queues that many map repaints. Let them finish.
 await ev('new Promise(done=>requestAnimationFrame(()=>setTimeout(done)))');
 assert.ok(await ev('!airportOpen()&&state.zones.length===69&&state.reports[1].dividends>0&&nearest.slice(0,terminal).every(v=>Number.isFinite(v.meters))'));
 await ev("act('depots');act('newdepot');act('construct');act('bulk');batch.qty=5;act('applybatch')");await tap('company');await shot('managed');await switchCity(0);
 assert.deepEqual(await ev('[fleet[0].p,fleet.length,state.others[1].zones.length,level(23)]'),[prev[1],10,69,1]);
 await ev("for(let i=3;i<districts.length;i++){show('zone',i);if(!$('district-preview')||!$('panel').querySelector('[data-action=unlock]'))throw Error('Preview '+i);act('unlock')}advance(361,false);hud()");
 assert.ok(await ev('state.zones.length===districts.length&&nearest.slice(0,terminal).every(v=>Number.isFinite(v.meters))'));
 assert.ok(await ev(`state.zones.slice(30).every(z=>demand(z)>0&&districts[z].stationIds.every(i=>Number.isFinite(nearest[i].meters)))&&capacity()===35`));
 await ev(`for(let i=30;i<districts.length;i++){act('port-'+i);act('close')}save()`);
 await p.reload();await wait();
 assert.ok(await ev('state.zones.slice(30).every(z=>state.ports[z]===2&&nearest[chargers[z]].meters===0)'));
 // The tasks of the first ranks.
 await ev(`state.perks={0:[2,2,2]};state.partners={0:1,1:1,2:1};state.levels=upgrades.map(u=>u[2]);state.rides=1e5;state.balance=1e10;
 act('depots');act('improve-1');depotDraft.tier=3;act('construct');
 act('bulk');batch.qty=150;act('applybatch');
 act('company');act('project-0');act('project-1');act('project-2');
 act('bulk');batch.qty=24;
 if(!batchQuote().discount)throw Error('Factory contracts');
 act('applybatch');advance(360,false);hud();save()`);
 assert.ok(await ev("fleet.length===184&&overhead()===11&&state.reports[1].expenses===sumValues(state.reports[1].ledger)"));
 await tap('company');await switchCity(1);
 await ev("act('bulk');batch.qty=10;act('applybatch');hud();save()");
 assert.ok(await ev('totalCars()===200&&rankIndex()===4&&capacity()===75'));
 await tap('company');await shot('metro');
 assert.deepEqual(errors,[]);console.log('Two cities, expenses, purchases, conversions and every district passed');
 }finally{await b.close()}
})()
