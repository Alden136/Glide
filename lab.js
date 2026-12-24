// Research. Districts are sold in areas, and an area has to be researched
// before its districts can be opened. Five upgrades need research as well. You
// run one project at a time, and each city manager can run one for its city.
// Areas are saved by number: add new ones, and new districts, at the end.
// The first area of a city is open from the start.
const regions={
 0:[['Central Denver',[0,1,2,3,4,5,6,7,8,11]],['Northwest Denver',[9,12,13,14,30,31,47]],['West Denver',[10,21,22,23,24,25,29,33]],
  ['South Denver',[26,27,28,36,37,38,40,62,63]],['East Denver',[15,19,20,42,43,44,50,51,52,53]],['North Denver',[16,17,18,32,45,46,48,49,71,72]],
  ['Southwest Denver',[34,35,54,55,56,57,58,59,60,61]],['Southeast Denver',[39,41,64,65,66,67,68,69,70]],['Far Northeast Denver',[73,74,75,76,77,78,79,80]]],
 1:[['North Aurora',[0,1,2,3,4,5,6,9,10]],['Central Aurora',[7,8,11,12,13,14,15,16,17,18]],['South Aurora',[19,20,21,22,23,24,25,26]],
  ['East Aurora',[33,34,35,36,37,38,39,40,41]],['Northeast Aurora',[27,28,29,30,31,32,59,60]],['Southeast Aurora',[42,43,44,45,46,47,48,49,50,51,52,53]],
  ['Far North Aurora',[61,62,63,64,65,66]],['Far East Aurora',[54,55,56,57,58,67,68]]],
 2:[['Central Boulder',[0,1,2,3,4,10,11]],['Northwest Boulder',[5,6,7,17,18,20]],['East Boulder',[8,9,14,15,16,19]],['South Boulder',[12,13,21]]],
 3:[['Central Springs',[0,1,2,3,4,5,6,11]],['Southwest Springs',[8,9,10,20,30]],['Northwest Springs',[12,18,19,21,22,23]],
  ['East Springs',[7,13,14,24,27,28]],['Southeast Springs',[15,16,17,29]],['North Springs',[25,26,31,32,33,34]]],
 4:[['Central Fort Collins',[0,1,2,3,4,10,11,12]],['West Fort Collins',[7,8,9,15,20,45,46]],['Midtown Fort Collins',[13,16,17,18,21,22,23]],
  ['Southeast Fort Collins',[14,19,24,25,32,33,34]],['South Fort Collins',[26,27,28,29,30,31,35,36,37]],['North Fort Collins',[5,6,38,39,40,41,42,43,44]]],
 5:[['Central Lakewood',[0,1,2,3,13,15,16,17]],['North Lakewood',[4,5,6,7,8,9,10,11,25,36]],['South Lakewood',[18,19,20,21,22,23,24,43,44,45]],
  ['Northwest Lakewood',[12,26,27,28,34,35,37]],['Southwest Lakewood',[14,29,30,31,32,33,38,39,40,41,42]]]
};
// Upgrades that need research: minutes and price.
const topics={15:[4,3000],16:[6,4000],23:[12,10000],33:[8,6000],34:[20,15000]};
const lab=()=>state.research??={done:{},topics:[],now:null};
const regionOf=(id,z)=>regions[id].findIndex(([,ids])=>ids.includes(z));
// Owning a district there counts too, which keeps older games as they were.
const regionOpen=(c,b,i)=>i===0||!!state.research?.done[c.id]?.includes(i)||regions[c.id][i][1].some(z=>b.zones.includes(z));
const districtOpen=(c,b,z)=>regionOpen(c,b,regionOf(c.id,z));
const regionNear=(c,b,i)=>regions[c.id][i][1].some(z=>c.neighbors[z].some(n=>districtOpen(c,b,n)));
const openRegions=(c,b)=>regions[c.id].filter((_,i)=>regionOpen(c,b,i));
const studied=i=>!topics[i]||level(i)>0||!!state.research?.topics.includes(i);
// Each area takes a little longer than the last, from five minutes to two hours.
function regionTime(){
 const opened=[[city(),state],...otherCities()].reduce((n,[c,b])=>n+openRegions(c,b).length-1,0);
 return 60*Math.round(Math.min(120,5*1.15**opened));
}
// A manager works alone, so only its own city counts: ten minutes at first.
const managerTime=(c,b)=>60*Math.round(Math.min(120,10*1.6**(openRegions(c,b).length-1)));
// About what one and a half districts would cost next, more for a big area.
function regionPrice(c,b,i){
 const opened=openRegions(c,b).reduce((n,[,ids])=>n+ids.length,0),raw=1.5*stepPrice(c,opened+1)*regions[c.id][i][1].length/9;
 const unit=10**Math.max(2,Math.floor(Math.log10(raw))-1);
 return Math.round(raw/unit)*unit;
}
const sameStudy=(a,b)=>!!a&&!!b&&a.topic===b.topic&&a.region===b.region&&a.city===b.city;
// The price and length of a project, or null when it cannot be started.
function studyOffer(s){
 if(s.topic!=null)return !topics[s.topic]||studied(s.topic)||requirements(s.topic).length?null:{price:topics[s.topic][1],seconds:60*topics[s.topic][0]};
 const c=cityList[s.city],b=branchOf(s.city);
 if(!b||!regions[s.city][s.region]||regionOpen(c,b,s.region)||!regionNear(c,b,s.region)||b.manager?.study?.region===s.region)return null;
 return {price:regionPrice(c,b,s.region),seconds:regionTime()};
}
const studyName=s=>s.topic!=null?upgrades[s.topic][0]:regions[s.city][s.region][0];
const studyPrice=()=>{const o=!lab().now&&chosenStudy&&studyOffer(chosenStudy);return o?o.price:0};
function beginStudy(s){
 const o=studyOffer(s);
 if(!o||lab().now||state.balance<o.price)return;
 markChange('research');state.balance-=o.price;
 lab().now={...s,left:o.seconds,total:o.seconds,price:o.price};
 plans=new WeakMap();
}
// Finished while nobody watched, for the report.
let researched=[];
function finishStudy(s){
 if(s.topic!=null){if(!lab().topics.includes(s.topic))lab().topics.push(s.topic)}
 else{const done=lab().done[s.city]??=[];if(!done.includes(s.region))done.push(s.region)}
 researched.push(studyName(s));
}
// Runs with the service clock, so it is quicker at 4× and waits when paused.
function progressResearch(seconds){
 const now=state.research?.now,m=state.manager;
 if(m?.study&&(m.study.left-=seconds)<=1e-6){finishStudy({city:city().id,region:m.study.region});m.study=null}
 if(!now||(now.left-=seconds)>1e-6)return;
 lab().now=null;finishStudy(now);plans=new WeakMap();
 if(!ready)return;
 toast(studyName(now)+' is researched');playSound('build');
 if(sheet.open&&['research','expand','zone','upgrades'].includes(menu))refresh();
}

let chosenStudy=null;
const studyTime=seconds=>{const m=Math.max(1,Math.ceil(seconds/60/state.speed));return m<100?m+' min':(m/60).toFixed(1).replace('.0','')+' hours'};
const studyLeft=s=>studyTime(s.left)+' left';
const studyBar=s=>100*(1-Math.max(0,s.left)/s.total)+'%';
// The city by area. Lines between districts of one area are left out.
function regionMap(){
 const box=[1/0,1/0,-1/0,-1/0],now=lab().now,theirs=state.manager?.study;
 for(const d of districts)for(const [x,y] of d.shape){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)}
 const w=box[2]-box[0],h=box[3]-box[1],pad=.02*Math.max(w,h);
 const shapes=regions[city().id].map(([,ids],i)=>{
  const kind=now?.city===city().id&&now.region===i||theirs?.region===i?'now':regionOpen(city(),state,i)?'open':regionNear(city(),state,i)?'near':'far';
  const path=ids.map(z=>'M'+districts[z].shape.map(([x,y])=>Math.round(x)+' '+Math.round(y)).join('L')+'Z').join('');
  return {i,html:'<path class="'+kind+(chosenStudy?.region===i&&chosenStudy.city===city().id?' chosen':'')+'" data-action="region-'+i+'" d="'+path+'"/>'};
 });
 // The chosen area goes last, so its outline is on top.
 shapes.sort((a,b)=>(a.i===chosenStudy?.region)-(b.i===chosenStudy?.region));
 return '<svg class="regions" viewBox="'+[box[0]-pad,box[1]-pad,w+2*pad,h+2*pad].map(Math.round).join(' ')+'" aria-hidden="true">'+shapes.map(s=>s.html).join('')+'</svg>';
}
const upgradeTabs=at=>'<div class="tabs">'+[['Quickest','best'],...branches.map(([label],i)=>[label,'tab-'+i]),['Research','research']].map(([label,action],i)=>button(action,label,i===at?'chosen':'')).join('')+'</div>';
function researchPanel(){
 const c=city(),now=lab().now,theirs=state.manager?.study;
 const areas=regions[c.id].map((_,i)=>({city:c.id,region:i})).filter(s=>!regionOpen(c,state,s.region));
 const list=[...areas.filter(s=>regionNear(c,state,s.region)),...Object.keys(topics).map(i=>({topic:+i})).filter(s=>!studied(s.topic)),...areas.filter(s=>!regionNear(c,state,s.region))];
 if(chosenStudy&&(chosenStudy.topic!=null?studied(chosenStudy.topic):chosenStudy.city!==c.id||regionOpen(c,state,chosenStudy.region)))chosenStudy=null;
 chosenStudy??=now&&list.find(s=>sameStudy(s,now))||list.find(s=>studyOffer(s))||list[0]||null;
 const row=s=>{
  const o=studyOffer(s),running=sameStudy(s,now)?now:s.region!=null&&theirs?.region===s.region?theirs:null,on=sameStudy(s,chosenStudy);
  return '<button data-action="'+(s.topic!=null?'topic-'+s.topic:'region-'+s.region)+'" class="row upgrade'+(on?' chosen':'')+(o||running?'':' locked')+'" aria-pressed="'+on+'"><span class="detail"><b>'+studyName(s)+'</b><small>'+
   (running?(running===theirs?'Your manager is on it':'Researching'):s.topic!=null?'Upgrade':regions[c.id][s.region][1].length+' districts')+(o?' · '+studyTime(o.seconds):'')+'</small></span>'+
   (running?'':o?'<span class="price" data-price="'+o.price+'">'+money(o.price)+'</span>':icon('lock-keyhole'))+
   (running?'<span class="segments"><i><span data-study="'+(running===theirs?'theirs':'now')+'" style="width:'+studyBar(running)+'"></span></i></span>':'')+'</button>';
 };
 return upgradeTabs(branches.length+1)+regionMap()+(list.length?list.map(row).join(''):'<div class="empty">'+icon('trophy')+'<b>All of '+c.name+' is researched</b></div>')+studyCard(now);
}
function studyCard(now){
 const s=chosenStudy,o=s&&studyOffer(s);
 if(now&&(!s||sameStudy(s,now)||o))return '<section class="foot card"><div class="card-top"><h3>'+studyName(now)+'</h3><span id="study-left">'+studyLeft(now)+'</span></div><span class="track"><span data-study="now" style="width:'+studyBar(now)+'"></span></span>'+
  button('stopstudy','Stop and get '+short(now.price)+' back','plain')+'</section>';
 if(!s)return '';
 const names=s.topic==null?regions[s.city][s.region][1].map(z=>districts[z].name):[];
 return '<section class="foot card"><div class="card-top"><h3>'+studyName(s)+'</h3><span>'+(o?studyTime(o.seconds):'')+'</span></div><p>'+(s.topic!=null?upgrades[s.topic][5]:names.slice(0,3).join(', ')+' and '+(names.length-3)+' more')+'</p>'+
  (o?button('study','Research for '+money(o.price)):s.topic!=null?'<div class="needs">'+requirements(s.topic).map(j=>button('pick-'+j,'Needs '+upgrades[j][0]+icon('arrow-right'),'plain need')).join('')+'</div>':
   '<div class="needs"><small>'+(state.manager?.study?.region===s.region?'Your manager is on it':'Research an area next to it first')+'</small></div>')+'</section>';
}
// What stands between a closed district and its price.
function researchNeeded(z){
 const i=regionOf(city().id,z),now=lab().now,name=regions[city().id][i][0];
 return '<p>'+(now?.city===city().id&&now.region===i?name+' is being researched. '+studyLeft(now)+'.':'Part of '+name+'. Research it to open districts here.')+'</p><div class="foot">'+button('research-'+i,'Go to Research')+'</div>';
}
function researchRow(){
 const now=lab().now,left=regions[city().id].some((_,i)=>!regionOpen(city(),state,i));
 return left?button('research',icon('radar')+'<span class="detail">'+(now?'Researching '+studyName(now):'Research more areas')+'</span>'+icon('chevron-right'),'row quiet'):'';
}
function openResearchAction(a,id){
 if(a==='research'){chosenStudy=null;show('research')}
 else if(a.startsWith('research-')&&regions[city().id][id]){chosenStudy={city:city().id,region:id};show('research')}
 else if(a.startsWith('lesson-')&&topics[id]){chosenStudy={topic:id};show('research')}
 else if(a.startsWith('region-')&&regions[city().id][id]){if(!regionOpen(city(),state,id)){chosenStudy={city:city().id,region:id};show('research')}}
 else if(a.startsWith('topic-')&&topics[id]){chosenStudy={topic:id};show('research')}
 else if(a==='study'&&chosenStudy){beginStudy(chosenStudy);show('research')}
 else if(a==='stopstudy'&&lab().now){state.balance+=lab().now.price;lab().now=null;plans=new WeakMap();show('research')}
 else return false;
 return true;
}
let shownStudy='';
function updateResearch(){
 const now=state.research?.now,chip=$('research-chip');
 chip.hidden=!now;
 if(now){
  const line=studyName(now)+' · '+studyTime(now.left);
  if(line!==shownStudy){shownStudy=line;chip.querySelector('b').textContent=line}
  chip.querySelector('.track span').style.width=studyBar(now);
 }
 if(!sheet.open||menu!=='research')return;
 if(now)setText($('study-left'),studyLeft(now));
 for(const [key,s] of [['now',now],['theirs',state.manager?.study]])if(s)sheet.querySelectorAll('[data-study='+key+']').forEach(el=>{el.style.width=studyBar(s)});
}
// Checks for a loaded file.
const soundTime=s=>[s.left,s.total,s.price].every(Number.isFinite)&&s.total>0&&s.price>=0;
const soundStudy=(s,id)=>s==null||typeof s==='object'&&whole(s.region)&&!!regions[id]?.[s.region]&&soundTime(s);
function soundResearch(s){
 const r=s.research;
 return r===undefined||!!r&&typeof r==='object'&&!!r.done&&typeof r.done==='object'&&Object.entries(r.done).every(([id,list])=>regions[id]&&Array.isArray(list)&&list.every(i=>whole(i)&&regions[id][i]))&&
  Array.isArray(r.topics)&&r.topics.every(i=>topics[i])&&(r.now==null||(r.now.topic!=null?!!topics[r.now.topic]&&soundTime(r.now):soundStudy(r.now,r.now.city)));
}
