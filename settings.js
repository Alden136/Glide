// Settings live in state.display and are saved with the game. They change how
// it looks and feels, never what it earns.
const mapDefaults={labels:'All',scheme:'sky',colors:'Follow the clock',limit:'Auto',traffic:'Medium',routes:'All visible',markers:true,weather:true,both:false,
 metric:'Income',sound:'Normal',soundPreset:'Balanced',soundLevels:null,fares:true,vibrate:true,motion:false,confirm:'Off',area:'Square miles',performance:false};
const stillPhone=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const canBuzz=()=>!!navigator.vibrate&&matchMedia('(pointer:coarse)').matches;
function mapSettings(){
 const select=(key,label,values)=>'<label class="map-option">'+label+'<select data-display="'+key+'">'+
   values.map(v=>'<option'+(state.display[key]===v?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const toggle=(key,label,forced)=>'<label class="map-option">'+label+'<input type="checkbox" role="switch" data-display="'+key+'" '+(forced?'checked disabled':state.display[key]?'checked':'')+'></label>';
 const group=(name,...rows)=>'<section class="map-prefs"><h3>'+name+'</h3>'+rows.join('')+'</section>';
 return group('Look',schemePicker(),
   select('colors','Day and night',['Follow the clock','Always day','Always night']))+
  group('Map',
   select('labels','Labels',['All','Fewer','Off']),
   select('limit','Cars shown',['Auto','5','10','20','40','All']),
   select('traffic','Background traffic',['Off','Low','Medium','High']),
   select('routes','Route lines',['Off','Selected car','All visible']),
   toggle('markers','Passenger markers'),toggle('weather','Rain and snow'))+
  group('Sound and feel',
   select('sound','Sound',Object.keys(volumes)),
   select('soundPreset','Mix',[...Object.keys(soundPresets),'Custom']),soundOptions(),toggle('fares','Fare chimes'),
   canBuzz()?toggle('vibrate','Vibration'):'',
   // A phone that asks for less motion already has it.
   toggle('motion','Reduce motion',stillPhone()))+
  group('Your game',
   select('metric','Below balance',['Income','Fleet','Demand','Coverage','Rides']),
   select('confirm','Confirm purchases',['Off','Over 25% of cash','Always']),
   select('area','Area',['Square miles','Square kilometers']),
   toggle('performance','Save battery'));
}
function pickScheme(name){
 if(!Object.hasOwn(schemes,name))return;
 changeSetting('scheme',name);
 for(const el of sheet.querySelectorAll('.scheme')){
   const chosen=el.dataset.action==='scheme-'+name;
   el.classList.toggle('chosen',chosen);el.setAttribute('aria-pressed',chosen);
 }
}
function changeSetting(option,value){
 state.display[option]=value;
 if(option==='soundPreset'){
   if(value!=='Custom')state.display.soundLevels=[...soundPresets[value]];
   refreshMixer();
 }
 if(option==='sound'||option==='fares')refreshMixer();
 if(option==='performance')resize();
 if(option==='metric'||option==='area')refreshIncome();
 if(option==='vibrate')buzz('car');
 if(ready)drawMap();
 showMotion();trafficDirty=true;save();
}

function showMotion(){
 document.body.classList.toggle('calm',!!state.display.performance);
 document.body.classList.toggle('still',!!state.display.motion);
}

// The map's colors can stay put while the clock, riders and traffic go on.
const mapColors=()=>state.display?.colors;
const darkMap=()=>mapColors()==='Always night'||mapColors()!=='Always day'&&night();
const duskMap=()=>!['Always day','Always night'].includes(mapColors())&&twilight();
// Fewer labels: no charging or garage pins, no street names, and district
// names only from close by. Off leaves city names on the map of every city.
const fewLabels=()=>['Fewer','Off'].includes(state.display?.labels);
const noLabels=()=>state.display?.labels==='Off';
const nameHidden=(i,k)=>i?noLabels()||fewLabels()&&k<.085:noLabels()&&!metroOn();

const buzzes={hold:12,car:15,sell:15,upgrade:15,plug:15,radio:15,build:20,district:[15,50,25],milestone:[20,60,20,60,40]};
function buzz(name){
 if(buzzes[name]&&state.display?.vibrate&&!document.hidden)try{navigator.vibrate?.(buzzes[name])}catch{}
}

// What a button would spend right now.
function priceOf(a){
 const id=+a.split('-')[1];
 return a==='growports'?portQuote():a==='construct'?depotQuote().cost:a.startsWith('convert-')?tradeCost(fleet[garageCar],tradeTarget):a==='unlock'?zonePrice(level(28),zoneId):
  a==='applybatch'?batchQuote().cost:a==='launchad'?campaignPrice(adDraft):a.startsWith('switchcity-')?permitFor(id):
  a.startsWith('project-')?projects[id][1]:a.startsWith('hire-')?hirePrice(id):a.startsWith('gift-')?id:a.startsWith('level-')?cost(id):a.startsWith('perk-')?perkPrice(zoneId,id):
  a.startsWith('partner-')?partnerPrice(id):a.startsWith('addon-')?addonCost(id):a.startsWith('port-')?portCost(id):a.startsWith('kind-')&&menu==='station'?(kindLocked(id)?Infinity:stationPrice(id,zoneId)):a==='study'?studyPrice():a==='purchase'?batchQuote(buying()).cost:0;
}
function worthAsking(price){
 const rule=state.display.confirm;
 return price>0&&price<=state.balance&&(rule==='Always'||rule==='Over 25% of cash'&&price>state.balance/4);
}
// Run a tap, or ask first when it spends more than the player is happy with.
function spendCheck(a,run){
 const price=ready?priceOf(a):0;
 const style=a.startsWith('style-')?+a.split('-')[1]:null;
 if(style==null&&!worthAsking(price))return run();
 const box=document.createElement('dialog');
 box.className='catchup confirm';box.setAttribute('aria-labelledby','spend');
 box.innerHTML='<h2 id="spend">Spend '+money(price)+'?</h2><p>'+Math.max(1,Math.round(100*price/state.balance))+'% of your cash</p><div><button class="plain">Cancel</button><button class="primary">Spend</button></div>';
 if(style!=null){
   const choice=styles[style>>1][1+style%2];
   box.querySelector('h2').textContent='Choose '+choice[3]+'?';
   box.querySelector('p').textContent=choice[4]+'. This choice is permanent.';
   box.querySelector('.primary').textContent='Confirm';
 }
 const [no,yes]=box.querySelectorAll('button'),leave=()=>{box.close();box.remove()};
 box.onclose=()=>box.remove();
 box.onclick=e=>{if(e.target===box)leave()};
 no.onclick=leave;
 yes.onclick=()=>{
  leave();
  // The game went on meanwhile. Ask again if it would cost more now.
  if(priceOf(a)>price)spendCheck(a,run);else run();
 };
 document.body.append(box);box.showModal();
}
