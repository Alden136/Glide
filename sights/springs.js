// The places of Colorado Springs.
addSights(({onFront,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,block,onWall,patch,grid,grove,pines,word})=>({
 spires:{lot:[31,22],ground:'#6b7a4a',scale:1.1,draw({form,pine}){
  const red=['#d9653f','#c9542f','#e07a50'],rock=(x,y,w,d,h,lean=0,c=0)=>form([disc(x+h*.16,y-h*.06,w,d,.01,'!'+shadow,7),...ring(x,y,[w,d],0,[w*.72,d*.7],h*.5,i=>red[(i+c)%3],{n:7}),...ring(x,y,[w*.72,d*.7],h*.5,[w*.1,d*.1],h,i=>red[(i+c+1)%3],{n:7})].map(([p,...rest])=>[p.map(([a,b,z])=>[a+lean*z,b,z]),...rest]));
  return form([disc(15.5,11,13.4,8.6,.02,'#b9683f')])+pine(3,4,1.1)+pine(28,4.4,1.1)+rock(8.4,6.4,2.8,1.6,8.6,.05)+rock(13.4,5.4,2.5,1.5,11.4,-.04,1)+rock(18.4,6,3,1.6,9.6,.06,2)+rock(23.2,7.6,2.2,1.4,7,-.03)+
   rock(6.4,12.4,2.2,1.3,4.2,.05,1)+rock(20.4,13.6,2.6,1.4,5.2,-.05)+pine(12.4,14,.9)+pine(25.6,15.6,1.1)+pine(3.4,17,1)+pine(15.6,17.6,.8)}},
 modern:{lot:[25,20],ground:'#5a686d',scale:.95,draw({form,tone,pane}){
  // Folded silver walls around a tall middle.
  const block=(points,tops,color)=>{const mid=points.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);return [...points.map((p,i)=>{const j=(i+1)%4,q=points[j];return [[[...p,0],[...q,0],[...q,tops[j]],[...p,tops[i]]],color,[(p[0]+q[0])/2-mid[0],(p[1]+q[1])/2-mid[1],0]]}),[[0,1,2].map(i=>[...points[i],tops[i]]),'#f4f7f8',up],[[0,2,3].map(i=>[...points[i],tops[i]]),'#dbe3e8',up]]};
  let art=form([disc(14.4,8,10,6,.01,'!'+shadow)])+form(block([[8,2],[20,3],[18,9],[7,7.6]],[9.6,7.4,9,11],'#cdd8de'))+form(block([[3,5],[10,7],[9.6,14],[2.6,12]],[7.6,6.4,4.2,6],'#dbe3e8'))+form(block([[13,8],[21.4,6.4],[22,13],[14,14.4]],[6.8,7.8,4.6,5.6],'#c4d0d7'))+
   form([[[[9.8,13,0],[14,14,0],[14,14,4],[9.8,13,3.8]],pane,[0,1,0]]]);
  for(const [x,c] of [[4.4,'#5fb4ff'],[7.4,'#f0f4f2'],[10.4,'#ff5a4d']])art+=line([[x,17.6,0],[x,17.6,5.4]],tone('#dfe6e4'),.26)+onFront(x+.1,3.6,2.3,1.6,17.6,tone(c));
  return art}},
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
  return art+grove([[2.4,17.6,.6],[13.2,27,.6],[17.4,27.6,.6]],tone,'#5f8a4a')+pines([[8,21.6,.75],[31.4,17.4,.8],[34,19.6,.75],[36.4,22.4,.7],[33.4,12.4,.65],[36,10.6,.6]],tone,'#47734a')}}
}));
