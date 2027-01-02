// Every city on one map, in its real position.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),mapTools=require('./mapPicture.cjs');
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
 async 'a cancelled city map load leaves the new zoom alone'({ev}){
  assert.deepEqual(await ev(async()=>{
   let finish;
   metroFiles=new Promise(done=>finish=done);
   const loading=showMetro(true);
   await showMetro(false);
   zoom(2);
   const k=view.k;
   finish([]);await loading;
   return [view.k===k,view.auto,metroOn(),$('metro').getAttribute('aria-busy')];
  }),[true,false,false,'false']);
 },
 async 'one tap shows both service areas and another goes back'({p,ev,tap,both}){
  await ev(company);
  assert.equal((await ev(seen)).there,false);
  await both();
  assert.deepEqual(await ev(seen),{here:true,there:true});
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('.city-marker',{hasText:'Aurora'}).innerText(),/Aurora\s+9 cars · \+\$640\/min/i);
  // The street image itself must hold the other city's service area.
  const paint=await ev(()=>{
   const n=metroCities[0],z=n.districts[0],[x,y]=screen(z.x+n.dx,z.y+n.dy),at=()=>[...seeMap(x-20,y-20,40,40)].filter((_,i)=>i%4===1);
   const on=at(),open=n.area;n.area=new Path2D();painted=null;drawMap();const off=at();n.area=open;painted=null;drawMap();return [on.filter((v,i)=>v-off[i]>6).length,on.length];
  });
  assert.ok(paint[0]>paint[1]*.3,'Aurora is not drawn '+paint);
  await tap('metro');
  assert.equal(await p.locator('.city-marker:visible').count(),0);
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'false');
 },
 async 'a wide map keeps its western ground to itself too'({ev}){
  // Pueblo is the first city on a shared map whose own map reaches far west.
  const r=await ev(()=>{
   const was={...city()},wide={north:24500,south:24500,west:41000,east:41000},c=document.createElement('canvas').getContext('2d'),clips=[],at=[[-38000,0],[38000,0],[0,-20000],[-44000,0]];
   c.clip=(path,rule)=>clips.push(at.map(([x,y])=>c.isPointInPath(path,x,y,rule)));
   drawStreetLayers=()=>1;Object.assign(city(),wide);
   drawMetro([{dx:0,dy:0,layers:[],city:wide,area:new Path2D(),open:[],districts:[]}],c,.01,()=>{},()=>{},1,[-1e5,-1e5,1e5,1e5]);
   Object.assign(city(),{north:was.north,south:was.south,west:was.west,east:was.east});
   return {lamps:at.map(([x,y])=>framesHold([[0,0,wide]],x,y)),open:at.map((_,i)=>clips.every(v=>v[i]))};
  });
  assert.deepEqual(r,{lamps:[true,true,true,false],open:[false,false,false,true]});
 },
 async 'city names stay on their cities'({p,ev,both}){
  await ev(company);await ev(async()=>{for(const c of cityList)await loadWorld(c);state.zones=[0,1,2,3,8,19,44,49];initDemand();planCharging();save()});
  // Dragging carries each name with the ground, and close up it is on the first district.
  const odd=()=>ev(()=>{
   // Painting the streets is slow, and names do not depend on it.
   drawStreetLayers=()=>1;
   const out=[],list=()=>metroOn()?metroCities:nextDoor;recenter();
   const own={city:city(),el:districts[0].el,districts,dx:0,dy:0},rest=view.k;
   for(const n of [list().find(n=>n.branch),own])for(const k of n===own?[rest,rest*2]:[rest*.7,rest,rest*1.4,rest*2,Math.max(.1,rest*2)])for(const [dx,dy] of [[1,0],[0,1]]){
    const z=n.districts[0],gx=z.x+n.dx,gy=z.y+n.dy;let last=null;
    for(let i=-14;i<=14;i+=n===own?4:1){
     Object.assign(view,{x:gx+dx*i*30/k,y:gy+dy*i*30/k,k,auto:false});if(n===own)drawMap();else placeMetroLabels();
     if(n.el.hidden){if(n!==own&&Math.abs(i)<2&&k>=rest*2)out.push(n.city.name+' hidden');last=null;continue}
     const [x,y]=screen(gx,gy),at=[parseFloat(n.el.style.left)-x,parseFloat(n.el.style.top)-y];
     if(last&&Math.hypot(at[0]-last[0],at[1]-last[1])>1)out.push(n.city.name+' jumped at '+k.toFixed(3));
     if(k>=rest*2&&Math.hypot(...at)>1)out.push(n.city.name+' is off its city at '+k.toFixed(3));last=at;
    }
   }
   // Zooming moves a name smoothly.
   const n=list().find(n=>n.branch);let last=null;
   for(let k=rest;k<rest*2.5;k*=1.01){
    const z=n.districts[0];Object.assign(view,{x:z.x+n.dx,y:z.y+n.dy,k,auto:false});placeMetroLabels();
    const at=n.el.hidden?null:[parseFloat(n.el.style.left),parseFloat(n.el.style.top)];
    if(at&&last&&Math.hypot(at[0]-last[0],at[1]-last[1])>6)out.push('zoom jump at '+k.toFixed(3));last=at;
   }
   recenter();return [...new Set(out)].slice(0,6);
  });
  for(const at of [0,1]){
   if(at)await ev(()=>switchCity(1));
   for(const [w,h] of [[390,844],[1280,800]]){
    await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth);
    for(const both of [false,true]){
     await ev(on=>showMetro(on),both);assert.deepEqual(await odd(),[],['Denver','Aurora'][at]+(both?' shared ':' alone ')+w);
     assert.equal(await ev(()=>(metroOn()?metroCities:nextDoor).some(n=>n.branch)),true);
    }
   }
  }
  assert.equal(await p.locator('.city-marker').evaluateAll(l=>l.filter(e=>e.textContent.startsWith('Denver')).length),1);
 },
 async 'cars shown is a single limit across visible cities'({ev}){
  await ev(company);
  const result=await ev(async()=>{
   const neighbor=cityList[1];
   placeMetro([metroCity(neighbor,await loadWorld(neighbor))]);
   state.display.both=true;recenter();
   selectedCar=[...lastVisible].at(-1);
   const sprite=carSprite;
   try{
    return ['5','Auto','All'].map(limit=>{
     const drawn=[];
     carSprite=(type,size,id=city().id)=>{drawn.push(id);return sprite(type,size,id)};
     state.display.limit=limit;drawTraffic();
     return [drawn.length,new Set(drawn).size,lastVisible.has(selectedCar),lastVisible.size===drawn.filter(id=>id===0).length];
    });
   }finally{carSprite=sprite}
  });
  assert.deepEqual(result[0],[5,2,true,true]);
  assert.deepEqual(result[1],[10,2,true,true]);
  assert.ok(result[2][0]>10);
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
  await ev(()=>act('company'));await p.locator('#panel [data-action=switchcity-1]').click();
  await p.waitForFunction(()=>city().id===1&&metroCities.length);
  assert.match(await p.locator('.city-marker',{hasText:'Denver'}).innerText(),/Denver\s+19 cars/i);
  assert.deepEqual(await ev(seen),{here:true,there:true});
  // No name lies under Operations, and Resume service keeps clear of it.
  const under=()=>ev(()=>{
   const r=$('operations-key').getBoundingClientRect(),hits=e=>{const b=e.getBoundingClientRect();return b.width&&Math.min(b.right,r.right)-Math.max(b.left,r.left)>1&&Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1};
   return [r.width>0,[...document.querySelectorAll('.city-marker'),$('paused')].filter(hits).map(e=>e.textContent.trim())];
  });
  assert.deepEqual(await under(),[true,[]]);
 },
 async 'tapping the name of a city goes there'({p,ev,both}){
  await ev(company);await both();
  const wide=await ev(()=>view.k);
  await p.locator('.city-marker',{hasText:'Aurora'}).click();
  await p.waitForFunction(()=>ready&&city().id===1&&metroCities.length);
  // No page in the way, and the map looks at Aurora with the others still around it.
  assert.deepEqual(await ev(()=>[sheet.open,metroOn(),view.k>0,state.others[0].cars]),[false,true,true,19]);
  const near=await ev(()=>view.k);assert.ok(near>1.3*wide,near+' after '+wide);
  assert.equal((await ev(seen)).here,true);
  // The map button still shows them all, and the name of this city comes back to it.
  await p.locator('[data-action=center]').click();assert.deepEqual(await ev(seen),{here:true,there:true});
  assert.ok(await ev(()=>view.k)<near*.8);
  await p.locator('#districts .marker[data-zone="0"]').click();
  assert.deepEqual(await ev(()=>[sheet.open,city().id]),[false,1]);assert.ok(Math.abs(await ev(()=>view.k)-near)<1e-9);
  // Up close it is a district like any other.
  await ev(()=>{view.k=.12;view.x=districts[0].x;view.y=districts[0].y+800;drawMap()});
  await p.locator('#districts .marker[data-zone="0"]').click();assert.equal(await ev(()=>menu),'district');
  // One that is not open yet is never bought by a tap.
  await ev(()=>{act('close');state.balance=1e12;recenter()});const had=await ev(()=>state.balance);
  // The name of a closed city past the edge or under the top bar does not crowd the others.
  assert.deepEqual(await ev(()=>{drawMap();return metroCities.filter(n=>!n.branch&&!n.el.hidden).filter(n=>{const x=parseFloat(n.el.style.left),y=parseFloat(n.el.style.top),w=n.el.offsetWidth/2;return x<w||x>width-w||y-n.el.offsetHeight/2<50}).map(n=>n.city.name)}),[]);
  await p.locator('.city-marker',{hasText:'Centennial'}).click();
  assert.deepEqual(await ev(()=>[menu,city().id,state.balance]),['company',1,had]);
 },
 async 'a name over the border goes there as well'({p,ev}){
  await ev(company);await ev(async()=>{state.zones=districts.map((_,i)=>i);state.others[1].zones=cityList[1].neighbors.map((_,i)=>i);await loadWorld(cityList[1]);recenter();view.auto=false;const c=crossings.find(x=>x.to===1),s=stops[c.gateway].point;Object.assign(view,{x:s[0]+3000,y:s[1],k:.05});drawMap()});
  const name=p.locator('.city-marker:visible',{hasText:'Aurora'});await name.click();
  await p.waitForFunction(()=>ready&&city().id===1);assert.deepEqual(await ev(()=>[sheet.open,metroOn()]),[false,false]);
 },
 async 'a city you have not opened shows its price'({p,ev,both}){
  await ev(()=>{state.paused=true;hud()});await both();
  assert.match(await p.locator('.city-marker',{hasText:'Aurora'}).innerText(),/Aurora\s+\$12,000/i);
  assert.equal(await ev(()=>metroCities[0].cars.length),0);
  await p.locator('.city-marker',{hasText:'Aurora'}).click();
  assert.match(await p.locator('#panel').innerText(),/Aurora/);
 },
 async 'the company page opens the shared map'({p,ev}){
  await ev(company);await ev(()=>{state.levels[23]=1;state.levels[34]=1;act('company')});
  await p.locator('#panel [data-action=metro]').click();await p.waitForFunction(()=>metroCities.length);
  assert.equal(await p.locator('#panel').isVisible(),false);
  // The airport route and the express line share the map with both cities.
  assert.deepEqual(await ev(seen),{here:true,there:true});
 },
 async 'the map stops at the edge of the farthest cities'({ev,both}){
  await ev(company);await both();
  const edge=await ev(()=>{
   const out=[];
   for(const [x,y] of [[-1e6,0],[1e6,0],[0,-1e6],[0,1e6]]){view.auto=false;view.k=.05;view.x=x;view.y=y;drawMap();out.push([view.x-width/2/view.k,view.x+width/2/view.k].map(Math.round))}
   return out;
  });
  // Boulder reaches furthest west, the airport of Pueblo furthest east.
  assert.ok(edge[0][0]>=-34500&&edge[0][0]<-22000&&edge[1][1]>44000&&edge[1][1]<=45000,'Edges '+edge);
 },
 async 'the streets have no blank patch between the cities'({p,ev,both}){
  await ev(company);await p.setViewportSize({width:1280,height:800});await both();
  // Denver's own map ends at its lower right corner. Aurora's continues it.
  const colors=await ev(()=>{
   view.auto=false;view.k=.05;view.x=10000;view.y=8600;drawMap();
   const [x,y]=screen(9000,9300),[r,b]=screen(11200,10600),seen=new Set();
   const d=seeMap(x,y,r-x,b-y);
   for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);
   return seen.size;
  });
  assert.ok(colors>20,'Only '+colors+' colors in the corner');
 },
 async 'a whole city in view has no blank sides'({p,ev}){
  await ev(company);await ev(async()=>{const b=structuredClone(state.others[1]);Object.assign(b,{city:2,zones:[0,1,2]});state.others={2:b};await switchCity(2);state.zones=districts.map((_,i)=>i);initDemand();planCharging();save()});
  for(const [w,h] of [[1280,800],[844,390]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth);
   await ev(async()=>{recenter();for(let i=0;i<100&&!region;i++)await new Promise(r=>setTimeout(r,50));drawMap()});
   // The ground around the city joins the picture in pieces.
   await p.waitForFunction(()=>!nextPicture);
   // Colors in a strip along each side of the screen.
   const sides=await ev(()=>[6,width-46].map(x=>{
    const seen=new Set(),d=seeMap(x,midY-available*.3,40,available*.6);
    for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);return seen.size;
   }));
   assert.ok(sides.every(n=>n>12),w+': '+sides+' colors at the sides');
  }
 },
 async 'a distant city joins the view once it is open'({ev,both}){
  await ev(company);await both();
  const far=()=>ev(()=>{const n=metroCities.find(n=>n.city.id===2),[x,y]=screen((n.box[0]+n.box[2])/2,(n.box[1]+n.box[3])/2);return x>0&&y>0&&x<width&&y<height}),before=await ev(()=>view.k);
  await ev(async()=>{const b=structuredClone(state.others[1]);Object.assign(b,{city:2,zones:[0,1,2]});state.others[2]=b;await showMetro(false);metroFiles=null;metroCities.forEach(n=>n.el.remove());metroCities=[];await showMetro(true);
   for(let i=0;i<100&&!region;i++)await new Promise(r=>setTimeout(r,50))});
  assert.equal(await far(),true);
  assert.ok(before>1.1*await ev(()=>view.k),'An unopened city far away shrinks the map');
  // On a phone, no city name covers another or hides behind the buttons.
  const clash=await ev(()=>{drawMap();const r=[...document.querySelectorAll('.city-marker'),$('metro').parentElement].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
   return [r.length,r.some((a,i)=>r.some((b,j)=>j<i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1))]});
  assert.deepEqual(clash,[9,false]);
  // Roads cover the ground halfway between Denver and Boulder.
  const colors=await ev(()=>{
   drawMap();const n=metroCities.find(n=>n.city.id===2),[x,y]=screen(n.dx*.52,n.dy*.52),seen=new Set();
   const d=seeMap(x-20,y-20,40,40);
   for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);return seen.size;
  });
  assert.ok(colors>8,'Only '+colors+' colors between the cities');
 },
 async 'every open city keeps its name and the sides stay filled'({p,ev}){
  await ev(company);
  await ev(async()=>{const b=structuredClone(state.others[1]);for(const id of [2,3,4,5,6,7,9,10,11,21])state.others[id]={...structuredClone(b),city:id,zones:[0,1,2]};await showMetro(true);for(let i=0;i<100&&!region;i++)await new Promise(r=>setTimeout(r,50))});
  for(const id of [0,1,2,3,4,5,6,7,9,10,11,21])for(const [w,h] of [[390,844],[1280,800]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth);
   const got=await ev(async id=>{
    if(city().id!==id)await switchCity(id);recenter();
    const rows=[...document.querySelectorAll('.city-marker'),districts[0].el,$('metro').parentElement].filter(e=>e.getClientRects().length).map(e=>[e.innerText.trim().split('\n')[0],e.getBoundingClientRect()]);
    const hit=rows.flatMap(([n,a],i)=>rows.slice(i+1).filter(([,b])=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1).map(([m])=>n+' on '+m));
    const sides=[6,width-46].map(x=>{const seen=new Set(),d=seeMap(x,midY-available*.3,40,available*.6);for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);return seen.size});
    // Names side by side read from west to east, where the cities do.
    const lie=metroCities.map(n=>[n.city.name,(n.box[0]+n.box[2])/2,(n.box[1]+n.box[3])/2,n.el.getBoundingClientRect()]).concat([[city().name,districts[0].x,districts[0].y,districts[0].el.getBoundingClientRect()]]);
    const swapped=lie.flatMap(([n,x,y,a])=>lie.filter(([,u,v,b])=>u-x>Math.abs(v-y)*.4&&a.top<b.bottom-1&&b.top<a.bottom-1&&a.left>b.left).map(([m])=>n+' east of '+m));
    // One above the other, they read from north to south.
    const upside=lie.flatMap(([n,x,y,a])=>lie.filter(([,u,v,b])=>v-y>Math.abs(u-x)&&a.top>=b.bottom-1).map(([m])=>n+' below '+m));
    return {swapped,upside,names:rows.map(r=>r[0]).filter(Boolean).sort(),hit,sides,pause:$('pause').getBoundingClientRect().right<=innerWidth,out:rows.filter(([n,r])=>r.left<0||r.right>innerWidth||n&&r.bottom>$('map').getBoundingClientRect().top+midY+available*.5).map(r=>r[0])};
   },id);
   assert.deepEqual({names:got.names,hit:got.hit,out:got.out,pause:got.pause},{names:['Arvada','Aurora','Boulder','Broomfield','Centennial','Colorado Springs','Denver','Fort Collins','Lakewood','Pueblo','Thornton','Westminster'],hit:[],out:[],pause:true},'From city '+id+' at '+w);
   assert.deepEqual(got.swapped,[],'Names on the wrong side from city '+id);assert.deepEqual(got.upside,[],'Names upside down from city '+id);
   assert.ok(got.sides.every(n=>n>12),'City '+id+' at '+w+': '+got.sides+' colors at the sides');
  }
 },
 async 'the names around Denver lie on their own cities'({p,ev}){
  await ev(company);
  await ev(()=>{const b=structuredClone(state.others[1]);state.zones=districts.map((_,i)=>i);for(const id of [1,2,5,6,7,9,10,11])state.others[id]={...structuredClone(b),city:id,zones:cityList[id].neighbors.map((_,i)=>i)}});
  let off=0;
  for(const [w,h] of [[390,844],[1280,800]])for(const id of [0,1,2,5,6,7,9,10,11]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth);
   const lost=await ev(async id=>{
    if(city().id!==id)await switchCity(id);if(!metroOn())await showMetro(true);for(let i=0;i<100&&!region;i++)await new Promise(r=>setTimeout(r,50));
    state.paused=false;hud();recenter();drawMap();state.paused=true;
    const inside=([px,py],shape)=>shape.reduce((c,[x,y],i)=>{const [u,v]=shape.at(i-1);return (y>py)!==(v>py)&&px<(u-x)*(py-y)/(v-y)+x?!c:c},false),map=$('map').getBoundingClientRect();
    return metroCities.filter(n=>n.branch).flatMap(n=>{
     const r=n.el.getBoundingClientRect(),x=(r.left+r.right)/2-map.left,y=(r.top+r.bottom)/2-map.top,at=[(x-width/2)/view.k+view.x-n.dx,(y-midY)/view.k+view.y-n.dy];
     if(n.open.some(i=>inside(at,n.districts[i].shape)))return [];
     return [[n.city.name,Math.round(Math.min(...n.open.flatMap(i=>n.districts[i].shape.map(([u,v])=>Math.hypot(u-at[0],v-at[1])*view.k))))]]});
   },id);
   // A name in the crowd may stand right beside its city.
   assert.deepEqual(lost.filter(([,gap])=>gap>12),[],'From city '+id+' at '+w);off+=lost.length;
  }
  assert.ok(off<=9,off+' names beside their city');
 },
 async 'names move back when the resume button goes'({p,ev}){
  await ev(company);
  await ev(async()=>{const b=structuredClone(state.others[1]);state.zones=districts.map((_,i)=>i);for(const id of [1,2,5,6,7,9,10,11])state.others[id]={...structuredClone(b),city:id,zones:cityList[id].neighbors.map((_,i)=>i)};await switchCity(11);await showMetro(true);for(let i=0;i<100&&!region;i++)await new Promise(r=>setTimeout(r,50));hud();recenter();drawMap()});
  // Wherever the button stands, names keep clear of it.
  await ev(()=>{$('paused').style.top='45%';nameRest.key='';drawMap()});
  const spots=()=>ev(()=>metroCities.filter(n=>!n.el.hidden).map(n=>[n.city.name,n.el.style.left,n.el.style.top].join(' ')));
  const paused=await spots();assert.equal(await ev(()=>$('paused').hidden),false);
  const [now,fresh]=await ev(()=>{const at=()=>metroCities.filter(n=>!n.el.hidden).map(n=>[n.city.name,n.el.style.left,n.el.style.top].join(' '));state.paused=false;hud();drawMap();const now=at();nameRest.key='';drawMap();const fresh=at();state.paused=true;return [now,fresh]});
  assert.notDeepEqual(fresh,paused);assert.deepEqual(now,fresh);
 },
 async 'the top bar fits a long city name'({p,ev}){
  await ev(company);await ev(()=>{state.others[3]={...structuredClone(state.others[1]),city:3,zones:[0]};return switchCity(3)});
  for(const [w,h] of [[320,568],[360,640],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width:w,height:h});
   const bad=await ev(()=>{state.clock=Math.floor(state.clock/24)*24+22.9;hud();return [...document.querySelectorAll('.topbar button')].filter(e=>e.getClientRects().length).filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.height>56||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.className)});
   assert.deepEqual(bad,[],'At '+w);
  }
 },
 async 'a failed download leaves the usual map'({p,ev,tap}){
  await ev(company);
  await p.route('**/aurora*.json',r=>r.abort());
  await tap('metro');await p.locator('#notice .toast',{hasText:/could not load/i}).waitFor();
  assert.equal(await p.locator('#metro').getAttribute('aria-pressed'),'false');
  await p.unroute('**/aurora*.json');
  await tap('metro');await p.waitForFunction(()=>metroCities.length);
 },
 async 'all of Long Island on one screen shows main roads, not every small street'({ev}){
  const r=await ev(async()=>{ready=true;state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[24]);await switchCity(24);state.paused=true;state.zones=districts.map((_,i)=>i);recenter();
   const lines=k=>{let n=0;drawStreetLayers(k,()=>n++,()=>{},[-5000,-5000,5000,5000]);return n};
   const box=districts[0].el.getBoundingClientRect(),[x,y]=screen(...sprawlName(view.k)),[home]=screen(districts[0].x,0);
   return {k:view.k,least:minZoom(),metro:metroOn(),far:lines(.004),near:lines(.02),named:!districts[0].el.hidden&&Math.hypot(box.left+box.width/2-x,box.top+box.height/2-y),right:x-home,near0:sprawlName(.011).map((v,i)=>v-[districts[0].x,districts[0].y][i])}});
  // Far out its name lies over the middle of the island and not at the west end.
  assert.ok(r.named!==false&&r.named<30&&r.right>20,JSON.stringify(r));assert.ok(r.near0.every(v=>Math.abs(v)<1),JSON.stringify(r));
  assert.ok(r.k<.007&&r.least<.007&&!r.metro,JSON.stringify(r));assert.equal(r.near-r.far,3,JSON.stringify(r));
 },
 async 'the sea shows no line where the map of the city ends'({ev}){
  const r=await ev(async()=>{ready=true;state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[24]);await switchCity(24);state.paused=true;
   await loadRegion();const out=[];
   // Both ends of the map of the island lie in open water here. A line comes and goes as the map moves by parts of a pixel.
   for(const y of [-37500,37500])for(const part of [0,.25,.5,.75]){view.auto=false;view.k=.0123;view.x=14000;view.y=y+part/.0123;drawMap();finishMap();
    const [sx,sy]=screen(14000,y),d=seeMap(Math.round(sx)-3,Math.round(sy)-12,1,24);let most=0;for(let i=4;i<d.length;i++)most=Math.max(most,Math.abs(d[i]-d[i%4]));out.push(most)}
   return out});
  assert.equal(r.length,8);assert.ok(r.every(v=>v<3),String(r));
 },
 async 'the ocean reaches the bottom of a tall phone with all of Long Island in view'({ev,p}){
  await p.setViewportSize({width:375,height:932});
  const r=await ev(async()=>{ready=true;state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[24]);await switchCity(24);state.paused=true;state.zones=districts.map((_,i)=>i);
   await loadRegion();resize();recenter();finishMap();const at=y=>[...seeMap(200,y,1,1)].slice(0,3)+'';return [height,at(midY+available/2),at(height-4)]});
  assert.equal(r[0],932);assert.equal(r[1],r[2]);
 },
 async 'Phoenix and Mesa meet on a map of Arizona'({ev,both,p}){
  const asked=[];p.on('request',r=>{const m=r.url().match(/assets\/(region|arizona)\.json/);if(m)asked.push(m[1])});
  await ev(async()=>{state.paused=true;state.balance=1e10;state.rank=9;state.styleTold=true;await loadWorld(cityList[12]);await switchCity(12);state.paused=true});
  await both();await p.waitForFunction(()=>!!region);
  assert.deepEqual(asked,['arizona']);
  // Each road over the border ends at the curb on the other side.
  assert.deepEqual(await ev(()=>{const n=metroCities[0];return [metroCities.length,n.city.name,crossings.map((x,i)=>{const [ex,ey]=x.out.points.at(-1),[px,py]=n.stops[cityList[23].crossings[i].gateway].point;return Math.hypot(px+n.dx-ex,py+n.dy-ey)<3})]}),[1,'Mesa',[true,true,true,true]]);
  // Denver's map has nothing to do with this one.
  const painted=await ev(()=>{const at=[],own=drawStreetLayers;drawStreetLayers=(k,line,fill,area,set)=>{if(set===region)at.push(Math.round(area[0]));return 1};
   drawMetro(metroCities,document.createElement('canvas').getContext('2d'),.02,()=>{},()=>{},1,[-500,-500,500,500]);drawStreetLayers=own;return at});
  assert.deepEqual(painted,[-500]);
  // Back in Colorado, its own map returns.
  await ev(async()=>{await switchCity(0);state.paused=true;await showMetro(true)});await p.waitForFunction(()=>!!region);
  assert.deepEqual(asked,['arizona','region']);
  await ev(()=>showMetro(false));
  // A state without a map of its own shows none.
  await ev(async()=>{await loadWorld(cityList[16]);await switchCity(16);state.paused=true;Object.assign(view,{auto:false,k:.02,x:0,y:0});drawMap()});
  assert.deepEqual([await ev(()=>!!region),asked],[false,['arizona','region']]);
 },
 async 'cities far apart in a state keep their own maps'({p,ev}){
  // San Francisco and Los Angeles are 350 miles apart. One picture of both would be bare ground.
  await ev(async()=>{state.paused=true;state.balance=1e10;state.rank=6;state.styleTold=true;await loadWorld(cityList[16]);await switchCity(16)});
  assert.deepEqual(await ev(()=>[cityName(),neighboringCities().length,$('metro').hidden]),['Los Angeles',0,true]);
  await ev(()=>act('company'));
  assert.equal(await p.locator('#panel .state').first().locator('b').first().innerText(),'California');
  assert.equal(await p.locator('#panel [data-action=metro]').count(),0);
  // Colorado's cities along the mountains all fit, from any of them. Grand Junction lies 180 miles west of them.
  assert.deepEqual(await ev(()=>cityList.filter(c=>c.stateCode==='CO').map(c=>{const was=state.city;state.city=c.id;const n=neighboringCities().length;state.city=was;return n})),[...Array(11).fill(11),0,11]);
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
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks).filter(([name])=>!process.argv[2]||name.includes(process.argv[2]));
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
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
