// A cash shortage should prevent buying cars while still allowing refunds.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const url=process.env.GLIDE_URL||'http://127.0.0.1:3000/';
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
   const ev=f=>p.evaluate(f);
   const r=await ev(()=>{
     state.paused=true;state.rides=30;state.balance=-10000;
     deployCars(2,1);convertCar(fleet[0],1);
     act('garage');act('cars');act('trade-0');act('target-0');
     const warning=$('trade-short').textContent,fares=fleet.map(c=>c.fare);
     act('convert-0-0');
     const single=state.balance;
     batch={source:1,target:0,qty:2};show('bulk');act('applybatch');
     const many=state.balance,down=fleet.map(c=>c.model);
     // A paid switch still needs enough cash.
     batch={source:0,target:1,qty:1};show('bulk');act('applybatch');
     act('cars');act('trade-0');act('target-1');act('convert-0-1');
     return {warning,single,many,down,after:state.balance,models:fleet.map(c=>c.model),kept:fares.every((fare,i)=>fleet[i].fare===fare)};
   });
   assert.deepEqual(r,{warning:'',single:-9750,many:-9250,down:[0,0,0],after:-9250,models:[0,0,0],kept:true});
   const options=await ev(()=>{
     state.unlocked=2;
     batch={source:-1,target:0,qty:1};
     const panel=document.createElement('div');panel.innerHTML=batchPanel();
     const names=panel.querySelector('[data-batch="target"]').options;
     return [names[2].textContent,names[3].textContent.includes(modelNeeds(3))];
   });
   assert.deepEqual(options,['Long Range',true]);
   const depots=await ev(()=>{
     const sites=state.depots,zones=state.zones;
     state.zones=districts.map((_,i)=>i);
     state.depots=[sites[0],...state.zones.map(zone=>({zone,tier:1}))];
     const full=depotPanel();
     state.depots.at(-1).tier=facilities.length-1;
     const more=depotPanel();
     state.zones=zones;state.depots=sites;
     return [full.includes('Open another district'),more.includes('Build a depot')];
   });
   assert.deepEqual(depots,[false,true]);
   assert.deepEqual(errors,[]);
   console.log('Trade refunds, model availability, purchase guards and depot options passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
