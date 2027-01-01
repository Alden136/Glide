// A company in many cities has to stay quick: its cars, night lights, saves
// and the first picture after opening.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/';
const company=(cars=300)=>{state.paused=true;state.balance=1e12;state.rides=5e6;state.milestone=99;state.rank=9;state.levels=upgrades.map(u=>u[2]);state.zones=districts.map((_,i)=>i);for(const z of state.zones)state.ports[z]=8;initDemand();planCharging();deployCars(cars-state.cars,2);advance(60,false);hud()};
// Another city, with every district open and a few parked cars.
const open=ids=>{state.others??={};for(const id of ids){
 const b={...initial(id),cars:5,startingCars:1,zones:cityList[id].sites.map((_,i)=>i),dividend:100,trips:Array.from({length:5},(_,i)=>({idle:[i,0,1,0,0,0,0,false]}))};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others[id]=b}save()};
const checks={
 async 'charging routes keep distance, station and next turn even on ties'({ev}){
  const wrong=await ev(()=>{
   state.paused=true;
   const back=stops.map(()=>[]),bad=[];
   for(const s of stops)for(const [id,m] of s.links)back[id].push([s.id,m]);
   for(const [count,spacing] of [[8,2],[districts.length,5],[districts.length,1]]){
    state.zones=districts.slice(0,count).map((_,z)=>z);
    state.ports=state.zones.map(z=>+(z%spacing===0));
    planCharging();
    // Reference search scans the frontier in discovery order.
    const ref=stops.map(()=>({meters:Infinity})),pending=new Set();
    for(const z of state.zones)if(state.ports[z]){
     ref[chargers[z]]={meters:0,station:z};pending.add(chargers[z]);
    }
    while(pending.size){
     let best;
     for(const id of pending)if(best==null||ref[id].meters<ref[best].meters)best=id;
     pending.delete(best);
     for(const [id,m] of back[best]){
      const meters=ref[best].meters+m;
      if(stops[id].zone>=count||ref[id].meters<=meters)continue;
      ref[id]={meters,station:ref[best].station,next:best};pending.add(id);
     }
    }
    const first=ref.findIndex((r,i)=>['meters','station','next'].some(k=>r[k]!==nearest[i][k]));
    if(first>=0)bad.push({count,spacing,first});
   }
   return bad;
  });
  assert.deepEqual(wrong,[]);
 },
 async 'pickup paths share repeated points without changing the data'({ev}){
  const r=await ev(async()=>{
   const via=[[0,0],[-1,1],[1,-1],[-32768,32767],[65536,0],[0,.5],[0,65536]];
   const part={name:'Small',stops:[[[0,1],'Street',[[1,42,via]]]]};
   const text=JSON.stringify([part,part]),rows=await readPieces(text,async()=>{});
   const [a,b]=rows.map(row=>row.stops[0][2][0][2]);
   let count=0;const points=new Set();
   for(const s of stops)for(const link of s.links)for(const pt of link[2]){points.add(pt);count++}
   return {same:JSON.stringify(rows)===text,shared:a.slice(0,4).every((p,i)=>p===b[i]),unique:points.size,count};
  });
  assert.ok(r.same&&r.shared&&r.unique>0&&r.unique<r.count/4,JSON.stringify(r));
 },
 async 'batch demand and charger locations match individual lookups'({ev}){
  const errors=await ev(()=>{
   state.paused=true;state.zones=districts.map((_,z)=>z);state.fresh={2:30};
   state.levels[26]=1;(state.projects??={})[7]=true;
   const bad=[];
   for(let i=0;i<168;i++){
    state.clock=i*15;
    const out=[],total=demandByZone(out);
    if(total!==totalDemand()||state.zones.some(z=>out[z]!==demand(z)))bad.push(i);
   }
   for(const z of state.zones.slice(1)){
    const d=districts[z],meters=id=>Math.hypot(stops[id].point[0]-d.x-430,stops[id].point[1]-d.y-380);
    if(chargers[z]!==[...d.stationIds].sort((a,b)=>meters(a)-meters(b))[0])bad.push('charger '+z);
   }
   return bad;
  });
  assert.deepEqual(errors,[]);
 },
 async 'background traffic skips distant streets without losing visible cars'({ev}){
  const results=await ev(()=>{
   state.paused=true;state.display.traffic='High';
   const ctx=document.createElement('canvas').getContext('2d'),original=position;
   const rows=[];
   for(const [k,x,y] of [[.06,0,0],[.17,-800,1200],[.35,0,0]]){
    Object.assign(view,{k,x,y,auto:false});
    let calls=0,seen=[];
    position=(path,p)=>{calls++;return original(path,p)};
    ctx.translate=(x,y)=>seen.push([x,y]);
    drawCommuters(ctx,k);
    position=original;
    const expected=[];
    for(const {id,j,path} of commuters){
     if(j>=[4,10,22][trafficLevel(id)])continue;
     const p=(commuterTime[id]*(.75+.06*(j%6))/15+j*.618)%1;
     const [x,y]=screen(...position(path,p));
     if(x>=0&&x<=width&&y>=0&&y<=height)expected.push([x,y]);
    }
    rows.push([JSON.stringify(seen)===JSON.stringify(expected),calls,expected.length]);
   }
   return rows;
  });
  assert.ok(results.every(([same])=>same)&&results[0][2]>0&&results[2][1]<results[0][1]/2,JSON.stringify(results));
 },
 async 'cars share speeds only within a simulation step'({ev}){
  await ev(company);
  const counts=await ev(()=>{
   const original=roadSpeed,rows=[];
   for(const h of [12,17,23]){
    state.clock=(h-9)*15;
    let calls=0;
    roadSpeed=id=>{calls++;return original(id)};
    const cars=fleet.filter(c=>!c.power&&!c.waiting),speeds=[];
    const periods=cars.map(c=>tripPeriod(c,speeds)),cached=calls;
    calls=0;
    const same=cars.every((c,i)=>periods[i]===tripPeriod(c));
    rows.push([same,cached,calls]);
    roadSpeed=original;
   }
   return rows;
  });
  assert.ok(counts.every(([same,cached,full])=>same&&cached>0&&cached<full),JSON.stringify(counts));
 },
 async 'cars keep the form that browsers read fast'({ev}){
  await ev(company);
  const slow=await ev(()=>{for(let i=0;i<1500;i++)advance(1/5,true);const fast=new Function('c','return %HasFastProperties(c)');return [fleet.filter(c=>!fast(c)).length,[...new Set(fleet.flatMap(c=>Object.keys(c).filter(k=>!(k in blankCar()))))]]});
  assert.deepEqual(slow,[0,[]],'Cars that are slow to read, and fields they did not start with');
 },
 async 'a short route does not search the whole city and is the same'({ev}){
  await ev(company);
  const r=await ev(()=>{
   let seed=7;const random=()=>(seed=seed*16807%2147483647)/2147483647,wrong=[];let short=0;
   const full=(a,b)=>{const prev=shortestPaths(links,streets,a),ids=[];for(let n=b;n!==a;){const id=prev[n];if(!id)return null;ids.push(id);n=streets[id].a}return ids.reverse()};
   for(let i=0;i<600;i++){
    const a=random()*terminal|0;let b=random()*terminal|0;
    // Two in three go close by, and some start where another ride did.
    if(i%3){b=a;for(let n=0;n<1+i%9;n++)b=stops[b].links[random()*stops[b].links.length|0][0]}
    if(a===b)continue;
    if(i%3){trees.clear();roadPath(a,b);if(trees.get(a).part)short++}
    for(const end of [b,random()*terminal|0,b])if(end!==a&&String(roadPath(a,end))!==String(full(a,end)))wrong.push([a,end]);
   }
   return {short,wrong};
  });
  assert.deepEqual(r.wrong,[]);assert.ok(r.short>350,'Only '+r.short+' short searches');
 },
 async 'routes kept for later stay few while playing'({ev}){
  await ev(company);
  const kept=await ev(()=>{for(let a=0;a<1500;a++)roadPath(a,stops[a].links[0][0]);advance(.1,true);return [trees.size,trees.has(1499)]});
  assert.ok(kept[0]<=400,kept[0]+' routes kept');assert.equal(kept[1],true,'The latest stay');
 },
 async 'lights look only where a city has some'({ev,p}){
  await ev(open,[1,2,3,4,8]);
  await ev(async()=>{state.paused=true;state.clock=181;await showMetro(true)});
  await p.waitForFunction(()=>region&&lampSources.get(region).tiles&&metroCities.every(n=>lampSources.get(n.layers).tiles),null,{timeout:60000});
  const r=await ev(()=>{
   // Every square with lights is looked at once for a tile, however many the screen has.
   let looks=0,squares=0;const sets=[layers,region,...metroCities.map(n=>n.layers)].map(s=>lampSources.get(s));
   for(const s of sets){squares+=s.tiles.length;s.keep=s.tiles;s.tiles=new Proxy(s.tiles,{get(t,k){if(/^\d+$/.test(String(k)))looks++;return Reflect.get(t,k)}})}
   lampsReady++;try{paintLights();finishMap()}finally{for(const s of sets)s.tiles=s.keep}
   const d=seeMap(0,0,width,height,true);let lit=0;for(const v of d)if(v)lit++;
   return {looks,squares:squares*painted.tiles.size,lit,screen:width*height/view.k**2/lampTile**2*sets.length*painted.tiles.size};
  });
  assert.ok(r.lit>1000,'Lights are on');assert.ok(r.looks<=r.squares,r.looks+' looks');assert.ok(r.screen>2*r.squares,'A map this far out has '+r.screen+' squares');
 },
 async 'autosave rests longer and packs only what changed'({ev}){
  assert.deepEqual(await ev(()=>window.timers.filter(t=>t>=1000&&t<=60000)),[15000]);
  await ev(company);await ev(open,[1,2]);
  const r=await ev(async()=>{
   const keep=JSON.stringify,packed=[];JSON.stringify=function(v,...a){for(const [id,b] of Object.entries(state.others))if(v===b.trips)packed.push(id);return keep.call(this,v,...a)};
   const sort=o=>Array.isArray(o)?o.map(sort):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sort(o[k])])):o;
   const same=async()=>keep(sort(openSave(await readGame(state.gameId))))===keep(sort(JSON.parse(keep(state))));
   try{
    const out=[];await saveNow();out.push([packed.splice(0).length,await same()]);await saveNow();out.push([packed.splice(0).length,await same()]);
    // A manager buys a car and a district.
    const b=state.others[2];b.trips.push({idle:[3,0,1,0,0]});b.cars++;b.balance=5;state.others[1].dividend=7;await saveNow();out.push([packed.splice(0),await same()]);
    return out;
   }finally{JSON.stringify=keep}
  });
  assert.deepEqual(r.slice(1),[[0,true],[['2'],true]]);assert.equal(r[0][1],true);
 },
 async 'the game opens on its own city, and its neighbors are drawn in after'({p,ev,reload}){
  await ev(company);await ev(open,[1,5,10]);
  // Rides over the border load the cities they are in before the game opens.
  await ev(async()=>{for(const id of [1,5,10])await loadWorld(cityList[id]);drawMap();
   for(const c of fleet.slice(0,60))for(let n=0;n<300&&c.far==null;n++){for(const z of state.zones)state.queue[z]=15;c.battery=1;requestRide(c,crossings[1+n%(crossings.length-1)].gateway)}
   save()});
  await reload();
  const was=await ev(()=>({first:pictures[0],over:fleet.filter(c=>c.far!=null&&c.farIds).length}));
  assert.ok(was.over>30,'Only '+was.over+' cars over the border');assert.equal(was.first,0,'The first picture has '+was.first+' neighbors');
  await p.waitForFunction(()=>painted&&painted.base.includes('|1:')&&!nextPicture,null,{timeout:40000});
  await p.waitForFunction(()=>region&&!nextPicture,null,{timeout:40000});await p.waitForTimeout(800);
  assert.equal(await ev(()=>pictures.length),1,'The whole map was drawn at once again');
  // What came in pieces is what drawing it at once gives.
  const off=await ev(()=>{const a=seeMap(),b=freshMap();let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n/(a.length/4)});
  assert.ok(off<.002,'Pictures differ in '+off);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--js-flags=--allow-natives-syntax']}),only=process.argv[2];let failed=0;
 const check=async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
  // Note the timers, and how many neighbors each picture has that is painted at once.
  await p.addInitScript(()=>{window.timers=[];const every=window.setInterval;window.setInterval=(f,ms,...a)=>{timers.push(ms);return every(f,ms,...a)};
   window.pictures=[]});
  await p.route('**/tiles.js',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text())+"\n{const real=paintNow;paintNow=picture=>{if(tilesIn(picture).some(([i,j])=>!tileOf(picture,i,j)))pictures.push(picture.ground.length);return real(picture)}}"})});
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await run({p,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await p.waitForSelector('#loading',{state:'detached'})}});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  // A script still on its way when the page closes is no failure.
  await p.unrouteAll({behavior:'ignoreErrors'});await p.close();
 };
 const list=Object.entries(checks).filter(([n])=>!only||n.includes(only));
 for(let i=0;i<list.length;i+=2)await Promise.all(list.slice(i,i+2).map(check));
 await browser.close();if(failed)process.exit(1);console.log('Speed passed');
})();
