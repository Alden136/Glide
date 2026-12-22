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
 return costs;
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
 const goal=(label,have,want)=>stat(label,fmt(have)+(want>have?' / '+fmt(want):''));
 let html='<div class="op-card"><small>Rank '+(r+1)+' of '+ranks.length+'</small><strong>'+ranks[r][0]+'</strong>'+
 '<div class="op-grid">'+goal('Cars',totalCars(),next?.[1])+goal('Districts',totalZones(),next?.[2]??districtCount)+goal('Cities',sites,next?.[3])+'</div>'+
 '<span class="track"><span style="width:'+100*progress+'%"></span></span>'+(next?'<small>Next: '+next[0]+'</small>':'')+'</div><h3>Cities</h3>'+
 entry(cityName(),branchSummary(state),strong('Here'));
 for(const [c,b] of otherCities())
  html+=entry(c.name,branchSummary(b)+' · '+(b.dividend>=0?'+':'')+short(b.dividend)+'/min',button('switchcity-'+c.id,'Go there','cost'));
 for(const c of cityList){
  if(c===city()||state.others?.[c.id])continue;
  html+=r<1?entry(c.name,'Opens at '+ranks[1][0],icon('lock-keyhole')):entry(c.name,c.neighbors.length+' districts',button('switchcity-'+c.id,'Open · '+short(c.permit),'cost'));
 }
 html+=button('metro',icon('map')+'<span class="detail">'+(state.display.both?'Show only '+cityName():'See '+(cityList.length>2?'every city':'both cities')+' on one map')+'</span>'+icon('chevron-right'),'row quiet')+'<h3>Projects</h3>';
 projects.forEach(([name,cost,desc],i)=>{
  html+=entry(name,desc,ownedProject(i)?icon('check'):r<i+1?icon('lock-keyhole'):button('project-'+i,short(cost),'cost'));
 });
 return html;
}
function acquireProject(i){
 if(!projects[i]||rankIndex()<i+1||ownedProject(i)||state.balance<projects[i][1])return;
 state.balance-=projects[i][1];(state.projects??=[])[i]=true;markChange('company projects');fillWorkshops(fleet);show('company');
}
const vehiclePrice=(t,n)=>Math.round(models[t][1]*1.14**Math.min(10,n)*1.06**Math.min(10,Math.max(0,n-10))*(1+.035*Math.min(80,Math.max(0,n-20)))/5)*5;
let batch;
function batchQuote(order=batch){
 const {source,target,qty}=order;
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
 return select('source','Action',sources)+select('target','Model',targets)+(q.free>250?'<label class="op-select">How many, up to '+fmt(q.free)+'<input data-batch="qty" type="number" min="1" max="'+q.free+'" value="'+batch.qty+'"></label>':select('qty','How many',Array.from({length:Math.max(1,q.free)},(_,i)=>[i+1,i+1])))+
 '<div class="op-card"><small>'+batch.qty+' × '+models[batch.target][0]+'</small><strong>'+money(q.cost)+'</strong><small>'+
 (q.discount?'Factory savings · '+money(q.discount):buy?'New cars':'After trade-in')+'</small></div>'+
 '<div class="foot">'+(!q.free?button('depots','Garage full · Manage depots'):!q.ok?'<p class="lock-note">'+fmt(Math.max(0,models[batch.target][2]-state.rides))+' more rides to unlock</p>':button('applybatch',(buy?'Buy ':'Upgrade ')+fmt(batch.qty)+' for '+money(q.cost)))+'</div>';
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
