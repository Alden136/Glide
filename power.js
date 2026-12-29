// What charging costs. Power is paid for by the mile that goes into a battery.
// A mile costs a share of what a rider pays for one, half of that at night and
// double in the evening.
const powerCut=.08,nightUntil=6,peakFrom=16,peakUntil=21;
const isPeak=(h=hour())=>h>=peakFrom&&h<peakUntil;
const powerAt=h=>h<nightUntil?.5:isPeak(h)?2:1;
// The manager's perk that makes it free at an hour: at night until 6 AM, or by
// day until 4 PM. The evening only comes with the last level.
const powerPerk=h=>isPeak(h)?'freePower':h<nightUntil||h>=peakUntil?'nightPower':'dayPower';
const powerFree=(b,h)=>hasSkill(b,'freePower')||hasSkill(b,powerPerk(h));
const powerNow=h=>powerFree(state,h)?0:powerAt(h);
// What is left of a bill, by the share of power that a day usually takes at
// night, by day and in the evening.
const powerParts=[.5,.4,.1];
const powerLeft=b=>1-[3,12,18].reduce((n,h,i)=>n+(powerFree(b,h)?powerParts[i]:0),0);
// The first eight cars charge for free. From 33 on, power costs its full price.
const powerScale=()=>Math.max(0,Math.min(1,(totalCars()-8)/25));
const plantCut=()=>(1-.15*level(36))*(ownedProject(10)?.7:1);
const powerRate=(h=hour())=>powerCut*price(1,false)*powerScale()*chargingDeal()*plantCut()*powerNow(h);
// The same over a whole day.
const dayRate=()=>powerCut*price(1,false)*powerScale()*chargingDeal()*plantCut()*powerLeft(state);

// When cars go and charge: whenever they need to, not in the evening, or, with
// Smart Charging, when it suits each car best.
const anytime=0,offPeak=1,smartPlan=2;
const chargingPlans=['Anytime','Avoid evenings','Smart'];
const chargePlan=()=>{const smart=level(10);return state.charging===smartPlan&&!smart?anytime:state.charging??(smart?smartPlan:anytime)};
// The charge a car goes to a station at. Holding out leaves enough to get there.
// Smart cars also try to make it from the evening to the night price.
function lowEnough(){
 const plan=chargePlan(),h=hour();
 return Math.min(state.reserve,!plan?1:isPeak(h)?.12:plan===smartPlan&&h>=peakUntil?.15:1);
}
// Where plugs are free, smart cars fill up early: at night, and around noon to
// last through the evening.
function topUpAt(){
 if(chargePlan()!==smartPlan)return 0;
 const h=hour();
 return h<nightUntil-1?.75:h>=11&&h<14?.5:0;
}
// Plugs and packs nobody uses or is on the way to.
function freePlugs(cars){
 const free=allPlugs();
 for(const c of cars)if(c.power==='heading'||c.power==='queue'||c.power==='charging'&&!usesPacks(c.station))free[c.station]--;
 return free;
}

// Add up what cars charge, then pay in whole dollars.
function meterPower(fx){
 let due=0,rate=powerRate(),saved=1-.5/powerAt(hour());
 const sun=solarShare(),bank=fx?.bank.size?fx.bank:null;
 return {
  tick(){rate=powerRate();saved=1-.5/powerAt(hour())},
  // Miles into a battery, in a district. The roofs and the banks pay their part.
  use(miles,z,d){
   let cost=miles*rate;
   if(!(cost>0))return;
   // Night prices from a battery bank, at any hour.
   if(saved&&bank?.has(z)){tally(d,bank.get(z)[0],powerBank,cost*saved);cost*=1-saved}
   if(sun&&fx?.room){for(const [i,n] of fx.solar)tally(d,i,solarRoof,cost*sun*n/fx.room);cost*=1-sun}
   due+=cost;
  },
  pay(d){
   if(!due)return 0;
   const cost=due;
   due=0;
   return payPower(d,cost);
  }
 };
}
function payPower(d,cost){
 const all=(state.accruedPower||0)+cost,paid=Math.floor(all+1e-9);
 state.accruedPower=all-paid;
 if(!paid)return 0;
 const ledger=d.ledger??=[0,0,0,0,0];
 ledger[0]+=paid;d.power=(d.power||0)+paid;d.expenses=(d.expenses||0)+paid;
 return paid;
}
// What power usually costs, in percent of fares: as measured over the last days,
// or from what played companies of every size paid.
const planCost=()=>[1.15,1,.8][chargePlan()];
const cityPower=()=>7*powerScale()*plantCut()*(level(10)?.8:1.1);
const expectedPower=()=>7*powerScale()*chargingDeal()*plantCut()*planCost()*addonPower()*powerLeft(state);
function usualPower(){
 const days=state.reports.slice(0,3).filter(d=>d.power!=null),secs=days.reduce((n,d)=>n+d.seconds,0),fares=days.reduce((n,d)=>n+d.fares,0);
 return secs>=300&&fares?100*days.reduce((n,d)=>n+d.power,0)/fares:expectedPower();
}
const runningShare=()=>overhead()+usualPower();

// The top of the Charging page.
function powerPrices(){
 const plan=chargePlan();
 return '<div class="specs">'+spec('power-now','','a mile now')+spec('power-today','','power today')+spec('',Number(usualFill().toFixed(1))+' s','to fill a battery')+'</div>'+
 '<div class="hours prices" role="img" aria-label="'+(powerLeft(state)<1?'Power is free for '+Array.from({length:24},(_,h)=>powerFree(state,h)).filter(Boolean).length+' hours a day':'Power is half price from midnight to 6 AM and double from 4 to 9 PM')+'">'+Array.from({length:24},(_,h)=>'<i class="p'+powerNow(h)*2+'" style="height:'+Math.max(5,50*powerNow(h))+'%"></i>').join('')+'</div><div class="hour-now"><span id="hour-now"></span></div>'+
 '<div class="switch plans" role="group" aria-label="When cars charge">'+chargingPlans.map((name,i)=>'<button data-action="charging-'+i+'" class="'+(i===plan?'chosen':'')+'" aria-pressed="'+(i===plan)+'">'+(i===smartPlan&&!level(10)?icon('lock-keyhole'):'')+name+'</button>').join('')+'</div>';
}
function updatePower(){
 const rate=powerRate();
 setText($('power-now'),rate?'$'+(rate<10?rate.toFixed(2):Math.round(rate)):'Free');
 setText($('power-today'),short(currentDay().power||0));
 markHour();
}
function choosePlan(i){
 if(i===smartPlan&&!level(10)){act('upgrades');pickUpgrade(10);return}
 if(!chargingPlans[i])return;
 state.charging=i;show('power');
}
