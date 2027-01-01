const $ = id=>document.getElementById(id);
const icon = name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+drawings[name]+'</svg>';
const carImage=(t,skin)=>{const img=new Image();img.onload=()=>{sprites=[];trafficDirty=true};img.src=topCar(t,skin);return img};
const vehicles=paints.map((skin,t)=>carImage(t,skin));
let spriteKey='',sprites=[],trafficDirty=true,selectedCar=null,following=false;
const lastVisible=new Set();
function fleetLimit(k){
 const limit=state.display.limit;
 if(limit==='All')return Infinity;
 if(limit==='Auto')return k<.085?10:k<.20?20:40;
 return Number(limit);
}
const view={x:0,y:0,k:.18,auto:true};
// The farthest any district reaches, with room for its outline.
let reachBox=[0,0,0,0];
let overviewScale=.029,width,height,pixel,midY,fit,available,traffic,layers,districts;
let coverageKey='',coveragePath,coverageLoops=[];
function serviceArea(){
 const key=state.zones.join(',');
 if(key===coverageKey)return coveragePath;
 coverageKey=key;
 coverageLoops=[];
 return coveragePath=traceArea(districts,state.zones,coverageLoops);
}
// The stretches of your border that come near a box, or null. Its glow is many
// lines deep, so most tiles save more than half of their time.
function borderNear(box){
 serviceArea();
 const path=new Path2D();let any=false;
 for(const loop of coverageLoops){
   const n=loop.length,near=loop.map(([x,y],i)=>{const [u,v]=loop[(i+1)%n];return touching(box,[Math.min(x,u),Math.min(y,v),Math.max(x,u),Math.max(y,v)])}),gap=near.indexOf(false);
   if(!near.includes(true))continue;
   any=true;
   // Go around once, from a stretch that is far away if there is one.
   for(let s=0,on=false;s<n;s++){
     const i=(gap+1+s)%n;
     if(near[i]){if(!on)path.moveTo(...loop[i]);path.lineTo(...loop[(i+1)%n])}
     on=near[i];
   }
   if(gap<0)path.closePath();
 }
 return any?path:null;
}
function traceArea(districts,ids,loops=[]){
 // District rings have matching vertices and winding. Shared roads occur
 // twice in opposite directions, so cancel them before drawing the outline.
 const edges=new Map();
 for(const id of ids){
   const ring=districts[id].shape;
   let a=ring.at(-1);
   for(const b of ring){
     if(!edges.delete(b+'|'+a))edges.set(a+'|'+b,[a,b]);
     a=b;
   }
 }
 // Trace the remaining loops, including any enclosed unowned districts.
 const next=new Map();
 for(const [a,b] of edges.values()){
   if(!next.has(String(a)))next.set(String(a),[]);
   next.get(String(a)).push(b);
 }
 const path=new Path2D();
 while(next.size){
   const start=next.keys().next().value;
   let vertex=start;
   const loop=[start.split(',').map(Number)];loops.push(loop);
   path.moveTo(...loop[0]);
   do{
     const exits=next.get(vertex);
     const point=exits.pop();
     if(!exits.length)next.delete(vertex);
     path.lineTo(...point);
     vertex=String(point);
     if(vertex!==start)loop.push(point);
   }while(vertex!==start);
   path.closePath();
 }
 return path;
}
// Denver map coordinates are local meters. The shoelace formula gives
// each street-bounded polygon's area independently of screen zoom.
function squareMiles(ring){
 let twiceArea=0,prev=ring.at(-1);
 for(const point of ring){
   twiceArea+=prev[0]*point[1]-prev[1]*point[0];
   prev=point;
 }
 return Math.abs(twiceArea)/(2*1609.344**2);
}
// Each layer is cut into squares, so a repaint only draws the streets near the
// view. A line belongs to the square its middle is in, and is never split.
const squareSize=1000;
function cutLayer(text){
 const squares=new Map();
 for(let i=text.indexOf('M');i>=0;){
   let end=text.indexOf('M',i+1);if(end<0)end=text.length;
   const box=[Infinity,Infinity,-Infinity,-Infinity];
   for(let j=i+1,axis=0,n=0,sign=1,digits=false;j<=end;j++){
     const code=j<end?text.charCodeAt(j):32;
     if(code>47&&code<58){n=n*10+code-48;digits=true;continue}
     if(digits){n*=sign;if(n<box[axis])box[axis]=n;if(n>box[axis+2])box[axis+2]=n;axis^=1;n=0;sign=1;digits=false}
     if(code===45)sign=-1;
   }
   const key=Math.floor((box[0]+box[2])/2/squareSize)*1e4+Math.floor((box[1]+box[3])/2/squareSize),s=squares.get(key);
   if(!s)squares.set(key,{box,text:text.slice(i,end)});
   else{
     s.text+=text.slice(i,end);
     for(const a of [0,1]){s.box[a]=Math.min(s.box[a],box[a]);s.box[a+2]=Math.max(s.box[a+2],box[a+2])}
   }
   i=end<text.length?end:-1;
 }
 return [...squares.values()];
}
const mapLayers=data=>Object.fromEntries(Object.entries(data).map(([k,v])=>[k,cutLayer(v)]));
const touching=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
// The part of a layer inside a box, and near one of a few areas if given.
function nearPath(layer,box,areas){
 const path=new Path2D();
 for(const s of layer)if(touching(s.box,box)&&(!areas||areas.some(a=>touching(s.box,a)))){
   if(!s.path){s.path=new Path2D(s.text);s.text=''}
   path.addPath(s.path);
 }
 return path;
}
async function prepareMap(data,zones,rest){
 const pins=[],reachBox=[0,0,0,0],layers={};
 for(const [k,v] of Object.entries(data)){layers[k]=cutLayer(v);await rest()}
 for(const [id,z] of zones.entries()){
   z.area=squareMiles(z.shape);
   const {left,top,right,bottom}=boxOf(z.shape);z.bounds=[left,top,right,bottom];
   for(const [x,y] of z.shape)[x-300,y-300,x+300,y+300].forEach((v,i)=>{reachBox[i]=i<2?Math.min(reachBox[i],v):Math.max(reachBox[i],v)});
   z.outline=new Path2D();
   z.shape.forEach(pt=>z.outline.lineTo(...pt));z.outline.closePath();
   z.hub=document.createElement('button');
   z.hub.className='hub';z.hub.dataset.action='district-'+id;
   z.hub.setAttribute('aria-label',z.name+' charging station');
   z.hub.hidden=true;
   z.depot=document.createElement('button');
   z.depot.className='garage';z.depot.dataset.action='depotmap-'+id;
   z.depot.hidden=true;
   z.ad=document.createElement('button');
   z.ad.className='ad-pin';z.ad.dataset.action='adpin-'+id;z.ad.hidden=true;
   let el=document.createElement('button');
   el.className='marker'; el.dataset.zone=id;
   z.el=el;pins.push(z.hub,z.depot,z.ad,el);
 }
 const pin=document.createElement('button');
 pin.id='missed-pin';pin.hidden=true;pins.push(pin);
 return {layers,reachBox,pins};
}
const screen=(x,y)=>[width/2+(x-view.x)*view.k,midY+(y-view.y)*view.k];
function repaintMap(){
 if(!painted)return;
 painted=null;spriteKey='';drawMap();
}
function resize(){
 painted=null;
 width=$('map').clientWidth;height=$('map').clientHeight;
 pixel=Math.min(devicePixelRatio,state.display.performance?1.25:2.5);
 sizeTiles();
 $('traffic').width=width*pixel;$('traffic').height=height*pixel;
 traffic=$('traffic').getContext('2d');
 // The open part lies between the top bar and the dashboard.
 const top=$('time').getBoundingClientRect().bottom+4;
 available=document.querySelector('.readout').getBoundingClientRect().top-top-(height>500?14:4);
 midY=top+available*.5;
 fit=Math.min(width/3670,available/3700,.26);
 if(view.auto)recenter();else if(!lookAgain())drawMap();
}
// What shows this city, or every city on the shared map.
function frameOf(all){
 let points=state.zones.flatMap(i=>districts[i].shape);
 let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 if(all)for(const n of metroCities)if(inFrame(n)){const [l,t,r,b]=n.box;xs.push(l,r);ys.push(t,b)}
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const behind=besidePanel(),keys=all&&width<600?width-$('metro').parentElement.offsetLeft:0; // clear of the map buttons
 const k=Math.min(fit,(width-behind-keys)*(keys?.94:.83)/(r-l),available*.81/(b-t));
 return {k,x:(l+r)/2+(behind+keys)/2/k,y:(t+b)/2};
}
function recenter(){
 following=false;
 Object.assign(view,frameOf(metroOn()),{auto:true});overviewScale=view.k;
 drawMap();
}
// On the shared map, look at the city you are in.
function lookHome(){
 following=false;
 Object.assign(view,frameOf(false),{auto:false});
 drawMap();
}
// A new district must not change the zoom. Slide only if it is out of sight.
function keepView(z){
 if(view.auto&&metroOn()){drawMap();return} // every city is in sight already
 view.auto=false;
 if(!following){
   const {left,right,top,bottom}=boxOf(districts[z].shape);
   const slide=(a,b,low,high)=>(a+b)/2>low&&(a+b)/2<high?0:b-a>high-low?(a+b-low-high)/2:a<low?a-low:b-high;
   const [x1,y1]=screen(left,top),[x2,y2]=screen(right,bottom);
   view.x+=slide(x1,x2,12,width-12)/view.k;
   view.y+=slide(y1,y2,midY-available/2,midY+available/2)/view.k;
 }
 drawMap();
}
// Only the main roads, for ground that has to show at once.
let rough=false;
function drawStreetLayers(k,line,fill,ground,set=layers){
 const at=id=>nearPath(set[id],ground),bare=rough||farOut(k);
   const a=Math.max(.65,Math.min(1.75,(k/.16)**.6));
   const own=streetTone(),water=frost(own.water,.1);
   if(!bare)fill(at('block'),frost(own.block,.25));if(set.desert)fill(at('desert'),frost(own.desert,.33));fill(at('green'),frost(own.green,.33));fill(at('water'),water);
   line(at('rail'),own.rail,.86*a);
   if(!bare)line(at('creek'),water,3.7*a);line(at('river'),water,9*a);
   ['0','1','2','3','4','5','6'].forEach((id,i)=>{
     if(i<2&&bare)return;
     const path=at(id);
   if(i>3)line(path,own.casing,[0,0,0,0,3,4.4,4.8][i]*a);
     line(path,own.streets[i],[1.32,1.9,2.3,2.8,1.7,3.2,3.3][i]*a);
   });
   return a;
}
const borderGlow=[[22,.016],[17,.019],[13,.028],[10.4,.046],[8.4,.069],[6.8,.091],[5.4,.1],[4.2,.09],[3.5,.4]];
// Pale dust instead of cool gray, by day.
const sunBaked=()=>['desert','valley'].includes(city().climate);
// The plain streets of the Taxi scheme, or those of the chosen one.
const plainStreets=()=>({ground:darkMap()?'#0e1315':duskMap()?'#191617':sunBaked()?'#1b1714':'#13181a',water:darkMap()?'#1a3645':'#24495a',
 block:darkMap()?'#141a1d':duskMap()?'#211f20':sunBaked()?'#241f1b':'#1a2022',desert:darkMap()?'#231e18':duskMap()?'#35281e':'#3a2d21',
 green:darkMap()?'#172622':'#1e3029',rail:'#232a2c',casing:'#0d1112',
 streets:darkMap()?['#232b2f','#2c3539','#384347','#414c50','#4a565b','#626f74','#717f85']:duskMap()?['#322f2d','#3e3a37','#4e4843','#59524c','#675e56','#8a7d70','#9c8e7f']:sunBaked()?['#36302b','#433b34','#544a41','#60554a','#6e6257','#8f806f','#a2927f']:['#2b3335','#353f41','#434e51','#4c585b','#58656a','#77868b','#8a999e']});
function streetTone(){
 if(!mapTone.ground)return plainStreets();
 // Warm dust lies over a desert city by day.
 return sunBaked()&&!darkMap()&&!duskMap()?{...mapTone,ground:blend(mapTone.ground,'#b0683a',.2),block:blend(mapTone.block,'#b0683a',.2)}:mapTone;
}
const groundColor=()=>frost(streetTone().ground,.25);
// Streets end somewhere. Let the last stretch fade instead of stopping short.
function fadeEdges(c,k,half,vertical,{north,east,south,west}){
 const far=4e5,depth=Math.min(2600,160/k),solid=groundColor();
 for(const side of [-1,1]){
   const reach=Math.max(half,(vertical?side>0?south:north:side>0?east:west)||0),from=side*reach,to=side*(reach-depth);
   const shade=vertical?c.createLinearGradient(0,from,0,to):c.createLinearGradient(from,0,to,0);
   shade.addColorStop(0,solid);shade.addColorStop(1,solid+'00');
   c.fillStyle=shade;
   if(vertical)c.fillRect(-far,Math.min(to,side*far),2*far,far-reach+depth);
   else c.fillRect(Math.min(to,side*far),-far,far-reach+depth,2*far);
 }
}
// Fit the purchase preview independently of the live map and camera.
function drawDistrictPreview(canvas,z){
 const w=360,h=210,c=canvas.getContext('2d');
 const xs=z.shape.map(p=>p[0]),ys=z.shape.map(p=>p[1]);
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const k=Math.min((w-48)/(r-l),(h-40)/(b-t));
 c.scale(canvas.width/w,canvas.height/h);
 c.fillStyle=groundColor();c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(k,k);c.translate(-(l+r)/2,-(t+b)/2);
 c.lineJoin=c.lineCap='round';
 function line(path,color,size){c.strokeStyle=color;c.lineWidth=size/k;c.stroke(path)}
 function fill(path,color){c.fillStyle=color;c.fill(path,'evenodd')}
 const x=(l+r)/2,y=(t+b)/2,reach=[w/2/k+14/k,h/2/k+14/k];
 drawStreetLayers(k,line,fill,[x-reach[0],y-reach[1],x+reach[0],y+reach[1]]);
 const owned=serviceArea();
 fill(owned,mapTone.go+'20');
 c.setLineDash([6/k,5/k]);line(owned,mapTone.go,1.8);c.setLineDash([]);
 fill(z.outline,mapTone.edge+'40');
 line(z.outline,mapTone.halo+'c9',5);
 line(z.outline,mapTone.edge,2.6);
}
// Stations disappear once the map is too small to hold them.
const hubShown=z=>!fewLabels()&&!!state.ports[z]&&!!stops.length&&!(metroOn()&&view.k<.025)&&!(view.k<.045&&state.zones.length>4)&&uncrowded(z,view.k);
// Whether the map goes on past the edge of its city, here or close by.
function pastEdge(tx,ty,k,portrait,corridor){
 const [own,tall]=cityFrames[portrait?0:1],{north,south,east}=city(),room=view.auto?0:tileRoom+tileSpan;
 return sameState(cityList[0])&&((-room-tx)/k<-own||(width+room-tx)/k>(!portrait&&east||own)||corridor&&((-room-ty)/k<-(north||tall)||(height+room-ty)/k>(south||tall)));
}
// Pins this far off the screen rest. The others may slide into sight.
const pinRoom=130;
// Pins ride along in one group. `ride` is how far it has moved since `pinsAt`,
// so a pin that stands still on the ground keeps its place in the group.
let pinsAt=null,pinsSeen=null,ride=[0,0];
function putPin(el,x,y,w,h){
 const spot=[x-ride[0],y-ride[1],w,h].map(v=>v==null?'':v.toFixed(2)+'px');
 for(const [i,key] of ['left','top','width','height'].entries())if(spot[i]&&el['at'+key]!==spot[i])el.style[key]=el['at'+key]=spot[i];
}
const pinSpot=el=>[parseFloat(el.style.left)+ride[0],parseFloat(el.style.top)+ride[1]];
function awayFrom(point){
 const [x,y]=screen(...point);
 return x<-pinRoom||y<-pinRoom||x>width+pinRoom||y>height+pinRoom;
}
// Fingers report several moves for each frame. One look at the map will do.
// `mapMove` moves the map by itself, until it returns false.
let mapQueued=0,mapMove=null;
function queueMap(gently){
 if(!mapQueued)requestAnimationFrame(t=>{
   const gently=mapQueued>1,on=mapMove?.(t);
   mapQueued=0;if(!on)mapMove=null;
   drawMap(true,gently);
   if(on)queueMap(gently);
 });
 mapQueued=Math.max(mapQueued,gently?2:1);
}
const stillMap=()=>state.display.motion||stillPhone();
// After a flick the map goes on for a while and slows down, `vx` and `vy` in
// pixels a millisecond.
const coastTime=325,topSpeed=3.2;
function coast(vx,vy){
 const fast=Math.hypot(vx,vy),cut=Math.min(1,topSpeed/fast)*coastTime/view.k,{k}=view;
 if(!(fast>.12)||stillMap())return;
 let from=0,done=0;
 mapMove=t=>{
   from||=t-16;
   if(view.k!==k)return false;
   const now=1-Math.exp((from-t)/coastTime),step=now-done;done=now;
   view.x-=vx*cut*step+slip[0]/k;view.y-=vy*cut*step+slip[1]/k;slip=[0,0];
   return (1-now)*fast*coastTime>.5;
 };
 queueMap();
}
// Buttons and wheels zoom in one gliding move. More of them on the way add up.
let zoomGoal=null;
function glideZoom(r,x=width/2,y=midY){
 if(stillMap()){zoom(r,x,y);return}
 const to=(zoomGoal&&mapMove===zoomGoal.move?zoomGoal.to:view.k)*r;let last=0;
 const move=t=>{
   const left=Math.log(zoomGoal.to/view.k),k=view.k;last||=t-16;
   const near=Math.abs(left)<.002;zoom(near?Math.exp(left):Math.exp(left*(1-Math.exp((last-t)/70))),x,y,true);last=t;
   return !near&&view.k!==k;
 };
 zoomGoal={to:Math.max(minZoom(),Math.min(.54,to)),move};mapMove=move;queueMap(true);
}
// What the last step added to the way of the finger to land on whole pixels.
let slip=[0,0],movedFrom=null;
function drawMap(preview=false,gently=false){
 paintScheme();
 trafficDirty=true;wakeMap();
 const portrait=height/width>1.25;
 const corridor=airportOpen(),colfax=intercityOpen();
 const express=[];
 if(colfax)express.push({points:crossings[0].out.points,name:metroOn()?'':cityList[city().express.to].name+' · Colfax express',align:city().express.align});
 if(corridor)express.push({points:airportRoads[0][1],name:'DEN · Terminal East',align:'right'});
 const extentX=corridor?Math.max(49000,width*130):colfax?Math.max(15000,width*40):portrait?8500:11500,extentY=corridor?Math.max(50000,height*130):portrait?15500:9000;
 // Opposite edges can differ: districts and other cities add to one side.
 const edge=[Math.min(-extentX,reachBox[0],portrait?0:-(city().west||0)),Math.min(-extentY,reachBox[1],-(city().north||0)),Math.max(extentX,Math.min(reachBox[2],city().east||1/0),portrait?0:city().east||0),Math.max(extentY,reachBox[3],city().south||0)];
 const ground=groundBeyond();
 for(const n of ground){
   const [w,h]=cityFrames[portrait?0:1];
   edge[0]=Math.min(edge[0],n.dx-w);edge[1]=Math.min(edge[1],n.dy-(!portrait&&n.city.north||h));
   edge[2]=Math.max(edge[2],n.dx+(!portrait&&n.city.east||w),n.box[2]+300);edge[3]=Math.max(edge[3],n.dy+(!portrait&&n.city.south||h),n.box[3]+300);
 }
 mapEdge=edge;
 const k=view.k=Math.max(view.k,Math.min(overviewScale,Math.max(width/(edge[2]-edge[0]),height/(edge[3]-edge[1]))));
 const detail=Math.min(1,Math.max(.42,k/.105));
 const cy=height/2-midY;
 // Keep the view inside the map, or centered when it all fits.
 const keep=(v,low,high,half)=>high-low<2*half?(low+high)/2:Math.max(low+half,Math.min(high-half,v));
 if(!view.auto){
 view.x=keep(view.x,edge[0],edge[2],width/(2*k));
 // Behind a page over the lower half, the map may end.
 const under=sheet.open&&lowPanel(menu)&&!besidePanel()?height-sheet.getBoundingClientRect().top:0;
 view.y=keep(view.y+cy/k,edge[1],edge[3]+under/k,height/(2*k))-cy/k;
 }
 let [tx,ty]=screen(0,0);
 if(pastEdge(tx,ty,k,portrait,corridor))loadRegion();
 const place=[corridor,colfax,metroOn(),state.display.labels,state.zones.join(','),...ground.map(n=>n.key)].join('|'),base=[city().id,k,place].join('|');
 const known=painted?.base===base;
 tonesNow=mapTones();clearTimeout(settleMap);slip=[0,0];
 if(known&&(preview||gently)&&!view.auto){
   // By whole pixels of the screen, the streets stay sharp as they move.
   const [x,y]=[[painted.tx,tx],[painted.ty,ty]].map(([from,to])=>from+Math.round((to-from)*devicePixelRatio)/devicePixelRatio);
   if(Math.hypot(x-tx,y-ty)>1e-6){view.x=(width/2-x)/k;view.y=(midY-y)/k;slip=[x-tx,y-ty]}
   tx=x;ty=y;
 }
 if(preview){
   const now=performance.now(),was=movedFrom?.k===k&&now-movedAt<80?movedFrom:null;
   speed=was?[tx-was.tx,ty-was.ty]:[0,0];movedAt=now;movedFrom={tx,ty,k};
 }
 const begin=()=>({base,place,k,ground,express,portrait,detail,tiles:new Map(),about:new Map(),...(known?{tx:painted.tx,ty:painted.ty}:{tx,ty})});
 const drop=()=>{if(nextPicture)for(const t of nextPicture.tiles.values())dropTile(t);nextPicture=null};
 let shown=false;
 if(!known&&(!painted||!preview&&!gently)){
   // Another map, or the same one from elsewhere.
   drop();const picture=begin();paintNow(picture);showPicture(picture);shown=true;
 }else{
   slideMap();
   if(known){
     if(nextPicture&&nextPicture.base!==base)drop();
     if(preview)keepUp();else if(!gently)paintNow(painted);
     const old=tilesIn(painted).some(([i,j])=>{const t=painted.tiles.get(i+','+j);return t&&t.look!==lookOf(painted,i,j)});
     // New colors wait until the map rests, and then show all at once.
     if(!old)drop();else if(preview)settleMap=setTimeout(()=>drawMap(false,true),90);else nextPicture??=begin();
     tidyTiles();
   }else{
     // The old picture is scaled for now. A new one starts when the map rests,
     // or when the old one has become too small or too coarse.
     const off=picture=>Math.abs(Math.log(k/picture.k))>.5;
     if(preview)settleMap=setTimeout(()=>drawMap(false,true),90);
     if(nextPicture?.base!==base&&(!preview||(off(painted)||!covered())&&(!nextPicture||nextPicture.place!==place||off(nextPicture)))){drop();nextPicture=begin()}
   }
 }
 if(shown||preview)$('receipts').replaceChildren();
 keepPainting();
 // Names and pins ride along in one piece until the map has moved some way.
 const same=pinsAt&&!view.auto&&(preview||gently)&&pinsAt.k===k&&pinsAt.place===place;
 if(!same)pinsAt=view.auto?null:{tx,ty,k,place};
 ride=pinsAt?[tx-pinsAt.tx,ty-pinsAt.ty]:[0,0];
 $('districts').style.transform=ride[0]||ride[1]?'translate('+ride[0]+'px,'+ride[1]+'px)':'';
 if(same&&preview&&Math.hypot(tx-pinsSeen[0],ty-pinsSeen[1])<pinRoom-50){if(ready)drawTraffic();return}
 pinsSeen=[tx,ty];
 spaceBuildings();
 const boxes=placeMetroLabels(),beyond=[];
 for(const [i,z] of districts.entries()){
   // Keep the four nearest labels within their districts on narrow phones.
   const phone=width<700 && view.k<=fit*1.15 && state.zones.length===1;
   const anchors=city().labelAnchors;
   let [x,y]=screen(...(phone && anchors[i] ? anchors[i] : [z.x,z.y]));
   z.hub.hidden=!hubShown(i)||awayFrom(stops[chargers[i]].point);
   const beside=placeGarage(z,i,k);
   if(!z.hub.hidden)placeStation(z,i,k,beside);
   const open=state.zones.includes(i);
   const text=i===0?cityName():z.name;
   const w=i===0?homeWidth():(width<=700?7.4:9.5)*text.length/2;
   const compact=k<.082;
   if(i>0&&open)y=freeSpot(x,y,w+12,11,[],[z])??y; // off its own station and garage
   // Your own city keeps its name when the whole map just fits.
   if(i===0&&metroOn()){
     if(view.auto)nameRest.own=Math.max(w+5,Math.min(width-w-5,x))-x;
     x+=(nameRest.own||0)*(1-nameEase(k));
   }
   if(phone && i>0 && i<=4 && view.auto){
     y=Math.min(midY+available*.5-37,Math.max(y,midY-available*.5+31));
   }
   if(width<701 && !open && x<width-w+4 && x>width-56-w && y>midY+available*.5-150 && y<midY+available*.5){
     x=width-64-w;
   }
   z.el.style.fontSize=i===0&&compact?'17px':'';
   if(i>0 && open && k<.066||nameHidden(i,k)){z.el.hidden=true;continue}
   let hidden=((i?x<w+4||x>width-w-4:x<-w||x>width+w)||y<0||y>height-12||
      (y>midY+available*.51-24 && Math.abs(x-width/2)<Math.min(width*.5,450)+w))||boxes.some(([bx,by,bw,bh])=>Math.abs(bx-x)<w+bw+8 && Math.abs(by-y)<(i===0&&metroOn()?14+(bh||18):60));
   z.el.hidden=hidden||((corridor||metroOn())&&k<.025&&i!==0);
   if(hidden){
     // Keep street names clear of district names just past the edge.
     if(x<w+4||x>width-w-4||y<0||y>height-12)beyond.push([x,y,w]);
     continue;
   }
   boxes.push([x,y,w]);
   putPin(z.el,x,y);
   const name='marker'+(open?' open':'')+(i===0?' home':'');
   if(name!==z.el.className||z.el.dataset.rate!==String(demand(i))){
     z.el.dataset.rate=demand(i);
     z.el.className=name;
     z.el.innerHTML=(open?'':'<i>'+icon('lock-keyhole')+'</i>')+'<span class="place">'+text+meter(i)+'</span>';
     z.el.setAttribute('aria-label',(open?'Demand in '+text:'Expand into '+text)+', '+demand(i)+' requests per minute');
     z.el.disabled=false;
   }
 }
 placeAdPins(boxes);placePlacePins(boxes,preview||gently);placeMissedPin(boxes);
 if(ready)drawTraffic();
 labelBoxes={k,tx,ty,list:[...boxes,...beyond]};
 nameStreets();
}
function position(route,p){
 if(route.points.length===1)return [...route.points[0],0];
 const s=route.len*p;
 let lo=0,hi=route.steps.length-1;
 while(lo<hi){
   const mid=(lo+hi)>>1;
   if(route.steps[mid].end<s)lo=mid+1;else hi=mid;
 }
 const step=route.steps[lo];
 const ratio=1-(step.end-s)/step.d;
 return [step.a[0]+step.dx*ratio,step.a[1]+step.dy*ratio,step.angle];
}
// Where a ride starts or ends: a waiting rider, or a flag.
function drawStop(c,point,pickup,size,detail,seed,boarding){
 const [x,y]=screen(...point);
 if(x<-25||y<-25||x>width+25||y>height+40)return;
 c.save();c.translate(x,y);
 if(fleet.length>12 && view.k<.14){
   c.fillStyle=pickup?'#ffffff':mapTone.go;
   c.beginPath();c.arc(0,0,3*detail,0,2*Math.PI);c.fill();
   c.restore();return;
 }
 if(pickup){c.restore();drawRider(c,x,y,size,seed,boarding);return}
 const r=Math.min(14,Math.max(9,size*.39));
 c.scale(r/13,r/13);
 c.fillStyle=mapTone.go;c.shadowBlur=6*pixel;c.shadowColor='#06101c';
 c.beginPath();c.moveTo(0,1);c.lineTo(-7,-10);c.lineTo(7,-10);c.closePath();c.fill();
 c.translate(0,-18);
 c.beginPath();c.arc(0,0,13,0,2*Math.PI);c.fill();
 c.shadowBlur=0;
 c.fillStyle=c.strokeStyle='#14191b';c.lineWidth=2;
 c.beginPath();c.moveTo(-5,6);c.lineTo(-5,-6);c.stroke();
 c.beginPath();c.moveTo(-5,-6);c.lineTo(7,-3);c.lineTo(-5,1);c.fill();
 c.restore();
}
// Small commuter vehicles share the same street geometry and traffic clock.
let commuters=[];
const commutersPerZone=22;
function seedCommuters(districts,stops){
 const commuters=[];
 for(const [id,d] of districts.entries()){
   // A street may bend outside the district. Bound all the actual paths.
   const box=[Infinity,Infinity,-Infinity,-Infinity];
   for(let j=0;j<commutersPerZone;j++){
     const start=d.stationIds[(j*17+id)%d.stationIds.length];
     const paths=stops[start].links.filter(l=>stops[l[0]].zone===id);
     const dest=paths[(7*j+id)%paths.length][0];
     const path=linkRoute(stops,start,dest);
     for(const [x,y] of path.points){
       box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);
       box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);
     }
     commuters.push({id,j,path,box});
   }
 }
 return commuters;
}
function drawCommuters(c,k){
 const density=state.display.traffic;
 if(density==='Off'||k<.058)return;
 const counts=density==='Low'?[1,3,6]:density==='Medium'?[2,6,13]:[4,10,22];
 const dark=darkMap()||duskMap(),scale=Math.min(1.5,k/.15+.14);
 const seen=[view.x-width/(2*k)-1,view.y-midY/k-1,view.x+width/(2*k)+1,view.y+(height-midY)/k+1];
 for(let i=0;i<commuters.length;i+=commutersPerZone){
   const {id,box}=commuters[i];
   if(!touching(seen,box))continue;
   const count=counts[trafficLevel(id)];
   for(let j=0;j<count;j++){
     const {path}=commuters[i+j];
     const p=(commuterTime[id]*(.75+.06*(j%6))/15+j*.618)%1;
     const [mx,my,angle]=position(path,p);
     const [x,y]=screen(mx,my);
     if(x<0||y<0||x>width||y>height)continue;
     c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
     c.globalAlpha=Math.min(.85,10*p,10*(1-p));
     c.fillStyle='#091422';c.fillRect(-5,-1.5,10,5);
     c.fillStyle=['#9aa5a8','#5c686c','#a89488','#7d898d'][j%4];
     c.fillRect(-4,-1,8,4);c.fillStyle='#243345';c.fillRect(-2,-.6,4,3.2);
     c.fillStyle='#ff735c';c.fillRect(-4,-.5,1,3);
     if(dark){
       c.fillStyle='#fff2be';c.fillRect(3,-.5,1.5,3);
       carBeam(c,4.4,20,1,1.6,5,.7);
       c.fillStyle='#ff4b3a40';c.beginPath();c.arc(-4.4,1,2.4,0,7);c.fill();c.fillStyle='#ff6a55';c.fillRect(-4.6,-.8,1.4,3.6);
     }
     c.restore();
   }
 }
}
// Cache a single set at the current zoom.
function carSprite(type,size,id=city().id){
 const key=cityDone(id)?id+'-'+type:type;
 if(sprites[key])return sprites[key];
 // Reuse the sprite through small zoom changes. Draw it at the exact size.
 size=Math.ceil(size/4)*4;
 const art=carArt(type,id);
 const img=document.createElement('canvas');
 img.width=img.height=Math.ceil(2*size*pixel);
 const c=img.getContext('2d'),scale=img.width/(2*size);
 c.setTransform(scale,0,0,scale,img.width/2,img.height/2);
   const dark=darkMap()||duskMap();
   if(dark){
     for(const y of [-.12,.12])carBeam(c,size*.4,size,size*y,size*.05,size*.2);
     for(const y of [-.13,.13]){
       const tail=c.createRadialGradient(-size*.48,size*y,0,-size*.48,size*y,size*.17);
       tail.addColorStop(0,'#ff4b3ab0');tail.addColorStop(1,'#ff3b2e00');c.fillStyle=tail;c.fillRect(-size*.7,-size*.4,size*.4,size*.8);
     }
   }else carBeam(c,size*.4,size,0,size*.16,size*.37,.3);
   c.shadowColor='#030d17';c.shadowBlur=4*pixel;c.shadowOffsetY=2*pixel;
   if(art.naturalWidth){c.drawImage(art,-size/2,-size*.3,size,size*.6);sprites[key]=img}
 return img;
}
// Select only on-screen vehicles. Keep the previous frame's choices to avoid
// flicker when an earlier car in the roster moves back into the viewport.
function visibleCars(k,nearby){
 const limit=fleetLimit(k),chosen=[];
 function add(car){
   if(!car||chosen.length>=limit)return;
   if(car!==selectedCar&&largeFleet()&&car.waiting&&state.display.limit!=='All')return;
   if(car!==selectedCar&&car.power&&car.power!=='heading'&&car.power!=='moving')return;
   ensureRoute(car);
   const [mx,my,angle]=position(car.route,car.progress),[x,y]=screen(mx,my);
   if(x<0||x>width||y<0||y>height)return;
   chosen.push({car,x,y,angle:car.waiting?car.heading??0:angle});
 }
 add(selectedCar);
 const candidates=limit===Infinity?fleet:indexFleet()?.active||fleet;
 // The few airport cars come next, or they'd be lost among the others.
 if(airportOpen())for(const car of candidates)if(car.airport&&car!==selectedCar)add(car);
 for(const car of lastVisible)if(car!==selectedCar&&!car.airport)add(car);
 for(const car of candidates){
   if(chosen.length>=limit)break;
   if(car!==selectedCar&&!car.airport&&!lastVisible.has(car))add(car);
 }
 if(nearby?.length&&limit!==Infinity)shareCarLimit(chosen,nearby,limit);
 lastVisible.clear();
 for(const {car} of chosen)lastVisible.add(car);
 // Draw the selected car last, above other cars at the same intersection.
 return chosen.reverse();
}
// The district under a finger, or the one whose page is open, stands out.
let held=null,shownFocus=-1;
const focusZone=()=>held?held.zone:sheet.open&&menu==='place'?spots().list[zoneId].zone:sheet.open&&(menu==='district'||menu==='zone')?zoneId:-1;
const holdTime=450;
function districtAt(x,y,shapes=districts){
 return shapes.findIndex(({shape})=>{
   let inside=false;
   for(let i=0,j=shape.length-1;i<shape.length;j=i++){
     const [ax,ay]=shape[i],[bx,by]=shape[j];
     if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
   }
   return inside;
 });
}
function drawFocus(c,k){
 const z=shownFocus=focusZone();
 if(z<0)return;
 // Build up during a hold, after a moment so that quick taps don't flash.
 const strength=held?Math.max(0,Math.min(1,(performance.now()-held.since-100)/(holdTime-100))):1;
 if(!strength)return;
 const {outline}=districts[z],[x,y]=screen(0,0),color=rgbOf(state.zones.includes(z)?mapTone.edge:mapTone.go).join(),dim=new Path2D();
 c.save();c.translate(x,y);c.scale(k,k);
 dim.rect(-1e6,-1e6,2e6,2e6);dim.addPath(outline);
 c.fillStyle='rgba('+rgbOf(mapTone.halo).join()+','+.5*strength+')';c.fill(dim,'evenodd');
 c.fillStyle='rgba('+color+','+.16*strength+')';c.fill(outline);
 c.lineJoin='round';c.strokeStyle='rgba('+color+','+strength+')';c.lineWidth=(1.5+2*strength)/k;c.stroke(outline);
 c.restore();
}
function renderTraffic(){
 if(following&&selectedCar){
   const [mx,my]=position(selectedCar.route,selectedCar.progress);
   const [x,y]=screen(mx,my);
   if(x<35||x>width-35||Math.abs(y-midY)>available*.43){
     view.x=mx;view.y=my;view.auto=false;drawMap(false,true);
     if(ready)return;
   }
 }
 drawTraffic();
}
// Cars, routes, rider pins and crowds, where the map is now. The map draws them
// in the same step whenever it moves, so they never trail behind the streets.
let trafficAt=0;
function drawTraffic(){
 trafficAt=document.timeline.currentTime;
 trafficDirty=false;
 const c=traffic,k=view.k,opts=state.display;
 c.setTransform(pixel,0,0,pixel,0,0);
 c.clearRect(0,0,width,height);
 const nearby=metroOn()?metroTraffic(k):null,icons=visibleCars(k,nearby),markers=[];
 const detail=Math.min(1,Math.max(.43,k/.107));
 const size=Math.max(12,Math.min(46,36*(k/.16)**.38))*(icons.length>16?.84:1);
 const key=Math.ceil(size/4)+':'+pixel+':'+(darkMap()||duskMap());
 if(key!==spriteKey){spriteKey=key;sprites=[]}
 const fade=Math.min(1,18/Math.max(1,icons.length)+.1);
 mapHits=icons;
 if(lens)paintLayer(c);
 drawTrains(c,k);
 drawFocus(c,k);
 c.lineCap=c.lineJoin='round';
 drawCommuters(c,k);
 drawCrowds(c,k);
 for(const {car,x,y} of icons){
   const {route,progress,phase}=car;
   if(car.waiting||!route.steps?.length)continue;
   const pickup=phase<2;
   if(opts.markers&&!car.power){
     if(car.pool?.fraction&&(pickup||progress<car.pool.fraction))markers.push([car.pool.point,true,car.drop+3,0]);
     markers.push([route.points.at(-1),pickup,car.pickup+car.drop,phase===1?Math.min(1,(car.p-car.arrival)/car.board):0]);
   }
   if(opts.routes==='Off'||(opts.routes==='Selected car'&&car!==selectedCar))continue;
   c.globalAlpha=car===selectedCar?1:fade;
   if(pickup&&(icons.length<=5||car===selectedCar)){
     const preview=new Path2D();
     car.ride.points.forEach(pt=>preview.lineTo(...screen(...pt)));
     c.strokeStyle=mapTone.go+'96';c.lineWidth=2*detail;c.setLineDash([4,5]);c.stroke(preview);c.setLineDash([]);
   }
   const path=new Path2D();
   path.moveTo(x,y);
   for(let i=0;i<route.steps.length;i++){
     if(route.steps[i].end>route.len*progress)path.lineTo(...screen(...route.points[i+1]));
   }
   c.strokeStyle=mapTone.halo;c.lineWidth=5*detail;c.stroke(path);
   c.strokeStyle=car.power==='moving'?'#b7c3c7':car.power?'#ff9a4d':pickup?'#ffffff':mapTone.go;c.lineWidth=2.7*detail;
   c.shadowColor=pickup?'#ffffff':mapTone.go;c.shadowBlur=icons.length>16||opts.performance?0:6*pixel*detail;c.stroke(path);c.shadowBlur=0;
 }
 c.globalAlpha=1;
 if(nearby)drawMetroCars(c,size,detail,nearby);
 for(const [pt,pickup,seed,boarding] of markers)drawStop(c,pt,pickup,size,detail,seed,boarding);
 for(const {x,y,angle,car} of icons){
   c.save();c.translate(x,y);c.rotate(angle);
   if(car===selectedCar){
     c.beginPath();c.arc(0,0,size*.61,0,2*Math.PI);
     c.lineWidth=4;c.strokeStyle='#121d21';c.stroke();
     c.lineWidth=2;c.strokeStyle=mapTone.edge;c.stroke();
   }
   const sprite=carSprite(car.model||0,size);
   c.drawImage(sprite,-size,-size,size*2,size*2);
   c.restore();
 }
}
const minZoom=()=>Math.min(overviewScale,airportOpen()?.005:metroOn()?.012:.029);
function zoom(r,x=width/2,y=midY,preview=false){
 let k=view.k;
 view.auto=false;view.k=Math.max(minZoom(),Math.min(.54,k*r));
 view.x+=(x-width/2)*(1/k-1/view.k);
 view.y+=(y-midY)*(1/k-1/view.k);
 if(preview)queueMap(true);else drawMap(false,true);
}
function bindMap(){
 const pts=new Map(),el=$('map');
 let moved=false,start,timer,finger=false,spent=false,trail=[];
 function gesture(){
  const [[x,y],[x2,y2]=[x,y]]=[...pts.values()];
  return [(x+x2)/2,(y+y2)/2,Math.hypot(x-x2,y-y2)];
 }
 function dropHold(){clearTimeout(timer);held=null}
 // Hold a district to open its page. Its own buttons count as part of it.
 function startHold(e){
   const box=el.getBoundingClientRect(),x=view.x+(e.clientX-box.left-width/2)/view.k,y=view.y+(e.clientY-box.top-midY)/view.k;
   const button=e.target.closest('[data-zone],[data-action]')?.dataset;
   const zone=button?.zone?+button.zone:button?.action?.startsWith('district-')?+button.action.split('-')[1]:districtAt(x,y);
   const next=zone<0&&metroOn()&&metroCities.some(n=>districtAt(x-n.dx,y-n.dy,n.districts)>=0);
   if(zone<0&&!next)return;
   if(zone>=0)held={zone,since:performance.now()};
   timer=setTimeout(()=>{
     dropHold();
     if(!ready)return;
     // The rest of this touch belongs to the hold, not to the map or a button.
     pts.clear();moved=spent=true;
     if(finger)buzz('hold');
     const type=next?'company':state.zones.includes(zone)?'district':'zone';
     withSound(type,()=>next?show(type):show(type,zone));
   },holdTime);
 }
 el.onpointerdown=e=>{
   dropHold();
   finger=e.pointerType!=='mouse';
   if(!pts.size){
     // A touch stops a map that moves by itself, and does nothing else.
     moved=!!mapMove;mapMove=null;start=[e.clientX,e.clientY];
     if(ready&&e.button===0)startHold(e);
   }
   pts.set(e.pointerId,[e.clientX,e.clientY]);trail=[];
   // Preserve taps on a marker even if the pointer ends outside the map.
   const target=e.target.closest('[data-zone],[data-action]')||el;
   target.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
   if(!pts.has(e.pointerId))return;
   const [a,b,d]=gesture();
   pts.set(e.pointerId,[e.clientX,e.clientY]);
   const [x,y,dist]=gesture();
   if(!moved&&pts.size===1&&Math.hypot(start[0]-x,start[1]-y)<(finger?9:4))return;
   dropHold();
   if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
   moved=true;following=false;view.auto=false;
   view.x-=(x-a-slip[0])/view.k;view.y-=(y-b-slip[1])/view.k;slip=[0,0];
   if(d&&dist){zoom(dist/d,x-el.getBoundingClientRect().left,y-el.getBoundingClientRect().top,true);return}
   trail.push([e.timeStamp,x,y]);if(trail.length>40)trail.shift();
   queueMap();
 };
 // How fast the finger was in the last tenth of a second before it let go.
 const release=e=>{
   dropHold();
   if(!pts.delete(e.pointerId)||pts.size||!moved||spent||e.type!=='pointerup')return;
   const way=trail.filter(([t])=>e.timeStamp-t<100),[t,x,y]=way[0]||[],[t2,x2,y2]=way.at(-1)||[];trail=[];
   if(t2-t>8&&e.timeStamp-t2<50)coast((x2-x)/(t2-t),(y2-y)/(t2-t));
 };
 // Letting go early counts as a tap on whatever the hold just opened.
 document.addEventListener('pointerdown',e=>{
   spent=false;
   // A button stops a coasting map too. Taps on the zoom buttons add up.
   if(el.contains(e.target))return;
   if(mapMove!==zoomGoal?.move)mapMove=null;
   dropHold();
 },true);
 document.addEventListener('click',e=>{if(spent&&e.detail)e.stopPropagation();spent=false},true);
 // Phones answer a long press with a menu of their own.
 el.oncontextmenu=e=>{if(finger)e.preventDefault()};
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 window.addEventListener('blur',()=>{dropHold();pts.clear();mapMove=null});
 el.onclick=e=>{
   if(moved&&e.detail!==0){e.stopPropagation();return}
   if(tapVehicle(e))return;
   const marker=e.target.closest('[data-zone]');
   // From far out this is the name of the city, not of its first district.
   if(marker?.dataset.zone==='0'&&metroOn()&&view.k<.8*frameOf(false).k){lookHome();return}
   if(marker&&!marker.disabled)show(marker.classList.contains('open')?'district':'zone',Number(marker.dataset.zone));
 };
 // Mice turn in steps and touchpads in many small ones.
 el.onwheel=e=>{
   e.preventDefault();
   const box=el.getBoundingClientRect(),way=e.deltaY*(e.deltaMode?33:1)*(e.ctrlKey?.01:.0028);
   glideZoom(Math.exp(-Math.max(-.17,Math.min(.17,way))),e.clientX-box.left,e.clientY-box.top);
 };
 window.addEventListener('resize',resize);
 // Browsers may discard canvas contents while the page is in the background.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)repaintMap()});
}
