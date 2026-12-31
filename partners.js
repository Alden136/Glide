// Partnerships with major places. Glide becomes the official ride in three
// steps, and trips to or from the place pay more. Each city keeps its own in
// state.partners, as a level for each place's number.
const partnerMax=3,partnerGain=.2;
const partnerLevel=i=>state.partners?.[i]||0;
const partnerPercent=n=>Math.round(100*partnerGain*n);
// A place with more visitors in a week asks for more, but not in proportion.
const partnerPrice=i=>spots().list[i]?partnerCost(spots().list[i],partnerLevel(i)):Infinity;
const partnerCost=(p,n)=>n>=partnerMax?Infinity:Math.round(80*Math.sqrt(weekVisitors(p))*2.2**n/25)*25;
// Always the same for one place, and managers ask for it all the time.
const visitorsOf=new WeakMap();
function weekVisitors(p){
 let visitors=visitorsOf.get(p)||0;
 if(visitors)return visitors;
 for(let d=0;d<7;d++)for(let h=0;h<24;h++)visitors+=usualLeaving(p,d,h);
 visitorsOf.set(p,visitors);return visitors;
}
// The district of a place, from the city's table instead of its map.
const placeZones=[];
function placeZone(c,i){
 return (placeZones[c.id]??=(c.places||[]).map(({stop})=>{let z=0;while(stop>=c.sites[z][3])stop-=c.sites[z++][3];return z}))[i];
}
// What a trip pays on top. Between two partners, the better deal counts.
function partnerPay(c){
 if(!state.partners)return 1;
 const {byStop}=spots(),level=stop=>partnerLevel(byStop.get(stop));
 return 1+partnerGain*Math.max(level(c.pickup),level(c.drop));
}
function partnerTile(i){
 const n=partnerLevel(i),done=n===partnerMax,cost=partnerPrice(i);
 return '<button data-action="partner-'+i+'" class="offer partner"'+(done?' disabled':'')+'>'+icon('handshake')+
  '<b>'+(done?'Official ride':'Partnership')+'</b><span>Fares '+(done?'+'+partnerPercent(n)+'%':partnerPercent(n)+' → '+partnerPercent(n+1)+'%')+'</span>'+
  (done?'':'<span class="fee" data-price="'+cost+'">'+money(cost)+'</span>')+
  '<span class="segments">'+Array.from({length:partnerMax},(_,k)=>'<i class="'+(k<n?'filled':'')+'"></i>').join('')+'</span></button>';
}
function buyPartner(i){
 const p=spots().list[i],cost=partnerPrice(i);
 if(menu!=='place'||!sheet.open||zoneId!==i||!p||!placeOpen(p)||state.balance<cost)return;
 state.balance-=cost;
 (state.partners??={})[i]=partnerLevel(i)+1;
 adRates={};markChange('partnerships');
 drawMap();show('place',i);
}
const soundPartners=(b,id)=>b.partners==null||typeof b.partners==='object'&&!Array.isArray(b.partners)&&Object.entries(b.partners).every(([i,n])=>
 whole(+i)&&+i<(cityList[id].places||[]).length&&whole(n)&&n<=partnerMax);
