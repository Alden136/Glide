// The places of Aurora.
addSights(({onTop,onFront,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,grove,pines,gable})=>({
 fields:{lot:[32,25],ground:'#3f6b46',scale:1.15,flood:true,beams:[[16,1.6,10.5],[16,23.6,10.5]],draw({form,tone,tree,masts,box,glow}){
  let art=tree(2.4,2.2)+tree(6,1.6,.8)+tree(29.5,2)+masts([[16,1.6]],10);
  for(const [x,y] of [[2.5,4],[17,4],[2.5,14.6],[17,14.6]]){
   art+=onTop(x,y,12.6,8.4,.04,tone('#4fae60',glow?1.3:1))+onTop(x+3.15,y,3.15,8.4,.05,tone('#5bbb6b',glow?1.3:1))+onTop(x+9.45,y,3.15,8.4,.05,tone('#5bbb6b',glow?1.3:1));
   art+=line([[x+.5,y+.5,.1],[x+12.1,y+.5,.1],[x+12.1,y+7.9,.1],[x+.5,y+7.9,.1],[x+.5,y+.5,.1]],'#ffffffcc',.24)+line([[x+6.3,y+.5,.1],[x+6.3,y+7.9,.1]],'#ffffffcc',.24)+line([...oval(x+6.3,y+4.2,1.5,1.5,.1,10),[x+7.8,y+4.2,.1]],'#ffffffcc',.24);
   for(const g of [.5,12.1])art+=line([[x+g,y+2.9,0],[x+g,y+2.9,1.6],[x+g,y+5.5,1.6],[x+g,y+5.5,0]],'#ffffff',.32);
  }
  return art+box(14.6,11.6,2.8,2.4,2,'#c3ccca','#ff7a3d')+tree(1.5,13.2,.8)+tree(30.7,13.4,.8)+masts([[16,23.6]],10)}},
 resort:{lot:[31,25],ground:'#5a7a58',scale:1.15,draw({form,tone,tint,box,tree,pane,lit}){
  const glass=pane.replace('!',''),wall='#d9bd8f',rows=(x,w,h,y,n)=>{let s='';for(let f=0;f<h;f++)for(let i=0;i<n;i++)s+=onFront(x+.7+i*(w-1)/n,.9+f*2.1,(w-1)/n-.6,1.2,y,lit&&(i*2+f)%3===0?'#33474d':glass);return s};
  let art=box(2,2,26,6,8.6,wall)+rows(2,26,4,8.01,10)+form(gable(1.5,1.5,27,7,8.6,3,'#5b4136',wall));
  art+=box(2,8,6.4,8,6.4,wall)+rows(2,6.4,3,16.01,3)+form([[[[1.6,16.4,6.4],[8.8,16.4,6.4],[5.2,16.4,9]],wall,[0,1,0]],[[[8.8,16.4,6.4],[8.8,7.6,6.4],[5.2,7.6,9],[5.2,16.4,9]],'#5b4136',[1,0,1]],[[[1.6,16.4,6.4],[1.6,7.6,6.4],[5.2,7.6,9],[5.2,16.4,9]],'#6f5144',[-1,0,1]]]);
  // A pool with a slide.
  art+=form([disc(19,17,8.6,5.4,.04,'#d8bf8c'),disc(19,17,7.4,4.4,.06,'#3ab4e6')])+line([[25,11,0],[25,11,5]],tone('#dfe6e4'),.5)+line([[25,11,5],[23.4,12.6,4.4],[21.4,12,3.4],[20.6,13.8,2.2],[22,15.4,1],[21,16.4,.2]],tone(tint),1);
  for(const [x,y,c] of [[13.4,22.6,'#ff7a3d'],[18.4,23,'#ffc814'],[23.6,22.6,'#ff6fa8']])art+=line([[x,y,0],[x,y,2]],tone('#dfe6e4'),.25)+form(ring(x,y,[1.5,1.5],1.8,[.02,.02],2.7,c,{n:8}));
  return art+tree(4,21,1)+tree(28.8,21.4,1)}},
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
  return art+pines([[22.4,21.6,.9],[21.8,24.4,.8]],tone,'#3f7a5a')+grove([[37.4,11.8,.7]],tone)}}
}));
