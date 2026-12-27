// The places of Thornton.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,block,pitched,patch,grid,arch,grove,word,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// The part of a round wall that can be seen, and a cone on top of it.
const drum=(x,y,r,z,h,color,{n=16,from=-.6,to=2.6}={})=>ring(x,y,[r,r],z,[r,r],z+h,color,{n,from,to});
const cone=(x,y,r,z,h,color,n=16)=>ring(x,y,[r,r],z,[.02,.02],z+h,color,{n});
// A name on a wall that faces the front, how near a point is, and a point of the picture.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,solidAt=p=>solid(...p).map(v=>+v.toFixed(2)).join(' ');
return {
 // Carpenter Park: the lake with its pedal boats, the boathouse, the carousel,
 // the playground and the recreation center.
 carpenter:{lot:[46,34],ground:'#78a057',scale:1.35,draw({form,tone,glow,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#48616a'),path='#d3c4a8';
  // Paths, the parking strip by the hall and its shadows.
  let art=paint([[22,0,.02],[25,0,.02],[25.4,12,.02],[28,14.6,.02],[46,14.6,.02],[46,17,.02],[29,17,.02],[27.6,24,.02],[30,28.6,.02],[30,34,.02],[26,34,.02],[25.4,29,.02],[20,28.4,.02],[0,30.6,.02],[0,28.4,.02],[20,26,.02],[23,22,.02],[22.6,10,.02]],tone(path))+panes([[[43.4,1.6,.03],[46,.6,.03],[46,8,.03],[43.4,10.4,.03]]],shadow);
  art+=grove([[2.6,2.2,.9],[7,1.6,.75],[19.6,2.2,.85],[27.6,2.4,.8],[1.8,8.4,.7]],tone);
  // The lake: a pale shore, deeper water in the middle and light on it.
  const shore=[[4.4,8.6],[7,5.4],[12.4,4],[17.4,5.4],[20.2,9],[20.6,14],[19.8,19],[17,23],[12,24.8],[7.4,24.6],[4.2,22.6],[5,19.4],[8,17.2],[8.6,14.4],[5.6,12.4]],lake=(k,z)=>shore.map(([x,y])=>[13+(x-13)*k,14+(y-14)*k,z]);
  const curve=p=>p.flatMap((a,i)=>{const n=p.length,z=p[(i+n-1)%n],b=p[(i+1)%n],c=p[(i+2)%n];return [0,.25,.5,.75].map(t=>a.map((v,k)=>.5*(2*v+(b[k]-z[k])*t+(2*z[k]-5*v+4*b[k]-c[k])*t*t+(3*v-z[k]-3*b[k]+c[k])*t*t*t)))});
  art+=paint(curve(lake(1.06,.03)),tone('#d9ccb0'))+paint(curve(lake(1,.04)),glow?'#2c6d80':tone('#458ea2'))+paint(curve(lake(.74,.05)),glow?'#2f7a90':tone('#39819a'))+lines([[[9.6,8.6,.06],[13.4,8.4,.06]],[[14.6,19.2,.06],[17.4,18.6,.06]],[[8.4,21.6,.06],[11.4,22.2,.06]],[[11.8,14.8,.06],[14.6,15,.06]]],tone('#a9d3da',glow?1.3:1),.14);
  // A fountain far out on the water.
  art+=panes([oval(12.4,10.8,1.9,1.3,.06,16)],tone('#93c7d0',glow?1.3:1))+panes([[[12.1,10.8,.1],[12.25,10.8,3.7],[12.55,10.8,3.7],[12.7,10.8,.1]]],glow?'#dff4f4':tone('#e6f2f2'))+lines([-1,-.55,.55,1].map(a=>[[0,3.6],[.3,3.75],[.65,3.4],[1,2.4],[1.3,.12]].map(([u,z])=>[12.4+a*u,10.8,z*(1.1-Math.abs(a)*.2)])),glow?'#f4fbfb':tone('#f1f8f8'),.15);
  // Pedal boats, most of them tied up at the pier.
  const swan=(x,y,c,m=1)=>panes([oval(x+.3,y-.1,1.15,.62,.06,12)],shadow)+form(ring(x,y,[.85,.5],.06,[1.12,.68],.62,c,{n:12}).concat([disc(x,y,1.12,.68,.62,'#efe9da',12)]))+line([[x+.85*m,y,.6],[x+1.2*m,y,1.25],[x+1.02*m,y,1.85],[x+1.32*m,y,2.12]],tone('#f6f3ea',glow?1.35:1),.34)+line([[x+1.4*m,y,2.1],[x+1.72*m,y,1.98]],tone('#d08a3c',glow?1.3:1),.24)+line([[x-.5*m,y,.85],[x+.15*m,y,.85]],tone('#8a5f42'),.3);
  art+=boat(9.6,18.6,'#c0604b',{sail:'#e3b54f',size:.95})+swan(17.2,10.2,'#f0ece0',-1)+swan(9,22.4,'#e9d9a8');
  const plank=(x,y,w,d,z=.7)=>panes([[[x+.4,y+d+.5,.06],[x+w+.7,y+d+.5,.06],[x+w+.7,y+d-.2,.06],[x+.4,y+d-.2,.06]]],shadow)+form(cube(x,y,w,d,z-.2,.2,'#a87c52'))+lines(Array.from({length:Math.round(w)},(_,i)=>[[x+.5+i,y+.05,z+.02],[x+.5+i,y+d-.05,z+.02]]),tone('#8a623e'),.08);
  art+=plank(15.6,17,7,1.7)+swan(16.8,20,'#5f8fae')+swan(17.4,16,'#c0604b',-1);
  // The boathouse at the foot of the pier.
  art+=panes([[[25.8,18,.03],[27.8,17,.03],[27.8,20.6,.03],[25.8,22,.03]]],shadow)+form(cube(21.6,18,4.2,4,0,2.7,'#c9a679'))+panes([...grid(front(22.03),21.9,.5,3.6,1.7,2,1,.76,1),...grid(right(25.83),18.3,.5,3.4,1.7,2,1,.74,1)],dark)+form(pitched(flat,21,22.8,5.4,5.6,2.7,1.9,'#4f7f7a','#e4dcca'))+form(cube(21.9,22.7,3.6,.2,2.5,1.15,'#efe6cf'))+onSign('BOATS',22.25,22.94,2.76,.4,.32,on('#a5483d'),.16);
  art+=grove([[21.8,25.4,.6]],tone);
  // The recreation center: a pale hall, a tall glass front and a curved roof.
  art+=form(cube(30,2.4,13.4,8.4,0,4.4,'#cdb391','#a5a49c'))+form([...cube(38,4,2.4,2,4.4,.8,'#a7aaab','#c2c6c6')])+panes(grid(right(43.43),3.2,1,6.8,2.4,4,1,.66,1),dark)+panes(grid(front(10.83),38.8,1,4.2,2.2,3,1,.66,1),dark);
  const bow=Array.from({length:9},(_,i)=>{const t=i/8;return [30.6+7.6*t,10.8+2*Math.sin(t*Math.PI)]});
  art+=form(prism([[30.6,8],...bow,[38.2,8]],0,5.6,'#8d5a48','#b7b4aa'))+panes(bow.slice(1).flatMap((q,i)=>{const p=bow[i],g=(t,z)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+.03,z];return [[g(.07,.2),g(.93,.2),g(.93,2.2),g(.07,2.2)],[g(.07,2.4),g(.93,2.4),g(.93,4.4),g(.07,4.4)]]}),dark)+lines([bow.map(([x,y])=>[x,y+.06,5.3])],tone('#e4dcca'),.4);
  art+=line([[44.2,16.2,0],[44.2,16.2,3]],tone('#3a4246'),.2)+line([[44.2,16.2,3.15],[44.2,16.2,3.2]],glow?'#fff0c2':tone('#e9ebe4'),.75);
  // The carousel: a round floor, a mirrored middle, horses and a striped roof.
  const cx=33.2,cy=20.4,rim=5,horse=(a,c)=>{const x=cx+3.9*Math.cos(a),y=cy+3.9*.98*Math.sin(a),z=1.35+.35*Math.sin(a*3),m=Math.sin(a)>.2||Math.abs(Math.cos(a))<.5?1:-1,p=(u,v)=>[x+u*m,y,z+v];
   return line([[x,y,.5],[x,y,5]],tone('#e3c069',glow?1.4:1),.16)+panes([[p(-.85,0),p(-.7,.55),p(.35,.5),p(.75,1.15),p(1.25,.95),p(1.2,.65),p(.9,.6),p(.65,-.05),p(1,-.65),p(.75,-.7),p(.35,-.15),p(-.4,-.15),p(-.75,-.75),p(-1,-.65)]],tone(c,glow?1.35:1))+panes([[p(-.3,.15),p(-.25,.66),p(.2,.66),p(.2,.15)]],tone('#c0604b',glow?1.35:1))};
  const coats=['#f1ece0','#a9764b','#e2d6bd','#5b4638','#f1ece0','#c9a679','#8a5f42','#efe6d2'],ride=coats.map((c,i)=>[i*Math.PI/4+.25,c]).sort((a,b)=>Math.sin(a[0])*.85+Math.cos(a[0])*.53-Math.sin(b[0])*.85-Math.cos(b[0])*.53),front_=([a])=>Math.sin(a)*.85+Math.cos(a)*.53>0;
  art+=panes([oval(cx+2.4,cy-1,rim+.6,rim,.03,22)],shadow)+form([...ring(cx,cy,[rim+.4,rim+.4],0,[rim+.4,rim+.4],.5,'#a9805c',{n:22}),disc(cx,cy,rim+.4,rim+.4,.5,'#d9c39c',22)]);
  art+=ride.filter(h=>!front_(h)).map(h=>horse(...h)).join('')+form(drum(cx,cy,1.5,.5,4.6,i=>i%2?glow?'!#ffe2a0':'#ead9a6':'#b85c4c',{n:12,from:0,to:2*Math.PI}))+ride.filter(front_).map(h=>horse(...h)).join('');
  art+=form([...ring(cx,cy,[rim+.7,rim+.7],5,[rim+.7,rim+.7],5.75,i=>glow?i%2?'!#ffe2a0':'!#d9705a':i%2?'#efe6cf':'#b85c4c',{n:22}),...ring(cx,cy,[rim+.7,rim+.7],5.75,[.5,.5],8.3,i=>i%2?'#efe6cf':'#4f7f8c',{n:22}),...ring(cx,cy,[.5,.5],8.3,[.02,.02],9.1,'#d9a94a',{n:8})])+(glow?lines([Array.from({length:14},(_,i)=>{const a=-.75+i*.24;return [cx+(rim+.75)*Math.cos(a),cy+(rim+.75)*Math.sin(a),5]})],'#fff0c2',.24):'');
  // The playground: a soft floor in two colors, a tower with two slides,
  // swings and a climbing dome.
  const soft=curve([[35.4,27],[38.4,25.6],[43,26],[44.6,28.6],[43.6,32],[38.6,33],[33.4,32.6],[32,30],[33.2,28]].map(([x,y])=>[x,y,.03]));
  art+=paint(soft,tone('#c98f5e'))+paint(oval(40.6,29.4,2.6,1.9,.04,18),tone('#5f95a8'))+paint(oval(35.4,30.6,1.7,1.4,.04,16),tone('#dcb665'));
  art+=grove([[44,19.8,.7],[43.4,23.8,.55]],tone);
  const post=(x,y,h)=>[[x,y,0],[x,y,h]];
  art+=lines([post(37.6,27.4,3.1),post(39.8,27.4,3.1)],tone('#416a75'),.28)+form(cube(37.6,27.4,2.2,2,1.7,.18,'#a87c52'))+line([[37.7,28.2,1.9],[36.4,28.8,1.5],[34.6,29.4,.45],[33.9,29.6,.35]],tone('#c0604b',glow?1.3:1),.85)+line([[37.6,28.1,2.05],[36.4,28.65,1.66],[34.6,29.2,.62],[33.9,29.4,.5]],tone('#dd8a70',glow?1.3:1),.34)+lines([post(37.6,29.4,3.1),post(39.8,29.4,3.1)],tone('#4f7f8c'),.28)+lines([[[37.6,29.42,2.4],[39.8,29.42,2.4],[39.82,27.4,2.4]]],tone('#dcb665'),.2)+form(pitched(flat,37.2,29.9,3,3,3.1,1.5,'#dcb665','#c79a48',{across:true}))+line([[39.9,28.7,1.8],[41,29.4,1.4],[42.4,30.2,.4]],tone('#5f8fae',glow?1.3:1),.8)+line([[39.9,28.55,1.95],[41,29.2,1.56],[42.4,30,.55]],tone('#8fb6cc',glow?1.3:1),.3);
  const net=Array.from({length:6},(_,i)=>i*Math.PI/6);
  art+=lines(net.map(a=>Array.from({length:9},(_,i)=>{const t=Math.PI*i/8;return [35.4+1.5*Math.cos(a)*Math.cos(t),31.2+1.3*Math.sin(a)*Math.cos(t),1.5*Math.sin(t)]})).concat([oval(35.4,31.2,1.3,1.13,.75,12).concat([oval(35.4,31.2,1.3,1.13,.75,12)[0]])]),tone('#a5483d',glow?1.35:1),.15);
  // Sand volleyball on the lawn, with its net.
  art+=paint([[8.4,27,.03],[18,26.2,.03],[18.4,30.2,.03],[8.8,31,.03]].map(([x,y,z])=>[x-2,y+1.8,z]),tone('#e0cb9c'))+lines([[[11.2,28.4,0],[11.2,28.4,2]],[[11.6,32.6,0],[11.6,32.6,2]]],tone('#6b5038'),.26)+lines([1.1,1.5,1.9].map(z=>[[11.2,28.4,z],[11.6,32.6,z]]),tone('#f3f0e6'),.1);
  // Benches and lamps along the path.
  art+=[[21,27.6],[28.8,26.6]].map(([x,y])=>line([[x,y,0],[x,y,3]],tone('#3a4246'),.2)+line([[x,y,3.15],[x,y,3.2]],glow?'#fff0c2':tone('#e9ebe4'),.75)).join('');
  return art+grove([[2.6,31.6,.8],[20.6,31.6,.8],[24,30.8,.6]],tone)}},
 // Denver Premium Outlets: shop fronts around an open court with a fountain,
 // the timber tower at the corner and shoppers' cars in front.
 outlets:{lot:[48,36],ground:'#b9a88f',scale:1.4,draw({form,tone,glow,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),timber='#8a5f3f',stone='#9b8f80',roof='#7d8183',dark=glow?'#ffd98a':glass;
  // The court's paving, the parking lot and its lines.
  let art=panes([[[13,11.4,.02],[43,11.4,.02],[43,25.4,.02],[13,25.4,.02]]],tone('#cdbb9f'))+lines([15.2,19,22.8].map(y=>[[13,y,.03],[43,y,.03]]).concat([19,25,31,37].map(x=>[[x,11.4,.03],[x,25.4,.03]])),tone('#b8a486'),.12)+paint([[0,27.6,.02],[48,27.6,.02],[48,36,.02],[0,36,.02]],tone('#6d7275'))+lines(Array.from({length:16},(_,i)=>[[2.4+i*2.9,28.4,.04],[2.4+i*2.9,31.8,.04]]),tone('#d9d9d2'),.13)+panes([[[43.6,1.8,.03],[46.4,.6,.03],[46.4,9,.03],[43.6,11.4,.03]]],shadow);
  // The long building behind: fronts of brick, stone, timber and plaster.
  const back=[[12.4,6,4.9,'#b5654a','#4d6f7c'],[18.4,5,4.9,'#d9c6a4','#a5483d'],[23.4,6.6,5.4,stone,'#c79a48'],[30,5.4,4.9,'#8d6a4c','#55785a'],[35.4,8.2,5.4,'#c8a679','#4d6f7c']];
  art+=form(cube(2,2,41.6,8.8,0,4.2,'#bda684',roof))+form([...cube(16,3.4,2.4,1.8,4.2,.9,'#a7aaab','#c2c6c6'),...cube(28,3.2,3,2,4.2,.9,'#a7aaab','#c2c6c6'),...cube(38.4,3.4,2.4,1.8,4.2,.9,'#a7aaab','#c2c6c6')])+back.map(([x,w,h,c,a])=>shop(flat,x,11.4,w,1.6,h,c,{awning:a,roof,base:2.5})).join('');
  // Gables over two of the fronts, with timber braces, and lit names.
  const crest=(x,w,z)=>form(pitched(flat,x,12.1,w,3.2,z,1.9,'#6b7073',timber,{across:true}))+lines([[[x+.3,12.14,z],[x+w/2,12.14,z+1.6]],[[x+w-.3,12.14,z],[x+w/2,12.14,z+1.6]],[[x+w/2,12.14,z],[x+w/2,12.14,z+1.7]]],tone('#d9c6a4'),.2);
  art+=crest(23.4,6.6,5.4)+crest(36.8,5.4,5.4)+onSign('SHOES',24.6,11.46,3.98,.56,.38,on('#f4f1e2'),.16)+onSign('COATS',37.2,11.46,3.86,.56,.36,on('#f4f1e2'),.16)+onSign('HATS',13.4,11.46,3.86,.62,.36,on('#f4f1e2'),.16)+panes(grid(right(43.63),2.6,1.2,7.8,1.6,4,1,.6,1),dark);
  // The wing on the left looks into the court.
  const side=frame(13,25.4,Math.PI/2);
  art+=form(cube(2,10.8,9.6,14.6,0,4.2,'#bda684',roof))+form([...cube(5,13,2.4,2.4,4.2,.9,'#a7aaab','#c2c6c6'),...cube(5,19.6,2,2,4.2,.8,'#a7aaab','#c2c6c6')])+[[8.4,5.4,4.9,'#d9c6a4','#55785a'],[4.4,4,4.9,'#8d5a48','#c79a48'],[0,4.4,4.9,stone,'#a5483d']].map(([a,w,h,c,s])=>shop(side,a,0,w,1.6,h,c,{awning:s,roof,base:2.5})).join('');
  art+=[[2,5.2,4.9,'#b5654a','#4d6f7c'],[7.2,5.8,4.9,'#d9c6a4','#c79a48']].map(([x,w,h,c,s])=>shop(flat,x,25.6,w,1.4,h,c,{awning:s,roof,base:2.5})).join('');
  // The tower where both wings meet: stone below, glass and timber above.
  art+=form(cube(11.4,8.8,5,5,0,5,stone))+form(cube(11.8,9.2,4.2,4.2,5,5,timber))+panes([...grid(front(13.44),12.1,5.6,3.6,3.8,3,2,.8,.84),...grid(right(16.04),9.5,5.6,3.6,3.8,3,2,.8,.84)],dark)+panes([arch(front(13.84),12.6,.1,2.6,3.6),arch(right(16.44),10,.1,2.6,3.6)],dark)+form(pitched(flat,10.6,14.6,6.6,6.6,10,3.2,'#6b7073',timber,{across:true}))+lines([[[10.6,14.64,10],[13.9,14.64,13.2],[17.2,14.64,10]],[[17.2,14.6,10],[17.2,8,10]]],tone('#5d4433'),.32)+lines([[[11.9,13.46,9],[11,14.5,10]],[[15.9,13.46,9],[16.8,14.5,10]]],tone('#5d4433'),.24)+onSign('OUTLETS',12,14.68,10.35,.37,.4,on('#f4e6bd'),.17);
  // The fountain: a low stone rim, its water and five jets.
  const fx=29.6,fy=18.6;
  art+=panes([oval(fx+.8,fy-.3,4.4,3.2,.03,20)],shadow)+form([...ring(fx,fy,[4,3],0,[4,3],.6,'#a99b88',{n:24}),disc(fx,fy,4,3,.6,'#cfc3ad',24)])+paint(oval(fx,fy,3.4,2.5,.62,24),glow?'#3f9fb3':tone('#5aa5b6'));
  art+=[[0,-1.2,2.6],[-1.8,0,2],[1.8,0,2],[0,0,4],[0,1.3,2.2]].map(([a,b,h])=>panes([oval(fx+a,fy+b,.75,.5,.64,10)],tone('#bfe0e4',glow?1.4:1))+panes([[[fx+a-.2,fy+b,.65],[fx+a-.11,fy+b,h],[fx+a+.11,fy+b,h],[fx+a+.2,fy+b,.65]]],glow?'#e6f7f7':tone('#eef7f7'))+lines([-1,1].map(m=>[[0,.98],[.2,1.03],[.45,.9],[.65,.6],[.8,.7/h]].map(([u,k])=>[fx+a+u*m,fy+b,h*k])),glow?'#f4fbfb':tone('#f4fafa'),.13)).join('');
  // Planters with trees, benches, umbrellas and a kiosk.
  const planter=(x,y,s=.65)=>form(cube(x-1,y-.8,2,1.6,0,.6,'#a99b88','#6a5a45'))+grove([[x,y,s]],tone,'#6f9a4c'),shade=(x,y,c)=>panes([oval(x+.5,y-.2,1.2,.85,.04,10)],shadow)+panes([oval(x,y,.7,.55,.85,10)],tone('#8a6a58'))+line([[x,y,0],[x,y,2.4]],tone('#e9e6da'),.18)+form(cone(x,y,1.45,2.2,.85,i=>i%2?'#ece6d6':c,8));
  const bits=[[21,16,planter(21,16)],[38.4,16,planter(38.4,16)],[21.4,22.4,planter(21.4,22.4)],[37.6,22.6,planter(37.6,22.6)],[24.8,15,shade(24.8,15,'#a5483d')],[34.8,14.8,shade(34.8,14.8,'#4d6f7c')],[41.6,19,shade(41.6,19,'#c79a48')]].sort((a,b)=>near(a)-near(b));
  art+=bits.map(b=>b[2]).join('')+form(cube(27.6,23.2,3.4,2.2,0,2,timber))+panes([...grid(front(25.43),27.8,.9,3,.9,1,1,.9,1),...grid(right(31.03),23.4,.9,1.8,.9,1,1,.86,1)],dark)+form(pitched(flat,27,26,4.6,3.4,2,1.2,'#a5483d','#d9c6a4',{hip:1}));
  art+=lines([[[24,24.4,.6],[26,24.4,.6]],[[33.4,24.4,.6],[35.4,24.4,.6]]],tone('#7a5a3c'),.42);
  // Shoppers with their bags.
  const guest=(x,y,c,b)=>panes([oval(x+.3,y-.1,.45,.26,.04,8)],shadow)+line([[x,y,.1],[x,y,1]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,.9],[x,y,1.55]],tone(c,glow?1.4:1),.56)+line([[x,y,2.05],[x,y,2.1]],tone('#d9b08c',glow?1.35:1),.46)+panes([patch(front(y+.05),x+.38,.35,.5,.6)],tone(b,glow?1.4:1));
  art+=[[18.4,18.6,'#5f8fae','#c79a48'],[19.6,19.2,'#b5654a','#f1ece0'],[34.8,18.8,'#55785a','#a5483d'],[40.2,23.6,'#d9c6a4','#4d6f7c'],[17,23.4,'#8d6a9a','#f1ece0']].sort((a,b)=>near(a)-near(b)).map(g=>guest(...g)).join('');
  // The parking lot, with the sign by the road.
  art+=[[0,'#d9d4c8'],[1,'#4f7286'],[3,'#8f3f38'],[4,'#c9ced0'],[6,'#5f7d63'],[7,'#e6e2d6'],[9,'#3d4449'],[10,'#b08a4a']].map(([i,c])=>car(2.9+i*2.9,28.3,c)).join('')+car(10.4,33.4,'#e6e2d6',true)+car(26,33.4,'#7b3f3a',true);
  return art+form([...cube(40.6,33.6,5.6,.7,0,1,stone),...cube(41.2,33.65,.5,.3,1,1.2,timber),...cube(45.1,33.65,.5,.3,1,1.2,timber)])+form(cube(40.7,33.7,5.4,.45,2.1,1.9,'#2f4a57'))+onSign('OUTLETS',41.15,34.2,2.5,.45,.55,on('#f4e6bd'),.2)}},
 // The Adams County Fairgrounds: the big wheel, the striped tent, the red barn,
 // the rodeo ring and the stalls of the midway.
 fairground:{lot:[48,36],ground:'#a9a067',scale:1.45,beams:[[31.4,16.4,7.2],[41.4,16.4,7.2]],draw({form,tone,glow,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),cream='#efe6cf',red='#a5443a',teal='#4f8a92',gold='#d3a548';
  let art=paint([[14,14.6,.02],[33,13.4,.02],[33.6,17.4,.02],[25.6,19,.02],[24.6,36,.02],[19.4,36,.02],[19.8,20,.02],[13,18.6,.02],[0,20,.02],[0,16.6,.02]],tone('#cbb68a'))+paint([[33,13.4,.02],[48,12.6,.02],[48,16,.02],[33.6,17.4,.02]],tone('#cbb68a'));
  art+=grove([[2,2.2,.8],[17.4,2,.75],[45.6,2.4,.8]],tone);
  // The white dome hall, with eight ribs.
  const dome=(x,y,r,h)=>panes([oval(x+2.2,y-1,r,r*.8,.03,18)],shadow)+form([...ring(x,y,[r,r],0,[r,r],1.8,'#d9d4c6',{n:16}),...ring(x,y,[r,r],1.8,[r*.8,r*.8],1.8+h*.55,'#e9e6db',{n:16}),...ring(x,y,[r*.8,r*.8],1.8+h*.55,[r*.42,r*.42],1.8+h*.9,'#e9e6db',{n:16}),...ring(x,y,[r*.42,r*.42],1.8+h*.9,[.02,.02],1.8+h,'#e9e6db',{n:16})])+lines([.1,.65,1.2,1.75,2.3].map(a=>[[1,1.8],[.8,1.8+h*.55],[.42,1.8+h*.9],[.02,1.8+h]].map(([k,z])=>[x+r*k*Math.cos(a),y+r*k*Math.sin(a),z])),tone('#c4beb0'),.12);
  art+=dome(40.4,7,4.6,3.4)+panes([arch((a,z)=>[a,11.62,z],39.2,.1,2.2,1.6)],glow?'#ffd98a':tone('#5a5f60'));
  // The big top: a round wall, two peaks of stripes and pennants on lines.
  const tx=9,ty=8.6,stripe=i=>i%2?cream:red,tent=(x,y,r,h)=>[...ring(x,y,[r,r*.86],2.6,[r*.34,r*.3],5.2,stripe,{n:20}),...ring(x,y,[r*.34,r*.3],5.2,[.04,.04],h,stripe,{n:20})];
  art+=panes([oval(tx+3,ty-1.4,6.6,5.4,.03,22)],shadow)+form(ring(tx,ty,[5.9,5],0,[5.9,5],2.6,i=>glow?i%2?'!#f3dfae':'!#b9564a':i%2?'#e2d8bf':'#93392f',{n:20}))+panes([[[tx-1.1,ty+5.03,.05],[tx+1.1,ty+5.03,.05],[tx+.7,ty+5.03,2.5],[tx-.7,ty+5.03,2.5]]],glow?'#ffd98a':tone('#4a2a26'))+form(tent(tx,ty,6.5,8.6))+lines([Array.from({length:21},(_,i)=>{const a=-.95+i*.17;return [tx+6.5*Math.cos(a),ty+5.6*Math.sin(a),2.6-.28*(i%2)]})],on('#fff3cf'),.24);
  art+=line([[tx,ty,8.5],[tx,ty,9.8]],tone('#e9e4d6'),.18)+panes([[[tx+.05,ty,9.8],[tx+1.7,ty,9.4],[tx+.05,ty,9]]],tone(gold,glow?1.3:1));
  // The big wheel: two rims on slanted legs, spokes, and cabins that hang down.
  const wx=26.4,wy=8.4,wz=9.6,R=7.6,arm=(r,a,y)=>[wx+r*Math.cos(a),y,wz+r*Math.sin(a)],turnOf=i=>i*Math.PI/6+.13,round=(r,y)=>[Array.from({length:37},(_,i)=>arm(r,i*Math.PI/18,y))];
  const spokes=y=>lines(Array.from({length:12},(_,i)=>[arm(0,0,y),arm(R,turnOf(i),y)]),tone('#c9d0cf',glow?1.3:y>wy?1:.78),.16)+lines(round(R,y),on(y>wy?'#f0c46a':'#c99b4a',y>wy?1:.85),.34)+lines(round(R*.62,y),tone('#c9d0cf',glow?1.3:.9),.16),legs=(y,k)=>lines([[[wx-3.6,y+k,0],[wx,y,wz]],[[wx+3.6,y+k,0],[wx,y,wz]]],tone('#dfe3df',k>0?1:.75),.5);
  const colors=[red,cream,teal,gold],cabin=(a,c)=>{const [x,,z]=arm(R,a,wy);return form([...cube(x-.75,wy-.6,1.5,1.2,z-1.75,.85,c)])+lines([[[x-.7,wy+.6,z-.9],[x-.7,wy+.6,z-.3]],[[x+.7,wy+.6,z-.9],[x+.7,wy+.6,z-.3]]],tone('#e9e4d6'),.12)+form([...cube(x-.85,wy-.7,1.7,1.4,z-.35,.25,c)])};
  art+=panes([[[wx-3,wy-1,.03],[wx+6.6,wy-3.6,.03],[wx+9,wy-3.2,.03],[wx+4,wy+.4,.03]]],shadow)+legs(wy-1,-1.4)+spokes(wy-.8)+Array.from({length:12},(_,i)=>cabin(turnOf(i),colors[i%4])).join('')+spokes(wy+.8)+legs(wy+1,1.4)+form(ring(wx,wy+1.05,[.02,.02],wz,[.02,.02],wz,cream,{n:6}))+paint(Array.from({length:12},(_,i)=>arm(.8,i*Math.PI/6,wy+1.06)),on('#d9705a',1))+form(cube(wx-4.4,wy+.4,8.8,2.6,0,.6,'#8a6a4a','#b08d63'))+form(cube(wx+2.2,wy+2,1.8,1.4,.6,1.9,teal,cream));
  if(glow)art+=lines(Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,[x,y,z]=arm(R,a,wy+.85);return [[x,y,z],[x+.01,y,z]]}),'#fff6d8',.46);
  // The midway: stalls with striped awnings, strings of bulbs and prizes.
  const stall=(x,y,c,w=3.4)=>panes([[[x+w,y,.03],[x+w+1.4,y-.6,.03],[x+w+1.4,y+1.2,.03],[x+w,y+2,.03]]],shadow)+form([...cube(x,y,w,2,0,1.1,c),...cube(x+.1,y+.1,w-.2,.4,1.1,1.6,'#5b4638')])+panes([patch(front(y+.52),x+.2,1.15,w-.4,1.35)],glow?'#ffdf9a':tone('#6d5747'))+lines([.18,.4,.62,.84].map(t=>[[x+w*t,y+.55,1.7],[x+w*t+.01,y+.55,1.7]]),tone('#e0b56a',glow?1.4:1.1),.62)+lines([[[x+.08,y+1.95,1],[x+.08,y+1.95,2.7]],[[x+w-.08,y+1.95,1],[x+w-.08,y+1.95,2.7]]],tone('#e9e4d6'),.16)+form(Array.from({length:6},(_,i)=>{const a=x-.15+(w+.3)*i/6,b=x-.15+(w+.3)*(i+1)/6;return [[[a,y+2.4,2.5],[b,y+2.4,2.5],[b,y,3.5],[a,y,3.5]],i%2?cream:c,[0,1,1]]}));
  art+=panes([[[11.4,29,.03],[14.4,27.8,.03],[14.4,19.8,.03],[11.4,21,.03]]],shadow)+stall(15.6,18.8,teal)+stall(15.4,24.4,gold);
  // The red barn with its broken roof and white trim.
  const bx=2,by=21,bw=9.4,bd=8,side=[[0,0],[bw,0],[bw,3.6],[bw-1.5,6],[bw/2,7.4],[1.5,6],[0,3.6]],gate=y=>side.map(([a,z])=>[bx+a,y,z]);
  art+=form([[gate(by+bd),red,[0,1,0]],...[[1,2,red],[2,3,'#7f8486'],[3,4,'#8f9496'],[4,5,'#a0a5a6'],[5,6,'#8f9496']].map(([i,j,c])=>{const [a,z]=side[i],[b,q]=side[j];return [[[bx+a,by,z],[bx+a,by+bd,z],[bx+b,by+bd,q],[bx+b,by,q]],c,i===1?[1,0,0]:[i<4?1:-1,0,1.4]]})]);
  art+=lines([[...[6,5,4,3,2].map(i=>[bx+side[i][0],by+bd+.03,side[i][1]])],[[bx+.1,by+bd+.03,0],[bx+.1,by+bd+.03,3.6]],[[bx+bw-.1,by+bd+.03,0],[bx+bw-.1,by+bd+.03,3.6]]],tone(cream),.34)+panes([patch(front(by+bd+.03),bx+2.9,0,3.6,3.3)],glow?'#ffd98a':tone('#4a2a26'))+lines([[...patch(front(by+bd+.05),bx+2.9,0,3.6,3.3),front(by+bd+.05)(bx+2.9,0)]],tone(cream),.26)+panes([patch(front(by+bd+.03),bx+3.9,4.4,1.6,1.4)],glow?'#ffe2a0':tone('#5b3a33'))+lines([[...patch(front(by+bd+.05),bx+3.9,4.4,1.6,1.4),front(by+bd+.05)(bx+3.9,4.4)],[front(by+bd+.05)(bx+3.9,4.4),front(by+bd+.05)(bx+5.5,5.8)],[front(by+bd+.05)(bx+5.5,4.4),front(by+bd+.05)(bx+3.9,5.8)]],tone(cream),.16)+panes(grid(right(bx+bw+.03),by+.6,1.4,bd-1.2,1.2,3,1,.42,1),glow?'#ffd98a':tone('#5b3a33'));
  // Hay bales and a pen with two cows.
  const cow=(x,y,m=1)=>panes([oval(x+.3,y-.1,1.4,.5,.04,10)],shadow)+lines([-.75,-.5,.5,.75].map(a=>[[x+a,y,0],[x+a,y,.8]]),tone('#4a3a30'),.22)+panes([[[-1,.7],[-1.05,1.55],[.7,1.6],[1.05,1.95],[1.65,1.8],[1.75,1.35],[1.15,1.2],[.85,.7]].map(([u,v])=>[x+u*m,y+.1,v])],tone('#f0eadb',glow?1.3:1))+panes([[[-.6,1.1],[-.5,1.58],[0,1.58],[.1,1.1]],[[.45,.75],[.4,1.2],[.8,1.3],[.8,.75]]].map(l=>l.map(([u,v])=>[x+u*m,y+.12,v])),tone('#3d332d',glow?1.4:1))+line([[x+1.62*m,y+.14,1.5],[x+1.68*m,y+.14,1.46]],tone('#cf9c8a',glow?1.35:1),.34)+line([[x+1.02*m,y+.14,1.9],[x+.86*m,y+.14,1.74]],tone('#3d332d',glow?1.4:1),.2);
  art+=[[10.4,30.4],[9,31.2]].map(([x,y])=>form(cube(x,y,1.5,1,0,.8,'#d3b35f'))).join('')+form(cube(9.8,30.8,1.5,1,.8,.8,'#d3b35f'))+cow(3.4,32)+cow(7.6,33.8,-1)+lines([[[1.4,31,.6],[1.4,35,.6],[9.4,35,.6],[9.4,32.8,.6]],[[1.4,31,1.2],[1.4,35,1.2],[9.4,35,1.2],[9.4,32.8,1.2]],...[[1.4,31],[1.4,33],[1.4,35],[4,35],[6.7,35],[9.4,35],[9.4,32.8]].map(([x,y])=>[[x,y,0],[x,y,1.5]])],tone(cream),.2);
  // The rodeo ring: stands with a roof behind, white rails, chutes and a rider.
  const rx=36.4,ry=26.4,rail=(z,from=0,to=2*Math.PI)=>Array.from({length:25},(_,i)=>{const a=from+(to-from)*i/24;return [rx+9.2*Math.cos(a),ry+6.6*Math.sin(a),z]});
  const rows=[0,1,2,3].flatMap(i=>cube(28.6,18.2-i*.95,15.4,.95,0,1+i*.8,i%2?'#8f9ba0':'#a7b1b3','#b9c1c1'));
  art+=panes([[[44,18.6,.03],[46.6,17.4,.03],[46.6,14.4,.03],[44,15.4,.03]]],shadow)+form(rows)+Array.from({length:22},(_,i)=>{const r=3-(i%4),x=29.4+(i*5.3)%13.6;return [r,x,['#5f8fae','#c97b5e','#d9d4c4','#6f9a6a','#b08a4a'][i%5]]}).sort((a,b)=>b[0]-a[0]).map(([r,x,c])=>{const y=18.75-r*.95,z=1.05+r*.8;return line([[x,y,z+.2],[x,y,z+.6]],tone(c,glow?1.4:1),.5)+line([[x,y,z+1.1],[x+.01,y,z+1.1]],tone('#d9b08c',glow?1.35:1),.42)}).join('');
  art+=lines([29,34,39,43.6].map(x=>[[x,15.2,0],[x,15.2,6.6]]),tone('#7d8b90'),.28)+form([[[[28.2,18.9,6],[44.4,18.9,6],[44.4,14.8,7],[28.2,14.8,7]],'#7c5648',[0,1,2]],[[[28.2,18.9,5.6],[44.4,18.9,5.6],[44.4,18.9,6],[28.2,18.9,6]],cream,[0,1,0]]])+[31.4,41.4].map(x=>spotlight(x,16.4,6.6,glow,box)).join('');
  art+=paint(rail(.03).slice(0,24),tone('#c49f6c',glow?1.25:1))+paint(oval(rx,ry,7.6,5.2,.04,24),tone('#cdaa78',glow?1.25:1))+lines([[[31.6,27.4,.06],[34.6,28.8,.06]],[[39,24.2,.06],[42,25.4,.06]],[[33.6,23.6,.06],[36,23,.06]]],tone('#b08a58',glow?1.25:1),.2)+lines([rail(.6,Math.PI*.93,Math.PI*1.93),rail(1.2,Math.PI*.93,Math.PI*1.93)],tone(cream,.86),.2);
  const barrel=(x,y,c)=>panes([oval(x+.4,y-.1,.75,.45,.05,8)],shadow)+form([...ring(x,y,[.55,.5],0,[.55,.5],1.3,c,{n:10}),disc(x,y,.55,.5,1.3,cream,10)]);
  art+=barrel(31.4,25,red)+barrel(40.6,23.6,teal);
  // A bucking horse with its rider.
  const hx=35.6,hy=27,q=(u,v)=>[hx+u*1.15,hy,.2+v*1.15],coat=tone('#7a4a30',glow?1.4:1);
  art+=panes([oval(hx+.6,hy-.2,2.2,.8,.05,12)],shadow)+lines([[q(-.95,1.3),q(-1.55,1.9),q(-2.1,1.7)],[q(-.85,1.25),q(-1.5,1.45),q(-2,1.15)],[q(.75,.95),q(1,.5),q(.8,0)],[q(.9,.95),q(1.3,.55),q(1.2,.02)]],coat,.36)+panes([[q(-1.2,1.15),q(-1.05,1.85),q(-.2,1.75),q(.6,1.6),q(1.2,2.15),q(1.55,2.1),q(2.15,1.5),q(1.95,1.25),q(1.45,1.45),q(1.1,.85),q(.3,.95)]],coat)+lines([[q(-1.1,1.75),q(-1.6,2.3),q(-2,2.2)]],tone('#3d261b',glow?1.5:1),.26)+line([q(.1,1.75),q(-.12,2.75)],tone('#5f8fae',glow?1.4:1),.55)+lines([[q(-.1,2.65),q(-.7,3.3),q(-.5,3.8)],[q(-.05,2.55),q(.6,2.05)]],tone('#5f8fae',glow?1.4:1),.24)+line([q(.05,1.8),q(.35,1.05)],tone('#3f5566',glow?1.4:1),.36)+line([q(-.14,3.1),q(-.14,3.15)],tone('#d9b08c',glow?1.35:1),.5)+lines([[q(-.6,3.36),q(.32,3.36)]],tone(cream,glow?1.25:1),.2)+line([q(-.14,3.45),q(-.14,3.55)],tone(cream,glow?1.25:1),.42);
  art+=barrel(39.8,29.6,gold)+lines([rail(.6,-.07*Math.PI,Math.PI*.95),rail(1.2,-.07*Math.PI,Math.PI*.95),...rail(0,0,2*Math.PI).slice(0,24).filter((_,i)=>i%2===0).map(([x,y])=>[[x,y,0],[x,y,1.5]])],tone(cream),.2);
  // The gate with the name and a string of bulbs.
  art+=form([...cube(17.6,34.1,.8,.8,0,3.5,'#7a563a'),...cube(27.2,34.1,.8,.8,0,3.5,'#7a563a')])+form(cube(17,34.3,11.6,.8,3.4,2.2,teal))+onSign('COUNTY FAIR',17.75,35.14,3.85,.62,.62,on('#f6efd6'),.24)+lines([[[17,35.14,3.42],...Array.from({length:21},(_,i)=>[17.2+i*.57,35.14,3.42]),[28.6,35.14,3.42]]],on('#f0c46a'),.2);
  return art+grove([[31,33.8,.6],[46,34,.7],[13.2,33.6,.6]],tone)}},
 // Boondocks: the arcade hall, the go-kart track, miniature golf with its
 // windmill and rocks, and the bumper boats.
 boondocks:{lot:[46,34],ground:'#7f9d5a',scale:1.4,draw({form,tone,glow,rock}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#43535c'),navy='#35506a',rust='#c4693f',sand='#d6bf95',cream='#efe6cf';
  let art=paint([[0,14.6,.02],[46,13.4,.02],[46,17,.02],[0,18,.02]],tone('#c3b59b'))+panes([[[35.6,2,.03],[39.6,.4,.03],[39.6,10.4,.03],[35.6,13,.03]]],shadow)+grove([[2.4,2,.8],[43.6,3.4,.85],[43.8,9.6,.7]],tone);
  // The hall: a wide box in two colors, a rust tower with the name on it.
  art+=form(cube(15,2,20.6,10.6,0,5.8,sand,'#a5a49c'))+form([...cube(18,4,2.8,2.2,5.8,.9,'#a7aaab','#c2c6c6'),...cube(29.6,4,2.8,2.2,5.8,.9,'#a7aaab','#c2c6c6'),...cube(24,3.6,2,2,5.8,.8,'#a7aaab','#c2c6c6')])+form(cube(14.9,12.6,20.8,.3,3.9,1.9,navy,navy))+panes(grid(front(12.63),15.6,.5,5.4,2.8,3,1,.84,1),dark)+panes(grid(front(12.63),30.4,.5,4.8,2.8,3,1,.84,1),dark)+panes(grid(right(35.63),3,1.6,9,2.6,4,1,.64,1),dark);
  art+=form(cube(21.2,9.6,8.8,4.2,0,8.4,rust,'#8f8b86'))+panes(grid(front(13.83),22.4,.1,6.4,2.8,4,1,.88,1),glow?'#ffe2a0':tone('#8fc3cb'))+form(cube(21.8,13.8,7.6,1.6,3,.35,navy,'#4a6a86'))+form(cube(21.6,13.8,8,.4,4.6,2.6,navy))+onSign('BOONDOCKS',22.05,14.24,5.2,.54,.68,on('#f6d98a'),.19)+lines([[[21.6,14.24,4.62],[29.6,14.24,4.62],[29.6,14.24,7.18],[21.6,14.24,7.18],[21.6,14.24,4.62]]],on('#d98a4a'),.2);
  // Miniature golf on the left: greens with a pale edge, holes and flags.
  const blob=(x,y,rx,ry,k=0)=>Array.from({length:18},(_,i)=>{const a=i*Math.PI/9,r=1+.12*Math.sin(3*a+k);return [x+rx*r*Math.cos(a),y+ry*r*Math.sin(a)]}),green=(x,y,rx,ry,k)=>panes([blob(x,y,rx+.4,ry+.4,k).map(p=>[...p,.03])],tone('#e4dac0'))+panes([blob(x,y,rx,ry,k).map(p=>[...p,.05])],tone('#4f9060',glow?1.25:1))+panes([blob(x-.2,y+.2,rx*.6,ry*.55,k).map(p=>[...p,.06])],tone('#5fa46d',glow?1.25:1));
  const hole=(x,y,c)=>panes([oval(x,y,.32,.24,.07,8)],tone('#22352b'))+line([[x,y,0],[x,y,2.1]],tone('#f3f0e6'),.14)+panes([[[x,y,2.1],[x+1,y,1.75],[x,y,1.4]]],tone(c,glow?1.35:1));
  art+=paint(blob(7.6,8.6,6.6,6.4,1).map(p=>[...p,.02]),tone('#b99f74'))+green(4.8,5.4,2.4,1.5,0)+green(11,6,1.9,2.2,2)+hole(4.2,5.2,rust)+hole(11.2,5.4,'#d3a548');
  // A waterfall over red rocks into a pond.
  art+=panes([oval(8.6,9.2,2.8,1.3,.04,14)],shadow)+rock([[4.6,7.6],[8.4,7],[10,8.4],[9.4,10.2],[5.2,10.4],[4,9]],[[5.2,8.2,2.9],[7.9,7.7,3.6],[9,8.6,2.9],[8.4,9.4,2.3],[5.8,9.6,2.1],[4.8,9,2.4]],['#b4775a','#a86a4e','#bb8264'],{step:.75,seam:'#8a523c'})+paint([[2.6,11.8],[4.4,10.8],[8.8,10.7],[10.4,11.8],[9.4,13.2],[4,13.4]].map(p=>[...p,.05]),glow?'#3f9fb3':tone('#5aa5b6'))+panes([[[6,9.75,2.15],[7.7,9.7,2.3],[7.9,10.8,.08],[5.8,10.8,.08]]],glow?'#dff4f4':tone('#d3ebee'))+lines([[[6.5,9.8,2.1],[6.4,10.8,.1]],[[7.2,9.8,2.1],[7.3,10.8,.1]]],tone('#8fc4d0',glow?1.4:1),.13)+lines([[[4.4,12.4,.07],[6,12.6,.07]],[[7.6,12.3,.07],[9.2,12.2,.07]]],tone('#b9dfe4',glow?1.3:1),.12);
  // The windmill on its own green.
  const mx=12.7,my=11.6;
  art+=green(12.4,12.3,1.7,1.5,1)+panes([oval(mx+.55,my-.4,.85,.7,.06,12)],shadow)+form([...ring(mx,my,[1.25,1.15],0,[.85,.8],3.9,cream,{n:8}),...ring(mx,my,[1.1,1.05],3.9,[.04,.04],5.4,rust,{n:8})])+panes([arch((a,z)=>[a,my+1.12,z],mx-.45,.05,.9,1.3)],dark)+[0,1,2,3].map(i=>{const a=i*Math.PI/2+.5,c=Math.cos(a),s=Math.sin(a),p=(r,o)=>[mx+r*c-o*s,my+1.3,3.9+r*s+o*c];return panes([[p(.5,.05),p(2.5,.05),p(2.5,.72),p(.5,.6)]],tone('#e9dfc6',glow?1.3:1))+lines([[p(0,0),p(2.6,0)],[p(1.1,.05),p(1.1,.62)],[p(1.8,.05),p(1.8,.67)],[p(2.5,.05),p(2.5,.72)]],tone('#7a563a',glow?1.3:1),.15)}).join('')+line([[mx,my+1.34,3.9],[mx+.01,my+1.34,3.9]],tone('#5d4433'),.5);
  // The go-kart track: gray road with a painted edge and stacks of tires.
  const key=[[4.6,24.2],[5.8,20.8],[10,19.8],[15.4,20.4],[19.2,22.2],[22.8,21.6],[25.4,20],[29,20.4],[30.4,23.6],[29.2,28.4],[25.4,30.6],[20.6,29.6],[17.4,27.2],[13.8,27.4],[11,30.2],[7,30.4],[4.8,28]];
  const loop=key.flatMap((a,i)=>{const n=key.length,z=key[(i+n-1)%n],b=key[(i+1)%n],c=key[(i+2)%n];return Array.from({length:6},(_,q)=>{const t=q/6;return a.map((v,k)=>.5*(2*v+(b[k]-z[k])*t+(2*z[k]-5*v+4*b[k]-c[k])*t*t+(3*v-z[k]-3*b[k]+c[k])*t*t*t))})}),N=loop.length;
  const off=(i,o)=>{const a=loop[(i+N-1)%N],b=loop[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [loop[i%N][0]-(b[1]-a[1])/l*o,loop[i%N][1]+(b[0]-a[0])/l*o]},edge=o=>Array.from({length:N},(_,i)=>off(i,o));
  const band=(o,fill,z)=>'<path fill-rule="evenodd" fill="'+fill+'" d="'+[edge(-o),edge(o)].map(e=>'M'+e.map(p=>solidAt([...p,z])).join('L')+'Z').join('')+'"/>';
  art+=band(2.05,tone('#e6e0d0'),.03)+[-1.92,1.92].map(o=>lines(Array.from({length:Math.floor(N/4)},(_,i)=>[0,1,2].map(k=>[...off(i*4+k,o),.05])),tone('#b34f40',glow?1.3:1),.28)).join('')+band(1.75,tone('#5d6366',glow?1.35:1),.05)+lines(Array.from({length:Math.floor(N/3)},(_,i)=>[[...loop[i*3],.06],[...loop[i*3+1],.06]]),tone('#d9d5c4',glow?1.2:1),.1);
  // The start: a checkered line and a gate over the road.
  const s0=off(13,-1.7),s1=off(13,1.7),mix=(t,k)=>[s0[0]+(s1[0]-s0[0])*t+k*.42,s0[1]+(s1[1]-s0[1])*t+k*.08,.07];
  art+=panes([mix(0,0),mix(1,0),mix(1,2),mix(0,2)].length?[[mix(0,0),mix(1,0),mix(1,2),mix(0,2)]]:[],tone('#f0ece0'))+panes(Array.from({length:8},(_,i)=>{const k=i%2,t=i/8;return [mix(t,k),mix(t+.125,k),mix(t+.125,k+1),mix(t,k+1)]}),tone('#23282b'));
  // Tires along the inside, trees and a board on the infield.
  const tires=(x,y,n=3)=>Array.from({length:n},(_,i)=>form([...ring(x+i*.95,y,[.46,.4],0,[.46,.4],.8,i%2?'#e6e0d0':'#33393c',{n:9}),disc(x+i*.95,y,.46,.4,.8,i%2?'#cfc8b6':'#4a5053',9)])).join('');
  art+=grove([[10.4,24,.7],[25.6,25.3,.65]],tone)+tires(12.6,24.4)+tires(20.6,26.2,3);
  // Karts lean into the turns: a bright body, black wheels and a driver.
  const kart=(i,c,o=0)=>{const [x,y]=off(i,o),[a,b]=loop[(i+N-1)%N],[p,q]=loop[(i+1)%N],f=frame(x,y,-Math.atan2(q-b,p-a)),w=(u,v)=>block(f,u-.32,v+.17,.64,.34,0,.6,'#1d2224');
   return panes([[f(-1.4,.7,.07),f(1.6,.7,.07),f(1.9,-1,.07),f(-1,-1,.07)]],shadow)+form([...w(-.85,-.72),...w(.95,-.72)])+form([...block(f,-1.25,.55,2.6,1.1,.2,.5,c),...block(f,-1.15,.5,.6,1,.7,.6,'#2b3135')])+form([...w(-.85,.74),...w(.95,.74)])+line([f(-.35,0,.7),f(-.35,0,1.4)],tone('#3f5566',glow?1.4:1),.62)+line([f(-.35,0,1.85),f(-.34,0,1.86)],tone(cream,glow?1.3:1),.62)+(glow?lines([[f(1.38,.32,.45),f(1.39,.32,.45)],[f(1.38,-.32,.45),f(1.39,-.32,.45)]],'#fff3c4',.34):'')};
  art+=[[16,'#c4503f',-.5],[25,'#d3a548',.5],[33,'#4f7fae',-.4],[50,'#5f8f6a',.4],[64,'#c4693f',-.4],[88,'#7d6aa5',.3]].map(k=>[near(off(k[0],k[2])),kart(...k)]).sort((a,b)=>a[0]-b[0]).map(k=>k[1]).join('');
  // Bumper boats in their round pool.
  const px=38.6,py=23.4;
  art+=panes([oval(px,py,6,4.9,.03,28)],tone('#e4dac0'))+form(ring(px,py,[5.6,4.5],0,[5.6,4.5],.6,'#8fa3a8',{n:28}))+form([disc(px,py,5.6,4.5,.6,'#d9d4c4',28)])+paint(oval(px,py,5.1,4,.62,28),glow?'#3f9fb3':tone('#5aa5b6'))+paint(oval(px,py,3.6,2.7,.63,24),glow?'#3891a6':tone('#4e98ab'))+lines([[[35.4,21.6,.65],[37,21.2,.65]],[[39.8,25.8,.65],[41.8,25.2,.65]]],tone('#bfe0e4',glow?1.3:1),.13);
  const tub=(x,y,c)=>panes([oval(x+.3,y-.1,1.2,.8,.64,12)],shadow)+form([...ring(x,y,[.85,.7],.64,[1.15,.95],1.05,c,{n:14}),...ring(x,y,[1.15,.95],1.05,[.85,.7],1.4,c,{n:14}),disc(x,y,.85,.7,1.35,'#3d4a52',14)])+line([[x,y,1.4],[x,y,2]],tone('#d9d4c8',glow?1.3:1),.55)+line([[x,y,2.45],[x+.01,y,2.45]],tone('#d9b08c',glow?1.35:1),.5);
  art+=[[36.4,22,'#c4693f'],[40.8,22.4,'#d3a548'],[37.2,25.2,'#4f7fae'],[41,25,'#8f4a5c']].sort((a,b)=>near(a)-near(b)).map(b=>tub(...b)).join('');
  // Lamps by the walk.
  art+=[[33.4,17.8],[2,19.4],[32.6,31.2]].map(([x,y])=>line([[x,y,0],[x,y,3.6]],tone('#3a4246'),.22)+line([[x-.4,y,3.7],[x+.4,y,3.7]],glow?'#fff0c2':tone('#e9ebe4'),.5)).join('');
  return art+grove([[43.6,30.6,.8],[36.6,31.4,.75],[1.9,32.2,.6]],tone)}},
 // The Eastlake grain elevator: the tall old house with its head on top, the
 // sheds at its foot, and a train of the N Line at the platform.
 eastlake:{lot:[34,26],ground:'#a89a78',scale:1.3,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4a4f50'),white='#dcd7ca',gray='#8b8f8c',rust='#8f5a44';
  let art=form([[[[0,0,.02],[34,0,.02],[34,4.6,.02],[22,5.8,.02],[12,4.2,.02],[0,5.4,.02]],'#7f9d5a',up]])+paint([[24.6,6,.02],[34,5.4,.02],[34,12.6,.02],[25.4,13,.02]],tone('#c3b59b'))+grove([[2.6,2.4,.9],[7,1.8,.7],[30.6,2.4,.85],[26.8,2,.6]],tone);
  art+=panes([[[19.4,12.6,.03],[27.4,9.4,.03],[27.4,5.8,.03],[19.4,6,.03]]],shadow);
  // Boards run across the walls, a little uneven in color.
  const boards=(x,y,w,d,z,h,step=.7)=>lines(Array.from({length:Math.floor(h/step)-1},(_,i)=>[[x+.05,y+d+.02,z+(i+1)*step],[x+w,y+d+.02,z+(i+1)*step]]),tone('#aaa495'),.09)+lines(Array.from({length:Math.floor(h/step)-1},(_,i)=>[[x+w+.02,y+d,z+(i+1)*step],[x+w+.02,y+.05,z+(i+1)*step]]),tone('#76726a'),.09);
  // The elevator: a lower wing at the back, the main house, and the head.
  art+=form(cube(6.4,5.6,4.8,6,0,6.4,white))+boards(6.4,5.6,4.8,6,0,6.4)+form(pitched(flat,6,12,5.4,6.8,6.4,1.7,gray,white));
  art+=form(cube(11.2,4.8,8.2,7.6,0,13.6,white))+boards(11.2,4.8,8.2,7.6,0,13.6)+form(pitched(flat,10.7,12.9,9.2,8.6,13.6,3.2,gray,white,{across:false}));
  art+=form(cube(13,6.4,4.6,4.4,14.9,3.6,white))+boards(13,6.4,4.6,4.4,14.9,3.6)+panes([...grid(front(10.83),13.4,16.7,3.8,1.1,2,1,.42,1),...grid(right(17.63),6.8,16.7,3.6,1.1,2,1,.42,1)],dark)+form(pitched(flat,12.6,11.3,5.4,5.4,18.5,1.9,gray,white));
  // Old letters on the wall, small windows and the long grain pipe.
  art+=onSign('EASTLAKE',11.75,12.46,10.4,.62,.72,tone('#5b4a42',glow?1.5:1),.27)+onSign('FARMERS CO OP',11.75,12.46,8.7,.385,.42,tone('#6f5c50',glow?1.5:1),.15)+panes([patch(front(12.45),12.4,6.2,.9,1.2),patch(front(12.45),17.2,6.2,.9,1.2),...[2.4,5.4].map(a=>patch(right(19.43),4.8+a,9.8,.9,1.2)),...[2.4,5.4].map(a=>patch(right(19.43),4.8+a,5.4,.9,1.2))],dark);
  // The drive-through shed, with its open door and a truck of grain inside.
  art+=form(cube(13.2,12.4,5.4,4.4,0,4,rust))+lines(Array.from({length:8},(_,i)=>[[13.8+i*.6,16.83,.1],[13.8+i*.6,16.83,3.9]]),tone('#74442f'),.08)+lines(Array.from({length:7},(_,i)=>[[18.63,12.9+i*.6,.1],[18.63,12.9+i*.6,3.9]]),tone('#48281f'),.08)+panes([patch(front(16.84),14.2,.02,3.4,3)],glow?'#c98f4e':tone('#3a302b'))+lines([[front(16.86)(14.2,0),front(16.86)(14.2,3),front(16.86)(17.6,3),front(16.86)(17.6,0)]],tone(white),.24)+form(pitched(flat,12.8,17.2,6.2,4.9,4,1.5,gray,rust,{across:true}));
  const spout=[[19.44,8.6,11.6],[21.4,9.4,10.6],[23.2,10.6,5.4]];
  art+=line(spout,tone('#7d8486'),.62)+line(spout.map(([x,y,z])=>[x-.06,y,z+.14]),tone('#aab1b1'),.22);
  // A steel bin beside it, with rings and a cone.
  art+=panes([oval(26.6,8.4,3,2.2,.03,18)],shadow)+form([...ring(24.6,9.4,[2.5,2.4],0,[2.5,2.4],5.4,'#b3bab9',{n:20}),...ring(24.6,9.4,[2.7,2.6],5.4,[.4,.4],7.1,'#c6cccb',{n:20}),disc(24.6,9.4,.4,.4,7.1,'#8f9796',10)])+lines([.9,1.8,2.7,3.6,4.5].map(z=>Array.from({length:13},(_,i)=>{const a=-.55+i*.262;return [24.6+2.52*Math.cos(a),9.4+2.42*Math.sin(a),z]})),tone('#8f9998'),.1);
  // A small shed and sacks on the left.
  art+=form(cube(1.6,8,4.4,3.8,0,2.6,'#a98d68'))+panes([patch(front(11.83),2.2,.02,1.5,1.9)],tone('#5d4433'))+panes([patch(front(11.83),4.3,1,1,.9)],dark)+form(pitched(flat,1.2,12.2,5.2,4.6,2.6,1.3,gray,'#a98d68'))+grove([[3.4,15.4,.55]],tone)+[[8.6,14.2],[9.8,14.4],[9.2,14.2]].map(([x,y],i)=>form(cube(x-.5,y-.4,1,.8,i===2?.6:0,.6,'#cbb68a'))).join('');
  // The tracks: a bed of stones, sleepers and rails.
  const track=y=>paint([[0,y-1.7,.03],[34,y-1.7,.03],[34,y+1.7,.03],[0,y+1.7,.03]],tone('#8a8477'))+lines(Array.from({length:28},(_,i)=>[[.6+i*1.22,y-1.15,.06],[.6+i*1.22,y+1.15,.06]]),tone('#6b5a49'),.24)+lines([-.72,.72].map(o=>[[.2,y+o,.14],[33.8,y+o,.14]]),tone('#c3c9c9'),.17);
  art+=track(19.6);
  // Two silver cars with a dark band of windows, doors and a blue stripe.
  const coach=(x,w,nose)=>{const a=18.3,b=20.9,h=3.3;let t=panes([[[x,b,.05],[x+w+.8,b-.3,.05],[x+w+.8,a-.6,.05],[x,a,.05]]],shadow)+form(cube(x+.4,a+.2,w-.8,2.2,.15,.6,'#2b3135'))+form(cube(x,a,w,2.6,.7,h-.7,'#c3c9c9','#d5dada'))+form([...cube(x+w*.2,a+.6,w*.22,1.4,h,.35,'#a7aeae','#bfc5c5'),...cube(x+w*.6,a+.6,w*.22,1.4,h,.35,'#a7aeae','#bfc5c5')]);
   t+=panes([patch(front(b+.02),x+.4,1.75,w-.8,.95)],glow?'#ffe2a0':tone('#2f3d45'))+lines(Array.from({length:Math.floor(w/1.6)},(_,i)=>[[x+1.2+i*1.6,b+.03,1.75],[x+1.2+i*1.6,b+.03,2.7]]),tone('#aab1b1'),.13)+panes([.26,.7].map(k=>patch(front(b+.03),x+w*k,.75,1.4,2.05)),tone('#9fa8a9'))+panes([.26,.7].flatMap(k=>[patch(front(b+.04),x+w*k+.12,1.6,.5,1),patch(front(b+.04),x+w*k+.76,1.6,.5,1)]),glow?'#fff0c2':tone('#3b4a52'))+lines([[[x,b+.03,1.2],[x+w,b+.03,1.2]]],tone('#4a6f9e',glow?1.3:1),.3);
   return t+(nose?panes([patch(right(x+w+.02),a+.3,1.7,2,1.15)],tone('#2f3d45'))+panes([patch(right(x+w+.02),a+.1,.75,2.4,.7)],tone('#b5853f',glow?1.3:1))+lines([[[x+w+.03,a+.5,1.1],[x+w+.03,a+.6,1.1]],[[x+w+.03,a+2,1.1],[x+w+.03,a+2.1,1.1]]],lit?'#fff6d8':tone('#f3f0e6'),.36):'')};
  art+=coach(1.2,13.4)+form(cube(14.6,18.8,.5,1.6,.9,2.1,'#3a4246'))+coach(15.1,13.4,true);
  // The platform with its shelter, a bench, a sign and people who wait.
  art+=form(cube(2,22.2,28,2.6,0,.8,'#a7a093','#c9c1b0'))+lines([[[2.1,22.5,.82],[29.9,22.5,.82]]],tone('#d3a548'),.24);
  const guest=(x,y,c)=>line([[x,y,.85],[x,y,1.7]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,1.6],[x,y,2.25]],tone(c,glow?1.4:1),.56)+line([[x,y,2.75],[x+.01,y,2.75]],tone('#d9b08c',glow?1.35:1),.46);
  art+=guest(16.4,23.2,'#8f4a5c')+guest(17.8,23.5,'#5f8f6a')+lines([[[9,24.3,.8],[9,24.3,3.8]],[[13.6,24.3,.8],[13.6,24.3,3.8]]],tone('#5d6a6f'),.26)+line([[10,23.6,1.3],[12.6,23.6,1.3]],tone('#8a6a4a'),.4)+form(prism([[8.4,22.7],[14.2,22.7],[14.2,24.7],[8.4,24.7]],3.8,.3,'#4a6f8c','#5f86a3'));
  art+=lines([[[23,24.2,.8],[23,24.2,3.2]],[[27.6,24.2,.8],[27.6,24.2,3.2]]],tone('#5d6a6f'),.24)+form(cube(22.4,24.1,5.8,.25,2.2,1.2,'#2f4a6a'))+onSign('N LINE',22.95,24.38,2.44,.56,.36,on('#f4f1e2'),.17)+[4.4,20.6].map(x=>line([[x,24.2,.8],[x,24.2,4]],tone('#3a4246'),.2)+line([[x,24.2,4.1],[x+.01,24.2,4.1]],glow?'#fff0c2':tone('#e9ebe4'),.75)).join('');
  return art+grove([[32,15.4,.7],[31.8,23.6,.6]],tone)}},
}});
