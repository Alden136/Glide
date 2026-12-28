// Settling the time the game was closed. Eight hours are 80 game days, and
// they are much alike. A big fleet plays the last of them ride by ride and is
// paid for the ones before at the same average.
const dayLength=360;
// Days worth playing in full. A bigger fleet shows its average sooner. Below
// nine, the report would have gaps. Campaigns even out over two weeks.
function fullDays(){return Math.max(state.campaigns.length?14:9,Math.ceil(5e5/dayLength/fleet.length))}
// Weekends differ from workdays, so only whole weeks make a fair average. The
// weather changes with the seasons and is evened out over the whole time.
const averageDays=()=>7*Math.floor(fullDays()/7);
// Things that happen once have to end before their days can stand for others.
const oneOff=()=>state.fresh||state.asks?.job||state.plan&&!state.plan.repeat||state.campaigns.some(c=>!c.repeat||state.balance<20*c.cost);
// Move the clock over whole days, along with everything that is timed by it.
function skipDays(days){
 const shift=days*dayLength;
 state.clock+=shift;
 for(const c of fleet)for(const k of ['waitingSince','joined','dispatchAt'])if(c[k]!=null)c[k]+=shift;
 for(const p of [state.plan,...state.campaigns])if(p){p.start+=shift;p.end+=shift}
}
// Pay for skipped days what the days since a mark brought in on average.
const mark=()=>({clock:state.clock,balance:state.balance,rides:state.rides,milestone:state.milestone,cities:fromCities,goals:goalCounts()});
function payDays(days,since){
 const share=days*dayLength/(state.clock-since.clock);
 const bonus=rewards.slice(since.milestone,state.milestone).reduce((sum,r)=>sum+r[1],0);
 funds(Math.round((state.balance-since.balance-bonus-(fromCities-since.cities))*share));
 repeatGoals(since.goals,share);learn(state,Math.round((state.rides-since.rides)*share));
 state.rides+=Math.round((state.rides-since.rides)*share);
 while(rewards[state.milestone]?.[0]<=state.rides)funds(rewards[state.milestone++][1]);
}
async function settle(seconds,progress){
 let left=seconds,batch=Math.max(1,Math.floor(360/fleet.length)),shown=0;
 // Play in short steps, so the page keeps responding.
 const play=async length=>{
   for(let done=0;done<length;){
     const now=performance.now();
     if(now-shown>100){shown=now;progress(left)}
     await new Promise(resolve=>setTimeout(resolve,0));
     const start=performance.now(),size=Math.min(batch,length-done);
     advance(size,false,size<left);
     done+=size;left-=size;
     if(left<1e-6)left=0;
     batch=Math.max(1,Math.round(batch*Math.min(2,50/Math.max(1,performance.now()-start))));
   }
 };
 const spare=()=>Math.floor(left/dayLength)-fullDays();
 while(oneOff()&&spare()>2)await play(dayLength);
 const days=spare();
 if(days>2){
   const first=dayAt();
   skipDays(days);left-=days*dayLength;
   // Other cities are quick to work out, so they never need an average.
   funds(Math.round(runCities(days*dayLength)));progressResearch(days*dayLength);
   // Start counting so that only whole days are averaged.
   await play(left-averageDays()*dayLength);
   const since=mark();
   // The played days bring the weather of all the days they stand for.
   steadySky=averageSky(first,days+fullDays());
   try{await play(left)}finally{steadySky=null}
   payDays(days,since);
 }else await play(left);
}
// Seconds that count. The night office keeps going for a whole day.
const awayLimit=()=>ownedProject(3)?86400:28800;
async function away(since){
 const seconds=Math.max(0,Math.min(awayLimit(),(Date.now()-since)/1000));
 if(state.paused)return;
 const before=state.balance,rides=state.rides,bought=managerTotals();
 researched=[];
 if(seconds*fleet.length<8000&&!(fleet.length>60&&seconds>5)){
   advance(seconds,false);
 }else{
   // Suppress live ticks and autosaves until the whole interval is settled.
   // If the page closes, the last complete save can still replay the interval.
   const wasReady=ready;
   ready=false;settling=true;
   const box=document.createElement('dialog');
   box.className='catchup';
   box.setAttribute('aria-label','Processing offline rides');
   box.innerHTML='<h2>While you were away</h2><progress max="1" value="0"></progress><b></b>';
   box.oncancel=e=>e.preventDefault();
   document.body.append(box);box.showModal();
   const bar=box.querySelector('progress'),caption=box.querySelector('b');
   try{
     await settle(seconds,left=>{
       bar.value=1-left/seconds;
       caption.textContent='Settling rides · '+Math.floor(100*bar.value)+'%';
     });
   }finally{
     box.close();box.remove();ready=wasReady;settling=false;forgetPaths();
   }
   if(sheet.open&&['garage','trade','buy','bulk'].includes(menu))show(menu);
   hud();
 }
 if(seconds>=30){
   state.awayReport={seconds,rides:state.rides-rides,gain:state.balance-before};
   const now=managerTotals(),grew=logText({zones:{length:now.zones.length-bought.zones.length},cars:now.cars-bought.cars,depots:now.depots-bought.depots,upgrades:now.upgrades-bought.upgrades});
   if(grew)state.awayReport.grew=grew;
   if(researched.length)state.awayReport.studied=researched.slice(0,4).join(', ')+(researched.length>4?' and '+(researched.length-4)+' more':'');
   if(sheet.open&&menu==='report')show('report');
 }
 if(seconds>=30&&before<state.balance)toast('While away  +'+money(state.balance-before));
}
