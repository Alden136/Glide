// Riders who gave up. A district's line holds about 30 seconds of requests, and
// whoever comes after that is missed. A request only counts once it is
// resolved, so riders still in line are neither missed nor served.
function arrivals(d,z,rate,seconds){
 jobArrivals(z,rate,seconds);
 const carry=state.arrivalCarry??={};
 const pending=(carry[z]||0)+seconds*rate/60;
 const added=Math.floor(pending+1e-9);
 carry[z]=pending-added;
 const requests=state.queue[z]+added,limit=queueLimit(rate);
 if(requests>limit){
   d.missed=(d.missed||0)+requests-limit;
   increase(d.missedIn??={},z,requests-limit);
   noteRiders(z,requests-limit,0);
 }
 state.queue[z]=Math.min(limit,requests);
 adArrivals(z,seconds);
}
function served(z,n=1){
 const d=currentDay();
 d.accepted=(d.accepted||0)+n;
 // Days from before this was counted by district go without.
 if(d.acceptedIn)increase(d.acceptedIn,z,n);
 noteRiders(z,0,n);
}
// How a district is doing lately: every hour counts half as much as the next.
let lately={};
function latelyBy(){
 if(lately.game!==state||lately.city!==city().id)lately={game:state,city:city().id,riders:{},short:{},asked:0};
 return lately;
}
function noteRiders(z,missed,taken){
 const row=latelyBy().riders[z]??=[0,0];
 row[0]+=missed;row[1]+=taken;
 weighAsk(missed,taken);
}
// Each hour, find the districts that miss many of their riders. One stays on
// the list until it is clearly better, so it does not come and go.
const manyMissed=.3,fewMissed=.15,enoughMissed=5;
function weighDistricts(){
 const now=latelyBy(),{riders,short}=now;
 now.asked=Object.values(riders).reduce((sum,[missed,taken])=>sum+missed+taken,0);
 for(const z in riders){
   const row=riders[z],[missed,taken]=row,share=missed/(missed+taken||1);
   if(share<fewMissed||!short[z]&&(share<manyMissed||missed<enoughMissed))delete short[z];
   else short[z]={share,missed};
   row[0]/=2;row[1]/=2;
 }
}
const isShort=z=>latelyBy().short[z];
// The one that needs help the most, if it matters to the city as a whole. With
// many districts, one of them is always short for an hour.
function worstDistrict(){
 const {short,asked}=latelyBy();
 return state.zones.reduce((worst,z)=>short[z]?.missed>(short[worst]?.missed??.02*asked)?z:worst,-1);
}
// What would help. The cars are shared, so mostly the whole fleet is why.
function missedCause(z){
 let queue=0,service=0,idle=0;const lines={};
 for(const c of fleet){
   if(c.waiting)idle++;
   else if(c.power==='queue'){queue++;increase(lines,c.station,1)}
   else if(c.power==='workshop')service++;
 }
 if(queue>Math.max(1,.1*fleet.length))return ['Cars wait for plugs','Add plugs','station-'+Object.entries(lines).sort((a,b)=>b[1]-a[1])[0][0]];
 if(service>Math.max(1,.05*fleet.length))return ['Cars wait for service','Depots','depots'];
 if(idle>Math.max(1,.1*fleet.length))return ['Free cars are elsewhere','Send cars','favor-'+z];
 return spaces()<1?['Your garage is full','Depots','depots']:['Not enough cars','Buy cars','buy'];
}

// The numbers, with their share of everyone who asked for a ride.
const missedIn=(z,d=currentDay())=>Math.round(d.missedIn?.[z]||0);
function shareText(missed,taken){
 const share=100*missed/(missed+taken||1);
 return !missed||taken==null?'':share<1?' · under 1%':' · '+Math.round(share)+'%';
}
const shareIn=(z,d=currentDay())=>shareText(d.missedIn?.[z]||0,d.acceptedIn&&(d.acceptedIn[z]||0));
function missedSpec(d){
 const missed=Math.round(d.missed||0),total=missed+(d.accepted||0);
 return spec('',total?fmt(missed):'—','missed'+shareText(missed,d.accepted||0));
}
const missedHead=()=>'<div class="missed-head"><div><b id="here-why"></b><p id="here-missed"></p></div><div id="here-cause"></div></div>';
function updateMissed(z){
 const n=missedIn(z),el=$('here-cause'),cause=isShort(z)?missedCause(z):null,key=cause?.join()||'';
 setText($('here-missed'),n?fmt(n)+' missed today'+shareIn(z):'No riders missed today');
 // Advice comes with the page and stays, so nothing moves under a finger.
 if(el.dataset.key===key||el.dataset.key!=null&&!(key&&el.dataset.key))return;
 el.dataset.key=key;
 $('here-why').textContent=cause?cause[0]:'';el.innerHTML=cause?button(cause[2],cause[1],'plain'):'';
}
// One pin on the map, at the district that needs help the most right now.
function placeMissedPin(boxes){
 const el=$('missed-pin'),worst=worstDistrict();
 el.hidden=worst<0||noLabels()||(sheet.open&&lowPanel(menu))||(metroOn()&&view.k<.025);
 if(el.hidden)return;
 const z=districts[worst],share=Math.round(100*isShort(worst).share);
 let [x,y]=screen(z.x,z.y);
 if(!z.el.hidden){x=parseFloat(z.el.style.left);y=parseFloat(z.el.style.top)-16}
 if(!z.ad.hidden)y=Math.min(y,parseFloat(z.ad.style.top)-16);
 if(width<700&&y>height-280)x=Math.min(x,width-120); // clear of the map buttons
 el.hidden=x<60||x>width-60||y<100||y>height-20;
 el.style.left=x+'px';el.style.top=y+'px';
 el.dataset.action='district-'+worst;
 el.innerHTML='<span>'+icon('users-round')+share+'% missed</span>';
 el.setAttribute('aria-label',z.name+', '+share+'% of riders missed');
 if(!el.hidden)boxes.push([x,y-22,50]);
}
