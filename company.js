// One active street simulation. Each other branch holds a local snapshot and
// earns a statistical dividend while its detailed trips and plans are suspended.
const airportOpen=()=>city().airport?level(23):0;
const totalCars=()=>otherCities().reduce((n,[,b])=>n+b.cars,state.cars+(state.regional?.trips.length||0));
// Costs grow with the company up to 33 cars. Every estimate of a city's income
// asks for this, so it stops counting there.
function costlyCars(){
 let n=state.cars;
 if(n<33)for(const id in state.others)if((n+=state.others[id].cars)>=33)break;
 return Math.max(0,Math.min(25,n-8));
}
const totalZones=()=>otherCities().reduce((n,[,b])=>n+b.zones.length,state.zones.length);
const ownedProject=i=>!!state.projects?.[i];
// Costs in percent of fares. They start with the ninth car and level off at 33.
// Power is paid for apart from these, in power.js.
const gridOverhead=()=>Math.max(0,Math.min(18,costlyCars()*.72)-projectSavings()-level(21));
// Maintenance Centers trim upkeep, and group insurance covers the insurance.
const costWeights=()=>[0,6-level(21),ownedProject(0)?0:4,...(ownedProject(5)?[0,0]:[4,4])];
// Points that company projects take off the running costs.
const projectSavings=()=>(ownedProject(0)?4:0)+(ownedProject(5)?8:0);
// A goal in Boulder makes stations cheaper.
function overhead(charging=chargingDeal(),repairs=repairShare(state)){
 const weights=costWeights();
 return gridOverhead()*(1-((1-charging)*weights[3]+(1-repairs)*weights[1])/sumValues(weights));
}
// Regional managers add a quarter to what a city brings in while you are elsewhere.
const awayBonus=()=>1+(ownedProject(4)?.25:0)+.05*level(40)+rankSum('away');
const cityPay=b=>(b.dividend>0&&awayBonus()>1?Math.round(awayBonus()*b.dividend):b.dividend)||0;
// What reaches your balance, after the managers' shares.
const backgroundRate=()=>otherCities().reduce((n,[c,b])=>n+cityKeeps(b,c),0);
let fromCities=0;
function recordBackground(d,step){
 progressResearch(step);
 if(totalCities()===1)return;
 const amount=(state.fractionalPay||0)+runCities(step);
 const paid=Math.floor(amount);
 state.fractionalPay=amount-paid;fromCities+=paid;
 if(paid){d.dividends=(d.dividends||0)+paid;funds(paid)}
}
// Research, projects and managers change what cities earn, so bring the rates
// of the others along.
function improveCities(change,list=otherCities()){
 const income=(b,c)=>cityOutlook(...Object.values(citySize(b,c))).income,was=list.map(([c,b])=>income(b,c));
 change();
 list.forEach(([c,b],i)=>{
  const now=income(b,c);
  b.dividend=changedRate(b.dividend||0,was[i],now);
 });
 plans=new WeakMap();paces=new WeakMap();
}
// The rate a city keeps when you leave it. Reports from before your last stay
// describe the city as it was then, so only this visit's fares are measured. A
// short visit keeps the rate it had, changed by what was bought since.
function leavingRate(size){
 const v=state.visit;
 if(!v)return delegateRate();
 const days=state.reports.filter(d=>d.day>=v.day),secs=days.reduce((s,d)=>s+d.seconds,0)-v.seconds;
 const sure=Math.max(0,Math.min(1,(secs-60)/300)),kept=changedRate(v.rate,v.size,size);
 return Math.round(sure?kept*(1-sure)+delegateRate(v)*sure:kept);
}
// Growth counts in proportion to how well the city ran.
const changedRate=(rate,before,after)=>rate+(after-before)*(before>0?Math.max(.5,Math.min(1.5,rate/before)):1);
function delegateRate(since){
 // Use completed local fares over up to three days, excluding grants and
 // other-city income. Cap short samples so an express fare cannot dominate.
 const sample=state.reports.slice(0,3).filter(d=>!since||d.day>=since.day),first=since&&sample.some(d=>d.day===since.day)?since:{seconds:0,fares:0};
 const secs=sample.reduce((s,d)=>s+d.seconds,0)-first.seconds;
 // Campaigns stop when a manager takes over, so leave out what they earned.
 const gross=(sample.reduce((s,d)=>s+paidFares(d),0)-first.fares)/rankMore('here');
 const miles=typicalMiles();
 const typical=fleet.reduce((s,c)=>s+price(miles,false)*model(c)[4]*model(c)[5]*60/typicalPeriod(miles),0);
 const market=state.zones.reduce((n,z)=>n+marketDemand(z),0)*price(miles,true)*fleet.reduce((n,c)=>n+model(c)[4],0)/fleet.length;
 // Special riders, upgrades and partners bring in more than plain rides do.
 const {able,most,fare}=cityOutlook(...Object.values(sizeNow())),expected=Math.max(typical,meet(able,most)*fare);
 const base=secs<60?Math.min(market,typical*.55):Math.min(expected*2,gross*60/secs);
 return Math.round(.8*(base*(1-runningShare()/100)+dailyPay()/6)-runningRate()+parkingRate());
}
function branchSummary(b){
 return b.cars+(b.cars===1?' car':' cars')+' · '+b.zones.length+(b.zones.length===1?' district':' districts');
}
const perMin=n=>(n<0?'−':'+')+tight(Math.abs(Math.round(n)))+'/min';
const paidFares=d=>d.fares-(d.adFares||0);
const cityLine=(b,c)=>branchSummary(b)+' · '+perMin(cityKeeps(b,c));
function costReport(d){
 if(!d.expenses)return '';
 const categories=['Power','Maintenance','Insurance','Stations','Licenses','Vehicle ownership'];
 const costs=categories.map((name,i)=>summaryRow(name,money(d.ledger?.[i]||0))).join('');
 return costs;
}
function chargeExpense(d,fare,percent){
 const fee=Math.round(fare*percent/100);
 if(!fee)return 0;
 // Allocate by cumulative thresholds, leaving no rounding remainder.
 const ledger=d.ledger??=[0,0,0,0,0];
 const shares=costWeights();shares[1]*=repairShare(state);shares[3]*=chargingDeal();
 let sum=0;const weights=shares.map(n=>sum+=n);
 const paid=(d.ownership||0)+ledger[0],prior=(d.expenses||0)-paid;
 const after=prior+fee;
 const scale=weights[4];
 let assigned=0;
 for(let i=0;i<5;i++){
   const cumulative=Math.round(after*weights[i]/scale)-Math.round(prior*weights[i]/scale);
   ledger[i]+=cumulative-assigned;
   assigned=cumulative;
 }
 d.expenses=after+paid;
 return fee;
}
// States start open where the company has a city, until the player folds one.
const stateOpen=code=>state.display.states?.[code]??ownedCities().some(([c])=>c.stateCode===code);
const foldState=code=>{if(!stateNames[code])return;(state.display.states??={})[code]=!stateOpen(code);refresh()};
function companyPanel(){
 const row=(c,b,end)=>'<section class="city-row"><div class="entry">'+button('goals-'+c.id,'<span>'+c.name+goalMarks(c.id)+'</span><small data-city="'+c.id+'">'+(b===state?branchSummary(b):cityLine(b,c))+'</small>','city-name')+end+'</div>'+(totalCities()>1?managerLine(c.id):'')+'</section>';
 const mine=c=>c===city()||!!state.others?.[c.id];
 const line=c=>c===city()?row(c,state,strong('Here')):mine(c)?row(c,state.others[c.id],button('switchcity-'+c.id,'Go there','cost')):
  rankIndex()<1?entry(c.name,'Opens at '+ranks[1][0],icon('lock-keyhole')):entry(c.name,c.neighbors.length+' districts',button('switchcity-'+c.id,'Open · '+short(permitFor(c.id)),'cost'));
 const group=code=>{
  const all=cityList.filter(c=>c.stateCode===code),here=code===city().stateCode,open=stateOpen(code);
  const list=[...all.filter(c=>c===city()),...all.filter(c=>c!==city()&&mine(c)),...all.filter(c=>!mine(c))];
  return '<section class="state"><button class="state-head" data-action="cities-'+code+'" aria-expanded="'+open+'"><span class="detail"><b>'+stateNames[code]+'</b><small>'+(all.length>1?all.filter(mine).length+' of '+all.length+' cities open':all[0].name)+'</small></span>'+icon('chevron-down')+'</button>'+
   (open?list.map(line).join('')+(here&&neighboringCities().length?button('metro',icon('map')+'<span class="detail">'+(state.display.both?'Show only '+cityName():'See '+stateNames[code]+' cities on one map')+'</span>'+icon('chevron-right'),'row quiet'):''):'')+'</section>';
 };
 // The state being played comes first, then the rest by name.
 const codes=[...new Set(cityList.map(c=>c.stateCode))].sort((a,b)=>(b===city().stateCode)-(a===city().stateCode)||stateNames[a].localeCompare(stateNames[b]));
 return rankCard()+operationsLink('regional')+button('branches','Compare cities','plain')+'<h3>Cities</h3>'+button('globe',icon('globe')+'<span class="detail">World view</span>'+icon('chevron-right'),'row quiet')+codes.map(group).join('')+
  '<h3>Projects</h3>'+projectList();
}
// Every car in the garage adds 12% to all prices, so the models stay as far
// apart as they start. Reductions stop short of what a used car sells for.
const vehiclePrice=(t,n,b=state)=>Math.round(models[t][1]*Math.max(hasSkill(b,'tenthCar')?.62:.56,(1+.12*Math.max(0,n))*Math.max(1,n/50)*(ownedProject(6)?.8:1)*(1-.05*level(39))*rankLess('cars')*staffPrice(b,fleetCare)*luxuryDeal(b,t))/5)*5;
let batch;
function batchQuote(order=batch){
 const {source,target,qty}=order;
 const buying=source===-1;
 const ids=buying?[]:fleet.flatMap((c,i)=>(c.model||0)===source?[i]:[]);
 const free=buying?capacity()-fleet.length:ids.length;
 const ok=target!==source&&models[target]&&modelOpen(target)&&Number.isSafeInteger(qty)&&qty>=1&&qty<=free;
 let cost=0;
 if(Number.isSafeInteger(qty)&&qty<=free&&models[target]){
   if(buying)for(let i=0;i<qty;i++)cost+=newCarPrice(target,i);
   else cost=qty*swapCost(source,target);
 }
 const discount=buying&&qty>=5&&ownedProject(1)?Math.round(cost*.1):0;
 const volume=buying&&qty>=5?Math.max(0,Math.min(Math.round((cost-discount)*volumeRate()/100),cost-discount-models[target][1]*qty/2)):0;
 return {ids:ids.slice(0,qty),ok,cost:cost-discount-volume,discount:discount+volume,volume,free};
}
function batchPanel(){
 const select=(key,label,list)=>'<label class="op-select">'+label+'<select data-batch="'+key+'">'+list.map(([i,name])=>'<option value="'+i+'" '+(i===batch[key]?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 const sources=[[-1,'Buy new cars'],...models.flatMap(([name],i)=>{
  const n=fleet.filter(c=>(c.model||0)===i).length;return n?[[i,name+' × '+n]]:[];
 })];
 const targets=models.flatMap(([name],i)=>i!==batch.source?[[i,name+(modelOpen(i)?'':' · '+modelNeeds(i))]]:[]);
 const q=batchQuote(),buy=batch.source===-1;
 return select('source','Action',sources)+select('target','Model',targets)+(q.free>250?'<label class="op-select">How many, up to '+fmt(q.free)+'<input data-batch="qty" type="number" min="1" max="'+q.free+'" value="'+batch.qty+'"></label>':select('qty','How many',Array.from({length:Math.max(1,q.free)},(_,i)=>[i+1,i+1])))+
 '<div class="op-card"><small>'+batch.qty+' × '+models[batch.target][0]+'</small><strong>'+money(Math.abs(q.cost))+'</strong><small>'+
 (q.discount?(q.volume?'Order savings · ':'Factory savings · ')+money(q.discount):buy?'New cars':q.cost<0?'Back to you':'After trade-in')+'</small><small>'+short(batch.qty*models[batch.target][7])+'/min to run these cars</small></div>'+
 '<div class="foot">'+(!q.free?button('depots','Garage full · Manage depots'):!q.ok?'<p class="lock-note">'+modelNeeds(batch.target)+'</p>':button('applybatch',buy?'Buy '+fmt(batch.qty)+' for '+(q.cost?money(q.cost):'free'):swapText(' '+fmt(batch.qty),q.cost)))+'</div>';
}
function applyBatch(){
 const q=batchQuote();
 if(!q.ok||(q.cost>0&&q.cost>state.balance))return;
 fulfillOrder(batch,q);
 sheet.close();toast(batch.qty+' × '+models[batch.target][0]+' online');
}
function fulfillOrder({source,target,qty},q){
 state.balance-=q.cost;
 if(source===-1){
   markChange('fleet size');
   countBought(state,target,qty);deployCars(qty,target);
 }else{
   markChange('models');
   for(const i of q.ids)convertCar(fleet[i],target);
 }
}
function convertCar(c,t){
 c.packBase=Math.max(c.packBase||0,model(c)[3],models[t][3]);c.model=t;
}
