// City goals. Every city has three, and each brings a lasting reward there.
// Nothing runs out or starts over: rides add up from day to day, and a goal
// stays finished. A city keeps its own in state.goals, where `count` holds the
// rides so far and `done` lists what is finished, both by the goal's number.
const goalPlace=(c,...list)=>{const {byStop}=spots();return list.includes(byStop.get(c.pickup))||list.includes(byStop.get(c.drop))};
// From two hours before a game until the last fans are home. After midnight,
// it is still the night of the day before.
function goalGame(c,late=4){
 const {byStop,list}=spots(),day=weekday(),h=hour();
 return [c.pickup,c.drop].some(stop=>{
   const p=list[byStop.get(stop)];
   return !!p?.games&&[[day,h],[(day+6)%7,h+24]].some(([d,h])=>{const start=gameOn(p,d);return start!=null&&h>=start-2&&h<=start+late});
 });
}
const eveningStart=17,longRide=5;
const earlyRide=()=>hour()>=6&&hour()<9;
const coolRide=()=>hour()>=19||hour()<4;
const foggyRide=()=>skyAt()===skies.fog;
const smallHours=()=>hour()<5;
const wetRide=()=>[skies.rain,skies.drizzle].includes(skyAt());
// Seattle north of the ship canal and Lake Union, and rides that cross it.
const canalNorth=zone=>zone>=34&&zone<=60||zone>=105&&zone<=119;
const overCanal=c=>canalNorth(stops[c.pickup]?.zone)!==canalNorth(stops[c.drop]?.zone);
// Orchard Mesa, the Redlands and the canyons lie south of the Colorado River.
const southBank=zone=>zone>=31&&zone<=38||zone>=60&&zone<=69||zone>=83;
const overRiver=c=>southBank(stops[c.pickup]?.zone)!==southBank(stops[c.drop]?.zone);
// Weekdays when the offices close.
const officeRide=()=>!weekendDay(weekday())&&hour()>=16&&hour()<19;
const rushRide=()=>officeRide()||earlyRide()&&!weekendDay(weekday());
// Chicago's towers around the Loop: rides to work in the morning, home in the evening.
const downtown=zone=>zone<7;
const commuteRide=c=>{
 const from=downtown(stops[c.pickup]?.zone),to=downtown(stops[c.drop]?.zone);
 return from!==to&&(from?officeRide():earlyRide()&&!weekendDay(weekday()));
};
// Miami Beach, the port, the islands and Key Biscayne lie across the bay.
const offshore=zone=>zone>=12&&zone<=18||zone>=30&&zone<=33||zone>=58&&zone<=62||zone>=78&&zone<=81||zone>=88&&zone<=95;
const overBay=c=>offshore(stops[c.pickup]?.zone)!==offshore(stops[c.drop]?.zone);
// Austin's music plays until late, and its festivals fill a few places.
const lateRide=()=>hour()>=20||hour()<3;
const festivalRide=c=>{const {byStop,list}=spots();return [c.pickup,c.drop].some(stop=>{const p=list[byStop.get(stop)];return !!p&&!!festivalAt(p)})};
// Pueblo West lies across open country from the rest of Pueblo.
const puebloWest=zone=>zone>=51;
const overPrairie=c=>puebloWest(stops[c.pickup]?.zone)!==puebloWest(stops[c.drop]?.zone);
// People from colder places spend the winter in parts of Mesa.
const winterRide=c=>seasonOf(dayAt())===3&&[c.pickup,c.drop].some(stop=>city().snowbirds.includes(stops[stop]?.zone));
// Friday to Sunday in summer, to or from the East End of Long Island.
const getawayRide=c=>seasonOf(dayAt())===1&&weekday()>3&&[c.pickup,c.drop].some(stop=>city().getaways.includes(stops[stop]?.zone));
// The city at the other end of a ride across the border of a city.
const acrossFrom=(c,id)=>!c.intercity?null:city().id===id?crossingOf(c).to:city().id;
// Finished by districts open (zones), solar roofs, a day with few riders
// missed, or rides. `need` is how many rides each part takes, and `ride` tells
// which ones count. A fare is settled at the pickup and a ride counts at the
// end, so rides home from a game count a little longer. `places` are the ones
// to visit, and `cities` the ones to drive to. In played weeks, most goals take a city two to ten days.
// What keeps a goal from starting, and the upgrade that helps.
const airportLack=()=>!level(23)?['Needs Airport Permit',23]:city().airport&&!fleet.some(c=>rangeMiles(c)>=airportRange)?['Cars need '+airportRange+' mi of range',1]:null;
const cityGoals=[
 [{name:'Open 40 districts',icon:'map',zones:40,gain:'5% more riders',riders:1.05},
  {name:'Season tickets',text:'20 rides to or from each',icon:'ticket',need:[20,20,20,20],places:[6,4,5,9],ride:(c,i)=>goalPlace(c,[6,4,5,9][i]),
   gain:'Game rides pay 25% more',pay:[1.25,c=>goalGame(c)]},
  {name:'50 airport rides',icon:'route',need:[50],lack:()=>airportLack(),ride:c=>!!c.airport,gain:'Airport rides pay 15% more',pay:[1.15,c=>!!c.airport]}],
 [{name:'Open 35 districts',icon:'map',zones:35,gain:'5% more riders',riders:1.05},
  {name:'Shopping spree',text:'150 rides to or from Southlands and Town Center',icon:'shopping-bag',need:[150],places:[0,1],ride:c=>goalPlace(c,0,1),
   gain:'Both get 20% more visitors',crowd:[1.2,[0,1]]},
  // These count and pay from the other side of the border too.
  {name:'Good neighbors',text:'300 rides between Aurora and Denver',icon:'handshake',need:[300],shared:true,ride:c=>acrossFrom(c,1)===0,
   gain:'Those rides pay 15% more',pay:[1.15,c=>acrossFrom(c,1)===0]}],
 [{name:'Open all 22 districts',icon:'map',zones:22,gain:'10% more riders',riders:1.1},
  {name:'Game day',text:'15 rides to or from Folsom Field games',icon:'ticket',need:[15],places:[2],ride:c=>goalPlace(c,2)&&goalGame(c,6),
   gain:'Folsom rides pay 25% more',pay:[1.25,c=>goalPlace(c,2)]},
  {name:'Sunny city',text:'Solar roofs on three depots',icon:'sun',roofs:3,gain:'Charging costs 25% less',charging:.75}],
 [{name:'Open 20 districts',icon:'map',zones:20,gain:'5% more riders',riders:1.05},
  {name:'Sightseeing',text:'30 rides to or from each',icon:'mountain',need:[30,30,30],places:[1,0,3],ride:(c,i)=>goalPlace(c,[1,0,3][i]),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,1,3]]},
  {name:'Long roads',text:'300 rides over 5 miles',icon:'route',need:[300],ride:c=>c.miles>longRide,gain:'Long rides pay 10% more',pay:[1.1,(c,miles)=>miles>longRide]}],
 [{name:'Open 25 districts',icon:'map',zones:25,gain:'5% more riders',riders:1.05},
  {name:'Old Town nights',text:'40 rides from Old Town Square after 5\u00a0PM',icon:'moon',need:[40],places:[0],ride:c=>spots().byStop.get(c.pickup)===0&&hour()>=eveningStart,
   gain:'Evening rides pay 10% more',pay:[1.1,()=>hour()>=eveningStart]},
  {name:'Nobody left behind',text:'One full day with under 5% of riders missed',icon:'users-round',missed:50,gain:'Riders wait longer before you miss them',wait:1.5}],
 [{name:'Open 25 districts',icon:'map',zones:25,gain:'5% more riders',riders:1.05},
  {name:'Encore',text:'30 rides to or from Red Rocks shows',icon:'ticket',need:[30],places:[1],ride:c=>goalPlace(c,1)&&goalGame(c,6),
   gain:'Red Rocks rides pay 25% more',pay:[1.25,c=>goalPlace(c,1)]},
  {name:'Dinner rush',text:'75 rides to or from Casa Bonita',icon:'landmark',need:[75],places:[3],ride:c=>goalPlace(c,3),
   gain:'Casa Bonita gets 25% more visitors',crowd:[1.25,[3]]}],
 [{name:'Open 25 districts',icon:'map',zones:25,gain:'5% more riders',riders:1.05},
  {name:'Night on the town',text:'20 rides to or from each after 5\u00a0PM',icon:'moon',need:[20,20,20],places:[0,1,2],ride:(c,i)=>goalPlace(c,i)&&hour()>=eveningStart,
   gain:'All three get 20% more visitors',crowd:[1.2,[0,1,2]]},
  {name:'Two neighbors',text:'100 rides to or from each',icon:'handshake',need:[100,100],cities:[0,5],shared:true,ride:(c,i)=>acrossFrom(c,6)===[0,5][i],
   gain:'Those rides pay 15% more',pay:[1.15,c=>[0,5].includes(acrossFrom(c,6))]}],
 [{name:'Open 30 districts',icon:'map',zones:30,gain:'5% more riders',riders:1.05},
  {name:'Wings and waves',text:'50 rides to or from each',icon:'waves',need:[50,50],places:[0,1],ride:(c,i)=>goalPlace(c,i),
   gain:'Both get 25% more visitors',crowd:[1.25,[0,1]]},
  {name:'Early birds',text:'400 rides from 6 to 9\u00a0AM',icon:'sun',need:[400],ride:()=>earlyRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>earlyRide()]}],
 [{name:'Open 20 districts',icon:'map',zones:20,gain:'5% more riders',riders:1.05},
  {name:'Capitol to campus',text:'40 rides to or from each',icon:'landmark',need:[40,40],places:[0,1],ride:(c,i)=>goalPlace(c,i),
   gain:'Both get 20% more visitors',crowd:[1.2,[0,1]]},
  {name:'Home crowd',text:'60 rides to or from games',icon:'ticket',need:[60],places:[1,2],ride:c=>goalGame(c,6),
   gain:'Game rides pay 25% more',pay:[1.25,c=>goalGame(c)]}],
 [{name:'Open 30 districts',icon:'map',zones:30,gain:'5% more riders',riders:1.05},
  {name:'Family day out',text:'40 rides to or from each',icon:'trophy',need:[40,40,40],places:[0,1,3],ride:(c,i)=>goalPlace(c,[0,1,3][i]),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,1,3]]},
  {name:'Weekend town',text:'1,000 rides on Saturdays and Sundays',icon:'sun',need:[1000],ride:()=>weekendDay(weekday()),
   gain:'Weekend rides pay 10% more',pay:[1.1,()=>weekendDay(weekday())]}],
 [{name:'Open 40 districts',icon:'map',zones:40,gain:'5% more riders',riders:1.05},
  {name:'Grand tour',text:'75 rides to or from each',icon:'trophy',need:[75,75,75,75,75],places:[0,1,2,3,4],ride:(c,i)=>goalPlace(c,i),
   gain:'All five get 15% more visitors',crowd:[1.15,[0,1,2,3,4]]},
  {name:'Office crowd',text:'400 weekday rides from 4 to 7\u00a0PM',icon:'users-round',need:[400],ride:()=>officeRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>officeRide()]}],
 [{name:'Open 40 districts',icon:'map',zones:40,gain:'5% more riders',riders:1.05},
  {name:'Street fair',text:'20 rides to or from Main Street on Friday evenings',icon:'ticket',need:[20],places:[2],ride:c=>goalPlace(c,2)&&weekday()===4&&hour()>=eveningStart,
   gain:'Main Street gets 25% more visitors',crowd:[1.25,[2]]},
  {name:'In the middle',text:'30 rides to or from each',icon:'handshake',need:[30,30,30],cities:[2,7,9],shared:true,ride:(c,i)=>acrossFrom(c,11)===[2,7,9][i],
   gain:'Those rides pay 15% more',pay:[1.15,c=>[2,7,9].includes(acrossFrom(c,11))]}],
 [{name:'Open 45 districts',icon:'map',zones:45,gain:'5% more riders',riders:1.05},
  {name:'Frequent flyers',text:'400 rides to or from the airport',icon:'plane',need:[400],places:[0],ride:c=>goalPlace(c,0),
   gain:'The airport gets 25% more visitors',crowd:[1.25,[0]]},
  {name:'After sunset',text:'3,000 rides from 7\u00a0PM to 4\u00a0AM',icon:'moon',need:[3000],ride:()=>coolRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>coolRide()]}],
 [{name:'Open 45 districts',icon:'map',zones:45,gain:'5% more riders',riders:1.05},
  {name:'Postcards',text:'75 rides to or from each',icon:'camera',need:[75,75,75],places:[0,4,5],ride:(c,i)=>goalPlace(c,[0,4,5][i]),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,4,5]]},
  {name:'Into the fog',text:'2,000 rides in the fog',icon:'cloud-fog',need:[2000],ride:()=>foggyRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>foggyRide()]}],
 [{name:'Open 45 districts',icon:'map',zones:45,gain:'5% more riders',riders:1.05},
  {name:'Showtime',text:'75 rides to or from each',icon:'ticket',need:[75,75,75],places:[1,7,8],ride:(c,i)=>goalPlace(c,[1,7,8][i]),
   gain:'Show and game rides pay 25% more',pay:[1.25,c=>goalGame(c)]},
  {name:'Wide awake',text:'2,500 rides from midnight to 5\u00a0AM',icon:'moon',need:[2500],ride:()=>smallHours(),gain:'Those rides pay 15% more',pay:[1.15,()=>smallHours()]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Over the canal',text:'2,000 rides across the ship canal',icon:'ship',need:[2000],ride:c=>overCanal(c),gain:'Those rides pay 15% more',pay:[1.15,c=>overCanal(c)]},
  {name:'Rain or shine',text:'3,000 rides in rain or drizzle',icon:'cloud-rain',need:[3000],ride:()=>wetRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>wetRide()]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Beach weekend',text:'75 weekend rides to or from each',icon:'waves',need:[75,75],places:[2,3],ride:(c,i)=>goalPlace(c,[2,3][i])&&weekendDay(weekday()),
   gain:'Both get 25% more visitors',crowd:[1.25,[2,3]]},
  {name:'Rush hour',text:'3,000 weekday rides from 6 to 9\u00a0AM or 4 to 7\u00a0PM',icon:'users-round',need:[3000],ride:()=>rushRide(),gain:'Those rides pay 15% more',pay:[1.15,()=>rushRide()]}],
 [{name:'Open 45 districts',icon:'map',zones:45,gain:'5% more riders',riders:1.05},
  {name:'Canyons and vineyards',text:'75 rides to or from each',icon:'mountain',need:[75,75],places:[1,10],ride:(c,i)=>goalPlace(c,[1,10][i]),
   gain:'Both get 25% more visitors',crowd:[1.25,[1,10]]},
  {name:'Over the river',text:'2,000 rides across the Colorado River',icon:'waves',need:[2000],ride:c=>overRiver(c),gain:'Those rides pay 15% more',pay:[1.15,c=>overRiver(c)]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Both sides of town',text:'50 rides to or from games at each',icon:'ticket',need:[50,50],places:[4,9],ride:(c,i)=>goalPlace(c,[4,9][i])&&goalGame(c,6),
   gain:'Game rides pay 25% more',pay:[1.25,c=>goalGame(c)]},
  {name:'Loop commuters',text:'2,000 weekday rides downtown from 6 to 9\u00a0AM or out of it from 4 to 7\u00a0PM',icon:'building-2',need:[2000],ride:c=>commuteRide(c),
   gain:'Those rides pay 15% more',pay:[1.15,c=>commuteRide(c)]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Fly and cruise',text:'150 rides to or from each',icon:'ship',need:[150,150],places:[0,3],ride:(c,i)=>goalPlace(c,[0,3][i]),
   gain:'Both get 25% more visitors',crowd:[1.25,[0,3]]},
  {name:'Over the bay',text:'2,000 rides between the mainland and the beaches or islands',icon:'waves',need:[2000],ride:c=>overBay(c),gain:'Those rides pay 15% more',pay:[1.15,c=>overBay(c)]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Live music',text:'75 rides to or from each between 8\u00a0PM and 3\u00a0AM',icon:'music',need:[75,75],places:[4,8],ride:(c,i)=>goalPlace(c,[4,8][i])&&lateRide(),
   gain:'Both get 25% more visitors',crowd:[1.25,[4,8]]},
  {name:'Festival season',text:'150 rides to or from a festival',icon:'ticket',need:[150],ride:c=>festivalRide(c),gain:'Those rides pay 50% more',pay:[1.5,c=>festivalRide(c)]}],
 [{name:'Open 40 districts',icon:'map',zones:40,gain:'5% more riders',riders:1.05},
  {name:'Steel City',text:'30 rides to or from each',icon:'factory',need:[30,30,30,30],places:[1,2,3,5],ride:(c,i)=>goalPlace(c,[1,2,3,5][i]),
   gain:'All four get 20% more visitors',crowd:[1.2,[1,2,3,5]]},
  {name:'Out to Pueblo West',text:'200 rides between Pueblo and Pueblo West',icon:'route',need:[200],ride:c=>overPrairie(c),gain:'Those rides pay 15% more',pay:[1.15,c=>overPrairie(c)]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Capital sights',text:'75 rides to or from each',icon:'landmark',need:[75,75,75],places:[0,1,3],ride:(c,i)=>goalPlace(c,[0,1,3][i]),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,1,3]]},
  {name:'Days off',text:'1,500 rides on public holidays',icon:'sun',need:[1500],ride:()=>dayOff(),gain:'Those rides pay 50% more',pay:[1.5,()=>dayOff()]}],
 [{name:'Open 35 districts',icon:'map',zones:35,gain:'5% more riders',riders:1.05},
  {name:'Mesa sights',text:'40 rides to or from each',icon:'landmark',need:[40,40,40],places:[0,1,2],ride:(c,i)=>goalPlace(c,i),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,1,2]]},
  {name:'Winter visitors',text:'1,000 winter rides to or from districts that are busiest in winter',icon:'snowflake',need:[1000],ride:c=>winterRide(c),gain:'Those rides pay 30% more',pay:[1.3,c=>winterRide(c)]}],
 [{name:'Open 50 districts',icon:'map',zones:50,gain:'5% more riders',riders:1.05},
  {name:'Island sights',text:'50 rides to or from each',icon:'landmark',need:[50,50,50],places:[0,2,3],ride:(c,i)=>goalPlace(c,[0,2,3][i]),
   gain:'All three get 20% more visitors',crowd:[1.2,[0,2,3]]},
  {name:'Summer weekends',text:'1,000 rides to or from the East End, Friday to Sunday in summer',icon:'sun',need:[1000],ride:c=>getawayRide(c),gain:'Those rides pay 40% more',pay:[1.4,c=>getawayRide(c)]}]
];
const noGoals=()=>({count:{},done:[]});
const goalsOf=b=>b.goals??=noGoals();
const goalDone=(id,k)=>!!branchOf(id)?.goals?.done.includes(k);
const cityDone=id=>branchOf(id)?.goals?.done.length===cityGoals[id].length;
const ownedCities=()=>[[city(),state],...otherCities()];

// What the finished goals of a city bring, as something to multiply by.
function goalGain(b,id,kind){
 let gain=1;
 for(const k of b.goals?.done||[])gain*=cityGoals[id][k][kind]||1;
 return gain;
}
const goalRiders=(b,id)=>goalGain(b,id,'riders')*staffRiders(b);
// Stations and power, with a manager who knows about energy.
const chargingFor=(b,id)=>goalGain(b,id,'charging')*staffPrice(b,energy);
const chargingDeal=()=>chargingFor(state,city().id);
// Riders wait half a minute, or longer after a goal in Fort Collins. That
// limits how long a district's queue can grow.
const riderPatience=()=>goalGain(state,city().id,'wait')*(hasSkill(state,'patient')?2:1);
const queueLimit=rate=>Math.ceil(rate/2*riderPatience());
function visitorGain(place){
 let gain=staffVisitors(state);
 for(const k of state.goals?.done||[]){const crowd=cityGoals[city().id][k].crowd;if(crowd?.[1].includes(place))gain*=crowd[0]}
 return gain;
}
function goalPay(c,miles){
 let gain=staffFares(state)*staffRidePay(c,miles);
 const add=(id,done,shared)=>{for(const k of done){const g=cityGoals[id][k];if(g.pay&&(!shared||g.shared)&&g.pay[1](c,miles))gain*=g.pay[0]}};
 add(city().id,state.goals?.done||[]);
 if(c.intercity){const {to}=crossingOf(c);add(to,state.others?.[to]?.goals?.done||[],true)}
 return gain;
}

// Goals finished since the last message, as [city, goal].
let won=[];
function finishGoal(id,k){
 const {done}=goalsOf(branchOf(id));
 if(done.includes(k))return;
 done.push(k);done.sort();won.push([id,k]);adRates={};
}
function addRides(id,k,i,n){
 const {need}=cityGoals[id][k],count=goalsOf(branchOf(id)).count[k]??=need.map(()=>0);
 count[i]=Math.min(need[i],count[i]+n);
 increase(((currentDay().goals??={})[id]??={})[k]??={},i,n);
 if(count.every((have,i)=>have>=need[i]))finishGoal(id,k);
}
// A ride has ended.
function countGoals(c,riders){
 const add=(id,shared)=>cityGoals[id].forEach((g,k)=>{
   if(!g.need||shared&&!g.shared||goalDone(id,k))return;
   g.need.forEach((_,i)=>{if(g.ride(c,i))addRides(id,k,i,riders)});
 });
 add(city().id);
 if(c.intercity){const {to}=crossingOf(c);if(state.others?.[to])add(to,true)}
}
// The share of riders missed, in tenths of a percent. A day's report ends at
// 9 AM, and only a day spent here from start to end counts.
const missedShare=d=>{const missed=d.missed||0,all=missed+(d.accepted||0);return all?1000*missed/all:null};
function dayOver(d){
 const id=city().id,share=missedShare(d);
 if(share==null||d.seconds<359)return;
 if(share<100)state.calm=(state.calm||0)+1;
 cityGoals[id].forEach((g,k)=>{
   if(!g.missed||goalDone(id,k))return;
   const best=goalsOf(state).count[k]??=[1000];
   best[0]=Math.min(best[0],Math.round(share));
   if(share<g.missed)finishGoal(id,k);
 });
}
const solarRoofs=b=>(b.depots||[]).filter(s=>hasAddon(s,solarRoof)).length;
const goalMet=(g,b)=>g.zones?b.zones.length>=g.zones:g.roofs?solarRoofs(b)>=g.roofs:false;
const goalsDue=(c,b)=>cityGoals[c.id].flatMap((g,k)=>!goalDone(c.id,k)&&goalMet(g,b)?[k]:[]);
// Managers open districts too, so look at every city.
function checkGoals(){
 if(!ready)return;
 const due=ownedCities().flatMap(([c,b])=>goalsDue(c,b).map(k=>[c.id,k]));
 if(due.length)improveCities(()=>due.forEach(d=>finishGoal(...d)));
 if(!won.length)return;
 const news=won,ids=[...new Set(news.map(([id])=>id))];won=[];
 if(news.length===1){const [[id,k]]=news,g=cityGoals[id][k];announce({badge:'<span class="symbol">'+icon(g.icon)+'</span>',title:g.name,text:g.gain,action:'goals-'+id})}
 else announce({badge:goldBadge(),title:news.length+' city goals finished',text:ids.map(id=>cityList[id].name).join(', '),action:ids.length>1?'company':'goals-'+ids[0]});
 for(const id of ids)if(cityDone(id))announce({badge:goldBadge(),title:cityList[id].name+' complete',text:'Gold badge and city paint for your cars',action:'goals-'+id});
 cityButton();trafficDirty=true;
 // Bars turn into check marks, and a finished city changes its cars' paint.
 if(sheet.open&&!pressing&&(['stats','goals','company'].includes(menu)||menu==='buy'&&cityDone(city().id)))show(menu,zoneId);
}

// Cars wear the city's own colors once it is complete: main, light, dark and
// a second color for the roof and the sills.
const cityPaints=[
 ['#d9703c','#f0b999','#994820','#24406e'],['#7a6aa8','#c4bade','#4f4279','#5aa39a'],['#cdb06e','#ecdcb0','#957a3c','#1d2125'],
 ['#5578ab','#b3c6e0','#375380','#e0e5ea'],['#3f7d5c','#a3cbb4','#28543d','#d9b95a'],['#c98a9c','#ebcdd5','#955a6b','#5f2b3c'],
 ['#a3423d','#dba39d','#702a27','#e6dcc3'],['#4f979c','#b4d6d6','#2f6569','#e0a05c'],
 ['#77899c','#d9e1e5','#455667','#af633d'],['#80864c','#c9cda3','#54592f','#e3c98c'],['#8a5a4a','#e0cbbb','#5b3a31','#8fb0b8'],['#7d4a63','#d6b9c6','#532f42','#d3b48a'],
 ['#7f9460','#ccd6b4','#55663f','#c9724a'],['#a9503d','#e2c4b6','#74352a','#8ba5b2'],['#454f7c','#b3bad6','#2a3154','#d2ae62'],
 ['#2f6b5c','#a9cbbf','#1c463c','#8fa9b8'],['#c4705a','#ecc6b4','#87432f','#3d6a86'],['#d39a6a','#f1d6b8','#96623a','#7a3f34'],
 ['#6a93b5','#d5e3ec','#3f6482','#a8483f'],['#86c0b0','#d8ebe3','#4f8174','#d98a7f'],['#c98d68','#f0ddcb','#8a5a3f','#8b86b5'],
 ['#59636b','#c3cbd0','#3a4248','#b5553d'],['#bcb3a0','#e4ddcc','#857c69','#8a3c42'],['#a86f86','#e2c8d0','#734659','#6f8a5e'],['#5b86a0','#dccfae','#3a5a70','#b8674f']
];
const carPaint=(t,id=city().id)=>cityDone(id)?cityPaints[id]:paints[t];
const paintedArt={};
const carArt=(t,id=city().id)=>cityDone(id)?paintedArt[id+'-'+t]??=carImage(t,cityPaints[id]):vehicles[t];

// Pages. The small card sits on the city's page and leads to the full one.
const goldBadge=()=>'<svg class="gold-badge" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13 3.500 22.500 8 21l3 3 1-6 1 6 3-3 4.500 1.500L18 13z" fill="#c98f00"/><circle cx="12" cy="9.500" r="9.300" fill="#c98f00"/><circle cx="12" cy="9.500" r="7.600" fill="#ffd34d"/><path d="'+starPath(12,9.7,5.2)+'" fill="#7d5600"/></svg>';
const goalMarks=(id,n=branchOf(id)?.goals?.done.length||0)=>cityDone(id)?goldBadge():'<span class="goal-marks" role="img" aria-label="'+n+' of 3 goals finished">'+
 cityGoals[id].map((_,k)=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(k<n?' class="won"':'')+'><path d="'+starPath(12,12.6,11)+'"/></svg>').join('')+'</span>';
// Each part of a goal as [so far, needed].
function goalParts(id,k){
 const g=cityGoals[id][k],b=branchOf(id),need=g.zones?[g.zones]:g.roofs?[g.roofs]:g.need||[1];
 if(goalDone(id,k))return need.map(n=>[n,n]);
 if(g.zones)return [[b?.zones.length||0,g.zones]];
 if(g.roofs)return [[b?solarRoofs(b):0,g.roofs]];
 const count=b?.goals?.count[k];
 // The closer the best day came, the fuller the bar.
 if(g.missed)return [[count?Math.min(.99,g.missed/Math.max(1,count[0])):0,1]];
 return need.map((n,i)=>[count?.[i]||0,n]);
}
const goalCount=part=>part.map(n=>n.toLocaleString()).join(' / ');
function goalText(id,k){
 const g=cityGoals[id][k],parts=goalParts(id,k);
 if(goalDone(id,k))return 'Done';
 if(g.missed){const best=branchOf(id)?.goals?.count[k];return best?'Best day '+best[0]/10+'%':'No full day yet'}
 return goalCount([parts.reduce((n,[have])=>n+Math.min(have,1e6),0),parts.reduce((n,[,need])=>n+need,0)]);
}
const goalShare=([have,need])=>(100*Math.min(1,have/need)).toFixed(1)+'%';
const goalBars=(id,k)=>'<span class="goal-bars">'+goalParts(id,k).map((part,i)=>'<span class="track"><span data-bar="'+[id,k,i].join('-')+'" style="width:'+goalShare(part)+'"></span></span>').join('')+'</span>';
const goalLine=(id,k)=>'<span class="goal-line'+(goalDone(id,k)?' done':'')+'"><b>'+cityGoals[id][k].name+'</b><i data-goal="'+id+'-'+k+'">'+goalText(id,k)+'</i></span>';
const goalLack=(id,k)=>goalDone(id,k)?null:cityGoals[id][k].lack?.();
const goalCard=id=>button('goals-'+id,'<span class="goal-head"><strong>City goals</strong>'+goalMarks(id)+icon('chevron-right')+'</span>'+
 cityGoals[id].map((_,k)=>{const lack=goalLack(id,k);return goalLine(id,k)+goalBars(id,k)+(lack?'<small>'+lack[0]+'</small>':'')}).join(''),'op-card goal-card');
function goalsPanel(id){
 const here=id===city().id;
 return cityGoals[id].map((g,k)=>{
   const lack=goalLack(id,k),parts=goalParts(id,k),places=(g.places||g.cities||[]).map((p,i)=>{
     const name=g.places?cityList[id].places[p].name:cityList[p].name,part=g.need.length>1?parts[i]:null;
     const inner='<span class="detail"><b>'+name+'</b></span>'+(part?'<i data-part="'+[id,k,i].join('-')+'">'+goalCount(part)+'</i>':'')+(here&&g.places?icon('chevron-right'):'');
     return here&&g.places?button('place-'+p,inner,'goal-place'):'<div class="goal-place">'+inner+'</div>';
   }).join('');
   return '<section class="op-card goal-page'+(goalDone(id,k)?' done':'')+'"><div class="goal-top"><span class="symbol">'+icon(g.icon)+'</span><div class="detail">'+goalLine(id,k)+(g.text?'<small>'+g.text+'</small>':'')+'</div></div>'+
    goalBars(id,k)+(lack?button('pick-'+lack[1],lack[0]+icon('arrow-right'),'plain need goal-lack'):'')+places+'<p class="goal-gain">'+icon(goalDone(id,k)?'circle-check':'trophy')+g.gain+'</p></section>';
 }).join('')+'<div class="entry goal-prize">'+miniCar(1,cityPaints[id])+'<div class="detail">'+(cityDone(id)?'City complete':'Finish all three')+'<small>Gold badge and city paint</small></div>'+goldBadge()+'</div>';
}
function updateGoals(){
 if(!sheet.open)return;
 sheet.querySelectorAll('[data-goal]').forEach(el=>setText(el,goalText(...el.dataset.goal.split('-').map(Number))));
 sheet.querySelectorAll('[data-bar]').forEach(el=>{const [id,k,i]=el.dataset.bar.split('-').map(Number);el.style.width=goalShare(goalParts(id,k)[i])});
 sheet.querySelectorAll('[data-part]').forEach(el=>{const [id,k,i]=el.dataset.part.split('-').map(Number);setText(el,goalCount(goalParts(id,k)[i]))});
}
const soundGoals=(b,id)=>{
 const g=b.goals,list=cityGoals[id];
 return g===undefined||!!g&&!!g.count&&typeof g.count==='object'&&Array.isArray(g.done)&&g.done.every(k=>whole(k)&&k<list.length)&&new Set(g.done).size===g.done.length&&
  Object.entries(g.count).every(([k,n])=>list[k]&&Array.isArray(n)&&n.length===(list[k].need?.length||1)&&n.every(whole));
};
