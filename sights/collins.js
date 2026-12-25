// The places of Fort Collins.
addSights(({onTop,onFront,onSide,paint,up,shadow,oval,disc,lines,line,word})=>({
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
  return art+tree(5.4,27.2,.9)+tree(38.4,28.4,1)}}
}));
