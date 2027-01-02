// The places of San Francisco.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,pines,gable,word,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// A name on a wall that faces the front, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// A closed bend through a list of places on the ground.
const bend=(list,z,n=5)=>{const p=i=>list[(i+list.length)%list.length];return list.flatMap((_,i)=>Array.from({length:n},(_,k)=>{const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
// Someone standing, with a shirt of its own color.
const people=(list,tone,glow)=>inOrder(list).map(([x,y,c,z=0])=>line([[x,y,z],[x,y,z+.8]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,z+.75],[x,y,z+1.35]],tone(c,glow?1.35:1),.54)+line([[x,y,z+1.82],[x,y,z+1.87]],tone('#d9b08c',glow?1.3:1),.44)).join('');
const lamps=(list,tone,glow,h=3)=>list.map(([x,y])=>line([[x,y,0],[x,y,h]],tone('#3a4246'),.2)+line([[x,y,h+.2],[x,y,h+.25]],glow?'#fff0c2':tone('#e9ebe4'),.66)).join('');
const along=(list,reach,width)=>lines(list.map(([x,y,s=1,z=0])=>[[x,y,z+.02],[x+reach*s,y-reach*.4*s,z+.02]]),shadow,width);
// A tall palm with a round crown of leaves, and the green-barked palo verde.
const palms=(list,tone)=>along(list,2.6,.5)+inOrder(list).map(([x,y,s=1],i)=>{
 const h=8.2-(i%3)*.9,at=flatly(x,y,h*s,1.75*s),leaf=(a,r,c)=>{const p=q=>[Math.cos(a+q)*r,Math.sin(a+q)*r-.18*r*r];return paint([[0,0],p(.2).map(v=>v*.62),p(0),p(-.2).map(v=>v*.62)].map(at),tone(c))};
 return line([[x,y,0],[x,y,h*s]],tone('#8b7358'),.42*s)+line([[x-.08,y,0],[x-.08,y,h*s]],tone('#a68c6d'),.16*s)+line([[x,y,(h-1.1)*s],[x,y,(h-.2)*s]],tone('#a58a5c'),.85*s)+[-.5,.1,.7,1.3,1.9,2.5,3.1,3.7,4.3,5.1].map((a,i)=>leaf(a,1,i%2?'#4f7d47':'#3f6b41')).join('')+[.4,1.05,1.7,2.35,2.9].map(a=>leaf(a,.72,'#6d9855')).join('')}).join('');
// Dark cypress and pine trees with flat, wind-blown tops.
const cypress=(list,tone,color='#4a7355')=>panes(list.map(([x,y,s=1,z=0])=>oval(x+1*s,y-.4*s,1.8*s,1.2*s,z+.02,9)),shadow)+inOrder(list).map(([x,y,s=1,z=0])=>{
 const at=flatly(x,y,z,s);return lines([[[0,0],[.12,2.1]],[[.05,1.3],[-.8,2.6]],[[.08,1.5],[1,2.7]]].map(l=>l.map(at)),tone('#6d5540'),+(.3*s).toFixed(2))+[[-.95,2.75,1.05,.78],[1.1,2.85,1.1,.72],[.1,3.35,1.35,.86],[-.4,3.95,.8,.55]].map(([u,v,rx,ry],i)=>paint(Array.from({length:10},(_,j)=>{const q=j%2?.88:1.04;return [u+rx*q*Math.cos(j*.628),v+ry*q*Math.sin(j*.628)]}).map(at),tone(color,[.72,.84,.98,1.1][i]))).join('')}).join('');
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel, along the front, and a dome in rows.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(Math.PI*i/n),z+h*Math.sin(Math.PI*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
const dome=(x,y,r,z,h,color,{n=16,rows=5,turn=0}={})=>Array.from({length:rows},(_,k)=>{const at=q=>[Math.max(.03,r*Math.cos(q*Math.PI/2/rows)),z+h*Math.sin(q*Math.PI/2/rows)],[a,b]=at(k),[c,e]=at(k+1);return ring(x,y,[a,a],b,[c,c],e,color,{n,from:turn,to:turn+2*Math.PI}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+k*1.5/rows]])}).flat();
// A flag that waves to the right of its pole.
const flagpole=(x,y,z,h,color,tone)=>line([[x,y,z],[x,y,z+h]],tone('#d9dcd6'),.18)+paint([...[0,.33,.66,1].map(t=>[x+.1+2.4*t,y,z+h-.1+.12*Math.sin(t*6)]),...[1,.66,.33,0].map(t=>[x+.1+2.4*t,y,z+h-1.55+.12*Math.sin(t*6)])],tone(color));
return {
 // The Golden Gate Bridge from the side: two towers, the long curves of its
 // cables, Fort Point under the near end and hills at the far one.
 goldengate:{lot:[80,30],ground:'#35606e',scale:1.7,draw({form,tone,glow,boat,rock}){
  const on=(hex,by)=>glow?hex:tone(hex,by),lit=glow?1.25:1,red='#b9482f',redDark='#97392a',deck=6.2,top=22,ya=11,yb=17.4,towers=[21,59];
  let art=crests([[12,4],[27,3,3],[41,6],[53,2.6,3],[34,9],[66,5],[30,24,3],[46,26],[14,26,3],[53,22.6],[70,27,3],[38,21]],tone('#6b939d'));
  // The headlands at the far end, and a bluff at the near one.
  art+=rock([[0,0],[12.4,0],[14.6,5.4],[12.2,11],[14.4,18.4],[9.6,25],[0,28]],[[.6,.8,8.4],[7.6,1.2,6.6],[9.6,5.4,6.8],[7.6,10.2,5.4],[9,17,4.2],[5.8,22,3.2],[.6,24,4.6]],['#7f8653','#74764b','#8a8f5c','#7a7f50'],{peak:[3.2,9,9.8]});
  art+=form(prism([[80,0],[71,0],[68.6,7],[70,13],[68,20],[69.6,30],[80,30]],0,1.1,'#6e5b45','#8f7a58'))+form(prism([[80,0],[74,0],[72.4,8],[73.6,14],[73,19],[80,19]],1.1,4.8,'#7a6549','#7f8d58'));
  // The feet of the towers and what they throw on the water.
  for(const x of towers)art+=panes([[[x+2.4,yb+1.6,.02],[x+11,yb-1.8,.02],[x+11,ya-5,.02],[x+2.4,ya-1.4,.02]]],shadow)+form([...ring(x+1.1,14.7,[3.6,5.4],0,[3.6,5.4],1.7,'#b7ae9c',{n:20}),disc(x+1.1,14.7,3.6,5.4,1.7,'#cfc7b5',20)]);
  art+=panes([[[13,ya-1.4,.02],[68,ya-1.4,.02],[68,ya-4.6,.02],[13,ya-4.6,.02]]],'#05090b38');
  // Steel legs that get slimmer in steps, with struts between them.
  const legs=(x,y)=>form([...cube(x-.1,y-.1,2.4,1.5,1.7,deck+1.6,red),...cube(x+.1,y,2,1.3,deck+3.3,4.6,red),...cube(x+.25,y+.06,1.7,1.15,deck+7.9,4,red),...cube(x+.38,y+.12,1.45,1,deck+11.9,3.9,red)])+
   lines([.75,1.35].map(u=>[[x+u,y+(y>14?1.32:1.3),2.4],[x+u,y+1.2,top-.6]]),tone(redDark,lit),.16);
  const span=(k,x0,x1,za,zb,sag)=>Array.from({length:25},(_,i)=>{const t=i/24;return [x0+(x1-x0)*t,k,za+(zb-za)*t-sag*4*t*(1-t)]});
  const cables=y=>{const runs=[span(y,6,towers[0]+1.1,deck+.6,top,2.4),span(y,towers[0]+1.1,towers[1]+1.1,top,top,top-deck-1.3),span(y,towers[1]+1.1,75,top,deck+.6,2.4)];
   return lines(runs.flatMap(r=>r.filter((_,i)=>i&&i<24).map(([x,,z])=>[[x,y,z],[x,y,deck+.3]])).filter(([a])=>a[2]>deck+.8),tone('#c8644a',lit),.09)+lines(runs,tone(red,lit*1.12),.42)};
  for(const x of towers)art+=legs(x,ya)+lines([[[x+1.1,ya+1.4,2],[x+1.1,yb,deck-.6]],[[x+1.1,yb,2],[x+1.1,ya+1.4,deck-.6]]],tone(redDark,lit),.42);
  art+=cables(ya+.6);
  // The road with its trusses, pylons at both ends and the arch over the fort.
  const x0=5,x1=76;
  const pylon=(x)=>form(cube(x,ya+.2,2.2,yb+.9-ya,1,deck-1.6,'#b7ae9c'));
  art+=pylon(11.4)+pylon(69.6);
  // Fort Point: a brick fort with rows of arches.
  art+=form([...cube(62.6,18.4,8,6,0,3,'#94523d','#b3a48c')])+form(cube(64.2,19.8,4.8,3,3.02,.02,'#5f4436'))+panes([...Array.from({length:7},(_,i)=>arch(front(24.43),63+i*1.07,.4,.7,.95)),...Array.from({length:7},(_,i)=>arch(front(24.43),63+i*1.07,1.65,.7,.9)),...Array.from({length:5},(_,i)=>arch(right(70.63),18.8+i*1.08,.4,.7,.95)),...Array.from({length:5},(_,i)=>arch(right(70.63),18.8+i*1.08,1.65,.7,.9))],glow?'#ffce7d':tone('#4c2f27'));
  art+=form(cube(x0,ya+1.3,x1-x0,yb-ya-1.3,deck-1.2,1.2,red,'#6b6e70'));
  art+=line(Array.from({length:89},(_,i)=>[x0+i*.8,yb+.02,i%2?deck-1.1:deck-.15]),tone(redDark,lit),.18)+lines([[[x0,yb+.03,deck-.05],[x1,yb+.03,deck-.05]],[[x0,yb+.03,deck-1.15],[x1,yb+.03,deck-1.15]]],tone('#cf5f43',lit),.24)+
   lines(Array.from({length:23},(_,i)=>[[x0+1+i*3.1,14.7,deck+.04],[x0+2.4+i*3.1,14.7,deck+.04]]),tone('#e6d9b8'),.16);
  for(const [i,[x,y,c]] of [[9,13,'#d9d4c8'],[15,15.7,'#4f7286'],[28,13.2,'#c79a48'],[33.5,15.6,'#d9d4c8'],[41,13,'#5f7d63'],[46,15.7,'#a4574a'],[52,13.1,'#d9d4c8'],[66,15.6,'#4f7286'],[72,13.1,'#6d7277']].entries())art+=form([...cube(x,y,1.7,.8,deck,.5,c),...cube(x+.35,y+.08,.9,.64,deck+.5,.34,'#2f3b40',c)])+(glow&&i%2?line([[x+1.75,y+.4,deck+.3],[x+1.76,y+.4,deck+.3]],'#fff0c2',.4):'');
  for(const x of towers){
   // Struts over the road, each with its ribs.
   for(const [z,h] of [[deck+3.1,1.7],[deck+7.3,1.6],[deck+11.2,1.5],[deck+14.6,1.2]]){art+=form(cube(x+.35,ya+1.1,1.5,yb-ya-1,z,h,red,'#cf5f43'))+lines([.24,.42,.58,.76].map(t=>{const y=ya+1.1+(yb-ya-1)*t;return [[x+1.87,y,z+.25],[x+1.87,y,z+h-.25]]}),tone(redDark,lit),.24)}
   art+=legs(x,yb);
   art+=line([[x+1.1,14.7,top-.2],[x+1.1,14.7,top+1]],tone('#d9dcd6'),.14)+line([[x+1.1,14.7,top+1.1],[x+1.1,14.7,top+1.12]],on('#c9584a'),.55)}
  art+=cables(yb+.7);
  if(glow)art+=lines(Array.from({length:18},(_,i)=>{const x=x0+2+i*4;return [[x,yb+.6,deck+1.2],[x+.01,yb+.6,deck+1.2]]}),'#ffe0a0',.5);
  // Boats, and trees on the bluff.
  art+=boat(36,24.6,'#d8d2c4',{sail:'#e7e0cf',size:1.15})+boat(48,27,'#4f7286',{sail:'#d9a08a',size:-1})+cypress([[73.4,24,.8,1.1],[77,23,.95,1.1],[75.6,27.4,.85,1.1]],tone)+cypress([[77.6,4,.7,5.9]],tone);
  return art;
 }},
 // The Ferry Building: a long hall of arches and the clock tower, with the
 // palms and the old streetcars of the Embarcadero in front.
 ferrybuilding:{lot:[64,34],ground:'#8d877b',scale:1.5,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#46585f'),wall='#cfcabb',stone='#e0dccf',ledge='#a9a596';
  let art=paint(slab(0,0,64,9.4),tone('#35606e'))+crests([[4,2],[19,3.4,3],[42,1.8],[55,4,3],[49,6.6]],tone('#6b939d'))+form(cube(11,2.4,5,7,0,.7,'#8b7d68','#a4957d'))+form(cube(46,2.4,5,7,0,.7,'#8b7d68','#a4957d'));
  // A ferry at its dock.
  const hull=[[21.4,3],[34,3],[37,4.7],[34,6.4],[21.4,6.4]];
  art+=form(prism(hull,.05,1.3,'#e6e3d9','#c9c4b4'))+line([[21.4,6.42,.75],[34,6.42,.75],[37,4.72,.75]],on('#4f7286'),.4)+form([...cube(22.6,3.4,10.4,2.6,1.35,1.4,'#efece2'),...cube(24,3.6,7.4,2.2,2.75,1.2,'#e6e3d9','#f1eee4')])+panes(grid(front(6.03),22.9,1.6,9.8,.9,9,1,.74,1),dark);
  // Pavement, tracks and the wide street.
  art+=paint(slab(0,23.4,64,10.6),tone('#66696c'))+paint(slab(0,28,64,2.4,.03),tone('#8a8577'))+lines([28.5,29.1,29.5,30.1].map(y=>[[0,y,.05],[64,y,.05]]),tone('#c0bfb6'),.12)+panes(Array.from({length:7},(_,i)=>slab(29.6+i*.92,23.7,.5,4.1,.04)),tone('#d9d7cc'));
  const x0=4,x1=60,y0=10,y1=19,h=6.2,cx=32;
  art+=panes([shade(x1,y0,y1-y0,h+1,63.8)],shadow)+form(cube(x0,y0,x1-x0,y1-y0,0,h,wall,'#a5a89f'));
  // The long skylight, and the letters over the roof.
  art+=form(gable(x0+1.4,12.2,x1-x0-2.8,4.6,h,2.1,'#a9b4b0','#8f9691'))+lines(Array.from({length:26},(_,i)=>[[x0+2.4+i*2.05,16.78,h+.05],[x0+2.4+i*2.05,14.55,h+2.08]]),glow?'#ffe2a0':tone('#dfe4df'),.2);
  const bay=(a,b,put)=>{const n=Math.round((b-a)/1.75),w=(b-a)/n;return panes(Array.from({length:n},(_,i)=>arch(put,a+i*w+w*.17,.1,w*.66,2.5)),dark)+panes(Array.from({length:n*2},(_,i)=>patch(put,a+i*w/2+w*.09,3.95,w*.32,1.15)),dark)+lines(Array.from({length:n+1},(_,i)=>[put(a+i*w,.1),put(a+i*w,h-.7)]),tone(stone),.24)};
  art+=bay(x0,25,front(y1+.03))+bay(39,x1,front(y1+.03))+bay(y0+.3,y1-.3,right(x1+.03))+form([...cube(x0-.2,y1,x1-x0+.4,.35,3.1,.35,stone),...cube(x0-.2,y1,x1-x0+.4,.45,h-.55,.75,stone),...cube(x1,y0,.4,y1-y0+.45,h-.55,.75,stone),...cube(x1,y0,.3,y1-y0,3.1,.35,stone)]);
  // The middle steps out, with three tall arches between pairs of columns.
  art+=form(cube(25,y1-1,14,2.2,0,7.4,wall,'#b4b2a6'))+panes([26.3,30.3,34.3].map(x=>arch(front(y1+1.23),x,.1,3.4,4.9)),dark)+lines([25.4,25.9,29.9,30.05,33.9,34.05,38,38.55].map(x=>[[x,y1+1.28,.1],[x,y1+1.28,5.5]]),tone(stone),.3)+form([...cube(24.7,y1+1.2,14.6,.5,5.7,.5,stone),...cube(24.6,y1+1.2,14.8,.6,6.8,.8,stone)])+lines([[[26.3,y1+1.26,2.3],[37.7,y1+1.26,2.3]]],tone(ledge),.16);
  // The clock tower, one floor on top of the other.
  const ty=14.6,box=(r,z,h,c=wall,top=stone)=>form(cube(cx-r,ty-r,2*r,2*r,z,h,c,top)),slit=(r,z,h,n,w=.5)=>panes([...Array.from({length:n},(_,i)=>arch(front(ty+r+.03),cx-r+(i+.5)*2*r/n-w/2,z,w,h)),...Array.from({length:n},(_,i)=>arch(right(cx+r+.03),ty-r+(i+.5)*2*r/n-w/2,z,w,h))],dark);
  art+=box(2.6,h,8.2)+slit(2.6,h+2.4,1.5,3)+slit(2.6,h+5,1.5,3)+box(2.95,h+8.2,.5,stone);
  const z1=h+8.7;art+=box(2.45,z1,3.9);
  const face=put=>paint(Array.from({length:18},(_,i)=>put(1.55*Math.cos(i*Math.PI/9),1.95+1.55*Math.sin(i*Math.PI/9))),tone('#6f716a'))+paint(Array.from({length:18},(_,i)=>put(1.35*Math.cos(i*Math.PI/9),1.95+1.35*Math.sin(i*Math.PI/9))),glow?'#fff0c8':tone('#f3f0e4'))+lines([[put(0,1.95),put(-.55,2.45)],[put(0,1.95),put(.1,2.95)]],'#2b3134',.2);
  art+=face((a,z)=>[cx+a,ty+2.49,z1+z])+face((a,z)=>[cx+2.49,ty-a,z1+z])+box(2.8,z1+3.9,.5,stone);
  const z2=z1+4.4;art+=box(2,z2,2.6)+slit(2,z2+.3,2,2,1.1)+box(2.3,z2+2.6,.4,stone)+box(1.6,z2+3,2.2)+slit(1.6,z2+3.2,1.7,2,.85)+box(1.85,z2+5.2,.35,stone);
  art+=form([...ring(cx,ty,[1.2,1.2],z2+5.55,[1.2,1.2],z2+7.3,wall,{n:12}),...ring(cx,ty,[1.4,1.4],z2+7.3,[.85,.85],z2+8.1,stone,{n:12}),...ring(cx,ty,[.8,.8],z2+8.1,[.8,.8],z2+9.2,wall,{n:10}),...ring(cx,ty,[.95,.95],z2+9.2,[.03,.03],z2+11.4,'#b9c0ba',{n:10})])+panes([-.2,.5,1.2,1.9].map(a=>[[cx+1.23*Math.cos(a-.2),ty+1.23*Math.sin(a-.2),z2+5.8],[cx+1.23*Math.cos(a+.2),ty+1.23*Math.sin(a+.2),z2+5.8],[cx+1.23*Math.cos(a+.2),ty+1.23*Math.sin(a+.2),z2+7],[cx+1.23*Math.cos(a-.2),ty+1.23*Math.sin(a-.2),z2+7]]),dark)+flagpole(cx,ty,z2+11.2,3,'#b9482f',tone);
  const sign=(text,x)=>onSign(text,x,y1+.1,h+1.15,.72,.7,on('#c4553f',1.1),.26)+lines(Array.from({length:Math.ceil(text.length*.55)},(_,i)=>[[x+.4+i*2,y1,h+.2],[x+.4+i*2,y1,h+1.2]]),tone('#5b6468'),.12);
  art+=sign('PORT OF',9.4)+sign('SAN FRANCISCO',41.6);
  // A round-nosed streetcar, cabs, palms and people.
  const tram=(x,c)=>form([...cube(x,28.3,8.6,2,.4,1.1,c),...cube(x,28.3,8.6,2,1.5,1,'#e7dfc6'),...cube(x+.1,28.4,8.4,1.8,2.5,.4,c,'#e0d8c2')])+panes([...grid(front(30.33),x+.3,1.6,8,.75,8,1,.8,1),patch(right(x+8.63),28.5,1.6,1.6,.75)],dark)+lines([[x+1.4,30.1],[x+3,30.1],[x+5.8,30.1],[x+7.4,30.1]].map(([a,b])=>[[a,b,.3],[a+.01,b,.3]]),'#23292c',.6);
  art+=tram(44,'#4f7d63')+palms([[6,21.4,.72],[12,21.2,.7],[18,21.4,.72],[44,21.4,.72],[50.4,21.2,.7],[57,21.4,.72]],tone)+people([[22,21.4,'#a4574a'],[23.6,22,'#4f7286'],[31,22.4,'#d8a94e'],[33.4,24.8,'#5f7d63'],[41,21.8,'#a4574a'],[31.8,26,'#d9d4c8'],[46.6,22.2,'#4f7286']],tone,glow);
  art+=form([...cube(10,31.4,3.6,1.7,.2,.9,'#d9d4c8'),...cube(10.9,31.5,1.8,1.5,1.1,.7,'#2f3b40','#d9d4c8'),...cube(20,25.2,3.6,1.7,.2,.9,'#a4574a'),...cube(20.9,25.3,1.8,1.5,1.1,.7,'#2f3b40','#a4574a')])+palms([[3.4,32.6,.74],[27,32.8,.72],[39,32.8,.74],[60.6,32.6,.72]],tone);
  return art;
 }},
 // Coit Tower: a tall fluted column with open arches at the top, on a hill
 // full of trees.
 coit:{lot:[34,30],ground:'#5f7350',scale:1.35,draw({form,tone,glow}){
  const dark=glow?'#ffd98a':tone('#4b5452'),white='#e4decf',cx=17,cy=12.6,pi=Math.PI;
  let art=form([...ring(cx,cy+1,[15.6,12],0,[13.4,10],1.5,'#5a6b46',{n:28}),disc(cx,cy+1,13.4,10,1.5,'#6c8053',28),...ring(cx,cy+1,[11.4,8.4],1.5,[10,7.2],2.9,'#66774d',{n:28}),disc(cx,cy+1,10,7.2,2.9,'#a49c8a',28)]);
  // The round drive with its wall, and the path up to it.
  art+=form(ring(cx,cy+1,[8,5.6],2.93,[8,5.6],2.94,'#7d7f7b',{n:28}))+panes([oval(cx,cy+1.2,8.6,6.1,2.94,28)],tone('#6c6f6e'))+panes([oval(cx,cy+.2,5.8,4.2,2.96,24)],tone('#7f9460'));
  art+=panes([[[cx+3,cy+1.6,2.98],[cx+9.6,cy-1.2,2.98],[cx+9.6,cy-4.6,2.98],[cx+3,cy-2.6,2.98]]],shadow);
  art+=cypress([[6.4,7.4,.9,1.5],[10.4,4.6,.95,1.5],[24.4,4.4,.95,1.5],[28.4,7.6,.9,1.5],[4.6,12.6,.85,1.5]],tone);
  // The square hall at the foot.
  const z=2.95;
  art+=form([...cube(cx-4,cy-3,8,7,z,2.6,white,'#cfc8b8'),...cube(cx-4.2,cy-3.2,8.4,7.4,z+2.6,.4,'#efe9db','#d8d1c1')])+panes([arch(front(cy+4.04),cx-.8,z,1.6,2.2),...[-3.1,1.9].map(a=>patch(front(cy+4.04),cx+a,z+.6,1.2,1.4)),...[-1.8,.4,2.2].map(a=>patch(right(cx+4.04),cy+a,z+.6,1,1.4))],dark)+form(cube(cx-1.7,cy+4,3.4,1.2,z,.3,'#d6cfbe'));
  // The shaft: flutes are narrow stripes of light and shade.
  const r=2.7,zb=z+3,zt=z+21,seen={n:40,from:-pi,to:pi};
  art+=form(ring(cx,cy+.4,[r,r],zb,[r*.96,r*.96],zt,i=>i%2?white:'#cdc6b5',seen))+panes([.45,1.15].flatMap(a=>[4,8.5,13].map(v=>[[cx+(r+.02)*Math.cos(a-.05),cy+.4+(r+.02)*Math.sin(a-.05),zb+v],[cx+(r+.02)*Math.cos(a+.05),cy+.4+(r+.02)*Math.sin(a+.05),zb+v],[cx+(r+.02)*Math.cos(a+.05),cy+.4+(r+.02)*Math.sin(a+.05),zb+v+1.2],[cx+(r+.02)*Math.cos(a-.05),cy+.4+(r+.02)*Math.sin(a-.05),zb+v+1.2]])),dark);
  // The top: tall arches, a ledge, small windows and an open rim.
  const wall=(R,z0,h,c)=>form(ring(cx,cy+.4,[R,R],z0,[R,R],z0+h,c,{n:32})),hole=(R,a,w,z0,h)=>{const p=(t,v)=>[cx+(R+.03)*Math.cos(a+t),cy+.4+(R+.03)*Math.sin(a+t),z0+v];return [p(-w,0),p(-w,h-.5),p(-w*.6,h-.12),p(0,h),p(w*.6,h-.12),p(w,h-.5),p(w,0)]},angles=[-.5,.02,.54,1.06,1.58,2.1,2.62];
  art+=wall(2.85,zt,.35,'#efe9db')+form([disc(cx,cy+.4,2.85,2.85,zt+.35,'#d8d1c1',32)])+wall(2.6,zt+.35,3.1,white)+panes(angles.map(a=>hole(2.6,a,.165,zt+.6,2.5)),glow?'#ffd98a':tone('#6e8791'))+wall(2.8,zt+3.45,.3,'#efe9db')+form([disc(cx,cy+.4,2.8,2.8,zt+3.75,'#d8d1c1',32)])+wall(2.35,zt+3.75,1.5,white)+panes(angles.map(a=>hole(2.35,a+.02,.1,zt+4.05,.95)),dark)+wall(2.45,zt+5.25,.25,'#efe9db')+form([disc(cx,cy+.4,2.45,2.45,zt+5.5,'#efe9db',28),disc(cx,cy+.4,2.05,2.05,zt+5.52,'#6f6c62',28)]);
  // Columbus in the drive, cars at the wall and trees down the slope.
  art+=form([...cube(cx-.7,cy+7,1.4,1.2,2.96,1,'#cfc8b8')])+line([[cx,cy+7.6,3.96],[cx,cy+7.6,5.3]],tone('#5f7a6a'),.55);
  art+=form([[8.4,15.4,'#a4574a'],[10.6,17,'#d9d4c8'],[23.4,16.6,'#4f7286']].flatMap(([x,y,c])=>[...cube(x,y,1.6,.95,2.96,.5,c),...cube(x+.3,y+.1,.9,.75,3.46,.4,'#2f3b40',c)]));
  art+=people([[14.4,17.4,'#d8a94e',2.95],[19.4,17.2,'#a4574a',2.95],[20.4,18.4,'#4f7286',2.95]],tone,glow);
  art+=cypress([[4,18.6,.95],[8,21.6,1],[12.6,23.4,.95],[21.4,23.4,1],[26,21.6,.95],[29.8,18,1],[31.4,12.6,.9]],tone);
  // Steps and pastel houses at the foot of the hill.
  const house=(x,c,h)=>form([...cube(x,25.6,3.4,3,0,h,c,'#8d8a80')])+panes([...grid(front(28.63),x+.3,.5,2.8,h-.9,2,Math.round(h/1.7),.6,.66),...grid(right(x+3.43),25.9,.5,2.4,h-.9,2,Math.round(h/1.7),.55,.66)],dark)+form(cube(x-.1,28.5,3.6,.25,h-.3,.4,'#e6dfcf'));
  return art+house(1.4,'#c9a58c',3.6)+house(4.9,'#a9b9b4',4.2)+house(8.4,'#d6c79f',3.4)+form(Array.from({length:8},(_,k)=>cube(14.6,28.4-k*.5,3.2,.5,0,.2*(k+1),'#b9b1a1','#d0c8b7')).reverse().flat())+house(20.6,'#b7a1a6',3.8)+house(24.1,'#d9cdb8',4.4)+house(27.6,'#9db0a0',3.5);
 }},
 // The Transamerica Pyramid with its two wings and the redwoods beside it.
 pyramid:{lot:[32,30],ground:'#8a867d',scale:1.35,draw({form,tone,glow}){
  const dark=glow?'#ffd98a':tone('#4d6470'),white='#ddd9cf',cx=12.6,cy=14.4,R=5.5,H=40,base=3.4;
  const r=z=>R*(1-(z-base)/(H-base+3.4));
  let art=paint(slab(0,26.4,32,3.6),tone('#66696c'))+lines([[[1,28.2,.04],[31,28.2,.04]]],tone('#d9c58a'),.14)+paint(slab(21.4,2,9.4,22.6,.03),tone('#6c8053'))+panes([[[cx+R,cy+R,.03],[31,cy-1.4,.03],[31,cy-9,.03],[cx+R,cy-R,.03]]],shadow);
  // Low buildings behind it.
  const block=(x,y,w,d,h,c)=>form(cube(x,y,w,d,0,h,c,'#9a978d'))+panes([...grid(front(y+d+.03),x+.3,.6,w-.6,h-1,Math.round(w/1.3),Math.round(h/1.6),.56,.6),...grid(right(x+w+.03),y+.3,.6,d-.6,h-1,Math.round(d/1.3),Math.round(h/1.6),.5,.6)],dark);
  art+=block(2,1,6,5,7.4,'#a8735c')+block(9,.8,7,4.4,5.8,'#c3b69c')+block(16.8,1,3.8,5,9,'#8f9aa0');
  // Slanted columns carry the tower over its open hall.
  art+=form(cube(cx-4.4,cy-4.4,8.8,8.8,0,base-.2,glow?'#c9a463':'#51676d','#7d8482'));
  const q=(x,y,z)=>[cx+x,cy+y,z],truss=side=>{const n=5,p=(t,z)=>side?q(R+.05,t,z):q(t,R+.05,z);return lines(Array.from({length:n*2},(_,i)=>{const w=2*R/n,k=Math.floor(i/2),a=-R+k*w;return i%2?[p(a+w/2,.05),p(a+w,base)]:[p(a+w/2,.05),p(a,base)]}),tone(white,side?.72:.94),.62)};
  art+=truss(0)+truss(1);
  const body=(a,b,c)=>[[[q(-r(a),r(a),a),q(r(a),r(a),a),q(r(b),r(b),b),q(-r(b),r(b),b)],c,[0,1,.16]],[[q(r(a),-r(a),a),q(r(a),r(a),a),q(r(b),r(b),b),q(r(b),-r(b),b)],c,[1,0,.16]]];
  const crown=33.4;
  art+=form(body(base,crown,white))+panes(Array.from({length:21},(_,i)=>base+.75+i*1.38).filter(z=>z<crown-1).flatMap(z=>{const a=r(z)-.35,b=r(z+.7)-.35;return [[q(-a,r(z)+.03,z),q(a,r(z)+.03,z),q(b,r(z+.7)+.03,z+.7),q(-b,r(z+.7)+.03,z+.7)],[q(r(z)+.03,-a,z),q(r(z)+.03,a,z),q(r(z+.7)+.03,b,z+.7),q(r(z+.7)+.03,-b,z+.7)]]}),dark);
  // Thin piers divide the windows.
  const ribs=side=>Array.from({length:9},(_,i)=>(i-4)*1.18).map(t=>{const end=Math.min(crown-.4,base+(H-base+3.4)*(1-(Math.abs(t)+.3)/R));return side?[q(r(base)+.05,t,base+.3),q(r(end)+.05,t,end)]:[q(t,r(base)+.05,base+.3),q(t,r(end)+.05,end)]});
  art+=lines(ribs(0),tone(white,.9),.24)+lines(ribs(1),tone(white,.66),.24);
  // The spire of metal slats.
  art+=form(body(crown,H+2.9,'#c4cac8'))+lines(Array.from({length:9},(_,i)=>crown+.5+i*.9).filter(z=>z<H+1.6).flatMap(z=>[[q(-r(z),r(z)+.04,z),q(r(z),r(z)+.04,z)],[q(r(z)+.04,-r(z),z),q(r(z)+.04,r(z),z)]]),tone('#8f9a9b'),.16);
  // The wing for the elevators on the right side, and the edge of the other.
  const wing=(z0,z1)=>{const x=r(z0),w=1.5;return form([[[q(x,w,z0+1),q(x+.05,w,z0),q(x+.05,w,z1),q(r(z1),w,z1)],white,[0,1,0]],[[q(r(z0)+.15,-w,z0),q(r(z0)+.15,w,z0),q(r(z0)+.15,w,z1),q(r(z0)+.15,-w,z1)],white,[1,0,0]],[[q(r(z1),-w,z1),q(r(z0)+.15,-w,z1),q(r(z0)+.15,w,z1),q(r(z1),w,z1)],'#cfcac0',up],[[q(r(z1)-.02,w,z1),q(r(z0)+.15,w,z1),q(r(z0)+.15,w,z0),q(r(z0),w,z0)],white,[0,1,0]]])};
  art+=wing(24,33.2)+form([[[q(-r(24)-.15,1.5,24),q(-r(24),1.5,24),q(-r(33.2),1.5,33.2),q(-r(24)-.15,1.5,33.2)],white,[0,1,0]]]);
  if(glow)art+=line([q(0,0,H+3),q(0,0,H+3.05)],'#fff6d8',.7);
  // Redwoods, a fountain and people under them.
  art+=form([...ring(26,19.6,[2,1.5],0,[2,1.5],.5,'#b9b1a1',{n:18}),disc(26,19.6,1.7,1.2,.45,'#6f9aa6',18)]);
  art+=pines([[23.4,5,2.1],[27.6,4,2.3],[29.4,8,2],[24.6,9.4,2.2],[28,12.6,2.1],[23.4,14.4,1.9],[29,16.6,1.8]],tone,'#40714f');
  art+=people([[22.4,20,'#a4574a'],[29.2,21.6,'#4f7286'],[24.4,23.2,'#d8a94e'],[8,23.6,'#d9d4c8'],[13.4,24,'#a4574a'],[17,23.2,'#5f7d63']],tone,glow)+grove([[3.4,24.4,.75],[19.6,24.6,.7]],tone,'#5f8f5b');
  return art+form([...cube(6,26.8,3.6,1.7,.2,.9,'#d9d4c8'),...cube(6.9,26.9,1.8,1.5,1.1,.7,'#2f3b40','#d9d4c8'),...cube(20,28,3.6,1.7,.2,.9,'#4f7286'),...cube(20.9,28.1,1.8,1.5,1.1,.7,'#2f3b40','#4f7286')]);
 }},
 // Oracle Park: the diamond opens toward the bay, where kayaks wait for home
 // runs behind the brick arcade. The glove and the bottle stand in left field.
 oraclepark:{lot:[60,52],ground:'#8c8577',scale:1.6,flood:true,beams:[[9,3.4,14],[43,3.4,13]],draw({form,tone,glow,lit,box,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#4c5f5c'):tone('#4c5f5c'),brick='#9c5541',brickDark='#82453a',green='#2f5148',steel='#29443d',cream='#dcd5c4',seat=i=>i%2?'#335850':'#3c645b';
  const hx=16,hy=15,X=46,Y=40;
  // The bay in front, with its crests, and streets at the back and the left.
  let art=paint(slab(0,43.4,60,8.6),tone('#35606e'))+paint(slab(55.4,20,4.6,32),tone('#35606e'))+crests([[4,46],[17,48.6,3],[31,46.2],[44,49.4,3],[53,47],[56.4,30],[56.8,38]],tone('#6b939d'))+form(cube(0,41.6,55.4,1.9,0,.5,'#b3a892','#bdb39d'));
  // The field: grass in arcs, clay around the bases, the track at the wall.
  const wall=[[X,hy-1.6],[X,30],[41,Y-3.4],[34,Y],[hx-1.6,Y]],flatten=(list,z,c)=>paint(list.map(([x,y])=>[x,y,z]),c),pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]);
  art+=paint(slab(3,3,X+6,Y-1,.02),tone('#5b625c'))+flatten([[hx-2.4,hy-2.4],...wall.map(([x,y])=>[x,y])],.05,tone('#a8694c',turf))+paint([[hx-1.2,hy-1.2,.07],...pull(.95,.07)],tone('#4a9455',turf));
  const from=(r,a,z=.09)=>[hx+r*Math.cos(a),hy+r*Math.sin(a),z],quarter=Math.PI/2;
  for(const [a,b] of [[13,16.4],[19.8,23.2]])art+=paint([...Array.from({length:13},(_,i)=>from(b,quarter*i/12)),...Array.from({length:13},(_,i)=>from(a,quarter*(12-i)/12))],tone('#56a261',turf));
  const clay=tone('#c08a63',turf),chalk=on('#ffffff'),base=7.4;
  art+=paint([[hx-.6,hy-.6,.1],...Array.from({length:13},(_,i)=>[hx+5+7.4*Math.cos(-.62+(quarter+1.24)*i/12),hy+5+7.4*Math.sin(-.62+(quarter+1.24)*i/12),.1])],clay)+paint([[hx+1.3,hy+1.3,.12],[hx+base-.9,hy+1.3,.12],[hx+base-.9,hy+base-.9,.12],[hx+1.3,hy+base-.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx+base/2+.2,hy+base/2+.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[X,hy,.15]],[[hx,hy,.15],[hx,Y,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx+u-.25,hy+v-.25,.5,.5,.16)),chalk)+people([[hx+4.2,hy+4,'#efece2'],[hx+9,hy+2.4,'#efece2'],[hx+3,hy+9.4,'#efece2'],[hx+7.6,hy+10,'#efece2'],[36,24,'#efece2'],[27,32,'#efece2']].map(([x,y,c])=>[x,y,c]),tone,glow);
  // Stands along both lines: a low bank, glass boxes and the upper deck.
  const ramp=(a,b,n)=>Array.from({length:n},(_,k)=>[k,k+1].map(i=>a.map((p,m)=>p.map((v,q)=>v+(b[m][q]-v)*i/n))));
  const bank=(p,q,P,Q,n)=>form(ramp([p,P],[q,Q],n).map(([[a,A],[b,B]],k)=>[[a,b,B,A],seat(k),up]))+lines(Array.from({length:3},(_,k)=>{const t=(k+1)/4;return [p.map((v,m)=>v+(P[m]-v)*t),q.map((v,m)=>v+(Q[m]-v)*t)]}),tone('#26443d',glow?1.2:1),.1);
  const face=(p,q,z,h,c,o)=>form([[[[...p,z],[...q,z],[...q,z+h],[...p,z+h]],c,o]]);
  // Behind third base, along the back.
  const bx=8,by=8.4,tx=3,ty=3;
  art+=face([tx,ty],[X,ty],0,11,'#2b4740',[0,1,0])+face([tx,ty],[tx,Y],0,11,'#345249',[1,0,0]);
  art+=bank([hx-3.4,hy-3.2,.8],[X,hy-3.2,.8],[bx,by,3.6],[X,by,3.6],16)+bank([hx-3.4,Y,.8],[hx-3.4,hy-3.2,.8],[bx,Y,3.6],[bx,by,3.6],14);
  art+=face([bx,by],[X,by],3.6,1.5,glow?'!#ffd98a':'#7f9da1',[0,1,0])+face([bx,by],[bx,Y],3.6,1.5,glow?'!#ffd98a':'#86a5a8',[1,0,0]);
  art+=lines([...Array.from({length:15},(_,i)=>[[bx+i*2.6,by+.02,3.6],[bx+i*2.6,by+.02,5.1]]),...Array.from({length:12},(_,i)=>[[bx+.02,by+i*2.7,3.6],[bx+.02,by+i*2.7,5.1]])],tone(steel),.16);
  art+=bank([bx,by,5.1],[X,by,5.1],[tx+.2,ty+.2,10.2],[X,ty+.2,10.2],17)+bank([bx,Y,5.1],[bx,by,5.1],[tx+.2,Y,10.2],[tx+.2,ty+.2,10.2],15);
  art+=lines([[[bx,by,5.14],[X,by,5.14]],[[bx,by,5.14],[bx,Y,5.14]],[[tx+.2,ty+.2,10.3],[X,ty+.2,10.3]],[[tx+.2,ty+.2,10.3],[tx+.2,Y,10.3]]],tone(cream),.24);
  // The cut ends of the stands: brick below, steel and seats above.
  const end=(put,c)=>paint([put(0,0),put(0,10.2),put(4.8,5.1),put(4.8,3.6),put(9.4,.8),put(9.4,0)],c);
  art+=end((u,z)=>[X,ty+.2+u,z],tone(steel,.7))+end((u,z)=>[tx+.2+u,Y,z],tone(brick,.88))+panes([[1,.2],[3.2,.2],[5.4,.2]].map(([a,z])=>arch((u,v)=>[tx+u,Y+.03,v],a,z,1.5,2.6)).concat([patch((u,v)=>[tx+u,Y+.03,v],.8,3.9,1.2,1.4),patch((u,v)=>[tx+u,Y+.03,v],2.5,3.9,1.2,1.4),patch((u,v)=>[tx+u,Y+.03,v],.8,6,1,1.2)]),dark)+line([[tx+.1,Y+.04,3.3],[tx+6.2,Y+.04,3.3]],tone(cream),.26);
  // Left field: bleachers, then the old glove and the bottle above them.
  art+=form(cube(X,hy-1.6,.5,16.6,0,1.6,green))+form(ramp([[X+.5,hy+16,1.6],[X+6,hy+16,4.6]],[[X+.5,hy-1.6,1.6],[X+6,hy-1.6,4.6]],1).flatMap(()=>Array.from({length:4},(_,k)=>[[[X+.5+k*1.4,hy-1.6,1.6+k*.75],[X+1.9+k*1.4,hy-1.6,2.35+k*.75],[X+1.9+k*1.4,hy+15,2.35+k*.75],[X+.5+k*1.4,hy+15,1.6+k*.75]],seat(k),up])))+form(cube(X+6.1,hy-1.6,1.2,16.6,0,4.7,brick,'#a59d8c'))+panes(Array.from({length:6},(_,i)=>arch(right(X+7.33),hy-.8+i*2.7,.2,1.7,3)),dark)+form([[[[X+.5,hy+15,0],[X+6.1,hy+15,0],[X+6.1,hy+15,4.6],[X+.5,hy+15,1.6]],brick,[0,1,0]]]);
  const mitt=(u,v)=>[X+3.6+u*.72,hy+10-u*.4,5.2+v],leather=tone('#8a5a38',glow?1.4:1);
  art+=form(cube(X+2.6,hy+9.2,2,1.6,3,2.4,'#5c6a66'))+lines([[-1.3,1.7,-1.7,3.6],[-.5,1.9,-.7,4.6],[.4,1.9,.4,4.7],[1.2,1.7,1.5,4]].map(([a,b,c,d])=>[mitt(a,b),mitt(c,d)]),leather,.95)+line([mitt(1.5,.9),mitt(2.5,2.4)],leather,.95)+paint(Array.from({length:12},(_,i)=>mitt(1.75*Math.cos(i*Math.PI/6),1.35+1.3*Math.sin(i*Math.PI/6))),tone('#9c6a44',glow?1.4:1))+paint(Array.from({length:10},(_,i)=>mitt(.85*Math.cos(i*Math.PI/5),1.75+.75*Math.sin(i*Math.PI/5))),tone('#74492d',glow?1.4:1));
  const bottle=t=>[X+3+t*.9,hy+2.6,5+t*3.4];
  art+=form(cube(X+1.8,hy+1.4,3,2.4,3,2,'#5c6a66'))+line([bottle(0),bottle(1)],tone('#5d8f78',glow?1.4:1),1.9)+line([bottle(1),bottle(1.5)],tone('#5d8f78',glow?1.4:1),1)+line([bottle(1.5),bottle(1.62)],on('#c4553f'),1)+line([bottle(.42),bottle(.6)],on('#c4553f'),1.7);
  art+=form(prism([[X,30],[X+.5,30.2],[41.4,Y-2.8],[41,Y-3.4]],0,2.6,green,'#4a6a60'));
  // Center field: the board from behind, on its steel frame.
  art+=form(cube(42.6,34.4,9,1.2,0,3,'#4a6a60','#6b7d78'))+lines([43.4,46.6,50.2].map(x=>[[x,35.7,3],[x,35.7,10.4]]),tone(steel),.5)+form(cube(41.8,34.4,10.4,1.1,4.6,6.4,'#24302e','#3b4845'))+line([[42.4,35.53,10.2],[51.6,35.53,10.2]],on('#c98a4e'),.3)+lines([[[43,35.55,5.4],[47,35.55,9.6],[51.2,35.55,5.4]]],tone('#40524d'),.26);
  // The wall of right field with its arches over the water.
  art+=form(prism([[41,Y-3.4],[41.4,Y-2.8],[34.2,Y+.7],[34,Y]],0,3.4,brick,'#cfc6b4'))+form(cube(9.4,Y,24.8,.7,0,3.9,brick,'#cfc6b4'))+panes(Array.from({length:9},(_,i)=>arch(front(Y+.73),10.2+i*2.66,.5,1.9,2.6)),dark)+line([[9.4,Y+.75,3.55],[34.2,Y+.75,3.55]],tone(cream),.24)+lines(Array.from({length:10},(_,i)=>[[9.9+i*2.66,Y+.76,.5],[9.9+i*2.66,Y+.76,3.3]]),tone(brickDark),.3);
  // The brick clock tower at the corner, with its hipped roof.
  const cx=2.4,cy=Y-.4;
  art+=form(cube(cx-2,cy,4,3.8,0,12.4,brick))+panes([patch(front(cy+3.83),cx-.6,1,1.2,2.6),patch(front(cy+3.83),cx-.6,4.4,1.2,2.4),patch(right(cx+2.03),cy+1.3,4.4,1.2,2.4),patch(right(cx+2.03),cy+1.3,1,1.2,2.6)],dark)+line([[cx-2,cy+3.86,3.8],[cx+2.06,cy+3.86,3.8],[cx+2.06,cy,3.8]],tone(cream),.34)+form(cube(cx-2.2,cy-.2,4.4,4.2,12.2,.5,cream));
  for(const put of [(a,z)=>[cx+a,cy+3.85,9.9+z],(a,z)=>[cx+2.05,cy+1.9-a,9.9+z]])art+=paint(Array.from({length:16},(_,i)=>put(1.25*Math.cos(i*Math.PI/8),1.25*Math.sin(i*Math.PI/8))),glow?'#fff0c8':tone('#f0ece0'))+lines([[put(0,0),put(-.4,.55)],[put(0,0),put(.1,.9)]],'#2b3134',.18);
  art+=form(pitched(flat,cx-2.3,cy+4.1,4.6,4.4,12.7,2.6,'#7f9a92','#7f9a92',{hip:2.1}))+flagpole(cx,cy+1.9,15.2,3.2,'#c98a4e',tone);
  // Light towers over the stands.
  for(const [x,y] of [[9,3.4],[26,3.4],[43,3.4]])art+=lines([[[x-1,y,10],[x-1,y,14]],[[x+1,y,10],[x+1,y,14]],[[x-1,y,10.6],[x+1,y,13.4]]],tone('#5b6b68'),.24)+form(cube(x-2.4,y-.3,4.8,.6,13.6,2.4,'#46565a'))+panes(grid(front(y+.33),x-2.3,13.7,4.6,2.2,6,3,.72,.72),glow?'#fffbe0':tone('#dfe6e4'))+(x!==26?spotlight(x,y,16,glow,box):'');
  art+=lines(Array.from({length:8},(_,i)=>[[11.8+i*2.1,Y+.7,3.8],[11.8+i*2.1,Y+.7,4.5]]),tone('#5b6468'),.12)+onSign('ORACLE PARK',11.4,Y+.78,3.98,.92,.62,on('#f0e6cf'),.28);
  art+=palms([[52.6,38.6,.72],[53.6,33.4,.7],[53.6,27.6,.72]],tone);
  // People on the walk, kayaks and sailboats in the cove.
  art+=people([[13,42.6,'#c98a4e'],[15,42.8,'#4f7286'],[24,42.7,'#a4574a'],[31,42.6,'#c98a4e'],[37,42.7,'#5f7d63'],[47,42.7,'#c98a4e']].map(([x,y,c])=>[x,y,c,.5]),tone,glow);
  const kayak=(x,y,c)=>line([[x-1,y,.18],[x+1,y,.18]],tone(c),.5)+line([[x,y,.5],[x,y,1.15]],tone('#c98a4e'),.62)+line([[x,y,1.75],[x,y,1.8]],tone('#d9a884'),.52)+line([[x-.9,y+.5,1.1],[x+.9,y-.4,.7]],tone('#e6dfcf'),.13);
  return art+kayak(16,46.4,'#a4574a')+kayak(25,48.6,'#c79a48')+kayak(36,47.4,'#4f7286')+boat(48,46.6,'#d8d2c4',{sail:'#e7e0cf',size:1.05});
 }},
 // Chase Center: white bands that wind around the arena, glass behind them,
 // and a big screen over the plaza.
 chasecenter:{lot:[54,46],ground:'#8c8a83',scale:1.5,beams:[[18.4,18.6,12.6],[33.6,18.6,12.6]],draw({form,tone,glow,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),white='#dcdcd6',cx=26,cy=19,pi=Math.PI,n=42;
  let art=paint(slab(0,42,54,4),tone('#66696c'))+lines([[[1,44,.04],[53,44,.04]]],tone('#d9c58a'),.14)+panes(Array.from({length:7},(_,i)=>slab(38+i*.95,42.2,.5,3.5,.05)),tone('#d9d7cc'))+paint(slab(0,34.6,54,7.4,.03),tone('#a59f93'))+lines(Array.from({length:13},(_,i)=>[[2+i*4.2,34.7,.05],[2+i*4.2,41.9,.05]]),tone('#968f82'),.1);
  art+=panes([oval(cx+4.6,cy-1.8,22.6,15.2,.03,36)],shadow);
  // A band of the wall between two heights that change on the way around.
  const at=(a,[rx,ry],z)=>[cx+rx*Math.cos(a),cy+ry*Math.sin(a),z],band=(r0,z0,r1,z1,c,{from=-1.3,to=3.7}={})=>form(Array.from({length:n},(_,i)=>{const a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,m=(a+b)/2,v=(f,q)=>typeof f==='function'?f(q):f;return [[at(a,r0,v(z0,a)),at(b,r0,v(z0,b)),at(b,r1,v(z1,b)),at(a,r1,v(z1,a))],typeof c==='function'?c(i):c,[Math.cos(m),Math.sin(m),.01]]})),shelf=(r0,r1,z,c)=>form(Array.from({length:n},(_,i)=>{const a=-1.3+5*i/n,b=-1.3+5*(i+1)/n,v=q=>typeof z==='function'?z(q):z;return [[at(a,r0,v(a)),at(b,r0,v(b)),at(b,r1,v(b)),at(a,r1,v(a))],c,up]}));
  const rise=q=>5.1+1.5*Math.sin(q-.5),high=q=>8.7+1.1*Math.sin(q-.2);
  art+=band([19.4,12.6],0,[19.4,12.6],2,'#5d4a3f')+band([19.4,12.6],1.9,[19.8,12.9],q=>rise(q)-1.9,i=>glow?'!#ffdc98':i%2?'#4f6f7c':'#587a87');
  art+=lines(Array.from({length:29},(_,i)=>{const a=-1+i*.142;return [at(a,[19.6,12.8],2),at(a,[19.9,13],rise(a)-1.9)]}),tone('#c9cdca'),.12);
  art+=band([20.6,13.5],q=>rise(q)-2,[21.2,13.9],rise,white)+shelf([21.2,13.9],[18.6,12],rise,'#c5c5bf');
  art+=band([18.8,12.1],rise,[18.9,12.2],q=>high(q)-1.4,i=>glow?'!#ffdc98':i%2?'#4f6f7c':'#587a87')+lines(Array.from({length:29},(_,i)=>{const a=-1+i*.142;return [at(a,[18.95,12.25],rise(a)),at(a,[18.95,12.25],high(a)-1.4)]}),tone('#c9cdca'),.12);
  art+=band([19.8,12.9],q=>high(q)-1.6,[20.2,13.2],q=>high(q)+.9,white)+lines([q=>rise(q)-1,q=>high(q)-.3].map((f,k)=>Array.from({length:41},(_,i)=>{const a=-1.05+i*.1;return at(a,k?[20.05,13.05]:[20.95,13.75],f(a))})),tone('#b9bab4'),.12);
  // The roof, with a ring, a dome of panels and machines.
  const lid=Array.from({length:n},(_,i)=>{const a=2*pi*i/n;return at(a,[20.2,13.2],high(a)+.9)});
  art+=form([[lid,'#c9cac4',up]])+paint(Array.from({length:n},(_,i)=>{const a=2*pi*i/n;return at(a,[19,12.2],high(a)+.75)}),tone('#a3a6a2'));
  art+=form([...ring(cx,cy-.4,[16.6,10.4],10,[15.6,9.7],11.4,'#d3d4ce',{n:36}),disc(cx,cy-.4,15.6,9.7,11.4,'#e1e1db',36)])+form([...ring(cx,cy-.4,[10.8,6.7],11.4,[10.2,6.3],12,'#c5c7c2',{n:36}),disc(cx,cy-.4,10.2,6.3,12,'#d3d4ce',36)])+lines(Array.from({length:18},(_,i)=>{const a=i*pi/9;return [[cx+10.4*Math.cos(a),cy-.4+6.5*Math.sin(a),11.45],[cx+15.4*Math.cos(a),cy-.4+9.6*Math.sin(a),11.45]]}),tone('#c3c5bf'),.12);
  art+=form([...cube(cx-4.4,cy-3,3,2,12,.8,'#a9adab'),...cube(cx+1.6,cy-3.2,3.4,2,12,.8,'#a9adab')]);
  art+=spotlight(18.4,18.6,12,glow,box)+spotlight(33.6,18.6,12,glow,box);
  // Letters along the upper band, and the screen above the doors.
  const letter=(text,a0,step)=>word(text,(u,v)=>{const a=a0-u*step;return at(a,[20.25,13.25],high(a)-1.15+v*.78)},glow?'#fff0cf':tone('#33464f'),.3);
  art+=letter('CHASE CENTER',2.02,.052);
  art+=form(cube(20.4,33.4,11.6,.7,2.2,6.2,'#2b3338','#454e52'))+paint([[20.9,34.13,2.7],[31.5,34.13,2.7],[31.5,34.13,7.9],[20.9,34.13,7.9]],on('#33587a'))+paint([[20.9,34.14,2.7],[26.4,34.14,2.7],[24,34.14,7.9],[20.9,34.14,7.9]],on('#c79a48'))+paint(Array.from({length:18},(_,i)=>[27.9+1.75*Math.cos(i*pi/9),34.16,5.3+1.75*Math.sin(i*pi/9)]),on('#c4753f'))+lines([[[26.2,34.18,5.3],[29.6,34.18,5.3]],[[27.9,34.18,3.6],[27.9,34.18,7]],[[26.7,34.18,4.1],[27.3,34.18,5.3],[26.7,34.18,6.5]],[[29.1,34.18,4.1],[28.5,34.18,5.3],[29.1,34.18,6.5]]],'#3a2a22',.14)+form([...cube(21.6,33.6,.6,.5,0,2.2,'#5b6468'),...cube(30.2,33.6,.6,.5,0,2.2,'#5b6468')]);
  // The plaza: a lawn, mirror balls, trees and fans.
  art+=paint(oval(11.4,37.8,5.4,2.2,.06,24),tone('#6f9a5e'))+form([[42,37.4,1.05],[45.2,38.6,1.25],[48.4,37.2,1]].flatMap(([x,y,r])=>[[oval(x+r*.7,y-r*.3,r*1.1,r*.7,.05,12),'!'+shadow,up],...dome(x,y,r,r*.9,r,'#c3cccf',{n:14,rows:4})]))+[[42,37.4,1.05],[45.2,38.6,1.25],[48.4,37.2,1]].map(([x,y,r])=>paint(Array.from({length:18},(_,i)=>[r*Math.cos(i*pi/9),r*Math.sin(i*pi/9)]).map(flatly(x,y,r*.95,1)),tone('#aab7bc'))+paint(Array.from({length:12},(_,i)=>[-.28*r+.42*r*Math.cos(i*pi/6),.34*r+.38*r*Math.sin(i*pi/6)]).map(flatly(x,y,r*.95,1)),tone('#e3e9ea'))).join('');
  art+=people([[17,37,'#c79a48'],[18.6,38.4,'#4f7286'],[22.6,36.8,'#4f7286'],[25,38.2,'#c79a48'],[27.4,36.6,'#d9d4c8'],[29.6,38.8,'#4f7286'],[34,37.6,'#c79a48'],[36.4,39.4,'#a4574a'],[24,40.4,'#5f7d63'],[10,37.6,'#a4574a'],[13,38.4,'#d9d4c8']],tone,glow)+grove([[3.4,39.8,.85],[8.4,40.8,.8],[15.4,40.9,.8],[31.4,40.9,.8],[51,40.4,.85],[50.8,33.4,.9],[2.8,32.6,.9]],tone,'#5f8f5b');
  return art+form([...cube(6,42.8,3.6,1.7,.2,.9,'#d9d4c8'),...cube(6.9,42.9,1.8,1.5,1.1,.7,'#2f3b40','#d9d4c8'),...cube(24,43.8,3.6,1.7,.2,.9,'#a4574a'),...cube(24.9,43.9,1.8,1.5,1.1,.7,'#2f3b40','#a4574a')]);
 }},
 // Pier 39: old wooden houses along both sides of the boardwalk, the carousel
 // at its end, sea lions on their floats and sails in the marina.
 pier39:{lot:[56,48],ground:'#35606e',scale:1.5,draw({form,tone,glow,boat}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#46585f'),lit=glow?1.3:1,pi=Math.PI,z=1.2;
  let art=crests([[3,5],[7,16,3],[3,36,3],[9,44],[50,4,3],[46,42,3],[52,30],[12,30],[49,17,3]],tone('#6b939d'));
  // The deck of planks on its piles.
  const x0=16,x1=42,y0=3,y1=45;
  art+=panes([[[x1,y1,.03],[x1+3,y1-1.4,.03],[x1+3,y0-1.4,.03],[x1,y0,.03]]],shadow)+form(cube(x0,y0,x1-x0,y1-y0,.5,.7,'#8a7357','#a98f6e'))+lines([...Array.from({length:14},(_,i)=>[[x0+1+i*1.9,y1-.1,.02],[x0+1+i*1.9,y1-.1,.6]]),...Array.from({length:21},(_,i)=>[[x1-.1,y0+1+i*2,.02],[x1-.1,y0+1+i*2,.6]])],tone('#5f4a38'),.4)+lines(Array.from({length:20},(_,i)=>[[x0,y0+1.2+i*2.1,z+.02],[x1,y0+1.2+i*2.1,z+.02]]),tone('#96795a'),.1);
  // Floats for the sea lions, and the docks of the marina.
  const floats=[[3,9],[8.6,9],[3,14.6],[8.6,14.6],[3,20.2],[8.6,20.2],[5.8,25.8]];
  for(const [i,[x,y]] of floats.entries()){
   art+=form(cube(x,y,4.6,3.7,.1,.45,'#8b7a62','#a8967a'))+lines([1.2,2.4].map(v=>[[x,y+v,.57],[x+4.6,y+v,.57]]),tone('#8f7d63'),.1);
   const seal=(a,b,k,c)=>{const f=k?1:-1;return panes([oval(a+.3,b-.1,1.15,.5,.58,10)],shadow)+line([[a-f*.95,b,.78],[a+f*.45,b,.95]],tone(c),.72)+line([[a+f*.35,b,.95],[a+f*.8,b,1.62]],tone(c),.52)+line([[a+f*.8,b,1.68],[a+f*1.08,b,1.74]],tone(c),.36)+line([[a-f*.95,b,.72],[a-f*1.4,b+.1,.66]],tone(c,.8),.28)};
   art+=seal(x+1.5,y+.95,i%2,'#6b5443')+(i%3?seal(x+3.1,y+1.8,!(i%2),'#8a6c50'):'')+seal(x+1.7,y+2.8,i%3===1,i%2?'#54423a':'#7a5f49')}
  art+=form([...cube(47.6,5,1,36,.1,.4,'#9d9078','#b5a88d'),...[8,14,20,26,32,38].flatMap(y=>cube(48.6,y,5.6,.6,.1,.4,'#9d9078','#b5a88d'))]);
  // Two-story houses with shingles, trim, awnings and gables.
  const house=(x,y,w,d,h,c,{roof='#6b6f6c',awning='#a4574a',gabled=true,trim='#ddd4c0'}={})=>{
   let s=panes([[[x+w,y+d,z+.02],[x+w+1.4,y+d-.6,z+.02],[x+w+1.4,y-.6,z+.02],[x+w,y,z+.02]]],shadow)+form(cube(x,y,w,d,z,h,c,roof));
   const n=Math.max(1,Math.round(w/1.9)),m=Math.max(1,Math.round(d/1.9));
   s+=panes([...grid(front(y+d+.03),x+.2,z+.25,w-.4,1.9,n,1,.72,.95),...grid(front(y+d+.03),x+.2,z+2.7,w-.4,h-2.9,n,1,.46,.72),...grid(right(x+w+.03),y+.2,z+.25,d-.4,1.9,m,1,.72,.95),...grid(right(x+w+.03),y+.2,z+2.7,d-.4,h-2.9,m,1,.46,.72)],dark)+lines([[[x,y+d+.05,z+2.5],[x+w+.05,y+d+.05,z+2.5],[x+w+.05,y,z+2.5]],[[x,y+d+.05,z+h],[x+w+.05,y+d+.05,z+h],[x+w+.05,y,z+h]],[[x+w,y+d+.04,z],[x+w,y+d+.04,z+h]]],tone(trim),.2);
   s+=form([[[[x+.2,y+d,z+2.45],[x+w-.2,y+d,z+2.45],[x+w-.2,y+d+1,z+1.95],[x+.2,y+d+1,z+1.95]],awning,[0,1,1]],[[[x+w,y+.2,z+2.45],[x+w,y+d-.2,z+2.45],[x+w+1,y+d-.2,z+1.95],[x+w+1,y+.2,z+1.95]],awning,[1,0,1]]]);
   if(gabled){s+=form(w>=d?gable(x-.2,y-.2,w+.4,d+.4,z+h,1.7,roof,c):pitched(flat,x-.2,y+d+.2,w+.4,d+.4,z+h,1.7,roof,c,{across:true}))}
   return s};
  // The carousel under its striped top at the far end.
  const mx=29,my=8.4;
  art+=house(17,4,8,6.4,4.6,'#7b7263')+house(33.4,4,7.6,6.4,4.6,'#6f7c80',{awning:'#4f7286'});
  art+=panes([oval(mx+.9,my-.3,3.4,2.5,z+.02,18)],shadow)+form([...ring(mx,my,[3,2.9],z,[3,2.9],z+.4,'#c9b98f',{n:20}),disc(mx,my,3,2.9,z+.4,'#d8c9a2',20)])+lines([0,1,2,3,4,5,6,7].map(i=>[[mx+2.4*Math.cos(i*pi/4),my+2.3*Math.sin(i*pi/4),z+.4],[mx+2.4*Math.cos(i*pi/4),my+2.3*Math.sin(i*pi/4),z+2.9]]),on('#d8b45c'),.18)+line([[mx,my,z+.4],[mx,my,z+2.9]],tone('#c4a05a',lit),1.4)+[[-1.6,1.4,'#d9d4c8'],[.2,2.1,'#a4574a'],[1.8,1.1,'#4f7286']].map(([a,b,c])=>line([[mx+a-.4,my+b,z+1.3],[mx+a+.4,my+b,z+1.3]],tone(c,lit),.5)).join('')+form([...ring(mx,my,[3.3,3.2],z+2.8,[3.3,3.2],z+3.4,i=>i%2?'#b5503f':'#e4d7b8',{n:20}),...ring(mx,my,[3.3,3.2],z+3.4,[.05,.05],z+5.4,i=>i%2?'#b5503f':'#e4d7b8',{n:20})])+flagpole(mx,my,z+5.3,1.8,'#c79a48',tone);
  if(glow)art+=lines(Array.from({length:12},(_,i)=>{const a=-.6+i*.3;return [[mx+3.35*Math.cos(a),my+3.25*Math.sin(a),z+3.05],[mx+3.36*Math.cos(a),my+3.25*Math.sin(a),z+3.05]]}),'#fff0c2',.28);
  const crowd=(list)=>people(list.map(([x,y,c])=>[x,y,c,z]),tone,glow);
  art+=crowd([[26.6,13.6,'#a4574a'],[30.4,13,'#4f7286'],[32,14.6,'#d8a94e']]);
  art+=house(17,13,7,6.6,4.4,'#8c7b66',{awning:'#4f7d63'})+crowd([[27.4,17.6,'#d9d4c8'],[29.4,19,'#5f7d63'],[31.4,17.8,'#a4574a'],[33,20.4,'#4f7286'],[26,20.6,'#d8a94e']])+house(34.6,13.2,6.4,6.2,4.4,'#a08c74',{awning:'#c79a48'});
  art+=house(17,22.2,8,6.4,5,'#6f7c80',{awning:'#c79a48',roof:'#5f6568'})+crowd([[27.2,24.4,'#4f7286'],[29.6,25.6,'#a4574a'],[31.8,24.6,'#d9d4c8'],[28.4,28.4,'#d8a94e'],[31,29.4,'#5f7d63']])+house(33.6,22.2,7.4,6.4,5,'#7b7263',{awning:'#a4574a'});
  art+=house(17,31.4,7,6.4,4.4,'#a08c74',{awning:'#a4574a'})+crowd([[26,33,'#a4574a'],[28.4,34.2,'#d9d4c8'],[30.6,32.8,'#4f7286'],[32.8,35.6,'#c79a48'],[27,37.2,'#5f7d63'],[30,38.4,'#a4574a']])+house(34.6,31.4,6.4,6.4,4.4,'#6f7c80',{awning:'#4f7d63'});
  // The gate with its name, lamps, flags and flower tubs.
  art+=lamps([[25.4,20.8],[33,30.2],[25.4,30.2],[33.2,12.2]].map(([x,y])=>[x,y]),tone,glow,4);
  const gy=41.6;
  art+=form([...cube(20,gy,1.2,1.2,z,5.4,'#7a5f45'),...cube(36.4,gy,1.2,1.2,z,5.4,'#7a5f45')])+form(cube(19.4,gy+.1,18.8,1,z+4.6,2.6,'#3f6676','#54808f'))+line([[19.8,gy+1.13,z+4.95],[37.8,gy+1.13,z+4.95]],on('#d8b45c'),.2)+onSign('PIER 39',23.6,gy+1.15,z+5.25,1.12,.78,on('#f1e6cc'),.34)+flagpole(20.6,gy+.6,z+7.2,2.6,'#a4574a',tone)+flagpole(37,gy+.6,z+7.2,2.6,'#c79a48',tone);
  art+=[[18.4,43.4],[22.6,43.8],[34.6,43.8],[39.4,43.4]].map(([x,y])=>form([...ring(x,y,[.75,.75],z,[.95,.95],z+.7,'#7a5f45',{n:10}),disc(x,y,.95,.95,z+.7,'#5f8f5b',10)])+lines([[-.5,0],[.1,.35],[.5,-.2],[-.05,-.4]].map(([a,b])=>[[x+a,y+b,z+.95],[x+a+.02,y+b,z+.95]]),tone('#c9707a',lit),.42)).join('')+crowd([[25.4,43.6,'#4f7286'],[28,42.9,'#a4574a'],[30.4,44,'#d8a94e'],[32.4,43.2,'#d9d4c8']]);
  // Boats at the docks.
  for(const [x,y,c] of [[51.4,11.4,'#4f7286'],[51.6,17.4,'#a4574a'],[51.4,23.4,'#5f7d63'],[51.6,29.4,'#d8d2c4'],[51.4,35.4,'#4f7286']])art+=boat(x,y,c,{size:1.05})+line([[x-.2,y,.8],[x-.2,y,6.4]],tone('#d9dcd6'),.16)+line([[x-.2,y,1.7],[x-1.7,y,1.7]],tone('#e6e0d2'),.34);
  return art;
 }},
 // The Palace of Fine Arts: the domed rotunda by its lagoon, with the curved
 // colonnade behind it.
 finearts:{lot:[56,46],ground:'#6c8053',scale:1.5,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),lit=glow?1.25:1,stone='#cda583',stoneLight='#dcbb9b',stoneDark='#b18a69',cx=28,cy=18,pi=Math.PI;
  let art=paint(slab(0,0,56,5,.02),tone('#5f7350'))+grove([[4,2.6,1.1],[10,1.8,1],[17,2.2,1.05],[38,2,1.05],[45,2.2,1],[52,2.8,1.1]],tone,'#4c7a55');
  // The colonnade: pairs of columns under a heavy beam, in two arms.
  const arm=(a0,a1,n)=>{const p=(a,r,z)=>[cx+r*1.18*Math.cos(a),cy+4.6+r*.82*Math.sin(a),z],list=Array.from({length:n},(_,i)=>a0+(a1-a0)*i/(n-1));
   const quads=(r0,r1,z0,z1,c)=>list.slice(1).flatMap((b,i)=>{const a=list[i],m=(a+b)/2;return [[[p(a,r0,z0),p(b,r0,z0),p(b,r0,z1),p(a,r0,z1)],c,[-Math.cos(m),-Math.sin(m),0]],[[p(a,r1,z0),p(b,r1,z0),p(b,r1,z1),p(a,r1,z1)],c,[Math.cos(m),Math.sin(m),0]],[[p(a,r0,z1),p(b,r0,z1),p(b,r1,z1),p(a,r1,z1)],stoneLight,up]]});
   const col=(a,r)=>line([p(a,r,.5),p(a,r,7.2)],tone(stone,lit),.78)+line([p(a,r,.5),p(a,r,7.2)].map(([x,y,z])=>[x+.2,y-.13,z]),tone(stoneDark,lit),.3)+line([p(a,r,7),p(a,r,7.2)],tone(stoneLight,lit),1.05);
   const cap=a=>[[[p(a,16.4,0),p(a,19.4,0),p(a,19.4,.5),p(a,16.4,.5)],'#b9a68c'],[[p(a,16.4,7.2),p(a,19.4,7.2),p(a,19.4,8.7),p(a,16.4,8.7)],stone]].map(([q,c])=>[q,c,[a===a1?1:-1,.6,0]]);
   return panes([list.map(a=>p(a,20,.03)).concat([...list].reverse().map(a=>p(a,16.6,.03)))].map(l=>l.map(([x,y,z])=>[x+1.4,y-.5,z])),shadow)+form(quads(16.4,19.4,0,.5,'#b9a68c'))+list.map(a=>col(a,18.8)).join('')+list.map(a=>col(a,17)).join('')+form([...quads(16.4,19.4,7.2,8.7,stone),...cap(a0),...cap(a1)])+lines([list.map(a=>p(a,16.38,8.35))],tone(stoneLight,lit),.26)+form(list.filter((_,i)=>i%3===0).flatMap(a=>{const [x,y]=p(a,17.9,0);return cube(x-1,y-.9,2,1.8,8.7,1.5,stoneDark,stoneLight)}))};
  art+=panes([[[cx+5,cy-6.6,.05],[cx+5,cy+6.6,.05],[cx+15,cy+2.6,.05],[cx+15,cy-7,.05]]],shadow)+arm(pi*1.06,pi*1.4,10)+arm(pi*1.6,pi*1.94,10);
  // The lagoon with a stone rim, reeds and swans.
  const shore=[[3,33],[9,29.4],[18,29],[24,31],[32,31],[38,29],[47,29.4],[53,33],[52.6,40],[46,43.4],[30,44.2],[12,43.6],[4,40]];
  art+=paint(slab(8,24,40,7,.02),tone('#b3a58c'))+paint(bend(shore,.03,6),tone('#b9ab90'))+paint(bend(shore.map(([x,y])=>[28+(x-28)*.975,36.6+(y-36.6)*.94]),.05,6),tone('#3f6f78'));
  art+=lines([[23,35.4],[25.6,37.2],[22.8,39],[27,40.6]].map(([x,y],i)=>[[x,y,.08],[x+8-i,y,.08]]),glow?'#e0b070':tone('#a08c78'),.2)+crests([[7,35],[12,40,3],[43,36,3],[46,40.4],[9,37.6]],tone('#7aa0a4'));
  // The rotunda stands on eight broad piers with an arch between each two.
  const r=8.4,k=.94,at=(a,q,z)=>[cx+q*Math.cos(a),cy+q*k*Math.sin(a),z],turn=pi/8,corner=i=>turn+i*pi/4,h=11,seen=[7,0,1,2,3];
  art+=form([...ring(cx,cy,[10.8,10.2],0,[10.8,10.2],.5,'#c3ae92',{n:32}),disc(cx,cy,10.8,10.2,.5,glow?'!#c99f69':'#d0bc9f',32)]);
  // The inside of the far walls shows through the arches.
  art+=form([3,4,5,6,7].map(i=>[[at(corner(i),r-.6,.5),at(corner(i+1),r-.6,.5),at(corner(i+1),r-.6,h),at(corner(i),r-.6,h)],glow?'!#d9a05c':'#8f6a50',[-Math.cos(corner(i)+pi/8),-Math.sin(corner(i)+pi/8),0]]));
  const wallArch=(i,q)=>{const a=at(corner(i),q,0),b=at(corner(i+1),q,0),put=(u,z)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,z],top=Array.from({length:13},(_,j)=>put(.5-.3*Math.cos(pi*j/12),6.4+2.6*Math.sin(pi*j/12)));return {put,face:[put(0,.5),put(.2,.5),...top,put(.8,.5),put(1,.5),put(1,h),put(0,h)],top}};
  for(const i of [4,5,6])art+=paint(wallArch(i,r-.58).top.concat([wallArch(i,r-.58).put(.8,.5),wallArch(i,r-.58).put(.2,.5)]),glow?'#e9b87a':tone('#a3795a'));
  const order=[7,3,0,2,1];
  for(const i of order){
   const m=corner(i)+pi/8,o=[Math.cos(m),Math.sin(m),0],{put,face,top}=wallArch(i,r),deep=wallArch(i,r-1.5);
   // The thickness of the arch, then the wall around it.
   art+=form(top.slice(1).map((p,j)=>[[top[j],p,deep.top[j+1],deep.top[j]],stoneDark,[-o[0],-o[1],-.4]]).filter((_,j)=>j<12))+panes([[put(.2,.5),put(.2,6.4),deep.put(.2,6.4),deep.put(.2,.5)],[put(.8,.5),put(.8,6.4),deep.put(.8,6.4),deep.put(.8,.5)]],tone(stoneDark,.7*lit))+form([[face,stone,o]])+line(top,tone(stoneLight,lit),.3);
   const dim=o[0]*o[0]*(o[0]>0?.62:.96)+o[1]*o[1]*(o[1]>0?.88:.72);
   // Paired columns stand in front of every pier.
   for(const u of [.08,.92]){const q=(r+.75)/r,b=put(u,0),p=[cx+(b[0]-cx)*q,cy+(b[1]-cy)*q];art+=line([[...p,.5],[...p,h-1.2]],tone(stoneLight,Math.min(1,dim+.12)*lit),.86)+line([[p[0]+.22,p[1]-.14,.7],[p[0]+.22,p[1]-.14,h-1.4]],tone(stoneDark,dim*lit),.3)+line([[...p,h-1.35],[...p,h-1.2]],tone('#e6c9ab',lit),1.15)}}
  // The heavy ledge, the band of reliefs and the dome.
  const eight=(q,z,Q,H,c)=>form(ring(cx,cy,[q,q*k],z,[Q,Q*k],z+H,c,{n:8,from:turn,to:turn+2*pi})),lid=(q,z,c)=>form([[Array.from({length:8},(_,i)=>at(corner(i),q,z)),c,up]]);
  art+=eight(r+1.1,h-1.1,r+1.3,1.2,stoneLight)+lid(r+1.3,h+.1,'#c3a384')+eight(r-.3,h+.1,r-.3,2.6,stone);
  for(const i of seen.filter(i=>i!==3)){const a=at(corner(i),r-.27,0),b=at(corner(i+1),r-.27,0),put=(u,z)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,z];art+=panes([patch(put,.12,h+.6,.76,1.5)],tone(stoneDark,lit))+lines([.22,.34,.46,.58,.7,.8].map((u,j)=>[put(u,h+.8),put(u+(j%2?.03:-.02),h+1.7)]),tone(stoneLight,lit),.3)}
  art+=eight(r,h+2.7,r+.1,.5,stoneLight)+lid(r+.1,h+3.2,'#c3a384')+form(ring(cx,cy,[6.9,6.5],h+3.2,[6.9,6.5],h+4.2,stone,{n:32}));
  art+=form(Array.from({length:6},(_,j)=>{const f=q=>[Math.max(.03,6.8*Math.cos(q*pi/12)),h+4.2+4.9*Math.sin(q*pi/12)],[a,b]=f(j),[c,e]=f(j+1);return ring(cx,cy,[a,a*k],b,[c,c*k],e,i=>i%2?'#c07f55':'#cb8c61',{n:32}).map(([p,q,o])=>[p,q,[o[0],o[1],.2+j*.3]])}).flat());
  // Willows, swans, people on the path and lamps.
  art+=grove([[5.4,27.4,1.15],[50.6,27.2,1.15],[46.4,25.6,.95],[9.6,25.4,.95]],tone,'#5f8f5b')+lamps([[17.4,29],[38.6,29]],tone,glow,3.2)+people([[13.4,27.6,'#a4574a'],[15,28,'#4f7286'],[24.6,29.4,'#d8a94e'],[31.6,29.6,'#d9d4c8'],[33,29.2,'#a4574a'],[41.6,27.8,'#5f7d63']],tone,glow);
  const swan=(x,y,f)=>panes([oval(x+.3,y,1,.5,.07,10)],shadow)+line([[x-f*.5,y,.42],[x+f*.4,y,.42]],tone('#f4f2ea'),.82)+line([[x+f*.65,y,.5],[x+f*.95,y,1.1],[x+f*.8,y,1.6],[x+f*1.1,y,1.72]],tone('#f4f2ea'),.26)+line([[x+f*1.2,y,1.68],[x+f*1.4,y,1.62]],on('#c98a4e'),.2);
  return art+swan(12.6,36.8,1)+swan(41,39.6,-1)+swan(44.4,38.2,-1)+lines([[5.6,38],[6,39.4],[50,36.4],[50.6,38],[49.6,39.6]].flatMap(([x,y])=>[-.3,0,.35].map(q=>[[x+q*.5,y,.05],[x+q,y,1.7]])),tone('#6f8a50'),.2);
 }},
 // The Conservatory of Flowers: a white glass dome with two long wings, on a
 // rise behind beds of flowers.
 conservatory:{lot:[60,42],ground:'#6f8a55',scale:1.45,draw({form,tone,glow}){
  const lit=glow?1.12:1,pi=Math.PI,cx=30,cy=11,z=1.2,white='#e9ebe4',trim=tone('#f4f4ee',lit),wood='#dfe1d8';
  const g1=glow?'!#ffe3a6':'#c3d3cf',g2=glow?'!#f7d68e':'#d2dedb';
  let art=cypress([[4,3,1.05],[10,2,1],[50,2,1.05],[56,3.4,1]],tone)+grove([[16,2.2,1.05],[44,2.2,1.05]],tone,'#4c7a55');
  // The terrace with its steps.
  art+=form(cube(4,5,52,14.6,0,z,'#a79f8d','#b9b1a0'))+form(Array.from({length:4},(_,k)=>cube(26,20.8-k*.4,8,.4,0,.3*(k+1),'#cfc8b8','#ddd6c6')).reverse().flat());
  art+=panes([[[55,16.6,z+.02],[56,16,z+.02],[56,6,z+.02],[55,6,z+.02]]],shadow);
  // A wing: a low white wall, tall panes and a round roof of glass.
  const wing=(x,y,w,d,h,rise)=>{
   const m=Math.round(w/.95),n=7,p=i=>[y+d/2-d/2*Math.cos(pi*i/n),z+h+rise*Math.sin(pi*i/n)];
   return form([...cube(x,y,w,d,z,h,white),...vault(x,y,w,d,z+h,rise,i=>i%2?g1:g2,n)])+
    // The right end is closed with panes.
    paint([[x+w+.01,y,z+h],...Array.from({length:n+1},(_,i)=>[x+w+.01,...p(i)])],glow?'#e9c57f':tone('#a9bdba'))+lines([1,2,3,4,5,6].map(i=>[[x+w+.03,p(i)[0],z+h],[x+w+.03,...p(i)]]),tone('#d9dcd4'),.12)+
    panes(grid(front(y+d+.03),x+.15,z+.7,w-.3,h-1,m,1,.8,1),glow?'#ffe3a6':tone('#9fb5b3'))+panes(grid(right(x+w+.03),y+.15,z+.7,d-.3,h-1,Math.round(d/.95),1,.8,1),glow?'#ffe3a6':tone('#8aa19f'))+
    lines(Array.from({length:m+1},(_,i)=>Array.from({length:n-1},(_,k)=>[x+w*i/m,...p(n-k)])),trim,.13)+lines([[[x,y+d+.03,z+h],[x+w+.03,y+d+.03,z+h],[x+w+.03,y,z+h]],[[x,...p(n>>1)],[x+w,...p(n>>1)]]],trim,.34)+lines([Array.from({length:Math.round(w/.6)+1},(_,i)=>[x+i*.6,p(n>>1)[0],p(n>>1)[1]+(i%2?.55:.1)])],trim,.14)};
  art+=wing(6,7.4,20,6.2,2.6,2.7)+wing(4.6,6.4,4.6,9.2,2.8,3.1)+wing(34,7.4,20,6.2,2.6,2.7);
  art+=wing(50.8,6.4,4.6,9.2,2.8,3.1);
  // The middle hall under the dome.
  const eight=(r,z0,h,c)=>form(ring(cx,cy,[r,r],z0,[r,r],z0+h,c,{n:16})),at=(r,a,v)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),v],angles=Array.from({length:9},(_,i)=>-.45+i*.39);
  art+=eight(6.2,z,5.2,white)+panes(angles.flatMap(a=>[-.095,.095].map(o=>[at(6.23,a+o-.08,z+.7),at(6.23,a+o+.08,z+.7),at(6.23,a+o+.08,z+4.3),at(6.23,a+o-.08,z+4.3)])),glow?'#ffe3a6':tone('#94aaa9'));
  const zone=(r0,z0,r1,z1,rows,bulge)=>{let s='';const f=q=>{const t=q/rows;return [r0+(r1-r0)*(1-Math.cos(t*pi/2))*bulge+(r1-r0)*t*(1-bulge),z0+(z1-z0)*(Math.sin(t*pi/2)*bulge+t*(1-bulge))]};
   for(let k=0;k<rows;k++){const [a,b]=f(k),[c,e]=f(k+1);s+=form(ring(cx,cy,[a,a],b,[c,c],e,i=>(i+k)%2?g1:g2,{n:32}).map(([p,c,o])=>[p,c,[o[0],o[1],.35+k*.35]]))}
   return s+lines([...Array.from({length:17},(_,i)=>Array.from({length:rows+1},(_,k)=>at(f(k)[0],-.7+i*.196,f(k)[1]))),...Array.from({length:rows-1},(_,k)=>Array.from({length:20},(_,i)=>at(f(k+1)[0],-.75+i*.18,f(k+1)[1])))],trim,.13)};
  const band=(r,v,w)=>lines([Array.from({length:26},(_,i)=>at(r,-.72+i*.135,v))],trim,w);
  art+=zone(6.2,z+5.2,4.7,z+7.4,3,1)+band(6.24,z+5.2,.42);
  art+=eight(4.6,z+7.4,1.5,white)+panes(Array.from({length:14},(_,i)=>-.6+i*.25).map(a=>[at(4.63,a-.09,z+7.7),at(4.63,a+.09,z+7.7),at(4.63,a+.09,z+8.7),at(4.63,a-.09,z+8.7)]),glow?'#ffe3a6':tone('#94aaa9'))+band(4.64,z+8.95,.36);
  art+=zone(4.6,z+8.9,.7,z+13.2,6,1)+form([...ring(cx,cy,[.8,.8],z+13.1,[.8,.8],z+14,white,{n:10}),...ring(cx,cy,[1,1],z+14,[.05,.05],z+15,wood,{n:10})])+line([[cx,cy,z+15],[cx,cy,z+16]],trim,.2);
  // The porch at the front with its pointed gable.
  art+=form(cube(27.4,16.2,5.2,2.6,z,3.8,white))+panes([arch(front(18.83),29.1,z+.05,1.8,3),patch(front(18.83),27.75,z+.7,1,2.3),patch(front(18.83),31.25,z+.7,1,2.3),patch(right(32.63),16.6,z+.7,1.8,2.3)],glow?'#ffe3a6':tone('#7d9796'))+form(pitched(flat,27.1,19,5.8,3,z+3.8,2.4,g1,white,{across:true}))+lines([[[27.1,19.02,z+3.85],[30,19.02,z+6.2],[32.9,19.02,z+3.85]]],trim,.34)+line([[30,19,z+6.2],[30,19,z+7.2]],trim,.2);
  // Lawns, the walk and beds of flowers.
  art+=paint([[27,21,.03],[33,21,.03],[34,42,.03],[26,42,.03]],tone('#bfb49d'))+paint(slab(0,37.4,60,2.6,.03),tone('#bfb49d'));
  const bed=(x,y,rx,ry,c,mid)=>panes([oval(x,y,rx,ry,.05,24)],tone('#4f7a48'))+paint(oval(x,y,rx*.96,ry*.94,.07,24),tone(c))+lines([[0,.72],[1,.45]].map(([k,q])=>Array.from({length:25},(_,i)=>[x+rx*q*Math.cos(i*pi/12),y+ry*q*Math.sin(i*pi/12),.12+k*.02])),tone(mid),+(rx*.05).toFixed(2))+paint(oval(x,y,rx*.24,ry*.24,.14,14),tone('#4f7a48'));
  art+=bed(13,28.6,8.4,4.6,'#b5607a','#d9b45c')+bed(47,28.6,8.4,4.6,'#c9883f','#8a5a8f')+bed(22.4,34.6,2.6,1.3,'#d9b45c','#b5503f')+bed(37.8,34.6,2.6,1.3,'#8a5a8f','#e1cfd4');
  art+=palms([[23.6,23.2,.72],[36.6,23.2,.72],[4,23.4,.75],[56,23.6,.75]],tone)+grove([[3,34.6,.85],[57,34.8,.85]],tone,'#5f8f5b')+lamps([[25.4,30],[34.6,30]],tone,glow,3.2);
  return art+people([[28.8,24.4,'#a4574a'],[30.6,27.4,'#4f7286'],[31.4,28,'#d8a94e'],[28.4,33.6,'#d9d4c8'],[31.6,36,'#5f7d63'],[18,38.4,'#4f7286'],[20,38.8,'#a4574a'],[42,38.4,'#d9d4c8'],[24.6,19.2,'#d8a94e',z]].map(([x,y,c,h=0])=>[x,y,c,h]),tone,glow);
 }},
 // The Painted Ladies: seven Victorian houses down a sloping street, seen
 // from the lawn of Alamo Square.
 paintedladies:{lot:[56,36],ground:'#7a7f79',scale:1.45,draw({form,tone,glow}){
  const dark=glow?'#ffd98a':tone('#46585f'),w=6.4,gap=.5;
  let art=paint(slab(0,17.6,56,1.6,.03),tone('#b3ada0'))+paint(slab(0,19.2,56,5.6,.02),tone('#62666a'))+lines([[[1,22,.05],[55,22,.05]]],tone('#d9c58a'),.14)+paint(slab(0,24.8,56,1.3,.04),tone('#b3ada0'))+paint(slab(0,26.1,56,9.9,.03),tone('#6d9455'));
  art+=grove([[5,3,1.05],[14.4,2.2,.95],[25,2.4,1.05],[36,2.2,1],[47,2.8,1.05]],tone,'#4c7a55');
  const paints=[['#8fa3a8','#e9e3d2','#5f7480'],['#d8c48c','#f0ead8','#a4574a'],['#a9b79c','#ece6d4','#5f7d63'],['#c9927c','#f0e6d4','#7a4a3e'],['#e0d8c6','#f4efe2','#8b7a9a'],['#7f97ab','#ece8dc','#33566a'],['#d9b79a','#f2ead9','#5b7a72']];
  for(const [i,[wall,trim,accent]] of paints.entries()){
   // Each house stands a step higher than the one before it.
   const x=2.6+i*(w+gap),z=1.1+(6-i)*.42,y0=4.6,y1=13.6,h=7.4,mid=x+w/2;
   art+=form(cube(x,y0,w,y1-y0,0,z,'#8d877b','#a79f8d'))+form(cube(x,y0,w,y1-y0,z,h,wall));
   art+=panes(grid(right(x+w+.03),y0+1,z+1,y1-y0-2,h-1.6,4,2,.4,.62),dark);
   // The gable with shingles, a sunburst and its trimmed eaves.
   const tip=4.6,yf=y1+.35;
   art+=form(pitched(flat,x-.25,yf,w+.5,yf-y0,z+h,tip,'#6b6f72',wall,{across:true}));
   const put=(u,v)=>[mid+u,yf+.03,z+h+v];
   art+=lines([.8,1.6,2.4,3.2].map(v=>{const half=(w/2+.1)*(1-v/tip);return [put(-half,v),put(half,v)]}),tone(accent,1),.13)+paint([put(-.95,.35),put(.95,.35),put(.95,2),put(0,2.55),put(-.95,2)],tone(trim))+panes([patch(put,-.75,.5,.66,1.3),patch(put,.09,.5,.66,1.3)],dark)+lines([[put(-w/2-.35,-.05),put(0,tip+.1),put(w/2+.35,-.05)]],tone(trim),.46)+line([put(0,tip),put(0,tip+.9)],tone(trim),.18)+lines([[put(-w/2-.2,.02),put(w/2+.2,.02)]],tone(trim),.36);
   // A bay with windows on two floors, and the porch beside it.
   const b=x+.25,bw=3.5,by=y1+1.15,bay=[[b,y1],[b+.7,by],[b+bw-.7,by],[b+bw,y1]];
   art+=form(prism(bay,0,z+h-.6,wall,trim));
   for(const v of [.95,4.05])art+=panes([patch((a,q)=>[a,by+.03,q],b+.86,z+v,.84,1.9),patch((a,q)=>[a,by+.03,q],b+1.84,z+v,.84,1.9),patch((a,q)=>[b+bw-.7+a*.7+.02,by-a*1.15+.02,q],.2,z+v,.6,1.9)],dark)+lines([[[b,y1+.03,z+v-.25],[b+.7,by+.05,z+v-.25],[b+bw-.7,by+.05,z+v-.25],[b+bw+.03,y1,z+v-.25]],[[b,y1+.03,z+v+2.15],[b+.7,by+.05,z+v+2.15],[b+bw-.7,by+.05,z+v+2.15],[b+bw+.03,y1,z+v+2.15]]],tone(trim),.24)+line([[b+1.77,by+.05,z+v],[b+1.77,by+.05,z+v+1.9]],tone(accent),.16);
   const p=x+bw+.4,pw=w-bw-.5;
   art+=panes([patch(front(y1+.04),p+.6,z,1.15,2.5)],tone(accent))+panes([patch(front(y1+.05),p+.8,z+1.2,.75,1)],dark)+panes([patch(front(y1+.04),p+.55,z+4.05,1.25,1.9)],dark)+line([[p+.4,y1+.06,z+3.8],[p+2,y1+.06,z+3.8]],tone(trim),.24);
   // Steps, rails and the little roof over the door.
   const steps=Math.max(3,Math.round(z/.36));
   art+=form([...cube(p,y1,pw,1.1,0,z,'#b9b1a1','#cfc8b8')])+Array.from({length:steps},(_,k)=>form(cube(p+.35,y1+1.1+k*.42,pw-.7,.42,0,z*(1-(k+1)/(steps+1)),'#c4bcab','#d9d2c2'))).join('');
   art+=lines([[p+.1,y1+1],[p+pw-.1,y1+1]].map(([a,c])=>[[a,c,z],[a,c,z+3]]),tone(trim),.3)+form(pitched(flat,p-.1,y1+1.3,pw+.2,1.4,z+3,1,accent,trim,{across:true}));
   art+=panes([oval(b+1.6,17,1.5,.45,.05,12)],shadow)+lines([[b+.5,16.9],[b+1.4,17],[b+2.4,16.9]].map(([a,c])=>[[a,c,.4],[a+.2,c,.5]]),tone('#5f8f5b'),.9)+lines([[b+.7,17],[b+1.9,17.05]].map(([a,c])=>[[a,c,1],[a+.02,c,1]]),tone(i%2?'#c9707a':'#e1cfd4'),.34);
  }
  // Parked cars, a street lamp, the lawn with people and a dog.
  const auto=(x,y,c)=>form([...cube(x,y,3.4,1.5,.2,.8,c),...cube(x+.8,y+.1,1.8,1.3,1,.65,'#2f3b40',c)])+lines([[x+.7,y+1.5],[x+2.7,y+1.5]].map(([a,b])=>[[a,b,.3],[a+.01,b,.3]]),'#23292c',.55)+(glow?line([[x+3.42,y+.5,.6],[x+3.42,y+1,.6]],'#fff0c2',.3):'');
  art+=auto(9,19.5,'#a4574a')+auto(30.4,19.5,'#d9d4c8')+auto(44.2,19.5,'#4f7286')+auto(20,23,'#d9d4c8');
  art+=paint([[8,26.1,.05],[11.4,26.1,.05],[24,36,.05],[19.4,36,.05]],tone('#c2b8a3'))+lamps([[14.6,25.6],[41,25.6]],tone,glow,3.6);
  art+=[[30,30.4,'#a4574a','#d9d4c8'],[42,32.4,'#4f7286','#d8c48c']].map(([x,y,a,b])=>paint(slab(x,y,3,2,.05),tone(a))+paint(slab(x+.35,y+.35,2.3,1.3,.06),tone(b))).join('');
  art+=people([[6,18.4,'#4f7286'],[26,18.4,'#a4574a'],[27.4,18.4,'#d8a94e'],[48.6,18.4,'#5f7d63'],[13.4,28.6,'#d9d4c8'],[17.6,31.6,'#a4574a'],[30.6,29.6,'#4f7286'],[34.4,31.4,'#d8a94e'],[41,33.4,'#a4574a'],[46.4,30.4,'#d9d4c8']],tone,glow)+line([[48,31,.55],[49.1,31,.55]],tone('#8a6c50'),.55)+line([[49.3,31,1],[49.6,31,1]],tone('#8a6c50'),.42)+lines([[48,31],[49,31]].map(([a,b])=>[[a,b,0],[a,b,.5]]),tone('#8a6c50'),.16);
  return art+grove([[4,31.6,1.1],[52.4,30,1.1],[25.4,33.4,.8]],tone,'#5f8f5b');
 }},
 // San Francisco International: glass terminals around the parking garage,
 // piers with planes at their gates, the control tower and a runway into the
 // bay.
 sfo:{lot:[68,54],ground:'#83867f',scale:1.55,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':tone('#4f6f7c'),white='#e2e4df',roof='#c4c9c6',pi=Math.PI;
  let art=paint([[0,0,.01],[68,0,.01],[68,24,.01],[61,21,.01],[52,12,.01],[0,10,.01]],tone('#35606e'))+crests([[6,2],[22,3.6,3],[38,2],[52,5,3],[60,12],[63,17,3],[47,8],[14,7.4]],tone('#6b939d'))+lines([[[0,10,.03],[52,12,.03],[61,21,.03],[68,24,.03]]],tone('#a59c88'),.5);
  // The runway on its strip of land, with stripes and lights.
  const run=(u,v)=>[2+u*.99+v*.02,6.6+u*.045+v,.05];
  art+=paint([run(0,-2.1),run(47,-2.1),run(47,2.1),run(0,2.1)],tone('#83867f'))+paint([run(.4,-1.5),run(46.4,-1.5),run(46.4,1.5),run(.4,1.5)],tone('#4a4f53'))+lines(Array.from({length:10},(_,i)=>[run(5+i*3.7,0),run(7+i*3.7,0)]),tone('#e6e6de'),.22)+lines([-1.05,-.6,-.15,.3,.75,1.2].flatMap(v=>[[run(1,v),run(3,v)],[run(44,v),run(46,v)]]),tone('#e6e6de'),.2);
  if(glow)art+=lines(Array.from({length:14},(_,i)=>[run(1+i*3.5,-1.8),run(1.01+i*3.5,-1.8)]).concat(Array.from({length:14},(_,i)=>[run(1+i*3.5,1.8),run(1.01+i*3.5,1.8)])),'#ffe2a0',.42);
  // A plane from above: `turn` points its nose, 0 to the right.
  const plane=(x,y,turn,tail,s=1,z=.75)=>{
   const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
   return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+.5*s,p[1]-.25*s,.06]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+.5*s,b-.25*s,.06]),'#05090b55',.8*s)+
    paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+line([at(-4,0,.15),at(3.4,0,.1)],tone('#eceeea'),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone('#eceeea'),.6*s)+line([at(-3,0,.42),at(2.8,0,.36)],tone('#fbfbf7'),.3*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],on(tail,1))+line([at(3.35,-.14,.32),at(3.35,.14,.32)],tone('#33464f'),.3*s)};
  const box=(x,y,w,d,h,c=white,top=roof,z=0)=>form(cube(x,y,w,d,z,h,c,top)),glaze=(x,y,w,d,z,h)=>panes([...grid(front(y+d+.03),x+.2,z,w-.4,h,Math.max(1,Math.round(w/1.1)),1,.84,1),...grid(right(x+w+.03),y+.2,z,d-.4,h,Math.max(1,Math.round(d/1.1)),1,.84,1)],dark);
  const pier=(x,y,w,d)=>panes([[[x+w,y+d,.03],[x+w+1.6,y+d-.7,.03],[x+w+1.6,y-.6,.03],[x+w,y,.03]]],shadow)+box(x,y,w,d,3)+glaze(x,y,w,d,1.1,1.2)+lines([[[x+.3,y+d/2,3.03],[x+w-.3,y+d/2,3.03]]].filter(()=>w>d).concat(w>d?[]:[[[x+w/2,y+.3,3.03],[x+w/2,y+d-.3,3.03]]]),tone('#e9ebe6'),.7);
  // Gate bridges from the piers to the planes.
  const bridge=(a,b)=>line([[...a,1.5],[...b,1.5]],tone('#a9b0b0'),.72)+line([[...b,.05],[...b,1.3]],tone('#7f8a8e'),.3);
  // Lines on the apron.
  art+=lines([[[3,13.6,.03],[50,15.4,.03],[60,25,.03],[62,50,.03]],[[3,13.6,.03],[3.6,50,.03]]],tone('#c9b05c'),.18);
  // The far terminals and their piers.
  art+=plane(17.2,16.4,pi/2,'#4f7286',.95)+plane(26.8,16.6,pi/2,'#a4574a',.95);
  art+=bridge([20.6,18.6],[18.2,18.6])+pier(20.4,15.4,3.2,10)+bridge([23.6,18.8],[26,18.8]);
  art+=plane(37,16.8,pi/2,'#5f7d63',.95)+bridge([40.4,19.4],[37.8,19])+pier(40.2,16,3.2,9.6)+plane(46.6,17.4,pi/2,'#4f7286',.95)+bridge([43.4,19.4],[45.8,19.6]);
  art+=plane(9.6,25.4,pi,'#c79a48',.9)+bridge([11.6,29.2],[10.6,26.6])+pier(6.4,29,9.6,3.2)+plane(8.8,37,pi,'#4f7286',.9)+bridge([11,32.2],[10,35.6]);
  // The ring of terminals: back, left, then the garage in the middle.
  art+=panes([[[52,30,.03],[54.6,28.8,.03],[54.6,24,.03],[52,25,.03]]],shadow)+box(15.4,25,36.6,5,5)+glaze(15.4,25,36.6,5,2.4,1.9)+form(vault(17,25.4,33.4,4.2,5,1.3,i=>i%2?'#cdd2cf':'#dadedb',5));
  // The control tower: a slim torch that opens toward the top.
  const tx=33.4,ty=27;
  art+=form([...ring(tx,ty,[1.7,1.7],5,[1.1,1.1],9,white,{n:20}),...ring(tx,ty,[1.1,1.1],9,[1.2,1.2],14.6,white,{n:20}),...ring(tx,ty,[1.2,1.2],14.6,[2.5,2.5],17.4,'#d3d8d5',{n:20})])+form([...ring(tx,ty,[2.5,2.5],17.4,[2.75,2.75],19,glow?'!#ffdc98':'#4f6f7c',{n:20}),disc(tx,ty,2.75,2.75,19,'#c4c9c6',20),...ring(tx,ty,[2.9,2.9],19,[2.9,2.9],19.4,white,{n:20}),disc(tx,ty,2.9,2.9,19.4,'#dfe2de',20)])+lines([-.4,.2,.8,1.4,2].map(a=>[[tx+2.55*Math.cos(a),ty+2.55*Math.sin(a),17.45],[tx+2.78*Math.cos(a),ty+2.78*Math.sin(a),18.95]]),tone('#e9ebe6'),.16)+line([[tx,ty,19.4],[tx,ty,22]],tone('#8b979b'),.2)+line([[tx,ty,22],[tx,ty,22.05]],on('#c4553f'),.42)+line([[tx+.95,ty+.8,6],[tx+.95,ty+.8,14.4]],glow?'#ffdc98':tone('#7f9aa2'),.3);
  art+=box(15.4,30,5,12,5)+glaze(15.4,30,5,12,2.4,1.9)+form(cube(16,30.4,3.8,11.2,5,.5,'#dadedb'));
  // The garage with cars on its roof, and the loop road.
  art+=paint(slab(20.4,30,26.6,16.4,.03),tone('#62666a'))+lines([[[21.6,31.4,.05],[21.6,45,.05]],[[21.6,31.2,.05],[45.8,31.2,.05]]],tone('#d9c58a'),.14);
  art+=panes([[[43.6,42.4,.05],[45.4,41.6,.05],[45.4,33.2,.05],[43.6,34,.05]]],shadow)+box(24,33.6,19.6,8.8,3.8,'#a9a79d','#8d8f8a')+panes([.5,1.7,2.9].flatMap(z=>[patch(front(42.43),24.4,z,18.8,.6),patch(right(43.63),34,z,8,.6)]),glow?'#c9a463':tone('#4d5250'));
  const lot=(x,y,c)=>form([...cube(x,y,1,1.8,3.82,.45,c),...cube(x+.1,y+.4,.8,.9,4.27,.32,'#2f3b40',c)]);
  art+=lines(Array.from({length:12},(_,i)=>[[24.8+i*1.62,34.3,3.83],[24.8+i*1.62,36.3,3.83]]).concat(Array.from({length:12},(_,i)=>[[24.8+i*1.62,39.8,3.83],[24.8+i*1.62,41.8,3.83]])),tone('#c9cbc4'),.1);
  for(const [i,c] of [[0,'#d9d4c8'],[1,'#a4574a'],[3,'#4f7286'],[4,'#d9d4c8'],[6,'#6d7277'],[8,'#c79a48'],[9,'#d9d4c8']])art+=lot(25.1+i*1.62,34.4,c);
  for(const [i,c] of [[0,'#4f7286'],[2,'#d9d4c8'],[3,'#5f7d63'],[5,'#a4574a'],[7,'#d9d4c8'],[8,'#6d7277'],[10,'#4f7286']])art+=lot(25.1+i*1.62,39.9,c);
  // The right side of the ring with its pier and planes.
  art+=box(47,30,5,12,5)+glaze(47,30,5,12,2.4,1.9)+form(cube(47.6,30.4,3.8,11.2,5,.5,'#dadedb'));
  art+=plane(58.4,27.6,0,'#a4574a',.95)+bridge([56,31.6],[56.6,29.4])+pier(52,31.4,10,3.2)+plane(58.4,39,0,'#4f7286',.95)+bridge([56,34.6],[56.6,37.4]);
  // The international hall at the front under its roof like two wings.
  const hx=22,hw=24,hy=46.6,hd=4.6,h=5.4,wingRoof=(x0,x1,z0,z1,flip)=>{const n=8,p=i=>{const t=i/n;return [x0+(x1-x0)*t,z0+(z1-z0)*t+1.5*Math.sin(pi*t)]};return form(Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[a,hy-.7,b],[c,hy-.7,e],[c,hy+hd+.9,e],[a,hy+hd+.9,b]],i%2?'#e9ebe6':'#dde0db',[flip*.2,0,1]]}))+line(Array.from({length:n+1},(_,i)=>{const [a,b]=p(i);return [a,hy+hd+.92,b-.12]}),tone('#aab2b2'),.4)+lines([.3,.7].map(k=>Array.from({length:n+1},(_,i)=>{const [a,b]=p(i);return [a,hy+hd*k,b+.04]})),tone('#c4cac8'),.16)};
  art+=panes([[[46,51.2,.05],[48.6,50.2,.05],[48.6,45.8,.05],[46,46.6,.05]]],shadow)+box(hx,hy,hw,hd,h)+glaze(hx,hy,hw,hd,.4,4.4)+lines([1.9,3.4].map(z=>[[hx+.2,hy+hd+.06,z],[hx+hw+.06,hy+hd+.06,z],[hx+hw+.06,hy+.2,z]]),tone('#dfe2de'),.16);
  art+=wingRoof(hx-1.6,34,h+.1,h+1.3,-1)+wingRoof(34,hx+hw+1.6,h+1.3,h+.1,1);
  art+=form(cube(30.2,hy+hd,7.6,.5,2.1,2.4,'#2f4f66','#466a82'))+onSign('SFO',31.35,hy+hd+.53,2.55,1.35,.75,on('#f1f1ea'),.4);
  // The curb with cars, buses, palms and travelers.
  art+=paint(slab(0,52,68,2,.04),tone('#62666a'))+paint(slab(18,51.2,32,.9,.05),tone('#b3ada0'));
  art+=form([...cube(25,52.3,4.6,1.3,.2,1.6,'#d9d4c8'),...cube(25,52.3,4.6,1.3,1.8,.1,'#e6e3d9'),...cube(38,52.4,2.6,1.1,.2,.6,'#a4574a'),...cube(38.6,52.45,1.4,1,.8,.5,'#2f3b40','#a4574a'),...cube(43,52.4,2.6,1.1,.2,.6,'#d9d4c8'),...cube(43.6,52.45,1.4,1,.8,.5,'#2f3b40','#d9d4c8')])+panes(grid(front(53.63),25.2,1,4.2,.6,5,1,.8,1),dark);
  return art+people([[23.4,51.7,'#a4574a'],[31.6,51.7,'#4f7286'],[33.2,51.7,'#d8a94e'],[36,51.7,'#5f7d63'],[41.6,51.7,'#a4574a']],tone,glow)+palms([[12,49.6,.8],[7,48.6,.75],[53,48.4,.8],[58,49.6,.75],[63.6,47.6,.75]],tone);
 }},
 // UC Berkeley from Memorial Glade: Doe Library with its tall windows between
 // columns, and the Campanile with its clocks and bells behind it.
 berkeley:{lot:[60,50],ground:'#739a57',scale:1.5,draw({form,tone,glow}){
  const pi=Math.PI,stone='#d8d3c6',pale='#e7e3d8',low='#c3beb1',tile='#b5664a',copper='#7fa08d',dark=glow?'#ffdc98':tone('#46535a'),trim=tone(pale,glow?1.12:1);
  let art=paint(slab(0,1.6,60,24.4),tone('#b9b4a6'))+lines([...Array.from({length:9},(_,i)=>[[1+i*7.2,20.6,.03],[1+i*7.2,25.8,.03]]),[[.4,23.2,.03],[59.6,23.2,.03]]],tone('#a29d90'),.12);
  art+=paint(slab(0,1.6,11.4,8),tone('#6d9452'))+grove([[2.6,3,1.05],[7,2.4,1],[24,2.6,1],[29,2,1.05]],tone,'#4c7a55')+pines([[10.4,2.2,1.15]],tone,'#3f6f4c');
  const shadeOn=(x,y,d,h)=>panes([shade(x,y,d,h,60)],shadow);
  // Rows of windows on the two walls one sees.
  const rows=(x,y,w,d,z,h,n,m,tall)=>panes([...grid(front(y+d+.03),x+.3,z,w-.6,h,n,1,.5,tall),...grid(right(x+w+.03),y+.3,z,d-.6,h,m,1,.5,tall)],dark);
  // A low hall behind the trees, with a tiled roof.
  art+=shadeOn(9.6,11.6,7,5.4)+form([...cube(.8,11.6,8.8,7,0,5.4,stone,tile),...pitched(flat,.4,19,9.6,7.8,5.4,1.9,tile,stone,{hip:3})])+rows(.8,11.6,8.8,7,.5,2.2,6,5,.66)+rows(.8,11.6,8.8,7,2.9,2.2,6,5,.66)+line([[.8,18.65,2.85],[9.65,18.65,2.85],[9.65,11.6,2.85]],trim,.16);
  // The Campanile: a slim shaft, a clock on each side and the open belfry.
  const tx=15.2,ty=7.6,sq=(r,z0,q,z1,c)=>ring(tx,ty,[r*Math.SQRT2,r*Math.SQRT2],z0,[q*Math.SQRT2,q*Math.SQRT2],z1,c,{n:4,from:pi/4,to:pi/4+2*pi}),top=(r,z,c)=>[[[tx-r,ty-r,z],[tx+r,ty-r,z],[tx+r,ty+r,z],[tx-r,ty+r,z]],c,up];
  art+=panes([shade(tx+2.1,ty-2.1,4.2,26,60)],shadow)+form([...cube(tx-2.9,ty-2.9,5.8,5.8,0,.5,low,pale),...sq(2.3,.5,2.3,2.2,low),top(2.3,2.2,pale),...sq(2.1,2.2,1.98,21.4,stone)]);
  const F=(a,z,o=0)=>[tx+a,ty+2.1-.12*(z-2.2)/19.2+.03+o,z],R=(a,z,o=0)=>[tx+2.1-.12*(z-2.2)/19.2+.03+o,ty-a,z];
  art+=[[F,'#bdb8ab'],[R,'#9a958a']].map(([f,c])=>lines([-1.35,1.35].map(a=>[f(a,2.6),f(a*.95,21)]),tone(c),.2)).join('')+[[F,'#c6c1b4'],[R,'#9a958a']].map(([f,c])=>lines(Array.from({length:14},(_,i)=>[f(-1.9,3.4+i*1.26),f(1.9,3.4+i*1.26)]),tone(c),.07)).join('')+panes([F,R].flatMap(f=>[4,7.4,10.8,14.2].map(z=>patch(f,-.16,z,.32,1.5))),tone('#5d666a'))+paint(patch(F,-.55,.5,1.1,1.7),dark);
  for(const f of [F,R]){const face=(r,n=20)=>Array.from({length:n},(_,i)=>f(r*Math.cos(2*pi*i/n),18.6+r*Math.sin(2*pi*i/n)));art+=paint(face(1.34),tone('#aeb0a6'))+paint(face(1.14),glow?'#fff0c2':tone('#efece2'))+lines([[f(0,18.6),f(.52,19.06)],[f(0,18.6),f(-.34,17.78)]],tone('#3a4246'),.2)}
  art+=form([...sq(2.3,21.4,2.3,22,pale),top(2.3,22,pale),...sq(2.02,22,2.02,25.6,stone)]);
  for(const f of [(a,z)=>[tx+a,ty+2.05,z],(a,z)=>[tx+2.05,ty-a,z]])art+=panes([-1,0,1].map(i=>arch(f,i*1.08-.4,22.5,.8,2.6)),glow?'#ffcf7d':tone('#3f4a50'))+lines([[f(-1.6,22.55),f(1.6,22.55)]],trim,.2);
  art+=form([...sq(2.42,25.6,2.42,26.3,pale),top(2.42,26.3,low),...sq(1.55,26.3,1.5,27.6,stone),top(1.5,27.6,low)]);
  const spike=([a,b])=>form([...cube(tx+a-.32,ty+b-.32,.64,.64,26.3,.9,pale),...ring(tx+a,ty+b,[.4,.4],27.2,[.02,.02],29,pale,{n:4,from:pi/4,to:pi/4+2*pi})]);
  art+=[[-2,-2],[2,-2],[-2,2]].map(spike).join('')+form([...sq(1.42,27.6,.34,32.6,'#a9b9ad'),...sq(.42,32.6,.38,33.5,pale),...ring(tx,ty,[.5,.5],33.5,[.02,.02],35,'#a9b9ad',{n:6})])+spike([2,2]);
  // The annex behind the library, with a row of small windows under its roof.
  art+=shadeOn(25,12,6,8)+form([...cube(18.6,11.4,8,8,0,8,stone,tile),...pitched(flat,18.2,19.8,9,8.8,8,2.1,tile,stone)])+rows(18.6,11.4,8,8,.6,2.2,5,4,.7)+rows(18.6,11.4,8,8,3.2,2.2,5,4,.7)+rows(18.6,11.4,8,8,5.9,1.5,6,4,.7)+line([[18.6,19.45,5.7],[26.6,19.45,5.7]],trim,.2)+line([[18.5,19.5,7.95],[26.6,19.5,7.95]],trim,.3);
  // Doe Library: a plain foot, tall windows between columns, and a heavy
  // cornice under a roof of tiles with copper along its edges.
  const L=26.4,W=31,Y0=7,D=13.4,y=Y0+D,x1=L+W,n=8,bay=(W-3.4)/n,Fr=front(y+.03),Ri=right(x1+.03);
  art+=shadeOn(x1,Y0,D,12)+form([...cube(L-.3,Y0,W+.6,D+.3,0,3.9,low,pale),...cube(L,Y0,W,D,3.9,10,stone,pale)]);
  art+=panes(Array.from({length:n},(_,i)=>patch(front(y+.33),L+1.7+i*bay+bay*.27,.9,bay*.46,2.1)).concat(Array.from({length:3},(_,i)=>patch(right(x1+.33),Y0+1.4+i*3.9,.9,1.7,2.1))),dark);
  art+=panes(Array.from({length:n},(_,i)=>patch(Fr,L+1.7+i*bay+.72,4.8,bay-1.44,6.4)).concat(Array.from({length:3},(_,i)=>patch(Ri,Y0+1.3+i*3.9,4.8,2.2,6.4))),dark)+lines([...Array.from({length:n},(_,i)=>{const a=L+1.7+i*bay+.72,w=bay-1.44;return [[Fr(a+w/2,4.8),Fr(a+w/2,11.2)],[Fr(a,7),Fr(a+w,7)],[Fr(a,9.2),Fr(a+w,9.2)]]}).flat(),...Array.from({length:3},(_,i)=>{const a=Y0+1.3+i*3.9;return [[Ri(a+1.1,4.8),Ri(a+1.1,11.2)],[Ri(a,7),Ri(a+2.2,7)],[Ri(a,9.2),Ri(a+2.2,9.2)]]}).flat()],tone('#6f7c7c',glow?1.5:1),.1);
  art+=lines(Array.from({length:n+1},(_,i)=>[[L+1.7+i*bay,y+.42,4.3],[L+1.7+i*bay,y+.42,11.9]]),tone(pale),.86)+lines(Array.from({length:n+1},(_,i)=>[[L+1.98+i*bay,y+.42,4.3],[L+1.98+i*bay,y+.42,11.9]]),tone(low),.26)+lines(Array.from({length:n+1},(_,i)=>[[L+1.7+i*bay-.32,y+.42,11.9],[L+1.7+i*bay+.32,y+.42,11.9]]),trim,.6)+lines(Array.from({length:4},(_,i)=>[[x1+.3,Y0+.62+i*3.9,4.3],[x1+.3,Y0+.62+i*3.9,11.9]]),tone(low),.8);
  art+=form([...cube(L-.2,Y0-.1,W+.4,D+.9,12.3,1.9,pale),...cube(L-.7,Y0-.5,W+1.4,D+1.8,14.2,.5,copper,tile)])+lines([[[L+.1,y+.83,12.75],[x1,y+.83,12.75]]],tone(low),.1)+lines([Array.from({length:32},(_,i)=>[L+.1+i,y+.84,13.95])].flatMap(a=>a.map(([p,q,r])=>[[p,q,r],[p+.4,q,r]])),tone(low),.26);
  art+=onSign('THE UNIVERSITY LIBRARY',L+5.4,y+.85,12.98,.6,.34,tone('#6b675d',glow?1.3:1),.12);
  art+=form(pitched(flat,L-.5,y+1.1,W+1,D+1.6,14.7,3,tile,stone,{hip:6}))+line([[L+5.4,Y0+D/2+.3,17.8],[x1-5.4,Y0+D/2+.3,17.8]],tone(copper),.5)+lines([[[L-.5,y+1.1,14.75],[L+5.5,Y0+D/2+.3,17.75]],[[x1+.5,y+1.1,14.75],[x1-5.5,Y0+D/2+.3,17.75]]],tone(copper),.34)+lines(Array.from({length:21},(_,i)=>{const a=L+5.5+i;return [[a,y+.9,14.84],[a,Y0+D/2+.6,17.6]]}),tone('#9d563d'),.1);
  // The skylight of the reading room.
  art+=form([[[[L+10,y-.6,15.5],[x1-10,y-.6,15.5],[x1-10,y-4.6,17.15],[L+10,y-4.6,17.15]],glow?'!#f1d596':'#a5bcb4',[0,.4,1]]])+lines(Array.from({length:12},(_,i)=>[[L+10+i,y-.6,15.55],[L+10+i,y-4.6,17.2]]),tone(copper),.12);
  // The doors and wide steps, and the terrace with its railing.
  const dx=L+W/2;
  art+=form([...cube(dx-4,y+.3,8,1.3,0,3.9,pale)])+panes([0,1,2].map(i=>patch(front(y+1.63),dx-3.2+i*2.3,.3,1.6,2.9)),glow?'#ffdc98':tone('#4f5a5c'))+form([...cube(dx-4.6,y+1.6,9.2,.8,0,.46,pale),...cube(dx-5.1,y+2.4,10.2,.8,0,.23,pale)]);
  const rail=(a,b,yy)=>form(cube(a,yy,b-a,.45,0,1.2,stone,pale))+lines(Array.from({length:Math.floor((b-a)/.55)},(_,i)=>[[a+.3+i*.55,yy+.47,.25],[a+.3+i*.55,yy+.47,.9]]),tone('#a29d90'),.16);
  const crowd=[[31,24,'#3f5f8a'],[32.2,24.4,'#c79a48'],[47,24.2,'#a4574a'],[43.6,25,'#d9d4c8'],[12,23.4,'#3f5f8a'],[13.2,23,'#8d6a9a'],[22,23.6,'#5f7d63'],[53,24.4,'#c79a48'],[14,20.6,'#a4574a']];
  art+=people(crowd,tone,glow)+rail(3,16,25.6)+rail(20,37.2,25.6)+rail(46.6,59.4,25.6);
  // Two small stone pavilions light the rooms under the glade.
  const hut=(x,w)=>panes([shade(x+w,27,3.8,2.4,60)],shadow)+form([...cube(x,27,w,3.8,0,2.2,stone,pale),...cube(x-.3,26.7,w+.6,4.4,2.2,.3,pale),...pitched(flat,x-.1,30.9,w+.2,4.2,2.5,1.1,'#a9b0ab','#a9b0ab',{hip:w/2})])+panes([patch(front(30.83),x+.7,.4,w-1.4,1.2)],tone('#c6c1b4'));
  art+=paint(slab(0,26.1,60,.9,.04),tone('#55793f'))+hut(8.4,6.4)+hut(25.4,8);
  // The glade: its curving path, oaks on the left and students on the grass.
  const way=[[40.6,26,0],[40.4,29,0],[38,33,0],[33,37.6,0],[28.4,42.4,0],[26.4,49.7,0]],wide=3.6;
  art+=paint([...way.map(([a,b])=>[a,b,.03]),...[...way].reverse().map(([a,b])=>[a+wide+(b-26)*.05,Math.min(49.7,b+(b>27?1.2:0)),.03])],tone('#b7b0a0'));
  art+=paint(oval(49.4,38.4,8.6,6.6,.025,26),tone('#7ba65d'))+paint(oval(15,40.6,10.4,6.6,.025,26),tone('#7ba65d'));
  const mat=(x,y,c)=>paint(slab(x,y,2,1.3,.05),tone(c));
  art+=mat(47,36,'#c79a48')+mat(50.6,39.6,'#3f5f8a')+mat(17.6,40.6,'#a4574a')+mat(42.6,41.4,'#d9d4c8');
  const sit=(x,y,c)=>line([[x,y,.1],[x+.7,y+.25,.14]],tone('#3d4a52',glow?1.4:1),.36)+line([[x,y,.2],[x,y,.85]],tone(c,glow?1.35:1),.54)+line([[x,y,1.25],[x,y,1.3]],tone('#d9b08c',glow?1.3:1),.44);
  art+=sit(47.7,36.6,'#3f5f8a')+sit(48.6,36.9,'#d9d4c8')+sit(51.3,40.2,'#c79a48')+sit(18.3,41.2,'#d9d4c8')+sit(19.2,41.5,'#3f5f8a')+sit(43.4,42,'#8d6a9a')+sit(56.6,35.4,'#a4574a');
  art+=lamps([[38.4,31],[47.4,30.4],[27,39.6],[35.4,45]],tone,glow,4.2)+people([[38,35.6,'#3f5f8a'],[39.2,36,'#c79a48'],[30.6,43.4,'#a4574a'],[41.8,30.4,'#d9d4c8'],[31.4,47.6,'#5f7d63']],tone,glow);
  return art+grove([[3,30,1.15],[3.6,36.6,1.1],[2.8,43.4,1.05],[9.4,34.6,1.1],[19.6,34.2,1]],tone,'#4f7a4d')+grove([[56.6,45.6,1.05],[7.4,47.4,1]],tone,'#4f7a4d')+pines([[57,31.4,1.05]],tone,'#3f6f4c');
 }},
};
});
