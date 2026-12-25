// The places of Denver.
addSights(({solid,onTop,onFront,onSide,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,arch,flatly,grove,pines,gable,word,beasts,spotlight})=>({
 // Empower Field: navy seats under a steel ring that rises along the far side
 // and dips at the ends, silver walls and the sponsor's blue roofs.
 mile:{lot:[38,33],ground:'#7b7872',scale:1.5,flood:true,beams:[[3.7,9.8,7],[34.3,9.8,7]],draw({form,tone,tint,glow,tree,lit}){
  const x=19,y=14.6,navy=['#22355f','#1d2e54'],steel='#dfe6e8',pi=Math.PI,n=40,on=(hex,by)=>glow?hex:tone(hex,by);
  const rim=a=>4.5+4.6*Math.max(0,-Math.sin(a))**1.25+Math.max(0,Math.sin(a))**2,spot=(a,rx,ry,z)=>[x+rx*Math.cos(a),y+ry*Math.sin(a),z];
  // Like ring, with a height that can change on the way round.
  const wave=([ax,ay],za,[bx,by],zb,color,{from=0,to=2*pi,inside=false}={})=>{
   const h=(z,a)=>typeof z==='function'?z(a):z,m=Math.max(2,Math.round(n*(to-from)/2/pi)),s=inside?-1:1;
   return Array.from({length:m},(_,i)=>{const a=from+(to-from)*i/m,b=from+(to-from)*(i+1)/m,c=(a+b)/2;
    return [[spot(a,ax,ay,h(za,a)),spot(b,ax,ay,h(za,b)),spot(b,bx,by,h(zb,b)),spot(a,bx,by,h(zb,a))],typeof color==='function'?color(i):color,za===zb?up:[Math.cos(c)*s,Math.sin(c)*s,.01]]})};
  const round=(rx,ry,z,from,to,m=24)=>Array.from({length:m+1},(_,i)=>{const a=from+(to-from)*i/m;return spot(a,rx,ry,typeof z==='function'?z(a):z)});
  const seats=i=>navy[i%2];
  // Lawns and trees on the plaza.
  let art=form([[[[1,24,.02],[8.4,31,.02],[1,31.6,.02]],'#3f7d48',up],[[[27.6,31.6,.02],[36.6,25.4,.02],[36.8,31.6,.02]],'#3f7d48',up],[[[1,1.4,.02],[7,1.4,.02],[1,7,.02]],'#3f7d48',up]])+tree(2.6,3,.9)+tree(35.6,3.4,.9);
  // The video board stands behind the far seats, with the white horse on top.
  const bx=x-13.6,by=y-11.6,horse=[[-.5,0],[-.75,.9],[-.45,1.5],[-.85,2.3],[-.6,3],[.2,3.9],[.35,4.7],[.75,5.3],[.95,5.05],[1.75,4.6],[1.65,4.25],[1.05,4.35],[1.1,3.6],[1.9,3.75],[2.1,3.1],[1.85,3.1],[1.65,3.45],[1.15,3.1],[1.75,2.85],[1.7,2.2],[1.45,2.25],[1.4,2.6],[.7,2.4],[.25,1.7],[.35,.9],[.05,0],[-.2,0],[0,.9],[-.15,1.4],[-.35,.9],[-.15,0]];
  for(const k of [.6,6])art+=line([[bx+k,by,0],[bx+k,by,10]],tone('#93a0a5'),.45);
  art+=onFront(bx-.4,9.2,7.4,3.7,by+.1,tone('#141c22'))+onFront(bx,9.6,6.6,2.9,by+.12,on(lit?'#5fb4ff':'#2f62a8'))+onFront(bx,9.6,1.8,2.9,by+.13,on(tint))+
   paint([...horse,[-.75,1.6],[-1.3,.9],[-1.35,1.9],[-.85,2.3]].slice(0,31).map(([u,v])=>[bx+2.6+u*.8,by+.1,12.8+v*.8]),on('#ffffff'));
  art+=form([disc(x+2.2,y-1.4,16,12.6,.01,'!'+shadow),disc(x,y,10.6,7.4,.2,'#2c6b3b')]);
  // The field, ten yards to a stripe.
  for(let i=0;i<12;i++)art+=onTop(x-8.4+i*1.4,y-4.2,1.4,8.4,.25,i===0||i===11?on('#22355f'):tone(i%2?'#3f9150':'#4aa35c',glow?1.35:1));
  art+=lines(Array.from({length:11},(_,i)=>[[x-7+i*1.4,y-4.2,.27],[x-7+i*1.4,y+4.2,.27]]),on('#ffffff'),.12);
  art+=line([[x-8.4,y-4.2,.27],[x+8.4,y-4.2,.27],[x+8.4,y+4.2,.27],[x-8.4,y+4.2,.27],[x-8.4,y-4.2,.27]],on('#ffffff'),.2);
  // Three decks, with the club levels as bright bands between them.
  art+=form([...wave([10.4,7.2],.2,[10.5,7.3],1,'#e2432f',{inside:true}),...wave([10.5,7.3],1,[12.3,9],2.6,seats,{inside:true}),...wave([12.3,9],2.6,[12.4,9.1],3.1,glow?'!#ffe9a8':'#c9d2d5',{inside:true}),
   ...wave([12.4,9.1],3.1,[13.8,10.4],a=>Math.min(4.3,rim(a)-.6),seats,{inside:true}),...wave([13.8,10.4],a=>Math.min(4.3,rim(a)-.6),[13.9,10.5],a=>Math.min(4.8,rim(a)-.3),glow?'!#ffe9a8':'#c9d2d5',{inside:true}),
   ...wave([13.9,10.5],a=>Math.min(4.8,rim(a)-.3),[16,12.5],rim,seats,{inside:true})]);
  // Aisles up the far stands.
  art+=lines(Array.from({length:17},(_,i)=>pi*(1.04+i*.0575)).flatMap(a=>[[spot(a,13.9,10.5,Math.min(4.8,rim(a)-.3)),spot(a,16,12.5,rim(a))],[spot(a,10.5,7.3,1),spot(a,12.3,9,2.6)]]),tone('#8fa0bd'),.12);
  // The ring of steel: two rails and the struts between them.
  const truss=(from,to,m)=>lines(Array.from({length:m+1},(_,i)=>from+(to-from)*i/m).map(a=>[spot(a,16,12.5,rim(a)),spot(a,16.5,13,rim(a)+1.1)]),tone(steel,.85),.2)+
   line(round(16.1,12.6,rim,from,to),tone(steel),.42)+line(round(16.5,13,a=>rim(a)+1.1,from,to),tone('#f4f7f7'),.36);
  art+=truss(pi*.93,pi*1.84,26);
  if(glow)for(let i=0;i<13;i++){const a=pi*(1.12+i*.0633);art+=line([spot(a,16.5,13,rim(a)+1.2),spot(a+.05,16.5,13,rim(a+.05)+1.2)],'#fffbe0',.75)}
  // The near side from outside: seats' underside, glass, then silver louvers.
  const face={from:-pi*.18,to:pi*.84},foot=a=>rim(a)-1.5;
  art+=form([...wave([15.2,11.8],0,[15.2,11.8],foot,i=>i%3?(glow?'!#e9c46a':'#4a6b78'):'#aab6b9',face),...wave([15.2,11.8],foot,[16,12.5],rim,'#b9c4c8',face)]);
  art+=lines(Array.from({length:26},(_,i)=>face.from+(face.to-face.from)*(i+.5)/26).map(a=>[spot(a,15.9,12.4,2.4),spot(a,16,12.5,rim(a)-.1)]),tone('#eef2f2',.9),.2);
  art+=form([...wave([15.3,11.9],2.7,[17,13.5],2.7,'#9aa5a8',face),...wave([17,13.5],0,[17,13.5],2.7,'#c6cfd1',face)]);
  for(let i=0;i<5;i++)art+=line(round(17,13.5,.35+i*.5,-pi*.17,pi*.82,30),tone('#7f8b90'),.13);
  art+=truss(-pi*.18,pi*.93,27);
  // Two blue roofs carry the name.
  const roof=(from,to)=>form([...wave([14.9,11.5],4.1,[17.7,14.2],3.8,'#2458a8',{from,to}).map(([p,c])=>[p,c,up]),...wave([17.7,14.2],2.9,[17.7,14.2],3.8,'#1b4488',{from,to}),...wave([17.6,14.1],0,[17.6,14.1],2.9,i=>i%2?'#d3dbdc':'#bcc7ca',{from,to})]);
  const letters={E:[[[1,0],[0,0],[0,2],[1,2]],[[0,1],[.8,1]]],M:[[[0,2],[0,0],[.6,1],[1.2,0],[1.2,2]]],P:[[[0,2],[0,0],[1,0],[1,1],[0,1]]],O:[[[0,0],[1,0],[1,2],[0,2],[0,0]]],W:[[[0,0],[.3,2],[.65,.7],[1,2],[1.3,0]]],R:[[[0,2],[0,0],[1,0],[1,1],[0,1]],[[.4,1],[1,2]]]};
  // Written along the curve, so left on the wall is a larger angle.
  const word=(from,to)=>{let u=2.7,s='';const span=13.2,put=(u,v)=>{const a=from+(to-from)*u/span;return spot(a,16.95-v*.62,13.45-v*.62,3.95+v*.06)};
   for(const [k,c] of [[0,1.5],[1,1.9],[2,1.5]])s+=line([put(.5+k*.15,.3+k*.65),put(c+.2,.55+k*.65)],on('#f04a45'),.36);
   for(const ch of 'EMPOWER'){s+=lines(letters[ch].map(stroke=>stroke.map(([a,b])=>put(u+a,2-b))),on('#ffffff'),.27);u+=ch==='M'||ch==='W'?1.75:1.45}
   return s};
  art+=roof(pi*.6,pi*.86)+word(pi*.85,pi*.61)+roof(pi*.14,pi*.41)+word(pi*.4,pi*.15);
  return art+tree(12.4,30.8,.8)+tree(17,31.6,.8)+tree(21.6,31.4,.8)}},
 // Coors Field from the home plate corner: brick and the clock in front, steel
 // stands around the field, the mountain board and the Rockpile past the outfield.
 ballpark:{lot:[43.6,40.4],ground:'#6d6863',scale:1.45,flood:true,beams:[[18.1,1,13.6],[26.4,1,13.6]],draw({form,tone,tint,glow,lit,tree,pine,box}){
  const pi=Math.PI,on=(hex,by)=>glow?hex:tone(hex,by),steel='#2c564c',steelDark='#1f423a',roof='#a3b2b9',brick='#a4563f',brickDark='#8f4835',tan='#dcc6a4',stone='#a58474',seat=['#23614c','#1f5844'],aisle='#cfc7b4';
  const window=glow?'#ffd98a':lit?tone('#3d5560'):tone('#4c86a6');
  // The stands, from left field around home plate to right field.
  const inner=[[11.4,26.9],[17.1,28],[26.6,29.2],[30.2,28.5],[31.9,25.4],[30.9,14.4],[29.6,9.4],[28.2,7.9],[16.9,7.7]],outer=[[10.2,33],[16,34.2],[26.2,35],[33.6,33.4],[38,26.6],[38.4,14.6],[38.2,6.8],[33,1.4],[16.6,1.4]];
  const mix=(a,b,t)=>a+(b-a)*t,rises=u=>.82+.3*Math.max(0,Math.min(1,(u-4)/2));
  const spot=(u,r,z)=>{const i=Math.min(7,Math.floor(u)),t=u-i,p=[0,1].map(k=>mix(mix(inner[i][k],inner[i+1][k],t),mix(outer[i][k],outer[i+1][k],t),r));return [...p,z*rises(u)]};
  const out=u=>{const a=spot(u,0,0),b=spot(u,1,0),d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/d,(b[1]-a[1])/d,0]};
  const cuts=[5,8,4,4,9,5,3,9],stops=(from,to)=>{const list=[];for(let i=from;i<to;i++)for(let j=0;j<cuts[i];j++)list.push(i+j/cuts[i]);return [...list,to]};
  const band=(from,to,r0,z0,r1,z1,color,wall=0,n=1)=>Array.from({length:(to-from)*n},(_,i)=>{const a=from+i/n,b=a+1/n;return [[spot(a,r0,z0),spot(b,r0,z0),spot(b,r1,z1),spot(a,r1,z1)],typeof color==='function'?color(i):color,wall?out((a+b)/2).map(v=>v*wall):up]});
  const along=(from,to,r,z)=>Array.from({length:to-from+1},(_,i)=>spot(from+i,r,z)),steps=(from,to,r0,z0,r1,z1)=>lines(stops(from,to).slice(1,-1).map(u=>[spot(u,r0,z0),spot(u,r1,z1)]),tone(aisle),.13);
  // Three decks under a narrow roof, with a purple row a mile above the sea.
  const stand=(from,to)=>form([...band(from,to,0,0,0,.7,'#1f4a3b',-1),...band(from,to,0,.7,.45,2.4,seat[0])])+steps(from,to,0,.72,.45,2.42)+
   form([...band(from,to,.45,2.4,.45,3.1,'#26302f',-1),...band(from,to,.38,2.9,.38,3.25,steelDark,-1),...band(from,to,.38,3.25,.56,4,seat[0])])+steps(from,to,.38,3.27,.56,4.02)+
   form([...band(from,to,.56,4,.56,4.5,'#26302f',-1),...band(from,to,.5,4.35,.5,4.75,steel,-1),...band(from,to,.5,4.75,.97,6.9,seat[0])])+steps(from,to,.5,4.77,.97,6.92)+line(along(from,to,.86,6.42),on(tint),.26);
  const canopy=(from,to)=>form(band(from,to,.8,7.25,.8,7.55,steelDark,-1))+paint([...along(from,to,.8,7.55),...along(from,to,1.06,7.35).reverse()],tone(roof,.98),'stroke="'+tone(roof,.98)+'" stroke-width=".12" stroke-linejoin="round" ');
  // A row of lamps on lattice legs.
  const lamps=(x,y,X,Y,z0,z1,front)=>{const at=(t,z)=>[mix(x,X,t),mix(y,Y,t),z],legs=[0,.33,.67,1];let s='';
   for(const t of legs){const e=.028;s+=lines([[at(t-e,z0),at(t-e,z1)],[at(t+e,z0),at(t+e,z1)]],tone(steel),.17)+line(Array.from({length:9},(_,i)=>at(t+(i%2?e:-e),mix(z0,z1,i/8))),tone(steel),.1)}
   s+=paint([at(-.03,z1),at(1.03,z1),at(1.03,z1+1.5),at(-.03,z1+1.5)],tone(steelDark,1.05));
   for(let r=0;r<2;r++)for(let i=0;i<14;i++){const a=(i+.12)/14,b=(i+.8)/14,z=z1+.18+r*.66;s+=paint([at(a,z),at(b,z),at(b,z+.5),at(a,z+.5)],front?glow?'#fffbe0':tone('#e6ecee'):tone('#48655d'))}
   return s};
  // Grass and gardens around the lot.
  let art=form([[[[27.6,39.8,.02],[43,39.8,.02],[43,25,.02],[40.4,25,.02],[31,37.6,.02],[27.6,37.6,.02]],'#8a6555',up],[[[.8,29,.02],[7.6,29,.02],[7.6,39.6,.02],[.8,39.6,.02]],'#4a8a50',up]]);
  // Right field: its lights stand behind the seats.
  art+=lamps(17,1,27.5,1,4,12.6,true);
  // The field: a track of red clay around checkered grass.
  const field=[[30.1,28.1],[26.8,28.8],[17.1,27.5],[11.1,26.4],[10.8,14.1],[16.8,8.1],[28.6,8.3],[30.5,14.4],[31.5,25.4]],mid=[21.6,19],lawn=field.map(p=>p.map((v,k)=>mix(mid[k],v,.925)));
  const cut=(points,k,at,side)=>points.flatMap((p,i)=>{const q=points[(i+1)%points.length],a=(p[k]-at)*side>=0,b=(q[k]-at)*side>=0,t=(at-p[k])/(q[k]-p[k]);return [...(a?[p]:[]),...(a!==b?[[mix(p[0],q[0],t),mix(p[1],q[1],t)]]:[])]});
  const flat=(points,z,fill)=>paint(points.map(([x,y])=>[x,y,z]),fill),turf=glow?1.32:1;
  art+=flat(field,.05,tone('#9a5743',glow?1.2:1))+flat(lawn,.08,tone('#3d8a4b',turf));
  for(let x=11,i=0;x<32;x+=2.3,i++)for(let y=8,j=0;y<29;y+=2.3,j++)if((i+j)%2){const p=cut(cut(cut(cut(lawn,0,x,1),0,x+2.3,-1),1,y,1),1,y+2.3,-1);if(p.length>2)art+=flat(p,.09,tone('#4c9c56',turf))}
  const [hx,hy]=[28,26],clay=tone('#cf966c',glow?1.2:1),chalk=on('#ffffff');
  art+=flat([[hx+.35,hy+.35],...Array.from({length:13},(_,i)=>{const a=pi*(.826+.848*i/12);return [hx-2.1+4.72*Math.cos(a),hy-2.1+4.72*Math.sin(a)]})],.1,clay)+flat([[hx-1.1,hy-1.1],[hx-4,hy-1.1],[hx-4,hy-4],[hx-1.1,hy-4]].map(([x,y])=>[x+.35,y+.35]),.12,tone('#4c9c56',turf));
  for(const [a,r] of [[2.1,.5],[0,1.25]])art+=flat(Array.from({length:14},(_,i)=>[hx-a+r*Math.cos(pi*i/7),hy-a+r*Math.sin(pi*i/7)]),.13,clay);
  art+=lines([[[hx,hy,.15],[11.4,hy-.1,.15]],[[hx,hy,.15],[hx+.1,8.7,.15]]],chalk,.15);
  for(const [a,b] of [[0,0],[0,-4.4],[-4.4,-4.4],[-4.4,0]])art+=onTop(hx+a-.24,hy+b-.24,.48,.48,.16,chalk);
  // Right field, seen from the plate: decks, brick rooftop rooms and the roof.
  art+=stand(5,8);
  const deck=(x,w,h,c)=>box(x,2.4,w,1.5,h,c,'#c9cfd2',6.2)+onFront(x+.25,6.5,w-.5,h-.65,3.92,window);
  art+=box(16.6,2.2,9.8,2.6,.9,steel,'#b9a88c',5.3)+deck(17,2.6,1.7,brick)+deck(20.4,2.2,2,steel)+deck(23.4,2.6,1.7,brick)+canopy(6,8);
  // Past center field: the Rockpile between two steel towers.
  const tower=(x,y)=>{const z=6.6;return lines([[[x,y+2.2,0],[x,y+2.2,z]],[[x+2.2,y+2.2,0],[x+2.2,y+2.2,z]],[[x+2.2,y,0],[x+2.2,y,z]],[[x,y+2.2,2.2],[x+2.2,y+2.2,2.2],[x+2.2,y,2.2]],[[x,y+2.2,4.4],[x+2.2,y+2.2,4.4],[x+2.2,y,4.4]],[[x,y+2.2,2.2],[x+2.2,y+2.2,4.4],[x+2.2,y,2.2]],[[x,y+2.2,4.4],[x+2.2,y+2.2,6.6],[x+2.2,y,4.4]]],tone(steel),.24)+box(x-.3,y-.3,2.8,2.8,.35,steelDark,roof,z)};
  const rock=(a,b,z)=>{const c=[8.3,6.3],w=3.6+1.1*b,bow=b*(1-a*a)*1.1;return [c[0]+a*w*.707+(1-2*b)*1.5-bow*.707,c[1]-a*w*.707+(1-2*b)*1.5-bow*.707,z]};
  art+=tower(9.6,.7)+tower(1.6,7.4);
  const seats=Array.from({length:8},(_,i)=>{const a=-1+i/4,b=a+.25;return [[rock(a,0,2.9),rock(b,0,2.9),rock(b,1,5.9),rock(a,1,5.9)],seat[i%2],up]});
  art+=lines([-1,-.6,-.2,.2,.6,1].map(a=>[rock(a,1,5.9),rock(a,1,7.7)]),tone('#dfe6e4'),.13)+[-1,-.6,-.2,.2,.6,1].map((a,i)=>{const [x,y]=rock(a,1,0);return paint([[x,y,7.7],[x+.95,y-.5,7.55],[x+.95,y-.5,7.05],[x,y,7.1]],on(i%2?'#ffffff':tint))}).join('');
  art+=form([[[rock(-1,0,0),rock(1,0,0),rock(1,0,2.9),rock(-1,0,2.9)],'#303b3a',[1,1,0]],[[rock(-1,-.02,2.1),rock(1,-.02,2.1),rock(1,-.02,2.9),rock(-1,-.02,2.9)],steel,[1,1,0]],...seats])+line([rock(-.96,-.04,2.45),rock(.96,-.04,2.45)],on('#c23a44'),.3)+lines([-.98,-.5,0,.5,.98].map(a=>[rock(a,-.03,0),rock(a,-.03,2.1)]),tone(steel),.22)+lines([-.75,-.25,.25,.75].map(a=>[rock(a,0,2.95),rock(a,1,5.95)]),tone(aisle),.14);
  // The hedge, pines and fountains below it.
  art+=form([[[[10.3,12.6,0],[15.2,7.7,0],[15.2,7.7,2.1],[10.3,12.6,2.1]],'#2a6042',[1,1,0]],[[[10.3,12.6,2.1],[15.2,7.7,2.1],[14.6,7.1,2.1],[9.7,12,2.1]],'#3f8a55',up]]);
  const stones=(x,y,s)=>form([...ring(x,y,[.9*s,.7*s],.05,[.5*s,.4*s],.8*s,'#b09a86',{n:6}),disc(x,y,.5*s,.4*s,.8*s,'#c9b8a4',6)]);
  art+=pine(12.6,10.9,.5)+stones(13.4,10.7,.9)+pine(14.6,9,.55)+stones(12,12,.8);
  for(const [x,y] of [[13.3,10.5],[12.1,11.9]])art+=lines([-1,-.45,.45,1].map(k=>[[0,.6],[.12,1.5],[.3,1.85],[.5,1.6],[.6,.8]].map(([a,z])=>[x+a*k*.8,y-a*k*.8,z+(1-Math.abs(k))*.5])),on('#d6f1f7'),.1);
  // Left field: the board shaped like the mountains, with its own lights.
  const bx=4.2,face=(y,z)=>[bx,y,z],peak=[[21.4,3.2],[21.4,7.7],[20.6,8.2],[19.8,7.9],[18.8,8.8],[18,8.5],[16.6,10],[15.9,10.7],[15.2,9.9],[14.4,10.1],[13.4,8.8],[12.6,9],[11.6,7.8],[11,7.9],[11,3.2]];
  for(const y of [21.9,18.6,13.4,10.6])art+=lines([[face(y,0),face(y,8)]],tone(steel),.42);
  for(const y of [18.2,13.8])art+=line([face(y,8),face(y,14.6)],tone(steel),.34);
  art+=line([face(18.2,8.6),face(13.8,10.6),face(18.2,12),face(13.8,14)],tone(steel),.14)+onSide(13.5,12.6,5,2.2,bx+.05,tone(steelDark));
  for(let r=0;r<3;r++)for(let i=0;i<8;i++)art+=onSide(13.66+i*.6,12.75+r*.68,.46,.5,bx+.1,glow?'#fffbe0':tone('#dfe6e4'));
  art+=paint(peak.map(([y,z])=>[bx+.1,(y-16.2)*1.05+16.2,z+(z>4?.25:-.2)]),tone('#6c5a9e',.8))+paint(peak.map(p=>[bx+.16,...p]),lit?'#1c1636':tone('#20242c'));
  art+=paint([[20.6,3.8],[20.6,6.6],[18.6,7.7],[17.4,6.9],[15.9,9],[14.3,7],[13.2,7.6],[11.8,6.4],[11.8,3.8]].map(p=>[bx+.2,...p]),on('#6b47b8',.9))+paint([[17.1,7.3],[15.9,9],[14.8,7.6],[15.4,7.3],[15.9,7.8],[16.5,7.2]].map(p=>[bx+.22,...p]),on('#ffffff',.9));
  art+=word('ROCKIES',(a,b)=>[bx+.24,20.15-a*.75,4.5+b*.75],on('#ffffff',.95),.26);
  for(const [y,c] of [[22.4,'#b5303c'],[8.6,'#2f8a55']])art+=onSide(y,3.4,2,1.5,bx+.1,on(c,.85))+onSide(y,5.1,2,1.5,bx+.1,on('#e8edee',.8));
  // The seats below it.
  const bleacher=(i,r)=>[mix(10.8,5.8,r),12.9+i*1.5,mix(1,2.7,r)];
  art+=form([[[[10.85,12.7,0],[10.85,26.4,0],[10.85,26.4,1],[10.85,12.7,1]],'#1f4a3b',[1,0,0]],...Array.from({length:9},(_,i)=>[[bleacher(i,0),bleacher(i+1,0),bleacher(i+1,1),bleacher(i,1)],seat[i%2],up])])+lines(Array.from({length:8},(_,i)=>[bleacher(i+1,.02),bleacher(i+1,1)]),tone(aisle),.13);
  // The low wall in center and right, the scores and the foul poles.
  art+=form([[[[10.8,14.1,0],[16.8,8.1,0],[16.8,8.1,.9],[10.8,14.1,.9]],'#1f4a3b',[1,1,0]],[[[16.8,8.1,0],[28.6,8.3,0],[28.6,8.3,1.35],[16.8,8.1,1.35]],'#1f4a3b',[0,1,0]]])+onFront(21.4,.35,6,.75,8.32,on(lit?'#d8433a':'#b5303c'));
  for(let i=0;i<9;i++)art+=onFront(21.65+i*.63,.5,.4,.42,8.35,on('#f4e9c8'));
  for(const [x,y] of [[28.2,8.4],[11.2,26]])art+=line([[x,y,0],[x,y,4.6]],on('#ffd23d'),.24);
  // First base side, then home plate and third, seen from behind.
  const back=(from,to)=>form(band(from,to,1,2.4,1,6.95,i=>i%2?'#cdbb9f':steel,1,4))+line(Array.from({length:8*(to-from)+1},(_,i)=>spot(from+i/8,1.02,i%2?4.6:6.8)),tone(steelDark),.16)+line(along(from,to,1.02,4.6),tone(steelDark),.22);
  art+=stand(3,5)+back(4,6)+canopy(3,6)+lamps(38,24,38.3,14.4,6.4,10.4,false);
  art+=back(0,4)+canopy(0,3)+lamps(12.4,33.2,21.6,34.2,6,9.9,false);
  // Brick along both streets: piers, tall windows and purple banners.
  const street=(x,w,h)=>{let s=box(x,34.9,w,2.3,h,brick,'#8e9498');s+=onFront(x,0,w,.5,37.22,tone(stone,.9))+onFront(x,1.3,w,.2,37.22,tone(tan,.92))+onFront(x,h-.28,w,.28,37.22,tone(tan,.95));
   const n=Math.round(w/1.9);for(let i=0;i<n;i++){const a=x+(i+.5)*w/n;s+=onFront(a-.6,0,1.2,1.15,37.23,glow?'#ffcf7a':tone('#262b2e'))+onFront(a-.62,1.62,.55,1.35,37.23,window)+onFront(a+.07,1.62,.55,1.35,37.23,window)+(i?onFront(a-w/n/2-.17,1.55,.34,1.5,37.26,on(i%2?tint:'#f0f0f4',.95)):'')}
   return s};
  const lantern=(x,y,w,d,h)=>box(x,y,w,d,h,brickDark,brick)+onFront(x,1.3,w,.2,y+d+.02,tone(tan,.92))+onSide(y,1.3,d,.2,x+w+.02,tone(tan,.68))+box(x+.15,y+.15,w-.3,d-.3,.8,glow?'#ffe3a0':'#9fb0b8',roof,h);
  const side=(y,d,h)=>{let s=box(38.1,y,2.3,d,h,brick,'#8e9498');s+=onSide(y,0,d,.5,40.42,tone(stone,.66))+onSide(y,1.3,d,.2,40.42,tone(tan,.7))+onSide(y,h-.28,d,.28,40.42,tone(tan,.72));
   const n=Math.round(d/1.9);for(let i=0;i<n;i++){const a=y+(i+.5)*d/n;s+=onSide(a-.6,0,1.2,1.15,40.43,glow?'#e8b765':tone('#1d2224'))+onSide(a-.62,1.62,.55,1.35,40.43,glow?'#e6bd70':tone('#3a6a86'))+onSide(a+.07,1.62,.55,1.35,40.43,glow?'#e6bd70':tone('#3a6a86'))}return s};
  art+=lantern(37.9,4.4,2.9,2.9,4.6)+side(7.3,7.4,3.4);
  // The first base gate under its round roof.
  const arch=Array.from({length:9},(_,i)=>[17+1.9*Math.cos(pi*i/8),4.4+1.5*Math.sin(pi*i/8)]);
  art+=box(37.4,14.7,4,4.6,4.4,brick)+form([...arch.slice(1).map(([y,z],i)=>[[[37.4,...arch[i]],[41.4,...arch[i]],[41.4,y,z],[37.4,y,z]],roof,[0,(arch[i][0]+y)/2-17,.4+(z-4.4)]]),[arch.map(p=>[41.42,...p]),glow?'!#ffd98a':'#5f8797',[1,0,0]]])+onSide(15.5,0,3,3.6,41.43,glow?'#ffcf7a':tone('#1d2224'))+lines([[[41.45,17,0],[41.45,17,5.7]],[[41.45,15.5,1.9],[41.45,18.5,1.9]],[[41.45,15.3,4.4],[41.45,18.7,4.4]]],tone(steel,.9),.2);
  art+=side(19.3,8.4,3.4)+lantern(10.6,34.6,2.9,2.9,4.6)+street(13.5,16.6,3.4);
  // The corner entrance, set at an angle.
  const q=Math.SQRT1_2,e=(a,o,z)=>[31+(a+o)*q,37.6+(o-a)*q,z],panel=(a,z,w,h,o,fill)=>paint([e(a,o,z),e(a+w,o,z),e(a+w,o,z+h),e(a,o,z+h)],fill);
  const block=(a,w,o,d,z,h,color,top=color)=>form([[[e(a,o,z),e(a+w,o,z),e(a+w,o,z+h),e(a,o,z+h)],color,[1,1,0]],[[e(a,o,z),e(a,o-d,z),e(a,o-d,z+h),e(a,o,z+h)],color,[-1,1,0]],[[e(a,o,z+h),e(a+w,o,z+h),e(a+w,o-d,z+h),e(a,o-d,z+h)],top,up]]);
  art+=block(0,13,0,3.4,0,4.4,brick,'#8e9498');
  for(const a of [1.15,7.95]){
   art+=panel(a,0,3.9,1.3,.02,glow?'#ffcf7a':tone('#1d2224'))+panel(a,1.05,3.9,.3,.05,tone('#23282b'));
   for(const z of [1.95,3.05])for(let i=0;i<3;i++)art+=panel(a+.15+i*1.3,z,1,.85,.03,window)+(z<2&&i<3?paint([e(a+.15+i*1.3,.04,z),e(a+1.15+i*1.3,.04,z),e(a+.65+i*1.3,.04,z+.6)],on(tint,.9)):'');
   for(const p of [.2,1.95,3.7])art+=line([e(a+p,-.7,4.4),e(a+p,-.7,5.3)],tone(steel),.2);
   art+=block(a-.05,4,-.1,1.6,5.3,.22,steel,'#3d6c60');
  }
  for(const z of [1.45,1.8,4.15])art+=panel(0,z,13,z>4?.25:.13,.06,tone(tan,.86));
  for(const a of [0,12])art+=block(a,1,.35,.35,0,4.4,brickDark)+block(a,1,.35,1.4,4.4,.6,brickDark,tan);
  art+=block(5.05,2.9,.5,.5,0,4.4,brick)+block(5.05,2.9,.5,2.6,4.4,1.2,brick,tan)+panel(6,0,1,1.3,.52,glow?'#ffcf7a':tone('#1d2224'))+panel(6,1.95,1,.85,.52,window)+panel(6,3.05,1,.85,.52,window)+panel(5.05,1.45,2.9,.13,.53,tone(tan,.86))+panel(5.05,4.15,2.9,.2,.53,tone(tan,.86));
  // The clock under its arch, and the flag.
  const cx=6.5,cz=6.8,round=(r,o,n=20)=>Array.from({length:n},(_,i)=>e(cx+r*Math.cos(2*pi*i/n),o,cz+r*Math.sin(2*pi*i/n)));
  art+=line([e(cx,-.6,7.8),e(cx,-.6,11)],tone('#dfe6e4'),.18)+paint([e(cx,-.6,11),e(cx+2.1,-.6,10.8),e(cx+2.1,-.6,9.6),e(cx,-.6,9.75)],on('#d8433a'))+lines([.3,.62,.94].map(k=>[e(cx,-.6,11-k*1.22),e(cx+2.1,-.6,10.8-k*1.2)]),on('#ffffff'),.14)+paint([e(cx,-.6,11),e(cx+.9,-.6,10.92),e(cx+.9,-.6,10.25),e(cx,-.6,10.35)],on('#2f4a8f'));
  art+=block(5.4,2.2,.3,1.8,5.6,1.7,brick)+form(Array.from({length:8},(_,i)=>{const p=k=>[cx+1.55*Math.cos(pi*k/8),6.7+1.55*Math.sin(pi*k/8)],[a,z]=p(i),[b,y]=p(i+1);return [[e(a,.7,z),e(b,.7,y),e(b,-1.4,y),e(a,-1.4,z)],'#3d6c60',[-(a+b-13)*-q,(a+b-13)*-q,1]]}))+paint([...Array.from({length:9},(_,i)=>e(cx+1.5*Math.cos(pi*i/8),.5,6.7+1.5*Math.sin(pi*i/8)))],tone(steelDark));
  art+=paint(round(1.03,.72),tone('#7d8a8f'))+paint(round(.9,.74),glow?'#fff6d8':tone('#f6f4ec'))+lines([[e(cx,.76,cz),e(cx-.32,.76,cz+.45)],[e(cx,.76,cz),e(cx+.62,.76,cz-.2)]],'#23282b',.16);
  // The name over both wings.
  for(const [text,a] of [['COORS',.95],['FIELD',8.2]])for(const [k,c,w] of [[.09,tone(tint),.28],[0,on('#ffffff'),.2]])art+=word(text,(x,y)=>e(a+x*.56+k,-.4,5.8+y*.62-k),c,w);
  // The brick plaza with its statue.
  const man=(a,z)=>e(6.5+a,2.8,.7+z),bronze=tone('#4b3c30');
  art+=block(6.05,.9,3.25,.9,0,.7,'#33383b','#4a5054')+lines([[man(-.14,0),man(-.05,.95)],[man(.16,0),man(.05,.95)]],bronze,.17)+line([man(0,.95),man(0,1.5)],bronze,.32)+line([man(0,1.88),man(0,1.9)],bronze,.3)+line([man(0,1.5),man(.32,1.35),man(.1,1.2)],bronze,.13)+line([man(.3,1.35),man(-.35,2.15)],bronze,.1);
  return art+tree(3,31,1)+tree(5,36.8,.95)}},
 // Ball Arena: a tan and red drum under a wide thin roof, the tall glass hall
 // with its banners at the main door, and a blue glass prow on the other side.
 arena:{lot:[35.6,31],ground:'#6a7174',scale:1.3,beams:[[11.4,13,11.5],[19.6,13,11.5]],draw({form,tone,glow,lit,glass,pane,box}){
  const pi=Math.PI,x=15,y=12.6,rx=12.4,ry=10.4,on=(hex,by)=>glow?hex:tone(hex,by),tan='#dcc3a8',red='#a8452f',green='#28564c',dark=glow?'#ffdf94':tone('#3f7f7c');
  const at=(a,z,g=0)=>[x+(rx+g)*Math.cos(a),y+(ry+g)*Math.sin(a),z],wall=(from,to,za,zb,color,n,g=0,h=g)=>ring(x,y,[rx+g,ry+g],za,[rx+h,ry+h],zb,color,{from,to,n});
  // Openings along the curve, from one angle to another.
  const row=(from,to,n,z,h,g,fill=.7)=>Array.from({length:n},(_,i)=>{const s=(to-from)/n,a=from+(i+(1-fill)/2)*s,b=a+fill*s;return [at(a,z,g),at(b,z,g),at(b,z+h,g),at(a,z+h,g)]});
  const arc=(from,to,z,g,n=14)=>Array.from({length:n+1},(_,i)=>at(from+(to-from)*i/n,z,g));
  const tip=[34.4,12],near=at(.5,0),far=at(-.36,0);
  // Lawns, the walk to the door and the round garden.
  let art=panes([oval(x+2.6,y-1.6,rx+.6,ry+.4,.01),[[far[0],far[1],.01],[29.4,6.4,.01],[35.4,11,.01],[...tip,.01]]],shadow)+form([[[[.8,21.6,.02],[7.4,24.6,.02],[13.4,30.2,.02],[.8,30.2,.02]],'#4a8a50',up],[[[21,30.2,.02],[16.6,30.2,.02],[19.4,25.4,.02],[29,18,.02],[34.8,19.4,.02],[34.8,23.4,.02]],'#b9a58f',up],disc(31.2,26.8,2.7,2.5,.03,'#c4b09a',14),disc(31.2,26.8,1.7,1.5,.05,'#4a8a50',12)]);
  // The drum: red brick with a tan shell on the left and tall windows.
  art+=form([...wall(-pi*.32,pi*1.02,0,9.9,red,34)]);
  art+=panes(row(.98,1.42,3,1.2,6.2,.03,.62),dark)+panes(row(-.72,.02,7,.8,6.6,.03,.56),glow?'#e9c46a':tone('#35596b'));
  art+=form(wall(1.52,pi*1.02,0,8.6,tan,16,.35))+lines([1.9,3.2,4.5,5.8,7.1].map(z=>arc(1.52,2.72,z,.37)),tone(tan,.74),.1)+form([[[at(1.52,0,0),at(1.52,0,.35),at(1.52,8.6,.35),at(1.52,8.6,0)],tan,[1,.2,0]]]);
  art+=panes(row(1.42,1.52,1,.4,8.2,.03,1),dark)+panes(row(1.56,2.72,10,.5,1.1,.38,.74),dark);
  // The terrace with its rail.
  art+=panes(row(2.18,2.72,6,3.7,1,.38,.7),dark)+form([...wall(2.14,2.8,3,3.35,'#b79f86',8,1.5),...wall(2.14,2.8,3.35,3.35,'#cdb79d',8,.36,1.5)])+lines([arc(2.14,2.74,4.2,1.5,8),...arc(2.14,2.74,3.35,1.5,8).map(p=>[p,[p[0],p[1],4.2]])],tone('#3f8a86'),.13);
  // The name on the shell.
  const sign=(text,a,z,w,h,size)=>word(text,(u,v)=>at(a-u*w,z+v*h,.45),on('#25a5d8'),size);
  art+=sign('BALL',2.14,6.2,.112,.8,.4)+sign('ARENA',2.02,4.1,.07,.48,.24);
  // The blue prow leans out behind the hall.
  const top=(p,z)=>[p[0],p[1],z],put=(u,v)=>[near[0]+(tip[0]-near[0])*u,near[1]+(tip[1]-near[1])*u,v*(7.6+1.2*u)];
  art+=form([[[top(near,0),top(tip,0),top(tip,8.8),top(near,7.6)],glow?'!#ffdf94':'#4d7fa8',[.3,1,0]],[[top(near,7.6),top(tip,8.8),top(far,7.6)],'#aebabf',up]]);
  art+=lines([...[1,2,3,4,5,6,7].map(i=>[put(i/8,0),put(i/8,1)]),...[1,2,3,4,5].map(i=>[put(0,i/6),put(1,i/6)])],tone('#26495f'),.12)+line([put(1,0),put(1,1)],tone('#d5dee2'),.2);
  // The roof, dark at its edge.
  art+=form([...wall(-pi,pi,9.9,10.35,'#33433f',36,1),...wall(-pi,pi,10.35,10.9,'#bcc4c7',36,1,-3.4),...wall(-pi,pi,10.9,11.15,'#c5cdcf',36,-3.4,-8.2),disc(x,y,rx-8.2,ry-8.2,11.15,'#ccd3d5',36)]);
  art+=lines([-.34,-.17,.17,.34].map(k=>[[x+rx*k*1.9,y-ry*.8,10.7],[x+rx*k*1.9,y,11.1],[x+rx*k*1.9,y+ry*.8,10.7]]),tone('#aab4b7'),.1);
  for(const k of [-4.1,4.1])art+=spotlight(x+k,y+.4,10.9,glow,box);
  // The hall: five tall bays of green glass between tan piers.
  const f=frame(20,25.9,.7),front=onWall(f,.02),shade=facing(f);
  art+=form(block(f,0,0,12.4,7,0,8.6,green,'#8fa19f'))+paint(patch(front,1.7,1.9,10,6.4),glow?'#ffdf94':tone('#1f4a45'));
  if(!glow)art+=panes(grid(front,1.7,2.1,6,6.1,3,6,.86,.84),tone('#3d7a74'));
  art+=lines([2.7,4.7,6.7].map(a=>[front(a,2),front(a,8.2)]),tone('#1b3d37'),.1);
  for(const [i,c,d] of [[3,'#6f263d','#e8edee'],[4,'#153a73','#fec524']]){
   const a=1.8+i*2;art+=paint(patch(front,a,2,1.8,6.2),on(c,shade))+paint([[.9,1.5],[.45,.55],[.9,.2],[1.35,.55]].map(([u,v])=>f(a+u,.04,5.4+v)),on(d,shade))+panes([patch(onWall(f,.04),a+.5,3.1,.8,.25),patch(onWall(f,.04),a+.5,2.6,.8,.25)],on(d,shade));
  }
  for(let i=0;i<6;i++)art+=paint([f(1.58+i*2,.05,1.6),f(1.86+i*2,.05,1.6),f(1.86+i*2,.05,9.1),f(1.72+i*2,.05,9.6),f(1.58+i*2,.05,8.9)],tone('#1f463f'));
  art+=form([...block(f,-.4,.3,2,3,0,7.8,tan),...block(f,11.9,.3,1.5,3,0,5,tan)])+paint(patch(front,1.7,0,10,1.6),glow?'#ffcf7a':tone('#20282b'))+lines([3.6,5.6,7.6,9.6].map(a=>[front(a,0),front(a,1.6)]),tone('#8a7a69'),.3);
  art+=form(block(f,1.3,2,10.4,2,1.6,.32,'#35675c','#4a7f73'))+word('BALL ARENA',(u,v)=>f(2.3+u*.6,2,2.15+v*.55),on('#f4f7f7'),.24);
  return art+grove([[2.4,24.4],[4.6,26.8,1.1],[2.2,28.6,.9],[7.4,28,1],[10.4,29.2,.85],[31.2,26.8,.7],[13.6,27.6,.75]],tone)}},
 // Elitch Gardens: the lookout tower and its elevator, the turning wheel, the
 // white wooden coaster, the pool under its slides and the domed front gate.
 wheel:{lot:[33,25],ground:'#5a6466',scale:1.22,draw({form,tone,tint,glow,lit,open,glass,pane}){
  const x=9.6,z=9,r=7.6,y=9.2,rim=(r,n=28)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(2*Math.PI*i/n),y,z+r*Math.sin(2*Math.PI*i/n)]),on=(hex,by)=>glow?hex:tone(hex,by),px=18.8,py=7.4;
  // Walks, lawns, the pool, and every shadow on them.
  let art=form([[[[0,21.4,.02],[33,21.4,.02],[33,25,.02],[0,25,.02]],'#a89d90',up],[[[0,23.7,.03],[33,23.7,.03],[33,24.3,.03],[0,24.3,.03]],'#a2504a',up],[[[14.6,21.4,.02],[14.6,11.8,.02],[31,11.8,.02],[31,10.4,.02],[13.4,10.4,.02],[2,11.6,.02],[2,14.6,.02],[12.6,13.4,.02],[12.6,21.4,.02]],'#a89d90',up],[[[21.8,3.2,.03],[24.6,1.2,.03],[31.6,1.4,.03],[32.2,7.2,.03],[28.8,9.4,.03],[24.4,9.2,.03],[21.6,6.6,.03]],'#d9cdb4',up]])+paint([[23.6,4.6,.05],[25,1.9,.05],[31,2.1,.05],[31.4,6.8,.05],[28.4,8.7,.05],[24.6,8.5,.05],[22.5,6.4,.05]],on('#35b2cc',1))+lines([[[25.8,4.2,.06],[27.4,4,.06]],[[29,7.2,.06],[30.6,6.9,.06]],[[25,7.8,.06],[26.4,8,.06]]],on('#8fe0ec',1),.2);
  art+=panes([oval(px+3,py-1.2,3.4,1.5,.02,10),[[15.6,17.6,.02],[18,16.6,.02],[18,20.6,.02],[15.6,21.6,.02]],[[21.6,2.8,.06],[23.4,2,.06],[23.4,4.4,.06],[21.6,5.2,.06]]],shadow);
  // The wooden coaster: white posts and braces under a rolling track.
  const hill=i=>[1+i*.8,2.2,4.6+2.3*Math.cos(i*.56)+(i<8?1.2:0)],posts=Array.from({length:25},(_,i)=>hill(i)),white='#e8ebe6';
  art+=lines(posts.flatMap(([a,b,c],i)=>[[[a,b,0],[a,b,c]],...(i?[[[a-.8,b,0],[a,b,Math.min(c,2.4)]],[[a-.8,b,Math.min(posts[i-1][2],2.4)],[a,b,0]]]:[])]),tone(white,.86),.15)+line(posts,on('#b5463f'),.62)+line(posts.map(([a,b,c])=>[a,b,c+.24]),on(white),.24);
  // The slides wind down from their stair tower into the pool.
  const slide=(points,color,shine,wide)=>line(points,on(color),wide)+line(points.map(([a,b,c])=>[a-.1,b-.1,c+.22]),on(shine),wide*.28);
  art+=form([...ring(22.6,3.4,[1.1,1.1],0,[1.1,1.1],5.6,'#a8845c',{n:4,from:Math.PI/4,to:Math.PI*2.25})])+lines([1.4,2.8,4.2].map(h=>[[21.8,4.2,h],[23.4,4.2,h],[23.4,2.6,h]]),tone('#7a5c3c'),.16)+form([...ring(22.6,3.4,[1.7,1.7],6.8,[.05,.05],8,'#3f8f9e',{n:4,from:Math.PI/4,to:Math.PI*2.25})])+lines([[21.7,4.3],[23.5,4.3],[23.5,2.5]].map(([a,b])=>[[a,b,5.4],[a,b,6.9]]),tone('#7a5c3c'),.2);
  art+=lines([[25.6,1.9,4.9],[28.8,3,4.2],[30.4,5.6,3],[27.6,5,2.6]].map(([a,b,c])=>[[a,b,0],[a,b,c]]),tone('#cfd6d6',.9),.24);
  art+=slide([[23.2,2.6,5.6],[24.4,1.9,5.3],[25.8,1.9,5],[27,2.7,4.7],[28.2,3.2,4.4],[29.6,3,4],[30.8,3.6,3.6],[31,4.9,3.2],[30.2,5.8,2.9],[28.8,5.7,2.6],[27.6,5,2.4],[26.4,5,2],[25.6,5.9,1.5],[26.2,6.9,.9],[27.4,7.2,.3]],'#e2597a','#f6a5b8',1)+slide([[23.5,3.8,4.2],[24.6,4.4,3.4],[24.2,5.5,2.4],[24.6,6.6,1.2],[25,7.3,.3]],'#2fae9b','#9fe3d6',.62);
  art+=grove([[14.6,6,.8],[30.4,.9,.55]],tone);
  // The lookout tower: a white lattice, a wide deck under a red cabin and a spire.
  const half=1.25,top=23.5,step=top/9,steel=on('#eef2f0'),legs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[px+a*half,py+b*half]);
  const braces=(from,to)=>Array.from({length:9},(_,i)=>[[[...from,i*step],[...to,(i+1)*step]],[[...to,i*step],[...from,(i+1)*step]],[[...from,(i+1)*step],[...to,(i+1)*step]]]).flat();
  art+=form(ring(px,py,[2.7,2.7],0,[2.3,2.3],.8,'#8d9698',{n:8}).concat([disc(px,py,2.3,2.3,.8,'#a9b2b3',8)]))+lines([...braces(legs[0],legs[1]),...braces(legs[0],legs[3])],tone('#9fb0b4'),.16)+lines([[[...legs[0],0],[...legs[0],top]]],tone('#9fb0b4'),.32)+
   // The elevator rides between the back and the front of the lattice.
   '<g class="lift'+(open?' runs':'')+'">'+form([[[[px-1,py-1,3.7],[px+1,py-1,3.7],[px+1,py+1,3.7],[px-1,py+1,3.7]],(glow?'!':'')+'#ff6a4d',up]])+onFront(px-1,.3,2,3.4,py+1,on('#e8202c'))+onSide(py-1,.3,2,3.4,px+1,on('#c01722'))+
   onFront(px-.7,1.9,1.4,1,py+1.01,glow?'#ffe9a8':tone('#26343a'))+onSide(py-.7,1.9,1.4,1,px+1.01,glow?'#ffe9a8':tone('#1c282d'))+'</g>'+
   lines([...braces(legs[3],legs[2]),...braces(legs[1],legs[2])],steel,.2)+lines(legs.slice(1).map(leg=>[[...leg,0],[...leg,top]]),steel,.42);
  const deck=(a,za,b,zb,color)=>ring(px,py,[a,a],za,[b,b],zb,color,{n:8});
  art+=form([...deck(1.5,top-.6,4.2,top+1.1,'#c9d2d3'),...deck(4.2,top+1.1,4.2,top+1.8,'#f0f4f2'),...deck(4.2,top+1.8,2.5,top+1.8,'#c9d2d3')])+
   form([...deck(2.5,top+1.8,2.5,top+3.4,i=>glow?'!#ffe9a8':i%2?'#5b7d8a':'#6f929e'),...deck(2.9,top+3.4,2.2,top+4.1,'#f0f4f2')])+form([...deck(2.2,top+4.1,2,top+5.5,(glow?'!':'')+'#d8232f'),disc(px,py,2,2,top+5.5,'#b81c28',8)])+
   line([[px,py,top+5.5],[px,py,top+10.5]],steel,.34)+line([[px,py,top+10.2],[px,py,top+10.5]],lit?'#ff4b3a':tone('#d8232f'),.8);
  art+=line([[x-4.4,y-1,0],[x,y-1,z],[x+4.4,y-1,0]],tone('#93a5a8'),.55);
  // The wheel is drawn flat and laid into the scene, so that it can turn.
  const [ox,oy]=solid(x,y,z),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2);
  let wheel='',cabins='';
  for(let i=0;i<12;i++){const a=2*Math.PI*i/12;wheel+='<line x2="'+mark(r*Math.cos(a))+'" y2="'+mark(r*Math.sin(a))+'" stroke="'+on(glow?'#9dffdf':'#c3ccca')+'" stroke-width=".2"/>'}
  for(const [size,color,wide] of [[r,glow?'#1dffb1':'#f0f4f2',.62],[r*.62,glow?'#1dffb1':'#c3ccca',.28]])wheel+='<circle r="'+mark(size)+'" fill="none" stroke="'+on(color)+'" stroke-width="'+wide+'"/>';
  const colors=[tint,'#1fd6a0','#ff7a3d','#5fb4ff','#ff6fa8','#f0f4f2'];
  for(let i=0;i<12;i++){const a=2*Math.PI*i/12;cabins+='<g transform="translate('+mark(r*Math.cos(a))+' '+mark(r*Math.sin(a))+')"><rect class="cabin" x="-.75" y=".2" width="1.5" height="1.3" fill="'+on(colors[i%6])+'"/></g>'}
  art+=line(rim(r+1),'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'">'+wheel+cabins+'</g></g>';
  art+=line([[x-4.4,y+1.4,0],[x,y+1.4,z],[x+4.4,y+1.4,0]],tone('#dfe6e4'),.65)+form([disc(x,y+1.4,.01,.01,z,'#ffffff',3)]);
  // A steel coaster with two loops.
  const turn=(cx,cy,cz,q,n=14)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+2*Math.PI*i/(n-1);return [cx+q*Math.cos(a)+i*.05,cy+i*.07,cz+q*Math.sin(a)]}),loops=[[16.6,12.4,1],[17.8,12.4,3.4],[19,12.5,7],[19.8,12.6,7.7],[20.6,12.7,7],[21.8,12.9,3],[22.8,13,1.2],...turn(23.6,13.1,3.9,2.7),[25.4,13.9,1.1],...turn(28,14.2,3.4,2.2),[30,15.2,1.7],[31.2,15.5,3.2],[32.2,15.8,3.4]];
  art+=lines([[17.8,12.4,3.4],[19.8,12.6,7.7],[21.8,12.9,3],[26.4,13.8,3.9],[30.2,14.9,3.4],[32.2,15.8,3.4]].map(([a,b,c])=>[[a,b,0],[a,b,c]]),tone('#3f7fc0'),.3)+line(loops,on('#a32530'),.66)+line(loops.map(([a,b,c])=>[a,b,c+.12]),on('#ee4a4f'),.36);
  // Tents, and a striped one with a ride inside.
  for(const [a,b] of [[18.2,17.2],[21.4,16.8],[19.6,20]])art+=form([...ring(a,b,[1.7,1.7],0,[1.7,1.7],1.3,white,{n:4,from:Math.PI/4,to:Math.PI*2.25}),...ring(a,b,[2.1,2.1],1.3,[.02,.02],3.4,'#f5f6f3',{n:4,from:Math.PI/4,to:Math.PI*2.25})]);
  art+=form(ring(27.2,19.4,[2.2,2.2],0,[2.2,2.2],1.8,i=>i%2?'#d9d2c4':pane,{n:12}).concat(ring(27.2,19.4,[2.9,2.9],1.8,[.02,.02],4.2,i=>i%2?'#f0f4f2':'#2f6fc0',{n:12})));
  // The gate: a white front on a red base, the name, and the blue dome.
  art+=grove([[1.7,16.2,.75]],tone);
  const at=(a,z)=>[a,21.02,z],dome=[11,18.2];
  art+=form(prism([[2.4,17.2],[13.6,17.2],[13.6,21],[2.4,21]],0,3.2,white,'#b9b8b0'))+form([...ring(...dome,[2.7,2.7],3.2,[2.7,2.7],4,white,{n:14}),...[0,1,2,3].flatMap(i=>{const c=k=>[2.6*Math.cos(k*Math.PI/8.6),4+2.7*Math.sin(k*Math.PI/8.6)],[a,za]=c(i),[b,zb]=c(i+1);return ring(...dome,[a,a],za,[b,b],zb,'#4d7ea8',{n:14})})])+form([...ring(...dome,[.55,.55],6.4,[.5,.5],7.6,white,{n:6}),...ring(...dome,[.75,.75],7.6,[.05,.05],8.4,'#4d7ea8',{n:6})]);
  art+=form(prism([[4.4,20.6],[9.6,20.6],[9.6,21.02],[4.4,21.02]],3.2,1.1,white).concat([[[[4.4,21.02,4.3],[9.6,21.02,4.3],[8.4,21.02,5.5],[5.6,21.02,5.5]],white,[0,1,0]]]))+onFront(2.4,0,11.2,.8,21.03,on('#b83a3c',.9))+onFront(2.4,3,11.2,.24,21.04,on('#c8463f',.95));
  art+=panes([2.8,10,11.8].map(a=>patch(at,a,1.1,1.4,1.5)),glass)+onFront(4.6,0,4.8,2.1,21.05,glow?'#ffe19a':tone('#33424a'))+form(Array.from({length:8},(_,i)=>[[[4.4+i*.65,21.02,2.9],[5.05+i*.65,21.02,2.9],[5.05+i*.65,22,2.2],[4.4+i*.65,22,2.2]],i%2?'#f3e9e6':'#e58a8f',[0,1,1]]));
  art+=word('ELITCH',(u,v)=>at(5.05+u*.44,3.42+v*.62),on('#d8232f'),.3);
  art+=form(prism([[13.6,18.6],[15.8,18.6],[15.8,21.8],[13.6,21.8]],0,4.8,white,'#cfcdc4'))+onFront(13.6,0,2.2,.9,21.82,on('#b83a3c',.9))+onSide(18.6,0,3.2,.9,15.82,on('#b83a3c',.75))+paint(oval(0,0,.9,.9,0,12).map(([u,v])=>[14.7+u,21.84,3+v]),on('#e2b64a'))+paint(oval(0,0,.72,.72,0,12).map(([u,v])=>[14.7+u,21.86,3+v]),on('#2b2f33'))+line([[14.3,21.88,3.05],[15.1,21.88,2.95]],on('#f3ead0'),.3);
  return art+grove([[17,22.6,.6],[23,22.7,.65],[30.2,21.3,.75]],tone)}},
 // Denver Museum of Nature and Science from City Park: ribbed tan walls, the
 // banners over the slanted glass door, and the great glass hall to the west.
 museum:{lot:[36,34],ground:'#4c8050',scale:1.25,draw({form,tone,glow,box,figure}){
  const on=(hex,by)=>glow?hex:tone(hex,by),wall='#cdb598',warm='#c3a98a',roof='#a9a69e',front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z],light=glow?'#ffdc94':tone('#23333c');
  const ribs=(put,a,w,h,n)=>lines(Array.from({length:n+1},(_,i)=>[put(a+w*i/n,0),put(a+w*i/n,h)]),tone('#9c8468',.95),.12);
  // The drive, the walk with its posts, and the path over the lawn.
  let art=form([[[[0,25,.02],[27,25,.02],[29,28.4,.02],[29,30.6,.02],[0,30.6,.02]],'#a7adae',up],[[[0,30.6,.02],[31.4,30.6,.02],[31.4,34,.02],[0,34,.02]],'#565f64',up],[[[33,34,.03],[34.3,34,.03],[33.2,25,.03],[33.8,16,.03],[32.8,7,.03],[33.8,0,.03],[32.4,0,.03],[31.4,7,.03],[32.4,16,.03],[31.8,25,.03]],'#b9b3a2',up]])+line([[5,30.6,.05],[29,30.6,.05]],on('#e0b63d',.95),.28);
  art+=panes([[[26,1.6,.02],[29.6,.4,.02],[29.6,5.6,.02],[28.9,6.4,.02],[28.9,19,.02],[29.8,20.4,.02],[29.8,24,.02],[26,26,.02]]],shadow);
  // The long body, with vents and a dish on its roof.
  art+=form(prism([[3,4],[20.4,4],[20.4,23],[3,23]],0,7.4,wall,roof))+box(5.4,8,3.4,3,.9,'#c3c6c4','#d2d5d3')+box(12.6,12,2.6,5,.7,'#c3c6c4','#d2d5d3')+form([...ring(8,17.6,[.25,.25],7.4,[.25,.25],8.8,'#8f979a',{n:6}),disc(8,17.6,1.1,1.1,9.4,'#e6e9ea',10),...ring(8,17.6,[.3,.3],8.7,[1.1,1.1],9.4,'#c7ccce',{n:10})]);
  // The ribbed south wing and the glass hall between two pale towers.
  art+=form(prism([[13,1.6],[26,1.6],[26,6.4],[13,6.4]],0,9.4,warm,roof))+ribs(side(26.02),1.8,4.4,9.4,9);
  const n=8,step=11.8/n,arc=i=>[8+step*i,7.2+1.7*Math.sin(Math.PI*i/n)],put=side(27.22),sky=glow?'#ffdc94':tone('#62b4b8',1.2),pale=(y,h)=>form(prism([[23,y],[27.6,y],[27.6,y+1.6],[23,y+1.6]],0,h,'#a9d3d0','#c5dedb'))+lines([[[27.62,y+.8,0],[27.62,y+.8,h]],...[1,2,3,4,5].filter(i=>i*1.7<h).map(i=>[[27.62,y,i*1.7],[27.62,y+1.6,i*1.7]])],tone('#6fa5a4'),.12);
  art+=pale(6.4,10)+form(Array.from({length:n},(_,i)=>{const [a,b]=arc(i),[c,d]=arc(i+1);return [[[19,a,b],[27.5,a,b],[27.5,c,d],[19,c,d]],'#90a9ab',[0,(b-d)*.6,1]]}));
  for(const [i,h] of [[2.2,1.1],[4.6,1.4],[7,1.1]]){const a=8+step*i,z=arc(i)[1];art+=paint([[21,a-.8,z+.1],[28,a-.8,z+h],[28,a+1.1,z+h-.3],[21,a+1.1,z+.1]],tone('#eef2f1',.98))}
  art+=paint([put(8,0),...Array.from({length:n+1},(_,i)=>put(...arc(i))),put(19.8,0)],tone('#26636c'))+panes(Array.from({length:n},(_,i)=>i).flatMap(i=>[...[0,1,2,3].map(j=>patch(put,8.1+i*step,.2+j*1.75,step-.2,1.55)),[put(8.1+i*step,7.2),put(7.9+(i+1)*step,7.2),put(7.9+(i+1)*step,arc(i+1)[1]-.2),put(8.1+i*step,arc(i)[1]-.2)]]).slice(0,-1).filter((_,i)=>i!==4),sky);
  art+=pale(19.8,9);
  // The front: dark strips of glass on the left, a canopy beside them.
  art+=form(prism([[3,23],[11.4,23],[11.4,24.2],[3,24.2]],0,6.9,warm,roof))+panes([3.7,5.6,7.5,9.4].map(a=>patch(front(24.22),a,.3,.8,6.4)),light)+lines([[[8.4,26.2,0],[8.4,26.2,2]]],tone('#565b5d'),.24)+form(prism([[8,24.2],[11.6,24.2],[11.6,26.4],[8,26.4]],2,.4,'#6b6f70'));
  // The door's wall with the name, the banners and the slanted glass.
  const at=front(25.42);
  art+=form(prism([[11.6,23],[21,23],[21,25.4],[11.6,25.4]],0,8.9,wall,roof))+ribs(at,11.6,9.4,7.7,16)+paint(patch(at,11.6,7.7,9.4,1.2),tone('#1d2a38'))+word('DENVER MUSEUM OF NATURE & SCIENCE',(u,v)=>at(11.95+u*.178,8.03+v*.28),on('#ffffff',.98),.13);
  [['#25406f','#6fc3e8'],['#e9a92f','#5a8f3a'],['#2b4f9e','#f0c264']].forEach(([a,b],i)=>art+=paint(patch(at,11.9+i*1.2,2.4,1.06,5),on(a,.98))+paint(oval(0,0,.36,.44,0,8).map(([u,v])=>at(12.43+i*1.2+u,3.6+v*1.4)),on(b,.98))+line([at(12.15+i*1.2,6.6),at(12.7+i*1.2,6.6)],on('#ffffff',.95),.2));
  [['#2f8f78','#f3f0e4'],['#d9573c','#f3f0e4'],['#4aa3cf','#f3d36a']].forEach(([a,b],i)=>art+=paint(patch(at,16.4+i*1.4,5.2,1.22,2.2),on(a,.98))+paint(patch(at,16.6+i*1.4,6,.8,.8),on(b,.98)));
  // The tall blank block at the corner, level with the wall.
  art+=form(prism([[21,21.4],[26.2,21.4],[26.2,25.8],[21,25.8]],0,9.9,wall,roof))+lines([[[22.7,25.82,0],[22.7,25.82,9.9]],[[24.4,25.82,0],[24.4,25.82,9.9]],[[26.22,23.6,0],[26.22,23.6,9.9]],[[21,25.82,5],[26.2,25.82,5],[26.22,21.4,5]]],tone('#a88f72'),.12);
  const rise=x=>1.3+(x-15.2)*2.1/5.2;
  art+=form([[[[15.2,28,1.3],[20.4,28,3.4],[20.4,25.42,4.9],[15.2,25.42,2.4]],'#41565f',[0,.3,1]],[[[20.4,28,0],[20.4,25.42,0],[20.4,25.42,4.9],[20.4,28,3.4]],'#1c2629',[1,0,0]]])+paint([[15.2,28,0],[20.4,28,0],[20.4,28,3.4],[15.2,28,1.3]],tone('#1c2629'))+panes([...[0,1,2,3].map(i=>{const a=15.4+i*1.25,b=a+1.05;return [[a,28.02,.1],[b,28.02,.1],[b,28.02,rise(b)-.18],[a,28.02,rise(a)-.18]]}),[[20.43,27.8,.1],[20.43,25.9,.1],[20.43,25.9,4.3],[20.43,27.8,3.3]]],glow?'#ffdc94':tone('#34505d'));
  // Posts, flags, boulders, the bronze bears and trees.
  art+=lines(Array.from({length:9},(_,i)=>[[5+i*1.7,29.8,0],[5+i*1.7,29.8,.9]]),tone('#30383b'),.36);
  const flag=(x,color)=>line([[x,27.4,0],[x,27.4,7.2]],tone('#c9d0d2'),.2)+paint([[x,27.4,7.1],[x+2.1,27.4,7],[x+2.1,27.4,5.8],[x,27.4,5.9]],on(color));
  art+=flag(3.6,'#c23b3b')+lines([[[3.6,27.42,6.8],[5.7,27.42,6.7]],[[3.6,27.42,6.35],[5.7,27.42,6.25]]],on('#ffffff',.95),.17)+paint([[3.6,27.43,7.1],[4.5,27.43,7.06],[4.5,27.43,6.4],[3.6,27.43,6.45]],on('#2f4f9a'))+flag(6.6,'#2f5fae')+line([[6.7,27.42,6.5],[8.6,27.42,6.4]],on('#ffffff',.95),.36)+paint(oval(0,0,.34,.34,0,8).map(([u,v])=>[7.4+u,27.44,6.46+v]),on('#c23b3b'));
  art+=form([[22.6,27.2,1],[24.4,27.9,.8],[26,27,.7]].flatMap(([x,y,r])=>ring(x,y,[r,r*.8],0,[r*.5,r*.4],r*.9,'#a8674f',{n:6,from:.3,to:6.583})));
  art+=box(29.2,14.6,2.6,1.6,.7,'#8d8f8c','#a3a5a1')+figure(beasts.bear,29.5,14.9,'#7a5636',{size:.8,depth:.8,z:.7});
  return art+pines([[29,1.8,1],[30.2,4.6,.85],[28.8,6.8,.8]],tone,'#3f7a62')+grove([[34.2,4,.7],[30.2,22,.85],[30.4,27.2,.95],[1.7,27.6,.8]],tone)}},
 // Dick's Sporting Goods Park: roofs that step up to a peak like the mountains
 // over both long stands, the state's name in the seats, and lattice towers.
 rapids:{lot:[37,35.6],ground:'#59636a',scale:1.35,flood:true,beams:[[9.6,1.8,13],[27.4,1.8,13]],draw({form,tone,tint,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),seat='#4b545d',steel='#8f9aa0',pale='#c6ccd0',turf=glow?1.3:1,window=glow?'#ffd98a':tone('#4c7f96');
  // A light tower with a red board on it. Only the far ones show their lamps.
  const tower=(x,y,far)=>{const w=.85;return lines([[[x-w,y,0],[x-w,y,11.4]],[[x+w,y,0],[x+w,y,11.4]]],tone(steel),.26)+line(Array.from({length:13},(_,i)=>[x+(i%2?w:-w),y,i*.95]),tone(steel),.15)+
   onFront(x-1.35,11.2,2.7,3.1,y+.02,tone(far?'#4b565c':'#38434a'))+(far?panes(grid((a,z)=>[a,y+.05,z],x-1.25,11.3,2.5,2.9,4,4,.74,.74),glow?'#fffbe0':tone('#e3e9eb')):'')+onFront(x-1,4.8,2,1.8,y+.04,on(tint,.9))+onFront(x-.7,5.4,1.4,.6,y+.06,on('#ffffff',.85))};
  let art=panes([[[32.6,28.6,.01],[32.6,3.6,.01],[36.6,2,.01],[36.6,27,.01]]],shadow);
  // Grass in stripes, with its lines and goals.
  art+=form([[[[10.4,4.6,.03],[25.6,4.6,.03],[25.6,29.4,.03],[10.4,29.4,.03]],'#33703f',up]]);
  for(let i=0;i<12;i++)art+=onTop(11.4,6.4+i*1.76,13.2,1.76,.05,tone(i%2?'#3f8f4c':'#4ba45c',turf));
  const rect=(x,y,w,d)=>[[x,y,.08],[x+w,y,.08],[x+w,y+d,.08],[x,y+d,.08],[x,y,.08]],chalk=on('#ffffff',.95);
  art+=lines([rect(11.8,6.8,12.4,20.3),rect(14.4,6.8,7.2,3.4),rect(16.2,6.8,3.6,1.3),rect(14.4,23.7,7.2,3.4),rect(16.2,25.8,3.6,1.3),[[11.8,16.95,.08],[24.2,16.95,.08]],[...oval(18,16.95,2.1,2.1,.08,16),[20.1,16.95,.08]]],chalk,.16);
  const goal=(y,back)=>lines([[[16.6,y,0],[16.6,y,1.3],[19.4,y,1.3],[19.4,y,0]],[[16.6,y,1.3],[16.6,y+back,0],[19.4,y+back,0],[19.4,y,1.3]]],chalk,.16);
  art+=goal(6.8,-.9);
  // The far end: low seats, party tents, the board and two towers.
  art+=tower(9.6,1.8,true)+tower(27.4,1.8,true);
  art+=form([[[[11.6,4.6,.5],[24.4,4.6,.5],[25.4,2,1.9],[10.6,2,1.9]],seat,[0,1,1]],[[[11.6,4.6,0],[24.4,4.6,0],[24.4,4.6,.5],[11.6,4.6,.5]],tint,[0,1,0]]]);
  for(const x of [11.6,14.2,16.8])art+=form([...ring(x+1,2.6,[1.45,1.45],1.7,[1.45,1.45],2.5,'#e8edee',{n:4,from:Math.PI/4,to:Math.PI*2.25}),...ring(x+1,2.6,[1.6,1.6],2.5,[.02,.02],4,'#f6f8f8',{n:4,from:Math.PI/4,to:Math.PI*2.25})]);
  art+=lines([[[20.6,1.6,0],[20.6,1.6,4]],[[24.6,1.6,0],[24.6,1.6,4]]],tone(steel),.4)+onFront(19.8,3.4,5.8,4.4,1.8,tone('#20262a'))+onFront(20.1,3.7,2.6,2.6,1.84,on(lit?'#5fb4ff':'#2f62a8'))+onFront(22.9,3.7,2.4,2.6,1.84,on(tint))+word("DICK'S",(u,v)=>[20.4+u*.58,1.86,6.55+v*.5],on('#ffffff',.95),.2);
  // A long stand: seats, a glass front above them and the stepped roof.
  const canopy=(from,to,left,right)=>[0,6,1,5,2,4,3].map(i=>{
   const h=[7.6,8.35,9.1,9.95,9.2,8.45,7.7][i],k=Math.sign(3-i)*.36,y=4.1+i*3.6,end=y+4,a=h-k,b=h+k,color=i===3?'#b9c3c7':'#a9b4b9';
   return form([[[[from,y,a+left],[to,y,a+right],[to,end,b+right],[from,end,b+left]],color,up],[[[from,end,b+left-.36],[to,end,b+right-.36],[to,end,b+right],[from,end,b+left]],'#56626a',[0,1,0]],[[[to,y,a+right-.36],[to,end,b+right-.36],[to,end,b+right],[to,y,a+right]],'#6a767d',[1,0,0]]])}).join('');
  art+=form(prism([[2.4,6],[5.2,6],[5.2,27.4],[2.4,27.4]],0,6.6,pale,'#8f9aa0'))+panes([...grid((a,z)=>[5.23,a,z],6.3,4.1,20.8,1.2,12,1,.84,.8),...grid((a,z)=>[5.23,a,z],6.3,5.3,20.8,1.2,12,1,.84,.8)],glow?'#ffd98a':tone('#3a6a80'));
  const west=(y,s)=>[10.4-5.2*s,y,.6+3.3*s];
  art+=form([[[west(4.8,0),west(28.6,0),west(28.6,1),west(4.8,1)],seat,[1,0,1]],[[[10.4,4.8,0],[10.4,28.6,0],west(28.6,0),west(4.8,0)],tint,[1,0,0]],[[west(28.6,0),west(28.6,1),[8.6,33,3.3],[11.6,29.6,.6]],seat,[1,-.6,1]],[[[10.4,28.6,0],[11.6,29.6,0],[11.6,29.6,.6],[10.4,28.6,.6]],tint,[1,-1,0]]]);
  art+=lines(Array.from({length:9},(_,i)=>[west(4.8+i*2.97,.02),west(4.8+i*2.97,1)]),tone(pale,.8),.13)+word('COLORADO',(u,v)=>west(25.6-u*1.56,.2+v*.27),on('#ffffff',.95),.5);
  art+=lines(Array.from({length:7},(_,i)=>[[5.6,5.6+i*3.6,3.7],[5.6,5.6+i*3.6,8]]),tone(steel),.26)+canopy(1.6,7.2,0,.7);
  art+=goal(27.1,.9);
  // The near end from outside: seats, then the brick front with the gate.
  art+=form([[[[11.6,29.6,.6],[24.4,29.6,.6],[27.4,33,3.3],[8.6,33,3.3]],seat,[0,-1,1.4]],[[[25.6,28.6,.6],[24.4,29.6,.6],[27.4,33,3.3],[30.8,28.6,3.9]],seat,[-1,-1,1.4]],[[[25.6,4.8,.6],[25.6,28.6,.6],[30.8,28.6,3.9],[30.8,4.8,3.9]],seat,[-1,0,1.4]]]);
  art+=form([...prism([[8.2,33],[27.8,33],[27.8,34],[8.2,34]],0,3.5,'#a8604a',pale),[[[8.2,34,0],[8.2,33,0],[5,28.4,0],[4,28.4,0]],'!'+shadow,up],[[[4,28.4,0],[8.2,34,0],[8.2,34,3.5],[4,28.4,4.1]],'#a8604a',[-1,1,0]],[[[27.8,34,0],[32.4,28.6,0],[32.4,28.6,4.3],[27.8,34,3.5]],'#a8604a',[1,1,0]]]);
  art+=onFront(8.2,2.9,19.6,.6,34.03,tone(tint))+panes(grid((a,z)=>[a,34.04,z],8.6,.2,5.4,2.4,3,1,.72,.8).concat(grid((a,z)=>[a,34.04,z],22,.2,5.4,2.4,3,1,.72,.8)),glow?'#ffcf7a':tone('#262d31'));
  art+=form(prism([[14.6,33.4],[21.4,33.4],[21.4,35],[14.6,35]],0,4.4,pale,'#8f9aa0'))+onFront(15.2,0,5.6,2.2,35.03,glow?'#ffcf7a':tone('#262d31'))+onFront(14.6,2.4,6.8,2,35.03,tone('#23292d'))+word("DICK'S",(u,v)=>[15.3+u*.64,35.06,2.75+v*.62],on('#ffffff',.95),.24);
  // The other long stand from behind, under its own peak.
  art+=form(prism([[30.8,5],[32.6,5],[32.6,28.4],[30.8,28.4]],0,4.3,'#a8604a',pale))+onSide(5,3.7,23.4,.6,32.63,tone(tint,.7))+panes(grid((a,z)=>[32.64,a,z],5.4,.3,22.6,2.6,10,1,.62,.8),glow?'#e8b765':tone('#1e2427'))+panes(grid((a,z)=>[32.64,a,z],5.4,2.9,22.6,.8,20,1,.6,.7),window);
  art+=lines(Array.from({length:7},(_,i)=>[[[32.2,6+i*3.6,4.3],[32.2,6+i*3.6,8]],[[32.2,6+i*3.6,6],[33.8,6+i*3.6,8]]]).flat(),tone(steel,.9),.26)+canopy(28.4,34.2,.7,0);
  return art+tower(6,32.6)+tower(31.4,32.8)}},
 // Denver Zoo: the ticket pavilion under its shingle roofs, the carousel, Bear
 // Mountain, and yards for the giraffes and the elephants.
 zoo:{lot:[36,28.6],ground:'#4c7f50',scale:1.2,draw({form,tone,glow,pane,glass,figure}){
  const pi=Math.PI,on=(hex,by)=>glow?hex:tone(hex,by),sand='#c9a877',path='#b9ab95',eight=(x,y,r,z,q,h,color,o={})=>ring(x,y,[r,r],z,[q,q],h,color,{n:8,from:pi/8,to:pi*2.125,...o});
  const spots=(list,x,y,size,flip,color,r=.2)=>panes(list.map(([u,v])=>[[-1,-.7],[-.2,-1],[.9,-.6],[1,.5],[.1,1],[-.9,.6]].map(([a,b])=>[x+(u+a*r)*size*flip,y,(v+b*r)*size])),color);
  // Paths, yards and ponds.
  let art=form([[[[14.6,28.4,.02],[22,28.4,.02],[20.6,18,.02],[24.4,14.6,.02],[33.6,17.6,.02],[33.6,15.4,.02],[25,12.4,.02],[14.8,13,.02],[11.6,10.4,.02],[9.6,11.6,.02],[13,16.4,.02],[11,19,.02],[11,23,.02],[14,24.6,.02]],path,up]])+
   form([[[[14,2.6,.03],[23.6,2.6,.03],[25,11.4,.03],[15,11.8,.03],[12.8,8.6,.03]],sand,up],[[[26,3,.03],[35,3,.03],[35,14.4,.03],[33,14.8,.03],[26.2,12.2,.03]],'#b98f63',up],disc(31.4,11,3,1.9,.05,'#3b93bd',14),[[[1.6,12.6,.03],[5,10.8,.03],[8.6,12.2,.03],[9,15.6,.03],[5.4,17.4,.03],[1.8,16,.03]],'#3b93bd',up]]);
  const cx=6.6,cy=21.6,x=18.4,y=22.2;
  art+=panes([oval(8.4,4.6,6.4,3.4,.02,12),oval(21.4,8.2,2.6,1.7,.04,8),oval(16.4,8,1.5,.7,.04,8),oval(24,10.4,1.4,.6,.04,8),oval(29.6,5.4,2.6,.9,.04,8),oval(28.4,9.7,1.6,.6,.04,8)],shadow)+panes([oval(cx+1.2,cy-.7,4,3.5,.02,10),oval(x+1.3,y-.8,4.2,3.7,.02,10),[[31.4,24.2,.02],[33.8,23.4,.02],[33.8,17.6,.02],[31.4,18.4,.02]]],shadow)+grove([[13.6,1.3,.9],[24.4,1.5,.9],[33.4,1.7,.85]],tone);
  // Bear Mountain: ledges of rock over a dark den.
  const ledge=(points,z,h,c)=>form(prism(points,z,h,i=>c[i%c.length],c[0])),rocks=['#b3a48f','#9c8d79','#a99a84'];
  art+=ledge([[1.4,2],[11.6,1.4],[12.6,4.6],[10.8,7.4],[3.2,7.8],[1,5.4]],0,1.7,rocks)+onFront(4.4,.1,3.4,1.5,7.82,tone('#2a2520'))+ledge([[1.8,1.6],[11.8,1.2],[12.4,4],[9.6,6.2],[2.6,6.4],[1.2,4.4]],1.7,1.2,['#c0b29c','#a59682','#b3a48f'])+
   ledge([[2.2,1.4],[9.8,1],[10.8,3.4],[8,5.2],[2.4,5]],2.9,1.3,['#b3a48f','#978873','#a99a84'])+ledge([[3,1.2],[7.8,1],[8.4,2.8],[6,4],[3,3.6]],4.2,1.4,['#c6b9a5','#a59682','#b7a993']);
  art+=pines([[10.6,1.6,1]],tone)+figure(beasts.bear,8.6,8,'#7a5236',{size:.95,depth:.9});
  // The giraffes, their brick house and the wooden shade.
  art+=form(prism([[15.4,1.6],[22.4,1.6],[22.4,4.4],[15.4,4.4]],0,3,'#a4553c','#7d8c86'))+panes([arch((a,z)=>[a,4.42,z],16.2,0,1.5,2.4),arch((a,z)=>[a,4.42,z],20,0,1.5,2.4)],glass)+form([[[[18,4.4,2.5],[19.8,4.4,2.5],[19.8,5.4,1.9],[18,5.4,1.9]],'#2f9a86',[0,1,1]]]);
  const giraffe=(x,y,size,flip)=>line([[x+.5*size*flip,y-.1,0],[x+.55*size*flip,y,2*size]],tone('#cf9a45'),.34*size)+line([[x+1.35*size*flip,y-.1,0],[x+1.35*size*flip,y,2*size]],tone('#cf9a45'),.34*size)+figure(beasts.giraffe,x,y,'#edb44e',{size,depth:.62*size,flip})+
   spots([[.3,2.2],[.75,2.7],[.8,2.15],[1.25,2.75],[1.35,2.25],[1.5,3.2],[1.72,3.8],[1.9,4.35],[.15,1.3],[1.5,1.4]],x,y+.63*size,size,flip,tone('#9c5a2a'),.17);
  art+=lines([[20.7,8.4],[21.4,8.2],[20.9,9],[21.5,8.9]].map(([x,y])=>[[x,y,0],[x,y,4.7]]),tone('#6b4a30'),.3)+form([...eight(21.1,8.6,2.9,4.6,2.5,5.2,'#8a6242'),disc(21.1,8.6,2.5,2.5,5.2,'#9a7050',8)]);
  art+=giraffe(14.4,8,1.2,1)+giraffe(24.6,10.6,1,-1);
  // The elephants at their pool.
  const elephant=(x,y,size,flip)=>lines([.75,2.1].map(u=>[[x+u*size*flip,y,0],[x+u*size*flip,y,1.2*size]]),tone('#7c888e'),.55*size)+figure(beasts.elephant,x,y,'#9aa7ad',{size,depth:1.15*size,flip})+
   panes([[[2.05,2.6],[2.7,2.55],[2.75,1.7],[2.4,1.35],[2.05,1.7]].map(([u,v])=>[x+u*size*flip,y+1.17*size,v*size])],tone('#7f8c93'))+line([[x+3.05*size*flip,y+1.17*size,1.35*size],[x+3.5*size*flip,y+1.17*size,1.05*size]],tone('#f3ead8'),.2*size)+line([[x+2.95*size*flip,y+1.18*size,2.3*size],[x+2.95*size*flip,y+1.18*size,2.31*size]],tone('#1d2528'),.16*size);
  art+=elephant(27.4,4.6,1.15,1)+elephant(29.9,9,.7,-1)+line([[25.9,12.2,.8],[33,14.9,.8],[35,14.5,.8]],tone('#6b4a30'),.2)+lines([[25.9,12.2],[28.2,13.1],[30.6,14],[33,14.9],[35,14.5]].map(([x,y])=>[[x,y,0],[x,y,1]]),tone('#6b4a30'),.22);
  // Flamingos in the pond.
  art+=grove([[1.7,10,.75]],tone);
  for(const [x,y] of [[3.4,13.4],[5.2,12.7],[6.6,14.2],[4.6,15.2]])art+=lines([[[x,y,.05],[x,y,1]],[[x+.45,y,1.2],[x+.8,y,1.9],[x+.55,y,2.3],[x+.95,y,2.15]]],on('#f08aa6',.95),.13)+line([[x-.15,y,1.1],[x+.3,y,1.25]],on('#f7a3ba',.95),.5);
  // The carousel under its two green roofs.
  art+=grove([[1.8,18.4,.85]],tone)+form([disc(cx,cy,3.5,3.5,.1,'#8f7b66',12)])+form(eight(cx,cy,1.1,.1,1.1,3,i=>i%2?'#c33b3b':'#f0dcb0'));
  for(let i=0;i<9;i++){const a=2*pi*i/9+.2;art+=line([[cx+2.3*Math.cos(a),cy+2.3*Math.sin(a),1.1],[cx+2.3*Math.cos(a)+.5,cy+2.3*Math.sin(a),1.2]],on(['#ffffff','#e9b44c','#6fb7d6'][i%3],.95),.55)}
  art+=lines(Array.from({length:8},(_,i)=>pi/8+pi*i/4).map(a=>[[cx+3.2*Math.cos(a),cy+3.2*Math.sin(a),0],[cx+3.2*Math.cos(a),cy+3.2*Math.sin(a),3]]),tone('#b23a35'),.36)+form([...eight(cx,cy,3.8,2.9,3.8,3.25,glow?'!#ffe19a':'#3f7f6d'),...eight(cx,cy,3.8,3.25,2,4.3,'#a9c6bb')])+form(eight(cx,cy,1.8,4.2,1.8,5.2,i=>i%2?'#7a4a44':glow?'!#ffe19a':'#8a5a52'))+form([...eight(cx,cy,2.1,5.2,.4,6.5,'#a9c6bb'),...eight(cx,cy,.4,6.4,.4,7,'#3f7f6d')]);
  // The pavilion, its sign and the bird that turns with the wind.
  const bird=[[-.9,.5],[-.2,.4],[.2,1.2],[.35,.45],[.95,.3],[.3,0],[-.3,.05]];
  art+=form(eight(x,y,2.9,0,2.9,3.4,i=>i%2?'#6d6048':pane))+lines(Array.from({length:8},(_,i)=>pi/8+pi*i/4).map(a=>[[x+3.6*Math.cos(a),y+3.6*Math.sin(a),0],[x+3.6*Math.cos(a),y+3.6*Math.sin(a),3.2]]),tone('#6d6048'),.3)+form([...eight(x,y,4,3,2.9,3.9,'#c3cfcb'),...eight(x,y,2.9,3.9,1.4,5.4,'#7f97a3')])+form(eight(x,y,1.2,5.3,1.2,6.2,glow?'!#ffe19a':'#5b6f78'))+form(eight(x,y,1.9,6.1,.05,8,'#7f97a3'))+line([[x,y,7.9],[x,y,9.2]],tone('#6f8f86'),.2)+paint(bird.map(([u,v])=>[x+u*1.2,y,9.1+v*1.2]),on('#e07f30'));
  art+=paint(oval(0,0,1.15,1.15,0,14).map(([u,v])=>[x-.1+u,y+3.2,6.7+v]),on('#4b3f8f'))+paint([[-.55,6.2],[-.65,6.8],[-.2,7.3],[.4,7.2],[.55,6.7],[.3,6.3]].map(([u,v])=>[x-.1+u,y+3.22,v]),on('#8f86d6'))+paint([[-2.3,5.3],[2.1,5.3],[2.1,5.85],[-2.3,5.85]].map(([u,v])=>[x+u,y+3.24,v]),on('#4b3f8f'));
  art+=word('ZOO',(u,v)=>[x-2.1+u*.98,y+3.26,3.85+v*.62],tone('#5a2f1c'),.66)+word('ZOO',(u,v)=>[x-2.1+u*.98,y+3.28,3.85+v*.62],on('#f2a33a'),.4);
  // The barn beside the gate.
  const f=frame(24.2,24.2,0);
  art+=grove([[29.4,16,.75]],tone)+form([...block(f,0,0,7.2,5.8,0,3.2,'#8d989b'),[[[24.2,24.2,3.2],[31.4,24.2,3.2],[27.8,24.2,6]],'#8d989b',[0,1,0]]])+lines([[[24.2,24.22,3.2],[31.4,24.22,3.2]],[[27.8,24.22,0],[27.8,24.22,5.8]]],tone('#a58a5f'),.2)+form(pitched(f,-.4,.4,8,6.6,2.9,3.4,'#6d7f88','#8d989b',{across:true}).slice(0,2))+panes([patch((a,z)=>[a,24.23,z],27,3.6,1.6,1)],glass)+panes([patch((a,z)=>[a,24.23,z],25,0,1.6,2.2),patch((a,z)=>[a,24.23,z],29.2,0,1.6,2.2)],tone('#33403f'));
  return art+grove([[2,26.4,.95],[11.4,26.8,.85],[25.4,27.1,.7],[33.2,26.8,.9]],tone)}},
 // Cherry Creek Shopping Center: the brick front with its glass canopy, a pale
 // store on each side, and trees full of lights along First Avenue.
 cherry:{lot:[37,27],ground:'#565f63',scale:1.25,draw({form,tone,glow,lit,pane,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),cream='#e2d7c2',brick='#96523f',roof='#a3a49e',steel='#7d9298',front=y=>(a,z)=>[a,y,z],side=x=>(a,z)=>[x,a,z],sky=glow?'!#ffe19a':'#9fd8df';
  let art=form([[[[0,18.4,.02],[37,18.4,.02],[37,22,.02],[0,22,.02]],'#bcb2a4',up],[[[0,24.36,.02],[37,24.36,.02],[37,24.6,.02],[0,24.6,.02]],'#d9d3c0',up]])+panes([[[35,3,.02],[36.9,2.4,.02],[36.9,16.4,.02],[35,17.2,.02]]],shadow);
  // The long hall under its glass ridge.
  art+=form(prism([[2,3],[35,3],[35,14],[2,14]],0,5.4,'#cdbda6',roof))+form(pitched(frame(5,10.4),0,0,27,3.2,5.4,1.7,sky,sky))+lines([...Array.from({length:15},(_,i)=>[[5+i*27/14,7.2,5.4],[5+i*27/14,8.8,7.1],[5+i*27/14,10.4,5.4]]),[[5,8.8,7.1],[32,8.8,7.1]]],tone('#e9efee',.95),.13);
  // The pale store with the square windows up high.
  art+=form(prism([[1.6,5],[12.4,5],[12.4,17.2],[1.6,17.2]],0,5.8,cream,'#b9b3a6'))+form(prism([[3,6.4],[12.4,6.4],[12.4,16],[3,16]],5.8,2.8,cream,'#c4beb1'))+panes(grid(front(16.02),3.5,6.6,8.4,1.2,8,1,.56,.8),lit?glass:tone('#46555b'))+
   lines([[[1.6,17.22,3.2],[12.4,17.22,3.2]],[[1.6,17.22,4.7],[12.4,17.22,4.7]],[[3,16.02,8.2],[12.4,16.02,8.2]]],tone('#b8aa91'),.16)+panes([patch(front(17.23),2.4,.1,3.4,2.3)],glass)+form([[[[2,17.2,3],[6.2,17.2,3],[6.2,18.4,2.3],[2,18.4,2.3]],'#2f5fae',[0,1,1]]])+panes(grid(front(17.23),7,.2,4.8,2.2,3,1,.72,.9),tone('#8b9aa0'));
  // The other store, with a tall arch of glass.
  art+=form(prism([[25.6,4],[35,4],[35,17.6],[25.6,17.6]],0,7,'#d5c7b4','#b3ab9e'))+form(prism([[27.6,16.6],[33.2,16.6],[33.2,18.2],[27.6,18.2]],0,8,'#e0d4c1','#c4baab'))+paint(arch(front(18.22),28.3,0,4.2,6.6),tone('#f0e7d8',.95))+panes([arch(front(18.24),28.6,0,3.6,6.2)],glass)+
   lines([[[30.4,18.26,0],[30.4,18.26,6.2]],[[28.6,18.26,2.4],[32.2,18.26,2.4]],[[28.6,18.26,4.2],[32.2,18.26,4.2]],[[29.5,18.26,2.4],[29.5,18.26,5.8]],[[31.3,18.26,2.4],[31.3,18.26,5.8]]],tone('#f0e7d8',.9),.16)+panes([5.4,8.4,11.4,14.4].map(a=>arch(side(35.02),a,.4,1.7,4.6)),glass)+line([[35.03,4,5.9],[35.03,17.6,5.9]],tone('#b8a68e',.7),.2);
  // The brick front, its corbels, the name and the doors.
  art+=form(prism([[12.4,11],[25.6,11],[25.6,17.8],[12.4,17.8]],0,7.9,brick,'#8f8a84'))+lines(Array.from({length:26},(_,i)=>[[12.8+i*.5,17.82,6.9],[12.8+i*.5,17.82,7.6]]),tone('#6b382b'),.18)+line([[12.4,17.83,6.6],[25.6,17.83,6.6]],tone('#b9735c'),.2)+
   word('CHERRY CREEK',(u,v)=>[14.55+u*.51,17.84,5.05+v*.56],on('#fff4dc',.98),.26)+panes(grid(front(17.84),14.6,.1,8.8,3,6,1,.86,.94),glow?'#ffd98a':tone('#3f4f57'));
  const tip=[19,14.2,10.6],base=[[15.6,11.4,7.9],[22.4,11.4,7.9],[22.4,17,7.9],[15.6,17,7.9]];
  art+=form([[[base[3],base[2],tip],sky,[0,1,1]],[[base[2],base[1],tip],sky,[1,0,1]]])+lines([[base[3],tip],[base[2],tip],[base[1],tip],[base[3],base[2],base[1]],[[17.3,17,7.9],tip],[[19,17,7.9],tip],[[20.7,17,7.9],tip],[[17.3,15.6,9.25],[20.7,15.6,9.25],[20.7,12.8,9.25]],[[22.4,14.2,7.9],tip]],tone('#eef3f2',.95),.16);
  // The canopy: a glass gable on steel posts.
  const c=frame(14.4,21.4),slope=pitched(c,0,0,9.2,3.6,3,2.1,sky,sky,{across:true});
  art+=lines([[14.6,18.6],[23.4,18.6]].map(([x,y])=>[[x,y,0],[x,y,3]]),tone(steel),.34)+form(slope)+lines([[c(0,0,3),c(4.6,0,5.1),c(9.2,0,3),c(0,0,3)],[c(4.6,0,3),c(4.6,0,5.1),c(4.6,-3.6,5.1)],[c(0,0,3),c(0,-3.6,3)],[c(9.2,0,3),c(9.2,-3.6,3)],...[1.2,2.4].flatMap(o=>[[c(0,-o,3),c(4.6,-o,5.1),c(9.2,-o,3)]]),[c(2.3,0,3),c(2.3,0,4.05)],[c(6.9,0,3),c(6.9,0,4.05)],[c(6.9,0,4.05),c(6.9,-3.6,4.05)]],tone('#eef3f2',.95),.16)+lines([[14.6,21.2],[23.4,21.2]].map(([x,y])=>[[x,y,0],[x,y,3]]),tone(steel,.9),.4);
  // Lamps with banners, trees with lights, and the street.
  for(const [x,hue] of [[12.9,'#d5476a'],[25.4,'#2f8fc4']])art+=lines([[[x,21.4,0],[x,21.4,5.2]],[[x-1.1,21.4,5],[x+1.1,21.4,5]]],tone('#2c3437'),.24)+lines([[[x-1.1,21.4,4.5],[x-1.1,21.4,4.6]],[[x+1.1,21.4,4.5],[x+1.1,21.4,4.6]]],glow?'#fff0c0':tone('#e6e2d2'),.62)+paint([[x+.2,21.4,4.2],[x+1.4,21.4,4.2],[x+1.4,21.4,2],[x+.2,21.4,2]],on(hue));
  const trees=[[3.2,20.4,.85],[7.4,20.6,.8],[10.6,20.2,.7],[27.8,20.6,.8],[31.4,20.4,.85],[34.6,20.6,.75]];
  art+=grove(trees,tone,'#5b9a56')+(glow?lines(trees.flatMap(([x,y,s])=>[[-.6,.1],[-.2,.6],[.3,.2],[.6,-.3],[0,-.4],[.2,.85],[-.5,-.45]].map(([u,v])=>{const p=flatly(x,y,2.5*s,1.55*s)([u,v]);return [p,p]})),'#ffd070',.3):'');
  return art+car(4.6,22.3,'#c9ced0',true)+car(16.4,22.3,'#23282b',true)+car(24.6,22.3,'#b33a35',true)+car(10.4,24.9,'#e9ecec',true)+car(29.4,24.9,'#3b6ea8',true)}},
 // Denver Botanic Gardens: the tropical house under its woven concrete arch,
 // the Science Pyramid, lilies on the Monet Pool and the Japanese garden.
 botanic:{lot:[37,27],ground:'#4f8a52',scale:1.15,draw({form,tone,glow,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),stone='#d6cdbb',concrete='#e2ddd2',path='#cbbfa6';
  let art=form([[[[0,24.2,.02],[37,24.2,.02],[37,26,.02],[0,26,.02]],path,up],[[[13.4,24.4,.02],[16,24.4,.02],[17.2,14.4,.02],[34,14,.02],[34,12.6,.02],[2,12.6,.02],[2,14,.02],[14.4,14.4,.02]],path,up]])+panes([[[25,3.2,.02],[28,2.2,.02],[28,11.4,.02],[25,12.6,.02]],[[34.6,3.8,.02],[36.6,3.2,.02],[36.6,8.6,.02],[34.6,9.6,.02]],oval(33.6,12,2.3,1.5,.03,8)],shadow);
  // The tropical house: glass between ribs that cross like a basket.
  const base=1.1,from=-.365,P=(u,s)=>[3+u,7.8+4.8*s,base+7.4*(1-Math.abs(s)**2.3)],long=22,hues=['#c9e8ea','#c3e5e6','#b8dfdc','#a7d5c6','#93c8a8','#7fb98c','#74b07f','#6aa877'];
  art+=form(prism([[2.6,2.6],[25.4,2.6],[25.4,13],[2.6,13]],0,base,stone,'#a9a497'))+form(hues.map((c,i)=>{const a=from+(1-from)*i/8,b=from+(1-from)*(i+1)/8;return [[P(0,a),P(long,a),P(long,b),P(0,b)],glow?'!'+['#ffe9b0','#ffe7aa','#ffe3a0','#ffdd90','#f4cf7c','#dcc06c','#c7b45f','#b7a856'][i]:c,[0,1,1]]}));
  const weave=dir=>Array.from({length:17},(_,i)=>i*2-(dir>0?10:0)).map(u0=>Array.from({length:19},(_,i)=>[u0+dir*10*i/18,from+(1-from)*i/18]).filter(([u])=>u>=-.01&&u<=long+.01).map(([u,s])=>P(u,s))).filter(l=>l.length>1);
  art+=lines([...weave(1),...weave(-1)],tone(concrete),.3);
  const rim=Array.from({length:25},(_,i)=>P(long,-1+i/12));
  art+=paint([...rim,[25,12.6,base],[25,3,base]],glow?'#ffe3a0':tone('#8fc3b4',.92))+lines([-.6,-.2,.2,.6].map(s=>[[25.02,7.8+4.8*s,base],[25.02,7.8+4.8*s,base+7.4*(1-Math.abs(s)**2.3)]]).concat([[P(long,-.87),P(long,.87)],[P(long,-.6),P(long,.6)]]),tone(concrete,.8),.24)+line(rim,tone(concrete,.95),.62)+line([P(0,from),P(long,from)],tone(concrete),.34);
  art+=panes([1,2,3].map(i=>[[25.42,3.6+i*2.1,.1],[25.42,5+i*2.1,.1],[25.42,5+i*2.1,.95],[25.42,3.6+i*2.1,.95]]),glass);
  // The pyramid: dark honeycomb sides and a glass tip.
  const tip=[31.8,6.4,7.4],b=[[28.6,9.8,0],[34.8,9.8,0],[34.8,3.4,0],[28.6,3.4,0]],mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  art+=form([[[b[0],b[1],tip],'#5f6c77',[0,1,.4]],[[b[1],b[2],tip],'#5f6c77',[1,0,.4]]])+form([[[mix(b[0],tip,.58),mix(b[1],tip,.58),tip],glow?'!#ffe19a':'#a9dbe4',[0,1,.4]],[[mix(b[1],tip,.58),mix(b[2],tip,.58),tip],glow?'!#ffd58a':'#a9dbe4',[1,0,.4]]]);
  const cells=(p,q)=>{const at=(u,v)=>mix(mix(p,q,u),tip,v),out=[];for(let r=0;r<3;r++)for(let i=0;i<5-r;i++){const v=.05+r*.17,u=(i+.5+r*.5)/5;out.push([[-.075,.07],[0,.0],[.075,.07],[.075,.12],[0,.17],[-.075,.12]].map(([a,c])=>at(Math.min(.98,Math.max(.02,u+a)),v+c)))}return out};
  art+=lines([...cells(b[0],b[1]),...cells(b[1],b[2])].map(l=>[...l,l[0]]),tone('#9fb0ba'),.13)+panes([...cells(b[0],b[1]),...cells(b[1],b[2])].filter((_,i)=>i%4===1),glow?'#ffd98a':tone('#8cc6d2'))+paint([[30.6,9.4,0],[32.4,9.4,0],[32.1,8.9,1.7],[30.9,8.9,1.7]].map(([x,y,z])=>[x,y+.45,z]),glow?'#ffe19a':tone('#2c353a'));
  // The Monet Pool, its lilies, and the pavilion beside it.
  const pool=[[19.4,16.2],[23.6,15.2],[32.6,15.4],[35.2,17.8],[34.2,21.8],[29,23.2],[21.4,23],[18.6,20.4]],inner=pool.map(([x,y])=>[27+(x-27)*.94,19.3+(y-19.3)*.9,.09]);
  art+=form(prism(pool,0,.08,stone))+paint(inner,on('#2a5f8c',1))+panes([[21.2,19,.9],[22.6,17,.7],[24.6,21.4,1],[26.4,18.4,.8],[28.6,20.8,.9],[30.6,17.4,.9],[32.4,20,1],[24.2,18.9,.5],[29.8,22,.5],[33.6,18.2,.5],[27.8,16.6,.6]].map(([x,y,r])=>oval(x,y,r,r*.8,.1,9)),on('#5cb45e',1))+lines([[21.3,18.9],[24.7,21.3],[28.5,20.7],[32.3,19.9],[30.5,17.3],[26.3,18.3]].map(([x,y])=>[[x,y,.3],[x+.05,y,.3]]),on('#ff9cc0'),.62)+
   lines([[20.4,17.6],[20.7,17.5],[21,17.7],[33.8,20.8],[34,20.5],[34.2,20.9],[25.4,16.2],[25.7,16.1]].map(([x,y],i)=>[[x,y,.1],[x+(i%3-1)*.2,y,1.7]]),tone('#8fc05a'),.18);
  const col=[[30.9,11.4],[33.5,11.4],[30.9,13.6],[33.5,13.6]];
  art+=form(prism([[30.4,10.8],[34.4,10.8],[34.4,14.4],[30.4,14.4]],0,.2,stone))+col.map(([x,y])=>form(prism([[x,y],[x+.5,y],[x+.5,y+.5],[x,y+.5]],.2,2.3,'#a9a7a1'))).join('')+form([...prism([[30.2,10.6],[34.6,10.6],[34.6,14.6],[30.2,14.6]],2.5,.3,'#b9b6ae'),...pitched(frame(29.9,14.9),0,0,5,4.6,2.8,1.5,'#8f8b86','#8f8b86',{hip:1.9})]);
  // The Japanese garden: a pond among rocks, a tea house and shaped pines.
  const f=frame(2.2,16.8);
  art+=grove([[1.6,13.2,.7]],tone)+form(block(f,0,0,3.6,2.8,.2,1.6,'#a98056'))+panes(grid(onWall(f,.02),.2,.35,3.2,1.2,3,1,.8,.95),glow?'#ffe5a8':tone('#efe6d0'))+form(pitched(f,-.8,.9,5.2,4.6,1.7,1.7,'#5d5550','#5d5550',{hip:1.4}));
  art+=paint([[3,18.6,.04],[6.6,17.6,.04],[11,18,.04],[13,19.8,.04],[11.6,22.4,.04],[6.8,23,.04],[3,21.8,.04]],on('#2f7086',1))+lines([[[6,20.6,.05],[7.6,20.4,.05]],[[9.4,19.4,.05],[10.8,19.2,.05]]],on('#8fd0dc',.9),.16);
  art+=form([[3.4,18.8,.8],[7.2,17.4,.7],[12.6,19,.9],[12.2,21.8,1],[8.4,23.1,.8],[4,22.4,.7]].flatMap(([x,y,r])=>ring(x,y,[r,r*.75],0,[r*.55,r*.4],r*.75,'#bdb9b0',{n:6,from:.3,to:6.583})))+line([[8.6,17.4,.35],[8.8,19.6,.5],[10,20.6,.5],[10.2,22.6,.35]],tone('#8a6242'),.6);
  const shaped=(x,y,s)=>panes([oval(x+.8*s,y-.2*s,1.9*s,1.1*s,.03,8)],shadow)+line([[x,y,0],[x+.3*s,y,1.1*s],[x-.2*s,y,2.1*s],[x+.1*s,y,3*s]],tone('#6b4e35'),.36*s)+[[.9,1.5,1.25],[-.9,2,1.2],[.6,2.7,1.05],[-.1,3.4,.85]].map(([a,h,r])=>{const at=flatly(x+a*s,y,h*s,s);return paint([[-r,0],[-r*.7,.42],[0,.62],[r*.7,.42],[r,0],[r*.6,-.2],[-r*.6,-.2]].map(at),tone('#4d8f4a'))+paint([[r*.1,.6],[r*.7,.42],[r,0],[r*.6,-.2],[-r*.2,-.2]].map(at),tone('#35703a'))}).join('');
  art+=shaped(5.4,24,.8)+shaped(12.6,16.6,.9);
  // Beds of flowers beside the walks.
  const bed=(x,y,w,...hues)=>hues.map((c,r)=>lines(Array.from({length:Math.round(w/.62)},(_,i)=>{const p=[x+i*.62+r%2*.3,y+r*.62,.3];return [p,p]}),on(c,.98),.52)).join('');
  art+=panes([[[2.6,14.6,.03],[13.4,14.9,.03],[13.4,15.9,.03],[7,15.9,.03],[7,14.8,.03]]],tone('#3d6f41'))+bed(7.4,15.2,5.6,'#e85d8a','#f5c542')+bed(17.6,24,16,'#c64fb0')+bed(1.6,26.4,34,'#f5c542')+bed(1.6,23.7,1.6,'#e85d8a');
  return art+grove([[26.6,12,.6],[35.6,24.6,.7]],tone)}},
 // The Shops at Northfield: Main Street between its round tower and the tall
 // glass corner, with the art deco theater at the far end.
 northfield:{lot:[36,28],ground:'#565f63',scale:1.15,draw({form,tone,tint,glow,pane,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),cream='#e4d6bb',buff='#cfb48c',brick='#9c5240',slate='#5d6b74';
  let art=form([[[[0,23.8,.02],[36,23.8,.02],[36,28,.02],[0,28,.02]],'#b9ad9c',up],[[[13.6,8,.03],[22.6,8,.03],[22.6,28,.03],[13.6,28,.03]],'#c8b79d',up]])+panes([0,1,2,3,4,5,6].flatMap(i=>[[[13.6,9+i*2.8,.04],[22.6,9+i*2.8,.04],[22.6,9.9+i*2.8,.04],[13.6,9.9+i*2.8,.04]]]),tone('#a9604a'))+panes([[[17.4,8,.05],[18.8,8,.05],[18.8,28,.05],[17.4,28,.05]]],tone('#8d9a96'))+panes([[[33.6,9,.02],[35.8,8.4,.02],[35.8,21.8,.02],[33.6,22.6,.02]]],shadow);
  // The theater closes the street: stepped walls, a marquee and a lit fin.
  const t=frame(5,7.4),face=onWall(t,.03);
  art+=form(block(t,0,0,26,6,0,7.4,buff,'#97938b'))+form(block(t,7.6,.6,12.4,5,0,9.2,cream,'#a9a399'))+form(block(t,9.8,1,8,4,0,10.8,cream,'#a9a399'))+lines([10.4,11,16.4,17].map(a=>[t(a,1.03,3.4),t(a,1.03,10.6)]).concat([8.2,8.8,18.8,19.4].map(a=>[t(a,.63,3.4),t(a,.63,9)])),tone('#b56a4c'),.22);
  art+=form(block(t,12.6,1.9,2.4,1.2,3.2,10.4,tint))+panes([patch(onWall(t,1.93),13,4,1.6,9.2)],glow?'#ffdf8f':tone('#f0e3c6'))+lines([4.6,6.2,7.8,9.4,11,12.4].map(z=>[t(13.1,1.96,z),t(14.5,1.96,z)]),on('#d8323f'),.3)+panes(grid(onWall(t,1.03),10,.1,7.6,2.3,5,1,.86,.94),glass)+form(block(t,8.4,3.4,10.8,3.2,2.7,1.3,'#2c3439','#4a545a'))+lines([[t(8.4,3.43,2.8),t(19.2,3.43,2.8)],[t(8.4,3.43,3.9),t(19.2,3.43,3.9)]],on('#ffd76a'),.16)+
   word('HARKINS',(u,v)=>t(9.05+u*.94,3.45,3+v*.36),on('#ffffff',.98),.24);
  // The shops on the left, up to the round tower on the corner.
  const f=frame(1.8,23.4),s=frame(12.6,23,Math.PI/2);
  art+=shop(s,10.2,0,2.4,6,5.4,slate,{awning:'#e0a840',trim:'#cfd4d3'})+shop(s,5.8,0,4.4,6,6.6,brick,{floors:2,cols:3,awning:'#2f7d6b'})+shop(s,1.4,0,4.4,6,5.6,cream,{awning:tint});
  art+=shop(f,0,0,4.6,14,5.8,brick,{floors:2,cols:3,arched:true,awning:'#2f5f8f'})+shop(f,4.6,0,4.8,12,5,buff,{awning:'#b8433f'});
  const round=(r,z,q,h,color,n=16)=>ring(12.4,22.4,[r,r],z,[q,q],h,color,{n});
  art+=form(round(2.5,0,2.5,2.6,i=>i%4===3?cream:pane))+form(round(2.5,2.6,2.5,8.6,cream))+panes(Array.from({length:9},(_,i)=>i).flatMap(i=>{const a=-.35+i*.32,b=a+.2;return [3.2,5.8].map(z=>[[a,z],[b,z],[b,z+2],[a,z+2]].map(([w,h])=>[12.4+2.53*Math.cos(w),22.4+2.53*Math.sin(w),h]))}),glass)+form([...round(2.9,2.4,2.9,2.8,tint),...round(2.9,2.8,2.45,2.8,tint)])+form([...round(2.8,8.6,2.8,9.1,'#8d5140'),...round(2.8,9.1,1.8,9.1,'#a8604a')])+form(round(1.9,9.1,1.9,10.4,glow?'!#ffe19a':'#9fc3c9'))+form([...round(2.7,10.4,2.7,10.7,slate),...round(2.7,10.7,.05,12,slate)])+line([[12.4,22.4,11.9],[12.4,22.4,13.6]],tone('#c9d0d2'),.18);
  // Strings of lights over the walk, planters with trees, and benches.
  const strings=[12.4,16,19.6].map(y=>Array.from({length:13},(_,i)=>[13.2+i*.78,y+i*.06,5.4-1.1*Math.sin(Math.PI*i/12)]));
  for(const [x,y] of [[15.6,12],[20.6,12.6],[15.6,17.6],[20.6,18.2]])art+=form(prism([[x-.9,y-.9],[x+.9,y-.9],[x+.9,y+.9],[x-.9,y+.9]],0,.6,'#d8d0c0','#6a8a4c'))+line([[x,y,.6],[x,y,1.9]],tone('#6b4e35'),.32)+paint([[-1,0],[-.75,.72],[-.1,1],[.65,.78],[1,.1],[.75,-.62],[.05,-.9],[-.7,-.66]].map(flatly(x,y,2.9,1.25)),tone('#5a9a55',.84))+paint([[-1,0],[-.75,.72],[-.1,1],[.3,.62],[-.32,.36],[-.62,-.12]].map(flatly(x,y,2.9,1.25)),tone('#5a9a55',1.04))+paint([[.65,.78],[1,.1],[.75,-.62],[.05,-.9],[-.7,-.66],[-.1,-.4],[.42,.05]].map(flatly(x,y,2.9,1.25)),tone('#5a9a55',.62));
  art+=lines(strings,tone('#30383b'),.1)+lines(strings.flat().filter((_,i)=>i%2===1).map(p=>[p,p]),on('#ffe6a0',.98),.42);
  // The shops on the right, and the glass corner under its rising roof.
  const g=frame(23.6,23.4),side=x=>(a,z)=>[x,a,z];
  art+=shop(g,4.4,0,5.6,14.6,5.4,brick,{awning:'#e0a840',floors:2,cols:4})+panes(grid(side(33.62),9.4,.3,13.4,2.2,6,1,.7,.95),glass)+panes(grid(side(33.62),9.4,3,13.4,1.7,8,1,.45,.8),glass);
  const wall=[[22.8,17],[28,17],[28,22.2],[25.6,24.4],[22.8,24.4]],high=([x,y])=>6.4+(x-22.8)*.2+(y-17)*.34;
  art+=form(wall.map((p,i)=>{const q=wall[(i+1)%5];return [[[...p,0],[...q,0],[...q,high(q)],[...p,high(p)]],i>1&&i<4?pane:cream,[[0,-1],[1,0],[1,1],[0,1],[-1,0]][i].concat(0)]}))+lines([[25.6,24.44],[28.04,22.2],[22.8,24.44],[24.2,24.44],[26.8,23.35]].map(([x,y])=>[[x,y,0],[x,y,high([x,y])]]).concat([2.6,5].map(z=>[[22.8,24.45,z],[25.62,24.45,z],[28.05,22.2,z]])),tone('#e9efee',.95),.2);
  const top=[[22.2,16.4],[28.9,16.4],[28.9,22.9],[26.1,25.4],[22.2,25.4]];
  art+=form([[top.map(p=>[...p,high(p)+.4]),tint,[0,0,1]],...[1,2,3].map(i=>[[[...top[i],high(top[i])],[...top[(i+1)%5],high(top[(i+1)%5])],[...top[(i+1)%5],high(top[(i+1)%5])+.4],[...top[i],high(top[i])+.4]],cream,[[1,0],[1,1],[0,1]][i-1].concat(0)])]);
  return art+grove([[3,26,.75],[8,26.2,.7],[29.4,25.8,.75],[33.6,25.6,.75]],tone)}}
}));
