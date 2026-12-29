// Garages and charging stations stand on the map as small 3D buildings. Each is
// a list of boxes in meters: x runs along the front, y toward the viewer and
// z up.
const blocks=(()=>{
const turn=.56,tilt=.7,turnX=Math.cos(turn),turnY=Math.sin(turn),flat=Math.sin(tilt),rise=Math.cos(tilt);
const solid=(x,y,z=0)=>[x*turnX-y*turnY,(x*turnY+y*turnX)*flat-z*rise];
const shade=(hex,by)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*by))).toString(16).padStart(2,'0')).join('');
const paint=(points,fill,more='')=>'<path fill="'+fill+'" '+more+'d="M'+points.map(p=>solid(...p).map(v=>+v.toFixed(2)).join(' ')).join('L')+'Z"/>';
// Panels on the three sides that can be seen.
const onTop=(x,y,w,d,z,fill,more)=>paint([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,more);
const onFront=(x,z,w,h,y,fill,more)=>paint([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],fill,more);
const onSide=(y,z,d,h,x,fill,more)=>paint([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],fill,more);
// The way to the viewer, and what faces that way.
const toward=[turnY*rise,turnX*rise,flat],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const gray=hex=>{const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),m=(r+g+b)/3;return '#'+[r,g,b].map(v=>Math.round(v*.35+m*.65).toString(16).padStart(2,'0')).join('')};
// Everything else depends on the time of day. What is not yours is faded.
function at(light,faded=false){
 const lit=light!=='day'&&!faded,dim=(light==='night'?.62:light==='dusk'?.78:1)*(faded?.7:1),tone=(hex,by=1)=>shade(faded?gray(hex):hex,by*dim);
 const box=(x,y,w,d,h,color,roof=color,z=0)=>
  // The shadow falls behind and to the right.
  (z?'':paint([[x+w,y+d,0],[x+w+h*.4,y+d-h*.16,0],[x+w+h*.4,y-h*.16,0],[x+w,y,0]],'#05090b80'))+
  onSide(y,z,d,h,x+w,tone(color,.62))+onFront(x,z,w,h,y+d,tone(color,.88))+onTop(x,y,w,d,z+h,tone(roof));
 // A car that faces the front, or to the right on a street.
 const car=(x,y,color,right=false)=>right?box(x,y,3.6,1.9,.8,color)+box(x+.9,y+.2,1.8,1.5,.6,'#26343a','#26343a',.8)+(lit?onSide(y+.15,.35,.45,.3,x+3.6,'#fff3c4')+onSide(y+1.3,.35,.45,.3,x+3.6,'#fff3c4'):''):
  box(x,y,1.9,3.6,.8,color)+box(x+.2,y+.9,1.5,1.8,.6,'#26343a','#26343a',.8)+
  (lit?onFront(x+.15,.35,.45,.3,y+3.6,'#fff3c4')+onFront(x+1.3,.35,.45,.3,y+3.6,'#fff3c4'):'');
 // The lot, with a yellow curb.
 const lot=(w,d,ground='#3a474c',curb='#ffc814')=>onSide(0,-.6,d,.6,w,tone('#1b2427'))+onFront(0,-.6,w,.6,d,tone(curb,.92))+onTop(0,0,w,d,0,tone(ground,light==='night'?1.2:1));
 // Slanted and round shapes: faces with a color and a rough outward direction.
 // A color with ! in front shines by itself.
 const form=faces=>faces.map(([points,color,out])=>{
  const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const size=Math.hypot(...n)*(dot(n,out)<0?-1:1)||1;n=n.map(v=>v/size);
  if(dot(n,toward)<.01)return null;
  const by=n[0]**2*(n[0]>0?.62:.96)+n[1]**2*(n[1]>0?.88:.72)+n[2]**2,fill=color[0]==='!'?color.slice(1):tone(color,by);
  return [points.reduce((sum,p)=>sum+dot(p,toward),0)/points.length,paint(points,fill,'stroke="'+fill+'" stroke-width=".1" ')];
 }).filter(Boolean).sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join('');
 return {lit,tone,box,car,lot,form};
}
return {solid,shade,paint,onTop,onFront,onSide,toward,at};
})();
const garageModel=(()=>{
const {solid,shade,paint,onTop,onFront,onSide,at}=blocks;
// What a garage of each size is made of: the lot, the hall with its doors,
// and an office with its floors.
const garagePlans=[
 {lot:[9,9.5],hall:[1.2,1,6.4,5,3.2],doors:1},
 {lot:[13,10.5],hall:[1,1,10.5,5.5,3.6],doors:2},
 {lot:[17,11.5],hall:[1,1,11,6.5,4],doors:3,office:[12.6,1.5,3.4,5,5.6,2]},
 {lot:[21,12.5],hall:[1,1,14.2,7.5,4.4],doors:4,office:[15.8,1.2,4.2,6,8.6,3]},
 {lot:[24,14],hall:[1,1,15.5,8.5,5],doors:4,office:[17.2,1.2,5.4,7,13.5,5]},
 {lot:[28,16],hall:[1,1,18.5,9.5,5.6],doors:5,office:[20.2,1.2,6.4,7.5,20,7]}
];
return function(tier,extras=[],light='day'){
 const {lot:[lw,ld],hall:[x,y,w,d,h],doors,office}=garagePlans[tier],has=k=>extras.includes(k);
 const {lit,tone,box,car,lot}=at(light),glow=lit?'#ffdc7a':'#3d5358',front=y+d;
 let art=lot(lw,ld);
 // The hall: gray walls under a taxi yellow roof.
 art+=box(x,y,w,d,h,'#c3ccca','#ffc814');
 art+=onSide(y,h-.7,d,.7,x+w,tone('#ffc814',.66))+onFront(x,h-.7,w,.7,front,tone('#ffc814',.92));
 art+=onTop(x+.5,y+.5,w-1,d-1,h,tone('#ffc814',.86));
 const bay=w/doors;
 for(let i=0;i<doors;i++){
  const wash=has(carWash)&&i===doors-1,left=x+bay*i+bay*.14,wide=bay*.72;
  if(lit)art+=paint([[left,front,0],[left+wide,front,0],[left+wide+.4,front+2.6,0],[left-.4,front+2.6,0]],wash?'#5fd0ff40':'#ffdc7a45');
  if(wash)art+=onFront(left,0,wide,h*.62,front,tone('#2aa7e0',lit?1.6:1));
  else{
   // Behind the slats is the open hall. They go up one by one from the ground.
   art+='<g class="door">'+onFront(left,0,wide,h*.62,front,lit?'#fff6d6':'#080c0d')+onFront(left+wide*.2,.3,wide*.6,h*.3,front,lit?'#c79a3a':'#1d2a2e');
   for(const [n,[from,to]] of [[0,.2],[.2,.36],[.36,.5],[.5,.62]].entries())art+='<g class="slat s'+n+'">'+onFront(left,h*from,wide,h*(to-from)+.02,front,lit?'#ffdc7a':'#1c2629')+(n?onFront(left,h*from,wide,.13,front,lit?'#c79a3a':'#45555a'):'')+'</g>';
   // Where the way is free, a car comes out.
   if(tier&&i!==0&&!(i===2&&tier>2))art+='<g class="out">'+car(left+wide/2-.95,front+.2,i%2?'#1fd6a0':'#ffc814')+'</g>';
   art+='</g>';
  }
  if(wash)for(const s of [.22,.5,.78])art+=onFront(left+wide*s-.16,.2,.32,h*.52,front,'#dff5ff');
 }
 if(has(solarRoof)){
  const rows=2,cols=Math.max(2,Math.round(w/3)),cw=(w-1.4)/cols,rd=(d-1.4)/rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const px=x+.7+c*cw,py=y+.7+r*rd,a=cw-.3,b=rd-.4;
   art+=paint([[px,py,h+1],[px+a,py,h+1],[px+a,py+b,h+.25],[px,py+b,h+.25]],tone('#1f5fae',1.1),'stroke="'+tone('#9fd0ff')+'" stroke-width=".16" ');
  }
 }else if(tier)for(let i=0;i<doors;i++)art+=onTop(x+bay*i+bay*.3,y+d*.3,bay*.4,d*.4,h+.05,lit?'#ffe9a8':tone('#8fd3dc'));
 if(!tier){ // a pitched roof for the first one
  const mid=y+d/2,top=h+1.9,l=x-.35,r=x+w+.35,a=y-.35,b=front+.35;
  art+=paint([[r,a,h],[r,b,h],[r,mid,top]],tone('#c3ccca',.62))+paint([[l,a,h],[r,a,h],[r,mid,top],[l,mid,top]],tone('#ffc814',.8))+paint([[l,b,h],[r,b,h],[r,mid,top],[l,mid,top]],tone('#ffc814'));
 }
 if(office){
  const [ox,oy,ow,od,oh,floors]=office,step=oh/floors;
  art+=box(ox,oy,ow,od,oh,'#54727a','#93a5a8');
  for(let f=0;f<floors;f++){
   const on=(f*5+tier)%3!==0,pane=lit?(on?glow:'#33474d'):'#a9e2e6';
   art+=onFront(ox+.4,step*f+step*.28,ow-.8,step*.44,oy+od,pane)+onSide(oy+.4,step*f+step*.28,od-.8,step*.44,ox+ow,lit?(on?shade(glow,.8):'#26373c'):'#5f9aa2');
  }
  art+=onSide(oy,oh-.5,od,.5,ox+ow,tone('#ffc814',.66))+onFront(ox,oh-.5,ow,.5,oy+od,tone('#ffc814',.95));
  if(tier>3)art+=box(ox+ow*.3,oy+od*.3,ow*.4,od*.35,1.3,'#c3ccca','#e3e8e4',oh);
  if(tier>4){art+=box(ox+ow*.46,oy+od*.44,.35,.35,5,'#e3e8e4','#e3e8e4',oh+1.3);const [mx,my]=solid(ox+ow*.5,oy+od*.48,oh+6.6);art+='<circle cx="'+mx.toFixed(2)+'" cy="'+my.toFixed(2)+'" r=".7" fill="#ff7a3d"/>'}
 }
 // What stands on the lot in front.
 const yard=front+.9;
 if(has(workshop)){art+=box(.8,yard+.1,3.2,2.3,2.3,'#ff7a3d');art+=onFront(1.4,0,2,1.5,yard+2.4,lit?'#ffdc7a':'#1c2629')}
 else if(tier)art+=car(x+bay*.5-.95,yard,'#1fd6a0');
 else art+=car(x+w/2-.95,yard-.3,'#ffc814');
 if(tier>2)art+=car(x+bay*2.5-.95,yard,'#ffc814');
 if(has(quickPlugs))for(let i=0;i<3;i++){art+=box(x+w*.42+i*1.5,ld-1.3,.7,.6,2.1,'#e3e8e4');art+=onFront(x+w*.42+i*1.5+.12,1.1,.46,.7,ld-.7,'#1dffb1')}
 // Gray battery cabinets with a charge light, beside the hall.
 if(has(powerBank))for(let i=0;i<2;i++){const bx=.7+i*1.7;art+=box(bx,ld-1.7,1.4,1.1,2.4,'#dfe6e4','#1fbf8f');for(let j=0;j<3;j++)art+=onFront(bx+.25,.4+j*.65,.9,.4,ld-.59,'#1dffb1')}
 if(has(publicParking)){
  const px=lw-3.4;
  for(let i=0;i<3;i++)art+=onTop(px-1.5+i*2,ld-3.6,.16,3,0,tone('#dfe6e4'));
  art+=box(px+1.5,ld-1.2,.3,.3,3.6,'#dfe6e4');art+=onFront(px+.35,3.4,2.6,2.6,ld-.9,'#2f6fde','stroke="#fff" stroke-width=".25" ')+onFront(px+1.05,3.8,.42,1.8,ld-.89,'#fff')+onFront(px+1.05,5.2,1.2,.4,ld-.89,'#fff')+onFront(px+1.05,4.4,1.2,.4,ld-.89,'#fff')+onFront(px+1.9,4.4,.42,1.2,ld-.89,'#fff');
 }
 // Frame the lot and everything above it.
 const tall=Math.max(h+2,(office?.[4]||0)+(tier>4?7.6:tier>3?1.6:0)),left=solid(0,ld)[0],right=solid(lw,0)[0]+1.5,bottom=solid(lw,ld,-.6)[1],top=Math.min(solid(x,y,h+2)[1],office?solid(office[0],office[1],tall)[1]:0);
 const [midX,midY]=solid(lw/2,ld/2);
 // The middle of the lot stands on the curb. The charging station goes at its near left corner.
 return {tall:(bottom-top)/(right-left),x:(midX-left)/(right-left),y:(midY-top)/(right-left),corner:(solid(0,ld)[1]-midY)/(right-left),
  svg:modelSvg(art,left,top,right,bottom)};
};
})();
// A charging station: plugs under a yellow roof with a bolt on it. The numbers
// are the most plugs a station of each size has, its posts and its roofs.
const stationPlans=[[2,2,1],[6,3,1],[12,5,1],[1/0,5,2]];
const stationSize=(ports,kind=fastHub)=>kind===curbPlugs?+(ports>4):kind===swapStation?+(ports>8):stationPlans.findIndex(([most])=>ports<=most);
const stationModel=(()=>{
const {solid,paint,onTop,onFront,onSide,at}=blocks,bolt=[[.62,0],[.14,.56],[.45,.56],[.36,1],[.86,.41],[.54,.41]];
return function(size,light='day'){
 const [,posts,roofs]=stationPlans[size],{lit,tone,box,car,lot}=at(light),bay=2.7,w=posts*bay+.6,deep=9.4,lw=w+1.6,ld=roofs*deep+.4;
 let art=lot(lw,ld);
 for(let r=0;r<roofs;r++){
  const x=.8,y=.9+r*deep,d=4.4,front=y+d,z=4;
  art+='<g class="hum'+(lit?' lit':'')+'">'+paint([[x,y,0],[x+w,y,0],[x+w+.3,front+2.4,0],[x-.3,front+2.4,0]],lit?'#1dffb12e':'#1dffb166')+'</g>';
  for(let i=0;i<=posts;i++)art+=onTop(x+.2+i*bay,front-.2,.16,4,0,tone('#dfe6e4',.8));
  art+=box(x+.3,y+.3,.4,.4,z,'#c3ccca')+box(x+w-.7,y+.3,.4,.4,z,'#c3ccca');
  for(let i=0;i<posts;i++){
   const px=x+.3+i*bay+bay/2-.55;
   art+=box(px,front-1.1,1.1,.8,2.7,'#e3e8e4')+onFront(px+.2,1.35,.7,.95,front-.3,lit?'#1dffb1':'#12c98a')+'<g class="juice">'+onFront(px,1.1,1.1,1.5,front-.29,'#c8ffea')+'</g>';
  }
  art+=onSide(y,z,d,.6,x+w,tone('#ffc814',.66))+onFront(x,z,w,.6,front,tone('#ffc814',.92))+onTop(x,y,w,d,z+.6,tone('#ffc814',lit?1.15:1));
  const tall=3.7,wide=3.5,bx=x+w/2-wide/2,by=y+(d-tall)/2;
  art+=paint(bolt.map(([a,b])=>[bx+a*wide,by+b*tall,z+.62]),'#14191b')+'<g class="juice bolt">'+paint(bolt.map(([a,b])=>[bx+a*wide,by+b*tall,z+.63]),'#ffffff')+'</g>';
  // The first post stays free on a small station.
  for(let i=r?0:1;i<posts;i+=2)art+=car(x+.3+i*bay+bay/2-.95,front+.35,(i+r)%4===1?'#1fd6a0':'#ffc814');
 }
 return framed(art,lw,ld,solid(.8,.9,4.7)[1]);
};
})();
const modelSvg=(art,left,top,right,bottom)=>'<svg viewBox="'+[left,top,right-left,bottom-top].map(v=>v.toFixed(2)).join(' ')+'" aria-hidden="true">'+art+'</svg>';
// Frame a model: the part of the picture it fills, and where its middle and its
// near right corner are. The middle stands on the curb. Beside a garage, the
// corner of a station touches it.
function framed(art,lw,ld,top,extra=1.2){
 const {solid}=blocks,left=solid(0,ld)[0],right=solid(lw,0)[0]+extra,bottom=solid(lw,ld,-.6)[1];
 const part=([x,y])=>[(x-left)/(right-left),(y-top)/(right-left)];
 return {tall:(bottom-top)/(right-left),middle:part(solid(lw/2,ld/2)),corner:part(solid(lw+.7,ld)),
  svg:modelSvg(art,left,top,right,bottom)};
}
// Curb plugs: slim posts along the sidewalk, with cars parked in the street.
function curbModel(size,light='day'){
 const {onTop,onFront,at,solid}=blocks,{lit,tone,box,car,lot}=at(light),posts=size?3:2,bay=5.2,lw=posts*bay+.6,ld=6.2;
 let art=lot(lw,ld,'#333e43','#8f9a9c')+onTop(0,0,lw,2.5,.02,tone('#7f8b8d'))+onTop(0,2.5,lw,.25,.03,tone('#ffc814'));
 for(let i=1;i<posts;i++)art+=onTop(.3+i*bay-.08,3,.16,2.9,.03,tone('#dfe6e4',.8));
 for(let i=0;i<posts;i++){
  const x=.3+i*bay+2;
  art+='<g class="hum'+(lit?' lit':'')+'">'+onTop(x-1.3,2.9,3.8,2.8,.04,lit?'#1dffb12e':'#1dffb166')+'</g>'+
   box(x,1.2,.75,.65,2.9,'#e3e8e4','#ffc814')+onFront(x+.13,1.7,.5,.8,1.86,lit?'#1dffb1':'#12c98a')+'<g class="juice">'+onFront(x,1.45,.75,1.3,1.87,'#c8ffea')+'</g>';
  if(i)art+=car(x-1.1,3.4,i%2?'#ffc814':'#1fd6a0',true);
 }
 return framed(art,lw,ld,solid(0,0,3.9)[1]);
}
// A swap station: a car drives into the bay, beside a rack of full packs.
function swapModel(size,light='day'){
 const {onTop,onFront,at,solid}=blocks,{lit,tone,box,car,lot}=at(light),bays=size+1,h=4.4,rack=4.6,w=bays*4.4+rack+.6,d=6,lw=w+1.6,ld=11.4,x=.8,y=.8,front=y+d;
 let art=lot(lw,ld)+box(x,y,w,d,h,'#d5dddb','#1fbf8f');
 // Panels on the roof, and a battery sign.
 art+=onTop(x+.5,y+.5,w-1,d-1,h+.02,tone('#17323a'));
 for(let i=1;i<bays+2;i++)art+=onTop(x+.5+i*(w-1)/(bays+2)-.06,y+.5,.12,d-1,h+.03,tone('#1fbf8f'));
 for(let i=0;i<bays;i++){
  const bx=x+.6+i*4.4;
  art+=onFront(bx,0,3.6,3.3,front+.02,tone('#11181b'))+onFront(bx,3.3,3.6,.3,front+.03,lit?'#1dffb1':tone('#ffc814'))+
   '<g class="hum'+(lit?' lit':'')+'">'+onTop(bx,front,3.6,3.9,.03,lit?'#1dffb12e':'#1dffb166')+'</g>';
  if(i===0)art+=car(bx+.85,front-.4,'#ffc814');
 }
 const rx=x+w-rack;
 for(let r=0;r<3;r++)for(let i=0;i<3;i++){
  const px=rx+.35+i*1.35,pz=.5+r*1.22;
  art+=onFront(px,pz,1.1,.95,front+.02,tone('#26343a'))+onFront(px+.14,pz+.16,.82,.62,front+.03,(r*3+i)%4===3?tone('#ffc814'):lit?'#1dffb1':'#12c98a')+
   '<g class="juice">'+onFront(px,pz,1.1,.95,front+.04,'#c8ffea')+'</g>';
 }
 return framed(art,lw,ld,Math.min(solid(x,y,h)[1],solid(0,0)[1]),2.4);
}
// The biggest garage of a district stands for all of them there.
const garageWidth=(tier,k)=>Math.max(24,Math.min(86,20+k*180))*(.84+tier*.09);
const garageLight=()=>darkMap()?'night':duskMap()?'dusk':'day';
const modelCache=new Map(),garageKey=(tier,addons,light)=>[tier,[...addons].sort().join('+'),light].join();
function garageLook(tier,addons,light){
 const key=garageKey(tier,addons,light);
 if(!modelCache.has(key))modelCache.set(key,garageModel(tier,addons,light));
 return modelCache.get(key);
}
function stationLook(kind,size,light){
 const key=['station',kind,size,light].join(' ');
 if(!modelCache.has(key))modelCache.set(key,[curbModel,stationModel,swapModel][kind](size,light));
 return modelCache.get(key);
}
// `corner` is the near left corner of the garage, if there is one.
function placeStation(z,zone,k,corner){
 const kind=kindAt(zone),size=stationSize(state.ports[zone],kind),light=garageLight(),m=stationLook(kind,size,light),el=z.hub;
 const w=Math.max(25,Math.min(70,17+k*170))*(.9+size*.12),h=w*m.tall,key=(kind===fastHub?'':'k'+kind+' ')+size+','+light;
 const [x,y]=corner||screen(...stops[chargers[zone]].point),[ax,ay]=corner?m.corner:m.middle;
 if(el.dataset.model!==key){el.dataset.model=key;el.innerHTML=m.svg}
 el.style.width=w+'px';el.style.height=h+'px';
 const left=x-w*ax+w/2,top=y-w*ay+h/2;
 el.style.left=left+'px';el.style.top=top+'px';z.stationBox=[left,top,w/2,h/2];
}
// Where many stand close together, only a couple of them show. A building shows
// from the zoom at which at most one that matters more is still this close to
// it, and none is so close that they touch. So zooming in only adds some, and
// moving the map changes nothing.
const elbowRoom=110,shoulderRoom=70;
let showFrom=new Map(),showKey='';
const uncrowded=(zone,k)=>k>=(showFrom.get(zone)??0);
function spaceBuildings(){
 const key=[city().id,state.zones.map(z=>state.ports[z]||0),state.depots.map(s=>s.zone+':'+s.tier),state.zones,chargers.length].join('|');
 if(showKey===key)return;
 // The biggest depots come first, then the stations with the most plugs.
 const rank={};
 for(const z of state.zones)rank[z]=state.ports[z]||0;
 for(const s of state.depots)rank[s.zone]=Math.max(rank[s.zone]||0,1000+100*s.tier+(state.ports[s.zone]||0));
 const list=state.zones.filter(z=>stops[chargers[z]]&&rank[z]).sort((a,b)=>rank[b]-rank[a]||a-b).map(z=>[z,...stops[chargers[z]].point]);
 showKey=key;
 showFrom=new Map(list.map(([z,x,y],i)=>{
   const [first=Infinity,second=Infinity]=list.slice(0,i).map(o=>Math.hypot(o[1]-x,o[2]-y)).sort((a,b)=>a-b);
   return [z,Math.max(shoulderRoom/first,elbowRoom/second)];
 }));
}
// Where a pin of this half width and height can stand: here, or as little up
// or down as it takes to clear names, other pins, stations and garages.
function freeSpot(x,y,w,h,boxes,zones=districts){
 const near=[];
 for(const z of zones)for(const b of [z.hub.hidden?null:z.stationBox,z.depot.hidden?null:z.garageBox])if(b)near.push(b);
 for(const [bx,by,bw,bh=11] of boxes)near.push([bx,by,bw,bh]);
 const way=near.filter(([bx,,bw])=>Math.abs(bx-x)<bw+w),reach=h*2+34;
 for(let d=0;d<=reach;d+=3)for(const to of d?[y-d,y+d]:[y])if(!way.some(([,by,,bh])=>Math.abs(by-to)<bh+h))return to;
 return null;
}
function placeGarage(z,zone,k){
 const sites=state.depots.filter(s=>s.zone===zone),el=z.depot;
 el.hidden=!sites.length||!stops.length||fewLabels()||metroOn()&&k<.025||!uncrowded(zone,k);
 if(el.hidden)return;
 const {tier,addons=[]}=sites.reduce((a,b)=>b.tier>a.tier?b:a),light=garageLight(),key=garageKey(tier,addons,light);
 const m=garageLook(tier,addons,light),w=garageWidth(tier,k),[x,y]=screen(...stops[chargers[zone]].point);
 if(el.dataset.model!==key){el.dataset.model=key;el.innerHTML=m.svg}
 el.dataset.count=sites.length>1?sites.length:'';
 el.style.width=w+'px';el.style.height=w*m.tall+'px';
 el.style.left=x-w*m.x+'px';el.style.top=y-w*m.y+'px';
 z.garageBox=[x-w*m.x+w/2,y-w*m.y+w*m.tall/2,w/2,w*m.tall/2];
 el.setAttribute('aria-label',(sites.length>1?sites.length+' depots':facilities[tier][0])+' in '+z.name+' · Manage');
 return [x-w*m.x,y+w*m.corner];
}
