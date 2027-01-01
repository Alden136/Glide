// The time the game was closed. Eight hours are 80 game days, and driving every
// one of those rides again would keep a big company waiting for minutes. So the
// hours pass without the cars. What the riders ask for and the cars can do says
// how many rides to expect, and how that compared with the hours that were
// really driven corrects it. Every city keeps that in state.pace:
//   hours         for each hour of the day, riders picked up and not missed
//   fares, power  money, and what power cost
// each followed by what was expected.
const usualRides=40,dayLength=360;
const noPace=()=>({hours:Array.from({length:24},()=>[0,0,0,0]),fares:[0,0],power:[0,0]});
const sizeNow=()=>citySize(state,city(),models.map((_,t)=>fleet.filter(c=>(c.model||0)===t).length));
// Rides a minute to expect at this hour, their fare and the share for power.
function expectNow(size=sizeNow(),riders=totalDemand()){
 const {able,fare}=cityOutlook(...Object.values(size));
 return {riders,rides:riders&&meet(able,riders),fare:fare*rankMore('here')*weatherGain('fares'),power:expectedPower()/100};
}
const openHour=d=>({...emptyWindow(),at:[d.power||0,d.missed||0,d.accepted||0,d.rides]});
// Learn from an hour that was driven from start to end. Older ones fade.
function learnPace(index,size){
 if(!state.pace)return firstPace();
 const {pace,clock}=state,d=state.reports.find(d=>d.day===Math.floor(index/24)),h=d?.hours[index];
 if(!h?.at||h.seconds<14.99)return;
 state.clock=index*15;
 const [power,missed,accepted,rides]=h.at,now=expectNow(size),taken=(d.accepted||0)-accepted;
 const add=(row,fade,...more)=>more.forEach((n,i)=>row[i]=row[i]*fade+n);
 add(pace.hours[hour()],.7,sumValues(h.pickups),now.rides*h.seconds/60,taken,(taken+(d.missed||0)-missed)*(now.rides/now.riders||0));
 add(pace.fares,.97,h.fares,(d.rides-rides)*now.fare);
 add(pace.power,.97,(d.power||0)-power,h.fares*now.power);
 delete h.at;state.clock=clock;
}
// A company from before this was kept learns from its reports.
function firstPace(){
 state.pace=noPace();
 const zones=state.zones,size=sizeNow();
 // Each notes its size at the start of the day. It grew into that of the next.
 state.reports.map((d,i)=>[d,state.reports[i-1]||{cars:fleet.length,zones:zones.length}]).reverse().forEach(([d,then])=>{
   const share=Math.min(1,(then.cars||fleet.length)/fleet.length);
   state.zones=zones.slice(0,then.zones);
   for(const [i,h] of Object.entries(d.hours))if(h.seconds>=14.99){
     // Only the day as a whole says what was missed and what power cost.
     h.at=[d.power,d.missed,d.accepted,d.rides].map(n=>(n||0)*(1-h.seconds/d.seconds));
     learnPace(+i,{...size,zones:state.zones.length,counts:size.counts.map(n=>n*share)});
   }
 });
 state.zones=zones;
}
// How it went compared with what was expected. An hour that has seldom been
// driven goes by the others.
function paceSoFar(usual){
 const {hours,fares,power}=state.pace,now=expectNow(),so=(got,expected,otherwise,weight)=>(got+otherwise*weight)/(expected+weight);
 const [riders,expected,taken,asked]=[0,1,2,3].map(i=>hours.reduce((sum,row)=>sum+row[i],0));
 const rides=so(riders,expected,1,usualRides),kept=so(taken,asked,1,usualRides),fare=usual.fares?usual.fares/usual.rides/now.fare:1;
 return {rides:hours.map(row=>so(row[0],row[1],rides,1+expected/48)),kept:hours.map(row=>so(row[2],row[3],kept,1+asked/48)),
  fares:so(...fares,fare,5*now.fare),power:so(...power,1,30*now.fare*now.power)};
}
// What a ride and a car leave behind in the reports, going by the last days.
const milesOf=['empty','loaded','tripMiles'],countsOf=['matched','journeys','destinations','places','addons'],timeOf=['wait','queue','charge','heading','moving','service','trip'],linesOf=['queues','returns'];
function addShare(to,from,share=1,round=n=>n){
 for(const k in from)if(typeof from[k]==='object')addShare(to[k]??=Array.isArray(from[k])?[]:{},from[k],share,round);else to[k]=(to[k]||0)+round(from[k]*share);
 return to;
}
function usualDay(){
 const total=keys=>{const sum={};for(const d of state.reports)for(const k of keys)if(d[k]!=null)addShare(sum,{[k]:d[k]});return sum};
 const miles=total(milesOf),counts=total(countsOf),time=total(timeOf),lines=total(linesOf),{goals}=total(['goals']);
 for(const i in counts.addons)counts.addons[i][publicParking]=0; // paid by the clock
 return {miles,counts,time,lines,goals,rides:state.reports.reduce((n,d)=>n+d.rides,0)||1,fares:state.reports.reduce((n,d)=>n+d.fares,0),seconds:sumValues(time)||1};
}
const roundly=n=>Math.floor(n+Math.random());
// Hand out whole riders by weight, and never more or less than there are.
function dealOut(n,zones,weight,total,give){
 let sum=Math.random(),dealt=0;
 for(const z of zones){
   sum+=total?n*weight(z)/total:n/zones.length;
   const due=Math.min(n,Math.floor(sum))-dealt;
   if(due>0)give(z,due);
   dealt+=Math.max(0,due);
 }
 return dealt;
}
// Let the clock run while the cars stand still. Everything that goes by the
// clock, like campaigns, weather and other cities, takes its course.
function passTime(seconds){
 if(!state.pace)firstPace();
 const fx=addonEffects(),usual=usualDay(),pace=paceSoFar(usual),size=sizeNow(),contracts={...state.contracts};
 const fleetRate=runningRate(),asked=[],weight=z=>asked[z];
 let left=seconds,due=0,missing=0;
 for(const c of fleet)for(const k of ['waitingSince','joined'])if(c[k]!=null)c[k]+=seconds;
 while(left>1e-6){
   syncPriority();
   const d=currentDay(),index=Math.floor(state.clock/15),h=d.hours[index]??=emptyWindow(),run=state.plan?.run,nextHour=(index+1)*15,plan=state.plan;
   const boundary=Math.min(nextHour,plan?(state.clock<plan.start?plan.start:plan.end):Infinity,nextAdEnd()),step=Math.min(left,Math.max(1e-6,boundary-state.clock));
   delete h.at;
   recordBackground(d,step);
   const zones=state.zones,riders=demandByZone(asked),now=expectNow(size,riders);
   due+=pace.rides[hour()]*now.rides*step/60;
   const rides=Math.floor(due);due-=rides;
   missing+=now.riders*step/60*Math.max(0,1-pace.kept[hour()]*now.rides/(now.riders||1));
   const missed=Math.floor(missing);missing-=missed;
   dealOut(rides,zones,weight,riders,(z,n)=>{for(const o of [d,h,run])if(o)increase(o.pickups,z,n);served(z,n)});
   dealOut(missed,zones,weight,riders,(z,n)=>{d.missed=(d.missed||0)+n;increase(d.missedIn??={},z,n);noteRiders(z,n,0)});
   const fare=pace.fares*now.fare,fares=Math.round(rides*fare-passAds(rides,fare,weight,now.riders,size));
   const fee=chargeExpense(d,fares,overhead()),power=payPower(d,fares*now.power*pace.power);
   d.rides+=rides;state.rides+=rides;d.fares+=fares;h.fares+=fares;
   let bonus=0;
   while(rewards[state.milestone]?.[0]<=state.rides)bonus+=rewards[state.milestone++][1];
   d.bonus+=bonus;
   funds(fares-fee-power+bonus+rentSpaces(fx,d,step)-upkeep(d,step,fleetRate));
   learn(state,rides);creditResearch(rides);passGoals(usual,rides);passAsk(step);
   // Older days than these drop out of the reports anyway.
   if(left<=8*dayLength){
     const time=step*fleet.length/usual.seconds;
     addShare(d,usual.miles,rides/usual.rides);addShare(d,usual.counts,rides/usual.rides,roundly);
     addShare(d,usual.time,time);addShare(d,usual.lines,time);
   }
   for(const o of [d,h,run])if(o)o.seconds+=step;
   if(run){run.fares+=fares;run.empty+=(usual.miles.empty||0)*rides/usual.rides}
   state.clock+=step;left-=step;
   if(state.clock>=boundary)endCampaigns(false);
   if(state.clock>=nextHour-1e-9)turnHour(d,index,false);
 }
 syncPriority();currentDay();
 state.contracts=contracts;
 if(state.regional)advanceRegional(seconds,false);
}
function passGoals({goals,rides:all},rides){
 for(const id in goals)for(const k in goals[id])for(const i in goals[id][k])if(branchOf(id)&&!goalDone(+id,+k)){
   const n=roundly(goals[id][k][i]*rides/all);
   if(n)addRides(+id,+k,+i,n);
 }
}
// A job asks for about what the company manages.
function passAsk(step){
 const a=state.asks?.job;
 if(!a||a.kind===0||!askOn(a))return;
 a.have=Math.min(a.need,(a.have||0)+roundly(a.need*step/(a.to-a.from)/.9));
 if(a.have>=a.need)endAsk(true);
}
// The riders campaigns brought, and what their discounts cost.
function passAds(rides,fare,weight,riders,size){
 if(!state.campaigns.length||!rides)return 0;
 const {able}=cityOutlook(...Object.values(size)),usual=state.zones.reduce((n,z)=>n+marketDemand(z),0),d=currentDay(),kept=1-runningShare()/100;
 const extra=rides*(1-meet(able,usual)/meet(able,riders)),brought=riders-usual||1;
 let discounts=0;
 for(const c of state.campaigns){
   const {lift,cut}=adKinds[c.kind],zones=c.zones.filter(z=>state.zones.includes(z)),own=zones.reduce((n,z)=>n+lift*marketDemand(z),0),more=extra*own/brought;
   const there=rides*zones.reduce((n,z)=>n+weight(z),0)/riders,off=cut*fare*there;
   c.riders+=more;c.fares+=kept*(more*fare-off);d.adFares=(d.adFares||0)+more*fare-off;discounts+=off;
 }
 return discounts;
}
// Seconds that count. The night office keeps going for a whole day.
const awayLimit=()=>ownedProject(3)?86400:28800;
// A few seconds are quick to drive. One car for a second counts as one.
const drivenAway=1500;
function away(since){
 const seconds=Math.max(0,Math.min(awayLimit(),(Date.now()-since)/1000));
 if(state.paused)return;
 const before=state.balance,rides=state.rides,bought=managerTotals();
 researched=[];
 if(seconds*fleet.length<drivenAway)advance(seconds,false);
 else{
   passTime(seconds);
   if(ready)drawMap(false,true);
   if(sheet.open&&['garage','trade','buy','bulk'].includes(menu))show(menu);
   hud();
 }
 if(seconds>=30){
   state.awayReport={seconds,rides:state.rides-rides,gain:state.balance-before};
   const now=managerTotals(),grew=logText({zones:{length:now.zones.length-bought.zones.length},cars:now.cars-bought.cars,swaps:now.swaps-bought.swaps,depots:now.depots-bought.depots,upgrades:now.upgrades-bought.upgrades});
   if(grew)state.awayReport.grew=grew;
   if(researched.length)state.awayReport.studied=researched.slice(0,4).join(', ')+(researched.length>4?' and '+(researched.length-4)+' more':'');
   if(sheet.open&&menu==='report')show('report');
 }
 if(seconds>=30&&before<state.balance)toast('While away  +'+money(state.balance-before));
}
