// The L: trains that run over the map on their real tracks and only for show.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Look at a spot of Chicago with the live loop stopped.
const look=([x,y,k=.12])=>{ready=false;state.paused=false;view.auto=false;view.k=k;view.x=x;view.y=y;drawMap();renderTraffic()};
const checks={
 async 'every line runs through the city on track that stays put'({ev}){
  const r=await ev(()=>{const inside=([x,y])=>districts.some(d=>d.x-2500<x&&x<d.x+2500&&d.y-2500<y&&y<d.y+2500);
   return trainLines().map(l=>[l.points.length,l.len,l.points.every(inside),l.points.slice(1).every((p,i)=>Math.hypot(p[0]-l.points[i][0],p[1]-l.points[i][1])>1)])});
  assert.equal(r.length,10);for(const [n,len,home,apart] of r)assert.ok(n>2&&len>2000&&len<30000&&home&&apart,JSON.stringify(r));
 },
 async 'Austin has the Red Line'({ev}){
  const r=await ev(async()=>{ready=true;await loadWorld(cityList[20]);await switchCity(20);ready=false;return trainLines().map(l=>[l.points.length,l.len,l.points.slice(1).every((p,i)=>Math.hypot(p[0]-l.points[i][0],p[1]-l.points[i][1])>1),trainsAt(l,1000).every(v=>v>=0&&v<=l.len)])});
  assert.equal(r.length,1);const [n,len,apart,fits]=r[0];assert.ok(n>20&&len>15000&&len<22000&&apart&&fits,JSON.stringify(r));
 },
 async 'Washington has the Metro'({ev}){
  const r=await ev(async()=>{ready=true;await loadWorld(cityList[22]);await switchCity(22);ready=false;const inside=([x,y])=>districts.some(d=>d.x-2500<x&&x<d.x+2500&&d.y-2500<y&&y<d.y+2500);
   return trainLines().map(l=>[l.points.length,l.len,l.points.every(inside),l.points.slice(1).every((p,i)=>Math.hypot(p[0]-l.points[i][0],p[1]-l.points[i][1])>1),trainsAt(l,1000).every(v=>v>=0&&v<=l.len)])});
  assert.equal(r.length,6);for(const [n,len,home,apart,fits] of r)assert.ok(n>2&&len>1200&&len<45000&&home&&apart&&fits,JSON.stringify(r));
 },
 async 'Mesa has light rail on Main Street'({ev}){
  const r=await ev(async()=>{ready=true;await loadWorld(cityList[23]);await switchCity(23);ready=false;const [line]=trainLines(),x=line.points.map(p=>p[0]),at=n=>{const i=districts.findIndex(d=>d.name===n);return districts[i].shape.map(p=>p[0])};
   return {lines:trainLines().length,len:line.len,west:x[0]-Math.min(...at('Asian District')),east:x.at(-1)-Math.max(...at('Lazona')),flat:Math.max(...line.points.map(p=>Math.abs(p[1]-545))),fits:trainsAt(line,1000).every(v=>v>=0&&v<=line.len)}});
  // From the line with Tempe to Gilbert Road.
  assert.equal(r.lines,1);assert.ok(r.len>9000&&r.len<10000&&Math.abs(r.west)<400&&Math.abs(r.east)<400&&r.flat<60&&r.fits,JSON.stringify(r));
 },
 async 'Long Island has the Long Island Rail Road'({ev}){
  const r=await ev(async()=>{ready=true;await loadWorld(cityList[24]);await switchCity(24);ready=false;const inside=([x,y])=>districts.some(d=>d.x-7500<x&&x<d.x+7500&&d.y-7500<y&&y<d.y+7500);
   return trainLines().map(l=>[l.points.length,l.len,l.points.every(inside),l.points.slice(1).every((p,i)=>Math.hypot(p[0]-l.points[i][0],p[1]-l.points[i][1])>1),trainsAt(l,1000).every(v=>v>=0&&v<=l.len)])});
  // Nine branches. The longest one goes all the way to Montauk.
  assert.equal(r.length,9);for(const [n,len,home,apart,fits] of r)assert.ok(n>2&&len>1200&&len<170000&&home&&apart&&fits,JSON.stringify(r));assert.ok(Math.max(...r.map(l=>l[1]))>150000);
 },
 async 'Miami has the Metrorail and the Metromover'({ev}){
  const r=await ev(async()=>{ready=true;await loadWorld(cityList[19]);await switchCity(19);ready=false;const inside=([x,y])=>districts.some(d=>d.x-2500<x&&x<d.x+2500&&d.y-2500<y&&y<d.y+2500);
   return trainLines().map(l=>[l.points.length,l.len,l.points.every(inside),l.points.slice(1).every((p,i)=>Math.hypot(p[0]-l.points[i][0],p[1]-l.points[i][1])>1),trainsAt(l,1000).every(v=>v>=0&&v<=l.len)])});
  assert.equal(r.length,4);for(const [n,len,home,apart,fits] of r)assert.ok(n>2&&len>1200&&len<45000&&home&&apart&&fits,JSON.stringify(r));
 },
 async 'trains follow the track, turn around at its end and keep their distance'({ev}){
  const r=await ev(()=>trainLines().map(l=>{
   const at=t=>trainsAt(l,t),first=at(1000),moves=[];let most=0;
   for(let t=1000;t<1300;t+=.5){const a=at(t),b=at(t+.5);a.forEach((v,i)=>most=Math.max(most,Math.abs(b[i]-v)));moves.push(a[0])}
   const sorted=[...first].sort((a,b)=>a-b);
   return {n:first.length,most,low:Math.min(...moves),high:Math.max(...moves),len:l.len,same:at(1000).join()===first.join(),fits:first.every(v=>v>=0&&v<=l.len),apart:sorted.length<2||sorted.at(-1)-sorted[0]>100}}));
  for(const l of r){assert.ok(l.n>=1&&l.n===Math.max(1,Math.round(l.len/3500)),JSON.stringify(l));assert.ok(l.most<=61&&l.fits&&l.same&&l.apart,JSON.stringify(l))}
  assert.ok(r.some(l=>l.low<200&&l.high>l.len-200),'One reaches both ends');
 },
 async 'tracks and trains show up close, move with the clock and rest when asked'({ev}){
  await ev(look,[2355,400]);
  const r=await ev(()=>{const shot=()=>{renderTraffic();return traffic.getImageData(0,0,traffic.canvas.width,traffic.canvas.height).data};
   const change=(a,b)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i]||a[i-1]!==b[i-1])n++;return n},ink=a=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return n};
   fleet=[];state.display.traffic='Off';state.zones.forEach(z=>state.queue[z]=0);
   const one=shot(),same=shot(),seen=[];for(let i=0;i<12;i++){state.clock+=4;seen.push(change(one,shot()))}
   state.display.motion=true;const quiet=shot();state.clock+=20;const still=change(quiet,shot());const track=ink(quiet);state.display.motion=false;
   view.k=.03;drawMap();const far=shot();trainRoutes=[];const none=change(far,shot());trainCity=null;
   return {near:ink(one),same:change(one,same),moved:Math.max(...seen),still,track,far:none}});
  assert.ok(r.near>1000,'Tracks '+JSON.stringify(r));assert.equal(r.same,0);assert.ok(r.moved>150,JSON.stringify(r));assert.equal(r.still,0,'Trains rest with less motion');assert.ok(r.track>1000);assert.equal(r.far,0,'Nothing from far away');
 },
 async 'cities without the L have no trains'({ev}){
  await ev(async()=>{ready=true;await switchCity(0);ready=false});
  assert.deepEqual(await ev(()=>[trainLines().length,(renderTraffic(),city().id)]),[0,0]);
 },
 async 'drawing them changes nothing in the game'({ev}){
  assert.ok(await ev(()=>{const before=JSON.stringify(state);view.auto=false;view.k=.12;view.x=2355;view.y=400;drawMap();renderTraffic();return before===JSON.stringify(state)}));
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2];let failed=0;
 await Promise.all(Object.entries(checks).filter(([n])=>!only||n.includes(only)).map(async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await p.evaluate(async()=>{state.paused=true;state.balance=1e11;state.rank=9;state.styleTold=true;await loadWorld(cityList[18]);await switchCity(18);ready=false});
   await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 }));
 await browser.close();if(failed)process.exit(1);console.log('Trains passed');
})();
