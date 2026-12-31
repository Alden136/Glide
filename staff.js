// The people who manage cities. Each has a specialty and learns from the rides
// of the city they work in, also while you play it. What they are good at
// counts there at all times. What they buy while you are away is in managers.js.
//
// A city keeps its manager in branch.manager. `who`, `kind`, `rides` and
// `picks` belong to the person and move along. `goal`, `share`, `fund`, `log`
// and `study` stay with the city.

// Name, skin, hair color, hair style, extra and shirt. A person's number also
// tells the specialty: one of each four in a row. Add new people at the end.
const people=[
 ['Rosa Delgado',1,0,'long','','#b5533c'],['Theo Park',0,0,'short','glasses','#3f7d74'],['Amara Okafor',3,0,'curls','','#c79a3a'],['June Whitfield',0,3,'bob','','#5b7ea8'],
 ['Sam Hoshino',0,0,'swept','','#7a5a8c'],['Nadia Rahimi',1,1,'scarf','','#2f6f78'],['Marcus Bell',3,0,'fade','beard','#8a5a3c'],['Ingrid Solberg',0,2,'bun','glasses','#4a6b52'],
 ['Diego Fuentes',2,0,'short','beard','#416a94'],['Priya Raman',2,0,'long','','#a34a62'],['Walt Kowalski',0,4,'bald','beard','#5d6b52'],['Lena Fischer',0,1,'bob','glasses','#b87a34'],
 ['Kofi Mensah',3,0,'fade','glasses','#4c6fa0'],['Hazel Quinn',0,5,'curls','','#3d7a5e'],['Omar Haddad',2,0,'swept','beard','#7d4b3a'],['Mei Tanaka',0,0,'bun','','#9c5570'],
 ['Joel Redwing',1,0,'long','','#4e7f8c'],['Bianca Moretti',1,1,'curls','glasses','#7c6a9c'],['Ezra Stone',0,1,'cap','beard','#59636b'],['Tessa Marlow',0,2,'long','','#437a6c'],
 ['Andre Baptiste',3,0,'bald','glasses','#a8653a'],['Yara Nasser',2,0,'scarf','glasses','#8b4a5a'],['Colin Hughes',0,5,'short','','#4a6488'],['Pilar Vega',1,4,'bun','','#9a7a30']
];
const firstName=w=>people[w][0].split(' ')[0];
const faceSkins=['#efc7a2','#d6a277','#b37d53','#7c5138'],faceHair=['#231a17','#573723','#d2ab5b','#8d8f92','#cfd3d4','#a4552f'];
function portrait(w){
 const [,skin,tone,style,extra,shirt]=people[w],s=faceSkins[skin],h=faceHair[tone],back={
  long:'<path d="M13 20c0-9 5-13 11-13s11 4 11 13v13c0 3-3 4-5 4H18c-2 0-5-1-5-4z" fill="'+h+'"/>',
  bob:'<path d="M13 20c0-9 5-13 11-13s11 4 11 13v7c0 2-2 3-4 3H17c-2 0-4-1-4-3z" fill="'+h+'"/>',
  bun:'<circle cx="24" cy="6.500" r="4.500" fill="'+h+'"/>',
  curls:'<g fill="'+h+'"><circle cx="24" cy="11" r="7"/><circle cx="16.500" cy="14" r="5.500"/><circle cx="31.500" cy="14" r="5.500"/><circle cx="14.500" cy="21" r="4.500"/><circle cx="33.500" cy="21" r="4.500"/></g>',
  scarf:'<path d="M12.500 21c0-9 5-14 11.500-14s11.500 5 11.500 14c0 7 1 12 3 15H9.500c2-3 3-8 3-15z" fill="'+shirt+'"/>'
 }[style]||'';
 const front={
  long:'<path d="M15.500 20c0-7 4-10 8.500-10s8.500 3 8.500 10c-3-1-6-3-8-6-1.500 3-5 5-9 6z" fill="'+h+'"/>',
  bob:'<path d="M15.500 20c-.5-7 3.500-10.500 8.500-10.500S33 13 32.500 20c-1-3-3-4.500-4.500-4.500H20c-2 0-4 1.500-4.500 4.500z" fill="'+h+'"/>',
  bun:'<path d="M15.500 20c0-7 4-10.500 8.500-10.500s8.500 3.500 8.500 10.500c-1.500-4-4-6-8.500-6s-7 2-8.500 6z" fill="'+h+'"/>',
  curls:'<path d="M16 18c1-4 4-5.500 8-5.500s7 1.500 8 5.500l1-5-4-4.500H19L15 13z" fill="'+h+'"/>',
  short:'<path d="M15.300 20c-1-8 3-12 8.700-12s9.700 4 8.700 12c-.7-3-1.700-4.500-3-5.500-3 1-8 1-11.400 0-1.300 1-2.300 2.500-3 5.500z" fill="'+h+'"/>',
  swept:'<path d="M15.300 20c-1.500-8 3-12.500 9.700-12.500 5 0 8.700 4 7.700 12.500-.5-3-1.500-5-3.200-6-3.500 2.500-8 2.500-11.500 1.500-1.500 1-2.200 2.500-2.700 4.500z" fill="'+h+'"/>',
  fade:'<path d="M15.600 17c0-6 3.600-8.600 8.400-8.600s8.400 2.600 8.400 8.600c-1.500-2.500-2.500-3.600-4-3.600h-8.800c-1.500 0-2.500 1.100-4 3.600z" fill="'+h+'"/>',
  scarf:'<path d="M15.200 21c-.4-7 3.300-11 8.800-11s9.200 4 8.800 11c-1-5-4-7-8.800-7s-7.800 2-8.800 7z" fill="'+shirt+'"/>',
  cap:'<path d="M15 17c0-6 4-9.500 9-9.500s9 3.500 9 9.500z" fill="#e0b44a"/><path d="M14 16.500h19c3 0 5 .8 5 2H14z" fill="#b98b2b"/>'
 }[style]||'';
 return '<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="face-'+w+'"><circle cx="24" cy="24" r="24"/></clipPath></defs><g clip-path="url(#face-'+w+')"><path d="M0 0h48v48H0z" fill="#46555b"/>'+back+
  '<path d="M20 28h8v8h-8z" fill="'+s+'"/><path d="M20 30c2.500 2.500 5.500 2.500 8 0v3c-2.500 2-5.500 2-8 0z" fill="#00000026"/><path d="M6 48c0-9 6-13.500 13-14.500 2.500 3 7.500 3 10 0C36 34.500 42 39 42 48z" fill="'+shirt+'"/>'+
  (style==='scarf'?'<path d="M15 25c1 6 4 9 9 9s8-3 9-9l3 8c-3 6-7 8-12 8s-9-2-12-8z" fill="'+shirt+'"/><path d="M15 27c1.500 5 5 7.500 9 7.500s7.500-2.500 9-7.500l1 3c-2 5-5.500 7-10 7s-8-2-10-7z" fill="#00000024"/>':'<path d="M19 33.500 24 39l5-5.500 2 .6-4.500 7.400L24 39l-2.500 2.500-4.500-7.400z" fill="#ffffff40"/><circle cx="15.300" cy="22" r="2" fill="'+s+'"/><circle cx="32.700" cy="22" r="2" fill="'+s+'"/>')+
  '<path d="M15.500 19c0-5.500 3.500-8.500 8.500-8.500s8.500 3 8.500 8.500v3c0 6-4 9.500-8.500 9.500S15.500 28 15.500 22z" fill="'+s+'"/>'+
  (extra==='beard'?'<path d="M15.500 21.500c1 2.500 3 3.500 5 3.300 2-.6 5-.6 7 0 2 .2 4-.8 5-3.300v1.500c0 6-4 9.500-8.500 9.500s-8.500-3.500-8.500-9.500z" fill="'+(style==='bald'&&tone===4||tone?h:'#2d211c')+'"/>':'')+front+
  '<path d="M18.400 18.300q1.700-1 3.300-.2M26.300 18.100q1.700-.8 3.300.2" fill="none" stroke="'+(tone===4||tone===2?'#8d7350':'#2b1f1a')+'" stroke-width="1" stroke-linecap="round"/><circle cx="20.200" cy="21" r="1.150" fill="#1d1714"/><circle cx="27.800" cy="21" r="1.150" fill="#1d1714"/>'+
  '<path d="M21.300 26.700q2.700 2 5.400 0" fill="none" stroke="'+(extra==='beard'?'#f3d9c6':'#7c3f33')+'" stroke-width="1.200" stroke-linecap="round"/>'+
  (extra==='glasses'?'<g fill="#ffffff26" stroke="#1d2427" stroke-width="1"><rect x="16.800" y="18.700" width="6.200" height="4.800" rx="2"/><rect x="25" y="18.700" width="6.200" height="4.800" rx="2"/><path d="M23 20.500h2" fill="none"/></g>':'')+'</g></svg>';
}

// What each specialty does at level 1, and what every further level adds up to
// level 10 and beyond. Each has its own perks: two to choose from at levels 3, 6
// and 9, and one that comes with level 20. A perk is known by its key.
const expansion=0,fleetCare=1,energy=2,service=3;
const staffKinds=[
 {name:'Expansion',icon:'map',from:.2,step:.02,late:.01,does:n=>'Districts and research cost '+n+' less',perks:[
  ['headStart','Head start','car-front','New districts open with 4 cars'],['scout','Scout','map-pinned','Research takes half the rides'],
  ['goodName','Good name','users-round','12% more riders'],['builder','Builder','trending-up','District upgrades cost 30% less'],
  ['freeDistrict','Land deal','map-pin','Every 5th district is free'],['opening','Grand opening','flag','New districts have twice the riders for a week']],
  top:['boomtown','Boomtown','trophy','35% more riders in the whole city']},
 {name:'Fleet',icon:'car-front',from:.15,step:.015,late:.0075,does:n=>'Cars and depots cost '+n+' less',perks:[
  ['tenthCar','Loyal customer','car-front','Every 10th car of a model is free'],['roomy','Tight parking','circle-parking','Depots hold 25% more cars'],
  ['tuneUp','Tune-up','gauge','Cars drive 10% faster'],['sturdy','Built to last','wrench','A quarter of the workshop visits'],
  ['luxury','Dealer','gem','Luxury cars and up cost 25% less'],['showpiece','Showpiece','circle-dollar-sign','Rides pay 8% more']],
  top:['racing','Fast lane','trophy','Every car drives 35% faster']},
 {name:'Energy',icon:'plug-zap',from:.25,step:.025,late:.0125,does:n=>'Plugs, stations and power cost '+n+' less',perks:[
  ['fastPlugs','Fast plugs','zap','Charging takes half the time'],['longRange','Long range','route','Cars go 30% farther on a charge'],
  ['morePlugs','Extra plugs','plug-zap','4 extra plugs at every station'],['nightPower','Night power','moon','From 9\u00a0PM to 6\u00a0AM, power is free and rides pay 20% more'],
  ['dayPower','Day power','sun','From 6\u00a0AM to 4\u00a0PM, power is free and rides pay 10% more'],['fullSpeed','Full of energy','gauge','Cars at least half full drive 15% faster']],
  top:['freePower','Power plant','trophy','Power is always free and every ride pays 20% more']},
 {name:'Service',icon:'circle-dollar-sign',from:.08,step:.005,late:.0075,does:n=>'Rides pay '+n+' more',perks:[
  ['patient','Patience','clock-3','Riders wait twice as long'],['welcome','Welcome','users-round','10% more riders'],
  ['evening','Night out','moon','Rides after 5\u00a0PM pay 20% more'],['longPay','Long haul','route','Rides over 5 miles pay 20% more'],
  ['crowds','Tour guide','landmark','Major places get 40% more visitors'],['vip','VIP','ticket','Rides to or from major places pay 40% more']],
  top:['fiveStars','Five stars','trophy','Every ride pays 25% more']}
];
// Rides it takes to reach each level. The first ten come within a day, the last
// ones take weeks in a small city.
const levelRides=[0,300,1000,2500,6000,13000,26000,50000,90000,160000,230000,330000,480000,700000,1e6,1.4e6,1.9e6,2.6e6,3.6e6,5e6],topLevel=levelRides.length;
const staffLevel=m=>levelRides.findLastIndex(n=>(m.rides||0)>=n)+1;
const ridesLeft=m=>staffLevel(m)<topLevel?levelRides[staffLevel(m)]-(m.rides||0):Infinity;
const strength=({from,step,late},level)=>from+step*(Math.min(10,level)-1)+late*Math.max(0,level-10);
const staffPower=(b,kind)=>b.manager?.kind===kind?strength(staffKinds[kind],staffLevel(b.manager)):0;
const powerText=(kind,level)=>staffKinds[kind].does(+(100*strength(staffKinds[kind],level)).toFixed(1)+'%');

// `picks` holds 0 or 1 for each of the three pairs, and `both` the pair of which
// a manager from level 15 on has the other perk as well.
const perkSpot={};
staffKinds.forEach((k,kind)=>{k.perks.forEach(([key],i)=>{perkSpot[key]=[kind,i>>1,i%2]});perkSpot[k.top[0]]=[kind]});
const secondLevel=15;
const skillLevel=pair=>3*(pair+1);
const skillReady=(m,pair)=>staffLevel(m)>=skillLevel(pair);
function hasSkill(b,key){
 const m=b?.manager,[kind,pair,side]=perkSpot[key];
 if(!m||m.kind!==kind)return false;
 if(pair==null)return staffLevel(m)>=topLevel;
 const pick=m.picks?.[pair];
 return pick!=null&&skillReady(m,pair)&&(pick===side||m.both===pair&&staffLevel(m)>=secondLevel);
}
const skillDue=m=>[0,1,2].find(pair=>skillReady(m,pair)&&m.picks?.[pair]==null)??(staffLevel(m)>=secondLevel&&m.both==null?3:undefined);

// What it all comes to in a city, as something to multiply by.
const staffPrice=(b,kind)=>1-staffPower(b,kind);
const districtDeal=b=>hasSkill(b,'freeDistrict')&&(b.zones.length+1)%5===0?0:staffPrice(b,expansion);
const perkDeal=b=>hasSkill(b,'builder')?.7:1;
const luxuryDeal=(b,t)=>t>=3&&hasSkill(b,'luxury')?.75:1;
const staffFares=b=>(1+staffPower(b,service))*(hasSkill(b,'showpiece')?1.08:1)*(hasSkill(b,'fiveStars')?1.25:1)*(hasSkill(b,'freePower')?1.2:1);
const staffRiders=b=>(hasSkill(b,'goodName')?1.12:1)*(hasSkill(b,'welcome')?1.1:1)*(hasSkill(b,'boomtown')?1.35:1);
const researchPace=b=>(hasSkill(b,'scout')?.5:1)*(ownedProject(9)?.75:1)*rankLess('research');
const staffSpeed=b=>(hasSkill(b,'tuneUp')?1.1:1)*(hasSkill(b,'racing')?1.35:1);
const fullSpeed=c=>c.battery>=.5&&hasSkill(state,'fullSpeed')?1.15:1;
const workshopEvery=()=>hasSkill(state,'sturdy')?40:10;
const repairShare=b=>hasSkill(b,'sturdy')?.25:1;
const fillPace=b=>hasSkill(b,'fastPlugs')?2:1;
const staffRange=b=>hasSkill(b,'longRange')?1.3:1;
const extraPlugs=b=>hasSkill(b,'morePlugs')?4:0;
const visitorPay=1.4,visitorLift=1.4,ridePay=1.2;
const staffVisitors=b=>hasSkill(b,'crowds')?visitorLift:1;
// Riders like clean cars: they pay more while power is free.
const greenPays={nightPower:1.2,dayPower:1.1};
const greenPay=h=>hasSkill(state,powerPerk(h))&&greenPays[powerPerk(h)]||1;
const staffRidePay=(c,miles)=>(hour()>=eveningStart&&hasSkill(state,'evening')?ridePay:1)*(miles>longRide&&hasSkill(state,'longPay')?ridePay:1)*
 greenPay(hour())*(hasSkill(state,'vip')&&(spots().byStop.has(c.pickup)||spots().byStop.has(c.drop))?visitorPay:1);

// The next car costs nothing when it is the tenth of its model, so nobody can
// buy cheap cars to get a dear one. Prices then stop a little earlier on their
// way down, or cars could be sold for more than they cost.
const freeCar=(b,t,extra=0)=>hasSkill(b,'tenthCar')&&((b.bought?.[t]||0)+extra+1)%10===0;
const newCarPrice=(t=0,extra=0)=>freeCar(state,t,extra)?0:carPrice(t,extra);
function countBought(b,t,n=1){
 if(hasSkill(b,'tenthCar'))(b.bought??={})[t]=((b.bought[t]||0)+n)%10;
}

// Twice the riders in a district's first week. `fresh` holds the seconds left.
const openingWeek=7*360;
const freshRiders=(b,z)=>b.fresh?.[z]>0?2:1;
function openWeek(b,z){if(hasSkill(b,'opening'))(b.fresh??={})[z]=openingWeek}
const nextStale=b=>b.fresh?Math.min(...Object.values(b.fresh)):Infinity;
function ageOpenings(b,seconds){
 for(const z in b.fresh)if((b.fresh[z]-=seconds)<=1e-6)delete b.fresh[z];
 if(b.fresh&&!Object.keys(b.fresh).length)delete b.fresh;
}

// Free cars for a new district. They come with their spaces and do not make the
// next car dearer.
const startCars=4;
function giveCars(b,room){
 if(room<startCars)b.depots[0].annex=(b.depots[0].annex||0)+startCars-Math.max(0,room);
 b.startingCars=(b.startingCars??1)+startCars;
}

// Managers from before each specialty had its own perks pick new ones. They
// kept counting rides past the top level, so nobody starts beyond level 10.
function renewStaff(b){
 const m=b?.manager;
 if(!m||m.picks)return;
 if(m.rides>levelRides[9])m.rides=levelRides[9];
 m.picks=[];delete m.skills;
}

// Learning in the city you play. Elsewhere, runCities does it.
function learn(b,rides){
 const m=b.manager;
 if(!m||!rides)return;
 const was=staffLevel(m);
 m.rides=(m.rides||0)+rides;
 if(staffLevel(m)>was){adRates={};levelNews(city().id,m,was)}
}
function levelNews(id,m,was){
 const now=staffLevel(m),pick=[...[0,1,2].map(skillLevel),secondLevel].some(n=>was<n&&now>=n),top=now===topLevel&&m.kind!=null;
 if(!ready||!pick&&!top||menu==='manager'&&sheet.open&&managed===id)return;
 announce({badge:portrait(personIn(m,id)),title:firstName(personIn(m,id))+' reached level '+now,text:top?staffKinds[m.kind].top[3]:'Pick a perk',action:'manager-'+id});
}

// Managers from before there were people get the first one of their city.
const personIn=(m,id)=>m.who??3*id%people.length;
const employed=()=>ownedCities().filter(([,b])=>b.manager).map(([c,b])=>personIn(b.manager,c.id));
// Three people to choose from, each with another specialty.
function candidates(id){
 const busy=employed(),list=[];
 for(let i=0;i<people.length&&list.length<3;i++){
   const w=(3*id+i)%people.length;
   if(!busy.includes(w)&&!list.some(v=>v%4===w%4))list.push(w);
 }
 return list;
}
const ownPart=(m,id)=>({who:personIn(m,id),kind:m.kind,rides:m.rides||0,picks:[...m.picks||[]],both:m.both??null});
// Send a manager to another of your cities. Two trade places. A city left
// without one gives back what it had saved.
function moveManager(from,to){
 const a=branchOf(from),b=branchOf(to),m=a?.manager,other=b?.manager;
 if(!m||!b||a===b)return false;
 improveCities(()=>{
   const mine=ownPart(m,from);
   if(other){Object.assign(m,ownPart(other,to));Object.assign(other,mine)}
   else{
     b.manager={goal:m.goal,share:m.share,fund:0,log:freshLog(),...mine};
     state.balance+=savings(m);delete a.manager;
   }
 });
 adRates={};
 return true;
}
const savings=m=>Math.floor(m.fund+(m.study?.price||0));

// Pages.
let candidate=0,relocating=false;
const levelBar=m=>{const n=staffLevel(m);return n===topLevel?100:100*((m.rides||0)-levelRides[n-1])/(levelRides[n]-levelRides[n-1])};
const levelText=m=>staffLevel(m)===topLevel?'Top level':fmt(Math.ceil(ridesLeft(m)))+' rides to level '+(staffLevel(m)+1);
function personCard(m,id){
 const w=personIn(m,id);
 return '<div class="op-card person">'+portrait(w)+'<div class="detail"><small>'+cityList[id].name+' · Level '+staffLevel(m)+'</small><strong>'+people[w][0]+'</strong>'+(m.kind==null?'':'<small>'+powerText(m.kind,staffLevel(m))+'</small>')+
  '<span class="track"><span id="level-bar" style="width:'+levelBar(m)+'%"></span></span><small id="level-left">'+levelText(m)+'</small></div></div>';
}
const tile=(action,kind,ic,name,text,on)=>button(action,icon(ic)+'<b>'+name+'</b><span>'+text+'</span>','offer '+kind+(on?' chosen':''));
function skillRows(m){
 if(m.kind==null)return '<h3>Pick a specialty</h3><div class="offers">'+staffKinds.map((k,i)=>tile('trait-'+i,'trait',k.icon,k.name,powerText(i,staffLevel(m)))).join('')+'</div>';
 const {perks,top}=staffKinds[m.kind],level=staffLevel(m),next=[0,1,2].find(pair=>!skillReady(m,pair)),due=skillDue(m);
 const passed=level<secondLevel?'':[0,1,2].map(pair=>{const pick=m.picks?.[pair];if(pick==null)return '';const [,name,ic,text]=perks[2*pair+1-pick];return tile('extra-'+pair,'extra',ic,name,text,m.both===pair)}).join('');
 return (skillReady(m,0)?'<h3>'+(due==null||due===3?'Perks':'Pick a perk')+'</h3><div class="offers">'+perks.map(([,name,ic,text],k)=>skillReady(m,k>>1)?tile('skill-'+k,'skill',ic,name,text,m.picks?.[k>>1]===k%2):'').join('')+'</div>':'')+
  (passed?'<h3>One more</h3><div class="offers">'+passed+'</div>':'')+
  (next==null?level<secondLevel?summaryRow('Next perk','Level '+secondLevel):'':summaryRow('Next perk','Level '+skillLevel(next)))+
  (level<topLevel?summaryRow('Level\u00a0'+topLevel,top[3]):'<div class="offers"><div class="offer skill top chosen">'+icon(top[2])+'<b>'+top[1]+'</b><span>'+top[3]+'</span></div></div>');
}
const candidateRows=id=>'<div class="offers people">'+candidates(id).map((w,i)=>button('candidate-'+i,portrait(w)+'<b>'+people[w][0]+'</b><span>'+powerText(w%4,1)+'</span>','offer candidate'+(i===candidate?' chosen':''))).join('')+'</div>';
function moveRows(id){
 const row=button('relocate',icon('route')+'<span class="detail">Move to another city</span>'+icon(relocating?'chevron-down':'chevron-right'),'row quiet');
 return row+(relocating?ownedCities().filter(([c])=>c.id!==id).map(([c,b])=>entry(c.name,b.manager?'Trades places with '+firstName(personIn(b.manager,c.id)):'No manager yet',button('sendto-'+c.id,b.manager?'Swap':'Move','cost'))).join(''):'');
}
function openStaffAction(a,id){
 const b=branchOf(managed),m=b?.manager;
 if(menu!=='manager'||!sheet.open||!b)return false;
 if(a.startsWith('candidate-')){if(candidates(managed)[id]!=null)candidate=id}
 else if(a.startsWith('trait-')){if(m&&m.kind==null&&staffKinds[id])improveCities(()=>{m.who=personIn(m,managed);m.kind=id;m.rides||=0;m.picks||=[]})}
 else if(a.startsWith('skill-')){
   if(!m||m.kind==null||!staffKinds[m.kind].perks[id]||!skillReady(m,id>>1))return true;
   improveCities(()=>{m.picks??=[];for(let i=0;i<id>>1;i++)m.picks[i]??=null;m.picks[id>>1]=id%2});
 }else if(a.startsWith('extra-')){
   if(!m||m.kind==null||staffLevel(m)<secondLevel||m.picks?.[id]==null)return true;
   improveCities(()=>{m.both=id});
 }else if(a==='relocate')relocating=!relocating;
 else if(a.startsWith('sendto-')){
   if(!relocating||!moveManager(managed,id))return true;
   managed=id;relocating=false;toast(firstName(personIn(branchOf(id).manager,id))+' works in '+cityList[id].name+' now');
 }else return false;
 adRates={};if(b===state)fillPorts();
 show('manager');return true;
}
const soundStaff=m=>(m.who===undefined||whole(m.who)&&m.who<people.length)&&(m.kind===undefined||whole(m.kind)&&m.kind<staffKinds.length)&&
 (m.rides===undefined||Number.isFinite(m.rides)&&m.rides>=0)&&(m.picks===undefined||Array.isArray(m.picks)&&m.picks.length<=3&&m.picks.every(k=>k===null||k===0||k===1))&&
 (m.both==null||whole(m.both)&&m.both<3);
const soundOpenings=(b,count)=>[b.fresh,b.bought].every(o=>o==null||typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,n])=>whole(+k)&&Number.isFinite(n)&&n>=0))&&
 Object.keys(b.fresh||{}).every(z=>+z<count);
