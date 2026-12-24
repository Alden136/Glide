// Moving parts on the map: the Ferris wheel, beams over a night game, fireworks
// when one ends, garage doors and charging stations. They only watch the
// cars and never change them. CSS moves the parts, and only on a lively map.
const lively=()=>!state.display.performance&&!state.display.motion&&!stillPhone();
const sceneStep=400,doorTime=2600;
let scenesAt=0,resting=new Map();
// The district where a parked, plugged in or serviced car stands.
const restingIn=c=>c.power==='charging'?c.station:c.waiting||c.power==='service'?stops[c.drop]?.zone:null;
function moveScenes(now){
 if(now-scenesAt<sceneStep&&now>=scenesAt)return;
 scenesAt=now;
 const el=$('districts'),on=lively();
 el.classList.toggle('lively',on&&view.k>=.045);
 el.classList.toggle('halted',!!state.paused);
 if(!on||state.paused){if(!on)resting.clear();return}
 const busy=new Set(),left=new Set(),came=new Set(),next=new Map(),first=!resting.size;
 for(const c of fleet){
   const z=restingIn(c);
   if(c.power==='charging')busy.add(z);
   if(z!=null){next.set(c,z);if(c.power&&!first&&!resting.has(c))came.add(z)}
   else if(resting.has(c))left.add(resting.get(c));
 }
 resting=next;
 for(const z of state.zones)districts[z].hub.classList.toggle('charging',busy.has(z));
 for(const z of left)if(districts[z])openDoor(districts[z].depot,true);
 for(const z of came)if(districts[z])openDoor(districts[z].depot);
}
// One door goes up. A leaving car drives out if nothing is parked in front.
function openDoor(el,leaving){
 if(el.hidden||el.dataset.door||!$('districts').classList.contains('lively'))return;
 const doors=[...el.querySelectorAll('.door')],free=doors.filter(d=>d.querySelector('.out')),list=free.length?free:doors;
 if(!list.length)return;
 const door=list[Math.floor(Math.random()*list.length)];
 el.dataset.door='open';door.classList.add('open');if(leaving)door.classList.add('leaving');
 setTimeout(()=>{delete el.dataset.door;door.classList.remove('open','leaving')},doorTime);
}
const burstColors=['#ffc814','#1dffb1','#ff7a3d','#5fb4ff','#ff6fa8','#fff3c4'];
// Seven bursts above a stadium.
function celebrate(p){
 if(!lively()||!p.el?.isConnected||p.el.hidden||p.el.querySelector('.fireworks'))return;
 const show=document.createElement('span');show.className='fireworks';show.setAttribute('aria-hidden','true');
 for(let i=0;i<7;i++){
   const color=burstColors[i%6],x=[0,-34,30,-12,38,-38,6][i],y=[-52,-34,-42,-74,-68,-66,-46][i],n=i%2?10:14;
   let art='';
   for(let j=0;j<n;j++){
     const a=2*Math.PI*j/n,[c,s]=[Math.cos(a),Math.sin(a)].map(v=>+v.toFixed(3));
     art+='<line x1="'+13*c+'" y1="'+13*s+'" x2="'+21*c+'" y2="'+21*s+'" stroke="'+color+'" stroke-width="1.7" stroke-linecap="round"/><circle cx="'+9*c+'" cy="'+9*s+'" r="1" fill="#fff"/>';
   }
   show.innerHTML+='<svg viewBox="-24 -24 48 48" style="left:'+x+'px;top:'+y+'px;animation-delay:'+(i*.75).toFixed(2)+'s"><g>'+art+'</g></svg>';
 }
 p.el.append(show);p.el.classList.add('cheering');
 setTimeout(()=>{show.remove();p.el.classList.remove('cheering')},7000);
}
