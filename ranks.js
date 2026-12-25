// Company ranks. Each asks for cars, districts and cities across the whole
// company, and unlocks the project with the number before it. A rank stays once
// it is reached. Saves name both by number, so new ones go at the end.
const ranks=[
 ['Startup',1,1,1],
 ['Local Operator',10,3,1],
 ['City Operator',50,10,1],
 ['Regional Operator',150,20,2],
 ['Metro Network',200,36,2],
 ['Front Range Operator',350,60,3],
 ['Statewide Operator',600,100,4],
 ['Colorado Leader',900,150,5],
 ['Colorado Giant',1400,220,6],
 ['Colorado Legend',2000,300,6]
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
 ['Colorado’s favorite',4e9,'Fares up 10% in every city']
];
const earnedRank=()=>ranks.findLastIndex(([,cars,zones,sites])=>totalCars()>=cars&&totalZones()>=zones&&totalCities()>=sites);
const rankIndex=()=>Math.max(Number.isInteger(state.rank)&&ranks[state.rank]?state.rank:0,earnedRank());
// Keep the highest rank, and say so when it is a new one. The first five were
// there before ranks were kept, so an older save takes those quietly.
function checkRank(){
 if(!ready)return;
 const now=earnedRank();
 if(!Number.isInteger(state.rank)||!ranks[state.rank])state.rank=Math.max(0,Math.min(4,now));
 if(now<=state.rank)return;
 state.rank=now;announceRank(now);
 if(sheet.open&&['garage','trade','buy','bulk','upgrades'].includes(menu))refresh();
}
// What a rank brings: its project, then cars and big upgrades.
const rankUnlocks=r=>[...r?[projects[r-1][0]]:[],...models.filter((_,t)=>modelRanks[t]===r&&r&&t>(state.unlocked||0)).map(m=>m[0]),...upgrades.filter(u=>r&&u[8]===r).map(u=>u[0])];
const announceRank=r=>announce({badge:rankBadge(r),title:ranks[r][0],text:'Unlocks '+rankUnlocks(r).join(', '),action:'company'});
// Good news, one at a time. A tap leads to its page, which nothing covers.
const waitingNews=[],newsPages=['company','ranks','goals'];
function announce(news){waitingNews.push(news);nextNews()}
function nextNews(){
 if($('promotion')||!waitingNews.length||sheet.open&&newsPages.includes(menu))return;
 const {badge,title,text,action}=waitingNews.shift(),box=document.createElement('button');
 box.id='promotion';box.dataset.action=action;
 box.innerHTML=badge+'<span><b>'+title+'</b><small>'+text+'</small></span>';
 box.addEventListener('click',()=>box.remove());
 box.onanimationend=e=>{if(e.target===box){box.remove();nextNews()}};
 $('notice').after(box);
 setTimeout(()=>playSound('milestone'),350); // after the sound of the purchase
}

// A badge of rows of the taxi checker and up to three stars. The metal changes
// every three ranks.
const starPath=(x,y,r)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;return (x+d*Math.cos(a)).toFixed(1)+' '+(y+d*Math.sin(a)).toFixed(1)}).join('L')+'Z';
function rankBadge(r,reached=true){
 const [light,dark]=!reached?['#46545a','#36434a']:r<1?['#a9b6ba','#76868c']:r<4?['#8fd8ff','#4a9fce']:r<7?['#ffc814','#c98f00']:['#1dffb1','#0ca877'];
 const n=r?(r-1)%3+1:0,ink=reached?'#14191b':'#1b2225';
 const stars=[[],[[24,19,8]],[[16.5,19,6.6],[31.5,19,6.6]],[[24,14.5,6],[14.5,22,5.6],[33.5,22,5.6]]][n].map(s=>'<path d="'+starPath(...s)+'" fill="'+ink+'"/>').join('');
 const squares=Array.from({length:12},(_,i)=>i%2===(i>5?1:0)?'<path d="M'+(9+5*(i%6))+' '+(i>5?34:29)+'h5v5h-5z"/>':'').join('');
 return '<svg class="rank-badge" viewBox="0 0 48 54" aria-hidden="true"><path d="M24 1 45 8v23c0 11-9 18-21 22C12 49 3 42 3 31V8z" fill="'+dark+'"/><path d="M24 5 41 10.6V31c0 9-7 14.6-17 18C14 45.6 7 40 7 31V10.6z" fill="'+light+'"/>'+
  (n?stars:'<path d="M13 21.500c0-2 1.500-3.500 3.500-3.500h15c2 0 3.500 1.500 3.500 3.500V25H13z" fill="'+ink+'"/>')+'<g fill="'+ink+'">'+squares+'</g></svg>';
}
const rankNeeds=([,cars,zones,sites])=>fmt(cars)+' cars · '+zones+' districts · '+sites+(sites===1?' city':' cities');
// Where the company stands, on the Company page. Tap it for every rank.
function rankCard(){
 const r=rankIndex(),next=ranks[r+1],all=[totalCars(),totalZones(),totalCities()];
 const districtCount=cityList.reduce((n,c)=>n+c.neighbors.length,0);
 const goals=['Cars','Districts','Cities'].map((label,i)=>{
  const want=next?next[i+1]:[0,districtCount,cityList.length][i],have=all[i];
  return '<div><small>'+label+'</small><b>'+fmt(have)+(want>have?' <i>/ '+fmt(want)+'</i>':'')+'</b><span class="track"><span style="width:'+Math.min(100,100*have/(want||1))+'%"></span></span></div>';
 }).join('');
 return button('ranks','<span class="rank-title">'+rankBadge(r)+'<span class="detail"><strong>'+ranks[r][0]+'</strong><small>'+(next?'Next: '+next[0]:'Top rank')+'</small></span>'+icon('chevron-right')+'</span><span class="op-grid">'+goals+'</span>','op-card rank-card');
}
function ranksPanel(){
 const r=rankIndex();
 return ranks.map((rank,i)=>'<div class="entry rank-row'+(i===r?' now':'')+'">'+rankBadge(i,i<=r)+'<div class="detail">'+rank[0]+
  (i>r?'<small>'+rankNeeds(rank)+'</small>':'')+(i?'<small class="unlocks">'+(i>r?icon('lock-keyhole'):ownedProject(i-1)?icon('check'):'')+rankUnlocks(i).map((name,j)=>name+(!j&&i<=r&&!ownedProject(i-1)?' '+short(projects[i-1][1]):'')).join(' · ')+'</small>':'')+'</div>'+(i===r?strong('Now'):'')+'</div>').join('');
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
