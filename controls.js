// Session navigation. Never store references to fleet objects in a save.
const panelPositions=new Map(),rosterPages=new Map(),cameras=new Map();
let resetScroll=false,openedKey='',inspectedId=-1,mapPick=-1;
function rememberPanel(was,type){
 if(was&&openedKey)panelPositions.set(openedKey,sheet.scrollTop);
 if(rosterMenus.includes(was))rosterPages.set(was,rosterPage);
 if(was==='garage')garageScroll=sheet.scrollTop;
 if(!type)openedKey='';
}
function restorePanel(type,same,scroll){
 const detail=lowPanel(type)||['zone','station','site','goals','manager'].includes(type);
 const key=type==='upgrades'?type+tab:detail?type+zoneId:type;
 openedKey=key;
 const position=panelPositions.get(key)??0;
 sheet.scrollTop=resetScroll?0:same?scroll:type==='garage'?garageScroll:position;
 resetScroll=false;
}
function resetControls(){
 panelPositions.clear();rosterPages.clear();openedKey='';resetScroll=false;rosterViews.clear();
 inspectedId=mapPick=-1;filteredIds=null;portSelection.clear();mapHits=[];
}
const rosterViews=new Map();
let filteredIds=null;
const rosterMenus=['garage','cells','dispatch'];
function prepareRoster(type,was){
 filteredIds=null;
 if(!rosterMenus.includes(type))return;
 if(was!==type)rosterPage=rosterPages.get(type)??0;
 const filters=rosterViews.get(type);
 if(filters){
   filteredIds=[];
   fleet.forEach((c,i)=>{
     const {number,model,status,district,charge}=filters;
     if(number&&+number!==i+1||model!==''&&+model!==(c.model||0))return;
     if(district!==''&&+district!==stops[c.waiting||c.power?c.drop:c.pickup]?.zone)return;
     if(charge&&c.battery*100>+charge)return;
     if(status==='Idle'&&!c.waiting||status==='Active'&&(c.waiting||c.power)||
        status==='Charging'&&c.power!=='charging'||status==='In line'&&c.power!=='queue')return;
     filteredIds.push(i);
   });
 }
 if(type==='dispatch'&&(was!=='dispatch'||mapPick>=0)){
   inspectedId=mapPick>=0?mapPick:fleet.indexOf(selectedCar);mapPick=-1;
   const index=filteredIds?filteredIds.indexOf(inspectedId):inspectedId;
   if(index>=0){rosterPage=Math.floor(index/pageSize);resetScroll=true}
 }
 rosterPage=Math.max(0,Math.min(rosterPage,Math.ceil((filteredIds?.length??fleet.length)/pageSize)-1));
}
function fleetTools(){
 const f=rosterViews.get(menu)||{};
 const field=(key,label,options)=>'<label>'+label+'<select name="'+key+'"><option value="">All</option>'+
   options.map(([v,name])=>'<option value="'+v+'" '+(f[key]===String(v)?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 const districtsByName=state.zones.map(z=>[z,districts[z].name]).sort((a,b)=>a[1].localeCompare(b[1]));
 return '<details class="fleet-search"><summary>Find cars <span>'+(filteredIds?fmt(filteredIds.length)+' found':'Filters')+icon('chevron-down')+'</span></summary>'+
 '<form id="filter-cars"><label>Car number<input name="number" type="number" inputmode="numeric" min="1" placeholder="All" value="'+(f.number||'')+'"></label>'+
 field('model','Model',models.map(([name],i)=>[i,name]))+
 field('status','Status',['Active','Idle','Charging','In line'].map(v=>[v,v]))+
 field('charge','Battery',[10,25,50,75].map(v=>[v,'≤ '+v+'%']))+
 field('district','Service district',districtsByName)+
 '<div class="pair"><button type="button" class="plain" data-action="clearfilters">Clear</button><button class="primary">Apply</button></div></form></details>'+
 (filteredIds?'<div class="filter-note"><span>'+(filteredIds.length?'Matches at last refresh':'No matches')+'</span>'+button('refreshfilters','Refresh','cost')+button('clearfilters','Clear','cost')+'</div>':'');
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='filter-cars')return;
 e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target));
 if(Object.values(f).some(Boolean))rosterViews.set(menu,f);else rosterViews.delete(menu);
 act('refreshfilters');
});
function compositionPanel(){
 const counts=models.map(()=>0);
 for(const car of fleet)counts[car.model||0]++;
 return counts.map((count,i)=>count?button('switchmodel-'+i,miniCar(i)+'<span class="detail"><b>'+models[i][0]+'</b><small>'+fmt(count)+' · '+short(count*models[i][7])+'/min</small></span>Switch'+icon('chevron-right'),'row'):'').join('');
}
function buyShortcuts(){
 return '<div class="buy-tools">'+button('matchfleet','Meet demand','cost')+button('fillgarage','Fill garage','cost')+'<small id="run-cost"></small></div>';
}

// Add exactly one pair to each selected existing station. Building new
// stations has a separate escalating price and remains an individual order.
const chargeTabs=page=>pages(page,[['power','Stations'],['cells','Cars']]);
const loadClass=(z,used,waiting)=>!plugsAt(z)?'none':waiting?'queue':used>=plugsAt(z)?'full':used?'active':'idle';
const portSelection=new Set();
const canGrow=z=>state.zones.includes(z)&&state.ports[z]>0&&state.ports[z]+2<=hubLimit(z);
function portQuote(){
 let cost=0;
 for(const z of portSelection){
   if(!canGrow(z))return Infinity;
   cost+=portCost(z);
 }
 return cost;
}
function portPanel(){
 const available=state.zones.filter(canGrow);
 if(!available.length)return '<p>No stations with room for another pair.</p>';
 return '<div class="pair">'+button('allports','Select all','plain')+button('noports','Clear','plain')+'</div>'+
 available.map(z=>'<label class="map-option port-option"><input type="checkbox" data-grow="'+z+'" '+(portSelection.has(z)?'checked':'')+'><span>'+districts[z].name+'<small>+2 '+stationKinds[kindAt(z)].unit+'s</small></span><b>'+money(portCost(z))+'</b></label>').join('')+
 '<div class="foot">'+button('growports','Select stations')+'</div>';
}
function refreshPortQuote(){
 const b=sheet.querySelector('[data-action=growports]');
 if(!b)return;
 const cost=portQuote(),n=portSelection.size;
 b.disabled=!n||!Number.isFinite(cost)||cost>state.balance;
 setText(b,n?'Upgrade '+plural(n,'station')+' · '+money(cost):'Select stations');
}
function growSelected(){
 const cost=portQuote();
 if(!portSelection.size||!Number.isFinite(cost)||cost>state.balance)return;
 expandStations(portSelection,cost);
 recordEvent('Expanded '+plural(portSelection.size,'station')+' · '+money(cost));
 portSelection.clear();show('power');
}
function expandStations(zones,cost){
 markChange('ports');state.balance-=cost;
 for(const z of zones)state.ports[z]+=2;
 layerStamp='';planCharging();fillPorts();drawMap();
}

// Quick navigation and company totals.
function branchPanel(){
 const branches=[[city(),state],...otherCities()];
 return '<div class="specs">'+spec('',fmt(totalCars()),'cars')+spec('',coverage().toFixed(1),areaUnit())+spec('',perMin(rate()),'estimated net')+'</div>'+
 branches.map(([c,b])=>{
   const here=b===state,net=Math.round(here?rate()-backgroundRate():cityKeeps(b,c));
   const share=Math.round(100*b.zones.length/c.neighbors.length);
   return button(here?'close':'switchcity-'+c.id,'<span class="detail"><b>'+c.name+'</b><small>'+plural(b.cars,'car')+' · '+coverageIn(c,b.zones).toFixed(1)+(inKilometers()?' km²':' mi²')+
    ' · '+share+'% open</small><small>'+perMin(net)+' · '+short(Math.round(net/b.cars))+'/car/min</small></span>'+(here?'Here':icon('arrow-right')),'row');
 }).join('');
}
function dashMetric(net){
 switch(state.display.metric){
 case 'Coverage':return coverage().toFixed(1)+(inKilometers()?' km²':' mi²')+' covered';
 case 'Fleet':return plural(totalCars(),'car')+' · '+totalCities()+(totalCities()===1?' city':' cities');
 case 'Demand':return fmt(totalDemand())+' requests/min';
 case 'Rides':return plural(state.rides,'ride');
 default:return (net<0?'':'+')+short(net)+' a minute';
 }
}
let savedAt=0;
function noteSaved(){
 savedAt=Date.now();
 if(sheet.open&&menu==='settings')setText($('last-save'),saveLabel());
}
const saveLabel=()=>savedAt?'Saved at '+new Date(savedAt).toLocaleTimeString():'Autosave enabled in this browser.';
function recordEvent(text,id=city().id){
 if(!Array.isArray(state.activity))state.activity=[];
 state.activity.unshift([Date.now(),id,text.replace(/[<>&"]/g,'')]);
 if(state.activity.length>60)state.activity.length=60;
}
const activityLink=()=>button('history',icon('clock-3')+'<span class="detail">Activity history</span>'+icon('chevron-right'),'row quiet');
function activityPanel(){
 const events=Array.isArray(state.activity)?state.activity:[];
 return events.filter(e=>Array.isArray(e)&&typeof e[2]==='string'&&cityList[e[1]]).slice(0,60).map(([at,id,title])=>
 entry(title.replace(/[<>&"]/g,''),cityList[id].name+' · '+new Date(at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}),'')).join('')||'<p>Milestones, research and manager updates will appear here.</p>';
}

// District lookup and map overlays. Reuse the street map and redraw a
// transparent layer only when the view or the underlying values change.
const layerNames=['Standard','Demand','Missed rides','Charging','Traffic'];
const layerKeys=['',['<12/min','12–19','20+'],['0 today','1–9','10+'],['Free','Full','Queue']];
let lens=0,mapHits=[],layerStamp='',layerCanvas;
function districtSearch(){
 return '<div class="district-search"><input type="search" id="district-query" placeholder="Find a district" aria-label="Find a district" autocomplete="off"><div id="district-found"></div></div>';
}
function findDistricts(value){
 const query=value.trim().toLowerCase(),results=$('district-found');
 results.hidden=!query;
 const available=new Set(query?nextZones():[]);
 results.innerHTML=query?districts.map((d,i)=>d.name.toLowerCase().includes(query)?
 button('findarea-'+i,'<span class="detail">'+d.name+'<small>'+(state.zones.includes(i)?'Open':available.has(i)?'Available':'Locked')+'</small></span>'+icon('locate-fixed'),'row'):'').join('')||'<p>No districts found</p>':'';
}
function explorePanel(){
 return districtSearch()+'<h3>'+cityName()+' layers</h3>'+layerNames.map((name,i)=>button('layer-'+i,'<span class="detail">'+name+'</span>'+(i===lens?icon('check'):''),'row')).join('');
}
function showLayer(i){
 lens=i;layerStamp='';sheet.close();
 const key=$('layer-key');
 key.hidden=!i;
 key.innerHTML=i?'<b>'+layerNames[i]+'</b>'+(i===4?trafficNames:layerKeys[i]).map((v,j)=>'<span class="tone-'+j+'">'+v+'</span>').join('')+(i===3?'<span class="tone-3">None</span>':''):'';
 $('map-tools').setAttribute('aria-pressed',!!i);
 if(!i)layerCanvas=null;
 drawMap();
}
function paintLayer(c){
 const stamp=[lens,city().id,state.zones.length,width,height,pixel,view.x,view.y,view.k,midY,Math.floor(state.clock)].join('/');
 if(layerStamp!==stamp){
   layerStamp=stamp;
   layerCanvas??=document.createElement('canvas');
   if(layerCanvas.width!==c.canvas.width)layerCanvas.width=c.canvas.width;
   if(layerCanvas.height!==c.canvas.height)layerCanvas.height=c.canvas.height;
   const g=layerCanvas.getContext('2d'),[x,y]=screen(0,0),k=view.k*pixel;
   g.resetTransform();g.clearRect(0,0,layerCanvas.width,layerCanvas.height);
   g.setTransform(k,0,0,k,x*pixel,y*pixel);
   const occupied=[],lines=[];
   if(lens===3)for(const car of indexFleet()?.active||fleet){
     if(car.power==='charging')increase(occupied,car.station,1);
     if(car.power==='queue')lines[car.station]=true;
   }
   for(const z of state.zones){
     let band;
     if(lens===1)band=tier(z);
     if(lens===2)band=missedIn(z)>=10?2:missedIn(z)?1:0;
     if(lens===3)band=!plugsAt(z)?3:lines[z]?2:(usesPacks(z)?packsReady(z)<=0:occupied[z]>=plugsAt(z))?1:0;
     if(lens===4)band=trafficLevel(z);
     g.fillStyle=['#22c5a656','#ffbf1470','#ff653e88','#899da260'][band];
     g.fill(districts[z].outline);
   }
 }
 c.save();c.resetTransform();c.drawImage(layerCanvas,0,0);c.restore();
}
function tapVehicle(e){
 if(!ready||!e.detail||e.target.closest('button,a'))return false;
 const box=$('map').getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
 let distance=22,hit;
 for(let i=mapHits.length-1;i>=0;i--){
   const car=mapHits[i],d=Math.hypot(x-car.x,y-car.y);
   if(d<distance){distance=d;hit=car.car}
 }
 if(!hit)return false;
 mapPick=fleet.indexOf(hit);
 if(mapPick<0)return false;
 rosterViews.delete('dispatch');resetScroll=true;show('dispatch');return true;
}
function rememberCity(){
 if(view.auto||following||lookedAt&&lookedAt.x===view.x&&lookedAt.y===view.y)cameras.delete(city().id);
 else cameras.set(city().id,{...view,both:metroOn()});
}
function restoreCity(){
 const at=cameras.get(city().id);
 if(!at||at.both!==metroOn())return;
 Object.assign(view,{x:at.x,y:at.y,k:at.k,auto:false});drawMap();
}

// The study price is prepaid. Check prerequisites in the proposed order
// without changing progress, repricing or refunding any of the studies.
function moveStudy(i,step){
 const r=lab(),list=linedUp().slice(),to=i+step;
 if(!list[i]||!list[to])return;
 [list[i],list[to]]=[list[to],list[i]];
 const {done,topics,queue}=r;
 let valid=true;
 try{
   r.done=structuredClone(done);r.topics=[...topics];r.queue=[];
   activeStudies().forEach(markStudied);
   for(const s of list){
     if(!studyOffer(s)){valid=false;break}
     markStudied(s);
   }
 }finally{Object.assign(r,{done,topics,queue})}
 if(!valid){toast('Keep required research first');return}
 r.queue=list;show('research');
}
function queueList(){
 const list=linedUp();
 if(!list.length)return '';
 return '<h3>Research queue</h3>'+list.map((s,i)=>'<div class="entry">'+button('study-queued-'+i,studyName(s),'cost research-queued')+
 (i?button('earlier-'+i,'Earlier','cost'):'')+(i<list.length-1?button('later-'+i,'Later','cost'):'')+'</div>').join('');
}
const savedUpgrades=()=>Array.isArray(state.display.bookmarks)?state.display.bookmarks:[];
function upgradeFilters(){
 return '<div class="upgrade-tools">'+[['affordable','Affordable',tab===-2],['savedtech','Saved',tab===-3],['hideowned','Hide owned',!!state.display.hideOwned]].map(([a,label,on])=>
 '<button data-action="'+a+'" aria-pressed="'+on+'">'+label+'</button>').join('')+'</div>';
}
function techFooter(i){
 return '<div class="tech-tools"><span id="afford-time"></span>'+button('bookmark-'+i,savedUpgrades().includes(i)?'Unsave':'Save upgrade','cost')+'</div>';
}
function refreshControls(net){
 if(menu==='regional')regionalStatus();
 if(menu==='ports')refreshPortQuote();
 if(menu==='automation'&&$('auto-meter')&&+$('auto-meter').dataset.hour!==Math.floor(state.clock/15))refreshAutomation();
 if(menu==='settings')setText($('last-save'),storeOK?saveLabel():'Autosave unavailable');
 const eta=$('afford-time');
 if(!eta)return;
 const gap=cost(picked)-state.balance;
 if(!Number.isFinite(gap)||gap<=0){setText(eta,'');return}
 const income=state.paused?0:(net??rate())*state.speed;
 const seconds=Math.ceil(60*gap/income);
 setText(eta,income<=0?short(gap)+' short':'Affordable in ~'+(seconds<60?seconds+'s':seconds<3600?Math.ceil(seconds/60)+' min':Math.ceil(seconds/3600)+' hr'));
}
const extraPanels={
 policies:()=>['Operations',operationsTabs('policies')+policyPanel()],
 regional:()=>['Operations',operationsTabs('regional')+button('bulk','Buy or switch cars · '+cityName()+icon('chevron-right'),'plain')+regionalPanel()],
 automation:()=>['Operations',operationsTabs('automation')+automationPanel()],
 cells:()=>['Charging',chargingCars()],ports:()=>['Expand stations',portPanel()],
 branches:()=>['Your cities',branchPanel()],history:()=>['Activity',activityPanel()],
 composition:()=>['Fleet by model',compositionPanel()],explore:()=>['Map',explorePanel()]
};
function changeControl(el){
 if(menu==='policies'&&el.dataset.policy)return changePolicy(el);
 if(menu==='regional'&&el.dataset.regionField)return regionChange(el);
 if(menu==='automation'&&el.dataset.rule)return changeAutomation(el);
 if(el.dataset.grow==null||menu!=='ports')return false;
 const z=+el.dataset.grow;
 if(el.checked)portSelection.add(z);else portSelection.delete(z);
 refreshPortQuote();return true;
}
function controlAction(a,id){
 if(a==='operations')a=operationsTarget(lastOperations);
 if(operationsPage(a)){
   if(sheet.open&&menu===a)return true;
   if(a==='automation'&&managersOpen()||a==='policies'&&hasOperations())show(a);
   if(a==='regional'&&level(48)){
     if(sheet.open&&(operationsPage(menu)||menu==='bulk'&&backTo==='regional')&&regionDraft)show(a);
     else regionAction(a);
   }
   return true;
 }
 if(a.startsWith('regional-')){if(level(48))regionAction(a);return true}
 if(a==='ports'){portSelection.clear();show('ports')}
 else if(menu==='ports'&&(a==='allports'||a==='noports')){
   portSelection.clear();
   if(a==='allports')for(const z of state.zones)if(canGrow(z))portSelection.add(z);
   show('ports');
 }else if(a==='growports'&&menu==='ports')growSelected();
 else if(a==='refreshfilters'||a==='clearfilters'){
   if(a==='clearfilters')rosterViews.delete(menu);
   rosterPage=0;resetScroll=true;show(menu);
 }else if(a.startsWith('switchmodel-')&&menu==='composition'){
   batch={source:id,target:nextModel(id),qty:fleet.filter(c=>(c.model||0)===id).length};show('bulk');
 }else if(a==='fillgarage'||a==='matchfleet'){
   const n=a==='fillgarage'?spaces():fleetStats().target-fleet.length;
   if(n<=0)toast('Demand is covered');else setQuantity(Math.min(n,spaces()));
 }else if(a.startsWith('layer-'))showLayer(id);
 else if(a.startsWith('findarea-')){
   sheet.close();following=false;
   const d=districts[id],box=boxOf(d.shape);
   Object.assign(view,{x:d.x,y:d.y,k:Math.min(.3,.76*width/(box.right-box.left),.76*available/(box.bottom-box.top)),auto:false});
   drawMap();
 }else if(a==='affordable'||a==='savedtech'||a==='hideowned'){
   if(a==='hideowned')state.display.hideOwned=!state.display.hideOwned;
   else tab=a==='affordable'?-2:-3;
   resetScroll=true;picked=null;show('upgrades');
 }else if(a.startsWith('bookmark-')&&menu==='upgrades'){
   const saved=new Set(savedUpgrades());
   if(saved.has(id))saved.delete(id);else saved.add(id);
   state.display.bookmarks=[...saved];show('upgrades');
 }else if((a.startsWith('earlier-')||a.startsWith('later-'))&&menu==='research')moveStudy(id,a.startsWith('earlier-')?-1:1);
 else return false;
 return true;
}
