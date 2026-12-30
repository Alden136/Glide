// People going home from the big places. They come out from under the building,
// walk along the streets to its curbs and wait there. How many depends on the
// riders really waiting. They only watch the game and never change it.
const crowdFrom=.075,crowdMost=70,perRider=4,atGates=.6,crowdPace=40,longestWalk=14,crowdLook=400;
const crowdSkins=['#f2c9a0','#c98d62','#8a5a3c'],crowdShirts=['#f0f4f2','#ff7a3d','#5fb4ff','#ffc814','#ff6fa8','#2f3b40','#1dbf8a','#a98ae0'];
let crowdSeed=11,crowdClock=0,crowdsAt=0,crowdSize='',crowdArt={},bookedCars=new Map();
// Its own dice, so that watching a crowd never changes what the cars do.
const crowdDice=()=>(crowdSeed=crowdSeed*16807%2147483647)/2147483647;
const crowdsShown=k=>k>crowdFrom&&lively();

// The way to one of a place's curbs: across to the nearest street, then along it.
function walkTo(p,stop){
 const [x,y]=p.at,end=stops[stop].point,straight=makeRoute([p.at,end]);
 let best=null;
 for(const from of p.curbs){
   if(from===stop)continue;
   const link=stops[from].links.find(l=>l[0]===stop);
   if(!link)continue;
   const points=[stops[from].point,...link[2],end];
   let near=0,gap=Infinity;
   points.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-y);if(d<gap){gap=d;near=i}});
   const way=makeRoute([p.at,...points.slice(near)]);
   if(!best||way.len<best.len)best=way;
 }
 return best&&best.len<1.8*straight.len?best:straight;
}
// Riders waiting at a place: its share of the district's requests, and the
// ones whose car is still on its way.
function waitingAt(p,coming=0){
 const out=appeal(p.zone)*leaving(p);
 return (out?(state.queue[p.zone]||0)*Math.min(1,out/Math.max(1,demand(p.zone))):0)+coming;
}
const crowdCount=riders=>crowdMost*(1-Math.exp(-perRider*riders/crowdMost));
// Someone is coming out (0), standing by the gates (1), walking to a curb (2) or
// waiting there (3). `done` runs from 0 to 1 while they walk.
function addPerson(p,stage=0,done=0){
 const fan=p.games&&p.look[1]&&crowdDice()<.5;
 const o={stage,done,gone:0,pace:.8+.4*crowdDice(),angle:Math.PI*(1.12*crowdDice()-.06),out:1.04+.5*crowdDice(),
  side:(crowdDice()<.5?-1:1)*(7+7*crowdDice()),step:crowdDice()*6,shirt:fan?p.look[1]:crowdShirts[Math.floor(crowdDice()*crowdShirts.length)],skin:Math.floor(crowdDice()*3)};
 if(stage>1)sendToCurb(p,o,stage,done);
 p.people.push(o);
}
function sendToCurb(p,o,stage=2,done=0){
 o.stage=stage;o.done=done;o.curb=Math.floor(crowdDice()*p.curbs.length);
 const len=Math.max(1,p.ways[o.curb].len),taken=new Set(p.people.filter(q=>q.curb===o.curb).map(q=>q.slot));
 o.slot=0;while(taken.has(o.slot))o.slot++;
 o.speed=Math.max(crowdPace,len/longestWalk)*o.pace/len;
}
// A group gets into the car at a curb.
function boardCrowd(p,curb){
 for(const o of p.people.filter(o=>o.curb===curb&&o.stage===3&&!o.gone).slice(0,perRider))o.gone=.01;
}
function moveCrowd(p,dt,look){
 const out=appeal(p.zone)*leaving(p)*perRider/60;
 if(!p.people){
   p.people=[];p.due=0;p.ways=p.curbs.map(stop=>walkTo(p,stop));p.wanted=crowdCount(waitingAt(p,p.coming));
   for(let i=Math.round(p.wanted*atGates);i>0;i--)addPerson(p,1);
   for(let i=Math.round(p.wanted*(1-atGates));i>0;i--)addPerson(p,3,1);
   for(let i=Math.min(crowdMost-p.people.length,30,Math.round(out*8));i>0;i--)addPerson(p,2,crowdDice());
   return;
 }
 for(const o of p.people){
   if(o.gone)o.gone+=dt/.7;
   else if(o.stage===0||o.stage===2){
     o.done=Math.min(1,o.done+dt*(o.stage?o.speed:o.pace/2.5));
     if(o.done===1)o.stage++;
   }
 }
 p.people=p.people.filter(o=>o.gone<1);
 const at=[[],[],[],[]];
 for(const o of p.people)if(!o.gone)at[o.stage].push(o);
 if(look){
   p.wanted=crowdCount(waitingAt(p,p.coming));
   if(dt){
     // The gates empty toward the curbs, and the curbs into cars.
     const gates=Math.ceil(p.wanted*atGates),curbs=Math.ceil(p.wanted*(1-atGates));
     const go=Math.max(at[1].length-gates,Math.min(at[1].length,curbs-at[2].length-at[3].length)),extra=at[3].length-curbs;
     if(go>0)for(const o of at[1].slice(0,Math.ceil(go/4)))sendToCurb(p,o);
     if(extra>0)for(const o of at[3].slice(0,Math.ceil(extra/4)))o.gone=.01;
   }
 }
 p.due=Math.min(6,p.due+dt*(out+Math.max(0,p.wanted-p.people.length)/4));
 for(;p.due>=1;p.due--)if(p.people.length<crowdMost)addPerson(p);
}
// Which cars are on their way to a place's curb, and which just got there.
function watchBookings(){
 const {list,byStop}=spots(),next=new Map();
 for(const p of list)p.coming=0;
 for(const c of fleet){
   if(c.waiting||c.power||!(c.p<c.arrival))continue;
   const i=byStop.get(c.pickup);
   if(i!=null){next.set(c,c.pickup);list[i].coming++}
 }
 for(const [c,stop] of bookedCars)if(!next.has(c)&&c.pickup===stop&&!c.waiting&&!c.power){
   const p=list[byStop.get(stop)];
   if(p?.people)boardCrowd(p,p.curbs.indexOf(stop));
 }
 bookedCars=next;
}
function personArt(shirt,skin,step,h){
 const id=shirt+skin+step;
 if(crowdArt[id])return crowdArt[id];
 const box=Math.ceil(h*1.5*pixel),el=document.createElement('canvas');el.width=el.height=box;
 const c=el.getContext('2d'),w=h*.36,x=h*.6,y=h*1.25;
 c.scale(pixel,pixel);
 c.fillStyle='#05090b80';c.beginPath();c.ellipse(x+h*.12,y,w*.75,w*.34,0,0,7);c.fill();
 c.fillStyle='#1b2529';
 c.fillRect(x-w*.36,y-h*.36,w*.3,h*(step===1?.24:.36));c.fillRect(x+w*.06,y-h*.36,w*.3,h*(step===2?.24:.36));
 c.fillStyle=shirt;c.beginPath();c.roundRect(x-w/2,y-h*.76,w,h*.46,w*.3);c.fill();
 c.fillStyle=crowdSkins[skin];c.beginPath();c.arc(x,y-h*.88,w*.37,0,7);c.fill();
 return crowdArt[id]=el;
}
// The ground a building covers on screen is a wide diamond.
const crowdWidth=.56,crowdDepth=.37;
const gateSpot=(p,o,px,py,w)=>{
 const c=Math.cos(o.angle),s=Math.sin(o.angle),far=o.out/(Math.abs(c)/crowdWidth+Math.abs(s)/crowdDepth);
 return [px+c*far*w,py+s*far*w];
};
// Beside the curb, or before the building if that hides the curb.
function curbSpot(p,o,px,py,w,h){
 const [cx,cy]=screen(...stops[p.curbs[o.curb]].point);
 let dx=cx-px,dy=cy-py;
 if(Math.abs(dx)<w*.6&&dy<w*.4&&dy>-w){
   dy=Math.max(Math.abs(dy),w*.1);
   const far=1.15/(Math.abs(dx)/(w*crowdWidth)+dy/(w*crowdDepth));
   if(far>1||cy<py){dx*=far;dy*=far}
 }
 const r=h*.55*Math.sqrt(o.slot+.4),a=o.slot*2.4;
 return [px+dx+Math.cos(a)*r,py+dy+Math.sin(a)*r*.62+h*.4];
}
const stride=(o,seconds)=>1+Math.floor(seconds*5+o.step)%2;
function drawCrowds(c,k){
 const dt=state.clock-crowdClock,now=performance.now();
 crowdClock=state.clock;
 const list=spots().list,shown=crowdsShown(k),jump=dt<0||dt>5;
 const near=p=>shown&&placeOpen(p)&&p.el?.isConnected&&!p.el.hidden;
 if(!list.some(near)){for(const p of list)p.people=null;bookedCars.clear();return}
 const look=jump||now-crowdsAt>=crowdLook||now<crowdsAt||list.some(p=>near(p)&&!p.people);
 if(look){crowdsAt=now;if(jump)bookedCars.clear();watchBookings()}
 const h=Math.min(15,6.5+(k-crowdFrom)*27),size=h.toFixed(1)+':'+pixel;
 if(size!==crowdSize){crowdSize=size;crowdArt={}}
 const folk=[];
 for(const p of list){
   if(!near(p)){p.people=null;continue}
   if(jump)p.people=null;
   moveCrowd(p,Math.max(0,dt),look);
   // The pin was just positioned. Reading offsetWidth here forces layout.
   const [px,py]=screen(...p.at),w=Math.round(parseFloat(p.el.style.width));
   for(const o of p.people){
     let [x,y]=gateSpot(p,o,px,py,w),step=0;
     if(o.stage===0){x=px+(x-px)*o.done;y=py+(y-py)*o.done;step=stride(o,o.done*2.5)}
     if(o.stage>1){
       const [gx,gy]=[x-px,y-py],way=p.ways[o.curb],t=o.done;
       [x,y]=curbSpot(p,o,px,py,w,h);
       if(o.stage===2){
         const [mx,my,a]=position(way,t),[sx,sy]=screen(mx,my),[ex,ey]=screen(...way.points.at(-1)),side=o.side*Math.max(k,.2)*Math.min(1,t*5),from=(1-t)**3,to=t**3;
         x=sx-Math.sin(a)*side+gx*from+(x-ex)*to;y=sy+Math.cos(a)*side+gy*from+(y-ey)*to;step=stride(o,t/o.speed);
       }else if(o.gone){
         const [ex,ey]=screen(...stops[p.curbs[o.curb]].point);
         x+=(ex-x)*o.gone*.5;y+=(ey-y)*o.gone*.5;step=stride(o,o.gone);
       }
     }
     if(x>-h&&x<width+h&&y>-h&&y<height+h)folk.push([x,y,o,step]);
   }
 }
 folk.sort((a,b)=>a[1]-b[1]);
 const fade=Math.min(1,(k-crowdFrom)/.015),box=h*1.5;
 for(const [x,y,o,step] of folk){
   c.globalAlpha=fade*(1-o.gone);
   c.drawImage(personArt(o.shirt,o.skin,step,h),x-h*.6,y-h*1.25,Math.ceil(box*pixel)/pixel,Math.ceil(box*pixel)/pixel);
 }
 c.globalAlpha=1;
}

// A rider at the curb who booked a car. They wave until it comes, then step in.
const riderShirts=['#ff7a3d','#5fb4ff','#ffc814','#ff6fa8','#1dbf8a','#a98ae0','#f0f4f2'],riderHair=['#2a1d16','#5b3a22','#c9a227','#14181a','#8c4a2f'];
function drawRider(c,x,y,size,seed,boarding){
 if(boarding>=1)return;
 const h=Math.min(31,Math.max(21,size*.86)),u=h/20,still=!lively(),beat=state.clock*3.2+seed*1.7;
 // Now and then the arm rests for a moment.
 const wave=still?.35:Math.sin(beat*2.4)*.5*Math.max(0,Math.min(1,2.2+2.6*Math.sin(beat*.31)));
 c.save();c.translate(x,y);
 if(!boarding){
   c.strokeStyle='#ffffff';c.fillStyle='#ffffff2e';c.lineWidth=1.5;
   c.beginPath();c.ellipse(0,0,h*.36,h*.2,0,0,7);c.fill();c.stroke();
 }
 c.globalAlpha=1-boarding**2;c.scale(u*(1-.25*boarding),u*(1-.25*boarding));c.lineCap=c.lineJoin='round';
 const shirt=riderShirts[seed%riderShirts.length],skin=crowdSkins[seed%3],hair=riderHair[seed%riderHair.length],step=boarding?Math.sin(boarding*14)*1.3:0;
 const shape=(grow,legs,body,arm,face)=>{
   c.strokeStyle=legs;c.lineWidth=2.7+grow;c.beginPath();c.moveTo(-1.5,-7);c.lineTo(-1.7-step,-.9);c.moveTo(1.5,-7);c.lineTo(1.7+step,-.9);c.stroke();
   c.strokeStyle=body;c.lineWidth=2.3+grow;c.beginPath();c.moveTo(-3.1,-12);c.lineTo(-4.5,-8);c.stroke();
   c.beginPath();c.moveTo(3,-12.2);c.lineTo(5.2,-14.4);c.stroke();
   c.strokeStyle=arm;c.lineWidth=2+grow;c.beginPath();c.moveTo(5.3,-14.6);c.lineTo(5.6+3.6*Math.sin(wave),-14.8-3.7*Math.cos(wave));c.stroke();
   c.fillStyle=body;c.beginPath();c.roundRect(-3.7-grow/2,-13.6-grow/2,7.4+grow,7.6+grow,2.4);c.fill();
   c.fillStyle=face;c.beginPath();c.arc(0,-16.6,3+grow/2,0,7);c.fill();
 };
 // A dark edge first keeps them clear on any map.
 shape(1.9,'#0b1012','#0b1012','#0b1012','#0b1012');shape(0,'#33424a',shirt,skin,skin);
 c.fillStyle=hair;c.beginPath();c.arc(0,-17,3.15,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(1,-17.6,-3.1,-16.9);c.fill();
 c.restore();
}
