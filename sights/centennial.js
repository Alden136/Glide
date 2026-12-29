// The places of Centennial.
addSights(({paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,block,pitched,patch,grid,arch,grove,pines,word,spotlight})=>{
const flat=frame(0,0),front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// The part of a round wall that can be seen, and a cone on top of it.
const drum=(x,y,r,z,h,color,{n=16,from=-.6,to=2.6}={})=>ring(x,y,[r,r],z,[r,r],z+h,color,{n,from,to});
const cone=(x,y,r,z,h,color,n=16)=>ring(x,y,[r,r],z,[.02,.02],z+h,color,{n});
// A name on a wall that faces the front, how near a point is, and a point of the picture.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const near=([x,y,z=0])=>x*.406+y*.648+z*.644;
return {
 // Fiddler's Green Amphitheatre: the wide stage on the west side, a fan of
 // seats before it, the lawn on top and the office towers behind.
 fiddlers:{lot:[45,34],ground:'#a09a7a',scale:1.45,beams:[[12.2,6.6,12.9],[12.2,26.8,12.9]],draw({form,tone,glow,open,glass,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),steel='#39434a',brick='#a4664c',sand='#cdb891',dark=glow?'#ffd98a':glass,cx=13.6,cy=16.8,wide=1.2;
  const high=r=>.1+Math.max(0,r-5)*.3,fan=(t,r,z=high(r))=>[cx+r*Math.cos(t),cy+r*.74*Math.sin(t),z];
  const arc=(a,b,r,z,n=20)=>Array.from({length:n+1},(_,i)=>fan(a+(b-a)*i/n,r,z)),band=(a,b,r,s,n)=>[...arc(a,b,r,undefined,n),...arc(a,b,s,undefined,n).reverse()];
  // The road behind the stage, the walk around the lawn, and the plaza.
  let art=paint([[36.4,8.6,.02],[45,8,.02],[45,34,.02],[31,34,.02],[35,28,.02],[37.6,20,.02],[37.8,14,.02]],tone('#c3b59a'))+lines([12,16,20,24,28,32].map(y=>[[y<14?37.6:y<22?37.9:y<28?36:33,y,.03],[45,y,.03]]),tone('#ab9d82'),.12)+paint([[0,4,.02],[1.4,4,.02],[1.4,30,.02],[0,30,.02]],tone('#6f7577'))+paint([[1.4,27.6,.02],[13,27.6,.02],[15.4,33,.02],[1.4,33,.02]],tone('#b8ab8f'));
  // Two office towers, one of stone and one of glass.
  art+=panes([[[43.6,7,.03],[45,6.4,.03],[45,1,.03],[43.6,1.2,.03]]],shadow)+form(cube(29,.6,6.4,3.8,0,9.6,'#b8a385','#8f8b82'))+panes([...grid(front(4.43),29.3,.6,5.8,8.6,6,6,.7,.6),...grid(right(35.43),.8,.6,3.4,8.6,4,6,.66,.6)],dark)+form(cube(30.6,1.4,2.6,1.8,9.6,1,'#8f8b82'));
  art+=form(cube(37,1,6.6,6,0,15.6,'#7f959c','#9aa5a5'))+panes([...grid(front(7.03),37.15,.5,6.3,14.6,7,9,.9,.72),...grid(right(43.63),1.15,.5,5.7,14.6,6,9,.88,.72)].filter((_,i)=>!glow||i*7%5!==2),dark)+form(cube(37.7,1.7,4.6,4,15.6,1.1,'#6c7f86','#8a9595'))+lines([[[37,7.05,15.3],[43.6,7.05,15.3],[43.65,1,15.3]]],tone('#dfe3df'),.24);
  art+=grove([[3,1.8,.85],[7.4,2.2,.75],[14,1.5,.8],[18.4,2.2,.7],[22.6,1.3,.75]],tone);
  // The slope around the lawn, with its low wall on top.
  const slope=Array.from({length:22},(_,i)=>{const a=-wide+2*wide*i/22,b=a+2*wide/22,p=fan(b,22.4,0),q=fan(a,22.4,0);return [[fan(a,20),fan(b,20),p,q],'#8f9c5a',[p[0]+q[0]-2*cx,(p[1]+q[1]-2*cy)*1.4,5]]});
  art+=panes([[...arc(-1,.6,22.4,.03),...arc(-1,.6,23.6,.03).reverse()]],shadow)+form(slope);
  // The lawn in mown stripes, the walk below it, and the seats in rows.
  art+=paint(band(-wide,wide,13.8,20),tone('#5a9a50'))+panes([0,2,4,6].map(i=>band(-wide+i*wide*2/7,-wide+(i+1)*wide*2/7,13.8,20,5)),tone('#66a75a'))+paint(band(-wide,wide,12.7,13.8),tone('#cbbd9f'))+paint(band(-wide,wide,5,12.7),tone('#76847f'))+panes(Array.from({length:9},(_,i)=>band(-wide,wide,5.25+i*.83,5.7+i*.83)),tone('#4d6a60'))+
   lines([-.72,-.24,.24,.72].map(t=>[fan(t,5),fan(t,12.7)]),tone('#cbbd9f'),.5)+lines([arc(-wide,wide,20),[fan(-wide,5),fan(-wide,20)],[fan(wide,5),fan(wide,20)]],tone('#d9cbab'),.34);
  // The crowd on a show day: rows of people, and blankets on the grass.
  if(open){
   const shirts=['#c9705a','#e6d9b8','#6f9ab5','#d8a94e','#8fa86a','#a77f9d'],spots=shirts.map(()=>[]);
   for(let r=0;r<9;r++)for(let i=0;i<26;i++){const t=-1.13+i*.0905+(r%2)*.03;if((i*7+r*5)%4&&[-.72,-.24,.24,.72].every(a=>Math.abs(a-t)>.05)){const [x,y,z]=fan(t,5.5+r*.83);spots[(i*3+r*2)%6].push([[x,y,z+.34],[x+.01,y,z+.34]])}}
   art+=[[-1,15.4,0],[-.62,17.6,1],[-.34,15.2,2],[-.05,17.9,3],[.16,15.3,4],[.42,17.4,0],[.66,15.6,2],[.93,17.6,5],[-.85,18.9,4],[.22,19,1],[.75,19.1,3],[-.2,16.7,5]].map(([t,r,c])=>{const q=[fan(t-.045,r-.55),fan(t+.045,r-.55),fan(t+.045,r+.55),fan(t-.045,r+.55)],[x,y,z]=fan(t,r);spots[(c+2)%6].push([[x-.28,y,z+.35],[x-.27,y,z+.35]]);spots[(c+4)%6].push([[x+.34,y+.1,z+.35],[x+.35,y+.1,z+.35]]);return paint(q,tone(shirts[c],glow?1.1:.92))}).join('')+spots.map((s,i)=>lines(s,tone(shirts[i],glow?1.25:1),.46)).join('');
  }
  // The floor before the stage, and the sound desk under its roof.
  art+=paint([[cx-.2,cy-3.9,.05],...arc(-wide,wide,5,.06),[cx-.2,cy+3.9,.05]],tone('#a5a69f'))+panes([2.3,3.1,3.9].map(r=>[...arc(-.95,.95,r,.09,8),...arc(-.95,.95,r+.4,.09,8).reverse()]),tone('#596a66'));
  const [sx,sy,sz]=fan(0,10.4);
  art+=form(cube(sx-1.1,sy-1.4,2.2,2.8,sz-.5,1.2,steel,'#4c585f'))+lines([[-1,1.3],[1,1.3],[1,-1.3]].map(([a,b])=>[[sx+a,sy+b,sz+.6],[sx+a,sy+b,sz+2.3]]),tone('#c3cac8'),.2)+form(cube(sx-1.4,sy-1.7,2.8,3.4,sz+2.3,.3,'#e4ddca'));
  // Speaker posts by the walk.
  const post=t=>{const [x,y,z]=fan(t,13.3);return line([[x,y,z],[x,y,z+4]],tone(steel),.26)+form(cube(x-.45,y-.4,.9,.8,z+3.1,1.7,'#2a3135'))};
  art+=post(-.5)+post(.5);
  // The stage house: rooms behind, the far wing, the deck and the band.
  const y0=7.4,y1=26.2,face=x=>(a,z)=>[x,y1-a,z];
  art+=panes([[[4,6,.03],[14.6,6,.03],[17,4.6,.03],[8,4.6,.03]]],shadow)+form(cube(1.8,6.6,3.6,20.4,0,8.6,brick,'#8b857a'))+form(cube(5.4,5.8,7.6,2,0,10,sand))+form(cube(5.4,7.8,7.8,18.2,0,1.4,steel,'#6e6a62'));
  art+=paint(patch(face(5.43),.6,1.8,17.4,6.2),open?on('#5a78b0',.8):tone('#2b353c'))+(open?panes([0,1,2,3,4].map(i=>[face(5.45)(1.4+i*3.4,1.8),face(5.45)(3+i*3.4,1.8),face(5.45)(4.4+i*3.4,8),face(5.45)(3.4+i*3.4,8)]),on('#c98a9f',.85)):'');
  const mid=(y0+y1)/2;
  art+=form(cube(7.6,mid-1.8,2.6,3.6,1.4,.7,'#22282b','#414b50'))+[-.9,0,.9].map(a=>form([...ring(9,mid+a,[.5,.5],2.1,[.5,.5],2.9,'#b85c4c',{n:8}),disc(9,mid+a,.5,.5,2.9,'#efe9dd',8)])).join('')+[-6.4,5.2].map(a=>form(cube(10.6,mid+a,1.1,1.3,1.4,1.5,'#22282b','#3b444a'))).join('');
  if(open)art+=[[-3.6,'#d8a94e'],[-1,'#e9ecec'],[1.8,'#c9705a']].map(([a,c])=>{const x=11.6,y=mid+a;return lines([[[x,y,1.5],[x,y,2.4]]],tone('#2b3338',glow?1.5:1),.52)+lines([[[x,y,2.5],[x,y,3.3]]],on(c),.72)+lines([[[x,y,3.95],[x,y,4]]],on('#c99572'),.6)}).join('')+lines([[[12.4,mid-1,1.4],[12.4,mid-1,3.3]]],tone('#c3cac8'),.12);
  // Speakers hang at both ends, and a screen stands beside each of them.
  const screen=a=>form(cube(12.6,y1-a-3.2,.5,3.2,4.2,4.6,'#20272b'))+paint(patch(face(13.13),a+.2,4.45,2.8,4.1),open?on('#6d93c4',.9):tone('#33424c'))+(open?paint([face(13.15)(a+.7,4.45),face(13.15)(a+2.5,4.45),face(13.15)(a+2.2,5.8),face(13.15)(a+1,5.8)],on('#d8a94e',.9))+line([face(13.16)(a+1.6,6.6),face(13.16)(a+1.61,6.6)],on('#d9a582'),1.05):'');
  art+=screen(15.6)+form(cube(12.3,10.9,.8,1,4.6,4.4,'#22282b'));
  // The near wing is open steel with crossed braces.
  const brace=(x,X,z,Z,y)=>[[[x,y,z],[X,y,Z]],[[x,y,Z],[X,y,z]]];
  art+=lines([[[5.6,26,1.4],[5.6,26,10]],[[9.2,26,1.4],[9.2,26,10.2]],[[12.8,26,1.4],[12.8,26,10.6]],[[5.6,26,5.6],[12.8,26,5.6]],...brace(5.6,9.2,1.4,5.6,26),...brace(9.2,12.8,1.4,5.6,26),...brace(5.6,9.2,5.6,10,26),...brace(9.2,12.8,5.6,10,26)],tone('#6e7c84'),.26)+form(cube(12.3,21.8,.8,1,4.6,4.4,'#22282b'))+screen(-.4);
  // The roof rises toward the seats, with the name along its edge.
  const top=(x,y,z=0)=>[x,y,9.6+(x-1.4)*.12+z],r0=5.2,r1=27.8;
  art+=form([[[top(1.4,r0),top(14.4,r0),top(14.4,r1),top(1.4,r1)].map(([x,y,z])=>[x,y,z+.9]),'#56626a',[-.12,0,1]],[[top(1.4,r1),top(14.4,r1),top(14.4,r1,.9),top(1.4,r1,.9)],'#434e55',[0,1,0]],[[[14.4,r0,10.4],[14.4,r1,10.4],[14.4,r1,12.6],[14.4,r0,12.6]],steel,[1,0,0]]]);
  art+=lines(Array.from({length:7},(_,i)=>[top(1.5,r0+1.4+i*3.3,.93),top(14.3,r0+1.4+i*3.3,.93)]),tone('#6a777f'),.14)+lines([[[14.42,r1,12.5],[14.42,r0,12.5]],[[14.42,r1,10.5],[14.42,r0,10.5]]],on('#d8a94e',.95),.2)+word('FIDDLERS GREEN',(u,v)=>[14.45,r1-1.4-u*.97,10.95+v*.6],on('#f6efd8'),.24)+spotlight(12.2,6.6,12.3,glow,box)+spotlight(12.2,26.8,12.3,glow,box);
  // The gate and its stands, and the sculptures of the art park.
  const tent=(x,y,c)=>panes([oval(x+1.6,y-.3,1.8,1.2,.04,12)],shadow)+form(cube(x-1.1,y-.9,2.2,1.8,0,1.1,'#8a6a4a'))+lines([[-1.2,1],[1.2,1],[1.2,-1]].map(([a,b])=>[[x+a,y+b,0],[x+a,y+b,2.4]]),tone('#e4ddca'),.15)+form(pitched(flat,x-1.5,y+1.3,3,2.6,2.4,1.2,c,c,{hip:1.4}));
    art+=panes([oval(38.4,28.4,1.9,1.2,.04,14)],shadow)+form(cube(36.3,27.5,2.6,1.6,0,.5,'#b8ab8f'))+lines([Array.from({length:19},(_,i)=>[37.6+1.75*Math.cos(i*Math.PI/9),28.3,2.4+1.75*Math.sin(i*Math.PI/9)])],tone('#b5533f',glow?1.2:1),.6)+lines([Array.from({length:19},(_,i)=>[37.6+1.75*Math.cos(i*Math.PI/9),28.42,2.4+1.75*Math.sin(i*Math.PI/9)])],tone('#d67a5e',glow?1.2:1),.2)+form([...ring(42.4,27.6,[1,.9],0,[.25,.25],2.4,'#7f959c',{n:10}),...ring(42.4,27.6,[.25,.25],2.4,[1,.9],4.8,'#9fb2b8',{n:10}),disc(42.4,27.6,1,.9,4.8,'#c5d0d2',12)]);
  art+=grove([[43.4,9.6,.7],[43.6,31.6,.75],[34.8,31.8,.7],[31.4,32.4,.55],[18.4,32.6,.6]],tone);
  const guest=(x,y,c)=>panes([oval(x+.3,y-.1,.45,.26,.04,8)],shadow)+line([[x,y,.1],[x,y,1]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,.9],[x,y,1.55]],tone(c,glow?1.4:1),.56)+line([[x,y,2.05],[x,y,2.1]],tone('#d9b08c',glow?1.35:1),.46);
  const bits=[[40.6,12.6,tent(40.6,12.6,'#4f7f7a')],[41.2,17.4,tent(41.2,17.4,'#b85c4c')],[40.6,22.2,tent(40.6,22.2,'#d8a94e')],...(open?[[38,15.2,'#6f9ab5'],[37.4,24.6,'#c9705a'],[43.6,22.6,'#e6d9b8'],[37.4,31.4,'#8fa86a'],[40.4,32,'#a77f9d']].map(([x,y,c])=>[x,y,guest(x,y,c)]):[])].sort((a,b)=>near(a)-near(b));
  // Two buses of the band beside the stage.
  const bus=(x,y,c)=>panes([[[x+7,y+2,.03],[x+8.2,y+1.6,.03],[x+8.2,y-.4,.03],[x,y-.4,.03],[x,y,.03]]],shadow)+form(cube(x+.2,y+.15,6.6,1.7,0,.5,'#22282b'))+form(cube(x,y,7,2,.5,2.5,c,'#d9dcd6'))+panes([patch(front(y+2.03),x+.4,1.75,5.2,.8)],glow?'#ffe2a0':tone('#2b353c'))+panes([patch((a,z)=>[x+7.03,y+2-a,z],.2,1.5,1.6,1.1)],tone('#2b353c'))+lines([[[x+.2,y+2.04,1.2],[x+6.8,y+2.04,1.2]]],tone('#d8a94e',glow?1.2:1),.2);
  art+=bus(3,28,'#4a5f6f')+bus(4.6,30.8,'#8a4a3c');
  return art+bits.map(b=>b[2]).join('')}},
 // Park Meadows: a mall built like a mountain lodge, with timber gables, stone
 // chimneys, and a stream through the plaza in front.
 meadows:{lot:[48,36],ground:'#b5a88c',scale:1.4,draw({form,tone,glow,glass,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),timber='#8a5b3c',beam='#5f4030',stone='#a2968a',sand='#cdb48c',green='#5d7a70',dark=glow?'#ffd98a':glass;
  let art=paint([[0,29,.02],[48,29,.02],[48,36,.02],[0,36,.02]],tone('#6d7275'))+lines(Array.from({length:16},(_,i)=>[[2.4+i*2.9,29.6,.04],[2.4+i*2.9,32.8,.04]]),tone('#d9d9d2'),.13)+paint([[6,17,.02],[42,17,.02],[44,28,.02],[4,28,.02]],tone('#cbb998'))+panes([[[45.8,2.6,.03],[48,1.8,.03],[48,12,.03],[45.8,14.4,.03]]],shadow);
  art+=lines([19.6,22.2,24.8].map(y=>[[5.4,y,.03],[42.8,y,.03]]),tone('#b5a383'),.12)+grove([[1.4,1.8,.7]],tone);
  // The long hall with its green roof, and windows high under the ridge.
  art+=form(cube(3,3,42,11,0,4.8,sand,'#8f8a7e'))+form(cube(9,5,30,6,4.8,1.6,'#e2d3b2'))+panes(grid(front(11.03),9.4,5,29.2,1.2,22,1,.76,1),dark)+form(pitched(flat,8.4,11.8,31.2,7.6,6.4,2.6,green,sand,{hip:2}))+lines(Array.from({length:19},(_,i)=>[[11+i*1.44,11.8,6.45],[11+i*1.44,8.05,8.95]]),tone('#4d685f'),.1);
  art+=[[12,'#e2d3b2'],[33,'#e2d3b2']].map(([x])=>form(cube(x,12,2,1.6,4.8,.8,'#a7aaab','#c2c6c6'))).join('');
  // The two department stores at the ends.
  const store=(x,w,c,name,sx)=>form(cube(x,2,w,14.4,0,7,c,'#8f8a7e'))+form([...cube(x-.1,1.9,w+.2,14.6,6.5,.7,'#e6d8ba','#9b958a')])+form(cube(x-.05,16.3,w+.1,.16,0,1.5,stone))+panes([arch(front(16.5),x+w/2-1.7,.05,3.4,4.4)],dark)+lines([[...arch(front(16.52),x+w/2-1.7,.05,3.4,4.4,10).slice(1),[x+w/2+1.7,16.52,.05]]],tone('#e6d8ba'),.34)+panes([patch(front(16.48),x+.6,1.7,1.5,2.4),patch(front(16.48),x+w-2.1,1.7,1.5,2.4)],dark)+onSign(name,sx,16.44,5,.62,.52,on('#f6efd8'),.2);
  art+=store(1.4,9.4,'#b98a66','HOME',4.1)+form(cube(4,5,2.4,2,7.2,.9,'#a7aaab','#c2c6c6'));
  // Small gabled entrances of timber and stone between the stores and the lodge.
  const lodge=(x,w,y,h,rise,{posts=2,d=4,dim=true}={})=>{
   const mid=x+w/2,f=front(y+.04);
   return (dim?panes([[[x+w,y,.03],[x+w+1.6,y-.6,.03],[x+w+1.6,y-d,.03],[x+w,y-d,.03]]],shadow):'')+form(cube(x,y-d,w,d,0,h,sand))+form(cube(x-.05,y-d,w+.1,d+.08,0,1.3,stone))+panes(grid(front(y+.1),x+.9,.1,w-1.8,h-.5,posts+1,1,.9,.98),dark)+
    form(pitched(flat,x-.7,y+1.2,w+1.4,d+1.4,h,rise,green,sand,{across:true}))+panes([[f(x+.9,h+.25),f(mid,h+rise-.75),f(x+w-.9,h+.25)].map(([a,,c])=>[a,y+1.24,c])],dark)+
    lines([[[x-.7,y+1.28,h],[mid,y+1.28,h+rise],[x+w+.7,y+1.28,h]]],tone(beam),.55)+lines([[[x+.2,y+1.27,h+.2],[x+w-.2,y+1.27,h+.2]],[[mid,y+1.27,h+.2],[mid,y+1.27,h+rise-.2]],[[mid,y+1.27,h+.3],[x+w*.24,y+1.27,h+rise*.46]],[[mid,y+1.27,h+.3],[x+w*.76,y+1.27,h+rise*.46]]],tone(timber),.34)+
    form(Array.from({length:posts},(_,i)=>cube(x+w*(i+.5)/posts-.38,y+.75,.76,.76,0,1.1,stone)).flat())+lines(Array.from({length:posts},(_,i)=>{const a=x+w*(i+.5)/posts;return [[a,y+1.13,1.3],[a,y+1.13,h+.1]]}),tone(timber),.56)};
  const chimney=(x,y,h)=>form(cube(x,y,2,1.8,0,h,stone))+form(cube(x-.2,y-.2,2.4,2.2,h,.5,'#857a70'))+lines(Array.from({length:Math.round(h*1.6)},(_,i)=>{const z=.5+i*.6,a=x+.2+(i*.71%1)*.9;return [[a,y+1.83,z],[a+.6,y+1.83,z]]}),tone('#857a70'),.15)+lines(Array.from({length:Math.round(h*1.3)},(_,i)=>{const z=.7+i*.74,a=y+.3+(i*.53%1)*.8;return [[x+2.03,a+.5,z],[x+2.03,a,z]]}),tone('#5f5750'),.15);
  art+=lodge(12.6,5,15.6,4.6,2.8)+lodge(31.2,5,15.6,4.6,2.8);
  // The big lodge in the middle, with a chimney on either side.
  art+=chimney(17.4,12.6,11)+chimney(29.7,9.6,11)+lodge(19.4,10,17.6,6.2,5,{posts:4,d:6.4,dim:false})+form(cube(19.5,18.86,9.8,.12,6.25,1.05,beam))+onSign('PARK MEADOWS',20.05,19.02,6.4,.51,.38,on('#f6e6bd'),.19);
  art+=store(37.2,9.4,'#c4a47c','STYLE',39.4)+form(cube(40,5,2.4,2,7.2,.9,'#a7aaab','#c2c6c6'))+panes([patch(right(46.63),4,1.6,2,3),patch(right(46.63),9.6,1.6,2,3)],dark);
  // The stream: from a fall over boulders, under a bridge, to a pool.
  const bank=[[8.4,20.4],[11.4,19.8],[14.4,21],[17.2,23.4],[20.4,24.4],[23.6,24.1],[26,25.4],[24.4,27.2],[20.4,27.2],[16.4,26.4],[13.6,24],[10.8,22.6],[8.6,22.4]],run=(k,z)=>bank.map(([x,y])=>{const c=[17,23.8];return [c[0]+(x-c[0])*k,c[1]+(y-c[1])*k,z]});
  const curve=p=>p.flatMap((a,i)=>{const n=p.length,z=p[(i+n-1)%n],b=p[(i+1)%n],c=p[(i+2)%n];return [0,.33,.66].map(t=>a.map((v,k)=>.5*(2*v+(b[k]-z[k])*t+(2*z[k]-5*v+4*b[k]-c[k])*t*t+(3*v-z[k]-3*b[k]+c[k])*t*t*t)))});
  art+=paint(curve(run(1.07,.04)),tone('#8d8375'))+paint(curve(run(1,.05)),glow?'#2f7a90':tone('#4f93a4'))+lines([[[11.4,21.2,.07],[13,21.8,.07]],[[18.4,25,.07],[20.6,25.3,.07]],[[22.4,26.2,.07],[24.2,26,.07]],[[15.6,24.2,.07],[16.8,24.9,.07]]],tone('#b5d8dc',glow?1.3:1),.15);
  const stoneAt=(x,y,s,c='#9c9084')=>panes([oval(x+.6*s,y-.15*s,1.1*s,.6*s,.05,9)],shadow)+form([...ring(x,y,[s,.75*s],0,[.72*s,.52*s],.75*s,c,{n:7}),disc(x,y,.72*s,.52*s,.75*s,'#b8ac9e',7)]);
  art+=stoneAt(9.4,19.7,1)+stoneAt(7.8,20.9,1.25)+lines([[8.75,20.9],[9.1,20.85],[9.45,20.8]].map(([x,y])=>[[x-.1,y-.2,.8],[x+.15,y+.1,.6],[x+.35,y+.6,.1]]),tone('#dcecee',glow?1.35:1),.26)+stoneAt(8.6,22.9,.8);
  art+=form(cube(14.2,22.1,1.9,3.6,.35,.3,timber))+lines([22.5,23.1,23.7,24.3,24.9].map(y=>[[14.25,y,.67],[16.05,y,.67]]),tone(beam),.08)+lines([[[16.1,22.1,1.35],[16.1,25.7,1.35]],[[16.1,22.1,.5],[16.1,22.1,1.4]],[[16.1,23.9,.5],[16.1,23.9,1.4]],[[16.1,25.7,.5],[16.1,25.7,1.4]],[[14.2,22.1,1.35],[14.2,25.7,1.35]],[[14.2,25.7,.5],[14.2,25.7,1.4]]],tone(timber),.2);
  art+=stoneAt(19,27.4,.75)+stoneAt(25.8,27,.95)+stoneAt(27,26.3,.6);
  // Pines and planters, the fire ring with its benches, and tables with shades.
  const fir=(x,y,s=1)=>{const at=k=>[x,y,k*s];return panes([oval(x+1*s,y-.3*s,1.5*s,1*s,.03,10)],shadow)+line([at(0),at(.9)],tone(beam),.4*s)+[[1.5,.6,2.6],[1.15,1.9,3.8],[.78,3.1,5]].map(([r,a,b])=>form(ring(x,y,[r*s,r*s],a*s,[.03,.03],b*s,'#3f7052',{n:9}))).join('')};
  const shade=(x,y,c)=>panes([oval(x+.5,y-.2,1.2,.85,.04,10)],shadow)+panes([oval(x,y,.75,.55,.85,10)],tone('#8a6a4a'))+line([[x,y,0],[x,y,2.4]],tone('#e9e6da'),.18)+form(cone(x,y,1.45,2.2,.85,i=>i%2?'#ece1c8':c,8));
  const fire=(x,y)=>panes([oval(x,y,2.5,1.8,.04,18)],tone('#a5967c'))+(glow?panes([oval(x,y,2.1,1.5,.05,16)],'#d98d4a'):'')+form([...ring(x,y,[1,.8],0,[1,.8],.7,stone,{n:12}),disc(x,y,1,.8,.7,'#4a423c',12)])+panes([[[x-.45,y,.72],[x-.2,y,1.4],[x-.05,y,1.1],[x+.1,y,1.95],[x+.3,y,1.2],[x+.45,y,.72]]],glow?'#ffbb5c':tone('#e0903f'))+panes([[[x-.2,y+.02,.72],[x+.05,y+.02,1.35],[x+.22,y+.02,.72]]],glow?'#ffe9b0':tone('#f0c870'))+lines([[[x-2.2,y+.7,.5],[x-1.3,y+1.5,.5]],[[x+2.2,y+.7,.5],[x+1.3,y+1.5,.5]]],tone(timber),.46);
  const guest=(x,y,c,b)=>panes([oval(x+.3,y-.1,.45,.26,.04,8)],shadow)+line([[x,y,.1],[x,y,1]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,.9],[x,y,1.55]],tone(c,glow?1.4:1),.56)+line([[x,y,2.05],[x,y,2.1]],tone('#d9b08c',glow?1.35:1),.46)+(b?panes([patch(front(y+.05),x+.38,.35,.5,.6)],tone(b,glow?1.4:1)):'');
  const bits=[[11.6,18.2,fir(11.6,18.2,.8)],[5.6,24.6,fir(5.6,24.6,.95)],[3,27,fir(3,27,.75)],[36.8,18,fir(36.8,18,.8)],[44.4,23.6,fir(44.4,23.6,.95)],[46.4,20,fir(46.4,20,.65)],[32,23.6,fire(32,23.6)],[40.6,21,shade(40.6,21,'#b85c4c')],[40.2,25,shade(40.2,25,'#4f7f7a')],[36.9,25.4,shade(36.9,25.4,'#c79a48')],
   [22,21,guest(22,21,'#6f9ab5','#c79a48')],[23.2,21.4,guest(23.2,21.4,'#b5654a')],[27.4,21.8,guest(27.4,21.8,'#e6d9b8','#4f7f7a')],[29.4,26.6,guest(29.4,26.6,'#8d6a9a','#efe6cf')],[34.8,20.4,guest(34.8,20.4,'#d8a94e')],[12.4,27.4,guest(12.4,27.4,'#5f8a6a','#b85c4c')]].sort((a,b)=>near(a)-near(b));
  art+=bits.map(b=>b[2]).join('');
  // The parking lot.
  return art+[[0,'#4f7286'],[1,'#d9d4c8'],[3,'#5f7d63'],[5,'#8f3f38'],[6,'#c9ced0'],[8,'#e6e2d6'],[9,'#3d4449'],[11,'#b08a4a'],[13,'#7a8f9c'],[14,'#d9d4c8']].map(([i,c])=>car(2.9+i*2.9,29.5,c)).join('')+car(15,34.4,'#e6e2d6',true)+car(33,34.4,'#7b3f3a',true)}},
 // Hudson Gardens: the lily pond with its bridge, the rose garden, the garden
 // railway, the beehives, and the river trail along the side.
 hudson:{lot:[46,36],ground:'#7d9f5c',scale:1.4,draw({form,tone,glow,glass}){
  const dark=glow?'#ffd98a':glass,wood='#8a6042',path='#d6c6a4',white='#f1ece0';
  const curve=p=>p.flatMap((a,i)=>{const n=p.length,z=p[(i+n-1)%n],b=p[(i+1)%n],c=p[(i+2)%n];return [0,.25,.5,.75].map(t=>a.map((v,k)=>.5*(2*v+(b[k]-z[k])*t+(2*z[k]-5*v+4*b[k]-c[k])*t*t+(3*v-z[k]-3*b[k]+c[k])*t*t*t)))});
  // The river and the trail beside it.
  const flow=t=>2.1+.5*Math.sin(t*.24),side=(o,z)=>Array.from({length:19},(_,i)=>[flow(i*2)+o,i*2,z]),strip=(a,b,z)=>[...side(a,z).map(p=>[Math.max(0,p[0]),p[1],p[2]]),...side(b,z).reverse()];
  let art=paint(strip(-3,1.9,.02),tone('#c2b086'))+paint(strip(-3,1.4,.03),glow?'#2f7a90':tone('#4b8fa3'))+lines([[2,5],[1,12.4],[2.2,19],[1.3,26],[2.3,32.6]].map(([x,y])=>[[x,y,.05],[x+.2,y+1.7,.05]]),tone('#a9d3da',glow?1.3:1),.14)+paint(strip(3,4.5,.03),tone(path));
  // Paths between the gardens.
  const walk=(p,w=1.5)=>lines([p.map(([x,y])=>[x,y,.03])],tone(path),w);
  art+=walk([[6.7,8],[8,7.4],[13,6.4],[19,6.6],[24,7.6],[27,10.4],[29,13]])+walk([[24,7.6],[23.8,12],[23.4,17],[21.6,21.6],[21.8,27],[23.8,35.1]])+walk([[21.6,21.6],[14,21.8],[6.3,22.4]])+walk([[23.4,17],[27,17.6]])+walk([[22,28],[30,29.4],[45.1,29.2]],1.4);
  art+=grove([[7.4,2,.95],[11.6,2.6,.8],[15,1.6,.85],[28.6,1.8,.8],[42.8,2.2,.95],[8,4.8,.6]],tone);
  // The visitor house with its porch.
  art+=panes([[[26.4,5.6,.03],[28.4,4.9,.03],[28.4,1.6,.03],[26.4,1.4,.03]]],shadow)+form(cube(17,1.2,9.4,4.4,0,3.2,'#cdb48c'))+form(cube(16.95,5.6,9.5,.08,0,.9,'#a2968a'))+panes([...grid(front(5.72),17.4,1.1,3,1.5,2,1,.72,1),...grid(front(5.72),23,1.1,3,1.5,2,1,.72,1),patch(front(5.72),21,.05,1.4,2.5),...grid(right(26.43),1.7,1.1,3.4,1.5,2,1,.6,1)],dark)+form(pitched(flat,16.4,6.2,10.6,5.6,3.2,2.3,'#55766c','#cdb48c'))+lines([[[19.6,7,0],[19.6,7,2.7]],[[23.8,7,0],[23.8,7,2.7]]],tone(white),.3)+form(pitched(flat,19,7.4,5.4,3,2.7,1.5,'#55766c',white,{across:true}));
  // The white tent for weddings, with three peaks.
  const peak=(x,y,r)=>form([...ring(x,y,[r,3.75],2.3,[r*.3,1.1],3.7,'#ece6d6',{n:4,from:Math.PI/4,to:Math.PI*2.25}),...ring(x,y,[r*.3,1.1],3.7,[.03,.03],5.4,'#f5f0e2',{n:4,from:Math.PI/4,to:Math.PI*2.25})]);
  art+=panes([[[32,8.6,.03],[43.6,8.6,.03],[44.8,8,.03],[44.8,3.6,.03],[33,3.6,.03]]],shadow)+paint([[31.6,3,.04],[43.2,3,.04],[43.2,8.4,.04],[31.6,8.4,.04]],glow?'#e8c98a':tone('#b8a98a'))+[33.6,37.4,41.2].map(x=>panes([oval(x,5.8,1.15,.8,.9,14)],glow?'#fff0cc':tone('#f5f0e2'))).join('')+lines([31.7,35.5,39.3,43.1].flatMap(x=>[[[x,3.1,0],[x,3.1,2.3]],[[x,8.3,0],[x,8.3,2.3]]]),tone('#e4dcca',glow?1.2:1),.2)+[33.6,37.4,41.2].map(x=>peak(x,5.7,2.72)).join('');
  if(glow)art+=lines([[[31.7,8.4,2.2],[43.1,8.4,2.2]]],'#ffe6a8',.2);
  // The pond: a stone edge, lily pads with flowers, ducks and a fountain.
  const shore=[[7.6,13.2],[9.4,10],[13.4,9],[17.6,9.6],[20.4,11.8],[20.8,15],[18.8,17.8],[14.8,18.8],[10.4,18],[8,16]],pond=(k,z)=>curve(shore.map(([x,y])=>[14.2+(x-14.2)*k,13.9+(y-13.9)*k,z]));
  art+=paint(pond(1.08,.03),tone('#b3a68e'))+paint(pond(1,.04),glow?'#2c6d80':tone('#3f8193'))+paint(pond(.7,.05),glow?'#2f7a90':tone('#367486'))+lines([[[10.4,12.6,.06],[12.6,12.2,.06]],[[15.4,16.6,.06],[17.6,16,.06]]],tone('#a9d3da',glow?1.3:1),.14);
  const pad=(x,y,r)=>[[x,y,.07],...Array.from({length:11},(_,i)=>{const a=.35+i*.56;return [x+r*Math.cos(a),y+r*.72*Math.sin(a),.07]})],pads=[[9.6,14.8,.7],[10.8,15.8,.8],[12.2,16.6,.65],[9.9,16.2,.5],[17.6,12,.75],[18.7,13.2,.65],[16.6,11.2,.5],[13.6,17.3,.55],[11.6,14.9,.5],[18.8,14.8,.55],[13,10.6,.55]];
  art+=panes(pads.map(p=>pad(...p)),tone('#77a75c',glow?1.15:1))+pads.filter((_,i)=>i%2===0).map(([x,y],i)=>lines([[[x-.05,y-.1,.35],[x+.05,y-.1,.35]]],tone(i%2?'#f3e9dc':'#d99ab0',glow?1.3:1),.52)+lines([[[x,y-.1,.45],[x+.01,y-.1,.45]]],tone('#e3bd62',glow?1.3:1),.18)).join('');
  art+=panes([[[14.35,13.2,.1],[14.5,13.2,3],[14.8,13.2,3],[14.95,13.2,.1]]],glow?'#dff4f4':tone('#e6f2f2'))+lines([-1,-.5,.5,1].map(a=>[[0,2.9],[.25,3.05],[.6,2.7],[.9,1.8],[1.1,.12]].map(([u,z])=>[14.65+a*u,13.2,z])),glow?'#f4fbfb':tone('#f1f8f8'),.13);
  const duck=(x,y,m=1)=>panes([oval(x,y,.5,.3,.09,10)],tone('#8f7a5c'))+line([[x-.3*m,y,.3],[x+.2*m,y,.3]],tone('#a58c68',glow?1.3:1),.4)+line([[x+.38*m,y,.65],[x+.4*m,y,.66]],tone('#3f6b52',glow?1.4:1),.32)+line([[x+.56*m,y,.6],[x+.7*m,y,.58]],tone('#d8a94e'),.14);
  art+=duck(12.2,11.6)+duck(11,12)+duck(16.4,14.6,-1);
  // The arched bridge over the narrow end.
  const span=o=>Array.from({length:9},(_,i)=>{const t=i/8;return [19.6+o*.25,10.4+7*t,.35+1.5*Math.sin(Math.PI*t)]}),shift=(l,dx,dz)=>l.map(([x,y,z])=>[x+dx,y,z+dz]);
  const deck=span(0),far=shift(deck,-.9,0),close=shift(deck,.9,0);
  art+=panes([[[18.7,10.6,.06],[20.9,10.4,.06],[21.4,17,.06],[19.2,17.2,.06]]],shadow)+lines([shift(far,0,1.1),...far.filter((_,i)=>i%2===0).map(p=>[p,[p[0],p[1],p[2]+1.1]])],tone('#a5503c'),.2)+panes(deck.slice(1).map((p,i)=>[far[i],close[i],close[i+1],far[i+1]]),tone('#b98d62'))+lines(deck.slice(1,-1).map((p,i)=>[far[i+1],close[i+1]]),tone(wood),.1)+panes([[...close,...shift(close,0,-.35).reverse()]],tone('#8d3f30'))+lines([shift(close,0,1.1),...close.filter((_,i)=>i%2===0).map(p=>[p,[p[0],p[1],p[2]+1.1]])],tone('#b85c48'),.22);
  // The rose garden: four beds around a pavilion.
  const gx=34.6,gy=18.4,bed=(q,r,s)=>{const a=q*Math.PI/2+.2,b=(q+1)*Math.PI/2-.2,p=(r,t)=>[gx+r*Math.cos(t),gy+r*.82*Math.sin(t),.05],n=8;return [...Array.from({length:n+1},(_,i)=>p(r,a+(b-a)*i/n)),...Array.from({length:n+1},(_,i)=>p(s,b-(b-a)*i/n))]};
  art+=paint(oval(gx,gy,8.6,7.05,.03,32),tone(path))+panes([0,1,2,3].flatMap(q=>[bed(q,5.4,7.9),bed(q,2.6,4.5)]),tone('#5f8a4a'));
  const roses=['#c1524e','#e3a0a8','#f0e2c8','#d9964f'].map(c=>[c,[]]);
  [0,1,2,3].forEach(q=>[[3.1,3],[4,4],[5.9,6],[6.7,7],[7.5,8]].forEach(([r,n],k)=>{for(let i=0;i<n;i++){const t=q*Math.PI/2+.3+(Math.PI/2-.6)*(i+.5)/n,x=gx+r*Math.cos(t),y=gy+r*.82*Math.sin(t);roses[(q+(k>1?1:0)+(i%3===0?1:0))%4][1].push([[x,y,.5],[x+.01,y,.5]])}}));
  art+=lines(roses.flatMap(r=>r[1]).map(([p])=>[[p[0]+.1,p[1],.25],[p[0]+.11,p[1],.25]]),tone('#457040',glow?1.1:1),.85)+roses.map(([c,l])=>lines(l,tone(c,glow?1.25:1),.56)).join('');
  const posts=Array.from({length:6},(_,i)=>i*Math.PI/3+.3),post=a=>[gx+1.7*Math.cos(a),gy+1.45*Math.sin(a)];
  art+=panes([oval(gx+1,gy-.5,2.4,1.8,.06,14)],shadow)+form([...ring(gx,gy,[2.1,1.8],.03,[2.1,1.8],.4,'#c9bda6',{n:12}),disc(gx,gy,2.1,1.8,.4,'#ddd2ba',12)])+lines(posts.map(a=>[[...post(a),.4],[...post(a),3.1]]),tone(white,glow?1.2:1),.24)+form(ring(gx,gy,[2.3,2],3.1,[.05,.05],4.9,'#55766c',{n:6,from:.3,to:.3+2*Math.PI}))+line([[gx,gy,4.8],[gx,gy,5.5]],tone(white),.16);
  // Trellises with climbing roses at two ends of the walk.
  const hoop=(x,y,c)=>{const p=o=>Array.from({length:9},(_,i)=>{const a=Math.PI*i/8;return [x+o,y-1.1*Math.cos(a),1.7+1.2*Math.sin(a)]});return lines([[[x,y-1.1,0],...p(0),[x,y+1.1,0]]],tone('#5f8a4a'),.6)+lines(p(.1).filter((_,i)=>i%2).concat([[x+.1,y+1.1,.7],[x+.1,y+1.1,1.4]]).map(q=>[q,[q[0]+.01,q[1],q[2]]]),tone(c,glow?1.25:1),.42)};
  art+=hoop(25.6,17.6,'#e3a0a8')+hoop(26.7,17.7,'#e3a0a8');
  // The garden railway: a loop around a small hill with a tunnel and a village.
  const rx=12.6,ry=28,loop=(r,z=.12)=>Array.from({length:41},(_,i)=>{const a=i*Math.PI/20;return [rx+r*Math.cos(a)*1.32,ry+r*Math.sin(a)*.95,z]});
  art+=paint(loop(5.5,.03),tone('#b7a382'))+paint(loop(4.1,.04),tone('#6f9a50'))+lines(Array.from({length:44},(_,i)=>{const a=i*Math.PI/22,p=r=>[rx+r*Math.cos(a)*1.32,ry+r*Math.sin(a)*.95,.08];return [p(4.42),p(5.18)]}),tone('#6b4e35'),.16)+lines([loop(4.6),loop(5)],tone('#c3c9c9'),.1);
  const mound=(x,y,r,h,c)=>form([...ring(x,y,[r,r*.8],.05,[r*.72,r*.58],h*.6,c,{n:12}),...ring(x,y,[r*.72,r*.58],h*.6,[r*.3,r*.24],h,c,{n:12}),disc(x,y,r*.3,r*.24,h,c,12)]);
  art+=mound(12,26.6,2.7,1.9,'#8a9a5c')+[[10,28.6,'#c1694f'],[12.6,30,'#d8b56a'],[15.2,28.8,'#6f94a5']].map(([x,y,c])=>form(cube(x,y,1.1,.9,.04,.8,'#efe6cf'))+form(pitched(flat,x-.12,y+1.02,1.34,1.14,.84,.6,c,'#efe6cf'))+panes([patch(front(y+.93),x+.35,.1,.35,.5)],dark)).join('')+grove([[14.2,27,.34],[9.2,27.4,.3],[16.4,27.4,.28]],tone,'#3f7052');
  // The train: an engine with a stack and three small cars.
  const coach=(a,c,first)=>{const x=rx+4.8*Math.cos(a)*1.32,y=ry+4.8*Math.sin(a)*.95,u=[-Math.sin(a)*1.32,Math.cos(a)*.95],n=Math.hypot(...u),f=frame(x,y,-Math.atan2(u[1]/n,u[0]/n));return form(block(f,-.75,.36,1.5,.72,.2,first?.55:.62,c,first?c:'#efe6cf'))+(first?form(block(f,.1,.36,.62,.72,.75,.55,c,'#3a4246'))+line([f(-.45,0,.7),f(-.45,0,1.4)],tone('#3a4246'),.26):'')};
  art+=[[1.02,'#b5533f',true],[.68,'#d8a94e'],[.34,'#4f7f7a'],[1.36,'#8d5a78']].map(([a,...r])=>[near([rx+4.8*Math.cos(a)*1.32,ry+4.8*Math.sin(a)*.95]),coach(a,...r)]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('');
  // Beehives in soft colors, and a patch of sunflowers.
  const hive=(x,y,c)=>panes([[[x+1.1,y+.9,.03],[x+1.8,y+.6,.03],[x+1.8,y,.03],[x+1.1,y,.03]]],shadow)+form([...cube(x,y,1.1,.9,.2,.65,c),...cube(x,y,1.1,.9,.85,.6,'#efe6cf'),...cube(x-.08,y-.08,1.26,1.06,1.45,.2,'#c9d0cf')])+panes([patch(front(y+.92),x+.25,.3,.6,.13)],tone('#4a3a30'));
  art+=paint([[26.6,30.8,.03],[36.4,30.8,.03],[36.4,34.8,.03],[26.6,34.8,.03]],tone('#8f9f5a'))+[['#d9a58e',28],['#8fb0b8',30.4],['#d8b86f',32.8]].map(([c,x])=>hive(x,31.3,c)).join('')+[['#a9bd8c',29.2],['#cf9fa8',31.6],['#8fb0b8',34]].map(([c,x])=>hive(x,33.2,c)).join('');
  const sun=[];for(let r=0;r<3;r++)for(let i=0;i<6;i++)sun.push([38.8+i*1.12+(r%2)*.5,31+r*1.35,2+((i*3+r*5)%4)*.16]);
  art+=paint([[37.8,30.4,.03],[45.6,30.4,.03],[45.6,34.9,.03],[37.8,34.9,.03]],tone('#8a6a48'))+[0,1,2].map(r=>{const row=sun.slice(r*6,r*6+6);return lines(row.map(([x,y,z])=>[[x,y,0],[x,y,z]]),tone('#5f8a42',glow?1.15:1),.2)+lines(row.flatMap(([x,y,z])=>[[[x-.38,y,z*.5],[x,y,z*.4],[x+.38,y,z*.52]]]),tone('#6f9a4c',glow?1.15:1),.24)+lines(row.map(([x,y,z])=>[[x,y,z],[x+.01,y,z]]),tone('#d8a63f',glow?1.25:1),.98)+lines(row.map(([x,y,z])=>[[x+.03,y,z],[x+.04,y,z]]),tone('#5f4030',glow?1.3:1),.44)}).join('');
  // A cyclist on the trail, visitors, and lamps by the path.
  const rider=(x,y,c)=>{const p=(v,z)=>[x,y+v,z],wheel=v=>Array.from({length:13},(_,i)=>p(v+.5*Math.cos(i*Math.PI/6),.52+.5*Math.sin(i*Math.PI/6)));return lines([wheel(-.75),wheel(.75)],tone('#2f363a',glow?1.6:1),.13)+lines([[p(-.75,.52),p(-.15,1.15),p(.55,1.15),p(.75,.52)],[p(0,.5),p(-.15,1.25)],[p(0,.5),p(.55,1.15)]],tone('#b5533f'),.16)+lines([[p(-.1,1.35),p(.2,.9),p(.05,.45)]],tone('#3d4a52',glow?1.4:1),.26)+line([p(-.15,1.4),p(.3,2.05)],tone(c,glow?1.4:1),.46)+line([p(.3,1.95),p(.6,1.3)],tone('#d9b08c'),.15)+line([p(.42,2.55),p(.43,2.55)],tone('#e6e2d6',glow?1.2:1),.5)};
  const guest=(x,y,c)=>panes([oval(x+.3,y-.1,.45,.26,.04,8)],shadow)+line([[x,y,.1],[x,y,1]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,.9],[x,y,1.55]],tone(c,glow?1.4:1),.56)+line([[x,y,2.05],[x,y,2.1]],tone('#d9b08c',glow?1.35:1),.46);
  const lamp=(x,y)=>line([[x,y,0],[x,y,2.6]],tone('#3a4246'),.18)+line([[x,y,2.8],[x,y,2.85]],glow?'#fff0c2':tone('#e9ebe4'),.62);
  art+=rider(flow(26)+3.7,26,'#6f9ab5')+[[24.6,9.4,'#b5654a'],[25.2,20.4,'#6f9ab5'],[21.4,24.8,'#d8a94e'],[19.8,30.4,'#8d6a9a'],[36.6,28,'#5f8a6a'],[37.6,28.3,'#e6d9b8']].map(g=>guest(...g)).join('')+lamp(22.6,19.6)+lamp(24.2,31.6);
  return art+grove([[24.8,24.8,.75],[27.4,26.6,.6],[43.8,12.6,.85],[42.9,24.4,.75],[6.4,33.8,.75],[19.4,34,.7],[6.6,24.4,.5]],tone)}},
 // Downtown Littleton: the old courthouse with its dome, Main Street with the
 // town hall, the depot, and a light rail train at the station.
 littleton:{lot:[52,34],ground:'#a39d90',scale:1.45,draw({form,tone,glow,glass,shop,car}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,cream='#e3d5b8',brick='#a8614a',yellow='#cdb07c',copper='#6d9a8c',roof='#96938b';
  // The lawn of the courthouse, Main Street and the bed of the tracks.
  let art=form([[[[0,0,.02],[14.4,0,.02],[14.4,14.6,.02],[0,14.6,.02]],'#7d9f5c',up]])+paint([[0,16,.02],[52,16,.02],[52,21.4,.02],[0,21.4,.02]],tone('#6d7275'))+lines(Array.from({length:13},(_,i)=>[[1+i*4,18.7,.04],[3+i*4,18.7,.04]]),tone('#d9cfae'),.16)+paint([[0,14.6,.02],[52,14.6,.02],[52,16,.02],[0,16,.02]],tone('#c9bda6'))+paint([[0,21.4,.02],[52,21.4,.02],[52,22.6,.02],[0,22.6,.02]],tone('#c9bda6'))+panes([0,1,2,3,4].map(i=>[[14.9+i*.62,16.1,.05],[15.2+i*.62,16.1,.05],[15.2+i*.62,21.3,.05],[14.9+i*.62,21.3,.05]]),tone('#d9d9d2'));
  art+=paint([[5.2,10,.03],[8.4,10,.03],[8.4,14.6,.03],[5.2,14.6,.03]],tone('#c9bda6'))+panes([[[12.4,9,.03],[14.4,8.2,.03],[14.4,2,.03],[12.4,2.4,.03]],[[49.8,13.8,.03],[52,13,.03],[52,5.6,.03],[49.8,6,.03]]],shadow)+grove([[1.4,1.6,.7],[13.2,1.4,.6]],tone);
  // The courthouse: pale brick on stone, tall windows, columns and the dome.
  art+=form(cube(1.8,3,10.2,6.4,0,1.2,'#a2968a'))+form(cube(2,3.2,9.8,6,1.2,5.4,yellow))+form(cube(1.8,3,10.2,6.4,6.2,.7,cream,roof));
  art+=panes([...[0,1,3,4].flatMap(i=>[patch(front(9.23),2.5+i*1.95,1.8,.9,1.6),arch(front(9.23),2.5+i*1.95,4,.9,1.8)]),...[0,1,2].flatMap(i=>[patch(right(11.83),3.8+i*1.9,1.8,.9,1.6),arch(right(11.83),3.8+i*1.9,4,.9,1.8)])],dark);
  art+=form(cube(5,9.2,3.8,1.8,0,1.2,'#b8ab98'))+form([0,1,2].flatMap(i=>cube(5.2,11+i*.45,3.4,.45,0,.9-i*.3,'#c5b9a6')))+panes([patch(front(9.25),6.2,1.25,1.4,2.8)],dark)+form([5.5,6.9,8.3].flatMap(x=>drum(x,10.5,.27,1.2,3.6,'#efe6d0',{n:8})))+form(cube(5,9.4,3.8,1.6,4.8,.7,cream))+form(pitched(flat,4.9,11.1,4,2,5.5,1.2,'#8d8a80',cream,{across:true}));
  art+=form(cube(4.9,4.2,4,4,6.9,.8,cream))+form(drum(6.9,6.2,1.75,7.7,1.9,yellow,{n:14}))+panes([-.45,.1,.65,1.2,1.75].map(a=>{const w=.16,p=(t,z)=>[6.9+1.78*Math.cos(a+t),6.2+1.78*Math.sin(a+t),z];return [p(w,7.95),p(-w,7.95),p(-w,9.2),p(w,9.2)]}),dark)+form([...drum(6.9,6.2,2,9.6,.3,cream,{n:14}),disc(6.9,6.2,2,2,9.9,cream,14)])+form([[1.8,0],[1.68,.7],[1.36,1.3],[.85,1.75],[.35,1.95]].slice(0,-1).flatMap((a,i)=>{const b=[[1.8,0],[1.68,.7],[1.36,1.3],[.85,1.75],[.35,1.95]][i+1];return ring(6.9,6.2,[a[0],a[0]],9.9+a[1],[b[0],b[0]],9.9+b[1],copper,{n:14})}))+form([...drum(6.9,6.2,.36,11.8,.8,cream,{n:8}),...cone(6.9,6.2,.46,12.6,.8,copper,8)]);
  art+=grove([[2.6,12.4,.75],[11.4,12.6,.75]],tone);
  // Main Street: brick fronts around the white town hall with its three arches.
  art+=[[15.4,5.4,6,brick,'#4d6f7c',2],[20.8,5,5.1,'#c9a679','#a5483d',2],[25.8,5.2,6.2,'#8d5a48','#c79a48',2]].map(([x,w,h,c,a,n])=>shop(flat,x,14.4,w,8,h,c,{awning:a,floors:n,arched:c===brick,roof,trim:cream})).join('');
  const hx=31.2,hw=8.4,hz=7.6;
  art+=form(cube(hx,5.4,hw,9.2,0,hz,'#e6dcc4',roof))+form(cube(hx-.1,14.5,hw+.2,.2,0,.7,'#b3a894'))+panes([0,1,2].map(i=>arch(front(14.63),hx+.75+i*2.4,.1,2,3.2)),dark)+lines([0,1,2].map(i=>[[hx+.75+i*2.4,14.66,.1],...arch(front(14.66),hx+.75+i*2.4,.1,2,3.2,10).slice(2),[hx+2.75+i*2.4,14.66,.1]]),tone('#b99f73'),.3);
  art+=panes([0,1,2,3,4].map(i=>arch(front(14.63),hx+.8+i*1.44,4.7,.98,1.6)),dark)+lines([[[hx+.3,14.68,3.72],[hx+hw-.3,14.68,3.72]]],tone('#b99f73'),.2)+onSign('TOWN HALL',hx+1.05,14.7,3.92,.48,.3,glow?'#f4ead0':tone('#6b4a34',.9),.15)+form([[[[hx-.4,15.2,hz-.4],[hx+hw+.4,15.2,hz-.4],[hx+hw+.4,13.9,hz+.7],[hx-.4,13.9,hz+.7]],'#b5654a',[0,1,1]],[[[hx-.4,15.2,hz-.4],[hx+hw+.4,15.2,hz-.4],[hx+hw+.4,15.2,hz-.65],[hx-.4,15.2,hz-.65]],cream,[0,1,0]],[[[hx+hw+.4,15.2,hz-.4],[hx+hw+.4,13.9,hz-.4],[hx+hw+.4,13.9,hz+.7]],'#a5583f',[1,0,0]]])+lines(Array.from({length:16},(_,i)=>[[hx-.1+i*.57,15.2,hz-.38],[hx-.1+i*.57,13.9,hz+.72]]),tone('#8f4a36'),.09);
  art+=[[39.8,4.8,5.2,'#b98a5e','#55785a',2],[44.6,5.2,6.4,brick,'#4d6f7c',2]].map(([x,w,h,c,a,n])=>shop(flat,x,14.4,w,8,h,c,{awning:a,floors:n,arched:c===brick,roof,trim:cream})).join('')+panes(grid(right(49.83),7.2,3.4,6.4,1.7,4,1,.42,1),dark)+form([...cube(17,8.4,1.8,1.4,6,.8,'#a7aaab','#c2c6c6'),...cube(41,8.4,1.8,1.4,5.2,.8,'#a7aaab','#c2c6c6'),...cube(34,8,2.4,1.6,hz,.8,'#a7aaab','#c2c6c6')]);
  // Lights over the street, lamps and trees along it, parked cars.
  const lamp=(x,y)=>line([[x,y,0],[x,y,3]],tone('#3a4246'),.2)+line([[x,y,3.2],[x,y,3.25]],glow?'#fff0c2':tone('#e9ebe4'),.66);
  art+=[20.4,30.4,39.6].map(x=>lamp(x,15.5)).join('')+[[21.4,16.9,'#4f7286',true],[27.4,16.9,'#d9d4c8',true],[41.4,16.9,'#8f3f38',true],[4,16.9,'#5f7d63',true]].map(c=>car(...c)).join('');
  const swag=x=>{const l=Array.from({length:11},(_,i)=>{const t=i/10;return [x,15.4+6.6*t,4.6-1.1*Math.sin(Math.PI*t)]});return line([[x,15.4,0],[x,15.4,4.7]],tone('#5b4638'),.16)+line(l,tone('#4a4f50'),.08)+lines(l.slice(1,-1).map(p=>[p,[p[0]+.01,p[1],p[2]]]),glow?'#ffe6a8':tone('#efe6cf'),glow?.4:.3)+line([[x,22,0],[x,22,4.7]],tone('#5b4638'),.16)};
  art+=swag(24.4)+swag(34.4)+swag(44.6);
  // The depot, of stone with a wide roof, and its garden.
  art+=paint([[0,22.6,.02],[52,22.6,.02],[52,25.4,.02],[0,25.4,.02]],tone('#b8ab8f'))+panes([[[11.6,25.2,.03],[13.4,24.6,.03],[13.4,22.8,.03],[11.6,22.8,.03]]],shadow)+form(cube(2.4,22.5,9,2.7,0,2.6,'#b0a08a'))+panes([...[3,4.7,8.2,9.9].map(x=>patch(front(25.23),x,.9,.9,1.2)),patch(front(25.23),6.2,.05,1.3,2.1),...grid(right(11.43),22.8,.9,2.2,1.2,2,1,.5,1)],dark)+form(pitched(flat,1.4,26,11,4.3,2.6,1.9,'#8d5a48','#8d5a48',{hip:2}))+form(cube(4.75,25.6,4.4,.2,2.75,1.05,'#2f4a57'))+onSign('DEPOT',5.35,25.84,2.97,.45,.3,on('#f4ead0'),.14);
  // The station: a platform with two shelters, its name and people waiting.
  art+=form(cube(15.6,23.2,34,2.4,0,.6,'#c2b8a6'))+lines([[[15.7,25.45,.63],[49.5,25.45,.63]]],tone('#d8b56a'),.26);
  const shelter=x=>lines([[[x+.3,23.6,.6],[x+.3,23.6,3]],[[x+5.7,23.6,.6],[x+5.7,23.6,3]]],tone('#4a565c'),.2)+panes([patch(front(23.62),x+.5,.9,5,1.7)],glow?'#ffe2a0':tone('#a9cdd2'))+lines([[[x+1.2,24.2,1.1],[x+4.8,24.2,1.1]]],tone('#8a6042'),.36)+lines([[[x+.3,25,.6],[x+.3,25,3]],[[x+5.7,25,.6],[x+5.7,25,3]]],tone('#4a565c'),.2)+form(cube(x-.2,23.1,6.4,2.3,3,.3,'#55766c','#6a8c81'));
  const person=(x,y,c,z=.6)=>line([[x,y,z],[x,y,z+.9]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,z+.8],[x,y,z+1.45]],tone(c,glow?1.4:1),.56)+line([[x,y,z+1.95],[x,y,z+2]],tone('#d9b08c',glow?1.35:1),.46);
  art+=shelter(19)+person(27,24.4,'#b5654a')+person(28.4,24.7,'#6f9ab5')+form(cube(30,23.9,7.6,.25,1.5,1.3,'#2f4a57'))+lines([[[30.6,24.2,.6],[30.6,24.2,1.5]],[[37,24.2,.6],[37,24.2,1.5]]],tone('#4a565c'),.2)+onSign('LITTLETON',30.55,24.18,1.78,.48,.38,on('#f4ead0'),.16)+person(39.4,24.6,'#d8a94e')+shelter(41.4)+person(48.8,24.4,'#8d6a9a');
  // The tracks and the train.
  const track=y=>paint([[0,y-1.7,.03],[52,y-1.7,.03],[52,y+1.7,.03],[0,y+1.7,.03]],tone('#8a8477'))+lines(Array.from({length:42},(_,i)=>[[.6+i*1.24,y-1.15,.06],[.6+i*1.24,y+1.15,.06]]),tone('#6b5a49'),.24)+lines([-.72,.72].map(o=>[[.2,y+o,.14],[51.8,y+o,.14]]),tone('#c3c9c9'),.17);
  art+=track(28)+track(31.8);
  const coach=(x,w,nose)=>{const a=26.7,b=29.3,h=3.2;let t=panes([[[x,b,.05],[x+w+.8,b-.3,.05],[x+w+.8,a-.6,.05],[x,a,.05]]],shadow)+form(cube(x+.4,a+.2,w-.8,2.2,.15,.6,'#2b3135'))+form(cube(x,a,w,2.6,.7,h-.7,'#e2e0d6','#d5dada'))+form([...cube(x+w*.2,a+.6,w*.22,1.4,h,.35,'#a7aeae','#bfc5c5'),...cube(x+w*.6,a+.6,w*.22,1.4,h,.35,'#a7aeae','#bfc5c5')]);
   t+=panes([patch(front(b+.02),x+.4,1.75,w-.8,.95)],glow?'#ffe2a0':tone('#2f3d45'))+lines(Array.from({length:Math.floor(w/1.6)},(_,i)=>[[x+1.2+i*1.6,b+.03,1.75],[x+1.2+i*1.6,b+.03,2.7]]),tone('#c9c8bf'),.13)+lines([[[x,b+.03,1.15],[x+w,b+.03,1.15]]],tone('#a5483d',glow?1.3:1),.42)+panes([.26,.7].map(k=>patch(front(b+.04),x+w*k,.75,1.4,2.05)),tone('#c1c4bd'))+panes([.26,.7].flatMap(k=>[patch(front(b+.05),x+w*k+.12,1.6,.5,1),patch(front(b+.05),x+w*k+.76,1.6,.5,1)]),glow?'#fff0c2':tone('#3b4a52'));
   return t+(nose?panes([patch((u,z)=>[x+w+.03,b-u,z],.3,1.75,2,1)],glow?'#ffe2a0':tone('#2f3d45'))+lines([[[x+w+.04,b-.45,1.15],[x+w+.04,b-.46,1.15]],[[x+w+.04,a+.45,1.15],[x+w+.04,a+.46,1.15]]],glow?'#fff6d8':tone('#efe6cf'),.42):panes([patch((u,z)=>[x+w+.03,b-u,z],.8,.8,1,2)],tone('#6f7a7e')))};
  art+=coach(16.4,12.6,false)+form(cube(29,27,1,2,.9,2,'#3a4246'))+coach(30,12.6,true);
  // Wires over the tracks, and trees at the edge.
  const mast=x=>line([[x,33.6,0],[x,33.6,5.4]],tone('#5b666b'),.24)+line([[x,33.6,5],[x,27.4,5]],tone('#5b666b'),.16);
  return art+lines([[[7,28,4.95],[26,28,4.95],[45.6,28,4.95]],[[7,31.8,4.95],[26,31.8,4.95],[45.6,31.8,4.95]]],tone('#4a565c'),.07)+[7,26,45.6].map(mast).join('')}},
 // Arapahoe Community College: concrete walls on the outline of its real
 // building in Littleton, its name along the top of the main wing, and the
 // round hall at the north doors, around a lawn that opens to the south.
 acc:{lot:[48,47],ground:'#7d9f5c',scale:1.45,draw({form,tone,glow,glass,box,car}){
  const dark=glow?'#ffd98a':glass,shade=tone('#4a4d4b'),concrete='#b8b1a0',pale='#c4bdac',roof='#9b988d',inner='#aca799',steel='#6f7c82',purple='#5f4f86',path=tone('#bdb6a6');
  // Paths, the parking lot on the east side and the drive along the south.
  let art=paint([[0,43,.02],[48,43,.02],[48,47,.02],[0,47,.02]],tone('#6d7275'))+paint([[43.6,0,.02],[48,0,.02],[48,43.1,.02],[43.6,43.1,.02]],tone('#6d7275'))+lines(Array.from({length:11},(_,i)=>[[2+i*4.2,45.1,.04],[3.9+i*4.2,45.1,.04]]),tone('#d9cfae'),.16)+
   lines(Array.from({length:15},(_,i)=>[[46.2,2+i*2.6,.04],[47.9,2+i*2.6,.04]]),tone('#dfe0d8'),.13)+paint([[10,24,.03],[25,24,.03],[25,27.4,.03],[20.6,27.4,.03],[20.6,43,.03],[17.2,43,.03],[17.2,27.4,.03],[10,27.4,.03]],path)+
   paint([[2.2,2,.03],[13,2,.03],[13,3.8,.03],[4.2,3.8,.03],[4.2,43,.03],[2.2,43,.03]],path)+paint([[17,.2,.03],[27,.2,.03],[27,3,.03],[17,3,.03]],path);
  // A wing of cast concrete: the seams between its panels, a low wall around
  // its roof, and rows of windows between fins only where it has some. A row
  // is where it starts and ends along the wall, its height, how tall and how
  // many windows.
  const wing=(x,y,w,d,h,{front:f=[],side:s=[]}={})=>{
   const F=(k,z)=>[x+k,y+d+.03,z],R=(k,z)=>[x+w+.03,y+k,z],seams=(at,long,by)=>lines([...Array.from({length:Math.ceil(h/1.3)-1},(_,i)=>[at(0,(i+1)*1.3),at(long,(i+1)*1.3)]),...Array.from({length:Math.max(0,Math.round(long/2.2)-1)},(_,i)=>{const k=long*(i+1)/Math.round(long/2.2);return [at(k,0),at(k,h)]})],tone(concrete,by),.09);
   const rows=(at,list,by)=>list.map(([u,v,z,tall,n])=>panes([patch(at,u,z,v-u,tall)],dark)+lines(Array.from({length:n+1},(_,i)=>[at(u+(v-u)*i/n,z),at(u+(v-u)*i/n,z+tall)]),tone(pale,by),.3)).join('');
   return form(cube(x,y,w,d,0,h,concrete,pale))+seams(F,w,.74)+seams(R,d,.52)+rows(F,f,.9)+rows(R,s,.64)+paint([[x+.35,y+.35,h+.01],[x+w-.35,y+.35,h+.01],[x+w-.35,y+d-.35,h+.01],[x+.35,y+d-.35,h+.01]],tone(roof));
  };
  const unit=(x,y,w,d,z,h=.9)=>form(cube(x,y,w,d,z,h,steel,'#8f9a9d'));
  art+=panes([[[30,21,.03],[35.4,18.9,.03],[35.4,4.2,.03],[30,6.6,.03]],[[42.5,41.8,.03],[45.8,40.6,.03],[45.8,18.8,.03],[42.5,20.3,.03]]],shadow);
  art+=grove([[1,5,.85],[1,14,.9],[7.4,4.6,.8],[34,1.6,.8],[39.4,3,.85],[38.4,9.4,.95],[40.4,15.6,.8]],tone);
  // The round hall stands out to the north, and its drum rises over the roof.
  art+=form(drum(21.6,7.4,4.9,0,7.8,concrete,{n:20,from:0,to:2*Math.PI}));
  art+=wing(6,8,6.7,8.4,3.4,{front:[[1,5.8,1.7,.8,4]]})+unit(8,10,2.4,2,3.4,.7);
  // The main wing. Its top stands out over the windows and carries the name.
  art+=wing(12.7,4,17.3,17.1,6.4,{front:[[.6,16.7,5.1,1.1,12],[5.7,14.5,3,1,6]],side:[[.6,15.9,5.1,1.1,12],[.6,15.9,3,1,12],[.6,15.9,.7,1.2,6]]});
  art+=form(cube(12.3,3.6,18.1,17.9,6.4,1.6,pale))+paint([[12.7,4,8.01],[30,4,8.01],[30,21.1,8.01],[12.7,21.1,8.01]],tone(roof))+lines([5,10,15].map(k=>[[30.43,3.6+k,6.4],[30.43,3.6+k,8]]),tone(concrete,.54),.09)+onSign('ARAPAHOE COMMUNITY COLLEGE',13.1,21.54,7.62,.43,.4,glow?'#fff2cf':tone('#30322f'),.2);
  art+=form([...drum(21.6,8.4,4.1,8,1.1,concrete,{n:22,from:-.8,to:2.8}),disc(21.6,8.4,4.1,4.1,9.1,pale,22),disc(21.6,8.4,3.6,3.6,9.11,roof,22)])+form([...drum(21.6,8.4,1.5,9.1,.5,pale,{n:14,from:-.8,to:2.8}),disc(21.6,8.4,1.5,1.5,9.6,glow?'!#ffdf9a':'#7fa3aa',14)])+form(cube(15,13,6.6,4.4,8,1,concrete,inner))+unit(24.4,13.6,2.2,3.4,8,1)+unit(16.4,14,2.4,1.8,9,.5)+line([[19.8,14.4,9],[19.8,14.4,10.4]],tone('#8b979b'),.3);
  // The south end of the main wing: a blank wall with two deep notches.
  art+=wing(12.6,21.1,5.4,3,4.8)+panes([[13.4,24.15],[15.6,24.15]].map(([x,y])=>[[x,y,0],[x+1.5,y,0],[x+1.5,y,1.7],[x+.55,y,1.7]]),shade)+unit(14,21.8,2.2,1.4,4.8,.6);
  // Doors to the lawn under a wide canopy, behind a low wall.
  art+=paint([[18.4,21.1,.03],[25,21.1,.03],[25,24.1,.03],[18.4,24.1,.03]],path)+panes([patch(front(21.14),19.2,.1,6,2)],glow?'#ffe6ae':tone('#4a6068'))+lines([20.4,21.6,22.8,24].map(x=>[[x,21.17,.1],[x,21.17,2.1]]),tone(concrete,.8),.13)+form(cube(18.4,21.1,7.6,2.1,2.3,.6,pale))+form([...cube(18.7,22.6,.5,.5,0,2.3,concrete),...cube(25.2,22.6,.5,.5,0,2.3,concrete)]);
  // The southeast block over its dark ground floor, with skylights in rows, and
  // its wing to the south.
  art+=wing(25,27.6,3,9.2,3.4)+wing(27.6,20.3,14.9,16.5,5,{side:[[.5,16,3.2,1,12],[.5,16,.3,1.6,8]]});
  art+=[0,1,2].flatMap(j=>[0,1,2,3].map(i=>form([...cube(29.4+i*3,22.4+j*3.4,1.9,1.5,5,.35,pale,glow?'!#ffdf9a':'#7fa3aa')]))).join('')+unit(30,32.6,4.6,2,5,1.1)+unit(37,32.4,2.6,2.4,5,.9);
  art+=panes([patch(front(36.86),28.2,.2,7.6,1.5)],glow?'#ffe6ae':shade)+lines([29.7,31.2,32.7,34.2].map(x=>[[x,36.88,.2],[x,36.88,1.7]]),tone(concrete,.84),.36);
  art+=wing(36.6,36.8,5.9,5,3.8,{side:[[.5,4.5,2,.9,4]]})+unit(38.4,38.4,2.2,1.6,3.8,.7);
  // Trees, geese and students on the lawn.
  art+=pines([[9.4,28.6,.95],[11.8,30.6,.75]],tone)+grove([[7,20.4,.9],[7.4,34.6,1],[8.4,40.4,.85],[14.6,39.4,.9],[25.2,39.8,.8],[29.6,40.4,.95],[33.8,40.8,.75]],tone);
  const goose=(x,y,f)=>line([[x-.3*f,y,.42],[x+.32*f,y,.42]],tone('#7a6b55',glow?1.3:1),.5)+line([[x+.4*f,y,.55],[x+.55*f,y,1.05],[x+.8*f,y,1.05]],tone('#23282a',glow?1.4:1),.18);
  art+=[[10.6,33.6,1],[12.6,34.6,-1],[11,36,1],[14,33,1],[14.6,35.6,1]].map(g=>goose(...g)).join('');
  const person=(x,y,c)=>line([[x,y,0],[x,y,.9]],tone('#3d4a52',glow?1.4:1),.34)+line([[x,y,.8],[x,y,1.45]],tone(c,glow?1.4:1),.56)+line([[x,y,1.95],[x,y,2]],tone('#d9b08c',glow?1.35:1),.46);
  art+=[[18.4,26,'#b5654a'],[19.7,26.4,'#6f9ab5'],[23.4,25.4,'#d0a24a'],[12.4,26,'#7d6a94'],[18.3,33,'#5f8f7a'],[19.4,37.6,'#b5654a'],[18.2,40.4,'#6f9ab5']].map(p=>person(...p)).join('');
  // Lamps along the path fly the college's purple.
  const lamp=(x,y)=>line([[x,y,0],[x,y,4]],tone('#3a4246'),.2)+paint([[x+.2,y,1.9],[x+1.3,y,1.9],[x+1.3,y,3.6],[x+.2,y,3.6]],tone(purple,glow?1.5:1))+line([[x,y,4.1],[x+.5,y,4.1]],glow?'#fff0c2':tone('#3a4246'),.5);
  return art+[[16.6,29],[21.2,35],[21.2,41.8]].map(l=>lamp(...l)).join('')+[[46,4.9,'#d9d4c8'],[46,10.1,'#a5483d'],[46,15.3,'#4f7286'],[46,20.5,'#d9d4c8'],[46,23.1,'#5f7d63'],[46,31,'#c79a48']].map(([x,y,c])=>box(x,y,1.8,1.1,.45,c,c,.15)+box(x+.4,y+.1,.9,.9,.36,'#2f3b40',c,.6)).join('')+[[7,43.4,'#4f7286',true],[30,43.4,'#efc04a',true]].map(c=>car(...c)).join('');
 }},
 // Centennial Airport: the control tower, the terminal, the museum hangar with
 // its old planes, rows of small hangars, and the runway in front.
 airfield:{lot:[54,40],ground:'#a3a26a',scale:1.4,draw({form,tone,glow,glass}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':glass,pale='#ddd8c9',concrete='#bcb8ab',asphalt='#5f676b',yellow=tone('#c9a84e',glow?1.4:1),mark=tone('#e6e5dc',glow?1.4:1);
  const oriented=(x,y,a,s)=>{const c=Math.cos(a),n=Math.sin(a);return (u,v,z=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z*s]};
  // Apron, taxiway, runway and the parking lot behind the terminal.
  let art=paint([[0,12.4,.02],[54,12.4,.02],[54,24,.02],[0,24,.02]],tone(concrete))+lines([4.5,9,13.5,18,22.5,27,31.5,36,40.5,45,49.5].map(x=>[[x,12.4,.03],[x,24,.03]]).concat([[[0,16.2,.03],[54,16.2,.03]],[[0,20,.03],[54,20,.03]]]),tone('#a8a497'),.1)+paint([[0,24,.02],[54,24,.02],[54,27,.02],[0,27,.02]],tone('#7d8486'))+paint([[42,27,.02],[46,27,.02],[47.6,31,.02],[40.4,31,.02]],tone('#7d8486'))+paint([[0,31,.02],[54,31,.02],[54,38,.02],[0,38,.02]],tone(asphalt));
  art+=lines([[[0,25.5,.04],[54,25.5,.04]],[[44,25.5,.04],[44,30.8,.04]]],yellow,.2)+lines([[[0,31.4,.04],[54,31.4,.04]],[[0,37.6,.04],[54,37.6,.04]]],mark,.16)+panes(Array.from({length:7},(_,i)=>[[9+i*6.6,34.3,.04],[12.2+i*6.6,34.3,.04],[12.2+i*6.6,34.7,.04],[9+i*6.6,34.7,.04]]).concat(Array.from({length:8},(_,i)=>[[1,31.95+i*.68,.04],[5.6,31.95+i*.68,.04],[5.6,32.3+i*.68,.04],[1,32.3+i*.68,.04]])),mark);
  art+=lines([30.4,38.6].flatMap(y=>Array.from({length:11},(_,i)=>[[2+i*5,y,.15],[2.01+i*5,y,.15]])),glow?'#fff0c2':tone('#e9ebe4'),glow?.42:.3)+lines([24.2,26.8].flatMap(y=>Array.from({length:9},(_,i)=>[[3+i*6,y,.15],[3.01+i*6,y,.15]])),glow?'#8fb6e0':tone('#7a9cc0'),glow?.36:.26);
  art+=paint([[8,.6,.02],[25.4,.6,.02],[25.4,3.4,.02],[8,3.4,.02]],tone('#6d7275'))+grove([[1.6,2,.75],[26.6,1.6,.65]],tone);
  // The tower: a pale shaft, a ring of glass and the cab on top.
  const tx=5,ty=8.6,cab=(r,z,R,h,c)=>ring(tx,ty,[r,r],z,[R,R],z+h,c,{n:8,from:Math.PI/8,to:Math.PI/8+2*Math.PI});
  art+=panes([[[6.6,9.6,.03],[12,7.4,.03],[12,6,.03],[6.6,7.6,.03]]],shadow)+form(cube(2.2,6.4,5.6,5,0,2.8,'#c9b08a',pale))+panes([...grid(front(11.43),2.6,.8,4.8,1.4,4,1,.72,1)],dark)+form(cube(tx-1.35,ty-1.35,2.7,2.7,2.8,10.4,pale))+form([...cube(tx-.5,ty+1.35,1,.1,2.8,10.4,'#7f959c')])+panes(Array.from({length:6},(_,i)=>patch(right(tx+1.38),ty-.4,4+i*1.5,.8,.7)),dark);
  art+=form(cab(1.9,13.2,2.5,1,'#c9b08a'))+form(cab(2.5,14.2,2.5,.5,pale))+form(cab(2.35,14.7,2.9,2,glow?'!#ffdf9a':'#7fb3bd'))+lines(Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return [[tx+2.35*Math.cos(a),ty+2.35*Math.sin(a),14.7],[tx+2.9*Math.cos(a),ty+2.9*Math.sin(a),16.7],Math.sin(a)*.85+Math.cos(a)*.53]}).filter(l=>l[2]>-.2).map(l=>l.slice(0,2)),tone('#4a565c'),.2)+form([...cab(3.1,16.7,3.1,.5,'#4a565c'),[Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return [tx+3.1*Math.cos(a),ty+3.1*Math.sin(a),17.2]}),'#8b979b',up]])+form(drum(tx,ty,.8,17.2,.8,pale,{n:8}))+form([disc(tx,ty,.8,.8,18,'#c3ccca',8)])+lines([[[tx-.4,ty,18],[tx-.4,ty,20.4]],[[tx+.5,ty,18],[tx+.5,ty,19.6]]],tone('#c3cac8'),.14)+line([[tx,ty,18.3],[tx,ty,18.35]],on('#c9584a'),.5);
  // The terminal with a glass front and a curved roof.
  const bow=(x,w,y,d,z,h,n=8)=>{const p=i=>{const t=i/n;return [x+w*t,z+h*Math.sin(Math.PI*t)]};return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[a,y,b],[c,y,e],[c,y+d,e],[a,y+d,b]],i%2?'#8fa0a3':'#9babad',[b-e,0,c-a]]})},gable=(x,w,y,z,h,c,n=12)=>[Array.from({length:n+1},(_,i)=>[x+w*i/n,y,z+h*Math.sin(Math.PI*i/n)]),c,[0,1,0]];
  art+=panes([[[22,11.4,.03],[24.4,10.6,.03],[24.4,5,.03],[22,5.4,.03]]],shadow)+form(cube(10,5,12,6.4,0,3.8,'#c9a679','#8f8b82'))+panes([...grid(front(11.43),10.4,.2,11.2,2.2,8,1,.88,1)],dark)+panes(grid(right(22.03),5.6,1,5.2,1.6,4,1,.7,1),dark)+form(cube(9.8,4.8,12.4,6.8,3.6,.6,pale,'#a7a59b'))+onSign('CENTENNIAL',10.9,11.64,3.02,.7,.4,on('#f4efdf'),.2)+form(cube(13.4,6.6,5,3,4.2,1.4,'#c9b08a'))+panes(grid(front(9.63),13.8,4.4,4.2,.9,4,1,.8,1),dark);
  art+=form([...cube(9.4,11.8,13.2,1.6,2.45,.2,pale)])+lines([10,14,18,22].map(x=>[[x,13.2,0],[x,13.2,2.45]]),tone('#8b979b'),.2);
  // A light plane with its wing on top, a jet, and an old fighter. Each has its
  // nose along its heading.
  const plane=(x,y,a,c,s=1)=>{const p=oriented(x,y,a,s),b=[[-2.6,0,1.05],[-1.2,0,1.05],[.8,0,1.05],[1.7,0,.95]];
   return panes([[p(.75,-3.1,.02),p(.75,3.1,.02),p(-.15,3.1,.02),p(-.15,-3.1,.02)],[p(1.9,-.3,.02),p(1.9,.3,.02),p(-2.8,.2,.02),p(-2.8,-.2,.02)]].map(q=>q.map(([u,v])=>[u+.5,v-.2,.05])),shadow)+lines([[p(1.3,0,.8),p(1.35,0,.2)],[p(-.1,0,.7),p(-.2,.75,.2)],[p(-.1,0,.7),p(-.2,-.75,.2)]],tone('#4a5257'),.14*s)+lines([[1.35,0],[-.2,.75],[-.2,-.75]].map(([u,v])=>[p(u,v,.2),p(u+.01,v,.2)]),tone('#2f363a'),.4*s)+
    panes([[p(-2.1,-1.15,1.15),p(-2.1,1.15,1.15),p(-2.65,1,1.15),p(-2.65,-1,1.15)]],tone('#e6e3d8',glow?1.2:1))+line([p(-2.5,0,1.12),p(-1,0,1.06)],tone('#d9d6ca',glow?1.2:1),.5*s)+line(b.slice(1).map(q=>p(...q)),tone('#efece2',glow?1.2:1),.95*s)+line([p(-2.4,0,1),p(1.6,0,.86)],tone(c,glow?1.25:1),.2*s)+
    panes([[p(-1.75,0,1.15),p(-2.4,0,2.35),p(-2.85,0,2.35),p(-2.7,0,1.1)]],tone(c,glow?1.25:1))+line([p(.35,0,1.5),p(.85,0,1.42)],glow?'#ffe2a0':tone('#35505a'),.5*s)+
    panes([[p(.75,-3.2,1.85),p(.75,3.2,1.85),p(-.2,3.1,1.85),p(-.2,-3.1,1.85)]],tone('#f3f0e6',glow?1.2:1))+panes([[p(.75,-3.2,1.86),p(.75,-2.4,1.86),p(-.2,-2.4,1.86),p(-.2,-3.1,1.86)],[p(.75,3.2,1.86),p(.75,2.4,1.86),p(-.2,2.4,1.86),p(-.2,3.1,1.86)]],tone(c,glow?1.25:1))+lines([[p(2.02,-.55,.55),p(2.02,.55,1.35)]],tone('#3a4246'),.16*s)+line([p(1.85,0,.95),p(2.05,0,.95)],tone(c),.36*s)};
  const jet=(x,y,a,c,s=1)=>{const p=oriented(x,y,a,s);
   return panes([[p(1.2,0,.02),p(-1.1,4.2,.02),p(-2,4.2,.02),p(-1,0,.02),p(-2,-4.2,.02),p(-1.1,-4.2,.02)],[p(4.4,0,.02),p(3.4,.55,.02),p(-4,.4,.02),p(-4,-.4,.02),p(3.4,-.55,.02)]].map(q=>q.map(([u,v])=>[u+.6,v-.25,.05])),shadow)+lines([[p(2.9,0,.9),p(2.9,0,.25)],[p(-.6,.9,.8),p(-.6,.9,.25)],[p(-.6,-.9,.8),p(-.6,-.9,.25)]],tone('#4a5257'),.2*s)+lines([[2.9,0],[-.6,.9],[-.6,-.9]].map(([u,v])=>[p(u,v,.25),p(u+.01,v,.25)]),tone('#2f363a'),.5*s)+
    panes([[p(1.3,0,.85),p(-1,4.4,1.05),p(-1.8,4.4,1.05),p(-1.1,0,.85),p(-1.8,-4.4,1.05),p(-1,-4.4,1.05)]],tone('#d5d6cf',glow?1.2:1))+line([p(-3.9,0,1.65),p(-2.4,0,1.42)],tone('#e2e0d6',glow?1.2:1),.8*s)+line([p(-2.6,0,1.4),p(3.4,0,1.35)],tone('#f1eee4',glow?1.2:1),1.45*s)+line([p(3.4,0,1.33),p(4.2,0,1.2)],tone('#f1eee4',glow?1.2:1),.85*s)+line([p(-3.4,0,1.3),p(3.9,0,1.02)],tone(c,glow?1.25:1),.24*s)+
    lines([-1.4,-.6,.2,1,1.8].map(u=>[p(u,.45,1.62),p(u+.18,.45,1.62)]),glow?'#ffe2a0':tone('#35505a'),.32*s)+panes([[p(2.9,.3,1.98),p(3.6,.3,1.62),p(3.6,-.3,1.62),p(2.9,-.3,1.98)]],glow?'#ffe2a0':tone('#35505a'))+lines([[p(-2.7,.95,1.75),p(-1.4,.95,1.75)],[p(-2.7,-.95,1.75),p(-1.4,-.95,1.75)]],tone('#c1c6c2',glow?1.2:1),.72*s)+
    panes([[p(-2.6,0,1.8),p(-3.7,0,3.6),p(-4.5,0,3.6),p(-3.9,0,1.6)]],tone(c,glow?1.25:1))+panes([[p(-3.6,0,3.62),p(-4.4,1.7,3.62),p(-4.9,1.7,3.62),p(-4.6,0,3.62),p(-4.9,-1.7,3.62),p(-4.4,-1.7,3.62)]],tone('#e6e3d8',glow?1.2:1))};
  // The museum hangar: an arched roof, wide open doors and a plane inside.
  const mx=27.4,mw=12.6;
  art+=panes([[[mx+mw,12,.03],[mx+mw+3,10.8,.03],[mx+mw+3,3,.03],[mx+mw,3.6,.03]]],shadow)+form(cube(mx,3,mw,9,0,3.4,'#7f959c'))+form(bow(mx-.3,mw+.6,2.8,9.4,3.4,3.8,12))+form([gable(mx,mw,12.02,3.4,3.7,'#93a5a9')])+lines([Array.from({length:13},(_,i)=>[mx-.3+(mw+.6)*i/12,12.2,3.4+3.8*Math.sin(Math.PI*i/12)])],tone(pale),.32);
  art+=panes([patch(front(12.04),mx+1.3,.02,mw-2.6,3.7)],glow?'#e8b964':tone('#3f4a4e'))+panes([[[mx+1.3,12.05,.02],[mx+mw-1.3,12.05,.02],[mx+mw-2.2,12.05,1.2],[mx+2.2,12.05,1.2]]],glow?'#f3cf88':tone('#6c7678'))+plane(mx+6.3,12.6,Math.PI/2,'#a5483d',.86)+form([...cube(mx+.3,12.05,1.1,.2,0,3.75,pale),...cube(mx+mw-1.4,12.05,1.1,.2,0,3.75,pale)])+onSign('WINGS',mx+3.5,12.24,4.5,.84,.6,on('#f4efdf'),.27);
  // Rows of small hangars on the right.
  const row=(y,c)=>panes([[[52.6,y+4,.03],[54,y+3.5,.03],[54,y+.4,.03],[52.6,y+.6,.03]]],shadow)+form(cube(42,y,10.6,4,0,2.2,pale))+panes([0,1,2,3].map(i=>patch(front(y+4.03),42.3+i*2.6,.04,2.2,1.75)),tone(c))+lines([0,1,2,3].flatMap(i=>[.45,.9,1.35].map(z=>[[42.35+i*2.6,y+4.05,z],[44.45+i*2.6,y+4.05,z]])),tone('#3f4c50',.95),.07)+form(pitched(flat,41.7,y+4.3,11.2,4.6,2.2,1.1,'#8b979b',pale));
  art+=row(1.2,'#7f959c')+row(7,'#a87a5c');
  // Cars at the terminal, the planes on the apron, a fuel truck.
  const truck=(x,y)=>panes([[[x,y+1.6,.03],[x+5.4,y+1.4,.03],[x+5.4,y-.4,.03],[x,y-.2,.03]]],shadow)+form(cube(x,y,4.6,1.5,.2,.5,'#3a4246'))+form(cube(x+3.3,y,1.3,1.5,.5,1.4,'#b85c4c'))+panes([patch(right(x+4.63),y+.15,1.1,1.2,.65),patch(front(y+1.53),x+3.6,1.1,.8,.65)],tone('#35505a'))+line([[x+.55,y+.75,1.35],[x+2.6,y+.75,1.35]],tone('#e6e3d8',glow?1.2:1),1.25)+line([[x+.4,y+.75,1.1],[x+2.75,y+.75,1.1]],tone('#b85c4c'),.18);
  const fleet=[[4.6,19.4,plane(4.6,19.4,.9,'#4f7f8c')],[12.4,18.4,plane(12.4,18.4,.9,'#a5483d')],[20.2,19.4,plane(20.2,19.4,.9,'#c79a48')],[43.4,17.6,plane(43.4,17.6,.7,'#55785a')],[50.4,19.6,plane(50.4,19.6,.7,'#5f7d9c')],[32,18.6,jet(32,18.6,.35,'#3f5f7f',.98)],[41,21.6,truck(38.2,21.2)]].sort((a,b)=>near(a)-near(b));
  art+=fleet.map(f=>f[2]).join('');
  // One plane on the runway, the windsock and the sign for the taxiway.
  art+=plane(25.6,34.5,0,'#b85c4c',1.12)+form(cube(47.6,28.4,1.9,.3,.3,1,'#2b3338'))+panes([patch(front(28.72),47.75,.45,1.6,.7)],glow?'#ffd98a':tone('#c9a84e'));
  const sock=[[8,28.8,4.7],[8,28.8,3.9],[10.6,28.4,3.95],[10.6,28.4,4.35]],k=(t,u)=>{const a=sock[0].map((v,i)=>v+(sock[3][i]-v)*t),b=sock[1].map((v,i)=>v+(sock[2][i]-v)*t);return a.map((v,i)=>v+(b[i]-v)*u)};
  return art+panes([oval(8.6,28.6,1.1,.5,.04,10)],shadow)+line([[8,28.8,0],[8,28.8,4.9]],tone('#c3cac8'),.2)+panes([0,.4,.8].map(t=>[k(t,0),k(Math.min(1,t+.2),0),k(Math.min(1,t+.2),1),k(t,1)]),tone('#c97a4a',glow?1.3:1))+panes([.2,.6].map(t=>[k(t,0),k(t+.2,0),k(t+.2,1),k(t,1)]),tone('#efece2',glow?1.2:1))}},
}});
