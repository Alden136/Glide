// Salt Lake City landmarks. Coordinates on each lot are in the same frame as the other cities.
addSights(({frame,ring,oval,disc,panes,grid,patch,arch,onFront,paint,lines,line,prism,grove,pines,gable,word,shadow,spotlight})=>{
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
   // The control tower: eight flat sides that sweep out to a walkway, the cab
   // with its slanted glass, and antennas on top.
   const tx=54,ty=41,eighth={n:8,from:pi/8,to:pi/8+2*pi},stone='#cfc7ba',sides=(r,z,R,Z,c)=>ring(tx,ty,[r,r],z,[R,R],Z,c,eighth),corner=(r,z,i)=>[tx+r*Math.cos(pi/8+i*pi/4),ty+r*Math.sin(pi/8+i*pi/4),z],level=(r,z)=>[7,0,1,2,3].map(i=>corner(r,z,i));
   const sweep=[[1.5,2.4],[1.36,12.4],[1.46,13.4],[1.74,14.3],[2.2,15],[2.75,15.5]],top=(r,z,c)=>[level(r,z).concat([4,5,6].map(i=>corner(r,z,i))),c,[0,0,1]];
   a+=panes([[[57,43.4,.03],[58.2,42.8,.03],[58.2,40.6,.03],[63,38.4,.03],[63,36.6,.03],[58.2,38.6,.03],[57,39.2,.03]]],shadow)+box(tx-3,ty-2,6,4.4,2.4,'#c7b192',roof);
   for(let i=1;i<sweep.length;i++)a+=form(sides(...sweep[i-1],...sweep[i],stone));
   a+=lines([4.4,6.4,8.4,10.4].map(z=>level(1.5-.014*(z-2.4),z)).concat([level(1.46,13.4),level(1.74,14.3)],[7,0,1,2,3].map(i=>sweep.map(([r,z])=>corner(r,z,i)))),tone('#a8a093'),.08);
   a+=form([...sides(2.75,15.5,2.75,15.75,stone),top(2.75,15.75,'#b9b2a5')])+form(sides(2.3,15.75,2.3,16.5,glow?'!#c9a463':'#3f4a4e'))+lines([level(2.72,16.15)],tone('#8b979b'),.1)+form([...sides(2.95,16.5,2.8,16.8,'#ddd5c8'),...sides(2.8,16.8,2,17.3,'#ddd5c8')]);
   a+=form(sides(1.95,17.3,2.35,18.6,glow?'!#ffdc98':'#3f6a72'))+lines([7,0,1,2,3].map(i=>[corner(1.97,17.3,i),corner(2.37,18.6,i)]),tone('#e4ddd0'),.13)+form([...sides(2.42,18.6,2.12,19.5,'#e0d9cc'),top(2.12,19.5,'#c9c2b6')])+form([...ring(tx,ty,[1.05,1.05],19.5,[.75,.75],19.95,'#e6e0d4',{n:12}),disc(tx,ty,.75,.75,19.95,'#efe9de',12)]);
   a+=lines([[-1.5,.5,1.7],[-.9,1.2,1.2],[1.5,.2,1.9],[.8,1.3,1.4],[1.2,-1.1,1.6],[-.2,-1.5,2.2]].map(([x,y,h])=>[[tx+x,ty+y,19.4],[tx+x,ty+y,19.5+h]]),tone('#9aa4a6'),.1)+line([[tx,ty,20],[tx,ty,20.05]],on('#c4553f'),.36);
   return a+grove([[12,45,1.1],[8,46.6,.95],[50,47,1],[58.6,46.6,1.05]],tone,'#5f8f5b');
  }},
  // Hogle Zoo: the lighthouse over the seals’ pool, the savanna, the little
  // steam train, and the entrance with its curved wall and boulders of red
  // sandstone on Sunnyside Avenue.
  hogle:{lot:[40,30],scale:1.24,ground:'#5b8a55',draw({form,box,tone,glow,glass,rock,figure,giraffe}){
   const sand='#cbab7c',path='#b9ab95',flat=(points,c)=>[points.map(([x,y])=>[x,y,.03]),c,[0,0,1]];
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
   const maroon='#7d2f2b',black='#2b2d2e',wheels=(x,list,size)=>lines(list.map(u=>[[x+u,28.92,size*.55],[x+u+.01,28.92,size*.55]]),tone(black),size)+lines(list.map(u=>[[x+u,28.96,size*.55],[x+u+.01,28.96,size*.55]]),tone('#a5483d'),size*.45);
   const car=x=>box(x,27.6,2.1,1.3,.8,maroon,'#6b4a30',.4)+lines([.5,1.1,1.7].map(u=>[[x+u,28.7,1.2],[x+u,28.7,1.65]]),tone('#a07850'),.24)+lines([.12,1.98].map(u=>[[x+u,28.86,1.2],[x+u,28.86,2.35]]),tone('#b9bfc0'),.12)+box(x-.08,27.45,2.26,1.6,.2,'#8f3a33','#a5483d',2.35)+wheels(x,[.5,1.6],.5);
   a+=car(1.2)+car(3.75)+car(6.3)+box(8.85,27.5,1.3,1.5,1.75,maroon,black,.45)+box(8.7,27.35,1.6,1.8,.18,'#8f3a33','#a5483d',2.2)+onFront(9.15,1.25,.7,.6,29.02,glow?'#ffdc98':tone('#33464f'))+line([[10.3,28.25,1.15],[12.1,28.25,1.15]],tone(black),1.02)+line([[10.3,28.45,1.42],[12,28.45,1.42]],tone('#4a4e50'),.2)+line([[10.9,28.25,1.6],[10.9,28.25,1.95]],tone('#c9a24d'),.32)+line([[11.7,28.25,1.6],[11.7,28.25,2.3]],tone(black),.3)+form(ring(11.7,28.25,[.22,.22],2.2,[.5,.5],2.65,maroon,{n:8}))+form([disc(11.7,28.25,.5,.5,2.65,'#a5483d',8)])+line([[12.55,28.25,1.3],[12.56,28.25,1.3]],glow?'#fff0c2':tone('#d9b45a'),.36)+wheels(8.85,[.55,1.5,2.25,3],.6)+paint([[12.5,28.95,.15],[13.2,28.3,.15],[12.6,28.3,.75]],tone(maroon));
   // The gate: stone pillars under a wooden arch, and the ticket booths.
   const red=['#a8543a','#954830','#b8644a'],wood='#8a6a42',bow=Array.from({length:11},(_,i)=>[16.9+i*.665,4.4+2.1*Math.sin(Math.PI*i/10)]);
   for(const x of [16.4,23])a+=box(x,20.6,1.1,1.1,4,'#a08a6c','#c3b397')+box(x-.15,20.45,1.4,1.4,.3,'#6f7c82','#8b979b',4);
   a+=lines([20.6,21.6].map(y=>bow.map(([x,z])=>[x,y,z])),tone(wood),.5)+lines(bow.map(([x,z])=>[[x,20.1,z+.3],[x,22.1,z+.3]]),tone('#a3825a'),.24)+(glow?lines(bow.map(([x,z])=>[[x,22.1,z],[x+.02,22.1,z]]),'#ffe6a8',.3):'');
   a+=box(26.8,19.4,8,3,2.6,'#c9b18a','#a08d74')+form(gable(26.4,18.9,8.8,4,2.6,1.7,'#6f5a48','#c9b18a'))+panes([...grid(front(22.43),27.3,.7,7,1.4,4,1,.74,1)],glass)+box(27.1,22.4,7.4,.7,.16,'#8f3a33','#a5483d',2.2);
   a+=grove([[37.4,20.6,1]],tone);
   // Boulders on the bank, and the low curved wall with the zoo's name.
   a+=rock([[25.6,25.6],[29.6,25.2],[30.6,26.8],[26,27]],[[26.2,25.9,1.9],[29,25.6,2.3],[29.8,26.6,1.6],[26.6,26.7,1.5]],red)+rock([[30.4,25],[34.4,24.8],[35.4,27],[31,27.6]],[[30.9,25.4,4.6],[33.6,25.2,5],[34.4,26.8,3.4],[31.4,27,3.8]],red,{step:1.3,seam:'#7a3a28',width:.12})+rock([[34.6,24.8],[37.4,24.7],[38,26.3],[35,26.5]],[[35.1,25.1,2.4],[36.9,25,2.7],[37.4,26,1.9],[35.5,26.2,2]],red)+rock([[27.6,26.4],[29.2,26.2],[29.6,27.4],[27.8,27.5]],[[28,26.7,3.2],[28.8,26.6,3.6],[29,27.1,2.6],[28.2,27.2,2.8]],red);
   const bend=u=>28.9-1.5*((u-31.6)/7.4)**2,cuts=Array.from({length:9},(_,i)=>24.4+i*14.4/8);
   a+=form(prism([...cuts.map(x=>[x,bend(x)]),...[...cuts].reverse().map(x=>[x,bend(x)-.8])],0,1.9,'#a65a42','#8f4a36'));
   a+=lines([.5,.95,1.4].map(z=>cuts.map(x=>[x,bend(x)+.03,z])).concat([0,1,2,3].flatMap(r=>Array.from({length:7},(_,i)=>{const x=25.2+i*2+(r%2);return [[x,bend(x)+.03,r*.46+.03],[x,bend(x)+.03,r*.46+.46]]}))),tone('#8a4634',.86),.08)+lines([cuts.map(x=>[x,bend(x)-.1,1.95])],tone('#bd7258'),.28);
   a+=word('HOGLE ZOO',(u,v)=>{const x=25.7+u*.92;return [x,bend(x)+.06,.42+v*.52]},glow?'#ffe9b8':tone('#2e2f2e'),.24);
   return a+grove([[2.6,18.6,.7]],tone);
  }},
  // This Is the Place Monument: a tall granite tower that narrows toward the
  // three men on top, riders on its shoulders, a chief in front, and walls
  // with wagon trains that end in groups of explorers. All the bronze is green
  // with age.
  thePlace:{lot:[40,20],scale:1.1,ground:'#7a9a5e',draw({form,box,tone,glow}){
   const granite='#c9c1b2',light='#d8d0c1',seam='#2e291f2e',bronze=tone('#3f584e',glow?1.75:1),shine=tone('#5c7a6c',glow?1.75:1),brick='#9c6350';
   // Men in long coats: a leg, a coat, a head and maybe a hat, all from behind to front.
   const man=(x,y,z,s=1,hat=false)=>lines([-.2,.2].map(k=>[[x+k*s,y,z],[x+k*s,y,z+1*s]]),bronze,.27*s)+paint([[x-.46*s,y,z+.8*s],[x+.46*s,y,z+.8*s],[x+.4*s,y,z+2.1*s],[x+.22*s,y,z+2.3*s],[x-.22*s,y,z+2.3*s],[x-.4*s,y,z+2.1*s]],bronze)+lines([[[x-.42*s,y,z+2*s],[x-.52*s,y,z+1.25*s]],[[x+.42*s,y,z+2*s],[x+.52*s,y,z+1.25*s]]],bronze,.24*s)+line([[x-.12*s,y,z+1.05*s],[x-.12*s,y,z+2.05*s]],shine,.2*s)+line([[x,y,z+2.62*s],[x,y,z+2.66*s]],bronze,.46*s)+(hat?line([[x-.3*s,y,z+2.78*s],[x+.3*s,y,z+2.78*s]],bronze,.2*s):'');
   // A rider whose horse faces along `u`.
   const rider=(x,y,z,[u,v],s=1,arm=false)=>{const at=(a,h)=>[x+a*u*s,y+a*v*s,z+h*s];return lines([-.85,-.55,.55,.9].map(a=>[at(a,0),at(a*.92,1.2)]),bronze,.22*s)+line([at(-.85,1.45),at(.8,1.5)],bronze,.8*s)+line([at(.8,1.6),at(1.25,2.4),at(1.65,2.2)],bronze,.42*s)+line([at(-1.15,1.6),at(-1.35,.8)],bronze,.18*s)+line([at(0,1.8),at(0,2.75)],bronze,.56*s)+line([at(-.05,2),at(-.05,2.7)],shine,.2*s)+line([at(0,3.3),at(0,3.32)],bronze,.44*s)+(arm?line([at(.1,2.7),at(.7,3.5)],bronze,.2*s):'')};
   // A block whose walls lean in.
   const lean=(x,y,w,d,z,h,i,c,roof=light)=>{const A=[[x,y+d],[x+w,y+d],[x+w,y]],B=[[x+i,y+d-i],[x+w-i,y+d-i],[x+w-i,y+i]];return form([[[[...A[0],z],[...A[1],z],[...B[1],z+h],[...B[0],z+h]],c,[0,1,.05]],[[[...A[1],z],[...A[2],z],[...B[2],z+h],[...B[1],z+h]],c,[1,0,.05]],[[[...B[0],z+h],[...B[1],z+h],[...B[2],z+h],[x+i,y+i,z+h]],roof,[0,0,1]]])};
   let a=form([[[[17,17,.02],[23,17,.02],[23,20,.02],[17,20,.02]],'#c4bba9',[0,0,1]]])+form([[oval(20,12.6,16.6,6.4,.02,30),'#c4bba9',[0,0,1]]])+form([[oval(20,12.6,15.4,5.6,.03,30),brick,[0,0,1]]])+lines([oval(20,12.6,11.6,3.9,.05,30),oval(20,12.6,8,2.6,.05,30)].map(o=>[...o,o[0]]),tone('#b57d68'),.14);
   a+=grove([[10.6,2.4,1.15],[14,3.4,.9],[26.4,3.2,1],[30.4,2.2,1.1]],tone)+panes([[[23.6,10.8,.04],[29.4,8.2,.04],[29.4,3.4,.04],[23.6,5.4,.04]]],shadow);
   a+=box(4.4,6,31.2,5.6,.6,'#b4ab9b','#c9c0b0');
   // Walls with the wagon trains.
   const wagons=x=>panes([patch(front(9.63),x+.3,1.5,5.8,.3)],bronze)+[1.5,4.1].map(u=>panes([arch(front(9.66),x+u,2.1,1.7,1.35)],shine)+lines([.35,1.35].map(k=>[[x+u+k,9.68,1.95],[x+u+k+.01,9.68,1.95]]),bronze,.66)+lines([.55,1.1].map(k=>[[x+u+k,9.7,2.2],[x+u+k,9.7,3.3]]),bronze,.1)).join('')+lines([.7,3.6,6].map(u=>[[x+u,9.68,1.8],[x+u,9.68,2.6]]),bronze,.44)+lines([.7,3.6,6].map(u=>[[x+u,9.68,3],[x+u+.01,9.68,3]]),bronze,.36);
   const reach=x=>box(x,7.2,7.4,2.4,3.4,granite,light,.6)+lines([[[x,9.62,1.4],[x+7.4,9.62,1.4]],[[x,9.62,3.6],[x+7.4,9.62,3.6]]],seam,.1)+wagons(x+.5);
   // Everything from left to right, so that each part covers what it hides.
   const group=x=>box(x,6.4,4.4,4,4,granite,light,.6)+lines([[[x,10.42,1.9],[x+4.4,10.42,1.9],[x+4.43,6.4,1.9]],[[x,10.42,3.2],[x+4.4,10.42,3.2],[x+4.43,6.4,3.2]]],seam,.1)+box(x-.15,6.25,4.7,4.3,.25,light,light,4.6)+man(x+1.1,7.4,4.85,.9,true)+man(x+3.4,7.3,4.85,.9)+rider(x+2.2,8.2,4.85,[1,0],.95)+man(x+.8,9.3,4.85,.95)+man(x+1.7,9.7,4.85,.9,true)+man(x+3.4,9.5,4.85,.95,true);
   a+=group(4.4)+reach(8.6);
   // The tower on its broad foot.
   a+=box(16,5.8,8,5.2,4.6,granite,light,.6)+lines([1.9,3.2,4.4].map(z=>[[16,11.02,z],[24.03,11.02,z],[24.03,5.8,z]]),seam,.1);
   a+=lean(17.4,6.2,5.2,4.6,5.2,13,.7,granite);
   const wall=(z,x)=>{const i=.7*(z-5.2)/13;return x==='l'?[17.4+i,10.83-i,z]:x==='r'?[22.63-i,10.83-i,z]:[22.63-i,6.2+i,z]};
   a+=lines([6.8,8.4,10,11.6,13.2,14.8,16.4].map(z=>[wall(z,'l'),wall(z,'r'),wall(z,'b')]),seam,.09)+lines([[7.6,19.4],[9.2,20.8],[10.8,19.2],[12.4,20.6]].map(([z,x])=>[[x,wall(z-.8,'l')[1],z-.8],[x,wall(z+.8,'l')[1],z+.8]]),seam,.09);
   a+=[['THIS IS',17.1,.27],['THE',16.1,.27],['PLACE',15.1,.27]].map(([text,z,k])=>word(text,(u,v)=>[20-(text.length*1.5-.5)*k/2+u*k,10.86-.7*(z-5.2)/13,z-.35+v*.33],glow?'#fff2cf':tone('#8d8475'),.12)).join('');
   if(glow)a+=paint([wall(5.4,'l'),wall(5.4,'r'),wall(17.9,'r'),wall(17.9,'l')],'#ffe0a03d');
   a+=box(18.1,6.9,3.8,3.2,.3,light,light,18.2)+man(18.95,8.4,18.5,1.15)+man(20.05,8.5,18.5,1.3)+man(21.15,8.6,18.5,1.15)+line([[21.8,8.7,19.9],[22,8.7,18.5]],bronze,.12);
   for(const [y,s] of [[6.9,.74],[8.5,.74],[10,.74]])a+=rider(23.3,y-.2,5.2,[0,1],s);
   a+=reach(24)+group(31.2);
   // The chief and his horse in front.
   a+=box(18.2,11,3.6,2.6,3,granite,light,.3)+panes([patch(front(13.63),18.6,.7,2.8,2)],tone('#a79f90'))+rider(19.8,12,3.3,[-1,0],.85)+man(20.9,12.9,3.3,.95)+line([[21,12.95,5],[21.7,12.95,6.1]],bronze,.22);
   // Two slanted plaques, and stone benches around the plaza.
   for(const x of [13.4,25])a+=form([[[[x,14.6,.2],[x+2.4,14.6,.2],[x+2.4,13.6,1.5],[x,13.6,1.5]],'#4a5250',[0,.8,.7]],[[[x+2.4,14.6,0],[x+2.4,13.6,0],[x+2.4,13.6,1.5],[x+2.4,14.6,.2]],granite,[1,0,0]]])+lines([.5,.85,1.2].map(k=>[[x+.4,14.62-(k-.2)*.77,k],[x+2,14.62-(k-.2)*.77,k]]),tone('#8b9791'),.1);
   for(const [x,y] of [[8.2,17.2],[12.4,18.2],[25.2,18.2],[29.4,17.2]])a+=box(x,y,2.6,.7,.6,'#b4ab9b',light);
   if(glow)a+=lines([[17.2,12],[22.8,12],[7,12.4],[33,12.4]].map(([x,y])=>[[x,y,.3],[x+.05,y,.3]]),'#ffe6a8',.5);
   return a+pines([[2.6,16.4,.95],[37.4,16.4,.95]],tone);
  }}
 };
});
