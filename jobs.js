// Some requests suit one kind of car. They wait in a district like any other
// rider, pay the right car more, and pass when no such car is free.
const jobs=[
 // name, model, pay compared with that car's usual fare, icon
 ['Long trips',2,3,'route'],
 ['Premium riders',3,4,'gem'],
 ['Groups',4,6,'users-round']
];
const jobOf=c=>jobs.findIndex(j=>j[1]===(c.model||0));
const jobPay=c=>c.call?jobs[c.call-1][2]:1;
const partySize=c=>4+c.pickup%3;
const callName=c=>!c.call?'':c.call===1?'Long trip':c.call===2?'Premium':'Group of '+partySize(c);
// The part of a district's requests that belongs to a job.
function jobShare(job,z,h=hour()){
 const peak=[7,8,16,17,18].includes(h);
 if(job===0){const {groups}=destinationMarket(z);return groups[2].length+groups[3].length?peak?.16:.10:0}
 if(job===1)return (h>=17||h<2?.15:.06)*(z===0||city().central.includes(z)||city().nightlife.includes(z)?1.6:1);
 return eventActive(z,h)?.30:peak?.14:.06;
}
const jobWaiting=(job,z)=>job>=0&&(state.calls?.[z]?.[job]||0)>=1;
// Like the riders themselves, a call waits for about 30 seconds, or longer
// once a city goal has made riders more patient.
function jobArrivals(z,rate,seconds){
 const waiting=(state.calls??={})[z]??=[0,0,0];
 for(let job=0;job<jobs.length;job++){
   const calls=rate*jobShare(job,z);
   waiting[job]=calls?Math.min(Math.max(1,calls/2*riderPatience()),waiting[job]+calls*seconds/60):0;
 }
}
// How many cars a job keeps busy through a usual day.
function jobRoom(job){
 let calls=0;
 wholeDay=true;
 try{for(const z of state.zones)for(let h=0;h<24;h++)calls+=marketDemand(z,state.clock,h)*jobShare(job,z,h)/24}
 finally{wholeDay=false}
 const miles=job?typicalMiles():Math.max(3,typicalMiles());
 return Math.max(calls?1:0,Math.round(calls*(typicalPeriod(miles)/models[jobs[job][1]][5])/60/.7));
}
function jobLine(t){
 const job=jobs.findIndex(j=>j[1]===t);
 if(job<0)return '<div class="job">'+icon(['wallet','car-front','','','','gauge'][t])+'<b>'+models[t][6]+'</b></div>';
 const room=jobRoom(job),own=fleet.filter(c=>(c.model||0)===t).length;
 return '<div class="job">'+icon(jobs[job][3])+'<b>'+jobs[job][0]+' pay '+jobs[job][2]+'×</b><span>'+(room?'<span class="own">You have </span>'+fmt(own)+' of '+fmt(room):'Needs more districts')+'</span></div>';
}
