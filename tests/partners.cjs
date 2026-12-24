// Partnerships with major places, which raise the fares of trips there.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Move the clock to a weekday (0 is Monday) and hour in the second week.
const at=([day,h])=>{state.clock=360*7+((day-3+7)%7)*360+((h-9)*15);if(weekday()!==day||hour()!==h)throw Error('Clock '+[weekday(),hour()])};
const company=([zones,cars=1])=>{
 state.paused=true;state.balance=1e7;state.rides=2e6;state.milestone=99;state.zones=zones==='all'?districts.map((_,i)=>i):zones;
 for(const z of state.zones)state.ports[z]=6;state.depots.push({zone:0,tier:4});initDemand();planCharging();if(cars>1)deployCars(cars-1,1);
};
const spot=name=>spots().list.find(p=>p.name.includes(name));
const checks={
 async 'a partnership raises fares both ways, and only for that place'({ev}){
  await ev(company,[[0,2,3,6,8]]);
  const r=await ev(()=>{const zoo=spots().list[0],[a]=zoo.curbs,far=districts[3].stationIds.find(i=>!spots().byStop.has(i)),far2=districts[2].stationIds.find(i=>!spots().byStop.has(i));
   const f=(pickup,drop)=>passengerFare({model:1,pickup,drop},4,false,true,3),all=()=>[f(far,a),f(a,far),f(far,far2)];
   const was=all();state.partners={0:1};const one=all();state.partners={0:3};return [was,one,all()]});
  for(const i of [0,1]){assert.ok(Math.abs(r[1][i]/r[0][i]-1.2)<.02,JSON.stringify(r));assert.ok(Math.abs(r[2][i]/r[0][i]-1.6)<.02,JSON.stringify(r))}
  assert.equal(r[1][2],r[0][2]);assert.equal(r[2][2],r[0][2]);
 },
 async 'real bookings and shared riders get the better fare'({ev}){
  await ev(company,[[0,2,3,6,8],30]);
  const r=await ev(()=>{const zoo=spots().list[0],trip=()=>{const c={from:234,pickup:234,drop:zoo.curbs[0],emptyMiles:0,model:1,battery:1};measureJourney(c,roadPath(234,c.drop));quote(c);return c.fare};
   const a=trip();state.partners={0:2};const b=trip();
   // Every fare paid through the day follows the partnership, pooled ones too.
   state.levels[15]=1;const real=passengerFare,seen=[];passengerFare=(c,...x)=>{seen.push(c.drop!=null);return real(c,...x)};try{advance(200,false)}finally{passengerFare=real}
   return [b/a,seen.length>50&&seen.every(Boolean)]});
  assert.ok(Math.abs(r[0]-1.4)<.03,String(r[0]));assert.ok(r[1],'Some fares were priced without a drop-off');
 },
 async 'it is bought level by level on the place page'({ev,p}){
  await ev(company,[[0,3,6]]);await ev(()=>act('place-0'));
  const tile=p.locator('[data-action=partner-0]');assert.match(await tile.innerText(),/0 → 20%/);
  assert.equal(await ev(()=>getComputedStyle(sheet.querySelector('.partner [data-price]')).backgroundColor),'rgba(0, 0, 0, 0)','The price is hidden by its background');
  for(let n=1;n<=3;n++){const [cost,had]=await ev(()=>[partnerPrice(0),state.balance]);await tile.click();assert.deepEqual(await ev(()=>[state.partners[0],state.balance,menu]),[n,had-cost,'place'])}
  assert.ok(await tile.isDisabled());assert.match(await tile.innerText(),/Official ride[\s\S]*\+60%/);
  await ev(()=>act('partner-0'));assert.equal(await ev(()=>state.partners[0]),3);
  await ev(()=>act('places'));assert.match(await p.locator('#panel [data-action=place-0]').innerText(),/\+60%/);
 },
 async 'it needs the money and an open district'({ev,p}){
  await ev(company,[[0,3]]);
  await ev(()=>act('place-0'));assert.equal(await p.locator('[data-action=partner-0]').count(),0);await ev(()=>act('partner-0'));assert.deepEqual(await ev(()=>state.partners),{});
  await ev(()=>{state.zones.push(6);state.balance=partnerPrice(0)-1;initDemand();act('place-0')});assert.equal(await p.locator('[data-action=partner-0] .short').count(),1);
  await ev(()=>act('partner-0'));assert.deepEqual(await ev(()=>state.partners),{});
 },
 async 'large purchases ask first'({ev,p}){
  await ev(company,[[0,3,6]]);await ev(()=>{state.display.confirm='Always';act('place-0')});
  await p.locator('[data-action=partner-0]').click();await p.locator('.confirm .primary').click();assert.equal(await ev(()=>state.partners[0]),1);
 },
 async 'prices follow the crowds and rise by level'({ev}){
  await ev(company,['all']);
  const r=await ev(()=>spots().list.map(({i,name})=>{const v=[0,1,2,3].map(n=>{state.partners={[i]:n};return partnerPrice(i)});return [name,v]}));
  for(const [name,v] of r){assert.ok(v[0]>=500&&v[0]<=8000,name+' '+v);assert.ok(v[1]>v[0]*1.8&&v[2]>v[1]*1.8,name+' '+v);assert.equal(await ev(()=>partnerMax),3)}
 },
 async 'each city keeps its own, and saves hold only real ones'({ev,p}){
  await ev(company,[[0,3,6]]);await ev(()=>{state.partners={0:2};save()});await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>state.partners),{0:2});
  await ev(async()=>{state.paused=true;state.others={2:{...initial(2),cars:1,zones:[0],dividend:0}};delete state.others[2].balance;await loadWorld(cityList[2]);await switchCity(2)});
  assert.deepEqual(await ev(()=>[state.partners,state.others[0].partners]),[{},{0:2}]);await ev(()=>{state.partners={0:1}});
  const file=change=>ev(change=>{save();const s=JSON.parse(localStorage.getItem('glide-denver-v1'));eval(change);try{return JSON.stringify(readSave(JSON.stringify({game:'glide',format:1,save:s})).partners)}catch(e){return 'refused'}},change);
  assert.equal(await file(''),'{"0":1}');assert.equal(await file('delete s.partners'),undefined);
  for(const bad of ['s.partners={0:9}','s.partners={4:1}','s.partners={0:-1}','s.partners={x:1}','s.partners=[]','s.partners=5','s.others[0].partners={99:1}'])assert.equal(await file(bad),'refused',bad);
 },
 async 'partners stand out on the map and the page fits'({ev,p}){
  await ev(company,['all']);await ev(()=>{state.display.motion=true;state.partners={0:1};Object.assign(view,{x:districts[6].x,y:districts[6].y,k:.12,auto:false});drawMap()});
  assert.deepEqual(await ev(()=>[0,1].map(i=>document.querySelector('.place-pin[data-action=place-'+i+']').classList.contains('partner'))),[true,false]);
  for(const [w,h] of [[320,568],[390,844],[844,390]]){await p.setViewportSize({width:w,height:h});for(let i=0;i<8;i++)assert.ok(await ev(i=>{act('place-'+i);return sheet.scrollWidth<=sheet.clientWidth+1&&[...sheet.querySelectorAll('.offer *')].every(e=>e.scrollWidth<=e.clientWidth+1||!e.clientWidth)},i),w+' '+i);await ev(()=>act('close'))}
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
 console.log('Partnerships passed');
})().catch(e=>{console.error(e);process.exit(1)});
