// Major places stand on the map as small 3D models. A place names its model in
// the city's file as `look`, with a color of its own where it has one. The
// models of a city are in its file in sights/, and draw with these tools.
const sightTools=(()=>{
const {solid,onTop,onFront,onSide,paint}=blocks,up=[0,0,1],shadow='#05090b66';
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
// Many shapes of one color, drawn as one.
const panes=(list,fill)=>'<path fill="'+fill+'" d="'+list.map(points=>'M'+points.map(p=>solid(...p).map(v=>+v.toFixed(2)).join(' ')).join('L')+'Z').join('')+'"/>';
// A frame on the ground, turned from the front toward the right: a place along
// its wall, out from it and up becomes a point.
const frame=(x,y,turn=0)=>{const c=Math.cos(turn),s=Math.sin(turn);return (a,o,z=0)=>[x+a*c+o*s,y-a*s+o*c,z]};
const heading=(f,a,o)=>{const p=f(a,o),q=f(0,0);return [p[0]-q[0],p[1]-q[1],0]};
// How bright a wall of a frame is that faces along `a` and `o`.
const facing=(f,a=0,o=1)=>{const [x,y]=heading(f,a,o);return x*x*(x>0?.62:.96)+y*y*(y>0?.88:.72)};
// Walls and a flat roof on any outline.
const prism=(points,z,h,color,roof=color)=>{
 const next=i=>points[(i+1)%points.length],turn=Math.sign(points.reduce((sum,[x,y],i)=>sum+x*next(i)[1]-next(i)[0]*y,0));
 return [...points.map(([x,y],i)=>{const [a,b]=next(i);return [[[x,y,z],[a,b,z],[a,b,z+h],[x,y,z+h]],typeof color==='function'?color(i):color,[(b-y)*turn,(x-a)*turn,0]]}),[points.map(([x,y])=>[x,y,z+h]),roof,up]];
};
// A block of a frame whose front stands at `o`.
const block=(f,a,o,w,d,z,h,color,roof)=>prism([f(a,o),f(a+w,o),f(a+w,o-d),f(a,o-d)],z,h,color,roof);
// A pitched roof on such a block. Its ridge runs along the front, or across to
// it, and `hip` pulls in its ends.
const pitched=(f,a,o,w,d,z,h,color,end=color,{across=false,hip=0}={})=>{
 const g=across?(u,v,z)=>f(a+v,o-u,z):(u,v,z)=>f(a+u,o-v,z),[long,wide]=across?[d,w]:[w,d],from=g(hip,wide/2,z+h),to=g(long-hip,wide/2,z+h);
 const out=(u,v,rise)=>{const p=g(u,v,0),q=g(0,0,0);return [p[0]-q[0],p[1]-q[1],rise]};
 return [[[g(0,0,z),g(long,0,z),to,from],color,out(0,-1,.6)],[[g(0,wide,z),g(long,wide,z),to,from],color,out(0,1,.6)],
  [[g(0,0,z),g(0,wide,z),from],hip?color:end,out(-1,0,hip?.6:0)],[[g(long,0,z),g(long,wide,z),to],hip?color:end,out(1,0,hip?.6:0)]];
};
// Shapes on a wall. `put` turns a place along and up the wall into a point.
const onWall=(f,o=0)=>(a,z)=>f(a,o,z);
const patch=(put,a,z,w,h)=>[put(a,z),put(a+w,z),put(a+w,z+h),put(a,z+h)];
const grid=(put,a,z,w,h,cols,rows,fill=.7,tall=.65)=>Array.from({length:cols*rows},(_,i)=>{const c=i%cols,r=(i-c)/cols;return patch(put,a+(c+(1-fill)/2)*w/cols,z+(r+(1-tall)/2)*h/rows,w/cols*fill,h/rows*tall)});
const arch=(put,a,z,w,h,n=8)=>[put(a+w,z),put(a,z),...Array.from({length:n+1},(_,i)=>put(a+w/2-w/2*Math.cos(Math.PI*i/n),z+h-w/2+w/2*Math.sin(Math.PI*i/n)))];
// Light trees for places with many. A shape in the picture's own plane keeps
// its outline, and all the shadows lie under all the trees.
const flatly=(x,y,z,r)=>([u,v])=>[x+u*r*.8473,y-u*r*.5312,z+v*r/.7648];
const shadows=(list,rx,ry)=>panes(list.map(([x,y,s=1])=>oval(x+.9*s,y-.3*s,rx*s,ry*s,.02,8)),shadow);
const inDepth=list=>[...list].sort((a,b)=>a[0]*.53+a[1]*.85-b[0]*.53-b[1]*.85);
const grove=(list,tone,color='#4f9e57')=>shadows(list,1.5,1.1)+inDepth(list).map(([x,y,s=1,c=color])=>{
 const at=flatly(x,y,2.5*s,1.55*s);
 return line([[x,y,0],[x,y,1.4*s]],tone('#6b4e35'),+(.42*s).toFixed(2))+paint([[-1,0],[-.75,.72],[-.1,1],[.65,.78],[1,.1],[.75,-.62],[.05,-.9],[-.7,-.66]].map(at),tone(c,.84))+
  paint([[.65,.78],[1,.1],[.75,-.62],[.05,-.9],[-.7,-.66],[-.1,-.4],[.42,.05]].map(at),tone(c,.62))+paint([[-1,0],[-.75,.72],[-.1,1],[.3,.62],[-.32,.36],[-.62,-.12]].map(at),tone(c,1.04))}).join('');
const pines=(list,tone,color='#2f7a4b')=>shadows(list,1.3,.9)+inDepth(list).map(([x,y,s=1,c=color])=>{
 const at=flatly(x,y,0,s),half=(k,by)=>paint([[0,4.1],[k*.62,2.35],[k*.36,2.4],[k*.98,1.1],[k*.55,1.12],[k*1.25,-.05],[0,-.42]].map(at),tone(c,by));
 return half(-1,.95)+half(1,.66)}).join('');
// A roof with its ridge along the front.
const gable=(x,y,w,d,z,h,color,wall=color)=>[
 [[[x,y,z],[x+w,y,z],[x+w,y+d/2,z+h],[x,y+d/2,z+h]],color,[0,-1,1]],[[[x,y+d,z],[x+w,y+d,z],[x+w,y+d/2,z+h],[x,y+d/2,z+h]],color,[0,1,1]],
 [[[x+w,y,z],[x+w,y+d,z],[x+w,y+d/2,z+h]],wall,[1,0,0]]];

// Letters of a few strokes, one wide and two tall.
const letters={'.':[[[.4,1.95],[.5,1.95]]],1:[[[.1,.4],[.5,0],[.5,2]]],2:[[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2]]],3:[[[0,0],[1,0],[1,2],[0,2]],[[.2,1],[1,1]]],9:[[[1,1],[0,1],[0,0],[1,0],[1,2],[.1,2]]],X:[[[0,0],[1,2]],[[1,0],[0,2]]],Q:[[[0,0],[1,0],[1,2],[0,2],[0,0]],[[.5,1.3],[1.15,2.2]]],"'":[[[.5,0],[.4,.5]]],'&':[[[1,2],[.2,.6],[.2,.2],[.5,0],[.8,.2],[.8,.5],[0,1.3],[0,1.8],[.3,2],[.6,2],[1,1.3]]],J:[[[1,0],[1,2],[0,2],[0,1.4]]],G:[[[1,0],[0,0],[0,2],[1,2],[1,1],[.5,1]]],H:[[[0,0],[0,2]],[[1,0],[1,2]],[[0,1],[1,1]]],P:[[[0,2],[0,0],[1,0],[1,1],[0,1]]],W:[[[0,0],[.25,2],[.5,.8],[.75,2],[1,0]]],Y:[[[0,0],[.5,1],[1,0]],[[.5,1],[.5,2]]],Z:[[[0,0],[1,0],[0,2],[1,2]]],K:[[[0,0],[0,2]],[[1,0],[0,1.1],[1,2]]],C:[[[1,0],[0,0],[0,2],[1,2]]],O:[[[0,0],[1,0],[1,2],[0,2],[0,0]]],L:[[[0,0],[0,2],[1,2]]],R:[[[0,2],[0,0],[1,0],[1,1],[0,1]],[[.4,1],[1,2]]],A:[[[0,2],[.5,0],[1,2]],[[.2,1.3],[.8,1.3]]],D:[[[0,0],[.7,0],[1,.5],[1,1.5],[.7,2],[0,2],[0,0]]],B:[[[0,0],[.8,0],[.8,1],[0,1],[0,0]],[[0,1],[1,1],[1,2],[0,2],[0,1]]],U:[[[0,0],[0,2],[1,2],[1,0]]],F:[[[1,0],[0,0],[0,2]],[[0,1],[.8,1]]],E:[[[1,0],[0,0],[0,2],[1,2]],[[0,1],[.8,1]]],S:[[[1,0],[0,0],[0,1],[1,1],[1,2],[0,2]]],N:[[[0,2],[0,0],[1,2],[1,0]]],V:[[[0,0],[.5,2],[1,0]]],T:[[[0,0],[1,0]],[[.5,0],[.5,2]]],I:[[[.5,0],[.5,2]]],M:[[[0,2],[0,0],[.5,1],[1,0],[1,2]]],' ':[]};
const word=(text,put,color,width)=>[...text].map((ch,i)=>lines(letters[ch].map(s=>s.map(([a,b])=>put(i*1.5+a,2-b))),color,width)).join('');

// Animals seen from the side, looking right: points along and up.
const beasts={
 giraffe:[[0,0],[.12,1.5],[-.12,2.35],[.12,2.85],[1.25,3.2],[1.75,4.55],[1.9,5.15],[1.98,5.5],[2.12,5.2],[2.8,4.9],[2.78,4.62],[2.25,4.6],[1.98,3.5],[1.82,2.6],[1.66,1.7],[1.7,0],[1.36,0],[1.28,1.75],[.5,1.7],[.36,0]],
 elephant:[[0,0],[-.05,1.2],[-.12,2.05],[.35,2.75],[1.25,2.95],[2.1,2.75],[2.6,3.05],[3.15,2.8],[3.4,2.1],[3.45,1.2],[3.62,.4],[3.9,.36],[3.86,.12],[3.4,.08],[3.15,.95],[2.95,1.4],[2.55,1.2],[2.45,0],[1.85,0],[1.8,1],[.8,1],[.72,0]],
 bear:[[0,0],[-.1,.9],[.12,1.5],[.9,1.72],[1.6,1.62],[2,1.85],[2.3,1.72],[2.78,1.35],[2.72,1.1],[2.2,1],[2.02,.65],[2.02,0],[1.55,0],[1.5,.55],[.68,.55],[.58,0]]};
// A small searchlight that shines from the top.
const spotlight=(x,y,z,glow,box)=>box(x-.6,y-.5,1.2,1,.6,'#8b979b','#c3ccca',z)+(glow?onTop(x-.6,y-.5,1.2,1,z+.6,'#fffbe0'):'');
return {solid,onTop,onFront,onSide,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,facing,prism,block,pitched,onWall,patch,grid,arch,flatly,grove,pines,gable,word,beasts,spotlight};
})();
// Each model: its lot, the ground, how large it looks and what stands there.
// `beams` is where the searchlights of a place with night games or shows stand.
// `flood` marks a place whose lights make the night as bright as the day.
const sights={};
const addSights=models=>Object.assign(sights,models(sightTools));
const sightModel=(()=>{
const {solid,onFront,paint,ring,disc,line,lines,shadow,block,prism,panes,patch,grid,arch,onWall,beasts}=sightTools,{at,toward}=blocks;
return function(look,{light='day',open=true,yours=true,partner=false,playing=false}={}){
 const [kind,tint]=[look].flat(),{lot:[w,d],ground,scale,draw,flood}=sights[kind],floodlit=light!=='day'&&open&&yours&&!!flood;
 const k=at(floodlit?'day':light,!yours),{tone,form,box,lot}=k,lit=floodlit||k.lit,glow=lit&&open;
 const pane=glow?'!#ffdc7a':lit?'!'+tone('#4a6169'):'!'+tone('#8fd3dc');
 const glass=pane.slice(1);
 const tree=(x,y,s=1,color='#4f9e57')=>form([disc(x+.9*s,y-.3*s,1.5*s,1.1*s,.02,'!'+shadow,8)])+box(x-.2*s,y-.2*s,.4*s,.4*s,1.2*s,'#7a5a3c','#7a5a3c',.01)+form([...ring(x,y,[1*s,1*s],1*s,[1.6*s,1.6*s],2.2*s,color,{n:7}),...ring(x,y,[1.6*s,1.6*s],2.2*s,[.8*s,.8*s],3.7*s,color,{n:7}),disc(x,y,.8*s,.8*s,3.7*s,color,7)]);
 const pine=(x,y,s=1)=>form([disc(x+.9*s,y-.3*s,1.4*s,1*s,.02,'!'+shadow,8),...ring(x,y,[1.4*s,1.4*s],.5*s,[.02,.02],4.8*s,'#2f7a4b',{n:6})]);
 // A flat shape standing up, with some thickness. `flip` turns it to the left.
 const figure=(points,x,y,color,{size=1,depth=.8,flip=1,z=0}={})=>{
  const at=([u,v],o)=>[x+u*size*flip,y+o,z+v*size],next=i=>points[(i+1)%points.length],turn=Math.sign(points.reduce((sum,[a,b],i)=>sum+a*next(i)[1]-next(i)[0]*b,0))*flip;
  return form(points.map((p,i)=>{const q=next(i);return [[at(p,0),at(q,0),at(q,depth),at(p,depth)],color,[(q[1]-p[1])*turn*flip,0,(p[0]-q[0])*turn*flip]]}))+paint(points.map(p=>at(p,depth)),tone(color,.88));
 };
 // A giraffe with its far legs and its spots.
 const giraffe=(x,y,size,flip=1,z=0)=>{
  const o=.63*size,far=u=>line([[x+(u-.05)*size*flip,y-.1,z],[x+u*size*flip,y,z+2*size]],tone('#cf9a45'),+(.34*size).toFixed(2)),blot=[[-.17,-.12],[-.03,-.17],[.15,-.1],[.17,.09],[.02,.17],[-.15,.1]];
  return far(.55)+far(1.4)+figure(beasts.giraffe,x,y,'#edb44e',{size,depth:.62*size,flip,z})+
   panes([[.3,2.2],[.75,2.7],[.8,2.15],[1.25,2.75],[1.35,2.25],[1.5,3.2],[1.72,3.8],[1.9,4.35],[.15,1.3],[1.5,1.4]].map(([u,v])=>blot.map(([a,b])=>[x+(u+a)*size*flip,y+o,z+(v+b)*size])),tone('#9c5a2a'));
 };
 // A rock from its foot to its uneven top, which falls away from a `peak` if it
 // has one. Beds of rock run through it, `step` apart; `dip` is how much they
 // sink to the right and to the front.
 const rock=(foot,top,colors,{peak,step=0,dip=[0,0],seam='#7a3d28',width=.16}={})=>{
  const n=foot.length,mid=k=>foot.reduce((sum,p)=>sum+p[k],0)/n,[cx,cy]=[mid(0),mid(1)],next=i=>(i+1)%n,low=foot.map(p=>[p[0],p[1],p[2]||0]);
  const faces=[...low.map((p,i)=>[[p,low[next(i)],top[next(i)],top[i]],colors[i%colors.length],[(p[0]+low[next(i)][0])/2-cx,(p[1]+low[next(i)][1])/2-cy,.4]]),
   ...(peak?top.map((p,i)=>[[p,top[next(i)],peak],colors[(i+1)%colors.length],[(p[0]+top[next(i)][0]-2*peak[0])*.2,(p[1]+top[next(i)][1]-2*peak[1])*.2,1]]):[[top,colors[0],[0,0,1]]])];
  const seen=([points,,out])=>{const [a,b]=points,d=points.at(-1),u=b.map((v,k)=>v-a[k]),v=d.map((v,k)=>v-a[k]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],by=w=>m.reduce((sum,x,k)=>sum+x*w[k],0);return Math.sign(by(out))*by(toward)>.1*Math.hypot(...m)};
  const seams=!step?[]:faces.slice(0,peak?undefined:n).filter(seen).flatMap(([points])=>{
   const level=points.map(([x,y,z])=>(z+dip[0]*x+dip[1]*y)/step),found=[];
   for(let k=Math.ceil(Math.min(...level));k<Math.max(...level);k++){
    const cut=points.flatMap((p,i)=>{const j=(i+1)%points.length,a=level[i]-k,b=level[j]-k;return a*b<0?[p.map((v,m)=>v+(points[j][m]-v)*a/(a-b))]:[]});if(cut.length===2)found.push(cut);
   }
   return found;
  });
  return form(faces)+(seams.length?lines(seams,tone(seam,.9),width):'');
 };
 // A boat with its bow to the right, or to the left with a size below zero.
 const boat=(x,y,color,{sail,size=1}={})=>{
  const s=Math.abs(size),flip=Math.sign(size),hull=[[-1.5,-.5],[.9,-.5],[1.7,0],[.9,.5],[-1.5,.5]].map(([u,v])=>[x+u*size,y+v*s]),up=(u,z)=>[x+u*size,y,z*s];
  return panes([hull.map(([u,v])=>[u+.4*s,v-.15*s,.05])],shadow)+form(prism(hull,.05,.55*s,color,'#f0ece0'))+(sail?line([up(.15,.5),up(.15,4.4)],tone('#e9e4d6'),.16*s)+paint([up(0,1),up(-1.35,1),up(0,4.2)],tone(sail,flip>0?.98:.9))+paint([up(.3,1),up(1.45,.8),up(.3,3.5)],tone('#f5f3ec',.95)):line([up(-.5,.75),up(.1,.75)],tone('#7a5a3c'),.3*s));
 };
 // A building on a shopping street: glass below, rows of windows above, a
 // cornice, and an awning of its color.
 const shop=(f,a,o,w,d,h,color,{trim='#e6dcc8',roof='#96938b',awning,floors=1,cols=Math.round(w/1.3),arched=false,base=2.3,wide=.5}={})=>{
  const put=onWall(f,o+.02),up=base+.75,each=(h-up-.55)/Math.max(1,floors-1),bays=Math.max(1,Math.round(w/2.2));
  return form(block(f,a,o,w,d,0,h,color,roof))+panes(grid(put,a+.25,.15,w-.5,base,bays,1,.88,.96),glass)+
   (floors>1?panes(Array.from({length:cols*(floors-1)},(_,i)=>{const c=i%cols,r=(i-c)/cols,ww=(w-.5)/cols;return (arched?arch:patch)(put,a+.25+(c+.5-wide/2)*ww,up+r*each+each*.14,ww*wide,each*.7)}),glass):'')+
   form(block(f,a-.08,o+.28,w+.16,.5,h-.42,.55,trim))+(awning?form([[[f(a+.15,o,base+.55),f(a+w-.15,o,base+.55),f(a+w-.15,o+1.05,base-.1),f(a+.15,o+1.05,base-.1)],awning,[...f(0,1).map((v,i)=>v-f(0,0)[i]).slice(0,2),1]]]):'');
 };
 // Floodlights, on while there is a game.
 const masts=(list,z)=>list.map(([x,y])=>line([[x,y,0],[x,y,z]],tone('#aab6b8'),.42)+onFront(x-1.3,z-.4,2.6,1.7,y,glow?'#fffbe0':tone('#dfe6e4'))).join('');
 let art=lot(w,d,ground,partner?'#ffc814':'#8b979b')+draw({...k,lit,tint,glow,playing:glow&&playing||playing&&light==='day',open:open&&yours,pane,glass,tree,pine,figure,giraffe,rock,boat,shop,masts});
 // Beams sweep the sky during a night game.
 if(glow&&playing)for(const [i,at] of (sights[kind].beams||[]).entries()){
  const [bx,by]=solid(...at);
  art+='<g transform="translate('+bx.toFixed(2)+' '+by.toFixed(2)+')"><g class="beam b'+i+'">'+[1,.92,.84,.76,.68,.6,.52,.44,.36,.28,.2].map(s=>'<polygon points="-.5,0 '+(-5.5*s).toFixed(1)+','+(-46*s).toFixed(1)+' '+(5.5*s).toFixed(1)+','+(-46*s).toFixed(1)+' .5,0" fill="#fff6d8" opacity=".085"/>').join('')+'</g></g>';
 }
 // An official partner flies the yellow flag.
 if(partner)art+=line([[1,d-.8,0],[1,d-.8,8]],tone('#f0f4f2'),.4)+form([[[[1.1,d-.8,4.6],[6.4,d-.8,4.6],[5.3,d-.8,6.2],[6.4,d-.8,7.8],[1.1,d-.8,7.8]],'#ffc814',[0,1,0]]]);
 const spots=[...art.matchAll(/ d="M([^"]*)/g)].flatMap(m=>m[1].split(/[LMZ]+/).filter(Boolean).map(p=>p.split(' ').map(Number)));
 const xs=spots.map(p=>p[0]),ys=spots.map(p=>p[1]),left=Math.min(...xs)-.3,right=Math.max(...xs)+.3,top=Math.min(...ys)-.3,bottom=Math.max(...ys)+.3,[mx,my]=solid(w/2,d/2);
 return {scale,tall:(bottom-top)/(right-left),x:(mx-left)/(right-left),y:(my-top)/(right-left),
  svg:modelSvg(art,left,top,right,bottom)};
};
})();
