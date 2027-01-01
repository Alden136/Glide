// City managers. A city you are not in pays a flat rate. A manager keeps a
// share of it and spends that on districts, cars, depots and plugs there, at
// the prices you would pay, so the city grows and pays more. It works from the
// tables in cities/, without the city's map, so it goes on while you are away.
const managerGoals=['Balanced','Districts','Cars','Riders'],managerShares=[.25,.5,.75,1];
const hirePrice=id=>2*cityList[id].basePrice;
const branchOf=id=>+id===city().id?state:state.others?.[id];
const freshLog=()=>({zones:[],cars:0,depots:0,plugs:0,upgrades:0,spent:0});
const siteName=(c,z)=>c.sites[z][0];

// What a city earns a minute by its size, fitted to played cities of 3 to 60
// districts. Trips grow longer with the city. Rides follow the cars while
// there are riders enough, and level off as those run out. The next five are what
// upgrades and managers do to fares, charging costs, pace, repairs and power, and
// the last is how much of the city the plans for members reach.
// No rounding here, or a city would be worth more or less by where you are.
//
// Some riders want one kind of car and pay it far more, as in jobs.js. `jobPart`
// is the share of all rides they come to in practice. A Next-Gen seldom stops to
// charge, so it makes more trips than its speed alone would give.
const jobPart=[.1,.05,.05],moreTrips=[1,1,1,1,1,1.3];
const cityTrip=zones=>Math.min(4,1.2*zones**.24);
// Rides a minute, when cars could make so many and riders ask for so many.
const meet=(able,most)=>able/(1+(able/most)**3)**(1/3);
function cityOutlook(zones,demand,counts,fares=1,charging=1,pace=1,repairs=1,power=1,plans={rush:0,night:0,places:0}){
 const miles=cityTrip(zones),still=2-.25*level(20)-.5*(1-repairs),period=still+(typicalPeriod(miles)-still)/pace;
 let able=0,value=0,running=0;
 const trips=counts.map((n,t)=>.87*n*models[t][5]*moreTrips[t]*60/period);
 counts.forEach((n,t)=>{able+=trips[t];value+=trips[t]*models[t][4];running+=n*models[t][7]});
 const most=1.1*demand*cityAppeal()*(1+.08*level(49)*plans.rush)*(1+.1*level(51)*plans.night),rides=meet(able,most);
 const extra=jobs.reduce((sum,[,t,pay],j)=>sum+(trips[t]?meet(trips[t],most*jobPart[j])*(pay-1)*models[t][4]:0),0);
 const fare=1.44*rawPrice(miles,false)/network()*network(zones)*fares*(1+.1*level(52)*plans.places)*(value/able+(rides&&extra/rides));
 return {able,most,fare,income:.8*(rides*fare*(1-(overhead(charging,repairs)+charging*power*cityPower())/100)+passes()*zones/6)-running};
}
// What perks that work ride by ride come to in all, from played cities.
function perkEffect(b){
 const has=key=>hasSkill(b,key);
 return {riders:has('patient')?1.05:1,
  fares:(has('evening')?1.07:1)*(has('longPay')?1.05:1)*(has('nightPower')?1.05:1)*(has('dayPower')?1.04:1),
  pace:(has('fullSpeed')?1.12:1)*(has('fastPlugs')?1.05:1)*(has('longRange')?1.03:1)*(has('morePlugs')?1.02:1)};
}
const savedModel=t=>(t?.idle?t.idle[1]:t?.car?t.car[2]:t?.model)||0;
function countModels(b){
 const counts=models.map(()=>0);
 for(let i=0;i<b.cars;i++)counts[savedModel(b.trips?.[i])]++;
 return counts;
}
// The riders of a district, and their fares and speed, with its upgrades.
function districtPart(b,c,z,levels=b.perks?.[z]){
 const [more,extra,faster]=[1,0,2].map(k=>1+perkKinds[k][2]*(levels?.[k]||0)),riders=c.demand[z]*more*freshRiders(b,z);
 return {riders,fares:riders*extra,pace:riders*faster};
}
function districtSums(b,c){
 const sum={riders:0,fares:0,pace:0};
 for(const z of b.zones){const part=districtPart(b,c,z);for(const k in sum)sum[k]+=part[k]}
 return sum;
}
// What rides to and from partners add to the fares, as a share of them.
const partnerShare=(b,c)=>Math.min(.5,Object.entries(b.partners||{}).reduce((n,[i,level])=>n+level*partnerGain*2*weekVisitors(c.places[i])/168,0)/b.zones.reduce((n,z)=>n+c.demand[z],0));
// The riders of each district in a week, then those in the hours of Commuter
// Plan and of Night Pass.
const cityWeeks=[];
const cityWeek=c=>cityWeeks[c.id]??=c.demand.map((n,z)=>{
 const sum=[0,0,0];
 for(let d=0;d<7;d++)for(let h=0;h<24;h++){const r=n*localDemand(z,h,d,c);sum[0]+=r;sum[1]+=r*commuteHour(h,d);sum[2]+=r*lateHour(h)}
 return sum;
});
function citySize(b,c,counts=countModels(b)){
 const all=b.zones.reduce((n,z)=>n+c.demand[z],0),[week,rush,night]=[0,1,2].map(k=>b.zones.reduce((n,z)=>n+cityWeek(c)[z][k],0));
 let guests=0;
 const {riders,fares,pace}=districtSums(b,c);
 const add=perkEffect(b);
 (c.places||[]).forEach((p,i)=>{if(b.zones.includes(placeZone(c,i)))guests+=2*weekVisitors(p)/168});
 const share=Math.min(.5,guests/all);
 return {zones:b.zones.length,demand:goalRiders(b,c.id)*riders*add.riders*(1+(staffVisitors(b)-1)*share/2),counts,fares:staffFares(b)*add.fares*(1+(hasSkill(b,'vip')?visitorPay-1:0)*share)*(fares/riders+partnerShare(b,c)),
  charging:chargingFor(b,c.id),pace:pace/riders*staffSpeed(b)*add.pace,repairs:repairShare(b),power:powerLeft(b),members:{rush:rush/week,night:night/week,places:share}};
}
const depotRoom=b=>b.depots.reduce((n,s,i)=>n+siteSpaces(s,i,b),0);
const citySpaces=b=>depotRoom(b)+regionalRoom(b);

// What one more car adds to the price of the cars after it, in Compacts.
const nextCost=10;
// How many districts ahead a manager for districts plans.
const nextDistricts=8;
// The next thing to buy, or null when there is nothing left worth buying.
// `gain` is what it adds to the city's income a minute.
function choosePurchase(b,c){
 const size=citySize(b,c),{zones,demand,counts}=size,goal=b.manager.goal,options=[];
 const outlook=change=>cityOutlook(...Object.values({...size,...change})),now=outlook(),extra=goalRiders(b,c.id),gift=hasSkill(b,'headStart')?startCars:0;
 const thin=now.able<.25*now.most; // far too few cars for its districts
 if(goal<2&&!(goal===1&&thin)){
   const next=new Set(b.zones.flatMap(z=>c.neighbors[z]).filter(z=>!b.zones.includes(z)&&districtOpen(c,b,z)));
   for(const z of next)options.push({kind:'district',z,price:districtPrice(c,b.zones,z,undefined,districtDeal(b))+(b.ports?.[z]?0:stationPrice(curbPlugs,z,b,size.charging)),gain:outlook({zones:zones+1,demand:demand+extra*c.demand[z],counts:counts.map((n,i)=>i?n:n+gift)}).income-now.income});
   // With few districts left to open, look for the next area as well. It is
   // judged by the first district it leads to.
   if(next.size<3&&!b.manager.study)regions[c.id].forEach(([,ids],region)=>{
     const busy=[...activeStudies(),...linedUp()].some(s=>s?.city===c.id&&s.region===region);
     if(busy||regionOpen(c,b,region)||!regionNear(c,b,region))return;
     const price=regionPrice(c,b,region),z=ids.reduce((x,y)=>c.demand[y]>c.demand[x]?y:x);
     const gain=outlook({zones:zones+1,demand:demand+extra*c.demand[z]}).income-now.income;
     options.push({kind:'study',region,price,gain:0,back:gain>.01?(price/ids.length+districtPrice(c,b.zones,z,undefined,districtDeal(b)))/gain:1e9+price});
   });
 }
 const targets=goal===1?options.length:0;
 if(goal!==2)options.push(...riderOptions(b,c,size,now.income));
 if(goal!==3||thin){
   const n=b.cars-(b.startingCars??1),fleetWith=(t,from)=>outlook({counts:counts.map((n,i)=>n+(i===t)-(i===from))}).income-now.income;
   const rules=level(47)&&b.automation?.away?b.automation:null;
   const capped=inboundCars(c.id)||rules&&(rules.limit&&b.cars>=rules.limit||100*meet(now.able,now.most)<=rules.utilization*now.able);
   models.forEach((_,t)=>{
     if(!modelOpen(t)||t<orderModel(0))return;
     if(!capped&&(!rules||t===orderModel(rules.model)))options.push({kind:'car',t,price:freeCar(b,t)?0:vehiclePrice(t,n,b),gain:fleetWith(t)});
     // A plain car can also be traded in, which takes no space and no more riders.
     if(!thin)for(let from=0;from<Math.min(t,2);from++)if(counts[from])options.push({kind:'swap',from,t,price:swapCost(from,t,n,b),gain:fleetWith(t,from)});
   });
 }
 const wait=o=>o.back??(o.gain>.01?o.price/o.gain:1e9+o.price);
 // The balanced goal only buys what pays for itself within a week. The
 // others go on until every district is open or there are cars enough.
 const worth=o=>goal===0?wait(o)<10080:o.kind!=='car'&&o.kind!=='swap'||now.able<1.2*now.most&&o.gain>.01||o.kind==='swap'&&wait(o)<10080;
 // Every car makes all later ones dearer, so a cheap one that earns little is
 // no bargain. A trade does not add to that.
 const dearer=nextCost*vehiclePrice(0,b.cars-(b.startingCars??1),b),rank=o=>wait(o.kind==='car'?{...o,price:o.price+dearer}:o);
 let list=options.filter(worth);
 if(targets){
   // The cheapest district, unless something else pays off by the time the
   // next few are open, and so brings them closer. With none left to open,
   // the research starts at once, as it takes a while.
   const cost=o=>o.price+(o.kind==='study'?1e12:0),aim=options.slice(0,targets).reduce((x,y)=>cost(y)<cost(x)?y:x);
   const sooner=options.slice(targets).filter(o=>o.gain>.01&&o.price<nextDistricts*aim.price*o.gain/(Math.max(1,now.income)+o.gain));
   list=sooner.length&&aim.kind!=='study'?sooner:[aim];
 }
 const best=list.sort((x,y)=>rank(x)-rank(y))[0];
 return best?.kind==='car'&&roomFor(b,c)||best||null;
}
// Upgrades for the open districts, and partnerships with their places.
function riderOptions(b,c,size,now){
 const list=[],income=size=>cityOutlook(...Object.values(size)).income-now;
 // An upgrade changes one district, so only that one is counted again.
 const sum=districtSums(b,c),deals=partnerShare(b,c);
 for(const z of b.zones){
   const have=b.perks?.[z]||[0,0,0],was=districtPart(b,c,z);
   have.forEach((n,k)=>{
     if(n===perkMax)return;
     const part=districtPart(b,c,z,have.map((v,i)=>i===k?v+1:v)),[riders,fares,pace]=['riders','fares','pace'].map(key=>sum[key]+part[key]-was[key]);
     list.push({kind:'perk',z,k,price:perkCost(c,z,k,n,b),gain:income({...size,demand:size.demand*riders/sum.riders,
       fares:size.fares*(fares/riders+deals)/(sum.fares/sum.riders+deals),pace:size.pace*(pace/riders)/(sum.pace/sum.riders)})});
   });
 }
 (c.places||[]).forEach((p,i)=>{
   const n=b.partners?.[i]||0;
   if(n<partnerMax&&b.zones.includes(placeZone(c,i)))list.push({kind:'partner',i,price:partnerCost(p,n,b),gain:income(citySize({...b,partners:{...b.partners,[i]:n+1}},c,size.counts))});
 });
 return list;
}
// A car needs a parking space, and every four cars a plug. Where curb plugs
// have no room left, a fast hub takes their place.
function roomFor(b,c){
 const busiest=list=>[...list].sort((x,y)=>c.demand[y]-c.demand[x])[0];
 if(b.cars>=citySpaces(b)){
   const lots=b.zones.filter(z=>!b.depots.some((s,i)=>i&&s.zone===z));
   if(lots.length)return {kind:'depot',z:busiest(lots),site:-1,tier:1,price:depotPrice(1,0,b),gain:0};
   const site=b.depots.reduce((best,s,i)=>s.tier<facilities.length-1&&(best<0||s.tier<b.depots[best].tier)?i:best,-1);
   if(site<0)return {kind:'depot',z:b.zones[0],site,tier:1,price:depotPrice(1,0,b),gain:0};
   const s=b.depots[site];return {kind:'depot',z:s.zone,site,tier:s.tier+1,price:growPrice(s,s.tier+1,b),gain:0};
 }
 const plugs=z=>b.ports?.[z]||0,all=z=>plugs(z)&&plugs(z)+extraPlugs(b),total=b.zones.reduce((n,z)=>n+all(z),0);
 const limit=z=>kindRoom(kindAt(z,b))+b.depots.reduce((n,s)=>n+(s.zone===z?facilities[s.tier][3]:0),0),need=.25*(b.cars+1);
 // Enough plugs in all is not enough when one district has too few of them.
 const riders=b.zones.reduce((n,z)=>n+c.demand[z],0),few=z=>all(z)<1.5*need*c.demand[z]/riders;
 const short=b.zones.filter(z=>total<need||few(z)),open=short.filter(z=>plugs(z)<limit(z)),deal=chargingFor(b,c.id);
 const neediest=list=>list.reduce((x,y)=>c.demand[y]/(plugs(y)+1)>c.demand[x]/(plugs(x)+1)?y:x);
 if(open.length){const z=neediest(open);return {kind:'plug',z,price:plugs(z)?growCost(kindAt(z,b),plugs(z),deal):stationPrice(curbPlugs,z,b,deal),gain:0}}
 const curbs=short.filter(z=>kindAt(z,b)===curbPlugs);
 if(!curbs.length)return null;
 const z=neediest(curbs);return {kind:'station',z,price:stationPrice(fastHub,z,b,deal),gain:0};
}
// Plans are kept until something they depend on may have changed.
let plans=new WeakMap();
function cityPlan(b,c){
 if(!b.manager||!(b.dividend>0))return null;
 let p=plans.get(b);
 if(!p)plans.set(b,p={next:choosePurchase(b,c)});
 return p.next;
}
// It waits at a district's charger until you come by.
function addCar(b,c,t,z){
 b.trips??=[];while(b.trips.length<b.cars)b.trips.push(null);
 b.trips.push({idle:[c.sites[z][4],t,1,0,b.clock||0]});b.cars++;
}
// A car changes in place, also on the road, and keeps its charge like one of
// yours does. One that has not been anywhere yet waits at a charger.
function tradeCar(b,c,from,t){
 b.trips??=[];while(b.trips.length<b.cars)b.trips.push(null);
 const i=b.trips.findLastIndex(x=>savedModel(x)===from),car=b.trips[i],pack=old=>Math.max(old||0,models[from][3],models[t][3]);
 if(car?.idle){car.idle[1]=t;car.idle[5]=pack(car.idle[5])}
 else if(car?.car){const k=carKeys.indexOf('packBase');while(car.car.length<k)car.car.push([]);car.car[2]=t;car.car[k]=pack(+car.car[k])}
 else if(car&&!Array.isArray(car)){car.model=t;car.packBase=pack(car.packBase)}
 else b.trips[i]={idle:[c.sites[b.zones[i%b.zones.length]][4],t,1,0,b.clock||0]};
}
function carryOut(b,c,p){
 const m=b.manager,log=m.log??=freshLog(),before=cityOutlook(...Object.values(citySize(b,c))).income;
 m.fund-=p.price;log.spent+=p.price;
 b.ports??={0:2};b.stations??={};
 if(['district','depot','plug'].includes(p.kind)&&!b.ports[p.z])b.stations[p.z]=curbPlugs;
 if(p.kind==='study'){
   const time=managerTime(c,b);m.study={region:p.region,left:time,total:time,price:p.price};
 }else if(p.kind==='district'){
   b.zones=[...b.zones,p.z];b.ports[p.z]||=kindStart(curbPlugs);openWeek(b,p.z);log.zones.push(p.z);
   if(hasSkill(b,'headStart')){giveCars(b,citySpaces(b)-b.cars);for(let i=0;i<startCars;i++)addCar(b,c,0,p.z)}
 }else if(p.kind==='car'){
   countBought(b,p.t);addCar(b,c,p.t,b.zones[b.cars%b.zones.length]);log.cars++;
 }else if(p.kind==='swap'){
   tradeCar(b,c,p.from,p.t);log.swaps=(log.swaps||0)+1;
 }else if(p.kind==='perk'){
   const levels=(b.perks??={})[p.z]??=[0,0,0];levels[p.k]++;log.upgrades=(log.upgrades||0)+1;
 }else if(p.kind==='partner'){
   (b.partners??={})[p.i]=(b.partners[p.i]||0)+1;log.upgrades=(log.upgrades||0)+1;
 }else if(p.kind==='depot'){
   if(p.site<0)b.depots.push({zone:p.z,tier:p.tier});else b.depots[p.site].tier=p.tier;
   b.ports[p.z]=(b.ports[p.z]||0)+facilities[p.tier][3]-facilities[p.site<0?0:p.tier-1][3];log.depots++;
 }else if(p.kind==='station'){
   b.stations[p.z]=fastHub;b.ports[p.z]=Math.max(b.ports[p.z],kindStart(fastHub));
 }else{b.ports[p.z]=(b.ports[p.z]||0)+2;log.plugs+=2}
 for(const k of goalsDue(c,b))finishGoal(c.id,k);
 const after=cityOutlook(...Object.values(citySize(b,c))).income;
 b.dividend=Math.max(b.dividend,changedRate(b.dividend,before,after));
 recordEvent('Manager · '+planTitle(p,c),c.id);
 plans.delete(b);paces.delete(b);noteGrowth(c,p);
}
const cityKeeps=(b,c)=>cityPay(b)*(1-(cityPlan(b,c)?b.manager.share:0));
// Let the other cities run for a while. Returns what reaches your balance.
function runCities(seconds){
 let kept=0;
 for(const [c,b] of otherCities()){
   for(let left=seconds;left>1e-9;){
     const pay=cityPay(b)/60,p=cityPlan(b,c),m=b.manager,study=m?.study,pace=m&&ridesLeft(m)<Infinity?cityRides(b,c):0,lesson=pace?ridesLeft(m)/pace:Infinity;
     const stale=nextStale(b),most=Math.min(left,lesson,stale,study?Math.max(0,study.left):left);
     const cut=p?pay*m.share:0,time=p?Math.min(most,Math.max(0,(p.price-m.fund)/cut)):most;
     if(!p&&m?.fund>0&&b.dividend>0){kept+=m.fund;m.fund=0}
     if(p)m.fund+=cut*time;
     kept+=(pay-cut)*time;left-=time;
     if(b.fresh){if(time>=stale-1e-6)improveCities(()=>ageOpenings(b,time),[[c,b]]);else ageOpenings(b,time)}
     if(study&&(study.left-=time)<=1e-6){m.study=null;plans.delete(b);finishStudy({city:c.id,region:study.region})}
     if(p&&m.fund>=p.price-1e-6)carryOut(b,c,p);
     if(time>=lesson-1e-9){const was=staffLevel(m);improveCities(()=>{m.rides=levelRides[was]},[[c,b]]);levelNews(c.id,m,was)}
     else if(pace)m.rides=(m.rides||0)+pace*time;
   }
 }
 return kept;
}

// Show growth on the map in one go, soon after it happens.
let growing=null,lastNews=-1e9;
function noteGrowth(c,p){
 if(!ready)return;
 growing??=(setTimeout(showGrowth,1200),new Map());
 growing.set(c.id,p.kind==='district'?p.z:growing.get(c.id));
}
function showGrowth(){
 const list=growing;growing=null;
 if(!ready)return;
 let opened=false;
 for(const [id,z] of list){
   const c=cityList[id],b=state.others?.[id],i=metroCities.findIndex(n=>n.city===c);
   if(!b)continue;
   if(z!=null){
     opened=true;
     if(!sheet.open&&performance.now()-lastNews>45000){lastNews=performance.now();playSound('manager');toast(siteName(c,z)+' opened in '+c.name)}
     if(i>=0&&built[id]){const n=metroCity(c,built[id]);metroCities[i].el.replaceWith(n.el);metroCities[i]=n;continue}
   }
   if(i>=0)setText(metroCities[i].el.querySelector('small'),metroDetail(c,b));
 }
 if(opened)drawMap(false,true);
 hud();
}

const plural=(n,one)=>fmt(n)+' '+one+(n===1?'':'s');
const logText=log=>[[log?.zones.length,'new district'],[log?.cars,'new car'],[log?.swaps,'better car'],[log?.depots,'depot'],[log?.upgrades,'upgrade']].filter(([n])=>n).map(([n,one])=>plural(n,one)).join(', ');
// Everything managers bought so far, to tell what a break away brought.
const managerTotals=()=>otherCities().reduce((sum,[,{manager:m}])=>m?.log?{zones:{length:sum.zones.length+m.log.zones.length},cars:sum.cars+m.log.cars,swaps:sum.swaps+(m.log.swaps||0),depots:sum.depots+m.log.depots,upgrades:sum.upgrades+(m.log.upgrades||0)}:sum,{zones:{length:0},cars:0,swaps:0,depots:0,upgrades:0});
const planTitle=(p,c)=>p.kind==='perk'?perkKinds[p.k][0]+' upgrade in '+siteName(c,p.z):p.kind==='partner'?'Partner with '+c.places[p.i].name:p.kind==='study'?'Research '+regions[c.id][p.region][0]:p.kind==='district'?'Open '+siteName(c,p.z):p.kind==='car'?'Buy a '+models[p.t][0]:p.kind==='swap'?'Trade a '+models[p.from][0]+' for a '+models[p.t][0]:p.kind==='depot'?(p.site<0?'Build a depot in ':'Bigger depot in ')+siteName(c,p.z):p.kind==='station'?'Better station in '+siteName(c,p.z):'Add plugs in '+siteName(c,p.z);
const waitText=min=>min<1?'less than a minute':min<90?'about '+Math.ceil(min)+' min':min<2880?'about '+Math.round(min/60)+' hours':'about '+Math.round(min/1440)+' days';
function planLeft(b,p){
 const cut=cityPay(b)*b.manager.share;
 return short(b.manager.fund)+' of '+short(p.price)+(p.gain>=1?' · +'+short(Math.round(p.gain))+'/min':'')+' · '+waitText(Math.max(0,p.price-b.manager.fund)/cut);
}
// The line under a city on the Company page.
function managerLine(id){
 const b=branchOf(id),c=cityList[id],m=b.manager,p=b!==state&&m&&cityPlan(b,c);
 return button('manager-'+id,(m?portrait(personIn(m,id)):icon('user-round'))+'<span class="detail"><span data-plan="'+id+'">'+managerText(b,c)+'</span>'+(p?'<span class="track"><span data-fund="'+id+'" style="width:'+fundShare(b,p)+'%"></span></span>':'')+'</span>'+(m&&m.kind==null?'<em>Pick a specialty</em>':m&&skillDue(m)!=null?'<em>Pick a perk</em>':'')+icon('chevron-right'),'staff');
}
const fundShare=(b,p)=>Math.min(100,100*b.manager.fund/p.price);
const managerText=(b,c)=>!b.manager?'Hire a manager':b===state?(b.automation?.enabled?'Managing the open map':'Takes over when you leave'):(p=>p?planTitle(p,c):b.manager.study?'Researching '+regions[c.id][b.manager.study.region][0]:b.dividend<=0?'Waiting for the city to earn':['Nothing worth buying','Every district is open','Enough cars for its districts','Every upgrade is bought'][b.manager.goal])(cityPlan(b,c));

let managed=1,firing=false,newManager={goal:0,share:.5};
// A round tenth of your cash.
function cashGift(){
 const tenth=state.balance/10;
 if(tenth<1000)return 1000;
 const unit=10**Math.floor(Math.log10(tenth));
 return Math.floor(tenth/unit)*unit;
}
function managerPanel(){
 const id=managed,c=cityList[id],b=branchOf(id),m=b.manager,here=b===state,draft=m||newManager,p=!here&&m&&cityPlan(b,c);
 const pick=(kind,list,chosen)=>'<div class="switch">'+list.map(([i,name])=>button(kind+'-'+i,name,i===chosen?'chosen':'')).join('')+'</div>';
 const pay=cityPay(b),choices='<h3>Spend on</h3>'+pick('aim',managerGoals.map((name,i)=>[i,name]),draft.goal)+
  '<h3>Share of the city’s income</h3>'+pick('slice',managerShares.map(s=>[100*s,100*s+'%']),100*draft.share)+
  (here||pay<=0?'':'<div class="specs">'+spec('manager-cut',tight(Math.round(m&&!p?0:pay*draft.share)),'a min to the city')+spec('manager-keep',tight(Math.round(m&&!p?pay:pay*(1-draft.share))),'a min to you')+'</div>');
 if(!m)return '<div class="op-card staff-card"><small>'+c.name+'</small><strong>Hire a manager</strong><small>Grows your city here or while you are away.</small></div>'+candidateRows(id)+choices+
  '<div class="foot">'+button('hire-'+id,'Hire '+firstName(candidates(id)[candidate])+' for '+money(hirePrice(id)))+'</div>';
 const log=m.log||freshLog(),gift=cashGift();
 return personCard(m,id)+(here?button('automation','Manage on the open map'+icon('chevron-right'),'plain'):'')+skillRows(m)+'<div class="op-card staff-card"><small>'+c.name+(p?' · Next':'')+'</small><strong data-title="'+id+'">'+managerText(b,c)+'</strong>'+
   (p?'<span class="track"><span data-fund="'+id+'" style="width:'+fundShare(b,p)+'%"></span></span><small data-left="'+id+'">'+planLeft(b,p)+'</small>':'')+'</div>'+choices+
   (here||!p?'':entry('Add cash','Speeds up the next purchases',button('gift-'+gift,short(gift),'cost')))+
   (m.study?entry('Researching '+regions[id][m.study.region][0],'',strong(studyTime(m.study.left))):'')+
   (log.spent?'<h3>'+(here?'While you were gone':'Since you left')+'</h3>'+
    [['New districts',log.zones.length?log.zones.slice(-6).map(z=>siteName(c,z)).join(', ')+(log.zones.length>6?' and '+(log.zones.length-6)+' more':''):''],['New cars',log.cars&&fmt(log.cars)],['Cars traded in',log.swaps&&fmt(log.swaps)],['Depots built or enlarged',log.depots],['Upgrades',log.upgrades],['Plugs',log.plugs],['Spent',short(log.spent)]].filter(([,v])=>v).map(([k,v])=>summaryRow(k,v)).join(''):'')+
   moveRows(id)+button('dismiss-'+id,icon('x')+'<span class="detail">'+(firing?'Tap again to let '+firstName(personIn(m,id))+' go':'Let '+firstName(personIn(m,id))+' go')+(savings(m)>=1?'<small>Returns '+short(savings(m))+'</small>':'')+'</span>','row quiet danger');
}
const managerStamp=()=>{const b=branchOf(managed),m=b?.manager;return m?[personIn(m,managed),m.kind,m.picks?.join('.'),m.both,staffLevel(m),m.log?.spent,m.fund>=1,m.study?.region,!!cityPlan(b,cityList[managed])&&b!==state,cashGift()].join():'none'};
function updateManagers(){
 if(menu==='manager'&&sheet.dataset.staff!==managerStamp()){refresh();return}
 if(menu!=='manager'&&menu!=='company')return;
 const own=menu==='manager'&&branchOf(managed)?.manager;
 if(own){setText($('level-left'),levelText(own));$('level-bar').style.width=levelBar(own)+'%'}
 for(const [c,b] of otherCities()){
   const p=cityPlan(b,c),at=k=>sheet.querySelector('[data-'+k+'="'+c.id+'"]');
   setText(at('city'),cityLine(b,c));setText(at('plan'),managerText(b,c));setText(at('title'),managerText(b,c));
   if(!p)continue;
   setText(at('left'),planLeft(b,p));
   if(at('fund'))at('fund').style.width=fundShare(b,p)+'%';
 }
}
function openManagerAction(a,id){
 const b=branchOf(managed),m=b?.manager;
 if(a!=='dismiss-'+managed)firing=false;
 if(!['relocate','sendto-'+id].includes(a))relocating=false;
 if(a.startsWith('manager-')&&branchOf(id)&&totalCities()>1){managed=id;candidate=0;show('manager');return true}
 if(menu!=='manager'||!sheet.open||!b)return false;
 if(a.startsWith('aim-')&&managerGoals[id])(m||newManager).goal=id;
 else if(a.startsWith('slice-')&&managerShares.includes(id/100))(m||newManager).share=id/100;
 else if(a==='hire-'+managed){
   if(m||state.balance<hirePrice(managed))return true;
   const who=candidates(managed)[candidate];
   state.balance-=hirePrice(managed);markChange('city managers');
   improveCities(()=>{b.manager={...newManager,fund:0,log:freshLog(),who,kind:who%4,rides:0,picks:[]}});adRates={};
   toast(people[who][0]+' manages '+cityList[managed].name);
 }else if(a.startsWith('gift-')){
   if(!m||b===state||!(id>0)||id>state.balance)return true;
   state.balance-=id;m.fund+=id;
 }else if(a==='dismiss-'+managed){
   if(!m)return true;
   if(!firing)firing=true;
   else{firing=false;state.balance+=savings(m);improveCities(()=>{delete b.manager});adRates={}}
 }else return false;
 plans.delete(b);show('manager');return true;
}
const soundManager=(b,zones)=>{
 const m=b.manager,log=m?.log;
 return m===undefined||!!m&&!!managerGoals[m.goal]&&whole(m.goal)&&managerShares.includes(m.share)&&Number.isFinite(m.fund)&&m.fund>=-1&&soundStaff(m)&&
  (log===undefined||!!log&&Array.isArray(log.zones)&&log.zones.every(z=>whole(z)&&z<zones)&&[log.cars,log.depots,log.plugs,log.upgrades??0,log.swaps??0].every(whole)&&Number.isFinite(log.spent));
};
