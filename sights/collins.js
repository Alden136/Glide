// The places of Fort Collins.
addSights(({onTop,onFront,onSide,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,arch,flatly,grove,pines,word})=>({
 // Canvas Stadium from the east: a slate tower of glass over green seats, with
 // plain metal bleachers around the south end and the north end open.
 canvas:{lot:[41,33],ground:'#5f6a63',scale:1.45,flood:true,beams:[[18.8,6.1,12.4],[27.2,6.1,12.4]],draw({form,tone,glow,lit,tree,pine,box}){
  const xc=15.6,x1=33.4,cy=18.6,pi=Math.PI,on=(hex,by)=>glow?hex:tone(hex,by),slate='#5b626e',slateDark='#474d58',tan='#cdb090',stone='#c79f74',stoneDark='#ad8660',brick='#a5402c',metal=['#aab1b6','#bcc3c7'],pane=glow?'!#ffe19a':lit?'!'+tone('#40555c'):'#3f86a8';
  // From the open end: 0 to 1 the far side, to 2 the south curve, to 3 the near side.
  const spot=(u,r,z)=>u<1?[x1-(x1-xc)*u,cy-5-r,z]:u>2?[xc+(x1-xc)*(u-2),cy+5+r,z]:[xc-(5.4+r)*Math.sin((u-1)*pi),cy-(5+r)*Math.cos((u-1)*pi),z];
  const facing=u=>u<1?[0,-1,0]:u>2?[0,1,0]:[-Math.sin((u-1)*pi),-Math.cos((u-1)*pi),0];
  const band=(r0,z0,r1,z1,color,{from=0,to=3,n=42,wall=0}={})=>{const m=Math.max(1,Math.round(n*(to-from)/3));return Array.from({length:m},(_,i)=>{const a=from+(to-from)*i/m,b=from+(to-from)*(i+1)/m;
   return [[spot(a,r0,z0),spot(b,r0,z0),spot(b,r1,z1),spot(a,r1,z1)],typeof color==='function'?color(i):color,wall?facing((a+b)/2).map(v=>v*wall):up]})};
  const along=(r,z,from,to,n=36)=>Array.from({length:n+1},(_,i)=>spot(from+(to-from)*i/n,r,z));
  const at=x=>(x1-x)/(x1-xc),steps=(list,r0,z0,r1,z1,color)=>lines(list.map(u=>[spot(u,r0,z0),spot(u,r1,z1)]),tone(color),.14);
  const glass=(x,z,w,h,y,n)=>Array.from({length:n},(_,i)=>form([[[[x+i*w/n+.08,y,z],[x+(i+1)*w/n-.08,y,z],[x+(i+1)*w/n-.08,y,z+h],[x+i*w/n+.08,y,z+h]],pane,[0,1,0]]])).join('');
  const mark=(x,y,z,s)=>line([[0,0],[.35,.45],[.6,.15],[.95,.6],[1.2,.3],[1.55,.75]].map(([a,b])=>[x+a*s,y,z+b*s]),on('#f0502f'),.34*s);
  // Lawns, and trees past the open end.
  const lawn=(x,y,X,Y)=>[[[x,y,.02],[X,y,.02],[X,Y,.02],[x,Y,.02]],'#4a8a50',up];
  let art=form([lawn(36.6,.8,40.2,32.2),lawn(.8,.8,9.6,11.6),lawn(.8,25,7.4,32.2)])+tree(38.4,3.6,1)+tree(38.4,16,1.05)+pine(5,3.4,1.1)+pine(3,9.4,.95);
  // A wing of the upper deck: a tilted slab with pale sides on white steel.
  const wing=(a,b,back,top)=>{const y0=cy-12.6,y1=y0-back,z0=5.9;
   let s=lines([[[b-.3,y1+.9,0],[b-.3,y0-1,z0]],[[b-.3,y1+.9,0],[b-.3,y1+.9,top-1.2]],[[a+.3,y1+.9,0],[a+.3,y1+.9,top-1.2]],[[a+.3,y1+.9,0],[a+.3,y0-1,z0]]],tone('#eef1f2'),.26);
   s+=form([[[[b,y0,z0-.7],[b,y0,z0],[b,y1,top],[b,y1,top-.9]],tan,[1,0,0]],[[[a,y0,z0-.7],[b,y0,z0-.7],[b,y0,z0],[a,y0,z0]],tan,[0,1,0]],[[[a,y0,z0],[b,y0,z0],[b,y1,top],[a,y1,top]],metal[0],up]]);
   for(let i=1;i<6;i++)s+=line([[a,y0-back*i/6,z0+(top-z0)*i/6],[b,y0-back*i/6,z0+(top-z0)*i/6]],tone('#8d959b'),.1);
   return s+line([[a,y1,top+.05],[b,y1,top+.05]],tone('#eef1f2'),.2)};
  const shade=(x,y,X,Y)=>[[[x,y,.01],[X,y,.01],[X,Y,.01],[x,Y,.01]],'!'+shadow,up];
  art+=form([shade(11.6,2.2,18,6),shade(30,3.2,35,10)])+wing(10.6,16.6,3.8,9.4);
  for(const x of [10.9,12.7,14.5]){const y=cy-16.4,cloth=(d,h,c)=>paint([[0,h],[.5,h+.14],[1,h-.04],[1.45,h+.07],[1.45,d+.07],[1,d-.04],[.5,d+.14],[0,d]].map(([a,z])=>[x+a,y,z]),on(c));art+=line([[x,y,9.4],[x,y,12.6]],tone('#dfe6e4'),.17)+cloth(11.5,12.5,x===12.7?'#ffc83d':'#2f8a4d')}
  // The tower: glass from end to end between slate bands, under a wide roof.
  const tx=16.6,tw=13,ty=cy-15.4,tf=ty+2.6;
  art+=box(tx,ty,tw,2.6,11,slate,slateDark,.01)+glass(tx+.2,5.7,tw-.4,.9,tf+.02,18)+glass(tx+.2,8.2,tw-.4,.7,tf+.02,14)+glass(tx+.2,9.4,tw-.4,1.3,tf+.02,24);
  art+=onSide(ty+.3,8,2,2.6,tx+tw+.02,on(glow?'#ffe19a':'#33708e',glow?1:.8))+box(tx-.6,ty-.3,tw+1.3,3.5,.55,slateDark,'#6a727e',11);
  for(const x of [tx+.4,tx+tw-4.2]){const y=ty+2.7;
   art+=lines([.6,3.2].map(k=>[[x+k,y,11.5],[x+k,y,12]]),tone('#dfe6e4'),.24)+onFront(x,11.9,3.8,1.25,y,tone('#2b3036'));
   for(let i=0;i<12;i++)art+=onFront(x+.14+i%6*.6,12.02+(i>5)*.56,.48,.44,y+.02,glow?'#fffbe0':tone('#eef1f2'))}
  art+=word('CANVAS',(a,b)=>[tx+1.7+a*.46,tf+.04,7+b*.37],on('#ffffff'),.2)+word('STADIUM',(a,b)=>[tx+6.1+a*.4,tf+.04,7+b*.37],on('#ffffff'),.12)+mark(tx+10.7,tf+.05,7.05,.85);
  art+=wing(29.7,33.2,2.8,8.2);
  // A ram's head: horns that sweep around a long face with two eyes.
  const curl=k=>{const at=(a,q)=>[k*(.86+q*.8*Math.cos(a)),-.2+q*Math.sin(a)],n=16,wide=i=>.3*(1-i/n)+.05,bend=i=>[-2.55+i*.33,.86-.028*i];
   return [...Array.from({length:n+1},(_,i)=>{const [a,q]=bend(i);return at(a,q+wide(i)/2)}),...Array.from({length:n+1},(_,i)=>{const [a,q]=bend(n-i);return at(a,q-wide(n-i)/2)})]};
  const ram=(put,color,dark)=>[curl(1),curl(-1),[[-.34,-.72],[.34,-.72],[.4,-.3],[.2,.7],[0,.92],[-.2,.7],[-.4,-.3]]].map(p=>paint(p.map(q=>put(...q)),color)).join('')+
   [-1,1].map(k=>paint([[.1,-.16],[.3,-.3],[.26,-.02]].map(([a,b])=>put(k*a,b)),dark)).join('');
  // The south board stands behind the bleachers.
  for(const y of [cy-3,cy+3])art+=line([[3.9,y,0],[3.9,y,4.4]],tone('#dfe6e4'),.5);
  art+=box(3.4,cy-4.4,.8,8.8,4.4,'#20262a','#2b3338',4.2)+onSide(cy-4,5.4,8,2.9,4.23,on(lit?'#4aa35c':'#357a48'))+onSide(cy-4,4.5,8,.6,4.23,on('#ffc83d'))+ram((a,b)=>[4.26,cy-a*1.25,6.85-b*1.3],on('#ffffff'),on('#23302b'));
  // The field, ten yards to a stripe.
  art+=form([[[[x1,cy+5,.1],[x1,cy-5,.1],...along(0,.1,1,2,16)],'#1f5a36',up]]);
  const fx=14.8;
  for(let i=0;i<12;i++)art+=onTop(fx+i*1.4,cy-4,1.4,8,.15,tone(i===0||i===11?'#17452b':i%2?'#2f7a45':'#46984f',glow?1.35:1));
  art+=lines(Array.from({length:11},(_,i)=>[[fx+1.4+i*1.4,cy-4,.17],[fx+1.4+i*1.4,cy+4,.17]]),on('#ffffff'),.1)+line([[fx,cy-4,.17],[fx+16.8,cy-4,.17],[fx+16.8,cy+4,.17],[fx,cy+4,.17],[fx,cy-4,.17]],on('#ffffff'),.24);
  art+=word('COLORADO STATE',(a,b)=>[fx+1.1-b*.4,cy+3.45-a*.335,.18],on('#ffffff'),.085)+word('COLORADO STATE',(a,b)=>[fx+15.7+b*.4,cy-3.45+a*.335,.18],on('#ffffff'),.085);
  const mx=fx+8.4;
  art+=form([disc(mx,cy,2.3,1.9,.18,'#1f5a36')])+line(oval(mx,cy,2.3,1.9,.19).concat([[mx+2.3,cy,.19]]),on('#ffc83d'),.16)+ram((a,b)=>[mx+a*1.15,cy+b*1.25,.2],on('#ffffff'),on('#1f5a36'));
  for(const x of [fx-.7,fx+17.6])art+=line([[x,cy,.1],[x,cy,1]],on('#ffd84d'),.2)+lines([[[x,cy-.9,2.6],[x,cy-.9,1],[x,cy+.9,1],[x,cy+.9,2.6]]],on('#ffd84d'),.18);
  // Seats: green along the west side, metal around the end and to the east.
  const green=i=>i%2?'#1f6a43':'#1a5e3a',west={from:0,to:at(16.6),n:42};
  art+=form([...band(.1,.1,.3,.9,tan,{wall:-1}),...band(.3,.9,4.6,3.2,i=>metal[i%2])]);
  // Rows of benches.
  for(let i=1;i<7;i++)art+=line(along(.3+4.3*i/7,.92+2.3*i/7,.945,3,46),tone('#8d959b'),.09);
  art+=form(band(.3,.92,4.6,3.22,green,west));
  art+=steps([.09,.2,.32,.44,.56,.68,.8,.92],.3,.95,4.6,3.25,'#cfd6d8')+steps([1.1,1.24,1.38,1.52,1.66,1.8,1.94,2.12,2.3,2.48,2.66,2.84],.3,.95,4.6,3.25,'#e4e8ea');
  art+=word('RAMS',(a,b)=>{const r=1.05+b*1.35;return [19.7+a*1.65,cy-5-r,.98+(r-.3)*.535]},on('#f0c65a'),.46);
  // The ribbon board, the upper seats of the west side and the wall above them.
  art+=form([...band(4.6,3.85,7.4,5.5,green,{from:0,to:1,n:42}),...band(7.4,5.5,7.6,5.95,tan,{from:0,to:1,wall:-1})]);
  art+=steps([.1,.22,.34,.46,.58,.7,.82,.94],4.6,3.88,7.4,5.52,'#cfd6d8')+form(band(4.6,3.15,4.6,3.85,i=>glow?(i%4?'!#ff7a45':'!#ffd257'):i%4?'#e2562f':'#23302b',{from:0,to:1,wall:-1,n:48}));
  art+=form([[[[x1,cy-5,0],[x1,cy-5.3,.9],[x1,cy-9.6,3.2],[x1,cy-9.6,3.85],[x1,cy-12.4,5.5],[x1,cy-12.6,5.95],[x1,cy-12.6,0]],tan,[1,0,0]]]);
  // The open end: a low stone wall from stand to stand.
  art+=box(33.9,cy-8.6,.7,17.6,.9,stone,'#e4e8ea');
  // From outside: sandstone below, slate panels above, brick piers between.
  const out={from:1.74,wall:1,n:54};
  art+=form([...band(5.2,0,5.2,1.5,i=>i%2?stone:stoneDark,out),...band(5.2,1.5,5.2,3.4,i=>i%3?slate:slateDark,out),...band(4.6,3.2,5.3,3.4,'#e4e8ea',{from:1,to:3})]);
  art+=form([[[[x1,cy+5,0],[x1,cy+5.3,.9],[x1,cy+9.6,3.2],[x1,cy+10.2,3.4],[x1,cy+10.2,0]],tan,[1,0,0]]]);
  art+=form([1.77,1.86,1.95].flatMap(u=>band(5.32,0,5.32,2,brick,{from:u-.012,to:u+.012,n:1,wall:1})))+line(along(5.3,3.42,1,3,60),tone('#e4e8ea'),.24);
  // The entrance hall with its stone tower.
  const ey=cy+10.4,eh=2.4;
  art+=box(17.4,ey,13.6,eh,1.3,stone)+box(17.4,ey,13.6,eh,1.5,slate,slate,1.3)+box(17,ey-.2,14.4,eh+.7,.3,slateDark,'#6a727e',2.8);
  art+=glass(18,.15,12.4,.85,ey+eh+.02,12);
  for(const x of [17.6,25.2])art+=box(x,ey+eh,.5,.3,2.5,brick);
  art+=word('CANVAS',(a,b)=>[18.7+a*.42,ey+eh+.06,1.72+b*.38],on('#ffffff'),.19)+mark(22.9,ey+eh+.06,1.75,.95);
  art+=box(26.6,ey+.5,1.7,eh+.4,5.4,stone)+form([[Array.from({length:14},(_,i)=>[27.45+.66*Math.cos(2*pi*i/14),ey+eh+.92,4.5+.66*Math.sin(2*pi*i/14)]),'#2b2f33',[0,1,0]]])+ram((a,b)=>[27.45+a*.34,ey+eh+.94,4.5-b*.42],on('#ffffff'),'#2b2f33');
  return art+tree(5.4,27.2,.9)+tree(38.4,28.4,1)}},
 // Old Town Square: the corner building with its star, the Linden Hotel under
 // its blue turret, the rock fountain, the stage and the painted horse.
 oldtown:{lot:[40,29],ground:'#b59a88',scale:1.3,draw({form,tone,glow,glass,rock,figure}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4b5f69'),iron='#262b2e',sky='#a3bdca',brick='#96503f',warm='#b8653f',cream='#e3d8c3',k=Math.PI/4;
  // Paving in pale squares with bands of brick.
  let art=lines([...[13.4,19.4,25.2].map(y=>[[.2,y,.02],[39.8,y,.02]]),...[8,14,20,26,32].map(x=>[[x,11.6,.02],[x,28.8,.02]])],tone('#9a6d5c'),.42)+panes([[[13,3.4,.03],[16.6,2.4,.03],[16.6,8.6,.03],[13,10.6,.03]],[[37,3,.03],[39.8,2.2,.03],[39.8,6.4,.03],[37,8.4,.03]]],shadow);
  // A shape on a wall, with its thickness.
  const cut=(f,o,d,list,color,edge)=>{const p=f(1,0),q=f(0,0),along=[p[0]-q[0],p[1]-q[1]],n=f(0,1);return form([[list.map(([a,z])=>f(a,o,z)),color,[n[0]-q[0],n[1]-q[1],0]],...list.map(([a,z],i)=>{const [b,y]=list[(i+1)%list.length];return [[f(a,o,z),f(b,o,y),f(b,o-d,y),f(a,o-d,z)],edge,[along[0]*(y-z),along[1]*(y-z),a-b]]})])};
  // Windows in rows, each under a pale lintel.
  const windows=(put,a,w,n,floors,wide,pale)=>{const each=w/n,list=floors.flatMap(z=>Array.from({length:n},(_,i)=>[a+(i+.5-wide/2)*each,z,wide*each]));return panes(list.map(([u,z,s])=>patch(put,u,z,s,1.55)),glass)+lines(list.map(([u,z,s])=>[put(u-.12,z+1.68),put(u+s+.12,z+1.68)]),tone(pale),.26)};
  const wall=(x,y)=>(a,z)=>[x+.03,y-a,z],front=(x,y)=>(a,z)=>[x+a,y+.03,z];
  const awning=(p,w,z,out,color)=>form([[[p(0,0,z+.9),p(w,0,z+.9),p(w,out,z),p(0,out,z)],color,[...p(0,1).map((v,i)=>v-p(0,0)[i]).slice(0,2),1]]]);
  // The Linden Hotel: brick over stone, with a blue bay and a tall blue roof.
  const hx=37,hy=11,hc=3,hw=hc*Math.SQRT2,ho=frame(hx-hc,hy,k),foot=e=>[[21-e,1-e],[hx+e,1-e],[hx+e,hy-hc+e*.4],[hx-hc+e*.4,hy+e],[21-e,hy+e]];
  art+=form(prism(foot(0),0,8.2,warm,'#8f8a84'))+form(prism([[21,hy-.02],[hx-hc,hy-.02],[hx-hc,hy+.12],[21,hy+.12]],2.75,.4,sky));
  art+=panes(grid(front(21,hy),.3,.15,12.4,2.6,5,1,.78,.98),dark)+panes(grid(wall(hx,hy-hc),.3,.15,6.4,2.6,2,1,.78,.98),dark)+lines(Array.from({length:6},(_,i)=>[[21.3+i*2.48,hy+.05,0],[21.3+i*2.48,hy+.05,2.8]]),tone('#d6c3a0'),.42)+windows(front(21,hy),.5,12,6,[3.55,5.85],.46,'#d6c3a0')+windows(wall(hx,hy-hc),.4,6.2,3,[3.55,5.85],.46,'#d6c3a0');
  art+=form(prism(foot(.45),8.2,.55,sky,sky))+form(prism(foot(.05),8.75,.75,'#8fabb9','#7f7b76'))+lines([[[21,hy+.48,8.1],[hx-hc+.18,hy+.48,8.1],[hx+.48,hy-hc+.18,8.1],[hx+.48,1,8.1]]],tone('#7f9cab'),.2);
  art+=form(prism([[24,3],[28,3],[28,5.6],[24,5.6]],9.5,1.2,'#9a9ba0','#b4b5b8'));
  art+=panes([arch(onWall(ho,.03),hw/2-1.1,0,2.2,2.8)],glow?'#ffd98a':tone('#3d4a51'))+line(arch(onWall(ho,.04),hw/2-1.25,0,2.5,3).slice(1),tone('#7d4029'),.3)+form(block(ho,hw/2-1.25,.85,2.5,.9,3.2,4.7,sky))+panes([3.6,5.75].flatMap(z=>grid(onWall(ho,.88),hw/2-1.1,z,2.2,1.7,2,1,.8,.95)),glass);
  const spire=(f,a,o,levels,color)=>levels.slice(1).flatMap(([r,z],i)=>{const [s,y]=levels[i],at=(u,v)=>[f(a+u*s,o+v*s,y),f(a+u*r,o+v*r,z)];return [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]].map(([p,q])=>{const [a0,a1]=at(...p),[b0,b1]=at(...q),m=f((p[0]+q[0])/2,(p[1]+q[1])/2),c=f(0,0);return [[a0,b0,b1,a1],color,[m[0]-c[0],m[1]-c[1],.5]]})});
  art+=form(block(ho,hw/2-1.95,.45,3.9,3.9,8.2,2.3,warm,sky))+form(block(ho,hw/2-2.4,.9,4.8,4.8,10.5,.45,sky))+form(spire(ho,hw/2,-1.5,[[2.35,10.95],[1.7,12.6],[1.1,14.6],[.6,16.6],[.34,17.3]],'#b3cbd6'))+paint(arch(onWall(ho,.72),hw/2-.95,11,1.9,1.5),tone('#8fabb9'))+panes([arch(onWall(ho,.74),hw/2-.62,11,1.24,1.05)],glow?'#ffd98a':tone('#4f6470'));
  // The stage at the end of the square, under its slanted roof.
  art+=form(prism([[13.9,5],[19.7,5],[19.7,10],[13.9,10]],0,.8,'#8a8f92','#a87c55'))+paint([[14.1,5.6,.8],[19.5,5.6,.8],[19.5,5.6,4.6],[14.1,5.6,4.6]],tone('#5a4336'))+lines([[14.2,9.6],[19.4,9.6]].map(([x,y])=>[[x,y,.8],[x,y,5.4]]),tone('#3c4448'),.32)+form([[[[13.4,4.6,4.8],[20.1,4.6,4.8],[20.1,10.6,5.9],[13.4,10.6,5.9]],'#d8dee0',up],[[[13.4,10.6,5.9],[20.1,10.6,5.9],[20.1,10.6,5.4],[13.4,10.6,5.4]],'#b07a48',[0,1,0]],[[[20.1,4.6,4.8],[20.1,10.6,5.9],[20.1,10.6,5.4],[20.1,4.6,4.3]],'#b07a48',[1,0,0]]]);
  // The corner building: a grey bay, black awnings, the golden goose and the star.
  const bx=13,by=14,bc=3.4,bw=bc*Math.SQRT2,co=frame(bx-bc,by,k),base=frame(1,by),side=frame(bx,by-bc,Math.PI/2);
  art+=form(prism([[1,2],[bx,2],[bx,by-bc],[bx-bc,by],[1,by]],0,8,brick,'#8b8680'));
  art+=form(prism([[2.6,4],[5.6,4],[5.6,6.6],[2.6,6.6]],8,1.2,'#9a9ba0','#b4b5b8'))+panes(grid(front(1,by),.3,.1,8,2.3,3,1,.82,1),dark)+panes(grid(wall(bx,by-bc),.3,.1,8,2.3,3,1,.82,1),dark)+windows(front(1,by),.3,8,4,[3.4,5.8],.62,cream)+windows(wall(bx,by-bc),.3,8,4,[3.4,5.8],.62,cream);
  art+=[.55,3.2,5.85].map(a=>awning((u,o,z)=>side(a+u,o+.02,z),2.2,1.9,.9,iron)).join('')+[.55,3.2,5.85].map(a=>awning((u,o,z)=>base(a+u,o+.02,z),2.2,1.9,.9,iron)).join('');
  art+=cut(side,.05,.5,[[0,7.9],[8.6,7.9],[8.6,8.4],[3.2,8.4],[3.2,8.9],[1.4,8.9],[1.4,9.5],[0,9.5]],brick,'#c0a090')+cut(base,.05,.5,[[0,7.9],[8.6,7.9],[8.6,9.5],[7.2,9.5],[7.2,8.9],[5.4,8.9],[5.4,8.4],[0,8.4]],brick,'#c0a090');
  art+=cut(co,.05,.6,[[0,7.9],[bw,7.9],[bw,9.5],[bw-.7,9.5],[bw-1.5,11],[1.5,11],[.7,9.5],[0,9.5]],brick,'#c0a090');
  art+=panes([arch(onWall(co,.07),bw/2-1.2,0,2.4,2.7)],glow?'#ffd98a':tone('#39444a'))+form([[[[-1.25,1.6],[1.25,1.6],[.85,2.55],[0,2.85],[-.85,2.55]].map(([u,z])=>co(bw/2+u,.95-(z-1.6)*.6,z)),iron,[...co(0,1).map((v,i)=>v-co(0,0)[i]).slice(0,2),.6]]])+form(block(co,bw/2-1.15,.8,2.3,.8,3,4.9,'#85868c','#9a9ba0'))+panes([3.6,5.9].flatMap(z=>grid(onWall(co,.83),bw/2-1.05,z,2.1,1.5,2,1,.84,.95)),glass);
  art+=paint([[0,-1.15],[1.05,0],[0,1.15],[-1.05,0]].map(([u,v])=>co(bw/2+u,.09,9.35+v)),tone('#7d3f31'))+paint([[-1.1,-.42],[-.5,-.05],[-.75,.42],[0,.2],[.35,.62],[.5,.18],[1.1,.3],[.6,-.12],[.1,-.42]].map(([u,v])=>co(bw/2+u,.11,9.35+v)),on('#f0bf45',1));
  const [sx,sy]=co(bw/2,-.3),star=flatly(sx,sy,13.1,1.7),tip=i=>{const a=Math.PI/2+i*Math.PI/8,r=i%2?.2:i===8?1.35:i%4?.55:1;return [r*Math.cos(a),r*Math.sin(a)]};
  art+=line([[sx,sy,11],[sx,sy,12]],tone('#8d979b'),.2)+paint(Array.from({length:16},(_,i)=>star(tip(i))),on('#eef2f4',1))+panes([0,2,4,6,8,10,12,14].map(i=>[star([0,0]),star(tip(i)),star(tip(i+1))]),glow?'#ffe9b0':tone('#a9b4b9'));
  // Strings of lights over the square.
  const string=(a,b,sag,n)=>{const at=t=>a.map((v,i)=>v+(b[i]-v)*t-(i>1?sag*4*t*(1-t):0));return line(Array.from({length:9},(_,i)=>at(i/8)),tone('#5a6469'),.08)+lines(Array.from({length:n},(_,i)=>{const p=at((i+.5)/n);return [p,[p[0],p[1],p[2]-.01]]}),glow?'#ffe39a':tone('#fff3d0'),.42)};
  // Trees, umbrellas over tables, and lamps with three globes.
  const shade=(x,y,c,d)=>panes([oval(x+1.5,y-.6,1.7,1.2,.03,8)],shadow)+line([[x,y,0],[x,y,2.6]],tone('#e6e0d2'),.2)+form([disc(x,y,.95,.95,1,'#dcd6c8',8),...ring(x,y,[1.75,1.75],2.3,[.06,.06],3.3,i=>i%2?c:d,{n:8})]);
  const lamp=(x,y)=>line([[x,y,0],[x,y,4.6]],tone(iron),.26)+line([[x-.95,y,4.1],[x+.95,y,4.1]],tone(iron),.17)+lines([[-.95,4.35],[0,5],[.95,4.35]].map(([u,z])=>[[x+u,y,z],[x+u,y,z+.01]]),glow?'#fff0b8':tone('#f4f1e8'),.72);
  art+=string([12.4,11.4,7.2],[22.4,11.3,7.4],1.5,9);
  art+=grove([[3.4,16.6,.85,'#9db04a'],[8.4,17.8,.8,'#b9b548'],[24.8,13.4,.8,'#a9b44a'],[31,13.6,.8,'#b9b548']],tone)+lamp(20.6,13.2);
  art+=shade(27.8,16.6,'#3a78b8','#f1efe8')+shade(33.6,15.6,'#3a78b8','#f1efe8')+shade(5.4,21.4,'#f08034','#f59a55')+shade(31.4,18.8,'#3a78b8','#f1efe8');
  // The fountain: stacked red boulders with water running down them.
  const fx=18.6,fy=18.6,stone=['#b8694a','#a65b3f','#c47856','#944f36'];
  art+=panes([oval(fx+2.2,fy-.8,3.6,2.4,.03,14)],shadow)+form([...ring(fx,fy,[3.7,2.8],0,[3.7,2.8],.5,'#a8917c',{n:18}),disc(fx,fy,3.7,2.8,.5,'#cdb8a2',18)])+paint(oval(fx,fy,3.25,2.4,.52,18),on('#4fa3cc',.95));
  const boulder=(x,y,z,s,h)=>rock([[-1,-.5],[-.3,-.95],[.8,-.7],[1,.2],[.3,.85],[-.75,.6]].map(([u,v])=>[x+u*s,y+v*s,z]),[[-.75,-.3],[-.2,-.6],[.6,-.4],[.7,.15],[.2,.55],[-.5,.4]].map(([u,v])=>[x+u*s,y+v*s,z+h]),stone);
  art+=boulder(fx-1.1,fy-.7,.4,1.3,1.7)+boulder(fx+1.2,fy-.6,.4,1.2,1.3)+boulder(fx,fy-.3,.4,1.35,2.7)+boulder(fx+.1,fy-.2,3.1,.95,1.1)+boulder(fx-1.9,fy+.7,.4,.7,.6)+boulder(fx+2,fy+.5,.4,.65,.6);
  art+=lines([[.1,.45,3.9],[.6,.4,3.8],[-.35,.35,3.6]].map(([u,v,z])=>[[fx+u,fy+v,z],[fx+u*1.3,fy+v+.55,z-1.1],[fx+u*1.4,fy+v+1.1,.56]]),on('#dff4fb',1),.26)+lines([[-1,1.5],[.3,1.75],[1.3,1.4]].map(([u,v])=>[[fx+u-.45,fy+v,.55],[fx+u+.45,fy+v,.55]]),on('#c4e8f5',1),.13);
  // The painted horse, rearing on its stone.
  const px=32.6,py=24,size=1.3,at=(u,v)=>[px-u*size,py+.42,.6+v*size],pose={size,depth:.4,flip:-1,z:.6},limb=(list,c,w,o)=>line(list.map(([u,v])=>[px-u*size,py+o,.6+v*size]),tone(c),w),patchy=(c,...list)=>panes(list.map(([u,v,r,s=r])=>Array.from({length:8},(_,i)=>at(u+r*Math.cos(i*Math.PI/4),v+s*Math.sin(i*Math.PI/4)))),on(c,.98));
  art+=paint(oval(px-1.8,py+.2,3.9,2.9,.03,8),tone('#8f6455'))+paint(oval(px-1.8,py+.2,3.4,2.5,.04,8),tone('#cdb8a6'))+form([...ring(px-1.5,py+.3,[2.2,1.5],0,[2.2,1.5],.6,'#c9b49a',{n:8}),disc(px-1.5,py+.3,2.2,1.5,.6,'#dccab2',8)]);
  art+=limb([[1.3,2],[1.75,1.1],[1.6,.1]],'#3f6fc0',.5,0)+limb([[2.3,2.8],[3.05,2.5],[2.95,1.8]],'#e8a02f',.42,0);
  art+=figure([[.55,2.75],[.1,2.7],[-.35,2],[-.5,.9],[-.35,.25],[-.05,.9],[.1,1.7],[.5,2.2]],px,py,'#e8a02f',pose);
  art+=figure([[.62,0],[.92,0],[.98,.7],[.86,1.05],[1.42,1.75],[1.95,2.1],[2.42,2.75],[2.6,3.1],[3.45,3.1],[3.55,2.25],[3.82,2.27],[3.84,3.4],[2.72,3.7],[2.5,4.2],[2.5,4.72],[2.78,4.62],[3.3,4.22],[3.52,4.42],[3.38,4.75],[2.7,5.55],[2.42,5.75],[2.3,6.15],[2.12,5.75],[1.7,5.35],[1.42,4.7],[1.3,4.1],[.85,3.5],[.5,2.85],[.42,2.2],[.5,1.6],[.42,1.05],[.66,.6]],px,py,'#f3f1ea',pose);
  art+=patchy('#3f6fc0',[1.05,2.4,.5,.62],[2.5,5.1,.2,.28],[3.67,2.8,.12,.42])+patchy('#e8a02f',[1.85,3.35,.42],[.7,1.1,.17,.42])+patchy('#c8403a',[2.35,3.75,.24],[1.05,2.35,.2],[3.05,4.62,.14])+panes([[[1.3,4.1],[1.42,4.7],[1.7,5.35],[2.12,5.75],[2.3,5.5],[1.95,5.1],[1.78,4.5],[1.6,4.05]].map(([u,v])=>at(u,v))],on('#e8a02f',.98));
  // Flower pots, and the sign on the wall by the street.
  const pot=(x,y,c)=>form(ring(x,y,[.5,.5],0,[.85,.85],.9,'#c98f5a',{n:8}))+paint(oval(x,y,.95,.95,1,8),tone('#5c8a45'))+lines([[-.5,.2],[.1,.5],[.5,-.1],[-.1,-.4]].map(([u,v],i)=>[[x+u,y+v,1.15],[x+u,y+v,1.16]]),on(c,1),.42);
  art+=pot(9.8,15.6,'#e2574c')+pot(37.6,22.6,'#c65bb0')+lamp(22.6,26.6)+lamp(37.4,17.6);
  art+=form(prism([[1.6,25.8],[19.6,25.8],[19.6,27.6],[1.6,27.6]],0,1.7,'#8f4d3e','#d8c6ae'))+paint([[2,26.1,1.72],[19.2,26.1,1.72],[19.2,27.2,1.72],[2,27.2,1.72]],tone('#5c8a45'))+lines(Array.from({length:14},(_,i)=>[[2.8+i*1.2,26.5+(i%2)*.45,1.95],[2.8+i*1.2,26.5+(i%2)*.45,1.96]]),on('#e8b93c',1),.42)+lines(Array.from({length:13},(_,i)=>[[3.4+i*1.2,26.9-(i%2)*.45,1.95],[3.4+i*1.2,26.9-(i%2)*.45,1.96]]),on('#e2574c',1),.42);
  return art+word('OLD TOWN SQUARE',(u,v)=>[2.1+u*.8,27.64,.4+v*.5],on('#f6ecd6',1),.2)}},
 // Horsetooth Reservoir: the notched rock on its forested mountain, the long
 // lake between red-rimmed ridges, and the marina in its cove.
 horsetooth:{lot:[40,30],ground:'#7f9c55',scale:1.3,draw({form,tone,glow,glass,rock,boat,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),bright=glow?1.25:1,high=list=>pines(list.map(([x,y,z,s])=>[x-.629*z,y-1.003*z,s]),tone,'#44714c');
  // The mountain, and on its crest the three teeth with dark gaps between.
  let art=rock([[.8,9.6],[.8,.8],[28,.8],[31,4],[24,8.6],[12,10.4]],[[3,6,4.4],[4,2.4,6.2],[21,2.2,5.6],[25,3.6,3.2],[20,6.2,4],[11,7,4.8]],['#5f8459','#567a52','#698f61','#4d704b']);
  const gray=['#b9a89b','#a5958a','#c6b7ab','#93847a'],tooth=(a,b,c,d,z0,z1,z2)=>rock([[a,5.4,z0],[a+.5,3,z0],[b-.4,3,z0],[b,5.2,z0],[(a+b)/2,6,z0-.4]],[[c,5,z1],[c+.4,3.6,z1+.2],[d-.4,3.6,z2+.2],[d,4.8,z2],[(c+d)/2,5.4,(z1+z2)/2-.1]],gray);
  art+=rock([[6,5,5],[7,3,5],[19,3,5],[20,5,4.8],[13,5.6,4.6]],[[8,4.6,8.4],[9,3.6,8.6],[17,3.6,8.6],[17.6,4.6,8.2],[13,5,8.2]],['#5d4f49','#52453f','#675850','#4b3f3a'])+tooth(3.4,11.4,6.6,11.1,4.6,10.4,12)+tooth(11.9,14.3,12.1,14,4.6,11.8,12)+tooth(14.8,22.4,15.1,19,4.6,12.2,11);
  art+=high([[2.8,6.6,4.2,.6],[5,7,4.4,.65],[7.2,7.4,4.2,.6],[9.4,7,4.6,.65],[11.6,7.6,4.2,.6],[13.8,7,4.6,.65],[16,7.4,4,.6],[18.2,6.8,4.2,.65],[20.4,6.8,3.6,.6],[22.6,6,3.4,.65],[24.8,5,3,.6],[2.6,8.6,2,.65],[4.8,9,2,.6],[7,9,2.2,.65],[9.4,9.4,1.8,.6],[11.8,9.2,2.2,.65],[14.9,9.4,1.6,.6],[17.4,8.7,2,.65],[19.6,8.4,1.8,.6],[21.6,8,1.8,.65],[24,7.4,1.6,.6],[26.4,6.2,1.4,.6],[4.2,10,.6,.6],[9.4,10.6,.4,.6],[17.6,9.8,.6,.6],[23.6,8.8,.4,.6]]);
  // The lake with its red shore, deeper toward the middle.
  const shore=[[.2,11.4],[6,10.8],[12,11.6],[19,10.5],[26,11],[33,10],[39.8,10.4],[39.8,17.4],[35.6,18.6],[35,21],[31,23.4],[26.4,22.6],[24.6,19.6],[20,18.6],[13,19.4],[6,18.4],[.2,19]],deep=[[.2,13],[6,12.4],[12,13.2],[19,12.1],[26,12.6],[33,11.6],[39.8,12],[39.8,15.8],[33.4,17],[32.2,19.8],[29.4,20.8],[27,18.6],[20,16.8],[13,17.6],[6,16.6],[.2,17.2]];
  art+=paint(shore.map(([x,y])=>[x<1||x>39?x:x+(x-30)*(y>18.5&&x>24?.09:0),y+(y<13?-.55:.75),.02]),tone('#c47f5e'))+paint(shore.map(([x,y])=>[x,y,.03]),tone('#4a96bd',bright))+paint(deep.map(([x,y])=>[x,y,.04]),tone('#2f74a6',bright))+lines([[4,14,2.4],[10.6,15.6,2.2],[22.4,13.8,2.4],[35.4,14,2.2],[29.4,12.8,1.8]].map(([x,y,w])=>[[x,y,.05],[x+w,y,.05]]),on('#9fd3e8',.95),.15);
  // A ridge: a green slope in facets under a jagged rim of red rock.
  const ridge=(crest,base,colors,over='')=>{const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),n=crest.length-1;
   return form(Array.from({length:n},(_,i)=>[[crest[i],crest[i+1],base[i+1],base[i]],colors[i%colors.length],[i===n-1?.7:0,1,.9]]))+over+
    Array.from({length:n*2},(_,k)=>{const i=k>>1,u=k/2-i,v=u+.5,a=mix(crest[i],crest[i+1],u),b=mix(crest[i],crest[i+1],v),c=mix(base[i],base[i+1],v),d=mix(base[i],base[i+1],u),low=.13+(k*5%3)*.035,lift=.2+(k*7%4)*.13,face=[mix(a,d,low),mix(b,c,low+.015)],top=[[a[0],a[1],a[2]+lift],[b[0],b[1],b[2]+lift]];
     return paint([top[0],top[1],face[1],face[0]],tone(['#a95b42','#9b5039','#b4674c'][k%3],.96))+line([mix(top[0],face[0],.45),mix(top[1],face[1],.45)],tone('#86412e'),.12)}).join('')};
  art+=high([[29,6.4,1.4,.75],[33,6,1.8,.8],[37,5.8,1.6,.75]])+ridge([[27.4,7,.6],[30,6.4,2],[34,6.2,2.6],[37.4,6.2,2.4],[39.7,6.4,2.2]],[[27,9.6,0],[30.4,9.4,0],[34,9,0],[37.4,8.8,0],[39.7,9,0]],['#86a35a','#7c9952','#8dab60','#76924e']);
  // Boats out on the water, one of them pulling a skier.
  art+=lines([[[17.6,14.7,.06],[23.6,13,.06]],[[17.6,14.9,.06],[23.6,16.6,.06]]],on('#e6f5fb',1),.24)+line([[18.4,14.8,.7],[23.4,14.8,.6]],tone('#e6e0d2'),.09)+line([[23.4,14.8,.1],[23.7,14.8,1.2]],on('#e2574c',1),.4)+boat(15.6,14.8,'#f5f1e6',{size:-1.05})+boat(8,14.6,'#2f5f9e',{sail:'#f0b83c',size:.95})+boat(36.4,13.6,'#f5f1e6',{sail:'#e2574c',size:-.85});
  // The marina: boats in their slips along two piers.
  const pier=(x,y,w,d)=>form(prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],.05,.25,'#a5835f','#dcc9a4'));
  art+=pier(27.2,18.2,7.2,.6)+[28.2,30.4,32.6].map((x,i)=>boat(x,17.4,['#f5f1e6','#e2574c','#f5f1e6'][i],{size:.62})).join('')+pier(30.2,18.6,.7,5.4)+[[28.8,20.2,'#3b6ea8'],[28.6,21.8,'#f5f1e6'],[32.4,20.2,'#f5f1e6'],[32.6,21.8,'#3fae8f']].map(([x,y,c])=>boat(x,y,c,{size:x<30?-.62:.62})).join('');
  // The near ridge, with pines along its foot.
  art+=ridge([[1.2,22.6,1.8],[5,21.8,3.6],[9.6,21.6,4.3],[14.4,21.8,3.9],[18.6,22.4,2.6],[22.4,24.4,.1]],[[1.2,28.4,0],[5,28.9,0],[10,28.8,0],[14.8,28.2,0],[19.4,27.2,0],[22.8,25,0]],['#8fae5e','#85a456','#7c9a50','#8aa95b','#728e4a'],line([[23.6,28.6,.03],[17.4,28,.03],[12.6,26.8,1.15],[7.6,27.2,1],[10.6,24.8,2.45],[8,23,3.4]],tone('#d6bd8c'),.32));
  art+=high([[4.4,25.4,1.8,.6],[12.6,24.8,2.4,.6],[17.2,25,1.4,.6]])+pines([[2.2,29,.7],[18.4,29.2,.7],[21.4,26.6,.75]],tone,'#44714c');
  // The boathouse, the ramp and its road, red boulders and the sign.
  art+=paint([[24.4,29.8,.02],[28.2,29.8,.02],[28.2,25.6,.02],[39.8,25.6,.02],[39.8,24,.02],[27,24,.02],[26.8,22.4,.04],[24.8,22.4,.04]],tone('#8b8f92'))+car(26.2,26.9,'#d9d5c9')+form(prism([[36.6,20.4],[39.4,20.4],[39.4,23],[36.6,23]],0,1.9,'#e4dcca'))+panes(grid((a,z)=>[a,23.02,z],36.8,.3,2.4,1.3,3,1,.75,.95),glass)+form(pitched(frame(36.6,23),-.4,.5,3.6,3.6,1.8,1.3,'#4f7f7a','#e4dcca'));
  art+=rock([[23.6,20.8],[24.2,19.9],[25.4,20.2],[25.6,21.2],[24.4,21.6]],[[24,20.8,.9],[24.4,20.3,1.1],[25.1,20.4,1],[25.2,21,.8],[24.5,21.2,.8]],['#c4704f','#b16243','#d08463','#9d5539'])+rock([[35.6,27.8],[36.4,26.7],[38.6,26.9],[39.2,28.2],[37.4,29.2]],[[36.1,27.8,1.5],[36.7,27.1,1.9],[38.1,27.2,1.7],[38.5,28.1,1.3],[37.4,28.6,1.3]],['#c4704f','#b16243','#d08463','#9d5539']);
  art+=lines([[29.2,28.2],[34.4,28.2]].map(([x,y])=>[[x,y,0],[x,y,2.4]]),tone('#6b4a34'),.36)+form(prism([[28.8,28],[34.8,28],[34.8,28.4],[28.8,28.4]],.9,1.5,'#7d5638'))+word('HORSETOOTH',(u,v)=>[29.25+u*.355,28.42,1.25+v*.4],on('#f6ecd6',1),.13);
  return art}},
 // Gardens on Spring Creek: the glass Butterfly House by the visitor center,
 // the stage on the Great Lawn, rings of flowers and the creek.
 springcreek:{lot:[38,29],ground:'#7fae58',scale:1.2,draw({form,tone,glow,glass,rock,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),path='#dcc9a0',dots=(list,c,w=.6,z=.35)=>lines(list.map(([x,y])=>[[x,y,z],[x,y,z+.01]]),on(c,1),w),around=(x,y,r,s,n,from=0,to=2*Math.PI)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*(i+.5)/n;return [x+r*Math.cos(a),y+s*Math.sin(a)]});
  // Shadows, the paths and the Great Lawn with its picnic blankets.
  let art=panes([[[13,3.4,.02],[15,2.6,.02],[15,8.6,.02],[13,9.6,.02]],[[24.4,3.6,.02],[27,2.4,.02],[27,8.6,.02],[24.4,10.4,.02]],[[36.4,3.4,.02],[37.6,3,.02],[37.6,7.6,.02],[36.4,8.4,.02]]],shadow);
  art+=paint([[1,10.6,.03],[25.4,10.6,.03],[25.4,12.2,.03],[1,12.2,.03]],tone(path))+paint([[9,12.2,.03],[10.8,12.2,.03],[10.8,28.8,.03],[9,28.8,.03]],tone(path));
  art+=paint(oval(29.8,13.4,7.7,4.9,.03,26),tone(path))+paint(oval(29.8,13.4,7,4.3,.04,26),tone('#8fc262'))+[[27.2,12.8,'#e2574c'],[31.4,14.8,'#3b7ec0'],[29,15.6,'#f0b83c'],[33.6,13,'#f5f1e6'],[30,12.2,'#c65bb0']].map(([x,y,c])=>paint([[x,y,.06],[x+1.3,y,.06],[x+1.3,y+.9,.06],[x,y+.9,.06]],tone(c))).join('')+dots([[27.6,13.1],[28.2,13.3],[31.9,15],[29.6,15.9],[34.2,13.3],[30.6,12.5]],'#3d4a51',.42,.4);
  // The visitor center, stone below and wood above, under a slanted roof.
  art+=form(prism([[1.4,2.4],[13,2.4],[13,9.4],[1.4,9.4]],0,3.2,'#c9ab82'))+panes([[[1.4,9.42,0],[13,9.42,0],[13,9.42,.9],[1.4,9.42,.9]]],tone('#9c8f80'))+panes(grid((a,z)=>[a,9.43,z],1.8,.9,5.6,2,4,1,.82,.95),glass)+panes(grid((a,z)=>[a,9.43,z],10.6,.9,2.2,2,2,1,.8,.95),glass);
  art+=form([[[[.8,10.2,4],[13.4,10.2,4],[13.4,1.8,3],[.8,1.8,3]],'#6f8f94',up],[[[.8,10.2,4],[13.4,10.2,4],[13.4,10.2,3.6],[.8,10.2,3.6]],'#557277',[0,1,0]],[[[13.4,10.2,4],[13.4,1.8,3],[13.4,1.8,2.6],[13.4,10.2,3.6]],'#557277',[1,0,0]]])+panes(Array.from({length:8},(_,i)=>{const x=2+(i%4)*1.9,y=i<4?3:5.6,z=v=>3+(v-1.8)*.119+.04;return [[x,y,z(y)],[x+1.6,y,z(y)],[x+1.6,y+2.1,z(y+2.1)],[x,y+2.1,z(y+2.1)]]}),tone('#2f5f8f'));
  art+=form(prism([[7.8,9.4],[10.4,9.4],[10.4,10.7],[7.8,10.7]],0,4.9,'#a7694a','#c98a63'))+panes([patch((a,z)=>[a,10.72,z],8.3,.05,1.6,2.5)],glow?'#ffd98a':tone('#3d5563'));
  // The Butterfly House: glass on every side, with palms and butterflies inside.
  const x0=14.6,x1=24.4,y0=2.6,y1=10.4,mid=(x0+x1)/2,wall=4.2,peak=7.6,lit=glow?'#ffeeb0':tone('#b4e3ea'),low=glow?'#e9d27f':tone('#8cc9d4'),bars=glow?'#7d8a72':tone('#f1f4f2'),front=(a,z)=>[a,y1+.03,z],side=(a,z)=>[x1+.03,a,z];
  art+=form([[[[x0,y1,0],[x1,y1,0],[x1,y1,wall],[mid,y1,peak],[x0,y1,wall]],'!'+lit,[0,1,0]],[[[x1,y0,0],[x1,y1,0],[x1,y1,wall],[x1,y0,wall]],'!'+low,[1,0,0]]]);
  const palm=(put,a,h,c)=>line([put(a,.1),put(a+.1,h)],tone('#8a6a45',glow?1.4:1),.24)+panes([[-1.1,-.3],[-.9,.4],[-.2,.85],[.5,.8],[1.1,.3],[1.2,-.35]].map(([u,v])=>[put(a+.1,h),put(a+.1+u*.6-v*.12,h+v*.6+.16),put(a+.1+u,h+v),put(a+.1+u*.6+v*.12,h+v*.6-.16)]),tone(c,glow?1.5:1)),leafy=(put,list,c)=>panes(list.map(([a,r])=>Array.from({length:7},(_,i)=>put(a+r*Math.cos(i*Math.PI/6),.05+r*1.15*Math.sin(i*Math.PI/6)))),tone(c,glow?1.5:1));
  art+=leafy(front,[[15.8,1],[18.2,1.2],[21,1.1],[23.3,.9]],'#4d8f55')+leafy(side,[[4,1],[6.4,1.2],[9,1]],'#3f7d4b')+palm(front,17.2,2.9,'#4d8f55')+palm(front,21.9,3.4,'#5aa05f')+palm(side,5.2,2.7,'#3f7d4b')+dots([[15.7,y1+.1],[18.6,y1+.1],[20.6,y1+.1]],'#ef5f7f',.42,.7);
  art+=form([[[[x1+.3,y0-.2,wall-.1],[x1+.3,y1+.2,wall-.1],[mid,y1+.2,peak+.1],[mid,y0-.2,peak+.1]],'!'+(glow?'#f6e096':tone('#a3d9e2')),[.6,0,.9]],[[[x0-.3,y0-.2,wall-.1],[x0-.3,y1+.2,wall-.1],[mid,y1+.2,peak+.1],[mid,y0-.2,peak+.1]],'!'+(glow?'#ffeeb0':tone('#cdeef2')),[-.6,0,.9]]]);
  art+=lines([...[x0,16.9,mid,21.8,x1].map(a=>[front(a,0),front(a,a===mid?peak:wall+(a>x0&&a<x1?(1-Math.abs(a-mid)/(mid-x0))*(peak-wall):0))]),[front(x0,wall),front(x1,wall)],[front(x0,2.1),front(x1,2.1)],[side(y0,2.1),side(y1,2.1)],...[4.6,6.5,8.5].map(a=>[side(a,0),side(a,wall)]),...[y0-.2,4.6,6.5,8.5,y1+.2].flatMap(a=>[[[x1+.3,a,wall-.06],[mid,a,peak+.14]],[[x0-.3,a,wall-.06],[mid,a,peak+.14]]]),[[mid,y0-.2,peak+.15],[mid,y1+.2,peak+.15]],[[x1+.3,y0-.2,wall-.05],[x1+.3,y1+.2,wall-.05]]],bars,.17);
  // The stage: a curved wooden canopy on leaning posts.
  art+=form(prism([[27.4,3],[36.2,3],[36.2,7.8],[27.4,7.8]],0,.8,'#a39a8c','#b98a5e'))+paint([[27.6,3.4,.8],[36,3.4,.8],[36,3.4,3.4],[27.6,3.4,3.4]],tone('#6b4e3a'));
  const roof=Array.from({length:7},(_,i)=>[2.2+i*1.08,3.4+3.2*Math.sin(i*Math.PI/14)]);
  art+=lines([[28.2,30.4],[35.4,33.2]].flatMap(([a,b])=>[[[a,7.2,.8],[a-.4,7.6,6.3]],[[a,7.2,.8],[b,6.4,6.1]]]),tone('#8a5f3f'),.3)+form(roof.slice(1).map(([y,z],i)=>[[[26.8,roof[i][0],roof[i][1]],[36.8,roof[i][0],roof[i][1]],[36.8,y,z],[26.8,y,z]],i%2?'#efe9dc':'#e3dccb',[0,-.4,1]]).concat([[[[26.8,roof[6][0],roof[6][1]],[36.8,roof[6][0],roof[6][1]],[36.8,roof[6][0],roof[6][1]-.45],[26.8,roof[6][0],roof[6][1]-.45]],'#b98a5e',[0,1,0]]]))+line(roof.map(([y,z])=>[36.8,y,z-.2]),tone('#b98a5e'),.4);
  // Rings of flowers around a little fountain.
  const cx=9.9,cy=20,bed=(r,s,c)=>paint(oval(cx,cy,r,s,.05,28),tone(c));
  art+=bed(7.9,6.5,path)+bed(7.3,5.9,'#5c8a45')+bed(5.6,4.4,path)+bed(5,3.8,'#5c8a45')+bed(3.3,2.4,path);
  art+=dots(around(cx,cy,6.95,5.55,26),'#8f62c4',.95)+dots(around(cx,cy,6.1,4.8,22),'#b48be0',.85)+dots(around(cx,cy,4.65,3.5,20).filter((_,i)=>i%2),'#ef5a5a',.9)+dots(around(cx,cy,4.65,3.5,20).filter((_,i)=>!(i%2)),'#f6c43d',.9)+dots(around(cx,cy,3.85,2.8,16),'#f58ab4',.75);
  art+=panes([[[cx-.8,cy+2,.36],[cx+.8,cy+2,.36],[cx+.8,cy+6.5,.36],[cx-.8,cy+6.5,.36]],[[cx-.8,cy-6.5,.36],[cx+.8,cy-6.5,.36],[cx+.8,cy-2,.36],[cx-.8,cy-2,.36]]],tone(path));
  art+=form([...ring(cx,cy,[1.9,1.4],0,[1.9,1.4],.55,'#b9ab98',{n:14}),disc(cx,cy,1.9,1.4,.55,'#d3c7b4',14)])+paint(oval(cx,cy,1.5,1.05,.57,14),on('#4fa3cc',.95))+lines([0,1,2,3,4].map(i=>{const a=i*1.257;return [[cx+1.1*Math.cos(a),cy+.75*Math.sin(a),.6],[cx+.6*Math.cos(a),cy+.4*Math.sin(a),2.1],[cx,cy,1]]}),on('#dff4fb',1),.16);
  // The creek from its waterfall in the rock garden, under a bridge.
  const stream=[[24.8,20.4],[27.6,20],[29.4,21.8],[32,22.6],[35.4,22.2],[37.95,23],[37.95,25.4],[34.6,24.8],[31.2,25.2],[27.4,24.2],[24.6,22.6]];
  art+=paint(stream.map(([x,y])=>[x>37?x:30+(x-30)*1.09,22.6+(y-22.6)*1.28,.04]),tone('#c9b78f'))+paint(stream.map(([x,y])=>[x,y,.05]),on('#4a9cc6',.95))+lines([[[28.4,22.6,.07],[30,23.6,.07]],[[33.4,23.6,.07],[35,23.4,.07]]],on('#c4e8f5',1),.15);
  const stone=['#b9a893','#a69581','#c9b9a4','#94846f'],boulder=(x,y,s,h,z=0)=>rock([[-1,-.4],[-.3,-.9],[.8,-.7],[1,.2],[.3,.8],[-.75,.6]].map(([u,v])=>[x+u*s,y+v*s,z]),[[-.7,-.3],[-.2,-.6],[.6,-.4],[.7,.15],[.2,.5],[-.5,.4]].map(([u,v])=>[x+u*s,y+v*s,z+h]),stone);
  art+=boulder(23.4,19.6,1.3,1.8)+boulder(26,18.8,1.5,2.6)+boulder(24.6,19.8,.9,2.2)+lines([[[25.4,20.1,2],[25.5,20.7,1],[25.6,21.2,.08]],[[25.9,20.1,2.1],[26,20.7,1.1],[26.1,21.2,.08]]],on('#dff4fb',1),.34)+boulder(23.6,21.4,.8,.8)+boulder(28.4,20.2,.7,.7);
  const bridge=t=>[32.4+t*.2,21+t*4.8,.2+1.3*Math.sin(Math.PI*t)],steps=Array.from({length:7},(_,i)=>bridge(i/6));
  art+=panes(steps.slice(1).map(([x,y,z],i)=>[[steps[i][0],steps[i][1],steps[i][2]],[steps[i][0]+1.9,steps[i][1],steps[i][2]],[x+1.9,y,z],[x,y,z]]),tone('#b07f50'))+lines([0,1.9].flatMap(o=>[steps.map(([x,y,z])=>[x+o,y,z+1.05]),...[0,2,4,6].map(i=>[[steps[i][0]+o,steps[i][1],steps[i][2]],[steps[i][0]+o,steps[i][1],steps[i][2]+1.05]])]),tone('#8a5f3f'),.2);
  // Trees and more flowers, the sign, and butterflies over it all.
  art+=dots([[27.4,26],[28.4,26.5],[29.4,26.1],[30.4,26.7],[35.8,27],[36.6,26.6],[35.2,26.3]],'#f6c43d',.8,.5)+dots([[27.9,26.9],[29,27.3],[30,27.4],[36.2,27.6],[35,27.5]],'#ef5a5a',.75,.4)+grove([[19.6,14.2,.7],[36,18.6,.8],[20.6,17.6,.65,'#d58fb8'],[2.2,26.8,.7]],tone,'#4f9350');
  art+=form(prism([[13.4,26.6],[26,26.6],[26,27.8],[13.4,27.8]],0,1.9,'#a7937c','#cdbda6'))+word('SPRING CREEK',(u,v)=>[14.3+u*.62,27.83,.42+v*.55],on('#ffffff',1),.2)+dots(Array.from({length:10},(_,i)=>[14.2+i*1.24,27.2]),'#ef5a5a',.6,2.1);
  const wing=[[[0,.12],[.3,.86],[.95,1.05],[1.05,.5],[.55,.02]],[[0,.02],[.6,-.02],[.82,-.42],[.45,-.86],[.1,-.4]]],fly=(x,y,z,r,c,k)=>{const at=flatly(x,y,z,r),side=(s,by)=>wing.map(w=>w.map(([u,v])=>at([u*s*by+.1*s,v+u*.14*k])));return panes([...side(1,k>0?1:.72),...side(-1,k>0?.72:1)],on('#2b2420',1))+panes([...side(1,k>0?1:.72),...side(-1,k>0?.72:1)].map(w=>{const mx=w.reduce((s,p)=>s+p[0],0)/5,my=w.reduce((s,p)=>s+p[1],0)/5,mz=w.reduce((s,p)=>s+p[2],0)/5;return w.map(p=>[mx+(p[0]-mx)*.72,my+(p[1]-my)*.72,mz+(p[2]-mz)*.72])}),on(c,1))+line([at([0,.55]),at([0,-.6])],on('#2b2420',1),+(r*.2).toFixed(2))};
  return art+fly(6,20,6.2,2,'#f28a2e',1)+fly(15.4,17.2,5.4,1.5,'#f6c43d',-1)+fly(20.6,10.8,10.4,1.7,'#f28a2e',-1)}},
 // The Shops at Foothills: the mall's tall entrance, the cinema at the end of
 // the lawn, fire pits under strings of lights, and shops along the street.
 foothills:{lot:[40,30],ground:'#b9ada0',scale:1.3,draw({form,tone,tint,glow,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),teal=tint||'#4f9e8a',wood='#b07c4e',char='#4a5054',stone='#cbb89c',dark=glow?'#ffd98a':tone('#5d7a86'),front=y=>(a,z)=>[a,y+.03,z],right=(x,y)=>(a,z)=>[x+.03,y-a,z];
  // A box of walls under a roof that leans, high at the front.
  const lean=(x,y,w,d,h,back,color,roof,edge,out=.8)=>form([[[[x,y+d,0],[x+w,y+d,0],[x+w,y+d,h],[x,y+d,h]],color,[0,1,0]],[[[x+w,y,0],[x+w,y+d,0],[x+w,y+d,h],[x+w,y,back]],color,[1,0,0]]])+form([[[[x-.3,y+d+out,h+.1],[x+w+.5,y+d+out,h+.1],[x+w+.5,y-.2,back],[x-.3,y-.2,back]],roof,up],[[[x-.3,y+d+out,h+.1],[x+w+.5,y+d+out,h+.1],[x+w+.5,y+d+out,h-.4],[x-.3,y+d+out,h-.4]],edge,[0,1,0]],[[[x+w+.5,y+d+out,h+.1],[x+w+.5,y-.2,back],[x+w+.5,y-.2,back-.5],[x+w+.5,y+d+out,h-.4]],edge,[1,0,0]]]);
  let art=panes([[[15,2.6,.03],[17,2.2,.03],[17,9,.03],[15,11.4,.03]],[[33.2,1.6,.03],[36.6,1,.03],[36.6,6.4,.03],[33.2,8.6,.03]]],shadow);
  // The street, its crossing and the paving around the lawn.
  art+=paint([[.2,23.6,.02],[39.8,23.6,.02],[39.8,29.8,.02],[.2,29.8,.02]],tone('#666d71'))+lines([[[.6,26.7,.04],[17.4,26.7,.04]],[[22.8,26.7,.04],[39.4,26.7,.04]]],tone('#e8c65a'),.14)+panes(Array.from({length:7},(_,i)=>[[18.4,23.9+i*.84,.04],[22,23.9+i*.84,.04],[22,24.3+i*.84,.04],[18.4,24.3+i*.84,.04]]),tone('#e9ecec'))+lines([15,19.6].map(y=>[[.4,y,.03],[15.4,y,.03]]).concat([4.4,9.4].map(x=>[[x,13.6,.03],[x,23.4,.03]]),[[[36.4,14.6,.03],[36.4,23.4,.03]]]),tone('#a3968a'),.14);
  // The cinema: a dark box with a tall lit lobby and its name along the top.
  art+=form(prism([[17.4,1.4],[33.2,1.4],[33.2,9],[17.4,9]],0,8.4,char,'#7d8387'))+form(prism([[23,3],[28,3],[28,5.6],[23,5.6]],8.4,1.1,'#8f969a','#aeb5b8'))+panes(Array.from({length:3},(_,i)=>patch(right(33.2,9),.6+i*2.4,1,1.7,6.4)),tone('#6b4e3a'));
  art+=form(prism([[20,9],[30.6,9],[30.6,10],[20,10]],0,6,'#6b4e3a','#8a6a4f'))+panes(grid(front(10),20.4,.1,9.8,5.4,6,2,.9,.93),glow?'#ffd98a':glass)+panes([patch(front(9),17.8,.8,1.7,3.4),patch(front(9),31.1,.8,1.7,3.4)],on('#e2574c',1))+panes([patch(front(9.02),18.05,1.7,1.2,2.2),patch(front(9.02),31.35,1.7,1.2,2.2)],on('#f3c24a',1));
  art+=form(prism([[19.4,9],[31.2,9],[31.2,11.2],[19.4,11.2]],3,.45,'#d9d3c6','#e9e4d8'))+lines(Array.from({length:12},(_,i)=>[[19.9+i*.98,11.23,3.22],[19.91+i*.98,11.23,3.22]]),glow?'#fff2c0':tone('#f7e7b0'),.3)+word('CINEMA',(u,v)=>[21.2+u*.98,9.05,6.45+v*.75],on('#ff5b4c',1),.3);
  // The mall: shops with awnings, then the entrance under a high leaning roof.
  art+=form(prism([[1.2,2],[15,2],[15,12],[1.2,12]],0,5,'#a86a4c','#97918a'))+form(prism([[1.2,11.9],[9,11.9],[9,12.2],[1.2,12.2]],4.5,.8,stone))+form(prism([[3,4],[6.6,4],[6.6,7],[3,7]],5,1.1,'#9aa1a4','#b4babc'));
  art+=panes(grid(front(12),1.5,.1,7.4,2.7,3,1,.86,.98),dark)+panes(grid(right(15,12),.7,.1,8.6,2.7,3,1,.8,.98),dark)+panes(grid(right(15,12),.7,3.2,8.6,1.4,6,1,.6,.8),glass)+form([[1.6,teal],[4.1,'#e0a63a'],[6.6,'#c65a48']].map(([a,c])=>[[[a,12.03,3.7],[a+2.2,12.03,3.7],[a+2.2,13.2,2.9],[a,13.2,2.9]],c,[0,.6,1]]));
  art+=lean(9.2,7,5.8,6.4,8.6,6.4,stone,'#c9ced0',wood,1)+panes(grid(front(13.4),9.8,.1,4.6,7.4,3,3,.9,.93),glow?'#ffe2a0':glass)+panes([patch(front(13.42),9.5,3,5.2,.7)],on(teal,1))+lines([9.5,14.7].map(x=>[[x,14.1,0],[x,14.1,8.2]]),tone(wood),.5);
  art+=form(prism([[1.4,12],[9.2,12],[9.2,12.7],[1.4,12.7]],5.3,.3,char))+word('FOOTHILLS',(u,v)=>[1.5+u*.58,12.5,5.7+v*.85],on('#ffffff',1),.2);
  // A café with a green roof, and its umbrellas.
  art+=lean(34.6,8,4.4,4.6,4,3.2,wood,'#7fa65a','#4a5054',.9)+panes(grid(front(12.6),34.9,.1,3.8,2.9,3,1,.86,.98),dark)+panes(grid(right(39,12.6),.4,.6,3.6,2,2,1,.8,.95),glass);
  // The lawn in stripes, with chairs in bright colors and two fire pits.
  art+=paint([[16.4,12.8,.03],[33.4,12.8,.03],[33.4,21.6,.03],[16.4,21.6,.03]],tone('#d8ccb9'))+paint([[17.2,13.5,.05],[32.6,13.5,.05],[32.6,20.9,.05],[17.2,20.9,.05]],tone('#6ea94f'))+panes(Array.from({length:4},(_,i)=>[[19.1+i*3.85,13.5,.06],[21.03+i*3.85,13.5,.06],[21.03+i*3.85,20.9,.06],[19.1+i*3.85,20.9,.06]]),tone('#7dba5c'));
  const seat=(x,y,c)=>form(prism([[x,y],[x+.9,y],[x+.9,y+.9],[x,y+.9]],.25,.25,c).concat([[[[x,y,.4],[x+.9,y,.4],[x+.9,y-.35,1.5],[x,y-.35,1.5]],c,[0,1,.3]]])),fire=(x,y)=>form([...ring(x,y,[1,.85],0,[1,.85],.6,'#9a8c7d',{n:10}),disc(x,y,1,.85,.6,'#3b3532',10)])+paint([[-.5,.6],[-.55,1.1],[-.2,1.3],[-.1,2],[.25,1.5],[.5,1.6],[.5,.6]].map(([u,v])=>[x+u,y,v]),on('#f58a2e',1))+paint([[-.25,.6],[-.25,1],[0,1.4],[.25,1],[.25,.6]].map(([u,v])=>[x+u,y+.02,v]),on('#ffd65a',1));
  art+=seat(19.6,15,'#e2574c')+seat(21.2,15,'#f0b83c')+seat(28,15.2,'#3b8ec0')+seat(29.6,15.2,teal)+fire(20.8,17.6)+fire(29.2,17.8)+seat(24.2,18.6,'#f0b83c')+seat(25.8,18.6,'#e2574c');
  // Trees around it, the string lights and umbrellas.
  const pole=(x,y)=>line([[x,y,0],[x,y,5.4]],tone('#3c4448'),.24),string=(a,b,n)=>{const at=t=>a.map((v,i)=>v+(b[i]-v)*t-(i>1?1.3*4*t*(1-t):0));return line(Array.from({length:7},(_,i)=>at(i/6)),tone('#5a6469'),.08)+lines(Array.from({length:n},(_,i)=>{const p=at((i+.5)/n);return [p,[p[0],p[1],p[2]-.01]]}),glow?'#ffe39a':tone('#fff3d0'),.42)};
  const shade=(x,y,c,d)=>panes([oval(x+1.4,y-.6,1.6,1.1,.05,8)],shadow)+line([[x,y,0],[x,y,2.5]],tone('#e6e0d2'),.2)+form([disc(x,y,.9,.9,1,'#dcd6c8',8),...ring(x,y,[1.6,1.6],2.2,[.06,.06],3.1,i=>i%2?c:d,{n:8})]);
  art+=pole(17,13.2)+pole(32.8,13.2)+string([17,13.2,5.4],[32.8,21.2,5.4],12)+string([32.8,13.2,5.4],[17,21.2,5.4],12)+pole(17,21.2)+pole(32.8,21.2);
  art+=grove([[2.6,16.8,.8,'#5f9a4c'],[7,16.8,.8,'#5f9a4c'],[12.6,17.2,.75,'#8fae48'],[37.6,17.8,.75,'#8fae48']],tone)+shade(35.4,15.6,teal,'#efe9dc')+shade(36.4,20.6,'#e0a63a','#efe9dc');
  art+=[[2.4,'#d9d5c9'],[6.2,'#b8433a'],[13.4,'#3b6ea8'],[25,'#e6e2d6'],[32.4,teal]].map(([x,c])=>car(x,22.6+2.2,c,true)).join('')+car(9.4,28,'#efefe8',true)+car(28.6,28,'#3d4449',true);
  return art+grove([[3.4,21.6,.65,'#5f9a4c'],[9.8,21.6,.65,'#5f9a4c'],[14.8,21.6,.65,'#5f9a4c']],tone)}}
}));
