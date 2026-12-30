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
let overviewScale=.029,width,height,pixel,midY,fit,available,road,traffic,layers,districts;
let coverageKey='',coveragePath;
function serviceArea(){
 const key=state.zones.join(',');
 if(key===coverageKey)return coveragePath;
 coverageKey=key;
 return coveragePath=traceArea(districts,state.zones);
}
function traceArea(districts,ids){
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
   path.moveTo(...start.split(',').map(Number));
   do{
     const exits=next.get(vertex);
     const point=exits.pop();
     if(!exits.length)next.delete(vertex);
     path.lineTo(...point);
     vertex=String(point);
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
// The ground on the street canvas, with room for the width of a line.
function paintedGround(k,tx,ty){
 const room=14/k;
 return [(-marginX-tx)/k-room,(-marginY-ty)/k-room,(width+marginX-tx)/k+room,(height+marginY-ty)/k+room];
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
let painted=null,settleMap,marginX=0,marginY=0;
// Paint streets past each edge so a gesture reveals finished map. Limit the
// total size because mobile browsers reject or discard very large canvases.
// Labels move with the street picture, but never get baked into it. This
// keeps a slide from copying and restoring the pixels under every name.
const streetNames=document.createElement('canvas');
streetNames.id='street-names';
function sizeStreets(canvas,lights){
 if(!streetNames.isConnected)lights.before(streetNames);
 const budget=Math.max(12e6,1.4*width*height*pixel*pixel);
 const grow=Math.min(.5,(Math.sqrt(budget/(width*height*pixel*pixel))-1)/2);
 marginX=Math.floor(width*grow);marginY=Math.floor(height*grow);
 const w=width+2*marginX,h=height+2*marginY;
 canvas.width=w*pixel;canvas.height=h*pixel;
 // Lights are small and soft, so fewer pixels will do.
 const fine=Math.min(pixel,state.display.performance?1:1.5);
 lights.width=w*fine;lights.height=h*fine;lampsShown='';
 const labelScale=Math.min(pixel,2,Math.sqrt(4e6/(w*h)));
 streetNames.width=Math.round(w*labelScale);streetNames.height=Math.round(h*labelScale);
 for(const el of [canvas,lights,streetNames])Object.assign(el.style,{left:-marginX+'px',top:-marginY+'px',width:w+'px',height:h+'px',transformOrigin:marginX+'px '+marginY+'px'});
}
function repaintMap(){
 if(!painted)return;
 painted=null;spriteKey='';drawMap();
}
function resize(){
 painted=null;
 width=$('map').clientWidth;height=$('map').clientHeight;
 pixel=Math.min(devicePixelRatio,state.display.performance?1.25:2.5);
 sizeStreets($('streets'),$('lights'));
 $('traffic').width=width*pixel;$('traffic').height=height*pixel;
 road=$('streets').getContext('2d');traffic=$('traffic').getContext('2d');
 drawDash();
 const top=$('time').getBoundingClientRect().bottom-$('world').getBoundingClientRect().top+4;
 available=height-top-(height>410?46:20);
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
   const water=frost(darkMap()?'#1a3645':'#24495a',.1);
   if(!bare)fill(at('block'),frost(darkMap()?'#141a1d':duskMap()?'#211f20':sunBaked()?'#241f1b':'#1a2022',.25));if(set.desert)fill(at('desert'),frost(darkMap()?'#231e18':duskMap()?'#35281e':'#3a2d21',.33));fill(at('green'),frost(darkMap()?'#172622':'#1e3029',.33));fill(at('water'),water);
   line(at('rail'),'#232a2c',.86*a);
   if(!bare)line(at('creek'),water,3.7*a);line(at('river'),water,9*a);
   const palette=darkMap()?['#232b2f','#2c3539','#384347','#414c50','#4a565b','#626f74','#717f85']:duskMap()?['#322f2d','#3e3a37','#4e4843','#59524c','#675e56','#8a7d70','#9c8e7f']:sunBaked()?['#36302b','#433b34','#544a41','#60554a','#6e6257','#8f806f','#a2927f']:['#2b3335','#353f41','#434e51','#4c585b','#58656a','#77868b','#8a999e'];
   ['0','1','2','3','4','5','6'].forEach((id,i)=>{
     if(i<2&&bare)return;
     const path=at(id);
   if(i>3)line(path,'#0d1112',[0,0,0,0,3,4.4,4.8][i]*a);
     line(path,palette[i],[1.32,1.9,2.3,2.8,1.7,3.2,3.3][i]*a);
   });
   return a;
}
const borderGlow=[[22,.016],[17,.019],[13,.028],[10.4,.046],[8.4,.069],[6.8,.091],[5.4,.1],[4.2,.09],[3.5,.4]];
// Pale dust instead of cool gray, by day.
const sunBaked=()=>['desert','valley'].includes(city().climate);
const groundColor=()=>frost(darkMap()?'#0e1315':duskMap()?'#191617':sunBaked()?'#1b1714':'#13181a',.25);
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
 c.fillStyle='#13181a';c.fillRect(0,0,w,h);
 c.translate(w/2,h/2);c.scale(k,k);c.translate(-(l+r)/2,-(t+b)/2);
 c.lineJoin=c.lineCap='round';
 function line(path,color,size){c.strokeStyle=color;c.lineWidth=size/k;c.stroke(path)}
 function fill(path,color){c.fillStyle=color;c.fill(path,'evenodd')}
 const x=(l+r)/2,y=(t+b)/2,reach=[w/2/k+14/k,h/2/k+14/k];
 drawStreetLayers(k,line,fill,[x-reach[0],y-reach[1],x+reach[0],y+reach[1]]);
 const owned=serviceArea();
 fill(owned,'#1dffb120');
 c.setLineDash([6/k,5/k]);line(owned,'#1dffb1',1.8);c.setLineDash([]);
 fill(z.outline,'#ffc81440');
 line(z.outline,'#18190dc9',5);
 line(z.outline,'#ffc814',2.6);
}
// Stations disappear once the map is too small to hold them.
const hubShown=z=>!fewLabels()&&!!state.ports[z]&&!!stops.length&&!(metroOn()&&view.k<.025)&&!(view.k<.045&&state.zones.length>4)&&uncrowded(z,view.k);
// Express routes stay in the background, behind riders and borders.
const expressColor='#8fb3a9';
// A whole city can be wider than its own map. The region goes on from there. A
// map that moves gets it before that is on the screen.
function pastEdge(tx,ty,k,portrait,corridor){
 const [own,tall]=cityFrames[portrait?0:1],{north,south,east}=city(),[x,y]=view.auto?[0,0]:[marginX,marginY];
 return sameState(cityList[0])&&((-x-tx)/k<-own||(width+x-tx)/k>(!portrait&&east||own)||corridor&&((-y-ty)/k<-(north||tall)||(height+y-ty)/k>(south||tall)));
}
// The streets, districts and express lines, or the part of them in one area.
function paintStreets(c,picture,area,left=0,top=0){
 const {tx,ty,k,ground,express,portrait,detail,past}=picture;
 c.setTransform(pixel,0,0,pixel,marginX*pixel-left,marginY*pixel-top);c.fillStyle=groundColor();c.fillRect(-marginX,-marginY,width+2*marginX,height+2*marginY);
 c.translate(tx,ty);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
 function line(p,color,w){c.strokeStyle=color;c.lineWidth=w/k;c.stroke(p)}
 function fill(p,color){c.fillStyle=color;c.fill(p,'evenodd')}
 const seen=area||paintedGround(k,tx,ty),a=drawStreetLayers(k,line,fill,seen);
 if(ground.length||past&&region)drawMetro(ground,c,k,line,fill,detail,seen);else fadeEdges(c,k,cityFrames[portrait?0:1][portrait?1:0],portrait,city());
 {
   const poly=serviceArea(),owned=state.zones.map(id=>districts[id].bounds);
   fill(poly,'rgba(255,200,20,.055)');
   c.save(); c.clip(poly,'evenodd');
   for(const j of rough?[2,3]:[0,1,2,3])line(nearPath(layers[j],seen,owned),'rgba(255,214,90,.26)',[1.4,2,2.3,2.6][j]*a);
   c.restore();
   c.save();
   // Clip traffic highlights to the service districts using those speeds.
   if(!rough)for(const level of [1,2]){
     const areas=new Path2D(),bounds=[];
     for(const id of state.zones)if(trafficLevel(id)===level){
       areas.addPath(districts[id].outline);bounds.push(districts[id].bounds);
     }
     if(!bounds.length)continue;
     c.save();c.clip(areas);
     line(nearPath(layers['3'],seen,bounds),level===2?'#ff7038a0':'#ffb05f40',2.5*a);
     if(level===2)line(nearPath(layers['2'],seen,bounds),'#ff703860',1.9*a);
     c.restore();
   }
   // Thin layers of light look like a blur, which phones are slow to draw.
   if(!rough)for(const [w,shine] of borderGlow)line(poly,'rgba(255,200,20,'+shine+')',w*detail);
   line(poly,'#ffc814',2.6*detail);
   c.restore();
 }
 c.setTransform(pixel,0,0,pixel,marginX*pixel-left,marginY*pixel-top);
 for(const {points} of express){
   c.beginPath();
   for(const pt of points)c.lineTo(tx+pt[0]*k,ty+pt[1]*k);
   c.strokeStyle='#0f1315b0';c.lineWidth=3.6;c.stroke();
   c.strokeStyle=expressColor+'b8';c.lineWidth=1.5;c.stroke();
   const [px,py]=points.at(-1),x=tx+px*k,y=ty+py*k;
   c.fillStyle=expressColor;c.beginPath();c.arc(x,y,3.2,0,7);c.fill();
 }
}
// Painting the whole map takes a phone a second or more. When only the colors
// change or the map has moved, the old picture stays, in place of the new one,
// while that is painted a piece at a time out of sight.
let nextPicture=null;
const mapTones=()=>[darkMap(),duskMap(),snowCover(),state.zones.map(id=>trafficLevel(id)).join('')].join('|');
const pieceSize=130;
const slideMap=transform=>{$('streets').style.transform=streetNames.style.transform=$('lights').style.transform=transform};
// The ground a picture covers, and whether that is all the screen shows now.
const groundOf=({tx,ty,k})=>[(-marginX-tx)/k,(-marginY-ty)/k,(width+marginX-tx)/k,(height+marginY-ty)/k];
function fillsScreen([l,t,r,b]){
 const [tx,ty]=screen(0,0),{k}=view,slack=.01/k;
 return l<=-tx/k+slack&&t<=-ty/k+slack&&r>=(width-tx)/k-slack&&b>=(height-ty)/k-slack;
}
// A picture on its way for nearly the same view may as well be finished first.
const keepsUp=(picture,k)=>picture?.k===k&&picture.spot!==painted.spot&&picture.key.endsWith(mapTones())&&(picture.shift||picture.done.length>9)&&fillsScreen(groundOf(picture));
let movedAt=0;
// How far the painted map has moved, in pixels of the canvas, if the rest of
// it can stay as it is. Only the strips that come into view are new then. Old
// colors are fine for a map on the move. It gets the new ones once it rests.
function shiftOf({base,wide,portrait,k,tx,ty,moving}){
 if(painted?.base!==base||painted.k!==k||!moving&&(painted.partial||!painted.key.endsWith(mapTones())))return null;
 const [dx,dy]=[tx-painted.tx,ty-painted.ty].map(v=>Math.round(v*pixel)),{width:w,height:h}=road.canvas;
 let kept=[Math.max(0,dx),Math.max(0,dy),Math.min(w,w+dx),Math.min(h,h+dy)];
 if(painted.partial)kept=painted.ground.map((v,i)=>{const at=(i%2?v*k+ty+marginY:v*k+tx+marginX)*pixel;return i<2?Math.max(kept[i],Math.ceil(at)):Math.min(kept[i],Math.floor(at))});
 if(wide!==painted.wide){
   // The city fades out at its edges, or meets the region there.
   const depth=Math.min(2600,160/k),{north,east,south,west}=city(),[x,y]=cityFrames[portrait?0:1],[side,end]=portrait?[0,depth]:[depth,0];
   const own=[side-Math.max(x,!portrait&&west||0),end-Math.max(y,portrait&&north||0),Math.max(x,!portrait&&east||0)-side,Math.max(y,portrait&&south||0)-end];
   kept=kept.map((v,i)=>{const at=((i%2?ty+marginY:tx+marginX)+own[i]*k)*pixel;return i<2?Math.max(v,Math.ceil(at)):Math.min(v,Math.floor(at))});
 }
 const [l,t,r,b]=kept;
 return r>l&&b>t&&(r-l)*(b-t)>w*h*.12?{dx,dy,kept}:null;
}
// Start long edge strips ahead of a swipe. If the finger outruns them,
// paint each newly exposed edge once instead of many tiny clipped tiles.
function newStrips({kept:[l,t,r,b]},immediate=false){
 const {width:w,height:h}=road.canvas,size=immediate?Math.max(w,h):Math.ceil(300*pixel),strips=[];
 for(const [x,y,x2,y2] of [[0,0,w,t],[0,b,w,h],[0,t,l,b],[r,t,w,b]])
   for(let v=y;v<y2;v+=size)for(let u=x;u<x2;u+=size)strips.push([u,v,Math.min(size,x2-u),Math.min(size,y2-v)]);
 return strips;
}
// Slide the painted streets along, without their names, and add the strips.
function slideStreets(c,{dx,dy},strips){
 c.save();c.setTransform(1,0,0,1,0,0);
 if(dx||dy){c.globalCompositeOperation='copy';c.drawImage(c.canvas,dx,dy);c.globalCompositeOperation='source-over'}
 for(const [canvas,x,y] of strips){c.drawImage(canvas,x,y);canvas.width=0}
 c.restore();
}
function startPicture(picture){
 const shift=shiftOf(picture),{width:w,height:h}=road.canvas,size=Math.ceil(pieceSize*pixel),pieces=shift?newStrips(shift):[],mixed=painted.key.endsWith('mixed'),moved=picture.spot!==painted.spot||mixed;
 const edges=[marginX,marginY,width+marginX,height+marginY].map(v=>v*pixel),onScreen=[];
 if(!shift)for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
   const seen=moved&&x<edges[2]&&y<edges[3]&&x+size>edges[0]&&y+size>edges[1];
   (seen?onScreen:pieces).push([x,y,Math.min(size,w-x),Math.min(size,h-y)]);
 }
 // What is on the screen first. It shows as soon as it is done.
 pieces.push(...onScreen);
 const mine=nextPicture={...picture,shift,over:painted,done:[]},began=performance.now();
 let last=began,rest=0,early=onScreen.length;
 requestAnimationFrame(function step(){
   // Another change starts over with a picture of its own.
   if(nextPicture!==mine)return;
   if(painted!==mine.over){nextPicture=null;return}
   if(!mine.moving&&mine.key!==mine.spot+'|'+mapTones()){nextPicture=null;drawMap(false,true);return}
   const now=performance.now(),took=now-last;last=now;
   // Leave a moving map to the finger that moves it, unless it runs out of map.
   if(!shift&&now-movedAt<80){requestAnimationFrame(step);return}
   // After a slow piece, let the cars move for as long as it took. Not for too
   // long in all, or the next change could come before this picture is done.
   if(rest>0)rest-=took;else if(!shift&&took>60&&mine.done.length>=early)rest=took;
   if(rest>0&&now-began<2000){requestAnimationFrame(step);return}
   if(!pieces.length){nextPicture=null;showPicture(mine);return}
   mine.done.push(paintPiece(mine,pieces.pop()));
   if(mine.done.length===early&&(mixed||mine.key.endsWith(painted.key.slice(painted.spot.length)))){showPicture(mine,onScreen);mine.over=painted}
   requestAnimationFrame(step);
 });
}
// Each piece has a small canvas of its own until all are done.
function paintPiece(picture,[x,y,w,h]){
 const {tx,ty,k}=picture,room=14/k,at=(v,margin,t)=>(v/pixel-margin-t)/k,canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 paintStreets(canvas.getContext('2d'),picture,[at(x,marginX,tx)-room,at(y,marginY,ty)-room,at(x+w,marginX,tx)+room,at(y+h,marginY,ty)+room],x,y);
 return [canvas,x,y];
}
// Put the pieces on the map. With only some done, the old picture stays around them.
function showPicture(picture,some){
 const {key,spot,place,base,wide,tx,ty,k,shift,moving,done,express,boxes,past}=picture,old=painted,c=road;
 if(shift)slideStreets(c,shift,done);
 painted={key,spot,place,base,partial:!!some,wide,tx,ty,k,past,ground:groundOf({tx,ty,k})};
 c.save();
 if(some){
   const r=k/old.k,move=(now,then,margin)=>(now-then*r+margin*(1-r))*pixel;
   c.setTransform(r,0,0,r,move(tx,old.tx,marginX),move(ty,old.ty,marginY));
   c.globalCompositeOperation='copy';c.drawImage(c.canvas,0,0);
   c.setTransform(1,0,0,1,0,0);
   c.globalCompositeOperation='destination-over';c.fillStyle=groundColor();c.fillRect(0,0,c.canvas.width,c.canvas.height);
   c.globalCompositeOperation='source-over';
   painted.ground=painted.ground.map((v,i)=>i<2?Math.max(v,old.ground[i]):Math.min(v,old.ground[i]));
   const area=new Path2D();for(const piece of some)area.rect(...piece);c.clip(area);
 }
 c.setTransform(1,0,0,1,0,0);
 if(!shift)for(const [canvas,x,y] of done){c.drawImage(canvas,x,y);if(!some)canvas.width=0}
 c.restore();
 nameStreets(k,express,[...boxes]);
 slideMap('');paintLights();
 // The map may have moved on in the meantime.
 const [x,y]=screen(0,0);
 if(Math.abs(x-tx)>1e-6||Math.abs(y-ty)>1e-6||view.k!==k)drawMap(true);
 else if(moving&&!painted.key.endsWith(mapTones())){clearTimeout(settleMap);settleMap=setTimeout(()=>drawMap(false,true),90)}
}
// Pins this far off the screen rest. The others may slide into sight.
const pinRoom=130;
let pinsAt=null;
function awayFrom(point){
 const [x,y]=screen(...point);
 return x<-pinRoom||y<-pinRoom||x>width+pinRoom||y>height+pinRoom;
}
// Fingers report several moves for each frame. One look at the map will do.
let mapQueued=0;
function queueMap(gently){
 if(!mapQueued)requestAnimationFrame(()=>{const gently=mapQueued>1;mapQueued=0;drawMap(true,gently)});
 mapQueued=Math.max(mapQueued,gently?2:1);
}
// A quick finger can still get to the end of the painted ground. Add a little
// more there, with just the main roads. The rest comes when the map rests.
function reachOn(view,spotAt){
 if(!painted||painted.k!==view.k||fillsScreen(painted.ground))return false;
 const next=(now,then,margin)=>{const d=now-then;return then+Math.round((d-Math.sign(d)*Math.min(Math.abs(d),Math.max(0,margin-Math.max(60,margin*.75))))*pixel)/pixel};
 const {base,wide,k,past,place}=view,tx=next(view.tx,painted.tx,marginX),ty=next(view.ty,painted.ty,marginY),spot=spotAt(tx,ty);
 const picture={...view,tx,ty,moving:true},shift=shiftOf(picture);
 if(!shift||!fillsScreen(groundOf(picture)))return false;
 rough=true;
 try{slideStreets(road,shift,newStrips(shift,true).map(s=>paintPiece(picture,s)))}
 finally{rough=false}
 painted={key:spot+'|mixed',spot,place,base,wide,tx,ty,k,past,ground:groundOf(picture)};nextPicture=null;
 return true;
}
function drawMap(preview=false,gently=false){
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
 const c=road,k=view.k=Math.max(view.k,Math.min(overviewScale,Math.max(width/(edge[2]-edge[0]),height/(edge[3]-edge[1]))));
 const detail=Math.min(1,Math.max(.42,k/.105));
 const cy=height/2-midY;
 // Keep the view inside the map, or centered when it all fits.
 const keep=(v,low,high,half)=>high-low<2*half?(low+high)/2:Math.max(low+half,Math.min(high-half,v));
 if(!view.auto){
 view.x=keep(view.x,edge[0],edge[2],width/(2*k));
 view.y=keep(view.y+cy/k,edge[1],edge[3],height/(2*k))-cy/k;
 }
 let [tx,ty]=screen(0,0);
 // Keep labels and moving vehicles in world coordinates during gestures.
 // Transform the last street raster until the camera settles.
 clearTimeout(settleMap);
 const past=pastEdge(tx,ty,k,portrait,corridor);
 if(past)loadRegion();
 // Ground past the city can join a picture later, a piece at a time.
 const outside=[...ground.map(n=>n.key),region&&(past||ground.length)?'region':''].join('|');
 const place=[corridor,colfax,metroOn(),state.display.labels,state.zones.join(',')].join('|'),base=[k,place,...ground.map(n=>n.key)].join('|');
 const wide=!!region&&(past||ground.length>0);
 const spotAt=(x,y)=>[x.toFixed(3),y.toFixed(3),k,view.auto,place,outside].join('|'),reached=(preview||gently)&&reachOn({base,wide,portrait,k,tx,ty,place,ground,express,detail,past},spotAt);
 // Start on new ground well before a moving map runs out of it.
 const near=preview&&!nextPicture?.shift&&painted?.k===k&&(Math.abs(tx-painted.tx)>marginX*.4||Math.abs(ty-painted.ty)>marginY*.4)&&!!shiftOf({base,wide,portrait,k,tx,ty,moving:true});
 // By whole pixels, the painted streets can move along and stay sharp.
 if((preview||gently)&&!view.auto&&shiftOf({base,wide,portrait,k,tx,ty,moving:preview})&&(!preview||near||!fillsScreen(painted.ground)||Math.hypot(tx-painted.tx,ty-painted.ty)<1e-6)){
   const x=painted.tx+Math.round((tx-painted.tx)*pixel)/pixel,y=painted.ty+Math.round((ty-painted.ty)*pixel)/pixel;
   // A view that is there already stays exactly as it was set.
   if(Math.hypot(x-tx,y-ty)>1e-6){view.x=(width/2-x)/k;view.y=(midY-y)/k}
   tx=x;ty=y;
 }
 // Mixed colors are put right once the map rests.
 const mixed=near&&(painted.partial||!painted.key.endsWith(mapTones())),spot=spotAt(tx,ty),key=spot+'|'+(mixed?'mixed':mapTones());
 // The old picture can stay for now if it only has the wrong colors or place.
 const still=painted?.spot===spot,same=painted?.key===key;
 if(preview)movedAt=performance.now();
 let redraw=!same,later=false;
 if(painted&&!same&&fillsScreen(painted.ground)){
   later=nextPicture?.key===key||(gently||near||still&&preview)&&painted.place===place;
   redraw=!later&&!(preview&&!still);
 }
 if(!redraw&&!same&&!still){
   const ratio=k/painted.k;
   slideMap('translate('+(tx-painted.tx*ratio)+'px,'+(ty-painted.ty*ratio)+'px) scale('+ratio+')');
   if(!later||mixed)settleMap=setTimeout(()=>drawMap(false,true),90);
 }else slideMap('');
 const picture={key,spot,place,base,wide,tx,ty,k,ground,express,portrait,detail,past,moving:near};
 if(redraw){
   const shift=(preview||gently)&&shiftOf(picture);
   if(shift)slideStreets(c,shift,newStrips(shift,true).map(s=>paintPiece(picture,s)));
   painted={key,spot,place,base,wide,tx,ty,k,past,ground:groundOf(picture)};nextPicture=null;
   $('receipts').replaceChildren();
   if(!shift){
     // A fast zoom can expose ground beyond the cached map. Keep moving
     // with the main roads, then fill in detail after the gesture.
     const quick=preview&&!view.auto;
     rough=quick;
     try{paintStreets(c,picture)}finally{rough=false}
     if(quick){painted.key=spot+'|mixed';settleMap=setTimeout(()=>drawMap(false,true),90)}
   }
 }else if(preview||!still)$('receipts').replaceChildren();
 // Names and pins ride along in one piece until the map has moved some way.
 const riding=preview&&!redraw&&!reached&&!near&&!later&&!view.auto&&pinsAt?.k===k&&pinsAt.place===place&&Math.hypot(tx-pinsAt.tx,ty-pinsAt.ty)<pinRoom-50;
 $('districts').style.transform=riding?'translate('+(tx-pinsAt.tx)+'px,'+(ty-pinsAt.ty)+'px)':'';
 if(riding){if(ready)drawTraffic();return}
 pinsAt=view.auto?null:{tx,ty,k,place};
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
   z.el.style.left=x+'px';z.el.style.top=y+'px';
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
 boxes.push(...beyond);
 if(later&&nextPicture?.key!==key&&!keepsUp(nextPicture,k))startPicture({...picture,boxes});
 if(!redraw&&!reached)return;
 nameStreets(k,express,boxes.map(([x,y,...rest])=>[x+painted.tx-tx,y+painted.ty-ty,...rest]));
 // In the same frame as the streets, or the lights would flash in the old place.
 paintLights();
}
// Names of streets and express routes, and highway shields.
function nameStreets(k,express,boxes){
 const c=streetNames.getContext('2d'),sx=streetNames.width/(width+2*marginX),sy=streetNames.height/(height+2*marginY);
 c.resetTransform();c.clearRect(0,0,streetNames.width,streetNames.height);
 c.setTransform(sx,0,0,sy,marginX*sx,marginY*sy);
 // Lights keep clear of these names.
 const words=painted.words=[],screen=(x,y)=>[painted.tx+x*k,painted.ty+y*k];
 function blocked(x,y,w){return boxes.some(([bx,by,bw])=>Math.abs(x-bx)<w+bw+7&&Math.abs(y-by)<41)}
 if(noLabels())return;

 c.textAlign='center';c.textBaseline='middle';
 c.font='600 11.5px Saira';
 for(const {points,name,align} of express){
   const [px,py]=screen(...points.at(-1)),w=c.measureText(name).width/2,x=align==='right'?px-w:px+w;
   // Above the line, or below it where a district name is in the way.
   const y=[py-13,py+15].find(y=>!boxes.some(([bx,by,bw])=>Math.abs(x-bx)<w+bw+7&&Math.abs(y-by)<26));
   if(!name||y==null)continue;
   c.strokeStyle='#0f1315';c.lineWidth=3;c.strokeText(name,x,y);
   c.fillStyle=expressColor;c.fillText(name,x,y);
   boxes.push([x,y,w]);words.push([x,y,w+3,9,1,0]);
 }
 for(const [sx,sy,n] of city().highways){
    const [x,y]=screen(sx,sy);
    if(blocked(x,y,12)||k<.065)continue;
    c.save();c.translate(x,y);c.scale(width<=700?.82:1,width<=700?.82:1);
    c.beginPath();c.moveTo(-11,-8);c.lineTo(0,-7);c.lineTo(11,-8);c.quadraticCurveTo(14,7,0,11);c.quadraticCurveTo(-14,7,-11,-8);
    c.fillStyle=n>=25&&n!==40?'#3a4a52':'#30393c';c.fill();
    c.strokeStyle='#8b979b';c.lineWidth=1;c.stroke();c.clip();c.fillStyle=n===25||n===70?'#b0523a':'#5d6b70';c.fillRect(-11,-8,22,4);
    c.font='bold 10px Saira';c.fillStyle='#f3f1e6';c.fillText(n,0,2);c.restore();
    boxes.push([x,y,10]);words.push([x,y,14,12,1,0]);
 }
 if(k>.105&&!fewLabels())for(let [sx,sy,name,angle=0] of city().streetLabels){
    const [x,y]=screen(sx,sy);
    if(blocked(x,y,angle?12:37)||x<-marginX-50||x>width+marginX+50||y<-marginY-50||y>height+marginY+50)continue;
    boxes.push([x,y,angle?12:38]);
    c.font='600 '+(k>.19?12:10.5)+'px Saira';
    const half=c.measureText(name).width/2,turn=angle*Math.PI/180,cos=Math.cos(turn),sin=Math.sin(turn);
    c.save();c.translate(x,y);c.rotate(turn);
    c.strokeStyle='#0f1315';c.lineWidth=3;c.strokeText(name,0,0);
    c.fillStyle='#9ba7aa';c.fillText(name,0,0);c.restore();
    words.push([x,y,half+4,8,cos,sin]);
 }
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
   c.fillStyle=pickup?'#ffffff':'#1dffb1';
   c.beginPath();c.arc(0,0,3*detail,0,2*Math.PI);c.fill();
   c.restore();return;
 }
 if(pickup){c.restore();drawRider(c,x,y,size,seed,boarding);return}
 const r=Math.min(14,Math.max(9,size*.39));
 c.scale(r/13,r/13);
 c.fillStyle='#1dffb1';c.shadowBlur=6*pixel;c.shadowColor='#06101c';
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
 const {outline}=districts[z],[x,y]=screen(0,0),color=state.zones.includes(z)?'255,200,20':'29,255,177',dim=new Path2D();
 c.save();c.translate(x,y);c.scale(k,k);
 dim.rect(-1e6,-1e6,2e6,2e6);dim.addPath(outline);
 c.fillStyle='rgba(6,9,10,'+.5*strength+')';c.fill(dim,'evenodd');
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
 if(state.paused)$('paused').classList.toggle('tracking',!!selectedCar);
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
     c.strokeStyle='#1dffb196';c.lineWidth=2*detail;c.setLineDash([4,5]);c.stroke(preview);c.setLineDash([]);
   }
   const path=new Path2D();
   path.moveTo(x,y);
   for(let i=0;i<route.steps.length;i++){
     if(route.steps[i].end>route.len*progress)path.lineTo(...screen(...route.points[i+1]));
   }
   c.strokeStyle='#0b1012';c.lineWidth=5*detail;c.stroke(path);
   c.strokeStyle=car.power==='moving'?'#b7c3c7':car.power?'#ff9a4d':pickup?'#ffffff':'#1dffb1';c.lineWidth=2.7*detail;
   c.shadowColor=pickup?'#ffffff':'#1dffb1';c.shadowBlur=icons.length>16||opts.performance?0:6*pixel*detail;c.stroke(path);c.shadowBlur=0;
 }
 c.globalAlpha=1;
 if(nearby)drawMetroCars(c,size,detail,nearby);
 for(const [pt,pickup,seed,boarding] of markers)drawStop(c,pt,pickup,size,detail,seed,boarding);
 for(const {x,y,angle,car} of icons){
   c.save();c.translate(x,y);c.rotate(angle);
   if(car===selectedCar){
     c.beginPath();c.arc(0,0,size*.61,0,2*Math.PI);
     c.lineWidth=4;c.strokeStyle='#121d21';c.stroke();
     c.lineWidth=2;c.strokeStyle='#ffdb55';c.stroke();
   }
   const sprite=carSprite(car.model||0,size);
   c.drawImage(sprite,-size,-size,size*2,size*2);
   c.restore();
 }
}
function zoom(r,x=width/2,y=midY,preview=false){
 let k=view.k;
 view.auto=false;view.k=Math.max(Math.min(overviewScale,airportOpen()?.005:metroOn()?.012:.029),Math.min(.54,k*r));
 view.x+=(x-width/2)*(1/k-1/view.k);
 view.y+=(y-midY)*(1/k-1/view.k);
 if(preview)queueMap(true);else drawMap(false,true);
}
function bindMap(){
 const pts=new Map(),el=$('map');
 let moved=false,start,timer,finger=false,spent=false;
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
     moved=false;start=[e.clientX,e.clientY];
     if(ready&&e.button===0)startHold(e);
   }
   pts.set(e.pointerId,[e.clientX,e.clientY]);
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
   view.x-=(x-a)/view.k;view.y-=(y-b)/view.k;
   if(d&&dist){zoom(dist/d,x-el.getBoundingClientRect().left,y-el.getBoundingClientRect().top,true);return}
   queueMap();
 };
 const release=e=>{dropHold();pts.delete(e.pointerId)};
 // Letting go early counts as a tap on whatever the hold just opened.
 document.addEventListener('pointerdown',()=>spent=false,true);
 document.addEventListener('click',e=>{if(spent&&e.detail)e.stopPropagation();spent=false},true);
 // Phones answer a long press with a menu of their own.
 el.oncontextmenu=e=>{if(finger)e.preventDefault()};
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 window.addEventListener('blur',()=>{dropHold();pts.clear()});
 el.onclick=e=>{
   if(moved&&e.detail!==0){e.stopPropagation();return}
   if(tapVehicle(e))return;
   const marker=e.target.closest('[data-zone]');
   // From far out this is the name of the city, not of its first district.
   if(marker?.dataset.zone==='0'&&metroOn()&&view.k<.8*frameOf(false).k){lookHome();return}
   if(marker&&!marker.disabled)show(marker.classList.contains('open')?'district':'zone',Number(marker.dataset.zone));
 };
 el.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.17),e.clientX-el.getBoundingClientRect().left,e.clientY-el.getBoundingClientRect().top,true)};
 window.addEventListener('resize',resize);
 // Browsers may discard canvas contents while the page is in the background.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)repaintMap()});
 $('streets').addEventListener('contextrestored',repaintMap);
}
