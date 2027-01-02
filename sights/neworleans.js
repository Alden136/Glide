// New Orleans landmarks drawn from reference views of their public facades.
addSights(({paint,shadow,ring,oval,disc,line,lines,panes,prism,pitched,frame,patch,grid,arch,grove,word,spotlight})=>{
const flat=frame(0,0);
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const box=(x,y,w,d,z,h,wall,roof=wall)=>prism(slab(x,y,w,d).map(p=>p.slice(0,2)),z,h,wall,roof);
const front=y=>(x,z)=>[x,y,z];
const sign=(text,x,y,z,scale,color)=>word(text,(a,b)=>[x+a*scale,y,z+b*scale],color,.22);
const glass=(tone,glow)=>glow?'#e9c886':tone('#43575b');
const lamps=(points,tone,glow)=>lines(points.map(([x,y])=>[[x,y,.05],[x,y,2.8]]),tone('#3b4140'),.16)+
 lines(points.map(([x,y])=>[[x,y,2.8],[x,y,2.95]]),glow?'#fff1cb':tone('#d9ddcf'),.45);
return {
 // The garden axis ends at the cathedral's three slate spires.
 nolajackson:{lot:[52,49],ground:'#a6ac93',scale:1.5,draw({form,tone,glow}){
  const cream='#e6dfcb',slate='#657178',f=front(19.02);
  const spire=(x,y,w,z,h)=>ring(x,y,[w,w],z,[0,0],z+h,slate,{n:8,from:Math.PI/8,to:17*Math.PI/8});
  const church=[
   ...box(13,5,26,14,0,9,cream,'#c6c1ad'),
   ...pitched(flat,16,18,20,10,9,3.3,slate,cream,{across:true}),
   ...box(12,13,7.2,6,0,11.7,cream),...box(32.8,13,7.2,6,0,11.7,cream),
   ...box(21.7,11,8.6,8,0,15,cream),
   ...spire(15.6,16,3.55,11.7,6.3),...spire(36.4,16,3.55,11.7,6.3),...spire(26,15,4.1,15,9)
  ];
  let art=panes([slab(5,21,42,24),slab(23,19,6,30,.05)],tone('#c8c0ae'));
  art+=panes([slab(7,23,15,19,.07),slab(30,23,15,19,.07)],tone('#61825d'));
  art+=grove([[5,6,1.1],[46,8,1.15],[6,20,.8],[46,20,.8]],tone);
  art+=form(church)+panes([arch(f,23.9,1,4.2,6.6),arch(f,14.5,5.8,2.2,4.2),arch(f,35.3,5.8,2.2,4.2)],glass(tone,glow));
  const clock=Array.from({length:16},(_,i)=>f(26+1.15*Math.cos(i*Math.PI/8),10.8+1.15*Math.sin(i*Math.PI/8)));
  art+=paint(clock,tone('#f3eee0'))+lines([[f(26,10.8),f(25.65,11.3)],[f(26,10.8),f(26.85,10.85)]],tone('#37464b'),.12);
  art+=lines([[[26,15,24],[26,15,25.5]],[[25.4,15,25],[26.6,15,25]]],tone('#7e898c'),.16);
  art+=form([disc(26,31,5.5,4.3,.13,'#7b8f73'),...box(24.2,29.5,3.6,3,0,1.35,'#bfb1a0')]);
  art+=line([[24.5,31.3,1.4],[25,31.6,2.4],[26.2,31.6,2.8],[27.2,31.6,3.25],[27.5,31.6,2.3]],tone('#546258'),.85);
  art+=grove([[9,39,.8],[16,40,.8],[35,40,.85],[43,39,.9]],tone)+lamps([[21,26],[31,26],[21,42],[31,42]],tone,glow);
  return art;
 }},
 // The Superdome's flared metal skirt and broad, shallow white roof.
 nolasuperdome:{lot:[70,61],ground:'#858993',scale:1.55,beams:[[67,12,5.6],[9,55,5.6]],draw({form,tone,glow,box:lampBox}){
  const metal='#a6a5a3',white='#e7e9e6',wall=glow?'#879eb4':metal;
  let art=paint(slab(1,4,68,53),tone('#a2a1a3'))+panes([oval(37,27,30,24,.03)],shadow);
  art+=form([
   ...ring(34,29,[27,23],.1,[27,23],2.5,'#515461',{n:36}),
   ...ring(34,29,[27,23],2.5,[24,20.5],5,wall,{n:36}),
   ...ring(34,29,[24,20.5],5,[24.5,21],10,wall,{n:36}),
   ...ring(34,29,[24.5,21],10,[23.5,20],10.8,'#c4baa5',{n:36}),
   ...ring(34,29,[23.5,20],10.8,[19,16.4],13.4,white,{n:36}),
   ...ring(34,29,[19,16.4],13.4,[10,8.8],15.4,white,{n:36}),
   ...ring(34,29,[10,8.8],15.4,[0,0],16,white,{n:36})
  ]);
  art+=form(box(23,50.1,22,1.1,1.5,2.5,'#42484e'));
  art+=sign('SUPERDOME',24,51.23,2,.9,glow?'#f3e5bd':tone('#e4dcce'));
  art+=lamps([[18,54],[25,56],[44,55],[54,52]],tone,glow);
  art+=line([[67,12,.05],[67,12,5]],tone('#5c6870'),.24)+line([[9,55,.05],[9,55,5]],tone('#5c6870'),.24);
  return art+spotlight(67,12,5,glow,lampBox)+spotlight(9,55,5,glow,lampBox);
 }},
 // The French Market sign caps a rounded gateway and long open-sided sheds.
 nolafrenchmarket:{lot:[49,45],ground:'#a6a194',scale:1.5,draw({form,tone,glow}){
  const cream='#cfc2a6',dark='#414e4a',y=34;
  let art=paint(slab(3,5,43,34),tone('#b8ac9b'));
  art+=form(box(6,7,37,26,0,1,'#9c998f'));
  for(const x of [8,39])for(const k of [8,17,25,33])art+=form(box(x,k,1.2,1.2,1,4,dark));
  for(const [x,k,col] of [[13,12,'#b96c55'],[26,13,'#748b67'],[13,21,'#cbb284'],[26,22,'#95798c']]){
   art+=form([...box(x,k,9,3,1,1.35,'#857460'),...box(x-.4,k-.3,9.8,3.8,3.2,.46,col)]);
  }
  art+=form(pitched(flat,5,33.8,39,27,5.1,2.8,dark,dark));
  art+=form([...box(14,y,4,2.5,.13,7.8,cream),...box(31,y,4,2.5,.13,7.8,cream),...box(13.5,y,22,2.7,7.9,2.6,cream,'#a69c86')]);
  art+=paint(arch(front(36.72),18,1.2,13,6.8),tone('#424740'));
  art+=lines(Array.from({length:11},(_,i)=>{const a=i*Math.PI/10;return [[24.5+6.5*Math.cos(a),36.76,4.75+3.2*Math.sin(a)],[24.5+7*Math.cos(a),36.76,4.75+3.68*Math.sin(a)]]}),tone('#e0cfac'),.31);
  art+=sign('FRENCH MARKET',15.2,36.76,8.45,1,glow?'#fff1cf':tone('#343c39'));
  return art+grove([[11,38,.65],[38,38,.65]],tone)+lamps([[6,38],[44,38]],tone,glow);
 }},
 // The museum's pale angular pavilions and the Bollinger canopy.
 nolawwii:{lot:[54,44],ground:'#a5a5a1',scale:1.5,draw({form,tone,glow}){
  const stone='#c5c3bb',roof='#d5d5cf',glassTone=glass(tone,glow);
  const foot=[[18,6],[43,6],[49,12],[46,34],[20,34],[15,26]];
  let art=paint(slab(2,7,50,33),tone('#c1bdb4'));
  art+=form([...box(4,9,14,17,0,10,'#8e999e','#aeb8b7'),...prism(foot,.2,10.5,stone,roof)]);
  art+=panes(grid(front(26.04),5,1.8,12,6.9,5,3,.54,.67),glassTone);
  art+=lines([2.3,4.8,7.4].map(z=>[[20,34.03,z],[46,34.03,z]]),tone('#a29f98'),.15);
  art+=paint([[14,7,20],[40,11,14],[49,28,13],[33,20,14]],tone('#e8e3ce'));
  art+=lines([[[14,7,20],[40,11,14],[49,28,13]],[[14,7,20],[33,20,14],[49,28,13]],[[25,12.5,17],[26,12.5,10.7]]],tone('#959a93'),.33);
  art+=sign('WWII MUSEUM',21,34.05,8.3,1.16,glow?'#f6e8c4':tone('#42474b'));
  return art+grove([[6,34,1],[12,37,.9],[47,38,.9]],tone)+lamps([[17,38],[40,38]],tone,glow);
 }},
 // The City Park art museum's limestone wings and columned central portico.
 nolacitypark:{lot:[64,50],ground:'#76916a',scale:1.55,draw({form,tone,glow}){
  const cream='#d7cdb5',roof='#6e8179';
  let art=grove([[4,10,1.2],[7,16,1.25],[59,9,1.3],[61,18,1.3],[8,24,1]],tone);
  art+=paint(slab(10,23,45,17),tone('#bdbba8'));
  art+=form([
   ...box(9,10,16,14,0,5,cream,roof),...box(39,10,16,14,0,5,cream,roof),
   ...box(22,8,20,17,.3,7.4,cream),...pitched(flat,22,25,20,17,7.7,2,roof,cream,{hip:2}),
   ...box(20,23,24,5,0,.6,cream),...box(21,23,22,4,.6,.5,cream),
   ...box(22,23,20,3,1.1,.4,cream)
  ]);
  const face=front(25.03);
  art+=panes(grid(face,23.4,1.75,17,4.4,5,1,.56,.9),glass(tone,glow));
  art+=form(Array.from({length:6},(_,i)=>[...box(23.5+i*3.22,25.3,.65,.65,1.5,5.25,cream)]).flat());
  art+=form(box(22,24.2,20,3,6.75,.92,cream));
  art+=form([disc(32,35,6,3.8,.16,'#aeac9c'),disc(32,35,5.2,3.1,.26,'#6e9b9f')]);
  art+=line([[31,35,.3],[32.4,35,1.8],[32,35,3.1]],tone('#d6d8be'),.56);
  return art+grove([[7,36,1.2],[14,43,1.34],[49,42,1.35],[58,34,1.13]],tone)+lamps([[22,40],[43,40]],tone,glow);
 }}
};
});
