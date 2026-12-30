// The places of Grand Junction.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,grove,word,spotlight})=>{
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
// Vertical cracks and stains down a wall of rock, between its foot and its top.
const cracks=(low,high,list,color,width=.18)=>lines(list.map(([t,a=0,b=1])=>[a,(a+b)/2,b].map((k,i)=>[0,1,2].map(m=>{const p=low[0][m]+(low[1][m]-low[0][m])*t,q=high[0][m]+(high[1][m]-high[0][m])*t;return p+(q-p)*k+(m?0:(i-1)*.12)}))),color,width);
// An oval with an uneven edge, for piles of loose rock.
const heap=(x,y,rx,ry,z,n,wild=.12)=>Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n,k=1+wild*Math.sin(i*2.7+x);return [x+rx*k*Math.cos(a),y+ry*k*Math.sin(a),z]});
return {
 // Independence Monument: a thin tower of red sandstone on its pile of rubble,
 // between the walls of the canyon. Rim Rock Drive runs along the edge.
 independence:{lot:[52,42],ground:'#b98a5e',scale:1.7,draw({form,tone,rock,glow}){
  const red=['#c8774c','#b4623e','#bf6c45','#a95a3a'],seam='#a4583a';
  const wall=(foot,h,k=.9)=>rock(foot,foot.map(([x,y],i)=>{const mx=foot.reduce((s,p)=>s+p[0],0)/foot.length,my=foot.reduce((s,p)=>s+p[1],0)/foot.length;return [mx+(x-mx)*k,my+(y-my)*k,h+(i%3)*.5]}),red,{step:2.6,seam,width:.2});
  // Red dirt, with green where the wash runs.
  let art=paint(heap(33,31,17,5,.03,18),tone('#c49a6c'))+paint(bend([[2,15],[10,19],[9,26],[16,31],[13,33],[5,29],[1,24]],.04),tone('#8f9360'));
  // The canyon wall behind, and rubble at its foot.
  art+=paint([[0,10,.05],[17,11,.05],[20,7,.05],[30,8,.05],[52,8.6,.05],[52,4,.05],[0,4,.05]],shadow)+
   rock(heap(9,7,9,4.6,0,12),heap(9,4.4,7,1.6,2.4,12),['#b9774f','#ab6a45'])+wall([[.6,.6],[15,.6],[16.4,4],[11,6.4],[4,6],[.6,6.6]],7.4)+
   rock(heap(41,6.6,10.6,4,0,14),heap(41,4,9,1.6,3,14),['#b9774f','#ab6a45'])+wall([[30,.6],[51.4,.6],[51.4,5.6],[45,6.6],[37,5],[31,6]],8.8);
  // The pile of loose rock below the tower.
  const cx=26,cy=22,low=heap(cx,cy,16,9.6,0,18,.07),mid=heap(cx,cy-.6,11.2,6.2,4.2,18,.05),top=heap(cx,cy-1,7.4,3.2,7.4,18,.03);
  art+=panes([[[30,28,.05],[46,22,.05],[50,17,.05],[42,14,.05],[30,15,.05]]],shadow)+rock(low,mid,['#bd7a50','#b07047','#c28257'])+rock(mid,top,['#b56d47','#a8623f','#bb754d']);
  art+=form([[15,25.4,1.2],[21,29.4,1],[29,29.6,1.3],[36,27,1.1],[39.4,22.6,.9],[24.6,27.6,.8]].flatMap(([x,y,s])=>prism([[x,y],[x+1.2*s,y-.3*s],[x+1.6*s,y+.5*s],[x+.6*s,y+1*s],[x-.2*s,y+.6*s]],1,1.1*s,'#b9724b','#d08f63')));
  // The tower: a low shoulder, the high fin and its hard cap.
  const part=(foot,top,opt)=>rock(foot,top,['#d58a5c','#c37248','#cb7d52','#b86a44'],opt);
  const f1=[[19,19.4,7],[23.4,19.2,7],[24,22.6,7],[21.4,23.6,7],[18.8,22.8,7]],t1=[[19.8,20,18.4],[23.2,19.8,19],[23.6,22,18.6],[21.4,22.8,18],[19.6,22.2,17.6]];
  art+=part(f1,t1,{step:4.4,dip:[.05,.03],seam})+cracks([f1[4],f1[3]],[t1[4],t1[3]],[[.35,.1,.9],[.8,0,.7]],tone('#7c3f28'))+cracks([f1[3],f1[2]],[t1[3],t1[2]],[[.4,.2,1]],tone('#7c3f28'));
  const f2=[[22.6,18.6,7],[30.6,18.4,7],[33,20.6,7],[32.6,22.8,7],[28,24,7],[22.8,23.4,7]],t2=[[23.8,19.6,26],[28.4,19.4,27],[29.8,20.8,26.6],[29.4,21.8,26.2],[26.8,22.4,26],[23.8,22,25.6]];
  art+=part(f2,t2,{step:5.2,dip:[.05,.03],seam})+cracks([f2[5],f2[4]],[t2[5],t2[4]],[[.18,.05,.8],[.42,.3,1],[.68,0,.6],[.86,.2,.95]],tone('#7c3f28'),.22)+cracks([f2[4],f2[3]],[t2[4],t2[3]],[[.3,0,.7],[.7,.3,1]],tone('#7c3f28'),.2)+cracks([f2[5],f2[4]],[t2[5],t2[4]],[[.3,.5,.9],[.56,.1,.5]],tone('#dc9468'),.3);
  art+=rock([[23.4,19.4,26.4],[29,19.2,26.4],[30.2,20.8,26.4],[29.6,22.2,26.4],[26.8,22.8,26.4],[23.4,22.4,26.4]],[[24,19.8,28.6],[28.4,19.6,29],[29.4,20.8,28.8],[29,21.8,28.6],[26.8,22.3,28.4],[24,22,28.4]],['#a85a3a','#96502f','#c87850']);
  // Junipers, sagebrush and gold rabbitbrush.
  art+=grove([[5,17,.75],[9,14.4,.6],[45,14,.7],[48.4,18,.8],[41,30,.6],[10.6,22,.8],[4.6,27.4,.9],[46.4,26,.85],[14.6,32,.65],[33.6,33,.7]],tone,'#66804a');
  art+=lines([[7,33],[18.4,34],[24,32.6],[27,33.8],[38,33.4],[43.6,31.8],[49.4,31],[2.6,21.4]].map(([x,y])=>[[x,y,.3],[x+.02,y,.32]]),tone('#8f9a62'),1)+lines([[9.4,31.4],[20.6,33.2],[30.4,32.6],[40.4,32.8],[47.6,29.4]].map(([x,y])=>[[x,y,.35],[x+.02,y,.37]]),tone('#cfa64c'),.8);
  // The trail to the foot of the tower, and the road along the edge.
  art+=line([[2,31.6,.06],[9,29.8,.06],[13,27.6,.06]],tone('#dcb98c'),.6)+people([[6.4,30.6,'#4f7286'],[7.8,30.1,'#d9d4c8'],[11.6,28.4,'#c79a48']],tone,glow);
  art+=paint(slab(0,35.6,52,4.6,.04),tone('#6a6664'))+lines([[[.6,37.9,.06],[51.4,37.9,.06]]],tone('#d9c58a'),.16)+form(Array.from({length:17},(_,i)=>cube(.6+i*3,34.9,2.6,.6,0,.8,i%2?'#b8835c':'#a97450','#cf9c72')).flat())+form([...cab(12,36,'#d9d4c8'),...cab(33.6,38.3,'#4f7286')]);
  return art;
 }},
 // Grand Junction Regional Airport: a few gates under a white roof, with the
 // brick control tower beside them.
 gjt:{lot:[66,46],ground:'#a8a183',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4f6f7c'),pi=Math.PI,pal={tone,on};
  // The runway, with dry grass beside it, and the apron.
  let art=paint(slab(0,1.6,66,4.6,.04),tone('#50555a'))+lines(Array.from({length:12},(_,i)=>[[3+i*5.2,3.9,.06],[5.8+i*5.2,3.9,.06]]),tone('#e6e6de'),.26)+lines([[[0,2,.06],[66,2,.06]],[[0,5.8,.06],[66,5.8,.06]]],tone('#c3c6bf'),.13)+paint(slab(0,8.4,66,12.6,.04),tone('#b7b6ab'))+lines([10.6,26.6,42.6].map(x=>[[x,9,.06],[x,18,.06]]),tone('#d9c58a'),.2)+lines([[[0,9,.06],[66,9,.06]]],tone('#d9c58a'),.2);
  if(glow)art+=lines(Array.from({length:14},(_,i)=>[1.4,6.4].map(y=>[[1+i*4.8,y,.1],[1.02+i*4.8,y,.1]])).flat(),'#ffe2a0',.42);
  art+=jetliner(45,3.6,0,'#4f7286',{...pal,s:1.15,z:.85});
  // Planes at the gates, each with a bridge to the hall.
  ['#a4574a','#3f6f8f','#c79a48'].forEach((c,i)=>{const x=10.6+i*16;
   art+=jetliner(x,14.4,pi/2,c,{...pal,s:1.12,z:.85})+panes([shade(x+4.6,16.6,5,2.6,66)],shadow)+form(cube(x+2.6,17,2,4.8,1.5,1.5,'#d8d6cb','#eceae0'))+form(cube(x+1,16.8,2.2,1.6,1.5,1.5,'#c9c6b9','#eceae0'))+lines([[[x+3.6,17.9,0],[x+3.6,17.9,1.5]]],tone('#7f8a8e'),.4)});
  // The hall: sand-colored walls, long windows and a raised white roof.
  art+=panes([shade(54,21,9,4.6,66),shade(39,20,11,8,66)],shadow)+form(cube(4,21,50,8.4,0,4.4,'#cbb492','#d9d5c7'))+glaze(4,21,50,8.4,.5,2.9,dark,{cols:34,side:5,fill:.8,tall:1})+line([[4,29.5,4.2],[54.1,29.5,4.2],[54.1,21,4.2]],tone('#a98a66'),.4);
  art+=form([...cube(18,22.6,20,8,0,6.4,'#d8c6a6','#d9d5c7')])+glaze(18,22.6,20,8,.4,5.2,dark,{cols:10,side:4,rows:2,fill:.86,tall:.88})+
   form(pitched(flat,16.6,32.2,22.8,11.4,6.4,2.8,'#e9e9e2','#d3d2c8'))+line([[16.6,32.25,6.4],[39.4,32.25,6.4]],on('#f3f3ec'),.4)+form(cube(7,23,5,3,4.4,1,'#aab0ac'))+form(cube(44,23,5,3,4.4,1,'#aab0ac'));
  // The control tower.
  const tx=58,ty=25;
  art+=panes([[[tx+4,ty+4,.05],[66,ty+1.4,.05],[66,ty-2,.05],[tx+4,ty,.05]]],shadow)+form(cube(tx-1,ty-1,6.4,6.4,0,2.4,'#b7a88c','#cfc7b4'))+form(cube(tx,ty,4.4,4.4,2.4,15.4,'#b8774f','#a3a59d'))+panes(grid(front(ty+4.43),tx+1,3.4,2.4,13.6,2,7,.9,.86),glow?'#ffdc98':tone('#8fa8ae'))+lines([4,7.2,10.4,13.6].map(z=>[[tx+4.45,ty,z],[tx+4.45,ty+4.4,z]]),tone('#e0dccf'),.3)+
   form(cube(tx-.6,ty-.6,5.6,5.6,17.8,.6,'#e0dccf'))+form(prism([[tx,ty],[tx+4.4,ty],[tx+4.4,ty+4.4],[tx,ty+4.4]],18.4,1.9,glow?'!#ffdc98':'#3f5a64'))+lines([0,1.5,2.9,4.4].map(a=>[[tx+a,ty+4.44,18.4],[tx+a,ty+4.44,20.3]]),tone('#e0dccf'),.2)+form(cube(tx-.7,ty-.7,5.8,5.8,20.3,.6,'#d3cfc1'))+lines([[tx+.6,ty+.6,3.4],[tx+3.8,ty+.8,2.6],[tx+2.2,ty+3.6,3]].map(([x,y,h])=>[[x,y,20.9],[x,y,20.9+h]]),tone('#8b979b'),.18)+line([[tx+.6,ty+.6,24.3],[tx+.6,ty+.6,24.35]],on('#c4553f'),.5);
  // Arrivals: the road, cars, lamps and the sign.
  art+=paint(slab(0,34,66,6,.04),tone('#66696c'))+lines([[[.6,37,.06],[65.4,37,.06]]],tone('#d9c58a'),.15)+panes(Array.from({length:7},(_,i)=>slab(25+i*1.1,34.4,.6,5.2,.06)),tone('#dfe0d8'))+form([...cab(6,34.6,'#c79a48'),...cab(14,34.6,'#d9d4c8'),...cab(40,34.6,'#a4574a'),...cab(52,38,'#4f7286')])+people([[21,33.2,'#a4574a'],[23,33.4,'#4f7286'],[31.4,33.3,'#d9d4c8'],[36.4,33.4,'#5f7d63']],tone,glow)+lamps([[3,33],[12.6,33],[44.6,33],[54.4,33.4]],tone,glow);
  art+=grove([[3,43,.8],[7.4,42.6,.7],[59,42.6,.75],[63,43,.8]],tone,'#6f8f55')+form(cube(16.4,42.6,33.4,.9,0,3.2,'#c8774c','#dba27a'))+onSign('GRAND JUNCTION',17.8,43.53,.9,1.48,.75,on('#f6f1e2'),.38);
  return art;
 }},
 // Main Street: the Avalon Theatre and its neighbors along a street that winds
 // between trees and sculptures.
 mainstreet:{lot:[64,42],ground:'#c3b8a4',scale:1.4,draw({form,tone,glow,glass,shop,figure}){
  const on=(hex,by)=>glow?hex:tone(hex,by),brick='#b06a4c',trim='#ddc9a4';
  // The street swings from side to side.
  const edge=(o,z=.04)=>Array.from({length:33},(_,i)=>[i*2,25.6+1.9*Math.sin(i*.39)+o,z]);
  let art=paint([...edge(-3.2),...edge(3.2).reverse()],tone('#6c6a69'))+lines([edge(-3.3,.06),edge(3.3,.06)],tone('#e4dccb'),.36)+lines(Array.from({length:32},(_,i)=>i).filter(i=>i%2).map(i=>edge(0,.06).slice(i,i+2)),tone('#d9c58a'),.16)+panes([slab(31,22.3,.7,6.6,.06),slab(32.2,22.3,.7,6.6,.06),slab(33.4,22.3,.7,6.6,.06)],tone('#e6e0d0'));
  // The Avalon: brick, stone bands and three tall arches over the doors.
  const x=3,w=19,y=16,h=16.6,wall=front(y+.03);
  art+=panes([shade(x+w,3,13,5,64)],shadow)+form(cube(x,3,w,13,0,h,brick,'#8f8a80'))+panes([patch(wall,x+1.4,9.6,3,4.4),patch(wall,x+w-4.4,9.6,3,4.4)],tone('#9a563c'))+panes([patch(right(x+w+.03),4.6,3,4,11),patch(right(x+w+.03),10.4,3,4,11)],tone('#94523a'));
  art+=panes([0,1,2].map(i=>arch(wall,x+5.3+i*3,5.4,2.3,4)),tone(trim))+panes([0,1,2].map(i=>arch(front(y+.05),x+5.6+i*3,5.6,1.7,3.5)),glass)+panes([0,1,2].map(i=>patch(wall,x+5.4+i*3,10.4,2.1,1.9)),tone(trim))+panes([0,1,2].map(i=>patch(front(y+.05),x+5.7+i*3,10.6,1.5,1.5)),glass);
  art+=form(cube(x-.2,y-.2,w+.4,.6,12.9,1.7,trim))+onSign('THE AVALON',x+3,y+.44,13.25,.92,.52,tone('#5b4634',glow?1.4:1),.3)+form(cube(x-.3,y-.3,w+.6,.8,h-.9,1,trim))+panes([0,1,2].map(i=>patch(wall,x+3.4+i*4.4,.2,3.2,3)),glow?'#ffdc7a':tone('#4a4038'))+form(cube(x+2,y,w-4,2.3,3.6,.9,'#8a5a42','#a9917a'))+line([[x+2,y+2.35,3.75],[x+w-2,y+2.35,3.75]],on('#f3dfa6'),.34);
  // Shops from the railroad days.
  art+=shop(flat,22.6,16,8.6,11,9.4,'#c9a57a',{floors:2,arched:true,awning:'#5f7d63',trim:'#efe4cc'})+shop(flat,31.4,16,7,11,7,'#8f6a56',{floors:2,awning:'#a4574a'})+shop(flat,38.6,16,9.4,11,11.6,'#b87a58',{floors:3,arched:true,awning:'#4f7286',trim:'#e6d3b2'})+shop(flat,48.2,16,6.6,11,6.4,'#d3c3a2',{floors:2,awning:'#c79a48'})+shop(flat,55,16,7.6,11,8.6,'#a0583f',{floors:2,arched:true,awning:'#5f7d63'});
  // Vents and stair houses on the roofs.
  art+=form([...cube(6,5,5,3.4,16.6,1.6,'#a9a59b'),...cube(14.6,8,3,2.4,16.6,1,'#a9a59b')])+form(cube(25,8,2.4,2,9.4,1,'#aeaaa0'))+form(cube(33.6,8.6,2,2,7,.9,'#aeaaa0'))+form(cube(41,7.6,3.4,2.6,11.6,1.3,'#aeaaa0'))+form(cube(50.6,8,2,1.8,6.4,.9,'#aeaaa0'))+form(cube(57.6,8,2.6,2,8.6,1,'#aeaaa0'));
  // Trees in planters, lamps and tables on the wide sidewalks.
  art+=lamps([[25,19],[43.6,20.4]],tone,glow)+form([[28,18.6],[36,19.4],[50,19],[58.6,20]].flatMap(([a,b])=>cube(a-1.2,b-.8,2.4,1.6,0,.6,'#b8835c','#7c9a5a')))+grove([[28,18.6,.95],[36,19.4,1],[50,19,.95],[58.6,20,.95]],tone,'#5f9455')+people([[29.4,21.2,'#a4574a'],[40.6,18.4,'#d9d4c8'],[46.6,18.9,'#4f7286'],[54.4,18.6,'#c79a48']],tone,glow);
  art+=form([...cab(8,23.6,'#4f7286'),...cab(44,25.4,'#d9d4c8'),...cab(54,22.9,'#a4574a')]);
  // A chrome buffalo and other sculptures stand along the near side.
  const buffalo=[[0,0],[.1,1.3],[-.2,2],[-.5,1.2],[-.35,2.5],[.3,2.9],[1.5,3],[2.5,3.9],[3.3,3.8],[3.8,3.1],[4.2,3.3],[4.3,2.7],[4.7,2],[4.5,1.4],[4.1,1.1],[3.8,.8],[3.4,1.2],[3.3,0],[2.7,0],[2.6,1.3],[1,1.3],[.6,0]];
  art+=form([[8,32.4],[24,33.4],[38,32.6],[52,33.6]].flatMap(([a,b])=>cube(a-1.6,b-1,3.2,2,0,.6,'#a97450','#7c9a5a')))+grove([[8,32.4,.95],[24,33.4,1],[38,32.6,.95],[52,33.6,1]],tone,'#6a9a58');
  art+=panes([[[15,37.6,.05],[20,36.2,.05],[21.6,35.2,.05],[17,35.6,.05]]],shadow)+form(cube(12.6,35.4,7,2.4,0,1,'#8f8a80','#b9b4a8'))+figure(buffalo,13.4,36.1,'#c9d1d2',{size:1.3,depth:.95,z:1});
  art+=form([...cube(29.6,35.6,2.4,2.4,0,1.2,'#8f8a80','#b9b4a8')])+form([...ring(30.8,36.8,[.5,.5],1.2,[1.3,1.3],3,'#a86b46',{n:8}),...ring(30.8,36.8,[1.3,1.3],3,[.5,.5],5.2,'#a86b46',{n:8}),disc(30.8,36.8,.5,.5,5.2,'#c98b5e',8)]);
  art+=form([...cube(43.6,35.6,3,2,0,.9,'#8f8a80','#b9b4a8')])+lines([[[44.3,36.6,.9],[45,36.6,3.2],[46.4,36.6,5.4]],[[45,36.6,3.2],[43.6,36.6,4.8]]],tone('#4f7f86'),.6)+line([[46.4,36.6,5.8],[46.4,36.6,5.85]],tone('#4f7f86'),1);
  return art+lamps([[3,31],[33.6,31.4],[60,31]],tone,glow)+people([[22,37.6,'#c79a48'],[26.4,36.4,'#d9d4c8'],[35.6,37.4,'#a4574a'],[40.6,37,'#5f7d63'],[56,37.2,'#4f7286']],tone,glow);
 }},
 // Colorado Mesa University: brick halls around a tan tower with a round
 // window, the stone clock tower and three standing rocks.
 coloradomesa:{lot:[56,46],ground:'#8aa262',scale:1.4,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5d8290'),brick='#b1694c',band='#dccfb4',roof='#a9a69c',pi=Math.PI;
  // Paths over the lawn.
  let art=paint(slab(0,17.4,56,4.4),tone('#cfc6b2'))+paint([[23,20,.03],[32,20,.03],[32,46,.03],[23,46,.03]],tone('#cfc6b2'))+lines([[[3,45,.04],[25,22,.04]],[[52.4,45,.04],[30,22,.04]]],tone('#cfc6b2'),1.7)+paint(oval(27.5,32.4,7.4,5.2,.05,26),tone('#c3b8a0'));
  const hall=(x,y,w,d,h,rows)=>panes([shade(x+w,y,d,h,56)],shadow)+form(cube(x,y,w,d,0,h,brick,roof))+lines(Array.from({length:rows},(_,i)=>{const z=.5+i*(h-.8)/rows;return [[x,y+d+.03,z],[x+w+.03,y+d+.03,z],[x+w+.03,y,z]]}),tone(band),.24)+glaze(x,y,w,d,.5,h-.8,dark,{cols:Math.round(w/2),side:Math.round(d/2.2),rows,fill:.62,tall:.56})+form([...cube(x-.2,y-.2,w+.4,d+.4,h,.6,band,roof)]);
  art+=hall(2.4,4,19,12.4,8.4,2)+form([...cube(6,7,4,3,9,1.2,'#b7b4aa'),...cube(14,8.6,3,2.4,9,.9,'#b7b4aa')]);
  // The tower at the doors, with a roof that leans out.
  art+=form(cube(21,3.4,12.6,14.6,0,12.4,'#d8cdb2'))+lines([2.6,5.2,10].map(z=>[[21,18.03,z],[33.63,18.03,z],[33.63,3.4,z]]),tone('#c08766'),.3);
  art+=paint(Array.from({length:22},(_,i)=>[27.3+2.1*Math.cos(i*pi/11),18.05,7.5+2.1*Math.sin(i*pi/11)]),tone('#b9ad92'))+paint(Array.from({length:22},(_,i)=>[27.3+1.75*Math.cos(i*pi/11),18.07,7.5+1.75*Math.sin(i*pi/11)]),dark)+lines([[[25.55,18.1,7.5],[29.05,18.1,7.5]],[[27.3,18.1,5.75],[27.3,18.1,9.25]]],tone(band),.2)+panes([patch(front(18.05),24.4,10.4,5.8,1.5)],dark)+panes([patch(front(18.05),25,.1,4.6,2.3)],dark)+lines([[[27.3,18.1,.1],[27.3,18.1,2.4]]],tone(band),.2)+form(cube(24,18,6.6,1.7,2.7,.5,'#e3d9c0'));
  art+=form([[[20.2,2.6,12.4],[34.6,2.6,12.4],[34.6,19.6,14.2],[20.2,19.6,14.2]]].flatMap(p=>[[p,'#5b7068',[0,-.1,1]],[[p[1],[p[1][0],p[1][1],11.8],[p[2][0],p[2][1],13.6],p[2]],'#4a5d57',[1,0,0]],[[p[3],p[2],[p[2][0],p[2][1],13.6],[p[3][0],p[3][1],13.6]],'#4a5d57',[0,1,0]]]))+panes([[[21,18.02,12.4],[33.6,18.02,12.4],[33.6,18.02,13.5],[21,18.02,13.5]]],tone('#4a5d57',.7));
  art+=hall(33.6,4,20,12.4,10.4,3)+form([...cube(38,7,4.4,3,11,1.2,'#b7b4aa'),...cube(47,8.6,3,2.4,11,.9,'#b7b4aa')]);
  // The clock tower.
  const tx=44,ty=24.6;
  art+=panes([shade(tx+3.4,ty,3.4,15,56)],shadow)+form(cube(tx-.6,ty-.6,4.6,4.6,0,1.2,'#c2b597'))+form(cube(tx,ty,3.4,3.4,1.2,14.8,'#d2c3a2','#b9ab8c'))+lines([4,7,10].map(z=>[[tx,ty+3.43,z],[tx+3.43,ty+3.43,z],[tx+3.43,ty,z]]),tone('#b3a27e'),.18)+panes([patch(front(ty+3.43),tx+1.1,4.4,1.2,5)],tone('#8d7a5c'));
  const dial=(put,z,r)=>Array.from({length:16},(_,i)=>put(1.7+r*Math.cos(i*pi/8),z+r*Math.sin(i*pi/8)));
  for(const put of [(a,z)=>[tx+a,ty+3.46,z],(a,z)=>[tx+3.46,ty+3.4-a,z]])art+=paint(dial(put,13.2,1.2),glow?'#ffeec0':tone('#f3efe2'))+lines([[put(1.7,13.2),put(1.7,14.1)],[put(1.7,13.2),put(2.3,13)]],tone('#4a4038'),.18);
  art+=form(cube(tx-.4,ty-.4,4.2,4.2,16,.7,'#e0d3b4'));
  // Three tall rocks in their planter.
  art+=paint([[23.6,34.8,.08],[31.6,34.8,.08],[28.6,30,.08],[25.6,30.4,.08]],tone('#9c8f78'))+form(prism([[23.4,34],[31.6,34],[29,29.6],[25,29.8]],0,.7,'#c9bda4','#b39a72'));
  const stone=(x,y,w,h,c)=>form([...prism([[x,y],[x+w,y-.3],[x+w+.2,y+w*.7],[x+.1,y+w*.8]],.7,h,c,'#d9b98a')]);
  art+=stone(27.6,30.6,1,3.4,'#a5774f')+stone(25.4,31.4,1.5,4.8,'#cfa876')+stone(28.6,32.2,1.4,4.2,'#d8b583');
  art+=grove([[4,20.6,.9],[12.4,20.4,.9],[7,27,1.1],[15,30.6,1.05],[5.4,37,1.1],[51.6,21,.9],[37.6,31.4,1.05],[50.8,33,1.1],[43,38.6,1.05]],tone,'#5f9455')+lamps([[21.6,23.4],[33.6,23.4],[21.8,38.6],[33.4,38.6]],tone,glow);
  art+=people([[19.4,19.4,'#8e4a3c'],[25,21.4,'#d9d4c8'],[29.6,24.4,'#8e4a3c'],[35.8,19.6,'#4f7286'],[22.8,29,'#c79a48'],[33.4,34.6,'#8e4a3c'],[28.4,39.8,'#4f7286'],[26.4,42,'#d9d4c8']],tone,glow);
  // The sign at the edge of campus.
  return art+form(cube(4.4,42.4,10,1,0,3,'#8e4a3c','#b0705c'))+onSign('CMU',6.2,43.44,.8,1.6,.72,on('#f3ecd8'),.42);
 }},
 // Suplizio Field: seats around home plate, a tall press box over them and
 // lights for the summer nights.
 suplizio:{lot:[62,58],ground:'#9a967f',scale:1.5,flood:true,beams:[[22.2,2.7,16.4],[39.8,2.7,16.4]],draw({form,box,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,turf=glow?1.18:1,dark=glow?'#ffd98a':tone('#4f6b76'),c45=Math.SQRT1_2,hx=31,hy=18.4,q1=pi/4,q3=pi*3/4,R=28,concrete='#cfc8b6';
  const from=(r,a,z=.09)=>[hx+r*Math.cos(a),hy+r*Math.sin(a),z],bow=(r,a,b,z,n=22)=>Array.from({length:n+1},(_,i)=>from(r,a+(b-a)*i/n,z));
  // Around home from one foul line to the other, `k` behind the first row.
  const P=(s,k,z)=>{const r=3.6+k;return s[0]==='l'?[hx-s[1]*c45-r*c45,hy+s[1]*c45-r*c45,z]:s[0]==='r'?[hx+s[1]*c45+r*c45,hy+s[1]*c45-r*c45,z]:[hx+r*Math.cos(s[1]),hy+r*Math.sin(s[1]),z]};
  const around=(long,short=0)=>{const n=Math.max(1,Math.round((long-short)/4)),side=k=>Array.from({length:n+1},(_,i)=>[k,short+(long-short)*(n-i)/n]);return [...side('l'),...(short?[]:Array.from({length:9},(_,i)=>['a',-q3+(i+.5)*pi/18])),...side('r').reverse()]};
  const deck=(way,k0,z0,k1,z1,colors,low)=>{
   const pairs=way.slice(1).map((b,i)=>[way[i],b,i]),face=([x,y])=>{const m=[hx-x,hy+5-y],l=Math.hypot(...m)||1;return [m[0]/l,m[1]/l]};
   const wall=pairs.map(([a,b])=>{const m=face(P(a,k0,0));return [[P(a,k0,low),P(b,k0,low),P(b,k0,z0),P(a,k0,z0)],concrete,[m[0],m[1],0]]}),seats=pairs.map(([a,b,i])=>{const m=face(P(a,k0,0));return [[P(a,k0,z0),P(b,k0,z0),P(b,k1,z1),P(a,k1,z1)],colors[i%colors.length],[m[0]*(z1-z0),m[1]*(z1-z0),k1-k0]]});
   const end=(s,sx)=>[[P(s,k0,low),P(s,k0,z0),P(s,k1,z1),P(s,k1,low)],'#b9b09b',[sx,1.2,0]];
   return form([end(way[0],-1),end(way.at(-1),1)])+form(wall)+form(seats)+lines([.25,.5,.75].map(t=>way.map(a=>P(a,k0+(k1-k0)*t,z0+(z1-z0)*t+.03))),tone(colors[0],.8),.13)+lines(way.map(a=>[P(a,k0,z0+.04),P(a,k1,z1+.04)]),tone('#ddd5c2'),.14)};
  let art=paint(slab(0,54,62,4),tone('#66696c'))+lines([[[.6,56,.04],[61.4,56,.04]]],tone('#d9c58a'),.14)+grove([[4,6,1],[9.6,3.6,.9],[53,4,.9],[58,7.4,1],[3.6,15,.9],[58.6,17,.9]],tone,'#6a9a58');
  // The press box behind home plate, on its columns.
  art+=panes([[[42,8,.04],[50,4.6,.04],[50,1,.04],[42,2.4,.04]]],shadow)+form(cube(20,1.6,22,5,0,8,'#b7ab95'))+form(cube(19,1.2,24,6,8,3.6,'#7d3f38','#8f8a80'))+glaze(19,1.2,24,6,8.3,2.9,dark,{cols:14,side:3,fill:.86,tall:.84})+form(cube(19.6,1.6,22.8,5,11.6,3.6,'#d5cdb9','#a9a59a'))+glaze(19.6,1.6,22.8,5,12,2.6,dark,{cols:12,side:3,fill:.84,tall:.8})+form(cube(18.6,.8,24.8,6.4,15.2,.6,'#e9e4d5'))+spotlight(22.2,2.7,15.8,glow,box)+spotlight(39.8,2.7,15.8,glow,box);
  art+=deck(around(18),.4,1,8,7,['#4f7286','#587c91'],0);
  // Fans in the seats on a game night.
  if(glow){const way=around(18);['#d9d4c8','#c98a7c','#d8b45c'].forEach((c,j)=>{art+=lines(way.slice(1).flatMap((a,i)=>[0,1,2].map(q=>{const p=P(a,1.2+((i*5+j*3+q*7)%9)*.72,0),k=(1.2+((i*5+j*3+q*7)%9)*.72-.4)/7.6,b=P(way[i],1.2+((i*5+j*3+q*7)%9)*.72,0),m=((i+j+q)%4+.5)/4,at=[p[0]+(b[0]-p[0])*m,p[1]+(b[1]-p[1])*m,1.5+k*6];return [at,[at[0]+.02,at[1],at[2]]]})),c,.62)})}
  // The field: grass in bands, clay, chalk and players.
  const clay=tone('#b9805a',glow?1.1:1);
  art+=paint([...bow(R,q1,q3,.05),P(['l',26],-.1,.05),P(['l',0],-.1,.05),...Array.from({length:9},(_,i)=>P(['a',-q3+i*pi/16],-.1,.05)),P(['r',0],-.1,.05),P(['r',26],-.1,.05)],clay)+paint([[hx,hy+.4,.07],...bow(R-1.6,q1+.012,q3-.012,.07)],tone('#4a9455',turf));
  for(const [a,b] of [[14.6,17.4],[20.2,23],[25,26.2]])art+=paint([...bow(b,q1+.012,q3-.012,.08),...bow(a,q1+.012,q3-.012,.08).reverse()],tone('#58a463',turf));
  art+=paint([...bow(13.4,q1-.12,q3+.12,.09),[hx-1.8,hy-.5,.09],[hx+1.8,hy-.5,.09]],clay)+paint([[hx,hy+1.6],[hx+4.7,hy+6.3],[hx,hy+11],[hx-4.7,hy+6.3]].map(([x,y])=>[x,y,.1]),tone('#4a9455',turf))+panes([oval(hx,hy,1.8,1.8,.11,16),oval(hx,hy+6.2,1,1,.11,12)],clay);
  const chalk=on('#ffffff');
  art+=lines([[from(1,q1,.12),from(R-.3,q1,.12)],[from(1,q3,.12),from(R-.3,q3,.12)]],chalk,.17)+panes([[0,0],[5.7,5.7],[0,11.4],[-5.7,5.7]].map(([u,v])=>slab(hx+u-.28,hy+v-.28,.56,.56,.13)),chalk)+people([[hx,hy+6.2],[hx-6,hy+9.6],[hx+7.4,hy+7.8],[hx-11,hy+16.4],[hx,hy+21],[hx+10.8,hy+16.6],[hx-2.8,hy+12.4],[hx+.4,hy-1.6]].map(([x,y])=>[x,y,'#eeeae0']),tone,glow);
  // The outfield wall, with the scoreboard behind it.
  art+=form(Array.from({length:12},(_,i)=>{const a=q1+(q3-q1)*i/12,b=q1+(q3-q1)*(i+1)/12;return [[from(R,a,0),from(R,b,0),from(R,b,1.6),from(R,a,1.6)],'#35614c',[-Math.cos(a),-Math.sin(a),0]]}))+line(bow(R,q1,q3,1.65),tone('#dfc56f',turf),.28)+form(Array.from({length:12},(_,i)=>{const a=q1+(q3-q1)*i/12,b=q1+(q3-q1)*(i+1)/12;return [[from(R+.3,a,0),from(R+.3,b,0),from(R+.3,b,1.6),from(R+.3,a,1.6)],['#a4574a','#d9cba6','#4f7286'][i%3],[Math.cos(a),Math.sin(a),0]]}));
  // Two tall light poles in the outfield stand in front of the wall.
  const pole=(x,y)=>line([[x,y,0],[x,y,15]],tone('#aab6b8'),.5)+form(cube(x-2.2,y,4.4,.4,14.6,2.6,'#8b979b'))+panes(grid(front(y+.43),x-2.1,14.7,4.2,2.4,4,2,.7,.7),glow?'#fffbe0':tone('#e4e9e6'));
  art+=pole(9,45.4)+pole(53,45.4);
  art+=lines([[19.6,49.6],[42.4,49.6]].map(([x,y])=>[[x,y,0],[x,y,4]]),tone('#6b7a80'),.7)+form(cube(17.4,49,27.2,.9,4,6.4,'#33504a','#4a6a62'))+form(cube(21,49.1,20,.7,10.4,2.4,'#7d3f38','#9a5a50'))+onSign('SUPLIZIO',25.4,49.84,10.95,1.04,.62,on('#f3ecd8'),.34)+panes([...grid(front(49.94),25.6,7.4,18,2,9,1,.7,.8),...grid(front(49.94),25.6,4.8,18,2,9,1,.7,.8)],glow?'#ffd98a':tone('#d8c58c',.8))+panes([patch(front(49.94),18.4,4.8,6.2,4.7)],glow?'#8fb4cf':tone('#5f8494'));
  const cars=[];for(let i=0;i<18;i++)if(i%5<3)cars.push(...cube(4+i*3.1,51.2,1.6,1.9,.05,.6,['#d9d4c8','#a4574a','#4f7286','#6d7277','#c79a48'][i%5]),...cube(4.2+i*3.1,51.6,1.2,1,.65,.4,'#2f3b40'));
  return art+form(cars);
 }},
 // Las Colonias Amphitheater: a stage under a slanted roof, a lawn in steps
 // and cottonwoods along the Colorado River.
 colonias:{lot:[60,50],ground:'#7f9f5b',scale:1.45,flood:true,beams:[[18.2,8.4,11.8],[43.8,8.4,11.8]],draw({form,box,tone,glow}){
  const pi=Math.PI,cx=31,cy=17,arc=(r,a,b,z,n=20,k=.82)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [cx+r*Math.cos(t),cy+r*k*Math.sin(t),z]});
  // The river runs past the front.
  let art=paint([...Array.from({length:16},(_,i)=>[i*4,43.4+1.1*Math.sin(i*.7),.04]),[60,50,.04],[0,50,.04]],tone('#5f8f9f'))+line(Array.from({length:16},(_,i)=>[i*4,43.3+1.1*Math.sin(i*.7),.05]),tone('#c9b387'),.8)+crests([[8,46.6],[20,47.4],[33,46.2],[46,47.6],[54,45.8]],tone('#a9c9cf'));
  // Paths, the floor in front of the stage and the lawn in steps.
  art+=paint(slab(0,1,60,4),tone('#cdc3ae'))+paint([...arc(27.6,.06,pi-.06,.04,28),...arc(25.4,.06,pi-.06,.04,28).reverse()],tone('#d3c9b4'))+paint([...arc(10,0,pi,.05),[cx-10,14,.05],[cx+10,14,.05]],tone('#c3b8a2'));
  const step=(r0,r1,z)=>form(Array.from({length:22},(_,i)=>{const a=.16+(pi-.32)*i/22,b=.16+(pi-.32)*(i+1)/22,p=(r,t,h)=>[cx+r*Math.cos(t),cy+r*.82*Math.sin(t),h];return [[[p(r0,a,z),p(r0,b,z),p(r1,b,z),p(r1,a,z)],i%2?'#78a35c':'#729c57',up],...(z>1.2&&i<19?[[[p(r1,a,0),p(r1,b,0),p(r1,b,z),p(r1,a,z)],'#8a9a62',[Math.cos(a),Math.sin(a),0]]]:[])]}).flat());
  // The stage house, its deck, and the roof that leans forward.
  art+=panes([[[46,12,.05],[54,9,.05],[54,4,.05],[46,5,.05]]],shadow)+form(cube(19,4.6,24,3,0,9.4,'#8a7a66','#a89c88'))+form(cube(17,7.4,28,7.4,0,1.5,'#6f6558','#a98a66'))+panes([patch(front(7.65),20.4,1.8,21.2,6.6)],glow?'#8f6a86':tone('#3f3a3a'));
  if(glow)art+=panes([22.6,28,33.4,38.8].map(x=>[[x,8.6,9.2],[x-1.6,12.6,1.55],[x+1.6,12.6,1.55]]),'#ffe0a03a');
  art+=people([[27.4,11,'#c79a48',1.5],[31,11.6,'#a4574a',1.5],[34.8,11,'#4f7286',1.5],[31.2,9.2,'#d9d4c8',1.5]],tone,glow)+form([...cube(22,9.4,2,1.8,1.5,1.3,'#3a3f42'),...cube(38,9.4,2,1.8,1.5,1.3,'#3a3f42')]);
  art+=lines([[18.2,14.2],[43.8,14.2]].map(([x,y])=>[[x,y,1.5],[x,y,12]]),tone('#b0603f'),.7)+lines([[18.2,7.8],[43.8,7.8]].map(([x,y])=>[[x,y,1.5],[x,y,11.9]]),tone('#b0603f'),.7);
  const r0=[[15,3.4,9.6],[47,3.4,9.6],[49,16.4,13.6],[13,16.4,13.6]];
  art+=form([[r0,'#c8774c',[0,-.25,1]],[[r0[3],r0[2],[49,16.4,12.7],[13,16.4,12.7]],'#e6dfcf',[0,1,0]],[[r0[1],[47,3.4,8.7],[49,16.4,12.7],r0[2]],'#a95a3a',[1,0,0]]])+lines([.2,.4,.6,.8].map(t=>[[15+32*t,3.4,9.64],[13+36*t,16.4,13.64]]),tone('#a95a3a'),.22)+(glow?lines([Array.from({length:11},(_,i)=>[14.6+i*3.28,16.45,13.15])].flat().map(p=>[p,[p[0]+.02,p[1],p[2]]]),'#fff0c2',.5):'');
  art+=spotlight(18.2,8.4,11.2,glow,box)+spotlight(43.8,8.4,11.2,glow,box);
  // Screens on both sides.
  for(const x of [9.6,46.4])art+=lines([[[x+.6,17,0],[x+.6,17,3]],[[x+3.6,17,0],[x+3.6,17,3]]],tone('#4a5357'),.4)+form(cube(x-.6,16.6,5.4,.5,3,4,'#3a4246'))+panes([patch(front(17.13),x-.3,3.3,4.8,3.4)],glow?'#c98f9c':tone('#6f8d98'));
  // The crowd stands in front; blankets and chairs fill the lawn.
  const shirts=['#a4574a','#d9d4c8','#4f7286','#c79a48','#5f7d63','#8a6f9a'];
  const row=(r,z,n,off)=>Array.from({length:n},(_,i)=>{const a=.26+(pi-.52)*(i+off)/n;return [cx+r*Math.cos(a),cy+r*.82*Math.sin(a),shirts[(i*7+Math.round(r))%6],z]});
  art+=people([...row(5,0,6,.4),...row(7.4,0,9,.2),...row(9.4,0,11,.5)],tone,glow);
  art+=step(11,14.6,.5)+step(14.6,18.6,1)+step(18.6,23.6,1.5);
  art+=panes(row(12.8,.55,9,.3).concat(row(16.6,1.05,11,.6),row(20.8,1.55,12,.2)).map(([x,y,,z])=>[[x-1,y-.6,z],[x+1,y-.6,z],[x+1,y+.6,z],[x-1,y+.6,z]]),tone('#cdbfa2'))+people([...row(12.8,.5,9,.3),...row(16.6,1,11,.6),...row(20.8,1.5,12,.2),...row(22.4,1.5,8,.7)],tone,glow);
  // Food trucks by the path and cottonwoods by the water.
  art+=form([...cube(4,21.6,2.4,5,.4,2.8,'#4f7286','#d9dcd4')])+form(cube(3.4,29,2.4,5,.4,2.8,'#c79a48','#e6e0d0'))+panes([patch(right(6.43),22.6,1.5,2.6,1.2)],glow?'#ffdc98':tone('#39474c'))+panes([patch(right(5.83),30,1.5,2.6,1.2)],glow?'#ffdc98':tone('#39474c'));
  return art+grove([[5,9.4,1],[55.4,11,1],[56.6,20,1.1],[3.4,40,1.15],[12.6,40.4,1],[52,39.4,1.15],[57.4,33,1]],tone,'#6a9a58')+people([[9,24,'#d9d4c8'],[8.4,31.6,'#a4574a'],[24,41.6,'#4f7286'],[40,41.4,'#c79a48']],tone,glow);
 }},
 // Western Colorado Botanical Gardens: two glass houses, flower beds around a
 // pond, and big butterflies on their stems.
 butterflies:{lot:[48,40],ground:'#7f9c5e',scale:1.25,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pi=Math.PI,glassy=glow?'!#c4aa70':'#a9cdca',light=glow?'!#d6be88':'#c6dedb',bars=tone('#f0f1ea',glow?1.3:1);
  let art=paint(bend([[4,38],[8,29],[17,24],[27,24],[38,21],[46,27],[41,35],[30,37],[18,35]],.03),tone('#cfc3a8'))+paint(bend([[9,36],[12,30],[19,27],[27,27.4],[36,25],[41,28],[37,32.6],[28,34],[18,32.4]],.04),tone('#7f9c5e'));
  art+=grove([[31,4,.9],[3,9,1],[2.6,16,.9]],tone,'#5f9455');
  // A long house with a pitched roof, and the round one for the butterflies.
  art+=panes([shade(28,4,11,7,48)],shadow)+form(cube(6,4,22,11,0,.9,'#c2a582'))+form(cube(6,4,22,11,.9,4.6,glassy))+form(pitched(flat,5.8,15.2,22.4,11.4,5.5,4,light,glassy.replace('!','')))+
   lines([...Array.from({length:12},(_,i)=>[[6+i*2,15.03,.9],[6+i*2,15.03,5.5],[5.8+i*2.036,9.5,9.5]]),[[6,15.03,3.2],[28.03,15.03,3.2],[28.03,4,3.2]],[[28.1,15.2,5.5],[28.2,9.5,9.5],[28.1,3.8,5.5]],[[5.8,15.2,5.5],[28.2,15.2,5.5]],[[5.8,9.5,9.5],[28.2,9.5,9.5]],...[1,2,3].map(i=>[[28.03,4+i*2.75,.9],[28.03,4+i*2.75,5.5]])],bars,.2)+panes([[[9,14,1],[10.4,14,4],[12,14,1]]],tone('#4a7a52',glow?1.2:1));
  art+=form(cube(15,15,5,2.6,0,3.6,'#c2a582','#d9cdb4'))+panes([patch(front(17.63),16.2,.1,2.6,2.6)],glow?'#ffdc98':tone('#5d8290'));
  const dx=37.6,dy=10.4;
  art+=panes([[[dx+4,dy+6,.05],[dx+9.8,dy+2,.05],[dx+9.8,dy-3,.05],[dx+4,dy-5,.05]]],shadow)+form(ring(dx,dy,[6.6,6.6],0,[6.6,6.6],1,'#c2a582',{n:16}))+form(ring(dx,dy,[6.6,6.6],1,[6.6,6.6],3.4,glassy,{n:16}))+form([...dome(dx,dy,6.6,3.4,5.4,light,{n:16,rows:4})])+lines([...Array.from({length:9},(_,i)=>{const a=-.35+i*pi*.27*.55,q=t=>[dx+6.62*Math.cos(t*pi/2)*Math.cos(a),dy+6.62*Math.cos(t*pi/2)*Math.sin(a),3.4+5.4*Math.sin(t*pi/2)];return [[dx+6.62*Math.cos(a),dy+6.62*Math.sin(a),1],q(0),q(.25),q(.5),q(.75),q(1)]}),...[0,.33,.66].map(t=>Array.from({length:17},(_,i)=>{const a=-.5+i*pi*1.05/16;return [dx+6.62*Math.cos(t*pi/2)*Math.cos(a),dy+6.62*Math.cos(t*pi/2)*Math.sin(a),3.4+5.4*Math.sin(t*pi/2)]}))],bars,.2);
  // The pond with its bridge.
  art+=paint(bend([[19,30],[24,28.4],[31,28.6],[35,30],[31,32.4],[23,32.4]],.06),tone('#b9ad92'))+paint(bend([[19.8,30],[24.4,28.9],[30.8,29.1],[34,30],[30.4,31.9],[23.4,31.9]],.07),tone('#5f8f9f'))+crests([[22,30.2,1.6],[30,30.8,1.6]],tone('#a9c9cf'))+form([-1.6,-.8,0,.8,1.6].map(k=>[[[25.8,30.4+k*1.3-.55,1.1-k*k*.3],[28.2,30.4+k*1.3-.55,1.1-k*k*.3],[28.2,30.4+k*1.3+.55,1.1-k*k*.3],[25.8,30.4+k*1.3+.55,1.1-k*k*.3]],'#b0705c',up]))+lines([25.8,28.2].map(x=>[-2.6,-1.3,0,1.3,2.6].map(v=>[x,30.4+v,2-v*v*.2])),tone('#8e4a3c'),.24);
  // Beds of flowers.
  const beds=[[13,33,'#b3667a'],[15.6,28.6,'#d0a04c'],[37.6,28.4,'#8a6f9a'],[34.4,33.6,'#c8774c'],[21,36.8,'#d9d4c8'],[42,24,'#b3667a'],[6,24,'#8a6f9a']];
  art+=panes(beds.map(([x,y])=>oval(x,y,2.4,1.5,.08,14)),tone('#5f8449'));
  for(const [x,y,c] of beds)art+=lines(Array.from({length:9},(_,i)=>{const a=i*2.4,r=.35+i*.17;return [[x+r*1.25*Math.cos(a),y+r*.75*Math.sin(a),.45],[x+r*1.25*Math.cos(a)+.02,y+r*.75*Math.sin(a),.46]]}),tone(c,glow?1.2:1),.62);
  // Butterflies on stems.
  const wings=(x,y,z,s,c,d)=>{const at=([u,v])=>[x+u*s,y,z+v*s],one=k=>[[0,0],[k*.5,1],[k*1.5,1.7],[k*2,1.1],[k*1.5,.1],[0,-.1]],two=k=>[[0,0],[k*1.3,-.1],[k*1.4,-.9],[k*.8,-1.3],[0,-.4]];return line([[x,y,0],[x,y,z]],tone('#4a6b4e'),.24)+panes([one(1),one(-1),two(1),two(-1)].map(p=>p.map(at)),on(c))+panes([one(1),one(-1)].map(p=>p.map(([u,v])=>[u*.6+Math.sign(u)*.2,v*.6+.1]).map(at)),on(d))+line([at([0,-.7]),at([0,.8])],tone('#3a3f42'),.3*s)+lines([[at([0,.8]),at([-.4,1.5])],[at([0,.8]),at([.4,1.5])]],tone('#3a3f42'),.12)};
  art+=grove([[31.4,19.6,.8],[45.6,18.6,.95],[45,35.4,1.05],[4,33,.95]],tone,'#5f9455');
  art+=wings(13,33,4.4,1.25,'#c8774c','#e2b176')+wings(37.6,28.4,4.8,1.3,'#5f86a3','#a9c5d3')+wings(22,37,3.8,1.1,'#8a6f9a','#c3aec9');
  return art+people([[17.6,20.4,'#a4574a'],[24.8,24.6,'#d9d4c8'],[32.6,23.2,'#4f7286'],[8.4,29.6,'#c79a48'],[27,30.2,'#5f7d63',1.1],[28,36.4,'#a4574a']],tone,glow)+lamps([[11,26.4],[39.6,22],[33.6,36]],tone,glow);
 }},
 // Mesa Mall: a long low hall with a glass arch over the doors, a big store at
 // each end and rows of cars in front.
 mesamall:{lot:[68,50],ground:'#85888a',scale:1.4,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5d8290'),pi=Math.PI,roof='#cfccc0';
  let art=paint(slab(0,0,68,23.4,.03),tone('#c5bda9'))+panes([shade(62,3,19,7.6,68)],shadow);
  const unit=(x,y,w,d,z)=>cube(x,y,w,d,z,1.1,'#a9aca6','#bfc1ba');
  // The hall, with a store in tan at the left and one in brick at the right.
  art+=form(cube(20,3,26,16,0,6,'#4f86a6',roof))+form(unit(24,6,3,2,6))+form(unit(39,6,3,2,6))+lines([1.6,3.2,4.8].map(z=>[[20,19.03,z],[46,19.03,z]]),tone('#6f9fba'),.16)+lines(Array.from({length:12},(_,i)=>[[21+i*2.2,19.03,.2],[21+i*2.2,19.03,6]]),tone('#6f9fba'),.16);
  art+=form(cube(3,2.6,17,18,0,7.4,'#cdb38c',roof))+form([...unit(6,6,3.4,2.4,7.4),...unit(13,9,3,2,7.4)])+form(cube(3,20.6,17.1,.3,5.4,1.2,'#a9764c'))+form(cube(8,20.6,7,1.2,0,5,'#a9764c','#c39468'))+panes([patch(front(21.83),9,.2,5,3.2)],dark);
  art+=form(cube(46,2.6,17,18,0,8,'#a9604a',roof))+form([...unit(49,6,3.4,2.4,8),...unit(57,9,3,2,8)])+lines([2.4,5.6].map(z=>[[46,20.63,z],[63.03,20.63,z],[63.03,2.6,z]]),tone('#dcc7a4'),.4)+form(cube(51,20.6,7,1.2,0,5.4,'#dcc7a4','#e9dcc2'))+panes([patch(front(21.83),52,.2,5,3.4)],dark);
  // The arch at the doors: glass bars under a round roof.
  const x=27,w=12,y=22,z=3.6,bow=(k,d,n=14)=>Array.from({length:n+1},(_,i)=>{const a=pi*i/n;return [x+w/2-k*Math.cos(a),d,z+k*.86*Math.sin(a)]});
  art+=panes([shade(39,19,3,6,68)],shadow)+form(bow(6,y).slice(1).map((p,i)=>{const q=bow(6,y)[i],m=pi*(i+.5)/14;return [[[q[0],8,q[2]],[p[0],8,p[2]],p,q],i%2?'#8fb0b8':'#9fbdc3',[-Math.cos(m),0,Math.sin(m)]]}))+form(cube(x,19,w,3,0,z,'#d9d6ca'))+panes([[...bow(5.98,y+.03)]],tone('#e6e4da'))+panes([[...bow(5.1,y+.05)]],dark)+lines([1,2,3,4,5,6].map(i=>{const a=pi*i/7;return [[x+w/2,y+.08,z],[x+w/2-5.1*Math.cos(a),y+.08,z+5.1*.86*Math.sin(a)]]}),tone('#e6e4da'),.24)+line(Array.from({length:11},(_,i)=>{const a=pi*i/10;return [x+w/2-2.6*Math.cos(a),y+.08,z+2.6*.86*Math.sin(a)]}),tone('#e6e4da'),.24)+panes(grid(front(y+.04),x+.5,.1,w-1,3,6,1,.86,.96),dark);
  // Cars in rows, islands with trees and lamps.
  const paintOf=['#d9d4c8','#a4574a','#4f7286','#6d7277','#c79a48','#8d948f'],cars=[],marks=[];
  [27,33.4,41].forEach((cy,r)=>{for(let i=0;i<21;i++){marks.push([[4.4+i*3,cy-.2,.05],[4.4+i*3,cy+3.4,.05]]);if((i*5+r*3)%7<4&&i<20&&i%7!==6)cars.push([5+i*3,cy,paintOf[(i*3+r)%6]])}});
  art+=lines(marks,tone('#c9cbc4'),.12)+panes([25.6,45.4].flatMap(x=>[27,33.4,41].map(cy=>slab(x-1.6,cy-.3,3,3.8,.05))),tone('#8aa262'))+people([[31,24,'#a4574a'],[34.6,24.6,'#d9d4c8'],[12,23.4,'#4f7286'],[55,23.6,'#c79a48'],[36.4,30.8,'#5f7d63']],tone,glow);
  for(const cy of [27,33.4,41])art+=form(cars.filter(c=>c[1]===cy).flatMap(([a,b,c])=>[...cube(a,b,1.7,3,.05,.75,c),...cube(a+.2,b+.8,1.3,1.5,.8,.5,'#2f3b40',c)]))+grove([[25.4,cy+1.4,.8],[45.2,cy+1.4,.8]],tone,'#5f9455');
  art+=lamps([[14,32],[56,32],[14,39.6],[56,39.6]],tone,glow,4.4);
  // The sign by the road.
  return art+lines([[[5,47,0],[5,47,5]],[[17.6,47,0],[17.6,47,5]]],tone('#6b7a80'),.8)+form(cube(3.6,46.4,15.4,1,4.4,4,'#a9604a','#c27d66'))+onSign('MESA MALL',4.8,47.43,5.5,1,.86,on('#f6f1e2'),.42);
 }},
 // Bananas Fun Park: go-karts, a round of mini golf, bumper boats, and the
 // hall with a giant banana on its roof.
 bananas:{lot:[56,46],ground:'#86a45e',scale:1.3,draw({form,tone,rock,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5d8290'),pi=Math.PI;
  let art=paint(slab(0,17,56,3.4,.03),tone('#cdc3ae'))+paint(slab(25,17,3.4,29,.03),tone('#cdc3ae'));
  // The track, behind a wall of tires.
  const loop=[[29,4],[36,2.6],[42,5.6],[48,2.8],[53,5.4],[52.6,12],[46,13.8],[41,10.8],[35,13.8],[29,12]],way=bend(loop,.05,6);
  art+=line([...way,way[0]],tone('#c9604a'),4.6)+line([...way,way[0]],tone('#e6e1d3'),4.1)+line([...way,way[0]],tone('#5b5f62'),3.5)+lines(way.filter((_,i)=>i%4===0).map((p,i)=>[p,way[(i*4+2)%way.length]]),tone('#c9cbc4'),.14)+panes([slab(35.4,12.2,.5,2.6,.08),slab(36.3,12.2,.5,2.6,.08)],tone('#f1efe6'));
  art+=form([[33,2.2,'#a4574a'],[44.4,4,'#4f7286'],[51.8,8.6,'#c79a48'],[43.2,11.6,'#8a6f9a'],[31,12.2,'#5f7d63']].flatMap(([x,y,c])=>[...cube(x,y,2,1.1,.12,.4,c),...cube(x+.5,y+.2,.7,.7,.52,.7,'#39424a',c)]))+form(cube(38.6,6.4,3.6,2.4,0,2.4,'#d9cba6','#a4574a'));
  // The hall in purple and tan, with the banana on top.
  art+=panes([shade(24,3,12,7,28)],shadow)+form(cube(3,3,21,12,0,6.4,'#7d6a8f','#c9c4b6'))+form(cube(3,15,21.1,.3,4.4,1.6,'#d8b45c'))+form(cube(9,15,9,1.8,0,4.6,'#d9cba6','#e9e0c8'))+panes(grid(front(16.83),9.6,.2,7.8,3.2,4,1,.86,.96),dark)+panes(grid(right(24.03),4,1.2,10,2.4,4,1,.66,.9),dark)+panes(grid(front(15.05),3.8,1,4.6,2.4,2,1,.7,.9).concat(grid(front(15.05),18.8,1,4.6,2.4,2,1,.7,.9)),dark);
  const peel=(k,d)=>Array.from({length:15},(_,i)=>{const a=pi*(1.08+.84*i/14);return [13.4+7.4*Math.cos(a),9-d,15.4+k+6.2*Math.sin(a)]});
  art+=lines([[[10,9,6.4],[10,9,9.6]],[[17,9,6.4],[17,9,9.6]]],tone('#8b979b'),.7)+line(peel(-.55,.2),tone('#a9853a'),3)+line(peel(0,0),on('#d8b248',.98),2.9)+line(peel(.55,-.1),on('#e8ca6c'),1)+line([peel(0,0)[0],[6,9,14.6]],tone('#7c6234'),1)+line([peel(0,0)[14],peel(.35,0)[14]],tone('#5e4a2a'),1.3);
  // Mini golf around a hill with a waterfall.
  const green=(pts,x,y)=>paint(pts.map(p=>[...p,.05]),tone('#e6dcc4'))+paint(pts.map(([a,b])=>[x+(a-x)*.86,y+(b-y)*.86,.07]),tone('#4f9c68'))+line([[x,y,.1],[x,y,2]],tone('#e6e4da'),.14)+panes([[[x,y,2],[x+1.2,y,1.65],[x,y,1.3]]],on('#c4553f'));
  art+=green([[3,22],[11,22],[11,25],[6,25],[6,31],[3,31]],4.6,24)+rock(heap(15.4,28.4,5.6,4.4,0,11),heap(15,27.6,3,2.1,4.4,11),['#b98a68','#a97a5a','#c39572'],{peak:[14.6,27,6.4]})+line([[15.4,28.6,5],[16.6,30.6,2.6],[17.2,32.6,.3]],tone('#a9cfd6'),1)+paint(oval(18,34,3.6,1.8,.06,18),tone('#5f8f9f'))+green([[3,34],[8,33.4],[12,36],[11.4,39.4],[4,39]],8.4,36.4)+green([[14,38],[22.6,37.6],[22.6,42.6],[17,42.6]],19.8,40)+green([[19.6,22],[23.6,22],[23.6,31],[21.4,31]],22.2,24.6);
  // A little windmill on the last hole.
  art+=form([...ring(5.4,42.2,[1.4,1.4],0,[.9,.9],3.6,'#e6dcc8',{n:8}),...ring(5.4,42.2,[1.2,1.2],3.6,[.05,.05],5,'#a4574a',{n:8})])+lines([0,1,2,3].map(i=>{const a=.5+i*pi/2;return [[5.4,43.3,3.6],[5.4+2*Math.cos(a),43.3,3.6+2*Math.sin(a)]]}),tone('#8a5a42'),.34);
  // Bumper boats.
  art+=paint(bend([[31,24],[42,22.6],[52,24.4],[53,32],[43,34.4],[31.6,32]],.05),tone('#d9cdb4'))+paint(bend([[32,24.8],[42,23.6],[51,25.2],[52,31.4],[43,33.4],[32.6,31.4]],.07),tone('#5a93a6'))+crests([[35,26.4],[46,31.4],[40,31.8],[47.6,25.6]],tone('#a9cfd6'));
  for(const [x,y,c] of [[37,27.6,'#c79a48'],[43.4,26.6,'#a4574a'],[48.4,28.6,'#5f7d63'],[41.4,30.6,'#8a6f9a']])art+=form([...ring(x,y,[1.7,1.4],.1,[1.8,1.5],.9,c,{n:14}),disc(x,y,1.8,1.5,.9,c,14)])+paint(oval(x,y,1.1,.9,.92,12),tone('#39424a'))+people([[x,y,'#d9d4c8',.5]],tone,glow);
  // Batting cages under a net.
  art+=paint(slab(33,37.4,18,6,.05),tone('#a9a48f'))+panes([[[33,37.4,4.4],[51,37.4,4.4],[51,43.4,4.4],[33,43.4,4.4]]],'#dfe6e414')+lines([33,37.5,42,46.5,51].flatMap(x=>[[[x,43.4,0],[x,43.4,4.4],[x,37.4,4.4],[x,37.4,0]]]).concat([[[33,43.4,4.4],[51,43.4,4.4]],[[33,37.4,4.4],[51,37.4,4.4]]]),tone('#aab6b8'),.22)+people([[35.4,42,'#a4574a'],[44.4,42,'#4f7286']],tone,glow);
  art+=grove([[29.4,22,.8],[54,20.6,.85],[54,36,.9],[29.8,36,.85],[24,34.6,.7]],tone,'#5f9455')+lamps([[24.4,21.4],[29,19],[24.4,44],[54,18.6]],tone,glow);
  return art+people([[14,18.6,'#4f7286'],[20,19.4,'#a4574a'],[27,24,'#d9d4c8'],[26.4,31,'#c79a48'],[9.6,33,'#8a6f9a'],[7,30.6,'#d9d4c8'],[40,18.8,'#5f7d63']],tone,glow);
 }},
 // Dinosaur Journey: a long-neck and a three-horn outside the museum, and a
 // dig where the bones come out of the rock.
 dinosaur:{lot:[54,44],ground:'#b79a70',scale:1.35,draw({form,tone,figure,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5d8290');
  let art=paint(slab(0,18.4,54,4.2,.03),tone('#d3c6ab'))+paint(bend([[20,22],[27,22],[31,29],[39,34],[37,41],[24,42],[17,33]],.03),tone('#d3c6ab'));
  // The hall: desert walls and a rust-red roof that rises over the doors.
  art+=panes([shade(39,3,13,7,54)],shadow)+form(cube(3,3,36,13,0,6.2,'#c9a67a','#b9ab93'))+lines([[[3,16.03,2.2],[39.03,16.03,2.2],[39.03,3,2.2]]],tone('#a9835c'),.3)+form([...cube(8,6,4,3,6.2,1.1,'#a9a99f'),...cube(31,6,3.4,2.6,6.2,1.1,'#a9a99f')])+panes([...grid(front(16.03),4,2.8,11,2.2,5,1,.7,.9),...grid(front(16.03),28.4,2.8,10,2.2,4,1,.7,.9),...grid(right(39.03),4.4,2.8,10,2.2,4,1,.7,.9)],dark);
  art+=form(cube(16,3,11.4,15,0,8.4,'#a9583c'))+form([[[15.4,2.4,8.6],[28,2.4,8.6],[28,19.4,11],[15.4,19.4,11]],[[28,2.4,8.6],[28,2.4,8],[28,19.4,10.3],[28,19.4,11]],[[15.4,19.4,11],[28,19.4,11],[28,19.4,10.3],[15.4,19.4,10.3]]].map((p,i)=>[p,['#b98a5e','#8a5a3e','#8a5a3e'][i],[[0,-.1,1],[1,0,0],[0,1,0]][i]]))+panes([[[16,18.02,8.4],[27.4,18.02,8.4],[27.4,18.02,10.4],[16,18.02,10.4]]],dark)+panes(grid(front(18.03),17,.2,9.4,4,4,1,.88,.96),dark)+onSign('DINO',18.6,18.06,5.2,1.25,1.1,on('#f0e2c2'),.5);
  // A long-neck eats from the tree tops.
  const long=[[0,0],[.1,2],[-.8,3.4],[-2.6,3.2],[-5,1.9],[-7.6,.9],[-5,2.7],[-2.8,4.3],[-.6,5.4],[1.6,5.7],[3.6,5.2],[5,6.6],[5.9,9],[6.5,11.4],[7,12.4],[8.4,12.2],[8.9,11.5],[7.7,11.1],[7.2,9.4],[6.6,6.6],[5.6,4],[4.9,2.6],[5,0],[3.7,0],[3.5,2.2],[1.7,2.1],[1.4,0]];
  art+=panes([[[42,28.4,.05],[49,28.4,.05],[53.6,24.6,.05],[46,24.2,.05],[37,26,.05]]],shadow)+lines([[[44,26.3,0],[44.2,26.3,2.8]],[[47.9,26.3,0],[47.9,26.3,2.8]]],tone('#7c8a5a',.72),1.4)+figure(long,42,26.6,'#8f9c68',{size:1.22,depth:1.7})+panes([[2,4.8],[3.2,4.5],[.6,4.5],[-1,4],[5.6,7],[6.3,9]].map(([u,v])=>[[-.4,0],[0,.32],[.4,0],[0,-.32]].map(([a,b])=>[42+(u+a)*1.22,28.33,(v+b)*1.22])),tone('#6b7a4a'))+line([[51.9,28.35,14.6],[51.94,28.35,14.62]],tone('#2b2f2c'),.36);
  // The dig, with ribs and a skull, under a canopy.
  art+=paint(heap(9.6,32,8,6.4,.04,14),tone('#a5805a'))+paint(heap(9.6,32,6.6,5,.05,14),tone('#c4a273'));
  const bone=on('#efe6d0');
  art+=line([[5,31,.3],[7.4,30.6,.5],[10,31,.5],[13,32.4,.3]],bone,.5)+lines([6.4,7.7,9,10.3].map((x,i)=>[[x,30.8,.5],[x+.5,32.2,1.4-i*.1],[x+.2,33.6,.1]]),bone,.32)+paint([[3.4,30.4,.3],[5.2,30,.8],[5.4,31.6,.8],[3.4,32,.3]],bone)+line([[4.5,31,.75],[4.52,31,.76]],tone('#6b5138'),.4)+people([[12.8,29.4,'#4f7286'],[6,35.4,'#c79a48'],[14.4,34.4,'#a4574a']],tone,glow)+form(cube(2,36.4,1.8,1.2,0,.9,'#8a5a42','#a9764c'));
  // The three-horn faces the visitors.
  const tri=[[0,0],[.1,1.6],[-1,2.2],[-2.8,1.4],[-4.4,.5],[-2.6,2.7],[-.6,4.1],[1.8,4.7],[3.6,4.4],[4.1,5.9],[5.1,6.1],[5.5,4.5],[6.3,4.1],[7.6,3.1],[8.2,2.2],[7.6,1.8],[6.4,1.7],[5.4,1.4],[4.7,1.7],[4.7,0],[3.4,0],[3.3,1.5],[1.5,1.4],[1.4,0]],hide='#a5705a',tx=22,ty=36.4;
  art+=panes([[[tx-1,ty+2.4,.05],[tx+9,ty+2.4,.05],[tx+14.4,ty-.4,.05],[tx+4,ty-1,.05]]],shadow)+lines([2.4,5.8].map(u=>[[tx+u,ty-.3,0],[tx+u-.1,ty-.3,2.4]]),tone(hide,.7),1.7)+figure(tri,tx,ty,hide,{size:1.38,depth:2.2});
  const h=(u,v,o=2.24)=>[tx+u*1.38,ty+o,v*1.38];
  art+=paint([h(4.3,5.7),h(5,5.85),h(5.35,4.5),h(4.6,3.2),h(3.9,4.2)],tone('#bf8a6e'))+lines([[h(5.9,4),h(7,5.2),h(8.4,5.7)],[h(7.7,3),h(8.2,3.9)]],bone,.62)+line([h(6.2,3.4),h(6.22,3.4)],tone('#2b2f2c'),.42)+line([h(7,2.1),h(8,2.3)],tone('#6f4636'),.18)+lines([[1.4,3.6],[2.4,3.9],[.4,3.2],[1.9,2.8],[3,3.2]].map(([u,v])=>[h(u,v),h(u+.3,v+.05)]),tone('#8a5a48'),.4);
  art+=grove([[45,4,.95],[50.4,8,1],[51,20,.9],[3,24.6,.8],[51.6,36,.95],[49.6,40.6,.85],[2.8,41,.8]],tone,'#7c9458')+form([[43,36,1.6],[12,41,1.1],[40.4,40.6,1]].flatMap(([x,y,s])=>prism([[x,y],[x+1.6*s,y-.4*s],[x+2.2*s,y+.6*s],[x+.8*s,y+1.4*s],[x-.3*s,y+.8*s]],0,1.2*s,'#a9724f','#c39068')));
  return art+people([[22,24,'#d9d4c8'],[24.6,25.4,'#4f7286'],[17,28,'#8a6f9a'],[36,38.6,'#c79a48'],[35.6,40.4,'#a4574a'],[38.4,36,'#5f7d63'],[34,23.4,'#c79a48']],tone,glow)+lamps([[14,23.4],[31.4,23.4],[45,22.8]],tone,glow);
 }},
 // The vineyards of Palisade: rows of vines and peach trees below the Book
 // Cliffs, with a tasting room and its terrace.
 vineyards:{lot:[62,50],ground:'#a3a269',scale:1.45,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#5d7a80');
  // The cliffs: gray slopes cut by gullies under a pale edge of rock.
  const slope=['#a99a80','#958671','#b3a48a','#9c8d76'],base=Array.from({length:17},(_,i)=>[i*3.875+[0,.7,-.5,.9,-.2,.6,-.9,.3,-.6,.8,0,-.8,.5,-.3,.9,-.5,0][i],[6.2,9.2,7,8.4,6.4,9.6,7.4,8.2,6.2,9,7.6,9.4,6.6,8.8,7,9.3,7][i],0]),crest=i=>[9.4,10.4,11.6,12.6,13,12.4,11.4,10.2,9.6,9.8,10.8,12,13.6,14.4,14,12.4,10.8][i],top=base.map(([x],i)=>[x,2.4+(i%2)*.7,crest(i)]);
  let art=form(base.slice(1).map((b,i)=>[[base[i],b,top[i+1],top[i]],slope[(i*3)%4],[(i%2?1:-1)*.5,1,.5]]))+form(top.slice(1).map((b,i)=>[[top[i],b,[b[0],b[1]-.2,b[2]+1.8],[top[i][0],top[i][1]-.2,top[i][2]+1.8]],i%2?'#cdb890':'#bfa980',[0,1,.1]]))+form(top.slice(1).map((b,i)=>[[[top[i][0],top[i][1]-.2,top[i][2]+1.8],[b[0],b[1]-.2,b[2]+1.8],[b[0],0,b[2]+1.6],[top[i][0],0,top[i][2]+1.6]],'#c9b68f',up]))+form([[[base[16],top[16],[62,2.9,12.6],[62,0,12.4],[62,0,0]],'#8d7f6a',[1,0,0]]]);
  // Peach trees in rows, full of fruit.
  art+=paint(slab(1,11.4,27,13.6,.03),tone('#8f9a5a'));
  const peach=[];for(let r=0;r<4;r++)for(let i=0;i<6;i++)peach.push([3.4+i*4.4+(r%2)*.8,13+r*3.4,.82]);
  art+=grove(peach,tone,'#6f9450')+lines(peach.flatMap(([x,y])=>[[-.5,.2],[.35,-.3],[.6,.45],[-.1,.75]].map(([u,v])=>{const p=[x+u*1.27*.8473+.1,y-u*1.27*.5312+.1,2.05+v*1.27/.7648];return [p,[p[0]+.02,p[1],p[2]]]})),on('#dc9458'),.42);
  // Vines on their wires: posts, leaves and grapes, one row behind the other.
  art+=paint(slab(30.4,10.6,30.6,37.4,.03),tone('#b99c6c'));
  const vines=(x0,x1,y)=>panes([[[x0,y,.05],[x1,y,.05],[x1+.8,y-.7,.05],[x0+.8,y-.7,.05]]],shadow)+lines([[[x0,y,1.75],[x1,y,1.75]]],tone('#4f7a42'),1.15)+lines([[[x0+.1,y-.05,2.15],[x1-.1,y-.05,2.15]]],tone('#739c54'),.7)+lines(Array.from({length:Math.floor((x1-x0)/1.5)},(_,i)=>[[x0+.8+i*1.5,y+.1,1.2],[x0+.82+i*1.5,y+.1,1]]),tone('#6b4a72',glow?1.4:1),.46)+lines(Array.from({length:Math.floor((x1-x0)/4)+1},(_,i)=>[[x0+i*(x1-x0)/Math.floor((x1-x0)/4),y,0],[x0+i*(x1-x0)/Math.floor((x1-x0)/4),y,2.7]]),tone('#8a6a4a'),.22);
  for(let i=0;i<13;i++)art+=vines(32,59.6,12.4+i*2.8);
  art+=people([[45,34.6,'#d9d4c8'],[38.4,46.8,'#a4574a']],tone,glow);
  art+=grove([[2.6,28.6,.95],[25.6,30,.85]],tone,'#6f8f55');
  // The tasting room, with a tiled roof and a low tower.
  art+=panes([shade(22,28,9,5,30)],shadow)+form(cube(5,28,17,9,0,4.4,'#e2d3b4'))+panes([...[6,8.8,17,19.6].map(x=>arch(front(37.03),x,.7,1.7,2.9)),...[29.2,31.8,34.2].map(y=>arch(right(22.03),y,.7,1.5,2.9))],dark)+form(pitched(flat,4.2,37.8,18.6,10.6,4.4,3.4,'#b5674a','#b5674a',{hip:4.4}))+lines([1,2,3].map(i=>[[4.2+i*.9,37.8-i*1.1,4.4+i*.72],[22.8-i*.9,37.8-i*1.1,4.4+i*.72]]),tone('#9c5439'),.18);
  art+=form(cube(11.4,34.4,4.6,4.4,0,9.4,'#e9dcc0'))+form(pitched(flat,10.8,39.4,5.8,5.6,9.4,2.6,'#b5674a','#b5674a',{hip:2.6}))+panes([arch(front(38.83),12.5,.05,2.4,3.6)],glow?'#ffdc98':tone('#7a5238'))+panes([arch(front(38.83),12.9,6,1.6,2.2)],dark);
  // The terrace, with tables, umbrellas and barrels.
  art+=paint(slab(3,39.6,24,8,.04),tone('#cdb999'))+lines(Array.from({length:7},(_,i)=>[[3.2+i*4,39.7,.05],[3.2+i*4,47.5,.05]]),tone('#b9a482'),.14);
  for(const [x,y,c] of [[8,42.4,'#a4574a'],[15.4,42,'#e6dcc4'],[22.4,42.6,'#a4574a'],[11.6,45.6,'#e6dcc4'],[19.4,45.8,'#a4574a']])art+=form([disc(x,y,1,.8,1,'#8a6a4a',10)])+people([[x-1.5,y+.2,'#4f7286'],[x+1.5,y+.1,'#d9d4c8']],tone,glow)+line([[x,y,0],[x,y,3.6]],tone('#8a6a4a'),.2)+form(ring(x,y,[1.9,1.9],2.9,[.05,.05],4,c,{n:8}));
  const barrel=(x,y,z=0)=>form([...ring(x,y,[.6,.6],z,[.76,.76],z+.7,'#9c6a44',{n:9}),...ring(x,y,[.76,.76],z+.7,[.6,.6],z+1.4,'#9c6a44',{n:9}),disc(x,y,.6,.6,z+1.4,'#c39468',9)]);
  art+=barrel(24.2,38.4)+barrel(25.8,38.6)+barrel(25,39.6);
  if(glow)art+=lines([[[5,40.4,4],[12,40.4,3.4],[19,40.4,3.4],[26,40.4,4]]].flatMap(l=>l.slice(1).flatMap((b,i)=>[.2,.4,.6,.8,1].map(t=>{const a=l[i],p=[0,1,2].map(m=>a[m]+(b[m]-a[m])*t);return [p,[p[0]+.02,p[1],p[2]]]}))),'#ffe9b0',.36);
  return art+grove([[28,47.6,.8]],tone,'#6f8f55')+people([[13,40.4,'#5f7d63'],[17.6,40.2,'#c79a48']],tone,glow);
 }},
 // Cross Orchards: the barn and packing shed of an old fruit farm, its water
 // tower, a narrow-gauge train and rows of apple trees.
 orchards:{lot:[52,42],ground:'#9aa463',scale:1.25,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4a4038'),pi=Math.PI;
  let art=paint(slab(0,17.6,52,3.6,.03),tone('#c4ab80'))+paint(slab(17.4,1,3.4,30,.03),tone('#c4ab80'));
  // Apple trees in a square.
  const apples=[];for(let r=0;r<4;r++)for(let i=0;i<6;i++)apples.push([24.4+i*4.8,3+r*3.8,.88]);
  art+=paint(slab(22,1,28.6,15.6,.03),tone('#87985a'))+grove(apples,tone,'#5f9450')+lines(apples.flatMap(([x,y])=>[[-.5,.2],[.35,-.3],[.6,.45],[-.1,.75]].map(([u,v])=>{const p=[x+u*1.36*.8473+.1,y-u*1.36*.5312+.1,2.2+v*1.36/.7648];return [p,[p[0]+.02,p[1],p[2]]]})),on('#b8503f'),.4);
  // The barn: board walls, a tall roof and wide doors with braces.
  art+=panes([shade(16,3,13,9,24)],shadow)+form(cube(3,3,13,13,0,6.4,'#e0cfa6'))+lines(Array.from({length:12},(_,i)=>[[4+i*1.05,16.03,.1],[4+i*1.05,16.03,6.4]]),tone('#c9b68c'),.12)+panes([...[4.2,7,9.8,12.6].map(y=>patch(right(16.03),y,2.6,1.4,1.7))],dark)+form(pitched(flat,2.4,16.7,14.2,14.2,6.4,5.6,'#8f4a36','#e0cfa6',{across:true}))+panes([patch(front(16.05),6.6,.1,5.8,4.6)],tone('#8f4a36'))+lines([[[6.6,16.08,.1],[9.5,16.08,4.7],[9.5,16.08,.1],[6.6,16.08,4.7]],[[12.4,16.08,.1],[9.5,16.08,4.7]],[[9.5,16.08,.1],[12.4,16.08,4.7]],[[6.6,16.08,.1],[6.6,16.08,4.7],[12.4,16.08,4.7],[12.4,16.08,.1]]],tone('#efe4c8'),.24)+panes([patch(front(16.72),8.6,7.4,1.8,1.9)],dark);
  art+=panes([[[25,27,.05],[30,24.8,.05],[30,22.4,.05],[25,24.4,.05]]],shadow)+people([[27.6,21,'#c79a48']],tone,glow);
  // The packing shed, open at the front, with crates of fruit.
  art+=panes([shade(46,24,7,4,52)],shadow)+form(cube(30,23.4,16,1,0,4,'#c9a673'))+form(cube(30,24.4,16,6,0,.7,'#a9885a','#b9966a'))+form([...cube(32,26,2,1.6,.7,1.1,'#b98a54','#b8503f'),...cube(34.4,26.4,2,1.6,.7,1.1,'#b98a54','#dc9458'),...cube(40,26,2,1.6,.7,1.1,'#b98a54','#b8503f'),...cube(40,26,2,1.6,1.8,1.1,'#b98a54','#dc9458'),...cube(42.6,26.6,2,1.6,.7,1.1,'#b98a54','#b8503f')])+people([[37.8,28,'#4f7286',.7]],tone,glow)+lines([30.3,35.4,40.6,45.7].map(x=>[[x,30.2,.7],[x,30.2,4.2]]),tone('#8a6a4a'),.36)+form(pitched(flat,29.4,31,17.2,8,4.2,2.2,'#8f4a36','#c9a673'))+form(cube(33,30.96,10,.2,3.5,1.1,'#e6d9b8'))+onSign('ORCHARDS',33.7,31.2,3.7,.8,.34,on('#8f3a30'),.24);
  // The water tower.
  const wx=24,wy=25.4;
  art+=lines([[-1.7,-1.5],[1.7,-1.5],[-1.7,1.5],[1.7,1.5]].map(([a,b])=>[[wx+a,wy+b,0],[wx+a*.8,wy+b*.8,7]]).concat([[[wx-1.6,wy+1.4,1],[wx+1.4,wy+1.3,6]],[[wx+1.6,wy+1.4,1],[wx-1.4,wy+1.3,6]]]),tone('#8a6a4a'),.36)+form([...ring(wx,wy,[2.4,2.4],7,[2.4,2.4],11,'#a9805a',{n:14}),...ring(wx,wy,[2.7,2.7],11,[.05,.05],13,'#8f4a36',{n:14})])+lines([8,9.8].map(z=>Array.from({length:9},(_,i)=>{const a=-.5+i*pi*.95/8;return [wx+2.43*Math.cos(a),wy+2.43*Math.sin(a),z]})),tone('#5e4a38'),.2);
  // The little train on its track.
  art+=grove([[2.6,30.6,1]],tone,'#6f9450');
  art+=paint(slab(0,34.4,52,3.6,.03),tone('#a8977c'))+lines(Array.from({length:27},(_,i)=>[[.8+i*1.95,34.8,.05],[.8+i*1.95,37.6,.05]]),tone('#7a6248'),.42)+lines([[[0,35.5,.12],[52,35.5,.12]],[[0,36.9,.12],[52,36.9,.12]]],tone('#9aa3a4'),.2);
  const wheels=(x,n,gap,r=.55)=>panes(Array.from({length:n},(_,i)=>Array.from({length:12},(_,k)=>[x+i*gap+r*Math.cos(k*pi/6),37.02,.12+r+r*Math.sin(k*pi/6)])),tone('#2f3436'));
  art+=form(cube(6,35,9.6,2,.8,3.4,'#a4473a','#5e4a42'))+form(cube(9,35.2,3,1.6,4.2,1.2,'#a4473a','#5e4a42'))+panes(grid(front(37.03),6.6,2,8.4,1.4,4,1,.5,.9),dark)+wheels(7.4,2,1.4)+wheels(12.6,2,1.4);
  art+=form(cube(17,35,8,2,.8,1.2,'#6b5138','#4a3a2c'))+form(Array.from({length:3},(_,i)=>cube(17.5+i*2.5,35.3,2,1.4,2,.8,'#b98a54',i%2?'#dc9458':'#b8503f')).flat())+wheels(18.2,2,1.4)+wheels(22.4,2,1.4);
  art+=form(cube(26.4,35,4,2,.8,3.6,'#39454a','#5e4a42'))+panes([patch(front(37.03),27.2,2.4,1.6,1.4)],dark)+line([[31,36,2.3],[36.6,36,2.3]],tone('#39454a'),2)+line([[31,36,2.8],[36.4,36,2.8]],tone('#5a686d'),.5)+form([...ring(35.6,36,[.36,.36],3.2,[.36,.36],4.8,'#39454a',{n:8}),...ring(35.6,36,[.36,.36],4.8,[.8,.8],5.6,'#39454a',{n:8}),...ring(32.8,36,[.5,.5],3.1,[.4,.4],4,'#c79a48',{n:8})])+form(cube(30.4,35.2,6.4,1.6,.7,.7,'#4a565b'))+wheels(28,1,0,.6)+wheels(31.8,3,1.7,.75)+paint([[37,37,.9],[38.8,36.6,.15],[37,37,.15]],tone('#a4473a'))+(glow?panes([[[37,36,2.6],[42,37.4,.1],[42,34.6,.1]]],'#ffe0a02e'):'')+lines([[[37.2,36,2.5],[37.22,36,2.5]]],on('#e9dcc0'),.6);
  // A tractor, a hay wagon and the split-rail fence.
  art+=form([...cube(4.4,24.4,3.4,1.5,.9,1.1,'#4f7a52'),...cube(4.2,24.2,1.4,1.9,.9,1.6,'#4f7a52')])+panes([[5,1],[7.6,.62]].map(([x,r])=>Array.from({length:14},(_,k)=>[x+r*Math.cos(k*pi/7),26.2,r+r*Math.sin(k*pi/7)])),tone('#2f3436'))+panes([[5,.45],[7.6,.3]].map(([x,r])=>Array.from({length:10},(_,k)=>[x+r*Math.cos(k*pi/5),26.23,(r<.4?.62:1)+r*Math.sin(k*pi/5)])),tone('#c79a48'))+line([[7,25,2],[7,25,3.2]],tone('#39454a'),.2);
  art+=form([...cube(9.6,24.2,5.4,2.6,.9,.4,'#8a6a4a'),...cube(10,24.4,4.6,2.2,1.3,1.4,'#d3b05e')])+panes([10.8,13.8].map(x=>Array.from({length:14},(_,k)=>[x+.8*Math.cos(k*pi/7),26.84,.8+.8*Math.sin(k*pi/7)])),tone('#7a5238'));
  art+=lines([.9,1.7].map(z=>[[.8,40.8,z],[34,40.8,z]]),tone('#a98a66'),.3)+lines(Array.from({length:10},(_,i)=>[[.8+i*3.69,40.8,0],[.8+i*3.69,40.8,2.1]]),tone('#8a6a4a'),.4);
  return art+grove([[49.4,23,1],[49.6,31.6,.95],[45,40,.9]],tone,'#6f9450')+people([[14,19,'#d9d4c8'],[18.6,22.6,'#a4574a'],[38.6,33,'#4f7286'],[41,33.4,'#d9d4c8'],[17,30.6,'#5f7d63'],[21,31.4,'#8a6f9a']],tone,glow);
 }},
};
});
