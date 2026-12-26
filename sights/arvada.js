// The places of Arvada.
addSights(({onFront,onSide,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,block,pitched,onWall,patch,grid,arch,flatly,grove,pines,word,spotlight})=>{
// How bright a wall is that faces an angle on the ground.
const round=a=>{const x=Math.cos(a),y=Math.sin(a);return x*x*(x>0?.62:.96)+y*y*(y>0?.88:.72)};
// A pipe along a frame from `a` to `b`, with a flat end at `b`.
const pipe=(f,a,b,o,z,r,color,end=color,n=14)=>{
 const at=(u,t)=>f(u,o+r*Math.cos(t),z+r*Math.sin(t)),c=f(0,0),way=(u,v,rise)=>{const p=f(u,v);return [p[0]-c[0],p[1]-c[1],rise]};
 return [...Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n,s=2*Math.PI*(i+1)/n,m=(t+s)/2;return [[at(a,t),at(b,t),at(b,s),at(a,s)],color,way(0,Math.cos(m),Math.sin(m))]}),[Array.from({length:n},(_,i)=>at(b,2*Math.PI*i/n)),end,way(1,0,0)]];
};
const wheels=(f,list,r,tone,color)=>panes(list.map(a=>Array.from({length:12},(_,i)=>f(a+r*Math.cos(i*Math.PI/6),1,r+.12+r*Math.sin(i*Math.PI/6)))),tone('#14181a'))+lines(list.map(a=>Array.from({length:13},(_,i)=>f(a+r*.68*Math.cos(i*Math.PI/6),1.02,r+.12+r*.68*Math.sin(i*Math.PI/6)))),tone(color),.12);
const rails=(points,tone,width=.16)=>lines(points,tone('#4a4038'),width*3.2)+lines(points,tone('#c5c8c4'),width);
// A steam engine and its tender, 13 long, that faces along its frame.
const steam=(g,size,{form,tone,glow},boiler,face)=>{
 const f=(a,o,z=0)=>g(a*size,o*size,z*size),black='#2b3135',w=v=>+(v*size).toFixed(2);
 let art=panes([[f(-2.4,-1),f(10,-1),f(10.6,-2),f(-1.4,-2.2)]],shadow)+wheels(f,[-1.6,-.5,.7,1.7],.42,tone,'#6f787c')+form([...block(f,-2.3,1,4.5,2,.95,.3,black),...block(f,-2.2,.95,4.2,1.9,1.25,1.75,'#33393d','#1b1f22')])+line([f(-2,.98,2.75),f(1.8,.98,2.75)],tone('#cfa94a'),w(.14));
 art+=wheels(f,[4.7,6.1,7.5],.68,tone,'#c9cfcf')+wheels(f,[9.1],.42,tone,'#c9cfcf')+form([...block(f,2.5,1,7.2,2,1.3,.2,black),...block(f,8.3,1.25,1.3,.5,.55,.85,'#3d4448')])+line([f(4.7,1.08,.62),f(8.4,1.2,.85)],tone('#dfe4e2'),w(.2));
 art+=form(pipe(f,4.2,9.3,0,2.55,.95,boiler,face))+lines([5.4,6.9].map(a=>Array.from({length:8},(_,i)=>f(a,.97*Math.cos(i*.28-.3),2.55+.97*Math.sin(i*.28-.3)))),tone('#c8a24a'),w(.1));
 const post=(a,...levels)=>form(levels.slice(1).flatMap(([r,z],i)=>{const [s,y]=levels[i],[cx,cy]=f(a,0);return ring(cx,cy,[s*size,s*size],y*size,[r*size,r*size],z*size,black,{n:10})}).concat([disc(...f(a,0).slice(0,2),levels.at(-1)[0]*size,levels.at(-1)[0]*size,levels.at(-1)[1]*size,'#15191b',10)]));
 art+=post(5.4,[.4,3.3],[.4,4],[.12,4.35])+post(6.9,[.45,3.3],[.45,4.1],[.12,4.5])+post(8.6,[.3,3.3],[.3,4.3],[.8,5.05],[.55,5.7]);
 art+=form([...block(f,2.5,1,2,2,1.5,2.5,black),...block(f,2.2,1.25,2.6,2.5,4,.2,'#3d4448')])+panes([patch(onWall(f,1.02),2.85,2.6,1.3,1)],glow?'#ffd98a':tone('#8b979b'));
 art+=form(block(f,9.1,.3,.6,.6,3.5,.65,black))+panes([oval(0,0,.26,.26,0,10).map(([u,v])=>f(9.72,u,3.82+v))],glow?'#fff6d0':tone('#e8ecea'));
 // The cowcatcher.
 return art+form([[[f(9.5,1,1.2),f(9.5,-1,1.2),f(10.9,-.2,.15),f(10.9,.2,.15)],'#3a4145',[...f(1,0).map((v,i)=>v-f(0,0)[i]).slice(0,2),1]],[[f(9.5,1,1.2),f(9.5,1,.15),f(10.9,.2,.15)],'#2b3135',f(0,1).map((v,i)=>v-f(0,0)[i])]])+lines([-.6,-.2,.2,.6].map(o=>[f(9.52,o,1.2),f(10.9,o*.25,.17)]),tone('#8b9498'),w(.09));
};
return {
 // Olde Town: the water tower over a street of brick shops.
 oldetown:{lot:[38,29],ground:'#ab8f80',scale:1.35,draw({form,tone,glow,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),front=y=>(a,z)=>[a,y,z],dark=glow?'#ffd98a':tone('#40545d'),cx=31,cy=11;
  let art=form([[[[0,20.4,.02],[38,20.4,.02],[38,27.2,.02],[0,27.2,.02]],'#565f63',up],[[[25.8,6.6,.02],[36.8,6.6,.02],[36.8,17,.02],[25.8,17,.02]],'#6f9a57',up],[[[0,.6,.02],[38,.6,.02],[38,5.4,.02],[0,5.4,.02]],'#8b8780',up]])+lines([[[.2,23.6,.04],[37.8,23.6,.04]],[[.2,24.05,.04],[37.8,24.05,.04]]],tone('#d8b246'),.17)+lines([20.4,27.2].map(y=>[[.1,y,.03],[37.9,y,.03]]),tone('#c9c2b6'),.26);
  art+=panes([[[24.6,9.8,.03],[26.4,9.1,.03],[26.4,16.2,.03],[24.6,17,.03]],oval(cx+2,cy-.8,4,2.7,.03,14)],shadow);
  // A silver train of the G Line runs behind the shops.
  art+=rails([2.2,3.6].map(y=>[[.1,y,.04],[37.9,y,.04]]),tone,.14)+panes([[[17,1.4,.05],[36.4,1.4,.05],[37.2,.8,.05],[18,.8,.05]]],shadow);
  art+=[17,26.8].map((a,i)=>form([...prism([[a,1.9],[a+9.5,1.9],[a+9.5,4],[a,4]],.35,2.9,'#c3cacb','#d5dada'),...prism([[a+1.2,2.3],[a+3.6,2.3],[a+3.6,3.6],[a+1.2,3.6]],3.25,.4,'#8d979a')])+onFront(a+.5,1.75,8.5,.85,4.03,dark)+onFront(a,.75,9.5,.45,4.03,tone('#b04440'))+onFront(a,.35,9.5,.4,4.03,tone('#2f5578'))+[2.4,6.2].map(b=>onFront(a+b,.5,1.1,2.4,4.05,tone('#a9b3b5'))+onFront(a+b+.2,1.75,.7,.85,4.06,dark)).join('')+(i?onSide(1.9,.35,2.1,2.9,a+9.52,tone('#2f5578',.9))+onSide(2.15,1.8,1.6,.95,a+9.54,dark):'')).join('');
  // The brick shop with corner posts and a striped awning.
  const brick='#a45643',tan='#cdb083';
  art+=form(prism([[1.2,9.6],[13.6,9.6],[13.6,17],[1.2,17]],0,5.5,brick,'#8f8a84'))+form([[2.4,10.6,2.4,1.8],[8.6,11.6,1.8,1.6]].flatMap(([a,b,w,d])=>prism([[a,b],[a+w,b],[a+w,b+d],[a,b+d]],5.5,.9,'#a7aaab','#bcbfbf')));
  art+=panes(grid(front(17.02),2.5,.3,9.8,2,4,1,.9,.96),dark)+lines([[[2.3,17.05,5.05],[12.5,17.05,5.05]]],tone('#7c3c30'),.26)+form([1,12.4].flatMap(a=>prism([[a,15.8],[a+1.4,15.8],[a+1.4,17.25],[a,17.25]],0,6,brick,'#c9a493')));
  art+=form(Array.from({length:14},(_,i)=>[[[2.3+i*.73,17.02,3.25],[3.03+i*.73,17.02,3.25],[3.03+i*.73,18.5,2.35],[2.3+i*.73,18.5,2.35]],i%2?'#efe7dc':'#8e4a4d',[0,1,1]]));
  art+=onFront(3.5,3.5,7.7,1.35,17.06,on('#24405f'))+word('OLDE TOWN',(u,v)=>[3.95+u*.525,17.08,3.77+v*.4],on('#f6f3ea'),.2);
  // The tan tavern with its red cap.
  art+=form(prism([[13.6,9],[20.4,9],[20.4,17],[13.6,17]],0,7.4,tan,'#94908a'))+form(prism([[13.5,16.4],[20.5,16.4],[20.5,17.15],[13.5,17.15]],7,.8,'#96473a'))+panes(Array.from({length:9},(_,i)=>patch(front(17.05),13.85+i*.74,6.6,.36,.42)),tone('#96473a',.88));
  art+=panes([15,17.6].map(a=>patch(front(17.03),a,4.85,1.5,1.35)),dark)+lines([15.75,18.35].map(a=>[[a,17.05,4.85],[a,17.05,6.2]]).concat([15,17.6].map(a=>[[a-.1,17.05,4.8],[a+1.6,17.05,4.8]])),tone('#6d5a3e'),.14)+word('TAVERN',(u,v)=>[14.5+u*.6,17.06,3.55+v*.42],on('#c63d33'),.27);
  art+=form(prism([[15,10.4],[17.2,10.4],[17.2,12],[15,12]],7.4,.9,'#a7aaab','#bcbfbf'))+onFront(13.9,2.55,6.2,.6,17.04,on('#b9d2d0'))+panes([patch(front(17.04),14.1,.7,2.6,1.75),patch(front(17.04),17.1,.1,1.1,2.35)],dark)+onFront(18.7,.1,1.1,2.3,17.04,tone('#c8952f'));
  // A little blue-grey shop under a red awning.
  art+=form(prism([[20.4,9.8],[24.6,9.8],[24.6,17],[20.4,17]],0,4.3,'#7c93a0','#8f8d88'))+form(prism([[20.3,16.5],[24.7,16.5],[24.7,17.15],[20.3,17.15]],4.1,.4,'#e4ddcf'))+panes([patch(front(17.03),20.8,.5,1.7,1.7),patch(front(17.03),22.9,.1,1.2,2.2)],dark)+panes([10.8,13].map(b=>[[24.63,b,1.6],[24.63,b+1.3,1.6],[24.63,b+1.3,3.1],[24.63,b,3.1]]),dark);
  art+=form([0,1,2].map(i=>{const p=k=>[17+1.35*Math.sin(k*Math.PI/6),2.4+1.2*Math.cos(k*Math.PI/6)],[a,b]=[p(i),p(i+1)];return [[[20.7,...a],[24.3,...a],[24.3,...b],[20.7,...b]],'#a83a3a',[0,1,1]]}));
  // The water tower: a pale tank on four braced legs.
  art+=grove([[27.4,7.8,.75]],tone);
  const steel='#3f494e',leg=([a,b],z)=>{const s=3.5-.8*z/11.6;return [cx+a*s,cy+b*s,z]},corners=[[-1,-1],[1,-1],[1,1],[-1,1]],levels=[0,4,8,11.6];
  const side=(p,q)=>levels.slice(1).flatMap((z,i)=>[[leg(p,levels[i]),leg(q,z)],[leg(q,levels[i]),leg(p,z)]]),bars=(p,q)=>[4,8].map(z=>[leg(p,z),leg(q,z)]);
  art+=form(corners.flatMap(([a,b])=>{const x=cx+a*3.5,y=cy+b*3.5;return prism([[x-.55,y-.55],[x+.55,y-.55],[x+.55,y+.55],[x-.55,y+.55]],0,.35,'#a9a59c')}));
  art+=lines([...side(corners[0],corners[1]),...side(corners[0],corners[3])],tone(steel,.8),.1)+lines([...bars(corners[0],corners[1]),...bars(corners[0],corners[3])],tone(steel,.8),.26)+lines([[leg(corners[0],0),leg(corners[0],11.6)]],tone(steel,.8),.42)+form(ring(cx,cy,[.42,.42],0,[.42,.42],10.4,'#59656a',{n:8}))+line([leg(corners[1],0),leg(corners[1],11.6)],tone(steel,.9),.5);
  const bowl=k=>[3.85*Math.cos(k*Math.PI/8),12.2-2.4*Math.sin(k*Math.PI/8)];
  art+=form([0,1,2,3].flatMap(k=>{const [r,z]=bowl(k),[s,y]=bowl(k+1);return ring(cx,cy,[s,s],y,[r,r],z,'#38454f',{n:20})}));
  art+=lines([...side(corners[3],corners[2]),...side(corners[1],corners[2])],tone(steel),.1)+lines([...bars(corners[3],corners[2]),...bars(corners[1],corners[2])],tone(steel),.28)+lines(corners.slice(2).map(p=>[leg(p,0),leg(p,11.6)]),tone(steel),.5);
  const shine=(hex,by)=>glow?i=>'!'+tone(hex,by*round((i+.5)*Math.PI/12)):hex,wall='#efe6d1';
  art+=form(ring(cx,cy,[3.9,3.9],12.2,[4.55,4.55],12.2,'#59656a',{n:24}))+form([...ring(cx,cy,[3.9,3.9],12.2,[3.9,3.9],12.9,shine('#5b6a72',1.5),{n:24}),...ring(cx,cy,[3.9,3.9],12.9,[3.9,3.9],17.4,shine(wall,1.62),{n:24})])+form(ring(cx,cy,[4.15,4.15],17.4,[.04,.04],20.1,'#4d5b64',{n:24}))+form(ring(cx,cy,[4.15,4.15],17.2,[4.15,4.15],17.4,'#59656a',{n:24}));
  art+=line([[cx,cy,20],[cx,cy,20.8]],tone(steel),.3)+line([[cx,cy,20.9],[cx,cy,20.92]],on('#d6b45a'),.7);
  // Letters follow the curve of the tank.
  const curve=(text,s,z,tall)=>(u,v)=>{const a=1.012-(u-(text.length*1.5-.5)/2)*s/3.95;return [cx+3.95*Math.cos(a),cy+3.95*Math.sin(a),z+v*tall]},ink=glow?'#2c3a44':tone('#33424c');
  art+=word('OLDE TOWN',curve('OLDE TOWN',.3,15.45,.4),ink,.17)+word('ARVADA',curve('ARVADA',.62,13.45,.78),ink,.32);
  const rail=z=>Array.from({length:15},(_,i)=>{const a=-.75+i*.25;return [cx+4.5*Math.cos(a),cy+4.5*Math.sin(a),z]});
  art+=lines([rail(12.25),rail(12.95),...rail(12.2).map(([x,y,z])=>[[x,y,z],[x,y,z+.75]])],tone('#5d6a70'),.12);
  // Green lamps, trees and cars.
  const lamp=(x,y)=>line([[x,y,0],[x,y,3.3]],tone('#2f6f58'),.24)+line([[x,y,3.65],[x,y,3.75]],glow?'#fff3cf':tone('#eef0e8'),.8);
  art+=grove([[36,8.4,.6],[36,15.6,.55]],tone)+car(6.4,20.7,'#7b3f3a',true)+car(18.6,20.7,'#4f7286',true)+[4,13.6,25.4].map(x=>lamp(x,19.6)).join('')+grove([[21.6,19.5,.5],[31,18.8,.6]],tone);
  return art+car(26,24.7,'#d9d4c8',true)+car(10.8,24.7,'#5f7d63',true)+[8.6,20,33].map(x=>lamp(x,28.1)).join('')}},
 // The Arvada Center: brick halls under a curved blue-grey roof, and the
 // mosaic sea monster that children climb on.
 artscenter:{lot:[39,30],ground:'#739c58',scale:1.35,beams:[[22.6,3.6,10.3],[27.4,3.6,10.3]],draw({form,tone,glow,glass,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),front=y=>(a,z)=>[a,y,z],brick='#bd7a5c',flat='#a8a096',steel='#5d7486',pale='#a8c2ce',dark=glow?'#ffd98a':tone('#33434b');
  let art=form([[[[3,18,.02],[8,15,.02],[36,18,.02],[36.6,21.4,.02],[29,23,.02],[23.4,25.4,.02],[23,30,.02],[17.6,30,.02],[17,24,.02],[9,21.6,.02],[3,20.6,.02]],'#c4b6a5',up],[[[2.2,22.6,.02],[7,21.8,.02],[14.6,23.6,.02],[16.4,26.6,.02],[14,29.2,.02],[4,29.2,.02],[1.4,26.4,.02]],'#d0a877',up]]);
  art+=panes([[[30,2,.03],[32.8,.9,.03],[32.8,8.6,.03],[30,9.6,.03]],[[36,8.6,.03],[37.5,8,.03],[37.5,18,.03],[36,18.6,.03]]],shadow)+grove([[2.4,3,.9],[5.6,1.8,.8],[36.8,2.4,.8]],tone);
  // The theater at the back and the wings on both sides.
  art+=form(prism([[10,2],[30,2],[30,9.6],[10,9.6]],0,7,brick,flat))+form(prism([[21.4,2.6],[28.6,2.6],[28.6,8.4],[21.4,8.4]],7,2.7,'#b37054','#9a938a'))+form(prism([[3,5],[10.4,5],[10.4,14],[3,14]],0,5.2,brick,flat))+form(prism([[5,6.6],[7.4,6.6],[7.4,8.6],[5,8.6]],5.2,.9,'#a7aaab','#bcbfbf'));
  art+=[22.6,27.4].map(x=>spotlight(x,3.6,9.7,glow,box)).join('');
  art+=panes([patch(front(14.02),3.8,3.1,5.4,1.3)],dark)+panes(grid(front(14.02),3.8,.6,5.4,1.7,4,1,.86,.94),dark)+onFront(3,2.5,7.4,.2,14.03,tone('#96593f'));
  // Doors under a brick band that curves out and meets the right wing.
  const bow=Array.from({length:9},(_,i)=>{const t=i/8;return [10.4+t*14,14+4.6*Math.sin(t*Math.PI/2)]}),shell=[[10.4,13.4],[24.4,13.4],...bow.slice().reverse()];
  art+=form(prism(shell,0,3.9,brick,flat))+panes(bow.slice(1).map((p,i)=>{const [a,b]=bow[i],[c,d]=p,g=t=>[a+(c-a)*t,b+(d-b)*t+.03];return [[...g(.07),.1],[...g(.93),.1],[...g(.93),2.15],[...g(.07),2.15]]}),dark);
  art+=form(prism([[24.4,8.6],[36,8.6],[36,18.6],[24.4,18.6]],0,3.9,brick,flat))+form(prism([[31,10.4],[34.2,10.4],[34.2,13],[31,13]],3.9,1,'#a7aaab','#bcbfbf'))+panes(grid(front(18.62),27,.2,8,2.5,5,1,.92,1),dark)+line([[24.4,18.64,3.8],[36,18.64,3.8],[36.02,8.6,3.8]],tone('#4b4642'),.18)+panes([10.6,13.4].map(b=>[[36.02,b,1],[36.02,b+1.8,1],[36.02,b+1.8,2.8],[36.02,b,2.8]]),dark);
  // The hall: two walls of glass between three brick posts.
  const x0=11,x1=28,y=13.4,mid=(x0+x1)/2,vault=(x,lift=0)=>7.5+lift+2.1*(1-((x-mid)/(mid-x0+1.2))**2),n=12,xs=Array.from({length:n+1},(_,i)=>x0-1.2+(x1-x0+2.4)*i/n);
  art+=form(prism([[x0,7],[x1,7],[x1,y],[x0,y]],3.9,3.5,brick))+panes([[x0+1.7,6.05],[x0+9.25,6.05]].map(([a,w])=>patch(front(y+.02),a,3.9,w,3.3)),dark)+lines([[x0+1.7,6.05],[x0+9.25,6.05]].flatMap(([a,w])=>[1,2,3].map(i=>[[a+w*i/4,y+.04,3.95],[a+w*i/4,y+.04,7.2]]).concat([5,6.1].map(z=>[[a,y+.04,z],[a+w,y+.04,z]]))),tone('#1d282e'),.13);
  art+=form([x0,x0+7.65,x1-1.7].flatMap(a=>prism([[a,y-.4],[a+1.7,y-.4],[a+1.7,y+.6],[a,y+.6]],3.9,3.1,brick)));
  // The roof bends over the hall, with pale panels in its edge.
  art+=form(xs.slice(1).map((b,i)=>[[[xs[i],6,vault(xs[i])],[b,6,vault(b)],[b,y+1.5,vault(b)],[xs[i],y+1.5,vault(xs[i])]],'#7d919e',[.0001*(i-n/2),0,1]]).concat([[[[x1+1.2,6,7.1],[x1+1.2,y+1.5,7.1],[x1+1.2,y+1.5,vault(x1+1.2)],[x1+1.2,6,vault(x1+1.2)]],steel,[1,0,0]]]));
  art+=paint([[xs[0],y+1.5,7.1],...xs.map(x=>[x,y+1.5,vault(x)]),[xs[n],y+1.5,7.1]],tone(steel,.95))+panes([[1.4,5.6],[6.4,10.6]].map(([a,b])=>{const q=Array.from({length:7},(_,i)=>xs[0]+(a+(b-a)*i/6)*(xs[n]-xs[0])/12);return [[q[0],y+1.53,7.45],...q.map(x=>[x,y+1.53,vault(x,-.32)]),[q[6],y+1.53,7.45]]}),on(pale));
  const gem=x=>form([[[[x,y+1.75,5.9],[x+.95,y+1.75,6.85],[x,y+1.75,7.8],[x-.95,y+1.75,6.85]],'#b7404a',[0,1,0]],[[[x+.95,y+1.75,6.85],[x,y+1.75,7.8],[x,y+1,7.8],[x+.95,y+1,6.85]],'#c95a62',[1,0,1]],[[[x+.95,y+1.75,6.85],[x,y+1.75,5.9],[x,y+1,5.9],[x+.95,y+1,6.85]],'#9a333d',[1,0,-1]]]);
  art+=[x0+.85,x0+8.5,x1-.85].map(gem).join('');
  // The blue-grey gate and the turquoise sign.
  const f=frame(4,18.8,.32);
  art+=panes([[f(4.5,0,.03),f(4.5,-.8,.03),f(6.4,-1.9,.03),f(6.4,-1.1,.03)]],shadow);
  const gate=[[0,0],[1.1,0],[1.1,4],[2.5,4],[2.5,0],[4.5,0],[4.5,6.6],[0,6]];
  art+=form([[[f(4.5,0,0),f(4.5,-.8,0),f(4.5,-.8,6.6),f(4.5,0,6.6)],steel,[1,-.3,0]],[[f(0,0,6),f(4.5,0,6.6),f(4.5,-.8,6.6),f(0,-.8,6)],'#7d919e',up]])+panes([[f(1.1,-.8,0),f(1.1,0,0),f(1.1,0,4),f(1.1,-.8,4)]],tone(steel,.55))+paint(gate.map(([a,z])=>f(a,0,z)),tone(steel,.98));
  art+=form(prism([[19.6,20.6],[20.7,20.6],[20.7,21],[19.6,21]],0,3,'#3f93a3'))+form([[[[19.5,21,3],[20.8,21,3],[20.15,21,3.7]],'#3f93a3',[0,1,0]]])+panes([.9,1.6,2.3].map(z=>patch(front(21.02),19.85,z,.6,.45)),on('#f1ead8'));
  // Squiggles: five coils, a tail and a head, in rows of tile.
  const coil=(x,y,r,h,color)=>{const p=Array.from({length:13},(_,i)=>{const a=Math.PI*i/12;return [x-r*Math.cos(a),y,h*Math.sin(a)]}),lift=(k,o)=>p.map(([a,b,c])=>[a,b+o,c+k]);
   return panes([oval(x+r*.5,y-.7,r*1.1,.55,.03,10)],shadow)+line(p,tone(color,.72),1.35)+line(lift(.16,0),tone(color,1),.95)+lines([lift(.5,.02)],tone('#e9c46a',.95),.2)+lines([p.slice(2,11).map(([a,b,c])=>[x+(a-x)*.8,b+.05,c*.84])],tone('#d9745a',.95),.2)};
  art+=coil(3.9,24.4,.9,1.2,'#5b8fb0')+coil(6.6,24.8,1.15,1.9,'#4a9a92')+coil(9.7,25.4,1.35,2.4,'#5b8fb0')+coil(12.9,26.2,1.25,1.9,'#4a9a92')+line([[2.7,24.4,0],[2.2,24.3,1],[1.5,24.2,1.7]],tone('#4a9a92',.9),.6);
  const hx=15.2,hy=27.4;
  art+=panes([oval(hx+1.2,hy-.6,1.8,.7,.03,10)],shadow)+line([[hx,hy,0],[hx-.1,hy,1.4],[hx+.3,hy,2.7]],tone('#5b8fb0',.78),1.5)+line([[hx+.05,hy,.2],[hx,hy,1.5],[hx+.4,hy,2.8]],tone('#5b8fb0',1),1)+line([[hx+.4,hy+.1,3],[hx+1.7,hy+.1,2.8]],tone('#4a9a92',.98),1.6)+lines([[[hx-.2,hy,3.6],[hx-.4,hy,4.4]],[[hx+.5,hy,3.8],[hx+.5,hy,4.6]]],tone('#d9745a'),.4)+line([[hx+1.1,hy+.4,3.3],[hx+1.12,hy+.4,3.3]],tone('#f6f1e2'),.55)+line([[hx+1.2,hy+.42,3.28],[hx+1.21,hy+.42,3.28]],tone('#20292d'),.26)+line([[hx+1.1,hy+.4,2.45],[hx+2.2,hy+.4,2.5]],tone('#2b5f66'),.16);
  // The sculpture field.
  const hoop=(x,y,r,z,color,wide)=>line(Array.from({length:19},(_,i)=>[x+r*Math.cos(i*Math.PI/9),y,z+r*Math.sin(i*Math.PI/9)]),tone(color),wide);
  art+=panes([oval(30.6,24.2,1.5,.5,.03,10),oval(36,26,1.2,.4,.03,10)],shadow)+form(prism([[28.8,24],[30.8,24],[30.8,25],[28.8,25]],0,.4,'#b9b3a8'))+hoop(29.8,24.5,1.3,1.8,'#b7404a',.42)+form(prism([[34.6,26],[35.9,26],[35.9,26.9],[34.6,26.9]],0,.4,'#b9b3a8'))+line([[34.9,26.5,.4],[35.5,26.5,1.6],[34.8,26.5,2.5],[35.6,26.5,3.7]],tone('#c99a3c'),.46);
  return art+grove([[37.4,21.6,.7],[26.2,27.4,.75],[1.6,16.4,.6],[31.4,28.4,.6]],tone)}},
 // Lakeside: the golden Tower of Jewels over the white gate, the wooden
 // Cyclone, and the little train beside the lake.
 lakeside:{lot:[41,33],ground:'#a9a294',scale:1.35,draw({form,tone,glow,lit,glass,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z],white='#ece8de',gold='#d6a740',red='#a5473c',bulb='#ffe6a0',tx=33.6,ty=24.2;
  const lake=[[0,12.6],[5,11.4],[9.6,12.6],[12.6,16],[13.6,21],[13.4,27],[11.6,33],[0,33]].map(([a,b])=>[a,b,.03]);
  let art=form([[[[0,0,.02],[41,0,.02],[41,11,.02],[24,10.4,.02],[10,10.6,.02],[0,10,.02]],'#7f9d5a',up],[[[0,10,.02],[10,10.6,.02],[14.6,14.6,.02],[16,21,.02],[15.8,28,.02],[14.4,33,.02],[0,33,.02]],'#8fa267',up],[[[16.6,29.6,.02],[41,29.6,.02],[41,33,.02],[15.6,33,.02]],'#cbbfae',up]])+paint(lake,tone('#3f8196',glow?1.15:1))+lines([[[2,16,.05],[5.4,15.4,.05]],[[7,19.6,.05],[10.6,19,.05]],[[1.6,23.4,.05],[4.6,22.8,.05]],[[6.4,28.6,.05],[9.8,28,.05]]],tone('#7fb7c4'),.2);
  // The Cyclone: a white trestle there and back, with a turn on the left.
  const run=(from,to,y,stops,step)=>{const n=Math.round(Math.abs(to-from)/step);return Array.from({length:n+1},(_,i)=>{const t=i/n*(stops.length-1),k=Math.min(stops.length-2,Math.floor(t)),s=(1-Math.cos((t-k)*Math.PI))/2;return [from+(to-from)*i/n,y,stops[k]+(stops[k+1]-stops[k])*s]})};
  const trestle=(p,by)=>{const beams=[1.6,3.2,4.8,6.4,8].flatMap(z=>p.slice(1).flatMap((b,i)=>Math.min(p[i][2],b[2])>z?[[[p[i][0],p[i][1],z],[b[0],b[1],z]]]:[])),braces=p.slice(1).flatMap((b,i)=>i%2?[]:[[[p[i][0],p[i][1],0],[b[0],b[1],Math.min(b[2],3.2)]],[[b[0],b[1],Math.min(b[2],3.2)],[p[i][0],p[i][1],Math.min(p[i][2],6)]]]);
   return lines(p.map(([a,b,c])=>[[a,b,0],[a,b,c]]),tone(white,by),.17)+lines([...beams,...braces],tone(white,by),.1)+line(p,tone('#8a5a45'),.62)+line(p.map(([a,b,c])=>[a,b,c+.3]),glow?bulb:tone('#f7f4ec',by+.12),.26)};
  const bend=Array.from({length:11},(_,i)=>{const a=-Math.PI/2-Math.PI*i/10;return [5+3.2*Math.cos(a),5.6+3.2*Math.sin(a),5-.9*i/10]});
  art+=panes([[[6,2.6,.03],[40,2.6,.03],[41,1.6,.03],[7,1.6,.03]],[[6,9,.03],[36,9,.03],[37,8,.03],[7,8,.03]]],shadow)+trestle(run(38.6,5,2.4,[3,10.4,2.2,8.2,2.6,6.4,5],.84),.8)+trestle(bend,.86)+trestle(run(5,38.6,8.8,[4.1,1.8,5.8,1.6,4.8,1.5,3.6,3],.84),.98)+trestle([[38.6,2.4,3],[39.7,3.4,3],[40.1,5.6,3],[39.7,7.8,3],[38.6,8.8,3]],.86);
  // A train of three cars rolls over the second hill.
  const cart=([a,b,c])=>form(prism([[a-.55,b-.45],[a+.55,b-.45],[a+.55,b+.45],[a-.55,b+.45]],c+.3,.75,'#9c3b36','#3c2f2c'));
  art+=run(38.6,5,2.4,[3,10.4,2.2,8.2,2.6,6.4,5],.84).slice(6,11).filter((_,i)=>i%2===0).reverse().map(cart).join('');
  // The carousel, the swings and a ticket booth.
  art+=panes([oval(21.2,14.2,3.4,1.9,.03,14),oval(37.6,13.8,2.6,1.3,.03,12)],shadow)+form([disc(19.6,15,3,3,.3,'#c9bda9',16),...ring(19.6,15,[3,3],0,[3,3],.3,'#9c9486',{n:16})])+lines(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return [[19.6+2.7*Math.cos(a),15+2.7*Math.sin(a),.3],[19.6+2.7*Math.cos(a),15+2.7*Math.sin(a),2.6]]}),on('#d9b45c'),.2)+form(ring(19.6,15,[1.4,1.4],.3,[1.4,1.4],2.6,glow?'!#ffd98a':'#c98a62',{n:10}))+form(ring(19.6,15,[3.4,3.4],2.6,[3.4,3.4],3.1,'#5c88a6',{n:16}).concat(ring(19.6,15,[3.4,3.4],3.1,[.4,.4],4.9,i=>i%2?'#f1eee6':'#7ea6bd',{n:16})))+form([...ring(19.6,15,[.45,.45],4.8,[.45,.45],5.4,'#5c88a6',{n:8}),...ring(19.6,15,[.6,.6],5.4,[.02,.02],6.1,'#a5473c',{n:8})]);
  const sx=36.2,sy=14.8,seats=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6+.2;return [[sx+1.9*Math.cos(a),sy+1.9*Math.sin(a),5.6],[sx+2.9*Math.cos(a),sy+2.9*Math.sin(a),2.6]]});
  art+=line([[sx,sy,0],[sx,sy,5.6]],tone('#d9d4c6'),.6)+lines(seats,tone('#6d777b'),.1)+panes(seats.map(([,[a,b,c]])=>[[a-.3,b,c],[a+.3,b,c],[a+.3,b,c+.5],[a-.3,b,c+.5]]),on('#c8893f'))+form(ring(sx,sy,[2.2,2.2],5.6,[2.2,2.2],6.1,i=>i%2?'#a5473c':'#ece8de',{n:12}).concat(ring(sx,sy,[2.2,2.2],6.1,[.05,.05],7.4,i=>i%2?'#c0685a':'#f4f1e8',{n:12})));
  art+=grove([[39.4,19.4,.6]],tone);
  // The lake's little train on its track along the shore.
  const f=frame(15.2,18,-Math.PI/2),shore=[[0,10.7],[5,10.3],[9.8,11.3],[12.8,13.3],[14.6,16],[15.1,19],[15.2,24],[14.8,28.6],[13.6,32.9]];
  art+=rails([shore.map(([a,b])=>[a,b,.04])],tone,.18)+form([...block(f,1.6,.55,1.5,1.1,.3,.8,'#3f6f8a'),...block(f,3.5,.55,1.5,1.1,.3,.8,'#a5473c'),...block(f,5.4,.55,1.5,1.1,.3,.8,'#c8993f'),...pipe(f,8.2,9.8,0,.95,.5,'#2f3a3f','#59656a',10),...block(f,7.2,.55,1,1.1,.3,1.7,'#2f5c4a')])+form(ring(...f(9.3,0).slice(0,2),[.16,.16],1.4,[.3,.3],2.3,'#22292c',{n:8}).concat([disc(...f(9.3,0).slice(0,2),.3,.3,2.3,'#15191b',8)]));
  art+=form(prism([[8.6,21.4],[13.8,21.4],[13.8,22.6],[8.6,22.6]],.05,.35,'#9b7a57','#b08f68'))+boat(6.6,24.6,'#a5473c',{size:.8})+boat(4.2,19,'#d9b45c',{size:-.7});
  // The white halls beside the gate.
  art+=panes([[[28.6,19.6,.03],[30,19,.03],[30,27,.03],[28.6,27.6,.03]]],shadow)+form(prism([[20.6,21.4],[29.4,21.4],[29.4,28.2],[20.6,28.2]],0,4.8,white,'#c4beb2'))+form(prism([[20.4,27.7],[29.4,27.7],[29.4,28.4],[20.4,28.4]],4.6,.55,red))+panes([21.2,24,26.8].map(a=>arch(front(28.24),a,.9,2,2.9)),glass)+onFront(20.6,0,8.8,.6,28.23,tone('#8f6a58'))+lines([23.6,26.4].map(a=>[[a,28.26,.6],[a,28.26,4.5]]),tone('#cfc8b9'),.3);
  art+=form(prism([[37.2,21.8],[40.4,21.8],[40.4,28],[37.2,28]],0,4,white,'#c4beb2'))+form(prism([[37.2,27.6],[40.5,27.6],[40.5,28.2],[37.2,28.2]],3.8,.5,red))+panes([patch(front(28.03),38,1,1.7,2)],glass)+panes([22.6,24.4,26.2].map(b=>patch(side(40.43),b,1.2,1,1.7)),glass);
  // The gate: a wide arch, a bent cornice and the sign of the coaster.
  const w=3.8,g=28.6;
  art+=form(prism([[tx-w,20.6],[tx+w,20.6],[tx+w,g],[tx-w,g]],0,8.4,white,'#cfc9bc'))+form([...prism([[tx-w-.35,20.3],[tx+w+.35,20.3],[tx+w+.35,g+.35],[tx-w-.35,g+.35]],8,.6,'#f4f1e8')]);
  const rise=Array.from({length:11},(_,i)=>{const a=Math.PI*i/10;return [tx-2.7*Math.cos(a),g+.38,8.3+1.15*Math.sin(a)]});
  art+=paint(rise,tone('#f4f1e8',.88))+line(rise,tone('#c9c2b2'),.16)+panes([tx-w+.25,tx+w-1.05].map(a=>patch(front(g+.03),a,.2,.8,7.4)),tone('#d7d0c0',.95))+paint(arch(front(g+.03),tx-2.3,0,4.6,6.6),tone('#cfc8b8',.92))+paint(arch(front(g+.05),tx-2,0,4,6.2,10),glow?'#ffcf7a':tone('#4a5152'))+paint([...Array.from({length:11},(_,i)=>[tx-2*Math.cos(Math.PI*i/10),g+.07,4.2+2*Math.sin(Math.PI*i/10)])],on('#7fb6c4'))+onFront(tx-2,3.55,4,.95,g+.08,on('#8e3b36'))+word('CYCLONE',(u,v)=>[tx-1.72+u*.345,g+.1,3.77+v*.27],on('#fbf6ea'),.17)+lines([[-1,0],[0,0],[1,0]].map(([k])=>[[tx+k*1.05,g+.09,0],[tx+k*1.05,g+.09,1.9]]).concat([[[tx-1.9,g+.09,1.9],[tx+1.9,g+.09,1.9]]]),tone('#efece3'),.12);
  art+=word('LAKESIDE',(u,v)=>{const a=Math.PI-.62-(u/11.5)*(Math.PI-1.24),r=2.55+v*.32;return [tx+r*Math.cos(a),g+.12,4.55+r*Math.sin(a)]},on(glow?'#ff8a6a':'#8e3b36'),.2);
  // The tower: gold walls behind a net of bulbs, a white band, an open bell
  // room with eight sides, and a red dome.
  const h=2.7,z0=8.6,z1=19.4,square=s=>[[tx-s,ty-s],[tx+s,ty-s],[tx+s,ty+s],[tx-s,ty+s]],wallOf=by=>glow?'!'+tone(gold,by):gold;
  art+=form(prism(square(h),z0,z1-z0,i=>glow?wallOf([1.1,1.1,1.55,1.1][i]):gold,gold));
  const net=put=>[...[0,1,2,3].flatMap(k=>{const z=z0+.7+k*2.5;return [[-1.75,-.05],[.05,1.75]].flatMap(([a,b])=>{const c=(a+b)/2;return [[put(c,z),put(b,z+1.25),put(c,z+2.5),put(a,z+1.25),put(c,z)],[put(c,z+.62),put((b+c)/2,z+1.25),put(c,z+1.88),put((a+c)/2,z+1.25),put(c,z+.62)]]})}),...[-2.45,-2.05,2.05,2.45].map(a=>[put(a,z0+.2),put(a,z1-.1)])],onF=(a,z)=>[tx+a,ty+h+.03,z],onS=(a,z)=>[tx+h+.03,ty-a,z];
  art+=lines(net(onS),on(glow?bulb:'#8d6f35',.8),.13)+lines(net(onF),on(glow?bulb:'#a98338',1),.13)+panes([11.6,15.4].flatMap(z=>[patch(onF,-.3,z,.6,1.2),patch(onS,-.3,z,.6,1.2)]),glow?'#fff0c0':tone('#3f4a4e'));
  art+=form(prism(square(h+.3),z1,1.5,white,'#d8d2c5'))+panes([patch((a,z)=>[tx+a,ty+h+.33,z],-2.2,z1+.35,4.4,.75)],tone('#cfc8b8',.9))+form(prism(square(h+.75),z1+1.5,.5,'#f4f1e8'));
  const eight=s=>Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return [tx+s*Math.cos(a),ty+s*Math.sin(a)]}),z2=z1+2,z3=z2+3.9;
  art+=form(prism(eight(2.75),z2,3.9,i=>glow?wallOf([1.25,1.4,1.4,1,1,1,1,1.1][i]):gold,gold));
  const face=k=>{const a=k*Math.PI/4,r=2.75*Math.cos(Math.PI/8)+.03;return (u,z)=>[tx+r*Math.cos(a)+u*Math.sin(a),ty+r*Math.sin(a)-u*Math.cos(a),z]};
  art+=[0,1,2].map(k=>{const p=face(k);return (k%2?panes([arch(p,-.6,z2+.3,1.2,2.4)],tone('#b98f3a',.95)):panes([arch(p,-.95,z2+.3,.86,2.4),arch(p,.09,z2+.3,.86,2.4)],glow?'#fff0c0':tone('#4a4438')))+lines([[p(-1.05,z2),p(-1.05,z3)],[p(1.05,z2),p(1.05,z3)]],tone(white,k?1:.8),.24)}).join('');
  art+=form(prism(eight(3.15),z3,.9,'#f1ede3'))+form(prism(eight(3.45),z3+.75,.3,'#f8f5ec'));
  const z4=z3+1.05,dome=k=>[2.75*Math.cos(k*Math.PI/10),z4+2.5*Math.sin(k*Math.PI/10)];
  art+=form([0,1,2,3].flatMap(k=>{const [a,z]=dome(k),[b,y]=dome(k+1);return ring(tx,ty,[a,a],z,[b,b],y,glow?i=>'!'+tone('#b5473a',1.5*round((i+.5)*Math.PI/8)+.1*k):'#ad4639',{n:16})}))+lines([0,1,2,3,7].map(i=>{const a=Math.PI/8+i*Math.PI/4;return [0,1,2,3,4].map(k=>{const [r,z]=dome(k);return [tx+r*Math.cos(a),ty+r*Math.sin(a),z]})}),on('#efe9dc'),.2);
  const [,top]=dome(4);
  art+=form([...ring(tx,ty,[.9,.9],top,[.9,.9],top+.45,white,{n:10}),disc(tx,ty,.9,.9,top+.45,'#f4f1e8',10),...ring(tx,ty,[.6,.6],top+.45,[.6,.6],top+1.1,glow?'!#ffe6a0':'#d8d2c5',{n:10}),...ring(tx,ty,[.8,.8],top+1.1,[.05,.05],top+1.6,'#f4f1e8',{n:10})])+line([[tx,ty,top+1.6],[tx,ty,top+3.8]],on('#d8d2c5'),.24)+line([[tx,ty,top+3.8],[tx,ty,top+3.82]],lit?'#ff6a4d':tone('#a5473c'),.6);
  // Flowers along the walk, and trees.
  const bed=(a,b,l)=>form(prism([[a,b],[a+l,b],[a+l,b+1],[a,b+1]],0,.35,'#8f6a58','#5f8a4c'))+Array.from({length:Math.round(l*2)},(_,i)=>line([[a+.25+i*.5,b+.35+(i%2)*.4,.6],[a+.26+i*.5,b+.35+(i%2)*.4,.6]],tone(['#c65d7e','#d98f3f','#b04a6a'][i%3]),.5)).join('');
  return art+bed(25.6,29.4,3)+bed(38,29.4,2.6)+grove([[18.4,30.8,.6],[22.4,31.2,.65]],tone)}},
 // The Colorado Railroad Museum: the yellow depot, a steam train at the
 // platform, and the brick roundhouse around its turntable.
 railroad:{lot:[40,31],ground:'#a69c8b',scale:1.35,draw(kit){
  const {form,tone,glow,glass}=kit,on=(hex,by)=>glow?hex:tone(hex,by),yellow='#e0b13a',brown='#7d4430',brick='#96594a',tx=26.4,ty=17.2,polar=(a,r,z=.04)=>[tx+r*Math.cos(a),ty+r*Math.sin(a),z],rad=Math.PI/180;
  let art=form([[[[0,0,.02],[40,0,.02],[40,5,.02],[37,9,.02],[14,7,.02],[0,7.4,.02]],'#7f9a58',up],[[[0,28.4,.02],[40,28.4,.02],[40,31,.02],[0,31,.02]],'#7f9a58',up],[[[0,21.2,.02],[17.4,21.2,.02],[19.6,24.2,.02],[0,24.2,.02]],'#b98a76',up]]);
  art+=pines([[13.4,2.6,.9],[38,3,.95],[36.2,1.6,.8]],tone)+grove([[2.2,2.4,.7],[10.6,3.4,.7]],tone);
  // The water tank on its timber legs.
  const wx=5.8,wy=5,wood='#a87f55';
  art+=panes([oval(wx+1.8,wy-.6,2.2,1.2,.03,12)],shadow)+lines([[-1.3,-1.1],[1.3,-1.1],[-1.3,1.1],[1.3,1.1]].map(([a,b])=>[[wx+a,wy+b,0],[wx+a*.9,wy+b*.9,4.6]]).concat([[[wx-1.3,wy+1.1,.4],[wx+1.2,wy+1,4.2]],[[wx+1.3,wy+1.1,.4],[wx-1.2,wy+1,4.2]]]),tone('#6b4a32'),.36)+form([...ring(wx,wy,[2.05,2.05],4.6,[2.05,2.05],8.6,i=>i%2?wood:'#9c754d',{n:18}),...ring(wx,wy,[2.35,2.35],8.6,[.04,.04],10,'#5b6467',{n:18})])+lines([5.4,6.6,7.8].map(z=>Array.from({length:13},(_,i)=>{const a=-.6+i*.27;return [wx+2.07*Math.cos(a),wy+2.07*Math.sin(a),z]})),tone('#5a4030'),.12);
  // The roundhouse: five arched doors that face the turntable.
  const from=222*rad,each=19*rad,inner=8.4,outer=14.6,tall=4.6,stall=i=>from+i*each,point=(a,r)=>polar(a,r).slice(0,2);
  const outline=[...Array.from({length:6},(_,i)=>point(stall(i),inner)),...Array.from({length:6},(_,i)=>point(stall(5-i),outer))];
  art+=panes([[...[3,4,5].map(i=>[...point(stall(i),outer),.03]),[...point(stall(5),inner),.03],...[[1.9,-.6]].flatMap(([dx,dy])=>[point(stall(5),inner),point(stall(5),outer),point(stall(4),outer)].map(([a,b])=>[a+dx,b+dy,.03]))]],shadow)+form(prism(outline,0,tall,brick,'#7d7b78'));
  art+=Array.from({length:5},(_,i)=>{const [a,b]=[point(stall(i),inner-.02),point(stall(i+1),inner-.02)],put=(t,z)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
   return paint(patch(put,.14,0,.72,3.2),glow?'#ffd08a':tone('#2c2826'))+line(Array.from({length:9},(_,k)=>put(.16+.68*k/8,3.35+.62*Math.sin(Math.PI*k/8))),tone('#6d3a2f'),.17)+lines([[put(.04,4.25),put(.96,4.25)]],tone('#c08a78'),.18)+panes([[put(.14,0),put(.14,3.2),[...polar(stall(i)+.14*each,inner-1.15,3.2)],[...polar(stall(i)+.14*each,inner-1.15,0)]]],tone('#3a4a45'))}).join('');
  // Brick posts between the doors, higher than the wall.
  art+=form(Array.from({length:6},(_,i)=>{const a=stall(i),p=(u,r)=>{const [x,y]=point(a,r);return [x-u*Math.sin(a),y+u*Math.cos(a)]};return prism([p(-.35,inner-.35),p(.35,inner-.35),p(.35,inner+.5),p(-.35,inner+.5)],0,5.3,brick,'#cbb7a6')}).flat());
  art+=form([1,3].flatMap(i=>{const [x,y]=point(stall(i+.5),12);return ring(x,y,[.4,.4],tall,[.4,.4],tall+1.3,'#5b6467',{n:8}).concat([disc(x,y,.55,.55,tall+1.3,'#3d4448',8)])}));
  art+=lines([9.9,12.6].map(q=>Array.from({length:6},(_,i)=>polar(stall(i),q,tall+.03))),tone('#6a6866'),.16);
  // Tracks fan out from the turntable.
  const fan=a=>[-.055,.055].map(d=>[polar(a+d,4.7),polar(a+d*.56,8.5)]);
  art+=rails([...Array.from({length:5},(_,i)=>fan(stall(i+.5))).flat(),...[[-.5,0],[.5,0]].map(([d])=>[[tx-4.2,ty+2.4+d,.04],[tx-7,ty+4.2+d,.04],[tx-10.4,ty+8+d*.8,.04],[tx-13.6,ty+9+d*.8,.04]])],tone,.13);
  // The turntable: a pit in a ring of concrete, and its bridge.
  const turn=.36,bridge=frame(tx,ty,turn);
  art+=paint(oval(tx,ty,4.9,4.9,.04,32),tone('#c9c2b4'))+paint(oval(tx,ty,4.55,4.55,.05,32),tone('#5b5750'))+line(oval(tx,ty,4.72,4.72,.06,32).concat([oval(tx,ty,4.72,4.72,.06,32)[0]]),tone('#d3a53a'),.16)+form(block(bridge,-4.5,1.15,9,2.3,.05,.45,'#2f3639','#4a4038'))+rails([-.45,.45].map(o=>[bridge(-4.4,o,.55),bridge(4.4,o,.55)]),tone,.12)+lines([[bridge(-4.4,-1.1,1.3),bridge(4.4,-1.1,1.3)],...Array.from({length:7},(_,i)=>[bridge(-4.4+i*1.466,-1.1,.5),bridge(-4.4+i*1.466,-1.1,1.3)])],tone('#22292c'),.12);
  art+=steam((a,o,z=0)=>bridge(a-2.6,o,z+.5),.62,kit,'#3c6b50','#3d4448')+lines([[bridge(-4.4,1.1,1.3),bridge(4.4,1.1,1.3)],...Array.from({length:7},(_,i)=>[bridge(-4.4+i*1.466,1.1,.5),bridge(-4.4+i*1.466,1.1,1.3)])],tone('#22292c'),.13);
  // The depot: a wide roof on brackets, and its name over the door.
  const d=frame(2.4,20.4),put=onWall(d,.02),dw=10.4,dd=10;
  art+=panes([[[12.8,10.4,.03],[14.8,9.6,.03],[14.8,19.6,.03],[12.8,20.4,.03]]],shadow)+form(block(d,-.06,.06,dw+.12,dd+.12,0,.85,brown))+form(block(d,0,0,dw,dd,.85,3.65,yellow));
  art+=panes([patch(put,.9,1.1,2.5,1.75),patch(put,7,1.1,2.5,1.75)],glass)+paint(patch(put,4.1,.1,2.2,2.75),tone(brown,.95))+panes([patch(onWall(d,.04),4.4,1.3,.7,1),patch(onWall(d,.04),5.3,1.3,.7,1)],glass)+lines([[.9,2.5],[7,2.5],[4.1,2.2]].map(([a,w])=>[put(a-.15,3),put(a+w/2,3.28),put(a+w+.15,3)]).concat([[.9,2.5],[7,2.5]].flatMap(([a,w])=>[[put(a,1.85),put(a+w,1.85)],[put(a+w/2,1.1),put(a+w/2,2.85)]])),tone(brown),.24);
  const wall=(a,z)=>d(dw+.03,-a,z);
  art+=panes([1.2,4.1,7].map(a=>patch(wall,a,1.2,1.8,1.7)),glass)+lines([1.2,4.1,7].flatMap(a=>[[wall(a-.12,3.05),wall(a+.9,3.25),wall(a+1.92,3.05)],[wall(a+.9,1.2),wall(a+.9,2.9)]]),tone(brown,.75),.2);
  const roofTop=7.7,eave=4.4,over=1.2,out=1.1;
  art+=lines([.1,3.6,6.8,10.3].map(a=>[d(a,.03,3.2),d(a,out-.2,4.4)]),tone(brown),.24)+form(pitched(d,-over,out,dw+2*over,dd+out+.6,eave,roofTop-eave,'#8b8d8b',yellow,{across:true}));
  const mid=dw/2,slope=(k,s)=>[[mid+s*(mid+over)*k,out,roofTop-(roofTop-eave)*k+.03],[mid+s*(mid+over)*k,-dd-.6,roofTop-(roofTop-eave)*k+.03]].map(p=>d(...p)),gable=onWall(d,out+.02);
  art+=lines([.25,.5,.75].flatMap(k=>[slope(k,1),slope(k,-1)]),tone('#777a79'),.14)+line(slope(0,1),tone('#9da09e'),.24)+form(prism([[9.4,13],[10.2,13],[10.2,13.8],[9.4,13.8]],6,1.7,brick,'#5b4038'));
  art+=paint([gable(-over,eave),gable(mid,roofTop),gable(dw+over,eave),...Array.from({length:9},(_,i)=>{const t=Math.PI*i/8;return gable(mid+(mid+.5)*Math.cos(t),eave-.25+.75*Math.sin(t))})],tone(yellow,.92))+line([gable(-over,eave),gable(mid,roofTop),gable(dw+over,eave)],tone(brown),.42)+lines([[gable(mid-2.1,roofTop-1.18),gable(mid+2.1,roofTop-1.18)],[gable(mid,roofTop),gable(mid,roofTop-1.18)],[gable(mid,roofTop-1.18),gable(mid+1,roofTop-.6)],[gable(mid,roofTop-1.18),gable(mid-1,roofTop-.6)]],tone(brown),.2);
  art+=paint(patch(onWall(d,out+.05),mid-3.5,5.2,7,.98),on('#f5f2e8'))+word('RAILROAD MUSEUM',(u,v)=>d(mid-3.2+u*.292,out+.08,5.42+v*.27),on('#2b3135'),.15);
  // A bench and flower tubs on the platform.
  art+=form([...prism([[4.2,22.4],[6.8,22.4],[6.8,23],[4.2,23]],0,.5,'#b58a56'),...prism([[4.2,22.3],[6.8,22.3],[6.8,22.45],[4.2,22.45]],.5,.6,'#b58a56')])+[[9.6,22.8],[12.6,22.6]].map(([a,b])=>form([...ring(a,b,[.5,.5],0,[.6,.6],.7,'#8f4a48',{n:10}),disc(a,b,.6,.6,.7,'#5f8a4c',10)])+lines([[-.2,0],[.2,.1],[0,-.25]].map(([u,v])=>[[a+u,b+v,.85],[a+u+.01,b+v,.85]]),tone('#d98f3f'),.36)).join('');
  // The platform's train: engine, tender and a red caboose.
  const ty2=26.4;
  art+=rails([ty2-.6,ty2+.6].map(b=>[[.1,b,.04],[39.9,b,.04]]),tone,.15);
  const c=frame(12.2,ty2);
  art+=panes([[c(-8,-1),c(-1.8,-1),c(-.8,-1.8),c(-7,-1.8)]],shadow)+wheels(c,[-7,-5.9,-3.2,-2.1],.42,tone,'#6f787c')+form([...block(c,-8,1,6.4,2,.95,.25,'#2b3135'),...block(c,-7.3,1,5,2,1.2,2.2,'#a23a33'),...block(c,-8,1.2,6.4,2.4,3.4,.22,'#5c3a34'),...block(c,-5.8,.8,2,1.6,3.6,1,'#a23a33','#5c3a34')])+panes([[-6.7,1],[-4.9,1],[-3.6,1]].map(([a,w])=>patch(onWall(c,1.03),a,2.1,w*.8,.85)).concat([patch(onWall(c,.83),-5.4,3.85,.5,.5),patch(onWall(c,.83),-4.6,3.85,.5,.5)]),glow?'#ffd98a':tone('#3f4a4e'))+line([c(-7.2,1.03,1.65),c(-2.4,1.03,1.65)],tone('#d9b45c'),.12);
  art+=steam((a,o,z=0)=>[14.4+a,ty2+o,z],1,kit,'#454e53','#a9b1b2');
  // The Galloping Goose, half bus and half train.
  const s=frame(28.4,ty2);
  art+=panes([[s(.4,-1),s(8.6,-1),s(9.4,-1.7),s(1.4,-1.7)]],shadow)+wheels(s,[1.2,2.2,5.4,6.4,8.2],.4,tone,'#6f787c')+form([...block(s,.4,1,4.6,2,.95,2.5,'#b9c1c2','#cfd6d6'),...block(s,5,1,2.2,2,.95,2.2,'#c6cdcd','#dbe0df'),...block(s,7.2,.7,1.5,1.4,.95,1.1,'#b9c1c2','#cfd6d6')])+panes([patch(onWall(s,1.03),5.3,2,1.5,.9)],glass)+line([s(.6,1.03,1.5),s(7,1.03,1.5)],tone('#a5473c'),.16)+panes([[[1.2,2.3],[1.9,2.36],[2.35,3],[2.7,2.42],[3.4,2.62],[3.85,2.62],[3.9,2.46],[3.35,2.34],[2.75,2.02],[1.9,1.98]].map(([a,z])=>s(a,1.04,z))],tone('#31536b'))+form([[[s(7.22,.75,2.1),s(7.22,-.75,2.1),s(7.22,-.75,2.95),s(7.22,.75,2.95)],glow?'!#ffdc7a':'#58717b',[1,0,0]]])+(glow?line([s(8.72,.4,1.6),s(8.73,.4,1.6)],'#fff6d0',.4):'');
  return art+grove([[2.4,29.4,.55],[26.8,29.7,.6],[38.4,29.4,.6]],tone)}}
};
});
