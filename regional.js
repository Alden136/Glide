// One company clock follows play between cities. A travelling car belongs to
// this manifest until arrival, never to both the saved and live fleets.
const regionalLevels=['Manual transfers','Scheduled transfers','Automatic balancing','Shared depot space'];
const regionBook=()=>state.regional??={time:0,trips:[],orders:[],pairs:[],next:0};
const regionName=id=>cityList[id].name;
const pairMatches=(p,a,b)=>p.from===a&&p.to===b||p.from===b&&p.to===a;
const regionWays=(a,b)=>(cityList[a]?.crossings||[]).filter(x=>x.to===b);
function regionGates(a,b){
 const far=regionWays(b,a);
 return regionWays(a,b).flatMap((x,i)=>owns(a,x.zone)&&owns(b,x.farZone)&&far[i]?
  [{x,stop:far[i].gateway,i}]:[]);
}
function regionalRoom(b){
 const r=state.regional;
 if(!r)return 0;
 let n=0;
 for(const p of r.pairs){
   if(branchOf(p.from)===b)n-=p.spaces;
   if(branchOf(p.to)===b)n+=p.spaces;
 }
 for(const t of r.trips)if(branchOf(t.to)===b)n--;
 return n;
}
function regionPair(from,to){
 const r=regionBook();
 let p=r.pairs.find(p=>pairMatches(p,from,to));
 if(!p){p={from,to,auto:false,spaces:0};r.pairs.push(p)}
 return p;
}
function regionalLoad(id,multiplier=1){
 const b=branchOf(id),size=b===state?sizeNow():citySize(b,cityList[id]);
 size.demand*=multiplier;
 const {able,most}=cityOutlook(...Object.values(size));
 return Math.round(100*meet(able,most)/Math.max(.001,able));
}
// One reverse search serves every idle car heading to the same crossing.
const gateCache=new WeakMap();
function gatewayTree(from,x){
 const b=branchOf(from),w=built[from],key=b.zones.join(',')+'|'+level(33);
 let cache=gateCache.get(w);
 if(cache?.key!==key){
   const out=openStreets(w.streets,w.junctions.length,new Set(b.zones),!!level(33)),back=out.map(()=>[]);
   for(const list of out)for(const id of list)back[w.streets[id].b].push(id);
   cache={key,back,trees:new Map()};gateCache.set(w,cache);
 }
 if(!cache.trees.has(x.gateway)){
   if(cache.trees.size>=6)cache.trees.delete(cache.trees.keys().next().value);
   cache.trees.set(x.gateway,shortestPaths(cache.back,w.streets,x.gateway,true));
 }
 return cache.trees.get(x.gateway);
}
function regionRoute(from,x,start){
 const w=built[from];
 if(!w.stops[start])return null;
 const tree=gatewayTree(from,x),points=[w.stops[start].point];
 const add=p=>{const q=points.at(-1);if(p[0]!==q[0]||p[1]!==q[1])points.push(p)};
 for(let node=start;node!==x.gateway;){
   const s=w.streets[tree[node]];
   if(!s)return null;
   for(let j=3;j<s.edge.length;j+=2)add([s.edge[j],s.edge[j+1]]);
   node=s.b;add(w.junctions[node].slice(0,2));
 }
 w.crossings[waysOut(cityList[from]).indexOf(x)].out.points.forEach(add);
 return makeRoute(points);
}
const travelShapes=new WeakMap();
function regionQuote(order){
 const {from,to,qty,model:t}=order,b=branchOf(from),dest=branchOf(to);
 const gates=regionGates(from,to);
 if(!b||!dest||!gates.length)return {error:'Open both districts on a shared border street.'};
 if(!built[from])return {error:'Loading streets…'};
 const room=citySpaces(dest)-dest.cars,limit=Math.min(qty,b.cars-1,room);
 if(limit<1)return {error:room<1?'No free spaces in '+regionName(to):'Keep one car in '+regionName(from)};
 const rows=[],world=built[from],routes=new Map();
 const cars=b===state?fleet:b.trips||[];
 let idleCount=0;
 for(let i=0;i<cars.length&&rows.length<limit;i++){
   const c=cars[i],idle=b===state?(c.waiting&&!c.power&&!c.chargeNext&&c.dispatchAt==null?saveVehicle(c).idle:null):c?.idle;
   if(!idle||t>=0&&idle[1]!==t)continue;
   idleCount++;
   const [start,m,battery]=idle;
   if(!world.stops[start])continue;
   if(!routes.has(start)){
     const [sx,sy]=world.stops[start].point;
     const distance=({x})=>{const [a,y]=world.stops[x.gateway].point;return Math.hypot(sx-a,sy-y)};
     let path=null;
     for(const gate of [...gates].sort((a,b)=>distance(a)-distance(b))){
       const shape=regionRoute(from,gate.x,start);
       if(shape?.len){path={gate,shape};break}
     }
     routes.set(start,path);
   }
   const path=routes.get(start);
   if(!path)continue;
   const {gate,shape}=path,miles=shape.len/mile,range=Math.max(models[m][3],idle[5]||0)*(1+.15*level(1))*staffRange(b)*(b===state?coldRange():1);
   if(battery*range<miles+3.1)continue;
   const duration=Math.max(1,cruiseSeconds*miles*routeFactor()/models[m][5]);
   const trip={from,to,start,gate:gate.i,model:m,battery:battery-miles/range,done:idle[3]||0,pack:idle[5]||0,duration,left:duration};
   if(policyValue('charging')&&dest.ports?.[gate.x.farZone]&&trip.battery<.8){
     trip.stopTime=(.8-trip.battery)*fillTime(kindAt(gate.x.farZone,dest),level(9),dest);
     trip.left=trip.duration+=trip.stopTime;
   }
   travelShapes.set(trip,shape);
   rows.push({i,trip,miles,drain:miles/range,street:gate.x.street});
 }
 return rows.length?{rows}:{error:idleCount?'No eligible car has a clear route and enough charge.':'No matching idle cars in '+regionName(from)};
}
function regionalChange(id,change){
 const b=branchOf(id);
 if(b===state){
   change(b);state.cars=fleet.length;invalidateFleet();lastVisible.clear();trafficDirty=true;
   if(state.plan)state.plan.cap=Math.min(fleet.length,state.plan.cap);
   markChange('fleet size');plans=new WeakMap();paces=new WeakMap();
 }else{
   improveCities(()=>change(b),[[cityList[id],b]]);
   const i=metroCities.findIndex(n=>n.city.id===id);
   if(i>=0&&built[id]){
     const old=metroCities[i],n=metroCity(cityList[id],built[id]);
     old.el.replaceWith(n.el);metroCities[i]=n;
   }
 }
}
// Keep cancel buttons tied to an order even if another leaves on this tick.
function queueTransfer(r,order){
 r.serial=(r.serial||0)+1;
 r.orders.push({...order,id:r.serial});
}
function departRegion(order,rows){
 const r=regionBook(),ids=new Set(rows.map(v=>v.i));
 regionalChange(order.from,b=>{
   if(b===state){
     fleet=fleet.filter((c,i)=>!ids.has(i));
     if(selectedCar&&!fleet.includes(selectedCar)){selectedCar=null;following=false}
     rosterPage=garageScroll=0;filteredIds=null;
   }else{
     b.trips=b.trips.filter((c,i)=>!ids.has(i));b.cars-=ids.size;
   }
 });
 for(const {trip} of rows)r.trips.push(trip);
 if(order.stay){
   const due=r.time+Math.max(...rows.map(row=>row.trip.duration))+15*order.stay;
   queueTransfer(r,{from:order.to,to:order.from,model:order.model,qty:rows.length,due,stay:0,returning:true});
 }
 plans=new WeakMap();
 recordEvent('Sent '+plural(rows.length,'car')+' to '+regionName(order.to),order.from);
}
function landRegion(to,arrivals){
 regionalChange(to,b=>{
   const saved=arrivals.map(t=>({idle:[regionWays(to,t.from)[t.gate].gateway,t.model,t.stopTime ? .8 : t.battery,t.done,b.clock||0,t.pack]}));
   if(b===state)for(const s of saved)fleet.push(restoreIdle(s));
   else{b.trips=[...b.trips,...saved];b.cars+=saved.length}
 });
 recordEvent(plural(arrivals.length,'car')+' arrived in '+regionName(to),to);
}
function balanceRegion(pair){
 const {from:a,to:b}=pair,r=regionBook();
 if(r.trips.some(t=>pairMatches(t,a,b))||r.orders.some(t=>pairMatches(t,a,b)))return false;
 const load=policyValue('forecast')?forecastLoad:regionalLoad;
 const x=load(a),y=load(b);
 if(Math.max(x,y)<90||Math.min(x,y)>75)return false;
 const [from,to]=x<y?[a,b]:[b,a];
 const dest=branchOf(to),rules=dest.automation;
 const limit=level(47)&&rules?.limit&&(dest===state||rules.away)?rules.limit:Infinity;
 const qty=Math.min(10,limit-dest.cars-inboundCars(to),Math.max(1,Math.floor(branchOf(from).cars*.05)));
 if(qty<=0)return false;
 const order={from,to,qty,model:-1},q=regionQuote(order);
 if(!q.rows){if(!built[from])warm([cityList[from]]);return false}
 departRegion(order,q.rows);return true;
}
function advanceRegional(seconds,live){
 const r=state.regional;r.time+=seconds;
 let changed=false;
 if(r.trips.length){
   const arrived=new Map();
   for(const t of r.trips)if((t.left-=seconds)<=0){
     if(!arrived.has(t.to))arrived.set(t.to,[]);
     arrived.get(t.to).push(t);
   }
   if(arrived.size){
     r.trips=r.trips.filter(t=>t.left>0);
     for(const [id,list] of arrived)landRegion(id,list);
     changed=true;
   }
 }
 // Do not remove a car under a garage order or replay dispatches while away.
 if(live&&ready&&!document.hidden&&!moving&&(!sheet.open||menu==='regional')&&r.time>=r.next){
   r.next=r.time+1;
   for(const o of [...r.orders]){
     if(o.due>r.time)continue;
     if(!built[o.from]){startWorld(cityList[o.from]).catch(()=>{});continue}
     const q=regionQuote(o);
     if(!q.rows)continue;
     const sent=q.rows.length;
     departRegion(o,q.rows);
     o.qty-=sent;
     if(!o.qty)r.orders.splice(r.orders.indexOf(o),1);
     changed=true;
   }
   if(!sheet.open&&r.time>=(r.policyAt||0)){
     r.policyAt=r.time+15;
     if(investCapital())changed=true;
   }
   if(level(48)>=3&&r.time>=(r.balanceAt||0)){
     r.balanceAt=r.time+15;
     for(const p of r.pairs)if(p.auto&&balanceRegion(p))changed=true;
   }
 }
 if(changed&&live){
   hud();
   if(sheet.open&&menu==='regional')show('regional');
   save();
 }
 if(live&&sheet.open&&menu==='regional')regionalStatus();
}
function visibleTransfers(k){
 const seen=[],limit=fleetLimit(k);
 for(const t of state.regional.trips){
   if(seen.length>=limit)break;
   if(!built[t.from]||city().id!==t.from&&city().id!==t.to&&!metroOn())continue;
   if(!travelShapes.has(t))travelShapes.set(t,regionRoute(t.from,regionWays(t.from,t.to)[t.gate],t.start));
   const route=travelShapes.get(t);
   if(!route)continue;
   const [x,y,angle]=position(route,Math.min(1,(t.duration-t.left)/(t.duration-(t.stopTime||0)))),[dx,dy]=cityOffset(cityList[t.from]),[px,py]=screen(x+dx,y+dy);
   if(px<0||py<0||px>width||py>height)continue;
   seen.push([t,px,py,angle]);
 }
 return seen;
}
function drawTransfers(ctx,size,seen){
 for(const [t,px,py,angle] of seen){
   ctx.save();ctx.translate(px,py);ctx.rotate(angle);
   ctx.strokeStyle=mapTone.edge;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,size*.59,0,Math.PI*2);ctx.stroke();
   ctx.drawImage(carSprite(t.model,size),-size,-size,size*2,size*2);ctx.restore();
 }
}

let regionDraft,regionalStamp='';
function regionDestinations(){
 return [...new Set((city().crossings||[]).map(x=>x.to))].filter(id=>branchOf(id))
  .sort((a,b)=>regionGates(city().id,b).length-regionGates(city().id,a).length);
}
function regionOrder(){
 const {other,reverse,qty,model,stay}=regionDraft,here=city().id;
 return {from:reverse?other:here,to:reverse?here:other,qty,model,stay};
}
function regionAction(a){
 if(a==='regional'){
   regionDraft={other:regionDestinations()[0],reverse:0,qty:1,model:-1,delay:0,stay:0};
   regionBook();
 }else{
   if(menu!=='regional'||!regionDraft)return;
   const r=regionBook(),o=regionOrder(),{from,to}=o;
   if(a.startsWith('regional-cancel-'))r.orders=r.orders.filter(o=>o.id!==+a.split('-')[2]);
   else if(a==='regional-reverse')regionDraft.reverse=1-regionDraft.reverse;
   else if(!regionGates(from,to).length)return;
   else if(a==='regional-send'){
     if(regionDraft.delay&&level(48)>=2){
       queueTransfer(r,{...o,due:r.time+regionDraft.delay*15});
       toast('Transfer scheduled');
     }else{
       const q=regionQuote(o);
       if(!q.rows){toast(q.error);show('regional');return}
       departRegion(o,q.rows);toast('Sent '+plural(q.rows.length,'car'));
     }
   }else if(a==='regional-share'&&level(48)>=4){
     const b=branchOf(from),n=Math.min(citySpaces(b)-b.cars,o.qty);
     if(n>0){
       const pair=regionPair(from,to);
       pair.spaces+=pair.from===from?n:-n;
       recordEvent('Shared '+plural(n,'space')+' with '+regionName(to),from);
     }
   }
 }
 regionalStamp='';show('regional');
}
function regionChange(el){
 const key=el.dataset.regionField,n=+el.value;
 if(!level(48)||!regionDraft)return false;
 if(key==='balance'){
   if(!usesFleetPooling())return false;
   const {from,to}=regionOrder();
   regionPair(from,to).auto=el.checked;
 }else if(key==='qty'){
   regionDraft.qty=clampQuantity(el.value,100);el.value=regionDraft.qty;
 }else if(Object.hasOwn(regionDraft,key)&&Number.isInteger(n))regionDraft[key]=n;
 if(key==='other')regionDraft.reverse=0;
 regionalStamp='';save();
 if(key==='qty')regionalStatus();else show('regional');
 return true;
}
function regionalPanel(){
 regionalStamp='';
 const d=regionDraft,r=regionBook(),n=level(48);
 const orders=r.orders.map((o,i)=>entry(regionName(o.from)+' → '+regionName(o.to),plural(o.qty,'car')+
   (o.returning?' · Return':'')+' · <span data-due="'+i+'"></span>',button('regional-cancel-'+o.id,'Cancel','cost'))).join('');
 const manifest='<div id="region-trips"></div>'+orders;
 const upgrade=n<4?button('pick-48','Next · '+regionalLevels[n]+icon('chevron-right'),'plain'):'';
 if(d.other==null){
   const neighbors=[...new Set((city().crossings||[]).map(x=>regionName(x.to)))];
   return manifest+'<p>'+(neighbors.length?'Open a neighboring city and districts on both sides of a border street.':'This city has no mapped border links.')+'</p>'+
    '<p>'+neighbors.join(' · ')+'</p>'+button('company','View cities','plain')+upgrade;
 }
 const {from,to}=regionOrder(),pair=r.pairs.find(p=>pairMatches(p,from,to));
 const select=(key,title,list)=>'<label class="op-select">'+title+'<select data-region-field="'+key+'">'+list.map(([i,label])=>'<option value="'+i+'" '+(d[key]===i?'selected':'')+'>'+label+'</option>').join('')+'</select></label>';
 const top=select('other','Neighbor',regionDestinations().map(i=>[i,regionName(i)]))+manifest;
 const gates=regionGates(from,to);
 if(!gates.length){
   const x=regionWays(from,to)[0];
   return top+'<p>Open both sides of a crossing, such as '+siteName(cityList[from],x.zone)+' and '+siteName(cityList[to],x.farZone)+'.</p>'+upgrade;
 }
 regionalStamp='';
 const hours=[[1,'1 hour'],[3,'3 hours'],[6,'6 hours'],[12,'12 hours'],[24,'24 hours']];
 return top+'<div class="op-card regional-card"><div id="region-load"></div>'+
   button('regional-reverse','Reverse direction','plain')+'</div>'+
   '<label class="op-select">Up to<input data-region-field="qty" type="number" inputmode="numeric" min="1" max="100" value="'+d.qty+'"></label>'+
   select('model','Idle cars',[[-1,'Any model'],...models.map(([name],i)=>[i,name])])+
   (n>=2?select('delay','Depart in',[[0,'Now'],...hours])+select('stay','Return after',[[0,'No return'],...hours])+
     (d.stay?'<small>Return the same number of eligible idle cars after arrival. Cars may differ.</small>':''):'')+
   (usesFleetPooling()?'<label class="map-option"><span class="detail"><b>'+(n>=3?'Balance this pair':'Allow fleet pooling')+'</b><small>'+
     (n>=3?'Move spare cars from ≤75% to ≥90% utilization.':'Allow this pair to transfer spare cars before buying.')+
     '</small></span><input type="checkbox" role="switch" data-region-field="balance" '+(pair?.auto?'checked':'')+'></label>':
     button('lesson-'+fleetPoolingTopic,'Research Fleet Pooling','plain'))+
   (n>=4?'<small id="region-shared"></small>'+button('regional-share','Share spaces','plain'):'')+upgrade+
   '<div class="foot"><small id="region-quote"></small>'+button('regional-send','Send cars')+'</div>';
}
function regionalStatus(){
 const r=state.regional;
 if(!r||!regionDraft||!$('region-trips'))return;
 const stamp=Math.floor(r.time)+'/'+r.trips.length+'/'+r.orders.length;
 if(stamp===regionalStamp)return;
 regionalStamp=stamp;
 const groups=new Map();
 for(const t of r.trips){
   const charging=t.left<=t.stopTime;
   const key=regionName(t.from)+' → '+regionName(t.to)+(charging?' · Charging':''),g=groups.get(key)||{n:0,left:0,charging};
   g.n++;g.left=Math.max(g.left,t.left);groups.set(key,g);
 }
 $('region-trips').innerHTML=[...groups].map(([key,g])=>entry(key,plural(g.n,'car')+(g.charging?' at border':' on the road'),strong(spanText(Math.ceil(g.left))))).join('');
 sheet.querySelectorAll('[data-due]').forEach(el=>{
   const o=r.orders[+el.dataset.due];
   if(o)el.textContent=o.due>r.time?'In '+spanText(Math.ceil(o.due-r.time)):'Waiting for idle cars or space';
 });
 if(!$('region-load'))return;
 const order=regionOrder(),{from,to}=order,b=branchOf(from),d=regionDraft;
 const free=id=>Math.max(0,citySpaces(branchOf(id))-branchOf(id).cars);
 const row=(label,x,y)=>'<span>'+label+'</span><b>'+x+'</b><b>'+y+'</b>';
 $('region-load').innerHTML=row('City',regionName(from),regionName(to))+
   row('Cars',fmt(b.cars),fmt(branchOf(to).cars))+row('Est. use',regionalLoad(from)+'%',regionalLoad(to)+'%')+
   (policyValue('forecast')?row('Next hour',forecastLoad(from)+'%',forecastLoad(to)+'%'):'')+
   row('Free spaces',fmt(free(from)),fmt(free(to)));
 if(!built[from])startWorld(cityList[from]).then(()=>{regionalStamp=''}).catch(()=>{});
 const q=regionQuote(order),btn=sheet.querySelector('[data-action=regional-send]');
 btn.disabled=!d.delay&&!q.rows;
 btn.textContent=d.delay?'Schedule to '+regionName(to):'Send '+(q.rows?.length||'cars')+' to '+regionName(to);
 $('region-quote').textContent=d.delay?'Checks for idle cars and space at departure.':q.error||
  q.rows[0].street+' · '+Math.max(...q.rows.map(v=>v.miles)).toFixed(1)+' mi · '+spanText(Math.ceil(Math.max(...q.rows.map(v=>v.trip.duration))))+
   ' · −'+Math.ceil(100*Math.max(...q.rows.map(v=>v.drain)))+'% battery'+(q.rows.some(v=>v.trip.stopTime)?' · Border charge included':'');
 if($('region-shared')){
   const pair=r.pairs.find(p=>pairMatches(p,from,to)),n=Math.min(d.qty,free(from)),share=sheet.querySelector('[data-action=regional-share]');
   $('region-shared').textContent=pair?.spaces?regionName(pair.spaces>0?pair.from:pair.to)+' lends '+plural(Math.abs(pair.spaces),'space')+'. Reverse to give free spaces back.':'Share free depot spaces without moving cars.';
   share.textContent='Share '+plural(n,'space')+' with '+regionName(to);share.disabled=!n;
 }
}
function soundRegional(s){
 const r=s.regional;
 if(r==null)return true;
 const branch=id=>id===(s.city||0)?s:s.others?.[id];
 const pair=p=>p&&whole(p.from)&&whole(p.to)&&branch(p.from)&&branch(p.to)&&regionWays(p.from,p.to).some(x=>branch(p.from).zones.includes(x.zone)&&branch(p.to).zones.includes(x.farZone));
 const positive=v=>Number.isFinite(v)&&v>0;
 return soundPolicy(r.policy)&&(r.policyAt==null||Number.isFinite(r.policyAt))&&s.levels?.[48]>0&&Number.isFinite(r.time)&&r.time>=0&&Number.isFinite(r.next)&&(r.serial==null||whole(r.serial))&&(r.balanceAt==null||Number.isFinite(r.balanceAt))&&
  Array.isArray(r.pairs)&&r.pairs.every(p=>pair(p)&&Number.isSafeInteger(p.spaces)&&typeof p.auto==='boolean'&&(!p.auto||usesFleetPooling(s))&&(!p.spaces||s.levels[48]>=4))&&
  Array.isArray(r.orders)&&(!r.orders.length||s.levels[48]>=2)&&r.orders.every(o=>pair(o)&&whole(o.id)&&o.id<=r.serial&&whole(o.qty)&&o.qty>0&&o.qty<=100&&Number.isFinite(o.due)&&whole(o.stay)&&o.stay<=24&&(o.model===-1||whole(o.model)&&!!models[o.model]))&&
  Array.isArray(r.trips)&&r.trips.every(t=>pair(t)&&whole(t.gate)&&regionWays(t.to,t.from)[t.gate]&&branch(t.to).zones.includes(regionWays(t.to,t.from)[t.gate].zone)&&branch(t.from).zones.includes(regionWays(t.from,t.to)[t.gate].zone)&&whole(t.model)&&models[t.model]&&whole(t.start)&&whole(t.done)&&Number.isFinite(t.pack)&&positive(t.left)&&positive(t.duration)&&(t.stopTime==null||positive(t.stopTime)&&t.stopTime<t.duration)&&t.left<=t.duration&&positive(t.battery)&&t.battery<=1);
}

// Policies travel with the company manifest. Missing fields in old saves are off.
const inboundCars=id=>state.regional?.trips.reduce((n,t)=>n+(t.to===id),0)||0;
const policyLevel={standard:1,charging:2,reuse:1,forecast:3,invest:1,floor:1};
const policyAllowed=k=>k==='reuse'?usesFleetPooling():level(48)>=policyLevel[k];
const policyValue=k=>policyAllowed(k)?state.regional?.policy?.[k]||0:0;
function soundPolicy(p){
 return p==null||typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([key,v])=>
   Object.hasOwn(policyLevel,key)&&(key==='standard'?whole(v)&&v<models.length:
    ['invest','floor'].includes(key)?Number.isSafeInteger(v)&&v>=0&&v<=1e15:typeof v==='boolean'));
}
function orderModel(model){
 const standard=policyValue('standard');
 return standard&&modelOpen(standard)?Math.max(model,standard):model;
}
function volumeRate(){
 if(!level(48))return 0;
 const n=totalCars();
 return n>=500?5:n>=100?3:n>=25?1:0;
}
function policyPanel(){
 const links=button('company','Cities & projects'+icon('chevron-right'),'plain')+button('history','Company activity'+icon('chevron-right'),'plain');
 if(!level(48))return '<p>Research Regional Fleet Management to set company policies.</p>'+button('pick-48','View upgrade','plain')+links;
 const toggle=(k,name,detail)=>'<label class="map-option"><span class="detail"><b>'+name+'</b><small>'+detail+
   '</small></span><input role="switch" type="checkbox" data-policy="'+k+'" '+(policyValue(k)?'checked':'')+'></label>';
 const amount=(k,label)=>'<label class="op-select">'+label+'<input type="number" inputmode="numeric" min="0" max="1000000000000000" data-policy="'+k+'" value="'+policyValue(k)+'"></label>';
 const n=level(48);
 return '<section class="op-card"><small>'+plural(totalCars(),'car')+' · Orders of 5+</small><strong>'+volumeRate()+'% volume discount</strong><small>1% at 25 cars · 3% at 100 · 5% at 500</small></section>'+
   '<label class="op-select">Minimum new model<select data-policy="standard">'+models.map(([name],i)=>'<option value="'+i+'" '+
   (policyValue('standard')===i?'selected ':'')+(modelOpen(i)?'':'disabled')+'>'+(i?name:'No minimum')+'</option>').join('')+'</select></label>'+
   '<small>For automatic orders in every city. Manual orders stay flexible.</small>'+
   (n>=2?toggle('charging','Border charging','Recharge transfers to 80% at a receiving district with plugs. Adds charging time.'):'')+
   (usesFleetPooling()?toggle('reuse','Transfer before buying','Look for matching idle cars on approved routes first.'):
     button('lesson-'+fleetPoolingTopic,'Research Fleet Pooling','plain'))+
   (n>=3?toggle('forecast','Plan for demand','Balance one hour ahead for rush hours, games and concerts.'):'')+
   (n<3?button('pick-48',n===1?'Level 2 · Border charging':'Level 3 · Forecast & balancing','plain'):'')+
   '<h3>Capital allocation</h3>'+amount('invest','Hourly budget ($)')+amount('floor','Keep in cash ($)')+
   '<small>Fund the best estimated return among other managers’ next purchases on the open map. $0 stops funding.</small>'+links;
}
function changePolicy(el){
 const key=el.dataset.policy;
 if(!Object.hasOwn(policyLevel,key)||!policyAllowed(key))return false;
 const value=el.type==='checkbox'?el.checked:Math.max(0,Math.min(1e15,Math.trunc(+el.value)||0));
 if(!soundPolicy({[key]:value})||key==='standard'&&!modelOpen(value))return false;
 (regionBook().policy??={})[key]=value;
 if(el.type!=='checkbox')el.value=value;
 plans=new WeakMap();save();return true;
}
function investCapital(){
 const cash=Math.min(policyValue('invest'),Math.floor(state.balance)-Math.max(policyValue('floor'),state.automation?.enabled?state.automation.reserve:0));
 if(!(cash>0))return false;
 let best=null;
 for(const [c,b] of otherCities()){
   const p=cityPlan(b,c);
   if(!p||!(p.gain>0)||p.price<=b.manager.fund||p.kind==='car'&&inboundCars(c.id))continue;
   const roi=p.gain/p.price;
   if(!best||roi>best.roi)best={c,b,p,roi};
 }
 if(!best)return false;
 const {b,c,p}=best,amount=Math.min(cash,Math.ceil(p.price-b.manager.fund));
 b.manager.fund+=amount;state.balance-=amount;
 recordEvent('Invested '+money(amount)+' · '+planTitle(p,c),c.id);
 return true;
}
// Check before the earnings simulation can spend a manager's fund.
// Fleet changes are unsafe during the active car loop.
const reuseChecks=new WeakMap();
function checkRegionalOrders(seconds){
 const r=state.regional;
 if(!policyValue('reuse')||!ready||document.hidden||moving||sheet.open)return;
 if(r.time+seconds<(reuseChecks.get(r)||0))return;
 reuseChecks.set(r,r.time+seconds+1);
 for(const [c,b] of otherCities()){
   const p=cityPlan(b,c);
   if(p?.kind!=='car'||p.price>b.manager.fund+cityPay(b)*b.manager.share*(seconds+1)/60)continue;
   if(sourceRegionalCars(c.id,1)){hud();save()}
 }
}
// Reuse only on routes authorized for balancing. Never steal a scheduled car.
function sourceRegionalCars(to,qty){
 if(!policyValue('reuse'))return false;
 const r=regionBook(),dest=branchOf(to);
 if(inboundCars(to))return true;
 for(const pair of r.pairs){
   if(!pair.auto||pair.from!==to&&pair.to!==to)continue;
   const from=pair.from===to?pair.to:pair.from;
   if(r.orders.some(t=>pairMatches(t,from,to))||r.trips.some(t=>pairMatches(t,from,to))||regionalLoad(from)>75)continue;
   if(!built[from]){warm([cityList[from]]);continue}
   const model=dest===state||dest.automation?.away?orderModel(dest.automation?.model||0):cityPlan(dest,cityList[to])?.t;
   if(model==null)continue;
   const order={from,to,qty:Math.min(10,qty),model},q=regionQuote(order);
   if(!q.rows)continue;
   departRegion(order,q.rows);return true;
 }
 return false;
}
function forecastLoad(id){
 const c=cityList[id],b=branchOf(id),next=(hour()+1)%24,day=weekday(state.clock+15),off=weekendDay(kindOfDay(state.clock+15,c));
 let demand=0,peak=0;
 for(const z of b.zones){
   const n=c.demand[z];
   demand+=n;
   if(level(27)&&c.event?.zone===z&&next>=18&&next<22)peak+=2*n;
   else if(!off&&[7,8,16,17,18].includes(next))peak+=n*(c.hubs.includes(z) ? .48 : .22);
 }
 for(const [i,p] of (c.places||[]).entries())if(p.games&&b.zones.includes(placeZone(c,i)))peak+=usualLeaving(p,day,next)+p.size*flow(p,'go',day,next);
 return regionalLoad(id,(1+peak/Math.max(1,demand))*planRiders(next,day));
}
