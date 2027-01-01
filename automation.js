// Rules and budgets belong to a city. Research and the upgrade are shared.
// Old saves have no rules. No rule is enabled by buying the upgrade.
const ruleLimits={
 budget:[0,999999999999999],reserve:[0,999999999999999],utilization:[1,99],qty:[1,100],
 model:[0,models.length-1],wait:[1,120],misses:[1,10000],cap:[1,1000],
 target:[-1,models.length-1],source:[-1,models.length-1]
};
const ruleKeys=['charge','buy','refit','send'];
function newAutomation(){
 return {enabled:false,budget:0,reserve:0,day:0,spent:0,log:[],
   charge:false,wait:15,buy:false,utilization:90,qty:5,model:0,
   refit:false,source:0,target:-1,send:false,misses:5,cap:3};
}
function soundAutomation(a){
 if(a==null)return true;
 return ['enabled',...ruleKeys].every(k=>typeof a[k]==='boolean')&&
  Object.entries(ruleLimits).every(([k,[min,max]])=>Number.isSafeInteger(a[k])&&a[k]>=min&&a[k]<=max)&&
  whole(a.day)&&whole(a.spent)&&Array.isArray(a.log)&&a.log.length<=12&&
  a.log.every(row=>Array.isArray(row)&&row.length===3&&Number.isFinite(row[0])&&typeof row[1]==='string'&&whole(row[2]));
}
const operationsDay=()=>Math.floor(state.clock/360); // Day reports start at 9 AM.
const spentToday=a=>a.day===operationsDay()?a.spent:0;
const autoTarget=a=>a.target===-1?models.findLastIndex((_,i)=>modelOpen(i)):a.target;
const autoSource=(a,target)=>a.source===-1?fleet.reduce((t,c)=>Math.min(t,c.model||0),target):a.source;
function spendingBlock(a,price){
 if(!Number.isSafeInteger(price)||price<0)return 'Unavailable';
 if(!a.budget)return 'Set a daily limit';
 if(price>a.budget-spentToday(a))return 'Over daily limit';
 if(price>state.balance-a.reserve)return 'Below cash reserve';
 return '';
}
function automationEntry(a,text,cost){
 a.log.unshift([state.clock,text.replace(/[<>&"]/g,''),cost]);a.log.length=Math.min(12,a.log.length);
 recordEvent('Auto · '+text+' · '+money(cost));
}
// Use the same prices, discounts, capacity checks and bookkeeping as manual orders.
function autoOrder(a,order,why){
 const q=batchQuote(order);
 if(!q.ok||spendingBlock(a,q.cost))return;
 fulfillOrder(order,q);a.spent+=q.cost;
 const label=order.source===-1?'Bought '+order.qty+' × '+models[order.target][0]:
  'Switched '+models[order.source][0]+' to '+models[order.target][0];
 automationEntry(a,label+' · '+why,q.cost);
}
function autoStation(a){
 const queues=new Map();
 for(const c of fleet)if(c.power==='queue'){
   const q=queues.get(c.station)||{count:0,total:0};
   q.total+=Math.max(0,state.clock-c.joined);q.count++;queues.set(c.station,q);
 }
 let zone=-1,longest=a.wait;
 for(const [z,q] of queues){
   const avg=q.total/q.count;
   if(avg>longest&&canGrow(z)){longest=avg;zone=z}
 }
 if(zone<0)return;
 const price=portCost(zone);
 if(spendingBlock(a,price))return;
 expandStations([zone],price);a.spent+=price;
 automationEntry(a,'Added 2 '+stationKinds[kindAt(zone)].unit+'s in '+byName(zone)+' · '+Math.ceil(longest)+'s wait',price);
}
function autoRefit(a){
 const target=autoTarget(a);
 if(!modelOpen(target)||target<1)return;
 // The source is explicit so a player can keep specialist vehicles.
 const source=autoSource(a,target);
 if(source>=target)return;
 autoOrder(a,{source,target,qty:1},'Model upgrade');
}
function autoDispatch(a,old,d){
 if(state.plan)return; // Includes scheduled and repeating shifts.
 let zone=-1,most=a.misses-1;
 for(const z of state.zones){
   const yesterday=old.report===d?0:old.report.missedIn?.[z]||0;
   const lost=yesterday+(d.missedIn?.[z]||0)-(old.missed[z]||0);
   if(lost>most){most=lost;zone=z}
 }
 if(zone<0)return;
 const cap=Math.min(a.cap,fleet.length);
 beginPriority({z:zone,cap,when:-1,length:1,repeat:false,automatic:true},state.clock);
 automationEntry(a,'Prioritized '+byName(zone)+' · '+most+' missed · up to '+plural(cap,'car'),0);
}

// Only live map time counts. The interval is never replayed after idle income,
// changing cities, editing a rule or reloading a save. No per-frame fleet scan.
let ruleSample=null;
function checkAutomation(){
 const a=state.automation;
 if(!a?.enabled||!level(47)||!ready||state.paused||document.hidden||sheet.open||moving){
   ruleSample=null;return;
 }
 const now=state.clock,old=ruleSample;
 if(old?.rules===a&&now>=old.at&&now-old.at<15)return;
 const d=currentDay();
 ruleSample={rules:a,at:now,report:d,trip:d.trip,cars:fleet.length,missed:{...d.missedIn}};
 if(old?.rules!==a||now<old.at||now-old.at>=30)return;
 if(a.day!==operationsDay()){a.day=operationsDay();a.spent=0}
 const before=a.log[0];
 if(a.budget>0){
   if(a.charge)autoStation(a);
   if(a.buy&&old.cars===fleet.length){
     // A check can straddle the 9 AM report boundary.
     const busy=old.report.trip-old.trip+(old.report===d?0:d.trip);
     const use=100*busy/((now-old.at)*old.cars);
     const qty=Math.min(a.qty,capacity()-fleet.length);
     if(use>a.utilization&&qty>0)autoOrder(a,{source:-1,target:a.model,qty},Math.min(100,Math.ceil(use))+'% busy');
   }
   if(a.refit)autoRefit(a);
 }
 if(a.send)autoDispatch(a,old,d);
 ruleSample.cars=fleet.length;
 if(a.log[0]!==before){
   plans=new WeakMap();hud();save();
 }
}

let lastOperations='automation';
const operationsPage=a=>a==='automation'||a==='regional';
function operationsTarget(preferred){
 if(level(47)&&level(48))return preferred;
 return level(47)?'automation':level(48)?'regional':'';
}
function operationsLink(preferred){
 const target=operationsTarget(preferred);
 if(!target)return '';
 const a=state.automation,n=a?.enabled?ruleKeys.filter(k=>a[k]).length:0;
 const detail=target==='regional'?'Regional fleet':n?plural(n,'rule')+' on · '+short(spentToday(a))+' spent today':'Automation off · Set up rules';
 return button(target,icon('route')+'<span class="detail">Operations<small>'+detail+'</small></span>'+icon('chevron-right'),'row quiet');
}
function operationsTabs(active){
 lastOperations=active;
 function tab(key,id,label){
   const owned=level(id);
   return '<button data-action="'+(owned?key:'pick-'+id)+'" class="'+(active===key?'chosen':'')+
     '" aria-pressed="'+(active===key)+'" aria-label="'+label+(owned?'':' · View locked upgrade')+'">'+
     (owned?'':icon('lock-keyhole'))+label+'</button>';
 }
 return '<div class="switch ops-tabs">'+tab('automation',47,'Automation')+tab('regional',48,'Regional fleet')+'</div>';
}
function automationPanel(){
 const a=state.automation??=newAutomation();
 const toggle=(key,label,desc)=>'<label class="map-option"><span class="detail"><b>'+label+'</b><small>'+desc+
  '</small></span><input type="checkbox" role="switch" data-rule="'+key+'" '+(a[key]?'checked':'')+'></label>';
 const number=(key,label)=>'<label class="op-select">'+label+'<input type="number" inputmode="numeric" data-rule="'+key+'" min="'+ruleLimits[key][0]+'" max="'+ruleLimits[key][1]+'" value="'+a[key]+'"></label>';
 const select=(key,label,extra)=>'<label class="op-select">'+label+'<select data-rule="'+key+'">'+
   (extra?'<option value="-1">'+extra+'</option>':'')+
   models.map(([name],i)=>'<option value="'+i+'" '+(a[key]===i?'selected':'')+(modelOpen(i)?'':' disabled')+'>'+name+(modelOpen(i)?'':' · Locked')+'</option>').join('')+'</select></label>';
 const rule=(key,title,desc,controls)=>'<section class="op-card auto-rule">'+toggle(key,title,desc)+'<div class="rule-fields">'+controls+'</div></section>';
 const history=a.log.map(([clock,text,cost])=>entry(text,'Day '+(1+Math.floor(clock/360))+' · '+clockLabel(clock),strong(cost?money(cost):'Free'))).join('');
 return '<section class="op-card auto-master">'+toggle('enabled','Run rules in '+cityName(),'Once per game hour on the open map')+
   '<div class="track"><span id="auto-meter"></span></div><small id="auto-spent"></small></section>'+
   '<div class="auto-limits">'+number('budget','Daily limit ($)')+number('reserve','Reserve ($)')+
   '<small>Limit resets at 9 AM. Set $0 to block purchases. Rules spend in order without asking.</small></div>'+
   rule('charge','Expand charging','Add two plugs or packs where the average wait is longest.',number('wait','Wait over (sec)'))+
   rule('buy','Buy cars','Add cars when the fleet stays busy.',
     number('utilization','Busy above (%)')+number('qty','Buy up to')+select('model','Model')+'<small id="auto-price"></small>')+
   rule('refit','Upgrade cars','Switch one car to a higher model per check.',
     select('source','From','Any lower model')+select('target','To','Best unlocked')+'<small id="auto-trade"></small>')+
   rule('send','Send cars','Favor the district with the most missed rides for one hour. Keeps existing shifts.',
     number('misses','Missed at least')+number('cap','Send up to'))+
   '<h3>Recent actions</h3>'+(history||'<p>Automatic actions and costs will appear here.</p>');
}
function refreshAutomation(){
 const a=state.automation;
 const meter=$('auto-meter');
 if(!a||!meter)return;
 meter.dataset.hour=Math.floor(state.clock/15);
 const spent=spentToday(a);
 meter.style.width=(a.budget?Math.min(100,100*spent/a.budget):0)+'%';
 $('auto-spent').textContent=money(spent)+' of '+money(a.budget)+' spent today';
 const quote=order=>{
   const q=batchQuote(order);
   return q.ok?[money(q.cost),spendingBlock(a,q.cost)].filter(Boolean).join(' · '):'Unavailable';
 };
 const qty=Math.min(a.qty,capacity()-fleet.length);
 $('auto-price').textContent=qty?plural(qty,'car')+' · '+quote({source:-1,target:a.model,qty}):'Garage full';
 const target=autoTarget(a),source=autoSource(a,target);
 $('auto-trade').textContent=source>=target?(a.source===-1?'No lower models left':'Choose a higher model'):!fleet.some(c=>(c.model||0)===source)?'No matching cars':
   models[target][0]+' · '+quote({source,target,qty:1});
}
function changeAutomation(el){
 const key=el.dataset.rule,a=state.automation;
 if(!a||!level(47))return false;
 if(key==='enabled'||ruleKeys.includes(key))a[key]=el.checked;
 else if(Object.hasOwn(ruleLimits,key)){
   const [min,max]=ruleLimits[key];
   const n=el.value===''?a[key]:Math.trunc(Number(el.value));
   if(Number.isFinite(n))a[key]=Math.max(min,Math.min(max,n));
   el.value=a[key];
 }else return false;
 if(!a[key]&&(key==='send'||key==='enabled')&&state.plan?.automatic){
   endPriority(true);refreshOperations();
 }
 ruleSample=null;refreshAutomation();save();return true;
}
