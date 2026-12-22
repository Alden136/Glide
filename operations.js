// One service day starts at the game's 9 AM opening time. Persist seven
// finished days plus the current one. Events are counted in simulation time.
const emptyWindow=()=>({fares:0,empty:0,pickups:{},seconds:0});
const newDay=clock=>({day:Math.floor(clock/360),start:clock,seconds:0,cars:state.cars,zones:state.zones.length,
  rides:0,fares:0,bonus:0,subs:0,empty:0,loaded:0,wait:0,queue:0,charge:0,heading:0,moving:0,service:0,trip:0,
  pickups:{},queues:{},returns:{},hours:{},changes:[]});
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
const earned=d=>d.fares+d.bonus+d.subs+(d.grant||0)+(d.dividends||0)-(d.expenses||0)-(d.marketing||0);
const byName=z=>+z===-1?'DEN':+z===-2?city().express?.farName:districts[z].name;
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
 const z=stopZone(c.pickup);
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
 for(const c of fleet)delete c.dispatchAt;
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
const planLink=()=>button('strategy',icon('route')+'Dispatch strategy'+icon('chevron-right'),'entry op-link');
const reportLink=()=>button('report',icon('chart-no-axes-combined')+'Fleet analytics'+icon('chevron-right'),'entry op-link');
const signed=(v,fmt=String)=>v===0?'Even':(v>0?'+':'−')+fmt(Math.abs(v));
const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
const summaryRow=(label,value)=>'<div class="op-row"><span>'+label+'</span><b>'+value+'</b></div>';
const opTabs=active=>'<div class="garage-tabs">'+button('report',icon('chart-no-axes-combined')+'Analytics','branch'+(active?'':' chosen'))+button('strategy',icon('route')+'Strategy','branch'+(active?' chosen':''))+'</div>';
let reportDay=null,reportStamp='',draft;
function timeRows(d){
 const rows=[
   ['On trips',d.trip,'#38bc88'],['Parked',d.wait,'#e7a620'],['To chargers',d.heading,'#479ec3'],
   ['Port queue',d.queue,'#db7458'],['Charging',d.charge,'#9879ed'],['Repositioning',d.moving,'#488788'],['Maintenance',d.service,'#98a29b']
 ];
 const total=totalTime(d)||1;
 return '<div class="timebar">'+rows.map(([,s,color])=>'<span style="width:'+s/total*100+'%;background:'+color+'"></span>').join('')+'</div>'+
 rows.map(([label,s,color])=>'<div class="op-row"><span><i style="background:'+color+'"></i>'+label+'</span><small>'+Math.round(s/total*100)+'%</small><b>'+spanText(s)+'</b></div>').join('');
}
function timeTip(d){
 if(d.seconds<15)return '<div class="tip">Collecting the first hour of fleet activity. Check back after '+Math.ceil(15-d.seconds)+' more simulation seconds.</div>';
 const first=o=>Object.keys(o).sort((a,b)=>o[b]-o[a])[0];
 const label=(name,text,action)=>button(action,'<b>'+name+'</b>'+text+icon('chevron-right'),'tip');
 const worst=Math.max(d.queue,d.wait,d.heading);
 if(!worst)return '<div class="tip">No rider wait, charger travel or port queues recorded yet.</div>';
 if(worst===d.queue)return label('Port queue · '+spanText(worst),'Review capacity in '+byName(first(d.queues))+', your longest queue.','power');
 if(worst===d.heading)return label('Charger travel · '+spanText(worst),'Most return time started in '+byName(first(d.returns))+'. Check nearby stations.','power');
 return label('Waiting for riders · '+spanText(worst),'Compare district peaks before adding another car.','demand');
}
function dayContent(d){
 const prev=state.reports.find(x=>x.day===d.day-1);
 const full=d.seconds>=359.9999;
 // Summing many short intervals can leave yesterday a fraction below 9 AM.
 const end=d.day===Math.floor(state.clock/360)?state.clock:(d.day+1)*360;
 let html='<div class="op-card"><small>'+(full?'Full day':'Partial day')+' · '+clockLabel(d.start)+' – '+clockLabel(end)+'</small>'+
 '<strong>'+money(earned(d))+'</strong><div class="op-grid">'+stat('Rides',d.rides.toLocaleString())+stat('Empty miles',d.empty.toFixed(1))+stat('Fares / car-hour',totalTime(d)?money(Math.round(15*d.fares/totalTime(d))):'—')+'</div></div>';
 if(state.rides<25)html+='<p>'+state.rides+' / 25 rides · Earn $350 at the first milestone.</p>';
 if(full&&prev?.seconds>=359.9999){
   html+='<div class="delta">vs. prior day · '+signed(d.rides-prev.rides)+' rides · '+signed(d.fares-prev.fares,money)+' in fares</div>';
   const flags=new Set([...d.changes,...prev.changes]);
   if(flags.size)html+='<small>Changes across these days · '+[...flags].join(', ')+'</small>';
 }else html+='<small>Daily comparisons start after two complete 9 AM–9 AM days.</small>';
 html+=fleetReport(d)+timeTip(d)+'<h3>Income</h3>'+summaryRow('Ride fares',money(d.fares))+summaryRow('Milestone rewards',money(d.bonus))+
 (d.grant?summaryRow('First expansion grant',money(d.grant)):'')+summaryRow('Subscriptions',money(d.subs))+
 (d.dividends?summaryRow('Managed city',money(d.dividends)):'')+
 summaryRow('Operating costs','−'+money(d.expenses||0))+(d.marketing?summaryRow('Marketing','−'+money(d.marketing)):'')+summaryRow('Net income',money(earned(d)))+costReport(d)+
 '<h3>Fleet time</h3>'+timeRows(d)+'<small>Time adds up across all cars at 1×. On trips includes pickup driving and curb stops.</small>'+
 '<h3>Distance</h3>'+summaryRow('With passengers',d.loaded.toFixed(2)+' mi')+summaryRow('Empty driving',d.empty.toFixed(2)+' mi');
 if(d.journeys){
   const total=sumValues(d.journeys);
   html+='<h3>Completed trips</h3>'+summaryRow('Average distance',(d.tripMiles/total).toFixed(2)+' mi');
   for(const [id,count] of Object.entries(d.journeys))html+=summaryRow(tripNames[id],count+' · '+Math.round(100*count/total)+'%');
   if(d.matched)html+=summaryRow('Return matches',d.matched);
   html+='<h3>Top drop-offs</h3>'+Object.entries(d.destinations).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([z,n])=>summaryRow(byName(z),n)).join('');
 }
 const ranks=Object.entries(d.pickups).sort((a,b)=>b[1]-a[1]);
 if(ranks.length)html+='<h3>Passengers picked up</h3>'+ranks.map(([z,n])=>summaryRow(byName(z),n)).join('');
 return html;
}
function awayCard(){
 const a=state.awayReport;
 if(!a)return '';
 return '<div class="delta">Last time away · '+spanText(a.seconds)+' · '+a.rides+' rides · '+(a.gain>=0?'+':'')+money(a.gain)+'</div>';
}
function reportPanel(){
 return opTabs(false)+awayCard()+'<label class="op-select">Service day<select id="report-day"></select></label><div id="day-content"></div>';
}
function refreshReport(){
 const list=$('report-day'),log=state.reports;
 if(list.dataset.day!==String(log[0].day)){
   list.dataset.day=log[0].day;
   list.innerHTML=log.map((d,i)=>'<option value="'+(i?d.day:'live')+'">'+(i?'Day '+(d.day+1)+(i===1?' · Yesterday':''):'Today · Day '+(d.day+1))+'</option>').join('');
   if(!log.some(d=>d.day===reportDay))reportDay=null;
   list.value=reportDay??'live';
 }
 const d=log.find(d=>d.day===reportDay)||log[0];
 const stamp=d.day+'/'+Math.floor(d.seconds*2)+'/'+d.rides;
 if(reportStamp!==stamp){$('day-content').innerHTML=dayContent(d);reportStamp=stamp}
}
function districtDetails(z){
 const cars=fleet.filter(c=>stops[c.waiting||c.power?c.drop:c.pickup].zone===z).length;
 const distances=districts[z].stationIds.map(i=>nearest[i]);
 const near=distances.reduce((a,b)=>a.meters<b.meters?a:b);
 let best=0,peak=-1;
 for(let i=1;i<=24;i++){
   const count=demand(z,state.clock+i*15);
   if(count>peak){peak=count;best=i}
 }
 return '<div class="op-card forecast"><div class="op-grid">'+stat('Requests/min',demand(z))+stat('Local cars',cars)+stat('Next peak',atTime(state.clock+best*15))+'</div>'+
 '<small>Forecast peak · '+peak+'/min &nbsp; / &nbsp; Nearest hub · '+districts[near.station].name+'</small></div>';
}
function lastPlanReport(){
 const r=state.lastPlan;
 if(!r)return '';
 const prior=r.prior;
 const value=(label,fn,format=String)=>summaryRow(label,format(fn(r))+(prior?'  ('+signed(fn(r)-fn(prior),format)+')':''));
 return '<div class="shift-result"><h3>'+(r.cancelled?'Stopped':'Last shift')+' · '+byName(r.z)+'</h3><small>'+clockLabel(r.start)+' – '+clockLabel(r.end)+' · '+r.sent+' priority bookings · '+r.staged+' moves</small>'+
 value('Local pickups',x=>x.pickups[r.z]||0)+value('Other pickups',x=>sumValues(x.pickups)-(x.pickups[r.z]||0))+
 value('Fleet fares',x=>x.fares,money)+value('Empty miles',x=>x.empty,n=>n.toFixed(2))+
 '<small>'+(prior?'Changes in parentheses use the previous day’s '+atTime(r.start)+' window, rounded down to the hour.':'No complete prior window to compare.')+' All cars count, including those already on trips.</small></div>';
}
function planStatus(){
 const p=state.plan;
 if(!p)return '';
 const n=assigned(p),z=byName(p.z);
 const cars=fleet.flatMap((c,i)=>c.dispatchAt===p.start?['#'+(i+1)]:[]);
 const reason=!p.run?(level(3)?'Idle cars can move into position one game hour before the start.':'Auto dispatch continues until the scheduled start.'):n?'Cars '+cars.slice(0,5).join(', ')+(n>5?' and '+(n-5)+' more':'')+' · Existing rides finish normally.':level(7)&&state.queue[p.z]<1&&!state.contracts[p.z]?'AI released the priority while requests are low.':fleet.every(c=>c.power)?'Cars are charging, relocating or in service.':'Waiting for a free car with a reachable pickup and enough charge.';
 return '<div class="op-card"><small>'+(p.run?'Active priority':'Scheduled priority')+(p.repeat?' · Daily':'')+'</small><strong>'+z+'</strong>'+
 '<b>'+clockLabel(p.start)+' – '+clockLabel(p.end)+' · '+n+' / '+p.cap+' assigned</b><small>'+reason+'</small></div>';
}
function strategyPanel(){
 const p=state.plan;
 let html=opTabs(true)+'<div id="plan-live">'+planStatus()+'</div>';
 if(level(3))html+='<label class="map-option">Auto repositioning<input id="auto-moves" type="checkbox" role="switch" '+(state.autoMoves===false?'':'checked')+'></label><small>Move cars when no nearby pickup is available. Scheduled staging stays active.</small>';
 html+=button('advertise',icon('megaphone')+'Advertise in this district'+icon('chevron-right'),'entry op-link');
 if(p)return html+button('stopplan','Return to Auto')+'<div id="previous-shift">'+lastPlanReport()+'</div>';
 if(state.lastPlan)html+='<details class="past-shift" '+(state.recapReady?'open':'')+'><summary>Last shift · '+byName(state.lastPlan.z)+'</summary>'+lastPlanReport()+'</details>';
 state.recapReady=false;
 const select=(key,label,choices)=>'<label class="op-select">'+label+'<select data-plan="'+key+'">'+choices.map(([v,n])=>'<option value="'+v+'" '+(v===draft[key]?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
 const starts=[[-1,'Start now'],...Array.from({length:24},(_,i)=>{const h=(hour()+1+i)%24;return [h,hourText(h)]})];
 html+=select('z','Favor district',state.zones.map(i=>[i,byName(i)]))+'<div id="forecast">'+districtDetails(draft.z)+'</div>'+
 (fleet.length>250?'<label class="op-select">Car limit<input data-plan="cap" type="number" value="'+draft.cap+'" min="1" max="'+fleet.length+'"></label>':select('cap','Car limit',Array.from({length:fleet.length},(_,i)=>[i+1,i+1+' car'+(i?'s':'')])))+
 select('when','Start time',starts)+select('length','Duration',[1,2,4].map(i=>[i,i+' game hour'+(i>1?'s':'')]))+
 (level(7)?'<label class="map-option">Repeat daily<input type="checkbox" role="switch" data-plan="repeat"></label>':'<small>AI Fleet Manager unlocks daily schedules and releases cars when requests fade.</small>')+
 '<div id="plan-preview"></div>'+button('startplan','Start priority')+
 '<p>Only new bookings change. Cars favor nearby requests in this district when pickup distances are similar. '+(level(3)?'Idle cars may reposition along open roads.':'Predictive Dispatch unlocks idle repositioning.')+'</p>';
 return html;
}
function planStart(){
 if(draft.when===-1)return state.clock;
 return (Math.floor(state.clock/15)+((draft.when-hour()+24)%24||24))*15;
}
function previewPlan(){
 const start=planStart();
 $('forecast').innerHTML=districtDetails(draft.z);
 $('plan-preview').textContent=clockLabel(start)+' – '+clockLabel(start+draft.length*15)+' · '+draft.length*15+'s at 1×'+(draft.when===-1?'':' · starts in '+Math.ceil(start-state.clock)+'s at 1×');
 $('plan-preview').nextElementSibling.textContent=(draft.when===-1?'Favor ':'Schedule ')+byName(draft.z);
}
function refreshOperations(){
 const el=$('priority-chip'),p=state.plan;
 el.hidden=!p&&!state.recapReady;
 if(!p&&state.recapReady)el.textContent='View shift recap';
 if(p){
   const line=byName(p.z)+' · '+(p.run?assigned(p)+' assigned':'Starts '+clockLabel(p.start));
   if(el.textContent!==line)el.textContent=line;
 }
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
function openStrategy(z){
 draft={z:state.zones.includes(z)?z:state.zones[0],cap:Math.min(2,fleet.length),when:-1,length:1,repeat:false};
 show('strategy');
}
function startPriority(){
 if(state.plan||!state.zones.includes(draft.z)||!Number.isInteger(draft.cap)||draft.cap<1||draft.cap>fleet.length)return;
 const start=planStart();
 state.recapReady=false;
 state.plan={...draft,start,end:start+15*draft.length,repeat:draft.repeat&&!!level(7)};
 syncPriority();
 sheet.close();
}
