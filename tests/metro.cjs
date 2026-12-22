// Every city on one map, in its real position.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const url='http://127.0.0.1:3000/',cityList=require('./cityData.cjs')();
const asset=n=>require(path.join(__dirname,'../assets',n+'.json'));
// The express route is stored in both cities' own coordinates.
function checkPositions(){
 for(const c of cityList.filter(c=>c.express)){
  const far=cityList[c.express.to],end=asset(c.files[2])[1][0].at(-1);
  const gate=asset(far.files[1]).flatMap(d=>d.stops)[far.express.gateway][0];
  const x=(far.origin[1]-c.origin[1])*85650+gate[0],y=(c.origin[0]-far.origin[0])*111100+gate[1];
  assert.ok(Math.hypot(end[0]-x,end[1]-y)<5,c.name+' and '+far.name+' do not line up');
 }
}
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.balance=2e5;state.zones=[0,1,2,3];state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(18,0);
 const b={...initial(1),cars:9,startingCars:1,zones:[0,1,3],dividend:640,ports:{0:4,1:2,3:2}};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};advance(60,false,true);save();
};
const seen=()=>{
 const inside=([x,y])=>x>=0&&x<=width&&y>=midY-available/2-1&&y<=midY+available/2+1;
 const all=(shapes,dx=0,dy=0)=>shapes.flatMap(z=>z.shape).every(([x,y])=>inside(screen(x+dx,y+dy)));
 const n=metroCities[0];
 return {here:all(state.zones.map(i=>districts[i])),there:!!n&&all(n.open.map(i=>n.districts[i]),n.dx,n.dy)};
};
const checks={
 async 'one tap shows both service areas and another goes back'({p,ev,tap,both}){
  await ev(company);
  assert.equal((await ev(seen)).there,false);
  await both();
  assert.deepEqual(await ev(seen),{here:true,there:true});
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('.city-marker').innerText(),/Aurora\s+9 cars · \+\$640\/min/i);
  // The street image itself must hold the other city's service area.
  const paint=await ev(()=>{
   const n=metroCities[0],z=n.districts[0],[x,y]=screen(z.x+n.dx,z.y+n.dy),at=()=>[...road.getImageData((x+marginX)*pixel-20,(y+marginY)*pixel-20,40,40).data].filter((_,i)=>i%4===1).reduce((a,v)=>a+v,0);
   const on=at(),open=n.area;n.area=new Path2D();painted=null;drawMap();const off=at();n.area=open;painted=null;drawMap();return [on,off];
  });
  assert.ok(paint[0]>paint[1]*1.1,'Aurora is not drawn '+paint);
  await tap('metro');
  assert.equal(await p.locator('.city-marker:visible').count(),0);
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'false');
 },
 async 'cars drive in the other city while time runs'({ev,both}){
  await ev(company);await both();
  const cars=()=>ev(()=>metroCities[0].cars.map(c=>metroPosition(c).slice(0,2)));
  const start=await cars();assert.equal(start.length,9);
  await ev(()=>{for(let i=0;i<5;i++)renderTraffic()});
  assert.deepEqual(await cars(),start,'Cars moved while paused');
  await ev(()=>{for(let i=0;i<400;i++){state.clock+=.5;renderTraffic()}});
  const end=await cars();
  assert.ok(end.every((pt,i)=>pt[0]!==start[i][0]||pt[1]!==start[i][1]));
  assert.ok(await ev(()=>metroCities[0].cars.every(c=>[c.from,c.to].every(i=>metroCities[0].open.includes(metroCities[0].stops[i].zone)))),'A car left its service area');
 },
 async 'looking changes nothing else in the game'({ev,both}){
  await ev(company);
  const game=()=>ev(()=>JSON.stringify({...state,display:0,saved:0,trips:fleet.map(c=>[c.p,c.fare,c.battery])}));
  const before=await game();
  await both();await ev(()=>{for(let i=0;i<5;i++)renderTraffic()});
  assert.equal(await game(),before);
 },
 async 'the view survives a reload and switching cities'({p,ev,both,ready}){
  await ev(company);await both();await ev(()=>save());
  await p.reload();await ready();await p.waitForFunction(()=>metroCities.length);
  assert.deepEqual(await ev(seen),{here:true,there:true});
  await p.locator('.city-marker').click();
  await Promise.all([p.waitForEvent('load'),p.locator('#panel [data-action=switchcity-1]').click()]);
  await ready();await p.waitForFunction(()=>metroCities.length);
  assert.match(await p.locator('.city-marker').innerText(),/Denver\s+19 cars/i);
  assert.deepEqual(await ev(seen),{here:true,there:true});
 },
 async 'a city you have not opened shows its price'({p,ev,both}){
  await ev(()=>{state.paused=true;hud()});await both();
  assert.match(await p.locator('.city-marker').innerText(),/Aurora\s+\$12,000/i);
  assert.equal(await ev(()=>metroCities[0].cars.length),0);
  await p.locator('.city-marker').click();
  assert.match(await p.locator('#panel').innerText(),/Aurora/);
 },
 async 'the company page opens the shared map'({p,ev}){
  await ev(company);await ev(()=>{state.levels[23]=1;state.levels[34]=1;act('company')});
  await p.locator('#panel [data-action=metro]').click();await p.waitForFunction(()=>metroCities.length);
  assert.equal(await p.locator('#panel').isVisible(),false);
  // The airport route and the express line share the map with both cities.
  assert.deepEqual(await ev(seen),{here:true,there:true});
 },
 async 'the map stops at the edge of the two cities'({ev,both}){
  await ev(company);await both();
  const edge=await ev(()=>{
   const out=[];
   for(const [x,y] of [[-1e6,0],[1e6,0],[0,-1e6],[0,1e6]]){view.auto=false;view.k=.05;view.x=x;view.y=y;drawMap();out.push([view.x-width/2/view.k,view.x+width/2/view.k].map(Math.round))}
   return out;
  });
  assert.ok(edge[0][0]>=-8501&&edge[1][1]>14200&&edge[1][1]<=19550,'Edges '+edge);
 },
 async 'the streets have no blank patch between the cities'({p,ev,both}){
  await ev(company);await p.setViewportSize({width:1280,height:800});await both();
  // Denver's own map ends at its lower right corner. Aurora's continues it.
  const colors=await ev(()=>{
   view.auto=false;view.k=.05;view.x=10000;view.y=8600;drawMap();
   const [x,y]=screen(9000,9300),[r,b]=screen(11200,10600),seen=new Set();
   const d=road.getImageData((x+marginX)*pixel,(y+marginY)*pixel,(r-x)*pixel,(b-y)*pixel).data;
   for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);
   return seen.size;
  });
  assert.ok(colors>20,'Only '+colors+' colors in the corner');
 },
 async 'a failed download leaves the usual map'({p,ev,tap}){
  await ev(company);
  await p.route('**/aurora*.json',r=>r.abort());
  await tap('metro');await p.locator('#notice .toast',{hasText:/could not load/i}).waitFor();
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'false');
  await p.unroute('**/aurora*.json');
  await tap('metro');await p.waitForFunction(()=>metroCities.length);
 },
 async 'the button fits on small and wide screens'({p,ev,both}){
  await ev(company);await both();
  for(const [w,h] of [[320,568],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(80);
   const clash=await ev(()=>{
    const r=$('metro').getBoundingClientRect(),m=$('map').getBoundingClientRect();
    const hit=['.topbar','.readout','.keys'].filter(part=>{const o=document.querySelector(part).getBoundingClientRect();return o.width&&r.left<o.right&&o.left<r.right&&r.top<o.bottom&&o.top<r.bottom});
    return r.width<28||r.right>m.right||r.bottom>m.bottom||r.top<m.top?'outside':hit.join();
   });
   assert.equal(clash,'',w+' x '+h);
   assert.deepEqual(await ev(seen),{here:true,there:true},w+' x '+h);
  }
 }
};
(async()=>{
 const failures=[];
 try{checkPositions()}catch(e){failures.push('positions');console.log('FAILED · positions\n  '+e.message.split('\n')[0])}
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks);
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    const tap=a=>p.locator('[data-action="'+a+'"]:visible').first().click();
    await run({p,ev:(f,a)=>p.evaluate(f,a),tap,ready,both:async()=>{await tap('metro');await p.waitForFunction(()=>metroCities.length)}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,6).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' of '+(Object.keys(checks).length+1)+' checks failed');process.exit(1)}
 console.log('Both cities on one map passed');
})();
