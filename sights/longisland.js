// The places of Long Island.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,grove,word,spotlight})=>{
const flat=frame(0,0),pi=Math.PI,front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// Names on a wall that faces the front or the right, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
// The same scatter every time.
const dice=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// People standing around, with shirts of their own colors, and street lamps.
const people=(list,tone,glow)=>lines(list.map(([x,y,,z=0])=>[[x,y,z],[x,y,z+.8]]),tone('#3d4a52',glow?1.4:1),.34)+[...new Set(list.map(p=>p[2]))].map(c=>lines(list.filter(p=>p[2]===c).map(([x,y,,z=0])=>[[x,y,z+.75],[x,y,z+1.35]]),tone(c,glow?1.35:1),.54)).join('')+lines(list.map(([x,y,,z=0])=>[[x,y,z+1.82],[x,y,z+1.87]]),tone('#d9b08c',glow?1.3:1),.44);
const lamps=(list,tone,glow,h=3)=>lines(list.map(([x,y,z=0])=>[[x,y,z],[x,y,z+h]]),tone('#3a4246'),.2)+lines(list.map(([x,y,z=0])=>[[x,y,z+h+.2],[x,y,z+h+.25]]),glow?'#fff0c2':tone('#e9ebe4'),.66);
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
// Flat drawings moved up, for trees on a hill or a roof.
const lift=(svg,z)=>{const by=solid(0,0,z)[1]-solid(0,0,0)[1];return svg.replace(/ d="([^"]*)"/g,(_,d)=>' d="'+d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>x+' '+ +(+y+by).toFixed(2))+'"')};
// The flag of the United States on a pole, and small ones around a plaza.
const flagpole=(x,y,z,h,tone,glow,s=1)=>{const on=(c,by=1)=>glow?c:tone(c,by),f=(u,v)=>[x+u*3.6*s,y+Math.sin(u*5)*.16*s,z+h-2.1*s+v*2*s+Math.sin(u*4)*.12*s],strip=(v,w)=>[...[0,.25,.5,.75,1].map(u=>f(u,v)),...[1,.75,.5,.25,0].map(u=>f(u,v+w))];
 return line([[x,y,z],[x,y,z+h]],tone('#c9cfcd'),+(.24*s).toFixed(2))+paint(strip(0,1),on('#ece8dc'))+panes([0,1,2,3].map(i=>strip(i*2/7,1/7)),on('#a8433f'))+paint([f(0,3/7),f(.42,3/7),f(.42,1),f(0,1)],on('#3b4f7a'))};
// A smooth body of ovals, one above the other, as [height, middle, half its
// length, half its width].
const loft=(rows,y,color,n=26)=>rows.slice(1).flatMap(([z2,c2,a2,b2],k)=>{const [z1,c1,a1,b1]=rows[k],at=(c,a,b,z,t)=>[c+a*Math.cos(t),y+b*Math.sin(t),z],up=(a1+b1-a2-b2)/2/Math.max(.05,z2-z1);
 return Array.from({length:n},(_,i)=>{const p=2*pi*i/n,q=2*pi*(i+1)/n,m=(p+q)/2;return [[at(c1,a1,b1,z1,p),at(c1,a1,b1,z1,q),at(c2,a2,b2,z2,q),at(c2,a2,b2,z2,p)],color,[Math.cos(m),Math.sin(m),up]]})});
const parasol=(x,y,c,h=2)=>[...Array.from({length:10},(_,i)=>{const a=2*pi*i/10,b=2*pi*(i+1)/10;return [[[x+1.35*Math.cos(a),y+1.35*Math.sin(a),h],[x+1.35*Math.cos(b),y+1.35*Math.sin(b),h],[x,y,h+.75]],i%2?'#ece6d8':c,[Math.cos((a+b)/2),Math.sin((a+b)/2),1.4]]})];
const places={
 // Jones Beach: the water tower in the middle of its traffic circle, the West
 // Bathhouse, the boardwalk and the ocean.
 jonesbeach:{lot:[80,62],ground:'#8d9b66',scale:1.75,draw({form,tone,glow,lit}){
  const brick=glow?'#c07a58':'#a65f45',stone=glow?'#d8c6a0':'#b8a888',pale=glow?'#eadcbc':'#d8cdb4',dark=glow?'#ffdc98':tone('#4b4a48'),road='#6d7476',cx=47,cy=17;
  const box=(x,y,w,d,z,h,c,r=c)=>form(cube(x,y,w,d,z,h,c,r));
  // Roads: the circle, the parkway coming in from the back, and the ocean drive.
  let art=paint(slab(0,27.4,80,4.2),tone(road))+paint(slab(cx-2.4,0,4.8,28),tone(road))+paint(oval(cx,cy,14,10,.03,44),tone(road))+paint(oval(cx,cy,10.4,7,.05,40),tone('#7f9b58'))+lines([Array.from({length:45},(_,i)=>[cx+10.4*Math.cos(2*pi*i/44),cy+7*Math.sin(2*pi*i/44),.08])],tone('#cfc8b7'),.4);
  art+=lines(Array.from({length:13},(_,i)=>i).filter(i=>i*6+1<cx-3||i*6+4>cx+3).map(i=>[[i*6+1.6,29.5,.06],[i*6+4,29.5,.06]]),tone('#e3c565'),.22);
  // Dunes with grass, and low pines behind.
  art+=grove([[3,4,1.15],[8,2.6,1.05],[13.6,4.4,1.2],[19,2.6,1.05],[25,4.4,1.15],[30,2.6,1],[35.6,4,1],[60,3,1.1],[66,4.4,1.15],[71.6,2.6,1.05],[76.6,4.6,1.2],[75.6,11,1.1],[69.6,11.6,1],[4,11,1.1]],tone,'#4f7d4a');
  // The tower: a stone foot with buttresses, the brick shaft with pale corners,
  // four small turrets and a copper point.
  const w=5,x0=cx-w/2,y0=cy-w/2,zs=8.4,zt=33;
  art+=panes([shade(cx+3,cy-3,6,30,80)],shadow)+form([...cube(cx-5,cy-5,10,10,0,.5,'#c3bba8','#d2cab8'),...cube(cx-4,cy-4,8,8,.5,.5,'#c3bba8','#d2cab8')]);
  art+=box(x0-.9,y0-.9,w+1.8,w+1.8,1,zs-1.4,stone,pale)+form([[x0-1.3,y0+w-.7],[x0+w-.7,y0+w-.7],[x0+w-.7,y0-1.3]].flatMap(([x,y])=>cube(x,y,2,2,1,zs-2.6,stone,pale)))+lines([2.4,3.8,5.2,6.6].flatMap(z=>[[[x0-.9,y0+w+.93,z],[x0+w+.93,y0+w+.93,z],[x0+w+.93,y0-.9,z]]]),tone('#9c8d70',glow?1.3:1),.14);
  art+=paint(arch(front(y0+w+.95),cx-.8,1,1.6,3.2),dark)+box(x0,y0,w,w,zs-.4,zt-zs,brick,pale);
  const F=front(y0+w+.03),R=right(x0+w+.03);
  art+=panes([patch(F,x0,zs,.5,zt-zs-.6),patch(F,x0+w-.5,zs,.5,zt-zs-.6)],tone('#8c4f3a',glow?1.35:.9))+panes([patch(R,y0,zs,.5,zt-zs-.6),patch(R,y0+w-.5,zs,.5,zt-zs-.6)],tone('#8c4f3a',glow?1:.66));
  art+=panes([patch(F,cx-.18,13,.36,1.3),patch(F,cx-.18,19,.36,1.3),patch(R,cy-.18,13,.36,1.3),patch(R,cy-.18,19,.36,1.3)],dark)+panes([patch(F,cx-.45,24.4,.9,5.4)],tone(stone,.94))+panes([patch(R,cy-.45,24.4,.9,5.4)],tone(stone,.68))+panes([...[0,1,2,3,4].map(i=>patch(F,cx-.3,24.8+i,.6,.4)),...[0,1,2,3,4].map(i=>patch(R,cy-.3,24.8+i,.6,.4))],dark);
  art+=panes([patch(F,x0,zt-3.4,w,1)],tone(pale,.92))+panes([patch(R,y0,zt-3.4,w,1)],tone(pale,.64));
  const turret=(x,y)=>form([...cube(x-.75,y-.75,1.5,1.5,zt-2.6,4,pale),...[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>[[[x+(b?-.75:a*.75),y+(b?b*.75:-.75),zt+1.4],[x+(b?.75:a*.75),y+(b?b*.75:.75),zt+1.4],[x,y,zt+2.9]],stone,[a,b,.7]])]);
  art+=turret(x0+.3,y0+.3)+turret(x0+w-.3,y0+.3)+turret(x0+.3,y0+w-.3);
  const tip=[cx,cy,zt+7.6],c=[[x0+.5,y0+.5],[x0+w-.5,y0+.5],[x0+w-.5,y0+w-.5],[x0+.5,y0+w-.5]];
  art+=form(c.map(([x,y],i)=>{const [u,v]=c[(i+1)%4];return [[[x,y,zt],[u,v,zt],tip],glow?'#8d9a86':'#6f6a5c',[(x+u)/2-cx,(y+v)/2-cy,.5]]}))+line([tip,[cx,cy,zt+9]],tone('#c9b26a',glow?1.4:1),.2)+turret(x0+w-.3,y0+w-.3);
  // Cars going around.
  art+=form([...cab(cx-13,cy-1.4,'#8a4b42'),...cab(cx+9.4,cy+4.6,'#c9ccc6'),...cab(8,27.9,'#c9ccc6'),...cab(66,30,'#4f6b80'),...cab(24,30,'#b9995a')]);
  // The West Bathhouse: two square stone towers and a long shingle roof.
  const by=33.2,bd=7.4;
  art+=paint(slab(3,31.8,30,11.6,.04),tone('#c3bba8'))+panes([shade(31,by+.4,bd,6,80)],shadow)+box(5,by,26,bd,0,3.4,glow?'#d6c092':'#a89c84','#8b8577')+form(pitched(flat,10.2,by+bd+.4,15.6,bd+.8,3.4,3.6,glow?'#8d8170':'#7b7266','#9c8f78',{hip:3.4}));
  art+=panes(Array.from({length:5},(_,i)=>patch(front(by+bd+.05),11.1+i*2.85,.1,2,2.9)),glow?'#ffdc98':tone('#3f4446'))+panes([patch(front(by+bd+.45),10.2,3,15.6,.75)],tone('#ebe5d6',glow?1.3:.94))+onSign('WEST BATHHOUSE',11.2,by+bd+.5,3.2,.4,.18,tone('#3f4446'),.1);
  for(const x of [6.6,25.8])art+=box(x,by-.2,4.4,bd+1.2,0,7,stone,pale)+box(x+.5,by+.3,3.4,bd+.2,7,.7,stone,pale)+panes([patch(front(by+bd+1.03),x+1.7,1.2,1,4.6)],tone('#8d8069',glow?1.3:1))+lines([1.8,2.6,3.4,4.2,5].map(z=>[[x+1.75,by+bd+1.06,z],[x+2.65,by+bd+1.06,z]]),dark,.18);
  art+=flagpole(28,by+3.6,7.7,5.4,tone,glow,.75);
  // The boardwalk with its rail and planters, then the sand and the waves.
  art+=paint(slab(0,43.4,80,3.8,.05),tone('#b59a74'))+lines(Array.from({length:39},(_,i)=>[[i*2.05+.9,43.5,.07],[i*2.05+.9,47.1,.07]]),tone('#9d8461'),.1)+paint([[0,47.2,.04],[80,47.2,.04],[80,56.6,.04],...Array.from({length:17},(_,i)=>[80-i*5,56.2+Math.sin(i*1.3)*.5,.04])],tone('#dccb9f'))+paint([...Array.from({length:17},(_,i)=>[i*5,56.2+Math.sin((16-i)*1.3)*.5,.05]),[80,62,.05],[0,62,.05]],glow?'#2d5c6e':tone('#4f93a6'))+lines([Array.from({length:17},(_,i)=>[i*5,56.3+Math.sin((16-i)*1.3)*.5,.08]),[[4,58.4,.08],[10,58.1,.08],[17,58.5,.08]],[[26,59.4,.08],[33,59,.08],[41,59.5,.08]],[[50,58.2,.08],[57,58.6,.08],[64,58.2,.08]],[[68,60,.08],[73,59.7,.08],[78,60,.08]]],tone('#e6f0ee',glow?1.3:1),.4);
  art+=form([35,41,53,59,65,71,77].flatMap(x=>cube(x,41.4,1.5,1.2,0,.8,'#c9c0ab','#6f8f55')))+lines([35,41,53,59,65,71,77].map(x=>[[x+.45,42,1],[x+1.05,42,1.1]]),tone('#c77a72'),.7)+lines([[[34,43.5,.9],[80,43.5,.9]],...Array.from({length:16},(_,i)=>[[34+i*3,43.5,0],[34+i*3,43.5,.9]])],tone('#5d6a6b'),.12);
  const spots=[[5,50,'#9d5a50'],[11,52.6,'#5f7f94'],[16.6,49.6,'#c29a52'],[22.4,52.4,'#7a8f66'],[28,50,'#9d5a50'],[36,52.6,'#5f7f94'],[42,49.8,'#c29a52'],[49,52.4,'#9d5a50'],[56,50,'#7a8f66'],[62,52.8,'#5f7f94'],[69,50,'#c29a52'],[75,52.4,'#9d5a50']];
  art+=panes(spots.map(([x,y])=>oval(x+1,y-.4,1.4,1,.06,12)),shadow)+panes(spots.map(([x,y],i)=>slab(x-1.8,y+.8,1.1,2,.07)),tone('#e9dfc9'))+people([[9,48.8,'#4f7286'],[20,54.4,'#a4574a'],[33,54,'#d9d4c8'],[46,54.6,'#c79a48'],[59.6,54.4,'#5f7d63'],[66,48.6,'#8d6a9a'],[14,55,'#4f7286'],[72.6,54.8,'#a4574a']],tone,glow);
  art+=spots.map(([x,y,c])=>line([[x,y,0],[x,y,2.1]],tone('#d9d3c4'),.16)+form(parasol(x,y,c))).join('');
  return art+people([[38,45.4,'#a4574a'],[44,44.8,'#4f7286'],[50,46,'#d9d4c8'],[61,45.2,'#5f7d63'],[74,45.6,'#c79a48'],[12,45.4,'#8d6a9a'],[22,45.8,'#4f7286'],[42.6,37,'#d9d4c8'],[55,36.4,'#a4574a']],tone,glow)+lamps([[36,39],[46,39],[56,39],[66,39],[76,39]],tone,glow,3);
 }},
 // UBS Arena: brick walls with tall arched windows, a green metal middle with
 // the name, glass turrets on the corners and a round white roof.
 ubsarena:{lot:[84,62],ground:'#a39d90',scale:1.65,beams:[[14.5,46.5,20.2],[69.5,46.5,20.2]],draw({form,tone,glow,lit}){
  const brick=glow?'#b5705a':'#9c553f',stone=glow?'#e6d5b4':'#cfbf9f',green=glow?'#6fa392':'#5c8a7b',deep='#3f6a5e',win=glow?'#ffdc98':lit?tone('#4d6a68'):tone('#7fb0a6');
  const box=(x,y,w,d,z,h,c,r=c)=>form(cube(x,y,w,d,z,h,c,r)),X=10,Y=8,W=62,D=40,H=13,F=front(Y+D+.03),R=right(X+W+.03);
  let art=paint(slab(0,54,84,5.4),tone('#6d7476'))+lines(Array.from({length:14},(_,i)=>[[i*6+1.4,56.7,.05],[i*6+4,56.7,.05]]),tone('#e3c565'),.22)+paint(slab(4,49,76,4.6,.03),tone('#c3bba8'))+grove([[3,6,1.2],[3.4,13,1.15],[3,20,1.2],[3.4,27,1.1],[3,34,1.2],[3.4,41,1.1],[12,3.4,1.2],[22,3,1.1],[33,3.4,1.2],[44,3,1.1],[55,3.4,1.2],[66,3,1.15],[76,3.6,1.2]],tone,'#55864c');
  art+=panes([shade(X+W,Y+1,D-1,H,84)],shadow)+box(X,Y,W,D,0,H,brick,'#a9a69c');
  // The round roof on its green wall.
  const rx=X+W/2,ry=Y+D/2-1,o={n:44};
  art+=form([...ring(rx,ry,[27,16.6],H,[27,16.6],H+4,green,o),...ring(rx,ry,[27.4,17],H+4,[27.4,17],H+4.7,'#a9cabb',o),...[0,1,2,3,4].flatMap(k=>{const q=v=>Math.cos(v*pi/2/5.4),h=v=>H+4.7+3.1*Math.sin(v*pi/2/5.4);return ring(rx,ry,[26.8*q(k),16.5*q(k)],h(k),[26.8*q(k+1),16.5*q(k+1)],h(k+1),glow?'#e6e4da':'#dfded5',o).map(([p,c,n])=>[p,c,[n[0]*.4,n[1]*.4,1]])}),disc(rx,ry,26.8*Math.cos(5*pi/2/5.4),16.5*Math.cos(5*pi/2/5.4),H+4.7+3.1*Math.sin(5*pi/2/5.4),glow?'#eeece3':'#e8e7df',44)]);
  art+=lines([.36,.68].map(s=>Array.from({length:45},(_,i)=>{const a=2*pi*i/44,k=Math.sqrt(1-s*s);return [rx+26.8*s*Math.cos(a),ry+16.5*s*Math.sin(a),H+4.8+3.1*k]})),tone('#c4c5bd'),.14);
  // Stone bands, then the arched windows of the brick ends.
  const band=(z,h,c=stone)=>panes([patch(F,X,z,W,h)],tone(c,.9))+panes([patch(R,Y,z,D,h)],tone(c,.64));
  art+=band(0,.9)+band(4,.6)+band(H-.8,.8);
  const ends=[X+2.4,X+W-18.4];
  art+=panes(ends.flatMap(x=>[0,1,2,3].map(i=>arch(F,x+i*4.1,5.1,2.3,5.6))),win)+panes(ends.flatMap(x=>[0,1,2,3].map(i=>patch(F,x+i*4.1-.2,1.3,2.7,2.2))),win)+panes([0,1,2,3,4,5,6].map(i=>arch(R,Y+3.2+i*5.1,5.1,2.3,5.6)),win)+panes([0,1,2,3,4,5,6].map(i=>patch(R,Y+3+i*5.1,1.3,2.7,2.2)),win);
  art+=lines(ends.flatMap(x=>[0,1,2,3].flatMap(i=>[[[x+i*4.1+1.15,Y+D+.06,5.1],[x+i*4.1+1.15,Y+D+.06,10.6]],[[x+i*4.1,Y+D+.06,7.4],[x+i*4.1+2.3,Y+D+.06,7.4]]])),tone(deep),.14)+lines([0,1,2,3,4,5,6].map(i=>[[X+W+.06,Y+4.35+i*5.1,5.1],[X+W+.06,Y+4.35+i*5.1,10.6]]),tone(deep,.8),.14);
  // Brick piers that stand out.
  const pier=(x,y)=>box(x,y,1.5,.8,0,H+.3,brick,stone)+box(x-.15,y,1.8,.95,H-.5,.9,stone);
  art+=[X,X+17.6,X+W-19.1,X+W-1.5].map(x=>pier(x,Y+D)).join('');
  // The green middle: glass below, the name above.
  const gx=X+19.1,gw=W-38.2;
  art+=box(gx,Y+D,gw,1.6,0,H+3.6,green,'#86aa9c')+panes(grid(front(Y+D+1.63),gx+.5,4.6,gw-1,5,10,2,.84,.86),win)+panes(grid(front(Y+D+1.63),gx+.5,.3,gw-1,3.2,10,1,.8,.9),glow?'#ffe6b0':tone('#6d8f8a'))+panes([patch(front(Y+D+1.64),gx,3.7,gw,.6)],tone(stone,.92))+lines(Array.from({length:12},(_,i)=>[[gx+gw*i/11,Y+D+1.66,10.4],[gx+gw*i/11,Y+D+1.66,H+3.4]]),tone(deep,1.1),.08);
  art+=onSign('UBS',gx+2.6,Y+D+1.72,11.6,1.15,1.1,glow?'#ff7d68':tone('#b8392f'),.46)+onSign('ARENA',gx+8.9,Y+D+1.72,11.6,1.15,1.1,glow?'#fff4dc':tone('#26302e'),.4)+box(gx-.5,Y+D+1.2,gw+1,3.2,3.5,.35,deep,'#7c9f92');
  // Turrets of green glass on both front corners.
  for(const x of [X+4.5,X+W-2.5])art+=form([...cube(x-3,Y+D-4.9,6,5,H,1.5,stone),...ring(x,Y+D-2.2,[2.2,2.2],H+1.5,[2.2,2.2],H+5.6,glow?'!#ffe0a0':'#7fb0a6',{n:16}),...ring(x,Y+D-2.2,[2.5,2.5],H+5.6,[2.5,2.5],H+6.2,deep,{n:16}),disc(x,Y+D-2.2,2.5,2.5,H+6.2,'#6f9588',16)])+lines(Array.from({length:7},(_,i)=>{const a=-.5+i*.42;return [[x+2.23*Math.cos(a),Y+D-2.2+2.23*Math.sin(a),H+1.5],[x+2.23*Math.cos(a),Y+D-2.2+2.23*Math.sin(a),H+5.6]]}),tone(deep),.14);
  art+=spotlight(X+4.5,Y+D-1.5,H+6.2,glow,(x,y,w,d,h,c,r,z)=>box(x,y,w,d,z,h,c,r))+spotlight(X+W-2.5,Y+D-1.5,H+6.2,glow,(x,y,w,d,h,c,r,z)=>box(x,y,w,d,z,h,c,r));
  art+=form([...cab(6,54.6,'#c9ccc6'),...cab(22,57.4,'#8a4b42'),...cab(50,54.6,'#4f6b80'),...cab(70,57.4,'#b9995a')]);
  const fans=Array.from({length:22},(_,i)=>[13+dice(i)*58,50.6+dice(i+40)*2.4,['#3f6a94','#c77a42','#d9d4c8','#3f6a94','#5f7d63'][i%5]]);
  return art+grove([[6,51.4,1],[15,61,1],[28,61,1],[56,61,1],[69,61,1],[79,51.4,1]],tone,'#55864c')+people(inOrder(fans),tone,glow)+lamps([[10,53],[24,53],[38,53],[52,53],[66,53],[80,44],[80,32],[80,20]],tone,glow,3.2);
 }},
 // Montauk Point Lighthouse: white, brown and white above the dark shingle
 // house of its keepers, on the last bluff of the island.
 montauklight:{lot:[66,56],ground:'#4f93a6',scale:1.6,draw({form,tone,glow,lit,rock}){
  const white=glow?'#f4ecda':'#e9e5da',brown=glow?'#8f4b42':'#74332e',black='#2c3236',dark=glow?'#ffdc98':tone('#4b565c'),top=6;
  const box=(x,y,w,d,z,h,c,r=c)=>form(cube(x,y,w,d,z,h,c,r));
  let art=paint(slab(0,0,66,56,.02),glow?'#2d5c6e':tone('#4f93a6'))+crests([[50,8,5],[58,14,5],[52,52,6],[61,30,3.4],[60,44,4],[40,54,6],[62,22,3]],tone('#a9cdd2'));
  // The bluff: a grass hill with sand and boulders at its foot.
  const hill=(s,z)=>Array.from({length:34},(_,i)=>{const a=2*pi*i/34;return [26+(29+1.3*Math.sin(a*5))*s*Math.cos(a)*(Math.cos(a)<0?.9:1),25+(25.5+1.1*Math.cos(a*4))*s*Math.sin(a)*(Math.sin(a)<0?.95:1),z]}),belt=(s1,z1,s2,z2,c)=>{const a=hill(s1,z1),b=hill(s2,z2);return a.map((p,i)=>{const j=(i+1)%a.length;return [[p,a[j],b[j],b[i]],c,[(p[0]+a[j][0])/2-26,(p[1]+a[j][1])/2-25,9]]})};
  art+=paint(hill(1.05,.04),tone('#cbb98d'))+form([...belt(.98,0,.9,2.2,'#a8905f'),...belt(.9,2.2,.8,4.2,'#7f9556'),...belt(.8,4.2,.68,top,'#7d9a58')])+paint(hill(.68,top),tone('#829f5b'));
  const on=(x,y)=>[x,y,top+.03];
  // The path up to the house, and the one to the tower.
  art+=paint([[17,33,top+.03],[21,33,top+.03],[20,43.4,4.1],[16,42.6,4.3]].map(p=>p),tone('#c9c2b0'))+paint([[16,42.8,4.25],[20,43.6,4.1],[17.6,50.4,.6],[13.4,49,.8]],tone('#c9c2b0'))+paint([on(12,30.4),on(42,30.4),on(42,33),on(12,33)],tone('#c9c2b0'));
  const ty=17,tx=34;
  art+=lift(grove([[10,16,.9,'#5d8a4c'],[13,12.6,.8,'#5d8a4c'],[43,18,.8,'#5d8a4c']],tone),top);
  // The tower has eight sides and gets narrower toward the lantern.
  const side=(r1,z1,r2,z2,c,n=8)=>ring(tx,ty,[r1,r1],z1+top,[r2,r2],z2+top,c,{n,from:pi/8,to:2*pi+pi/8}),rad=z=>4-1.5*z/21;
  art+=panes([[[tx+3,ty+2.6,top+.04],[43,ty-1,top+.04],[43,ty-4.4,top+.04],[tx+2,ty-2.6,top+.04]]],shadow)+form(side(4.3,0,4.3,.8,'#b9b2a2'))+form([...side(rad(0),.8,rad(6),6,white),...side(rad(6),6,rad(13),13,brown),...side(rad(13),13,rad(21),21,white)]);
  const face=(a,w,z,h)=>{const r=v=>rad(v)*Math.cos(pi/8)+.04,c=Math.cos(a),s=Math.sin(a);return [[-w,z],[w,z],[w,z+h],[-w,z+h]].map(([u,v])=>[tx+r(v)*c-u*s,ty+r(v)*s+u*c,v+top])};
  art+=panes([face(pi/2,.42,9,1.3),face(pi/2,.42,17.4,1.3),face(pi/4,.42,13.6,1.3),face(0,.42,10.4,1.3),face(0,.42,17.8,1.3)],dark);
  const gal=21;
  art+=form([...side(2.5,gal,3.6,gal+.9,black),...side(3.6,gal+.9,3.6,gal+1.2,black),[Array.from({length:16},(_,i)=>[tx+3.6*Math.cos(2*pi*i/16),ty+3.6*Math.sin(2*pi*i/16),top+gal+1.2]),'#4a5257',up],...side(2,gal+1.2,2,gal+2.6,white,12)])+lines([0,1].map(k=>Array.from({length:17},(_,i)=>[tx+3.5*Math.cos(-.9+i*.21),ty+3.5*Math.sin(-.9+i*.21),top+gal+1.7+k*.55])),tone(black,1.3),.12)+lines(Array.from({length:12},(_,i)=>{const a=-.9+i*.3;return [[tx+3.5*Math.cos(a),ty+3.5*Math.sin(a),top+gal+1.2],[tx+3.5*Math.cos(a),ty+3.5*Math.sin(a),top+gal+2.25]]}),tone(black,1.3),.12);
  art+=form([...side(1.75,gal+2.6,1.75,gal+5,glow?'!#fff0bd':'#a9c3c6',12),...[0,1,2,3].flatMap(k=>{const q=v=>2.05*Math.cos(v*pi/8.4),h=v=>gal+5+1.9*Math.sin(v*pi/8.4);return side(q(k),h(k),q(k+1),h(k+1),black,12).map(([p,c,n])=>[p,c,[n[0],n[1],.5+k*.5]])})])+lines(Array.from({length:8},(_,i)=>{const a=-.8+i*.42;return [[tx+1.78*Math.cos(a),ty+1.78*Math.sin(a),top+gal+2.6],[tx+1.78*Math.cos(a),ty+1.78*Math.sin(a),top+gal+5]]}),tone(black,1.2),.14)+line([[tx,ty,top+gal+6.8],[tx,ty,top+gal+7.2]],tone(black,1.2),.7)+line([[tx,ty,top+gal+7.2],[tx,ty,top+gal+8.6]],tone(black,1.3),.14);
  // The house of the keepers with white windows and two brick chimneys.
  const hx=12,hy=21.4,hw=20,hd=8,shingle=glow?'#6d6058':'#564b45',H=front(hy+hd+.03),R=right(hx+hw+.03),lifted=p=>p.map(([x,y,z])=>[x,y,z]);
  art+=panes([[[hx+hw,hy+hd,top+.04],[hx+hw+2.6,hy+hd-1,top+.04],[hx+hw+2.6,hy-1,top+.04],[hx+hw,hy,top+.04]]],shadow)+form([...cube(hx-.2,hy-.2,hw+.4,hd+.4,top,.7,'#b9b2a2'),...cube(hx,hy,hw,hd,top+.7,6.1,shingle)])+form(pitched(flat,hx-.4,hy+hd+.4,hw+.8,hd+.8,top+6.8,2.9,'#4b4643',shingle));
  const panesAt=(put,a,z)=>patch(put,a,z,1.15,1.5),F1=[0,1,2,4,5].map(i=>[hx+1.3+i*3.2,top+1.5]).concat([0,1,2,3,4,5].map(i=>[hx+1.3+i*3.2,top+4.5])),S1=[1.2,5.4].flatMap(a=>[[hy+a,top+1.5],[hy+a,top+4.5]]);
  art+=panes([...F1.map(([a,z])=>patch(H,a-.2,z-.2,1.55,1.9))],tone('#e9e5da',.95))+panes(S1.map(([a,z])=>patch(R,a-.2,z-.2,1.55,1.9)),tone('#e9e5da',.68))+panes([...F1.map(([a,z])=>panesAt(H,a,z)),...S1.map(([a,z])=>panesAt(R,a,z))],dark)+lines([...F1.map(([a,z])=>[[a+.57,hy+hd+.06,z],[a+.57,hy+hd+.06,z+1.5]]),...S1.map(([a,z])=>[[hx+hw+.06,a+.57,z],[hx+hw+.06,a+.57,z+1.5]])],tone('#e9e5da',.9),.1);
  art+=lines([[[hx-.4,hy+hd+.42,top+6.8],[hx+hw+.4,hy+hd+.42,top+6.8]]],tone('#e9e5da'),.24)+form([...cube(hx+5.4,hy+3.4,1.1,1.1,top+8.6,2.4,'#8f5a48','#6f463a'),...cube(hx+hw-3,hy+3.4,1.1,1.1,top+8.6,2.4,'#8f5a48','#6f463a')]);
  // The porch.
  art+=form([...cube(hx+10.2,hy+hd,3.6,1.5,top,.35,'#b9b2a2'),...cube(hx+10.5,hy+hd,3,.3,top+.35,2.5,'#5f7480')])+paint(patch(front(hy+hd+.33),hx+11.4,top+.4,1.2,2.1),dark)+lines([[hx+10.4,0],[hx+13.6,0]].map(([x])=>[[x,hy+hd+1.3,top+.35],[x,hy+hd+1.3,top+2.9]]),tone('#e9e5da'),.24)+box(hx+10,hy+hd,4,1.7,top+2.85,.35,'#e9e5da','#6a625c');
  art+=flagpole(8.6,31.6,top,9.6,tone,glow,1);
  // Boulders along the water, the near ones last.
  const stones=Array.from({length:30},(_,i)=>{const a=-.75+i*.083,r=1.02+dice(i)*.07;return [26+29.4*r*Math.cos(a),25+25.6*r*Math.sin(a),.9+dice(i+9)*.8,i]}).filter(([x,y])=>x<64.4&&y<54.4);
  art+=inOrder(stones).map(([x,y,s,i])=>form(Array.from({length:6},(_,k)=>{const a=2*pi*k/6+i,b=2*pi*(k+1)/6+i,c=['#8b8a84','#a59a86','#6f7376'][i%3];return [[[x+s*Math.cos(a),y+s*.8*Math.sin(a),0],[x+s*Math.cos(b),y+s*.8*Math.sin(b),0],[x+s*.55*Math.cos(b),y+s*.45*Math.sin(b),s*.95],[x+s*.55*Math.cos(a),y+s*.45*Math.sin(a),s*.95]],c,[Math.cos((a+b)/2),Math.sin((a+b)/2),.4]]}).concat([[Array.from({length:6},(_,k)=>[x+s*.55*Math.cos(2*pi*k/6+i),y+s*.45*Math.sin(2*pi*k/6+i),s*.95]),['#a5a49c','#bcb19b','#888c8e'][i%3],up]]))).join('');
  // The green sign by the path.
  art+=lines([[[23.4,39.6,4.9],[23.4,39.6,8.2]],[[30.6,39.6,4.4],[30.6,39.6,8.2]]],tone('#ded6c2'),.36)+paint([[23.6,39.6,5.7],[30.4,39.6,5.7],[30.4,39.6,7.9],[28.6,39.6,7.9],[28,39.6,8.7],[26,39.6,8.7],[25.4,39.6,7.9],[23.6,39.6,7.9]],tone('#2f5a55',glow?1.5:1))+onSign('MONTAUK',24.1,39.65,6.35,.56,.48,glow?'#f4dc9c':tone('#e6d59c'),.16);
  return art+people([[18.6,35.6,'#a4574a',5.6],[16.4,38.4,'#4f7286',5.1],[36,31.6,'#d9d4c8',6],[39,32.4,'#c79a48',6],[15.4,47,'#5f7d63',2.4],[10.6,33,'#8d6a9a',6]],tone,glow);
 }},
 // The Big Duck: a shop in the shape of a white duck, with flowers around it.
 bigduck:{lot:[50,40],ground:'#8aa562',scale:1.35,draw({form,tone,glow,lit}){
  const white=glow?'#f3eee2':'#eae7df',cy=18,dark=glow?'#ffdc98':tone('#5b6a70');
  const box=(x,y,w,d,z,h,c,r=c)=>form(cube(x,y,w,d,z,h,c,r));
  let art=paint(slab(0,31.6,50,5.4),tone('#6d7476'))+lines(Array.from({length:8},(_,i)=>[[i*6+2,34.3,.05],[i*6+5,34.3,.05]]),tone('#e3c565'),.22)+paint(slab(36.4,14.6,4.6,17,.03),tone('#c3bba8'))+paint(slab(33,16,4,4,.04),tone('#c3bba8'));
  art+=grove([[4,4,1.3],[10,2.8,1.25],[16,4.4,1.3],[22,2.8,1.25],[28,4.2,1.25],[34,2.8,1.25],[40,4.4,1.3],[46,3,1.3],[46.6,10,1.2],[3.6,11,1.25]],tone,'#4f7d4a');
  // The small museum behind.
  art+=box(39.4,7.4,6,5,0,2.6,glow?'#efe6d2':'#dcd6c8')+form(pitched(flat,39.1,12.7,6.6,5.6,2.6,1.9,'#6d665e','#dcd6c8'))+panes([patch(front(12.43),40.2,.8,1,1.2),patch(front(12.43),43.6,.8,1,1.2),patch(front(12.43),41.9,.1,1,2)],dark);
  // A bed of dark soil with flowers, then the duck.
  art+=paint(Array.from({length:30},(_,i)=>{const a=2*pi*i/30;return [20+16.6*Math.cos(a),cy+1+9.6*Math.sin(a),.04]}),tone('#6b523f'))+paint(slab(31,16,6,4,.06),tone('#c3bba8'));
  art+=panes([Array.from({length:22},(_,i)=>{const a=2*pi*i/22;return [23.6+13.6*Math.cos(a),cy-1.2+6.6*Math.sin(a),.07]})],shadow);
  const body=[[0,20,12.4,5.7],[1,20,13,6],[2.4,20,13.5,6.3],[4,20,13.8,6.5],[5.6,20,13.5,6.3],[7,19.9,12.7,5.8],[8.1,19.8,11.2,5],[9,19.7,8.8,3.8],[9.5,19.6,5.6,2.3]],neck=[[6.4,29,4.6,4.4],[8.4,29,4,3.7],[10.4,29.1,3.3,3],[12.6,29.3,2.7,2.5],[14.6,29.5,2.4,2.3],[16,29.7,2.4,2.3]],head=[[15.4,30,2.3,2.2],[16.2,30.1,2.85,2.6],[17.3,30.2,3.1,2.75],[18.4,30.1,2.9,2.55],[19.3,29.9,2.2,2],[19.9,29.8,1.2,1.1],[20.1,29.7,.03,.03]];
  // The tail stands up a little at the far end.
  art+=form([...loft(body,cy,white,34),[oval(19.6,cy,5.7,2.4,9.5,34),white,up]])+form([[[[8.2,cy-.6,7.7],[8.2,cy+.6,7.7],[7.2,cy,9]],white,[-1,0,.6]],[[[8.2,cy+.6,7.7],[9.8,cy+.7,8.4],[7.2,cy,9]],white,[0,1,.4]]])+form(loft(neck,cy,white,26));
  // The bill, then the head over its root.
  const bx=32.6;
  art+=form(loft(head,cy,white,26))+form([[[[bx,cy-1.2,16.9],[bx,cy+1.2,16.9],[bx+4.6,cy+.7,16.5],[bx+4.6,cy-.7,16.5]],'#c98544',[0,0,1]],[[[bx,cy+1.2,15.9],[bx+4.6,cy+.7,15.8],[bx+4.6,cy+.7,16.5],[bx,cy+1.2,16.9]],'#c98544',[0,1,0]],[[[bx+4.6,cy-.7,15.8],[bx+4.6,cy+.7,15.8],[bx+4.6,cy+.7,16.5],[bx+4.6,cy-.7,16.5]],'#c98544',[1,0,0]]])+lines([[[bx,cy+1.23,16.3],[bx+4.6,cy+.73,16.1]]],tone('#8f5a2c'),.12);
  const eye=[30.9,cy+2.6,17.9];
  art+=line([eye,[eye[0]+.04,eye[1],eye[2]]],tone('#3a3f42'),.9)+line([eye,[eye[0]+.04,eye[1],eye[2]]],glow?'#ff9a7d':tone('#a34a3e'),.5);
  // The edge of the wing.
  art+=lines([[[7.6,cy+3.4,6.6],[8.6,cy+4.4,5],[10.6,cy+5.3,3.6],[13.6,cy+6,2.9],[17,cy+6.35,3.1],[19,cy+6.5,3.7]]],tone('#b5b1a6'),.24);
  // The door in its chest.
  const door=right(33.74);
  art+=paint([[33.1,cy-1.5,.1],[33.1,cy+1.5,.1],[33.55,cy+1.5,5.2],[33.55,cy-1.5,5.2]],tone('#cfcabd',.8))+paint([[33.3,cy-1.05,.1],[33.3,cy+1.05,.1],[33.7,cy+1.05,4.5],[33.7,cy-1.05,4.5]],dark)+lines([[[33.45,cy,.2],[33.75,cy,4.4]]],tone('#e9e5da',.8),.14);
  // Flowers in front.
  const bloom=[];for(let i=0;i<46;i++){const a=.15+dice(i)*2.75,r=.84+dice(i+70)*.14;bloom.push([20+16.6*r*Math.cos(a),cy+1+9.6*r*Math.sin(a),['#d6a944','#c98fa0','#d6a944','#e9e2d2'][i%4]])}
  const bed=inOrder(bloom);
  art+=lines(bed.map(([x,y])=>[[x,y,.2],[x+.05,y,.7]]),tone('#55803f'),1.5)+['#d6a944','#c98fa0','#e9e2d2'].map(c=>lines(bed.filter(b=>b[2]===c).map(([x,y])=>[[x,y,1.3],[x+.04,y,1.3]]),tone(c,glow?1.25:1),.62)).join('');
  // The sign by the road.
  art+=lines([[[4.6,29.6,0],[4.6,29.6,3.6]],[[11.4,29.6,0],[11.4,29.6,3.6]]],tone('#e9e5da'),.34)+paint(patch(front(29.62),4.4,1.4,7.2,2.2),tone('#3f6a5e',glow?1.5:1))+onSign('BIG DUCK',5.2,29.66,1.95,.5,.52,glow?'#fff0c8':tone('#ece6d4'),.17);
  art+=form([...cab(8,32.2,'#8a4b42'),...cab(42,34.9,'#c9ccc6')]);
  return art+grove([[3,38.6,.95],[46.8,38.6,.95]],tone,'#55864c')+people([[38.4,18.6,'#a4574a'],[39.4,20.4,'#4f7286'],[37.8,25,'#d9d4c8'],[36.6,29.4,'#c79a48']],tone,glow)+lamps([[43,30.4],[18,30.4]],tone,glow,2.8);
 }},
 // Oheka Castle: cream walls under a steep slate roof full of chimneys, above
 // its garden of still pools, round shrubs and a fountain.
 oheka:{lot:[64,66],ground:'#7f9c5c',scale:1.5,draw({form,tone,glow,lit}){
  const cream=glow?'#f2dfb2':'#e0cda2',trim=glow?'#f4ead2':'#d6ccb6',slate=glow?'#77756f':'#68686a',dark=glow?'#ffdc98':tone('#3d474c'),gravel=tone('#cbbf9f'),hedge='#4b7040',pool=glow?'#3b6679':tone('#5f8ba0');
  const box=(x,y,w,d,z,h,c,r=c)=>form(cube(x,y,w,d,z,h,c,r)),cx=32,Y=6,D=11,FY=Y+D;
  let art=grove([[3,3,1.25],[9,2.6,1.2],[15,3,1.25],[21,2.4,1.2],[27,2.8,1.2],[33,2.4,1.2],[39,2.8,1.2],[45,2.4,1.2],[51,3,1.25],[57,2.6,1.2],[61.4,6,1.2]],tone,'#4f7d4a');
  art+=paint(slab(13,FY,38,4,.03),gravel)+paint(slab(29.6,FY,4.8,48,.03),gravel)+paint(slab(15,26.6,2.2,37.4,.03),gravel)+paint(slab(46.8,26.6,2.2,37.4,.03),gravel)+[25,40.2,62.2].map(y=>paint(slab(8,y,48,2,.03),gravel)).join('');
  // The house: a wing behind, the long front, and steep hipped roofs.
  const roof=(x,w,y,d,z,h,hip)=>form(pitched(flat,x-.4,y+d+.4,w+.8,d+.8,z,h,slate,slate,{hip}));
  const chimney=(x,y,z,h)=>box(x,y,1.3,1,z,h,cream,'#a58a66')+box(x-.15,y-.15,1.6,1.3,z+h-.5,.5,trim);
  art+=panes([shade(50,Y+.5,D-1,8.4,64)],shadow)+box(14,Y,36,D,0,8.4,cream);
  art+=chimney(20,Y+2,11,6.4)+chimney(28,Y+2,12,6)+chimney(36,Y+2,12,6)+chimney(43.4,Y+2,11,6.4)+roof(14,36,Y,D,8.4,7.4,5.2);
  const F=front(FY+.03),R=right(50.03),xs=[15.6,19,22.4,25.8,36.6,40,43.4,46.8];
  art+=panes([...xs.map(x=>patch(F,x-.25,4.9,1.9,2.9)),patch(F,14,4.2,36,.35),patch(F,14,7.9,36,.5)],tone(trim,.96))+panes([patch(R,Y,4.2,D,.35),patch(R,Y,7.9,D,.5)],tone(trim,.68))+panes([...xs.map(x=>patch(F,x,5.1,1.4,2.5)),...xs.map(x=>patch(F,x-.05,.4,1.5,3.2))],dark)+panes([1.6,4.8,8].flatMap(y=>[patch(R,Y+y,5.1,1.4,2.5),patch(R,Y+y,.4,1.5,3.2)]),dark);
  art+=lines(xs.flatMap(x=>[[[x+.7,FY+.06,5.1],[x+.7,FY+.06,7.6]],[[x+.7,FY+.06,.4],[x+.7,FY+.06,3.6]],[[x,FY+.06,6.3],[x+1.4,FY+.06,6.3]]]),tone(trim,.9),.12);
  // Dormers in two rows.
  const dormer=(x,z,s=1)=>{const y=FY+.35-(z-8.4)*.84;return box(x-.8*s,y-1.4,1.6*s,1.5,z,1.7*s,cream)+paint(patch(front(y+.13),x-.45*s,z+.25,.9*s,1.2*s),dark)+form([[[[x-1*s,y+.2,z+1.7*s],[x+1*s,y+.2,z+1.7*s],[x,y+.2,z+2.7*s]],trim,[0,1,0]],[[[x-1*s,y+.2,z+1.7*s],[x,y+.2,z+2.7*s],[x,y-2,z+2.7*s],[x-1*s,y-1.6,z+1.7*s]],slate,[-1,0,1]],[[[x+1*s,y+.2,z+1.7*s],[x,y+.2,z+2.7*s],[x,y-2,z+2.7*s],[x+1*s,y-1.6,z+1.7*s]],slate,[1,0,1]]])};
  art+=[19.7,26.5,37.3,44.1].map(x=>dormer(x,11.2,.72)).join('')+[16.3,23.1,40.7,47.5].map(x=>dormer(x,8.5,.9)).join('');
  // The middle: a tall bay with a balcony, a gable and a pointed roof.
  const b=5.6,bx=cx-b/2;
  art+=box(bx,FY-3,b,4,0,12.2,cream)+form([[[[bx-.3,FY+1.3,12.2],[bx+b+.3,FY+1.3,12.2],[cx,FY-1,19.4]],slate,[0,1,.5]],[[[bx+b+.3,FY+1.3,12.2],[bx+b+.3,FY-3.3,12.2],[cx,FY-1,19.4]],slate,[1,0,.5]],[[[bx-.3,FY-3.3,12.2],[bx-.3,FY+1.3,12.2],[cx,FY-1,19.4]],slate,[-1,0,.5]]])+line([[cx,FY-1,19.3],[cx,FY-1,21]],tone('#4d4f50'),.18);
  const B=front(FY+1.03);
  art+=panes([patch(B,bx,4.2,b,.35),patch(B,bx,8,b,.4),patch(B,bx,11.7,b,.5)],tone(trim,.96))+panes([patch(B,cx-1.1,.3,2.2,3.4),patch(B,cx-1.1,9,2.2,2.3)],dark)+paint(arch(B,cx-1.2,4.9,2.4,2.9),dark)+form([...cube(cx-2.2,FY+1,4.4,1.3,4.3,.35,trim)])+lines([[[cx-2.1,FY+2.2,5.5],[cx+2.1,FY+2.2,5.5]],...Array.from({length:9},(_,i)=>[[cx-2.1+i*.525,FY+2.2,4.6],[cx-2.1+i*.525,FY+2.2,5.5]])],tone('#8d8675',glow?1.4:1),.16);
  // The round stair tower at the left end and the gatehouse roof at the right.
  art+=box(54,10,5,5,0,3.4,cream)+form(pitched(flat,53.7,15.3,5.6,5.6,3.4,4.6,slate,slate,{hip:2.7}))+panes([patch(front(15.03),55.8,.2,1.4,2.3)],dark);
  // The terrace with its balustrade and steps.
  const rail=(x,w)=>form(cube(x,FY+4,w,.5,0,.9,trim));
  art+=rail(13,15.4)+rail(35.6,15.4)+form([0,1,2].flatMap(i=>cube(29,FY+4+i*.7,6,.7,0,.55-i*.17,trim)));
  // Pools with a stone edge.
  const water=(x,y,w,d)=>paint(slab(x-.5,y-.5,w+1,d+1,.05),tone(trim,1.02))+paint(slab(x,y,w,d,.07),pool)+lines([[[x+w*.15,y+d*.6,.09],[x+w*.5,y+d*.6,.09]],[[x+w*.55,y+d*.3,.09],[x+w*.85,y+d*.3,.09]]],tone('#b9d0d6'),.16);
  const sides=[18.6,35.4];
  art+=sides.map(x=>water(x,28.4,10,10.4)+water(x,43.8,10,16.6)).join('');
  // Hedges around the garden, then the round shrubs and the fountain.
  const hedgeRow=(x,y,w,d)=>box(x,y,w,d,0,1.3,hedge,'#5a8049');
  art+=hedgeRow(12.4,24.6,1.2,39)+hedgeRow(17.4,39.6,11.4,.5)+hedgeRow(35.2,39.6,11.4,.5);
  const shrub=(x,y,s=1)=>paint(oval(x+1*s,y-.4*s,1.5*s,1*s,.1,12),shadow)+form([...ring(x,y,[1*s,1*s],0,[1.35*s,1.35*s],1.1*s,'#4a7340',{n:12}),...ring(x,y,[1.35*s,1.35*s],1.1*s,[.95*s,.95*s],2.1*s,'#548049',{n:12}),...ring(x,y,[.95*s,.95*s],2.1*s,[.05,.05],2.6*s,'#5f8d52',{n:12})]);
  const spots=[27,31.6,36.2,43.4,48,52.6,57.2,61].flatMap(y=>[14.4,28.7,35.3,49.6].map(x=>[x,y]));
  const fountain=paint(oval(cx,41.2,3.3,2.5,.06,30),tone(trim,1.02))+form(ring(cx,41.2,[3.2,2.4],0,[3.2,2.4],.8,trim,{n:30}))+paint(oval(cx,41.2,2.8,2,.81,30),pool)+line([[cx,41.2,.8],[cx,41.2,4]],tone('#e6f0ee',glow?1.35:1),.42)+lines([-1,1].map(s=>[[cx,41.2,3.9],[cx+s*.8,41.2,3.2],[cx+s*1.2,41.2,1]]),tone('#e6f0ee',glow?1.35:1),.2);
  const far=inOrder(spots);
  art+=far.filter(([,y])=>y<41).map(([x,y])=>shrub(x,y)).join('')+fountain+far.filter(([,y])=>y>41).map(([x,y])=>shrub(x,y)).join('')+hedgeRow(50.6,24.6,1.2,39);
  // Trees in rows on both sides.
  const row=x=>[26,32,38,44,50,56,62].map(y=>[x,y,1.05]);
  art+=grove([...row(9),...row(4)],tone,'#5a8a4e')+people([[31,22.6,'#a4574a'],[33.4,23.2,'#4f7286'],[31.4,33,'#d9d4c8'],[33,50,'#c79a48'],[32,58.4,'#5f7d63'],[15.9,37,'#8d6a9a']],tone,glow)+grove([...row(55),...row(60)],tone,'#5a8a4e');
  return art+lamps([[52.6,23.4],[11.6,23.4]],tone,glow,3);
 }},
};
return places;
});
