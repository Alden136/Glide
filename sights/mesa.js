// The places of Mesa.
addSights(({solid,paint,up,shadow,spotlight,oval,lines,line,panes,frame,prism,patch,grid,flatly,grove,word})=>{
const pi=Math.PI,front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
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
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
const along=(list,reach,width)=>lines(list.map(([x,y,s=1,z=0])=>[[x,y,z+.02],[x+reach*s,y-reach*.4*s,z+.02]]),shadow,width);
// A tall palm with a round crown of leaves, and the green-barked palo verde.
const palms=(list,tone)=>along(list,2.6,.5)+inOrder(list).map(([x,y,s=1],i)=>{
 const h=8.2-(i%3)*.9,at=flatly(x,y,h*s,1.75*s),leaves=(list,r,c)=>panes(list.map(a=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return [[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at)}),tone(c));
 return line([[x,y,0],[x,y,h*s]],tone('#8b7358'),.42*s)+line([[x-.08,y,0],[x-.08,y,h*s]],tone('#a68c6d'),.16*s)+line([[x,y,(h-1.1)*s],[x,y,(h-.2)*s]],tone('#a58a5c'),.85*s)+leaves([-.5,.7,1.9,3.1,4.3],1,'#3f6b41')+leaves([.1,1.3,2.5,3.7,5.1],1,'#4f7d47')+leaves([.4,1.05,1.7,2.35,2.9],.72,'#6d9855')}).join('');
// Flat drawings moved up, for trees in a raised bed.
const lift=(svg,z)=>{const by=solid(0,0,z)[1]-solid(0,0,0)[1];return svg.replace(/ d="([^"]*)"/g,(_,d)=>' d="'+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>x+' '+ +(+y+by).toFixed(2))+'"')};
// A wall in the light of floodlights at night: its own color, shaded by where it
// faces. The four sides of a box come in this order.
const beam=(hex,by)=>'!#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*by)).toString(16).padStart(2,'0')).join('');
const flooded=(hex,by=1)=>i=>beam(hex,by*[.7,.66,.9,.8][i]);
// Orange trees in fruit, as they stand all over Mesa.
const oranges=(list,tone,glow)=>grove(list,tone,'#4c8446')+lines(inOrder(list).flatMap(([x,y,s=1],i)=>Array.from({length:7},(_,k)=>{const [a,b,c]=flatly(x,y,2.5*s,1.55*s)([(dice(i*9+k)-.5)*1.5,(dice(i*9+k+.5)-.5)*1.3]);return [[a,b,c],[a+.03,b,c]]})),tone('#e08a35',glow?1.3:1),.34);
const places={
 // Sloan Park, spring home of the Chicago Cubs: one low deck in dark green
 // under a flat shade roof, a steel light tower on each side as at Wrigley
 // Field, and grass to sit on all around the outfield.
 sloan:{lot:[72,66],ground:'#b59c78',scale:1.6,flood:true,beams:[[27,50.4,19.6],[55.4,24,19.6]],draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.06:1,green='#2f5344',leaf='#3d6a55',brick='#96503f',steel='#34463f',dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#5f7f86'),hx=47,hy=42,L=15,B=12;
  let art=paint(slab(0,62,72,4),tone('#66696c'))+lines([[[1,64,.04],[71,64,.04]]],tone('#d9c58a'),.14)+paint([[2,58,.02],[61,58,.02],[61,8,.02],[66,8,.02],[66,62,.02],[2,62,.02]],tone('#cdbb9b'));
  // The field, mown in stripes.
  const wall=[[L,hy+2.6],[L,30],[18.4,20.6],[25,14.6],[34,B],[hx+2.6,B]],pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]),outer=[[L-9,hy+2.6],[L-9,26],[11.4,12.6],[19.6,5.4],[32,B-8],[hx+2.6,B-8]],mixed=(k,z)=>wall.map(([x,y],i)=>[x+(outer[i][0]-x)*k,y+(outer[i][1]-y)*k,z]);
  art+=paint([[hx+2.8,hy+2.8,.05],...wall.map(([x,y])=>[x,y,.05])],tone('#a8694c',turf))+paint([[hx+1.4,hy+1.4,.07],...pull(.94,.07)],tone('#4a9455',turf));
  const inner=pull(.94,.09),inside=(x,y)=>{let hit=false;for(let i=0,j=inner.length-1;i<inner.length;j=i++){const [a,b]=inner[i],[c,d]=inner[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit};
  art+=panes(Array.from({length:11},(_,i)=>L+1.4+i*3).filter((_,i)=>i%2===0).map(x=>{const ys=Array.from({length:120},(_,k)=>B+k*.25).filter(y=>inside(x,y)&&inside(x+3,y));return ys.length?slab(x,Math.min(...ys),3,Math.max(...ys)-Math.min(...ys),.09):null}).filter(Boolean),tone('#56a261',turf));
  const clay=tone('#b9785a',turf),chalk=on('#ffffff'),base=7.6,q=pi/2;
  art+=paint([[hx+.6,hy+.6,.1],...Array.from({length:13},(_,i)=>[hx-5-7.4*Math.cos(-.62+(q+1.24)*i/12),hy-5-7.4*Math.sin(-.62+(q+1.24)*i/12),.1])],clay)+paint([[hx-1.3,hy-1.3,.12],[hx-base+.9,hy-1.3,.12],[hx-base+.9,hy-base+.9,.12],[hx-1.3,hy-base+.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx-base/2-.2,hy-base/2-.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[L+.4,hy,.15]],[[hx,hy,.15],[hx,B+.4,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx-u-.25,hy-v-.25,.5,.5,.16)),chalk)+people([[hx-4,hy-4],[hx-9,hy-2],[hx-3,hy-9.4],[hx-8,hy-9.4],[26,30],[33,22],[41,17]].map(([x,y])=>[x,y,'#efece2']),tone,glow);
  // The lawn behind the outfield wall, steep enough to see over it, with a walk along its top.
  const slope=wall.map((_,i)=>i).slice(0,-1).map(i=>[i,mixed(0,1.5),mixed(.78,4.4),mixed(1,4.4),mixed(1,0)]);
  art+=slope.map(([i,a,b,c,d])=>form([[[c[i],c[i+1],d[i+1],d[i]],'#8d9a62',[-1,-1,0]]])+paint([a[i],a[i+1],b[i+1],b[i]],tone(i%2?'#5f9a58':'#64a05c',turf))+paint([b[i],b[i+1],c[i+1],c[i]],tone('#cdbb9b',turf))).join('');
  // Its two ends, in the shade.
  art+=form([[[[...wall[0],0],[...wall[0],1.5],mixed(.78,4.4)[0],mixed(1,4.4)[0],mixed(1,0)[0]],'#7d8a58',[0,1,0]],[[[...wall[5],0],[...wall[5],1.5],mixed(.78,4.4)[5],mixed(1,4.4)[5],mixed(1,0)[5]],'#7d8a58',[1,0,0]]]);
  const shirts=['#e8e6dc','#3f5f9a','#b04a47','#8b979b'];
  art+=shirts.map((c,m)=>lines(Array.from({length:17},(_,j)=>{const i=Math.floor(dice(j*4+m)*5),k=.1+.62*dice(j*4+m+.3),t=.05+.9*dice(j*4+m+.6),p=mixed(k,1.5+2.9*k/.78+.3),v=p[i].map((w,z)=>w+(p[i+1][z]-w)*t);return [v,[v[0]+.02,v[1],v[2]]]}),tone(c,glow?1.3:1),.56)).join('');
  art+=form(wall.slice(0,-1).map((w,i)=>[[[...w,0],[...wall[i+1],0],[...wall[i+1],1.6],[...w,1.6]],green,[1,1,0]]))+line(wall.map(p=>[...p,1.62]),on('#d9b75a'),.16)+panes([[L+.06,39],[L+.06,35.6],[L+.06,32.2]].map(([x,y])=>[[x,y,.45],[x,y-2.6,.45],[x,y-2.6,1.3],[x,y,1.3]]),on('#e8e6dc'));
  // The party deck in left field, with the name and the scoreboard above it.
  const f=frame(7.4,23.6,.95),deck=(a,o,w,d,z,h,c,r)=>form(prism([f(a,o),f(a+w,o),f(a+w,o-d),f(a,o-d)],z,h,c,r)),F=(o)=>(a,z)=>f(a,o,z);
  art+=deck(0,1.6,15.6,4.6,4.4,1.8,'#a7a294','#cdc6b6')+panes(grid(F(1.64),.3,4.6,15,1.3,7,1,.8,.8),dark)+lines([[f(.1,1.6,7.1),f(15.5,1.6,7.1)]],tone(steel),.18)+people([2,4.4,7,9.4,12,14].map((a,i)=>[...f(a,.8).slice(0,2),shirts[i%3],6.2]),tone,glow)+form([.4,5.1,10,14.8].flatMap(a=>prism([f(a,-2.2),f(a+.4,-2.2),f(a+.4,-2.6),f(a,-2.6)],6.2,3,steel)))+deck(-.2,-1,16,2.6,9.2,.35,green,leaf);
  const P=F(-1.9),board=(a,z,w,h,c)=>paint(patch(P,a,z,w,h),on(c));
  art+=lines([3,7,11.6,13.4].map(a=>[P(a,9.5),P(a,11.5)]),tone(steel),.34)+deck(4.9,-1.94,6.2,.5,10.3,4.8,'#223029')+board(5.2,12.2,5.6,2.6,'#5f93aa')+board(5.2,10.5,5.6,1.5,'#3b5c94')+board(7.2,12.6,1.5,1.8,'#e8e6dc')+word('SLOAN PARK',(u,v)=>P(5.5+u*.345,10.85+v*.4),on('#f4f2e8'),.2)+board(.6,10.6,3.6,2.2,'#46535a')+board(11.8,10.6,3.6,2.2,'#a84440');
  // Slim light poles around the outfield.
  const pole=(x,y,z=4.4)=>line([[x,y,z],[x,y,z+14]],tone('#8f9a98'),.34)+paint([[x-1.5,y,z+12.4],[x+1.5,y,z+12.4],[x+1.5,y,z+14.6],[x-1.5,y,z+14.6]],glow?'#fffbe0':tone('#dfe4e0'))+(glow?'':lines([13.1,13.9].map(v=>[[x-1.4,y+.02,z+v],[x+1.4,y+.02,z+v]]),tone('#9aa6a4'),.14));
  art+=pole(7.2,37.4)+pole(26,6.6)+pole(42,5);
  // The stands around home plate, round at the corner.
  const X=61,Y=58,R=14,turn=(o,r=1)=>Array.from({length:7},(_,i)=>{const a=pi/2*(1-i/6);return [X-R+(R-o)*Math.cos(a)*r,Y-R+(R-o)*Math.sin(a)*r]}),shape=o=>[[L-2,Y-o],...turn(o),[X-o,B-2]];
  const rows=(a,z,b,w,n)=>{const A=shape(a),C=shape(b);return form(Array.from({length:n},(_,k)=>A.slice(1).map((_,i)=>{const at=(j,t)=>[A[j][0]+(C[j][0]-A[j][0])*t,A[j][1]+(C[j][1]-A[j][1])*t,z+(w-z)*t];return [[at(i,k/n),at(i+1,k/n),at(i+1,(k+1)/n),at(i,(k+1)/n)],k%2?green:leaf,up]})).flat())};
  art+=panes([[[X,Y-R,.03],[X+2.8,Y-R-1.1,.03],[X+2.8,B-3,.03],[X,B-2,.03]]],shadow)+rows(13,.7,2.6,5.4,8);
  // Fans in the seats.
  art+=shirts.map((c,m)=>lines(Array.from({length:26},(_,j)=>{const k=.06+.5*dice(j*4+m+50),t=dice(j*4+m+60),A=shape(13-10.4*k),right=dice(j*4+m+70)<.45,x=right?A[8][0]:L-1+(X-R-L)*t,y=right?B+(Y-R-B)*t:A[0][1];return [[x,y,1.1+4.7*k],[x+.02,y,1.1+4.7*k]]}),tone(c,glow?1.3:1),.56)).join('');
  const out=(o,p,z,w,c,t)=>{const A=shape(o),C=shape(p);return A.slice(1).map((_,i)=>{const u=A[i],v=A[i+1],m=[(u[0]+v[0])/2,(u[1]+v[1])/2],n=i===0?[0,1]:i===7?[1,0]:[m[0]-(X-R),m[1]-(Y-R)];return [[[...u,z],[...v,z],[...C[i+1],w],[...C[i],w]],typeof c==='function'?c(i):c,[n[0],n[1],(t||.01)*10]]})};
  // Brick below, an open walk behind dark posts, and the flat roof.
  art+=form([...out(0,0,0,4.4,brick),...out(-.2,-.2,4.1,4.7,'#d8cdb8'),...out(0,2.6,4.5,5.4,'#b9ae98',9)]);
  const path=shape(-.04),walk=[0];for(let i=1;i<path.length;i++)walk.push(walk[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const len=walk.at(-1),put=(d,z)=>{let i=0;while(i<path.length-2&&walk[i+1]<d)i++;const t=(d-walk[i])/(walk[i+1]-walk[i]);return [path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t,z]},m=26,w=len/m,bay=(i,z,h,a=.1,b=.8)=>patch((u,v)=>put(i*w+u,v),w*a,z,w*b,h);
  art+=panes(Array.from({length:m},(_,i)=>bay(i,.1,i%3?2.2:2.9,i%3?.24:.16,i%3?.52:.68)),dark)+lines(Array.from({length:m-1},(_,i)=>[put((i+1)*w,.1),put((i+1)*w,4.1)]),tone('#7a3f33'),.34);
  const rz=9.6,deep=5.4,gapIn=(d,z)=>{const p=put(d,0);return p[0]<=X-R?[p[0],Y-z]:p[1]<=Y-R?[X-z,p[1]]:[X-R+(p[0]-X+R)*(R-z)/R,Y-R+(p[1]-Y+R)*(R-z)/R]};
  art+=lines(Array.from({length:m/2+1},(_,i)=>{const p=put(Math.min(len-.01,i*2*w),0);return [[p[0],p[1]-.1,4.6],[p[0],p[1]-.1,rz]]}),tone(steel),.4)+lines([5.5].map(z=>Array.from({length:m+1},(_,i)=>put(Math.min(len-.01,i*w),z))),tone(steel),.16);
  art+=form([...out(-.5,deep,rz,rz+.5,green,9).map(([p])=>[p,leaf,up]),...out(-.5,-.5,rz-.55,rz+.05,green)])+lines(Array.from({length:m+1},(_,i)=>{const d=Math.min(len-.01,i*w),p=put(d,0);return [[p[0],p[1],rz+.05],[...gapIn(d,deep),rz+.52]]}),tone('#2f5344',1.05),.18);
  // The two steel towers with their lights.
  const tower=(x,y,t)=>{const g=frame(x,y,t),z0=rz+.4,h=8.4,leg=(a,o)=>[g(a,o,z0),g(a,o,z0+h)],back=[[-2,-1.6],[2,-1.6]],fore=[[-2,0],[2,0]];
   const brace=o=>[0,1,2].map(k=>[g(-2,o,z0+(k+1)*h/3),g(2,o,z0+(k+1)*h/3)]);
   return lines([...back.map(p=>leg(...p)),...brace(-1.6)],tone(steel,.8),.3)+lines([1,2,3].flatMap(k=>[-2,2].map(a=>[g(a,0,z0+k*h/3),g(a,-1.6,z0+k*h/3)])),tone(steel,.8),.24)+lines([...fore.map(p=>leg(...p)),...brace(0)],tone(steel),.42)+lines([0,1,2].flatMap(k=>[[g(-2,0,z0+k*h/3),g(0,0,z0+(k+1)*h/3),g(2,0,z0+k*h/3)]]),tone(steel),.2)+form(prism([g(-2.7,.3),g(2.7,.3),g(2.7,-.3),g(-2.7,-.3)],z0+h,2.3,'#6f7f78','#8b979b'))+panes(grid((a,z)=>g(a,.34,z),-2.6,z0+h+.1,5.2,2.1,6,2,.74,.74),glow?'#fffbe0':tone('#e3e7e2'))};
  art+=tower(27,50.6,0)+tower(55.4,24,pi/2*.96);
  // The gate behind home plate, with the name over it.
  art+=form(cube(25,Y+.1,18,1.2,0,7.4,brick,'#a86a58'))+paint(patch(front(Y+1.34),26,4.7,16,2.1),on('#3b5c94'))+onSign('SLOAN PARK',26.9,Y+1.38,5,.96,.74,on('#f4f2e8'),.36)+panes(grid(front(Y+1.34),26,.1,16,3.6,5,1,.72,1),dark);
  const trees=[[5,55,1.1],[10.4,57.4,1],[68.6,57,1.05],[69.2,46,1],[69,34,1.1],[69.2,22,1],[68.6,11,1.05]];
  return art+grove(trees,tone,'#8a9c4f')+palms([[46.4,60.6,.8],[52.6,60.6,.85],[20.6,60.6,.85],[15,60.6,.8]],tone)+people([[24,61,'#3f5f9a'],[30,60.8,'#e8e6dc'],[33.4,61.2,'#b04a47'],[36,60.7,'#3f5f9a'],[41,61.1,'#3f5f9a'],[44,60.8,'#c79a48'],[56,60,'#e8e6dc'],[64,52,'#3f5f9a'],[63.6,40,'#b04a47'],[64.2,28,'#3f5f9a'],[63.8,16,'#e8e6dc']],tone,glow)+lamps([[27.6,61.2],[39,61.4],[65.2,47]],tone,glow)+form([...cab(8,62.6,'#a4574a'),...cab(30,64.4,'#d9d4c8'),...cab(54,62.6,'#4f7286')]);
 }},
 // The Mesa Arizona Temple: a broad block of pale stone without a spire, its
 // pool and its gardens with palms and oranges.
 mesatemple:{lot:[70,58],ground:'#7d985a',scale:1.55,draw({form,tone,glow,lit}){
  const wall=glow?flooded('#efe3c8'):'#e2dbcb',pale='#ece6d8',edge=glow?flooded('#f9f0dc'):pale,trim='#c4baa4',roof='#b9b4a6',pane=glow?'#ffd98f':lit?tone('#4a5d66'):tone('#5f7c8c'),cx=35;
  const box=(x,y,w,d,z,h,c=wall,r=roof)=>form(cube(x,y,w,d,z,h,c,r)),stone=(c,by=1)=>glow?beam(c,by*.95).slice(1):tone(c,by);
  let art=paint(slab(6,36.4,58,18.4),tone('#cdb9a4'))+paint(slab(cx-3,54.6,6,3.4),tone('#cdb9a4'));
  art+=palms([[4.4,5,1],[11,3,1.05],[59,3,1.05]],tone)+grove([[3.6,14,1.2],[3.4,22,1.15],[20,2.6,1.1],[30,2.2,1.1],[40,2.2,1.1],[50,2.6,1.1]],tone,'#6f8f55');
  // The ground floor, wider than what stands on it.
  const bx=10,by=7,bw=50,bd=26,bh=4.6,mx=17,my=9,mw=36,md=20,mh=11,F=front(by+bd+.04),G=right(bx+bw+.04);
  art+=panes([shade(bx+bw,by,bd,bh+3,70)],shadow)+box(bx,by,bw,bd,0,bh)+form(cube(bx-.3,by-.3,bw+.6,bd+.6,bh-.1,.6,edge,roof))+panes([shade(mx+mw,my,md,mh*.8,59.8).map(([x,y])=>[x,y,bh+.53])],shadow)+palms([[65.6,5,1],[67,14,1.05]],tone);
  const sash=(f,a,z,w,h,cols,rows)=>paint(patch(f,a,z,w,h),pane)+lines([...Array.from({length:cols-1},(_,i)=>[f(a+w*(i+1)/cols,z),f(a+w*(i+1)/cols,z+h)]),...Array.from({length:rows-1},(_,i)=>[f(a,z+h*(i+1)/rows),f(a+w,z+h*(i+1)/rows)])],tone(glow?'#a5833f':'#39474e'),.12);
  for(let i=0;i<7;i++)art+=sash(F,20.4+i*4.26,1,3.3,2.7,4,3);
  for(const a of [12,15.2,53.2,56.4])art+=sash(F,a,1.3,1.4,2,2,3);
  for(let i=0;i<5;i++)art+=sash(G,10.4+i*4.1,1,3,2.7,4,3);
  // The block above: plain corners, and a front of tall windows between pilasters.
  const z=bh+.5,f=front(my+md+.04),g=right(mx+mw+.04);
  art+=box(mx,my,mw,md,z,mh)+lines([[[mx,my+md+.06,z+.5],[mx+mw+.06,my+md+.06,z+.5],[mx+mw+.06,my,z+.5]]],stone(trim),.3);
  const gx=mx+7,gw=22,gz=z+.9,gh=mh-3.6,ff=front(my+md+.84),step=gw/8;
  art+=box(gx-.6,my+md-.1,gw+1.2,.9,z,mh+.9)+paint(patch(ff,gx,gz-.4,gw,gh+.5),stone(trim,.92));
  for(let i=0;i<8;i++)art+=i===7?'':sash(ff,gx+step*(i+.5)+.72,gz+2.1,step-1.44,gh-2.4,3,6);
  art+=lines(Array.from({length:8},(_,i)=>[[gx+step*(i+.5),my+md+.9,gz-.3],[gx+step*(i+.5),my+md+.9,gz+gh]]),stone(pale),1)+lines(Array.from({length:8},(_,i)=>[[gx+step*(i+.5)+.3,my+md+.92,gz-.2],[gx+step*(i+.5)+.3,my+md+.92,gz+gh-.1]]),stone(trim),.26);
  for(let i=0;i<4;i++)art+=paint(patch(g,my+3.3+i*3.7,gz+2.1,1.5,gh-2.4),pane);
  art+=lines(Array.from({length:5},(_,i)=>[g(my+2.2+i*3.7,gz-.3),g(my+2.2+i*3.7,gz+gh)]),stone(pale,.78),.9);
  // The carved band of people under the cornice, and the cornice.
  const t=z+mh;
  art+=lines([...[mx+.8,mx+30.2].flatMap(a=>Array.from({length:9},(_,i)=>[f(a+i*.6,t-2.1),f(a+i*.6,t-1.2)])),...Array.from({length:28},(_,i)=>[g(my+1+i*.66,t-2.1),g(my+1+i*.66,t-1.2)])],stone(trim,.88),.24)+lines([[f(mx,t-2.5),f(gx-.6,t-2.5)],[f(gx+gw+.6,t-2.5),f(mx+mw,t-2.5)],[g(my,t-2.5),g(my+md,t-2.5)]],stone(trim),.2);
  art+=form([...cube(mx-.4,my-.4,mw+.8,md+.8,t,.7,edge,roof),...cube(gx-.9,my+md-3,gw+1.8,4.1,t+.2,1.5,edge,roof),...cube(gx+3,my+4,gw-6,8,t+.7,1.2,wall,'#a9a598')])+lines([[front(my+md+1.16)(gx-.7,t+1.2),front(my+md+1.16)(gx+gw+.7,t+1.2)]],stone(trim),.2);
  // Hedges along the wall, and two tall clipped ones beside the windows.
  art+=form([...cube(11,33.6,48,1.3,0,.9,'#466f42','#5a8a52'),...cube(17.6,33.4,2.2,1.6,0,5.4,'#3f6b3f','#528248'),...cube(50.2,33.4,2.2,1.6,0,5.4,'#3f6b3f','#528248')]);
  // The pool with its blue tiles, and flowers around it.
  const px=17,pw=36,py=41,pd=9.4;
  art+=form(cube(px-.9,py-.9,pw+1.8,pd+1.8,0,.5,'#3f5f93','#d8cbb6'))+paint(slab(px,py,pw,pd,.52),glow?'#51707c':tone('#6f9aa6'))+paint([[mx+3,py,.54],[mx+mw-3,py,.54],[mx+mw-3,py+6.6,.54],[mx+3,py+6.6,.54]],glow?'#8f8e78':tone('#8fb0b6'));
  const bed=(x,y,w,d,seed)=>paint(slab(x,y,w,d,.03),tone('#5d8a4c'))+['#b06a98','#e6dfd2','#c98a4a'].map((c,m)=>lines(Array.from({length:Math.round(w*d*.5)},(_,i)=>{const u=x+.3+(w-.6)*dice(seed+i*3+m),v=y+.3+(d-.6)*dice(seed+i*3+m+.5);return [[u,v,.35],[u+.03,v,.35]]}),tone(c,glow?1.3:1),.44)).join('');
  art+=bed(px-4,py-.6,2.6,10.6,1)+bed(px+pw+1.4,py-.6,2.6,10.6,2)+bed(px,py+pd+1.5,15,1.7,3)+bed(px+pw-15,py+pd+1.5,15,1.7,4);
  art+=palms([[60,37.6,.95],[60.2,48,1]],tone)+oranges([[4.6,31,1.15],[5.4,38,1.2],[5,45,1.15],[5.4,52,1.2],[65.6,31,1.15],[64.8,38,1.2],[65.2,45,1.15],[64.8,52,1.2]],tone,glow)+palms([[10.4,37.6,.95],[10.2,48,1]],tone);
  return art+people([[24,38.6,'#4f7286'],[25.2,38.8,'#d9d4c8'],[36,38.4,'#a4574a'],[46,38.8,'#e8e6dc'],[47,38.6,'#4a5c78'],[33.6,55.6,'#8d6a9a'],[36.4,56.2,'#d9d4c8'],[14,55.2,'#c79a48'],[56,55.4,'#4f7286']],tone,glow)+lamps([[14.6,39],[55.6,39],[30.4,56.4],[39.6,56.4]],tone,glow,2.6);
 }},
 // Mesa Arts Center: a mast with white sails over the walk between violet walls,
 // the theater behind its glass front, and Main Street with its train.
 mesaarts:{lot:[74,60],ground:'#b9ac98',scale:1.6,beams:[[18.5,36,7.6],[62.5,36.6,11.9]],draw({form,tone,glow,lit,box:lamp}){
  const on=(hex,by)=>glow?hex:tone(hex,by),violet='#6d74b0',deep='#575d98',concrete='#b9b4a8',steel='#dfe2de',dark=glow?'#ffdf9c':lit?tone('#4a5d66'):tone('#6f919c');
  const box=(x,y,w,d,z,h,c,r)=>form(cube(x,y,w,d,z,h,c,r));
  // Main Street, with the rails in the middle.
  let art=paint(slab(0,51,74,9),tone('#66696c'))+paint(slab(0,54,74,3),tone('#8f8d88'))+lines([54.5,55.3,55.9,56.7].map(y=>[[.3,y,.04],[73.7,y,.04]]),tone('#4b4f52'),.16)+lines([[[.6,52.5,.04],[73.4,52.5,.04]],[[.6,58.5,.04],[73.4,58.5,.04]]],tone('#d9c58a'),.12)+paint(slab(0,48.6,74,2.4),tone('#cfc4b2'));
  // The shaded walk between the buildings, in bands of colored stone.
  art+=paint([[25,48.6,.02],[43,48.6,.02],[38,4,.02],[28,4,.02]],tone('#d2c7b4'))+panes([[46,1.2],[41.4,.9],[37,1.2],[12,1]].map(([y,d])=>slab(27.6,y,12,d,.03)),tone('#b98a72'))+panes([[43.8,.8],[39.4,.9]].map(([y,d])=>slab(27.6,y,12,d,.03)),tone('#d8b978'));
  art+=palms([[3,4,.9],[24.4,4,.95],[43.4,4,.95]],tone)+grove([[8,2.6,1],[14,2.6,1],[50,2.4,1],[56,2.4,1]],tone,'#8a9c4f');
  // The art museum: violet walls, a low glass hall, and grass on its roof.
  art+=panes([shade(22,10,30,7,26)],shadow)+box(4,10,18,14,0,6,concrete,'#77955a')+box(4,24,11,16,0,8.4,violet,'#a9a8b0')+form(prism([[15,24],[19,24],[21.4,26.4],[22,30],[22,40],[15,40]],0,7,violet,'#a9a8b0'));
  const A=front(40.05),B=right(22.05);
  art+=paint(patch(A,16,.1,4.8,5),dark)+lines([17.6,19.2].map(a=>[A(a,.1),A(a,5.1)]).concat([[A(16,2.7),A(20.8,2.7)]]),tone(steel),.18)+onSign('MESA ARTS',5.1,40.1,5.6,.7,.72,on('#f0ece0'),.28)+panes(grid(B,31,.3,8,5,4,2,.8,.8),dark);
  // The theater: a tall stage house, a leaning wall of bare concrete and a
  // curved violet wall over the glass front.
  art+=panes([shade(68,10,31,12,74)],shadow)+box(52,7,13,15,0,17,concrete,'#a5a297')+lines([13.6,15.3].flatMap(z=>[[[52,22.05,z],[65,22.05,z]],[[65.05,7,z],[65.05,22,z]]]),tone('#9d988c'),.14);
  const bend=Array.from({length:9},(_,i)=>{const t=i/8;return [47+21*t,36+5*Math.sin(t*pi*.82),]}),high=i=>12.4-.22*i;
  art+=form([[[[47,22,0],[47,36,0],[47,36,12.4],[47,22,14]],deep,[-1,0,0]],[[[68,22,0],[68,bend[8][1],0],[68,bend[8][1],high(8)],[68,22,12.4]],'#8a8fbd',[1,0,0]],[[[47,22,14],[68,22,12.4],[68,bend[8][1],high(8)],...bend.slice().reverse().slice(1).map(([x,y],i)=>[x,y,high(7-i)])],'#a9a8b0',up]]);
  art+=form([[[[49,25,13.95],[64,25,12.75],[63,34,12.75],[49,34,13.1]],'#7f9a5c',up]]);
  const curve=(z,h,c)=>form(bend.slice(0,-1).map(([x,y],i)=>{const [u,v]=bend[i+1],at=(p,q,t)=>[p,q,t];return [[at(x,y,z),at(u,v,z),at(u,v,h==null?high(i+1):z+h),at(x,y,h==null?high(i):z+h)],c,[y-v,u-x,0].map((n,k)=>k===1?Math.abs(n):-n)]}));
  art+=curve(0,7.4,glow?'!#f0c77a':lit?'!#3f5458':'#7f9ea8')+curve(7.4,null,violet)+lines(bend.map(([x,y])=>[[x,y+.05,0],[x,y+.05,7.4]]),tone(steel),.26);
  // White blades in front of the glass.
  art+=[1.6,3,4.4,5.8].map(z=>form(bend.slice(0,-1).map(([x,y],i)=>{const [u,v]=bend[i+1];return [[[x,y+.1,z],[u,v+.1,z],[u,v+1,z+.35],[x,y+1,z+.35]],'#eceae2',[0,.5,1]]}))).join('')+form([0,2,4,6,8].map(i=>{const [x,y]=bend[i];return cube(x-.12,y+.9,.3,.3,0,7.6,steel)}).flat());
  // The leaning wall.
  art+=form([[[[43.6,37.6,0],[47.2,37.6,0],[47.2,37.6,15.6],[41.8,37.6,16.6]],'#c9c4b7',[0,1,0]],[[[47.2,37.6,0],[47.2,31.6,0],[47.2,31.6,15.6],[47.2,37.6,15.6]],'#a7a296',[1,0,0]],[[[41.8,37.6,16.6],[47.2,37.6,15.6],[47.2,31.6,15.6],[41.8,31.6,16.6]],'#bdb8ab',up]])+lines([4,8,12].map(z=>[[43.6-z*.108,37.66,z],[47.2,37.66,z]]),tone('#a19c90'),.14);
  // Two searchlights on the roofs for show nights.
  art+=spotlight(18.5,36,7,glow,lamp)+spotlight(62.5,36.6,11.3,glow,lamp);
  // The shade of the sails on the walk.
  art+=paint([[34,39.4,.05],[38.6,36.6,.05],[41.6,37.6,.05],[40,39.6,.05],[41.4,41.6,.05],[37.4,41.2,.05]],shadow);
  // The shop, a small glass box with its name in orange.
  art+=panes([shade(38,27,7,4.4,43)],shadow)+box(28.4,27,9.6,7,0,4.6,concrete,'#d6d2c6')+panes([...grid(front(34.05),30.2,.3,7.6,3.9,5,3,.9,.9),...grid(right(38.05),27.3,.3,6.4,3.9,4,3,.9,.9)],dark)+lines([[[29.3,34.08,.6],[29.3,34.08,4]]],on('#d5763c'),.6);
  // The mast and its sails, one turned above the other.
  const mx=33,my=38.6,mh=27,at=(r,a,z)=>[mx+r*Math.cos(a),my+r*Math.sin(a)*.9,z];
  const sail=(a,z,r,h,front)=>{const p=at(.3,a,z+h),q=at(r,a-.42,z+h*.86),s=at(r*.92,a+.5,z+h*.1),t=at(.3,a,z-.4),mid=(u,v,k=.72)=>[(u[0]+v[0])/2*k+mx*(1-k)+((u[0]+v[0])/2-mx)*0,(u[1]+v[1])/2*k+my*(1-k),(u[2]+v[2])/2];
   return paint([p,mid(p,q,.9),q,mid(q,s,.84),s,mid(s,t,.9),t],glow?(front?'#f6ecd2':'#dccfae'):tone('#f1efe6',front?1:.84))+lines([[at(.3,a,z+h*.86),q],[at(.3,a,z+h*.1),s]],tone('#c3c8c6'),.16)};
  const sails=[[3.7,8,6,6],[5.5,11,6.6,6.6],[2.3,8.6,6.2,6],[4.3,16,6.4,6.6],[.5,13.6,6.4,6.4],[2.7,18.4,6,6.4],[5.9,19.4,6.2,6.6]],facesUs=([a])=>Math.sin(a)>.05;
  art+=lines([[-9,5],[9,4],[-7,-9]].map(([u,v])=>[[mx+u,my+v,.1],[mx,my,mh-2]]),tone('#aab2b1'),.1)+sails.filter(s=>!facesUs(s)).map(s=>sail(...s,false)).join('')+line([[mx,my,0],[mx,my,mh]],tone(steel),.9)+line([[mx+.26,my,0],[mx+.26,my,mh-.2]],tone('#a9b2b2'),.3)+sails.filter(facesUs).map(s=>sail(...s,true)).join('');
  // Banners on leaning posts along the street, trees and lamps.
  art+=[['#d8a845',24],['#c9733f',26],['#a84a58',28],[deep,30]].map(([c,x],i)=>line([[x,45.6,0],[x-.2,45.6,8.6-i*.4]],tone('#8b979b'),.34)+paint([[x+.2,45.62,2.2],[x+1.4,45.62,2.2],[x+1.3,45.62,8.2-i*.4],[x,45.62,8.4-i*.4]],on(c))).join('');
  art+=form([...cube(5,43,15,2.4,0,1.1,'#a7a093','#5d8a4c'),...cube(50,44.4,17,2.2,0,1.1,'#a7a093','#5d8a4c')]);
  art+=lift(grove([[7,44.2,.9],[12.4,44.2,.95],[17.8,44.2,.9]],tone,'#8fa05a'),1)+grove([[71,30,1],[71.4,39,1]],tone,'#8fa05a')+palms([[47,47,1],[53.6,47.4,.95],[60,47,1],[66.6,47.4,.95],[3,47.2,.9],[10.4,47.4,.95]],tone);
  // The train on its way to the station.
  const train=(x,w)=>form(cube(x,54.6,w,1.9,.35,2.5,'#e9e8e1','#cfd2cc'))+paint(patch(front(56.53),x+.3,1.5,w-.6,1),dark)+lines([[[x+.1,56.54,.75],[x+w-.1,56.54,.75]]],on('#6b4f86'),.4)+paint(patch(right(x+w+.03),54.9,1.4,1.3,1.1),dark);
  art+=train(20,8.4)+train(28.6,8.4)+lines([[[24,55.5,2.9],[25,55.5,3.9],[24.2,55.5,4.5]]],tone('#4b4f52'),.16);
  return art+people([[36,44.4,'#a4574a'],[37.2,44.6,'#d9d4c8'],[31,43,'#4f7286'],[40,42.6,'#c79a48'],[34.6,49.6,'#8d6a9a'],[22.6,49.8,'#4f7286'],[45,49.8,'#a4574a'],[57,49.8,'#d9d4c8'],[56,43.4,'#5f7d63'],[58.4,43.2,'#8d6a9a'],[63,43.4,'#a4574a']],tone,glow)+lamps([[20.6,50],[42,50],[64,50]],tone,glow)+form([...cab(8,51.8,'#a4574a'),...cab(50,51.8,'#d9d4c8'),...cab(60,57.9,'#4f7286')]);
 }}
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
