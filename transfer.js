// Move a game between browsers as a file.
const saveFormat=1,largestSave=80e6;
let chosenSave=null,fileProblem='';
function downloadGame(){
 const now=new Date(),two=n=>String(n).padStart(2,'0');
 const text='{"game":"glide","format":'+saveFormat+',"save":'+saveText(snapshot())+'}';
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
  Array.isArray(b.zones)&&b.zones.length>0&&new Set(b.zones).size===b.zones.length&&b.zones.every(z=>whole(z)&&z<map.length)&&soundAds(b,map.length)&&soundPerks(b,map.length)&&soundOpenings(b,map.length)&&soundPartners(b,id)&&soundDepots(b,map.length)&&soundManager(b,map.length)&&soundStudy(b.manager?.study,id)&&soundGoals(b,id)&&soundAsks(b,id)&&soundStations(b)&&soundAutomation(b.automation)&&(b.charging==null||chargingPlans[b.charging]!=null)&&(b.accruedPower==null||Number.isFinite(b.accruedPower)));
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
  [s.balance,s.earned,s.saved].every(Number.isFinite)&&whole(s.rides)&&soundResearch(s)&&soundRegional(s)&&Array.isArray(s.levels)&&s.levels.every(whole);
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
async function loadChosenSave(){
 if(!chosenSave||swapping||!ready)return;
 const s={...chosenSave,gameId:state.gameId,gameName:state.gameName};
 swapping=true;
 try{
   const kept=await saveNow();
   if(!ready)return;
   if(!kept)throw Error('Storage unavailable');
   ready=false;
   // It takes this game's place in the list. This one is kept until it has started.
   const before=packGame(state);
   if(localOnly)localStorage.setItem(previousKey,saveText(state));
   await replaceGame(s,saves=>saves.put(before,'previous'));
   location.reload();
 }catch(e){
   console.warn(e);
   if(localOnly)dropNote(previousKey);
   ready=true;
   if(takenOver())stepAside();else toast('Not enough browser storage · Game unchanged');
 }finally{swapping=false}
}
// The game started, so the ones to go back to are no longer needed.
async function settleLoad(){
 let loaded=readNote(previousKey)!=null;
 dropNote(previousKey);
 try{
   sessionStorage.removeItem(cameFromKey);
   if(sessionStorage.getItem(restoredKey)){sessionStorage.removeItem(restoredKey);toast('That save could not start · Previous game restored')}
 }catch{}
 if(!localOnly)try{
   if(await withGames('readonly',(games,saves)=>saves.getKey('previous'))){loaded=true;await withGames('readwrite',(games,saves)=>saves.delete('previous'))}
 }catch(e){console.warn(e)}
 if(loaded)toast('Saved game loaded');
}
async function restorePrevious(){
 const text=readNote(previousKey);
 let before=null;
 if(!localOnly)try{before=await withGames('readonly',(games,saves)=>saves.get('previous'))}catch(e){console.warn(e)}
 if(before)return resume(()=>replaceGame(openSave(before),saves=>saves.delete('previous')));
 return text!=null&&resume(()=>{const s=JSON.parse(text);nameGame(s);return replaceGame(s)});
}
// A rollback owns startup once we find a previous game. Leave its copy
// available for a retry if storage is full, even when the bad save is tiny.
async function resume(change){
 ready=false;
 try{
   if(takenOver()){stepAside();return true}
   await change();
 }catch(e){
   console.warn(e);
   $('loading').textContent='Free up browser storage and reload to restore your previous game.';
   return true;
 }
 dropNote(previousKey);
 try{sessionStorage.removeItem(cameFromKey);sessionStorage.setItem(restoredKey,'1')}catch{}
 location.reload();return true;
}
