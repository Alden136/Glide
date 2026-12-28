// City lights. Streetlamps and windows come on block by block at dusk and most
// go out after midnight. They follow the real streets, brightest in busy
// districts, and stand on their own canvas between the streets and the cars.
// Until firstOff, lights only come on, so an evening adds to the picture.
const lampSources=new WeakMap(),lampTile=800,firstOff=9.4;
let lampsShown='',lampsAt=null;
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
 source.work??=buildLamps(source).then(tiles=>{source.tiles=tiles;source.data=null;lampsShown=''});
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
// Paints in the place of the last street picture, so both move together.
let lampsPainted=null;
function paintLights(){
 const el=$('lights'),time=lightTime();
 if(time==null){
   // Work out the first evening's lights in the afternoon.
   if(ready&&hour()>=15&&mapColors()!=='Always day')lampsOf(layers);
   if(!el.hidden){el.hidden=true;lampsShown=''}
   return;
 }
 if(!painted)return;
 const key=painted.key+'|'+!!state.display.performance;
 if(key===lampsShown&&time===lampsAt)return;
 const c=el.getContext('2d'),scale=el.width/(width+2*marginX),was=lampsPainted;
 // Whole pixels, or every light would change its brightness as the map moves.
 const at=[painted.tx+marginX,painted.ty+marginY].map(v=>Math.round(v*scale)),[tx,ty]=at.map((v,i)=>v/scale-(i?marginY:marginX));
 const words=painted.words||[],sets=[layers,...groundBeyond().map(n=>n.layers),region].map(s=>s&&lampSources.get(s)?.tiles);
 const same=[painted.base,painted.past,painted.wide,!!state.display.performance,el.width,el.height].join('|');
 let since=key===lampsShown&&time>lampsAt&&time<=firstOff?lampsAt:null,areas=null;
 // After a drag the lights move along, and only the new ground gets its own.
 if(since==null&&lampsShown&&was?.same===same&&(time===lampsAt||time>lampsAt&&time<=firstOff)&&sets.every((s,i)=>s&&s===was.sets[i]||!s&&!was.sets[i])){
   const dx=at[0]-was.at[0],dy=at[1]-was.at[1];
   if(Math.abs(dx)<el.width*.6&&Math.abs(dy)<el.height*.6){
     c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(el,dx,dy);c.globalCompositeOperation='source-over';
     areas=[[0,0,el.width,dy],[0,el.height+dy,el.width,el.height],[0,Math.max(0,dy),dx,Math.min(el.height,el.height+dy)],[el.width+dx,Math.max(0,dy),el.width,Math.min(el.height,el.height+dy)]].map(([l,t,r,b])=>[Math.max(0,l),Math.max(0,t),r,b]);
     // Names move by themselves. Lights around both the old and new ones are set again.
     const near=(x,y,w,h,cos,sin)=>{const u=(w*Math.abs(cos)+h*Math.abs(sin)+4)*scale,v=(w*Math.abs(sin)+h*Math.abs(cos)+4)*scale;return [Math.floor(x-u),Math.floor(y-v),Math.ceil(x+u),Math.ceil(y+v)]};
     for(const [x,y,...rest] of words)areas.push(near((x+marginX)*scale,(y+marginY)*scale,...rest));
     for(const [x,y,...rest] of was.words)areas.push(near((x+marginX)*scale+dx,(y+marginY)*scale+dy,...rest));
     areas=areas.map(([l,t,r,b])=>[Math.max(0,l),Math.max(0,t),Math.min(el.width,r),Math.min(el.height,b)]).filter(([l,t,r,b])=>r>l&&b>t);
   }
 }
 el.hidden=false;
 const draw=(time,since,areas)=>drawLamps(c,scale,tx,ty,words,time,since,areas);
 if(areas){
   if(areas.length)draw(lampsAt,null,areas);
   if(time>lampsAt)draw(time,lampsAt);
 }else draw(time,since);
 lampsShown=key;lampsAt=time;lampsPainted={at,same,sets,words:words.map(w=>[...w])};
}
// All the lights at an hour, those since an earlier one, or those of some areas.
function drawLamps(c,scale,tx,ty,words,time,since,areas){
 const {k}=painted,el=c.canvas,calm=!!state.display.performance;
 c.save();c.setTransform(1,0,0,1,0,0);
 if(areas){c.beginPath();for(const [l,t,r,b] of areas)c.rect(l,t,r-l,b-t);c.clip()}
 if(since==null)c.clearRect(0,0,el.width,el.height);
 c.setTransform(scale,0,0,scale,marginX*scale,marginY*scale);
 // Far out, a city shrinks faster than its lights thin out. Fewer and softer
 // ones keep it from melting into white. The roads between cities stay lit.
 const far=Math.min(1,k/.025),soft=.62+.38*Math.min(1,k/.045);
 const some=(calm?.5:1)*Math.max(.024,Math.min(1.8,1.05*(k/.17)**1.9)),dot=Math.max(1.15,Math.min(2.7,1.3*(k/.1)**.45)),halo=Math.max(3,Math.min(24,85*k)),close=k>.21;
 // The glow grows every half hour. Smaller steps would be too faint to add up.
 const stage=t=>Math.max(0,Math.min(1,Math.floor((t-6)*2)/6)),dusk=stage(time)-(since==null?0:stage(since));
 // What a light or a glow just outside can still reach.
 const room=halo+dot*2,shine=1500*k,spots=(areas||[[0,0,el.width,el.height]]).map(([l,t,r,b])=>[l/scale-marginX,t/scale-marginY,r/scale-marginX,b/scale-marginY]);
 const reaches=(l,t,r,b,by)=>spots.some(s=>s[0]-by<r&&s[2]+by>l&&s[1]-by<b&&s[3]+by>t);
 const batches=lampColors.map(()=>[]),frames=[[0,0,city()]],portrait=height/width>1.25;
 const ground=groundBeyond(),past=ground.length||region&&painted.past;
 const reach=cityFrames[portrait?0:1][portrait?1:0],depth=Math.min(2600,160/k),c0=city();
 const glows=[],hiddenHere=(first,x,y)=>!first&&framesHold(frames,x,y);
 const hides=(x,y)=>words.some(([wx,wy,w,h,cos,sin])=>{const dx=x-wx,dy=y-wy;return Math.abs(dx*cos+dy*sin)<w&&Math.abs(dy*cos-dx*sin)<h});
 const add=(set,ox,oy,first)=>{
   const tiles=lampsOf(set),most=some*far**(set===region?.15:.6);
   if(!tiles)return;
   const x0=tx+ox*k,y0=ty+oy*k,left=(-marginX-shine-x0)/k,right=(width+marginX+shine-x0)/k,top=(-marginY-shine-y0)/k,bottom=(height+marginY+shine-y0)/k;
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
       if(!hides(sx,sy))batches[list[n+3]].push(sx,sy,Math.min(1,.15+(most-list[n+2])/(.3*most)));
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
