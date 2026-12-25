// The places of Boulder.
addSights(({onTop,onFront,onSide,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,arch,grove,pines,gable,word})=>({
 // Folsom Field from the west: a horseshoe of seats that opens to a sandstone
 // hall with the video board, under the tall stand with its glass club levels.
 folsom:{lot:[39,31],ground:'#5d6a5c',scale:1.45,flood:true,beams:[[9.8,27.9,11],[35.6,20.1,10]],draw({form,tone,tint,glow,lit,tree,pine,box}){
  const xc=25,cy=17.5,pi=Math.PI,on=(hex,by)=>glow?hex:tone(hex,by),stone='#c39a7c',stoneDark='#a87c61',tile='#b9553a',cream='#dccfb4',pane=glow?'!#ffe19a':lit?'!'+tone('#40555c'):'#4f7f9c';
  // Along the horseshoe: 0 to 1 the far side, to 2 the south curve, to 3 the near side.
  const spot=(u,r,z)=>u<1?[8+(xc-8)*u,cy-5-r,z]:u>2?[xc-(xc-9)*(u-2),cy+5+r,z]:[xc+(5.4+r)*Math.sin((u-1)*pi),cy-(5+r)*Math.cos((u-1)*pi),z];
  const facing=u=>u<1?[0,-1,0]:u>2?[0,1,0]:[Math.sin((u-1)*pi),-Math.cos((u-1)*pi),0];
  const band=(r0,z0,r1,z1,color,{from=0,to=3,n=36,wall=0}={})=>Array.from({length:Math.round(n*(to-from)/3)},(_,i,m=Math.round(n*(to-from)/3))=>{
   const a=from+(to-from)*i/m,b=from+(to-from)*(i+1)/m;
   return [[spot(a,r0,z0),spot(b,r0,z0),spot(b,r1,z1),spot(a,r1,z1)],typeof color==='function'?color(i):color,wall?facing((a+b)/2).map(v=>v*wall):up]});
  const along=(r,z,from,to,n=30)=>Array.from({length:n+1},(_,i)=>spot(from+(to-from)*i/n,r,z));
  const aisles=(list,r0,z0,r1,z1)=>lines(list.map(u=>[spot(u,r0,z0),spot(u,r1,z1)]),tone('#e6dcc0'),.13);
  const seats=i=>i%2?'#a58d52':'#b59b5c';
  // A sandstone block under a red tile roof, its ridge along x or along y.
  const hall=(x,y,w,d,h,peak,side)=>box(x,y,w,d,h,stone)+form(side?[
    [[[x+w+.2,y-.2,h],[x+w+.2,y+d+.2,h],[x+w/2,y+d+.2,h+peak],[x+w/2,y-.2,h+peak]],tile,[1,0,1]],[[[x-.2,y-.2,h],[x-.2,y+d+.2,h],[x+w/2,y+d+.2,h+peak],[x+w/2,y-.2,h+peak]],tile,[-1,0,1]],[[[x,y+d,h],[x+w,y+d,h],[x+w/2,y+d,h+peak]],stone,[0,1,0]]]
   :gable(x-.2,y-.2,w+.4,d+.4,h,peak,tile,stone));
  const glassFront=(x,z,w,h,y,n)=>Array.from({length:n},(_,i)=>form([[[[x+i*w/n+.12,y,z],[x+(i+1)*w/n-.12,y,z],[x+(i+1)*w/n-.12,y,z+h],[x+i*w/n+.12,y,z+h]],pane,[0,1,0]]])).join('');
  const glassSide=(y,z,d,h,x,n)=>Array.from({length:n},(_,i)=>form([[[[x,y+i*d/n+.12,z],[x,y+(i+1)*d/n-.12,z],[x,y+(i+1)*d/n-.12,z+h],[x,y+i*d/n+.12,z+h]],pane,[1,0,0]]])).join('');
  let art=form([[[[1,24,.02],[7,30,.02],[1,30.2,.02]],'#4a8a50',up],[[[31,30.2,.02],[38.2,22.5,.02],[38.2,30.2,.02]],'#4a8a50',up],[[[31,.8,.02],[38.2,.8,.02],[38.2,9,.02]],'#4a8a50',up]])+pine(32,1.9,1)+pine(36,3.7,.95);
  // The hall past the north end of the tall stand, with its square tower.
  art+=box(4.6,1,2,2,8.2,stone)+form(gable(4.4,.8,2.4,2.4,8.2,1,tile,stone))+hall(1.4,2.4,8,3.6,5.6,1.5)+glassFront(2,3.4,6.8,1.3,6.02,7)+glassFront(2,1,6.8,1.4,6.02,7);
  // The tall stand: a back wall, two decks and the club levels above them.
  art+=form([[[[xc,cy-13.6,0],[xc,cy-10,0],[xc,cy-10,3.6],[xc,cy-13.6,7.8]],stoneDark,[1,0,0]]]);
  art+=box(9.6,1.2,15.4,2.8,8,stone)+box(9.6,1.6,15.4,2.6,3,cream,cream,7.8)+glassFront(9.9,8.7,14.8,1.2,4.23,15)+box(13.4,1.4,11.6,2.3,2.4,cream,cream,10.8)+glassFront(13.7,11.1,11,.9,3.73,11);
  for(const x of [14.4,20.6])art+=form(gable(x,1,3.2,2.6,13.2,1.5,tile,stone).map(([p,c,n])=>[p,c,n]))+form([[[[x,3.6,13.2],[x+3.2,3.6,13.2],[x+1.6,3.6,14.6]],stone,[0,1,0]]]);
  art+=word('COLORADO',(a,b)=>[15.4+a*.62,3.76,12.2+b*.42],on('#2b2b2b'),.2);
  art+=form([disc(xc-2,cy-1,15.6,12.4,.01,'!'+shadow)]);
  const tall={from:.09,to:1,n:39};
  art+=form([...band(5.4,3.6,5.4,4.3,cream,{...tall,wall:-1}),...band(5.4,4.3,8.4,7.9,seats,tall)])+aisles([.09,.24,.39,.54,.69,.84,1],5.4,4.3,8.4,7.9);
  // The field, ten yards to a stripe, with gold names in the end zones.
  art+=form([[[[7,cy+5,.1],[7,cy-5,.1],...along(0,.1,1,2,14)],'#2f7a45',up]]);
  for(let i=0;i<12;i++)art+=onTop(9.6+i*1.4,cy-4,1.4,8,.15,tone(i===0||i===11?'#2c6b3b':i%2?'#3f9150':'#4aa35c',glow?1.35:1));
  art+=lines(Array.from({length:11},(_,i)=>[[11+i*1.4,cy-4,.17],[11+i*1.4,cy+4,.17]]),on('#ffffff'),.12)+line([[9.6,cy-4,.17],[26.4,cy-4,.17],[26.4,cy+4,.17],[9.6,cy+4,.17],[9.6,cy-4,.17]],on('#ffffff'),.2);
  art+=word('COLORADO',(a,b)=>[10.8-b*.5,cy+3.6-a*.62,.18],on('#e3c56f'),.17)+word('BUFFALOES',(a,b)=>[25.2+b*.5,cy-3.7+a*.56,.18],on('#e3c56f'),.17);
  // A running buffalo at midfield.
  art+=paint([[-1.5,.5],[-1.35,-.2],[-.6,-.55],[.3,-1],[1,-.75],[1.5,-.2],[1.7,.35],[1.25,.6],[.9,.35],[.75,1],[.45,1],[.4,.4],[-.5,.3],[-.8,1],[-1.1,1],[-1,.2]].map(([a,b])=>[18+a,cy+b,.18]),on('#1c1a17'));
  for(const x of [9.3,26.9])art+=line([[x,cy,.1],[x,cy,1]],on('#ffd84d'),.2)+lines([[[x,cy-.9,2.6],[x,cy-.9,1],[x,cy+.9,1],[x,cy+.9,2.6]]],on('#ffd84d'),.18);
  // The lower horseshoe behind a black wall.
  art+=form([...band(.1,.1,.3,1,'#1d1d1f',{wall:-1}),...band(.3,1,5.2,3.5,seats),...band(5.2,3.5,5.8,3.5,cream)])+aisles([.09,.24,.39,.54,.69,.84,1,1.14,1.28,1.42,1.57,1.71,1.86,2,2.16,2.32,2.48,2.64,2.8],.3,1,5.2,3.5)+line(along(2.8,2.28,.02,2.98,60),tone('#e6dcc0'),.2);
  // The hall at the open end, with two gables and the video board.
  art+=hall(1.4,cy-7.4,3.6,14.8,4.8,1.4,true)+glassSide(cy-6.8,2.9,13.6,1.1,5.03,13)+glassSide(cy-6.8,.9,13.6,1.2,5.03,13);
  for(const y of [cy-6.6,cy+3])art+=form([[[[5.3,y,4.6],[5.3,y+3.6,4.6],[5.3,y+1.8,6.6]],stone,[1,0,0]],[[[5.4,y+3.8,4.4],[5.4,y+1.8,6.7],[2.9,y+1.8,6.7],[2.9,y+3.8,4.4]],'#a84a34',[0,1,1]],[[[5.4,y-.2,4.4],[5.4,y+1.8,6.7],[2.9,y+1.8,6.7],[2.9,y-.2,4.4]],tile,[0,-1,1]]]);
  art+=box(4.2,cy-2.9,.8,5.8,3.7,'#23282b','#23282b',5.9)+onSide(cy-2.5,6.3,5,2.9,5.03,on(lit?'#ffd257':'#cfa63f'))+onSide(cy-1.1,6.9,2.2,1.7,5.05,on('#1c1a17'));
  // Three flags over the board, with Colorado's in the middle.
  for(const k of [-2,0,2]){
   const y=cy+k,cloth=(from,to,color)=>paint([[0,to],[.8,to+.18],[1.6,to-.06],[2.4,to+.1],[2.4,from+.1],[1.6,from-.06],[.8,from+.18],[0,from]].map(([a,z])=>[4.6+a,y,z]),on(color));
   art+=line([[4.6,y,9.6],[4.6,y,14.2]],tone('#dfe6e4'),.18)+(k?cloth(12.7,14.1,'#ffc83d'):cloth(12.7,14.1,'#2f62b8')+cloth(13.16,13.64,'#ffffff')+line([[5.75,y,13.72],[5.3,y,13.72],[5.2,y,13.42],[5.35,y,13.14],[5.75,y,13.14]],on('#d8342c'),.26));
  }
  art+=form([[[[8.4,cy-3.8,.8],[8.4,cy+3.8,.8],[5.6,cy+3.8,2.4],[5.6,cy-3.8,2.4]],'#b9bcb6',up],[[[8.4,cy+3.8,0],[8.4,cy+3.8,.8],[5.6,cy+3.8,2.4],[5.6,cy+3.8,0]],'#8d918b',[0,1,0]],[[[8.4,cy-3.8,0],[8.4,cy+3.8,0],[8.4,cy+3.8,.8],[8.4,cy-3.8,.8]],'#1d1d1f',[1,0,0]]]);
  // From outside: brick between pale piers.
  art+=form([...band(5.8,0,5.8,3.5,i=>i%2?stone:'#b68b6e',{from:1.08,wall:1,n:72}),[[[9,cy+5,0],[9,cy+10.8,0],[9,cy+10.8,3.5],[9,cy+5.3,1]],stoneDark,[-1,0,0]]]);
  art+=lines(Array.from({length:25},(_,i)=>1.34+i*.068).map(u=>[spot(u,5.86,.1),spot(u,5.86,3.4)]),tone(cream,.92),.3)+line(along(5.86,3.45,1.32,3,50),tone(cream),.35);
  // The west boxes stand on the near stand under a long tile roof.
  art+=box(12,cy+9,10,2.6,5,stone)+glassFront(12.4,3.2,9.2,1.2,cy+11.63,9)+glassFront(12.4,1,9.2,1.3,cy+11.63,9)+form(gable(11.7,cy+8.7,10.6,3.2,5,1.1,tile,stone));
  // Floodlights on tall masts.
  const mast=(x,y,z)=>line([[x,y,3.4],[x,y,z]],tone('#aab6b8'),.36)+onFront(x-1.2,z-.4,2.4,1.9,y,glow?'#fffbe0':tone('#dfe6e4'));
  return art+mast(9.8,cy+10.4,10.4)+mast(35.6,cy+2.6,9.4)+tree(3.4,27.6,.9)+tree(34.6,27.4,1)+tree(37,24.4,.8)}},
 // Pearl Street Mall: the stepped stone courthouse behind its fountain, shops
 // on both sides, and the brick street with its lamps and banners.
 pearl:{lot:[38,29],ground:'#9e6253',scale:1.25,draw({form,tone,glow,glass,shop}){
  const on=(hex,by)=>glow?hex:tone(hex,by),front=y=>(a,z)=>[a,y,z],stone='#d2a878',top='#bfa78a',cx=18.8;
  // The lawn, the walk to the door and the pattern of the bricks.
  let art=paint([[10.2,11,.02],[27.6,11,.02],[27.6,19,.02],[10.2,19,.02]],tone('#6f9a4e'))+paint([[16.2,12,.03],[21.4,12,.03],[21.4,14,.03],[23.4,19,.03],[14.2,19,.03],[16.2,14,.03]],tone('#cbb79c'))+lines([...[20.2,23.8,27.4].map(y=>[[.2,y,.03],[37.8,y,.03]]),...Array.from({length:9},(_,i)=>[[2.6+i*4.1,20.2,.03],[2.6+i*4.1,27.4,.03]])],tone('#c08a74'),.13);
  art+=paint(oval(19,23.8,2.5,2.1,.04,20),tone('#d4c3ab'))+lines([0,1,2,3,4].map(k=>Array.from({length:13},(_,i)=>{const a=k*Math.PI*.4+i*Math.PI/15-.3,r=.7+1*Math.abs(Math.sin(i*Math.PI/12));return [19+r*1.1*Math.cos(a),23.8+r*.95*Math.sin(a),.05]})),tone('#9a5a4a'),.13);
  art+=panes([[[27.2,6.6,.03],[30.4,5.6,.03],[30.4,10,.03],[27.2,11,.03]]],shadow);
  // Buildings along the next street.
  const back=(x,y,w,d,h,c)=>form(prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],0,h,c,'#8f8c86'))+panes(grid((a,z)=>[x+w+.02,a,z],y+.4,.8,d-.8,h-1.2,4,2,.5,.65),glass);
  art+=back(1,1.6,8,6.6,5,'#b98f62')+back(28.6,1.4,8.6,6.6,6.2,'#a7674c');
  // The courthouse, a step at a time, from the wings to the clock.
  // Each step stands `low` high behind its own front slab.
  const slab=(w,y0,y1,z,h)=>form(prism([[cx-w,y0],[cx+w,y0],[cx+w,y1],[cx-w,y1]],z,h-z,stone,top)),step=(w,y0,y1,h,low)=>slab(w,5.4,y0,low,h)+slab(w,y0,y1,0,h);
  art+=slab(8.6,5.8,10.4,0,7.6)+step(6.5,10.4,10.8,8.9,7.6)+step(4.5,10.8,11.1,10,8.9);
  const rows=(a,y,w,n)=>Array.from({length:n},(_,i)=>patch(front(y),cx+a,.8+i*2.3,w,1.6));
  art+=panes([[-8,10.42,3],[-6.1,10.82,3],[5,10.82,3],[6.9,10.42,3]].map(([a,y,n])=>patch(front(y),cx+a,.6,1.1,n*2.3-.1)),tone('#a9a7a2'))+panes([[-8,10.42,3],[-6.1,10.82,3],[5,10.82,3],[6.9,10.42,3]].flatMap(([a,y,n])=>rows(a,y,1.1,n)),glass);
  art+=panes(grid((a,z)=>[cx+8.62,a,z],6,.6,4.2,6.6,3,3,.45,.7),glass);
  art+=step(3.1,11.1,11.6,13,10)+panes([-4.1,3.35].map(a=>patch(front(11.12),cx+a,.8,.75,8.2)),tone('#a9a7a2'))+panes([-4.1,3.35].flatMap(a=>rows(a,11.14,.75,3).concat([patch(front(11.14),cx+a,7.6,.75,1.2)])),glass);
  art+=step(1.5,11.6,12,13.8,13)+panes([patch(front(12.02),cx-.55,5.4,1.1,6)],tone('#a9a7a2'))+panes([5.6,7.7,9.8].map(z=>patch(front(12.04),cx-.55,z,1.1,1.5)),glass);
  art+=lines([[-3.05,-1.5,11.62],[1.5,3.05,11.62]].flatMap(([a,b,y])=>[12.2].map(z=>[[cx+a,y,z],[cx+b,y,z]])).concat([[[cx-2.3,11.62,1],[cx-2.3,11.62,12]],[[cx+2.3,11.62,1],[cx+2.3,11.62,12]]]),tone('#b98f60'),.14);
  art+=paint(oval(0,0,.92,.92,0,16).map(([u,v])=>[cx+u,12.04,12.6+v]),on('#f0e2c6',.95))+lines([[[cx,12.06,12.6],[cx,12.06,13.2]],[[cx,12.06,12.6],[cx+.45,12.06,12.4]]],tone('#5a4632'),.16);
  // The door under its carved panel, with a flag on each side.
  art+=form(prism([[cx-2,11.6],[cx+2,11.6],[cx+2,12.8],[cx-2,12.8]],0,4.8,stone,top))+panes([patch(front(12.82),cx-1.2,3.3,2.4,1.2)],tone('#ecdcc0'))+panes([patch(front(12.82),cx-1,0,2,2.9)],glow?'#ffd98a':tone('#3d5563'))+lines([[[cx,12.84,0],[cx,12.84,2.9]],[[cx-.9,12.84,3.9],[cx-.3,12.84,3.6],[cx+.3,12.84,4.1],[cx+.9,12.84,3.7]]],tone('#a8875c'),.13);
  art+=[[-1.75,'#b33a35','#f0ece2'],[1.75,'#2f5f9e','#e8c24a']].map(([a,c,d])=>line([[cx+a,12.85,1.6],[cx+a*1.45,13.9,3.6]],tone('#e6dfd0'),.13)+paint([[cx+a*1.45,13.9,3.6],[cx+a*1.45,13.9,2],[cx+a*1.2,13.3,1.5],[cx+a*1.2,13.3,2.6]],on(c,.95))+line([[cx+a*1.42,13.86,2.9],[cx+a*1.22,13.36,2.2]],on(d,.95),.18)).join('');
  // Two junipers and the ring of water jets.
  art+=pines([[13,13.6,1.35],[24.6,13.6,1.35]],tone,'#5f7a56');
  const fx=18.8,fy=16.6;
  art+=form([...ring(fx,fy,[2.7,1.9],0,[2.7,1.9],.55,'#c9b393',{n:18}),disc(fx,fy,2.7,1.9,.55,'#dccbb0',18)])+paint(oval(fx,fy,2.3,1.55,.57,18),on('#4fa3cc',.95))+lines(Array.from({length:9},(_,i)=>i*2*Math.PI/9).map(a=>Array.from({length:6},(_,k)=>{const r=1-k*.17;return [fx+2.2*r*Math.cos(a),fy+1.5*r*Math.sin(a),.6+7*k*.2*(1-k*.17)*.9]})),on('#d9f1fa',1),.13);
  // Shops on either side of it.
  const put=(x,w,h,c,o)=>shop(frame(x,17.4),0,0,w,7.6,h,c,o);
  art+=put(.8,4.6,5.4,'#a8573f',{awning:'#2f7f74',floors:2})+put(5.4,4.2,4.8,'#cda86c',{awning:'#b23a35',floors:2,trim:'#8f5a3c'})+put(28.4,4.6,7.4,'#94503c',{awning:'#d99a3a',floors:3,arched:true})+put(33,4.4,5.4,'#c97f56',{awning:'#3b6ea8',floors:2});
  // Lamps with four globes and banners, on blocks of stone.
  const lamp=(x,y,a,b)=>form(prism([[x-.5,y-.45],[x+.5,y-.45],[x+.5,y+.45],[x-.5,y+.45]],0,1.3,'#d6bf98'))+line([[x,y,1.3],[x,y,6.2]],tone('#23292c'),.34)+panes([[[x-1.25,y,5.7],[x-.25,y,5.7],[x-.25,y,3.4],[x-1.25,y,3.4]]],on(a,.95))+panes([[[x+.25,y,5.7],[x+1.25,y,5.7],[x+1.25,y,3.4],[x+.25,y,3.4]]],on(b,.95))+lines([[-.75,-.2],[.75,.2],[-.3,.6],[.35,-.6]].map(([u,v])=>[[x+u,y+v,3],[x+u,y+v,3.01]]),glow?'#fff3c4':tone('#f1f0ea'),.62);
  // A kiosk with a red roof, golden trees, and planters.
  art+=grove([[11.6,20.2,.72,'#d79a3c'],[25.8,20.2,.72,'#cc7a34'],[2.4,20.4,.65,'#cc7a34']],tone)+lamp(7.6,21,'#b5367a','#2f6fb0')+lamp(29.4,21.2,'#2f8f78','#d9812e');
  art+=panes([oval(35.4,23.8,2,1.4,.05,8)],shadow)+lines([[33.2,23.2],[35.2,24.8],[36.8,23.6]].map(([x,y])=>[[x,y,0],[x,y,2.6]]),tone('#7d3a30'),.3)+form(ring(35,23.6,[2.5,2.1],2.5,[.6,.5],3.7,i=>i%2?'#b8453a':'#a83c32',{n:8}).concat(ring(35,23.6,[.7,.6],3.7,[.7,.6],4.1,'#e8dcc4',{n:8}),ring(35,23.6,[1,.85],4.1,[.05,.05],4.9,'#b8453a',{n:8})));
  return art+lamp(6,26.6,'#2f8f78','#d9812e')+lamp(26.8,26.6,'#b5367a','#2f6fb0')+grove([[13,26.8,.7,'#d79a3c'],[32.6,27.6,.65,'#cc7a34']],tone)}},
 // Chautauqua Park: the Flatirons leaning on their dark hillside, the
 // auditorium with its two towers, and the dining hall across the green.
 chautauqua:{lot:[38,31],ground:'#7fa653',scale:1.35,draw({form,tone,glow,glass,rock}){
  const f=frame(19,9.6,.5),on=(hex,by)=>glow?hex:tone(hex,by),white='#f4ede2',tan='#c79d82',roof='#6f655f';
  // The hillside, then each slab: its shaded edge, its face and its cracks.
  let art=rock([[.8,14.4],[.8,.8],[37.2,.8],[37.2,9],[27,12],[13,15]],[[2.6,8.4,4.6],[3.6,1.8,9],[34.6,1.6,7],[34.6,5,4],[25,7.4,4.4],[12.6,9.4,4.4]],['#4f7a55','#466d4c','#5a865d','#3f6446']);
  const iron=(a,o,face,ridge,cracks,color)=>{
   const at=(du,dz)=>([u,z])=>f(a+u+du,o-z*.42,z<2?z:z+dz),put=at(0,0);
   return panes([face.map(at(1.3,-.7))],tone('#694c44'))+paint(face.map(put),tone(color,1))+paint(ridge.map(put),tone(color,.84))+lines(cracks.map(c=>c.map(put)),tone('#81615a'),.14)};
  const trees=list=>pines(list.map(([x,y,z,s])=>[x-.629*z,y-1.003*z,s]),tone,'#3d6b4c');
  art+=trees([[5,4.6,8.4,.8],[9.4,3.4,8.6,.85],[18.6,3,8,.85],[27.4,2.8,7.4,.85],[33.4,2.6,7,.8],[36,5.4,3.6,.8]]);
  art+=iron(-15.6,1.8,[[0,1.4],[1.6,3.4],[2,5],[4,7.4],[4.6,9],[6.8,11.6],[7.7,11],[7.4,8.4],[7.9,6],[6.8,1.2]],[[4.6,1.3],[6.8,11.6],[7.7,11],[7.4,8.4],[7.9,6],[6.8,1.2]],[[[1.4,1.6],[4.8,8.2]],[[2.2,3.6],[5.2,4.8]],[[3,1.6],[5.4,7]]],'#a98a7e');
  art+=iron(-6.8,.8,[[0,1.8],[1.4,4.4],[2.6,5.4],[3.2,7.6],[5,9.8],[5.4,11.6],[7.4,14.2],[8.7,14.4],[9,11.6],[8.6,9.6],[9.4,7],[8.4,1.6]],[[6,1.7],[8,14.3],[8.7,14.4],[9,11.6],[8.6,9.6],[9.4,7],[8.4,1.6]],[[[1.8,2],[5.8,10.6]],[[3.4,1.8],[7,11.4]],[[2.6,5],[5.6,6.4]],[[4.4,8.6],[7.2,9.4]],[[4.8,1.8],[6.4,6.8]]],'#b39385');
  art+=iron(4,1.4,[[0,1.6],[1.6,3.8],[2.2,5.8],[4.2,8],[5,10.2],[7.4,13],[8.6,12.8],[8.4,10],[9.2,7.4],[8.6,1.2]],[[6,1.4],[7.8,12.9],[8.6,12.8],[8.4,10],[9.2,7.4],[8.6,1.2]],[[[1.6,1.8],[5.6,9.4]],[[3.2,1.6],[6.8,10]],[[2.4,4.6],[5.4,5.8]],[[4.6,1.6],[6.2,6.2]]],'#a98a7e');
  art+=iron(12.6,1.6,[[0,1.4],[1.4,4],[2.6,5],[4.4,8.2],[5.6,8],[5.4,5.6],[5.8,1]],[[3.8,1.1],[5,8.1],[5.6,8],[5.4,5.6],[5.8,1]],[[[1.2,1.6],[4.2,6.8]],[[2.4,1.4],[4.4,5]]],'#b39385');
  art+=trees([[3,12.4,1.6,.95],[6.6,12.6,1.2,1],[9.6,13,.8,.9],[13,12.6,1.4,1.05],[16.2,12,1.2,.95],[19.4,11.6,1,1.05],[22.4,11.4,1.6,.95],[25.4,10.6,1.6,1],[28,10.6,1,.9],[30.4,9.6,1.8,1],[33,9.4,1,.95],[35.4,8.6,1.2,.9],[23.4,13.6,0,.85],[27.6,12.8,0,.95],[31.6,11.8,0,.85],[35.4,10.8,0,.9]]);
  // Paths over the green.
  art+=paint([[21.8,30.8,.03],[26.4,30.8,.03],[25.4,26.6,.03],[22.8,26.6,.03]],tone('#cdbb9f'))+paint([[22.8,27.6,.03],[22.8,28.8,.03],[10.4,28.2,.03],[10.4,27,.03]],tone('#cdbb9f'));
  // The auditorium: a barn with a white pediment between two open towers.
  const g=frame(17.6,26,.1),put=onWall(g,.03);
  art+=panes([[g(13,0,.03),g(16.8,-1.4,.03),g(16.8,-9,.03),g(13,-9,.03)]],shadow);
  art+=form(block(g,-2.8,-1.6,18.6,6,0,2.9,tan))+form(pitched(g,-3.2,-1.2,19.4,6.8,2.9,1.4,roof,roof,{hip:3}))+panes([-2.3,14].map(a=>arch(onWall(g,-1.57),a,.2,1.3,2.2)),glass)+line([g(-2.8,-1.55,2.75),g(15.8,-1.55,2.75)],tone(white),.24);
  art+=form(block(g,.9,0,11.2,9.6,0,5.2,tan).concat([[[g(.9,0,5.2),g(12.1,0,5.2),g(6.5,0,8.2)],tan,[0,1,0]]]))+form(pitched(g,.3,.5,12.4,10.6,5,3.3,roof,roof,{across:true}).slice(0,2));
  art+=lines([[g(.3,.55,5),g(6.5,.55,8.3),g(12.7,.55,5)],[g(.9,.05,5.1),g(12.1,.05,5.1)]],tone(white),.36)+paint(patch(put,3.1,.1,6.8,3.7),tone(white,.96))+panes([3.6,5.6,7.6].map(a=>arch(onWall(g,.05),a,.1,1.7,3)),glow?'#ffd98a':tone('#b0856c'))+[[4,4.4],[6.5,4.4],[9,4.4],[6.5,6.4]].map(([a,z])=>paint(oval(0,0,.52,.5,0,12).map(([u,v])=>put(a+u,z+v)),tone(white))+paint(oval(0,0,.34,.32,0,10).map(([u,v])=>onWall(g,.05)(a+u,z+v)),glass)).join('');
  for(const a of [-1.3,11.7]){
   art+=form(block(g,a,.4,2.7,2.7,0,5.4,tan))+form(block(g,a+.05,.35,2.6,2.6,5.4,3,'#9a5a40'))+line([g(a,.45,5.4),g(a+2.7,.45,5.4),g(a+2.7,-2.3,5.4)],tone(white),.34)+panes([.35,1.4].map(u=>arch(onWall(g,.38),a+u,5.9,.9,1.9)),glow?'#ffd98a':tone('#2c2320'))+panes([arch((o,z)=>g(a+2.68,-o,z),.5,5.9,1.3,1.9)],glow?'#e8b765':tone('#231c1a'))+panes([patch(onWall(g,.43),a+.75,.1,1.2,2.2)],tone(white))+form(pitched(g,a-.55,.95,3.8,3.8,8.4,1,'#535859','#535859',{hip:1.6}))+line([g(a-.55,.97,8.4),g(a+3.25,.97,8.4),g(a+3.25,-2.85,8.4)],tone(white,.95),.18);
  }
  // The dining hall: a white porch of arched windows under a wide gable.
  const h=frame(2.4,25.6,.1);
  art+=panes([[h(8.6,0,.03),h(10.6,-.8,.03),h(10.6,-5.4,.03),h(8.6,-5.4,.03)]],shadow)+form(block(h,0,0,8.6,5.6,0,3.2,white))+panes([patch(onWall(h,.02),.2,.1,8.2,.9)],tone('#a9b0ac'))+panes(Array.from({length:6},(_,i)=>arch(onWall(h,.03),.4+i*1.36,1.3,.85,1.5)),glow?'#ffd98a':tone('#5b6a70'))+form(pitched(h,-.5,.6,9.6,6.8,3.1,2.5,'#8b847c','#e2b27c'))+form(block(h,6,.2,1.7,1.7,3.2,2.6,'#8a4f38'))+panes([patch(onWall(h,.22),6.25,4.3,1.2,1.2)],glow?'#ffd98a':tone('#dfe6e4'))+form(pitched(h,5.6,.6,2.5,2.5,5.7,.8,'#7b746d','#7b746d',{hip:1.2}));
  // The stone wall along the road, open at the gate.
  art+=form([[1,20.6],[27.6,37]].flatMap(([a,b])=>prism([[a,29.4],[b,29.4],[b,30.1],[a,30.1]],0,.8,'#b58468','#cda58c')).concat([20.6,26.6].flatMap(a=>prism([[a,29.2],[a+1,29.2],[a+1,30.3],[a,30.3]],0,1.7,'#a87659','#cda58c'))));
  return art+grove([[13.4,27.6,.6],[35.6,26.4,.7],[33.4,22,.75]],tone,'#6f9a4c')}},
 // Boulder Reservoir: the red and black sign, the long floating dock, reeds
 // along the golden shore, and sails in front of the foothills.
 reservoir:{lot:[38,29],ground:'#b8a45f',scale:1.2,draw({form,tone,glow,glass,rock,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),bright=glow?1.25:1;
  // Blue foothills far off, a dry mesa nearer, and golden trees on that shore.
  let art=rock([[.8,6.4],[.8,.8],[22,.8],[24,2.6],[12,4]],[[3,4.4,2.4],[4,1.8,3.6],[18,1.4,3],[19.4,2.2,2.2],[11.4,3,2.8]],['#6c8296','#62788c','#768ca0','#5d7286'],{peak:[8.6,2.2,5.4]})+rock([[19,2],[23,.8],[37.2,.8],[37.2,3.6],[28,4.2],[21,3.6]],[[22.4,2,1.6],[24.4,1.4,2.6],[33,1.4,2.4],[33.6,2.6,1.4],[28,3.2,1.8],[23.4,3,1.5]],['#a08f63','#93835a','#ac9b6d','#8b7c55'],{peak:[28.4,2,3.8]});
  // The water runs off to the right, paler along the shore.
  const shore=[[1.2,12.6],[6,7.4],[14,5.2],[24,4.6],[37.9,4.2],[37.9,18.6],[31,19.8],[25,22],[19,21.2],[13,22.8],[7,21],[3,17.6]],inset=(by,z,c)=>paint(shore.map(([x,y])=>[x>37?x:21+(x-21)*by,13.4+(y-13.4)*by,z]),tone(c,bright));
  art+=paint(shore.map(([x,y])=>[x>37?x:21+(x-21)*1.035,13.4+(y-13.4)*1.06,.03]),tone('#d8c79a'))+inset(1,.04,'#4d9cc6')+inset(.92,.05,'#357fb5')+inset(.66,.06,'#2b6ba3')+lines([[8,11.4,2],[14,8.6,2.6],[29,7.6,2.4],[31.4,13.6,2.6],[25.6,17.4,2],[10.4,17.4,1.8],[20,7.4,1.8]].map(([x,y,w])=>[[x,y,.07],[x+w,y,.07]]),on('#9fd3e8',.95),.15);
  art+=grove([[13.6,4.4,.5],[16.4,4.2,.45],[19.2,4,.5],[31,3.6,.5],[33.8,3.4,.45],[36.4,3.2,.5]],tone,'#d2a03c');
  // The hill of sagebrush on the left.
  art+=rock([[.8,13],[.8,6.4],[4.4,6.6],[7,8],[5,10.8]],[[1.4,11.4,1.2],[1.6,7.4,2.6],[4,7.4,2.4],[5.4,8.4,1.3],[4,10,1.2]],['#8d9465','#7f865b','#989f6e','#767d55'])+panes([[2.2,8.4,2.7],[3.6,8,2.6],[2.6,10,2.2],[4.4,9.2,1.9]].map(([x,y,z])=>oval(0,0,1,1,0,7).map(([u,v])=>[x+u*.6,y,z+v*.5])),tone('#66774f'));
  // Boats, a rowing eight and the buoys of a race.
  art+=boat(9.6,9.9,'#f5f1e6',{sail:'#e2574c',size:.95})+boat(26.6,8.6,'#2f5f9e',{sail:'#f5f1e6',size:.9})+boat(33.4,10.4,'#f5f1e6',{sail:'#f0b83c',size:-.85});
  art+=line([[25,14.6,.25],[33.4,14.6,.25]],tone('#f3efe4',1),.34)+lines(Array.from({length:8},(_,i)=>[[26+i*.9,14.6,.3],[26+i*.9+(i%2?.5:-.1),14.6+(i%2?1.5:-1.5),.2]]),tone('#e9e4d6'),.09)+lines(Array.from({length:8},(_,i)=>[[26+i*.9,14.6,.4],[26+i*.9,14.6,.85]]),on('#c9a23a',1),.36);
  art+=[[8.4,14.8],[21.6,10],[29.6,17]].map(([x,y])=>form(ring(x,y,[.75,.75],.05,[.06,.06],1.7,glow?'!#ff9a4a':'#f07f2f',{n:4}))).join('');
  // The floating dock, straight out from the beach.
  const d=frame(15.9,22.9),deck=(a,b,o,p)=>block(d,a,o,b-a,o-p,.05,.32,'#a58f6c','#d9c7a0');
  art+=paint([d(-.5,0,.05),d(1.3,-.2,.05),d(1.3,-12,.05),d(-.5,-12,.05)],shadow)+form(deck(-2.4,2.4,-11.6,-13.2))+form(deck(-.75,.75,1.2,-11.6))+lines(Array.from({length:9},(_,i)=>[d(-.75,-.2-i*1.35,.38),d(.75,-.2-i*1.35,.38)]).concat([[d(-.8,-11.6,.38),d(-.8,-13.2,.38)],[d(.8,-11.6,.38),d(.8,-13.2,.38)]]),tone('#a58f6c'),.13)+lines([-1.6,-5.2,-8.8].flatMap(o=>[-.8,.8].map(a=>[d(a,o,0),d(a,o,1)])),tone('#75603f'),.24)+boat(18.1,14.8,'#3fae8f',{size:-.7})+boat(13.6,17,'#e2574c',{size:.7});
  // Reeds and green shallows.
  art+=panes([oval(27.6,21.2,2.4,.7,.07,10),oval(9.4,21.4,1.9,.6,.07,10)],tone('#97a63f'))+lines([[26,21.4],[26.6,20.9],[27.3,21.5],[28,20.9],[28.8,21.3],[29.6,20.7],[31.4,20.3],[32.2,20],[8,21.3],[8.7,21.7],[9.6,21.2],[10.3,21.8]].map(([x,y],i)=>[[x,y,0],[x+.15,y,1.1+(i%3)*.35]]),tone('#4f6f3a'),.17);
  // The beach, its lifeguard and the boathouse.
  art+=paint([[4.4,20.4,.06],[8,22.2,.06],[13.4,23.8,.06],[18,22.6,.06],[19.6,24.6,.06],[14,26.4,.06],[7,25.4,.06],[3.4,22.8,.06]],tone('#e6d6a6'))+lines([[14.4,23.6],[15.4,23.6],[14.4,24.6],[15.4,24.6]].map(([x,y])=>[[x,y,0],[x+(14.9-x)*.4,y+(24.1-y)*.4,2]]),tone('#f3efe4'),.17)+form(prism([[14.4,23.7],[15.4,23.7],[15.4,24.5],[14.4,24.5]],2,.25,'#e2574c'))+line([[14.9,24.1,2.4],[14.9,24.1,3.1]],on('#e2574c',1),.42)+line([[14.9,24.1,3.5],[14.9,24.1,3.51]],on('#e6b894',1),.4);
  const b=frame(3.6,27.4);
  art+=panes([[[12.4,27.4,.03],[14,26.8,.03],[14,24.2,.03],[12.4,24.6,.03]]],shadow)+form(block(b,0,0,8.8,3,0,2.3,'#9a7450'))+panes(grid(onWall(b,.02),.3,.2,8.2,1.8,5,1,.8,.95),glass)+form([[[b(-.6,.9,2.3),b(9.4,.9,2.3),b(9.4,-3.4,3.7),b(-.6,-3.4,3.7)],'#6d8f94',[0,.3,1]],[[b(9.4,.9,2.3),b(9.4,-3.4,3.7),b(9.4,-3.4,3.4),b(9.4,.9,2)],'#5a7a80',[1,0,0]],[[b(-.6,.9,2.3),b(9.4,.9,2.3),b(9.4,.9,2),b(-.6,.9,2)],'#5a7a80',[0,1,0]]]);
  // The sign: a red frame of mesh, a dark board and a bent beam.
  const y=26.6,s=(a,z,o=0)=>[23+a,y+o,z],bar=(points,o,c,by)=>paint(points.map(([a,z])=>s(a,z,o)),tone(c,by));
  art+=panes([[[26,26.4,.04],[29.4,25.6,.04],[30.6,25.6,.04],[27.6,26.8,.04]],[[33,26.4,.04],[36,25.8,.04],[36.4,26.2,.04],[33.6,26.8,.04]]],shadow);
  art+=bar([[2.9,0],[6.2,0],[6.2,8],[2.9,8.3]],0,'#d9522e',1)+bar([[3.35,1.4],[5.75,1.4],[5.75,7.6],[3.35,7.8]],.02,'#b8a45f',.95)+lines([...[4.15,4.95].map(a=>[s(a,1.4,.03),s(a,7.7,.03)]),...[2.6,3.8,5,6.2].map(z=>[s(3.35,z,.03),s(5.75,z,.03)])],tone('#d9522e',.85),.12);
  art+=form(prism([[32.2,y-.2],[33.3,y-.2],[33.3,y+.5],[32.2,y+.5]],0,.1,'#2b3135'))+bar([[9.4,0],[10.6,0],[11.3,6],[9.9,6]],.3,'#2d3539',1)+bar([[-.2,8.05],[9.9,6.1],[13.6,6.5],[13.6,7.2],[9.9,6.9],[-.2,9.05]],.32,'#39434a',1)+bar([[-.2,9.05],[9.9,6.9],[13.6,7.2],[13.4,7.45],[9.9,7.2],[0,9.35]],.32,'#6d7a80',1);
  art+=bar([[-.4,1.9],[9.2,1.9],[9.2,4.5],[-.4,5.6]],.5,'#262e33',1)+line([s(-.4,2.2,.52),s(9.2,2.2,.52)],on('#d9522e',1),.16)+word('BOULDER',(u,v)=>s(.15+u*.56,3.95+v*.42,.54),on('#ffffff',1),.17)+word('RESERVOIR',(u,v)=>s(.15+u*.62,2.6+v*.5,.54),on('#ffffff',1),.18);
  return art+grove([[36.6,23,.6,'#d2a03c'],[20.6,27.8,.55,'#8f9f4c']],tone)}}
}));
