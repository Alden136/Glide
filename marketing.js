// Campaigns cost money, raise requests for a while and report what they brought
// in. Saves refer to a kind by its place in this list.
const adKinds=[
 {name:'Flyers',lift:.4,days:1,cut:0,rate:1,where:'One district',text:'Cheap and quick'},
 {name:'Billboards',lift:.25,days:3,cut:0,rate:1.9,wide:true,where:'A district and its open neighbors',text:'A steady lift across an area'},
 {name:'Free-ride weekend',lift:1.5,days:2,cut:.25,rate:2.4,where:'One district',text:'A big rush. Ride codes cut fares there by 25%'}
];
const adLimit=()=>level(24);
const adsIn=(z,clock=state.clock)=>(state.campaigns||[]).filter(c=>c.zones.includes(z)&&clock>=c.start&&(clock<c.end||c.repeat));
const adLift=(z,clock)=>state.campaigns?.length?adsIn(z,clock).reduce((sum,c)=>sum+adKinds[c.kind].lift,0):0;
const adCut=z=>state.campaigns?.length?Math.max(0,...adsIn(z).map(c=>adKinds[c.kind].cut)):0;
const adZones=({kind,zone})=>[zone,...(adKinds[kind].wide?city().neighbors[zone].filter(z=>state.zones.includes(z)):[])];
let adDraft={kind:0,zone:0,repeat:false};
// A typical fare for this fleet, so prices keep pace with the company.
const usualFare=()=>price(typicalMiles(),false)*fleet.reduce((n,c)=>n+model(c)[4],0)/fleet.length+3*level(14);
function campaignPrice(ad){
 const riders=adZones(ad).reduce((sum,z)=>sum+city().demand[z],0);
 return Math.max(25,Math.round(adKinds[ad.kind].rate*riders*usualFare()/25)*25);
}
function campaignForecast(ad){
 const {lift,days,cut}=adKinds[ad.kind],usual=usualFare();
 const zones=adZones(ad),hours=days*24;
 let here=0,city=0;
 for(let h=0;h<hours;h++)for(const z of state.zones){
   const n=marketDemand(z,state.clock+15*h)/4;
   city+=n;if(zones.includes(z))here+=n;
 }
 // Fleet size for an average hour, with everyone the campaign could bring.
 const cars=Math.ceil(fleetStats().target*(city+here*lift)*4/hours/Math.max(1,totalDemand()));
 return {requests:Math.round(here*lift),value:Math.round(here*usual*(lift*(1-cut)-cut)*(1-overhead()/100)),short:Math.max(0,cars-fleet.length)};
}
const adRunning=({kind,zone})=>state.campaigns.some(c=>c.kind===kind&&c.zone===zone);
function beginCampaign({kind,zone,repeat},start){
 const cost=campaignPrice({kind,zone}),zones=adZones({kind,zone}),d=currentDay();
 funds(-cost);d.marketing=(d.marketing||0)+cost;
 // Keep a second queue with only the requests this area would have had anyway.
 for(const z of zones)state.adBase[z]??={queue:state.queue[z],carry:0};
 return {kind,zone,zones,repeat,cost,start,end:start+adKinds[kind].days*360,riders:0,fares:0};
}
function launchCampaign(){
 const {kind,zone}=adDraft;
 if(!adKinds[kind]||!state.zones.includes(zone)||state.campaigns.length>=adLimit()||adRunning(adDraft)||state.balance<campaignPrice(adDraft))return false;
 markChange('marketing');
 state.campaigns.push(beginCampaign(adDraft,state.clock));
 return true;
}
const nextAdEnd=()=>state.campaigns?.length?Math.min(...state.campaigns.map(c=>c.end)):Infinity;
function endCampaigns(live){
 if(state.clock<nextAdEnd()-1e-9)return false;
 state.campaigns=state.campaigns.flatMap(c=>{
   if(state.clock<c.end-1e-9)return [c];
   const {kind,zone,cost,riders,fares,end}=c;
   state.adResults.unshift({kind,zone,cost,end,riders:Math.round(riders),fares:Math.round(fares)});
   const again=c.repeat&&state.balance>=campaignPrice(c);
   if(live)toast(c.repeat&&!again?adTitle(c)+' stopped · Not enough money to repeat':adTitle(c)+' ended · '+fmt(Math.round(riders))+' extra riders');
   return again?[beginCampaign(c,c.end)]:[];
 });
 state.adResults.length=Math.min(state.adResults.length,5);
 for(const z of Object.keys(state.adBase))if(!adsIn(+z).length)delete state.adBase[z];
 return true;
}
let adHour=-1,adRates={};
function adArrivals(z,seconds){
 const base=state.adBase?.[z];
 if(!base)return;
 const now=Math.floor(state.clock/15);
 if(now!==adHour){adHour=now;adRates={}}
 const rate=adRates[z]??=Math.round(marketDemand(z));
 const pending=base.carry+seconds*rate/60,added=Math.floor(pending+1e-9);
 base.carry=pending-added;base.queue=Math.min(Math.ceil(rate/2),base.queue+added);
}
// Riders the company would not have had without its campaigns, out of n
// bookings. When neighboring districts are turning riders away, part of that
// is a car leaving one rider for another, which gains nothing. The 1.5 comes
// from comparing city fares with and without campaigns.
function adRiders(z,n=1){
 const base=state.adBase?.[z];
 if(!base)return 0;
 const usual=Math.min(n,Math.floor(base.queue));
 base.queue-=usual;
 const full=i=>(state.adBase[i]?.queue??state.queue[i])>=Math.ceil(marketDemand(i)/2)-1;
 const near=city().neighbors[z].filter(i=>state.zones.includes(i));
 return (n-usual)*(near.length?Math.max(0,1-1.5*near.filter(full).length/near.length):1);
}
// Credit extra fares, and charge discounts given to riders who came anyway.
function creditAds(z,n,extra,full,paid){
 const running=adsIn(z),lift=adLift(z),lost=(n-extra)*(full-paid);
 if(!running.length||!extra&&!lost)return;
 const kept=1-overhead()/100,d=currentDay();
 d.adFares=(d.adFares||0)+extra*paid-lost;
 for(const c of running){
   const {lift:own,cut}=adKinds[c.kind];
   c.riders+=extra*own/lift;
   c.fares+=kept*(extra*paid*own/lift-(cut?lost:0));
 }
}
function soundAds(b,zones){
 const list=(v,test)=>v===undefined||Array.isArray(v)&&v.length<=5&&v.every(c=>c&&adKinds[c.kind]&&whole(c.kind)&&whole(c.zone)&&c.zone<zones&&[c.cost,c.end,c.riders,c.fares].every(Number.isFinite)&&test(c));
 return list(b.adResults,()=>true)&&list(b.campaigns,c=>Number.isFinite(c.start)&&Array.isArray(c.zones)&&c.zones.length>0&&c.zones.every(z=>whole(z)&&z<zones))&&
  (b.adBase===undefined||b.adBase!==null&&typeof b.adBase==='object'&&Object.values(b.adBase).every(q=>q&&Number.isFinite(q.queue)&&Number.isFinite(q.carry)));
}

const adTitle=c=>adKinds[c.kind].name+' in '+byName(c.zone);
const adLeft=c=>{const h=Math.max(1,Math.ceil((c.end-state.clock)/15-1e-6));return h>=24?Math.floor(h/24)+'d'+(h%24?' '+h%24+'h':''):h+'h'};
const daysText=n=>n+(n===1?' day':' days');
const marketingLink=()=>button('marketing',icon('megaphone')+'Marketing campaigns'+icon('chevron-right'),'entry op-link');
const adSummary=c=>fmt(Math.round(c.riders))+' extra riders · '+(c.fares<0?'Lost about ':'Earned about ')+money(Math.abs(c.fares))+' · Spent '+money(c.cost);
function marketingPanel(){
 const limit=adLimit();
 if(!limit)return '<p>Pay for campaigns that bring in more riders for a few days. Research Local Marketing to run your first one.</p>'+
   button('tab-4',icon('chevrons-up')+'See Local Marketing','primary')+adHistory();
 let html='<div class="ledger"><b>Running '+state.campaigns.length+' / '+limit+'</b>'+cash+'</div>';
 state.campaigns.forEach((c,i)=>{
   html+='<section class="site campaign"><div class="ledger"><b>'+adTitle(c)+'</b><small data-adleft="'+i+'"></small></div>'+
     '<small data-adsofar="'+i+'"></small>'+
     '<div class="site-actions"><small>'+(c.zones.length>1?'Covers '+c.zones.length+' districts':'+'+Math.round(100*adKinds[c.kind].lift)+'% requests')+'</small>'+
     button('adrepeat-'+i,'Repeat · '+(c.repeat?'On':'Off'),'branch'+(c.repeat?' chosen':''))+'</div></section>';
 });
 if(state.campaigns.length>=limit)html+='<p>'+(limit<upgrades[24][2]?'Every campaign you can run is out. The next Local Marketing level adds one more.':'Every campaign you can run is out. A new one can start when one ends.')+'</p>';
 else html+=adForm();
 return html+adHistory()+(totalCities()>1?'<p>Campaigns wait while a manager runs this city.</p>':'');
}
function adForm(){
 if(!state.zones.includes(adDraft.zone))adDraft.zone=state.zones[0];
 const ad=adDraft,kind=adKinds[ad.kind],zones=adZones(ad),f=campaignForecast(ad),{short}=f,busy=adRunning(ad);
 return '<h3>New campaign</h3><label class="op-select">District<select data-ad="zone">'+state.zones.map(z=>'<option value="'+z+'" '+(z===ad.zone?'selected':'')+'>'+byName(z)+'</option>').join('')+'</select></label>'+
   '<div class="ad-kinds">'+adKinds.map((k,i)=>button('adkind-'+i,'<b>'+k.name+'</b><small>+'+Math.round(100*k.lift)+'% requests · '+daysText(k.days)+'</small><small>'+k.where+'. '+k.text+'.</small>','ad-kind'+(i===ad.kind?' chosen':''))).join('')+'</div>'+
   summaryRow('Covers',zones.length>1?zones.length+' districts':byName(ad.zone))+
   summaryRow('More requests','Up to '+fmt(f.requests))+
   summaryRow('Worth, if you serve them all','≈ '+money(f.value))+
(short?'<div class="tip ad-warning"><b>You may be short on cars</b>Serving everyone would take about '+fmt(short)+' more '+(short===1?'car':'cars')+'. Without them, expect fewer extra riders.</div>':'')+
   '<label class="map-option">Repeat automatically<input type="checkbox" role="switch" data-ad="repeat" '+(ad.repeat?'checked':'')+'></label>'+
   (busy?'<p>'+adTitle(ad)+' is already running.</p>':button('launchad','Launch · '+money(campaignPrice(ad))));
}
function adHistory(){
 if(!state.adResults.length)return '';
 return '<h3>Results</h3>'+state.adResults.map(r=>'<div class="ad-result"><b>'+adTitle(r)+'</b><small>'+adSummary(r)+'</small></div>').join('')+
  '<small>Counts only riders who would not have come otherwise. Earnings are after company costs and discounts.</small>';
}
function updateMarketing(){
 if(menu!=='marketing')return;
 if(sheet.dataset.ads!==adStamp()){show('marketing');return}
 const launch=sheet.querySelector('[data-action=launchad]'),label='Launch · '+money(campaignPrice(adDraft));
 if(launch&&launch.textContent!==label)launch.textContent=label;
 state.campaigns.forEach((c,i)=>{
   for(const [key,text] of [['adleft',adLeft(c)+' left'],['adsofar',adSummary(c)]]){
     const el=sheet.querySelector('[data-'+key+'="'+i+'"]');
     if(el&&el.textContent!==text)el.textContent=text;
   }
 });
}
const adStamp=()=>state.campaigns.map(c=>c.kind+'-'+c.zone+'-'+c.start).join()+'/'+state.adResults.length+'/'+(state.adResults[0]?.end||0);
function openMarketingAction(a,id){
 if(a==='marketing'||a==='advertise'||a.startsWith('adpin-')){
   const z=a==='advertise'?draft?.z:a==='marketing'?null:id;
   if(z!=null)adDraft.zone=z;
   show('marketing');
 }else if(a.startsWith('adkind-')&&adKinds[id]){adDraft.kind=id;show('marketing')}
 else if(a.startsWith('adrepeat-')&&state.campaigns[id]){state.campaigns[id].repeat=!state.campaigns[id].repeat;show('marketing')}
 else if(a==='launchad'&&menu==='marketing'){
   if(launchCampaign()){toast(adTitle(adDraft)+' is live');drawMap()}
   show('marketing');
 }else return false;
 return true;
}
// One pin per advertised district, above its name when that is showing.
function placeAdPins(boxes){
 for(const [i,z] of districts.entries()){
   const c=state.campaigns?.filter(c=>c.zone===i).sort((a,b)=>a.end-b.end)[0];
   z.ad.hidden=!c;
   if(!c)continue;
   let [x,y]=screen(z.x,z.y);
   if(!z.el.hidden){x=parseFloat(z.el.style.left);y=parseFloat(z.el.style.top)-30}
   const hx=parseFloat(z.hub.style.left),hy=parseFloat(z.hub.style.top);
   if(!z.hub.hidden&&Math.abs(hx-x)<42&&Math.abs(hy-y)<26)y=hy-28;
   z.ad.hidden=x<30||x>width-30||y<16||y>height-16;
   z.ad.style.left=x+'px';z.ad.style.top=y+'px';
   const left=adLeft(c).split(' ')[0];
   if(z.ad.dataset.left!==left){
     z.ad.dataset.left=left;z.ad.innerHTML=icon('megaphone')+'<span>'+left+'</span>';
     z.ad.setAttribute('aria-label',adTitle(c)+', '+left+' left');
   }
   if(!z.ad.hidden)boxes.push([x,y,26]);
 }
}
