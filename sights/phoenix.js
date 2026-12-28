// The places of Phoenix.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word,beasts,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// The part of a round wall that can be seen.
const drum=(x,y,r,z,h,color,{n=16,from=-.6,to=2.6}={})=>ring(x,y,[r,r],z,[r,r],z+h,color,{n,from,to});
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
// What grows in the desert: tall saguaros with their arms, low plants and the
// palms along the streets. Shadows of a group lie under all of it.
const along=(list,reach,width)=>lines(list.map(([x,y,s=1,z=0])=>[[x,y,z+.02],[x+reach*s,y-reach*.4*s,z+.02]]),shadow,width);
const saguaro=(x,y,s,z,k,tone)=>{
 const at=flatly(x,y,z,s),arms=[[[-.95,1.9,3.5],[.9,2.5,4]],[[.95,1.7,3.3]],[[-.9,2.3,3.9]],[[-.92,1.5,2.4],[.9,1.9,2.9]]][k%4],tall=5.2-(k%3)*.55;
 const draw=(c,w,o)=>lines([[[o,.1],[o,tall]],...arms.map(([u,a,b])=>[[o,a],[u+o,a+.12],[u+o,b]])].map(l=>l.map(at)),tone(c),+(w*s).toFixed(2));
 return line([[0,.1],[0,tall]].map(at),tone('#4b6b48'),+(1.02*s).toFixed(2))+draw('#4b6b48',.72,0)+line([[-.14,.1],[-.14,tall]].map(at),tone('#6f9464'),+(.6*s).toFixed(2))+draw('#6f9464',.36,-.1)+lines([[[-.2,.3],[-.2,tall-.1]],[[.18,.3],[.18,tall-.2]]].map(l=>l.map(at)),tone('#5a7d54'),+(.12*s).toFixed(2))};
const plants={
 agave:(x,y,s,z,k,tone)=>{const at=flatly(x,y,z,s);return [[-1.2,.75],[1.2,.75],[-.75,1.25],[.75,1.25],[0,1.5],[-1.25,.25],[1.25,.25]].map(([a,b],i)=>paint([[-.18,.05],[a,b],[.18,.05]].map(at),tone(i%2?'#7c9a86':'#92ad97'))).join('')},
 barrel:(x,y,s,z,k,tone)=>line([[x,y,z+.42*s],[x,y,z+.7*s]],tone('#5b7c4d'),1.05*s)+line([[x-.08,y,z+.6*s],[x-.08,y,z+.75*s]],tone('#7d9b60'),.62*s)+line([[x,y,z+1.25*s],[x+.02,y,z+1.25*s]],tone('#c9803f'),.34*s),
 pear:(x,y,s,z,k,tone)=>{const at=flatly(x,y,z,s);return [[-.45,.4,.5],[.5,.45,.48],[0,.85,.5],[-.75,1.05,.4],[.75,1.1,.4],[.1,1.55,.38]].map(([u,v,r],i)=>paint(Array.from({length:8},(_,j)=>[u+r*.85*Math.cos(j*Math.PI/4),v+r*Math.sin(j*Math.PI/4)]).map(at),tone(i%2?'#6f9566':'#82a676'))).join('')+line([at([.12,1.95]),at([.13,1.95])],tone('#c0607a'),.26*s)},
 brush:(x,y,s,z,k,tone)=>{const at=flatly(x,y,z,s);return paint([[-1,0],[-.85,.6],[-.2,.95],[.55,.8],[1,.25],[.8,-.1]].map(at),tone('#8a9563'))+paint([[-1,0],[-.85,.6],[-.2,.95],[.2,.5],[-.4,.2]].map(at),tone('#a3ab78'))}};
const garden=(list,tone)=>along(list.filter(p=>!p[4]),1.9,.7)+along(list.filter(p=>p[4]),.9,.8)+inOrder(list).map(([x,y,s=1,z=0,kind],i)=>(plants[kind]||saguaro)(x,y,s,z,i,tone)).join('');
// A tall palm with a round crown of leaves, and the green-barked palo verde.
const palms=(list,tone)=>along(list,2.6,.5)+inOrder(list).map(([x,y,s=1],i)=>{
 const h=8.2-(i%3)*.9,at=flatly(x,y,h*s,1.75*s),leaf=(a,r,c)=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return paint([[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at),tone(c))};
 return line([[x,y,0],[x,y,h*s]],tone('#8b7358'),.42*s)+line([[x-.08,y,0],[x-.08,y,h*s]],tone('#a68c6d'),.16*s)+line([[x,y,(h-1.1)*s],[x,y,(h-.2)*s]],tone('#a58a5c'),.85*s)+[-.5,.1,.7,1.3,1.9,2.5,3.1,3.7,4.3,5.1].map((a,i)=>leaf(a,1,i%2?'#4f7d47':'#3f6b41')).join('')+[.4,1.05,1.7,2.35,2.9].map(a=>leaf(a,.72,'#6d9855')).join('')}).join('');
const paloverde=(list,tone)=>panes(list.map(([x,y,s=1])=>oval(x+.9*s,y-.3*s,1.7*s,1.2*s,.02,9)),shadow)+inOrder(list).map(([x,y,s=1])=>{
 const at=flatly(x,y,0,s);return lines([[[0,0],[-.1,.9],[-.95,2.1]],[[-.1,.8],[.3,2.3]],[[0,.7],[1,1.9]]].map(l=>l.map(at)),tone('#7f8f4b'),.24*s)+[[-.9,2.35,.95],[1,2.2,.9],[.1,2.9,1.15],[-.1,2,.8]].map(([u,v,r],i)=>paint(Array.from({length:9},(_,j)=>{const q=r*(j%2?.86:1.04);return [u+q*1.15*Math.cos(j*.698),v+q*.8*Math.sin(j*.698)]}).map(at),tone(['#8fa255','#7c9049','#a2b364','#90a356'][i]))).join('')}).join('');
return {
 // Sky Harbor: a long terminal with two piers full of planes, the train on its
 // high track, the flared control tower and a runway in front.
 skyharbor:{lot:[66,46],ground:'#a8987c',scale:1.55,draw({form,tone,glow,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),lit=glow?1.2:1,dark=glow?'#ffd98a':glass,sand='#d3bd99',sandDark='#b89c76',concrete='#bdb5a4',asphalt='#5d6165',rust='#a9623f',mark=tone('#e6e5dc',glow?1.4:1),yellow=tone('#c9a84e',glow?1.4:1);
  const turned=(x,y,a,s,up=0)=>{const c=Math.cos(a),n=Math.sin(a);return (u,v,z=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z*s+up]};
  // Streets behind the terminal, the apron, a taxiway and the runway.
  let art=paint(slab(0,3.4,66,4.4),tone('#6b6e70'))+lines(Array.from({length:15},(_,i)=>[[1.6+i*4.2,5.6,.03],[3.4+i*4.2,5.6,.03]]),mark,.16)+paint(slab(0,20,66,12.4),tone(concrete))+lines([...Array.from({length:13},(_,i)=>[[2+i*5.2,20,.03],[2+i*5.2,32.4,.03]]),[[0,26,.03],[66,26,.03]]],tone('#aaa290'),.1);
  art+=paint(slab(0,32.4,66,3),tone('#898c8c'))+paint(slab(0,37.2,66,7.6),tone(asphalt))+panes([[[8,35.4,.02],[13,35.4,.02],[15.4,37.2,.02],[5.6,37.2,.02]],[[52,35.4,.02],[57,35.4,.02],[59.4,37.2,.02],[49.6,37.2,.02]]],tone('#898c8c'));
  art+=lines([[[0,33.9,.04],[66,33.9,.04]],[[10.5,33.9,.04],[10.5,37,.04]],[[54.5,33.9,.04],[54.5,37,.04]]],yellow,.2)+lines([[[0,37.6,.04],[66,37.6,.04]],[[0,44.4,.04],[66,44.4,.04]]],mark,.17)+panes([...Array.from({length:8},(_,i)=>slab(11+i*7,40.8,3.4,.42,.04)),...Array.from({length:8},(_,i)=>slab(1.2,38+i*.78,5.4,.4,.04))],mark)+
   lines([36.7,45.4].flatMap(y=>Array.from({length:13},(_,i)=>[[2+i*5.2,y,.15],[2.01+i*5.2,y,.15]])),glow?'#fff0c2':tone('#e9ebe4'),glow?.42:.3);
  art+=palms([[4,1.8,.72],[13,1.6,.7],[31,1.6,.7],[40,1.8,.72],[58,1.6,.7],[63.4,2,.66]],tone);
  // The train on its track, over the street and past the roofs.
  const rail=6.6;
  art+=form([18,28,38,48,58].flatMap(x=>cube(x,9.2,1,1.2,0,rail-.5,'#c9c2b0')))+form(cube(10.4,8.8,53.6,2,rail-.5,.7,'#d8d2c2','#a7a294'));
  for(let i=0;i<3;i++){const x=33.4+i*5.7;art+=form(cube(x,9,5.4,1.6,rail+.3,1.9,'#e4e2da','#c9ccc9'))+panes(grid(front(10.62),x+.2,rail+.95,5,.95,5,1,.8,1),dark)+line([[x+.1,10.63,rail+.62],[x+5.3,10.63,rail+.62]],tone('#3f6f86',lit),.26)}
  // The control tower: a square shaft that opens into rust-colored panels.
  const tx=8.4,ty=13.6,eight=(r,z,R,h,c)=>ring(tx,ty,[r,r],z,[R,R],z+h,c,{n:8,from:Math.PI/8,to:Math.PI/8+2*Math.PI}),spoke=(i,r,z)=>{const a=Math.PI/8+i*Math.PI/4;return [tx+r*Math.cos(a),ty+r*Math.sin(a),z]};
  art+=panes([shade(tx+1.7,ty-1.7,3.4,14)],shadow)+form(cube(3.4,11.2,10,7,0,3,'#8e5a48','#b7ab97'))+panes(grid(front(18.23),3.8,.7,9.2,1.5,6,1,.7,1),dark)+form(cube(tx-1.7,ty-1.7,3.4,3.4,3,10.6,sand))+lines([[[tx-.6,ty+1.72,3.1],[tx-.6,ty+1.72,13.6]],[[tx+.6,ty+1.72,3.1],[tx+.6,ty+1.72,13.6]],[[tx+1.72,ty-.6,3.1],[tx+1.72,ty-.6,13.6]],[[tx+1.72,ty+.6,3.1],[tx+1.72,ty+.6,13.6]]],tone(sandDark),.16);
  art+=form(eight(1.9,13.2,3.1,5,i=>i%2?rust:'#e0d8c6'))+lines([14.6,16.1].map(z=>{const r=1.9+(z-13.2)*.24;return [7,0,1,2,3].map(i=>spoke(i,r+.03,z))}),glow?'#ffdf9a':tone('#3c4a50'),.42)+form(eight(3.2,18.2,3.2,.5,'#e8e3d6'))+form([[Array.from({length:8},(_,i)=>spoke(i,3.2,18.7)),'#b7b4a8',up]])+form(eight(2.2,18.7,2.6,1.9,glow?'!#ffdf9a':'#6fa1ad'))+lines([7,0,1,2].map(i=>[spoke(i,2.2,18.7),spoke(i,2.6,20.6)]),tone('#48545a'),.16)+
   form([...eight(2.9,20.6,2.9,.5,'#e8e3d6'),[Array.from({length:8},(_,i)=>spoke(i,2.9,21.1)),'#c9ccc9',up]])+line([[tx,ty,21.1],[tx,ty,24]],tone('#c3cac8'),.16)+line([[tx,ty,24.1],[tx,ty,24.15]],on('#c9584a'),.5);
  // The terminal: bands of glass between sand-colored floors, cars on its roof.
  const x0=16,x1=62;
  art+=panes([shade(x1,12.4,7.6,6,66)],shadow)+form(cube(x0,12.4,x1-x0,7.6,0,5.6,sand,'#a39f93'))+panes([...grid(front(20.03),x0+.6,3.3,x1-x0-1.2,1.2,23,1,.86,1),...grid(right(x1+.03),12.8,3.3,6.8,1.2,4,1,.84,1)],dark)+panes([...grid(front(20.03),x0+.6,.3,x1-x0-1.2,1.9,23,1,.8,1),...grid(right(x1+.03),12.8,.3,6.8,1.9,4,1,.8,1)],glow?'#e9c27a':tone('#51676d'))+form([...cube(x0-.3,20,x1-x0+.6,.6,2.5,.5,rust),...cube(x1,12.2,.6,8.4,2.5,.5,rust)])+
   form([...cube(x0,19.7,x1-x0,.3,5.6,.6,sandDark),...cube(x1-.3,12.4,.3,7.3,5.6,.6,sandDark)]);
  for(const [i,c] of ['#a4574a','#d9d4c8','#4f7286','#c79a48','#5f7d63','#d9d4c8','#6d7277'].entries()){const x=19+i*6;art+=form([...cube(x,14.6,3,1.6,5.62,.6,c),...cube(x+.6,14.75,1.6,1.3,6.22,.45,'#2f3b40',c)])}
  art+=form(cube(30.4,20,14.4,.9,5.2,1.7,'#2f4a57'))+onSign('SKY HARBOR',31.1,20.93,5.56,.89,.48,on('#f4ead0'),.2);
  // An airliner with its nose along its heading, two engines under its wings.
  const plane=(x,y,a,c,s=1,z0=0)=>{const p=turned(x,y,a,s,z0),back=Math.sin(a)*.53<Math.cos(a)*.85?1:-1,wing=k=>[p(1.5,k*.5,.95),p(-1.7,k*5.1,1.35),p(-2.6,k*5.1,1.35),p(-1,k*.5,.95)],jet=k=>line([p(.9,k*1.9,.72),p(-.35,k*1.9,.76)],tone('#a5abab',lit),.8*s)+line([p(1,k*1.9,.72),p(1.08,k*1.9,.72)],tone('#39434a'),.62*s);
   const under=q=>q.map(([u,v])=>[u+.7+z0*.45,v-.3-z0*.18,.05]),tail=k=>[p(-4.3,k*.2,1.75),p(-5.3,k*1.9,1.95),p(-5.8,k*1.9,1.95),p(-5.3,k*.2,1.75)];
   return panes([under([p(1.5,0),p(-1.7,5.1),p(-2.6,5.1),p(-1.1,0),p(-2.6,-5.1),p(-1.7,-5.1)]),under([p(5.5,0),p(4.5,.6),p(-5,.4),p(-5,-.4),p(4.5,-.6)])],shadow)+(z0?'':lines([[4,0],[-.7,.9],[-.7,-.9]].map(([u,v])=>[p(u,v,.28),p(u+.01,v,.28)]),tone('#2f363a'),.55*s))+
    jet(-back)+panes([wing(-back),wing(back)],tone('#ccd0cd',lit))+jet(back)+panes([tail(-back)],tone('#ccd0cd',lit))+[[-5.6,1.86,.45],[-5.1,1.78,.66],[-4.6,1.7,.86],[-4.1,1.62,1.05],[-3.6,1.55,1.22],[-3,1.48,1.36],[4.7,1.3,.9],[4.4,1.36,1.12],[4,1.42,1.3]].map(([u,z,w])=>line([p(u,0,z),p(Math.min(4.8,u+.5),0,z)],tone('#f1eee4',lit),w*s)).join('')+line([p(-2.6,0,1.46),p(3.7,0,1.45)],tone('#f1eee4',lit),1.44*s)+line([p(-4.4,0,1.18),p(4.8,0,.98)],tone(c,lit),.24*s)+
    line([p(-3.5,back*.1,1.72),p(3.7,back*.1,1.68)],glow?'#ffe2a0':tone('#3c5560'),.2*s,)+panes([[p(4.2,.42,1.95),p(5,.3,1.6),p(5,-.3,1.6),p(4.2,-.42,1.95)]],glow?'#ffe2a0':tone('#35505a'))+panes([[p(-3.7,0,1.9),p(-5.1,0,4.1),p(-6,0,4.1),p(-5.5,0,1.8)]],tone(c,lit))+panes([tail(back)],tone('#dcddd6',lit))};
  // Two piers with planes at the gates.
  const pier=x=>panes([shade(x+4.4,20.6,10,3.4)],shadow)+form(cube(x,20,4.4,11,.9,2.8,sand,'#cbc3b2'))+panes([...grid(right(x+4.43),20.9,1.9,9.8,1.1,8,1,.84,1),...grid(front(31.03),x+.4,1.9,3.6,1.1,3,1,.84,1)],dark)+form(cube(x+1.2,20.4,2,10,3.7,.45,'#8b9a9c','#a9b5b5')),bridge=(x,y,w)=>form(cube(x,y,w,1,1.2,1.2,'#8f9a9b','#aab3b2'));
  const pi=Math.PI;
  art+=plane(12.6,26,0,'#8a3f4a',.95)+pier(20)+bridge(24.4,24,2.4)+plane(30.4,27,pi,'#c07a3e',.86)+plane(40.4,25.6,0,'#4a7186',.86)+pier(46.4)+bridge(50.8,24,2.4)+plane(58.4,27,pi,'#5a6fa0',.95);
  // Carts with bags, a truck with fuel and a plane that lifts off.
  art+=form([...cube(29,30.2,2,1,.3,.8,'#d9d4c8','#e6e1d4'),...cube(31.6,30.2,1.6,1,.3,.7,'#7d8a8c'),...cube(33.6,30.2,1.6,1,.3,.7,'#7d8a8c'),...cube(3,29.8,3.4,1.3,.3,1.2,'#e0dccf'),...cube(6.4,29.8,1.2,1.3,.3,1,'#a4574a')]);
  return art+plane(36,41,0,'#a9623f',1.12,2.2);
 }},
 // Chase Field: brick and green steel under an arched roof that stands open
 // over the diamond.
 chasefield:{lot:[56,48],ground:'#8f8778',scale:1.55,flood:true,beams:[[10,4.6,10.2],[44,4.6,10.2]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3d5560'):tone('#6fa0ac'),brick='#a25a45',brickDark='#87493a',green='#7fa796',greenDark='#4c7a6a',steel='#34564c',cream='#dcd8ca',seat=i=>i%2?'#35564f':'#3f635a';
  const x0=5,x1=49,y0=4,y1=42,eave=7.6,rise=4.4,cut=[12.4,35],n=18,arc=(x,k=0)=>eave+k+rise*Math.sin(Math.PI*(x-x0)/(x1-x0))**.8,span=i=>x0+(x1-x0)*i/n;
  // The plaza, trees and streets around it.
  let art=paint(slab(0,45.4,56,2.4),tone('#66696c'))+paint(slab(1.4,42,53,3.4),tone('#a78f7c'))+panes([shade(x1,y0,y1-y0,8,55.6)],shadow);
  // Inside: the far wall, the stands around the field and the diamond.
  const fy=22.6,hx=13.6;
  art+=form([[[[x0,y0,0],[x1,y0,0],[x1,y0,eave],[x0,y0,eave]],'#2f4740',[0,1,0]],[[[x0,y0,0],[x0,y1,0],[x0,y1,eave],[x0,y0,eave]],'#3a544c',[1,0,0]]])+paint(slab(x0,y0,x1-x0,y1-y0,.03),tone('#5b625f'));
  const field=[[11.4,fy-3.4],[14,fy-6],[36,fy-10.6],[42,fy-8.4],[45.6,fy],[42,fy+8.4],[36,fy+10.6],[14,fy+6],[11.4,fy+3.4]],flatten=(list,z,c)=>paint(list.map(([x,y])=>[x,y,z]),c),inner=k=>field.map(([x,y])=>[28+(x-28)*k,fy+(y-fy)*k]);
  art+=flatten(field,.06,tone('#a8694c',turf))+flatten(inner(.94),.08,tone('#4a9455',turf));
  for(let i=0;i<9;i++)if(i%2)art+=paint([[20.6+i*2.6,fy-9.4+Math.abs(i-5.4)*.35,.09],[23.2+i*2.6,fy-9.4+Math.abs(i-4.4)*.35,.09],[23.2+i*2.6,fy+9.4-Math.abs(i-4.4)*.35,.09],[20.6+i*2.6,fy+9.4-Math.abs(i-5.4)*.35,.09]],tone('#56a261',turf));
  const clay=tone('#c08a63',turf),chalk=on('#ffffff');
  art+=flatten([[hx,fy],...Array.from({length:11},(_,i)=>{const a=-.8+1.6*i/10;return [hx+3+7.6*Math.cos(a)-1,fy+7.3*Math.sin(a)*1.02]})],.1,clay)+flatten([[hx+1.6,fy],[hx+4.6,fy-3],[hx+7.6,fy],[hx+4.6,fy+3]],.12,tone('#4a9455',turf))+panes([[[hx,fy,1.4],[hx+4.6,fy,.8]]].flat().map(([x,y,r])=>oval(x,y,r,r,.13,14)),clay)+paint(slab(hx+1.3,fy-.22,3.4,.44,.14),clay);
  art+=lines([[[hx,fy,.15],[36,fy-10.2,.15]],[[hx,fy,.15],[36,fy+10.2,.15]]],chalk,.16)+panes([[hx+4.6,fy-3.6],[hx+8.4,fy],[hx+4.6,fy+3.6],[hx,fy]].map(([x,y])=>slab(x-.25,y-.25,.5,.5,.16)),chalk);
  // Stands: rows that rise to the walls, a glass level and an upper deck.
  const back=[[11.2,fy-3.6],[13.8,fy-6.4],[36.4,fy-11]],bank=(list,z0,z1,to,m)=>list.slice(1).flatMap(([X,Y],i)=>{const [x,y]=list[i],[u,v]=to(x,y),[U,V]=to(X,Y);return Array.from({length:m[i]},(_,k)=>{const a=k/m[i],b=(k+1)/m[i],mix=(p,q,t)=>p+(q-p)*t;return [[[mix(x,X,a),mix(y,Y,a),z0],[mix(x,X,b),mix(y,Y,b),z0],[mix(u,U,b),mix(v,V,b),z1],[mix(u,U,a),mix(v,V,a),z1]],seat(k),up]})});
  const west=[[11.2,fy+12],[11.2,fy+3.6],[11.2,fy-3.6]];
  art+=form(bank(west,.8,3.2,(x,y)=>[8.4,y],[5,4]))+form([[[[8.4,9,3.2],[8.4,36,3.2],[8.4,36,4.4],[8.4,9,4.4]],glow?'!#ffd98a':'#86a9ae',[1,0,0]]])+form(bank([[8.4,36],[8.4,9]],4.4,7.2,(x,y)=>[x0+.1,y],[12]));
  art+=form(bank(back,.8,3,x=>[x,9.6],[2,10]))+form([[[[8.4,9.6,3],[40,9.6,3],[40,9.6,4.2],[8.4,9.6,4.2]],glow?'!#ffd98a':'#86a9ae',[0,1,0]]])+form(bank([[8.4,9.6],[40,9.6]],4.2,7.2,x=>[x,y0+.1],[15]))+line([[8.4,9.62,4.24],[40,9.62,4.24]],tone(cream),.24);
  // Past center field: bleachers, open windows and the big board, from behind.
  art+=form(cube(43.4,8,4.6,28,0,2.2,'#4a6a60','#6b7d78'))+lines([9.6,13,16.4,28.8,32.2].map(y=>[[43.6,y,2.24],[47.8,y,2.24]]),tone('#55695f'),.5);
  art+=form(cube(46,15.4,1.4,14,2.2,6.8,'#26312f','#3b4845'));
  // The parked half of the roof at the back: its top and the trusses below it.
  const roof=(a,b)=>form(Array.from({length:n},(_,i)=>{const x=span(i),X=span(i+1);return [[[x,a,arc(x)],[X,a,arc(X)],[X,b,arc(X)],[x,b,arc(x)]],i%2?'#c3cdc6':'#cfd6cf',[arc(x)-arc(X),0,X-x]]})),edge=(y,c,h)=>paint([...Array.from({length:n+1},(_,i)=>[span(i),y,arc(span(i))]),...Array.from({length:n+1},(_,i)=>[span(n-i),y,arc(span(n-i))-h])],tone(c));
  const truss=(y,c)=>edge(y,c,.8)+line(Array.from({length:n+1},(_,i)=>[span(i),y,Math.max(eave-.2,arc(span(i))-2.4)]),tone(steel),.34)+line(Array.from({length:n*2+1},(_,i)=>{const x=x0+(x1-x0)*i/n/2;return [x,y,i%2?arc(x)-.6:Math.max(eave-.2,arc(x)-2.4)]}),tone(steel),.2);
  const seams=list=>lines(list.map(y=>Array.from({length:n+1},(_,i)=>[span(i),y,arc(span(i))+.03])),tone('#9fb0a8'),.2);
  art+=paint([[x0,cut[0]-.2,eave-.2],[x1,cut[0]-.2,eave-.2],...Array.from({length:n+1},(_,i)=>[span(n-i),cut[0]-.2,arc(span(n-i))-.4])],glow?'#4f6a5c':tone('#2b3f39'))+roof(y0-.6,cut[0])+seams([y0+2.2,y0+5])+spotlight(10,4.6,9.6,glow,box)+spotlight(44,4.6,9.6,glow,box)+truss(cut[0],greenDark);
  // The right wall, with brick below and green panels above.
  art+=form(cube(x1-.8,y0,.8,y1-y0,0,eave,green))+form([[[[x1+.02,y0,0],[x1+.02,y1,0],[x1+.02,y1,3],[x1+.02,y0,3]],brick,[1,0,0]]])+panes(grid(right(x1+.05),y0+1.4,.1,y1-y0-2.8,2.3,9,1,.6,1),dark)+panes(grid(right(x1+.05),y0+1,4.2,y1-y0-2,1.7,12,1,.72,1),dark)+line([[x1+.06,y0,3.1],[x1+.06,y1,3.1]],tone(cream),.3)+lines([y0+9,y0+19,y0+29].map(y=>[[x1+.06,y,3.3],[x1+.06,y,eave]]),tone(greenDark),.26);
  // The near half of the roof stands on the front wall.
  art+=roof(cut[1],y1+.5)+seams([cut[1]+2.6,cut[1]+5]);
  const wall=(a,b,z,h,c,y=y1)=>form([[[[a,y,z],[b,y,z],[b,y,z+h],[a,y,z+h]],c,[0,1,0]]]);
  art+=wall(x0,x1,0,eave,green)+paint([[x0,y1+.3,eave-.1],[x1,y1+.3,eave-.1],...Array.from({length:n+1},(_,i)=>[span(n-i),y1+.3,arc(span(n-i))-.3])],glow?'#d9b468':tone('#8fb0b2'))+truss(y1+.5,greenDark)+line(Array.from({length:n+1},(_,i)=>[span(i),y1+.52,arc(span(i))-.08]),tone('#a9c4b6'),.3);
  art+=wall(x0,x1,5.9,1.7,greenDark,y1+.02)+panes(grid(front(y1+.05),x0+1,4.2,x1-x0-2,1.1,22,1,.72,1),dark)+lines(Array.from({length:12},(_,i)=>[[x0+i*4,y1+.06,3],[x0+i*4,y1+.06,7.5]]),tone(steel),.16);
  // Brick halls along the street and the round corner with its sign.
  const hall=(x,w,h)=>form(cube(x,y1,w,1.9,0,h,brick,'#b9aa98'))+panes(Array.from({length:Math.round(w/2.6)},(_,i)=>arch(front(y1+1.93),x+.5+i*(w-.6)/Math.round(w/2.6),.05,1.6,2.3)),dark)+line([[x,y1+1.95,h-.25],[x+w,y1+1.95,h-.25]],tone(cream),.24);
  art+=hall(x0,12.6,3.6)+hall(31,18,3.6)+form([...ring(24.2,y1+.4,[5,3.6],0,[5,3.6],3,brickDark,{n:20,from:-.3,to:3.4}),...ring(24.2,y1+.4,[5,3.6],3,[5,3.6],6.4,'#8a3f45',{n:20,from:-.3,to:3.4}),...ring(24.2,y1+.4,[5.1,3.7],6.4,[5.1,3.7],7,cream,{n:20,from:-.3,to:3.4}),disc(24.2,y1+.4,5.1,3.7,7,'#c9c4b6',20)]);
  const round=(a,z)=>[24.2+5.06*Math.cos(a),y1+.4+3.66*Math.sin(a),z];
  art+=panes([1.9,2.3,2.7,1.5,1.1,.7,.3].map(a=>[round(a-.13,.1),round(a+.13,.1),round(a+.13,2.3),round(a-.13,2.3)]),dark)+word('CHASE',(u,v)=>round(1.86-u*.152,4.85+v*.62),on('#f1e6cc'),.24)+word('FIELD',(u,v)=>round(1.8-u*.146,3.4+v*.5),on('#f1e6cc'),.2);
  art+=palms([[3,44.6,.62],[53,43.6,.62],[53,30,.62],[53,16,.62]],tone)+paloverde([[33.6,45,.8],[39,45,.8],[44.4,45,.8],[10.6,45,.8]],tone)+people([[17.4,45,'#8a3f45'],[18.8,45.2,'#4f7286'],[30.4,45,'#c79a48'],[36.4,45.1,'#8a3f45']],tone,glow);
  return art;
 }},
 // The Heard Museum: a white hall with arches at the end of a green court.
 heard:{lot:[46,38],ground:'#a9765f',scale:1.4,draw({form,tone,glow,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4a3a34'),white='#ebe6da',tile='#b5674a',tileDark='#9c553d',sand='#c9a988';
  let art=lines([4,8,12,16,20,24,28,32].map(y=>[[.6,y,.02],[45.4,y,.02]]),tone('#9b6b55'),.1)+paint(slab(0,34.4,46,3.4),tone('#8f8a80'));
  // The back of the museum and its two-floor hall.
  art+=paloverde([[3,3,1],[42.4,3,1]],tone)+palms([[8.4,2.4,.95],[36.8,2.2,.9]],tone);
  const tiled=(x,y,w,d,z,h,hip)=>form(pitched(flat,x,y+d,w,d,z,h,tile,white,{hip}))+lines(Array.from({length:Math.round(w/1.1)},(_,i)=>[[x+.5+i*1.1,y+d,z+.04],[x+.5+i*1.1,y+d/2+.1,z+h]]).filter(([a])=>a[0]>x+hip&&a[0]<x+w-hip),tone(tileDark),.11);
  art+=panes([shade(39,6,6,4)],shadow)+form(cube(6,6,33,6,0,4.2,white))+tiled(5.4,5.4,34.2,7.2,4.2,1.5,2);
  const hx=15.4,hw=14.2,hy=12.6;
  art+=panes([8,10.4,12.8,30.6,33].map(x=>arch(front(12.03),x,.05,1.7,2.6)),dark)+form(cube(hx,6.4,hw,hy-6.4,0,8.8,white))+form(cube(hx-.3,6.1,hw+.6,hy-5.8,8.8,.4,tileDark,tile))+tiled(hx-.3,6.1,hw+.6,hy-5.8,9.2,1.1,1.6);
  art+=panes(Array.from({length:5},(_,i)=>arch(front(hy+.03),hx+1.5+i*2.4,6.2,1.5,1.9)),dark)+panes([1.7,5.6,9.5].map(x=>arch(front(hy+.03),hx+x,.05,3,3.7)),dark)+lines([1.7,5.6,9.5].flatMap(x=>[[[hx+x+1.5,hy+.05,.1],[hx+x+1.5,hy+.05,3.6]],[[hx+x+.1,hy+.05,2.1],[hx+x+2.9,hy+.05,2.1]]]),tone(white),.12)+panes(grid(right(hx+hw+.03),7.4,6.2,4.4,1.7,3,1,.55,1),dark);
  art+=onSign('HEARD MUSEUM',hx+1.75,hy+.05,4.65,.61,.42,on('#5d3a2c'),.2);
  // Arcades on both sides of the court.
  const arcade=(x,side)=>{const y=12,d=17,w=4.6;let s=panes([shade(x+w,y,d,3.4)],shadow)+form(cube(x,y,w,d,0,3.4,white));
   s+=side?panes(Array.from({length:6},(_,i)=>arch(right(x+w+.03),y+.7+i*2.7,.05,1.9,2.5)),dark):panes(grid(right(x+w+.03),y+.6,1.1,d-1.2,1.3,6,1,.45,1),glow?'#ffd98a':glass);
   s+=panes([arch(front(y+d+.03),x+1.2,.05,2.2,2.7)],dark);
   const g=[x-.4,x+w/2,x+w+.4],z=3.4;return s+form([[[[g[0],y-.4,z],[g[0],y+d+.4,z],[g[1],y+d+.4,z+1.4],[g[1],y-.4,z+1.4]],tile,[-1,0,1.6]],[[[g[2],y-.4,z],[g[2],y+d+.4,z],[g[1],y+d+.4,z+1.4],[g[1],y-.4,z+1.4]],tile,[1,0,1.6]],[[[g[0],y+d+.4,z],[g[2],y+d+.4,z],[g[1],y+d+.4,z+1.4]],white,[0,1,0]]])+lines(Array.from({length:16},(_,i)=>[[g[2],y+.3+i*1.08,z+.03],[g[1],y+.3+i*1.08,z+1.42]]),tone(tileDark),.11)};
  art+=arcade(4.6,true);
  // The lawn, desert trees, and the bronze family in front of the doors.
  const lawn=bend([[13.4,17.6],[22.5,16.6],[31.6,17.6],[32.6,23],[31,27.4],[22.5,28.6],[14,27.4],[12.4,23]],.04);
  art+=line([...lawn,lawn[0]],tone('#c79a80'),.8)+paint(lawn,tone('#6f9f54',glow?1.15:1))+panes([[[14,20,.05],[31,19.6,.05],[31.8,22.2,.05],[13.2,22.6,.05]],[[13.6,25,.05],[31.6,24.6,.05],[30.6,27,.05],[14.6,27.4,.05]]],tone('#7aa95d',glow?1.15:1));
  const bronze='#6a4f3b';
  art+=panes([shade(24.6,14.4,1.8,1.6)],shadow)+form(cube(20.4,14.2,4.2,1.9,0,.6,'#b7ab97'))+lines([[21.1,1.9],[22,2.2],[22.9,2],[23.7,1.4]].map(([x,h])=>[[x,15.2,.7],[x,15.2,.6+h*.6]]),tone(bronze),.72)+lines([[21.1,2.35],[22,2.55],[22.9,2.4],[23.7,1.85]].map(([x,z])=>[[x,15.2,z],[x,15.2,z+.02]]),tone('#7f6148'),.5);
  art+=paloverde([[13,15.8,1],[31,15.4,1],[13.4,30,.95],[31.4,30,.95]],tone);
  // A hoop dancer in the court, with people around.
  const dx=22.6,dy=23.6;
  art+=paint(oval(dx,dy,3.4,2.5,.06,20),tone('#b98667',glow?1.15:1))+lines([[-1.1,1.4,.62],[1.1,1.5,.62],[0,2.75,.58],[-.75,2.3,.5],[.75,2.35,.5]].map(([u,v,r])=>Array.from({length:13},(_,i)=>flatly(dx,dy,0,1)([u+r*Math.cos(i*Math.PI/6),v+r*Math.sin(i*Math.PI/6)]))),on('#c9584a'),.14)+people([[dx,dy,'#4f8a8c']],tone,glow);
  art+=people([[17.8,24.4,'#c79a48'],[18.6,25.8,'#8d6a9a'],[20.4,26.8,'#6f9ab5'],[25.6,26.8,'#a4574a'],[27.4,25.2,'#d8d2c2'],[27.6,22.6,'#5f7d63']],tone,glow);
  art+=arcade(36.8,false);
  return art+garden([[4,31,.62],[7,31.4,1,0,'agave'],[10.4,31.2,1,0,'pear'],[44.2,30.8,.62],[39.4,31.2,1,0,'agave'],[13.4,31.2,.9,0,'barrel'],[34,31.2,.9,0,'barrel']],tone)+form(cube(2,32.4,14,.8,0,1.2,sand))+form(cube(29,32.4,15,.8,0,1.2,sand))+lamps([[17,33],[28.2,33]],tone,glow,2.8);
 }},
 // Camelback Mountain: a red head and a long brown hump, with a trail to the top.
 camelback:{lot:[56,40],ground:'#b18b62',scale:1.5,draw({form,tone,glow,glass,rock,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,red=['#b5674a','#a45a40','#c0765a','#96513a'],brown=['#9b7356','#8a6349','#a98264','#7d5942'];
  let art=paint(bend([[2,10],[14,3],[34,2],[52,8],[54,20],[48,28],[26,29],[6,26]],.02),tone('#a57d57'));
  art+=garden([[4,6,.6],[49.6,4.4,.6],[53,9,.7]],tone);
  // The hump: ridges behind ridges, up to the peak.
  const seam={step:2.7,dip:[-.2,.14],seam:'#75503b',width:.1};
  // Low brush on the slopes, along the edges of the rock that can be seen.
  const hill=(foot,top,colors,o)=>rock(foot,top,colors,o)+lines(foot.flatMap(([x,y],i)=>{const [X,Y,Z]=top[i],[cx,cy]=o.peak;return (x-cx)*.4+(y-cy)*.65<1?[]:[.18,.45,.8].map(t=>[x+(X-x)*t,y+(Y-y)*t,Z*t]).concat([[X+(cx-X)*.4,Y+(cy-Y)*.4,Z+(o.peak[2]-Z)*.4]]).filter((_,k)=>(i*5+k*3)%4!==1&&(i+k)%3)}).map(p=>[p,[p[0]+.02,p[1],p[2]]]),tone('#77804f'),.62);
  art+=hill([[17,6],[30,2.6],[46,4],[53,10],[50,19],[36,23],[20,20]],[[23.6,9.4,6.6],[30.6,6.4,10.6],[39.4,6.8,10.2],[46,10.6,5.6],[43,15,5.2],[35,16.6,7],[25.4,14.8,6.2]],brown,{peak:[33.4,10,14.6],...seam});
  art+=hill([[34,13.4],[41,11],[49.4,14.4],[50,21.4],[42,24.4],[35,21.6]],[[37.6,15,4.2],[41.4,14,5.4],[45.4,15.6,3.6],[45,18.6,2.8],[41.4,20,3],[38,18.8,3.6]],brown,{peak:[41,16.4,6.6],...seam});
  art+=hill([[21,15.6],[27,12.6],[34.4,15],[35.4,22.4],[28,25],[20.6,22.4]],[[24,17,3.6],[27.4,15.8,5.6],[31,17,4.4],[31.4,20,3],[27.6,21.4,2.8],[24,20.2,2.8]],brown,{peak:[27.8,17.8,6.8],...seam});
  // The head to the left, of red sandstone, with the Praying Monk beside it.
  const sand={step:1.15,dip:[.08,.06],seam:'#7c3f2c',width:.15};
  art+=rock([[2,15.6],[3.4,14.8],[4.4,15.8],[4.2,17.2],[2.8,17.8],[1.8,16.8]],[[2.3,15.8,3.6],[3.3,15.2,4],[4,16,3.8],[3.9,16.9,3.5],[2.9,17.3,3.4],[2.1,16.7,3.4]],red,{peak:[3.1,16.2,4.5],...sand});
  art+=rock([[4,11],[10,7.4],[17.4,8.4],[20.4,14],[17,20.4],[8.4,21],[3.6,17]],[[6.8,12.4,5.4],[10.4,10,8],[15,10.6,8.4],[17,14,5.6],[14.8,17.4,4.8],[9.6,17.8,4.6],[6.4,15.8,4.4]],red,{peak:[12.4,13,10],...sand});
  art+=rock([[4.4,17.4],[8,15.6],[10.4,17.4],[9.8,21],[6,22],[3.8,20]],[[6,18,4.4],[7.6,17.4,5.2],[8.8,18.2,4.8],[8.4,19.8,4],[6.6,20.2,3.8],[5.6,19.2,3.9]],red,{peak:[7.4,18.6,5.8],...sand});
  art+=rock([[13,17],[18,15.4],[21.6,18],[20.4,22.4],[14.6,23.4]],[[14.8,18.2,2.8],[17.8,17.2,4],[19.6,18.8,3],[18.6,20.8,2.2],[15.6,21.2,2.2]],red,{peak:[17.2,19,4.4],...sand});
  // The trail in bends up the hump, with hikers and a flag of light at night.
  const trail=[[33,27.4,.05],[31.6,25,.3],[34.4,22.4,1.7],[36.4,20.4,3.2],[34.6,17.6,6.4],[37,14.6,8.6],[35,11.6,12.4],[33.6,10.2,14.5]];
  art+=line(trail,tone('#d8b88c',glow?1.4:1),.24);
  if(glow)art+=lines(trail.slice(1,-1).map(p=>[p,[p[0]+.01,p[1],p[2]]]),'#fff0c2',.4);
  art+=people([[33.4,10.1,'#c9584a',14.5],[36.8,14.8,'#4f7286',8.5],[34.7,18,'#d8a94e',6.2],[36.3,20.6,'#8d6a9a',3.1],[34,22.8,'#5f7d63',1.6]],tone,glow);
  // Houses at its foot among cactus, and the lot at the trailhead.
  const house=(x,y,w,d,h,c)=>panes([shade(x+w,y,d,h)],shadow)+form([...cube(x,y,w,d,0,h,c,'#cfc3ae'),...cube(x+w*.5,y+.3,w*.38,d*.6,h,.9,c,'#cfc3ae')])+panes([...grid(front(y+d+.03),x+.4,.7,w-.8,1.1,3,1,.62,1),...grid(right(x+w+.03),y+.4,.7,d-.8,1.1,2,1,.55,1)],dark);
  art+=house(5.4,25.6,5.4,3.6,2,'#d8c3a0')+house(14.4,27,4.8,3.2,1.9,'#c79a7a')+panes([slab(12,29,2,1.4)],tone('#6fa5ad'))+house(46.6,24,5.2,3.6,2,'#dccdb2');
  art+=paint(slab(24,29.4,20,6,.03),tone('#6d6f70'))+lines(Array.from({length:6},(_,i)=>[[26+i*3.2,29.6,.04],[26+i*3.2,32,.04]]),tone('#d9d6ca'),.13)+paint([[0,36.4,.03],[24,35.4,.03],[56,36.4,.03],[56,39.4,.03],[24,38.4,.03],[0,39.4,.03]],tone('#66696b'));
  art+=car(26.4,33,'#a4574a',true)+car(35.6,33,'#d9d4c8',true)+form([...cube(45.4,30,.3,.3,0,2.6,'#7a5a3c'),...cube(48.6,30,.3,.3,0,2.6,'#7a5a3c'),...cube(45,29.9,4.4,.4,1.2,1.3,'#7a4a36')])+onSign('TRAIL',45.35,30.32,1.5,.52,.36,on('#f1e6cc'),.15);
  return art+paloverde([[3,31.4,.9],[22.4,28.2,.8],[54,30,.8]],tone)+garden([[7.6,32.6,.95],[12,33.6,.7],[17.4,33.4,1.05],[53.4,34.6,1],[2,26,.6],[12,24.4,.5],[45.6,33.6,.65],[4.6,34.4,1,0,'pear'],[10,30.6,1,0,'agave'],[14.8,34,1,0,'barrel'],[48.6,33.6,1,0,'agave'],[23,27.8,.9,0,'brush'],[39,27,1,0,'brush'],[43,27.6,.9,0,'barrel'],[54,25,.9,0,'brush']],tone);
 }},
 // Old Town Scottsdale: wooden shops with covered walks, the white adobe
 // mission and a rearing bronze horse in the middle of the street.
 scottsdale:{lot:[56,42],ground:'#b99a78',scale:1.45,draw({form,tone,glow,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,road='#77706a',walk='#a5744f';
  let art=paint(slab(0,17.4,56,6.4),tone(road))+paint(slab(0,37.6,56,4),tone(road))+lines(Array.from({length:13},(_,i)=>[[1+i*4.2,39.6,.03],[3+i*4.2,39.6,.03]]),tone('#d8cba8'),.16);
  // A shop with a tall false front and a wooden porch along the street.
  const shop=(x,y,w,d,h,c,{name,top=1.4,cap='#6f4a35',sign='#4a3529',roof='#8f8474',porch='#7b5a42',boards=true}={})=>{const f=y+d,m=x+w/2;
   let s=panes([shade(x+w,y,d,h)],shadow)+form(cube(x,y,w,d,0,h,c,roof));
   const face=[[x,0],[x+w,0],[x+w,h+.3],[m+w*.32,h+.3],[m+w*.32,h+top],[m-w*.32,h+top],[m-w*.32,h+.3],[x,h+.3]];
   s+=form([[[[m+w*.32,f-.3,h],[m+w*.32,f,h],[m+w*.32,f,h+top],[m+w*.32,f-.3,h+top]],c,[1,0,0]],[[[m-w*.32,f-.3,h+top],[m+w*.32,f-.3,h+top],[m+w*.32,f,h+top],[m-w*.32,f,h+top]],cap,up]])+paint(face.map(([a,z])=>[a,f+.01,z]),tone(c,.88));
   if(boards)s+=lines(Array.from({length:Math.floor((h+top-3.4)/.42)},(_,i)=>{const z=3.6+i*.42,k=z>h+.3?.32:.5;return [[m-w*k,f+.02,z],[m+w*k,f+.02,z]]}),tone(c,.76),.07);
   s+=line([[x,f+.05,h+.3],[m-w*.32,f+.05,h+.3],[m-w*.32,f+.05,h+top],[m+w*.32,f+.05,h+top],[m+w*.32,f+.05,h+.3],[x+w,f+.05,h+.3]],tone(cap),.26);
   s+=panes([patch(front(f+.03),x+.5,.8,w*.3,1.6),patch(front(f+.03),x+w-.5-w*.3,.8,w*.3,1.6)],dark)+panes([patch(front(f+.03),m-.55,.05,1.1,2.3)],tone('#5a3d2b'))+panes(grid(right(x+w+.03),y+.8,1.1,d-1.4,1.5,2,1,.5,1),dark);
   if(name){const u=w*.58/(name.length*1.5-.5);s+=panes([patch(front(f+.04),m-w*.31,h-.25,w*.62,1.15)],tone(sign))+onSign(name,m-w*.29,f+.08,h-.05,u,.38,on('#f1e2bd'),.15)}
   // The porch throws its shade on the wall.
   s+=paint(slab(x-.1,f,w+.2,2.4,.05),tone(walk))+panes([patch(front(f+.05),x,2.35,w,.55)],shadow)+form([[[[x-.2,f,3.3],[x+w+.2,f,3.3],[x+w+.2,f+2.4,2.7],[x-.2,f+2.4,2.7]],porch,[0,.25,1]],[[[x-.2,f+2.4,2.45],[x+w+.2,f+2.4,2.45],[x+w+.2,f+2.4,2.7],[x-.2,f+2.4,2.7]],cap,[0,1,0]],[[[x+w+.2,f,3.05],[x+w+.2,f,3.3],[x+w+.2,f+2.4,2.7],[x+w+.2,f+2.4,2.45]],cap,[1,0,0]]]);
   const posts=Math.max(2,Math.round(w/2.6));return s+lines(Array.from({length:posts+1},(_,i)=>{const a=x+.1+i*(w-.2)/posts;return [[a,f+2.25,.05],[a,f+2.25,2.5]]}),tone(cap),.26)};
  art+=palms([[14.6,3,.8],[36,3.4,.86],[53.6,4,.8]],tone);
  // The far side of the street.
  art+=shop(2,5.4,8,8,4.4,'#b5785a',{name:'SALOON'})+shop(10.6,5.4,7.4,8,3.9,'#c9a27a',{top:1.1,cap:'#7a5a42'})+shop(18.6,5.4,8,8,4.7,'#7f9690',{name:'LEATHER',cap:'#4d5f5a',porch:'#5f716b'})+shop(27.2,5.4,6.6,8,4,'#d6bb8e',{top:1.2});
  // The mission: thick white walls, two low towers and a bell in the middle.
  const mx=38.4,mw=11,mf=14.6,adobe='#efe9dc',adobe2='#d6ccb8';
  art+=panes([shade(mx+mw,4.4,mf-4.4,5.4)],shadow)+form(cube(mx+1,4.4,mw-2,mf-4.4,0,4.6,adobe,'#cbbfa8'))+panes(Array.from({length:4},(_,i)=>arch(right(mx+mw-.97),5.6+i*2.1,1.5,.9,1.9)),glow?'#ffd98a':tone('#6d8f98'))+form(cube(mx,mf-1.6,mw,1.8,0,5,adobe,adobe2));
  art+=paint([...[[2.2,5],[mw-2.2,5],[mw-2.2,5.9],[mw-3.3,6.5],[mw-3.3,8],[mw-4,8.9],[mw/2,9.4],[4,8.9],[3.3,8],[3.3,6.5],[2.2,5.9]]].map(([a,z])=>[mx+a,mf-.5,z]),tone(adobe2,.8))+paint([[2.2,5],[mw-2.2,5],[mw-2.2,5.9],[mw-3.3,6.5],[mw-3.3,8],[mw-4,8.9],[mw/2,9.4],[4,8.9],[3.3,8],[3.3,6.5],[2.2,5.9]].map(([a,z])=>[mx+a,mf+.2,z]),tone(adobe,.88));
  art+=panes([arch(front(mf+.22),mx+mw/2-.95,6.2,1.9,2.2)],tone('#8d8372',.8))+line([[mx+mw/2,mf+.24,7.9],[mx+mw/2,mf+.24,7.3]],tone('#a07a3c',glow?1.3:1),.9)+lines([[[mx+mw/2,mf-.1,9.4],[mx+mw/2,mf-.1,11]],[[mx+mw/2-.5,mf-.1,10.4],[mx+mw/2+.5,mf-.1,10.4]]],tone('#5a4030'),.2);
  art+=panes([arch(front(mf+.22),mx+mw/2-1.2,.05,2.4,3.3)],tone('#6d4a34'))+line([[mx+mw/2,mf+.25,.1],[mx+mw/2,mf+.25,3.2]],tone('#543726'),.12)+panes([arch(front(mf+.22),mx+1.5,1.4,1.2,1.9),arch(front(mf+.22),mx+mw-2.7,1.4,1.2,1.9)],glow?'#ffd98a':tone('#6d8f98'));
  for(const x of [mx-.2,mx+mw-1.8])art+=form([...cube(x,mf-1.8,2,2.2,0,6,adobe,adobe2),...cube(x+.3,mf-1.5,1.4,1.6,6,.8,adobe,adobe2)]);
  // The island with its horse, flowers and cars that go around it.
  const cx=25.6,cy=20.6;
  art+=paint(oval(cx,cy,7.6,5,.03,26),tone(road))+car(6,18.4,'#a4574a',true)+car(41.4,18.4,'#d9d4c8',true);
  art+=form([...ring(cx,cy,[4,2.7],0,[4,2.7],.7,'#b98a68',{n:22}),disc(cx,cy,4,2.7,.7,'#9a6b50',22)])+lines(Array.from({length:18},(_,i)=>{const a=i*.35;return [[cx+3.3*Math.cos(a),cy+2.1*Math.sin(a),.95],[cx+3.32*Math.cos(a),cy+2.1*Math.sin(a),.95]]}),tone('#5f8a50'),.75)+lines(Array.from({length:18},(_,i)=>{const a=i*.35+.1;return [[cx+3.3*Math.cos(a),cy+2.1*Math.sin(a),1.2],[cx+3.32*Math.cos(a),cy+2.1*Math.sin(a),1.2]]}),tone('#c9604f'),.36);
  art+=form(cube(cx-1.3,cy-.8,2.6,1.6,.7,1.4,'#c4ae90','#d3c0a4'));
  // The horse stands on its hind legs, and its rider waves a hat.
  const put=(l,k=1.25)=>l.map(flatly(cx+.62,cy-.25,2.12,k)),bronze=glow?'#8a6240':tone('#8a6240'),shine=glow?'#ab8053':tone('#ab8053');
  const horse=[[-1.35,0],[-.95,0],[-.75,.65],[-.45,1.05],[-.1,1.3],[.35,1.75],[.8,1.85],[1.25,1.5],[1.4,1.68],[.98,2.25],[1.55,2.3],[1.6,2.5],[.95,2.72],[.72,2.95],[.8,3.3],[1.3,3.12],[1.48,3.36],[1,3.86],[.82,4.18],[.66,3.92],[.25,3.55],[-.1,2.8],[-.5,2.25],[-1,2.05],[-1.35,1.75],[-1.5,1.2],[-1.25,.85],[-1.3,.4]];
  art+=line(put([[-1.35,1.8],[-1.85,1.75],[-2.1,1.2],[-2.05,.7]]),bronze,.36)+line(put([[-.7,0],[-.4,.7],[-.55,1.2]]),bronze,.34)+paint(put(horse),bronze)+paint(put([[.66,3.92],[.25,3.55],[-.1,2.8],[-.5,2.25],[-1,2.05],[-.6,1.75],[.1,2.2],[.5,2.8],[.75,3.5]]),shine)+
   line(put([[-.35,2.6],[-.1,1.95],[.2,1.5]]),tone('#5f432e'),.32)+line(put([[-.42,2.7],[-.62,3.75]]),tone('#6d4d34'),.62)+line(put([[-.6,3.6],[-1.3,4.35]]),tone('#6d4d34'),.26)+line(put([[-.6,4.2],[-.59,4.21]]),shine,.5)+line(put([[-1.65,4.5],[-1,4.42]]),tone('#5f432e'),.24);
  // The near side of the street, with its backs to the horse.
  art+=palms([[2.4,26,.8],[53.6,26.4,.84]],tone)+shop(5,27.4,8,6.8,4,'#c08a5e',{name:'BOOTS'})+shop(13.8,27.4,7.2,6.8,4.4,'#a4604c',{top:1.2,cap:'#5f3a2e'})+shop(21.8,27.4,9,6.8,3.9,'#d8c194',{name:'TRADING',cap:'#7a5a42'})+shop(31.6,27.4,7,6.8,4.5,'#8a9a78',{cap:'#55624c',porch:'#66745a'})+shop(39.4,27.4,9.4,6.8,4,'#b9805c',{name:'GALLERY'});
  // People, a hitching rail and wagon wheels.
  return art+people([[7,37,'#a4574a'],[11.6,37.1,'#4f7286'],[18,37.1,'#d8a94e'],[25,37.1,'#8d6a9a'],[26.2,37.2,'#5f7d63'],[36,37,'#c9705a'],[44,37.1,'#6f9ab5'],[50.6,34,'#d8d2c2'],[36,16.6,'#a4574a'],[14,16.8,'#5f7d63']],tone,glow)+lamps([[3,37],[21.4,37.1],[39,37.1],[50.6,37]],tone,glow,3.2)+garden([[51.4,30,.9],[1.8,33.4,.8],[53.4,33,1,0,'agave'],[3.4,35.6,.9,0,'barrel'],[52,35.4,1,0,'pear']],tone)+car(29.4,38.6,'#4f7286',true);
 }},
 // The Phoenix Zoo: a curved brick gate, a lake with palms and the savanna.
 phxzoo:{lot:[54,42],ground:'#b39468',scale:1.4,draw({form,tone,glow,rock,figure,giraffe,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4a5a5c'),brick='#a05f4b',steel='#5c6a70',path='#cdb593';
  let art=paint(bend([[3,17],[12,14.6],[23,17],[28,12],[30,3],[33,3],[32,13],[36,19.4],[50,18.4],[53,21.6],[40,24.4],[33,24],[30,30],[24,30],[24,24.4],[14,26],[3,24]],.02),tone(path));
  // Red buttes at the back with bighorn sheep on them.
  const red=['#b5674a','#a45a40','#c0765a','#96513a'],o={step:1.3,dip:[.06,.08],seam:'#7c3f2c',width:.13};
  art+=rock([[3,5],[9,1.8],[17,2.4],[22,6],[20,11],[11,13],[4,11]],[[5.6,6,3.4],[9.6,4,5.4],[15,4.6,5],[18.4,6.6,3],[17,8.8,2.4],[11,9.8,2.6],[6.4,8.8,2.6]],red,{peak:[12,6.2,7.6],...o})+rock([[16,7],[21,4.6],[25,7],[24.6,11],[19,12.6],[15.6,10.6]],[[17.8,7.8,2.6],[20.8,6.4,4],[23,7.8,3],[22.6,9.4,2],[19.4,10.4,1.9],[17.4,9.6,2]],red,{peak:[20.4,8,4.8],...o});
  const sheep=[[0,0],[.18,0],[.24,.7],[1.1,.72],[1.16,0],[1.36,0],[1.42,.95],[1.62,1.35],[2,1.3],[2.05,1.5],[1.7,1.85],[1.35,1.7],[1.15,1.42],[.2,1.45],[-.08,1.2],[-.02,.7]],ram=(x,y,z,flip)=>figure(sheep,x,y,'#b08d68',{size:.95,depth:.4,flip,z})+line([[1.62,1.75],[1.25,1.95],[1.1,1.6],[1.4,1.4]].map(([a,b])=>[x+a*.95*flip,y+.42,z+b*.95]),tone('#e0cfa8'),.2);
  art+=ram(11.2,6,7.4,1)+ram(8.6,9.6,2.5,-1)+ram(20.8,7.6,4.6,1);
  // The savanna: giraffes, an elephant and a zebra under a thorn tree.
  art+=paint(bend([[35,4],[43,1.8],[51.6,4],[52.4,13],[46,16.6],[37,15.6],[34,10]],.03),tone('#c4a869'));
  const thorn=(x,y,s)=>{const at=flatly(x,y,0,s);return panes([oval(x+1.4*s,y-.5*s,2.6*s,1.8*s,.03,10)],shadow)+lines([[[0,0],[.1,1.6],[-1.4,3.3]],[[.1,1.5],[1.3,3.3]],[[.05,1.3],[.1,3.4]]].map(l=>l.map(at)),tone('#6b5238'),.28*s)+paint([[-2.9,3.3],[-1.8,4],[.2,4.35],[2,4],[2.9,3.35],[1.4,3.05],[-1.2,3]].map(at),tone('#7f9450'))+paint([[-2.9,3.3],[-1.8,4],[.2,4.35],[1.2,4.1],[-.4,3.6]].map(at),tone('#98ab62'))};
  art+=thorn(38,5.4,1.1)+giraffe(41.4,5.6,1.25)+giraffe(48.6,9.4,1.05,-1)+figure(beasts.elephant,37.2,11.4,'#8d9094',{size:1,depth:1.3});
  const zebra=[[0,0],[.2,0],[.3,.8],[1.3,.8],[1.35,0],[1.56,0],[1.62,1],[1.95,1.6],[2.4,1.42],[2.48,1.62],[2,2.05],[1.72,1.95],[1.36,1.55],[.2,1.56],[-.08,1.3],[-.04,.8]];
  art+=figure(zebra,46.6,13.6,'#ece8dc',{size:1,depth:.5})+lines([.25,.6,.95,1.3].map(u=>[[46.6+u,14.12,.9],[46.6+u+.08,14.12,1.5]]).concat([[[48.3,14.12,1.3],[48.55,14.12,1.75]]]),tone('#2f3436'),.17);
  art+=lines([[...Array.from({length:12},(_,i)=>[35.2+i*1.5,17.2+Math.sin(i/3)*.3,1])]],tone('#7a5a3c'),.16)+lines(Array.from({length:12},(_,i)=>[[35.2+i*1.5,17.2+Math.sin(i/3)*.3,0],[35.2+i*1.5,17.2+Math.sin(i/3)*.3,1.1]]),tone('#7a5a3c'),.2);
  // The lake with an island of palms, a pedal boat and pink flamingos.
  const lake=bend([[4,19.6],[10,17.6],[18,18.6],[22.6,21.4],[20.6,26.4],[12,27.8],[4.4,25.8]],.04);
  art+=line([...lake,lake[0]],tone('#a98a63'),1)+paint(lake,tone('#5f94a6',glow?1.1:1))+lines([[7,20.6],[16,20.4],[9,25.6],[17.6,24.4]].map(([x,y])=>[[x,y,.06],[x+1.8,y,.06]]),tone('#a5ccd1'),.16)+paint(bend([[10.4,21.6],[14,20.9],[16.4,22.4],[13.6,24],[10.6,23.4]],.08),tone('#8a9a58'));
  art+=palms([[12,21.8,.86],[14.6,22.2,.98],[13,23.2,.74]],tone)+boat(7,23.6,'#c79a48',{size:.9});
  const bird=(x,y,f=1)=>lines([[[x,y,0],[x,y,.9]]],tone('#c98a78',glow?1.3:1),.1)+line([[x-.25*f,y,1.05],[x+.2*f,y,1.1]],tone('#dc9a92',glow?1.3:1),.5)+line([[x+.3*f,y,1.15],[x+.5*f,y,1.7],[x+.32*f,y,2.1],[x+.58*f,y,2.05]],tone('#dc9a92',glow?1.3:1),.15);
  art+=bird(18.4,25)+bird(19.4,24,-1)+bird(17.2,26,-1)+bird(20,22.6);
  art+=paloverde([[50.4,24.6,.95]],tone)+garden([[31,8.4,.8],[27,4,.9],[45.4,26.4,.7],[49.6,28,1,0,'agave'],[36,27,1,0,'pear'],[26,22,.9,0,'agave']],tone)+people([[28,26,'#c9705a'],[34,21,'#d8d2c2'],[26,16.6,'#4f7286'],[44,20.4,'#a4574a'],[31,22.6,'#8d6a9a']],tone,glow);
  // The gate: a sweep of brick over a concrete colonnade, and a steel trellis.
  const gy=31.4,curve=a=>6.4-((a-8)/17)**2*4.4-(a<8?((8-a)/8)**2*1.1:0),n=16,ax=i=>3+i*21/n;
  art+=panes([shade(24,28.6,2.8,3)],shadow)+form([...Array.from({length:n},(_,i)=>[[[ax(i),28.6,curve(ax(i)-3)],[ax(i+1),28.6,curve(ax(i+1)-3)],[ax(i+1),gy,curve(ax(i+1)-3)],[ax(i),gy,curve(ax(i)-3)]],'#8b9296',[0,0,1]]),[[[24,28.6,0],[24,gy,0],[24,gy,curve(21)],[24,28.6,curve(21)]],brick,[1,0,0]]])+paint([[3,gy,0],[24,gy,0],...Array.from({length:n+1},(_,i)=>[ax(n-i),gy,curve(ax(n-i)-3)])],tone(brick,.88));
  art+=lines(Array.from({length:7},(_,i)=>{const z=3.1+i*.5,list=Array.from({length:43},(_,j)=>3+j*.5).filter(x=>curve(x-3)>z+.15);return list.length>1?[[list[0],gy+.02,z],[list.at(-1),gy+.02,z]]:[[3.2,gy+.02,3.1],[3.3,gy+.02,3.1]]}),tone('#8a4f3e'),.08)+line(Array.from({length:n+1},(_,i)=>[ax(i),gy+.02,curve(ax(i)-3)]),tone('#a7adae'),.3);
  art+=panes([patch(front(gy+.03),9,0,14,2.6)],glow?'#f3cf88':tone('#4b4642'))+form(cube(8.6,gy,14.8,.5,2.5,.5,'#b9b5aa'))+form([0,1,2,3,4,5].flatMap(i=>cube(9+i*2.7,gy,.6,.5,0,2.5,'#b9b5aa')));
  art+=form(cube(43,28.8,5.4,2.6,0,3.6,brick,'#8b9296'))+panes(grid(front(31.43),43.5,.6,4.4,2,3,1,.7,1),dark);
  const beam=(y)=>line([[24.6,y,4.6],[47.8,y,4.6]],tone(steel),.3);
  art+=lines([25.4,31.6,37.8,43].flatMap(x=>[[[x,28.8,0],[x,28.8,4.6]]]),tone(steel),.42)+beam(28.8)+lines(Array.from({length:19},(_,i)=>[[25+i*1.25,27.8,4.8],[25+i*1.25,32.6,4.8]]),tone('#7d8b91'),.24)+lines([25.4,31.6,37.8,43].flatMap(x=>[[[x,32,0],[x,32,4.6]]]),tone(steel),.42)+beam(32);
  art+=form(cube(27.4,32.1,13.4,.3,2.9,1.5,'#39474d'))+onSign('PHOENIX ZOO',28.1,32.43,3.2,.75,.46,on('#f1e6cc'),.2);
  // The plaza, flowers and visitors, and the road.
  art+=paint(slab(0,34.6,54,3,.03),tone(path))+paint(slab(0,37.6,54,4,.03),tone('#6b6e70'))+lines(Array.from({length:13},(_,i)=>[[1+i*4.2,39.6,.05],[3+i*4.2,39.6,.05]]),tone('#dedbd0'),.16);
  return art+paloverde([[1.6,33,.7],[51.6,31.4,.9]],tone)+garden([[50.6,34,.9,0,'barrel']],tone)+people([[10,35.6,'#a4574a'],[13.4,36.2,'#4f7286'],[27,35.6,'#d8a94e'],[31.6,36.2,'#8d6a9a'],[32.6,36.4,'#6f9ab5'],[40.6,35.8,'#5f7d63']],tone,glow)+lamps([[24.6,36.8],[45,36.8],[5,36.8]],tone,glow,2.8);
 }},
 // The Desert Botanical Garden: saguaros by the dozen, glass agaves at the
 // gate and the Hole in the Rock behind them.
 desertgarden:{lot:[48,38],ground:'#b8925f',scale:1.35,draw({form,tone,glow,rock}){
  const on=(hex,by)=>glow?hex:tone(hex,by),path='#d8c09a',red=['#b5674a','#a45a40','#c0765a','#96513a'],o={step:1.4,dip:[.05,.09],seam:'#7c3f2c',width:.14};
  const trail=bend([[21,37.6],[21.6,31],[14,27.6],[7,24],[8.4,18.6],[16,17],[24,18.4],[32,15.6],[41,17],[43.4,22.6],[38,27],[29.6,28],[27,31],[27.4,37.6]],.02);
  let art=line([...trail.slice(5,-10)],tone(path),2.1)+paint([[20,38,.02],[28.4,38,.02],[27.6,29.4,.02],[21,29.4,.02]],tone(path));
  // The butte with a hole through which the sky shows.
  art+=rock([[4,8],[10,3],[20,2],[29,4.4],[31,10],[24,14],[11,14.4],[5,12.6]],[[7,8.4,5.6],[11,5.6,8.6],[19.4,5,9.4],[25.4,6.6,6.6],[26.8,9,4.6],[22.4,11,4.8],[12,11.2,5],[7.6,10.6,4.4]],red,{peak:[16,7.4,11.4],...o});
  const hole=[[14.6,5.7],[15.4,6.9],[16.9,7.3],[18.2,6.7],[18.6,5.4],[17.6,4.5],[15.6,4.6]].map(([x,z])=>[x,12.4-z*.36,z]);
  art+=paint(hole.map(([x,y,z])=>[x-.12,y,z+.16]),tone('#5f3022'))+paint(hole,glow?'#22384a':tone('#8fb9c9'));
  art+=rock([[27,6],[33,3.4],[39,6],[38.4,11],[32,13],[26.6,10.6]],[[29.4,7,3],[33,5.4,4.8],[36.4,7,3.4],[35.8,9.2,2.4],[32,10.4,2.4],[28.8,9.2,2.6]],red,{peak:[32.8,7.4,5.8],...o});
  // Beds of flowers in the gravel.
  const bed=(x,y,rx,ry,colors)=>paint(oval(x,y,rx,ry,.04,16),tone('#8f8a56'))+colors.map((c,k)=>lines(Array.from({length:11},(_,i)=>{const a=i*2.4+k,r=Math.sqrt((i+.5)/11)*.86;return [[x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),.3],[x+rx*r*Math.cos(a)+.02,y+ry*r*Math.sin(a),.3]]}),tone(c),.42)).join('');
  art+=bed(14.6,22.6,3.6,2,['#d9a441','#c97a4a'])+bed(33.6,21.6,3.8,2.1,['#a86a94','#d6b0b8'])+bed(40.6,32.6,3,1.7,['#d9a441','#c9604f']);
  // A shade of steel and cloth over the butterfly garden.
  art+=panes([shade(45,8,6.4,3)],shadow)+lines([[38.6,8.4],[45,8.4]].map(([x,y])=>[[x,y,0],[x,y,3.6]]),tone('#6a5a4c'),.3)+form(Array.from({length:6},(_,i)=>{const z=k=>3.4+1.7*Math.sin(Math.PI*k/6),x=k=>38.2+k*1.2;return [[[x(i),7.8,z(i)],[x(i+1),7.8,z(i+1)],[x(i+1),14.6,z(i+1)],[x(i),14.6,z(i)]],i%2?'#d9cbb0':'#c9b897',[z(i)-z(i+1),0,1.2]]}))+line(Array.from({length:7},(_,i)=>[38.2+i*1.2,14.62,3.4+1.7*Math.sin(Math.PI*i/6)]),tone('#6a5a4c'),.24)+lines([[38.6,14.4],[45,14.4]].map(([x,y])=>[[x,y,0],[x,y,3.6]]),tone('#6a5a4c'),.3)+lines([[40.4,13.8,1.6],[42,14,2.2],[43.4,13.6,1.3]].map(([x,y,z])=>[[x-.2,y,z+.2],[x,y,z],[x+.2,y,z+.2]]),on('#c97a3e'),.22);
  // Cactus of every kind around the trail.
  const back=[[3,17,1.05],[6,14.8,.9],[34,12.8,.85],[1.8,21.6,.95],[10.6,15.4,1,0,'agave'],[21.4,15,1,0,'barrel'],[24.4,14.8,1,0,'pear'],[28.4,13.2,.9],[36.6,12.6,1,0,'agave']];
  const middle=[[11,20.6,1.15],[18.4,20.6,1],[21.6,22,.85],[12.4,24.4,1.1,0,'agave'],[17.2,24.6,1.1,0,'pear'],[24.4,22.4,1.25],[27.6,20.4,.9],[29.4,23.6,1.1,0,'barrel'],[31,24.6,.9],[37.6,20,1.1],[39.6,22,1.1,0,'agave'],[36.6,24,1.1,0,'pear'],[23,25.4,1,0,'barrel'],[26.2,25.2,1,0,'agave']];
  const fore=[[3,28,1.15],[6.4,29.6,1,0,'pear'],[9.4,30,1.05],[13,31,1.1,0,'agave'],[16.4,31.4,.95],[4,33,1,0,'barrel'],[12,34.4,1.05,0,'barrel'],[34,30.6,1.15],[36.6,34.4,1,0,'pear'],[44.6,28.4,1.05],[45,33.6,.9],[32,34,1,0,'agave'],[43,35.4,1,0,'barrel']];
  art+=garden(back,tone)+paloverde([[46,18.4,.9],[1.8,25,.9]],tone)+people([[8.6,18.2,'#a4574a'],[24.8,18.2,'#4f7286'],[33,16,'#d8a94e'],[41.6,17.6,'#8d6a9a']],tone,glow)+garden(middle,tone)+people([[9.6,25.6,'#5f7d63'],[37,27,'#c9705a'],[36,27.6,'#6f9ab5']],tone,glow)+garden(fore,tone);
  // Tall agaves of green glass, which glow at night, and the gate.
  const spire=(x,y,s,c)=>{const at=flatly(x,y,0,s);return panes([shade(x+.4,y,.8,5*s)],shadow)+Array.from({length:7},(_,k)=>{const v=.5+k*.72,r=1.15*(1-k/9);return [-1,1,-.55,.55].map((q,i)=>paint([[0,v-.12],[q*r,v+.62+(i>1?.32:0)],[0,v+.24]].map(at),on(k%2?c[0]:c[1],i%2?1:.86))).join('')}).join('')+paint([[-.16,5.2],[0,6.7],[.16,5.2]].map(at),on(c[1]))+line([at([0,.05]),at([0,5.3])],on(c[0],.8),.2*s)};
  art+=spire(19,31.6,1,['#6f9f74','#a9c795'])+spire(29.4,31.4,1,['#6f9f74','#a9c795']);
  const wall=(x,w)=>panes([shade(x+w,34,.9,2.6)],shadow)+form(cube(x,34,w,.9,0,2.4,'#a8674c','#c08a6a'))+lines([.8,1.6].map(z=>[[x,34.92,z],[x+w,34.92,z]]),tone('#8a5340'),.1);
  return art+wall(6,13.4)+onSign('DESERT GARDEN',6.8,34.95,.72,.62,.5,on('#f1e6cc'),.19)+wall(29,8)+people([[22.4,35.4,'#c79a48'],[25.6,34.4,'#a4574a'],[26.6,35,'#4f7286']],tone,glow)+lamps([[20.4,35.6],[28.2,35.6]],tone,glow,2.6);
 }},
 // Tovrea Castle: a house like a wedding cake on a hill of cactus.
 tovrea:{lot:[42,34],ground:'#a98a60',scale:1.4,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4c5a58'),wall='#e6cfa0',ledge='#d2b985',stone='#e3dccb',cx=20,cy=14.4,pi=Math.PI;
  // The hill in three terraces edged with white stone.
  let art='';const hill=[[18.6,13.2,0,1],[15.2,10.6,1,1.1],[12.2,8.4,2.1,1]];
  for(const [i,[rx,ry,z,h]] of hill.entries()){art+=form([...ring(cx,cy+1,[rx,ry],z,[rx-.9,ry-.65],z+h,'#93744f',{n:32,from:-1,to:3}),disc(cx,cy+1,rx-.9,ry-.65,z+h,i>1?'#c9ab7c':'#a98a5f',32)])+lines([Array.from({length:33},(_,k)=>[cx+(rx-.9)*Math.cos(k*pi/16),cy+1+(ry-.65)*Math.sin(k*pi/16),z+h+.05])],tone(stone),.34)}
  const base=3.1,hillside=(r,a,z)=>[cx+r*Math.cos(a),cy+1+r*.7*Math.sin(a),z];
  art+=garden([[6,8,.7,2.1],[9.6,5.4,.7,3.1],[31.4,5.6,.7,3.1],[34.6,8.6,.7,2.1],[14,3.2,.6,3.1]],tone);
  // Stairs up to the front.
  for(let k=10;k>=0;k--)art+=form(cube(cx-1.4,cy+13.4-k*.52,2.8,.52,0,.28*(k+1),stone,'#efe9da'));
  // Eight walls to a floor, each smaller than the one below, with battlements.
  const turn=pi/8,at=(r,a,z)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z],floor=(r,z,h,rows)=>{
   const seen=[7,0,1,2,3];let s=form(ring(cx,cy,[r,r],z,[r,r],z+h,wall,{n:8,from:turn,to:turn+2*pi}))+form([[Array.from({length:8},(_,i)=>at(r,turn+i*pi/4,z+h)),'#c9b48a',up]]);
   const facet=(i,out=.03)=>{const a=at(r+out,turn+i*pi/4,0),b=at(r+out,turn+(i+1)*pi/4,0);return (t,v)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z+v]};
   for(const i of seen.filter(i=>i!==3)){const f=facet(i);s+=panes(rows.flatMap(([v,tall])=>[.24,.62].map(t=>[f(t,v),f(t+.16,v),f(t+.16,v+tall),f(t,v+tall)])),dark)+lines([.24,.62].flatMap(t=>rows.map(([v])=>[f(t-.03,v),f(t+.19,v)])),tone(ledge),.14)}
   // The ledge, and teeth along its rim.
   s+=lines([[7,0,1,2,3].map(i=>at(r+.12,turn+i*pi/4,z+h-.35))],tone(ledge,.94),.34);
   for(const i of [3,4,5,6,7,0,1,2]){const f=facet(i,.06),e=facet(i,-.35),m=Math.max(3,Math.round(r*.62)),q=turn+(i+.5)*pi/4;x=Math.cos(q),y=Math.sin(q),tooth=(g,z)=>Array.from({length:m},(_,k)=>[g((k+.18)/m,z),g((k+.82)/m,z),g((k+.82)/m,h+.62),g((k+.18)/m,h+.62)]);
    s+=x*.41+y*.65>0?panes(tooth(f,h-.05),tone(wall,x*x*(x>0?.62:.96)+y*y*(y>0?.88:.72))):panes(tooth(e,h),tone(ledge,.8));
    s+=panes(Array.from({length:m},(_,k)=>[f((k+.18)/m,h+.62),f((k+.82)/m,h+.62),e((k+.82)/m,h+.62),e((k+.18)/m,h+.62)]),tone('#f1dfb6'))}
   return s};
  art+=form([[[at(8,turn,base+.03),...Array.from({length:7},(_,i)=>at(8,turn+(i+1)*pi/4,base+.03))].map(([x,y,z])=>[x+1.7,y-.7,z]),'!'+shadow,up]]);
  art+=floor(7.6,base,4,[[.9,2]])+panes([[[cx-1.05,cy+7.06,base+.05],[cx+1.05,cy+7.06,base+.05],[cx+1.05,cy+7.06,base+2.7],[cx-1.05,cy+7.06,base+2.7]]],tone('#5f3f2c'))+form(cube(cx-1.7,cy+7.02,3.4,.9,base+2.8,.4,ledge));
  art+=floor(5.7,base+4,3.3,[[.8,1.5]])+floor(4,base+7.3,2.9,[[.7,1.4]]);
  // The cupola: a ring of windows under a dome with green stripes.
  const top=base+10.2;
  art+=form(ring(cx,cy,[2.1,2.1],top,[2.1,2.1],top+1.7,wall,{n:16}))+panes([-.35,.15,.65,1.15,1.65,2.15].map(a=>[at(2.13,a-.15,top+.4),at(2.13,a+.15,top+.4),at(2.13,a+.15,top+1.35),at(2.13,a-.15,top+1.35)]),dark)+form(ring(cx,cy,[2.35,2.35],top+1.7,[2.35,2.35],top+2,ledge,{n:16}))+form([disc(cx,cy,2.35,2.35,top+2,ledge,16)]);
  for(let k=0;k<5;k++){const r=q=>2.15*Math.cos(q*pi/10),z=q=>top+2+2.1*Math.sin(q*pi/10);art+=form(ring(cx,cy,[r(k),r(k)],z(k),[Math.max(.02,r(k+1)),Math.max(.02,r(k+1))],z(k+1),i=>i%2?'#4f8468':'#e8e2d0',{n:16}).map(([p,c,q])=>[p,c,[q[0],q[1],.25+k*.35]]))}
  // The flag of Arizona on its pole.
  const fz=top+4.1,wave=u=>.14*Math.sin(u*2.2),cloth=(a,b,z0,z1,c)=>paint([...[0,.25,.5,.75,1].map(t=>[cx+.1+a+(b-a)*t,cy,fz+z1+wave(a+(b-a)*t)]),...[1,.75,.5,.25,0].map(t=>[cx+.1+a+(b-a)*t,cy,fz+z0+wave(a+(b-a)*t)])],on(c));
  art+=line([[cx,cy,fz],[cx,cy,fz+4.6]],tone('#d9dcd6'),.18)+cloth(0,3.2,2.5,3.5,'#3a5a86')+cloth(0,3.2,3.5,4.5,'#b5523f')+panes(Array.from({length:4},(_,i)=>{const a=pi*(.12+i*.25),b=a+.3;return [[cx+1.7,cy,fz+3.5+wave(1.6)],...[a,b].map(q=>{const u=1.6+Math.cos(q)*1.5;return [cx+.1+u,cy,fz+3.5+wave(1.6)+Math.sin(q)*.98]})]}),on('#d9a441'))+line([[cx+1.68,cy,fz+3.5+wave(1.6)],[cx+1.72,cy,fz+3.5+wave(1.6)]],on('#b9773e'),.62);
  // Cactus in rows on the terraces, and lights along the stones.
  const row=(r,z,list,s)=>list.map(([a,kind],i)=>[...hillside(r,a,0).slice(0,2),s*(.9+(i%3)*.08),z,kind]);
  art+=garden(row(11.1,3.1,[[-.25],[.15,'agave'],[.5],[.85,'barrel'],[1.2,'pear'],[1.95,'pear'],[2.3],[2.65,'barrel'],[3,'agave']],.62),tone)+garden(row(14,2.1,[[-.3],[0],[.3,'agave'],[.55],[.8],[1.1,'agave'],[2.02,'agave'],[2.35],[2.62],[2.9,'pear'],[3.2]],.68),tone);
  if(glow)art+=lines(Array.from({length:24},(_,k)=>{const p=[cx+14.35*Math.cos(k*pi/12),cy+1+9.98*Math.sin(k*pi/12),2.35];return [p,[p[0]+.01,p[1],p[2]]]}).filter((_,k)=>k<13),'#ffe2a0',.4);
  // The road, the gate and the desert at the foot.
  art+=paint([[17,33.8,.02],[23,33.8,.02],[21.6,27.6,.02],[18.4,27.6,.02]],tone('#d3bd96'))+form([...cube(14.8,31,1.4,1.4,0,2.8,stone),...cube(23.8,31,1.4,1.4,0,2.8,stone)])+lines([[[15.5,31.7,3.2],[15.5,31.7,3.3]],[[24.5,31.7,3.2],[24.5,31.7,3.3]]],glow?'#fff0c2':tone('#e9ebe4'),.8);
  return art+paloverde([[3.6,29,.95],[38.4,28.4,1]],tone)+garden([[7.4,30.4,.95],[11.4,31.4,1,0,'agave'],[3,33,.7,0,'barrel'],[29,30.8,1.05],[33.4,31,1,0,'pear'],[36.4,32.4,.85],[27,32.6,.9,0,'barrel'],[12,28.4,.8]],tone)+people([[19,30,'#a4574a'],[21,31.4,'#4f7286'],[20.4,25.6,'#d8a94e',.9]],tone,glow);
 }},
 // Tempe Town Lake: glass towers across the water, two bridges and boats.
 townlake:{lot:[64,46],ground:'#8f9a5c',scale:1.5,draw({form,tone,glow,glass,boat,open}){
  const dark=glow?'#ffd98a':glass,water=glow?1.12:1,concrete='#d0c6b0',concrete2='#b8ad96',path='#cdb593',wy=14,wh=16;
  let art=paint(slab(0,8.6,64,2,.02),tone(path))+paint(slab(0,wy-1.4,64,1.4,.02),tone('#a99a80'))+paint(slab(0,wy,64,wh,.03),tone('#5f94a6',water))+panes([[[0,wy+4,.04],[64,wy+3,.04],[64,wy+12.6,.04],[0,wy+11.6,.04]]],tone('#5589a0',water));
  art+=palms([[22.4,2.6,.86],[34.6,2.6,.9],[37.4,3,.8],[62.6,2.4,.8]],tone);
  // Towers of glass, one with a round front, and their light on the water.
  const tower=(x,y,w,d,h,c,floors)=>panes([shade(x+w,y,d,Math.min(h,9))],shadow)+form(cube(x,y,w,d,0,h,c,'#b9bdb8'))+panes(grid(front(y+d+.03),x+.2,.9,w-.4,h-1.2,Math.round(w/1.2),floors,.88,.7),dark)+panes(grid(right(x+w+.03),y+.2,.9,d-.4,h-1.2,Math.round(d/1.4),floors,.86,.7),dark)+form(cube(x+w*.25,y+d*.2,w*.4,d*.45,h,1,'#a9b0ad'));
  art+=tower(2.2,1.6,6.4,6,14.6,'#7d9098',10)+tower(10,2.4,6,5.4,8.6,'#b9a98d',6)+tower(24.6,1.8,7.4,5.8,10,'#8c9ca0',7);
  const rx=54.6,ry=4.8,round=(z,h,c)=>ring(rx,ry,[7,3.6],z,[7,3.6],z+h,c,{n:18,from:-.32,to:2.83});
  art+=panes([shade(rx+6.6,2.6,3.6,8)],shadow);art+=form(round(0,12,glow?'#33505c':'#6fa3b5'));
  const curve=(a,z)=>[rx+7.03*Math.cos(a),ry+3.63*Math.sin(a),z];
  if(glow)art+=panes(Array.from({length:136},(_,i)=>i).filter(i=>(i*3+(i>>4)*5)%4).map(i=>{const a=-.28+(i%17)*.181,z=(i>>4)*1.5+.55;return [curve(a,z),curve(a+.13,z),curve(a+.13,z+.9),curve(a,z+.9)]}),'#ffd98a');
  art+=lines(Array.from({length:8},(_,k)=>Array.from({length:17},(_,i)=>curve(-.32+i*.197,k*1.5+.28))),tone('#d3d6cf'),.44);
  art+=form([...round(12,.6,'#d3d6cf'),disc(rx,ry,7,3.6,12.6,'#b9bdb8',24),...cube(rx-2,ry-1.2,4,2,12.6,1.1,'#a9b0ad')]);
  art+=panes([[[3,wy+.2],[8.4,wy+.2],[8.4,wy+7],[3,wy+7]],[[25.4,wy+.2],[31.4,wy+.2],[31.4,wy+5],[25.4,wy+5]],[[49.6,wy+.2],[60,wy+.2],[60,wy+6],[49.6,wy+6]]].map(l=>l.map(([x,y])=>[x,y,.05])),tone('#6d9fae',water))+lines([[4,18],[17,22.4],[26,17],[33,25.6],[52,24.6],[58,17.4],[6,27],[48,18]].map(([x,y],i)=>[[x,y,.07],[x+1.6+(i%3)*.5,y,.07]]),tone('#a5ccd1',water),.16);
  art+=grove([[22.8,8,.75],[34.8,7.4,.7],[62.4,8.4,.7],[38,8,.75]],tone,'#6f8f4a');
  // The rail bridge: a truss on round piers, with a train on it.
  const tx=18,tw=2.6,tz=3.4,y0=wy-3.4,y1=wy+wh+3,side=(x,c)=>{const n=10,p=i=>y0+(y1-y0)*i/n;return lines([[[x,y0,tz],[x,y1,tz]],[[x,p(.5),tz+2.6],[x,p(n-.5),tz+2.6]],Array.from({length:2*n+1},(_,i)=>[x,p(i/2),i%2?tz+2.6:tz])],tone(c,glow?1.2:1),.26)};
  art+=boat(9,18.4,'#d0bd98',{sail:'#c9705a',size:1.2})+panes([[[tx+1,wy,.06],[tx+4.4,wy-.8,.06],[tx+4.4,wy+wh,.06],[tx+1,wy+wh,.06]]],shadow);
  for(const y of [wy+3,wy+8,wy+13])art+=form(drum(tx+tw/2,y,1.1,0,tz-.4,concrete,{n:8}));
  art+=form(cube(tx,0,tw,y0,0,tz,concrete2,'#8d8f8c'))+form(cube(tx,y0,tw,y1-y0,tz-.6,.6,concrete2,'#77797a'))+side(tx+.1,'#6f6a8c');
  for(let i=0;i<2;i++){const y=13+i*6.2;art+=form(cube(tx+.45,y,1.7,5.8,tz+.05,1.9,'#e4e2da','#c9ccc9'))+panes(grid(right(tx+2.17),y+.3,tz+.8,5.2,.8,5,1,.78,1),dark)+line([[tx+2.18,y+.1,tz+.45],[tx+2.18,y+5.7,tz+.45]],tone('#7a5a86',glow?1.3:1),.24)}
  art+=side(tx+tw-.1,'#7d779c');
  // Boats between the bridges: two crews that row and a sail.
  const crew=(x,y,c)=>line([[x-3.4,y+.3,.1],[x+3.4,y+.3,.1]],shadow,.5)+line([[x-3.4,y,.3],[x+3.4,y,.3]],tone(c),.42)+lines([-2,-.7,.6,1.9].flatMap((u,i)=>[[[x+u,y,.5],[x+u-.7,y+(i%2?1.6:-1.6),.1]]]),tone('#d9cba8'),.12)+people([-2,-.7,.6,1.9].map(u=>[x+u,y,c,-.35]),tone,glow);
  art+=boat(28,18,'#e0dccf',{sail:'#d8a94e',size:1.25})+(open?crew(30.4,22.6,'#8a3f45')+crew(27.4,26.4,'#c79a48'):'')+boat(54.4,18.6,'#4f7286',{sail:'#6f9ab5',size:1.2});
  // Mill Avenue bridge: open concrete arches from shore to shore.
  const bx=40.6,bw=5.2,bz=4.4,spans=4,s0=wy-1,sl=(wh+2)/spans;
  art+=panes([[[bx+bw,wy,.06],[bx+bw+1.9,wy-.8,.06],[bx+bw+1.9,wy+wh,.06],[bx+bw,wy+wh,.06]]],shadow);
  const spandrel=(x,i)=>{const a=s0+i*sl,b=a+sl,n=10;return [[x,a,bz],[x,a,0],[x,a+.5,0],...Array.from({length:n+1},(_,k)=>[x,(a+b)/2-(sl/2-.5)*Math.cos(Math.PI*k/n),.5+2.9*Math.sin(Math.PI*k/n)]),[x,b-.5,0],[x,b,0],[x,b,bz]]};
  for(let i=0;i<spans;i++)art+=paint(spandrel(bx+.4,i),tone(concrete2,.5));
  for(let i=0;i<spans;i++){const a=s0+i*sl,n=10,p=k=>[(a+a+sl)/2-(sl/2-.5)*Math.cos(Math.PI*k/n),.5+2.9*Math.sin(Math.PI*k/n)];art+=panes(Array.from({length:4},(_,k)=>{const [u,z]=p(k),[U,Z]=p(k+1);return [[bx+.4,u,z],[bx+.4,U,Z],[bx+bw,U,Z],[bx+bw,u,z]]}),tone(concrete2,.62))+paint(spandrel(bx+bw,i),tone(concrete,.68))+line(Array.from({length:n+1},(_,k)=>[bx+bw+.02,...p(k)]),tone(concrete,.84),.2)}
  art+=form([...cube(bx,0,bw,s0,0,bz,concrete),...cube(bx,s0+spans*sl,bw,46-s0-spans*sl,0,bz,concrete)])+form(cube(bx-.2,0,bw+.4,46,bz-.3,.3,concrete2,'#6f7172'))+lines(Array.from({length:11},(_,i)=>[[bx+bw/2,1.4+i*4.2,bz+.03],[bx+bw/2,3.2+i*4.2,bz+.03]]),tone('#dedbd0'),.16);
  const ride=(x,y,c)=>form([...cube(x,y,1.5,3.1,bz+.05,.7,c),...cube(x+.15,y+.6,1.2,1.7,bz+.75,.5,'#2f3b40',c)]);
  art+=ride(bx+.5,9,'#a4574a')+ride(bx+3,17,'#d9d4c8')+ride(bx+.5,26,'#4f7286')+ride(bx+3,35,'#c79a48');
  const rail=x=>lines([[[x,0,bz+.75],[x,46,bz+.75]]],tone(concrete),.2)+lines(Array.from({length:24},(_,i)=>[[x,1+i*1.94,bz],[x,1+i*1.94,bz+.75]]),tone(concrete),.14);
  art+=rail(bx+bw+.1)+lines(Array.from({length:6},(_,i)=>[[bx+bw+.1,3.6+i*8,bz],[bx+bw+.1,3.6+i*8,bz+3]]),tone('#4a5257'),.16)+lines(Array.from({length:6},(_,i)=>[[bx+bw+.1,3.6+i*8,bz+3.1],[bx+bw+.1,3.6+i*8,bz+3.12]]),glow?'#fff0c2':tone('#e9ebe4'),.6);
  // The near shore: a wall, a promenade, a dock and a park with palms.
  const edge=wy+wh,parts=[[0,tx],[tx+tw,bx-.2],[bx+bw+.2,64]];
  for(const [a,b] of parts)art+=paint(slab(a,edge,b-a,.8,.06),tone('#b7ab97'))+paint(slab(a,edge+.8,b-a,3,.03),tone(path));
  art+=form(cube(4,edge-5.4,1.6,6,.1,.35,'#8d6f4c','#b7986e'))+form(cube(4,edge-5.4,9,1.4,.1,.35,'#8d6f4c','#b7986e'))+boat(8.4,edge-6.8,'#a4574a')+boat(10.8,edge-2.6,'#5f8f8c');
  art+=form(cube(tx,y1,tw,46-y1,0,tz,concrete2,'#8d8f8c'));
  // A round lawn with a splash pad, and sails for shade.
  art+=paint(oval(30.6,40.6,5.6,3.8,.04,24),tone('#b7ab97'))+paint(oval(30.6,40.6,4.8,3.2,.05,24),tone('#7fb0b8',water))+(open?lines([[28.4,40.4],[30.4,39.4],[32.6,40.2],[31.2,41.8],[29.2,41.8]].map(([x,y])=>[[x,y,.1],[x-.2,y,1.5],[x-.5,y,1.7]]),tone('#d6e6e6',water),.2):'');
  const sail=(l,c)=>panes([l.map(([x,y])=>[x+.8,y-.3,.05])],shadow)+lines(l.map(([x,y,z])=>[[x,y,0],[x,y,z]]),tone('#5c6a70'),.24)+paint(l,tone(c));
  art+=sail([[48.6,35.4,3.6],[56,35,4.6],[53,40,3.2]],'#d3b27c')+sail([[54.6,36.6,4.4],[61.4,36.2,3.4],[59,41.4,4.2]],'#b9705a');
  art+=palms([[2.6,36.4,.9],[8,39.4,1],[13.6,36.4,.86],[24,36.6,.9],[37.4,36.6,.94],[37.6,43,.86],[48.8,43.4,.9],[62,43.4,.86]],tone)+paloverde([[4,43.6,.95],[14,43.4,.9],[24.4,43.4,.9]],tone);
  return art+people([[6.4,32.4,'#a4574a'],[11.6,33,'#4f7286'],[23.6,32.6,'#d8a94e'],[29,32.4,'#8d6a9a'],[34,33.2,'#6f9ab5'],[50,32.4,'#5f7d63'],[56.6,33,'#c9705a'],[28.6,41.4,'#c9705a'],[32.4,41.2,'#6f9ab5'],[52.6,38.8,'#d8d2c2'],[58,39.4,'#a4574a']],tone,glow)+lamps([[2,31.6],[15.4,31.6],[25.4,31.6],[36.6,31.6],[48.6,31.6],[60.6,31.6]],tone,glow,3);
 }},
 // Mountain America Stadium: a concrete bowl beside a butte with a golden A.
 sundevils:{lot:[66,54],ground:'#a5937a',scale:1.6,flood:true,beams:[[23.6,4.6,14.2],[48.4,4.6,14.2]],draw({form,tone,glow,lit,rock,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.32:1,dark=glow?'#ffd98a':lit?tone('#3d5560'):tone('#6f9aa8'),gold='#dba23c',maroon='#7d2f40',seat=i=>i%2?'#8f8c86':'#a09c94',concrete='#c9c0b0',concrete2='#aca291',cx=36,cy=28,hx=17.6,hy=7.4,pi=Math.PI;
  // Around the field: places along a rounded box that grows by `r`.
  const ringed=[];{const side=(n,f)=>{for(let i=0;i<n;i++)ringed.push(f(i/n))},corner=(sx,sy,a)=>t=>{const q=a+t*pi/2;return {b:[sx*(hx-3),sy*(hy-3)],n:[Math.cos(q),Math.sin(q)],c:3}};
   side(14,t=>({b:[-(hx-3)+t*2*(hx-3),-(hy-3)],n:[0,-1],c:3}));side(5,corner(1,-1,-pi/2));side(5,t=>({b:[hx-3,-(hy-3)+t*2*(hy-3)],n:[1,0],c:3}));side(5,corner(1,1,0));side(14,t=>({b:[hx-3-t*2*(hx-3),hy-3],n:[0,1],c:3}));side(5,corner(-1,1,pi/2));side(5,t=>({b:[-(hx-3),hy-3-t*2*(hy-3)],n:[-1,0],c:3}));side(5,corner(-1,-1,pi))}
  const N=ringed.length,at=(i,r,z)=>{const {b,n,c}=ringed[(i%N+N)%N];return [cx+b[0]+n[0]*(c+r),cy+b[1]+n[1]*(c+r),z]},band=(from,to,r0,z0,r1,z1,color,wall=0)=>Array.from({length:to-from},(_,k)=>{const i=from+k,n=ringed[(i%N+N)%N].n;return [[at(i,r0,z0),at(i+1,r0,z0),at(i+1,r1,z1),at(i,r1,z1)],typeof color==='function'?color(i+N):color,wall?[n[0]*wall,n[1]*wall,.01]:up]});
  const rim=(from,to,r,z)=>Array.from({length:to-from+1},(_,k)=>at(from+k,r,z)),aisles=(from,to,r0,z0,r1,z1,step=2)=>lines(Array.from({length:Math.floor((to-from)/step)+1},(_,k)=>[at(from+k*step,r0,z0),at(from+k*step,r1,z1)]),tone('#d6cdbb'),.14);
  let art=paint(slab(0,48.6,66,3.4),tone('#6b6e70'))+lines(Array.from({length:15},(_,i)=>[[1+i*4.2,50.3,.03],[3+i*4.2,50.3,.03]]),tone('#dedbd0'),.16);
  // The butte, with the letter that students paint.
  const brown=['#9b7356','#8a6349','#a98264','#7d5942'],o={step:2,dip:[-.1,.12],seam:'#6f4c38',width:.13};
  art+=rock([[2,8],[7,2],[15,1.6],[20,6],[18,13],[9,17],[2.4,14]],[[5,8.6,6.6],[8.4,5,9.4],[13.8,4.8,9.6],[16.4,7.4,6.4],[14.4,10.6,5.2],[9.4,12.4,5.4],[5.2,11.6,5]],brown,{peak:[11.4,7,11.8],...o});
  const face=(a,v)=>{const t=v/8;return [9.4+a*.9-t*.2,14-a*.34-t*4.6,3.2+t*6.6]};
  art+=lines([[[.2,.2],[2.4,6.4],[4.6,.2]],[[1.3,2.6],[3.6,2.6]]].map(l=>l.map(([a,v])=>face(a,v))),on(gold,1.05),.95);
  art+=garden([[20.8,3.4,.75],[4.4,24,.8],[3.4,34,.85],[5.4,18.4,1,0,'brush']],tone)+paloverde([[3.6,28.8,.9]],tone);
  // The far side: a tall upper deck with the press box along its top.
  const far=[1,14],near=[29,43];
  art+=panes([[[52,9,.03],[58,6.8,.03],[58,14,.03],[52,16,.03]]],shadow)+form(cube(20.4,1.4,31,3.8,0,13.2,concrete2,'#b9b2a4'))+form([[[[53.2,1.4+3.8,0],[53.2,cy-hy-8.6,0],[53.2,cy-hy-8.6,5.2],[53.2,5.2,10.4]],concrete2,[1,0,0]]]);
  art+=form(cube(22,3.6,28,3,10.4,2.8,'#d9d3c5','#c2bcae'))+panes(grid(front(6.63),22.4,11,27.2,1.5,20,1,.88,1),dark)+line([[22,6.66,10.75],[50,6.66,10.75]],on(gold),.3)+form(cube(21.4,3,29.2,3.8,13.2,.4,'#8d8a83','#bab5a8'))+spotlight(23.6,4.6,13.6,glow,box)+spotlight(48.4,4.6,13.6,glow,box);
  // The field, its numbers in gold.
  art+=paint(Array.from({length:N},(_,i)=>at(i,.5,.05)),tone('#3f7f4b',turf));
  const fx=20.8,fw=30.4,fh=5.8;
  for(let i=0;i<12;i++)art+=paint(slab(fx+i*fw/12,cy-fh,fw/12+.02,fh*2,.08),tone(i%2?'#4a9455':'#56a261',turf));
  art+=lines(Array.from({length:11},(_,i)=>[[fx+(i+1)*fw/12,cy-fh,.1],[fx+(i+1)*fw/12,cy+fh,.1]]),on('#ffffff'),.12)+line([...slab(fx,cy-fh,fw,fh*2,.1),[fx,cy-fh,.1]],on('#ffffff'),.22);
  art+=word('SUN DEVILS',(u,v)=>[fx+.5+v*.78,cy-5.2+u*.72,.12],on('#e2ad45',1.02),.3)+word('ARIZONA',(u,v)=>[fx+fw-.5-v*.78,cy+4.9-u*.98,.12],on('#e2ad45',1.02),.3);
  // The fork at midfield, and on the screens.
  const fork=(put,color,edge,s)=>{const rods=[[[0,-2.7],[0,1.9]],[[-1.3,1.5],[-1.3,-.2],[-.8,-.8],[.8,-.8],[1.3,-.2],[1.3,1.5]]].map(l=>l.map(p=>put(...p))),tips=[-1.3,0,1.3].map(u=>[[-.62,1.35],[0,2.75],[.62,1.35]].map(([a,b])=>put(u+a,b+(u?0:.4))));
   return (edge?lines(rods,edge,s*1.9)+tips.map(l=>line([...l,l[0]],edge,s*.9)).join(''):'')+lines(rods,color,s)+panes(tips,color)};
  art+=fork((a,b)=>[36+a,cy-b*.95,.12],on('#e2ad45'),on(maroon),.5);
  const post=x=>line([[x,cy,.1],[x,cy,1.2]],on('#e2ad45'),.24)+line([[x,cy-1.1,3.4],[x,cy-1.1,1.2],[x,cy+1.1,1.2],[x,cy+1.1,3.4]],on('#e2ad45'),.2);
  art+=post(fx-.3);
  // The lower bowl, all the way around.
  const lower=(from,to)=>form([...band(from,to,.5,.05,.5,.9,maroon,-1),...band(from,to,.5,.9,7.4,4.6,seat)])+aisles(from,to,.5,.92,7.4,4.62)+line(rim(from,to,3.9,2.78),tone('#d6cdbb'),.22);
  art+=lower(-15,19);
  art+=form([...band(...far,7.4,4.6,7.4,5.9,glow?'!#ffd98a':'#4b5a5e',-1),...band(...far,6.9,5.7,6.9,6.2,maroon,-1),...band(...far,6.9,6.2,14,10.6,seat)])+aisles(...far,6.9,6.22,14,10.62)+line(rim(...far,10.4,8.4),tone('#d6cdbb'),.2)+line(rim(...far,6.85,6.2),on(gold),.24);
  // The hall at the end, with a screen on both sides.
  const wx=7.2,ww=4.4,wy=20.6,wd=15;
  art+=form(cube(wx,wy,ww,wd,4.4,6.8,'#d9d3c5','#b9b2a4'))+panes([0,1,2].map(k=>patch(right(wx+ww+.03),wy+.5,5.2+k*1.5,wd-1,.85)),dark)+form(cube(wx+.4,wy+2,ww-.4,wd-4,11.2,1.7,maroon,'#8f8a80'))+word('ARIZONA STATE',(u,v)=>[wx+ww+.05,wy+wd-2.7-u*.53,11.45+v*.58],on('#f0d9a0'),.2);
  const board=(y,d)=>form(cube(wx+1.6,y,1.2,d,4.4,9.4,'#3b3d42','#5a5d62'))+panes([patch(right(wx+2.83),y+.4,8,d-.8,5)],glow?'#e8c878':tone('#c98d45'))+panes([patch(right(wx+2.83),y+.4,6.6,d-.8,1)],on(maroon))+fork((a,b)=>[wx+2.86,y+d/2-a*.95,10.5+b*.8],on(maroon),'',.4);
  art=art+board(15,5.4)+board(36.2,5.6);
  // The near side and the open end, then their walls toward the street.
  art+=post(fx+fw+.3)+lower(19,N-15);
  const upper=form([...band(...near,7.4,4.6,7.4,5.4,'#4b5a5e',-1),...band(...near,7.1,5.3,11.4,7.8,seat)])+aisles(...near,7.1,5.32,11.4,7.82)+line(rim(...near,7.1,5.35),on(gold),.2);
  art+=form(band(18,N-15,7.4,0,7.4,4.9,concrete,1))+panes(Array.from({length:11},(_,k)=>{const i=18+k,p=(t,z)=>{const a=at(i,7.45,z),b=at(i+1,7.45,z);return a.map((v,m)=>v+(b[m]-v)*t)};return [p(.2,.1),p(.8,.1),p(.8,2.6),p(.2,2.6)]}),dark)+line(rim(18,29,7.5,4.7),on(gold),.26)+panes(Array.from({length:3},(_,k)=>{const i=43+k,p=(t,z)=>{const a=at(i,7.45,z),b=at(i+1,7.45,z);return a.map((v,m)=>v+(b[m]-v)*t)};return [p(.2,.1),p(.8,.1),p(.8,2.6),p(.2,2.6)]}),dark);
  art+=upper;
  const x0=at(near[1],11.4,0)[0],x1=at(near[0],11.4,0)[0],fy=cy+hy+11.4;
  art+=panes([shade(x1,fy-4,4,7.8)],shadow)+form(cube(x0,fy-4,x1-x0,4,0,0,concrete))+form([[[[x0,fy,0],[x1,fy,0],[x1,fy,8.2],[x0,fy,8.2]],concrete,[0,1,0]],[[[x1,fy-4,0],[x1,fy,0],[x1,fy,8.2],[x1,fy-4,5.5]],concrete2,[1,0,0]]]);
  art+=panes([...grid(front(fy+.03),x0+.5,.1,x1-x0-1,2.6,14,1,.72,1)],dark)+panes(grid(front(fy+.03),x0+.5,3.7,x1-x0-1,1.6,14,1,.8,1),tone('#6d675f'))+lines(Array.from({length:15},(_,i)=>{const x=x0+.3+i*(x1-x0-.6)/14;return [[x,fy+.06,.1],[x,fy+.06,8.1]]}),tone(concrete2,.94),.5)+line([[x0,fy+.08,8.1],[x1,fy+.08,8.1]],on(gold),.34)+line([[x0,fy+.08,3.2],[x1,fy+.08,3.2]],tone('#ddd5c6'),.26);
  art+=panes([3,10].map(k=>{const x=x0+.3+k*(x1-x0-.6)/14;return patch(front(fy+.1),x+.25,4,1.6,3.6)}),on(maroon))+form(cube(cx-5.6,fy,11.2,.5,5.6,2,maroon))+onSign('SUN DEVILS',cx-4.9,fy+.54,6.1,.68,.5,on('#f0d9a0'),.24);
  // Lights on tall poles, trees and fans in the plaza.
  const light=(x,y,z,h)=>line([[x,y,z],[x,y,h]],tone('#9aa3a4'),.36)+panes([patch(front(y+.05),x-1.7,h-.3,3.4,2)],tone('#4a5257'))+panes(grid(front(y+.08),x-1.7,h-.3,3.4,2,5,2,.72,.72),glow?'#fffbe0':tone('#e6ecee'));
  art+=light(60.6,17,0,14.4)+light(62.6,44.6,0,13.4);
  return art+palms([[3,46.6,.9],[13,47,.84],[58,46.8,.86],[63.6,46.6,.9],[63.4,30,.86],[63.4,24,.8]],tone)+paloverde([[3.4,41,1],[63.6,37,.9]],tone)+garden([[62.6,12,.85],[60,8,1,0,'agave']],tone)+people([[20,47.2,'#8a3f45'],[21.4,47.6,'#d8a94e'],[28,47.4,'#8a3f45'],[36,47.2,'#c79a48'],[37.2,47.5,'#8a3f45'],[44,47.4,'#d8d2c2'],[50,47.2,'#8a3f45'],[8,46.6,'#c79a48'],[58.4,47,'#8a3f45']],tone,glow);
 }},
};
});
