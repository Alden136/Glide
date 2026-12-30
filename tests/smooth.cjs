// Map repaints that draw only what is near, and a paused map that rests.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{state.balance=1e8;state.rides=5e5;state.milestone=99;state.rank=2;state.zones=[0,1,2,3,4,8];for(const z of state.zones)state.ports[z]=4;initDemand();planCharging();if(state.cars<8)deployCars(8-state.cars,1);state.clock=360*8+142;hud();recenter()};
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
   const el=$('street-names'),ctx=el.getContext('2d'),ink=ctx.getImageData(0,0,el.width,el.height).data.some(v=>v);
   view.x+=25/view.k;drawMap(true);
   const aligned=!!el.style.transform&&el.style.transform===$('streets').style.transform;
   view.k=.075;drawMap(true,true);
   return [ink,aligned,painted.key.endsWith('mixed'),fillsScreen(painted.ground)];
  });
  assert.deepEqual(r,[true,true,true,true]);
  await p.waitForFunction(()=>!nextPicture&&painted.key.endsWith(mapTones()));
  assert.ok(await ev(()=>$('street-names').style.transform===$('streets').style.transform&&fillsScreen(painted.ground)));
 },
 async 'cutting the map into squares loses no street'({ev}){
  const r=await ev(async()=>{const bad=[];for(const f of cityList.map(c=>c.files[0]).concat('region')){const data=await(await fetch('assets/'+f+'.json')).json(),cut=mapLayers(data);
   for(const id in data){const lines=s=>s.split('M').filter(Boolean).sort().join('M'),squares=cut[id];
    if(lines(data[id])!==lines(squares.map(s=>s.text).join('')))bad.push(f+' '+id);
    const wrong=squares.some(s=>{const n=s.text.match(/-?\d+/g).map(Number),x=n.filter((_,i)=>i%2===0),y=n.filter((_,i)=>i%2);const at=(f,a)=>a.reduce((p,v)=>f(p,v));return at(Math.min,x)!==s.box[0]||at(Math.min,y)!==s.box[1]||at(Math.max,x)!==s.box[2]||at(Math.max,y)!==s.box[3]});if(wrong)bad.push(f+' '+id+' box')}}return bad});
  assert.deepEqual(r,[]);
 },
 async 'the picture is the same as with every street drawn'({ev}){
  await ev(company);
  const r=await ev(()=>{ready=false;state.paused=true;const out=[],near=paintedGround,c=$('streets');
   const grab=(k,x,y,all)=>{paintedGround=all?()=>[-1e9,-1e9,1e9,1e9]:near;view.auto=false;view.k=k;view.x=x;view.y=y;painted=null;drawMap();return c.getContext('2d').getImageData(0,0,c.width,c.height).data};
   for(const v of [[.05,800,900],[.14,0,0],[.35,-1300,-300],[.2,-9000,3000]]){const a=grab(...v,true),b=grab(...v,false);let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>6)n++;out.push(n/a.length)}
   paintedGround=near;return out});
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
  const r=await ev(()=>{ready=false;state.display.labels=false;let blurs=0;const at=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');Object.defineProperty(road,'shadowBlur',{configurable:true,get(){return at.get.call(road)},set(v){if(v)blurs++;at.set.call(road,v)}});
   // Look across a long straight stretch of the border.
   const poly=serviceArea(),shape=districts[3].shape;view.auto=false;view.k=.14;const z=districts[3].bounds;view.x=(z[0]+z[2])/2;view.y=(z[1]+z[3])/2;painted=null;drawMap();delete road.shadowBlur;
   const c=$('streets'),d=road.getImageData(0,0,c.width,c.height).data;let bright=0,soft=0;for(let i=0;i<d.length;i+=4){const w=d[i]-d[i+2];if(d[i]>240&&w>180)bright++;else if(w>60)soft++}return {blurs,bright,soft}});
  assert.equal(r.blurs,0);assert.ok(r.bright>500&&r.soft>r.bright,JSON.stringify(r));
 },
 async 'new traffic and daylight colors are painted in pieces and then shown at once'({p,ev}){
  await ev(company);
  const r=await ev(async()=>{ready=false;state.paused=true;const c=$('streets'),read=()=>road.getImageData(0,0,c.width,c.height).data,frame=()=>new Promise(requestAnimationFrame);
   const differ=(a,b,limit=3)=>{let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>limit)n++;return n/a.length},at=h=>{state.clock=360*8+(h-9)*15+1};
   const out=[],whole=paintStreets;let pieces=0,most=0,big=0;
   paintStreets=(...a)=>{if(a[2])pieces++;else big++;return whole(...a)};
   for(const [k,x,y,from,to] of [[.05,800,900,12,17],[.14,0,0,17,18],[.35,-1300,-300,18,22]]){
    view.auto=false;Object.assign(view,{k,x,y});at(from);painted=null;drawMap();const old=read();at(to);pieces=big=0;most=0;let shown=0,half=0;
    drawMap(false,true);
    while(nextPicture){const was=pieces;await frame();most=Math.max(most,pieces-was);if(nextPicture&&pieces%9===4&&differ(old,read()))half++}
    const slow=read(),key=painted.key,made=pieces,inOne=big;painted=null;drawMap();const now=read();
    out.push({same:differ(slow,now,24),changed:differ(old,now),half,most,made,inOne,key:key===painted.key,lights:$('lights').hidden||lampsShown.startsWith(painted.key)})}
   paintStreets=whole;return out});
  for(const v of r){assert.ok(v.same<1e-4&&v.changed>.004,JSON.stringify(v));assert.equal(v.half,0,'Nothing half done');assert.ok(v.most<=2&&v.made>8,JSON.stringify(v));assert.equal(v.inOne,0);assert.ok(v.key&&v.lights,JSON.stringify(v))}
 },
 async 'moving the map or another change while colors are painted leaves the right picture'({ev}){
  await ev(company);
  const r=await ev(async()=>{ready=false;state.paused=true;const c=$('streets'),read=()=>road.getImageData(0,0,c.width,c.height).data,wait=ms=>new Promise(d=>setTimeout(d,ms)),at=h=>{state.clock=360*8+(h-9)*15+1};
   const settled=async()=>{await wait(150);while(nextPicture)await wait(30);const a=read(),key=painted.key,shift=c.style.transform;painted=null;drawMap();const b=read();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>24)n++;return [n/a.length<1e-4,key===painted.key,shift]};
   const begin=()=>{view.auto=false;Object.assign(view,{k:.14,x:0,y:0});at(12);painted=null;drawMap();at(17);drawMap(false,true)},out={};
   begin();await wait(80);view.x+=30/view.k;drawMap(true);out.drag=await settled();
   begin();await wait(80);view.x+=300;drawMap();out.jump=await settled();
   begin();await wait(80);at(18);out.later=await settled();
   begin();await wait(80);drawMap();out.asked=!!nextPicture;out.again=await settled();
   begin();await wait(80);state.zones.push(5);drawMap();out.bought=await settled();return out});
  assert.equal(r.asked,true,'Another look at the same map lets the picture finish');delete r.asked;
  for(const [name,v] of Object.entries(r))assert.deepEqual(v,[true,true,''],name);
 },
 async 'a moved or zoomed map turns sharp on the screen first, and is never blank'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+46;hud();view.auto=false;Object.assign(view,{k:.12,x:0,y:0});drawMap();
   window.wholes=0;window.blanks=0;window.early=[];window.shown=0;const paint=paintStreets,show=showPicture;
   paintStreets=(...a)=>{if(!a[2])wholes++;return paint(...a)};
   window.seeNow=()=>road.getImageData(Math.ceil(marginX*pixel),Math.ceil(marginY*pixel),Math.floor(width*pixel),Math.floor(height*pixel)).data;
   showPicture=(...a)=>{show(...a);shown++;if(a[1]||a[0].shift)early=[seeNow(),painted.key]};
   (function watch(){if(!fillsScreen(painted.ground))blanks++;requestAnimationFrame(watch)})()});
  const end=async name=>{await p.waitForFunction(()=>!nextPicture&&!$('streets').style.transform&&shown>1);
   const r=await ev(()=>{const count=b=>{let n=0;for(let i=0;i<b.length;i++)if(Math.abs(early[0][i]-b[i])>24)n++;return n/b.length};const out={first:count(seeNow()),key:early[1]===painted.key};out.wholes=wholes;painted=null;drawMap();out.fresh=count(seeNow());wholes=shown=0;return out});
   assert.ok(r.first<1e-4&&r.fresh<1e-4,name+JSON.stringify(r));assert.ok(r.key);assert.equal(r.wholes,0,name+' paints no whole map')};
  await p.mouse.move(200,430);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(200-12*i,430+5*i);await p.mouse.up();await end('Drag');
  for(let i=0;i<4;i++)await p.mouse.wheel(0,-60);await end('Zoom in');
  await p.mouse.wheel(0,60);await end('Zoom out');
  await ev(()=>act('in'));await end('Button');
  assert.equal(await ev(()=>blanks),0,'Never blank');
 },
 async 'long swipes keep the painted streets and add only the new ground'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+46;hud();view.auto=false;Object.assign(view,{k:.14,x:-900,y:0});drawMap();
   window.wholes=0;window.blanks=0;window.area=0;const paint=paintStreets,piece=paintPiece;let resting=false;
   // A map that rests puts its colors right. How far that gets depends on the
   // pause between swipes, so it is counted apart from the new ground.
   paintPiece=(p,...a)=>{resting=nextPicture===p&&!p.shift;const out=piece(p,...a);resting=false;return out};
   paintStreets=(...a)=>{if(a[2]){const {width:w,height:h}=a[0].canvas;if(!resting)area+=w*h}else wholes++;return paint(...a)};
   window.seeNow=()=>road.getImageData(0,0,$('streets').width,$('streets').height).data;
   const draw=drawMap;drawMap=(...a)=>{draw(...a);if(!fillsScreen(painted.ground))blanks++}});
  let far=0;
  for(const [dx,dy] of [[-1,.3],[-1,0],[-1,-.4],[.2,1]]){
   await p.mouse.move(195-dx*130,320-dy*130);await p.mouse.down();for(let i=1;i<=13;i++){await p.mouse.move(195-dx*130+dx*20*i,320-dy*130+dy*20*i);await p.waitForTimeout(10)}await p.mouse.up();far+=260*Math.hypot(dx,dy);await p.waitForTimeout(60)}
  await p.waitForFunction(()=>!nextPicture&&!$('streets').style.transform&&painted.key.endsWith(mapTones()));
  const r=await ev(()=>{const a=seeNow(),whole=$('streets').width*$('streets').height,out={wholes,blanks,painted:+(area/whole).toFixed(2),key:painted.key};painted=null;drawMap();const b=seeNow();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>24)n++;out.same=n/a.length;out.key=out.key===painted.key;return out});
  assert.equal(r.wholes,0,JSON.stringify(r));assert.equal(r.blanks,0);assert.ok(r.same<1e-4&&r.key,JSON.stringify(r));assert.ok(r.painted>.5&&r.painted<2,'Painted '+r.painted+' maps for '+Math.round(far)+' pixels');
 },
 async 'colors that change during a drag wait for the map to rest'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+15;hud();view.auto=false;Object.assign(view,{k:.14,x:-900,y:0});drawMap();
   window.wholes=0;window.blanks=0;const paint=paintStreets,draw=drawMap;paintStreets=(...a)=>{if(!a[2])wholes++;return paint(...a)};
   drawMap=(...a)=>{draw(...a);if(!fillsScreen(painted.ground))blanks++};
   window.seeNow=()=>road.getImageData(0,0,$('streets').width,$('streets').height).data;window.first=mapTones()});
  for(let s=0;s<3;s++){
   await p.mouse.move(320,300);await p.mouse.down();
   for(let i=1;i<=13;i++){await p.mouse.move(320-20*i,300+4*i);await p.waitForTimeout(10);if(s===0&&i===3)await ev(()=>{state.clock=360*8+140;hud()})}
   await p.mouse.up();await p.waitForTimeout(30)}
  await p.waitForFunction(()=>!nextPicture&&!$('streets').style.transform&&painted.key.endsWith(mapTones()));
  const r=await ev(()=>{const a=seeNow(),out={wholes,blanks,changed:first!==mapTones()};painted=null;drawMap();const b=seeNow();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>24)n++;out.same=n/a.length;return out});
  assert.ok(r.changed);assert.equal(r.wholes,0,JSON.stringify(r));assert.equal(r.blanks,0);assert.ok(r.same<1e-4,JSON.stringify(r));
 },
 async 'a drag right after a zoom goes on with the unfinished picture'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;state.clock=360*8+15;hud();view.auto=false;Object.assign(view,{k:.2,x:-500,y:0});drawMap();
   window.wholes=0;window.blanks=0;window.partly=0;const paint=paintStreets,draw=drawMap,show=showPicture;paintStreets=(...a)=>{if(!a[2])wholes++;return paint(...a)};
   showPicture=(...a)=>{if(a[1])partly++;return show(...a)};drawMap=(...a)=>{draw(...a);if(!fillsScreen(painted.ground))blanks++};
   window.seeNow=()=>road.getImageData(0,0,$('streets').width,$('streets').height).data});
  for(const r of [.6,1.5]){
   const n=await ev(r=>{const n=partly;zoom(r);return n},r);await p.waitForFunction(n=>partly>n,n);
   await p.mouse.move(330,300);await p.mouse.down();for(let i=1;i<=14;i++){await p.mouse.move(330-20*i,300+3*i);await p.waitForTimeout(8)}await p.mouse.up();
   await p.waitForFunction(()=>!nextPicture&&!$('streets').style.transform&&painted.key.endsWith(mapTones()))}
  const r=await ev(()=>{const a=seeNow(),out={wholes,blanks};painted=null;drawMap();const b=seeNow();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>24)n++;out.same=n/a.length;return out});
  assert.equal(r.wholes,0,JSON.stringify(r));assert.equal(r.blanks,0);assert.ok(r.same<1e-4,JSON.stringify(r));
 },
 async 'a refresh between two finger moves never paints the whole map'({p,ev}){
  await ev(company);
  const r=await ev(()=>{state.paused=true;hud();view.auto=false;state.clock=360*8+15;hud();Object.assign(view,{k:.14,x:-900,y:0});drawMap();state.clock=360*8+140;let wholes=0;const paint=paintStreets;paintStreets=(...a)=>{if(!a[2])wholes++;return paint(...a)};
   drawMap(true);view.x+=(marginX+20)/view.k;drawMap(false,true);paintStreets=paint;return [wholes,fillsScreen(painted.ground)]});
  assert.deepEqual(r,[0,true]);
 },
 async 'side streets left out in a hurry come back when the map rests'({p,ev}){
  await ev(company);
  await ev(()=>{state.paused=true;hud();view.auto=false;Object.assign(view,{k:.14,x:-900,y:0});drawMap();view.x+=(marginX+20)/view.k;drawMap(true)});
  assert.ok(await ev(()=>painted.key.endsWith('mixed')));
  // The finger is still down, but does not move.
  await p.waitForFunction(()=>{if(nextPicture)return false;drawMap(true);return true},null,{polling:'raf'});
  await p.waitForFunction(()=>!nextPicture&&!$('streets').style.transform&&painted.key.endsWith(mapTones()));
  const same=await ev(()=>{const see=()=>road.getImageData(0,0,$('streets').width,$('streets').height).data,a=see();painted=null;drawMap();const b=see();let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>24)n++;return n/a.length});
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
 async 'the hour changes the map in pieces while the game runs'({ev}){
  await ev(company);
  const r=await ev(async()=>{const whole=paintStreets;let pieces=0,big=0;paintStreets=(...a)=>{a[2]?pieces++:big++;return whole(...a)};state.paused=false;state.clock=360*8+134.7;painted=null;drawMap();const was=painted.key;for(let i=0;i<160&&(painted.key===was||nextPicture);i++)await new Promise(d=>setTimeout(d,50));paintStreets=whole;return {at:Math.floor(state.clock%360/45),pieces:pieces>8,big:big-1,done:painted.key!==was&&painted.key.endsWith(mapTones())}});
  assert.deepEqual(r,{at:3,pieces:true,big:0,done:true});
 },
 async 'a paused map stops asking for frames, and a running one does not'({p,ev}){
  await ev(company);await ev(()=>{state.paused=false;hud()});assert.ok(await ev(frames,700)>8,'Running');
  await ev(()=>act('pause'));assert.equal(await ev(()=>state.paused),true);await p.waitForTimeout(1500);
  assert.equal(await ev(frames,1000),0,'Paused');
  await ev(()=>act('pause'));await p.waitForTimeout(400);assert.ok(await ev(frames,700)>8,'Running again');
  const a=await ev(()=>state.clock);await p.waitForTimeout(500);const b=await ev(()=>state.clock);assert.ok(b>a&&b-a<4,'Clock '+[a,b]);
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
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
   if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
   await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
   await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[])}
  catch(e){failed++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await p.close();
 };
 // The one that counts frames runs last, as the others keep the computer busy.
 const list=Object.entries(checks).filter(([n])=>!only||n.includes(only)),counts=([n])=>n.includes('asking for frames');
 await Promise.all(list.filter(c=>!counts(c)).map(check));
 for(const c of list.filter(counts))await check(c);
 await browser.close();if(failed)process.exit(1);console.log('Smooth map passed');
})();
