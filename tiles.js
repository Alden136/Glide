// The streets on the screen are square tiles that fit together. A map that
// moves only moves its tiles. New ones are painted a part at a time, before
// they come into view, and nothing that is done is copied or painted again.
// The lights have tiles of their own above the streets, then come the names.
// Below everything lies the whole map with only its main roads, for ground that
// comes into view faster than it can be painted.
const tileSize=256,tileRoom=128;
let tilePx,tileSpan,lampPx; // the side of a tile on its canvas, on the screen and on the canvas of the lights
let painted=null,nextPicture=null,settleMap,movedAt=0,speed=[0,0];
const spareTiles=[],spareLamps=[];
function sizeTiles(){
 tilePx=Math.round(tileSize*pixel);tileSpan=tilePx/pixel;
 // Lights are small and soft, so fewer pixels will do.
 lampPx=Math.round(tileSpan*Math.min(pixel,state.display.performance?1:1.5));
 for(const p of zoomLevels.values())discardLevel(p);
 spareTiles.length=spareLamps.length=0;namesShown='';backdrop=null;
}
function blankTile(lamps){
 const spare=(lamps?spareLamps:spareTiles).pop();
 if(spare)return spare;
 // One more row than needed, so that no gap shows between two streets.
 const canvas=document.createElement('canvas'),px=lamps?lampPx:tilePx+2;
 canvas.width=canvas.height=px;canvas.style.width=canvas.style.height=(lamps?tileSpan:px/pixel)+'px';
 canvas.getContext('2d',{alpha:!!lamps});
 canvas.addEventListener('contextrestored',()=>{clearTimeout(settleMap);settleMap=setTimeout(repaintMap)});
 return canvas;
}
function dropTile({street,lamps}){
 for(const [canvas,spares,most] of [[street,spareTiles,8],[lamps,spareLamps,8]])if(canvas){
   canvas.remove();
   if(spares.length<most)spares.push(canvas);else canvas.width=0;
 }
}
// Past the edge of the city its map ends and that of the region goes on.
const regionOn=ground=>!!region&&(ground.length>0||sameState(cityList[0]));
// The streets, districts and express lines of one area.
function paintStreets(c,picture,area,left=0,top=0){
 const {tx,ty,k,ground,express,portrait,detail,density=pixel}=picture;
 c.setTransform(1,0,0,1,0,0);c.fillStyle=groundColor();c.fillRect(0,0,c.canvas.width,c.canvas.height);
 c.setTransform(density,0,0,density,-left,-top);
 c.translate(tx,ty);c.scale(k,k);c.lineJoin='round';c.lineCap='round';
 function line(p,color,w){c.strokeStyle=color;c.lineWidth=w/k;c.stroke(p)}
 function fill(p,color){c.fillStyle=color;c.fill(p,'evenodd')}
 const a=drawStreetLayers(k,line,fill,area);
 if(regionOn(ground))drawMetro(ground,c,k,line,fill,detail,area);else fadeEdges(c,k,cityFrames[portrait?0:1][portrait?1:0],portrait,city());
 {
   const poly=serviceArea(),owned=state.zones.map(id=>districts[id].bounds);
   const edge=rgbOf(mapTone.edge).join();
   if(mapTone.ground){
     // Ground that is not yours lies in the shade.
     const rest=new Path2D(poly);rest.rect(-4e6,-4e6,8e6,8e6);
     if(regionOn(ground))for(const n of ground)if(n.branch)rest.addPath(n.area,new DOMMatrix([1,0,0,1,n.dx,n.dy]));
     fill(rest,mapTone.halo+'38');
   }
   fill(poly,'rgba('+edge+','+(mapTone.ground?.13:.055)+')');
   c.save(); c.clip(poly,'evenodd');
   for(const j of rough?[2,3]:[0,1,2,3])line(nearPath(layers[j],area,owned),'rgba('+edge+','+(mapTone.ground?.14:.24)+')',[1.4,2,2.3,2.6][j]*a);
   c.restore();
   c.save();
   // Clip traffic highlights to the service districts using those speeds.
   for(const level of [1,2]){
     const areas=new Path2D(),bounds=[];
     for(const id of state.zones)if(trafficLevel(id)===level&&touching(districts[id].bounds,area)){
       areas.addPath(districts[id].outline);bounds.push(districts[id].bounds);
     }
     if(!bounds.length)continue;
     c.save();c.clip(areas);
     line(nearPath(layers['3'],area,bounds),level===2?'#ff7038a0':'#ffb05f40',2.5*a);
     if(level===2)line(nearPath(layers['2'],area,bounds),'#ff703860',1.9*a);
     c.restore();
   }
   // Thin layers of light look like a blur, which phones are slow to draw.
   const border=borderNear(area);
   if(border){
     const edge=rgbOf(mapTone.edge).join();
     for(const [w,shine] of borderGlow)line(border,'rgba('+edge+','+shine+')',w*detail);
     // On colored ground a dark rim sets the line apart from the streets.
     const wide=mapTone.ground?Math.max(2.5,4*detail):2.6*detail;
     if(mapTone.ground)line(border,mapTone.halo+'e0',wide+2.6);
     line(border,mapTone.edge,wide);
   }
   c.restore();
 }
 c.setTransform(density,0,0,density,-left,-top);
 for(const {points} of express){
   c.beginPath();
   for(const pt of points)c.lineTo(tx+pt[0]*k,ty+pt[1]*k);
   c.strokeStyle=mapTone.halo+'b0';c.lineWidth=3.6;c.stroke();
   c.strokeStyle=mapTone.express+'b8';c.lineWidth=1.5;c.stroke();
   const [px,py]=points.at(-1),x=tx+px*k,y=ty+py*k;
   c.fillStyle=mapTone.express;c.beginPath();c.arc(x,y,3.2,0,7);c.fill();
 }
}
// The part of a canvas from (x,y), which lies at (left,top) on the picture.
function paintPart(c,picture,left,top,x,y,w,h){
 const {tx,ty,k,density=pixel}=picture,room=14/k,at=(v,t)=>(v/density-t)/k;
 c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(x,y,w,h);c.clip();
 paintStreets(c,picture,[at(left+x,tx)-room,at(top+y,ty)-room,at(left+x+w,tx)+room,at(top+y+h,ty)+room],left,top);
 c.restore();
}
// What the colors of a tile depend on. Heavy traffic in one district only
// changes the tiles that show it.
const mapTones=()=>[schemeName(),darkMap(),duskMap(),snowCover()].join();
let tonesNow='';
function lookOf(picture,i,j){
 const key=i+','+j,{tx,ty,k}=picture;
 let about=picture.about.get(key);
 if(!about){
   const [l,t,r,b]=[i*tileSpan-tx-9,j*tileSpan-ty-9,(i+1)*tileSpan-tx+9,(j+1)*tileSpan-ty+9].map(v=>v/k);
   // The city fades out at its edges, or meets the region there.
   const {north,east,south,west}=city(),depth=Math.min(2600,160/k),half=cityFrames[picture.portrait?0:1][picture.portrait?1:0],end=v=>Math.max(half,v||0)-depth;
   const inside=cityFrames.some(([w,h],i)=>l>-w&&t>-(i&&north||h)&&r<(i&&east||w)&&b<(i&&south||h));
   const edge=!inside||(picture.portrait?t<-end(north)||b>end(south):l<-end(west)||r>end(east));
   picture.about.set(key,about={edge,zones:state.zones.filter(z=>touching(districts[z].bounds,[l,t,r,b]))});
 }
 return tonesNow+about.zones.map(z=>trafficLevel(z)).join('')+(about.edge?regionOn(picture.ground):'');
}
// The tiles of a picture that the screen shows now, or will with some more
// room around it. The middle comes first.
function tilesIn(picture,room=0,ahead=[0,0]){
 const [x,y]=screen(0,0),r=picture.k/view.k,at=(v,from,base)=>((v-from)*r+base)/tileSpan,list=[];
 const l=at(-room+Math.min(0,ahead[0]),x,picture.tx),t=at(-room+Math.min(0,ahead[1]),y,picture.ty);
 const right=at(width+room+Math.max(0,ahead[0]),x,picture.tx),b=at(height+room+Math.max(0,ahead[1]),y,picture.ty),mx=at(width/2,x,picture.tx)-.5,my=at(midY,y,picture.ty)-.5;
 for(let j=Math.floor(t+1e-6);j<b-1e-6;j++)for(let i=Math.floor(l+1e-6);i<right-1e-6;i++)list.push([i,j,Math.hypot(i-mx,j-my)]);
 return list.sort((a,b)=>a[2]-b[2]);
}
// A new picture of the same map can use the tiles that still have the right colors.
function tileOf(picture,i,j){
 const key=i+','+j,own=picture.tiles.get(key);
 if(picture===painted)return own;
 if(own)return own.look===lookOf(picture,i,j)?own:undefined;
 const t=picture.base===painted?.base&&painted.tiles.get(key);
 return t&&!t.rough&&t.look===lookOf(picture,i,j)?t:undefined;
}
// Whether the streets reach all of the screen, without the map below them.
const covered=()=>!!painted&&painted.k/view.k<4&&tilesIn(painted).every(([i,j])=>painted.tiles.has(i+','+j));
function setTile(picture,i,j,street,look,rough=false){
 const key=i+','+j,old=picture.tiles.get(key),tile={i,j,look,rough,street,lamps:old?.lamps,lit:old?.lit};
 picture.tiles.set(key,tile);
 Object.assign(street.style,{left:i*tileSpan+'px',top:j*tileSpan+'px'});
 if(picture===painted)$('streets').append(street);
 if(old)dropTile({street:old.street});
}
// Paints a quarter of a tile, or all of one with only its main roads.
let half=null;
function paintTile(picture,i,j,quick){
 const look=lookOf(picture,i,j),left=i*tilePx,top=j*tilePx,side=tilePx+2;
 if(quick){
   const street=blankTile();
   rough=true;paintPart(street.getContext('2d'),picture,left,top,0,0,side,side);rough=false;
   setTile(picture,i,j,street,look,true);return;
 }
 if(half?.picture!==picture||half.i!==i||half.j!==j||half.look!==look){
   if(half)dropTile(half);
   half={picture,i,j,look,street:blankTile(),part:0};
 }
 const n=half.part++,mid=side>>1;
 paintPart(half.street.getContext('2d'),picture,left,top,n%2*mid,(n>>1)*mid,mid+side%2,mid+side%2);
 if(half.part===4){const {street}=half;half=null;setTile(picture,i,j,street,look)}
}
// A quick finger can get to the end of the tiles. The next ones follow in the
// same step, as far as there is time. Three in a frame are enough for a phone.
let kept=0;
function keepUp(){
 const began=performance.now();
 for(const [i,j] of tilesIn(painted))if(!painted.tiles.has(i+','+j)){
   if(kept>2||performance.now()-began>5)return;
   paintTile(painted,i,j,true);kept++;
   if(lightTime()!=null)lightTile(painted,painted.tiles.get(i+','+j));
 }
}
// All that the screen needs, at once.
function paintNow(picture){
 for(const [i,j] of tilesIn(picture))if(!tileOf(picture,i,j)){
   const street=blankTile(),side=tilePx+2;
   paintPart(street.getContext('2d'),picture,i*tilePx,j*tilePx,0,0,side,side);
   setTile(picture,i,j,street,lookOf(picture,i,j));
 }
 if(lightTime()!=null)for(const [i,j] of tilesIn(picture)){const t=tileOf(picture,i,j);if(!lampsFit(t))lightTile(picture,t)}
}
function showPicture(picture){
 const old=painted;
 nextPicture=null;painted=picture;
 // New colors only change the streets. The lights stay.
 if(old?.base===picture.base)for(const [key,t] of old.tiles){
   const now=picture.tiles.get(key);
   if(!now){picture.tiles.set(key,t);old.tiles.delete(key)}else if(!now.lamps){now.lamps=t.lamps;now.lit=t.lit;t.lamps=null}
 }
 const all=[...picture.tiles.values()];
 $('streets').replaceChildren(...all.map(t=>t.street));$('lights').replaceChildren(...all.flatMap(t=>t.lamps||[]));
 if(old)for(const t of old.tiles.values())dropTile(t);
 $('map').style.backgroundColor=groundColor();
 slideMap();nameStreets(true);
}
// Moves the painted map to where the view is. By whole pixels it stays sharp.
function slideMap(){
 const [x,y]=screen(0,0),r=view.k/painted.k,whole=v=>r===1?Math.round(v*devicePixelRatio)/devicePixelRatio:v;
 const dx=whole(x-painted.tx*r),dy=whole(y-painted.ty*r),to=dx||dy||r!==1?'translate('+dx+'px,'+dy+'px)'+(r===1?'':' scale('+r+')'):'';
 for(const id of ['streets','lights','names'])$(id).style.transform=to;
 slideZoomPreview(x,y);
 if(backdrop){const s=view.k/backdrop.k;$('backdrop').style.transform='translate('+(x-backdrop.tx*s)+'px,'+(y-backdrop.ty*s)+'px) scale('+s+')'}
}
// The airport and distant cities can make the regional picture hundreds of
// kilometers wide. Keep a few intermediate scales around the camera so a
// pinch doesn't have to magnify that picture to street scale.
const zoomLevels=new Map();
let zoomPreview=null;
function discardLevel(p){
 if(zoomLevels.get(p.k)!==p)return;
 p.canvas.remove();p.canvas.width=0;
 if(zoomPreview===p)zoomPreview=null;
 zoomLevels.delete(p.k);
}
function slideZoomPreview(x,y){
 let best=null;
 if(backdrop&&backdrop.city===city().id&&view.k>backdrop.k*1.45&&view.k<painted.k&&!covered()){
   for(const p of zoomLevels.values()){
     if(p.parts.length||p.city!==city().id||p.place!==painted.place)continue;
     const s=view.k/p.k,dx=x-p.tx*s,dy=y-p.ty*s;
     if(dx>0||dy>0||dx+p.w*s<width||dy+p.h*s<height)continue;
     if(!best||p.k>best.k)best=p;
   }
 }
 if(best!==zoomPreview){
   zoomPreview?.canvas.remove();zoomPreview=best;
   // One continuous map until the new tiles and lights are ready. Keep
   // the interactive markers, vehicles and routes above the preview.
   if(best)$('traffic').before(best.canvas);
 }
 if(best){
   const s=view.k/best.k;
   best.canvas.style.transform='translate('+(x-best.tx*s)+'px,'+(y-best.ty*s)+'px) scale('+s+')';
 }
}
// Fixed zoom steps can be reused in both directions. Just the nearest
// surroundings at each step, with one pixel budget shared by all levels.
function zoomLevelJob(){
 const {ground,express,portrait,place}=painted;
 const levels=[],w=Math.ceil(width*1.55),h=Math.ceil(height*1.55);
 const start=2**Math.floor(Math.log2(view.k*.85));
 for(let k=start;k>backdrop.k*1.12&&k*1.55>=minZoom()&&levels.length<6;k/=2)levels.push(k);
 const budget=state.display.performance?2e6:5e6;
 const density=Math.min(pixel,Math.sqrt(budget/(w*h*Math.max(1,levels.length))));
 const key=backdrop.key;
 for(const p of zoomLevels.values()){
   if(p.key!==key||p.density>density||!levels.includes(p.k)||Math.abs(p.x-view.x)*p.k>width*.22||Math.abs(p.y-view.y)*p.k>height*.22)discardLevel(p);
 }
 for(const k of levels){
   let p=zoomLevels.get(k);
   if(!p){
     const canvas=document.createElement('canvas');
     canvas.width=Math.floor(w*density);canvas.height=Math.floor(h*density);
     canvas.addEventListener('contextrestored',()=>{discardLevel(p);repaintMap()},{once:true});
     Object.assign(canvas.style,{width:w+'px',height:h+'px',transformOrigin:'0 0',pointerEvents:'none'});
     const {x,y}=view,parts=[];
     p={key,city:city().id,place,x,y,w,h,k,ground,express,portrait,canvas,parts,density,
        tx:w/2-x*k,ty:h/2-y*k,detail:Math.min(1,Math.max(.42,k/.105))};
     for(let j=0;j<canvas.height;j+=240)for(let i=0;i<canvas.width;i+=240)
       parts.push([i,j,Math.min(240,canvas.width-i),Math.min(240,canvas.height-j)]);
     zoomLevels.set(k,p);
   }
   if(p.parts.length)return [true,()=>{
     rough=true;
     try{paintPart(p.canvas.getContext('2d',{alpha:false}),p,0,0,...p.parts.pop())}finally{rough=false}
   }];
 }
}
// What to paint next, with whether it can wait.
function nextJob(){
 const moving=performance.now()-movedAt<80,picture=nextPicture&&!(moving&&nextPicture.base===painted.base)?nextPicture:painted;
 const on=picture===painted&&painted.k!==view.k?[]:tilesIn(picture);
 // Finish a tile before another one starts.
 const pick=list=>half?.picture===picture&&list.find(([i,j])=>i===half.i&&j===half.j)||list[0];
 const lacks=([i,j])=>!tileOf(picture,i,j),dull=([i,j])=>{const t=tileOf(picture,i,j);return t&&!lampsFit(t)},dark=lightTime()!=null&&!(picture!==painted&&picture.base===painted.base);
 const paint=(list,quick)=>{const [i,j]=pick(list);return ()=>paintTile(picture,i,j,quick)},light=list=>()=>lightTile(picture,tileOf(picture,...list[0]));
 let list=on.filter(lacks);
 if(list.length)return [false,paint(list,moving&&picture===painted)];
 // A step of the evening can wait for the map to rest, but not lights that were missing.
 if(dark&&(list=on.filter(p=>dull(p)&&!(picture===painted&&tileOf(picture,...p).lit?.look===lampLook()))).length)return [false,light(list)];
 if(picture!==painted)return [false,()=>showPicture(picture)];
 if(!on.length)return null;
 // The side streets that were left out in a hurry.
 if(!moving&&(list=on.filter(([i,j])=>tileOf(picture,i,j).rough)).length)return [false,paint(list)];
 // A little more than the screen shows, most of all where the map is going.
 const ahead=moving?speed.map(v=>Math.max(-tileSpan,Math.min(tileSpan,-v*14))):[0,0],fast=moving&&Math.hypot(...speed)>11;
 const near=tilesIn(picture,tileRoom,ahead),out=near.filter(p=>!on.some(q=>q[0]===p[0]&&q[1]===p[1]));
 if((list=out.filter(p=>lacks(p)||!moving&&tileOf(picture,...p).look!==lookOf(picture,p[0],p[1]))).length)return [true,paint(list,fast)];
 if(dark&&(list=out.filter(p=>!tileOf(picture,...p).lamps)).length)return [true,light(list)];
 if(moving)return [true];
 if((list=near.filter(([i,j])=>tileOf(picture,i,j).rough)).length)return [true,paint(list)];
 if(dark&&(list=near.filter(dull)).length)return [true,light(list)];
 return backdropJob()||zoomLevelJob();
}
// A few steps in each frame, for as long as something is left to do. After a
// slow one the cars get to move for as long as it took.
let painting=0,stepAt=0,restTo=0,waited=false;
function keepPainting(){painting||=requestAnimationFrame(paintStep)}
function paintStep(){
 painting=0;
 if(!painted)return;
 tonesNow=mapTones();
 const now=performance.now(),took=now-stepAt;stepAt=now;
 if(waited&&took>60)restTo=now+took;
 waited=false;
 const first=kept;kept=0;
 for(let n=first;n<3&&(n===first||performance.now()-now<4);n++){
   const job=nextJob();
   if(!job)return;
   const [later,run]=job;
   if(!run||later&&now<restTo)break;
   run();waited=later;
 }
 keepPainting();
}
// Tiles far off the screen make room for others.
function tidyTiles(){
 const keep=new Set(tilesIn(painted,tileRoom+tileSpan*1.5).map(([i,j])=>i+','+j));
 for(const [key,t] of painted.tiles)if(!keep.has(key)){painted.tiles.delete(key);dropTile(t)}
}
// The whole map in a small picture, painted while the map rests. The last one
// of this city stays below until a new one covers it.
let backdrop=null,mapEdge;
function backdropJob(){
 const [l,t,r,b]=mapEdge,{place,ground,portrait}=painted,key=[city().id,place,mapTones(),regionOn(ground),mapEdge.map(Math.round)].join('|');
 if(backdrop?.key!==key){
   const k=Math.min(.06,Math.sqrt((state.display.performance?8e5:2e6)/(r-l)/(b-t))/pixel),el=$('backdrop'),w=Math.ceil((r-l)*k*pixel),h=Math.ceil((b-t)*k*pixel);
   const same=backdrop?.city===city().id;
   if(!same||backdrop.k!==k||backdrop.tx!==-l*k||backdrop.ty!==-t*k||el.width!==w||el.height!==h){
     const last=same&&document.createElement('canvas');
     if(last){last.width=el.width;last.height=el.height;last.getContext('2d').drawImage(el,0,0)}
     el.width=w;el.height=h;Object.assign(el.style,{width:w/pixel+'px',height:h/pixel+'px'});
     const c=el.getContext('2d',{alpha:false});c.fillStyle=groundColor();c.fillRect(0,0,w,h);
     if(last){const s=k/backdrop.k;c.drawImage(last,(-l*k-backdrop.tx*s)*pixel,(-t*k-backdrop.ty*s)*pixel,last.width*s,last.height*s);last.width=0}
   }
   backdrop={key,city:city().id,k,tx:-l*k,ty:-t*k,ground,express:[],portrait,detail:Math.max(.42,k/.105),parts:[]};
   for(let y=0;y<h;y+=320)for(let x=0;x<w;x+=320)backdrop.parts.push([x,y,Math.min(320,w-x),Math.min(320,h-y)]);
   slideMap();
 }
 const part=backdrop.parts.pop();
 return part?[true,()=>{rough=true;paintPart($('backdrop').getContext('2d'),backdrop,0,0,...part);rough=false}]:null;
}
// Names of streets and express routes, and highway shields. They stand where
// the names of districts, last put at `labelBoxes`, leave room.
let namesShown='',namesAt=null,labelBoxes=null;
const nameRoom=130;
function nameStreets(now){
 if(!painted||!now&&painted.k!==view.k||!labelBoxes)return;
 const {k,base,express}=painted,el=$('names').firstChild,[vx,vy]=screen(0,0),r=view.k/k;
 const dx=width/2-(width/2-vx)/r-painted.tx,dy=height/2-(height/2-vy)/r-painted.ty;
 if(namesAt?.base!==base||Math.hypot(dx-namesAt.dx,dy-namesAt.dy)>nameRoom*.4)namesAt={base,dx,dy};
 const c=el.getContext('2d'),screenAt=(x,y)=>[painted.tx+x*k,painted.ty+y*k];
 // The canvas covers the screen and some room, from here.
 const [left,top]=[namesAt.dx,namesAt.dy].map(v=>-8*Math.round((v+nameRoom)/8)),right=left+width+2*nameRoom,bottom=top+height+2*nameRoom;
 const {k:was,tx,ty,list}=labelBoxes,boxes=list.map(([x,y,w])=>[(x-tx)*k/was+painted.tx,(y-ty)*k/was+painted.ty,w]);
 function blocked(x,y,w){return boxes.some(([bx,by,bw])=>Math.abs(x-bx)<w+bw+7&&Math.abs(y-by)<41)}
 const names=[],add=(key,draw)=>names.push([key,draw]);
 if(!noLabels()){
   c.font='600 11.5px '+lettering;
   for(const {points,name,align} of express){
     const [px,py]=screenAt(...points.at(-1)),w=c.measureText(name).width/2,x=align==='right'?px-w:px+w;
     // Above the line, or below it where a district name is in the way.
     const y=[py-13,py+15].find(y=>!boxes.some(([bx,by,bw])=>Math.abs(x-bx)<w+bw+7&&Math.abs(y-by)<26));
     if(!name||y==null)continue;
     add(name+y,()=>{
       c.font='600 11.5px '+lettering;
       c.strokeStyle=mapTone.halo;c.lineWidth=3;c.strokeText(name,x,y);
       c.fillStyle=mapTone.express;c.fillText(name,x,y);
     });
     boxes.push([x,y,w]);
   }
   if(k>=.065)for(const [i,[sx,sy,n]] of city().highways.entries()){
     const [x,y]=screenAt(sx,sy);
     if(x<left||x>right||y<top||y>bottom||blocked(x,y,12))continue;
     add(n+'.'+i,()=>{
       c.save();c.translate(x,y);c.scale(width<=700?.82:1,width<=700?.82:1);
       c.beginPath();c.moveTo(-11,-8);c.lineTo(0,-7);c.lineTo(11,-8);c.quadraticCurveTo(14,7,0,11);c.quadraticCurveTo(-14,7,-11,-8);
       c.fillStyle=n>=25&&n!==40?'#3a4a52':'#30393c';c.fill();
       c.strokeStyle='#8b979b';c.lineWidth=1;c.stroke();c.clip();c.fillStyle=n===25||n===70?'#b0523a':'#5d6b70';c.fillRect(-11,-8,22,4);
       c.font='bold 10px '+lettering;c.fillStyle='#f3f1e6';c.fillText(n,0,2);c.restore();
     });
     boxes.push([x,y,10]);
   }
   if(k>.105&&!fewLabels())for(const [i,[sx,sy,name,angle=0]] of city().streetLabels.entries()){
     const [x,y]=screenAt(sx,sy);
     if(x<left-50||x>right+50||y<top-50||y>bottom+50||blocked(x,y,angle?12:37))continue;
     boxes.push([x,y,angle?12:38]);
     add(i,()=>{
       c.save();c.font='600 '+(k>.19?12:10.5)+'px '+lettering;c.translate(x,y);c.rotate(angle*Math.PI/180);
       c.strokeStyle=mapTone.halo;c.lineWidth=3;c.strokeText(name,0,0);
       c.fillStyle=mapTone.label;c.fillText(name,0,0);c.restore();
     });
   }
 }
 const key=[base,painted.tx,painted.ty,left,top,...names.map(n=>n[0])].join('|');
 if(key===namesShown)return;
 namesShown=key;
 const w=Math.round((width+2*nameRoom)*pixel),h=Math.round((height+2*nameRoom)*pixel);
 if(el.width!==w||el.height!==h){el.width=w;el.height=h;Object.assign(el.style,{width:w/pixel+'px',height:h/pixel+'px'})}
 Object.assign(el.style,{left:left+'px',top:top+'px'});
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
 c.setTransform(pixel,0,0,pixel,-left*pixel,-top*pixel);
 c.textAlign='center';c.textBaseline='middle';
 for(const [,draw] of names)draw();
}
