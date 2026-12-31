// Streetlamps, windows and headlights after dark.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/';
// Set the hour and paint. Returns how much light there is, or 0 when hidden.
const at=async h=>{
 state.paused=true;state.clock=360+((h-9+24)%24)*15;
 drawMap();paintLights();await lampSources.get(layers).work;paintLights();finishMap();
 if($('lights').hidden)return 0;
 const d=seeMap(0,0,width,height,true);let sum=0;
 for(let i=3;i<d.length;i+=16)sum+=d[i];
 return Math.round(sum/1000);
};
const checks={
 async 'lights that get ready while the map moves reach all of the screen'({ev}){
  await ev(async()=>{state.paused=true;state.clock=360+12*15;hud();await lampSources.get(layers).work;recenter();zoom(2.5);
   // As if the game had just opened: the lights are still being worked out.
   const s=lampSources.get(layers),tiles=s.tiles;s.tiles=undefined;s.work=Promise.resolve();lampsReady++;paintLights();finishMap();
   window.wake=()=>{s.tiles=tiles;lampsReady++;paintLights()}});
  const r=await ev(async()=>{const dark=()=>tilesIn(painted).filter(([i,j])=>{const t=painted.tiles.get(i+','+j);return !t?.lamps||t.lit.look!==lampLook()}).length;
   let left=0;for(let n=0;n<40;n++){view.x+=3/view.k;drawMap(true);await new Promise(requestAnimationFrame);if(n===4){wake();left=dark()}}return [left,dark()]});
  assert.ok(r[0]>0,'Nothing to wait for');assert.equal(r[1],0,r[1]+' tiles stay dark');
 },
 async 'lights come on through the evening and thin out after midnight'({ev}){
  const r=[];for(const h of [12,17.9,18.3,19,20.9,23.9,2.5,6.9,7.1])r.push(await ev(at,h));
  assert.deepEqual([r[0],r[1],r[8]],[0,0,0],'Day '+r);
  assert.ok(r[2]>0&&r[3]>r[2]*1.3&&r[4]>r[3]*1.1,'Evening '+r);assert.ok(r[5]<r[4]&&r[6]<r[4]*.75&&r[7]<r[4]*.75,'Night '+r);
 },
 async 'adding the evening step by step matches painting it at once'({ev}){
  const r=await ev(async()=>{
   state.paused=true;const read=()=>seeMap(0,0,width,height,true);
   const go=h=>{state.clock=360+(h-9)*15;paintLights();finishMap()};
   go(20);await lampSources.get(layers).work;drawMap();go(20);for(let h=20;h<21.2;h+=1/6)go(h+.01);
   const steps=read();lampsReady++;paintLights();finishMap();const once=read();let off=0,lit=0;
   for(let i=3;i<once.length;i+=4){if(once[i]>40)lit++;if(Math.abs(once[i]-steps[i])>24)off++}
   return {off,lit};
  });
  assert.ok(r.lit>2000&&r.off<r.lit*.03,JSON.stringify(r));
 },
 async 'they stand beside streets, thickest downtown, and stay put between visits'({ev,p}){
  const read=async()=>{await lampsOf(layers);await lampSources.get(layers).work;const tiles=lampSources.get(layers).tiles,at=(x,y)=>tiles.find(t=>t.i===Math.floor(x/lampTile)&&t.j===Math.floor(y/lampTile)).list;
   let sum=0,all=0;for(const t of tiles.values()){all+=t.list.length/lampSize;for(let i=0;i<t.list.length;i+=lampSize*50)sum+=t.list[i]}
   const share=(x,y)=>{const l=at(x,y);let n=0;for(let i=0;i<l.length&&l[i+2]<.2;i+=lampSize)n++;return n};
   const home=at(districts[0].x,districts[0].y);
   const points=stops.filter(s=>s.zone===0).flatMap(s=>s.links.flatMap(l=>[s.point,...l[2],stops[l[0]].point]));let near=0,seen=0;
   for(let i=0;i<home.length;i+=lampSize*4){seen++;if(points.some(([x,y])=>Math.hypot(x-home[i],y-home[i+1])<160))near++}
   const far=districts.map(z=>z).sort((a,b)=>Math.hypot(b.x,b.y)-Math.hypot(a.x,a.y))[3];
   return {all,sum:Math.round(sum),near:near/seen,home:share(districts[0].x,districts[0].y),far:share(far.x,far.y)}};
  const a=await ev(read);assert.ok(a.all>60000&&a.all<200000,'Lights '+a.all);assert.ok(a.near>.8,'Near '+a.near);assert.ok(a.home>a.far*2,JSON.stringify(a));
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});assert.deepEqual(await ev(read),a);
 },
 async 'the color setting and Save battery decide too'({ev}){
  const full=await ev(at,21);
  await ev(()=>changeSetting('colors','Always day'));assert.equal(await ev(at,21),0);
  await ev(()=>changeSetting('colors','Always night'));assert.ok(await ev(at,12)>full*.8);
  await ev(()=>{changeSetting('colors','Follow the clock');changeSetting('performance',true)});
  const r=await ev(()=>lampPx);assert.ok(r>0);assert.ok(await ev(at,21)<full*.6);
 },
 async 'they move with the streets while the map is dragged'({ev,p}){
  await ev(at,21);
  const [a,b]=await ev(()=>{view.auto=false;view.x+=40/view.k;drawMap(true);return ['streets','lights'].map(id=>$(id).style.transform)});assert.ok(a,'Moved');assert.equal(a,b);
  await p.waitForFunction(()=>mapDone());
  assert.ok(await ev(()=>[...painted.tiles.values()].every(t=>t.lamps&&lampsFit(t)&&t.lamps.style.left===t.street.style.left&&t.lamps.style.top===t.street.style.top)));
 },
 async 'they never show in the wrong place or flicker as the map moves'({ev,p}){
  await ev(at,21);
  await ev(()=>{recenter();zoom(2.5);finishMap();window.wrong=0;window.moves=0;const draw=drawMap;
   // Each time the streets move or change, the lights must be there already.
   const watch=f=>(...a)=>{f(...a);moves++;if($('lights').style.transform!==$('streets').style.transform||tilesIn(painted).some(([i,j])=>{const t=painted.tiles.get(i+','+j);return t&&!t.lamps?.parentNode}))wrong++};drawMap=watch(draw);showPicture=watch(showPicture)});
  for(let r=0;r<4;r++){await p.mouse.move(200,400);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(200+(r%2?-12:12)*i,400+(r-1)*8*i);await p.mouse.up();await p.waitForTimeout(150);if(r>1)await p.waitForFunction(()=>mapDone())}
  await p.mouse.wheel(0,-300);await p.waitForTimeout(150);await p.waitForFunction(()=>mapDone());
  const r=await ev(()=>[moves,wrong]);assert.ok(r[0]>=4,'Repaints '+r);assert.equal(r[1],0,'Wrong '+r);
  const change=await ev(()=>{ready=false;const n=240,scale=lampPx/tileSpan,read=()=>seeMap(Math.round(width/2)-n/2,Math.round(height/2)-n/2,n,n,true);
   drawMap();finishMap();const a=read();view.x+=3.4/scale/view.k;drawMap(true);finishMap();const b=read();let best=1;
   for(const dx of [3,4]){let diff=0,sum=0;for(let y=0;y<n;y++)for(let x=8;x<n-8;x++){diff+=Math.abs(a[4*(y*n+x)+3]-b[4*(y*n+x-dx)+3]);sum+=a[4*(y*n+x)+3]}if(!sum)return -1;best=Math.min(best,diff/sum)}return best});
  assert.ok(change>=0&&change<.01,'Flicker '+change);
 },
 async 'after a drag the lights are the same as if all were painted again'({ev}){
  await ev(at,21);
  const r=await ev(()=>{const read=()=>seeMap(0,0,width,height,true),out=[],light=lightTile;let n=0;lightTile=(...a)=>{n++;return light(...a)};
   for(const [k,dx,dy] of [[.05,60,-35],[.14,-85,40],[.14,30,0],[.3,-40,-70]]){
    Object.assign(view,{k,x:300,y:200,auto:false});n=0;painted=null;drawMap();finishMap();const all=n;
    n=0;view.x-=dx/k;view.y-=dy/k;drawMap(true);finishMap();const some=n,a=read();lampsReady++;paintLights();finishMap();const b=read();
    let sum=0,off=0;for(let i=3;i<a.length;i+=4){sum+=b[i];off+=Math.abs(a[i]-b[i])}out.push([+(off/sum).toFixed(4),+(some/all).toFixed(2),k])}
   lightTile=light;return out});
  for(const [off,share] of r)assert.ok(off<.01&&share<.6,JSON.stringify(r));
 },
 async 'every city lights up and nothing is saved'({ev}){
  await ev(()=>{state.rank=5;state.milestone=99;state.rides=9e5;state.balance=1e11});
  for(const c of [1,2,3,4,5,6,7,8,9,10,11]){await ev(c=>switchCity(c),c);assert.equal(await ev(()=>city().id),c);assert.ok(await ev(at,21)>50,'City '+c)}
  assert.ok(!/lamp|lights/.test(await ev(()=>JSON.stringify(state))));
 },
 async 'the map of every city lights up as well'({ev,p}){
  await ev(async()=>{state.paused=true;state.clock=360+180;state.display.both=true;placeMetro(await loadMetro());recenter()});
  await p.waitForFunction(()=>metroCities.length===neighboringCities().length&&groundBeyond().every(n=>lampSources.get(n.layers).tiles)&&lampSources.get(region)?.tiles);
  await ev(()=>paintLights());assert.ok(await ev(at,21)>100);
 },
 async 'lights stay soft on a small map instead of melting into white'({ev,p}){
  // The share of lit pixels that are nearly white, and the light on the brightest patch.
  const glare=()=>{const scale=lampPx/tileSpan,d=seeMap(0,0,width,height,true),w=Math.round(width*scale),tall=Math.round(height*scale);let lit=0,white=0,peak=0;const n=16;
   for(let i=0;i<d.length;i+=4){if(d[i+3]>40)lit++;if(d[i+3]>215&&d[i+2]>190)white++}
   for(let y=0;y+n<tall;y+=n)for(let x=0;x+n<w;x+=n){let sum=0;for(let v=0;v<n;v++)for(let u=0;u<n;u++)sum+=d[4*((y+v)*w+x+u)+3];peak=Math.max(peak,sum/n/n/255)}
   return {lit,white:+(white/lit).toFixed(3),peak:+peak.toFixed(3)}};
  await ev(()=>{state.zones=districts.map((_,i)=>i);recenter()});await ev(at,21);const one=await ev(glare);
  await ev(async()=>{state.display.both=true;placeMetro(await loadMetro());recenter()});
  await p.waitForFunction(()=>metroCities.length===neighboringCities().length&&groundBeyond().every(n=>lampSources.get(n.layers).tiles)&&lampSources.get(region)?.tiles);
  await ev(at,21);const all=await ev(glare);if(process.env.SHOW)console.log(JSON.stringify([one,all]));
  assert.ok(one.lit>2000&&all.lit>1000,'Dark '+JSON.stringify([one,all]));
  assert.ok(one.white<.03&&all.white<.03&&one.peak<.65&&all.peak<.65,'Glare '+JSON.stringify([one,all]));
 },
 async 'cars have headlights and taillights after dark'({ev}){
  const r=await ev(()=>{const read=h=>{state.clock=360+((h-9+24)%24)*15;sprites=[];const s=carSprite(0,40),w=s.width,d=s.getContext('2d').getImageData(0,0,w,w).data,px=(x,y)=>[...d.slice(4*(Math.floor(y*w)*w+Math.floor(x*w)),4*(Math.floor(y*w)*w+Math.floor(x*w))+4)];return {front:px(.78,.44)[3],back:px(.2,.435)}};return {day:read(12),dusk:read(18.5),night:read(22)}});
  for(const t of ['dusk','night']){assert.ok(r[t].front>r.day.front*1.4,JSON.stringify(r));assert.ok(r[t].back[0]>150&&r[t].back[1]<120&&r[t].back[3]>r.day.back[3],JSON.stringify(r))}
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2];let failed=0;
 await Promise.all(Object.entries(checks).filter(([n])=>!only||n.includes(only)).map(async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
  try{if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 }));
 await browser.close();if(failed)process.exit(1);console.log('City lights passed');
})();
