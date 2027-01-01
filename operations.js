// One service day starts at the game's 9 AM opening time. Persist seven
// finished days plus the current one. Events are counted in simulation time.
const emptyWindow=()=>({fares:0,empty:0,pickups:{},seconds:0});
const newDay=clock=>({day:Math.floor(clock/360),start:clock,seconds:0,cars:state.cars,zones:state.zones.length,
  rides:0,fares:0,power:0,bonus:0,subs:0,empty:0,loaded:0,wait:0,queue:0,charge:0,heading:0,moving:0,service:0,trip:0,
  pickups:{},queues:{},returns:{},hours:{},missedIn:{},acceptedIn:{},changes:[]});
function currentDay(){
 const log=state.reports??=[];
 if(!log.length||log[0].day!==Math.floor(state.clock/360)){
   log.unshift(newDay(state.clock));log.length=Math.min(log.length,8);
 }
 return log[0];
}
const sumValues=o=>Object.values(o).reduce((a,b)=>a+b,0);
const increase=(o,z,n)=>o[z]=(o[z]||0)+n;
const totalTime=d=>d.wait+d.queue+d.charge+d.heading+d.moving+d.service+d.trip;
const earned=d=>d.fares+d.bonus+d.subs+(d.grant||0)+(d.requests||0)+(d.dividends||0)+(d.parking||0)-(d.expenses||0)-(d.marketing||0);
const byName=z=>+z===-1?'DEN':+z<=-1000?farZoneName(+z):+z<-1?crossings[-2-z]?.farName:districts[z].name;
function markChange(label){
 const d=currentDay();
 if(!d.changes.includes(label))d.changes.push(label);
}
function recordMotion(c,before,after,d,h,run){
 const miles=after-before;
 const empty=c.power?miles:Math.min(after,c.emptyMiles)-Math.min(before,c.emptyMiles);
 d.empty+=empty;h.empty+=empty;d.loaded+=miles-empty;
 if(run)run.empty+=empty;
}
// Passengers count on boarding. Completed rides and fares count at drop-off.
function recordBoards(c,prev,d,h,run){
 const first=c.arrival+c.board;
 function board(z,n){
   increase(d.pickups,z,n);increase(h.pickups,z,n);
   if(run)increase(run.pickups,z,n);
 }
 const z=stopZone(c.pickup,c);
 if(prev<first&&c.p>=first)board(z,1);
 if(c.pool){
   const extra=first+(c.curb-first)*((1-c.dwell)*c.pool.fraction+c.dwell);
   if(prev<extra&&c.p>=extra)board(c.pool.zone??z,c.pool.extra);
 }
}
function historicalWindow(start,len){
 const base=Math.floor(start/15)-24,prev=emptyWindow();
 for(let i=base;i<base+len;i++){
   const h=state.reports.find(d=>d.day===Math.floor(i/24))?.hours[i];
   if(!h||h.seconds<14.9999)return null;
   prev.seconds+=h.seconds;prev.fares+=h.fares;prev.empty+=h.empty;
   for(const [z,n] of Object.entries(h.pickups))increase(prev.pickups,z,n);
 }
 return prev;
}
function endPriority(cancelled=false){
 const p=state.plan;
 if(!p)return;
 if(p.run&&p.run.seconds>0){
   state.lastPlan={...p.run,z:p.z,start:p.start,end:state.clock,cancelled,
     prior:cancelled?null:historicalWindow(p.start,p.length)};
 }
 for(const c of fleet)c.dispatchAt=undefined;
 state.recapReady=!cancelled;
 if(p.repeat&&!cancelled){
   p.start+=360;p.end+=360;p.run=null;p.prepared=0;
 }else state.plan=null;
}
function syncPriority(){
 const p=state.plan;
 if(!p)return;
 if(state.clock>=p.end)endPriority();
 if(state.plan&&state.clock>=p.start&&!p.run)p.run={...emptyWindow(),sent:0,staged:p.prepared||0};
}
function assigned(p){
 if(!p)return 0;
 let count=0;
 for(const c of workingCars||fleet)if(c.dispatchAt===p.start)count++;
 return count;
}
function priorityZone(){
 const p=state.plan;
 if(!p||assigned(p)>=p.cap)return -1;
 if(!p.run&&(!level(3)||state.clock<p.start-15))return -1;
 if(level(7)&&state.queue[p.z]<1&&!state.contracts[p.z])return -1;
 return p.z;
}
function assignPriority(c,staged=false){
 const p=state.plan;
 c.dispatchAt=p.start;
 if(!p.run)p.prepared=(p.prepared||0)+1;
 else if(staged)p.run.staged++;else p.run.sent++;
}
function stageCar(c,from,z){
 if(z<0||!level(3)||c.justMoved||stops[from].zone===z)return false;
 if(!moveInto(c,from,z,state.plan.end-state.clock))return false;
 assignPriority(c,true);
 return true;
}
const hourText=h=>(h%12||12)+(h%24<12?' AM':' PM');
const atTime=t=>hourText((9+Math.floor(t/15))%24);
const clockLabel=t=>{const h=(9+Math.floor(t/15))%24;return (h%12||12)+':'+String(Math.floor(t%15*4)).padStart(2,'0')+(h<12?' AM':' PM')};
const spanText=s=>{const t=Math.round(s);return t>=3600?Math.floor(t/3600)+'h '+Math.floor(t%3600/60)+'m':(t>=60?Math.floor(t/60)+'m ':'')+t%60+'s'};
const signed=(v,fmt=String)=>v===0?'Even':(v>0?'+':'−')+fmt(Math.abs(v));
const summaryRow=(label,value)=>'<div class="op-row"><span>'+label+'</span><b>'+value+'</b></div>';
let reportDay=null,reportStamp='',draft;
function timeRows(d){
 const rows=[
   ['On trips',d.trip,'var(--seg0)'],['Parked',d.wait,'var(--seg5)'],['To chargers',d.heading,'var(--seg1)'],
   ['Plug queue',d.queue,'var(--seg4)'],['Charging',d.charge,'var(--seg2)'],['Repositioning',d.moving,'var(--seg3)'],['Maintenance',d.service,'var(--seg6)']
 ];
 const total=totalTime(d)||1;
 return '<div class="timebar">'+rows.map(([,s,color])=>'<span style="width:'+s/total*100+'%;background:'+color+'"></span>').join('')+'</div>'+
 rows.map(([label,s,color])=>'<div class="op-row"><span><i style="background:'+color+'"></i>'+label+'</span><small>'+Math.round(s/total*100)+'%</small><b>'+spanText(s)+'</b></div>').join('');
}
function timeTip(d){
 if(d.seconds<15)return '';
 const first=o=>Object.keys(o).sort((a,b)=>o[b]-o[a])[0];
 const label=(name,text,action)=>button(action,'<b>'+name+'</b>'+text+icon('chevron-right'),'tip');
 const worst=Math.max(d.queue,d.wait,d.heading);
 if(!worst)return '';
 if(worst===d.queue)return label('Cars queued for plugs','Longest in '+byName(first(d.queues)),'power');
 if(worst===d.heading)return label('Long drives to chargers','Mostly from '+byName(first(d.returns)),'power');
 return label('Cars waited for riders','See where riders are','demand');
}
function dayContent(d){
 const prev=state.reports.find(x=>x.day===d.day-1);
 const full=d.seconds>=359.9999;
 // Summing many short intervals can leave yesterday a fraction below 9 AM.
 const end=d.day===Math.floor(state.clock/360)?state.clock:(d.day+1)*360;
 let html='<small class="day-span">'+clockLabel(d.start)+' – '+clockLabel(end)+'</small>'+dayReceipt(d);
 if(full&&prev?.seconds>=359.9999)html+=summaryRow('Compared with the day before',signed(d.rides-prev.rides)+' rides, '+signed(d.fares-prev.fares,money));
 if(d===state.reports[0])html+=button('garage','<b>'+fleetAdvice(fleetStats())+'</b>'+icon('chevron-right'),'tip');
 html+=timeTip(d);
 if(d===state.reports[0])html+=fold('Fleet now',fleetNow());
 html+=fold('Fleet time',timeRows(d));
 let trips=summaryRow('Miles with riders',d.loaded.toFixed(1))+summaryRow('Empty miles',d.empty.toFixed(1));
 if(d.journeys){
   const total=sumValues(d.journeys);
   trips+=summaryRow('Average trip',(d.tripMiles/total).toFixed(1)+' mi');
   for(const [id,count] of Object.entries(d.journeys))trips+=summaryRow(tripNames[id],Math.round(100*count/total)+'%');
   trips+='<h3>Top drop-offs</h3>'+Object.entries(d.destinations).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([z,n])=>summaryRow(byName(z),fmt(n))).join('');
 }
 const ranks=Object.entries(d.pickups).sort((a,b)=>b[1]-a[1]);
 if(ranks.length)trips+='<h3>Top pickups</h3>'+ranks.slice(0,5).map(([z,n])=>summaryRow(byName(z),fmt(n))).join('');
 const visits=Object.entries(d.places||{}).filter(([i])=>spots().list[i]).sort((a,b)=>b[1][1]-a[1][1]);
 if(visits.length)trips+='<h3>Top places</h3>'+visits.slice(0,5).map(([i,[n,fares]])=>summaryRow(spots().list[i].name,fmt(n)+' rides, '+short(fares))).join('');
 return html+fold('Trips',trips)+(d.expenses?fold('Company costs',costReport(d)):'');
}
function awayCard(){
 const a=state.awayReport;
 if(!a)return '';
 return summaryRow('While you were away',fmt(a.rides)+' rides, '+(a.gain>=0?'+':'')+money(a.gain))+(a.grew?summaryRow('City managers added',a.grew):'')+(a.studied?summaryRow('Researched',a.studied):'');
}
function reportPanel(){
 return '<select id="report-day" aria-label="Day"></select><div id="day-content"></div>'+awayCard();
}
function refreshReport(){
 const list=$('report-day'),log=state.reports;
 if(list.dataset.day!==String(log[0].day)){
   list.dataset.day=log[0].day;
   list.innerHTML=log.map((d,i)=>'<option value="'+(i?d.day:'live')+'">'+dayNames[weekday(d.day*360)]+(i?i===1?', yesterday':'':', today')+' · Day '+(d.day+1)+'</option>').join('');
   if(!log.some(d=>d.day===reportDay))reportDay=null;
   list.value=reportDay??'live';
 }
 const d=log.find(d=>d.day===reportDay)||log[0];
 const stamp=d.day+'/'+Math.floor(d.seconds*2)+'/'+d.rides;
 if(reportStamp!==stamp){
   $('day-content').querySelectorAll('details').forEach(el=>openFolds[el.open?'add':'delete'](el.dataset.fold));
   $('day-content').innerHTML=dayContent(d);reportStamp=stamp}
}
function districtDetails(z){
 const cars=fleet.filter(c=>stops[c.waiting||c.power?c.drop:c.pickup].zone===z).length;
 let best=0,peak=-1;
 for(let i=1;i<=24;i++){
   const count=demand(z,state.clock+i*15);
   if(count>peak){peak=count;best=i}
 }
 return '<div class="specs">'+spec('',demand(z),'requests a min')+spec('',cars,'cars there')+spec('',atTime(state.clock+best*15),'busiest, '+peak+' a min')+'</div>';
}
function lastPlanReport(){
 const r=state.lastPlan;
 if(!r)return '';
 const prior=r.prior;
 const value=(label,fn,format=String)=>summaryRow(label,format(fn(r))+(prior?'  ('+signed(fn(r)-fn(prior),format)+')':''));
 return '<div class="shift-result"><h3>'+(r.cancelled?'Stopped':'Last shift')+' · '+byName(r.z)+'</h3><small>'+clockLabel(r.start)+' – '+clockLabel(r.end)+'</small>'+
 value('Local pickups',x=>x.pickups[r.z]||0)+value('Other pickups',x=>sumValues(x.pickups)-(x.pickups[r.z]||0))+
 value('Fleet fares',x=>x.fares,money)+value('Empty miles',x=>x.empty,n=>n.toFixed(2))+
 (prior?'<small>Compared with the day before.</small>':'')+'</div>';
}
function planStatus(){
 const p=state.plan;
 if(!p)return '';
 const n=assigned(p),z=byName(p.z);
 const reason=!p.run||n?'':level(7)&&state.queue[p.z]<1&&!state.contracts[p.z]?'Requests are low, so cars are free to go elsewhere.':fleet.every(c=>c.power)?'Every car is charging or in service.':'Waiting for a free car.';
 return '<div class="op-card"><small>'+(p.automatic?'Automatic dispatch':p.run?'Sending cars to':'Scheduled')+(p.repeat?' · Daily':'')+'</small><strong>'+z+'</strong>'+
 '<b>'+clockLabel(p.start)+' – '+clockLabel(p.end)+'</b><small>'+n+' of '+p.cap+' cars'+(reason?' · '+reason:'')+'</small></div>';
}
function strategyPanel(){
 const p=state.plan;
 let html='<div id="plan-live">'+planStatus()+'</div>';
 const auto=level(3)?'<label class="map-option">Move idle cars automatically<input id="auto-moves" type="checkbox" role="switch" '+(state.autoMoves===false?'':'checked')+'></label>':'';
 if(p)return html+auto+'<div id="previous-shift">'+lastPlanReport()+'</div><div class="foot">'+button('stopplan','Stop')+'</div>';
 const recap=!state.lastPlan?'':'<details class="past-shift" '+(state.recapReady?'open':'')+'><summary>Last shift · '+byName(state.lastPlan.z)+'</summary>'+lastPlanReport()+'</details>';
 state.recapReady=false;
 const select=(key,label,choices)=>'<label class="op-select">'+label+'<select data-plan="'+key+'">'+choices.map(([v,n])=>'<option value="'+v+'" '+(v===draft[key]?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 const starts=[[-1,'Start now'],...Array.from({length:24},(_,i)=>{const h=(hour()+1+i)%24;return [h,hourText(h)]})];
 html+=select('z','District',state.zones.map(i=>[i,byName(i)]))+'<div id="forecast">'+districtDetails(draft.z)+'</div>'+
 (fleet.length>250?'<label class="op-select">Cars<input data-plan="cap" type="number" value="'+draft.cap+'" min="1" max="'+fleet.length+'"></label>':select('cap','Cars',Array.from({length:fleet.length},(_,i)=>[i+1,i+1+' car'+(i?'s':'')])))+
 select('when','Start',starts)+select('length','For',[1,2,4].map(i=>[i,i+' hour'+(i>1?'s':'')]))+
 (level(7)?'<label class="map-option">Repeat daily<input type="checkbox" role="switch" data-plan="repeat"></label>':'')+auto+
 button('advertise',icon('megaphone')+'<span class="detail">Advertise here too</span>'+icon('chevron-right'),'row quiet')+recap+
 '<div class="foot"><small id="plan-preview"></small>'+button('startplan','')+'</div>';
 return html;
}
function planStart(){
 if(draft.when===-1)return state.clock;
 return (Math.floor(state.clock/15)+((draft.when-hour()+24)%24||24))*15;
}
function previewPlan(){
 const start=planStart();
 $('forecast').innerHTML=districtDetails(draft.z);
 $('plan-preview').textContent=clockLabel(start)+' – '+clockLabel(start+draft.length*15);
 $('plan-preview').nextElementSibling.textContent=(draft.when===-1?'Send to ':'Schedule ')+byName(draft.z);
}
function refreshOperations(){
 const el=$('priority-chip'),p=state.plan;
 el.hidden=!p&&!state.recapReady;
 if(!p&&state.recapReady)el.textContent='View shift recap';
 if(p){
   const line=(p.automatic?'Auto · ':'')+byName(p.z)+' · '+(p.run?assigned(p)+' assigned':'Starts '+clockLabel(p.start));
   if(el.textContent!==line)el.textContent=line;
 }
 updateResearch();updateRequests();
 if(!sheet.open)return;
 if(menu==='report')refreshReport();
 if(menu==='strategy'){
   if(!!p===!!$('plan-preview')){openStrategy();return}
   if(p){
     $('plan-live').innerHTML=planStatus();
     const prev=$('previous-shift');
     if(prev.dataset.end!==String(state.lastPlan?.end)){
       prev.dataset.end=String(state.lastPlan?.end);prev.innerHTML=lastPlanReport();
     }
   }else previewPlan();
 }
}
function openStrategy(z,when=-1,length=1){
 draft={z:state.zones.includes(z)?z:state.zones[0],cap:Math.min(2,fleet.length),when,length,repeat:false};
 show('strategy');
}
function startPriority(){
 if(state.plan||!state.zones.includes(draft.z)||!Number.isInteger(draft.cap)||draft.cap<1||draft.cap>fleet.length)return;
 const start=planStart();
 beginPriority(draft,start);
 sheet.close();
}
function beginPriority(order,start){
 state.recapReady=false;
 state.plan={...order,start,end:start+15*order.length,repeat:order.repeat&&!!level(7)};
 syncPriority();
}
