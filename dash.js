// The dashboard, panel headers and the pages built for them: showroom,
// district, day report and overview. Loaded before map.js, so nothing here
// may touch the page until the game starts.

// The curved edge of the dashboard, with one light for each share of the fleet.
function drawDash(){
 const w=$('dash').clientWidth,style=getComputedStyle($('dash')),rise=parseFloat(style.getPropertyValue('--rise')),band=parseFloat(style.getPropertyValue('--band'));
 const h=rise+band+1,edge=y=>'M0 '+(y+rise)+'Q'+w/2+' '+(y-rise)+' '+w+' '+(y+rise);
 const at=t=>[w*t,band/2+rise*(1-4*t*(1-t))].map(v=>v.toFixed(1)).join(' ');
 const n=w<700?32:Math.min(72,Math.round(w/22));
 $('curve').setAttribute('viewBox','0 0 '+w+' '+h);$('curve').style.height=h+'px';
 $('curve').innerHTML='<path d="'+edge(0)+'V'+h+'H0Z" fill="#0b0e0f"/><g id="strip">'+Array.from({length:n},(_,i)=>'<path d="M'+at(.03+.94*(i+.12)/n)+'L'+at(.03+.94*(i+.88)/n)+'"/>').join('')+'</g>'+
 '<path d="'+edge(band)+'V'+h+'H0Z" fill="#ffc814"/><path d="'+edge(band+2)+'" fill="none" stroke="#ffe58a" stroke-width="4"/>';
 lightStrip();
}
function lightStrip(){
 const c=fleet[0],lights=$('strip')?.children;
 if(!lights||!c)return;
 const share=fleet.length>1?fleet.filter(c=>!c.waiting&&!c.power).length/fleet.length:c.power==='charging'?c.battery:c.waiting?0:c.p;
 const on=Math.round(lights.length*share);
 for(let i=0;i<lights.length;i++)lights[i].classList.toggle('on',i<on);
}

// Each panel belongs to one of the four keys. Inner pages lead back.
const keyFor={buy:'garage',garage:'garage',trade:'garage',sale:'garage',bulk:'garage',depots:'garage',site:'garage',construction:'garage',expand:'expand',demand:'expand',zone:'expand',district:'expand',places:'expand',place:'expand',upgrades:'upgrades',research:'upgrades',report:'report'};
const parents={trade:'cars',sale:'cars',bulk:'cars',site:'depots',construction:'depots',zone:'expand',district:'demand',place:'places',ranks:'company',manager:'company',transfer:'settings',reset:'settings',games:'settings',dropgame:'games'};
let backTo=null,goalsFrom='stats';
function setBack(type,prev,prevZone){
 if(type===prev)return;
 if(type==='goals'){
   if(prev!=='place')goalsFrom=prev==='company'||zoneId!==city().id?'company':'stats';
   backTo=goalsFrom;return;
 }
 backTo=type==='station'&&prev!=='district'?'power':prev==='goals'&&type==='place'?'goals-'+prevZone:prev==='district'&&['marketing','strategy','construction','power','site','place','station'].includes(type)?'district-'+prevZone:prev==='place'&&['strategy','district','zone'].includes(type)?'place-'+prevZone:prev==='site'&&type==='construction'?'site-'+prevZone:
  prev==='stats'&&!(type in keyFor)?'stats':parents[type]||null;
}
function panelHead(title){
 return '<div class="head">'+(backTo?button(backTo,icon('chevron-right'),'round back'):'')+'<div><h2 id="title">'+title+'</h2><span id="cash"></span></div>'+button('close',icon('x'),'round close')+'</div>';
}
function lightKey(){
 const lit=sheet.open?keyFor[menu]:null;
 document.querySelectorAll('.keys button').forEach(b=>b.dataset.action===lit?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 showMotion();
 document.body.classList.toggle('panel-open',sheet.open);
 document.body.classList.toggle('panel-low',sheet.open&&lowPanel(menu));
}
// These leave the map in view above them.
const lowPanel=type=>type==='district'||type==='place';
const pages=(active,list)=>'<div class="switch">'+list.map(([a,name])=>button(a,name,a===active?'chosen':'')).join('')+'</div>';
const garagePages=active=>pages(active,[['buy','Buy'],['cars','My cars'],['depots','Depots']]);
// Amounts you can't pay yet turn red.
const markPrices=()=>sheet.querySelectorAll('[data-price]').forEach(el=>el.classList.toggle('short',+el.dataset.price>state.balance));
const offer=(action,ic,name,line,cost)=>button(action,icon(ic)+'<b>'+name+'</b><span'+(cost?' data-price="'+cost+'"':'')+'>'+line+'</span>','offer');
const spec=(id,value,label)=>'<div><b'+(id?' id="'+id+'"':'')+'>'+value+'</b><span>'+label+'</span></div>';

// One car in the strip of models, with what it costs now.
function modelButton(action,i,chosen){
 const [name]=models[i],locked=!modelOpen(i);
 return '<button data-action="'+action+'-'+i+'" class="model'+(chosen?' chosen':'')+(locked?' locked':'')+'" aria-label="'+name+', '+money(newCarPrice(i))+(locked?', locked':'')+'" aria-pressed="'+chosen+'">'+miniCar(i)+'<small>'+(newCarPrice(i)?tight(carPrice(i)):'Free')+'</small>'+(locked?icon('lock-keyhole'):'')+'</button>';
}
// Short enough for a narrow button: $850, $12.5K, $1.2M.
const tight=n=>n<1000?'$'+n:n<1e6?'$'+(n<1e4?+(n/1e3).toFixed(1):Math.round(n/1e3))+'K':'$'+(n/1e6).toFixed(n<1e7?1:0)+'M';

// Draw the open page again after something changed by itself. Wait for a tap to
// finish, or its button would be gone, and keep the keyboard's place.
let pressing=false;
document.addEventListener('pointerdown',()=>pressing=true,true);
document.addEventListener('click',()=>pressing=false,true);
for(const end of ['pointerup','pointercancel'])document.addEventListener(end,()=>setTimeout(()=>pressing=false),true);
function refresh(){
 if(pressing)return;
 const at=sheet.contains(document.activeElement)&&document.activeElement.dataset.action;
 show(menu,zoneId);
 if(at)sheet.querySelector('[data-action="'+at+'"]')?.focus({preventScroll:true});
}

// Showroom: choose a car, choose how many, buy.
let buyQty=1;
const spaces=()=>capacity()-fleet.length;
const buying=()=>({source:-1,target:selectedModel,qty:buyQty});
function mostCars(){
 const room=spaces();
 let best=0,sum=0;
 for(let n=1;n<=room;n++){
   sum+=newCarPrice(selectedModel,n-1);
   const total=n>=5&&ownedProject(1)?sum-Math.round(sum*.1):sum;
   if(total<=state.balance)best=n;else if(sum*.9>state.balance)break;
 }
 return best;
}
function showroom(){
 const t=selectedModel,m=models[t],locked=!modelOpen(t),full=spaces()<1;
 buyQty=Math.max(1,Math.min(buyQty,Math.max(1,spaces())));
 return garagePages('buy')+'<section class="stage" style="--paint:'+carPaint(t)[0]+'"><div class="stage-name"><h3>'+m[0]+'</h3></div><span class="owned-count">'+fmt(fleet.filter(c=>(c.model||0)===t).length)+' owned</span>'+sideCar(t)+'</section>'+
 '<div class="models">'+models.map((_,i)=>modelButton('model',i,i===t)).join('')+'</div>'+jobLine(t)+
 '<div class="specs">'+spec('',money(price(typicalMiles(),false)*m[4]),'a ride')+spec('',rangeMiles({model:t}).toFixed(0)+' mi','a charge')+spec('',m[5]+'×','speed')+spec('','$'+m[7],'a min to run')+'</div>'+
 '<div class="foot">'+(locked?'':fleetGuide(buyQty))+
 (locked?'<p class="lock-note" id="unlock-model"></p>':full?button('depots','Garage full · Manage depots'):
  '<div class="stepper">'+button('fewer',icon('minus'),'round')+'<input id="buy-qty" type="number" inputmode="numeric" aria-label="How many" min="1" max="'+spaces()+'" value="'+buyQty+'">'+button('most','Max','round')+button('more',icon('plus'),'round')+'</div>'+button('purchase',''))+'</div>';
}
function setQuantity(n,typed){
 buyQty=Math.max(1,Math.min(spaces(),Math.floor(n)||1));
 if(!typed)$('buy-qty').value=buyQty;
 if($('fleet-plan'))$('fleet-plan').outerHTML=fleetGuide(buyQty);
 updateShowroom();
}
// Holding plus or minus keeps counting, in bigger steps the longer it lasts.
let counting=0,counted=false;
const stopCounting=()=>{clearTimeout(counting);counting=0};
document.addEventListener('pointerdown',e=>{
 stopCounting();counted=false;
 const key=e.button?null:e.target.closest('.stepper [data-action=more],.stepper [data-action=fewer]');
 if(!key)return;
 const way=key.dataset.action,up=way==='more';let ticks=0;
 const next=()=>{
   if(!key.isConnected||!sheet.open||document.hidden)return stopCounting();
   counted=true;
   const was=buyQty,size=ticks<12?1:ticks<30?5:ticks<50?25:100;ticks++;
   setQuantity(up?(Math.floor(was/size)+1)*size:(Math.ceil(was/size)-1)*size);
   if(buyQty===was)return stopCounting();
   playSound(way);counting=setTimeout(next,90);
 };
 counting=setTimeout(next,400);
});
for(const end of ['pointerup','pointercancel','blur'])window.addEventListener(end,stopCounting);
// Holding a district upgrade keeps buying it, level by level.
document.addEventListener('pointerdown',e=>{
 const tile=e.button?null:e.target.closest('.perk');
 if(!tile)return;
 const a=tile.dataset.action,kind=+a.split('-')[1],z=zoneId;
 const next=()=>{
   const price=perkPrice(z,kind);
   // Whoever wants to be asked first is asked, on letting go.
   if(!sheet.open||menu!=='district'||zoneId!==z||document.hidden||document.querySelector('dialog:modal')||price>state.balance||worthAsking(price))return stopCounting();
   counted=true;
   withSound(a,()=>act(a));counting=setTimeout(next,260);
 };
 counting=setTimeout(next,400);
});
// Letting go is not one more tap.
document.addEventListener('click',e=>{
 if(counted&&e.detail&&e.target.closest('.stepper,.perks'))e.stopPropagation();
 counted=false;
},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.stepper button,.perk'))e.preventDefault()});
const setText=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text};
function updateShowroom(){
 if(menu!=='buy')return;
 setText($('unlock-model'),modelNeeds(selectedModel));
 const buy=sheet.querySelector('[data-action=purchase]');
 if(!buy)return;
 const cost=batchQuote(buying()).cost;
 setText(buy,cost>state.balance?'You need '+money(cost-state.balance)+' more':'Buy '+(buyQty>1?fmt(buyQty):'')+' for '+(cost?money(cost):'free'));
 if(buyQty===1)setText(buy,buy.textContent.replace('Buy  for','Buy for'));
 buy.disabled=cost>state.balance;
}

// Districts: what to open next, and how the open ones are doing.
const missedIn=(z,d=currentDay())=>Math.round(d.missedIn?.[z]||0);
const districtPages=active=>pages(active,[['expand','Open next'],['demand','My districts'],['places','Places']]);
function coverageStrip(){
 const others=otherCities(),here=coverageIn(city(),state.zones),total=coverage(),all=coverageIn(city(),districts.map((_,i)=>i));
 return '<div class="specs coverage">'+spec('',total.toFixed(1),'square miles'+(others.length?'':' covered'))+
 (others.length?spec('',here.toFixed(1),'in '+cityName())+spec('',(total-here).toFixed(1),'in '+(others.length>1?others.length+' other cities':others[0][0].name)):
 spec('',Math.round(100*here/all)+'%','of '+cityName()))+'</div>';
}
function expandPanel(){
 const next=nextZones().map(i=>[i,zonePrice(level(28),i)]).sort((a,b)=>a[1]-b[1]);
 let html=districtPages('expand')+coverageStrip();
 if(next.length){
   if(expansionGrant())html+='<p>Your first new district pays back '+money(expansionGrant())+'.</p>';
   html+=next.map(([i,cost])=>button('zone-'+i,'<span class="detail"><b>'+districts[i].name+'</b>'+market(i)+'</span>'+placeIcons(i)+'<span class="price" data-price="'+cost+'">'+(cost?money(cost):'Free')+'</span>','row')).join('');
 }else if(state.zones.length===districts.length)html+='<div class="empty">'+icon('trophy')+'<b>All of '+cityName()+' is open</b></div>';
 return html+researchRow()+button('company',icon('map-pin')+'<span class="detail">Other cities</span>'+icon('chevron-right'),'row quiet');
}
const market=i=>'<small data-market="'+i+'"></small>';
function demandPanel(){
 const open=[...state.zones].sort((a,b)=>missedIn(b)-missedIn(a)||demand(b)-demand(a));
 return districtPages('demand')+'<div class="specs">'+spec('request-rate','','requests a minute')+spec('','+'+(20+10*level(13))+'%','fares when busy')+'</div>'+
 open.map(i=>button('district-'+i,'<span class="detail"><b>'+districts[i].name+'</b>'+market(i)+'</span><span class="missed" data-missed="'+i+'"></span>'+icon('chevron-right'),'row')).join('');
}
// Cities that riders here travel to, and districts that could open more streets.
function ridesTo(z){
 const open=i=>!isExpress(i)&&state.zones.includes(z)&&crossingOpen(i)&&hopsFrom(city(),z,state.zones)[crossings[i].zone]!=null;
 const cities=crossings.flatMap((x,i)=>open(i)?[cityList[x.to].name]:[]);
 const beside=(city().crossings||[]).filter(x=>x.zone===z&&!(cities.length&&farSideOpen(x))).map(x=>x.farName+(farSideOpen(x)?'':' (closed)'));
 const names=[...new Set([...cities,...beside])];
 return names.length?summaryRow('Rides to',names.join(', ')):'';
}
function districtPanel(z){
 const site=sitesIn(z).at(-1),n=state.ports[z]||0,full=n>=hubLimit(z);
 const hours=Array.from({length:24},(_,h)=>marketDemand(z,state.clock,h)),top=Math.max(...hours);
 return '<p id="here-missed"></p>'+(state.fresh?.[z]?summaryRow('Twice the riders',plural(Math.ceil(state.fresh[z]/360),'day')+' left'):'')+'<div class="specs">'+spec('here-rate','','requests a min')+spec('here-cars','','cars here now')+spec('here-plugs','',usesPacks(z)?'packs ready':'plugs in use')+'</div>'+
 '<div class="hours" role="img" aria-label="Requests by hour. Busiest at '+hourText(hours.indexOf(top))+'">'+hours.map(v=>'<i style="height:'+Math.max(6,100*v/top)+'%"></i>').join('')+'</div><div class="hour-now"><span id="hour-now"></span></div>'+
 perkTiles(z)+'<div class="offers">'+offer('favor-'+z,'navigation','Send cars','For a few hours')+
 (n&&!full?offer('port-'+z,'plug-zap','Add 2 '+stationKinds[kindAt(z)].unit+'s',money(portCost(z)),portCost(z)):'')+
 offer('station-'+z,'zap',n?stationKinds[kindAt(z)].name:'Build a station',n?(kindAt(z)<swapStation?'See upgrades':countUnits(n,swapStation)):'From '+money(portCost(z)))+
 (site>0?offer('site-'+site,'car-front','Your depot',(state.depots[site].addons||[]).length+' of '+addonRoom(state.depots[site])+' add-ons'):offer('depotsite-'+z,'car-front','Build a depot','From '+short(depotPrice(1))))+
 offer('adpin-'+z,'megaphone','Advertise',level(24)?'From '+money(campaignPrice({kind:0,zone:z})):'Locked')+
 (level(22)?offer('center-'+z,'radio','Dispatch center',state.centerZone===z?'Here, 25% faster driving':'Move here for 25% faster driving'):'')+'</div>'+placeOffers(z)+ridesTo(z);
}
function updateDistrict(){
 sheet.querySelectorAll('[data-missed]').forEach(el=>{const n=missedIn(+el.dataset.missed);setText(el,n?fmt(n)+' missed':'')});
 markPrices();
 if(menu!=='district')return;
 const z=zoneId,n=missedIn(z);
 let here=0,used=0;
 for(const c of fleet){
   if(c.power==='charging'&&c.station===z)used++;
   if(stops[c.waiting||c.power?c.drop:c.pickup]?.zone===z)here++;
 }
 setText($('here-missed'),n?fmt(n)+(n===1?' rider':' riders')+' missed today':'No riders missed today');
 setText($('here-rate'),fmt(demand(z)));setText($('here-cars'),fmt(here));setText($('here-plugs'),usesPacks(z)?packsReady(z)+' of '+plugsAt(z):used+' of '+plugsAt(z));
 markHour();
}
// Point out the current hour below a chart of the day.
function markHour(){
 const now=$('hour-now'),h=hour();
 if(!now)return;
 if(now.dataset.hour===String(h))return;
 now.dataset.hour=h;now.textContent='Now, '+hourText(h);now.style.left=Math.max(12,Math.min(88,(h+.5)/.24))+'%';
 sheet.querySelectorAll('.hours i').forEach((bar,i)=>bar.classList.toggle('now',i===h));
}
// Put a district in the middle of the map area its panel leaves open.
let returnToAuto=false,lookedAt=null;
// Map width behind a panel that sits at the side, as on a computer.
function besidePanel(){
 if(!sheet.open)return 0;
 const map=$('map').getBoundingClientRect(),left=sheet.getBoundingClientRect().left-map.left;
 return left>50?Math.max(0,width-left):0;
}
function lookAt(z){
 const {left,right,top,bottom}=boxOf(districts[z].shape),map=$('map').getBoundingClientRect(),s=sheet.getBoundingClientRect(),docked=s.left>map.left+50;
 const upper=$('time').getBoundingClientRect().bottom,w=docked?s.left-map.left:width,h=(docked?map.bottom:Math.min(s.top,map.bottom))-upper;
 if(view.auto)returnToAuto=true;
 following=false;view.auto=false;
 view.k=Math.max(fit*.35,Math.min(.2,w*.5/(right-left),h*.62/(bottom-top)));
 view.x=(left+right)/2-(w/2-width/2)/view.k;
 view.y=(top+bottom)/2-(upper-map.top+h/2-midY)/view.k;
 drawMap(); // may adjust the view to stay on the map
 lookedAt={z,x:view.x,y:view.y,k:view.k};
}
// After the screen turns, unless the player has moved the map since.
function lookAgain(){
 const v=lookedAt;
 if(!v||!sheet.open||!lowPanel(menu)||v.x!==view.x||v.y!==view.y||v.k!==view.k)return false;
 lookAt(v.z);return true;
}
function leaveDistrict(){
 if(returnToAuto&&!view.auto&&!following)recenter();
 returnToAuto=false;
}
function boxOf(shape){
 const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]);
 return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
}
// The district losing the most riders today gets one pin on the map.
function placeMissedPin(boxes){
 const el=$('missed-pin'),d=currentDay();
 let worst=-1;
 for(const z of state.zones)if(missedIn(z,d)>=5&&(worst<0||missedIn(z,d)>missedIn(worst,d)))worst=z;
 el.hidden=worst<0||noLabels()||(sheet.open&&lowPanel(menu))||(metroOn()&&view.k<.025);
 if(el.hidden)return;
 const z=districts[worst];
 let [x,y]=screen(z.x,z.y);
 if(!z.el.hidden){x=parseFloat(z.el.style.left);y=parseFloat(z.el.style.top)-16}
 if(!z.ad.hidden)y=Math.min(y,parseFloat(z.ad.style.top)-16);
 if(width<700&&y>height-280)x=Math.min(x,width-120); // clear of the map buttons
 el.hidden=x<60||x>width-60||y<100||y>height-20;
 el.style.left=x+'px';el.style.top=y+'px';
 el.dataset.action='district-'+worst;
 el.innerHTML='<span>'+icon('users-round')+fmt(missedIn(worst,d))+' missed</span>';
 el.setAttribute('aria-label',z.name+', '+missedIn(worst,d)+' riders missed today');
 if(!el.hidden)boxes.push([x,y-22,50]);
}

// The day's receipt. Costs step down from what came in.
function receiptRows(d){
 return [['Ride fares',d.fares],['Milestone rewards',d.bonus],['Expansion grant',d.grant],['Subscriptions',d.subs],['Managed cities',d.dividends],['Public parking',d.parking],['Company costs',-(d.expenses||0)],['Marketing',-(d.marketing||0)]].filter(([,v],i)=>v||!i).map(([name,v])=>[name,v||0]);
}
function dayReceipt(d){
 const rows=receiptRows(d),total=Math.max(1,rows.reduce((n,[,v])=>n+Math.max(0,v),0)),kept=earned(d);
 let at=0;
 const bar=(name,v)=>{
   const from=v<0?at+v:at;at+=v;
   return '<div class="bill" data-amount="'+v+'"><span>'+name+'</span><b>'+(v<0?'−':'')+money(Math.abs(v))+'</b><i><i class="'+(v<0?'cost':'')+'" style="left:'+Math.max(0,100*from/total)+'%;width:'+Math.min(100,Math.max(1,100*Math.abs(v)/total))+'%"></i></i></div>';
 };
 const best=Object.entries(d.pickups).sort((a,b)=>b[1]-a[1])[0],today=d===state.reports[0];
 return '<section class="receipt"><span>'+(today?'Kept so far':'You kept')+'</span><strong class="'+(kept<0?'loss':'')+'">'+money(kept)+'</strong>'+rows.map(([name,v])=>bar(name,v)).join('')+
 '<div class="specs">'+spec('',fmt(d.rides),'rides')+spec('',missedText(d),today?'Missed today':'Missed')+spec('',best?byName(best[0]):'None yet','best district')+'</div></section>';
}
// Sections the player opened stay open while the numbers refresh.
const openFolds=new Set();
const fold=(name,html)=>'<details data-fold="'+name+'"'+(openFolds.has(name)?' open':'')+'><summary>'+name+icon('chevron-down')+'</summary>'+html+'</details>';

// Everything else, one tap from the balance.
function overviewPanel(){
 const tile=(action,ic,name)=>button(action,icon(ic)+name,'tile');
 return '<div id="reward"></div><div class="tiles">'+tile('dispatch','radio','Live rides')+tile('strategy','navigation','Send cars')+tile('power','plug-zap','Charging')+tile('marketing','megaphone','Marketing')+
 tile('conditions','clock-3','Traffic')+tile('company','trophy','Company')+'</div>'+goalCard(city().id)+
 summaryRow('Income','<span id="projection"></span>')+(level(17)?summaryRow('Subscriptions',money(dailyPay())+' a day'):'')+summaryRow('Fleet',fmt(fleet.length)+' of '+fmt(capacity())+' spaces')+
 summaryRow('Coverage',coverage().toFixed(1)+' square miles')+summaryRow('Rides','<span id="rides"></span>')+summaryRow('Lifetime earnings','<span id="total"></span>');
}
