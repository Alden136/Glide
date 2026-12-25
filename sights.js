// Major places stand on the map as small 3D models. A place names its model in
// the city's file as `look`, with a color of its own where it has one.
const sightModel=(()=>{
const {solid,onTop,onFront,onSide,paint,at}=blocks,up=[0,0,1],shadow='#05090b66';
// A band between two level ovals: a wall, a slope or a flat ring.
const ring=(cx,cy,[ax,ay],za,[bx,by],zb,color,{n=20,from=0,to=2*Math.PI,inside=false}={})=>Array.from({length:n},(_,i)=>{
 const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,m=(a+b)/2,s=inside?-1:1;
 return [[[cx+ax*Math.cos(a),cy+ay*Math.sin(a),za],[cx+ax*Math.cos(b),cy+ay*Math.sin(b),za],[cx+bx*Math.cos(b),cy+by*Math.sin(b),zb],[cx+bx*Math.cos(a),cy+by*Math.sin(a),zb]].slice(0,bx+by<.1?3:4),
  typeof color==='function'?color(i):color,za===zb?up:[Math.cos(m)*s,Math.sin(m)*s,.01]];
});
const oval=(cx,cy,rx,ry,z,n=20)=>Array.from({length:n},(_,i)=>[cx+rx*Math.cos(2*Math.PI*i/n),cy+ry*Math.sin(2*Math.PI*i/n),z]);
const disc=(cx,cy,rx,ry,z,color,n)=>[oval(cx,cy,rx,ry,z,n),color,up];
const lines=(list,color,width)=>'<path fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" d="'+list.map(points=>'M'+points.map(p=>solid(...p).map(v=>+v.toFixed(2)).join(' ')).join('L')).join('')+'"/>';
const line=(points,...style)=>lines([points],...style);
// A roof with its ridge along the front.
const gable=(x,y,w,d,z,h,color,wall=color)=>[
 [[[x,y,z],[x+w,y,z],[x+w,y+d/2,z+h],[x,y+d/2,z+h]],color,[0,-1,1]],[[[x,y+d,z],[x+w,y+d,z],[x+w,y+d/2,z+h],[x,y+d/2,z+h]],color,[0,1,1]],
 [[[x+w,y,z],[x+w,y+d,z],[x+w,y+d/2,z+h]],wall,[1,0,0]]];

// Letters of a few strokes, one wide and two tall.
const letters={C:[[[1,0],[0,0],[0,2],[1,2]]],O:[[[0,0],[1,0],[1,2],[0,2],[0,0]]],L:[[[0,0],[0,2],[1,2]]],R:[[[0,2],[0,0],[1,0],[1,1],[0,1]],[[.4,1],[1,2]]],A:[[[0,2],[.5,0],[1,2]],[[.2,1.3],[.8,1.3]]],D:[[[0,0],[.7,0],[1,.5],[1,1.5],[.7,2],[0,2],[0,0]]],B:[[[0,0],[.8,0],[.8,1],[0,1],[0,0]],[[0,1],[1,1],[1,2],[0,2],[0,1]]],U:[[[0,0],[0,2],[1,2],[1,0]]],F:[[[1,0],[0,0],[0,2]],[[0,1],[.8,1]]],E:[[[1,0],[0,0],[0,2],[1,2]],[[0,1],[.8,1]]],S:[[[1,0],[0,0],[0,1],[1,1],[1,2],[0,2]]],N:[[[0,2],[0,0],[1,2],[1,0]]],V:[[[0,0],[.5,2],[1,0]]],T:[[[0,0],[1,0]],[[.5,0],[.5,2]]],I:[[[.5,0],[.5,2]]],M:[[[0,2],[0,0],[.5,1],[1,0],[1,2]]],' ':[]};
const word=(text,put,color,width)=>[...text].map((ch,i)=>lines(letters[ch].map(s=>s.map(([a,b])=>put(i*1.5+a,2-b))),color,width)).join('');

// A small searchlight that shines from the top.
const spotlight=(x,y,z,glow,box)=>box(x-.6,y-.5,1.2,1,.6,'#8b979b','#c3ccca',z)+(glow?onTop(x-.6,y-.5,1.2,1,z+.6,'#fffbe0'):'');
// `beams` is where the searchlights of a place with night games or shows stand.
// Each model: its lot, the ground, how large it looks and what stands there.
const sights={
 // Empower Field: navy seats under a steel ring that rises along the far side
 // and dips at the ends, silver walls and the sponsor's blue roofs.
 mile:{lot:[38,33],ground:'#7b7872',scale:1.5,beams:[[3.7,9.8,7],[34.3,9.8,7]],draw({form,tone,tint,glow,tree,lit}){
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
 // Folsom Field from the west: a horseshoe of seats that opens to a sandstone
 // hall with the video board, under the tall stand with its glass club levels.
 folsom:{lot:[39,31],ground:'#5d6a5c',scale:1.45,beams:[[9.8,27.9,11],[35.6,20.1,10]],draw({form,tone,tint,glow,lit,tree,pine,box}){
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
 // Canvas Stadium from the east: a slate tower of glass over green seats, with
 // plain metal bleachers around the south end and the north end open.
 canvas:{lot:[41,33],ground:'#5f6a63',scale:1.45,beams:[[18.8,6.1,12.4],[27.2,6.1,12.4]],draw({form,tone,glow,lit,tree,pine,box}){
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
 ballpark:{lot:[29,27],ground:'#38454a',scale:1.25,beams:[[2.4,4,11.5],[26.6,4,11.5]],draw({form,tone,tint,glow,masts}){
  const x=14.5,y=12.5,arc={from:Math.PI*.93,to:Math.PI*2.07,n:13},grass=glow?1.3:1;
  let art=masts([[2.4,4],[26.6,4]],11)+form([disc(x,y,11.4,11.4,.1,'#2f7d45'),disc(x,y,8.6,8.6,.12,'#3d9455')]);
  const base=(r,z,fill)=>paint([[x,y-1-r,z],[x+r,y-1,z],[x,y-1+r,z],[x-r,y-1,z]],fill);
  art+=base(4.9,.13,tone('#b9794a',grass))+base(3.2,.14,tone('#4aa65a',grass))+form([disc(x,y-1,.9,.9,.15,'#b9794a',8)]);
  for(const [a,b] of [[0,-4.1],[4.1,0],[0,4.1],[-4.1,0]])art+=onTop(x+a-.4,y-1+b-.4,.8,.8,.16,'#ffffff');
  const end=(a,s)=>{const c=Math.cos(a),r=Math.sin(a);return [[[x+9*c,y+9*r,.3],[x+12.6*c,y+12.6*r,4.8],[x+12.8*c,y+12.8*r,0],[x+9*c,y+9*r,0]],'#8d4a33',[s*r,-s*c,0]]};
  art+=form([...ring(x,y,[9,9],.3,[11,11],2.6,'#2f6b50',{...arc,inside:true}),...ring(x,y,[11,11],2.6,[12.3,12.3],4.4,'#2f6b50',{...arc,inside:true}),...ring(x,y,[12.3,12.3],4.4,[12.6,12.6],4.8,tint,{...arc,inside:true}),
   ...ring(x,y,[12.6,12.6],4.8,[13.2,13.2],4.8,'#e2d3bd',arc),...ring(x,y,[12.9,12.9],0,[13.2,13.2],4.8,i=>i%2?'#a5573b':'#b8674a',arc),end(arc.from,-1),end(arc.to,1),
   ...ring(x,y,[11.4,11.4],0,[11.4,11.4],1.3,'#1f5a3a',{from:Math.PI*.09,to:Math.PI*.91,n:9}),...ring(x,y,[11.4,11.4],1.3,[11.9,11.9],1.3,tint,{from:Math.PI*.09,to:Math.PI*.91,n:9})]);
  return art+masts([[2.4,23],[26.6,23]],11)}},
 arena:{lot:[27,24],ground:'#414f54',scale:1.15,beams:[[10.4,11.5,8.9],[16.6,11.5,8.9]],draw({form,tint,pane,box,glow}){
  const x=13.5,y=11.5;
  return form([disc(x+1.8,y-1,11.5,10,0,'!'+shadow),...ring(x,y,[10.6,9.2],0,[10.6,9.2],1.6,'#7e8f94'),...ring(x,y,[10.6,9.2],1.6,[11,9.6],4.6,i=>i%3?pane:'#c3ccca',{n:30}),...ring(x,y,[11,9.6],4.6,[11.6,10.2],5.6,tint),
   ...ring(x,y,[11.6,10.2],5.6,[8,7],7.3,'#dfe6e4'),...ring(x,y,[8,7],7.3,[3.6,3.2],8.3,'#f0f4f2'),disc(x,y,3.6,3.2,8.3,tint)])+[-3.1,3.1].map(k=>spotlight(x+k,y,8.2,glow,box)).join('')+box(x-3,y+8.4,6,2.4,2.8,'#c3ccca',tint)+onFront(x-2.4,.2,4.8,1.9,y+10.8,pane.replace('!',''))}},
 soccer:{lot:[31,23],ground:'#38454a',scale:1.2,beams:[[2,2,10.5],[29,2,10.5]],draw({form,tone,tint,glow,masts}){
  const grass=glow?1.3:1;let art=masts([[2,2],[29,2]],10);
  // A stand slopes down to the grass.
  const back=[[6,6,.4],[25,6,.4],[25,1.6,4.2],[6,1.6,4.2]];
  art+=form([[back,tint,[0,1,1]],[[[25,6,0],[25,6,.4],[25,1.6,4.2],[25,1.6,0]],'#9fabad',[1,0,0]]]);
  art+=form([[[[5.6,7,.4],[5.6,17,.4],[2,17,3.4],[2,7,3.4]],tint,[1,0,1]],[[[5.6,17,.4],[2,17,3.4],[2,17,0],[5.6,17,0]],'#c3ccca',[0,1,0]]]);
  art+=onTop(6,6.4,19,11,.05,tone('#3f8f4c',grass));for(let i=0;i<4;i++)art+=onTop(6+i*4.75,6.4,2.4,11,.06,tone('#4aa65a',grass));
  const box=(x,y,w,d)=>line([[x,y,.1],[x+w,y,.1],[x+w,y+d,.1],[x,y+d,.1],[x,y,.1]],'#ffffffcc',.22);
  art+=box(6.6,7,17.8,9.8)+box(6.6,9.6,2.8,4.6)+box(21.6,9.6,2.8,4.6)+line([[15.5,7,.1],[15.5,16.8,.1]],'#ffffffcc',.22)+line([...oval(15.5,11.9,2.1,2.1,.1,14),[17.6,11.9,.1]],'#ffffffcc',.22);
  art+=form([[[[25.4,7,.4],[25.4,17,.4],[28.8,17,3],[28.8,7,3]],tint,[-1,0,1]],[[[28.8,7,0],[28.8,17,0],[28.8,17,3],[28.8,7,3]],'#c3ccca',[1,0,0]],[[[25.4,17,0],[25.4,17,.4],[28.8,17,3],[28.8,17,0]],'#c3ccca',[0,1,0]]]);
  art+=form([[[[6,17.8,.4],[25,17.8,.4],[25,20.6,2],[6,20.6,2]],tint,[0,-1,1]],[[[6,20.6,0],[25,20.6,0],[25,20.6,2],[6,20.6,2]],'#c3ccca',[0,1,0]],[[[25,17.8,0],[25,17.8,.4],[25,20.6,2],[25,20.6,0]],'#c3ccca',[1,0,0]]])+onFront(6,1.2,19,.5,20.62,tone(tint));
  // A roof over the main stand.
  art+=form([[[[6,.8,6],[25,.8,6],[25,5,5.2],[6,5,5.2]],'#eef2f0',[0,0,1]],[[[6,5,4.8],[25,5,4.8],[25,5,5.2],[6,5,5.2]],tint,[0,1,0]],[[[25,.8,5.6],[25,5,4.8],[25,5,5.2],[25,.8,6]],tint,[1,0,0]]]);
  return art+masts([[2,21],[29,21]],10)}},
 fields:{lot:[32,25],ground:'#3f6b46',scale:1.15,beams:[[16,1.6,10.5],[16,23.6,10.5]],draw({form,tone,tree,masts,box,glow}){
  let art=tree(2.4,2.2)+tree(6,1.6,.8)+tree(29.5,2)+masts([[16,1.6]],10);
  for(const [x,y] of [[2.5,4],[17,4],[2.5,14.6],[17,14.6]]){
   art+=onTop(x,y,12.6,8.4,.04,tone('#4fae60',glow?1.3:1))+onTop(x+3.15,y,3.15,8.4,.05,tone('#5bbb6b',glow?1.3:1))+onTop(x+9.45,y,3.15,8.4,.05,tone('#5bbb6b',glow?1.3:1));
   art+=line([[x+.5,y+.5,.1],[x+12.1,y+.5,.1],[x+12.1,y+7.9,.1],[x+.5,y+7.9,.1],[x+.5,y+.5,.1]],'#ffffffcc',.24)+line([[x+6.3,y+.5,.1],[x+6.3,y+7.9,.1]],'#ffffffcc',.24)+line([...oval(x+6.3,y+4.2,1.5,1.5,.1,10),[x+7.8,y+4.2,.1]],'#ffffffcc',.24);
   for(const g of [.5,12.1])art+=line([[x+g,y+2.9,0],[x+g,y+2.9,1.6],[x+g,y+5.5,1.6],[x+g,y+5.5,0]],'#ffffff',.32);
  }
  return art+box(14.6,11.6,2.8,2.4,2,'#c3ccca','#ff7a3d')+tree(1.5,13.2,.8)+tree(30.7,13.4,.8)+masts([[16,23.6]],10)}},
 wheel:{lot:[28,20],ground:'#465359',scale:1.05,draw({form,tone,tint,glow,lit,open,box,tree}){
  const x=10.5,z=9,r=7.6,y=10,rim=(r,n=28)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(2*Math.PI*i/n),y,z+r*Math.sin(2*Math.PI*i/n)]),on=hex=>glow?hex:tone(hex);
  // A coaster behind, the wheel, then tents.
  const track=Array.from({length:25},(_,i)=>[1.5+i*1.04,3,3.6+2.7*Math.sin(i*.62)+(i>14?1.6:0)]);
  let art=track.filter((_,i)=>i%2===0).map(([a,b,c])=>line([[a,b,0],[a,b,c]],tone('#c3ccca',.8),.18)).join('')+line(track,on('#ff7a3d'),.7)+tree(26,5.5,.9);
  // The lookout tower: a white lattice, a wide deck under a red cabin and a spire.
  const px=17.4,py=6.2,half=1.25,top=23.5,step=top/9,steel=on('#eef2f0'),legs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[px+a*half,py+b*half]);
  const braces=(from,to)=>Array.from({length:9},(_,i)=>[[[...from,i*step],[...to,(i+1)*step]],[[...to,i*step],[...from,(i+1)*step]],[[...from,(i+1)*step],[...to,(i+1)*step]]]).flat();
  art+=form([disc(px+3,py-1.2,3.6,1.6,.02,'!'+shadow,10)])+lines([...braces(legs[0],legs[1]),...braces(legs[0],legs[3])],tone('#9fb0b4'),.16)+lines([[[...legs[0],0],[...legs[0],top]]],tone('#9fb0b4'),.32)+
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
  for(const [tx,ty,c] of [[23.4,10,'#ff7a3d'],[22.6,16,tint]])art+=form([...ring(tx,ty,[2.3,2.3],0,[2.3,2.3],2,'#f0f4f2',{n:10}),...ring(tx,ty,[2.8,2.8],2,[.02,.02],4.8,i=>i%2?'#f0f4f2':c,{n:10})]);
  return art+box(4,15.6,4,2.4,2,'#c3ccca','#ff6fa8')}},
 zoo:{lot:[27,21],ground:'#47794e',scale:1,draw({form,tone,box,tree,glow}){
  const lamp=(x,y)=>(glow?form([disc(x,y,2.6,2,.06,'!#ffdc7a38',12)]):'')+line([[x,y,0],[x,y,3.6]],tone('#dfe6e4'),.3)+box(x-.5,y-.5,1,1,1,'#f0f4f2','#f0f4f2',3.4)+(glow?onFront(x-.5,3.4,1,1,y+.5,'#ffdc7a'):'');
  let art=tree(3,2.6)+tree(8.5,2,1.1)+tree(24.5,2.6,1.1)+form([disc(20.5,14.2,4.4,3.2,.05,'#2f8fc4'),disc(6.5,11.5,5.6,4.6,.04,'#c9a46b')]);
  // A giraffe.
  const g='#f0b548',spot='#a8642c';
  for(const [a,b] of [[14.6,5],[16.4,5],[14.6,8.2],[16.4,8.2]])art+=box(a,b,.6,.6,3.2,g);
  art+=box(14.4,4.8,2.8,4.2,2,g,g,3.2)+onFront(14.8,3.7,.8,.8,9.01,tone(spot))+onFront(16.1,4.2,.7,.7,9.01,tone(spot))+onSide(5.4,3.8,.9,.9,17.21,tone(spot,.7))+onSide(7.2,3.6,.9,.9,17.21,tone(spot,.7));
  art+=box(15.3,8.4,1,1.1,6.6,g,g,4.8)+onFront(15.45,6.2,.6,.6,9.51,tone(spot))+onFront(15.6,8.2,.6,.6,9.51,tone(spot))+box(14.95,8.5,1.7,2.3,1.3,g,g,11)+box(15.05,8.7,.3,.3,.9,spot,spot,12.3)+box(16.2,8.7,.3,.3,.9,spot,spot,12.3);
  // An elephant.
  const e='#a3b0b6';
  for(const [a,b] of [[4.4,7],[7,7],[4.4,10.4],[7,10.4]])art+=box(a,b,1.2,1.2,2.2,e);
  art+=box(4.2,6.8,4.2,5.2,3.4,e,e,2)+onFront(3,3.6,1.6,2.6,12.2,tone(e,.76))+onFront(8,3.6,1.6,2.6,12.2,tone(e,.76))+box(4.8,12,3,1.8,3,e,e,3.2)+box(5.85,13.8,.9,.8,4.6,e,e,.4)+onFront(5,3,.35,1.5,13.9,'#fff6e0')+onFront(7.25,3,.35,1.5,13.9,'#fff6e0')+onFront(5.1,4.9,.4,.4,13.82,'#14191b')+onFront(7.1,4.9,.4,.4,13.82,'#14191b');
  // The way in.
  art+=tree(24.8,17,.9)+tree(2,18.4,.8)+box(10.4,18.6,.8,.8,4,'#ff7a3d')+box(16.6,18.6,.8,.8,4,'#ff7a3d')+box(10,18.5,7.8,1,1.6,'#ffc814','#ffc814',3.6);
  if(glow)art+=onFront(10.4,3.9,7,1,19.52,'#fff3c4');
  return art+lamp(9,16.4)+lamp(19.4,19)}},
 museum:{lot:[29,20],ground:'#4d6b50',scale:1.05,draw({form,tone,tint,box,tree,pane}){
  const stone='#dccfb4',glass=pane.replace('!','');
  let art=box(2.6,2.4,23.6,8.4,5.6,stone,'#b9ad95')+form([...ring(14.4,6.4,[3.6,3.2],5.6,[3.6,3.2],6.8,stone,{n:16}),...ring(14.4,6.4,[3.6,3.2],6.8,[2.6,2.3],8.7,tint,{n:16}),...ring(14.4,6.4,[2.6,2.3],8.7,[.02,.02],9.7,tint,{n:16})]);
  for(const x of [3.6,6,21,23.4])art+=onFront(x,1.2,1.5,3.2,10.81,glass);
  for(let i=3;i>0;i--)art+=box(8.4-i*.5,10.8,12+i,2.6+i*.8,.45*(4-i),stone);
  art+=onFront(9,1.3,10.8,4.3,10.82,tone('#5b4f3f'))+onFront(13,1.3,2.8,3.4,10.83,glass);
  for(let i=0;i<5;i++)art+=box(8.9+i*2.45,12,1,1,4.2,'#f1e8d4','#f1e8d4',1.3);
  art+=box(8.2,10.8,12.4,2.6,.8,stone,stone,5.5)+form([[[[8.2,13.4,6.3],[20.6,13.4,6.3],[14.4,13.4,8.8]],'#f1e8d4',[0,1,0]],[[[20.6,13.4,6.3],[20.6,10.8,6.3],[14.4,10.8,8.8],[14.4,13.4,8.8]],stone,[1,0,1]],[[[8.2,13.4,6.3],[8.2,10.8,6.3],[14.4,10.8,8.8],[14.4,13.4,8.8]],stone,[-1,0,1]]]);
  return art+tree(3.6,16,.9)+tree(25.4,16,.9)}},
 garden:{lot:[27,20],ground:'#47794e',scale:.95,draw({form,tone,tree,box,glow}){
  // A long glasshouse, rounded on top, and rows of flowers.
  const x=4,y=2.6,w=17,r=3.6,glass=glow?'!#ffe9a8':'#a9e2e6',arc=Array.from({length:9},(_,i)=>[y+r-r*Math.cos(Math.PI*i/8),1.4+r*1.15*Math.sin(Math.PI*i/8)]);
  let art=tree(24.6,3.4,1.1)+tree(1.8,4,.9)+box(x,y,w,2*r,1.4,'#e9eeec')+form([...arc.slice(1).flatMap(([b,z],i)=>{const [a,q]=arc[i];return [0,1,2,3,4].map(k=>[[[x+k*w/5,a,q],[x+(k+1)*w/5,a,q],[x+(k+1)*w/5,b,z],[x+k*w/5,b,z]],glass,[0,(a+b)/2-y-r,.6]])}),[arc.map(([b,z])=>[x+w,b,z]),glass,[1,0,0]]]);
  for(let k=0;k<6;k++)art+=line(arc.slice(2).map(([b,z])=>[x+k*w/5,b,z]),tone('#ffffff'),.28);
  for(const i of [4,6])art+=line([[x,...arc[i]],[x+w,...arc[i]]],tone('#ffffff'),.24);
  art+=onFront(x+w/2-1.1,0,2.2,2.6,y+2*r+.02,tone('#2d4a45'));
  for(const [i,color] of ['#ff6fa8','#ffc814','#b07cff','#ff7a3d'].entries())for(const s of [2.4,14.8])art+=box(s,11+i*2.1,9.8,1.2,.7,'#2f6b3c',color);
  return art}},
 mall:{lot:[33,25],ground:'#38454a',scale:1.15,draw({tone,tint,box,car,pane,form,lit}){
  const glass=pane.replace('!','');
  let art=box(1.6,1.6,29.6,10,4.8,'#d9d4c8','#9aa5a6');
  for(const x of [3.6,8,22.4,26.8])art+=onTop(x,4,2.6,5,4.85,lit?'#ffe9a8':tone('#a9e2e6'));
  for(const [x,color] of [[2.6,'#1fd6a0'],[7.6,'#ff7a3d'],[21,'#5fb4ff'],[26,'#ff6fa8']])art+=onFront(x,.3,4.2,2.3,11.62,glass)+form([[[[x-.2,11.6,3.4],[x+4.4,11.6,3.4],[x+4.4,13,2.7],[x-.2,13,2.7]],color,[0,1,1]]]);
  art+=box(12.8,1.8,7,10.8,7.4,tint,'#e9eeec')+onFront(13.6,.2,5.4,4.6,12.62,glass)+onFront(16.2,.2,.24,4.6,12.63,tone('#dfe6e4'))+onFront(14.4,5.6,3.8,.9,12.62,'#ffffff');
  for(let i=0;i<10;i++)art+=onTop(2+i*3.2,17.4,.16,5.6,0,tone('#dfe6e4',.8));
  for(const [i,color] of [[0,'#5fb4ff'],[1,'#f0f4f2'],[3,'#ffc814'],[5,'#1fd6a0'],[6,'#ff7a3d'],[8,'#f0f4f2']])art+=car(2.7+i*3.2,18.4,color);
  return art}},
 street:{lot:[30,18],ground:'#75604f',scale:1.1,draw({form,tone,box,tree,pane,lit}){
  const glass=pane.replace('!','');let art='';
  for(const [x,w,h,wall,awning] of [[1.4,5.4,6.2,'#b8674a','#1fd6a0'],[6.8,5,7.6,'#d9c08f','#ff7a3d'],[11.8,6,5.8,'#8d4a33','#ffc814'],[17.8,5,8,'#c3ccca','#ff6fa8'],[22.8,5.6,6.4,'#b8674a','#5fb4ff']]){
   art+=box(x,1.6,w,7,h,wall,'#6b7678')+onFront(x,h-.6,w,.6,8.61,tone('#f1e8d4'))+onFront(x+.5,.3,w-1,2,8.61,glass);
   for(let i=0;i<3;i++)art+=onFront(x+.7+i*(w-1.4)/3+.15,h-2.5,(w-1.4)/3-.4,1.4,8.61,lit?i===1?'#33474d':glass:tone('#a9e2e6'));
   for(let i=0;i<4;i++)art+=form([[[[x+.2+i*(w-.4)/4,8.6,3.3],[x+.2+(i+1)*(w-.4)/4,8.6,3.3],[x+.2+(i+1)*(w-.4)/4,10.1,2.5],[x+.2+i*(w-.4)/4,10.1,2.5]],i%2?'#f0f4f2':awning,[0,1,1]]]);
  }
  art+=tree(4,13.4,.85)+tree(25.6,13.4,.85);
  return art+form([...ring(15,13.6,[2.8,2.2],0,[2.8,2.2],.8,'#dfe6e4',{n:14}),disc(15,13.6,2.8,2.2,.8,'#dfe6e4',14),disc(15,13.6,2.3,1.75,.82,'#5fd0ff',14)])+line([[15,13.6,.8],[15,13.6,3]],'#dff5ff',.6)}},
 lake:{lot:[33,24],ground:'#47794e',scale:1.15,draw({form,tone,tint,pine,box}){
  let art='';
  if(tint)for(const [x,w,h] of [[1,9,5],[8,10,7],[16,9,5.4],[22.5,9.5,6.6]])art+=form([[[[x,5,0],[x+w,5,0],[x+w*.62,2.4,h],[x+w*.3,2.4,h*.86]],tint,[0,1,1]],[[[x+w,5,0],[x+w-1,1,0],[x+w*.62,2.4,h]],tint,[1,0,.4]]]);
  else for(const [x,y,s] of [[2.6,2.6,1.2],[5.6,1.8,1],[27,2,1.1],[30.4,3.4,1.3],[23.6,1.8,.9]])art+=pine(x,y,s);
  const shore=(g,z)=>[[4,8],[9,5.6],[17,6.4],[25,5.4],[30,9],[29,15],[24,19.6],[16,18.6],[9,20.6],[3.4,16]].map(([x,y])=>[16.6+(x-16.6)*g,13+(y-13)*g,z]);
  art+=form([[shore(1.09,.03),'#d8bf8c',up]])+form([[shore(1,.05),'#2f8fc4',up]])+form([[shore(.72,.06),'#3aa3da',up]]);
  for(const [x,y,s,c] of [[10.4,11,1.25,'#f0f4f2'],[21,13.6,1.5,'#ffc814']])art+=form([[[[x-1.5*s,y,.7*s],[x+1.7*s,y,.7*s],[x+1.1*s,y,.05],[x-1*s,y,.05]],'#f0f4f2',[0,1,0]]])+line([[x,y,.6*s],[x,y,5.2*s]],tone('#dfe6e4'),.22)+form([[[[x+.2,y,1*s],[x+2*s,y,1*s],[x+.2,y,5*s]],c,[0,1,0]],[[[x-.25,y,1*s],[x-1.4*s,y,1*s],[x-.25,y,4.2*s]],'#ff7a3d',[0,1,0]]]);
  return art+box(14.6,17.4,1.4,4.6,.4,'#a8763f')+pine(3,21.4,.9)+pine(29.4,20.6,1.1)+pine(26.4,22,.8)}},
 spires:{lot:[31,22],ground:'#6b7a4a',scale:1.1,draw({form,pine}){
  const red=['#d9653f','#c9542f','#e07a50'],rock=(x,y,w,d,h,lean=0,c=0)=>form([disc(x+h*.16,y-h*.06,w,d,.01,'!'+shadow,7),...ring(x,y,[w,d],0,[w*.72,d*.7],h*.5,i=>red[(i+c)%3],{n:7}),...ring(x,y,[w*.72,d*.7],h*.5,[w*.1,d*.1],h,i=>red[(i+c+1)%3],{n:7})].map(([p,...rest])=>[p.map(([a,b,z])=>[a+lean*z,b,z]),...rest]));
  return form([disc(15.5,11,13.4,8.6,.02,'#b9683f')])+pine(3,4,1.1)+pine(28,4.4,1.1)+rock(8.4,6.4,2.8,1.6,8.6,.05)+rock(13.4,5.4,2.5,1.5,11.4,-.04,1)+rock(18.4,6,3,1.6,9.6,.06,2)+rock(23.2,7.6,2.2,1.4,7,-.03)+
   rock(6.4,12.4,2.2,1.3,4.2,.05,1)+rock(20.4,13.6,2.6,1.4,5.2,-.05)+pine(12.4,14,.9)+pine(25.6,15.6,1.1)+pine(3.4,17,1)+pine(15.6,17.6,.8)}},
 amphitheater:{lot:[33,25],ground:'#8a6a4a',scale:1.3,beams:[[11,19,6.3],[22,19,6.3]],draw({form,tone,pine,box,glow}){
  // Rows of seats climb between two leaning red rocks, above the stage.
  const red=['#d9653f','#c9542f','#e07a50'],rock=(points,top,lean,c)=>{
   const roof=points.map(([a,b],i)=>[a+lean,b*.8+1,top*(i===1||i===2?1:.62)]);
   return form([...points.map((p,i)=>{const j=(i+1)%4,q=points[j];return [[[...p,0],[...q,0],roof[j],roof[i]],red[(i+c)%3],[q[1]-p[1],p[0]-q[0],.2]]}),[roof,'#e8916a',up]]);
  };
  let art=pine(2.2,2.4,1)+pine(30.8,2.2,1.1);
  for(let i=0;i<9;i++){const y=3.2+i*1.5,z=6.4-i*.7,x=8.4+i*.22,w=16.2-i*.44;art+=box(x,y,w,1.5,z,i%2?'#c9b08e':'#a98c6a',i%2?'#dcc6a4':'#bfa07c')}
  for(const x of [13.4,19])art+=line([[x,3.3,6.45],[x,16.4,.6]],tone('#f1e8d4'),.3);
  art+=rock([[1.6,18],[1.6,4.4],[8,3.4],[9,17]],11.6,.9,0)+rock([[24,17],[25,3.4],[31.4,4.4],[31.4,18]],10,-.9,1);
  // The stage and its roof, lit for a show.
  art+=box(10.4,18,12.2,3.6,1,'#5b6569','#33474d')+(glow?form([[oval(16.5,19.4,5,1.5,1.05,14),'!#ffdc7a88',up]]):'');
  for(const x of [10.7,22])art+=box(x,18.2,.5,.5,4,'#aab6b8','#aab6b8',1);
  art+=box(10,17.8,13,2.6,.7,'#2b373b','#46555b',5)+[11,22].map(x=>spotlight(x,19,5.7,glow,box)).join('');
  for(const [i,c] of ['#1dffb1','#ffc814','#ff6fa8','#5fb4ff'].entries())art+=onFront(11.6+i*2.7,4.2,1.4,.8,20.42,glow?c:tone(c,.8));
  return art+pine(4,22,1)+pine(29,22,1)+pine(7.6,23,.8)}},
 casita:{lot:[25,20],ground:'#75604f',scale:1,draw({form,tone,tint,box,tree,pane}){
  // A pink hall with arches beside a tall bell tower under a gold dome.
  const wall=tint||'#f39ab8',x=6.6,y=8.4;
  const arch=(a,z,w,h,b,color)=>form([[Array.from({length:9},(_,i)=>[a+w/2-w/2*Math.cos(Math.PI*i/8),b,z+h-w/2+w/2*Math.sin(Math.PI*i/8)]).concat([[a+w,b,z],[a,b,z]]),color,[0,1,0]]]);
  let art=box(9,3.4,14,8,4.8,wall,'#c7788f')+box(8.8,11,14.4,.6,.8,'#ffd9e4','#ffd9e4',4.8);
  for(let i=0;i<4;i++)art+=arch(11.4+i*3,0,2,3.4,11.62,pane);
  art+=box(x-2.6,y-2.6,5.2,5.6,9.4,wall,'#c7788f')+box(x-3,y-3,6,6.4,.7,'#ffd9e4','#ffd9e4',9.4)+arch(x-1.1,0,2.2,3.6,y+3.03,'#6b3a2a')+arch(x-.8,5,1.6,2.6,y+3.03,pane);
  art+=box(x-1.9,y-1.7,3.8,3.8,3.4,wall,'#c7788f',10.1)+arch(x-.8,10.5,1.6,2.6,y+2.12,pane);
  art+=form([...ring(x,y+.2,[2.3,2.1],13.5,[2.1,1.9],14.6,'#ffc814',{n:14}),...ring(x,y+.2,[2.1,1.9],14.6,[1.2,1.1],15.8,'#ffd84d',{n:14}),...ring(x,y+.2,[1.2,1.1],15.8,[.02,.02],16.4,'#ffe58a',{n:14})])+line([[x,y+.2,16.3],[x,y+.2,18]],tone('#ffc814'),.35);
  art+=form([...ring(16,15.8,[2.6,2],0,[2.6,2],.8,'#ffd9e4',{n:14}),disc(16,15.8,2.6,2,.8,'#ffd9e4',14),disc(16,15.8,2.1,1.6,.82,'#5fd0ff',14)])+line([[16,15.8,.8],[16,15.8,2.8]],'#dff5ff',.6);
  return art+tree(3,16.4,.8)+tree(22.6,15.8,.9)}},
 flatirons:{lot:[31,22],ground:'#4f8053',scale:1.1,draw({form,pine,box,pane}){
  // Great slabs of rock leaning on a green slope.
  let art='';
  for(const [x,w,h,c] of [[2,8.4,9.4,'#b8704f'],[8.2,8.8,12,'#a9623f'],[15,8.4,10.6,'#b8704f'],[21.4,7.6,8.2,'#a9623f']])art+=form([[[[x,9.4,0],[x+w,9.4,0],[x+w*.7,3.4,h],[x+w*.42,3.4,h*.94]],c,[0,1,1]],[[[x+w,9.4,0],[x+w,3,0],[x+w*.7,3.4,h]],'#8d5136',[1,0,.3]]])+form([[[[x+w*.25,9.42,0],[x+w*.42,9.42,0],[x+w*.55,5.2,h*.68]],'#cf8a66',[0,1,1]]]);
  for(const [x,y,s] of [[2.4,11,1],[5.6,10.6,1.2],[9.8,11,1],[13.4,10.6,1.25],[17.6,11,1],[21.6,10.6,1.2],[25.4,11,1.1],[28.6,10.4,1.2]])art+=pine(x,y,s);
  return art+box(12,14.4,8,4,2.4,'#d9c08f')+form(gable(11.6,14,8.8,4.8,2.4,2,'#8d4a33','#d9c08f'))+onFront(13,.5,1.6,1.3,18.41,pane.replace('!',''))+onFront(17.4,.5,1.6,1.3,18.41,pane.replace('!',''))+pine(5,17,1)+pine(26,17.4,1.1)}},
 resort:{lot:[31,25],ground:'#5a7a58',scale:1.15,draw({form,tone,tint,box,tree,pane,lit}){
  const glass=pane.replace('!',''),wall='#d9bd8f',rows=(x,w,h,y,n)=>{let s='';for(let f=0;f<h;f++)for(let i=0;i<n;i++)s+=onFront(x+.7+i*(w-1)/n,.9+f*2.1,(w-1)/n-.6,1.2,y,lit&&(i*2+f)%3===0?'#33474d':glass);return s};
  let art=box(2,2,26,6,8.6,wall)+rows(2,26,4,8.01,10)+form(gable(1.5,1.5,27,7,8.6,3,'#5b4136',wall));
  art+=box(2,8,6.4,8,6.4,wall)+rows(2,6.4,3,16.01,3)+form([[[[1.6,16.4,6.4],[8.8,16.4,6.4],[5.2,16.4,9]],wall,[0,1,0]],[[[8.8,16.4,6.4],[8.8,7.6,6.4],[5.2,7.6,9],[5.2,16.4,9]],'#5b4136',[1,0,1]],[[[1.6,16.4,6.4],[1.6,7.6,6.4],[5.2,7.6,9],[5.2,16.4,9]],'#6f5144',[-1,0,1]]]);
  // A pool with a slide.
  art+=form([disc(19,17,8.6,5.4,.04,'#d8bf8c'),disc(19,17,7.4,4.4,.06,'#3ab4e6')])+line([[25,11,0],[25,11,5]],tone('#dfe6e4'),.5)+line([[25,11,5],[23.4,12.6,4.4],[21.4,12,3.4],[20.6,13.8,2.2],[22,15.4,1],[21,16.4,.2]],tone(tint),1);
  for(const [x,y,c] of [[13.4,22.6,'#ff7a3d'],[18.4,23,'#ffc814'],[23.6,22.6,'#ff6fa8']])art+=line([[x,y,0],[x,y,2]],tone('#dfe6e4'),.25)+form(ring(x,y,[1.5,1.5],1.8,[.02,.02],2.7,c,{n:8}));
  return art+tree(4,21,1)+tree(28.8,21.4,1)}},
 modern:{lot:[25,20],ground:'#5a686d',scale:.95,draw({form,tone,pane}){
  // Folded silver walls around a tall middle.
  const block=(points,tops,color)=>{const mid=points.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);return [...points.map((p,i)=>{const j=(i+1)%4,q=points[j];return [[[...p,0],[...q,0],[...q,tops[j]],[...p,tops[i]]],color,[(p[0]+q[0])/2-mid[0],(p[1]+q[1])/2-mid[1],0]]}),[[0,1,2].map(i=>[...points[i],tops[i]]),'#f4f7f8',up],[[0,2,3].map(i=>[...points[i],tops[i]]),'#dbe3e8',up]]};
  let art=form([disc(14.4,8,10,6,.01,'!'+shadow)])+form(block([[8,2],[20,3],[18,9],[7,7.6]],[9.6,7.4,9,11],'#cdd8de'))+form(block([[3,5],[10,7],[9.6,14],[2.6,12]],[7.6,6.4,4.2,6],'#dbe3e8'))+form(block([[13,8],[21.4,6.4],[22,13],[14,14.4]],[6.8,7.8,4.6,5.6],'#c4d0d7'))+
   form([[[[9.8,13,0],[14,14,0],[14,14,4],[9.8,13,3.8]],pane,[0,1,0]]]);
  for(const [x,c] of [[4.4,'#5fb4ff'],[7.4,'#f0f4f2'],[10.4,'#ff5a4d']])art+=line([[x,17.6,0],[x,17.6,5.4]],tone('#dfe6e4'),.26)+onFront(x+.1,3.6,2.3,1.6,17.6,tone(c));
  return art}}
};
return function(look,{light='day',open=true,yours=true,partner=false,playing=false}={}){
 const [kind,tint]=[look].flat(),{lot:[w,d],ground,scale,draw}=sights[kind],floodlit=light!=='day'&&open&&yours&&['mile','folsom','canvas','ballpark','soccer','fields'].includes(kind);
 const k=at(floodlit?'day':light,!yours),{tone,form,box,lot}=k,lit=floodlit||k.lit,glow=lit&&open;
 const pane=glow?'!#ffdc7a':lit?'!'+tone('#4a6169'):'!'+tone('#8fd3dc');
 const tree=(x,y,s=1,color='#4f9e57')=>form([disc(x+.9*s,y-.3*s,1.5*s,1.1*s,.02,'!'+shadow,8)])+box(x-.2*s,y-.2*s,.4*s,.4*s,1.2*s,'#7a5a3c','#7a5a3c',.01)+form([...ring(x,y,[1*s,1*s],1*s,[1.6*s,1.6*s],2.2*s,color,{n:7}),...ring(x,y,[1.6*s,1.6*s],2.2*s,[.8*s,.8*s],3.7*s,color,{n:7}),disc(x,y,.8*s,.8*s,3.7*s,color,7)]);
 const pine=(x,y,s=1)=>form([disc(x+.9*s,y-.3*s,1.4*s,1*s,.02,'!'+shadow,8),...ring(x,y,[1.4*s,1.4*s],.5*s,[.02,.02],4.8*s,'#2f7a4b',{n:6})]);
 // Floodlights, on while there is a game.
 const masts=(list,z)=>list.map(([x,y])=>line([[x,y,0],[x,y,z]],tone('#aab6b8'),.42)+onFront(x-1.3,z-.4,2.6,1.7,y,glow?'#fffbe0':tone('#dfe6e4'))).join('');
 let art=lot(w,d,ground,partner?'#ffc814':'#8b979b')+draw({...k,lit,tint,glow,open:open&&yours,pane,tree,pine,masts});
 // Beams sweep the sky during a night game.
 if(glow&&playing)for(const [i,at] of (sights[kind].beams||[]).entries()){
  const [bx,by]=solid(...at);
  art+='<g transform="translate('+bx.toFixed(2)+' '+by.toFixed(2)+')"><g class="beam b'+i+'">'+[1,.92,.84,.76,.68,.6,.52,.44,.36,.28,.2].map(s=>'<polygon points="-.5,0 '+(-5.5*s).toFixed(1)+','+(-46*s).toFixed(1)+' '+(5.5*s).toFixed(1)+','+(-46*s).toFixed(1)+' .5,0" fill="#fff6d8" opacity=".085"/>').join('')+'</g></g>';
 }
 // An official partner flies the yellow flag.
 if(partner)art+=line([[1,d-.8,0],[1,d-.8,8]],tone('#f0f4f2'),.4)+form([[[[1.1,d-.8,4.6],[6.4,d-.8,4.6],[5.3,d-.8,6.2],[6.4,d-.8,7.8],[1.1,d-.8,7.8]],'#ffc814',[0,1,0]]]);
 const spots=[...art.matchAll(/ d="M([^"Z]*)/g)].flatMap(m=>m[1].split(/[LM]/).map(p=>p.split(' ').map(Number)));
 const xs=spots.map(p=>p[0]),ys=spots.map(p=>p[1]),left=Math.min(...xs)-.3,right=Math.max(...xs)+.3,top=Math.min(...ys)-.3,bottom=Math.max(...ys)+.3,[mx,my]=solid(w/2,d/2);
 return {scale,tall:(bottom-top)/(right-left),x:(mx-left)/(right-left),y:(my-top)/(right-left),
  svg:'<svg viewBox="'+[left,top,right-left,bottom-top].map(v=>v.toFixed(2)).join(' ')+'" aria-hidden="true">'+art+'</svg>'};
};
})();
