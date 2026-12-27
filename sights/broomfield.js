// The places of Broomfield.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,grove,word,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// The part of a round wall that can be seen, and a cone on top of it.
const drum=(x,y,r,z,h,color,{n=16,from=-.6,to=2.6}={})=>ring(x,y,[r,r],z,[r,r],z+h,color,{n,from,to});
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// A name on a wall that faces the front, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644;
// Someone standing, with a shirt of its own color.
const people=(list,tone,glow)=>[...list].sort((a,b)=>near(a)-near(b)).map(([x,y,c,z=0])=>line([[x,y,z],[x,y,z+.8]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,z+.75],[x,y,z+1.35]],tone(c,glow?1.35:1),.54)+line([[x,y,z+1.82],[x,y,z+1.87]],tone('#d9b08c',glow?1.3:1),.44)).join('');
const lamps=(list,tone,glow,h=3)=>list.map(([x,y])=>line([[x,y,0],[x,y,h]],tone('#3a4246'),.2)+line([[x,y,h+.2],[x,y,h+.25]],glow?'#fff0c2':tone('#e9ebe4'),.66)).join('');
// A tent on four posts.
const tent=(x,y,w,d,c,{form,tone},h=2.3,top=1.3)=>panes([shade(x+w,y,d,h)],shadow)+lines([[x+.1,y+d-.1],[x+w-.1,y+d-.1],[x+w-.1,y+.1]].map(([a,b])=>[[a,b,0],[a,b,h]]),tone('#e4ddca'),.16)+form(pitched(flat,x,y+d,w,d,h,top,c,c,{hip:w/2-.02}));
return {
 // FlatIron Crossing: stone wings around a tall court, with red roofs that lean
 // back like the Flatirons, and an open-air village with a cinema in front.
 flatiron:{lot:[56,42],ground:'#a59f91',scale:1.5,draw({form,tone,glow,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,stone='#cdb894',sand='#b99a72',red='#a85f47',rust='#8d4c39',roof='#97958c',cream='#e6dcc8';
  // Trees behind, the street in front, parking on both sides, and the plaza.
  let art=paint(slab(0,36.4,56,5.6),tone('#6d7275'))+lines(Array.from({length:14},(_,i)=>[[1+i*4,39.2,.04],[3+i*4,39.2,.04]]),tone('#d9cfae'),.16)+paint(slab(0,34.8,56,1.6),tone('#c9bda6'))+paint(slab(19.6,20,13.6,14.8),tone('#c8b48f'))+panes(Array.from({length:7},(_,i)=>slab(19.6+(i%2)*1.9,20.4+i*2.1,11.7,.42,.03)),tone('#b89e78'))+
   paint(slab(41.4,20.6,14.6,3.4),tone('#6d7275'));
  art+=grove([[2,2,.9],[6.6,1.4,.75],[17,2,.8],[21,1.4,.7],[36,2,.75],[40.4,1.5,.85],[53.6,2.2,.8]],tone);
  // The two big stores at the ends: stone below, a darker band on top.
  const store=(x,y,w,d,h,c)=>panes([shade(x+w,y,d,h,56)],shadow)+form(cube(x,y,w,d,0,h,c,roof))+form([...cube(x-.15,y-.15,w+.3,d+.3,h-1,1,cream,roof)])+panes([slab(x+.8,y+.8,w-1.6,d-1.6,h+.02)],tone('#a9a69c'))+form([...cube(x+w*.2,y+d*.3,2.6,1.8,h,.8,'#a7aaab','#c2c6c6'),...cube(x+w*.6,y+d*.25,2,1.6,h,.7,'#a7aaab','#c2c6c6')]);
  art+=store(2,6,14,12.6,6.2,stone);
  // The halls between them, with a row of roof windows.
  art+=form(cube(16,8.6,23,9.4,0,4.6,sand,roof))+panes([0,1,2].map(i=>slab(17.2+i*1.7,9.6,1.1,7,4.63)).concat([0,1].map(i=>slab(35.2+i*1.7,9.6,1.1,7,4.63))),glow?'#ffe2a0':tone('#8fb4bb'));
  // A roof that leans back: glass below its low edge, and its side of stone.
  const lean=(x,w,y0,y1,z0,z1,c)=>form([[[[x,y1,z0],[x+w,y1,z0],[x+w,y0,z1],[x,y0,z1]],c,[0,.6,1]],[[[x+w,y1,z0],[x+w,y0,z1],[x+w,y0,z0]],rust,[1,0,0]]])+lines([1,2,3,4].map(i=>[[x+w*i/5,y1,z0+.02],[x+w*i/5,y0,z1+.02]]),tone(rust,1.05),.09)+line([[x,y1,z0],[x+w,y1,z0]],tone(cream),.3);
  art+=form(cube(18.4,8,5.6,8.6,4.6,1.2,stone))+panes(grid(front(16.63),18.7,4.7,5,.95,5,1,.86,1),dark)+lean(18.1,6.2,7.7,17,5.8,9.6,red);
  art+=form(cube(31.4,8,5.6,8.6,4.6,1.2,stone))+panes(grid(front(16.63),31.7,4.7,5,.95,5,1,.86,1),dark);
  art+=form(cube(23.6,7.4,8.2,11.6,0,7.6,stone))+panes([...grid(front(19.03),24.1,.1,7.2,6.9,6,4,.9,.9),...grid(right(31.83),17.2,5,1.4,2.2,1,2,.9,.86)],dark)+lean(23.2,9,6.9,19.7,7.6,13,red)+line([[23.2,19.7,7.6],[23.2,6.9,13]],tone(rust),.24)+lean(31.2,6.2,7.7,17,5.8,9.6,red);
  // Piers of stone and the name over the doors.
  art+=form([...cube(22.6,18.9,1.3,1.5,0,8,'#b08d64',cream),...cube(31.6,18.9,1.3,1.5,0,8,'#b08d64',cream)])+panes([0,1,2].map(i=>patch(front(19.06),24.9+i*2,.05,1.7,2.6)),glow?'#fff0c2':tone('#6f98a0'))+form(cube(23.9,19.1,7.7,1.7,3,.35,'#6b4b36'));
  art+=store(39,5,14.4,14.2,6.8,'#c3a57e')+form(cube(39.8,19.2,12.8,.3,3.6,2.1,'#6b3d2e'))+onSign('FLATIRON',41,19.54,4.75,.87,.33,on('#f4ead0'),.2)+onSign('CROSSING',42.6,19.54,3.8,.62,.25,on('#e9c99a'),.15)+panes(grid(front(19.23),41.4,.1,9.6,2.5,6,1,.86,1),dark)+form(cube(40.8,19.2,10.8,1.5,2.75,.25,cream));
  // The low front of the west store.
  art+=panes(grid(front(18.63),4.6,.1,8.8,2.5,5,1,.86,1),dark)+form(cube(4,18.6,10,1.5,2.75,.25,cream));
  // Parked cars west and east.
  const rows=(list)=>[...list].sort((a,b)=>near(a)-near(b)).map(c=>car(...c)).join('');
  art+=lines(Array.from({length:6},(_,i)=>[[42+i*2.7,20.8,.04],[42+i*2.7,23.8,.04]]),tone('#d9d9d2'),.12)+rows([[42.4,20.4,'#7f959c'],[47.8,20.4,'#a4574a'],[50.5,20.4,'#d9d4c8']]);
  // The plaza: a fountain, a path of trees and people with bags.
  art+=grove([[21,22.4,.7],[31.8,22.4,.7]],tone,'#7c9a4a')+form([...drum(26.4,26.4,2.7,0,.6,'#b9a888',{n:20}),disc(26.4,26.4,2.7,2.7,.6,'#d6c7a8',20)])+paint(oval(26.4,26.4,2.25,2.25,.62,20),glow?'#7fc4d8':tone('#79aebb'))+lines([0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3+.3;return Array.from({length:6},(_,k)=>{const t=k/5;return [26.4+Math.cos(a)*1.7*t,26.4+Math.sin(a)*1.7*t,.7+2.2*(1-(2*t-.7)**2)*.9]})}),glow?'#e8f6fa':tone('#dfeef0'),.2);
  art+=people([[23,23.4,'#b5654a'],[24,23.6,'#6f9ab5'],[29.8,24.6,'#8d6a9a'],[22.2,28.6,'#d8a94e'],[30.6,28.8,'#55785a']],tone,glow);
  // The village: shops on the left, the cinema on the right.
  art+=panes([shade(18.6,25,6.6,5)],shadow)+[[1.4,5.8,4.4,'#b98a5e','#55785a'],[7.2,5.6,5.2,'#a8614a','#c79a48'],[12.8,5.8,4.6,'#c9b48e','#4d6f7c']].map(([x,w,h,c,a])=>shop(flat,x,31.6,w,6.6,h,c,{awning:a,trim:cream,roof,floors:h>5?2:1})).join('')+form([...cube(3,26.6,1.8,1.3,4.4,.7,'#a7aaab','#c2c6c6'),...cube(14.6,26.6,1.8,1.3,4.6,.7,'#a7aaab','#c2c6c6')])+panes(grid(right(18.63),26,.9,4.6,2.2,3,1,.7,1),dark);
  art+=panes([shade(53,25.4,7,6.4)],shadow)+form(cube(35.4,25.4,17.6,7,0,6.4,'#8f7a66',roof))+form(cube(35.2,25.2,18,7.4,6.1,.5,cream,roof))+panes(grid(right(53.03),26,1,5.6,4.4,1,1,.8,1),tone('#a08b76'))+panes([slab(37,26.6,14.4,4.6,6.64)],tone('#a9a69c'))+form(cube(46.6,27.4,2.6,1.8,6.6,.9,'#a7aaab','#c2c6c6'));
  // Posters, doors and a marquee with rows of bulbs.
  art+=panes(grid(front(32.43),39.4,.1,9.6,2.6,6,1,.9,1),dark)+panes([36.4,49.8,51.4].map(x=>patch(front(32.43),x,.9,1.1,1.8)),glow?'#ffe9b8':tone('#4d6f7c'))+panes([36.4,51.4].map(x=>patch(front(32.45),x+.15,1.05,.8,.9)),tone('#b5654a',glow?1.5:1))+panes([49.8].map(x=>patch(front(32.45),x+.15,1.05,.8,.9)),tone('#d8a94e',glow?1.4:1));
  art+=form(cube(39,32.4,10.4,1.9,2.9,1.7,'#7a3b34','#8d4c39'))+onSign('CINEMA',40.5,34.34,3.25,.86,.5,on('#f8ecc8'),.24)+lines([[...Array.from({length:14},(_,i)=>[39.3+i*.755,34.33,3.02])],[...Array.from({length:14},(_,i)=>[39.3+i*.755,34.33,4.48])]].flatMap(l=>l.map(p=>[p,[p[0]+.01,p[1],p[2]]])),glow?'#fff0b8':tone('#e6d9a8'),.2);
  art+=people([[41.4,35.6,'#6f9ab5'],[42.3,35.3,'#c9705a'],[47.6,35.6,'#8fa86a'],[9.6,33.4,'#a77f9d'],[15.2,33.6,'#c9705a']],tone,glow)+lamps([[19.4,35.4],[33.6,35.4]],tone,glow)+grove([[4.8,34.2,.5],[36.4,35,.5],[52.6,35,.5]],tone,'#7c9a4a');
  // Cars on the street.
  return art+rows([[6,36.8,'#4f7286',true],[25,36.8,'#d9d4c8',true],[45,36.8,'#8f3f38',true],[14.6,39.9,'#5f7d63',true],[36.4,39.9,'#c9b48e',true]])}},
 // Rocky Mountain Metropolitan Airport: the round control tower, the terminal,
 // hangars for business jets, the base of the firefighting planes with its red
 // tanks, a helicopter, and a jet coming in over the runway.
 metro:{lot:[60,42],ground:'#9aa067',scale:1.45,draw({form,tone,glow,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,pale='#dcd9cc',concrete='#b7b4a8',asphalt='#5c6468',blue='#4a7186',rust='#a5523f',mark=tone('#e6e5dc',glow?1.4:1),yellow=tone('#c9a84e',glow?1.4:1),lit=glow?1.2:1;
  const oriented=(x,y,a,s,up=0)=>{const c=Math.cos(a),n=Math.sin(a);return (u,v,z=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z*s+up]};
  // Parking, the apron, the taxiway and the runway.
  let art=paint(slab(13,.4,15,3),tone('#6d7275'))+paint(slab(0,12.6,60,13.6),tone(concrete))+lines([5,10,15,20,25,30,35,40,45,50,55].map(x=>[[x,12.6,.03],[x,26.2,.03]]).concat([[[0,17,.03],[60,17,.03]],[[0,21.6,.03],[60,21.6,.03]]]),tone('#a29f93'),.1)+paint(slab(0,26.2,60,3),tone('#7d8486'))+paint([[47,29.2,.02],[52,29.2,.02],[54,32.6,.02],[45,32.6,.02]],tone('#7d8486'))+paint(slab(0,32.6,60,7.6),tone(asphalt));
  art+=lines([[[0,27.7,.04],[60,27.7,.04]],[[49.5,27.7,.04],[49.5,32.4,.04]],[[14,17.2,.04],[14,27.6,.04]],[[37,18.8,.04],[37,27.6,.04]]],yellow,.2)+lines([[[0,33,.04],[60,33,.04]],[[0,39.8,.04],[60,39.8,.04]]],mark,.16)+panes(Array.from({length:7},(_,i)=>slab(10+i*7,36.2,3.4,.42,.04)).concat(Array.from({length:8},(_,i)=>slab(1,33.5+i*.76,5.4,.38,.04))),mark);
  art+=lines([32.1,40.9].flatMap(y=>Array.from({length:12},(_,i)=>[[2+i*5,y,.15],[2.01+i*5,y,.15]])),glow?'#fff0c2':tone('#e9ebe4'),glow?.42:.3)+lines([26.4,29].flatMap(y=>Array.from({length:10},(_,i)=>[[3+i*6,y,.15],[3.01+i*6,y,.15]])),glow?'#8fb6e0':tone('#7a9cc0'),glow?.36:.26);
  art+=grove([[1.4,1.6,.8],[11.4,1.4,.7],[29.4,1.4,.7],[45.6,1.2,.65]],tone);
  // The tower: a round shaft on a low brick house, and the cab with its wide ring.
  const tx=7,ty=7.6,eight=(r,z,R,h,c)=>ring(tx,ty,[r,r],z,[R,R],z+h,c,{n:8,from:Math.PI/8,to:Math.PI/8+2*Math.PI}),spoke=(i,r,z)=>{const a=Math.PI/8+i*Math.PI/4;return [tx+r*Math.cos(a),ty+r*Math.sin(a),z]};
  art+=panes([[[8.4,8.8,.03],[15.4,6,.03],[15.4,4,.03],[8.4,6.2,.03]]],shadow)+form(cube(3,4.6,8,6.6,0,2.6,'#a8664c',pale))+panes([...grid(front(11.23),3.4,.8,7.2,1.3,5,1,.7,1),...grid(right(11.03),5,.8,5.6,1.3,4,1,.7,1)],dark);
  art+=form(ring(tx,ty,[1.75,1.75],2.6,[1.35,1.35],13.4,'#d3cfc0',{n:18}))+form(ring(tx,ty,[1.62,1.62],5.6,[1.6,1.6],6.2,blue,{n:18}))+form(ring(tx,ty,[1.48,1.48],10,[1.46,1.46],10.6,blue,{n:18}))+panes([3.6,7.4,8.7,11.6].map(z=>{const r=1.72-(z-2.6)*.036,p=(a,z)=>[tx+r*Math.cos(a),ty+r*Math.sin(a),z];return [p(.75,z),p(1.05,z),p(1.05,z+.8),p(.75,z+.8)]}),dark);
  art+=form(eight(1.35,13.4,3,1.2,'#c3beae'))+form([...eight(3,14.6,3,.5,blue)])+form([[Array.from({length:8},(_,i)=>spoke(i,3,15.1)),'#b7b4a8',up]])+form(eight(2.3,15.1,2.85,2.1,glow?'!#ffdf9a':'#7fb3bd'))+lines([0,1,2,3,4,5,6,7].map(i=>[spoke(i,2.3,15.1),spoke(i,2.85,17.2)]).filter((_,i)=>[0,1,2,7].includes(i)),tone('#48545a'),.2)+
   lines([[...[7,0,1,2,3].map(i=>spoke(i,3,15.9))]],tone('#e6e3d8'),.12)+form([...eight(3.05,17.2,3.05,.45,'#48545a'),[Array.from({length:8},(_,i)=>spoke(i,3.05,17.65)),'#8b979b',up]])+form([...drum(tx,ty,.9,17.65,.7,pale,{n:10}),disc(tx,ty,.9,.9,18.35,'#c3ccca',10)])+lines([[[tx-.5,ty,18.3],[tx-.5,ty,20.8]],[[tx+.55,ty,18.3],[tx+.55,ty,19.8]]],tone('#c3cac8'),.14)+line([[tx,ty,18.6],[tx,ty,18.65]],on('#c9584a'),.5);
  // The terminal: brick ends, glass between them and a roof that rises.
  const x0=13.6,x1=27.4;
  art+=panes([shade(x1,4.4,7,4.6)],shadow)+form(cube(x0,4.4,x1-x0,7,0,3.9,'#a8664c'))+panes(grid(front(11.43),16.6,.1,7.8,3.5,6,2,.9,.9),dark)+panes(grid(right(27.43),5.2,1,5.4,1.7,4,1,.7,1),dark)+form([[[[x0-.6,12.4,3.9],[x1+.6,12.4,3.9],[x1+.6,4,5.7],[x0-.6,4,5.7]],'#6d8794',[0,.3,1]],[[[x0-.6,12.4,3.6],[x1+.6,12.4,3.6],[x1+.6,12.4,3.95],[x0-.6,12.4,3.95]],pale,[0,1,0]],[[[x1+.6,12.4,3.6],[x1+.6,12.4,3.95],[x1+.6,4,5.7],[x1+.6,4,5.35]],pale,[1,0,0]]])+panes([[[x1+.02,11.4,3.8],[x1+.02,4.4,3.8],[x1+.02,4.4,5.3]]],tone('#83503c'))+lines(Array.from({length:9},(_,i)=>[[x0+.6+i*1.6,12.4,3.97],[x0+.6+i*1.6,4,5.72]]),tone('#5c7480'),.1);
  art+=form(cube(17.4,12.5,6.4,.25,3.25,1.25,'#2f4a57'))+onSign('METRO',18.3,12.78,3.5,.63,.36,on('#f4ead0'),.17);
  // A business jet with its nose along its heading.
  const jet=(x,y,a,c,s=1,z0=0,gear=true)=>{const p=oriented(x,y,a,s,z0),ground=q=>q.map(([u,v])=>[u+.6+z0*.45,v-.25-z0*.18,.05]);
   return panes([[p(1.2,0),p(-1.1,4.2),p(-2,4.2),p(-1,0),p(-2,-4.2),p(-1.1,-4.2)],[p(4.4,0),p(3.4,.55),p(-4,.4),p(-4,-.4),p(3.4,-.55)]].map(ground),shadow)+(gear?lines([[p(2.9,0,.9),p(2.9,0,.25)],[p(-.6,.9,.8),p(-.6,.9,.25)],[p(-.6,-.9,.8),p(-.6,-.9,.25)]],tone('#4a5257'),.2*s)+lines([[2.9,0],[-.6,.9],[-.6,-.9]].map(([u,v])=>[p(u,v,.25),p(u+.01,v,.25)]),tone('#2f363a'),.5*s):'')+
    panes([[p(1.3,0,.85),p(-1,4.4,1.05),p(-1.8,4.4,1.05),p(-1.1,0,.85),p(-1.8,-4.4,1.05),p(-1,-4.4,1.05)]],tone('#d5d6cf',lit))+line([p(-3.9,0,1.65),p(-2.4,0,1.42)],tone('#e2e0d6',lit),.8*s)+line([p(-2.6,0,1.4),p(3.4,0,1.35)],tone('#f1eee4',lit),1.45*s)+line([p(3.4,0,1.33),p(4.2,0,1.2)],tone('#f1eee4',lit),.85*s)+line([p(-3.4,0,1.3),p(3.9,0,1.02)],tone(c,lit),.24*s)+
    lines([-1.4,-.6,.2,1,1.8].map(u=>[p(u,.45,1.62),p(u+.18,.45,1.62)]),glow?'#ffe2a0':tone('#35505a'),.32*s)+panes([[p(2.9,.3,1.98),p(3.6,.3,1.62),p(3.6,-.3,1.62),p(2.9,-.3,1.98)]],glow?'#ffe2a0':tone('#35505a'))+lines([[p(-2.7,.95,1.75),p(-1.4,.95,1.75)],[p(-2.7,-.95,1.75),p(-1.4,-.95,1.75)]],tone('#c1c6c2',lit),.72*s)+
    panes([[p(-2.6,0,1.8),p(-3.7,0,3.6),p(-4.5,0,3.6),p(-3.9,0,1.6)]],tone(c,lit))+panes([[p(-3.6,0,3.62),p(-4.4,1.7,3.62),p(-4.9,1.7,3.62),p(-4.6,0,3.62),p(-4.9,-1.7,3.62),p(-4.4,-1.7,3.62)]],tone('#e6e3d8',lit))};
  // Two hangars. One stands open around a jet.
  const hangar=(x,w,c,inside)=>{const n=12,z=3.8,h=2.8,p=i=>[x-.3+(w+.6)*i/n,z+h*Math.sin(Math.PI*i/n)];let t=panes([shade(x+w,3,9,5,60)],shadow)+form(cube(x,3,w,9,0,z,c));
   t+=form(Array.from({length:n},(_,i)=>{const [a,b]=p(i),[e,f]=p(i+1);return [[[a,2.8,b],[e,2.8,f],[e,12.2,f],[a,12.2,b]],i%2?'#8a999c':'#96a5a7',[b-f,0,e-a]]}))+form([[Array.from({length:n+1},(_,i)=>[x+w*i/n,12.02,z+(h-.1)*Math.sin(Math.PI*i/n)]),c,[0,1,0]]])+lines([Array.from({length:n+1},(_,i)=>{const [a,b]=p(i);return [a,12.2,b]})],tone(pale),.32);
   return t+(inside?panes([patch(front(12.04),x+1.2,.02,w-2.4,3.6)],glow?'#e8b964':tone('#3f4a4e'))+panes([[[x+1.2,12.05,.02],[x+w-1.2,12.05,.02],[x+w-2.1,12.05,1.1],[x+2.1,12.05,1.1]]],glow?'#f3cf88':tone('#6c7678'))+inside+form([...cube(x+.3,12.05,1,.2,0,3.65,pale),...cube(x+w-1.3,12.05,1,.2,0,3.65,pale)]):panes([patch(front(12.04),x+1.2,.02,w-2.4,3.6)],tone('#6f858d'))+lines([1,2,3,4,5].map(i=>[[x+1.2+(w-2.4)*i/6,12.06,.05],[x+1.2+(w-2.4)*i/6,12.06,3.6]]),tone('#56686f'),.12)+panes(grid(front(12.06),x+1.3,2.5,w-2.6,.8,6,1,.66,1),dark))};
  art+=hangar(31.4,12.4,'#8fa3a8',jet(37.6,13.4,Math.PI/2,blue,.82))+hangar(46.4,12.2,'#b59b78');
  // The base of the fire tankers: two red tanks, a shed and a hose.
  const tank=(x,y)=>panes([shade(x+1,y+1.2,2.2,3)],shadow)+form([...drum(x,y,1.35,0,3.4,rust,{n:16}),disc(x,y,1.35,1.35,3.4,'#b9644f',16)])+form(ring(x,y,[1.37,1.37],2.3,[1.37,1.37],2.6,pale,{n:16,from:-.6,to:2.6}));
  // A big plane with four engines under a high wing and a tail like a T.
  const tanker=(x,y,a,s)=>{const p=oriented(x,y,a,s),q=[[p(1,-6.4),p(1,6.4),p(-.9,6.4),p(-1.2,0),p(-.9,-6.4)],[p(6,0),p(5,.9),p(-5.8,.5),p(-5.8,-.5),p(5,-.9)]].map(l=>l.map(([u,v])=>[u+1.1,v-.45,.05])),engine=(v,k)=>line([p(1.6-k,v,2.35),p(-.1-k,v,2.35)],tone('#9da6a6',lit),1.05*s)+line([p(1.75-k,v,2.35),p(1.85-k,v,2.35)],tone('#39434a'),.8*s);
   return panes(q,shadow)+lines([[p(4.2,0,1),p(4.2,0,.3)],[p(-.8,.9,1),p(-.8,1,.3)],[p(-.8,-.9,1),p(-.8,-1,.3)]],tone('#4a5257'),.24*s)+lines([[4.2,0],[-.8,1],[-.8,-1]].map(([u,v])=>[p(u,v,.32),p(u+.01,v,.32)]),tone('#2f363a'),.64*s)+engine(-4.3,.4)+engine(-2.4,0)+
    line([p(-5.8,0,2.5),p(-3.6,0,2.05)],tone('#ebe8de',lit),1.2*s)+line([p(-3.9,0,2),p(4.4,0,1.95)],tone('#f1eee4',lit),2.1*s)+line([p(4.4,0,1.9),p(5.6,0,1.7)],tone('#f1eee4',lit),1.35*s)+line([p(-1.7,.35,1.05),p(1.9,.35,1.05)],tone(rust,lit),.8*s)+line([p(-4.6,.5,1.95),p(5.2,.5,1.72)],tone(rust,lit),.3*s)+panes([[p(4.5,.75,2.62),p(5.4,.55,2.28),p(5.4,-.55,2.28),p(4.5,-.75,2.62)]],glow?'#ffe2a0':tone('#35505a'))+
    panes([[p(1,-6.4,2.95),p(1.35,0,3.15),p(1,6.4,2.95),p(-.9,6.4,2.95),p(-1.2,0,3.15),p(-.9,-6.4,2.95)]],tone('#dcdcd4',lit))+panes([[p(1,6.4,2.96),p(1.06,5.3,2.98),p(-.94,5.3,2.98),p(-.9,6.4,2.96)],[p(1,-6.4,2.96),p(1.06,-5.3,2.98),p(-.94,-5.3,2.98),p(-.9,-6.4,2.96)]],tone(rust,lit))+engine(2.4,0)+engine(4.3,.4)+
    panes([[p(-3.9,0,2.5),p(-5.2,0,5.4),p(-6.5,0,5.4),p(-6,0,2.5)]],tone(rust,lit))+panes([[p(-5,0,5.42),p(-5.9,2.5,5.42),p(-6.6,2.5,5.42),p(-6.6,-2.5,5.42),p(-5.9,-2.5,5.42)]],tone('#ebe8de',lit))};
  art+=form(cube(.8,13,3.4,2.4,0,2,'#c9b08a','#8f8b82'))+panes([patch(front(15.43),1.2,.8,1,.8)],dark)+tank(6,14.2)+tank(3.2,17.4);
  art+=line([[4.4,17.8,.5],[6,18.6,.15],[8,18.4,.1],[9.6,19.4,.12]],tone('#3a4246'),.24)+tanker(13.6,19.4,.12,.95);
  // Jets on the apron and a helicopter on its pad.
  const pad=[51.6,20.6],heli=(x,y,a,c,s)=>{const p=oriented(x,y,a,s),blade=t=>[p(.1+3.1*Math.cos(t),3.1*Math.sin(t),2.6),p(.1-3.1*Math.cos(t),-3.1*Math.sin(t),2.6)];
   return panes([[p(1.4,.2),p(.6,.9),p(-.8,.7),p(-3.6,.2),p(-3.6,-.2),p(-.8,-.7),p(.6,-.9),p(1.4,-.2)].map(([u,v])=>[u+.7,v-.3,.05])],shadow)+lines([[p(-1,-.75,.2),p(1.3,-.75,.2)],[p(.6,-.75,.2),p(.5,-.4,.8)],[p(-.6,-.75,.2),p(-.5,-.4,.8)]],tone('#3a4246'),.16*s)+line([p(-1,0,1.55),p(-3.7,0,1.8)],tone(c,lit),.42*s)+panes([[p(-3.4,0,1.8),p(-3.8,0,2.8),p(-4.15,0,2.8),p(-4,0,1.6)]],tone(c,lit))+line([p(-.7,0,1.3),p(.6,0,1.25)],tone(c,lit),1.55*s)+line([p(.7,0,1.2),p(.95,0,1.15)],glow?'#ffe2a0':tone('#6f98a0'),1.25*s)+line([p(-.8,.55,.95),p(.9,.55,.9)],tone('#efece2',lit),.26*s)+
    lines([[p(-1,.75,.2),p(1.3,.75,.2)],[p(.6,.75,.2),p(.5,.5,.8)],[p(-.6,.75,.2),p(-.5,.5,.8)]],tone('#3a4246'),.16*s)+line([p(.1,0,2),p(.1,0,2.6)],tone('#3a4246'),.3*s)+lines([blade(.5),blade(2.07)],tone('#4a5257'),.18*s)};
  art+=jet(30.2,20.6,.5,'#8d5a48',.92)+jet(42.6,20.2,2.7,'#55785a',.86)+paint(oval(...pad,3.7,3.7,.04,24),tone('#8f938d'))+lines([[...oval(...pad,3.2,3.2,.05,24),[pad[0]+3.2,pad[1],.05]]],mark,.24)+heli(...pad,-.35,'#c79a48',1.05);
  // The windsock, and a jet that is about to land.
  const sx=19,sy=30.9,sock=[[sx,sy,4.3],[sx,sy,3.5],[sx+2.6,sy-.4,3.55],[sx+2.6,sy-.4,3.95]],k=(t,u)=>{const a=sock[0].map((v,i)=>v+(sock[3][i]-v)*t),b=sock[1].map((v,i)=>v+(sock[2][i]-v)*t);return a.map((v,i)=>v+(b[i]-v)*u)};
  art+=line([[sx,sy,0],[sx,sy,4.5]],tone('#c3cac8'),.2)+panes([0,.4,.8].map(t=>[k(t,0),k(Math.min(1,t+.2),0),k(Math.min(1,t+.2),1),k(t,1)]),tone('#c97a4a',glow?1.3:1))+panes([.2,.6].map(t=>[k(t,0),k(t+.2,0),k(t+.2,1),k(t,1)]),tone('#efece2',lit));
  return art+jet(35,36.4,0,blue,1.12,2.6)}},
 // Main Street Louisville: old brick fronts, the street closed for the fair with
 // tents and strings of light, the open pavilion with its stage, and the wooden
 // grain elevator beside the tracks.
 louisville:{lot:[54,40],ground:'#a39d90',scale:1.45,draw({form,tone,glow,glass,shop,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,brick='#a4574a',cream='#e6dcc8',roof='#96938b',wood='#a98a63';
  // The street with its walks, the square in front and the bed of the tracks.
  let art=paint(slab(0,14.4,54,7.4),tone('#6d7275'))+paint(slab(0,13,54,1.4),tone('#c9bda6'))+paint(slab(0,21.8,54,1.4),tone('#c9bda6'))+paint(slab(0,23.2,33,10.4),tone('#7d9f5c'))+paint(slab(33,23.2,21,10.4),tone('#b3a78c'))+paint(slab(3,24.6,22,8),tone('#c8b48f'))+paint(slab(12.4,23.2,3.2,1.4),tone('#c8b48f'));
  art+=panes([0,1,2,3,4,5].map(i=>slab(29+i*.7,14.6,.36,7,.04)),tone('#d9d9d2'));
  // The fronts: two floors of brick, one with a stepped top and one with a corner sign.
  art+=grove([[2.6,2,.7],[25,1.6,.7],[45,1.8,.75]],tone);
  const fronts=[[.8,5.4,6.2,brick,'#55785a',2],[6.2,6.2,5,'#c9a679','#8f3f38',2],[12.4,5.2,6.6,'#8d5a48','#c79a48',2],[17.6,6,4.2,'#b7a98f','#4d6f7c',1],[23.6,5,5.8,'#b56a50','#5f7d9c',2],[33.6,5.6,6,'#9a4f40','#c79a48',2],[39.2,5.4,4.8,'#d0bd98','#55785a',2],[44.6,7.6,6.4,brick,'#4d6f7c',2]];
  art+=panes([shade(28.6,5,8,5.8),shade(52.2,5,8,6.4,54)],shadow)+fronts.map(([x,w,h,c,a,n])=>shop(flat,x,13,w,8,h,c,{awning:a,floors:n,arched:c===brick,roof,trim:cream})).join('');
  art+=form([...cube(8,13,2.6,.3,5,.7,'#c9a679',cream),...cube(8.6,13,1.4,.3,5.7,.5,'#c9a679',cream)])+panes([...grid(right(28.63),6,3.3,5.8,1.6,3,1,.42,1),...grid(right(52.23),6,3.4,5.8,1.7,3,1,.42,1)],dark)+form([...cube(2.4,7,1.8,1.4,6.2,.8,'#a7aaab','#c2c6c6'),...cube(19.4,7.4,2,1.4,4.2,.8,'#a7aaab','#c2c6c6'),...cube(35.4,7,1.8,1.4,6,.8,'#a7aaab','#c2c6c6'),...cube(47.4,6.8,2.4,1.6,6.4,.9,'#a7aaab','#c2c6c6')]);
  // The way between the houses, with an arch of light over it.
  art+=paint(slab(28.7,4,4.8,9),tone('#c8b48f'))+lines([[[29,13,0],[29,13,4.4]],[[33.2,13,0],[33.2,13,4.4]]],tone('#3a4246'),.24)+form(cube(28.8,12.9,4.6,.2,3.4,1.1,'#2f4a57'))+onSign('MAIN ST',29.05,13.12,3.62,.43,.32,on('#f4ead0'),.15);
  art+=lamps([[12,13.6],[23.4,13.6],[39,13.6],[52.8,13.6]],tone,glow);
  // The fair: rows of tents, people between them, and lights across the street.
  const kit={form,tone},folk=(l)=>people(l,tone,glow),shirts=['#b5654a','#6f9ab5','#d8a94e','#8d6a9a','#55785a','#c9705a','#8fa86a'];
  const stall=(x,y,c)=>form(cube(x+.3,y+1.6,2.5,.6,0,.95,'#b79b74',cream))+panes([0,1,2].map(i=>slab(x+.5+i*.75,y+1.7,.5,.36,.98)),tone('#a5683d',glow?1.3:1))+tent(x,y,3.1,2.5,c,kit);
  art+=[[2,'#d5c9ad'],[6.4,'#a4574a'],[10.8,'#d5c9ad'],[15.2,'#4d6f7c'],[19.6,'#d5c9ad'],[36,'#55785a'],[40.4,'#d5c9ad'],[44.8,'#c79a48'],[49.2,'#d5c9ad']].map(([x,c])=>stall(x,14.9,c)).join('');
  const crowd=open?[4,6.2,8.4,10.3,13.4,15,17.8,20.6,23.4,25.4,27.6,34.4,36.8,39.6,42,44.4,47.4,50.6]:[6.2,15,25.4,36.8,47.4];
  art+=folk(crowd.map((x,i)=>[x,18.5+(i*7%5)*.55,shirts[i%7]]));
  const swag=x=>{const l=Array.from({length:12},(_,i)=>{const t=i/11;return [x,13.7+9*t,5-1.2*Math.sin(Math.PI*t)]});return line([[x,13.7,0],[x,13.7,5.1]],tone('#5b4638'),.16)+line(l,tone('#4a4f50'),.08)+lines(l.slice(1,-1).map(p=>[p,[p[0]+.01,p[1],p[2]]]),glow?'#ffe6a8':tone('#efe6cf'),glow?.42:.32)+line([[x,22.7,0],[x,22.7,5.1]],tone('#5b4638'),.16)};
  art+=[5.4,14.4,23.4,34.6,43.8].map(swag).join('');
  // The pavilion: a wide roof on timber posts over a small stage.
  const posts=(y)=>lines([5.4,9.6,18.4,22.6].map(x=>[[x,y,.3],[x,y,5.2]]),tone('#7a5a3f'),.42)+lines([5.4,9.6,18.4,22.6].flatMap(x=>[[[x,y,4.1],[x+1,y,5.2]],[[x,y,4.1],[x-1,y,5.2]]]),tone('#7a5a3f'),.2);
  art+=grove([[1.5,25.4,.7]],tone)+panes([shade(23.4,25.6,6,5.2)],shadow)+form(cube(4.6,25.2,18.8,6.8,0,.3,'#b9ab92','#cfc2a8'))+posts(26)+form(cube(10.6,26,6.8,3,.3,.8,'#7a5a3f','#a98a63'))+panes([patch(front(26.05),10.8,1.1,6.4,2.8)],glow?'#8a5a46':tone('#5b4a44'));
  art+=open?folk([[12,27.8,'#8f3f38',1.1],[14,27.4,'#4d6f7c',1.1],[16,27.8,'#c79a48',1.1]])+lines([[[12.35,27.9,2],[12.95,28.1,2.3]],[[16.3,27.9,2],[15.7,28.1,2.3]]],tone('#c79a48',glow?1.3:1),.24)+form(cube(13.6,27.9,.9,.4,1.1,.7,'#3a4246')):'';
  art+=folk(open?[[7.4,29.6,'#6f9ab5',.3],[10.4,30.4,'#d8a94e',.3],[12.2,30.2,'#8d6a9a',.3],[15,30.6,'#55785a',.3],[17.2,30,'#c9705a',.3],[20.4,29.8,'#8fa86a',.3]]:[[8.4,30,'#6f9ab5',.3]])+posts(31.6);
  art+=form(pitched(flat,3.6,32.6,20.8,8,5.2,3,'#7f5a4a',wood))+lines(Array.from({length:12},(_,i)=>[[4.6+i*1.72,32.6,5.24],[4.6+i*1.72,28.6,8.22]]),tone('#6c4b3e'),.1)+form(cube(12.4,27.8,3.2,1.6,7.8,1.1,cream))+panes(grid(front(29.43),12.6,7.95,2.8,.75,3,1,.7,1),glow?'#ffd98a':tone('#6b5b4c'))+form(pitched(flat,12,29.9,4,2.6,8.9,1,'#7f5a4a',wood))+form(cube(9.4,32.6,9.2,.2,5.1,1,'#2f4a57'))+onSign('LOUISVILLE',9.95,32.82,5.32,.57,.29,on('#f4ead0'),.15);
  art+=grove([[28.6,25.4,.8]],tone);
  // The grain elevator: tall wooden walls, a narrow top and a shed beside it.
  const boards=(x,w,y,z,h)=>lines(Array.from({length:Math.floor(h/.8)},(_,i)=>[[x+.05,y+.02,z+.6+i*.8],[x+w-.05,y+.02,z+.6+i*.8]]),tone('#8d7252'),.08),e=36;
  art+=panes([shade(e+14,25,7.4,3.6)],shadow)+form(cube(e,24.4,8.6,7.8,0,8.2,wood))+boards(e,8.6,32.2,0,8.2)+lines(Array.from({length:10},(_,i)=>[[e+8.62,24.5,.6+i*.8],[e+8.62,32.1,.6+i*.8]]),tone('#6b563d'),.08);
  art+=form(pitched(flat,e-.4,32.6,9.4,8.6,8.2,2.2,'#8f9698',wood))+form(cube(e+1.6,26,5.4,4.4,9.4,4,'#b3946c'))+boards(e+1.6,5.4,30.4,9.4,4)+panes([patch(front(30.43),e+3.6,11.2,1.3,1.4),patch(right(e+7.03),27.5,11.2,1.3,1.4)],dark)+form(pitched(flat,e+1.2,30.8,6.2,5.2,13.4,1.7,'#8f9698',wood));
  art+=panes([patch(front(32.23),e+2.4,.1,3.4,3.6)],tone('#6b4f38'))+lines([[[e+2.5,32.26,.2],[e+5.7,32.26,3.6]],[[e+5.7,32.26,.2],[e+2.5,32.26,3.6]]],tone('#cbb48c'),.16)+form(cube(e+.7,32.25,7.2,.15,5,1.5,'#e0d3b6'))+onSign('GRAIN',e+1.75,32.44,5.32,.72,.44,on('#6b3d2e',.95),.2);
  art+=form(cube(e+8.6,25.6,5.2,6.8,0,3.2,'#b3946c'))+boards(e+8.6,5.2,32.4,0,3.2)+panes([patch(front(32.43),e+10.1,.1,2.2,2.2)],tone('#6b4f38'))+panes(grid(right(e+13.83),26.4,1.1,5.2,1.2,3,1,.5,1),dark)+panes([[[e+13.81,32.4,3.1],[e+13.81,25.6,3.1],[e+13.81,25.6,4.8],[e+13.81,32.4,3.2]]],tone('#b3946c',.62))+form([[[[e+8.6,32.9,3.1],[e+14.2,32.9,3.1],[e+14.2,25.3,4.9],[e+8.6,25.3,4.9]],'#8f9698',[0,.3,1]]]);
  // The tracks with a freight car beside the elevator.
  art+=paint(slab(0,34.6,54,4),tone('#8a8477'))+lines(Array.from({length:43},(_,i)=>[[.6+i*1.25,35.3,.06],[.6+i*1.25,37.9,.06]]),tone('#6b5a49'),.24)+lines([35.8,37.4].map(y=>[[.2,y,.14],[53.8,y,.14]]),tone('#c3c9c9'),.17);
  art+=panes([shade(33.2,35.2,2.8,4)],shadow)+form(cube(20.6,35.5,12,2.2,.3,.6,'#2b3135'))+form(cube(20.2,35.2,12.8,2.8,.9,3.2,'#8d4c39','#6f6a63'))+lines(Array.from({length:11},(_,i)=>[[21.2+i*1.12,38.03,1],[21.2+i*1.12,38.03,4]]),tone('#74402f'),.1)+panes([patch(front(38.04),25,1,3.2,2.9)],tone('#a5634d'))+lines([25,28.2,26.6].map(x=>[[x,38.06,1],[x,38.06,3.9]]),tone('#74402f'),.14)+lines([22,23.4,29.8,31.2].map(x=>[[x,38,.5],[x+.01,38,.5]]),tone('#2b3135'),.86);
  return art+lamps([[2,33.9]],tone,glow)}},
 // Waneka Lake: the boathouse with its dock and pedal boats, the path around the
 // water, reeds, geese, and the playground with its sea beast.
 waneka:{lot:[54,40],ground:'#7f9d5a',scale:1.45,draw({form,tone,glow,glass,boat,pine,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,cream='#e6dcc8',teal='#5b8f8c',wood='#a98a63',sand='#d3c39a',path='#c9bda6';
  const lit=glow?1.2:1;
  // The lake: a shore of sand, shallow water and deep water, drawn as smooth bends.
  const bend=(list,z,n=6)=>{const p=i=>list[(i+list.length)%list.length];return list.flatMap((_,i)=>Array.from({length:n},(_,k)=>{const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
  const lake=[[9,9],[17,4.6],[28,3.4],[40,3.6],[48.4,6.6],[50,14],[48.4,21.4],[41,25],[31,24.4],[22.6,22.8],[13.4,23.4],[6.4,18.6],[5.6,12.6]],mid=[28,14],grow=k=>lake.map(([x,y])=>[mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]);
  let art=line([...bend(grow(1.115),.02),bend(grow(1.115),.02)[0]],tone(path),1.05)+paint(bend(grow(1.035),.02),tone(sand))+paint(bend(lake,.03),tone('#7fb0b8',glow?1.1:1))+paint(bend(grow(.93),.04),tone('#6a9fae',glow?1.1:1))+paint(bend(grow(.74),.05),tone('#5f94a6',glow?1.1:1));
  // Light on the water.
  art+=lines([[20,8],[36,7],[43,11.4],[15,13],[30.6,11.2],[24,16.4],[38.6,17.8],[12,17.4],[45,16.6]].map(([x,y],i)=>[[x,y,.07],[x+1.5+(i%3)*.5,y,.07]]),glow?'#a9cbd4':tone('#a5ccd1'),.16);
  // Trees behind the water, reeds along it.
  art+=grove([[2,3,1],[6.6,1.6,.85],[33,.9,.55],[52.2,2.6,.75],[2,24.6,.85]],tone)+pine(11,2.2,.8)+pine(3.4,8,.7);
  const reeds=(x,y,s=1)=>lines([-.7,-.35,0,.35,.7].map((o,i)=>[[x+o*s,y+(i%2)*.2,0],[x+o*1.35*s,y+(i%2)*.2,(1.1+(i%3)*.35)*s]]),tone('#7f8a4a'),.16*s)+lines([-.35,.35].map(o=>[[x+o*1.3*s,y,1.15*s],[x+o*1.36*s,y,1.55*s]]),tone('#7a5a3c'),.24*s);
  art+=reeds(11,9)+reeds(13.8,7.4,.9)+reeds(5.6,15.2)+reeds(49,8.4,.9)+reeds(50,12,1);
  // A fishing pier on the left with someone on it.
  const planks=(x,y,w,d,z,along)=>form(cube(x,y,w,d,z-.2,.2,'#8d6f4c','#b7986e'))+lines(Array.from({length:Math.floor((along?w:d)/.55)},(_,i)=>along?[[x+.4+i*.55,y+.05,z+.02],[x+.4+i*.55,y+d-.05,z+.02]]:[[x+.05,y+.4+i*.55,z+.02],[x+w-.05,y+.4+i*.55,z+.02]]),tone('#94774f'),.07);
  const pile=(l)=>lines(l.map(([x,y])=>[[x,y,-.1],[x,y,.7]]),tone('#6b5238'),.26);
  art+=pile([[41.2,20.3],[43.2,20.3]])+planks(41,18.4,2.4,7,.6)+pile([[41.2,25],[43.2,25]])+people([[42.2,19.4,'#a4574a',.6]],tone,glow)+line([[42.5,19.4,1.7],[44.4,17.4,3.1],[45.4,16.4,.1]],tone('#4a4f50'),.08);
  // Boats on the water, the pedal ones like swans, and geese.
  const swan=(x,y,s,f=1)=>{const q=[[-1.5,-.6],[.9,-.6],[1.5,0],[.9,.6],[-1.5,.6],[-1.9,0]].map(([u,v])=>[x+u*s*f,y+v*s]);return panes([q.map(([u,v])=>[u+.4*s,v-.15*s,.07])],shadow)+form(prism(q,.05,.6*s,'#eeebe0','#c9d2d0'))+lines([[[x-.9*s*f,y,.6*s],[x-1.7*s*f,y,1.25*s]]],tone('#eeebe0',lit),.6*s)+people([[x-.2*s*f,y-.28*s,'#6f9ab5',.4*s],[x-.2*s*f,y+.3*s,'#c9705a',.4*s]],tone,glow)+line([[x+1*s*f,y,.6*s],[x+1.45*s*f,y,1.5*s],[x+1.15*s*f,y,2.3*s],[x+1.5*s*f,y,2.65*s]],tone('#f3f0e6',lit),.42*s)+line([[x+1.6*s*f,y,2.62*s],[x+1.95*s*f,y,2.52*s]],tone('#c98a3d',lit),.24*s)};
  const goose=(x,y,f=1)=>line([[x-.45*f,y,.16],[x+.3*f,y,.16]],tone('#8c7a62'),.42)+line([[x+.38*f,y,.2],[x+.52*f,y,.75]],tone('#2f3436'),.17)+line([[x+.52*f,y,.76],[x+.74*f,y,.72]],tone('#2f3436'),.17);
  art+=goose(20.6,9.6)+goose(22.4,10.2)+goose(19,10.6)+(open?swan(33.4,10,1.05)+swan(17.4,15.2,1,-1)+boat(39.6,13.6,'#a4574a')+boat(27.4,8,'#d0bd98',{sail:'#c9705a',size:1.1}):boat(27.4,8,'#d0bd98',{sail:'#c9705a',size:1.1}));
  // The boathouse at the shore: a stone foot, green boards, a wide porch and a cupola.
  const bx=24.6,by=24.8,bw=13,bd=6.4,f=by+bd;
  art+=pile([[21.2,16.6],[23,16.6],[29.6,20.2],[32.4,20.2]])+planks(21,16.4,2.2,6.2,.6)+planks(21,22.4,15,2.6,.6,true)+planks(29.4,20,3.2,2.5,.6);
  art+=(open?'':swan(26.4,20.6,.95))+boat(35.4,20.8,'#c79a48',{size:.95});
  art+=panes([shade(bx+bw+.6,by,bd,5)],shadow)+form(cube(bx,by,bw,bd,0,1,'#a2968a'))+form(cube(bx+.1,by+.1,bw-.2,bd-.2,1,3.4,teal))+lines([1.5,2,2.5,3,3.5,4].flatMap(z=>[[[bx+.1,f-.08,z],[bx+bw-.1,f-.08,z]],[[bx+bw-.08,by+.1,z],[bx+bw-.08,f-.1,z]]]),tone('#4d7a78',.86),.07);
  art+=panes([patch(front(f+.02),bx+.7,1.2,1.7,1.7),patch(front(f+.02),bx+2.8,1.2,1.7,1.7),patch(front(f+.02),bx+8.8,1.2,1.7,1.7),patch(front(f+.02),bx+10.9,1.2,1.5,1.7),...grid(right(bx+bw+.02),by+.6,1.4,5,1.6,3,1,.6,1)],dark)+panes([patch(front(f+.02),bx+5.4,.05,1.1,2.7),patch(front(f+.02),bx+6.7,.05,1.1,2.7)],tone('#6b4f38'))+lines([[bx+.7,1.7],[bx+2.8,1.7],[bx+8.8,1.7],[bx+10.9,1.5]].map(([x,w])=>[[x,f+.04,1.2],[x,f+.04,2.9],[x+w,f+.04,2.9],[x+w,f+.04,1.2],[x,f+.04,1.2]]),tone(cream),.16);
  art+=form(cube(bx-.6,f,bw+1.2,1.7,0,.25,'#a98a63','#b7986e'))+form(pitched(flat,bx-.8,f+1.7,bw+1.6,bd+2.5,4.4,3.4,'#7b5146',teal))+lines(Array.from({length:14},(_,i)=>[[bx-.4+i*1.06,f+1.7,4.44],[bx-.4+i*1.06,f+1.7-(bd+2.5)/2,7.82]]),tone('#6a453c'),.09);
  art+=lines([bx-.3,bx+4.1,bx+8.9,bx+bw+.3].map(x=>[[x,f+1.4,.25],[x,f+1.4,4.45]]),tone(cream),.32)+lines([[[bx-.3,f+1.4,1.3],[bx+4.1,f+1.4,1.3]],[[bx+8.9,f+1.4,1.3],[bx+bw+.3,f+1.4,1.3]]],tone(cream),.18)+lines(Array.from({length:10},(_,i)=>i<5?bx+.4+i*.8:bx+9.6+(i-5)*.8).map(x=>[[x,f+1.4,.25],[x,f+1.4,1.3]]),tone(cream),.1);
  art+=form(cube(bx+3.7,f+1.6,5.6,.2,4.4,1,'#2f4a57'))+onSign('BOATS',bx+4.55,f+1.82,4.62,.62,.29,on('#f4ead0'),.17)+form(cube(bx+5.4,by+1.2,2.2,2.2,6.6,1.9,cream))+panes([...grid(front(by+3.43),bx+5.55,7.35,1.9,.9,2,1,.7,1),...grid(right(bx+7.63),by+1.35,7.35,1.9,.9,2,1,.7,1)],dark)+form(pitched(flat,bx+5,by+3.8,3,3,8.5,1.3,'#7b5146',teal,{hip:1.48}));
  // The path in front with a bike, walkers and a bench.
  art+=paint([[0,37,.03],[14,35.8,.03],[28,36.6,.03],[42,35.4,.03],[54,35.8,.03],[54,37.8,.03],[42,37.4,.03],[28,38.6,.03],[14,37.8,.03],[0,39,.03]],tone(path))+paint([[29.6,32.9,.03],[32.8,32.9,.03],[32.8,36.4,.03],[29.6,36.6,.03]],tone(path));
  const wheel=(x,y)=>[...oval(x,y,.01,.01,0,2).slice(0,0),...Array.from({length:13},(_,i)=>[x+.48*Math.cos(i*Math.PI/6),y,.5+.48*Math.sin(i*Math.PI/6)])],bike=(x,y,c)=>lines([wheel(x,y),wheel(x+1.7,y)],tone('#2f363a'),.12)+lines([[[x,y,.5],[x+.6,y,1.2],[x+1.4,y,1.2],[x+.75,y,.5],[x,y,.5]],[[x+1.7,y,.5],[x+1.35,y,1.45],[x+1.6,y,1.5]]],tone(c),.16)+line([[x+.55,y,1.35],[x+1.05,y,2.2]],tone(c,lit),.5)+line([[x+1.05,y,2.1],[x+1.45,y,1.6]],tone('#d9b08c',lit),.18)+line([[x+.6,y,1.3],[x+.85,y,.7]],tone('#3d4a52'),.24)+line([[x+1.18,y,2.62],[x+1.18,y,2.66]],tone('#c9584a',lit),.5);
  art+=form(cube(17.4,33.2,3,.8,.5,.2,wood))+form(cube(17.4,33.1,3,.15,.8,.6,wood))+lines([[[17.7,33.9,0],[17.7,33.9,.5]],[[20.1,33.9,0],[20.1,33.9,.5]]],tone('#3a4246'),.16)+people([[22.8,37,'#d8a94e'],[24,37.2,'#8d6a9a'],[46.4,36.2,'#6f9ab5']],tone,glow)+bike(37.8,36.6,'#a4574a');
  // The playground: a sea beast that swims through the sand, a slide and a swing.
  art+=paint(oval(9.2,30.4,6.8,4,.03,26),tone(sand));
  const hump=(x,y,r,c)=>{const n=12,p=(i,k,o)=>{const a=Math.PI*i/n;return [x-r*k*Math.cos(a),y+o,r*k*Math.sin(a)*1.1]};return form(Array.from({length:n},(_,i)=>{const a=Math.PI*(i+.5)/n;return [[p(i,1,-.55),p(i+1,1,-.55),p(i+1,1,.55),p(i,1,.55)],c,[-Math.cos(a),0,Math.sin(a)]]}))+panes([[...Array.from({length:n+1},(_,i)=>p(i,1,.55)),...Array.from({length:n+1},(_,i)=>p(n-i,.55,.55))]],tone(c,.86*lit))};
  art+=panes([oval(6.2,29.6,2.4,.8,.04,14),oval(10.4,29.6,2.4,.8,.04,14)],shadow)+line([[3.5,29.8,.1],[3.35,29.8,.9],[3.8,29.8,1.5]],tone('#6d9a7a',lit),.6)+hump(5.6,29.8,1.55,'#6d9a7a')+hump(9.3,29.8,1.75,'#6d9a7a')+lines([[[12.1,29.9,.1],[12.4,29.9,1.8],[12.3,29.9,3.1]]],tone('#6d9a7a',lit),1)+line([[12.2,29.9,3.3],[13.5,29.9,3.1]],tone('#7aa886',lit),1.05)+line([[12.6,30.35,3.6],[12.61,30.35,3.6]],tone('#2f363a'),.26)+lines([5.6,9.3].flatMap((x,k)=>[-.5,0,.5].map(o=>[[x+o,29.8,(k?1.75:1.55)*1.1*Math.sqrt(1-(o/1.7)**2)],[x+o,29.8,(k?1.75:1.55)*1.1*Math.sqrt(1-(o/1.7)**2)+.42]])),tone('#d8a94e',lit),.26);
  art+=people([[6.4,32.4,'#c9705a'],[10,32.8,'#d8a94e'],[14,32,'#6f9ab5']],tone,glow)+grove([[16.4,27.4,.7],[44,30.2,.8],[51.4,31,.85]],tone);
  return art+lamps([[4,35.4],[26.6,35.4],[50,34.8]],tone,glow)}},
 // Broomfield Amphitheater: a stage under a curved roof, half circles of lawn and
 // low stone walls before it, the pond with its fountain, and the library.
 bowl:{lot:[54,42],ground:'#7f9d5a',scale:1.5,beams:[[2.4,9.6,1.1],[25.4,7.6,1.1]],draw({form,tone,glow,glass,pine,box,open}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,cream='#e6dcc8',stone='#b8a78c',brick='#a4664e',path='#c9bda6',lit=glow?1.25:1,show=open;
  const cx=14.7,cy=12.4,arc=(r,z,a,b,n=30)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+r*Math.cos(t),cy+r*Math.sin(t)*.98,z]}),band=(r,R,z,a=0,b=Math.PI)=>[...arc(R,z,a,b),...arc(r,z,a,b).reverse()];
  // Paths, the paved place before the stage, and the lawns.
  let art=paint(slab(0,37.6,54,2.6),tone(path))+paint(slab(29.4,12.3,2.6,25.3),tone(path))+panes([band(14.4,16.1,.03,0,Math.PI-.42)],tone(path));
  art+=panes([band(5.2,7.7,.04),band(8.2,10.7,.04),band(11.2,13.9,.04)],tone('#8bab63'))+panes([band(0,4.8,.05)],tone('#cbbb9d'))+panes([[...arc(4.8,.05,0,Math.PI)]],tone('#cbbb9d'));
  // Low walls of stone between the lawns, open where the steps go down.
  const wall=(r,a,b,h)=>form(Array.from({length:6},(_,i)=>{const t=a+(b-a)*i/6,u=a+(b-a)*(i+1)/6,p=(t,z)=>[cx+(r+.5)*Math.cos(t),cy+(r+.5)*Math.sin(t)*.98,z],m=(t+u)/2;return [[p(t,0),p(u,0),p(u,h),p(t,h)],stone,[Math.cos(m),Math.sin(m),0]]}))+panes([[...arc(r+.5,h,a,b,6),...arc(r,h,a,b,6).reverse()]],tone('#d3c5aa')),gaps=[[.04,.92],[1.1,2.04],[2.22,Math.PI-.04]];
  const steps=[1.01,2.13].map(a=>[[4.8,a],[14.6,a]].map(([r,a])=>[cx+r*Math.cos(a),cy+r*Math.sin(a)*.98,.05]));
  art+=lines(steps,tone(path),1.25);
  // The stage: a deck, a back wall, columns and the roof that rises to the front.
  const x0=5,x1=23.8,back=4.4,edge=12;
  art+=grove([[2,2.4,.9],[27.6,2.2,.8]],tone)+pine(6.4,1.8,.75)+pine(22.4,1.7,.7);
  art+=panes([shade(x1+1,back,edge-back,7)],shadow)+form(cube(x0,back,x1-x0,edge-back,0,1.1,'#a2917a','#b79a72'))+lines(Array.from({length:13},(_,i)=>[[x0+.1,back+.8+i*.55,1.12],[x1-.1,back+.8+i*.55,1.12]]),tone('#a3875f'),.06)+form(cube(x0+.6,back,x1-x0-1.2,.6,1.1,5.2,'#8f7f6c'));
  art+=panes([patch(front(back+.63),x0+1.8,1.3,x1-x0-3.6,4.6)],show&&glow?'#8a5f86':tone('#5d6f77'))+(show&&glow?panes([patch(front(back+.64),x0+6.2,1.7,6.4,3.4)],'#d9a45e')+panes([patch(front(back+.65),x0+7,2.2,1.4,2.6),patch(front(back+.65),x0+8.8,2.2,1.4,2.6),patch(front(back+.65),x0+10.6,2.2,1.4,2.6)],'#f1dca6'):panes(grid(front(back+.64),x0+2,1.5,x1-x0-4,4.2,6,1,.96,1),tone('#6a7d85')));
  // Speakers, the band, and the lights over them.
  art+=form([...cube(x0+.7,10.6,1.7,1.2,1.1,2.6,'#343c40'),...cube(x1-2.4,10.6,1.7,1.2,1.1,2.6,'#343c40')])+lines([x0+1.55,x1-1.55].flatMap(x=>[1.75,2.55,3.25].map(z=>[[x,11.83,z],[x+.01,11.83,z]])),tone('#6b757a'),.5);
  if(show)art+=form([...drum(14.4,7.4,1,1.1,.9,'#a4574a',{n:14}),disc(14.4,7.4,1,1,2,'#e6dcc8',14),...drum(12.7,7.7,.6,1.1,.7,'#a4574a',{n:12}),disc(12.7,7.7,.6,.6,1.8,'#e6dcc8',12),...drum(16.1,7.7,.6,1.1,.7,'#a4574a',{n:12}),disc(16.1,7.7,.6,.6,1.8,'#e6dcc8',12)])+people([[14.4,6.6,'#c79a48',1.5]],tone,glow)+lines([[[11.9,7.2,1.1],[11.9,7.2,3]],[[16.9,7.2,1.1],[16.9,7.2,3]]],tone('#8b979b'),.12)+panes([oval(11.9,7.2,.75,.5,3,12),oval(16.9,7.2,.75,.5,3,12)],tone('#d8b56a',lit))+
   people([[9.4,9.6,'#6f9ab5',1.1],[14.4,10.4,'#c9705a',1.1],[19.4,9.6,'#8fa86a',1.1]],tone,glow)+lines([[[9,9.85,2],[10.2,9.85,2.5]],[[19,9.85,2],[20.2,9.85,2.5]]],tone('#b5794a',lit),.36)+lines([[[14.4,10.9,1.1],[14.4,10.9,2.7]]],tone('#3a4246'),.12)+line([[14.4,10.8,2.75],[14.4,10.8,2.8]],tone('#3a4246'),.3);
  art+=lines([[x0+.4,11.6],[x1-.4,11.6]].map(([x,y])=>[[x,y,1.1],[x,y,7.9]]),tone('#e0ddd2',lit),.5);
  // The roof is a wide bow: its underside in front, and long sheets on top.
  const n=16,rise=2.1,bow=(i,o,y)=>{const t=i/n;return [x0-1.2+(x1-x0+2.4)*t,y,o+rise*Math.sin(Math.PI*t)]},f=13,b=3.6,zf=7.8,zb=6.1;
  art+=form(Array.from({length:n},(_,i)=>{const m=Math.cos(Math.PI*(i+.5)/n);return [[bow(i,zf,f),bow(i+1,zf,f),bow(i+1,zb,b),bow(i,zb,b)],i%2?'#d9d6ca':'#cfccc0',[-m*.35,.16,1]]}))+form([[[...Array.from({length:n+1},(_,i)=>bow(i,zf,f)),...Array.from({length:n+1},(_,i)=>bow(n-i,zf-.75,f))],'#55777f',[0,1,0]]])+panes([[bow(n,zf-.75,f),bow(n,zf,f),bow(n,zb,b),bow(n,zb-.75,b)]],tone('#446068'));
  art+=lines([[2,'#e3b35c'],[4,'#c9705a'],[6,'#8fb1c9'],[8,'#e3b35c'],[10,'#c9705a'],[12,'#8fb1c9'],[14,'#e3b35c']].map(([i])=>[bow(i,zf-1,f-.1),bow(i,zf-1.02,f-.1)]),glow?'#fff0c2':tone('#6b757a'),.46);
  if(show&&glow)art+=[[4,9.4],[8,14.4],[12,19.4]].map(([i,x])=>{const [a,,z]=bow(i,zf-1,f);return '<g opacity=".16">'+paint([[a-.2,f-.2,z],[a+.2,f-.2,z],[x+2.2,10,1.15],[x-2.2,10,1.15]],'#fff0c2')+'</g>'}).join('');
  art+=(show&&glow?spotlight(2.4,9.6,0,glow,box)+spotlight(25.4,7.6,0,glow,box):'');
  // Listeners sit on blankets on the lawns.
  const seat=(r,a,c)=>{const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)*.98;return {y,x,art:line([[x,y,.2],[x,y,.75]],tone(c,glow?1.35:1),.56)+line([[x,y,1.2],[x,y,1.25]],tone('#d9b08c',lit),.44)}},shirts=['#b5654a','#6f9ab5','#d8a94e','#8d6a9a','#c9705a','#e0d3b6','#4d6f7c'];
  const rug=(r,a,c)=>{const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)*.98;return paint(slab(x-1.1,y-.6,2.2,1.3,.06),tone(c,lit))},lawn=[];
  const rows=show?[[6.5,9,.16],[9.5,12,.1],[12.5,15,.08]]:[[6.5,2,.6],[12.5,2,.9]];
  rows.forEach(([r,k,e],m)=>{for(let i=0;i<k;i++){const a=e+(Math.PI-2*e)*(i+.5)/k;if(Math.abs(a-1.01)<1.1/r||Math.abs(a-2.13)<1.1/r)continue;lawn.push(seat(r+((i*5+m)%3-1)*.35,a,shirts[(i*3+m)%7]));if(show)lawn.push(seat(r+((i*5+m)%3-1)*.35+.25,a+.85/r,shirts[(i*3+m+2)%7]))}});
  const rugs=rows.flatMap(([r,k,e],m)=>Array.from({length:k},(_,i)=>[r+((i*5+m)%3-1)*.35,e+(Math.PI-2*e)*(i+.5)/k,['#c79a48','#a4574a','#e0d3b6','#6f9ab5'][(i+m)%4]])).filter(([r,a],i)=>i%2===0&&Math.abs(a-1.01)>1.1/r&&Math.abs(a-2.13)>1.1/r);
  art+=rugs.map(q=>rug(...q)).join('');
  for(const [k,r] of [4.7,7.7,10.7,13.9].entries())art+=gaps.map(([a,b])=>wall(r,a,b,.62)).join('')+lawn.filter(p=>{const d=Math.hypot(p.x-cx,(p.y-cy)/.98);return d>r&&d<[7.7,10.7,13.9,99][k]}).sort((p,q)=>near([p.x,p.y])-near([q.x,q.y])).map(p=>p.art).join('');
  // The library: brick and glass under a stepped roof.
  art+=panes([shade(53,5,10.4,6,54)],shadow)+form(cube(35,5,18,10.4,0,4.6,brick,'#8f8b82'))+form(cube(34.8,4.8,18.4,10.8,4.3,.6,cream,'#a5a196'))+form(cube(38.4,6.2,9.4,7,4.9,2.2,'#b98a6a','#8f8b82'))+form(cube(38.2,6,9.8,7.4,7,.45,cream,'#a5a196'))+panes([...grid(front(13.23),38.8,5.3,8.6,1.4,6,1,.8,1),...grid(right(47.83),6.6,5.3,6.2,1.4,4,1,.8,1),...grid(front(15.43),35.8,.5,4.6,3,3,2,.86,.9),...grid(front(15.43),47.4,.5,4.8,3,3,2,.86,.9),...grid(right(53.03),5.8,.8,8.8,2.6,5,1,.6,1)],dark);
  art+=form(cube(41,15.4,5.8,1.8,0,4.2,'#8d5644',cream))+panes([patch(front(17.23),41.6,.05,4.6,3.2)],dark)+lines([1.15,2.3,3.45].map(o=>[[41.6+o,17.25,.05],[41.6+o,17.25,3.25]]),tone('#8d5644'),.16)+form(cube(40.4,15.6,7,2.4,3.4,1.2,'#2f4a57'))+onSign('LIBRARY',41.15,18.04,3.68,.54,.33,on('#f4ead0'),.17)+paint(slab(32,17.8,14.8,2),tone(path));
  // The pond: a fountain, a small bridge, and three figures making music.
  const shore=[[35.4,25.6],[39.6,22.6],[45,22.4],[50.4,24.4],[51.4,29],[48.6,33.2],[43,34.6],[37.4,33.8],[34.4,30.2]],mid=[43,28.4],bend=(k,z)=>{const l=shore.map(([x,y])=>[mid[0]+(x-mid[0])*k,mid[1]+(y-mid[1])*k]),p=i=>l[(i+l.length)%l.length];return l.flatMap((_,i)=>Array.from({length:6},(_,j)=>{const t=j/6,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
  art+=grove([[34.2,21,.6],[52.4,21,.65]],tone)+paint(bend(1.08,.02),tone('#c5b48e'))+paint(bend(1,.03),tone('#7fb0b8',glow?1.1:1))+paint(bend(.8,.04),tone('#6a9fae',glow?1.1:1))+lines([[39,26],[45.6,31],[38.4,30.6],[47,25.6]].map(([x,y])=>[[x,y,.06],[x+1.6,y,.06]]),glow?'#a9cbd4':tone('#a5ccd1'),.16);
  art+=paint(oval(43,28,1.7,1.2,.06,18),tone('#a9d0d6',lit))+lines(Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7+.2;return Array.from({length:7},(_,k)=>{const t=k/6;return [43+Math.cos(a)*1.5*t,28+Math.sin(a)*1.2*t,.1+3.9*(1-(2*t-.75)**2*.8)*(t<.99?1:.1)]})}),glow?'#e8f6fa':tone('#dfeef0'),.17)+line([[43,28,.1],[43,28,5]],glow?'#e8f6fa':tone('#dfeef0'),.26);
  // Bronze figures on stone feet: violin, saxophone and piano.
  const bronze=tone('#8a6a45',glow?1.35:1),deep=tone('#6b5236',glow?1.35:1),player=(x,y)=>form([...drum(x,y,.75,0,.6,'#b3a78f',{n:12}),disc(x,y,.75,.75,.6,'#cfc2a8',12)])+lines([[[x-.2,y,.6],[x-.1,y,1.9]],[[x+.25,y,.6],[x+.1,y,1.9]]],deep,.28)+line([[x,y,1.9],[x+.05,y,3]],bronze,.62)+line([[x+.1,y,3.65],[x+.1,y,3.7]],bronze,.56);
  art+=player(35.4,35.4)+line([[35.1,35.6,3],[36.4,35.6,3.3]],deep,.34)+line([[35.9,35.8,2.7],[36.3,35.8,3.9]],bronze,.1)+player(39.8,36.4)+line([[40,36.6,3.3],[40.4,36.6,2.2],[40.9,36.6,1.9],[41,36.6,2.4]],tone('#c79a48',glow?1.35:1),.3);
  art+=lamps([[30.8,20],[30.8,30],[33,37.2],[52.6,36.8]],tone,glow)+people([[30.4,24.6,'#6f9ab5'],[31.2,25.8,'#d8a94e'],[8,38.8,'#8d6a9a'],[46.4,38.6,'#c9705a'],[47.6,38.8,'#55785a']],tone,glow);
  return art+grove([[2.6,34.2,.8],[27,34.6,.75]],tone)+pine(6,35.4,.7)}},
}});
