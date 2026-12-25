// What a depot can hold besides cars. Each site keeps its add-ons in
// site.addons, as places in this list, with room for one per depot size.
// A price is a share of what the depot itself costs to build.
const depotAddons=[
 {name:'Workshop',icon:'wrench',share:.2,about:()=>'Two more bays. Service here or next door also fills the battery',
  today:n=>fmt(n)+(n===1?' battery':' batteries')+' filled today'},
 {name:'Fast chargers',icon:'zap',share:.15,about:()=>'Plugs here and next door charge twice as fast',
  today:n=>fmt(n)+(n===1?' car':' cars')+' charged today'},
 {name:'Car wash',icon:'droplets',share:.35,about:()=>'Cars serviced here or next door earn 10% more for ten rides',
  today:n=>'+'+money(n)+' today'},
 {name:'Solar roof',icon:'sun',share:.6,about:n=>'No power bill for '+fmt(n)+' cars',
  today:n=>money(n)+' saved today'},
 {name:'Public parking',icon:'circle-parking',share:.2,about:()=>'Empty spaces earn '+money(parkingFee)+' a minute each',
  today:n=>'+'+money(n)+' today'},
 {name:'Battery bank',icon:'battery-charging',share:.25,about:()=>'Night prices all evening for charging here and next door',
  today:n=>money(n)+' saved today'}
];
const workshop=0,quickPlugs=1,carWash=2,solarRoof=3,publicParking=4,powerBank=5;
const parkingFee=3,shineRides=10,shineGain=1.1;
const addonRoom=site=>site.tier;
const hasAddon=(site,kind)=>Boolean(site.addons?.includes(kind));
const addonPrice=(kind,tier,b=state)=>Math.round(depotPrice(tier,0,b)*depotAddons[kind].share/50)*50;
// Moving a depot up a size brings its add-ons along.
const addonGrowth=(site,tier,b=state)=>(site?.addons||[]).reduce((sum,kind)=>sum+addonPrice(kind,tier,b)-addonPrice(kind,site.tier,b),0);
const shine=c=>c.shine?shineGain:1;
// Swap stations have nothing to gain from faster plugs.
const pointless=(kind,site)=>kind===quickPlugs&&[site.zone,...city().neighbors[site.zone]].every(z=>!state.ports[z]||usesPacks(z));

// The share of this city's cars that run on power from its own roofs.
function solarShare(){
 let room=0;
 state.depots.forEach((s,i)=>{if(hasAddon(s,solarRoof))room+=siteSpaces(s,i)});
 return room?Math.min(1,room/Math.max(1,fleet.length)):0;
}
// Spaces the public can rent, by site. Cars of your own come first.
function rentedSpaces(){
 const rented=[];let free=capacity()-fleet.length;
 state.depots.forEach((s,i)=>{
   if(free<=0||!hasAddon(s,publicParking))return;
   const n=Math.min(free,siteSpaces(s,i));
   rented.push([i,n]);free-=n;
 });
 return rented;
}
const parkingRate=()=>rentedSpaces().reduce((sum,[,n])=>sum+n*parkingFee,0);
// Which site serves each district: its own first, then one next door.
function servedBy(kind){
 const sites=new Map();
 state.depots.forEach((s,i)=>{if(hasAddon(s,kind)&&!sites.has(s.zone))sites.set(s.zone,i)});
 for(const [z,i] of [...sites])for(const near of city().neighbors[z])if(!sites.has(near))sites.set(near,i);
 return sites;
}
function tally(d,site,kind,n){
 const row=(d.addons??={})[site]??=[0,0,0,0,0];
 row[kind]=(row[kind]||0)+n;
}
// Everything the ride loop needs to know about add-ons, worked out once.
function addonEffects(){
 if(!state.depots.some(s=>s.addons?.length))return null;
 const solar=[],shiny={},wash=servedBy(carWash);let room=0;
 state.depots.forEach((s,i)=>{if(hasAddon(s,solarRoof)){const n=siteSpaces(s,i);solar.push([i,n]);room+=n}});
 if(wash.size)for(const c of fleet)if(c.shine)increase(shiny,c.washer,1);
 return {wash,shiny,workshop:servedBy(workshop),plugs:servedBy(quickPlugs),solar,room,rented:rentedSpaces(),rate:parkingRate(),bank:servedBy(powerBank)};
}
function rentSpaces(fx,d,step){
 if(!fx?.rate)return 0;
 const due=(state.accruedParking||0)+fx.rate*step/60,paid=Math.floor(due+1e-9);
 state.accruedParking=due-paid;
 if(!paid)return 0;
 d.parking=(d.parking||0)+paid;
 // Whole dollars, with the rest going to the last site.
 let left=paid;
 fx.rented.forEach(([i,n],k)=>{
   const part=k===fx.rented.length-1?left:Math.min(left,Math.round(paid*n*parkingFee/fx.rate));
   tally(d,i,publicParking,part);left-=part;
 });
 return paid;
}
// A car rolls out of its service bay.
function finishService(fx,c,d){
 const z=c.station,charged=fx.workshop.get(z),washed=fx.wash.get(z);
 if(charged!=null){
   if(c.battery<1)tally(d,charged,workshop,1);
   c.battery=1;delete c.packBase;
 }
 if(washed!=null&&!c.shine&&(fx.shiny[washed]||0)<siteSpaces(state.depots[washed],washed)){
   c.shine=shineRides;c.washer=washed;increase(fx.shiny,washed,1);
 }
}
// A fare was paid: note what the wash added to it.
function creditRide(fx,c,d){
 if(c.shine){
   if(state.depots[c.washer])tally(d,c.washer,carWash,c.fare-c.fare/shineGain);
   if(!--c.shine){if(fx?.shiny[c.washer])fx.shiny[c.washer]--;delete c.shine;delete c.washer}
 }
}

// One depot's own page.
let removing=-1;
const sitesIn=z=>state.depots.flatMap((s,i)=>s.zone===z?[i]:[]);
function openSite(i){
 removing=-1;show('site',i);
}
function addonRow(site,i,kind){
 const {name,icon:ic,about}=depotAddons[kind],text=about(siteSpaces(site,i));
 if(hasAddon(site,kind))return entry('<b>'+name+'</b>','<span>'+text+'</span><em data-today="'+kind+'"></em>',
  button('dropaddon-'+kind,removing===kind?'Get '+tight(refund(kind,site)):'Remove','cost '+(removing===kind?'danger':'quiet')),ic,'addon on');
 const full=(site.addons||[]).length>=addonRoom(site),no=pointless(kind,site);
 return entry('<b>'+name+'</b>',no?'Only swap stations here':text,button('addon-'+kind,no?'No use':full?'Full':tight(addonPrice(kind,site.tier)),'cost'),ic,'addon');
}
const refund=(kind,site)=>Math.floor(addonPrice(kind,site.tier)/2);
function sitePanel(i){
 const site=state.depots[i],room=addonRoom(site),used=(site.addons||[]).length;
 return '<div class="op-card build-preview site-view">'+depotArt(site.tier,site.addons)+'<small>'+byName(site.zone)+'</small><strong>'+fmt(siteSpaces(site,i))+' spaces</strong><b>'+facilities[site.tier][0]+'</b></div>'+
 '<div class="specs">'+spec('site-plugs','','plugs in use')+spec('site-cars','','cars here now')+spec('site-bays','','city bays in use')+'</div>'+
 '<h3 class="ledger">Add-ons<small>'+(room?used+' of '+room:'')+'</small></h3>'+
 (room?depotAddons.map((_,kind)=>addonRow(site,i,kind)).join(''):'<p>A small depot has room for one. Each size up fits one more.</p>')+
 '<div class="foot"><div class="pair">'+button('finddepot-'+site.zone,icon('locate-fixed')+'Locate','plain')+
 (site.tier<facilities.length-1?button('improve-'+i,'Upgrade · '+tight(growPrice(site,site.tier+1))):'<b class="max">Max size</b>')+'</div></div>';
}
function updateSite(){
 if(menu!=='site'||!sheet.open)return;
 const {zone}=state.depots[zoneId];
 let plugs=0,here=0,bays=0;
 for(const c of fleet){
   if(c.power==='charging'&&c.station===zone)plugs++;
   if(c.power==='service')bays++;
   if(stops[c.waiting||c.power?c.drop:c.pickup]?.zone===zone)here++;
 }
 setText($('site-plugs'),plugs+' of '+(state.ports[zone]||0));setText($('site-cars'),fmt(here));setText($('site-bays'),bays+' of '+maintenanceBays());
 const row=currentDay().addons?.[zoneId];
 sheet.querySelectorAll('[data-today]').forEach(el=>{const kind=+el.dataset.today;setText(el,depotAddons[kind].today(Math.round(row?.[kind]||0)))});
}
const addonCost=kind=>{
 const site=state.depots[zoneId];
 return menu!=='site'||!depotAddons[kind]||!site||hasAddon(site,kind)||pointless(kind,site)||(site.addons||[]).length>=addonRoom(site)?Infinity:addonPrice(kind,site.tier);
};
function buyAddon(kind){
 const price=addonCost(kind),site=state.depots[zoneId];
 if(price>state.balance)return;
 state.balance-=price;
 (site.addons??=[]).push(kind);
 changedAddons();
}
function dropAddon(kind){
 const site=state.depots[zoneId];
 if(menu!=='site'||!site||!hasAddon(site,kind))return;
 // The first tap shows what comes back.
 if(removing!==kind){removing=kind;show('site',zoneId);return}
 state.balance+=refund(kind,site);
 site.addons=site.addons.filter(k=>k!==kind);
 changedAddons();
}
function changedAddons(){
 markChange('depots');fillWorkshops(fleet);drawMap();openSite(zoneId);
}
const soundDepots=(b,count)=>b.depots==null||!Array.isArray(b.depots)||b.depots.every(s=>s&&(s.addons==null||
 Array.isArray(s.addons)&&whole(s.zone)&&s.zone<count&&s.addons.length<=s.tier&&new Set(s.addons).size===s.addons.length&&s.addons.every(k=>whole(k)&&k<depotAddons.length)));
