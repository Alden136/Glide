// The places of Pueblo.
addSights(({solid,paint,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,grove,word})=>{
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
 // Union Depot: red sandstone from 1889 with round arches, steep roofs and the
 // clock tower, with a passenger train on the tracks behind it.
 uniondepot:{lot:[66,46],ground:'#a59c8a',scale:1.6,draw({form,tone,glow,lit}){
  const wall='#a9604a',pale='#c68068',dark2='#8a4b3a',roof='#6d5a55',glass=glow?'#ffdc98':lit?tone('#4b4546'):tone('#4f5a5e');
  // Two tracks and the platform behind.
  let art=paint(slab(0,1,66,9),tone('#83796c'))+lines(Array.from({length:33},(_,i)=>[2.6,6.6].map(y=>[[1+i*2,y-.3,.04],[1+i*2,y+2.3,.04]])).flat(),tone('#5d4a3c'),.34)+lines([2.8,4.6,6.8,8.6].map(y=>[[0,y,.16],[66,y,.16]]),tone('#c9c6bd'),.16)+form(cube(3,10.4,60,2.6,0,.6,'#b9ae9a','#cbc1ad'));
  // A silver train with a yellow stripe.
  const coach=(x,w,c='#c9ccc8')=>form([...cube(x,2.3,w,2.5,.7,2.9,c,'#e2e3de')])+panes(Array.from({length:Math.floor(w/1.5)-1},(_,i)=>patch(front(4.84),x+1+i*1.5,2,1,.8)),glass)+lines([[[x+.2,4.86,1.5],[x+w-.2,4.86,1.5]]],tone('#d0a040'),.26);
  art+=panes([[[6,4.6,.05],[62,4.6,.05],[63.4,2.6,.05],[7,2.4,.05]]],shadow)+coach(5,13)+coach(18.5,13)+coach(32,13)+form([...cube(45.6,2.3,10,2.5,.7,3.2,'#b9792f','#3a3a3c'),...cube(55.6,2.5,2.2,2.1,.7,1.7,'#b9792f','#8f9a9c')])+panes([patch(front(4.84),52.6,2.4,2.4,1)],glass);
  const row=(put,a,z,w,h,n,round)=>{const each=w/n;return Array.from({length:n},(_,i)=>(round?arch:patch)(put,a+(i+.2)*each,z,each*.6,h))};
  const rim=(x,y,w,d,z,h=.45,c=pale)=>form(cube(x-.25,y-.25,w+.5,d+.5,z,h,c));
  const courses=(x,y,w,d,h)=>lines(Array.from({length:Math.floor(h/1.3)},(_,k)=>1+k*1.3).flatMap(z=>[[[x,y+d+.02,z],[x+w,y+d+.02,z]],[[x+w+.02,y,z],[x+w+.02,y+d,z]]]),tone(dark2,.95),.09);
  // A band around a wall that goes on above it: only its edges show.
  const belt=(x,y,w,d,z,h=.5,o=.35)=>{const X=x+w+o,Y=y+d+o;return paint([[x-o,Y,z],[X,Y,z],[X,Y,z+h],[x-o,Y,z+h]],tone(pale,.88))+paint([[X,y-o,z],[X,Y,z],[X,Y,z+h],[X,y-o,z+h]],tone(pale,.62))+paint([[x-o,y+d,z+h],[x+w,y+d,z+h],[x+w,y-o,z+h],[X,y-o,z+h],[X,Y,z+h],[x-o,Y,z+h]],tone(pale))};
  // The long wing on each side.
  const wing=(x,w)=>panes([shade(x+w,15,11,4,66)],shadow)+form(cube(x,15,w,11,0,7.6,wall))+courses(x,15,w,11,7.6)+form(cube(x-.15,14.85,w+.3,11.3,0,1,dark2))+
   panes([...row(front(26.04),x+.6,1.2,w-1.2,3.3,Math.round(w/2.3),true),...row(front(26.04),x+.6,5.4,w-1.2,1.5,Math.round(w/1.7)),...row(right(x+w+.04),15.6,1.2,9.8,3.3,4,true),...row(right(x+w+.04),15.6,5.4,9.8,1.5,6)],glass)+rim(x,15,w,11,7.4)+
   form(pitched(flat,x-.5,26.5,w+1,12,7.85,4.6,roof,roof,{hip:4}));
  const dormer=(x,y=24.2)=>form([...cube(x,y-2.2,2,2.2,8.6,1.7,wall)])+panes([patch(front(y+.03),x+.45,8.9,1.1,1.1)],glass)+form(pitched(flat,x-.2,y+.2,2.4,2.8,10.3,1.1,roof,wall,{across:true}));
  art+=wing(5,20)+dormer(8.4)+dormer(13.6)+dormer(18.8)+wing(41,20)+dormer(44)+dormer(49.2)+dormer(54.4);
  // The middle block, three floors with gables.
  art+=panes([shade(44,13,15,5,66).map(([a,b])=>[a,b,.04])],shadow)+form(cube(23,13,21,15,0,11.4,wall))+courses(23,13,21,15,11.4)+form(cube(22.85,12.85,21.3,15.3,0,1,dark2))+
   panes([...row(front(28.04),23.6,1.2,6.4,4.2,2,true),...row(front(28.04),37,1.2,6.4,4.2,2,true),...row(front(28.04),23.6,6.2,6.4,1.7,4),...row(front(28.04),37,6.2,6.4,1.7,4),...row(front(28.04),23.6,8.7,6.4,1.8,4,true),...row(front(28.04),37,8.7,6.4,1.8,4,true),...row(right(44.04),13.8,1.2,13.4,4.2,4,true),...row(right(44.04),13.8,6.2,13.4,1.7,7),...row(right(44.04),13.8,8.7,13.4,1.8,7,true)],glass)+rim(23,13,21,15,11.2,.5)+
   form(pitched(flat,22.5,28.5,22,16,11.7,6.4,roof,roof,{hip:5.5}));
  const gableEnd=x=>form([[[[x,28.06,11.6],[x+5,28.06,11.6],[x+5,28.06,13],[x+2.5,28.06,16],[x,28.06,13]],wall,[0,1,0]],[[[x+5,28.06,13],[x+2.5,28.06,16],[x+2.5,22.6,16],[x+5,25,13]],roof,[1,0,.6]],[[[x,28.06,13],[x+2.5,28.06,16],[x+2.5,22.6,16],[x,25,13]],roof,[-1,0,.6]]])+panes([arch(front(28.1),x+1.5,12,2,2.5)],glass)+lines([[[x-.1,28.1,12.9],[x+2.5,28.1,16.1],[x+5.1,28.1,12.9]]],tone(pale),.34);
  art+=gableEnd(23.4)+gableEnd(38.6);
  // The clock tower over the great arch of the door.
  const tx=29.6,ty=22.4,tw=7.8,F=front(ty+tw+.04),R=right(tx+tw+.04),up2=26.6;
  art+=form(cube(tx,ty,tw,tw,0,up2,wall))+lines(Array.from({length:19},(_,k)=>1.4+k*1.35).flatMap(z=>[[F(tx,z),F(tx+tw,z)],[R(ty,z),R(ty+tw,z)]]),tone(dark2,.95),.09)+form(cube(tx-.3,ty-.3,tw+.6,tw+.6,0,1,dark2));
  art+=paint(arch(F,tx+1.1,.9,5.6,5.8,14),tone(pale))+paint(arch(front(ty+tw+.06),tx+1.7,.9,4.4,5.1,14),tone('#5e3a30'))+panes([patch(front(ty+tw+.08),tx+2.2,1,1.5,2.6),patch(front(ty+tw+.08),tx+4.1,1,1.5,2.6),arch(front(ty+tw+.08),tx+2.3,3.9,3.2,1.7)],glass);
  art+=belt(tx,ty,tw,tw,7.6)+panes([...[0,1].map(i=>patch(F,tx+1.3+i*3,8.9,2.2,2)),...[0,1].map(i=>arch(F,tx+1.3+i*3,12,2.2,3.2)),...[0,1].map(i=>arch(R,ty+1.3+i*3,12,2.2,3.2))],glass)+belt(tx,ty,tw,tw,16.2)+panes([...[0,1,2].map(i=>patch(F,tx+1+i*2.1,17.1,1.5,1.4)),...[0,1,2].map(i=>patch(R,ty+1+i*2.1,17.1,1.5,1.4))],glass);
  const clock=(put,a,z,r)=>{const o=k=>Array.from({length:20},(_,i)=>put(a+r*k*Math.cos(pi*i/10),z+r*k*Math.sin(pi*i/10)));return paint(o(1.2),tone(pale))+paint(o(1),glow?'#fff3d2':tone('#f1ecdc'))+lines([[put(a,z),put(a,z+r*.74)],[put(a,z),put(a+r*.5,z-r*.16)]],tone('#3b3a38'),.24)};
  art+=belt(tx,ty,tw,tw,19.4)+clock(F,tx+tw/2,22.6,2)+clock(R,ty+tw/2,22.6,2)+belt(tx,ty,tw,tw,25.3,.4)+form(cube(tx-.5,ty-.5,tw+1,tw+1,26.4,.6,pale));
  // Corner turrets and the pointed roof.
  art+=form([...ring(tx+tw/2,ty+tw/2,[5.3,5.3],27,[.05,.05],36.4,roof,{n:4,from:pi/4,to:pi/4+2*pi})])+[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>form([...cube(tx-.5+a*(tw-.3),ty-.5+b*(tw-.3),1.3,1.3,26.8,1.9,wall,pale),...ring(tx+.15+a*(tw-.3),ty+.15+b*(tw-.3),[.95,.95],28.7,[.03,.03],31,roof,{n:4,from:pi/4,to:pi/4+2*pi})])).join('')+line([[tx+tw/2,ty+tw/2,36.2],[tx+tw/2,ty+tw/2,38.4]],tone('#c9b078'),.24);
  // Chimneys, the awning over the sidewalk, the plaza and its trees.
  art+=form([...cube(5,26,18,2.4,3.9,.35,'#5d6b60','#7c8a7d'),...cube(44.6,26,16.4,2.4,3.9,.35,'#5d6b60','#7c8a7d')])+lines([...[6,11,16,21.6].map(x=>[[x,28.2,0],[x,28.2,3.9]]),...[46,51,56,60.4].map(x=>[[x,28.2,0],[x,28.2,3.9]])],tone('#4d5850'),.28);
  art+=paint(slab(0,37.6,66,6.2,.03),tone('#5f6467'))+lines(Array.from({length:12},(_,i)=>[[1.4+i*5.6,40.7,.05],[4.2+i*5.6,40.7,.05]]),tone('#d9c58a'),.17)+paint(slab(27,30.4,13,7,.03),tone('#c9bda4'))+paint(oval(13,33,6.4,2.5,.03,20),tone('#7d985a'))+paint(oval(53,33,6.4,2.5,.03,20),tone('#7d985a'));
  art+=form([...cab(12,38.4,'#d9d4c8'),...cab(44,41.6,'#4f7286'),...cab(25,41.6,'#a4574a')])+grove([[8.6,33,1],[13.4,33.6,1.15],[18,32.6,.95],[48.6,33,1],[53.4,33.6,1.15],[58,32.6,.95]],tone,'#5f8f52');
  return art+people([[29,32.4,'#4f7286'],[31.4,34.6,'#d9d4c8'],[36.4,33,'#a4574a'],[38,35.4,'#c79a48'],[24,31.6,'#5f7d63'],[42.6,31.8,'#d9d4c8']],tone,glow)+lamps([[26,36.6],[41,36.6],[3,36.6],[63.4,36.6]],tone,glow,3.2);
 }},
 // The Historic Arkansas Riverwalk: a channel below street level with paths on
 // both banks, excursion boats, two bridges, fountains and brick warehouses.
 pbriverwalk:{lot:[74,54],ground:'#8c9a6a',scale:1.6,draw({form,tone,glow,shop,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),stone='#c9b692',pave='#d6c7a6',brick='#a8604a',water=tone('#3f7d86');
  // The channel, as its middle line and its half width.
  const mid=[[-2,27],[10,27],[19,29],[28,33],[38,34.6],[48,32],[57,27],[66,24.6],[76,24.6]],wide=5;
  const curve=off=>{const n=6,p=i=>mid[Math.max(0,Math.min(mid.length-1,i))],out=[];for(let i=0;i<mid.length-1;i++)for(let k=0;k<n;k++){const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];const at=q=>[0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*q+(2*a[m]-5*b[m]+4*c[m]-d[m])*q*q+(3*b[m]-a[m]-3*c[m]+d[m])*q**3));const u=at(t),v=at(t+.02),l=Math.hypot(v[0]-u[0],v[1]-u[1]);out.push([Math.max(0,Math.min(74,u[0]-(v[1]-u[1])/l*off)),u[1]+(v[0]-u[0])/l*off])}return [...out,[74,mid.at(-1)[1]+off]]};
  const strip=(a,b,z)=>[...curve(a),...curve(b).reverse()].map(p=>[...p,z]);
  // Streets and shops on the far side.
  let art=paint(slab(0,12.6,74,4.4,.03),tone('#5f6467'))+lines(Array.from({length:13},(_,i)=>[[1+i*5.8,14.8,.05],[4+i*5.8,14.8,.05]]),tone('#d9c58a'),.17)+paint(slab(0,10.8,74,1.8,.03),tone('#c9c0ac'));
  const at=(x,w,h,c,o)=>shop(flat,x,10.6,w,9,h,c,o);
  art+=at(1,9,9.4,brick,{floors:3,arched:true,awning:'#5d7f6a',trim:'#d8b79a'})+at(10.4,11,7.2,'#c69a6a',{floors:2,awning:'#a4574a'})+at(21.8,8.6,10.6,'#8f4f40',{floors:3,arched:true,trim:'#cfa88c'})+at(30.8,12,7.6,'#b8846a',{floors:2,awning:'#4f7286'})+at(43.2,9.6,12,brick,{floors:4,arched:true,trim:'#d8b79a',awning:'#c79a48'})+at(53.2,10,8,'#cbb48c',{floors:2,awning:'#5d7f6a'})+at(63.6,9.6,9.6,'#8f4f40',{floors:3,trim:'#cfa88c'});
  art+=form([...cab(8,13,'#d9d4c8'),...cab(33,15.3,'#4f7286'),...cab(55,13,'#a4574a')]);
  // Banks with steps, the paths and the water between them.
  art+=paint(strip(-9,-wide,.03),tone('#87a064'))+paint(strip(wide,9.4,.03),tone('#87a064'))+paint(strip(-7.7,-wide,.05),tone(pave))+paint(strip(wide,8,.05),tone(pave))+paint(strip(-wide-.5,wide+.5,.06),tone(stone))+paint(strip(-wide,wide,.07),water);
  art+=lines([-wide-1.6,-wide-2.6,wide+1.5,wide+2.6].map(o=>curve(o).map(p=>[...p,.08])),tone('#bda985'),.1)+lines([[6,25.4],[14,30],[22,28.4],[33,36.4],[41,32.6],[47,34.6],[55,25.4],[60,29],[68,22.6],[70.6,27]].map(([x,y])=>[[x,y,.09],[x+2.2,y,.09]]),tone('#86b3b6'),.16);
  // The wall along the far bank.
  const far=curve(-wide-3.1);
  art+=form(far.slice(1).map((p,i)=>[[[...far[i],0],[...p,0],[...p,1.5],[...far[i],1.5]],stone,[0,1,0]]))+lines([far.map(p=>[...p,1.55])],tone('#e0d2b2'),.4);
  // The water wall and its basin, where the lake opens.
  art+=form([...cube(33,20.4,11,2.6,0,3.4,'#b59d78','#8fb9bc'),...cube(31.4,20.2,1.6,3.2,0,4.4,brick,pave),...cube(44,20.2,1.6,3.2,0,4.4,brick,pave)])+panes([patch(front(23.05),33.2,.1,10.6,3.2)],on('#a9d3d8'))+lines(Array.from({length:14},(_,i)=>[[33.7+i*.75,23.08,.2],[33.7+i*.75,23.08,3.3]]),on('#e6f3f3'),.14);
  // A bridge with brick piers, and its railing.
  const bridge=(x,w,ya,yb,high)=>{const n=12,z=t=>high*(1-(2*t-1)**2)*.55+1.5,p=i=>{const t=i/n;return [ya+(yb-ya)*t,z(t)]};
   return panes([[[x+1,ya+2,.1],[x+w+2.4,ya+1,.1],[x+w+2.4,yb-2,.1],[x+1,yb-1,.1]]],shadow)+form([...Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,d]=p(i+1);return [[[[x,a,b],[x+w,a,b],[x+w,c,d],[x,c,d]],'#cbbd9d',[0,b-d,c-a]],[[[x+w,a,b-.9],[x+w,c,d-.9],[x+w,c,d],[x+w,a,b]],stone,[1,0,0]]]}).flat(),...cube(x-.4,yb-.3,w+.8,1.5,0,2.3,brick,pave),...cube(x-.4,ya-1.2,w+.8,1.5,0,2.3,brick,pave)])+
    lines([x+.1,x+w-.1].flatMap(u=>[Array.from({length:n+1},(_,i)=>{const [a,b]=p(i);return [u,a,b+1.1]}),...Array.from({length:n+1},(_,i)=>{const [a,b]=p(i);return [[u,a,b],[u,a,b+1.1]]})]),tone('#3f4b4a'),.17)};
  const ferry=(x,y,turn,c)=>{const q=(u,v,z)=>[x+u*Math.cos(turn)-v*Math.sin(turn),y+u*Math.sin(turn)+v*Math.cos(turn),z],hull=[[-3.4,-1],[2.4,-1],[3.7,0],[2.4,1],[-3.4,1]].map(([u,v])=>q(u,v,0).slice(0,2));
   return panes([hull.map(([a,b])=>[a+.6,b-.3,.09])],shadow)+form(prism(hull,.1,.8,'#e8e4d6','#b79a70'))+people([[-2.2,.2,'#a4574a'],[-1,-.3,'#4f7286'],[.2,.3,'#c79a48'],[1.3,-.2,'#d9d4c8']].map(([u,v,s])=>{const p=q(u,v,0);return [p[0],p[1],s,.5]}),tone,glow)+lines([[-3,-.8],[-3,.8],[1.9,-.8],[1.9,.8]].map(([u,v])=>[q(u,v,.8),q(u,v,2.9)]),tone('#e8e4d6'),.16)+form(prism([[-3.3,-1],[2.2,-1],[2.2,1],[-3.3,1]].map(([u,v])=>q(u,v,0).slice(0,2)),2.9,.25,c,c))};
  art+=bridge(13.4,3.4,22.6,34.4,4)+ferry(24.6,31.4,.36,'#a4574a')+ferry(43,33.8,-.16,'#4f7286')+bridge(53,3.4,23.2,34.8,4)+ferry(65.4,25,-.1,'#5d7f6a');
  // Fountains in the water, lit in the evening.
  art+=lines([[33,33.4],[35.6,34.2],[49.4,31.2]].flatMap(([x,y])=>[[-.9,1.5],[0,2.8],[.9,1.5]].map(([a,h])=>[[x,y,.1],[x+a*.5,y,h],[x+a,y,h*.5]])),on('#dff0f1'),.24);
  // Trees, umbrellas at the cafes and a plaza with flags on the near bank.
  art+=grove([[3,20,.95],[9,20.6,1],[20,21,1],[26,23,1],[49,22.4,1],[61,18.8,.95],[67,18.4,1],[72,18.6,.9]],tone,'#5f8f52');
  art+=paint(slab(27,46.4,20,7,.05),tone(pave))+form([...ring(37,49.6,[3.2,2.2],0,[3.2,2.2],.7,stone,{n:22}),disc(37,49.6,3.2,2.2,.7,stone,22)])+paint(oval(37,49.6,2.7,1.8,.73,22),on('#7fb4ba'))+lines([-1.4,0,1.4].map(a=>[[37+a*.3,49.6,.8],[37+a*.7,49.6,3-Math.abs(a)*.5],[37+a,49.6,1]]),on('#e6f3f3'),.26);
  art+=grove([[2,38,1]],tone,'#5f8f52')+people([[4,34.4,'#4f7286'],[8,35.2,'#d9d4c8']],tone,glow)+lamps([[10.4,35.6]],tone,glow,3);
  // The old station of tan brick, with dark bands between its windows and a
  // stepped top floor.
  const tan='#c6a173',tan2='#d2b184',band='#5d534c';
  const bands=(x,w,y,h,n)=>panes(Array.from({length:n},(_,i)=>patch(front(y+.04),x+(i+.25)*w/n,.5,w/n*.5,h-1)),tone(band))+panes(Array.from({length:n},(_,i)=>[.9,3.5,6.1].filter(z=>z+1.5<h).map(z=>patch(front(y+.07),x+(i+.25)*w/n,z,w/n*.5,1.5))).flat(),glow?'#ffdc98':tone('#6f97a8'));
  art+=panes([shade(18.4,41.6,7.4,7)],shadow)+form([...cube(3,41.4,15.4,7.4,0,7.2,tan,'#a39a8a'),...cube(5.6,42,10.2,5,7.2,2.6,tan2,'#a39a8a'),...cube(9,42,3.4,3.4,9.8,1.1,tan,'#a39a8a')])+bands(3.2,4.6,48.8,7.2,2)+bands(13.6,4.6,48.8,7.2,2)+panes(Array.from({length:3},(_,i)=>[.9,3.5].map(z=>patch(right(18.44),42.4+i*2.2,z,1.2,1.5))).flat(),glow?'#ffdc98':tone('#6f97a8'))+panes(Array.from({length:3},(_,i)=>patch(right(18.42),42.4+i*2.2,5.2,1.2,1.6)),tone(band))+panes(grid(front(47.04),6,7.7,9.4,1.5,6,1,.5,1),tone(band));
  art+=form([...cube(7.6,48.6,6,1.2,0,8,tan2,'#b0a694'),...cube(8.6,49.8,4,1.5,3.1,.4,'#4f4640')])+panes([patch(front(49.84),9.4,.1,2.4,2.9)],tone('#4f4640'))+panes([patch(front(49.84),8.2,4.3,1,1.5),patch(front(49.84),10.1,4.3,1,1.5),patch(front(49.84),12,4.3,1,1.5)],glow?'#ffdc98':tone('#6f97a8'))+onSign('STATION',8.1,49.86,6.5,.5,.42,on('#5d8a80'),.17)+lines([[[5.8,47,10.6],[15.6,47,10.6]],...[5.8,8.2,10.7,13.1,15.6].map(x=>[[x,47,9.8],[x,47,10.7]])],tone('#3f4b4a'),.12);
  art+=umbrellas([[21,43,'#a4574a'],[24,45.4,'#d8cba9'],[21.4,47.6,'#5d7f6a'],[51,42.6,'#4f7286'],[54.6,44.4,'#d8cba9'],[58.6,42,'#a4574a']],tone,glow);
  art+=grove([[24.6,40.6,1],[30,43.4,1.05],[44.6,43.6,1.05],[48.6,47.6,1.1],[54,49.4,1.15],[61,46.6,1.15],[67,42.4,1.15],[70.6,48.4,1.1],[64,37.6,1],[71,35.6,1]],tone,'#5f8f52');
  return art+people([[20,37.4,'#a4574a'],[30,40,'#c79a48'],[38.6,42,'#5f7d63'],[40,41.6,'#d9d4c8'],[49,39.6,'#4f7286'],[60,34.6,'#a4574a'],[67,31.8,'#d9d4c8'],[32,48,'#a4574a'],[43,48.6,'#4f7286'],[41.6,51,'#c79a48'],[30,24.6,'#d9d4c8'],[7,20.6,'#c79a48']],tone,glow)+lamps([[21,38.6],[34.6,41.6],[46,40.6],[58,35.6],[69.6,32.4]],tone,glow,3);
 }},
 // Rosemount: a pink stone mansion from 1893 with 37 rooms, its round tower,
 // porches, tall chimneys and a carriage house in the garden.
 rosemount:{lot:[56,48],ground:'#7f9d5a',scale:1.5,draw({form,tone,glow,lit}){
  const wall='#c99486',pale='#deb3a4',low='#b07c70',roof='#77605c',trim='#efe4d4',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#566066');
  let art=paint(slab(0,42.4,56,5.6,.03),tone('#c9c0ac'))+paint([[22,31,.03],[28,31,.03],[29,42.6,.03],[21,42.6,.03]],tone('#cfc4ad'))+paint(bend([[6,40],[14,38],[22,38.6],[28,38.6],[38,38],[49,37],[51,30],[50,20],[47,20],[47.6,29],[46,34.4],[38,35.6],[28,36.2],[22,36.2],[13,35.6],[6,37.4]],.03),tone('#cfc4ad'));
  art+=grove([[3.4,5,1.3],[6,13,1.35],[4,22,1.4],[30,4.6,1.2],[37.4,6.4,1.15]],tone,'#4f8549');
  // The carriage house.
  art+=panes([shade(53,6,8,6,56)],shadow)+form(cube(43,6,10,8,0,5,wall))+form(cube(42.9,5.9,10.2,8.2,0,.8,low))+panes([arch(front(14.04),44,.3,2.6,3.6),arch(front(14.04),47.2,.3,2.6,3.6),patch(front(14.04),50.6,1.6,1.4,1.8),patch(right(53.04),7.2,1.6,1.4,1.8),patch(right(53.04),10.6,1.6,1.4,1.8)],tone('#6b4a40'))+form(pitched(flat,42.4,14.6,11.2,9.2,5,3.6,roof,wall,{hip:2.4}));
  const box=(x,y,w,d,h)=>panes([shade(x+w,y,d,h*.7,56)],shadow)+form(cube(x,y,w,d,0,h,wall))+lines(Array.from({length:Math.floor((h-1.4)/1.1)},(_,k)=>2.4+k*1.1).flatMap(z=>[[[x,y+d+.02,z],[x+w,y+d+.02,z]],[[x+w+.02,y,z],[x+w+.02,y+d,z]]]),tone('#b98273',.92),.08)+form(cube(x-.15,y-.15,w+.3,d+.3,0,1.3,low));
  const win=(put,a,z,w=1.3,h=2.5)=>paint(patch(put,a-.2,z-.2,w+.4,h+.55),tone(trim,.95))+paint(patch(put,a,z,w,h),dark)+line([put(a,z+h*.55),put(a+w,z+h*.55)],tone(trim,.9),.1);
  const wins=(x,y,w,d,n,s,zs=[2.2,6.6])=>zs.map(z=>Array.from({length:n},(_,i)=>win(front(y+d+.03),x+(i+.5)*w/n-.65,z)).join('')+Array.from({length:s},(_,i)=>win(right(x+w+.03),y+(i+.5)*d/s-.65,z)).join('')).join('');
  const eave=(x,y,w,d,z)=>form(cube(x-.5,y-.5,w+1,d+1,z,.5,trim,roof)),hip=(x,y,w,d,z,h,k=Math.min(w,d)/2)=>form(pitched(flat,x-.6,y+d+.6,w+1.2,d+1.2,z,h,roof,roof,{hip:k}));
  const stack=(x,y,z,h)=>form([...cube(x,y,1.5,1.2,z,h,low),...cube(x-.15,y-.15,1.8,1.5,z+h,.45,pale)]);
  // The back wing, then the main house with its steep roof.
  art+=box(11,8,13,10,9.6)+wins(11,8,13,10,0,3)+eave(11,8,13,10,9.6)+stack(14,9.4,11,6.4)+hip(11,8,13,10,10,5);
  art+=box(13,14,25,14,10.6)+wins(13,14,25,14,0,4)+[14.4,17.4,31.6,35].map(x=>[2.2,6.6].map(z=>win(front(28.03),x,z)).join('')).join('')+eave(13,14,25,14,10.6)+stack(20,15.6,13,8)+stack(33.4,16,12.6,8)+hip(13,14,25,14,11,8);
  // Dormers, and the big gable on the right.
  const dormer=(x,y,z)=>form([...cube(x,y-2,2.2,2,z,2,wall)])+win(front(y+.03),x+.45,z+.3,1.3,1.3)+form(pitched(flat,x-.25,y+.25,2.7,3.4,z+2,1.6,roof,wall,{across:true}));
  art+=dormer(18,26,12)+panes([patch(right(38.9),19.4,12.3,1.3,1.4),patch(right(38.9),22.6,12.3,1.3,1.4)],tone('#5c4a46'));
  art+=box(30.4,26,7.8,4.6,11.4)+wins(30.4,26,7.8,4.6,2,1)+form(pitched(flat,29.9,31.1,8.8,8,11.4,5.6,roof,wall,{across:true}))+win(front(31.13),33.5,12.6,1.5,1.9)+lines([[[29.8,31.16,11.4],[34.3,31.16,17],[38.8,31.16,11.4]]],tone(trim),.34);
  // The round tower with its pointed roof.
  const tx=15.6,ty=27.6,r=3.3,pt=(a,z,k=1)=>[tx+r*k*Math.cos(a),ty+r*k*Math.sin(a),z],band=(z,h,c,k=1)=>form(ring(tx,ty,[r*k,r*k],z,[r*k,r*k],z+h,c,{n:22}));
  art+=band(0,13.6,wall)+band(0,1.3,low,1.04)+[2.2,6.6,10.6].map(z=>[-.2,.45,1.1,1.75,2.4].map(a=>{const w=.17,h=z>10?1.7:2.5;return paint([pt(a-w*1.25,z-.2,1.01),pt(a+w*1.25,z-.2,1.01),pt(a+w*1.25,z+h+.35,1.01),pt(a-w*1.25,z+h+.35,1.01)],tone(trim,.95))+paint([pt(a-w,z,1.02),pt(a+w,z,1.02),pt(a+w,z+h,1.02),pt(a-w,z+h,1.02)],dark)}).join('')).join('')+lines([5.6,9.8].map(z=>Array.from({length:16},(_,i)=>pt(-.9+i*.24,z,1.02))),tone(pale),.4)+band(13.4,.6,trim,1.12)+form(ring(tx,ty,[r*1.18,r*1.18],14,[.05,.05],22.4,roof,{n:22}))+line([[tx,ty,22.2],[tx,ty,24.2]],tone('#c9b078'),.2);
  // The porch across the front, on white columns.
  art+=panes([[[19.6,32.6,.04],[31,32.6,.04],[32,31,.04],[19.6,31,.04]]],shadow)+form(cube(19,28,11.6,4,0,1,low,'#cbb9a4'))+panes([patch(front(28.05),23.6,1,2.4,3.4)],tone('#5e3a30'))+[20,27.4].map(x=>win(front(28.05),x,2,1.5,2.3)).join('')+lines([19.5,22.4,27,30].map(x=>[[x,31.6,1],[x,31.6,5]]),tone(trim),.5)+lines([[[19.5,31.6,2],[22.4,31.6,2]],[[27,31.6,2],[30,31.6,2]]],tone(trim),.2)+form([...cube(18.7,27.8,12.2,4.4,4.9,.6,trim,roof)])+[20.2,23.8,27.4].map(x=>win(front(28.05),x,6.6)).join('')+lines([[[18.9,32,6.4],[30.7,32,6.4]],...Array.from({length:9},(_,i)=>[[18.9+i*1.475,32,5.5],[18.9+i*1.475,32,6.4]])],tone(trim),.16)+form([0,1].flatMap(k=>cube(22.4,32+k*.7,4.8,.7,0,.7-k*.35,'#cbb9a4')));
  // The iron fence, roses, old trees and visitors.
  art+=lines([[[1,41.8,1.2],[21,41.8,1.2]],[[29,41.8,1.2],[55,41.8,1.2]],...Array.from({length:21},(_,i)=>[[1+i,41.8,0],[1+i,41.8,1.5]]),...Array.from({length:27},(_,i)=>[[29+i,41.8,0],[29+i,41.8,1.5]])],tone('#33403e'),.12)+form([20.6,28.6].flatMap(x=>cube(x,41.2,1.1,1.1,0,2.4,wall,pale)));
  art+=paint(oval(13,33.4,4,1.2,.05,16),tone('#4f7f45'))+paint(oval(36,33.8,4.4,1.2,.05,16),tone('#4f7f45'))+lines([[10.6,33.2],[12,34],[13.4,33],[14.8,33.8],[33,33.6],[34.6,34.3],[36.2,33.4],[37.8,34.2],[39,33.6]].map(([x,y])=>[[x,y,.4],[x+.02,y,.45]]),tone('#c96f7c'),.75);
  return art+grove([[6.6,31,1.3],[43,21,1.3],[53,20,1.25],[53,31,1.3],[42,29,1.15],[40,39,1.15],[10,39,1.1],[3,38,1.1]],tone,'#4f8549')+people([[24,35,'#4f7286'],[26,37.4,'#d9d4c8'],[25,40,'#a4574a'],[33,37,'#c79a48'],[17,37,'#5f7d63']],tone,glow)+lamps([[21.6,37.6],[28.4,37.6]],tone,glow,2.8);
 }},
 // The fairgrounds: the grandstand and its dirt ring, show barns, a midway
 // with a wheel, and striped tents. The State Fair fills it with people.
 statefair:{lot:[80,60],ground:'#b3a27c',scale:1.7,draw({form,tone,glow,lit,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),red='#a4574a',cream='#e9e0cc',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#5a666a');
  // The ring with its rails.
  let art=paint(oval(23,23,21.5,12.5,.03,40),tone('#c3a67a'))+paint(oval(23,23,15,7.4,.05,36),tone('#a98a60'))+lines([oval(23,23,21.3,12.3,1,40),oval(23,23,15.2,7.6,1,36)].map(l=>[...l,l[0]]),tone(cream),.22)+lines([...oval(23,23,21.3,12.3,0,40),...oval(23,23,15.2,7.6,0,30)].map(([x,y])=>[[x,y,0],[x,y,1]]),tone(cream),.16)+lines([10.4,9.4].map(r=>{const l=oval(23,23,r+7.6,r,.06,36);return [...l,l[0]]}),tone('#b3935f'),.16);
  // The covered grandstand behind it, nine rows under a roof on posts.
  const gx=6,gw=34,row=i=>[9.6-i*.95,.8+i*.85];
  const stand=form([...Array.from({length:9},(_,i)=>{const [y,z]=row(i);return [...cube(gx,y-.95,gw,.95,0,z+.3,i%2?'#8e5146':red,'#c9b99a')]}).flat()])+(playing?people(Array.from({length:70},(_,i)=>{const r=i%8,[y,z]=row(r);return [gx+.8+dice(i)*(gw-1.6),y-.5,[red,'#4f7286','#c79a48','#d9d4c8','#5f7d63'][i%5],z+.3]}),tone,glow):'');
  art=panes([[[6,10,.06],[42,10,.06],[46,2,.06],[40,0,.06],[8,0,.06]]],shadow)+art;
  art+=form(cube(gx-.3,.6,gw+.6,1,0,13.4,cream))+stand+lines([8,14.6,21.2,27.8,34.4,39.6].map(x=>[[x,6.2,3],[x,6.2,13]]),tone('#8b979b'),.34)+form([[[[gx-1,10.6,12.6],[gx+gw+1,10.6,12.6],[gx+gw+1,.4,14.6],[gx-1,.4,14.6]],'#8f9a9a',[0,.3,1]],[[[gx-1,10.6,11.6],[gx+gw+1,10.6,11.6],[gx+gw+1,10.6,12.6],[gx-1,10.6,12.6]],red,[0,1,0]],[[[gx+gw+1,10.6,11.6],[gx+gw+1,10.6,12.6],[gx+gw+1,.4,14.6],[gx+gw+1,.4,13.6]],red,[1,0,0]]])+onSign('STATE FAIR',15.2,10.66,11.72,1.06,.38,on('#f3ead6'),.18);
  if(playing||glow)art+=lines(Array.from({length:12},(_,i)=>[[gx+1+i*3,10.7,11.4],[gx+1+i*3,10.7,11.45]]),on('#fff0c2'),.5);
  // Chutes, and a rider on a horse.
  art+=form(Array.from({length:5},(_,i)=>cube(39.4,18.4+i*1.8,2.2,1.4,0,1.6,i%2?cream:red)).flat());
  const horse=(x,y,c,s)=>paint([[-1.5,0],[-1.3,1.2],[-1.6,1.7],[-.6,1.8],[.8,1.7],[1.3,2.6],[2,2.4],[1.5,1.6],[1.3,1],[1.4,0],[1,0],[.8,.9],[-.7,.9],[-1,0]].map(([a,b])=>[x+a,y,b+.05]),tone(c))+people([[x-.1,y+.05,s,1.1]],tone,glow);
  art+=horse(17,22,'#6b4a36',red)+horse(28,25,'#8f6a4a','#4f7286')+lines([[[13.6,20.6,0],[13.6,20.6,1.2]],[[32.4,20.4,0],[32.4,20.4,1.2]],[[23,28,0],[23,28,1.2]]],tone('#4f7286'),.9);
  // Long barns on the right.
  const barn=(x,y,w,d,c)=>panes([shade(x+w,y,d,6,80)],shadow)+form([...cube(x,y,w,d,0,4.4,c),...pitched(flat,x-.5,y+d+.4,w+1,d+.8,4.4,3.2,'#a6b0ae',c,{across:true})])+panes([patch(front(y+d+.05),x+w/2-1.5,.1,3,3.3)],tone('#4a3b34'))+lines([[[x-.5,y+d+.45,4.4],[x+w/2,y+d+.45,7.6],[x+w+.5,y+d+.45,4.4]]],tone(cream),.34)+panes(Array.from({length:Math.floor(d/2.4)},(_,i)=>patch(right(x+w+.04),y+.8+i*2.4,1.6,1.3,1.3)),dark);
  art+=barn(49,3,8.4,15,red)+barn(59.4,3,8.4,15,cream)+barn(69.8,3,8.4,15,red);
  // The midway: a path of packed dirt, a wheel and a swing ride.
  art+=paint(bend([[46,24],[60,21.6],[76,22],[77.6,30],[77,46],[68,54],[48,55.4],[20,55],[4,52],[3,43],[14,39.6],[34,39],[44,34]],.04),tone('#cdbd98'));
  const wx=67,wy=27,wz=10.4,R=8.8,spokes=Array.from({length:12},(_,i)=>pi*i/6+.13),q=(a,o,r=R)=>[wx+r*Math.cos(a),wy+o,wz+r*Math.sin(a)],hoop=(o,r)=>Array.from({length:37},(_,i)=>q(pi*i/18,o,r));
  art+=panes([[[59,28.4,.05],[75,28.4,.05],[78.4,25.6,.05],[62,25.4,.05]]],shadow)+form(cube(62,25,10,4,0,.7,'#8a7a62','#a5936f'))+lines([-1,1].flatMap(o=>[[[wx-4.6,wy+o*1.5,.7],[wx,wy+o,wz]],[[wx+4.6,wy+o*1.5,.7],[wx,wy+o,wz]]]).slice(0,2),tone('#4f7286'),.5)+lines([hoop(-.9,R),hoop(-.9,R*.82),...spokes.map(a=>[q(a,-.9,0),q(a,-.9)])],tone('#b5bdb8'),.2)+lines([hoop(.9,R),hoop(.9,R*.82),...spokes.map(a=>[q(a,.9,0),q(a,.9)])],on(glow?'#ffd9a0':'#e6e4dc'),.28);
  art+=inOrder(spokes.map((a,i)=>[...q(a,0),[red,'#4f7286','#c79a48','#5f7d63'][i%4]])).map(([x,y,z,c])=>form([...cube(x-.8,y-.7,1.6,1.4,z-1.9,1,c),...cube(x-.95,y-.85,1.9,1.7,z-.3,.3,cream)])).join('')+lines([[[wx-4.6,wy+1.5,.7],[wx,wy+1,wz]],[[wx+4.6,wy+1.5,.7],[wx,wy+1,wz]]],tone('#4f7286'),.55)+(glow?lines(spokes.flatMap(a=>[.55,.82,1].map(k=>{const p=q(a,.95,R*k);return [p,[p[0],p[1],p[2]+.05]]})),'#fff0c2',.5):'');
  const sx=52,sy=31;
  art+=panes([oval(sx+1.6,sy-.8,4.6,3.2,.05,18)],shadow)+form([...ring(sx,sy,[2,2],0,[2,2],.8,'#8a7a62',{n:16}),disc(sx,sy,2,2,.8,'#a5936f',16),...ring(sx,sy,[.6,.6],.8,[.6,.6],7.4,cream,{n:10})])+lines(Array.from({length:12},(_,i)=>{const a=pi*i/6;return [[sx+3*Math.cos(a),sy+3*Math.sin(a),7.2],[sx+4.3*Math.cos(a),sy+4.3*Math.sin(a),3]]}),tone('#6d777a'),.1)+lines(Array.from({length:12},(_,i)=>{const a=pi*i/6;return [[sx+4.3*Math.cos(a),sy+4.3*Math.sin(a),2.6],[sx+4.3*Math.cos(a),sy+4.3*Math.sin(a),3.1]]}),tone('#4f7286'),.7)+form([...ring(sx,sy,[3.4,3.4],7.1,[3.4,3.4],7.9,i=>i%2?cream:red,{n:16}),...ring(sx,sy,[3.5,3.5],7.9,[.05,.05],9.9,i=>i%2?red:cream,{n:16})]);
  // Striped tents and food stands along the path.
  const tent=(x,y,r,c,h=3)=>panes([oval(x+1.2,y-.6,r*1.1,r*.8,.05,14)],shadow)+form([...ring(x,y,[r,r],0,[r,r],h,i=>i%2?cream:c,{n:16}),...ring(x,y,[r*1.1,r*1.1],h,[.04,.04],h+r*1.05,i=>i%2?cream:c,{n:16})])+line([[x,y,h+r],[x,y,h+r+1.3]],tone('#6d777a'),.12)+paint([[x,y,h+r+.6],[x+1.3,y,h+r+.95],[x,y,h+r+1.3]],tone(c));
  const booth=(x,y,c)=>panes([shade(x+2.6,y,2,2.6)],shadow)+form([...cube(x,y,2.6,2,0,2.2,cream),...Array.from({length:4},(_,i)=>[[[x-.2+i*.75,y+2,2.5],[x+.55+i*.75,y+2,2.5],[x+.55+i*.75,y+3,2],[x-.2+i*.75,y+3,2]],i%2?cream:c,[0,.4,1]]),...cube(x-.2,y-.2,3,2.2,2.2,.3,c)])+panes([patch(front(y+2.03),x+.3,1,2,.9)],dark);
  art+=tent(8,46,3.2,red)+booth(14,40.8,'#4f7286')+booth(19,40.4,'#c79a48')+booth(24,40.4,red)+booth(29,40.2,'#5f7d63')+tent(38,44.6,2.8,'#4f7286')+booth(45,37.4,red)+booth(73,35.4,'#c79a48')+booth(73,40.4,'#4f7286')+tent(62,40,3.4,'#c79a48')+tent(53,44.6,2.6,red)+booth(66.6,47,'#5f7d63')+tent(18,49.4,2.6,'#c79a48');
  // The gate at the front.
  art+=form([...cube(28,56.4,1.6,1.4,0,6,red,cream),...cube(46,56.4,1.6,1.4,0,6,red,cream),...cube(27.4,56.6,20.8,1,6,2.4,cream,red)])+onSign('COLORADO',31.9,57.64,6.4,.97,.78,glow?'#ffe7b4':tone(red),.3);
  const fair=playing?46:16,tones=[red,'#4f7286','#c79a48','#d9d4c8','#5f7d63','#8a6f9a'];
  art+=people([[36,58.4,'#4f7286'],[39,53.4,'#d9d4c8'],...Array.from({length:fair},(_,i)=>{const k=dice(i+40),j=dice(i+90);return i%3===0?[45+k*26,49.6+j*4,tones[i%6]]:i%3===1?[8+k*28,52.6+j*2,tones[i%6]]:[56+k*12,33.4+j*2.6,tones[i%6]]})],tone,glow);
  return art+grove([[3.4,57,1.1],[11,58,1],[22.4,57.6,1.05],[53,58,1.05],[62,57.6,1.1],[72,57.4,1.1],[77.4,52,1.1],[46,4,1.1],[46,10,1.05],[3,38,1]],tone,'#6f9450')+lamps([[12,51],[42,50.4],[58,52.4],[70,44]],tone,glow,3.6);
 }},
 // The steel mill: blast furnaces and their stoves, long rolling halls, brick
 // stacks, a gantry crane and railcars with rails for the whole country.
 steelmill:{lot:[78,56],ground:'#8a7d6b',scale:1.7,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),rust='#8c5740',rust2='#a5694c',gray='#7f8688',dark=glow?'#ffcf8a':lit?tone('#4b4546'):tone('#566066'),hot='#f0a050';
  const rail=(x,y,w)=>lines(Array.from({length:Math.floor(w/1.9)},(_,i)=>[[x+.6+i*1.9,y-.3,.04],[x+.6+i*1.9,y+2,.04]]),tone('#55463a'),.32)+lines([y,y+1.7].map(v=>[[x,v,.16],[x+w,v,.16]]),tone('#c0beb6'),.15);
  let art=paint(slab(0,40,78,9.4,.03),tone('#786c5c'))+rail(0,41.4,78)+rail(0,46,78);
  const stack=(x,y,r,h,c=rust2)=>panes([[[x,y,.05],[x+h*.34,y-h*.14,.05],[x+h*.34,y-h*.14-r,.05],[x,y-r,.05]]],shadow)+form([...ring(x,y,[r,r],0,[r*.66,r*.66],h,c,{n:12}),...ring(x,y,[r*.78,r*.78],h-1,[r*.78,r*.78],h,'#4d4440',{n:12}),disc(x,y,r*.7,r*.7,h,'#33302e',12)])+lines([.4,.62].map(k=>Array.from({length:10},(_,i)=>{const a=-.9+i*.32,q=r*(1-.34*k)*1.03;return [x+q*Math.cos(a),y+q*Math.sin(a),h*k]})),tone('#d8c6b0'),.34);
  const puff=(x,y,z,s=1)=>paint([0,1,2,3,4,5,6,7,8,9,10,11].map(i=>{const a=pi*i/6,k=s*(1.5+.25*Math.sin(i*2.3));return [x+k*Math.cos(a)*.85,y-k*Math.cos(a)*.53,z+k*Math.sin(a)]}),tone('#d9d8d2'),'opacity=".55" ');
  const smoke=(x,y,z)=>puff(x+.6,y,z+1.6,.8)+puff(x+2.2,y,z+3.2,1.1)+puff(x+4.4,y,z+4.9,1.4);
  art+=[[7,5],[13,5],[19,5]].map(([x,y])=>stack(x,y,1.5,27)).join('')+smoke(13,5,27);
  // The stoves beside each furnace, domed steel cylinders.
  const stove=(x,y)=>form([...ring(x,y,[1.9,1.9],0,[1.9,1.9],13,gray,{n:14}),...dome(x,y,1.9,13,1.9,'#98a0a1',{n:14,rows:3})])+lines([4,8,12].map(z=>Array.from({length:10},(_,i)=>{const a=-.9+i*.32;return [x+1.94*Math.cos(a),y+1.94*Math.sin(a),z]})),tone('#5f676a'),.18);
  const furnace=(x,y)=>panes([shade(x+4,y-4,8,12,78)],shadow)+form(cube(x-4,y-3.6,8,7.6,0,3.4,'#6f5a4c','#8b7a68'))+panes([patch(front(y+4.03),x-3,.3,2.6,2.2),patch(front(y+4.03),x+.6,.3,2.6,2.2)],on(hot,1.05))+
   form([...ring(x,y,[2.3,2.3],3.4,[3.1,3.1],7,rust,{n:16}),...ring(x,y,[3.1,3.1],7,[2,2],15.4,rust2,{n:16}),...ring(x,y,[2.2,2.2],15.4,[2.2,2.2],16.4,'#5f4a40',{n:16}),...ring(x,y,[1.9,1.9],16.4,[1,1],18.6,rust,{n:16}),disc(x,y,1,1,18.6,'#55433a',12)])+
   lines([...[6.8,10.6,14.4].map(z=>Array.from({length:14},(_,i)=>{const a=-1.1+i*.25,r=(z<8?3.15:z<12?2.6:2.1)+.5;return [x+r*Math.cos(a),y+r*Math.sin(a),z]})),...[[-3.6,3.4],[3.6,3.4],[3.6,-3.2]].map(([a,b])=>[[x+a,y+b,3.4],[x+a*.9,y+b*.9,19]]),[[x-3.3,y+3.1,19],[x+3.3,y+3.1,19],[x+3.3,y-2.9,19]],[[x-3.4,y+3.2,11],[x+3.4,y+3.2,11],[x+3.4,y-3,11]],[[x-3.5,y+3.3,3.6],[x+3.4,y+3.2,11]],[[x+3.4,y+3.2,11],[x-3.3,y+3.1,19]]],tone('#4f4540'),.26)+
   line([[x,y,18.4],[x,y,21.6],[x+5,y-2,18],[x+6.4,y-2.6,10]],tone('#6d4a3c'),1)+line([[x-.3,y+.2,18.6],[x-.3,y+.2,21.6],[x+4.8,y-1.7,18.1]],tone('#a5775f'),.26);
  art+=[28,32.6,37.2].map(x=>stove(x,5)).join('')+[51,55.6,60.2].map(x=>stove(x,5)).join('')+furnace(30,13.6)+furnace(53,13.6);
  // The skip bridges that carry ore up to the top.
  const skip=(x,y)=>lines([[[x-12,y+1.2,.4],[x-.6,y+1.2,20]],[[x-12,y-.4,.4],[x-.6,y-.4,20]],...Array.from({length:9},(_,i)=>{const k=i/9;return [[x-12+11.4*k,y+1.2,.4+19.6*k],[x-12+11.4*k,y-.4,.4+19.6*k]]})],tone('#6d4a3c'),.34)+form(cube(x-6.4,y-.2,1.4,1.2,10,1.3,'#4d5558'));
  art+=skip(30,13.6)+skip(53,13.6);
  // A gas holder and a water tower with the name of the company town.
  art+=panes([oval(70.6,9.4,5.4,4,.05,20)],shadow)+form([...ring(69,10.4,[4.4,4.4],0,[4.4,4.4],8.4,'#8d5b45',{n:22}),disc(69,10.4,4.4,4.4,8.4,'#a5765c',22)])+lines(Array.from({length:10},(_,i)=>{const a=-1.1+i*.33;return [[69+4.5*Math.cos(a),10.4+4.5*Math.sin(a),0],[69+4.5*Math.cos(a),10.4+4.5*Math.sin(a),10]]}),tone('#4f4540'),.22)+lines([5,10].map(z=>Array.from({length:22},(_,i)=>{const a=-1.1+i*.15;return [69+4.5*Math.cos(a),10.4+4.5*Math.sin(a),z]})),tone('#4f4540'),.22);
  // The rolling halls with raised roofs that let the heat out.
  const hall=(x,y,w,d,h,c,roof)=>{const r=(y0,d0,z,rise)=>pitched(flat,x-.3,y0+d0,w+.6,d0,z,rise,roof,c);
   return panes([shade(x+w,y,d,h,78)],shadow)+form([...cube(x,y,w,d,0,h,c),...r(y-.3,d+.6,h,2.6)])+lines(Array.from({length:Math.floor(w/1.6)},(_,i)=>[[x+.8+i*1.6,y+d+.03,.4],[x+.8+i*1.6,y+d+.03,h-.2]]),tone('#5f4438',.9),.09)+form([...cube(x+2,y+d/2-1.3,w-4,2.6,h+1.4,2,'#75604f'),...pitched(flat,x+1.6,y+d/2+1.6,w-3.2,3.2,h+3.4,1,roof,c)])+panes(grid(front(y+d/2+1.33),x+2.4,h+2,w-4.8,1.3,Math.round(w/2),1,.75,.8),dark)+panes(grid(front(y+d+.05),x+1,h-2.6,w-2,1.5,Math.round(w/1.7),1,.7,.8),dark)+panes(grid(right(x+w+.05),y+.6,h-2.6,d-1.2,1.5,Math.round(d/1.7),1,.7,.8),dark)};
  art+=hall(3,20.6,45,7.4,6.4,'#8c5a45','#8f8a82')+hall(3,29.4,45,7.6,6.4,'#9a6a50','#7c7872')+panes([7,19,31,42].map(x=>patch(front(37.06),x,.1,3.4,3.2)),on(hot,.95));
  // A furnace glow in the doors, and steel being poured in the open bay.
  art+=form([...cube(52,24,13,10,0,.5,'#6f6558','#8f8473')])+lines([[52.6,24.6],[52.6,33.4],[64.4,24.6],[64.4,33.4]].map(([x,y])=>[[x,y,.5],[x,y,9]]),tone('#b0843c'),.5)+form([...cube(52.2,24.2,12.6,.7,9,.8,'#b0843c'),...cube(52.2,33.1,12.6,.7,9,.8,'#b0843c'),...cube(57.4,24,1.6,10,9.8,1,'#c79a48')])+line([[58.2,29,9.8],[58.2,29,6.6]],tone('#3a3a3a'),.16)+form([...ring(58.2,29,[1.2,1.2],4.2,[1.6,1.6],6.8,'#5a5552',{n:14}),disc(58.2,29,1.45,1.45,6.6,'!'+on(hot,1.1),14)])+line([[59.4,29.6,5.9],[60.3,30.1,4.4],[60.5,30.2,1.4]],on('#ffd28a',1.1),.5)+form([...cube(59,29.2,3.2,2.2,.5,1,'#4d5558','!'+on(hot,1.1))]);
  // The office of brick, piles of ore and coal, and a fence with the gate.
  art+=panes([shade(75,30,6,5,78)],shadow)+form([...cube(67,29,8,7,0,5.4,'#b0785a','#8d8a80'),...cube(66.7,28.7,8.6,7.6,5.4,.5,'#d8c6b0','#8d8a80')])+panes([...grid(front(36.04),67.5,.8,7,4.2,4,2,.6,.62),...grid(right(75.04),29.5,.8,6,4.2,3,2,.6,.62)],dark);
  const pile=(x,y,r,c)=>panes([oval(x+.9,y-.5,r*1.1,r*.8,.05,12)],shadow)+form(ring(x,y,[r,r*.8],0,[.05,.05],r*.85,c,{n:9}));
  art+=pile(70,20,2.6,'#4a4644')+pile(74.4,21.4,2.2,'#8c5740')+pile(67.6,23.4,2,'#8c5740');
  // Railcars with new rails, a switch engine, and trucks on the road in front.
  const flatcar=(x,y)=>form([...cube(x,y-.2,9.6,2.1,.8,.5,'#5a4a42'),...[0,.55,1.1].map(k=>cube(x+.5,y+k,8.6,.34,1.3,.7,'#9a8f88','#c2bab2')).flat()])+lines([[x+1.6,y+1.9],[x+7.6,y+1.9]].map(([a,b])=>[[a,b,.45],[a+.8,b,.45]]),tone('#2f2c2a'),.7);
  const gondola=(x,y,c)=>form([...cube(x,y-.2,8.4,2.1,.8,1.9,c,'#4a4240')])+lines([[x+1.4,y+1.9],[x+6.2,y+1.9]].map(([a,b])=>[[a,b,.45],[a+.8,b,.45]]),tone('#2f2c2a'),.7)+lines(Array.from({length:5},(_,i)=>[[x+1+i*1.6,y+1.93,.9],[x+1+i*1.6,y+1.93,2.6]]),tone('#3f3532'),.12);
  art+=form([...cube(5,41.2,7.4,2.1,.8,1.7,'#4f7286'),...cube(9.6,41.1,2.6,2.3,.8,3,'#4f7286','#3f5b6b')])+panes([patch(front(43.43),10.1,2.6,1.5,.8)],dark)+flatcar(13.4,41.4)+flatcar(23.8,41.4)+flatcar(34.2,41.4)+gondola(44.6,41.4,rust)+gondola(53.8,41.4,'#5f6b62');
  art+=gondola(30,46,'#5f6b62')+gondola(39.2,46,rust)+flatcar(48.4,46)+flatcar(58.8,46);
  art+=paint(slab(0,50.4,78,5,.04),tone('#5f6467'))+lines(Array.from({length:14},(_,i)=>[[1+i*5.7,52.9,.06],[4+i*5.7,52.9,.06]]),tone('#d9c58a'),.17)+form([...cab(14,51,'#d9d4c8'),...cab(46,53.4,'#a4574a'),...cube(62,51,5.4,1.4,.3,1.8,'#d9d4c8'),...cube(67.5,51.1,1.5,1.3,.3,1.3,'#4f7286')]);
  return art+people([[63,36.4,'#c79a48'],[65,38,'#4f7286'],[50.6,31,'#c79a48'],[69,38.2,'#d9d4c8']],tone,glow)+lamps([[20,39],[50,38.8],[74,39]],tone,glow,4.4);
 }},
 // The Pueblo Zoo in City Park: sandstone buildings from the 1930s, penguins,
 // lions on their rocks, zebras and a small farm.
 pbzoo:{lot:[66,50],ground:'#7f9d5a',scale:1.5,draw({form,tone,glow,lit,rock,figure}){
  const stone='#cdb183',stone2='#b39467',roof='#7a5f4e',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#566066'),path=tone('#d3c4a2');
  const wander=(list,w)=>line(bend(list,.03).slice(0,-5),path,w);
  let art=paint(slab(0,44.6,66,5.4,.03),tone('#c9c0ac'))+wander([[37.1,45],[35,38],[22,33],[9,31],[7,20],[16,15],[30,17],[38,22],[50,20],[60,24],[59,34],[47,37],[39,37],[37.1,45]],2.2)+wander([[30,17],[33,24],[35,38],[37.1,45],[30,17]],2);
  // The stone house with its tower.
  const course=(x,y,w,d,h)=>lines(Array.from({length:Math.floor(h/1.05)},(_,k)=>.9+k*1.05).flatMap(z=>[[[x,y+d+.02,z],[x+w,y+d+.02,z]],[[x+w+.02,y,z],[x+w+.02,y+d,z]]]),tone(stone2,.95),.1);
  const house=(x,y,w,d,h,rise)=>panes([shade(x+w,y,d,h+1,66)],shadow)+form(cube(x,y,w,d,0,h,stone))+course(x,y,w,d,h)+form(pitched(flat,x-.6,y+d+.6,w+1.2,d+1.2,h,rise,roof,stone));
  art+=grove([[2.6,3,1.2],[8,2.6,1.15],[34,3,1.2],[40,4.6,1.15],[62.6,4,1.25],[28.6,5,1.1]],tone,'#4f8549');
  art+=house(11,4,15,7,4.6,3.2)+panes([...[0,1,4,5].map(i=>arch(front(11.04),12+i*2.3,1,1.5,2.5)),...[0,1].map(i=>arch(right(26.04),5+i*3,1,1.5,2.5))],dark)+paint(arch(front(11.05),16.8,.1,3,3.9),tone('#5e4636'))+form([...cube(20.8,5,3.4,3.4,4,7,stone,stone),...ring(22.5,6.7,[2.7,2.7],11,[.05,.05],14,roof,{n:4,from:pi/4,to:pi/4+2*pi})])+panes([patch(front(8.44),21.9,8.4,1.2,1.5),patch(right(24.24),6.1,8.4,1.2,1.5)],dark);
  // Lions on warm rocks behind a low wall.
  art+=paint(oval(50,11,13,7.4,.04,28),tone('#cbb07a'))+rock([[42,5,0],[51,3.6,0],[57,5,0],[57.6,9,0],[50,10.6,0],[43,9.4,0]],[[43.6,5.6,4],[51,4.6,6.4],[55.8,5.6,5],[55.8,8,4],[50,9,3.4],[44.4,8.2,3]],['#b88d62','#a87f57','#c49a6e'],{step:1.5,seam:'#8a6444',width:.14});
  const lion=(x,y,z,f,mane)=>(mane?'':'')+figure([[0,0],[.05,1],[-.2,1.5],[.3,1.9],[1.9,1.85],[2.3,2.5],[2.9,2.6],[3.3,2.2],[3.2,1.8],[2.7,1.5],[2.4,1.2],[2.4,0],[2,0],[1.9,.9],[.7,.9],[.5,0]],x,y,'#d2a561',{size:.95,depth:.7,flip:f,z})+(mane?line([[x+2.5*.95*f,y+.74,z+2],[x+2.52*.95*f,y+.74,z+2.02]],tone('#8a5a30'),1.5)+line([[x+2.8*.95*f,y+.78,z+2],[x+2.82*.95*f,y+.78,z+2.02]],tone('#d2a561'),.85):'');
  art+=lion(48.6,5.4,5.1,1,true)+lion(46,13,0,1,false)+lion(57,14,0,-1,true)+form(Array.from({length:19},(_,i)=>{const a=.15+i*.15,b=a+.15,q=k=>[50+13.4*Math.cos(k),11+7.8*Math.sin(k)];return [[[...q(a),0],[...q(b),0],[...q(b),1],[...q(a),1]],stone,[Math.cos(a),Math.sin(a),0]]}))+line(Array.from({length:20},(_,i)=>[50+13.4*Math.cos(.15+i*.15),11+7.8*Math.sin(.15+i*.15),1.05]),tone('#e0cba0'),.4);
  // Penguins at their pool.
  art+=paint(oval(19.6,24.4,8,4.6,.04,26),tone('#c9c3b2'))+paint(oval(20.6,25,5.6,3,.06,24),tone('#4f93a3'))+rock([[13,20.6,0],[19,19.6,0],[21,21.4,0],[17,23,0],[12.6,23.4,0]],[[14,21,2.2],[18.4,20.4,2.8],[19.4,21.4,2.2],[16.6,22.2,1.7],[13.6,22.6,1.5]],['#a7a296','#96917f','#b4afa2']);
  const penguin=(x,y,z=0)=>line([[x,y,z+.3],[x,y,z+1.1]],tone('#2d3336'),.84)+line([[x+.14,y+.1,z+.32],[x+.14,y+.1,z+.95]],tone('#eeeae0'),.4)+line([[x,y,z+1.42],[x,y,z+1.46]],tone('#2d3336'),.62)+line([[x+.28,y+.1,z+1.4],[x+.5,y+.1,z+1.36]],tone('#d69a3c'),.18);
  art+=[[15.4,21.4,2],[17.4,21.2,2.4],[13.2,24.8],[14.6,25.6],[26.6,25],[27.2,23.6],[22.4,28.3],[24.2,27.8]].map(p=>penguin(...p)).join('')+lines([[18.4,25.6],[22,24.4],[21,26.6]].map(([x,y])=>[[x,y,.08],[x+1.8,y,.08]]),tone('#a9d0d4'),.16);
  // The islands of the old monkey moat, and the zebras' yard.
  art+=paint(oval(49,29.4,8.6,4.6,.04,24),tone('#b6a669'));
  const zebra=(x,y,f)=>figure([[0,0],[.05,1.1],[-.05,1.7],[.3,2],[1.8,1.95],[2.5,2.9],[2.75,3.1],[3.3,2.5],[3.15,2.25],[2.7,2.35],[2.35,1.5],[2.3,0],[2,0],[1.95,1.05],[.6,1.05],[.4,0]],x,y,'#ece8dc',{size:.9,depth:.6,flip:f})+lines([.2,.6,1,1.4,1.8,2.2].map(u=>[[x+u*.9*f,y+.64,1.02],[x+(u-.06)*.9*f,y+.64,1.74]]),tone('#33383a'),.15)+lines([[2.25,2.1,2.55,2.05],[2.45,2.45,2.75,2.4]].map(([a,b,c,d])=>[[x+a*.9*f,y+.64,b*.9],[x+c*.9*f,y+.64,d*.9]]),tone('#33383a'),.13);
  art+=zebra(44.4,28.2,1)+zebra(53.6,30,-1)+lines([.8,1.5].map(z=>Array.from({length:24},(_,i)=>[49+9*Math.cos(-.1+i*.145),29.4+5*Math.sin(-.1+i*.145),z])),tone('#8a6a4a'),.2)+lines(Array.from({length:12},(_,i)=>[[49+9*Math.cos(-.1+i*.303),29.4+5*Math.sin(-.1+i*.303),0],[49+9*Math.cos(-.1+i*.303),29.4+5*Math.sin(-.1+i*.303),1.7]]),tone('#7a5a3e'),.28);
  // A barn for the farm animals, with goats outside.
  art+=panes([shade(12,35,6,5,66)],shadow)+form([...cube(4,35,8,6,0,3.8,'#a4574a'),...pitched(flat,3.6,41.4,8.8,6.8,3.8,3,'#8d8a80','#a4574a',{across:true})])+panes([patch(front(41.04),6.4,.1,3.2,2.9)],tone('#4a3b34'))+lines([[[3.6,41.45,3.8],[8,41.45,6.8],[12.4,41.45,3.8]],[[6.4,41.08,.1],[6.4,41.08,3],[9.6,41.08,3],[9.6,41.08,.1]]],tone('#eae3d2'),.26)+[[15,38.6,1],[18,40.4,-1],[15.6,41.6,1]].map(([x,y,f])=>figure([[0,0],[0,1],[.2,1.3],[1.2,1.25],[1.6,1.8],[2,1.7],[1.9,1.4],[1.5,.9],[1.4,0],[1.15,0],[1.1,.7],[.4,.7],[.25,0]],x,y,'#e6e0d0',{size:.9,depth:.4,flip:f})).join('');
  // The entrance: a low building with a shingled roof, and in front of it the
  // sandstone tower with a zebra under its flared roof. Black gates beside it.
  const shingle='#806a5c',tan='#c99f68';
  art+=panes([shade(31,40.6,4,3)],shadow)+form(cube(13,40.4,18,4,0,3,'#c9a877'))+panes([...grid(front(44.44),13.6,.4,11,2,5,1,.8,.95),...grid(right(31.04),41,.4,2.8,2,2,1,.8,.95)],dark)+form(pitched(flat,12,45.2,20,5.6,3,1.9,shingle,'#c9a877',{hip:2.4}));
  const tx=25.6,ty=43.2;
  art+=panes([[[tx+4,ty+4,.05],[tx+4,ty,.05],[tx+8.6,ty-1.8,.05],[tx+8.6,ty+2.2,.05]]],shadow)+form(cube(tx,ty,4.4,4.2,0,9.4,tan))+form(ring(tx+2.2,ty+2.1,[4.4,4.3],9.2,[2.1,2],11.2,shingle,{n:4,from:pi/4,to:pi/4+2*pi}))+form(ring(tx+2.2,ty+2.1,[1.7,1.6],11.2,[1.7,1.6],11.8,'#5d4c42',{n:4,from:pi/4,to:pi/4+2*pi}))+form(ring(tx+2.2,ty+2.1,[2.5,2.4],11.7,[.05,.05],13.1,shingle,{n:4,from:pi/4,to:pi/4+2*pi}));
  const Z=(a,z)=>[tx+1.05+a,ty+4.26,5+z],ink=glow?'#ffe7b4':tone('#3a342e');
  art+=paint([[.1,0],[0,1.2],[.3,2.2],[.75,2.8],[.85,3.3],[1.1,2.9],[1.5,2.6],[2.2,1.8],[2.15,1.4],[1.75,1.35],[1.25,1.6],[1.15,.9],[1.4,0]].map(p=>Z(...p)),ink)+lines([[[.1,.7],[1,.5]],[[.15,1.3],[.95,1.2]],[[.45,2],[1,1.8]],[[.9,2.5],[1.2,2.1]]].map(l=>l.map(p=>Z(...p))),tone(tan),.18)+onSign('ZOO',tx+.75,ty+4.26,2.5,.68,.78,ink,.3)+onSign('PUEBLO',tx+.72,ty+4.26,1.55,.33,.3,ink,.13);
  const gate=tone('#2f3634');
  art+=lines([[32,45.2],[35.4,45.2],[38.8,45.2],[42.2,45.2]].flatMap(([x,y],i,l)=>[[[x,y,0],[x,y,3]],...(l[i+1]&&i!==1?[[[x,y,2.9],[l[i+1][0],y,2.9]],...Array.from({length:7},(_,k)=>[[x,y,.4+k*.38],[l[i+1][0],y,.4+k*.38]])]:[])]),gate,.14)+lines([[32,45.2],[35.4,45.2],[38.8,45.2],[42.2,45.2]].map(([x,y])=>[[x,y,0],[x,y,3.05]]),gate,.3);
  art+=lines([[[1,43.6,1.5],[13,43.6,1.5]],[[42.2,43.6,1.5],[65,43.6,1.5]],...Array.from({length:13},(_,i)=>[[1+i,43.6,0],[1+i,43.6,1.8]]),...Array.from({length:24},(_,i)=>[[42.2+i,43.6,0],[42.2+i,43.6,1.8]])],tone('#3c4a42'),.12);
  art+=umbrellas([[38,31,'#a4574a'],[41.4,33.4,'#d8cba9'],[37.6,34.2,'#4f7286']],tone,glow);
  return art+grove([[3.4,26,1.2],[3,14,1.2],[30,29,1.05],[62.6,18,1.15],[63,30,1.2],[61.4,40,1.2],[53,40.4,1.15],[47.6,41.4,1.1],[36,13.4,1.05]],tone,'#4f8549')+people([[36.4,47.4,'#4f7286'],[39,46.8,'#a4574a'],[34,48.2,'#d9d4c8'],[20,46.8,'#c79a48'],[22.6,31.6,'#5f7d63'],[17,31.4,'#a4574a'],[44,19.6,'#d9d4c8'],[48,20.4,'#4f7286'],[52,20.2,'#c79a48'],[35.6,26,'#8a6f9a'],[57.4,35,'#a4574a'],[14,33.4,'#4f7286']],tone,glow)+lamps([[30,37],[42,38.6],[9.4,28.6],[43,23.4]],tone,glow,2.9);
 }},
 // CSU Pueblo on its hill: the library, wide and pale with bays of blue glass
 // and a block on top, the white colonnade on its brick plaza, and the visitor
 // center with its giant dish.
 csup:{lot:[72,54],ground:'#93a063',scale:1.6,draw({form,tone,glow,lit}){
  const con='#cfc3ab',con2='#b7a98f',roof='#a39c8e',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#55656c'),pave=tone('#cdbfa0'),red='#9a4640',blue='#3f6590';
  let art=paint(oval(36,31,15,9,.03,36),pave)+paint(oval(36,31,12.4,7.44,.045,36),tone('#a9705e'))+lines([[[36,38,.04],[36,48.6,.04]],[[24,29.5,.04],[4,27,.04]],[[48,29.5,.04],[70,27,.04]],[[27,37.5,.04],[20,48.6,.04]],[[44,37.5,.04],[51,48.6,.04]]],pave,2)+lines([10.4,8.2].map(r=>{const l=oval(36,31,r,r*.6,.05,36);return [...l,l[0]]}),tone('#b3a482'),.16);
  const ribs=(x,y,w,d,z,h,step=1.5,c=con)=>lines([...Array.from({length:Math.round(w/step)+1},(_,i)=>[[x+i*w/Math.round(w/step),y+d+.12,z],[x+i*w/Math.round(w/step),y+d+.12,z+h]]),...Array.from({length:Math.round(d/step)+1},(_,i)=>[[x+w+.12,y+i*d/Math.round(d/step),z],[x+w+.12,y+i*d/Math.round(d/step),z+h]])],tone(c,.98),.36);
  const slabs=(x,y,w,d,h,floors,step)=>{const fl=h/floors;return panes([shade(x+w,y,d,h*.8,72)],shadow)+form(cube(x,y,w,d,0,h,con2))+Array.from({length:floors},(_,k)=>panes([patch(front(y+d+.05),x+.4,k*fl+.9,w-.8,fl-1.5),patch(right(x+w+.05),y+.4,k*fl+.9,d-.8,fl-1.5)],dark)).join('')+ribs(x,y,w,d,.3,h-.3,step)+form([...cube(x-.4,y-.4,w+.8,d+.8,h-.1,1,con,roof),...cube(x+w*.3,y+d*.3,w*.3,d*.35,h+.9,1.2,con2,roof)])};
  art+=grove([[3,4,1.2],[4,14,1.2],[22.4,6,1.15],[50,5,1.15],[69,4,1.2],[25.6,13.6,1]],tone,'#64884d');
  // The science hall: a pale box that hangs over a darker ground floor.
  const overhang=(x,y,w,d,h)=>panes([shade(x+w,y,d,h*.8)],shadow)+form(cube(x+1,y+1,w-2.4,d-1.6,0,3,'#9a8a74'))+panes([patch(front(y+d-.56),x+2,.3,2.2,2.1),patch(front(y+d-.56),x+9,.3,3.4,2.1),patch(right(x+w-1.36),y+2,.3,4,2.1)],dark)+form([...cube(x,y,w,d,2.8,h-2.8,'#d8d2c2',roof),...cube(x-.15,y-.15,w+.3,d+.3,h-.3,.5,'#e4dfd1',roof),...cube(x+4,y+2.6,4,3,h+.2,1,con2,roof)])+panes([patch(front(y+d+.05),x+1.2,h-3.4,6.4,2)],tone('#a79c88'))+panes(grid(front(y+d+.08),x+1.4,h-2.9,6,1.1,6,1,.86,.96),dark)+lines([[[x+1.2,y+d+.1,h-3.4],[x+7.6,y+d+.1,h-3.4]]],tone('#ece7da'),.34)+lines([x+8.8,x+12].map(u=>[[u,y+d+.05,3],[u,y+d+.05,h-.4]]),tone('#bdb5a3'),.1)+form([0,1,2].flatMap(i=>cube(x+w,y+1.4+i*2.6,.5,.9,h-3.6,2.4,'#b9ae9a')))+panes([0,1,2].map(i=>patch(right(x+w+.54),y+1.6+i*2.6,h-3.3,.5,1.9)),dark);
  art+=overhang(5,5.6,17,10,8);
  const lx=25,ly=5,lw=25,ld=11,sky=glow?'#ffdc98':lit?tone('#4b4f58'):tone('#55809c');
  // A bay of glass that stands out from the front wall, with its white bars.
  const bay=(x,w,y,z,h,d=.8)=>form(cube(x,y,w,d,z,h,'#4f7690','#dcd5c4'))+panes([patch(front(y+d+.04),x+.15,z+.2,w-.3,h-.5),patch(right(x+w+.04),y+.1,z+.2,d-.15,h-.5)],sky)+lines([...Array.from({length:Math.round(w/.9)-1},(_,i)=>[[x+(i+1)*w/Math.round(w/.9),y+d+.08,z+.2],[x+(i+1)*w/Math.round(w/.9),y+d+.08,z+h-.3]]),...Array.from({length:Math.floor(h/1.3)-1},(_,i)=>[[x+.1,y+d+.08,z+1.3*(i+1)],[x+w-.1,y+d+.08,z+1.3*(i+1)]])],tone('#dfe3e2'),.11);
  const slits=(list,y,z,h)=>panes(list.map(x=>patch(front(y+.04),x,z,.5,h)),dark);
  art+=panes([shade(lx+lw,ly,ld,7.4,72)],shadow)+form(cube(lx,ly,lw,ld,0,7.4,con,roof))+form(cube(lx-.2,ly-.2,lw+.4,ld+.4,7.2,.5,'#dcd1bb',roof));
  art+=panes([shade(lx+18.4,ly+1.6,6,6,lx+lw).map(([a,b])=>[a,b,7.75])],shadow)+form([...cube(lx+8,ly+1.6,10.4,6.4,7.7,7,con,roof),...cube(lx+7.8,ly+1.4,10.8,6.8,14.5,.5,'#dcd1bb',roof)])+form([...cube(lx+9,ly+2.4,2.6,2.6,15,1.2,'#9a7a64','#8a7462'),...cube(lx+14.6,ly+2.4,2.6,2.6,15,1.2,'#9a7a64','#8a7462')])+lines([[[lx+9.6,ly+3.4,16.2],[lx+9.6,ly+3.4,18.6]],[[lx+10.8,ly+3.4,16.2],[lx+10.8,ly+3.4,17.8]]],tone('#8b979b'),.13);
  art+=bay(lx+12,3.4,ly+8,8.2,6,.3)+slits([lx+10,lx+17],ly+8,9,1.5)+slits([lx+10,lx+17],ly+8,12,1.5)+panes([0,1,2].map(i=>patch(right(lx+18.44),ly+2.6+i*1.8,9.6,.5,3.6)),dark);
  art+=panes([patch(front(ly+ld+.04),lx+.5,2.7,lw-1,.8),patch(right(lx+lw+.04),ly+.5,2.7,ld-1,.8)],dark)+slits([lx+7.4,lx+8.6,lx+11.4,lx+12.8,lx+20.4,lx+21.6],ly+ld,4.4,1.8)+panes([0,1,2,3].map(i=>patch(right(lx+lw+.04),ly+1.6+i*2.3,4.4,.5,1.8)),dark);
  art+=bay(lx+1.6,4.6,ly+ld,0,7.9)+bay(lx+14.4,4.2,ly+ld,.4,6.6,.5)+bay(lx+22.6,2,ly+ld,0,6.4)+onSign('CSU PUEBLO',lx+7,ly+ld+.06,.6,.47,.62,glow?'#ffe7b4':tone(blue),.2);
  art+=slabs(53,7,15,10,6.6,2)+form([...cube(52.4,16.6,16.2,3.2,3.4,.5,blue,'#5a7ea5')])+lines([53,58,63,68].map(x=>[[x,19.4,0],[x,19.4,3.4]]),tone(con),.4);
  // The white colonnade on its plaza of brick.
  const col=a=>[36+3.9*Math.cos(a),31.4+2.9*Math.sin(a)],posts=list=>form(list.flatMap(a=>{const [x,y]=col(a);return [...ring(x,y,[.42,.42],.6,[.34,.34],4.9,'#ece6d8',{n:10}),...ring(x,y,[.6,.6],4.7,[.6,.6],5.1,'#f4efe2',{n:10})]}));
  const around=[0,1,2,3,4,5,6,7].map(i=>pi/8+i*pi/4).sort((a,b)=>near(col(a))-near(col(b)));
  art+=panes([oval(38.2,30,5.8,4.1,.06,28)],shadow)+form([...ring(36,31.4,[5.2,4],0,[5.2,4],.3,'#d8d0be',{n:30}),disc(36,31.4,5.2,4,.3,'#d8d0be',30),...ring(36,31.4,[4.6,3.5],.3,[4.6,3.5],.6,'#ece6d8',{n:30}),disc(36,31.4,4.6,3.5,.6,'#c9bfa8',30)])+posts(around.slice(0,4))+form(ring(36,31.4,[1.4,1.1],.6,[1.4,1.1],1.1,'#b7a98f',{n:16}))+form([disc(36,31.4,1.4,1.1,1.1,'#cfc3ab',16)])+posts(around.slice(4));
  // Its flat round roof is open in the middle.
  art+=form([...ring(36,31.4,[4.7,3.6],5.1,[4.7,3.6],5.9,'#ece6d8',{n:32}),...ring(36,31.4,[5,3.9],5.9,[5,3.9],6.2,'#f4efe2',{n:32}),disc(36,31.4,5,3.9,6.2,'#e2dccd',32)])+paint(oval(36,31.4,2.7,2.05,6.23,24),tone('#a99c86'))+paint(oval(36.1,31.7,2.45,1.75,6.24,24),tone('#8f7f6c'));
  const kx=25.6,ky=33.6;
  art+=panes([shade(kx+1.4,ky,1.4,6)],shadow)+form([...cube(kx,ky,1.4,1.4,0,9,con),...cube(kx-.5,ky-.5,2.4,2.4,7.4,2.6,red,con)])+[front(ky+1.95),right(kx+1.95)].map((p,i)=>paint(Array.from({length:16},(_,k)=>p((i?ky:kx)+.7+.9*Math.cos(k*pi/8),8.7+.9*Math.sin(k*pi/8))),glow?'#fff3d2':tone('#f1ecdc'))+lines([[p((i?ky:kx)+.7,8.7),p((i?ky:kx)+.7,9.4)],[p((i?ky:kx)+.7,8.7),p((i?ky:kx)+1.15,8.6)]],tone('#3b3a38'),.14)).join('');
  // Low halls in front, one with a round lecture room.
  art+=slabs(4,37,14,8,5,1,1.4);
  // The visitor center: gray walls, a white band and a tower of red brick, with
  // the dish on its lattice beside it.
  const dish=(x,y,z,r)=>{const t=.62,n=[Math.cos(t)*.5,Math.cos(t)*.62,Math.sin(t)],u=[.78,-.63,0],v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
   const at=(a,q,h)=>[0,1,2].map(k=>[x,y,z][k]+r*q*(Math.cos(a)*u[k]+Math.sin(a)*v[k])+h*n[k]),rim=q=>Array.from({length:26},(_,i)=>at(i*pi/13,q,.9*q*q));
   return panes([oval(x+2,y-1,r*1.1,r*.7,.05,20)],shadow)+lines([[-1.5,1.3],[1.5,1.3],[1.5,-1.3],[-1.5,-1.3]].flatMap(([a,b],i)=>[[[x+a*1.3,y+b*1.3,0],[x+a*.5,y+b*.5,z]],[[x+a*1.3,y+b*1.3,0],[x+[b,-a][0]*.6,y-a*.6,z*.7]]]),tone('#565c5e'),.24)+paint(rim(1),tone('#e6e3da'))+paint(rim(.72),tone('#d6d4cb'))+paint(rim(.4),tone('#c6c5bd'))+lines([0,1,2,3,4,5].map(i=>[at(i*pi/6,1,.9),at(i*pi/6,.5,.25),at(0,0,0),at(i*pi/6+pi,.5,.25),at(i*pi/6+pi,1,.9)]),tone('#a9aaa4'),.1)+lines([[...rim(1),rim(1)[0]]],tone('#9a9c97'),.18)+lines([0,2,4].map(i=>[at(i*pi/3,.8,.6),at(0,0,2.6)]),tone('#6b7073'),.14)+line([at(0,0,2.4),at(0,0,2.9)],tone('#565c5e'),.5)};
  const vx=55.4,vy=37.4;
  art+=dish(vx+.6,vy+.6,6.6,4.5);
  art+=panes([shade(vx+15,vy+3,6,4)],shadow)+form(cube(vx,vy+4,5.4,5.4,0,2.8,'#b9b0a0','#a39c8e'))+form([...cube(vx+5,vy+3,8,6.4,0,5,'#c9c2b2',roof),...cube(vx+4.8,vy+2.8,8.4,6.8,3.9,1.5,'#ece8dd','#b5b0a4')])+panes([patch(front(vy+9.64),vx+5.4,4.1,7.2,.7),patch(front(vy+9.44),vx+5.6,1,2.6,1.9),patch(front(vy+9.44),vx+10.8,.1,1.8,2.9),patch(right(vx+13.24),vy+3.4,4.1,5.6,.7),patch(right(vx+13.04),vy+4,1,4.4,1.9)],dark)+form(cube(vx+8.6,vy+8.8,1.9,1.5,0,7,'#a4634e','#8a5443'))+form([...cube(vx+13,vy+5,3,4.4,0,2.9,'#b9b0a0','#a39c8e')]);
  // A wolf on a stone, for the ThunderWolves.
  art+=form(cube(43.4,39.4,4.4,2,0,1.3,con2,con))+paint([[0,0],[.15,1],[-.5,1.4],[-.7,1.05],[-.4,1.7],[1.5,1.8],[2.1,2.6],[2.15,3.2],[2.4,2.9],[3.2,2.75],[3.15,2.4],[2.6,2.2],[2.3,1.3],[2.25,0],[1.95,0],[1.85,1],[.6,.95],[.4,0]].map(([a,b])=>[44.2+a,40.9,1.3+b]),tone('#4c565c'));
  art+=paint(slab(0,49.8,72,4.2,.05),tone('#5f6467'))+lines(Array.from({length:12},(_,i)=>[[1+i*5.7,51.9,.07],[4+i*5.7,51.9,.07]]),tone('#d9c58a'),.17)+form([...cab(10,50.3,'#d9d4c8'),...cab(40,52.3,red),...cab(60,50.3,blue)]);
  return art+grove([[24.6,22,1.1],[49,22,1.1],[6,31,1.1],[13,32,1.15],[67,30.4,1.1],[23,40,1.05],[22,46.4,1.1],[30,44,1.1],[41,46,1.1],[50.2,46.4,1],[2.6,47.6,1.1]],tone,'#64884d')+people([[24.6,27.4,red],[26.2,26.6,blue],[43.4,27,'#d9d4c8'],[45.4,30.6,'#c79a48'],[28.6,32.6,blue],[32.6,37.4,'#5f7d63'],[39.4,37.4,red],[36.4,42,'#d9d4c8'],[35,46.4,blue],[16,29,'#c79a48'],[56,29.4,red],[20,35,'#d9d4c8']],tone,glow)+lamps([[31,38.4],[41.6,38.2],[14,26.4],[48.4,28]],tone,glow,3.2);
 }},
 // The ThunderBowl at CSU Pueblo: stands on both sides of a bright field on
 // the edge of the prairie, with the press box and red and blue seats.
 thunderbowl:{lot:[68,54],ground:'#b0a06c',scale:1.6,flood:true,beams:[[9,7.2,17.4],[59,7.2,17.4]],draw({form,tone,glow,lit,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),red='#9a4640',blue='#3f6590',con='#cfc3ab',dark=glow?'#ffdc98':lit?tone('#4b555a'):tone('#55656c'),crowd=['#a4574a','#4f7286','#c79a48','#d9d4c8','#3f6590','#9a4640'];
  // The running track and the field inside it.
  const track=r=>{const pts=[];for(const [cx,s] of [[48,-pi/2],[20,pi/2]])for(let i=0;i<=12;i++){const a=s+pi*i/12;pts.push([cx+(r)*Math.cos(a),27+(r)*Math.sin(a)])}return pts};
  let art=paint(track(13.4).map(p=>[...p,.03]),tone('#c9bda0'))+paint(track(12.2).map(p=>[...p,.05]),tone('#a5584a'))+lines([11.5,10.8,10.1].map(r=>{const t=track(r).map(p=>[...p,.06]);return [...t,t[0]]}),tone('#dcb5a4'),.1)+paint(track(9.3).map(p=>[...p,.07]),tone('#5b9458'));
  const fx=16,fy=20.6,fw=36,fd=12.8;
  art+=panes(Array.from({length:6},(_,i)=>slab(fx+3+i*5,fy,2.5,fd,.08)),tone('#67a262'))+paint(slab(fx,fy,3,fd,.09),tone(red))+paint(slab(fx+fw-3,fy,3,fd,.09),tone(blue))+lines([[[fx,fy,.1],[fx+fw,fy,.1],[fx+fw,fy+fd,.1],[fx,fy+fd,.1],[fx,fy,.1]],...Array.from({length:11},(_,i)=>[[fx+3+i*3,fy,.1],[fx+3+i*3,fy+fd,.1]])],tone('#eef0e6'),.14);
  art+=paint([[-1.5,-.9],[.2,-1.5],[-.3,-.4],[1.5,-.5],[-.6,1.5],[-.1,.2],[-1.6,.3]].map(([a,b])=>[34+a*1.2,27+b*1.2,.11]),tone('#e6e4dc'));
  const goal=x=>lines([[[x,27,.1],[x,27,2]],[[x,25.6,2],[x,28.4,2]],[[x,25.6,2],[x,25.6,4.8]],[[x,28.4,2],[x,28.4,4.8]]],tone('#e2c04c'),.24);
  // The main stand behind the field, its press box and the tunnel.
  const rows=10,ry=i=>12.9-i*1,rz=i=>1+i*.82,sx=13,sw=42;
  const fans=(n,yy,zz,x0,w,seed)=>playing?people(Array.from({length:n},(_,i)=>{const r=i%8;return [x0+.6+dice(i+seed)*(w-1.2),yy(r),crowd[i%6],zz(r)]}),tone,glow):'';
  const stand=form([...Array.from({length:rows},(_,i)=>[...cube(sx,ry(i)-1,15,1,0,rz(i),i%2?'#8c403a':red,'#c9a49a'),...cube(sx+15.6,ry(i)-1,10.8,1,0,rz(i),i%2?con:'#bdb098','#dcd2bd'),...cube(sx+27,ry(i)-1,15,1,0,rz(i),i%2?'#395b82':blue,'#a5b6c8')]).flat()]);
  const mast=(x,y,z=17.4)=>line([[x,y,0],[x,y,z]],tone('#8b979b'),.5)+form(cube(x-2.4,y-.3,4.8,.6,z-1.1,2.2,'#6b767a'))+lines([0,1].flatMap(r=>[0,1,2,3].map(i=>[[x-1.7+i*1.13,y+.34,z-.55+r*1.05],[x-1.65+i*1.13,y+.34,z-.55+r*1.05]])),glow?'#fffbe0':tone('#eef0e6'),.82);
  art+=mast(9,7)+mast(59,7)+panes([shade(sx+sw,2.9,10,9,68)],shadow)+stand+fans(74,r=>ry(r)-.5,r=>rz(r),sx,sw,3);
  art+=panes([shade(46,1,3.6,8,68).map(([a,b])=>[a,b,9.3])],shadow)+lines([21,26.6,32,37.4,42.8].map(x=>[[x,3.9,8],[x,3.9,10]]),tone('#8b979b'),.4)+form(cube(20,.6,28,3.6,9.4,3.4,con,'#a39c8e'))+panes([patch(front(4.24),20.6,10.5,26.8,1.6),patch(right(48.04),1,10.5,2.8,1.6)],dark)+lines(Array.from({length:12},(_,i)=>[[22.8+i*2.24,4.26,10.5],[22.8+i*2.24,4.26,12.1]]),tone(con),.16)+form(cube(19.6,.4,28.8,4.2,12.8,.3,blue,'#a39c8e'));
  // The scoreboard at the right end.
  const bx=63.4;
  art+=lines([22.6,31.4].map(y=>[[bx,y,0],[bx,y,5]]),tone('#6b767a'),.6)+form(cube(bx-.5,21,1,12,5,6,'#2f3a40'))+panes([patch(right(bx+.54),21.6,5.6,10.8,4.8)],tone('#3b474d'));
  art+=goal(fx-.4)+goal(fx+fw+.4);
  const team=(list,c)=>list.map(([a,b])=>[34+a,27+b,c,.1]);
  if(playing)art+=people([...team([[-7,-3],[-6.4,-1],[-6.6,1],[-7,3.4],[-8.6,.2],[-10,-.6]],red),...team([[-4.6,-3],[-5,-.8],[-5,1.2],[-4.4,3.4],[-3,.4],[-1,-2]],'#d9d4c8')],tone,glow)+people([[20,18.6,red],[24,18.4,red],[28,18.6,red],[32,18.4,red],[38,35.2,'#d9d4c8'],[42,35.4,'#d9d4c8'],[46,35.2,'#d9d4c8']],tone,glow);
  // The near stand, seen from behind.
  const ny=i=>41.2+i,nz=i=>1+i*.7,nx=19,nw=30;
  art+=form([...Array.from({length:6},(_,i)=>cube(nx,ny(i),nw,1,0,nz(i),i===5?'#8f8674':con,i%3?blue:'#c9d0d4')).flat()])+fans(30,r=>ny(r%5)+.5,r=>nz(r%5),nx,nw,40)+form(cube(nx,47.2,nw,.3,0,5.6,'#8c8472',con))+lines(Array.from({length:11},(_,i)=>[[nx+i*3,47.54,0],[nx+i*3,47.54,5.6]]),tone('#6f6858'),.3)+lines([[[nx,47.56,2.8],[nx+nw,47.56,2.8]]],tone('#6f6858'),.22)+panes([shade(nx+nw,41.2,6,5,68)],shadow)+form(cube(nx+1.4,47.5,nw-2.8,.3,1.5,2.9,'#3f5a78','#8c8472'))+onSign('THUNDERBOWL',nx+2.8,47.86,1.95,1.48,1,on('#f0ead8'),.34);
  // Gate, tickets, the parking lot and prairie grass.
  art+=mast(9,45.6,15.6)+mast(59,45.6,15.6)+paint(slab(8,49,52,5,.04),tone('#6b6f6e'))+lines(Array.from({length:17},(_,i)=>[[9+i*3.1,51.2,.06],[9+i*3.1,54,.06]]),tone('#d5d4c8'),.12)+form([9.6,15.8,22,31.3,37.5,46.8].flatMap((x,i)=>cube(x,51.3,1.3,2.5,.2,.7,['#d9d4c8',red,blue,'#5f7d63','#c79a48','#d9d4c8'][i]).concat(cube(x+.1,51.9,1.1,1.3,.9,.5,'#2f3b40'))));
  art+=lines([[3,14],[5,24],[2.6,33],[6,39],[3.4,48],[64,42],[66,47],[62,51],[66,12],[64.6,17]].map(([x,y])=>[[x,y,.3],[x+.02,y,.34]]),tone('#8f9a5e'),1.1);
  return art+people([[14,48.2,red],[20,48.6,blue],[34,48.5,'#d9d4c8'],[52,48.3,'#c79a48']],tone,glow);
 }},
 // Pueblo Mall: a low mall from the 1970s with a tall glass entrance, a food
 // court, big stores at the ends, and its wide parking lot.
 pbmall:{lot:[72,52],ground:'#84878a',scale:1.55,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),sand='#cdb592',sand2='#b79b78',clay='#a8674f',teal='#4f7f80',roof='#bcb5a5',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#5f8288');
  let art=paint(slab(1,1,70,26,.03),tone('#b9b09b'));
  const store=(x,y,w,d,h,c,band)=>panes([shade(x+w,y,d,h,72)],shadow)+form([...cube(x,y,w,d,0,h,c,roof),...cube(x-.2,y-.2,w+.4,d+.4,h-1.3,.7,band,roof),...cube(x-.2,y-.2,w+.4,d+.4,h,.5,c,roof)])+lines(Array.from({length:Math.floor(w/3)},(_,i)=>[[x+1.5+i*3,y+d+.03,.2],[x+1.5+i*3,y+d+.03,h-1.4]]),tone(sand2,.94),.12);
  const ac=(x,y,z)=>form([...cube(x,y,2.2,1.6,z,1,'#a3a59d','#8d908a')]);
  art+=store(4,3,62,15,6.4,sand,clay)+[[12,6],[22,9],[30,5],[49,6],[56,10],[40,8]].map(([x,y])=>ac(x,y,6.9)).join('')+form([...pitched(flat,10,13.4,46,3.4,6.9,1.7,glow?'!#ffe7b4':'#8fb3b8','#8fb3b8',{hip:1.4})])+lines(Array.from({length:22},(_,i)=>[[12+i*2,13.43,6.95],[12+i*2,11.7,8.6]]),tone('#dfe2dc'),.12);
  const doors=(x,y,w,h=2.6)=>panes(grid(front(y+.05),x,.1,w,h,Math.round(w/1.3),1,.86,.97),dark);
  art+=store(1.6,7,15,15,8.6,'#d9c8a8',teal)+form(cube(5.6,22,7,1.6,0,4.6,teal,'#6f9a9a'))+doors(6.2,23.6,5.8,3)+onSign('SHOES',6.2,23.66,3.5,.78,.42,on('#f3ead6'),.18);
  art+=store(55,7,15,15,9,'#b98a6a','#e0d2b2')+form(cube(59,22,7,1.6,0,4.8,'#e0d2b2',roof))+doors(59.6,23.6,5.8,3)+onSign('SPORTS',59.9,23.66,3.7,.62,.4,on(clay),.18);
  art+=form(cube(18,18,13,2.4,0,5,'#d9c8a8',roof))+doors(18.6,20.4,11.8,3)+form(cube(42,18,12,2.4,0,5,'#c99a78',roof))+doors(42.6,20.4,10.8,3)+[18,42].map((x,k)=>form(Array.from({length:4},(_,i)=>[[[x+.4+i*3.05,20.4,4.1],[x+3.2+i*3.05,20.4,4.1],[x+3.2+i*3.05,21.9,3.2],[x+.4+i*3.05,21.9,3.2]],[clay,teal,'#c79a48','#4f7286'][(i+k)%4],[0,.5,1]]))).join('');
  // The main entrance: a wall of pale stone with the name in red, a trellis of
  // red wood above it, and tall clay pots by the doors.
  const ex=27.6,ew=16.8,ey=22.8,wood='#9a5642';
  art+=panes([shade(ex+ew,17,5.8,8)],shadow)+form([...cube(ex,17,ew,5.8,0,9.4,'#d3cab6',roof),...cube(ex-.2,16.8,ew+.4,6.2,9.4,.4,'#a4473f',roof)])+lines([...Array.from({length:5},(_,k)=>[[ex,ey+.03,4.9+k*.9],[ex+ew,ey+.03,4.9+k*.9]]),...Array.from({length:5},(_,k)=>[[ex+ew+.03,17,.9+k*1.8],[ex+ew+.03,ey,.9+k*1.8]])],tone('#b5aa94'),.1)+doors(ex+1,ey,ew-2,3.5)+lines([[[ex+1,ey+.08,2.3],[ex+ew-1,ey+.08,2.3]]],tone('#6a5a50'),.16)+form(cube(ex-.3,ey,ew+.6,.9,3.7,.7,wood,'#b87058'))+
   paint([front(ey+.06)(ex+2,9.1),front(ey+.06)(ex+ew-2,9.1),front(ey+.06)(ex+ew-3,4.7),front(ey+.06)(ex+3,4.7)],on('#dcb878',.98))+onSign('PUEBLO',ex+4.5,ey+.12,7.05,1.05,.52,on('#b23b34'),.3)+onSign('MALL',ex+5.9,ey+.12,5.1,1.05,.52,on('#b23b34'),.3)+
   lines([ex+.3,ex+5.6,ex+11,ex+ew-.3].map(x=>[[x,ey+.3,4.4],[x,ey+.3,11]]),tone(wood),.3)+lines([[[ex-1,18.6,11],[ex+ew+1,18.6,11]],[[ex-1,ey+.3,11],[ex+ew+1,ey+.3,11]]],tone('#8a4b3a'),.46)+lines(Array.from({length:13},(_,i)=>[[ex-.4+i*1.47,17.6,11.5],[ex-.4+i*1.47,ey+1.2,11.5]]),tone(wood),.36)+
   form([0,1,2].flatMap(i=>ring(ex+4.3+i*4.1,ey+1.5,[.42,.42],0,[.6,.6],1.1,'#a05a46',{n:10}).concat([disc(ex+4.3+i*4.1,ey+1.5,.55,.55,1.1,'#6f8f4f',10)])));
  // Sidewalk, planters and the lanes of the lot.
  art+=paint(slab(1,23.6,70,3.4,.05),tone('#cabfa6'))+paint(slab(34.6,27,2.8,21,.05),tone('#cabfa6'))+lines([33,42].flatMap(y=>[3,39].flatMap(x=>[[[x,y,.05],[x+30,y,.05]],...Array.from({length:13},(_,i)=>[[x+i*2.5,y-2.7,.05],[x+i*2.5,y+2.7,.05]])])),tone('#d5d4c8'),.12);
  const cars=['#d9d4c8','#a4574a','#4f7286','#5f7d63','#c79a48','#6d777a'],bays=[];for(const y of [30.5,33.4,39.5,42.4])for(const x of [3,39])for(let i=0;i<12;i++)if(dice(x+y*3+i*7)<.62)bays.push([x+.55+i*2.5,y,cars[Math.floor(dice(i*5+y+x)*6)]]);
  art+=form(bays.flatMap(([x,y,c])=>[...cube(x,y,1.4,2.3,.2,.65,c),...cube(x+.12,y+.5,1.16,1.3,.85,.5,'#2f3b40',c)]));
  // The sign by the highway.
  art+=paint(slab(0,48.4,72,3.6,.05),tone('#5f6467'))+lines(Array.from({length:12},(_,i)=>[[1+i*5.7,50.2,.07],[4+i*5.7,50.2,.07]]),tone('#d9c58a'),.17)+form([...cab(12,48.8,'#d9d4c8'),...cab(50,50.5,'#4f7286')]);
  return art+grove([[3,25.3,.8],[15.6,25.3,.85],[22,25.3,.8],[25.6,25.5,.8],[46.4,25.3,.85],[50,25.3,.8],[57,25.3,.85],[68,25.3,.85],[36,29.4,.85],[36,37.4,.85],[36,45.6,.85],[3,46.6,1],[18,46.8,1],[31,46.8,1],[45,46.8,1],[57,46.8,1]],tone,'#5f8f52')+people([[31,26,'#a4574a'],[35.4,26.2,'#4f7286'],[41.6,25.6,'#d9d4c8'],[9,25.4,'#c79a48'],[62,25.4,'#8a6f9a'],[25,24.8,'#5f7d63'],[47,24.8,'#a4574a'],[35.4,33,'#d9d4c8'],[36.6,41,'#4f7286']],tone,glow)+lamps([[18,37],[54,37],[8,37],[64,37]],tone,glow,4.6)+form([...cube(65,45.2,.8,.8,0,8,sand),...cube(69,45.2,.8,.8,0,8,sand),...cube(64,45,6.8,1.1,5.4,4,teal,sand)])+onSign('MALL',64.7,46.14,6.2,.98,1.1,on('#f3ead6'),.32);
 }},
 // Lake Pueblo: blue water below bluffs of sandstone over dark shale, the marina
 // with rows of white boats, a boat ramp and a beach.
 lakepueblo:{lot:[74,54],ground:'#c2ab78',scale:1.65,draw({form,tone,glow,rock,boat,glass}){
  const water=tone('#3f7f96'),deep=tone('#367189'),sand=tone('#d9c594');
  const shore=[[0,17],[8,15.6],[14,18],[20,16],[30,17],[40,14],[52,15],[60,12.6],[74,13]],near=[[74,40],[66,41.6],[58,39.6],[49,42],[40,40],[31,43.4],[22,41.4],[13,45],[6,43],[0,45]];
  let art=paint([...shore.map(([x,y])=>[x,y-1.3,.02]),...near.map(([x,y])=>[x,y+1.5,.02])],sand)+paint([...shore,...near].map(p=>[...p,.04]),water)+paint([[0,24],[16,22.4],[34,23],[52,20.6],[74,20],[74,31],[56,32],[40,34],[22,33.6],[0,37]].map(p=>[...p,.05]),deep);
  art+=crests([[5,21,3],[13,26,2.6],[6,31,3],[17,35,2.4],[28,20,2.6],[61,17,3],[68,24,2.6],[57,35,3],[69,34,2.6],[8,39,2.4],[50,37,2.6]],tone('#8fbccb'));
  // Bluffs on the far shore: grassy slopes, a band of dark shale and a cap of
  // tan sandstone on top.
  const bluff=(foot,high,tx=.5,ty=.42)=>{const cx=foot.reduce((s,p)=>s+p[0],0)/foot.length,cy=Math.min(...foot.map(p=>p[1])),pull=(k,z)=>foot.map(([x,y],i)=>[x<1?x:x>73?x:x+(cx-x)*k*tx,y+(cy-y)*k*ty,z+(z>1?(i%3)*.22:0)]);
   return rock(pull(0,0),pull(.55,high*.5),['#a3a06a','#948f5e','#aca873'])+rock(pull(.55,high*.48),pull(.66,high*.72),['#77786c','#6a6b62','#808074'],{step:.6,seam:'#5f6058',width:.1})+rock(pull(.56,high*.7),pull(.62,high),['#cdb27c','#b99a66','#d6be8c'],{step:.9,seam:'#9a7d50',width:.14})};
  art+=bluff([[0,1],[13,.6],[20,4],[18.6,11],[9,14],[0,13.4]],6.4)+bluff([[20,1],[36,.6],[45,4],[41,10.6],[29,13],[20,9]],5)+bluff([[45,1],[62,.6],[74,.8],[74,10],[62,10.4],[50,11.4],[43,6]],7.2);
  const shrubs=[[3,13.6],[6.4,12.4],[12,13.6],[16.4,11.6],[20.4,12.6],[24.6,12.6],[30,13.8],[35.4,12.4],[41,11.2],[46,11.6],[54,12],[58.6,11],[64,11],[70,11]];
  art+=grove(shrubs.map(([x,y],i)=>[x,y,.5+(i%3)*.1]),tone,'#55703f')+[[6.4,[[5,4.6,.5],[9.6,5.4,.6],[12,3.6,.5]]],[5,[[27,4.4,.55],[33,3.6,.5]]],[7.2,[[52,3.4,.55],[59,4.4,.6],[65,2.8,.5],[70,4.2,.55]]]].map(([z,l])=>lift(grove(l,tone,'#55703f'),z+.2)).join('')+lines([[5,10.6],[9.6,11.4],[14.4,9],[27,11],[33,11],[39,8.6],[52,9.6],[58,8.8],[66,8.8],[71,8.4]].map(([x,y],i)=>[[x,y,.9+(i%2)*.3],[x+.02,y,.95+(i%2)*.3]]),tone('#5f7546'),.9);
  // The marina: a floating pier with slips on both sides.
  const px=33,wood='#b79a70';
  const dock=(x,y,w,d)=>paint([[x+.6,y+d,.07],[x+w+.6,y+d-.3,.07],[x+w+.6,y-.3,.07],[x+.6,y-.3,.07]],shadow)+form(cube(x,y,w,d,.12,.36,wood,'#cbb288'));
  const sail=(x,y,c,flip=1)=>{const hull=[[-2.1,-.55],[1.1,-.6],[2.5,0],[1.1,.6],[-2.1,.55]].map(([u,v])=>[x+u*flip,y+v]);return panes([hull.map(([a,b])=>[a+.6,b-.25,.08])],shadow)+form(prism(hull,.1,.65,'#ece8dc','#d8cba9'))+form(cube(x-.9,y-.3,1.6,.6,.75,.4,'#5d7f8a','#ece8dc'))+lines([[[x+.3*flip,y,.8],[x+.3*flip,y,7]],[[x+.3*flip,y,1.9],[x-1.9*flip,y,1.9]]],tone('#e6e4dc'),.18)+line([[x+.2*flip,y,2.08],[x-1.8*flip,y,2.08]],tone(c),.36)+lines([[[x+.3*flip,y,6.9],[x+2.4*flip,y,.8]],[[x+.3*flip,y,6.9],[x-2*flip,y,.8]]],tone('#cfd2cc'),.07)};
  const motor=(x,y,c)=>{const hull=[[-1.8,-.65],[1,-.65],[2.2,0],[1,.65],[-1.8,.65]].map(([u,v])=>[x+u,y+v]);return panes([hull.map(([a,b])=>[a+.5,b-.2,.08])],shadow)+form(prism(hull,.1,.75,c,'#ece8dc'))+form(cube(x-.6,y-.45,1.1,.9,.85,.6,'#33464f','#ece8dc'))};
  // Cabin cruisers, white with a stripe and dark glass.
  const cruiser=(x,y,c,flip=1)=>{const hull=[[-2.2,-.7],[.9,-.72],[2.4,0],[.9,.72],[-2.2,.7]].map(([u,v])=>[x+u*flip,y+v]);return panes([hull.map(([a,b])=>[a+.6,b-.25,.08])],shadow)+form(prism(hull,.1,.9,'#e9e6dc','#f1eee4'))+lines([[[x-2.1*flip,y+.72,.62],[x+.9*flip,y+.74,.62]]],tone(c),.17)+form([...cube(x-1,y-.5,1.9,1,1,.75,'#3c4f58','#f1eee4'),...cube(x-.8,y-.4,1.1,.8,1.75,.14,c)])+line([[x-.9,y,1.8],[x-.9,y,3]],tone('#cfd2cc'),.09)};
  // Piers run out from the near shore, the farthest boats first.
  const pier=(x,seed)=>{let out=dock(x,19,1.5,23);for(let i=0;i<6;i++){const y=20.2+i*3.4,c=['#4f7286','#a4574a','#5f7d63','#c79a48'][(i+seed)%4];out+=dock(x-5,y+1.5,5,.45)+dock(x+1.5,y+1.5,5,.45)+((i+seed)%4===1?sail(x-2.7,y+.5,c):cruiser(x-2.6,y+.5,c))+((i+seed)%5===2?sail(x+4,y+.5,c,-1):cruiser(x+4,y+.5,c,-1))}return out};
  art+=pier(px,0)+pier(px+15,2);
  // Out on the water, under sail.
  art+=boat(10,24.4,'#a4574a',{sail:'#f1ece0',size:1.25})+boat(20,29.6,'#4f7286',{sail:'#d8b26a',size:-1.1})+boat(65,28.4,'#5f7d63',{sail:'#f1ece0',size:1.2})+motor(66,20,'#a4574a')+lines([[[63.8,20,.07],[59,19,.07]],[[63.8,20.2,.07],[59,21.4,.07]]],tone('#cfe3e8'),.24);
  // The marina house with its deck, the ramp, and the road.
  art+=paint(slab(0,49.4,74,4.6,.04),tone('#6a6b69'))+lines(Array.from({length:13},(_,i)=>[[1+i*5.8,51.7,.06],[4+i*5.8,51.7,.06]]),tone('#d9c58a'),.17)+paint([[56,38.6,.06],[61,38.4,.06],[62.4,49.6,.06],[55.6,49.6,.06]],tone('#b9b4a8'))+lines([1,2,3,4,5].map(i=>[[56.2,38.6+i*1.1,.07],[61.4,38.4+i*1.1,.07]]),tone('#9f9a8e'),.12);
  art+=panes([shade(46,43.4,4.6,4.6)],shadow)+form([...cube(36,43,11,5,0,3.4,'#8fa3a0'),...pitched(flat,35.4,48.6,12.2,6.2,3.4,2.4,'#a4574a','#8fa3a0',{hip:1.2})])+panes([...grid(front(48.04),36.6,.7,9.8,2.2,6,1,.76,.95),...grid(right(47.04),43.5,.7,4,2.2,3,1,.76,.95)],glass);
  art+=form([...cube(57.3,42.4,2,3.4,.4,.8,'#d9d4c8'),...cube(57.5,46,1.7,3,.3,.7,'#4f7286'),...cube(57.65,46.8,1.4,1.5,1,.6,'#2f3b40','#4f7286')]);
  art+=umbrellas([[9,46.4,'#a4574a'],[13,47.4,'#4f7286'],[17.4,45.2,'#c79a48'],[22.4,45.6,'#5f7d63']],tone,glow)+lines([[10.4,47.4],[14.6,48.2],[18.8,46.4],[24,46.6]].map(([x,y])=>[[x,y,.1],[x+1.4,y,.1]]),tone('#a4574a'),.55);
  art+=form([...cab(9,50,'#a4574a'),...cab(41,52,'#d9d4c8'),...cab(66,50,'#c79a48')])+lines([[3,48],[28,47.4],[33,48.4],[50,47.6],[52.6,45.4],[65,46],[69,47.6],[72,44],[20,13],[43,11.6]].map(([x,y])=>[[x,y,.3],[x+.02,y,.34]]),tone('#8f9a62'),1.1);
  return art+grove([[30,45.4,.95],[50,44.4,1],[64.6,43.6,1],[70,45.4,1.05],[2.6,46.8,.95]],tone,'#6f8c50')+people([[11.4,45.6,'#4f7286'],[15.6,46.4,'#a4574a'],[20.6,44.4,'#d9d4c8'],[25.6,45,'#c79a48'],[34.4,46,'#5f7d63'],[49,46.2,'#a4574a'],[33.7,36,'#d9d4c8',.5],[48.6,30,'#a4574a',.5]],tone,glow)+lamps([[34,43.4],[54.4,47.6]],tone,glow,3);
 }},
 // The Mesa Drive-In: a big white screen, rows of cars on low mounds, the
 // snack bar with its projector, and the old sign on the road.
 mesadrivein:{lot:[70,54],ground:'#a89b7c',scale:1.55,draw({form,tone,glow,playing}){
  const on=(hex,by)=>glow?hex:tone(hex,by),red='#a4574a',teal='#4f7f80',cream='#eee6d2',show=glow||playing;
  // The screen stands in the far corner on a steel frame.
  const sx=11,sw=42,sy=6.4,z0=5,sh=17;
  let art=grove([[3,5,1.2],[6.4,11,1.1],[60,4,1.2],[65,8,1.15]],tone,'#6f8c50')+panes([[[sx+2,sy+.4,.05],[sx+sw+4,sy-.4,.05],[sx+sw+8,sy-5,.05],[sx+7,sy-5,.05]]],shadow)+lines([0,1,2,3,4,5].flatMap(i=>[[[sx+2+i*7.6,sy-.4,0],[sx+2+i*7.6,sy-.4,z0+sh]],[[sx+2+i*7.6,sy-5,0],[sx+2+i*7.6,sy-.4,z0+sh*.7]]]),tone('#6b767a'),.5)+form(cube(sx-.6,sy-.8,sw+1.2,1.2,z0-.7,sh+1.4,teal,'#6f9a9a'));
  const F=front(sy+.44);
  // By night a western plays: hills, a big moon and a rider.
  art+=paint(patch(F,sx,z0,sw,sh),show?'#4a5f86':tone('#eceae2'));
  if(show){
   const s=pts=>pts.map(([a,z])=>F(sx+a,z0+z));
   art+=panes([patch(F,sx,z0,sw,7.4)],'#8a5f7c')+panes([patch(F,sx,z0,sw,5.4)],'#c9805f')+paint(s(Array.from({length:18},(_,i)=>[31+2.9*Math.cos(pi*i/9),11+2.9*Math.sin(pi*i/9)])),'#f3e2b4');
   art+=paint(s([[0,0],[0,5.4],[4,7.4],[7,7.2],[8,4.8],[12,4.4],[15,8.6],[20,8.8],[21.6,5],[28,4.2],[34,5.6],[42,4.4],[42,0]]),'#6a4358')+paint(s([[0,0],[0,2.6],[9,2.2],[20,3],[31,2],[42,2.8],[42,0]]),'#33283a');
   art+=paint(s([[22,2.4],[22.4,4.6],[21.4,5],[20.6,3.8],[21.4,5.9],[25.2,6],[26.4,7.8],[27,8.2],[28.4,7],[28.1,6.4],[27,6.5],[26.5,5.4],[26.8,4.2],[27.8,3.4],[27.2,3],[26,4.2],[23.6,4.3],[23,2.4]]),'#1f1a26')+paint(s([[23.4,5.8],[23.2,8.4],[23.5,9],[22.6,9.1],[22.6,9.4],[23.4,9.5],[23.5,10.3],[24.8,10.3],[24.9,9.5],[25.7,9.4],[25.7,9.1],[24.8,9],[25,8.4],[25.4,7.4],[24.8,5.8]]),'#1f1a26');
  }else art+=lines([1,2,3].map(k=>[F(sx,z0+k*sh/4),F(sx+sw,z0+k*sh/4)]).concat([1,2,3,4,5,6].map(k=>[F(sx+k*sw/7,z0),F(sx+k*sw/7,z0+sh)])),tone('#d6d4ca'),.1);
  // A playground below the screen.
  art+=lines([[[24,10.4,0],[25,10.4,2.6],[30,10.4,2.6],[31,10.4,0]],[[26.4,10.4,2.6],[26.2,10.9,.8]],[[28.6,10.4,2.6],[28.8,10,.8]]],tone(red),.26)+form([...cube(35.4,9.8,1.4,1.4,1.9,.3,teal),[[[36.8,9.9,2.1],[36.8,11.1,2.1],[40,11.1,.2],[40,9.9,.2]],'#c79a48',[.5,0,1]]])+lines([[35.5,11.1],[36.7,11.1],[36.7,9.9]].map(([x,y])=>[[x,y,0],[x,y,3]]),tone('#6b767a'),.18);
  // Curved rows, each on a low mound, with the cars facing the screen.
  const cx=32,cy=-16,bowed=(r,a0,a1,z)=>Array.from({length:17},(_,i)=>{const a=a0+(a1-a0)*i/16;return [cx+r*Math.sin(a),cy+r*Math.cos(a)*.95,z]}),colors=['#d9d4c8','#a4574a','#4f7286','#5f7d63','#c79a48','#6d777a'];
  const rows=[32.5,39,45.5,52.5].map((r,k)=>({r,a:[.72,.68,.6,.49][k]}));
  art+=rows.map(({r,a})=>line(bowed(r-1.2,-a,a,.05),tone('#8f8468'),2.7)+line(bowed(r+1.6,-a,a,.04),tone('#b8ab8a'),2.2)).join('');
  const turned=(x,y,a,c)=>{const q=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),y-u*Math.sin(a)+v*Math.cos(a)],b=(u,v,w,d,z,h,col,top=col)=>prism([q(u,v),q(u+w,v),q(u+w,v+d),q(u,v+d)],z,h,col,top);return form([...b(-.65,-1.3,1.3,2.6,.2,.65,c),...b(-.53,-.6,1.06,1.4,.85,.5,'#2f3b40',c)])};
  const posts=[],parked=[];
  rows.forEach(({r,a},k)=>{const n=[13,15,16,15][k];for(let i=0;i<n;i++){const t=-a+.03+(2*a-.06)*(i+.5)/n,x=cx+(r-1)*Math.sin(t),y=cy+(r-1)*Math.cos(t)*.95;if(k===2&&x>25&&x<41||k===3&&x>24.6&&x<41)continue;posts.push([x+1,y-.6]);if(dice(i+k*17)<(show?.86:.3))parked.push([x,y,t,colors[Math.floor(dice(i*3+k)*6)]])}});
  art+=lines(posts.map(([x,y])=>[[x,y,0],[x,y,1.1]]),tone('#6b767a'),.18)+lines(posts.map(([x,y])=>[[x,y,1.2],[x,y,1.3]]),tone(red),.34)+parked.sort((a,b)=>near(a)-near(b)).map(p=>turned(...p)).join('');
  // The snack bar in the middle, with the light of the projector.
  const bx=26,by=26.4;
  art+=panes([shade(bx+13,by,7,4.4)],shadow)+form([...cube(bx,by,13,7,0,3.6,cream,'#b8b09c'),...cube(bx-.6,by-.3,14.2,8.6,3.6,.6,red,'#c98a78'),...cube(bx+4.6,by+.6,4,3,4.2,2,teal,'#6f9a9a')])+panes(grid(front(by+7.04),bx+.6,.8,11.8,2.2,6,1,.82,.95),glow?'#ffdc98':tone('#5f8288'))+panes(grid(right(bx+13.04),by+.6,.8,5.8,2.2,3,1,.82,.95),glow?'#ffdc98':tone('#5f8288'));
  art+=people([[28,35.2,red],[31,36,'#4f7286'],[34.6,35.4,'#d9d4c8'],[37.4,36.4,'#c79a48'],[40.8,31,'#5f7d63']],tone,glow);
  if(show)art+='<g opacity=".16">'+paint([[bx+6.6,by+.6,5.4],F(sx,z0),F(sx,z0+sh),F(sx+sw,z0+sh),F(sx+sw,z0)],'#f6ecd0')+'</g>';
  // The road with the ticket booth and the sign.
  art+=paint(slab(0,48.8,70,5.2,.05),tone('#5f6467'))+lines(Array.from({length:12},(_,i)=>[[1+i*5.6,51.4,.07],[4+i*5.6,51.4,.07]]),tone('#d9c58a'),.17)+paint(slab(50,38,5,11,.045),tone('#b8ab8a'));
  art+=form([...cube(55.8,42.4,2.8,2.8,0,3.2,cream),...cube(51,42,8.4,3.6,3.2,.5,red,'#c98a78')])+panes([patch(front(45.24),56.2,1.3,2,1.3),patch(right(58.64),42.8,1.3,2,1.3)],glow?'#ffdc98':tone('#5f8288'))+line([[51.3,45.2,0],[51.3,45.2,3.2]],tone('#6b767a'),.26)+form([...cab(20,49.3,'#d9d4c8'),...cab(44,51.8,'#4f7286')]);
  const gx=8,gy=45.4;
  art+=grove([[3,28,1.05],[2.6,37,1.05]],tone,'#6f8c50');
  art+=form([...cube(gx,gy,1,1,0,13.6,teal,cream),...cube(gx+10.6,gy,1,1,0,10.4,teal,cream),...cube(gx-1.4,gy-.2,14.6,1.4,6,4.6,red,'#c98a78'),...cube(gx,gy-.1,11.6,1.2,2.9,2.6,cream,cream)])+onSign('MESA',gx+.3,gy+1.24,6.9,2,1.4,on('#fff0c8'),.5)+onSign('DRIVE',gx+.6,gy+1.14,3.45,.72,.75,on(red),.26)+lines([[[gx+5.9,gy+1.14,4.2],[gx+6.6,gy+1.14,4.2]]],on(red),.26)+onSign('IN',gx+7.4,gy+1.14,3.45,.72,.75,on(red),.26)+lines(Array.from({length:12},(_,i)=>[[gx-1+i*1.25,gy+1.24,10.3],[gx-.97+i*1.25,gy+1.24,10.3]]).concat(Array.from({length:12},(_,i)=>[[gx-1+i*1.25,gy+1.24,6.3],[gx-.97+i*1.25,gy+1.24,6.3]])),on('#ffe2a0'),.34);
  art+=paint([[0,2.2],[.6,.7],[2.1,.6],[.95,-.35],[1.4,-1.8],[0,-.9],[-1.4,-1.8],[-.95,-.35],[-2.1,.6],[-.6,.7]].map(([a,b])=>[gx+.5+a,gy+1.1,14.6+b]),on('#e2b85c'));
  return art+grove([[24,46,1],[30,46.6,1.05],[40,46.4,1],[46,46.6,1],[64,46,1.1],[67,39,1.1],[66.6,29,1.05],[62.6,20,1]],tone,'#6f8c50');
 }},
 // Pueblo Memorial Airport: one long low terminal of rounded adobe with a
 // turquoise band, the yellow half sun over the door, and the tower behind.
 pbairport:{lot:[80,54],ground:'#b3a06e',scale:1.7,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),adobe='#d2b48a',adobe2='#dfc59d',turq='#4f9fa0',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#4d6068');
  let art=paint(slab(0,1,80,6,.03),tone('#6a6e70'))+lines([[[0,4,.05],[80,4,.05]]],tone('#d5d4c8'),.16)+lines(Array.from({length:13},(_,i)=>[[2+i*6.2,4,.05],[5+i*6.2,4,.05]]),tone('#6a6e70'),.3)+paint(slab(0,9.6,80,14,.03),tone('#9a9b95'))+lines([1,2,3,4,5,6,7].map(i=>[[i*10,9.6,.05],[i*10,23.6,.05]]).concat([[[0,16.6,.05],[80,16.6,.05]]]),tone('#87887f'),.1);
  art+=lines([[3,8.3],[16,8.5],[30,8.2],[45,8.5],[61,8.3],[74,8.5]].map(([x,y])=>[[x,y,.3],[x+.02,y,.34]]),tone('#8f9a62'),1);
  // One taking off, a small jet at the gate, and trainers from the flight school.
  art+=plane(12,14.8,-pi/2,turq,{s:1.75,z:1.2,tone,glow})+plane(38,15,-pi/2,'#a4574a',{s:1.75,z:1.2,tone,glow});
  const trainer=(x,y)=>{const w=tone('#e9e6dc');return panes([slab(x-2.2,y-.2,5.4,.9,.06),slab(x+.2,y-1.9,.7,4.2,.06)],shadow)+line([[x,y-1.6,.9],[x,y+1.9,.5]],w,.62)+line([[x-.9,y+1.7,.6],[x+.9,y+1.7,.6]],w,.42)+line([[x,y+1.9,.6],[x,y+2.1,1.6]],tone('#a4574a'),.4)+line([[x-2.7,y-.5,1.6],[x+2.7,y-.5,1.6]],w,.86)+line([[x-.8,y-2,.9],[x+.8,y-2,.9]],tone('#4b5254'),.14)};
  art+=[56,62.4,68.8,75].map(x=>trainer(x,14.6)).join('');
  art+=form([...cube(20,20.4,3,1.5,.3,1,'#c79a48'),...cube(24,20.6,2.2,1.3,.3,.8,'#8d9698'),...cube(27,20.6,2.2,1.3,.3,.8,'#8d9698')]);
  // The tower, with its wide green glass cab.
  const tx=62.6,ty=24.6;
  art+=panes([[[tx+4,ty+4,.05],[tx+4,ty,.05],[tx+13,ty-3.6,.05],[tx+13,ty+.4,.05]]],shadow)+form([...cube(tx,ty,4.4,4.4,0,15,adobe2,adobe),...cube(tx-.4,ty-.4,5.2,5.2,15,1,turq,'#8fb8b4')])+panes([...grid(front(ty+4.44),tx+1.4,1,1.6,13,1,4,.8,.4),...grid(right(tx+4.44),ty+1.4,1,1.6,13,1,4,.8,.4)],dark)+form([...ring(tx+2.2,ty+2.2,[2.5,2.5],16,[3.2,3.2],18.6,glow?'!#ffe3a8':'#6f9a96',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx+2.2,ty+2.2,[3.5,3.5],18.6,[3.5,3.5],19.3,adobe2,{n:8,from:pi/8,to:pi/8+2*pi}),disc(tx+2.2,ty+2.2,3.5,3.5,19.3,'#b9b3a4',8)])+lines(Array.from({length:5},(_,i)=>{const a=-pi/8+i*pi/4;return [[tx+2.2+2.5*Math.cos(a),ty+2.2+2.5*Math.sin(a),16],[tx+2.2+3.2*Math.cos(a),ty+2.2+3.2*Math.sin(a),18.6]]}),tone('#4d5a5a'),.14)+line([[tx+2.2,ty+2.2,19.3],[tx+2.2,ty+2.2,22.6]],tone('#8b979b'),.18);
  // The terminal. Rounded top edges in two steps, glass below the band.
  const block=(x,y,w,d,h)=>form([...cube(x,y,w,d,0,h,adobe),...prism([[x+.3,y+.3],[x+w-.3,y+.3],[x+w-.3,y+d-.3],[x+.3,y+d-.3]],h,.45,adobe2,'#c3b598')]);
  const band=(x,y,w,d,z)=>panes([patch(front(y+d+.06),x,z,w,.85),patch(right(x+w+.06),y,z,d,.85)],on(turq,1.04));
  const x0=5,w0=56,y0=25.4,d0=9.4;
  art+=panes([shade(x0+w0,y0,d0,5.6)],shadow)+block(x0,y0,w0,d0,5.4)+block(34,26.6,15,5,7.8)+form(cube(36,27.4,3,2,8.2,1.1,'#a3a59d'));
  art+=band(x0,y0,w0,d0,3.5)+panes(grid(front(y0+d0+.05),x0+1.4,.5,w0-2.8,2.4,20,1,.84,.96),dark)+panes(grid(right(x0+w0+.05),y0+1,.5,d0-2,2.4,4,1,.84,.96),dark)+lines(Array.from({length:9},(_,i)=>[[x0+3.4+i*6.15,y0+d0+.09,3.92],[x0+3.42+i*6.15,y0+d0+.09,3.92]]),on(turq,1.15),1.2);
  // The entry stands forward, with its half sun.
  const ex=22,ew=22,ey=y0+d0;
  art+=panes([shade(ex+ew,ey,1.6,4)],shadow)+block(ex,ey-3,ew,4.6,6.4)+band(ex,ey-3,ew,4.6,3.9)+panes(grid(front(ey+1.65),ex+3,.1,ew-6,3,8,1,.86,.98),dark);
  const S=(r,y)=>Array.from({length:17},(_,i)=>[ex+ew/2+r*Math.cos(pi-pi*i/16),y,6.2+r*Math.sin(pi*i/16)]),arc=S(3.7,ey+1.6),back=S(3.7,ey+.2);
  art+=form([...arc.slice(1).map((p,i)=>[[arc[i],p,back[i+1],back[i]],adobe2,[Math.cos(pi-pi*(i+.5)/16),0,Math.sin(pi*(i+.5)/16)]]),[arc,adobe,[0,1,0]]])+paint(S(2.9,ey+1.64),on('#e6bf63'))+lines([[[ex+ew/2-2.8,ey+1.68,7.6],[ex+ew/2+2.8,ey+1.68,7.6]]],on('#d3a04c'),.16);
  art+=form(cube(ex+1,ey+1.5,ew-2,.5,5.1,1.35,turq,'#8fc0bd'))+onSign('PUEBLO AIRPORT',ex+1.7,ey+2.06,5.36,.94,.37,on('#f6f1e2'),.17)+form(cube(ex+2,ey+1.5,ew-4,2.4,3.5,.5,turq,'#7fb3b0'));
  // The road, parking and desert plants.
  art+=paint(slab(0,38.6,80,1.2,.05),tone('#cfc2a2'))+paint(slab(0,39.8,80,4.6,.04),tone('#6b6f70'))+lines(Array.from({length:14},(_,i)=>[[1+i*5.8,42.1,.06],[4+i*5.8,42.1,.06]]),tone('#d9c58a'),.17)+form([...cab(25,40.1,'#d9d4c8'),...cab(33,40.1,'#c79a48'),...cab(56,42.5,'#4f7286'),...cube(12,40,5,1.6,.3,1.7,'#d9d4c8',turq)]);
  art+=paint(slab(4,46.6,60,6.4,.04),tone('#85878a'))+lines(Array.from({length:22},(_,i)=>[[5.4+i*2.7,46.9,.05],[5.4+i*2.7,52.6,.05]]).concat([[[5.4,49.7,.05],[62,49.7,.05]]]),tone('#d5d4c8'),.12);
  const colors=['#d9d4c8','#a4574a','#4f7286','#5f7d63','#c79a48','#6d777a'];
  art+=form([47,50.1].flatMap((y,k)=>Array.from({length:20},(_,i)=>i).filter(i=>dice(i*3+k*41)<.6).flatMap(i=>[...cube(6.1+i*2.7,y,1.4,2.3,.2,.65,colors[Math.floor(dice(i+k*9)*6)]),...cube(6.22+i*2.7,y+.5,1.16,1.3,.85,.5,'#2f3b40')])));
  art+=lines([[68,48],[72,46.8],[76,49],[70,51.6],[75,52.2],[2,46],[66,37],[70,35.4],[76,33]].map(([x,y])=>[[x,y,.3],[x+.02,y,.34]]),tone('#8f9a62'),1.2);
  return art+grove([[3.4,37,.95],[10,37.2,.9],[16,37,.95],[50,37,.95],[56,37.2,.9],[72,38,1],[77,45.6,1.05],[66,46,1]],tone,'#6f8c50')+people([[28,37.6,'#4f7286'],[31,38.2,'#a4574a'],[36,37.7,'#d9d4c8'],[40,38.4,'#5f7d63'],[46,37.8,'#c79a48'],[19,38.2,'#8a6f9a']],tone,glow)+lamps([[13,38.9],[47.6,38.9],[62,38.9],[20,49.7],[48,49.7]],tone,glow,4.4);
 }},
 // The Weisbrod Aircraft Museum: two blue metal hangars with a yellow
 // stripe, one open with a silver
 // bomber inside, and old airplanes parked on the apron.
 weisbrod:{lot:[74,54],ground:'#b3a06e',scale:1.55,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),metal='#64839d',blue='#e9e6da',dark=glow?'#ffdc98':lit?tone('#4b4546'):tone('#566066'),silver='#cfd3d2';
  let art=paint(slab(0,20,74,27.4,.03),tone('#a2a29a'))+lines([...[1,2,3,4,5,6].map(i=>[[i*10.6,20,.05],[i*10.6,47.4,.05]]),[[0,29,.05],[74,29,.05]],[[0,38,.05],[74,38,.05]]],tone('#8e8f86'),.1);
  // A metal hangar: w wide across the front, under a low gable.
  const peak=t=>1-Math.abs(2*t-1),stripe='#dcc26c',sand='#c9b48a',white=on('#f2efe4');
  const hangar=(x,y,w,d,h,rise,c,open)=>{
   const top=Array.from({length:15},(_,i)=>{const t=i/14;return [x+w*t,h+rise*peak(t)]}),out=[];
   top.slice(1).forEach(([a,z],i)=>{const [b,q]=top[i];out.push([[[b,y+d+.5,q],[a,y+d+.5,z],[a,y-.3,z],[b,y-.3,q]],'#c3c8c5',[-(z-q),0,a-b]])});
   return panes([shade(x+w,y,d,h+1)],shadow)+form([...cube(x,y,w,d,0,h,c).filter(f=>!(f[2]&&f[2][2]>.5)),[[[x,y+d,0],[x+w,y+d,0],...[...top].reverse().map(([a,z])=>[a,y+d,z])],c,[0,1,0]],...out])+lines([...top].filter((_,i)=>i%2===1).map(([a,z])=>[[a,y+d+.5,z],[a,y-.3,z]]),tone('#a4aba8'),.12)+line(top.map(([a,z])=>[a,y+d+.52,z]),tone(blue),.5)+
    lines([...Array.from({length:Math.round(w/1.1)},(_,i)=>[[x+.5+i*1.1,y+d+.04,1.3],[x+.5+i*1.1,y+d+.04,h+rise*peak((.5+i*1.1)/w)-.75]]),...Array.from({length:Math.round(d/1.1)},(_,i)=>[[x+w+.04,y+.5+i*1.1,1.3],[x+w+.04,y+.5+i*1.1,h]])],tone('#54718b'),.1)+panes([patch(front(y+d+.06),x,h-1.5,w,1.2),patch(right(x+w+.06),y,h-1.5,d,1.2)],tone(stripe))+panes([patch(front(y+d+.06),x,0,w,1.3),patch(right(x+w+.06),y,0,d,1.3)],tone(sand))+
    (open?paint(patch(front(y+d+.07),x+2,0,w-4,h-3),glow?'#8a7650':tone('#3c4448')):panes([patch(front(y+d+.08),x+2,.1,1.5,2.5)],tone('#e6e1d3')))+
    panes(grid(right(x+w+.07),y+1,h-4.4,d-2,1.2,6,1,.6,.9),dark);
  };
  // An old airplane seen from above, nose toward the front.
  const star=(p,r)=>panes([Array.from({length:10},(_,i)=>{const a=-pi/2+i*pi/5,q=i%2?r*.42:r;return p(q*Math.cos(a),q*Math.sin(a))})],tone('#f0ede2'));
  const warbird=(x,y,c,{s=1,turn=pi/2,engines=[0],span=6,tail=c,nose=4.4,jet=false,sweep=0,z=1.2,glass=true})=>{
   const co=Math.cos(turn),si=Math.sin(turn),at=(u,v,h=0)=>[x+(u*co-v*si)*s,y+(u*si+v*co)*s,z+h*s],low=p=>[p[0]+.8*s,p[1]-.4*s,.07];
   const wing=[[1.2,0],[1-sweep*.6,span*.5],[.5-sweep,span],[-.6-sweep,span],[-1.1-sweep*.5,span*.5],[-1.3,0],[-1.1-sweep*.5,-span*.5],[-.6-sweep,-span],[.5-sweep,-span],[1-sweep*.6,-span*.5]].map(([u,v])=>at(u,v,.1+Math.abs(v)*.03)),back=-nose*.95,small=[[back+.9,0],[back+.5,span*.36],[back-.2,span*.36],[back-.3,0],[back-.2,-span*.36],[back+.5,-span*.36]].map(([u,v])=>at(u,v,.3));
   return panes([wing.map(low),small.map(low)],shadow)+line([at(back,0),at(nose,0)].map(low),'#05090b55',.9*s)+paint(small,tone(tail))+paint(wing,tone(c,.96))+[1,-1].map(d=>paint(Array.from({length:12},(_,i)=>at(-.2-sweep*.6+.62*Math.cos(i*pi/6),d*span*.68+.62*Math.sin(i*pi/6),.34)),tone('#3f5a78'))+star((a,b)=>at(-.2-sweep*.6-b*.9,d*span*.68+a*.9,.36),.6)).join('')+
    lines(engines.filter(Boolean).map(v=>[at(-.7,v,.15),at(1.9,v,.15)]),tone(c,.86),.74*s)+line([at(back,0,.3),at(nose,0,.1)],tone(c),.98*s)+line([at(back+.6,0,.56),at(nose-.5,0,.42)],tone(c,1.12),.34*s)+(jet?line([at(nose,0,.1),at(nose+1.6,0,.05)],tone(c,.9),.4*s):'')+(glass?line([at(nose*.45,0,.62),at(nose*.72,0,.5)],on('#7fa6ad'),.46*s):'')+paint([at(back+1,0,.5),at(back+.1,0,2.2),at(back-.6,0,2.2),at(back-.3,0,.4)],tone(tail,1.06))+
    (jet?'':lines(engines.map(v=>{const u=v?2.1:nose+.2;return [at(u,v-1.05,.2),at(u,v+1.05,.2)]}),tone('#3b4244'),.14*s)+lines(engines.map(v=>{const u=v?2:nose+.1;return [at(u,v,.16),at(u+.2,v,.16)]}),tone('#c79a48'),.34*s))};
  art+=hangar(3,3,32,16,9.4,2.2,metal,true);
  // The silver bomber, nose out of the open hangar.
  art+=warbird(19,19,silver,{s:1.5,engines:[-5,-2.6,2.6,5],span:7.4,nose:5.2,z:2.3,tail:silver});
  // The roof covers what is still inside.
  art+=form(Array.from({length:14},(_,i)=>{const p=t=>[3+32*t,9.4+2.2*peak(t)],[a,z]=p(i/14),[b,q]=p((i+1)/14);return [[[a,19.5,z],[b,19.5,q],[b,2.7,q],[a,2.7,z]],'#c3c8c5',[-(q-z),0,b-a]]}))+lines([1,3,5,7,9,11,13].map(i=>{const t=i/14;return [[3+32*t,19.5,9.4+2.2*peak(t)],[3+32*t,2.7,9.4+2.2*peak(t)]]}),tone('#a4aba8'),.12)+paint([...Array.from({length:15},(_,i)=>[3+32*i/14,19.52,9.4+2.2*peak(i/14)]),[35,19.52,6.4],[3,19.52,6.4]],tone(metal))+lines(Array.from({length:29},(_,i)=>[[3.5+i*1.1,19.53,6.5],[3.5+i*1.1,19.53,9.2+2.2*peak((.5+i*1.1)/32)]]),tone('#54718b'),.1)+panes([patch(front(19.54),3,7.9,32,1.2)],tone(stripe))+line(Array.from({length:15},(_,i)=>[3+32*i/14,19.56,9.4+2.2*peak(i/14)]),tone(blue),.42);
  art+=hangar(41,3,26,15,9,2,metal,false)+onSign('AIR MUSEUM',44.6,18.1,4.9,1.28,.8,white,.4);
  const wing=s=>[[0,.5],[1.2,.9],[3.4,1],[4.2,.5],[3.5,.35],[3.2,0],[2.4,0],[2.1,-.3],[1.3,-.3],[0,-.5]].map(([a,z])=>[54+s*a*.8,18.12,2.9+z*.8]);
  art+=panes([wing(1),wing(-1)],on('#d2aa5e'))+paint(Array.from({length:14},(_,i)=>[54+.6*Math.cos(i*pi/7),18.14,2.9+.6*Math.sin(i*pi/7)]),tone('#8a5a3c'));
  // Parked outside: a navy fighter, a transport, jets and a helicopter.
  art+=warbird(10,35,'#5f7186',{s:1.1,span:5.4,nose:3.9})+warbird(29.4,36,'#7c8a62',{s:1.2,engines:[-2.5,2.5],span:7.2,nose:4.8})+warbird(48,29,silver,{s:1.15,span:4,nose:4.4,jet:true,sweep:2,tail:'#a4574a'})+warbird(62,30.4,'#a9a58f',{s:1.15,span:3.8,nose:4.4,jet:true,sweep:2.2,tail:'#47677f'})+warbird(49,41,'#c9a24e',{s:1,span:5.2,nose:3.4,tail:'#47677f'});
  const hx=62.6,hy=41.4;
  art+=panes([oval(hx+1,hy-.4,3.6,2.4,.06,18)],shadow)+lines([[[hx-1.5,hy+.9,.2],[hx+1.9,hy+.9,.2]],[[hx-1.5,hy-.9,.2],[hx+1.9,hy-.9,.2]]],tone('#3b4244'),.16)+line([[hx-1,hy,1.7],[hx-5.4,hy,2.2]],tone('#66764c'),.42)+line([[hx-5.5,hy,2],[hx-5.8,hy,3.3]],tone('#66764c'),.4)+line([[hx-.9,hy,1.4],[hx+1.5,hy,1.3]],tone('#73845a'),1.9)+line([[hx+1.5,hy+.2,1.5],[hx+1.9,hy+.2,1.3]],on('#7fa6ad'),1.05)+line([[hx,hy,2.3],[hx,hy,3]],tone('#3b4244'),.3)+lines([[[hx-4.6,hy-1.4,3],[hx+4.6,hy+1.4,3]]],tone('#3b4244'),.2);
  // A low fence, the sign and the road.
  art+=lines([[[1,47.6,1.2],[30,47.6,1.2]],[[42,47.6,1.2],[73,47.6,1.2]],...Array.from({length:11},(_,i)=>[[1+i*2.9,47.6,0],[1+i*2.9,47.6,1.3]]),...Array.from({length:11},(_,i)=>[[42+i*3.1,47.6,0],[42+i*3.1,47.6,1.3]])],tone('#8b979b'),.13)+paint(slab(32,44,8,6,.045),tone('#c3b592'))+paint(slab(0,49.6,74,4.4,.05),tone('#5f6467'))+lines(Array.from({length:13},(_,i)=>[[1+i*5.8,51.8,.07],[4+i*5.8,51.8,.07]]),tone('#d9c58a'),.17)+form([...cab(16,50,'#a4574a'),...cab(50,52.1,'#d9d4c8')]);
  return art+grove([[2,22,1],[38,18,1],[70,16,1.05],[71.4,24,.95],[3,46,.95],[71.6,45.6,.95]],tone,'#6f8c50')+people([[18,41,'#a4574a'],[20,42,'#4f7286'],[36,42,'#d9d4c8'],[38,31.6,'#c79a48'],[35,46,'#5f7d63'],[55.6,36.4,'#a4574a'],[41.6,35,'#8a6f9a'],[57,44.8,'#d9d4c8']],tone,glow)+lamps([[39.4,24],[30.6,47.2],[41.6,47.2]],tone,glow,3.8);
 }},
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
