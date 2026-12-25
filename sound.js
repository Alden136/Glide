// Sound effects, made on the spot with Web Audio. There are no sound files.
// Every sound is built from three parts: a note, a puff of noise and a bell.
const volumes={Off:0,Quiet:.5,Normal:1.1,Loud:2};
let audio=null,desk=null,wokenAt=-1e9,lastFare=-1e9,fareStep=0;

// Where sounds are mixed: a volume knob, a little room echo and a soft
// ceiling, so several sounds at once never crackle.
function soundDesk(ctx,volume){
 const out=ctx.createGain(),room=ctx.createConvolver(),back=ctx.createGain(),ceiling=ctx.createWaveShaper();
 const rate=ctx.sampleRate,noise=ctx.createBuffer(1,rate,rate),echo=ctx.createBuffer(1,Math.floor(rate*.8),rate);
 // Own random numbers: the game's rides must not depend on sound.
 let seed=7;const random=()=>(seed=(seed*16807)%2147483647)/1073741824-1;
 const hiss=noise.getChannelData(0),tail=echo.getChannelData(0);
 for(let i=0;i<hiss.length;i++)hiss[i]=random();
 for(let i=0;i<tail.length;i++)tail[i]=random()*(1-i/tail.length)**4;
 const curve=new Float32Array(1025);
 for(let i=0;i<curve.length;i++)curve[i]=Math.tanh(1.2*(i/512-1))/1.2;
 room.buffer=echo;back.gain.value=.5;ceiling.curve=curve;out.gain.value=volume;
 room.connect(back).connect(out);out.connect(ceiling).connect(ctx.destination);
 return {ctx,out,room,noise};
}
function shaped(d,source,at,{len,gain,attack=.004,echo=0}){
 const g=d.ctx.createGain();
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(gain,at+attack);
 g.gain.exponentialRampToValueAtTime(.0001,at+len);
 source.connect(g).connect(d.out);
 if(echo){const send=d.ctx.createGain();send.gain.value=echo;g.connect(send).connect(d.room)}
}
function note(d,at,o){
 const osc=d.ctx.createOscillator();osc.type=o.type||'sine';
 osc.frequency.setValueAtTime(o.f,at);
 if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,at+(o.glide||o.len));
 let source=osc;
 if(o.soft){source=d.ctx.createBiquadFilter();source.type='lowpass';source.frequency.value=o.soft;osc.connect(source)}
 shaped(d,source,at,o);osc.start(at);osc.stop(at+o.len+.02);
}
function puff(d,at,o){
 const src=d.ctx.createBufferSource(),filter=d.ctx.createBiquadFilter();
 src.buffer=d.noise;src.loop=true;filter.type=o.type||'bandpass';filter.Q.value=o.q||1;
 filter.frequency.setValueAtTime(o.f,at);
 if(o.to)filter.frequency.exponentialRampToValueAtTime(o.to,at+o.len);
 src.connect(filter);shaped(d,filter,at,o);src.start(at,(o.f%97)/100);src.stop(at+o.len+.02);
}
function bell(d,at,f,gain,len=.7){
 for(const [part,loud,short] of [[1,1,1],[2,.3,.6],[2.76,.22,.4],[5.4,.1,.15]])note(d,at,{f:f*part,len:len*short,gain:gain*loud,attack:.002,echo:.35});
}
// A dashboard key: a soft click on top of a small thump.
function key(d,at,f=170,gain=.2){
 puff(d,at,{f:f*14,q:1.2,len:.022,gain:gain*1.2,attack:.001});
 note(d,at,{f,to:f*.6,len:.07,gain,attack:.002});
}
const step=(f,n)=>f*2**(n/12);
const tune=[0,4,7,9,12,9,7,4]; // fares take turns through this, so a busy fleet hums along
// Each gets the desk, a start time and a count: cars bought, level reached, speed.
const sounds={
 tap:(d,t)=>key(d,t),
 open(d,t){key(d,t);note(d,t+.02,{f:330,to:520,len:.13,gain:.07,type:'triangle',attack:.02,echo:.2})},
 close(d,t){key(d,t,140);note(d,t+.02,{f:470,to:290,len:.12,gain:.06,type:'triangle',attack:.02,echo:.2})},
 more:(d,t)=>key(d,t,235,.17),
 fewer:(d,t)=>key(d,t,150,.17),
 speed(d,t,n){for(let i=0;i<(n>=4?3:n>=2?2:1);i++)key(d,t+i*.065,190+45*i,.17)},
 // The motor winds down, or back up.
 pause(d,t){key(d,t,130);note(d,t+.01,{f:310,to:75,len:.38,gain:.13,type:'triangle',soft:900})},
 resume(d,t){key(d,t,150);note(d,t+.01,{f:95,to:380,len:.36,gain:.13,type:'triangle',soft:1200,attack:.08})},
 // A taxi meter: tick, then a small bell.
 fare(d,t,n){puff(d,t,{f:3200,q:2,len:.018,gain:.13,attack:.001});bell(d,t+.03,step(784,tune[n%tune.length]),.085,.75)},
 // The electric motor spins up, then the new cars honk hello.
 car(d,t,n){
  key(d,t,120,.24);
  note(d,t+.03,{f:70,to:300,len:.5,gain:.15,type:'sawtooth',soft:700,attack:.12});
  note(d,t+.03,{f:260,to:1050,len:.48,gain:.05,attack:.16});
  for(let i=0;i<Math.min(4,Math.max(2,n));i++)for(const f of [415,523])note(d,t+.5+i*.13,{f:step(f,i>1?2:0),len:.1,gain:.1,type:'square',soft:1500,attack:.008,echo:.25});
 },
 sell(d,t){key(d,t);bell(d,t+.05,1319,.12,.45);bell(d,t+.13,1760,.14,.9)},
 // A part locks in and four notes climb. Higher levels start higher.
 upgrade(d,t,n){
  key(d,t,110,.28);puff(d,t+.04,{f:900,to:4200,q:1.5,len:.28,gain:.07,attack:.12});
  const base=step(392,Math.min(7,Math.max(0,n-1)));
  [0,4,7,12].forEach((s,i)=>{note(d,t+.07+i*.07,{f:step(base,s),len:i===3?.7:.22,gain:.12,type:'triangle',echo:.4});if(i===3)bell(d,t+.07+i*.07,step(base,24),.05,.8)});
 },
 // Streetlights come on across a new district.
 district(d,t){
  note(d,t,{f:92,to:46,len:.45,gain:.34});puff(d,t,{f:300,to:5000,q:.8,len:.6,gain:.09,attack:.3});
  [0,7,12,16,19].forEach((s,i)=>note(d,t+.12+i*.06,{f:step(196,s),len:1.3-i*.06,gain:.085,type:'triangle',attack:.03,echo:.6}));
  bell(d,t+.5,step(196,31),.055,1);
 },
 // A garage door ratchets up and shuts with a thud.
 build(d,t){
  for(let i=0;i<6;i++)key(d,t+i*.055,120+12*i,.14);
  note(d,t+.36,{f:105,to:42,len:.4,gain:.38});puff(d,t+.36,{f:500,q:.7,len:.12,gain:.18,attack:.002,echo:.4});
  for(const s of [0,7,12])note(d,t+.42,{f:step(262,s),len:.7,gain:.075,type:'triangle',attack:.02,echo:.5});
 },
 // The plug clunks home and power flows.
 plug(d,t){
  key(d,t,125,.28);key(d,t+.09,95,.24);
  note(d,t+.12,{f:110,to:125,len:.42,gain:.08,type:'sawtooth',soft:650,attack:.05});
  note(d,t+.2,{f:523,to:1047,len:.3,gain:.09,type:'triangle',attack:.05,echo:.3});bell(d,t+.42,1568,.045,.4);
 },
 // Two-way radio: a burst of static, two quick notes, static off.
 radio(d,t){
  puff(d,t,{f:1900,q:1.4,len:.09,gain:.26,attack:.004});
  note(d,t+.08,{f:880,len:.12,gain:.13,type:'square',soft:2000});note(d,t+.18,{f:1175,len:.22,gain:.13,type:'square',soft:2200,echo:.25});
  puff(d,t+.34,{f:1700,q:1.4,len:.06,gain:.16});
 },
 call(d,t){note(d,t,{f:988,len:.14,gain:.09,type:'triangle'});note(d,t+.1,{f:740,len:.28,gain:.09,type:'triangle',echo:.4})},
 // The receipt prints line by line and tears off.
 print(d,t){
  for(let i=0;i<9;i++)puff(d,t+i*.042,{f:i%3===2?2100:2700,q:1.8,len:.03,gain:.42,attack:.002});
  puff(d,t+.43,{f:2200,to:6500,q:.9,len:.15,gain:.26,attack:.03});
 },
 milestone(d,t){
  note(d,t,{f:98,to:65,len:.5,gain:.26});
  [0,4,7,12,16].forEach((s,i)=>note(d,t+i*.09,{f:step(392,s),len:.32,gain:.11,type:'triangle',echo:.5}));
  for(const s of [0,4,7,12])note(d,t+.48,{f:step(392,s),len:1.5,gain:.09,type:'triangle',attack:.02,echo:.7});
  [24,28,31,36].forEach((s,i)=>bell(d,t+.55+i*.08,step(392,s),.035,.8));
 }
};

// Browsers only allow sound after a tap, so this runs on each one. It also
// brings sound back after a phone call or another app took it.
function wakeAudio(){
 if(!ready||!volumes[state.display.sound])return;
 try{
  if(!audio){
   // On iPhones, follow the silent switch and leave the player's music on.
   if(navigator.audioSession)navigator.audioSession.type='ambient';
   audio=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   desk=soundDesk(audio,0);
  }
  if(audio.state!=='running'){wokenAt=performance.now();audio.resume().catch(()=>{})}
 }catch{audio=desk=null}
}
function playSound(name,n=1){
 buzz(name);
 const volume=volumes[state.display?.sound];
 if(!desk||!volume||document.hidden)return;
 // Without a tap nothing can be heard, and it must not pile up for later.
 if(audio.state!=='running'&&performance.now()-wokenAt>400)return;
 try{desk.out.gain.value=volume;sounds[name](desk,audio.currentTime+.005,n)}catch{}
}
// A big fleet drops riders off all the time. Ring for one every few seconds,
// and leave the player in peace while a panel is open.
function fareSound(){
 const now=performance.now();
 if(!state.display.fares||sheet.open||now-lastFare<2600)return;
 lastFare=now;playSound('fare',fareStep++);
}
// Choose a sound by what a tap really changed, so a refused purchase never
// sounds like a sale.
const soundMark=()=>({cars:state.cars,zones:state.zones.length,speed:state.speed,paused:state.paused,plan:state.plan,ads:state.campaigns.length,
 models:fleet.reduce((n,c)=>n+(c.model||0),0),levels:sumValues(state.levels),perks:Object.values(state.perks||{}).reduce((n,l)=>n+sumValues(l),0),partners:sumValues(state.partners||{}),staff:[state,...Object.values(state.others||{})].filter(b=>b.manager).length,ports:sumValues(state.ports),
 projects:Object.values(state.projects||{}).filter(Boolean).length,depots:state.depots.reduce((n,s)=>n+1+s.tier,0),addons:state.depots.reduce((n,s)=>n+(s.addons||[]).length,0),open:sheet.open,menu});
function tapSound(a,was){
 const now=soundMark(),up=k=>now[k]>was[k];
 if(up('zones'))return ['district'];
 if(up('cars')||up('models'))return ['car',Math.max(now.cars-was.cars,now.models-was.models)];
 if(now.cars<was.cars)return ['sell'];
 if(up('levels'))return ['upgrade',state.levels[+a.split('-')[1]]];
 if(up('perks'))return ['upgrade',perk(zoneId,+a.split('-')[1])];
 if(up('partners'))return ['upgrade',partnerLevel(zoneId)];
 if(up('projects'))return ['milestone'];
 if(up('staff'))return ['radio'];
 if(a.startsWith('gift-'))return ['plug'];
 if(up('depots')||up('addons'))return ['build'];
 if(now.addons<was.addons)return ['sell'];
 if(up('ports'))return ['plug'];
 if(a==='launchad'&&up('ads')||now.plan&&now.plan!==was.plan&&a==='startplan')return ['radio'];
 if(now.paused!==was.paused)return [now.paused?'pause':'resume'];
 if(now.speed!==was.speed)return ['speed',now.speed];
 if(now.open&&now.menu==='report'&&!(was.open&&was.menu==='report'))return ['print'];
 if(now.open!==was.open)return [now.open?'open':'close'];
 return [a==='fewer'?'fewer':a==='more'||a==='most'?'more':'tap'];
}
// Sound comes along for the ride: if it fails, the tap still counts.
function withSound(a,run){
 let was=null;
 try{if(ready)was=soundMark()}catch{}
 run();
 try{if(was&&ready)playSound(...tapSound(a,was))}catch{}
}
document.addEventListener('click',wakeAudio,true);
// Lists and switches in panels. A new volume plays a sample of itself.
document.addEventListener('change',e=>{
 if(!ready||!e.target.matches('select,[type=checkbox]'))return;
 if(e.target.dataset.display==='sound'){wakeAudio();playSound('fare',4)}else playSound('tap');
});
document.addEventListener('visibilitychange',()=>{
 if(audio)(document.hidden?audio.suspend():audio.resume()).catch(()=>{});
});
