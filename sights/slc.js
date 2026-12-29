// Salt Lake City landmarks. Coordinates on each lot are in the same frame as the other cities.
addSights(({frame,ring,oval,disc,panes,grid,paint,lines,line,prism,grove,pines,gable,word,shadow,spotlight})=>{
 const street=frame(0,0),front=y=>(x,z)=>[x,y,z];
 const windows=(x,y,z,w,h,n,m,glass)=>panes(grid(front(y),x,z,w,h,n,m,.69,.75),glass);
 const stone='#e6dcc7',blue='#436376',copper='#ae6042';
 const towers=[[3,4],[33,4],[3,21],[33,21]];
 return {
  utahCapitol:{lot:[36,26],scale:1.24,ground:'#739258',draw({box,form,tone,glass,tree}){
   let a=box(2,5,32,12,2,'#a79682',stone)+box(3,6,30,10,6,stone,'#a09786',2);
   a+=windows(4,16.04,2.3,28,5.5,15,2,glass);
   for(let i=0;i<5;i++)a+=box(11,17,14,6-i,.45,stone,'#d0c4ae',i*.45);
   for(let i=0;i<8;i++)a+=box(11.4+i*1.8,17.5,.65,.65,6,stone,stone,2);
   a+=box(10,15,16,4,1,stone,stone,8)+paint([[10,19,9],[26,19,9],[18,19,12]],tone('#cdbda8'));
   const circle=(z,r,h,q,c)=>form(ring(18,11,[r,r],z,[q,q],z+h,c,{n:28}));
   a+=circle(8,5,4,5,stone)+circle(12,5.3,.7,5.3,'#c2b8a6');
   for(let j=0;j<6;j++)a+=circle(12.7+j,5*Math.sqrt(1-(j/6)**2),1,5*Math.sqrt(1-((j+1)/6)**2),'#788983');
   a+=circle(18.2,.75,1.6,.65,stone)+circle(19.8,.9,1,0,blue);
   for(const x of [3,7,29,33])a+=tree(x,21,1.3);
   return a;
  }},
  utes:{lot:[36,25],scale:1.42,ground:'#99928a',beams:towers.slice(0,2).map(p=>[...p,12]),draw({tone,box,masts,glass}){
   let a=box(2,3,32,19,2,'#a85340','#dfd5c4')+box(5,6,26,13,.25,'#43804a','#43804a',2);
   a+=lines(Array.from({length:11},(_,i)=>[[8+2*i,6,2.3],[8+2*i,19,2.3]]),tone('#f0edda'),.14);
   for(const y of [3,19])for(let i=0;i<5;i++)a+=box(4,y+(y===3?4-i:i)*.64,28,.65,.68,'#953439',i%2?'#ce4442':'#b22939',2+i*.68);
   a+=box(9,2,18,2.5,2.4,'#bcb1a5','#ddd4ca',5.4)+windows(9,4.6,5.8,18,1.6,10,1,glass);
   a+=box(2,8,1,9,6,'#5c5153',blue,2)+box(4,21,28,2,4,'#b0664c','#bfb5a4')+windows(5,23.1,.25,26,3.3,14,1,glass);
   return a+masts(towers,12);
  }},
  deltaCenter:{lot:[32,25],scale:1.3,ground:'#aaa498',beams:[[9,17,9],[23,17,9]],draw({box,form,glass,tone,glow}){
   const plan=[[3,6],[7,2],[25,2],[29,6],[29,18],[25,22],[7,22],[3,18]];
   let a=form(prism(plan,0,7,'#bcab8c','#e8dcc3'))+box(6,4,20,16,1.4,blue,'#dfdfd9',7);
   a+=lines(Array.from({length:9},(_,i)=>[[7+i*2.25,4,8.5],[7+i*2.25,20,8.5]]),tone('#999e9d'),.24);
   a+=windows(7,22.02,1,18,5,10,2,glass)+box(9,21,14,3,.55,blue,'#486982',3.4);
   for(const x of [7,24])a+=box(x,21,1,2,8,'#ded0b3',stone);
   return a+[9,23].map(x=>spotlight(x,17,8.4,glow,box)).join('')+paint([[14,22.1,4],[18,22.1,4],[16,22.1,6.8]],tone('#bd4b40'));
  }},
  cityCreek:{lot:[32,24],scale:1.22,ground:'#c4b8a6',draw({shop,box,tree}){
   let a=shop(street,1,10,29,8,9,'#ccac8b',{floors:3,awning:blue});
   a+=box(14,9,4,15,.15,blue,'#4896a5')+box(12,15,8,2,.5,stone,'#f0d4a0',.2);
   a+=shop(street,1,21,10,8,6,'#b17051',{floors:2,awning:'#366b56'})+shop(street,21,21,10,8,7,'#dcc6a4',{floors:2,awning:copper});
   return a+tree(12,12)+tree(20,19)+tree(13,22,.85);
  }},
  liberty:{lot:[34,26],scale:1.28,ground:'#7eaa61',draw({form,box,tree,tone,glow}){
   let a=form([disc(22,13,10,9,.08,'#d7bc8d'),disc(22,13,9,8,.14,'#518e9e'),disc(24,12,3,2,.2,'#7da957')]);
   for(const [x,y] of [[3,3],[10,4],[15,3],[25,4],[29,4],[23,12],[4,9],[8,18],[13,22],[31,20]])a+=tree(x,y,1.3);
   for(const x of [4,9])for(const y of [11,15])a+=box(x,y,.5,.5,3,stone,stone);
   for(const x of [4,9,15])a+=box(x,17,.25,.25,2.7,blue)+form([disc(x+.12,17,.55,.55,2.8,glow?'!#ffdc7a':stone)]);
   return a+form(ring(6.8,13,[5,4],3,[0,0],6,copper,{n:8}))+line([[14,19,.4],[21,14,.5],[23,12,.5]],tone(stone),1.35);
  }},
  nhmu:{lot:[32,22],scale:1.24,ground:'#b29773',draw({form,box,tone,glass,tree}){
   let a=form(prism([[3,3],[25,1],[30,11],[13,15],[1,9]],0,8,'#994c37','#cb8962'));
   a+=box(8,10,17,6,6,blue,blue)+windows(9,16.1,.4,15,5,12,3,glass);
   for(const [x,y,w,h] of [[1,10,10,7],[18,11,11,5],[4,15,9,3]]){
    a+=form(prism([[x,y],[x+w,y-2],[x+w-1,y+4],[x+2,y+5]],0,h,copper,'#dcaa84'));
    a+=lines([1,2].map(z=>[[x+2,y+5,z],[x+w-1,y+4,z]]),tone('#653c32'),.18);
   }
   return a+tree(27,19)+tree(3,17,.8);
  }},
  // The airport: two long concourses with planes at their gates, the terminal
  // under its wide roof, the garage and the control tower.
  slcAirport:{lot:[64,50],scale:1.5,ground:'#85888a',draw({box,form,tone,glow}){
   const pi=Math.PI,on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4c6c7a'),white='#e4e2da',roof='#c9c8c0',right=x=>(y,z)=>[x,y,z];
   const glaze=(x,y,w,d,z,h)=>panes([...grid(front(y+d+.03),x+.2,z,w-.4,h,Math.max(1,Math.round(w/1.2)),1,.84,1),...grid(right(x+w+.03),y+.2,z,d-.4,h,Math.max(1,Math.round(d/1.2)),1,.84,1)],dark);
   // A plane from above. `turn` points its nose, 0 to the right.
   const plane=(x,y,turn,tail,s=.82)=>{
    const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,.75+h*s],low=([a,b])=>[a+.5*s,b-.25*s,.05];
    const wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
    return panes([wings.map(([u,v])=>low(at(u,v)))],shadow)+line([low(at(-4.2,0)),low(at(3.6,0))],'#05090b55',.8*s)+paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+
     lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+line([at(-4,0,.15),at(3.4,0,.1)],tone('#eceeea'),.98*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],on(tail,1))+line([at(3.35,-.14,.32),at(3.35,.14,.32)],tone('#33464f'),.3*s);
   };
   const tails=['#a5423f','#3f6f92','#a5423f','#d0a24a','#3f6f92','#a5423f','#5f7d63'],row=(y,turn,xs,k=0)=>xs.map((x,i)=>plane(x,y,turn,tails[(i+k)%tails.length])).join('');
   const gates=(xs,from,to)=>lines(xs.map(x=>[[x+1.7,from,1.6],[x+1,to,1.5]]),tone('#a7aca9'),.62);
   const hall=(x,y,w,d)=>panes([[[x+w,y+d,.03],[x+w+1.5,y+d-.7,.03],[x+w+1.5,y-.6,.03],[x+w,y,.03]]],shadow)+box(x,y,w,d,3.2,white,roof)+glaze(x,y,w,d,1.2,1.3)+box(x+1,y+d*.3,w-2,d*.4,.5,'#b7a58c','#ddd8cc',3.2);
   // Lines on the apron.
   let a=lines([18.3,1].map(y=>[[2,y,.03],[62,y,.03]]).concat([[[2.6,1,.03],[2.6,46,.03]],[[61.4,1,.03],[61.4,34,.03]]]),tone('#cdb35d'),.18);
   const far=[9,17.4,25.8,38.2,46.6,55];
   a+=row(4.4,pi/2,far)+gates(far,8.4,6.8)+hall(5,8,54,3.4)+gates(far,11.4,13)+row(15.2,-pi/2,far,3);
   a+=row(22.4,pi/2,far,1)+gates(far,26.4,24.8)+hall(5,26,54,3.4);
   const near=[9,16.6,55.4];
   a+=gates(near,29.4,31)+row(33.2,-pi/2,near,2);
   // The terminal: glass all along the front, and a roof that rises to it.
   a+=panes([[[44,38,.03],[46.6,36.6,.03],[46.6,29,.03],[44,29.4,.03]]],shadow)+box(21,29.4,23,8.6,5.4,'#c7b192',roof)+glaze(21,29.4,23,8.6,2.6,2.6);
   const eave=[[20.2,29.2,5.6],[44.8,29.2,5.6],[44.8,39.4,7.4],[20.2,39.4,7.4]];
   a+=form([[[[44.8,29.2,5.4],[44.8,39.4,5.4],[44.8,39.4,7.4],[44.8,29.2,5.6]],'#b7a58c',[1,0,0]]])+panes(grid(front(38.05),21.3,5.4,22.4,1.5,18,1,.84,1),dark)+form([[eave,'#e9e6dc',[0,-.18,1]],[[[20.2,39.4,6.9],[44.8,39.4,6.9],[44.8,39.4,7.4],[20.2,39.4,7.4]],'#f3f0e6',[0,1,0]]]);
   a+=lines([.2,.4,.6,.8].map(k=>[[20.2+24.6*k,29.2,5.63],[20.2+24.6*k,39.4,7.43]]),tone('#c6c2b6'),.16)+form([[[[28.4,39.44,5],[37,39.44,5],[37,39.44,8.6],[28.4,39.44,8.6]],'!'+(glow?'#2b3a42':tone('#3f5661')),[0,1,0]]])+word('SLC',(u,v)=>[29.5+u*1.55,39.5,5.7+v*1.1],on('#fff2cf',1),.5);
   // The road past the doors, with cars.
   a+=form(prism([[16,40.2],[49,40.2],[49,42.4],[16,42.4]],0,1.5,'#aaa69b','#5d6165'))+lines([[[17,41.3,1.53],[48,41.3,1.53]]],tone('#e4dfc8'),.12);
   for(const [x,c] of [[19,'#d9d4c8'],[25,'#a5423f'],[33,'#efc04a'],[36.4,'#3f6f92'],[43,'#d9d4c8']])a+=box(x,40.7,1.9,.9,.5,c,c,1.55)+box(x+.4,40.75,1,.8,.34,'#2f3b40',c,2.05);
   // The garage with cars on its roof.
   a+=panes([[[45.6,48.6,.03],[47.4,47.6,.03],[47.4,43,.03],[45.6,43.4,.03]]],shadow)+box(20,43.4,25.6,5.2,3.6,'#b0aa9c','#8f918c')+panes([.6,1.7,2.8].flatMap(z=>[...grid(front(48.63),20.4,z,24.8,.55,8,1,.94,1),...grid(right(45.63),43.8,z,4.4,.55,2,1,.92,1)]),glow?'#c9a463':tone('#4d5250'));
   for(const [i,c] of [[0,'#d9d4c8'],[1,'#a5423f'],[3,'#3f6f92'],[4,'#d9d4c8'],[6,'#6d7277'],[8,'#c79a48'],[9,'#d9d4c8'],[11,'#5f7d63']])a+=box(21+i*2,44.6,1.1,2,.45,c,c,3.62)+box(21.1+i*2,45,.9,1,.32,'#2f3b40',c,4.07);
   // The control tower opens toward its glass cab.
   const tx=54,ty=41;
   a+=panes([[[tx+.8,ty+.8,.03],[tx+6,ty-1.6,.03],[tx+5.2,ty-2.8,.03],[tx+.4,ty-.8,.03]]],shadow)+box(tx-3,ty-2,6,4.4,2.4,'#c7b192',roof);
   a+=form([...ring(tx,ty,[1.35,1.35],2.4,[1.05,1.05],13,white,{n:16}),...ring(tx,ty,[1.05,1.05],13,[2.4,2.4],15.4,'#cfcac0',{n:16})])+form([...ring(tx,ty,[2.4,2.4],15.4,[2.75,2.75],17.2,glow?'!#ffdc98':'#4c6c7a',{n:16}),...ring(tx,ty,[2.9,2.9],17.2,[2.9,2.9],17.7,white,{n:16}),disc(tx,ty,2.9,2.9,17.7,'#dcdad2',16)]);
   a+=lines([-.3,.3,.9,1.5,2.1].map(r=>[[tx+2.42*Math.cos(r),ty+2.42*Math.sin(r),15.5],[tx+2.77*Math.cos(r),ty+2.77*Math.sin(r),17.15]]),tone(white),.16)+line([[tx,ty,17.7],[tx,ty,20.4]],tone('#8b979b'),.2)+line([[tx,ty,20.4],[tx,ty,20.45]],on('#c4553f'),.42);
   return a+grove([[12,45,1.1],[8,46.6,.95],[50,47,1],[58.6,46.6,1.05]],tone,'#5f8f5b');
  }},
  // Hogle Zoo: the lighthouse over the seals’ pool, the savanna, the little
  // train and the gate on Sunnyside Avenue.
  hogle:{lot:[40,30],scale:1.24,ground:'#5b8a55',draw({form,box,tone,glow,glass,rock,figure,giraffe}){
   const on=(hex,by)=>glow?hex:tone(hex,by),sand='#cbab7c',path='#b9ab95',flat=(points,c)=>[points.map(([x,y])=>[x,y,.03]),c,[0,0,1]];
   let a=form([flat([[17,2],[34,1.6],[38.4,5],[38,13],[30,15.4],[19,14],[16.4,8]],sand),flat([[16,30],[24.4,30],[23,22.6],[27,17.6],[38,17.4],[38,15.2],[26,15.6],[17.4,15],[14.4,17],[3,17.6],[3,19.4],[14.6,19.4],[17,22.6]],path)]);
   a+=grove([[15.4,1.8,1],[36.6,1.8,.9],[1.6,2.6,.9]],tone);
   // Rocks, the pool and the lighthouse.
   a+=form([flat(oval(9,10.6,6.4,4,0,20),'#8f8676'),flat(oval(9.2,10.6,5.6,3.3,0,20),'#3b8fb4')])+rock([[1.4,2],[12.6,1.6],[14,5],[11,7.6],[4,8],[1,5.6]],[[2.4,2.6,2.6],[11.4,2.2,2.2],[12.4,4.6,1.5],[10,6.6,1.2],[4.6,6.8,1.6],[2,5,2]],['#a99a84','#978873','#b8aa94']);
   const lx=6.4,ly=4.6,bands=['#f1ede2','#b8413a','#f1ede2','#b8413a','#f1ede2'];
   bands.forEach((c,i)=>{const r=1.5-i*.12;a+=form(ring(lx,ly,[r,r],2+i*1.7,[r-.12,r-.12],3.7+i*1.7,c,{n:16}))});
   a+=form([...ring(lx,ly,[1.35,1.35],10.5,[1.35,1.35],10.8,'#3b4348',{n:16}),disc(lx,ly,1.35,1.35,10.8,'#565f64',16)])+form(ring(lx,ly,[.75,.75],10.8,[.75,.75],12.1,glow?'!#ffe9a8':'#9fc6d0',{n:12}))+form(ring(lx,ly,[1.05,1.05],12.1,[.05,.05],13.2,'#b8413a',{n:12}))+panes([4.4,7.8].map(z=>[[lx+.1,ly+1.44,z],[lx+.62,ly+1.36,z],[lx+.62,ly+1.36,z+.8],[lx+.1,ly+1.44,z+.8]]),glass);
   const seal=[[0,0],[.1,.5],[.8,.75],[1.35,1.5],[1.75,1.6],[1.95,1.35],[1.65,1.15],[1.6,.4],[1.9,0]];
   a+=form([disc(7.4,11.2,1.8,1,.3,'#a99a84',10)])+figure(seal,6.6,10.9,'#4a5258',{size:.95,depth:.5,z:.3})+line([[11,10.2,.1],[12,10.4,.1]],tone('#57646b'),.5)+lines([[[4.6,12.6,.06],[6,12.8,.06]],[[10.6,12.4,.06],[12.2,12.2,.06]]],tone('#8fc6d8'),.14);
   // The savanna: a shade tree, giraffes and zebras.
   a+=panes([oval(28.4,4.6,3.6,1.3,.05,12)],shadow)+line([[26.6,5,0],[26.9,5,3.4]],tone('#6b4a30'),.5)+lines([[[26.9,5,3],[25.2,5,4.4]],[[26.9,5,3],[28.8,5,4.4]]],tone('#6b4a30'),.26)+form([...ring(26.9,5,[3.2,2],4.2,[3.4,2.1],4.8,'#5e8a4a',{n:16}),disc(26.9,5,3.4,2.1,4.8,'#77a45b',16)]);
   a+=giraffe(19.6,7.6,1.15)+giraffe(33.8,9.4,1.02,-1);
   const zebra=(x,y,s,f)=>{const at=(u,v)=>[x+u*s*f,y+.62*s,v*s],body=[[0,0],[0,1.3],[-.15,1.9],[.3,2.15],[1.5,2.05],[2.05,2.75],[2.3,2.95],[2.85,2.4],[2.7,2.15],[2.3,2.2],[1.95,1.4],[1.9,0],[1.6,0],[1.55,1.15],[.45,1.1],[.3,0]];
    return figure(body,x,y,'#eeebe2',{size:s,depth:.6*s,flip:f})+lines([.12,.45,.78,1.11,1.44].map(u=>[at(u,1.25),at(u+.1,2.05)]).concat([[at(1.85,1.75),at(1.62,2.2)],[at(2.12,2.15),at(1.92,2.6)],[at(.02,.5),at(.28,.5)],[at(1.62,.6),at(1.9,.6)]]),tone('#2e2f31'),.2*s)};
   a+=zebra(24.6,10.6,1.05,1)+zebra(29.2,12.2,1,1)+lines([[[17.4,13.6,.9],[30,15,.9],[38,12.8,.9]]],tone('#7a5a3c'),.2)+lines([[17.4,13.6],[20.6,14],[23.8,14.3],[27,14.7],[30,15],[34,13.9],[38,12.8]].map(([x,y])=>[[x,y,0],[x,y,1.05]]),tone('#7a5a3c'),.22);
   // The train on its track.
   const track=[[.6,21.4],[6,21],[12,21.6],[15,24.4],[13,27.6],[7,28.6],[1.4,27.4],[.6,21.4]];
   a+=lines([track.map(([x,y])=>[x,y,.05])],tone('#7a6a55'),1.1)+lines([track.map(([x,y])=>[x,y-.28,.08]),track.map(([x,y])=>[x,y+.28,.08])],tone('#b9bfc0'),.13)+pines([[4.2,24.2,1.1],[7.2,25.2,1.25],[10.4,24.4,1.05]],tone);
   const car=(x,c)=>box(x,27.6,2.1,1.3,1,c,'#4d3a2c',.35)+box(x-.05,27.5,2.2,1.5,.18,'#efe3c4','#efe3c4',2.3)+lines([.15,1.95].map(u=>[[x+u,28.9,1.3],[x+u,28.9,2.3]]),tone('#efe3c4'),.14)+lines([.5,1.6].map(u=>[[x+u,28.92,.35],[x+u+.01,28.92,.35]]),tone('#25292b'),.6);
   a+=car(1.6,'#b8413a')+car(4.2,'#2f7a6a')+car(6.8,'#c9973d')+box(9.4,27.6,2.7,1.3,1.05,'#2d4d3c','#3b634e',.35)+box(9.4,27.5,1,1.5,1.9,'#b8413a','#8e312c',.5)+line([[11.4,28.2,1.4],[11.4,28.2,2.4]],tone('#25292b'),.5)+lines([.6,1.5,2.3].map(u=>[[9.4+u,28.92,.4],[9.41+u,28.92,.4]]),tone('#25292b'),.72);
   // The gate: stone piers, a wooden beam with the name, and two ticket booths.
   a+=grove([[37.4,20.6,1]],tone);
   for(const x of [15,24.4])a+=box(x,24.4,1.9,1.9,5,'#a08d74','#c3b397')+box(x-.25,24.15,2.4,2.4,.4,'#6d4c33','#8a6242',5);
   a+=box(15.4,24.9,10.6,.9,1.7,'#7a5437','#94694a',4.9)+word('HOGLE ZOO',(u,v)=>[16.3+u*.68,25.83,5.25+v*.5],on('#ffe9b8',1),.24);
   a+=box(27.4,22.6,8,4.6,2.8,'#c9b18a','#a08d74')+form(gable(26.9,22,9,5.8,2.8,2.4,'#4f7a63','#c9b18a'))+panes([...grid(front(27.23),28,.7,6.8,1.5,4,1,.74,1)],glass)+box(27.8,27.2,7.2,.9,.16,'#b8413a','#cf5a50',2.35);
   return a+grove([[2.6,18.6,.7]],tone);
  }},
  // This Is the Place Monument: a granite pylon with three bronze men on top,
  // long low walls, and bronze riders at both ends.
  thePlace:{lot:[40,17.4],scale:1.1,ground:'#7a9a5e',draw({form,box,tone,glow}){
   const granite='#d9cfbf',bronze='#6f5a3c',person=(x,y,z,s=1)=>box(x-.38*s,y-.3*s,.76*s,.6*s,1.9*s,bronze,bronze,z)+box(x-.5*s,y-.36*s,1*s,.7*s,.8*s,'#7d6746',bronze,z+1.1*s)+form(ring(x,y,[.3*s,.3*s],z+1.95*s,[.24*s,.24*s],z+2.55*s,'#7d6746',{n:8}))+form([disc(x,y,.42*s,.36*s,z+2.5*s,bronze,8)]);
   const horse=(x,y,z,f)=>line([[x-1*f,y,z+1.5],[x+.9*f,y,z+1.6]],tone(bronze),.95)+lines([-1,-.6,.6,1].map(u=>[[x+u*f,y,z],[x+u*f,y,z+1.3]]),tone('#5c4a31'),.26)+line([[x+.9*f,y,z+1.7],[x+1.5*f,y,z+2.6],[x+2*f,y,z+2.4]],tone(bronze),.5)+line([[x-.1*f,y,z+1.9],[x-.1*f,y,z+3]],tone('#7d6746'),.6)+line([[x-.1*f,y,z+3.4],[x-.1*f,y,z+3.42]],tone('#7d6746'),.55);
   let a=form([[[[11,17.4,.02],[29,17.4,.02],[34,9,.02],[6,9,.02]],'#c8bda9',[0,0,1]]])+grove([[12.4,2.4,1.15],[15,3.6,.9],[24.4,3.6,1],[28.6,2.2,1.1]],tone)+box(3,6,34,6,.5,'#b9ae9b','#cfc5b3')+box(4,6.6,32,4.6,.5,'#c5baa7','#d8cebd',.5);
   for(const x of [4.6,30.4])a+=box(x,7,5,3.4,3.4,granite,'#e6ddce',1)+horse(x+2.5,8.6,4.4,x<20?-1:1);
   for(const x of [9.6,23])a+=box(x,7.6,7.4,2.2,2.4,granite,'#e6ddce',1)+panes(grid(front(9.83),x+.4,1.5,6.6,1.5,3,1,.86,1),tone('#87704c'))+lines([0,1,2].flatMap(i=>[.5,1.1,1.6].map(u=>[[x+.55+i*2.2+u,9.86,1.65],[x+.55+i*2.2+u,9.86,2.6]])),tone(bronze),.34);
   a+=box(16.4,6.4,7.2,4.4,2.6,granite,'#e6ddce',1)+box(17.6,6.9,4.8,3.4,9.4,granite,'#e6ddce',3.6)+box(17.2,6.6,5.6,4,.6,'#cbbfac','#e6ddce',13)+lines([18.7,20,21.3].map(x=>[[x,10.33,4.2],[x,10.33,12.4]]),tone('#c2b6a2'),.18);
   a+=box(18.2,10.8,3.6,.12,1.7,bronze,bronze,1.3);
   for(const x of [18.4,20,21.6])a+=person(x,8.7,13.6,x===20?1.15:1.05);
   // Lamps shine up the front at night.
   if(glow)a+=paint([[17.6,10.34,3.7],[22.4,10.34,3.7],[22.4,10.34,12.9],[17.6,10.34,12.9]],'#ffe0a04d')+lines([18.4,20,21.6].map(x=>[[x,11.6,1.1],[x+.05,11.6,1.1]]),'#ffe6a8',.5);
   // Flower beds on both sides of the plaza.
   for(const x of [13.4,24])a+=box(x,13.6,2.8,1.4,.4,'#b9ae9b','#5f8f4d')+lines([.5,1.1,1.7,2.3].flatMap(u=>[.4,.95].map(v=>[[x+u,13.6+v,.5],[x+u+.03,13.6+v,.5]])),tone('#d9763f'),.42);
   return a+pines([[3,14.6,.95],[37,14.6,.95]],tone);
  }}
 };
});
