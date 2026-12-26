// Upgrades that belong to one district. Each city keeps its own in
// state.perks, as three levels per district: fares, riders and speed.
const perkKinds=[
 // name, icon, gain per level, price of the first level per usual request
 ['Fares','circle-dollar-sign',.05,50],
 ['Riders','users-round',.10,25],
 ['Speed','gauge',.04,40]
];
const perkMax=5;
const perk=(z,kind)=>state.perks?.[z]?.[kind]||0;
const perkGain=(z,kind)=>1+perkKinds[kind][2]*perk(z,kind);
const perkCost=(c,z,kind,n,b=state)=>n>=perkMax?Infinity:Math.round(perkKinds[kind][3]*c.demand[z]*1.9**n*perkDeal(b)/25)*25;
const perkPrice=(z,kind)=>perkCost(city(),z,kind,perk(z,kind));
function perkTiles(z){
 return '<div class="perks">'+perkKinds.map(([name,ic,gain],kind)=>{
   const n=perk(z,kind),done=n===perkMax,percent=v=>Math.round(100*gain*v);
   return '<button data-action="perk-'+kind+'" class="perk"'+(done?' disabled':'')+' aria-label="'+name+', level '+n+' of '+perkMax+(done?'':', next level '+money(perkPrice(z,kind)))+'">'+
    '<b>'+icon(ic)+name+'</b><span>'+(done?'+'+percent(n)+'%':percent(n)+' → '+percent(n+1)+'%')+'</span>'+
    '<span'+(done?'>'+'Full':' data-price="'+perkPrice(z,kind)+'">'+money(perkPrice(z,kind)))+'</span>'+
    '<span class="segments">'+Array.from({length:perkMax},(_,i)=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</span></button>';
 }).join('')+'</div>';
}
function buyPerk(kind){
 const z=zoneId;
 if(menu!=='district'||!sheet.open||!perkKinds[kind]||!state.zones.includes(z)||state.balance<perkPrice(z,kind))return;
 state.balance-=perkPrice(z,kind);
 const levels=(state.perks??={})[z]??=[0,0,0];
 levels[kind]++;
 adRates={};markChange('district upgrades');
 drawMap();show('district',z);
}
const soundPerks=(b,count)=>b.perks==null||typeof b.perks==='object'&&!Array.isArray(b.perks)&&Object.entries(b.perks).every(([z,levels])=>
 whole(+z)&&+z<count&&Array.isArray(levels)&&levels.length===perkKinds.length&&levels.every(n=>whole(n)&&n<=perkMax));
