// The places of Lakewood.
addSights(({onTop,onFront,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,block,pitched,onWall,patch,grid,arch,grove,pines,word})=>({
 // Casa Bonita: the pink bell tower with its white rails, gold dome and statue,
 // the fountain in front, and the strip mall it stands in.
 casita:{lot:[30,25],ground:'#565f63',scale:1.12,draw({form,tone,glow,lit,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),white='#f4ebe3',front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z];
  // At night the pink walls are lit in magenta.
  const pink=(nx,ny)=>{const by=nx*nx*(nx>0?.62:.96)+ny*ny*(ny>0?.88:.72);return glow?'!'+tone('#f47ad6',1.6*by):'#eb9ea3'},walls=points=>i=>{const [a,b]=points[i],[c,d]=points[(i+1)%points.length],l=Math.hypot(d-b,c-a);return pink((d-b)/l,(a-c)/l)},trim=glow?'#ffd6f3':white,rail=glow?'#ffc4ee':tone(white,.95);
  const cut=(s,c)=>[[cx-s+c,cy-s],[cx+s-c,cy-s],[cx+s,cy-s+c],[cx+s,cy+s-c],[cx+s-c,cy+s],[cx-s+c,cy+s],[cx-s,cy+s-c],[cx-s,cy-s+c]],cx=14.6,cy=11.4;
  let art=form([[[[0,15.8,.02],[30,15.8,.02],[30,19.6,.02],[0,19.6,.02]],'#b9ac9c',up]])+panes([[[28,3,.02],[29.8,2.4,.02],[29.8,8.6,.02],[28,9.4,.02]],[[18.8,15.2,.02],[21.6,14,.02],[21.6,9.4,.02],[18.8,9.4,.02]]],shadow)+lines(Array.from({length:9},(_,i)=>[[3.4+i*2.9,21,.03],[3.4+i*2.9,24.6,.03]]),tone('#dfe3e2',.9),.15);
  // The strip mall.
  art+=form(prism([[1.4,2.4],[28,2.4],[28,9.4],[1.4,9.4]],0,4,'#dccba9','#a9a398'))+form(prism([[18.6,9.4],[28,9.4],[28,10.4],[18.6,10.4]],2.7,1.5,'#4d8f8a','#5fa59f'))+panes(grid(front(9.42),19,.1,8.8,2.4,4,1,.8,.94),glass)+lines([19,21.3,23.6,25.9,27.8].map(x=>[[x,10.3,0],[x,10.3,2.7]]),tone(white,.9),.26)+panes([20,22.3,24.6,26.6].map(a=>patch(front(10.43),a-.5,3.1,1.5,.6)),glow?'#ffe6b0':tone('#f1e7cf'))+panes(grid(side(28.02),3,1.6,5.8,1.4,3,1,.6,.8),glass);
  // The pink wing with white arches.
  const wing=[[1.4,8.2],[10.8,8.2],[10.8,12],[1.4,12]];
  art+=form(prism(wing,0,4.8,walls(wing),'#c98a8c'))+form(prism([[1.2,8],[10.8,8],[10.8,12.3],[1.2,12.3]],4.8,.45,glow?'!'+trim:white,'#d9a5a5'))+panes([2.2,5.2,8.2].map(a=>arch(front(12.02),a,.2,1.9,3.3)),rail)+panes([2.2,5.2,8.2].map(a=>arch(front(12.04),a+.25,.2,1.4,2.9)),lit?glass:tone('#6b4a52'));
  // The tower's foot: a wide arch and the name in gold.
  const s=3.9;
  art+=form(prism([[cx-s,cy-s],[cx+s,cy-s],[cx+s,cy+s],[cx-s,cy+s]],0,6.4,i=>[pink(0,-1),pink(1,0),pink(0,1),pink(-1,0)][i],'#d58d92'))+form([cx-s-.12,cx+s-1.08].flatMap(x=>prism([[x,cy+s-.2],[x+1.2,cy+s-.2],[x+1.2,cy+s+.35],[x,cy+s+.35]],0,3.4,i=>i%2?pink(1,0):pink(0,1),glow?'!'+trim:white)));
  art+=panes([arch(front(cy+s+.02),cx-2.5,0,5,3.5)],rail)+panes([arch(front(cy+s+.04),cx-2.2,0,4.4,3.2)],glow?'#ffb14a':tone('#5a3b44'))+panes([arch(side(cx+s+.02),cy-1.6,0,3.2,3.4)],rail)+panes([arch(side(cx+s+.04),cy-1.3,0,2.6,3.05)],glow?'#e88f36':tone('#472f37'))+lines([[[cx-.9,cy+s+.06,2.2],[cx-.9,cy+s+.06,2.21]],[[cx+.9,cy+s+.06,2.2],[cx+.9,cy+s+.06,2.21]]],glow?'#fff3c4':tone('#d9a93a'),.5);
  art+=word('CASA BONITA',(u,v)=>[cx-3.42+u*.417,cy+s+.4,3.95+v*.5],tone('#7a3d3a',glow?1.4:.9),.42)+word('CASA BONITA',(u,v)=>[cx-3.42+u*.417,cy+s+.42,3.95+v*.5],on('#f6cf5e',1),.24);
  // White rails, then the open bell stage between columns.
  const rails=(q,z,h,step)=>{const edge=(a,b)=>Array.from({length:Math.round(2*q/step)+1},(_,i)=>{const t=i*step/(2*q),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return [[...p,z],[...p,z+h]]});const f=[[cx-q,cy+q],[cx+q,cy+q],[cx+q,cy-q]];return lines([...edge(f[0],f[1]),...edge(f[1],f[2])],rail,.17)+lines([[f[0],f[1],f[2]].map(p=>[...p,z+h])],rail,.32)};
  const stage=(q,c,z,h)=>{const b=cut(q,c);return form(prism(b,z,h,walls(b),'#d58d92'))},ledge=(q,c,z,h)=>form(prism(cut(q,c),z,h,glow?'!'+trim:white,glow?'!'+tone('#ffd6f3',1.4):'#e3cfca'));
  const doors=(q,w,z,h)=>panes([arch(front(cy+q+.02),cx-w/2-.16,z,w+.32,h+.2),arch(side(cx+q+.02),cy-w/2-.16,z,w+.32,h+.2)],rail)+panes([arch(front(cy+q+.04),cx-w/2,z,w,h),arch(side(cx+q+.04),cy-w/2,z,w,h)],glow?'#ffb45c':tone('#75505a'));
  const posts=(q,c,z,h,w)=>lines(cut(q+.05,c).slice(2,7).map(p=>[[...p,z],[...p,z+h]]),rail,w);
  art+=ledge(s+.3,.01,6.4,.45)+stage(2.9,1,6.8,6.4)+doors(2.9,1.9,7.2,4.7)+posts(2.9,1,6.8,6.2,.34)+rails(s,6.85,1.1,.65)+ledge(3.4,1.2,13,.75);
  art+=stage(1.8,.7,13.7,3.4)+doors(1.8,1.1,14,2.4)+posts(1.8,.7,13.7,3.3,.24)+ledge(2.15,.85,17,.5);
  const gold=glow?i=>'!'+['#ffdb6e','#f2c455','#e0ad3e'][i%3]:'#e2ae3c',dome=k=>[1.6*Math.cos(k*Math.PI/7),17.5+1.5*Math.sin(k*Math.PI/7)];
  art+=form([0,1,2].flatMap(k=>{const [a,z]=dome(k),[b,y]=dome(k+1);return ring(cx,cy,[a,a],z,[b,b],y,gold,{n:10})}).concat([disc(cx,cy,.36,.36,dome(3)[1],'#e2ae3c',8)]))+line([[cx,cy,18.8],[cx,cy,20]],tone('#5f8f7a'),.62)+line([[cx-.5,cy,19.9],[cx+.45,cy,19.7],[cx+.75,cy,20.9]],tone('#5f8f7a'),.3)+line([[cx,cy,20.5],[cx,cy,20.55]],tone('#6fa58d'),.62);
  // The fountain: three bowls and falling water.
  art+=grove([[1.8,13.6,.55]],tone);
  const fx=5.6,fy=17.2,bowl=(r,z,q=.35)=>form([...ring(fx,fy,[r*.55,r*.55],z-q,[r,r],z,'#e9ddcb',{n:14}),disc(fx,fy,r,r,z,'#e9ddcb',14)])+paint(oval(fx,fy,r*.84,r*.84,z+.02,14),on('#5fc0e0',1));
  art+=panes([oval(fx+1,fy-.5,3.6,3,.03,14)],shadow)+form(ring(fx,fy,[3.1,3.1],0,[3.1,3.1],.7,'#e2d5c2',{n:16}).concat([disc(fx,fy,3.1,3.1,.7,'#efe4d3',16)]))+paint(oval(fx,fy,2.7,2.7,.72,16),on('#3f9fca',1))+line([[fx,fy,.7],[fx,fy,4.4]],tone('#dccdb8'),.7)+bowl(1.9,2.1)+bowl(1.15,3.3)+bowl(.6,4.3,.25)+lines([0,.9,1.8,2.7,3.6,4.5].flatMap(a=>[[[fx+1.8*Math.cos(a),fy+1.8*Math.sin(a),2.1],[fx+2*Math.cos(a),fy+2*Math.sin(a),.8]],[[fx+1.05*Math.cos(a),fy+1.05*Math.sin(a),3.3],[fx+1.2*Math.cos(a),fy+1.2*Math.sin(a),2.15]]]),glow?'#e4f6ff':tone('#cfeefa'),.16)+line([[fx,fy,4.4],[fx,fy,5.2]],glow?'#e4f6ff':tone('#cfeefa'),.26);
  return art+grove([[20.4,17.6,.65],[27.8,17.8,.6]],tone)+form(prism([[9.4,16.6],[11.4,16.6],[11.4,17.4],[9.4,17.4]],0,.7,'#4f8a4f'))+form(prism([[17.4,16.6],[19,16.6],[19,17.4],[17.4,17.4]],0,.7,'#4f8a4f'))+car(3.9,20.8,'#c9ced0')+car(9.7,20.8,'#3b6ea8')+car(15.5,20.8,'#e9ecec')+car(24.2,20.8,'#b33a35')}},
 // Red Rocks from below the stage: seventy rows climb between Ship Rock and
 // Creation Rock, with junipers down both sides and a red roof on the stage.
 redrocks:{lot:[38,33],ground:'#97764f',scale:1.4,beams:[[13.6,24.4,6.9],[23.2,24.4,6.9]],draw({form,tone,glow,box,rock,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),reds=glow?['#ff9a72','#f48a62','#e67b56','#fb9169']:['#bf6a48','#b25a3b','#a85236','#b96243'],stone='#bd8a66';
  let art=form([[[[0,27.6,.02],[24,27.6,.02],[27.4,33,.02],[0,33,.02]],'#7d7f7c',up],[[[9.6,14,.02],[12.6,14,.02],[14,23.6,.02],[8.4,25.4,.02],[6,23.4,.02]],'#6f8a4a',up],[[[26,23,.02],[36,16,.02],[38,18,.02],[38,26,.02],[29,30,.02]],'#7f8a4c',up]])+panes([[[33,3,.02],[37.6,4,.02],[37.8,13.6,.02],[33,20,.02]]],shadow);
  // The round visitor center at the top of the steps.
  art+=form([...ring(18.4,2.6,[4.6,1.8],7.4,[4.6,1.8],9.2,'#c99a74',{n:14}),disc(18.4,2.6,4.6,1.8,9.2,'#b98a66',14)])+panes([-2.6,-1.2,.2,1.6].map(a=>patch((u,z)=>[18.4+u,4.45-Math.abs(a+.6)*.12,z],a,8.1,.9,.7)),glass);
  // The rows: a fan of planks that rises to the back.
  const rows=17,row=i=>{const t=i/rows,half=5+2.5*t,z=.7+7.6*t**1.08,y=21.2-16.6*t;return [-1,-.5,0,.5,1].map(s=>[18.4+half*s,y-(1-s*s)*1.1,z])};
  art+=form([[[[13.4,21.2,0],[23.4,21.2,0],...row(0).reverse()],stone,[0,1,0]]]);
  for(let i=rows-1;i>=0;i--){const a=row(i),b=row(i+1);art+=panes([[...a,...b.map(p=>[p[0],p[1],p[2]-.26]).reverse()]],tone(i%2?'#dcbb8e':'#d3b083'))+panes([[...b.map(p=>[p[0],p[1],p[2]-.26]),...b.slice().reverse()]],tone('#8d6545'))}
  art+=lines([-.5,.5].map(s=>Array.from({length:9},(_,i)=>{const t=i/8,half=5+2.5*t;return [18.4+half*s,21.2-16.6*t-.8,.75+7.6*t**1.08]})),tone('#a37a55'),.3);
  // The two great rocks lean over the rows.
  art+=rock([[1.6,6],[6,2.4],[10.4,3.4],[11.6,8],[11.4,14],[9.6,19.4],[5,21.4],[1.4,17]],[[2.6,7,9.4],[5.6,4,14.6],[9.4,4.4,15.8],[10.6,8,12.8],[10.2,12.6,9],[8.4,16.8,5.6],[5.2,18,4.6],[2.6,14.6,6.4]],reds,{peak:[7.4,7.4,14.6],step:1.5,dip:[-.35,.5]});
  art+=rock([[25.6,4.6],[29.4,1.8],[34,3],[35.4,9],[34.6,15.4],[31.4,20.4],[27.8,20.8],[26,14]],[[26.2,5.4,14.6],[29,3.4,16],[31.8,4.4,12.6],[33,8.6,8.6],[32.4,13.6,5.6],[30.4,18.2,3],[28.4,18.4,3.4],[27,12.4,8.6]],reds,{peak:[29.2,7,13.4],step:1.5,dip:[.45,.42]});
  art+=pines([[12.2,8.6,.62],[12.5,11.4,.62],[12.8,14.2,.62],[13,17,.62],[13.2,19.6,.62],[25.2,8,.62],[24.8,10.8,.62],[24.5,13.6,.62],[24.2,16.4,.62],[24,19.2,.62]],tone,'#3f6b45');
  // The stage: stone towers, a floor, a red roof on posts and its lights.
  art+=form(prism([[13.2,21.6],[23.6,21.6],[23.6,26],[13.2,26]],0,1.2,stone,'#8a6a50'))+panes([[[14.4,22,1.22],[22.4,22,1.22],[22.4,25.4,1.22],[14.4,25.4,1.22]]],glow?'#b65fd8':tone('#4c4038'))+box(17.6,22.6,1.7,1.2,.7,'#2b2f33','#3a4045',1.22)+box(15.2,22.8,.9,.9,1.3,'#22272a','#30363a',1.22)+box(20.8,22.8,.9,.9,1.3,'#22272a','#30363a',1.22);
  art+=lines([[14,22],[22.8,22]].map(([x,y])=>[[x,y,1.2],[x,y,5.6]]),tone('#7d2f2a'),.4)+form(ring(12.6,22.6,[1.2,1.1],0,[1.2,1.1],5.2,'#b57a55',{n:10}).concat([disc(12.6,22.6,1.2,1.1,5.2,'#a06a48',10)]));
  art+=form([[[[12.8,21.2,5.6],[24,21.2,5.6],[24,25.6,6.3],[12.8,25.6,6.3]],'#b8433a',up],[[[12.8,25.6,5.7],[24,25.6,5.7],[24,25.6,6.3],[12.8,25.6,6.3]],'#8f332c',[0,1,0]],[[[24,21.2,5],[24,25.6,5.7],[24,25.6,6.3],[24,21.2,5.6]],'#8f332c',[1,0,0]]])+lines([14.6,16.6,18.6,20.6,22.4].map(x=>[[x,21.2,5.62],[x,25.6,6.32]]),tone('#9a362f'),.12);
  // Behind it, the stone back of the stage with its doors.
  art+=form(prism([[10.6,25.6],[25.6,25.6],[27.4,24],[27.4,26.4],[25.8,28],[10.6,28]],0,2.9,'#c99b76','#b08562'))+panes([[11.4,1.1,1.2,1],[13.4,1.1,1.2,1],[21.2,1.1,1.2,1],[23.2,1.1,1.2,1]].map(([a,z,w,h])=>patch((u,v)=>[u,28.02,v],a,z,w,h)),glass)+panes([patch((u,v)=>[u,28.02,v],15.4,0,4.6,2.2)],tone('#5a4636'))+lines([16.5,17.7,18.9].map(x=>[[x,28.04,0],[x,28.04,2.2]]),tone('#7a614c'),.14)+lines([[14.2,25.8],[22.4,25.8]].map(([x,y])=>[[x,y,2.9],[x,y,5.8]]),tone('#7d2f2a'),.4)+lines([[[14.2,25.8,5.4],[22.4,25.8,5.4]]],tone('#7d2f2a'),.24);
  art+=[[13.6,24.4],[23.2,24.4]].map(([x,y])=>box(x-.6,y-.5,1.2,1,.6,'#4b5256','#6a7378',6.3)+(glow?onTop(x-.6,y-.5,1.2,1,6.9,'#fffbe0'):'')).join('');
  // Trucks by the doors, Stage Rock and boulders.
  const truck=(x,y,color)=>box(x,y,2,3.2,2.1,color,color,.3)+box(x+.1,y+3.2,1.8,1.1,1.3,'#d8dcdc','#d8dcdc',.3)+onFront(x+.3,.9,1.4,.5,y+4.32,tone('#26343a'))+(glow?onFront(x+.2,.5,.4,.25,y+4.33,'#fff3c4')+onFront(x+1.4,.5,.4,.25,y+4.33,'#fff3c4'):'');
  art+=truck(14.2,27.2,'#e6e8e6')+truck(17.4,27.4,'#3b4a55')+rock([[28,25.4],[31.4,24],[35,25.4],[35.6,28.4],[32,30.4],[28.4,29.4]],[[29,26,3.6],[31.4,25,4.8],[33.6,26,3.4],[33.8,28,2],[31.6,29.2,1.6],[29.4,28.6,2.4]],reds,{peak:[31.2,26.8,4.4],step:1.1,dip:[.4,.2]});
  art+=rock([[3,24.6],[5.6,23.6],[7.4,25],[6.6,26.6],[3.8,26.6]],[[3.8,25,1.6],[5.4,24.4,2.2],[6.6,25.2,1.4],[6,26,1],[4.4,26,1]],reds,{peak:[5.2,25,2.4],step:1.1,dip:[-.3,.3]});
  return art+pines([[9.2,26.6,.7],[2,28.8,.6],[26.8,30.4,.55],[36.4,21.6,.75]],tone,'#3f6b45')}},
 // Bear Creek Lake below Mount Morrison: golden hills, the long earth dam, the
 // marina with its paddle boats, and the swim beach.
 bearcreek:{lot:[37,28],ground:'#b09a5e',scale:1.2,draw({form,tone,glow,glass,rock,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),hills=['#9c8656','#8a7a50','#a8905c','#93805a'],far=['#7d6e58','#6d6352','#8a765c','#75695a'];
  // The mountain and the hills in front of it.
  let art=rock([[2.4,1.2],[13,.8],[24,1],[27,3.4],[20,5.4],[9,5.6],[2,4.4]],[[4,1.8,2.6],[12,1.6,7],[21.4,1.8,3.6],[23.6,3.2,2.2],[17,4.2,3.6],[10,4.4,3.6],[4,3.6,1.8]],far,{peak:[13.6,2.8,9.4],step:1.7,dip:[.3,.1],seam:'#5c5244',width:.13})+
   rock([[22,1.4],[30,.8],[36,2],[36.2,5.4],[29,6.8],[22.6,5.6]],[[24,2,2.4],[29.6,1.6,4.6],[34,2.6,2.8],[34,4.6,1.6],[29,5.4,2.2],[24.4,4.6,1.8]],far,{peak:[29.6,3,5.4],step:1.5,dip:[-.2,.1],seam:'#5c5244',width:.13})+
   rock([[.8,4.4],[9,4],[16,5.4],[15,7.6],[6,8.4],[.8,8]],[[2,5.4,1.2],[8.6,5.2,2],[13,6,1],[12.4,6.8,.7],[6.4,7.2,1],[2,7,.9]],hills,{peak:[8,6,2.3]});
  art+=panes([oval(7,16.6,3.6,1.6,.03,12),oval(20,24.8,5,1.7,.03,12),oval(12,8.4,4,1,.03,12)],tone('#8f9a55'));
  // The lake, lighter by the shore.
  const shore=[[4.6,11.4],[8.4,9.4],[14.6,9.8],[19.4,8],[26.4,7.8],[30.4,9.6],[30.8,14.6],[29.4,20],[25.4,21.8],[19,21.2],[14.4,22],[9.4,20],[6.6,16.6],[3.8,14.4]],mid=shore.reduce(([a,b],[x,y])=>[a+x/14,b+y/14],[0,0]),water=(by,z,c)=>paint(shore.map(([x,y])=>[mid[0]+(x-mid[0])*by,mid[1]+(y-mid[1])*by,z]),tone(c,glow?1.25:1));
  art+=paint(shore.map(([x,y])=>[mid[0]+(x-mid[0])*1.045,mid[1]+(y-mid[1])*1.06,.03]),tone('#d9c79a'))+water(1,.04,'#4f9fc4')+water(.93,.05,'#357fb2')+water(.7,.06,'#2c6da1')+lines([[8,13.4,2],[13.6,11.6,2.4],[17,17.6,2],[24.4,16.4,2.2],[22.4,10.4,2],[11.4,17.6,1.6]].map(([x,y,w])=>[[x,y,.07],[x+w,y,.07]]),on('#9fd3e8',.95),.16);
  // The dam: a long bank with a road on top and its tower in the water.
  const bank=(x,y,out,z)=>[x+out,y,z],slope=(a,za,b,zb,c,out)=>[[[30.4+a,6.6,za],[32.4+a,27.4,za],[32.4+b,27.4,zb],[30.4+b,6.6,zb]],c,out];
  art+=panes([[[34.6,7.4,.02],[36.6,7,.02],[36.9,26.6,.02],[36.4,27.4,.02]]],shadow)+form([slope(-1,0,.9,3,'#a8956a',[-1,0,1]),slope(.9,3,2.3,3,'#8b8d88',up),slope(2.3,3,4.4,0,'#b5a064',[1,0,1]),[[bank(31.4,27.4,0,0),bank(36.8,27.4,0,0),bank(34.7,27.4,0,3),bank(33.3,27.4,0,3)],'#b5a064',[0,1,0]]])+lines([[[32,7.4,3.03],[34,27,3.03]]],on('#e5dfc4',.95),.14)+lines([.35,.7].map(t=>[[32.7+2.1*t,6.9,3-3*t],[34.7+2.1*t,27.2,3-3*t]]),tone('#8f7f4e'),.12);
  art+=form(prism([[28.2,11.4],[29.4,11.4],[29.4,12.6],[28.2,12.6]],0,3.4,'#c9c4b8','#a8a49a'))+line([[29.4,12,3.2],[31.6,12.4,3.1]],tone('#8f8b80'),.36);
  art+=form(prism([[32.6,16],[33.5,16],[33.7,18],[32.8,18]],3,.7,'#d9dcdc','#26343a'));
  // The swim beach: sand, a rope of floats, umbrellas and the windsock.
  art+=paint([[6.4,18.4,.06],[9.6,20.4,.06],[14.4,22.2,.06],[17.6,21.6,.06],[18.4,24.2,.06],[13,25.6,.06],[6.8,24.4,.06],[3.8,20.6,.06]],tone('#e6d3a0'))+lines(Array.from({length:12},(_,i)=>{const t=i/11,p=[8.4+8.8*t,17.6+1.9*t-1.8*Math.sin(Math.PI*t),.15];return [p,p]}),on('#f0564e',1),.42);
  for(const [x,y,c] of [[7.2,21.6,'#2f8fc4'],[10,22.8,'#e2574c'],[13,23.8,'#f0b83c'],[16,23.2,'#2f8fc4']])art+=panes([oval(x+.7,y-.2,1.1,.7,.07,8)],shadow)+line([[x,y,0],[x,y,2]],tone('#e9e4d6'),.15)+form(ring(x,y,[1.15,1.15],1.6,[.02,.02],2.5,i=>i%2?'#f5f1e6':c,{n:8}))+paint([[x+.2,y+.8,.09],[x+1.1,y+.7,.09],[x+1.2,y+1.9,.09],[x+.3,y+2,.09]],on(c,.95));
  art+=line([[4.9,20.4,0],[4.9,20.4,5.2]],tone('#e6e8e6'),.18)+paint([[4.9,20.4,5.1],[6.9,20.4,4.8],[6.9,20.4,4.3],[4.9,20.4,4.2]],on('#e2574c'))+paint([[5.6,20.42,5],[6.2,20.42,4.9],[6.2,20.42,4.25],[5.6,20.42,4.2]],on('#f5f1e6'));
  // The marina: docks, paddle boats and the boat house.
  art+=lines([[[19.6,22.6,.35],[19.6,16.8,.35]],[[19.6,18.4,.35],[23.8,18.4,.35]],[[19.6,20.4,.35],[23.8,20.4,.35]]],tone('#8a6a4c'),.72)+boat(21.2,17.5,'#46b8dc',{size:.72})+boat(22.2,19.4,'#46b8dc',{size:.72})+boat(17.4,19,'#f0b83c',{size:.62})+boat(12.6,13.8,'#46b8dc',{size:.8})+boat(24.4,12.6,'#e2574c',{sail:'#f5f1e6',size:.95})+boat(17,11.4,'#f5f1e6',{sail:'#f0b83c',size:-.8});
  const f=frame(20.4,25.4);
  art+=panes([[[26.6,25.2,.03],[28,24.6,.03],[28,22,.03],[26.6,22.4,.03]]],shadow)+form(block(f,0,0,6.2,3,0,2.1,'#8a6a4c'))+panes(grid(onWall(f,.02),.3,.4,5.6,1.4,4,1,.7,.9),glass)+form(pitched(f,-.5,.6,7.2,4.2,2.1,1.7,'#4d7f78','#8a6a4c'));
  return art+grove([[3,10,.8,'#6f9a4c'],[1.8,17.4,.75,'#7fa04e'],[17.6,26.4,.7,'#6f9a4c'],[28.6,25.6,.85,'#6f9a4c'],[2.4,26.2,.7,'#7fa04e']],tone)}},
 // Colorado Mills: the long sign wall under its pines at the light on Colfax,
 // and the wide low mall with a bright door for each side.
 mills:{lot:[39,29],ground:'#5b6468',scale:1.25,draw({form,tone,glow,lit,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),sand='#dccaa8',roof='#a8a49a',stone='#9c5f4a',front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z];
  let art=form([[[[0,20.6,.02],[39,20.6,.02],[39,24.6,.02],[0,24.6,.02]],'#7f9a52',up],[[[0,12.4,.02],[39,12.4,.02],[39,13.6,.02],[0,13.6,.02]],'#b9ae9c',up]])+panes([[[37,3,.02],[38.8,2.4,.02],[38.8,11.6,.02],[37,12.4,.02]]],shadow)+lines(Array.from({length:12},(_,i)=>[[11.4+i*2.3,15,.03],[11.4+i*2.3,18.8,.03]]),tone('#dfe3e2',.9),.14)+lines([0,1,2,3,4,5,6].map(i=>[[1.4+i*5.4,26.8,.03],[4.2+i*5.4,26.8,.03]]),tone('#e8e4d4',.95),.18);
  // The long low mall, its skylights and its anchors.
  art+=form(prism([[2,2],[37,2],[37,10.6],[2,10.6]],0,4.4,sand,roof))+panes([12.4,16.4,20.4,24.4].map(x=>[[x,4,4.42],[x+2.6,4,4.42],[x+2.6,7.6,4.42],[x,7.6,4.42]]),glow?'#ffe19a':tone('#a9dbe0'))+form([5,8.4].flatMap(x=>prism([[x,4],[x+2,4],[x+2,5.6],[x,5.6]],4.4,.8,'#c3c6c4')));
  art+=line([[2,10.63,3.6],[37,10.63,3.6]],tone('#b9553f'),.42)+panes([11.6,22.8,25.4].map(a=>patch(front(10.64),a,.2,1.9,2.4)),glass);
  // Left: a red stone corner under a curved canopy.
  art+=form(prism([[2.6,8.6],[10,8.6],[10,12.2],[2.6,12.2]],0,5.8,'#a95f47','#a8a49a'))+line([[2.6,12.24,5.4],[10.02,12.24,5.4],[10.02,8.6,5.4]],tone('#e6d4b2',.95),.3)+form(Array.from({length:6},(_,i)=>{const x=k=>3.4+k*1,z=k=>3.6+1.1*Math.sin(Math.PI*k/6);return [[[x(i),12.2,z(i)],[x(i+1),12.2,z(i+1)],[x(i+1),13.8,z(i+1)-.2],[x(i),13.8,z(i)-.2]],'#f0e7d4',[0,.2,1]]}))+panes([patch(front(12.23),3.8,.1,5.2,3)],glass)+lines([5.1,6.4,7.7].map(a=>[[a,12.25,.1],[a,12.25,3.1]]),tone('#e9efee',.9),.16)+lines([[3.6,13.6],[9.2,13.6]].map(([x,y])=>[[x,y,0],[x,y,3.5]]),tone('#e9efee',.9),.24);
  // The main door: an orange gate around tall glass, with a peak.
  const f=frame(14.4,12.8),w=7.2;
  art+=form(block(f,0,0,w,3,0,6.6,'#dd8a3a','#c77a35').concat([[[f(0,0,6.6),f(w,0,6.6),f(w/2,0,9)],'#dd8a3a',[0,1,0]]]))+form(pitched(f,-.4,.5,w+.8,4,6.5,2.8,'#8f4a34','#8f4a34',{across:true}).slice(0,2))+paint([f(1,.03,0),f(w-1,.03,0),f(w-1,.03,5.6),f(w/2,.03,7.5),f(1,.03,5.6)],glow?'#ffe19a':tone('#8fd3dc'))+lines([[f(w/2,.05,0),f(w/2,.05,7.4)],[f(1,.05,2.4),f(w-1,.05,2.4)],[f(1,.05,4.4),f(w-1,.05,4.4)],[f(2.3,.05,0),f(2.3,.05,6.2)],[f(w-2.3,.05,0),f(w-2.3,.05,6.2)]],tone('#f6efe0',.95),.18);
  // Right: the theater with its lit marquee.
  art+=form(prism([[27.6,4],[37,4],[37,12.4],[27.6,12.4]],0,7,'#c6a57c','#aca498'))+form(prism([[27.4,4],[37.2,4],[37.2,12.6],[27.4,12.6]],6.1,1,'#8a5040','#aca498'))+form(prism([[28.6,12.4],[36,12.4],[36,14],[28.6,14]],2.6,1.2,'#a63d38','#8a5040'))+panes(grid(front(12.43),28.8,.1,7,2.3,4,1,.84,.94),glass)+panes([patch(front(14.03),29,2.8,6.6,.8)],glow?'#fff3c4':tone('#f6efdc'))+lines([[29.4,3.2],[31.4,3.2],[33.4,3.2]].map(([a,z])=>[[a,14.05,z],[a+1.3,14.05,z]]),tone('#3a3140',glow?1.4:1),.26)+
   panes([29.2,30.9,32.6,34.3].map(a=>patch(front(12.44),a,4.2,1,1.5)),lit?glass:tone('#7d8f94'))+panes(grid(side(37.02),5,2.8,6.4,2.2,4,1,.5,.9),lit?glass:tone('#7d8f94'));
  // The restaurant by the road, under red tiles.
  const r=frame(2.4,20.4);
  art+=panes([[[8.8,20.2,.03],[10.4,19.6,.03],[10.4,15.6,.03],[8.8,16,.03]]],shadow)+form(block(r,0,0,6.4,4.4,0,2.4,'#ecdcba'))+panes(grid(onWall(r,.02),.4,.3,5.6,1.5,4,1,.62,.95),glass)+form(pitched(r,-.6,.6,7.6,5.6,2.4,2,'#b3603f','#b3603f',{hip:2.4}));
  // Cars in their stalls.
  for(const [i,c] of [[0,'#c9ced0'],[1,'#3b6ea8'],[3,'#b33a35'],[4,'#e9ecec'],[6,'#4f5b60'],[7,'#d9a43a'],[8,'#e9ecec'],[10,'#4f8f7a']])art+=car(11.6+i*2.3,15.1,c);
  // Pines behind the wall, then the wall, its letters and its butterflies.
  art+=pines([[12.6,21.2,.9],[16.4,20.8,1.05],[20.4,21,.95],[24.6,20.8,1.05],[28.4,21.1,.9],[31.2,21,.8]],tone,'#3c6e4a');
  art+=panes([[[31,24,.03],[32,23.6,.03],[32,22.6,.03],[31,23,.03]]],shadow)+form([...prism([[12,22.8],[31,22.8],[31,24],[12,24]],0,.7,'#b9a488'),...prism([[12.4,23],[30.6,23],[30.6,23.8],[12.4,23.8]],.7,2.3,stone)])+word('COLORADO MILLS',(u,v)=>[13.85+u*.735,23.83,1.15+v*.7],on('#ffffff',.98),.34);
  const wings=(x,z,a,b)=>[[-1,a],[1,a]].map(([k,c])=>paint([[0,0],[k*.55,.75],[k*.95,.7],[k*.9,.1],[k*.45,-.05],[k*.75,-.5],[k*.35,-.65]].map(([u,v])=>[x+u*.85,23.86,z+v*.85]),on(c)))+line([[x,23.88,z-.5],[x,23.88,z+.45]],on(b),.2);
  art+=[wings(13.2,2.7,'#f0b83c','#3a2a24'),wings(29.9,2.7,'#4fb3c9','#3a2a24')].flat().join('');
  // The traffic light.
  const px=36.4,py=24.2;
  art+=lines([[[px,py,0],[px,py,6.4]],[[px,py,5.6],[px-9,py,5.9]]],tone('#6f6a5c'),.34)+[1.8,4.4,7.2].map(a=>form(prism([[px-a-.4,py-.1],[px-a+.4,py-.1],[px-a+.4,py+.35],[px-a-.4,py+.35]],4.6,1.8,'#22292c'))+lines([[[px-a,py+.38,6],[px-a,py+.38,6.01]]],tone('#5a2a2a'),.42)+lines([[[px-a,py+.38,4.95],[px-a,py+.38,4.96]]],on('#3fe08a',1),.46)).join('');
  return art+car(8.4,24.8,'#2f5f9e',true)+car(16.6,24.8,'#c9ced0',true)}},
 // Belmar: the glowing sign on its stone wall, brick shops with black awnings,
 // the garage under its solar panels, and the ice rink on the plaza.
 belmar:{lot:[38,29],ground:'#b7ab9b',scale:1.25,draw({form,tone,glow,lit,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z],dark='#2b3135',brick='#c4703f',sand='#d8c29a',steel='#8b979c';
  // The street, the lawn under the sign and the shadows.
  let art=paint([[0,16.8,.02],[38,16.8,.02],[38,21,.02],[0,21,.02]],tone('#5b6468'))+paint([[.4,21.8,.02],[20.4,21.8,.02],[20.4,28.6,.02],[.4,28.6,.02]],tone('#7f9a52'))+lines(Array.from({length:7},(_,i)=>[[1.6+i*5.4,18.9,.04],[4.2+i*5.4,18.9,.04]]),tone('#e2c65a',.95),.16);
  art+=panes([[[18.4,5,.03],[22.6,3.6,.03],[22.6,13.4,.03],[18.4,15,.03]],[[36.4,4,.03],[37.8,3.5,.03],[37.8,14,.03],[36.4,15,.03]]],shadow);
  // Three floors of brick, with dark bays of windows between the piers.
  const bays=(put,a,w,n)=>{const each=w/n;let s=panes(Array.from({length:n},(_,i)=>patch(put,a+(i+.14)*each,3.1,each*.72,5.3)),tone(dark))+panes(Array.from({length:n*4},(_,i)=>{const k=i>>2,q=i%4;return patch(put,a+(k+.18+(q%2)*.335)*each,3.4+(q>>1)*2.55,each*.3,1.95)}),glass);return s};
  art+=form(prism([[1.4,4],[18.4,4],[18.4,15],[1.4,15]],0,8.9,brick,'#6d6660'))+bays(front(15.02),1.6,16.6,7)+bays(side(18.42),4.4,10.2,4)+panes(grid(front(15.02),1.6,.1,16.6,2.2,7,1,.74,.95),glass)+form(Array.from({length:7},(_,i)=>{const a=1.6+(i+.1)*16.6/7,w=.8*16.6/7;return [[[a,15,2.75],[a+w,15,2.75],[a+w,16,2],[a,16,2]],'#24292c',[0,1,1]]}))+form(prism([[.7,3.4],[19.2,3.4],[19.2,15.8],[.7,15.8]],8.9,.4,'#3d3532','#8d857b'))+form([[5,7],[11,8.4]].flatMap(([x,y])=>prism([[x,y],[x+3,y],[x+3,y+2.4],[x,y+2.4]],9.3,1,'#a5aba9')));
  // The garage: open floors in front, yellow screens beside.
  art+=form(prism([[24.4,4],[36.4,4],[36.4,14.6],[24.4,14.6]],0,7,sand,'#9a9c98'))+panes([.5,2.8,5.1].map(z=>patch(front(14.62),25,z,10.8,1.3)),lit?tone('#e8c47a',1.5):tone('#3a3f42'))+panes([27.6,30.4,33.2].map(a=>patch(front(14.64),a,0,.5,7)),tone(sand,.86))+panes(grid(side(36.42),4.6,.6,9.6,5.8,6,1,.5,.95),tone('#3a3f42'))+panes(grid(side(36.44),4.6,.8,9.6,5.8,6,3,.34,.5),on('#e0ac3c',.62));
  // Rows of solar panels on a steel frame over its top floor.
  art+=lines([25.4,28.8,32.2,35.6].flatMap(x=>[5,8.6,12.6].map(y=>[[x,y,7],[x,y,8.8]])),tone(steel),.24)+[4.4,8,11.6].map(y=>paint([[24.8,y,9.7],[36.4,y,9.7],[36.4,y+3,8.5],[24.8,y+3,8.5]],tone('#2f5583',glow?1.3:1))+lines([...Array.from({length:7},(_,i)=>[[24.8+i*11.6/6,y,9.7],[24.8+i*11.6/6,y+3,8.5]]),[[24.8,y+1.5,9.1],[36.4,y+1.5,9.1]]],tone('#7fa3c4',.95),.1)).join('');
  // Its glass stair tower under an arched roof.
  const tx=21.6,ty=12.4,q=3.4,h=11;
  art+=form(prism([[tx,ty],[tx+q,ty],[tx+q,ty+q],[tx,ty+q]],0,h,glow?'!#ffdc7a':'#8fc4cf','#6f8790'))+lines([[tx,ty+q],[tx+q/2,ty+q],[tx+q,ty+q],[tx+q,ty]].map(([x,y])=>[[x,y,0],[x,y,h]]),tone('#5a666b'),.3)+lines([2.75,5.5,8.25,11].flatMap(z=>[[[tx,ty+q,z],[tx+q,ty+q,z],[tx+q,ty,z]],[[tx+q/2,ty+q,z-2.75],[tx+q,ty+q,z]]]),tone('#5a666b'),.16);
  art+=form(Array.from({length:6},(_,i)=>{const x=k=>tx-.8+k*(q+1.6)/6,z=k=>h+.1+1.1*Math.sin(Math.PI*k/6);return [[[x(i),ty-.6,z(i)],[x(i+1),ty-.6,z(i+1)],[x(i+1),ty+q+.9,z(i+1)],[x(i),ty+q+.9,z(i)]],'#c0c7c6',[(i-2.5)*.2,0,1]]}))+paint(Array.from({length:7},(_,k)=>[tx-.8+k*(q+1.6)/6,ty+q+.92,h+.1+1.1*Math.sin(Math.PI*k/6)]),tone('#7d888b'));
  // Cars and street trees.
  art+=grove([[3.6,16.4,.5],[8.4,16.4,.5],[13.2,16.4,.5],[29.4,16.4,.5],[34,16.4,.5]],tone,'#69a04c')+car(5,16.9,'#c9ced0',true)+car(12.4,19.2,'#2f4f8a',true)+car(27.6,19.2,'#b33a35',true)+car(31.4,16.9,'#e9ecec',true);
  // The rink with its skaters, under strings of lights.
  const rx=29.4,ry=25;
  art+=form([...ring(rx,ry,[6.4,2.9],0,[6.4,2.9],.6,'#8a6a4c',{n:22}),disc(rx,ry,6.4,2.9,.6,'#e9ecec',22)])+paint(oval(rx,ry,5.9,2.5,.62,22),on('#cfe8f2',1))+lines([[[rx-4,ry-.4,.64],[rx-1,ry+.8,.64],[rx+2.4,ry+.2,.64]],[[rx-2,ry-1.4,.64],[rx+1.6,ry-1.2,.64],[rx+4,ry-.2,.64]]],tone('#a9cddc',glow?1.5:1),.1);
  art+=[[rx-3.4,ry+.4,'#c0433a'],[rx-1.2,ry-.9,'#2f5f9e'],[rx+1.4,ry+1,'#e0ac3c'],[rx+3.4,ry-.4,'#4f8f5a']].map(([x,y,c])=>line([[x,y,.65],[x+.1,y,1.3]],tone('#2b3135'),.24)+line([[x+.1,y,1.3],[x+.2,y,1.9]],on(c,1),.4)+line([[x+.2,y,2.3],[x+.2,y,2.31]],on('#e6b894',1),.36)).join('');
  const posts=[[22.6,22.4],[36.6,22.4],[36.6,28],[22.6,28]],hang=(a,b,n=9)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,5.2-3.2*t*(1-t)]}),wires=[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]].map(([a,b])=>hang(posts[a],posts[b]));
  art+=lines(posts.map(([x,y])=>[[x,y,0],[x,y,5.2]]),tone(steel,1.05),.24)+lines(wires,tone('#4c5659'),.08)+lines(wires.flatMap(w=>w.slice(1,-1).map(p=>[p,p])),on('#fff0b8',1),.3);
  // The sign: white letters edged in green over a curved wall of red stone.
  const wall=t=>[2.2+16.4*t,25.2+1.5*Math.sin(Math.PI*t)],bend=Array.from({length:9},(_,i)=>wall(i/8)),put=o=>(u,v)=>[3.5+u*1.62,25+o,1.7+v*1.42],extra=o=>[[[-.9,1],[0,1]],[[3,2],[3,3.1]],[[8.5,0],[8.9,-.35]]].map(l=>l.map(([u,v])=>put(o)(u,v)));
  art+=panes([[[3,24.6,.04],[19.4,24.4,.04],[20.2,25,.04],[18.8,25.6,.04]]],shadow);
  art+=[[-.7,tone('#5f6a68'),.95],[0,on('#1fae62',.95),1.05],[.04,on('#ffffff',1),.62]].map(([o,c,w])=>word('BELMAR',put(o),c,w)+lines(extra(o),c,w)).join('');
  art+=form([...bend.slice(1).map((p,i)=>[[[...bend[i],0],[...p,0],[...p,1.3],[...bend[i],1.3]],i%2?'#9a5a48':'#a3604c',[(i-3.5)*.06,1,0]]),[[...bend.map(p=>[...p,1.3]),[18.6,24.6,1.3],[2.2,24.6,1.3]],'#b98a78',up]])+form([1.4,18.2].flatMap(x=>prism([[x,24.4],[x+1.2,24.4],[x+1.2,26],[x,26]],0,2,'#935543','#b98a78')));
  art+=word('DOWNTOWN LAKEWOOD',(u,v)=>{const t=(u-12.5)/25.4*.62+.5,[x,y]=wall(t);return [x,y+.06,.35+v*.32]},tone('#ddd6cc',glow?1.2:1),.16);
  return art}}
}));
