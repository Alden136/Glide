// The places of Colorado Springs.
addSights(({paint,onTop,onFront,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,block,pitched,onWall,patch,grid,flatly,grove,pines,word,beasts,spotlight})=>({
 // Ford Amphitheater: a stage of black steel on four brick towers, open at the
 // back toward Pikes Peak. Seats fan out from it and climb to a row of fire
 // pits, the lawn and the restaurant on the rim.
 ford:{lot:[39,32],ground:'#93875f',scale:1.4,beams:[[5.4,11.4,10.4],[5.8,20.4,10.4]],draw({form,tone,glow,open,glass,box,car}){
  const on=(hex,by=1)=>glow?hex:tone(hex,by),black='#2f363b',brick='#b4583e',plaster='#bd7053',cream='#d2c1a3',sand='#d6bb8d',brown='#a3714a';
  // The stage has a frame of its own, along its front from the south end and
  // out to the seats. The fan opens from the middle of its front, and its south
  // side is lower than its north side.
  const L=13.4,D=8,f=frame(10.2,23,1.6),span=.97;
  const rise=t=>1-.58*Math.max(0,Math.min(1,(t+.4)/1.2)),high=(r,t)=>r<7?.12:.12+5.1*rise(t)*Math.min(1,(r-7)/12.5);
  const fan=(t,r,z=high(r,t))=>f(L/2-r*Math.sin(t*span)*.74,r*Math.cos(t*span)-.4,z);
  const arc=(a,b,r,z,n=16)=>Array.from({length:n+1},(_,i)=>fan(a+(b-a)*i/n,r,z)),band=(a,b,r,s,z,y,n)=>[...arc(a,b,r,z,n),...arc(a,b,s,y,n).reverse()];
  // Plaster walls on a sandy base, with a cream edge along a flat roof.
  const hall=(g,a,o,w,d,h,color=plaster)=>form([...block(g,a,o,w,d,1,h-1.35,color),...block(g,a-.05,o+.05,w+.1,d+.1,0,1,sand),...block(g,a-.12,o+.12,w+.24,d+.24,h-.35,.35,cream,'#857f74')]);
  const flat=frame(0,0);
  // The plaza by the gate, the road behind the stage, parking, and shadows.
  let art=paint([[7.4,.1,.02],[30,.1,.02],[30,3.6,.02],[20,3.4,.02],[14.6,11.4,.02],[9.6,11.4,.02],[7.4,8,.02]],tone('#a9a08e'))+
   panes([[[.1,6,.02],[2,6,.02],[2.2,23.6,.02],[4.8,24,.02],[5.4,27,.02],[9,28.8,.02],[9,31.9,.02],[.1,31.9,.02]],[[34.4,.1,.02],[38.9,.1,.02],[38.9,27.4,.02],[34.4,27.4,.02]]],tone('#6f7577'))+lines([16.6,19.8,23,26.2].map(y=>[[34.8,y,.03],[38.6,y,.03]]),tone('#b9bdb8'),.14);
  art+=panes([oval(26.5,28,5,.9,.02,12),oval(13,30.4,3,.9,.02,12),oval(33,1.8,1.2,1,.02,10),band(-1.1,1.1,25,20.6,.03,.03)],tone('#7f8a50'))+
   panes([[[9.8,9.8,.03],[14.2,8.6,.03],[14,5.4,.03],[7.4,6,.03],[4,9.4,.03]]],shadow)+pines([[1.4,2.2,.8],[7.7,2.2,.7]],tone,'#3f6b45')+grove([[22.6,1.9,.7],[26.6,2,.65],[32.4,2.2,.6]],tone);
  // The low rooms on the north side of the stage, and the gate.
  art+=hall(flat,3.4,8.4,2.6,6.8,2.8)+panes([[[18.6,4.6,.03],[20.4,3.8,.03],[20.4,.8,.03],[18.6,1.4,.03]]],shadow)+hall(flat,12.2,4.6,6.4,3.2,3.6)+panes(grid(onWall(flat,4.72),12.7,.15,5.4,2.4,4,1,.84,.96),glass)+
   form([...block(flat,10.3,4.9,2.1,3.7,0,1,sand),...block(flat,10.35,4.85,2,3.6,1,3.6,brick),...block(flat,10.2,5,2.3,3.9,4.6,.4,cream,'#857f74')]);
  // The slope of grass under the seats, and the wall at their south end.
  const slope=Array.from({length:18},(_,i)=>{const a=-1.05+2.1*i/18,b=a+2.1/18,u=fan(b,23,0),v=fan(a,23,0);return [[fan(a,20.6),fan(b,20.6),u,v],'#929d5b',[u[0]+v[0]-24,u[1]+v[1]-33,4]]});
  art+=form(slope)+form([[[fan(1.05,7,0),fan(1.05,20.6,0),fan(1.05,20.6),fan(1.05,7)],sand,[-1,1,0]]]);
  // The lawn, the fire pits below it, and the rows of seats with their aisles.
  art+=paint(band(-1.05,1.05,16.6,20.6),tone('#559a50'))+panes([0,2,4,6].map(i=>band(-1.05+i*.3,-1.05+(i+1)*.3,16.6,20.6,undefined,undefined,4)),tone('#5fa658'))+
   paint(band(-1.05,1.05,14.2,16.6),tone('#c0b196'))+paint(band(-1.05,1.05,6.9,14.2),tone('#6d787e'))+panes(Array.from({length:9},(_,i)=>band(-1.05,1.05,7.1+i*.8,7.5+i*.8)),tone('#47525a'))+
   lines([-.63,-.21,.21,.63].map(t=>[fan(t,6.9),fan(t,14.2)]),tone('#b9b3a6'),.46)+lines([-1.05,1.05].map(t=>[fan(t,6.95),fan(t,14.2),fan(t,20.6)]).concat([arc(-1.05,1.05,20.6)]),tone(cream),.32);
  const pits=Array.from({length:11},(_,i)=>-.95+i*.19),near=p=>p[0]*.53+p[1]*.85;
  art+=lines(pits.slice(1).map(t=>[fan(t-.095,14.5),fan(t-.095,16.5)]).concat([arc(-1.05,1.05,16.6)]),tone('#968a74'),.34)+pits.map(t=>{
   const [x,y,z]=fan(t,15.1),seat=k=>{const p=fan(t+k,15.95);return [near(p),line([[p[0],p[1],p[2]+.16],[p[0],p[1],p[2]+.34]],tone(brown),.44)]};
   return [seat(-.05),seat(.05),[near([x,y]),(glow?paint(oval(x,y,1,.85,z+.05,12),'#ffb45a','opacity=".38" '):'')+paint(oval(x,y,.46,.4,z+.2,8),tone('#5b554c'))+(open?paint([[x-.24,y,z+.22],[x+.24,y,z+.22],[x+.05,y,z+.9]],glow?'#ffc163':tone('#ee9a45')):'')]].sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('')}).join('');
  // The floor before the stage with rows of its own, and the sound desk.
  art+=paint([f(L,0,.05),...arc(-1.05,1.05,6.95),f(0,0,.05)],tone('#9b9d98'))+panes([4.3,5.1,5.9].map(r=>band(-.72,.72,r,r+.36,.1,.1)),tone('#59646a'))+
   panes([[f(L/2-.9,9.5,1.1),f(L/2+1.3,9.5,1.1),f(L/2+1.3,7.6,.7),f(L/2-.9,7.6,.7)]],tone('#8d8f8a'))+form([...block(f,L/2-.7,9.3,1.8,1.4,.8,.75,'#454f55'),...block(f,L/2-.85,9.45,2.1,1.7,1.95,.2,'#dcd6c8')]);
  // A brick tower, and a wall of black steel with crossed braces between two
  // places on it.
  const T=2.1,tower=(a,o)=>form([...block(f,a-.04,o+.04,T+.08,T+.08,0,1.2,sand),...block(f,a,o,T,T,1.2,2.5,brick),...block(f,a-.06,o+.06,T+.12,T+.12,3.7,.25,cream),...block(f,a,o,T,T,3.95,.75,brick),...block(f,a-.12,o+.12,T+.24,T+.24,4.7,.35,cream)])+form(block(f,a+.5,o-.5,T-1,T-1,5.05,1.4,black));
  const braces=(put,list,z,h)=>lines(list.slice(1).flatMap((b,i)=>[[put(list[i],z),put(b,z+h)],[put(list[i],z+h),put(b,z)],[put(b,z),put(b,z+h)]]).concat([[put(list[0],z),put(list.at(-1),z)]]),tone('#59656c'),.17);
  // The stage: its floor, the wall and towers behind, and the band.
  art+=form([...block(f,0,0,L,D,0,1.2,sand,'#6d6a64'),...block(f,T,.4-D,L-2*T,.4,1.2,2.4,plaster),...block(f,0,.4-D,L,.4,5.2,3.4,black)])+tower(L-T,T-D)+form(block(f,L-.5,-T,.4,D-2*T,1.2,2.4,plaster))+tower(L-T,0);
  art+=paint([f(.3,-.2,1.23),f(L-T,-.2,1.23),f(L-T,-T,1.23),f(L-.5,-T,1.23),f(L-.5,.5-D,1.23),f(.3,.5-D,1.23)],on('#5f78c4',.62));
  const M=L/2;
  art+=form([...block(f,M+.4,-2.8,2.4,1.9,1.23,.5,'#22272a','#3b444a'),...block(f,M-2.2,-3,1.3,.8,1.23,1.3,'#22272a','#3b444a'),...block(f,M+3.2,-3,1.2,.8,1.23,1.3,'#22272a','#3b444a')])+
   [M+1.1,M+2.1].map(a=>{const p=f(a,-3.2);return form(ring(p[0],p[1],[.5,.5],1.75,[.5,.5],2.4,'#c65b4e',{n:8}).concat([disc(p[0],p[1],.5,.5,2.4,'#efe9dd',8)]))}).join('');
  if(open)art+=[[M-1.5,-.4,'#e8c25a'],[M+.4,-.4,'#e9ecec'],[M+2.3,-.5,'#d0604f']].map(([a,o,c])=>lines([[f(a,o,1.5),f(a,o,2.2)]],tone('#2b3338'),.5)+lines([[f(a,o,2.3),f(a,o,2.9)]],on(c),.62)+lines([[f(a,o,3.35),f(a,o,3.4)]],on('#c99572'),.56)).join('');
  art+=[T+.3,L-T-1].map(a=>form(block(f,a,.3,.8,.7,4.4,2.6,'#22272a'))).join('');
  // Its south side, and the front with a screen over each tower and the sign.
  art+=tower(0,T-D)+form([...block(f,0,-T,.4,D-2*T,1.2,2.2,plaster),...block(f,-.05,-T,.5,D-2*T,0,1.2,sand),...block(f,-.1,-T,.6,D-2*T,3.4,.3,cream)])+paint([f(0,-T,3.7),f(0,T-D,3.7),f(0,T-D,5.2),f(0,-T,5.2)],tone('#1c2124'))+tower(0,0);
  const side=(o,z)=>f(-.02,o,z),front=(a,z)=>f(a,.03,z),roof=a=>a<3.4||a>L-3.4?8.6+.9*Math.min(a+.9,L+.9-a)/4.3:10+.7*(1-Math.abs(a-M)/(M-3.4));
  art+=paint([side(0,5.2),side(-D,5.2),side(-D,8.7),side(0,8.7)],tone(black,.88))+braces(side,[-D,-D/2,0],5.3,3.3)+paint([front(0,6.5),front(L,6.5),front(L,8.7),front(L-3.4,9.4),front(L-3.4,9.9),front(M,10.6),front(3.4,9.9),front(3.4,9.4),front(0,8.7)],tone(black,.78))+braces(front,[0,3.4,M,L-3.4,L],6.6,2.1);
  art+=[-.1,L-2.7].map(a=>form(block(f,a,.4,2.8,.4,5.1,2.7,'#1d2225'))+paint([f(a+.15,.43,5.25),f(a+2.65,.43,5.25),f(a+2.65,.43,7.65),f(a+.15,.43,7.65)],open?on('#6f93d6',.86):tone('#2b3a5c'))+(open?paint([f(a+.6,.44,5.25),f(a+2.2,.44,5.25),f(a+1.9,.44,6.3),f(a+.9,.44,6.3)],on('#e8c25a',.86))+line([f(a+1.4,.44,6.8),f(a+1.4,.44,6.85)],on('#d9a582',.9),.8):'')).join('');
  // The roof: black, highest over the middle.
  const edge=[-.9,3.4,3.4,M,L-3.4,L-3.4,L+.9],tops=[8.6,9.5,10,10.7,10,9.5,8.6],at=(i,o)=>f(edge[i],o,tops[i]),face=[];
  for(let i=0;i<6;i++)face.push([[at(i,1.1),at(i+1,1.1),at(i+1,-D-.8),at(i,-D-.8)],i===1||i===4?'#4a545a':'#3b4349',i===1?[0,1,0]:i===4?[0,-1,0]:[0,0,1]]);
  art+=form(face)+lines([.6,2,4.5,5.6,7.8,8.9].map(a=>[f(a,1.1,roof(a)+.03),f(a,-D-.8,roof(a)+.03)]),tone('#525d63'),.1)+paint([...edge.map((a,i)=>f(a,1.12,tops[i])),...edge.map((a,i)=>f(a,1.12,tops[i]-.45)).reverse()],tone('#59656c'))+paint([at(0,1.1),at(0,-D-.8),f(-.9,-D-.8,8.15),f(-.9,1.1,8.15)],tone('#59656c',1.1));
  const sign=(r,q,o)=>Array.from({length:24},(_,i)=>f(M+r*Math.cos(i*Math.PI/12),o,8.3+q*Math.sin(i*Math.PI/12)));
  art+=paint(sign(2.9,1.28,1.2),on('#eef2f6'))+paint(sign(2.66,1.08,1.22),on('#27509c',.95))+word('FORD',(u,v)=>f(M-1.75+u*.64,1.24,7.72+v*.58),on('#ffffff'),.2)+spotlight(5.4,11.4,9.4,glow,box)+spotlight(5.8,20.4,9.4,glow,box);
  // The low wing south of the stage, which keeps the sound in.
  const w=frame(10.9,25,-.93);
  art+=panes([[w(0,0,.04),w(5.6,0,.04),w(6.2,-3.4,.04),w(.6,-3.4,.04)]],shadow)+hall(w,0,0,5.6,2,2.6)+paint([w(5.68,-1.5,0),w(5.68,-.5,0),w(5.68,-.5,1.7),w(5.68,-1.5,1.7)],glass);
  // The restaurant on the rim, with a deck on its roof.
  const g=frame(...fan(-.02,20.9,0).slice(0,2),1.78),W=10.4,E=4.6,end=(o,z)=>g(-.1,o,z);
  art+=hall(g,0,E,W,E,7.7)+panes(grid(onWall(g,E+.02),.5,4.7,W-1,2.2,6,1,.86,.94),glass)+panes(grid(onWall(g,E+.07),.5,1.2,W-1,1.8,6,1,.5,.9),glass)+
   paint([end(.5,4.7),end(E-.5,4.7),end(E-.5,6.9),end(.5,6.9)],glass)+lines([1.7,2.9].map(o=>[end(o,4.7),end(o,6.9)]),tone(black),.16)+paint([end(1.2,0),end(E-1.2,0),end(E-1.2,2.5),end(1.2,2.5)],glass)+paint([end(0,3.6),end(E,3.6),end(E,4),end(0,4)],tone(cream,.88));
  art+=lines([[g(W,E,8.5),g(0,E,8.5),g(0,0,8.5),g(W,0,8.5)],...[0,2.6,5.2,7.8,W].flatMap(a=>[0,E].map(o=>[g(a,o,7.7),g(a,o,8.5)]))],tone('#dfe4e2'),.13)+
   [[2.2,1.5,'#b8574a'],[4.9,3,'#d9c9a3'],[7.5,1.6,'#b8574a']].map(([a,o,c])=>{const [x,y]=g(a,o);return line([[x,y,7.7],[x,y,9.2]],tone('#dfe4e2'),.14)+form(ring(x,y,[1.15,1.15],9,[.02,.02],9.6,c,{n:8}))}).join('');
  // The name at the entrance, cars, a tour truck and trees.
  art+=panes([[[25.2,30,.04],[38.4,30,.04],[38.8,29,.04],[25.8,29,.04]]],shadow)+form([...prism([[24.6,30],[38,30],[38,30.7],[24.6,30.7]],0,2.2,brick),...prism([[24.5,29.9],[38.1,29.9],[38.1,30.8],[24.5,30.8]],2.2,.3,cream)])+word('FORD AMPHITHEATER',(u,v)=>[25.05+u*.505,30.72,.5+v*.6],on('#ffffff'),.17);
  art+=[[35,17.2,'#c9ced0'],[35,20.4,'#3b6ea8'],[35,23.6,'#8f3f38']].map(([x,y,c])=>car(x,y,c,true)).join('')+box(1.9,24.5,2,4.2,2.3,'#e6e8e6','#e6e8e6',.35)+box(2,28.7,1.8,1.2,1.5,'#3b4a55','#3b4a55',.35)+onFront(2.2,1,1.4,.6,29.92,tone('#26343a'))+(glow?onFront(2.1,.5,.4,.25,29.93,'#fff3c4')+onFront(3.3,.5,.4,.25,29.93,'#fff3c4'):'');
  return art+pines([[22.4,30.9,.6]],tone,'#3f6b45')+grove([[11.6,30.6,.65],[18,30.6,.6]],tone)}},
 // The Olympic and Paralympic Museum: folded silver walls of diamond tiles that
 // lift off the glass at one end, and the looping bridge over the tracks.
 olympic:{lot:[42,29],ground:'#8c9196',scale:1.3,draw({form,tone,glow,glass}){
  const f=frame(13,24.8,.8),on=(hex,by)=>glow?hex:tone(hex,by),silver='#c6d0d5',sheen=glow?1.35:1,seam=by=>tone('#8e9ca4',by*sheen);
  // Lines of a diamond pattern over a face of four corners.
  const tiles=([a,b,c,d],n,m,by)=>{
   const at=(u,v)=>a.map((p,k)=>(p+(b[k]-p)*u)*(1-v)+(d[k]+(c[k]-d[k])*u)*v),cut=[];
   for(let k=-m+1;k<n;k++){const u=v=>(k+v*m)/n,v0=Math.max(0,-k/m),v1=Math.min(1,(n-k)/m);if(v1-v0>.02)cut.push([at(u(v0),v0),at(u(v1),v1)],[at(1-u(v0),v0),at(1-u(v1),v1)])}
   return lines(cut,seam(by),.08);
  };
  const face=(points,by,n,m)=>paint(points,tone(silver,by*sheen))+(n?tiles(points,n,m,by):'');
  // The plaza, the tracks behind it and the park across them.
  const edge=(k,z)=>[[30.6+k,0,z],[42,(11.4-k)*1.83,z]];
  let art=paint([...edge(3,.02),[42,0,.02]],tone('#7d9a52'))+paint([...edge(0,.03),...edge(4,.03).reverse()],tone('#6d6559'))+lines([.7,1.5,2.5,3.3].map(k=>edge(k,.05)),tone('#aeb4b6'),.14);
  art+=lines([...[23.6,26.4].map(y=>[[.2,y,.03],[41.8,y,.03]]),...Array.from({length:9},(_,i)=>[[2+i*4.6,20.8,.03],[2+i*4.6,28.8,.03]])],tone('#7b8086'),.1);
  art+=panes([[f(1,-2,.04),f(22,-9,.04),f(25.6,-5,.04),f(25.6,-1,.04),f(23.4,.2,.04),f(1,.2,.04)]],shadow);
  // The walls behind: one that climbs to the right, and the left wing.
  art+=paint([f(6,-9,8),f(21,-9.6,14.6),f(23,-6,13.6),f(23,-6,4),f(6,-5,4)],tone('#dfe5e7',.93));
  art+=face([f(5,-5.6,10),f(23,-6,13.8),f(23,-6,6),f(5,-5.6,6)],.86,14,4);
  art+=paint([f(-.7,-1.2,15.6),f(-.7,-17,8.6),f(7,-17,7.8),f(9,-6,12)],tone('#dfe5e7',.95));
  art+=face([f(-.7,-17,8.6),f(-.7,-1.2,15.6),f(-.7,-1.2,6.6),f(-.7,-17,4.6)],.8,9,4)+paint([f(-.7,-17,4.6),f(-.7,-1.2,6.6),f(1.1,-2.2,3.6),f(1.1,-9,0),f(1.1,-16,0)],tone(silver,.5*sheen))+paint([f(1.1,-2.2,3.6),f(1.1,-2.2,0),f(1.1,-9,0)],glass);
  // The slit of glass at the tall corner.
  art+=paint([f(-.7,-1.2,15.4),f(0,0,16.4),f(0,0,8),f(1,-1.9,0),f(1.1,-2.2,0),f(1.1,-2.2,3.6),f(-.7,-1.2,6.6)],glow?'#ffdc7a':tone('#6f9fb0'))+lines([[f(-.7,-1.2,15.5),f(0,0,16.5)],[f(-.35,-.6,15.9),f(-.35,-.6,7.4)]],tone('#39434a'),.2);
  // The front wall: its roof, the slope under its fold, then glass.
  art+=paint([f(0,0,16.6),f(23,0,9.6),f(23,-6,8.2),f(1.6,-6,14.4)],tone('#dfe5e7',1.02))+line([f(1.4,-5.8,14.5),f(23,-6,8.3)],tone('#9aa7ad'),.14);
  art+=face([f(0,0,8),f(23,0,5.4),f(23,-1.9,0),f(1,-1.9,0)],.62,15,4)+paint([f(4.6,-1.9,0),f(6.6,-1.9,1.9),f(9.4,-1.9,3.5),f(13,-1.9,4.7),f(17,-1.9,5.4),f(23,-1.9,5.8),f(23,-1.9,0)],glass)+lines([[f(4.6,-1.9,0),f(6.6,-1.9,1.9),f(9.4,-1.9,3.5),f(13,-1.9,4.7)],...[8,10.2,12.4,14.6,16.8,19,21.2].map((a,i)=>[f(a,-1.88,0),f(a,-1.88,[2.7,3.8,4.5,4.9,5.2,5.4,5.4][i])]),[f(7,-1.88,2.1),f(23,-1.88,2.1)]],tone('#44525a'),.13);
  art+=face([f(0,0,16.6),f(23,0,9.6),f(23,0,5.4),f(0,0,8)],.97,16,5);
  // The sign on its lawn, the steps to the door and the posts along the street.
  art+=paint([f(-.4,.3,.05),f(14.2,.3,.05),f(14.2,3.2,.05),f(-.4,3.2,.05)],tone('#7d9a52'))+word('US OLYMPIC & PARALYMPIC MUSEUM',(u,v)=>f(.7+u*.29,1.9,.3+v*.36),on('#ffffff',1),.15)+form(block(f,15.2,1.9,5,1.9,0,.4,'#b9bdbd','#c6caca').concat(block(f,15.2,1.1,5,1.1,.4,.4,'#b9bdbd','#cdd1d1')));
  // The bridge: a deck between two white loops, from its steps to the tower.
  const g=frame(28.6,7.7,.43),loop=o=>paint([[0,2.1],[12.4,2.7],[12.4,3.4],[10,3.8],[8.7,4.8],[7.2,5.7],[5.6,6],[4.2,5.7],[2.6,4.6],[0,3],[3.2,3.5],[4.2,4.6],[5.6,5.2],[7,4.7],[8.6,3.6],[3.2,3.5],[0,3]].map(([a,z])=>g(a,o,z)),on('#f3f6f6',o?.9:1));
  art+=panes([[g(0,1,.06),g(12.4,1,.06),g(12.4,-.6,.06),g(0,-.6,.06)]],shadow)+form(block(g,12.2,.6,2.4,2.6,0,2.9,'#5c6265','#6c7376'))+form(block(g,12.6,.3,1.7,1.7,2.9,5.6,glow?'!#ffb43c':'#d9993a',glow?'!#ffcf73':'#e6b45e'))+lines([4,5.4,6.8].map(z=>[g(12.6,.32,z),g(14.3,.32,z),g(14.3,-1.4,z)]).concat([[g(13.45,.32,2.9),g(13.45,.32,8.5)],[g(14.32,-.55,2.9),g(14.32,-.55,8.5)]]),tone('#6b4a1c',glow?1.6:.9),.12);
  art+=loop(-1.5)+paint([g(0,0,2.5),g(12.4,0,3),g(12.4,-1.5,3),g(0,-1.5,2.5)],tone('#a9b0b2'))+loop(0);
  art+=form([0,1,2,3].flatMap(k=>block(g,.4,4.4-k*.85,4,.85,0,.55*(k+1),'#aab0b0','#cdd1d1')).concat(block(g,.4,1,4,.9,0,2.3,'#a9adad','#cdd1d1')));
  art+=lines(Array.from({length:16},(_,i)=>[[1.6+i*2.5,28.2,0],[1.6+i*2.5,28.2,.9]]),tone('#d3d8d8'),.26);
  // Three flags on the plaza.
  art+=[[33.4,17.6,'#2f5f9e'],[35.2,18.4,'#d9a43a'],[37,19.2,'#b33a35']].map(([x,y,c])=>line([[x,y,0],[x,y,6]],tone('#dfe5e6'),.2)+paint([[x,y,5.9],[x+1.1,y+.2,5.7],[x+2.3,y,5.9],[x+2.3,y,4.6],[x+1.1,y+.2,4.4],[x,y,4.6]],on(c,.95))).join('');
  return art+grove([[2.2,19.4,.75],[4.6,22.8,.7],[26.6,20.6,.7],[30.2,22.6,.7]],tone,'#6f9a4c')+pines([[39.3,6.9,.68]],tone)}},
 // Garden of the Gods: Pikes Peak in the gap between the two gateway rocks, the
 // spires, the pale fin and Balanced Rock among the junipers.
 gods:{lot:[39,30],ground:'#8f9a58',scale:1.35,draw({form,tone,glow,glass,rock,car}){
  const f=frame(18.6,14.6,.5),on=(hex,by)=>glow?hex:tone(hex,by),reds=['#c9663f','#b4553a','#c05f3c','#a94c33'],at=list=>list.map(p=>f(...p));
  // An upright fin of rock: its foot from `from` to `to`, its jagged top a list
  // of places along it and heights.
  const fin=(o,d,from,to,top,colors=reds)=>{
   const n=top.length-1,low=(i,k)=>f(from+(to-from)*i/n,o+d*k*(.8+.2*Math.sin(Math.PI*i/n)),0),high=(i,k)=>f(top[i][0],o+d*k*.38,top[i][1]),out=(k,a=0)=>{const p=f(a,k),q=f(0,0);return [p[0]-q[0],p[1]-q[1],.3]};
   return form([...Array.from({length:n},(_,i)=>[[[low(i,1),low(i+1,1),high(i+1,1),high(i,1)],colors[(i*3+(i>>1))%4],out(1,i%2?.5:-.3)],[[high(i,1),high(i+1,1),high(i+1,-1),high(i,-1)],colors[0],up]]).flat(),[[low(n,1),low(n,-1),high(n,-1),high(n,1)],colors[3],out(0,1)]]);
  };
  // Pikes Peak with its snow, and the foothills.
  let art=rock([[1,9],[.8,.8],[24,.8],[25,3.4],[16,5.2],[8,7.6]],[[3,7,3],[4,2,5],[20,1.6,3.4],[20.6,2.8,2.4],[14.6,4,4.4],[8.4,5.4,4.4]],['#64798c','#5a6e81','#6b8194','#576a7c'],{peak:[11.4,2.8,11]})+
   paint([[11.4,2.8,11.05],[8.4,2.5,8.9],[8.9,3.6,8.4],[10,3.3,9.3],[10.7,3.8,8.3],[11.6,3.4,9.2],[12.7,3.4,8.7],[13.6,2.7,9.4]],on('#f1f5f6',1));
  art+=rock([[24,.8],[38,.8],[38.2,5],[31,6],[24.4,4.2]],[[26,1.6,2],[34,1.6,2.6],[35,3.4,1.4],[31,4.4,1.8],[27,3.4,1.6]],['#6f8a58','#64804f','#789460'],{peak:[31,2.4,3.4]});
  art+=panes([oval(8,20,6,3.4,.03,14),oval(25,20,8,2.6,.03,14),oval(18,8,8,2.4,.03,14)],tone('#76894a'))+panes([oval(17,23.4,4.4,1.5,.04,14),oval(34.6,14.6,3,1.5,.04,12)],tone('#c0a566'));
  // The trail from the visitor center through the gap.
  art+=line([[23.2,26.7,.05],[22,23.4,.05],[20.6,20.4,.05],[19.6,17.2,.05],[18.4,13.6,.05],[15.6,10.4,.05]],tone('#d8c493'),.75);
  art+=panes([at([[3,-1.6,.04],[15.4,-1.4,.04],[18.4,.4,.04],[15,1.6,.04],[3,2,.04]]),at([[-3,-1,.04],[-.6,.6,.04],[-1.8,1.8,.04],[-5,1.8,.04]])],shadow);
  // The south and north gateway rocks, with the Kissing Camels on top.
  art+=pines([[7.4,14.4,.8],[10.6,12.4,.8],[25.4,8,.7],[34.6,8.6,.8]],tone,'#47734a');
  art+=fin(-.6,1.9,-13.6,-1.6,[[-12.4,3.4],[-11.4,6.2],[-10.4,5.4],[-9.2,9],[-8.2,7.6],[-6.8,11.6],[-5.8,10],[-4.6,11.8],[-3.4,9.4],[-2.6,6]]);
  art+=paint([[5.6,12],[5.5,13.4],[6,14.6],[6.7,15],[7.3,14.5],[7.8,14.6],[8.5,15.1],[9.3,14.6],[9.6,13.4],[9.5,12],[8.6,12],[8.5,13],[7.9,13.7],[7.1,13.6],[6.6,13],[6.5,12]].map(([a,z])=>f(a,-1.1,z)),tone('#d27a52',.9));
  art+=fin(-.4,2.1,2,16,[[2.8,8.4],[3.9,12],[5,11.2],[6,12.2],[9.2,12],[10.4,12.9],[11.4,10.4],[12.4,11],[13.4,7.6],[14.4,7.8],[15.2,4.6]]);
  // The pale fin and the spires in front.
  art+=fin(4.4,1.2,3.6,10.4,[[4.2,2.4],[5.4,4.2],[6.4,3.6],[7.6,5],[8.8,3.4],[9.8,2]],['#e0cdb2','#cdb79b','#d8c4a8','#bfa98e']);
  art+=[[-10.4,4.6,5.2,1.1],[-8.9,5,7.4,1.2],[-7.3,4.6,6,1]].map(([a,o,h,w])=>fin(o,.8,a-w*.7,a+w*.7,[[a-w*.35,h*.7],[a-.1,h],[a+w*.2,h*.86],[a+w*.4,h*.5]])).join('');
  // Balanced Rock on its small foot.
  const bx=4.8,by=25,round=(r,z,dx=0,tilt=0)=>Array.from({length:7},(_,i)=>{const a=.3+i*2*Math.PI/7,q=r*(1+.12*Math.sin(i*2.6));return [bx+dx+q*Math.cos(a),by+q*.8*Math.sin(a),z+tilt*q*Math.cos(a)]});
  const waist=round(.95,1.1),middle=round(2.5,3.2,-.1,.16);
  art+=panes([oval(bx+1.6,by-.4,2.5,1.6,.05,12)],shadow)+rock(round(1.5,0),waist,reds)+rock(waist,middle,reds.slice(1))+rock(middle,round(1.8,5.7,.5,.24),reds.slice().reverse());
  // The visitor center: stone, a band of glass and a terrace.
  const v=frame(24.4,25.4,.12);
  art+=paint([[21.6,26.2,.04],[38.4,26.2,.04],[38.4,29.4,.04],[21.6,29.4,.04]],tone('#6a7274'))+panes([[v(10,.2,.05),v(12,-1,.05),v(12,-4,.05),v(10,-4,.05)]],shadow)+form(block(v,0,0,10,3.6,0,2.2,'#c9a981','#a99678'))+panes(grid(onWall(v,.02),.4,.3,9.2,1.6,6,1,.84,.95),glass)+form(block(v,-.6,.7,11.2,4.8,2.2,.4,'#8c5a42','#b8a58a'))+form(block(v,3.4,-.8,3.2,2,2.6,1.3,'#c9a981','#b8a58a'))+panes([patch(onWall(v,-.78),3.8,2.9,2.4,.8)],glass);
  art+=car(23,26.8,'#c9ced0')+car(26.4,26.8,'#b33a35')+car(33,26.8,'#3b6ea8');
  return art+grove([[2.4,17.6,.6],[13.2,27,.6],[17.4,27.6,.6]],tone,'#5f8a4a')+pines([[8,21.6,.75],[31.4,17.4,.8],[34,19.6,.75],[36.4,22.4,.7],[33.4,12.4,.65],[36,10.6,.6]],tone,'#47734a')}},
 // Cheyenne Mountain Zoo, on its mountainside: the giraffe herd under a red
 // sail, the log lodge, the chairlift, and the Shrine of the Sun high above.
 mountain:{lot:[38,30],ground:'#6f8f52',scale:1.3,draw({form,tone,glow,glass,figure,giraffe,rock}){
  const on=(hex,by)=>glow?hex:tone(hex,by),slope=['#6d8f8c','#628381','#799b95','#577775'],logs='#9a6a40',stone='#9c8c78',stones=['#a89a88','#94867a','#9f917f','#887b6d'];
  // A tree standing `z` high looks like one on the ground further back.
  const high=(list,z)=>list.map(([x,y,...rest])=>[x-.629*z,y-1.003*z,...rest]);
  let art=rock([[1,8],[.8,.8],[27,.8],[27,4.6],[17,6.4],[8,7.6]],[[3.6,5.6,3.6],[5,2,6.4],[21,1.6,6],[22,3.2,4.6],[16,4.6,6],[8.6,5.6,5]],slope,{peak:[13,3,13.4]})+
   rock([[20,2.4],[22,.8],[37.2,.8],[37.4,4.8],[30,6.2],[22,5.6]],[[22,2.4,5],[23,1.6,6.6],[32,1.6,4.4],[33,3.2,2.8],[29,4.6,3.8],[23.4,4.2,4.8]],slope.slice(1).concat(slope[0]),{peak:[25.6,2.6,8.4]});
  // The Shrine of the Sun: a granite tower with a turret at its corner.
  const sx=25.4,sy=2.9,tower=(q,z,h,c)=>form(prism([[sx-q,sy-q],[sx+q,sy-q],[sx+q,sy+q],[sx-q,sy+q]],z,h,glow?i=>'!'+['#c9a47e','#a98462','#e8c39a','#c9a47e'][i]:c,glow?'!#f3d9b6':'#d8c2ac'));
  art+=tower(1.15,7.4,1,'#b79a82')+tower(.75,8.4,3.6,'#c4a78e')+panes([[[sx-.28,sy+.77,10],[sx+.28,sy+.77,10],[sx+.28,sy+.77,11.3],[sx-.28,sy+.77,11.3]]],glow?'#fff1c0':tone('#4a4440'))+tower(.95,12,.7,'#b79a82')+form(prism([[sx+.3,sy+.3],[sx+.95,sy+.3],[sx+.95,sy+.95],[sx+.3,sy+.95]],12.7,1.3,glow?'!#e8c39a':'#c4a78e'));
  // The upper terrace on its stone wall.
  art+=form(prism([[1,7.6],[37.2,6],[37.2,13],[25,14.4],[13,13.2],[1,14.4]],0,1.6,i=>stones[i%4],'#7d9a58'));
  art+=paint([[13.6,13,1.62],[24.6,14.1,1.62],[36.8,12.8,1.62],[36.8,11.6,1.62],[24,12.4,1.62],[14,11.8,1.62]],tone('#bca88c'));
  art+=pines(high([[2.4,9.4,.85],[11,8.6,1],[13.4,7.8,.95],[16,7.8,1.05],[19,7.4,.95],[34.6,7.6,.9]],1.6),tone,'#3c6e4a');
  // The round pavilion and the lodge of logs and stone under green roofs.
  art+=panes([oval(8,10.2,2.8,1.7,1.63,12)],shadow)+lines([[4.4,11.6],[6.4,12.4],[8.4,11.6]].map(([x,y])=>[[x,y,1.6],[x,y,4]]),tone(logs),.34)+form(ring(6.4,10.6,[3.1,2.7],3.9,[.5,.45],6.1,i=>i%2?'#6f5141':'#7b5b49',{n:10}).concat(ring(6.4,10.6,[.7,.6],6.1,[.05,.05],7,'#6f5141',{n:8})));
  const f=frame(20.4,11.8,.06);
  art+=panes([[f(12,0,1.63),f(14.2,-1,1.63),f(14.2,-5,1.63),f(12,-5,1.63)]],shadow)+form([...block(f,0,0,12,4.8,1.6,1,stone),...block(f,.1,-.1,11.8,4.6,2.6,2,logs)])+panes(grid(onWall(f,0),.3,2.5,11.4,2,8,1,.72,.85),glass)+form(pitched(f,-.7,.8,13.4,6.4,4.4,2.6,'#5d9783','#5d9783',{hip:3}));
  const g=frame(22.2,12.8,.06);
  art+=form(block(g,0,0,4.2,2,1.6,3.2,logs).concat([[[g(0,0,4.8),g(4.2,0,4.8),g(2.1,0,6.6)],logs,[0,1,0]]]))+paint([g(.5,.03,1.8),g(3.7,.03,1.8),g(3.7,.03,4.7),g(2.1,.03,6),g(.5,.03,4.7)],glass)+lines([[g(2.1,.05,1.8),g(2.1,.05,6)],[g(.5,.05,3.7),g(3.7,.05,3.7)]],tone('#6b4a2c'),.2)+form(pitched(g,-.6,.6,5.4,3.4,4.6,2.4,'#4f8673','#4f8673',{across:true}).slice(0,2));
  art+=rock([[32.6,11.2,1.6],[36.4,10.4,1.6],[36.6,12.4,1.6],[33.4,12.6,1.6]],[[33.4,11.2,2.6],[35.6,10.8,2.7],[35.8,11.8,2.5],[33.8,12,2.4]],stones)+figure(beasts.bear,33.4,11,'#6f4a30',{size:.75,depth:.75,z:2.6});
  // The yard: a pool among boulders, the sail and the herd.
  art+=paint([[1.4,16.4,.03],[8,15.2,.03],[21,15.4,.03],[25,17.6,.03],[24,23.6,.03],[16,26.8,.03],[4,27,.03],[1.2,23,.03]],tone('#c2a480'))+paint(oval(19.4,19.2,3.7,2.1,.04,14),tone('#8b7d6c'))+paint(oval(19.4,19.2,3.1,1.6,.05,14),on('#4f97a6',.95));
  art+=[[15.8,18],[17,20.6],[22.6,17.4],[23.2,19.8],[21,21.4]].map(([x,y],i)=>rock([[x-.9,y-.5],[x+.7,y-.6],[x+1,y+.4],[x-.5,y+.6]],[[x-.5,y-.2,.9+i%3*.3],[x+.4,y-.3,1+i%2*.4],[x+.5,y+.2,.8],[x-.2,y+.3,.7]],stones)).join('');
  art+=panes([[[5.4,17.4,.05],[13.4,16.4,.05],[14.4,19.6,.05],[6.4,21.2,.05]],oval(14.4,23.9,2.3,.9,.05,10),oval(9.2,20.8,2.2,.9,.05,10),oval(5.6,24.8,1.5,.6,.05,10),oval(20.4,24,2.1,.8,.05,10)],shadow);
  art+=giraffe(8.2,20.6,1.1,1)+lines([[3.4,17.6],[11.6,16.2],[12.8,19.4],[4.4,21.4]].map(([x,y],i)=>[[x,y,0],[x,y,[5.8,6.4,5.4,5][i]]]),tone('#a87444'),.42)+form([[[[3.4,17.6,5.8],[11.6,16.2,6.4],[12.8,19.4,5.4],[4.4,21.4,5]],'#b8483e',up]])+giraffe(13.2,24.2,1.25,1)+giraffe(21.8,23.8,1.15,-1)+giraffe(4.6,25,.72,1);
  // The entry plaza, its sign and the ride's station.
  art+=paint([[26.4,15.6,.03],[37.8,14.4,.03],[37.8,29.8,.03],[25.2,29.8,.03],[25,24,.03]],tone('#b9aa94'));
  const h=frame(33,19.6,0);
  art+=panes([[[36.6,19.4,.04],[37.8,19,.04],[37.8,16.6,.04],[36.6,17,.04]]],shadow)+form(block(h,0,0,3.6,2.6,0,2.4,logs))+panes([patch(onWall(h,.02),.5,.8,2.6,1.2)],glass)+form(pitched(h,-.5,.6,4.6,3.8,2.4,1.4,'#5d9783','#8a5c36'));
  // The chairlift over the treetops, all the way up.
  const way=[[34.6,17.6,5.4],[28.8,13.2,9],[18.4,8,11.6],[11.6,4,12.6]],along=(k,o)=>{const i=Math.min(2,Math.floor(k)),t=k-i,a=way[i],b=way[i+1];return [a[0]+(b[0]-a[0])*t+o*.5,a[1]+(b[1]-a[1])*t-o*.9,a[2]+(b[2]-a[2])*t-1.1*t*(1-t)]};
  art+=lines([[way[0],2.4],[way[1],1.6],[way[2],1.6]].flatMap(([[x,y,z],low])=>[[[x,y,low],[x,y,z]],[[x-.7,y+1.2,z],[x+.7,y-1.2,z]]]),tone('#6d7f86'),.32)+lines([-1,1].map(o=>Array.from({length:19},(_,i)=>along(i/6,o))),tone('#2e3a3e'),.11);
  art+=[[.45,-1],[.8,1],[1.4,-1],[1.75,1],[2.4,-1],[2.7,1]].map(([k,o])=>{const [x,y,z]=along(k,o);return line([[x,y,z],[x,y,z-1.3]],tone('#dfe5e4'),.13)+paint([[x-.75,y,z-1.3],[x+.75,y,z-1.3],[x+.75,y,z-2],[x-.75,y,z-2]],tone('#22302f'))+line([[x-.4,y,z-1.2],[x-.4,y,z-1.21]],on('#e2574c'),.42)+line([[x+.35,y,z-1.2],[x+.35,y,z-1.21]],on('#f0b83c'),.42)}).join('');
  // The sign at the gate and the log fence.
  art+=lines([[1.2,28.4],[5,28.4],[8.8,28.4],[12.6,28.4],[16.4,28.4],[20.2,28.4],[24,28.4]].map(([x,y])=>[[x,y,0],[x,y,1.2]]),tone('#7a5636'),.3)+lines([.5,1].map(z=>[[1.2,28.4,z],[24,28.4,z]]),tone('#8d6540'),.2);
  art+=form([...prism([[26.2,27.8],[36.8,27.8],[36.8,28.8],[26.2,28.8]],0,.8,stone,'#b0a08c'),...prism([[26.8,28],[36.2,28],[36.2,28.6],[26.8,28.6]],.8,2.5,'#4b6e4e')])+word('CHEYENNE',(u,v)=>[27.4+u*.73,28.63,2.15+v*.42],on('#f4ead2',1),.24)+word('MOUNTAIN ZOO',(u,v)=>[27.4+u*.485,28.63,1.1+v*.31],on('#f2c04a',1),.17);
  return art+pines([[26.4,18,.75],[29.6,17,.8]],tone,'#3c6e4a')+grove([[27.4,24.4,.65],[35.6,24,.7]],tone,'#5f8f4c')}},
 // Weidner Field: the tall west stand with its suites, low stands on two more
 // sides, and the Epicenter, a steel sphere under two rings, at the entrance.
 weidner:{lot:[40,31],ground:'#6b7276',scale:1.35,flood:true,beams:[[10.4,2.4,11.2],[27.4,2.4,11.2]],draw({form,tone,tint,glow,lit,glass,box,masts}){
  const on=(hex,by)=>glow?hex:tone(hex,by),seat=tint||'#2f6fde',steel='#aeb8bc',dark='#30383d',x0=7.4,x1=29.6,y0=9.6,y1=22.6,cx=(x0+x1)/2,cy=(y0+y1)/2;
  // The plaza, the shadows and the pitch.
  let art=paint([[30.6,7,.02],[39.8,7,.02],[39.8,30.8,.02],[28.4,30.8,.02],[28.4,24.4,.02],[30.6,24.4,.02]],tone('#b7ad9d'))+panes([[[31,2,.03],[34.6,1.2,.03],[34.6,5.4,.03],[31,7,.03]]],shadow);
  art+=paint([[6.4,8.8,.02],[30.6,8.8,.02],[30.6,23.6,.02],[6.4,23.6,.02]],tone('#3d8a4a'))+panes(Array.from({length:6},(_,i)=>{const w=(x1-x0)/11,x=x0+i*2*w;return [[x,y0,.03],[x+w,y0,.03],[x+w,y1,.03],[x,y1,.03]]}),on('#4aa356',.96));
  const loop=(x,y,r,a=0,b=2*Math.PI,n=18)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(a+(b-a)*i/n),y+r*Math.sin(a+(b-a)*i/n),.05]),rect=(a,b,c,d)=>[[a,b,.05],[c,b,.05],[c,d,.05],[a,d,.05],[a,b,.05]];
  art+=lines([rect(x0+.3,y0+.3,x1-.3,y1-.3),[[cx,y0+.3,.05],[cx,y1-.3,.05]],loop(cx,cy,1.9),rect(x0+.3,cy-3.4,x0+3.4,cy+3.4),rect(x0+.3,cy-1.5,x0+1.4,cy+1.5),rect(x1-3.4,cy-3.4,x1-.3,cy+3.4),rect(x1-1.4,cy-1.5,x1-.3,cy+1.5)],on('#f2f7f2',.98),.16);
  const goal=(x,k)=>lines([[[x,cy-1,0],[x,cy-1,1.1],[x,cy+1,1.1],[x,cy+1,0]],[[x,cy-1,1.1],[x+k,cy-1,0],[x+k,cy+1,0],[x,cy+1,1.1]]],tone('#f2f7f2'),.15);
  // Rows of seats between two edges, cut by their aisles.
  const rows=(a,b,c,d,n,by)=>{const mix=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t);return paint([a,b,c,d],tone(seat,by))+lines([...[.25,.5,.75].map(t=>[mix(a,d,t),mix(b,c,t)])],tone(seat,by*.72),.1)+lines(Array.from({length:n-1},(_,i)=>[mix(a,b,(i+1)/n),mix(d,c,(i+1)/n)]),tone('#d5dcdd',by),.2)};
  // The west stand: two decks with a glass row of suites, under a roof.
  art+=form(prism([[7,1],[30,1],[30,8.8],[7,8.8]],0,.7,steel))+form([[[[30,8.8,0],[30,8.8,.9],[30,4.8,4.3],[30,4.4,5.9],[30,1.8,8.4],[30,1,8.4],[30,1,0]],dark,[1,0,0]]])+rows([7,8.7,.9],[30,8.7,.9],[30,4.8,4.3],[7,4.8,4.3],9,.98)+paint([[7,4.8,4.3],[30,4.8,4.3],[30,4.8,5.9],[7,4.8,5.9]],tone(dark,.9))+panes(grid((a,z)=>[a,4.82,z],7.2,4.4,22.6,1.4,13,1,.82,.86),glow?'#ffd98a':lit?glass:tone('#8fd3dc'))+line([[7,4.84,5.95],[30,4.84,5.95]],tone(steel,1.1),.3)+rows([7,4.4,5.9],[30,4.4,5.9],[30,1.8,8.4],[7,1.8,8.4],9,.9);
  art+=lines([7.4,13,18.5,24,29.6].map(x=>[[x,1.4,8.2],[x,1.4,10.4],[x,5.4,10.1]]),tone(steel,.9),.3)+form([[[[6.6,.9,10.6],[30.4,.9,10.6],[30.4,5.8,10.1],[6.6,5.8,10.1]],'#c3cbce',up],[[[6.6,5.8,10.1],[30.4,5.8,10.1],[30.4,5.8,9.7],[6.6,5.8,9.7]],seat,[0,1,0]],[[[30.4,.9,10.6],[30.4,5.8,10.1],[30.4,5.8,9.7],[30.4,.9,10.2]],seat,[1,0,0]]])+lines([12.5,18.5,24.5].map(x=>[[x,.9,10.62],[x,5.8,10.12]]),tone('#98a4a9'),.12)+spotlight(10.4,2.4,10.5,glow,box)+spotlight(27.4,2.4,10.5,glow,box);
  // The south stand, and the deck and the scoreboard at the north end.
  art+=form(prism([[1.8,9],[2.4,9],[2.4,23.4],[1.8,23.4]],0,4.1,dark))+form([[[[2.4,23.4,0],[6.2,23.4,0],[6.2,23.4,.8],[2.4,23.4,3.8]],steel,[0,1,0]]])+rows([6.2,23.4,.8],[6.2,9,.8],[2.4,9,3.8],[2.4,23.4,3.8],5,.86)+goal(x0+.2,-.9);
  art+=form(prism([[31.4,2],[36.6,2],[36.6,6.4],[31.4,6.4]],0,2.6,'#8b5b45','#a99a86'))+panes(grid((a,z)=>[a,6.42,z],31.6,.2,4.8,2,3,1,.8,.95),glass)+lines([32.4,35.6].map(x=>[[x,2.8,2.6],[x,2.8,9.4]]),tone(dark),.4)+form(prism([[31,2.6],[37,2.6],[37,3.1],[31,3.1]],5.8,3.7,dark))+paint([[31.4,3.12,6.2],[36.6,3.12,6.2],[36.6,3.12,9.1],[31.4,3.12,9.1]],on(seat,.95))+lines([[[33.2,3.14,8.3],[33.2,3.14,7]],[[34.8,3.14,8.3],[34.8,3.14,7]]],on('#ffffff',1),.5);
  art+=goal(x1-.2,.9)+masts([[5,8.2],[31,8.2]],10.4);
  // The low east stand from behind, with the name along its wall.
  art+=rows([7,23.5,.7],[27.4,23.5,.7],[27.4,26.4,3.1],[7,26.4,3.1],8,1.12)+line([[27.4,23.5,.7],[27.4,26.4,3.1]],tone(steel),.3)+form([[[[27.4,23.5,0],[27.4,23.5,.7],[27.4,26.4,3.1],[27.4,26.4,0]],dark,[1,0,0]],...prism([[6.6,26.4],[27.8,26.4],[27.8,27.2],[6.6,27.2]],0,3.7,dark,'#59646a')])+panes([7.2,24.6].map(a=>patch((u,z)=>[u,27.22,z],a,.1,2.6,2)),glass)+line([[6.6,27.24,3.5],[27.8,27.24,3.5]],on(seat,1),.34)+word('WEIDNER FIELD',(u,v)=>[10.6+u*.72,27.24,1.05+v*.85],on('#ffffff',1),.25);
  art+=grove([[4,28.8,.7],[9.4,29.4,.65],[15.4,29.4,.65],[21.4,29.4,.65],[37.8,9.4,.7],[37.8,14.4,.7]],tone);
  // The path that winds up to the Epicenter, its sphere, columns and rings.
  const ex=34.2,ey=23.6,ez=5.3,tilt=(k,r=3.7)=>Array.from({length:29},(_,i)=>{const a=2*Math.PI*i/28;return [ex+r*Math.cos(a),ey+r*Math.sin(a),ez+k*(1.15*Math.cos(a)-.5*Math.sin(a))]});
  art+=line([[29.4,29.6,.05],[37.6,29.6,.05],[37.6,27.8,.05],[30.6,27.8,.05],[30.6,26,.05]],tone('#8d6f5c'),.55)+panes([oval(ex+1.2,ey-.5,3.4,2.4,.04,16)],shadow)+form([...ring(ex,ey,[3,2.6],0,[3,2.6],.5,'#8d877d',{n:16}),disc(ex,ey,3,2.6,.5,'#c9c0b2',16)]);
  const rings=[[1,glow?'#8fd0ff':tone('#dfe7ea')],[-1,glow?'#c59bff':tone('#c5d0d5')]],ball=flatly(ex,ey,2.4,2.05),dot=(r,u=0,v=0,n=20)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(2*Math.PI*i/n),v+r*Math.sin(2*Math.PI*i/n)]);
  art+=lines([2.6,3.7,4.8].map(a=>[[ex+3.3*Math.cos(a),ey+3.3*Math.sin(a),0],[ex+3.7*Math.cos(a),ey+3.7*Math.sin(a),ez-.2]]),tone(steel),.18)+rings.map(([k,c])=>line(tilt(k).slice(13,28),c,.5)).join('');
  art+=paint(dot(1).map(ball),tone('#7f8f98',glow?1.5:1))+paint(dot(.86,-.1,.12).map(ball),tone('#b9c7ce',glow?1.35:1))+paint(dot(.52,-.22,.34,14).map(ball),tone('#e3ecef',glow?1.3:1))+paint([[-.95,-.28],[-.4,-.42],[.3,-.42],[.95,-.26],[.8,-.6],[.3,-.94],[-.3,-.94],[-.8,-.6]].map(ball),tone('#66757d',glow?1.4:1))+paint(dot(.13,-.4,.56,8).map(ball),on('#ffffff',1));
  art+=lines([.2,1.1,2].map(a=>[[ex+3.3*Math.cos(a),ey+3.3*Math.sin(a),0],[ex+3.7*Math.cos(a),ey+3.7*Math.sin(a),ez-.2]]),tone(steel,1.05),.18)+rings.map(([k,c])=>line([...tilt(k).slice(27),...tilt(k).slice(0,15)],c,.5)).join('');
  return art}}
}));
