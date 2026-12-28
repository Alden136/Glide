// Move a game between browsers as a file.
const saveFormat=1,largestSave=20e6;
let chosenSave=null,fileProblem='';
function downloadGame(){
 const now=new Date(),two=n=>String(n).padStart(2,'0');
 const text=JSON.stringify({game:'glide',format:saveFormat,save:snapshot()});
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 link.download='glide-'+cityName().toLowerCase().replaceAll(' ','-')+'-'+[now.getFullYear(),two(now.getMonth()+1),two(now.getDate())].join('-')+'.json';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
// Files can come from anyone, and saved names are drawn as page markup.
function plainData(value){
 if(typeof value==='string')return !/[<>&"]/.test(value);
 if(value===null||typeof value!=='object')return true;
 return Object.entries(value).every(([key,v])=>/^-?\w+$/.test(key)&&key!=='__proto__'&&plainData(v));
}
const whole=n=>Number.isInteger(n)&&n>=0;
function soundBranch(b,id){
 const map=cityList[id].neighbors;
 return Boolean(b&&whole(b.cars)&&b.cars>0&&Array.isArray(b.trips)&&b.trips.length===b.cars&&
  Array.isArray(b.zones)&&b.zones.length>0&&new Set(b.zones).size===b.zones.length&&b.zones.every(z=>whole(z)&&z<map.length)&&soundAds(b,map.length)&&soundPerks(b,map.length)&&soundOpenings(b,map.length)&&soundPartners(b,id)&&soundDepots(b,map.length)&&soundManager(b,map.length)&&soundStudy(b.manager?.study,id)&&soundGoals(b,id)&&soundAsks(b,id)&&soundStations(b)&&(b.charging==null||chargingPlans[b.charging]!=null)&&(b.accruedPower==null||Number.isFinite(b.accruedPower)));
}
function readSave(text){
 let file;
 try{file=JSON.parse(text)}catch{}
 let s=file?.save;
 if(file?.game!=='glide'||!s||typeof s!=='object')throw Error('This is not a Glide save file.');
 s=upgradeSave(s);
 const here=s.city??0,others=Object.entries(s.others||{}),branches=[[here,s],...others];
 if(file.format>saveFormat||s.version>4||branches.some(([id,b])=>!cityList[id]||b?.roadVersion>cityList[id].roadVersion))
   throw Error('This save comes from a newer version of Glide. Reload the page to update, then try again.');
 const sound=plainData(s)&&branches.every(([id,b])=>soundBranch(b,id))&&others.every(([id])=>+id!==here)&&
  [s.balance,s.earned,s.saved].every(Number.isFinite)&&whole(s.rides)&&soundResearch(s)&&Array.isArray(s.levels)&&s.levels.every(whole);
 if(!sound)throw Error('This save file is damaged and cannot be loaded.');
 return s;
}
async function chooseSave(file){
 if(!file)return;
 chosenSave=null;fileProblem='';
 try{chosenSave=readSave(file.size>largestSave?'':await file.text())}
 catch(error){fileProblem=error.message}
 if(sheet.open&&menu==='transfer')show('transfer');
}
function transferPanel(){
 if(chosenSave){
   const s=chosenSave,saved=new Date(s.saved);
   return entry(cityList[s.city??0].name+', '+cityList[s.city??0].stateCode,'Saved '+saved.toLocaleString([],{dateStyle:'medium',timeStyle:'short'}),strong(short(s.balance)),)+
    entry(branchSummary(s),Object.entries(s.others||{}).map(([id,b])=>cityList[id].name+': '+branchSummary(b)).join('<br>')||fmt(s.rides)+' rides','')+
    '<div class="foot">'+button('addsave','Add as a new game')+button('loadsave','Replace '+state.gameName,'primary danger')+button('transfer','Cancel','primary plain')+'</div>';
 }
 return '<p>Your game is saved only in this browser. Download a copy to keep it or play elsewhere.</p>'+
  button('download','Download my game')+
  '<label class="primary plain file-pick">Load a saved game<input type="file" id="save-file" accept=".json,application/json"></label>'+
  (fileProblem?'<p class="file-problem" role="alert">'+fileProblem+'</p>':'');
}
function loadChosenSave(){
 if(!chosenSave)return;
 try{
   if(!save())throw Error('Storage unavailable');
   // It takes this game's place in the list.
   Object.assign(chosenSave,{gameId:state.gameId,gameName:state.gameName});
   localStorage.setItem(previousKey,localStorage.getItem(saveKey));
   localStorage.setItem(saveKey,JSON.stringify(chosenSave));
 }catch{
   try{localStorage.removeItem(previousKey)}catch{}
   toast('Not enough browser storage · Game unchanged');return;
 }
 ready=false;location.reload();
}
function settleLoad(){
 settleGame();
 try{
   if(localStorage.getItem(previousKey)!=null){localStorage.removeItem(previousKey);toast('Saved game loaded')}
   if(sessionStorage.getItem(restoredKey)){sessionStorage.removeItem(restoredKey);toast('That save could not start · Previous game restored')}
 }catch{}
}
function restorePrevious(){
 let previous;
 try{previous=localStorage.getItem(previousKey)}catch{return false}
 return previous!=null&&resumePrevious(previous);
}
// A rollback owns startup once we find a previous game. Leave its copy
// available for a retry if storage is full, even when the bad save is tiny.
function resumePrevious(text){
 ready=false;
 try{
   if(takenOver()){stepAside();return true}
   localStorage.setItem(saveKey,text);
 }catch{
   $('loading').textContent='Free up browser storage and reload to restore your previous game.';
   return true;
 }
 try{localStorage.removeItem(previousKey)}catch{}
 try{sessionStorage.removeItem(cameFromKey)}catch{}
 try{sessionStorage.setItem(restoredKey,'1')}catch{}
 location.reload();return true;
}
