// The places of Los Angeles.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word,beasts,spotlight})=>{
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
 const h=8.2-(i%3)*.9,at=flatly(x,y,h*s,1.75*s),leaves=(list,r,c)=>panes(list.map(a=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return [[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at)}),tone(c));
 return line([[x,y,0],[x,y,h*s]],tone('#8b7358'),.42*s)+line([[x-.08,y,0],[x-.08,y,h*s]],tone('#a68c6d'),.16*s)+line([[x,y,(h-1.1)*s],[x,y,(h-.2)*s]],tone('#a58a5c'),.85*s)+leaves([-.5,.7,1.9,3.1,4.3],1,'#3f6b41')+leaves([.1,1.3,2.5,3.7,5.1],1,'#4f7d47')+leaves([.4,1.05,1.7,2.35,2.9],.72,'#6d9855')}).join('');
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A dome in rows.
const dome=(x,y,r,z,h,color,{n=16,rows=5,turn=0}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*Math.PI/2/rows)),z+h*Math.sin(q*Math.PI/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n,from:turn,to:turn+2*Math.PI}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
// Windows on the front and the right wall of a box, and a wall in bands.
const glaze=(x,y,w,d,z,h,color,{cols=Math.max(1,Math.round(w/1.5)),side=Math.max(1,Math.round(d/1.5)),rows=1,fill=.7,tall=.6}={})=>panes([...grid(front(y+d+.03),x+.25,z,w-.5,h,cols,rows,fill,tall),...grid(right(x+w+.03),y+.25,z,d-.5,h,side,rows,fill,tall)],color);
// A plane from above: `turn` points its nose, 0 to the right.
const jetliner=(x,y,turn,tail,{s=1,z=.75,tone,on,body='#eceeea',belly=''})=>{
 const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
 return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+.5*s,p[1]-.25*s,.06]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+.5*s,b-.25*s,.06]),'#05090b55',.8*s)+
  paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+line([at(-4,0,.15),at(3.4,0,.1)],tone(belly||body),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone(body),.6*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],on(tail,1))+line([at(3.35,-.14,.32),at(3.35,.14,.32)],tone('#33464f'),.3*s)};
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
return {
 // Los Angeles International: planes at their gates behind the Theme Building,
 // a round hall that hangs from two crossed arches.
 lax:{lot:[72,56],ground:'#93978c',scale:1.6,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4f6f7c'),white='#e6e6df',pi=Math.PI,pal={tone,on};
  // A runway with grass beside it.
  let art=paint(slab(0,0,72,8.6),tone('#9aa06c'))+paint(slab(0,2.2,72,4,.05),tone('#4a4f53'))+lines(Array.from({length:13},(_,i)=>[[5.6+i*4.9,4.2,.07],[8.2+i*4.9,4.2,.07]]),tone('#e6e6de'),.26)+lines([[[0,2.4,.07],[72,2.4,.07]],[[0,6,.07],[72,6,.07]]],tone('#c3c6bf'),.13)+lines([[[0,10.4,.05],[72,10.4,.05]]],tone('#d9c58a'),.16);
  if(glow)art+=lines(Array.from({length:18},(_,i)=>[1.8,6.6].map(y=>[[1+i*4.1,y,.1],[1.02+i*4.1,y,.1]])).flat(),'#ffe2a0',.42);
  art+=jetliner(40,3.6,0,'#a4574a',{...pal,s:1.35,z:.95});
  // The terminals in a row, with a plane on each side of every pier.
  const box=(x,y,w,d,h,c=white,top='#bcc2bf',z=0)=>form(cube(x,y,w,d,z,h,c,top)),glass=(x,y,w,d,z,h)=>glaze(x,y,w,d,z,h,dark,{cols:Math.max(1,Math.round(w/1.2)),side:Math.max(1,Math.round(d/1.2)),fill:.84,tall:1});
  const tails=['#3f6f8f','#a4574a','#c79a48','#5f7d63','#3f6f8f','#a4574a','#3f6f8f','#c79a48'];
  [2,20,38,56].forEach((x,i)=>{const px=x+5.4;
   art+=jetliner(px-3.4,16.4,pi/2-.25,tails[i*2],{...pal,s:.95})+panes([shade(px+3.2,12,9,3.1,72)],shadow)+box(px,12,3.2,9,3.1)+glass(px,12,3.2,9,1.1,1.3)+line([[px+1.6,12.4,3.13],[px+1.6,20.6,3.13]],tone('#eef0ea'),.6)+jetliner(px+6.8,16.4,pi/2+.25,tails[i*2+1],{...pal,s:.95})});
  art+=panes([shade(70,21,5,4.2,72)],shadow)+box(2,21,68,5,4.2)+glass(2,21,68,5,.4,1.5)+glass(2,21,68,5,2.4,1.1)+line([[2,26.1,4],[70.05,26.1,4],[70.05,21,4]],on('#f3f3ec'),.4)+form([8,24,41,59].flatMap(x=>cube(x,22.6,3,1.6,4.2,.7,'#a3aaa7')));
  // The road around the middle, on two levels.
  art+=paint(slab(0,26.6,72,4,.03),tone('#5f6467'))+lines([[[.6,28.6,.05],[71.4,28.6,.05]]],tone('#d9c58a'),.14)+form([...cab(6,27.1,'#d9d4c8'),...cab(20,29,'#c79a48'),...cab(51,27.1,'#a4574a'),...cab(63,29,'#4f7286')]);
  // The control tower, with a crown that opens upward.
  const tx=61,ty=37;
  art+=paint([[tx+1,ty+1,.05],[tx+9.6,ty-2.4,.05],[tx+9.6,ty-4.2,.05],[tx+1,ty-1.2,.05]],shadow)+form([...cube(tx-3,ty-2.4,6,5,0,2.2,'#d3d0c4','#b9b8ae'),...ring(tx,ty,[1.9,1.9],2.2,[1.3,1.3],17,'#dcdad0',{n:8,from:pi/8,to:pi/8+2*pi})]);
  art+=lines([5,8,11,14].map(z=>Array.from({length:5},(_,i)=>{const a=-pi/4+i*pi/4,r=1.95-(z-2.2)*.04;return [tx+r*Math.cos(a),ty+r*Math.sin(a),z]})),tone('#a9a79b'),.16);
  const wing=[-pi/4,pi*.25,pi*.75].map(a=>[[tx+1.3*Math.cos(a),ty+1.3*Math.sin(a),14.2],[tx+4.6*Math.cos(a),ty+4.6*Math.sin(a),18.8],[tx+1.3*Math.cos(a),ty+1.3*Math.sin(a),17.2]]);
  art+=form([...ring(tx,ty,[1.3,1.3],17,[2.7,2.7],18.8,'#c9c8bd',{n:8,from:pi/8,to:pi/8+2*pi})])+panes(wing,tone('#eeede4'))+form([...ring(tx,ty,[2.7,2.7],18.8,[2.7,2.7],19.6,white,{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[2.3,2.3],19.6,[2.7,2.7],21.6,glow?'!#ffdc98':'#4f6f7c',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[3.3,3.3],21.6,[3.3,3.3],22.1,white,{n:8,from:pi/8,to:pi/8+2*pi}),disc(tx,ty,3.3,3.3,22.1,'#cfd1c9',16)])+line([[tx,ty,22.1],[tx,ty,25]],tone('#8b979b'),.2)+line([[tx,ty,25],[tx,ty,25.05]],on('#c4553f'),.5);
  // The Theme Building in its round garden.
  const cx=32,cy=41,R=14.5,H=14.4,step=(c,s,t)=>{const a=pi*t;return [cx+R*Math.cos(a)*c,cy+R*Math.cos(a)*s,H*Math.sin(a)**.82]};
  art+=paint(oval(cx,cy,17.6,13.4,.03,40),tone('#c9c4b4'))+paint(oval(cx,cy,16.4,12.2,.04,40),tone('#7f9c62'))+paint(oval(cx,cy,9.6,8.4,.05,30),tone('#cfcabb'))+lines([[[cx-8,cy,.06],[cx-17,cy,.06]],[[cx+8,cy,.06],[cx+17,cy,.06]],[[cx,cy+8,.06],[cx,cy+13,.06]]],tone('#cfcabb'),1.4);
  const arms=[[.8,.6],[.72,-.694]],half=(c,s,from,to,w)=>{const p=Array.from({length:15},(_,i)=>step(c,s,from+(to-from)*i/14));return line(p,tone('#b9b8ac',glow?1.5:1),1.5*w)+line(p.map(([x,y,z])=>[x-.12,y,z+.24]),glow?'#f3f1e2':tone('#f1f0e7'),.95*w)};
  art+=paint(oval(cx+3.4,cy-1.4,8.8,6.2,.07,26),shadow)+lines(arms.map(([c,s])=>[0,.12,.25,.5,.75,.88,1].map(t=>{const [x,y,z]=step(c,s,t);return [x+z*.4,y-z*.16,.08]})),shadow,1.1);
  // The far legs, the core with its round hall, and the near legs.
  art+=half(.8,.6,1,.5,1)+half(.72,-.694,0,.5,1);
  const blue=glow?'!#8fb4cf':'#c9d3d3';
  art+=form([...ring(cx,cy,[4.6,4.6],0,[4.6,4.6],2.2,'#b7ae9c',{n:24}),disc(cx,cy,4.6,4.6,2.2,'#cbc4b4',24),...ring(cx,cy,[2,2],2.2,[2,2],6.4,glow?'!#6f98b8':'#8fa3a6',{n:18}),...ring(cx,cy,[2,2],6,[7.6,7.6],7.6,blue,{n:28}),...ring(cx,cy,[7.6,7.6],7.6,[7.9,7.9],8.9,glow?'!#ffdc98':'#4f6f7c',{n:28}),...ring(cx,cy,[8.2,8.2],8.9,[8.2,8.2],9.5,white,{n:28}),disc(cx,cy,8.2,8.2,9.5,'#d5d6cd',30)])+lines([Array.from({length:23},(_,i)=>[7.62,7.6,i]),Array.from({length:23},(_,i)=>[7.92,8.9,i])].reduce((a,b)=>a.map((p,i)=>[p,b[i]])).map(l=>l.map(([r,z,i])=>{const a=-pi*.17+i*pi*.98/22;return [cx+r*Math.cos(a),cy+r*Math.sin(a),z]})),tone(white),.14)+lines([Array.from({length:12},(_,i)=>[cx+4.63*Math.cos(-.9+i*.3),cy+4.63*Math.sin(-.9+i*.3),1.1])],tone('#94897a'),.2);
  art+=form([...ring(cx,cy,[3.6,3.6],9.5,[3.2,3.2],10.9,blue,{n:20}),disc(cx,cy,3.2,3.2,10.9,'#dfe0d8',20)]);
  art+=half(.72,-.694,1,.5,1)+half(.8,.6,0,.5,1);
  // Tall letters at the way in, and a row of glass columns that glow at night.
  art+=paint(slab(0,52,72,4),tone('#5f6467'))+lines([[[.6,54,.05],[71.4,54,.05]]],tone('#d9c58a'),.14);
  const pole=['#7f9fb8','#8fb0a4','#c7a66a','#b98274','#9a8fb0'];
  art+=form(pole.flatMap((c,i)=>ring(2.6+i*2.3,50.2,[.6,.6],0,[.6,.6],4+i*.7,glow?'!'+c:c,{n:10}).concat([disc(2.6+i*2.3,50.2,.6,.6,4+i*.7,'#e9ebe4',10)])));
  const letter=glow?'#f3e7c4':tone('#eceae0'),sides=tone('#a9a89c',glow?1.4:1),shape={L:[[[0,0],[3.3,0],[3.3,1.1],[1.1,1.1],[1.1,5],[0,5]]],A:[[[0,0],[1.1,0],[1.1,1.6],[2.5,1.6],[2.5,0],[3.6,0],[3.6,5],[0,5]],[[1.1,2.6],[1.1,4],[2.5,4],[2.5,2.6]]],X:[[[0,0],[1.2,0],[1.95,1.6],[2.7,0],[3.9,0],[2.55,2.5],[3.9,5],[2.7,5],[1.95,3.4],[1.2,5],[0,5],[1.35,2.5]]]};
  for(const [c,x] of [['L',52],['A',56.4],['X',60.9]])for(let k=0;k<=8;k++)art+=panes(shape[c].map(p=>p.map(([a,b])=>[x+a,49.6+k*.175,b])),k<8?sides:letter).replace('<path ','<path fill-rule="evenodd" ');
  return art+palms([[18.4,48.4,.8],[24,51,.85],[40.4,51,.85],[46.6,47.6,.8],[17,34.4,.75],[46.6,33.6,.75],[68.6,48,.85],[2.4,35,.8],[2.8,42,.85],[69.4,33,.75]],tone)+people([[26,50.8,'#a4574a'],[33.6,51,'#4f7286'],[36,50.6,'#c79a48'],[49.6,44,'#5f7d63'],[12,44,'#d9d4c8']],tone,glow)+form([...cab(10,54.3,'#a4574a'),...cab(29,52.5,'#d9d4c8'),...cab(47,54.3,'#4f7286')]);
 }},
 // Griffith Observatory: a white hall on its hill, with a small dome at each
 // end and the large one of the planetarium behind.
 observatory:{lot:[54,44],ground:'#7f8159',scale:1.45,draw({form,tone,glow,lit}){
  const pi=Math.PI,dark=glow?'#ffd98a':tone('#5a6a6c'),white=glow?'#f1dfb4':'#e6e2d5',top='#cfcabb',copper='#7d6d5c',cx=27;
  // The terrace, the drive around the lawn and dry brush on the slope.
  let art=paint([[3,2,.03],[51,2,.03],[51,27,.03],[43,42,.03],[11,42,.03],[3,27,.03]],tone('#c9c2ae'))+paint([[14,28,.05],[25,28,.05],[25,40.6,.05],[17.4,40.6,.05]],tone('#7fa05c'))+paint([[29,28,.05],[40,28,.05],[36.6,40.6,.05],[29,40.6,.05]],tone('#7fa05c'))+lines([[[14,28,.06],[17.4,40.6,.06]],[[40,28,.06],[36.6,40.6,.06]]],tone('#a9a18d'),.2);
  art+=grove([[51.8,3,.8],[2,4.6,.8],[2,12,.7],[52.6,12.6,.7]],tone,'#6f7d48');
  const drum=(x,y,r,h,c=white,n=28)=>form([...ring(x,y,[r,r],0,[r,r],h,c,{n}),disc(x,y,r,r,h,top,n)]),band=(x,y,r,z,c,w=.3)=>line(Array.from({length:17},(_,i)=>{const a=-pi*.17+i*pi*.98/16;return [x+r*Math.cos(a),y+r*Math.sin(a),z]}),tone(c),w);
  const cap=(x,y,r,z,h,n)=>form(dome(x,y,r,z,h,k=>k%2?copper:'#75665a',{n,rows:6}))+lines(Array.from({length:7},(_,i)=>{const a=-pi*.3+i*pi*.17;return Array.from({length:7},(_,k)=>{const q=k*pi/12.4;return [x+r*Math.cos(q)*Math.cos(a),y+r*Math.cos(q)*Math.sin(a),z+h*Math.sin(q)]})}),tone('#61544a',lit?1.2:1),.12);
  // The great dome behind, on two round steps.
  art+=paint(oval(cx+5,9.4,9.4,6.6,.05,24),shadow)+drum(cx,11.4,9.2,4.6)+band(cx,11.4,9.24,4.3,'#f3f0e6')+drum(cx,11.4,8.2,6.4)+band(cx,11.4,8.24,6.1,'#f3f0e6')+cap(cx,11.4,7.6,6.4,7.4,30);
  // The long hall in front of it, a round tower at each end.
  const y=17.6,d=6.4,h=5;
  art+=panes([shade(47.6,y,d,h,54)],shadow)+form(cube(6.4,y,41.2,d,0,h,white,top))+line([[6.4,y+d+.04,h-.3],[47.64,y+d+.04,h-.3],[47.64,y,h-.3]],tone('#f3f0e6',glow?1.2:1),.36);
  const tall=[10.6,13.4,16.2,19,33.6,36.4,39.2];
  art+=panes(tall.map(x=>patch(front(y+d+.03),x,1.1,1.3,2.7)),dark)+lines(tall.flatMap(x=>[-.55,1.85].map(a=>[[x+a,y+d+.05,.2],[x+a,y+d+.05,4.4]])),tone('#f3f0e6',glow?1.05:.94),.3);
  for(const x of [6.8,47.2]){art+=paint(oval(x+2.4,y+2.4,4.6,3.4,.04,18),shadow)+drum(x,y+3.2,4.3,6,white,22)+band(x,y+3.2,4.34,5.7,'#f3f0e6')+panes([-.05,.5,1.05,1.6].map(a=>[[x+4.34*Math.cos(a),y+3.2+4.34*Math.sin(a),1.4],[x+4.34*Math.cos(a+.2),y+3.2+4.34*Math.sin(a+.2),1.4],[x+4.34*Math.cos(a+.2),y+3.2+4.34*Math.sin(a+.2),4],[x+4.34*Math.cos(a),y+3.2+4.34*Math.sin(a),4]]),dark)+drum(x,y+3.2,3.6,6.8,white,22)+cap(x,y+3.2,3.3,6.8,3.5,22)+paint([1.1,1.3].flatMap((a,i)=>{const p=Array.from({length:6},(_,k)=>{const q=k*pi/11;return [x+3.36*Math.cos(q)*Math.cos(a),y+3.2+3.36*Math.cos(q)*Math.sin(a),6.8+3.56*Math.sin(q)]});return i?p.reverse():p}),glow?'#ffe2a6':tone('#3f3a35'))}
  // The entrance steps forward under a low green dome.
  art+=panes([shade(33.4,y+d-1,4.4,6.6,54)],shadow)+form([...cube(20.6,y+1,12.8,d+2.4,0,6.6,white,top),...ring(cx,y+4.8,[4.3,4.3],6.6,[4.3,4.3],8.2,white,{n:8,from:pi/8,to:pi/8+2*pi}),...ring(cx,y+4.8,[4.6,4.6],8.2,[.3,.3],10.2,'#7f9a86',{n:8,from:pi/8,to:pi/8+2*pi})])+line([[cx,y+4.8,10.1],[cx,y+4.8,11.4]],tone('#7f9a86'),.3);
  const yf=y+d+3.4;
  art+=line([[20.6,yf+.04,6.2],[33.44,yf+.04,6.2],[33.44,y+1,6.2]],tone('#f3f0e6',glow?1.2:1),.4)+panes([patch(front(yf+.03),24.6,.2,4.8,4.6)],dark)+lines([24.6,27,29.4].map(x=>[[x,yf+.06,.2],[x,yf+.06,4.8]]),tone('#8a7a55'),.3)+line([[24.6,yf+.06,3.2],[29.4,yf+.06,3.2]],tone('#8a7a55'),.24)+lines([21.4,23.4,30.6,32.6].map(x=>[[x,yf+.05,.2],[x,yf+.05,5.6]]),tone('#f7f4ea',glow?1.05:.95),.5);
  art+=form([...cube(23.6,yf,6.8,1.6,0,.3,'#d9d4c6'),...cube(24.2,yf,5.6,.9,.3,.3,'#e2ddd0')]);
  // The white monument of six astronomers on the lawn walk.
  art+=paint([[27.6,34.2,.06],[31,32.8,.06],[31,32,.06],[27.6,33,.06]],shadow)+form([...ring(cx,33.4,[2.2,2.2],0,[2.2,2.2],.5,'#cfcabc',{n:12}),disc(cx,33.4,2.2,2.2,.5,'#ded9cc',12),...ring(cx,33.4,[1.2,1.2],.5,[1,1],3,'#efece2',{n:6}),...ring(cx,33.4,[.7,.7],3,[.35,.35],6.4,'#efece2',{n:6}),disc(cx,33.4,1,1,3,'#e6e2d6',6)]);
  return art+grove([[2.4,34,.85],[5,38.6,.9],[8.4,42,.75],[45.6,41.6,.8],[49,37.4,.9],[52,32.6,.85]],tone,'#6f7d48')+people([[18,26.4,'#a4574a'],[22,29.4,'#4f7286'],[25.8,37,'#c79a48'],[28.4,29.6,'#8d6a9a'],[33,27.4,'#d9d4c8'],[38,26.4,'#5f7d63'],[42.6,30,'#a4574a'],[12.4,30.6,'#4f7286'],[28,40,'#d9d4c8']],tone,glow)+lamps([[13,27],[41,27],[24.4,41.4],[29.6,41.4]],tone,glow);
 }},
 // The Hollywood Sign: white letters on steel frames across a dry hillside.
 hollywoodsign:{lot:[66,40],ground:'#8d8455',scale:1.5,draw({form,tone,glow,lit}){
  const hill=(x,y)=>{const t=Math.max(0,1-y/38),e=Math.min(1,Math.min(x,66-x)/13+.12);return 17*t**1.15*e*(1+.13*Math.sin(x*.26+1)*(1-t*.4)+.07*Math.sin(x*.61+y*.35))};
  // The hill in facets, lit from the left.
  const nx=22,ny=12,X=i=>i*66/nx,Y=j=>j*38/ny,cells=[];
  const shades=['#8d8252','#968a58','#857b4c','#9b8f5e'];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=(a,b)=>[X(a),Y(b),hill(X(a),Y(b))+.02],[a,b,c,d]=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];cells.push([[a,b,c,d],shades[(i*7+j*5+(i*j)%3)%4],[(a[2]-b[2])*1.1,(a[2]-d[2])*1.1,3]])}
  let art=form(cells)+paint([[66,0,0],...Array.from({length:ny+1},(_,j)=>[66,Y(j),hill(66,Y(j))]),[66,38,0]],tone('#6d6640'));
  // Brush in the folds, and a trail that winds up.
  const at=(x,y,k=0)=>[x,y,hill(x,y)+k];
  art+=line([[4,33],[14,30],[25,31.4],[36,28.6],[47,30.4],[57,27],[62,21.6]].flatMap(([x,y],i,l)=>{const n=l[i+1];return n?[0,.25,.5,.75].map(t=>at(x+(n[0]-x)*t,y+(n[1]-y)*t,.08)):[at(x,y,.08)]}),tone('#b9a878'),.8);
  const brush=[];for(let i=0;i<70;i++){const x=2+(i*37.7)%62,y=2.5+(i*23.3)%33;if(x>5&&!(y>7&&y<16.5&&x>8&&x<58))brush.push([x,y,.55+(i%4)*.13,i])}
  art+=inOrder(brush.map(([x,y,s,i])=>[x,y,0,s,i])).map(([x,y,,s,i])=>{const o=flatly(x,y,hill(x,y)+.5*s,1.5*s);return paint([[-1,-.3],[-.8,.4],[-.1,.7],[.7,.45],[1,-.25],[.4,-.45],[-.5,-.45]].map(o),tone(i%3?'#5f6b3e':'#6d7746',.9))+paint([[-1,-.3],[-.8,.4],[-.1,.7],[.3,.5],[-.3,.1],[-.6,-.4]].map(o),tone(i%3?'#6f7c4a':'#7e8853'))}).join('');
  // The radio mast on top.
  const [mx,my]=[50,3],mz=hill(mx,my);
  art+=form(cube(mx-3.4,my-.8,3,2,mz-.3,1.7,'#c9c3b2','#aaa595'))+lines([[[mx-.8,my,mz],[mx,my,mz+13]],[[mx+.8,my,mz],[mx,my,mz+13]],[[mx,my+.8,mz-.2],[mx,my,mz+13]]],tone('#c9584a',lit?1.3:1),.22)+lines(Array.from({length:6},(_,i)=>{const t=i/6;return [[mx-.8*(1-t),my,mz+13*t],[mx+.8*(1-t),my,mz+13*t]]}),tone('#e6e2d8'),.16)+line([[mx,my,mz+13],[mx,my,mz+13.05]],glow?'#ff8f7a':tone('#c9584a'),.5);
  // Nine letters, each on its own footing, with the frames behind them.
  const shapes={H:[[0,0,1.1,6],[2.9,0,1.1,6],[1.1,2.5,1.8,1.1]],L:[[0,0,1.1,6],[1.1,0,2.5,1.1]],O:0,Y:0,W:0,D:0},poly={O:[[[.9,0],[3.1,0],[4,1],[4,5],[3.1,6],[.9,6],[0,5],[0,1]],[[1.35,1.1],[1.1,1.4],[1.1,4.6],[1.35,4.9],[2.65,4.9],[2.9,4.6],[2.9,1.4],[2.65,1.1]]],D:[[[0,0],[2.9,0],[4,1.2],[4,4.8],[2.9,6],[0,6]],[[1.1,1.1],[1.1,4.9],[2.4,4.9],[2.9,4.3],[2.9,1.7],[2.4,1.1]]],Y:[[[1.45,0],[2.55,0],[2.55,2.6],[4,6],[2.8,6],[2,3.9],[1.2,6],[0,6],[1.45,2.6]]],W:[[[.75,0],[1.95,0],[2.5,3],[3.05,0],[4.25,0],[5,6],[3.95,6],[3.55,2.6],[3,5.4],[2,5.4],[1.45,2.6],[1.05,6],[0,6]]]};
  const rows=[...'HOLLYWOOD'].map((c,i)=>({c,x:8.4+i*5.35+(i>5?.95:0),y:12.6+[0,.5,-.2,.3,-.3,.4,0,.5,-.1][i],lift:[.2,-.3,.1,.5,.2,-.1,.4,0,.3][i]}));
  for(const {c,x,y,lift} of rows){const w=c==='W'?5:4,z=hill(x+w/2,y)+.5+lift,p=([a,b],o=0)=>[x+a,y+o,z+b];
   // The shadow on the slope behind, and the poles that hold the letter.
   art+=paint([[0,0],[w,0],[w+1.4,-3.4],[1.4,-3.4]].map(([a,o])=>at(x+a,y+o-.2,.05)),shadow)+lines([.6,w-.6].flatMap(a=>[[p([a,4.6],-.3),at(x+a+.2,y-2.6)],[p([a,0],-.2),at(x+a,y-.1,-.2)]]),tone('#6f6a5c'),.24);
   const face=glow?'#f4ecd2':tone('#f3f2ec'),edge=tone('#b4b2a6',glow?1.35:1);
   const list=poly[c]||shapes[c].map(([a,b,u,v])=>[[a,b],[a+u,b],[a+u,b+v],[a,b+v]]),flat=k=>list.map(l=>l.map(q=>p([q[0]+(k?.32:0),q[1]],k?-.5:0)));
   const draw=(ls,fill)=>['O','D'].includes(c)?panes(ls,fill).replace('<path ','<path fill-rule="evenodd" '):panes(ls,fill);
   art+=draw(flat(1),edge)+draw(flat(0),face)}
  return art+paint(slab(0,38,66,2),tone('#b9ad86'))+people([[20,38.8,'#a4574a'],[22,39,'#4f7286'],[41,38.8,'#c79a48'],[48.4,39,'#d9d4c8']],tone,glow)+grove([[3,36.6,.8],[9.4,37.2,.7],[31,37,.75],[56,36.8,.85],[62.6,35.6,.8]],tone,'#647242');
 }},
 // Santa Monica Pier: the park on the planks with its wheel and its yellow
 // coaster, and the beach on the right.
 smpier:{lot:[62,44],ground:'#3f6f7d',scale:1.5,draw({form,tone,glow,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d646d'),pi=Math.PI,white='#e6e8e3',plank='#a99074',px=4,py=9,pw=40,pd=25,z=2;
  let art=crests([[2,3],[12,2.4,3],[26,4,3],[38,2.6],[1,20],[1,33],[6,38.6,3],[18,40.6,3],[30,38,3],[40,41.4,3]],tone('#79a2ae'));
  // Sand, with the last wave running up on it.
  const shore=[[48,0],[47.2,6],[48.6,12],[47.4,19],[48.8,26],[47.6,33],[48.8,39],[48,44]],off=k=>shore.map(([x,y])=>[x+k,y,.03]);
  art+=paint([...off(-2),[62,44,.03],[62,0,.03]],tone('#5f8f99'))+paint([...off(0),[62,44,.04],[62,0,.04]],tone('#b8a67e'))+paint([...off(1.6),[62,44,.05],[62,0,.05]],tone('#d3c094'))+lines([off(0).map(([x,y])=>[x,Math.min(43.6,Math.max(.4,y)),.06])],tone('#e9eee9'),.5)+lines([off(-2).map(([x,y])=>[x,Math.min(43.8,Math.max(.2,y)),.06])],tone('#a9c6c8'),.24);
  // People and umbrellas on the sand.
  const shades=[[53,32,'#a4574a'],[57.4,36,'#4f7286'],[52.6,38.6,'#c79a48'],[58.6,41,'#d9d4c8'],[54,8,'#5f7d63'],[58,13,'#a4574a'],[52.4,14.6,'#c79a48'],[59,4,'#4f7286']];
  const umbrella=([x,y,c])=>paint(oval(x+1,y-.4,1.3,.9,.07,8),shadow)+paint([[x-1.2,y+.9,.07],[x+.6,y+.9,.07],[x+.6,y+1.5,.07],[x-1.2,y+1.5,.07]],tone('#e6e0cc'))+line([[x,y,0],[x,y,2]],tone('#d9d4c8'),.14)+form(ring(x,y,[1.4,1.4],1.8,[.05,.05],2.6,i=>i%2?c:'#ece7da',{n:8}));
  const back=umbrellas=>inOrder(umbrellas).map(umbrella).join('');
  art+=back(shades.filter(s=>s[1]<30));
  // The way in from the street, on posts over the sand.
  const post=(x,y)=>[[x,y,-.2],[x,y,1.5]];
  art+=paint(slab(px+pw+1,20.4,17,7.2,.07),shadow)+lines(Array.from({length:6},(_,i)=>post(46+i*3,26.6)),tone('#6f5a46'),.5)+form(cube(px+pw,19.4,18,7.2,1.4,.6,'#8a7056',plank))+paint(slab(px+pw,20.8,18,4.4,z+.03),tone('#8f8a80'))+line([[px+pw,23,z+.05],[61.9,23,z+.05]],tone('#d9c58a'),.14);
  art+=panes([[[px+pw,py+pd-1,.02],[px+pw+1.6,py+pd-2,.02],[px+pw+1.6,py-.6,.02],[px+pw,py,.02]],[[px,py+pd,.02],[px+pw,py+pd,.02],[px+pw,py+pd+1,.02],[px,py+pd+1,.02]]],shadow)+paint([[px,py+pd,0],[px+pw,py+pd,0],[px+pw,py+pd,1.5],[px,py+pd,1.5]],tone('#2b4a54'))+paint([[px+pw,py,0],[px+pw,py+pd,0],[px+pw,py+pd,1.5],[px+pw,py,1.5]],tone('#4f4a3c'));
  art+=lines([...Array.from({length:21},(_,i)=>post(px+.3+i*1.97,py+pd)),...Array.from({length:12},(_,i)=>post(px+pw,py+.3+i*2.2))],tone('#6f5a46'),.44)+form(cube(px-.2,py-.2,pw+.4,pd+.4,1.4,.6,'#8a7056',plank))+lines(Array.from({length:26},(_,i)=>[[px-.2+i*1.6,py-.2,z+.02],[px-.2+i*1.6,py+pd+.2,z+.02]]),tone('#947b60'),.1);
  // The coaster loops around the back of the park: supports, then the track.
  const hills=t=>z+3.4+2.6*Math.sin(t*2*pi*2+.6)+1.7*Math.sin(t*2*pi*3+2),way=Array.from({length:49},(_,i)=>{const t=i/48,a=2*pi*t;return [px+15.6+13.6*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.7,py+7.4+6*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.7,hills(t)]}),yellow='#d8b24a';
  const track=(a,b)=>{const p=way.slice(a,b+1);return lines(p.filter((_,i)=>i%2===0).map(([x,y,h])=>[[x,y,z],[x,y,h]]),tone('#6f96a0',glow?1.2:1),.2)+line(p.map(([x,y,h])=>[x,y,h-.35]),tone('#a98a3c',glow?1.2:1),.34)+line(p,on(yellow),.42)+lines(p.map(([x,y,h])=>[[x-.3,y+.3,h],[x+.3,y-.3,h]]),on('#e9cf82'),.14)};
  const train=i=>{const p=way.slice(i,i+4);return line(p.map(([x,y,h])=>[x,y,h+.45]),on('#a4574a'),.95)+line(p.map(([x,y,h])=>[x,y,h+.9]),on('#e3dccb'),.3)};
  art+=panes([way.map(([x,y,h])=>[x+h*.3,y-h*.12,z+.03])],shadow)+panes([way.map(([x,y])=>[x,y,z+.025])],tone('#9c8469'))+track(24,48);
  // The drop tower stands in the middle, and small rides under the track.
  const tx=px+9.4,ty=py+7;
  art+=form([...ring(px+20,py+6.6,[2.9,2.9],z,[2.9,2.9],z+.5,'#7f9fa8',{n:14}),disc(px+20,py+6.6,2.9,2.9,z+.5,'#b5c3c0',14),...ring(px+20,py+6.6,[3.2,3.2],z+2.6,[.2,.2],z+4.2,i=>i%2?'#c96f57':'#e9e2d0',{n:14})])+line([[px+20,py+6.6,z+.5],[px+20,py+6.6,z+2.7]],tone('#c9a860'),.6);
  art+=form([...cube(tx-1.5,ty-1.5,3,3,z,1,'#5f7f8c'),...cube(tx-.8,ty-.8,1.6,1.6,z+1,15,'#c9703f','#d98a55')])+lines(Array.from({length:9},(_,i)=>[[tx-.8,ty+.82,z+2+i*1.6],[tx+.82,ty+.82,z+2.8+i*1.6],[tx+.82,ty-.8,z+2+i*1.6]]),tone('#8f4c2b',glow?1.3:1),.16)+form([...cube(tx-1.8,ty-1.8,3.6,3.6,z+9,1,'#3f6f8f','#7fa3b5'),...cube(tx-1.1,ty-1.1,2.2,2.2,z+16,.8,'#e6e2d8')])+track(0,24)+train(5)+train(9);
  // The wheel, turning in the picture's plane.
  const cx=px+31.4,cy=py+9.6,cz=z+12.6,r=10.4,leg=(x,y,a,b,w)=>line([[x,y,z],[a,b,cz]],tone('#aab3b3',glow?1.3:1),w)+line([[x-.16,y,z],[a-.12,b,cz]],on(white),w*.6),[ox,oy]=solid(cx,cy,cz),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2);
  art+=panes([[[cx-9,cy+1,z+.03],[cx+13,cy+1,z+.03],[cx+12.4,cy-1.8,z+.03],[cx-8,cy-1.6,z+.03]].map(([x,y,h])=>[Math.min(x,px+pw),y,h])],shadow)+leg(cx-4.4,cy-3,cx-.2,cy-1.1,.7)+leg(cx+4.4,cy-3,cx+.2,cy-1.1,.7);
  const n=20,[p,q,u,v]=lay,round=[v,-q,-u,p].map(w=>+(w/(p*v-q*u)).toFixed(4)),low=tone('#aab3b3',glow?1.35:1),tint=['#a4574a','#c79a48','#4f86a0','#8d6a9a','#5f8f6a'];let spokes='',arms='',cabins='',bulbs='';
  for(let i=0;i<n;i++){const a=2*pi*(i+.5)/n,[c,s]=[Math.cos(a),Math.sin(a)],b=a+pi/n;spokes+='M'+mark(.9*c)+' '+mark(.9*s)+'L'+mark(r*c)+' '+mark(r*s);bulbs+='M'+mark(2.4*Math.cos(b))+' '+mark(2.4*Math.sin(b))+'L'+mark(9*Math.cos(b))+' '+mark(9*Math.sin(b));const [x,y]=[mark((r+.8)*c),mark((r+.8)*s)];arms+='M'+mark(r*c)+' '+mark(r*s)+'L'+x+' '+y;cabins+='<g transform="translate('+x+' '+y+')"><g class="cabin"><g transform="matrix('+round+',0,0)"><path d="M-.7 -.05L.7 -.05L.5 .75L-.5 .75Z" fill="'+on(tint[i%5])+'"/><path d="M-.95 -.75L0 -1.25L.95 -.75Z" fill="'+(i%2?on('#e9e2d0'):on(tint[i%5],1.1))+'"/><path d="M-.6 -.75L-.6 0M.6 -.75L.6 0" stroke="'+low+'" stroke-width=".14"/></g></g></g>'}
  const edge=Array.from({length:12},(_,i)=>{const a=pi*i/6;return [cx+(r+1.9)*Math.cos(a),cy,cz+(r+1.9)*Math.sin(a)]});
  art+=line(edge,'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'">'+(glow?'<path stroke="#c98f76" stroke-width=".5" d="'+bulbs+'"/>':'')+'<path stroke="'+(glow?'#e9d9ae':low)+'" stroke-width=".2" d="'+spokes+'"/><circle r="'+(r*.55)+'" fill="none" stroke="'+low+'" stroke-width=".2"/><circle r="'+(r*.8)+'" fill="none" stroke="'+low+'" stroke-width=".2"/><circle r="'+r+'" fill="none" stroke="'+(glow?'#f3e2b4':tone(white))+'" stroke-width=".6"/><circle r="1.7" fill="'+on('#c79a48')+'"/><circle r=".8" fill="'+on('#a4574a')+'"/><path stroke="'+low+'" stroke-width=".3" d="'+arms+'"/>'+cabins+'</g></g>';
  art+=leg(cx-5,cy+3.4,cx-.3,cy+1.3,.85)+leg(cx+5,cy+3.4,cx+.3,cy+1.3,.85)+line([[cx-.2,cy+1.4,cz],[cx+.2,cy+1.4,cz]],on(white),1);
  // Halls along the front: the arcade, the old carousel and small stalls.
  const hy=py+15.6;
  art+=panes([shade(px+13.6,hy,6,4,px+pw)].map(l=>l.map(([x,y])=>[x,y,z+.03])),shadow)+form([...cube(px+1.6,hy,12,6,z,4.6,'#d8cfb8'),...pitched(flat,px+1.2,hy+6.4,12.8,6.8,z+4.6,2,'#5f8a92','#d8cfb8')])+glaze(px+1.6,hy,12,6,z+.2,2.1,dark,{cols:7,side:3,fill:.8,tall:.98})+paint(patch(front(hy+6.04),px+2.4,z+2.5,10.4,1.4),tone('#a4574a',glow?1.3:1))+onSign('ARCADE',px+3.6,hy+6.07,z+2.78,.93,.42,on('#f4efe0'),.24);
  const kx=px+21.4,ky=hy+3.4;
  art+=panes([oval(kx+1.6,ky-.6,4.4,3.6,z+.03,16)],shadow)+form([...ring(kx,ky,[3.9,3.9],z,[3.9,3.9],z+3.4,i=>i%2?'#e4d9c0':'#cdbf9f',{n:12,from:pi/12,to:pi/12+2*pi}),...ring(kx,ky,[4.4,4.4],z+3.4,[1.6,1.6],z+5.2,i=>i%2?'#a4574a':'#d8b76a',{n:12,from:pi/12,to:pi/12+2*pi}),...ring(kx,ky,[1.6,1.6],z+5.2,[1.6,1.6],z+6.2,'#e4d9c0',{n:12}),...ring(kx,ky,[2,2],z+6.2,[.1,.1],z+8,'#a4574a',{n:12})])+panes(Array.from({length:6},(_,i)=>{const a=pi/12+(i-1)*pi/6,b=a+pi/6,at=t=>[kx+3.93*(Math.cos(a)*(1-t)+Math.cos(b)*t),ky+3.93*(Math.sin(a)*(1-t)+Math.sin(b)*t)];return [[...at(.2),z+.2],[...at(.8),z+.2],[...at(.8),z+2.4],[...at(.5),z+2.9],[...at(.2),z+2.4]]}),dark);
  const stall=(x,y,c)=>form([...cube(x,y,2.8,2.2,z,2,'#e0d6c0'),...ring(x+1.4,y+1.1,[2.1,1.7],z+2,[.1,.1],z+3.5,i=>i%2?c:'#ece5d3',{n:8,from:pi/8,to:pi/8+2*pi})])+panes([patch(front(y+2.23),x+.4,z+.9,2,.9)],dark);
  art+=stall(px+28,hy+.4,'#4f7286')+stall(px+33,hy+2,'#c79a48')+stall(px+28.6,hy+4.6,'#5f7d63');
  // The arched sign at the way in.
  const gx=48.6,arc=k=>Array.from({length:11},(_,i)=>{const t=i/10;return [gx+t*10.6,27,z+3+k+2*Math.sin(pi*t)]});
  art+=lines([[[gx,27,z],[gx,27,z+4.6]],[[gx+10.6,27,z],[gx+10.6,27,z+4.6]]],tone('#4f6f84'),.5)+paint([...arc(0),...arc(2.3).reverse()],glow?'#3f6f8f':tone('#3f6f8f'))+lines([arc(0),arc(2.3)],on('#e4dcc4'),.24)+[...'SANTA MONICA'].map((c,i)=>c===' '?'':word(c,(a,b)=>{const u=gx+.75+i*.78+a*.5;return [u,27.05,z+3.55+b*.45+2*Math.sin(pi*(u-gx)/10.6)]},on('#f4efe0'),.2)).join('');
  art+=people([[7,31.8,'#a4574a',z],[11,32,'#4f7286',z],[18,31,'#c79a48',z],[27,32.4,'#5f7d63',z],[31,31,'#d9d4c8',z],[35,32,'#a4574a',z],[41,29,'#8d6a9a',z],[42,24,'#c79a48',z],[52,24.6,'#4f7286',z],[56,25.4,'#a4574a',z]],tone,glow);
  art+=lines([[[px,py+pd,z+1],[px+pw,py+pd,z+1],[px+pw,26.8,z+1]],[[px+pw,19.2,z+1],[px+pw,py,z+1]],[[px+pw,26.8,z+1],[62,26.8,z+1]],...Array.from({length:21},(_,i)=>[[px+i*2,py+pd,z],[px+i*2,py+pd,z+1]]),...[9,11,13,15,17,19.2,26.8,29,31].map(y=>[[px+pw,y,z],[px+pw,y,z+1]]),...Array.from({length:9},(_,i)=>[[px+pw+2*i,26.8,z],[px+pw+2*i,26.8,z+1]])],tone('#d9dcd6',glow?1.2:1),.13);
  return art+back(shades.filter(s=>s[1]>30));
 }},
 // Venice Beach: painted shops along the boardwalk, the skate park in the sand
 // and a lifeguard tower by the water.
 venice:{lot:[58,46],ground:'#d3c094',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d646d'),pi=Math.PI;
  // The ocean in front, with two lines of surf.
  const wave=(y,k)=>Array.from({length:15},(_,i)=>[i*58/14,y+.8*Math.sin(i*.9+k)+.3*Math.sin(i*2.1+k),.04]);
  let art=paint([...wave(36.2,.4),[58,46,.04],[0,46,.04]],tone('#b8a67e'))+paint([...wave(37.8,.6),[58,46,.05],[0,46,.05]],tone('#6d9ea6'))+paint([...wave(41,1.4),[58,46,.06],[0,46,.06]],tone('#3f6f7d'))+lines([wave(37.8,.6).map(([x,y])=>[Math.min(57.6,Math.max(.4,x)),y,.08])],tone('#eef2ee'),.55)+lines([wave(41,1.4).map(([x,y])=>[Math.min(57.7,Math.max(.3,x)),y,.08])],tone('#c9dcdc'),.34)+crests([[6,44,3],[22,43.6,3],[37,44.6,3],[49,43.4,3]],tone('#79a2ae'));
  // The boardwalk, and a bike path that bends through the sand.
  art+=paint(slab(0,0,58,2),tone('#66696c'))+paint(slab(0,10.6,58,4.6),tone('#bfb7a6'))+lines([...Array.from({length:14},(_,i)=>[[2+i*4.2,10.6,.03],[2+i*4.2,15.2,.03]])],tone('#aba391'),.1);
  const path=Array.from({length:23},(_,i)=>[i*58/22,30.6+1.3*Math.sin(i*.62),.04]);
  art+=paint([...path.map(([x,y])=>[x,y-.9,.04]),...[...path].reverse().map(([x,y])=>[x,y+.9,.04])],tone('#a9a598'))+lines(path.slice(1).map((p,i)=>[path[i],[(path[i][0]+p[0])/2,(path[i][1]+p[1])/2,.05]]),tone('#e3d9a8'),.13);
  // The shops: each a color of its own, some with a mural.
  const houses=[[1,8.4,6,'#c98a63','#e6dcc8','#a4574a'],[9.6,7,4.4,'#6f9a9c','#e3ddcc','#c79a48'],[16.8,9,7.4,'#d6c08a','#efe7d3','#4f7286'],[26,7.4,5,'#a86a72','#e6dcc8','#5f7d63'],[33.6,8.6,6.4,'#7f8fb0','#e8e2d3','#a4574a'],[42.4,6.8,4.6,'#c7a46a','#efe7d3','#4f7286'],[49.4,7.8,7,'#8aa27c','#e6dcc8','#c79a48']];
  houses.forEach(([x,w,h,c,trim,awn],i)=>{const y=2.6,d=7.2;
   art+=panes([shade(x+w,y,d,h,x+w+1.3)],shadow)+form(cube(x,y,w,d,0,h,c,'#a39c8d'))+panes(grid(front(y+d+.03),x+.3,.1,w-.6,2.1,Math.round(w/2.1),1,.84,1),dark);
   if(h>5.4)art+=panes([...grid(front(y+d+.03),x+.5,3.5,w-1,h-4,Math.round(w/1.9),h>7?2:1,.5,.68),...grid(right(x+w+.03),y+.4,3.5,d-.8,h-4,3,h>7?2:1,.5,.68)],dark);
   art+=form([...cube(x-.1,y+d,w+.2,.3,h-.4,.6,trim),[[[x+.2,y+d,2.9],[x+w-.2,y+d,2.9],[x+w-.2,y+d+1.4,2.2],[x+.2,y+d+1.4,2.2]],awn,[0,1,1]]]);
   if(i===1||i===3)art+=panes([patch(right(x+w+.05),y+1,.8,4.6,2.8)],tone('#d9b878'))+panes([Array.from({length:12},(_,k)=>[x+w+.06,y+3.3+.9*Math.cos(k*pi/6),2.2+.9*Math.sin(k*pi/6)])],tone(i===1?'#b56a55':'#5f8a92'))});
  // The name hangs over the way to the beach.
  const nx=24.4;
  art+=lines([[[nx-9.4,11.4,0],[nx-9.4,11.4,8.6]],[[nx+9.4,11.4,0],[nx+9.4,11.4,8.6]]],tone('#5f5648'),.44)+line(Array.from({length:9},(_,i)=>[nx-9.4+i*2.35,11.4,8.6-1.1*Math.sin(pi*i/8)]),tone('#3f4648',glow?1.6:1),.16)+line(Array.from({length:9},(_,i)=>[nx-9.4+i*2.35,11.4,5.7-.9*Math.sin(pi*i/8)]),tone('#3f4648',glow?1.6:1),.16)+onSign('VENICE',nx-7,11.42,5.4,1.65,.95,tone('#6b6252',glow?1.6:1),.7)+onSign('VENICE',nx-7,11.44,5.4,1.65,.95,on('#f3efe2'),.42);
  // Stalls and people on the walk.
  const stall=(x,y,c)=>form([...cube(x,y,2.4,1.1,0,1,'#b79a72'),[[[x-.3,y-.3,2.5],[x+2.7,y-.3,2.5],[x+2.7,y+1.5,2.1],[x-.3,y+1.5,2.1]],c,[0,.3,1]]])+lines([[x,y+1.2],[x+2.4,y+1.2]].map(([a,b])=>[[a,b,0],[a,b,2.2]]),tone('#e6e0d0'),.13);
  art+=stall(5,13.2,'#c79a48')+stall(37,13,'#a4574a')+stall(47.4,13.3,'#4f7286')+people([[3,12.4,'#4f7286'],[11,13,'#a4574a'],[12.4,13.3,'#c79a48'],[17,12.2,'#d9d4c8'],[20,14,'#5f7d63'],[28,12.6,'#a4574a'],[31.6,13.8,'#8d6a9a'],[34.4,12.4,'#4f7286'],[42,13.2,'#d9d4c8'],[44,12.6,'#c79a48'],[54,13.6,'#a4574a']],tone,glow);
  // The skate park: pale concrete with round bowls sunk into it.
  const sx=30,sy=22.4,blob=(x,y,rx,ry,k=1)=>Array.from({length:22},(_,i)=>{const a=i*pi/11,w=1+.1*Math.sin(a*3+x);return [x+rx*k*w*Math.cos(a),y+ry*k*w*Math.sin(a)]}),lay=(p,z)=>p.map(([x,y])=>[x,y,z]);
  art+=paint(lay(blob(sx,sy,11.6,5.6),.05),tone('#aca79b'))+paint(lay(blob(sx,sy,11.2,5.3),.07),tone('#cfcabd'));
  for(const [x,y,rx,ry] of [[sx-6,sy-.4,3.5,3],[sx+1.4,sy+1,3.6,2.8],[sx+7.4,sy-1.2,2.7,2.4]])art+=paint(lay(blob(x,y,rx,ry),.09),tone('#8d887c'))+paint(lay(blob(x+.25,y+.3,rx,ry,.86),.1),tone('#b5b0a3'))+paint(lay(blob(x+.4,y+.5,rx,ry,.6),.11),tone('#c3beb1'))+lines([[...lay(blob(x,y,rx,ry),.12),lay(blob(x,y,rx,ry),.12)[0]]],tone('#6f96a0'),.2);
  const skater=(x,y,c)=>line([[x-.6,y,.35],[x+.6,y,.35]],tone('#3a4246'),.2)+line([[x-.2,y,.45],[x,y,1.1]],tone('#3d4a52'),.34)+line([[x,y,1.1],[x+.3,y,1.7]],tone(c,glow?1.35:1),.5)+line([[x+.45,y,2.15],[x+.5,y,2.2]],tone('#d9b08c'),.44);
  art+=skater(sx-7,sy+.4,'#a4574a')+skater(sx+2.4,sy+2.2,'#c79a48')+skater(sx+8,sy-1,'#4f7286')+lines([[sx-10.6,sy+3.6],[sx+4,sy+6]].map(([x,y])=>[[x,y,.1],[x+3,y+.4,.1]]),tone('#a29c8e'),.4);
  // Muscle Beach: a blue floor with weights, inside a low fence.
  art+=paint(slab(5,18,9.6,7,.05),tone('#5f8398'))+form([...cube(6,18.4,7.6,1.4,0,1.2,'#b8b2a3')])+onSign('MUSCLE',6.4,19.83,.26,.78,.34,on('#f0ead8'),.2)+lines([[7,21.6],[10.4,21.8],[8,23.8],[12,23.6]].flatMap(([x,y])=>[[[x,y,1],[x+1.9,y,1]]]),tone('#dfe2dc'),.16)+lines([[7,21.6],[10.4,21.8],[8,23.8],[12,23.6]].flatMap(([x,y])=>[[[x+.1,y,.7],[x+.1,y,1.3]],[[x+1.8,y,.7],[x+1.8,y,1.3]]]),tone('#33393c'),.5)+people([[8,21.4,'#d9b08c'],[11.4,21.6,'#a4574a'],[9,23.6,'#d9b08c']],tone,glow)+lines([[[5,25,1],[14.6,25,1],[14.6,18,1]],...[5,7.4,9.8,12.2,14.6].map(x=>[[x,25,0],[x,25,1]]),...[18,20.3,22.6].map(y=>[[14.6,y,0],[14.6,y,1]])],tone('#e3e5df'),.14);
  // A volleyball net, umbrellas, and the tower of the lifeguards.
  art+=lines([[[46,20,0],[46,20,2.4]],[[46,26,0],[46,26,2.4]],[[46,20,2.3],[46,26,2.3]],[[46,20,1.5],[46,26,1.5]]],tone('#e9ebe4'),.18)+people([[43.6,22,'#a4574a'],[44.4,24.6,'#c79a48'],[48.6,21.8,'#4f7286'],[49.4,24.4,'#5f7d63']],tone,glow);
  const umbrella=(x,y,c)=>paint(oval(x+1,y-.4,1.3,.9,.06,8),shadow)+paint([[x-1.2,y+.9,.07],[x+.6,y+.9,.07],[x+.6,y+1.5,.07],[x-1.2,y+1.5,.07]],tone('#e6e0cc'))+line([[x,y,0],[x,y,2]],tone('#d9d4c8'),.14)+form(ring(x,y,[1.4,1.4],1.8,[.05,.05],2.6,i=>i%2?c:'#ece7da',{n:8}));
  art+=umbrella(53.4,28,'#a4574a')+umbrella(4,33.4,'#c79a48')+umbrella(17,34,'#4f7286')+umbrella(24.6,33.6,'#a4574a')+umbrella(50,33.8,'#5f7d63');
  const lx=35,ly=33.4;
  art+=panes([[[lx,ly+3,.06],[lx+7,ly+.6,.06],[lx+7,ly-2.4,.06],[lx+.6,ly,.06]]],shadow)+lines([[lx+.3,ly+.3],[lx+4,ly+.3],[lx+.3,ly+3],[lx+4,ly+3]].map(([x,y])=>[[x,y,0],[x,y,1.6]]),tone('#c9c2ae'),.3)+form([[[[lx+4.6,ly+.7,1.7],[lx+4.6,ly+2.5,1.7],[lx+8.4,ly+2.5,0],[lx+8.4,ly+.7,0]],'#c3bca9',[.4,0,1]],...cube(lx-.5,ly-.5,5.2,4.2,1.6,.25,'#c9c2ae','#d8d1bd'),...cube(lx+.4,ly+.3,3.2,2.6,1.85,2.3,'#7f9fb0'),...cube(lx-.1,ly-.2,4.2,3.6,4.15,.35,'#5f8398','#8fadba')])+panes([patch(front(ly+2.93),lx+.7,2.6,2.6,1.2),patch(right(lx+3.63),ly+.6,2.6,2,1.2)],dark)+lines([[[lx-.4,ly+3.6,2.8],[lx+4.6,ly+3.6,2.8],[lx+4.6,ly+2.6,2.8]],...[-.4,1.2,2.8,4.6].map(a=>[[lx+a,ly+3.6,1.85],[lx+a,ly+3.6,2.8]])],tone('#e9ebe4'),.13);
  art+=people([[21,31,'#8d6a9a'],[29,36,'#a4574a'],[13.4,37,'#4f7286'],[45,36.4,'#c79a48']],tone,glow);
  return art+palms([[2.6,16.6,.95],[17.6,16.8,1.05],[23.4,16.6,.9],[42.4,16.8,1],[54.6,17,.95],[56,24,.85],[19,27.6,.9]],tone);
 }},
 // Dodger Stadium: decks in the colors of sand, sky and sea around home plate,
 // and folded roofs over the seats beyond the outfield.
 dodger:{lot:[70,64],ground:'#8f8b80',scale:1.6,flood:true,beams:[[17.4,8.9,19.8],[52.6,8.9,19.8]],draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#5f7f86'),H=[35,21.6],hx=H[0],hy=H[1],c45=Math.SQRT1_2,concrete='#d8d2c2';
  const from=(r,a,z=.09)=>[hx+r*Math.cos(a),hy+r*Math.sin(a),z],bow=(r,a,b,z,n=22)=>Array.from({length:n+1},(_,i)=>from(r,a+(b-a)*i/n,z)),q1=pi/4,q3=pi*3/4;
  // `P` goes around home from the right-field corner to the left one: `s` is a
  // length beside a foul line, below zero on the right, or an angle behind home.
  const P=(s,k,z)=>{const r=3.8+k;return s[0]==='l'?[hx-s[1]*c45-r*c45,hy+s[1]*c45-r*c45,z]:s[0]==='r'?[hx+s[1]*c45+r*c45,hy+s[1]*c45-r*c45,z]:[hx+r*Math.cos(s[1]),hy+r*Math.sin(s[1]),z]};
  const around=long=>{const n=Math.max(1,Math.round(long/4)),side=k=>Array.from({length:n},(_,i)=>[k,long*(n-i)/n]);return [...side('l'),...Array.from({length:10},(_,i)=>['a',-q3+i*pi/18]),...side('r').reverse()]};
  // A deck: sections of seats in two tones, stairs between them, a wall below
  // the first row, and the cut at both ends.
  const deck=(long,k0,z0,k1,z1,color,low)=>{
   const way=around(long),face=([sx,sy])=>[(hx-sx),(hy+6-sy)];
   const seats=way.slice(1).map((b,i)=>{const a=way[i],p=P(a,k0,z0),m=face(p),l=Math.hypot(...m)||1;return [[P(a,k0,z0),P(b,k0,z0),P(b,k1,z1),P(a,k1,z1)],color,[m[0]/l*(z1-z0),m[1]/l*(z1-z0),k1-k0]]});
   const wall=way.slice(1).map((b,i)=>{const a=way[i],p=P(a,k0,z0),m=face(p);return [[P(a,k0,low),P(b,k0,low),P(b,k0,z0),P(a,k0,z0)],concrete,[m[0],m[1],0]]});
   const ends=['l','r'].map(s=>[[P([s,long],k0,low),P([s,long],k0,z0),P([s,long],k1,z1),P([s,long],k1,Math.max(0,low-1))],'#c3bba8',[s==='l'?-1:1,1.2,0]]);
   return form(ends.slice(0,1))+form(wall)+form(seats)+lines([.25,.5,.75].map(t=>way.map(a=>P(a,k0+(k1-k0)*t,z0+(z1-z0)*t+.03))),tone(color,.86),.12)+lines(way.map(a=>[P(a,k0,z0+.04),P(a,k1,z1+.04)]),tone('#e2dccb'),.12)+form(ends.slice(1));
  };
  let art=paint(slab(0,60,70,4),tone('#66696c'))+lines([[[.6,62,.04],[69.4,62,.04]]],tone('#d9c58a'),.14)+palms([[4,5,.95],[10.4,3,.85],[4.4,17,.9],[66,6,.95],[64.6,16,.85]],tone);
  // The stands stand back to front: the highest deck first.
  art+=paint([[62,30,.04],[66,28,.04],[52,8,.04],[44,3,.04],[48,14,.04]],shadow);
  const roofed=(long,k0,k1,z)=>{const way=around(long);return form(way.slice(1).map((b,i)=>[[P(way[i],k0,z),P(b,k0,z),P(b,k1,z-.5),P(way[i],k1,z-.5)],'#c9cdc6',up]))+line(way.map(a=>P(a,k0,z)),on('#eef0ea'),.4)};
  art+=deck(2,12.4,12,16.4,15.4,'#6f93b5',9.6)+roofed(1,15,17.4,17.6)+deck(15,8,7.6,12.8,11,'#7fb0a4',5.4)+deck(24,4.4,3.7,8.4,6.3,'#cf9360',2.4);
  // Windows of the suites between the decks.
  {const way=around(15);art+=panes(way.slice(1).map((b,i)=>[P(way[i],7.95,6.2),P(b,7.95,6.2),P(b,7.95,7.3),P(way[i],7.95,7.3)]),dark)+lines(way.map(a=>[P(a,7.9,6.1),P(a,7.9,7.4)]),tone(concrete),.16)}
  art+=deck(27,.2,.9,4.6,3.1,'#dbb868',0);
  // The field: grass in bands, clay, chalk lines and the players.
  const R=29.5,clay=tone('#b9805a',turf);
  art+=paint([from(R,q1),...bow(R,q1,q3,.05),P(['l',21],-.1,.05),P(['l',0],-.1,.05),...Array.from({length:9},(_,i)=>P(['a',-q3+i*pi/16],-.1,.05)),P(['r',0],-.1,.05),P(['r',21],-.1,.05)],clay)+paint([[hx,hy+.4,.07],...bow(R-1.6,q1+.012,q3-.012,.07)],tone('#4a9455',turf));
  for(const [a,b] of [[14.6,17.6],[20.6,23.6],[26.4,27.8]])art+=paint([...bow(b,q1+.012,q3-.012,.08),...bow(a,q1+.012,q3-.012,.08).reverse()],tone('#58a463',turf));
  art+=paint([...bow(13.4,q1-.12,q3+.12,.09),[hx-1.8,hy-.5,.09],[hx+1.8,hy-.5,.09]],clay)+paint([[hx,hy+1.6],[hx+4.7,hy+6.3],[hx,hy+11],[hx-4.7,hy+6.3]].map(([x,y])=>[x,y,.1]),tone('#4a9455',turf))+panes([oval(hx,hy,1.8,1.8,.11,16),oval(hx,hy+6.2,1,1,.11,12)],clay);
  const chalk=on('#ffffff');
  art+=lines([[from(1,q1,.12),from(R-.3,q1,.12)],[from(1,q3,.12),from(R-.3,q3,.12)]],chalk,.17)+panes([[0,0],[5.7,5.7],[0,11.4],[-5.7,5.7]].map(([u,v])=>slab(hx+u-.28,hy+v-.28,.56,.56,.13)),chalk)+people([[hx,hy+6.2],[hx-6,hy+9.6],[hx+7.4,hy+7.8],[hx-12,hy+17],[hx,hy+22],[hx+11.4,hy+17.4],[hx-2.8,hy+12.4],[hx+.4,hy-1.6]].map(([x,y])=>[x,y,'#eeeae0']),tone,glow);
  // The wall of the outfield, and the seats behind it under folded roofs.
  art+=form(Array.from({length:10},(_,i)=>{const a=q1+(q3-q1)*i/10,b=q1+(q3-q1)*(i+1)/10;return [[from(R,a,0),from(R,b,0),from(R,b,1.4),from(R,a,1.4)],'#3f6f95',[-Math.cos(a),-Math.sin(a),0]]}))+line(bow(R,q1,q3,1.45),tone('#dfc56f',turf),.26);
  const pavilion=(a0,a1,n)=>{const r0=R+1,r1=R+7,z0=3.9,z1=4.7,bits=[];
   for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2;bits.push([[from(r0,a,z0-.5),from(r0,m,z0+.9),from(r1,m,z1+.9),from(r1,a,z1-.5)],'#dfe2da',[Math.cos(a)*.1+Math.sin(m)*.8,-Math.cos(m)*.8,1]],[[from(r0,m,z0+.9),from(r0,b,z0-.5),from(r1,b,z1-.5),from(r1,m,z1+.9)],'#c3cbc8',[-Math.sin(m)*.8,Math.cos(m)*.8,1]])}
   const back=Array.from({length:n},(_,i)=>{const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;return [[from(r1-.5,a,0),from(r1-.5,b,0),from(r1-.5,b,3.6),from(r1-.5,a,3.6)],i%2?'#5f8fb0':'#6f9cba',[Math.cos(a),Math.sin(a),0]]});
   const end=a=>[[from(r0,a,0),from(r1-.5,a,0),from(r1-.5,a,3.6),from(r0,a,1.6)],'#b9b3a3',[Math.sin(a)*(a===a0?1:-1),-Math.cos(a)*(a===a0?1:-1),0]];
   return paint([...bow(r1+2,a0,a1,.05,12),...bow(r1-1,a0,a1,.05,12).reverse()],shadow)+form([end(a0),end(a1)])+form(back)+lines(Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [from(r1-.1,a,0),from(r1-.1,a,z1-.5)]}),tone('#eef0ea',lit?1.2:1),.3)+form(bits)};
  art+=pavilion(q1+.03,pi/2-.13,7)+pavilion(pi/2+.13,q3-.03,7);
  // Center field: the dark batter's eye and a plaza with a gate.
  art+=form(cube(hx-3,hy+R+.2,6,.6,0,3.4,'#31523f','#3f6650'));
  // Two six-sided boards look over the pavilions.
  for(const [a,name] of [[pi/2+.42,'LOS'],[pi/2-.42,'LA']]){const [x,y]=from(R+3.6,a),hex=(k,o)=>[[-5,0],[-3.8,3],[3.8,3],[5,0],[3.8,-3],[-3.8,-3]].map(([u,v])=>[x+u*k,y+o,9.2+v*k]);
   art+=lines([-2.6,2.6].map(u=>[[x+u,y,3.4],[x+u,y,7]]),tone('#4f6570'),.6)+paint(hex(1.03,-.5),tone('#7f8f98',.8))+paint(hex(1.03,0),tone('#dfe4e0',glow?1.3:1))+paint(hex(.92,.02),glow?'#2f6390':tone('#3a6a94'))+(name==='LA'?onSign('LA',x-1.9,y+.06,7.6,1.6,1.6,on('#f4f5f0'),.62):onSign('DODGERS',x-3.7,y+.06,8.5,.72,.72,on('#f4f5f0'),.32))}
  // Light towers above the top deck.
  for(const [x,y] of [[17.4,8.4],[52.6,8.4]])art+=lines([[[x-.5,y,9],[x-.5,y,19]],[[x+.5,y,9],[x+.5,y,19]]],tone('#aab6b8'),.26)+form(cube(x-2.6,y,5.2,.4,18.6,2.2,'#8b979b'))+panes(grid(front(y+.43),x-2.5,18.7,5,2,5,2,.7,.7),glow?'#fffbe0':tone('#e4e9e6'));
  const cars=[];for(let i=0;i<22;i++)if(i%5<3&&i!==11)cars.push(...cube(3+i*3,57.4,1.6,1.9,.05,.6,['#d9d4c8','#a4574a','#4f7286','#6d7277','#c79a48'][i%5]),...cube(3.2+i*3,57.8,1.2,1,.65,.4,'#2f3b40'));
  return art+lines(Array.from({length:23},(_,i)=>[[2.3+i*3,57.1,.04],[2.3+i*3,59.6,.04]]),tone('#c9cbc4'),.1)+form(cars)+palms([[8,53,.9],[29.6,56,.85],[40.4,56,.85],[62,53,.9],[4,45,.85]],tone)+people([[33.4,56.2,'#3f6f95'],[35.4,56.4,'#d9d4c8']],tone,glow);
 }},
 // SoFi Stadium: one curved roof of silver and clear panels that comes down to
 // the ground at its right end, beside a small lake.
 sofi:{lot:[70,56],ground:'#8d9a72',scale:1.65,beams:[[41,47.4,.9],[66.4,41,.9]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=35,cy=25,A=30,B=19.5;
  // Its outline is round at the left and pointed at the right.
  const plan=(a,r=1)=>{const c=Math.cos(a),s=Math.sin(a),n=1.2+.0*c;return [cx+A*r*Math.sign(c)*Math.abs(c)**(c>0?.92:.86),cy+B*r*Math.sign(s)*Math.abs(s)**(c>0?1.12:.84)*n/1.2]};
  const rim=a=>{const c=Math.cos(a);return 7.4-6.4*Math.max(0,(c-.35)/.65)**1.5-1.6*Math.max(0,-c)**2+.9*Math.sin(a)**2},top=14.6,p=(r,a,k=0)=>{const [x,y]=plan(a,r),h=rim(a);return [x,y,h+(top-h)*(1-r**2.3)+k]};
  let art=paint([[2,3,.03],[68,3,.03],[68,50,.03],[2,50,.03]],tone('#c0bbae'))+lines([...Array.from({length:12},(_,i)=>[[6+i*5.4,3,.04],[6+i*5.4,50,.04]]),...Array.from({length:9},(_,i)=>[[2,7+i*5,.04],[68,7+i*5,.04]])],tone('#aea99b'),.1)+paint(slab(0,51.6,70,4.4),tone('#66696c'))+lines([[[.6,53.8,.04],[69.4,53.8,.04]]],tone('#d9c58a'),.14);
  // The lake in the corner, with stone around it.
  const lake=k=>bend([[4,41.4],[12,40.6],[20,43.6],[27,46],[25,49.2],[14,49],[5,48.4]].map(([x,y])=>[14.6+(x-14.6)*k,45.4+(y-45.4)*k]),.05,4);
  art+=paint(lake(1.04).map(([x,y])=>[x,y,.045]),tone('#a59c86'))+paint(lake(1),tone('#4d7f8c'))+crests([[7,44,2],[13,46.6,2.4],[19,46,2]],tone('#86adb5'));
  art+=paint(Array.from({length:30},(_,i)=>{const a=-pi*.62+i*pi*1.1/29,[x,y]=plan(a,.98);return [Math.min(69.6,x+rim(a)*.5),y-rim(a)*.2+.6,.05]}),shadow);
  // Glass halls under the roof, behind a row of slim columns.
  const seen=Array.from({length:31},(_,i)=>-pi*.12+i*pi*1/30),wall=(a,r,z)=>[...plan(a,r),z];
  art+=form(seen.slice(1).map((b,i)=>{const a=seen[i],m=(a+b)/2;return [[wall(a,.9,0),wall(b,.9,0),wall(b,.9,rim(b)+1),wall(a,.9,rim(a)+1)],glow?(i%3?'!#ffdc98':'!#eac07a'):i%2?'#5d7c88':'#668692',[Math.cos(m),Math.sin(m),0]]}))+lines([.3,.62].map(k=>seen.map(a=>wall(a,.902,rim(a)*k+.2))),tone('#cfd5d0'),.24);
  art+=lines(seen.filter((_,i)=>i%2).map(a=>[wall(a,.975,0),wall(a,.975,rim(a))]),tone('#e3e4dd',glow?1.25:1),.42);
  // The roof in cells: silver near the edge, clear in the middle.
  const n=36,rows=[1,.9,.8,.68,.55,.41,.27,.13,.001],cells=[];
  for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){const a=2*pi*i/n,b=2*pi*(i+1)/n,q=[p(rows[k],a),p(rows[k],b),p(rows[k+1],b),p(rows[k+1],a)],u=q[1].map((v,m)=>v-q[0][m]),w=q[3].map((v,m)=>v-q[0][m]),nn=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],f=nn[2]<0?-1:1;
   cells.push([q,k<2?'#e6e8e3':glow?(k%2?'#d9d5bd':'#cfcbb2'):k%2?'#c3d0d2':'#cbd6d7',nn.map(v=>v*f/60)])}
  const low=Array.from({length:n+1},(_,i)=>2*pi*i/n),band=low.slice(1).map((b,i)=>{const a=low[i],m=(a+b)/2;return [[p(1,a,-.8),p(1,b,-.8),p(1,b),p(1,a)],'#d3d6cf',[Math.cos(m),Math.sin(m)*1.2,0]]});
  art+=form(cells)+form(band)+lines([.8,.55,.27].map(r=>low.map(a=>p(r,a,.02))),tone('#eef0eb',lit?1.1:1),.2)+lines(Array.from({length:18},(_,i)=>[.8,.55,.27,.13].map(r=>p(r,2*pi*i/18,.02))),tone('#eef0eb',lit?1.1:1),.14)+line(low.map(a=>p(1,a,.02)),on('#f6f7f2'),.42);
  // The name on a low wall in front, planes of cars and people.
  art+=paint([[44,47.6,.06],[63.4,47.6,.06],[64.4,47,.06],[45,47,.06]],shadow)+form(cube(43.6,46.6,19.6,.9,0,2.6,'#3f5a68','#5f7b88'))+onSign('SOFI STADIUM',44.7,47.54,.72,1.02,.6,on('#f4f5f0'),.26);
  art+=spotlight(41,47.4,.3,glow,box)+spotlight(66.4,41,.3,glow,box);
  return art+palms([[3,38.6,.9],[9.6,50.4,.85],[21,50.6,.85],[29.6,48.6,.9],[34.6,50.4,.85],[40.4,47.4,.85],[65.4,45,.9],[67,36,.85]],tone)+people([[31,47,'#a4574a'],[36,48,'#d9b04a'],[38,47,'#4f7286'],[42,49.4,'#a4574a'],[48,49.6,'#d9d4c8'],[52,50,'#4f7286'],[59,49.4,'#c79a48'],[64,49.6,'#4f7286']],tone,glow)+form([...cab(8,52,'#d9d4c8'),...cab(26,54.2,'#a4574a'),...cab(45,52,'#4f7286'),...cab(60,54.2,'#c79a48')]);
 }},
 // Crypto.com Arena: a round hall downtown with a tall glass front, and the
 // hotel tower of L.A. Live behind it.
 cryptoarena:{lot:[62,50],ground:'#a39f94',scale:1.5,beams:[[17,30,9.4],[46,30,9.4]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=33,cy=23,A=21,B=15.4,h=8,at=(a,k,z)=>[cx+A*k*Math.cos(a),cy+B*k*Math.sin(a),z];
  let art=paint(slab(2,2,58,42),tone('#bbb5a7'))+lines([...Array.from({length:13},(_,i)=>[[5+i*4.4,2,.03],[5+i*4.4,44,.03]]),...Array.from({length:9},(_,i)=>[[2,6+i*4.6,.03],[60,6+i*4.6,.03]])],tone('#aaa495'),.1)+paint(slab(0,45.6,62,4.4),tone('#66696c'))+lines([[[.6,47.8,.04],[61.4,47.8,.04]]],tone('#d9c58a'),.14);
  // The hotel tower: two slabs of blue glass, one a step higher.
  art+=panes([shade(16.6,3,7,26,62)],shadow);
  const tower=(x,y,w,d,z,c)=>form(cube(x,y,w,d,0,z,c,'#aab4b4'))+panes(grid(front(y+d+.03),x+.2,.6,w-.4,z-1.4,Math.round(w/1.4),Math.round(z/2.1),.72,.6).filter((_,i)=>!glow||(i*7)%5<3),glow?'#e9c989':tone('#4d6f80'))+panes(grid(right(x+w+.03),y+.2,.6,d-.4,z-1.4,Math.round(d/1.4),Math.round(z/2.1),.72,.6).filter((_,i)=>!glow||(i*5)%7<4),glow?'#d9b877':tone('#4d6f80',.8));
  art+=tower(3,2.8,7,7.4,22,'#7f9fae')+tower(10,2.8,6.6,6.6,26,'#8fabb7')+form(cube(10.8,3.6,5,4.6,26,1.2,'#b3bcbb'));
  // The round wall in panels, open in a tall window at the front.
  const n=44,wall=Array.from({length:n},(_,i)=>{const a=-pi*.2+i*pi*1.06/n,b=-pi*.2+(i+1)*pi*1.06/n;return [a,b]}),win=a=>a>pi*.3&&a<pi*.72;
  art+=paint(Array.from({length:24},(_,i)=>{const a=-pi*.55+i*pi*.98/23,[x,y]=at(a,1,0);return [Math.min(61.6,x+3.4),y-1.2,.04]}),shadow);
  art+=form(wall.map(([a,b],i)=>{const m=(a+b)/2,g=win(m);return [[at(a,1,0),at(b,1,0),at(b,1,h),at(a,1,h)],g?(glow?(i%4?'!#ffdc98':'!#e9c17c'):'#547684'):i%2?'#d9d7cd':'#e1dfd5',[Math.cos(m)/A*18,Math.sin(m)/B*18,0]]}));
  const glassy=wall.filter(([a,b])=>win((a+b)/2)),span=[glassy[0][0],glassy.at(-1)[1]],arcs=(k,z,m=18)=>Array.from({length:m+1},(_,i)=>at(span[0]+(span[1]-span[0])*i/m,k,z));
  art+=lines([...glassy.map(([a])=>[at(a,1.003,0),at(a,1.003,h)]),arcs(1.003,2.7),arcs(1.003,5.3)],tone(glow?'#a58450':'#d3dad7'),.16)+lines([[-pi*.2,span[0]],[span[1],pi*.86]].flatMap(([a,b])=>[1.6,3.6,5.6].map(z=>Array.from({length:14},(_,i)=>at(a+(b-a)*i/13,1.003,z)))),tone('#bcb9ae'),.14);
  // A canopy over the doors, and the band with the name above the glass.
  const ledge=(k0,k1,z,t,c)=>form([...Array.from({length:18},(_,i)=>{const a=span[0]+(span[1]-span[0])*i/18,b=span[0]+(span[1]-span[0])*(i+1)/18,m=(a+b)/2;return [[at(a,k1,z),at(b,k1,z),at(b,k1,z+t),at(a,k1,z+t)],c,[Math.cos(m),Math.sin(m)*1.3,0]]}),[[...arcs(k0,z+t),...arcs(k1,z+t).reverse()],c,up]]);
  art+=ledge(1,1.09,2.5,.4,'#eceae2')+panes(Array.from({length:9},(_,i)=>{const a=span[0]+.05+i*(span[1]-span[0]-.1)/9,b=a+.09;return [at(a,1.006,.1),at(b,1.006,.1),at(b,1.006,2.1),at(a,1.006,2.1)]}),glow?'#fff0c8':tone('#2f454e'));
  // The roof slopes up in rings of white and gray to a long dark lens.
  const m=36,ringOf=(k0,z0,k1,z1,c)=>Array.from({length:m},(_,i)=>{const a=2*pi*i/m,b=2*pi*(i+1)/m,q=(a+b)/2;return [[at(a,k0,z0),at(b,k0,z0),at(b,k1,z1),at(a,k1,z1)],typeof c==='function'?c(i):c,[Math.cos(q)*(z1-z0),Math.sin(q)*(z1-z0),(k0-k1)*18]]});
  art+=form([...ringOf(1.03,h,1.03,h+1.5,'#eceae2').map(([q,c],i)=>[q,c,[Math.cos(2*pi*(i+.5)/m),Math.sin(2*pi*(i+.5)/m)*1.3,0]]),...ringOf(1.03,h+1.5,.9,h+1.9,'#d9d8cf'),...ringOf(.9,h+1.9,.5,h+3.3,i=>i%6===0?'#a9afae':'#e3e4dd'),...ringOf(.5,h+3.3,.01,h+3.9,i=>i%6===0?'#a9afae':'#e9eae3')])+line(Array.from({length:m+1},(_,i)=>at(2*pi*i/m,.9,h+1.92)),tone('#aeb3b1'),.22);
  const lens=[...Array.from({length:11},(_,i)=>{const t=i/10;return [cx-14.5+29*t,cy-3*Math.sin(pi*t),h+2.6+1.5*Math.sin(pi*t)]}),...Array.from({length:11},(_,i)=>{const t=1-i/10;return [cx-14.5+29*t,cy+3*Math.sin(pi*t),h+2.6+1.5*Math.sin(pi*t)]})];
  art+=paint(lens,tone('#4f6470',lit?1.2:1))+lines([lens],tone('#eef0ea'),.3)+[...'ARENA'].map((c,i)=>word(c,(a,b)=>[cx-5.4+i*2.2+a*1.4,cy+1.1-b*1.05,h+4.02],on('#f4f5f0'),.4)).join('');
  // The name, bent around the front, runs from left to right.
  const name='CRYPTO.COM ARENA',a0=span[1]-.06,a1=span[0]+.06;
  art+=[...name].map((c,i)=>c===' '?'':word(c,(u,v)=>at(a0+(a1-a0)*(i+u*.62+.15)/name.length,1.034,h+.36+v*.42),on(glow?'#fffbe6':'#34607a'),.24)).join('');
  // Statues, banners and palms on the plaza.
  art+=[[20,41],[27.6,42.4],[39.6,42]].map(([x,y])=>form(cube(x-.7,y-.6,1.4,1.2,0,1.1,'#8f8a7f','#a5a094'))+line([[x,y,1.1],[x+.15,y,2.3]],tone('#6b5a3f',glow?1.3:1),.55)+line([[x+.1,y,2.2],[x+.75,y,3.3]],tone('#6b5a3f',glow?1.3:1),.28)+line([[x+.15,y,2.8],[x+.18,y,2.82]],tone('#6b5a3f',glow?1.3:1),.5)).join('');
  art+=[[13,41.6,'#7a6a9a'],[46.4,41.6,'#c79a48'],[50.4,40.6,'#7a6a9a']].map(([x,y,c])=>line([[x,y,0],[x,y,5]],tone('#aab6b8'),.22)+paint([[x+.15,y,1.9],[x+1.5,y,1.9],[x+1.5,y,4.8],[x+.15,y,4.8]],tone(c,glow?1.3:1))).join('');
  art+=glow?spotlight(17,30,8.6,glow,box)+spotlight(46,30,8.6,glow,box):'';
  return art+palms([[5,18,.85],[4.6,27,.9],[7,36,.9],[10.4,43,.85],[24,43.4,.8],[34,43.6,.8],[43.6,43,.85],[56,36.4,.9],[57.6,42.4,.85],[58.4,8,.8]],tone)+people([[17,42.6,'#7a6a9a'],[22.6,42.4,'#c79a48'],[25,41,'#d9d4c8'],[30,42.6,'#7a6a9a'],[31.4,41.8,'#a4574a'],[36.6,42.4,'#c79a48'],[41.4,42.8,'#4f7286'],[48,42.6,'#7a6a9a'],[53,42,'#d9d4c8']],tone,glow)+form([...cab(6,46.1,'#d9d4c8'),...cab(24,48.3,'#a4574a'),...cab(40,46.1,'#4f7286'),...cab(52,48.3,'#c79a48')]);
 }},
 // Walt Disney Concert Hall: leaning, curved volumes of steel over a base of
 // pale stone.
 disneyhall:{lot:[60,50],ground:'#9d998e',scale:1.4,beams:[[13,38,.7],[50,37,.7]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#3f545c'):tone('#547684'),stone='#d8cdb6';
  let art=paint(slab(2,2,56,40),tone('#c3bcab'))+lines([...Array.from({length:12},(_,i)=>[[6+i*4.6,2,.03],[6+i*4.6,42,.03]]),...Array.from({length:8},(_,i)=>[[2,6+i*4.8,.03],[58,6+i*4.8,.03]])],tone('#b1aa98'),.1)+paint(slab(0,44.6,60,5.4),tone('#66696c'))+lines([[[.6,47.3,.04],[59.4,47.3,.04]]],tone('#d9c58a'),.14);
  // A volume with curved walls. Each corner has its place, its height, how far
  // its top leans out, and for the wall to the next one a bulge and a sag.
  const volume=(corners,by=0)=>{
   const area=corners.reduce((s,[x,y],i)=>{const [a,b]=corners[(i+1)%corners.length];return s+x*b-a*y},0),turn=Math.sign(area),low=[],high=[],tones=['#dfe3e3','#d8dddd','#e4e7e6'],faces=[];
   corners.forEach(([x,y,h,ox=0,oy=0,bulge=0,sag=0],i)=>{const [X,Y,H,OX=0,OY=0]=corners[(i+1)%corners.length],l=Math.hypot(X-x,Y-y),nx=(Y-y)/l*turn,ny=-(X-x)/l*turn,n=bulge||sag?7:1;
    for(let k=0;k<n;k++){const t=k/n,w=4*t*(1-t);low.push([x+(X-x)*t+nx*bulge*w,y+(Y-y)*t+ny*bulge*w,by]);high.push([x+(X-x)*t+nx*bulge*w*1.25+ox+(OX-ox)*t,y+(Y-y)*t+ny*bulge*w*1.25+oy+(OY-oy)*t,h+(H-h)*t-sag*w])}});
   const next=i=>(i+1)%low.length;
   low.forEach((a,i)=>{const b=low[next(i)],c=high[next(i)],d=high[i],u=b.map((v,k)=>v-a[k]),w=d.map((v,k)=>v-a[k]),m=[(u[1]*w[2]-u[2]*w[1])*turn,(u[2]*w[0]-u[0]*w[2])*turn,(u[0]*w[1]-u[1]*w[0])*turn],s=Math.hypot(...m)||1;faces.push([[a,b,c,d],tones[i%3],m.map(v=>v/s)])});
   // Far walls from the inside, the roof between them, then the near walls.
   const near=([,,m])=>m[0]*.406+m[1]*.648+m[2]*.644>.02,shown=faces.filter(near),level=Math.min(...high.map(p=>p[2]))-3.2,floor=low.map((p,i)=>{const t=(level-by)/(high[i][2]-by);return p.map((v,k)=>v+(high[i][k]-v)*t)});
   if(!by)shades+=paint(low.map(([x,y],i)=>{const z=high[i][2];return [Math.min(59.6,x+z*.36),y-z*.15,.05]}),shadow);
   return form(faces.filter(f=>!near(f)).map(([q,,m])=>[q,'#b3bbbc',m.map(v=>-v)]))+paint(floor,tone('#969d9e'))+form(shown)+lines(shown.flatMap(([[a,b,c,d]])=>[.25,.5,.75].map(t=>[a.map((v,k)=>v+(d[k]-v)*t),b.map((v,k)=>v+(c[k]-v)*t)])),tone('#aab2b4',lit?1.15:1),.09)+lines([[...high,high[0]]],on(glow?'#e9ddc0':'#e9ecea',1),.17)};
  const ground=art;let shades='';art='';
  // The garden behind, and the stone offices at the left.
  art+=grove([[5,4.4,.9],[10,4,.8],[15,4.6,.95],[47,4.6,.9],[52,4.2,.85],[56,7,.9],[56,13,.8]],tone,'#6f9a58');
  art+=panes([shade(18,8,20,7,60)],shadow)+form(cube(4.6,8,13.4,20,0,7,stone,'#b9b09c'))+panes([...grid(front(28.03),5,.7,12.6,5.8,9,3,.6,.55),...grid(right(18.03),8.6,.7,18.6,5.8,12,3,.6,.55)],dark);
  // The hall itself: the two tallest sheets at the back.
  art+=volume([[19,8,15,-1.6,-.4,.6,2],[34,6,18.4,.6,-1.6,-.6,2.4],[45,9,14,2.4,-.6,-.8,1.4],[42,22,13,1.4,1,-.9,1.6],[29,25,17.4,.2,1.8,1.6,3.4],[17,21,15.6,-2,.8,-1.4,2.2]]);
  art+=volume([[23.4,11,19.6,-1.2,-.6,.4,1.4],[31,9.6,17.6,.4,-1,-.4,1],[30,16.4,18.6,.6,1,1,2.4],[23,17,16.8,-1,.8,-.8,1]],12)+volume([[33,12.6,17.4,-.8,-.6,0,.8],[39,11.6,19.8,1.2,-.8,-.6,1.4],[38.6,18.6,16.6,1.4,.8,1,1.6],[32,19.6,18,-.8,1,-.8,1.2]],11);
  art+=volume([[41,12,8,.4,0,0,0],[53,10,12.4,2.2,-1,-1.2,2.2],[55,24,9.6,1.8,.6,-1.4,1],[44,27,12,.6,1.4,-1,2.6]]);
  art+=volume([[9.6,22,8.4,-1.4,-.4,0,1],[19,19,14.4,-.2,-.6,.4,1],[25,26,16,1,.8,-1,3.2],[18,33,9.6,-.4,1.6,1.8,1.8],[8,31,11.4,-2.2,.8,-1.2,2]]);
  // Glass where the sheets part over the way in, with steps up to it.
  art+=form(cube(24.4,26,10.4,6.6,0,6.4,glow?'!#ffdc98':'#5d7c88','#93a5aa'))+lines([...Array.from({length:8},(_,i)=>[[24.4+i*1.48,32.63,0],[24.4+i*1.48,32.63,6.4]]),[[24.4,32.63,3.2],[34.8,32.63,3.2]]],tone(glow?'#a58450':'#d3dad7'),.16);
  art+=volume([[33.4,25,9,-.6,-.4,0,0],[46,24,8.6,1.6,-.2,-.8,1],[50.4,31,6.4,2,.8,1,1.2],[41,35.4,9.6,.4,1.8,1.6,2.4],[33,33,11.4,-1.8,1.4,-1,1]]);
  art+=volume([[17.4,30,5,0,0,0,0],[25.4,28.6,8.2,.8,.2,-.4,1.2],[27,34,5.6,1.4,1,1,1.6],[17,36,7.4,-1.4,1.4,-.8,1]]);
  art+=form([...cube(26.2,33.4,8.4,5.4,0,.35,'#d9d1bd'),...cube(26.8,33.4,7.2,4,.35,.35,'#e0d9c6'),...cube(27.4,33.4,6,2.6,.7,.35,'#e6dfce')]);
  // A low wall of stone with the name, trees and people.
  art+=form(cube(36.6,38.6,18.6,.9,0,2.2,stone,'#e6dfce'))+onSign('WALT DISNEY',38,39.54,.68,.94,.48,tone('#6f6a5c',glow?1.3:1),.2);
  art+=glow?spotlight(13,33+5,.1,glow,box)+spotlight(50,33+4,.1,glow,box):'';
  return ground+shades+art+grove([[4.4,33,.85],[6,38.6,.9],[12,40.4,.8],[57,30,.85],[57,36.4,.9]],tone,'#6f9a58')+people([[20,39,'#a4574a'],[22,40.4,'#4f7286'],[28,36.8,'#c79a48',.5],[30,40,'#8d6a9a'],[32.6,39.4,'#d9d4c8'],[34.6,41,'#a4574a'],[44,41,'#5f7d63'],[50,41.4,'#c79a48'],[15,41.4,'#d9d4c8']],tone,glow)+lamps([[9.6,42.4],[24,42.4],[36,42.4],[56,42.4]],tone,glow)+form([...cab(8,45.3,'#c79a48'),...cab(27,48,'#d9d4c8'),...cab(46,45.3,'#4f7286')]);
 }},
 // The Hollywood Bowl: white arches one inside the other over the stage, and
 // curved rows of benches that climb the hillside toward the viewer.
 hollywoodbowl:{lot:[64,58],ground:'#7d8655',scale:1.5,beams:[[20.4,15,15],[43.6,15,15]],draw({form,tone,glow,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,cx=32,y0=15,white=glow?'#f6ecd0':'#eeece4',rise=.13;
  // Dry hills behind, dark with trees.
  const mound=(x,y,rx,ry,h)=>form(Array.from({length:4},(_,k)=>{const p=q=>[Math.cos(q*pi/8),Math.sin(q*pi/8)],[a,b]=p(k),[d,e]=p(k+1);return ring(x,y,[rx*a,ry*a],h*b,[Math.max(.05,rx*d),Math.max(.05,ry*d)],h*e,i=>['#7f8354','#878a59','#777c4e'][(i+k)%3],{n:18}).map(([q,o,m])=>[q,o,[m[0],m[1],.3+k*.5]])}).flat());
  let art=mound(15,5.4,14,5,7)+mound(49,5.4,14,5,8.4)+grove([[4,5,.95],[9,2.6,.85],[8,8,.9],[13,10.6,.8],[55,2.6,.9],[60,6,.95],[51,10.4,.8],[57,10.8,.85]].map(([x,y,s])=>[x,y,s]),tone,'#5f7a48');
  art+=grove([[17,11.4,.95],[13.4,13.6,.8],[47,11.6,.95],[50.6,13.8,.8]],tone,'#577345');
  // The outside of the shell, smaller toward the back.
  const bow=(r,y,z=0,n=22,dx=0)=>Array.from({length:n+1},(_,i)=>{const a=pi*(1-i/n);return [cx+dx+r*Math.cos(a),y,z+r*1.06*Math.sin(a)]}),shellRing=(r,y,R,Y,c)=>{const a=bow(r,y,1),b=bow(R,Y,1);return a.slice(1).map((q,i)=>{const m=pi*(1-(i+.5)/22);return [[b[i],b[i+1],q,a[i]],c,[Math.cos(m),-.35,Math.sin(m)]]})};
  art+=paint([[cx+9,y0,.05],[cx+15,y0-2.4,.05],[cx+15,y0-8,.05],[cx+6,y0-8,.05]],shadow)+form([...shellRing(5.6,y0-7.4,7.4,y0-5,'#cfcdc3'),...shellRing(7.4,y0-5,9.2,y0-2.6,'#d9d7cd'),...shellRing(9.2,y0-2.6,11,y0,'#e3e1d8')]);
  // White wings at both sides of it.
  for(const x of [cx-20.4,cx+11])art+=panes([shade(x+9.4,y0-2,2,5.2,64)],shadow)+form(cube(x,y0-2,9.4,2,0,5.4,white,'#cfcdc3'))+lines(Array.from({length:8},(_,i)=>[[x+.6+i*1.17,y0+.03,.2],[x+.6+i*1.17,y0+.03,5.1]]),tone('#c3c1b6',glow?1.35:1),.2);
  // Looking in: arch inside arch down to the dark back wall.
  const looks=glow?['#fff6dc','#d9b98a','#f3d9a8','#c99b74','#e9c391','#a4705c']:['#f1efe7','#b9b7ac','#dfddd3','#a5a398','#cdcbc0','#8c8a80'];
  looks.forEach((c,k)=>{art+=paint(bow(11-k*.95,y0+.02-k*.42,1),glow?c:tone(c))});
  art+=paint(bow(5.1,y0-2.2,1),glow?'#5f3f3f':tone('#4a4a46'))+lines([bow(11,y0+.04,1)],on('#f7f5ee'),.5);
  // The bright ring that hangs over the players, and two slim towers.
  art+=line([...oval(cx+.4,y0-1,4.6,1.2,8.4,22),[cx+5,y0-1,8.4]],on('#e9e4d2'),.44);
  for(const k of [-1,1]){const x=cx+k*11.6;art+=form([...cube(x-.7,y0-.6,1.4,1.4,0,13,'#e6e4da'),...cube(x-.45,y0-.35,.9,.9,13,1.4,'#d3d1c6')])+panes(grid(front(y0+.83),x-.5,8.6,1,3.6,1,4,.8,.7),glow?'#fffbe0':tone('#8b979b'))}
  art+=spotlight(20.4,15,14.4,glow,box)+spotlight(43.6,15,14.4,glow,box);
  // The stage with the orchestra, and the pool that curves around it.
  const deck=[[cx-10.6,y0],[cx+10.6,y0],[cx+9.4,y0+3.6],[cx+5,y0+5.4],[cx-5,y0+5.4],[cx-9.4,y0+3.6]];
  art+=form(prism(deck,0,1,'#b9b5a6',glow?'#d9b98a':'#b99e78'));
  // Four rows of players, the ones at the back first.
  for(let k=3;k>=0;k--){const row=Array.from({length:6+k*2},(_,i)=>{const a=pi*(.1+.8*i/(5+k*2)),r=2+k*1.45;return [cx-r*1.35*Math.cos(a),y0+4.2-r*.62*Math.sin(a)]}),put=(z,h,c,w)=>lines(row.map(([x,y])=>[[x,y,1+z],[x,y,1+z+h]]),tone(c),w);art+=put(0,1.1,glow?'#3f464b':'#2f3438',.5)+put(1.62,.02,'#d9b08c',.42)}
  art+=line([[cx,y0+4.4,1],[cx,y0+4.4,1.4]],tone('#8f8a7a'),1.1)+people([[cx,y0+4.4,'#1f2427',1.3]],tone,glow);
  const arcAt=(r,a,z=0)=>[cx+r*.8*Math.cos(a),y0+2+r*.92*Math.sin(a),z],arc=(r,a,b,z,n=26)=>Array.from({length:n+1},(_,i)=>arcAt(r,a+(b-a)*i/n,z));
  art+=paint([...arc(11.4,pi*.1,pi*.9,.06),...arc(8.6,pi*.14,pi*.86,.06).reverse()],tone('#d3cfc0'))+paint([...arc(11,pi*.12,pi*.88,.08),...arc(8.9,pi*.16,pi*.84,.08).reverse()],tone('#6fa9a8',glow?1.3:1));
  art+=form(prism(deck,0,1,'#c3bfb0',glow?'#d9b98a':'#b99e78').slice(2,5));
  // Benches in blocks between the aisles, row behind row up the slope.
  const z=r=>.1+(r-11.8)*rise,blocks=[[.05,.19],[.205,.345],[.36,.49],[.51,.64],[.655,.795],[.81,.95]],colors=['#8f7a5e','#9b8567'];
  for(const [r0,r1] of [[11.9,18.6],[19.8,27],[28.2,36.6]]){
   art+=paint([...arc(r1+.6,pi*.04,pi*.96,z(r1)),...arc(r0-.6,pi*.04,pi*.96,z(r0)).reverse()],tone('#b8ad92'));
   for(const [a,b] of blocks)art+=paint([...arc(r1,pi*a,pi*b,z(r1)+.02,5),...arc(r0,pi*a,pi*b,z(r0)+.02,5).reverse()],tone(colors[0]));
   for(let r=r0+.6,k=0;r<r1;r+=1.2,k++)art+=lines(blocks.map(([a,b])=>arc(r,pi*a+.012,pi*b-.012,z(r)+.12,5)),tone(k%2?'#b39c78':'#a58e6c',glow?1.1:1),.42)}
  // The audience: a dot for each, in a few colors.
  const shirts=['#a4574a','#d9d4c8','#4f7286','#c79a48','#8d6a9a','#5f7d63'],seats=shirts.map(()=>[]);let q=7;
  for(let r=12.5;r<36.4;r+=1.2){if(r>18.7&&r<19.8||r>27.1&&r<28.2)continue;for(const [a,b] of blocks)for(let t=a+.012;t<b-.008;t+=1.15/r/pi*1.4){q=(q*73+41)%997;if(q%100<(r<27?46:30)){const p=arcAt(r,pi*t,z(r)+.75);seats[q%6].push([p,[p[0]+.01,p[1],p[2]]])}}}
  art+=seats.map((l,i)=>lines(l,tone(shirts[i],glow?1.2:1),.46)).join('');
  // The top wall of the seats, with bushes along its foot.
  const rim=arc(37.4,pi*.04,pi*.96,z(36.8)),foot=arc(39.2,pi*.04,pi*.96,0),inside=([x,y])=>x>.6&&x<63.4&&y<57.4;
  art+=form(rim.slice(1).map((b,i)=>[[foot[i],foot[i+1],b,rim[i]],i%2?'#6f7a4c':'#76814f',[foot[i][0]-cx,foot[i][1]-y0,3]]))+lines([rim],tone('#cfc6ae'),.3);
  return art+grove([[3,57,.75],[2.4,49,.8],[61.8,49,.8],[61,56.6,.75],[6.4,53.4,.85],[57.8,53.4,.85],[11,56,.8],[53,56,.8],[1.8,41,.8],[62.4,41,.75]].filter(inside),tone,'#5f7a48');
 }},
 // The Chinese Theatre: a bronze roof on red columns behind the court with the
 // handprints, and the Walk of Fame along the street.
 chinese:{lot:[50,46],ground:'#a39d92',scale:1.35,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d5a5c'),pi=Math.PI,wall='#ddd6c6',red='#a8483a',jade='#6f8f72',cx=25;
  // The sidewalk with its stars, and the street.
  let art=paint(slab(0,41.6,50,4.4),tone('#5f6467'))+lines([[[.6,43.8,.04],[49.4,43.8,.04]]],tone('#d9c58a'),.14)+paint(slab(0,35.6,50,6),tone('#55585a'))+lines([[[0,41.6,.05],[50,41.6,.05]]],tone('#a5a196'),.3);
  const star=(x,y,r)=>Array.from({length:10},(_,i)=>{const a=-pi/2+i*pi/5,k=i%2?r*.42:r;return [x+k*Math.cos(a),y+k*Math.sin(a),.07]});
  art+=panes(Array.from({length:16},(_,i)=>star(2.6+i*3,i%2?39.9:37.4,1.15)),tone('#c98f86',glow?1.25:1))+panes(Array.from({length:16},(_,i)=>oval(2.6+i*3,i%2?39.9:37.4,.2,.2,.08,6)),tone('#d9c07a',glow?1.3:1));
  // The big hall behind.
  art+=panes([shade(43,3,13,9.6,50)],shadow)+form([...cube(7,3,36,13,0,9.6,'#cfc7b6','#aaa495'),...cube(12,4.4,26,8,9.6,1.6,'#c3bba9','#b3ac9c')])+line([[7,16.04,9.4],[43.04,16.04,9.4],[43.04,3,9.4]],tone(red),.4);
  // Side halls with small tiled roofs and dark grilles.
  for(const x of [3.4,32.6])art+=panes([shade(x+14,14,8,6.6,50)],shadow)+form(cube(x,14,14,8,0,6.6,wall,'#b3ac9c'))+form([...cube(x-.3,13.7,14.6,8.6,6.6,.5,red),...pitched(flat,x-.6,22.9,15.2,2.6,7.1,.9,'#7a8f7f')])+panes([...[2.4,6.2,10].map(a=>patch(front(22.03),x+a,2.2,1.7,2.2)),...grid(right(x+14.03),15,2.2,6,2.2,2,1,.44,1)],dark)+lines([2.4,6.2,10].flatMap(a=>[[[x+a,22.05,3.3],[x+a+1.7,22.05,3.3]],[[x+a+.85,22.05,2.2],[x+a+.85,22.05,4.4]]]),tone('#8a3f33'),.14);
  // Tall stone spires where the wings meet the entrance.
  const spire=(x,y)=>form([...cube(x-1.1,y-1.1,2.2,2.2,0,9.6,'#d3ccbb'),...cube(x-1.4,y-1.4,2.8,2.8,9.6,.5,jade),...cube(x-.8,y-.8,1.6,1.6,10.1,2.4,'#c9c2b0'),...ring(x,y,[1.5,1.5],12.5,[.5,.5],13.6,jade,{n:4,from:pi/4,to:pi/4+2*pi}),...ring(x,y,[.5,.5],13.6,[.05,.05],16,'#8f9a7a',{n:6})])+panes([patch(front(y+1.13),x-.5,3,1,4.4)],tone('#a8483a',glow?1.4:1));
  art+=spire(14.6,20.4);
  // The entrance: the bronze roof sweeps up between two red columns.
  const w=6.6,y1=15,y2=22.4,zr=10.6;
  art+=panes([shade(cx+w,y1,y2-y1,11,50)],shadow)+form(cube(cx-w,y1,2*w,y2-y1-1,0,zr,'#c9b79c','#8f8a72'));
  art+=paint(patch(front(y2-.97),cx-4.2,0,8.4,9.8),tone('#7a3a30',glow?1.35:1))+paint(patch(front(y2-.95),cx-2.7,2.8,5.4,6.6),glow?'#d9a066':tone('#b9a37e'));
  // The stone dragon as a winding line, and the doors under it.
  art+=line(Array.from({length:25},(_,i)=>{const t=i/24;return [cx+1.5*Math.sin(t*3.1*pi)*(1-t*.25),y2-.93,3.2+5.7*t]}),glow?'#7a4a30':tone('#7f6a4c'),.62)+line([[cx-.2,y2-.92,8.8],[cx+.9,y2-.92,8.9]],glow?'#7a4a30':tone('#7f6a4c'),.8)+panes([-2.5,-.75,1].map(a=>patch(front(y2-.92),cx+a,.1,1.5,2.4)),dark);
  const column=x=>form([...ring(x,y2-.2,[1,1],0,[.86,.86],9.4,red,{n:14}),...ring(x,y2-.2,[1.3,1.3],9.4,[1.3,1.3],10.3,'#c9a04e',{n:14})])+form([disc(x,y2-.2,1.3,1.3,10.3,'#c9a04e',14)])+lines([1.1,8.6].map(z=>Array.from({length:7},(_,i)=>{const a=-.5+i*.45;return [x+1.03*Math.cos(a),y2-.2+1.03*Math.sin(a),z]})),tone('#c9a04e'),.3);
  art+=column(cx-4.9)+column(cx+4.9);
  // Its roof in four curved slopes, with raised corners.
  const steps=[[7.7,5.6,10.5],[6.1,4.4,11.9],[4.7,3.3,13.9],[3.7,2.5,16.6],[3.2,2.1,19]],yc=(y1+y2)/2+.2,cell=[];
  for(let k=0;k<4;k++){const [a,b,z]=steps[k],[c,d,e]=steps[k+1],p=(sx,sy,l)=>{const [u,v,h]=l;return [cx+sx*u,yc+sy*v,h+(l===steps[0]?.7:0)]},m=(l,sx,sy)=>[cx+sx*l[0],yc+sy*l[1],l[2]],A=steps[k],B=steps[k+1],c1=['#7f9478','#879c80'][k%2];
   cell.push([[p(1,1,A),p(1,1,B),p(-1,1,B),p(-1,1,A),m(A,-.5,1),m(A,.5,1)],c1,[0,e-z,b-d]],[[p(1,-1,A),p(1,-1,B),p(1,1,B),p(1,1,A),m(A,1,.5),m(A,1,-.5)],c1,[e-z,0,a-c]])}
  art+=form(cell)+lines([-.66,-.33,0,.33,.66].map(t=>steps.map(([a,b,z])=>[cx+a*t,yc+b,z+.03])),tone('#6b8066'),.18)+lines([-.4,.4].map(t=>steps.map(([a,b,z])=>[cx+a,yc+b*t,z+.03])),tone('#6b8066',.85),.18);
  art+=lines([[1,1],[1,-1],[-1,1]].map(([sx,sy])=>[[cx+sx*8.3,yc+sy*6.1,12.4],...steps.map(([a,b,z],k)=>[cx+sx*a,yc+sy*b,z+(k?0:.7)])]),tone('#a9b08c',glow?1.4:1),.34)+form(cube(cx-3.5,yc-2.4,7,4.8,18.9,.5,'#9aa584'))+lines([-3.3,-1.1,1.1,3.3].map(a=>[[cx+a,yc+2.2,19.4],[cx+a*1.12,yc+2.2,21]]),tone('#8f9a7a'),.34)+line([[cx-7.7,yc+5.65,11],[cx-3.8,yc+5.65,10.4],[cx+3.8,yc+5.65,10.4],[cx+7.7,yc+5.65,11]],on('#c9a04e'),.4);
  art+=spire(35.4,20.4);
  // The court: slabs with prints of hands and feet, and curved walls beside it.
  art+=paint(slab(10,23.4,30,12.2,.04),tone('#c3bcac'));
  const plates=[];for(let r=0;r<5;r++)for(let c=0;c<12;c++)if((r*5+c*3)%7!==2)plates.push([11+c*2.36,24.2+r*2.2,(r+c)%4]);
  art+=['#b9a58a','#a9b0a4','#c9b3a4','#b3aa9c'].map((c,k)=>panes(plates.filter(p=>p[2]===k).map(([x,y])=>slab(x,y,2,1.8,.05)),tone(c))).join('')+lines(plates.flatMap(([x,y])=>[[[x+.55,y+.7,.07],[x+.6,y+.7,.07]],[[x+1.3,y+.7,.07],[x+1.35,y+.7,.07]]]),tone('#857a68'),.34)+lines(plates.map(([x,y])=>[[x+.5,y+1.4,.07],[x+1.5,y+1.35,.07]]),tone('#857a68'),.12);
  const curve=(k,x0)=>Array.from({length:9},(_,i)=>{const a=pi/2*i/8;return [x0-k*6*(1-Math.cos(a)),22.2+11*Math.sin(a)]});
  for(const [k,x0] of [[1,9.8],[-1,40.2]]){const p=curve(k,x0),back=p.map(([x,y])=>[x-k*1,y]);art+=paint(p.map(([x,y])=>[x+.4,y,.05]).concat([...p].reverse().map(([x,y])=>[x+2,y-.8,.05])),shadow)+form([...prism([...p,...[...back].reverse()],0,4.4,wall,'#8a3f33')])+lines([p.map(([x,y])=>[x+(k>0?.03:-1.0*-1),y+.03,4.1])],tone(red),.34)}
  // Two lions guard the way in, behind velvet ropes.
  const lion=x=>form(cube(x-.8,23.2,1.6,1.4,0,1,'#a59c88','#bdb4a0'))+line([[x,23.9,1],[x,23.9,2.1]],tone('#cfc6b2',glow?1.3:1),1)+line([[x+.1,24.1,2.5],[x+.12,24.1,2.55]],tone('#ddd4c0',glow?1.3:1),1.05);
  art+=lion(18.2)+lion(31.8);
  return art+palms([[2.6,33.6,.95],[47.4,33.6,.95],[1.8,12,.85],[47.8,9,.85]],tone)+people([[15,27,'#a4574a'],[16.4,27.6,'#4f7286'],[21,29.4,'#c79a48'],[25.4,26.4,'#d9d4c8'],[29.4,30.6,'#8d6a9a'],[31,30.8,'#5f7d63'],[35,28,'#a4574a'],[12,37,'#4f7286'],[20.6,38.4,'#c79a48'],[27,37.4,'#a4574a'],[37,38.6,'#d9d4c8'],[43,37.4,'#4f7286']],tone,glow)+form([...cab(7,42.2,'#c79a48'),...cab(30,44.1,'#4f7286')]);
 }},
 // La Brea Tar Pits: a mammoth stuck in the black lake while its family looks
 // on, and the museum on its green mound behind.
 tarpits:{lot:[58,46],ground:'#86a05e',scale:1.35,draw({form,tone,glow,figure}){
  const dark=glow?'#ffd98a':tone('#4d646d');
  const trail=x=>{const t=Math.max(0,Math.min(1,(x-6)/42));return 15.4+12*t*t*(3-2*t)+.5*Math.sin(x*.3)};
  let art=paint(slab(0,42.4,58,3.6),tone('#66696c'))+lines([[[.6,44.2,.04],[57.4,44.2,.04]]],tone('#d9c58a'),.14)+paint(slab(0,40.4,58,2),tone('#bdb7a8'));
  // Paths through the park.
  art+=paint([...Array.from({length:30},(_,i)=>[i*2,trail(i*2)-.9,.04]),...Array.from({length:30},(_,i)=>[58-i*2,trail(58-i*2)+.9,.04])],tone('#cfc6b0'))+paint([[31.4,19.4,.04],[36.2,19.4,.04],[34.6,23.6,.04],[29,21,.04]],tone('#cfc6b0'));
  // The mound with sloping lawns, and the hall on top with its long frieze.
  const mx=28,my=1.6,mw=27,md=18,h=4,s=4.6;
  art+=paint([[mx+mw,my+md,.05],[mx+mw+2.4,my+md-1,.05],[mx+mw+2.4,my+1,.05],[mx+mw,my,.05]],shadow)+form([[[[mx,my+md,0],[mx+mw,my+md,0],[mx+mw-s,my+md-s,h],[mx+s,my+md-s,h]],'#83a358',[0,h,s]],[[[mx+mw,my,0],[mx+mw,my+md,0],[mx+mw-s,my+md-s,h],[mx+mw-s,my+s*.4,h]],'#7c9b53',[h,0,s]],[[[mx+s,my+s*.4,h],[mx+mw-s,my+s*.4,h],[mx+mw-s,my+md-s,h],[mx+s,my+md-s,h]],'#c9c1ae',up]]);
  // The door cuts into the slope.
  art+=form([[[[mx+3.4,my+md+.02,0],[mx+8,my+md+.02,0],[mx+8,my+md-s,h],[mx+3.4,my+md-s,h]],'#b9b1a0',[0,h,s]]])+form(cube(mx+4,my+md-s,3.4,2.6,0,3.2,'#cfc7b6','#b9b1a0'))+panes([patch(front(my+md-s+2.63),mx+4.4,.2,2.6,2.6)],dark);
  const bx=mx+s+.4,by=my+2.2,bw=mw-2*s-.8,bd=md-s-2.8;
  art+=form(cube(bx+1.2,by+1,bw-2.4,bd-2,h,1.7,glow?'#e9c98a':'#5d757c'))+lines([...Array.from({length:8},(_,i)=>[[bx+.6+i*(bw-1.2)/7,by+bd-.5,h],[bx+.6+i*(bw-1.2)/7,by+bd-.5,h+1.8]]),...Array.from({length:4},(_,i)=>[[bx+bw-.5,by+.6+i*(bd-1.4)/3,h],[bx+bw-.5,by+.6+i*(bd-1.4)/3,h+1.8]])],tone('#d9d2c0'),.42);
  art+=form([...cube(bx,by,bw,.9,h+1.8,2.3,'#b3a78f','#cdc4b0'),...cube(bx,by,.9,bd,h+1.8,2.3,'#b3a78f','#cdc4b0')])+paint(slab(bx+.9,by+.9,bw-1.8,bd-1.8,h+2.6),tone('#7f9f86'))+lines([[3,3.4],[6.6,5],[10.4,3.2],[13.2,5.4]].map(([a,b])=>[[bx+a,by+b,h+3.3],[bx+a+.02,by+b,h+3.3]]),tone('#5f8a52'),1.7);
  art+=form([...cube(bx+bw-.9,by,.9,bd,h+1.8,2.3,'#c3b79f','#d9d1be'),...cube(bx,by+bd-.9,bw,.9,h+1.8,2.3,'#c3b79f','#d9d1be')]);
  // The frieze shows animals of the ice age in relief.
  const relief=(u,k)=>beasts.elephant.map(([a,b])=>[bx+u+a*.42*k+(k<0?1.7:0),by+bd+.03,h+2.2+b*.46]);
  art+=panes([relief(1,1),relief(4.4,1),relief(8,-1),relief(11.4,1),relief(14.2,-1)],tone('#a3967d',glow?1.2:1))+lines([[[bx,by+bd+.03,h+2],[bx+bw,by+bd+.03,h+2],[bx+bw+.03,by,h+2]],[[bx,by+bd+.03,h+3.95],[bx+bw,by+bd+.03,h+3.95],[bx+bw+.03,by,h+3.95]]],tone('#a3967d'),.14);
  // The lake of tar: dark, with a dull shine and rings where gas comes up.
  const cx=26,cy=31,lake=k=>bend([[4,30],[9,24.6],[17,23.4],[25,25.6],[33,28.6],[41,31],[47,34],[44,38],[34,38.8],[22,38.4],[10,37.4]].map(([x,y])=>[cx+(x-cx)*k,cy+1+(y-cy-1)*k]),.05,5);
  art+=paint(lake(1.07).map(([x,y])=>[x,y,.045]),tone('#a4986f'))+paint(lake(1),tone('#2f3634',glow?1.25:1))+paint(lake(.8).map(([x,y])=>[x-1.6,y-.6,.06]),tone('#3b4543',glow?1.25:1))+lines([[[9,30,.08],[14,29.2,.08]],[[20,28,.08],[26,28.6,.08]],[[30,35.6,.08],[37,36,.08]],[[13,34.6,.08],[17,35,.08]],[[36,32.4,.08],[41,33.6,.08]]],tone('#64716d',glow?1.3:1),.2);
  art+=lines([[32,32,.9],[14,32,.7],[24,36.4,.8],[40,35.4,.6]].flatMap(([x,y,r])=>[oval(x,y,r,r*.8,.09,12),oval(x,y,r*.5,r*.4,.09,10)]).map(o=>[...o,o[0]]),tone('#7d8a85',glow?1.3:1),.15);
  // Mammoths: a high head, a sloping back, shaggy sides and curved tusks.
  const body=[[0,0],[-.1,1.1],[-.05,1.9],[.45,2.55],[1.2,2.95],[1.85,2.85],[2.15,3.3],[2.65,3.55],[3.1,3.25],[3.35,2.5],[3.45,1.5],[3.4,.7],[3.6,.32],[3.45,.1],[3.12,.4],[3.02,1.25],[2.75,1.55],[2.5,1.1],[2.48,0],[1.9,0],[1.82,.8],[.75,.8],[.68,0]];
  const mammoth=(x,y,k,flip,z=0,trunkUp)=>{const pts=trunkUp?[...body.slice(0,9),[3.35,2.7],[3.9,2.9],[4.5,3.5],[4.75,4.3],[4.5,4.4],[4.2,3.75],[3.7,3.1],[3.1,2.3],[2.75,1.75],...body.slice(17)]:body,d=1.15*k,p=(u,v,o=d)=>[x+u*k*flip,y+o+.05,z+v*k],tusk=o=>line([[2.85,1.95],[3.35,1.35],[4,1.15],[4.55,1.45],[4.7,1.95]].map(([u,v])=>p(u,v,o)),tone('#e9e1c9',glow?1.25:1),.24*k);
   return (z<0?'':paint([[x,y+d,.05],[x+3.6*k*flip,y+d,.05],[x+3.6*k*flip+1.6*k,y-.6,.05],[x+1.4*k,y-.6,.05]],shadow))+tusk(.1)+figure(pts,x,y,'#8a6a50',{size:k,depth:d,flip,z})+panes([[[2.15,2.75],[2.5,2.85],[2.6,2.2],[2.35,1.75],[2.1,2.1]].map(([u,v])=>p(u,v))],tone('#74573f'))+lines([[.2,1.9,.95],[.65,2.2,.95],[1.1,2.4,1],[1.55,2.3,1],[1.95,2.1,1.1]].map(([u,a,b])=>[p(u,a),p(u-.08,b)]),tone('#74573f'),.17*k)+tusk(d+.1)+line([p(2.85,2.72),p(2.87,2.72)],tone('#2b2420'),.2*k)};
  // The mother is held in the tar; the lake covers her legs.
  const stuck=mammoth(23.6,29.4,1.7,-1,-1.5,true);
  art+=stuck+paint(oval(21,32.4,5,1.75,.1,24),tone('#2f3634',glow?1.25:1));
  // The fence around it.
  const post=lake(1.07).filter((_,i)=>i%2===0),near=post.filter(p=>p[1]>34);
  art+=lines(near.map(([x,y])=>[[x,y,0],[x,y,1.3]]),tone('#4d5a52'),.16)+[near.filter(p=>p[1]>30)].map(l=>{const w=[...l].sort((a,b)=>a[0]-b[0]).filter(p=>p[1]>34);return lines([w.map(([x,y])=>[x,y,1.25]),w.map(([x,y])=>[x,y,.7])],tone('#4d5a52'),.13)}).join('');
  const far=grove([[3,5,.95],[9,3,.9],[15,6,1],[20.6,3.2,.9],[25,12,.85]],tone,'#5f8f4c');
  return far+art+grove([[4.4,20.6,.85]],tone,'#5f8f4c')+mammoth(49.4,30,1.35,-1)+mammoth(54.4,33.6,.75,-1)+palms([[2.6,38,.85],[12,18.6,.8]],tone)+people([[8,41.4,'#a4574a'],[15,41,'#4f7286'],[16.4,41.4,'#c79a48'],[27,41.2,'#d9d4c8'],[36,41.4,'#8d6a9a'],[37.4,41,'#5f7d63'],[20,16.6,'#a4574a'],[42,27,'#4f7286']],tone,glow)+form([...cab(11,43,'#d9d4c8'),...cab(39,43,'#a4574a')]);
 }},
 // UCLA: Royce Hall with its two towers of brick, the lawn and the fountain.
 ucla:{lot:[62,48],ground:'#7fa05c',scale:1.4,draw({form,tone,glow}){
  const pi=Math.PI,dark=glow?'#ffd98a':tone('#4d5f66'),brick='#bd8064',brick2='#b3765b',cream='#e6d8bd',tile='#a8644c',y1=10,yf=22;
  // The square in front, and paths that cross the lawns.
  let art=paint(slab(3,yf,56,7,.03),tone('#cfb9a0'))+lines(Array.from({length:18},(_,i)=>[[5+i*3.1,yf,.04],[5+i*3.1,yf+7,.04]]),tone('#c0a88e'),.1)+paint([[27,yf+7,.03],[35,yf+7,.03],[35,48,.03],[27,48,.03]],tone('#cfb9a0'))+paint([[3,yf+7,.03],[6,yf+7,.03],[27,42,.03],[27,45,.03]],tone('#cfc2a8'))+paint([[59,yf+7,.03],[56,yf+7,.03],[35,42,.03],[35,45,.03]],tone('#cfc2a8'));
  art+=grove([[4,4.6,.95],[11,3,.9],[19,4.6,.9],[44,4,.9],[51,3,.95],[58,5,.9]],tone,'#5f8f4c');
  const band=(x,y,w,d,z,c=cream,k=.26)=>line([[x,y+d+.04,z],[x+w+.04,y+d+.04,z],[x+w+.04,y,z]],tone(c),k);
  // Long wings with an arcade below and arched windows above.
  const wing=(x,w,d,h)=>{const y=yf-d;return panes([shade(x+w,y,d,h,62)],shadow)+form(cube(x,y,w,d,0,h,brick))+form(pitched(flat,x-.4,yf+.4,w+.8,d+.8,h,2.2,tile,brick2))+band(x,y,w,d,.5)+band(x,y,w,d,h*.52)+band(x,y,w,d,h-.25,cream,.34)+panes([...Array.from({length:Math.round(w/1.9)},(_,i)=>arch(front(yf+.05),x+.5+i*(w-.6)/Math.round(w/1.9),.3,1.15,h*.42)),...Array.from({length:Math.round(w/2.6)},(_,i)=>arch(front(yf+.05),x+.8+i*(w-.6)/Math.round(w/2.6),h*.58,1.1,h*.3)),...Array.from({length:Math.round(d/2.4)},(_,i)=>arch(right(x+w+.05),y+.7+i*(d-.6)/Math.round(d/2.4),h*.58,1,h*.3)),...Array.from({length:Math.round(d/2.4)},(_,i)=>arch(right(x+w+.05),y+.7+i*(d-.6)/Math.round(d/2.4),.5,1,h*.38))],dark)};
  art+=wing(5,15,10,7.6);
  // The middle hall between the towers, its gable to the front.
  art+=form(cube(22,y1-4,18,16,0,9.6,brick))+form(pitched(flat,21.6,yf+.4,18.8,16.8,9.6,3,tile,brick,{across:true}));
  const hall=front(yf+.05);
  art+=line([[21.6,yf+.42,9.7],[31,yf+.42,12.7],[40.4,yf+.42,9.7]],tone(cream),.34)+lines([[[22,yf+.05,4.7],[40,yf+.05,4.7]],[[22,yf+.05,9.4],[40,yf+.05,9.4]]],tone(cream),.3);
  const three=(z,h)=>[25.9,29.5,33.1].map(x=>arch(hall,x,z,2.6,h)),frame3=(z,h)=>lines([25.9,29.5,33.1].map(x=>arch(hall,x-.1,z,2.8,h+.1).slice(1)),tone(cream),.36);
  art+=panes(three(.1,4.1),glow?'#e9c07c':tone('#5a4a42'))+frame3(.1,4.1)+panes(three(5.2,3.8),dark)+frame3(5.2,3.8)+lines([25.9,29.5,33.1].flatMap(x=>[[[x+1.3,yf+.06,5.2],[x+1.3,yf+.06,8.8]],[[x,yf+.06,6.5],[x+2.6,yf+.06,6.5]]]),tone(cream),.13)+panes([Array.from({length:14},(_,i)=>[31+.7*Math.cos(i*pi/7),yf+.44,10.9+.7*Math.sin(i*pi/7)])],dark);
  // The towers: striped corners, pairs of windows, an open belfry.
  const tower=x=>{const w=5.2,y=yf+.8-w,h=17.4;let t=panes([slab(x+w,yf,3,.8,.05)],shadow)+form(cube(x,y,w,w,0,h,brick));
   t+=lines(Array.from({length:14},(_,i)=>[[x,y+w+.04,1+i*.86],[x+w+.04,y+w+.04,1+i*.86],[x+w+.04,y,1+i*.86]]),tone('#cc9a7c'),.13)+band(x,y,w,w,.5)+band(x,y,w,w,5)+band(x,y,w,w,12.8,cream,.34);
   t+=panes([...[1,2.9].flatMap(a=>[patch(front(y+w+.05),x+a,2,.9,1.8),patch(front(y+w+.05),x+a,6.4,.9,1.8),patch(front(y+w+.05),x+a,9.8,.9,1.8)]),...[1,2.9].map(a=>patch(right(x+w+.05),y+a,9.8,.9,1.8)),...[.55,2.05,3.55].map(a=>arch(front(y+w+.05),x+a,13.4,1.15,3)),...[.55,2.05,3.55].map(a=>arch(right(x+w+.05),y+a,13.4,1.15,3))],dark);
   return t+form(cube(x-.3,y-.3,w+.6,w+.6,h,.5,cream))+form(pitched(flat,x-.2,y+w+.2,w+.4,w+.4,h+.5,1.5,tile,tile,{hip:w/2+.18}))};
  art+=tower(17)+wing(43,14,10,7.6)+tower(39.8);
  // Steps up to the doors.
  art+=form([...cube(24.6,yf,12.8,2.4,0,.3,'#d9c7ac'),...cube(25.2,yf,11.6,1.5,.3,.3,'#e0d0b6')]);
  // The fountain in the walk, with a low rim and jets of water.
  const fx=31,fy=37.4;
  art+=paint(oval(fx+.6,fy-.2,4.6,3.6,.04,24),shadow)+form([...ring(fx,fy,[4.3,3.5],0,[4.3,3.5],.6,'#c9a88c',{n:24}),disc(fx,fy,4.3,3.5,.6,'#d9bfa4',24),disc(fx,fy,3.7,2.95,.62,glow?'!#7fb0bb':'#6f9fa8',24)])+lines(Array.from({length:10},(_,i)=>{const a=i*pi/5;return [0,.35,.7,1].map(t=>[fx+2.9*Math.cos(a)*(1-t*.62),fy+2.3*Math.sin(a)*(1-t*.62),.65+1.5*Math.sin(t*pi*.8)])}),glow?'#dcebec':tone('#dfeaea'),.13)+line([[fx,fy,.7],[fx,fy,3]],glow?'#eef5f4':tone('#eef4f3'),.42);
  // Students on the lawns, trees and lamps.
  art+=people([[13,25.4,'#a4574a'],[20,26.6,'#4f7ba0'],[21.4,26.9,'#d9b04a'],[28.6,25.6,'#4f7ba0'],[34,27.4,'#c79a48'],[41,25.6,'#5f7d63'],[49,26.4,'#4f7ba0'],[33.6,43.4,'#a4574a'],[29,44.6,'#4f7ba0'],[13,33.6,'#d9b04a'],[47,34,'#8d6a9a'],[48.6,34.4,'#4f7ba0'],[24,33,'#d9d4c8']],tone,glow);
  // Two banners in blue and gold.
  art+=[[23.4,30.4,'#4f7ba0'],[38.6,30.4,'#d0a544']].map(([x,y,c])=>line([[x,y,0],[x,y,4.6]],tone('#4d5a5c'),.22)+paint([[x+.15,y,1.8],[x+1.4,y,1.8],[x+1.4,y,4.4],[x+.15,y,4.4]],tone(c,glow?1.3:1))).join('');
  return art+grove([[5,33,1],[9,39.6,.95],[3.6,44,.85],[15.4,44.4,.9],[57,33,1],[53,39.6,.95],[58.6,44,.85],[46.6,44.4,.9],[2.2,20,.8],[60,19,.8]],tone,'#5f8f4c')+lamps([[25.8,34],[36.2,34],[25.8,46],[36.2,46]],tone,glow);
 }},
};
});
