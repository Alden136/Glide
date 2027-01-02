// The L in Chicago, Metrorail and the Metromover in Miami, the Red Line in
// Austin, the Metro in Washington, light rail in Mesa and the Long Island Rail
// Road. Trains run up and down their lines above the streets. They only
// decorate the map: where they are follows from the clock, so nothing about
// them is saved and the cars never notice them.
const trainGap=3500,trainPace=70,trainStop=400,trackFrom=.05,trackFull=.07;
let trainCity=null,trainRoutes=[];
function trainLines(){
 if(trainCity!==city()){
   trainCity=city();
   trainRoutes=(trainCity.trains||[]).map(([color,points])=>{const line=new Path2D();points.forEach(p=>line.lineTo(...p));return {...makeRoute(points),color,line}});
 }
 return trainRoutes;
}
// How far along a line its trains are and which way each one goes, from 1 for
// out to -1 for back. They wait at both ends, where they change tracks.
function trainRuns(line,clock=state.clock){
 const round=2*(line.len+trainStop),n=Math.max(1,Math.round(line.len/trainGap));
 return Array.from({length:n},(_,i)=>{
   const at=(clock*trainPace+(i+.3)*round/n)%round,out=at<line.len+trainStop,on=out?at:at-line.len-trainStop,far=Math.min(on,line.len);
   const wait=Math.max(0,on-line.len)/trainStop;
   return [out?far:line.len-far,(out?1:-1)*(1-2*wait)];
 });
}
const trainsAt=(line,clock)=>trainRuns(line,clock).map(t=>t[0]);
function drawTrains(c,k){
 const lines=trainLines();
 if(!lines.length||k<=trackFrom)return;
 const [x,y]=screen(0,0),dark=night(),wide=Math.min(9.5,Math.max(2.6,47*k));
 c.save();c.globalAlpha=Math.min(1,(k-trackFrom)/(trackFull-trackFrom));
 c.save();c.lineJoin='round';
 for(const [color,width,shift] of [['rgba(4,8,10,.34)',1.15,.32],[dark?'#4b5357':'#8b9294',1,0],[dark?'#2a3033':'#5f676a',.72,0]]){
   c.setTransform(pixel*k,0,0,pixel*k,pixel*(x+shift*wide),pixel*(y+shift*wide));
   c.strokeStyle=color;c.lineWidth=width*wide/k;
   for(const l of lines)c.stroke(l.line);
 }
 c.lineWidth=.16*wide/k;
 for(const l of lines){c.strokeStyle=l.color;c.stroke(l.line)}
 c.restore();
 if(lively())for(const l of lines)for(const run of trainRuns(l))drawTrain(c,l,run,wide,dark,k);
 c.restore();
}
// Four cars that bend with the track.
function drawTrain(c,l,[far,way],wide,dark,k){
 const long=1.75*wide,tall=.62*wide,step=1.12*long/k,half=2*step;
 if(l.len<3*half)return;
 const middle=half+(l.len-2*half)*far/l.len,[mx,my]=screen(...position(l,middle/l.len));
 if(mx<-90||mx>width+90||my<-90||my>height+90)return;
 for(let i=0;i<4;i++){
   const [px,py,angle]=position(l,(middle+(i-1.5)*step)/l.len),[sx,sy]=screen(px,py);
   c.save();c.translate(sx,sy);c.rotate(angle);c.translate(0,.2*wide*way);
   c.fillStyle='rgba(4,8,10,.4)';c.fillRect(-long/2+1,-tall/2+1.4,long,tall);
   c.fillStyle=dark?'#aeb8bc':'#dfe4e5';c.beginPath();c.roundRect(-long/2,-tall/2,long,tall,.18*wide);c.fill();
   c.fillStyle=l.color;c.fillRect(-long/2+.1*wide,-.1*wide,long-.2*wide,.2*wide);
   c.fillStyle=dark?'#e9d49a':'#39454b';
   c.fillRect(-long/2+.25*wide,-tall/2+.05*wide,long-.5*wide,.09*wide);c.fillRect(-long/2+.25*wide,tall/2-.14*wide,long-.5*wide,.09*wide);
   c.restore();
 }
}
