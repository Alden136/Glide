// City lights. Streetlamps and windows come on block by block at dusk and most
// go out after midnight. They follow the real streets, brightest in busy
// districts, and stand on their own canvas between the streets and the cars.
// Until firstOff, lights only come on, so an evening adds to the picture.
const lampSources=new WeakMap(),lampTile=800,firstOff=9.4;
let lampsShown='',lampsReady=0;
// Hours since noon, in steps, or null by day.
function lightTime(){
 if(!darkMap()&&!duskMap())return null;
 if(mapColors()==='Always night')return 9;
 const time=(21+state.clock/15)%24,steps=state.display.performance?2:time<firstOff?6:2;
 return Math.floor(time*steps)/steps;
}
// One light: x, y, rank, color, on, off, on again in the morning. Lights with a
// low rank show first when the map is small.
const lampSize=7;
async function buildLamps(source){
 const {data,city:c,zones}=source,tiles=new Map(),region=!c;
 let seed=c?c.id*7919+17:5;
 const random=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const wave=(x,y)=>{const v=Math.sin(Math.floor(x/350)*127.1+Math.floor(y/350)*311.7)*43758.5;return v-Math.floor(v)};
 const most=c?Math.max(...c.demand):1;
 // How busy a tile is, from its nearest district and the way to the center.
 const busy=(x,y)=>{
   if(region)return .3;
   let near=Infinity,at=0;
   for(const [i,z] of zones.entries()){const d=(z.x-x)**2+(z.y-y)**2;if(d<near){near=d;at=i}}
   return Math.min(1,.2+.5*c.demand[at]/most*Math.exp(-near/9e6)+.55*Math.exp(-Math.hypot(zones[0].x-x,zones[0].y-y)/2400));
 };
 const put=(x,y,lamp)=>{
   const key=Math.floor(x/lampTile)+','+Math.floor(y/lampTile);
   let t=tiles.get(key);if(!t)tiles.set(key,t={i:Math.floor(x/lampTile),j:Math.floor(y/lampTile),busy:busy(x,y),list:[]});
   const r=random(),late=random(),all=late<(lamp?.75:.08+.24*t.busy);
   t.list.push(x,y,random()*(region?.2:(1.25-t.busy)**1.6),lamp?0:r<.68?1:r<.88?2:3,
     5.7+(lamp?.8:1.9)*wave(x,y)+.6*random()-.4*t.busy,all?18+.8*random():lamp?12.5+2*random():firstOff+3.4*late+.8*t.busy,
     !all&&(lamp||r<.3)?16.8+1.1*random():99);
 };
 // Meters between lights on each kind of street.
 const gaps=region?{2:600,3:420,5:420,6:360}:{0:115,1:95,2:105,3:92,4:200,5:190,6:190};
 let started=performance.now();
 for(const [kind,gap] of Object.entries(gaps)){
   const text=data[kind]||'',lit=+kind>1;
   for(let from=text.indexOf('M');from>=0;){
     let to=text.indexOf('M',from+1);if(to<0)to=text.length;
     const p=text.slice(from+1,to).split(/[ ,]/);
     let next=gap*random(),side=random()<.5?1:-1;
     for(let i=2;i<p.length;i+=2){
       const x=+p[i-2],y=+p[i-1],dx=p[i]-x,dy=p[i+1]-y,len=Math.hypot(dx,dy);
       if(!(len>0))continue;
       for(;next<len;next+=gap*(.7+.6*random())){
         side=-side;
         const at=next/len,off=side*(lit?14:20+26*random());
         // Main streets have lamps, and homes and shops behind them.
         put(x+dx*at-dy/len*off,y+dy*at+dx/len*off,lit);
         if(lit&&!region&&+kind<4){const o=-side*(30+30*random());put(x+dx*at-dy/len*o,y+dy*at+dx/len*o,false)}
       }
       next-=len;
     }
     from=to<text.length?to:-1;
     if(performance.now()-started>9){await new Promise(done=>setTimeout(done));started=performance.now()}
   }
 }
 // In order of rank, so that a small map can stop early.
 let done=0;
 for(const t of tiles.values()){
   const list=t.list,order=Array.from({length:list.length/lampSize},(_,i)=>i*lampSize).sort((a,b)=>list[a+2]-list[b+2]);
   t.list=new Float32Array(list.length);
   order.forEach((from,i)=>{for(let n=0;n<lampSize;n++)t.list[i*lampSize+n]=list[from+n]});
   if(++done%60===0)await new Promise(go=>setTimeout(go));
 }
 // Far out, the screen has many more squares than those with lights.
 return [...tiles.values()].sort((a,b)=>a.i-b.i||a.j-b.j);
}
// The lights of a map, once they are worked out.
function lampsOf(set){
 const source=lampSources.get(set);
 if(!source)return null;
 source.work??=buildLamps(source).then(tiles=>{source.tiles=tiles;source.data=null;lampsReady++});
 return source.tiles;
}
const framesHold=(frames,x,y)=>frames.some(([fx,fy,{north,east,south}])=>cityFrames.some(([w,h],i)=>
 x>fx-w&&x<fx+(i&&east||w)&&y>fy-(i&&north||h)&&y<fy+(i&&south||h)));
const lampColors=['#ffc78a','#ffdca3','#f6efe2','#9fd4ff'];
let lampGlow;
function glowSprite(){
 if(lampGlow)return lampGlow;
 lampGlow=document.createElement('canvas');lampGlow.width=lampGlow.height=48;
 const c=lampGlow.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);
 g.addColorStop(0,'#ffb06a50');g.addColorStop(.35,'#ff9c501a');g.addColorStop(1,'#ff9c5000');
 c.fillStyle=g;c.fillRect(0,0,48,48);
 return lampGlow;
}
// Shows the lights by night. Every tile of the streets gets its own.
function paintLights(){
 const el=$('lights'),time=lightTime();
 if(time==null){
   // Work out the first evening's lights in the afternoon.
   if(ready&&hour()>=15&&mapColors()!=='Always day')lampsOf(layers);
   if(!el.hidden){
     el.hidden=true;lampsShown='';
     for(const picture of [painted,nextPicture])for(const t of picture?.tiles.values()||[]){dropTile({lamps:t.lamps});t.lamps=t.lit=null}
   }
   return;
 }
 el.hidden=false;
 const key=[time,lampLook()].join();
 if(painted&&key!==lampsShown){lampsShown=key;keepPainting()}
}
// What the lights depend on besides the hour.
const lampLook=()=>[lampsReady,!!region,!!state.display.performance].join();
const lampsFit=t=>t.lit?.time===lightTime()&&t.lit.look===lampLook();
function lightTile(picture,t){
 const time=lightTime(),look=lampLook(),more=t.lamps&&t.lit.look===look&&time>t.lit.time&&time<=firstOff;
 if(more)drawLamps(t.lamps.getContext('2d'),picture,t,time,t.lit.time);
 else{
   const lamps=blankTile(true);
   drawLamps(lamps.getContext('2d'),picture,t,time);
   Object.assign(lamps.style,{left:t.i*tileSpan+'px',top:t.j*tileSpan+'px'});
   if(picture===painted)$('lights').append(lamps);
   dropTile({lamps:t.lamps});t.lamps=lamps;
 }
 t.lit={time,look};
}
// The lights of a tile at an hour, or only those since an earlier one.
function drawLamps(c,picture,{i,j},time,since){
 const {k,tx,ty,ground,portrait}=picture,calm=!!state.display.performance,scale=lampPx/tileSpan,[x1,y1,x2,y2]=[i*tileSpan,j*tileSpan,(i+1)*tileSpan,(j+1)*tileSpan];
 c.save();c.setTransform(1,0,0,1,0,0);
 if(since==null)c.clearRect(0,0,lampPx,lampPx);
 c.setTransform(scale,0,0,scale,-i*lampPx,-j*lampPx);
 // Far out, a city shrinks faster than its lights thin out. Fewer and softer
 // ones keep it from melting into white. The roads between cities stay lit.
 const far=Math.min(1,k/.025),soft=.62+.38*Math.min(1,k/.045);
 const some=(calm?.5:1)*Math.max(.024,Math.min(1.8,1.05*(k/.17)**1.9)),dot=Math.max(1.15,Math.min(2.7,1.3*(k/.1)**.45)),halo=Math.max(3,Math.min(24,85*k)),close=k>.21;
 // The glow grows every half hour. Smaller steps would be too faint to add up.
 const stage=t=>Math.max(0,Math.min(1,Math.floor((t-6)*2)/6)),dusk=stage(time)-(since==null?0:stage(since));
 // What a light or a glow just outside can still reach.
 const room=halo+dot*2,shine=1500*k,reaches=(l,t,r,b,by)=>x1-by<r&&x2+by>l&&y1-by<b&&y2+by>t;
 const batches=lampColors.map(()=>[]),frames=[[0,0,city()]],past=regionOn(ground);
 const reach=cityFrames[portrait?0:1][portrait?1:0],depth=Math.min(2600,160/k),c0=city();
 const glows=[],hiddenHere=(first,x,y)=>!first&&framesHold(frames,x,y);
 const add=(set,ox,oy,first)=>{
   const tiles=lampsOf(set),most=some*far**(set===region?.15:.6);
   if(!tiles)return;
   const x0=tx+ox*k,y0=ty+oy*k,left=(x1-shine-x0)/k,right=(x2+shine-x0)/k,top=(y1-shine-y0)/k,bottom=(y2+shine-y0)/k;
   const i0=Math.floor(left/lampTile),j0=Math.floor(top/lampTile);
   for(const t of tiles){
     const {i,j,list}=t;
     if(i<i0||i>right/lampTile||j<j0||j>bottom/lampTile)continue;
     // Busy districts glow as a whole, more so as the evening goes on.
     const glow=(t.busy-.62)*dusk*(time>12?.6:1);
     const gx=x0+(i+.5)*lampTile*k,gy=y0+(j+.5)*lampTile*k;
     if(!calm&&glow>.002&&reaches(gx,gy,gx,gy,shine)&&!hiddenHere(first,(i+.5)*lampTile+ox,(j+.5)*lampTile+oy))glows.push([gx,gy,glow]);
     const l=x0+i*lampTile*k,t0=y0+j*lampTile*k,size=lampTile*k;
     if(!reaches(l,t0,l+size,t0+size,room))continue;
     for(let n=0;n<list.length;n+=lampSize){
       if(list[n+2]>most)break;
       if(time<list[n+4]||since!=null&&list[n+4]<=since||time>=list[n+5]&&(time<list[n+6]||time>=18.8))continue;
       const x=list[n],y=list[n+1];
       if(hiddenHere(first,x+ox,y+oy))continue;
       if(first&&!past){
         // Thin out where the streets fade away.
         const v=portrait?y:x,end=Math.max(reach,(portrait?v>0?c0.south:c0.north:v>0?c0.east:c0.west)||0);
         if((end-Math.abs(v))/depth<.25+list[n+2])continue;
       }
       const sx=x0+x*k,sy=y0+y*k;
       // The next lights to show on a closer map start small.
       if(!reaches(sx,sy,sx,sy,room))continue;
       batches[list[n+3]].push(sx,sy,Math.min(1,.15+(most-list[n+2])/(.3*most)));
     }
   }
 };
 add(layers,0,0,true);
 for(const n of ground){add(n.layers,n.dx,n.dy);frames.push([n.dx,n.dy,n.city])}
 if(region&&past)add(region,...cityOffset(cityList[0]));
 c.globalCompositeOperation='lighter';
 for(const [x,y,by] of glows){const r=1500*k;c.globalAlpha=by*.5*soft;c.drawImage(glowSprite(),x-r,y-r,2*r,2*r)}
 c.globalAlpha=soft;
 if(!calm){const g=glowSprite(),s=batches[0];for(let i=0;i<s.length;i+=3){const h=halo*s[i+2];c.drawImage(g,s[i]-h,s[i+1]-h,2*h,2*h)}}
 for(const [kind,s] of batches.entries()){
   const full=kind?dot:dot*.95;
   c.fillStyle=lampColors[kind];
   if(kind&&!calm){c.globalAlpha=.13*soft;for(let i=0;i<s.length;i+=3){const d=full*s[i+2];c.fillRect(s[i]-d*1.5,s[i+1]-d*1.5,d*3,d*3)}}
   c.globalAlpha=(kind?.82:.8)*soft;
   for(let i=0;i<s.length;i+=3){
     const x=s[i],y=s[i+1],d=full*s[i+2];
     if(kind&&close){
       // Close up, a building has a few windows.
       const w=d*.62;
       for(let j=0;j<4;j++)if(((x-tx)*7/k+(y-ty)*13/k+j*5.3|0)%3||!j)c.fillRect(x-w*1.3+(j%2)*w*1.7,y-w*1.3+(j>>1)*w*1.7,w,w);
     }else c.fillRect(x-d/2,y-d/2,d,d);
   }
 }
 c.restore();
}
// Headlights and taillights, for a car that faces right.
function carBeam(c,from,to,y,half,spread,strength=1){
 const g=c.createLinearGradient(from,0,to,0);
 g.addColorStop(0,'rgba(255,246,205,'+.62*strength+')');g.addColorStop(.4,'rgba(255,240,180,'+.2*strength+')');g.addColorStop(1,'rgba(255,240,180,0)');
 c.fillStyle=g;c.beginPath();c.moveTo(from,y-half);c.lineTo(to,y-spread);c.lineTo(to,y+spread);c.lineTo(from,y+half);c.fill();
}
