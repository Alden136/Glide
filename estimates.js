// How soon an upgrade earns back its price. Recent trips stand in for the next
// ones and are priced through a whole day, so rush hour and night both count.
const sampleSize=40;
// While this is on, every day is the average of a week, weather is spread over
// the year and speeds are kept for the hour being worked out.
let wholeDay=false,daySpeeds=null;
function sampleTrips(){
 const trips=fleet.filter(c=>!c.waiting&&!c.power&&!c.airport&&c.intercity!==2);
 const n=Math.min(sampleSize,trips.length);
 return Array.from({length:n},(_,i)=>trips[Math.floor(i*trips.length/n)]);
}
function hourlyDemand(){
 const now=state.clock;
 wholeDay=true;
 try{return Array.from({length:24},(_,h)=>{state.clock=now+15*h;const rates=[];for(const z of state.zones)rates[z]=demand(z);return rates})}
 finally{state.clock=now;wholeDay=false}
}
// Income a minute over a day. Either the cars or the riders run out first.
function dayIncome(trips,demands){
 const now=state.clock,booked=level(16)?6*state.zones.length:0,repeat=1/(1-.1*level(25));
 const fill=usualFill(),power=dayRate()*planCost()*addonPower();
 let fares=0,room=0,rides=0;
 wholeDay=true;
 try{
   for(let h=0;h<24;h++){
     state.clock=now+15*h;daySpeeds=[];
     const rates=demands[h];
     let supply=0,value=0,riders=0;
     for(const z of state.zones)riders+=rates[z];
     for(const c of trips){
       const z=stops[c.pickup].zone,other=stops[c.drop].zone,extra=c.pool?.extra||0,second=c.pool?.zone??z;
       const time=(c.parts?journeyPeriod(c,level(20)):tripPeriod(c))+
         fill*Math.max(0,energyMiles(c,0,c.emptyMiles+c.miles)/rangeMiles(c)-curbCharge(c))+.5*(1-.3*level(21));
       const used=power*energyMiles(c,0,c.emptyMiles+c.miles)/(1-overhead()/100);
       const paid=-used+passengerFare(c,c.miles,rates[z]>=20,!!c.intercity||z!==other,z)+
         (extra?extra*passengerFare({model:c.model,drop:c.drop},c.miles*(1-c.pool.fraction),rates[second]>=20,second!==other,second):0);
       supply+=(1+extra)/time;value+=paid/time;
     }
     const scale=60*fleet.length/trips.length,most=supply*scale,served=Math.min(most,riders*repeat);
     fares+=value/supply*served;rides+=served;
     // Contracts start at 8 AM and last through the morning.
     if(hour()>=8&&hour()<12)room+=most-served;
   }
 }finally{state.clock=now;wholeDay=false;daySpeeds=null}
 // Four of these hours make a minute. Bookings fill free cars before they
 // take the place of other riders, and pay their premium either way.
 if(booked&&rides)fares+=fares/rides*4*((contractPay-1)*booked+Math.min(booked,room/4));
 return fares/24*(1-overhead()/100)+dailyPay()/6;
}
// What the next level changes about the trips themselves.
function tripsWith(id,trips){
 if(id===15)return trips.map(c=>c.pool||c.intercity||c.call>1||c.miles<.4?c:{...c,pool:{extra:.9,fraction:.5,zone:stops[c.pickup].zone}});
 if(id===30)return trips.map(c=>c.returning?c:{...c,emptyMiles:c.emptyMiles*(1-.18/(1-.2*level(30)))});
 if(id===33)return highwayTrips(trips);
 return trips;
}
// Plan the same trips with motorways open, on a street plan kept to one side.
let motorways=null;
function highwayTrips(trips){
 const own=[links,trees,markets,hops,streetKey],key=city().id+'|'+state.zones.join();
 state.levels[33]++;
 try{
   if(motorways?.key===key)[links,trees,markets,hops,streetKey]=motorways.plan;
   else{planStreets();motorways={key,plan:[links,trees,markets,hops,streetKey]}}
   let used=0;
   const faster=trips.map(c=>{
     const ids=c.parts&&!c.intercity&&roadPath(c.pickup,c.drop);
     if(!ids||!ids.some(i=>streets[i].kind))return c;
     const copy={...c};used++;measureJourney(copy,ids);return copy;
   });
   return used>=Math.max(3,.05*trips.length)?faster:trips; // a rare detour tells little
 }finally{state.levels[33]--;[links,trees,markets,hops,streetKey]=own}
}
// Minutes to pay back, or null when it cannot be told or would never happen.
const unknown=[12,18,19,23,24,28,34,39,43,44,45,46,47,48];
function payback(id,base=dayBase()){
 if(!base||unknown.includes(id)||(id===27&&!city().event)||(id===30&&state.zones.length<2))return null;
 const trips=tripsWith(id,base.trips);
 let gain;
 const plan=state.charging;
 state.levels[id]++;if(id===10)delete state.charging;
 try{gain=dayIncome(trips,[26,27,29,41,49,51].includes(id)?hourlyDemand():base.demands)-base.income+awayIncome(base.away)-base.awayIncome}finally{state.levels[id]--;if(id===10&&plan!=null)state.charging=plan}
 return gain>.01?Math.ceil(techPrice(id)/gain):null;
}
function dayBase(){
 const trips=sampleTrips();
 if(!trips.length)return null;
 const demands=hourlyDemand();
 const away=otherCities().map(([c,b])=>({size:Object.values(citySize(b,c)),rate:b.dividend||0}));
 for(const a of away)a.income=cityOutlook(...a.size).income;
 return {trips,demands,income:dayIncome(trips,demands),away,awayIncome:awayIncome(away)};
}
// The other cities earn more too.
const awayIncome=list=>list.reduce((n,a)=>n+cityPay({dividend:changedRate(a.rate,a.income,cityOutlook(...a.size).income)}),0);
function estimate(id){
 if(id===28&&state.zones.length===districts.length)return 'All districts open';
 if(id===28)return 'Saves '+money(zonePrice()-zonePrice(level(28)+1))+' on the next district';
 if([23,27,45].includes(id)&&!city()[id===27?'event':'airport'])return 'Applies in '+cityList.filter(c=>c[id===27?'event':'airport']).map(c=>c.name).join(' and ');
 if(id===44&&!crossings.length)return 'Applies in '+cityList.filter(c=>c.crossings?.length).map(c=>c.name).join(', ');
 if(id===23||id===45)return 'About '+money(price(25.8,false)*(1+.1*(level(45)+(id===45))))+' a ride out';
 if(id===39)return 'Saves '+money(carPrice(models.findLastIndex((_,t)=>modelOpen(t)))*.05/(1-.05*level(39)))+' on the next car';
 if(id===40&&totalCities()===1)return 'Needs a second city';
 if(id===30&&state.zones.length<2)return 'Needs two districts';
 if(id===34)return 'Up to six cars at once';
 if([10,36].includes(id)&&!powerScale())return 'Applies from 9 cars';
 const base=dayBase(),minutes=payback(id,base);
 if(minutes)return paysBack(minutes);
 if(!base||unknown.includes(id))return '';
 return id===31?'Trips of 3 miles or more':id===33?'No highway on your routes yet':id===13?'Needs a busy district':
   id===52?'Applies to rides at major places':[25,26,27,29,41,49,51].includes(id)?'Helps once you have spare cars':'Helps when every car is busy';
}
const paysBack=min=>'Pays back in '+(min<600?fmt(min)+' min':min<2880?Math.round(min/60)+' hours':fmt(Math.round(min/1440))+' days');
function quickest(){
 const base=dayBase();
 return upgrades.map((_,i)=>[i,cost(i)<Infinity?payback(i,base):null]).filter(([,m])=>m).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).slice(0,6);
}
