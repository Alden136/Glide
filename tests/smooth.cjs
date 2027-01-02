// Map repaints that draw only what is near, and a paused map that rests.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/';
const company=()=>{state.balance=1e8;state.rides=5e5;state.milestone=99;state.rank=2;state.zones=[0,1,2,3,4,8];for(const z of state.zones)state.ports[z]=4;initDemand();planCharging();if(state.cars<8)deployCars(8-state.cars,1);state.clock=360*8+142;hud();recenter()};
// Fingers with exact times. A flick returns where the map was when it let go.
const flicks=()=>{state.paused=true;hud();Object.assign(view,{k:.14,x:0,y:0,auto:false});drawMap();const el=$('map');el.setPointerCapture=()=>{};el.hasPointerCapture=()=>true;
 window.touch=(type,x,at)=>{const e=new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:300,bubbles:true,button:0});Object.defineProperty(e,'timeStamp',{value:at});el.dispatchEvent(e)};
 window.flick=({step=14,rest=8})=>{touch('pointerdown',300,0);for(let i=1;i<=8;i++)touch('pointermove',300-Math.max(10,step)-step*(i-1),16*i);touch('pointerup',150,128+rest);return view.x*view.k}};
// Count the frames the page asks for in a while.
const frames=ms=>new Promise(done=>{const keep=window.requestAnimationFrame;let n=0;window.requestAnimationFrame=f=>{n++;return keep.call(window,f)};setTimeout(()=>{window.requestAnimationFrame=keep;done(n)},ms)});
const checks={
 async 'repeated frames at the edge load one regional map and can retry'({ev}){
  const result=await ev(async()=>{
   state.paused=true;
   const read=readMap;let calls=0;
   readMap=async()=>{calls++;if(calls===1)throw Error('temporary failure');return Object.fromEntries(Object.keys(layers).map(k=>[k,'']))};
   try{
    await Promise.all(Array.from({length:20},()=>loadRegion()));
    const afterFailure=calls;
    await Promise.all(Array.from({length:20},()=>loadRegion()));
    return [afterFailure,calls,!!region];
   }finally{readMap=read}
  });
  assert.deepEqual(result,[1,2,true]);
 },
 async 'street names ride with the map and a fast zoom restores detail'({p,ev}){
  const r=await ev(()=>{
   state.paused=true;view.auto=false;Object.assign(view,{k:.22,x:0,y:0});drawMap();
   const el=$('names').firstChild,ink=el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(v=>v);
   view.x+=25/view.k;drawMap(true);
   const aligned=!!$('names').style.transform&&$('names').style.transform===$('streets').style.transform;
   finishMap();view.k=.075;drawMap(true,true);
   return [ink,aligned,bareMap()];
  });
  assert.deepEqual(r,[true,true,false]);
  await p.waitForFunction(()=>mapDone());
  assert.ok(await ev(()=>$('names').style.transform===$('streets').style.transform&&covered()&&[...painted.tiles.values()].every(t=>!t.rough)));
 },
 async 'traffic colors follow the day, whichever districts a tile shows'({ev}){
  await ev(company);
  const bad=await ev(()=>{const out=[];for(let h=0;h<168;h+=5){state.clock=h*15;for(const [i,j] of tilesIn(painted)){const look=lookOf(painted,i,j),{zones}=painted.about.get(i+','+j);if(!look.includes(zones.map(z=>trafficLevel(z)).join('')))out.push([h,i,j])}}return out.length});
  assert.equal(bad,0,bad+' tiles have the traffic of another day');
 },
 async 'cutting the map into squares loses no street'({ev}){
  const r=await ev(async()=>{const bad=[];for(const f of cityList.map(c=>c.files[0]).concat('region','arizona')){const data=await(await fetch('assets/'+f+'.json')).json(),cut=mapLayers(data);
   for(const id in data){const lines=s=>s.split('M').filter(Boolean).sort().join('M'),squares=cut[id];
    if(lines(data[id])!==lines(squares.map(s=>s.text).join('')))bad.push(f+' '+id);
    const wrong=squares.some(s=>{const n=s.text.match(/-?\d+/g).map(Number),x=n.filter((_,i)=>i%2===0),y=n.filter((_,i)=>i%2);const at=(f,a)=>a.reduce((p,v)=>f(p,v));return at(Math.min,x)!==s.box[0]||at(Math.min,y)!==s.box[1]||at(Math.max,x)!==s.box[2]||at(Math.max,y)!==s.box[3]});if(wrong)bad.push(f+' '+id+' box')}}return bad});
  assert.deepEqual(r,[]);
 },
 async 'the picture is the same as with every street drawn'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;state.paused=true;const out=[],keep=nearPath;
   const grab=(k,x,y,all)=>{nearPath=all?(layer,box,areas)=>keep(layer,[-1e9,-1e9,1e9,1e9],areas):keep;Object.assign(view,{k,x,y,auto:false});return freshMap()};
   for(const v of [[.05,800,900],[.14,0,0],[.35,-1300,-300],[.2,-9000,3000]])out.push(differ(grab(...v,true),grab(...v,false),6));
   nearPath=keep;return out});
  assert.ok(r.every(n=>n<2e-4),String(r));
 },
 async 'the small map of a closed district shows its streets'({p,ev}){
  await ev(company);await ev(()=>{state.paused=true});
  const r=await ev(()=>{const list=[],keep=nearPath,draw=drawDistrictPreview;for(const z of [6,20,45,80]){
   show('zone',z);const c=document.createElement('canvas');c.width=720;c.height=420;
   const grab=all=>{const d=document.createElement('canvas');d.width=720;d.height=420;nearPath=all?(layer,box,areas)=>keep(layer,[-1e9,-1e9,1e9,1e9],areas):keep;draw(d,districts[z]);nearPath=keep;return d.getContext('2d').getImageData(0,0,720,420).data};
   const a=grab(true),b=grab(false);let n=0,plain=0;for(let i=0;i<a.length;i+=4){if(Math.abs(a[i]-b[i])>6||Math.abs(a[i+2]-b[i+2])>6)n++;if(b[i]===19&&b[i+1]===24)plain++}list.push([n/a.length,plain/(a.length/4)])}return list});
  assert.ok(r.every(([n,plain])=>n<2e-4&&plain<.9),String(r));
 },
 async 'a close view leaves most of the city out'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;const keep=Path2D.prototype.addPath;let n=0;Path2D.prototype.addPath=function(p){n++;return keep.call(this,p)};const at=k=>{n=0;view.auto=false;view.k=k;view.x=view.y=0;painted=null;drawMap();return n};const r=[at(.03),at(.35)];Path2D.prototype.addPath=keep;return r});
  assert.ok(r[1]>10&&r[1]<r[0]/8,String(r));
 },
 async 'the border glows without a blur'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;state.display.labels=false;let blurs=0;const own=CanvasRenderingContext2D.prototype,at=Object.getOwnPropertyDescriptor(own,'shadowBlur');Object.defineProperty(own,'shadowBlur',{...at,set(v){if(v&&this.canvas.id!=='traffic')blurs++;at.set.call(this,v)}});
   // Look across a long straight stretch of the border.
   const poly=serviceArea(),shape=districts[3].shape;view.auto=false;view.k=.14;const z=districts[3].bounds;view.x=(z[0]+z[2])/2;view.y=(z[1]+z[3])/2;const d=freshMap();Object.defineProperty(own,'shadowBlur',at);const line=rgbOf(mapTone.edge),ground=rgbOf(groundColor());let bright=0,soft=0;for(let i=0;i<d.length;i+=4){const off=line.reduce((n,v,j)=>n+Math.abs(v-d[i+j]),0);if(off<24)bright++;else if(line.every((v,j)=>d[i+j]>ground[j]+25)&&off<260)soft++}return {blurs,bright,soft}});
  assert.equal(r.blurs,0);assert.ok(r.bright>500&&r.soft>r.bright,JSON.stringify(r));
 },
 async 'new traffic and a new scheme are painted in pieces and then shown at once'({p,ev}){
  await ev(company);
  const r=await ev(async()=>{ready=false;state.paused=true;const frame=()=>new Promise(requestAnimationFrame),at=h=>{state.clock=360*8+(h-9)*15+1};
   const out=[],paint=paintPart;let pieces=0,most=0;paintPart=(...a)=>{pieces++;return paint(...a)};
   for(const [k,x,y,from,to,scheme] of [[.05,800,900,12,17,'sky'],[.14,0,0,18,18,'berry'],[.35,-1300,-300,22,22,'taxi']]){
    Object.assign(view,{k,x,y,auto:false});at(from);const old=freshMap();finishMap();at(to);state.display.scheme=scheme;pieces=most=0;let half=0,made=0;
    drawMap(false,true);
    while(nextPicture){const was=pieces;await frame();most=Math.max(most,pieces-was);made+=pieces-was;if(nextPicture&&made%9<3&&differ(old,seeMap()))half++}
    const slow=seeMap();while(painting)await frame();const later=seeMap(),now=freshMap();
    out.push({same:differ(slow,now),later:differ(later,now),changed:differ(old,now,3),half,most,made})}
   paintPart=paint;return out});
  for(const v of r){// Two rows of a tile next to the screen can still have the old colors.
   assert.ok(v.same<1e-3&&v.later<1e-4&&v.changed>.004,JSON.stringify(v));assert.equal(v.half,0,'Nothing half done');assert.ok(v.most<=3&&v.made>8,JSON.stringify(v))}
 },
 async 'heavy traffic in one district repaints only the tiles that show it'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;state.paused=true;Object.assign(view,{k:.14,x:districts[0].x,y:districts[0].y,auto:false});freshMap();finishMap();
   const keep=trafficLevel,[l,t,r,b]=districts[8].bounds;let n=0;const paint=paintPart;paintPart=(...a)=>{if(a[1]!==backdrop)n++;return paint(...a)};
   trafficLevel=z=>z===8?2-keep(z):keep(z);view.x=(l+r)/2;view.y=(t+b)/2;drawMap();finishMap();n=0;trafficLevel=keep;drawMap(false,true);finishMap();const some=n;
   state.clock+=360/24*9;n=0;drawMap(false,true);finishMap();paintPart=paint;trafficLevel=keep;return [some,n]});
  assert.ok(r[0]>0&&r[0]<r[1],String(r));
 },
 async 'moving the map or another change while colors are painted leaves the right picture'({ev}){
  await ev(company);
  const r=await ev(async()=>{ready=false;state.paused=true;const wait=ms=>new Promise(d=>setTimeout(d,ms)),at=h=>{state.clock=360*8+(h-9)*15+1};
   const settled=async()=>{while(!mapDone())await wait(30);const a=seeMap();return differ(a,freshMap())};
   const begin=()=>{Object.assign(view,{k:.14,x:0,y:0,auto:false});at(12);painted=null;drawMap();at(17);drawMap(false,true)},out={};
   begin();await wait(80);view.x+=30/view.k;drawMap(true);out.drag=await settled();
   begin();await wait(80);view.x+=300;drawMap();out.jump=await settled();
   begin();await wait(80);at(18);drawMap(false,true);out.later=await settled();
   begin();const next=nextPicture;drawMap();out.asked=!!next&&nextPicture===next;out.again=await settled();
   begin();await wait(80);state.zones.push(5);drawMap();out.bought=await settled();return out});
  assert.equal(r.asked,true,'Another look at the same map lets the picture finish');delete r.asked;
  for(const [name,v] of Object.entries(r))assert.ok(v<1e-4,name+' differs in '+v);
 },
 async 'a moved or zoomed map turns sharp on the screen first, and is never bare'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+46;hud();Object.assign(view,{k:.12,x:0,y:0,auto:false});drawMap();finishMap();
   window.blanks=0;window.early=null;window.tiles=0;window.inOne=window.n=0;const paint=paintPart,show=showPicture;
   paintPart=(...a)=>{n+=a[6]*a[7]/tilePx**2;return paint(...a)};
   showPicture=(...a)=>{show(...a);early=[seeMap(),[...painted.tiles.values()].length]};
   const step=paintStep;paintStep=(...a)=>{step(...a);inOne=Math.max(inOne,n);n=0};
   // A step that already waits for its frame would not be counted.
   cancelAnimationFrame(painting);painting=0;keepPainting();
   (function watch(){if(bareMap())blanks++;requestAnimationFrame(watch)})()});
  const end=async(name,zoomed)=>{await p.waitForTimeout(120);await p.waitForFunction(()=>mapDone());
   const r=await ev(()=>{const now=seeMap(),out={first:early?differ(early[0],now):0,early:early?.[1],all:painted.tiles.size,inOne};out.fresh=differ(now,freshMap(true));finishMap();early=null;inOne=n=0;return out});
   assert.ok(r.first<1e-4&&r.fresh<1e-4,name+JSON.stringify(r));assert.ok(!zoomed||r.early&&r.early<r.all,name+' waits for tiles off the screen '+JSON.stringify(r));assert.ok(r.inOne<3.1,name+' paints '+r.inOne+' tiles in one step')};
  await p.mouse.move(200,430);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(200-12*i,430+5*i);await p.mouse.up();await end('Drag');
  for(let i=0;i<4;i++)await p.mouse.wheel(0,-60);await end('Zoom in',true);
  await p.mouse.wheel(0,60);await end('Zoom out',true);
  await ev(()=>act('in'));await end('Button',true);
  assert.equal(await ev(()=>blanks),0,'Never bare');
 },
 async 'long swipes keep the painted streets and add only the new ground'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+46;hud();Object.assign(view,{k:.14,x:-900,y:0,auto:false});drawMap();finishMap();
   window.blanks=0;window.area=0;window.copied=0;const paint=paintPart,draw=drawMap,image=CanvasRenderingContext2D.prototype.drawImage;
   paintPart=(...a)=>{if(a[1]!==backdrop&&!rough)area+=a[6]*a[7];return paint(...a)};
   // Nothing as large as a part of the map may be copied from one canvas to another.
   CanvasRenderingContext2D.prototype.drawImage=function(...a){if(this.canvas.id!=='traffic'&&a[0].getContext)copied+=a[0].width*a[0].height;return image.apply(this,a)};
   drawMap=(...a)=>{draw(...a);if(bareMap())blanks++}});
  let far=0;
  for(const [dx,dy] of [[-1,.3],[-1,0],[-1,-.4],[.2,1]]){
   await p.mouse.move(195-dx*130,320-dy*130);await p.mouse.down();for(let i=1;i<=13;i++){await p.mouse.move(195-dx*130+dx*20*i,320-dy*130+dy*20*i);await p.waitForTimeout(10)}await p.mouse.up();far+=260*Math.hypot(dx,dy);await p.waitForTimeout(60)}
  await p.waitForFunction(()=>mapDone());
  const r=await ev(()=>{const screens=width*height*pixel*pixel,out={blanks,copied:copied/screens,painted:+(area/screens).toFixed(2)},a=seeMap();out.same=differ(a,freshMap(true));return out});
  assert.equal(r.blanks,0);assert.ok(r.same<1e-4,JSON.stringify(r));assert.ok(r.copied<.2,'Copied '+r.copied+' screens');assert.ok(r.painted>.5&&r.painted<16,'Painted '+r.painted+' screens for '+Math.round(far)+' pixels');
 },
 async 'colors that change during a drag wait for the map to rest'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+15;hud();Object.assign(view,{k:.14,x:-900,y:0,auto:false});drawMap();finishMap();
   window.blanks=0;window.early=0;const draw=drawMap,show=showPicture;showPicture=(...a)=>{if(performance.now()-movedAt<80)early++;return show(...a)};
   drawMap=(...a)=>{draw(...a);if(bareMap())blanks++};window.first=mapTones()});
  for(let s=0;s<3;s++){
   await p.mouse.move(320,300);await p.mouse.down();
   for(let i=1;i<=13;i++){await p.mouse.move(320-20*i,300+4*i);await p.waitForTimeout(10);if(s===0&&i===3)await ev(()=>{state.display.scheme='berry';hud()})}
   await p.mouse.up();await p.waitForTimeout(30)}
  await p.waitForFunction(()=>mapDone());
  const r=await ev(()=>{const a=seeMap(),out={blanks,early,changed:first!==mapTones()};out.same=differ(a,freshMap(true));return out});
  assert.ok(r.changed);assert.equal(r.early,0,'Shown in the middle of a move');assert.equal(r.blanks,0);assert.ok(r.same<1e-4,JSON.stringify(r));
 },
 async 'a drag right after a zoom goes on with the unfinished picture'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+15;hud();Object.assign(view,{k:.2,x:-500,y:0,auto:false});drawMap();finishMap();
   window.blanks=0;const draw=drawMap;drawMap=(...a)=>{draw(...a);if(bareMap())blanks++}});
  for(const r of [.6,1.5]){
   const same=await ev(async r=>{zoom(r);const picture=nextPicture;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);for(let i=0;i<4;i++){view.x+=12/view.k;drawMap(true);await new Promise(requestAnimationFrame)}return !!picture&&(nextPicture||painted)===picture},r);
   assert.ok(same,'Started over');
   await p.waitForFunction(()=>mapDone())}
  const r=await ev(()=>({blanks,same:differ(seeMap(),freshMap(true))}));
  assert.equal(r.blanks,0);assert.ok(r.same<1e-4,JSON.stringify(r));
 },
 async 'a refresh between two finger moves never paints the whole map'({ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=true;state.clock=360*8+15;hud();Object.assign(view,{k:.14,x:-900,y:0,auto:false});drawMap();finishMap();state.clock=360*8+140;let n=0;const paint=paintPart;paintPart=(...a)=>{n++;return paint(...a)};
   drawMap(true);view.x+=300/view.k;drawMap(false,true);paintPart=paint;return [n,bareMap()]});
  assert.deepEqual(r,[0,false]);
 },
 async 'a wild swipe starts three tiles in a frame at most'({ev}){
  await ev(company);
  const most=await ev(async()=>{state.paused=true;Object.assign(view,{k:.2,x:-900,y:0,auto:false});drawMap();finishMap();let n=0,most=0;const paint=paintPart,step=paintStep;
   paintPart=(...a)=>{n+=a[6]*a[7]/tilePx**2;return paint(...a)};paintStep=(...a)=>{step(...a);most=Math.max(most,n);n=0};
   for(let i=0;i<25;i++){view.x+=90/view.k;view.y+=70/view.k;queueMap();await new Promise(requestAnimationFrame)}paintPart=paint;paintStep=step;return most});
  assert.ok(most>1&&most<3.1,most+' tiles in one frame');
 },
 async 'zooming out across Denver and Aurora keeps roads sharp beyond the old tiles'({ev,p}){
  await p.setViewportSize({width:1280,height:865});
  await ev(company);
  const result=await ev(async()=>{
   state.paused=true;state.clock=360*7+148;state.levels[23]=1;state.levels[34]=1;
   state.others={1:{...initial(1),dividend:500}};
   const [world]=await Promise.all([loadWorld(cityList[1]),loadRegion()]);
   state.display.both=true;placeMetro([metroCity(cityList[1],world)]);hud();
   Object.assign(view,{k:.085,x:0,y:0,auto:false});drawMap();finishMap();
   const checks=[];
   for(const k of [.048,.028,.014]){
    view.k=k;drawMap(true,true);
    const el=zoomPreview?.canvas,box=el?.getBoundingClientRect(),map=$('map').getBoundingClientRect();
    if(!box)throw Error('No zoom preview at '+k);
    // Compare a point away from the center with the traffic canvas.
    const [x,y]=screen(5400,-1900);
    const dx=box.left-map.left+(zoomPreview.tx+5400*zoomPreview.k)*box.width/zoomPreview.w-x;
    const dy=box.top-map.top+(zoomPreview.ty-1900*zoomPreview.k)*box.height/zoomPreview.h-y;
    checks.push({k,gap:Math.max(box.left-map.left,box.top-map.top,map.right-box.right,map.bottom-box.bottom),
     scale:box.width/el.width,regional:k/backdrop.k,error:Math.hypot(dx,dy),above:el.nextElementSibling===$('traffic')});
   }
   drawMap(false,true);finishMap();
   const pixels=[...zoomLevels.values()].reduce((n,p)=>n+p.canvas.width*p.canvas.height,0);
   return {checks,pixels,done:covered()&&!zoomPreview&&painted.k===view.k};
  });
  for(const c of result.checks)assert.ok(c.regional>2&&c.scale<2&&c.above&&c.gap<.1&&c.error<.1,JSON.stringify(c));
  assert.ok(result.done&&result.pixels<=5e6,JSON.stringify(result));
 },
 async 'the small map keeps its picture while a larger one is painted'({ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=true;Object.assign(view,{k:.12,x:0,y:0,auto:false});drawMap();finishMap();
   // The same part of the city, wherever it is on the small map.
   const see=()=>{const {k,tx,ty}=backdrop,c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.canvas.width=c.canvas.height=200;c.drawImage($('backdrop'),(tx-4000*k)*pixel,(ty-4000*k)*pixel,8000*k*pixel,8000*k*pixel,0,0,200,200);return c.getImageData(0,0,200,200).data};
   const was=see(),blank=was.map((v,i)=>was[i%4]),key=backdrop.key;backdrop.key='';backdropJob();const again=differ(was,see(),40);while(backdrop.parts.length)backdropJob()[1]();
   mapEdge=mapEdge.map(v=>v*1.3);backdropJob();
   return [key!==backdrop.key,backdrop.parts.length>1,differ(was,see(),40),differ(was,blank,40),bareMap(),again]});
  assert.deepEqual(r.slice(0,2),[true,true],'The small map starts over');
  assert.ok(r[2]<r[3]/3,'Only '+r[2]+' may differ, an empty map differs by '+r[3]);assert.equal(r[4],false);assert.equal(r[5],0,'A repaint of the same size');
 },
 async 'the small map of another city does not show for this one'({ev}){
  await ev(company);
  const n=await ev(()=>{state.paused=true;drawMap();finishMap();const el=$('backdrop'),c=el.getContext('2d');c.fillStyle='#f0f';c.fillRect(0,0,el.width,el.height);backdrop.city=99;backdrop.key='';backdropJob();const d=c.getImageData(0,0,el.width,el.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===255&&!d[i+1])n++;return n});
  assert.equal(n,0);
 },
 async 'a map that jumps far away has all of the screen at once'({ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=true;Object.assign(view,{k:.14,x:-900,y:0,auto:false});drawMap();finishMap();view.x+=1500/view.k;drawMap();const a=seeMap();return [covered(),differ(a,freshMap())]});
  assert.equal(r[0],true);assert.ok(r[1]<1e-4,String(r));
 },
 async 'side streets left out in a hurry come back when the map rests'({p,ev}){
  await ev(company);
  assert.ok(await ev(()=>{state.paused=true;hud();Object.assign(view,{k:.14,x:-900,y:0,auto:false});drawMap();finishMap();view.x+=420/view.k;drawMap(true);return [...painted.tiles.values()].some(t=>t.rough)}));
  await p.waitForFunction(()=>mapDone());
  assert.equal(await ev(()=>[...painted.tiles.values()].some(t=>t.rough)),false);
  const same=await ev(()=>differ(seeMap(),freshMap()));
  assert.ok(same<1e-4,same+' of the map is different');
 },
 async 'pins move with the map in one step'({p,ev}){
  await ev(company);
  await ev(()=>{state.zones=districts.map((_,i)=>i);for(const z of state.zones)state.ports[z]=4;initDemand();planCharging();state.paused=true;hud();view.auto=false;Object.assign(view,{k:.14,x:0,y:0});drawMap();
   window.moves=0;window.steps=0;new MutationObserver(l=>{moves+=l.length}).observe($('districts'),{attributes:true,subtree:true,attributeFilter:['style']});const draw=drawMap;drawMap=(...a)=>{steps++;return draw(...a)};
   // Where a station stands and where the ground under it is.
   window.apart=()=>Math.max(...state.zones.map(z=>[z,districts[z].hub]).filter(([,el])=>!el.hidden&&el.offsetParent).slice(0,40).map(([z,el])=>{const b=el.getBoundingClientRect(),m=$('map').getBoundingClientRect(),[x,y]=screen(...stops[chargers[z]].point);return Math.hypot(b.left+b.width/2-m.left-x-(el.homeX??=b.left+b.width/2-m.left-x),b.top+b.height/2-m.top-y-(el.homeY??=b.top+b.height/2-m.top-y))}));apart()});
  assert.ok(await ev(()=>districts.filter(z=>!z.hub.hidden).length)<45,'Stations off the screen rest');
  // The press and the first move go out together: a pause between them is a hold, which opens the district.
  await p.mouse.move(300,300);await Promise.all([p.mouse.down(),p.mouse.move(280,308)]);const gaps=[];
  for(let i=5;i<=34;i++){await p.mouse.move(300-5*i,300+2*i);await ev(()=>new Promise(requestAnimationFrame));gaps.push(await ev(()=>apart()))}
  const r=await ev(()=>[moves,steps]);await p.mouse.up();
  assert.ok(Math.max(...gaps)<1,'Pins drift '+Math.max(...gaps));assert.ok(r[1]>=15&&r[0]/r[1]<14,'Pins moved in '+r[1]+' steps: '+r[0]);
 },
 async 'a pinch and the cars draw once a frame'({p,ev}){
  await ev(company);
  const r=await ev(async()=>{state.paused=false;hud();view.auto=false;Object.assign(view,{k:.12,x:0,y:0});drawMap();await new Promise(d=>setTimeout(d,400));
   const el=$('map'),send=(type,id,x,y)=>el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,button:0}));el.setPointerCapture=()=>{};el.hasPointerCapture=()=>true;
   const map=drawMap,cars=drawTraffic;let maps=0,draws=0,frames=0;drawMap=(...a)=>{maps++;return map(...a)};drawTraffic=()=>{draws++;return cars()};
   send('pointerdown',11,150,300);send('pointerdown',12,240,300);const k=view.k;
   for(let i=1;i<=20;i++){for(let j=0;j<3;j++){send('pointermove',11,150-2*i-j/2,300);send('pointermove',12,240+2*i+j/2,300)}await new Promise(requestAnimationFrame);frames++}
   send('pointerup',11,0,0);send('pointerup',12,0,0);drawMap=map;drawTraffic=cars;return {maps:maps/frames,cars:draws/frames,grew:view.k/k}});
  assert.ok(r.maps<1.4&&r.cars<1.4,JSON.stringify(r));assert.ok(r.grew>1.7&&r.grew<2.1,JSON.stringify(r));
 },
 async 'fresh snow changes the map in pieces while the game runs'({ev}){
  await ev(company);
  const r=await ev(async()=>{const paint=paintNow,part=paintPart;let pieces=0,big=0;state.paused=false;let c=15;for(;;c+=15){state.clock=c;const before=snowCover();state.clock=c+15;if(!before&&snowCover())break}state.clock=c+14.7;painted=null;drawMap();finishMap();const was=mapTones();paintNow=(...a)=>{big+=tilesIn(a[0]).filter(([i,j])=>!tileOf(a[0],i,j)).length;return paint(...a)};paintPart=(...a)=>{pieces++;return part(...a)};
   const fits=()=>tilesIn(painted).every(([i,j])=>painted.tiles.get(i+','+j)?.look===lookOf(painted,i,j));for(let i=0;i<160&&(mapTones()===was||nextPicture||!fits());i++)await new Promise(d=>setTimeout(d,50));paintNow=paint;paintPart=part;return {pieces:pieces>8,big,done:mapTones()!==was&&fits()}});
  assert.deepEqual(r,{pieces:true,big:0,done:true});
 },
 async 'a paused map stops asking for frames, and a running one does not'({p,ev}){
  await ev(company);await ev(()=>{state.paused=false;hud()});assert.ok(await ev(frames,700)>8,'Running');
  await ev(()=>act('pause'));assert.equal(await ev(()=>state.paused),true);await p.waitForTimeout(1500);
  assert.equal(await ev(frames,1000),0,'Paused');
  await ev(()=>act('pause'));await p.waitForTimeout(400);assert.ok(await ev(frames,700)>8,'Running again');
  const a=await ev(()=>state.clock);await p.waitForTimeout(500);const b=await ev(()=>state.clock);assert.ok(b>a&&b-a<4,'Clock '+[a,b]);
 },
 async 'only tiles near the border draw it, and it looks the same'({ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=true;state.clock=360*8+120;state.zones=districts.map((_,i)=>i).slice(0,30);initDemand();const out={};
   const own=CanvasRenderingContext2D.prototype,stroke=own.stroke;let n=0;own.stroke=function(...a){if(this.strokeStyle===mapTone.edge&&this.canvas.id!=='traffic')n++;return stroke.apply(this,a)};
   try{
    // Around Downtown everything belongs to you.
    Object.assign(view,{k:.3,x:districts[0].x,y:districts[0].y,auto:false});freshMap();out.inside=n;n=0;
    const near=borderNear;out.off=[];
    for(const [k,z] of [[.05,0],[.14,29],[.14,20],[.3,29],[.3,25]]){const [l,t,r,b]=districts[z].bounds;Object.assign(view,{k,x:l,y:(t+b)/2});const mine=freshMap();borderNear=()=>serviceArea();out.off.push(differ(mine,freshMap(),2));borderNear=near}
    out.drawn=n;
   }finally{own.stroke=stroke}
   return out});
  assert.equal(r.inside,0,'Drawn '+r.inside+' times where no border is');assert.ok(r.drawn>0);assert.ok(r.off.every(v=>v<1e-4),String(r.off));
 },
 async 'pinching far out never paints or copies the whole map at once'({ev}){
  await ev(company);
  const r=await ev(async()=>{state.paused=true;state.clock=360*8+46;hud();Object.assign(view,{k:.2,x:0,y:0,auto:false});drawMap();finishMap();
   let n=0,most=0,bare=0;const paint=paintPart,image=CanvasRenderingContext2D.prototype.drawImage;paintPart=(...a)=>{n+=a[6]*a[7];return paint(...a)};CanvasRenderingContext2D.prototype.drawImage=function(...a){if(this.canvas.id!=='traffic')n+=a[0].width*a[0].height;return image.apply(this,a)};
   for(let i=0;i<50;i++){zoom(.96,200,300,true);await new Promise(requestAnimationFrame);most=Math.max(most,n);n=0;if(bareMap())bare++}
   paintPart=paint;CanvasRenderingContext2D.prototype.drawImage=image;return [most/(width*height*pixel*pixel),bare,view.k]});
  assert.ok(r[0]<.8,'One frame paints '+r[0].toFixed(2)+' screens');assert.equal(r[1],0);assert.ok(r[2]<.04);
 },
 async 'a flick lets the map coast to a stop, and a slow lift does not'({p,ev}){
  await ev(company);await ev(flicks);
  const far=async (...a)=>{const from=await ev((...a)=>flick(...a),a[0]);await p.waitForFunction(()=>!mapMove&&!mapQueued);return await ev(()=>view.x*view.k)-from};
  assert.ok(await far({})>100);for(const slow of [{rest:150},{step:.5}])assert.ok(Math.abs(await far(slow))<1,'A finger that is slow, or stopped first');
  // It only slows down, by whole pixels, and never past where it should end.
  const r=await ev(async()=>{flick({});const at=[];let x=view.x*view.k;while(mapMove){await new Promise(requestAnimationFrame);const now=view.x*view.k;at.push([now-x,performance.now()]);x=now}return at.filter((v,i)=>i&&v[0]<0).length});
  assert.equal(r,0,'Turned back');
  await ev(()=>{state.display.motion=true});assert.ok(Math.abs(await far({}))<1,'With Reduce motion');
 },
 async 'a touch stops a coasting map and does nothing else'({p,ev}){
  await ev(company);await ev(flicks);
  const r=await ev(async()=>{const el=$('map');flick({});for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);const going=!!mapMove;touch('pointerdown',200,1000);const x=view.x;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);const still=view.x===x;touch('pointerup',200,1060);districts[0].el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));const quiet=!sheet.open;
   touch('pointerdown',200,2000);touch('pointerup',200,2050);districts[0].el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));return {going,still,quiet,tap:sheet.open}});
  assert.deepEqual(r,{going:true,still:true,quiet:true,tap:true});
 },
 async 'pressing a button stops a coasting map, but two taps on the zoom still add up'({ev}){
  await ev(company);await ev(flicks);
  const r=await ev(async()=>{const press=el=>el.dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,bubbles:true})),step=()=>new Promise(requestAnimationFrame);
   flick({});await step();await step();const going=!!mapMove;press($('speed'));const x=view.x;await step();await step();const out=[going,!!mapMove,view.x===x];
   const plus=document.querySelector('[data-action=in]');view.k=.1;for(let i=0;i<2;i++){press(plus);plus.click();await step()}while(mapMove||mapQueued)await step();
   return [...out,+(view.k/.1).toFixed(3)]});
  assert.deepEqual(r.slice(0,3),[true,false,true]);assert.ok(Math.abs(r[3]-1.35**2)<.002,'Zoomed '+r[3]);
 },
 async 'a slow finger moves the map as far as it goes itself'({ev}){
  await ev(company);await ev(flicks);
  const r=await ev(async()=>{const from=view.x*view.k;touch('pointerdown',300,0);touch('pointermove',290,16);const x=view.x*view.k;for(let i=1;i<=60;i++){touch('pointermove',290-i*.3,16+16*i);await new Promise(requestAnimationFrame)}return view.x*view.k-x});
  assert.ok(Math.abs(r-18)<1,'Moved '+r);
 },
 async 'the zoom buttons and the wheel glide, and add up'({ev}){
  await ev(company);
  const r=await ev(async()=>{state.paused=true;hud();const go=async f=>{Object.assign(view,{k:.1,x:0,y:0,auto:false});drawMap();const seen=[];f();while(mapMove||mapQueued){await new Promise(requestAnimationFrame);seen.push(view.k)}return [new Set(seen).size,+(view.k/.1).toFixed(3),seen.every((k,i)=>!i||k>=seen[i-1])]};
   const wheel=(deltaY,ctrlKey=false)=>$('map').dispatchEvent(new WheelEvent('wheel',{deltaY,ctrlKey,clientX:200,clientY:300,cancelable:true}));
   const out={one:await go(()=>act('in')),two:await go(()=>{act('in');act('in')}),mouse:await go(()=>wheel(-100)),pad:await go(()=>wheel(-4)),pinch:await go(()=>wheel(-4,true))};
   state.display.motion=true;out.still=await go(()=>act('in'));return out});
  assert.ok(r.one[0]>4&&r.one[1]===1.35&&r.one[2],JSON.stringify(r));assert.ok(Math.abs(r.two[1]-1.35**2)<.002,JSON.stringify(r));assert.equal(r.mouse[1],+Math.exp(.17).toFixed(3));assert.ok(r.pad[1]<1.02&&r.pad[1]>1.005&&r.pinch[1]>1.03,JSON.stringify(r));assert.deepEqual(r.still.slice(0,2),[0,1.35]);
 },
 async 'cars and lines stay on their streets while the map moves'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=false;hud();view.auto=false;view.k=.14;view.x=view.y=0;drawMap();
   window.at=null;const keep=drawTraffic;drawTraffic=()=>{keep();at=[...screen(0,0),view.k]};
   // After each frame, compare where the streets show with where the cars were drawn.
   window.gaps=[];(function look(){requestAnimationFrame(look);setTimeout(()=>{if(!at)return;const m=new DOMMatrix($('streets').style.transform||'none');gaps.push(Math.max(Math.abs(m.e+m.a*painted.tx-at[0]),Math.abs(m.f+m.a*painted.ty-at[1]),200*Math.abs(m.a*painted.k/at[2]-1)))},0)})()});
  await p.mouse.move(60,450);await p.mouse.down();for(let i=0;i<70;i++){await p.mouse.move(60+110*(1-Math.cos(i/9)),450-70*Math.sin(i/11));await p.waitForTimeout(12)}await p.mouse.up();
  for(let i=0;i<14;i++){await p.mouse.wheel(0,i%5<3?-60:60);await p.waitForTimeout(25)}await p.waitForTimeout(200);
  const r=await ev(()=>({frames:gaps.length,wrong:gaps.filter(g=>g>.6).length,worst:Math.max(...gaps),moved:Math.hypot(view.x,view.y)}));
  assert.ok(r.frames>40&&r.moved>50,JSON.stringify(r));assert.equal(r.wrong,0,JSON.stringify(r));
 },
 async 'following a car to the edge of the map does not hang'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;state.paused=false;const c=fleet.find(c=>!c.waiting&&!c.power);selectedCar=c;following=true;const keep=position;position=(route,p)=>route===c.route?[9e4,9e4,0]:keep(route,p);ready=true;let n=0;const draw=drawTraffic;drawTraffic=()=>{if(++n>50)throw Error('Loop');draw()};renderTraffic();drawTraffic=draw;position=keep;following=false;selectedCar=null;return n});
  assert.ok(r>0&&r<5,String(r));
 },
 async 'a resting map wakes to a touch, a new view and a setting'({p,ev}){
  await ev(company);await ev(()=>{state.paused=true;hud();window.draws=0;const keep=drawTraffic;drawTraffic=()=>{draws++;keep()}});
  const rest=async()=>{await p.waitForTimeout(1200);await p.waitForFunction(()=>napping);await ev(()=>{draws=0})};
  await rest();assert.equal(await ev(()=>draws),0);
  await p.mouse.move(60,450);await p.mouse.down();await p.mouse.move(20,490,{steps:6});await p.waitForFunction(()=>draws>1);await p.mouse.up();
  await rest();await ev(()=>zoom(1.4));await p.waitForFunction(()=>draws>0);
  await rest();await ev(()=>{state.display.routes='Off';trafficDirty=true});await p.waitForFunction(()=>draws>0);
  await rest();await ev(()=>show('district',1));await p.waitForFunction(()=>draws>0);
  // A page that opens or closes lights its district at once, not at the next check.
  for(const go of ["show('district',2)","act('close')"]){await rest();assert.equal(await ev(go=>new Promise(done=>{if(go.includes('close'))sheet.addEventListener('close',()=>done(napping),{once:true});new Function(go)();if(!go.includes('close'))done(napping)}),go),0,go)}
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2];let failed=0;
 const check=async([name,run])=>{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 };
 // The one that counts frames runs last, as the others keep the computer busy.
 const list=Object.entries(checks).filter(([n])=>!only||n.includes(only)),counts=([n])=>n.includes('asking for frames')||n.includes('coast')||n.includes('glide');
 // A few at a time, so no page waits long for its turn to load.
 const rest=list.filter(c=>!counts(c));
 await Promise.all(Array.from({length:6},async()=>{while(rest.length)await check(rest.shift())}));
 for(const c of list.filter(counts))await check(c);
 await browser.close();if(failed)process.exit(1);console.log('Smooth map passed');
})();
