// One active street simulation. Each other branch holds a local snapshot and
// earns a statistical dividend while its detailed trips and plans are suspended.
const airportOpen=()=>city().airport?level(23):0;
const totalCars=()=>otherCities().reduce((n,[,b])=>n+b.cars,state.cars);
const totalZones=()=>otherCities().reduce((n,[,b])=>n+b.zones.length,state.zones.length);
const ranks=[
 ['Startup',1,1,1,'Build your first local fleet'],
 ['Local Operator',10,3,1,'Aurora permit and group insurance'],
 ['City Operator',50,10,1,'Factory contracts'],
 ['Regional Operator',150,20,2,'Regional Fleet Headquarters'],
 ['Metro Network',200,36,2,'Colorado network complete']
];
function rankIndex(){
 return ranks.findLastIndex(([,cars,zones,sites])=>totalCars()>=cars&&totalZones()>=zones&&totalCities()>=sites);
}
const projects=[
 ['Group insurance',12000,'Reduce operating costs by 4 percentage points'],
 ['Factory contracts',85000,'Save 10% on bulk purchases of five or more cars'],
 ['Regional Fleet Headquarters',350000,'Add 25 spaces at each city’s original site and save 25% on depot construction and upgrades']
];
const ownedProject=i=>!!state.projects?.[i];
const overhead=()=>Math.max(0,Math.min(25,totalCars()-8)-(ownedProject(0)?4:0));
const backgroundRate=()=>otherCities().reduce((n,[,b])=>n+(b.dividend||0),0);
function recordBackground(d,step){
 if(totalCities()===1)return;
 const amount=(state.fractionalPay||0)+backgroundRate()*step/60;
 const paid=Math.floor(amount);
 state.fractionalPay=amount-paid;
 if(paid){d.dividends=(d.dividends||0)+paid;funds(paid)}
}
function delegateRate(){
 // Use completed local fares over up to three days, excluding grants and
 // other-city income. Cap short samples so an express fare cannot dominate.
 const sample=state.reports.slice(0,3);
 const secs=sample.reduce((s,d)=>s+d.seconds,0);
 // Campaigns stop when a manager takes over, so leave out what they earned.
 const gross=sample.reduce((s,d)=>s+d.fares-(d.adFares||0),0);
 const miles=typicalMiles();
 const typical=fleet.reduce((s,c)=>s+price(miles,false)*model(c)[4]*model(c)[5]*60/typicalPeriod(miles),0);
 const market=state.zones.reduce((n,z)=>n+marketDemand(z),0)*price(miles,true)*fleet.reduce((n,c)=>n+model(c)[4],0)/fleet.length;
 const base=secs<60?Math.min(market,typical*.55):Math.min(typical*2,gross*60/secs);
 return Math.round(.8*(base*(1-overhead()/100)+dailyPay()/6)-runningRate());
}
// Leave this city to a manager and take over another, opening it if needed.
function switchCity(to){
 const target=cityList[to],joined=state.others?.[to];
 if(!target||target===city()||!joined&&(rankIndex()<1||state.balance<(target.permit||0)))return;
 if(!save()){toast('Storage unavailable · stayed in '+cityName());return}
 const {others,...branch}=state,rest={...others,[city().id]:branch};
 delete rest[to];
 const shared={};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','projects','saved','fractionalPay']){
   shared[k]=branch[k];delete branch[k];
 }
 branch.dividend=delegateRate();
 if(!joined)shared.balance-=target.permit||0;
 const next={...(joined||initial(to)),...shared,city:to,others:rest,version:4};
 try{localStorage.setItem(saveKey,JSON.stringify(next))}
 catch{toast('Storage full · city unchanged');return}
 ready=false;location.reload();
}
function branchSummary(b){
 return b.cars+(b.cars===1?' car':' cars')+' · '+b.zones.length+(b.zones.length===1?' district':' districts');
}
function costReport(d){
 if(!d.expenses)return '';
 const categories=['Power','Maintenance','Insurance','Stations','Licenses','Vehicle ownership'];
 const costs=categories.map((name,i)=>summaryRow(name,money(d.ledger?.[i]||0))).join('');
 return '<h3>Operating costs</h3>'+costs+'<small>Ownership accrues at $2 per car per minute. Other expenses come from fares at drop-off.</small>';
}
function chargeExpense(d,fare,percent){
 const fee=Math.round(fare*percent/100);
 if(!fee)return 0;
 // Allocate by cumulative thresholds, leaving no rounding remainder.
 const ledger=d.ledger??=[0,0,0,0,0];
 const weights=ownedProject(0)?[7,13,13,17,21]:[7,13,17,21,25];
 const prior=(d.expenses||0)-(d.ownership||0);
 const after=prior+fee;
 const scale=weights[4];
 let assigned=0;
 for(let i=0;i<5;i++){
   const cumulative=Math.round(after*weights[i]/scale)-Math.round(prior*weights[i]/scale);
   ledger[i]+=cumulative-assigned;
   assigned=cumulative;
 }
 d.expenses=after+(d.ownership||0);
 return fee;
}
function companyPanel(){
 const r=rankIndex(),next=ranks[r+1],sites=totalCities();
 const districtCount=cityList.reduce((n,c)=>n+c.neighbors.length,0);
 const progress=next?Math.min(totalCars()/next[1],totalZones()/next[2],sites/next[3]):totalZones()/districtCount;
 let html='<div class="op-card corp"><small>COMPANY RANK &nbsp; '+(r+1)+' / '+ranks.length+'</small><strong>'+ranks[r][0]+'</strong>'+
 '<div class="op-grid">'+stat('Cars',totalCars())+stat('Districts',totalZones())+stat('Cities',sites)+'</div>'+
 '<div class="line"><i style="width:'+100*progress+'%"></i></div><small>'+(next?'Next · '+next[0]+' at '+next[1]+' cars, '+next[2]+' districts and '+next[3]+' '+(next[3]===1?'city':'cities'):totalZones()<districtCount?totalZones()+' / '+districtCount+' districts in service':ranks[r][4])+'</small></div>'+
 entry('Company funds','Shared cash and research',cash,'wallet')+
 entry(cityName()+' · Live',branchSummary(state),button('stats','Overview','cost'),'map-pin','blue');
 for(const [c,b] of otherCities())
  html+=entry(c.name+' · Managed',branchSummary(b)+' · '+(b.dividend>=0?'+':'')+short(b.dividend)+'/min',button('switchcity-'+c.id,'Switch','cost'),'map-pin','gold');
 for(const c of cityList){
  if(c===city()||state.others?.[c.id])continue;
  html+=entry(c.name+', CO',c.neighbors.length+' districts · '+c.summary,money(c.permit),'map-pin','gold');
  html+=r<1?'<p>Reach Local Operator to open '+c.name+' with a Compact and two charging ports.</p>':button('switchcity-'+c.id,'Launch '+c.name+' · '+money(c.permit))+'<p>Includes one Compact and two charging ports.</p>';
 }
 html+=button('metro',state.display.both?'Show only '+cityName()+' on the map':'See '+(cityList.length>2?'every city':'both cities')+' on one map','entry op-link');
 html+='<small>Managed cities pay 80% of estimated operating income, less full vehicle ownership costs. Trips and shift timers resume when you switch back. Fleets, districts and stations stay local.</small>'+
 '<h3>Operations</h3>'+entry('Vehicle ownership','Every local car costs $2/min at 1×, including idle cars.',short(runningRate())+'/min','car-front')+entry('Fare expenses','One percentage point per car above eight, up to 25% of fares before insurance savings.',overhead()+'%','coins')+
 button('report','View earnings and expenses','entry op-link')+'<h3>Company projects</h3>';
 projects.forEach(([name,cost,desc],i)=>{
  html+=entry(name,desc,ownedProject(i)?strong('Owned'):r<i+1?'<small>'+ranks[i+1][0]+'</small>':button('project-'+i,money(cost),'cost'));
 });
 return html+button('depots','Manage depots','entry op-link')+button('bulk','Manage fleet batches','entry op-link');
}
function acquireProject(i){
 if(!projects[i]||rankIndex()<i+1||ownedProject(i)||state.balance<projects[i][1])return;
 state.balance-=projects[i][1];(state.projects??=[])[i]=true;markChange('company projects');fillWorkshops(fleet);show('company');
}
const vehiclePrice=(t,n)=>Math.round(models[t][1]*1.14**Math.min(10,n)*1.06**Math.min(10,Math.max(0,n-10))*(1+.035*Math.min(80,Math.max(0,n-20)))/5)*5;
let batch;
function batchQuote(){
 const {source,target,qty}=batch;
 const buying=source===-1;
 const ids=buying?[]:fleet.flatMap((c,i)=>(c.model||0)===source?[i]:[]);
 const free=buying?capacity()-fleet.length:ids.length;
 const ok=target>source&&models[target]&&state.rides>=models[target][2]&&Number.isSafeInteger(qty)&&qty>=1&&qty<=free;
 let cost=0;
 const owned=fleet.filter(c=>(c.model||0)===target).length-(target?0:state.startingCars??1);
 if(Number.isSafeInteger(qty)&&qty<=free&&models[target])
   for(let i=0;i<qty;i++)cost+=vehiclePrice(target,Math.max(0,owned+i))-(buying?0:models[source][1]);
 const discount=buying&&qty>=5&&ownedProject(1)?Math.round(cost*.1):0;
 return {ids:ids.slice(0,qty),ok,cost:cost-discount,discount,free};
}
function batchPanel(){
 const select=(key,label,list)=>'<label class="op-select">'+label+'<select data-batch="'+key+'">'+list.map(([i,name])=>'<option value="'+i+'" '+(i===batch[key]?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 const sources=[[-1,'Buy new cars'],...models.slice(0,-1).flatMap(([name],i)=>{
  const n=fleet.filter(c=>(c.model||0)===i).length;return n?[[i,name+' × '+n]]:[];
 })];
 const targets=models.flatMap(([name,,rides],i)=>i>batch.source?[[i,name+(rides>state.rides?' · '+rides+' rides':'')]]:[]);
 const q=batchQuote(),buy=batch.source===-1;
 return entry(cityName()+' · '+fmt(fleet.length)+' / '+fmt(capacity()),'Available funds',cash)+
 select('source','Action',sources)+select('target','Model',targets)+(q.free>250?'<label class="op-select">Quantity · up to '+fmt(q.free)+'<input data-batch="qty" type="number" min="1" max="'+q.free+'" value="'+batch.qty+'"></label>':select('qty','Quantity',Array.from({length:Math.max(1,q.free)},(_,i)=>[i+1,i+1])))+
 '<div class="op-card"><small>'+batch.qty+' × '+models[batch.target][0]+'</small><strong>'+money(q.cost)+'</strong><small>'+
 (buy?(q.discount?'Factory savings · '+money(q.discount):'Includes each successive price increase'):'Includes trade credit · '+(q.ids.length>6?'first '+fmt(q.ids.length)+' matching cars':q.ids.map(i=>'#'+(i+1)).join(', ')))+'</small></div>'+
 (buy?fleetGuide(batch.qty):'')+
 (!q.free?button('depots','Fleet full · Manage depots'):!q.ok?'<p>Unlock this model at '+models[batch.target][2]+' rides.</p>':button('applybatch',(buy?'Buy ':'Upgrade ')+batch.qty+' · '+money(q.cost)))+
 (buy?'<p>New vehicles join '+cityName()+'. Each needs a free fleet space.</p>':'<p>Upgrades keep each car’s charge, route and booked fare. Cars are selected in number order.</p>')+button('garage','Back to Garage','entry');
}
function applyBatch(){
 const q=batchQuote();
 if(!q.ok||q.cost>state.balance)return;
 state.balance-=q.cost;
 if(batch.source===-1){
   markChange('fleet size');
   deployCars(batch.qty,batch.target);
 }else{
   markChange('models');
   for(const i of q.ids)convertCar(fleet[i],batch.target);
 }
 sheet.close();toast(batch.qty+' × '+models[batch.target][0]+' online');
}
function convertCar(c,t){
 c.packBase=Math.max(c.packBase||0,model(c)[3],models[t][3]);c.model=t;
}
