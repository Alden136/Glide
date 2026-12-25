// The places of Colorado Springs.
addSights(({onFront,up,shadow,ring,disc,line})=>({
 spires:{lot:[31,22],ground:'#6b7a4a',scale:1.1,draw({form,pine}){
  const red=['#d9653f','#c9542f','#e07a50'],rock=(x,y,w,d,h,lean=0,c=0)=>form([disc(x+h*.16,y-h*.06,w,d,.01,'!'+shadow,7),...ring(x,y,[w,d],0,[w*.72,d*.7],h*.5,i=>red[(i+c)%3],{n:7}),...ring(x,y,[w*.72,d*.7],h*.5,[w*.1,d*.1],h,i=>red[(i+c+1)%3],{n:7})].map(([p,...rest])=>[p.map(([a,b,z])=>[a+lean*z,b,z]),...rest]));
  return form([disc(15.5,11,13.4,8.6,.02,'#b9683f')])+pine(3,4,1.1)+pine(28,4.4,1.1)+rock(8.4,6.4,2.8,1.6,8.6,.05)+rock(13.4,5.4,2.5,1.5,11.4,-.04,1)+rock(18.4,6,3,1.6,9.6,.06,2)+rock(23.2,7.6,2.2,1.4,7,-.03)+
   rock(6.4,12.4,2.2,1.3,4.2,.05,1)+rock(20.4,13.6,2.6,1.4,5.2,-.05)+pine(12.4,14,.9)+pine(25.6,15.6,1.1)+pine(3.4,17,1)+pine(15.6,17.6,.8)}},
 modern:{lot:[25,20],ground:'#5a686d',scale:.95,draw({form,tone,pane}){
  // Folded silver walls around a tall middle.
  const block=(points,tops,color)=>{const mid=points.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);return [...points.map((p,i)=>{const j=(i+1)%4,q=points[j];return [[[...p,0],[...q,0],[...q,tops[j]],[...p,tops[i]]],color,[(p[0]+q[0])/2-mid[0],(p[1]+q[1])/2-mid[1],0]]}),[[0,1,2].map(i=>[...points[i],tops[i]]),'#f4f7f8',up],[[0,2,3].map(i=>[...points[i],tops[i]]),'#dbe3e8',up]]};
  let art=form([disc(14.4,8,10,6,.01,'!'+shadow)])+form(block([[8,2],[20,3],[18,9],[7,7.6]],[9.6,7.4,9,11],'#cdd8de'))+form(block([[3,5],[10,7],[9.6,14],[2.6,12]],[7.6,6.4,4.2,6],'#dbe3e8'))+form(block([[13,8],[21.4,6.4],[22,13],[14,14.4]],[6.8,7.8,4.6,5.6],'#c4d0d7'))+
   form([[[[9.8,13,0],[14,14,0],[14,14,4],[9.8,13,3.8]],pane,[0,1,0]]]);
  for(const [x,c] of [[4.4,'#5fb4ff'],[7.4,'#f0f4f2'],[10.4,'#ff5a4d']])art+=line([[x,17.6,0],[x,17.6,5.4]],tone('#dfe6e4'),.26)+onFront(x+.1,3.6,2.3,1.6,17.6,tone(c));
  return art}}
}));
