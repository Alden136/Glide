// City managers. A city you are not in pays a flat rate. A manager keeps a
// share of it and spends that on districts, cars, depots and plugs there, at
// the prices you would pay, so the city grows and pays more. It works from the
// tables in cities/, without the city's map, so it goes on while you are away.
const managerGoals=['Balanced','Districts','Cars'],managerShares=[.25,.5,.75,1];
const hirePrice=id=>2*cityList[id].basePrice;
const branchOf=id=>+id===city().id?state:state.others?.[id];
const freshLog=()=>({zones:[],cars:0,depots:0,plugs:0,spent:0});
const siteName=(c,z)=>c.sites[z][0];

// What a city earns a minute by its size, fitted to played cities of 3 to 60
// districts. Trips grow longer with the city. Rides follow the cars while
// there are riders enough, and level off as those run out.
const cityTrip=zones=>Math.min(4,1.2*zones**.24);
function cityOutlook(zones,demand,counts){
 const miles=cityTrip(zones),period=typicalPeriod(miles);
 let able=0,value=0,running=0;
 counts.forEach((n,t)=>{const m=models[t],trips=.87*n*m[5]*60/period;able+=trips;value+=trips*m[4];running+=n*m[7]});
 const most=1.1*demand*cityAppeal(),rides=able/(1+(able/most)**3)**(1/3),fare=2.2*price(miles,false)/network()*network(zones)*value/able;
 return {able,most,income:.8*(rides*fare*(1-(gridOverhead()+cityPower())/100)+passes()*zones/6)-running};
}
const savedModel=t=>(t?.idle?t.idle[1]:t?.model)||0;
function citySize(b,c){
 const counts=models.map(()=>0);
 for(let i=0;i<b.cars;i++)counts[savedModel(b.trips?.[i])]++;
 return {zones:b.zones.length,demand:goalRiders(b,c.id)*b.zones.reduce((n,z)=>n+c.demand[z],0),counts};
}
const citySpaces=b=>b.depots.reduce((n,s,i)=>n+siteSpaces(s,i),0);

// The next thing to buy, or null when there is nothing left worth buying.
// `gain` is what it adds to the city's income a minute.
function choosePurchase(b,c){
 const {zones,demand,counts}=citySize(b,c),now=cityOutlook(zones,demand,counts),goal=b.manager.goal,options=[];
 const thin=now.able<.25*now.most; // far too few cars for its districts
 if(goal!==2&&!(goal===1&&thin)){
   const next=new Set(b.zones.flatMap(z=>c.neighbors[z]).filter(z=>!b.zones.includes(z)&&districtOpen(c,b,z)));
   for(const z of next)options.push({kind:'district',z,price:districtPrice(c,b.zones,z)+(b.ports?.[z]?0:stationPrice(curbPlugs,z,b,goalGain(b,c.id,'charging'))),gain:cityOutlook(zones+1,demand+c.demand[z],counts).income-now.income});
   // With few districts left to open, look for the next area as well. It is
   // judged by the first district it leads to.
   if(next.size<3&&!b.manager.study)regions[c.id].forEach(([,ids],region)=>{
     const yours=state.research?.now,busy=yours?.city===c.id&&yours.region===region;
     if(busy||regionOpen(c,b,region)||!regionNear(c,b,region))return;
     const price=regionPrice(c,b,region),z=ids.reduce((x,y)=>c.demand[y]>c.demand[x]?y:x);
     const gain=cityOutlook(zones+1,demand+c.demand[z],counts).income-now.income;
     options.push({kind:'study',region,price,gain:0,back:gain>.01?(price/ids.length+districtPrice(c,b.zones,z))/gain:1e9+price});
   });
 }
 if(goal!==1||thin||!options.length){
   const t=pickModel(counts,b.cars),more=counts.map((n,i)=>n+(i===t));
   options.push({kind:'car',t,price:vehiclePrice(t,b.cars-(b.startingCars??1)),gain:cityOutlook(zones,demand,more).income-now.income});
 }
 const wait=o=>o.back??(o.gain>.01?o.price/o.gain:1e9+o.price);
 // The balanced goal only buys what pays for itself within a week. The
 // others go on until every district is open or there are cars enough.
 const worth=o=>goal===0?wait(o)<10080:o.kind==='district'||o.kind==='study'||now.able<1.2*now.most&&o.gain>.01;
 const best=options.filter(worth).sort((x,y)=>wait(x)-wait(y))[0];
 return best?.kind==='car'&&roomFor(b,c)||best||null;
}
// A car needs a parking space, and every five cars a plug. Where curb plugs
// have no room left, a fast hub takes their place.
function roomFor(b,c){
 const busiest=list=>[...list].sort((x,y)=>c.demand[y]-c.demand[x])[0];
 if(b.cars>=citySpaces(b)){
   const lots=b.zones.filter(z=>!b.depots.some((s,i)=>i&&s.zone===z));
   if(lots.length)return {kind:'depot',z:busiest(lots),site:-1,tier:1,price:depotPrice(1),gain:0};
   const site=b.depots.reduce((best,s,i)=>s.tier<facilities.length-1&&(best<0||s.tier<b.depots[best].tier)?i:best,-1);
   if(site<0)return {kind:'depot',z:b.zones[0],site,tier:1,price:depotPrice(1),gain:0};
   const s=b.depots[site];return {kind:'depot',z:s.zone,site,tier:s.tier+1,price:growPrice(s,s.tier+1),gain:0};
 }
 const plugs=z=>b.ports?.[z]||0,total=b.zones.reduce((n,z)=>n+plugs(z),0);
 const limit=z=>kindRoom(kindAt(z,b))+b.depots.reduce((n,s)=>n+(s.zone===z?facilities[s.tier][3]:0),0),need=.2*(b.cars+1);
 // Enough plugs in all is not enough when one district has too few of them.
 const riders=b.zones.reduce((n,z)=>n+c.demand[z],0),few=z=>plugs(z)<1.5*need*c.demand[z]/riders;
 const short=b.zones.filter(z=>total<need||few(z)),open=short.filter(z=>plugs(z)<limit(z)),deal=goalGain(b,c.id,'charging');
 const neediest=list=>list.reduce((x,y)=>c.demand[y]/(plugs(y)+1)>c.demand[x]/(plugs(x)+1)?y:x);
 if(open.length){const z=neediest(open);return {kind:'plug',z,price:plugs(z)?growCost(kindAt(z,b),plugs(z),deal):stationPrice(curbPlugs,z,b,deal),gain:0}}
 const curbs=short.filter(z=>kindAt(z,b)===curbPlugs);
 if(!curbs.length)return null;
 const z=neediest(curbs);return {kind:'station',z,price:stationPrice(fastHub,z,b,deal),gain:0};
}
// A mixed fleet, so there is a car for every kind of rider. The top model only
// comes in once it costs little against the rest of the fleet.
const fleetMix=[1,.4,.2,.12,.12,.15];
function pickModel(counts,cars){
 const open=models.map((_,t)=>t).filter(t=>modelOpen(t)&&(!t||counts[t]<fleetMix[t]*(cars+1)&&cars>=[0,0,6,15,25,80][t]));
 return open.reduce((x,y)=>counts[y]/fleetMix[y]<counts[x]/(x?fleetMix[x]:.3)?y:x);
}
// Plans are kept until something they depend on may have changed.
let plans=new WeakMap();
function cityPlan(b,c){
 if(!b.manager||!(b.dividend>0))return null;
 let p=plans.get(b);
 if(!p)plans.set(b,p={next:choosePurchase(b,c)});
 return p.next;
}
function carryOut(b,c,p){
 const m=b.manager,log=m.log??=freshLog(),before=cityOutlook(...Object.values(citySize(b,c))).income;
 m.fund-=p.price;log.spent+=p.price;
 b.ports??={0:2};b.stations??={};
 if(['district','depot','plug'].includes(p.kind)&&!b.ports[p.z])b.stations[p.z]=curbPlugs;
 if(p.kind==='study'){
   const time=managerTime(c,b);m.study={region:p.region,left:time,total:time,price:p.price};
 }else if(p.kind==='district'){
   b.zones=[...b.zones,p.z];b.ports[p.z]||=kindStart(curbPlugs);log.zones.push(p.z);
 }else if(p.kind==='car'){
   b.trips??=[];while(b.trips.length<b.cars)b.trips.push(null);
   // It waits at a district's charger until you come by.
   b.trips.push({idle:[c.sites[b.zones[b.cars%b.zones.length]][4],p.t,1,0,b.clock||0]});b.cars++;log.cars++;
 }else if(p.kind==='depot'){
   if(p.site<0)b.depots.push({zone:p.z,tier:p.tier});else b.depots[p.site].tier=p.tier;
   b.ports[p.z]=(b.ports[p.z]||0)+facilities[p.tier][3]-facilities[p.site<0?0:p.tier-1][3];log.depots++;
 }else if(p.kind==='station'){
   b.stations[p.z]=fastHub;b.ports[p.z]=Math.max(b.ports[p.z],kindStart(fastHub));
 }else{b.ports[p.z]=(b.ports[p.z]||0)+2;log.plugs+=2}
 for(const k of goalsDue(c,b))finishGoal(c.id,k);
 const after=cityOutlook(...Object.values(citySize(b,c))).income;
 b.dividend=Math.max(b.dividend,changedRate(b.dividend,before,after));b.size=(b.size??before)+after-before;
 plans.delete(b);noteGrowth(c,p);
}
const cityKeeps=(b,c)=>cityPay(b)*(1-(cityPlan(b,c)?b.manager.share:0));
// Let the other cities run for a while. Returns what reaches your balance.
function runCities(seconds){
 let kept=0;
 for(const [c,b] of otherCities()){
   for(let left=seconds;left>1e-9;){
     const pay=cityPay(b)/60,p=cityPlan(b,c),m=b.manager,study=m?.study,most=study?Math.min(left,Math.max(0,study.left)):left;
     const cut=p?pay*m.share:0,time=p?Math.min(most,Math.max(0,(p.price-m.fund)/cut)):most;
     if(!p&&m?.fund>0&&b.dividend>0){kept+=m.fund;m.fund=0}
     if(p)m.fund+=cut*time;
     kept+=(pay-cut)*time;left-=time;
     if(study&&(study.left-=time)<=1e-6){m.study=null;plans.delete(b);finishStudy({city:c.id,region:study.region})}
     if(!p)continue;
     if(m.fund>=p.price-1e-6)carryOut(b,c,p);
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
     if(!sheet.open&&performance.now()-lastNews>45000){lastNews=performance.now();toast(siteName(c,z)+' opened in '+c.name)}
     if(i>=0&&built[id]){const n=metroCity(c,built[id]);metroCities[i].el.replaceWith(n.el);metroCities[i]=n;continue}
   }
   if(i>=0)setText(metroCities[i].el.querySelector('small'),metroDetail(c,b));
 }
 if(opened)drawMap();
 hud();
}

const plural=(n,one)=>fmt(n)+' '+one+(n===1?'':'s');
const logText=log=>[[log?.zones.length,'new district'],[log?.cars,'new car'],[log?.depots,'depot']].filter(([n])=>n).map(([n,one])=>plural(n,one)).join(', ');
// Everything managers bought so far, to tell what a break away brought.
const managerTotals=()=>otherCities().reduce((sum,[,{manager:m}])=>m?.log?{zones:{length:sum.zones.length+m.log.zones.length},cars:sum.cars+m.log.cars,depots:sum.depots+m.log.depots}:sum,{zones:{length:0},cars:0,depots:0});
const planTitle=(p,c)=>p.kind==='study'?'Research '+regions[c.id][p.region][0]:p.kind==='district'?'Open '+siteName(c,p.z):p.kind==='car'?'Buy a '+models[p.t][0]:p.kind==='depot'?(p.site<0?'Build a depot in ':'Bigger depot in ')+siteName(c,p.z):p.kind==='station'?'Better station in '+siteName(c,p.z):'Add plugs in '+siteName(c,p.z);
const waitText=min=>min<1?'less than a minute':min<90?'about '+Math.ceil(min)+' min':min<2880?'about '+Math.round(min/60)+' hours':'about '+Math.round(min/1440)+' days';
function planLeft(b,p){
 const cut=cityPay(b)*b.manager.share;
 return short(b.manager.fund)+' of '+short(p.price)+(p.gain>=1?' · +'+short(Math.round(p.gain))+'/min':'')+' · '+waitText(Math.max(0,p.price-b.manager.fund)/cut);
}
// The line under a city on the Company page.
function managerLine(id){
 const b=branchOf(id),c=cityList[id],m=b.manager,p=b!==state&&m&&cityPlan(b,c);
 return button('manager-'+id,icon('user-round')+'<span class="detail"><span data-plan="'+id+'">'+managerText(b,c)+'</span>'+(p?'<span class="track"><span data-fund="'+id+'" style="width:'+fundShare(b,p)+'%"></span></span>':'')+'</span>'+icon('chevron-right'),'staff');
}
const fundShare=(b,p)=>Math.min(100,100*b.manager.fund/p.price);
const managerText=(b,c)=>!b.manager?'Hire a manager':b===state?'Takes over when you leave':(p=>p?planTitle(p,c):b.manager.study?'Researching '+regions[c.id][b.manager.study.region][0]:b.dividend<=0?'Waiting for the city to earn':['Nothing worth buying','Every district is open','Enough cars for its districts'][b.manager.goal])(cityPlan(b,c));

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
 if(!m)return '<div class="op-card staff-card"><small>'+c.name+'</small><strong>Hire a manager</strong><small>Grows the city while you are elsewhere.</small></div>'+choices+
  '<div class="foot">'+button('hire-'+id,'Hire for '+money(hirePrice(id)))+'</div>';
 const log=m.log||freshLog(),gift=cashGift();
 return '<div class="op-card staff-card"><small>'+c.name+(p?' · Next':'')+'</small><strong data-title="'+id+'">'+managerText(b,c)+'</strong>'+
   (p?'<span class="track"><span data-fund="'+id+'" style="width:'+fundShare(b,p)+'%"></span></span><small data-left="'+id+'">'+planLeft(b,p)+'</small>':'')+'</div>'+choices+
   (here||!p?'':entry('Add cash','Speeds up the next purchases',button('gift-'+gift,short(gift),'cost')))+
   (m.study?entry('Researching '+regions[id][m.study.region][0],'',strong(studyTime(m.study.left))):'')+
   (log.spent?'<h3>'+(here?'While you were gone':'Since you left')+'</h3>'+
    [['New districts',log.zones.length?log.zones.slice(-6).map(z=>siteName(c,z)).join(', ')+(log.zones.length>6?' and '+(log.zones.length-6)+' more':''):''],['New cars',log.cars&&fmt(log.cars)],['Depots built or enlarged',log.depots],['Plugs',log.plugs],['Spent',short(log.spent)]].filter(([,v])=>v).map(([k,v])=>summaryRow(k,v)).join(''):'')+
   button('dismiss-'+id,icon('x')+'<span class="detail">'+(firing?'Tap again to let the manager go':'Let the manager go')+(m.fund+(m.study?.price||0)>=1?'<small>Returns '+short(m.fund+(m.study?.price||0))+'</small>':'')+'</span>','row quiet danger');
}
const managerStamp=()=>{const b=branchOf(managed),m=b?.manager;return m?[m.log?.spent,m.fund>=1,m.study?.region,!!cityPlan(b,cityList[managed])&&b!==state,cashGift()].join():'none'};
function updateManagers(){
 if(menu==='manager'&&sheet.dataset.staff!==managerStamp()){refresh();return}
 if(menu!=='manager'&&menu!=='company')return;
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
 if(a.startsWith('manager-')&&branchOf(id)&&totalCities()>1){managed=id;show('manager');return true}
 if(menu!=='manager'||!sheet.open||!b)return false;
 if(a.startsWith('aim-')&&managerGoals[id])(m||newManager).goal=id;
 else if(a.startsWith('slice-')&&managerShares.includes(id/100))(m||newManager).share=id/100;
 else if(a==='hire-'+managed){
   if(m||state.balance<hirePrice(managed))return true;
   state.balance-=hirePrice(managed);markChange('city managers');
   b.manager={...newManager,fund:0,log:freshLog()};
   toast(cityList[managed].name+' has a manager');
 }else if(a.startsWith('gift-')){
   if(!m||b===state||!(id>0)||id>state.balance)return true;
   state.balance-=id;m.fund+=id;
 }else if(a==='dismiss-'+managed){
   if(!m)return true;
   if(!firing)firing=true;
   else{firing=false;state.balance+=Math.floor(m.fund+(m.study?.price||0));delete b.manager}
 }else return false;
 plans.delete(b);show('manager');return true;
}
const soundManager=(b,zones)=>{
 const m=b.manager,log=m?.log;
 return m===undefined||!!m&&!!managerGoals[m.goal]&&whole(m.goal)&&managerShares.includes(m.share)&&Number.isFinite(m.fund)&&m.fund>=-1&&
  (log===undefined||!!log&&Array.isArray(log.zones)&&log.zones.every(z=>whole(z)&&z<zones)&&[log.cars,log.depots,log.plugs].every(whole)&&Number.isFinite(log.spent));
};
