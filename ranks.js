// Company ranks. Each asks for cars, districts, cities and states across the
// whole company, and for one task. Reaching it brings a reward for good and puts
// the project with the number before it up for sale. Ranks come one by one and
// stay. Saves name both by number, so new ones go at the end.
const ranks=[
 ['Startup',1,1,1,1],
 ['Local Operator',10,3,1,1],
 ['City Operator',50,10,1,1],
 ['Regional Operator',150,20,2,1],
 ['Metro Network',200,36,2,1],
 ['Front Range Operator',350,60,3,1],
 ['Statewide Operator',600,100,4,1],
 ['Colorado Leader',900,150,5,1],
 ['Colorado Giant',1400,220,6,1],
 ['Colorado Legend',2000,300,6,1],
 ['Mountain West',2600,380,7,2],
 ['Southwest',3300,460,8,3],
 ['West Coast',4200,560,10,4],
 ['National',5500,680,12,4],
 ['Glide Worldwide',7000,760,14,4]
];
const projects=[
 ['Group insurance',12000,'Company costs down 4 points'],
 ['Factory contracts',85000,'10% off five or more cars at once'],
 ['Regional Fleet Headquarters',350000,'25 more spaces in each city, and depots 25% cheaper'],
 ['Night office',1e6,'Earn for 24 hours while away, up from 8'],
 ['Regional managers',1e7,'Cities you are not in earn 25% more'],
 ['Statewide license',4e7,'Company costs down 8 points'],
 ['Car factory',2.5e8,'Every car costs 20% less'],
 ['Statewide brand',1e9,'10% more riders in every city'],
 ['Colorado’s favorite',4e9,'Fares up 10% in every city'],
 ['Research campus',8e9,'Research takes 25% fewer rides'],
 ['Solar farms',15e9,'Power costs 30% less'],
 ['Movie deal',25e9,'15% more riders in every city'],
 ['National headquarters',4e10,'500 more spaces in each city'],
 ['World’s favorite',6e10,'Fares up 15% in every city']
];
// What each task counts, over all cities. A rank that is
// reached stays, whatever happens to its task later.
const sumCities=count=>ownedCities().reduce((n,[c,b])=>n+count(b,c),0);
const ridesDone=()=>state.rides;
const perksBought=()=>sumCities(b=>Object.values(b.perks||{}).reduce((n,levels)=>n+sumValues(levels),0));
const goalsWon=()=>sumCities(b=>b.goals?.done.length||0);
const badgesWon=()=>sumCities((b,c)=>+cityDone(c.id));
const partnersMade=()=>sumCities(b=>Object.values(b.partners||{}).filter(n=>n>0).length);
const managersHired=()=>sumCities(b=>+!!b.manager);
const requestsDone=()=>sumCities(b=>b.asks?.done||0);
const calmDays=()=>state.calm||0;
const rankTasks=[null,
 [100,ridesDone,'Finish 100 rides'],
 [5,perksBought,'Buy 5 district upgrades'],
 [1,goalsWon,'Finish a city goal'],
 [3,partnersMade,'Partner with 3 major places'],
 [2,managersHired,'Managers in 2 cities'],
 [10,requestsDone,'Do 10 special requests'],
 [5,calmDays,'5 full days missing under 10% of riders'],
 [8,goalsWon,'Finish 8 city goals'],
 [15,partnersMade,'Partner with 15 major places'],
 [250,perksBought,'Buy 250 district upgrades'],
 [6,badgesWon,'Gold badges in 6 cities'],
 [50,requestsDone,'Do 50 special requests'],
 [30,calmDays,'30 full days missing under 10% of riders'],
 [12,badgesWon,'Gold badges in 12 cities']
];
// The reward of each rank: what it changes, by how much, and what it says.
const rankRewards=[null,
 ['spaces',5,'5 more spaces in each city'],
 ['riders',.03,'3% more riders'],
 ['cars',.03,'Cars cost 3% less'],
 ['fares',.03,'Fares up 3%'],
 ['research',.1,'Research takes 10% fewer rides'],
 ['away',.05,'Cities you are not in earn 5% more'],
 ['riders',.03,'3% more riders'],
 ['spaces',50,'50 more spaces in each city'],
 ['fares',.03,'Fares up 3%'],
 ['permits',.2,'New cities cost 20% less'],
 ['riders',.05,'5% more riders'],
 ['cars',.05,'Cars cost 5% less'],
 ['away',.1,'Cities you are not in earn 10% more'],
 ['fares',.1,'Fares up 10%']
];
// Every third rank asks how the company wants to work, once and for good.
const styles=[
 [3,['fares',.08,'gem','First class','Rides pay 8% more'],['riders',.12,'users-round','For everyone','12% more riders']],
 [6,['districts',.15,'map','Fast growth','Districts cost 15% less'],['spaces',100,'circle-parking','Big garages','100 more spaces in each city']],
 [9,['cars',.1,'car-front','Fleet deals','Cars cost 10% less'],['research',.25,'flask-conical','Study first','Research takes 25% fewer rides']],
 [12,['here',.15,'map-pin','Hands on','Rides pay 15% more in the city you are in'],['away',.15,'route','Hands off','Cities you are not in earn 15% more']]
];
const styleOf=k=>[0,1].includes(state.styles?.[k])?state.styles[k]:null;
const styleDue=()=>styles.findIndex(([r],k)=>rankIndex()>=r&&styleOf(k)==null);
// What the rewards and styles add up to for one kind. Rewards count from when
// checkRank has put them to work in every city.
function rankSum(kind){
 let sum=0;
 for(let r=1;r<=Math.min(state.rewarded||0,rankRewards.length-1);r++)if(rankRewards[r][0]===kind)sum+=rankRewards[r][1];
 styles.forEach(([,...sides],k)=>{const pick=styleOf(k);if(pick!=null&&sides[pick][0]===kind)sum+=sides[pick][1]});
 return sum;
}
const rankMore=kind=>1+rankSum(kind),rankLess=kind=>1-rankSum(kind);
const totalStates=()=>new Set(ownedCities().map(([c])=>c.stateCode)).size;
const rankSize=()=>[totalCars(),totalZones(),totalCities(),totalStates()];
const bigEnough=(r,size=rankSize())=>size.every((n,i)=>n>=ranks[r][i+1]);
const taskSoFar=r=>Math.min(rankTasks[r][0],rankTasks[r][1]());
const rankReady=(r,size)=>!!ranks[r]&&bigEnough(r,size)&&taskSoFar(r)>=rankTasks[r][0];
// The first five were there before ranks were kept, so an older save has those.
const keptRank=()=>Number.isInteger(state.rank)&&ranks[state.rank]?state.rank:Math.max(0,Math.min(4,ranks.findLastIndex((_,r)=>bigEnough(r))));
function rankIndex(){
 let r=keptRank();
 const size=rankSize();
 while(rankReady(r+1,size))r++;
 return r;
}
// Keep the highest rank, put its reward to work, and say so when it is new.
function checkRank(){
 if(!ready)return;
 const was=keptRank(),now=rankIndex(),due=styleDue();
 state.rank=now;
 if((state.rewarded||0)<now){
   improveCities(()=>{state.rewarded=now});fillWorkshops(fleet);
   if(sheet.open&&['garage','trade','buy','bulk','upgrades'].includes(menu))refresh();
 }
 if(now>was)announceRank(now);
 else if(due>=0&&!state.styleTold){announceStyle();state.styleTold=true}
}
// What a rank puts up for sale: its project, then cars and big upgrades.
const rankModels=r=>models.filter((_,t)=>modelRanks[t]===r&&r&&t>(state.unlocked||0)).map(m=>m[0]);
const rankUnlocks=r=>[...r?[projects[r-1][0]]:[],...rankModels(r),...upgrades.filter(u=>r&&u[8]===r).map(u=>u[0])];
const announceRank=r=>announce({badge:rankBadge(r),title:ranks[r][0],text:[rankRewards[r][2],...rankModels(r)].join(' · '),action:'company'});
const announceStyle=()=>announce({badge:rankBadge(rankIndex()),title:'Pick a company style',text:'Your rank brings a choice',action:'company'});
function pickStyle(n){
 const k=n>>1,due=styleDue();
 if(due!==k||!styles[k])return;
 improveCities(()=>{state.styles??=[];for(let i=0;i<k;i++)state.styles[i]??=null;state.styles[k]=n%2});
 fillWorkshops(fleet);markChange('company style');save();show(menu);
}
// Good news, one at a time. A tap leads to its page, which nothing covers.
const waitingNews=[];
function announce(news){
 const id=/^(goals|manager)-/.test(news.action)?+news.action.split('-')[1]:city().id;
 recordEvent(news.title+' · '+news.text,id);
 waitingNews.push(news);nextNews();
}
function nextNews(){
 if($('promotion')||!waitingNews.length||sheet.open)return;
 const {badge,title,text,action}=waitingNews.shift(),box=document.createElement('button');
 box.id='promotion';box.dataset.action=action;
 box.innerHTML=badge+'<span><b>'+title+'</b><small>'+text+'</small></span>';
 box.addEventListener('click',()=>box.remove());
 box.onanimationend=e=>{if(e.target===box){box.remove();nextNews()}};
 $('notice').after(box);
 setTimeout(()=>playSound(action==='company'?'rank':action.startsWith('request')?'call':'milestone'),350); // after the sound of the purchase
}

// A badge of rows of the taxi checker and up to three stars. The metal changes
// every three ranks.
const starPath=(x,y,r)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;return (x+d*Math.cos(a)).toFixed(1)+' '+(y+d*Math.sin(a)).toFixed(1)}).join('L')+'Z';
function rankBadge(r,reached=true){
 const [light,dark]=!reached?['#46545a','#36434a']:r<1?['#a9b6ba','#76868c']:r<4?['#8fd8ff','#4a9fce']:r<7?['#ffc814','#c98f00']:r<10?['#1dffb1','#0ca877']:r<13?['#ff9d6b','#c9602f']:['#f3f7f8','#9fb0b6'];
 const n=r?(r-1)%3+1:0,ink=reached?'#14191b':'#1b2225';
 const stars=[[],[[24,19,8]],[[16.5,19,6.6],[31.5,19,6.6]],[[24,14.5,6],[14.5,22,5.6],[33.5,22,5.6]]][n].map(s=>'<path d="'+starPath(...s)+'" fill="'+ink+'"/>').join('');
 const squares=Array.from({length:12},(_,i)=>i%2===(i>5?1:0)?'<path d="M'+(9+5*(i%6))+' '+(i>5?34:29)+'h5v5h-5z"/>':'').join('');
 return '<svg class="rank-badge" viewBox="0 0 48 54" aria-hidden="true"><path d="M24 1 45 8v23c0 11-9 18-21 22C12 49 3 42 3 31V8z" fill="'+dark+'"/><path d="M24 5 41 10.6V31c0 9-7 14.6-17 18C14 45.6 7 40 7 31V10.6z" fill="'+light+'"/>'+
  (n?stars:'<path d="M13 21.500c0-2 1.500-3.500 3.500-3.500h15c2 0 3.500 1.500 3.500 3.500V25H13z" fill="'+ink+'"/>')+'<g fill="'+ink+'">'+squares+'</g></svg>';
}
const rankNeeds=([,cars,zones,cities,states])=>fmt(cars)+' cars · '+zones+' districts\u00a0· '+cities+(cities===1?' city':' cities')+(states>1?' in '+states+' states':'');
// Where the company stands, on the Company page. Tap it for every rank.
function rankCard(){
 const r=rankIndex(),next=ranks[r+1],all=rankSize();
 const districtCount=cityList.reduce((n,c)=>n+c.neighbors.length,0),bar=(have,want)=>'<span class="track"><span style="width:'+Math.min(100,100*have/(want||1))+'%"></span></span>';
 const goals=['Cars','Districts','Cities'].map((label,i)=>{
  const want=next?next[i+1]:[0,districtCount,cityList.length][i],have=all[i];
  return '<div><small>'+label+'</small><b>'+fmt(have)+(want>have?' <i>/ '+fmt(want)+'</i>':'')+'</b>'+bar(have,want)+'</div>';
 }).join('');
 const row=(text,have,want)=>'<span class="rank-task'+(have>=want?' met':'')+'"><span>'+text+'</span><b>'+(have>=want?icon('check'):fmt(have)+' <i>/ '+fmt(want)+'</i>')+'</b>'+bar(have,want)+'</span>';
 const tasks=next?(next[4]>1?row('Cities in '+next[4]+' states',Math.min(all[3],next[4]),next[4]):'')+row(rankTasks[r+1][2],taskSoFar(r+1),rankTasks[r+1][0]):'';
 return button('ranks','<span class="rank-title">'+rankBadge(r)+'<span class="detail"><strong>'+ranks[r][0]+'</strong><small>'+(next?'Next: '+next[0]:'Top rank')+'</small></span>'+icon('chevron-right')+'</span><span class="op-grid">'+goals+'</span>'+tasks,'op-card rank-card')+styleRows();
}
const styleTiles=k=>'<div class="offers">'+styles[k].slice(1).map(([,,ic,name,text],i)=>tile('style-'+(2*k+i),'style',ic,name,text,styleOf(k)===i)).join('')+'</div>';
const styleRows=()=>{const k=styleDue();return k<0?'':'<h3>Pick a company style</h3>'+styleTiles(k)+'<small class="style-note">You keep it for good</small>'};
function ranksPanel(){
 const r=rankIndex();
 return styleRows()+ranks.map((rank,i)=>{
  const k=styles.findIndex(([at])=>at===i),pick=k<0?null:styleOf(k);
  return '<div class="entry rank-row'+(i===r?' now':'')+'">'+rankBadge(i,i<=r)+'<div class="detail">'+rank[0]+
   (i>r?'<small>'+rankNeeds(rank)+'</small><small>'+rankTasks[i][2]+'</small>':'')+
   (i?'<small class="unlocks reward">'+icon(i<=r?'check':'trophy')+'<span>'+rankRewards[i][2]+(k<0?'':' · '+(pick==null?'Company style':styles[k][pick+1][3]))+'</span></small>'+
   '<small class="unlocks">'+icon(i>r?'lock-keyhole':ownedProject(i-1)?'check':'circle-dollar-sign')+'<span>'+rankUnlocks(i).map((name,j)=>name+(!j&&i<=r&&!ownedProject(i-1)?' '+short(projects[i-1][1]):'')).join(' · ')+'</span></small>':'')+'</div>'+(i===r?strong('Now'):'')+'</div>'}).join('');
}
// Projects bought or for sale, and the one after them.
function projectList(){
 const r=rankIndex();
 return projects.map(([name,cost,desc],i)=>i>r&&!ownedProject(i)?'':
  entry(name,i<r||ownedProject(i)?desc:desc+'<br>At '+ranks[i+1][0],ownedProject(i)?icon('check'):r<i+1?icon('lock-keyhole'):button('project-'+i,short(cost),'cost'))).join('');
}
function acquireProject(i){
 if(!projects[i]||rankIndex()<i+1||ownedProject(i)||state.balance<projects[i][1])return;
 state.balance-=projects[i][1];improveCities(()=>{(state.projects??=[])[i]=true});markChange('company projects');fillWorkshops(fleet);show('company');
}
