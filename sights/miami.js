// The places of Miami.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word,spotlight})=>{
const flat=frame(0,0),pi=Math.PI,front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// Names on a wall that faces the front or the right, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const onRight=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x,y-u*wide,z+v*tall],color,width);
// The same scatter every time.
const dice=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// A closed bend through a list of places on the ground.
const bend=(list,z,n=5)=>{const p=i=>list[(i+list.length)%list.length];return list.flatMap((_,i)=>Array.from({length:n},(_,k)=>{const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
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
// A band between two loops, `by` pieces of it at a time as one face.
// The first three corners say which way it faces.
const belt=(A,B,color,out,by=1)=>Array.from({length:Math.ceil((A.length-1)/by)},(_,k)=>{const i=k*by,j=Math.min(A.length-1,i+by),a=A[i],b=A[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [[A[j-1],b,...B.slice(i,j+1).reverse(),...A.slice(i,j-1)],typeof color==='function'?color(k):color,out((b[1]-a[1])/l,(a[0]-b[0])/l)]});
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel along the front.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(pi*i/n),z+h*Math.sin(pi*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
// Windows on the front and the right wall of a box.
const glaze=(x,y,w,d,z,h,color,{cols=Math.max(1,Math.round(w/1.5)),side=Math.max(1,Math.round(d/1.5)),rows=1,fill=.7,tall=.6}={})=>panes([...grid(front(y+d+.03),x+.25,z,w-.5,h,cols,rows,fill,tall),...grid(right(x+w+.03),y+.25,z,d-.5,h,side,rows,fill,tall)],color);
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
const street=(w,y,d,tone)=>paint(slab(0,y,w,d),tone('#66696c'))+lines([[[1,y+d/2,.04],[w-1,y+d/2,.04]]],tone('#d9c58a'),.14)+paint(slab(0,y-1.4,w,1.4),tone('#bdb7a8'));
// A wheel in the picture's plane, so it can turn, between white legs.
const ferris=(cx,cy,cz,r,z,n,{tone,glow,open,cabin='#3f6fa0'})=>{
 const on=(hex,by)=>glow?hex:tone(hex,by),white='#e6e8e3',leg=(x,y,a,b,w)=>line([[x,y,z],[a,b,cz]],on(glow?'#8fa6b4':'#a9b1b1'),w)+line([[x-.14,y,z],[a-.1,b,cz]],on(glow?'#d3e2ea':white),w*.6);
 const [ox,oy]=solid(cx,cy,cz),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2),rim=glow?'#e6f0f3':tone(white),low=glow?'#9dbccb':tone('#aab3b3'),[p,q,u,v]=lay,round=[v,-q,-u,p].map(w=>+(w/(p*v-q*u)).toFixed(4));
 let spokes='',cabins='';
 for(let i=0;i<n;i++){const a=2*pi*(i+.5)/n,[c,s]=[Math.cos(a),Math.sin(a)];spokes+='M'+mark(.9*c)+' '+mark(.9*s)+'L'+mark(r*c)+' '+mark(r*s);
  cabins+='<g transform="translate('+mark((r+.75)*c)+' '+mark((r+.75)*s)+')"><g class="cabin"><g transform="matrix('+round+',0,0)"><polygon points="-.75,-.55 .75,-.55 .75,.6 -.75,.6" fill="'+(glow?'#ffe2a6':tone('#33434c'))+'"/><polygon points="-.8,.2 .8,.2 .6,.85 -.6,.85" fill="'+tone(cabin,glow?1.5:1)+'"/><polygon points="-.8,-.85 .8,-.85 .8,-.4 -.8,-.4" fill="'+tone(cabin,glow?1.5:1.1)+'"/></g></g></g>'}
 const edge=Array.from({length:12},(_,i)=>{const a=pi*i/6;return [cx+(r+1.6)*Math.cos(a),cy,cz+(r+1.6)*Math.sin(a)]});
 return leg(cx-5.4,cy-3.6,cx-.3,cy-1.1,.7)+leg(cx+5.4,cy-3.6,cx+.3,cy-1.1,.7)+line(edge,'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'"><path stroke="'+low+'" stroke-width=".16" d="'+spokes+'"/><circle r="'+(r-1.3)+'" fill="none" stroke="'+low+'" stroke-width=".22"/><circle r="'+r+'" fill="none" stroke="'+low+'" stroke-width=".7"/><circle r="'+(r-.1)+'" fill="none" stroke="'+rim+'" stroke-width=".4"/>'+cabins+'</g></g>'+
  line([[cx,cy-1.1,cz],[cx,cy+1.2,cz]],on(glow?'#a9bcc6':'#c3c8c6'),1.5)+leg(cx-5.8,cy+3.8,cx-.3,cy+1.2,.85)+leg(cx+5.8,cy+3.8,cx+.3,cy+1.2,.85)+line([[cx-.3,cy+1.3,cz],[cx+.3,cy+1.3,cz]],on(white),1.1);
};
// Palms with a round crown of leaves. Their shadows lie under all of them.
const palms=(list,tone)=>lines(list.map(([x,y,s=1,z=0])=>[[x,y,z+.02],[x+2.6*s,y-1.04*s,z+.02]]),shadow,.5)+inOrder(list).map(([x,y,s=1,z=0],i)=>{
 const h=8.2-(i%3)*.9,at=flatly(x,y,z+h*s,1.75*s),leaves=(list,r,c)=>panes(list.map(a=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return [[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at)}),tone(c));
 return line([[x,y,z],[x,y,z+h*s]],tone('#97866f'),.42*s)+line([[x-.08,y,z],[x-.08,y,z+h*s]],tone('#b3a288'),.16*s)+leaves([-.5,.7,1.9,3.1,4.3],1,'#3b6b43')+leaves([.1,1.3,2.5,3.7,5.1],1,'#4b7f4b')+leaves([.4,1.05,1.7,2.35,2.9],.72,'#6d9b57')}).join('');
// A dome in rows, and umbrellas on a beach or a terrace.
const dome=(x,y,r,z,h,color,{n=16,rows=5}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*pi/2/rows)),z+h*Math.sin(q*pi/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
const umbrellas=(list,tone,glow)=>panes(list.map(([x,y,,z=0])=>oval(x+.7,y-.3,1.1,.9,z+.03,10)),shadow)+lines(list.map(([x,y,,z=0])=>[[x,y,z],[x,y,z+2]]),tone('#8b979b'),.14)+inOrder(list).map(([x,y,c,z=0])=>[0,1,2,3,4,5,6,7].map(i=>{const a=pi*i/4,b=pi*(i+1)/4;return paint([[x+1.25*Math.cos(a),y+1.25*Math.sin(a),z+1.8],[x+1.25*Math.cos(b),y+1.25*Math.sin(b),z+1.8],[x,y,z+2.5]],tone(i%2?c:'#efeade',(glow?1.25:1)*(i<4?.9:1.02)))}).join('')).join('');
// A plane from above: `turn` points its nose, 0 to the right.
const plane=(x,y,turn,tail,{s=1,z=.75,tone,glow})=>{
 const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
 return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+.5*s,p[1]-.25*s,.07]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+.5*s,b-.25*s,.07]),'#05090b55',.8*s)+paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+
  line([at(-4,0,.15),at(3.4,0,.1)],tone('#eceeea'),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone('#eceeea'),.6*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],glow?tail:tone(tail,1.05))+line([at(3.3,-.14,.32),at(3.3,.14,.32)],tone('#33464f'),.3*s)};
const places={
 // The Freedom Tower: yellow stucco over a wide base, a tall shaft and a stepped
 // cupola modeled on the Giralda in Seville.
 freedomtower:{lot:[46,38],ground:'#a9a598',scale:1.45,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#66706f'),wall='#dcc287',pale='#eee2c4',trim='#c8ad74',roof='#c2ab7d';
  let art=paint(slab(1,2,44,28),tone('#c9c1ae'))+street(46,33.2,4.2,tone)+panes([slab(3,29,40,1.6,.03)],tone('#b5ac98'));
  const box=(x,y,w,d,z,h)=>form(cube(x,y,w,d,z,h,wall,roof)),cap=(x,y,w,d,z,out=.35,h=.55)=>form(cube(x-out,y-out,w+2*out,d+2*out,z,h,pale,'#d8c9a4'));
  // The base: three floors, tall arches and a stone portal.
  const bx=5,by=7,bw=33,bd=19,bh=8.6,fy=by+bd;
  art+=panes([shade(bx+bw,by,bd,bh,46)],shadow)+cap(bx,by,bw,bd,0,.3,.9)+box(bx,by,bw,bd,.9,bh-.9)+cap(bx,by,bw,bd,bh)+lines([[[bx,fy+.05,6.2],[bx+bw+.05,fy+.05,6.2],[bx+bw+.05,by,6.2]]],tone(pale),.28);
  art+=panes([...[0,1,2,3,4,5].filter(i=>i%6<6).flatMap(i=>{const x=bx+1.5+(i<3?i*3.7:i*3.7+8.2);return [arch(front(fy+.04),x,1.7,2.3,3.9),patch(front(fy+.04),x+.2,6.8,.8,1.2),patch(front(fy+.04),x+1.3,6.8,.8,1.2)]}),...[0,1,2,3,4].flatMap(i=>[arch(right(bx+bw+.04),by+1.2+i*3.6,1.7,2.3,3.9),patch(right(bx+bw+.04),by+1.4+i*3.6,6.8,.8,1.2),patch(right(bx+bw+.04),by+2.5+i*3.6,6.8,.8,1.2)])],dark);
  const px=bx+bw/2-3.4;
  art+=form([...cube(px,fy,6.8,.9,0,7.4,pale,'#d8c9a4'),...cube(px+1.6,fy,3.6,.7,7.4,2.1,pale),...ring(px+.7,fy+.5,[.45,.45],7.4,[.03,.03],9.4,pale,{n:8}),...ring(px+6.1,fy+.5,[.45,.45],7.4,[.03,.03],9.4,pale,{n:8})])+panes([arch(front(fy+.94),px+2.1,.05,2.6,4.6)],on(glow?'#ffe3a6':'#5a4a3a'))+lines([px+.7,px+1.5,px+5.3,px+6.1].map(x=>[[x,fy+.96,.3],[x,fy+.96,5.4]]),tone(trim),.24)+lines([[[px+.3,fy+.96,5.9],[px+6.5,fy+.96,5.9]]],tone(trim),.3)+panes([arch(front(fy+.74),px+2.7,7.9,1.4,1.4)],dark);
  // The shaft, with windows in pairs between flat pilasters.
  const sx=13,sy=9,sw=16.6,sd=13,z0=bh+.55,sh=22.6,z1=z0+sh,F=front(sy+sd+.04),R=right(sx+sw+.04);
  art+=panes([shade(sx+sw,sy,sd,8,bx+bw).map(([x,y])=>[x,y,z0+.03])],shadow)+box(sx,sy,sw,sd,z0,sh);
  const rows=8,bay=sw/4,side=sd/3;
  art+=lines([...Array.from({length:5},(_,i)=>[F(sx+.35+i*(sw-.7)/4,z0),F(sx+.35+i*(sw-.7)/4,z1-1)]),...Array.from({length:4},(_,i)=>[R(sy+.35+i*(sd-.7)/3,z0),R(sy+.35+i*(sd-.7)/3,z1-1)])],tone(pale,.95),.5);
  art+=panes(Array.from({length:rows},(_,r)=>r).flatMap(r=>[...[0,1,2,3].flatMap(i=>[.95,2.35].map(a=>(r===rows-1?arch:patch)(F,sx+i*bay+a,z0+.9+r*2.62,.92,1.65))),...[0,1,2].flatMap(i=>[.95,2.45].map(a=>(r===rows-1?arch:patch)(R,sy+i*side+a,z0+.9+r*2.62,.92,1.65)))]),dark);
  art+=lines([[F(sx,z0+18.6),F(sx+sw+.03,z0+18.6),R(sy,z0+18.6)]],tone(pale),.3)+cap(sx,sy,sw,sd,z1,.5,.6);
  const top=(x,y,w,d,z)=>form([0,1].flatMap(a=>[0,1].flatMap(b=>[...cube(x+a*(w-.9),y+b*(d-.9),.9,.9,z,.9,pale),...ring(x+.45+a*(w-.9),y+.45+b*(d-.9),[.4,.4],z+.9,[.03,.03],z+2.4,pale,{n:8})])));
  art+=top(sx-.2,sy-.2,sw+.4,sd+.4,z1+.6);
  // The cupola: a square belfry, a round temple and a small dome with a vane.
  const cx=sx+sw/2,cy=sy+sd/2,q=(w,z,h,c=wall)=>form(cube(cx-w/2,cy-w/2,w,w,z,h,c,'#d8c9a4')),holes=(w,z,h,n,a)=>panes([...Array.from({length:n},(_,i)=>arch(front(cy+w/2+.04),cx-w/2+(i+.5)*w/n-a/2,z,a,h)),...Array.from({length:n},(_,i)=>arch(right(cx+w/2+.04),cy-w/2+(i+.5)*w/n-a/2,z,a,h))],dark);
  let z=z1+.6;
  art+=panes([shade(cx+4.2,cy-4.2,8.4,5,sx+sw).map(([x,y])=>[x,y,z+.03])],shadow)+q(8.4,z,5.4)+holes(8.4,z+.9,3.6,3,1.5)+q(9.2,z+5.4,.5,pale)+top(cx-4.4,cy-4.4,8.8,8.8,z+5.9);z+=5.9;
  art+=q(5.6,z,3.8)+holes(5.6,z+.6,2.6,2,1.4)+q(6.3,z+3.8,.45,pale);z+=4.25;
  art+=form([...ring(cx,cy,[2.1,2.1],z,[2.1,2.1],z+2.6,wall,{n:16}),...ring(cx,cy,[2.4,2.4],z+2.6,[2.4,2.4],z+3,pale,{n:16}),disc(cx,cy,2.4,2.4,z+3,'#d8c9a4',16)])+panes([-.2,.5,1.2,1.9].map(a=>{const u=t=>[cx+2.14*Math.cos(a+t),cy+2.14*Math.sin(a+t)];return [[...u(0),z+.4],[...u(.38),z+.4],[...u(.38),z+2],[...u(0),z+2]]}),dark)+form(dome(cx,cy,1.8,z+3,1.7,glow?'!#f0d79a':'#e6d3a0',{n:14,rows:4}))+line([[cx,cy,z+4.7],[cx,cy,z+6.8]],tone('#6d6a5c'),.2)+line([[cx,cy,z+5.1],[cx,cy,z+5.15]],tone('#c9a24f'),.6);
  return art+palms([[2.6,31,.72],[10.4,31.2,.76],[31.6,31.2,.74],[43.4,30.6,.76],[42.6,12,.8],[43,21,.78]],tone)+people([[15,31.4,'#a4574a'],[18.4,30.4,'#4f7286'],[20,31.4,'#d9d4c8'],[25.4,30.6,'#c79a48'],[36.6,31.6,'#5f7d63']],tone,glow)+lamps([[6.4,31.6],[27.6,31.6],[39.6,31.6]],tone,glow,2.8)+form([...cab(6,33.8,'#d9d4c8'),...cab(24,35.5,'#a4574a'),...cab(37,33.8,'#4f7286')]);
 }},
 // Cape Florida Lighthouse: whitewashed brick, a black lantern, the keeper's
 // cottage under palms and the beach around the point.
 capeflorida:{lot:[52,42],ground:'#3f7d8a',scale:1.45,draw({form,tone,glow,lit}){
  const dark=glow?'#ffdc98':lit?tone('#3f4a50'):tone('#5b6a70'),black='#2d3337';
  const shore=bend([[0,0],[26,0],[52,0],[52,12],[47,22],[44,30],[34,33.4],[22,36],[10,34.6],[0,37]].map(p=>p),.02,6).map(([x,y,z])=>[Math.max(0,Math.min(52,x)),Math.max(0,Math.min(42,y)),z]);
  const inner=(k,z,dx=0,dy=0)=>shore.map(([x,y])=>[x<=.01?0:Math.max(0,(x-14)*k+14+dx),y<=.01?0:Math.max(0,(y-8)*k+8+dy),z]);
  let art=crests([[4,39.4,3],[14,40.4,2.6],[24,39.4,3],[33,38,2.6],[42,36.4,3],[47,30,2.4],[49,40,2],[38,41,2.4]],tone('#8fb9c0'))+paint(shore.map(([x,y])=>[x+1.1*(x>0),y+1.4*(y>0),.02]).map(([x,y,z])=>[Math.min(52,x),Math.min(42,y),z]),tone('#7fb0b3'))+paint(shore,tone('#e6d9b8'))+paint(inner(.8,.03),tone('#8fa566'))+paint(inner(.66,.035,1,0),tone('#7d985a'));
  // The path of red brick up to the door.
  art+=lines([[[29,31.6,.05],[27.4,25,.05],[25,20.6,.05]],[[25,20.6,.05],[17,20,.05],[13,17,.05]]],tone('#b9826c'),1.6)+paint(oval(25,16.4,5.6,4.6,.04,24),tone('#c2907a'));
  // The cottage of the keeper, with porches on both sides.
  const x=6,y=9,w=11,d=6.4,h=3.4;
  art+=panes([shade(x+w,y,d+2,5,52)],shadow)+form([...cube(x,y,w,d,0,h,'#a9634f'),...pitched(flat,x-.4,y+d+.1,w+.8,d+.2,h,2.6,'#8d8478','#a9634f')])+form([...cube(x+1.6,y+2.7,1,1,h+1.6,2.4,'#8a4f40'),...cube(x+8.4,y+2.7,1,1,h+1.6,2.4,'#8a4f40')])+panes([...[1,3.4,7.2,9].map(a=>patch(front(y+d+.03),x+a,1,1,1.5)),...[1.2,3.8].map(a=>patch(right(x+w+.03),y+a,1,1,1.5))],dark)+panes([patch(front(y+d+.03),x+5.1,.1,1.2,2.3)],tone('#eee9dc'));
  art+=form([...cube(x-.2,y+d,w+.4,2.4,0,.35,'#cfc8b6')])+lines(Array.from({length:6},(_,i)=>[[x+.2+i*(w-.4)/5,y+d+2.2,.35],[x+.2+i*(w-.4)/5,y+d+2.2,2.7]]),tone('#f1eee4'),.24)+form([[[[x-.4,y+d,3.4],[x+w+.4,y+d,3.4],[x+w+.4,y+d+2.6,2.7],[x-.4,y+d+2.6,2.7]],'#9a9084',[0,.4,1]]]);
  art+=palms([[4,18.6,.95],[19.6,8.4,1.05],[21,12.4,.85],[33.4,9,1],[37,12.6,.9],[41,7,1]],tone)+grove([[3,5,1],[10,4.6,1.1],[27,5,1],[31.6,5.4,1.1],[36,4.4,1],[44,4.6,1],[46,10,.95],[41.6,14.4,.95],[3,24,.95]],tone,'#5f8f52');
  // The tower grows narrower to its gallery.
  const cx=25,cy=15,H=25,r=z=>3.5-1.45*z/H,tower=(a,b,c)=>ring(cx,cy,[r(a),r(a)],a,[r(b),r(b)],b,c,{n:28});
  art+=paint([[cx+1.4,cy+2.6,.05],[cx+12.6,cy-2.6,.05],[cx+12.2,cy-5.4,.05],[cx+1.2,cy-2.8,.05]],shadow)+form([...ring(cx,cy,[3.9,3.9],0,[3.9,3.9],.6,'#cfcabc',{n:28}),disc(cx,cy,3.9,3.9,.6,'#d9d5c8',28)])+form(tower(.6,H,'#f2f0e8'));
  const face=(a,z,w,h)=>{const at=(t,u)=>[cx+(r(u)+.05)*Math.cos(a+t/r(u)),cy+(r(u)+.05)*Math.sin(a+t/r(u)),u];return arch(at,-w/2,z,w,h)};
  art+=panes([face(1.15,.6,1.5,2.7)],tone('#4c423a'))+panes([face(1.05,9,.8,1.3),face(1.05,16,.8,1.3),face(.2,12.6,.8,1.3),face(.2,20,.7,1.1)],dark);
  // The gallery and the lantern, black iron with a pale lens.
  const n={n:20};
  art+=form([...ring(cx,cy,[2.1,2.1],H,[3.1,3.1],H+.9,'#e3e0d6',n),...ring(cx,cy,[3.3,3.3],H+.9,[3.3,3.3],H+1.2,black,n),disc(cx,cy,3.3,3.3,H+1.2,'#454d52',20),...ring(cx,cy,[2,2],H+1.2,[2,2],H+3.2,black,n),...ring(cx,cy,[2.6,2.6],H+3.2,[2.6,2.6],H+3.5,black,n),disc(cx,cy,2.6,2.6,H+3.5,'#454d52',20),...ring(cx,cy,[1.6,1.6],H+3.5,[1.6,1.6],H+5.8,glow?'!#fff0c2':lit?'!#e8d8a4':'#a9c3c8',n)]);
  const rail=(R,z)=>lines([Array.from({length:21},(_,i)=>[cx+R*Math.cos(2*pi*i/20),cy+R*Math.sin(2*pi*i/20),z])],tone(black),.18)+lines(Array.from({length:12},(_,i)=>{const a=-.95+i*.3;return [[cx+R*Math.cos(a),cy+R*Math.sin(a),z-1],[cx+R*Math.cos(a),cy+R*Math.sin(a),z]]}),tone(black),.12);
  art+=rail(3.2,H+2.2)+lines(Array.from({length:8},(_,i)=>{const a=-.95+i*.45;return [[cx+1.63*Math.cos(a),cy+1.63*Math.sin(a),H+3.5],[cx+1.63*Math.cos(a),cy+1.63*Math.sin(a),H+5.8]]}),tone(black),.18)+form([...ring(cx,cy,[2,2],H+5.8,[2,2],H+6.1,black,n),...ring(cx,cy,[2,2],H+6.1,[.3,.3],H+7.5,black,n)])+line([[cx,cy,H+7.5],[cx,cy,H+9]],tone(black),.2)+line([[cx,cy,H+7.8],[cx,cy,H+7.85]],tone(black),.6);
  // Bathers, umbrellas and a sailing boat.
  const beach=[[8,33,'#c9675a'],[14.4,34,'#5b8fa8'],[21.6,33.6,'#d2a550'],[36.4,30.4,'#c9675a'],[41,27,'#5b8fa8']];
  art+=palms([[33.6,24.6,.9],[37,20,1],[8,28,.95],[12.4,29.4,.85]],tone)+umbrellas(beach,tone,glow)+people([[10.6,34,'#a4574a'],[17,34.6,'#d9d4c8'],[25,34,'#4f7286'],[29.4,33,'#c79a48'],[38.8,29.4,'#d9d4c8'],[26.4,24.4,'#a4574a'],[28.4,27,'#5f7d63']],tone,glow);
  const bx=44,by2=37;
  return art+paint([[bx-2,by2,.1],[bx+2.6,by2,.1],[bx+2,by2+1,.05],[bx-1.6,by2+1,.05]],tone('#5d6a70'))+form(cube(bx-1.9,by2-.4,4.2,1.1,.1,.6,'#e8e6dd','#c9a878'))+line([[bx,by2,.6],[bx,by2,7]],tone('#8b979b'),.18)+paint([[bx-.2,by2,1.3],[bx-.2,by2,6.8],[bx-2.4,by2,1.5]],tone('#e2ddcf'))+paint([[bx+.2,by2,1.3],[bx+.2,by2,6.4],[bx+2.4,by2,1.5]],tone('#cfe0e2'));
 }},
 // The Biltmore: a tower like the Giralda over wings of ten floors with tiled
 // roofs, an arcade in front and the long pool in the garden.
 biltmore:{lot:[70,50],ground:'#7d9c5c',scale:1.6,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4e4a47'):tone('#6d6a66'),wall='#dcab7a',pale='#efe3cb',tile='#a85c43';
  let art=paint(slab(0,28,70,9),tone('#c9bda2'))+panes([slab(3,38,64,1.6,.03),slab(33,36,4,14,.03)],tone('#d6cbb0'));
  // A wing with rows of windows under a hipped roof.
  const wing=(x,y,w,d,h,rows,o={})=>{
   const m=Math.max(1,Math.round(w/1.9)),k=Math.max(1,Math.round(d/1.9)),step=(h-2.6)/rows;
   return panes([shade(x+w,y,d,h*.8,o.end||70)],shadow)+form(cube(x,y,w,d,0,h,wall,tile))+form([...cube(x-.3,y-.3,w+.6,d+.6,h-.1,.4,pale,tile),...pitched(flat,x-.5,y+d+.5,w+1,d+1,h+.3,o.rise||2.3,tile,tile,{across:!!o.across,hip:o.hip??2.6})])+
    panes([...grid(front(y+d+.03),x+.3,2.4,w-.6,h-2.8,m,rows,.46,.6),...grid(right(x+w+.03),y+.3,2.4,d-.6,h-2.8,k,rows,.46,.6)],dark)+panes([...Array.from({length:m},(_,i)=>arch(front(y+d+.03),x+.3+(i+.2)*(w-.6)/m,.1,(w-.6)/m*.6,1.9)),...Array.from({length:k},(_,i)=>arch(right(x+w+.03),y+.3+(i+.2)*(d-.6)/k,.1,(d-.6)/k*.6,1.9))],dark)+
    lines([2.35,2.4+step*(rows-1)].map(z=>[[x,y+d+.05,z],[x+w+.05,y+d+.05,z],[x+w+.05,y,z]]),tone(pale),.24);
  };
  art+=wing(4,9,15,8,9,3,{rise:2,end:19})+wing(15,6,14,10,13.6,5,{rise:2.4,end:27})+wing(51,9,15,8,9,3,{rise:2})+wing(41,6,13,10,13.6,5,{rise:2.4,end:54});
  art+=wing(26.4,5,17.2,13,17.6,7,{rise:2.6,hip:3,end:43.6});
  // The tower.
  const cx=35,cy=15.4,W=7.6,H=25,box=(w,z,h,c=wall,t='#d8c9a4')=>form(cube(cx-w/2,cy-w/2,w,w,z,h,c,t)),holes=(w,z,h,n,a,put=arch)=>panes([...Array.from({length:n},(_,i)=>put(front(cy+w/2+.04),cx-w/2+(i+.5)*w/n-a/2,z,a,h)),...Array.from({length:n},(_,i)=>put(right(cx+w/2+.04),cy-w/2+(i+.5)*w/n-a/2,z,a,h))],dark);
  const spires=(w,z,s=1)=>form([0,1].flatMap(a=>[0,1].flatMap(b=>[...cube(cx-w/2+a*(w-.9),cy-w/2+b*(w-.9),.9,.9,z,.8*s,pale),...ring(cx-w/2+.45+a*(w-.9),cy-w/2+.45+b*(w-.9),[.42,.42],z+.8*s,[.03,.03],z+2.4*s,pale,{n:8})])));
  art+=box(W,0,H)+lines([[[cx-W/2+.4,cy+W/2+.05,1],[cx-W/2+.4,cy+W/2+.05,H]],[[cx+W/2-.4,cy+W/2+.05,1],[cx+W/2-.4,cy+W/2+.05,H]],[[cx+W/2+.05,cy+W/2-.4,1],[cx+W/2+.05,cy+W/2-.4,H]]],tone(pale),.75)+[0,1,2,3,4,5,6].map(i=>holes(W-1.4,2.6+i*3,1.5,3,.8,(p,a,z,w,h)=>patch((u,v)=>{const q=p(u,v);return q[1]>cy+(W-1.4)/2?[q[0],cy+W/2+.05,q[2]]:[cx+W/2+.05,q[1],q[2]]},a,z,w,h))).join('');
  art+=box(W+.9,H,.6,pale)+spires(W+.6,H+.6);
  let z=H+.6;
  art+=box(6,z,5)+holes(6,z+.7,3.5,2,1.5)+box(6.8,z+5,.5,pale)+spires(6.6,z+5.5,.9);z+=5.5;
  art+=box(4.2,z,3.2)+holes(4.2,z+.5,2.2,2,1)+box(4.8,z+3.2,.4,pale)+spires(4.6,z+3.6,.6);z+=3.6;
  art+=form([...ring(cx,cy,[1.5,1.5],z,[1.5,1.5],z+2.2,pale,{n:14}),...ring(cx,cy,[1.75,1.75],z+2.2,[1.75,1.75],z+2.5,pale,{n:14}),...dome(cx,cy,1.5,z+2.5,1.6,tile,{n:14,rows:4})])+panes([0,.75,1.5].map(a=>{const u=t=>[cx+1.54*Math.cos(a+t),cy+1.54*Math.sin(a+t)];return [[...u(-.2),z+.3],[...u(.2),z+.3],[...u(.2),z+1.8],[...u(-.2),z+1.8]]}),dark)+line([[cx,cy,z+4.1],[cx,cy,z+5.8]],tone('#5f5a50'),.2);
  // The arcade across the front, with a terrace on top.
  const ax=20,aw=30,ay=20,ad=5,ah=4.8,n=11;
  art+=panes([shade(ax+aw,ay,ad,ah,70)],shadow)+form(cube(ax,ay,aw,ad,0,ah,pale,'#cdb999'))+panes(Array.from({length:n},(_,i)=>arch(front(ay+ad+.03),ax+.5+i*(aw-1)/n+.35,.1,(aw-1)/n-.7,3.9)),on(glow?'#f3c98a':'#8d7a66'))+panes([0,1].map(i=>arch(right(ax+aw+.03),ay+.5+i*2.2,.1,1.7,3.9)),on(glow?'#f3c98a':'#8d7a66'))+form([[[[ax-.3,ay+ad+.4,ah],[ax+aw+.3,ay+ad+.4,ah],[ax+aw+.3,ay+ad-1.4,ah+.9],[ax-.3,ay+ad-1.4,ah+.9]],tile,[0,.4,1]]])+lines(Array.from({length:19},(_,i)=>[[ax+.4+i*1.63,ay+ad+.42,ah+.03],[ax+.4+i*1.63,ay+ad-1.4,ah+.93]]),tone('#8f4a37'),.14);
  // The drive around a fountain.
  art+=paint(oval(35,31.8,4.4,3.2,.05,28),tone('#8aa866'))+form([...ring(35,31.8,[2.2,1.7],0,[2.2,1.7],.6,pale,{n:22}),disc(35,31.8,1.9,1.4,.5,glow?'!#8fc3d3':'#6fa9b6',22),...ring(35,31.8,[.3,.3],.5,[.2,.2],1.6,pale,{n:8}),...ring(35,31.8,[.25,.2],1.6,[.9,.7],2,pale,{n:14}),disc(35,31.8,.8,.6,2,glow?'!#a9d6e0':'#8fc0ca',14)])+lines([-1,-.35,.35,1].map(a=>[0,.3,.6,1].map(t=>[35+a*t*1.4,31.8+Math.abs(a)*t*.6,2+t*1.5-t*t*2.7])),glow?'#e2f3f6':tone('#dcebee'),.16);
  art+=form([...cab(8,29.4,'#d9d4c8'),...cab(18,33,'#4f7286'),...cab(46,29.6,'#c79a48'),...cab(57,33.2,'#a4574a')]);
  // The pool, once the largest of its kind, with statues and cabanas.
  const px=6,pw=24,py=41,pd=6.4;
  art+=paint(slab(px-1.4,py-1.2,pw+2.8,pd+2.4,.04),tone('#d9cfb8'))+paint(slab(px,py,pw,pd,.05),glow?'#6fb8c9':tone('#5fa9b8'))+paint(slab(px+3,py+1.2,pw-6,pd-2.4,.055),glow?'#86cbd9':tone('#74bac6'))+lines([[[px,py,.07],[px+pw,py,.07],[px+pw,py+pd,.07],[px,py+pd,.07],[px,py,.07]]],tone('#f1ede0'),.4)+crests([[px+3,py+2,2],[px+9,py+4.4,2.4],[px+15,py+2.2,2],[px+19.6,py+4,2]],tone('#d5eaed',glow?1.4:1));
  art+=form([px-.9,px+pw+.9].flatMap(x=>[py+.6,py+pd-.6].flatMap(y=>[...cube(x-.4,y-.4,.8,.8,0,1.1,pale),...ring(x,y,[.24,.24],1.1,[.16,.16],2.6,'#e6e0d0',{n:7})])));
  art+=umbrellas([[41,41.6,'#c9805a'],[45.6,44.4,'#c9805a'],[50.2,41.6,'#c9805a'],[54.8,44.4,'#c9805a']],tone,glow)+lines([[39.4,43.4],[43.6,42.2],[47.4,46],[52.4,43],[56.6,46]].map(([x,y])=>[[x,y,.4],[x+1.7,y,.4]]),tone('#f1ede0'),.6);
  return art+palms([[2.6,20.4,.95],[10,20.6,1],[16.4,23,.92],[53.4,23,.92],[60,20.6,1],[67,20.4,.95],[24.6,27.4,.8],[30,27.6,.84],[40,27.6,.84],[45.4,27.4,.8],[3,35.4,.9],[66.6,35.4,.9],[34.4,44.6,.95],[60.6,40.6,1],[66,45,.95],[37,48,.85]],tone)+people([[33.6,27.6,'#a4574a'],[36.4,27.8,'#4f7286'],[27,38.8,'#d9d4c8'],[44,38.6,'#c79a48'],[11,40.4,'#a4574a'],[24,48.6,'#5f7d63'],[49,38.8,'#4f7286'],[58,41.8,'#d9d4c8']],tone,glow)+lamps([[13,38.6],[29.6,38.6],[48,38.6],[63.6,38.6]],tone,glow,2.8);
 }},
 // Vizcaya: the villa on the bay between two towers, striped awnings over its
 // arches, steps down to the water and the stone barge.
 vizcaya:{lot:[62,52],ground:'#3f7d8a',scale:1.55,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4e5558'):tone('#6d7678'),wall='#e6d9c0',pale='#f0e9d8',tile='#a8614a',stone='#bfb39a';
  let art=paint(slab(0,0,62,31),tone('#7f9c5d'))+form(cube(0,31,62,1.2,0,.01,stone))+panes([slab(0,30,62,2.2,.03)],tone('#cfc4aa'));
  // The garden at the left: clipped hedges around a pool.
  art+=paint(slab(1.6,6,12,22,.03),tone('#cfc4aa'))+paint(slab(5,9,5.4,16,.05),glow?'#5f9fb0':tone('#5b9aa8'))+form([[2.2,7,1.4,20],[11.8,7,1.4,20]].flatMap(([x,y,w,d])=>cube(x,y,w,d,0,1.1,'#4f7f4b','#5f9356')))+form([[7.7,6.8],[7.7,26.6]].flatMap(([x,y])=>[...cube(x-.5,y-.5,1,1,0,.9,stone),...ring(x,y,[.3,.3],.9,[.18,.18],2.6,pale,{n:8})]));
  art+=grove([[2.6,2.6,1.05],[7.4,2.4,1.1],[12.4,2.8,1],[17,3,1],[54.4,3,1.1],[58.8,3.4,1.1],[58.6,8.6,1],[55.4,12,.95],[59,15.6,.95]],tone,'#4f8a4d');
  // The middle, lower than the towers, and the towers with hipped roofs.
  const x=18,y=8,w=34,d=16,h=8.6,F=front(y+d+.03);
  art+=panes([shade(x+w,y,d,h+4,62)],shadow)+form(cube(x,y,w,d,0,h,wall,'#c9b592'))+form([...cube(x-.3,y-.3,w+.6,d+.6,h,.5,pale,tile),...pitched(flat,x+7,y+d+.4,w-14,d+.8,h+.5,2.6,tile,tile,{hip:0})]);
  const tower=(tx,tw)=>form(cube(tx,y-.6,tw,d+1.6,0,12.4,wall,tile))+form([...cube(tx-.4,y-1,tw+.8,d+2.4,12.4,.5,pale,tile),...pitched(flat,tx-.6,y+d+1.6,tw+1.2,d+2.8,12.9,2.7,tile,tile,{across:true,hip:3.4})])+panes([...[0,1].flatMap(i=>[patch(front(y+d+1.03),tx+1.1+i*(tw-3.5),1.4,1.3,2.2),patch(front(y+d+1.03),tx+1.1+i*(tw-3.5),5.6,1.3,2.4),patch(front(y+d+1.03),tx+1.2+i*(tw-3.5),9.8,1.1,1.4)]),...[0,1,2,3,4].flatMap(i=>[patch(right(tx+tw+.03),y+.8+i*3.2,1.4,1.3,2.2),patch(right(tx+tw+.03),y+.8+i*3.2,5.6,1.3,2.4),patch(right(tx+tw+.03),y+.9+i*3.2,9.8,1.1,1.4)])],dark)+lines([4.6,9.1].map(z=>[[tx,y+d+1.06,z],[tx+tw+.05,y+d+1.06,z],[tx+tw+.05,y-.6,z]]),tone(pale),.3)+lines([[tx+.25,y+d+1.06],[tx+tw-.25,y+d+1.06],[tx+tw+.05,y+d+.75]].map(([a,b])=>[[a,b,.2],[a,b,12.2]]),tone(pale),.46);
  art+=tower(x,8);
  // Three arches with striped awnings, and an open gallery above.
  const mx=x+8,mw=w-16;
  art+=panes([0,1,2,3,4].map(i=>arch(F,mx+.7+i*(mw-.6)/5,.1,2.3,4)),dark)+lines([[[mx,y+d+.06,4.7],[mx+mw,y+d+.06,4.7]]],tone(pale),.34)+panes([0,1,2,3,4,5,6].map(i=>patch(F,mx+.7+i*(mw-.4)/7,5.5,1.3,2.1)),dark);
  art+=[1,2,3].flatMap(i=>{const a=mx+.45+i*(mw-.6)/5,g=6;return Array.from({length:g},(_,k)=>paint([[a+k*2.8/g,y+d+.08,4.3],[a+(k+1)*2.8/g,y+d+.08,4.3],[a+(k+1)*2.8/g,y+d+1.5,2.9],[a+k*2.8/g,y+d+1.5,2.9]],tone(k%2?'#d9b04a':'#3f6f95',glow?1.25:1)))}).join('');
  // The curved gable with its crest over the middle.
  const gy=y+d+.1,gx=mx+mw/2;
  art+=paint([[-4.6,0],[-4,.9],[-2.6,1.1],[-1.7,2.5],[0,3.3],[1.7,2.5],[2.6,1.1],[4,.9],[4.6,0]].map(([a,b])=>[gx+a,gy,h+.5+b]),tone(pale,.95))+lines([[-1.7,2.5],[0,3.3],[1.7,2.5],[-4,.9],[4,.9]].map(([a,b])=>[[gx+a,gy,h+.5+b],[gx+a,gy,h+1.5+b]]),tone('#cdbf9f'),.3)+paint(oval(gx,0,.8,.8,0,16).map(([a,b])=>[a,gy+.03,h+1.8+b]),on(glow?'#ffe3a6':'#8d7f66'));
  art+=tower(x+w-8,8);
  // The terrace, its balustrade and the steps to the bay.
  art+=form([...cube(x-3,y+d+1,w+6,3.6,0,.5,stone,'#d6ccb4')])+form([0,1,2,3,4].flatMap(i=>cube(gx-5-i*.5,28.6+i*.75,10+i,.75,0,.5-i*.09,pale,'#ded5be')))+lines([[x-3,gx-5.6],[gx+5.6,x+w+3]].map(([a,b])=>[[a,28.5,1.4],[b,28.5,1.4]]),tone(pale),.36)+lines([[x-3,gx-5.6],[gx+5.6,x+w+3]].flatMap(([a,b])=>Array.from({length:Math.round((b-a)/1.1)+1},(_,i)=>i).map(i=>[[a+i*(b-a)/Math.round((b-a)/1.1),28.5,.5],[a+i*(b-a)/Math.round((b-a)/1.1),28.5,1.3]])),tone(pale,.9),.26);
  // The water, with mooring poles, a gondola and the barge.
  art+=form(cube(0,31.6,62,.6,-.01,.4,pale,'#d9cfb8'))+panes([slab(0,32.2,62,1.4,.02)],tone('#6fa5ab'))+crests([[4,37,3],[12,42,3],[20,38,2.6],[9,48,3],[24,48.6,3],[44,48,2.6],[52,36.6,3],[57,44,2.6],[36,49.6,3]],tone('#8fb9c0'));
  art+=lines([[25,33],[27,33.6],[43,33.6],[45,33]].map(([a,b])=>[[a,b,0],[a,b,4]]),tone('#e8e2d2'),.34)+lines([[25,33],[27,33.6],[43,33.6],[45,33]].flatMap(([a,b])=>[.5,1.5,2.5,3.5].map(z=>[[a,b,z],[a,b,z+.4]])),tone('#3f6f95'),.36);
  const bx=20,bw=28,by=39.4,bd=5.6,hull=Array.from({length:25},(_,i)=>{const t=i/24;return [bx+bw*t,by+bd/2+(bd/2+1.3)*Math.sin(pi*t)**.5]}),back=Array.from({length:25},(_,i)=>{const t=1-i/24;return [bx+bw*t,by+bd/2-(bd/2+1.3)*Math.sin(pi*t)**.5]}),deck=[...hull,...back.slice(1,-1)];
  art+=panes([deck.map(([a,b])=>[a+1,b-.4,.03])],shadow)+form(prism(deck,0,1.8,'#b3a88f','#cfc5ad'))+lines([hull.map(([a,b])=>[a,b+.03,1.1])],tone('#8f866f'),.2)+lines([hull.map(([a,b])=>[a,b,2.7])],tone('#d9d0ba'),.34)+lines([back.map(([a,b])=>[a,b,2.05])],tone('#d9d0ba'),.5)+lines(hull.filter((_,i)=>i%2===0).map(([a,b])=>[[a,b,1.8],[a,b,2.6]]),tone('#c9bfa6'),.26);
  art+=form([bx+3.6,bx+bw-3.6].flatMap(a=>[...cube(a-.7,by+bd/2-.7,1.4,1.4,1.8,1.5,pale),...ring(a,by+bd/2,[.6,.6],3.3,[.12,.12],8.4,pale,{n:4,from:pi/4,to:pi/4+2*pi})]))+form([bx+10,bx+14,bx+18].flatMap(a=>[...cube(a-.5,by+1.2,1,1,1.8,1,'#a89d86'),...ring(a,by+1.7,[.32,.32],2.8,[.2,.2],4.5,pale,{n:8})]))+grove([[bx+7,by+3,.5],[bx+21,by+3,.5]].map(([a,b,s])=>[a,b,s]),tone,'#5f8f52').replace(/^<path[^>]*>/,'');
  return art+palms([[14.6,27.6,.9],[55,25.4,.95],[58.6,27.6,1],[3.4,28,.85]],tone)+people([[30,30.4,'#a4574a'],[33.4,30.9,'#d9d4c8'],[38.6,30.6,'#4f7286'],[48,29.6,'#c79a48'],[10,29.4,'#5f7d63'],[4,30.6,'#a4574a']],tone,glow)+lamps([[2,30.8],[18,30.8],[52.6,30.8]],tone,glow,2.6);
 }},
 // Ocean Drive: pastel hotels of the 1930s with rounded corners, eyebrows over
 // the windows and tall signs, cafés under umbrellas and the beach across.
 oceandrive:{lot:[68,50],ground:'#d8cfba',scale:1.6,draw({form,tone,glow,lit}){
  const dark=glow?'#ffdc98':lit?tone('#4b5b63'):tone('#6a8894');
  let art=paint(slab(0,23.4,68,6),tone('#66696c'))+lines([[[1,26.4,.04],[67,26.4,.04]]],tone('#d9c58a'),.14)+paint(slab(0,20,68,3.4,.02),tone('#cdb7a4'))+paint(slab(0,29.4,68,2.2,.02),tone('#cdb7a4'))+paint(slab(0,31.6,68,5,.02),tone('#7f9c5d'))+paint(slab(0,36.6,68,9.6,.02),tone('#e8dcbc'))+paint(slab(0,46.2,68,1,.02),tone('#d2c8aa'))+paint(slab(0,47.1,68,2.9,.02),tone('#5b9fae'))+lines([Array.from({length:35},(_,i)=>[i*2,47.1+.25*Math.sin(i*1.3),.04])],tone('#eef2ee'),.4);
  // The low wall of the park along the beach.
  art+=form(cube(0,36.2,68,.5,0,.7,'#e2d8c2'));
  // A hotel: floors with bands of windows, and a middle that steps up.
  const hotel=(x,w,h,floors,wall,trim,band,o={})=>{
   const y=5,d=14,F=front(y+d+.04),R=right(x+w+.04),step=(h-3.2)/floors;
   let s=panes([shade(x+w,y,d,h*.8,o.end)],shadow)+form(cube(x,y,w,d,0,h,wall,'#d9d3c6'))+lines([[[x,y+d+.05,h],[x+w+.05,y+d+.05,h],[x+w+.05,y,h]]],tone(trim),.5);
   const mid=o.mid||3.2,mx=o.at==null?x+w/2-mid/2:x+o.at,cols=o.cols||2,left=mx-x,rest=x+w-mx-mid,wide=1.7;
   for(let f=0;f<floors;f++){const z=3.3+f*step+step*.22,t=step*.5;
    const spots=[...Array.from({length:cols},(_,i)=>x+(i+.5)*left/cols-wide/2),...Array.from({length:cols},(_,i)=>mx+mid+(i+.5)*rest/cols-wide/2)];
    s+=panes(spots.map(a=>patch(F,a,z,wide,t)),dark)+lines(spots.map(a=>[F(a+wide/2,z),F(a+wide/2,z+t)]),tone(trim),.12)+panes([0,1,2,3].map(i=>patch(R,y+1+i*3.3,z,1.7,t)),dark);
    s+=form([[x+.1,left-.2],[mx+mid+.1,rest-.2]].filter(a=>a[1]>.6).map(([a,b])=>[[[a,y+d,z+t+.24],[a+b,y+d,z+t+.24],[a+b,y+d+.7,z+t+.12],[a,y+d+.7,z+t+.12]],trim,[0,.1,1]]))+lines([[x+.1,left-.2],[mx+mid+.1,rest-.2]].filter(a=>a[1]>.6).map(([a,b])=>[[a,y+d+.7,z+t+.1],[a+b,y+d+.7,z+t+.1]]).concat([[[x+w+.06,y+d,z+t+.2],[x+w+.06,y+.3,z+t+.2]]]),tone(band),.24);
   }
   // The middle rises in steps to a fin.
   s+=form([...cube(mx,y+d-1.4,mid,2,0,h+1.6,trim,'#e4ded0'),...cube(mx+mid*.2,y+d-1.2,mid*.6,2.1,h+1.6,1.2,trim,'#e4ded0'),...cube(x+left*.55,y+d-.8,left*.45,.8,h,.8,wall),...cube(mx+mid,y+d-.8,rest*.45,.8,h,.8,wall)])+lines([.22,.5,.78].map(k=>[[mx+mid*k,y+d+.64,3.4],[mx+mid*k,y+d+.64,h+1.2]]),glow?band:tone(band),o.sign?.12:.3);
    // A hut and a tank on the roof.
   s+=form([...cube(x+w*.2,y+2.4,3,2.6,h,1.5,'#cfc9ba'),...cube(x+w*.62,y+5,1.8,1.6,h,1,'#aeb4b2')])+form([...ring(x+w*.75,y+2.6,[1,1],h,[1,1],h+1.5,'#b9ada0',{n:14}),disc(x+w*.75,y+2.6,1,1,h+1.5,'#cbc0b2',14)]);
   // The porch with its name in lights.
   s+=panes([...Array.from({length:Math.round(w/2.1)},(_,i)=>patch(F,x+.3+i*(w-.6)/Math.round(w/2.1),.1,(w-.6)/Math.round(w/2.1)*.84,2.3))],glow?'#ffe2a6':tone('#59707a'))+form(cube(x-.1,y+d,w+.2,2.4,2.6,.55,band,trim))+lines([[[x-.1,y+d+2.45,2.7],[x+w+.13,y+d+2.45,2.7],[x+w+.13,y+d,2.7]]],glow?(o.neon||'#f3e0c0'):tone(trim),.24);
   const c=x+w/2,u=.5,len=o.name.length*1.5*u-.25;
   return s+onSign(o.name,c-len/2,y+d+2.5,3.35,u,.55,glow?(o.neon||'#f6e6c4'):tone(o.ink||band),.24);
  };
  art+=grove([[3,2.4,.9],[20,2,.9],[36,2.2,.9],[52,2,.9],[65.4,2.4,.9]],tone,'#5b9356');
  art+=hotel(2,13.4,12.4,3,'#e8dca8','#f3efe2','#5f9f97',{name:'AVALON',cols:2,end:18.6,neon:'#9ad8c8'});
  art+=hotel(18.6,14.4,13.2,3,'#eceae2','#dfe7ea','#4f7fae',{name:'COLONY',cols:2,mid:2.6,end:36.2,neon:'#8fbff0',sign:true});
  // The upright sign of the Colony.
  const sx=25.8,sy=19.75;
  art+=form(cube(sx-1.1,19,2.2,.8,4.6,10.8,glow?'#2f4f86':'#4f7fae','#dfe7ea'))+[...'COLONY'].map((c,i)=>onSign(c,sx-.5,sy+.1,13.2-i*1.62,1,.56,glow?'#dcecff':tone('#f3f1e8'),.3)).join('');
  art+=hotel(36.4,12.6,11.2,2,'#e2b3a6','#f3ebe0','#a8625a',{name:'BEACON',cols:2,end:51.6,neon:'#f0b0a0'})+hotel(51.8,14,14,4,'#b9d3c4','#f1efe4','#c98a5a',{name:'BREAKWATER',cols:2,mid:2.8,end:68,neon:'#f0c890'});
  // Café tables along the sidewalk.
  art+=lines([4,6.6,11.4,14,20.4,23,28.6,31.2,38,40.6,45,47.6,53.6,56,61,63.6].map(x=>[[x-.4,22,.6],[x+.4,22,.6]]),tone('#f1ece0'),.5)+umbrellas([[4.4,21.9,'#5f9f97'],[13,21.9,'#5f9f97'],[21,21.9,'#4f7fae'],[30.6,21.9,'#4f7fae'],[38.6,21.9,'#b8665c'],[47,21.9,'#b8665c'],[54.4,21.9,'#c98a5a'],[63,21.9,'#c98a5a']],tone,glow);
  // An old convertible among the cars.
  const classic=(x,y,c)=>form([...cube(x,y,4.4,1.5,.35,.6,c),...cube(x+1.4,y+.15,1.5,1.2,.95,.2,'#8a5f48'),...cube(x+2.8,y+.12,.12,1.26,.95,.5,'#cfe0e4'),...cube(x-.15,y+.3,.2,.9,.45,.3,'#dfe3e1'),...cube(x+4.35,y+.2,.2,1.1,.4,.4,'#dfe3e1')])+lines([.9,3.5].map(k=>[[x+k,y+1.52,.34],[x+k,y+1.53,.34]]),tone('#23292c'),.72)+lines([.9,3.5].map(k=>[[x+k,y+1.54,.34],[x+k,y+1.55,.34]]),tone('#e9ebe4'),.3);
  art+=classic(26.4,23.9,'#86b8b0')+form([...cab(7,24,'#a4574a'),...cab(42,24,'#d9d4c8'),...cab(14,27.3,'#c79a48'),...cab(35,27.4,'#4f7286'),...cab(57,27.3,'#d9d4c8')]);
  // The lifeguard hut in stripes, on stilts.
  const lx=46,ly=39.4;
  art+=panes([shade(lx+4.6,ly,3.6,4.4,68)],shadow)+lines([[lx+.3,ly+.3],[lx+4.3,ly+.3],[lx+.3,ly+3.3],[lx+4.3,ly+3.3]].map(([a,b])=>[[a,b,0],[a,b,1.6]]),tone('#c7a77c'),.34)+form([...cube(lx-.5,ly-.4,5.6,5,1.5,.3,'#e2d8c2'),...cube(lx,ly,4.4,3.4,1.8,2.4,'#d9a24f'),...cube(lx,ly,4.4,3.4,2.6,.8,'#d98a7f'),...cube(lx-.5,ly-.5,5.4,4.8,4.2,.3,'#5f9f97','#7cb8ae')])+panes([patch(front(ly+3.45),lx+.6,2.6,3.2,1.1)],glow?'#ffe2a6':tone('#4b6d78'))+lines([[[lx-.4,ly+4.5,2.8],[lx+5,ly+4.5,2.8]],[[lx+5.03,ly+4.5,2.8],[lx+5.03,ly-.3,2.8]],...[-.4,1.4,3.2,5].map(a=>[[lx+a,ly+4.5,1.8],[lx+a,ly+4.5,2.8]])],tone('#f1ece0'),.18)+form([[[[lx-3.6,ly+1.2,0],[lx-3.6,ly+2.6,0],[lx-.5,ly+2.6,1.7],[lx-.5,ly+1.2,1.7]],'#cbb088',[-.4,0,1]]]);
  art+=umbrellas([[6,40.6,'#c9675a'],[12.4,42.6,'#5b8fa8'],[19,40,'#d2a550'],[26,42.8,'#c9675a'],[33,40.4,'#5b8fa8'],[40,43,'#d2a550'],[56,42.6,'#c9675a'],[62.6,40.4,'#5b8fa8']],tone,glow)+lines([[7.6,41.4],[14,43.6],[20.6,40.8],[27.6,43.6],[34.6,41.2],[57.8,43.4]].map(([x,y])=>[[x,y,.24],[x+1.7,y,.24]]),tone('#d98a7f'),.6);
  return art+palms([[4,33.6,1],[11,34.6,.95],[18.4,33.4,1.02],[25.4,34.6,.95],[32.4,33.4,1],[39.4,34.6,.95],[47,33.4,1],[54,34.4,.96],[61,33.4,1],[66,34.6,.92]],tone)+people([[9.4,22.6,'#a4574a'],[17,22.4,'#4f7286'],[26,22.6,'#d9d4c8'],[34.6,22.4,'#c79a48'],[50.6,22.4,'#a4574a'],[59,22.6,'#5f7d63'],[22,30.6,'#c79a48'],[43.4,30.4,'#a4574a'],[16,44.6,'#5b8fa8'],[23,44.8,'#c9675a'],[37,45,'#d9d4c8'],[52.6,45,'#c79a48'],[31,38.6,'#5f7d63'],[60,45.2,'#a4574a']],tone,glow);
 }},
 // Fontainebleau: the curved white slab of 1954 and its taller towers, over
 // pools shaped like bows with cabanas and palms. Concerts play by the pool.
 fontainebleau:{lot:[70,54],ground:'#bfb59f',scale:1.6,beams:[[21,38.4,3.6],[33,38.4,3.6]],draw({form,tone,glow,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),white='#eceae2';
  let art=paint(slab(0,46.6,70,5,.02),tone('#e8dcbc'))+paint(slab(0,51.4,70,2.6,.02),tone('#5b9fae'))+lines([Array.from({length:36},(_,i)=>[i*2,51.4+.25*Math.sin(i*1.3),.04])],tone('#eef2ee'),.4)+paint(slab(2,24,66,21,.03),tone('#d3c8b0'));
  // A curved wall of floors: glass behind white balconies.
  const curve=(cx,cy,r,from,to,z=0,n=16)=>Array.from({length:n+1},(_,i)=>{const a=from+(to-from)*i/n;return [cx+r*Math.cos(a),cy+r*Math.sin(a),z]}),lift=(l,z)=>l.map(([x,y])=>[x,y,z]);
  // The tower at the right, then the low one behind, then the curved slab.
  const tower=(x,y,w,d,h,n,end)=>panes([shade(x+w,y,d,h*.6,end)],shadow)+form(cube(x,y,w,d,0,h,glow?'#c4a26a':'#89a3ac',white))+form(Array.from({length:n},(_,i)=>cube(x-.25,y-.25,w+.5,d+.5,2.2+i*(h-2.4)/n,.55,white)).flat())+(glow?panes(Array.from({length:n-1},(_,i)=>i).flatMap(i=>[...Array.from({length:6},(_,k)=>k).filter(k=>dice(x+i*6+k)>.55).map(k=>patch(front(y+d+.05),x+.3+k*(w-.6)/6,2.85+i*(h-2.4)/n,(w-.6)/6*.8,.95)),...Array.from({length:5},(_,k)=>k).filter(k=>dice(x*2+i*5+k)>.55).map(k=>patch(right(x+w+.05),y+.3+k*(d-.6)/5,2.85+i*(h-2.4)/n,(d-.6)/5*.8,.95))]),'#ffe2a6'):'')+form(cube(x+w*.25,y+d*.2,w*.5,d*.5,h,1.8,'#d8d6cc'));
  const cx=20,cy=-15,r0=28,r1=35,a0=1.02,a1=2.16,H=17.4,near=curve(cx,cy,r1,a1,a0),far=curve(cx,cy,r0,a1,a0),floor=9,z0=3,step=(H-z0)/floor;
  const foot=[...near,...[...far].reverse()].map(([x,y])=>[x,y]);
  art+=panes([foot.map(([x,y])=>[x+6,y-2.4,.04])],shadow)+grove([[36.4,2.6,.95],[50.6,2.6,.95],[67.4,4,1],[67.6,11,.95]],tone,'#5b9356');
  art+=tower(52.4,4,12,10,27,11,70)+tower(39,5,9.6,8,19,8,52);
  art+=form(prism(foot,0,H,white,'#d9d7cd'))+panes(Array.from({length:16},(_,i)=>[[...near[i].slice(0,2),.1],[...near[i+1].slice(0,2),.1],[...near[i+1].slice(0,2),2.3],[...near[i].slice(0,2),2.3]]),glow?'#ffe2a6':tone('#59707a'));
  const out=curve(cx,cy,r1+.05,a1,a0),rim=curve(cx,cy,r1+.5,a1,a0);
  for(let f=0;f<floor;f++){const z=z0+f*step;
   art+=paint([...lift(out,z+.62),...lift(out,z+step-.1).reverse()],glow?'#e9c78d':tone('#7f97a1'))+panes(out.slice(1).flatMap((p,i)=>!glow||dice(i*7+f*3)<.5?[]:[[[...out[i].slice(0,2),z+.62],[...p.slice(0,2),z+.62],[...p.slice(0,2),z+step-.1],[...out[i].slice(0,2),z+step-.1]]]),'#ffdf9e')+form([[[...lift(rim,z-.05),...lift(out,z-.05).reverse()],white,up]])+form(belt(lift(rim,z-.05),lift(rim,z+.6),white,(x,y)=>[-x,-y,.01],2));
  }
  art+=lines(out.filter((_,i)=>i%2===0).map(([x,y])=>[[x,y+.03,z0],[x,y+.03,H-.2]]),tone(white,.93),.2)+lines([lift(rim,H)],tone('#f3f1ea'),.5)+form(cube(16,14.4,8.6,3.2,H,1.6,'#dcdacf'));
  // The name on the wall of dark stone by the road.
  // The bow of pools with cabanas around them.
  const pool=(l,k)=>{const o=bend(l,.05,6);return paint(o,tone('#efe9da'))+paint(o.map(([x,y,z])=>[k[0]+(x-k[0])*.93,k[1]+(y-k[1])*.9,z+.01]),glow?'#6fb8c9':tone('#5fa9b8'))+paint(o.map(([x,y,z])=>[k[0]+(x-k[0])*.66,k[1]+(y-k[1])*.6,z+.02]),glow?'#86cbd9':tone('#74bac6'))};
  art+=pool([[42,29],[50,27.4],[60,29],[65,33.4],[60,37.6],[51,36.4],[43,38],[39,33.4]],[52,32.8])+form([...ring(52,32.4,[2,1.6],.05,[2,1.6],.4,'#d8cdb4',{n:18}),disc(52,32.4,2,1.6,.4,'#7f9c5d',18)])+crests([[44,31,2],[57,34.6,2.2],[59,31,1.8],[45,35.4,2]],tone('#d5eaed',glow?1.4:1))+pool([[7,37],[13,35.4],[17,38],[13,41.4],[7,41]],[12,38.4]);
  const cabana=(x,y,c)=>panes([shade(x+2.6,y,2.2,2.2,70)],shadow)+form([...cube(x,y,2.6,2.2,0,2,'#f1ece0',c),...pitched(flat,x-.15,y+2.35,2.9,2.5,2,.9,c,c,{hip:1.2})])+panes([patch(front(y+2.24),x+.35,.1,1.9,1.6)],glow?'#ffe2a6':tone('#7a6a5c'));
  art+=[43,49,55,61].map((x,i)=>cabana(x,22.8,i%2?'#5b8fa8':'#d9b27c')).join('');
  art+=form(cube(1.6,29.4,.9,11.4,0,3.4,'#3f474b','#59646a'))+onRight('FONTAINEBLEAU',2.56,40.4,1.5,.56,.56,on('#f1efe6'),.24);
  // The stage by the pool with its lights.
  const sx=21,sw=12,sy=33.6;
  art+=panes([shade(sx+sw+.6,sy,5,6,70)],shadow)+form(cube(sx,sy,sw,4.4,0,1,'#3a4246','#59646a'))+paint([[sx+.4,sy+.6,1],[sx+sw-.4,sy+.6,1],[sx+sw-.4,sy+.6,6],[sx+.4,sy+.6,6]],glow?'#7d6fa8':tone('#4b5b70'))+(glow?panes([0,1,2,3].map(i=>[[sx+1+i*2.7,sy+.65,1.2],[sx+2.6+i*2.7,sy+.65,1.2],[sx+2.1+i*2.7,sy+.65,5.4],[sx+1.5+i*2.7,sy+.65,5.4]]),'#c98fb0'):'')+lines([[[sx,sy+.4,0],[sx,sy+.4,6.8],[sx+sw,sy+.4,6.8],[sx+sw,sy+.4,0]],[[sx,sy+4,0],[sx,sy+4,6.8],[sx+sw,sy+4,6.8],[sx+sw,sy+4,0]],[[sx,sy+.4,6.8],[sx,sy+4,6.8]],[[sx+sw,sy+.4,6.8],[sx+sw,sy+4,6.8]]],tone('#9aa5a7'),.32)+people([[25.6,35.6,'#d9b04a',1],[27.6,36,'#a4574a',1],[29.4,35.4,'#d9d4c8',1]],tone,glow);
  const fans=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63'];
  art+=people(Array.from({length:20},(_,i)=>[20.6+dice(i)*13,39.6+dice(i+50)*4.6,fans[i%5]]),tone,glow);
  art+=glow?spotlight(21,38.4,3,glow,box)+spotlight(33,38.4,3,glow,box):'';
  art+=umbrellas([[43,40.8,'#5b8fa8'],[50,41.2,'#d9b27c'],[57,40.8,'#5b8fa8'],[9,48.6,'#5b8fa8'],[25,48.8,'#d9b27c'],[41,48.8,'#5b8fa8']],tone,glow)+lines([[44.6,42],[51.6,42.4],[58.6,42],[10.6,49.8],[26.6,50],[42.6,50]].map(([x,y])=>[[x,y,.3],[x+1.7,y,.3]]),tone('#f1ede0'),.6);
  return art+palms([[4,25.4,.9],[37,28,.95],[67.4,27,.95],[4,45,.95],[17,44.8,.9],[37,45,.95],[66.6,45,.95]],tone)+people([[43,44,'#a4574a'],[54,43.8,'#d9d4c8'],[34,48.6,'#4f7286'],[45,50,'#c9675a'],[56,49.6,'#c79a48'],[12,33.4,'#d9d4c8'],[13.4,33.8,'#4f7286']],tone,glow);
 }},
 // Wynwood Walls: old warehouses around a garden, painted from the ground to the
 // roof, behind the black gate with the name cut out of it.
 wynwoodwalls:{lot:[58,46],ground:'#8d8f8c',scale:1.5,draw({form,tone,glow,lit}){
  const dark=glow?'#ffdc98':lit?tone('#3f474c'):tone('#566067'),bright=glow?1.35:1;
  let art=paint(slab(9.6,14,38,22,.02),tone('#79995a'))+panes([slab(26,14,3.4,24,.03),slab(9.6,24,38,2.2,.03)],tone('#cfc7b4'))+street(58,40,4.4,tone)+lines(Array.from({length:5},(_,i)=>[[46+i*1.3,40.4,.05],[46+i*1.3,44,.05]]),tone('#e6e4da'),.6);
  const red='#b8483f',gold='#dca63f',teal='#3f8f8c',blue='#3f6796',pink='#d98a94',cream='#ece3cc',ink='#2c3338',plum='#7a5486',green='#6f9a4f',orange='#d17a42';
  // Paint on a wall: `put` maps along and up, `pic` holds shapes of one color.
  const mural=(put,list)=>list.map(([c,...shapes])=>panes(shapes.map(s=>s.map(([a,z])=>put(a,z))),tone(c,bright))).join('');
  const rect=(a,z,w,h)=>[[a,z],[a+w,z],[a+w,z+h],[a,z+h]],round=(a,z,r,s=r,n=18)=>Array.from({length:n},(_,i)=>[a+r*Math.cos(2*pi*i/n),z+s*Math.sin(2*pi*i/n)]),half=(a,z,r,up=1,n=12)=>Array.from({length:n+1},(_,i)=>[a+r*Math.cos(pi*i/n),z+up*r*Math.sin(pi*i/n)]);
  const shed=(x,y,w,d,h,c,roof='#a9aaa4')=>panes([shade(x+w,y,d,h,58)],shadow)+form(cube(x,y,w,d,0,h,c,roof))+lines([[[x,y+d+.03,h],[x+w+.03,y+d+.03,h],[x+w+.03,y,h]]],tone('#d8d5ca'),.34)+form([...cube(x+w*.2,y+d*.3,2.2,1.8,h,1.1,'#c3c5bf'),...cube(x+w*.62,y+d*.4,1.8,1.6,h,.9,'#b5b8b3')]);
  // The long hall at the back, with three walls painted by three artists.
  art+=shed(8,3,42,10.4,8,'#cfc8b8');
  const F=front(13.45);
  art+=mural(F,[[red,rect(8,0,13.4,8)],[gold,...[0,1,2,3,4,5,6,7].map(i=>{const a=pi*i/8,b=a+pi/16;return [[14.7,0],[14.7+6.6*Math.cos(a),7.4*Math.sin(a)],[14.7+6.6*Math.cos(b),7.4*Math.sin(b)]]})],[cream,half(14.7,0,4.1)],[ink,half(14.7,0,3.4)],[teal,half(14.7,0,2.5)],[gold,half(14.7,0,1.4)]]);
  art+=mural(F,[[teal,rect(21.4,0,14,8)],[cream,round(28.4,4.1,4.6,3.3)],[blue,round(28.4,4.1,3,3)],[ink,round(28.4,4.1,1.6)],[cream,round(29.2,5,.6)],[pink,rect(21.4,0,14,.9)],[gold,...[0,1,2,3,4,5,6].map(i=>[[22+i*2,8],[23+i*2,8],[22.5+i*2,6.9]])]]);
  art+=mural(F,[[cream,rect(35.4,0,14.6,8)],[orange,...[0,1,2,3].map(i=>[[35.4+i*3.65,0],[37.2+i*3.65,0],[40.9+i*3.05,8],[39+i*3.05,8]])],[blue,...[0,1,2].map(i=>[[38+i*3.65,0],[38.9+i*3.65,0],[36.6+i*3.65,8],[35.7+i*3.65,8]])],[plum,round(39,5.2,1.3),round(47,2.8,1.5)],[green,round(43.4,3.4,1.7)],[gold,round(43.4,3.4,.9)]]);
  // The left hall: its painted side faces the garden.
  art+=shed(1.4,15,8,21,6.8,'#c4bcab');
  const R=right(9.45),q=(a,z)=>R(36-a,z);
  art+=mural(q,[[blue,rect(0,0,21,6.8)],[pink,...[0,1,2,3,4].map(i=>half(2.4+i*4.1,0,2))],[plum,...[0,1,2,3,4].map(i=>half(2.4+i*4.1,0,1.3))],[cream,...[0,1,2,3,4].map(i=>half(2.4+i*4.1,0,.6)),round(16.6,4.9,1.3)],[gold,round(16.6,4.9,.9),...[0,1,2,3].map(i=>[[1+i*3.6,6.8],[2.4+i*3.6,6.8],[1.7+i*3.6,4]])],[teal,[[0,3.1],[4,4],[8,2.8],[12,3.9],[16,2.9],[21,3.6],[21,3],[16,2.3],[12,3.3],[8,2.2],[4,3.4],[0,2.5]]]]);
  art+=mural(front(36.05),[[gold,rect(1.4,0,8,6.8)],[red,half(5.4,0,3.2)],[cream,half(5.4,0,2.3)],[red,half(5.4,0,1.4)]])+panes([arch(front(36.09),4.5,.05,1.8,2.6)],dark);
  // Lawns with sculptures, benches and young trees.
  art+=grove([[13,16.6,.85],[20,16.4,.8],[35,16.4,.8],[43,16.8,.85],[12.4,33,.85],[21.6,33.6,.8]],tone,'#5f9a4f');
  const stack=(x,y)=>panes([oval(x+1,y-.4,1.5,1.1,.04,14)],shadow)+[[1.4,red],[1.15,gold],[.95,teal],[.7,pink]].reduce(([s,z],[r,c])=>[s+form(dome(x,y,r,z+r*.6,r*.75,c,{n:14,rows:4}).concat(ring(x,y,[r*.75,r*.75],z,[r,r],z+r*.6,c,{n:14}))),z+r*1.3],['',.2])[0];
  art+=stack(17,20.4)+stack(38,30);
  const ringy=(x,y,r,c)=>{const p=k=>Array.from({length:25},(_,i)=>[x+k*Math.cos(2*pi*i/24),y,r+.2+k*Math.sin(2*pi*i/24)]);return panes([[[x-r,y,.04],[x+r,y,.04],[x+r+1.6,y-1,.04],[x-r+1.6,y-1,.04]]],shadow)+line(p(r),tone(c,.75*bright),.8)+line(p(r).map(([a,b,z])=>[a-.1,b,z+.1]),tone(c,bright),.42)};
  art+=ringy(20,29,2.1,plum)+ringy(39.4,19.8,1.7,orange);
  art+=form([[23,17.6],[31,17.6],[23,31.4],[31,31.4]].flatMap(([x,y])=>cube(x,y,2.4,.8,.25,.35,'#b98a5c')));
  // The right hall with a café, its roof and stripes around the windows.
  art+=shed(47.6,14,8.6,22,6.4,'#d9d2c2');
  const G=right(56.25);
  art+=mural(G,[[teal,rect(14,0,22,6.4)],[cream,...[0,1,2,3,4,5].map(i=>[[14+i*3.7,0],[15.8+i*3.7,0],[17.6+i*3,6.4],[15.8+i*3,6.4]])],[red,...[0,1,2,3].map(i=>round(17+i*5.4,3.2,1.9))],[gold,...[0,1,2,3].map(i=>round(17+i*5.4,3.2,1.1))],[ink,...[0,1,2,3].map(i=>round(17+i*5.4,3.2,.45))]]);
  art+=mural(front(36.05),[[ink,rect(47.6,0,8.6,6.4)],[pink,[[47.6,6.4],[50,6.4],[53,3.8],[50.4,3.8]],[[52.4,6.4],[54.6,6.4],[56.2,5],[56.2,3.8],[55.2,3.8]]],[gold,[[50.4,6.4],[51.8,6.4],[54.6,3.8],[53.2,3.8]]]])+panes([patch(front(36.09),48.2,.1,3.2,2.4),patch(front(36.09),52.2,.1,3.4,2.4)],dark)+form([[[[47.6,36,3.3],[56.2,36,3.3],[56.2,37.6,2.7],[47.6,37.6,2.7]],orange,[0,.3,1]]]);
  // The fence and the gate with the name.
  const fy=37.6,bars=(a,b)=>lines(Array.from({length:Math.floor((b-a)/.8)+1},(_,i)=>[[a+i*.8,fy,0],[a+i*.8,fy,2]]),tone('#33393d'),.16)+lines([.3,1.8].map(z=>[[a,fy,z],[b,fy,z]]),tone('#33393d'),.2);
  art+=bars(10,19.6)+bars(36.4,46.8)+form([...cube(19.4,fy-.4,.8,.8,0,7,'#4a5359'),...cube(35.6,fy-.4,.8,.8,0,7,'#4a5359'),...cube(18.4,fy-.3,19.2,.6,4.6,2.7,'#59646b','#79858b')])+onSign('WYNWOOD WALLS',19.5,fy+.33,6.85,.89,.78,glow?'#ffe4a8':tone('#d9e6ea'),.42);
  // Lights on strings across the garden.
  const swag=(a,b,z)=>Array.from({length:11},(_,i)=>{const t=i/10;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z-1.6*Math.sin(pi*t)]}),strings=[swag([10,18],[47,20],6.6),swag([10,29],[47,31],6.4)];
  art+=lines(strings,tone('#4a5258'),.09)+lines(strings.flat().map(([x,y,z])=>[[x,y,z-.2],[x,y,z-.22]]),glow?'#ffe9b0':tone('#efe9d8'),.44);
  return art+people([[14,24.8,'#a4574a'],[18,25,'#4f7286'],[23,24.6,'#d9d4c8'],[27.4,20,'#c79a48'],[28.4,20.4,'#a4574a'],[33,25,'#5f7d63'],[41,24.8,'#d9d4c8'],[27,34.6,'#4f7286'],[28.6,38.8,'#a4574a'],[30,39,'#d9d4c8'],[15,38.8,'#5f7d63'],[50,38.8,'#c79a48'],[53,38.6,'#4f7286']],tone,glow)+lamps([[8,39],[44.6,39]],tone,glow,3)+palms([[3,38.8,.75],[56.6,38.8,.72]],tone)+form([...cab(6,40.5,'#d9d4c8'),...cab(24,42.6,'#c79a48'),...cab(37,40.5,'#a4574a')]);
 }},
 // Skyviews at Bayside: the white wheel over the market halls and the marina.
 skyviews:{lot:[66,48],ground:'#3f7d8a',scale:1.6,draw(k){
  const {form,tone,glow,lit,boat}=k,on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b5b63'):tone('#6d8b97');
  let art=form(cube(0,0,66,27,0,.02,'#cfc3a8'))+form([[[[0,27,-.6],[66,27,-.6],[66,27,.4],[0,27,.4]],'#b7ad98',[0,1,0]]])+paint(slab(0,24.4,66,2.6,.03),tone('#b99a78'))+lines(Array.from({length:32},(_,i)=>[[1+i*2.06,24.5,.05],[1+i*2.06,26.9,.05]]),tone('#a4845f'),.12);
  art+=palms([[3,3,.95],[9,2.4,.9],[60,3,.95],[63.6,9,.9]],tone)+grove([[15,2.4,.9],[53,2.6,.9]],tone,'#5b9356');
  // Two market halls with blue gables, white frames and terraces.
  const hall=(x,w,name)=>{
   const y=9,d=12,h=5,F=front(y+d+.04),n=Math.round(w/3);
   let s=panes([shade(x+w,y,d,h+2,66)],shadow)+form(cube(x,y,w,d,0,h,'#e6e2d6','#b9b5a8'))+form([...pitched(flat,x-.5,y+d+.5,w+1,d+1,h,3.2,'#5f8f9f','#e6e2d6')]);
   s+=panes([...grid(F,x+.3,.1,w-.6,2.2,n,1,.86,1),...grid(F,x+.3,2.9,w-.6,1.7,n,1,.86,1),...grid(right(x+w+.04),y+.4,.1,d-.8,2.2,4,1,.84,1),...grid(right(x+w+.04),y+.4,2.9,d-.8,1.7,4,1,.84,1)],dark)+lines([[[x,y+d+.06,2.6],[x+w+.06,y+d+.06,2.6],[x+w+.06,y,2.6]]],tone('#f3f1ea'),.34);
   s+=lines(Array.from({length:Math.round(w/2)},(_,i)=>[[x+.4+i*2,y+d+.55,h+.06],[x+.4+i*2,y+d/2,h+3.2]]),tone('#4b7886'),.12);
   // A porch with a gable in the middle.
   const m=x+w/2;
   s+=form([...cube(m-3,y+d,6,1.8,3.1,1.7,'#f1efe6'),...pitched(flat,m-3.4,y+d+2,6.8,3.6,4.8,2.3,'#4f7f8f','#f1efe6',{across:true})])+lines([-2.7,2.7].map(a=>[[m+a,y+d+1.7,0],[m+a,y+d+1.7,3.2]]),tone('#f1efe6'),.36)+onSign(name,m-name.length*.33+.08,y+d+1.86,4.45,.44,.5,on(glow?'#ffe4a8':'#3f6f80'),.24);
   return s;
  };
  art+=paint([[36,15,.06],[50,9.4,.06],[52,11.4,.06],[38,17.4,.06]],shadow);
  art+=hall(3,19,'BAYSIDE')+hall(44,19,'MARKET');
  // The wheel stands between them on its platform.
  art+=panes([slab(24,10,20,9,.05)],tone('#b7ad98'))+form(cube(25,11,17,8,0,1,'#e6e2d6','#cfcabc'));
  art+=ferris(33.4,15,15.2,12.2,1,30,{...k,cabin:'#dfe6e8'});
  art+=form([...cube(27.4,19.6,12,1.8,1,.2,'#cfcabc'),...cube(28,20.2,3,1.8,0,2.2,'#4f7f8f','#e6e2d6'),...cube(36,20.2,3,1.8,0,2.2,'#4f7f8f','#e6e2d6')])+panes([patch(front(22.03),28.4,.9,2.2,.9),patch(front(22.03),36.4,.9,2.2,.9)],dark);
  // The stage with its tent, tables and lights along the water.
  art+=umbrellas([[5,23.4,'#d98a7f'],[9,23.6,'#5b8fa8'],[17,23.4,'#d2a550'],[21,23.6,'#d98a7f'],[46,23.4,'#5b8fa8'],[50,23.6,'#d2a550'],[58,23.4,'#d98a7f'],[62,23.6,'#5b8fa8']],tone,glow);
  // The marina: docks, boats and a pirate ship that takes visitors out.
  art+=panes([slab(0,27,66,1.4,.01)],shadow)+form([6,22,38,54].flatMap(x=>cube(x,27,1.6,15,.3,.35,'#a98a63','#c4a57c')))+lines([6,22,38,54].flatMap(x=>[31,36,41].flatMap(y=>[[[x+.1,y,0],[x+.1,y,1.5]],[[x+1.5,y,0],[x+1.5,y,1.5]]])),tone('#e6e2d6'),.3);
  const yacht=(x,y,s=1,c='#eceae2')=>{const l=6*s,w=1.9*s,p=(a,b,z)=>[x+a*w,y+b*l,z*s],deck=[p(0,0,0),p(1,0,0),p(1,.6,0),p(.5,1,0),p(0,.6,0)].map(([a,b])=>[a,b]);return panes([deck.map(([a,b])=>[a+.5,b-.2,.02])],shadow)+form(prism(deck,.1,.9*s,c,'#d9c3a0'))+form([...cube(x+.2*w,y+.12*l,w*.6,l*.42,.1+.9*s,.8*s,'#f3f1ea'),...cube(x+.28*w,y+.16*l,w*.44,l*.22,.1+1.7*s,.6*s,glow?'#d9b070':'#50636c','#f3f1ea')])};
  art+=inOrder([[2.4,29.4,1.05],[8.4,29,1],[18.6,29.6,1.1],[24.4,29,1],[34.6,29.4,1.05],[40.6,29,1.1],[50.4,29.4,1.05],[56.4,29,1],[61.4,33.6,1],[2.6,37,.9],[8.6,37,.95],[56.4,37,1]]).map(([x,y,s])=>yacht(x,y,s)).join('');
  const bx=28,by=42.6;
  art+=panes([[[bx-5.6,by-.6,.02],[bx+6.4,by-.6,.02],[bx+7.6,by-1.6,.02],[bx-4.6,by-1.6,.02]]],shadow)+form([...prism([[bx-6,by-1.3],[bx+4.4,by-1.3],[bx+7,by],[bx+4.4,by+1.3],[bx-6,by+1.3]],0,1.7,'#7a4f38','#b98a5c'),...cube(bx-6.2,by-1.4,3.2,2.8,1.7,1.4,'#8a5a40','#c79a68')])+lines([[[bx-6,by+1.33,1.3],[bx+4.4,by+1.33,1.3],[bx+7,by,1.4]]],tone('#d9b04a'),.24)+lines([[[bx-1.6,by,1.7],[bx-1.6,by,9.6]],[[bx+2.8,by,1.7],[bx+2.8,by,8.4]],[[bx+6.6,by,1.7],[bx+9.4,by,3]]],tone('#6d4a36'),.3)+paint([[bx-1.5,by-1.8,3],[bx-1.5,by+1.8,3],[bx-.7,by+1.5,8.4],[bx-.7,by-1.5,8.4]],tone('#efe6d2'))+paint([[bx+2.9,by-1.5,2.9],[bx+2.9,by+1.5,2.9],[bx+3.6,by+1.2,7.4],[bx+3.6,by-1.2,7.4]],tone('#e6dbc3'));
  art+=boat(46,44,'#c9675a',{sail:'#e6e2d6',size:1})+crests([[3,45.6,3],[14,44,3],[17,47,2.6],[40,46.8,3],[54,45.4,3],[60,42.4,2.6],[33,38,2.4],[46,38.4,2.4]],tone('#8fb9c0'));
  return art+people([[24.6,22.6,'#a4574a'],[26,23.2,'#4f7286'],[32,23,'#d9d4c8'],[33.4,22.6,'#c79a48'],[34.6,23.2,'#a4574a'],[41,23,'#5f7d63'],[42.4,23.6,'#d9d4c8'],[13,24,'#c79a48'],[54,24,'#4f7286'],[23,33,'#a4574a',.65],[39,35,'#d9d4c8',.65]],tone,glow)+lamps([[2,26],[14.6,26],[26.6,26],[40.4,26],[52.4,26],[64.4,26]],tone,glow,3)+palms([[24.6,8.6,.95],[42.6,8.8,.95],[1.6,22.4,.85],[64.6,21.6,.85]].filter(p=>p[1]>20),tone);
 }},
 // Hialeah Park: the vine-covered grandstand of 1925 with its curved stairs, the
 // track around a lake, and the flamingos on their island.
 hialeahpark:{lot:[74,54],ground:'#7d9c5c',scale:1.6,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4c5254'):tone('#66706f'),wall='#e3d6bb',pale='#f0e8d6',roof='#7f9a94';
  // The track: a loop with rails, and a lake with an island in the middle.
  const cx=37,cy=36.4,loop=(a,b,z)=>Array.from({length:48},(_,i)=>{const t=2*pi*i/48,c=Math.cos(t),s=Math.sin(t);return [cx+a*Math.sign(c)*Math.abs(c)**.62,cy+b*Math.sign(s)*Math.abs(s)**.78,z]});
  let art=paint(loop(35.4,15.8,.03),tone('#6f8f52'))+paint(loop(34.6,15.2,.035),tone('#c2a37b'))+paint(loop(30.6,11.8,.04),tone('#7fa55d'))+lines([loop(32.6,13.5,.05).concat([loop(32.6,13.5,.05)[0]])],tone('#b3936c'),.5);
  const water=bend([[18,34],[27,29.4],[40,30.6],[51,28.8],[58,33.4],[56,40],[46,43.4],[34,42],[23,43.6],[17,39.4]],.05,6),k=(m,z)=>water.map(([x,y])=>[37.6+(x-37.6)*m,36.6+(y-36.6)*(m-.03),z]);
  art+=paint(k(1.04,.045),tone('#a7bd84'))+paint(water,glow?'#4f8794':tone('#5b9aa8'))+paint(k(.8,.055),glow?'#5a95a2':tone('#69a8b4'))+crests([[22,38,2.4],[27,33,2],[48,40,2.4],[53,34,2],[31,40.4,2]],tone('#c3dfe2'));
  const isle=bend([[33,36],[37,33.6],[43,34.4],[45,37],[40,39.4],[35,38.8]],.06,5);
  art+=paint(isle.map(([x,y,z])=>[39+(x-39)*1.1,36.5+(y-36.5)*1.14,z]),tone('#d6c79f'))+paint(isle,tone('#7fa55d'));
  // White rails around the outer and the inner edge.
  const rail=(a,b)=>{const l=loop(a,b,1).concat([loop(a,b,1)[0]]);return lines([l],tone('#f1eee4'),.22)+lines(l.filter((_,i)=>i%2===0).map(([x,y])=>[[x,y,0],[x,y,1]]),tone('#e6e2d6'),.14)};
  art+=rail(30.8,12);
  // Flamingos wade in groups: legs, a round body and a bent neck.
  const bird=(x,y,s,flip,c)=>{const at=flatly(x,y,0,s),p=(u,v)=>at([u*flip,v]);return [line([p(-.12,0),p(-.08,1.15)],tone('#c9707a',glow?1.4:1),.13*s)+line([p(.14,0),p(.12,1.15)],tone('#c9707a',glow?1.4:1),.13*s),paint([[-.95,1.3],[-.6,1.75],[.1,1.85],[.62,1.6],[.6,1.2],[.05,1],[-.55,1.05]].map(([u,v])=>p(u,v)),tone(c,glow?1.45:1)),line([[.5,1.55],[.95,1.9],[.72,2.35],[.85,2.75],[1.18,2.7]].map(([u,v])=>p(u,v)),tone(c,glow?1.45:1.04),.24*s),line([p(1.18,2.7),p(1.4,2.45)],tone('#3a3d42',glow?1.6:1),.2*s)].join('')};
  const flock=[[24,37.6],[25.6,36.2],[26.4,38.6],[28,37],[29,39],[30.4,36],[31.4,38],[22.6,39.4],[33,40.8],[47.6,34],[49,35.6],[50.6,33.6],[51.4,36.4],[53,35],[48.6,38],[46.8,39.6],[36,35.6],[38.4,36.8],[41,35.4],[42.6,37.4]];
  art+=inOrder(flock).map(([x,y],i)=>bird(x,y,.92+.2*dice(i),i%3?1:-1,['#e58f98','#d97a86','#eda6a8'][i%3])).join('');
  // Horses near the finish.
  const horse=(x,y,c,silk)=>{const at=(u,v)=>[x+u,y,v];return lines([[at(-1,1.1),at(-1.6,0)],[at(-.8,1.1),at(-.5,0)],[at(.8,1.1),at(.5,.1)],[at(1,1.1),at(1.7,.2)]],tone(c,.8),.22)+line([at(-1.1,1.3),at(1,1.35)],tone(c),.8)+line([at(.95,1.5),at(1.7,2.3)],tone(c),.46)+line([at(1.65,2.3),at(2.2,2.05)],tone(c),.36)+line([at(-1.4,1.4),at(-2.1,1)],tone(c,.7),.2)+line([at(.1,1.9),at(.45,2.6)],tone(silk,glow?1.4:1),.55)+line([at(.62,2.95),at(.64,2.96)],tone('#f1eee4'),.5)};
  // The grandstand: a high open terrace under a long roof, before the track.
  const x=9,w=50,y=4,d=11,fy=y+d;
  art+=grove([[4,3,1.05],[5.4,8,.95],[64,3,1],[69,5.4,1.1],[70.4,11,1],[65.6,9,.95]],tone,'#4f8a4d')+panes([shade(x+w,y,d,11,74)],shadow)+form([...cube(x,y,w,d,0,4.6,wall,'#cbbf9f'),...cube(x,y,w,3,4.6,5.4,wall)]);
  // Arches below, half hidden by vines, and the seats above.
  const F=front(fy+.04),n=16;
  art+=panes(Array.from({length:n},(_,i)=>arch(F,x+.5+i*(w-1)/n+.45,.1,(w-1)/n-.9,3.5)),dark)+panes([0,1,2].map(i=>arch(right(x+w+.04),y+1+i*3.3,.1,2.2,3.5)),dark)+lines([[[x,fy+.06,4.3],[x+w+.06,fy+.06,4.3],[x+w+.06,y,4.3]]],tone(pale),.3);
  art+=form([0,1,2,3,4].flatMap(i=>cube(x+.4,fy-2-i*1.35,w-.8,1.35,4.6,.35+i*.62,i%2?'#8fa9a2':'#a7bdb5')))+people(Array.from({length:74},(_,i)=>{const r=Math.floor(dice(i)*5);return [x+1.4+dice(i+90)*(w-3),fy-1.3-r*1.35,['#d98a94','#e3dfd2','#4f7286','#c79a48'][i%4],4.95+r*.62]}),tone,glow);
  const posts=Array.from({length:11},(_,i)=>x+.4+i*(w-.8)/10);
  art+=lines(posts.map(a=>[[a,fy-.5,4.6],[a,fy-.5,11]]),tone(pale),.34)+lines([[[x,fy-.3,5.6],[x+w,fy-.3,5.6]]],tone(pale),.26)+form([...cube(x-1,y-.6,w+2,d+1.4,11,.5,pale,roof),...pitched(flat,x-1,fy+.8,w+2,d+1.4,11.5,2.2,roof,pale,{hip:4}),...cube(x+w/2-4,y+3,8,4.4,12,2.6,wall,roof),...pitched(flat,x+w/2-4.5,y+7.9,9,5.4,14.6,1.8,roof,roof,{hip:2})])+panes(grid(front(y+7.44),x+w/2-3.7,12.9,7.4,1.5,5,1,.7,1),dark)+lines(Array.from({length:21},(_,i)=>[[x+2+i*2.35,fy+.8,11.55],[x+2+i*2.35,y+d/2+2.6,13.1]]).filter((_,i)=>i<8||i>12),tone('#6b857f'),.12);
  if(glow)art+=lines(posts.slice(0,10).map(a=>[[a+2.4,fy+.2,10.1],[a+2.5,fy+.2,10.1]]),'#fff0c2',.6);
  art+=lines(Array.from({length:14},(_,i)=>{const a=x+1.2+i*3.6+dice(i)*1.2;return [[a,fy+.1,4.4-dice(i+3)*.6],[a+.7,fy+.1,3.9]]}),tone('#4f8a4d'),.9)+lines(Array.from({length:7},(_,i)=>[[x+.5+i*(w-1)/n*2.29,fy+.12,.1],[x+.5+i*(w-1)/n*2.29,fy+.12,4.4]]),tone('#5b9356'),.6);
  // Twin stairs that curve down to the lawn, with a fountain between them.
  const mx=x+w/2;
  art+=form([-1,1].flatMap(s=>[0,1,2,3,4,5].flatMap(i=>cube(mx+s*(2.6+i*.95)-.5,fy,1,1.6+(i>3?.5:0),0,3.6-i*.62,pale,'#d8cdb4'))))+form([...cube(mx-2.2,fy,4.4,1.6,0,4,pale,'#d8cdb4')])+panes([arch(front(fy+1.64),mx-1.1,.1,2.2,3.2)],on(glow?'#ffe3a6':'#6a5d4e'));
  art+=rail(35,15.5);
  art+=horse(29,48.6,'#6d4a36','#c9675a')+horse(33.4,49.6,'#8a5f42','#5b8fa8')+horse(37,48.8,'#4c3b30','#d2a550')+horse(41.4,49.8,'#9a7350','#7a5486');
  // The finish: a post with a red ball, and the board for the odds.
  art+=line([[50,46.4,0],[50,46.4,4.6]],tone('#f1eee4'),.3)+line([[50,46.4,4.8],[50.02,46.4,4.82]],on('#c4553f'),.9)+form([...cube(12,45.4,8.4,.7,1.2,3.4,'#3f5a4c','#5f7a6a')])+lines([[[12.8,45.8,0],[12.8,45.8,1.3]],[[19.6,45.8,0],[19.6,45.8,1.3]]],tone('#8b979b'),.3)+onSign('HIALEAH',12.7,46.14,3.35,.75,.48,on(glow?'#ffe4a8':'#e6e2d6'),.24)+lines([[[13,46.14,2.7],[19.4,46.14,2.7]],[[13,46.14,2],[17.6,46.14,2]]],on(glow?'#e9b860':'#c9d2c8'),.26);
  return art+palms([[2.6,16,1],[6,20,.9],[63,14.6,1],[68,18.6,.95],[72,22,.9],[13,19,.85],[25,18.4,.85],[43.6,18.4,.85],[55,19,.85],[3,50.4,.95],[71,50,1]],tone)+people([[30.6,18.2,'#d98a94'],[32,18.6,'#e3dfd2'],[36.6,18.4,'#4f7286'],[38,18,'#c79a48'],[21,18.8,'#a4574a'],[48.6,18.6,'#d9d4c8']],tone,glow);
 }},
 // University of Miami: the lake in the middle of campus, the glass student
 // center that curves along it, the library and rows of royal palms.
 umiami:{lot:[72,54],ground:'#739a57',scale:1.6,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b5b63'):tone('#6d8b97'),white='#eceae2',path='#d6cbb4';
  let art=panes([slab(0,16.6,72,2,.03),slab(20,16,3.6,38,.03),slab(0,47,72,2,.03)],tone(path));
  // The library: a tall block of shelves over a wide reading room.
  const block=(x,y,w,d,h,rows,c=white)=>panes([shade(x+w,y,d,h*.7,72)],shadow)+form(cube(x,y,w,d,0,h,c,'#cfccc1'))+panes([...grid(front(y+d+.03),x+.4,.6,w-.8,h-1,Math.round(w/1.7),rows,.74,.56),...grid(right(x+w+.03),y+.4,.6,d-.8,h-1,Math.round(d/1.7),rows,.74,.56)],dark);
  art+=grove([[2.6,2.4,1],[25.6,2.6,1],[69.6,3,1.05],[69,14.6,.95]],tone,'#5b9356')+block(5,3,16,11,4.4,2)+form(cube(5,3,16,11,4.4,1.5,white,'#cfccc1'))+form(cube(9,4.4,8,6,5.9,11,'#dcd8cb','#c3bfb2'))+lines(Array.from({length:9},(_,i)=>[[9.5+i*.88,10.44,6.1],[9.5+i*.88,10.44,16.2]]),tone('#b9b4a5'),.28)+lines(Array.from({length:6},(_,i)=>[[17.04,5+i*.95,6.1],[17.04,5+i*.95,16.2]]),tone('#b9b4a5'),.28)+panes([patch(front(10.46),9.4,15,7.2,.9),patch(right(17.05),4.9,15,5,.9)],dark);
  art+=onSign('RICHTER LIBRARY',5.8,14.06,4.7,.66,.42,on(glow?'#ffe4a8':'#3f6f52'),.2);
  // Halls at the back, one with orange brick and one with a round auditorium.
  art+=block(29,4,15,9,7,3)+block(48,3,17,10,9.4,4,'#d9cdb8')+form(cube(52,2.96,3,10.3,0,11,'#c77f4f','#b0704a'))+panes(grid(front(13.3),52.5,1,2,9.4,1,5,.8,.6),dark);
  // The lake with its fountain.
  const water=bend([[27,24],[38,22],[52,23.4],[64,22.6],[69.4,28],[66,36],[55,40.6],[42,39.6],[30,41.6],[25.6,34]],.05,6),k=(m,z)=>water.map(([x,y])=>[47+(x-47)*m,31.6+(y-31.6)*(m-.02),z]);
  art+=paint(k(1.05,.04),tone('#cfc3a4'))+paint(water,glow?'#4b8593':tone('#4f8fa0'))+paint(k(.8,.055),glow?'#5a95a2':tone('#5f9fae'))+crests([[31,30,2.4],[36,36,2.4],[56,26.6,2.4],[60,33,2.4],[42,26,2.2],[52,37,2.2]],tone('#bcdadf'));
  const jet=(x,y,h)=>[-1,-.6,-.2,.2,.6,1].map(a=>[0,.2,.45,.7,.9,1].map(t=>[x+a*t*2.4,y+Math.abs(a)*t*.9,h*(1-(1.6*t-.6)**2)+.02*t]).filter(p=>p[2]>=0));
  art+=panes([oval(48.4,30.6,3.6,2.4,.06,24)],on(glow?'#8fc3d0':'#9fcbd3'))+lines(jet(48.4,30.6,6),glow?'#e6f5f8':tone('#e2eff1'),.3)+line([[48.4,30.6,0],[48.4,30.6,7.4]],glow?'#f3fbfc':tone('#eef6f7'),.5);
  // The student center: a long curve of glass under a white roof.
  const ax=43,ay=18,arc=(r,z,n=26)=>Array.from({length:n+1},(_,i)=>{const a=2.06-(2.06-.86)*i/n;return [ax+r*1.12*Math.cos(a),ay+r*Math.sin(a),z]});
  const near=arc(33.6,0),far=arc(26.4,0),lift=(l,z)=>l.map(([x,y])=>[x,y,z]),ok=l=>l.map(([x,y,z])=>[x,Math.min(y,52.6),z]);
  // It stands along the near shore, so its back is to the lake and its front to the walk.
  const nearL=ok(near),farL=ok(far),foot=[...nearL,...[...farL].reverse()].map(([x,y])=>[x,y]);
  art+=form(prism(foot,0,6,glow?'#caa56a':'#9db4ba',white))+panes(nearL.slice(1).map((p,i)=>[[...nearL[i].slice(0,2),.2],[...p.slice(0,2),.2],[...p.slice(0,2),2.7],[...nearL[i].slice(0,2),2.7]]).map(l=>l.map(([x,y,z])=>[x,y+.04,z])),glow?'#ffe2a6':tone('#6b8f9b'))+panes(nearL.slice(1).map((p,i)=>[[...nearL[i].slice(0,2),3.3],[...p.slice(0,2),3.3],[...p.slice(0,2),5.6],[...nearL[i].slice(0,2),5.6]]).map(l=>l.map(([x,y,z])=>[x,y+.04,z])),glow?'#ffd98e':tone('#7fa0aa'))+lines([lift(nearL,3).map(([x,y,z])=>[x,y+.06,z])],tone(white),.4)+lines(nearL.map(([x,y])=>[[x,y+.06,.1],[x,y+.06,5.8]]),tone(white),.16);
  const lid=[...arc(35.2,6.2),...[...arc(25.6,7)].reverse()].map(([x,y,z])=>[x,Math.min(y,53.6),z]);
  art+=form([[lid,white,up],...belt(ok(arc(35.2,5.7)),ok(arc(35.2,6.3)),white,(x,y)=>[-x,-y,.01])])+lines([arc(30.6,6.64).map(([x,y,z])=>[x,Math.min(y,53),z])],tone('#c9ccc6'),1.4)+lines(near.filter((_,i)=>i%4===2).map(([x,y])=>{const p=[ax+(x-ax)*1.04,Math.min(53.4,ay+(y-ay)*1.04)];return [[...p,0],[...p,5.8]]}),tone('#f3f1ea'),.36);
  // The green sign, and an ibis on the lawn.
  art+=form(cube(4,49.8,12.6,.8,0,2.6,'#3f7a55',white))+onSign('U OF MIAMI',4.9,50.64,.8,.76,.62,on('#f1efe4'),.28);
  const ibis=flatly(18,45,0,1.3),b=(u,v)=>ibis([u,v]);
  art+=lines([[b(-.1,0),b(-.05,1)],[b(.2,0),b(.18,1)]],tone('#d98a4a'),.18)+paint([[-1,1.1],[-.5,1.75],[.3,1.7],[.6,1.3],[.1,.95],[-.6,.95]].map(([u,v])=>b(u,v)),tone('#f3f1ea',glow?1.4:1))+line([b(.45,1.5),b(.75,2.1),b(1,2.5)],tone('#f3f1ea',glow?1.4:1),.36)+line([b(1.05,2.5),b(1.5,2.35),b(1.75,1.9)],tone('#d98a4a',glow?1.4:1),.2);
  const walk=[0,1,2,3,4,5].flatMap(i=>[[18.6,20+i*4.6,.92],[25,20+i*4.6,.92]]).filter(([x,y])=>x<20||y<24);
  return art+grove([[3,22,1],[8.6,21.4,.95],[13.4,23,1],[4.4,28,.95],[11,29.4,1],[3,36,1],[9.4,38,.95],[13.6,34.6,.9],[4,43,.95],[31.4,20.4,.85],[70,20.6,.9]],tone,'#5f9651')+palms([...walk,[32,15.4,.85],[46.4,15.4,.85],[58,15.6,.85],[66.6,15.4,.85],[2.6,51,.9]],tone)+people([[21.4,22,'#c77f4f'],[22.6,26,'#3f7a55'],[21,31,'#d9d4c8'],[22,36.4,'#c77f4f'],[21.4,43,'#4f7286'],[12,17.6,'#3f7a55'],[34,17.8,'#c77f4f'],[36,17.4,'#d9d4c8'],[55,17.8,'#3f7a55'],[14,48,'#c77f4f'],[26,51,'#d9d4c8']],tone,glow)+lamps([[10,46.4],[28,17.2],[50,17.2],[68,17.2]],tone,glow,3);
 }},
 // Miami International: a horseshoe of terminals around its garage, with piers
 // full of planes, the hotel in the middle and the SkyTrain on the roof.
 mia:{lot:[78,60],ground:'#8f948b',scale:1.65,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5f828f'),white='#e4e5df',roof='#c3c8c5',pal={tone,glow};
  // The runway, its grass and the taxiway.
  let art=paint(slab(0,0,78,10.4),tone('#8fa468'))+paint(slab(0,2.6,78,4.4,.04),tone('#4a4f53'))+lines(Array.from({length:14},(_,i)=>[[6+i*5,4.8,.06],[8.8+i*5,4.8,.06]]),tone('#e6e6de'),.28)+lines([[[0,2.9,.06],[78,2.9,.06]],[[0,6.7,.06],[78,6.7,.06]]],tone('#c3c6bf'),.14)+lines([[[0,12.2,.05],[78,12.2,.05]]],tone('#83867f'),1.8)+lines([[[0,12.2,.06],[78,12.2,.06]]],tone('#d9c58a'),.16)+lines([-.9,-.3,.3,.9].map(k=>[[1,4.8+k*1.5,.06],[3.4,4.8+k*1.5,.06]]),tone('#e6e6de'),.24);
  if(glow)art+=lines(Array.from({length:26},(_,i)=>[2.2,7.4].map(y=>[[1+i*3.05,y,.1],[1.02+i*3.05,y,.1]])).flat(),'#ffe2a0',.42);
  art+=plane(46,4.4,0,'#a4574a',{...pal,s:1.45,z:1})+plane(17,12,pi,'#3f6f8f',{...pal,s:1.05});
  const box=(x,y,w,d,h,c=white,top=roof,z=0)=>form(cube(x,y,w,d,z,h,c,top)),glass=(x,y,w,d,z,h)=>glaze(x,y,w,d,z,h,dark,{cols:Math.max(1,Math.round(w/1.2)),side:Math.max(1,Math.round(d/1.2)),fill:.84,tall:1}),bridge=(a,b)=>line([[...a,1.7],[...b,1.7]],tone('#a9b0b0'),.76)+line([[...b,.05],[...b,1.5]],tone('#7f8a8e'),.3);
  const navy='#46618a',red='#a4574a',gold='#c79a48',green='#5f7d63',sky='#4f8a9c';
  // Piers to the back. A plane stands at both sides of each one.
  const pier=(x,a,b)=>plane(x-4.6,19.4,pi/2-.14,a,{...pal,s:1.05})+panes([shade(x+3.4,14.6,11.4,3.4,78)],shadow)+box(x,14.6,3.4,11.4,3.4)+glass(x,14.6,3.4,11.4,1.3,1.4)+line([[x+1.7,15,3.44],[x+1.7,25.4,3.44]],tone('#eef0ea'),.7)+bridge([x,21.4],[x-3.4,21])+plane(x+8,19.4,pi/2+.14,b,{...pal,s:1.05})+bridge([x+3.4,21.4],[x+6.8,21]);
  art+=pier(8,navy,navy)+pier(27.6,navy,red)+pier(47.2,sky,gold)+pier(66.8,green,navy);
  // The long north terminal with its curved roof, and the train on top.
  const tx=2,ty=26,tw=74,td=6.4;
  art+=panes([shade(tx+tw,ty,td,5.4,78)],shadow)+box(tx,ty,tw,td,4.6)+glass(tx,ty,tw,td,.4,1.6)+glass(tx,ty,tw,td,2.5,1.5)+form(vault(tx+4,ty+.4,tw-8,td-.4,4.6,1.7,i=>i%2?'#d9dcd6':'#cfd4d0',7))+lines([[[tx+4,ty+3.2,6.36],[tx+tw-4,ty+3.2,6.36]]],tone('#8f9a9c'),.5);
  art+=form([20,24.6].flatMap(x=>[...cube(x,ty+2.4,4.2,1.7,6.4,1.5,'#e9ebe5','#d3d8d4')]))+panes([20,24.6].map(x=>patch(front(ty+4.13),x+.3,6.9,3.6,.6)),dark);
  // The arms at both sides of the horseshoe.
  for(const x of [2,69])art+=panes([shade(x+7,32.4,18,4.4,78)],shadow)+box(x,32.4,7,18,4.4)+glass(x,32.4,7,18,.4,1.5)+glass(x,32.4,7,18,2.4,1.4)+form(Array.from({length:5},(_,i)=>pitched(flat,x-.2,36+i*3.6,7.4,3.5,4.4,1.2,i%2?'#cfd5d2':'#dfe3df',glow?'!#ecc47e':'#93adb7')).flat());
  // The road on two levels around the garage.
  art+=paint(slab(9.4,33,59.2,3.4,.03),tone('#5f6467'))+paint(slab(9.4,33,3.2,21,.03),tone('#5f6467'))+paint(slab(65.4,33,3.2,21,.03),tone('#5f6467'))+lines([[[11,53.6,.05],[11,34.7,.05],[67,34.7,.05],[67,53.6,.05]]],tone('#d9c58a'),.14);
  art+=form([...cab(18,33.4,'#d9d4c8'),...cab(27,34.9,'#c79a48'),...cab(41,33.4,'#a4574a'),...cab(53,34.9,'#4f7286'),...cab(60,33.4,'#d9d4c8')]);
  // The hotel over the terminal, eight floors of rooms.
  const hx=33,hy=27.4,hw=13,hd=5.4;
  art+=box(hx,hy,hw,hd,11,'#d9cfbb','#b9b2a2',4.6)+panes([...grid(front(hy+hd+.04),hx+.4,6.4,hw-.8,8.8,9,6,.7,.52),...grid(right(hx+hw+.04),hy+.3,6.4,hd-.6,8.8,3,6,.7,.52)],dark)+box(hx+4,hy+1.4,5,2.4,1.4,'#c9c0ad','#b3ab9a',15.6)+form(cube(hx+2.6,hy+hd,7.8,.5,3.9,2.3,'#3f6383','#6f8fa8'))+onSign('MIA',hx+3.5,hy+hd+.55,4.3,1.5,.76,on('#f1efe6'),.4);
  // The garage: decks of cars, with a palm court in the middle.
  const gx=15,gy=38.4,gw=48,gd=13,gh=6;
  const tints=['#d9d4c8','#a4574a','#4f7286','','#6d7277','#c79a48','','#d9d4c8','#5f7d63','#d9d4c8',''];
  art+=panes([shade(gx+gw,gy,gd,gh,65)],shadow)+box(gx,gy,gw,gd,gh,'#cfc8b8','#8f918c')+panes([.6,2,3.4,4.8].flatMap(z=>[patch(front(gy+gd+.03),gx+.5,z,gw-1,.75),patch(right(gx+gw+.03),gy+.5,z,gd-1,.75)]),glow?'#c9a463':tone('#4d5250'))+lines(Array.from({length:21},(_,i)=>[[gx+.5+i*(gw-1)/20,gy+gd+.05,.3],[gx+.5+i*(gw-1)/20,gy+gd+.05,gh]]),tone('#cfc8b8',.88),.3);
  art+=lines([39.2,47].flatMap(y=>Array.from({length:27},(_,i)=>[[gx+.9+i*1.78,y,gh+.03],[gx+.9+i*1.78,y+2.6,gh+.03]])),tone('#c9cbc4'),.1)+form([39.4,47.2].flatMap((y,r)=>Array.from({length:26},(_,i)=>tints[(i*7+r*4)%11]?[...cube(gx+1.24+i*1.78,y+.2,1.05,1.9,gh+.02,.48,tints[(i*7+r*4)%11]),...cube(gx+1.34+i*1.78,y+.6,.85,1,gh+.5,.34,'#2f3b40',tints[(i*7+r*4)%11])]:[]).flat()));
  art+=form([...cube(gx+20,gy+4.2,8,4,gh,2.6,'#e4e5df','#c3c8c5')])+panes([patch(front(gy+8.24),gx+20.6,gh+.4,6.8,1.5)],dark);
  // The tower, white and slim, with a crown of glass.
  const cx=73.6,cy=54.2,n={n:12};
  art+=paint([[cx+1,cy+1,.05],[78,cy-.6,.05],[78,cy-2.4,.05],[cx+1,cy-1,.05]],shadow)+form([...cube(cx-2.6,cy-2,5.2,4.2,0,2.8,'#d6d3c8'),...ring(cx,cy,[1.7,1.7],2.8,[1.3,1.3],19,'#e3e2da',n),...ring(cx,cy,[1.3,1.3],19,[2.7,2.7],20.4,'#c9ccc6',n),...ring(cx,cy,[2.6,2.6],20.4,[3,3],22.8,glow?'!#ffdc98':'#4f6f7c',n),...ring(cx,cy,[3.2,3.2],22.8,[3.2,3.2],23.4,white,n),disc(cx,cy,3.2,3.2,23.4,'#cfd4d0',16)])+line([[cx,cy,23.4],[cx,cy,26.4]],tone('#8b979b'),.2)+line([[cx,cy,26.4],[cx,cy,26.45]],on('#c4553f'),.5);
  // The road in, a lawn with palms and the name.
  art+=paint(slab(0,54.4,71,3.4,.02),tone('#5f6467'))+lines([[[1,56.1,.04],[70,56.1,.04]]],tone('#d9c58a'),.14)+form([...cab(6,54.7,'#4f7286'),...cab(24,56.5,'#c79a48'),...cab(44,54.7,'#d9d4c8'),...cab(58,56.5,'#a4574a')])+paint(slab(0,51.4,9,2.6,.02),tone('#8fa468'))+paint(slab(0,58.4,78,1.6,.02),tone('#8fa468'));
  return art+palms([[13.9,53,.8],[20,53.2,.76],[30,53.2,.8],[40,53.2,.76],[50,53.2,.8],[60,53.2,.76],[64.6,53,.8],[2,52.6,.85],[6.4,52.8,.8]],tone)+people([[16,37.4,'#a4574a'],[24,37.6,'#4f7286'],[38,37.4,'#d9d4c8'],[46,37.6,'#c79a48'],[56,37.4,'#5f7d63'],[34,53.2,'#a4574a']],tone,glow)+lamps([[25,53.3],[45,53.3]],tone,glow,3.4);
 }},
 // PortMiami: a white terminal with peaked roofs like sails, and a cruise ship
 // with slides, pools and rows of balconies beside it.
 portmiami:{lot:[84,56],ground:'#3f7d8a',scale:1.75,draw({form,tone,glow,lit,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b5b63'):tone('#5f7f8c'),white='#f0efe9';
  let art=form(cube(0,0,84,25,-.01,.05,'#b9b2a2'))+paint(slab(0,2.6,84,4.4,.06),tone('#5f6467'))+lines([[[1,4.8,.08],[83,4.8,.08]]],tone('#d9c58a'),.14)+form(cube(0,24.4,84,.8,0,.7,'#d3ccbb'));
  art+=palms([[3,1.4,.85],[12,1.2,.8],[72,1.3,.85],[80.6,1.4,.85]],tone);
  art+=form([...cab(2.4,2.8,'#c79a48'),...cab(68,2.8,'#a4574a'),...cab(74,5,'#d9d4c8')]);
  // The terminal: glass between white frames that rise to points.
  const x=10,y=8.6,w=52,d=12.4,fy=y+d;
  art+=panes([shade(x+w,y,d,9,84)],shadow)+form(cube(x,y,w,d,0,6.4,glow?'#c9a163':'#9db9c1','#dcdcd3'))+panes([...grid(front(fy+.03),x+.2,.3,w-.4,2.6,34,1,.84,1),...grid(front(fy+.03),x+.2,3.4,w-.4,2.6,34,1,.84,1),...grid(right(x+w+.03),y+.2,.3,d-.4,2.6,8,1,.84,1),...grid(right(x+w+.03),y+.2,3.4,d-.4,2.6,8,1,.84,1)],glow?'#ffe2a6':tone('#6f929f'))+lines([[[x,fy+.06,3.1],[x+w+.06,fy+.06,3.1],[x+w+.06,y,3.1]]],tone(white),.4);
  for(let i=0;i<5;i++){const a=x+i*w/5,q=w/5,m=a+q/2,top=[m,y+d*.42,13.2-(i%2)*1.4],c=[[a,y-.8],[a+q,y-.8],[a+q,fy+1.4],[a,fy+1.4]].map(([p,r])=>[p,r,6.5]);
   art+=form([[[c[0],c[1],top],'#d9dad2',[0,-1,.8]],[[c[1],c[2],top],'#cfd1c9',[1,0,.8]],[[c[2],c[3],top],white,[0,1,.8]],[[c[3],c[0],top],'#e4e4dc',[-1,0,.8]]])+lines([[c[3],top],[c[2],top],[c[1],top]],tone('#fbfaf5',glow?1.3:1),.2)+line([top,[top[0],top[1],top[2]+1.5]],tone('#8b979b'),.18)+lines([[[a+.1,fy+1.2,0],[a+.1,fy+1.2,6.5]]],tone(white),.4)}
  art+=lines([[[x+w-.1,fy+1.2,0],[x+w-.1,fy+1.2,6.5]]],tone(white),.4)+form(cube(x+w+.1,y+.5,.4,d-1,3.5,2.2,'#2f5f7c','#4f7f9c'))+onRight('PORTMIAMI',x+w+.55,fy-.75,3.95,.83,.65,on('#f4f3ec'),.32);
  // Cranes and stacked containers at the end of the island.
  const crane=(cx,cy)=>lines([[[cx,cy,0],[cx,cy,11]],[[cx+4,cy,0],[cx+4,cy,11]],[[cx,cy+5,0],[cx,cy+5,11]],[[cx+4,cy+5,0],[cx+4,cy+5,11]],[[cx,cy,6],[cx+4,cy,6]],[[cx,cy+5,6],[cx+4,cy+5,6]],[[cx,cy,6],[cx,cy+5,6]],[[cx+4,cy,6],[cx+4,cy+5,6]]],tone('#5b8a96'),.44)+lines([[[cx+2,cy-5,11.2],[cx+2,cy+15,11.2]],[[cx+2,cy+2,11.2],[cx+2,cy+3.4,16.6]],[[cx+2,cy+3.4,16.6],[cx+2,cy+14,11.4]],[[cx+2,cy+3.4,16.6],[cx+2,cy-4.6,11.4]],[[cx,cy,11],[cx+4,cy,11]],[[cx,cy+5,11],[cx+4,cy+5,11]]],tone('#6d9ca8'),.4)+form(cube(cx+1.2,cy+4,1.7,2.2,9.6,1.4,'#dfe3e1'));
  const cols=['#a4574a','#4f7286','#c79a48','#5f7d63','#8d6a5a','#7a8f98'];
  art+=form(Array.from({length:4},(_,r)=>Array.from({length:2},(_,k)=>Array.from({length:1+Math.floor(dice(r*5+k*3)*3)},(_,h)=>cube(66+k*5.2,9+r*2.4,4.8,2,h*1.7,1.65,cols[Math.floor(dice(r*7+k*11+h*5)*6)])).flat()).flat()).flat())+crane(77.4,15.4);
  art+=lines([[[63.6,8,.06],[63.6,24,.06]]],tone('#d9c58a'),.16);
  // The gangway, and people on the quay.
  art+=form([...cube(x+30,24,2.2,6.4,5,1.6,glow?'#c9a163':'#a9c2c8','#eceae2')]);
  art+=people([[12,23.4,'#a4574a'],[14,23.8,'#d9d4c8'],[20,23.3,'#4f7286'],[23,23.7,'#c79a48'],[47,23.4,'#5f7d63'],[49,23.8,'#a4574a'],[56,23.4,'#d9d4c8'],[65,23.3,'#4f7286']],tone,glow);
  // The ship. Its bow points to the right.
  const L=66,x0=6,y0=30,B=9.4,side=(t,k=1)=>{const a=t<.8?1:Math.max(0,1-((t-.8)/.2)**2.2),b=t<.05?.86+t*2.8:1;return a*b*k};
  const hull=(k,z,to=1,from=0,n=30)=>{const t=Array.from({length:n+1},(_,i)=>from+(to-from)*i/n);return [...t.map(t=>[x0+L*t,y0+B/2+B/2*side(t,k),z]),...[...t].reverse().map(t=>[x0+L*t,y0+B/2-B/2*side(t,k),z])]};
  art+=panes([hull(1.04,.02).map(([a,b,z])=>[a+3.4,b-1.4,z])],shadow)+lines([hull(1.06,.04).slice(0,31)],tone('#bcdadf'),.36);
  // Water line in red, a dark blue hull, and white decks that step back.
  const low=hull(.94,0),mid=hull(.95,.7),up1=hull(1,4.4).map(([a,b,z])=>[a+(a>x0+L*.9?1.6*(a-x0-L*.9)/(L*.1):0),b,z]);
  const skin=(P,Q,c)=>P.slice(0,31).slice(1).map((p,i)=>[[P[i],p,Q[i+1],Q[i]],c,[P[i][1]-p[1],p[0]-P[i][0],.01]]);
  art+=form(skin(low,mid,'#8f4a40'))+form(skin(mid,up1,'#e9ebe8'))+form([[[low[0],low.at(-1),up1.at(-1),up1[0]],'#c9d0cf',[-1,0,0]],[up1,'#d3c3a3',up]]);
  art+=lines([up1.slice(0,30).map(([a,b,z])=>[a,b+.03,z-1.7])],on('#3f6796'),.6)+lines([1.7].map(z=>Array.from({length:27},(_,i)=>{const t=.05+i*.031;return [[x0+L*t,y0+B/2+B/2*side(t,.965)+.04,z],[x0+L*t+.02,y0+B/2+B/2*side(t,.965)+.04,z]]})).flat(),dark,.44);
  let z=4.4;const decks=5,h=1.75;
  for(let i=0;i<decks;i++){
   const from=.05+i*.012,to=.85-i*.018,p=hull(.93,z,to,from),q=hull(.93,z+h,to,from),seen=p.slice(0,31);
   art+=form([...skin(p,q,'#e6e8e4'),[[p[30],p[31],q[31],q[30]],'#cfd4d2',[1,0,0]],[q,'#d9d8cd',up]]);
   art+=panes(seen.slice(1).map((v,k)=>glow&&dice(i*31+k)<.28?null:[[seen[k][0]+.16,seen[k][1]+.04,z+.6],[v[0]-.16,v[1]+.04,z+.6],[v[0]-.16,v[1]+.04,z+h-.24],[seen[k][0]+.16,seen[k][1]+.04,z+h-.24]]).filter(Boolean),dark)+panes(grid((a,k)=>[p[30][0]+.04,p[30][1]-a,k],.5,z+.6,B*.93*side(to)-1,h-.9,5,1,.84,1),dark)+lines([seen.map(([a,b])=>[a,b+.06,z+.42])],tone('#f6f6f1',glow?1.1:1),.26);
   z+=h;
  }
  // Orange lifeboats hang along the second deck.
  art+=lines(Array.from({length:9},(_,i)=>[[x0+7+i*4.9,y0+B*.965+.5,5.1],[x0+9.6+i*4.9,y0+B*.965+.5,5.1]]),tone('#d17a42'),.96)+lines(Array.from({length:9},(_,i)=>[[x0+7.2+i*4.9,y0+B*.965+.5,5.42],[x0+9.4+i*4.9,y0+B*.965+.5,5.42]]),tone('#f1efe6'),.5);
  // The sun deck: pools, a slide, the bridge and the winged funnel.
  const my=y0+B/2;
  art+=paint(slab(x0+24,my-2.6,11,5.2,z+.03),tone('#c9a878'))+paint(oval(x0+27.4,my,2.2,1.5,z+.05,20),glow?'#8fd0de':tone('#5fb0bf'))+paint(oval(x0+32.2,my,1.7,1.3,z+.05,20),glow?'#8fd0de':tone('#5fb0bf'))+lines([-1,1].flatMap(k=>Array.from({length:7},(_,i)=>[[x0+24.4+i*1.5,my+k*3.1,z+.3],[x0+25.3+i*1.5,my+k*3.1,z+.3]])),tone('#5b8fa8'),.42);
  art+=form([...cube(x0+42,my-3.6,9,7.2,z,1.7,'#eceeea','#d9d8cd'),...cube(x0+44,my-2.6,5,5.2,z+1.7,1.3,'#eceeea','#d9d8cd')])+panes([...grid(front(my+3.64),x0+42.3,z+.5,8.4,.8,9,1,.86,1),...grid(right(x0+51.04),my-3.3,z+.5,6.6,.8,7,1,.88,1)],dark)+form(ring(x0+46.5,my,[1.1,1.1],z+3,[1.2,1.2],z+4.4,'#f4f4ee',{n:14}).concat(dome(x0+46.5,my,1.2,z+4.4,.9,'#f8f8f3',{n:14,rows:3})));
  art+=form(prism([[x0+9,my-2],[x0+17,my-2],[x0+17,my+2],[x0+9,my+2]],z,1.6,'#e3e5e1','#d3d4ca'));
  const fun=[[x0+10,0],[x0+15.6,0],[x0+13.4,5.6],[x0+9.2,5.6]];
  art+=form([[fun.map(([a,b])=>[a,my+1.5,z+1.6+b]),'#3f6796',[0,1,0]],[[[x0+15.6,my+1.5,z+1.6],[x0+15.6,my-1.5,z+1.6],[x0+13.4,my-1.5,z+7.2],[x0+13.4,my+1.5,z+7.2]],'#b8483f',[1,0,.3]],[[[x0+9.2,my-1.5,z+7.2],[x0+13.4,my-1.5,z+7.2],[x0+13.4,my+1.5,z+7.2],[x0+9.2,my+1.5,z+7.2]],'#2f3b44',up],[[[x0+15.6,my+1.51,z+1.6],[x0+13.4,my+1.51,z+7.2],[x0+7.4,my+1.51,z+6.2],[x0+11.4,my+1.51,z+4.4]],'#b8483f',[0,1,0]]]);
  // A slide in two colors that winds down to the pool.
  const slide=(sx,r,turns,c,top)=>line(Array.from({length:29},(_,i)=>{const t=i/28;return [sx+r*Math.cos(2*pi*turns*t),my+r*.8*Math.sin(2*pi*turns*t),z+top*(1-t)+.4]}),tone(c,glow?1.4:1),.56);
  art+=line([[x0+21,my,z],[x0+21,my,z+5.4]],tone('#cfd4d2'),.4)+slide(x0+21,1.8,2,'#d9b04a',4.8)+form(cube(x0+20.1,my-.9,1.8,1.8,z+4.8,.4,'#e6e8e4'))+line([[x0+38.4,my,z],[x0+38.4,my,z+6]],tone('#cfd4d2'),.3);
  if(glow)art+=lines([[[x0+12,my,z+7.2],[x0+21,my,z+5.4],[x0+38.4,my,z+6],[x0+46.5,my,z+5.3]]],'#b9a26c',.08)+lines(Array.from({length:18},(_,i)=>[[x0+14+i*1.8,my,z+6.6-Math.sin(i*.7)*.3],[x0+14.02+i*1.8,my,z+6.6-Math.sin(i*.7)*.3]]),'#ffe9b0',.34);
  // A tug and the open bay.
  const tug=(tx,ty)=>panes([[[tx,ty,.02],[tx+6,ty,.02],[tx+7,ty-.8,.02],[tx+1,ty-1,.02]]],shadow)+form([...prism([[tx,ty],[tx+4.6,ty],[tx+6.4,ty+1.2],[tx+4.6,ty+2.4],[tx,ty+2.4]],0,1.2,'#a4574a','#c9a878'),...cube(tx+1.6,ty+.4,2.2,1.6,1.2,1.5,white,'#d9d8cd'),...cube(tx+.6,ty+.8,.7,.7,1.2,1.7,'#3a4246')])+panes([patch(front(ty+2.03),tx+1.8,1.8,1.8,.6)],dark);
  art+=tug(64,46.4)+boat(20,49,'#c9675a',{sail:'#e6e2d6',size:1.1})+boat(38,51.6,'#5b8fa8',{sail:'#e6e2d6',size:.9})+crests([[4,44,3],[12,52.6,3],[27,45.4,3],[31,53.6,3],[47,48,3],[54,52.8,3],[74,51.4,3],[77,42.4,3],[78,34,2.6],[2,33,2.4],[70,54,2.6]],tone('#8fb9c0'));
  return art;
 }},
 // Kaseya Center: a white drum on the bay with sharp wings that rise over its
 // roof, and a tall curve of glass above the front steps.
 kaseya:{lot:[70,58],ground:'#b9b0a0',scale:1.55,beams:[[20,14,15],[46,14,15]],draw({form,tone,glow,lit,box,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':lit?tone('#45606c'):tone('#6a8d9a'),white='#ecebe4',pale='#d9d8cf',red='#a43a34',cx=33,cy=24.4,n=60,A=25,B=16.6,H=12.6;
  const loop=(a,b,z)=>Array.from({length:n+1},(_,i)=>[cx+a*Math.cos(2*pi*i/n),cy+b*Math.sin(2*pi*i/n),z]),arc=(a,b,z,p,q,m=20)=>Array.from({length:m+1},(_,i)=>{const t=p+(q-p)*i/m;return [cx+a*Math.cos(t),cy+b*Math.sin(t),z]});
  const band=(P,Q,color,z=.01,by=2)=>belt(P,Q,color,(x,y)=>[x,y,z],by);
  // The bay behind it, the plaza and the boulevard.
  let art=paint(slab(0,0,70,5,.02),tone('#3f7d8a'))+crests([[4,2,3],[13,3.6,2.6],[52,1.6,3],[63,3.4,2.6]],tone('#8fb9c0'))+form([[[[0,5,-.5],[70,5,-.5],[70,5,.4],[0,5,.4]],'#d3ccbb',[0,-1,0]]])+line([[0,5.1,.3],[70,5.1,.3]],tone('#d9d3c4'),.4)+boat(66,2.4,'#c9675a',{sail:'#e6e2d6',size:.9})+street(70,52,5,tone)+paint(loop(A+5,B+7.4,.03),tone('#cfc6b2'))+panes([loop(A,B,.05).map(([x,y,z])=>[x+5,y-2,z])],shadow);
  art+=palms([[4,8,.95],[8,6.8,.9],[59,7.4,.95],[64,9.6,.95],[67,15,.9]],tone);
  // The drum: a base of doors, a band of glass and white panels above.
  art+=form([...band(loop(A,B,0),loop(A,B,3),'#c9c5b8'),...band(loop(A,B,3),loop(A,B,5.6),glow?'!#ffd98a':'#6f93a0'),...band(loop(A+.5,B+.5,5.6),loop(A+.5,B+.5,H),white)]);
  const seen=(p,q)=>arc(A+.05,B+.05,0,p,q,36),wall=(p,q,m,z,h,k=.8,off=.06)=>Array.from({length:m},(_,i)=>{const a=p+(q-p)*(i+.5-k/2)/m,b=p+(q-p)*(i+.5+k/2)/m;return [[cx+(A+off)*Math.cos(a),cy+(B+off)*Math.sin(a),z],[cx+(A+off)*Math.cos(b),cy+(B+off)*Math.sin(b),z],[cx+(A+off)*Math.cos(b),cy+(B+off)*Math.sin(b),z+h],[cx+(A+off)*Math.cos(a),cy+(B+off)*Math.sin(a),z+h]]});
  art+=panes([...wall(-.5,1.02,16,.2,2.2),...wall(2.12,2.55,5,.2,2.2)],dark)+lines(wall(-.5,2.55,34,3,2.6,0).map(p=>[p[0],p[3]]),tone(white),.2)+line(seen(-.55,2.6).map(([x,y])=>[x,y,3]),tone(white),.4);
  art+=lines([7.4,9.2,11].map(z=>arc(A+.55,B+.55,z,-.55,2.6,36)),tone('#c9c8bf'),.16)+lines(wall(-.5,2.55,26,5.8,H-6,0,.56).map(p=>[p[0],p[3]]),tone('#d2d1c8'),.12);
  // The roof: a low cone in steps with the name across it.
  art+=form([...band(loop(A+.5,B+.5,H),loop(A-2.4,B-1.8,H+.5),'#d3d5cf',9),...band(loop(A-2.4,B-1.8,H+.5),loop(A-4,B-3,H+1.7),'#c5c9c4',1.2),...band(loop(A-4,B-3,H+1.7),loop(9,5.4,H+2.7),'#dee0da',9),...band(loop(9,5.4,H+2.7),loop(8.6,5.1,H+3.4),'#c3c8c3'),[loop(8.6,5.1,H+3.4).slice(1),'#d6d9d3',up]])+lines([5,10,15,20,25,30,35,40,45,50,55,60].map(i=>[loop(A-4,B-3,H+1.72)[i],loop(9,5.4,H+2.72)[i]]),tone('#c2c5bf'),.14);
  art+=word('KASEYA CENTER',(u,v)=>[cx-13.6+u*1.42,cy+9.7-v*1.3,H+2],on(glow?'#8fb9dc':'#3a6fa0'),.54);
  art+=glow?spotlight(20,14,H+1.8,glow,box)+spotlight(46,14,H+1.8,glow,box):'';
  // The entrance: a curve of glass six rows high, under a white brow.
  const p0=1.1,p1=2.04,G=(k,z,m=14)=>arc(A+k,B+k*1.2,z,p1,p0,m),g0=G(1.6,0),gH=G(1.6,H+1.4),skin=(P,Q,c)=>P.slice(1).map((p,i)=>[[P[i],p,Q[i+1],Q[i]],c,[P[i][1]-p[1],p[0]-P[i][0],.01]]);
  art+=form([...skin(g0,gH,glow?'#c9a163':'#8fb0ba'),[[g0.at(-1),G(0,0).at(-1),G(0,H+1.4).at(-1),gH.at(-1)],pale,[1,0,0]],[[...gH,...G(-1.4,H+1.4).reverse()],pale,up]]);
  const cell=(k,z,h,m,f=.88)=>Array.from({length:m},(_,i)=>{const at=t=>{const a=p1+(p0-p1)*t/m;return [cx+(A+k)*Math.cos(a),cy+(B+k*1.2)*Math.sin(a)]},a=at(i+.5-f/2),b=at(i+.5+f/2);return [[...a,z],[...b,z],[...b,z+h],[...a,z+h]]});
  art+=panes([0,1,2,3,4,5].flatMap(r=>cell(1.65,.3+r*2.1,1.75,16)),glow?'#ffe2a6':tone('#6f929f'))+form([...skin(G(2.6,H-.2),G(2.6,H+1.5),white),[[...G(2.6,H+1.5),...G(1,H+1.5).reverse()],pale,up]])+form(skin(G(3.6,2.9),G(3.6,4),red))+form([[[...G(3.6,4),...G(1.6,4).reverse()],'#c06a5c',up]]);
  // The wings: blades of white that start at the ground, lean out and end in a
  // point high over the roof.
  const blade=(t,top,s)=>{const c=Math.cos(t),v=Math.sin(t),at=(k,z,w)=>[cx+(A+k)*c-v*w,cy+(B+k)*v+c*w,z],P=w=>[at(.2,0,w),at(2,0,w),at(3.4,top,w),at(.2,H-1,w)],a=P(-.35),b=P(.35),near=s*1>0?b:a,out=s>0?[-v,c,0]:[v,-c,0];return form([[near,white,out],[[a[1],b[1],b[2],a[2]],'#f6f5ef',[c,v,.2]],[[a[2],b[2],b[3],a[3]],pale,[-c,-v,1]]])};
  const wings=[[-.42,17,1],[-.12,18.5,1],[.2,19.5,1],[.52,18.5,1],[.84,17.4,1],[2.3,17.4,-1],[2.62,18.5,-1],[2.94,19,-1]];
  art+=inOrder(wings.map(([t,top,s])=>[cx+A*Math.cos(t),cy+B*Math.sin(t),0,t,top,s])).map(w=>blade(w[3],w[4],w[5])).join('');
  // Steps, red flower beds, the board and people on their way in.
  art+=form([2,1,0].flatMap(i=>[[...[...arc(A*.52+4.4+i*1.1,B+4.6+i*1.1,.9-i*.3,1.9,1.24,10)],...arc(A*.52+3.2,B+3.6,.9-i*.3,1.24,1.9,10)]].map(l=>[l,'#d9d3c4',up])));
  const bed=(x,y,w,d)=>form(cube(x,y,w,d,0,.5,'#c9c2b2','#4f7f48'))+lines(Array.from({length:Math.round(w*2.4)},(_,i)=>{const a=x+.3+dice(i+x)*(w-.6),b=y+.3+dice(i+x+50)*(d-.6);return [[a,b,.72],[a+.02,b,.74]]}),tone('#b8483f'),.5);
  art+=bed(8,45.6,11,2.6)+bed(46,45.6,11,2.6)+bed(21.4,48.4,7,1.6)+bed(37.4,48.4,7,1.6);
  art+=form([...cube(61.4,43.4,.7,.7,0,5,'#6d7b80'),...cube(66.7,43.4,.7,.7,0,5,'#6d7b80'),...cube(60.4,43.2,8,1,4.4,4.2,'#2c3940','#4a5a62')])+paint(patch(front(44.23),60.8,4.8,7.2,3.4),on('#8f3a36'))+onSign('TONIGHT',61.35,44.28,6.3,.66,.72,on('#f1efe6'),.24)+line([[61.4,44.28,5.5],[67.2,44.28,5.5]],on('#e6b860'),.34);
  return art+palms([[6,42,.95],[12.6,43.6,.95],[19.6,47,.9],[45.4,47,.9],[56.4,50.4,.85],[66.4,33,.9],[5,50.4,.9],[30,51,.78],[36,51,.78]],tone)+people([[24,46.6,red],[26.4,47.2,'#2f3b40'],[29,46.8,'#d9d4c8'],[31.4,47.6,red],[33,47,'#c79a48'],[35,47.4,red],[37,46.8,'#4f7286'],[40.4,47.2,red],[16,50,'#2f3b40'],[18,50.4,red],[44,50.8,red],[49,50,'#d9d4c8'],[62,48.6,red],[64,49,'#4f7286']],tone,glow)+lamps([[3,49.6],[24,50.8],[47,51],[67,49.6]],tone,glow,3.6)+form([...cab(9,52.4,'#a4574a'),...cab(28,55,'#d9d4c8'),...cab(41,52.4,'#c79a48'),...cab(57,55,'#4f7286')]);
 }},
 // loanDepot park: a white oval with blue glass, and a roof in three parts that
 // is rolled away over the plaza on its tracks.
 loandepot:{lot:[78,62],ground:'#b5b2a6',scale:1.6,flood:true,beams:[[34,6.4,13.4],[62,6.4,13.4]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#45606c'):tone('#5f93a6'),white='#eeede6',pale='#d8d7ce',cx=48,cy=27,n=56,H=10.4,A=25.4,B=20.4;
  const loop=(a,b,z,q=.86)=>Array.from({length:n+1},(_,i)=>{const c=Math.cos(2*pi*i/n),s=Math.sin(2*pi*i/n);return [cx+a*Math.sign(c)*Math.abs(c)**q,cy+b*Math.sign(s)*Math.abs(s)**q,z]});
  const band=(P,Q,color,z=.01,by=2)=>belt(P,Q,color,(x,y)=>[x,y,z],by),into=(P,Q,color,by=2)=>belt(P,Q,color,(x,y)=>[-x,-y,.7],by);
  // The plaza at the left with stripes of colored tile, streets and shadows.
  const tiles=['#c9675a','#d9a441','#4f8a9c','#5f9a6b','#d98a7f','#46618a'];
  let art=street(78,56.4,5,tone)+paint(slab(0,3,22,49,.02),tone('#cfcabc'))+Array.from({length:17},(_,i)=>paint([[1,4+i*2.8,.04],[20,6.6+i*2.7,.04],[20,7.5+i*2.7,.04],[1,5+i*2.8,.04]],tone(tiles[i%6],.98))).join('')+panes([loop(A,B,.05).map(([x,y,z])=>[x+4,y-1.6,z])],shadow)+grove([[74.6,4,.9],[76,9.6,.85],[75.6,46,.9]],tone,'#5b9356');
  // Inside: the far wall, two decks of blue seats and the field.
  const seats=k=>k%2?'#3f6f94':'#4a7ea3';
  art+=form([[loop(A-.6,B-.6,.02).slice(1),'#5b6a6c',up]]);
  art+=form(into(loop(A-.6,B-.6,8.6),loop(A-.6,B-.6,H),pale))+form(into(loop(21.2,16.4,5.6),loop(A-.6,B-.6,8.8),seats))+form(into(loop(21.2,16.4,4.2),loop(21.2,16.4,5.7),glow?'!#ffd98a':'#a9c2c6'))+form(into(loop(16.8,12.6,1.2),loop(21.2,16.4,4.3),seats))+form(into(loop(16.8,12.6,0),loop(16.8,12.6,1.3),'#3f7a62'));
  const row=(a,b,z,A2,B2,z2,m,seed)=>Array.from({length:m},(_,i)=>{const t=2*pi*dice(i+seed),k=.08+.84*dice(i+seed+400),c=Math.cos(t),s=Math.sin(t),p=v=>Math.sign(v)*Math.abs(v)**.86;return [cx+(a+(A2-a)*k)*p(c),cy+(b+(B2-b)*k)*p(s),z+(z2-z)*k+.3,Math.floor(dice(i+seed+800)*4)]}).filter(p=>(p[0]-cx)*.406/A+(p[1]-cy)*.648/B<.3);
  const fans=[...row(16.8,12.6,1.2,21.2,16.4,4.3,170,3),...row(21.2,16.4,5.6,A-.6,B-.6,8.8,180,77)];
  art+=['#e6e2d6','#c9675a','#2f3b44','#d9a441'].map((c,k)=>lines(fans.filter(p=>p[3]===k).map(([x,y,z])=>[[x,y,z],[x+.02,y,z+.02]]),tone(c,glow?1.25:1),.42)).join('');
  const field=loop(16.8,12.6,.06),hx=33.6,fy=cy,clay=tone('#b9785a',turf),green=tone('#4a9455',turf),chalk=on('#ffffff');
  art+=paint(field,clay)+paint(loop(15.6,11.5,.07),green);
  for(let i=0;i<8;i++){const x=42+i*2.7,h=x=>11.2*Math.sqrt(Math.max(0,1-((x-cx)/15.6)**2))**.9;if(i%2&&x+2.7<64)art+=paint([[x,fy-h(x),.08],[x+2.7,fy-h(x+2.7),.08],[x+2.7,fy+h(x+2.7),.08],[x,fy+h(x),.08]],tone('#56a261',turf))}
  art+=paint([[hx-.6,fy,.09],...Array.from({length:13},(_,i)=>{const a=-.8+1.6*i/12;return [hx+2.6+8*Math.cos(a),fy+8*Math.sin(a),.09]})],clay)+paint([[hx+1.8,fy,.1],[hx+5,fy-3.2,.1],[hx+8.2,fy,.1],[hx+5,fy+3.2,.1]],green)+panes([oval(hx+.6,fy,1.7,1.7,.11,16),oval(hx+5,fy,.9,.9,.11,14)],clay)+lines([[[hx+.6,fy,.13],[hx+9.6,fy-9,.13]],[[hx+.6,fy,.13],[hx+9.6,fy+9,.13]]],chalk,.17)+panes([[hx+5,fy-3.7],[hx+8.8,fy],[hx+5,fy+3.7],[hx+.6,fy]].map(([x,y])=>slab(x-.26,y-.26,.52,.52,.14)),chalk);
  art+=people([[hx+5,fy,'#e6e2d6'],[hx+9.4,fy-2,'#e6e2d6'],[hx+7,fy-5,'#e6e2d6'],[hx+9,fy+3,'#e6e2d6'],[hx+7,fy+5,'#e6e2d6'],[hx,fy,'#c9675a'],[56,fy-6,'#e6e2d6'],[59,fy,'#e6e2d6'],[56,fy+5,'#e6e2d6']],tone,glow);
  // The track at the back, and lamps along it.
  const track=y=>form(cube(1,y,73,1.5,H,1.1,white,pale))+lines([[[1,y+1.54,H+.55],[74,y+1.54,H+.55]]],tone('#b9bab2'),.16);
  const legs=(y,list)=>lines(list.map(x=>[[x,y,0],[x,y,H]]),tone(white),1)+lines(list.map(x=>[[x+.3,y,.1],[x+.3,y,H]]),tone('#c3c2b8'),.34);
  art+=track(5.6)+(glow?spotlight(34,6.4,H+2.4,glow,box)+spotlight(62,6.4,H+2.4,glow,box):'');
  if(glow)art+=lines([26,30,38,42,46,50,54,58,66,70].map(x=>[[x,7.3,H+.5],[x+1.4,7.3,H+.5]]),'#fff6dc',.6);
  // The outside: white plaster over blue glass, a little higher at the ends.
  art+=form([...band(loop(A,B,0),loop(A,B,3.2),'#cfccc0'),...band(loop(A,B,3.2),loop(A,B,7),glow?'!#ffd98a':'#6fa3b5'),...band(loop(A+.5,B+.5,7),loop(A+.5,B+.5,H+.2),white),...belt(loop(A-.6,B-.6,H+.2),loop(A+.5,B+.5,H+.2),pale,()=>up,3)]);
  const ring0=loop(A+.06,B+.06,0),front0=ring0.map((p,i)=>[p,i]).filter(([[x,y]])=>(x-cx)/A*.406/A+(y-cy)/B*.648/B>.002).map(q=>q[1]).sort((a,b)=>a-b),seq=(()=>{const k=front0.findIndex((v,i)=>i&&v-front0[i-1]>1);return k>0?[...front0.slice(k),...front0.slice(0,k)]:front0})();
  const at=(i,z,k=.06)=>{const p=loop(A+k,B+k,z);return p[i%n]},pieces=seq.slice(1).map((v,i)=>[seq[i],v]).filter(([a,b])=>Math.abs(a%n-b%n)<3||a%n===0||b%n===0);
  const L0=loop(A+.06,B+.06,0),pane=(z,h,f=.1)=>pieces.map(([a,b])=>{const p=L0[a%n],q=L0[b%n],m=(u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];return [[...m(f),z],[...m(1-f),z],[...m(1-f),z+h],[...m(f),z+h]]});
  art+=panes(pane(.2,2.4,.16),dark)+lines(pieces.map(([a])=>[[...L0[a%n].slice(0,2),3.2],[...L0[a%n].slice(0,2),7]]),tone(white),.18)+lines([4.5,5.8].map(z=>seq.map(i=>at(i,z))),tone('#dfe6e6'),.16)+lines([8.4].map(z=>seq.map(i=>at(i,z,.56))),tone('#d2d1c8'),.16);
  // White columns that lean and widen on their way up.
  art+=form(seq.filter((_,i)=>i%3===1).flatMap(i=>{const p=at(i,0,1.6),q=at(i,0,.5),d=[p[0]-q[0],p[1]-q[1]],l=Math.hypot(...d),t=[-d[1]/l,d[0]/l],w=(k,c,z)=>[c[0]+t[0]*k,c[1]+t[1]*k,z];return [[[w(-.35,p,0),w(.35,p,0),w(1,at(i,0,1.1),7.2),w(-1,at(i,0,1.1),7.2)],'#f6f5ef',[d[0]/l,d[1]/l,0]]]}));
  // The board stands over the far seats.
  art+=form([...cube(52,8.6,.5,.5,7,3,'#6d7b80'),...cube(62,8.6,.5,.5,7,3,'#6d7b80'),...cube(50.6,8.4,13.4,.9,9.4,4.6,'#26323a','#4a5a62')])+paint(patch(front(9.33),51.2,9.9,7.4,3.6),on('#3f7f98'))+onSign('MIAMI',51.9,9.38,10.9,.86,.8,on('#f1efe6'),.36)+lines([12.8,11.8,10.8].map(z=>[[59.4,9.38,z],[63.2,9.38,z]]),on('#e6b860'),.3);
  // The front track, over the wall, and the name.
  art+=legs(49.2,[4,12,20])+track(48.4)+form(cube(32.6,48.4,28.4,1.5,H-3,3,white,pale))+onSign('LOANDEPOT PARK',34.2,49.98,H-2.5,1.22,.86,on('#2f5f86'),.42);
  // The roof, rolled to the left: three white shells, each over the next.
  const shell=(x,w,k)=>{const m=12,p=i=>{const t=i/m;return [5.4+44*t,H+1+k+5.6*Math.sin(pi*t)**.8]},faces=[];for(let i=0;i<m;i++){const [a,b]=p(i),[c,e]=p(i+1);faces.push([[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],i%2?'#e3e4de':'#eae9e2',[0,b-e,c-a]])}
   const edge=[...Array.from({length:m+1},(_,i)=>[x+w,...p(i)]),...Array.from({length:m+1},(_,i)=>{const [a,b]=p(m-i);return [x+w,a,b-1.1]})];
   return form(faces)+paint(edge,tone('#c3c6c0'))+lines([1,2].map(j=>Array.from({length:m+1},(_,i)=>{const [a,b]=p(i);return [x+w*j/3,a,b+.03]})),tone('#cfd1ca'),.16)};
  art+=legs(6.4,[]);
  art+=shell(1.6,9,0)+shell(7.4,9,1.1)+shell(13.4,9,2.2);
  // A garage in green tile, palms, fans and cars.
  art+=form(cube(62,51,15,4,0,4.4,'#6f9f84','#a9b0a4'))+panes([.8,2.5].map(z=>patch(front(55.03),62.6,z,13.8,.9)),glow?'#c9a463':tone('#46554f'))+lines(Array.from({length:8},(_,i)=>[[62.6+i*1.97,55.05,.3],[62.6+i*1.97,55.05,4.3]]),tone('#6f9f84',.9),.34);
  return art+palms([[4,53.4,.9],[12,53.2,.85],[27,53.4,.9],[35,53.2,.85],[43,53.4,.9],[51,53.2,.85],[58,53.4,.9]],tone)+people([[8,51.6,'#c9675a'],[9.4,52.2,'#2f3b40'],[16,52,'#4f8a9c'],[22,52.6,'#d9d4c8'],[24,52.2,'#c9675a'],[31,52.6,'#2f3b40'],[33,52,'#4f8a9c'],[39,52.6,'#c79a48'],[47,52.2,'#c9675a'],[55,52.6,'#4f8a9c']],tone,glow)+lamps([[19,54],[39,54.4]],tone,glow,3.4)+form([...cab(10,56.8,'#a4574a'),...cab(30,59.4,'#d9d4c8'),...cab(47,56.8,'#4f7286'),...cab(66,59.4,'#c79a48')]);
 }},
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
