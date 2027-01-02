// Special requests. Small jobs that come from what goes on in the city: the
// weather, a game, a district short of cars. The player takes one at a time or
// none. Each city keeps its own in state.asks, on its own clock:
//   offers  up to two to choose from      job   the one that was taken
//   next    when another may be offered   past  the last kinds, for variety
// Saves refer to a kind by its number, so add new ones at the end.
const askKinds=[
 {icon:'snowflake',name:()=>'Snow day',text:a=>'Miss under '+a.need+'% of riders',unit:'missed',worth:1.5,help:()=>['Charging','power']},
 {icon:'cloud-rain',name:()=>'Rainy day',text:a=>'Finish '+fmt(a.need)+' rides in the rain'},
 {icon:'ticket',name:a=>(askPlace(a).show?'Show':'Game')+' at '+askPlace(a).name,text:a=>'Drive '+fmt(a.need)+' people there or back',ride:rideTo},
 {icon:'users-round',name:a=>'Busy day at '+askPlace(a).name,text:a=>'Drive '+fmt(a.need)+' people there or back',ride:rideTo},
 {icon:'plane',name:()=>'Airport rush',text:a=>'Finish '+fmt(a.need)+' airport rides',ride:(a,c)=>c.airport},
 {icon:'map-pin',name:a=>'Help '+districts[a.zone].name,text:a=>'Pick up '+fmt(a.need)+' riders there',help:a=>['Send cars','favor-'+a.zone],ride:(a,c)=>stopZone(c.pickup,c)===a.zone},
 {icon:'moon',name:()=>'Night shift',text:a=>'Finish '+fmt(a.need)+' rides'},
 {icon:'route',name:()=>'Across town',text:a=>'Finish '+fmt(a.need)+' long rides',ride:(a,c)=>c.kind===2||c.kind===3}
];
const askPlace=a=>spots().list[a.place]||city().places[a.place];
function rideTo(a,c){const {byStop}=spots();return byStop.get(c.pickup)===a.place||byStop.get(c.drop)===a.place}
const asksOf=(b=state)=>b.asks??={offers:[],next:0,past:[]};
// Requests wait until the first rush of new things is over.
const asksOpen=()=>fleet.length>=5&&state.zones.length>1;

// What the company has managed lately, for requests it can reach with effort.
function lastDays(value){
 const log=state.reports.slice(0,3),seconds=log.reduce((n,d)=>n+d.seconds,0);
 return seconds<60?0:log.reduce((n,d)=>n+value(d),0)/seconds;
}
const hourPace=value=>15*lastDays(value);
const servedShare=()=>{const taken=lastDays(d=>d.accepted||0),missed=lastDays(d=>d.missed||0);return taken+missed?taken/(taken+missed):.7};
const roundAsk=n=>{const step=n<20?1:n<60?5:n<200?10:10**Math.floor(Math.log10(n)-1)*5;return Math.max(1,Math.round(n/step))*step};
const hourAt=(day,h)=>(day*24+h-9)*15;
// Everything that could be asked for now. `last` is when an offer goes stale.
function possibleAsks(){
 const day=dayAt(),now=state.clock,h=hour(),list=[],share=servedShare(),rides=hourPace(d=>d.rides);
 const add=(kind,from,to,need,more={})=>{if(need>=4)list.push({kind,from:Math.max(from,Math.ceil(now/15)*15),to,need:roundAsk(need),last:Math.min(to-60,from+30),...more})};
 const sky=weatherOn(day),hours=sky.to-Math.max(h,sky.from);
 if(h>=sky.from-10&&h<sky.to){
   const from=hourAt(day,sky.from),to=hourAt(day,sky.to);
   // Snow brings more riders and slower cars. A fleet that is short of cars
   // keeps about 60% of its usual share, one with cars to spare 85%.
   const kept=share*(.61+.24*Math.max(0,(share-.8)/.2));
   if(sky.kind==='snow'&&hours>=5)list.push({kind:0,from:Math.max(from,Math.ceil(now/15)*15),to,need:Math.max(5,Math.min(90,Math.round(100*(1-kept)))),last:to-75});
   if((sky.kind==='rain'||sky.kind==='storm')&&hours>=3)add(1,from,to,rides*hours*.92,{last:Math.min(to-45,from+15)});
 }
 for(const p of spots().list){
   if(!state.zones.includes(p.zone))continue;
   const people=(from,to)=>{let n=0;for(let i=from;i<to;i++)n+=(arriving(p,weekday(),i%24)+leaving(p,weekday(),i%24))/4;return .7*n*appeal(p.zone)*share**1.3};
   if(p.games){
     const start=gameOn(p,weekday());
     if(start!=null&&h<=start-2&&h>=start-10)add(2,hourAt(day,start-2),hourAt(day,start+6),people(start-2,start+5),{place:p.i,last:hourAt(day,start-1)});
   }else if(weekendDay(kindOfDay())||festivalAt(p)||skyAt(hourAt(day,13)).outdoors>1&&openAir(p)){
     const [open,close]=openHours(p);
     if(h<close-6)add(3,hourAt(day,Math.max(h,open)),hourAt(day,close),people(Math.max(h,open),close),{place:p.i,last:hourAt(day,close-6)});
   }
 }
 if(airportOpen()&&!airportLack())add(4,now,now+120,Math.max(4,hourPace(d=>d.journeys?.[4]||0)*8*1.15));
 const worst=worstDistrict();
 if(worst>=0){let n=0;for(let i=0;i<8;i++)n+=marketDemand(worst,now+i*15)/4;if(n>=10)add(5,now,now+120,n*Math.min(.95,1-isShort(worst).share+.13),{zone:worst})}
 if(h>=12&&h<21)add(6,hourAt(day,20),hourAt(day,26),rides*6*(share<.8?.98:.85),{last:hourAt(day,21)});
 if(state.zones.length>7)add(7,now,now+120,hourPace(d=>(d.journeys?.[2]||0)+(d.journeys?.[3]||0))*8*.88);
 return list;
}
// About what a minute of driving brings in, or a day of more riders where
// there are cars to spare for them.
function setReward(a){
 const zone=a.place!=null&&askPlace(a).zone;
 if(zone!==false&&servedShare()>.9&&!state.fresh?.[zone]&&Math.random()<.5)a.riders=zone;
 else a.pay=roundAsk(Math.max(250,60*lastDays(d=>d.fares)*.75)*(askKinds[a.kind].worth||1));
 return a;
}
function offerAsk(){
 const asks=asksOf(),same=(a,b)=>a.kind===b.kind&&a.place===b.place;
 const list=possibleAsks().filter(a=>a.last>state.clock&&!asks.offers.some(b=>same(a,b))&&!asks.past.includes(a.kind));
 if(!list.length)return;
 // What only happens today comes before what can be asked for any day.
 const today=list.filter(a=>a.kind<4),from=today.length&&Math.random()<.8?today:list;
 const pick=setReward(from[Math.floor(Math.random()*from.length)]);
 asks.offers.push(pick);asks.past=[pick.kind,...asks.past].slice(0,2);
 asks.next=state.clock+45;asks.fresh=state.clock+30;
}
// Each hour: end the job that is due, drop stale offers and bring a new one.
function askHour(live){
 const asks=state.asks;
 if(asks?.job&&state.clock>=asks.job.to-1e-6)endAsk(asks.job.kind===0&&asks.job.taken>0&&askMissed(asks.job)<asks.job.need);
 if(asks)asks.offers=asks.offers.filter(a=>a.last>state.clock);
 if(live&&asksOpen()&&asksOf().offers.length<2&&!state.asks.job&&state.clock>=state.asks.next)offerAsk();
}
const askMissed=a=>100*(a.missed||0)/((a.missed||0)+(a.taken||0)||1);
const askOn=a=>a&&state.clock>=a.from-1e-6&&state.clock<=a.to+1e-6;
// The place whose crowd the cars help with now.
const askedPlace=()=>{const a=state.asks?.job;return a?.place!=null&&askOn(a)?a.place:null};
// A ride has ended, or riders were served and missed.
function countAsk(c,riders){
 const a=state.asks?.job;
 if(!a||a.kind===0||!askOn(a)||askKinds[a.kind].ride&&!askKinds[a.kind].ride(a,c))return;
 a.have=Math.min(a.need,(a.have||0)+riders);
 if(a.have>=a.need)endAsk(true);
}
function weighAsk(missed,taken){
 const a=state.asks?.job;
 if(a?.kind===0&&askOn(a)){a.missed=(a.missed||0)+missed;a.taken=(a.taken||0)+taken}
}
let askNews=[];
function endAsk(won){
 const asks=state.asks,a=asks.job;
 delete asks.job;asks.next=state.clock+60;
 if(won){
   if(a.riders!=null)(state.fresh??={})[a.riders]=360;
   else{funds(a.pay);const d=currentDay();d.requests=(d.requests||0)+a.pay}
   asks.done=(asks.done||0)+1;
 }
 askNews.push([a,won,city().id]);
}
function takeAsk(i){
 const asks=asksOf(),a=asks.offers[i];
 if(!a||asks.job||a.last<=state.clock)return;
 asks.offers.splice(i,1);asks.job=a;
 // What begins now counts from now, not from the next full hour.
 if(a.from<=state.clock+15)a.from=state.clock;
 markChange('request');save();show('requests');hud();
}
function dropAsk(){
 const asks=state.asks;
 if(!asks?.job)return;
 delete asks.job;asks.next=state.clock+60;save();show('requests');hud();
}

// The page, the row that leads to it and the chip on the map.
const askName=a=>askKinds[a.kind].name(a),askText=a=>askKinds[a.kind].text(a);
const askReward=a=>a.riders!=null?'Twice the riders in '+districts[a.riders].name+' for a day':money(a.pay);
function askWhen(a){
 if(askOn(a))return 'Until '+atTime(a.to);
 return (dayAt(a.from)>dayAt()?'Tomorrow, ':'')+atTime(a.from)+' – '+atTime(a.to);
}
const askShare=a=>a.kind===0?a.missed||a.taken?Math.min(1,askMissed(a)/a.need):0:(a.have||0)/a.need;
const askSoFar=a=>!askOn(a)?'Starts '+atTime(a.from):a.kind===0?(a.missed||a.taken?Math.round(askMissed(a)):0)+'% missed':fmt(a.have||0)+' of '+fmt(a.need);
const askIcon=a=>icon(a.place!=null&&city().places[a.place].icon||askKinds[a.kind].icon);
const askTop=a=>'<span class="symbol">'+askIcon(a)+'</span><div><h3>'+askName(a)+'</h3><p>'+askText(a)+'</p></div>';
const askStamp=()=>JSON.stringify([state.asks?.offers.map(a=>[a.kind,a.place,a.to]),state.asks?.job?.to,askOn(state.asks?.job),hour()]);
function requestsPanel(){
 const asks=asksOf(),a=asks.job;asks.fresh=0;
 let html='';
 if(a){
   const help=askKinds[a.kind].help?.(a);
   html+='<section class="request now'+(a.kind===0?' limit':'')+'">'+askTop(a)+'<div class="track"><span id="ask-bar"></span></div><div class="ask-line"><b id="ask-far"></b><span>'+askWhen(a)+'</span></div><p class="reward">'+askReward(a)+'</p><div class="pair">'+(help?button(help[1],help[0],'plain'):'')+button('dropask','Drop it','plain')+'</div></section>';
 }
 if(asks.offers.length)html+=(a?'<h3>After this one</h3>':'')+asks.offers.map((o,i)=>'<section class="request">'+askTop(o)+'<div class="ask-line"><b class="reward">'+askReward(o)+'</b><span>'+askWhen(o)+'</span></div>'+(a?'':button('takeask-'+i,'Take it'))+'</section>').join('');
 else if(!a)html+='<div class="empty">'+icon('ticket')+'<b>'+(asksOpen()?'No requests right now':'Needs 5 cars and 2 districts')+'</b></div>';
 return html;
}
function requestsRow(){
 const {offers=[],job}=state.asks||{};
 return button('requests',icon('ticket')+'<span class="detail">Requests</span><b id="ask-row">'+(job?askSoFar(job):offers.length?offers.length+' new':'')+'</b>'+icon('chevron-right'),'row quiet');
}
function updateRequests(){
 const asks=state.asks,a=asks?.job,chip=$('request-chip'),fresh=!a&&asks?.offers.length&&state.clock<asks.fresh;
 chip.hidden=!a&&!fresh;
 if(!chip.hidden){
   setText(chip.querySelector('b'),a?askSoFar(a)+' · '+(a.place!=null?askPlace(a).name:askName(a)):'New request · '+askName(asks.offers.at(-1)));
   chip.querySelector('.track').hidden=!a;
   chip.classList.toggle('limit',a?.kind===0);
   if(a)chip.querySelector('.track span').style.width=100*askShare(a)+'%';
 }
 if(ready&&askNews.length){
   const news=askNews;askNews=[];
   for(const [n,won,id] of news)if(id===city().id){
     if(won)announce({badge:'<span class="symbol">'+askIcon(n)+'</span>',title:'Request done',text:n.pay?'+'+money(n.pay):askReward(n),action:'requests'});
     else toast(askName(n)+' is over · '+askSoFar(n));
   }
 }
 if(!sheet.open)return;
 if(menu==='stats'&&$('ask-row'))setText($('ask-row'),a?askSoFar(a):asks?.offers.length?asks.offers.length+' new':'');
 if(menu!=='requests')return;
 if(sheet.dataset.asks!==askStamp()&&!pressing){show('requests');return}
 if(a){setText($('ask-far'),askSoFar(a));$('ask-bar').style.width=100*askShare(a)+'%'}
}
const soundAsks=(b,id)=>{
 const s=b.asks,places=cityList[id].places||[],count=cityList[id].neighbors.length;
 const sound=a=>!!a&&typeof a==='object'&&whole(a.kind)&&a.kind<askKinds.length&&[a.from,a.to,a.last,a.need].every(Number.isFinite)&&a.need>0&&a.to>a.from&&
  (a.kind===2||a.kind===3?whole(a.place)&&a.place<places.length:a.place===undefined)&&(a.kind===5?whole(a.zone)&&a.zone<count:a.zone===undefined)&&
  (a.riders===undefined?Number.isFinite(a.pay)&&a.pay>0:whole(a.riders)&&a.riders<count)&&[a.have,a.missed,a.taken].every(n=>n===undefined||Number.isFinite(n)&&n>=0);
 return s===undefined||!!s&&Array.isArray(s.offers)&&s.offers.length<=2&&s.offers.every(sound)&&(s.job===undefined||sound(s.job))&&Number.isFinite(s.next)&&Array.isArray(s.past)&&s.past.every(whole);
};
