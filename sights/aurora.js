// The places of Aurora.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,arch,flatly,grove,pines,gable,word})=>({
 // Gaylord Rockies: the lodge tower with its row of timber gables, the great
 // glass hall facing the mountains, red chairs on the lawn and the slides.
 gaylord:{lot:[39,29],ground:'#5c8a50',scale:1.35,draw({form,tone,glow,pane}){
  const on=(hex,by)=>glow?hex:tone(hex,by),cream='#ddcfb0',brown='#7a5542',slate='#7f8f9c',stone='#a08d78',timber='#6d4a38',dark=glow?'#ffd98a':tone('#41525c');
  let art=form([[[[0,26.4,.02],[39,26.4,.02],[39,29,.02],[0,29,.02]],'#626b6d',up],[[[22.4,14,.02],[38.4,14,.02],[38.4,25.4,.02],[22.4,25.4,.02]],'#c9b797',up],[[[1.4,20.6,.02],[21.4,20.6,.02],[21.4,25.6,.02],[1.4,25.6,.02]],'#6fae52',up]])+line([[1,27.7,.04],[38,27.7,.04]],on('#e9e4d2',.95),.16);
  art+=panes([[[36.6,3,.02],[38.8,2.4,.02],[38.8,9,.02],[36.6,10,.02]],[[20.4,20,.02],[22.6,19,.02],[22.6,11,.02],[20.4,11,.02]]],shadow);
  // A wing: cream floors, brown top floors, windows and a metal roof.
  const wing=(x,w,y,d,h,top,rise)=>{const f=frame(x,y),front=onWall(f,.02),side=(a,z)=>[x+w+.02,y-d+a,z],cols=Math.round(w/1.15),rows=Math.round(h/1.45),deep=Math.round(d/1.5);
   return form([...block(f,0,0,w,d,0,h,cream),...block(f,-.1,.1,w+.2,d+.2,h,top,brown)])+panes([...grid(front,.3,.2,w-.6,h-.3,cols,rows,.46,.56),...grid(side,.3,.2,d-.6,h-.3,deep,rows,.46,.56)],dark)+panes([...grid((a,z)=>f(a,.13,z),.3,h+.1,w-.6,top-.3,cols,Math.round(top/1.45),.46,.56),...grid((a,z)=>[x+w+.13,y-d+a,z],.3,h+.1,d-.6,top-.3,deep,Math.round(top/1.45),.46,.56)],dark)+form(pitched(f,-.5,.6,w+1,d+1.2,h+top,rise,slate,brown))};
  // A timber gable that stands out from a wing.
  const bay=(x,y,w,h,top,rise,deep=3.4)=>{const f=frame(x,y),front=onWall(f,.02);return form(block(f,0,0,w,deep,0,h,cream))+form(block(f,-.1,.1,w+.2,deep,h,top,brown))+panes(grid(front,.2,.2,w-.4,h-.3,2,Math.round(h/1.45),.4,.56),dark)+panes(grid(onWall(f,.12),.2,h+.1,w-.4,top-.3,2,Math.round(top/1.45),.4,.56),dark)+
   form(pitched(f,-.5,.6,w+1,deep+3,h+top,rise,slate,brown,{across:true}))+lines([[f(-.4,.63,h+top),f(w/2,.63,h+top+rise-.1),f(w+.4,.63,h+top)],[f(w*.2,.63,h+top+rise*.34),f(w*.8,.63,h+top+rise*.34)]],tone('#caa57e'),.18)};
  art+=wing(27.6,9,8.6,5.4,7,2.6,2.2)+bay(29.2,9.4,2.8,7,2.4,2)+bay(33.2,9.4,2.8,7,2.4,2);
  art+=wing(3,25,7.8,6,9.4,3.6,2.6)+[4.2,8.4,12.6,16.8].map(x=>bay(x,8.7,3,9.4,3.2,2.3)).join('')+bay(21.6,9.6,5.4,9.8,4,3.2,5);
  art+=form(prism([[13.4,3],[16.6,3],[16.6,5],[13.4,5]],14.6,2.4,'#d8c9a8','#b9ab90'));
  art+=pines([[2,17.2,1.05],[1.7,20,.85],[3.8,14.8,.9]],tone,'#3f7a5a');
  // The great hall: a steep roof over a wall of glass in a timber frame.
  const g=frame(5.4,20),face=onWall(g,.02),w=15,z0=2,h=10.4,edge=a=>a<w/2?z0+(h-z0)*a/(w/2):z0+(h-z0)*(w-a)/(w/2);
  art+=form([...block(g,.6,0,w-1.2,9.6,0,z0,stone),[[g(.6,0,z0),g(w-.6,0,z0),g(w/2,0,h-.5)],stone,[0,1,0]]])+panes(Array.from({length:12},(_,i)=>{const a=1.3+i*1.04,b=a+.94;return [face(a,.1),face(b,.1),face(b,edge(b)-1),face(a,edge(a)-1)]}).concat([[face(w/2-.6,edge(w/2-.6)-1),face(w/2+.6,edge(w/2+.6)-1),face(w/2,h-1)]]),glow?'#ffe2a4':tone('#356c8c',1.25));
  art+=lines([2,3.7,5.4,7.1].map(z=>{const a=Math.max(1.3,(z+1-z0)*(w/2)/(h-z0));return [face(a,z),face(w-a,z)]}),tone('#24485c'),.1);
  for(const a of [3,w-3.8])art+=form(block(frame(5.4+a,20.4),0,0,.9,.6,0,edge(a+.4)-.6,stone));
  art+=form(pitched(g,-.6,1.1,w+1.2,10.6,z0-.7,h-z0+.9,slate,timber,{across:true}).slice(0,2))+lines([[g(-.5,1.14,z0-.6),g(w/2,1.14,h+.1),g(w+.5,1.14,z0-.6)]],tone('#8d6349'),.62)+lines([[g(2.6,.5,4.6),g(w/2,.5,6.6),g(w-2.6,.5,4.6)],[g(w/2,.5,6.6),g(w/2,.5,h-.4)]],tone('#8d6349'),.42);
  // Red chairs and boulders on the lawn.
  for(const [x,y] of [[3.4,22.4],[5.8,23.4],[8.4,22.2],[13,23.6],[15.6,22.4],[18.4,23.8]])art+=paint([[x,y,.5],[x+.8,y,.5],[x+.9,y-.7,1.5],[x+.1,y-.7,1.5]],on('#e23a40',.98))+paint([[x,y,.5],[x+.8,y,.5],[x+.8,y+.8,.35],[x,y+.8,.35]],on('#c62d34',.98))+lines([[[x,y+.8,0],[x,y+.8,.5]],[[x+.8,y+.8,0],[x+.8,y+.8,.5]]],on('#a8242b'),.14);
  art+=form([[10.2,24,.8],[11.4,24.4,.6]].flatMap(([x,y,r])=>ring(x,y,[r,r*.8],0,[r*.5,r*.4],r*.8,'#c4b8aa',{n:6,from:.3,to:6.583})));
  // The pool lodge, its pool, and slides from the stone tower.
  const l=frame(29.4,14.8);
  art+=form(block(l,0,0,7,3.4,0,1.8,stone))+form([[[l(0,0,1.8),l(7,0,1.8),l(3.5,0,4.6)],'#4d7d95',[0,1,0]]])+panes([0,1,2,3].map(i=>patch(onWall(l,.03),.5+i*1.55,.2,1.3,1.5)),glow?'#ffe2a4':tone('#5b93ad'))+form(pitched(l,-.6,.7,8.2,4.6,1.5,3.6,slate,timber,{across:true}).slice(0,2))+lines([[l(-.5,.72,1.6),l(3.5,.72,5),l(7.5,.72,1.6)],[l(1.5,.3,2.6),l(5.5,.3,2.6)]],tone('#8d6349'),.36);
  art+=paint([[25.6,17.4,.05],[30,16.4,.05],[36.4,16.8,.05],[37.4,20,.05],[35.6,23.8,.05],[29.4,24.2,.05],[25.4,22.4,.05]],on('#e9dfc6',1))+paint([[26.4,17.9,.07],[30.2,17,.07],[35.8,17.4,.07],[36.6,20,.07],[35,23.2,.07],[29.6,23.5,.07],[26.3,21.9,.07]],on(glow?'#4fd0ea':'#35b2cc',1))+lines([[[29,20.8,.08],[30.8,20.6,.08]],[[32.6,22.2,.08],[34.4,22,.08]],[[33,18.4,.08],[34.6,18.3,.08]]],on('#a8ecf5',1),.2);
  const sx=24.4,sy=15.4,square=(r,z,q,h,color)=>ring(sx,sy,[r,r],z,[q,q],h,color,{n:4,from:Math.PI/4,to:Math.PI*2.25});
  art+=form(square(1.7,0,1.4,4.6,stone))+form(square(1.4,4.6,1.4,5.8,glow?'!#ffe19a':'#5a4a3e'))+form(square(2.4,5.7,.05,7.4,slate));
  const slide=(points,color,shine)=>line(points,on(color),.8)+line(points.map(([a,b,c])=>[a-.1,b-.1,c+.2]),on(shine),.22);
  art+=slide([[25.4,15.4,4.6],[27,15.8,4.2],[28.4,16.8,3.6],[28.6,18.2,3],[27.6,19,2.4],[26.8,19.8,1.6],[27.6,20.8,.8],[28.8,21.2,.2]],'#2f86c8','#a5d6f2')+slide([[24.6,16.4,4.2],[24.6,17.8,3.6],[25.6,18.8,2.6],[26.2,20.4,1.4],[27.2,22,.3]],'#f0b232','#fbe2a0');
  for(const [x,y,c] of [[32.4,24.6,'#d8433f'],[35.4,24.8,'#d8433f'],[37.6,22,'#d8433f']])art+=line([[x,y,0],[x,y,1.7]],tone('#8d6349'),.16)+form(ring(x,y,[1,1],1.6,[.02,.02],2.2,c,{n:8}));
  return art+pines([[22.4,21.6,.9],[21.8,24.4,.8]],tone,'#3f7a5a')+grove([[37.4,11.8,.7]],tone)}},
 // Southlands: the cinema's neon arch and tall red sign over the ice rink, the
 // Christmas tree, and Main Street's clock tower, lamps and banners.
 southlands:{lot:[40,31],ground:'#a89a8b',scale:1.35,draw({form,tone,tint,glow,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),tan='#d3a56b',brown='#a06d4b',stone='#dcc7a0',iron='#262b2e',blue=on('#5a8cff',1.05),gold=on('#ffcf4a',1),red=tint||'#c9542f',front=y=>(a,z)=>[a,y+.03,z],warm=glow?'#ffd98a':glass;
  let art=panes([[[31.4,3.4,.03],[33,2.6,.03],[33,8.6,.03],[31.4,10,.03]]],shadow);
  // Paving in bands, and the street along the front.
  art+=lines([11.6,24.4].map(y=>[[.2,y,.02],[39.8,y,.02]]).concat([5,15,25,35].map(x=>[[x,11.8,.02],[x,25.4,.02]])),tone('#8f7a6c'),.26)+paint([[.2,26.2,.02],[39.8,26.2,.02],[39.8,30.8,.02],[.2,30.8,.02]],tone('#666d71'))+lines(Array.from({length:7},(_,i)=>[[1.6+i*5.6,28.6,.04],[4.4+i*5.6,28.6,.04]]),tone('#e9ecec'),.14);
  // Shops on both sides, the right one with a round metal corner.
  const row=(x,w,y,h,c,o)=>shop(frame(x,y),0,0,w,7.4,h,c,o);
  art+=row(.8,4.4,10.4,5.6,'#c98a4e',{trim:'#e8d3a6',awning:'#8f3a34',floors:2,cols:3})+row(5.2,4,10,4.8,'#d9b47c',{trim:'#a5673f',awning:'#d9a43a',floors:2,cols:3});
  // The cinema's curved roof, then its front under two lines of neon.
  const x0=11.4,x1=28.8,mx=20.1,arc=Array.from({length:13},(_,i)=>{const t=i/12;return [x0+(x1-x0)*t,7+3.6*Math.sin(Math.PI*t)]});
  art+=form(arc.slice(1).map(([x,z],i)=>[[[arc[i][0],2,arc[i][1]],[x,2,z],[x,9,z],[arc[i][0],9,arc[i][1]]],'#8d8f90',[-(z-arc[i][1]),0,x-arc[i][0]]]).concat([[[[x1,2,0],[x1,9,0],[x1,9,7],[x1,2,7]],brown,[1,0,0]]]))+paint([[x0,9.02,0],[x1,9.02,0],...[...arc].reverse().map(([x,z])=>[x,9.02,z])],tone(tan,.95));
  const round=(rx,rz,n=16)=>Array.from({length:n+1},(_,i)=>[mx-rx*Math.cos(Math.PI*i/n),9.05,3.2+rz*Math.sin(Math.PI*i/n)]);
  art+=paint(round(6.3,5.7),tone(brown))+paint(round(5.5,4.9),glow?'#33406e':tone('#7fb7cf'))+lines([-3.6,-1.8,1.8,3.6].map(u=>[[mx+u,9.07,3.2],[mx+u,9.07,3.2+4.9*Math.sqrt(1-(u/5.5)**2)]]).concat([[[mx-4.4,9.07,6],[mx+4.4,9.07,6]]]),tone('#4b4f58',glow?1.3:1),.15)+panes([patch(front(9.06),mx-3.5,3.4,1.6,1.1),patch(front(9.06),mx+1.9,3.4,1.6,1.1)],glow?'#ffe9b0':tone('#b9dfe8'));
  art+=line(round(6.1,5.5),blue,.34)+line(arc.map(([x,z])=>[x,9.05,z+.08]),on('#9a7bff',1),.34)+word('SOUTHLANDS',(u,v)=>[mx-4.55+u*.625,9.12,4.7+v*.62],gold,.24);
  art+=form(prism([[13.6,9],[26.6,9],[26.6,10.6],[13.6,10.6]],2.5,.8,'#e0b56e','#c79a5a'))+panes(grid(front(9.03),13.8,.05,12.6,2.4,7,1,.86,1),warm)+lines([14,17.2,20.1,23,26.2].map(x=>[[x,10.4,0],[x,10.4,2.5]]),tone(brown),.4);
  // Its two towers of diamond brick, with lit tops.
  const tower=x=>{const w=3.4,y0=5.8,y1=9.6,h=8.4,diamond=(put,W)=>panes(Array.from({length:15},(_,i)=>{const r=i/3|0,c=i%3,u=(c+.5+(r%2?.5:0))*W/3,v=.95+r*1.55;return u<W-.2?[put(u-W/6+.06,v),put(u,v-.7),put(u+W/6-.06,v),put(u,v+.7)]:null}).filter(Boolean),tone('#c08a5f'));
   return form(prism([[x,y0],[x+w,y0],[x+w,y1],[x,y1]],0,h,brown,stone))+diamond((a,z)=>[x+a,y1+.03,z],w)+diamond((a,z)=>[x+w+.03,y1-a,z],y1-y0)+form(prism([[x-.25,y0-.25],[x+w+.25,y0-.25],[x+w+.25,y1+.25],[x-.25,y1+.25]],h,.5,stone))+form(prism([[x+.3,y0+.3],[x+w-.3,y0+.3],[x+w-.3,y1-.3],[x+.3,y1-.3]],h+.5,1.7,glow?'!#fff3cf':'#eef1ee'))+lines([1,1.7,2.4].map(a=>[[x+a,y1-.27,h+.5],[x+a,y1-.27,h+2.2]]),tone('#8b8378',glow?1.4:1),.13)+form(prism([[x-.6,y0-.6],[x+w+.6,y0-.6],[x+w+.6,y1+.6],[x-.6,y1+.6]],h+2.2,.42,'#6f5a4c','#9a8878'))+line([[x-.6,y1+.62,h+2.6],[x+w+.6,y1+.62,h+2.6],[x+w+.62,y0-.6,h+2.6]],on('#ffe3b0',1),.17)};
  art+=tower(9)+tower(27.8);
  // The tall sign over the arch.
  art+=form(prism([[mx-1.1,8.9],[mx+1.1,8.9],[mx+1.1,9.9],[mx-1.1,9.9]],8.6,8.4,glow?'!#e8344a':'#c8323f'))+line([[mx-1.1,9.93,8.7],[mx-1.1,9.93,17]],blue,.2)+line([[mx+1.1,9.93,8.7],[mx+1.1,9.93,17]],blue,.2)+form(prism([[mx-.8,9],[mx+.8,9],[mx+.8,9.8],[mx-.8,9.8]],17,1.5,glow?'!#d5f04e':'#cfe04a'))+[...'CINEMA'].map((c,i)=>word(c,(u,v)=>[mx-.42+u*.84,9.95,15.75-i*1.36+v*.48],on('#ffffff',1),.24)).join('');
  // Shops on the right, and their round corner.
  art+=row(33.2,6,10,5.2,'#a65f42',{trim:'#d9c39a',awning:'#3f6d5a',floors:2,cols:4})+panes(grid((a,z)=>[39.23,10-a,z],.6,.6,6.2,4.2,3,2,.5,.62),glass)+form([...ring(33.2,10,[1.9,1.9],0,[1.9,1.9],2.6,i=>i%3?'#7d8b92':'#b9c4c8',{n:18}),...ring(33.2,10,[1.9,1.9],2.6,[1.9,1.9],4.4,glow?'!#ffd98a':'#8fd3dc',{n:18}),...ring(33.2,10,[1.9,1.9],4.4,[1.9,1.9],5.6,'#8d999f',{n:18}),...ring(33.2,10,[2.7,2.7],5.6,[2.7,2.7],6,'#a7b2b7',{n:18}),disc(33.2,10,2.7,2.7,6,'#c9d1d4',18)]);
  // The rink, its boards and the skaters.
  const rink=(r,z)=>Array.from({length:32},(_,i)=>{const a=2*Math.PI*i/32,c=Math.cos(a),s=Math.sin(a),q=.42;return [19.4+(9.4+r)*Math.sign(c)*Math.abs(c)**q,18.4+(4.3+r)*Math.sign(s)*Math.abs(s)**q,z]}),skater=([x,y,c])=>line([[x,y,.5],[x+.25,y,1.7]],tone(c,1.1),.5)+line([[x+.25,y,2.15],[x+.25,y,2.16]],tone('#e6b894',1.1),.52)+line([[x-.35,y+.1,.12],[x,y,.6]],tone('#2b3236'),.22);
  art+=form(prism(rink(.35,0).map(([x,y])=>[x,y]),0,.5,'#e9edee','#f4f7f7'))+paint(rink(0,.52),on('#d9eef5',glow?.8:.98))+(glow?panes([[[18.9,14.6,.54],[21.3,14.6,.54],[21.3,22,.54],[18.9,22,.54]]],'#eba9b8')+panes([[[13,14.8,.54],[14.4,14.8,.54],[14.4,20,.54],[13,20,.54]],[[25,14.8,.54],[26.4,14.8,.54],[26.4,20,.54],[25,20,.54]]],'#f6efd2'):'')+lines([[13.4,17.4,3],[22.4,20.4,2.6],[16,20.8,2.2],[23.4,16.4,2]].map(([x,y,w])=>[[x,y,.55],[x+w,y-.5,.55]]),on('#ffffff',1),.12);
  art+=[[14.2,17,'#c8323f'],[23.8,16.8,'#3b6ea8'],[17.4,19.2,'#e0a63a'],[21.6,20.2,'#5f9a4c'],[25.6,19.8,'#8f5ab0'],[13,20.4,'#3b8ec0']].map(skater).join('');
  // Trees wrapped in lights, and the Christmas tree with its star.
  const twinkle=(x,y,s,n,r,h,c)=>lines(Array.from({length:n},(_,i)=>{const a=i*2.4,k=Math.sqrt((i+.5)/n),p=flatly(x,y,h,r)([k*Math.cos(a),k*Math.sin(a)]);return [p,[p[0],p[1],p[2]+.01]]}),on(c,1),s),lights=list=>grove(list.map(([x,y])=>[x,y,.85,glow?'#c79c5a':'#b08d58']),tone)+list.map(([x,y])=>twinkle(x,y,.26,11,1.2,2.1,'#fff1c4')).join('');
  art+=lights([[3,13.6],[2.4,20.8],[6.2,23]]);
  const tx=5.4,ty=16.8,fir=[[2.3,.8,1,3.6],[1.85,2.8,.75,5.4],[1.4,4.7,.05,7.4]];
  art+=panes([oval(tx+1.4,ty-.7,2.4,1.6,.03,10)],shadow)+line([[tx,ty,0],[tx,ty,1]],tone('#6b4a34'),.5)+form(fir.flatMap(([r,z,q,y])=>ring(tx,ty,[r,r],z,[q,q],y,i=>glow?(i%2?'!#a8323c':'!#c23f49'):(i%2?'#2f6b45':'#3a7a50'),{n:12})))+lines(Array.from({length:22},(_,i)=>{const t=(i+.5)/22,a=i*2.4%(Math.PI)-.25,r=2.25*(1-t)*1.02+.1,p=[tx+r*Math.cos(a),ty+r*Math.sin(a),1+t*6.2];return [p,[p[0],p[1],p[2]+.01]]}),on(glow?'#ffd0b8':'#e8424e',1),.3);
  const star=flatly(tx,ty,8,1);
  art+=lines(Array.from({length:8},(_,i)=>[star([0,0]),star([(i%2?.6:1)*Math.cos(i*Math.PI/4),(i%2?.6:1)*Math.sin(i*Math.PI/4)])]),on('#fffef4',1),.2);
  // The clock tower: brick, then a tall frosted lantern under its cap.
  const qx=35.6,qy=18.6,q=1.35,clock=put=>paint(patch(put,-.85,3.6,1.7,2.6),tone('#e6e0cf',glow?1.4:1))+paint(oval(0,0,.7,.7,0,14).map(([u,v])=>put(u,5+v)),on('#f7f3e6',1))+lines([[put(0,5),put(0,5.5)],[put(0,5),put(.36,4.9)]],tone('#4a3a30'),.13);
  art+=panes([[[qx+q,qy+q,.03],[qx+q+1.6,qy+.6,.03],[qx+q+1.6,qy-q-.6,.03],[qx+q,qy-q,.03]]],shadow)+form(prism([[qx-q-.25,qy-q-.25],[qx+q+.25,qy-q-.25],[qx+q+.25,qy+q+.25],[qx-q-.25,qy+q+.25]],0,1.2,'#a98c6c'))+form(prism([[qx-q,qy-q],[qx+q,qy-q],[qx+q,qy+q],[qx-q,qy+q]],1.2,5.8,'#c7a27a','#7d6a58'))+clock((a,z)=>[qx+a,qy+q+.03,z])+clock((a,z)=>[qx+q+.03,qy-a,z]);
  art+=form([...ring(qx,qy,[1.75,1.75],7,[1.2,1.2],7.8,'#5a4a42',{n:8,from:Math.PI/8,to:Math.PI*2+Math.PI/8}),...ring(qx,qy,[1.12,1.12],7.8,[1.12,1.12],11.4,glow?'!#fff0c4':'#dfe6e2',{n:8,from:Math.PI/8,to:Math.PI*2+Math.PI/8}),...ring(qx,qy,[1.4,1.4],11.4,[1.4,1.4],11.7,'#5a4a42',{n:8,from:Math.PI/8,to:Math.PI*2+Math.PI/8}),...ring(qx,qy,[1.4,1.4],11.7,[.1,.1],12.7,'#8b9a9c',{n:8,from:Math.PI/8,to:Math.PI*2+Math.PI/8})])+lines([9,10.2].map(z=>Array.from({length:5},(_,i)=>[qx+1.14*Math.cos(Math.PI/8+(i-1)*Math.PI/4),qy+1.14*Math.sin(Math.PI/8+(i-1)*Math.PI/4),z])).concat([0,1,2,3].map(i=>[7.8,11.4].map(z=>[qx+1.14*Math.cos(Math.PI/8+(i-.5)*Math.PI/4+Math.PI/8),qy+1.14*Math.sin(Math.PI/8+(i-.5)*Math.PI/4+Math.PI/8),z]))),tone('#5a4a42',glow?1.3:1),.13);
  // Lamps with two hanging globes and striped banners, and cars at the curb.
  const lamp=(x,y)=>line([[x,y,0],[x,y,6]],tone(iron),.28)+lines([-1,1].map(k=>[[x,y,5.4],[x+k*.5,y,6],[x+k*1.1,y,5.9],[x+k*1.25,y,5.3]]),tone(iron),.17)+[-1,1].map(k=>[['#f0c64a',.3,.56],['#e58a35',.56,.82],[red,.82,1.1]].map(([c,a,b])=>paint([[x+k*a,y+.02,4.6],[x+k*b,y+.02,4.6],[x+k*b,y+.02,2.5],[x+k*a,y+.02,2.5]],on(c,.98))).join('')).join('')+lines([-1,1].map(k=>[[x+k*1.25,y,5],[x+k*1.25,y,5.01]]),glow?'#fff3c4':tone('#f4f1e8'),.66);
  art+=[[9.4,24.8],[19.4,24.8],[29.4,24.8]].map(([x,y])=>lamp(x,y)).join('');
  return art+[[2.2,'#b8332f'],[12,'#dcd7ca'],[22.4,'#3d4449'],[32.4,'#b8332f']].map(([x,c])=>car(x,27.3,c,true)).join('')+car(7.6,29.6,'#e6e2d6',true)+car(27.4,29.6,'#3b6ea8',true)}},
 // Town Center at Aurora: the tall screen of timber louvers in its steel
 // frame, on stone piers, with the mall and its skylights behind.
 towncenter:{lot:[40,31],ground:'#7f8488',scale:1.35,draw({form,tone,tint,glow,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),wall='#d2bfa2',wood='#b8683c',steel='#9aa7ab',stone='#c4b496',blue=tint||'#2f8fc4',front=y=>(a,z)=>[a,y+.03,z],right=(x,y)=>(a,z)=>[x+.03,y-a,z];
  // Shadows, the walk along the mall and the lanes of the car park.
  let art=panes([[[36.6,3.4,.03],[39,2.6,.03],[39,9.4,.03],[36.6,11.6,.03]],[[26.6,13,.03],[30,11.8,.03],[30,14,.03],[26.6,15.4,.03]]],shadow)+paint([[.2,11.4,.02],[39.8,11.4,.02],[39.8,17.6,.02],[.2,17.6,.02]],tone('#cbbda6'))+lines(Array.from({length:9},(_,i)=>[[3.4+i*4.2,11.6,.03],[3.4+i*4.2,17.4,.03]]),tone('#b5a58c'),.13);
  art+=panes(Array.from({length:6},(_,i)=>[[15.4+i*1.3,17.8,.04],[16.1+i*1.3,17.8,.04],[16.1+i*1.3,21,.04],[15.4+i*1.3,21,.04]]),tone('#e9ecec'))+lines([[[.6,19.4,.04],[14.4,19.4,.04]],[[24,19.4,.04],[39.4,19.4,.04]]],tone('#e8c65a'),.14)+lines(Array.from({length:12},(_,i)=>[[2.4+i*3.2,22.2,.04],[2.4+i*3.2,26.4,.04]]),tone('#e9ecec'),.14);
  // The mall: long walls of plaster, a glass octagon and square skylights.
  const box=(x,y,w,d,h,c,roof='#b7afa2')=>form(prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],0,h,c,roof))+line([[x,y+d,h],[x+w,y+d,h],[x+w,y,h]],tone('#ece3d2'),.22);
  art+=box(4,1.4,31,8.4,7,wall);
  const sky=(x,y,z,r,h,n,turn=0)=>form([...ring(x,y,[r*1.14,r*1.14],z-.5,[r*1.14,r*1.14],z,'#e9e4d9',{n,from:turn,to:turn+2*Math.PI}),...ring(x,y,[r,r],z,[.05,.05],z+h,i=>glow?(i%2?'!#ffe39a':'!#ffd98a'):(i%2?'#a6dde6':'#8ccdd9'),{n,from:turn,to:turn+2*Math.PI})])+lines(Array.from({length:n},(_,i)=>{const a=turn+2*Math.PI*i/n;return [[x+r*Math.cos(a),y+r*Math.sin(a),z],[x,y,z+h]]}),tone('#f3f1ea',glow?1.2:1),.13);
  // A store at each end, with a stone foot and a band of its own color.
  art+=box(1.2,4.6,8.6,7,8,'#dccbb0')+panes([patch(front(11.6),1.6,5.2,7.8,1.5)],on(blue,.98))+panes(grid(front(11.62),2.6,.1,5.8,3,4,1,.86,.98),glow?'#ffd98a':glass)+form(prism([[2.2,11.6],[8.8,11.6],[8.8,13],[2.2,13]],3.2,.4,'#8a969a','#b5bfc2'))+panes([patch(front(11.6),1.2,0,1.2,1.1),patch(front(11.6),8.6,0,1.2,1.1)],tone('#a3937b'));
  art+=box(28,3.6,8.6,8,7.8,'#cdb796')+panes([patch(front(11.6),28.4,5.1,7.8,1.4)],on('#c8553f',.98))+panes(grid(front(11.62),29.4,.1,5.8,3,4,1,.86,.98),glow?'#ffd98a':glass)+form(prism([[29,11.6],[35.6,11.6],[35.6,13],[29,13]],3.2,.4,'#8a969a','#b5bfc2'))+panes([patch(front(11.6),28,0,1.2,1.1),patch(front(11.6),35.4,0,1.2,1.1)],tone('#a3937b'))+panes([patch(right(36.6,11.6),1,5.1,5.8,1.4)],on('#c8553f',.72));
  art+=sky(4.6,8,8.5,1.5,1.1,4,Math.PI/4)+sky(32.2,7.6,8.3,2.5,2,8,Math.PI/8);
  // The great entrance: the wall and doors deep inside it.
  const x0=12.2,x1=25.6,y0=9.4,y1=15,top=13.4,mid=(x0+x1)/2;
  art+=form(prism([[x0+.4,7.6],[x1-.4,7.6],[x1-.4,y0],[x0+.4,y0]],0,top-.4,'#b59f80'))+form(prism([[mid-3.6,y0],[mid+3.6,y0],[mid+3.6,y0+1.2],[mid-3.6,y0+1.2]],0,3.6,'#7f9a9c','#a9bcbd'))+panes(grid(front(y0+1.2),mid-3.4,.1,6.8,2.4,5,1,.86,1),glow?'#ffe2a0':glass)+panes([patch(front(y0+1.2),mid-3.4,2.7,6.8,.7)],glow?'#ffe2a0':tone('#b9d6d4'));
  // Stone piers that narrow as they rise.
  const pier=(x,y,s=1)=>{const w=1.35*s,t=.85*s,h=4.1,at=(u,v,z)=>{const k=w+(t-w)*z/h;return [x+u*k,y+v*k,z]},side=(p,q,n)=>[[at(...p,0),at(...q,0),at(...q,h),at(...p,h)],stone,n];
   return form([side([-1,1],[1,1],[0,1,.2]),side([1,1],[1,-1],[1,0,.2]),[[at(-1,1,h),at(1,1,h),at(1,-1,h),at(-1,-1,h)],'#d8cbb2',up]])+panes([[-.8,.3,.7,1],[.05,.35,.75,.8],[-.7,1.4,.6,.9],[.1,1.5,.7,1],[-.75,2.5,.8,.8],[.2,2.7,.6,.9]].map(([u,z,a,b])=>[at(u,1.02,z),at(u+a,1.02,z),at(u+a,1.02,z+b),at(u,1.02,z+b)]),tone('#a8977a'))};
  art+=pier(x0+1.6,y0+1.6,.8)+pier(x1-1.6,y0+1.6,.8);
  // Its side and front of timber boards between steel posts.
  const boards=(put,a,w)=>{const list=Array.from({length:9},(_,i)=>5.9+i*.82);return panes(list.map(z=>patch(put,a,z,w,.5)),tone(wood,glow?1.35:1))+lines(list.map(z=>[put(a,z+.03),put(a+w,z+.03)]),tone('#7a4025',glow?1.35:1),.12)},post=(x,y,z=4)=>[[x,y,z],[x,y,top]];
  art+=boards((a,z)=>[x1,y1-a,z],0,y1-y0)+lines([post(x1,y0+.2),post(x1,(y0+y1)/2)],tone(steel,.8),.26);
  art+=pier(x0+.5,y1-.2)+pier(x1-.5,y1-.2)+boards(front(y1),x0,x1-x0)+lines([x0,x0+4.47,x1-4.47,x1].map(x=>post(x,y1+.1)).concat([[[x0,y1+.1,5.5],[x1,y1+.1,5.5]],[[x1,y1+.1,5.5],[x1,y0,5.5]]]),tone(steel,1.05),.32);
  // The gold banner with its curving lines, and the sign.
  art+=paint(patch(front(y1+.2),mid-1.7,6.6,3.4,5.6),on('#d3bd86',.98))+[['#7fa9a4',0],['#f1ead8',.35]].map(([c,u])=>line([[.5,11.8],[.1,11],[.5,10],[-.1,9],[.4,8],[-.6,7]].map(([a,z])=>front(y1+.22)(mid+a-.4+u,z)),tone(c,glow?1.3:1),.16)).join('');
  art+=paint(patch(front(y1+.25),mid-4.9,4.2,9.8,2.1),tone('#4d4138',glow?1.3:1))+word('TOWN CENTER',(u,v)=>[mid-4.55+u*.565,y1+.32,5.05+v*.5],on('#fff8e6',1),.22)+word('AT AURORA',(u,v)=>[mid+.9+u*.27,y1+.32,4.42+v*.19],on('#fff8e6',1),.1);
  // The wide roof over it all, on steel ribs.
  const a0=x0-1.9,a1=x1+1.9,b0=y0-1.4,b1=y1+1.9;
  art+=form([[[[a0,b1,top+.1],[mid,b1,top+1.1],[mid,b0,top+1.1],[a0,b0,top+.1]],'#a3afb3',[-.12,0,1]],[[[mid,b1,top+1.1],[a1,b1,top+.1],[a1,b0,top+.1],[mid,b0,top+1.1]],'#8f9ca1',[.12,0,1]],[[[a0,b1,top+.1],[mid,b1,top+1.1],[a1,b1,top+.1],[a1,b1,top-.35],[mid,b1,top+.65],[a0,b1,top-.35]],'#5f6b70',[0,1,0]],[[[a1,b1,top+.1],[a1,b0,top+.1],[a1,b0,top-.35],[a1,b1,top-.35]],'#5f6b70',[1,0,0]]])+lines([1,2,3,4,5].flatMap(i=>{const u=i/6;return [[a0+(mid-a0)*u,top+.1+u],[mid+(a1-mid)*u,top+1.1-u]].map(([x,z])=>[[x,b0,z+.03],[x,b1,z+.03]])}),tone('#7d8a8f'),.12);
  // Planters, trees, lamps and the parked cars.
  const planter=(x,y,w)=>form(prism([[x,y],[x+w,y],[x+w,y+1.2],[x,y+1.2]],0,.7,stone,'#6f9a4c'))+lines(Array.from({length:Math.round(w*1.5)},(_,i)=>[[x+.4+i*.66,y+.4+(i%2)*.45,.95],[x+.4+i*.66,y+.4+(i%2)*.45,.96]]),tone(['#e2574c','#f0b83c'][x>20?1:0],glow?1.2:1),.5);
  art+=planter(2.4,15.4,7)+planter(29,15.4,7)+lines([11,27].flatMap(x=>[[[x,20.9,0],[x,20.9,5.4]],[[x-1.1,20.9,5.4],[x+1.1,20.9,5.4]]]),tone('#4a5559'),.24)+lines([11,27].flatMap(x=>[-1.1,1.1].map(k=>[[x+k-.35,20.9,5.3],[x+k+.35,20.9,5.3]])),glow?'#fff3c4':tone('#e6e9e8'),.34);
  art+=[[4,'#e6e2d6'],[7.2,'#b8433a'],[13.6,'#3b6ea8'],[20,'#d9d5c9'],[23.2,'#e0a63a'],[29.6,'#3d4449'],[36,'#5f8f6a']].map(([x,c])=>car(x,24.6,c)).join('');
  art+=paint([[.2,27.4,.03],[39.8,27.4,.03],[39.8,30.8,.03],[.2,30.8,.03]],tone('#6f9a4c'))+grove([[5,29.2,.8],[14,29.2,.75],[20.4,29.2,.8],[30,29.2,.75],[36.4,29.2,.75]],tone,'#5a9550');
  return art}},
 // Aurora Sports Park: four diamonds around their hub, soccer fields with
 // colored goals, picnic shelters and the car park.
 sportspark:{lot:[42,32],ground:'#6d9a55',scale:1.35,flood:true,draw({form,tone,glow,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dirt='#c48a5c',path='#d5c5a4',hx=27.6,hy=15.8,R=11.4,at=(a,r,z=.05)=>[hx+r*Math.cos(a),hy+r*Math.sin(a),z],sweep=(a,b,r,n,z)=>Array.from({length:n+1},(_,i)=>at(a+(b-a)*i/n,r,z));
  // Paths first: around the diamonds and out to the car park.
  let art=paint(sweep(0,2*Math.PI,R+1.1,40,.02),tone(path))+paint([[13.4,.6,.02],[15.4,.6,.02],[15.4,31.6,.02],[13.4,31.6,.02]],tone(path));
  // Each diamond is a quarter of the circle, with its home plate at the hub.
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+.075,b=(i+1)*Math.PI/2-.075,m=(a+b)/2,home=1.9,p=(ang,r,z=.07)=>{const [x,y]=at(m,home);return [x+r*Math.cos(ang),y+r*Math.sin(ang),z]},grass=['#5aa657','#64b061'],l=m-Math.PI/4,r=m+Math.PI/4;
   art+=paint([at(a,1.2,.04),...sweep(a,b,R,10,.04),at(b,1.2,.04)],tone(dirt))+paint([at(m,home,.05),...Array.from({length:11},(_,k)=>{const ang=l+(r-l)*k/10,[x,y]=at(m,home),dx=Math.cos(ang),dy=Math.sin(ang),bx=x-hx,by=y-hy,q=bx*dx+by*dy;return p(ang,-q+Math.sqrt(q*q-(bx*bx+by*by-(R-.7)**2)),.05)})],tone(grass[0]));
   art+=panes([1,3,5,7].map(k=>[at(m,home,.06),...[k,k+1].map(j=>{const ang=l+(r-l)*j/8,[x,y]=at(m,home),dx=Math.cos(ang),dy=Math.sin(ang),q=(x-hx)*dx+(y-hy)*dy;return p(ang,-q+Math.sqrt(q*q-((x-hx)**2+(y-hy)**2-(R-.7)**2)),.06)})]),tone(grass[1]));
   art+=paint([p(l-.25,.7),p(l,5.6),...[.25,.5,.75].map(k=>p(l+(r-l)*k,6)),p(r,5.6),p(r+.25,.7),p(m+Math.PI,.7)],tone(dirt))+paint([p(m,.9,.08),p(l+.12,3.3,.08),p(m,4.5,.08),p(r-.12,3.3,.08)],tone(grass[1]))+paint(Array.from({length:8},(_,k)=>{const [x,y]=p(m,2.7);return [x+.5*Math.cos(k*.785),y+.42*Math.sin(k*.785),.09]}),tone(dirt));
   art+=lines([[p(l,.2,.09),p(l,8.2,.09)],[p(r,.2,.09),p(r,8.2,.09)]],on('#ffffff',.98),.14)+lines([[l,3.6],[m,5],[r,3.6],[m,.05]].map(([ang,d])=>{const [x,y]=p(ang,d,.12);return [[x,y,.12],[x,y,.13]]}),on('#ffffff',1),.46);
   art+=line(sweep(a+.02,b-.02,R,10,.75),tone('#3c5a46'),.13)+lines(sweep(a+.02,b-.02,R,10,0).map(([x,y])=>[[x,y,0],[x,y,.8]]),tone('#3c5a46'),.12);
  }
  // Players in the field, a team in each color.
  const player=(x,y,c)=>line([[x,y,.4],[x,y,1.15]],tone(c,1.1),.46)+line([[x,y,1.55],[x,y,1.56]],tone('#e0b08c',1.05),.42),team=['#d9483b','#2f6fb8','#e8b93c','#7c4fb0'];
  const spots=[];for(let i=0;i<4;i++){const m=i*Math.PI/2+Math.PI/4;for(const [u,r] of [[0,4.6],[-.3,6.2],[.3,6.4],[-.35,9.2],[.05,9.4],[.38,9]]){const [x,y]=at(m+u,r);spots.push([x,y,team[i]])}}
  // The hub: a small tower with a pointed roof, dugouts and backstops.
  const hub=form([...ring(hx,hy,[2.3,2.3],0,[2.3,2.3],.06,path,{n:8}),disc(hx,hy,2.3,2.3,.06,'#e3d6ba',8),...ring(hx,hy,[1.5,1.5],.06,[1.5,1.5],2.9,i=>i%2?'#d9c9a8':'#c9b48e',{n:8}),...ring(hx,hy,[2.2,2.2],2.9,[.75,.75],4,'#3f7f9a',{n:8}),...ring(hx,hy,[.75,.75],4,[.75,.75],4.9,glow?'!#ffe2a0':'#e9e2d0',{n:8}),...ring(hx,hy,[1.1,1.1],4.9,[.05,.05],6.3,'#3f7f9a',{n:8})])+line([[hx,hy,6.3],[hx,hy,7.9]],tone('#e6e9e8'),.16)+paint([[hx,hy,7.9],[hx+1.7,hy,7.6],[hx+1.5,hy,7.2],[hx+1.7,hy,6.8],[hx,hy,7]],on('#e2574c',1));
  const stop=i=>{const m=i*Math.PI/2+Math.PI/4,net=[-.5,-.17,.17,.5].map(u=>at(m+u*.9,1.75+Math.abs(u)*.7));return panes(net.slice(1).map(([x,y],k)=>[[net[k][0],net[k][1],.1],[x,y,.1],[x,y,1.9],[net[k][0],net[k][1],1.9]]),(glow?'#5d6f68':tone('#7c8f88'))+'88')};
  const dugout=(i,k)=>{const m=i*Math.PI/2+Math.PI/4,[x,y]=at(m+k*.56,4.6),f=frame(x,y,0);return form(prism([[x-.8,y-.5],[x+.8,y-.5],[x+.8,y+.5],[x-.8,y+.5]],0,1,'#cbbd9f',team[i]))};
  const back=[2,3],near=[0,1];
  art+=spots.filter(([x,y])=>y<hy).map(s=>player(...s)).join('')+back.map(i=>dugout(i,-1)+dugout(i,1)+stop(i)).join('')+hub+near.map(i=>stop(i)+dugout(i,-1)+dugout(i,1)).join('')+spots.filter(([x,y])=>y>=hy).map(s=>player(...s)).join('');
  // Soccer fields, mown in stripes, with players and a goal of its own color.
  const pitch=(x,y,w,d,c,k)=>{const rect=(a,b,p,q)=>[[a,b,.07],[p,b,.07],[p,q,.07],[a,q,.07],[a,b,.07]],mx=x+w/2,my=y+d/2;
   return paint([[x-.5,y-.5,.04],[x+w+.5,y-.5,.04],[x+w+.5,y+d+.5,.04],[x-.5,y+d+.5,.04]],tone(k))+panes(Array.from({length:4},(_,i)=>[[x,y+(2*i)*d/8,.05],[x+w,y+(2*i)*d/8,.05],[x+w,y+(2*i+1)*d/8,.05],[x,y+(2*i+1)*d/8,.05]]),tone(k,1.12))+lines([rect(x,y,x+w,y+d),[[x,my,.07],[x+w,my,.07]],Array.from({length:15},(_,i)=>[mx+1.4*Math.cos(i*Math.PI/7),my+1.4*Math.sin(i*Math.PI/7),.07]),rect(mx-2.2,y,mx+2.2,y+1.8),rect(mx-2.2,y+d-1.8,mx+2.2,y+d)],on('#ffffff',.98),.15)+[y,y+d].map(v=>line([[mx-1.2,v,0],[mx-1.2,v,1.3],[mx+1.2,v,1.3],[mx+1.2,v,0]],on(c,1),.28)).join('')};
  const kick=(x,y,a,b)=>[[1.6,2.4,a],[6.4,3.2,b],[4.4,4.6,a],[2.4,6.4,b],[7.4,6.8,a],[5,8,b]].map(([u,v,c])=>player(x+u,y+v,c)).join('');
  art+=pitch(2.4,2.2,8.8,10.4,'#ffd23c','#4f9f58')+kick(2.4,2.2,'#e2574c','#f4f1e8')+pitch(2.4,14.6,8.8,10.4,'#ff7a3d','#3f9a63')+kick(2.4,14.6,'#2f6fb8','#ffd23c')+line([[7.6,20,.3],[7.6,20,.31]],on('#ffffff',1),.5);
  // Lights over the second field, shelters, trees and the car park with its sign.
  art+=[[1.2,14.2],[12.4,14.2],[1.2,25.6],[12.4,25.6]].map(([x,y])=>line([[x,y,0],[x,y,6.6]],tone('#9aa7ab'),.26)+panes([[[x-.8,y,6.3],[x+.8,y,6.3],[x+.8,y,7.3],[x-.8,y,7.3]]],glow?'#fff3c4':tone('#e3e9e8'))).join('');
  const shelter=(x,y)=>panes([[[x+2.6,y-.2,.03],[x+4,y-.8,.03],[x+4,y+1.4,.03],[x+2.6,y+2,.03]]],shadow)+lines([[x+.3,y+2],[x+2.6,y+2],[x+2.6,y+.2]].map(([a,b])=>[[a,b,0],[a,b,1.7]]),tone('#7d5638'),.24)+form(pitched(frame(x,y+2.3),-.2,0,3.3,2.6,1.7,1,'#4f8a7a','#7d5638'));
  art+=shelter(16.4,1.4)+shelter(37.4,1.6)+grove([[13,1.6,.6],[34,1.4,.65],[40.4,6.2,.65]],tone,'#4f8f4c')+shelter(37,25.2);
  art+=paint([[16.6,28.2,.03],[41.8,28.2,.03],[41.8,31.8,.03],[16.6,31.8,.03]],tone('#7a8084'))+lines(Array.from({length:8},(_,i)=>[[18+i*3,28.4,.05],[18+i*3,31.6,.05]]),tone('#e9ecec'),.13)+[[18.8,'#e6e2d6'],[24.8,'#b8433a'],[27.8,'#3b6ea8'],[36.8,'#e0a63a']].map(([x,c])=>car(x,28.2,c)).join('');
  art+=form(prism([[1,29],[13,29],[13,30.2],[1,30.2]],0,1.9,'#a98f72','#cbb89a'))+word('AURORA SPORTS PARK',(u,v)=>[1.45+u*.42,30.23,.42+v*.55],on('#ffffff',1),.16)+grove([[15.8,26.2,.7]],tone,'#4f8f4c');
  return art}}
}));
