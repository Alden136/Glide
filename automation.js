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
 return (a.limit==null||whole(a.limit)&&a.limit<=100000)&&
  (a.priority==null||whole(a.priority)&&a.priority<=3)&&
  ['expand','away'].every(k=>a[k]==null||typeof a[k]==='boolean')&&
  ['enabled',...ruleKeys].every(k=>typeof a[k]==='boolean')&&
  Object.entries(ruleLimits).every(([k,[min,max]])=>Number.isSafeInteger(a[k])&&a[k]>=min&&a[k]<=max)&&
  whole(a.day)&&whole(a.spent)&&Array.isArray(a.log)&&a.log.length<=12&&
  a.log.every(row=>Array.isArray(row)&&row.length===3&&Number.isFinite(row[0])&&typeof row[1]==='string'&&whole(row[2]));
}
const operationsDay=()=>Math.floor(state.clock/360); // Day reports start at 9 AM.
const spentToday=a=>a.day===operationsDay()?a.spent:0;
const autoTarget=a=>a.target===-1?models.findLastIndex((_,i)=>modelOpen(i)):orderModel(a.target);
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

function managerPreset(goal){
 return {charge:true,buy:goal!==3,refit:goal===0||goal===2,expand:goal===1,priority:goal===1?3:goal===2?1:0};
}
// Keep existing spending choices when research unlocks individual switches.
function promoteManagerRules(){
 for(const [,b] of ownedCities())if(b.manager&&b.automation?.enabled)
   Object.assign(b.automation,managerPreset(b.manager.goal));
}
// Only live map time counts. The interval is never replayed after idle income,
// changing cities, editing a rule or reloading a save. No per-frame fleet scan.
let ruleSample=null;
function checkAutomation(){
 const a=state.automation;
 if(!a?.enabled||(!level(47)&&!state.manager)||!ready||state.paused||document.hidden||sheet.open||moving){
   ruleSample=null;return;
 }
 const now=state.clock,old=ruleSample;
 if(old?.rules===a&&now>=old.at&&now-old.at<15)return;
 const d=currentDay();
 ruleSample={rules:a,at:now,report:d,trip:d.trip,cars:fleet.length,missed:{...d.missedIn}};
 if(old?.rules!==a||now<old.at||now-old.at>=30)return;
 if(a.day!==operationsDay()){a.day=operationsDay();a.spent=0}
 const before=a.log[0];
 const advanced=level(47),goal=state.manager?.goal;
 // A single budget and hourly sample cover both manager presets and custom orders.
 const buy=()=>{
   if(old.cars!==fleet.length)return;
   const busy=old.report.trip-old.trip+(old.report===d?0:d.trip);
   const use=100*busy/((now-old.at)*old.cars),qty=managerQuantity(a);
   if(use<=a.utilization||qty<=0)return;
   if(sourceRegionalCars(city().id,qty)){
     automationEntry(a,'Using incoming cars instead of buying',0);return;
   }
   autoOrder(a,{source:-1,target:orderModel(a.model),qty},Math.min(100,Math.ceil(use))+'% busy');
 };
 const expand=()=>{
   const price=z=>zonePrice(level(28),z);
   const z=nextZones().sort((x,y)=>price(x)-price(y))[0];
   if(z==null)return;
   const cost=price(z);
   if(spendingBlock(a,cost))return;
   openServiceDistrict(z);a.spent+=cost;automationEntry(a,'Opened '+byName(z),cost);
 };
 if(a.budget>0){
   const tasks=[()=>autoStation(a),buy,()=>autoRefit(a),expand];
   const rules=advanced?a:managerPreset(goal);
   const enabled=[rules.charge,rules.buy,rules.refit,rules.expand],first=rules.priority||0;
   for(const i of [first,...[0,1,2,3].filter(i=>i!==first)])if(enabled[i])tasks[i]();
 }
 if(advanced&&a.send)autoDispatch(a,old,d);
 ruleSample.cars=fleet.length;
 if(a.log[0]!==before){
   plans=new WeakMap();hud();save();
 }
}

function managerQuantity(a){
 const limit=level(47)&&a.limit?a.limit:Infinity;
 return Math.max(0,Math.min(a.qty,capacity()-fleet.length,limit-fleet.length-inboundCars(city().id)));
}
let lastOperations='automation';
const operationsPage=a=>['automation','regional','policies'].includes(a);
const managersOpen=()=>totalCities()>1||!!level(47);
const hasOperations=()=>managersOpen()||!!level(48);
function operationsTarget(preferred){
 if(!hasOperations())return '';
 if(preferred==='policies'||preferred==='regional'&&level(48))return preferred;
 return managersOpen()?'automation':'regional';
}
function operationsLink(preferred){
 const target=operationsTarget(preferred);
 if(!target)return '';
 return button(target,icon('route')+'<span class="detail">Operations<small>Managers · Fleet · Company</small></span>'+icon('chevron-right'),'row quiet');
}
function operationsTabs(active){
 lastOperations=active;
 function tab(key,id,label,owned){
   return '<button data-action="'+(owned?key:'pick-'+id)+'" class="'+(active===key?'chosen':'')+
     '" aria-pressed="'+(active===key)+'" aria-label="'+label+(owned?'':' · View locked upgrade')+'">'+
     (owned?'':icon('lock-keyhole'))+label+'</button>';
 }
 return '<div class="switch ops-tabs">'+tab('automation',47,'Managers',managersOpen())+
   tab('regional',48,'Fleet',level(48))+tab('policies',0,'Company',true)+'</div>';
}
function managerRoster(){
 if(totalCities()<2)return '';
 return '<details class="ops-staff"'+(!state.manager&&!level(47)?' open':'')+'><summary>City managers · '+employed().length+' / '+totalCities()+icon('chevron-down')+'</summary><div>'+ownedCities().map(([c,b])=>{
   const m=b.manager;
   return button('manager-'+c.id,(m?portrait(personIn(m,c.id)):icon('user-round'))+
     '<span class="detail">'+c.name+'<small>'+(m?firstName(personIn(m,c.id))+' · '+managerGoals[m.goal]:'Hire manager · '+money(hirePrice(c.id)))+
     '</small></span>'+icon('chevron-right'),'row quiet');
 }).join('')+'</div></details>';
}
function automationPanel(){
 const roster=managerRoster(),advanced=level(47);
 const unlock=button('pick-47','Unlock advanced controls'+icon('chevron-right'),'plain');
 if(!state.manager&&!advanced)return roster+unlock;
 const a=state.automation??=newAutomation();
 const toggle=(key,label,desc)=>'<label class="map-option"><span class="detail"><b>'+label+'</b><small>'+desc+
  '</small></span><input type="checkbox" role="switch" data-rule="'+key+'" '+(a[key]?'checked':'')+'></label>';
 const number=(key,label)=>'<label class="op-select">'+label+'<input type="number" inputmode="numeric" data-rule="'+key+'" min="'+(ruleLimits[key]?.[0]??0)+'" max="'+(ruleLimits[key]?.[1]??100000)+'" value="'+(a[key]??0)+'"></label>';
 const select=(key,label,extra)=>'<label class="op-select">'+label+'<select data-rule="'+key+'">'+
   (extra?'<option value="-1">'+extra+'</option>':'')+
   models.map(([name],i)=>'<option value="'+i+'" '+(a[key]===i?'selected':'')+(modelOpen(i)?'':' disabled')+'>'+name+(modelOpen(i)?'':' · Locked')+'</option>').join('')+'</select></label>';
 const rule=(key,title,desc,controls)=>'<section class="op-card auto-rule">'+toggle(key,title,desc)+'<div class="rule-fields">'+controls+'</div></section>';
 const history=a.log.map(([clock,text,cost])=>entry(text,'Day '+(1+Math.floor(clock/360))+' · '+clockLabel(clock),strong(cost?money(cost):'Free'))).join('');
 const name=state.manager?firstName(personIn(state.manager,city().id)):'Auto';
 const master=roster+'<section class="op-card auto-master">'+toggle('enabled',name+' · '+cityName(),'Manage this city hourly on the open map')+
   '<div class="track"><span id="auto-meter"></span></div><small id="auto-spent"></small></section>'+
   '<div class="auto-limits">'+number('budget','Daily limit ($)')+number('reserve','Reserve ($)')+
   '<small>Resets at 9 AM. $0 blocks purchases. Background managers use their own income share.</small></div>';
 const recent='<h3>Recent actions</h3>'+(history||'<p>Automatic actions and costs will appear here.</p>');
 if(!advanced)return master+'<p>'+['Charging, cars and refits','Districts, charging and cars','Cars, charging and refits','Charging'][state.manager.goal]+
   ' · Change focus in manager settings.</p>'+unlock+recent;
 const priority='<label class="op-select">Spend first<select data-rule="priority">'+
   ['Charging','Cars','Refits','Districts'].map((label,i)=>'<option value="'+i+'" '+(a.priority===i?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 return master+priority+number('limit','Fleet cap · 0 unlimited')+
   (state.manager?toggle('away','Keep fleet targets while away','Apply cap, model and utilization to manager purchases.'):'')+
   rule('charge','Expand charging','Add two plugs or packs where the average wait is longest.',number('wait','Wait over (sec)'))+
   rule('buy','Buy cars','Add cars when the fleet stays busy.',
     number('utilization','Busy above (%)')+number('qty','Buy up to')+select('model','Model')+'<small id="auto-price"></small>')+
   rule('refit','Upgrade cars','Switch one car to a higher model per check.',
     select('source','From','Any lower model')+select('target','To','Best unlocked')+'<small id="auto-trade"></small>')+
   rule('send','Send cars','Favor the district with the most missed rides for one hour. Keeps existing shifts.',
     number('misses','Missed at least')+number('cap','Send up to'))+
   toggle('expand','Open districts','Buy the cheapest available district each hour.')+recent;
}
function refreshAutomation(){
 const a=state.automation;
 const meter=$('auto-meter');
 if(!a||!meter)return;
 meter.dataset.hour=Math.floor(state.clock/15);
 const spent=spentToday(a);
 meter.style.width=(a.budget?Math.min(100,100*spent/a.budget):0)+'%';
 $('auto-spent').textContent=money(spent)+' of '+money(a.budget)+' spent today';
 if(!$('auto-price'))return;
 const quote=order=>{
   const q=batchQuote(order);
   return q.ok?[money(q.cost),spendingBlock(a,q.cost)].filter(Boolean).join(' · '):'Unavailable';
 };
 const qty=managerQuantity(a);
 $('auto-price').textContent=qty?plural(qty,'car')+' · '+models[orderModel(a.model)][0]+' · '+quote({source:-1,target:orderModel(a.model),qty}):'At fleet or garage limit';
 const target=autoTarget(a),source=autoSource(a,target);
 $('auto-trade').textContent=source>=target?(a.source===-1?'No lower models left':'Choose a higher model'):!fleet.some(c=>(c.model||0)===source)?'No matching cars':
   models[target][0]+' · '+quote({source,target,qty:1});
}
function changeAutomation(el){
 const key=el.dataset.rule,a=state.automation;
 if(!a||!level(47)&&(!state.manager||!['enabled','budget','reserve'].includes(key)))return false;
 if(['enabled','expand','away',...ruleKeys].includes(key))a[key]=el.checked;
 else if(key==='priority')a.priority=Math.max(0,Math.min(3,+el.value||0));
 else if(key==='limit')el.value=a.limit=Math.max(0,Math.min(100000,Math.trunc(+el.value)||0));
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
