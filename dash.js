// The dashboard, panel headers and the pages built for them: showroom,
// district, day report and overview. Loaded before map.js, so nothing here
// may touch the page until the game starts.

// One color per car model: main, light and dark.
const paints=[['#ffc814','#ffe58a','#d99a00'],['#36d6c3','#a6f5ea','#149a8b'],['#5aa9f7','#bcdcff','#2c74bd'],['#d9d3bf','#f6f1de','#9d9883'],['#ff7a45','#ffc0a3','#c94b19'],['#b9e34a','#e4f8a8','#7da31b']];
const miniCar=t=>'<svg class="mini" viewBox="0 0 44 24" aria-hidden="true"><path d="M2 17C1 11 4 9 7 8 12 3 18 2 23 2c7 0 12 3 16 7 3 1 4 3 4 8Z" fill="'+paints[t][0]+'"/><path d="M9 9c4-4 9-5 14-5 6 0 10 2 13 5Z" fill="#14191b"/><g fill="#0d1112" stroke="'+paints[t][2]+'" stroke-width="1.5"><circle cx="11" cy="18" r="4"/><circle cx="34" cy="18" r="4"/></g></svg>';
function sideCar(t){
 const [main,light,dark]=paints[t],ink='#12181b';
 const checks=[[36,70],[43,77],[50,70],[57,77],[64,70],[71,77],[78,70],[92,70],[99,77],[113,70],[134,77]].map(([x,y])=>'M'+x+' '+y+'h7v7h-7z').join('');
 const wheel=x=>'<circle cx="'+x+'" cy="104" r="23" fill="#0d1112"/><circle cx="'+x+'" cy="104" r="17" fill="'+dark+'"/><circle cx="'+x+'" cy="104" r="14.5" fill="'+main+'"/><path d="M'+x+' 89.5a14.5 14.5 0 0 1 12.56 7.25L'+x+' 104Zm0 29a14.5 14.5 0 0 1-12.56-7.25L'+x+' 104Z" fill="'+ink+'"/><circle cx="'+x+'" cy="104" r="4" fill="'+ink+'"/>';
 return '<svg class="side-car" viewBox="0 0 340 138" aria-hidden="true"><ellipse cx="172" cy="126" rx="156" ry="8" fill="#07090a" opacity=".6"/>'+
 '<path d="M14 100C9 80 13 62 34 54 54 32 88 20 136 19h58c44 1 74 17 98 38 26 5 36 17 36 36v9c0 5-3 8-8 8H24c-6 0-9-4-10-10Z" fill="'+main+'"/><path d="M13 94h317v8c0 5-3 8-8 8H24c-6 0-9-4-10-10Z" fill="'+dark+'"/>'+
 '<path d="M44 57C64 36 94 26 136 25h58c38 1 66 13 88 32-10 4-24 5-40 5H60c-8 0-14-1-16-5Z" fill="'+ink+'"/><path d="M60 50c18-14 42-20 76-20h20l-22 27H70c-6 0-10-2-10-7Zm112-20h22c18 0 34 4 49 11l-12 16h-81Z" fill="#33434a"/>'+
 '<path d="M160 26v78M250 60c1 8 0 14-2 20" fill="none" stroke="#0d1112" stroke-width="2" opacity=".55"/><path d="M46 63c60 5 180 5 246-4" fill="none" stroke="'+light+'" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="'+checks+'M172 74h18v4h-18z" fill="'+ink+'"/><rect x="136" y="6" width="58" height="15" rx="7" fill="'+ink+'"/><text x="165" y="17.5" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">TAXI</text>'+
 '<path d="M200 20h16l-4-9h-8Z" fill="'+ink+'"/><g fill="none" stroke-linecap="round" stroke="#1dffb1" stroke-width="3"><path d="M204 15h8M104 108h140"/><path d="M300 68q18 5 23 16" stroke="#fff" stroke-width="5"/><path d="M17 66q-4 10-3 20" stroke="#ff5a3c" stroke-width="5"/></g>'+wheel(74)+wheel(272)+'</svg>';
}
// The same car from above, for the map.
function topCar(t){
 const [main,light,dark]=paints[t];
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="72" viewBox="-30 -18 60 36"><linearGradient id="b" x2="0" y2="1"><stop stop-color="'+dark+'"/><stop offset=".23" stop-color="'+light+'"/><stop offset=".7" stop-color="'+main+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>'+
 '<path d="M9-10L8-16H12L13-10M9 10L8 16H12L13 10" fill="#fff" stroke="#111b28"/><rect x="-26" y="-13" width="51" height="26" rx="8" fill="#030c14"/><path d="M-21-11Q-27-10-27-5V5Q-27 10-21 11Q0 13 19 11Q27 10 27 4V-4Q27-10 19-11Q0-13-21-11" fill="url(#b)" stroke="#11181b" stroke-width="1.4"/>'+
 '<path d="M-22-6Q-15-12 10-10Q20-8 18 0Q20 8 10 10Q-15 12-22 6Z" fill="#1c262a"/><path d="M-12-8L8-8Q13 0 8 8H-12Q-15 0-12-8" fill="'+main+'"/><rect x="-10" y="-6" width="16" height="12" rx="3" fill="#14191b"/><circle cx="-2" r="4.4" fill="#1dffb1"/><circle cx="-2" r="2.6" fill="#dafefa"/>'+
 '<path d="M-25-8v5M-25 8V3" stroke="#ff5248" stroke-width="2.9"/><path d="M20-9Q26-8 26-4M20 9Q26 8 26 4" fill="none" stroke="#fff" stroke-width="3"/></svg>');
}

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
const keyFor={buy:'garage',garage:'garage',trade:'garage',sale:'garage',bulk:'garage',depots:'garage',construction:'garage',expand:'expand',demand:'expand',zone:'expand',district:'expand',upgrades:'upgrades',report:'report'};
const parents={trade:'cars',sale:'cars',bulk:'cars',construction:'depots',zone:'expand',district:'demand',transfer:'settings',reset:'settings'};
let backTo=null;
function setBack(type,prev,prevZone){
 if(type===prev)return;
 backTo=prev==='district'&&['marketing','strategy','construction','power'].includes(type)?'district-'+prevZone:
  prev==='stats'&&!(type in keyFor)?'stats':parents[type]||null;
}
function panelHead(title){
 return '<div class="head">'+(backTo?button(backTo,icon('chevron-right'),'round back'):'')+'<div><h2 id="title">'+title+'</h2><span id="cash"></span></div>'+button('close',icon('x'),'round close')+'</div>';
}
function lightKey(){
 const lit=sheet.open?keyFor[menu]:null;
 document.querySelectorAll('.keys button').forEach(b=>b.dataset.action===lit?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 document.body.classList.toggle('panel-open',sheet.open);
 document.body.classList.toggle('panel-low',sheet.open&&menu==='district');
}
const pages=(active,list)=>'<div class="switch">'+list.map(([a,name])=>button(a,name,a===active?'chosen':'')).join('')+'</div>';
const garagePages=active=>pages(active,[['buy','Buy'],['cars','My cars'],['depots','Depots']]);
const spec=(id,value,label)=>'<div><b'+(id?' id="'+id+'"':'')+'>'+value+'</b><span>'+label+'</span></div>';

// Showroom: choose a car, choose how many, buy.
let buyQty=1;
const spaces=()=>capacity()-fleet.length;
const buying=()=>({source:-1,target:selectedModel,qty:buyQty});
function mostCars(){
 const room=spaces(),owned=fleet.filter(c=>(c.model||0)===selectedModel).length-(selectedModel?0:state.startingCars??1);
 let best=0,sum=0;
 for(let n=1;n<=room;n++){
   sum+=vehiclePrice(selectedModel,Math.max(0,owned+n-1));
   const total=n>=5&&ownedProject(1)?sum-Math.round(sum*.1):sum;
   if(total<=state.balance)best=n;else if(sum*.9>state.balance)break;
 }
 return best;
}
function showroom(){
 const t=selectedModel,m=models[t],locked=state.rides<m[2],full=spaces()<1;
 buyQty=Math.max(1,Math.min(buyQty,Math.max(1,spaces())));
 return garagePages('buy')+'<section class="stage" style="--paint:'+paints[t][0]+'"><div class="stage-name"><h3>'+m[0]+'</h3><span>'+m[6]+'</span></div><span class="owned-count">'+fmt(fleet.filter(c=>(c.model||0)===t).length)+' owned</span>'+sideCar(t)+'</section>'+
 '<div class="models">'+models.map(([name,,rides],i)=>'<button data-action="model-'+i+'" class="model'+(i===t?' chosen':'')+(state.rides<rides?' locked':'')+'" aria-label="'+name+(state.rides<rides?', locked':'')+'" aria-pressed="'+(i===t)+'">'+miniCar(i)+(state.rides<rides?icon('lock-keyhole'):'')+'</button>').join('')+'</div>'+
 '<div class="specs">'+spec('',money(price(typicalMiles(),false)*m[4]),'a ride')+spec('',rangeMiles({model:t}).toFixed(0)+' mi','a charge')+spec('',t>=4?3:level(15)?2:1,t>=4||level(15)?'riders':'rider')+spec('',m[5]+'×','speed')+'</div>'+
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
const setText=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text};
function updateShowroom(){
 if(menu!=='buy')return;
 const left=models[selectedModel][2]-state.rides;
 setText($('unlock-model'),fmt(Math.max(0,left))+' more rides to unlock');
 const buy=sheet.querySelector('[data-action=purchase]');
 if(!buy)return;
 const cost=batchQuote(buying()).cost;
 setText(buy,cost>state.balance?'You need '+money(cost-state.balance)+' more':'Buy '+(buyQty>1?fmt(buyQty):'')+' for '+money(cost));
 if(buyQty===1)setText(buy,buy.textContent.replace('Buy  for','Buy for'));
 buy.disabled=cost>state.balance;
}

// Districts: what to open next, and how the open ones are doing.
const missedIn=(z,d=currentDay())=>Math.round(d.missedIn?.[z]||0);
const districtPages=active=>pages(active,[['expand','Open next'],['demand','My districts']]);
function expandPanel(){
 const next=nextZones().map(i=>[i,zonePrice(level(28),i)]).sort((a,b)=>a[1]-b[1]);
 let html=districtPages('expand');
 if(next.length){
   if(expansionGrant())html+='<p>Your first new district pays back '+money(expansionGrant())+'.</p>';
   html+=next.map(([i,cost])=>button('zone-'+i,'<span class="detail"><b>'+districts[i].name+'</b>'+market(i)+'</span><span class="price" data-price="'+cost+'">'+money(cost)+'</span>','row')).join('');
 }else html+='<div class="empty">'+icon('trophy')+'<b>All of '+cityName()+' is open</b></div>';
 return html+button('company',icon('map-pin')+'<span class="detail">Other cities</span>'+icon('chevron-right'),'row quiet');
}
const market=i=>'<small data-market="'+i+'"></small>';
function demandPanel(){
 const open=[...state.zones].sort((a,b)=>missedIn(b)-missedIn(a)||demand(b)-demand(a));
 return districtPages('demand')+'<div class="specs">'+spec('request-rate','','requests a minute')+spec('','+'+(20+10*level(13))+'%','fares when busy')+'</div>'+
 open.map(i=>button('district-'+i,'<span class="detail"><b>'+districts[i].name+'</b>'+market(i)+'</span><span class="missed" data-missed="'+i+'"></span>'+icon('chevron-right'),'row')).join('');
}
function districtPanel(z){
 const site=state.depots.findIndex((s,i)=>i>0&&s.zone===z&&s.tier<facilities.length-1),n=state.ports[z]||0,full=n>=hubLimit(z);
 const hours=Array.from({length:24},(_,h)=>marketDemand(z,state.clock,h)),top=Math.max(...hours);
 const offer=(action,ic,name,line,cost)=>button(action,icon(ic)+'<b>'+name+'</b><span'+(cost?' data-price="'+cost+'"':'')+'>'+line+'</span>','offer');
 return '<p id="here-missed"></p><div class="specs">'+spec('here-rate','','requests a min')+spec('here-cars','','cars here now')+spec('here-plugs','','plugs in use')+'</div>'+
 '<div class="hours" role="img" aria-label="Requests by hour. Busiest at '+hourText(hours.indexOf(top))+'">'+hours.map(v=>'<i style="height:'+Math.max(6,100*v/top)+'%"></i>').join('')+'</div><div class="hour-now"><span id="hour-now"></span></div>'+
 '<div class="offers">'+offer('favor-'+z,'navigation','Send cars','For a few hours')+
 offer(full?'power':'port-'+z,'plug-zap',n?'Add 2 plugs':'Build a station',full?'All '+n+' built':money(portCost(z)),full?0:portCost(z))+
 (site>0?offer('improve-'+site,'car-front','Bigger depot','From '+short(depotPrice(state.depots[site].tier+1,state.depots[site].tier))):offer('depotsite-'+z,'car-front','Build a depot','From '+short(depotPrice(1))))+
 offer('adpin-'+z,'megaphone','Advertise',level(24)?'From '+money(campaignPrice({kind:0,zone:z})):'Locked')+'</div>';
}
function updateDistrict(){
 sheet.querySelectorAll('[data-missed]').forEach(el=>{const n=missedIn(+el.dataset.missed);setText(el,n?fmt(n)+' missed':'')});
 sheet.querySelectorAll('[data-price]').forEach(el=>el.classList.toggle('short',+el.dataset.price>state.balance));
 if(menu!=='district')return;
 const z=zoneId,n=missedIn(z),h=hour();
 let here=0,used=0;
 for(const c of fleet){
   if(c.power==='charging'&&c.station===z)used++;
   if(stops[c.waiting||c.power?c.drop:c.pickup]?.zone===z)here++;
 }
 setText($('here-missed'),n?fmt(n)+(n===1?' rider':' riders')+' missed today':'No riders missed today');
 setText($('here-rate'),fmt(demand(z)));setText($('here-cars'),fmt(here));setText($('here-plugs'),used+' of '+(state.ports[z]||0));
 const now=$('hour-now');
 if(now.dataset.hour===String(h))return;
 now.dataset.hour=h;now.textContent='Now, '+hourText(h);now.style.left=Math.max(12,Math.min(88,(h+.5)/.24))+'%';
 sheet.querySelectorAll('.hours i').forEach((bar,i)=>bar.classList.toggle('now',i===h));
}
// Put a district in the middle of the map area its panel leaves open.
let returnToAuto=false;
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
 view.k=Math.max(fit*.6,Math.min(.2,w*.5/(right-left),h*.62/(bottom-top)));
 view.x=(left+right)/2-(w/2-width/2)/view.k;
 view.y=(top+bottom)/2-(upper-map.top+h/2-midY)/view.k;
 drawMap();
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
 el.hidden=worst<0||(sheet.open&&menu==='district')||(metroOn()&&view.k<.025);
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
 return [['Ride fares',d.fares],['Milestone rewards',d.bonus],['Expansion grant',d.grant],['Subscriptions',d.subs],['Managed cities',d.dividends],['Company costs',-(d.expenses||0)],['Marketing',-(d.marketing||0)]].filter(([name,v],i)=>v||!i).map(([name,v])=>[name,v||0]);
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
 tile('conditions','clock-3','Traffic')+tile('company','trophy','Company')+'</div>'+
 summaryRow('Income','<span id="projection"></span>')+(level(17)?summaryRow('Subscriptions',money(dailyPay())+' a day'):'')+summaryRow('Fleet',fmt(fleet.length)+' of '+fmt(capacity())+' spaces')+
 summaryRow('Service area',areaText(coverage()))+summaryRow('Rides','<span id="rides"></span>')+summaryRow('Lifetime earnings','<span id="total"></span>');
}
