// Salt Lake City landmarks. Coordinates on each lot are in the same frame as the other cities.
addSights(({frame,ring,disc,panes,grid,paint,lines,line,prism,spotlight})=>{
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
  }}
 };
});
