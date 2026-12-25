// The places of Shared.
addSights(({onTop,onFront,up,ring,oval,disc,line})=>({
 soccer:{lot:[31,23],ground:'#38454a',scale:1.2,flood:true,beams:[[2,2,10.5],[29,2,10.5]],draw({form,tone,tint,glow,masts}){
  const grass=glow?1.3:1;let art=masts([[2,2],[29,2]],10);
  // A stand slopes down to the grass.
  const back=[[6,6,.4],[25,6,.4],[25,1.6,4.2],[6,1.6,4.2]];
  art+=form([[back,tint,[0,1,1]],[[[25,6,0],[25,6,.4],[25,1.6,4.2],[25,1.6,0]],'#9fabad',[1,0,0]]]);
  art+=form([[[[5.6,7,.4],[5.6,17,.4],[2,17,3.4],[2,7,3.4]],tint,[1,0,1]],[[[5.6,17,.4],[2,17,3.4],[2,17,0],[5.6,17,0]],'#c3ccca',[0,1,0]]]);
  art+=onTop(6,6.4,19,11,.05,tone('#3f8f4c',grass));for(let i=0;i<4;i++)art+=onTop(6+i*4.75,6.4,2.4,11,.06,tone('#4aa65a',grass));
  const box=(x,y,w,d)=>line([[x,y,.1],[x+w,y,.1],[x+w,y+d,.1],[x,y+d,.1],[x,y,.1]],'#ffffffcc',.22);
  art+=box(6.6,7,17.8,9.8)+box(6.6,9.6,2.8,4.6)+box(21.6,9.6,2.8,4.6)+line([[15.5,7,.1],[15.5,16.8,.1]],'#ffffffcc',.22)+line([...oval(15.5,11.9,2.1,2.1,.1,14),[17.6,11.9,.1]],'#ffffffcc',.22);
  art+=form([[[[25.4,7,.4],[25.4,17,.4],[28.8,17,3],[28.8,7,3]],tint,[-1,0,1]],[[[28.8,7,0],[28.8,17,0],[28.8,17,3],[28.8,7,3]],'#c3ccca',[1,0,0]],[[[25.4,17,0],[25.4,17,.4],[28.8,17,3],[28.8,17,0]],'#c3ccca',[0,1,0]]]);
  art+=form([[[[6,17.8,.4],[25,17.8,.4],[25,20.6,2],[6,20.6,2]],tint,[0,-1,1]],[[[6,20.6,0],[25,20.6,0],[25,20.6,2],[6,20.6,2]],'#c3ccca',[0,1,0]],[[[25,17.8,0],[25,17.8,.4],[25,20.6,2],[25,20.6,0]],'#c3ccca',[1,0,0]]])+onFront(6,1.2,19,.5,20.62,tone(tint));
  // A roof over the main stand.
  art+=form([[[[6,.8,6],[25,.8,6],[25,5,5.2],[6,5,5.2]],'#eef2f0',[0,0,1]],[[[6,5,4.8],[25,5,4.8],[25,5,5.2],[6,5,5.2]],tint,[0,1,0]],[[[25,.8,5.6],[25,5,4.8],[25,5,5.2],[25,.8,6]],tint,[1,0,0]]]);
  return art+masts([[2,21],[29,21]],10)}},
 garden:{lot:[27,20],ground:'#47794e',scale:.95,draw({form,tone,tree,box,glow}){
  // A long glasshouse, rounded on top, and rows of flowers.
  const x=4,y=2.6,w=17,r=3.6,glass=glow?'!#ffe9a8':'#a9e2e6',arc=Array.from({length:9},(_,i)=>[y+r-r*Math.cos(Math.PI*i/8),1.4+r*1.15*Math.sin(Math.PI*i/8)]);
  let art=tree(24.6,3.4,1.1)+tree(1.8,4,.9)+box(x,y,w,2*r,1.4,'#e9eeec')+form([...arc.slice(1).flatMap(([b,z],i)=>{const [a,q]=arc[i];return [0,1,2,3,4].map(k=>[[[x+k*w/5,a,q],[x+(k+1)*w/5,a,q],[x+(k+1)*w/5,b,z],[x+k*w/5,b,z]],glass,[0,(a+b)/2-y-r,.6]])}),[arc.map(([b,z])=>[x+w,b,z]),glass,[1,0,0]]]);
  for(let k=0;k<6;k++)art+=line(arc.slice(2).map(([b,z])=>[x+k*w/5,b,z]),tone('#ffffff'),.28);
  for(const i of [4,6])art+=line([[x,...arc[i]],[x+w,...arc[i]]],tone('#ffffff'),.24);
  art+=onFront(x+w/2-1.1,0,2.2,2.6,y+2*r+.02,tone('#2d4a45'));
  for(const [i,color] of ['#ff6fa8','#ffc814','#b07cff','#ff7a3d'].entries())for(const s of [2.4,14.8])art+=box(s,11+i*2.1,9.8,1.2,.7,'#2f6b3c',color);
  return art}},
 mall:{lot:[33,25],ground:'#38454a',scale:1.15,draw({tone,tint,box,car,pane,form,lit}){
  const glass=pane.replace('!','');
  let art=box(1.6,1.6,29.6,10,4.8,'#d9d4c8','#9aa5a6');
  for(const x of [3.6,8,22.4,26.8])art+=onTop(x,4,2.6,5,4.85,lit?'#ffe9a8':tone('#a9e2e6'));
  for(const [x,color] of [[2.6,'#1fd6a0'],[7.6,'#ff7a3d'],[21,'#5fb4ff'],[26,'#ff6fa8']])art+=onFront(x,.3,4.2,2.3,11.62,glass)+form([[[[x-.2,11.6,3.4],[x+4.4,11.6,3.4],[x+4.4,13,2.7],[x-.2,13,2.7]],color,[0,1,1]]]);
  art+=box(12.8,1.8,7,10.8,7.4,tint,'#e9eeec')+onFront(13.6,.2,5.4,4.6,12.62,glass)+onFront(16.2,.2,.24,4.6,12.63,tone('#dfe6e4'))+onFront(14.4,5.6,3.8,.9,12.62,'#ffffff');
  for(let i=0;i<10;i++)art+=onTop(2+i*3.2,17.4,.16,5.6,0,tone('#dfe6e4',.8));
  for(const [i,color] of [[0,'#5fb4ff'],[1,'#f0f4f2'],[3,'#ffc814'],[5,'#1fd6a0'],[6,'#ff7a3d'],[8,'#f0f4f2']])art+=car(2.7+i*3.2,18.4,color);
  return art}},
 street:{lot:[30,18],ground:'#75604f',scale:1.1,draw({form,tone,box,tree,pane,lit}){
  const glass=pane.replace('!','');let art='';
  for(const [x,w,h,wall,awning] of [[1.4,5.4,6.2,'#b8674a','#1fd6a0'],[6.8,5,7.6,'#d9c08f','#ff7a3d'],[11.8,6,5.8,'#8d4a33','#ffc814'],[17.8,5,8,'#c3ccca','#ff6fa8'],[22.8,5.6,6.4,'#b8674a','#5fb4ff']]){
   art+=box(x,1.6,w,7,h,wall,'#6b7678')+onFront(x,h-.6,w,.6,8.61,tone('#f1e8d4'))+onFront(x+.5,.3,w-1,2,8.61,glass);
   for(let i=0;i<3;i++)art+=onFront(x+.7+i*(w-1.4)/3+.15,h-2.5,(w-1.4)/3-.4,1.4,8.61,lit?i===1?'#33474d':glass:tone('#a9e2e6'));
   for(let i=0;i<4;i++)art+=form([[[[x+.2+i*(w-.4)/4,8.6,3.3],[x+.2+(i+1)*(w-.4)/4,8.6,3.3],[x+.2+(i+1)*(w-.4)/4,10.1,2.5],[x+.2+i*(w-.4)/4,10.1,2.5]],i%2?'#f0f4f2':awning,[0,1,1]]]);
  }
  art+=tree(4,13.4,.85)+tree(25.6,13.4,.85);
  return art+form([...ring(15,13.6,[2.8,2.2],0,[2.8,2.2],.8,'#dfe6e4',{n:14}),disc(15,13.6,2.8,2.2,.8,'#dfe6e4',14),disc(15,13.6,2.3,1.75,.82,'#5fd0ff',14)])+line([[15,13.6,.8],[15,13.6,3]],'#dff5ff',.6)}},
 lake:{lot:[33,24],ground:'#47794e',scale:1.15,draw({form,tone,tint,pine,box}){
  let art='';
  if(tint)for(const [x,w,h] of [[1,9,5],[8,10,7],[16,9,5.4],[22.5,9.5,6.6]])art+=form([[[[x,5,0],[x+w,5,0],[x+w*.62,2.4,h],[x+w*.3,2.4,h*.86]],tint,[0,1,1]],[[[x+w,5,0],[x+w-1,1,0],[x+w*.62,2.4,h]],tint,[1,0,.4]]]);
  else for(const [x,y,s] of [[2.6,2.6,1.2],[5.6,1.8,1],[27,2,1.1],[30.4,3.4,1.3],[23.6,1.8,.9]])art+=pine(x,y,s);
  const shore=(g,z)=>[[4,8],[9,5.6],[17,6.4],[25,5.4],[30,9],[29,15],[24,19.6],[16,18.6],[9,20.6],[3.4,16]].map(([x,y])=>[16.6+(x-16.6)*g,13+(y-13)*g,z]);
  art+=form([[shore(1.09,.03),'#d8bf8c',up]])+form([[shore(1,.05),'#2f8fc4',up]])+form([[shore(.72,.06),'#3aa3da',up]]);
  for(const [x,y,s,c] of [[10.4,11,1.25,'#f0f4f2'],[21,13.6,1.5,'#ffc814']])art+=form([[[[x-1.5*s,y,.7*s],[x+1.7*s,y,.7*s],[x+1.1*s,y,.05],[x-1*s,y,.05]],'#f0f4f2',[0,1,0]]])+line([[x,y,.6*s],[x,y,5.2*s]],tone('#dfe6e4'),.22)+form([[[[x+.2,y,1*s],[x+2*s,y,1*s],[x+.2,y,5*s]],c,[0,1,0]],[[[x-.25,y,1*s],[x-1.4*s,y,1*s],[x-.25,y,4.2*s]],'#ff7a3d',[0,1,0]]]);
  return art+box(14.6,17.4,1.4,4.6,.4,'#a8763f')+pine(3,21.4,.9)+pine(29.4,20.6,1.1)+pine(26.4,22,.8)}}
}));
