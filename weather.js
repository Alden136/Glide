// Weather. A week is a season, and four of them make a year. Bad weather brings
// more riders and better fares than it takes away in speed, so it never costs
// money. Every day is settled in advance from its number, so the forecast is
// always right and nothing about it has to be saved.
const skies={
 clear:{riders:1,fares:1,slow:0,range:1},
 hot:{name:'Hot',icon:'thermometer-sun',riders:1,fares:1,slow:0,range:1,outdoors:1.5},
 heat:{name:'Extreme heat',icon:'thermometer-sun',riders:1.25,fares:1.1,slow:0,range:.9,outdoors:.5},
 fog:{name:'Fog',icon:'cloud-fog',riders:1.15,fares:1.1,slow:.05,range:1,outdoors:.75},
 drizzle:{name:'Drizzle',icon:'cloud-drizzle',riders:1.1,fares:1.05,slow:.05,range:1,outdoors:.75},
 rain:{name:'Rain',icon:'cloud-rain',riders:1.25,fares:1.2,slow:.1,range:1},
 storm:{name:'Thunderstorm',icon:'cloud-lightning',riders:1.4,fares:1.3,slow:.15,range:1,outdoors:.5},
 cold:{name:'Icy wind',icon:'wind',riders:1.2,fares:1.1,slow:0,range:.85,outdoors:.5},
 snow:{name:'Snow',icon:'snowflake',riders:1.5,fares:1.4,slow:.25,range:.8}
};
// How often it rains or snows, the usual high in °C and how far a day can be off.
const seasons=[['Spring',.4,13,8],['Summer',.25,31,5],['Fall',.28,13,8],['Winter',.4,0,5]];
// The desert: dry, never cold, and too hot to walk in summer.
const desertSeasons=[['Spring',.12,30,6],['Summer',.2,42,4],['Fall',.14,32,6],['Winter',.2,20,5]];
// The coast: mild all year, with rain in winter. The last number is how often
// fog comes in on a dry day, most of all in summer.
const coastSeasons=[['Spring',.25,16,4,.35],['Summer',.04,19,4,.7],['Fall',.18,20,4,.35],['Winter',.44,14,4,.08]];
// The northwest: cool and gray, and wet from fall to spring. Most of it is a
// drizzle that lasts all day, and summers are dry.
const rainySeasons=[['Spring',.52,15,4],['Summer',.13,25,4],['Fall',.6,15,4],['Winter',.7,8,4]];
// Southern California: sunny and dry. Low clouds come in from the ocean on
// early summer mornings, and only a few winter days are wet.
const sunnySeasons=[['Spring',.12,21,5,.3],['Summer',.02,28,5,.3],['Fall',.1,27,6,.12],['Winter',.28,20,4,.05]];
// The high desert: half as much rain or snow as along the mountains, and hot
// summers.
const valleySeasons=[['Spring',.2,18,7],['Summer',.13,33,5],['Fall',.17,19,8],['Winter',.2,3,5]];
// By the Great Lakes: warm summers, wet springs, and long winters with snow that
// can fall for days. In between, an icy wind blows in from the lake.
const windySeasons=[['Spring',.38,14,8],['Summer',.28,28,4],['Fall',.28,15,7,.08],['Winter',.4,-1,4,.6]];
// South Florida: warm all year. From spring to fall, storms build up over the
// Everglades and come in on hot afternoons. Winters are mild and dry.
const tropicalSeasons=[['Spring',.24,28,3],['Summer',.62,32,2],['Fall',.42,30,2],['Winter',.16,25,4]];
// Central Texas: long summers that get very hot, mild winters, and sudden
// thunderstorms on warm days, most of all in spring.
const hillSeasons=[['Spring',.36,27,5],['Summer',.2,35,4],['Fall',.28,27,6],['Winter',.24,17,7]];
// The Atlantic shore: warm summers, and winters that bring rain as often as
// snow. Fog rolls in off the cold ocean in spring and early summer.
const shoreSeasons=[['Spring',.36,13,6,.24],['Summer',.28,28,4,.12],['Fall',.3,16,6,.06],['Winter',.38,4,4]];
const climates={shore:shoreSeasons,hills:hillSeasons,tropical:tropicalSeasons,windy:windySeasons,valley:valleySeasons,sunny:sunnySeasons,desert:desertSeasons,coast:coastSeasons,rainy:rainySeasons};
const seasonsOf=c=>climates[c.climate]||seasons;
const seasonOf=day=>Math.floor((day+3)/7)&3;
const dayAt=(clock=state.clock)=>Math.floor((clock/15+9)/24);
const skyDice=(day,salt)=>{let n=Math.imul(day+salt*7919+17,0x9e3779b1);n=Math.imul(n^n>>>15,0x85ebca6b);n=Math.imul(n^n>>>13,0xc2b2ae35);return ((n^n>>>16)>>>0)/4294967296};
// A new company starts with two dry days.
const wetDay=(day,salt,year=seasons)=>day>1&&skyDice(day,salt*10)<year[seasonOf(day)][1];
const stateDice={CO:1,UT:2,AZ:3,CA:4,NV:5,WA:6,IL:7,FL:8,TX:9,DC:10,NY:11};
const dayWeather=new Map();
// What a day brings to a city and from which hour until which. Cities of a
// state share their fronts. In a colder one, more of the rain falls as snow.
function weatherOn(day,c=city()){
 const key=c.id+':'+day;
 if(dayWeather.has(key))return dayWeather.get(key);
 const salt=stateDice[c.stateCode],year=seasonsOf(c),dry=year===desertSeasons,lakes=year===windySeasons,roll=n=>skyDice(day,salt*10+n),[,,usual,spread,mist]=year[seasonOf(day)];
 const high=usual+(2*roll(1)-1)*spread+(+c.climate||0),long=roll(3);
 let kind='clear',from=0,to=0;
 if(wetDay(day,salt,year)){
   // Snow stays special: a second wet day in the cold stays dry, but not by the lakes.
   kind=high>=3?'rain':!lakes&&wetDay(day-1,salt)?'clear':'snow';
   if(year===rainySeasons&&roll(4)<.7)kind='drizzle';
   // Hot days end in a storm.
   if(year===tropicalSeasons&&high>=29||year===hillSeasons&&high>=27)kind='storm';
   if(kind==='storm'){from=12+Math.floor(roll(2)*5);to=from+2+Math.floor(long*4)}
   else if(kind==='drizzle'){from=5+Math.floor(roll(2)*6);to=from+10+Math.floor(long*5)}
   else if(kind==='snow'){from=5+Math.floor(roll(2)*8);to=Math.min(24,from+(lakes?11:8)+Math.floor(long*5))}
   else if(kind==='rain'){from=6+Math.floor(roll(2)*13);to=from+3+Math.floor(long*4)}
 }else if(year===hillSeasons&&high>=37){kind='heat';from=12;to=20}
 else if(dry){if(high>=40){kind='heat';from=11;to=21}}
 else if(lakes&&high<9){if(day>1&&roll(4)<mist){kind='cold';from=5;to=20+Math.floor(long*5)}}
 else if(mist&&!lakes&&day>1&&roll(4)<mist){
   // In the evening until midnight, or from the night until late morning.
   kind='fog';
   if(long<.55&&year!==sunnySeasons){from=15+Math.floor(roll(2)*4);to=24}else{from=4;to=9+Math.floor(roll(2)*4)}
 }else if(high>=30){kind='hot';from=11;to=23}
 const found={kind,from,to:Math.min(24,to)};
 if(dayWeather.size>4e3)dayWeather.clear();
 dayWeather.set(key,found);
 return found;
}
let skyMemo={};
function skyAt(clock=state.clock,h){
 const time=Math.floor(clock/15),of=state.city||0;
 if(skyMemo.time===time&&skyMemo.h===h&&skyMemo.of===of)return skyMemo.sky;
 const {kind,from,to}=weatherOn(dayAt(clock)),at=h??(time+9)%24,sky=skies[at>=from&&at<to?kind:'clear'];
 skyMemo={time,h,of,sky};
 return sky;
}
// The average weather of some days, an hour counting as much as it has riders.
const hourWeights=Array.from({length:24},(_,h)=>h<6?.35:h<22?1.3:.8);
function averageSky(first,days,c=city()){
 const sum={riders:0,fares:0,slow:0,range:0,outdoors:0},total=days*hourWeights.reduce((a,b)=>a+b);
 for(let day=first;day<first+days;day++){
   const {kind,from,to}=weatherOn(day,c);
   hourWeights.forEach((w,h)=>{const sky=skies[h>=from&&h<to?kind:'clear'];for(const k in sum)sum[k]+=(sky[k]??1)*w/total});
 }
 return sum;
}
// Ten years, for estimates that look past today.
const usualSkies=[];
const usualSky=(c=city())=>usualSkies[c.id]??=averageSky(4,280,c);
const weatherGain=(key,clock,h)=>wholeDay?usualSky()[key]:skyAt(clock,h)[key];
// A car that sets off now may still be out when the snow starts.
const coldRange=(ahead=0)=>wholeDay?usualSky().range:Math.min(skyAt().range,ahead?skyAt(state.clock+ahead).range:1);
// Lakes, parks and open-air stages fill up on a hot day.
const openAir=p=>p.kind==='outdoors'||/Amphitheat/.test(p.name);
const sunSeekers=(p,day,h)=>day===weekday()&&openAir(p)&&skyAt(state.clock,h).outdoors||1;

// While playing: say when snow is on its way and when it starts.
const hoursLeft=({to})=>to===24?'midnight':hourText(to);
function announceWeather(){
 const today=weatherOn(dayAt());
 if(today.kind!=='snow')return;
 if(hour()===today.from-3)toast('Snow from '+hourText(today.from)+' · Charge your cars');
 else if(hour()===today.from)toast('Snow until '+hoursLeft(today)+' · 50% more riders');
}

// The forecast on the clock's page.
const skyIcon=()=>skyAt().icon||(night()?'moon':twilight()?'sunset':'sun');
const skyName=()=>skyAt().name||'Clear';
const weatherHours=d=>d.kind==='clear'?'':d.from===5&&d.to===24?'All day':(d.from%12||12)+((d.from<12)===(d.to<12)?'':d.from<12?'\u00a0AM':'\u00a0PM')+'–\u200b'+(d.to===24?'12\u00a0AM':hourText(d.to).replace(' ','\u00a0'));
function weatherEffects(sky){
 const list=[];
 if(sky.riders>1)list.push(['+'+Math.round(100*(sky.riders-1))+'%','riders']);
 if(sky.fares>1)list.push(['+'+Math.round(100*(sky.fares-1))+'%','fares']);
 if(sky.outdoors)list.push([(sky.outdoors>1?'+':'−')+Math.round(100*Math.abs(sky.outdoors-1))+'%','visitors outdoors']);
 if(sky.slow&&!level(6))list.push(['−'+Math.round(100*(1-1/(1+sky.slow)))+'%','speed']);
 if(sky.range<1)list.push(['−'+Math.round(100*(1-sky.range))+'%','range']);
 return '<div class="specs">'+list.map(([v,l])=>spec('',v,l)).join('')+'</div>';
}
const forecastDays=5;
function forecastPanel(){
 const now=dayAt(),h=hour(),days=Array.from({length:forecastDays},(_,i)=>({...weatherOn(now+i),i})),next=days.find(d=>d.kind!=='clear'&&(d.i||h<d.to));
 const when=d=>d.i?dayNames[(weekday()+d.i)%7]+', '+weatherHours(d):h>=d.from?'Until '+hoursLeft(d):'Today, '+weatherHours(d);
 return '<div class="forecast">'+days.map(d=>{const over=!d.i&&h>=d.to,sky=skies[over?'clear':d.kind];
   return '<div class="'+(d.i?'':'now')+'" data-sky="'+(over?'clear':d.kind)+'"><b>'+(d.i?shortDay((weekday()+d.i)%7):'Today')+'</b>'+icon(sky.icon||'sun')+'<span>'+(sky.name||'Clear')+'</span><small>'+(over?'':weatherHours(d))+'</small></div>'}).join('')+'</div>'+
  (next?'<section class="next-sky" data-sky="'+next.kind+'"><h3>'+skies[next.kind].name+'</h3><p>'+when(next)+'</p>'+weatherEffects(skies[next.kind])+'</section>':'')+festivalPanel();
}
const forecastStamp=()=>[city().id,dayAt(),hour(),level(6)].join();
function updateForecast(){
 const el=$('forecast');
 if(el&&el.dataset.stamp!==forecastStamp()){el.dataset.stamp=forecastStamp();el.innerHTML=forecastPanel()}
}

// On the map: rain or snow falling, and pale ground once snow has settled.
// It stays white for ten hours after the last flake.
function snowCover(){
 if(!state.display?.weather)return false;
 const now=state.clock/15+9;
 return [0,-1].some(i=>{const day=dayAt()+i,d=weatherOn(day);return d.kind==='snow'&&now>=24*day+d.from+1&&now<24*day+d.to+10});
}
const frosted={};
// A map color with snow on it.
const frost=(hex,much)=>!snowCover()?hex:frosted[hex+much]??='#'+[1,3,5].map((i,k)=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-much)+[178,198,208][k]*much).toString(16).padStart(2,'0')).join('');
function paintWeather(){
 const el=$('weather'),sky=skyAt(),kind=state.display.weather&&lively()&&(sky===skies.rain||sky===skies.storm?'rain':sky===skies.drizzle?'drizzle':sky===skies.snow?'snow':sky===skies.fog?'fog':'')||'';
 if(el.dataset.sky!==kind)el.dataset.sky=kind;
 const still=String(!!state.paused);
 if(el.dataset.still!==still)el.dataset.still=still;
}
