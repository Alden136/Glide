// The places of Westminster.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// The part of a round wall that can be seen, and a cone on top of it.
const drum=(x,y,r,z,h,color,{n=16,from=-.6,to=2.6}={})=>ring(x,y,[r,r],z,[r,r],z+h,color,{n,from,to});
const cone=(x,y,r,z,h,color,n=16)=>ring(x,y,[r,r],z,[.02,.02],z+h,color,{n});
// A name on a wall that faces the front, how near a point is, and a point of the picture.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,solidAt=p=>solid(...p).map(v=>+v.toFixed(2)).join(' ');
return {
 // Butterfly Pavilion: a brick hall, the glass house full of plants, the
 // teal awning and a green sprout by the door.
 butterfly:{lot:[38,28],ground:'#6f9d55',scale:1.35,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),brick='#a9604a',tan='#cbb193',teal='#2f7f8c',dark=glow?'#ffd98a':tone('#40545d');
  // The forecourt, the garden's round walk and its shadows.
  let art=paint([[2,17.6,.02],[24.4,17.6,.02],[24.4,21,.02],[17,23,.02],[15.6,28,.02],[9.4,28,.02],[8.4,23,.02],[2,21.6,.02]],tone('#cdbfa8'))+paint(oval(30.6,21.8,6,4.8,.02,22),tone('#cdbfa8'))+paint(oval(30.6,21.8,4.4,3.4,.03,20),tone('#5f9048'))+panes([[[31.4,3,.03],[34.4,1.8,.03],[34.4,12.6,.03],[31.4,14.6,.03]]],shadow)+grove([[2.4,4.6,.8],[35.6,3.4,.8]],tone);
  // The brick hall on the left and the tan hall behind.
  art+=form(cube(12,2,8,8,0,6,tan,'#a8a299'))+panes(grid(right(20.02),3,1.4,6,3,4,1,.5,1),dark)+form(cube(3.4,6,12.6,11,0,5,brick,'#96938e'))+form([...cube(5,8,2.4,1.8,5,.9,'#a7aaab','#c2c6c6'),...cube(9.4,7.4,1.8,1.6,5,.8,'#a7aaab','#c2c6c6')]);
  art+=lines([1.2,2.4,3.6].map(z=>[[3.5,17.03,z],[15.9,17.03,z]]),tone('#8a4a38'),.09)+line([[3.4,17.04,4.86],[16.03,17.04,4.86],[16.03,6,4.86]],tone('#d9c9ae'),.3);
  // The entrance: four glass doors under a dark sign with the name.
  art+=form(cube(4.8,17,7.4,.5,0,4.3,'#4a5358'))+panes(grid(front(17.54),5.1,.1,6.8,2.4,4,1,.88,1),glow?'#ffe2a0':tone('#8fc3cb'))+onSign('BUTTERFLY',5.35,17.56,3.55,.345,.3,on('#f4f1e2'),.13)+onSign('PAVILION',6.35,17.56,2.82,.27,.22,on('#8fc99a'),.11);
  // The glass house, with plants and butterflies inside.
  const [x0,x1,y0,y1,h,top]=[17.6,31.4,4,14.6,4.6,9.6],mid=(y0+y1)/2,air=glow?'#d3d6a6':tone('#a9d6d2'),pale=glow?'#b9c494':tone('#8ec4c0'),roofy=glow?'#a8b98f':tone('#b9dfdd');
  art+=form(cube(x0-.2,y0-.2,x1-x0+.4,y1-y0+.4,0,.5,'#b7ab98'))+paint(patch(front(y1),x0,.5,x1-x0,h-.5),air)+paint([[x1,y0,.5],[x1,y1,.5],[x1,y1,h],[x1,mid,top],[x1,y0,h]],pale);
  const leaf=(list,put,color)=>panes(list.map(([a,z,r])=>Array.from({length:9},(_,i)=>put(a+r*Math.cos(i*.7),z+r*.85*Math.sin(i*.7)))),color),fern=glow?1.5:1.05;
  art+=leaf([[18.9,1.5,1],[21,2,1.3],[23.6,1.4,1],[25.8,2.1,1.35],[28.4,1.5,1.05],[30.3,1.7,.95]],front(y1+.01),tone('#4d8a52',fern))+leaf([[19.9,1.1,.7],[22.4,1.2,.8],[24.8,1.1,.7],[27.2,1.3,.8],[29.5,1,.6]],front(y1+.02),tone('#6fa65e',fern))+leaf([[6,1.7,1.1],[8.4,2.4,1.5],[11,2.2,1.4],[13.3,1.6,1]],right(x1+.01),tone('#457c4c',fern))+leaf([[7.2,1.2,.7],[9.8,1.3,.8],[12.2,1.1,.7]],right(x1+.02),tone('#5f9553',fern));
  const slope=(x,t)=>[x,y1+(mid-y1)*t,h+(top-h)*t];
  art+=paint([slope(x0,0),slope(x1,0),slope(x1,1),slope(x0,1)],roofy)+paint([slope(x0+1.2,.12),slope(x0+4.4,.12),slope(x0+6.6,.9),slope(x0+3.4,.9)],glow?'#c0ceaa':tone('#d6efed'));
  const ribs=Array.from({length:8},(_,i)=>x0+(x1-x0)*i/7);
  art+=lines([...ribs.map(x=>[[x,y1+.02,.5],[x,y1+.02,h],slope(x,1)]),...[.33,.66].map(t=>[slope(x0,t),slope(x1,t)]),[[x0,y1+.02,2.6],[x1+.02,y1+.02,2.6],[x1+.02,y0,2.6]],...[6.1,8,11.2,12.9].map(y=>[[x1+.02,y,.5],[x1+.02,y,h+(top-h)*(1-Math.abs(y-mid)/(y1-mid))]])],tone('#f1f3ee',glow?1.2:1),.15)+lines([[slope(x0,0),slope(x1,0),[x1,y0,h]],[slope(x0,1),slope(x1,1)],[slope(x1,0),slope(x1,1),[x1,y0,h]]],tone('#e4e8e3',glow?1.2:1),.34);
  // Butterflies: two pairs of wings with dark edges, a body and feelers.
  const wing=[[[0,.1],[.5,.95],[1.35,1.3],[1.5,.8],[1.1,.15],[.3,-.1]],[[0,-.05],[.35,-.12],[1,-.15],[1.12,-.7],[.7,-1.05],[.25,-.7]]],turn=([u,v],a)=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)];
  const flutter=(x,y,z,s,color,{lean=0,fold=1,spot='#f4ead2',edge='#2c2622'}={})=>{const at=flatly(x,y,z,s),put=p=>at(turn(p,lean)),both=(list,k=1)=>[1,-fold].flatMap(m=>list.map((w,i)=>w.map(([u,v])=>{const [a,b]=i?[.62,-.5]:[.85,.6];return put([(a+(u-a)*k)*m,b+(v-b)*k])})));
   return panes(both(wing),tone(edge,glow?1.25:1))+panes(both(wing,.74),on(color,1))+(s>.9?lines([1,-fold].flatMap(m=>[[[.12*m,.12],[1.1*m,.95]],[[.12*m,.05],[1.18*m,.5]],[[.1*m,-.1],[.75*m,-.75]]].map(l=>l.map(put))),tone(edge,glow?1.25:1),+(.09*s).toFixed(2))+lines([1,-fold].flatMap(m=>[[1.28,1.08],[1.36,.72],[.98,-.62],[.7,-.9]].map(([u,v])=>[put([u*m,v]),put([u*m+.01,v])])),on(spot,1),+(.15*s).toFixed(2)):'')+line([[0,.42],[0,-.62]].map(put),tone('#2c2622',glow?1.4:1),+(.2*s).toFixed(2))+lines([[[0,.4],[.22,.86]],[[0,.4],[-.22,.86]]].map(l=>l.map(put)),tone('#2c2622',glow?1.4:1),+Math.max(.08,.06*s).toFixed(2))};
  // The teal awning over the terrace and its timber fence.
  art+=panes([[[17.2,15.4,.03],[25.6,15.4,.03],[25.6,19.2,.03],[17.2,19.2,.03]]],shadow)+form(cube(16.8,15.2,8,3.6,0,2.6,teal,teal))+panes(Array.from({length:5},(_,i)=>arch(front(18.84),17.1+i*1.56,.5,1.2,1.7)),glow?'#ffe2a0':tone('#b7d2d3'))+form([[[[16.6,19,2.5],[25,19,2.5],[25,15,4.1],[16.6,15,4.1]],'#3a93a0',[0,1,1]],[[[25,19,2.5],[25,15,2.5],[25,15,4.1]],teal,[1,0,0]]])+lines([18.3,20.1,21.9,23.6].map(x=>[[x,19,2.53],[x,15,4.13]]),tone('#2a7480'),.12)+form(cube(16.6,19.9,8.6,.3,0,1,'#b9824c'))+lines(Array.from({length:9},(_,i)=>[[17.1+i*.98,20.24,.1],[17.1+i*.98,20.24,.9]]),tone('#8d5f34'),.1);
  // The sprout: a stem that bends over the door, with leaves in pairs.
  const stem=[[3.6,20.4,0],[3.5,20.4,1.6],[3.3,20.4,3.4],[2.7,20.4,5.2],[1.8,20.4,6.8],[.6,20.4,8]],blade=(p,q,wide)=>{const [ax,ay,az]=p,[bx,,bz]=q,dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),k=(t,o)=>[ax+dx*t-dz/l*o,ay,az+dz*t+dx/l*o];return [[k(0,0),k(.3,wide),k(.65,wide*.85),k(1,0),k(.65,-wide*.7),k(.3,-wide*.75)],[k(.05,0),k(.95,0)]]};
  const blades=[[stem[2],[7.4,20.4,3.9],.62],[stem[3],[5.9,20.4,6.6],.55],[stem[4],[4.3,20.4,8.6],.46],[stem[5],[2.6,20.4,9.8],.36],[stem[4],[.1,20.4,5.9],.3],[stem[5],[-.9,20.4,7.7],.26]].map(b=>blade(...b));
  art+=panes([oval(5.4,19.8,3,.7,.03,12)],shadow)+form(ring(3.6,20.4,[.75,.75],0,[1,1],1,'#a8553c',{n:10}).concat([disc(3.6,20.4,1,1,1,'#5b4a38',10)]))+line(stem,tone('#4c8f4a'),.5)+panes(blades.map(b=>b[0]),tone('#5fae5e',glow?1.25:1))+lines(blades.map(b=>b[1]),tone('#cfe6b0'),.13);
  // The great spider by the door, with eight bent legs.
  const sx=13.4,sy=20.2,legs=[-1,1].flatMap(m=>[-1.05,-.4,.3,1].map(k=>[[sx+k*.45,sy+m*.2,.95],[sx+k*1.15,sy+m*.95,1.65],[sx+k*1.6,sy+m*1.5,0]]));
  art+=panes([oval(sx+.4,sy-.1,2.1,1.2,.03,12)],shadow)+lines(legs.slice(0,4),tone('#5b4334',glow?1.3:1),.3)+paint(Array.from({length:12},(_,i)=>flatly(sx-.95,sy,1.15,.82)([Math.cos(i*.524),Math.sin(i*.524)*.85])),tone('#6b4a38',glow?1.3:1))+paint(Array.from({length:10},(_,i)=>flatly(sx+.35,sy,1.05,.55)([Math.cos(i*.628),Math.sin(i*.628)*.85])),tone('#8a5d40',glow?1.3:1))+lines(legs.slice(4),tone('#7a5540',glow?1.3:1),.32)+lines(legs.slice(4).map(l=>[l[1],[l[1][0]+.01,l[1][1],l[1][2]]]),tone('#c98a4c',glow?1.3:1),.4);
  // Beds of flowers around the lawn, and a great monarch on its post.
  const beds=Array.from({length:22},(_,i)=>{const a=i*Math.PI/11;return [30.6+5.2*Math.cos(a),21.8+4.1*Math.sin(a)]}),blooms=['#d9a13f','#b85c6e','#8f7bb5','#d3cdb8'];
  art+=lines(beds.map(([x,y])=>[[x-.3,y,.25],[x+.3,y,.25]]),tone('#4a7d42'),.75)+blooms.map((c,k)=>lines(beds.filter((_,i)=>i%4===k).flatMap(([x,y])=>[[x-.25,y+.1,.55],[x+.2,y-.15,.6]].map(p=>[p,[p[0]+.01,p[1],p[2]]])),tone(c,glow?1.25:1.02),.42)).join('');
  art+=grove([[26.6,17.4,.6],[36.2,16.6,.65]],tone)+panes([oval(31.8,21.2,2.6,.9,.04,14)],shadow)+form(cube(30,21.2,1.2,1.2,0,.6,'#b7ab98'))+line([[30.6,21.8,.5],[30.6,21.8,4.4]],tone('#59676c'),.32)+flutter(30.6,21.8,6.3,2.75,'#d8803a',{lean:-.14});
  // Others fly over the glass house.
  art+=flutter(22.4,12.4,10.4,.95,'#5b8fc0',{lean:.5,fold:.75})+flutter(28,12.6,9.6,.85,'#d9b04a',{lean:-.55,fold:.7})+flutter(34.4,25,3,.72,'#8f7bb5',{lean:.4,fold:.75})+flutter(26.4,24.4,3.4,.7,'#5b8fc0',{lean:-.4,fold:.8});
  return art+grove([[3,25.6,.8],[20.2,25.8,.75],[23.4,23.6,.55]],tone)}},
 // Water World: the wave pool, twisting slides from a high tower, the racing
 // lanes and the river around its island.
 waterworld:{lot:[45,34],ground:'#c3b59b',scale:1.4,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),pool=glow?'#3f9fb3':tone('#4aa3b8'),deep=glow?'#2f86a0':tone('#357f9c'),foam=glow?'#dff3f2':tone('#eef7f6'),steel='#9aa9ae';
  // Lawns, walks and the shadows of the towers.
  let art=form([[[[0,0,.02],[45,0,.02],[45,5.4,.02],[38,6,.02],[27,5,.02],[20,2.6,.02],[0,3,.02]],'#7aa257',up],[[[0,3,.02],[3.6,3,.02],[3.4,19,.02],[0,19.6,.02]],'#7aa257',up],[[[16,17.4,.02],[20.6,16.6,.02],[25.4,18.6,.02],[23.4,20,.02],[17,19,.02]],'#7aa257',up],[[[38,6,.02],[45,5.4,.02],[45,20,.02],[39.4,19.4,.02]],'#7aa257',up]])+panes([[[11.6,4,.03],[17,2.6,.03],[17,7,.03],[11.6,9,.03]],[[37,7,.03],[41.4,5.6,.03],[41.4,16,.03],[37,20,.03]]],shadow);
  art+=grove([[2,1.8,.8],[1.8,20.4,.8],[21.6,1.6,.85],[42.8,2.4,.9]],tone);
  // The splash pools, with a pale rim.
  const basin=(x,y,rx,ry)=>paint(oval(x,y,rx+.35,ry+.35,.03,20),tone('#e2dccb'))+paint(oval(x,y,rx,ry,.04,20),pool)+lines([oval(x-.3,y,rx*.55,ry*.5,.05,14)],foam,.1);
  art+=basin(23.4,14.4,2.7,1.8)+basin(13.4,17.2,2.7,1.6);
  // A slide is cut into short pieces, and the nearest piece is drawn last.
  const pieces=[],cut=(points,fill,wide)=>'<path fill="none" stroke="'+fill+'" stroke-width="'+wide+'" stroke-linejoin="round" d="M'+points.map(p=>solidAt(p)).join('L')+'"/>';
  const trim=list=>{const a=list.at(-2),b=list.at(-1),d=Math.hypot(...b.map((v,k)=>v-a[k]))||1;return [...list.slice(0,-1),b.map((v,k)=>v-(v-a[k])*Math.min(.5,.16/d))]};
  const slide=(points,color,{wide=1.5,legs=3,tube=false}={})=>{for(let i=0;i<points.length-1;i+=4){
   const run=points.slice(Math.max(0,i-1),i+5),part=i?[run[0].map((v,k)=>v+(run[1][k]-v)*.72),...run.slice(1)]:run,mid=points[Math.min(points.length-1,i+2)],lift=(z,list=part)=>list.map(p=>[p[0],p[1],p[2]+z]);
   pieces.push([near(mid),(i/4%legs===0&&mid[2]>1.6&&!points.some(p=>p[2]<mid[2]-2&&Math.hypot(p[0]-mid[0],p[1]-mid[1])<1.6)?line([[mid[0],mid[1],0],mid],tone(steel,.82),.3):'')+cut(lift(-.12,trim(run.slice(i?1:0))),tone(color,.6*(glow?1.35:1)),wide)+cut(lift(.08),tone(color,glow?1.35:1),wide*.94)+(tube?cut(lift(.4),tone(color,glow?1.7:1.22),wide*.3):cut(lift(.12),glow?'#a9dfe4':tone('#a4d6dc'),wide*.5))]);
  }};
  // Turns around a middle, on the way down.
  const curl=(cx,cy,r,from,turns,z0,z1,n)=>Array.from({length:n+1},(_,i)=>{const a=from+turns*2*Math.PI*i/n;return [cx+r*Math.cos(a),cy+r*.92*Math.sin(a),z0+(z1-z0)*i/n]});
  const bend=(p,c,q,n=5)=>Array.from({length:n},(_,i)=>{const t=(i+1)/n;return p.map((v,k)=>v*(1-t)**2+2*c[k]*t*(1-t)+q[k]*t*t)});
  const down=(start,center,r,from,turns,z,end,color,more)=>{const spin=curl(...center,r,from,turns,...z,Math.round(Math.abs(turns)*16)),a=spin[0],b=spin.at(-1),c=spin.at(-2);slide([start,...bend(start,[(start[0]+a[0])/2,(start[1]+a[1])/2+.4,start[2]],a,3),...spin.slice(1),...bend(b,b.map((v,k)=>v+(b[k]-c[k])*1.6),end)],color,more)};
  down([10.6,7,11.2],[17.2,8.2],3.5,Math.PI*1.2,2.4,[10.6,2.1],[22.4,14,.35],'#d6a243');
  down([8,8,11.2],[7.4,13],3.2,-Math.PI*.5,-2.5,[10.4,1.7],[12.4,16.6,.35],'#3f8f9b',{tube:true});
  // The coaster along the back runs over five hills into its own pool.
  const hills=Array.from({length:49},(_,i)=>{const t=i/48;return [14.6+25.4*t,2.5,9.6-6.8*t+.9*(1-Math.cos(t*10*Math.PI))]}),turn=bend(hills.at(-1),[43.4,2.5,2.4],[43.4,6.6,2.1],7);
  slide([[10.6,5.2,11.2],...bend([10.6,5.2,11.2],[12,2.7,10.8],hills[0],5),...hills.slice(1),...turn,...bend(turn.at(-1),[43.4,11,1.6],[42.3,15.4,.35],8)],'#c0604b',{legs:2});
  art+=basin(42.2,16.4,1.6,1.9);
  // The high tower: posts, stairs, decks and a bright roof.
  const tower=(x,y,w,d,h,color)=>{const c=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],levels=[h/3,h*2/3,h];
   return lines([c[0]].map(([a,b])=>[[a,b,0],[a,b,h+2.2]]),tone(steel,.7),.32)+levels.map(z=>lines([[[x+.3,y+d-.4,z-h/3+.1],[x+w-.3,y+d*.55,z-h/6]],[[x+w-.3,y+d*.55,z-h/6],[x+.3,y+.5,z]]],tone('#7d8b90'),.5)+form(cube(x-.15,y-.15,w+.3,d+.3,z-.22,.22,'#8a979c','#b3bdc0'))).join('')+lines([...c.slice(1).map(([a,b])=>[[a,b,0],[a,b,h+2.2]]),...levels.flatMap(z=>[[[x,y+d,z-h/3],[x+w,y+d,z]],[[x+w,y+d,z-h/3],[x+w,y,z]]])],tone(steel,.95),.24)+lines([.5,1].map(k=>[[x,y+d,h+k],[x+w,y+d,h+k],[x+w,y,h+k]]),tone('#e2e7e6'),.14)+
    form([[[[x-.6,y+d+.6,h+2.2],[x+w+.6,y+d+.6,h+2.2],[x+w/2,y+d/2,h+4]],color,[0,1,.5]],[[[x+w+.6,y+d+.6,h+2.2],[x+w+.6,y-.6,h+2.2],[x+w/2,y+d/2,h+4]],color,[1,0,.5]],[[[x-.6,y-.6,h+2.2],[x-.6,y+d+.6,h+2.2],[x+w/2,y+d/2,h+4]],color,[-1,0,.5]]])+(glow?lines([[[x-.6,y+d+.62,h+2.15],[x+w+.6,y+d+.62,h+2.15],[x+w+.62,y-.6,h+2.15]]],'#ffe6a4',.22):'')};
  pieces.push([near([9.2,6.6,5]),tower(7.4,4.6,3.8,3.6,11,'#4d79ad')]);
  // Six lanes side by side drop from their own deck in three steps.
  const fall=[[8.6,10.4],[9.7,10.2],[11.9,7.2],[13.2,6.7],[15.4,3.7],[16.7,3.3],[19,.75],[22.4,.35]],lx=28.4,lw=1.3,lanes=6,end=lx+lw*lanes,fade=['#4d79ad','#d8d5c8'];
  let race=tower(29.6,5.2,5.4,3.2,10.4,'#c0604b')+lines(fall.slice(1,6).flatMap(([y,z])=>[[[lx+.2,y,0],[lx+.2,y,z]]]),tone(steel,.7),.26);
  race+=lines(fall.slice(1,6).flatMap(([y,z],i)=>[[[end-.1,y,0],[end-.1,y,z]],...(i<4?[[[end-.1,y,z],[end-.1,fall[i+2][0],0]],[[end-.1,y,0],[end-.1,fall[i+2][0],fall[i+2][1]]]]:[])]),tone(steel,.9),.2);
  race+=form(fall.slice(1).flatMap(([y,z],i)=>{const [a,b]=fall[i];return Array.from({length:lanes},(_,k)=>[[[lx+k*lw,a,b],[lx+k*lw+lw,a,b],[lx+k*lw+lw,y,z],[lx+k*lw,y,z]],fade[k%2],[0,1,1]])}))+panes([[...fall.map(([y,z])=>[end,y,z+.35]),...fall.slice().reverse().map(([y,z])=>[end,y,z-.35])]],tone('#3c618f'));
  race+=lines(Array.from({length:lanes+1},(_,k)=>fall.map(([y,z])=>[lx+k*lw,y,z+.25])),tone('#f0f1ec'),.2)+lines([[1,.35],[3,.6],[4,.2]].map(([k,t])=>{const i=k===1?2:k===3?4:1,[a,b]=fall[i],[c,d]=fall[i+1],p=s=>[lx+k*lw+lw/2,a+(c-a)*s,b+(d-b)*s+.25];return [p(t),p(t+.35)]}),tone('#d6a243'),.62);
  race=paint([[lx-.4,19.4,.03],[end+.4,19.4,.03],[end+.4,23,.03],[lx-.4,23,.03]],tone('#e2dccb'))+paint([[lx,19.4,.04],[end,19.4,.04],[end,22.6,.04],[lx,22.6,.04]],pool)+race;
  pieces.push([near([32.4,16,3.5]),race]);
  art+=pieces.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('');
  // The wave pool opens like a fan from its deep end.
  const fan=(r,n=12)=>Array.from({length:n+1},(_,i)=>{const a=.43-.86*i/n;return [-2.6+r*Math.cos(a),25.6+r*.78*Math.sin(a),.05]}),edge=(r0,r1)=>[...fan(r1),...fan(r0).reverse()];
  art+=paint(edge(7,25.2),tone('#e2dccb'))+[[7.6,24.2,glow?'#7fcfd6':tone('#8dccd4')],[7.6,20.4,glow?'#5cb8c8':tone('#66b6c6')],[7.6,16.6,pool],[7.6,12.4,deep]].map(([a,b,c])=>paint(edge(a,b),c)).join('')+lines([22.6,19.2,15.4,11.6].map(r=>fan(r).slice(1,-1)),foam,.34)+lines([21,17.4,13.4].map((r,i)=>fan(r).slice(3-i,9)),foam,.13);
  art+=form(prism([...fan(6.2,4),...fan(7.5,4).reverse()].map(p=>p.slice(0,2)),0,2.4,'#5b7f9e','#7f9db5'))+panes([.2,.5,.8].map(t=>{const [a,b]=[fan(7.52,20)[Math.round(t*20)-1],fan(7.52,20)[Math.round(t*20)+1]];return [[a[0],a[1],.3],[b[0],b[1],.3],[b[0],b[1],1.5],[a[0],a[1],1.5]]}),tone('#2b4a5e'));
  // The river with rings on it, and an island of trees.
  const rx=34,ry=28.3,ringAt=a=>[rx+7.2*Math.cos(a),ry+3.75*Math.sin(a)];
  art+=paint(oval(rx,ry,8.8,5.1,.03,30),tone('#e2dccb'))+paint(oval(rx,ry,8.3,4.7,.04,30),pool)+paint(oval(rx,ry,6.1,2.8,.05,26),tone('#e2dccb'))+paint(oval(rx,ry,5.7,2.45,.06,26),tone('#7aa257'))+lines([[-.9,-.4],[.7,1.2],[2.3,2.8],[4,4.5]].map(([a,b])=>Array.from({length:6},(_,i)=>[...ringAt(a+(b-a)*i/5),.07])),foam,.12);
  // An umbrella and a swimmer's ring.
  const shade=(x,y,c,s=1)=>panes([oval(x+.5,y-.2,1.1*s,.8*s,.05,10)],shadow)+line([[x,y,0],[x,y,2.2*s]],tone('#e9e6da'),.18)+form(cone(x,y,1.35*s,2*s,.85*s,i=>i%2?'#ece6d6':c,8)),float=(a,c)=>{const [x,y]=ringAt(a);return panes([oval(x,y,.72,.6,.12,10)],on(c,1.02))+panes([oval(x,y,.32,.26,.13,8)],tone('#e8c4a0',glow?1.3:1))};
  art+=grove([[31,27.7,.7],[37,27.9,.75]],tone)+shade(33.8,28.7,'#c0604b')+[[-.6,'#d6a243'],[.35,'#c0604b'],[1.05,'#e3ddcd'],[1.75,'#d6a243'],[2.6,'#7d6aa5'],[3.6,'#c0604b'],[4.6,'#e3ddcd']].map(q=>float(...q)).join('');
  art+=shade(18.2,15.2,'#d6a243')+shade(18.6,17.8,'#7d6aa5');
  art+=[[23.9,20.2,'#c0604b'],[24.5,22.8,'#4d79ad'],[24.7,25.4,'#d6a243'],[24.4,28,'#3f8f9b']].map(q=>shade(...q,.92)).join('');
  // The gate with the name, on the way in.
  art+=lines([[[4.6,33,0],[4.6,33,4.6]],[[12.8,33,0],[12.8,33,4.6]]],tone('#d9d4c4'),.5)+form(cube(4,32.7,9.4,.5,2.9,2.3,'#315f86'))+onSign('WATER WORLD',5,33.24,3.45,.46,.58,on('#f4f1e2'),.21)+lines([[[4,33.24,2.95],...Array.from({length:18},(_,i)=>[4.2+i*.53,33.24,3+.12*Math.sin(i*1.5)]),[13.4,33.24,2.95]]],on('#8fd0d8'),.16);
  return art+grove([[43.2,24,.8]],tone)}},
 // The Westminster Promenade: lamp columns around the plaza, the lake with its
 // fountain, the ice rinks, a cinema and the tall hotel.
 promenade:{lot:[45,34],ground:'#7ca05c',scale:1.4,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#40515a'),pave='#c09a86',gray='#6f7c86',tan='#cdb391';
  let art=paint([[0,24.4,.02],[13,23.4,.02],[14,20.6,.02],[33,19.4,.02],[45,17.4,.02],[45,34,.02],[0,34,.02]],tone(pave))+paint([[0,9.4,.02],[16.6,10.6,.02],[20,8.4,.02],[26,9,.02],[27,13,.02],[34,14,.02],[34.6,20,.02],[31,20,.02],[30.4,15.2,.02],[24.4,11,.02],[17,12.6,.02],[7,12.2,.02],[3.6,17,.02],[4,24.6,.02],[0,24.6,.02]],tone(pave));
  art+=panes([[[33.6,3,.03],[42,.3,.03],[43.6,.3,.03],[43.6,4,.03],[33.6,9,.03]],[[17,1.6,.03],[19,1,.03],[19,8,.03],[17,9.4,.03]]],shadow)+grove([[21.4,2.2,.85],[25,4,.75]],tone);
  // Two ice rinks under long blue-green roofs.
  const hall=(x,y,w,d,h,rise,wall,roof)=>form(cube(x,y,w,d,0,h,wall))+form(pitched(flat,x-.4,y+d+.5,w+.8,d+1,h,rise,roof,wall))+lines(Array.from({length:Math.round(w/1.3)},(_,i)=>{const a=x+.6+i*1.3;return [[a,y+d+.5,h+.03],[a,y+d/2,h+rise+.03]]}),tone('#3f7f88'),.09);
  art+=hall(2,1.6,14.6,7,4.8,2.2,tan,'#5b9ba4')+panes([1.4,3.9,6.4,8.9,11.4].map(a=>patch(front(8.64),2+a,2.6,1.6,.9)),dark)+form(cube(3.4,8.6,8.6,2.2,0,2.6,'#b8987a','#5b9ba4'))+panes(grid(front(10.84),3.6,.1,8.2,1.9,6,1,.84,1),dark)+form(cube(4.4,10.8,6.4,.3,2.3,1.2,'#2f6f7a'))+onSign('ICE CENTRE',4.8,11.14,2.62,.38,.3,on('#eef4f2'),.15);
  // The hotel: a tall tower with a broad gable on wooden braces.
  const hx=27.4,hy=3.4,hw=6.2,hd=8.4,hh=19.4;
  art+=form(cube(32,2.6,9.6,9.6,0,4.6,'#b08a66','#8d8f8e'))+panes(grid(front(12.24),33.9,.4,7.4,3,5,1,.8,1),dark)+panes(grid(right(41.64),3,.6,8.6,2.8,5,1,.7,1),dark)+form(cube(35.4,5,3,2.6,4.6,.8,'#a7aaab','#c2c6c6'));
  art+=form(cube(hx,hy,hw,hd,0,5.4,'#8d5f45'))+form(cube(hx,hy,hw,hd,5.4,hh-5.4,'#c5a473'))+form(cube(hx+1.7,hy+hd,2.8,.5,0,hh+.6,'#a9714c'));
  art+=panes(grid(front(hy+hd+.03),hx+.2,1.6,1.4,hh-2,1,12,.62,.56),dark)+panes(grid(front(hy+hd+.03),hx+4.6,1.6,1.4,hh-2,1,12,.62,.56),dark)+panes(grid(front(hy+hd+.53),hx+1.9,1.6,2.4,hh-1.6,2,12,.66,.56),dark)+panes([...grid(right(hx+hw+.03),hy+.4,5.8,hd-.8,hh-6.4,6,9,.5,.56),...grid(right(hx+hw+.03),hy+.4,1.4,hd-.8,3.6,6,2,.5,.62)],dark)+lines([[[hx,hy+hd+.04,5.4],[hx+1.7,hy+hd+.04,5.4]],[[hx+4.5,hy+hd+.04,5.4],[hx+hw,hy+hd+.04,5.4],[hx+hw+.04,hy,5.4]]],tone('#e2d3b4'),.24);
  art+=form(pitched(flat,hx-1,hy+hd+1.5,hw+2,hd+2.4,hh,3,'#77838a','#c5a473',{across:true}))+form(cube(hx+2.2,hy+3,1.8,2.6,hh+2.2,1.7,'#8d5f45','#5f6b71'))+lines([[[hx-1,hy+hd+1.55,hh],[hx+hw/2,hy+hd+1.55,hh+3],[hx+hw+1,hy+hd+1.55,hh]],[[hx+hw+1,hy+hd+1.5,hh],[hx+hw+1,hy-.9,hh]]],tone('#5d4433'),.36)+lines([[[hx+.1,hy+hd+.1,hh-2.4],[hx-.6,hy+hd+1.4,hh]],[[hx+hw-.1,hy+hd+.1,hh-2.4],[hx+hw+.6,hy+hd+1.4,hh]],...[0,1,2,3].map(i=>[[hx+hw+.05,hy+.6+i*2.4,hh-1.9],[hx+hw+.95,hy+.6+i*2.4,hh-.05]])],tone('#5d4433'),.24);
  art+=panes([patch(front(hy+hd+.56),hx+1.75,hh-1.3,2.7,.9)],tone('#7d5238'))+onSign('WESTIN',hx+1.92,hy+hd+.6,hh-1.12,.28,.27,on('#f1e9d6'),.13)+form(cube(hx-.2,hy+hd+.5,6.4,2.2,2.7,.35,'#6f5745','#77838a'))+lines([[[hx,hy+hd+2.6,0],[hx,hy+hd+2.6,2.7]],[[hx+6,hy+hd+2.6,0],[hx+6,hy+hd+2.6,2.7]]],tone('#5d4433'),.3);
  // The lake, a line of rocks across it and the fountain.
  const shore=[[5.6,14.4],[8,12.8],[13,13],[17.4,13.2],[21,11.8],[25.2,12.4],[29.6,15.6],[30.4,19.4],[27.6,21.4],[22,21],[17,21.4],[13.6,22.8],[8.4,22.4],[5.4,19.2]],lake=(k,z)=>shore.map(([x,y])=>[17.8+(x-17.8)*k,17.2+(y-17.2)*k,z]);
  art+=paint(lake(1.05,.03),tone('#d7c9b1'))+paint(lake(1,.04),glow?'#2b6b7d':tone('#3b7f90'))+paint(lake(.72,.05),glow?'#2f7488':tone('#347487'))+lines([[[8.4,18.2,.06],[11.6,18.6,.06]],[[21.4,14.6,.06],[25,15,.06]],[[13.4,20.4,.06],[16,20.2,.06]],[[24.4,18.8,.06],[27.4,18.6,.06]]],tone('#9ccbd1',glow?1.3:1),.13);
  art+=panes([[8.6,13.4],[9.5,14.1],[10.3,14.9],[10.8,15.8],[11,16.8],[10.8,17.8],[10.2,18.7]].map(([x,y])=>oval(x-1.6,y,.62,.45,.07,7)),tone('#a89a86'));
  const jet=(x,y,h)=>panes([oval(x,y,2,1.4,.06,16)],tone('#8fc4cc',glow?1.3:1))+panes([[[x-.85,y,.1],[x-.5,y,h*.55],[x-.16,y,h],[x+.16,y,h],[x+.5,y,h*.55],[x+.85,y,.1]]],glow?'#dff4f4':tone('#e3f1f1'))+lines([[-.95,.5],[-.5,.8],[.5,.8],[.95,.5]].map(([a,k])=>[[x+a*.2,y,h*.9*k],[x+a*.75,y,h*k*.8],[x+a*1.35,y,.12]]),glow?'#f4fbfb':tone('#f3f9f9'),.16);
  art+=jet(19.4,17,4.6);
  art+=grove([[2.2,20,.8]],tone);
  // A restaurant by the water under a gray hipped roof with a lantern.
  art+=panes([[[11.4,23,.03],[13.6,22.4,.03],[13.6,28,.03],[11.4,29.6,.03]]],shadow)+form(cube(3,23,8.4,6.4,0,2.8,'#b48d6b'))+panes(grid(front(29.44),3.5,.4,7.4,2,5,1,.76,1),dark)+panes(grid(right(11.44),23.5,.4,5.4,2,4,1,.74,1),dark)+form(pitched(flat,2,30.4,10.4,8.4,2.8,2.6,gray,gray,{hip:4}))+lines([3.4,5,6.6,8.2,9.8].map(x=>{const t=Math.min(1,Math.min(x-2,12.4-x)/4);return [[x,30.4,2.85],[x,30.4-4.2*t,2.85+2.6*t]]}),tone('#55616a'),.1)+form(cube(6.4,25.4,1.6,1.6,4.9,1.1,'#b48d6b'))+panes([patch(front(27.03),6.6,5.2,1.2,.6)],dark)+form([[[[6,27.4,6],[8.4,27.4,6],[7.2,26.2,7.1]],gray,[0,1,1]],[[[8.4,27.4,6],[8.4,25,6],[7.2,26.2,7.1]],gray,[1,0,1]]]);
  // The cinema with its curved front and bright boards.
  const cx=36,cy=15.4,bow=Array.from({length:9},(_,i)=>{const t=i/8;return [cx+7*t,24.4+1.7*Math.sin(t*Math.PI)]});
  art+=form(cube(cx,cy,7,9,0,6.4,'#8d5a48','#8f8b86'))+form(cube(cx+1.4,cy+1.4,3.4,2.6,6.4,.9,'#a7aaab','#c2c6c6'))+panes(grid(right(cx+7.03),cy+.6,1,7.6,4.4,4,1,.62,1),tone('#a9705a'))+form(prism([[cx,24.3],...bow.slice(1,-1),[cx+7,24.3]],0,4.6,'#7a4a3b','#a7a19a'))+panes(bow.slice(1).map((q,i)=>{const p=bow[i],g=(t,z)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+.03,z];return [g(.08,.1),g(.92,.1),g(.92,2.4),g(.08,2.4)]}),dark)+lines([bow.map(([x,y])=>[x,y+.05,2.7])],glow?'#ffe2a0':tone('#d6a243'),.34);
  art+=form(cube(cx+1,24.2,5,.4,4.9,1.7,'#2c4a63'))+onSign('CINEMA',cx+1.45,24.64,5.4,.47,.42,on('#f4f1e2'),.2)+panes([.4,1.5,4.6,5.7].map(a=>patch(front(24.43),cx+a,3.1,.01,.01)),dark);
  // The plaza: a compass in the paving and six tall lamps with red caps.
  const px=24.4,py=27.4,sector=(a,r,z)=>[[px,py,z],...[0,1,2].map(i=>[px+r*Math.cos(a+i*Math.PI/8),py+r*.78*Math.sin(a+i*Math.PI/8),z])];
  art+=panes([0,2,4,6].map(i=>sector(i*Math.PI/4,6.2,.03)),tone('#a9826f'))+lines([oval(px,py,6.2,4.84,.04,26)],tone('#dcc7b4'),.22)+panes([oval(px,py,2.5,1.95,.05,20)],tone('#5f8fae'))+panes([0,2,4,6].map(i=>sector(i*Math.PI/4,2.5,.06)),tone('#d9b45e'))+panes([oval(px,py,.8,.62,.07,12)],tone('#a65a4c'));
  const column=(x,y)=>form(cube(x-.55,y-.55,1.1,1.1,0,1.1,'#8a6a58'))+form(cube(x-.36,y-.36,.72,.72,1.1,4.3,glow?'!#ffd88a':'#e2c391'))+lines([1.6,2.7,3.8,4.9].map(z=>[[x-.38,y+.38,z],[x+.38,y+.38,z],[x+.38,y-.38,z]]),tone('#6b3d33'),.13)+lines([[-.38,.38],[.38,.38],[.38,-.38]].map(([a,b])=>[[x+a,y+b,1.1],[x+a,y+b,5.4]]),tone('#6b3d33'),.12)+form([...cube(x-.36,y-.36,.72,.72,5.4,.3,'#6b3d33'),...ring(x,y,[.95,.95],5.7,[.1,.1],6.4,'#b5503f',{n:8})]);
  const posts=[[18,24.6],[24.4,22.9],[30.6,24.4],[31.6,29],[26.2,32],[17.6,30.6]].sort((a,b)=>near(a)-near(b));
  art+=lines([[[20.4,22.9,.55],[22,22.9,.55]],[[33.4,25.4,.55],[35,25.4,.55]]],tone('#7a5a3c'),.4);
  art+=panes(posts.map(([x,y])=>[[x+.5,y-.4,.05],[x+2.6,y-1.3,.05],[x+2.6,y-.6,.05],[x+.5,y+.5,.05]]),shadow)+posts.map(p=>column(...p)).join('');
  art+=[[36.4,29.2,'#b5503f'],[39.6,31.2,'#5f8fae']].map(([x,y,c])=>panes([oval(x+.5,y-.2,1.1,.8,.05,10)],shadow)+panes([oval(x,y,.75,.6,.9,10)],tone('#8a6a58'))+line([[x,y,0],[x,y,2.3]],tone('#e9e6da'),.18)+form(cone(x,y,1.4,2.1,.85,i=>i%2?'#ece6d6':c,8))).join('');
  return art+grove([[13.2,31.8,.75],[34.6,31.4,.75],[43.3,29.4,.8]],tone)}},
 // The Orchard Town Center: shops around a town square, with rows of apple trees.
 orchard:{lot:[44,33],ground:'#b7a48f',scale:1.4,draw({form,tone,glow,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass;
  // The street in front, the square's lawns and their paths.
  let art=form([[[[0,25.4,.02],[44,25.4,.02],[44,31.2,.02],[0,31.2,.02]],'#565f63',up],[[[0,31.2,.02],[44,31.2,.02],[44,33,.02],[0,33,.02]],'#7ba058',up]])+lines([[[.4,28.3,.03],[17.4,28.3,.03]],[[24.8,28.3,.03],[43.6,28.3,.03]]],tone('#d8b246'),.16)+panes(Array.from({length:6},(_,i)=>[[18.2+i*1.1,25.7,.03],[18.8+i*1.1,25.7,.03],[18.8+i*1.1,30.9,.03],[18.2+i*1.1,30.9,.03]]),tone('#e4e2da'))+lines([25.4,31.2].map(y=>[[.1,y,.03],[43.9,y,.03]]),tone('#ddd2c0'),.24);
  const lawn=(x0,x1)=>paint([[x0,14.4,.03],[x1,14.4,.03],[x1,23.6,.03],[x0,23.6,.03]],tone('#7ba058'))+lines([[[x0,14.4,.04],[x1,14.4,.04],[x1,23.6,.04],[x0,23.6,.04],[x0,14.4,.04]]],tone('#e0d4c1'),.22);
  art+=lawn(3,16.6)+lawn(26.4,40.4)+paint(oval(21.5,18.8,4.6,3.7,.03,24),tone('#d2c2ac'))+lines([oval(21.5,18.8,3.8,3,.04,22)],tone('#a98f78'),.16);
  // The shops along the back, each with its own front, and a cinema.
  art+=grove([[13.2,1.2,.6],[31.4,1.2,.6]],tone);
  const top=(x,y,w,d,h,rise,color,wall)=>form(pitched(flat,x-.2,y+.35,w+.4,d+.5,h,rise,color,wall,{across:true}))+lines([[[x-.2,y+.38,h],[x+w/2,y+.38,h+rise],[x+w+.2,y+.38,h]]],tone('#efe6d5'),.24);
  art+=form(cube(1.4,2,9.4,9,0,7,'#9c5f4a','#8f8b86'))+panes(grid(front(11.04),1.8,.1,8.6,2.5,6,1,.86,1),dark)+form(cube(1.8,11,8.6,1.5,2.9,.8,'#3d5a72','#4f718c'))+lines([[[1.9,12.54,3],[10.3,12.54,3],[10.42,11.1,3]]],on('#ffe2a0',1),.2)+form(cube(4,10.7,4.2,.8,3.7,5.6,'#c9a878'))+panes([.5,1.55,2.6].map(a=>patch(front(11.54),4+a,4.3,.7,4.5)),glow?'#ffe2a0':tone('#8d5b3f'))+panes([patch(front(11.06),1.8,4.5,1.9,1.6),patch(front(11.06),8.5,4.5,1.9,1.6)],on('#b9d2d0',.95));
  art+=shop(flat,11,11,5.2,8,6.2,'#c9ab84',{awning:'#7a4c56',floors:2,trim:'#efe4cf'})+shop(flat,16.2,11,4.4,8,5,'#a9614b',{awning:'#d9c08a',floors:1,trim:'#e2d3b8'})+top(16.2,11,4.4,8,5,2,'#6f7a80','#a9614b')+panes([oval(0,0,.55,.55,0,12).map(([u,v])=>[18.4+u,11.4,5.75+v])],dark);
  art+=shop(flat,20.6,11,5.4,8,6.8,'#8a9a86',{awning:'#b7704a',floors:2,arched:true,trim:'#ece3cf'})+shop(flat,26,11,4.6,8,5.4,'#c3a47e',{awning:'#4f7a76',floors:1,trim:'#efe4cf'})+top(26,11,4.6,8,5.4,2,'#7a4a3f','#c3a47e')+panes([oval(0,0,.55,.55,0,12).map(([u,v])=>[28.3+u,11.4,6.15+v])],dark);
  // The department store on the right.
  art+=form(cube(31.4,2,11,10,0,7.6,'#cbb593','#938f89'))+line([[31.4,12.05,7.4],[42.42,12.05,7.4],[42.45,2,7.4]],tone('#efe4cf'),.3)+form([...cube(33.4,4,2.6,2,7.6,.9,'#a7aaab','#c2c6c6'),...cube(38.4,6,2,1.8,7.6,.8,'#a7aaab','#c2c6c6'),...cube(4,4,2.4,1.8,7,.9,'#a7aaab','#c2c6c6'),...cube(12.6,5.4,1.8,1.6,6.2,.8,'#a7aaab','#c2c6c6'),...cube(22.2,5.4,1.8,1.6,6.8,.8,'#a7aaab','#c2c6c6')])+form(cube(34.2,11.2,5.6,1.3,0,9,'#a9785a','#bfa88c'))+panes([arch(front(12.54),35,.1,4,5.6,12)],dark)+lines([[37,.1,5.6],[36,.1,5.2],[38,.1,5.2]].map(([x,a,b])=>[[x,12.56,a],[x,12.56,b]]).concat([[[35,12.56,2.7],[39,12.56,2.7]]]),tone('#5d4433'),.14)+panes([patch(front(12.04),31.9,3.4,1.9,1.9),patch(front(12.04),40.1,3.4,1.9,1.9)],on('#b84c42',1))+panes(grid(front(12.04),31.8,.2,2.2,2.3,2,1,.86,1),dark)+panes(grid(front(12.04),40,.2,2.2,2.3,2,1,.86,1),dark)+panes(grid(right(42.44),3,3.4,8,2.2,4,1,.55,1),tone('#a58d6c'));
  // An apple tree: a round crown dotted with fruit.
  const apples=list=>grove(list,tone,'#5f9a4c')+lines(list.flatMap(([x,y,s])=>[[-.55,.3],[.1,.62],[.05,-.1],[.55,.2],[-.3,-.45],[.42,-.5]].map(p=>{const at=flatly(x,y,2.5*s,1.55*s)(p);return [at,[at[0]+.01,at[1],at[2]]]})),tone('#c2483d',glow?1.35:1.05),.36);
  art+=apples([[5,16.4,.78],[9.8,16.4,.78],[14.6,16.4,.78],[28.4,16.4,.78],[33.2,16.4,.78],[38,16.4,.78]]);
  // The tower on the square carries a flower of colored glass.
  const tx=21.5,ty=18.8,brick='#a45f48';
  art+=panes([[[tx+1.1,ty-1,.05],[tx+5,ty-2.6,.05],[tx+5,ty-.8,.05],[tx+1.1,ty+1.1,.05]]],shadow)+form(cube(tx-1.7,ty-1.7,3.4,3.4,0,.8,'#cbb79c'))+form(cube(tx-1.15,ty-1.15,2.3,2.3,.8,9.2,brick))+lines([3,9.6].map(z=>[[tx-1.17,ty+1.17,z],[tx+1.17,ty+1.17,z],[tx+1.17,ty-1.17,z]]),tone('#e6d6ba'),.3)+panes([arch(front(ty+1.18),tx-.5,3.8,1,2.6),arch(right(tx+1.18),ty-.5,3.8,1,2.6)],dark)+form([...cube(tx-1.4,ty-1.4,2.8,2.8,10,.4,'#e6d6ba'),[[[tx-1.6,ty+1.6,10.4],[tx+1.6,ty+1.6,10.4],[tx,ty,13.2]],'#5b7f78',[0,1,.5]],[[[tx+1.6,ty+1.6,10.4],[tx+1.6,ty-1.6,10.4],[tx,ty,13.2]],'#5b7f78',[1,0,.5]]]);
  const petal=(put,s)=>['#c9553f','#d9a243','#7fa05a','#5f93ab','#8a6aa0','#cf7d4a'].map((c,i)=>{const a=i*Math.PI/3+Math.PI/6,d=r=>k=>[r*Math.cos(a+k),r*Math.sin(a+k)];return panes([[[0,0],d(.62)(-.42),d(.98)(-.24),d(1.08)(0),d(.98)(.24),d(.62)(.42)].map(([u,v])=>put(u*s,8.1+v*s))],on(c,1.05))}).join('')+panes([oval(0,0,.3*s,.3*s,0,10).map(([u,v])=>put(u,8.1+v))],on('#f0dca0',1));
  art+=panes([oval(0,0,1.1,1.1,0,18).map(([u,v])=>[tx+u,ty+1.17,8.1+v])],tone('#efe6d2',glow?1.3:1))+petal((u,z)=>[tx+u,ty+1.2,z],.96);
  // The second row of trees, benches, and tables with umbrellas by the cafe.
  art+=lines([[18,21.4],[23.6,21.8]].map(([x,y])=>[[x,y,.55],[x+1.7,y,.55]]),tone('#7a5a3c'),.4)+[[13.4,13.1,'#7a4c56'],[23.4,13.1,'#b7704a'],[28.2,13.1,'#4f7a76']].map(([x,y,c])=>line([[x,y,0],[x,y,2]],tone('#e9e6da'),.16)+form(cone(x,y,1.1,1.8,.75,i=>i%2?'#ece6d6':c,8))).join('')+apples([[5,21.8,.78],[9.8,21.8,.78],[14.6,21.8,.78],[28.4,21.8,.78],[33.2,21.8,.78],[38,21.8,.78]]);
  // Lamps along the street, a sign and cars.
  const lamp=x=>line([[x,24.9,0],[x,24.9,3.4]],tone('#3f4a4e'),.22)+line([[x,24.9,3.75],[x,24.9,3.8]],glow?'#fff0c2':tone('#eceee6'),.8);
  art+=[2.4,12.2,30.8,41.6].map(lamp).join('')+car(7,26,'#4f7286',true)+car(30.6,26,'#d9d4c8',true)+car(11.6,28.8,'#7b3f3a',true)+car(35.4,28.8,'#5f7d63',true);
  return art+form(cube(1.6,31.7,9.6,.6,.3,1.9,'#6d4a3a'))+onSign('THE ORCHARD',2.15,32.34,.72,.5,.5,on('#f1e7cf'),.22)}},
 // The Westminster Castle: red sandstone, a tall tower with a pointed roof and
 // round turrets at its corners.
 castle:{lot:[37,28],ground:'#6f9a4e',scale:1.4,draw({form,tone,glow}){
  const stone='#b9654a',rough='#a9573f',trim='#7c3226',slate='#b7c0c4',dark=glow?'#ffd58a':tone('#46525b'),deep=glow?'#e9a95a':tone('#3a2621'),around=p=>[...p.slice(1),p[0]];
  // Shadows, the lawn's walks and the trees behind.
  let art=panes([[[28,4,.03],[33.4,1.8,.03],[33.4,13,.03],[29.6,17,.03]],[[4,12,.03],[2.6,11,.03],[4,9,.03]]],shadow)+paint([[17.6,21,.02],[22.4,21,.02],[23.4,28,.02],[18.2,28,.02]],tone('#c9bba4'))+paint([[5.6,19,.02],[9.4,19,.02],[9.4,24.2,.02],[18.2,25.4,.02],[18.2,27,.02],[5.6,25.6,.02]],tone('#c9bba4'))+paint([[29.4,6.6,.02],[37,6.6,.02],[37,9.6,.02],[29.4,9.6,.02]],tone('#c9bba4'));
  art+=grove([[2.2,3.4,.95],[8.4,1.6,.8],[35.4,3,.85]],tone,'#4d9150');
  // Courses of rough stone, and a band of trim, along two walls.
  const bands=(x0,x1,y0,y1,list,color=trim,wide=.16)=>lines(list.map(z=>[[x0,y1+.03,z],[x1+.03,y1+.03,z],[x1+.03,y0,z]]),tone(color),wide),teeth=(x0,x1,y0,y1,z)=>panes([...Array.from({length:Math.round((x1-x0)/.62)},(_,i)=>patch(front(y1+.05),x0+.12+i*.62,z,.34,.42)),...Array.from({length:Math.round((y1-y0)/.62)},(_,i)=>patch(right(x1+.05),y0+.12+i*.62,z,.34,.42))],tone(trim));
  const seams=(x0,x1,y,z0,z1)=>lines(Array.from({length:Math.floor((z1-z0)/.95)},(_,i)=>[[x0+.1,y+.02,z0+.7+i*.95],[x1-.1,y+.02,z0+.7+i*.95]]),tone('#97492f',.9),.07);
  // The little turret at the left corner, then the main walls and their roof.
  art+=form(drum(4.6,14,1.7,0,7,stone))+form(cone(4.6,14,2,7,3.2,slate))+panes([4.2,1.6].map(z=>patch(front(15.75),4.2,z,.6,1.3)),dark);
  art+=form(cube(5,4,22,14,0,9.6,stone,'#8f8a86'))+form(pitched(flat,6,17.2,20.4,12.2,9.6,5,slate,slate,{hip:4.4}))+seams(9.8,19,18,0,9);
  art+=panes(grid(front(18.04),10.2,.5,8.4,.8,6,1,.5,1),dark)+panes(grid(front(18.04),10.2,2.3,8.4,1.6,8,1,.56,1),dark)+panes(Array.from({length:4},(_,i)=>arch(front(18.04),10.6+i*2.1,4.8,1.4,1.75)),dark)+panes(grid(front(18.04),10,7.2,8.8,1.7,9,1,.6,1),dark)+lines(Array.from({length:4},(_,i)=>around(arch(front(18.05),10.5+i*2.1,4.8,1.6,1.9))),tone('#cf8263'),.2)+panes([patch(front(18.04),25,7.2,1.3,1.7)],dark);
  art+=bands(5,27,4,18,[1.55,4.35,6.95])+teeth(9.8,27,4,18,9.05)+bands(5,27,4,18,[9.6],'#8e3a2c',.34);
  // The right side: windows, a turret at the far corner and the chimneys.
  art+=panes([2.3,4.8,7.2].flatMap(z=>[5,16].map(y=>patch(right(27.04),y,z,.9,1.6))),dark)+form(drum(27,3.8,1.5,0,8,stone,{to:1.6}))+form(cone(27,3.8,1.8,8,3,slate))+panes([patch(right(28.52),3.5,4.6,.6,1.4),patch(right(28.52),3.5,1.8,.6,1.4)],dark);
  // The gable over the side door.
  art+=form([...cube(26,6.2,1.9,4,0,9.8,stone),[[[27.9,6.2,9.8],[27.9,10.2,9.8],[27.9,8.2,12.8]],stone,[1,0,0]],[[[27.9,10.2,9.8],[27.9,8.2,12.8],[22.9,8.2,12.8],[26.2,10.2,9.8]],slate,[0,1,1]]])+lines([[[27.95,6.2,9.8],[27.95,8.2,12.9],[27.95,10.2,9.8]]],tone(trim),.3)+panes([arch(right(27.94),7.7,8.4,1,2),arch(right(27.94),6.6,5.6,.9,1.7),arch(right(27.94),8.8,5.6,.9,1.7)],dark);
  art+=form(cube(27.9,5.8,1.9,4.6,0,4.7,rough,'#c0a898'))+bands(27.9,29.8,5.8,10.4,[4.7],trim,.24)+panes([arch(right(29.84),7,0,2.2,3.5)],deep)+panes([arch(right(29.84),6.1,2,.6,1.4),arch(right(29.84),9.5,2,.6,1.4)],dark);
  art+=form(cube(23,10.9,1.7,1.3,11,5,rough))+form(cube(25.2,10.9,1,1.3,10,6,rough))+bands(23,24.7,10.9,12.2,[15.7],trim,.24)+bands(25.2,26.2,10.9,12.2,[15.7],trim,.24);
  // The round bay with its cone.
  art+=form(drum(27.4,13.2,2.4,0,9.8,stone,{to:1.74}))+panes([.5,3.2,6.6].flatMap((z,k)=>[-.12,.62,1.34].map(a=>{const p=(t,v)=>[27.4+2.43*Math.cos(t),13.2+2.43*Math.sin(t),v];return [p(a-.17,z),p(a+.17,z),p(a+.17,z+(k?1.9:.8)),p(a-.17,z+(k?1.9:.8))]})),dark)+lines([1.6,5.4,9.7].map(z=>Array.from({length:10},(_,i)=>{const a=-.42+i*.24;return [27.4+2.45*Math.cos(a),13.2+2.45*Math.sin(a),z]})),tone(trim),.22)+form(cone(27.4,13.2,2.85,9.8,3.7,'#c4ccd0',18));
  // The smaller tower on the left, with its own door.
  const spire=(x0,x1,y0,y1,z,h)=>{const top=[(x0+x1)/2,(y0+y1)/2,z+h];return form([[[[x0,y1,z],[x1,y1,z],top],slate,[0,1,.4]],[[[x1,y1,z],[x1,y0,z],top],slate,[1,0,.4]],[[[x0,y0,z],[x0,y1,z],top],slate,[-1,0,.4]]])};
  art+=form(cube(5,18,4.8,1.3,0,9.6,rough))+form(cube(5,14.4,4.8,4.9,9.6,3.6,stone,'#8f8a86'))+spire(5.6,9.2,15,18.7,13.2,2.4);
  art+=seams(5,9.8,19.3,4.4,12.6)+panes([arch(front(19.34),6.1,0,2.6,3.9)],deep)+lines([around(arch(front(19.36),5.8,0,3.2,4.3,12))],tone('#d08a6c'),.42)+panes(grid(front(19.34),5.9,4.9,3,1.5,3,1,.62,1),dark)+panes(grid(front(19.34),5.8,7.3,3.2,3,5,1,.5,1),dark)+panes(grid(front(19.34),5.8,11.3,3.2,1.2,3,1,.55,1),dark)+panes(grid((a,z)=>[9.84,a,z],15.4,10.4,3,1.8,3,1,.5,1),dark);
  const pin=(x,y,z)=>form([...ring(x,y,[.1,.1],z-.9,[.55,.55],z,trim,{n:8}),...drum(x,y,.55,z,14.1-z,stone,{n:8,to:3.2}),disc(x,y,.55,.55,14.1,'#8f4a38',8)]);
  art+=bands(5,9.8,18,19.3,[4.6,6.7])+bands(5,9.8,14.4,19.3,[10.8])+bands(5,9.8,14.4,19.3,[13.1],trim,.34)+[[5.1,19.2],[9.7,19.2]].map(([x,y])=>pin(x,y,10.9)).join('');
  // The slope of the main roof comes before the towers' sides.
  art+=form([[[[9.8,17.2,9.6],[26.4,17.2,9.6],[22,11.1,14.6],[10.4,11.1,14.6],[9.8,11.93,13.9]],slate,[0,1,1]]])+pin(9.8,14.9,12.2);
  // The great tower. Its foot stands before the wall, the rest over the roof.
  const [x0,x1,y0,y1]=[19,24.2,14.6,19.8];
  art+=form(cube(x0,18,x1-x0,y1-18,0,9.6,rough))+form(cube(x0,y0,x1-x0,y1-y0,9.6,12.6,stone,'#8f8a86'))+seams(x0,x1,y1,5.6,20)+bands(x0,x1,y0,y1,[14.6,16.9,18.6],'#8e3a2c',.12);
  art+=spire(x0+.4,x1-.4,y0+.4,y1-.4,22.2,7.2)+line([[21.6,17.2,29.3],[21.6,17.2,30]],tone('#8d979b'),.2);
  art+=panes([[6.6,2.6,1],[10.4,3.9,4],[15,1.7,5],[17.2,1.2,5]].flatMap(([z,h,n])=>n===1?[arch(front(y1+.04),21,6.4,1.3,2)]:[...grid(front(y1+.04),x0+1,z,3.2,h,n,1,.5,1),...grid(right(x1+.04),y0+1,z,3.2,h,n,1,.5,1)]).concat([0,1,2].flatMap(i=>[arch(front(y1+.04),x0+1.05+i*1.08,19,.8,1.7),arch(right(x1+.04),y0+1.05+i*1.08,19,.8,1.7)])),dark);
  art+=teeth(x0,x1,y0,y1,21.2)+bands(x0,x1,y0,y1,[22.1],trim,.42);
  const post=(x,y,r,z,h,top)=>form(drum(x,y,r,z,h,rough,{n:10,to:3.3}))+(top?form(cone(x,y,r+.08,z+h,top,rough,10)):form([...drum(x,y,r+.16,z+h,.9,stone,{n:10,to:3.3}),disc(x,y,r+.16,r+.16,z+h+.9,'#8f4a38',10)])+panes([0,1,2,3].map(i=>{const a=.1+i*.6,p=(t,v)=>[x+(r+.18)*Math.cos(t),y+(r+.18)*Math.sin(t),v];return [p(a,z+h+.45),p(a+.28,z+h+.45),p(a+.28,z+h+.95),p(a,z+h+.95)]}),tone('#5f2a20')));
  art+=form([[[[x1,17.2,9.6],[26.4,17.2,9.6],[x1,14.15,12.1]],slate,[0,1,1]]])+post(x1,y0+.4,.62,11,3.4,2.2)+form(cube(x1-1,y0,1,1,22.2,1.8,rough))+post(x0,y1,.72,0,14.6,2.4)+post(x1,y1,.72,0,23.4);
  // The curved porch around the foot of the tower and its great arch.
  const bow=Array.from({length:9},(_,i)=>{const a=Math.PI/2*(1-i/8);return [22.8+6*Math.cos(a),17.2+4.4*Math.sin(a)]}),low=[[18,19.8],[18,21.6],...bow,[28.8,15.6],[27,15.6],[27,18],[24.2,18],[24.2,19.8]];
  art+=form(prism(low,0,5.2,stone,'#c0a898'))+lines([1.5,5.1].map(z=>[[18.1,21.62,z],...bow.map(([a,b])=>[a+.02,b+.03,z]),[28.82,15.6,z]]),tone(trim),.24)+lines([2.4,3.3,4.2].map(z=>[[18.1,21.62,z],...bow.map(([a,b])=>[a+.02,b+.03,z]),[28.82,15.7,z]]),tone('#97492f',.9),.07);
  const along=(i,t)=>{const [a,b]=bow[i],[c,d]=bow[i+1];return [a+(c-a)*t+.02,b+(d-b)*t+.03]};
  art+=panes([1,2,3,4,5,6].flatMap(i=>{return [arch((a,z)=>[...along(i,a),z],.2,2,.6,2.3)]}),dark)+panes([1,3,5].map(i=>[[...along(i,.2),.4],[...along(i,.8),.4],[...along(i,.8),1.1],[...along(i,.2),1.1]]),dark);
  art+=form([0,1,2].map(i=>cube(18.7,21.6,3.6,1.5-i*.5,i*.22,.22,'#c9a08a')).flat())+panes([arch(front(21.66),18.9,.3,3.1,4.2,12)],deep)+lines([around(arch(front(21.68),18.6,.3,3.7,4.6,14))],tone('#d38f71'),.5)+(glow?panes([[[18.9,21.7,.04],[22,21.7,.04],[23,26,.04],[18.4,26,.04]]],'#ffd58a33'):'');
  // Shrubs along the walls, lamps by the walk and trees on the lawn.
  const bush=list=>panes(list.map(([x,y,s])=>oval(x+.5*s,y-.1,s*.9,s*.5,.03,8)),shadow)+panes(list.map(([x,y,s])=>Array.from({length:9},(_,i)=>flatly(x,y,.55*s,.75*s)([Math.cos(i*.7),Math.sin(i*.7)*.85]))),tone('#3f7d48'))+panes(list.map(([x,y,s])=>Array.from({length:7},(_,i)=>flatly(x,y,.7*s,.48*s)([Math.cos(i*.9)-.3,Math.sin(i*.9)*.8+.25]))),tone('#569a5a'));
  art+=bush([[11.4,18.8,1],[13.6,18.8,.85],[15,18.8,.85],[26.6,21,1.1],[28.4,19.4,.9],[30.6,11.6,1]])+[[17,24.4],[24.2,24.4]].map(([x,y])=>line([[x,y,0],[x,y,2.8]],tone('#3a4246'),.2)+line([[x,y,3.1],[x,y,3.15]],glow?'#fff0c2':tone('#e9ebe4'),.75)).join('');
  return art+grove([[2.4,21.4,.95],[13,23.6,.7],[31.2,21.6,.95],[34.6,14.6,.85],[28,25.8,.75]],tone,'#4d9150')}},
}});
