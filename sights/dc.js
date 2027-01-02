// The places of Washington, D.C.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,grove,word,spotlight})=>{
const flat=frame(0,0),pi=Math.PI,front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// Names on a wall that faces the front or the right, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
// The same scatter every time.
const dice=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// People standing around, with shirts of their own colors, and street lamps.
const people=(list,tone,glow)=>lines(list.map(([x,y,,z=0])=>[[x,y,z],[x,y,z+.8]]),tone('#3d4a52',glow?1.4:1),.34)+[...new Set(list.map(p=>p[2]))].map(c=>lines(list.filter(p=>p[2]===c).map(([x,y,,z=0])=>[[x,y,z+.75],[x,y,z+1.35]]),tone(c,glow?1.35:1),.54)).join('')+lines(list.map(([x,y,,z=0])=>[[x,y,z+1.82],[x,y,z+1.87]]),tone('#d9b08c',glow?1.3:1),.44);
const lamps=(list,tone,glow,h=3)=>lines(list.map(([x,y,z=0])=>[[x,y,z],[x,y,z+h]]),tone('#3a4246'),.2)+lines(list.map(([x,y,z=0])=>[[x,y,z+h+.2],[x,y,z+h+.25]]),glow?'#fff0c2':tone('#e9ebe4'),.66);
// Joins shapes of one style into one, unless something between them in the
// drawing order touches them. A stadium has hundreds of faces in few colors.
const joined=svg=>{
 const out=[],apart=(a,b)=>a[0]>b[2]||b[0]>a[2]||a[1]>b[3]||b[1]>a[3];
 for(const part of svg.split(/(?=<)/)){
  const [,style,d]=part.match(/^<path ((?:fill="none" )?(?:fill|stroke)="#\w{6}"[^>]*?) d="([^"]*)"\/>$/)||[];
  if(!style){const at=[...part.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)],open=part.startsWith('<path')&&at.length;out.push({part,boxes:[open?[Math.min(...at.map(m=>+m[1])),Math.min(...at.map(m=>+m[2])),Math.max(...at.map(m=>+m[1])),Math.max(...at.map(m=>+m[2]))]:[-1e9,-1e9,1e9,1e9]]});continue}
  const filled=!style.startsWith('fill="none"'),pad=(+style.match(/stroke-width="([\d.]+)"/)?.[1]||0)/2,boxes=[];
  // All shapes go around the same way, so ones that overlap leave no hole.
  const shape=d.split(/(?=M)/).map(sub=>{
   const p=sub.replace(/[MZ]/g,'').split('L'),q=p.map(v=>v.trim().split(' ').map(Number)),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);
   boxes.push([Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad]);
   return filled&&q.reduce((sum,[x,y],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-a*y},0)<0?'M'+p.reverse().join('L')+'Z':sub}).join('');
  let k=out.length-1;
  while(k>=0&&out[k].style!==style&&out[k].boxes.every(a=>boxes.every(b=>apart(a,b))))k--;
  if(k>=0&&out[k].style===style){out[k].d+=shape;out[k].boxes.push(...boxes)}else out.push({style,d:shape,boxes});
 }
 return out.map(o=>o.part||'<path '+o.style+' d="'+o.d+'"/>').join('');
};
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A row of columns along the front, with a cap and a foot.
const columns=(list,z,h,tone,color='#ddd6c4',wide=.8)=>lines(list.map(([x,y])=>[[x,y,z],[x,y,z+h]]),tone(color,.94),wide)+lines(list.map(([x,y])=>[[x+wide*.22,y,z+.1],[x+wide*.22,y,z+h-.1]]),tone(color,.76),wide*.3)+lines(list.flatMap(([x,y])=>[[[x-wide*.5,y,z+h],[x+wide*.5,y,z+h]],[[x-wide*.5,y,z+.12],[x+wide*.5,y,z+.12]]]),tone(color,1),wide*.42);
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
// A dome in rows, and umbrellas on a beach or a terrace.
const dome=(x,y,r,z,h,color,{n=16,rows=5}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*pi/2/rows)),z+h*Math.sin(q*pi/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
// Flat drawings moved up, for trees on a hill or a roof.
const lift=(svg,z)=>{const by=solid(0,0,z)[1]-solid(0,0,0)[1];return svg.replace(/ d="([^"]*)"/g,(_,d)=>' d="'+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>x+' '+ +(+y+by).toFixed(2))+'"')};
// The flag of the United States on a pole, and small ones around a plaza.
const flagpole=(x,y,z,h,tone,glow,s=1)=>{const on=(c,by=1)=>glow?c:tone(c,by),f=(u,v)=>[x+u*3.6*s,y+Math.sin(u*5)*.16*s,z+h-2.1*s+v*2*s+Math.sin(u*4)*.12*s],strip=(v,w)=>[...[0,.25,.5,.75,1].map(u=>f(u,v)),...[1,.75,.5,.25,0].map(u=>f(u,v+w))];
 return line([[x,y,z],[x,y,z+h]],tone('#c9cfcd'),+(.24*s).toFixed(2))+paint(strip(0,1),on('#ece8dc'))+panes([0,1,2,3].map(i=>strip(i*2/7,1/7)),on('#a8433f'))+paint([f(0,3/7),f(.42,3/7),f(.42,1),f(0,1)],on('#3b4f7a'))};
// A wall in the light of floodlights at night: its own color, shaded by where it
// faces. `around` does so for a ring of `n` faces.
const beam=(hex,by)=>'!#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*by)).toString(16).padStart(2,'0')).join('');
const around=(hex,n,by=.94)=>i=>{const m=2*pi*(i+.5)/n,c=Math.cos(m),s=Math.sin(m);return beam(hex,by*(c*c*(c>0?.66:.96)+s*s*(s>0?.9:.74)))};
// Trees in blossom.
const blossom=(list,tone)=>grove(list,tone,'#dda3b2');
const places={
 // The Capitol from the Mall: the terrace with its two stairs, the long white
 // front and the iron dome with Freedom on top.
 uscapitol:{lot:[82,50],ground:'#7d985a',scale:1.7,draw({form,tone,glow,lit}){
  const wall=glow?'#f2ead8':'#e6e1d5',pale=glow?'#f8f1e1':'#f0ece2',top=glow?'#b9b3a2':'#b4b8ae',trim=glow?'#d8cfb9':'#cdc7b8',dark=glow?'#ffdc98':lit?tone('#4b545c'):tone('#7f8a90'),tz=3.2;
  let art=paint(slab(5,40,72,3.4),tone('#cfc8b7'))+paint(slab(36,40,10,10),tone('#cfc8b7'));
  const box=(x,y,w,d,z,h,c=wall,r=top)=>form(cube(x,y,w,d,z,h,c,r));
  // A floor of walls with a cornice and a low rail around its roof.
  const block=(x,y,w,d,z,h)=>box(x,y,w,d,z,h)+form([...cube(x-.3,y-.3,w+.6,d+.6,z+h,.45,pale,top),...cube(x,y,w,d,z+h+.45,.5,trim,top)]);
  const rows=(x,y,w,d,z,h,n,m)=>panes([0,1].flatMap(k=>[...Array.from({length:n},(_,i)=>(k?patch:arch)(front(y+d+.03),x+(i+.3)*w/n,z+.5+k*h*.52,w/n*.4,h*(k?.26:.38))),...Array.from({length:m},(_,i)=>(k?patch:arch)(right(x+w+.03),y+(i+.3)*d/m,z+.5+k*h*.52,d/m*.4,h*(k?.26:.38)))]),dark);
  // The terrace with its row of arches.
  art+=panes([shade(77,8,26,6,82)],shadow)+box(5,9,72,22.6,0,tz,'#d9d2c2','#c9c3b3')+box(25,31,32,4.4,0,tz,'#d9d2c2','#c9c3b3')+panes([...Array.from({length:7},(_,i)=>arch(front(31.63),7+i*2.5,.5,1.3,2)),...Array.from({length:7},(_,i)=>arch(front(31.63),58.4+i*2.5,.5,1.3,2)),...Array.from({length:8},(_,i)=>arch(right(77.03),10.4+i*2.6,.5,1.3,2))],dark);
  // The passages between the wings, set back.
  for(const x of [19,56])art+=block(x,13,7,10,tz,6.4)+columns([0,1,2,3,4].map(i=>[x+.8+i*1.35,23.5]),tz+1.6,4.5,tone,pale,.44);
  // The old wings with their low round lanterns.
  for(const x of [25,48])art+=block(x,11,9.4,15,tz,7)+rows(x,11,9.4,15,tz+.4,6.2,5,x>40?6:0)+form([...ring(x+4.7,18,[1.9,1.9],tz+7.95,[1.9,1.9],tz+9.3,trim,{n:14}),...dome(x+4.7,18,2.1,tz+9.3,1.1,'#aab0a8',{n:14,rows:3})]);
  // The House and the Senate: a loggia of columns toward the Mall.
  for(const x of [6,63.4]){const w=12.8,y=9.4,d=20,h=7.6,n=9;
   art+=block(x,y,w,d,tz,h)+paint(patch(front(y+d+.03),x+1,tz+2.3,w-2,h-2.9),tone(glow?'#d9bf8c':'#b7ae9a'))+panes([...Array.from({length:n-1},(_,i)=>patch(front(y+d+.05),x+1.5+i*1.27,tz+2.7,.6,h-4)),...Array.from({length:6},(_,i)=>arch(front(y+d+.05),x+1.2+i*1.85,tz+.3,1,1.6))],dark);
   art+=columns(Array.from({length:n},(_,i)=>[x+1.1+i*(w-2.2)/(n-1),y+d+.5]),tz+2.2,h-2.6,tone,pale,.5)+box(x,y+d,w,.9,tz+1.9,.35,pale,pale)+box(x-.3,y+d-.1,w+.6,1.1,tz+h-.3,.75,pale,top);
   art+=panes(Array.from({length:8},(_,i)=>patch(right(x+w+.03),y+1.2+i*2.3,tz+2.7,.8,h-4)),dark)+columns(Array.from({length:9},(_,i)=>[x+w+.3,y+.9+i*2.27]),tz+2.2,h-2.6,tone,trim,.46)+box(x+w,y,.8,d,tz+1.9,.35,pale,pale)+box(x+w-.1,y-.3,1.1,d+1,tz+h-.3,.75,pale,top);
   art+=form(cube(x+2.6,y+3.4,w-5.2,d-7,tz+h+.95,.7,trim,glow?'#cdbb8f':'#a9b9bb'))+flagpole(x+w/2,y+d/2,tz+h+1.6,5.4,tone,glow,.8)}
  // The middle with its portico.
  art+=block(33.6,8,14.8,21,tz,8)+rows(33.6,8,14.8,21,tz+.3,7.4,0,7);
  // The base of the dome, then the ring of columns, the drum and the dome.
  const cx=41,cy=17.4,zb=tz+8.95,n={n:32},at=(r,a,z)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z],spots=Array.from({length:22},(_,i)=>-.95+i*.15),shine=glow?around('#f2e6c8',32):wall,drum=(r,a,b,c)=>ring(cx,cy,[r,r],a,[r,r],b,glow?around(c,32,.86):c,n);
  const holes=(r,z,h,w,k=0)=>panes(spots.map(a=>[at(r,a+k-w,z),at(r,a+k+w,z),at(r,a+k+w,z+h*.8),at(r,a+k,z+h),at(r,a+k-w,z+h*.8)]),dark);
  art+=form([...ring(cx,cy,[7,7],zb,[6.4,6.4],zb+1.6,trim,n),disc(cx,cy,6.4,6.4,zb+1.6,glow?'!#b9ad92':pale,32)])+form(drum(5,zb+1.6,zb+5.6,wall))+holes(5.03,zb+1.9,3.1,.04,.075)+lines(spots.map(a=>[at(5.95,a,zb+1.6),at(5.95,a,zb+5.5)]),glow?'#eadfc4':tone(pale),.34)+lines(spots.map(a=>[at(5.95,a+.02,zb+1.7),at(5.95,a+.02,zb+5.4)]),tone(trim,.82),.1);
  art+=form([...ring(cx,cy,[6.3,6.3],zb+5.5,[6.3,6.3],zb+6.2,pale,n),disc(cx,cy,6.3,6.3,zb+6.2,trim,32)])+form(drum(5.1,zb+6.2,zb+8.6,wall))+holes(5.14,zb+6.6,1.6,.05,.075)+lines(spots.map(a=>[at(5.16,a,zb+6.2),at(5.16,a,zb+8.5)]),glow?'#eadfc4':tone(pale),.24)+form([...ring(cx,cy,[5.5,5.5],zb+8.5,[5.5,5.5],zb+9,pale,n),disc(cx,cy,5.5,5.5,zb+9,trim,32)]);
  const dz=zb+9,dh=7.5,dr=4.9;
  art+=form(dome(cx,cy,dr,dz,dh,shine,{n:32,rows:8}))+lines(Array.from({length:12},(_,i)=>{const a=-.9+i*.28;return Array.from({length:8},(_,k)=>{const q=k*pi/2/8.6;return at((dr+.04)*Math.cos(q),a,dz+(dh+.05)*Math.sin(q))})}),glow?'#f4ead2':tone(pale),.2)+[.34,.62,.88].map(q=>panes(Array.from({length:12},(_,i)=>{const a=-.9+.14+i*.28,w=.05,r=(dr+.05)*Math.cos(q),r2=(dr+.05)*Math.cos(q+.12);return [at(r,a-w,dz+dh*Math.sin(q)),at(r,a+w,dz+dh*Math.sin(q)),at(r2,a+w,dz+dh*Math.sin(q+.12)),at(r2,a-w,dz+dh*Math.sin(q+.12))]}),glow?'#f4cf8c':tone('#a9a89e'))).join('');
  // The lantern and the statue of Freedom.
  const lz=dz+dh-.35;
  art+=form([...ring(cx,cy,[1.5,1.5],lz,[1.5,1.5],lz+.5,pale,{n:14}),disc(cx,cy,1.5,1.5,lz+.5,trim,14),...ring(cx,cy,[.8,.8],lz+.5,[.8,.8],lz+2.6,glow?'!#ffdf9c':wall,{n:12})])+lines([0,1,2,3,4,5,6].map(i=>[at(1.15,-.8+i*.42,lz+.5),at(1.15,-.8+i*.42,lz+2.6)]),tone(pale),.2)+form([...ring(cx,cy,[1.35,1.35],lz+2.6,[1.35,1.35],lz+2.95,pale,{n:12}),...ring(cx,cy,[1.25,1.25],lz+2.95,[.35,.35],lz+4.1,trim,{n:12})])+line([[cx,cy,lz+4],[cx,cy,lz+6]],tone('#8c9a8c',glow?1.4:1),.8)+line([[cx,cy,lz+6],[cx,cy,lz+6.9]],tone('#8c9a8c',glow?1.4:1),.5);
  // The portico: columns over an arched floor, in front of the base.
  const px=35.6,pw=10.8,py=29,ph=8.3;
  art+=block(px,py-.6,pw,2.6,tz,ph)+paint(patch(front(py+2.03),px+.5,tz+2.4,pw-1,ph-3),tone(glow?'#d9bf8c':'#b7ae9a'))+panes([...[0,1,2,3,4,5,6].map(i=>patch(front(py+2.05),px+1+i*1.34,tz+2.8,.7,2)),...[0,1,2,3,4,5,6].map(i=>patch(front(py+2.05),px+1+i*1.34,tz+5.6,.7,1.2)),...[0,1,2,3,4,5,6].map(i=>arch(front(py+2.05),px+.75+i*1.38,tz+.2,.95,1.7)),...[34.1].map(x=>patch(front(29.03),x,tz+2.8,.8,2)),patch(front(29.03),47,tz+2.8,.8,2),patch(front(29.03),34.1,tz+5.6,.8,1.2),patch(front(29.03),47,tz+5.6,.8,1.2)],dark)+columns([0,1,2,3,4,5,6,7].map(i=>[px+.6+i*1.37,py+2.6]),tz+2.3,ph-2.6,tone,pale,.52)+box(px,py+2,pw,1,tz+2,.35,pale,pale)+box(px-.3,py+1.9,pw+.6,1.2,tz+ph-.3,.75,pale,top);
  // The curved lower terrace and the two stairs.
  art+=panes(Array.from({length:9},(_,i)=>arch(front(35.43),33+i*1.8,.5,1,1.9)),dark)+lines([[[25,35.4,tz+.3],[57,35.4,tz+.3],[57,31.6,tz+.3]],[[5,31.6,tz+.3],[25,31.6,tz+.3],[25,35.4,tz+.3]],[[57,31.6,tz+.3],[77,31.6,tz+.3],[77,9,tz+.3]]],tone(pale),.5);
  const stairs=x=>{const k=8;return form(Array.from({length:k},(_,i)=>cube(x,35.4+i*.8,6,.8,0,tz*(1-(i+1)/(k+1)),i%2?'#d9d2c2':'#cbc4b3','#e2dccd')).flat())+form([x-.7,x+6].flatMap(a=>cube(a,35.4,.7,6.6,0,1.4,'#d3ccbb',pale)))};
  art+=stairs(26.4)+stairs(49.6);
  const beds=[];for(let i=0;i<13;i++)beds.push([34.6+i*1.06,37.6+(i%2)*.3,['#c9787f','#d9b45f','#e6ddcf'][i%3]]);
  art+=paint(slab(33.6,36.4,14.8,2.4,.03),tone('#4f7f48'))+lines(beds.map(([x,y])=>[[x,y,.4],[x+.05,y,.4]]),tone('#c9787f'),.6)+lines(beds.filter((_,i)=>i%2).map(([x,y])=>[[x+.4,y+.5,.4],[x+.45,y+.5,.4]]),tone('#e0c071'),.55);
  return art+grove([[3,35.6,1.25],[8,37.6,1.3],[13,35.4,1.25],[18,37.4,1.25],[22.6,35.2,1.05],[59.8,35.2,1.05],[64,37.4,1.3],[69,35.6,1.25],[74,37.6,1.3],[79,34.6,1.2],[79.4,26,1.1],[79.4,17,1.15],[79.2,9,1.1],[6,46.6,1.3],[14,47,1.2],[22,46.6,1.25],[30,47,1.15],[52,47,1.15],[60,46.6,1.25],[68,47,1.2],[76,46.4,1.3]],tone,'#4f8049')+people([[38,41.6,'#a4574a'],[40.6,42.4,'#4f7286'],[43,41.2,'#d9d4c8'],[41.4,46,'#c79a48'],[28.4,42.6,'#5f7d63'],[53,42.4,'#8d6a9a'],[18,41.6,'#d9d4c8'],[66,41.7,'#a4574a']],tone,glow)+lamps([[34.6,44],[47.4,44],[24,43.8],[58,43.8],[10,43.8],[72,43.8]],tone,glow,2.8);
 }},
 // The White House from the South Lawn: the round portico with its balcony,
 // the fountain in its ring of tulips and the low walks to the wings.
 whitehouse:{lot:[72,56],ground:'#7d985a',scale:1.65,draw({form,tone,glow,lit}){
  const wall=glow?'#f4eddc':'#eae6dc',pale=glow?'#fbf5e7':'#f4f1e9',top=glow?'#b6b1a4':'#b9bcb6',trim=glow?'#d9d0bd':'#d2cdc1',dark=glow?'#ffdc98':lit?tone('#4b545c'):tone('#6f7c84');
  const box=(x,y,w,d,z,h,c=wall,r=top)=>form(cube(x,y,w,d,z,h,c,r)),cx=36;
  // The lawn, mown in bands, the drive around it and the fountain.
  let art=panes(Array.from({length:7},(_,i)=>slab(1,28+i*4,70,2,.02)),tone('#87a263'))+lines([Array.from({length:33},(_,i)=>{const a=pi*i/32;return [cx-24*Math.cos(a),27.4+12.8*Math.sin(a),.04]})],tone('#cfc8b7'),1.7)+paint(slab(11,26.4,50,2.4,.05),tone('#cfc8b7'));
  const fx=36,fy=47.4;
  art+=paint(oval(fx,fy,8.6,5.6,.05,30),tone('#a8484a'))+lines([Array.from({length:31},(_,i)=>[fx+7.9*Math.cos(2*pi*i/30),fy+5*Math.sin(2*pi*i/30),.25])],tone('#c9656a'),.9)+paint(oval(fx,fy,7,4.3,.07,30),tone('#7d985a'))+form([...ring(fx,fy,[6,3.6],0,[6,3.6],.7,'#d9d2c2',{n:28}),...ring(fx,fy,[6,3.6],.7,[5.4,3.1],.7,'#ece7da',{n:28})])+paint(oval(fx,fy,5.4,3.1,.6,28),glow?'#8fc3cf':tone('#7fb2bd'));
  art+=lines([[0,0,5.4],[-2,0,2.8],[2,0,2.8],[-.9,1,3.4],[.9,-1,3.4]].map(([u,v,h])=>[[fx+u,fy+v,.6],[fx+u*.9,fy+v*.9,h]]),glow?'#eaf6f7':tone('#dcebec'),.5)+lines([[0,0,5.4],[-2,0,2.8],[2,0,2.8]].flatMap(([u,v,h])=>[-1,1].map(s=>[[fx+u*.9,fy+v,h],[fx+u+s*.7,fy+v,h-.9],[fx+u+s*1.1,fy+v,h-2.1]])),glow?'#cfe8ec':tone('#c3dadd'),.24);
  // Trees behind the house, and the walks with their columns to both sides.
  art+=grove([[4,3,1.35],[10,4.6,1.25],[16,3,1.3],[22,2.6,1.1],[50,2.6,1.1],[56,3,1.3],[62,4.6,1.25],[68,3,1.35],[3.6,10,1.2],[69,10,1.15]],tone,'#4a7a45');
  const walk=(x,w)=>{const n=Math.round(w/1.7);return panes([shade(x+w,15,5,2,72)],shadow)+box(x,15,w,5,0,3.1,glow?'#d9bf8c':'#c3beb2')+panes(Array.from({length:n},(_,i)=>patch(front(20.03),x+.5+i*w/n,.3,w/n-.8,2.3)),dark)+columns(Array.from({length:n+1},(_,i)=>[x+.2+i*(w-.4)/n,20.7]),0,2.8,tone,pale,.4)+box(x-.2,14.8,w+.4,6.3,2.8,.6,pale,top)};
  art+=panes([shade(51.6,7.4,15.6,10,72)],shadow)+walk(6,15)+walk(51,15);
  // The house: a ground floor of stone, two floors of windows and a rail.
  const x0=20.4,w=31.2,y0=7.4,d=15.6,g=2.9,h=9.4,F=front(y0+d+.03),R=right(x0+w+.03),n=11;
  art+=box(x0,y0,w,d,0,g+h)+form(cube(x0-.15,y0-.15,w+.3,d+.3,g-.3,.35,pale));
  const skip=i=>i>3&&i<7;
  const tall=Array.from({length:n},(_,i)=>i).filter(i=>!skip(i)).map(i=>x0+1+i*(w-2)/n+.75),side=[0,1,2,3,4].map(i=>y0+1.1+i*2.85);
  art+=panes([...tall.map(x=>arch(F,x,.4,1.25,1.9)),...tall.map(x=>patch(F,x,g+.7,1.25,3.7)),...tall.map(x=>patch(F,x,g+5.9,1.25,2.2)),...side.map(y=>arch(R,y,.4,1.3,1.9)),...side.map(y=>patch(R,y,g+.7,1.3,3.7)),...side.map(y=>patch(R,y,g+5.9,1.3,2.2))],dark);
  // Small gables and arches over the tall windows, and flat pilasters.
  art+=lines(tall.map((x,i)=>i%2?[[x-.25,y0+d+.1,g+4.7],[x+.62,y0+d+.1,g+5.3],[x+1.5,y0+d+.1,g+4.7]]:[[x-.25,y0+d+.1,g+4.7],[x+.1,y0+d+.1,g+5.1],[x+.62,y0+d+.1,g+5.25],[x+1.15,y0+d+.1,g+5.1],[x+1.5,y0+d+.1,g+4.7]]),tone(pale),.3)+lines(side.map(y=>[[x0+w+.1,y+1.5,g+4.7],[x0+w+.1,y+.65,g+5.3],[x0+w+.1,y-.2,g+4.7]]),tone(pale,.8),.3);
  art+=lines([...Array.from({length:n+1},(_,i)=>i).filter(i=>i<5||i>6).map(i=>{const x=x0+.5+i*(w-1)/n;return [[x,y0+d+.08,g],[x,y0+d+.08,g+h-.4]]}),...[0,1,2,3,4,5].map(i=>{const y=y0+.5+i*2.92;return [[x0+w+.08,y,g],[x0+w+.08,y,g+h-.4]]})],tone(pale,.95),.42);
  const rail=(x,y,a,b,z)=>form([...cube(x-.45,y-.45,a+.9,b+.9,z,.5,pale,top),...cube(x,y,a,b,z+.5,.9,trim,top)])+lines([[[x,y+b+.05,z+1.45],[x+a+.05,y+b+.05,z+1.45],[x+a+.05,y,z+1.45]]],tone(pale),.34)+lines([...Array.from({length:Math.round(a/1.1)},(_,i)=>[[x+.5+i*1.1,y+b+.06,z+.6],[x+.5+i*1.1,y+b+.06,z+1.3]]),...Array.from({length:Math.round(b/1.1)},(_,i)=>[[x+a+.06,y+.5+i*1.1,z+.6],[x+a+.06,y+.5+i*1.1,z+1.3]])],tone('#a29d92',glow?1.3:1),.16);
  art+=rail(x0,y0,w,d,g+h);
  // The floor on the roof, its chimneys and the flag.
  const rz=g+h+1.4;
  art+=form([...cube(x0+4,y0+3.2,w-8,d-7.4,rz,1.7,wall,'#8f9795')])+panes(grid(front(y0+d-4.17),x0+4.4,rz+.1,w-8.8,1.5,12,1,.5,.75),dark)+form([x0+5.4,x0+11.6,x0+w-12.8,x0+w-6.6].flatMap(x=>cube(x,y0+4,1.4,1.4,rz+1.7,1.9,pale,'#8a867c')));
  // The round portico: three arches below, six tall columns, the balcony.
  const py=y0+d-.2,r=5.5,at=(q,a,z)=>[cx+q*Math.cos(a),py+q*.92*Math.sin(a),z],half=(q,z1,z2,c)=>ring(cx,py,[q,q*.92],z1,[q,q*.92],z2,c,{n:18,from:0,to:pi}),floor=(q,z,c)=>[[...Array.from({length:19},(_,i)=>at(q,pi*i/18,z))],c,up],spots=[.1,.24,.42,.58,.76,.9].map(v=>v*pi);
  art+=paint([at(r+.8,0,.06),...Array.from({length:12},(_,i)=>at(r+1.2,pi*(i+1)/12,.06))],tone('#c3bcac'))+form([...half(r-.3,0,g,wall),floor(r-.3,g,pale)])+panes([.17,.34,.5,.66,.83].map(v=>{const a=v*pi,k=.13;return [at(r-.26,a+k,.1),at(r-.26,a-k,.1),at(r-.26,a-k,1.7),at(r-.26,a,2.2),at(r-.26,a+k,1.7)]}),dark);
  art+=form(half(r-2.1,g,g+h-.6,glow?'#e6d2a6':'#d6d1c4'))+panes([.18,.34,.5,.66,.82].flatMap(v=>[[g+.4,3.9],[g+5.3,2.5]].map(([z,t])=>{const a=v*pi,k=.15;return [at(r-2.06,a+k,z),at(r-2.06,a-k,z),at(r-2.06,a-k,z+t),at(r-2.06,a+k,z+t)]})),dark);
  const posts=columns(spots.map(a=>at(r-.75,a,0)).sort((a,b)=>a[1]-b[1]),g,h-.6,tone,pale,.72);
  art+=form([...half(r-.9,g+4.5,g+4.85,pale),floor(r-.9,g+4.85,trim)])+lines([Array.from({length:19},(_,i)=>at(r-.9,pi*i/18,g+5.6))],tone('#4a5257'),.16)+lines(Array.from({length:25},(_,i)=>[at(r-.9,pi*i/24,g+4.9),at(r-.9,pi*i/24,g+5.6)]),tone('#4a5257'),.1)+posts;
  art+=form([...half(r,g+h-.7,g+h+.5,pale),floor(r,g+h+.5,top),...half(r-.25,g+h+.5,g+h+1.4,trim)])+paint(Array.from({length:19},(_,i)=>at(r-.25,pi*i/18,g+h+1.4)),tone(top))+lines([Array.from({length:19},(_,i)=>at(r-.25,pi*i/18,g+h+1.42))],tone(pale),.34);
  art+=flagpole(cx,y0+9,rz+1.7,7.4,tone,glow,1.1);
  // Hedges, and trees on both sides of the lawn.
  art+=form([...cube(21,23.4,6.4,1,0,1.3,'#4d7f48','#5f9356'),...cube(44.8,23.4,6.4,1,0,1.3,'#4d7f48','#5f9356')]);
  art+=grove([[22.8,25.2,1,'#4a7a45'],[27,25.4,.85,'#4a7a45'],[45.4,25.4,.85,'#4a7a45'],[49.4,25.2,1,'#4a7a45'],[4,24,1.3],[9,29,1.35],[4,35,1.4],[10.6,38.6,1.25],[5,44,1.4],[13,46,1.3],[7,52,1.35],[16.6,53,1.2],[22.4,50.6,.9],[68,24,1.3],[63,29,1.35],[68,35,1.4],[61.4,38.6,1.25],[67,44,1.4],[59,46,1.3],[65,52,1.35],[55.4,53,1.2],[49.6,50.6,.9]],tone,'#55864c')+blossom([[20,31.4,1.1],[52,31.4,1.1]],tone);
  return art+people([[34.6,30.6,'#4f7286'],[36.4,31.6,'#a4574a'],[38,30.4,'#3d4a52'],[30,34,'#d9d4c8'],[43,35,'#c79a48'],[27,54,'#5f7d63'],[45,54,'#8d6a9a']],tone,glow)+lamps([[15,27.6],[57,27.6],[26,39.6],[46,39.6]],tone,glow,2.6);
 }},
 // The Washington Monument on its hill, in two shades of marble, with a ring
 // of flags around it and cherry trees toward the Tidal Basin.
 washmonument:{lot:[56,48],ground:'#7d985a',scale:1.6,draw({form,tone,glow}){
  const cx=28,cy=23,white=glow?'#f6efde':'#e9e4d6',low=glow?'#eae0c9':'#dcd4c1',path='#cfc8b7';
  let art=paint(oval(cx,cy+.6,24,19,.02,40),tone('#87a263'))+panes([[[26.8,cy],[29.2,cy],[29.2,48],[26.8,48]],[[cx,cy-1],[cx,cy+1.4],[0,33.2],[0,30.8]],[[cx,cy-1],[cx,cy+1.4],[56,32.2],[56,29.8]],[[cx-1.4,cy],[cx+1.4,cy],[10.4,0],[7.6,0]],[[cx-1.4,cy],[cx+1.4,cy],[48.4,0],[45.6,0]]].map(p=>p.map(([x,y])=>[x,y,.04])),tone(path))+lines([Array.from({length:41},(_,i)=>[cx+19*Math.cos(2*pi*i/40),cy+15*Math.sin(2*pi*i/40),.04])],tone(path),1.3);
  art+=form([...ring(cx,cy,[13,10.6],0,[13,10.6],.5,'#b7b1a2',{n:36}),disc(cx,cy,13,10.6,.5,'#c9c3b4',36)])+lines([8.4,10.8].map(r=>Array.from({length:37},(_,i)=>[cx+r*Math.cos(2*pi*i/36),cy+r*.82*Math.sin(2*pi*i/36),.53])),tone('#b3ac9c'),.18);
  art+=grove([[3,5,1.2],[4.6,12,1.1],[17,2.6,1.1],[38,2.6,1.1],[52.6,5,1.2],[52.6,13,1.15]],tone,'#55864c');
  // The flags: those behind the tower come first.
  const flags=Array.from({length:22},(_,i)=>{const a=2*pi*(i+.5)/22;return [cx+12*Math.cos(a),cy+9.8*Math.sin(a)]}),fly=list=>inOrder(list).map(([x,y])=>flagpole(x,y,.5,4.6,tone,glow,.5)).join('');
  const behind=([x,y])=>y<cy+1&&x<cx+6||y<cy-3;
  art+=panes([[[cx+2.6,cy+2.4,.55],[cx+22,cy-6.6,.05],[cx+22,cy-8.2,.05],[cx+2.6,cy-2.6,.55]]],shadow)+fly(flags.filter(behind));
  // The tower narrows from 5.4 to 3.4; the lower third is a shade darker.
  const a=2.7,b=1.75,H=43,tip=5.2,cut=12.4,half=z=>a+(b-a)*z/H,side=(z1,z2,c)=>{const p=half(z1),q=half(z2);return [[[[cx-p,cy+p,z1+.5],[cx+p,cy+p,z1+.5],[cx+q,cy+q,z2+.5],[cx-q,cy+q,z2+.5]],glow?beam(c,.9):c,[0,1,.02]],[[[cx+p,cy+p,z1+.5],[cx+p,cy-p,z1+.5],[cx+q,cy-q,z2+.5],[cx+q,cy+q,z2+.5]],glow?beam(c,.66):c,[1,0,.02]]]};
  art+=form([...side(0,cut,low),...side(cut,H,white)]);
  const seam=z=>{const p=half(z)+.02;return [[cx-p,cy+p,z+.5],[cx+p,cy+p,z+.5],[cx+p,cy-p,z+.5]]};
  art+=lines(Array.from({length:20},(_,i)=>seam(2+i*2.08)),glow?'#b8ae98':tone('#c6bfae'),.1)+line(seam(cut),glow?'#b0a68f':tone('#bfb6a2'),.2);
  const p=b,z=H+.5;
  art+=form([[[[cx-p,cy+p,z],[cx+p,cy+p,z],[cx,cy,z+tip]],glow?beam(white,.93):white,[0,1,.3]],[[[cx+p,cy+p,z],[cx+p,cy-p,z],[cx,cy,z+tip]],glow?beam(white,.7):white,[1,0,.3]]])+line([[cx,cy,z+tip-.5],[cx,cy,z+tip+.1]],tone('#b9c0c2'),.3);
  // Two small windows on each side near the top, with a red light at night.
  const on=(u,v)=>[[cx+u-.3,cy+p*(1-v/tip)+.05,z+v],[cx+u+.3,cy+p*(1-v/tip)+.05,z+v],[cx+u+.3,cy+p*(1-(v+.5)/tip)+.05,z+v+.5],[cx+u-.3,cy+p*(1-(v+.5)/tip)+.05,z+v+.5]];
  art+=panes([on(-.6,.5),on(.6,.5)],glow?'#ffdc98':tone('#4b545c'))+panes([-.55,.55].map(u=>[[cx+p*(1-.5/tip)+.05,cy+u+.3,z+.5],[cx+p*(1-.5/tip)+.05,cy+u-.3,z+.5],[cx+p*(1-1/tip)+.05,cy+u-.3,z+1],[cx+p*(1-1/tip)+.05,cy+u+.3,z+1]]),glow?'#ffdc98':tone('#4b545c'))+(glow?lines([-.1,.1].map(u=>[[cx+u*3,cy+p*.66,z+1.8],[cx+u*3+.02,cy+p*.66,z+1.8]]),'#e0695c',.5):'');
  // The small glass entrance at its foot.
  art+=form(cube(cx-1.5,cy+2.6,3,2.2,.5,2.3,glow?'!#ffe3a6':'#a3b7bb','#dcd6c8'))+lines([-1.5,0,1.5].map(u=>[[cx+u,cy+4.83,.5],[cx+u,cy+4.83,2.7]]),tone('#dcd6c8'),.2);
  art+=fly(flags.filter(f=>!behind(f)));
  // Benches of white stone, then trees around the hill.
  art+=form([[22,35.4],[31.4,35.4],[39,31.8],[14,31.8]].flatMap(([x,y])=>cube(x,y,2.6,.7,.02,.6,'#dcd6c8','#eee9dc')));
  art+=grove([[3,42,1.15]],tone,'#55864c')+blossom([[3.4,25,1.15],[6.6,38,1.2],[11.6,43,1.2],[18.6,44.6,1.15],[37.6,44.6,1.15],[44.4,43,1.2],[49.6,38.4,1.2],[52.6,24.6,1.1]],tone);
  return art+people([[24,31,'#a4574a'],[26.6,38.4,'#4f7286'],[29.4,40.2,'#d9d4c8'],[30.4,40,'#c79a48'],[33,30,'#5f7d63'],[20,27,'#8d6a9a'],[36.6,27.6,'#a4574a'],[13,38.8,'#d9d4c8'],[42,36.4,'#4f7286'],[28,44.6,'#a4574a']],tone,glow)+lamps([[25.6,37],[30.4,42],[10,30.6],[46,30.4]],tone,glow,2.6);
 }},
 // The Lincoln Memorial: a temple of 36 columns with Lincoln in his chair
 // behind them, the long stairs and the head of the Reflecting Pool.
 lincoln:{lot:[64,62],ground:'#7d985a',scale:1.65,draw({form,tone,glow}){
  const wall=glow?'#f2ead8':'#e6e2d8',pale=glow?'#f8f1e1':'#f1eee6',top=glow?'#a9a396':'#a7aaa5',trim=glow?'#d8cfb9':'#cfcabe',stone='#d6cfc0';
  const box=(x,y,w,d,z,h,c=wall,r=top)=>form(cube(x,y,w,d,z,h,c,r)),cx=32;
  // The drive behind, the walks, and the pool with its stone edge.
  let art=paint(slab(cx-15,46.4,30,7.6),tone('#cfc8b7'))+paint(slab(0,48,64,3.4),tone('#cfc8b7'))+paint(slab(cx-10,54,20,8),tone('#cfc8b7'))+paint(slab(cx-8.4,55.4,16.8,6.6,.04),glow?'#6a8c98':tone('#7fa5ae'))+paint([[cx-5.4,55.4,.05],[cx+5.4,55.4,.05],[cx+4,62,.05],[cx-4,62,.05]],glow?'#a3a390':tone('#a9c0c2'))+lines([[[cx-8.4,62,.06],[cx-8.4,55.4,.06],[cx+8.4,55.4,.06],[cx+8.4,62,.06]]],tone('#ece7da'),.5)+crests([[cx-7,58,2],[cx-1.6,57,2.4],[cx+3.6,59.6,2.2],[cx-5,60.6,2]],glow?'#dfd8c0':tone('#d3e0e0'));
  art+=grove([[5,2.6,1.2],[13,2,1.15],[21,2,1.1],[43,2,1.1],[51,2,1.15],[59,2.6,1.2],[3,10,1.15],[3,17,1.2],[3,24,1.15],[3,31,1.2],[3.4,38,1.2]],tone,'#4a7a45');
  // The raised lawn inside its stone wall, and the steps of the temple.
  const g=2.2,s=g+1.5;
  art+=panes([shade(58,4,35,5,64)],shadow)+box(6,4,52,35,0,g,stone,'#7d985a')+lines([[[6,38.8,g],[58,38.8,g],[57.8,39,g],[57.8,4,g]]],tone(pale),.5)+[0,1,2].map(k=>box(9+k*.6,6+k*.6,46-k*1.2,29-k*1.2,g+k*.5,.5,k%2?trim:wall,pale)).join('');
  // The hall inside: its wall, the dark opening and Lincoln.
  const hx=16,hw=32,hy=12.4,hd=15.6,h=9.2,F=front(hy+hd+.03);
  art+=box(hx,hy,hw,hd,s,h,glow?'#e9dfc8':'#c6c1b5')+paint(patch(F,cx-7.6,s,9.4,h-.8),glow?'#8a6c3c':tone('#59626a'))+paint(patch(F,cx-6.8,s,7.8,h-1.6),glow?'#a9854c':tone('#6b747a'));
  const P=(u,v)=>[cx-1.1+u*.86,hy+hd+2.6,s+v*.86],lit2=glow?'#fff6df':tone('#f3f0e8'),mid=glow?'#dccfb0':tone('#cdc8bc'),low=glow?'#bfae88':tone('#aaa79d');
  art+=paint([P(-2.1,0),P(2.1,0),P(2.1,1),P(-2.1,1)],low)+paint([P(-1.75,1),P(-1,1),P(-1,3.3),P(-1.75,3.3)],mid)+paint([P(1,1),P(1.75,1),P(1.75,3.3),P(1,3.3)],low)+paint([P(-1.1,3),P(1.1,3),P(1.1,5),P(.55,5.5),P(-.55,5.5),P(-1.1,5)],lit2)+paint([P(-1.6,3.2),P(-1,3.2),P(-.9,5),P(-1.25,5)],lit2)+paint([P(1,3.2),P(1.6,3.2),P(1.25,5),P(.9,5)],mid)+paint([P(-.85,1),P(-.15,1),P(-.05,3.2),P(-.95,3.2)],lit2)+paint([P(.15,1),P(.85,1),P(.95,3.2),P(.05,3.2)],mid)+paint([P(-.42,5.4),P(.42,5.4),P(.5,6.1),P(.3,6.65),P(-.3,6.65),P(-.5,6.1)],lit2)+paint([P(-.3,5.35),P(.3,5.35),P(.2,5.75),P(-.2,5.75)],low);
  // The columns: eight on the right side, twelve along the front.
  const lx=10.8,w=42.4,ly=7.6,d=25.6,fy=ly+d-.9,gap=1.7,xs=Array.from({length:12},(_,i)=>lx+1+i*(w-2-gap)/11+(i>5?gap:0)),ys=Array.from({length:8},(_,i)=>ly+.9+i*(d-1.8)/7);
  const light=glow?'#fbf0d4':tone(pale,.96),side=glow?'#c9bd9f':tone(pale,.72);
  const post=list=>lines(list.map(([x,y])=>[[x,y,s+.2],[x,y,s+h-.1]]),light,1.5)+lines(list.map(([x,y])=>[[x+.42,y,s+.2],[x+.42,y,s+h-.1]]),side,.62)+lines(list.flatMap(([x,y])=>[-.45,-.12].map(u=>[[x+u,y,s+.3],[x+u,y,s+h-.2]])),glow?'#d9ccab':tone(pale,.84),.1)+lines(list.flatMap(([x,y])=>[[[x-.8,y,s+h-.05],[x+.8,y,s+h-.05]]]),light,.5);
  art+=post(ys.slice(0,-1).map(y=>[lx+w-1,y]))+post(xs.map(x=>[x,fy]));
  // The beam with its wreaths, the flat roof and the attic with its garlands.
  const t=s+h;
  art+=form([...cube(lx-.1,ly-.1,w+.2,d+.2,t,1.5,wall,top),...cube(lx-.7,ly-.7,w+1.4,d+1.4,t+1.5,.6,pale,top)])+lines(xs.slice(1).map((x,i)=>[[(x+xs[i])/2,ly+d+.15,t+.75],[(x+xs[i])/2+.05,ly+d+.15,t+.75]]),tone('#aaa598',glow?1.3:1),.72)+lines(ys.slice(1).map((y,i)=>[[lx+w+.15,(y+ys[i])/2,t+.75],[lx+w+.15,(y+ys[i])/2+.05,t+.75]]),tone('#8f8b80',glow?1.3:1),.66)+lines([[[lx,ly+d+.14,t+.25],[lx+w,ly+d+.14,t+.25],[lx+w+.14,ly+d,t+.25],[lx+w+.14,ly,t+.25]]],tone(trim),.16);
  const a=[15.6,11.6,32.8,17.2],az=t+2.1,ah=3.5;
  art+=panes([shade(a[0]+a[2],a[1],a[3],ah*.9,53).map(([x,y])=>[x,y,az+.02])],shadow)+box(...a,az,ah,wall)+form(cube(a[0]-.25,a[1]-.25,a[2]+.5,a[3]+.5,az+ah,.5,pale,'#c3c3bb'))+lines([...Array.from({length:12},(_,i)=>Array.from({length:6},(_,k)=>[a[0]+.6+i*2.68+k*.4,a[1]+a[3]+.08,az+2.6-Math.sin(pi*k/5)*.75])),...Array.from({length:6},(_,i)=>Array.from({length:6},(_,k)=>[a[0]+a[2]+.08,a[1]+.6+i*2.74+k*.4,az+2.6-Math.sin(pi*k/5)*.75]))],tone('#b5afa1',glow?1.3:1),.24);
  // Three skylights, sunk into the roof.
  art+=form([[17.2,7.6],[26.6,10.8],[39.2,7.6]].flatMap(([x,w2])=>pitched(flat,x,a[1]+a[3]-2.2,w2,a[3]-4.4,az+ah+.5,1.5,glow?'!#cdb684':'#9fb8bd')))+lines([[17.2,7.6],[26.6,10.8],[39.2,7.6]].flatMap(([x,w2])=>Array.from({length:Math.round(w2/1.5)+1},(_,i)=>{const q=x+i*w2/Math.round(w2/1.5);return [[q,a[1]+a[3]-2.2,az+ah+.55],[q,a[1]+a[3]/2,az+ah+2.05]]})),tone('#dfe2dc'),.14);
  // The stairs down to the walk, between two low walls with urns.
  const k=7,run=(x,w2,y,d2,z1,z2,n)=>form(Array.from({length:n},(_,i)=>cube(x,y+i*d2/n,w2,d2/n,0,z1-(z1-z2)*(i+1)/(n+1),i%2?'#d9d2c2':'#cbc4b3','#e6e0d2')).flat());
  art+=run(cx-7.4,14.8,33.9,4.3,s,g,4)+run(cx-9,18,38.2,1.9,g+.02,g,1)+run(cx-9,18,40.1,6.4,g,0,k)+form([cx-10.6,cx+9].flatMap(x=>[...cube(x,38.4,1.6,8.4,0,g+.5,stone,pale),...cube(x,45,1.6,1.8,g+.5,.9,stone,pale)]))+form([cx-9.8,cx+9.8].flatMap(x=>[...ring(x,45.9,[.35,.35],g+1.4,[.8,.8],g+2.4,'#8f8b80',{n:8}),disc(x,45.9,.8,.8,g+2.4,'#c3bdae',8)]));
  // Hedges and trees around the lawn.
  const up2=(svg)=>lift(svg,g);
  art+=up2(form([...cube(12,36,10,1,0,1,'#4d7f48','#5f9356'),...cube(42,36,10,1,0,1,'#4d7f48','#5f9356')]));
  art+=grove([[10,43,1.3],[16,44.6,1.15],[4,45,1.25],[54,43,1.3],[48,44.6,1.15],[60.4,45,1.25],[61.2,37,1.1],[61.2,29,1.1],[61.2,21,1.1],[61.2,13,1.1],[4,55,1.25],[10,58.6,1.25],[16.6,55.4,1.1],[60,55,1.25],[54,58.6,1.25],[47.4,55.4,1.1]],tone,'#4f8049');
  return art+people([[cx-4,35,'#a4574a',g+1],[cx+1,35.6,'#4f7286',g+.6],[cx+4,39.2,'#d9d4c8',g],[cx-5.6,39,'#c79a48',g],[cx-2,42.6,'#5f7d63',1.4],[cx+2.6,43.4,'#8d6a9a',1],[cx-6,49.6,'#a4574a'],[cx-1,50.4,'#d9d4c8'],[cx+.4,50.2,'#4f7286'],[cx+8,49.4,'#c79a48'],[14,49.8,'#5f7d63'],[52,49.6,'#a4574a'],[cx+9.6,57,'#4f7286']],tone,glow)+lamps([[20,52.6],[44,52.6],[7,47.4],[57,47.4]],tone,glow,2.8);
 }},
 // Nationals Park: a white and glass ballpark with navy seats, the scoreboard
 // over right field and the cherry trees on the plaza behind left field.
 natspark:{lot:[70,64],ground:'#a09d94',scale:1.6,flood:true,beams:[[30,52,11.6],[57,28,11.6]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#7f9ba6'),wallC='#d6d1c5',white='#e9eae5',red='#b04a47',navy='#34476b',hx=46,hy=42,L=15,B=12;
  let art=paint(slab(0,60,70,4),tone('#66696c'))+lines([[[1,62,.04],[69,62,.04]]],tone('#d9c58a'),.14);
  // The field.
  const wall=[[L,hy+2.6],[L,30],[18.4,20.6],[25,14.6],[34,B],[hx+2.6,B]],pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]);
  art+=paint([[hx+2.8,hy+2.8,.05],...wall.map(([x,y])=>[x,y,.05])],tone('#a8694c',turf))+paint([[hx+1.4,hy+1.4,.07],...pull(.94,.07)],tone('#4a9455',turf));
  const clay=tone('#b9785a',turf),chalk=on('#ffffff'),base=7.6,q=pi/2;
  const inner=pull(.94,.09),inside=(x,y)=>{let hit=false;for(let i=0,j=inner.length-1;i<inner.length;j=i++){const [a,b]=inner[i],[c,d]=inner[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit};
  // Mown in crossing bands.
  art+=panes(Array.from({length:121},(_,i)=>[i%11,Math.floor(i/11)]).filter(([i,j])=>(i+j)%2===0).map(([i,j])=>[L+1.4+i*3,B+1.4+j*3]).filter(([x,y])=>[[0,0],[3,0],[3,3],[0,3]].every(([u,v])=>inside(x+u,y+v))).map(([x,y])=>slab(x,y,3,3,.09)),tone('#56a261',turf));
  art+=paint([[hx+.6,hy+.6,.1],...Array.from({length:13},(_,i)=>[hx-5-7.4*Math.cos(-.62+(q+1.24)*i/12),hy-5-7.4*Math.sin(-.62+(q+1.24)*i/12),.1])],clay)+paint([[hx-1.3,hy-1.3,.12],[hx-base+.9,hy-1.3,.12],[hx-base+.9,hy-base+.9,.12],[hx-1.3,hy-base+.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx-base/2-.2,hy-base/2-.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[L+.4,hy,.15]],[[hx,hy,.15],[hx,B+.4,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx-u-.25,hy-v-.25,.5,.5,.16)),chalk)+people([[hx-4,hy-4],[hx-9,hy-2],[hx-3,hy-9.4],[hx-8,hy-9.4],[26,30],[33,22],[40,17]].map(([x,y])=>[x,y,'#efece2']),tone,glow);
  // The plaza behind left field with its cherry trees in blossom.
  const plaza=[[2,2],[20,2],[13,16],[8,28],[8,46],[2,46]];
  art+=paint(plaza.map(([x,y])=>[x,y,.03]),tone('#c3bcac'));
  const trees=[[4,6,1.1],[9,4.4,1.1],[14,5,1.1],[4,12,1.1],[9,11,1.1],[3.8,18,1.1],[4.4,24,1.1],[3.8,30,1.1],[4.4,36,1.1],[3.8,42,1.1]];
  art+=blossom(trees,tone);
  // Seats behind the outfield wall, with the bullpen in the corner.
  const outer=[[L-6.4,hy+2.6],[L-6.4,27],[13.6,15.4],[21.6,8.6],[33,B-5],[hx+2.6,B-5]],steps=5,mixed=(k,z)=>wall.map(([x,y],i)=>[x+(outer[i][0]-x)*k,y+(outer[i][1]-y)*k,z]);
  for(let i=0;i<wall.length-1;i++){
   for(let k=steps-1;k>=0;k--){const p=mixed(k/steps,1.4+k*.86),r=mixed((k+1)/steps,1.4+k*.86);art+=form([[[p[i],p[i+1],r[i+1],r[i]],i===2?(k%2?'#4a8a50':'#549658'):k%2?navy:'#3f5480',up],...(k<steps-1?[[[r[i],r[i+1],[r[i+1][0],r[i+1][1],r[i+1][2]+.86],[r[i][0],r[i][1],r[i][2]+.86]],i===2?'#47824c':'#8d97a3',[wall[i+1][1]<wall[i][1]?1:0,1,0]]]:[]),...(i===0?[[[[...p[0].slice(0,2),0],[...r[0].slice(0,2),0],r[0],p[0]],'#c3bdb0',[0,1,0]]]:[])])}
   art+=form([[[[...wall[i],0],[...wall[i+1],0],[...wall[i+1],1.4],[...wall[i],1.4]],'#2f5a48',[1,1,0]]])+line([[...wall[i],1.42],[...wall[i+1],1.42]],on('#e6c65a'),.16);
  }
  const shirts=['#e8e6dc','#b04a47','#34476b','#8b979b'];
  art+=shirts.map((c,m)=>lines(Array.from({length:18},(_,j)=>{const i=[0,1,3,4][Math.floor(dice(j*4+m)*4)],k=Math.floor(dice(j*4+m+.3)*steps),t=dice(j*4+m+.6),p=mixed((k+.5)/steps,1.45+k*.86+.35),v=p[i].map((w,z)=>w+(p[i+1][z]-w)*t);return [v,[v[0]+.02,v[1],v[2]]]}),tone(c,glow?1.3:1),.5)).join('');
  // The scoreboard over right field, with the name in red and the clock.
  const f=frame(27.6,7.6,.1),face=(a,z)=>f(a,.03,z),bw=17,bz=6.4,bh=7.6;
  const write=(text,a,z,wide,tall,c,w)=>word(text,(u,v)=>face(a+u*wide,z+v*tall),on(c),w);
  art+=form([.8,5.4,10.6,15.2].flatMap(a=>prism([f(a,-.6),f(a+.9,-.6),f(a+.9,-1.6),f(a,-1.6)],0,bz+.2,'#9aa3a6')))+form(prism([f(0,0),f(bw,0),f(bw,-1.7),f(0,-1.7)],bz,bh,'#2b3445','#4a5257'));
  art+=paint(patch(face,4.3,bz+.7,8.6,5),glow?'#7fb0c8':tone('#5f93aa'))+paint(patch(face,4.3,bz+.7,8.6,1.9),on('#5b9b60'))+paint(patch(face,7.7,bz+1.2,1.7,3.4),on('#ece8dc'))+panes([patch(face,.4,bz+.7,3.5,2.3),patch(face,13.3,bz+3.4,3.3,2.3)],on(red))+panes([patch(face,.4,bz+3.4,3.5,2.3),patch(face,13.3,bz+.7,3.3,2.3)],on('#c9b27a'))+write('NATIONALS PARK',3,bz+6.2,.55,.42,'#f4f2e8',.2);
  art+=lines([2.6,14.4].map(a=>[face(a,bz+bh),face(a,bz+bh+1)]),tone('#9aa3a6'),.3)+write('NATIONALS',1.6,bz+bh+.9,1.02,1.05,red,.46);
  // Its round clock.
  const o=(r,t)=>face(bw+1.6+r*Math.cos(t),bz+bh+.6+r*Math.sin(t)),round=r=>Array.from({length:18},(_,i)=>o(r,2*pi*i/18));
  art+=line([face(bw+1.6,bz+2),face(bw+1.6,bz+bh)],tone('#9aa3a6'),.4)+paint(round(1.6),on(red))+paint(round(1.2),on('#f4f2e8'))+lines([[o(0,0),o(.85,1.57)],[o(0,0),o(.6,.3)]],on('#3a4246'),.18);
  // Stands around home plate, round at the corner.
  const X=60,Y=57,R=15,turn=(o,r)=>Array.from({length:7},(_,i)=>{const a=pi/2*(1-i/6);return [X-R+(R-o)*Math.cos(a)*r,Y-R+(R-o)*Math.sin(a)*r]}),shape=(o)=>[[L,Y-o],...turn(o,1),[X-o,B]];
  const rows=(a,z,b,w,n)=>{const A=shape(a),C=shape(b);return form(Array.from({length:n},(_,k)=>A.slice(1).map((_,i)=>{const at=(j,t)=>[A[j][0]+(C[j][0]-A[j][0])*t,A[j][1]+(C[j][1]-A[j][1])*t,z+(w-z)*t];return [[at(i,k/n),at(i+1,k/n),at(i+1,(k+1)/n),at(i,(k+1)/n)],k%2?navy:'#3f5480',up]})).flat())};
  art+=panes([[[X,Y-R,.03],[X+3.4,Y-R-1.4,.03],[X+3.4,B-1,.03],[X,B,.03]]],shadow)+rows(11.8,.7,5,4.4,6);
  const out=(o,p,z,w,c,t)=>{const A=shape(o),C=shape(p);return A.slice(1).map((_,i)=>{const u=A[i],v=A[i+1],m=[(u[0]+v[0])/2,(u[1]+v[1])/2],n=i===0?[0,1]:i===7?[1,0]:[m[0]-(X-R),m[1]-(Y-R)];return [[[...u,z],[...v,z],[...C[i+1],w],[...C[i],w]],typeof c==='function'?c(i):c,[n[0],n[1],(t||.01)*10]]})};
  // The wall, unrolled along its length: glass between fins of pale concrete.
  art+=form([...out(0,0,0,8,wallC),...out(-.3,-.3,3,3.6,white),...out(-.3,-.3,7.6,8.2,white),...out(-.3,.4,8.2,8.2,'#c3bdb0',9)]);
  const path=shape(-.03),walk=[0];for(let i=1;i<path.length;i++)walk.push(walk[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const len=walk.at(-1),put=(d,z)=>{let i=0;while(i<path.length-2&&walk[i+1]<d)i++;const t=(d-walk[i])/(walk[i+1]-walk[i]);return [path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t,z]},m=34,w=len/m;
  const bay=(i,z,h,a=.1,b=.8)=>patch((u,v)=>put(i*w+u,v),w*a,z,w*b,h);
  art+=panes(Array.from({length:m},(_,i)=>bay(i,.15,2.6,i%3?.12:.3,i%3?.76:.4)),dark)+panes(Array.from({length:m},(_,i)=>bay(i,4,3.3,.06,.88)),glow?'#ffe0a0':tone('#8fb0bb'))+lines([5.1,6.2].map(z=>Array.from({length:m+1},(_,i)=>put(Math.min(len-.01,i*w),z))),tone(white),.13)+lines(Array.from({length:m-1},(_,i)=>[put((i+1)*w,.1),put((i+1)*w,7.6)]),tone('#c3bdb0'),.32);
  // The back of the upper deck on white frames, open to the sky, with a narrow
  // white roof along its top.
  const rz=12.6;
  art+=form([...out(1.8,1.2,8.2,rz-.4,glow?'!#8f8a78':'#a9b0b0')])+lines([...Array.from({length:m+1},(_,i)=>{const p=put(Math.min(len-.01,i*w),0);return [[p[0],p[1],8.2],[p[0],p[1],rz]]}),...Array.from({length:m},(_,i)=>{const a=put(i*w,0),b=put((i+1)*w-.02,0);return [[a[0],a[1],8.3],[b[0],b[1],rz-.2]]})],tone(white),.2)+lines([Array.from({length:m+1},(_,i)=>{const p=put(Math.min(len-.01,i*w),0);return [p[0],p[1],10.2]})],tone(white),.3);
  art+=form([...out(1,7.4,rz-.5,9,navy,-9).map(([p])=>[p,navy,up]),...out(-.6,4.4,rz,rz+.45,white,9).map(([p])=>[p,white,up]),...out(-.6,-.6,rz-.4,rz,white)])+lines(Array.from({length:m+1},(_,i)=>{const d=Math.min(len-.01,i*w),p=put(d,0),z=4.4,r=p[0]<=X-R?[p[0],Y-z]:p[1]<=Y-R?[X-z,p[1]]:[X-R+(p[0]-X+R)*(R-z)/R,Y-R+(p[1]-Y+R)*(R-z)/R];return [[p[0],p[1],rz+.05],[...r,rz+.47]]}),tone('#b9bcb6'),.14);
  // Rows of lights along the edge of the roof.
  const lampsOn=(x,y,t)=>{const g=frame(x,y,t);return form(prism([g(-2.4,.2),g(2.4,.2),g(2.4,-.3),g(-2.4,-.3)],rz+.9,1.1,'#8b979b','#b3bcbc'))+lines([[g(-1.8,0,rz+.4),g(-1.8,0,rz+1)],[g(1.8,0,rz+.4),g(1.8,0,rz+1)]],tone(white),.22)+(glow?panes(grid((a,z)=>g(a,.24,z),-2.3,rz+1,4.6,.9,5,1,.75,.8),'#fffbe0'):'')};
  art+=[19,27,35,43].map(x=>lampsOn(x,Y-4,0)).join('')+[44,36,28,18].reverse().map(y=>lampsOn(X-4,y,pi/2)).join('');
  // The gate at home plate: a tall glass tower with the curly W's red band.
  art+=form(cube(29,Y+.05,16,.7,8.6,2.1,red,'#8f3f3d'))+onSign('NATIONALS PARK',30,Y+.8,9.1,.68,.55,on('#f4f2e8'),.28);
  art+=glow?spotlight(30,52,11.2,glow,box)+spotlight(57,28,11.2,glow,box):'';
  return art+blossom([[5,58.2,.85],[11.4,58.5,.8]],tone)+grove([[66,12,.8],[66.4,24,.85],[66,36,.8],[66.4,48,.8]],tone,'#6f9a58')+people([[22,58.8,red],[30,59.2,'#e8e6dc'],[38,58.8,navy],[42,59.3,red],[43.2,59,'#e8e6dc'],[50,58.6,navy],[58,56,red],[62,52,'#4f7286'],[63,46,red],[62.6,32,'#c79a48'],[6.4,33,red],[6.2,21,navy],[17,8,'#e8e6dc']],tone,glow)+lamps([[16,59],[36,59.4],[56,59],[64.4,42]],tone,glow)+form([...cab(8,60.6,'#a4574a'),...cab(28,62.4,'#d9d4c8'),...cab(50,60.6,'#4f7286')]);
 }},
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
