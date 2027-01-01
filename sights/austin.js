// The places of Austin.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,gable,patch,grid,arch,grove,word})=>{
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
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel along the front.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(pi*i/n),z+h*Math.sin(pi*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
// Windows on the front and the right wall of a box.
const glaze=(x,y,w,d,z,h,color,{cols=Math.max(1,Math.round(w/1.5)),side=Math.max(1,Math.round(d/1.5)),rows=1,fill=.7,tall=.6}={})=>panes([...grid(front(y+d+.03),x+.25,z,w-.5,h,cols,rows,fill,tall),...grid(right(x+w+.03),y+.25,z,d-.5,h,side,rows,fill,tall)],color);
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
// A dome in rows, and umbrellas on a beach or a terrace.
const dome=(x,y,r,z,h,color,{n=16,rows=5}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*pi/2/rows)),z+h*Math.sin(q*pi/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
const umbrellas=(list,tone,glow)=>panes(list.map(([x,y,,z=0])=>oval(x+.7,y-.3,1.1,.9,z+.03,10)),shadow)+lines(list.map(([x,y,,z=0])=>[[x,y,z],[x,y,z+2]]),tone('#8b979b'),.14)+inOrder(list).map(([x,y,c,z=0])=>[0,1,2,3,4,5,6,7].map(i=>{const a=pi*i/4,b=pi*(i+1)/4;return paint([[x+1.25*Math.cos(a),y+1.25*Math.sin(a),z+1.8],[x+1.25*Math.cos(b),y+1.25*Math.sin(b),z+1.8],[x,y,z+2.5]],tone(i%2?c:'#efeade',(glow?1.25:1)*(i<4?.9:1.02)))}).join('')).join('');
// A plane from above: `turn` points its nose, 0 to the right.
const plane=(x,y,turn,tail,{s=1,z=.75,tone,glow})=>{
 const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
 return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+.5*s,p[1]-.25*s,.07]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+.5*s,b-.25*s,.07]),'#05090b55',.8*s)+paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+
  line([at(-4,0,.15),at(3.4,0,.1)],tone('#eceeea'),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone('#eceeea'),.6*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],glow?tail:tone(tail,1.05))+line([at(3.3,-.14,.32),at(3.3,.14,.32)],tone('#33464f'),.3*s)};
// Flat drawings moved up, for trees on a hill or a roof.
const lift=(svg,z)=>{const by=solid(0,0,z)[1]-solid(0,0,0)[1];return svg.replace(/ d="([^"]*)"/g,(_,d)=>' d="'+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>x+' '+ +(+y+by).toFixed(2))+'"')};
const places={
 // The 360 Bridge: two arches of brown steel that carry the road over Lake
 // Austin, seen from the limestone cliff beside it.
 bridge360:{lot:[60,40],ground:'#3c6f72',scale:1.6,draw({form,tone,glow,rock}){
  const steel='#7d5140',dark='#5f3c30',road='#c9c4b6',z0=6.4,ya=15,yb=23.4;
  const top=(list,z)=>lift(grove(list,tone,'#4d7c46'),z);
  let art=crests([[16,8,3],[24,5,2.6],[33,9,3],[41,6,2.6],[20,31,3],[28,35,3],[38,31,2.6],[34,37,2],[45,35,3],[24,27.6,2.4]],tone('#8fb5b3'));
  // Wooded banks. The cliff with the overlook is on the left.
  const shoreL=[[0,0],[10,0],[12.6,7],[11.6,14],[13.4,24],[10.6,31],[11,40],[0,40]],shoreR=[[60,0],[49,0],[47.4,8],[49,17],[47.6,26],[50,34],[49.4,40],[60,40]];
  art+=paint(shoreL.map(([x,y])=>[x+(x>0?1.2:0),y,.02]),tone('#6f9a92'))+paint(shoreL.map(([x,y])=>[x,y,.04]),tone('#8a9d62'))+paint(shoreR.map(([x,y])=>[x-(x<60?1.2:0),y,.02]),tone('#6f9a92'))+paint(shoreR.map(([x,y])=>[x,y,.04]),tone('#7d985a'));
  art+=rock([[0,0],[9,0],[11.6,7],[10.8,13.6],[0,13.6]],[[0,0,9.6],[7.4,0,9.4],[9.4,6.4,9],[8.8,12.6,8.4],[0,12.6,8.6]],['#cbbd9c','#bfae8a','#d4c8aa'],{step:1.7,seam:'#a08c68',width:.14})+paint([[0,0,9.7],[6.8,0,9.5],[8.4,6.2,9.1],[7.8,11.4,8.6],[0,11.4,8.7]],tone('#7d985a'))+top([[1.8,1.6,.95],[5,1.4,.85],[1.8,5.6,.95],[5,5.4,.8],[1.9,9.6,.85]],9.1);
  art+=grove([[52,3,1.1],[56.6,4,1.2],[51,8.6,1],[55,9,1.1],[58,12,1]],tone,'#55864c');
  // The road on its piers, and its shadow on the water.
  art+=paint([[11,26,.05],[49,26,.05],[53,23,.05],[15,23,.05]],shadow);
  const deck=(x,w)=>form(cube(x,ya+.6,w,yb-ya-1.2,z0-.9,.9,'#a39d8e',road));
  for(const x of [13.6,46.2])art+=form(cube(x,ya+1.6,1.6,yb-ya-3.2,0,z0-.9,'#b9b2a1'));
  const n=26,xa=15.2,xb=44.8,rise=17.6,at=t=>[xa+(xb-xa)*t,1.2+rise*(1-(2*t-1)**2)];
  const rib=(y)=>{const w=.62,pts=Array.from({length:n+1},(_,i)=>at(i/n)),faces=[];
   for(let i=0;i<n;i++){const [x1,z1]=pts[i],[x2,z2]=pts[i+1];faces.push([[[x1,y+w,z1-.7],[x2,y+w,z2-.7],[x2,y+w,z2+.7],[x1,y+w,z1+.7]],steel,[0,1,0]],[[[x1,y-w,z1+.7],[x2,y-w,z2+.7],[x2,y+w,z2+.7],[x1,y+w,z1+.7]],'#94614c',[z1-z2,0,x2-x1]])}
   return form(faces)};
  const hang=y=>lines(Array.from({length:11},(_,i)=>{const t=.13+i*.074,[x,z]=at(t);return [[x,y,z0],[x,y,z-.4]]}),tone('#8f6a58'),.16);
  // Concrete feet.
  art+=form([...cube(xa-2,ya-1.2,2.8,2.4,0,1.8,'#c4bda9'),...cube(xb-.8,ya-1.2,2.8,2.4,0,1.8,'#c4bda9')])+rib(ya)+hang(ya);
  art+=deck(0,60);
  const lane=(y,c,w=.13)=>lines([[[0,y,z0+.03],[60,y,z0+.03]]],tone(c),w);
  art+=lane(ya+.9,'#e3dfd2',.3)+lane(yb-.9,'#e3dfd2',.3)+lane((ya+yb)/2-.15,'#d2b356')+lane((ya+yb)/2+.15,'#d2b356')+lines([ya+2.6,yb-2.6].flatMap(y=>Array.from({length:15},(_,i)=>[[1+i*4,y,z0+.03],[2.8+i*4,y,z0+.03]])),tone('#f1eee4'),.13);
  const car=(x,y,c)=>cab(x,y,c).map(([p,...r])=>[p.map(([a,b,d])=>[a,b,d+z0]),...r]);
  art+=form([...car(5,ya+1.3,'#a4574a'),...car(21,ya+2.9,'#e6e4dc'),...car(34,ya+1.3,'#4f7286'),...car(52,ya+2.9,'#c79a48')])+form([...car(9,yb-3.9,'#4f7286'),...car(27,yb-2.3,'#e6e4dc'),...car(40.4,yb-3.9,'#5f7d63')]);
  if(glow)art+=lines([[7.7,ya+1.9],[23.7,ya+3.5],[36.7,ya+1.9],[54.7,ya+3.5]].map(([x,y])=>[[x,y,z0+.5],[x+2.6,y,z0+.1]]),'#ffe9b0',.4);
  // Beams between the arches, above the traffic.
  art+=[.16,.27,.38,.5,.62,.73,.84].map(t=>{const [x,z]=at(t);return z<z0+4?'':line([[x,ya,z],[x,yb,z]],tone(dark),1.05)+line([[x,ya,z+.25],[x,yb,z+.25]],tone('#94614c'),.5)}).join('');
  art+=hang(yb)+form([...cube(xa-2,yb-1.2,2.8,2.4,0,1.8,'#c4bda9'),...cube(xb-.8,yb-1.2,2.8,2.4,0,1.8,'#c4bda9')])+rib(yb);
  // The near banks, a dock and two boats.
  art+=rock([[0,26],[11.4,26],[10.2,31.6],[10.6,40],[0,40]],[[0,26.6,5],[9.4,26.6,4.6],[8.4,32,4.2],[8.6,39,3.6],[0,39,4]],['#cbbd9c','#bfae8a','#d4c8aa'],{step:1.5,seam:'#a08c68',width:.14})+paint([[0,27,5.1],[8.4,27,4.7],[7.4,32,4.3],[7.6,38.4,3.7],[0,38.4,4.1]],tone('#8a9d62'));
  art+=people([[6.2,29,'#a4574a',4.7],[7.2,29.8,'#4f7286',4.6],[5.4,33.4,'#c79a48',4.2]],tone,glow);
  art+=top([[1.9,30,.85],[2.2,35.4,.9]],4.6)+grove([[53,29,1.1],[57.4,31,1.1],[52.6,35.4,1],[57,37,1.1]],tone,'#55864c');
  art+=form([...cube(44.6,29.6,5,1.3,.3,.3,'#b49a74'),...cube(44.6,32.6,5,1.3,.3,.3,'#b49a74')])+form(cube(45.2,31,2.6,1.4,.1,.6,'#e8e6dd','#4f7286'));
  const hull=(x,y,c)=>panes([[[x-1.8,y+.9,.04],[x+2.6,y+.9,.04],[x+2.8,y-.6,.04],[x-1.4,y-.6,.04]]],shadow)+form(prism([[x-1.8,y-.6],[x+1.2,y-.6],[x+2.4,y],[x+1.2,y+.6],[x-1.8,y+.6]],.1,.7,c,'#efece2'))+form(cube(x-.6,y-.4,1.2,.8,.8,.5,'#5b6a70'));
  return art+lines([[[20.4,34,.04],[13.6,35.4,.04]],[[20.4,34,.04],[14.4,32.8,.04]]],tone('#bcd4d2'),.24)+hull(22.4,33.9,'#e8e6dd')+hull(35.6,28.6,'#a4574a');
 }},
 // The airport: a long terminal under a curved metal roof, its glass front on
 // two levels of road, jets at the gates and the control tower.
 aus:{lot:[78,60],ground:'#8f948b',scale:1.65,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),glass=glow?'#ffe0a0':lit?tone('#4d636b'):tone('#7fa9b2'),steel='#c6ccca',lime='#d8cba9';
  let art=paint(slab(0,0,78,24),tone('#7f857f'))+lines([[[2,1.4,.05],[64,1.4,.05]]],tone('#d9c58a'),.2)+lines([9,22,35,48,61].map(x=>[[x+4,6,.05],[x+4,18,.05]]),tone('#d9c58a'),.16);
  // The tower stands behind the apron.
  const tx=70.5,ty=7;
  art+=panes([shade(tx+1.5,ty-1.5,3,9,78)],shadow)+form([...ring(tx,ty,[1.7,1.7],0,[1.4,1.4],17,lime,{n:12}),...ring(tx,ty,[1.4,1.4],17,[3,3],19,'#e3ddca',{n:12}),...ring(tx,ty,[2.7,2.7],19,[3,3],21.4,glow?'!#ffe0a0':'#55717a',{n:12}),...ring(tx,ty,[3.3,3.3],21.4,[3.3,3.3],22.1,'#e3ddca',{n:12}),disc(tx,ty,3.3,3.3,22.1,steel,12)])+line([[tx,ty,22.1],[tx,ty,26]],tone('#8b979b'),.24);
  const jet=(x,y,tail)=>plane(x,y,-pi/2,tail,{s:1.5,z:1.1,tone,glow});
  art+=jet(14,8.6,'#3f6fa0')+jet(27,8.6,'#b0463c')+jet(40,8.6,'#c79a48')+jet(53,8.6,'#3f6fa0');
  // The concourse with its jet bridges.
  art+=form([12,25,38,51].flatMap(x=>cube(x+5,12,1.3,10.5,1.7,1.5,'#dcdcd2')))+panes([shade(70,20,8,9,78)],shadow);
  // The terminal: limestone ends, glass between, and the roof curved over it.
  const x=7,y=22,w=63,d=14,h=6.4,roof=(y0,d0,z,rise)=>Array.from({length:9},(_,i)=>{const p=k=>[y0+d0*k/9,z+rise*Math.sin(pi*(.12+.76*k/9))-rise*Math.sin(pi*.12)],[a,b]=p(i),[c,e]=p(i+1);return [[[x-1,a,b],[x+w+1,a,b],[x+w+1,c,e],[x-1,c,e]],i%2?'#b9c1c0':'#c6cdcb',[0,b-e,c-a]]});
  art+=form(cube(x,y,w,d,0,h,lime))+panes([patch(front(y+d+.03),x+3,3.6,w-6,2.6)],glass)+panes([patch(front(y+d+.03),x+3,.3,w-6,2.7)],glow?'#f0c987':lit?tone('#465a61'):tone('#5d7f88'))+lines(Array.from({length:20},(_,i)=>[[x+3+i*3,y+d+.05,.3],[x+3+i*3,y+d+.05,6.2]]),tone('#e9ebe4'),.17);
  const R=right(x+w+.03);
  art+=paint([[x+w,y,h],[x+w,y+d,h],...roof(y,d,h,3.8).reverse().map(f=>[x+w,f[0][1][1],f[0][1][2]])].filter((p,i,a)=>!i||p!==a[i-1]),tone(lime,.86))+panes([.9,4.4].flatMap(z=>[0,1,2,3].map(i=>patch(R,y+1+i*3.2,z*.9,2.3,1.8))),glass);
  art+=form(roof(y-1,d+3.2,h,3.9))+lines(Array.from({length:22},(_,i)=>roof(y-1,d+3.2,h+.04,3.9).map(f=>[x+.5+i*2.95,f[0][1][1],f[0][1][2]])),tone('#a5aeae'),.13);
  // Skylights along the top.
  art+=panes(Array.from({length:10},(_,i)=>{const f=roof(y-1,d+3.2,h+.06,3.9)[5][0];return [[x+3+i*6,f[0][1],f[0][2]],[x+6+i*6,f[0][1],f[0][2]],[x+6+i*6,f[2][1],f[2][2]],[x+3+i*6,f[2][1],f[2][2]]]}),glow?'#ffe7b4':tone('#87a6ad'));
  // The upper road on its columns, with cars at the doors.
  const ry=39.2;
  art+=paint(slab(0,37,78,9,.03),tone('#5f6467'))+lines(Array.from({length:13},(_,i)=>[[6+i*5.4,ry+4.9,0],[6+i*5.4,ry+4.9,3]]),tone('#a9a594'),.6)+form([...cube(3,ry,72,5.4,2.9,.7,'#b8b3a2','#74797b')])+lines([[[3,ry+5.3,4.1],[75,ry+5.3,4.1]]],tone('#dcd8ca'),.32)+lines([[[4,ry+2.9,3.65],[74,ry+2.9,3.65]]],tone('#e3dfd2'),.13);
  const high=(x,y,c)=>cab(x,y,c).map(([p,...r])=>[p.map(([a,b,k])=>[a,b,k+3.6]),...r]);
  art+=form([...high(12,ry+.6,'#d9d4c8'),...high(19,ry+.6,'#c79a48'),...high(33,ry+.6,'#a4574a'),...high(46,ry+.6,'#4f7286'),...high(25,ry+3.5,'#e6e4dc'),...high(57,ry+3.5,'#5f7d63')]);
  // A guitar for the city of music, and its name along the road.
  art+=form(cube(22,49.2,34,1,0,1.1,'#b9ab86','#d8cba9'))+onSign('AUSTIN AIRPORT',23.6,50.25,1.5,1.5,1.05,glow?'#ffe3b0':tone('#8a4f3c'),.5);
  const gx=62,gy=51,G=(u,v)=>{const a=.3;return [gx+u*Math.cos(a)+v*Math.sin(a),gy,1+v*Math.cos(a)-u*Math.sin(a)]},body=(k,c,o=0)=>paint(Array.from({length:30},(_,i)=>{const a=2*pi*i/30,s=Math.sin(a),r=(2-.34*Math.exp(-((s-.25)**2)/.05)-(s>.25?.45:0))*k;const p=G(r*Math.cos(a),2.1+1.15*r*s);return [p[0],p[1]+o,p[2]]}),c);
  art+=panes([oval(gx+1.4,gy-.4,3,1,.03,12)],shadow)+form(cube(gx-1.6,gy-.8,3.2,1.6,0,.5,'#a9a594'))+body(1.05,tone('#6d3a2c'),-.35)+body(1,on('#c9793f'))+line([G(0,3.6),G(0,8.6)].map(([a,b,c])=>[a,b+.03,c]),tone('#4a3328'),.5)+line([G(0,8.5),G(0,9.6)],tone('#3d2a22'),.95)+paint(Array.from({length:12},(_,i)=>{const p=G(.5*Math.cos(pi*i/6),3+.5*Math.sin(pi*i/6));return [p[0],p[1]+.04,p[2]]}),tone('#3d2a22'));
  art+=grove([[4,50,1],[9,53,1.1],[15,50.4,1],[6,57,1],[20,56,1.1],[28,55,1],[36,56.6,1.1],[44,55,1],[51,57,1.05],[58,56.4,1],[69,50.6,1],[73.6,54,1.1],[67,57,1]],tone,'#5f8f52');
  return art+people([[17,48,'#a4574a'],[31,51.8,'#4f7286'],[41,52.2,'#d9d4c8'],[48.6,52,'#c79a48'],[65.6,49,'#5f7d63']],tone,glow)+lamps([[13,47.4],[59,47.4]],tone,glow,3.4)+form([...cab(8,43.4,'#4f7286'),...cab(68,44,'#a4574a')]);
 }},
 // The Texas Capitol: three floors of red granite, and a dome taller than the
 // one in Washington with the Goddess of Liberty on top.
 txcapitol:{lot:[62,46],ground:'#7d985a',scale:1.7,draw({form,tone,glow,lit}){
  const wall='#c68e7b',pale='#dbab97',trim='#b57c69',roof='#8d8078',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#5d5657');
  let art=paint([[27,34,.02],[35,34,.02],[35,46,.02],[27,46,.02]],tone('#cfc6b4'))+paint(oval(31,33.4,13,4.6,.02,30),tone('#cfc6b4'))+paint(slab(4,26.6,54,4,.02),tone('#cfc6b4'))+lines([29,31,33].map(x=>[[x,36,.04],[x,46,.04]]),tone('#b3a995'),.12)+lines([38,40.5,43].map(y=>[[27,y,.04],[35,y,.04]]),tone('#b3a995'),.12);
  const cube2=(x,y,w,d,z,h,c=wall,r=roof)=>form(cube(x,y,w,d,z,h,c,r));
  // Floors of windows on the front and the right, with pilasters and a cornice.
  const wing=(x,y,w,d,h,{n,side})=>{
   const F=front(y+d+.03),R=right(x+w+.03),z=1.3,fl=(h-z-.5)/3,ww=w/n,sw=d/side;
   return panes([shade(x+w,y,d,h*.7,62)],shadow)+cube2(x,y,w,d,0,h)+form(cube(x-.15,y-.15,w+.3,d+.3,0,z,'#a86f5d'))+
    panes([0,1,2].flatMap(k=>[...Array.from({length:n},(_,i)=>(k===1?arch:patch)(F,x+(i+.28)*ww,z+.35+k*fl,ww*.44,fl*.66)),...Array.from({length:side},(_,i)=>(k===1?arch:patch)(R,y+(i+.28)*sw,z+.35+k*fl,sw*.44,fl*.66))]),dark)+
    lines([...Array.from({length:n&&n+1},(_,i)=>[F(x+Math.min(w-.1,Math.max(.1,i*ww)),z),F(x+Math.min(w-.1,Math.max(.1,i*ww)),h)]),...Array.from({length:side+1},(_,i)=>[R(y+Math.min(d-.1,Math.max(.1,i*sw)),z),R(y+Math.min(d-.1,Math.max(.1,i*sw)),h)])],tone(pale),.17)+
    form(cube(x-.3,y-.3,w+.6,d+.6,h,.55,pale,roof))+cube2(x+.5,y+.5,w-1,d-1,h+.55,.5,trim)};
  // The low roofs of the wings behind, then the long front.
  art+=wing(23.5,4,15,8,8.6,{n:7,side:4});
  art+=wing(5,11,52,11,8.2,{n:26,side:5});
  art+=wing(3.4,9.6,8.6,15,8.8,{n:4,side:7})+wing(50,9.6,8.6,15,8.8,{n:4,side:7});
  // Small mansards on both ends.
  const cap=(x,y,w,d,z,h)=>form([...prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,.3,pale),...[[[[x,y+d,z+.3],[x+w,y+d,z+.3],[x+w-1,y+d-1,z+h],[x+1,y+d-1,z+h]],'#85746c',[0,1,.5]],[[[x+w,y,z+.3],[x+w,y+d,z+.3],[x+w-1,y+d-1,z+h],[x+w-1,y+1,z+h]],'#85746c',[1,0,.5]],[[[x+1,y+1,z+h],[x+w-1,y+1,z+h],[x+w-1,y+d-1,z+h],[x+1,y+d-1,z+h]],roof,up]]]);
  art+=cap(4.9,18,5.6,5.6,9.8,1.9)+cap(51.5,18,5.6,5.6,9.8,1.9);
  // The square base of the dome, then its rows of columns.
  const cx=31,cy=16.5,n={n:28};
  art+=cube2(24.6,10.4,12.8,12.2,9.2,6.5,wall)+panes([...[0,1,2,3,4].map(i=>arch(front(22.63),25.5+i*2.35,11.6,1.3,2.8)),...[0,1,2,3,4].map(i=>arch(right(37.43),11.2+i*2.3,11.6,1.3,2.8))],dark)+form(cube(24.3,10.1,13.4,12.8,15.7,.5,pale,roof));
  const below=art;art='';
  const drum=(r,a,b,c)=>ring(cx,cy,[r,r],a,[r,r],b,c,n),at=(r,a,z)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z],angles=Array.from({length:18},(_,i)=>-.9+i*.165+.02);
  const holes=(r,z,h,w)=>panes(angles.map(a=>[at(r,a-w,z),at(r,a+w,z),at(r,a+w,z+h*.8),at(r,a,z+h),at(r,a-w,z+h*.8)]),dark);
  art+=form([...drum(6.1,11.7,12.7,trim),disc(cx,cy,6.1,6.1,12.7,pale,28)])+form(drum(4.8,12.7,17.2,wall))+holes(4.84,13.3,3.2,.045)+lines(angles.map(a=>[at(5.7,a+.08,12.7),at(5.7,a+.08,17.1)]),tone(pale),.34)+form([...drum(6,17.1,17.8,pale),disc(cx,cy,6,6,17.8,trim,28)]);
  art+=form(drum(4.75,17.8,20.6,wall))+holes(4.8,18.2,2,.05)+lines(angles.map(a=>[at(4.82,a+.08,17.8),at(4.82,a+.08,20.6)]),tone(pale),.22)+form([...drum(5.2,20.6,21.1,pale),disc(cx,cy,5.2,5.2,21.1,trim,28)]);
  art+=form(dome(cx,cy,4.7,21.1,5.9,'#c08a78',{n:28,rows:7}))+lines(Array.from({length:10},(_,i)=>{const a=-.8+i*.3;return Array.from({length:8},(_,k)=>{const q=k*pi/2/8;return at(4.74*Math.cos(q),a,21.1+5.95*Math.sin(q))})}),tone('#dbab97'),.16);
  art+=form([...ring(cx,cy,[1.5,1.5],26.8,[1.5,1.5],27.3,pale,{n:14}),disc(cx,cy,1.5,1.5,27.3,pale,14),...ring(cx,cy,[.95,.95],27.3,[.95,.95],29.6,glow?'!#ffdf9c':wall,{n:12}),...ring(cx,cy,[1.25,1.25],29.6,[1.25,1.25],29.9,pale,{n:12}),...ring(cx,cy,[1.2,1.2],29.9,[.2,.2],31.2,trim,{n:12})])+lines(Array.from({length:6},(_,i)=>[at(1.15,-.8+i*.5,27.3),at(1.15,-.8+i*.5,29.6)]),tone(pale),.2);
  art+=line([[cx,cy,31.1],[cx,cy,32.7]],tone('#e7e2d4'),.62)+line([[cx,cy,32.2],[cx+.1,cy,33.9]],tone('#e7e2d4'),.2)+line([[cx,cy,33.1],[cx,cy,33.15]],tone('#e7e2d4'),.5)+line([[cx+.1,cy,34.1],[cx+.1,cy,34.15]],glow?'#fff0c2':tone('#d8b457'),.5);
  art=below+lift(art,4.5);
  // The middle of the front: a great arch over the doors under a stepped gable.
  const px=23.4,pw=15.2,py=22,pd=5,ph=10.4,F=front(py+pd+.04);
  art+=wing(px,py+.7,pw,pd-.7,ph,{n:0,side:2});
  art+=panes([...[0,1,2].flatMap(k=>[.9,2.7,11.3,13.1].map(a=>(k===1?arch:patch)(F,px+a,1.7+k*2.8,1.1,1.9)))],dark)+paint(arch(F,px+4.6,1.3,6,8.2,14),tone(pale))+paint(arch(front(py+pd+.06),px+5.1,1.3,5,7.4,14),tone('#7c5a4e'))+panes([patch(front(py+pd+.08),px+6.3,1.4,2.6,2.7),arch(front(py+pd+.08),px+6.3,4.9,2.6,2.6)],dark)+lines([px+5.8,px+9.4].map(x=>[[x,py+pd+.1,1.4],[x,py+pd+.1,4.6]]),tone(pale),.34)+lines([[[px+5.1,py+pd+.1,4.7],[px+10.1,py+pd+.1,4.7]]],tone(pale),.3);
  art+=form([...cube(px+3.4,py+pd-1.6,8.4,1.6,ph+1,1.5,wall,pale),...gable(px+3.1,py+pd-1.7,9,1.9,ph+2.5,.1,pale)])+form([[[[px+3.2,py+pd+.05,ph+2.5],[px+12,py+pd+.05,ph+2.5],[px+7.6,py+pd+.05,ph+4.7]],pale,[0,1,0]]])+panes([[[px+4.6,py+pd+.08,ph+2.75],[px+10.6,py+pd+.08,ph+2.75],[px+7.6,py+pd+.08,ph+4.25]]],tone(trim))+line([[px+7.6,py+pd+.1,ph+3.25],[px+7.6,py+pd+.1,ph+3.3]],tone('#e7d9b6'),.8);
  // Steps, and live oaks along the Great Walk.
  art+=form([0,1,2].flatMap(k=>cube(px+3.6+k*.3,py+pd,8-k*.6,1.6-k*.5,k*.42,.42,'#d3c2ae')));
  const oaks=[];for(const y of [35,39,43])oaks.push([23.6,y,1.25],[38.6,y,1.25]);
  art+=grove([[4,31.4,1.1],[9.4,33.6,1.25],[15.4,37,1.3],[7,39,1.3],[13,43,1.2],[4.4,44,1.1],[47,37,1.3],[53,33.4,1.25],[58,31.4,1.1],[55.4,39.4,1.3],[49,43,1.25],[58,44,1.1],...oaks],tone,'#4d7f48');
  return art+people([[30,31,'#a4574a'],[32.4,33,'#4f7286'],[29.4,37,'#d9d4c8'],[33,40.4,'#c79a48'],[31,43,'#5f7d63'],[20,29.4,'#c79a48'],[43,29,'#d9d4c8']],tone,glow)+lamps([[26.2,37],[35.8,37],[26.2,41.4],[35.8,41.4]],tone,glow,2.6);
 }},
 // The University of Texas: the Main Building and its tower, lit orange after
 // a win, and live oaks and the fountain on the South Mall.
 utaustin:{lot:[54,50],ground:'#7d985a',scale:1.6,draw({form,tone,glow,lit}){
  const wall='#dccfae',pale='#ece3c9',trim='#c8b88f',roof='#b06a4a',dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#6e7674');
  const pave=tone('#cdc2a8');
  let art=paint(slab(3,24.6,48,7.4,.02),pave)+paint(slab(22.4,31,9.2,19,.02),pave)+paint(oval(27,42,7.4,5,.025,30),pave);
  const face=(x,y,w,d,z,h,n,s,r,color=dark)=>{const fl=h/r;return panes(Array.from({length:r},(_,k)=>k).flatMap(k=>[...Array.from({length:n},(_,i)=>patch(front(y+d+.03),x+(i+.25)*w/n,z+k*fl+fl*.2,w/n*.5,fl*.62)),...Array.from({length:s},(_,i)=>patch(right(x+w+.03),y+(i+.25)*d/s,z+k*fl+fl*.2,d/s*.5,fl*.62))]),color)};
  const hip=(x,y,w,d,z,h)=>form(pitched(flat,x-.5,y+d+.5,w+1,d+1,z,h,roof,roof,{hip:d/2}));
  // Wings with red tile roofs, and the block under the tower.
  const part=(x,y,w,d,h,n,s,r)=>panes([shade(x+w,y,d,h*.8,54)],shadow)+form(cube(x,y,w,d,0,h,wall,pale))+face(x,y,w,d,.9,h-1.6,n,s,r)+form(cube(x-.25,y-.25,w+.5,d+.5,h-.5,.5,pale));
  art+=part(5,9,44,9,7.6,18,4,3)+hip(5,9,44,9,7.6,2.2)+part(3.6,7,8,14,8,3,6,3)+hip(3.6,7,8,14,8,2.2)+part(42.4,7,8,14,8,3,6,3)+hip(42.4,7,8,14,8,2.2);
  art+=part(14,7,26,14,11,0,6,3);
  // The tower: a plain shaft with strips of windows, the clock and the columns.
  const x=21,y=8.5,w=12,d=11,z0=11,z1=44,F=front(y+d+.04),R=right(x+w+.04);
  art+=panes([shade(x+w,y,d,10,39).map(([a,b])=>[a,b,11.03])],shadow)+form(cube(x-1,y-1,w+2,d+2,z0,1.6,pale,trim))+form(cube(x,y,w,d,z0+1.6,z1-z0-1.6,wall,pale));
  const strips=(z,h)=>panes([...[0,1,2,3,4].map(i=>patch(F,x+1.5+i*1.95,z,1.15,h)),...[0,1,2,3].map(i=>patch(R,y+1.35+i*2.2,z,1.2,h))],glow?'#f2cf8e':lit?tone('#4b555a'):tone('#8b8f86'));
  art+=strips(z0+3,z1-z0-5)+lines(Array.from({length:13},(_,k)=>z0+4.6+k*2.15).flatMap(z=>[[F(x+1.3,z),F(x+10.6,z)],[R(y+1.2,z),R(y+9.3,z)]]),tone(trim),.42)+lines([...[0,1,2,3,4,5].map(i=>[F(x+1.05+i*1.95,z0+2.4),F(x+1.05+i*1.95,z1-1.6)]),...[0,1,2,3,4].map(i=>[R(y+.9+i*2.2,z0+2.4),R(y+.9+i*2.2,z1-1.6)])],tone(pale),.34);
  // Everything above the shaft glows orange at night.
  const won=faces=>glow?faces.map(([p,,o])=>[p,'!'+tone('#e0935a',o[2]>.5?1.75:o[1]>0?1.5:1.1),o]):faces;
  art+=form(won(cube(x-.5,y-.5,w+1,d+1,z1,.8,pale,pale)));
  const bx=x+.9,by=y+.8,bw=w-1.8,bd=d-1.6,b0=z1+.8;
  art+=form(won(cube(bx,by,bw,bd,b0,5.4,wall,pale)));
  const clock=(put,a,z,r)=>{const o=k=>Array.from({length:20},(_,i)=>put(a+r*k*Math.cos(pi*i/10),z+r*k*Math.sin(pi*i/10)));return paint(o(1.16),tone('#c49a4a',glow?1.4:1))+paint(o(1),glow?'#fff3d2':tone('#f4f0e2'))+lines([[put(a,z),put(a,z+r*.72)],[put(a,z),put(a+r*.5,z-r*.1)]],tone('#3b3a38'),.2)};
  art+=clock(front(by+bd+.05),bx+bw/2,b0+2.7,1.9)+clock(right(bx+bw+.05),by+bd/2,b0+2.7,1.9)+form(won(cube(bx-.3,by-.3,bw+.6,bd+.6,b0+5.4,.5,pale)));
  const c0=b0+5.9,cxx=27,cyy=14;
  art+=form(won(cube(bx+1.9,by+1.8,bw-3.8,bd-3.6,c0,4.2,trim)))+lines([...[0,1,2,3,4].map(i=>[[bx+1+i*(bw-2)/4,by+bd-.9,c0],[bx+1+i*(bw-2)/4,by+bd-.9,c0+4.2]]),...[0,1,2,3].map(i=>[[bx+bw-.9,by+.9+i*(bd-1.8)/4,c0],[bx+bw-.9,by+.9+i*(bd-1.8)/4,c0+4.2]])],glow?tone('#f0b683',1.3):tone(pale),.55)+form(won(cube(bx+.2,by+.2,bw-.4,bd-.4,c0+4.2,.8,pale)))+form(won(pitched(flat,bx+.9,by+bd-.9,bw-1.8,bd-1.8,c0+5,2.2,'#c9bb95','#c9bb95',{hip:(bd-1.8)/2-.2})))+line([[cxx,cyy,c0+7],[cxx,cyy,c0+9]],tone('#8d8672'),.22);
  // The front hall: arches at the bottom, tall windows, and a set-back
  // gallery under a red tile roof.
  const fy=26.4;
  art+=part(13,20,28,6.4,9.6,0,3,2)+panes(Array.from({length:9},(_,i)=>patch(front(fy+.04),14.3+i*2.95,4.7,1.5,3.6)),dark)+lines(Array.from({length:9},(_,i)=>[[14.2+i*2.95,fy+.06,8.55],[15.9+i*2.95,fy+.06,8.55]]),tone(trim),.34)+panes(Array.from({length:7},(_,i)=>arch(front(fy+.05),17.2+i*2.9,.5,2.1,3)),glow?'#ffe3a6':tone('#4c443c'))+lines([[[13.1,fy+.06,4.1],[40.9,fy+.06,4.1]]],tone(trim),.26);
  art+=form(cube(14.6,20.4,24.8,4.8,9.6,2.9,wall,pale))+panes(Array.from({length:11},(_,i)=>patch(front(25.24),15.3+i*2.16,10.2,1.5,1.7)),dark)+panes([0,1].map(i=>patch(right(39.43),21+i*2,10.2,1.3,1.7)),dark)+form(pitched(flat,14,25.9,26,6,12.5,1.7,roof,roof,{hip:2.6}))+form([0,1].flatMap(k=>cube(16.6+k*.5,fy,21-k,1.8-k*.8,k*.3,.3,'#d9cfb8')));
  // Littlefield Fountain, and the oaks of the mall.
  art+=form([...ring(27,43,[4.6,3],0,[4.6,3],.6,'#c8b88f',{n:26}),disc(27,43,4.6,3,.6,'#d8ccaa',26)])+paint(oval(27,43,4,2.5,.63,26),tone('#6fa6ad'))+lines([[25.4,43.2],[27,43.9],[28.6,43.2]].map(([a,b])=>[[a,b,.7],[a,b,2.5]]),tone('#e3f0f0',glow?1.3:1),.3)+form(cube(26,41.6,2,1,.6,1.3,'#9a9a8c'))+lines([[[26.3,42.1,1.9],[26.3,42.1,3.1]],[[27.1,42.1,1.9],[27.1,42.1,3.5]],[[27.8,42.1,1.9],[27.8,42.1,3]]],tone('#6f7a6c'),.46);
  art+=grove([[4,28,1.05],[10,33,1.25],[16.4,33.6,1.25],[5,38,1.25],[12.4,39,1.3],[18,44.6,1.25],[7.4,45.4,1.25],[37.4,33.6,1.25],[43.4,33,1.25],[49.4,28,1.05],[41.4,39,1.3],[49,38,1.25],[36.4,44.6,1.25],[46,45.4,1.25]],tone,'#4d7f48');
  return art+people([[21,29,'#b46a38'],[25,31,'#4f7286'],[29.4,29.6,'#d9d4c8'],[33.4,30.4,'#b46a38'],[24.4,36,'#a4574a'],[29,37,'#b46a38'],[40,29.4,'#5f7d63']],tone,glow)+lamps([[22,33.4],[32,33.4],[20.4,40],[33.6,40]],tone,glow,2.8);
 }},
 // Royal-Memorial Stadium: tall upper decks on both long sides, burnt orange
 // in the end zones, and the giant screen over the south stands.
 dkr:{lot:[72,60],ground:'#8f948b',scale:1.75,flood:true,beams:[[8.6,11.6,20.4],[62.4,11.6,20.4]],draw({form,tone,glow,lit,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),orange='#b8693a',wall='#d6c8a8',dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#66706f'),steel='#cfd0c8';
  const cx=35,cy=28;
  // Everything follows a rounded box around the field.
  const loop=(r)=>{const a=19.5+r,b=8.2+r,c=5+r,pts=[];for(const [sx,sy,from] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=8;i++){const q=pi/2*(from+i/8);pts.push([cx+sx*(a-c)+c*Math.cos(q),cy+sy*(b-c)+c*Math.sin(q)])}return [...pts,pts[0]]};
  const band=(r0,z0,r1,z1,color,inside=1,keep=()=>true)=>{const A=loop(r0),B=loop(r1);return A.slice(1).flatMap((p,i)=>{const q=A[i],u=B[i],v=B[i+1];if(!keep((p[0]+q[0])/2,(p[1]+q[1])/2))return [];const dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy)||1;if(l<.01)return [];
   return [[[[...q,z0],[...p,z0],[...v,z1],[...u,z1]],typeof color==='function'?color(i):color,z0===z1?up:inside>0?[-dy/l*.9,dx/l*.9,.9*Math.abs(r1-r0)/Math.max(.1,z1-z0)]:[dy/l,-dx/l,0]]]})};
  const seats=i=>i%3?'#c17646':'#b06434';
  let art=paint(oval(cx+3.5,cy-1,32,22,.02,40),shadow)+paint([...loop(15)].map(p=>[...p,.03]),tone('#bdb39a'));
  // The field, with a longhorn orange end zone on each side.
  const fx=cx-16,fy=cy-6;
  const low=form(band(1.5,.6,9,6.6,seats))+lines([...Array.from({length:30},(_,i)=>{const A=loop(1.5),B=loop(9),k=1+i;return [[...A[k],.65],[...B[k],6.65]]}),...Array.from({length:8},(_,i)=>[[cx-14+i*4,cy-9.7,.65],[cx-14+i*4,cy-17.2,6.65]]),...[1,2,3,4].map(r=>loop(1.5+r*1.5).slice(9,28).map(p=>[...p,.65+r*1.2]))],tone('#dcae8c'),.12);
  // Far side: back wall, deck, press boxes.
  const X0=cx-20,W=40,deck=(y0,z0,y1,z1,color,out)=>Array.from({length:20},(_,i)=>[[[X0+i*W/20,y0,z0],[X0+(i+1)*W/20,y0,z0],[X0+(i+1)*W/20,y1,z1],[X0+i*W/20,y1,z1]],i%5?color:'#d8cdb4',out]);
  art+=form(band(9,6.6,9,0,wall,-1))+low;
  // The ends and the sides behind them are drawn first, the near side last.
  art+=paint([...loop(1.5)].map(p=>[...p,.6]),tone('#9a9488'))+paint(slab(fx,fy,32,12,.62),tone('#4f8f55'))+panes(Array.from({length:5},(_,i)=>slab(fx+3+i*5.2+.1,fy,2.6,12,.63)),tone('#5b9b60'))+paint(slab(fx,fy,3,12,.64),tone(orange))+paint(slab(fx+29,fy,3,12,.64),tone(orange))+lines([...Array.from({length:11},(_,i)=>[[fx+3+i*2.6,fy,.66],[fx+3+i*2.6,fy+12,.66]]),[[fx,fy,.66],[fx+32,fy,.66],[fx+32,fy+12,.66],[fx,fy+12,.66],[fx,fy,.66]]],tone('#eef0e6'),.14);
  // A longhorn in the middle of the field.
  art+=paint([[-3.2,-1],[-2.2,-.7],[-.9,-.75],[0,-.55],[.9,-.75],[2.2,-.7],[3.2,-1],[2.4,-.2],[1,-.05],[.5,.9],[.3,1.6],[-.3,1.6],[-.5,.9],[-1,-.05],[-2.4,-.2]].map(([a,b])=>[cx+a,cy+b,.68]),tone(orange));
  art+=lines([fx-.6,fx+32.6].flatMap(x=>[[[x,cy,.6],[x,cy,2.2]],[[x,cy-1.2,2.2],[x,cy+1.2,2.2]],[[x,cy-1.2,2.2],[x,cy-1.2,4.6]],[[x,cy+1.2,2.2],[x,cy+1.2,4.6]]]),tone('#e2c04c'),.24);
  if(playing)art+=people([[cx-4,cy-3,'#b8693a',.6],[cx-2.6,cy-1.6,'#b8693a',.6],[cx-3.4,cy+2.6,'#b8693a',.6],[cx-1.2,cy+3.4,'#b8693a',.6],[cx+1.6,cy-3.4,'#e6e4dc',.6],[cx+2.6,cy+2.8,'#e6e4dc',.6],[cx+4,cy-1,'#e6e4dc',.6]],tone,glow);
  // The far upper deck rises behind the lower bowl.
  const fb=[];
  fb.push(...cube(X0,cy-21.6,W,2.6,0,15.8,wall,'#c9bd9f'));
  const farDeck=form(fb)+form(deck(cy-16.4,7.6,cy-19,8.2,'#b9b2a0',[0,1,.4]))+panes([patch(front(cy-16.9),X0+.5,7.7,W-1,1.5)],glow?'#ffe3a6':tone('#4f6a74'))+form(deck(cy-15.6,9.4,cy-21,16,'#bd7040',[0,.75,.65]))+lines(Array.from({length:10},(_,i)=>[[X0+2+i*4,cy-15.6,9.45],[X0+2+i*4,cy-21,16.05]]),tone('#e2d8c0'),.14)+form(cube(X0+6,cy-22.6,W-12,2.4,16,2.6,'#dcd3bd',steel))+panes([patch(front(cy-20.17),X0+6.5,16.5,W-13,1.5)],glow?'#ffe3a6':tone('#4f6a74'));
    // The low bowl hides the foot of the deck, so the deck comes first.
  art=art.replace(low,farDeck+low);
  // The screen over the stands on the left, with the orange end zone building.
  const sx=cx-31;
  const mast=(x,y,z)=>line([[x,y,0],[x,y,z]],tone('#9aa3a2'),.5)+form(cube(x-1.5,y-.3,3,.5,z-1.6,2.4,glow?'!#fffbe0':'#dfe6e4'));
  // Right end: the building with loges under it.
  art+=form(band(9,6.6,13,11.4,seats,1,(x,y)=>x>cx+15&&Math.abs(y-cy)<11))+form(cube(cx+32.2,cy-10.4,1.6,20.8,0,12,wall,'#c9bd9f'))+panes([...grid(right(cx+33.84),cy-9.8,1,19.6,7.6,9,3,.72,.62)],dark)+onRight('LONGHORNS',cx+33.86,cy+7.4,9.4,1.1,.8,on('#9a532c'),.42);
  // Left end: low stands and the giant screen.
  art+=form(band(9,6.6,12,10.2,seats,1,(x,y)=>x<cx-15&&Math.abs(y-cy)<11));
  const scr=x=>lines([-7,-2.4,2.4,7].map(y=>[[x,cy+y,0],[x,cy+y,11]]),tone('#8b9391'),.7)+form(cube(x-.6,cy-9,1.4,18,10,8.4,'#57452f','#8a6a4a'))+paint([[x+.84,cy-8.3,10.7],[x+.84,cy+8.3,10.7],[x+.84,cy+8.3,17.6],[x+.84,cy-8.3,17.6]],glow?'#e09a5c':tone('#8a4b2c'))+paint([[-3.9,1.1],[-2.5,.75],[-1,.85],[0,.55],[1,.85],[2.5,.75],[3.9,1.1],[2.9,.1],[1.2,-.1],[.6,-1.2],[.4,-2],[-.4,-2],[-.6,-1.2],[-1.2,-.1],[-2.9,.1]].map(([a,b])=>[x+.88,cy-a*1.5,14.4+b*1.5]),glow?'#fff6e4':tone('#efe6d2'));
  art+=scr(sx);
  // The near side: its outer wall with arches, and the back of its upper deck.
  const ny=cy+17.4,nh=13.6;
  art+=form(Array.from({length:20},(_,i)=>[[[X0+i*2,cy+15,8],[X0+i*2+2,cy+15,8],[X0+i*2+2,ny+2.6,nh],[X0+i*2,ny+2.6,nh]],i%5?'#bd7040':'#d8cdb4',[0,-.75,.65]]))+form(cube(X0,ny,W,2.6,0,nh-.4,wall,'#c9bd9f'))+form(cube(X0-.2,ny+2.2,W+.4,.8,nh-.5,1,'#e3d9c0',steel));
  const NF=front(ny+2.64);
  art+=panes(Array.from({length:13},(_,i)=>arch(NF,X0+1.1+i*3,.2,2,4)),glow?'#ffdc98':tone('#57504a'))+panes(Array.from({length:13},(_,i)=>patch(NF,X0+1+i*3,6.4,2.2,2)),dark)+lines([[NF(X0,5.3),NF(X0+W,5.3)],[NF(X0,9.3),NF(X0+W,9.3)]],tone('#b9a985'),.3)+onSign('TEXAS LONGHORNS',X0+7.4,ny+2.7,10.5,1.2,.9,on('#9a532c'),.42)+panes(grid(right(X0+W+.03),ny+.3,1,2,11,1,4,.6,.6),dark);
  art+=mast(8.6,11.6,20)+mast(62.4,11.6,20)+mast(8.6,49,17.6)+mast(62.4,49,17.6);
  art+=grove([[4,52,1.1],[10,54.6,1.15],[17,53,1.1],[25,55.4,1.1],[33,53.4,1.1],[41,55.4,1.15],[49,53.4,1.1],[57,55,1.1],[64,52.4,1.1],[68.6,46,1.1],[69,37,1],[69,20,1],[68.6,12,1.05]],tone,'#4d7f48');
  return art+people([[14,50.6,'#b8693a'],[20,51.4,'#b8693a'],[22,50.4,'#e6e4dc'],[29,51.2,'#b8693a'],[37,50.6,'#4f7286'],[38.4,51.4,'#b8693a'],[45,51.2,'#b8693a'],[53,50.8,'#e6e4dc'],[60.6,50.4,'#b8693a']],tone,glow);
 }},
 // Q2 Stadium: a light roof on all four sides over the seats of Austin FC,
 // on steel columns, with its dark green skin and the field inside.
 q2:{lot:[66,56],ground:'#a5a598',scale:1.6,flood:true,beams:[[21,11.5,11.3],[44,11.5,11.3]],draw({form,tone,glow,lit,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),green='#3f8a5c',dk='#39443f',white='#e9eae4',dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#5b6a6c');
  const x=9,y=6,w=47,d=37,H=7.4,r=6,cx=x+w/2,cy=y+d/2;
  const box=(k,z)=>{const pts=[],a=w/2+k,b=d/2+k,c=Math.max(.5,r+k);for(const [sx,sy,f] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=6;i++){const q=pi/2*(f+i/6);pts.push([cx+sx*(a-c)+c*Math.cos(q),cy+sy*(b-c)+c*Math.sin(q),z])}return [...pts,pts[0]]};
  const wrap=(k0,z0,k1,z1,color,inner,keep=()=>true)=>{const A=box(k0,z0),B=box(k1,z1);return A.slice(1).flatMap((p,i)=>{const q=A[i],dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy);if(l<.01||!keep((p[0]+q[0])/2-cx,(p[1]+q[1])/2-cy))return [];return [[[q,p,B[i+1],B[i]],typeof color==='function'?color(i):color,z0===z1?up:inner?[-dy/l,dx/l,.9]:[dy/l,-dx/l,inner===0?1.6:0]]]})};
  let art=panes([shade(x+w-2,y,d-4,9,66)],shadow)+paint(slab(2,44,62,5,.02),tone('#c4bda9'));
  const fore=(a,b)=>b>d/2-2||a>w/2-2;
  // Inside: the far seats, the field, the supporters' end.
  const seat=i=>i%2?'#4a8f63':'#3f8058';
  art+=form(wrap(0,0,0,H,dk,false))+form(wrap(-11,.5,-1,6.6,seat,true))+lines(Array.from({length:26},(_,i)=>{const A=box(-11,.55),B=box(-1,6.65);return [A[1+i],B[1+i]]}).concat(Array.from({length:8},(_,i)=>[[x+13+i*3,y+11,.55],[x+13+i*3,y+1,6.65]]),Array.from({length:5},(_,i)=>[[x+11,y+13+i*3,.55],[x+1,y+13+i*3,6.65]]),[1,2,3,4].map(k=>box(-11+k*2,.55+k*1.22).slice(7,22))),tone('#6fae86'),.12);
  const fx=cx-13.4,fy=cy-7.4,fw=26.8,fd=14.8;
  art+=paint(box(-11,.5),tone('#6a8f5c'))+paint(slab(fx,fy,fw,fd,.53),tone('#4f9a58'))+panes([0,1,2,3,4].map(i=>slab(fx+i*5.36,fy,2.68,fd,.54)),tone('#5ca763'))+lines([[[fx,fy,.56],[fx+fw,fy,.56],[fx+fw,fy+fd,.56],[fx,fy+fd,.56],[fx,fy,.56]],[[cx,fy,.56],[cx,fy+fd,.56]],oval(cx,cy,2.2,2.2,.56,20),[[fx,cy-4,.56],[fx+4,cy-4,.56],[fx+4,cy+4,.56],[fx,cy+4,.56]],[[fx+fw,cy-4,.56],[fx+fw-4,cy-4,.56],[fx+fw-4,cy+4,.56],[fx+fw,cy+4,.56]]],tone('#eef0e6'),.15)+lines([fx,fx+fw].map(a=>[[a,cy-1.4,.56],[a,cy-1.4,2],[a,cy+1.4,2],[a,cy+1.4,.56]]),tone('#f1f2ec'),.22);
  if(playing)art+=people([[cx-5,cy-3,'#4a9a66',.56],[cx-2,cy+2,'#4a9a66',.56],[cx+1,cy-4,'#4a9a66',.56],[cx-8,cy+4,'#4a9a66',.56],[cx+4,cy+3,'#e6e4dc',.56],[cx+7,cy-2,'#e6e4dc',.56],[cx+2,cy,'#e6e4dc',.56]],tone,glow);
  // The roof: a flat ring, tilted up toward the field, with ribs.
  const keepRoof=form(wrap(1.6,H+2,-5.5,H+2.8,i=>i%2?'#dfe1da':white,0))+lines(box(1.6,H+2).slice(1).flatMap((p,i)=>[[p,box(-5.5,H+2.85)[i+1]]]),tone('#bfc4be'),.13);
  // The screen hangs in the far left corner.
  // The outside of the near walls: a dark base, green panels and open steel.
  art+=form(wrap(0,0,0,4.7,dk,false,fore))+form(wrap(0,4.7,0,7,green,false,fore));
  const F=front(y+d+.05),R=right(x+w+.05);
  art+=panes([...Array.from({length:11},(_,i)=>patch(F,x+6.6+i*3,.3,2.2,1.9)),...Array.from({length:11},(_,i)=>patch(F,x+6.6+i*3,2.8,2.2,1.5)),...Array.from({length:7},(_,i)=>patch(R,y+6.4+i*3.1,.3,2.2,1.9)),...Array.from({length:7},(_,i)=>patch(R,y+6.4+i*3.1,2.8,2.2,1.5))],dark)+onSign('AUSTIN FC',x+17.4,y+d+.1,5.1,1.25,.62,on('#eef0e6'),.36);
  art+=lines(box(.9,0).slice(1).filter((p,i)=>i%2&&fore(p[0]-cx,p[1]-cy)).map(p=>[p,[p[0],p[1],H+2]]).concat(Array.from({length:10},(_,i)=>[[x+6+i*3.8,y+d+.9,0],[x+6+i*3.8,y+d+.9,H+2]]),Array.from({length:7},(_,i)=>[[x+w+.9,y+6+i*3.7,0],[x+w+.9,y+6+i*3.7,H+2]])),tone('#c9cdc6'),.36);
  art+=form(wrap(1.6,H+1.4,1.6,H+2,'#c3c8c1',false,fore))+'@';
  // Seen from above, the roof covers the seats but never the field.
  art=art.replace('@',keepRoof)+lines([box(-5.5,H+2.85)],glow?'#fff3cf':tone('#f3f4ef'),glow?.5:.3);
  // Two banks of floodlights stand on the far edge of the roof.
  for(const a of [21,44])art+=form(cube(a-3.2,11.1,6.4,.5,H+2.8,1.6,'#8b979b'))+panes(grid(front(11.63),a-3,H+2.95,6,1.3,6,2,.78,.74),glow?'#fffbe0':tone('#dfe6e4'));
  // Oak trees, fans and the train beside it.
  art+=grove([[4,46,1],[3.4,51,1.1],[11,52.4,1.1],[19,53,1.05],[27,52.2,1.1],[35,53,1.1],[43,52.2,1.05],[51,53,1.1],[59,51.6,1.1],[63,44.6,1],[62.6,30,1],[62.8,20,1.05],[62.4,10,1]],tone,'#5f8f52');
  return art+people([[14,46,'#4a9a66'],[18,47.4,'#4a9a66'],[24,45.6,'#39443f'],[30,47,'#4a9a66'],[31.4,46.2,'#e6e4dc'],[38,47.4,'#4a9a66'],[46,46,'#39443f'],[50,47.2,'#4a9a66']],tone,glow)+lamps([[9,49.4],[23,49.4],[39,49.4],[55,49.4]],tone,glow,3.2);
 }},
 // The Congress Avenue Bridge: concrete arches over Lady Bird Lake. At dusk
 // people line its rail, and the bats fly out from under it.
 congressbridge:{lot:[66,42],ground:'#3c6f72',scale:1.6,draw({form,tone,glow,playing}){
  const wall='#c9bda0',pale='#ddd3ba',dim='#8f856d',ya=12,yb=20.5,z0=8.6;
  let art=crests([[14,4,3],[24,7,2.6],[38,5,3],[50,8,2.6],[16,27,3],[27,31,2.6],[39,28,3],[47,33,2.6],[30,37,3],[20,35,2.4],[42,38,2.6]],tone('#8fb5b3'));
  const left=[[0,0],[9,0],[10.6,8],[9.4,16],[11.4,26],[9,34],[10,42],[0,42]],rightBank=[[66,0],[56.6,0],[55.4,9],[57,18],[55,27],[57.4,35],[56.4,42],[66,42]];
  art+=paint(left.map(([x,y])=>[x?x+1.1:0,y,.02]),tone('#6f9a92'))+paint(rightBank.map(([x,y])=>[x<66?x-1.1:66,y,.02]),tone('#6f9a92'))+paint(left.map(p=>[...p,.03]),tone('#7d985a'))+paint(rightBank.map(p=>[...p,.03]),tone('#7d985a'));
  // The hike and bike trail on both banks.
  art+=lines([[[4.6,0,.05],[5.4,10,.05],[5,22,.05],[5.8,32,.05],[4.8,42,.05]],[[61.4,0,.05],[60.8,10,.05],[61.6,22,.05],[60.6,32,.05],[61.6,42,.05]]],tone('#cdbf9f'),1.3);
  art+=grove([[2,3,1.1],[7.4,4,1],[2.2,8,1.1],[59,3,1.1],[64,5,1.15],[58.6,7.6,1]],tone,'#4d7c46');
  art+=paint([[10,24,.05],[57,24,.05],[62,20,.05],[15,20,.05]],shadow);
  const spans=6,x0=9,x1=57,w=(x1-x0)/spans,half=1.1;
  // The far side of each pier, seen through the arches.
  art+=form(Array.from({length:spans+1},(_,i)=>cube(x0+i*w-half,ya,2*half,yb-ya-.4,0,z0-1.4,dim)).flat())+paint([[x0,ya+1.6,.06],[x1,ya+1.6,.06],[x1,yb,.06],[x0,yb,.06]],'#0a191c55');
  const arc=(i,y)=>Array.from({length:13},(_,k)=>{const q=pi*k/12;return [x0+(i+.5)*w-(w/2-half)*Math.cos(q),y,1.3+(z0-3.2)*Math.sin(q)]});
  // Under the vaults it is dark.
  art+=panes(Array.from({length:spans},(_,i)=>[...arc(i,ya+.8),...arc(i,yb).slice(4).reverse()]),tone('#6b6352'));
  const face=Array.from({length:spans},(_,i)=>[[x0+i*w,yb,0],[x0+i*w+half,yb,0],...arc(i,yb),[x0+(i+1)*w-half,yb,0],[x0+(i+1)*w,yb,0],[x0+(i+1)*w,yb,z0],[x0+i*w,yb,z0]]);
  art+=panes(face,tone(wall))+lines(Array.from({length:spans},(_,i)=>arc(i,yb+.05)),tone(pale),.5)+form(Array.from({length:spans+1},(_,i)=>[...cube(x0+i*w-1.3,yb-.1,2.6,.9,0,z0-1.2,pale),...cube(x0+i*w-1.7,yb-.1,3.4,1.5,0,1.1,'#b3a789')]).flat());
  // The deck, its railings and the traffic.
  art+=form(cube(0,ya-.6,66,yb-ya+1.5,z0-.9,1.1,pale,'#cfc6b0'))+paint([[0,ya+1,z0+.22],[66,ya+1,z0+.22],[66,yb-.8,z0+.22],[0,yb-.8,z0+.22]],tone('#6a6d6e'))+lines([[[0,(ya+yb)/2,z0+.25],[66,(ya+yb)/2,z0+.25]]],tone('#d9b85a'),.2)+lines([ya+2.7,yb-2.6].flatMap(y=>Array.from({length:16},(_,i)=>[[1+i*4.1,y,z0+.25],[2.8+i*4.1,y,z0+.25]])),tone('#e9e6da'),.12);
  const rail=y=>lines([.9,1.5].map(h=>[[0,y,z0+.2+h],[66,y,z0+.2+h]]),tone('#8d969a'),.16)+lines(Array.from({length:34},(_,i)=>[[i*2,y,z0+.2],[i*2,y,z0+1.7]]),tone('#8d969a'),.14);
  const car=(x,y,c)=>cab(x,y,c).map(([p,...r])=>[p.map(([a,b,d])=>[a,b,d+z0+.2]),...r]);
  art+=rail(ya-.3)+form([...car(6,ya+1.3,'#a4574a'),...car(25,ya+2.7,'#e6e4dc'),...car(43,ya+1.3,'#4f7286')])+form([...car(14,yb-3.6,'#c79a48'),...car(34,yb-2.2,'#e6e4dc'),...car(53,yb-3.6,'#5f7d63')]);
  const shirts=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63'],watch=Array.from({length:playing?26:7},(_,i)=>[9+i*(playing?1.85:7)+dice(i)*.9,yb+.1,shirts[i%5],z0+.2]);
  art+=people(watch,tone,glow)+rail(yb+.6)+lamps(Array.from({length:6},(_,i)=>[9+i*9.6,yb-.5,z0+.2]),tone,glow,4);
  // The bats leave under the near arches and turn away over the lake.
  if(playing){const bats=(n,seed,size)=>panes(Array.from({length:n},(_,i)=>{const t=(i+dice(i+seed))/n,x=19+t*50+(dice(i*3+seed)-.5)*(3+9*t),y=23.4+Math.sin(t*2.4)*7+(dice(i*5+seed)-.5)*(2+8*t),z=3+33*t**1.5+(dice(i*7+seed)-.5)*(1.5+8*t),a=size*(.7+.6*dice(i+9)),p=(u,v)=>[x+u*a,y,z+v*a];return [p(-1,.5),p(-.45,.3),p(0,.1),p(.45,.3),p(1,.5),p(.5,-.1),p(0,-.35),p(-.5,-.1)]}),glow?'#10191b':tone('#2b2623'));
   art+=bats(90,1,.62)+bats(80,40,.5)+bats(50,90,.72)}
  const kayak=(x,y,c)=>panes([[[x-2,y+.5,.04],[x+2.4,y+.5,.04],[x+2.2,y-.4,.04],[x-1.6,y-.4,.04]]],shadow)+form(prism([[x-2.2,y],[x-1,y-.45],[x+1,y-.45],[x+2.2,y],[x+1,y+.45],[x-1,y+.45]],.1,.4,c))+line([[x-1.1,y+.5,.7],[x+1,y-.5,1.6]],tone('#e9e6da'),.14)+people([[x,y,'#d9d4c8',.2]],tone,glow);
  art+=kayak(22,30,'#c9764a')+kayak(33,34.6,'#c9a84e')+kayak(44,31.4,'#5b8fa8');
  // Watchers on the lawn by the water.
  const lawn=Array.from({length:playing?15:5},(_,i)=>[58.6+dice(i+4)*6,24+dice(i+31)*9,shirts[i%5]]);
  return art+grove([[2,26,1.1],[7.4,28,1],[2.4,32.6,1.15],[7,37,1.05],[2.2,39.6,1.1],[58.6,38,1.05],[63.8,36.6,1.15],[63.4,40.6,1.05]],tone,'#4d7c46')+people(playing?lawn:[[59.6,27,'#4f7286'],[60.6,31,'#a4574a'],[61.6,24.4,'#d9d4c8']],tone,glow)+lamps([[4,24],[62.8,22.6]],tone,glow,2.6);
 }},
 // Sixth Street: two blocks of old brick fronts with bars, the sign of the Ritz
 // and the Driskill Hotel on its corner.
 sixthstreet:{lot:[66,42],ground:'#a9a598',scale:1.6,draw({form,tone,glow,lit,shop,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#5d6b70');
  const neon=(a,b)=>glow?a:tone(b);
  let art=paint(slab(0,25.6,66,10.4),tone('#63676a'))+paint(slab(0,22.6,66,3,.03),tone('#bdb5a2'))+paint(slab(0,36,66,6,.03),tone('#bdb5a2'))+lines(Array.from({length:14},(_,i)=>[[1+i*4.8,30.8,.05],[3.4+i*4.8,30.8,.05]]),tone('#d9b85a'),.16)+lines(Array.from({length:7},(_,i)=>[[54+i*.01,26.2+i*1.5,.05],[58,26.2+i*1.5,.05]]),tone('#dedacc'),.5);
  // The Driskill: pale brick, white stone arches and a tall corner.
  const fy=22.4,brick='#c9a47e',stone='#e6dcc6';
  const hx=1,hw=18,hd=15,hh=14.4,F=front(fy+.04),R=right(hx+hw+.04);
  art+=panes([shade(hx+hw,fy-hd,hd,9,66)],shadow)+form(cube(hx,fy-hd,hw,hd,0,hh,brick,'#98917f'))+form(cube(hx-.2,fy-hd-.2,hw+.4,hd+.4,hh,1.7,stone,'#98917f'));
  art+=lines([3.9,7.4,10.8].flatMap(z=>[[F(hx,z),F(hx+hw,z)],[R(fy,z),R(fy-hd,z)]]),tone(stone),.42)+panes([...Array.from({length:6},(_,i)=>arch(F,hx+1+i*2.8,.3,2,3.2)),...[0,1,2].flatMap(k=>Array.from({length:8},(_,i)=>(k===1?patch:arch)(F,hx+1+i*2.1,4.6+k*3.4,1.1,2.3))),...[0,1,2].flatMap(k=>Array.from({length:5},(_,i)=>patch(R,fy-hd+1.4+i*2.8,4.6+k*3.4,1.1,2.1)))],dark);
  art+=form(cube(hx+6.6,fy-2,4.8,2.3,hh+1.7,2.6,stone,'#98917f'))+form([[[[hx+6.2,fy+.35,hh+4.3],[hx+11.8,fy+.35,hh+4.3],[hx+9,fy+.35,hh+6.2]],brick,[0,1,0]],[[[hx+11.8,fy+.35,hh+4.3],[hx+11.8,fy-2,hh+4.3],[hx+9,fy-2,hh+6.2],[hx+9,fy+.35,hh+6.2]],'#98917f',[1,0,.6]]])+panes([arch(front(fy+.36),hx+8,hh+2.1,2,2)],dark)+onSign('DRISKILL',hx+.9,fy+.24,hh+.35,.62,.5,on('#8a4b3c'),.24);
  // A porch of white stone over the walk.
  art+=form(cube(hx+5.4,fy,7.2,2,3.3,.6,stone))+lines([hx+5.8,hx+8,hx+10.2,hx+12.2].map(x=>[[x,fy+1.7,0],[x,fy+1.7,3.3]]),tone(stone),.42);
  // The row of bars.
  const bars=[[20.4,6.4,9.4,'#a85a45','#e0d3ba','#4f7f78',2,1],[26.8,6,11.8,'#b98a5e','#eadfc8','#a4574a',3,0],[32.8,8,10.4,'#7c5448','#d8c7a6',null,2,1],[40.8,5.6,9,'#c9b48c','#efe6d0','#48677c',2,1],[46.4,6.6,12.2,'#9a4f3f','#e2d4b8','#c79a48',3,1],[53,5.6,8.8,'#6f8a80','#e6dcc6','#a4574a',2,0],[58.6,6.4,10,'#b56a4c','#e9dec6','#5f7d63',2,1]];
  art+=panes([shade(65,fy-12,12,2,66)],shadow);
  for(const [x,w,h,c,trim,awning,floors,arched] of bars)art+=shop(flat,x,fy,w,12,h,c,{trim,awning,floors,arched:!!arched,cols:Math.round(w/1.9),wide:.52}).replaceAll(glass,dark);
  // Signs that stick out over the walk, lit after dark.
  const blade=(text,x,z,h,c,ink)=>form(cube(x,fy+.1,.5,2.2,z,h,glow?'!'+c:c))+[...text].map((ch,i)=>onRight(ch,x+.54,fy+1.72,z+h-1.5-i*1.7,1,.5,ink,.24)).join('');
  art+=blade('RITZ',37.8,5.4,7.4,glow?'#8c2f2a':'#a8433a',on('#fff0cf'));
  art+=form(cube(33.6,fy,6.4,1.8,3.1,1,glow?'!#f3e6c4':'#e9e0c8','#a8433a'))+lines([[[33.6,fy+1.84,3.1],[40,fy+1.84,3.1]]],neon('#ffb36b','#a8433a'),.28)+lines([0,1].map(k=>[[34.4,fy+1.86,3.5+k*.34],[39,fy+1.86,3.5+k*.34]]),tone('#4b4540'),.12);
  const ring2=(x,z,r,c)=>lines([Array.from({length:15},(_,i)=>[x+r*Math.cos(2*pi*i/14),fy+.5,z+r*Math.sin(2*pi*i/14)])],c,.3);
  // A guitar over one door, a star and a beer mug over others.
  art+=ring2(49.1,4.1,.85,neon('#ffb36b','#b0623e'))+ring2(49.1,5.5,.6,neon('#ffb36b','#b0623e'))+line([[49.1,fy+.5,6],[49.1,fy+.5,8.8]],neon('#9fd6d2','#3f6f6c'),.34)+line([[48.6,fy+.5,8.8],[49.6,fy+.5,8.8]],neon('#9fd6d2','#3f6f6c'),.34);
  art+=line([0,2,4,1,3,0].map(i=>[23.6+1.1*Math.sin(i*2*pi/5),fy+.5,6+1.1*Math.cos(i*2*pi/5)]),neon('#f2a0a0','#a4574a'),.28)+lines([[[60.9,fy+.5,7.2],[60.9,fy+.5,5.4],[62.3,fy+.5,5.4],[62.3,fy+.5,7.2],[60.9,fy+.5,7.2]],[[62.3,fy+.5,6.8],[63,fy+.5,6.8],[63,fy+.5,5.9],[62.3,fy+.5,5.9]]],neon('#ffd27a','#b98a3e'),.28);
  // Lights strung over the street.
  const poles=[[5,37],[22,37],[39,37],[56,37]];
  for(const [x,y] of poles){const wire=Array.from({length:9},(_,i)=>[x+i*.55,y-i*(y-fy-.6)/8,6.6-1.7*Math.sin(pi*i/8)]);art+=line(wire,tone('#4b5357'),.08)+lines(wire.slice(1,8).map(p=>[p,[p[0],p[1],p[2]-.05]]),glow?'#ffe3a0':tone('#e9e4d2'),.42)}
  art+=lamps(poles.map(([x,y])=>[x,y]),tone,glow,6.4);
  art+=form([...cab(4,26.8,'#4f7286'),...cab(21.6,26.8,'#d9d4c8'),...cab(33,26.8,'#a4574a'),...cab(12,33,'#c79a48'),...cab(28,33,'#e6e4dc'),...cab(45,33,'#5f7d63')]);
  const shirts=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63','#8b86b5'],crowd=Array.from({length:glow?44:20},(_,i)=>[20+dice(i+2)*44,23.5+dice(i+50)*1.8,shirts[i%6]]).concat(Array.from({length:glow?22:10},(_,i)=>[3+dice(i+70)*60,37+dice(i+90)*3.6,shirts[i%6]]));
  return art+people(inOrder(crowd),tone,glow)+grove([[10,39.6,.95],[30,39.8,1],[48,39.6,.95],[62,39.4,1]],tone,'#5f8f52');
 }},
 // Zilker Park: the wide Great Lawn with its rock, an old moonlight tower, and
 // two stages with a sea of people while Austin City Limits is on.
 zilkerpark:{lot:[76,58],ground:'#7d985a',scale:1.6,draw({form,tone,glow,playing}){
  const shirts=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63','#8b86b5'],steel='#4b5357';
  let art=paint(bend([[8,14],[38,8],[68,15],[71,34],[60,48],[34,51],[12,46],[5,30]],.02),tone('#8fae62'))+panes(Array.from({length:6},(_,i)=>slab(12+i*9.4,15,4.7,29,.03)),tone('#87a65c'));
  // The gravel path around the lawn.
  const path=bend([[6,12],[38,6],[70,13],[73.4,34],[62,50.4],[34,53.6],[10,48.6],[2.8,30]],.04);
  art+=line([...path,path[0]],tone('#cdbf9f'),1.4);
  art+=grove([[4,3,1.2],[10,5,1.3],[17,2.6,1.2],[24,4,1.3],[31,2.4,1.2],[46,2.4,1.25],[53,4.4,1.3],[60,3,1.2],[67,5.4,1.3],[73,3,1.2],[73,9.4,1.1],[3,8.6,1.1]],tone,'#4d7f48');
  // The moonlight tower: a lattice mast on wires, with six lamps on top.
  const mx=63,my=15,mh=30;
  art+=lines([[mx-8,my+3],[mx+7,my+5],[mx+1,my-8]].map(([x,y])=>[[x,y,0],[mx,my,mh-5]]),tone('#8b979b'),.12)+lines([[-.6,-.5],[.6,-.5],[.6,.5],[-.6,.5]].map(([a,b])=>[[mx+a,my+b,0],[mx+a*.8,my+b*.8,mh]]),tone(steel),.2)+lines(Array.from({length:15},(_,i)=>[[mx-.58,my+.5,i*2],[mx+.58,my+.5,i*2+1],[mx-.58,my+.5,i*2+2]]),tone(steel),.14)+lines(Array.from({length:15},(_,i)=>[[mx+.58,my+.5,i*2+1],[mx+.58,my-.5,i*2+2]]),tone(steel),.12);
  art+=form(ring(mx,my,[1.5,1.5],mh,[1.5,1.5],mh+.3,steel,{n:10}))+lines(Array.from({length:6},(_,i)=>{const a=i*pi/3+.3;return [[mx+1.7*Math.cos(a),my+1.7*Math.sin(a),mh+.2],[mx+1.7*Math.cos(a),my+1.7*Math.sin(a),mh+.9]]}),glow?'#eaf3ff':tone('#dfe6e4'),.75);
  // The rock on the lawn that children climb.
  const rocks=(x,y)=>paint(oval(x+1.6,y-.4,4.4,2.4,.05,14),shadow)+form([...prism([[x-3.6,y-1],[x-1,y-2.2],[x+2.4,y-1.6],[x+3.4,y+.4],[x+1,y+1.8],[x-2.6,y+1.4]],0,1.5,'#b8ab8c','#cfc3a4'),...prism([[x-2.2,y-1],[x-.4,y-1.6],[x+1.6,y-.8],[x+1.8,y+.4],[x-1.4,y+.7]],1.5,1.4,'#b8ab8c','#d8cdb0')]);
  // A stage: a deck under a truss roof, with speakers and a lit back wall.
  const stage=(x,y,w,c)=>{const d=7.6,h=11,z=1.6;
   return panes([shade(x+w,y,d,10,76)],shadow)+form(cube(x,y,w,d,0,z,'#3d4549','#5b5148'))+form(cube(x+1,y+.3,w-2,.5,z,h-z-1,glow?'!'+c:c))+lines(Array.from({length:5},(_,i)=>{const a=x+w/2+(i-2)*w/7;return [[x+w/2,y+.85,z+1],[a*1.5-(x+w/2)*.5,y+.85,h-1.6]]}),glow?'#ffe9c0':tone('#e0cfa2'),.3)+
    people([[x+w*.3,y+4,'#a4574a',z],[x+w*.5,y+5,'#d9d4c8',z],[x+w*.68,y+4.2,'#4f7286',z]],tone,glow)+form([...cube(x+w*.42,y+2,2,1.2,z,1,'#a8433a')])+
    lines([[x+.4,y+.4],[x+w-.4,y+.4],[x+.4,y+d-.4],[x+w-.4,y+d-.4]].map(([a,b])=>[[a,b,z],[a,b,h]]),tone('#9aa3a2'),.5)+
    form([...cube(x-2.2,y+d-2.4,1.9,1.9,0,7.4,'#2f3639'),...cube(x+w+.3,y+d-2.4,1.9,1.9,0,7.4,'#2f3639')])+form(vault(x-.8,y-.6,w+1.6,d+1.4,h,2.6,i=>i%2?'#48555b':'#536168'))+paint([[x-.8,y+d+.8,h],[x+w+.8,y+d+.8,h],[x+w+.8,y+d+.8,h+.9],[x-.8,y+d+.8,h+.9]],tone('#39444a'))+lines(Array.from({length:Math.round(w/1.8)},(_,i)=>[[x+.6+i*1.8,y+d+.9,h-.3],[x+.6+i*1.8,y+d+.9,h-.35]]),glow?'#fff3cf':tone('#dfe6e4'),.6)};
  const tent=(x,y,c)=>form([...cube(x,y,3,2.4,0,1.9,c,'#efeade')])+form([[[[x-.2,y+2.6,1.9],[x+3.2,y+2.6,1.9],[x+1.5,y+1.2,3.3]],c,[0,1,.8]],[[[x+3.2,y+2.6,1.9],[x+3.2,y-.2,1.9],[x+1.5,y+1.2,3.3]],c,[1,0,.8]]]);
  if(playing){
   art+=stage(15,12,17,'#8a4b6a')+stage(44,17,13,'#3f6f86');
   const sea=Array.from({length:250},(_,i)=>{const a=i%5<3,t=dice(i+7),u=dice(i*2+90)-.5;return a?[23.6+u*(17+15*t),22+t*19,shirts[i%6]]:[51+u*(13+9*t),27+t*16,shirts[i%6]]}).filter(([x,y])=>Math.hypot(x-35,(y-43)*1.3)>5);
   art+=people(inOrder(sea),tone,glow)+form(cube(22,42.6,3.2,2.2,0,2.6,'#39444a','#48555b'))+rocks(37,45)+people([[37,44.6,'#a4574a',2.9],[38.4,45,'#d9d4c8',2.9]],tone,glow)+[[57,46],[61.4,44],[65.4,40]].map(([x,y],i)=>tent(x,y,['#4f7f78','#a8433a','#c79a48'][i])).join('');
  }else{
   const blanket=(x,y,c)=>paint([[x,y,.06],[x+2.6,y-.5,.06],[x+2.9,y+1.2,.06],[x+.3,y+1.7,.06]],tone(c));
   art+=blanket(20,20,'#a4574a')+blanket(44,18,'#4f7286')+blanket(53,31,'#c79a48')+blanket(17,35,'#5f7d63')+blanket(33,26,'#8b86b5')+people([[21,20.6,'#d9d4c8'],[22.4,20.2,'#4f7286'],[45.4,18.6,'#c79a48'],[54.4,31.6,'#a4574a'],[18.4,35.6,'#d9d4c8'],[34.4,26.4,'#5f7d63'],[28,16,'#a4574a'],[27,30,'#4f7286'],[49,25,'#d9d4c8'],[58,26,'#a4574a'],[46,40,'#5f7d63'],[25,42,'#c79a48'],[66,28,'#4f7286']],tone,glow);
   // A kite over the lawn, and a frisbee.
   art+=line([[28,16,1.4],[30.4,15.6,6],[34,15,12]],tone('#efeade'),.08)+paint([[34,15,13.6],[35.1,15,12],[34,15,9.8],[32.9,15,12]],tone('#c2583f'))+lines([[[34,15,9.8],[34.5,15,8.6],[33.7,15,7.6],[34.3,15,6.6]]],tone('#c79a48'),.2)+line([[50.6,25.4,2.4],[51.4,25.4,2.4]],tone('#efeade'),.34);
   art+=rocks(37,43)+people([[36.4,42.6,'#a4574a',2.9],[38.2,43.6,'#4f7286',1.5],[40.6,45,'#d9d4c8']],tone,glow);
  }
  // Oaks at the edge, and the park's stone sign.
  art+=form([...cube(30.6,55,16,1.2,0,2.3,'#b8ab8c','#cfc3a4')])+onSign('ZILKER PARK',31.4,56.25,.7,.96,.56,glow?'#fff0c2':tone('#5a4634'),.34);
  return art+grove([[3,40,1.15],[4,52,1.25],[11,55,1.2],[19,56,1.15],[26,55.6,1],[52,55.4,1.15],[60,55,1.25],[67,53,1.2],[73,55,1.15],[73.6,46,1.2],[74,40,1]],tone,'#4d7f48')+people([[14,50.6,'#4f7286'],[44,53,'#a4574a'],[70,24,'#d9d4c8'],[66.6,46,'#c79a48']],tone,glow)+lamps([[20,52.2],[50,52],[72.2,28]],tone,glow,2.8);
 }},
 // Barton Springs Pool: three acres of spring water between limestone banks,
 // lawns and pecan trees.
 bartonsprings:{lot:[74,48],ground:'#8aa860',scale:1.6,draw({form,tone,glow,lit}){
  const wall='#cbbd9c',dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#5d6b70'),water=glow?tone('#4f9da0',1.25):tone('#4f9a98');
  let art=grove([[3,3,1.3],[9,5,1.35],[15,2.6,1.3],[22,4.4,1.35],[29,2.6,1.3],[36,4.4,1.35],[43,2.6,1.3]],tone,'#4d7f48');
  // The bathhouse behind it: limestone wings around an open rotunda.
  const bx=49,by=2.4;
  art+=panes([shade(72,by,6,4,74)],shadow)+form(cube(bx,by,23,6,0,3.8,wall,'#a59c86'))+form(cube(bx-.2,by-.2,23.4,6.4,3.8,.5,'#ddd0b2','#a59c86'))+glaze(bx,by,23,6,1.5,1.5,dark,{cols:10,side:3,fill:.6,tall:1})+form([...ring(bx+11.5,by+4.4,[4,4],0,[4,4],4.6,wall,{n:18}),...ring(bx+11.5,by+4.4,[4.3,4.3],4.6,[4.3,4.3],5.2,'#ddd0b2',{n:18}),disc(bx+11.5,by+4.4,4.3,4.3,5.2,'#a59c86',18)])+panes([-.1,.35,.8,1.25,1.7,2.15].map(a=>{const p=(q,z)=>[bx+11.5+4.04*Math.cos(q),by+4.4+4.04*Math.sin(q),z];return [p(a-.13,.3),p(a+.13,.3),p(a+.13,2.9),p(a,3.4),p(a-.13,2.9)]}),dark);
  // Rocks on the far bank, the pool and its walks.
  const pool=[[3,18.4],[14,16],[30,15.4],[48,14.8],[62,14],[71,15.6],[71.4,23],[62,25.2],[46,26.6],[30,27.6],[15,28.4],[4,27]];
  art+=paint([[1,15.8,.03],[14,13.6,.03],[30,13,.03],[48,12.4,.03],[62,11.8,.03],[73,13,.03],[73,15.8,.03],[1,18.6,.03]],tone('#d3c8ad'));
  art+=paint(pool.map(([x,y])=>[x+(x<37?-.9:.9),y+(y<22?-.7:.9),.04]),tone('#ded4ba'))+paint(pool.map(p=>[...p,.05]),water)+paint([[24,18,.06],[40,17,.06],[56,16.6,.06],[61,19.6,.06],[50,23.4,.06],[34,24.6,.06],[22,23,.06]],tone('#3d8488',glow?1.25:1))+paint([[62,15,.06],[70,16.4,.06],[70.4,22,.06],[63,23.6,.06]],tone('#79b8ae',glow?1.2:1));
  art+=crests([[9,20,3],[16,24.6,3],[24,20,3],[33,21.6,3],[41,18.6,3],[46,23.6,3],[54,19.4,3],[64,18.4,3],[12,27,2.4],[38,25.6,2.6]],tone('#bfe0da',glow?1.1:1));
  // Low limestone ledges where the main spring comes out.
  for(const [x,y,w,c] of [[18,13,7,'#c4b795'],[25.6,12.4,8,'#d0c4a3'],[34.4,12.7,6,'#bdb08e']])art+=form(prism([[x,y],[x+w*.5,y-.8],[x+w,y],[x+w-.6,y+2.3],[x+w*.45,y+2.9],[x+.5,y+2.2]],0,1.5+w*.1,c,'#dbd0b2'));
  // The diving board, ladders and a lifeguard's chair.
  const guard=(x,y)=>lines([[[x,y,0],[x+.3,y,2.8]],[[x+1.6,y,0],[x+1.3,y,2.8]]],tone('#efeade'),.26)+form(cube(x+.1,y-.5,1.4,1,2.7,.3,'#efeade'))+people([[x+.8,y,'#b8433a',2.9]],tone,glow);
  art+=form([...cube(54.4,11.8,1,1.6,0,1.9,'#9aa3a2'),...cube(54.5,11.6,.8,5.6,1.9,.16,'#e4ded0')])+people([[54.9,16.6,'#a4574a',2.1]],tone,glow)+guard(44,13);
  // Swimmers in the water, and the slope full of towels.
  const swim=[[10,22],[14,20],[20,25.6],[27,18.4],[30,25],[37,22.6],[43,20.6],[48,18],[52,24],[58,18.4],[60,22.4],[66,19.6],[68,21]];
  art+=lines(swim.map(([x,y])=>[[x,y,.2],[x+.03,y,.45]]),tone('#d9b08c',glow?1.2:1),.6)+lines(swim.map(([x,y])=>[[x-.8,y+.35,.07],[x+.8,y+.35,.07]]),tone('#d2ebe5'),.16)+paint(oval(33.4,19.4,1.5,1,.1,14),tone('#c9764a'))+paint(oval(33.4,19.4,.8,.5,.12,12),water);
  art+=paint([[1,30,.03],[16,31,.03],[32,30,.03],[48,29,.03],[64,27.6,.03],[73,26,.03],[73,28.2,.03],[64,30,.03],[48,31.4,.03],[32,32.4,.03],[16,33.2,.03],[1,32.2,.03]],tone('#ded4ba'));
  const spots=Array.from({length:17},(_,i)=>[5+i*3.9+dice(i)*1.4,34.4+dice(i+20)*5,['#a4574a','#4f7286','#c79a48','#5f7d63','#8b86b5','#d9d4c8'][i%6]]);
  if(!glow)art+=panes(spots.map(([x,y])=>[[x,y,.05],[x+2.2,y-.3,.05],[x+2.4,y+.6,.05],[x+.2,y+.9,.05]]),tone('#e6dcc4'));
  art+=lines(spots.filter((_,i)=>!glow&&i%2).map(([x,y])=>[[x+.5,y+.3,.3],[x+1.5,y+.15,.3]]),tone('#4f7286'),.5)+lines(spots.filter((_,i)=>!glow&&i%2).map(([x,y])=>[[x+1.9,y+.1,.34],[x+1.95,y+.1,.34]]),tone('#d9b08c'),.45);
  art+=people([[8,31.4,'#a4574a'],[22,32,'#4f7286'],[38,31.2,'#c79a48'],[51,30.2,'#5f7d63'],[66,28.4,'#d9d4c8'],[5,16.8,'#c79a48'],[14,14.8,'#4f7286'],[62,12.8,'#a4574a'],[68,13,'#d9d4c8'],[29,36,'#a4574a'],[57,35,'#4f7286']],tone,glow);
  if(!glow)art+=umbrellas([[15,38,'#a4574a'],[35,37,'#4f7286'],[62,34,'#c79a48']],tone,glow);
  return art+grove([[3,43,1.3],[11,44.6,1.35],[20,43.4,1.3],[28,45.4,1.25],[43,44.6,1.35],[51,42.6,1.3],[59,44.6,1.35],[67,41.6,1.3],[71.6,45,1.25],[71,34,1.2]],tone,'#4d7f48')+lamps([[2.6,30.4],[30,30.4],[58,28.4],[46,12.6]],tone,glow,2.8);
 }},
 // South Congress: low, colorful shops with their own signs, a giant red boot
 // and food trailers under string lights.
 southcongress:{lot:[68,44],ground:'#a9a598',scale:1.6,draw({form,tone,glow,lit,shop,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#5d6b70'),fy=17,shirts=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63','#8b86b5'];
  const store=(x,w,d,h,c,o)=>shop(flat,x,fy,w,d,h,c,o).replaceAll(glass,dark);
  let art=paint(slab(0,20,68,12),tone('#63676a'))+paint(slab(0,17,68,3,.03),tone('#bdb5a2'))+paint(slab(0,32,68,12,.03),tone('#b9ab8f'))+paint(slab(0,32,68,2.4,.04),tone('#bdb5a2'))+lines([25.85,26.15].map(y=>[[0,y,.05],[68,y,.05]]),tone('#d9b85a'),.13)+lines([22.9,29.2].flatMap(y=>Array.from({length:14},(_,i)=>[[1+i*5,y,.05],[3+i*5,y,.05]])),tone('#e9e6da'),.13);
  art+=grove([[2.6,3,1.15],[9,2.4,1.1],[16,3,1.15],[24,2.6,1.1],[33,3,1.15],[41,2.4,1.1],[50,3,1.15],[58,2.6,1.1],[65,3,1.1]],tone,'#4d7f48');
  art+=panes([shade(66.4,fy-10,10,1.6,68)],shadow);
  // The row, from a green wall to the music hall with its tall sign.
  art+=store(1.4,8.6,10,5.6,'#6f9a7c',{trim:'#e6dcc6',awning:null,floors:1,cols:4})+store(10.4,10,11,6.4,'#c9744f',{trim:'#eadfc8',awning:'#e3d4b0',floors:1});
  art+=store(20.8,11,10,7.4,'#d8c79f',{trim:'#8a4b3c',awning:'#a4574a',floors:1})+store(32.2,7.8,10,5.4,'#4f7f88',{trim:'#e6dcc6',awning:'#c79a48',floors:1})+store(40.4,11.6,11,7,'#b65f4c',{trim:'#eadfc8',awning:'#3f6f6c',floors:1})+store(52.4,6.4,9,5.6,'#d9b36a',{trim:'#8a5a3a',awning:'#8a4b3c',floors:1})+store(59.2,7.2,10,6.4,'#7d86a8',{trim:'#e6dcc6',awning:'#d8c79f',floors:1});
  // Pots and rooflights, so the roofs are not bare.
  art+=form([[4,10,1.6],[14,9,2],[25,10,1.8],[35,10,1.4],[45,9,2],[55,11,1.3],[62,10,1.6]].flatMap(([x,y,w],i)=>cube(x,y,w,w*.8,[5.6,6.4,7.4,5.4,7,5.6,6.4][i],.9,'#a9a89d')));
  // A boot taller than a door, on the roof of the boot shop.
  const boot=(bx,by,z,s)=>{const P=list=>list.map(([a,b])=>[bx+a*s,by,z+b*s]);const red=on('#b8483c');
   return line([[bx+.9*s,by-.6,z-.6],[bx+.9*s,by-.6,z+1]],tone('#6d7679'),.3)+paint(P([[-.1,0],[.9,0],[1,.35],[1.9,.35],[2.1,.05],[4.1,.05],[4.5,.5],[4.1,1.15],[2.6,1.8],[2.1,2.6],[2.2,5],[1.1,4.6],[0,5],[.1,2.2]]),tone('#3b2724'))+paint(P([[0,.35],[2,.35],[2.3,.35],[4.1,.35],[4.25,.6],[3.95,1.05],[2.5,1.7],[2,2.5],[2.05,4.75],[1.1,4.35],[.1,4.75],[.2,2.2]]),red)+lines([P([[.4,4.2],[.8,3.2],[1.1,4],[1.4,3.2],[1.8,4.2]]),P([[.5,2.9],[1.1,2.3],[1.7,2.9]]),P([[2.7,1.35],[3.2,.8],[3.8,.95]])],glow?'#ffe3b0':tone('#ecd9b4'),.2)};
  art+=form(cube(21.8,fy-.9,9,.7,7.4,1.9,glow?'!#f3e2b8':'#efe6d0','#8a4b3c'))+onSign('BOOTS',22.9,fy-.16,7.8,1,.52,on('#a8433a'),.28)+boot(24,fy-.6,9.5,1.25);
  // The Continental Club: a round-topped sign that hangs over the walk.
  art+=form(cube(41,fy-.9,10.4,.7,7,1.5,glow?'!#2c5c5a':'#3f6f6c'))+onSign('CONTINENTAL',41.5,fy-.16,7.26,.6,.52,on('#f4e6bf'),.26);
  art+=form(cube(39.6,fy+.1,.5,2.3,4.2,7.4,glow?'!#8c2f2a':'#a8433a'))+[...'CLUB'].map((c,i)=>onRight(c,40.14,fy+1.75,10.3-i*1.72,1,.46,on('#fff0cf'),.2)).join('')+lines([[[40.14,fy+.25,4.4],[40.14,fy+2.25,4.4],[40.14,fy+2.25,11.4],[40.14,fy+.25,11.4],[40.14,fy+.25,4.4]]],glow?'#ffcf86':tone('#e3c27a'),.16);
  // A mural on the green wall, a cafe sign and a hotel sign with an arrow.
  art+=lines([Array.from({length:25},(_,i)=>{const q=2*pi*i/24;return [5.7+.085*16*Math.sin(q)**3,fy+.34,4.1+.085*(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q))]})],on('#d8655a'),.34)+onSign('COFFEE',11.9,fy+.36,4.25,.95,.5,on('#f4e6bf'),.28);
  art+=form(cube(60.6,fy-.8,.5,.5,6.4,5.4,'#8b979b'))+form(cube(59.8,fy-.9,5.8,.7,9.4,2.1,glow?'!#35466a':'#4a5a80'))+onSign('MOTEL',60.3,fy-.16,9.92,.68,.55,on('#ffe7b8'),.3);
  // Parked cars at an angle, a tram of traffic, and a crosswalk.
  const parked=(x,c)=>cab(x,20.5,c);
  art+=form([...parked(3,'#a4574a'),...parked(11,'#e6e4dc'),...parked(26,'#4f7286'),...parked(33.4,'#c79a48'),...parked(53,'#5f7d63')])+lines(Array.from({length:7},(_,i)=>[[44.4,21+i*1.6,.05],[48.4,21+i*1.6,.05]]),tone('#dedacc'),.5)+form([...cab(18,23.9,'#d9d4c8'),...cab(57,23.9,'#4f7286'),...cab(7,27.3,'#5f7d63'),...cab(35,27.3,'#a4574a'),...cab(61,30.2,'#e6e4dc'),...cab(24,30.2,'#c79a48')]);
  art+=people(inOrder(Array.from({length:glow?30:22},(_,i)=>[2+dice(i+8)*64,18+dice(i+40)*1.6,shirts[i%6]])),tone,glow)+people([[46,23,'#c79a48'],[47.2,27,'#a4574a']],tone,glow);
  // The trailer park: a silver trailer, two painted ones and picnic tables.
  const silver=x=>form([...cube(x+.3,36.4,.4,.5,0,.7,'#39444a'),...cube(x+6,36.4,.4,.5,0,.7,'#39444a')])+form([...vault(x,35,7.4,3.2,.6,3.4,i=>i%2?'#c9cfcf':'#dde1df',9)])+paint([[x+7.4,38.2,.6],[x+7.4,35,.6],...Array.from({length:10},(_,i)=>[x+7.4,36.6-1.6*Math.cos(pi*i/9),.6+3.4*Math.sin(pi*i/9)])],tone('#9aa3a4'))+panes([patch(front(38.1),x+1.4,2,3,1.1)],glow?'#ffe3a6':tone('#45555c'))+form([[[[x+1.2,38,3.2],[x+4.6,38,3.2],[x+4.6,39.3,2.8],[x+1.2,39.3,2.8]],'#b8554a',[0,.4,1]]]);
  const truck=(x,c,roof)=>form([...cube(x,35.4,6,2.8,.6,3,c,roof),...cube(x+.6,38.1,.9,.2,0,.9,'#2f3639'),...cube(x+4.4,38.1,.9,.2,0,.9,'#2f3639')])+panes([patch(front(38.24),x+1.1,2,3.4,1.1)],glow?'#ffe3a6':tone('#45555c'))+form([[[[x+.9,38.2,3.2],[x+4.8,38.2,3.2],[x+4.8,39.5,2.8],[x+.9,39.5,2.8]],roof,[0,.4,1]]]);
  art+=panes([shade(14.4,35,3.2,3),shade(28.5,35.4,2.8,3),shade(40.5,35.4,2.8,3)],shadow)+silver(7)+truck(22.5,'#5f9a94','#e6dcc6')+truck(34.5,'#d3a24f','#8a4b3c');
  const table=(x,y)=>form([...cube(x,y,2.4,.5,0,.5,'#8a6242'),...cube(x,y+1.7,2.4,.5,0,.5,'#8a6242'),...cube(x,y+.7,2.4,.8,.7,.2,'#a87a52')]);
  art+=table(12,40.6)+table(19,40.8)+table(28,40.6)+table(36,40.8)+table(47,38.6)+table(53,39.4)+umbrellas([[48.2,39.8,'#a4574a'],[54.2,40.6,'#4f7f78']],tone,glow);
  art+=people([[9,39.8,'#a4574a'],[11,39.9,'#d9d4c8'],[24.4,39.8,'#4f7286'],[26,40,'#c79a48'],[36.4,39.9,'#5f7d63'],[38.6,40.2,'#8b86b5'],[16.4,42,'#c79a48'],[33,42,'#a4574a'],[44.6,36.4,'#4f7286'],[50.8,37.6,'#d9d4c8'],[20,33.4,'#a4574a'],[41,33.2,'#4f7286'],[58,33.4,'#c79a48']],tone,glow);
  // Strings of lights between posts.
  const post=[[4,42.6],[18,42.6],[32,42.6],[44,42.6]],top=[[5,34.6],[19,34.6],[32,34.6],[44,34.6]];
  art+=lines([...post,...top].map(([x,y])=>[[x,y,0],[x,y,5.4]]),tone('#6d5a46'),.24);
  const wire=([a,b],[c,d])=>Array.from({length:9},(_,i)=>[a+(c-a)*i/8,b+(d-b)*i/8,5.3-1.2*Math.sin(pi*i/8)]),wires=[[post[0],top[1]],[top[1],post[2]],[post[2],top[3]],[post[1],post[2]],[post[0],post[1]],[post[2],post[3]]].map(([a,b])=>wire(a,b));
  art+=lines(wires,tone('#4b5357'),.08)+lines(wires.flatMap(w=>w.slice(1,8).map(p=>[p,[p[0],p[1],p[2]-.05]])),glow?'#ffe3a0':tone('#e9e4d2'),.42);
  return art+grove([[2.4,37,1.15],[59,37,1.15],[65,35.6,1.1],[63.6,41,1.2],[58,42,1.05]],tone,'#4d7f48')+lamps([[1.6,33.4],[30,33.4],[55,33.4]],tone,glow,3.6);
 }},
 // The Domain: streets of shops under offices and homes, a stone sign with its
 // blue fin, and a lawn in the middle.
 thedomain:{lot:[70,54],ground:'#b9b3a4',scale:1.6,draw({form,tone,glow,lit}){
  const dark=glow?'#ffdc98':lit?tone('#46555c'):tone('#64808a'),pale=glow?'#f3cf8c':lit?tone('#4d5f68'):tone('#86a9b2');
  const cabY=(x,y,c)=>[...cube(x,y,1.15,2.6,.2,.65,c),...cube(x+.08,y+.6,1,1.4,.85,.5,'#2f3b40',c)];
  const box=(x,y,w,d,h,c,roof,opt)=>panes([shade(x+w,y,d,h,70)],shadow)+form(cube(x,y,w,d,0,h,c,roof))+(opt?glaze(x,y,w,d,3.6,h-4.2,dark,opt):'');
  const shops=(x,y,w,d,c)=>{const n=Math.round(w/3.4),m=Math.round(d/3.4);return panes([...grid(front(y+d+.05),x+.3,.2,w-.6,2.6,n,1,.86,.95),...grid(right(x+w+.05),y+.3,.2,d-.6,2.6,m,1,.86,.95)],glow?'#ffe3a6':tone('#56727c'))+form([...Array.from({length:n},(_,i)=>{const a=x+.5+i*(w-.6)/n,b=a+(w-.6)/n-.5;return [[[a,y+d,3.5],[b,y+d,3.5],[b,y+d+1.1,2.9],[a,y+d+1.1,2.9]],c[i%c.length],[0,.5,1]]}),...Array.from({length:m},(_,i)=>{const a=y+.5+i*(d-.6)/m,b=a+(d-.6)/m-.5;return [[[x+w,a,3.5],[x+w,b,3.5],[x+w+1.1,b,2.9],[x+w+1.1,a,2.9]],c[(i+1)%c.length],[.5,0,1]]})])};
  // Streets on both sides of the lawn.
  let art=paint(slab(0,17.6,70,7),tone('#66696c'))+paint(slab(45.4,0,6.6,54),tone('#66696c'))+lines([...Array.from({length:9},(_,i)=>[[1+i*5,21.1,.05],[3.2+i*5,21.1,.05]]),...Array.from({length:3},(_,i)=>[[54+i*5,21.1,.05],[56.2+i*5,21.1,.05]]),...Array.from({length:10},(_,i)=>[[48.7,1+i*5.6,.05],[48.7,3.2+i*5.6,.05]]).filter((_,i)=>i!==3)],tone('#dcd6c4'),.14)+lines([0,1,2,3].flatMap(i=>[[[46.2+i*1.7,25.3,.05],[46.2+i*1.7,27.2,.05]],[[43,18.5+i*1.7,.05],[44.9,18.5+i*1.7,.05]]]),tone('#e2dece'),.5);
  // The glass office tower with its shifted middle, and its neighbors.
  const tower=()=>{const x=5,y=3,w=15,d=11;let a=panes([shade(x+w,y,d,14,70)],shadow)+form(cube(x,y,w,d,0,9,'#56636a','#8b9698'))+glaze(x,y,w,d,4,4.6,dark,{cols:9,side:6,rows:3,fill:.9,tall:.72});
   a+=form(cube(x,y,w,d,9,7,'#c2bfb2','#8b9698'))+lines([...Array.from({length:19},(_,i)=>[[x+.4+i*.79,y+d+.05,9.2],[x+.4+i*.79,y+d+.05,15.8]]),...Array.from({length:14},(_,i)=>[[x+w+.05,y+.4+i*.79,9.2],[x+w+.05,y+.4+i*.79,15.8]])],tone('#8f9a9b'),.24);
   a+=form(cube(x+.6,y,w-.6,d-.6,16,17,lit?'#5b7078':'#7fa1ab','#9aa6a7'))+panes([...grid(front(y+d-.57),x+.9,16.2,w-1.2,16.4,10,11,.86,.78),...grid(right(x+w+.03),y+.3,16.2,d-1.2,16.4,7,11,.86,.78)].filter((_,i)=>!glow||i%3),glow?'#f6d794':pale);return a+form(cube(x+4,y+3,6,4,33,1.6,'#a9b0ae'))};
  art+=tower()+shops(5,3,15,11,['#e3ddca','#4f7f88']);
  art+=box(23,3,20,11.6,12.6,'#cdbb98','#a39d8e',{cols:12,side:6,rows:3,fill:.5,tall:.62})+form(cube(22.8,2.8,20.4,12,12.6,.6,'#e3d9c0','#a39d8e'))+form(cube(28,5,5,4,13.2,1.4,'#b9b2a1'))+lines([6.5,9.3].map(z=>[[23,14.66,z],[43,14.66,z],[43.06,3,z]]),tone('#e3d9c0'),.3)+shops(23,3,20,11.6,['#a4574a','#e3ddca','#4f7f78']);
  art+=box(54,2.4,14,12.4,17,'#a87460','#948f84',{cols:8,side:7,rows:4,fill:.52,tall:.6})+form(cube(53.8,2.2,14.4,12.8,17,.6,'#dccfb4','#948f84'))+form(cube(58,5,5,4,17.6,1.5,'#b9b2a1'))+shops(54,2.4,14,12.4,['#4f7286','#e3ddca']);
  // The department store on the right, pale with a great arched window.
  const sx=54,sy=27,sw=14,sd=17,sh=10.4,F=front(sy+sd+.05),R=right(sx+sw+.05);
  const store=box(sx,sy,sw,sd,sh,'#ddd6c5','#aaa598')+form(cube(sx-.2,sy-.2,sw+.4,sd+.4,sh,.6,'#efe9da','#aaa598'))+lines([[F(sx,3.6),F(sx+sw,3.6)],[R(sy+sd,3.6),R(sy,3.6)]],tone('#c4bba6'),.3)+paint(arch(F,sx+3.6,.2,6.8,9.2,14),tone('#efe9da'))+panes([arch(front(sy+sd+.08),sx+4.3,.2,5.4,8.2,14)],glow?'#ffe3a6':tone('#5f8d99'))+lines([...[1,2,3].map(i=>[[sx+4.3+i*1.35,sy+sd+.1,.2],[sx+4.3+i*1.35,sy+sd+.1,7.6]]),...[2.6,5].map(z=>[[sx+4.3,sy+sd+.1,z],[sx+9.7,sy+sd+.1,z]])],tone('#efe9da'),.18)+panes([0,1,2,3].map(i=>patch(R,sy+1.6+i*4,4.6,2.2,4)),tone('#cbc3b0'));
  art+=form([...cab(8,18.6,'#a4574a'),...cab(27,18.6,'#e6e4dc'),...cab(58,18.6,'#4f7286'),...cab(17,22.4,'#c79a48'),...cab(35,22.4,'#5f7d63')]);
  // The lawn with its stage of lights, trees, chairs and a cafe.
  art+=paint(slab(4,28,38,20,.03),tone('#cdc4ae'))+paint(bend([[8,31],[23,29.8],[37,31],[39,38],[36,45],[23,46.4],[9,45],[6.6,38]],.05),tone('#86a65c'));
  art+=grove([[3,26.4,.95],[11,26.2,1],[19,26.4,.95],[27,26.2,1],[35,26.4,.95],[42,26.4,.95]],tone,'#5f8f52');
  const kiosk=(x,y)=>panes([shade(x+6,y,4,4)],shadow)+form(cube(x,y,6,4,0,3.2,'#5b6a70'))+glaze(x,y,6,4,.4,2.3,glow?'#ffe3a6':pale,{cols:4,side:3,fill:.86,tall:1})+form(cube(x-.9,y-.6,7.8,5.6,3.2,.4,'#a87a52','#8a6242'));
  art+=kiosk(9,31.4);
  const chairs=[[26,33],[29.4,34.6],[33,33.4],[31,38],[26.6,38.6],[21.4,36]];
  art+=form(chairs.flatMap(([x,y],i)=>[...cube(x,y,1.1,1,.3,.25,['#c2664f','#d3a24f','#4f8f94'][i%3]),...cube(x,y-.1,1.1,.2,.3,1.3,['#c2664f','#d3a24f','#4f8f94'][i%3])]));
  art+=people([[13,37,'#a4574a'],[15.4,38.4,'#4f7286'],[19,41,'#c79a48'],[24,41.6,'#d9d4c8'],[34.6,40,'#5f7d63'],[36,36.4,'#8b86b5'],[6,15.8,'#a4574a'],[13,16.2,'#4f7286'],[25,16.4,'#c79a48'],[31,16,'#d9d4c8'],[38,16.5,'#5f7d63'],[56,16.4,'#a4574a'],[63,16.2,'#c79a48'],[43.6,30,'#4f7286'],[43.8,37,'#a4574a']],tone,glow);
  const posts=[[6,29],[23,28.6],[40,29],[40,47],[23,47.4],[6,47]],mid=[23,38],wires=posts.map(([x,y])=>Array.from({length:9},(_,i)=>[x+(mid[0]-x)*i/8,y+(mid[1]-y)*i/8,5+2*i/8-1.1*Math.sin(pi*i/8)]));
  art+=lines([...posts.map(([x,y])=>[[x,y,0],[x,y,5]]),[[...mid,0],[...mid,7]]],tone('#4b5357'),.24)+lines(wires,tone('#4b5357'),.08)+lines(wires.flatMap(w=>w.slice(1,8).map(p=>[p,[p[0],p[1],p[2]-.05]])),glow?'#ffe3a0':tone('#e9e4d2'),.4);
  art+=form([...cabY(46,8,'#d9d4c8'),...cabY(50,33,'#a4574a'),...cabY(46,42,'#4f7286')])+store;
  // The sign at the entrance: limestone, a blue fin and the name going down.
  art+=form(cube(28,49.4,13,2.4,0,.7,'#b8a988'))+form(cube(36.6,50,.7,1.6,.7,13,glow?'!#4fa3b0':'#4a9aa8'))+form(cube(31.6,49.8,4.6,1.8,.7,10.8,'#cbb890','#ddd0b2'))+lines([2.6,4.4,6.2,8,9.8].map(z=>[[31.7,51.64,z],[36.1,51.64,z]]),tone('#b09c74'),.12)+[...'DOMAIN'].map((c,i)=>onSign(c,33.5,51.68,9.5-i*1.62,.9,.5,glow?'#fff0c2':tone('#3f4a50'),.3)).join('');
  art+=people([[58,46,'#c79a48'],[62,47.4,'#a4574a'],[66,46.2,'#4f7286'],[53,47,'#d9d4c8'],[20,49.6,'#a4574a']],tone,glow);
  return art+grove([[3,50,1.1],[9,51.6,1.15],[16,51,1.1],[24,51.6,1.1],[43,47,1],[43,52,1.05],[53.4,51.4,1.05],[59,51.6,1.1],[65,51,1.1]],tone,'#5f8f52')+lamps([[2,49],[44,28.8],[53,44.8]],tone,glow,3);
 }},
 // Mount Bonnell: limestone steps up to a stone shelter on the cliff, high over
 // Lake Austin and the houses on its banks.
 mountbonnell:{lot:[62,48],ground:'#3c6f72',scale:1.6,draw({form,tone,glow,rock}){
  const stone='#cbbd9c',top=(list,z)=>lift(grove(list,tone,'#4d7c46'),z),colors=['#cbbd9c','#bfae8a','#d4c8aa'];
  let art=crests([[47,4,3],[53,8,2.6],[46,13,3],[50,20,3],[45,27,2.6],[52,32,3],[46,38,3],[51,43,2.6],[54,26,2.4]],tone('#8fb5b3'));
  // The lake at the foot, and the far bank with a house and a dock.
  const foot=[[0,0],[40,0],[43.6,8],[42.4,18],[44.6,28],[42.6,38],[44,48],[0,48]];
  art+=paint(foot.map(([x,y])=>[x?x+1.2:0,y,.02]),tone('#6f9a92'))+paint(foot.map(p=>[...p,.03]),tone('#7d985a'));
  art+=paint([[62,2,.02],[57.6,4,.02],[56.4,11,.02],[57.8,17.6,.02],[62,19,.02]],tone('#6f9a92'))+paint([[62,3,.03],[58.6,5,.03],[57.6,11,.03],[58.8,16.6,.03],[62,17.8,.03]],tone('#7d985a'));
  art+=form([...cube(54.4,11.4,3.6,1,.2,.3,'#b49a74')]);
  // The mountain in two steps: the high cliff behind, a shoulder in front.
  art+=paint([[40,3,.05],[46.6,1,.05],[49,12,.05],[46.6,25,.05],[40,28,.05]],shadow);
  const H=17,S=10.4;
  art+=rock([[0,0],[36,0],[40.6,7],[39.4,16],[40.6,23],[36,27.4],[0,27.4]],[[0,0,H],[33,0,H-.4],[37,7,H-.7],[35.6,15.4,H-1.1],[36.4,21.6,H-1.5],[32.6,25,H-1.7],[0,25,H-.8]],colors,{step:2.3,seam:'#a08c68',width:.15});
  art+=paint([[0,0,H+.05],[32,0,H-.35],[35.6,7,H-.6],[34.2,15,H-1],[34.8,21,H-1.4],[31.8,24,H-1.6],[0,24,H-.75]],tone('#8a9d62'))+paint([[12,24,H-1.1],[12.6,15,H-.9],[20,9.4,H-.6],[31,6,H-.5],[34.4,8,H-.6],[33.4,15,H-1],[33.8,20.6,H-1.35],[31,23.4,H-1.55],[17.6,24,H-1.2]],tone('#d8cbab'));
  // Cedars on the back of the top.
  art+=top([[3,3,1.15],[9,2.4,1.1],[15,3,1.15],[21.4,2.2,1.1],[27.6,2.4,1],[3.6,9,1.15],[9.6,8.6,1.1]],H-.5);
  // The shelter: stone pillars, a beam and an open wooden roof.
  const sx=18,sy=11,z=H-1,pillar=(x,y)=>form(cube(x,y,1.3,1.3,z,4.6,stone,'#ddd0b2'));
  art+=paint([[sx,sy+5.6,z+.05],[sx+10,sy+5.6,z+.05],[sx+12,sy+4.2,z+.05],[sx+12,sy-1,z+.05],[sx+2,sy-1,z+.05]],shadow)+form(cube(sx-.4,sy-.4,10.8,6.8,z-.3,.4,'#c4b795','#d3c6a4'))+pillar(sx,sy)+pillar(sx+4.3,sy)+pillar(sx+8.6,sy)+form(cube(sx+2,sy+1.8,6,1,z+.1,.7,'#b8a988'))+pillar(sx,sy+4.6)+pillar(sx+4.3,sy+4.6)+pillar(sx+8.6,sy+4.6)+form([...cube(sx-.8,sy+.2,11.6,.7,z+4.6,.6,'#7a5639'),...cube(sx-.8,sy+4.9,11.6,.7,z+4.6,.6,'#7a5639')])+form(Array.from({length:10},(_,i)=>cube(sx-.5+i*1.18,sy-1,.62,8,z+5.2,.5,'#8f6845','#a87f58')).flat());
  // A low wall along the edge, with people looking out.
  const edge=[[33.4,2],[35.2,7,H-.55],[33.8,15,H-1],[34.3,20.6,H-1.35],[31.2,23.4,H-1.55]].map(([x,y,h=H-.35])=>[x,y,h]);
  art+=line(edge.map(([x,y,h])=>[x,y,h+.35]),tone('#a59672'),1)+line(edge.map(([x,y,h])=>[x,y,h+.7]),tone('#ddd0b2'),.55);
  art+=people([[31.6,8,'#a4574a',H-.6],[32.6,10,'#4f7286',H-.7],[31.8,16,'#c79a48',H-1],[32,18,'#d9d4c8',H-1.1],[29,21.6,'#5f7d63',H-1.4],[15.4,18.6,'#8b86b5',H-1],[24,20.4,'#a4574a',H-1.2]],tone,glow);
  // The shoulder in front, where the steps come up from the road.
  art+=rock([[0,24.6],[30,24.6],[33.4,30],[31,36.6],[24.6,40],[0,40]],[[0,25,S],[27,25,S-.3],[30,30,S-.6],[28,35,S-1],[22.6,37.6,S-1.3],[0,37.6,S-.7]],colors,{step:2.2,seam:'#a08c68',width:.15})+paint([[0,25,S+.05],[26.2,25,S-.25],[29,30,S-.55],[27.2,34.4,S-.95],[22.2,36.8,S-1.25],[0,36.8,S-.65]],tone('#8a9d62'));
  // Two flights of steps, with a landing on the shoulder.
  const flight=(x,w,y0,z0,y1,z1,n)=>form(Array.from({length:n},(_,i)=>{const a=y0+(y1-y0)*(n-1-i)/n,h=z0+(z1-z0)*(n-i)/n,d=(y0-y1)/n;return cube(x,a,w,d+.03,Math.max(0,z0-.2),h-z0+.2,'#cfc2a0','#e6dcc2')}).flat());
  const wallS=(x,y0,z0,y1,z1)=>form([[[[x,y0,z0-.3],[x+.8,y0,z0-.3],[x+.8,y0,z0+1],[x,y0,z0+1]],'#bfae8a',[0,1,0]],[[[x,y0,z0+1],[x+.8,y0,z0+1],[x+.8,y1,z1+1],[x,y1,z1+1]],'#ddd0b2',[0,.5,.8]],[[[x+.8,y0,z0-.3],[x+.8,y1,z0-.3],[x+.8,y1,z1+1],[x+.8,y0,z0+1]],'#b8a780',[1,0,0]]]);
  art+=paint([[13.4,25.2,S+.08],[20,25.2,S+.02],[20,36.6,S-.9],[13.4,36.6,S-.8]],tone('#d8cbab'));
  const fl=(x,y0,z0,y1,z1,n)=>wallS(x-.8,y0,z0,y1,z1)+flight(x,4.8,y0,z0,y1,z1,n)+wallS(x+4.8,y0,z0,y1,z1);
  art+=fl(14.2,29.6,S-.3,23.6,H-1.1,11);
  art+=people([[16.4,26.4,'#a4574a',14],[22.6,29,'#4f7286',S-.3],[24.6,31.4,'#c79a48',S-.6]],tone,glow)+top([[3,27.4,1.1],[8.6,27.6,1.15],[3.4,33,1.1],[9,33.4,1],[25.4,27.2,.9]],S-.4);
  art+=fl(14.2,43.6,0,36.4,S-.9,15);
  art+=people([[17,39.6,'#d9d4c8',5.4],[15.6,42,'#4f7286',2]],tone,glow);
  // The road below with cars, the marker stone and more trees.
  art+=paint([[0,44.6,.06],[40.6,44.6,.06],[41.4,48,.06],[0,48,.06]],tone('#6d7071'))+lines(Array.from({length:8},(_,i)=>[[1+i*5,46.3,.08],[3.4+i*5,46.3,.08]]),tone('#d9c58a'),.14)+form([...cab(4,44.9,'#a4574a'),...cab(28,44.9,'#4f7286'),...cab(33.4,46.6,'#e6e4dc')]);
  art+=form(cube(22.4,41.6,2.2,.8,0,1.9,stone,'#ddd0b2'))+paint(patch(front(42.44),22.8,.5,1.4,1),tone('#3f4a50'));
  art+=grove([[3,42.4,1],[8.6,42.6,1.05],[28.6,41.4,1.1],[34,38,1.15],[38.6,34,1.1],[38,41,1.1],[40.6,29,1]],tone,'#4d7c46');
  // The house across the water and two boats.
  art+=grove([[60.4,5.6,.9]],tone,'#4d7c46')+form(cube(58.8,8.4,3,4.4,0,2.3,'#d9ccb0'))+form([[[[58.4,13.2,2.3],[62,13.2,2.3],[62,10.6,3.9],[58.4,10.6,3.9]],'#8a5a44',[0,.5,.8]],[[[58.4,8,2.3],[62,8,2.3],[62,10.6,3.9],[58.4,10.6,3.9]],'#7a4e3b',[0,-.5,.8]]])+panes([patch(front(12.84),59.3,.5,.9,1.2),patch(front(12.84),60.8,.5,.9,1.2)],glow?'#ffdc98':tone('#5d6b70'))+grove([[60.2,15.4,.85]],tone,'#4d7c46');
  const hull=(x,y,c)=>panes([[[x-1.8,y+.9,.04],[x+2.6,y+.9,.04],[x+2.8,y-.6,.04],[x-1.4,y-.6,.04]]],shadow)+form(prism([[x-1.8,y-.6],[x+1.2,y-.6],[x+2.4,y],[x+1.2,y+.6],[x-1.8,y+.6]],.1,.7,c,'#efece2'))+form(cube(x-.6,y-.4,1.2,.8,.8,.5,'#5b6a70'));
  return art+lines([[[51,23.6,.04],[45.4,25,.04]],[[51,23.6,.04],[46,22.4,.04]]],tone('#bcd4d2'),.24)+hull(52.8,23.5,'#e8e6dd')+hull(50,37,'#a4574a');
 }},
 // Circuit of the Americas: the red tower over the track, painted run-offs in
 // red, white and blue, the main stand and the amphitheater's stage.
 cota:{lot:[82,62],ground:'#93a567',scale:1.55,flood:true,beams:[[61,11.4,13.9],[70,11.4,13.9]],draw({form,tone,glow,lit,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),red='#b8473c',shirts=['#a4574a','#4f7286','#d9d4c8','#c79a48','#5f7d63','#8b86b5'],dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#5d6b70');
  const track=bend([[6,53],[24,53],[50,53],[70,53],[75.4,48],[73,41],[65,38],[58,42],[50,40],[45,33],[36,31],[29,35],[21,33],[17,25],[9,24],[5,31],[4.6,43]],.06,7),loop=[...track,track[0]];
  const offset=by=>track.map(([x,y],i)=>{const [a,b]=track[(i+track.length-2)%track.length],[c,d]=track[(i+2)%track.length],l=Math.hypot(c-a,d-b);return [x+(d-b)/l*by,y-(c-a)/l*by,.05]});
  let art=panes([slab(0,0,82,20,.02)],tone('#a9a796'));
  // Painted run-offs at the corners: bands of red, white and blue.
  for(const [from,n,side,s] of [[20,19,-1,.72],[48,13,1,1],[67,9,-1,1],[78,10,1,1],[91,15,-1,.9]])for(const [by,w,c] of [[5.3,1.5,'#4a6088'],[4,1.5,'#e4e0d4'],[2.5,2.2,red]])art+=line(offset(side*by*s).slice(from,from+n),tone(c),w*s);
  // The track, its edges and the curbs in the bends.
  art+=line(loop,tone('#d9d6cb'),3.9)+line(loop,tone('#5a5e61'),3.5);
  const curb=(from,n,by)=>{const e=offset(by).slice(from,from+n);return line(e,tone('#e4e0d4'),.5)+lines(e.slice(1).map((p,i)=>i%2?null:[e[i],p]).filter(Boolean),tone(red),.5)};
  art+=curb(20,19,1.5)+curb(48,13,-1.5)+curb(67,9,1.5)+curb(78,10,-1.5)+curb(91,15,1.5);
  // Start line, grid boxes and the racing cars.
  art+=panes(Array.from({length:12},(_,i)=>{const r=i%2;return slab(33+r*.45,51.35+(i>>1)*.55+r*.0,.45,.28,.09)}).concat(Array.from({length:6},(_,i)=>slab(33+.45*((i+1)%2),51.62+i*.55,.45,.28,.09))),tone('#efece2'))+lines(Array.from({length:8},(_,i)=>[[31-i*3,51.9+(i%2)*1.7,.09],[31-i*3,52.7+(i%2)*1.7,.09]]),tone('#dcd9cd'),.14);
  const racer=(x,y,a,c)=>{const C=Math.cos(a),S=Math.sin(a),P=(u,v,z)=>[x+u*C-v*S,y+u*S+v*C,z];return paint([P(-1.7,-.8,.08),P(1.9,-.8,.08),P(1.9,.9,.08),P(-1.7,.9,.08)],'#05090b44')+lines([[P(-1.1,-.62,.35),P(-1.1,-.6,.35)],[P(1,-.58,.3),P(1,-.56,.3)],[P(-1.1,.62,.35),P(-1.1,.6,.35)],[P(1,.58,.3),P(1,.56,.3)]],tone('#23292b'),.62)+paint([P(-1.5,-.34,.5),P(.2,-.42,.5),P(1.7,-.12,.35),P(1.7,.12,.35),P(.2,.42,.5),P(-1.5,.34,.5)],on(c))+lines([[P(1.6,-.66,.3),P(1.6,.66,.3)],[P(-1.55,-.6,.95),P(-1.55,.6,.95)]],on(c),.3)+line([P(-.1,0,.7),P(-.06,0,.7)],tone('#2b3236'),.42)};
  const at=(i,c)=>{const [x,y]=track[i],[a,b]=track[(i+1)%track.length];return racer(x,y,Math.atan2(b-y,a-x),c)};
  // The stage of the amphitheater and its bowl of seats behind the tower.
  const sx=57,sy=2.6;
  art+=panes([shade(sx+17,sy,9,12,82)],shadow)+form(cube(sx,sy,17,8,0,1.6,'#3d4549','#5b5148'))+form(cube(sx+1,sy+.3,15,.5,1.6,9,playing?glow?'!#8a4b6a':'#8a4b6a':'#48555b'))+lines([[sx+.5,sy+.4],[sx+16.5,sy+.4],[sx+.5,sy+7.5],[sx+16.5,sy+7.5]].map(([a,b])=>[[a,b,1.6],[a,b,11.6]]),tone('#9aa3a2'),.6)+form(cube(sx-2.3,sy+5.4,1.9,2,0,8,'#2f3639'))+form(cube(sx+17.4,sy+5.4,1.9,2,0,8,'#2f3639'))+form(cube(sx-1,sy-.4,19,9.4,11.6,1.5,'#b8473c','#8d3a33'))+lines(Array.from({length:9},(_,i)=>[[sx+.5+i*2,sy+9.05,11.4],[sx+.5+i*2,sy+9.05,11.35]]),glow?'#fff3cf':tone('#dfe6e4'),.6);
  for(const a of [61,70])art+=form(cube(a-2.2,11,4.4,.4,13.1,1.5,'#4b5256'))+panes(grid(front(11.43),a-2.05,13.2,4.1,1.3,4,2,.76,.74),glow?'#fffbe0':tone('#dfe6e4'));
  if(playing)art+=people([[sx+5,sy+5,'#d9d4c8',1.6],[sx+8.6,sy+6,'#c79a48',1.6],[sx+12,sy+5.2,'#4f7286',1.6]],tone,glow);
  art+=paint(slab(54,13,24,10,.03),tone('#86a65c'));
  const seats=[];for(let r=0;r<4;r++)seats.push(...cube(54.6+r*.2,15+r*2.3,23,1.6,0,.5+r*.34,'#7f8a8c',r%2?'#b65f4c':'#a8554a'));
  art+=form(seats);
  if(playing)art+=people(inOrder(Array.from({length:90},(_,i)=>{const r=i%4;return [55.4+dice(i+3)*21.6,15.8+r*2.3,shirts[i%6],.5+r*.34]})),tone,glow);
  art+=grove([[3,2.6,1.1],[10,2.4,1.15],[17,2.6,1.1],[24,2.4,1.1],[31,3,1.15],[48,3.4,1.15],[51.6,7.4,1.05]],tone,'#5f8f52');
  // The tower: a red stair core, a deck near the top, and a veil of tubes that
  // sweeps down from it.
  const tx=38,ty=14,Z=33,core=on(red);
  art+=panes([shade(tx+3,ty-3,6,16,82)],shadow)+form(cube(tx-7,ty-4,16,9,0,.4,'#c9c1ad'));
  const veil=Array.from({length:15},(_,i)=>{const u=(i-7)/7,x=tx+u*1.9;return Array.from({length:12},(_,k)=>{const t=k/11;return [x+u*5.2*(1-t)**2.4,ty-2.2-4.8*(1-t)**2.6,.4+(Z-1)*t]})});
  art+=lines(veil,tone('#8d3a33',glow?1.5:1),.42)+lines(veil,core,.26);
  art+=form(cube(tx-1.1,ty-1.1,2.2,2.2,.4,Z-3,'#8b9698','#8b9698'))+lines(Array.from({length:15},(_,i)=>{const z=.6+i*2;return [[tx-1.7,ty+1.5,z],[tx+1.7,ty+1.5,z+1],[tx+1.7,ty-1.5,z+1.02],[tx+1.7,ty+1.5,z+1],[tx-1.7,ty+1.5,z+2]]}),tone('#dfe3de'),.28)+lines([[-1.8,1.6],[1.8,1.6],[1.8,-1.6]].map(([a,b])=>[[tx+a,ty+b,.4],[tx+a,ty+b,Z]]),core,.5);
  art+=form(cube(tx-3,ty-2.8,6,6,Z-3.4,.6,red))+panes([patch(front(ty+3.23),tx-2.9,Z-2.7,5.8,1.5),patch(right(tx+3.03),ty-2.7,Z-2.7,5.8,1.5)],glow?'#ffe3a6':tone('#7fa1ab'))+people([[tx-1.6,ty+2.4,'#d9d4c8',Z-2.7],[tx+1,ty+2.5,'#4f7286',Z-2.7]],tone,glow)+lines([[[tx-3,ty+3.2,Z-1.5],[tx+3,ty+3.2,Z-1.5],[tx+3,ty-2.8,Z-1.5]]],core,.34);
  // The canopy of tubes folds over the deck.
  art+=lines(Array.from({length:13},(_,i)=>{const x=tx-3+i*.5;return [[x,ty-2.9,Z-.4],[x,ty-2,Z+2.4],[x,ty+.4,Z+3.5],[x,ty+3.3,Z+2.7]]}),tone('#8d3a33',glow?1.5:1),.44)+lines(Array.from({length:13},(_,i)=>{const x=tx-3+i*.5;return [[x,ty-2.9,Z-.4],[x,ty-2,Z+2.4],[x,ty+.4,Z+3.5],[x,ty+3.3,Z+2.7]]}),core,.28)+lines([[tx-3,ty+3.2],[tx+3,ty+3.2],[tx+3,ty-2.8]].map(([a,b])=>[[a,b,Z-3],[a,b,Z+2.7]]),core,.4);
  // Paddock garages on the left and a small team tent row.
  art+=panes([shade(29,6,6,5,82)],shadow)+form(cube(3,6,26,6,0,4.6,'#d6d0c0','#a8a698'))+form(cube(2.6,5.6,26.8,7,4.6,.6,red,'#b9b7aa'))+panes(grid(front(12.05),3.4,.2,25.2,3,10,1,.8,.95),glow?'#ffe3a6':tone('#49555b'))+lines([[[3,12.06,3.5],[29,12.06,3.5]]],tone('#4a6088'),.5)+panes(grid(right(29.05),6.4,1,5.2,2.2,3,1,.6,.9),dark);
  art+=grove([[3,17.6,1.05],[12,37,1.15],[18,42,1.1],[27.4,46,1.1],[36,40.4,1.1],[12,45.6,1.05],[42,47.4,1.05],[61,47,1.1],[67,45,1.05],[54,33,1.1],[62,31.4,1.15],[70,32.4,1.1],[78,31,1.1],[79.4,24,1.05]],tone,'#5f8f52');
  art+=at(93,'#c79a48')+at(101,'#4f7286')+at(30,'#5f7d63')+at(50,'#b8473c')+at(4,'#4f7286')+at(8,'#b8473c')+at(12,'#e0dccf');
  // A bridge of advertising over the straight, then the main stand from behind.
  art+=form([...cube(30.6,49.8,1,1,0,6,'#8b9698'),...cube(30.5,49.8,1.2,7.2,5.2,1.7,red,'#8d3a33'),...cube(30.6,56,1,1,0,5.2,'#8b9698')]);
  const gx=38,gw=34,gy=56.6;
  art+=form(Array.from({length:17},(_,i)=>[[[gx+i*2,gy,1],[gx+i*2+2,gy,1],[gx+i*2+2,gy+3.9,5],[gx+i*2,gy+3.9,5]],i%4?'#8f9b9c':'#c4c1b2',[0,-.75,.65]]))+people(inOrder(Array.from({length:46},(_,i)=>{const r=i%4;return [gx+.8+dice(i+60)*(gw-1.6),gy+.5+r*.95,shirts[i%6],1.5+r*.97]})),tone,glow)+form([[[[gx+gw,gy,0],[gx+gw,gy+3.9,0],[gx+gw,gy+3.9,5],[gx+gw,gy,1]],'#8b9698',[1,0,0]]])+form(cube(gx,gy+3.9,gw,.8,0,5.6,'#a7aca6','#c9cbc3'))+lines(Array.from({length:12},(_,i)=>[[gx+.6+i*2.98,gy+4.75,0],[gx+.6+i*2.98,gy+4.75,5.5]]),tone('#7f898a'),.3)+onSign('CIRCUIT OF THE AMERICAS',gx+4.2,gy+4.78,2.5,.74,.72,on('#f1ead8'),.34);
  return art+people([[8,59,'#a4574a'],[14,60,'#4f7286'],[20,58.8,'#c79a48'],[27,60,'#d9d4c8'],[33,59,'#5f7d63'],[34,18.6,'#a4574a'],[42,19,'#4f7286'],[30.6,16,'#c79a48'],[49,17,'#d9d4c8'],[75,58.6,'#a4574a']],tone,glow)+grove([[4,57.6,1],[78.6,56,1.1]],tone,'#5f8f52');
 }},
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
