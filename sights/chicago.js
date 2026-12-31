// The places of Chicago.
addSights(({solid,paint,up,shadow,ring,oval,disc,lines,line,panes,frame,prism,pitched,patch,grid,arch,flatly,grove,word,spotlight})=>{
const flat=frame(0,0),pi=Math.PI,front=y=>(a,z)=>[a,y,z],right=x=>(a,z)=>[x,a,z];
// A box on its lot, or on top of another one.
const cube=(x,y,w,d,z,h,color,roof)=>prism([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,roof);
// A flat piece of ground, and the shadow a box throws to the right.
const slab=(x,y,w,d,z=.02)=>[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
const shade=(x,y,d,h,end=99)=>{const w=Math.min(h*.4,end-x);return [[x,y+d,.03],[x+w,y+d-w*.4,.03],[x+w,y-w*.4,.03],[x,y,.03]]};
// Names on a wall that faces the front or the right, and how near a point is.
const onSign=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x+u*wide,y,z+v*tall],color,width);
const onRight=(text,x,y,z,wide,tall,color,width)=>word(text,(u,v)=>[x,y-u*wide,z+v*tall],color,width);
// The same scatter every time.
const dice=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const near=([x,y,z=0])=>x*.406+y*.648+z*.644,inOrder=list=>[...list].sort((a,b)=>near(a)-near(b));
// A closed bend through a list of places on the ground.
const bend=(list,z,n=5)=>{const p=i=>list[(i+list.length)%list.length];return list.flatMap((_,i)=>Array.from({length:n},(_,k)=>{const t=k/n,[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)];return [0,1].map(m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3)).concat(z)}))};
// People standing around, with shirts of their own colors, and street lamps.
const people=(list,tone,glow)=>lines(list.map(([x,y,,z=0])=>[[x,y,z],[x,y,z+.8]]),tone('#3d4a52',glow?1.4:1),.34)+[...new Set(list.map(p=>p[2]))].map(c=>lines(list.filter(p=>p[2]===c).map(([x,y,,z=0])=>[[x,y,z+.75],[x,y,z+1.35]]),tone(c,glow?1.35:1),.54)).join('')+lines(list.map(([x,y,,z=0])=>[[x,y,z+1.82],[x,y,z+1.87]]),tone('#d9b08c',glow?1.3:1),.44);
const lamps=(list,tone,glow,h=3)=>lines(list.map(([x,y,z=0])=>[[x,y,z],[x,y,z+h]]),tone('#3a4246'),.2)+lines(list.map(([x,y,z=0])=>[[x,y,z+h+.2],[x,y,z+h+.25]]),glow?'#fff0c2':tone('#e9ebe4'),.66);
// Joins shapes of one style into one, unless something between them in the
// drawing order touches them. A stadium has hundreds of faces in few colors.
const joined=svg=>{
 const out=[],apart=(a,b)=>a[0]>b[2]||b[0]>a[2]||a[1]>b[3]||b[1]>a[3];
 for(const part of svg.split(/(?=<)/)){
  const [,style,d]=part.match(/^<path ((?:fill="none" )?(?:fill|stroke)="#\w{6}"[^>]*?) d="([^"]*)"\/>$/)||[];
  if(!style){const at=[...part.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)],open=part.startsWith('<path')&&at.length;out.push({part,boxes:[open?[Math.min(...at.map(m=>+m[1])),Math.min(...at.map(m=>+m[2])),Math.max(...at.map(m=>+m[1])),Math.max(...at.map(m=>+m[2]))]:[-1e9,-1e9,1e9,1e9]]});continue}
  const filled=!style.startsWith('fill="none"'),pad=(+style.match(/stroke-width="([\d.]+)"/)?.[1]||0)/2,boxes=[];
  // All shapes go around the same way, so ones that overlap leave no hole.
  const shape=d.split(/(?=M)/).map(sub=>{
   const p=sub.replace(/[MZ]/g,'').split('L'),q=p.map(v=>v.trim().split(' ').map(Number)),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);
   boxes.push([Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad]);
   return filled&&q.reduce((sum,[x,y],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-a*y},0)<0?'M'+p.reverse().join('L')+'Z':sub}).join('');
  let k=out.length-1;
  while(k>=0&&out[k].style!==style&&out[k].boxes.every(a=>boxes.every(b=>apart(a,b))))k--;
  if(k>=0&&out[k].style===style){out[k].d+=shape;out[k].boxes.push(...boxes)}else out.push({style,d:shape,boxes});
 }
 return out.map(o=>o.part||'<path '+o.style+' d="'+o.d+'"/>').join('');
};
// A band between two loops, `by` pieces of it at a time as one face.
// The first three corners say which way it faces.
const belt=(A,B,color,out,by=1)=>Array.from({length:Math.ceil((A.length-1)/by)},(_,k)=>{const i=k*by,j=Math.min(A.length-1,i+by),a=A[i],b=A[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [[A[j-1],b,...B.slice(i,j+1).reverse(),...A.slice(i,j-1)],typeof color==='function'?color(k):color,out((b[1]-a[1])/l,(a[0]-b[0])/l)]});
// Short crests on the water.
const crests=(list,color)=>lines(list.map(([x,y,w=2])=>[[x,y,.03],[x+w,y,.03]]),color,.14);
// A roof like half a barrel along the front.
const vault=(x,y,w,d,z,h,color,n=7)=>{const p=i=>[y+d/2-d/2*Math.cos(pi*i/n),z+h*Math.sin(pi*i/n)];return Array.from({length:n},(_,i)=>{const [a,b]=p(i),[c,e]=p(i+1);return [[[x,a,b],[x+w,a,b],[x+w,c,e],[x,c,e]],typeof color==='function'?color(i):color,[0,b-e,c-a]]})};
// Windows on the front and the right wall of a box.
const glaze=(x,y,w,d,z,h,color,{cols=Math.max(1,Math.round(w/1.5)),side=Math.max(1,Math.round(d/1.5)),rows=1,fill=.7,tall=.6}={})=>panes([...grid(front(y+d+.03),x+.25,z,w-.5,h,cols,rows,fill,tall),...grid(right(x+w+.03),y+.25,z,d-.5,h,side,rows,fill,tall)],color);
// A row of columns along the front, with a cap and a foot.
const columns=(list,z,h,tone,color='#ddd6c4',wide=.8)=>lines(list.map(([x,y])=>[[x,y,z],[x,y,z+h]]),tone(color,.94),wide)+lines(list.map(([x,y])=>[[x+wide*.22,y,z+.1],[x+wide*.22,y,z+h-.1]]),tone(color,.76),wide*.3)+lines(list.flatMap(([x,y])=>[[[x-wide*.5,y,z+h],[x+wide*.5,y,z+h]],[[x-wide*.5,y,z+.12],[x+wide*.5,y,z+.12]]]),tone(color,1),wide*.42);
// A small car on a street, with its nose to the right.
const cab=(x,y,c)=>[...cube(x,y,2.6,1.15,.2,.65,c),...cube(x+.6,y+.08,1.4,1,.85,.5,'#2f3b40',c)];
const street=(w,y,d,tone)=>paint(slab(0,y,w,d),tone('#66696c'))+lines([[[1,y+d/2,.04],[w-1,y+d/2,.04]]],tone('#d9c58a'),.14)+paint(slab(0,y-1.4,w,1.4),tone('#bdb7a8'));
// A wheel in the picture's plane, so it can turn, between white legs.
const ferris=(cx,cy,cz,r,z,n,{tone,glow,open,cabin='#3f6fa0'})=>{
 const on=(hex,by)=>glow?hex:tone(hex,by),white='#e6e8e3',leg=(x,y,a,b,w)=>line([[x,y,z],[a,b,cz]],on(glow?'#8fa6b4':'#a9b1b1'),w)+line([[x-.14,y,z],[a-.1,b,cz]],on(glow?'#d3e2ea':white),w*.6);
 const [ox,oy]=solid(cx,cy,cz),lay=[solid(1,0,0),solid(0,0,-1)].flat().map(v=>+v.toFixed(4)),mark=v=>+v.toFixed(2),rim=glow?'#e6f0f3':tone(white),low=glow?'#9dbccb':tone('#aab3b3'),[p,q,u,v]=lay,round=[v,-q,-u,p].map(w=>+(w/(p*v-q*u)).toFixed(4));
 let spokes='',cabins='';
 for(let i=0;i<n;i++){const a=2*pi*(i+.5)/n,[c,s]=[Math.cos(a),Math.sin(a)];spokes+='M'+mark(.9*c)+' '+mark(.9*s)+'L'+mark(r*c)+' '+mark(r*s);
  cabins+='<g transform="translate('+mark((r+.75)*c)+' '+mark((r+.75)*s)+')"><g class="cabin"><g transform="matrix('+round+',0,0)"><polygon points="-.75,-.55 .75,-.55 .75,.6 -.75,.6" fill="'+(glow?'#ffe2a6':tone('#33434c'))+'"/><polygon points="-.8,.2 .8,.2 .6,.85 -.6,.85" fill="'+tone(cabin,glow?1.5:1)+'"/><polygon points="-.8,-.85 .8,-.85 .8,-.4 -.8,-.4" fill="'+tone(cabin,glow?1.5:1.1)+'"/></g></g></g>'}
 const edge=Array.from({length:12},(_,i)=>{const a=pi*i/6;return [cx+(r+1.6)*Math.cos(a),cy,cz+(r+1.6)*Math.sin(a)]});
 return leg(cx-5.4,cy-3.6,cx-.3,cy-1.1,.7)+leg(cx+5.4,cy-3.6,cx+.3,cy-1.1,.7)+line(edge,'none',0)+'<g transform="matrix('+[...lay,mark(ox),mark(oy)]+')"><g class="wheel'+(open?' turns':'')+'"><path stroke="'+low+'" stroke-width=".16" d="'+spokes+'"/><circle r="'+(r-1.3)+'" fill="none" stroke="'+low+'" stroke-width=".22"/><circle r="'+r+'" fill="none" stroke="'+low+'" stroke-width=".7"/><circle r="'+(r-.1)+'" fill="none" stroke="'+rim+'" stroke-width=".4"/>'+cabins+'</g></g>'+
  line([[cx,cy-1.1,cz],[cx,cy+1.2,cz]],on(glow?'#a9bcc6':'#c3c8c6'),1.5)+leg(cx-5.8,cy+3.8,cx-.3,cy+1.2,.85)+leg(cx+5.8,cy+3.8,cx+.3,cy+1.2,.85)+line([[cx-.3,cy+1.3,cz],[cx+.3,cy+1.3,cz]],on(white),1.1);
};
const places={
 // Cloud Gate, the Bean: polished steel that mirrors the sky, the towers and
 // the plaza, with an arch to walk under.
 bean:{lot:[42,34],ground:'#a8a294',scale:1.3,draw({form,tone,glow}){
  const cx=21,cy=15.4,mix=(day,night)=>'!'+(glow?night:tone(day));
  let art=paint(slab(3,3,36,25),tone('#c4beb0'))+lines([...Array.from({length:12},(_,i)=>[[3+i*3.27,3,.03],[3+i*3.27,28,.03]]),...Array.from({length:9},(_,i)=>[[3,3+i*3.12,.03],[39,3+i*3.12,.03]])],tone('#b0a999'),.12);
  // Trees behind, and steps down to the street.
  art+=grove([[5,1.6,1],[10,1.4,1.1],[15,1.6,.95],[20.6,1.4,1.1],[26,1.6,1],[31.4,1.4,1.1],[37,1.6,1]],tone,'#5f9356');
  const top=s=>4.3+5.5*Math.sqrt(Math.max(0,1-Math.abs(s)**2.5)),low=s=>{const a=Math.abs(s);return a<.56?3.3*(1-(a/.56)**2):4.3*((a-.56)/.44)**2.4},deep=s=>6*Math.sqrt(Math.max(0,1-Math.abs(s)**2.3));
  const n=34,m=22,S=Array.from({length:n+1},(_,i)=>-Math.cos(pi*i/n)),at=(s,q)=>{const t=top(s),b=low(s);return [cx+11.4*s,cy+deep(s)*Math.cos(q),(t+b)/2+(t-b)/2*Math.sin(q)]};
  art+=paint(Array.from({length:28},(_,i)=>{const a=2*pi*i/28;return [cx+1.5+11.8*Math.cos(a),cy-.8+6*Math.sin(a),.05]}),shadow)+paint(Array.from({length:20},(_,i)=>{const a=2*pi*i/20;return [cx+5.4*Math.cos(a),cy+4*Math.sin(a),.06]}),tone('#8d877b',glow?1.1:1));
  // What the steel shows depends on where a piece of it faces.
  const towers=['#6f8796','#93a3aa','#5c7381','#a89f90','#7d929d','#b7ab98','#667d8b','#8fa2ac','#9c9385'],lights=['#4a5f70','#c9a769','#3f5262','#5b7184','#d3b277','#46596a','#51677a','#c2a06a','#3c4f5e'];
  const cells=[];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=2*pi*j/m,b=2*pi*(j+1)/m,ps=[at(S[i],a),at(S[i+1],a),at(S[i+1],b),at(S[i],b)],mid=[0,1,2].map(k=>(ps[0][k]+ps[1][k]+ps[2][k]+ps[3][k])/4),s=(S[i]+S[i+1])/2,q=(a+b)/2,z=Math.sin(q),y=Math.cos(q);
   const out=[s*2.2,y,z*.9],tall=.3+.34*Math.abs(Math.sin(i*2.7+1))*(1-Math.abs(s)*.6);
   const color=z>.9?mix('#d3e0e6','#7f95a8'):z>.72?mix('#c3d6df','#64798d'):z>tall?mix(i%5===2?'#a9c3d0':'#b3cad6','#4f6479'):z>-.12?mix(towers[i%9],lights[i%9]):z>-.5?mix(i%2?'#a49c8e':'#aea697',i%2?'#6b6a68':'#747270'):mix('#847d72','#54555a');
   if(mid[2]>-.1)cells.push([ps,color,out]);
  }
  art+=form(cells)+line([-.66,-.54,-.4,-.24,-.06].map(s=>at(s,1.34)),glow?'#c9d8e4':'#f6fafa',.42);
  // Visitors, and one who looks at the arch.
  art+=people([[8.4,24,'#a4574a'],[9.6,24.6,'#4f7286'],[13,23.4,'#c79a48'],[17,24.8,'#5f7d63'],[18.2,24.4,'#d9d4c8'],[21,20.6,'#a4574a'],[24.4,23.6,'#8d6a9a'],[28,25,'#4f7286'],[29.2,24.6,'#c79a48'],[34,22.4,'#5f7d63'],[36,17,'#a4574a'],[5.6,16,'#d9d4c8']],tone,glow);
  art+=form([...cube(3,28,36,1.6,0,.5,'#cfc9bb'),...cube(3,29.6,36,1.4,0,.25,'#c4beb0')])+form([4,30.6].flatMap(x=>[...cube(x,29.2,7.4,2.2,0,1,'#b7b1a2','#5f8a4e')]))+grove([[6,30.6,.75],[9.4,30.5,.8],[32.6,30.6,.8],[36,30.5,.75]],tone,'#6f9a58');
  return art+lamps([[2,24],[13.4,31.6],[28.6,31.6],[40,24]],tone,glow,3.6);
 }},
 // Willis Tower: nine square tubes that end at different heights, black
 // aluminum with bands of louvers, two white masts and a hall of glass below.
 willis:{lot:[38,34],ground:'#a9a598',scale:1.6,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),x0=12,y0=6,t=3.4,F=.47,skin='#3b4247',dark='#22282c';
  let art=street(38,29,5,tone)+paint([[x0+10.2,y0+10.2,.04],[38,y0+4.4,.04],[38,y0-1.2,.04],[x0+10.2,y0,.04]],shadow);
  // Heights in floors by row from the back, from left to right.
  const tall=[[66,90,50],[108,108,90],[50,90,66]],tubes=tall.flatMap((row,j)=>row.map((h,i)=>({x:x0+i*t,y:y0+j*t,h,i,j})));
  const wall=(put,a,wide,from,to,side)=>{
   const z0=from*F,z1=to*F;if(z1-z0<.2)return '';
   let s='';const seen=Array.from({length:Math.floor((to-from)/2)},(_,k)=>from+k*2);
   s+=lines(seen.map(f=>[put(a+.15,(f+1)*F),put(a+wide-.15,(f+1)*F)]),lit?tone('#4d5a62'):tone(side?'#4f5d66':'#66757f'),.3);
   s+=lines([1,2,3].map(k=>[put(a+wide*k/4,z0),put(a+wide*k/4,z1)]),tone(skin,side?.62:.86),.16);
   if(glow)s+=panes(seen.flatMap(f=>[0,1,2,3].filter(k=>(f*7+k*13+Math.round(a*3)+(side?5:0))%5<2).map(k=>patch(put,a+.18+k*wide/4,(f+.6)*F,wide/4-.32,.44))),side?'#c9a769':'#e9c98a');
   for(const [b,e] of [[29,33],[64,66],[88,90],[104,108]])if(b>=from&&e<=to)s+=paint(patch(put,a,b*F,wide,(e-b)*F),tone(dark,side?.62:.95))+lines(Array.from({length:Math.max(1,(e-b)*2)},(_,k)=>[put(a,(b+(k+.5)/2)*F),put(a+wide,(b+(k+.5)/2)*F)]),tone('#4a5257',side?.7:1),.08);
   return s;
  };
  for(const {x,y,h,i,j} of tubes){
   const right2=tall[j][i+1]||0,front2=tall[j+1]?.[i]||0;
   art+=form(cube(x,y,t,t,0,h*F,skin,'#5a6266'));
   art+=wall(right(x+t+.02),y,t,Math.max(right2,5),h,true)+wall(front(y+t+.02),x,t,Math.max(front2,5),h,false);
   art+=lines([[[x+t,y+t,Math.max(5,Math.min(right2,front2))*F],[x+t,y+t,h*F]]],tone('#7a878e',.9),.14)+lines([[[x,y+t,h*F],[x+t,y+t,h*F],[x+t,y,h*F]]],tone('#8d999e'),.16);
   if(h<108)art+=form(cube(x+.8,y+.8,1.6,1.4,h*F,.5,'#4a5257','#6b7478'));
  }
  // The masts on the roof.
  const top=108*F,mast=(x,y)=>form(ring(x,y,[.75,.75],top,[.62,.62],top+2.6,'#e4e6e0',{n:10}))+line([[x,y,top+2.6],[x,y,top+7.4]],on('#eef0ea'),.62)+line([[x,y,top+7.4],[x,y,top+11.4]],on('#d9dcd6'),.32)+line([[x,y,top+11.6],[x,y,top+11.65]],on('#d5604e'),.6);
  art+=form(cube(x0+.7,y0+t+.7,5.4,2,top,.8,'#4a5257','#666f73'))+mast(x0+1.7,y0+t*1.5)+mast(x0+t+1.8,y0+t*1.5);
  // The hall around its foot, with a garden on the roof.
  const hx=6,hw=25,hy=y0+3*t,hd=8.6,hh=4.6,pane=glow?'#ffdc98':lit?tone('#4b626c'):tone('#7fa3ae');
  art+=panes([shade(hx+hw,hy,hd,hh,38)],shadow)+form(cube(hx,hy,hw,hd,0,hh,'#8d9a9d','#6d8f59'))+glaze(hx,hy,hw,hd,.1,hh-.7,pane,{cols:15,side:5,rows:2,fill:.9,tall:.88})+line([[hx,hy+hd+.04,hh-.2],[hx+hw+.04,hy+hd+.04,hh-.2],[hx+hw+.04,hy,hh-.2]],tone('#2b3236'),.5);
  art+=paint(slab(hx+1,hy+1.2,11,5.6,hh+.03),tone('#c4bba6'))+form(vault(hx+14,hy+1,9,5.6,hh+.05,2.2,i=>glow?(i%2?'!#ffdc98':'!#ecc47e'):i%2?'#a9c0c6':'#93adb5',6))+paint([...Array.from({length:7},(_,i)=>[hx+23.02,hy+3.8-2.8*Math.cos(pi*i/6),hh+.05+2.2*Math.sin(pi*i/6)])],glow?'#d9b06c':tone('#6f8c95'));
  art+=people([[hx+3,hy+3,'#a4574a',hh],[hx+5,hy+4,'#4f7286',hh],[hx+9,hy+2.6,'#c79a48',hh]],tone,glow)+form(cube(15.6,hy+hd,5.8,1.5,3,.4,'#2b3236'))+panes([patch(front(hy+hd+.05),16.4,.1,4.2,2.6)],glow?'#fff0c8':tone('#4b626c'));
  return art+onSign('WILLIS',7.2,hy+hd+.08,1.15,.72,.62,on('#f0f2ec'),.26)+grove([[3,27,.9],[2.6,20,1],[3,12,.9],[34.4,27,.9],[34.8,20,1]],tone,'#6f9a58')+people([[12,28.2,'#4f7286'],[14.6,28.4,'#a4574a'],[19,28,'#d9d4c8'],[24.4,28.3,'#c79a48'],[31,28.2,'#5f7d63']],tone,glow)+lamps([[5,28.6],[33,28.6]],tone,glow)+form([...cab(4,29.7,'#c79a48'),...cab(18,32,'#d9d4c8'),...cab(29,29.7,'#4f7286')]);
 }},
 // Navy Pier: a glass arch between brick towers, the wheel, halls with glass roofs
 // and the domed ballroom at the end of the pier, with boats beside it.
 navypier:{lot:[72,44],ground:'#35606e',scale:1.65,draw(k){
  const {form,tone,glow,boat}=k,on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':tone('#4d646d'),brick='#ab7355',stone='#dccfb4',plank='#b39c7d',z=1.6,px=3,py=7,pw=64,pd=20;
  let art=crests([[4,3],[18,2,3],[36,3.4],[52,2,3],[68,10],[2,31.6],[12,36,3],[27,33,2],[34,41,3],[58,38,3],[68,31],[4,41]],tone('#6b939d'));
  art+=panes([[[px+pw,py+pd,.02],[px+pw+1.6,py+pd-1.2,.02],[px+pw+1.6,py-.6,.02],[px+pw,py,.02]],slab(px,py+pd,pw,.9)],shadow)+form(cube(px,py,pw,pd,0,z,'#7d7364',plank))+lines(Array.from({length:32},(_,i)=>[[px+.6+i*2.02,py+pd+.03,0],[px+.6+i*2.02,py+pd+.03,z-.3]]),tone('#5b5348'),.34);
  art+=paint(slab(px,py+15.4,pw,4.6,z+.02),tone('#c9bda4'))+lines(Array.from({length:32},(_,i)=>[[px+i*2,py+15.4,z+.03],[px+i*2,py+pd,z+.03]]),tone('#b5a78d'),.09);
  const hall=(x,y,w,d,h,c,roof)=>panes([shade(x+w,y,d,h).map(([a,b])=>[Math.min(a,px+pw),b,z+.03])],shadow)+form(cube(x,y,w,d,z,h,c,roof));
  // A roof like half a barrel from front to back, with its glass front.
  const barrel=(x,w,y0,y1,b,h,c,n=8)=>{const p=i=>[x+w/2-w/2*Math.cos(pi*i/n),b+h*Math.sin(pi*i/n)];return Array.from({length:n},(_,i)=>{const [a,e]=p(i),[g,k]=p(i+1);return [[[a,y1,e],[a,y0,e],[g,y0,k],[g,y1,k]],typeof c==='function'?c(i):c,[e-k,0,g-a]]})};
  const bow=(x,w,y,b,h,n=16)=>Array.from({length:n+1},(_,i)=>[x+w/2-w/2*Math.cos(pi*i/n),y,b+h*Math.sin(pi*i/n)]),mint=glow?'#ffe2a6':tone('#a9c6bd');
  art+=panes([shade(26,8,10,5.6).map(([a,b])=>[a,b,z+.03])],shadow);
  // The long glass halls behind, and the white tent between them.
  art+=hall(27,8.4,30,6,3.8,stone,'#a7b0ae')+form(Array.from({length:3},(_,i)=>pitched(flat,33+i*8,14.6,8,6.4,z+3.8,2,'#8fa9a4',stone,{across:true})).flat())+panes([...grid(front(14.43),27.4,z+.4,29.2,2.6,16,1,.72,1),...Array.from({length:3},(_,i)=>[[34.4+i*8,14.63,z+4.1],[39.6+i*8,14.63,z+4.1],[37+i*8,14.63,z+5.4]])],dark)+line([[27,14.45,z+3.4],[57,14.45,z+3.4]],tone(stone),.34);
  art+=form(Array.from({length:12},(_,i)=>{const at=k=>[30.2+3.9*Math.cos(pi*k/6),11.6+3.4*Math.sin(pi*k/6),z+3.9+(k%2?0:.5)],m=pi*(i+.5)/6;return [[at(i),at(i+1),[30.2,11.6,z+8.4]],i%2?'#eceee9':'#d9ddd8',[Math.cos(m),Math.sin(m),.7]]}))+line([[30.2,11.6,z+8.4],[30.2,11.6,z+9.8]],tone('#c9cdc6'),.18);
  // The entrance: three floors of brick with stone trim, a great glass arch
  // with the name, and a tower with eight sides at each corner.
  const ex=4.4,ew=21.6,ey=8,ed=10,eh=5.6,ef=ey+ed,E=front(ef+.04),E2=right(ex+ew+.04);
  art+=form(cube(ex,ey,ew,ed,z,eh,brick,'#a39a8a'))+panes([...grid(E,ex+3.6,z+2.3,ew-7.2,3,12,2,.62,.72),...grid(E,ex+3.6,z+.1,ew-7.2,2,8,1,.8,.95),...grid(E2,ey+.5,z+.4,ed-3.4,4.8,4,2,.56,.7)],dark)+line([[ex+2,ef+.05,z+2.15],[ex+ew+.05,ef+.05,z+2.15],[ex+ew+.05,ey,z+2.15]],tone(stone),.36)+line([[ex+2,ef+.05,z+eh-.1],[ex+ew+.05,ef+.05,z+eh-.1],[ex+ew+.05,ey,z+eh-.1]],tone('#ece2c9'),.5);
  const vx=ex+4.2,vw=ew-8.4,vb=z+eh,vh=4.6;
  art+=form(barrel(vx,vw,ey+.4,ef-.7,vb,vh,i=>glow?(i%2?'!#d9b06c':'!#c79c5a'):i%2?'#dfe3dd':'#cfd6d1'))+paint(bow(vx,vw,ef-.68,vb,vh),mint)+lines([...Array.from({length:7},(_,i)=>{const a=vx+vw*(i+1)/8,q=Math.sqrt(1-((i+1)/4-1)**2);return [[a,ef-.66,vb],[a,ef-.66,vb+vh*q]]}),[[vx+.4,ef-.66,vb+1.5],[vx+vw-.4,ef-.66,vb+1.5]]],tone(glow?'#a07c48':'#e4ece6'),.12)+lines([bow(vx,vw,ef-.6,vb,vh)],tone('#f0f1ec',glow?1.3:1),.5)+lines([bow(vx+.75,vw-1.5,ef-.58,vb,vh-.65)],tone('#7f9a92'),.18);
  art+=onSign('NAVY PIER',vx+1.65,ef-.55,vb+.95,.76,.8,on('#a8432f'),.36);
  art+=form(cube(ex+3.8,ef,ew-7.6,1.3,z+2.05,.35,'#b5553f'));
  const tower=(x,y,r=2.3,h=9.4)=>{
   const P=(a,k=1)=>Array.from({length:8},(_,i)=>[x+r*k*Math.cos(pi*(i+a)/4),y+r*k*Math.sin(pi*(i+a)/4)]),o=P(.5),faces=o.map((p,i)=>[p,o[(i+1)%8]]).filter(([a,b])=>(b[1]-a[1])*.406+(a[0]-b[0])*.648>.2),on2=([a,b],s,e)=>{const m=(t,k)=>a[k]+(b[k]-a[k])*t;return (u,q)=>[m(s+(e-s)*u,0),m(s+(e-s)*u,1),q]};
   return form(prism(o,z,h,brick))+faces.map(f=>panes([patch(on2(f,.06,.24),0,z+.2,1,h-.8),patch(on2(f,.76,.94),0,z+.2,1,h-.8)],tone('#dccfb4',.8))+panes([patch(on2(f,.34,.66),0,z+1.4,1,h-3.2)],dark)+lines([4.2,6.4].map(q=>[on2(f,.34,.66)(0,z+q),on2(f,.34,.66)(1,z+q)]),tone(stone,.8),.2)).join('')+form([...prism(P(.5,1.1),z+h-.6,.7,'#ece2c9'),...prism(P(.5,.8),z+h+.1,1.1,glow?'!#e2b978':'#6f8a80'),...prism(P(.5,.94),z+h+1.2,.3,'#8fa9a0'),...P(.5,.9).map((p,i,l)=>[[[...p,z+h+1.5],[...l[(i+1)%8],z+h+1.5],[x,y,z+h+2.6]],'#7d988f',[p[0]-x,p[1]-y,1]])])};
  art+=tower(ex+2,ef-1.4)+tower(ex+ew-2,ef-1.4);
  // The domed ballroom at the end, with its own two towers.
  art+=tower(56.2,8.8,1.7,8.6)+hall(55.4,9,10.6,7.6,4.2,brick,'#a7a297')+panes([...Array.from({length:4},(_,i)=>arch(front(16.63),56+i*2.5,z+.5,1.8,2.9)),...Array.from({length:3},(_,i)=>arch(right(66.03),9.6+i*2.3,z+.5,1.6,2.9))],dark)+line([[55.4,16.65,z+4],[66.04,16.65,z+4],[66.04,9,z+4]],tone(stone),.4);
  art+=form([...ring(60.7,12.8,[3.9,3.9],z+4.2,[3.9,3.9],z+5,stone,{n:20}),...Array.from({length:5},(_,i)=>ring(60.7,12.8,[3.9*Math.cos(pi*i/10),3.9*Math.cos(pi*i/10)],z+5+3.2*Math.sin(pi*i/10),[3.9*Math.cos(pi*(i+1)/10),3.9*Math.cos(pi*(i+1)/10)],z+5+3.2*Math.sin(pi*(i+1)/10),'#a9b5ad',{n:20})).flat()])+tower(65,8.8,1.7,8.6);
  // The wheel over its garden, with a round booth and trees.
  art+=ferris(41,18.6,z+13.4,10.4,z,28,k);
  art+=form([...cube(36,21,10,2.6,z,.7,'#d6d0c0'),...ring(50,22.8,[1.6,1.6],z,[1.6,1.6],z+2.2,glow?'!#ffdc98':'#6f8c95',{n:14}),...ring(50,22.8,[2.2,2.2],z+2.2,[.05,.05],z+3.5,'#b5553f',{n:14})]);
  art+=grove([[28.4,20.8,.8],[31.4,20.6,.85],[53.4,20.4,.8],[56.4,20.6,.85]].map(([x,y,s])=>[x,y,s]),(c,by)=>tone(c,by),'#6f9a58').replace(/$/,'');
  art+=people([[9,20.6,'#a4574a',z],[11,21.6,'#4f7286',z],[14,20.8,'#c79a48',z],[19,23.6,'#5f7d63',z],[24,24.4,'#a4574a',z],[25.2,24.2,'#d9d4c8',z],[31,23.8,'#4f7286',z],[36,24.8,'#c79a48',z],[42.6,25,'#8d6a9a',z],[50.4,24.4,'#a4574a',z],[56,22,'#4f7286',z],[60.4,20.6,'#c79a48',z],[63,23,'#5f7d63',z]],tone,glow);
  art+=lines([[[px,py+pd,z+.95],[px+pw,py+pd,z+.95],[px+pw,py,z+.95]],...Array.from({length:33},(_,i)=>[[px+i*2,py+pd,z],[px+i*2,py+pd,z+.95]]),...Array.from({length:11},(_,i)=>[[px+pw,py+i*2,z],[px+pw,py+i*2,z+.95]])],tone('#d9dcd6',glow?1.2:1),.13)+lamps([[7,25.6,z],[21.4,25.6,z],[33.8,25.6,z],[45.6,25.6,z],[59.4,25.6,z]],tone,glow,3.4);
  // A tall ship with red sails, a white lake boat and a small sailboat.
  const fx=22,fy=33.4,hull=[[0,-1],[1.2,-1.4],[13.6,-1.4],[15.4,-.9],[16.4,0],[15.4,.9],[13.6,1.4],[1.2,1.4],[0,1],[-.8,0]].map(([a,b])=>[fx+a,fy+b]),deck=f=>hull.map(([x,y])=>[fx+7+(x-fx-7)*f,fy+(y-fy)*Math.min(1,f+.08)]);
  art+=panes([hull.map(([x,y])=>[x+.9,y-.4,.04])],shadow)+form(prism(hull,.05,1,'#e6e7e1','#c9ccc5'))+line([[fx+.6,fy+1.2,.8],[fx+13.6,fy+1.43,.8],[fx+15.6,fy+.7,.8]],tone('#3f6fa0',glow?1.4:1),.36)+form(prism(deck(.86),1.05,1.15,'#eceee8','#c9ccc5'))+panes(grid((a,q)=>[a,fy+1.36,q],fx+2,1.35,11,.6,12,1,.66,1),dark)+form(prism(deck(.6),2.2,.95,'#eceee8','#d3d6cf'))+panes(grid((a,q)=>[a,fy+.98,q],fx+3.6,2.5,7,.46,8,1,.6,1),dark)+form(cube(fx+9.4,fy-.5,1.2,1,3.15,.7,'#3f6fa0'));
  return art+boat(8.4,37.4,'#f0ece0',{sail:'#b5553f',size:1.7})+boat(52,36.4,'#7a4a36',{sail:'#d9b46a',size:1.9})+boat(63,33,'#f0ece0',{sail:'#e6e8e3',size:-1.2});
 }},
 // Buckingham Fountain: three tiers of pink marble in a wide basin, bronze sea
 // horses and a jet as high as a house, among flower beds.
 buckingham:{lot:[46,42],ground:'#c9bda2',scale:1.35,draw({form,tone,glow}){
  const on=(hex,by)=>glow?hex:tone(hex,by),cx=23,cy=19,pink='#d8b7a2',water=glow?'#5f9fb0':tone('#7fb4bf'),light=glow?'#cfe6ea':tone('#b9dbe0'),spray=glow?'#e9f4f4':'#f7fbfb';
  // The basin has four rounded bays between square corners.
  const leaf=(r,z,k=1)=>Array.from({length:72},(_,i)=>{const a=2*pi*i/72,q=Math.abs(((a/(pi/2)+.5)%1)-.5)*2,f=r*(1+.1*k*Math.cos(4*a));return [cx+f*Math.cos(a)*(q>=0?1:1),cy+f*Math.sin(a),z]});
  let art=paint(slab(1,1,44,36),tone('#d6cbb2'))+panes([leaf(16.6,.03)],tone('#c2b498'));
  const wall=(r,z,h,c,t)=>{const p=leaf(r,z);return form(prism(p.map(([x,y])=>[x,y]),z,h,c,t))};
  art+=panes([leaf(14.9,.05).map(([x,y,z])=>[x+.9,y-.4,z])],shadow)+wall(14.4,0,1.3,pink,'#e4cab7')+panes([leaf(13.6,1.33)],water)+lines([leaf(12,1.35),leaf(9.4,1.35)].map(l=>[...l,l[0]]),light,.12);
  // Arcs of water from the edge, and pairs of sea horses.
  const arcs=(n,r0,r1,z0,z1,h,w,from=0)=>lines(inOrder(Array.from({length:n},(_,i)=>{const a=from+2*pi*i/n;return [Math.cos(a),Math.sin(a)]})).map(([c,s])=>Array.from({length:9},(_,k)=>{const t=k/8,r=r0+(r1-r0)*t;return [cx+r*c,cy+r*s,z0+(z1-z0)*t+4*h*t*(1-t)]})),spray,w);
  const horse=(a,k)=>{const x=cx+10.8*Math.cos(a+k*.2),y=cy+10.8*Math.sin(a+k*.2),out=Math.cos(a)>0?1:-1,at=flatly(x,y,1.3,1.05),c=glow?'#7fae98':'#4f8573',go=(pts,w,hex=c,by=1)=>line(pts.map(([u,v])=>at([u*out,v])),on(hex,by),w);
   return go([[-1.9,1.55],[-2.25,1.75],[-2.55,1.4],[-2.45,.85],[-1.9,.4],[-1.2,.25]],.34)+go([[-1.6,.3],[-1,.3],[-.35,.5],[.15,.9]],.8)+go([[.1,.85],[.4,1.4],[.45,2],[.7,2.45]],.62)+go([[.75,2.45],[1.4,2]],.44)+go([[.2,.7],[1,1.05],[1.3,.6]],.26,c,1.14)+go([[.1,.55],[.8,.5],[1,.05]],.26,c,1.14)+go([[-.15,1.2],[.1,1.7],[.2,2.3],[.55,2.75]],.22,c,1.3)};
  const pairs=[pi*1.25,pi*1.75,pi*.75,pi*.25];
  art+=pairs.slice(0,2).map(a=>horse(a,-1)+horse(a,1)).join('')+arcs(28,13.2,6.4,1.4,3.4,1.6,.16);
  // The three tiers.
  const bowl=(r,z,h,foot)=>form([...ring(cx,cy,[foot,foot],z-1.8,[foot*1.1,foot*1.1],z,'#c7a48f',{n:20}),...ring(cx,cy,[foot*1.2,foot*1.2],z,[r,r],z+h*.7,'#cba995',{n:32}),...ring(cx,cy,[r,r],z+h*.7,[r,r],z+h,pink,{n:32}),disc(cx,cy,r,r,z+h,'#e4cab7',32)])+panes([oval(cx,cy,r-.5,r-.5,z+h+.03,32)],water);
  const fall=(r,z,low)=>lines(Array.from({length:26},(_,i)=>{const a=-.55+i*.108*1.1;return [[cx+(r+.05)*Math.cos(a),cy+(r+.05)*Math.sin(a),z],[cx+(r+.4)*Math.cos(a),cy+(r+.4)*Math.sin(a),low+.6],[cx+(r+.5)*Math.cos(a),cy+(r+.5)*Math.sin(a),low]]}),spray,.13);
  art+=bowl(6.6,2.4,1,3.6)+fall(6.6,3.4,1.4)+bowl(4.1,4.9,.9,2)+fall(4.1,5.8,3.5)+bowl(2.2,7.1,.8,1.1)+fall(2.2,7.9,5.9);
  // The great jet, and lower ones around it.
  const jet=(x,y,z,h,w)=>paint([[x-w*.3,y,z],[x+w*.3,y,z],[x+w*.55,y,z+h*.55],[x+w,y,z+h*.86],[x+w*.45,y,z+h],[x-w*.5,y,z+h*.98],[x-w,y,z+h*.84],[x-w*.5,y,z+h*.5]],glow?'#cfe4ea':'#e6f2f4')+paint([[x-w*.16,y,z],[x+w*.16,y,z],[x+w*.3,y,z+h*.6],[x+w*.35,y,z+h*.93],[x-w*.3,y,z+h*.95],[x-w*.25,y,z+h*.5]],spray);
  art+=[.5,1.5,2.5,3.5,4.5,5.5].map(i=>pi*i/3).map(a=>[cx+1.3*Math.cos(a),cy+1.3*Math.sin(a)]).sort((a,b)=>a[1]-b[1]).map(([x,y])=>jet(x,y,7.9,5.4,.4)).join('')+jet(cx,cy,7.9,19,1.5);
  art+=pairs.slice(2).map(a=>horse(a,-1)+horse(a,1)).join('');
  // Flower beds with clipped hedges in the corners.
  const bed=(x,y,w,d,c)=>form(cube(x,y,w,d,0,.55,'#5f8a4e','#6f9a58'))+lines(Array.from({length:3},(_,j)=>Array.from({length:Math.floor(w/.9)},(_,i)=>[[x+.55+i*.9,y+d*(j+.5)/3,.7],[x+.58+i*.9,y+d*(j+.5)/3,.7]])).flat(),tone(c,glow?1.3:1),.5);
  art+=bed(1.6,33,11.6,3.2,'#c9685c')+bed(32.8,33,11.6,3.2,'#d9b04f')+bed(39.4,2,5,8,'#c78aa6');
  art+=grove([[3,3,1],[7.4,2.4,.9],[2.6,8,.9],[2.4,26,.8],[43.6,14,.8],[43.8,27,.85]],tone,'#5f9356');
  art+=people([[15.6,35,'#a4574a'],[16.8,35.4,'#4f7286'],[21,36,'#c79a48'],[24.6,35.2,'#5f7d63'],[29,36,'#d9d4c8'],[30.2,35.6,'#a4574a'],[40.4,24,'#4f7286'],[5,20,'#c79a48']],tone,glow);
  return art+paint(slab(0,38,46,4),tone('#66696c'))+lines([[[1,40,.04],[45,40,.04]]],tone('#d9c58a'),.14)+lamps([[14,37],[32,37],[1.4,37],[44.6,37]],tone,glow,3.6)+form([...cab(8,38.4,'#d9d4c8'),...cab(30,40.4,'#a4574a')]);
 }},
 // The Chicago Theatre: tan terracotta around a great round arch, the painted
 // marquee with its name on top, and the upright sign at the left corner.
 chicagotheatre:{lot:[40,36],ground:'#a39d92',scale:1.35,beams:[[4,18,14],[35.6,14,9]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#3f545c'):tone('#5a6f77'),cream=glow?'#ecdcb6':'#dfcfab',deep=glow?'#c9b080':'#b9a57c',pale=glow?'#f6ead0':'#ece0c2',red='#b0452f',gold='#d8a045',x=13,w=17,y=24,h=20.4,mid=x+w/2;
  let art=street(40,30.4,5.6,tone);
  // The old store next door: brown stone with a shop front of iron.
  const shop=(a,b,c,k,rows,cols)=>form([...cube(a,5,b,y-5.6,0,c,k,'#827c72'),...cube(a-.1,5,b+.2,y-5.2,c-.1,.6,'#5f5a52','#827c72')])+panes(grid(front(y-.57),a+.5,4,b-1,c-4.9,cols,rows,.56,.62),dark)+form(cube(a-.05,y-.6,b+.1,.25,3.4,.5,'#5d6f68'))+panes(grid(front(y-.57),a+.3,.2,b-.6,3,cols,1,.82,.92),dark);
  art+=shop(1.4,11.5,13.6,'#8f8272',4,6)+form(cube(5,8,5,5,14.2,2,'#7d766b','#8b857b'));
  // The house itself, with a plain wall and a fire escape at the side.
  art+=panes([shade(x+w,5,y-5,h,40)],shadow)+form([...cube(x,5,w,y-5,0,h-1,cream,'#9d9585'),...cube(x+5,9,7,6,h-1,1.8,'#a89c86','#948d80')]);
  const r=right(x+w+.03);
  art+=panes([...grid(r,6,h-3.8,17,2,6,1,.42,.9),...[0,1,2,3].map(i=>arch(r,7+i*4,8.6,1.7,4))],dark)+line([r(5,h-4.6),r(y,h-4.6)],tone(deep),.4);
  art+=lines([9.4,12.6,15.4].map(z=>[r(15.4,z),r(22.6,z)]),tone('#4a4642'),.34)+lines([[r(16,9.4),r(21.6,12.6)],[r(21.6,12.6),r(16,15.4)],[r(16,6),r(21.6,9.4)],...[9.4,12.6,15.4].flatMap(z=>[[r(15.4,z+1),r(22.6,z+1)],[r(15.4,z),r(15.4,z+1)],[r(22.6,z),r(22.6,z+1)]])],tone('#4a4642'),.16);
  // The front: windows under the roof, a carved band, and the arch in rings.
  const f=front(y+.05),bow=(R,z=9.4,n=18)=>[f(mid+R,5),...Array.from({length:n+1},(_,i)=>f(mid+R*Math.cos(pi*i/n),z+R*Math.sin(pi*i/n))),f(mid-R,5)];
  art+=form([x,x+w-2.5].flatMap(a=>[...cube(a,y,2.5,.4,0,h-4.5,pale),...cube(a+.3,y+.4,1.9,.25,3.4,h-8.6,cream)]));
  art+=panes(grid(front(y+.05),x+.7,h-3.4,w-1.4,2.3,6,1,.5,.86),dark)+form([...cube(x-.3,y-.2,w+.6,1,h-4.5,.7,pale),...cube(x-.5,y-.5,w+1,1.5,h-1,.75,pale,'#b5a98f')])+form(Array.from({length:9},(_,i)=>cube(x+.1+i*2.02,y+.3,.7,.5,h-.25,.6,pale)).flat());
  art+=panes([bow(5.75)],on(pale))+panes([bow(5.3)],on(deep))+panes([bow(4.7)],on(cream))+panes([bow(4.2)],on(deep))+panes([bow(3.7)],dark);
  art+=lines(Array.from({length:15},(_,i)=>{const a=pi*(i+.5)/15;return [f(mid+4.8*Math.cos(a),9.4+4.8*Math.sin(a)),f(mid+5.2*Math.cos(a),9.4+5.2*Math.sin(a))]}),on(pale),.3);
  const bar=tone(glow?'#a07c48':lit?'#8b7d60':'#c9bb98');
  art+=lines([Array.from({length:17},(_,i)=>f(mid+1.9*Math.cos(pi*i/8),9.7+1.9*Math.sin(pi*i/8))),...[0,1,2,3,4].map(i=>{const a=pi*i/4;return [f(mid+1.9*Math.cos(a),9.7+1.9*Math.sin(a)),f(mid+3.7*Math.cos(a),9.4+3.7*Math.sin(a))]}),[f(mid-1.9,9.7),f(mid-1.9,5)],[f(mid+1.9,9.7),f(mid+1.9,5)],[f(mid-3.7,7.6),f(mid+3.7,7.6)]],bar,.2);
  art+=lines([x+2.9,x+5.2,x+w-7.2,x+w-4.9].map(a=>[0,1,2,3,4].map(k=>f(a+k*.5,15.35-.45*Math.sin(pi*k/4)))),on(deep),.24);
  // Doors, and the marquee: a white board for the show in a painted frame.
  art+=panes(grid(f,x+1,.1,w-2,2.9,8,1,.8,1),glow?'#fff0c8':tone('#5b4a38'))+paint(slab(x+.4,y,w-.8,4.6,.05),glow?'#c9a769':tone('#8f897d'));
  const mx=x+.7,mw=w-.9,my=y+.3,md=4.4,F=front(my+md+.05),R=right(mx+mw+.05),bulbs=(a,b,n)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n,p=a.map((v,k)=>v+(b[k]-v)*t);return [p,[p[0]+.02,p[1],p[2]]]}),lamp=glow?'#fff3c4':tone('#f6ecc9');
  art+=form([...cube(mx,my,mw,md,3.1,3.5,red,'#8a4a38'),...cube(mx-.15,my,mw+.3,md+.15,3,.35,gold),...cube(mx-.15,my,mw+.3,md+.15,6.4,.35,gold,'#8a4a38')]);
  art+=paint(patch(F,mx+.8,3.75,mw-1.6,2.3),glow?'#fff8e2':tone('#f3f0e4'))+paint([R(my+md-.7,3.75),R(my+.5,3.75),R(my+.5,6.05),R(my+md-.7,6.05)],glow?'#efe0b8':tone('#f3f0e4',.72));
  art+=onSign('GLIDE TONIGHT',mx+1.55,my+md+.09,4.3,.69,.6,on('#3a3633'),.3);
  // The upright sign stands out from the corner, so it reads from the street.
  const sx=x+.1,sw=1.2,sy=y+.7,sd=4.4,z0=7.9,sh=15.4,side=sx+sw+.03;
  art+=lines([3,9,14].map(z=>[[sx+.6,y,z0+z],[sx+.6,sy+.2,z0+z]]),tone('#4a4642'),.34)+form([...cube(sx,sy,sw,sd,z0,sh,'#c4643a'),...cube(sx-.15,sy-.3,sw+.3,sd+.6,z0+sh,.5,gold),...cube(sx-.05,sy-.1,sw+.1,sd+.2,z0+sh+.5,1.1,red,'#8a4a38'),...cube(sx+.1,sy+.8,sw-.2,sd-1.6,z0+sh+1.6,.9,gold),...cube(sx-.1,sy+.4,sw+.2,sd-.8,z0-.6,.6,gold)]);
  art+=paint([[side,sy+sd-.45,z0+.35],[side,sy+.45,z0+.35],[side,sy+.45,z0+sh-.35],[side,sy+sd-.45,z0+sh-.35]],tone(red,glow?1.2:.86))+paint(patch(front(sy+sd+.03),sx+.25,z0+.35,sw-.5,sh-.7),tone(red,glow?1.3:1));
  art+=[...'CHICAGO'].map((ch,i)=>onRight(ch,side+.02,sy+sd/2+1.3,z0+sh-1.95-i*2.1,2.6,.68,glow?'#fff6dc':tone('#fbf6e6'),.36)).join('');
  art+=lines([...bulbs([side,sy+.2,z0+.2],[side,sy+.2,z0+sh-.2],20),...bulbs([side,sy+sd-.2,z0+.2],[side,sy+sd-.2,z0+sh-.2],20)],lamp,.22);
  // On top of the marquee: scrolls, a painted sun and the name.
  const c0=mx+mw/2,top=6.75,crest=[[-7.9,0],[-7.7,1.1],[-6.9,1.5],[-6,1.1],[-4.6,1],[-2.6,1.7],[2.6,1.7],[4.6,1],[6,1.1],[6.9,1.5],[7.7,1.1],[7.9,0]].map(([a,z])=>F(c0+a,top+z)),ball=(q,c)=>panes([oval(0,0,q,q,0,18).map(([u,v])=>F(c0+u,8.2+v))],on(c));
  art+=paint(crest,on('#c4643a'))+lines([crest],on(gold),.3)+lines([-1,1].map(s=>[[7,.9],[6.4,.45],[5.2,.5],[4,.9],[2.8,.8]].map(([a,z])=>F(c0+s*a,top+z))),on(gold),.24)+ball(2.25,red)+ball(1.95,gold)+ball(1.45,'#4a6f8c')+ball(1,'#d8a045');
  art+=onSign('CHICAGO',c0-6.45,my+md+.09,7.65,1.29,.62,on('#7a3324'),.62)+onSign('CHICAGO',c0-6.6,my+md+.14,7.75,1.29,.62,glow?'#fff6dc':tone('#fbf8ee'),.42);
  art+=lines([...bulbs([mx,my+md+.17,6.58],[mx+mw,my+md+.17,6.58],24),...bulbs([mx,my+md+.17,3.17],[mx+mw,my+md+.17,3.17],24),...bulbs([mx+mw+.17,my+md,6.58],[mx+mw+.17,my,6.58],7),...bulbs([mx+mw+.17,my+md,3.17],[mx+mw+.17,my,3.17],7)],lamp,.26);
  // Across the alley: a low shop.
  art+=form([...cube(32.2,6,6.6,y-7,0,8,'#a79c8a','#8b857b'),...cube(32.1,6,6.8,y-6.9,7.9,.5,'#cfc4aa','#8b857b')])+panes([...grid(front(y-.97),32.6,4,5.8,3.4,3,1,.6,.8),...grid(front(y-.97),32.5,.2,6,2.9,2,1,.84,.92),...grid(right(38.83),7,4,15,3.4,6,1,.5,.8)],dark);
  art+=glow?spotlight(4,18,13.5,glow,box)+spotlight(35.6,14,8.4,glow,box):'';
  return art+people([[8.4,29.2,'#a4574a'],[10.6,29.6,'#4f7286'],[15,29.6,'#c79a48'],[18.4,29.8,'#5f7d63'],[21.6,29.6,'#d9d4c8'],[22.8,29.8,'#a4574a'],[31.4,29.4,'#8d6a9a'],[34,29.6,'#4f7286']],tone,glow)+lamps([[5,30],[36,30]],tone,glow)+grove([[2.4,28.6,.7],[38,28.6,.7]],tone,'#6f9a58')+form([...cab(4,31.2,'#c79a48'),...cab(18,34,'#4f7286'),...cab(29,31.2,'#d9d4c8')]);
 }},
 // Wrigley Field: the red marquee at the corner, ivy on the outfield wall, the
 // green scoreboard above the bleachers and seats on the roofs across the street.
 wrigley:{lot:[68,64],ground:'#a39f93',scale:1.65,flood:true,beams:[[34,51.4,9.6],[55,30,9.6]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#5f7f86'),green='#2f5b48',cream='#ddd8c8',brick='#9c5a45',hx=46,hy=42,L=15,B=12;
  let art=paint(slab(0,60,68,4),tone('#66696c'))+lines([[[1,62,.04],[67,62,.04]]],tone('#d9c58a'),.14)+paint(slab(9,7.4,59,3,.03),tone('#6d7073'))+paint(slab(8,7.4,3,56.6,.03),tone('#6d7073'));
  // Houses across the street, with rows of seats on their roofs.
  const house=(x,y,w,d,h,c,faces)=>form(cube(x,y,w,d,0,h,c,'#7f7a70'))+form([...cube(x-.1,y+d-.2,w+.2,.35,h-.5,.55,'#d6cbb2')])+panes([...(faces!=='side'?grid(front(y+d+.03),x+.25,.5,w-.5,h-1.1,Math.round(w/2.3),3,.5,.62):[]),...(faces!=='front'?grid(right(x+w+.03),y+.25,.5,d-.5,h-1.1,Math.round(d/2.6),3,.5,.62):[])],dark)+form([0,1,2].flatMap(k=>cube(x+.5,y+d-1.8-k*1.2,w-1,1.2,h,.4+k*.8,k%2?'#8fa39b':'#a9b7b0')))+lines([[[x+.4,y+d-.4,h+.9],[x+w-.4,y+d-.4,h+.9]],...[0,.5,1].map(t=>[[x+.4+(w-.8)*t,y+d-.4,h],[x+.4+(w-.8)*t,y+d-.4,h+.9]])],tone('#5b6468'),.14);
  art+=[[12,8,7.4,'#a4694f'],[20.4,7,8,'#8d7a62'],[27.8,9,7.2,'#9c5a45'],[37.2,7.2,8.2,'#b5a486'],[44.8,8.6,7.4,'#8f5f4c'],[53.8,8,7.8,'#a08a6c']].map(([x,w,h,c],i)=>house(x,.8,w,5.6,h,c,i<5&&'front')).join('');
  art+=[[12,7.4,'#8f5f4c'],[21,7.8,'#b5a486'],[30,7.2,'#a4694f'],[39,8,'#8d7a62'],[48,7.4,'#9c5a45']].map(([y,h,c],i)=>house(.8,y,6.2,8.4,h,c,i<4&&'side')).join('');
  // The field: grass in stripes, the infield and the warning track.
  const wall=[[L,hy+2.6],[L,29],[19.4,19.8],[27.6,14.4],[37,B],[hx+2.6,B]],pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]);
  art+=paint([[hx+2.8,hy+2.8,.05],...wall.map(([x,y])=>[x,y,.05])],tone('#a8694c',turf))+paint([[hx+1.4,hy+1.4,.07],...pull(.94,.07)],tone('#4a9455',turf));
  const from=(r,a,z=.09)=>[hx-r*Math.cos(a),hy-r*Math.sin(a),z],q=pi/2,clay=tone('#c08a63',turf),chalk=on('#ffffff'),base=7.6;
  for(const [a,b] of [[14,17],[20,23],[26,28.6]])art+=paint([...Array.from({length:13},(_,i)=>from(b,q*i/12)),...Array.from({length:13},(_,i)=>from(a,q*(12-i)/12))],tone('#56a261',turf));
  art+=paint([[hx+.6,hy+.6,.1],...Array.from({length:13},(_,i)=>[hx-5-7.4*Math.cos(-.62+(q+1.24)*i/12),hy-5-7.4*Math.sin(-.62+(q+1.24)*i/12),.1])],clay)+paint([[hx-1.3,hy-1.3,.12],[hx-base+.9,hy-1.3,.12],[hx-base+.9,hy-base+.9,.12],[hx-1.3,hy-base+.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx-base/2-.2,hy-base/2-.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[L+.4,hy,.15]],[[hx,hy,.15],[hx,B+.4,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx-u-.25,hy-v-.25,.5,.5,.16)),chalk)+people([[hx-4,hy-4],[hx-9,hy-2],[hx-3,hy-9.4],[hx-8,hy-9.4],[27,29],[34,22],[40,17]].map(([x,y])=>[x,y,'#efece2']),tone,glow);
  // Brick covered in ivy, and the bleachers behind it.
  const steps=5,outer=[[L-6,hy+2.6],[L-6,26],[15,15],[24,9.6],[36,B-4],[hx+2.6,B-4]],mixed=(k,z)=>wall.map(([x,y],i)=>[x+(outer[i][0]-x)*k,y+(outer[i][1]-y)*k,z]);
  for(let i=0;i<wall.length-1;i++){
   const [a,b]=[wall[i],wall[i+1]],out=[1,1,0];
   for(let k=steps-1;k>=0;k--){const p=mixed(k/steps,1.9+k*.74),r=mixed((k+1)/steps,1.9+k*.74);art+=form([[[p[i],p[i+1],r[i+1],r[i]],k%2?'#3f7358':'#4b8266',up],...(k<steps-1?[[[r[i],r[i+1],[r[i+1][0],r[i+1][1],r[i+1][2]+.74],[r[i][0],r[i][1],r[i][2]+.74]],'#7f988b',[wall[i+1][1]<wall[i][1]?1:0,1,0]]]:[]),...(i===0?[[[[...p[0].slice(0,2),0],[...r[0].slice(0,2),0],r[0],p[0]],'#5a7a6a',[0,1,0]]]:[])])}
   art+=form([[[[...a,0],[...b,0],[...b,1.9],[...a,1.9]],'#3f7a45',out]]);
   const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.4);art+=panes(Array.from({length:n},(_,k)=>{const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,at=flatly(x+.05,y+.05,.75+.5*((k*7)%3)/2,.5);return [[-1,-.4],[-.4,.7],[.5,.8],[1,0],[.3,-.8]].map(at)}),tone('#5b9a55',turf));
  }
  // Fans on the bleachers.
  const shirts=['#4f7286','#d9d4c8','#a4574a','#3f6fa0'];
  art+=shirts.map((c,m)=>lines(Array.from({length:22},(_,j)=>{const i=Math.floor(dice(j*4+m)*5),k=Math.floor(dice(j*4+m+.3)*steps),t=dice(j*4+m+.6),p=mixed((k+.5)/steps,1.95+k*.74+.35),v=p[i].map((w,z)=>w+(p[i+1][z]-w)*t);return [v,[v[0]+.02,v[1],v[2]]]}),tone(c,glow?1.3:1),.5)).join('');
  // The scoreboard with its clock, and the flags of the league above it.
  const f=frame(14.2,18.6,pi/4),face=(a,z)=>f(a,.03,z),bw=11,bz=5.4;
  art+=form([1.4,9].flatMap(a=>prism([f(a,-1.6),f(a+.7,-1.6),f(a+.7,-2.3),f(a,-2.3)],2,4,'#40574c')))+form(prism([f(0,0),f(bw,0),f(bw,-2),f(0,-2)].map(([x,y])=>[x,y]),bz,6,green,'#4b7560'))+form(prism([f(bw/2-1.4,0),f(bw/2+1.4,0),f(bw/2+1.4,-1.2),f(bw/2-1.4,-1.2)],bz+6,2,green,'#4b7560'));
  art+=lines(Array.from({length:6},(_,r)=>r).flatMap(r=>[[face(.7,bz+.7+r*.85),face(4.6,bz+.7+r*.85)],[face(6.4,bz+.7+r*.85),face(10.3,bz+.7+r*.85)]]),on('#dfe6da'),.3)+lines([[face(5.1,bz+.4),face(5.1,bz+5.6)],[face(5.9,bz+.4),face(5.9,bz+5.6)]],on('#dfe6da'),.14)+panes([oval(0,0,1,1,0,14).map(([u,v])=>face(bw/2+u*.85,bz+7+v*.85))],on('#f0f2ea'))+lines([[face(bw/2,bz+7),face(bw/2,bz+7.6)],[face(bw/2,bz+7),face(bw/2+.4,bz+7)]],on('#2f3b40'),.16);
  art+=line([f(bw/2,-.6,bz+8),f(bw/2,-.6,bz+13)],tone('#d9dcd6'),.2)+[0,1,2].map(k=>paint([f(bw/2,-.6,bz+12.6-k*1.4),f(bw/2+2.4,-.6,bz+12.2-k*1.4),f(bw/2,-.6,bz+11.5-k*1.4)],on(['#3f6fa0','#b0402f','#e8e6dc'][k]))).join('');
  // Stands around home plate: seats, the shaded deck, and a long roof.
  const seat=(p,s,P,S,n)=>form(Array.from({length:n},(_,k)=>{const at=(a,b,t)=>a.map((v,m)=>v+(b[m]-v)*t);return [[at(p,P,k/n),at(s,S,k/n),at(s,S,(k+1)/n),at(p,P,(k+1)/n)],k%2?'#3f6f58':'#4b7f66',up]}));
  const X=59,Y=56,cut=8.6,rz=6.5;
  art+=seat([L,hy+2.8,.7],[hx+1.6,hy+2.8,.7],[L,hy+8.6,3],[hx+4,hy+8.6,3],5)+seat([hx+2.8,B,.7],[hx+2.8,hy+1.6,.7],[hx+8.4,B,3],[hx+8.4,hy+4,3],5)+seat([hx+1.6,hy+2.8,.7],[hx+2.8,hy+1.6,.7],[hx+4,hy+8.6,3],[hx+8.4,hy+4,3],5);
  art+=panes([[[X,Y-cut,.03],[X+2.8,Y-cut-1.1,.03],[X+2.8,B-1,.03],[X,B,.03]]],shadow);
  const foot=[[L,Y],[X-cut,Y],[X,Y-cut],[X,B],[X-6.6,B],[X-6.6,Y-cut-2.6],[X-cut-2.6,Y-6.6],[L,Y-6.6]];
  art+=form(prism(foot,0,rz,cream,'#7b8480'));
  // Its outer walls: brick and gates below, open steel decks above.
  for(const [g,w] of [[frame(L,Y),X-cut-L],[frame(X,Y-cut,pi/2),Y-cut-B]]){
   const put=(a,z)=>g(a,.04,z),n=Math.round(w/3);
   art+=paint(patch(put,0,0,w,2.5),tone(brick,g===0?1:.74))+panes(Array.from({length:n},(_,i)=>patch(put,(i+.18)*w/n,.1,w/n*.64,1.9)),dark)+panes(Array.from({length:n},(_,i)=>patch(put,(i+.08)*w/n,3.1,w/n*.84,1.1)),glow?'#d9b06c':tone('#4d5a58'))+panes(Array.from({length:n},(_,i)=>patch(put,(i+.08)*w/n,4.8,w/n*.84,1.1)),glow?'#c9a163':tone('#4d5a58'))+lines([[put(0,2.75),put(w,2.75)],[put(0,4.5),put(w,4.5)],[put(0,6.2),put(w,6.2)]],tone(green),.34)+lines(Array.from({length:n},(_,i)=>[[put(i*w/n+.2,3),put((i+1)*w/n-.2,4.3)]]).flat(),tone('#7d918a'),.1);
  }
  const roof=[[L-.6,Y+.7],[X-cut+.3,Y+.7],[X+.7,Y-cut+.3],[X+.7,B-.6],[X-7.4,B-.6],[X-7.4,Y-cut-3],[X-cut-3,Y-7.4],[L-.6,Y-7.4]];
  art+=form(prism(roof,rz,.55,green,'#5a7a6c'))+lines([...Array.from({length:12},(_,i)=>[[L+1+i*3,Y+.6,rz+.57],[L+1+i*3,Y-7.3,rz+.57]]),...Array.from({length:12},(_,i)=>[[X+.6,B+1+i*3.1,rz+.57],[X-7.3,B+1+i*3.1,rz+.57]])],tone('#4c6b5e',glow?1.2:1),.12);
  // Floodlights stand on the roof, flags along its edge.
  const tower=(x,y,turn)=>{const g=frame(x,y,turn);return lines([[g(-1.4,0,rz+.5),g(-1.4,0,rz+3.4)],[g(1.4,0,rz+.5),g(1.4,0,rz+3.4)],[g(-1.4,0,rz+.6),g(1.4,0,rz+3.2)]],tone('#8b979b'),.2)+form(prism([g(-2,.2),g(2,.2),g(2,-.3),g(-2,-.3)],rz+3,1.7,'#7f8b8f','#a9b3b3'))+(glow?panes(grid((a,z)=>g(a,.24,z),-1.9,rz+3.1,3.8,1.5,3,2,.7,.7),'#fffbe0'):'')};
  art+=[22,33,44].map(x=>tower(x,Y-5.6,0)).join('')+[18,29,40].map(y=>tower(X-5.6,y,pi/2)).join('');
  art+=Array.from({length:9},(_,i)=>[L+2+i*3.7,Y+.4]).map(([x,y],i)=>line([[x,y,rz+.5],[x,y,rz+2.4]],tone('#d9dcd6'),.12)+paint([[x,y,rz+2.4],[x+1.3,y,rz+2.1],[x,y,rz+1.6]],on(['#3f6fa0','#e8e6dc','#b0402f'][i%3]))).join('');
  // The marquee over the main gate, on the corner.
  const g=frame(X-cut,Y,pi/4),w=cut*Math.SQRT2,put=(a,z)=>g(a,.05,z);
  art+=paint(patch(put,0,0,w,rz),on(glow?'#d8cfb4':cream,.88))+panes(Array.from({length:4},(_,i)=>patch(put,.8+i*2.7,.1,2.1,2.3)),glow?'#ffe2a6':tone('#4b5a5e'))+panes([patch(put,.7,4.9,w-1.4,1)],dark);
  const m=(a,z)=>g(a,1.75,z),sw=9.6,s0=(w-sw)/2;
  art+=form(prism([g(s0,1.7),g(s0+sw,1.7),g(s0+sw,0),g(s0,0)].map(([x,y])=>[x,y]),3,4.4,'#b0322a','#8f3a30'))+lines([[m(s0+.2,3.2),m(s0+sw-.2,3.2),m(s0+sw-.2,7.2),m(s0+.2,7.2),m(s0+.2,3.2)]],on('#f3efe0'),.2);
  const say=(text,z,wide,tall,width)=>word(text,(u,v)=>m(w/2-(text.length*1.5-.5)*wide/2+u*wide,z+v*tall),on('#fbf8ec'),width);
  art+=say('WRIGLEY FIELD',5.8,.46,.5,.24)+say('HOME OF',4.95,.27,.24,.13)+paint([m(s0+.7,3.45),m(s0+sw-.7,3.45),m(s0+sw-.7,4.65),m(s0+.7,4.65)],on('#26343a'))+say('CHICAGO CUBS',3.7,.4,.34,.19).replaceAll(on('#fbf8ec'),glow?'#ffcf6a':tone('#e6b85a'));
  art+=glow?spotlight(34,51.4,9.2,glow,box)+spotlight(55,30,9.2,glow,box):'';
  return art+grove([[12.4,58.4,.75],[20,58.5,.8],[28,58.4,.75],[64.6,14,.8],[64.8,24,.85],[64.6,35,.8]],tone,'#6f9a58')+people([[33,58.6,'#3f6fa0'],[37,58.8,'#d9d4c8'],[45,58.6,'#3f6fa0'],[50,58.4,'#a4574a'],[54.6,56.8,'#3f6fa0'],[57,57.8,'#c79a48'],[59.2,54,'#3f6fa0'],[61,55.4,'#d9d4c8'],[62.6,50,'#3f6fa0'],[62.4,44,'#a4574a']],tone,glow)+lamps([[16,59],[40,59],[63.6,58.6],[64.4,47]],tone,glow)+form([...cab(14,60.6,'#a4574a'),...cab(32,62.4,'#d9d4c8'),...cab(52,60.6,'#4f7286')]);
 }},
 // Soldier Field: the old wall with its open rows of stone columns, and inside
 // it the glass bowl, with four floors of suites stacked along the far side.
 soldierfield:{lot:[74,60],ground:'#8a9a70',scale:1.65,flood:true,beams:[[12.4,48.6,4.4],[62.6,48.6,4.4]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#45606c'):tone('#6f8a90'),stone='#d8d1bf',cap='#ebe5d5',steel='#c9cfcd',cx=37,cy=25;
  let art=paint(slab(3,4,68,49.4),tone('#b5ae9e'))+paint(slab(0,55.4,74,4.6),tone('#66696c'))+lines([[[1,57.7,.04],[73,57.7,.04]]],tone('#d9c58a'),.14);
  art+=grove([[2,20,.95],[2,32,.9],[2.2,43,.95]],tone,'#5f9356');
  // A rounded box around the middle: `a` and `b` are its half sizes.
  const n=48,ang=i=>2*pi*i/n,loop=(a,b,z,p=.5)=>Array.from({length:n+1},(_,i)=>{const c=Math.cos(ang(i)),s=Math.sin(ang(i));return [cx+a*Math.sign(c)*Math.abs(c)**p,cy+b*Math.sign(s)*Math.abs(s)**p,typeof z==='function'?z(c,s):z]});
  const band=belt;
  const outward=(z=.01)=>(x,y)=>[x,y,z],inward=(z=1)=>(x,y)=>[-x*.8,-y*.8,z];
  // The rim is low at the ends and higher along both sides.
  const rim=(c,s)=>7+(s<0?2.6:4.6)*Math.abs(s)**1.6,mid=(c,s)=>4+(s<0?1:.6)*Math.abs(s)**1.6;
  art+=panes([loop(33,21.6,.04).map(([x,y,z])=>[x+3,y-1.4,z])],shadow);
  // The field with its lines.
  const g0=[loop(20.6,9.4,.06)];
  art+=panes(g0,tone('#3f7f4c',turf))+Array.from({length:12},(_,i)=>paint(slab(cx-15+i*2.5,cy-6,2.5,12,.08),tone(i%2?'#4a9455':'#56a261',turf))).join('')+[cx-17.4,cx+15].map(x=>paint(slab(x,cy-6,2.4,12,.08),on('#2f4a66'))).join('')+onSignFlat('BEARS',cx-16.9,cy+4.6)+lines([[[cx-17.4,cy-6,.1],[cx+17.4,cy-6,.1],[cx+17.4,cy+6,.1],[cx-17.4,cy+6,.1],[cx-17.4,cy-6,.1]],...Array.from({length:13},(_,i)=>[[cx-15+i*2.5,cy-6,.1],[cx-15+i*2.5,cy+6,.1]])],on('#f4f6f0'),.14)+panes([oval(cx,cy,1.5,1.5,.11,16)],on('#c96f3f'));
  art+=people([[31,24],[32,27],[33.4,22.4],[36,28.4],[41,24]].map(([x,y])=>[x,y,'#2f4a66']).concat([[34.6,24.6,'#efece2'],[35,26.8,'#efece2'],[43,28,'#efece2']]),tone,glow);
  // Seats, row by row from the field up, in two decks.
  const seats=(A,B,k)=>Array.from({length:k},(_,j)=>{const at=t=>A.map((p,i)=>p.map((v,m)=>v+(B[i][m]-v)*t));return form(band(at(j/k),at((j+1)/k),j%2?'#4f6b80':'#5b788d',inward(),4))}).join('');
  const l0=loop(21,9.8,1),l1=loop(25.6,13.6,mid),l2=loop(26,14,(c,s)=>mid(c,s)+.8*Math.abs(s)+.2),l3=loop(31,19.4,rim);
  art+=form(band(l0.map(([x,y])=>[x,y,0]),l0,'#7f8b8f',(x,y)=>[-x,-y,0],3))+seats(l0,l1,5)+form(band(l1,l2,'#3c4c55',(x,y)=>[-x,-y,.01],4))+seats(l2,l3,5);
  // The suites: four floors of glass behind the far seats, with a long truss
  // of lamps on the roof.
  const s0=29,s1=44,side=(a,b,z)=>loop(a,b,z).slice(s0-1,s1),q0=side(31,19.4,0),back=side(31,23.4,0),lift=(l,z)=>l.map(([x,y])=>[x,y,z]),base2=9.3,floor=1.55;
  art+=form([[[...lift([q0.at(-1),back.at(-1)],8),...lift([back.at(-1),q0.at(-1)],base2+4*floor)],'#a9bcbc',[1,.1,0]]]);
  for(let j=0;j<4;j++){const z=base2+j*floor-.4;art+=form([...band(lift(q0,z),lift(q0,z+1.1),i=>glow?i%2?'!#ffdc98':'!#e2b978':i%2?'#4d6670':'#5d7781',(x,y)=>[-x,-y,.01],2),...band(lift(q0,z+1.1),lift(q0,z+floor),'#dfe2dc',(x,y)=>[-x,-y,.01],4)])}
  const tz=base2+4*floor-.4;
  art+=form([[[...lift(q0,tz),...lift(back,tz).reverse()],steel,up]])+lines([lift(q0,tz+.1),lift(q0,tz+1.3)],tone('#e3e6e1'),.28)+lines(q0.slice(1).map((p,i)=>[[...q0[i].slice(0,2),tz+(i%2?1.3:.1)],[p[0],p[1],tz+(i%2?.1:1.3)]]),tone('#aab4b4'),.2)+lines(q0.filter((_,i)=>i>1&&i<q0.length-2).map(([x,y])=>[[x-.5,y,tz+1.55],[x+.5,y,tz+1.55]]),glow?'#fffbe0':tone('#eef1ec'),.5);
  // Fans, thinner toward the ends.
  const shirts=['#2f4a66','#d9d4c8','#c96f3f'],spots=Array.from({length:190},(_,j)=>{const i=25+Math.floor(dice(j)*22),t=.06+.86*dice(j+.31),low=dice(j+.57)<.55,[A,B]=low?[l0,l1]:[l2,l3];return [j%3,A[i].map((v,m)=>v+(B[i][m]-v)*t+(m===2?.3:0))]});
  art+=shirts.map((c,m)=>lines(spots.filter(s=>s[0]===m).map(([,p])=>[p,[p[0]+.02,p[1],p[2]]]),tone(c,glow?1.35:1),.36)).join('');
  // Screens at both ends.
  const screen=(x,turn,seen)=>{const f=frame(x,cy,turn),put=(a,z)=>f(a,.03,z);return lines([-4,0,4].map(a=>[f(a,-.4,5),f(a,-.4,11)]),tone('#7f8b8f'),.4)+form(prism([f(-5.6,0),f(5.6,0),f(5.6,-1),f(-5.6,-1)].map(([a,b])=>[a,b]),9,5,'#2f3b40','#6d787c'))+(!seen?lines([[f(-5.4,-1.04,10.6),f(5.4,-1.04,10.6)],[f(-5.4,-1.04,12.4),f(5.4,-1.04,12.4)],...[-4,-2,0,2,4].map(a=>[f(a,-1.04,9.2),f(a,-1.04,13.8)])],tone('#5b686d'),.24):paint(patch(put,-5.1,9.5,10.2,4),glow?'#8fc1d8':tone('#4f86a0'))+paint(patch(put,-4.6,10,4.2,3),glow?'#f3d9a0':tone('#8fb0b6'))+lines([[put(.6,12.4),put(4.4,12.4)],[put(.6,11.4),put(3.6,11.4)],[put(.6,10.4),put(4,10.4)]],on('#eef2ec'),.3))};
  // The outside of the bowl: a curved skin of pale green glass that leans out.
  const o=t=>loop(27.4+3.9*t**.7,17+2.7*t**.7,(c,s)=>5+(rim(c,s)+.25-5)*t),seen=([p])=>p[0][1]>cy-4||p[0][0]>cx+20,skins=glow?['!#c9a669','!#a98d60']:['#a9c3bf','#96b2b0'];
  art+=form(band(loop(27,16.6,0),o(0),glow?'!#8c7a58':'#8d9a9d',outward(),2).filter(seen))+[0,1,2,3].map(j=>form(band(o(j/4),o((j+1)/4),skins[j%2],outward(-.25),3).filter(seen))).join('')+form(band(l3,o(1),'#e3e6e1',()=>up,6));
  const rims=o(1),lows=o(0),highs=o(.98);
  art+=lines(lows.flatMap((p,i)=>i%2===0&&i<n&&(q=>(q[1]-p[1])*.406+(p[0]-q[0])*.648>.1)(lows[i+1])?[[p,o(.5)[i],highs[i]]]:[]),on(glow?'#7a6544':'#c5d6d2'),.14)+lines([rims],on('#eef1ec'),.3)+screen(8.6,pi/2,true)+screen(65.4,-pi/2);
  // The old front: a plain wall with small windows, and two rows of columns
  // that stand free on top of it, under a low roof with a gable at each end.
  const y0=51,x0=9.6,w=55,base=3.7,ch=4.3,X=x0+5.4,W=w-10.8;
  art+=panes([shade(x0+w,y0-5.4,5.4,base,74)],shadow)+form([...cube(x0,y0-5.4,w,5.4,0,base,stone,'#cbc3b0'),...cube(x0-.2,y0-5.6,w+.4,5.8,base-.5,.5,cap,'#cbc3b0')])+panes([...Array.from({length:18},(_,i)=>i).filter(i=>i<7||i>10).map(i=>patch(front(y0+.03),x0+1.4+i*2.97,1,1,1.5)),...[0,1,2].map(i=>patch(front(y0+.03),x0+w/2-5+i*3.8,.1,2.2,2.5)),patch(right(x0+w+.03),y0-3.6,.1,1.8,2.3)],dark);
  const xs=Array.from({length:18},(_,i)=>X+1+i*(W-2)/17);
  art+=paint(slab(X,y0-5,W,4.6,base+.02),tone('#8d897c'))+columns(xs.map(x=>[x,y0-4.2]),base,ch,tone,'#c3bba7',.72)+columns(xs.map(x=>[x,y0-.9]),base,ch,tone,'#e9e3d3',.84)+columns([[X+W-1,y0-2.5]],base,ch,tone,'#d3ccb9',.8);
  art+=form(cube(X-.3,y0-5.1,W+.6,5,base+ch,1,cap,'#d0c8b5'))+form(pitched(flat,X-.6,y0+.2,W+1.2,5.6,base+ch+1,1.3,'#b9bcb2',stone));
  art+=onSign('SOLDIER FIELD',cx-7.3,y0-.06,base+ch+.2,.76,.32,on('#5b5348'),.22);
  // Flags along its roof.
  art+=[X+5,cx,X+W-5].map((x,i)=>line([[x,y0-2.6,base+ch+2.2],[x,y0-2.6,base+ch+6.4]],tone('#c9cdc6'),.18)+paint([[x+.1,y0-2.6,base+ch+6.3],[x+2.3,y0-2.6,base+ch+6.1],[x+2.2,y0-2.6,base+ch+4.9],[x+.1,y0-2.6,base+ch+5]],on(['#c96f3f','#e8e6dc','#2f4a66'][i]))).join('');
  art+=glow?spotlight(12.4,48.6,base+.1,glow,box)+spotlight(62.6,48.6,base+.1,glow,box):'';
  return art+grove([[4,53.4,.85],[72,10,.9],[72.2,22,.95],[72,34,.9],[72,46,.9],[69.4,53.2,.85],[14,53.6,.7],[60,53.6,.7]],tone,'#5f9356')+people([[20,53.4,'#2f4a66'],[23,53.8,'#c96f3f'],[24.2,53.5,'#d9d4c8'],[30,54.2,'#2f4a66'],[36,53.6,'#2f4a66'],[37.2,54,'#c96f3f'],[43,53.8,'#2f4a66'],[49,53.5,'#d9d4c8'],[54,54.1,'#2f4a66']],tone,glow)+lamps([[9,54.6],[27,54.6],[46,54.6],[65,54.6]],tone,glow,3.6)+form([...cab(12,55.8,'#d9d4c8'),...cab(34,58,'#a4574a'),...cab(56,55.8,'#4f7286')]);
  function onSignFlat(text,x,y){return word(text,(u,v)=>[x+1.75-v*.8,y-u*1.22,.11],on('#e0905c'),.26)}
 }},
 // United Center: plain walls of pale stone, a broad front with tall banners
 // between white fins, a round roof, and the glass atrium at the side.
 unitedcenter:{lot:[64,54],ground:'#a5a196',scale:1.55,beams:[[11,12,14.4],[44,12,14.4]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffd98a':lit?tone('#45606c'):tone('#5f7680'),stone='#cdc3ae',pale='#dcd3bf',trim='#b3a892',blue=glow?'#8fb4dc':tone('#33507e'),red='#a43a34',cx=28,cy=21,n=60,A=24.6,B=17,H=12.4;
  const loop=(a,b,z,p=.42)=>Array.from({length:n+1},(_,i)=>{const c=Math.cos(2*pi*i/n),s=Math.sin(2*pi*i/n);return [cx+a*Math.sign(c)*Math.abs(c)**p,cy+b*Math.sign(s)*Math.abs(s)**p,z]});
  const band=(P,Q,color,z=.01,by=3)=>belt(P,Q,color,(x,y)=>[x,y,z],by);
  let art=paint(slab(2,3,60,43),tone('#c2baa8'))+street(64,48.6,5.4,tone)+grove([[1.4,10,.85],[1.4,22,.9],[1.4,34,.85]],tone,'#6f9a58')+panes([loop(A,B,.05).map(([x,y,z])=>[x+5,y-2,z])],shadow);
  art+=form([...band(loop(A,B,0),loop(A,B,H),stone),...band(loop(A+.4,B+.4,H-.7),loop(A+.4,B+.4,H+.4),pale)]);
  // Joints of the stone, and a low row of doors and a high one of windows.
  const inFront=i=>{const p=loop(A,B,0),a=p[i],b=p[i+1];return b&&(b[1]-a[1])*.406+(a[0]-b[0])*.648>.05},until=loop(A,B,0).findIndex((_,i)=>!inFront(i));
  art+=lines([2.9,5.2,7.5,9.8].map(z=>loop(A+.03,B+.03,z).slice(0,until+1)),tone(trim),.14);
  const wall=loop(A+.05,B+.05,0),walk=[0];for(let i=0;i<n;i++)walk.push(walk[i]+Math.hypot(wall[i+1][0]-wall[i][0],wall[i+1][1]-wall[i][1]));
  const along=(d,z)=>{let i=0;while(i<n-1&&walk[i+1]<d)i++;const t=(d-walk[i])/(walk[i+1]-walk[i]);return [wall[i][0]+(wall[i+1][0]-wall[i][0])*t,wall[i][1]+(wall[i+1][1]-wall[i][1])*t,z]},len=walk[n],m=30;
  const seen=Array.from({length:m},(_,i)=>i*len/m).filter(d=>{const a=along(d,0),b=along(d+2,0),out=[b[1]-a[1],a[0]-b[0]];return out[0]*.406+out[1]*.648>.12*Math.hypot(...out)});
  art+=panes(seen.flatMap(d=>[patch((a,z)=>along(d+.8+a,z),0,.2,2.6,2),patch((a,z)=>along(d+.8+a,z),0,H-2.2,2.6,.8)]),dark);
  // The roof rises in flat steps to a ring in the middle.
  art+=form([...band(loop(A+.4,B+.4,H+.4),loop(A-2.6,B-2.4,H+.9),'#d5d6cf',9),...band(loop(A-2.6,B-2.4,H+.9),loop(A-4.4,B-4,H+2.2),'#c9ccc6',1.2),...band(loop(A-4.4,B-4,H+2.2),loop(8,4.6,H+3.2),'#dcddd7',9),...band(loop(8,4.6,H+3.2),loop(7.6,4.3,H+4),'#c3c8c3'),[loop(7.6,4.3,H+4).slice(1),'#d3d6d0',up]])+lines([5,10,15,20,25,30,35,40,45,50,55,60].map(i=>[loop(A-4.4,B-4,H+2.22)[i],loop(8,4.6,H+3.22)[i]]),tone('#b9bdb7'),.14);
  art+=word('UNITED CENTER',(u,v)=>[cx-12.9+u*1.36,cy+9.6-v*1.25,H+2.5],on('#4a648c'),.5);
  // The front: a flat block a little higher than the walls.
  const gx=11,gw=34,gy=cy+15,gd=4.6,gh=14.8,fy=gy+gd,F=front(fy+.03);
  art+=panes([shade(gx+gw,gy,gd,gh,64)],shadow)+form([...cube(gx,gy,gw,gd,0,gh,pale,'#bdb39e'),...cube(gx-.2,gy-.2,gw+.4,gd+.4,gh-.5,.5,'#e6decb','#c7bda8'),...[gx-.5,gx+gw-2].flatMap(x=>cube(x,gy+.4,2.5,gd-.1,0,gh+.6,stone,'#bdb39e'))])+lines([5.2,7.5,9.8,12.3].map(z=>[F(gx+2,z),F(gx+gw-2,z)]),tone('#c3b9a3'),.13);
  // Three tall banners at each side, between white fins, with windows above.
  for(const [a,c] of [[gx+3.6,['#a43a34','#2f3a44','#a43a34']],[gx+gw-12.6,['#2f3a44','#a43a34','#2f3a44']]]){
   art+=panes([0,1,2].map(i=>patch(F,a+i*3,3.9,2.5,6.7)),glow?'#ffd98a':tone('#5f7680'))+c.map((k,i)=>paint(patch(F,a+.25+i*3,4.2,2,6.1),tone(k,glow?1.5:1))).join('')+panes([0,1,2].map(i=>patch(F,a+i*3,11,2.5,.9)),dark);
   art+=lines(c.map((_,i)=>[F(a+.7+i*3,8.6),F(a+1.8+i*3,8.6)]),on('#efeade'),.5)+lines(c.map((_,i)=>[F(a+.7+i*3,6.9),F(a+1.8+i*3,6.9)]),on('#efeade'),.22);
   art+=form([0,1,2,3].flatMap(i=>cube(a-.45+i*3,fy,.4,.45,3.4,8.7,'#f0ede2')));
  }
  art+=lines([-1.5,-.5,.5,1.5].map(a=>[F(gx+gw/2+a,3.6),F(gx+gw/2+a,11.4)]),tone('#bcb19a'),.18)+onSign('UNITED CENTER',gx+gw/2-9.1,fy+.06,12.65,.95,.6,blue,.36);
  // Doors under a white canopy with the name once more.
  art+=panes(grid(F,gx+2.4,.1,gw-4.8,2.4,14,1,.82,1),dark)+form(cube(gx+1.6,fy,gw-3.2,1.7,2.6,1.1,'#f0ede2','#dcd8cb'))+onSign('UNITED CENTER',gx+gw/2-6.7,fy+1.75,2.8,.7,.34,blue,.24);
  // The atrium, a high box of glass, with the bronze player in front of it.
  const ax=52,aw=7.6,ay=11,ad=21,ah=10;
  art+=panes([shade(ax+aw,ay,ad,ah,64)],shadow)+form([...cube(ax,ay,aw,ad,0,ah,glow?'#c9a163':'#8fabb5','#cfd5d3'),...cube(ax-.2,ay-.2,aw+.4,ad+.4,ah,.6,'#e3e5df','#cfd5d3')])+glaze(ax,ay,aw,ad,.15,ah-.5,glow?'#ffe2a6':tone('#6f929f'),{cols:4,side:11,rows:4,fill:.88,tall:.88});
  const sx=54.4,sy=38.4,b=(u,v)=>flatly(sx,sy,1.5,1)([u,v]),bronze=glow?'#c79a5a':tone('#6d5236');
  art+=form([...ring(sx,sy,[2.6,2.6],0,[2.6,2.6],.35,'#8d8f8a',{n:20}),disc(sx,sy,2.6,2.6,.35,'#a9aba5',20),...cube(sx-.9,sy-.9,1.8,1.8,.35,1.2,'#2f3438','#454c50')])+lines([[b(-.1,.1),b(.2,.9),b(.35,1.9)],[b(.35,1.9),b(-.6,1.6),b(-1.2,.9)],[b(.35,1.9),b(.55,3.1)]],bronze,.42)+lines([[b(.5,3),b(1,3.6),b(1.35,4.4)],[b(.5,2.9),b(-.3,2.7),b(-.8,3.2)]],bronze,.28)+lines([[b(.5,3.7),b(.54,3.72)],[b(1.5,4.8),b(1.54,4.8)]],bronze,.62);
  art+=glow?spotlight(11,12,H+1.5,glow,box)+spotlight(44,12,H+1.5,glow,box):'';
  return art+grove([[5,45.4,.8],[62.4,8,.85],[62.4,36,.85],[60,43.6,.85],[50,45,.8]],tone,'#6f9a58')+people([[13,44.4,'#a43a34'],[17,45.2,'#2f3b40'],[20,44.6,'#a43a34'],[21.2,45,'#d9d4c8'],[27,45.4,'#a43a34'],[31,44.6,'#4f7286'],[36,45.6,'#a43a34'],[37.2,45.3,'#c79a48'],[44.6,45,'#d9d4c8'],[52,42.4,'#a43a34'],[56.6,42,'#2f3b40'],[58,40.4,'#4f7286']],tone,glow)+lamps([[8,47],[24,47],[42,47.2],[60.6,47]],tone,glow,3.6)+form([...cab(10,49,'#a4574a'),...cab(30,51.6,'#d9d4c8'),...cab(50,49,'#4f7286')]);
 }},
 // Rate Field: pale walls with arched gates, a black roof on white frames, and
 // the scoreboard with its pinwheels.
 ratefield:{lot:[70,64],ground:'#8d8f8c',scale:1.6,flood:true,beams:[[30,52,11],[57,28,11]],draw({form,tone,glow,lit,box}){
  const on=(hex,by)=>glow?hex:tone(hex,by),turf=glow?1.3:1,dark=glow?'#ffd98a':lit?tone('#3f5458'):tone('#5f7f86'),wallC='#cdbfa6',trim='#e6dcc6',black='#2b3135',white='#dfe3e0',hx=46,hy=42,L=15,B=12;
  let art=paint(slab(0,60,70,4),tone('#66696c'))+lines([[[1,62,.04],[69,62,.04]]],tone('#d9c58a'),.14);
  // Parked cars behind the outfield.
  const lots=['#d9d4c8','#4f7286','#6d7277','#a4574a','#d9d4c8','#2f3b40','#c79a48','#5f7d63'];
  art+=paint(slab(1,1,68,5.4,.03),tone('#6f7376'))+lines(Array.from({length:24},(_,i)=>[[2+i*2.8,1.6,.05],[2+i*2.8,5.4,.05]]),tone('#aeb2ad'),.1)+form(Array.from({length:23},(_,i)=>(i*7)%5===1?[]:[...cube(2.7+i*2.8,2.1,1.4,2.7,.1,.6,lots[(i*5)%8]),...cube(2.85+i*2.8,2.9,1.1,1.3,.7,.4,'#2f3b40',lots[(i*5)%8])]).flat());
  // The field.
  const wall=[[L,hy+2.6],[L,30],[18.4,20.6],[25,14.6],[34,B],[hx+2.6,B]],pull=(k,z)=>wall.map(([x,y])=>[hx+(x-hx)*k,hy+(y-hy)*k,z]);
  art+=paint([[hx+2.8,hy+2.8,.05],...wall.map(([x,y])=>[x,y,.05])],tone('#a8694c',turf))+paint([[hx+1.4,hy+1.4,.07],...pull(.94,.07)],tone('#4a9455',turf));
  const clay=tone('#c08a63',turf),chalk=on('#ffffff'),base=7.6,q=pi/2;
  // Mown in a pattern of crossing bands.
  const inner=pull(.94,.09),inside=(x,y)=>{let hit=false;for(let i=0,j=inner.length-1;i<inner.length;j=i++){const [a,b]=inner[i],[c,d]=inner[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit};
  art+=panes(Array.from({length:121},(_,i)=>[i%11,Math.floor(i/11)]).filter(([i,j])=>(i+j)%2===0).map(([i,j])=>[L+1.4+i*3,B+1.4+j*3]).filter(([x,y])=>[[0,0],[3,0],[3,3],[0,3]].every(([u,v])=>inside(x+u,y+v))).map(([x,y])=>slab(x,y,3,3,.09)),tone('#56a261',turf));
  art+=paint([[hx+.6,hy+.6,.1],...Array.from({length:13},(_,i)=>[hx-5-7.4*Math.cos(-.62+(q+1.24)*i/12),hy-5-7.4*Math.sin(-.62+(q+1.24)*i/12),.1])],clay)+paint([[hx-1.3,hy-1.3,.12],[hx-base+.9,hy-1.3,.12],[hx-base+.9,hy-base+.9,.12],[hx-1.3,hy-base+.9,.12]],tone('#4a9455',turf))+panes([oval(hx,hy,1.7,1.7,.13,14),oval(hx-base/2-.2,hy-base/2-.2,.95,.95,.13,12)],clay);
  art+=lines([[[hx,hy,.15],[L+.4,hy,.15]],[[hx,hy,.15],[hx,B+.4,.15]]],chalk,.16)+panes([[base,0],[base,base],[0,base],[0,0]].map(([u,v])=>slab(hx-u-.25,hy-v-.25,.5,.5,.16)),chalk)+people([[hx-4,hy-4],[hx-9,hy-2],[hx-3,hy-9.4],[hx-8,hy-9.4],[26,30],[33,22],[40,17]].map(([x,y])=>[x,y,'#efece2']),tone,glow);
  // Seats behind the outfield wall, and grass in center field.
  const outer=[[L-6.4,hy+2.6],[L-6.4,27],[13.6,15.4],[21.6,8.6],[33,B-4.4],[hx+2.6,B-4.4]],steps=5,mixed=(k,z)=>wall.map(([x,y],i)=>[x+(outer[i][0]-x)*k,y+(outer[i][1]-y)*k,z]);
  for(let i=0;i<wall.length-1;i++){
   for(let k=steps-1;k>=0;k--){const p=mixed(k/steps,1.4+k*.86),r=mixed((k+1)/steps,1.4+k*.86);art+=form([[[p[i],p[i+1],r[i+1],r[i]],i===2?(k%2?'#4a8a50':'#549658'):k%2?'#3b4b42':'#475a4f',up],...(k<steps-1?[[[r[i],r[i+1],[r[i+1][0],r[i+1][1],r[i+1][2]+.86],[r[i][0],r[i][1],r[i][2]+.86]],i===2?'#47824c':'#6f7f77',[wall[i+1][1]<wall[i][1]?1:0,1,0]]]:[]),...(i===0?[[[[...p[0].slice(0,2),0],[...r[0].slice(0,2),0],r[0],p[0]],'#59675f',[0,1,0]]]:[])])}
   art+=form([[[[...wall[i],0],[...wall[i+1],0],[...wall[i+1],1.4],[...wall[i],1.4]],'#2f4a3f',[1,1,0]]])+line([[...wall[i],1.42],[...wall[i+1],1.42]],on('#e6c65a'),.16);
  }
  const shirts=['#e8e6dc','#4a5257','#a4574a','#8b979b'];
  art+=shirts.map((c,m)=>lines(Array.from({length:18},(_,j)=>{const i=[0,1,3,4][Math.floor(dice(j*4+m)*4)],k=Math.floor(dice(j*4+m+.3)*steps),t=dice(j*4+m+.6),p=mixed((k+.5)/steps,1.45+k*.86+.35),v=p[i].map((w,z)=>w+(p[i+1][z]-w)*t);return [v,[v[0]+.02,v[1],v[2]]]}),tone(c,glow?1.3:1),.5)).join('');
  // The scoreboard: a screen between ads, and seven pinwheels above it.
  const f=frame(10.6,19.2,pi/4),face=(a,z)=>f(a,.03,z),bw=15,bz=4.6,bh=7.4;
  art+=form([1,4.8,9.4,13.2].flatMap(a=>prism([f(a,-.8),f(a+.8,-.8),f(a+.8,-1.6),f(a,-1.6)],0,bz+.2,'#7f8b8f')))+form(prism([f(0,0),f(bw,0),f(bw,-1.6),f(0,-1.6)].map(([x,y])=>[x,y]),bz,bh,black,'#4a5257'));
  art+=paint(patch(face,2.8,bz+.7,9.4,5.6),glow?'#6f9fb8':tone('#46748a'))+paint(patch(face,3.2,bz+1.1,4.4,4.8),glow?'#efe3c4':tone('#a9bcc0'))+onFace('WHITE',8.1,bz+4.4,.42,.56)+onFace('SOX',8.1,bz+2.6,.62,.56)+panes([patch(face,.4,bz+.7,2,2.6),patch(face,12.6,bz+.7,2,2.6)],on('#b7a06a'))+panes([patch(face,.4,bz+3.7,2,2.6),patch(face,12.6,bz+3.7,2,2.6)],on('#8b979b'));
  function onFace(text,a,z,wide,tall){return word(text,(u,v)=>face(a+u*wide,z+v*tall),on('#fbf8ec'),.24)}
  const wheel=(a,c)=>{const o=(r,t)=>face(a+r*Math.cos(t),bz+bh+2.7+r*Math.sin(t));return line([face(a,bz+bh),face(a,bz+bh+2.7)],tone('#8b979b'),.26)+[0,1,2,3,4,5].map(i=>{const t=i*pi/3+.2;return paint([o(0,0),o(1.25,t),o(.95,t+.62)],on(c,i%2?1:.78))}).join('')+line([o(0,0),o(.04,0)],on('#f4f2e8'),.5)};
  art+=['#b5553f','#5f86a0','#c79a48','#e2dfd3','#5f8a6e','#8d6a9a','#b5553f'].map((c,i)=>wheel(1.4+i*2.03,c)).join('');
  // Stands around home plate, round at the corner.
  const X=60,Y=57,R=15,turn=(o,r)=>Array.from({length:7},(_,i)=>{const a=pi/2*(1-i/6);return [X-R+(R-o)*Math.cos(a)*r,Y-R+(R-o)*Math.sin(a)*r]}),shape=(o)=>[[L,Y-o],...turn(o,1),[X-o,B]];
  const rows=(a,z,b,w,n)=>{const A=shape(a),C=shape(b);return form(Array.from({length:n},(_,k)=>A.slice(1).map((_,i)=>{const at=(j,t)=>[A[j][0]+(C[j][0]-A[j][0])*t,A[j][1]+(C[j][1]-A[j][1])*t,z+(w-z)*t];return [[at(i,k/n),at(i+1,k/n),at(i+1,(k+1)/n),at(i,(k+1)/n)],k%2?'#3b4b42':'#475a4f',up]})).flat())};
  art+=panes([[[X,Y-R,.03],[X+3.4,Y-R-1.4,.03],[X+3.4,B-1,.03],[X,B,.03]]],shadow)+rows(11.8,.7,6,3.4,5);
  const ring2=(o,p,z,w,c,t=.01)=>{const A=shape(o),C=shape(p);return A.slice(1).map((_,i)=>[[[...A[i],z],[...A[i+1],z],[...C[i+1],w],[...C[i],w]],typeof c==='function'?c(i):c,[(A[i+1][1]-A[i][1])*-1,A[i+1][0]-A[i][0],t*10].map((v,k)=>k<2?-v*-1:v)])};
  const out=(o,p,z,w,c,t)=>ring2(o,p,z,w,c,t).map(([p2,c2],i)=>{const m=[(p2[0][0]+p2[1][0])/2,(p2[0][1]+p2[1][1])/2];const n=i===0?[0,1]:i===7?[1,0]:[m[0]-(X-R),m[1]-(Y-R)];return [p2,c2,[n[0],n[1],(t||.01)*10]]});
  art+=form([...out(0,0,0,6.8,wallC),...out(-.25,-.25,3,3.5,trim),...out(-.25,-.25,6.6,7.2,trim),...out(-.25,.4,7.2,7.2,'#b3a88f',9)]);
  // The wall, unrolled along its length: gates below, windows above.
  const path=shape(-.03),walk=[0];for(let i=1;i<path.length;i++)walk.push(walk[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const len=walk.at(-1),put=(d,z)=>{let i=0;while(i<path.length-2&&walk[i+1]<d)i++;const t=(d-walk[i])/(walk[i+1]-walk[i]);return [path[i][0]+(path[i+1][0]-path[i][0])*t,path[i][1]+(path[i+1][1]-path[i][1])*t,z]},m=30,w=len/m;
  art+=panes(Array.from({length:m},(_,i)=>arch((a,z)=>put(i*w+a,z),w*.2,.1,w*.6,2.6,4)),dark)+panes(Array.from({length:m},(_,i)=>arch((a,z)=>put(i*w+a,z),w*.14,3.9,w*.72,2.2,4)),dark)+lines(Array.from({length:m-1},(_,i)=>[put((i+1)*w,.1),put((i+1)*w,6.6)]),tone('#b3a88f'),.26);
  // The upper deck behind the wall, on white frames under the black roof.
  const rz=10.4;
  art+=form(out(1.6,1.6,7.2,rz-.5,glow?'!#8c7a58':'#6d7a7c'))+lines(Array.from({length:m+1},(_,i)=>{const p=put(Math.min(len-.01,i*w),0);return [[p[0],p[1],7.2],[p[0],p[1],rz]]}),tone(white),.24)+lines(Array.from({length:m},(_,i)=>{const a=put(i*w,0),b=put((i+1)*w-.02,0);return [[a[0],a[1],7.3],[b[0],b[1],rz-.2]]}),tone(white,.9),.12);
  art+=form([...out(-.6,7.6,rz,rz+.5,black,9).map(([p])=>[p,'#43494c',up]),...out(-.6,-.6,rz-.35,rz,white)])+lines(Array.from({length:m+1},(_,i)=>{const d=Math.min(len-.01,i*w),p=put(d,0),r=p[0]<=X-R?[p[0],Y-7.6]:p[1]<=Y-R?[X-7.6,p[1]]:[X-R+(p[0]-X+R)*(R-7.6)/R,Y-R+(p[1]-Y+R)*(R-7.6)/R];return [[p[0],p[1],rz+.05],[...r,rz+.52]]}),tone(white,.86),.14);
  // Round ramps beside the gates, and lights on the roof.
  const side={n:6,from:-.6,to:2.55};
  art+=form([0,1,2,3].flatMap(k=>[...ring(20,58.4,[2.9,2.9],k*1.7,[2.9,2.9],k*1.7+.9,wallC,side),...ring(20,58.4,[2.7,2.7],k*1.7+.9,[2.7,2.7],k*1.7+1.7,glow?'!#a9874f':'#59605f',side)]).concat([...ring(20,58.4,[3,3],6.8,[3,3],7.4,trim,side),disc(20,58.4,3,3,7.4,'#b3a88f',20)]));
  const tower=(x,y,t)=>{const g=frame(x,y,t);return lines([[g(-1.4,0,rz+.4),g(-1.4,0,rz+3)],[g(1.4,0,rz+.4),g(1.4,0,rz+3)]],tone(white),.24)+form(prism([g(-2.2,.2),g(2.2,.2),g(2.2,-.3),g(-2.2,-.3)],rz+2.5,1.6,'#7f8b8f','#a9b3b3'))+(glow?panes(grid((a,z)=>g(a,.24,z),-2.1,rz+2.6,4.2,1.4,3,2,.75,.7),'#fffbe0'):'')};
  art+=[20,30,40].map(x=>tower(x,Y-6,0)).join('')+[17,27,37].map(y=>tower(X-6,y,pi/2)).join('');
  // The name over the gate at the front.
  art+=form(cube(30,Y+.05,14,.6,7.3,2,black,'#4a5257'))+onSign('RATE FIELD',31.2,Y+.7,7.7,.8,.6,on('#f4f2e8'),.3);
  art+=glow?spotlight(30,52,10.6,glow,box)+spotlight(57,28,10.6,glow,box):'';
  return art+grove([[4,58.4,.8],[11,58.6,.75],[30,59,.65],[66,12,.8],[66.4,24,.85],[66,36,.8],[66.4,48,.8]],tone,'#6f9a58')+people([[26,58.8,'#2f3438'],[34,59.2,'#e8e6dc'],[38,58.8,'#2f3438'],[42,59.3,'#a4574a'],[43.2,59,'#2f3438'],[50,58.6,'#e8e6dc'],[58,56,'#2f3438'],[62,52,'#4f7286'],[63,46,'#2f3438'],[62.6,32,'#c79a48']],tone,glow)+lamps([[14,59],[36,59.4],[56,59],[64.4,42]],tone,glow)+form([...cab(8,60.6,'#a4574a'),...cab(28,62.4,'#d9d4c8'),...cab(50,60.6,'#4f7286')]);
 }},
 // Midway: short runways that cross inside one square mile, the terminal with
 // its bridge over Cicero Avenue, and the Orange Line at the garage.
 midway:{lot:[76,60],ground:'#7f9a62',scale:1.65,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#45606c'):tone('#6f8f9b'),white='#e2e4df',roof='#bfc6c4';
  const plane=(x,y,turn,tail,s=1,z=.75)=>{
   const c=Math.cos(turn),n=Math.sin(turn),at=(u,v,h=0)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s,z+h*s],wings=[[.9,.3],[-1.1,3.9],[-1.9,3.9],[-1,.3],[-1,-.3],[-1.9,-3.9],[-1.1,-3.9],[.9,-.3]],small=[[-3.1,.2],[-3.9,1.5],[-4.4,1.5],[-4,.2],[-4,-.2],[-4.4,-1.5],[-3.9,-1.5],[-3.1,-.2]];
   return panes([wings.map(([u,v])=>{const p=at(u,v);return [p[0]+.5*s,p[1]-.25*s,.07]})],shadow)+line([at(-4.2,0),at(3.6,0)].map(([a,b])=>[a+.5*s,b-.25*s,.07]),'#05090b55',.8*s)+paint(small.map(([u,v])=>at(u,v,.35)),tone('#c3c9c9'))+paint(wings.map(([u,v])=>at(u,v,-.1)),tone('#b9c1c2'))+lines([1.5,-1.5].map(v=>[at(.6,v,-.3),at(-.3,v,-.3)]),tone('#7f8a8e'),.5*s)+
    line([at(-4,0,.15),at(3.4,0,.1)],tone(tail,1.1),.98*s)+line([at(-4.4,0,.3),at(-3.6,0,.2)],tone(tail),.6*s)+line([at(-3.4,0,.42),at(3,0,.36)],tone('#eceeea'),.42*s)+paint([at(-3.2,0,.5),at(-4.2,0,2.5),at(-4.9,0,2.5),at(-4.4,0,.4)],on(tail,1.05))+line([at(2.75,0,.4),at(3.1,0,.36)],on('#33434c'),.32*s);
  };
  const blue='#4a5f8c',red='#a4574a',gold='#c79a48',green='#5f7d63';
  // Runways: one pair of parallel ones, crossed by another.
  const strip=(a,b,w)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),u=[dx/l,dy/l],v=[-u[1],u[0]],at=(s,t,z)=>[a[0]+u[0]*s+v[0]*t,a[1]+u[1]*s+v[1]*t,z];
   return {base:paint([at(0,-w,.04),at(l,-w,.04),at(l,w,.04),at(0,w,.04)],tone('#4a4f53')),marks:lines([...Array.from({length:Math.floor((l-5.4)/4.4)},(_,i)=>[at(3+i*4.4,0,.06),at(5.2+i*4.4,0,.06)])],tone('#e6e6de'),.24)+lines([-.7,-.25,.25,.7].flatMap(t=>[[at(.7,t*w,.06),at(2.6,t*w,.06)],[at(l-2.6,t*w,.06),at(l-.7,t*w,.06)]]),tone('#e6e6de'),.22)+(glow?lines(Array.from({length:Math.floor(l/3)},(_,i)=>[-1,1].map(k=>[at(1+i*3,k*(w+.25),.1),at(1.02+i*3,k*(w+.25),.1)])).flat(),'#ffe2a0',.4):'')}};
  const ways=[strip([2,3],[48,27],1.7),strip([10,1.2],[58,25.4],1.1),strip([3,27],[50,2.4],1.7),strip([1.4,21],[38,1.6],1.1)];
  let art=paint(slab(0,28,76,16,.03),tone('#8f938d'))+paint(slab(50,1,25,27,.03),tone('#8f938d'))+lines([[[1,29.6,.05],[74,29.6,.05]],[[48,2,.05],[49.6,28,.05]]],tone('#83867f'),1.8)+ways.map(w=>w.base).join('')+ways.map(w=>w.marks).join('')+lines([[[1,29.6,.07],[74,29.6,.07]]],tone('#d9c58a'),.16);
  art+=plane(20,12.4,.482,blue,1.15,.9)+plane(47,29.6,0,red,1.05,.85);
  // Hangars at the back, with barrel roofs.
  const hangar=(x,y,w,d,c)=>panes([shade(x+w,y,d,4,76)],shadow)+form([...cube(x,y,w,d,0,2.6,white,roof),...vault(x,y,w,d,2.6,2.2,i=>i%2?c:'#c9cecb',7),[[...Array.from({length:8},(_,i)=>[x+w,y+d/2-d/2*Math.cos(pi*i/7),2.6+2.2*Math.sin(pi*i/7)])],white,[1,0,0]]])+panes([patch(front(y+d+.03),x+.8,.1,w-1.6,2.1)],tone('#8b979b'))+lines(Array.from({length:Math.floor(w/1.6)},(_,i)=>[[x+1.2+i*1.6,y+d+.05,.1],[x+1.2+i*1.6,y+d+.05,2.2]]),tone('#6d787c'),.12);
  art+=hangar(56,2,14,6,'#aeb8b8')+hangar(56,12,14,6,'#b9c1bd')+plane(62,22.8,pi/2+.2,gold,.8,.7)+plane(69,23,pi/2-.1,green,.75,.7);
  const box=(x,y,w,d,h,c=white,top=roof,z=0)=>form(cube(x,y,w,d,z,h,c,top)),glass=(x,y,w,d,z,h)=>panes([...grid(front(y+d+.03),x+.2,z,w-.4,h,Math.max(1,Math.round(w/1.2)),1,.84,1),...grid(right(x+w+.03),y+.2,z,d-.4,h,Math.max(1,Math.round(d/1.2)),1,.84,1)],dark),bridge=(a,b)=>line([[...a,1.6],[...b,1.6]],tone('#a9b0b0'),.76)+line([[...b,.05],[...b,1.4]],tone('#7f8a8e'),.3);
  // Three arms of gates, planes at both sides.
  const arm=(x,y,w,d)=>panes([shade(x+w,y,d,3,76)],shadow)+box(x,y,w,d,3)+glass(x,y,w,d,1.2,1.2)+line([[x+w/2,y+.4,3.03],[x+w/2,y+d-.4,3.03]],tone('#e6e9e4'),.7);
  art+=[[13,blue,blue],[33.6,blue,red],[54.2,gold,blue]].map(([x,a,b])=>plane(x-4.4,35,pi/2,a,.95)+arm(x,32.4,3.6,10)+bridge([x,37.4],[x-3.4,37])+plane(x+8.2,35.2,pi/2,b,.95)+bridge([x+3.6,37.6],[x+7.2,37.2])).join('');
  // The terminal with its folded roof.
  const tx=8,tw=56,ty=42.2,td=5.6;
  art+=panes([shade(tx+tw,ty,td,5,76)],shadow)+box(tx,ty,tw,td,4.4)+glass(tx,ty,tw,td,.4,1.5)+glass(tx,ty,tw,td,2.4,1.4)+form(Array.from({length:8},(_,i)=>pitched(flat,tx+4+i*6,ty+td+.5,6,td,4.4,1.7,i%2?'#cfd5d2':'#dfe3df',glow?'!#ecc47e':'#93adb7',{across:true})).flat());
  art+=form(cube(11,ty+td+.05,18,.6,2.1,1.7,'#2f4a66','#4f6f8c'))+onSign('CHICAGO MIDWAY',12.1,ty+td+.7,2.5,.76,.45,on('#f4f5f0'),.24);
  // The tower.
  const cx=71,cy=39;
  art+=paint([[cx+1,cy+1,.05],[76,cy-.8,.05],[76,cy-2.4,.05],[cx+1,cy-1,.05]],shadow)+form([...cube(cx-2.6,cy-1.8,5.2,4,0,2.6,'#cfd2cb'),...ring(cx,cy,[1.5,1.5],2.6,[1.2,1.2],13,'#d6d9d3',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(cx,cy,[1.2,1.2],13,[2.3,2.3],14.2,'#c3c9c6',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(cx,cy,[2.2,2.2],14.2,[2.6,2.6],16.2,glow?'!#ffdc98':'#4f6f7c',{n:8,from:pi/8,to:pi/8+2*pi}),...ring(cx,cy,[2.75,2.75],16.2,[2.75,2.75],16.7,white,{n:8,from:pi/8,to:pi/8+2*pi}),disc(cx,cy,2.75,2.75,16.7,'#cfd4d0',24)])+line([[cx,cy,16.7],[cx,cy,19.4]],tone('#8b979b'),.2)+line([[cx,cy,19.4],[cx,cy,19.45]],on('#c4553f'),.46);
  // Cicero Avenue, a glass bridge over it, and the garage.
  art+=paint(slab(0,49.4,76,3.4,.03),tone('#66696c'))+lines([[[1,51.1,.05],[75,51.1,.05]]],tone('#d9c58a'),.14)+form([...cab(6,49.6,'#d9d4c8'),...cab(20,51.4,'#a4574a'),...cab(47,49.6,'#c79a48'),...cab(66,51.4,'#4f7286')]);
  const gx=26,gw=34,gy=53.6,gd=5.4,gh=4.6;
  art+=panes([slab(44,48.4,2.6,5,.05)],shadow)+form(cube(44,ty+td,2.6,6,2.9,1.7,glow?'#c9a163':'#9db8c0','#cfd8d8'))+panes(grid(right(46.63),ty+td+.2,3.1,5.6,1.2,5,1,.8,1),dark);
  art+=panes([shade(gx+gw,gy,gd,gh,76)],shadow)+box(gx,gy,gw,gd,gh,'#a9a79d','#8d8f8a')+panes([.5,1.6,2.7,3.7].flatMap(z=>[patch(front(gy+gd+.03),gx+.4,z,gw-.8,.6),patch(right(gx+gw+.03),gy+.4,z,gd-.8,.6)]),glow?'#c9a463':tone('#4d5250'))+lines(Array.from({length:20},(_,i)=>[[gx+.4+i*1.75,gy+gd+.05,.3],[gx+.4+i*1.75,gy+gd+.05,4.4]]),tone('#a9a79d',.88),.24);
  const tints=['#d9d4c8','#a4574a','#4f7286','','#6d7277','#c79a48','','#d9d4c8','#5f7d63','#d9d4c8',''];
  art+=lines(Array.from({length:20},(_,i)=>[[gx+.8+i*1.7,gy+.5,gh+.03],[gx+.8+i*1.7,gy+2.6,gh+.03]]),tone('#c9cbc4'),.1)+form(Array.from({length:19},(_,i)=>tints[(i*7)%11]?[...cube(gx+1.1+i*1.7,gy+.6,1,1.8,gh+.02,.45,tints[(i*7)%11]),...cube(gx+1.2+i*1.7,gy+1,.8,.9,gh+.47,.32,'#2f3b40',tints[(i*7)%11])]:[]).flat());
  // The end of the Orange Line: a silver train beside its platform.
  const ry=56,rz=2.6;
  art+=panes([slab(0,ry-1.6,24.6,1.4,.04)],shadow)+form([0,1,2,3].flatMap(i=>cube(2+i*6.4,ry-.4,1,1,0,rz-.4,'#b7b3a8')))+form(cube(0,ry-.9,25,2,rz-.5,.6,'#c6c2b6','#8f8d85'));
  const car=x=>form([...cube(x,ry-.6,6.6,1.4,rz+.2,.6,'#dfe3e1'),...cube(x,ry-.6,6.6,1.4,rz+.8,.75,glow?'!#ffdc98':'#4d646e'),...cube(x,ry-.6,6.6,1.4,rz+1.55,.35,'#dfe3e1')])+line([[x+.1,ry+.83,rz+.45],[x+6.5,ry+.83,rz+.45]],on('#c77f3f'),.32)+lines([1.4,3.4,5.3].map(k=>[[x+k,ry+.83,rz+.8],[x+k,ry+.83,rz+1.6]]),tone('#dfe3e1'),.34);
  art+=car(2.6)+car(9.6)+car(16.6);
  return art+grove([[3,46.4,.85],[70,47,.85],[73.4,46.4,.8],[64,57,.85],[68,58,.8],[73,56.8,.9]],tone,'#6f9a58')+people([[14,48.6,'#a4574a'],[21,48.4,'#4f7286'],[36,48.6,'#c79a48'],[37.4,48.4,'#d9d4c8'],[58,48.6,'#5f7d63']],tone,glow)+lamps([[5,48.8],[29,48.8],[52,48.8],[67.6,48.8]],tone,glow,3.4);
 }},
 // Field Museum: a temple of white marble on a high terrace. Its gabled hall
 // runs from the front to the back, between two long wings lined with columns.
 fieldmuseum:{lot:[74,54],ground:'#7f9a62',scale:1.6,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b5a60'):tone('#6d8088'),marble=glow?'#f0e6cf':'#e2ddd0',pale=glow?'#f6eddb':'#ede8dc',top=glow?'#c9c2b0':'#c9c5b8',roof='#9fa9a6';
  let art=street(74,49,5,tone)+paint(slab(28.4,35,17.2,12.6),tone('#cfc8b7'))+paint(slab(6,39.4,62,3.4),tone('#cfc8b7'));
  const tz=1.6;
  art+=panes([shade(71,6,28,8,74)],shadow)+form(cube(3,6,68,28,0,tz,'#cbc4b3','#d6cfbe'))+lines([[[3,34.05,tz-.2],[71.05,34.05,tz-.2],[71.05,6,tz-.2]]],tone('#e6dfcf'),.3);
  // A wall with a cornice, and a set-back floor on its roof.
  const block=(x,y,w,d,h)=>form([...cube(x,y,w,d,tz,h,marble,top),...cube(x-.3,y-.3,w+.6,d+.6,tz+h,.6,pale,top)]);
  const wx=5.4,ww=63.2,wy=9,wf=28,wh=6.6,F=front(wf+.04);
  art+=block(wx,wy,ww,wf-wy,wh)+form([wx+5,45].flatMap(x=>cube(x,wy+3,19.2,10,tz+wh+.6,1.7,marble,top)))+form([wx+7,47].map(x=>[[x,wy+4.6],[x+15.2,wy+4.6],[x+15.2,wy+11.4],[x,wy+11.4]]).map(p=>[p.map(([a,b])=>[a,b,tz+wh+2.34]),glow?'!#e2c48c':'#a9bcc0',up]))+lines([wx+7,47].flatMap(x=>[1,2,3,4,5].map(i=>[[x+i*2.53,wy+4.6,tz+wh+2.36],[x+i*2.53,wy+11.4,tz+wh+2.36]])),tone('#c9d3d3'),.16);
  art+=panes([wx+5,45].flatMap(x=>grid(front(wy+13.04),x+.6,tz+wh+.7,18,1.5,12,1,.5,.7)),dark);
  // Tall windows between the columns of the wings.
  for(const x of [wx+4.8,46.2]){const n=11,step=17.6/n;
   art+=paint(patch(F,x,tz+1.3,17.6,wh-1.9),tone('#c5bfb0',glow?1.2:1))+panes(Array.from({length:n},(_,i)=>patch(F,x+(i+.24)*step,tz+1.6,step*.52,wh-2.6)),dark)+form(cube(x-.2,wf,18,.9,tz,1.1,marble,pale));
   art+=columns(Array.from({length:n+1},(_,i)=>[x+i*step,wf+.6]),tz+1.1,wh-1.5,tone,marble,.62)+form(cube(x-.3,wf,18.2,1,tz+wh-.4,.95,pale,top));
  }
  // A small pavilion at each end.
  for(const x of [wx-.8,wx+ww-5])art+=block(x,wy+13,5.8,8,wh+.5)+panes([patch(front(wy+21.04),x+1.7,tz+1.6,2.4,4),...grid(right(x+5.84),wy+14,tz+1.6,6,3.8,3,1,.45,1)],dark)+columns([x+.9,x+4.9].map(a=>[a,wy+21.4]),tz,wh+.3,tone,marble,.7);
  art+=panes(grid(right(wx+ww+.04),wy+1,tz+1.6,11,3.8,5,1,.45,1),dark);
  // The hall with the temple front, and its roof with a long skylight.
  const px=28,pw=18,ph=8.6,pf=33.4,mid=px+pw/2,P=front(pf-3.36);
  art+=panes([shade(px+pw,wf+1,pf-wf-1,ph,99).map(([a,b])=>[a,b,tz+.03])],shadow)+form(cube(px,8,pw,pf-11.4,tz,ph,marble,top))+panes([patch(P,px+7,tz,4,5.8),...grid(P,px+1.2,tz+1,5,4.8,2,1,.5,1),...grid(P,px+11.8,tz+1,5,4.8,2,1,.5,1)],dark);
  art+=columns([px+1,px+pw-1].map(x=>[x,pf-2.2]),tz,ph-.4,tone,'#d3ccbb',1)+columns(Array.from({length:6},(_,i)=>[px+1+i*3.2,pf-.6]),tz,ph-.4,tone,marble,1.15);
  art+=form([...cube(px-.3,7.8,pw+.6,pf-7.6,tz+ph,1.2,marble,top),...cube(px-.6,7.6,pw+1.2,pf-7,tz+ph+1.2,.4,pale,top)]);
  const rz=tz+ph+1.6,rh=3.4,x0=px-.6,x1=px+pw+.6,slope=(t,y)=>[mid+(x1-mid)*t,y,rz+rh*(1-t)+.05];
  art+=form(pitched(flat,x0,pf+.6,pw+1.2,pf-7,rz,rh,roof,marble,{across:true}))+paint([slope(.12,pf-3),slope(.62,pf-3),slope(.62,10),slope(.12,10)],glow?'#e9c98c':tone('#b4c6c9',.86))+lines([...Array.from({length:8},(_,i)=>[slope(.12,10+i*2.91),slope(.62,10+i*2.91)]),[slope(.37,10),slope(.37,pf-3)]],tone('#8fa3a8'),.16);
  art+=paint([[x0,pf+.63,rz],[x1,pf+.63,rz],[mid,pf+.63,rz+rh]],on(marble,.9))+panes([[[px+2.6,pf+.66,rz+.45],[px+pw-2.6,pf+.66,rz+.45],[mid,pf+.66,rz+2.5]]],tone(glow?'#c9b88f':'#c2bba9'))+lines([[[x0,pf+.68,rz+.1],[mid,pf+.68,rz+rh+.1],[x1,pf+.68,rz+.1]]],tone('#f6f0e2'),.46)+line([[mid,pf+.6,rz+rh+.08],[mid,7.6,rz+rh+.08]],tone('#dfe2dc'),.3);
  art+=line([[x0,pf+.64,rz-.12],[x1,pf+.64,rz-.12],[x1+.04,pf-4,rz-.12]],tone('#a9a294'),.2);
  art+=onSign('FIELD MUSEUM',px+2.2,pf+.34,tz+ph+.3,.78,.32,glow?'#ffe4a8':tone('#5b5346'),.24);
  // Blue banners between the columns, and the broad stairs.
  art+=[px+1.75,px+8.15,px+14.55].map(x=>paint(patch(front(pf-.8),x,tz+2.6,1.7,4.8),on('#3f618c'))+lines([[[x+.35,pf-.75,tz+6.3],[x+1.35,pf-.75,tz+6.3]],[[x+.35,pf-.75,tz+5.4],[x+1.35,pf-.75,tz+5.4]]],on('#f0ead8'),.2)).join('');
  art+=form(Array.from({length:6},(_,i)=>cube(px+1-(i>2?1:0),34+i*.8,pw-2+(i>2?2:0),.8,0,tz-(i+1)*tz/7,'#d9d2c2','#e2dbcb')).flat())+form([px-1.4,px+pw-.4].flatMap(x=>[...cube(x,33.6,1.8,5,0,2,'#d3ccbb','#e6dfcf')]));
  // A long-necked dinosaur of bronze bones on the terrace at the left.
  const b=(u,v)=>flatly(14,36.6,.6,.72)([u,v]),bone=glow?'#e9d9b0':tone('#8a6f4c'),low=glow?'#c9b88f':tone('#6b5438');
  art+=form(cube(7,35.4,15,3,0,.6,'#b7b1a2','#8fa56b'))+lines([[b(-6.4,2.2),b(-5,2.9),b(-3.2,3.5),b(-1.6,4.1),b(0,4.4),b(1.4,4.9),b(2.6,6.4),b(3.6,8.6),b(4.6,10.2),b(5.6,10.5)]],bone,.5)+lines([[b(-1.8,3.9),b(-2.2,2.2),b(-1.9,0)],[b(-1.2,3.9),b(-1,2),b(-1.3,0)]],low,.44)+lines([[b(1.2,4.6),b(1.7,2.4),b(1.5,0)],[b(.7,4.4),b(.6,2.2),b(.9,0)]],bone,.44)+lines(Array.from({length:7},(_,i)=>{const u=-1.5+i*.42;return [b(u,4.1+i*.08),b(u+.25,3),b(u+.05,2.3)]}),bone,.18)+line([b(5.4,10.5),b(6.4,10.1)],bone,.7);
  return art+grove([[2.4,40,1],[2.2,46,.95],[8,45.6,.9],[14,46,.95],[20,45.6,.85],[25.4,46,.8],[49,46,.8],[54,45.6,.85],[60,46,.95],[66,45.6,.9],[71.6,45,.95],[71.6,39,1],[72.4,30,.9],[72.4,20,.95],[72.4,10,.9]],tone,'#5f9356')+people([[32,40.4,'#a4574a'],[35,42.4,'#4f7286'],[36.2,42.2,'#c79a48'],[40,41.4,'#5f7d63'],[42.6,44.6,'#d9d4c8'],[33.4,45.6,'#8d6a9a'],[23.4,41.4,'#a4574a'],[19,41.8,'#4f7286'],[53,41.6,'#c79a48']],tone,glow)+lamps([[27,43],[47,43],[11,48],[63,48]],tone,glow,3.4)+form([...cab(8,49.6,'#c79a48'),...cab(32,51.8,'#d9d4c8'),...cab(54,49.6,'#4f7286')]);
 }},
 // Griffin Museum of Science and Industry: the last palace of the fair of 1893,
 // with green domes, porches of columns and stone maidens, by its lagoon.
 sciencemuseum:{lot:[74,54],ground:'#7f9a62',scale:1.6,draw({form,tone,glow,lit}){
  const dark=glow?'#ffdc98':lit?tone('#4b5a60'):tone('#6d8088'),stone=glow?'#ece0c4':'#dfd6c0',pale=glow?'#f6eddb':'#ece4d2',flatRoof='#bdb6a5',copper='#6f988a',tz=1.2;
  let art=grove([[4,3.4,1],[13,3,.95],[23,3.4,1],[34,3,.95],[45,3.4,1],[56,3,.95],[68,3.4,1]],tone,'#5f9356')+paint(slab(3,35.4,68,3.6),tone('#cfc8b7'))+paint(slab(32,32,10,8),tone('#cfc8b7'));
  art+=panes([shade(70,8,24,8,74)],shadow)+form(cube(4,8,66,25,0,tz,'#c4bca9','#d3cbb9'));
  const box=(x,y,w,d,h,z=tz)=>form([...cube(x,y,w,d,z,h,stone,flatRoof),...cube(x-.3,y-.3,w+.6,d+.6,z+h-.1,.6,pale,flatRoof),...cube(x+.6,y+.6,w-1.2,d-1.2,z+h+.5,.7,stone,flatRoof)]);
  const dome=(x,y,r,z,h,base)=>form([...cube(x-r*1.25,y-r*1.25,r*2.5,r*2.5,z,base,stone,flatRoof),...ring(x,y,[r*1.08,r*1.08],z+base,[r*1.08,r*1.08],z+base+h*.42,pale,{n:20}),...ring(x,y,[r*1.16,r*1.16],z+base+h*.42,[r*1.16,r*1.16],z+base+h*.52,pale,{n:20}),disc(x,y,r*1.16,r*1.16,z+base+h*.52,pale,28)])+panes(Array.from({length:9},(_,i)=>{const a=-.75+i*.35;return [[-.09,.1],[.09,.1],[.09,.34],[-.09,.34]].map(([u,v])=>[x+r*1.1*Math.cos(a+u),y+r*1.1*Math.sin(a+u),z+base+h*v])}),dark)+
   form(Array.from({length:5},(_,i)=>{const a=pi*i/10,b=pi*(i+1)/10;return ring(x,y,[r*Math.cos(a),r*Math.cos(a)],z+base+h*.52+r*.78*Math.sin(a),[r*Math.cos(b),r*Math.cos(b)],z+base+h*.52+r*.78*Math.sin(b),copper,{n:18})}).flat())+lines(Array.from({length:8},(_,i)=>{const t=-.7+i*.38;return Array.from({length:6},(_,k)=>{const a=pi*k/12;return [x+r*1.005*Math.cos(a)*Math.cos(t),y+r*1.005*Math.cos(a)*Math.sin(t),z+base+h*.52+r*.785*Math.sin(a)]})}),tone('#5b8376',glow?1.3:1),.16)+form(ring(x,y,[r*.18,r*.18],z+base+h*.52+r*.74,[r*.14,r*.14],z+base+h*.52+r*.98,pale,{n:12}));
  // A porch: columns under a gable that looks to the front.
  const porch=(x,y,w,h,n,rise)=>panes([patch(front(y-1.9),x+.6,tz+.3,w-1.2,h-1.2)],tone(glow?'#a98f5f':'#8d8778'))+panes([patch(front(y-1.86),x+w/2-1.1,tz,2.2,h*.62)],dark)+columns(Array.from({length:n},(_,i)=>[x+.6+i*(w-1.2)/(n-1),y-.3]),tz,h-.4,tone,stone,.86)+form([...cube(x-.2,y-3,w+.4,3.1,tz+h,.9,pale,flatRoof),...pitched(flat,x-.4,y+.25,w+.8,3.6,tz+h+.9,rise,'#b9b3a2',stone,{across:true})])+lines([[[x-.4,y+.3,tz+h+1],[x+w/2,y+.3,tz+h+.9+rise],[x+w+.4,y+.3,tz+h+1]]],tone('#f8f2e4'),.36);
  // Two pavilions joined to the great hall by lower wings.
  art+=box(17,13,12,12,5)+box(45,13,12,12,5);
  art+=box(25,10,24,17,7)+dome(37,18,5.6,tz+8,5.4,1.2);
  for(const x of [6,53])art+=box(x,12,15,15,6)+dome(x+7.5,19,2.7,tz+7,2.8,.8)+porch(x+2.6,30,9.8,5.4,6,1.8);
  // The covered walks in front of the lower wings, with maidens for columns.
  for(const x of [21.4,45.6]){
   art+=panes([patch(front(25.35),x,tz+.4,7.2,3.8)],tone(glow?'#a98f5f':'#8d8778'))+form(cube(x-.3,25.4,7.8,3,tz,.6,pale,'#d3cbb9'));
   art+=[0,1,2,3,4].map(i=>[x+.6+i*1.5,28]).map(([a,b])=>line([[a,b,tz+.6],[a,b,tz+2.4]],tone(stone,.92),.74)+line([[a,b,tz+2.4],[a,b,tz+3.3]],tone(pale,.96),.5)+line([[a,b,tz+3.7],[a,b,tz+3.75]],tone(pale),.52)).join('')+form(cube(x-.4,25.2,8,3.4,tz+4.1,.9,pale,flatRoof));
  }
  art+=porch(29,31,16,7,8,2.8)+onSign('SCIENCE AND INDUSTRY',30.1,31.14,tz+7.22,.48,.24,glow?'#ffe4a8':tone('#6b6252'),.15);
  art+=form(Array.from({length:5},(_,i)=>cube(29.6-i*.3,31.1+i*.8,14.8+i*.6,.8,0,tz-(i+1)*tz/6,'#d9d2c2','#e2dbcb')).flat());
  // The lagoon and its lawn.
  const edge=bend([[8,44],[16,41.4],[28,42.6],[37,41.6],[47,42.6],[58,41.4],[66,44],[62,49.6],[50,51.4],[37,50],[24,51.4],[12,49.6]],.03,6);
  art+=panes([edge.map(([x,y,z])=>[37+(x-37)*1.03,46.4+(y-46.4)*1.12,z-.01])],tone('#c9c0aa'))+panes([edge],tone('#4f8492'))+crests([[14,46],[24,48,3],[33,45],[44,47.4,3],[55,46]],tone('#86b3bb'))+panes([oval(37,46.4,1.7,1.4,.09,18)],tone('#a9cdd2'))+lines([-1,-.5,.5,1].map(k=>Array.from({length:7},(_,i)=>[37+k*1.5*i/6,46.4,.1+3.2*(1-Math.abs(k)*.3)*Math.sin(pi*(.5*(i/6)+.5*Math.sqrt(i/6)))])),glow?'#e9f4f4':'#eef6f6',.16);
  return art+grove([[2.6,12,.95],[2.4,22,1],[2.6,32,.95],[4,48,1],[71.6,14,.95],[71.8,25,1],[71.6,36,.95],[70.4,47,1]],tone,'#5f9356')+people([[24,37.4,'#a4574a'],[26,38,'#4f7286'],[33.4,36.6,'#c79a48'],[36.4,38,'#5f7d63'],[37.6,37.6,'#d9d4c8'],[42,36.8,'#8d6a9a'],[50,37.4,'#a4574a'],[52,38.2,'#4f7286'],[12,37.4,'#c79a48'],[62,37.6,'#5f7d63']],tone,glow)+lamps([[18,38.8],[30,38.8],[44,38.8],[57,38.8]],tone,glow,3.4);
 }},
 // University of Chicago: gray Gothic halls around a green court, the chapel
 // with its great tower, and the glass dome of the library.
 uchicago:{lot:[66,54],ground:'#739a57',scale:1.5,draw({form,tone,glow,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#46525a'):tone('#5d6f78'),stone='#b9b3a3',pale='#cfc9b9',slate='#7a5f55',path='#cbc2ad';
  let art=paint(slab(0,46.6,66,2.2),tone(path))+street(66,49.8,4.2,tone)+panes([slab(8,22,34,1.6,.03),slab(24,8,1.8,38,.03)],tone(path))+lines([[[10,10,.04],[40,36,.04]],[[40,10,.04],[10,36,.04]]],tone(path),1)+panes([oval(24.9,22.8,3.4,3.4,.045,24)],tone(path));
  // A hall with a steep roof, gables along its side and pointed windows.
  const gothic=(x,y,w,d,h,along,rise=2.6)=>{
   let s=panes([shade(x+w,y,d,h,66)],shadow)+form([...cube(x,y,w,d,0,h,stone),...pitched(flat,x-.2,y+d+.2,w+.4,d+.4,h,rise,slate,stone,{across:!along})]);
   const n=Math.max(1,Math.round(w/2.4)),m=Math.max(1,Math.round(d/2.4));
   s+=panes([...Array.from({length:n},(_,i)=>patch(front(y+d+.03),x+(i+.24)*w/n,.8,w/n*.52,1.5)),...Array.from({length:n},(_,i)=>arch(front(y+d+.03),x+(i+.26)*w/n,3,w/n*.48,Math.min(2,h-3.4),4))],dark)+panes([...Array.from({length:m},(_,i)=>patch(right(x+w+.03),y+(i+.24)*d/m,.8,d/m*.52,1.5)),...Array.from({length:m},(_,i)=>arch(right(x+w+.03),y+(i+.26)*d/m,3,d/m*.48,Math.min(2,h-3.4),4))],dark);
   s+=lines([[[x,y+d+.05,2.6],[x+w+.03,y+d+.05,2.6],[x+w+.03,y,2.6]]],tone(pale),.2);
   if(along)for(let i=0;i<Math.floor(w/6);i++){const a=x+(i+.5)*w/Math.floor(w/6)-1.3;s+=form([...cube(a,y+d-.4,2.6,.6,h,1.2,stone),...pitched(flat,a-.1,y+d+.25,2.8,2.2,h+1.2,1.5,slate,stone,{across:true})])+panes([arch(front(y+d+.24),a+.85,h+.2,.9,1.5)],dark)}
   return s+form(cube(x+w*.72,y+d*.3,.9,.9,h+rise*.5,rise*.9,stone,pale));
  };
  // The court: halls at the back, the left and the front.
  art+=gothic(3,3,19,5.4,5.6,true)+gothic(27,3,16,5.4,5.6,true);
  const gate=(x,y,h)=>form([...cube(x,y,5,5.4,0,h,stone,'#a49e8f'),...[[0,0],[4,0],[0,4.4],[4,4.4]].flatMap(([a,b])=>cube(x+a,y+b,1,1,h,1.4,pale))])+panes([arch(front(y+5.43),x+1.3,.05,2.4,4),arch(front(y+5.43),x+1.6,5,1.8,2.2)],dark);
  art+=gate(22,3,8.4)+gothic(2.4,10,5.4,24,5.6,false);
  art+=grove([[12,13.6,1],[18,18,.95],[31.4,13.4,1],[37,18.4,.95],[13,30,1],[18.6,27.6,.9],[31,27.4,.9]],tone,'#5f9356');
  // The library: a dome of glass on a low green bank, front right of the court.
  const dome=(cx,cy,rx,ry,h)=>{const at=(a,b)=>[cx+rx*Math.cos(b)*Math.cos(a),cy+ry*Math.cos(b)*Math.sin(a),.3+h*Math.sin(b)],cells=[];for(let j=0;j<5;j++)for(let i=0;i<20;i++){const a=2*pi*i/20,b=2*pi*(i+1)/20,c=pi/2*j/5,d=pi/2*(j+1)/5,m=(a+b)/2;cells.push([[at(a,c),at(b,c),at(b,d),at(a,d)],glow?(i+j)%2?'!#ffdf9e':'!#eccb86':(i+j)%2?'#bcd3da':'#a9c5ce',[Math.cos(m),Math.sin(m),.5+j*.3]])}
   const rib=[];for(let i=0;i<16;i++){const a=-.95+i*.21;rib.push(Array.from({length:8},(_,j)=>at(a,pi/2*j/7)))}for(let j=1;j<6;j++)rib.push(Array.from({length:17},(_,i)=>at(-1+i*3.6/16,pi/2*j/7)));
   return panes([oval(cx+1.4,cy-.6,rx+.6,ry+.6,.04,28)],shadow)+form(ring(cx,cy,[rx+.4,ry+.4],0,[rx+.1,ry+.1],.4,'#c9c2b2',{n:32}))+form(cells)+lines(rib,on('#eef1ec'),.13)};
  art+=gothic(10.6,37.6,20,5.4,5.4,true)+paint(slab(32.6,31.6,15,13.4,.03),tone('#84a866'))+dome(40,38.2,6.6,5,4.6);
  art+=grove([[46.8,14,.9],[46.6,27,.9]],tone,'#6f9a58');
  // The chapel: a high nave with buttresses and the square tower.
  const x=50,y=8,w=9,d=30,h=9.4;
  art+=panes([shade(x+w+1,y,d,h,66)],shadow)+form([...cube(x,y,w,d,0,h,stone),...pitched(flat,x-.2,y+d+.2,w+.4,d+.4,h,4,'#6d7072',stone,{across:true})]);
  const n=8;
  art+=panes(Array.from({length:n},(_,i)=>arch(right(x+w+.03),y+(i+.27)*d/n,1.6,d/n*.5,6)),dark)+lines(Array.from({length:n},(_,i)=>[[x+w+.05,y+(i+.52)*d/n,1.7],[x+w+.05,y+(i+.52)*d/n,6.8]]),tone(stone),.14)+form(Array.from({length:n+1},(_,i)=>[...cube(x+w,y+i*d/n-.4,1.1,.8,0,6.4,pale),...cube(x+w,y+i*d/n-.35,.6,.7,6.4,3.6,pale)]).flat());
  // The front with its great window and three doors.
  const fy=y+d;
  art+=form([...cube(x-.7,fy-.6,1.8,1.8,0,13,stone,pale),...cube(x+w-1.1,fy-.6,1.8,1.8,0,13,stone,pale)])+form([x-.7,x+w-1.1].flatMap(a=>[...ring(a+.9,fy+.3,[.8,.8],13,[.03,.03],15.6,pale,{n:8})]))+panes([arch(front(fy+.05),x+2.1,4.2,4.8,7.2,12)],dark)+lines([1,2,3].map(k=>[[x+2.1+k*1.2,fy+.07,4.3],[x+2.1+k*1.2,fy+.07,10.6]]).concat([[[x+2.1,fy+.07,8.6],[x+6.9,fy+.07,8.6]]]),tone(stone),.18)+lines([Array.from({length:13},(_,i)=>[x+4.5-2.6*Math.cos(pi*i/12),fy+.08,9+2.6*Math.sin(pi*i/12)])],tone(pale),.34)+panes([arch(front(fy+.05),x+3.4,.05,2.2,3),arch(front(fy+.05),x+1.5,.05,1.4,2.3),arch(front(fy+.05),x+6.1,.05,1.4,2.3)],tone('#4b3a2e',glow?1.8:1));
  // The tower stands at the right of the nave.
  const tx=59.6,ty=14,tw=6,th=21;
  art+=form(cube(tx-.4,ty-.4,tw+.8,tw+.8,0,9,stone,pale))+form(cube(tx,ty,tw,tw,9,th-9,stone,'#a49e8f'))+form([[0,0],[1,0],[0,1],[1,1]].flatMap(([a,b])=>[...cube(tx-.35+a*(tw-.7),ty-.35+b*(tw-.7),1.4,1.4,0,th+1.2,pale),...ring(tx+.35+a*(tw-.7),ty+.35+b*(tw-.7),[.62,.62],th+1.2,[.03,.03],th+3.4,pale,{n:8})]));
  art+=panes([0,1].flatMap(k=>[arch(front(ty+tw+.05),tx+1.35+k*1.85,12.4,1.3,6.8),arch(right(tx+tw+.05),ty+1.35+k*1.85,12.4,1.3,6.8)]),dark)+panes([arch(front(ty+tw+.44),tx+2,2,2,5.4),arch(right(tx+tw+.44),ty+2,2,2,5.4)],dark)+form([...cube(tx+1.4,ty+tw-.3,1,.5,th,.9,pale),...cube(tx+3.4,ty+tw-.3,1,.5,th,.9,pale),...cube(tx+tw-.2,ty+1.4,.5,1,th,.9,pale),...cube(tx+tw-.2,ty+3.4,.5,1,th,.9,pale)])+lines([[[tx-.4,ty+tw+.45,9],[tx+tw+.45,ty+tw+.45,9],[tx+tw+.45,ty-.4,9]],[[tx,ty+tw+.06,th-1.2],[tx+tw+.06,ty+tw+.06,th-1.2],[tx+tw+.06,ty,th-1.2]]],tone(pale),.3);
  // The name by the road.
  art+=form(cube(33.4,46.2,13,.7,0,2,stone,pale))+onSign('U OF CHICAGO',34.2,46.94,.55,.64,.45,glow?'#ffe4a8':tone('#7a2f2f'),.24);
  return art+grove([[2,40,1],[6.6,44.6,.95],[4,48.4,.8],[63.6,30,1],[63.6,40,.95],[52,45.6,.85],[60,46,.9]],tone,'#6f9a58')+people([[14,47.4,'#7a2f2f'],[20,47.8,'#4f7286'],[21.4,47.6,'#c79a48'],[25,30,'#7a2f2f'],[26,24,'#d9d4c8'],[20,23,'#5f7d63'],[34,23,'#a4574a'],[49,47.6,'#7a2f2f'],[54.6,42,'#4f7286'],[55.8,42.4,'#d9d4c8'],[58,47.4,'#c79a48']],tone,glow)+lamps([[10,46],[30.8,46],[48.4,46],[63.6,47]],tone,glow,3.2)+form([...cab(8,50.4,'#d9d4c8'),...cab(38,52.2,'#a4574a')]);
 }},
 // Lincoln Park Zoo: the brick house of the lions, seals in their pool, a red
 // barn, the honeycomb arch by the pond, and the towers of the city behind.
 lincolnzoo:{lot:[66,54],ground:'#739a57',scale:1.5,draw({form,tone,glow,rock,giraffe,figure,lit}){
  const on=(hex,by)=>glow?hex:tone(hex,by),dark=glow?'#ffdc98':lit?tone('#4b5a60'):tone('#5f7f86'),brick='#a4614a',trim='#e0d3b8',path='#d3c6aa';
  let art=panes([bend([[-3,30],[14,27],[30,28],[46,26],[69,29],[69,33.6],[47,31.4],[34,33],[33,46],[36,57],[26,57],[27.6,46],[28,33],[14,31.6],[-3,34.4]],.03,5).map(([x,y,z])=>[Math.max(0,Math.min(66,x)),Math.min(54,y),z])],tone(path));
  const house=(x,y,w,d,h,rise,c,r,opt={})=>panes([shade(x+w,y,d,h,66)],shadow)+form([...cube(x,y,w,d,0,h,c),...pitched(flat,x-.4,y+d+.5,w+.8,d+1,h,rise,r,c,opt)]);
  // The lion house: a long hall with arches and a tiled roof, and its lions.
  art+=grove([[2.6,3.4,1.05],[9,2.8,1],[16,3.2,1.05],[23,2.8,1],[30,3.2,1.05],[38,2.8,1],[46,3.2,1.05],[54,2.8,1],[62,3.4,1.05]],tone,'#5f9356');
  art+=house(5,7,26,8,5.6,3,brick,'#8a5a44')+panes(Array.from({length:7},(_,i)=>arch(front(15.03),6.3+i*3.55,.6,2.3,4)),dark)+lines(Array.from({length:7},(_,i)=>Array.from({length:9},(_,k)=>[7.45+i*3.55-1.3*Math.cos(pi*k/8),15.06,3.45+1.3*Math.sin(pi*k/8)])),tone(trim),.26)+panes([arch(right(31.03),8.6,.1,2,3.6),arch(right(31.03),11.6,.1,2,3.6)],dark)+line([[5,15.06,5.2],[31.04,15.06,5.2],[31.04,7,5.2]],tone(trim),.36);
  art+=form([...cube(15,14.6,6,1.6,0,6.6,'#b06d54','#9a8c78'),...pitched(flat,14.7,16.5,6.6,2.2,6.6,2,'#8a5a44',brick,{across:true})])+panes([arch(front(16.23),16.8,.1,2.4,4.4)],dark)+onSign('LIONS',16.4,16.26,5.1,.45,.45,on('#f0e6cf'),.2);
  art+=paint(slab(4.4,17.4,27.6,8.4,.03),tone('#b7a877'))+rock([[6,19],[11,18],[13.4,20.4],[11.6,23],[7,23]],[[7,19.6,1.7],[10.4,18.8,2.4],[11.8,20.4,2],[10.6,21.8,1.4],[7.8,21.8,1.2]],['#a99c86','#b9ad97','#978b77'])+rock([[23,18.6],[28,18.2],[30,20.6],[28,22.6],[24,22.4]],[[24,19.2,1.5],[27.2,19,2.2],[28.4,20.6,1.7],[27,21.6,1.3],[24.8,21.4,1.1]],['#a99c86','#b9ad97','#978b77']);
  const lion=(x,y,s,flip,z=0,mane=true)=>figure([[0,0],[-.05,.9],[-.1,1.45],[.3,1.75],[1.6,1.7],[2.1,1.95],[2.5,2.2],[3,2.05],[3.15,1.6],[2.75,1.3],[2.45,1.15],[2.4,0],[2,0],[1.95,.95],[.55,.95],[.4,0]],x,y,'#c9984f',{size:s,depth:.7,flip,z})+(mane?panes([oval(0,0,1,1,0,10).map(([u,v])=>[x+(2.2+u*.62)*s*flip,y+.72,z+(1.65+v*.68)*s])],tone('#7d4f2c'))+panes([oval(0,0,1,1,0,10).map(([u,v])=>[x+(2.55+u*.34)*s*flip,y+.74,z+(1.72+v*.36)*s])],tone('#d3a65e')):'')+line([[x-.05*s*flip,y+.35,z+1.4*s],[x-.7*s*flip,y+.35,z+.9*s],[x-.95*s*flip,y+.35,z+1.2*s]],tone('#b5853f'),.24);
  art+=lion(14.6,20.4,1.15,1)+lion(22.4,22.6,1,-1,0,false)+lines([[[4.4,25.8,1.2],[32,25.8,1.2],[32,17.4,1.2]],...Array.from({length:15},(_,i)=>[[4.4+i*1.97,25.8,0],[4.4+i*1.97,25.8,1.2]]),...Array.from({length:5},(_,i)=>[[32,17.4+i*2.1,0],[32,17.4+i*2.1,1.2]])],tone('#4d5a52'),.14);
  // The giraffes and their tall barn.
  art+=house(43,7,15,8,7.4,2.6,'#b9a27c','#6d7f77')+panes([patch(front(15.03),45,.1,2.6,5.4),patch(front(15.03),50,.1,2.6,5.4),patch(front(15.03),55,3.4,1.8,1.8)],tone('#4b3f34',glow?1.6:1))+paint(slab(38,16.6,25,8,.03),tone('#c9b684'))+giraffe(44,19,.95)+giraffe(56.4,20,1.08,-1)+giraffe(50.4,21.6,.66)+lines([[[38,24.6,1.2],[63,24.6,1.2],[63,16.6,1.2]],...Array.from({length:13},(_,i)=>[[38+i*2.08,24.6,0],[38+i*2.08,24.6,1.2]]),...Array.from({length:5},(_,i)=>[[63,16.6+i*2,0],[63,16.6+i*2,1.2]])],tone('#7a5d3f'),.2);
  // The seals: a round pool with a rock.
  const px=13,py=41;
  art+=form([...ring(px,py,[8.6,6.6],0,[8.6,6.6],.9,'#c3b9a3',{n:36}),...ring(px,py,[8.6,6.6],.9,[7.9,5.9],.9,'#ddd4c0',{n:36})])+panes([oval(px,py,7.9,5.9,.7,36)],tone('#4f94a3'))+lines([[[8,44,.74],[10.4,44,.74]],[[15.6,38,.74],[18,38,.74]],[[7,39.4,.74],[8.8,39.4,.74]]],tone('#a9d0d5'),.16)+rock([[10.4,39,.7],[15.4,38.4,.7],[17,41,.7],[14.6,43,.7],[10.6,42.6,.7]],[[11.4,39.8,1.9],[14.4,39.4,2.7],[15.4,41,2],[13.8,41.8,1.6],[11.6,41.6,1.5]],['#a39c90','#b5aea1','#8f887c']);
  const seal=(x,y,z,s,flip)=>figure([[0,0],[-.7,.25],[-.9,.55],[-.2,.42],[.9,.75],[1.5,1.35],[1.75,1.85],[2.15,1.95],[2.5,1.7],[2.1,1.45],[2,.9],[1.9,.3],[2.2,0]],x,y,'#5b666b',{size:s,depth:.6,flip,z});
  art+=seal(12,41,2.1,1.05,1)+seal(8.4,42.4,.74,.8,1)+seal(19.4,42.2,.74,.8,-1);
  // The honeycomb arch by the pond.
  art+=panes([bend([[40,37],[50,34.4],[62,36],[64,43],[60,50],[50,51.6],[41,48]],.04,6)],tone('#4f8492'))+crests([[45,39],[54,38,3],[58,45],[46,46,3]],tone('#86b3bb'));
  art+=panes([slab(43,42,16,2.6,.3)],tone('#a98a63'))+lines([[[43,44.62,.28],[59,44.62,.28]]],tone('#7a5d3f'),.4);
  const cx=51,span=5.4,hi=5.6,shell=(y,t)=>[cx-span*Math.cos(t),y,.35+hi*Math.sin(t)],wood=on(glow?'#e0b878':'#c69b62'),cell=[];
  for(let j=0;j<3;j++)for(let i=0;i<11;i++){const t0=pi*(i+(j%2?.5:0))/11.5+.06,dt=pi/11.5*.44,y0=41.5+j*1.25,dy=.62;cell.push([shell(y0-dy,t0),shell(y0-dy*.4,t0+dt),shell(y0+dy*.4,t0+dt),shell(y0+dy,t0),shell(y0+dy*.4,t0-dt),shell(y0-dy*.4,t0-dt),shell(y0-dy,t0)])}
  art+=lines([40.8,45].map(y=>Array.from({length:19},(_,i)=>shell(y,pi*i/18))).slice(0,1),wood,.4)+lines(cell,wood,.3)+panes(cell,glow?'#ffe2a666':'#f0e2c455')+line(Array.from({length:19},(_,i)=>shell(45,pi*i/18)),wood,.46);
  // Pink birds at the edge of the pond.
  art+=[[43.2,46.8,1],[45.4,48.2,-1],[47.4,49.2,1]].map(([x,y,f])=>{const b=(u,v)=>flatly(x,y,0,.62)([u*f,v]);return lines([[b(.1,0),b(.1,1.6)],[b(-.2,0),b(-.1,1.6)]],on('#c9808a'),.14)+line([b(-.6,1.9),b(.4,2)],on('#e0a0a6'),.62)+lines([[b(.5,2.1),b(1,2.7),b(.8,3.4),b(1.2,3.6)]],on('#dc969d'),.24)}).join('');
  // The gate at the front.
  art+=form([...cube(22.4,49.6,2.2,1.8,0,4.6,brick,trim),...cube(38,49.6,2.2,1.8,0,4.6,brick,trim),...cube(22.2,49.4,2.6,2.2,4.6,.4,trim),...cube(37.8,49.4,2.6,2.2,4.6,.4,trim)])+form(cube(24.6,50.2,13.4,.6,4,2.2,'#2f5b48','#4f7d68'))+onSign('LINCOLN PARK ZOO',25.5,50.84,4.5,.49,.58,on('#f4f0e0'),.22);
  return art+grove([[2,24,.9],[35.6,8,1],[36,16,.9],[61.8,8,1],[2.4,46,.95],[4,51,.9],[12,51,.95],[19,51.4,.85],[23,38,.85],[37.6,40,.9],[43.6,51.4,.85],[56,52,.9],[63.4,50.6,.95],[64,32.6,.9]],tone,'#6f9a58')+people([[9,28.4,'#a4574a'],[12,29,'#4f7286'],[13,28.6,'#c79a48'],[20,29.4,'#5f7d63'],[24,35,'#d9d4c8'],[22.6,43,'#a4574a'],[30,37,'#4f7286'],[31,42,'#c79a48'],[32,42.4,'#8d6a9a'],[29.4,50,'#5f7d63'],[33,51.4,'#a4574a'],[42,28.6,'#4f7286'],[52,28.4,'#c79a48'],[58,29.6,'#d9d4c8'],[49,43.6,'#a4574a',.3],[53,43.4,'#4f7286',.3]],tone,glow)+lamps([[6,33],[26.6,36],[35,46],[44,33.4],[62,33.4]],tone,glow,3.2);
 }},
};
for(const place of Object.values(places)){const {draw}=place;place.draw=k=>joined(draw(k))}
return places;
});
