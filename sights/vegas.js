// The places of Las Vegas.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// A name on a wall that faces the front, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// A closed bend through a list of places on the ground.
const bend=(list,z,n=5)=>{const p=i=>list[(i+list.length)%list.length];return list.flatMap((_,i)=>Array.from({length:n},(_,k)=>{const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
// Someone standing, with a shirt of its own color.
const people=(list,tone,glow)=>inOrder(list).map(([x,y,c,z=0])=>line([[x,y,z],[x,y,z+.8]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,z+.75],[x,y,z+1.35]],tone(c,glow?1.35:1),.54)+line([[x,y,z+1.82],[x,y,z+1.87]],tone('#d9b08c',glow?1.3:1),.44)).join('');
const lamps=(list,tone,glow,h=3)=>list.map(([x,y])=>line([[x,y,0],[x,y,h]],tone('#3a4246'),.2)+line([[x,y,h+.2],[x,y,h+.25]],glow?'#fff0c2':tone('#e9ebe4'),.66)).join('');
const along=(list,reach,width)=>lines(list.map(([x,y,s=1,z=0])=>[[x,y,z+.02],[x+reach*s,y-reach*.4*s,z+.02]]),shadow,width);
// A tall palm with a round crown of leaves, and the green-barked palo verde.
const palms=(list,tone)=>along(list,2.6,.5)+inOrder(list).map(([x,y,s=1],i)=>{
 const h=8.2-(i%3)*.9,at=flatly(x,y,h*s,1.75*s),leaf=(a,r,c)=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return paint([[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at),tone(c))};
 return line([[x,y,0],[x,y,h*s]],tone('#8b7358'),.42*s)+line([[x-.08,y,0],[x-.08,y,h*s]],tone('#a68c6d'),.16*s)+line([[x,y,(h-1.1)*s],[x,y,(h-.2)*s]],tone('#a58a5c'),.85*s)+[-.5,.1,.7,1.3,1.9,2.5,3.1,3.7,4.3,5.1].map((a,i)=>leaf(a,1,i%2?'#4f7d47':'#3f6b41')).join('')+[.4,1.05,1.7,2.35,2.9].map(a=>leaf(a,.72,'#6d9855')).join('')}).join('');
// Dark cypress and pine trees with flat, wind-blown tops.
const cypress=(list,tone,color='#4a7355')=>panes(list.map(([x,y,s=1,z=0])=>oval(x+1*s,y-.4*s,1.8*s,1.2*s,z+.02,9)),shadow)+inOrder(list).map(([x,y,s=1,z=0])=>{
 const at=flatly(x,y,z,s);return lines([[[0,0],[.12,2.1]],[[.05,1.3],[-.8,2.6]],[[.08,1.5],[1,2.7]]].map(l=>l.map(at)),tone('#6d5540'),+(.3*s).toFixed(2))+[[-.95,2.75,1.05,.78],[1.1,2.85,1.1,.72],[.1,3.35,1.35,.86],[-.4,3.95,.8,.55]].map(([u,v,rx,ry],i)=>paint(Array.from({length:10},(_,j)=>{const q=j%2?.88:1.04;return [u+rx*q*Math.cos(j*.628),v+ry*q*Math.sin(j*.628)]}).map(at),tone(color,[.72,.84,.98,1.1][i]))).join('')}).join('');
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel, along the front, and a dome in rows.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(Math.PI*i/n),z+h*Math.sin(Math.PI*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
const dome=(x,y,r,z,h,color,{n=16,rows=5,turn=0}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*Math.PI/2/rows)),z+h*Math.sin(q*Math.PI/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n,from:turn,to:turn+2*Math.PI}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
// A flag that waves to the right of its pole.
// Windows on the front and the right wall of a box, and a wall in bands.
const glaze=(x,y,w,d,z,h,color,{cols=Math.max(1,Math.round(w/1.5)),side=Math.max(1,Math.round(d/1.5)),rows=1,fill=.7,tall=.6}={})=>panes([...grid(front(y+d+.03),x+.25,z,w-.5,h,cols,rows,fill,tall),...grid(right(x+w+.03),y+.25,z,d-.5,h,side,rows,fill,tall)],color);
// A long round shape with flat sides: a way around it, how far out and how high
// becomes a point. A sheet of wall or roof runs along it.
const oblong=(cx,cy,rx,ry,e)=>(a,k,z)=>{const c=Math.cos(a),s=Math.sin(a);return [cx+rx*k*Math.sign(c)*Math.abs(c)**(2/e),cy+ry*k*Math.sign(s)*Math.abs(s)**(2/e),z]};
const sheet=(at,from,to,n,k0,z0,k1,z1,color,level=false)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,m=(a+b)/2,v=(f,q)=>typeof f==='function'?f(q):f;return [[at(a,v(k0,a),v(z0,a)),at(b,v(k0,b),v(z0,b)),at(b,v(k1,b),v(z1,b)),at(a,v(k1,a),v(z1,a))],typeof color==='function'?color(i):color,level?up:[Math.cos(m),Math.sin(m),.01]]});
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
return {
 // The Sphere: a ball of screens in a low round hall. By day it smiles, at
 // night it is a full moon.
 sphere:{lot:[44,38],ground:'#85837d',scale:1.45,beams:[[14.6,29.6,3.6],[33.4,24.6,3.6]],draw({form,tone,lit,glow,box}){
  const pi=Math.PI,cx=21,cy=16.4,cz=9.4,r=13.2,cut=2.6,eye=[.406,.648,.644],over=[.8473,-.5312,0],above=[-.3417,-.5453,.7648];
  const unit=v=>{const n=Math.hypot(...v);return v.map(q=>q/n)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],face=(a,b)=>unit(eye.map((v,i)=>v+over[i]*Math.tan(a)+above[i]*Math.tan(b))),put=p=>[cx+p[0]*r,cy+p[1]*r,cz+p[2]*r];
  // Keeps a point on the part of the ball that can be seen above the hall.
  const seen=p=>{const d=dot(p,eye),low=(cut-cz)/r;let q=d<0?unit(p.map((v,i)=>v-eye[i]*d)):p;if(q[2]<low){const k=Math.sqrt(1-low*low)/Math.hypot(q[0],q[1]);q=[q[0]*k,q[1]*k,low]}return put(q)};
  const spot=(c,size,n=30,wide=1)=>{const e=unit([-c[1],c[0],.001]),f=[c[1]*e[2]-c[2]*e[1],c[2]*e[0]-c[0]*e[2],c[0]*e[1]-c[1]*e[0]];return Array.from({length:n},(_,i)=>{const t=2*pi*i/n;return seen(unit(c.map((v,k)=>v*Math.cos(size)+(e[k]*Math.cos(t)*wide+f[k]*Math.sin(t))*Math.sin(size))))})};
  const outline=()=>{const low=Math.asin((cut-cz)/r/above[2]),side=over.map((v,i)=>v*Math.cos(pi-low)+above[i]*Math.sin(pi-low)),mid=Math.atan2(eye[1],eye[0]),half=Math.atan2(side[1],side[0])-mid,k=Math.sqrt(r*r-(cut-cz)**2);
   return [...Array.from({length:41},(_,i)=>{const t=low+(pi-2*low)*i/40;return put(over.map((v,j)=>v*Math.cos(t)+above[j]*Math.sin(t)))}),...Array.from({length:15},(_,i)=>{const a=mid+half*(1-2*(i+1)/16);return [cx+k*Math.cos(a),cy+k*Math.sin(a),cut]})]};
  // The plaza, the hall with its doors, and the shadow of the ball.
  let art=paint(slab(0,34.4,44,3.6),tone('#66696c'))+lines([[[1,36.2,.04],[43,36.2,.04]]],tone('#d9c58a'),.14)+panes([oval(cx+7.4,cy-2.6,15,11.6,.03,32)],shadow)+lines([17.6,19.2].map(q=>Array.from({length:22},(_,i)=>{const a=.02+i*.075;return [cx+q*Math.cos(a),cy+q*Math.sin(a)*.94,.03]}).filter(p=>p[1]<33.8&&p[0]<43.4)),tone('#77756f'),.18);
  art+=palms([[3.4,5,.8],[2.6,11,.75],[38.6,4.4,.8]],tone)+form([...ring(cx,cy,[15.4,15.4],0,[15.4,15.4],2.6,'#d5d3cc',{n:44}),disc(cx,cy,15.4,15.4,2.6,'#b9b8b2',44)]);
  art+=panes(Array.from({length:30},(_,i)=>{const a=-.52+i*.072,b=a+.056,q=15.45;return [[cx+q*Math.cos(a),cy+q*Math.sin(a),.25],[cx+q*Math.cos(b),cy+q*Math.sin(b),.25],[cx+q*Math.cos(b),cy+q*Math.sin(b),1.75],[cx+q*Math.cos(a),cy+q*Math.sin(a),1.75]]}),glow?'#ffdc98':tone('#4d646d'));
  const light=unit([-.42,.42,.8]),ball=lit?['#7f8ca0','#95a1b3','#aab5c4','#bdc7d2','#ced5dc']:['#b98d35','#cfa244','#dcb150','#e4bc5d','#eac873'].map(c=>tone(c));
  art+=paint(outline(),ball[0])+[1.42,1.08,.76,.42].map((q,i)=>paint(spot(light,q,40),ball[i+1])).join('');
  if(lit)art+=[[-.52,.5,.2],[-.3,.62,.17],[-.62,.22,.18],[-.36,.3,.24],[-.08,.42,.13],[-.2,.12,.15],[.1,.18,.11],[-.5,-.08,.15],[.42,.46,.1]].map(([a,b,q])=>paint(spot(face(a,b),q,18),'#94a0b2')).join('')+[[.36,-.34,.06],[.5,-.06,.045],[.12,-.42,.05],[-.12,-.3,.035],[.62,.24,.04],[.28,.62,.035]].map(([a,b,q])=>paint(spot(face(a,b),q,12),'#dfe4e8')).join('');
  else art+=[-.34,.34].map(a=>paint(spot(face(a,.2),.2,24),tone('#f4f0e4'))+paint(spot(face(a+.05,.17),.095,18),tone('#3a2f26'))+paint(spot(face(a+.01,.22),.03,8),tone('#f4f0e4'))+line(Array.from({length:8},(_,i)=>{const t=(i/7-.5)*.42;return seen(face(a+t,.55-t*t*1.6+(a<0?1:-1)*t*.12))}),tone('#6b4a24'),.72)).join('')+
   paint([...Array.from({length:13},(_,i)=>{const t=(i/12-.5)*.84;return seen(face(t,-.2+t*t*.35))}),...Array.from({length:13},(_,i)=>{const t=(.5-i/12)*.84;return seen(face(t,-.5+t*t*1.95))})],tone('#6b3a28'))+paint([...Array.from({length:7},(_,i)=>{const t=(i/6-.5)*.4;return seen(face(t,-.37+.05*Math.cos(t*7)))}),...Array.from({length:7},(_,i)=>{const t=(.5-i/6)*.4;return seen(face(t,-.49+t*t*1.6))})],tone('#c4695a'));
  // The rows of lamps on the shell.
  art+=lines(Array.from({length:11},(_,k)=>{const z=-.38+k*.13,q=Math.sqrt(1-z*z);return Array.from({length:49},(_,i)=>{const a=1+(i-24)*pi/48*2;return [q*Math.cos(a),q*Math.sin(a),z]}).filter(p=>dot(p,eye)>.04).map(put)}).filter(l=>l.length>1),lit?'#5f6c8040':'#1a202426',.12);
  // Doors with a canopy, the bridge to the hotels, trees and visitors.
  art+=form([...cube(24,30.4,9,2.6,2.2,1.7,'#ece9e1'),...cube(24.3,32.3,.4,.4,0,2.2,'#a9adab'),...cube(32.2,32.3,.4,.4,0,2.2,'#a9adab')])+onSign('SPHERE',24.75,33.03,2.42,.86,.62,glow?'#a9cbe2':tone('#5f86a8'),.3);
  art+=form([1.4,4.4,7.4].flatMap(x=>cube(x,28.4,.5,.9,0,2.3,'#b5b4ad')))+form(cube(0,28,11.6,1.7,2.3,1.5,'#dfdcd4','#c6c4bc'))+panes(grid(front(29.73),.3,2.75,11,.7,7,1,.86,1),glow?'#ffdc98':tone('#4d646d'));
  art+=spotlight(14.6,29.6,2.6,glow,box)+spotlight(33.4,24.6,2.6,glow,box);
  return art+people([[14,33.4,'#a4574a'],[16.4,32.8,'#4f7286'],[18.4,33.6,'#c79a48'],[21.6,32.9,'#5f7d63'],[23,33.8,'#d9d4c8'],[35.4,32.6,'#a4574a'],[37.6,31,'#4f7286']],tone,glow)+palms([[39.4,31.6,.85],[41.6,27,.8],[4.6,33,.8],[10,33.4,.75]],tone)+lamps([[13,34],[34.2,34]],tone,glow)+form([...cab(8,35,'#d9d4c8'),...cab(22,36.6,'#a4574a'),...cab(33,35,'#4f7286')]);
 }},
 // The fountains of the Bellagio: rings of water on the lake before the curved
 // hotel, with small villas along the shore.
 fountains:{lot:[48,42],ground:'#8d9a72',scale:1.4,draw({form,tone,glow,open}){
  const pi=Math.PI,dark=glow?'#e9c27a':tone('#5a6a72'),cream='#dccba9',trim='#efe4cb',cx=24,cy=37,span=[-2.34,-.8];
  const at=(r,a,z)=>[cx+r*Math.cos(a),cy+r*.94*Math.sin(a),z],wall=(r,a0,a1,z,h,c,n=16)=>ring(cx,cy,[r,r*.94],z,[r,r*.94],z+h,c,{n,from:a0,to:a1,inside:true}),top=(r0,r1,a0,a1,z,c,n=16)=>ring(cx,cy,[r0,r0*.94],z,[r1,r1*.94],z,c,{n,from:a0,to:a1});
  // One wing of the hotel: a curved front, its roof and the end to the right.
  const wing=(r0,r1,a0,a1,h,n)=>{
   const end=[[at(r0,a1,0),at(r1,a1,0),at(r1,a1,h),at(r0,a1,h)],'#c9b48f',[-Math.sin(a1),Math.cos(a1),0]],start=[[at(r0,a0,0),at(r1,a0,0),at(r1,a0,h),at(r0,a0,h)],'#c9b48f',[Math.sin(a0),-Math.cos(a0),0]],bays=Math.round((a1-a0)/.058);
   return form([...wall(r0,a0,a1,0,h,cream,n),end,start,...top(r0,r1,a0,a1,h,'#a99f8c',n)])+
    panes(Array.from({length:bays*3},(_,i)=>{const c=i%bays,k=(i-c)/bays,a=a0+(c+.24)*(a1-a0)/bays,b=a0+(c+.76)*(a1-a0)/bays,z=[2.6,6.2,h-3][k],t=[3.1,h-9.8,2.1][k];return [at(r0-.03,a,z),at(r0-.03,b,z),at(r0-.03,b,z+t),at(r0-.03,a,z+t)]}),dark)+
    lines([5.95,h-3.3,h-.35].map(z=>Array.from({length:n+1},(_,i)=>at(r0-.05,a0+(a1-a0)*i/n,z))),tone(trim),.42)+lines(Array.from({length:Math.floor((h-10)/1.1)},(_,k)=>Array.from({length:n+1},(_,i)=>at(r0-.04,a0+(a1-a0)*i/n,7.2+k*1.1))),tone(cream),.16)};
  let art=wing(28.6,32.6,span[0],-1.98,12.4,6)+wing(28.2,33,-1.98,-1.16,14.2,10);
  // The middle with its lantern.
  art+=form(cube(22,5.6,4,3.2,14.2,1.7,cream,'#a99f8c'))+panes([.4,1.6,2.8].map(a=>arch(front(8.83),22+a,14.5,.8,1.2)),dark)+form([...ring(24,7.2,[1.3,1.3],15.9,[1.3,1.3],17.2,trim,{n:12}),...dome(24,7.2,1.5,17.2,1.2,'#8f9f92',{n:12,rows:3})])+line([[24,7.2,18.3],[24,7.2,19.3]],tone('#c9b06a'),.2);
  art+=wing(28.6,32.6,-1.16,span[1],12.4,6)+panes([0,1,2].flatMap(i=>[2.6,6.2,9.4].map((z,k)=>{const p=29+i*1.15,q=p+.62,h=[3.1,2.6,2.1][k],a=span[1]+.002;return [at(p,a,z),at(q,a,z),at(q,a,z+h),at(p,a,z+h)]})),dark);
  // The lake, the terrace and the villas under their tile roofs.
  const shore=[[3.4,21.4],[8,17.6],[16,14.8],[25,14.2],[34,14.9],[40.4,17.6],[44.8,21.8],[45.8,28],[42.6,33.8],[34,36],[23,36.4],[11,35.8],[4,32.4],[2.2,26.6]];
  art+=panes([bend(shore.map(([x,y])=>[24+(x-24)*1.03,25.4+(y-25.4)*1.05]),.04)],tone('#cdbd9b'))+panes([bend(shore,.06)],tone(glow?'#3f7f94':'#3c7a86'))+panes([bend(shore.map(([x,y])=>[24+(x-24)*.8,25.8+(y-25.8)*.74]),.07)],tone(glow?'#4f93a6':'#4a8a94'));
  const villa=(x,y,w,h)=>form([...cube(x,y,w,2.6,0,h,'#e0c79c'),...pitched(flat,x-.25,y+2.85,w+.5,3.1,h,1.1,'#b4694a','#d2b88c',{hip:.9})])+panes(Array.from({length:5},(_,i)=>arch(front(y+2.63),x+.28+i*(w-.4)/5,.2,.72,1.5)),glow?'#ffdc98':tone('#6a5a4a'));
  art+=cypress([[15.9,12.9,.7],[31.9,12.8,.7],[24.3,12.4,.6]],tone)+villa(9.4,13.6,5.2,2.4)+villa(17.6,11.2,5.4,2.8)+villa(25.4,11.2,5.4,2.6)+villa(34,13.2,5.2,2.4);
  art+=crests([[6,24,3],[9,30.6,3],[36.6,30.2,3.4],[39.6,20.4,3],[13,19.6,2.6],[31,33.6,3]],tone('#7fb0b6'));
  // The jets rise and fall: arcs along a ring, and tall ones in the middle.
  const foam=[tone('#dbe9ea',glow?1.45:1),tone('#f3f8f7',glow?1.55:1)],veil=glow?'#dcecef55':'#eef6f544';
  const arcs=(x,y,rx,ry,h,n,lean)=>{const pts=Array.from({length:n},(_,i)=>{const a=2*pi*i/n;return [x+rx*Math.cos(a),y+ry*Math.sin(a),a]});return lines(pts.map(([u,v,a])=>Array.from({length:6},(_,k)=>{const t=k/5;return [u-lean*Math.cos(a)*t,v-lean*Math.sin(a)*t,.1+h*(1-(1-t)**2)]})),foam[0],.3)};
  const jet=(x,y,h,w,k)=>'<g class="jet j'+k%4+(open?' runs':'')+'">'+paint([[x-w*.5,y+w*.3,.1],[x-w*.36,y+w*.22,h*.78],[x,y,h],[x+w*.36,y-w*.22,h*.78],[x+w*.5,y-w*.3,.1]],veil)+paint([[x-w*.2,y+w*.12,.1],[x-w*.07,y+w*.04,h*.96],[x+w*.07,y-w*.04,h*.96],[x+w*.2,y-w*.12,.1]],foam[1])+'</g>';
  const splash=(x,y,rx,ry,c=glow?'#bcdde255':'#dcebeb66')=>panes([oval(x,y,rx,ry,.09,22)],c);
  const around=(n,rx,ry,f)=>Array.from({length:n},(_,i)=>{const a=2*pi*(i+.5)/n;return [24+rx*Math.cos(a),25.6+ry*Math.sin(a),f(a),i]}).sort((a,b)=>near([a[0],a[1]])-near([b[0],b[1]])),outer=around(18,8.6,4.9,a=>4.4+1.2*Math.sin(3*a)),inner=around(8,3.3,2,()=>8.6);
  art+=splash(24,25.6,10,6)+splash(24,25.6,5,3.1)+splash(11,26.8,3.6,2.4)+splash(37.2,25.6,3.6,2.4);
  art+=[[11,26.8],[37.2,25.6]].map(([x,y])=>jet(x,y,6,1,3)+arcs(x,y,2.8,1.8,3.4,12,1.7)).join('')+outer.slice(0,9).map(([x,y,h,i])=>jet(x,y,h,.85,i)).join('')+inner.slice(0,4).map(([x,y,h,i])=>jet(x,y,h,1.05,i)).join('')+jet(24,25.6,11.8,1.5,2)+inner.slice(4).map(([x,y,h,i])=>jet(x,y,h,1.05,i)).join('')+outer.slice(9).map(([x,y,h,i])=>jet(x,y,h,.85,i)).join('');
  // The walk along the Strip with its balustrade, trees and onlookers.
  art+=paint(slab(0,37.8,48,4.2,.03),tone('#c9bda3'))+lines([[[1,37.9,1],[47,37.9,1]]],tone(trim),.34)+lines(Array.from({length:24},(_,i)=>[[1+i*2,37.9,.05],[1+i*2,37.9,1]]),tone(trim),.26);
  return art+people([[6,39.2,'#a4574a'],[7.2,39.4,'#4f7286'],[14,39,'#c79a48'],[18.6,39.8,'#5f7d63'],[21,39,'#8d6a9a'],[22.2,39.1,'#d9d4c8'],[29,39.3,'#4f7286'],[33.6,39.9,'#a4574a'],[35,39,'#c79a48'],[42,39.4,'#5f7d63']],tone,glow)+grove([[3.4,40.2,.7],[11,40.6,.7],[26,40.6,.7],[38.6,40.6,.7],[45.4,40,.7]],tone,'#5f8f5b')+lamps([[8.6,39],[16.6,39],[24.4,39],[31.4,39],[40.4,39]],tone,glow,2.8);
 }},
 // The Eiffel Tower of the Paris hotel, half as tall as the real one, with a
 // small arch, a palace front and the balloon.
 eiffel:{lot:[36,32],ground:'#a89d8a',scale:1.35,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,dark=glow?'#ffd98a':tone('#55656b'),cx=17,cy=16,iron=glow?'#c9a467':'#a08a64',bar=glow?'#f3d596':tone('#c3ad84');
  let art=paint(slab(0,27.4,36,4.6),tone('#66696c'))+lines([[[1,29.8,.04],[35,29.8,.04]]],tone('#d9c58a'),.14)+paint(slab(0,26.2,36,1.2),tone('#c6baa2'))+panes([[[23,22,.03],[36,17,.03],[36,12,.03],[23,10,.03]]],shadow);
  // The palace at the back with a slate roof and a taller middle.
  const hall=(x,w,h,r)=>form([...cube(x,2,w,6,0,h,'#d8c8a6'),...cube(x-.15,1.85,w+.3,6.3,h,.4,'#e9dec4')])+glaze(x,2,w,6,.4,h-.6,dark,{rows:2,fill:.46,tall:.68})+form(prism([[x,2],[x+w,2],[x+w,8],[x,8]],h+.4,0,'#6d7f88').slice(-1))+form([[[[x,8,h+.4],[x+w,8,h+.4],[x+w-.9,6.8,h+r],[x+.9,6.8,h+r]],'#6d7f88',[0,1,.5]],[[[x+w,2,h+.4],[x+w,8,h+.4],[x+w-.9,6.8,h+r],[x+w-.9,3.2,h+r]],'#6d7f88',[1,0,.5]],[[[x+.9,3.2,h+r],[x+w-.9,3.2,h+r],[x+w-.9,6.8,h+r],[x+.9,6.8,h+r]],'#83949b',up]])+panes(Array.from({length:Math.round(w/2.2)},(_,i)=>{const a=x+1.3+i*(w-2)/Math.round(w/2.2);return [[a,7.86,h+.7],[a+.7,7.86,h+.7],[a+.7,7.3,h+r-.6],[a,7.3,h+r-.6]]}),dark);
  art+=hall(2,9.4,5,2.2)+hall(20.6,13,5,2.2)+hall(10.6,10.8,6.4,2.8);
  art+=grove([[2.6,11.6,.75],[2.4,16.4,.75]],tone,'#5f8f5b');
  // The tower. Four legs lean in to the first floor, then to the second one.
  const tier=(z0,a,w0,z1,b,w1,rungs)=>[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sy])=>{
   const foot=(h,w,z)=>{const [x0,x1]=sx<0?[cx-h,cx-h+w]:[cx+h-w,cx+h],[y0,y1]=sy<0?[cy-h,cy-h+w]:[cy+h-w,cy+h];return [[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]},p=foot(a,w0,z0),q=foot(b,w1,z1),mix=(u,v,t)=>u.map((m,i)=>m+(v[i]-m)*t);
   const side=(i,j,out)=>[[p[i],p[j],q[j],q[i]],(glow?'!':'')+(glow?(out[1]>0?'#8f7547':'#6f5a38'):iron),out],net=(i,j)=>Array.from({length:rungs},(_,k)=>{const t=k/rungs,u=(k+1)/rungs;return [[mix(p[i],q[i],t),mix(p[j],q[j],u)],[mix(p[j],q[j],t),mix(p[i],q[i],u)],[mix(p[i],q[i],u),mix(p[j],q[j],u)]]}).flat();
   return form([side(3,2,[0,1,0]),side(1,2,[1,0,0]),side(0,1,[0,-1,0]),side(0,3,[-1,0,0])])+lines([...net(3,2),...net(1,2),[p[3],q[3]],[p[2],q[2]],[p[1],q[1]]],bar,.17)}).join('');
  const plate=(h,z,t,c)=>form(cube(cx-h,cy-h,2*h,2*h,z,t,c)),bow=(h,z0,z1,w)=>[[(u)=>[cx+u,cy+h,0]],[(u)=>[cx+h,cy-u,0]]].map(([f])=>line(Array.from({length:13},(_,i)=>{const a=pi*i/12,[x,y]=f(-w*Math.cos(a));return [x,y,z0+(z1-z0)*Math.sin(a)]}),bar,.4)).join('');
  const feet=[-1,1].flatMap(sy=>[-1,1].map(sx=>[cx+(sx<0?-7.2:4.4),cy+(sy<0?-7.2:4.4)]));
  art+=form(feet.flatMap(([x,y])=>cube(x,y,2.8,2.8,0,.8,'#cbbfa6')))+tier(.8,7,2.4,6.6,4.7,1.9,4)+bow(5.9,1.6,6.2,3.9);
  art+=plate(5.1,6.6,1.3,'#b7a37b')+panes([...grid(front(cy+5.13),cx-4.8,6.8,9.6,.9,9,1,.8,1),...grid(right(cx+5.13),cy-4.8,6.8,9.6,.9,9,1,.8,1)],dark)+plate(5.3,7.9,.3,'#cbb88e')+tier(8.2,4,1.7,13.2,2.5,1.2,4)+plate(2.9,13.2,.8,'#b7a37b')+panes([...grid(front(cy+2.93),cx-2.7,13.35,5.4,.5,6,1,.8,1),...grid(right(cx+2.93),cy-2.7,13.35,5.4,.5,6,1,.8,1)],dark);
  // The upper part narrows in a curve to the lookout at the top.
  const half=t=>.62+1.55*(1-t)**1.7,z=t=>14+15.6*t,n=9,corner=(t,sx,sy)=>[cx+sx*half(t),cy+sy*half(t),z(t)];
  for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;art+=form([[[corner(a,-1,1),corner(a,1,1),corner(b,1,1),corner(b,-1,1)],glow?'!#8f7547':iron,[0,1,0]],[[corner(a,1,-1),corner(a,1,1),corner(b,1,1),corner(b,1,-1)],glow?'!#6f5a38':iron,[1,0,0]]])}
  art+=lines([[-1,1,1,1],[1,1,1,-1]].flatMap(([a,b,c,d])=>Array.from({length:n},(_,k)=>{const s=k/n,t=(k+1)/n;return [[corner(s,a,b),corner(t,c,d)],[corner(s,c,d),corner(t,a,b)]]}).flat()).concat([[-1,1],[1,1],[1,-1]].map(([a,b])=>Array.from({length:n+1},(_,k)=>corner(k/n,a,b)))),bar,.17);
  art+=plate(1.15,29.6,.9,'#b7a37b')+panes([patch(front(cy+1.18),cx-1,29.8,2,.5),patch(right(cx+1.18),cy-1,29.8,2,.5)],dark)+form([...dome(cx,cy,.8,30.5,1,'#b7a37b',{n:10,rows:3})])+line([[cx,cy,31.4],[cx,cy,34]],bar,.28)+line([[cx,cy,34],[cx,cy,34.05]],on('#c9584a'),.55);
  // The arch at the front, and the blue balloon with its sign.
  const ax=26,ay=20.4,aw=6.4,ad=3.2,ah=6;
  art+=panes([shade(ax+aw,ay,ad,ah,36)],shadow)+form(cube(ax,ay,aw,ad,0,ah,'#ddcfb0'))+panes([arch(front(ay+ad+.03),ax+2.1,0,2.2,4.1),arch(right(ax+aw+.03),ay+1,0,1.2,3)],tone('#6d6250',glow?1.5:1))+form([...cube(ax-.2,ay-.2,aw+.4,ad+.4,ah-1.3,.35,'#ece1c8'),...cube(ax-.1,ay-.1,aw+.2,ad+.2,ah,.4,'#ece1c8','#cbbd9d')])+panes([.4,4.9].flatMap(a=>[patch(front(ay+ad+.04),ax+a,1.4,1.1,1.6)]),tone('#c4b490'));
  const bx=5.6,by=23,bz=9.6,br=2.6,ball=flatly(bx,by,bz,br),half2=(from,to,q=1)=>Array.from({length:13},(_,i)=>{const a=from+(to-from)*i/12;return [q*Math.cos(a),Math.sin(a)]});
  art+=line([[bx,by,0],[bx,by,5.6]],tone('#5f594e'),.6)+form([...cube(bx-1,by-.6,2,1.2,5.2,1,'#8a6a4a')])+lines([[-.9,-.6],[.9,-.6]].map(([u])=>[ball([u*.62,-.72]),[bx+u*.8,by-.1*u,6.2]]),tone('#cbb88e'),.14)+paint(Array.from({length:24},(_,i)=>[Math.cos(i*pi/12),Math.sin(i*pi/12)]).map(ball),on('#4a6d9a'))+paint([...half2(-pi/2,pi/2),...half2(pi/2,-pi/2,.55)].map(ball),on('#3b5a84'))+paint([...half2(-pi/2,pi/2,-.86),...half2(pi/2,-pi/2,-.3)].map(ball),on('#5d82ae'))+lines([.52,-.5].map(v=>Array.from({length:9},(_,i)=>{const u=-1+i/4;return ball([u*Math.sqrt(1-v*v),v-.12*(1-u*u)])})),on('#d9bd74'),.3)+word('PARIS',(u,v)=>ball([-.82+u*.23,-.24+v*.24]),on('#f0d890'),.26);
  return art+people([[9.6,26.6,'#a4574a'],[13,26.8,'#4f7286'],[15.6,26.6,'#c79a48'],[21.4,26.7,'#5f7d63'],[24.6,25.4,'#d9d4c8'],[28.8,25.2,'#a4574a']],tone,glow)+grove([[33.4,12,.75],[34,26.6,.7],[18.6,26.6,.7],[2.4,26.4,.7]],tone,'#5f8f5b')+lamps([[11.4,26.8],[23,26.8],[32,26.8]],tone,glow,2.8)+form([...cab(5,28.2,'#a4574a'),...cab(17,30.4,'#d9d4c8'),...cab(27,28.2,'#4f7286')]);
 }},
 // The Luxor: a pyramid of dark glass with a beam of light from its tip, a
 // sphinx before the gate, an obelisk and two stepped towers.
 luxor:{lot:[54,46],ground:'#b59a72',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),gold=on('#d8b465'),dark=glow?'#e9c27a':tone('#2f3a40'),x0=4,y0=4,w=26,tip=[x0+w/2,y0+w/2,17],cx=tip[0];
  let art=paint(slab(0,41.6,54,4.4),tone('#66696c'))+lines([[[1,43.8,.04],[53,43.8,.04]]],tone('#d9c58a'),.14)+paint(slab(13.4,30,7.2,11.6),tone('#cbb68f'))+panes([[[30,30,.03],[36.5,27.4,.03],[33,9,.03],[30,4,.03]]],shadow);
  // The towers at the back, one step above the other.
  const steps=(x,y,s)=>[[0,0,13,7,5.4],[1.1,1.1,10.8,5,4],[2.2,2.2,8.6,3,3.4]].reduce((sum,[a,b,ww,d,h],i,all)=>{const z=all.slice(0,i).reduce((n,p)=>n+p[4],0)*s;return sum+form(cube(x+a*s,y+b*s,ww*s,d*s,z,h*s,'#3d474c','#59605f'))+lines(Array.from({length:Math.round(h/1.1)},(_,k)=>{const q=z+(k+.75)*h*s/Math.round(h/1.1);return [[x+a*s,y+(b+d)*s+.03,q],[x+(a+ww)*s+.03,y+(b+d)*s+.03,q],[x+(a+ww)*s+.03,y+b*s,q]]}),glow?'#c79d55':tone('#6d7a7d'),.2)+line([[x+a*s,y+(b+d)*s,z+h*s],[x+(a+ww)*s,y+(b+d)*s,z+h*s],[x+(a+ww)*s,y+b*s,z+h*s]],gold,.24)},'');
  art+=panes([shade(50,3,7,12,54),shade(50,13.4,7,12,54)],shadow)+steps(37,3,1)+steps(37,13.4,1);
  // The pyramid: two walls that can be seen, with a line on every floor.
  const at=(a,b,t)=>[x0+w*(a+(.5-a)*t),y0+w*(b+(.5-b)*t),tip[2]*t],floors=15;
  art+=form([[[at(0,1,0),at(1,1,0),tip],glow?'!#2b343b':'#3e494f',[0,1,.6]],[[at(1,0,0),at(1,1,0),tip],glow?'!#1f272c':'#46525a',[1,0,.6]]]);
  art+=paint([at(0,1,.0),at(.42,1,0),tip],glow?'#323d45':tone('#4d5a61',.98))+lines(Array.from({length:floors-1},(_,k)=>{const t=(k+1)/floors;return [at(0,1,t),at(1,1,t),at(1,0,t)]}),glow?'#566169':tone('#5f6d74'),.13)+lines([.25,.5,.75].flatMap(a=>[[at(a,1,0),tip],[at(1,a,0),tip]]),glow?'#434e56':tone('#55636a'),.1)+lines([[at(0,1,0),tip],[at(1,1,0),tip],[at(1,0,0),tip]],gold,.42)+form([[[at(0,1,.95),at(1,1,.95),tip],'!'+gold,[0,1,.6]],[[at(1,0,.95),at(1,1,.95),tip],'!'+gold,[1,0,.6]]]);
  if(glow)art+=panes([[3,4],[5,7],[8,2],[10,9],[12,5],[15,11],[17,3],[18,8],[20,6],[7,10],[13,2],[22,3]].map(([a,k])=>{const t=(k+.25)/floors,u=(k+.8)/floors,p=.5+(a/26-.5);return [at(p,1,t),at(p+.03,1,t),at(p+.03,1,u),at(p,1,u)]}).concat([[4,3],[8,6],[12,2],[16,8],[20,4],[11,10]].map(([a,k])=>{const t=(k+.25)/floors,u=(k+.8)/floors,p=a/26;return [at(1,p,t),at(1,p+.03,t),at(1,p+.03,u),at(1,p,u)]})),'#d9b56e');
  // The beam goes straight up and fades.
  if(glow){const [bx,by]=solid(...tip);art+=[1,.86,.72,.58,.44,.3].map(s=>'<polygon points="'+[[-.35,0],[-1.1*s-.35,-30*s],[1.1*s+.35,-30*s],[.35,0]].map(([u,v])=>(bx+u).toFixed(2)+','+(by+v).toFixed(2)).join(' ')+'" fill="#f3efd8" opacity=".1"/>').join('')}
  // The pool with its umbrellas.
  art+=panes([slab(35.6,25.6,15.6,9.6,.03)],tone('#d6c7a6'))+panes([bend([[37.4,28],[42,26.8],[48.6,27.4],[49.8,31],[47,33.8],[42.6,32.6],[38.4,33.6],[36.6,31]],.05)],glow?'#4f8c99':tone('#5fa3ad'))+crests([[39,29.6,2.4],[44.6,31.2,2.6],[44,28.4,2]],tone('#a5d0d2',glow?1.4:1))+form([[36.6,26.6,'#a4574a'],[41.4,34.4,'#d9d4c8'],[45,34.6,'#c79a48'],[50.4,29.2,'#d9d4c8'],[45.4,26.2,'#4f7286']].flatMap(([x,y,c])=>[...cube(x-.06,y-.06,.12,.12,0,1.6,'#e4dfd2'),...ring(x,y,[1,1],1.5,[.02,.02],2.1,c,{n:8})]));
  // The gate, and the sphinx that guards it.
  art+=form(cube(12.6,29.4,9,2.2,0,4.4,'#d3b98a','#c0a679'))+panes([patch(front(31.63),14.6,0,5,3.1)],dark)+panes([.3,8].map(a=>patch(front(31.63),12.6+a,.4,.7,3.4)),tone('#a7804a'))+line([[12.6,31.64,4.1],[21.6,31.64,4.1],[21.6,29.4,4.1]],gold,.3);
  const sand='#d8bd8c',sx=cx;
  art+=panes([[[sx+2.6,39.4,.03],[sx+4.8,38.4,.03],[sx+4.8,31.8,.03],[sx+2.6,32.2,.03]]],shadow)+form([...cube(sx-2.8,32,5.6,8.6,0,.5,'#bfa678'),...cube(sx-2.3,32.2,4.6,3.2,.5,2.5,sand),...cube(sx-1.8,33.6,3.6,3.8,.5,3,sand)])+form([[[[sx-1.8,37.4,3.5],[sx+1.8,37.4,3.5],[sx+1.6,38,.9],[sx-1.6,38,.9]],sand,[0,1,.4]],[[[sx+1.8,37.4,3.5],[sx+1.6,38,.9],[sx+1.6,37.4,.5],[sx+1.8,37.4,.5]],sand,[1,0,0]]])+form([...cube(sx-2.2,36.6,1.2,3.7,.5,1,sand),...cube(sx+1,36.6,1.2,3.7,.5,1,sand)])+lines([[sx-1.6,40.32],[sx+1.6,40.32]].flatMap(([u,v])=>[-.25,.1,.4].map(k=>[[u+k,v,.6],[u+k,v,1]])),tone('#a88d60'),.12);
  // Its head in a striped cloth.
  const h0=3.5,cloth=[[-1.75,0],[-1.9,.5],[-1.25,2.5],[-.7,3.1],[.7,3.1],[1.25,2.5],[1.9,.5],[1.75,0]],fy=37.5;
  art+=form(cloth.map(([u,v],i)=>{const [p,q]=cloth[(i+1)%cloth.length];return [[[sx+u,35.8,h0+v],[sx+p,35.8,h0+q],[sx+p,fy,h0+q],[sx+u,fy,h0+v]],'#3f6a93',[(u+p)/2,0,v>1.4?1:0]]}))+paint(cloth.map(([u,v])=>[sx+u,fy,h0+v]),tone('#3f6a93'))+lines([[.45,1.86],[1,1.72],[1.55,1.55],[2.1,1.38]].flatMap(([v,q])=>[[[sx-q,fy+.02,h0+v],[sx-.92,fy+.02,h0+v]],[[sx+.92,fy+.02,h0+v],[sx+q,fy+.02,h0+v]]]),on('#d8b465'),.2)+lines([[[sx-1.2,fy+.02,h0+2.62],[sx+1.2,fy+.02,h0+2.62]]],on('#d8b465'),.26);
  art+=form(cube(sx-.88,fy-.3,1.76,.75,h0+.1,2.35,'#e0c696'))+lines([[[sx-.58,fy+.47,h0+1.65],[sx-.26,fy+.47,h0+1.65]],[[sx+.26,fy+.47,h0+1.65],[sx+.58,fy+.47,h0+1.65]]],tone('#4a3a2a'),.2)+line([[sx,fy+.5,h0+1.4],[sx,fy+.5,h0+1]],tone('#b8996a'),.22)+line([[sx-.3,fy+.47,h0+.62],[sx+.3,fy+.47,h0+.62]],tone('#8a6a4a'),.16)+line([[sx,fy+.55,h0+.1],[sx,fy+.6,h0-.7]],tone('#c9a86f'),.34);
  // The obelisk with the name, palms and visitors.
  const ox=33.6,oy=34,tall=13.4;
  const needle=(q,z,p,y)=>form([[[[ox-q,oy+q,z],[ox+q,oy+q,z],[ox+p,oy+p,y],[ox-p,oy+p,y]],'#d3b98a',[0,1,.1]],[[[ox+q,oy-q,z],[ox+q,oy+q,z],[ox+p,oy+p,y],[ox+p,oy-p,y]],'#d3b98a',[1,0,.1]]]);
  art+=panes([shade(ox+1.9,oy-1.6,3.4,4.4)],shadow)+form(cube(ox-1.9,oy-1.9,3.8,3.8,0,.8,'#bfa678'))+needle(1.45,.8,1,tall)+form([[[[ox-1,oy+1,tall],[ox+1,oy+1,tall],[ox,oy,tall+1.7]],'!'+gold,[0,1,.6]],[[[ox+1,oy-1,tall],[ox+1,oy+1,tall],[ox,oy,tall+1.7]],'!'+on('#b08f49'),[1,0,.6]]])+[...'LUXOR'].map((c,i)=>onSign(c,ox-.42,oy+1.5-(11.6-i*2.2)*.034,10.6-i*2.2,.84,.8,on('#4a3a2a',1),.24)).join('');
  if(glow)art+=[...'LUXOR'].map((c,i)=>onSign(c,ox-.42,oy+1.5-(11.6-i*2.2)*.034,10.6-i*2.2,.84,.8,'#ffe9b8',.24)).join('');
  return art+palms([[9.4,32.6,.8],[9.2,36,.85],[9.6,39.6,.8],[24.8,32.6,.8],[24.6,36,.85],[25,39.6,.8],[38.6,38.4,.8],[43.6,39.2,.85],[49,38.6,.8],[50.4,36,.8],[3.4,34.4,.8]],tone)+people([[12.2,38,'#a4574a'],[21.4,37.4,'#4f7286'],[22.4,39.6,'#c79a48'],[14.6,40.9,'#5f7d63'],[30,39.6,'#d9d4c8'],[36,39.4,'#a4574a']],tone,glow)+form([...cab(8,42.2,'#d9d4c8'),...cab(26,44.2,'#4f7286'),...cab(42,42.2,'#a4574a')]);
 }},
 // The Strat: the tallest tower of the city, with rides on its top.
 strat:{lot:[38,32],ground:'#a3998a',scale:1.35,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,dark=glow?'#ffd98a':tone('#4f646d'),stone='#ddd3bd',cx=18,cy=14;
  let art=paint(slab(0,27.4,38,4.6),tone('#66696c'))+lines([[[1,29.8,.04],[37,29.8,.04]]],tone('#d9c58a'),.14)+paint(slab(0,26.4,38,1),tone('#c2b8a4'))+panes([[[22,19,.03],[38,12,.03],[38,7,.03],[22,9.4,.03]]],shadow);
  // The hotel towers and the low casino.
  const tower=(x,y,w,d,h)=>form(cube(x,y,w,d,0,h,'#cdbf9f','#a39a88'))+glaze(x,y,w,d,3.6,h-4.6,dark,{rows:Math.round((h-4.6)/1.4),fill:.62,tall:.6})+line([[x,y+d+.03,h-.3],[x+w+.03,y+d+.03,h-.3],[x+w+.03,y,h-.3]],on('#b0553f'),.4);
  art+=tower(2,2,12.4,5,11)+tower(23,2,13,5,9.6)+form(cube(2,7,33,14,0,3.4,'#c9bb9c','#9d9585'))+glaze(2,7,33,14,.3,2.3,dark,{cols:15,side:7,fill:.8,tall:.94})+line([[2,21.04,3.1],[35.04,21.04,3.1],[35.04,7,3.1]],on('#b0553f'),.36)+form([[5,10],[8.6,16],[27,10.4],[31,15.6]].flatMap(([x,y])=>cube(x,y,2.4,1.6,3.4,.8,'#b3b0a5')));
  // The shaft: three legs of concrete that lean together and open again.
  const r=z=>1.75+2.9*Math.max(0,1-z/15)**2+.9*Math.max(0,(z-17)/9)**1.6,z0=3.4,z1=26,n=12,ribs=[0,2.09,4.19].map(a=>a+.99);
  const band=(from,to)=>Array.from({length:n},(_,k)=>{const a=z0+(z1-z0)*k/n,b=z0+(z1-z0)*(k+1)/n;return ring(cx,cy,[r(a),r(a)],a,[r(b),r(b)],b,stone,{n:18,from,to})}).flat();
  art+=form([...ring(cx,cy,[6.4,6.4],z0,[5.6,5.6],z0+1.1,'#cdbf9f',{n:24}),disc(cx,cy,5.6,5.6,z0+1.1,'#b1a793',24)])+form(band(0,2*pi));
  // Dark glass between the legs.
  const strip=(a,wide)=>{const p=(z,s)=>[cx+(r(z)+.02)*Math.cos(a+s*wide/r(z)**.7),cy+(r(z)+.02)*Math.sin(a+s*wide/r(z)**.7),z],q=Array.from({length:n+1},(_,k)=>z0+1.2+(z1-z0-1.2)*k/n);return paint([...q.map(z=>p(z,-1)),...[...q].reverse().map(z=>p(z,1))],glow?'#cfe0e6':tone('#6d7f84'))};
  art+=strip(ribs[0]+1.045,.3)+strip(ribs[0]-1.045,.3)+lines([ribs[0],ribs[0]+.42,ribs[0]-.42].map(a=>Array.from({length:n+1},(_,k)=>{const z=z0+1.2+(z1-z0-1.2)*k/n;return [cx+(r(z)+.02)*Math.cos(a),cy+(r(z)+.02)*Math.sin(a),z]})),tone('#c4b99f',glow?1.3:1),.16);
  // The pod: a bowl, two rows of windows and the deck with the rides.
  const drum=(a,za,b,zb,c)=>ring(cx,cy,[a,a],za,[b,b],zb,c,{n:24});
  art+=form(drum(2.65,26,4.7,28.6,'#7c4a3e'))+lines(Array.from({length:12},(_,i)=>{const a=-.75+i*.3;return [[cx+2.68*Math.cos(a),cy+2.68*Math.sin(a),26.05],[cx+4.72*Math.cos(a),cy+4.72*Math.sin(a),28.55]]}),tone('#5f372e'),.16)+form(drum(4.7,28.6,5,30.2,i=>glow?i%2?'!#ffdc98':'!#ecc47e':i%2?'#33454d':'#3d525b'))+form([...drum(5.1,30.2,5.1,30.7,stone),disc(cx,cy,5.1,5.1,30.7,'#a9a08e',24)])+form(drum(4,30.7,4.3,32,i=>glow?i%2?'!#ffdc98':'!#ecc47e':i%2?'#33454d':'#3d525b'))+form([...drum(4.5,32,4.5,32.4,'#a9493c'),disc(cx,cy,4.5,4.5,32.4,'#8f877a',24)]);
  art+=form([...drum(1.6,32.4,1.2,34,stone),disc(cx,cy,1.2,1.2,34,'#b1a793',16)]);
  // One ride shoots up the mast, one tips over the edge, one swings out.
  art+=line([[cx-2.6,cy+1.8,32.4],[cx-3.4,cy+5,33.2],[cx-3.9,cy+6.6,32.4]],on('#b0553f'),.42)+form(cube(cx-4.3,cy+5.6,.9,1.7,32.6,.6,'#4f7286'))+lines([[[cx,cy,34],[cx,cy,42.6]]],tone('#d9dcd6',glow?1.3:1),.5)+lines([[-.45,.3],[.45,-.3]].map(([u,v])=>[[cx+u,cy+v,34],[cx+u*.6,cy+v*.6,40.6]]),on('#a9493c'),.2)+line([[cx-.75,cy+.45,36.6],[cx+.75,cy-.45,36.6]],on('#c9584a'),.75)+line([[cx,cy,40.6],[cx,cy,45.4]],tone('#c9cdc9',glow?1.3:1),.26)+line([[cx,cy,45.4],[cx,cy,45.45]],on('#e06a52'),.7)+line([[cx+2.4,cy-1.4,32.4],[cx+3,cy-2,34.6],[cx+5.6,cy-2.6,35]],tone('#c79a48'),.3)+line([[cx+5.6,cy-2.6,35],[cx+5.8,cy-2.7,33.6]],tone('#d9dcd6'),.18)+line([[cx+5.5,cy-2.6,33.5],[cx+6.1,cy-2.8,33.5]],on('#c79a48'),.5);
  // The gate with the name.
  art+=form(cube(12,21,12,3,0,.3,'#c2b8a4'))+form([...[12.4,23].map(x=>cube(x,23,.6,.6,.3,3.1,stone)).flat(),...cube(12,20.9,12,3,3.4,1.7,'#3a3f52','#8f877a')])+onSign('THE STRAT',13.1,23.93,3.72,.74,.52,on('#f0d9b0'),.26);
  return art+palms([[4.4,23.8,.85],[8.6,24.6,.8],[27.4,24.4,.8],[31.6,24.6,.85],[34.8,24,.8]],tone)+people([[11,25.6,'#a4574a'],[15,25.2,'#4f7286'],[17.4,25.8,'#c79a48'],[20,25.2,'#5f7d63'],[25.4,25.8,'#d9d4c8'],[34,26,'#a4574a']],tone,glow)+lamps([[6.4,26.6],[22.4,26.6],[29.4,26.6]],tone,glow)+form([...cab(6,28.2,'#4f7286'),...cab(18,30.4,'#d9d4c8'),...cab(29,28.2,'#a4574a')]);
 }},
 // The sign that welcomes everyone to Las Vegas, on its island in the road.
 welcome:{lot:[24,20],ground:'#66696c',scale:1.15,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=12,y=9.6,z=8.4,red=on('#c4553f'),put=(u,v)=>[cx+u,y+.3,z+v],face=(u,v)=>[cx+u,y+.34,z+v];
  // The road on both sides and the island of lawn, sand and stones.
  let art=lines([[[1,1.7,.04],[23,1.7,.04]],[[1,18.4,.04],[23,18.4,.04]]],tone('#e6e6de'),.12)+lines([[[1,3.2,.04],[23,3.2,.04]],[[1,16.6,.04],[23,16.6,.04]]],tone('#d9c58a'),.16)+form(prism([[1.6,5.4],[22.4,5.4],[23,9.8],[22.4,14.6],[1.6,14.6],[1,9.8]],0,.25,'#c9c2b2','#c29a72'))+panes([bend([[4,12.4],[9,10.8],[15,10.8],[20.4,12.2],[19.6,13.9],[12,14.1],[4.6,13.8]],.27)],tone('#6f9a5e'))+panes([[[cx-1,y+.4,.27],[cx+1.6,y+.4,.27],[cx+6.6,y-1.4,.27],[cx+4,y-1.4,.27]]],shadow);
  art+=palms([[4.6,7,.95],[19.6,6.8,1]],tone);
  // Two posts with a bar across, and the star on top.
  const post=u=>form(cube(cx+u-.24,y-.24,.48,.48,.25,z+4.9,glow?'!#5a93b8':'#5a93b8'));
  art+=post(-1.25)+form(cube(cx-1.25,y-.2,2.5,.4,z+4.75,.4,glow?'!#5a93b8':'#5a93b8'))+post(1.25)+form(cube(cx-1.49,y-.2,2.98,.4,z+3.2,.34,glow?'!#4d81a4':'#4d81a4'));
  // The board: a wide shape with four curved sides.
  const w=5.6,h=2.75,edge=(q=1)=>[[0,1],[1,0],[0,-1],[-1,0]].flatMap(([a,b],i,all)=>{const [c,d]=all[(i+1)%4];return Array.from({length:7},(_,k)=>{const t=k/7,u=a+(c-a)*t,v=b+(d-b)*t,out=1+.34*Math.sin(pi*t)**1.1;return [u*out*w*q,v*out*h*q]})});
  art+=form([...edge(1.05).map(([u,v],i,all)=>{const [p,q]=all[(i+1)%all.length];return [[[cx+u,y-.3,z+v],[cx+p,y-.3,z+q],[cx+p,y+.3,z+q],[cx+u,y+.3,z+v]],'#b9a06a',[(u+p)/2,0,(v+q)*1.2]]})])+paint(edge(1.05).map(([u,v])=>put(u,v)),on('#d9b85f'))+paint(edge(.96).map(([u,v])=>face(u,v)),on('#f3efe2'));
  art+=lines(edge(1.005).map(([u,v])=>[face(u,v),face(u+.01,v)]),glow?'#fff2c4':tone('#f6e7b8'),.34);
  // Seven coins with the letters of WELCOME.
  const coins=[...'WELCOME'].map((c,i)=>{const u=(i-3)*1.22;return [c,u,3.6-.06*(i-3)**2]});
  art+=coins.map(([,u,v])=>paint(Array.from({length:18},(_,k)=>face(u+.66*Math.cos(k*pi/9),v+.66*Math.sin(k*pi/9))),on('#b9bdb9')))+coins.map(([,u,v])=>paint(Array.from({length:18},(_,k)=>[cx+u+.56*Math.cos(k*pi/9),y+.36,z+v+.56*Math.sin(k*pi/9)]),on('#f3efe2'))).join('')+coins.map(([c,u,v])=>word(c,(a,b)=>[cx+u-.24+a*.48,y+.38,z+v-.36+b*.36],red,.17)).join('');
  // What it says.
  const says=(text,v,wide,tall,color,width)=>word(text,(a,b)=>[cx-(text.length*1.5-.5)*wide/2+a*wide,y+.38,z+v+b*tall],color,width);
  art+=says('TO FABULOUS',1.32,.31,.38,on('#4a6d9a'),.12)+says('LAS VEGAS',-.72,.63,.82,red,.27)+says('NEVADA',-1.74,.42,.34,on('#4a6d9a'),.13);
  const star=Array.from({length:16},(_,i)=>{const a=pi/2+i*pi/8,q=i%2?.42:i%4?.95:1.85;return [cx+q*Math.cos(a)*.86,y+.42,z+5.7+q*Math.sin(a)]});
  art+=paint(star,red)+paint(star.map(([a,b,c])=>[cx+(a-cx)*.5,b+.02,z+5.7+(c-z-5.7)*.5]),on('#f0cf7a'));
  // Stones, plants and people who wait for a picture.
  art+=form([[3,11,1],[7,13.6,.8],[18,10.4,.9],[20.8,11,.7]].flatMap(([x,q,s])=>prism([[x-.9*s,q-.3*s],[x+.1*s,q-.6*s],[x+.9*s,q],[x+.4*s,q+.6*s],[x-.6*s,q+.5*s]],.25,.75*s,'#b06f52','#c4866a')));
  return art+people([[10,12,'#a4574a',.27],[11.1,12.2,'#4f7286',.27],[13.2,12.1,'#c79a48',.27],[15.8,13.4,'#5f7d63',.27],[17,13.6,'#d9d4c8',.27],[18.1,13.7,'#8d6a9a',.27]],tone,glow)+form([...cab(2.4,17,'#a4574a'),...cab(15,17.1,'#d9d4c8')]);
 }},
 // Allegiant Stadium: black glass with silver lines, a roof that lets the light
 // through, tall windows toward the Strip and the field that rolls outside.
 allegiant:{lot:[68,54],ground:'#8d8a83',scale:1.6,beams:[[26,34,12],[54,34,12]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=41,cy=22,at=oblong(cx,cy,24,17,2.5),silver=lit?'#dfe5e8':tone('#cfd5d6'),black='#30373c',high=a=>10.6+.9*Math.cos(a-2.6),out=t=>.925+.075*t,wall=(a,t)=>at(a,out(t)+.002,1.8+(high(a)-1.8)*t);
  let art=paint(slab(0,48.4,68,5.6),tone('#66696c'))+lines([[[1,51.2,.04],[67,51.2,.04]]],tone('#d9c58a'),.14)+paint(slab(0,41,68,7.4),tone('#a39e94'))+lines(Array.from({length:16},(_,i)=>[[2+i*4.3,41.1,.04],[2+i*4.3,48.3,.04]]),tone('#96918a'),.12)+panes([Array.from({length:40},(_,i)=>{const p=at(2*pi*i/40,1,0);return [Math.min(67.8,p[0]+4.6),Math.max(.6,p[1]-1.9),.03]})],shadow);
  // The field on its rails, green from the sun.
  art+=panes([shade(12.6,12.6,21,1,16)],shadow)+form(cube(2.4,12.6,10.2,21,0,.7,'#5d6366','#5d6366'))+paint(slab(2.9,13.1,9.2,20,.72),tone('#5f9a55',lit?1.25:1))+panes([0,2,4,6,8].map(i=>slab(2.9,13.1+i*2.2+.1,9.2,2,.73)),tone('#6da862',lit?1.25:1))+lines([[[3.5,13.7,.75],[11.5,13.7,.75],[11.5,32.5,.75],[3.5,32.5,.75],[3.5,13.7,.75]],...Array.from({length:9},(_,i)=>[[3.5,15.6+i*1.875,.75],[11.5,15.6+i*1.875,.75]])],tone('#eef1ea',lit?1.3:1),.14)+lines([15.4,20.4,25.4,30.4].map(y=>[[12.7,y,.05],[19.6,y,.05]]),tone('#5d6366'),.24);
  // The way around for a place along the front.
  const along=x=>{const q=(x-cx)/24;return Math.acos(Math.sign(q)*Math.abs(q)**1.25)};
  // The foot with its doors, and the black wall that leans outward.
  art+=form(sheet(at,-1.5,4.2,60,.9,0,.9,1.9,i=>glow?i%2?'!#e9c98c':'!#d3b073':i%2?'#4a5c65':'#546973'))+form(sheet(at,-1.5,4.2,64,out(0),1.8,out(1),high,black));
  const shine=(a0,a1,t0,t1,c)=>paint([...Array.from({length:11},(_,i)=>wall(a0+(a1-a0)*i/10,t0)),...Array.from({length:11},(_,i)=>wall(a1-(a1-a0)*i/10,t1))],c),glass=(a0,a1,t0,t1,n,c)=>panes(Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*(i+.06)/n,b=a0+(a1-a0)*(i+.94)/n;return [wall(a,t0),wall((a+b)/2,t0),wall(b,t0),wall(b,t1),wall((a+b)/2,t1),wall(a,t1)]}),c);
  art+=lines(Array.from({length:40},(_,i)=>{const a=-.8+i*.115;return [wall(a,0),wall(a,.98)]}),tone('#454e54',lit?1.2:1),.08)+lines([.34,.67].map(t=>Array.from({length:61},(_,i)=>wall(-.85+i*.08,t))),tone('#454e54',lit?1.2:1),.08);
  // Silver lines that rise and fall around the wall.
  const trace=list=>Array.from({length:(list.length-1)*8+1},(_,i)=>{const k=Math.min(list.length-2,Math.floor(i/8)),t=i/8-k,s=t*t*(3-2*t),[a,p]=list[k],[b,q]=list[k+1];return wall(a+(b-a)*t,p+(q-p)*s)});
  art+=shine(1.02,2.2,.24,.68,on('#3c3f66'))+shine(1.02,1.42,.24,.68,on('#6a5a94'))+paint([wall(1.42,.24),wall(1.74,.24),wall(1.58,.68),wall(1.42,.68)],on('#8f7fb4'))+paint([wall(1.92,.24),wall(2.2,.24),wall(2.2,.68),wall(1.8,.68)],on('#4f6f9a'))+word('GO RAIDERS',(u,v)=>wall(along(29.6+u*1.42),.355+v*.105),on('#eef1f4'),.34);
  art+=glass(-.42,.5,.1,.84,11,glow?'#e9c98c':tone('#7f9aa8'))+lines([.35,.6].map(t=>Array.from({length:13},(_,i)=>wall(-.42+i*.0767,t))),tone(black),.2);
  art+=lines([trace([[-.9,.9],[-.5,.94],[.4,.94],[.76,.6],[1.02,.77],[1.6,.78],[2.24,.77],[2.5,.62],[2.9,.94],[4,.94]]),trace([[-.9,.03],[-.5,.02],[.46,.02],[.76,.36],[1.02,.13],[1.6,.12],[2.24,.13],[2.5,.36],[2.9,.03],[4,.03]])],silver,.34);
  art+=word('ALLEGIANT STADIUM',(u,v)=>wall(along(28.4+u*.95),.82+v*.058),lit?'#f0f3f4':tone('#e3e7e6'),.3);
  // The roof: a black rim, then cushions that let the light through.
  const lid=(k,z)=>Array.from({length:64},(_,i)=>{const a=2*pi*i/64;return at(a,k,high(a)+z)});
  art+=form([[lid(1,0),'#3a4248',up]])+line([...lid(1,.02),lid(1,.02)[0]],silver,.24)+form(sheet(at,0,2*pi,64,.86,a=>high(a)+.02,.8,a=>high(a)+.9,'#4a535a'))+form([[lid(.8,.9),lit?'!#a9b5bd':'#cdd4d5',up]])+form([[lid(.5,1),lit?'!#b8c3ca':'#d9dfdf',up]]);
  const rim=a=>at(a,.8,high(a)+.92),bent=q=>Math.sign(q)*Math.abs(q)**1.25;
  art+=lines([...Array.from({length:15},(_,i)=>{const a=Math.acos(bent(-.91+i*.13));return [rim(a),rim(-a)]}),...Array.from({length:9},(_,i)=>{const a=Math.asin(bent(-.88+i*.22));return [rim(a),rim(pi-a)]})],lit?'#8d9aa3':tone('#aab4b7'),.15);
  art+=spotlight(26,34,11.6,glow,box)+spotlight(54,34,11.6,glow,box);
  // The plaza: tents, fans, palms and cars on their way in.
  const tent=(x,y,c)=>panes([shade(x+2.4,y,2,1.6)],shadow)+lines([[x,y+2],[x+2.4,y+2],[x+2.4,y]].map(([u,v])=>[[u,v,0],[u,v,1.7]]),tone('#c9cdca'),.14)+form([[[[x,y,1.7],[x+2.4,y,1.7],[x+1.2,y+1,2.7]],c,[0,-1,1]],[[[x,y+2,1.7],[x+2.4,y+2,1.7],[x+1.2,y+1,2.7]],c,[0,1,1]],[[[x+2.4,y,1.7],[x+2.4,y+2,1.7],[x+1.2,y+1,2.7]],c,[1,0,1]]]);
  art+=palms([[4,38.6,.85],[9.4,39.6,.8],[15.6,38.8,.85],[64.6,33.6,.85],[65,13,.8]],tone)+tent(20,42.4,'#4a5055')+tent(24,42.6,'#c9cdca')+tent(51,42.4,'#4a5055')+tent(55,42.6,'#c9cdca');
  return art+people([[8,43.6,'#4a5055'],[11,45,'#c9cdca'],[14.6,43.4,'#4a5055'],[18,45.4,'#d9d4c8'],[29,43.2,'#4a5055'],[31.4,44.6,'#c9cdca'],[33,42.8,'#a4574a'],[35.6,44.4,'#4a5055'],[38,43,'#c9cdca'],[40.4,45.2,'#4a5055'],[43,43.4,'#4f7286'],[46,44.8,'#c9cdca'],[48.6,43.2,'#4a5055'],[59.4,43.4,'#c9cdca'],[62,44.8,'#4a5055']],tone,glow)+lamps([[6,47.4],[22,47.4],[38,47.4],[54,47.4]],tone,glow,3.6)+form([...cab(7,49.2,'#d9d4c8'),...cab(20,52.2,'#4a5055'),...cab(34,49.2,'#a4574a'),...cab(47,52.2,'#4f7286'),...cab(58,49.2,'#c9cdca')]);
 }},
 // T-Mobile Arena: bronze panels sweep around to a wall of glass with a screen,
 // above a plaza full of people.
 tmobile:{lot:[54,46],ground:'#a39b8d',scale:1.5,beams:[[17,26,11.6],[39,25,11.6]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=28,cy=18,at=oblong(cx,cy,21,14,2.2),high=a=>10+1.1*Math.sin(a-.9),k=t=>.9+.1*Math.min(1,t*1.15),wall=(a,t)=>at(a,k(t)+.003,high(a)*t),white='#d9dbd6';
  let art=paint(slab(0,41.4,54,4.6),tone('#66696c'))+lines([[[1,43.7,.04],[53,43.7,.04]]],tone('#d9c58a'),.14)+paint(slab(0,33.6,54,7.8),tone('#b9b0a0'))+lines(Array.from({length:13},(_,i)=>[[2+i*3.9,33.7,.04],[4.6+i*3.9,41.3,.04]]),tone('#a99f8f'),.13)+panes([Array.from({length:40},(_,i)=>{const p=at(2*pi*i/40,1,0);return [Math.min(53.8,p[0]+4),Math.max(.4,p[1]-1.6),.03]})],shadow);
  // The garage next to it.
  art+=form(cube(.8,5,5.4,22,0,6.4,'#c9b792','#a39a86'))+panes([.8,2.7,4.6].flatMap(z=>[patch(front(27.03),1.1,z,4.8,1),patch(right(6.23),5.4,z,21.2,1)]),glow?'#c9a463':tone('#565b59'));
  // The wall in four parts: bronze, glass, a dark net and the foot.
  const span=(from,to,n,t0,t1,c)=>form(sheet(at,from,to,n,k(t0),a=>high(a)*t0,k(t1),a=>high(a)*t1,c));
  art+=span(-1.4,4.4,60,0,.24,i=>glow?i%2?'!#e9c27a':'!#d3ac66':i%2?'#51676f':'#5b737c')+span(-1.4,.75,24,.24,1,'#5a5f61')+span(.75,2.05,20,.24,1,i=>glow?'!#8fa9c4':i%2?'#5b7883':'#668592')+span(2.05,4.4,28,.24,1,'#a9713f');
  const row=(from,to,t,n=24)=>Array.from({length:n+1},(_,i)=>wall(from+(to-from)*i/n,t));
  art+=lines([.4,.55,.7,.85].map(t=>row(2.05,4.3,t)),tone('#875730'),.2)+lines(Array.from({length:14},(_,i)=>{const a=2.18+i*.16;return [wall(a,.25),wall(a+.1,.99)]}),tone('#8f5d34'),.1)+paint([...row(2.05,2.9,.55,8),...row(2.05,2.75,.7,8).reverse()],tone('#c08a52'))+paint([...row(2.4,3.4,.72,8),...row(2.5,3.3,.84,8).reverse()],tone('#c08a52'))+lines(Array.from({length:12},(_,i)=>{const a=-.95+i*.14;return [wall(a,.25),wall(a+.12,.98)]}).concat([.45,.65,.85].map(t=>row(-1,.75,t))),tone('#757b7c'),.1);
  // The screen on the glass, and white ribbons that frame it.
  const tile=(a0,a1,t0,t1,c)=>paint([...Array.from({length:9},(_,i)=>wall(a0+(a1-a0)*i/8,t0)),...Array.from({length:9},(_,i)=>wall(a1-(a1-a0)*i/8,t1))],c);
  art+=tile(.86,1.94,.45,.9,on('#33507c'))+tile(.86,1.2,.45,.9,on('#4a6d9a'))+tile(1.62,1.94,.45,.9,on('#2b4168'))+paint([wall(1.2,.45),wall(1.46,.45),wall(1.3,.9),wall(1.2,.9)],on('#6f93bd'))+word('SHOWTIME',(u,v)=>{const q=(23.4+u*1.34-28)/21;return wall(Math.acos(Math.sign(q)*Math.abs(q)**1.1),.575+v*.1)},on('#f0ece0'),.4);
  const ribbon=(list,w,c)=>{const p=Array.from({length:(list.length-1)*8+1},(_,i)=>{const q=Math.min(list.length-2,Math.floor(i/8)),t=i/8-q,s=t*t*(3-2*t),[a,x]=list[q],[b,y]=list[q+1];return [a+(b-a)*t,x+(y-x)*s]});return paint([...p.map(([a,t])=>wall(a,t)),...p.reverse().map(([a,t])=>wall(a,Math.min(1,t+w)))],c)};
  art+=ribbon([[-.9,.1],[.3,.2],[1.2,.3],[2,.28],[2.5,.2],[3.6,.12]],.09,on(white))+ribbon([[.4,.24],[.62,.62],[.86,.93]],.09,tone(white,lit?1.3:1))+ribbon([[1.95,.36],[2.06,.62],[2.12,.93]],.07,tone(white,lit?1.3:1))+line(row(0,2*pi,1,60),tone(white,lit?1.3:1),.4);
  if(glow)art+=line(row(-.8,3.4,.235,40),'#b583a8',.3);
  // The roof in rings with its machines.
  const lid=(q,z)=>Array.from({length:56},(_,i)=>{const a=2*pi*i/56;return at(a,q,high(a)+z)});
  art+=form([[lid(1,0),'#b7b5ad',up]])+form(sheet(at,0,2*pi,56,.84,a=>high(a)+.02,.7,a=>high(a)+1,'#c9c7bf'))+form([[lid(.7,1),'#d3d1c9',up]])+lines(Array.from({length:18},(_,i)=>{const a=i*pi/9;return [at(a,.84,high(a)+.04),at(a,.7,high(a)+1.02),at(a,.18,10.95+.2*Math.sin(a-.9))]}),tone('#b3b1a8'),.13)+form([[21,15],[31,14.4],[25.6,19.6]].flatMap(([x,y])=>cube(x,y,3,2,11,.8,'#a9adab')));
  art+=spotlight(17,26,10.9,glow,box)+spotlight(39,25,10.4,glow,box);
  // The name stands on the edge of the roof.
  const along=x=>{const q=(x-cx)/21;return Math.acos(Math.sign(q)*Math.abs(q)**1.1)},edge=(x,z)=>{const a=along(x),p=at(a,.985,high(a));return [p[0],p[1],p[2]+z]};
  art+=line(Array.from({length:19},(_,i)=>edge(17+i*1.12,.25)),tone('#6d7273'),.2)+word('T MOBILE ARENA',(u,v)=>edge(17.2+u*.97,.35+v*.82),on('#c0608f'),.34);
  // The plaza with tall lamps like open fans, trees and guests.
  const fan=(x,y)=>panes([shade(x,y,.6,7)],shadow)+lines([-1.5,-.9,-.3,.3,.9,1.5].map(u=>[[x+u*.1,y,0],[x+u*.16,y,3.4],[x+u*.5,y,5.6],[x+u*1.25,y-u*.2,7.6]]),tone('#e3ded2',lit?1.35:1),.26)+lines([-1.5,-.9,-.3,.3,.9,1.5].map(u=>[[x+u*1.25,y-u*.2,7.6],[x+u*1.26,y-u*.2,7.62]]),glow?'#ffe9b8':tone('#f3efe4'),.5);
  art+=grove([[3.4,31,.85],[50.6,30.6,.9]],tone,'#6a9a62')+fan(11,35.4)+fan(45,35.4)+panes([[[20.4,38.4,.04],[29,38.4,.04],[29.8,38,.04],[21.2,38,.04]]],shadow)+word('VEGAS',(u,v)=>[20.7+u*1.18,38.42,.2+v*.95],on('#a4493c'),.4);
  return art+grove([[15,36.4,.95],[36,36.2,.95],[50.6,36.4,.9],[4,36.6,.9]],tone,'#6a9a62')+people([[12.6,38.6,'#4f7286'],[17,38.4,'#c79a48'],[18.4,40,'#a4574a'],[23,35.6,'#d9d4c8'],[25.4,36.4,'#5f7d63'],[28,35.4,'#c79a48'],[31,37.4,'#8d6a9a'],[32.4,39.2,'#4f7286'],[34.4,38,'#c79a48'],[38.6,39,'#a4574a'],[40.6,37.6,'#d9d4c8'],[43,39.4,'#5f7d63'],[47.6,38.4,'#c79a48'],[7,39.4,'#a4574a']],tone,glow)+form([...cab(5,42,'#c79a48'),...cab(19,44.3,'#d9d4c8'),...cab(33,42,'#4f7286'),...cab(45,44.3,'#a4574a')]);
 }},
 // The High Roller: a huge wheel on four legs, with round glass cabins outside
 // its rim, above the lane of shops that leads to it.
 highroller:{lot:[42,34],ground:'#a49a88',scale:1.4,draw({form,tone,glow,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d646d'),pi=Math.PI,cx=20,cy=15,cz=16.4,r=13,white='#e4e6e2';
  let art=paint(slab(0,28.6,42,5.4),tone('#c0b49e'))+lines(Array.from({length:14},(_,i)=>[[1.5+i*3,28.6,.03],[1.5+i*3,34,.03]]),tone('#aca089'),.12)+panes([[[4,17,.03],[36,17,.03],[42,14.6,.03],[42,13.4,.03],[36,14.4,.03],[6,15.6,.03]]],shadow);
  // Shops at the back, each in its own color.
  const shops=[[1.4,8,5.6,'#a5604c',1],[9.6,6.4,4.6,'#cdb48a',2],[16.2,7.4,5.8,'#6f8a8f',3],[23.8,6,4.8,'#c08a58',4],[30,9.4,6.2,'#8a5548',5]];
  for(const [x,w,h,c,k] of shops)art+=form([...cube(x,2,w,5.6,0,h,c,'#97938a'),...cube(x-.1,7.3,w+.2,.4,h-.5,.7,'#e6dfd0')])+glaze(x,2,w,5.6,.2,2.1,dark,{fill:.84,tall:.95})+glaze(x,2,w,5.6,2.9,h-3.6,dark,{fill:.5,tall:.8})+form([[[[x+.3,7.62,2.7],[x+w-.3,7.62,2.7],[x+w-.3,8.6,2.2],[x+.3,8.6,2.2]],['#d9d4c8','#5f7d63','#a4574a','#4f7286','#c79a48'][k-1],[0,.6,1]]]);
  art+=palms([[3,10.6,.8],[36.4,10.4,.85],[39.6,13,.8]],tone);
  // The far legs, the wheel laid into the scene so that it can turn, and the
  // near legs with the hub.
  const leg=(x,y,a,b,w)=>line([[x,y,0],[a,b,cz]],tone(white,.72),w)+line([[x-.16,y,0],[a-.12,b,cz]],tone(white),w*.62),[ox,oy]=solid(cx,cy,cz),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2);
  art+=form([[14.6,8.6],[25.4,8.6]].flatMap(([x,y])=>cube(x-.9,y-.8,1.8,1.6,0,.6,'#b9b5aa')))+leg(14.6,8.6,cx-.3,cy-1.4,.9)+leg(25.4,8.6,cx+.3,cy-1.4,.9);
  const rim=glow?'#b7a6d9':tone(white),low=glow?'#7f6ea6':tone('#a9b0b0'),n=28;const [p,q,u,v]=lay,round=[v,-q,-u,p].map(w=>+(w/(p*v-q*u)).toFixed(4));let spokes='',arms='',cabins='';
  for(let i=0;i<n;i++){const a=2*pi*(i+.5)/n,[c,s]=[Math.cos(a),Math.sin(a)];spokes+='M'+mark(1.1*c)+' '+mark(1.1*s)+'L'+mark(r*c)+' '+mark(r*s);const [x,y]=[mark((r+1.35)*c),mark((r+1.35)*s)];arms+='M'+mark(r*c)+' '+mark(r*s)+'L'+x+' '+y;cabins+='<g transform="translate('+x+' '+y+')"><g class="cabin"><g transform="matrix('+round+',0,0)"><circle r=".94" fill="'+tone(white)+'"/><circle r=".64" fill="'+(glow?'#ffe2a6':tone('#5b7883'))+'"/></g></g></g>'}
  const edge=Array.from({length:12},(_,i)=>{const a=pi*i/6;return [cx+(r+2.3)*Math.cos(a),cy,cz+(r+2.3)*Math.sin(a)]});
  art+=line(edge,'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'"><path stroke="'+low+'" stroke-width=".1" d="'+spokes+'"/><circle r="'+(r+.12)+'" fill="none" stroke="'+low+'" stroke-width="1"/><circle r="'+(r-.12)+'" fill="none" stroke="'+rim+'" stroke-width=".62"/><path stroke="'+low+'" stroke-width=".4" d="'+arms+'"/>'+cabins+'</g></g>';
  art+=line([[cx,cy-1.4,cz],[cx,cy+1.6,cz]],tone('#c3c8c6'),2)+leg(13.4,22.4,cx-.4,cy+1.6,1.15)+leg(26.6,22.4,cx+.4,cy+1.6,1.15)+line([[cx-.5,cy+1.7,cz],[cx+.5,cy+1.7,cz]],tone(white),1.5)+line([[cx,cy+1.8,cz],[cx+.02,cy+1.8,cz]],on('#8a6fa8'),.9);
  // The hall where riders step in, under a curved roof.
  const x0=11,w=18,y0=23,d=4.6;
  art+=panes([shade(x0+w,y0,d,4)],shadow)+form(cube(x0,y0,w,d,0,2.5,'#d9d5ca'))+glaze(x0,y0,w,d,.2,2.1,dark,{fill:.86,tall:.96})+form(vault(x0-.4,y0-.3,w+.8,d+.6,2.5,1.5,i=>i%2?'#c9cdca':'#dadcd8',7))+paint([[x0+w+.42,y0-.3,2.5],...Array.from({length:9},(_,i)=>[x0+w+.42,y0+2-2.6*Math.cos(pi*i/8),2.5+1.5*Math.sin(pi*i/8)])],tone('#b3b8b4',.8));
  art+=form(cube(15,y0+d+.1,10.6,.4,2.3,1.5,'#4a3f63'))+onSign('HIGH ROLLER',15.5,y0+d+.53,2.6,.62,.44,on('#eadff5'),.2);
  return art+people([[4,29.6,'#a4574a'],[7.4,30.8,'#4f7286'],[9.2,29.4,'#c79a48'],[13,31.4,'#5f7d63'],[17.6,29.8,'#d9d4c8'],[20,31.6,'#a4574a'],[24.8,30,'#4f7286'],[29.4,31.2,'#c79a48'],[33.4,29.8,'#8d6a9a']],tone,glow)+palms([[4.8,24.6,.8],[34,24.4,.85],[38.6,26.4,.8]],tone)+lamps([[2,31.6],[11,32.6],[26.8,32.8],[36.6,31.8]],tone,glow,3.2)+form([[6,32],[22,32.6],[31,32.4]].flatMap(([x,y])=>[...cube(x,y,1.6,1,.5,.12,'#8a6a4a'),...cube(x+.6,y+.35,.3,.3,0,.5,'#6a5a4c')]));
 }},
 // Fremont Street: a street of old casinos under a round roof that is one long
 // screen, with a giant slot machine at its far end.
 fremont:{lot:[48,42],ground:'#8d877d',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,dark=glow?'#ffd98a':tone('#4d5f66'),cx=23.5,half=9.2,y0=6,y1=32,spring=8,rise=5.4,over=(t,z=0,k=1)=>[cx-half*k*Math.cos(pi*t),spring+z+rise*k*Math.sin(pi*t)];
  // The street, paved in a pattern, and the crossing in front.
  let art=paint(slab(14,3,19,31,.02),tone('#a89a8a'))+panes(Array.from({length:8},(_,i)=>slab(14,4+i*4,19,1.7,.03)),tone('#93705f'))+paint(slab(0,34.6,48,7.4),tone('#595d61'))+lines([[[1,38.4,.04],[47,38.4,.04]]],tone('#d9c58a'),.14)+panes(Array.from({length:8},(_,i)=>slab(15+i*2.3,35.2,1.2,6.2,.05)),tone('#cfcfc7'));
  // The slot machine, twelve floors tall, with dice on its top.
  const sx=17.2,sw=12.6,st=22;
  art+=form(cube(sx,1.4,sw,3.4,0,st,'#a4493c','#8a3c32'))+form(cube(sx-.3,1.2,sw+.6,3.9,st,1,'#d8b465'))+form([...cube(sx+2.4,2.2,2,2,st+1,2,'#ece6d8'),...cube(sx+6.8,2,2.2,2.2,st+1,2.2,'#a4493c','#b55a4c')])+panes([[3.4,4.23,st+2,.42]].map(([a,y,z,r])=>Array.from({length:10},(_,i)=>[sx+a+r*Math.cos(i*pi/5),y,z+r*Math.sin(i*pi/5)])),tone('#3a3230'))+panes([[7.35,.65],[8.45,1.75],[7.9,1.2]].map(([a,z])=>Array.from({length:10},(_,i)=>[sx+a+.22*Math.cos(i*pi/5),4.23,st+1+z+.22*Math.sin(i*pi/5)])),tone('#ece6d8'));
  const wy=4.83;art+=paint(patch(front(wy),sx+.8,14.8,sw-1.6,5.4),on('#e3c77f'))+panes([0,1,2].map(i=>patch(front(wy+.02),sx+1.2+i*3.55,15.2,3.1,4.6)),on('#f3eee0'))+[0,1,2].map(i=>{const x=sx+2.75+i*3.55;return lines([[[x-.85,wy+.05,18.7],[x+.85,wy+.05,18.7],[x-.25,wy+.05,16.2]]],on('#a4493c'),.6)}).join('')+line([[sx+.9,wy+.04,20.9],[sx+sw-.9,wy+.04,20.9]],on('#e3c77f'),.5)+lines([[[sx+sw,3,16],[sx+sw+1.5,3,16],[sx+sw+1.5,3,19.4]]],tone('#c3c8c6'),.5)+line([[sx+sw+1.5,3,19.6],[sx+sw+1.5,3,19.65]],on('#c4553f'),1.3);
  // Casinos on the left, with their signs over the street.
  const house=(x,y,w,d,h,c,roof='#8f897e')=>form(cube(x,y,w,d,0,h,c,roof)),bulbs=(list,c='#f3d596')=>lines(list.map(p=>[p,[p[0]+.01,p[1],p[2]]]),glow?c:tone('#e6d3a0'),.34),wx=13.03;
  art+=panes([shade(13,4,29,3)],shadow)+house(1,3,12,10,15,'#c9b088')+glaze(1,3,12,10,2.6,11.4,dark,{rows:7,cols:7,side:5,fill:.56,tall:.6})+form(cube(.8,2.8,12.4,10.4,15,.7,'#d8b465'));
  art+=house(1,13.4,12,9.4,8.6,'#8f4a40')+panes(grid(right(wx),13.8,.2,8.6,2.2,5,1,.84,.96),dark)+form(cube(12.6,14.4,1.4,7.4,3.4,3.8,'#5f2f2b'))+word('BINIONS',(u,v)=>[14.03,21.3-u*.62,4.4+v*.82],on('#f0d9b0'),.26)+bulbs(Array.from({length:9},(_,i)=>[14.05,14.8+i*.83,3.7]).concat(Array.from({length:9},(_,i)=>[14.05,14.8+i*.83,6.9])));
  art+=house(1,23.2,12,9.8,6.4,'#c98a5a')+panes([...grid(front(33.03),1.5,.2,11,2.2,6,1,.84,.96),...grid(right(wx),23.6,.2,9,2.2,5,1,.84,.96)],dark)+panes([...Array.from({length:7},(_,i)=>arch(front(33.03),1.7+i*1.55,3.4,.95,1.9)),...Array.from({length:6},(_,i)=>arch(right(wx),23.8+i*1.5,3.4,.9,1.9))],dark)+form([...cube(.8,33,12.4,.5,2.6,.5,'#e6d3b0'),...cube(.8,22.9,12.6,10.4,6.4,.5,'#e6d3b0','#a08f78')])+form(cube(2,32.4,9.8,.5,6.9,2.3,'#4a2f2a'))+onSign('GOLDEN GATE',2.5,32.93,7.4,.54,.62,on('#f3d596'),.22);
  // People under the roof, then its posts, which branch out at the top.
  art+=people([[18,28,'#a4574a'],[20.4,30.6,'#4f7286'],[22,29,'#c79a48'],[25.4,31.4,'#5f7d63'],[27,29.4,'#8d6a9a'],[29,31.2,'#d9d4c8'],[23.6,32.8,'#a4574a'],[17,32.4,'#c79a48'],[30.6,29.6,'#4f7286']],tone,glow);
  const post=(x,y,k)=>line([[x,y,0],[x,y,5.4]],tone('#c9ccc8'),.7)+lines([-1.6,0,1.6].map(u=>[[x,y,5.2],[x+k*.5,y+u,spring+.6]]),tone('#c9ccc8'),.34);
  art+=[9,15,21,27,31.6].map(y=>post(cx-half+.4,y,1)).join('')+[9,15,21,27,31.6].map(y=>post(cx+half-.4,y,-1)).join('');
  // The roof. At night colors wander along it.
  const n=12,rows=9,ink=['#4d6596','#665b94','#4a7f96','#8a5f86','#5a74a6','#7a6a9e'],step=(y1-y0)/rows;
  art+=form(Array.from({length:n*rows},(_,q)=>{const i=q%n,j=(q-i)/n,[a,b]=over(i/n),[c,e]=over((i+1)/n),y=y0+j*step;return [[[a,y,b],[c,y,e],[c,y+step,e],[a,y+step,b]],glow?'!'+ink[(i*2+j*3+(i*j)%4)%6]:(i+j)%2?'#c9cecc':'#d6dad7',[a+c-2*cx,0,b+e-2*spring+.01]]}));
  const seam=glow?'#aab3cf':tone('#eceeea'),arc=(y,k=1,from=0,m=18)=>Array.from({length:m+1},(_,i)=>{const [a,b]=over(from+(1-from)*i/m,0,k);return [a,y,b]});
  art+=lines([...Array.from({length:rows+1},(_,j)=>arc(y0+j*step,1,.115)),...Array.from({length:7},(_,i)=>{const [a,b]=over(.13+i*.13);return [[a,y0,b],[a,y1,b]]})],seam,.17);
  // Its round front with bulbs and the name of the street.
  art+=paint([...arc(y1+.05,1.05),...arc(y1+.05,.9).reverse()],on('#3a3f66'))+bulbs(Array.from({length:19},(_,i)=>{const [a,b]=over(.02+i*.0533,0,.975);return [a,y1+.1,b]}))+form(cube(cx-7.6,y1-.1,15.2,.5,7.4,2.3,'#3a3f66'))+onSign('FREMONT STREET',cx-6.75,y1+.44,7.85,.66,.66,on('#f3e3c0'),.26);
  // Casinos on the right, and the cowboy that greets everyone.
  art+=house(34.6,3,12,9,11.6,'#8a7f94')+glaze(34.6,3,12,9,2.6,8.2,dark,{rows:5,fill:.6,tall:.6})+form(cube(34.4,2.8,12.4,9.4,11.6,.6,'#c9b7d6','#9a92a2'))+house(34.6,12.4,12,10,8,'#c9b79a')+glaze(34.6,12.4,12,10,3,4,dark,{rows:2,fill:.6,tall:.62})+form(cube(34.4,12.2,12.4,10.4,8,.5,'#a4493c','#948c80'));
  art+=panes([shade(46.6,22.8,10.4,3,48)],shadow)+house(34.6,22.8,12,10.4,5,'#5a6f86')+panes([...grid(front(33.23),35,.2,11.2,2.4,6,1,.86,.96),...grid(right(46.63),23.2,.2,9.6,2.4,5,1,.86,.96)],dark)+form([...cube(34.2,33.2,12.8,1.1,2.8,1.1,'#d8b465'),...cube(46.6,22.6,.7,11.4,2.8,1.1,'#d8b465')])+bulbs(Array.from({length:15},(_,i)=>[34.7+i*.85,34.33,3.35]))+form(cube(40.6,32.6,5.6,.5,5,1.7,'#3a3f66'))+onSign('CASINO',41,33.13,5.35,.56,.5,on('#f3e3c0'),.22);
  const vx=37.6,vy=33.3,vz=4.6,at=(u,v)=>[vx+u,vy,vz+v],part=(list,c)=>paint(list.map(([u,v])=>at(u,v)),on(c));
  art+=part([[-.9,0],[-.15,0],[.02,2.6],[.2,0],[.95,0],[.85,3.4],[-.8,3.4]],'#46648c')+part([[-1.1,0],[-.15,0],[-.15,.4],[-.95,.5]],'#6a4a36')+part([[.2,0],[1.2,0],[1,.5],[.2,.4]],'#6a4a36')+part([[-.95,3.3],[.95,3.3],[1.15,5.6],[.5,6.1],[-.5,6.1],[-1.15,5.6]],'#d8b465')+lines([[-.5,3.4,-.55,6],[0,3.4,0,6],[.5,3.4,.55,6]].map(([a,b,c,d])=>[at(a,b),at(c,d)]).concat([4.1,4.9,5.5].map(v=>[at(-1,v),at(1,v)])),on('#a4493c'),.13);
  art+=lines([[at(1,5.6),at(2.1,4.9),at(2.3,6.5)]],on('#d8b465'),.62)+line([at(2.3,6.6),at(2.34,7)],on('#e0b896'),.55)+lines([[at(-1,5.6),at(-1.75,4.4),at(-1,3.6)]],on('#d8b465'),.62)+part([[-.55,6],[.55,6],[0,5.4]],'#a4493c')+part(Array.from({length:14},(_,i)=>[.72*Math.cos(i*pi/7),6.95+.88*Math.sin(i*pi/7)]),'#e0b896')+part([[-1.25,7.5],[1.25,7.5],[1.45,7.95],[.75,7.9],[.66,9],[.1,8.8],[-.5,9.05],[-.75,7.9],[-1.45,7.95]],'#8a6a4a')+lines([[at(-.75,7.95),at(.75,7.95)]],on('#a4493c'),.24)+lines([[at(-.3,7.15),at(-.29,7.15)],[at(.3,7.15),at(.31,7.15)]],tone('#3a3230'),.24)+line([at(-.3,6.55),at(0,6.4),at(.32,6.55)],on('#a4493c'),.15);
  return art+palms([[2.4,35.9,.7],[12.4,35.9,.7],[35.4,36,.7],[45,36,.7]],tone)+people([[14.2,34.2,'#d9d4c8'],[16,33.9,'#5f7d63'],[19.6,37.4,'#a4574a'],[22.8,39,'#4f7286'],[27,37.8,'#c79a48'],[32.6,34.2,'#8d6a9a']],tone,glow)+form([...cab(6,36.8,'#4f7286'),...cab(37.6,39.6,'#c79a48'),...cab(4,39.8,'#d9d4c8')]);
 }},
 // Harry Reid International: the old terminal in front, the hall shaped like an
 // X among its planes, the train between them and the tall tower.
 reid:{lot:[74,58],ground:'#a09a8c',scale:1.6,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4f6b76'),white='#e3e2db',pi=Math.PI,q=Math.SQRT1_2;
  // The runway at the back, the apron with its yellow lines.
  let art=paint(slab(0,2.6,74,5.4),tone('#4d5256'))+lines(Array.from({length:12},(_,i)=>[[9+i*5,5.3,.04],[12+i*5,5.3,.04]]),tone('#e6e6de'),.3)+lines([-1.6,-.9,-.2,.5,1.2,1.9].flatMap(v=>[[[1.4,5.15+v,.04],[5,5.15+v,.04]],[[69,5.15+v,.04],[72.6,5.15+v,.04]]]),tone('#e6e6de'),.3)+paint(slab(0,9.4,74,31),tone('#989a96'))+lines([[[0,11.2,.03],[74,11.2,.03]],[[4.6,11.2,.03],[4.6,38.4,.03],[70,38.4,.03],[70,11.2,.03]]],tone('#c9b05c'),.2);
  if(glow)art+=lines([2.9,7.7].flatMap(y=>Array.from({length:18},(_,i)=>[[2+i*4.1,y,.05],[2.01+i*4.1,y,.05]])),'#ffe2a0',.42);
  // A plane from above: `turn` points its nose, 0 to the right.
  const plane=(x,y,turn,tail,s=1,z=.75)=>{
   const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]],low=.5+z*.4;
   return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+low*s,p[1]-low*.4*s,.06]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+low*s,b-low*.4*s,.06]),'#05090b55',.8*s)+
    paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+line([at(-4,0,.15),at(3.4,0,.1)],tone('#eceeea'),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone('#eceeea'),.6*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],on(tail,1))+line([at(3.35,-.14,.32),at(3.35,.14,.32)],tone('#33464f'),.3*s)};
  art+=plane(26,5.4,0,'#c79a48',1.15,3.4);
  // The hall like an X, with a gate at every plane. Its arms are turned.
  const hx=37,hy=23,arm=(l,w)=>[[w,w+l],[-w,w+l],[-w,w],[-w-l,w],[-w-l,-w],[-w,-w],[-w,-w-l],[w,-w-l],[w,-w],[w+l,-w],[w+l,w],[w,w]].map(([u,v])=>[hx+(u-v)*q*1.24,hy+(u+v)*q*.8]);
  art+=plane(37,13.6,pi/2,'#4f7286',.92)+plane(51.6,16.4,pi*.72,'#5f7d63',.9);
  const cross=arm(8.6,2.5),roof=arm(8.2,2.1);
  art+=panes([cross.map(([x,y])=>[x+1.7,y-.7,.05])],shadow)+plane(22.4,23.4,0,'#6a5a94',.9)+form(prism(cross,0,3.6,white,'#b9bab2'));
  const strip=(z,h,fill)=>panes(cross.flatMap(([x,y],i)=>{const [a,b]=cross[(i+1)%12],nx=b-y,ny=x-a,d=Math.hypot(nx,ny);if((nx*.406+ny*.648)*-1<=.02*d&&(nx*.406+ny*.648)<=.02*d)return [];const s=1,ox=nx/d*.03*s,oy=ny/d*.03*s;if((nx*.406+ny*.648)<=.02*d)return [];const m=Math.max(1,Math.round(d/1.7));return Array.from({length:m},(_,k)=>{const t=(k+.5-fill/2)/m,u=(k+.5+fill/2)/m;return [[x+(a-x)*t+ox,y+(b-y)*t+oy,z],[x+(a-x)*u+ox,y+(b-y)*u+oy,z],[x+(a-x)*u+ox,y+(b-y)*u+oy,z+h],[x+(a-x)*t+ox,y+(b-y)*t+oy,z+h]]})}),dark);
  art+=strip(1.5,1.4,.84)+form(prism(roof,3.6,.5,'#d3d4cc','#cfd0c8'))+form(prism([[hx-3.6,hy],[hx,hy-2.4],[hx+3.6,hy],[hx,hy+2.4]],4.1,1.5,'#dfe0d9','#c3c8c4'))+form([[[[hx-3.6,hy,5.6],[hx,hy+2.4,5.6],[hx,hy,6.9]],'#8fa3aa',[-1,1,1]],[[[hx,hy+2.4,5.6],[hx+3.6,hy,5.6],[hx,hy,6.9]],'#8fa3aa',[1,1,1]],[[[hx-3.6,hy,5.6],[hx,hy-2.4,5.6],[hx,hy,6.9]],'#8fa3aa',[-1,-1,1]],[[[hx+3.6,hy,5.6],[hx,hy-2.4,5.6],[hx,hy,6.9]],'#8fa3aa',[1,-1,1]]]);
  art+=plane(50,23.2,pi,'#c4704a',.86)+plane(24.8,33.2,-pi*.32,'#c79a48',.9)+plane(49.4,33.6,-pi*.68,'#4f7286',.9);
  // The tower at the left: a slim shaft with dark stripes under a wide cab.
  const tx=12,ty=20,tz=21;
  art+=panes([[[tx+1.6,ty+1.6,.03],[tx+8.6,ty-1.2,.03],[tx+8.6,ty-4,.03],[tx+1.6,ty-1.6,.03]]],shadow)+form([...cube(tx-4,ty-2.6,8.4,6,0,2.8,'#cfc6b3','#a8a294')])+glaze(tx-4,ty-2.6,8.4,6,.5,1.8,dark,{cols:5,side:4,tall:.8})+form(cube(tx-1.6,ty-1.6,3.2,3.2,2.8,tz-2.8,'#e6e2d6'))+panes([...Array.from({length:9},(_,i)=>patch(front(ty+1.63),tx-.5,4+i*1.86,1,1.3)),...Array.from({length:9},(_,i)=>patch(right(tx+1.63),ty-.5,4+i*1.86,1,1.3))],glow?'#e9c27a':tone('#4a555b'))+
   form([...ring(tx,ty,[2.2,2.2],tz-2.4,[3.1,3.1],tz+.2,'#cfcabc',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[3.1,3.1],tz+.2,[3.1,3.1],tz+1,'#e6e2d6',{n:8,from:pi/8,to:pi/8+2*pi}),[Array.from({length:8},(_,i)=>[tx+3.1*Math.cos(pi/8+i*pi/4),ty+3.1*Math.sin(pi/8+i*pi/4),tz+1]),'#b5b4aa',up]])+form([...ring(tx,ty,[2.8,2.8],tz+1,[3.4,3.4],tz+3,glow?'!#ffdc98':'#5b7f8b',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[3.6,3.6],tz+3,[3.6,3.6],tz+3.5,'#e6e2d6',{n:8,from:pi/8,to:pi/8+2*pi}),[Array.from({length:8},(_,i)=>[tx+3.6*Math.cos(pi/8+i*pi/4),ty+3.6*Math.sin(pi/8+i*pi/4),tz+3.5]),'#c3c4bc',up]])+line([[tx,ty,tz+3.5],[tx,ty,tz+6.4]],tone('#c3c8c6'),.22)+line([[tx,ty,tz+6.4],[tx,ty,tz+6.45]],on('#c9584a'),.55);
  // The newer terminal at the right with a roof in waves.
  const wx=58.4,wy=27,ww=14,wd=12;
  art+=plane(65,15.6,pi/2,'#a4574a',.95)+form(cube(wx,wy,ww,wd,0,4.6,white))+glaze(wx,wy,ww,wd,.4,3.9,dark,{fill:.86,tall:.9});
  art+=[0,1,2].map(i=>{const x=wx-.5+i*(ww+1)/3,w=(ww+1)/3,p=k=>[x+w*k/5,4.6+1.4*Math.sin(pi*k/5)];return form(Array.from({length:5},(_,k)=>{const [a,b]=p(k),[c,e]=p(k+1);return [[[a,wy-.5,b],[c,wy-.5,e],[c,wy+wd+.8,e],[a,wy+wd+.8,b]],k%2?'#d6d7cf':'#c9cbc4',[b-e,0,c-a]]}))+line(Array.from({length:6},(_,k)=>{const [a,b]=p(k);return [a,wy+wd+.82,b]}),tone('#a9adab'),.34)}).join('');
  // The train on its high track.
  art+=form([28,33.6].flatMap(y=>cube(36.2,y,1.2,1,0,3.2,'#c3beb0')))+form(cube(35.7,27.4,2.2,13,3.2,.5,'#d3cfc2'))+form(cube(35.9,29.4,1.8,6.4,3.7,1.7,'#e4e2da','#c3c8c6'))+panes(grid(right(37.73),29.6,4.3,6,.75,5,1,.8,1),dark)+panes([patch(front(35.83),36.15,4.2,1.3,.9)],dark);
  // The main terminal along the front, its long roof and the name.
  const mx=8,my=41,mw=44,md=6;
  art+=panes([shade(mx+mw,my,md,5)],shadow)+form(cube(mx,my,mw,md,0,4.8,'#d9cfba','#b3ada0'))+glaze(mx,my,mw,md,.3,3.9,dark,{cols:24,side:4,fill:.84,tall:.9})+lines([[[mx,my+md+.05,2.4],[mx+mw+.05,my+md+.05,2.4],[mx+mw+.05,my,2.4]]],tone('#d9cfba'),.3)+form(vault(mx+.8,my+.4,mw-1.6,md-1,4.8,1.5,i=>i%2?'#c9c3b4':'#d6d1c4',7));
  art+=form(cube(17,my+md,25,2.6,3.1,.5,'#b5674a','#c98a6a'))+form([18,24,30,36,41.2].flatMap(x=>cube(x,my+md+2,.4,.4,0,3.1,'#d9cfba')))+form(cube(19.6,my+md-.2,20,.5,4.9,2.4,'#3a3f66'))+onSign('LAS VEGAS',23.6,my+md+.34,5.25,1.02,.84,on('#f0d9a8'),.36)+[21.4,37.8].map(x=>paint(Array.from({length:16},(_,i)=>{const a=pi/2+i*pi/8,r=i%2?.26:i%4?.6:1.05;return [x+r*Math.cos(a),my+md+.36,6.1+r*Math.sin(a)]}),on('#c4553f'))).join('');
  // The garage beside it, the road with taxis and shuttles, palms and riders.
  art+=form(cube(56,43,15,6.4,0,4.6,'#b9ab93','#948d80'))+panes([.7,2.1,3.5].flatMap(z=>[patch(front(49.43),56.4,z,14.2,.7),patch(right(71.03),43.4,z,5.6,.7)]),glow?'#c9a463':tone('#56564f'))+form([[57.4,'#a4574a'],[60.6,'#d9d4c8'],[63.4,'#4f7286'],[67.2,'#c9b17a']].flatMap(([x,c])=>[...cube(x,45,1.2,2.2,4.62,.6,c),...cube(x+.1,45.5,1,1.1,5.22,.42,'#2f3b40',c)]));
  art+=paint(slab(0,51.4,74,6.6),tone('#62666a'))+lines([[[1,54.7,.04],[73,54.7,.04]]],tone('#d9c58a'),.16)+paint(slab(6,49.8,48,1.6,.04),tone('#c2b9a6'))+form([...cab(12,52.2,'#c79a48'),...cab(17,52.2,'#c79a48'),...cab(22,52.2,'#d9d4c8'),...cab(47,52.2,'#4f7286'),...cab(8,55.8,'#a4574a'),...cab(55,55.8,'#c9ccc8'),...cube(31,52,6.4,1.7,.3,2,'#d9d4c8'),...cube(31,52,6.4,1.7,2.3,.12,'#e9e6dc')])+panes(grid(front(53.73),31.3,1.2,5.8,.8,6,1,.82,1),dark);
  return art+people([[14,50.6,'#a4574a'],[18.6,50.8,'#4f7286'],[23,50.5,'#c79a48'],[27,50.8,'#5f7d63'],[29,50.5,'#d9d4c8'],[38.6,50.6,'#8d6a9a'],[42,50.8,'#a4574a'],[46,50.5,'#4f7286']],tone,glow)+palms([[4,47.4,.9],[3.4,42.4,.85],[53.6,48.4,.85],[69.6,50.7,.8],[9.4,50.4,.8]],tone)+lamps([[20.6,50.9],[34,50.9],[50,50.9]],tone,glow,3.4);
 }},
 // The Springs Preserve: desert gardens and trails around the old springs, the
 // museum, a round tower of rusty steel and Joshua trees.
 preserve:{lot:[50,40],ground:'#ad9068',scale:1.35,draw({form,tone,glow,rock}){
  const dark=glow?'#ffd98a':tone('#5a6a6e'),pi=Math.PI,path='#d8c4a0',rust='#96502f';
  const trail=bend([[24,35.6],[24.4,32],[17,28.6],[8,29.4],[5,23],[12,19.4],[22,20.6],[31,18.4],[42,19.4],[45.6,25.6],[39,30.6],[30,31]],.03);
  let art=line([...trail,trail[0]],tone(path),1.9)+paint([[21.4,40,.03],[28,40,.03],[27.4,31.4,.03],[21.8,31.4,.03]],tone(path));
  // Hills of rock behind the museum.
  art+=rock([[1,5],[6,1],[14,1.4],[17,5],[12,8.6],[4,8.6]],[[2.6,4.8,3.4],[6.6,2.2,5.6],[13,2.6,4.6],[14.6,5,3],[11,7,3.2],[5,7,4.2]],['#b0714f','#a5674a','#bb7d5a','#99603f'],{step:1.1,dip:[.04,.08],seam:'#84492f',width:.13});
  // The museum: blocks of sandstone and rusty steel, sun panels on its roof.
  const block2=(x,y,w,d,h,c,top)=>panes([shade(x+w,y,d,h,49.6)],shadow)+form(cube(x,y,w,d,0,h,c,top));
  art+=block2(18,3,14,8,4.6,'#e0cba6','#a89a84')+block2(31,4.4,13,7.6,3.6,'#b0714a','#9c8f7c')+glaze(31,4.4,13,7.6,.3,2.4,dark,{cols:7,side:4,fill:.84,tall:.94})+panes([...grid(front(11.03),18.6,.3,7,2.8,4,1,.84,.96)],dark)+lines([1.5,3].map(z=>[[26,11.04,z],[30.9,11.04,z]]),tone('#c0a67c'),.14);
  art+=[4,7.4].map(y=>[0,1,2,3].map(i=>19+i*3.1).map(x=>form([[[[x,y,5.7],[x+2.6,y,5.7],[x+2.6,y+2.4,4.8],[x,y+2.4,4.8]],'#33506b',[0,1,1.6]]])+lines([[[x+1.3,y,5.72],[x+1.3,y+2.4,4.82]],[[x,y+1.2,5.27],[x+2.6,y+1.2,5.27]]],tone('#7f98ac'),.09)).join('')).join('');
  // The round tower: rings and posts of rust around a stair, and a tall wall.
  const rx=40.5,ry=14.2,rr=3.4,tall=8.6,wide=z=>rr*(1+.12*Math.sin(pi*z/tall)),post=(i,z)=>{const a=i*pi/8;return [rx+wide(z)*Math.cos(a),ry+wide(z)*Math.sin(a),z]},half=k=>Array.from({length:16},(_,i)=>i).filter(i=>(Math.cos(i*pi/8)*.406+Math.sin(i*pi/8)*.648>0)===k),hoop=(z,k)=>Array.from({length:17},(_,i)=>{const a=(k?-.56:2.58)+pi*i/16;return [rx+wide(z)*Math.cos(a),ry+wide(z)*Math.sin(a),z]});
  const cage=k=>lines(half(k).map(i=>Array.from({length:7},(_,j)=>post(i,j*tall/6))),tone(rust,k?1:.7),.34)+lines([1.2,2.7,4.2,5.7,7.2,8.6].map(z=>hoop(z,k)),tone(rust,k?1.1:.75),.26);
  art+=panes([oval(rx+2.2,ry+.7,4.4,2.5,.04,18)],shadow)+cage(false)+form([...ring(rx,ry,[1.1,1.1],0,[1.1,1.1],6.4,'#c9b48e',{n:12}),disc(rx,ry,1.1,1.1,6.4,'#dccaa6',12)])+lines([Array.from({length:12},(_,i)=>[rx+1.9*Math.cos(i*.3-.8),ry+1.9*Math.sin(i*.3-.8),.3+i*.32])],tone('#8a7a64'),.34)+cage(true);
  // The pond in the old spring with reeds and a boardwalk.
  const pond=[[10,13.4],[15,12],[21,13],[23.4,16],[19.6,18.4],[13,18],[9,16.4]];
  art+=panes([bend(pond.map(([x,y])=>[16+(x-16)*1.12,15.2+(y-15.2)*1.2]),.04)],tone('#93955f'))+panes([bend(pond,.06)],tone('#4f7f86'))+panes([bend(pond.map(([x,y])=>[16+(x-16)*.7,15.2+(y-15.2)*.66]),.07)],tone('#639298'))+crests([[12,14.6,2],[17,16.4,2.2],[18,14.2,1.6]],tone('#a5c9c9'));
  const reeds=list=>lines(list.flatMap(([x,y])=>[[-.4,.9],[-.1,1.5],[.2,1.2],[.5,.8]].map(([u,h])=>[[x+u*.6,y,.05],[x+u,y,h]])),tone('#a9a255'),.17);
  art+=reeds([[10,13.8],[12.6,12.6],[17.6,12.4],[21.8,13.8],[22.8,16.2]])+paint(slab(15,11.6,1.5,7.6,.4),tone('#a5815c'))+lines(Array.from({length:9},(_,i)=>[[15,12.2+i*.8,.42],[16.5,12.2+i*.8,.42]]),tone('#7d5f43'),.1)+lines([15,16.5].map(x=>[[x,11.8,1.2],[x,19,1.2]]).concat([12,14.2,16.4,18.8].flatMap(y=>[15,16.5].map(x=>[[x,y,.4],[x,y,1.2]]))),tone('#7d5f43'),.15)+reeds([[10.4,16.8],[13.4,18.2],[19.4,18.4]]);
  // Joshua trees with tufts at the ends of their arms, and low desert plants.
  const joshua=(x,y,s,k)=>{const at=flatly(x,y,0,s),arms=[[[0,0],[0,1.8],[-.9,2.6],[-1.2,3.6]],[[0,1.7],[.8,2.5],[1.1,3.3]],[[0,1.8],[.1,3],[k%2?-.3:.4,4.1]],[[.8,2.5],[1.7,2.9]]].slice(0,3+k%2),tuft=([u,v],r)=>paint(Array.from({length:14},(_,i)=>{const a=i*pi/7,q=i%2?r*.5:r;return [u+q*Math.cos(a),v+q*Math.sin(a)]}).map(at),tone('#6f8a55'))+paint(Array.from({length:10},(_,i)=>{const a=i*pi/5,w=i%2?r*.3:r*.62;return [u-.06+w*Math.cos(a),v+.1+w*Math.sin(a)]}).map(at),tone('#93ab6c'));
   return line([[x,y,.02],[x+1.9*s,y-.75*s,.02]],shadow,.7*s)+lines(arms.map(l=>l.map(at)),tone('#7a6248'),+(.42*s).toFixed(2))+arms.map(l=>tuft(l.at(-1),.62)).join('')};
  const shrub=(x,y,s,c)=>{const at=flatly(x,y,0,s);return paint([[-1,0],[-.85,.6],[-.2,.95],[.55,.8],[1,.25],[.8,-.1]].map(at),tone(c))+paint([[-1,0],[-.85,.6],[-.2,.95],[.2,.5],[-.4,.2]].map(at),tone(c,1.16))};
  const yucca=(x,y,s)=>{const at=flatly(x,y,0,s);return [[-1.2,.75],[1.2,.75],[-.75,1.25],[.75,1.25],[0,1.5],[-1.25,.25],[1.25,.25]].map(([a,b],i)=>paint([[-.18,.05],[a,b],[.18,.05]].map(at),tone(i%2?'#7c9a86':'#92ad97'))).join('')+line([at([0,1.2]),at([0,2.9])],tone('#d9cfa8'),.3*s)};
  const garden=list=>inOrder(list).map(([x,y,s,kind],i)=>kind==='y'?yucca(x,y,s):kind?shrub(x,y,s,kind):joshua(x,y,s,i)).join('');
  art+=grove([[4.6,12.6,1.1,'#c9a043'],[6.4,17.6,1,'#b8964a'],[25.6,14,1.05,'#c9a043'],[28.4,14.8,.9,'#8f9f52']],tone)+garden([[2.4,20.4,1],[33.6,14.4,1,'#8a9563'],[35,16.6,.9,'y'],[47.6,18.6,1]])+people([[14.4,20.4,'#a4574a'],[27.4,19.4,'#4f7286'],[36,18.8,'#c79a48'],[37.2,19,'#8d6a9a']],tone,glow);
  // Beds of the garden in the middle, with a shade of steel over the benches.
  const bed=(x,y,w,d,colors)=>paint(oval(x,y,w,d,.04,18),tone('#9a8a5c'))+colors.map((c,k)=>lines(Array.from({length:10},(_,i)=>{const a=i*2.4+k,r=Math.sqrt((i+.5)/10)*.84;return [[x+w*r*Math.cos(a),y+d*r*Math.sin(a),.25],[x+w*r*Math.cos(a)+.02,y+d*r*Math.sin(a),.25]]}),tone(c),.44)).join('');
  art+=bed(12.6,24.4,4,1.9,['#c98a9a','#d9b24e'])+bed(37.6,24.6,4,2,['#a86a94','#d9b24e'])+garden([[8.8,24.6,.9,'y'],[17.6,24.4,1.1],[20.6,25.8,1,'#8a9563'],[33,23.4,1.05],[42,25.6,.9,'y'],[35.4,27.6,1,'#a3a05a']]);
  art+=panes([shade(30,23,4.6,3,50)],shadow)+lines([[24.6,23.2],[29.6,23.2]].map(([x,y])=>[[x,y,0],[x,y,3.4]]),tone(rust),.36)+form(cube(24,22.8,6.2,4.8,3.4,.24,'#a9603c','#bf7850'))+lines(Array.from({length:6},(_,i)=>[[24.6+i,22.8,3.68],[24.6+i,27.6,3.68]]),tone('#96502f'),.16)+lines([[24.6,27.2],[29.6,27.2]].map(([x,y])=>[[x,y,0],[x,y,3.4]]),tone(rust),.36);
  // The gate wall with the name, plants around it.
  art+=garden([[3.4,33.6,1.15],[8.6,33.4,1,'#8a9563'],[12.6,33.6,1.05],[46.6,31,1.1],[47.6,35.4,1,'#a3a05a'],[3,38,.9,'y'],[6.4,36.6,1,'#a3a05a']]);
  const wall=(x,w)=>panes([shade(x+w,36,.9,2.6)],shadow)+form(cube(x,36,w,.9,0,2.5,'#c39a68','#d8b686'))+lines([.8,1.7].map(z=>[[x,36.92,z],[x+w,36.92,z]]),tone('#a67f50'),.1);
  return art+wall(9.4,11)+onSign('SPRINGS',10.4,36.95,.62,.9,.66,glow?'#f3e3bd':tone('#6a3d24'),.28)+wall(29.2,11.6)+onSign('PRESERVE',29.9,36.95,.62,.9,.66,glow?'#f3e3bd':tone('#6a3d24'),.28)+people([[23,37.6,'#c79a48'],[25.8,36,'#a4574a'],[26.8,36.6,'#4f7286']],tone,glow)+lamps([[21.2,37.6],[28.4,37.6]],tone,glow,2.6)+garden([[44.4,37.6,1.05],[13,38.7,.9,'#8a9563']]);
 }},
};
});
