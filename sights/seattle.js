// The places of Seattle.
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
// Dark firs with drooping branches, as they grow around the sound.
const firs=(list,tone,color='#3f6f55')=>panes(list.map(([x,y,s=1])=>oval(x+.9*s,y-.35*s,1.35*s,.95*s,.02,9)),shadow)+inOrder(list).map(([x,y,s=1,z=0])=>{
 const at=flatly(x,y,z,s),tier=(b,w,h,c)=>paint([[0,b+h],[w*.42,b+h*.42],[w,b-.05],[w*.55,b+.14],[w*.3,b-.16],[-w*.2,b+.05],[-w*.5,b-.14],[-w,b+.06],[-w*.4,b+h*.45]].map(at),tone(color,c))+paint([[0,b+h],[w*.42,b+h*.42],[w,b-.05],[w*.55,b+.14],[w*.3,b-.16],[.05,b+.3]].map(at),tone(color,c*.74));
 return line([[x,y,z],[x,y,z+1.2*s]],tone('#6d5540'),.34*s)+tier(.75,1.3,1.75,.86)+tier(1.75,1.05,1.65,.98)+tier(2.75,.78,1.5,1.1)+tier(3.7,.5,1.35,1.22)}).join('');
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel, along the front, and a dome in rows.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(Math.PI*i/n),z+h*Math.sin(Math.PI*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
// A flag that waves to the right of its pole.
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
 // The Space Needle: three pairs of white legs, a dark core with an elevator
 // and the wide saucer. The glass garden and the monorail stand at its foot.
 needle:{lot:[40,34],ground:'#7b8a72',scale:1.45,draw({form,tone,glow,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,white=glow?'#dfe4e0':'#e4e5df',cx=19,cy=14;
  let art=paint(slab(0,28.6,40,5.4),tone('#66696c'))+lines([[[1,31.3,.04],[39,31.3,.04]]],tone('#d9c58a'),.14)+paint(slab(0,27.4,40,1.2),tone('#c2b9a6'))+panes([bend([[8,14],[11,6],[19,3.6],[27,6],[30,14],[27,22],[19,25],[11,22]],.03)],tone('#bdb6a4'))+panes([bend([[10,14],[12.6,7.8],[19,5.8],[25.4,7.8],[28,14],[25.4,20.4],[19,22.8],[12.6,20.4]],.04)],tone('#a9a390'));
  art+=paint([[21,16,.05],[35,10,.05],[34.6,9.2,.05],[34.7,8.2,.05],[21,12,.05]],shadow)+paint([[34.7,8.2,.05],[34.6,9.2,.05],[35,10,.05],...Array.from({length:12},(_,i)=>{const q=2.5-i*.43;return [37+2.5*Math.cos(q),8.6+1.8*Math.sin(q),.05]})],shadow);
  art+=firs([[3.4,4.4,1.25],[7.4,9,1.05],[34.6,4,1.2]],tone);
  // How far out the legs stand at a height: wide, a narrow waist, and wide again.
  const r=z=>z<21?1.75+5.4*(1-z/21)**1.75:1.75+1.5*((z-21)/11)**1.7,half=z=>z<21?.62+.5*(1-z/21):.62+.26*(z-21)/11,top=32,n=18,zs=Array.from({length:n+1},(_,i)=>top*i/n);
  const spot=(a,s,z,k=0)=>[cx+(r(z)+k)*Math.cos(a)-s*half(z)*Math.sin(a),cy+(r(z)+k)*Math.sin(a)+s*half(z)*Math.cos(a),z];
  // One leg: two beams with a gap and steps between them, and their inner sides.
  const leg=a=>{const out=[Math.cos(a),Math.sin(a),.1],side=[-Math.sin(a),Math.cos(a),0],strip=(s,t,k,c,o)=>zs.slice(1).map((z,i)=>[[spot(a,s,zs[i],k[0]),spot(a,t,zs[i],k[1]),spot(a,t,z,k[1]),spot(a,s,z,k[0])],c,o]);
   return form([...strip(1,1,[-.75,0],glow?'!#a9b3b3':white,side),...strip(-1,-1,[-.75,0],glow?'!#a9b3b3':white,side.map(v=>-v)),...strip(-1,1,[-.02,-.02],glow?'!#59646a':'#8b9698',out),...strip(-1,-.34,[0,0],glow?'!'+white:white,out),...strip(.34,1,[0,0],glow?'!'+white:white,out)])+
    lines(Array.from({length:15},(_,i)=>{const z=2+i*2;return [spot(a,-.36,z,.02),spot(a,.36,z,.02)]}),glow?'#b9c3c3':tone('#c9cdc9'),.3)};
  const legs=[1.2-1.047,1.2+1.047,1.2+pi];
  art+=form(legs.flatMap(a=>{const [x,y]=spot(a,0,0,-.4);return cube(x-1.5,y-1.5,3,3,0,.5,'#c3beb0')}));
  // The round hall at the foot, with glass all around.
  art+=leg(legs[2])+form([...ring(cx,cy,[4.9,4.9],0,[4.9,4.9],2.5,i=>glow?i%2?'!#ffdc98':'!#ecc47e':i%2?'#5b7680':'#6b8791',{n:28}),...ring(cx,cy,[5.2,5.2],2.5,[5.2,5.2],3,white,{n:28}),disc(cx,cy,5.2,5.2,3,'#b9bcb5',28)]);
  // The core and the golden elevator.
  const core=1.02;
  art+=form(ring(cx,cy,[core,core],3,[core,core],32,glow?'!#5d6a70':'#6d797d',{n:14}))+lines(Array.from({length:19},(_,i)=>{const z=3.8+i*1.5;return [-.55,.15,.85,1.55,2.25].map(a=>[cx+(core+.02)*Math.cos(a),cy+(core+.02)*Math.sin(a),z])}),glow?'#87949a':tone('#939da0'),.12)+lines([.2,.75,1.3,1.85].map(a=>[[cx+(core+.02)*Math.cos(a),cy+(core+.02)*Math.sin(a),3],[cx+(core+.02)*Math.cos(a),cy+(core+.02)*Math.sin(a),32]]),glow?'#87949a':tone('#939da0'),.12);
  // The hall a sixth of the way up: a white bowl with windows under a flat roof.
  const deck=(k,z)=>legs.flatMap(a=>[-.4,.4].map(q=>[cx+(r(7)+k)*Math.cos(a+q),cy+(r(7)+k)*Math.sin(a+q),z])),between=(a,b,c,f=1)=>a.map((p,i)=>{const j=(i+1)%a.length;return [[p,a[j],b[j],b[i]],c,[(p[0]+a[j][0])/2-cx,(p[1]+a[j][1])/2-cy,f]]});
  const low=deck(-2.2,5.7),mid=deck(.1,7),high=deck(.1,8.1),roof=deck(.35,8.1),lid=deck(.35,8.5);
  art+=form([...between(low,mid,white,-.4),...between(mid,high,glow?'!#ffdc98':'#4d626c',.01),...between(roof,lid,white,.01),[lid,'#c9ccc5',up]]);
  art+='<g class="lift'+(open?' runs':'')+'">'+line([[cx+.75,cy+.95,9.4],[cx+.75,cy+.95,10.5]],on('#d8a94e',1.05),.95)+line([[cx+.75,cy+1,9.8],[cx+.75,cy+1,10.1]],glow?'#fff0c8':tone('#5a6a70'),.6)+'</g>';
  art+=leg(legs[0])+leg(legs[1]);
  // The saucer: ribs below, the thin halo, two rows of glass and the cone.
  const drum=(a,za,b,zb,c,m=30)=>ring(cx,cy,[a,a],za,[b,b],zb,c,{n:m}),glassy=i=>glow?i%2?'!#ffdc98':'!#ecc47e':i%2?'#3d525b':'#4d646e';
  art+=form(drum(2.6,31.2,5.6,33.6,glow?'!#8c9797':'#b9beba'))+lines(Array.from({length:14},(_,i)=>{const a=-.8+i*.28;return [[cx+2.62*Math.cos(a),cy+2.62*Math.sin(a),31.2],[cx+5.7*Math.cos(a),cy+5.7*Math.sin(a),33.6]]}),glow?'#c3cbc9':tone('#8f9896'),.16);
  art+=form([...drum(6.3,33.6,6.3,34,glow?'!#f3f3ea':white,36),disc(cx,cy,6.3,6.3,34,'#d3d6d0',36)])+lines([Array.from({length:37},(_,i)=>[cx+5.8*Math.cos(i*pi/18),cy+5.8*Math.sin(i*pi/18),34.02])],tone('#aab0ad'),.12);
  art+=form(drum(4.9,34,5.1,35.1,glassy))+form([...drum(5.3,35.1,5.3,35.5,white),disc(cx,cy,5.3,5.3,35.5,'#c4c8c2',30)]);
  const fence=(from,n)=>lines([Array.from({length:n+1},(_,i)=>{const a=from+i*pi/n;return [cx+5.75*Math.cos(a),cy+5.75*Math.sin(a),37]}),...Array.from({length:n/2+1},(_,i)=>{const a=from+i*2*pi/n;return [[cx+5.3*Math.cos(a),cy+5.3*Math.sin(a),35.5],[cx+5.75*Math.cos(a),cy+5.75*Math.sin(a),37]]})],on('#dfe6e4'),.11);
  art+=fence(-.56-pi,24)+form(drum(3.6,35.5,3.5,36.4,glassy,24))+form([...drum(3.9,36.4,1.5,37.6,glow?'!#d3d6d0':white,24),...drum(1.5,37.6,1.1,38.6,'#d3d6d0',18),disc(cx,cy,1.1,1.1,38.6,'#c4c8c2',18)])+lines(Array.from({length:12},(_,i)=>{const a=-.9+i*.33;return [[cx+3.9*Math.cos(a),cy+3.9*Math.sin(a),36.42],[cx+1.5*Math.cos(a),cy+1.5*Math.sin(a),37.62]]}),tone('#b3b9b5'),.12);
  // People at the slanted glass of the deck.
  art+=people([[cx+4,cy+1.6,'#a4574a',35.5],[cx+2.4,cy+3.7,'#4f7286',35.5],[cx+.2,cy+4.5,'#c79a48',35.5],[cx-2.2,cy+4,'#5f7d63',35.5]],tone,glow);
  art+=fence(-.56,24);
  art+=line([[cx,cy,38.6],[cx,cy,43]],on('#dfe2dc'),.42)+line([[cx,cy,43],[cx,cy,46]],on('#cfd3cd'),.2)+line([[cx,cy,46],[cx,cy,46.05]],on('#d5604e'),.6);
  // The glass garden: a clear hall with a garland of red and gold.
  const gx=2.4,gy=18.6,bow=(x,k=0)=>Array.from({length:9},(_,i)=>[x,gy+2.7-2.7*Math.cos(pi*i/8),1.6+2.5*Math.sin(pi*i/8)+k]);
  art+=panes([shade(gx+7.4,gy,5.4,3.6,12)],shadow)+panes([[[gx,gy+5.4,0],[gx+7.4,gy+5.4,0],[gx+7.4,gy+5.4,1.6],...bow(gx+7.4).slice(2,6).reverse(),...bow(gx).slice(2,6).reverse()]],glow?'#b98d5a':tone('#6f8f8d'))+form(vault(gx,gy,7.4,5.4,1.6,2.5,glow?'!#a9855c':'#86a5a1',8))+paint([[gx+7.4,gy,0],[gx+7.4,gy+5.4,0],...bow(gx+7.4).reverse()],glow?'#9a7850':tone('#6b8987'));
  art+=panes([[.8,1.9,.8],[2,2.6,.95],[3.4,2.2,.8],[4.6,2.8,1],[5.9,2.3,.8]].map(([u,v,q])=>oval(gx+u,gy+5.45-v*.2,q*.8,q*.5,2.1+v*.22,9)),on('#c9623f'))+panes([[1.4,.5],[2.8,.6],[4,.5],[5.3,.6]].map(([u,q])=>oval(gx+u,gy+5.2,q,q*.6,2.8,8)),on('#d9a04a'))+lines([...Array.from({length:6},(_,i)=>[[gx+i*1.48,gy+5.43,0],...bow(gx+i*1.48).slice(3).reverse().slice(0,6)]),[[gx,gy+5.44,1.6],[gx+7.4,gy+5.44,1.6],[gx+7.42,gy,1.6]]],tone('#d3dad6',glow?1.4:1),.16);
  // Tall reeds and round flowers of glass outside.
  art+=lines([[11.2,22.6,3.4],[11.9,23.2,2.8],[12.4,22.2,3.8],[13.1,23,3]].map(([x,y,h])=>[[x,y,0],[x+.3,y-.2,h]]),on('#8a5a9a'),.22)+panes([[10.6,24.6],[13.4,24.9]].map(([x,y])=>oval(x,y,.8,.6,.7,9)),on('#4f8a99'))+panes([[12,25.3]].map(([x,y])=>oval(x,y,.9,.65,.8,9)),on('#d08a45'));
  art+=grove([[8.4,14.6,.75],[30.8,21.6,.75],[36.8,20.8,.8]],tone,'#6f9a58')+firs([[36.8,14.4,1.05],[32.8,17.8,1]],tone)+people([[15,24.2,'#a4574a'],[22.6,23.8,'#4f7286'],[27.6,23.4,'#d9d4c8']],tone,glow);
  // The monorail on its concrete beam, over the street.
  const by=25.6,bz=4.6;
  art+=panes([[[0,by+.6,.05],[40,by+.6,.05],[40,by-.6,.05],[0,by-.6,.05]].map(([x,y,z])=>[x+(x?0:0),y-1.2,z])],shadow)+form([5,17,29].flatMap(x=>[...cube(x-.4,by-.5,.9,1,0,bz-.9,'#b7b3a8'),...cube(x-1.1,by-.7,2.3,1.5,bz-.9,.4,'#c6c2b6')]))+form(cube(0,by-.45,40,1,bz-.5,.9,'#c9c5b9','#d6d2c6'));
  const tx=14.6,tw=17,carz=bz+.2;
  art+=form([...prism([[tx+.9,by-.95],[tx+tw-.9,by-.95],[tx+tw,by-.4],[tx+tw,by+.7],[tx+tw-.9,by+1.05],[tx+.9,by+1.05],[tx,by+.7],[tx,by-.4]],carz,.9,'#a9473d'),...prism([[tx+.9,by-.95],[tx+tw-.9,by-.95],[tx+tw,by-.4],[tx+tw,by+.7],[tx+tw-.9,by+1.05],[tx+.9,by+1.05],[tx,by+.7],[tx,by-.4]],carz+.9,1,glow?'!#ffdc98':'#4d646e'),...prism([[tx+1.2,by-.85],[tx+tw-1.2,by-.85],[tx+tw-.5,by-.4],[tx+tw-.5,by+.6],[tx+tw-1.2,by+.95],[tx+1.2,by+.95],[tx+.5,by+.6],[tx+.5,by-.4]],carz+1.9,.5,'#dfe0da')])+lines(Array.from({length:9},(_,i)=>[[tx+1.6+i*1.72,by+1.08,carz+.95],[tx+1.6+i*1.72,by+1.08,carz+1.85]]),tone('#a9473d',glow?1.3:1),.3)+line([[tx+.9,by+1.09,carz+.45],[tx+tw-.9,by+1.09,carz+.45]],tone('#e6e2d6',glow?1.3:1),.2);
  return art+people([[6,27.8,'#c79a48'],[20,28,'#5f7d63'],[33.6,28,'#a4574a']],tone,glow)+lamps([[10,28],[25,28],[38,28]],tone,glow)+form([...cab(5,29.4,'#4f7286'),...cab(22,32,'#d9d4c8'),...cab(33,29.4,'#a4574a')]);
 }},
 // Pike Place Market: the red letters and the clock over the arcade, stalls
 // under the long roof, old brick houses and the bronze pig.
 pikeplace:{lot:[50,40],ground:'#a08f80',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d5f66'),neon=glow?'#f0604c':tone('#c2402f'),iron=tone('#3c4548',glow?1.4:1);
  // The brick street with its darker rows, and the bay behind the market.
  let art=paint(slab(0,0,50,5),tone('#3a6272'))+crests([[3,2],[14,3.4,3],[25,1.8],[36,3,3],[45,2]],tone('#6b939d'))+line([[0,5.1,.05],[50,5.1,.05]],tone('#b3a892'),.5)+paint(slab(0,25,50,15),tone('#99705f'))+lines(Array.from({length:9},(_,i)=>[[0,26.2+i*1.7,.04],[50,26.2+i*1.7,.04]]),tone('#8a6252'),.14)+lines(Array.from({length:26},(_,i)=>[[1+i*1.95,25,.04],[1+i*1.95,40,.04]]),tone('#8a6252'),.08);
  art+=panes([[36.6,28],[38.6,28],[40.6,28],[42.6,28],[44.6,28]].map(([x,y])=>slab(x,y,1.1,9.4,.05)),tone('#d2cabb'));
  // A house of brick or plaster with rows of windows and a cornice.
  const house=(x,y,w,d,h,c,{rows=3,trim='#ddd2bd',arched=false,cols=Math.round(w/1.5),side=Math.round(d/1.6)}={})=>{
   const f=front(y+d+.03),r=right(x+w+.03),each=(h-3.7)/rows,cell=(put,a,wide,n)=>Array.from({length:n*rows},(_,i)=>{const c=i%n,k=(i-c)/n,ww=wide/n;return (arched&&k===rows-1?arch:patch)(put,a+(c+.24)*ww,3.4+k*each,ww*.52,each*.68)});
   return panes([shade(x+w,y,d,h,50)],shadow)+form([...cube(x,y,w,d,0,h,c,'#8f8b82'),...cube(x-.2,y-.2,w+.4,d+.4,h-.5,.6,trim,'#a19c90')])+glaze(x,y,w,d,.3,2.2,dark,{fill:.84,tall:.95})+panes([...cell(f,x+.3,w-.6,cols),...cell(r,y+.3,d-.6,side)],dark)+line([[x,y+d+.04,2.95],[x+w+.04,y+d+.04,2.95],[x+w+.04,y,2.95]],tone(trim),.34)};
  art+=house(1.6,6.4,12,6,8,'#c9a882')+house(35.2,6.4,13,6.4,10.4,'#9c5a47',{arched:true})+form([...cube(38,8,2.4,2,11,1,'#a7a59c'),...cube(5,8,2,1.8,8.1,.9,'#a7a59c')]);
  // The long market hall: open stalls under a roof on green columns.
  const y0=12.6,d=9.4,yf=y0+d,x0=2,w=31,h=4.6;
  art+=panes([shade(x0+w,y0,d,h,50)],shadow)+form(cube(x0,y0,w,d,0,h,'#8d8a78','#7d8079'))+paint(slab(x0+.3,yf+.02,w-.6,0,.02),'none')+paint([[x0+.3,yf+.04,.1],[x0+w-.3,yf+.04,.1],[x0+w-.3,yf+.04,3.5],[x0+.3,yf+.04,3.5]],glow?'#c98f4a':tone('#4a4038'));
  if(glow)art+=lines([Array.from({length:21},(_,i)=>[x0+1+i*1.45,yf+.06,3.2])].flatMap(l=>l.map(([x,y,z])=>[[x,y,z],[x+.01,y,z]])),'#fff0c2',.5);
  art+=form([[[[x0+.4,y0+.4,h+.02],[x0+w-.4,y0+.4,h+.02],[x0+w-1.6,y0+d/2,h+1.5],[x0+1.6,y0+d/2,h+1.5]],'#77857d',[0,-1,1]],[[[x0+.4,yf-.4,h+.02],[x0+w-.4,yf-.4,h+.02],[x0+w-1.6,y0+d/2,h+1.5],[x0+1.6,y0+d/2,h+1.5]],'#6f7f77',[0,1,2]],[[[x0+w-.4,y0+.4,h+.02],[x0+w-.4,yf-.4,h+.02],[x0+w-1.6,y0+d/2,h+1.5]],'#6f7f77',[1,0,1]]])+lines(Array.from({length:15},(_,i)=>[[x0+2+i*1.95,yf-.42,h+.05],[x0+2.1+i*1.93,y0+d/2,h+1.5]]),tone('#5f6f67'),.12);
  // Crates of fruit, flowers and fish along the front.
  const crates=['#b5483a','#d29a3e','#6f9a4e','#c98a9c','#8a5a78','#d8c05e','#a8b8bc','#b5483a','#6f9a4e','#d29a3e','#a8b8bc','#c98a9c','#6f9a4e','#b5483a','#d8c05e'];
  for(const [i,c] of crates.entries()){const x=x0+.9+i*1.98;art+=form([...cube(x,yf-.2,1.6,1.7,0,.95,'#8a6a4a'),[[[x+.1,yf-.1,1.45],[x+1.5,yf-.1,1.45],[x+1.5,yf+1.4,1],[x+.1,yf+1.4,1]],glow?'!'+c:c,[0,.4,1]]])+lines([0,1,2].map(k=>[[x+.4+k*.4,yf+.1,1.45],[x+.4+k*.4,yf+1.2,1.1]]),tone('#f0e6cf',glow?1.3:.9),.09)}
  art+=people([[6,yf+.5,'#d9d4c8',.4],[15.8,yf+.5,'#c79a48',.4],[23.8,yf+.5,'#d9d4c8',.4]].map(p=>p),tone,glow);
  // The roof over the walk, striped at its edge, and the columns.
  art+=form([[[[x0-.4,yf,4.3],[x0+w+.4,yf,4.3],[x0+w+.4,yf+2.6,3.6],[x0-.4,yf+2.6,3.6]],'#4f7d68',[0,.3,1]],[[[x0-.4,yf+2.6,3.6],[x0+w+.4,yf+2.6,3.6],[x0+w+.4,yf+2.6,3.1],[x0-.4,yf+2.6,3.1]],'#3f6a57',[0,1,0]],[[[x0+w+.4,yf,4.3],[x0+w+.4,yf+2.6,3.6],[x0+w+.4,yf+2.6,3.1],[x0+w+.4,yf,3.8]],'#3f6a57',[1,0,0]]])+lines(Array.from({length:17},(_,i)=>[[x0+i*1.94,yf+.1,4.3],[x0+i*1.94,yf+2.58,3.62]]),tone('#6d9a84'),.13)+lines(Array.from({length:9},(_,i)=>[[x0+.1+i*3.85,yf+2.4,0],[x0+.1+i*3.85,yf+2.4,3.3]]),tone('#3f6a57',1.1),.36);
  // The corner hall to the right, with its own awnings.
  art+=form([...cube(33,13.6,14.4,8.4,0,5.4,'#c2a283','#8f8b82'),...cube(32.8,13.4,14.8,8.8,5.4,.6,'#ddd2bd','#a19c90')])+glaze(33,13.6,14.4,8.4,.3,2.6,dark,{fill:.86,tall:.96})+panes(grid(front(22.03),33.4,3.5,13.6,1.6,9,1,.62,.86),dark)+form([[33.6,'#a9473d'],[38.3,'#4f7286'],[43,'#c79a48']].map(([x,c])=>[[[x,22.05,3.3],[x+3.9,22.05,3.3],[x+3.9,23.3,2.6],[x,23.3,2.6]],c,[0,.6,1]]));
  // The scaffold with the letters and the clock over the corner.
  const sx=13,sy=20.6,wide=19,z0=4.6;
  art+=lines([0,1,2,3,4,5].map(i=>[[sx+i*wide/5,sy,z0],[sx+i*wide/5,sy,17.2]]).concat([6.2,10,13.8,17.2].map(z=>[[sx,sy,z],[sx+wide,sy,z]]),[0,2,4].map(i=>[[sx+i*wide/5,sy-2.6,z0+.8],[sx+i*wide/5,sy,12.6]])),iron,.24)+lines([0,1,2,3,4].flatMap(i=>[[[sx+i*wide/5,sy,z0],[sx+(i+1)*wide/5,sy,6.2]]]),iron,.14);
  const say=(text,x,z,u)=>(glow?onSign(text,x,sy+.2,z,u,1.28,'#f0604c55',1.15):'')+onSign(text,x,sy+.18,z,u,1.28,tone('#5f1f1a',glow?1.4:1),.74)+onSign(text,x,sy+.24,z,u,1.28,neon,.46);
  art+=say('PUBLIC',sx+.7,14.3,1.3)+say('MARKET',sx+.7,10.5,1.3)+say('CENTER',sx+.7,6.7,1.3);
  const ck=(k,q)=>[sx+15.5+k*Math.cos(q),sy+.3,12.1+k*Math.sin(q)],face=k=>Array.from({length:22},(_,i)=>ck(k,i*Math.PI/11));
  art+=paint(face(2.5),neon)+paint(face(2.1),glow?'#fff3d2':tone('#eeeadd'))+lines(Array.from({length:12},(_,i)=>[ck(1.7,i*Math.PI/6),ck(1.95,i*Math.PI/6)]).concat([[ck(0,0),ck(1.5,1.2)],[ck(0,0),ck(1,2.6)]]),'#2f3436',.2);
  // A long sign on the edge of the walk's roof.
  art+=form(cube(18.4,yf+2.62,13.2,.25,3.7,1.4,'#e3dcc8'))+onSign('FARMERS MARKET',18.9,yf+2.9,3.98,.6,.42,on('#b5483a'),.24);
  // The pig stands by the entrance; the street fills with people.
  const px=31.4,py=27,pig=tone('#b08d4a',glow?1.35:1),deep=tone('#8a6c36',glow?1.35:1);
  art+=panes([oval(px+1.5,py-.3,1.6,.7,.06,12)],shadow)+lines([[-.7,.1],[.75,.1],[-.7,.65],[.75,.65]].map(([a,b])=>[[px+a,py+b,0],[px+a,py+b,.7]]),deep,.38)+line([[px-.7,py+.35,1.25],[px+.7,py+.35,1.25]],pig,1.35)+line([[px-.55,py+.3,1.6],[px+.5,py+.3,1.6]],tone('#c9a864',glow?1.35:1),.4)+line([[px+1.25,py+.4,1.35],[px+1.55,py+.45,1.25]],pig,.85)+line([[px+1.95,py+.5,1.15],[px+2,py+.5,1.15]],deep,.5)+line([[px+1,py+.7,2],[px+1.15,py+.7,1.75]],deep,.32);
  const cart=(x,y,c)=>form([...cube(x,y,2.6,1.6,.5,.9,'#8a6a4a'),...cube(x+.1,y+.1,2.4,1.4,1.4,.35,c)])+lines([[[x+.2,y+1.5,1.4],[x+.2,y+1.5,3.4]],[[x+2.4,y+1.5,1.4],[x+2.4,y+1.5,3.4]]],tone('#6d5540'),.14)+form([[[[x-.3,y+1.9,3],[x+2.9,y+1.9,3],[x+2.6,y+.6,3.7],[x,y+.6,3.7]],c,[0,1,1]]]);
  const van=(x,y,c)=>form([...cube(x,y,3.6,1.7,.35,1.9,c),...cube(x+3.6,y+.05,1.1,1.6,.35,1.2,c),...cube(x+3.6,y+.15,.75,1.4,1.55,.6,'#33454d',c)])+line([[x+.4,y+1.73,1.4],[x+3,y+1.73,1.4]],tone('#e6dfcf'),.34)+panes([oval(x+.9,y+1.75,.42,.05,.35,8),oval(x+3.7,y+1.75,.42,.05,.35,8)].map(l=>l.map(([a,b],i)=>[a,b,.4+.4*Math.sin(2*Math.PI*i/8)])),'#23292b');
  art+=cart(5,28.4,'#c98a9c')+cart(11.4,29,'#d29a3e')+van(17,33.6,'#4f7d68')+form([...cab(3.6,35.6,'#a4574a'),...cab(27.4,36,'#d9d4c8')]);
  return art+people([[4,26.6,'#4f7286'],[9.4,26.2,'#a4574a'],[10.2,26.8,'#d9d4c8'],[14.8,26.4,'#c79a48'],[15.8,30.6,'#5f7d63'],[20,26.2,'#8d6a9a'],[22,29,'#a4574a'],[23,29.4,'#4f7286'],[26,26.6,'#c79a48'],[28.8,27,'#5f7d63'],[34.6,28,'#d9d4c8'],[35.6,26,'#a4574a'],[39,31,'#4f7286'],[40.2,31.6,'#c79a48'],[43.6,34,'#8d6a9a'],[46.4,29,'#5f7d63'],[36.6,37,'#a4574a'],[24.6,38.2,'#4f7286'],[13,38,'#c79a48']],tone,glow)+lamps([[1.4,26.6],[25,31.6],[34.4,32],[47.6,25]],tone,glow,3.4)+grove([[47.8,36.6,.8]],tone,'#6f9a58');
 }},
 // The Great Wheel at the end of its pier, over the dark water of the bay.
 greatwheel:{lot:[46,38],ground:'#35606e',scale:1.45,draw({form,tone,glow,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d646d'),pi=Math.PI,cx=19,cy=14,cz=17.4,r=13.6,white='#e6e8e3',plank='#a58d70';
  let art=crests([[2,3],[12,1.8,3],[30,3],[39,6,3],[42,14],[1.4,30],[8,33.6,3],[22,35.4,3],[33,33],[41,30,3],[37.6,36.4],[14,36.6]],tone('#6b939d'));
  // The pier on its piles: planks across, a fence along the edge.
  const pile=(x,y)=>[[x,y,-.3],[x,y,1.3]],px=3,py=6,pw=36,pd=23;
  art+=panes([[[px+pw,py+pd-1,.02],[px+pw+1.4,py+pd-2,.02],[px+pw+1.4,py-.6,.02],[px+pw,py,.02]]],shadow)+panes([[[px,py+pd,.02],[px+pw,py+pd,.02],[px+pw,py+pd+.9,.02],[px,py+pd+.9,.02]]],shadow)+paint([[px,py+pd,0],[px+pw,py+pd,0],[px+pw,py+pd,1.3],[px,py+pd,1.3]],tone('#274650'))+paint([[px+pw,py,0],[px+pw,py+pd,0],[px+pw,py+pd,1.3],[px+pw,py,1.3]],tone('#213d46'));
  art+=lines([...Array.from({length:19},(_,i)=>pile(px+.3+i*1.96,py+pd)),...Array.from({length:12},(_,i)=>pile(px+pw,py+.3+i*2))],tone('#6f5a46'),.42)+form(cube(px-.2,py-.2,pw+.4,pd+.4,1.1,.5,'#8a7056',plank))+lines(Array.from({length:23},(_,i)=>[[px-.2+i*1.6,py-.2,1.62],[px-.2+i*1.6,py+pd+.2,1.62]]),tone('#94795d'),.1);
  const z=1.62;
  art+=panes([[[4,17,z],[33,17,z],[38.6,15,z],[38.6,13.6,z],[34,13.8,z],[6,15.6,z]]],shadow);
  // The red hall with its long gabled roof behind the wheel.
  art+=panes([shade(33,7,6,6,39).map(([x,y])=>[x,y,z])],shadow)+form([...cube(5,7,28,6,z,4,'#a04a3c','#5b6863'),...pitched(flat,4.6,13.3,28.8,6.6,z+4,2.4,'#66746f','#a04a3c')])+glaze(5,7,28,6,z+.3,2.3,dark,{cols:14,side:3,fill:.76,tall:.94})+panes(grid(front(13.06),5.4,z+2.9,27.2,.8,14,1,.7,1),dark)+line([[5,13.08,z+3.85],[33.03,13.08,z+3.85],[33.03,7,z+3.85]],tone('#e3dccb'),.3)+panes([[[33.04,9,z+4.3],[33.04,11,z+4.3],[33.04,10.7,z+5.2],[33.04,9.3,z+5.2]]],dark);
  // The wheel lies in the picture's plane, so it can turn: legs, rim, legs.
  const leg=(x,y,a,b,w)=>line([[x,y,z],[a,b,cz]],on(glow?'#8fa6b4':'#a9b1b1'),w)+line([[x-.16,y,z],[a-.12,b,cz]],on(glow?'#d3e2ea':white),w*.62),[ox,oy]=solid(cx,cy,cz),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2);
  art+=leg(12.6,8.6,cx-.3,cy-1.3,.8)+leg(25.4,8.6,cx+.3,cy-1.3,.8);
  const rim=glow?'#e6f0f3':tone(white),low=glow?'#9dbccb':tone('#aab3b3'),n=30,[p,q,u,v]=lay,round=[v,-q,-u,p].map(w=>+(w/(p*v-q*u)).toFixed(4));let spokes='',arms='',cabins='',bulbs='';
  for(let i=0;i<n;i++){const a=2*pi*(i+.5)/n,[c,s]=[Math.cos(a),Math.sin(a)],b=a+pi/n;spokes+='M'+mark(1.1*c)+' '+mark(1.1*s)+'L'+mark(r*c)+' '+mark(r*s);bulbs+='M'+mark(3*Math.cos(b))+' '+mark(3*Math.sin(b))+'L'+mark(11.4*Math.cos(b))+' '+mark(11.4*Math.sin(b));const [x,y]=[mark((r+.95)*c),mark((r+.95)*s)];arms+='M'+mark(r*c)+' '+mark(r*s)+'L'+x+' '+y;cabins+='<g transform="translate('+x+' '+y+')"><g class="cabin"><g transform="matrix('+round+',0,0)"><polygon points="-.72,-.5 -.4,-.8 .4,-.8 .72,-.5 .72,.55 .4,.8 -.4,.8 -.72,.55" fill="'+(glow?'#ffe2a6':tone('#33434c'))+'"/><polygon points="-.72,-.5 -.4,-.8 .4,-.8 .72,-.5 .72,-.2 -.72,-.2" fill="'+tone(white,glow?1.3:1)+'"/></g></g></g>'}
  const edge=Array.from({length:12},(_,i)=>{const a=pi*i/6;return [cx+(r+1.8)*Math.cos(a),cy,cz+(r+1.8)*Math.sin(a)]});
  art+=line(edge,'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'">'+(glow?'<path stroke="#6f9fb8" stroke-width=".34" d="'+bulbs+'"/>':'')+'<path stroke="'+(glow?'#cfe2ea':low)+'" stroke-width=".17" d="'+spokes+'"/><circle r="'+(r-.9)+'" fill="none" stroke="'+low+'" stroke-width=".2"/><circle r="'+r+'" fill="none" stroke="'+low+'" stroke-width=".8"/><circle r="'+(r-.12)+'" fill="none" stroke="'+rim+'" stroke-width=".46"/><path stroke="'+low+'" stroke-width=".34" d="'+arms+'"/>'+cabins+'</g></g>';
  art+=line([[cx,cy-1.3,cz],[cx,cy+1.5,cz]],on(glow?'#a9bcc6':'#c3c8c6'),1.8)+leg(11.4,20.6,cx-.4,cy+1.5,1)+leg(15.6,21.4,cx-.2,cy+1.5,.8)+leg(22.4,21.4,cx+.2,cy+1.5,.8)+leg(26.6,20.6,cx+.4,cy+1.5,1)+line([[cx-.4,cy+1.6,cz],[cx+.4,cy+1.6,cz]],on(white),1.3)+line([[cx,cy+1.7,cz],[cx+.02,cy+1.7,cz]],on('#4f86a0'),.8);
  // The white wings over the steps where riders get in.
  art+=form(cube(11,20.2,16,4,z,.8,'#c9c5b8'))+lines([12.4,16.8,21.2,25.6].map(x=>[[x,23.6,z+.8],[x,23.6,z+3.2]]),tone('#8b979b'),.26)+[[19,1],[19,-1]].map(([x,k])=>form(Array.from({length:6},(_,i)=>{const at=t=>[x+k*9.4*t,3.4+2.2*t*t],[a,b]=at(i/6),[c,e]=at((i+1)/6);return [[[a,20.6,z+b],[c,20.6,z+e],[c,24.8,z+e-.5],[a,24.8,z+b-.5]],i%2?'#e9ebe6':'#dcdfd9',[0,.1,1]]}))).join('');
  // A booth, benches and people on the pier.
  art+=form([...cube(31.4,20.6,4.4,3.4,z,2.6,'#a04a3c'),...pitched(flat,31.1,24.3,5,4,z+2.6,1.4,'#66746f','#66746f',{hip:1.4})])+panes([patch(front(24.03),32,z+1,3.2,1.1)],dark)+onSign('TICKETS',31.9,24.06,z+2.15,.36,.17,on('#f0e6cf'),.14);
  art+=people([[6,24.6,'#a4574a',z],[7.2,25.2,'#4f7286',z],[10.4,26,'#c79a48',z],[15,26.6,'#5f7d63',z],[18.6,26,'#d9d4c8',z],[19.6,26.4,'#a4574a',z],[24.6,26.4,'#4f7286',z],[29,25.6,'#8d6a9a',z],[33.4,26.2,'#c79a48',z],[37,18.6,'#5f7d63',z]],tone,glow);
  art+=lines([[[px,py+pd,z+1],[px+pw,py+pd,z+1],[px+pw,py,z+1]],[[px,py+pd,z+.5],[px+pw,py+pd,z+.5],[px+pw,py,z+.5]],...Array.from({length:19},(_,i)=>[[px+i*2,py+pd,z],[px+i*2,py+pd,z+1]]),...Array.from({length:12},(_,i)=>[[px+pw,py+i*2,z],[px+pw,py+i*2,z+1]])],tone('#d9dcd6',glow?1.2:1),.13);
  for(const [x,y] of [[4,28],[14,28],[28.6,28],[38,28],[38,10.4]])art+=line([[x,y,z],[x,y,z+3.6]],tone('#46545a'),.24)+line([[x,y,z+3.9],[x,y,z+3.95]],glow?'#fff0c2':tone('#eceae0'),.95);
  // A green and white ferry passes in front.
  const fx=11,fy=33.4,hull=[[0,-1.1],[1.4,-1.5],[14.6,-1.5],[16,-1.1],[17,0],[16,1.1],[14.6,1.5],[1.4,1.5],[0,1.1],[-1,0]].map(([a,b])=>[fx+a,fy+b]),deck=k=>hull.map(([x,y])=>[fx+8+(x-fx-8)*k,fy+(y-fy)*Math.min(1,k+.06)]);
  art+=panes([hull.map(([x,y])=>[x+1,y-.4,.04])],shadow)+line([[fx-2.6,fy+.4,.04],[fx-1,fy+.6,.04]],tone('#a9c3c8'),.3)+form(prism(hull,.05,1.1,'#e3e4de','#c9ccc5'))+line([[fx-.4,fy+.8,.95],[fx+1.4,fy+1.53,.95],[fx+14.6,fy+1.53,.95],[fx+16.4,fy+.8,.95]],tone('#3f7a5f',glow?1.3:1),.44)+form(prism(deck(.9),1.15,1.3,'#e9eae4','#c9ccc5'))+panes(grid((a,q)=>[a,fy+1.47,q],fx+2,1.5,12,.6,12,1,.62,1),dark)+form(prism(deck(.66),2.45,1.1,'#e9eae4','#cfd2cb'))+panes(grid((a,q)=>[a,fy+1.12,q],fx+3.4,2.75,9.2,.5,10,1,.6,1),dark)+form([...cube(fx+3.4,fy-.7,1.6,1.4,3.55,.9,'#e9eae4'),...cube(fx+11,fy-.7,1.6,1.4,3.55,.9,'#e9eae4'),...cube(fx+7.2,fy-.5,1.5,1,3.55,1.7,'#3f7a5f')]);
  return art;
 }},
 // Climate Pledge Arena: the old roof of 1962, four curved sheets between
 // white beams, over a bowl that was dug below it.
 climate:{lot:[56,48],ground:'#8f9a7c',scale:1.5,beams:[[10.4,21,6.6],[26.6,4.8,6.6]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,dark=glow?'#ffdc98':lit?tone('#3f545c'):tone('#7fa5ae'),white='#eceee9',cx=26.6,cy=21,R=17,peak=14.4,mid=5.6,low=4.4;
  let art=paint(slab(3,3,48,39),tone('#bdb7a8'))+lines([...Array.from({length:12},(_,i)=>[[5+i*4,3,.03],[5+i*4,42,.03]]),...Array.from({length:10},(_,i)=>[[3,5+i*4,.03],[51,5+i*4,.03]])],tone('#aea795'),.1)+paint(slab(0,43.6,56,4.4),tone('#66696c'))+lines([[[1,45.8,.04],[55,45.8,.04]]],tone('#d9c58a'),.14);
  art+=paint([[cx+R,cy+R,.04],[cx+R+4,cy+R-2.4,.04],[cx+R+4.4,cy-R+1,.04],[cx+R,cy-R,.04]],shadow);
  // Walls of glass, set back under the edge of the roof.
  const g=R-1.9,wallTop=()=>Array.from({length:9},(_,i)=>{const u=-1+i/4;return [u*g,low+(mid-low)*(1-Math.abs(u))+.2]}),wallF=wallTop(),fr=(u,z)=>[cx+u,cy+g,z],rt=(u,z)=>[cx+g,cy+u,z];
  for(const [put,by] of [[fr,1],[rt,.8]])art+=paint([put(-g,0),put(g,0),...[...wallF].reverse().map(([u,z])=>put(u,z))],glow?by===1?'#ffdc98':'#e9c17c':tone(lit?'#3f545c':'#7fa5ae',by))+lines([...Array.from({length:23},(_,i)=>{const u=-g+i*g/11,z=low+(mid-low)*(1-Math.abs(u/g));return [put(u,0),put(u,z)]}),[put(-g,2.5),put(g,2.5)]],tone(glow?'#a58450':'#d3dad7'),.13);
  // The roof. `h` is its height at a place from -1 to 1 on both ways: straight
  // along the edges and the ridges, hollow between them.
  const h=(u,v)=>{const a=Math.abs(u),b=Math.abs(v);return peak*(1-a)*(1-b)+mid*(a*(1-b)+b*(1-a))+low*a*b-1.7*Math.sin(pi*a)*Math.sin(pi*b)*.4},p=(u,v,k=0)=>[cx+u*R,cy+v*R,h(u,v)+k],n=8;
  const quarter=(su,sv,c)=>{const cells=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i/n*su,b=(i+1)/n*su,d=j/n*sv,e=(j+1)/n*sv;cells.push([[p(a,d),p(b,d),p(b,e),p(a,e)],c,[su*.7,sv*.7,1.2]])}
   return form(cells)+lines([...Array.from({length:7},(_,i)=>Array.from({length:n+1},(_,j)=>p((i+1)/8*su,j/n*sv,.02))),...Array.from({length:3},(_,i)=>Array.from({length:n+1},(_,j)=>p(j/n*su,(i+1)/4*sv,.02)))],tone('#b3bab6',lit?1.15:1),.1)};
  art+=quarter(-1,-1,'#d6d9d4')+quarter(1,-1,'#d0d4cf')+quarter(-1,1,'#dcdfda')+quarter(1,1,'#d3d7d2');
  // The beams: along the edge, and four up to the top with their dark trusses.
  const edge=(a,b,k=0)=>Array.from({length:13},(_,i)=>{const t=i/12;return p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,k)});
  const fascia=(a,b)=>paint([...edge(a,b,.15),...edge(b,a,-.85)],glow?'#fbf7e6':tone(white,a[1]===b[1]?.92:.72));
  art+=lines([edge([1,-1],[-1,-1],.1),edge([-1,-1],[-1,1],.1)],on('#f4f5f0'),.7)+fascia([-1,1],[1,1])+fascia([1,1],[1,-1])+lines([edge([-1,1],[1,1],.15),edge([1,1],[1,-1],.15)],on('#f4f5f0'),.5);
  art+=lines([[-1,0],[0,-1]].map(q=>edge(q,[0,0],.12)),on('#f4f5f0'),1.25)+lines([[1,0],[0,1]].map(q=>edge(q,[0,0],.12)),on('#f4f5f0'),1.25)+lines([[-1,0],[0,-1],[1,0],[0,1]].map(([a,b])=>edge([a*.62,b*.62],[0,0],.2)),tone('#7a8587',lit?1.15:1),.5)+form(cube(cx-1.1,cy-1.1,2.2,2.2,peak-.2,.7,white));
  // The beams come down on angled piers at the middle of each side.
  for(const [x,y,,dy] of [[cx,cy+R,1.6,3],[cx+R,cy,3,1.6]])art+=dy===3?form([[[[x-1.7,y+2.8,0],[x+1.7,y+2.8,0],[x+.7,y+.05,mid+.1],[x-.7,y+.05,mid+.1]],'#dcdcd3',[0,1,.8]],[[[x+1.7,y+2.8,0],[x+1.7,y-.4,0],[x+.7,y-.4,mid],[x+.7,y+.05,mid+.1]],'#c6c7be',[1,0,.2]]]):form([[[[x+2.8,y-1.7,0],[x+2.8,y+1.7,0],[x+.05,y+.7,mid+.1],[x+.05,y-.7,mid+.1]],'#dcdcd3',[1,0,.8]],[[[x+2.8,y+1.7,0],[x-.4,y+1.7,0],[x-.4,y+.7,mid],[x+.05,y+.7,mid+.1]],'#c6c7be',[0,1,.2]]]);
  // The new hall at the front with solar panels on its roof.
  const ax=5.6,aw=17.4,ay=cy+R-1,ad=4.6;
  art+=panes([shade(ax+aw,ay,ad,3.2,56)],shadow)+form(cube(ax,ay,aw,ad,0,3.1,glow?'#c9a36a':'#8fb0b6'))+glaze(ax,ay,aw,ad,.1,2.9,dark,{cols:13,side:3,fill:.9,tall:.98})+form([[[[ax-.4,ay-.3,3.9],[ax+aw+.4,ay-.3,3.9],[ax+aw+.4,ay+ad+.5,3.1],[ax-.4,ay+ad+.5,3.1]],white,[0,.2,1]],[[[ax-.4,ay+ad+.5,2.7],[ax+aw+.4,ay+ad+.5,2.7],[ax+aw+.4,ay+ad+.5,3.1],[ax-.4,ay+ad+.5,3.1]],white,[0,1,0]]]);
  art+=panes(Array.from({length:18},(_,i)=>{const c=i%9,k=(i-c)/9,x=ax+.5+c*1.86,y=ay+.3+k*2.1,z=v=>3.93-(v-ay+.3)*.8/5.4;return [[x,y,z(y)],[x+1.6,y,z(y)],[x+1.6,y+1.8,z(y+1.8)],[x,y+1.8,z(y+1.8)]]}),tone('#33475a',lit?1.2:1));
  art+=glow?spotlight(26.6,4.8,5.8,glow,box)+spotlight(10.4,21,5.8,glow,box):'';
  // The name on a low wall in the plaza.
  art+=form(cube(28.4,40.2,17.4,.9,0,2.5,'#2f6470','#4f8490'))+onSign('CLIMATE PLEDGE ARENA',29.1,41.14,.72,.55,.55,on('#f4f5f0'),.24);
  // Two banners, trees around the plaza and people on their way in.
  art+=[[26.4,41.6,'#3f7a86'],[47.6,41.6,'#3f7a86']].map(([x,y,c])=>line([[x,y,0],[x,y,5]],tone('#aab6b8'),.22)+paint([[x+.15,y,1.9],[x+1.5,y,1.9],[x+1.5,y,4.8],[x+.15,y,4.8]],tone(c,glow?1.35:1))).join('');
  return art+grove([[1.6,5,.85],[1.4,13,.9],[1.6,21,.85],[1.5,29,.9],[1.7,37,.85],[53.8,6,.85],[53.6,26,.9],[53.8,33,.85],[53.6,39.6,.8]],tone,'#6f9a58')+people([[8,42.6,'#3f7a86'],[11,42.4,'#a4574a'],[12.2,42.7,'#d9d4c8'],[17,42.4,'#3f7a86'],[24,42,'#c79a48'],[26,41.8,'#3f7a86'],[31,42.4,'#8d6a9a'],[35.6,42.6,'#3f7a86'],[37,42.4,'#d9d4c8'],[41.6,42.5,'#a4574a'],[48,40,'#3f7a86'],[49,34,'#c79a48']],tone,glow)+lamps([[4,43],[20.6,43],[50.6,43]],tone,glow)+form([...cab(8,44.2,'#a4574a'),...cab(27,46.4,'#d9d4c8'),...cab(43,44.2,'#4f7286')]);
 }},
 // Lumen Field: two roofs that hang from great arches over the long sides, and
 // an open end toward downtown with its tall screen.
 lumen:{lot:[70,58],ground:'#8d918c',scale:1.6,flood:true,beams:[[17,8,15],[55,8,15]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3d5058'):tone('#6d909c'),navy='#33485c',seat=i=>i%2?'#3a5068':'#445b74',steel='#dfe3e0',cx=37,cy=28.6,hx=17.6,hy=7.4,pi=Math.PI;
  // Around the field: places along a rounded box that grows by `r`.
  const ringed=[];{const side=(n,f)=>{for(let i=0;i<n;i++)ringed.push(f(i/n))},corner=(sx,sy,a)=>t=>{const q=a+t*pi/2;return {b:[sx*(hx-3),sy*(hy-3)],n:[Math.cos(q),Math.sin(q)],c:3}};
   side(14,t=>({b:[-(hx-3)+t*2*(hx-3),-(hy-3)],n:[0,-1],c:3}));side(5,corner(1,-1,-pi/2));side(5,t=>({b:[hx-3,-(hy-3)+t*2*(hy-3)],n:[1,0],c:3}));side(5,corner(1,1,0));side(14,t=>({b:[hx-3-t*2*(hx-3),hy-3],n:[0,1],c:3}));side(5,corner(-1,1,pi/2));side(5,t=>({b:[-(hx-3),hy-3-t*2*(hy-3)],n:[-1,0],c:3}));side(5,corner(-1,-1,pi))}
  const N=ringed.length,at=(i,r,z)=>{const {b,n,c}=ringed[(i%N+N)%N];return [cx+b[0]+n[0]*(c+r),cy+b[1]+n[1]*(c+r),z]},band=(from,to,r0,z0,r1,z1,color,wall=0)=>Array.from({length:to-from},(_,k)=>{const i=from+k,n=ringed[(i%N+N)%N].n;return [[at(i,r0,z0),at(i+1,r0,z0),at(i+1,r1,z1),at(i,r1,z1)],typeof color==='function'?color(i+N):color,wall?[n[0]*wall,n[1]*wall,.01]:up]});
  const rim=(from,to,r,z)=>Array.from({length:to-from+1},(_,k)=>at(from+k,r,z)),aisles=(from,to,r0,z0,r1,z1,step=2)=>lines(Array.from({length:Math.floor((to-from)/step)+1},(_,k)=>[at(from+k*step,r0,z0),at(from+k*step,r1,z1)]),tone('#8698a8'),.13);
  // Streets at the front.
  let art=paint(slab(0,53.4,70,4.6),tone('#66696c'))+lines([[[1,55.7,.04],[69,55.7,.04]]],tone('#d9c58a'),.14)+paint(slab(0,51.8,70,1.6),tone('#bdb7a8'));
  // A far roof and a near one: a shell that bulges out, and its arch of steel.
  const x0=15.4,x1=58.6,n=16,X=t=>x0+(x1-x0)*t,arc=t=>Math.sin(pi*t);
  const roof=(inner,outer,zi,zo,bulge,out,lift)=>{const I=t=>[X(t),inner+out*bulge*.35*arc(t),zi+lift*.55*arc(t)],O=t=>[X(.04+.92*t),outer+out*bulge*arc(t),zo+lift*arc(t)],ts=Array.from({length:n+1},(_,i)=>i/n),mid=t=>I(t).map((v,k)=>(v+O(t)[k])/2+(k===2?.7*arc(t):0));
   return form(ts.slice(1).flatMap((t,i)=>[[[I(ts[i]),I(t),mid(t),mid(ts[i])],i%2?'#e4e7e3':'#d9ddd9',[0,-out*.2,1]],[[mid(ts[i]),mid(t),O(t),O(ts[i])],i%2?'#dfe2de':'#d3d7d3',[0,out*.3,1]]]))+lines([ts.map(I)],on('#f1f3ef'),.42)+lines([ts.map(O)],tone('#aeb6b5',lit?1.2:1),.3)+lines(ts.filter((_,i)=>i%2===0).map(t=>[I(t),mid(t),O(t)]),tone('#b3bab8',lit?1.15:1),.14)};
  const arch2=(y,z0,h,ys,zs)=>{const top=t=>[X(t),y,z0+h*(1-(2*t-1)**2)],low=t=>[X(t),y,z0+h*(1-(2*t-1)**2)-1.5*Math.min(1,arc(t)*2)],m=28,ts=Array.from({length:m+1},(_,i)=>i/m);
   return lines(ts.filter((_,i)=>i%2===0&&i>1&&i<m-1).map(t=>[low(t),[X(t),ys,zs(t)]]),tone('#cfd5d2',lit?1.2:1),.15)+lines([ts.map(top),ts.map(low)],on(steel),.46)+lines([ts.map((t,i)=>i%2?top(t):low(t))],on(steel),.18)};
  // The far side: two decks, a row of glass boxes, and the roof above.
  const far=[0,14],near=[29,43];
  art+=panes([[[59,14,.03],[64,11.6,.03],[64,4.4,.03],[59,4.4,.03]]],shadow)+form(cube(18.4,2.6,37.2,4.4,0,10.4,'#7d8a90','#8f9a9e'));
  art+=paint(Array.from({length:N},(_,i)=>at(i,.5,.05)),tone('#3f7f4b',turf));
  const fx=20.8,fw=32.4,fh=5.8;
  for(let i=0;i<12;i++)art+=paint(slab(fx+i*fw/12,cy-fh,fw/12+.02,fh*2,.08),tone(i===0||i===11?'#2f4358':i%2?'#4a9455':'#56a261',turf));
  art+=lines(Array.from({length:11},(_,i)=>[[fx+(i+1)*fw/12,cy-fh,.1],[fx+(i+1)*fw/12,cy+fh,.1]]),on('#ffffff'),.12)+line([...slab(fx,cy-fh,fw,fh*2,.1),[fx,cy-fh,.1]],on('#ffffff'),.22)+lines(Array.from({length:9},(_,i)=>[[fx+(i+1.95)*fw/12,cy-3.3,.1],[fx+(i+1.95)*fw/12,cy-2.9,.1]]).concat(Array.from({length:9},(_,i)=>[[fx+(i+1.95)*fw/12,cy+2.9,.1],[fx+(i+1.95)*fw/12,cy+3.3,.1]])),on('#ffffff'),.5);
  art+=word('SEATTLE',(u,v)=>[fx+.5+v*.8,cy+4.8-u*.95,.12],on('#b9d07a'),.3)+word('SEATTLE',(u,v)=>[fx+fw-.5-v*.8,cy-4.8+u*.95,.12],on('#b9d07a'),.3)+paint(oval(cx,cy,2.2,2,.11,20),tone('#2f4358',turf))+line([...oval(cx,cy,2.2,2,.12,20),[cx+2.2,cy,.12]],on('#e6e9e4'),.2)+word('12',(u,v)=>[cx-1.1+u*.78,cy+.85-v*.85,.14],on('#b9d07a'),.34);
  const post=x=>line([[x,cy,.1],[x,cy,1.2]],on('#d8b24e'),.24)+line([[x,cy-1.1,3.4],[x,cy-1.1,1.2],[x,cy+1.1,1.2],[x,cy+1.1,3.4]],on('#d8b24e'),.2);
  const lower=(from,to)=>form([...band(from,to,.5,.05,.5,.9,navy,-1),...band(from,to,.5,.9,6.6,3.9,seat)])+aisles(from,to,.5,.92,6.6,3.92);
  art+=lower(-7,19);
  art+=form([...band(...far,6.6,3.9,6.6,5.3,glow?'!#ffd98a':'#5b7680',-1),...band(...far,6.2,5.1,6.2,5.6,navy,-1),...band(...far,6.2,5.6,12.6,10.2,seat)])+aisles(...far,6.2,5.62,12.6,10.22)+line(rim(...far,6.15,5.6),on('#b9d07a'),.22)+line(rim(...far,9.6,7.95),tone('#8698a8'),.16);
  art+=form(cube(20,5.2,34,2,10.2,1.6,'#d3d8d5','#c1c7c4'))+panes(grid(front(7.23),20.4,10.5,33.2,1,22,1,.86,1),dark);
  art+=form([[16.6,6.2],[57.4,6.2]].flatMap(([x,y])=>cube(x-1.3,y-1.5,2.6,3,0,9.4,'#cfd3cf')))+roof(12.6,4.4,13,12.2,2,-1,2.4)+arch2(6.6,9.2,11.4,8.2,t=>13+2.4*arc(t)+.5);
  // The open end to the left: benches of metal and the tall screen.
  const bx=6.4;
  art+=post(fx-.3)+form([...Array.from({length:7},(_,k)=>[[[14.6-k*1.15,cy-5.6+k*.3,.9+k*.72],[14.6-k*1.15,cy+5.6-k*.3,.9+k*.72],[13.45-k*1.15,cy+5.3-k*.3,1.62+k*.72],[13.45-k*1.15,cy-5.3+k*.3,1.62+k*.72]],k%2?'#b3babc':'#c3c9c9',up]),[[[14.6,cy+5.6,0],[14.6,cy+5.6,.9],[6.6,cy+3.5,5.9],[6.6,cy+3.5,0]],'#8f999b',[0,1,0]]]);
  art+=panes([shade(bx+3,8.6,2.4,14)],shadow)+form([...cube(bx-1.6,8.4,4.6,2.4,0,2,'#aab0ac'),...cube(bx-1,9,3.4,1.3,2,14,navy,'#4a6078')])+panes([patch(front(10.33),bx-.7,8.2,2.8,7.2)],glow?'#8fb7c9':tone('#5b86a0'))+word('12',(u,v)=>[bx-.35+u*.86,10.36,10+v*1.15],on('#e6e9e4'),.42)+panes([patch(front(10.33),bx-.7,3,2.8,4.4)],glow?'#b9d07a':tone('#7f9a50'));
  // The near side: the lower seats, the wall to the street and its own roof.
  art+=post(fx+fw+.3)+lower(19,48);
  art+=form([...band(...near,6.6,3.9,6.6,4.5,navy,-1),...band(...near,6.3,4.4,11.6,7.4,seat)])+aisles(...near,6.3,4.42,11.6,7.42)+line(rim(...near,6.3,4.45),on('#b9d07a'),.2);
  const a=at(near[1],11.6,0)[0],b=at(near[0],11.6,0)[0],fy=cy+hy+11.6;
  art+=form(band(17,29,6.6,0,6.6,4.2,'#b9beba',1))+panes(Array.from({length:11},(_,k)=>{const i=17.5+k,p=(t,z)=>{const u=at(Math.floor(i),6.65,z),v=at(Math.floor(i)+1,6.65,z);return u.map((w,m)=>w+(v[m]-w)*t)};return [p(.2,.1),p(.8,.1),p(.8,2.8),p(.2,2.8)]}),dark)+form(band(43,48,6.6,0,6.6,4.2,'#b9beba',1));
  art+=panes([shade(b,fy-4,4,7.4)],shadow)+form([[[[a,fy,0],[b,fy,0],[b,fy,7.6],[a,fy,7.6]],'#c9cdc8',[0,1,0]],[[[b,fy-5,0],[b,fy,0],[b,fy,7.6],[b,fy-5,4.6]],'#b3b9b5',[1,0,0]]])+panes(grid(front(fy+.03),a+.4,.1,b-a-.8,2.8,15,1,.8,1),dark)+panes(grid(front(fy+.03),a+.4,3.6,b-a-.8,2.6,15,1,.86,1),glow?'#e9c17c':tone('#5b7884'))+line([[a,fy+.06,3.2],[b,fy+.06,3.2]],tone('#eceee9'),.3)+form(cube(cx-7.6,fy,15.2,.5,3.4,2,navy))+onSign('LUMEN FIELD',cx-6.5,fy+.54,3.85,.82,.55,on('#eef0ea'),.26);
  art+=form([[17.4,fy-1.6],[56.6,fy-1.6]].flatMap(([x,y])=>cube(x-1.2,y-1.4,2.4,2.8,0,6.8,'#cfd3cf')))+roof(cy+hy+9.4,cy+hy+13.6,7.6,7.4,1.5,1,1.5)+arch2(cy+hy+12.4,6.4,9,cy+hy+11.6,t=>7.6+1.3*arc(t)+.6);
  art+=glow?spotlight(17,8,13.6,glow,box)+spotlight(55,8,13.6,glow,box):'';
  return art+grove([[2.4,49.6,.8],[7.4,50.2,.75],[12,49.6,.8],[61.8,49.8,.8],[66.6,49.4,.8],[2.2,34,.8],[2,42,.85]],tone,'#6f9a58')+people([[6,52.4,'#4f7286'],[10,52.6,'#8fa65a'],[17,52.4,'#4f7286'],[18.2,52.8,'#d9d4c8'],[25,52.5,'#8fa65a'],[31,52.8,'#4f7286'],[37,52.4,'#4f7286'],[38.2,52.7,'#a4574a'],[46,52.4,'#8fa65a'],[52,52.7,'#4f7286'],[60,52.5,'#c79a48'],[64,42,'#4f7286']],tone,glow)+lamps([[4,53],[22,53],[42,53],[58,53]],tone,glow)+form([...cab(9,54.1,'#4f7286'),...cab(30,56.4,'#d9d4c8'),...cab(50,54.1,'#a4574a')]);
 }},
 // T-Mobile Park: the roof that rolls away waits beside right field on its
 // rails, three sheets on arches of steel, over brick walls and green seats.
 tmobilepark:{lot:[64,56],ground:'#8c887d',scale:1.6,flood:true,beams:[[24,4,13],[50,4,13]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#5f7f86'),brick='#9a5a46',brickDark='#80493a',steel='#2f5058',cream='#d9d1be',seat=i=>i%2?'#2f5a55':'#386862',H=[47,14],hx=H[0],hy=H[1],L=17,B=45;
  let art=paint(slab(0,51.4,64,4.6),tone('#66696c'))+lines([[[1,53.7,.04],[63,53.7,.04]]],tone('#d9c58a'),.14)+paint(slab(0,49.8,64,1.6),tone('#bdb7a8'));
  // The rails of the roof at the left.
  art+=paint(slab(1,1,14.6,48,.03),tone('#77766f'))+lines([3.4,13.6].map(x=>[[x,1,.05],[x,49,.05]]),tone('#a9aaa2'),.3);
  // The field with home plate at the back: `at` goes along the lines.
  const wall=[[hx+1.4,B],[31,B],[23,41],[L,32],[L,hy-1.4]],pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]);
  art+=paint([[hx+2.6,hy-2.6,.05],...wall.map(([x,y])=>[x,y,.05])],tone('#a8694c',turf))+paint([[hx+1.2,hy-1.2,.07],...pull(.95,.07)],tone('#4a9455',turf));
  const from=(r,a,z=.09)=>[hx-r*Math.cos(a),hy+r*Math.sin(a),z],q=pi/2;
  for(const [a,b] of [[13,16.4],[19.8,23.2]])art+=paint([...Array.from({length:13},(_,i)=>from(b,q*i/12)),...Array.from({length:13},(_,i)=>from(a,q*(12-i)/12))],tone('#56a261',turf));
  const clay=tone('#c08a63',turf),chalk=on('#ffffff'),base=7.4;
  art+=paint([[hx+.6,hy-.6,.1],...Array.from({length:13},(_,i)=>[hx-5-7.4*Math.cos(-.62+(q+1.24)*i/12),hy+5+7.4*Math.sin(-.62+(q+1.24)*i/12),.1])],clay)+paint([[hx-1.3,hy+1.3,.12],[hx-base+.9,hy+1.3,.12],[hx-base+.9,hy+base-.9,.12],[hx-1.3,hy+base-.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx-base/2-.2,hy+base/2+.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[L,hy,.15]],[[hx,hy,.15],[hx,B,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx-u-.25,hy+v-.25,.5,.5,.16)),chalk)+people([[hx-4.2,hy+4],[hx-9,hy+2.4],[hx-3,hy+9.4],[hx-7.6,hy+10],[26,24],[36,34],[25,34]].map(([x,y])=>[x,y,'#efece2']),tone,glow);
  // Stands along the back: a low bank, glass boxes, and the upper deck.
  const ramp=(a,b,n)=>Array.from({length:n},(_,k)=>[k,k+1].map(i=>a.map((p,m)=>p.map((v,z)=>v+(b[m][z]-v)*i/n)))),bank=(p,s,P,S,n)=>form(ramp([p,P],[s,S],n).map(([[a,A],[b,E]],k)=>[[a,b,E,A],seat(k),up]))+lines(ramp([p,P],[s,S],n).slice(1).map(([[a,A]])=>[a,A]).concat([1,2].map(k=>[p.map((v,m)=>v+(P[m]-v)*k/3),s.map((v,m)=>v+(S[m]-v)*k/3)])),tone('#5b8a82'),.1);
  const yb=9.4,yt=3.6,x0=L-1;
  art+=form(cube(x0,yt-1.2,hx+9-x0,1.2,0,11.4,brick,'#a59d8c'));
  art+=bank([x0,hy-3,.8],[hx+3,hy-3,.8],[x0,yb,3.4],[hx+7,yb,3.4],14)+form([[[[x0,yb,3.4],[hx+7,yb,3.4],[hx+7,yb,5],[x0,yb,5]],glow?'!#ffd98a':'#5f7f86',[0,1,0]]])+lines(Array.from({length:17},(_,i)=>[[x0+i*2.35,yb+.02,3.4],[x0+i*2.35,yb+.02,5]]),tone(steel),.15)+bank([x0,yb+.5,5],[hx+7,yb+.5,5],[x0,yt,10.4],[hx+9,yt,10.4],16);
  art+=line([[x0,yb+.52,5.04],[hx+7,yb+.52,5.04]],tone(cream),.26)+form([[[[x0,yt,11.6],[hx+9,yt,11.6],[hx+9,yt+3.4,12.4],[x0,yt+3.4,12.4]],'#aab6b4',up],[[[x0,yt+3.4,12],[hx+9,yt+3.4,12],[hx+9,yt+3.4,12.4],[x0,yt+3.4,12.4]],steel,[0,1,0]]]);
  // Stands at the right: the seats, the glass and the outer wall of brick.
  const xr=hx+3,xo=hx+10;
  art+=bank([xr,hy-3,.8],[xr,B,.8],[hx+7,yb,3.4],[hx+7,B,3.4],13)+form([[[[hx+7,yb,3.4],[hx+7,B,3.4],[hx+7,B,4.4],[hx+7,yb,4.4]],glow?'!#ffd98a':'#5f7f86',[-1,0,0]]])+bank([hx+7,yb,4.4],[hx+7,B,4.4],[xo,yt,7.4],[xo,B,7.4],14)+line([[hx+7,yb,4.44],[hx+7,B,4.44]],tone(cream),.22);
  art+=panes([shade(xo+1,yt-1.2,B-yt+1.2,7.6,64)],shadow)+form(cube(xo,yt-1.2,1,B-yt+1.2,0,8,brick,'#b3a48e'))+panes([...grid(right(xo+1.03),yt-.4,0,B-yt-.4,3.4,13,1,.62,1),...grid(right(xo+1.03),yt-.4,4.1,B-yt-.4,2.4,13,1,.62,.86)],dark)+lines([[[xo+1.05,yt-1.2,3.7],[xo+1.05,B,3.7]],[[xo+1.05,yt-1.2,7.8],[xo+1.05,B,7.8]]],tone(cream),.34)+lines(Array.from({length:14},(_,i)=>{const y=yt-.4+i*(B-yt-.4)/13;return [[xo+1.05,y,0],[xo+1.05,y,7.7]]}),tone(brickDark,.8),.3);
  // The cut end of those stands, toward the street.
  art+=form([[[[xr,B,0],[xo+1,B,0],[xo+1,B,8],[xo,B,7.4],[hx+7,B,4.4],[hx+7,B,3.4],[xr,B,.8]],brick,[0,1,0]]])+panes([patch(front(B+.03),hx+4.4,.1,1.4,1.9),patch(front(B+.03),hx+7.4,.1,2.4,2.8)],dark);
  // Center field: benches, the tall board and the wall of the outfield.
  const green='#2b4f49';
  art+=form(prism([[L-.5,hy-3],[L,hy-3],[L,32],[23,41],[31,B],[hx+2,B],[hx+2,B+.5],[30.8,B+.5],[22.6,41.5],[L-.5,32.2]],0,1.5,green,'#4a7068'));
  art+=form([[[[31,B+4.5,0],[hx+1.6,B+4.5,0],[hx+1.6,B+4.5,4.6],[31,B+4.5,4.6]],brick,[0,1,0]],[[[hx+1.6,B+.5,0],[hx+1.6,B+4.5,0],[hx+1.6,B+4.5,4.6],[hx+1.6,B+.5,1.5]],brickDark,[1,0,0]]])+panes(Array.from({length:6},(_,i)=>arch(front(B+4.53),32+i*2.75,0,1.8,3)),dark)+line([[31,B+4.56,4.3],[hx+1.6,B+4.56,4.3]],tone(cream),.3);
  art+=form(cube(17.6,43.6,11,1.3,0,3,'#5f6a68','#7d8a88'))+lines([18.8,23,27.4].map(x=>[[x,44.95,3],[x,44.95,9.6]]),tone(steel),.5)+form(cube(16.8,43.6,12.6,1.1,4,6.2,'#26363a','#3f5358'))+onSign('SEATTLE',17.8,44.76,8.4,.98,.62,on('#d9e2dd'),.26);
  // The roof: three sheets on arches that run beside the field, the middle one
  // higher, on tall legs with wheels.
  const y0=3,y1=47,n=22,T=Array.from({length:n+1},(_,i)=>i/n),Y=t=>y0+(y1-y0)*t,Z=(t,h)=>h+5.4*(1-(2*t-1)**2);
  art+=form([2.4,12.6].flatMap(x=>[4,45.4].flatMap(y=>[...cube(x-1,y-1.4,2.2,2.8,0,.8,'#8b979b'),...cube(x-.6,y-1,1.4,2,.8,9.4,'#c3cac8')])))+paint([[14.2,12,.06],[16.3,11,.06],[16.3,45,.06],[14.2,46,.06]],shadow);
  const sheetOf=(a,b,h,c)=>form(T.slice(1).map((t,i)=>[[[a,Y(T[i]),Z(T[i],h)],[b,Y(T[i]),Z(T[i],h)],[b,Y(t),Z(t,h)],[a,Y(t),Z(t,h)]],i%2?c:'#dbe0dd',[0,(t-.5)*.6,1]]))+lines([1,2,3].map(k=>T.map(t=>[a+(b-a)*k/4,Y(t),Z(t,h)+.03])),tone('#b3bbb8',lit?1.1:1),.12);
  const truss=(x,h,d)=>{const hi=t=>[x,Y(t),Z(t,h)],lo=t=>[x,Y(t),Z(t,h)-d*Math.min(1,Math.sin(pi*t)*2+.35)];return paint([...T.map(hi),...[...T].reverse().map(lo)],tone('#4f686c',.62))+lines([T.map(hi),T.map(lo)],on('#e3e8e5',.95),.42)+lines([T.map((t,i)=>i%2?hi(t):lo(t)),...T.filter((_,i)=>i%2===0).map(t=>[lo(t),hi(t)])],on('#cdd5d2',.9),.2)};
  art+=sheetOf(.8,5.6,9.6,'#e2e6e3')+truss(5.6,9.6,1.6)+sheetOf(5,10.6,11,'#e6eae7')+truss(10.6,11,1.7)+sheetOf(10,14.6,9.8,'#e2e6e3')+truss(14.6,9.8,3);
  const end=(a,b,h)=>paint([[a,y1+.04,Z(1,h)-.7],[b,y1+.04,Z(1,h)-.7],[b,y1+.04,Z(1,h)],[a,y1+.04,Z(1,h)]],on('#dfe4e1',.9));
  art+=end(5,10.6,11)+end(.8,5.6,9.6)+end(10,14.6,9.8);
  // The brick gate at the corner with the name above its doors.
  const gx=hx+2.6,gw=10.4,gy=B+.2,gd=4.4;
  art+=panes([shade(gx+gw,gy,gd,7,64)],shadow)+form([...cube(gx,gy,gw,gd,0,6.6,brick,'#a59d8c'),...cube(gx-.3,gy-.3,gw+.6,gd+.6,6.6,.6,cream,'#bdb4a0')])+panes([arch(front(gy+gd+.03),gx+.7,0,2.6,3.7),arch(front(gy+gd+.03),gx+3.9,0,2.6,3.7),arch(front(gy+gd+.03),gx+7.1,0,2.6,3.7),arch(right(gx+gw+.03),gy+.9,0,2.6,3.7)],dark)+form(cube(gx+.2,gy+gd,gw-.4,.3,4.3,1.9,'#2b4f58'))+onSign('T MOBILE',gx+.9,gy+gd+.33,4.7,.74,.55,on('#e6ece9'),.24);
  art+=glow?spotlight(24,4,12.4,glow,box)+spotlight(50,4,12.4,glow,box):'';
  return art+grove([[2,50.4,.7],[9,50.5,.75],[16.6,50.4,.7],[25,50.4,.75],[61.6,47.4,.8],[61.4,38,.8],[61.6,28,.85],[61.4,18,.8],[61.6,8,.85]],tone,'#6f9a58')+people([[29.6,50.6,'#3f7a78'],[34,50.8,'#4f7286'],[35.2,50.5,'#d9d4c8'],[41,50.9,'#3f7a78'],[47,50.6,'#c79a48'],[51,51,'#3f7a78'],[53.4,50.8,'#4f7286'],[57,51,'#a4574a'],[60,50.6,'#3f7a78'],[20.4,50.8,'#3f7a78']],tone,glow)+lamps([[5.6,51],[31,51],[44,51],[62.4,51]],tone,glow)+form([...cab(8,52,'#a4574a'),...cab(27,54.2,'#d9d4c8'),...cab(48,52,'#4f7286')]);
 }},
 // Woodland Park Zoo: the gate, penguins at their rocks, giraffes by the barn,
 // bears at the stream and the old carousel.
 woodlandzoo:{lot:[54,44],ground:'#6f9455',scale:1.45,draw({form,tone,glow,rock,giraffe,figure}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4d5f56'),path='#c9b995',o={step:1,dip:[-.06,.1],seam:'#6d6152',width:.12},stones=['#a39683','#8b7f6e','#b3a694','#7d7263'];
  // The paths: from the gate to the middle, and around.
  const edge=([x,y])=>x<=0||x>=54?[0,1]:y<=0||y>=44?[1,0]:null,trail=(list,w)=>{const p=i=>list[Math.max(0,Math.min(list.length-1,i))],m=list.slice(1).flatMap((_,i)=>Array.from({length:6},(_,k)=>{const t=k/6,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3))})).concat([list.at(-1)]);
   const sides=m.map((q,i)=>{const u=m[Math.max(0,i-1)],v=m[Math.min(m.length-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1]),e=(i===0||i===m.length-1)&&edge(q),n=[-(v[1]-u[1])/l,(v[0]-u[0])/l],o=e?e.map(k=>k*(Math.sign(e[0]*n[0]+e[1]*n[1])||1)):n;return [1,-1].map(k=>[q[0]+o[0]*w/2*k,q[1]+o[1]*w/2*k,.03])});
   return paint([...sides.map(s=>s[0]),...sides.map(s=>s[1]).reverse()],tone(path))};
  let art=trail([[15,44],[16,38],[20,31.4],[28,27.6],[37,25],[45,19.6],[54,16.4]],4.4)+trail([[22,30],[14,24.6],[8.6,16.6],[0,13]],3.2)+trail([[28,28],[27,19],[22.6,9],[22,0]],3)+trail([[36,25.4],[42.4,32],[54,36]],3)+panes([oval(27.6,27.8,3.4,2.8,.03,18)],tone(path));
  const wood=(list,s=1)=>firs(list.map(([x,y,k])=>[x,y,k*s]),tone);
  art+=wood([[2.4,3,1.2],[6,2.2,1],[10.6,2.6,1.15],[15.6,2,1],[27.4,2.2,1.1],[32,2.8,1],[51.6,2.6,1.15],[52,8.6,1]]);
  // The penguins: a cliff in beds of rock, a pool, and birds on its edge.
  const pool=bend([[2.6,26.4],[3.4,21.4],[8.4,20.6],[12.4,24],[12.8,28.8],[9,31.4],[4.4,30.8]],.05);
  art+=panes([pool.map(([x,y])=>[8+(x-8)*1.12,26+(y-26)*1.14,.04])],tone('#b3a48c'))+panes([pool],tone('#2f6f7c'))+panes([pool.map(([x,y])=>[8+(x-8)*.7,26.6+(y-26.6)*.68,.06])],tone('#3f8694'));
  art+=rock([[.8,20.4],[3,18],[9.6,17.8],[12.4,20.2],[11.4,22],[6.4,21.4],[2.2,23.2]],[[1.6,20.2,4],[3.4,18.8,5.2],[9,18.6,4.8],[11.4,20,3.2],[10.6,21,2.6],[6.2,20.6,3.6],[2.8,21.8,3]],stones,o);
  const penguin=(x,y,z=.05,k=1)=>panes([oval(x+.3,y-.1,.45*k,.25*k,z,8)],shadow)+line([[x,y,z+.3*k],[x,y,z+1*k]],tone('#2c3438',glow?1.3:1),.72*k)+line([[x+.12*k,y+.1,z+.3*k],[x+.12*k,y+.1,z+.85*k]],tone('#f0eee4',glow?1.3:1),.4*k)+line([[x,y,z+1.42*k],[x,y,z+1.45*k]],tone('#2c3438',glow?1.3:1),.52*k)+line([[x+.2*k,y+.1,z+1.4*k],[x+.5*k,y+.1,z+1.35*k]],tone('#d8a04a'),.16*k);
  art+=[[13.4,25.4],[13.8,27],[12.6,30.4],[14.2,28.6]].map(([x,y])=>penguin(x,y,.05,1.05)).join('')+form(prism([[6,25.4],[8,24.8],[9.4,25.8],[8.6,27],[6.6,26.8]],.05,.6,stones[0],stones[2]))+penguin(7.2,25.6,.65)+penguin(8.4,26.1,.65)+line([[4.4,28.4,.2],[5.2,28.4,.2]],tone('#2c3438'),.5)+crests([[3.6,29.2,1.6],[9.4,29.4,1.6],[9.8,24.6,1.2]],tone('#8fc3cb'));
  // The savanna: dry grass, a barn of dark wood and the giraffes.
  art+=panes([bend([[28.6,6],[32,4],[41,3.6],[49.4,5.4],[50.4,11],[46.6,15.4],[38,18.4],[31,17.4],[28.8,12]],.04)],tone('#b5a666'))+panes([bend([[33,8],[40,7],[46.6,9],[44,13],[36,14.6]],.05)],tone('#c2b376'));
  art+=panes([shade(48.4,4.4,5,5,54)],shadow)+form([...cube(39.4,4.4,9,5,0,4.4,'#7d5a42','#4f5b53'),...pitched(flat,38.8,10,10.2,6.2,4.4,2.2,'#58655c','#7d5a42')])+panes([patch(front(9.43),41,.05,2.6,3.6),patch(front(9.43),45,.05,2.4,3.6)],glow?'#ffdc98':tone('#3d3029'))+lines([44,47.8].map(x=>[[x,9.45,.1],[x,9.45,4.3]]),tone('#93705a'),.2);
  art+=grove([[31,7.6,1.05,'#8fa35a']],tone)+giraffe(32.8,12.6,1.12)+giraffe(41.6,13.4,.95,-1)+giraffe(44.6,14.2,.62);
  const zebra=(x,y,f)=>figure([[0,0],[.05,1],[0,1.55],[1.5,1.6],[2,2.25],[2.25,2.4],[2.7,2.05],[2.6,1.85],[2.2,1.8],[1.9,1.1],[1.85,0],[1.55,0],[1.45,.85],[.45,.85],[.35,0]],x,y,'#ece9de',{size:.95,depth:.5,flip:f})+lines([.25,.6,.95,1.3].map(u=>[[x+u*.95*f,y+.52,1.45],[x+(u+.06)*.95*f,y+.52,.95]]),tone('#2f3436'),.17);
  art+=zebra(36.6,15.6,1)+zebra(49,12.4,-1);
  const fence=list=>lines([[...list.map(([x,y])=>[x,y,1])],[...list.map(([x,y])=>[x,y,.55])],...list.map(([x,y])=>[[x,y,0],[x,y,1.1]])],tone('#7d6248'),.2);
  art+=fence([[29,18.6],[32,19.8],[35.4,20],[38.8,19.2],[42,17.8],[45,16.4],[48,14.6],[50.4,12.8]]);
  // The brown bears at a stream that falls from the rocks.
  art+=panes([bend([[45.6,24.6],[49.4,22.8],[52.8,24],[52.8,29],[49,31],[45,29]],.04)],tone('#7f9a55'));
  art+=rock([[46.6,23],[49,20.8],[53,21.4],[53.2,25],[50.4,25.8],[47,25.2]],[[47.6,22.8,2.4],[49.6,21.8,3.8],[52.2,22.2,3.4],[52.4,24,2.6],[50.2,24.6,2.2],[48,24.4,1.8]],stones,o)+paint([[49.6,24.7,2.2],[50.6,24.6,2.25],[50.9,26,.06],[49.6,26.1,.06]],tone('#a9d0d4',glow?1.3:1))+panes([bend([[46.4,28],[49,26.2],[52,26.4],[52.6,28.6],[50,30.2],[47.4,30]],.06)],tone('#3f8694'));
  art+=figure([[0,0],[-.1,.9],[.12,1.5],[.9,1.72],[1.6,1.62],[2,1.85],[2.3,1.72],[2.78,1.35],[2.72,1.1],[2.2,1],[2.02,.65],[2.02,0],[1.55,0],[1.5,.55],[.68,.55],[.58,0]],45.2,29.6,'#8a5f3f',{size:1.1,depth:.9})+figure([[0,0],[-.1,.9],[.12,1.5],[.9,1.72],[1.6,1.62],[2,1.85],[2.3,1.72],[2.78,1.35],[2.72,1.1],[2.2,1],[2.02,.65],[2.02,0],[1.55,0],[1.5,.55],[.68,.55],[.58,0]],51.6,30.6,'#74503a',{size:.75,depth:.7,flip:-1});
  art+=people([[14.4,37,'#a4574a'],[15.6,36.4,'#4f7286'],[20,32,'#5f7d63'],[24,29,'#8d6a9a'],[25.2,29.4,'#d9d4c8'],[36,27,'#a4574a'],[37.4,27.6,'#c79a48'],[36,30.4,'#4f7286'],[43,20.6,'#5f7d63'],[44,20.2,'#a4574a'],[15.4,24.4,'#4f7286'],[16.2,25.6,'#c79a48'],[27.8,21,'#d9d4c8'],[41.6,32.8,'#8d6a9a']],tone,glow);
  art+=lamps([[13.6,33],[25,15]],tone,glow)+wood([[1.6,35,1]])+grove([[20.4,24,.9],[21.6,19,.8],[14.2,11,.95],[8.4,8.4,.9],[17.8,8.4,.85]],tone,'#6f9a4e');
  // The carousel: horses under a striped tent.
  const kx=30,ky=33.4,kr=4.6,seg=16;
  art+=paint(oval(kx+1.8,ky-1,kr+.6,kr,.05,20),shadow)+form([...ring(kx,ky,[kr,kr],0,[kr,kr],.5,'#a4574a',{n:24}),disc(kx,ky,kr,kr,.5,'#d9c9a8',24),...ring(kx,ky,[1.3,1.3],.5,[1.3,1.3],3.6,i=>glow?i%2?'!#ffdc98':'!#e9c17c':i%2?'#d8b266':'#c39a4e',{n:14})]);
  const horse=(a,c)=>{const x=kx+3.3*Math.cos(a),y=ky+3.3*Math.sin(a),d=[-Math.sin(a),Math.cos(a)],p=(u,z)=>[x+d[0]*u,y+d[1]*u,z];return line([[x,y,.5],[x,y,3.7]],on('#e6cf8f'),.16)+line([p(-.6,1.5),p(.55,1.5)],on(c),.72)+line([p(.55,1.6),p(.95,2.25)],on(c),.42)+line([p(.95,2.25),p(1.25,2.05)],on(c),.36)+lines([[p(-.55,1.4),p(-.8,.8)],[p(.5,1.4),p(.85,.95)]],on(c),.22)};
  art+=[-2.4,-1.5,-.6,3.6].map((a,i)=>horse(a,['#f0ece0','#b98d5a','#d9d4c8','#8a6a4a'][i])).join('')+[.1,.75,1.4,2.05,2.7].map((a,i)=>horse(a,['#b98d5a','#f0ece0','#8a6a4a','#f0ece0','#b98d5a'][i])).join('');
  art+=form([...ring(kx,ky,[kr+.5,kr+.5],3.7,[kr+.5,kr+.5],4.4,i=>i%2?'#f0e6cf':'#3f7a68',{n:24}),...ring(kx,ky,[kr+.5,kr+.5],4.4,[.02,.02],7.4,i=>i%2?'#f0e6cf':'#3f7a68',{n:seg})])+(glow?lines(Array.from({length:14},(_,i)=>{const a=-.55+i*.24;return [[kx+(kr+.55)*Math.cos(a),ky+(kr+.55)*Math.sin(a),3.75],[kx+(kr+.55)*Math.cos(a),ky+(kr+.55)*Math.sin(a),3.78]]}),'#fff3d2',.36):'')+line([[kx,ky,7.3],[kx,ky,8]],on('#d8b266'),.3)+line([[kx,ky,8.1],[kx,ky,8.15]],on('#d8b266'),.62);
  // The gate: a long roof on posts, a red sign wall and the ticket windows.
  const gy=38.4;
  art+=panes([shade(12.6,gy,3,2.8,54),shade(26.6,gy,3,3.4,54)],shadow)+form([...cube(3.6,gy,9,3,0,2.9,'#7a3f36'),...cube(18.6,gy,8,3,0,3.2,'#7a3f36')])+panes([...grid(front(gy+3.03),19,.9,7.2,1.6,5,1,.8,1),...grid(right(26.63),gy+.3,.9,2.4,1.6,2,1,.8,1)],dark)+lines([1.1,2,2.6].map(z=>[[3.7,gy+3.02,z],[12.5,gy+3.02,z]]),tone('#8f4f44'),.1)+onSign('ZOO',5.7,gy+3.06,.75,1.5,.95,on('#f3e7c8'),.42);
  art+=form(cube(2.8,gy-.6,24.8,4.2,3.5,.45,'#3f4a4c','#55615f'))+lines([3.4,13.2,18,27].map(x=>[[x,gy+3.4,0],[x,gy+3.4,3.5]]),tone('#3f4a4c'),.3);
  return art+people([[16.4,42.4,'#c79a48'],[14.4,43,'#d9d4c8']],tone,glow)+lamps([[39.6,28]],tone,glow)+wood([[52,40.8,1.1],[47,41.6,1],[42.4,40.6,1.1],[37.4,41.8,1]])+grove([[33,41,.85]],tone,'#6f9a4e');
 }},
 // The Museum of Flight: a great hall of glass with planes under its roof, the
 // red barn where it all began, and big jets on the field in front.
 museumofflight:{lot:[64,48],ground:'#9a9d95',scale:1.5,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4d646e'),pal={tone,on};
  let art=paint(slab(0,0,64,24,.01),tone('#7c9660'))+paint(slab(1.5,19.4,61,4.6,.02),tone('#c2baa8'))+lines([[[2,33,.04],[62,33,.04]],[[14,33,.04],[14,25,.04]],[[45,33,.04],[45,25,.04]]],tone('#d9c58a'),.2)+lines([...Array.from({length:10},(_,i)=>[[3+i*6.4,24,.03],[3+i*6.4,48,.03]]),[[0,31,.03],[64,31,.03]],[[0,39.6,.03],[64,39.6,.03]]],tone('#8d9088'),.12);
  art+=firs([[1.6,2.4,1.1],[20.2,2.6,1.05]],tone);
  // The barn of red boards with white windows under a roof that bends twice.
  const bx=3,by=6,bw=15,bd=9,bh=4.6,z1=bh+2.2,z2=bh+3.4;
  art+=panes([shade(bx+bw,by,bd,6,64)],shadow)+form([...cube(bx,by,bw,bd,0,bh,'#a5483b'),
   [[[bx-.4,by-.3,bh],[bx+bw+.4,by-.3,bh],[bx+bw+.4,by+1.9,z1],[bx-.4,by+1.9,z1]],'#6a6f6e',[0,-1,.6]],[[[bx-.4,by+1.9,z1],[bx+bw+.4,by+1.9,z1],[bx+bw+.4,by+bd/2,z2],[bx-.4,by+bd/2,z2]],'#777c7a',[0,-.4,1]],
   [[[bx+bw,by,bh],[bx+bw,by+bd,bh],[bx+bw,by+bd-1.9,z1],[bx+bw,by+bd/2,z2],[bx+bw,by+1.9,z1]],'#a5483b',[1,0,0]],
   [[[bx-.4,by+bd-1.9,z1],[bx+bw+.4,by+bd-1.9,z1],[bx+bw+.4,by+bd/2,z2],[bx-.4,by+bd/2,z2]],'#7d8280',[0,.4,1]],[[[bx-.4,by+bd+.3,bh-.1],[bx+bw+.4,by+bd+.3,bh-.1],[bx+bw+.4,by+bd-1.9,z1],[bx-.4,by+bd-1.9,z1]],'#737876',[0,1,.6]]]);
  const win=(put,a,z,w,h)=>paint(patch(put,a-.14,z-.14,w+.28,h+.28),tone('#ebe5d6'))+paint(patch(put,a,z,w,h),dark)+lines([[put(a+w/2,z),put(a+w/2,z+h)],[put(a,z+h/2),put(a+w,z+h/2)]],tone('#ebe5d6'),.12),bf=front(by+bd+.03),br=right(bx+bw+.03);
  art+=[0,1,2,3,4].filter(i=>i!==2).flatMap(i=>[win(bf,bx+1+i*2.9,.7,1.4,1.4),win(bf,bx+1+i*2.9,2.8,1.4,1.2)]).join('')+paint(patch(bf,bx+6.1,.02,2.8,2.4),tone('#ebe5d6'))+paint(patch(bf,bx+6.35,.02,2.3,2.15),tone('#8a3b30'))+win(bf,bx+6.8,2.8,1.4,1.2)+[0,1,2].map(i=>win(br,by+1+i*2.8,.7,1.4,1.4)+win(br,by+1+i*2.8,2.8,1.4,1.2)).join('')+win(br,by+3.8,bh+.7,1.4,1.2)+line([[bx,by+bd+.05,bh-.2],[bx+bw+.05,by+bd+.05,bh-.2]],tone('#ebe5d6'),.24);
  art+=grove([[20,16.6,.8]],tone,'#6f9a58');
  // The hall: walls of glass that lean out, a roof of steel triangles.
  const x0=22,x1=56,y0=4,y1=19,h0=7.4,h1=9.6,lean=.9,nx=12;
  art+=panes([[[x1,y1,.03],[x1+4.4,y1-1.8,.03],[x1+4.4,y0-1,.03],[x1,y0,.03]]],shadow);
  const F=(t,z)=>[x0+(x1-x0)*t,y1+lean*z/h0,z],R=(t,z)=>[x1+lean*z/h1,y0+(y1-y0)*t,z],rh=t=>h1+(h0-h1)*t;
  art+=paint([F(0,0),F(1,0),[x1+lean,y1+lean,h0],[x0,y1+lean,h0]],glow?'#e8c283':tone('#8fb4bf'))+paint([R(0,0),R(1,0),[x1+lean,y1+lean,h0],[x1+lean,y0,h1]],glow?'#cfa566':tone('#6f929d'));
  // Planes that hang inside, seen through the glass.
  const inside=(t,z,s,c)=>{const [x,y]=F(t,z);return line([[x-2.2*s,y,z+.3*s],[x+2.2*s,y,z-.2*s]],c,.62*s)+line([[x-1.2*s,y,z+1.1*s],[x+1*s,y,z-1.3*s]],c,.42*s)+line([[x-2.1*s,y,z+.3*s],[x-2.4*s,y,z+1.1*s]],c,.4*s)};
  const ghost=glow?'#8a6638':tone('#5b7f8c');
  art+=inside(.16,4.6,1.1,ghost)+inside(.42,3.6,1.35,ghost)+inside(.66,5,1,ghost)+inside(.86,3.4,1.1,ghost);
  const mesh=[];for(let i=0;i<nx;i++){const a=i/nx,b=(i+1)/nx,m=(a+b)/2;for(const [p,q] of [[0,h0/2],[h0/2,h0]])mesh.push([F(a,p),F(m,q),F(b,p)])}
  mesh.push([F(0,h0/2),F(1,h0/2)]);for(let i=0;i<5;i++){const a=i/5,b=(i+1)/5,m=(a+b)/2;for(const [p,q] of [[0,.5],[.5,1]])mesh.push([R(a,p*rh(a)),R(m,q*rh(m)),R(b,p*rh(b))])}
  art+=lines(mesh,tone('#e9ece8',glow?1.35:1),.17);
  const roofAt=(t,u)=>[x0-.4+(x1+lean+.8-x0)*t,y0-.4+(y1+lean+.9-y0)*u,rh(u)+.25],cells=[],ribs=[];
  for(let i=0;i<nx;i++)for(let j=0;j<5;j++){const a=i/nx,b=(i+1)/nx,c=j/5,d=(j+1)/5;cells.push([[roofAt(a,c),roofAt(b,c),roofAt(b,d),roofAt(a,d)],(i+j)%2?'#c3cbc9':'#cdd4d1',up]);ribs.push([roofAt(a,d),roofAt((a+b)/2,c),roofAt(b,d)])}
  art+=form(cells)+lines(ribs,tone('#eef0ec',glow?1.2:1),.13)+lines([[roofAt(0,1),roofAt(1,1),roofAt(1,0)]],tone('#f1f3ef',glow?1.25:1),.5);
  // The low entrance with the name, and the small tower.
  art+=form(cube(30,20.4,17,2.4,0,2.8,'#d3d3ca','#b9bab1'))+panes(grid(front(22.83),30.4,.1,16.2,1.5,11,1,.84,1),dark)+form(cube(30,22.8,17,.2,1.6,1.2,'#33525f'))+onSign('MUSEUM OF FLIGHT',30.9,23.04,1.86,.62,.36,on('#eef0ea'),.2);
  art+=firs([[61.6,3.2,1.15],[62,10,1],[61.8,16.6,1.1]],tone)+grove([[58.6,21,.8],[5,18,.75],[12,18,.75]],tone,'#6f9a58');
  // The jumbo in white, the blue and white jet of presidents, and the slim
  // white one with pointed wings.
  art+=jetliner(13,29.6,.16,'#4f7286',{...pal,s:1.5,z:1.1,body:'#e9ebe6',belly:'#5c88a3'});
  const delta=(x,y,turn,s)=>{const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,1.1+h*s],wing=[[4.4,.2],[1.6,.9],[-2.2,3.1],[-3.8,3.3],[-3.6,.2],[-3.6,-.2],[-3.8,-3.3],[-2.2,-3.1],[1.6,-.9],[4.4,-.2]];
   return panes([wing.map(([u,v])=>{const p=at(u,v);return [p[0]+.6,p[1]-.3,.06]})],shadow)+line([at(-4.6,0),at(8,0)].map(([a,b])=>[a+.6,b-.3,.06]),'#05090b55',.5*s)+paint(wing.map(([u,v])=>at(u,v,-.1)),tone('#d5dad8'))+lines([1.2,-1.2,1.9,-1.9].map(v=>[at(-2.6,v,-.2),at(-3.7,v,-.2)]),tone('#8b979b'),.42*s)+line([at(-4.4,0,.12),at(5.6,0,.12)],tone('#eef0ec'),.74*s)+line([at(5.4,0,.1),at(7.4,0,-.02)],tone('#eef0ec'),.42*s)+line([at(7.4,0,-.02),at(8.2,0,-.08)],tone('#d5dad8'),.18*s)+line([at(-3.6,0,.36),at(4.8,0,.36)],tone('#fbfbf7'),.2*s)+paint([at(-1.9,0,.3),at(-4,0,2.1),at(-4.7,0,2.1),at(-4.4,0,.3)],tone('#eef0ec'))+paint([at(-3.3,0,1.45),at(-4,0,2.1),at(-4.7,0,2.1),at(-4.6,0,1.45)],on('#a4574a'))};
  art+=delta(43,29.6,.1,1.25);
  // A bomber of the forties, a yellow biplane and a ladder truck.
  const prop=(x,y,turn,s,c)=>{const k=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*k-v*n)*s,y+(u*n+v*k)*s,.8+h*s],wing=[[.9,.2],[.5,4.4],[-.3,4.4],[-.7,.2],[-.7,-.2],[-.3,-4.4],[.5,-4.4],[.9,-.2]];return panes([wing.map(([u,v])=>{const p=at(u,v);return [p[0]+.4,p[1]-.2,.06]})],shadow)+paint([[-2.7,.1],[-3,1.5],[-3.5,1.5],[-3.4,0],[-3.5,-1.5],[-3,-1.5],[-2.7,-.1]].map(([u,v])=>at(u,v,.2)),tone(c,.9))+paint(wing.map(([u,v])=>at(u,v)),tone(c,.95))+lines([1.3,2.5,-1.3,-2.5].map(v=>[at(-.2,v,.05),at(1.3,v,.05)]),tone(c,.7),.46*s)+lines([1.3,2.5,-1.3,-2.5].map(v=>[at(1.4,v-.5,.05),at(1.4,v+.5,.05)]),tone('#dfe2dc'),.1)+line([at(-3.2,0,.15),at(2.2,0,.15)],tone(c),.8*s)+line([at(-2.6,0,.4),at(1.6,0,.4)],tone(c,1.18),.26*s)+line([at(1.5,0,.3),at(2.1,0,.25)],tone('#4d646e'),.44*s)+paint([at(-2.5,0,.4),at(-3.2,0,1.7),at(-3.7,0,1.7),at(-3.5,0,.3)],tone(c,1.05))};
  art+=prop(24.6,40,-.5,1.35,'#8b9296');
  const by2=(x,y)=>{const y0=on('#d3a43f',1),w=z=>[[x-.5,y-2.4,z],[x+.6,y-2.4,z],[x+.6,y+2.4,z],[x-.5,y+2.4,z]];return panes([w(.05).map(([a,b,c])=>[a+.4,b-.2,c])],shadow)+line([[x-2.6,y,.8],[x+1.1,y,.85]],tone('#4f7286'),.62)+paint(w(.8),tone('#d3a43f',.85))+paint([[x-2.9,y-.8,.9],[x-2.2,y-.8,.9],[x-2.2,y+.8,.9],[x-2.9,y+.8,.9]],y0)+lines([-2,-.8,.8,2].map(v=>[[x,y+v,.8],[x,y+v,2]]),tone('#6d5540'),.12)+paint(w(2),y0)+paint([[x-2.2,y,.9],[x-2.7,y,1.9],[x-3,y,1.9],[x-2.9,y,.9]],on('#a4574a'))+line([[x+1.25,y-.6,.95],[x+1.25,y+.6,.8]],tone('#6d5540'),.18)};
  art+=by2(39,41.4)+by2(48.6,42.6);
  return art+people([[8,22,'#a4574a'],[20.4,21.4,'#4f7286'],[27,22.6,'#c79a48'],[33.6,24.4,'#5f7d63'],[38,24.6,'#d9d4c8'],[39,24.4,'#a4574a'],[49.4,23,'#4f7286'],[33,38,'#c79a48'],[34,38.4,'#8d6a9a'],[43.6,39,'#5f7d63'],[55,41,'#a4574a'],[56,40.6,'#d9d4c8'],[13.6,37.6,'#4f7286'],[14.8,38,'#c79a48']],tone,glow)+lamps([[3,24.4],[24,24.4],[52.6,24.4],[61,24.4]],tone,glow,3.6)+lines([[[1,46.8,1],[63,46.8,1]],[[1,46.8,.5],[63,46.8,.5]],...Array.from({length:21},(_,i)=>[[1+i*3.1,46.8,0],[1+i*3.1,46.8,1.1]])],tone('#c9cdc8'),.12);
 }},
 // The University of Washington: the old library in its Gothic dress over a
 // square of red brick, with cherry trees in bloom and the round fountain.
 uw:{lot:[60,48],ground:'#739a57',scale:1.5,draw({form,tone,glow,open}){
  const pi=Math.PI,dark=glow?'#ffdc98':tone('#4d5a5f'),stone='#c9b89c',trim='#e0d4bc',slate='#6f7f7b',L=12,W=36,Y0=4,D=9,yf=Y0+D,H=9.4;
  // The square, laid with lines of light stone.
  let art=paint(slab(3,13,54,19.6),tone('#9c5f4c'))+lines([...Array.from({length:10},(_,i)=>[[3+i*6,13,.03],[3+i*6,32.6,.03]]),...Array.from({length:5},(_,i)=>[[3,13+i*4.9,.03],[57,13+i*4.9,.03]])],tone('#c9ab94'),.16)+lines([...Array.from({length:26},(_,i)=>[[4+i*2.1,13,.025],[4+i*2.1,32.6,.025]])],tone('#8d5342'),.09);
  // Halls of brick to the left and the right of the library.
  const hall=(x,y,w,d,h)=>panes([shade(x+w,y,d,h,60)],shadow)+form([...cube(x,y,w,d,0,h,'#a2654f','#5f6e6a'),...pitched(flat,x-.3,y+d+.3,w+.6,d+.6,h,2.4,slate,'#a2654f')])+panes([...Array.from({length:Math.round(w/1.7)*2},(_,i)=>{const n=Math.round(w/1.7),c=i%n,k=(i-c)/n;return arch(front(y+d+.03),x+.5+c*(w-.6)/n,.7+k*(h-.9)/2,.8,1.7)}),...Array.from({length:Math.round(d/1.7)*2},(_,i)=>{const n=Math.round(d/1.7),c=i%n,k=(i-c)/n;return arch(right(x+w+.03),y+.4+c*(d-.6)/n,.7+k*(h-.9)/2,.8,1.7)})],dark)+line([[x,y+d+.04,h/2+.2],[x+w+.04,y+d+.04,h/2+.2],[x+w+.04,y,h/2+.2]],tone(trim),.2);
  art+=panes([shade(L+W,Y0,D,4,60)],shadow)+hall(1.4,3,8.4,7,6)+hall(50.4,3,8.2,7,6);
  // The library: tall windows between buttresses, and its steep roof.
  art+=form([...cube(L,Y0,W,D,0,H,stone,'#5f6e6a'),...pitched(flat,L,yf,W,D,H,5,slate,stone)])+lines(Array.from({length:17},(_,i)=>{const x=L+1+i*(W-2)/16;return [[x,yf,H+.05],[x,yf-D/2,H+4.98]]}),tone('#5f6e6a'),.1)+line([[L,Y0+D/2,H+5.05],[L+W,Y0+D/2,H+5.05]],tone('#8b9a95'),.28);
  const n=9,bay=(W-4)/n,F=front(yf+.03);
  for(let i=0;i<n;i++){const x=L+2+i*bay+.75,w=bay-1.5;art+=paint(arch(F,x-.22,3.7,w+.44,5),tone(trim))+paint(arch(F,x,3.8,w,4.7),dark)+lines([[F(x+w/2,3.8),F(x+w/2,8.3)],[F(x+w/4,3.8),F(x+w/4,7.6)],[F(x+w*.75,3.8),F(x+w*.75,7.6)],[F(x,5.4),F(x+w,5.4)]],tone(trim,glow?1.2:1),.12)+(i<3||i>5?paint(arch(F,x+.2,.4,w-.4,2.3),dark):'')}
  art+=form(Array.from({length:n+1},(_,i)=>cube(L+2+i*bay-.38,yf,.76,.8,0,8.6,'#d3c4a8')).flat())+form(Array.from({length:n+1},(_,i)=>{const x=L+2+i*bay,y=yf+.4;return [...ring(x,y,[.46,.46],8.6,[.02,.02],10.6,trim,{n:4,from:pi/4,to:pi/4+2*pi})]}).flat())+line([[L,yf+.05,H],[L+W,yf+.05,H]],tone(trim),.44)+line([[L,yf+.05,3.2],[L+W,yf+.05,3.2]],tone(trim),.24);
  // The gable to the right with a great window.
  const R=right(L+W+.03);
  art+=paint(arch(R,Y0+2.7,2.4,3.6,7.6),tone(trim))+paint(arch(R,Y0+2.95,2.5,3.1,7.2),dark)+lines([1,2].map(k=>[R(Y0+2.95+k*3.1/3,2.5),R(Y0+2.95+k*3.1/3,9)]).concat([[R(Y0+2.95,5.4),R(Y0+6.05,5.4)]]),tone(trim,glow?1.2:1),.14)+form([[L+W-.9,yf-.9],[L+W-.9,Y0-.3],[L-.3,yf-.9]].flatMap(([x,y])=>[...cube(x,y,1.3,1.3,0,11.2,'#d3c4a8'),...ring(x+.65,y+.65,[.9,.9],11.2,[.02,.02],14,trim,{n:4,from:pi/4,to:pi/4+2*pi})]));
  // The porch with three doors and wide steps.
  const px=L+2+3*bay-.2,pw=3*bay+.4;
  art+=form([...cube(px,yf,pw,1.7,0,3.7,'#d3c4a8'),...cube(px-.15,yf-.1,pw+.3,2,3.7,.4,trim)])+panes([0,1,2].map(i=>arch(front(yf+1.73),px+.55+i*pw/3,.3,pw/3-1.1,2.9)),glow?'#ffdc98':tone('#5a4a3c'))+form([...cube(px-.8,yf+1.7,pw+1.6,.8,0,.5,'#cfc6b2'),...cube(px-1.2,yf+2.5,pw+2.4,.8,0,.25,'#cfc6b2')]);
  // Three tall slabs of brick.
  const slabs=[[5.4,17.2,17.5],[8.4,19.4,15.6],[5.8,21.8,16.6]];
  art+=panes(slabs.map(([x,y,h])=>[[x+1.8,y+1.4,.04],[x+1.8+h*.36,y+1.4-h*.15,.04],[x+1.8+h*.36,y-h*.15,.04],[x+1.8,y,.04]]),shadow)+slabs.map(([x,y,h])=>form(prism([[x,y],[x+1.9,y+.2],[x+1.7,y+1.5],[x+.2,y+1.5]],0,h,'#96543f','#b98a72'))+lines([1,2,3,4].map(k=>[[x+.2+.03,y+1.52,k*h/5],[x+1.72,y+1.52,k*h/5],[x+1.92,y+.2,k*h/5]]),tone('#80452f'),.12)).join('');
  // The lawn with its paths, the cherry trees and the fountain.
  const fx=43,fy=40.4;
  art+=paint([[0,38,.03],[33,38.6,.03],[33,41.2,.03],[0,40.6,.03]],tone('#c9b995'))+paint([[27,32.6,.03],[31,32.6,.03],[36,38,.03],[33.4,40,.03]],tone('#c9b995'))+paint([[50,42,.03],[60,44,.03],[60,41.4,.03],[51,39.4,.03]],tone('#c9b995'))+paint(oval(fx,fy,9.2,6.9,.03,28),tone('#c9b995'))+form([...ring(fx,fy,[7.4,5.5],.03,[7.4,5.5],.6,'#b3a892',{n:28}),disc(fx,fy,7.4,5.5,.6,'#d3cab6',28),disc(fx,fy,6.8,5,.61,glow?'!#4f8ea0':'#4a8a96',28)])+panes([oval(fx,fy,4,2.9,.63,20)],glow?'#6fa9b8':tone('#6aa3ad'));
  const foam=[tone('#dbe9ea',glow?1.45:1),tone('#f3f8f7',glow?1.55:1)],jet=(x,y,h,w,k)=>'<g class="jet j'+k%4+(open?' runs':'')+'">'+paint([[x-w*.5,y+w*.3,.6],[x-w*.36,y+w*.22,h*.78],[x,y,h],[x+w*.36,y-w*.22,h*.78],[x+w*.5,y-w*.3,.6]],glow?'#dcecef55':'#eef6f544')+paint([[x-w*.2,y+w*.12,.6],[x-w*.07,y+w*.04,h*.96],[x+w*.07,y-w*.04,h*.96],[x+w*.2,y-w*.12,.6]],foam[1])+'</g>';
  art+=[[-3.2,-1.4],[0,-2.4],[3.2,-1.4]].map(([a,b],i)=>jet(fx+a,fy+b,3,.8,i)).join('')+jet(fx,fy,8.6,1.7,2)+[[-3.4,1.2],[0,2.3],[3.4,1.2]].map(([a,b],i)=>jet(fx+a,fy+b,3,.8,i+1)).join('');
  const cherry=(list)=>grove(list.map(([x,y,s,k])=>[x,y,s,k?'#e0b3bd':'#d49aa8']),tone);
  art+=people([[18,20,'#6a5a94'],[19.4,20.6,'#d9d4c8'],[25,18.6,'#a4574a'],[29,24,'#6a5a94'],[30.2,24.4,'#c79a48'],[34,21,'#4f7286'],[38,27.6,'#6a5a94'],[41,19.6,'#5f7d63'],[14,28.6,'#c79a48'],[22,29.6,'#6a5a94'],[53,27,'#a4574a'],[36,31,'#d9d4c8'],[11,39.4,'#4f7286'],[24.6,39.6,'#6a5a94']],tone,glow)+lamps([[13.6,17],[13.6,31],[34,31.4],[55,18]],tone,glow);
  art+=cherry([[3,35.6,1.05],[9,36,1,1],[15,35.8,1.05],[21,36,1,1],[4.6,43.8,1.05,1],[11,44,1.05],[17,43.8,1,1],[23.4,44.2,1.05],[29.6,44.4,1,1]]);
  return art+people([[34.6,45.4,'#c79a48'],[35.8,45.8,'#6a5a94'],[52,44.6,'#a4574a'],[13.6,46.4,'#d9d4c8'],[14.8,46.8,'#4f7286']],tone,glow)+firs([[56.8,35,1.1],[57.6,46,1]],tone);
 }},
 // Gas Works Park: the rusty towers of the old gas plant on the green point,
 // the kite hill with its sundial, and boats on Lake Union.
 gasworks:{lot:[58,46],ground:'#739a57',scale:1.45,draw({form,tone,glow,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,rust='#8f5f45',old='#7a6250',gray='#8a837a',path='#c9b995';
  // The lake wraps around the front and the right.
  const shore=[[0,35],[6,34],[12,36.4],[19,35.6],[26,37.6],[33,36.6],[40,34.4],[46,29.6],[49,23],[48.4,15],[50.6,8],[50,0]],curve=(()=>{const p=i=>shore[Math.max(0,Math.min(shore.length-1,i))];return shore.slice(1).flatMap((_,i)=>Array.from({length:5},(_,k)=>{const t=k/5,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3))})).concat([shore.at(-1)])})();
  let art=paint([...curve.map(p=>[...p,.02]),[58,0,.02],[58,46,.02],[0,46,.02]],tone('#35606e'))+lines([curve.map(([x,y])=>[Math.max(.35,x),Math.max(.35,y),.05])],tone('#b3a892'),.7)+crests([[3,40],[12,43,3],[22,41],[30,44.4,3],[40,41.6],[47,36.6,3],[54,31],[52.6,20],[54,10.4],[53.4,3.4]],tone('#6b939d'));
  // The mound: rings of grass that rise to the sundial, with a path around it.
  const mx=13.4,my=17,ring2=(r0,z0,r1,z1)=>ring(mx,my,[r0*1.12,r0],z0,[r1*1.12,r1],z1,'#739a57',{n:36}).map(([p,c,o])=>[p,c,[o[0],o[1],1.2]]);
  art+=grove([[2.4,3.4,.95],[7,2.4,.9],[20.6,2.6,.95],[25.4,2,.85]],tone,'#6f9a4e')+firs([[13.6,2,1]],tone)+paint(oval(mx+1.6,my-.7,12.8,11,.03,36),'#05090b2e')+form([...ring2(11.4,.02,10,1.3),...ring2(10,1.3,7.4,4),...ring2(7.4,4,4.6,6.2),...ring2(4.6,6.2,2.6,7),disc(mx,my,2.92,2.6,7,'#cbbfa4',28)]);
  const up2=r=>r>10?.02+(11.4-r)*.914:r>7.4?1.3+(10-r)*1.038:r>4.6?4+(7.4-r)*.786:6.2+(4.6-r)*.4,way=(from,to,r0,r1,n=30)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=from+(to-from)*t,r=r0+(r1-r0)*t;return [mx+r*1.12*Math.cos(a),my+r*Math.sin(a),up2(r)+.06]});
  art+=lines([[[6.6,31.2,.05],[4.6,28.6,.05],...way(2.4,.75,11.3,7,22),...way(.75,2.2,6.8,2.7,18)]],tone(path),.9)+paint(oval(mx,my,1.9,1.7,7.03,24),tone('#a8755a'))+lines([Array.from({length:7},(_,i)=>i).map(i=>[mx+1.6*Math.cos(i*pi/6-.2),my+1.45*Math.sin(i*pi/6-.2),7.05])],tone('#e0d4bc'),.14)+paint([[mx-.2,my,7.05],[mx+.9,my+.3,7.05],[mx-.2,my,8.3]],tone('#5f5146'));
  // The towers: rust in rings, with ladders, landings and thick pipes.
  const tower=(x,y,r,h,c,{cone=0,rings=Math.round(h/2.2)}={})=>form([...ring(x,y,[r,r],0,[r,r],h,c,{n:18}),...(cone?ring(x,y,[r,r],h,[r*.35,r*.35],h+cone,c,{n:18}).map(([p,q,o])=>[p,q,[o[0],o[1],.8]]):[]),disc(x,y,cone?r*.35:r,cone?r*.35:r,h+cone,'#9d8a78',18)])+lines(Array.from({length:rings},(_,k)=>Array.from({length:10},(_,i)=>{const a=-.62+i*.363;return [x+(r+.03)*Math.cos(a),y+(r+.03)*Math.sin(a),(k+1)*h/(rings+1)]})),tone('#5f4636'),.17)+lines([[x+(r+.05)*Math.cos(.5),y+(r+.05)*Math.sin(.5),.2],[x+(r+.05)*Math.cos(.68),y+(r+.05)*Math.sin(.68),.2]].map(([a,b])=>[[a,b,.2],[a,b,h]]),tone('#c4b49c'),.09);
  const landing=(x,y,r,z)=>form([...ring(x,y,[r,r],z,[r,r],z+.22,'#5a4c42',{n:18}),disc(x,y,r,r,z+.22,'#6f6055',18)])+lines([Array.from({length:19},(_,i)=>[x+r*Math.cos(i*pi/9),y+r*Math.sin(i*pi/9),z+1.05])],tone('#4d423a'),.12)+lines(Array.from({length:9},(_,i)=>{const a=-.6+i*.4;return [[x+r*Math.cos(a),y+r*Math.sin(a),z+.2],[x+r*Math.cos(a),y+r*Math.sin(a),z+1.05]]}),tone('#4d423a'),.1),pipe=(list,w=.6,c=old)=>line(list,tone(c,.72),w)+line(list.map(([x,y,z])=>[x-.08,y,z+.1]),tone(c,1.1),w*.45);
  art+=panes([[[30,12,.04],[47,5.6,.04],[47,4,.04],[30,8,.04]],[[41,19,.04],[48,16.4,.04],[48,12.6,.04],[41,15,.04]]],shadow)+paint(bend([[25,9],[30,4.4],[40,4],[45.4,9],[45,17],[41,21.6],[32,22],[26.4,17]],.03),tone('#a39c86'));
  art+=tower(30.4,8.4,1.5,11.4,gray)+tower(34.6,7,1.9,16.4,rust,{cone:1.3})+tower(39.6,8,1.9,17.8,'#99664a',{cone:1.3})+landing(39.6,8,2.7,12.2)+pipe([[34.6,7,14.4],[36.4,8.6,15.4],[39.6,8,15]],.7)+pipe([[30.4,8.4,11.4],[30.4,8.4,12.8],[34.6,7,12.8]],.62,gray);
  art+=tower(43,11.4,1.4,10.6,gray,{cone:.8})+pipe([[43,11.4,9],[41.4,10.4,9.6],[39.6,8.6,9.6]],.55)+tower(30,14.6,1.8,13.4,'#99664a',{cone:1.1})+landing(30,14.6,2.5,8.8)+tower(35,13.4,2,15,rust,{cone:1.2})+pipe([[30,14.6,11.6],[32,14.8,12.6],[35,13.4,12.4]],.7)+pipe([[35,13.4,16],[35.8,12.6,17.2],[38.4,9.6,17.2],[39.6,8.4,16.6]],.55,gray)+landing(35,13.4,2.8,10);
  art+=tower(40,14.8,1.7,12.4,old,{cone:1})+pipe([[35,14.6,7],[37.4,15.4,7.4],[40,14.8,7]],.62)+pipe([[41,16.2,.4],[42.6,17.2,.5],[42.6,17.2,4.2],[41.2,15.8,4.6]],.6,rust);
  // Low tanks with a fence around them all.
  art+=form([...ring(31,19,[1.5,1.5],0,[1.5,1.5],3.4,gray,{n:16}),disc(31,19,1.5,1.5,3.4,'#a39a90',16),...ring(36,18.8,[1.8,1.8],0,[1.8,1.8],4.2,rust,{n:16}),disc(36,18.8,1.8,1.8,4.2,'#a57a5c',16)])+pipe([[31.9,19.6,2.6],[34.4,19.8,2.8]],.5);
  const fence=[[26.4,18],[31.6,22.6],[41,22.2],[45.8,17.4],[46,9.4]];
  art+=lines([fence.map(([x,y])=>[x,y,1.5]),fence.map(([x,y])=>[x,y,.8]),...fence.slice(1).flatMap(([x,y],i)=>{const [a,b]=fence[i],n=Math.round(Math.hypot(x-a,y-b)/1.6);return Array.from({length:n},(_,k)=>[[a+(x-a)*k/n,b+(y-b)*k/n,0],[a+(x-a)*k/n,b+(y-b)*k/n,1.55]])})],tone('#4f5a56'),.12);
  art+=grove([[1.8,25.4,.85],[21,27,.8]],tone,'#6f9a4e');
  // The play barn: machines in red, blue and yellow under a wide roof.
  const px=24.6,py=26.6;
  art+=panes([shade(px+11,py,6,4.6,58)],shadow)+paint(slab(px,py,11,6,.04),tone('#b7ad98'))+form([...cube(px+1.4,py+1,2.4,1.8,0,1.7,'#a4574a'),...cube(px+5,py+1.2,2,2,0,2,'#4f7286'),...cube(px+8,py+1,1.8,2,0,1.5,'#c79a48')])+lines([[[px+3.8,py+1.8,1.2],[px+5,py+1.8,1.2]],[[px+7,py+2,1.1],[px+8,py+2,1.1]]],tone('#5f7d63'),.4)+form(ring(px+2.4,py+4,[.9,.9],0,[.9,.9],1.3,'#5f7d63',{n:14}).concat([disc(px+2.4,py+4,.9,.9,1.3,'#7f9d83',14)]))+lines([[0,6],[3.7,6],[7.3,6],[11,6],[11,0],[11,3]].map(([a,b])=>[[px+a,py+b,0],[px+a,py+b,3.8]]),tone('#7a5a42'),.32)+form(pitched(flat,px-.6,py+6.5,12.2,7,3.8,2.2,'#7a6a5c','#7a5a42'))+lines(Array.from({length:8},(_,i)=>[[px+.6+i*1.5,py+6.5,3.84],[px+.6+i*1.5,py+3,6]]),tone('#69594c'),.12);
  // Paths, picnic blankets, trees and people. Two kites over the hill.
  art+=paint([[0,30.4,.04],[8,30.8,.04],[16,31,.04],[24,29.8,.04],[24,31.1,.04],[16,32.3,.04],[8,32.1,.04],[0,31.7,.04]],tone(path))+lines([[[36.6,30,.04],[41.4,27,.04],[46,21,.04]]],tone(path),1.3)+panes([slab(18.6,32.8,1.7,1.2,.05)],tone('#a4574a'))+panes([slab(39.4,29.6,1.6,1.2,.05)],tone('#d3c08a'));
  const kite=(x,y,z,c,k)=>{const at=flatly(x,y,z,1.5);return line([[k[0],k[1],k[2]],[(k[0]+x)/2+.6,(k[1]+y)/2+.4,(k[2]+z)/2-1.2],at([0,-.8])],tone('#c9cfcb'),.07)+paint([[0,1],[.72,.15],[0,-1.1]].map(at),on(c,.86))+paint([[0,1],[-.72,.15],[0,-1.1]].map(at),on(c,1.1))+lines([[[0,-1.1],[.3,-1.7],[0,-2.2],[.3,-2.8]].map(at)],on(c),.14)};
  art+=firs([[46.8,3.2,.9]],tone)+people([[mx-1.4,my+1.5,'#4f7286',7],[mx+1.9,my+1,'#c79a48',7],[mx-3.4,my+4.6,'#a4574a',up2(5.6)],[mx+5.6,my+5,'#5f7d63',up2(7.1)],[5,31.6,'#d9d4c8'],[6.2,31.8,'#a4574a'],[17,33,'#4f7286'],[18.2,34.2,'#c79a48'],[24,31.6,'#8d6a9a'],[38.6,30.6,'#5f7d63'],[42.4,26.2,'#a4574a'],[27.4,34.6,'#4f7286'],[31,34.4,'#c79a48']],tone,glow)+kite(8.4,14,15.6,'#b5583f',[mx-1.4,my+1.5,8.1])+kite(18,11.6,17,'#d3a43f',[mx+1.9,my+1,8.1]);
  // A seaplane, sailboats and kayaks on the lake.
  const sx=33,sy=41.8,wing=(a,b,z)=>[sx+a,sy+b,z];
  art+=panes([[wing(-.2,-3.6,.05),wing(1.4,-3.6,.05),wing(1.4,3.6,.05),wing(-.2,3.6,.05)].map(([x,y,z])=>[x+.9,y-.4,z])],shadow)+lines([-1,1].map(b=>[wing(-1.8,b,.25),wing(2.2,b,.25)]),tone('#d9dcd6'),.55)+lines([[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[wing(a,b,.4),wing(a*.6,b*.3,1.4)]),tone('#8b979b'),.16)+line([wing(-3.4,0,1.75),wing(2.3,0,1.6)],tone('#eceeea'),1.05)+line([wing(-3.2,0,1.5),wing(2,0,1.36)],on('#a4574a',.95),.3)+line([wing(.8,.42,1.95),wing(1.6,.42,1.95)],tone('#33464f'),.42)+paint([wing(-3.2,-1.4,2),wing(-2.5,-1.4,2),wing(-2.5,1.4,2),wing(-3.2,1.4,2)],tone('#d9dcd6'))+paint([wing(-2.6,0,2),wing(-3.4,0,3.5),wing(-4,0,3.5),wing(-3.8,0,1.9)],on('#a4574a'))+form(prism([wing(-.4,-3.8),wing(1.2,-3.8),wing(1.2,3.8),wing(-.4,3.8)].map(p=>p.slice(0,2)),2.5,.2,'#e6e8e3','#f1f2ed'))+panes([[wing(-.4,2.7,2.72),wing(1.2,2.7,2.72),wing(1.2,3.8,2.72),wing(-.4,3.8,2.72)],[wing(-.4,-3.8,2.72),wing(1.2,-3.8,2.72),wing(1.2,-2.7,2.72),wing(-.4,-2.7,2.72)]],on('#a4574a'))+line([wing(2.75,-.8,2),wing(2.75,.8,1.2)],tone('#4a5257'),.13);
  return art+boat(53,14.4,'#4f7286',{sail:'#e7e0cf',size:1.15})+boat(8,41,'#d8d2c4',{sail:'#c98a4e',size:1.2})+boat(50.6,38.4,'#a4574a',{sail:'#e7e0cf',size:-1.25})+boat(19.4,44,'#d8d2c4',{sail:'#5f86a0',size:1});
 }},
 // The Ballard Locks: two chambers that lift boats from the sound to the lake,
 // the dam with its gates, the fish ladder and the gardens.
 locks:{lot:[62,48],ground:'#739a57',scale:1.45,draw({form,tone,glow,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4d646e'),stone='#c3beb0',deck='#d3cec0',W=2.6,hi=1.9,sea=tone('#2f5c6b'),lake=tone('#3b7080'),x0=17,x1=48;
  // The garden bank at the back stands level with the walls.
  let art=form([[[[0,0,W],[62,0,W],[62,12,W],[0,12,W]],'#739a57',up],[[[62,0,0],[62,12,0],[62,12,W],[62,0,W]],'#6b6454',[1,0,0]]]);
  // Water: low to the left, high to the right.
  art+=paint([[0,12,.03],[x0,12,.03],[x0,42,.03],[0,42,.03]],sea)+paint([[x1,12,hi],[62,12,hi],[62,42,hi],[x1,42,hi]],lake)+paint([[62,12,0],[62,42,0],[62,42,hi],[62,12,hi]],tone('#2b5562'));
  art+=lines([[1.6,18],[7,24,2.6],[3,31],[10.6,16],[9.6,36,2.6]].map(([x,y,w=2])=>[[x,y,.06],[x+w,y,.06]]),tone('#6b939d'),.14)+lines([[52,16],[56.6,21,2.6],[51,30],[57,35],[53,39.6]].map(([x,y,w=2])=>[[x,y,hi+.03],[x+w,y,hi+.03]]),tone('#7aa3ab'),.14);
  // Paths, lawn beds and the white house of the engineers.
  art+=paint(slab(0,9.4,62,2.6,W+.02),tone('#c9bfa8'))+paint([[24,9.4,W+.02],[27.4,9.4,W+.02],[27.4,6.6,W+.02],[24,6.6,W+.02]],tone('#c9bfa8'));
  const hx=17,hy=1.4,hw=17.4,hd=5,hh=5,F=front(hy+hd+.03),R=right(hx+hw+.03);
  art+=panes([shade(hx+hw,hy,hd,hh,62).map(([x,y])=>[x,y,W+.03])],shadow)+form([...cube(hx,hy,hw,hd,W,hh,'#dcd6c6'),...cube(hx-.3,hy-.3,hw+.6,hd+.6,W+hh,.45,'#eae5d8'),...pitched(flat,hx,hy+hd,hw,hd,W+hh+.45,1.9,'#a0614c','#a0614c',{hip:2.4})])+panes([...Array.from({length:8},(_,i)=>i).filter(i=>i!==3&&i!==4).flatMap(i=>[arch(F,hx+.7+i*2.1,W+.4,1.2,2),patch(F,hx+.8+i*2.1,W+3,1,1.3)]),patch(F,hx+7.1,W+3,1,1.3),patch(F,hx+9.3,W+3,1,1.3),arch(F,hx+7.7,W,2,2.6),...[0,1].flatMap(i=>[arch(R,hy+.7+i*2.1,W+.4,1.2,2),patch(R,hy+.8+i*2.1,W+3,1,1.3)])],dark)+line([[hx,hy+hd+.05,W+2.75],[hx+hw+.05,hy+hd+.05,W+2.75],[hx+hw+.05,hy,W+2.75]],tone('#f0ece0'),.24);
   // Trees on the bank stand higher than the lot.
  const lift=art2=>'<g transform="translate(0 '+(-W*.7648).toFixed(2)+')">'+art2+'</g>';
  art+=lift(firs([[3,3,1.2],[8.4,2.4,1.05],[41.6,2.6,1.1],[58.6,2.8,1.2]],tone)+grove([[13,4,.9,'#c98a9c'],[37.6,4.4,.85],[47,3.4,1],[52.8,4.2,.95,'#c98a9c'],[5,7,.8],[56,7.6,.75]],tone,'#6f9a4e')+panes([[11,7.6],[15,7.9],[30,7.9],[34,7.6],[44,7.8],[49.6,7.7]].map(([x,y])=>oval(x,y,1.7,.7,.05,12)),tone('#a4574a'))+panes([[11.4,7.5],[30.4,7.8],[44.4,7.7]].map(([x,y])=>oval(x,y,.9,.4,.07,10)),tone('#e0bc62'))+people([[21,10.6,'#4f7286'],[22.4,10.8,'#a4574a'],[29,10.4,'#c79a48'],[36,10.8,'#d9d4c8'],[37.2,10.5,'#5f7d63'],[46,10.7,'#8d6a9a'],[8,10.6,'#c79a48']],tone,glow)+lamps([[16,9.6],[40,9.6],[54,9.6]],tone,glow));
  // A wall between two waters, and the inside of a chamber.
  const pier=(y,d,from=x0-3,to=x1+3)=>form(cube(from,y,to-from,d,0,W,stone,deck))+lines([[[from,y+d,W+.03],[to,y+d,W+.03]],[[from,y,W+.03],[to,y,W+.03]]],tone('#a9a396'),.14)+lines(Array.from({length:Math.floor((to-from)/3.4)},(_,i)=>[[from+2+i*3.4,y+d/2,W],[from+2+i*3.4,y+d/2,W+.45]]),tone('#5b6468'),.3);
  // A pair of gates that meet in a point, with a walkway on top.
  const gate=(x,y,d,open)=>{const m=y+d/2,top=W+.1,leaf=(a,b)=>paint([[...a,0],[...b,0],[...b,top],[...a,top]],tone('#4b6660'))+lines([.35,.7].map(k=>[[...a,top*k],[...b,top*k]]),tone('#6a8780'),.14)+line([[...a,top],[...b,top]],tone('#c9a24e'),.4);return open?leaf([x,y+.1],[x+d*.56,y+.35])+leaf([x,y+d-.1],[x+d*.56,y+d-.35]):leaf([x,y],[x+1.5,m])+leaf([x+1.5,m],[x,y+d])};
  const high=(a,b,c,d)=>paint([[a,b,hi],[c,b,hi],[c,d,hi],[a,d,hi]],lake);
  // The large chamber: full, open to the lake, with boats inside.
  const y1=14,d1=8.4,y2=y1+d1,m=2.4,y3=y2+m,d2=5.6,y4=y3+d2;
  art+=form(cube(0,12,62,.01,0,W,stone))+pier(12,y1-12,0,62)+paint([[x0,y1,hi],[x1,y1,hi],[x1,y2,hi],[x0,y2,hi]],lake)+paint([[x0-.02,y1,.03],[x0-.02,y2,.03],[x0-.02,y2,hi],[x0-.02,y1,hi]],tone('#244852'))+lines([[21,16.4],[31,20.8,3],[41,15.6]].map(([x,y,w=2])=>[[x,y,hi+.03],[x+w,y,hi+.03]]),tone('#7aa3ab'),.14);
  const float=(z,s)=>'<g transform="translate(0 '+(-z*.7648).toFixed(2)+')">'+s+'</g>';
  const cruiser=(x,y,c,s=1)=>form([...prism([[x-3*s,y-.9*s],[x+1.6*s,y-.9*s],[x+3.4*s,y],[x+1.6*s,y+.9*s],[x-3*s,y+.9*s]],.05,.95*s,c,'#efece2'),...cube(x-1.9*s,y-.6*s,2.9*s,1.2*s,.95*s,.75*s,'#f1efe6'),...cube(x-1.3*s,y-.45*s,1.5*s,.9*s,1.7*s,.55*s,'#e3e0d4')])+line([[x-1.7*s,y+.62*s,1.35*s],[x+.8*s,y+.62*s,1.35*s]],glow?'#ffdc98':tone('#33464f'),.32*s);
  art+=gate(x0,y1,d1)+float(hi,boat(23.4,16.2,'#a4574a',{sail:'#e7e0cf',size:1.15})+cruiser(32,16,'#4f7286',1.1)+cruiser(26,20,'#d9d4c8',.95)+boat(37,19.8,'#4f7d68',{size:1.3})+boat(42.6,16.8,'#d9d4c8',{sail:'#c98a4e',size:1.1}))+gate(x1-4.6,y1,d1,true);
  // The small one: drained to the sea, closed toward the lake.
  art+=pier(y2,m)+high(x1+3,y2,62,y3)+high(x1,y3,62,y4)+paint([[x0,y3,.04],[x1-12,y3,.04],[x1-12,y4,.04],[x0,y4,.04]],sea)+paint([[x1-12,y3,hi],[x1,y3,hi],[x1,y4,hi],[x1-12,y4,hi]],lake)+gate(x1-13.4,y3,d2)+gate(x0,y3,d2,true)+boat(25,y3+1.7,'#d9d4c8',{sail:'#e7e0cf',size:1})+cruiser(31,y3+1.6,'#5f7d63',.72);
  const y5=y4+1.8,sx=30,sd=8,n=5,each=sd/n,yb=y5+sd;
  art+=pier(y4,1.8)+high(x1+3,y4,62,y5)+high(sx+3,y5,62,yb);
  // The dam: water slides over it between piers, below a row of gates.
  art+=form(cube(x0+4,y5,sx-x0-4,.1,0,.1,stone))+paint([[x0-3,y5,.03],[sx,y5,.03],[sx,y5+sd,.03],[x0-3,y5+sd,.03]],sea);
  art+=paint([[sx+3,y5,hi],[sx+3,y5+sd,hi],[sx+1.6,y5+sd,hi-.2],[sx-1.4,y5+sd,.06],[sx-1.4,y5,.06],[sx+1.6,y5,hi-.2]],tone('#a9cdd2',glow?1.2:1))+lines(Array.from({length:14},(_,i)=>{const y=y5+.4+i*sd/14;return [[sx+1.6,y,hi-.16],[sx-1.4,y,.1]]}),tone('#e3eff0',glow?1.2:1),.16)+panes([bend([[sx-1.2,y5+.2],[sx-2.6,y5+1.6],[sx-3.6,y5+3.4],[sx-2.8,y5+5],[sx-3.8,y5+6.6],[sx-1.2,y5+sd-.2]],.07)],tone('#dcebeb',glow?1.2:1));
  art+=form(Array.from({length:n+1},(_,i)=>cube(sx-.6,y5+i*each-.25,4.2,.5,0,3.9,'#cbc6b8',deck)).flat())+form(cube(sx+1.9,y5-.4,1.1,sd+.8,3.9,.45,'#5f7a80','#8b9fa3'))+lines([[[sx+1.9,y5-.4,5.2],[sx+1.9,y5+sd+.4,5.2]],[[sx+3,y5-.4,5.2],[sx+3,y5+sd+.4,5.2]],...Array.from({length:7},(_,i)=>[[sx+3,y5-.4+i*1.47,4.3],[sx+3,y5-.4+i*1.47,5.2]])],tone('#5f7a80'),.13);
  // The near bank with the steps for the salmon and the room to watch them.
  art+=form([[[[0,yb,W],[62,yb,W],[62,48,W],[0,48,W]],'#739a57',up],[[[62,yb,0],[62,48,0],[62,48,W],[62,yb,W]],'#6b6454',[1,0,0]],[[[0,48,0],[62,48,0],[62,48,W],[0,48,W]],'#7d735f',[0,1,0]]]);
  const fx=15.6,fw=15,fy=yb+.3,fd=2.6,steps=9;
  art+=form(cube(fx,fy,fw,fd,W-.02,.03,'#8f8a7d'))+Array.from({length:steps},(_,i)=>{const x=fx+.3+i*(fw-.4)/steps,w=(fw-.4)/steps-.35;return paint([[x,fy+.3,W+.04],[x+w,fy+.3,W+.04],[x+w,fy+fd-.3,W+.04],[x,fy+fd-.3,W+.04]],tone('#5f97a4'))+line([[x+w+.15,fy+.2,W+.1],[x+w+.15,fy+fd-.2,W+.1]],tone('#e3eff0',glow?1.2:1),.24)}).join('')+lines([[[fx,fy+fd,W+.6],[fx+fw,fy+fd,W+.6]],[[fx,fy,W+.6],[fx+fw,fy,W+.6]]],tone(stone),.3);
  const salmon=(x,y,z,s)=>{const q=flatly(x,y,z,s);return paint([[-1,0],[-.4,.34],[.4,.3],[1,.02],[.4,-.26],[-.4,-.26]].map(q),on('#c9705a'))+paint([[-.9,.02],[-1.5,.42],[-1.35,0],[-1.5,-.38]].map(q),on('#b05c48'))+paint([[-.4,.34],[0,.55],[.2,.32]].map(q),on('#b05c48'))};
  art+=salmon(sx-3.4,y5+2.2,1.5,.62)+salmon(sx-4.4,y5+5.4,1,.55);
  return art+lift(form([...cube(37,41.8,8,3,0,2.3,'#cbc6b8','#8f9a9e')])+panes([...grid(front(44.83),37.4,.5,7.2,1.2,5,1,.8,1),...grid(right(45.03),42,.5,2.6,1.2,2,1,.8,1)],dark)+firs([[3,43.4,1.1],[58.4,43,1.1],[52.6,45.2,.95]],tone)+grove([[9,44.4,.9],[49.4,42.8,.8],[33.4,44.6,.8],[13,42.6,.7]],tone,'#6f9a4e')+people([[17.6,44.4,'#a4574a'],[19,44.8,'#4f7286'],[24,44.6,'#c79a48'],[29,44.6,'#5f7d63'],[30.2,45,'#d9d4c8'],[41,46.4,'#a4574a']],tone,glow)+lamps([[22,45.8],[35.6,46.4]],tone,glow))+boat(7,20.4,'#4f7286',{sail:'#e7e0cf',size:1.3})+boat(5,34,'#a4574a',{sail:'#e7e0cf',size:1.05})+float(hi,cruiser(56,27,'#d9d4c8',.95));
 }},
 // Seattle-Tacoma: runways along the back, piers with planes, the tall window
 // of the main hall, the tower and the train at the front.
 seatac:{lot:[76,58],ground:'#8b9086',scale:1.6,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4f6f7c'),white='#e2e4df',roof='#bfc6c4',pi=Math.PI,pal={tone,on};
  let art=paint(slab(0,0,76,15),tone('#7f9a62'))+paint(slab(0,15.5,76,2.6,.03),tone('#83867f'))+lines([[[13,4,.03],[17,16.8,.03]],[[58,4,.03],[62,16.8,.03]]],tone('#83867f'),2.6);
  for(const y of [3.4,10.4]){art+=paint(slab(0,y-1.7,76,3.4,.05),tone('#4a4f53'))+lines(Array.from({length:14},(_,i)=>[[7+i*4.6,y,.07],[9.4+i*4.6,y,.07]]),tone('#e6e6de'),.24)+lines([-1.1,-.5,.5,1.1].flatMap(v=>[[[1,y+v,.07],[3.6,y+v,.07]],[[72.4,y+v,.07],[75,y+v,.07]]]),tone('#e6e6de'),.24)+lines([[[0,y-1.6,.07],[76,y-1.6,.07]],[[0,y+1.6,.07],[76,y+1.6,.07]]],tone('#c3c6bf'),.12);
   if(glow)art+=lines(Array.from({length:19},(_,i)=>[-2,2].map(v=>[[1+i*4.1,y+v,.1],[1.02+i*4.1,y+v,.1]])).flat(),'#ffe2a0',.42)}
  art+=lines([[[0,16.8,.05],[76,16.8,.05]],[[13,5,.05],[17,16.8,.05]],[[58,5,.05],[62,16.8,.05]]],tone('#d9c58a'),.16);
  art+=jetliner(30,3.2,0,'#2f5d78',{...pal,s:1.3,z:.95})+jetliner(66,16.6,pi,'#a4574a',{...pal,s:1.15,z:.85});
  const box=(x,y,w,d,h,c=white,top=roof,z=0)=>form(cube(x,y,w,d,z,h,c,top)),glass=(x,y,w,d,z,h)=>panes([...grid(front(y+d+.03),x+.2,z,w-.4,h,Math.max(1,Math.round(w/1.2)),1,.84,1),...grid(right(x+w+.03),y+.2,z,d-.4,h,Math.max(1,Math.round(d/1.2)),1,.84,1)],dark);
  const pier=(x,y,w,d)=>panes([shade(x+w,y,d,3.2,76)],shadow)+box(x,y,w,d,3.2)+glass(x,y,w,d,1.2,1.3)+lines([w>d?[[x+.4,y+d/2,3.23],[x+w-.4,y+d/2,3.23]]:[[x+w/2,y+.4,3.23],[x+w/2,y+d-.4,3.23]]],tone('#e6e9e4'),.7);
  const bridge=(a,b)=>line([[...a,1.6],[...b,1.6]],tone('#a9b0b0'),.76)+line([[...b,.05],[...b,1.4]],tone('#7f8a8e'),.3),gatePlane=(x,y,turn,tail)=>jetliner(x,y,turn,tail,{...pal,s:1});
  // Two islands of gates and three piers reach toward the runways.
  const pine2='#2f5d78',red='#a4574a',gold='#c79a48',green='#5f7d63';
  art+=gatePlane(5.4,20.2,pi/2,pine2)+gatePlane(12.6,20.2,pi/2,red)+pier(2.4,24.6,13.4,4.2)+bridge([5.4,24.6],[5.4,23.4])+bridge([12.6,24.6],[12.6,23.4])+gatePlane(5.6,33.4,-pi/2,gold)+gatePlane(12.4,33.4,-pi/2,pine2)+bridge([7.4,28.8],[6.4,30.4])+bridge([10.6,28.8],[11.6,30.4]);
  art+=gatePlane(21.4,23,pi*.5,pine2)+pier(23.6,19.6,3.4,11.4)+bridge([23.6,24.6],[22.2,24.6])+gatePlane(30.6,23.4,pi*.5,green)+bridge([27,25],[29.8,25]);
  art+=gatePlane(37.4,22.6,pi*.5,red)+pier(39.6,19.6,3.4,11.4)+bridge([39.6,24.2],[38.2,24.2])+gatePlane(46.6,23.4,pi*.5,pine2)+bridge([43,25],[45.8,25]);
  art+=gatePlane(62.4,21.2,pi/2,gold)+gatePlane(70,21.2,pi/2,pine2)+pier(59.6,25.2,13.4,4.2)+bridge([62.4,25.2],[62.4,24.4])+bridge([70,25.2],[70,24.4])+gatePlane(62.8,34,-pi/2,pine2)+gatePlane(70,34,-pi/2,red)+bridge([64.4,29.4],[63.6,31])+bridge([68.6,29.4],[69.2,31]);
  // The main hall, with the great curved window in its middle.
  const hx=19,hw=36,hy=30.6,hd=7;
  art+=panes([shade(hx+hw,hy,hd,5.4,76)],shadow)+box(hx,hy,hw,hd,5.2)+glass(hx,hy,hw,hd,.4,1.7)+glass(hx,hy,hw,hd,2.9,1.5);
  const cx=37,arcF=t=>[cx-9+18*t,hy-1.2-2.2*Math.sin(pi*t)],m=12;
  art+=form(Array.from({length:m},(_,i)=>{const [a,b]=arcF(i/m),[c,e]=arcF((i+1)/m);return [[[a,b,8.2],[c,e,8.2],[c,hy+4.6,6.2],[a,hy+4.6,6.2]],i%2?'#dfe3df':'#d1d7d4',[0,.3,1]]}))+line(Array.from({length:m+1},(_,i)=>[...arcF(i/m),8.25]),on('#f1f3ef'),.5)+paint([[cx-9,hy+4.6,5.2],[cx+9,hy+4.6,5.2],[cx+9,hy+4.6,6.2],[cx-9,hy+4.6,6.2]],dark);
  art+=form([[22,33],[27,32.6],[49,33]].flatMap(([x,y])=>cube(x,y,2.4,1.6,5.2,.7,'#aab2b0')));
  // The tower: a slim shaft with a wide cab.
  const tx=55.6,ty=24.2;
  art+=paint([[tx+1,ty+1,.05],[tx+8,ty-1.8,.05],[tx+8,ty-3.4,.05],[tx+1,ty-1,.05]],shadow)+form([...cube(tx-2.6,ty-1.6,5.2,4.4,0,2.4,'#cfd2cb'),...ring(tx,ty,[1.7,1.7],2.4,[1.25,1.25],15.6,'#dcdfd9',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[1.25,1.25],15.6,[2.5,2.5],17.2,'#c3c9c6',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[2.5,2.5],17.2,[2.5,2.5],18,white,{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[2.35,2.35],18,[2.75,2.75],19.8,glow?'!#ffdc98':'#4f6f7c',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(tx,ty,[2.9,2.9],19.8,[2.9,2.9],20.3,white,{n:8,from:pi/8,to:pi/8+2*pi}),disc(tx,ty,2.9,2.9,20.3,'#cfd4d0',24)])+lines(Array.from({length:4},(_,i)=>{const a=pi/8+(i-1)*pi/4+pi/4;return [[tx+2.36*Math.cos(a),ty+2.36*Math.sin(a),18],[tx+2.76*Math.cos(a),ty+2.76*Math.sin(a),19.8]]}),tone('#e9ebe6'),.18)+line([[tx,ty,20.3],[tx,ty,23.6]],tone('#8b979b'),.2)+line([[tx,ty,23.6],[tx,ty,23.65]],on('#c4553f'),.46);
  // The drives, and the wide garage with cars on its roof and round ramps.
  const gx=22,gw=30,gy=40.6,gd=9.4,gh=5;
  art+=paint(slab(16,37.8,42,2.6,.03),tone('#62666a'))+lines([[[16.4,39.1,.05],[57.6,39.1,.05]]],tone('#d9c58a'),.14)+people([[21,39.9,'#a4574a'],[28,39.9,'#4f7286'],[36,40.1,'#c79a48'],[45,39.9,'#5f7d63']],tone,glow)+form([...cab(18,38.2,'#c79a48'),...cab(33,38.2,'#d9d4c8'),...cab(55,38.2,'#4f7286')])+panes([shade(gx+gw,gy,gd,gh,76)],shadow)+box(gx,gy,gw,gd,gh,'#a9a79d','#8d8f8a')+panes([.5,1.65,2.8,3.95].flatMap(z=>[patch(front(gy+gd+.03),gx+.4,z,gw-.8,.62),patch(right(gx+gw+.03),gy+.4,z,gd-.8,.62)]),glow?'#c9a463':tone('#4d5250'))+lines([...Array.from({length:18},(_,i)=>[[gx+.4+i*1.72,gy+gd+.05,.4],[gx+.4+i*1.72,gy+gd+.05,4.6]])],tone('#a9a79d',.88),.24);
  const lot2=(x,y,c)=>form([...cube(x,y,1,1.8,gh+.02,.45,c),...cube(x+.1,y+.4,.8,.9,gh+.47,.32,'#2f3b40',c)]),cars=['#d9d4c8','#a4574a','','#4f7286','#d9d4c8','','#6d7277','#c79a48','#d9d4c8','','#5f7d63','#d9d4c8','#4f7286','','#a4574a','#d9d4c8'];
  art+=lines([.6,4.4,6.6].flatMap(o=>Array.from({length:18},(_,i)=>[[gx+.8+i*1.62,gy+o,gh+.03],[gx+.8+i*1.62,gy+o+2.1,gh+.03]])),tone('#c9cbc4'),.1)+cars.map((c,i)=>c?lot2(gx+1.1+i*1.62,gy+.7,c):'').join('')+[...cars].reverse().map((c,i)=>c?lot2(gx+1.1+i*1.62,gy+6.7,c):'').join('');
  for(const x of [18.6,55.4])art+=form([0,1,2,3].flatMap(k=>[...ring(x,46,[2.7,2.7],k*1.3+.5,[2.7,2.7],k*1.3+1.1,'#b9b7ad',{n:20}),...ring(x,46,[2.6,2.6],k*1.3+1.1,[2.6,2.6],k*1.3+1.8,glow?'!#a9874f':'#565b59',{n:20})]).concat([disc(x,46,2.7,2.7,5.7,'#a3a298',20)]))+form([...ring(x,46,[2.7,2.7],5.5,[2.7,2.7],6,'#c3c1b7',{n:20}),disc(x,46,2.7,2.7,6,'#aeada3',20),disc(x,46,1.1,1.1,6.01,'#5f6462',14)]);
  // The light rail on its bridge, with a white and blue train at the station.
  const ry=53.6,rz=3.6;
  art+=panes([slab(0,ry-1.9,76,1.6,.04)],shadow)+form(Array.from({length:8},(_,i)=>[...cube(4+i*9.6,ry-.5,1,1.1,0,rz-.5,'#b7b3a8')]).flat())+form(cube(0,ry-1,76,2.1,rz-.5,.6,'#c6c2b6','#8f8d85'))+lines([-.35,.45].map(v=>[[0,ry+v,rz+.13],[76,ry+v,rz+.13]]),tone('#6b6e6c'),.13);
  const car=x=>form([...cube(x,ry-.6,8.4,1.4,rz+.2,.6,'#e3e6e1'),...cube(x,ry-.6,8.4,1.4,rz+.8,.75,glow?'!#ffdc98':'#4d646e'),...cube(x,ry-.6,8.4,1.4,rz+1.55,.35,'#e3e6e1')])+line([[x+.1,ry+.83,rz+.45],[x+8.3,ry+.83,rz+.45]],on('#4f7fa0'),.3)+lines([1.6,4.2,6.8].map(k=>[[x+k,ry+.83,rz+.8],[x+k,ry+.83,rz+1.6]]),tone('#e3e6e1'),.36);
  art+=car(24.4)+car(33.4)+car(42.4)+form([...cube(38,ry+1.1,22,1.2,rz-.5,.7,'#cfccc0')])+lines([39.4,45.6,52,58.4].map(x=>[[x,ry+2.1,rz+.2],[x,ry+2.1,rz+3.2]]),tone('#8b979b'),.24)+form([[[[37.6,ry-1.2,rz+3.7],[60.4,ry-1.2,rz+3.7],[60.4,ry+.6,rz+3],[37.6,ry+.6,rz+3]],'#c3cbc9',[0,.2,1]],[[[37.6,ry+.6,rz+3],[60.4,ry+.6,rz+3],[60.4,ry+2.6,rz+3.7],[37.6,ry+2.6,rz+3.7]],'#dfe3df',[0,-.2,1]]])+people([[42,ry+1.7,'#a4574a',rz+.2],[47.6,ry+1.7,'#4f7286',rz+.2],[55,ry+1.7,'#c79a48',rz+.2]],tone,glow);
  // The name by the road, firs around it.
  art+=form(cube(4,48.6,11.6,.7,0,2.5,'#2f5666','#4f7686'))+onSign('SEA TAC',4.9,49.34,.62,.98,.66,on('#eef0ea'),.3);
  return art+firs([[2.6,40.4,1.2],[7,42.6,1.05],[12,41,1.15],[62,41.6,1.15],[67,43.4,1.05],[72.6,41,1.2],[65,48.6,1.1],[71.6,49.4,1.15],[2,46.4,1]],tone)+lamps([[1.6,51],[18.4,51.4],[33,51.4],[62.6,51.6],[74,51.6]],tone,glow,3.6);
 }},
 // Bellevue Downtown Park: a round lawn inside a canal, a walk under two rows
 // of plane trees around it, and the wide waterfall that fills the pond.
 bellevuepark:{lot:[60,57],ground:'#739a57',scale:1.5,draw({form,tone,glow}){
  const pi=Math.PI,dice=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)},cx=30,cy=27,at=(a,r,z=0)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z],arc=(a0,a1,r,z,n=60)=>Array.from({length:n+1},(_,i)=>at(a0+(a1-a0)*i/n,r,z)),band=(r0,r1,z,c,a0=0,a1=2*pi,n=72)=>paint([...arc(a0,a1,r0,z,n),...arc(a1,a0,r1,z,n)],c);
  const gravel=tone('#c2b292'),rim=tone('#b9b6aa'),water=tone('#3f7684',glow?1.12:1),foam=tone('#eef5f4',glow?1.35:1),spark=tone('#8fb9c0',glow?1.3:1);
  // Lighter and darker grass, the walks that lead in, and the garden at the gate.
  let art=paint(slab(0,0,60,57,.01),tone('#739a57'))+panes([slab(28,0,4,5),[[46.4,7,.02],[52.6,0,.02],[56.8,0,.02],[49,9.4,.02]],slab(0,25.6,6,2.8),[[50,39.4,.02],[60,45.4,.02],[60,48.8,.02],[48.4,42,.02]]],gravel);
  art+=band(22.7,25.2,.03,gravel)+paint(oval(cx,cy,21.4,21.4,.03,72),tone('#7cab5e'));
  for(let i=-4;i<5;i+=2){const w=q=>Math.sqrt(Math.max(0,20.9**2-q*q)),a=i*4.2,b=a+4.2;art+=paint([...Array.from({length:9},(_,k)=>[cx+a+(b-a)*k/8,cy-w(a+(b-a)*k/8),.035]),...Array.from({length:9},(_,k)=>[cx+b-(b-a)*k/8,cy+w(b-(b-a)*k/8),.035])],tone('#73a257'))}
  // The canal steps down on its way around.
  art+=band(21.2,22.8,.04,rim)+band(21.5,22.5,.05,water)+lines(Array.from({length:30},(_,i)=>{const a=i*pi/15+.1;return [at(a,21.55,.07),at(a,22.45,.07)]}),foam,.2)+lines([arc(-.3,-2.9,21.85,.07,40),arc(.2,1.1,22.15,.07,20)],spark,.1);
  // The pond lies lower than the lawn. Its far side is the waterfall.
  const yf=32.6,xl=cx-Math.sqrt(21.2**2-(yf-cy)**2),xr=26.2,drop=2.5,a0=Math.atan2(yf-cy,xl-cx),bank=Array.from({length:25},(_,i)=>{const k=i/24;return [xr-1.6*Math.sin(k*pi)+.75*Math.sin(k*pi*5)+1.3*k,yf+15.45*k]}),edge=[...arc(a0,1.685,21.2,.06,26)],hole=[[xl,yf,.06],[xr,yf,.06],...bank.slice(1).map(p=>[...p,.06]),...edge.slice().reverse()];
  // How deep one sees at each part of the fall before the bank is in the way.
  const shore=bank.map(([x,y])=>solid(x,y,.06)),deep=x=>{const [sx,sy]=solid(x,yf,0),unit=solid(x,yf,-1)[1]-sy,i=shore.findIndex(([a],i)=>i&&(a-sx)*(shore[i-1][0]-sx)<=0);if(i<0)return -drop;const [a,b]=[shore[i-1],shore[i]];return -Math.min(drop,Math.max(0,(b[1]+(a[1]-b[1])*(sx-b[0])/((a[0]-b[0])||1)-sy)/unit))};
  let xf=xr;while(deep(xf)>-drop+.01&&xf>xl)xf-=.1;
  // The lawn steps down to a beach of pale stone at the side of the pond.
  const ledge=(k,c)=>lines([Array.from({length:15},(_,i)=>{const q=i/14;return [30.4+k*.5+q*(14.6-k*1.5),yf-1.6+k*1.7+2.6*q*q,.05]})],tone(c),.34),beach=bank.slice(6).map(p=>[...p,.045]);
  art+=[0,1,2,3].map(k=>ledge(k,'#c9c6ba')).join('')+paint([...beach,...arc(1.685,1.02,21.2,.045,14),[38.4,42.6,.045],[32.6,39.4,.045],[28.6,36.2,.045]],tone('#cbc7ba'))+panes([0,1,2,3].map(k=>slab(xr+.3+k*1.05,yf-1.5+k*.15,.8,4.4,.05)),tone('#cbc7ba'));
  art+=paint(hole,tone('#4b828d',glow?1.15:1))+paint([...arc(a0,2.59,21.2,.06,12),...arc(2.59,a0,21.2,-drop,12)],tone('#8b8a80'));
  art+=paint([[xl,yf,.06],[xr,yf,.06],...Array.from({length:9},(_,i)=>{const x=xr-(xr-xf)*i/8;return [x,yf,deep(x)]}),[xl+.4,yf,-drop]],tone('#6d7a79',glow?1.3:1));
  const streaks=(from,step,c,w)=>lines(Array.from({length:Math.floor((xr-xl-.8)/step)},(_,i)=>{const x=xl+.5+from+i*step,k=dice(i+from*9);return [[x,yf,.02-.5*k],[x,yf,Math.min(-.1-.5*k,deep(x)+.1+.3*dice(i*3+from))]]}),c,w);
  art+=streaks(0,.5,tone('#b4cccf',glow?1.3:1),.2)+streaks(.2,.72,foam,.1)+lines([[[xl+.5,yf+.3,-drop],[xf-.5,yf+.3,-drop]]],foam,.34)+lines(Array.from({length:Math.floor((xf-xl-3)/1.22)},(_,i)=>[[xl+1.2+i*1.22,yf+1+.5*dice(i),-drop],[xl+1.8+i*1.22,yf+1+.5*dice(i),-drop]]),foam,.16);
  art+=lines([[[13.4,38,-drop],[17,38,-drop]],[[19,40.6,-drop],[22,40.6,-drop]],[[16.6,43,-drop],[19,43,-drop]],[[21.4,45,-drop],[24,45,-drop]]],spark,.13);
  // A shallow basin feeds the fall, and a stone edge runs around the water.
  art+=paint([[xl-.2,yf-2,.06],[xr,yf-2,.06],[xr,yf,.06],[xl,yf,.06]],rim)+paint([[xl+.3,yf-1.7,.08],[xr-.3,yf-1.7,.08],[xr-.3,yf-.15,.08],[xl+.4,yf-.15,.08]],water)+lines([[[xl+.3,yf-.05,.1],[xr-.3,yf-.05,.1]]],foam,.22)+lines([edge],rim,.5)+lines([bank.map(p=>[...p,.06])],tone('#a8a598'),.4);
  const reeds=[2,4].map(i=>bank[i]);
  art+=lines(reeds.flatMap(([x,y],i)=>Array.from({length:6},(_,k)=>[[x+.5*dice(i*7+k),y+.7*dice(i*5+k+.4),0],[x+.5*dice(i*7+k)+.25,y+.7*dice(i*5+k+.4),1+.5*dice(i+k)]])),tone('#55813f'),.15);
  art+=lines([[[xl+.4,yf-2.2,1.25],[xr,yf-2.2,1.25]]],tone('#7d7a70'),.16)+lines(Array.from({length:9},(_,i)=>[[xl+.4+i*1.93,yf-2.2,.05],[xl+.4+i*1.93,yf-2.2,1.25]]),tone('#7d7a70'),.14)+lines(Array.from({length:6},(_,i)=>[[xl+.4+i*.72,yf-2.2,.1],[xl+.4+i*.72,yf-2.2,1.1]]),tone('#b08f80'),.5)+lines([[[xl+.2,yf-2.2,1.3],[xl+4.4,yf-2.2,1.3]]],tone('#c9b0a0'),.36);
  // Small bridges over the canal.
  const over2=(a)=>paint([at(a-.05,20.9,.1),at(a+.05,20.9,.1),at(a+.05,23.1,.1),at(a-.05,23.1,.1)],tone('#a79f8c'))+lines([[at(a-.05,20.9,.7),at(a-.05,23.1,.7)],[at(a+.05,20.9,.7),at(a+.05,23.1,.7)]],tone('#59646a'),.14);
  art+=[-pi/2,-.55,.42,pi,-2.5].map(over2).join('');
  // Picnics and games on the lawn.
  const mat=(x,y,c)=>paint(slab(x,y,2,1.3,.05),tone(c)),sit=(x,y,c)=>line([[x,y,.1],[x+.7,y+.25,.14]],tone('#3d4a52',glow?1.4:1),.36)+line([[x,y,.2],[x,y,.85]],tone(c,glow?1.35:1),.54)+line([[x,y,1.25],[x,y,1.3]],tone('#d9b08c',glow?1.3:1),.44);
  const plane=(from,to,n,r,s,skip=()=>false)=>Array.from({length:n},(_,i)=>at(from+(to-from)*(i+.5)/n,r)).filter(([x,y])=>!skip(x,y)).map(([x,y],i)=>[x,y,s,i%3?'#6f9f4f':'#7fae58']);
  const gate=(x,y)=>y>40&&x<20||Math.abs(x-30)<2.4&&y<8||x<6&&Math.abs(y-27)<2||x>45&&x<53&&y<9||x>47&&y>38&&y<44||x<13&&y>40&&y<47;
  const list=[...plane(0,2*pi,46,26.9,.8,gate),...plane(0,2*pi,38,23.7,.72,(x,y)=>gate(x,y)||y>42&&x<30)],back=list.filter(([x,y])=>y<cy&&!(x>50&&y>20)),fore=list.filter(p=>!back.includes(p));
  art+=grove(back,tone)+firs([[27.4,11.4,1.5]],tone)+grove([[24.6,13.6,1.75,'#55813f'],[29.8,13.4,1.85,'#5d8a45'],[27.2,16,1.9,'#658f4a']],tone);
  art+=mat(34,20,'#a4574a')+mat(40,29,'#c79a48')+mat(20,21,'#4f7286')+mat(42,35,'#d9d4c8')+[[34.7,20.6,'#d9d4c8'],[35.6,20.9,'#4f7286'],[40.8,29.6,'#a4574a'],[20.7,21.6,'#c79a48'],[21.6,21.9,'#d9d4c8'],[42.7,35.6,'#5f7d63'],[43.6,35.9,'#a4574a'],[33.6,34.6,'#4f7286'],[36,31,'#c79a48']].map(p=>sit(...p)).join('');
  art+=people([[17,19,'#4f7286'],[38,13.6,'#c79a48'],[39.2,14,'#a4574a'],[44,23,'#d9d4c8'],[46,26.6,'#4f7286'],[30,24.6,'#8d6a9a'],[31.2,25,'#5f7d63'],[30.6,40.6,'#a4574a'],[32,41.4,'#c79a48'],[30,2.6,'#4f7286'],[3.6,27,'#c79a48'],[49.6,6,'#a4574a']],tone,glow);
  // The playground: a wooden tower with a slide, swings and a climbing net.
  art+=paint(oval(8.2,48.4,6.8,5.2,.03,30),tone('#3f7f9a'))+paint(oval(10.4,50.4,3,2,.04,20),tone('#5b9a72'))+paint(oval(4.8,50,1.7,1.3,.04,16),tone('#cbb994'));
  const post=(x,y,h)=>[[x,y,0],[x,y,h]];
  art+=panes([shade(5.8,45.2,2.2,2.4,20)],shadow)+lines([post(4,45.2,2.4),post(6,45.2,2.4),post(4,47,2.4),post(6,47,2.4)],tone('#7a5a3c'),.3)+form([...cube(3.8,45,2.4,2.2,2.2,.3,'#a87f55'),...pitched(flat,3.7,47.3,2.6,2.4,4.1,1.3,'#4f8f70','#4f8f70',{hip:1.2})])+lines([[[4,47,2.4],[4,47,4.2]],[[6,47,2.4],[6,47,4.2]],[[6,45.2,2.4],[6,45.2,4.2]],[[4,47.05,3.2],[6,47.05,3.2]]],tone('#7a5a3c'),.24)+paint([[6.1,45.6,2.5],[6.1,46.8,2.5],[10.2,46.8,.25],[10.2,45.6,.25]],tone('#d3a43f'))+lines([[[6.1,46.85,2.75],[10.2,46.85,.45]],[[6.1,45.6,2.75],[10.2,45.6,.45]]],tone('#b98a2f'),.2);
  art+=lines([[[9,51,0],[9.6,50.6,2.9],[10,50,0]],[[13,51,0],[12.6,50.6,2.9],[13.4,50,0]],[[9.6,50.6,2.9],[12.6,50.6,2.9]]],tone('#59646a'),.24)+lines([[[10.4,50.6,2.9],[10.3,50.9,.8]],[[11.7,50.6,2.9],[11.8,50.3,.8]]],tone('#8b979b'),.1)+lines([[[10,50.95,.75],[10.6,50.85,.75]],[[11.5,50.35,.75],[12.1,50.25,.75]]],tone('#3a4246'),.24);
  const net=[3.2,50.4],top=[...net,3];
  art+=lines(Array.from({length:6},(_,i)=>[[net[0]+1.5*Math.cos(i*pi/3),net[1]+1.1*Math.sin(i*pi/3),0],top]),tone('#a4574a'),.14)+lines([.35,.65].map(k=>Array.from({length:7},(_,i)=>[net[0]+1.5*(1-k)*Math.cos(i*pi/3),net[1]+1.1*(1-k)*Math.sin(i*pi/3),3*k])),tone('#a4574a'),.12);
  art+=people([[7.6,49.6,'#c79a48'],[12.6,48,'#4f7286'],[6.4,51.6,'#a4574a'],[14,47,'#d9d4c8']],tone,glow);
  const posts=[.35,1,1.75,2.5,3.5,4.1,4.9,5.6].map(a=>at(a,25.5));
  art+=lamps(posts.filter(p=>p[1]<cy),tone,glow,3.4)+people([[55.2,44.4,'#4f7286'],[56.3,45,'#c79a48'],[34,44.6,'#8d6a9a'],[9.6,40,'#4f7286']],tone,glow);
  return art+grove(fore,tone)+lamps(posts.filter(p=>p[1]>=cy),tone,glow,3.4);
 }},
};
});
