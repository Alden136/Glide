// Clip names double as the preview menu. The simulation never waits for audio.
const soundGroups={
 Controls:{"tap": "Dashboard tap", "open": "Open panel", "close": "Close panel", "more": "Add cars", "less": "Remove cars", "speed": "Time speed", "pause": "Pause", "resume": "Resume", "receipt": "Daily report"},
 Fares:{"paid": "Single fare", "batch": "Grouped fares", "payout": "Fleet payout", "large": "High-value ride", "record": "Record day"},
 Passenger:{"unlock": "Unlock", "handle": "Door opens", "shut": "Door closes", "boarding": "Passenger boards", "arrive": "Destination reached"},
 Motors:{"coast": "Curb approach", "motor0": "Compact", "motor1": "Standard", "motor2": "Long Range", "motor3": "Luxury", "motor4": "RoboVan", "motor5": "Next-Gen Robotaxi"},
 Operations:{"new": "Car delivered", "refit": "Vehicle refit", "sell": "Car sold", "upgrade": "Upgrade installed", "charge": "Charger online", "build": "Depot built", "dispatch": "Dispatch changed", "research": "Research complete", "district": "District opened", "city": "City launch", "milestone": "Milestone"},
 Alerts:{"queue": "Charging queue", "missed": "Missed rides", "full": "Garage full", "manager": "Manager expansion", "event": "Crowd forming", "rank": "Rank available", "call": "Request complete"},
 Weather:{"rain": "Steady rain", "storm": "Thunderstorm", "wind": "High winds", "snow": "Snowfall"},
 Map:{"day": "Day shift", "night": "Night shift", "region": "Regional view", "town": "City view", "block": "District view", "curb": "Street view", "follow": "Follow car"},
 Cities:{"den": "Denver", "slc": "Salt Lake City", "phx": "Phoenix", "sf": "San Francisco", "las": "Las Vegas", "sea": "Seattle", "la": "Los Angeles", "chi": "Chicago", "aur": "Aurora", "bou": "Boulder", "cos": "Colorado Springs", "fco": "Fort Collins", "lak": "Lakewood", "arv": "Arvada", "wes": "Westminster", "tho": "Thornton", "cen": "Centennial", "bro": "Broomfield", "gj": "Grand Junction", "mia": "Miami", "atx": "Austin", "pueblo": "Pueblo", "dc": "Washington, D.C.", "mesa": "Mesa", "longisland": "Long Island"},
 Scenes:{"zoom": "From region to road", "fares0": "One car", "fares1": "Growing fleet", "fares2": "Rush hour", "reel": "Dashboard sampler"}
};
const soundPresets={
 Balanced:[85,79,40,81,67,29],
 Immersive:[81,100,78,86,72,62],
 Minimal:[73,0,0,80,53,0]
};
const mixLabels=['Interface','Vehicles','Ambience','Fares','Alerts','Weather'];
const cityAudio=['den','aur','bou','cos','fco','lak','arv','wes','slc','tho','cen','bro','phx','sf','las','sea','la','gj','chi','mia','atx','pueblo','dc','mesa','longisland'];
const clipAliases={fare:'paid',car:'new',fewer:'less',radio:'dispatch',plug:'charge',print:'receipt'};
function mixLevels(){
 const d=state.display;
 return soundPresets[d.soundPreset]||mixLabels.map((_,i)=>{
   const value=d.soundLevels?.[i];
   return Number.isFinite(value)?Math.max(0,Math.min(100,value)):soundPresets.Balanced[i];
 });
}
function soundOptions(){
 const levels=mixLevels();
 return '<details class="mix"><summary>Sound mixer'+icon('chevron-down')+'</summary>'+
  mixLabels.map((label,i)=>'<label>'+label+'<input type="range" min="0" max="100" data-mix="'+i+'" value="'+levels[i]+'"><output>'+levels[i]+'%</output></label>').join('')+
  '<div><select aria-label="Preview sound" id="sound-example"><option value="ride">Test your mix · Denver</option>'+
  Object.entries(soundGroups).map(([group,clips])=>'<optgroup label="'+group+'">'+Object.entries(clips).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</optgroup>').join('')+
  '</select><button type="button" id="play-example" '+(volumes[state.display.sound]?'':'disabled')+'>Play</button></div></details>';
}
const movingVoices=new Set(),mixBuses=[],clipCache=new Map(),liveVoices=new Set(),soundLayers=new Map();
let mixGeneration=0,example=null,clipStore,decodedBytes=0;
function startMixer(){
 for(const label of mixLabels){
   const bus=audio.createGain();bus.connect(desk.out);mixBuses.push(bus);
 }
 refreshMixer();
 for(const id of ['tap','open','close','paid'])getClip(id);
}
function refreshMixer(){
 const levels=mixLevels(),master=volumes[state.display.sound];
 const button=$('play-example');
 if(button)button.disabled=!master;
 document.querySelectorAll('[data-mix]').forEach(el=>{
   const level=levels[el.dataset.mix];el.value=level;el.nextElementSibling.textContent=level+'%';
 });
 if(!desk)return;
 desk.out.gain.value=master;
 mixBuses.forEach((bus,i)=>bus.gain.value=i===3&&!state.display.fares?0:levels[i]/100);
 if(!master){resetSoundscape();audio.suspend().catch(()=>{})}
}
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-mix]'))return;
 const levels=[...mixLevels()];levels[e.target.dataset.mix]=+e.target.value;
 state.display.soundLevels=levels;state.display.soundPreset='Custom';
 document.querySelector('[data-display=soundPreset]').value='Custom';
 refreshMixer();
});
document.addEventListener('change',e=>{if(e.target.matches('[data-mix]'))save()});

// Coalesce loads, keep heard clips available offline, and bound decoded PCM on phones.
async function readClip(id){
 const path='assets/audio/'+id+'.mp3';
 let store,hit;
 try{
   store=await (clipStore??=window.caches?.open('glide-sounds-v1'));
   hit=await store?.match(path);
 }catch{}
 const response=hit||await fetch(path);
 if(!response.ok)throw Error('Sound unavailable');
 const bytes=await response.arrayBuffer();
 const buffer=await audio.decodeAudioData(bytes.slice(0));
 if(store&&!hit)store.put(path,new Response(bytes,{headers:{'Content-Type':'audio/mpeg'}})).catch(()=>{});
 return buffer;
}
function getClip(id){
 let entry=clipCache.get(id);
 if(entry&&entry.retry<performance.now())entry=null;
 clipCache.delete(id);
 if(!entry){
   entry={bytes:0};
   entry.pending=readClip(id).then(buffer=>{
     entry.buffer=buffer;entry.bytes=buffer.length*buffer.numberOfChannels*4;decodedBytes+=entry.bytes;
     for(const [key,item] of clipCache){
       if(decodedBytes<=20*1024*1024)break;
       if(item.buffer){decodedBytes-=item.bytes;clipCache.delete(key)}
     }
     return buffer;
   }).catch(()=>{entry.retry=performance.now()+30000;return null});
 }
 clipCache.set(id,entry);
 return entry;
}
function voice(buffer,bus,level,pan,{loop=false,duration=buffer.duration,offset=0,at=audio.currentTime,fade=.015}={}){
 const source=audio.createBufferSource(),gain=audio.createGain();
 source.buffer=buffer;source.loop=loop;gain.gain.value=level;source.connect(gain);
 if(pan&&audio.createStereoPanner){
   const stereo=audio.createStereoPanner();stereo.pan.value=pan;gain.connect(stereo).connect(bus);
 }else gain.connect(bus);
 if(!loop&&(duration<buffer.duration||fade>.015)){
   gain.gain.setValueAtTime(level,at+duration-fade);gain.gain.linearRampToValueAtTime(0,at+duration);
   source.start(at,offset,duration);
 }else source.start(at,offset);
 liveVoices.add(source);
 if(bus===mixBuses[1])movingVoices.add(source);
 source.onended=()=>{liveVoices.delete(source);movingVoices.delete(source)};
 return {source,gain};
}
// The full boarding recording has its own door sounds. Use only its middle
// here because the simulation times the latch and thump separately.
function clipWindow(id,n){
 if(id==='boarding')return {offset:.66,duration:.66/state.speed,fade:.06};
 if(id==='handle')return {duration:.55/state.speed,fade:.06};
 if(id==='coast')return {offset:2.9,duration:.76,fade:.09};
 if(id==='more'||id==='less')return {duration:.12};
 if(id==='speed')return {duration:n>=4?.4:n>=2?.19:.09};
}
function playClip(name,n,level=1,pan=0){
 const id=clipAliases[name]||name;
 const channel=soundGroups.Fares[id]?3:soundGroups.Alerts[id]?4:soundGroups.Passenger[id]||soundGroups.Motors[id]?1:0;
 const bus=mixBuses[channel];
 if(!bus.gain.value||example||liveVoices.size>=20)return;
 const entry=getClip(id),generation=mixGeneration,started=performance.now();
 const play=buffer=>{
   if(generation!==mixGeneration||example||document.hidden||!bus.gain.value||liveVoices.size>=20)return;
   if(channel===1&&(state.paused||sheet.open)||channel===3&&sheet.open)return;
   if(!buffer||performance.now()-started>450){
     const fallback=sounds[name];
     if(fallback)fallback({...desk,out:bus,room:bus},audio.currentTime+.004,n);
     return;
   }
   voice(buffer,bus,level,pan,clipWindow(id,n));
 };
 if(entry.buffer)play(entry.buffer);
 else if(soundGroups.Controls[id]||id==='paid')play(null);
 else entry.pending.then(play).catch(()=>{});
}
function stopExample(){
 if(!example)return;
 for(const source of example.sources)source.stop();
 example=null;
 const button=$('play-example');if(button)button.textContent='Play';
}
// A single shared clock lets players hear all six sliders as they adjust them.
// Reuse the game clips so the demonstration needs no extra downloads of stems.
const testRide=[
 [0,'den',2,.57],[0,'rain',5,.33],[.21,'tap',0,1],[.61,'dispatch',0,1],
 [1.13,'coast',1,.77],[4.54,'unlock',1,1],[5.38,'boarding',1,.92],
 [7.1,'town',2,.62],[7.96,'motor2',1,1],[8.6,'rain',5,.33],
 [12.7,'curb',2,.59],[13.05,'event',4,1],[14.87,'coast',1,.79],
 [17.2,'rain',5,.33],[17.9,'block',2,.56],[18.29,'arrive',1,1.1],
 [18.95,'boarding',1,.87],[21.39,'paid',3,1.2],[22.56,'close',0,1]
];
document.addEventListener('click',async e=>{
 const button=e.target;
 if(button.id!=='play-example')return;
 if(example){stopExample();return}
 if(!desk||!volumes[state.display.sound])return;
 resetSoundscape();
 const token=example={sources:[]};button.textContent='Stop';
 const id=$('sound-example').value,events=id==='ride'?testRide:[[0,id,null,.8]];
 const buffers=await Promise.all(events.map(([,key])=>getClip(key).pending));
 if(token!==example)return;
 if(!button.isConnected||buffers.includes(null)){stopExample();toast('Sound unavailable');return}
 const start=audio.currentTime+.03;
 events.forEach(([time,key,bus,level],i)=>{
   const opts={at:start+time};
   if(bus===2||bus===5){opts.duration=Math.min(buffers[i].duration,24-time);opts.fade=.8}
   const {source}=voice(buffers[i],mixBuses[bus]||desk.out,level,0,opts);
   token.sources.push(source);
   source.addEventListener('ended',()=>{
     if(token===example&&token.sources.every(src=>!liveVoices.has(src)))stopExample();
   });
 });
});
document.addEventListener('toggle',e=>{if(e.target.matches('.mix')&&!e.target.open)stopExample()},true);
document.addEventListener('close',()=>stopExample(),true);

// Each layer follows a different part of the map. A stale download can never
// restart an old city or overwrite the weather after a transition.
function setLayer(slot,id,level,bus=2){
 const old=soundLayers.get(slot);
 if(!mixBuses[bus].gain.value)id=null;
 if(old&&old.id!==id){
   if(old.voice){
     old.voice.gain.gain.setTargetAtTime(0,audio.currentTime,.18);
     old.voice.source.stop(audio.currentTime+1);
   }
   soundLayers.delete(slot);
 }
 if(!id)return;
 if(old?.id===id&&!(old.retry<=performance.now())){
   if(old.level!==level)old.voice?.gain.gain.setTargetAtTime(level,audio.currentTime,.18);
   old.level=level;return;
 }
 const layer={id,level};soundLayers.set(slot,layer);
 getClip(id).pending.then(buffer=>{
   if(soundLayers.get(slot)!==layer)return;
   if(!buffer){layer.retry=performance.now()+30000;return}
   layer.voice=voice(buffer,mixBuses[bus],0,0,{loop:true});
   layer.voice.gain.gain.setTargetAtTime(layer.level,audio.currentTime,.26);
 }).catch(()=>soundLayers.delete(slot));
}
function skyClip(sky){
 if(sky===skies.rain||sky===skies.drizzle)return 'rain';
 if(sky===skies.storm)return 'storm';
 if(sky===skies.cold)return 'wind';
 if(sky===skies.snow)return 'snow';
}
let nextMix=0,nextReport=0,previousReport,lastWarning=-Infinity,heardCars=new Map(),nextMotor=0;
function resetSoundscape(){
 mixGeneration++;stopExample();
 soundLayers.clear();heardCars.clear();
 for(const source of liveVoices)source.stop();
 liveVoices.clear();movingVoices.clear();
 previousReport=null;fareCount=0;bigFare=false;nextMotor=nextMix=nextReport=0;
}
// A maximum of four nearby cars get voices. Only the closest car (or the
// followed car) gets detailed boarding sounds. No new fleet scan or routes.
function stopCars(){
 for(const source of movingVoices)source.stop();
 movingVoices.clear();heardCars.clear();
}
function nearbySounds(t){
 const close=view.k>=.085||following,limit=following?1:state.display.performance?2:4;
 if(!close||!mixBuses[1].gain.value){stopCars();return}
 const near=[];
 for(const hit of mapHits){
   const {car,x,y}=hit;
   if(!car||car.power||car.waiting||following&&car!==selectedCar)continue;
   const pan=x*2/width-1,d=pan*pan+((y-midY)*2/available)**2;
   if(d>1||near.length===limit&&d>=near[limit-1].d)continue;
   let i=near.length;
   while(i&&near[i-1].d>d)i--;
   near.splice(i,0,{car,d,pan});if(near.length>limit)near.pop();
 }
 const next=new Map();
 for(const {car:c,d,pan} of near){
   const old=heardCars.get(c),phase=c.phase,focus=!next.size;
   const volume=(following?.8:focus?.49:.17)*(1-.65*d);
   const play=id=>playClip(id,1,volume,pan*.8);
   const left=((phase===0?c.arrival:c.curb)-c.p)*c.period/state.speed;
   const braking=(phase===0||phase===2)&&left>0&&left<.75;
   const boarding=phase===1&&c.p>=c.arrival+c.board*.45;
   const changed=old&&phase!==old.phase;
   if(focus){
     if(braking&&!old?.braking)play('coast');
     if(changed&&phase===1){play('unlock');play('handle')}
     if(boarding&&!old?.boarding)play('boarding');
     if(changed&&phase===2)play('shut');
     if(changed&&phase===3)play('arrive');
   }
   const moving=(phase===0||phase===2)&&!braking;
   let motorAt=old?.motorAt||0;
   if(moving&&(t>=nextMotor&&t>=motorAt||focus&&changed&&phase===2)){
     play('motor'+(c.model||0));motorAt=t+6000;nextMotor=t+1800;
   }
   next.set(c,{phase,boarding,braking,motorAt});
 }
 heardCars=next;
}
function reportSounds(t){
 const reports=state.reports,d=reports?.[0];
 if(!d)return;
 const old=previousReport,same=old?.day===d.day;
 const best=same?old.best:Math.max(0,...reports.slice(1).map(earned));
 const record=best>0&&earned(d)>best,full=fleet.length>=capacity();
 const missed=d.missed||0,queue=d.queue||0;
 const backlog=same&&queue>old.queue?old.backlog+queue-old.queue:0;
 if(same&&!sheet.open&&!state.paused){
   if(record&&!old.record&&state.display.fares)playSound('record');
   else if(t-lastWarning>=45000){
     const warning=full&&!old.full?'full':backlog>=3?'queue':missed-old.missed>=3?'missed':null;
     if(warning){lastWarning=t;playSound(warning)}
   }
 }
 // Keep the transition to a full garage until the purchase panel closes.
 previousReport={day:d.day,best,record:record||same&&old.record,
   full:full&&same&&(sheet.open||state.paused)?old.full:full,missed,queue,backlog};
}
function updateSoundscape(t){
 if(t<nextMix||audio.state!=='running'||!volumes[state.display.sound])return;
 nextMix=t+(state.display.performance?150:75);
 try{
   if(example){if(!$('play-example'))stopExample();return}
   if(t>=nextReport){reportSounds(t);nextReport=t+1000}
   // The background carries on under a menu; the cars on the map go quiet.
   const active=!state.paused;
   const k=view.k,zoom=following?'follow':k<.025?'region':k<.065?'town':k<.15?'block':'curb';
   setLayer('map',active&&zoom,.29);
   setLayer('clock',active&&(night()?'night':'day'),.16);
   setLayer('city',active&&cityAudio[city().id],.24);
   setLayer('weather',active&&state.display.weather&&skyClip(skyAt()),.4,5);
   if(active&&!sheet.open&&!globeOn())nearbySounds(t);else stopCars();
 }catch{nextMix=t+1000}
}
