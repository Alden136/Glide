// The week, and the big places that draw crowds. Riders head to a place when
// it opens and need a ride home later. Each city lists its own in `places`.
// Their order is kept, because a day's report refers to them by number.
const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// Clock zero is 9 AM on a Thursday, and the day turns at midnight.
const weekday=(clock=state.clock)=>(Math.floor((clock+135)/360)+3)%7;
const shortDay=day=>dayNames[day].slice(0,3);
const weekendDay=day=>day>4;
// Local peaks that only happen on workdays.
const workPeak=/commut|school|office|train riders|class|campus arrivals|high\b|tech shifts|workshop/i;
const quietDay=[.96,.96,.98,1,1,1,1];
// How a district's requests rise and fall through a day. An average day of
// the week, for estimates, is numbered -1.
function localDemand(id,h=hour(),day=wholeDay?-1:weekday(),c=city()){
 if(day<0){let sum=0;for(let d=0;d<7;d++)sum+=localDemand(id,h,d,c);return sum/7}
 const peak=c.peaks[id],off=weekendDay(day),fun=c.nightlife.includes(id),hub=c.hubs.includes(id);
 if(peak&&inHours(h,peak[0])&&!(off&&(peak[3]??=workPeak.test(peak[2]))))return peak[1]*quietDay[day];
 if(h>=20)return day===4||day===5?(fun?1.7:.72):fun?1.38:.55; // Friday and Saturday nights
 if(h<6)return off&&h<3?(fun?1.2:.7):off?.5:.55;
 if(!off)return quietDay[day]*([7,8,16,17,18].includes(h)?hub?1.48:1.22:1);
 return h<9?.75:h<10?1:h<16?1.28:hub?1.5:1.26;
}

// Some districts fill up with people from colder places in winter and empty in
// summer. It evens out over a year, so estimates leave it out.
const snowbirdYear=[1.15,.6,.85,1.4]; // from spring
const getawayYear=[.9,1.8,.9,.4]; // the East End of Long Island fills up in summer
const seasonGain=(id,clock=state.clock)=>{const year=wholeDay?null:city().snowbirds?.includes(id)?snowbirdYear:city().getaways?.includes(id)?getawayYear:null;return year?year[seasonOf(dayAt(clock))]:1};
// Summer weekends: 1 while people drive out, from Friday afternoon to Saturday
// noon, and -1 when they come back on Sunday afternoon.
function getawayFlow(clock=state.clock){
 if(wholeDay||!city().getaways||seasonOf(dayAt(clock))!==1)return 0;
 const day=weekday(clock),h=(9+Math.floor(clock/15))%24;
 return day===4&&h>=13||day===5&&h<12?1:day===6&&h>=12?-1:0;
}

// Hours of the day and how full they are, then the days from Monday.
const crowdKinds={
 flights:{open:[4,24],go:{4:.8,5:1,6:1,7:.8,8:.6,9:.6,10:.6,11:.6,12:.6,13:.6,14:.7,15:.8,16:1,17:.9,18:.7,19:.5,20:.4,21:.3},leave:{7:.4,8:.6,9:.7,10:.8,11:.7,12:.7,13:.7,14:.7,15:.8,16:.9,17:1,18:1,19:1,20:.9,21:.8,22:.7,23:.5},days:[.8,.6,.6,.8,1,.7,1]},
 trip:{open:[9,18],go:{9:.7,10:1,11:1,12:.8,13:.6,14:.3},leave:{11:.2,12:.4,13:.5,14:.7,15:1,16:1,17:.7},days:[.45,.45,.5,.5,.6,1,1]},
 shops:{open:[10,21],go:{10:.5,11:.8,12:.9,13:1,14:1,15:.8,16:.7,17:.7,18:.5,19:.3},leave:{12:.5,13:.6,14:.8,15:.9,16:1,17:1,18:.9,19:.7,20:.6},days:[.5,.5,.5,.55,.75,1,.8]},
 outdoors:{open:[6,20],go:{6:.6,7:.9,8:1,9:1,10:.7,11:.4,15:.4,16:.4},leave:{9:.5,10:.9,11:1,12:1,13:.7,14:.5,18:.5,19:.4},days:[.3,.3,.3,.3,.45,1,1]},
 campus:{open:[7,22],go:{7:.6,8:1,9:1,10:.6,11:.4,12:.4,13:.4,17:.7,18:.5},leave:{10:.3,11:.5,12:.9,13:.7,14:.7,15:.9,16:.6,17:.3,20:.5,21:.9},days:[1,1,1,1,.6,.2,.08]},
 // Ships come in at dawn and sail in the afternoon, most of them on weekends.
 cruises:{open:[7,16],go:{9:.3,10:.7,11:1,12:1,13:.8,14:.4,15:.1},leave:{7:.6,8:1,9:1,10:.6,11:.2},days:[.75,.35,.35,.5,.85,1,1]},
 // Bars and stages. Hours past 24 are after midnight, still the same night.
 nights:{open:[17,26],go:{17:.3,18:.5,19:.7,20:.9,21:1,22:.9,23:.6},leave:{21:.2,22:.4,23:.6,0:.8,1:1,2:.9},days:[.3,.35,.4,.6,1,1,.4]},
 // Everyone comes to see the same thing at sunset.
 dusk:{open:[17,22],go:{17:.6,18:1,19:.5},leave:{19:.2,20:1,21:.5},days:[.5,.5,.5,.6,.8,1,1]}
};
// A day with hardly anyone there, like Sunday at a college.
const quietAt=(p,day)=>crowdKinds[p.kind].days[day]<.25;
// Some stay open longer than most of their kind.
function openHours(p){
 const {open:[from,to]}=crowdKinds[p.kind],until=p.until||to;
 return festivalAt(p)?[Math.min(from,festivalDay.open[0]),Math.max(until,festivalDay.open[1])]:[from,until];
}
const openAt=(p,h)=>{const [from,to]=openHours(p);return h>=from&&h<to||h<to-24};
// Festivals. A city can have some every year, each for a few days at some of
// its places. They bring their own crowd on top of the usual one. `from` counts
// days from the first Monday of spring.
const festivalDay={open:[11,23],go:{11:.5,12:.8,13:1,14:.9,15:.7,16:.5,17:.4,18:.3},leave:{15:.1,17:.2,18:.3,19:.4,20:.6,21:.9,22:1}};
const yearDay=day=>(day+3)%28;
const festivalOn=(day=dayAt(),c=city())=>c.festivals?.find(f=>yearDay(day)>=f.from&&yearDay(day)<f.from+f.days);
// A public holiday closes offices and schools. Riders and traffic are then
// those of a Sunday, and people have time for the sights. Games keep to the
// real day of the week.
const dayOff=(clock=state.clock,c=city())=>!wholeDay&&!!festivalOn(dayAt(clock),c)?.off;
const kindOfDay=(clock=state.clock,c=city())=>dayOff(clock,c)?6:weekday(clock);
const freeTime=(p,day)=>{const days=crowdKinds[p.kind]?.days;return days&&day===weekday()&&dayOff()?days[6]/days[day]:1};
// An average day has none.
function festivalAt(p){const f=wholeDay?null:festivalOn();return f?.places.includes(p.i)?f:null}
const festivalFlow=(p,way,day,h)=>day===weekday()?(festivalAt(p)?.crowd||0)*(festivalDay[way][h]||0):0;
// Hours counted from the start of a game.
const gameFlow={go:{'-2':.6,'-1':1,0:.4},leave:{2:.25,3:1,4:.4}};
const gameOn=(p,day)=>p.games?.find(g=>g[0]===day)?.[1];
function flow(p,way,day,h){
 if(p.games){const start=gameOn(p,day);return start==null?0:gameFlow[way][h-start]||0}
 const kind=crowdKinds[p.kind];
 return (kind[way][h]||0)*kind.days[h<kind.open[1]-24?(day+6)%7:day];
}
// Riders a minute on their way there, and waiting there for a ride home.
const arriving=(p,day=weekday(),h=hour())=>visitorGain(p.i)*sunSeekers(p,day,h)*p.size*(freeTime(p,day)*flow(p,'go',day,h)+festivalFlow(p,'go',day,h));
const leaving=(p,day=weekday(),h=hour())=>visitorGain(p.i)*sunSeekers(p,day,h)*(freeTime(p,day)*usualLeaving(p,day,h)+p.size*festivalFlow(p,'leave',day,h));
// Before the visitors that a finished goal brings.
const usualLeaving=(p,day,h)=>p.size*flow(p,'leave',day,h);

// The places of this city with the curbs that serve them. The nearest curb is
// in the data, and up to three more close to it share the crowd.
let spotsFor=null,spotData=null;
function spots(){
 if(spotsFor===stops&&spotData)return spotData;
 const list=[],byZone=[],byStop=new Map();
 for(const [i,place] of (city().places||[]).entries()){
   if(!stops[place.stop])return {list:[],byZone:[],byStop,usual:{}}; // the map is not here yet
   const zone=stops[place.stop].zone,[x,y]=stops[place.stop].point,away=id=>Math.hypot(stops[id].point[0]-x,stops[id].point[1]-y);
   const curbs=districts[zone].stationIds.filter(id=>!byStop.has(id)&&away(id)<450).sort((a,b)=>away(a)-away(b)).slice(0,4);
   const p={...place,i,zone,curbs};
   curbs.forEach(id=>byStop.set(id,i));
   list.push(p);(byZone[zone]??=[]).push(p);
 }
 spotsFor=stops;
 return spotData={list,byZone,byStop,usual:{}};
}
function crowdIn(z,day,h,crowd=leaving){
 const here=spots().byZone[z];
 if(!here)return 0;
 if(day<0){let sum=0;for(let d=0;d<7;d++)sum+=crowdIn(z,d,h,crowd);return sum/7}
 return here.reduce((sum,p)=>sum+crowd(p,day,h),0);
}
// Visitors were always part of their district's riders. They only gather
// at certain hours and days now, so its other riders are that many fewer.
function usualVisitors(z){
 const {byZone,usual}=spots();
 if(!byZone[z])return 0;
 if(usual[z]==null){let sum=0;for(let h=0;h<24;h++)sum+=crowdIn(z,-1,h,usualLeaving);usual[z]=Math.min(city().demand[z]*.6,sum/24)}
 return usual[z];
}
// How much a car should favor a curb because a crowd is waiting there.
function crowdPull(stop){
 const {byZone,byStop,list}=spots(),z=stops[stop].zone;
 if(!byZone[z])return 0;
 const i=byStop.get(stop),out=i==null?0:leaving(list[i]);
 return out?2600*Math.min(1,out/Math.max(1,crowdIn(z,weekday(),hour())))*Math.min(1,2*out/Math.max(1,demand(z))):0;
}
// Some riders in any open district are off to one of these places.
function chooseVisit(origin,from){
 const at=spots().byStop.get(from);
 let sum=0;const going=[];
 for(const p of spots().list){
   if(p.i===at||hops[origin]?.[p.zone]==null||!state.zones.includes(p.zone))continue;
   const n=arriving(p);
   // Someone nearby is likelier to go.
   if(n){going.push([p,n/(1+hops[origin][p.zone])]);sum+=n}
 }
 // They come from all over town, so a few districts send only some of them.
 const town=Math.sqrt(totalDemand()*city().demand.reduce((a,b)=>a+b));
 if(!sum||Math.random()>=Math.min(.3,sum/Math.max(1,town)))return null;
 let r=Math.random()*going.reduce((n,[,w])=>n+w,0);
 return (going.find(([,n])=>(r-=n)<0)||going.at(-1))[0];
}
// Event Shuttles. Cars drive to a place while its crowd is leaving. Those with
// nothing to do set off an hour ahead. A request does this for its own place.
const hasShuttles=i=>level(43)||askedPlace()===i;
let shuttles={at:null};
function shuttlesTo(p){
 const at=Math.floor(state.clock);
 if(shuttles.at!==at||shuttles.fleet!==fleet){
   shuttles={at,fleet,by:{}};
   const {byStop}=spots();
   for(const c of workingCars||fleet){const i=c.power==='moving'?byStop.get(c.drop):null;if(i!=null)shuttles.by[i]=(shuttles.by[i]||0)+1}
 }
 return shuttles.by[p.i]||0;
}
const crowdLeaves=(p,later=0)=>{
 const day=weekday(state.clock+later),h=(9+Math.floor((state.clock+later)/15))%24;
 return flow(p,'leave',day,h)>=(p.games?1:.9)||festivalFlow(p,'leave',day,h)>1;
};
function sendShuttle(c,from,idle=false){
 if(!level(43)&&askedPlace()==null||state.autoMoves===false||c.justMoved)return false;
 const home=stops[from].zone;
 let best,near=Infinity;
 for(const p of spots().list){
   const steps=hops[home]?.[p.zone];
   if(steps==null||!hasShuttles(p.i)||!state.zones.includes(p.zone)||p.curbs.includes(from)||steps>=near||!idle&&steps>3)continue;
   if(!(crowdLeaves(p)?state.queue[p.zone]>=1:idle&&crowdLeaves(p,15)))continue;
   if(shuttlesTo(p)>=Math.max(1,Math.ceil(state.cars*.03)))continue;
   best=p;near=steps;
 }
 if(!best||!moveInto(c,from,best.zone,idle?45:15,best.curbs))return false;
 shuttles.by[best.i]=(shuttles.by[best.i]||0)+1;
 return true;
}
// With Event Shuttles, a car already at the curb of a crowd takes riders there.
function crowdHere(stop){
 const i=spots().byStop.get(stop);
 return i!=null&&hasShuttles(i)&&state.queue[stops[stop].zone]>=1&&leaving(spots().list[i])>0;
}
// Others at the same curb get in too, for the same ride.
function fillSeats(c){
 const i=spots().byStop.get(c.pickup),z=stops[c.pickup].zone;
 if(i==null||!hasShuttles(i)||!leaving(spots().list[i])||c.intercity||c.corporate||c.call>1)return false;
 const extra=Math.min(1+level(43),Math.floor(state.queue[z]));
 if(extra<1)return false;
 state.queue[z]-=extra;served(z,extra);
 c.pool={extra,fraction:0,point:stops[c.pickup].point,zone:z};
 const full=passengerFare({model:c.model,drop:c.drop},c.miles,tier(z)===2,z!==stops[c.drop].zone,z),paid=Math.round(full*(1-adCut(z)));
 creditAds(z,extra,adRiders(z,extra),full,paid);
 c.fare+=extra*paid;
 return true;
}
function recordVisits(c,d,riders){
 const {byStop}=spots(),a=byStop.get(c.pickup),b=byStop.get(c.drop);
 for(const i of a===b?[a]:[a,b])if(i!=null){
   const row=(d.places??={})[i]??=[0,0];
   row[0]+=riders;row[1]+=c.fare;
 }
}
// While playing: say when a festival opens and when a stadium empties.
function announceCrowds(){
 const fest=festivalOn();
 if(fest&&hour()===festivalDay.open[0]-1&&fest.places.some(i=>state.zones.includes(spots().list[i]?.zone))){toast(fest.name+' opens at '+hourText(festivalDay.open[0]));playSound('event')}
 for(const p of spots().list)if(p.games&&state.zones.includes(p.zone)&&gameOn(p,weekday())===hour()-3){
   toast((p.show?'Show':'Game')+' over at '+p.name+' · Crowd heading home');playSound('event');celebrate(p);return;
 }
}

// Pages and pins.
function placeStatus(p){
 const day=weekday(),h=hour(),out=flow(p,'leave',day,h),into=flow(p,'go',day,h);
 if(p.games){
   const start=gameOn(p,day),game=p.show?'Show':'Game';
   if(start!=null&&h<start+5)return out>=.4?'Crowd heading home':h>=start?game+' on now':into?'Fans arriving':game+' today, '+hourText(start);
   for(let d=1;d<8;d++){const next=gameOn(p,(day+d)%7);if(next!=null)return 'Next '+game.toLowerCase()+' '+(d===1?'tomorrow':dayNames[(day+d)%7])+', '+hourText(next)}
 }
 const {go,leave}=crowdKinds[p.kind],open=openHours(p),fest=festivalAt(p);
 if(!openAt(p,h))return 'Opens '+hourText(open[0]);
 if(fest&&h<open[1])return festivalDay.leave[h]>=.9?'Crowd heading home':fest.name+' · Until '+hourText(open[1]);
 if(p.kind==='dusk'&&playing(p))return p.on||'Bats are flying';
 if(quietAt(p,day))return 'Quiet today';
 return leave[h]>=.9?'Crowd heading home':go[h]>=.9?'Crowd arriving':'Open until '+hourText(open[1]);
}
// Hours until the next big crowd wants to go home, within a day.
function nextCrowd(p){
 const big=i=>{const clock=state.clock+15*i,day=weekday(clock),h=(hour()+i)%24;return p.games?flow(p,'leave',day,h)===1:!quietAt(p,day)&&crowdKinds[p.kind].leave[h]>=.9};
 if(big(0))return 0;
 for(let i=1;i<24;i++)if(big(i))return i;
 return -1;
}
const placeOpen=p=>state.zones.includes(p.zone);
const placeRow=p=>button('place-'+p.i,'<span class="symbol'+(placeOpen(p)?' lit':'')+'">'+icon(p.icon)+'</span><span class="detail"><b>'+p.name+'</b><small'+(placeOpen(p)?' data-place="'+p.i+'"></small>':'>In '+byName(p.zone)+'</small>')+'</span>'+(partnerLevel(p.i)?'<span class="gain">+'+partnerPercent(partnerLevel(p.i))+'%</span>':'')+icon(placeOpen(p)?'chevron-right':'lock-keyhole'),'row');
function placesPanel(){
 const list=[...spots().list].sort((a,b)=>placeOpen(b)-placeOpen(a)||b.size-a.size);
 return districtPages('places')+list.map(placeRow).join('');
}
const placeOffers=z=>{
 const here=spots().byZone[z];
 return here?'<div class="offers spots">'+here.map(p=>button('place-'+p.i,icon(p.icon)+'<b>'+p.name+'</b><span data-place="'+p.i+'"></span>','offer')).join('')+'</div>':'';
};
const placeIcons=z=>spots().byZone[z]?'<span class="has">'+spots().byZone[z].map(p=>icon(p.icon)).join('')+'</span>':'';
function placePanel(i){
 const p=spots().list[i],today=weekday(),open=placeOpen(p);
 const hours=Array.from({length:24},(_,h)=>arriving(p,today,h)+leaving(p,today,h)),top=Math.max(1,...hours);
 const days=dayNames.map((_,d)=>{let n=0;for(let h=0;h<24;h++)n+=leaving(p,d,h);return n}),most=Math.max(...days);
 const next=nextCrowd(p);
 return '<p data-place="'+i+'"></p><div class="place-top">'+(open?'<div class="specs">'+spec('place-out','','leaving a minute')+spec('place-rides','','rides today')+spec('place-fares','','fares today')+'</div>':'')+'<div id="place-art"></div></div>'+
 '<div class="offers">'+(open?partnerTile(i)+offer('crowd-'+i,'navigation','Send cars',next<0?'For a few hours':next?'Crowd leaves at '+hourText((hour()+next)%24):'Crowd is leaving now')+
  offer('district-'+p.zone,'map-pin',byName(p.zone),'See the district'):offer('zone-'+p.zone,'lock-keyhole',byName(p.zone),'Open this district to serve it'))+'</div>'+
 (Math.max(...hours)?'<div class="hours" role="img" aria-label="Crowds by hour today">'+hours.map(v=>'<i style="height:'+Math.max(6,100*v/top)+'%"></i>').join('')+'</div><div class="hour-now"><span id="hour-now"></span></div>':'')+
 '<div class="week">'+days.map((n,d)=>'<div class="'+(d===today?'now':'')+'"><i><i style="height:'+Math.round(100*n/most)+'%"></i></i><b>'+shortDay(d)+'</b>'+(p.games?'<small>'+(gameOn(p,d)==null?'':hourText(gameOn(p,d)))+'</small>':'')+'</div>').join('')+'</div>';
}
function updatePlaces(){
 sheet.querySelectorAll('[data-place]').forEach(el=>setText(el,placeStatus(spots().list[el.dataset.place])));
 if(menu!=='place'||!sheet.open)return;
 const p=spots().list[zoneId],row=currentDay().places?.[zoneId]||[0,0];
 // In full color even where its district is still closed.
 const [key,m]=placeModel(p,{...placeLook(p),yours:true}),art=$('place-art');
 if(art.dataset.model!==key){art.dataset.model=key;art.innerHTML=m.svg}
 art.classList.toggle('lively',lively());
 if($('place-out')){setText($('place-out'),fmt(Math.round(appeal(p.zone)*leaving(p))));setText($('place-rides'),fmt(row[0]));setText($('place-fares'),short(row[1]))}
 markHour();
 markPrices();
}
function sendToPlace(i){
 const p=spots().list[i];
 if(!p||!placeOpen(p))return;
 const next=nextCrowd(p);
 openStrategy(p.zone,next>0?(hour()+next)%24:-1,next<0?1:2);
}
// A game lasts three hours. The bats come out as it gets dark.
function playing(p,day=weekday(),h=hour()){
 if(p.kind==='dusk')return h===19||h===20;
 if(day===weekday()&&festivalAt(p))return h>=festivalDay.open[0]&&h<festivalDay.open[1];
 const start=p.games&&gameOn(p,day);
 return start!=null&&h>=start&&h<start+3;
}
// Its lights are on during its hours, or while a game lasts.
function placeLit(p,day=weekday(),h=hour()){
 if(p.games){const start=gameOn(p,day);return start!=null&&h>=start-2&&h<start+4}
 return openAt(p,h);
}
// How a place looks right now, which is what its model is drawn from.
const placeLook=p=>({light:garageLight(),open:placeLit(p),yours:placeOpen(p),partner:!!partnerLevel(p.i),playing:playing(p)});
const lookKey=(p,look=placeLook(p))=>[p.look,...Object.values(look)].join();
const sightCache=new Map();
function placeModel(p,look=placeLook(p)){
 const key=lookKey(p,look);
 if(!sightCache.has(key))sightCache.set(key,sightModel(p.look,look));
 return [key,sightCache.get(key)];
}
function dressPlace(p){
 const [key,m]=placeModel(p);
 p.model=m;p.el.dataset.model=key;p.el.firstChild.innerHTML=m.svg;
}
// Models take a moment to draw. When the light changes they take turns, those
// in sight first, so that the map keeps moving.
let undressed=0;
function dressNext(){
 undressed=0;
 const old=spots().list.filter(p=>p.el?.isConnected&&p.el.dataset.model!==lookKey(p)).sort((a,b)=>a.el.hidden-b.el.hidden);
 if(old[0])dressPlace(old[0]);
 if(old[1])undressed=old[1].el.hidden?setTimeout(dressNext,120):requestAnimationFrame(dressNext);
}
function placePlacePins(boxes,later){
 const k=view.k,off=fewLabels()||k<.045||metroOn()&&k<.06;
 for(const p of [...spots().list].sort((a,b)=>placeOpen(b)-placeOpen(a)||b.size-a.size)){
   if(!p.el?.isConnected){
     p.el=document.createElement('button');p.el.className='place-pin';p.el.dataset.action='place-'+p.i;
     p.el.append(document.createElement('span'));p.el.insertAdjacentHTML('beforeend','<i>'+icon('users-round')+'</i>');
     $('districts').append(p.el);
   }
   const yours=placeOpen(p),[sx,sy]=screen(...p.at),near=!off&&sx>-200&&sx<width+200&&sy>-200&&sy<height+200;
   if(p.el.dataset.model!==lookKey(p)){
     if(near&&!(later&&p.el.dataset.model))dressPlace(p);else if(!fewLabels())undressed||=setTimeout(dressNext,0);
   }
   if(!near){p.el.hidden=true;continue}
   const m=p.model,w=Math.max(29,Math.min(92,20+k*200))*m.scale,h=w*m.tall,x=sx+w*(.5-m.x);
   const y=x<-w||x>width+w||sy<-h||sy>height+h?null:freeSpot(x,sy+h/2-w*m.y,w/2-2,h/2-2,boxes);
   p.el.hidden=y==null||x<w*.4||x>width-w*.4||y<h*.4||y>height-h*.4;
   if(p.el.hidden)continue;
   boxes.push([x,y,w/2-2,h/2-2]);
   p.el.className='place-pin'+(yours?flow(p,'leave',weekday(),hour())+festivalFlow(p,'leave',weekday(),hour())>=.4?' busy':'':' closed')+(partnerLevel(p.i)?' partner':'');
   putPin(p.el,x,y,w,h);
   p.el.setAttribute('aria-label',p.name+', '+placeStatus(p));
 }
}

// The next festival of this city, for the forecast.
function festivalPanel(){
 const list=city().festivals,now=dayAt();
 if(!list)return '';
 const away=f=>{const on=yearDay(now)-f.from;return on>=0&&on<f.days?-on:(f.from-yearDay(now)+28)%28},f=[...list].sort((a,b)=>away(a)-away(b))[0],first=away(f),last=first+f.days-1;
 const name=d=>dayNames[(weekday()+d)%7],weeks=Math.floor((now+first+3)/7)-Math.floor((now+3)/7);
 const when=(f.days<2?!first?'Today':first===1?'Tomorrow':weeks<2?(weeks?'Next week, ':'')+name(first):'In '+first+' days':!last?'Last day':first<=0?'Until '+name(last):first===1?'Tomorrow to '+name(last):weeks<2?(weeks?'Next week, ':'')+name(first)+' to '+name(last):'In '+first+' days')+(f.off?' · Offices closed':'');
 return '<section class="next-sky festival" data-sky="festival"><h3>'+f.name+'</h3><p>'+when+'</p><div class="offers spots">'+f.places.map(i=>spots().list[i]).filter(Boolean).map(p=>button('place-'+p.i,icon(p.icon)+'<b>'+p.name+'</b>','offer')).join('')+'</div></section>';
}
