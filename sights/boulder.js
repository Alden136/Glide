// The places of Boulder.
addSights(({onTop,onFront,onSide,paint,up,shadow,disc,lines,line,gable,word})=>({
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
 flatirons:{lot:[31,22],ground:'#4f8053',scale:1.1,draw({form,pine,box,pane}){
  // Great slabs of rock leaning on a green slope.
  let art='';
  for(const [x,w,h,c] of [[2,8.4,9.4,'#b8704f'],[8.2,8.8,12,'#a9623f'],[15,8.4,10.6,'#b8704f'],[21.4,7.6,8.2,'#a9623f']])art+=form([[[[x,9.4,0],[x+w,9.4,0],[x+w*.7,3.4,h],[x+w*.42,3.4,h*.94]],c,[0,1,1]],[[[x+w,9.4,0],[x+w,3,0],[x+w*.7,3.4,h]],'#8d5136',[1,0,.3]]])+form([[[[x+w*.25,9.42,0],[x+w*.42,9.42,0],[x+w*.55,5.2,h*.68]],'#cf8a66',[0,1,1]]]);
  for(const [x,y,s] of [[2.4,11,1],[5.6,10.6,1.2],[9.8,11,1],[13.4,10.6,1.25],[17.6,11,1],[21.6,10.6,1.2],[25.4,11,1.1],[28.6,10.4,1.2]])art+=pine(x,y,s);
  return art+box(12,14.4,8,4,2.4,'#d9c08f')+form(gable(11.6,14,8.8,4.8,2.4,2,'#8d4a33','#d9c08f'))+onFront(13,.5,1.6,1.3,18.41,pane.replace('!',''))+onFront(17.4,.5,1.6,1.3,18.41,pane.replace('!',''))+pine(5,17,1)+pine(26,17.4,1.1)}}
}));
