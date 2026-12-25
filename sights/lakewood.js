// The places of Lakewood.
addSights(({onFront,up,ring,oval,disc,line,spotlight})=>({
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
  return art+tree(3,16.4,.8)+tree(22.6,15.8,.9)}}
}));
