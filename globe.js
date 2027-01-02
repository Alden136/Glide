// The world view: one flat map of the world with every city in its real place.
// assets/world.json holds the coasts, borders and highways, made by tools/globe.py.
// `x` is the longitude and `y` the latitude as Mercator stretches it, downwards.
// Both stand in the middle of the open part of the screen. `k` is pixels a degree.
const globe={on:false,x:0,y:0,k:1,auto:true,pick:-1};
const globeY=lat=>-180/Math.PI*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
const globePlace=c=>({x:c.origin[1],y:globeY(c.origin[0])});
const globeOn=()=>globe.on;
// The map ends in the Bering Strait, where no land is cut.
const globeEdge={left:-169,right:191,top:globeY(83.8),bottom:globeY(-58)};
const globeMost=700,globeNear=26; // dots closer than this many pixels become one
const globeLeast=()=>width/(globeEdge.right-globeEdge.left);
const globeSpot=c=>{const p=globePlace(c);return [(p.x-globe.x)*globe.k+width/2,(p.y-globe.y)*globe.k+midY]};
const globeAt=(x,y)=>[globe.x+(x-width/2)/globe.k,globe.y+(y-midY)/globe.k];

let globeShapes=null,globeLoading=null;
function unpackGlobe(lines,close,unit=100){
 const path=new Path2D();
 for(const line of lines){
   let x=0,y=0;
   for(let i=0;i<line.length;i+=2){x+=line[i];y+=line[i+1];path[i?'lineTo':'moveTo'](x/unit,globeY(y/unit))}
   if(close)path.closePath();
 }
 return path;
}
function loadGlobe(){
 return globeLoading??=readMap('world').then(d=>{
   const grid=new Path2D();
   for(let x=-165;x<191;x+=15){grid.moveTo(x,-900);grid.lineTo(x,900)}
   for(let y=-60;y<84;y+=15){grid.moveTo(-300,globeY(y));grid.lineTo(300,globeY(y))}
   globeShapes={grid,land:unpackGlobe(d.land,true),lakes:unpackGlobe(d.lakes,true),countries:unpackGlobe(d.countries),states:unpackGlobe(d.states),rivers:unpackGlobe(d.rivers),roads:unpackGlobe(d.roads,false,1000)};
 }).catch(e=>{globeLoading=null;throw e});
}

// What shows these cities, clear of the buttons and with room for the names.
function globeFrame(list=cityList){
 const all=list.map(globePlace),xs=all.map(p=>p.x),ys=all.map(p=>p.y),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const nav=document.querySelector('.nav').getBoundingClientRect(),low=height<=500,beside=nav.left<width/2&&!low;
 const some=list.length<cityList.length,left=beside?nav.right+24:some?36:28,right=beside?130:low?80:width-nav.left+(some?86:14);
 let k=Math.min((width-left-right)/(r-l),(available-(low?70:110))/(b-t),some?globeMost:60),x=(l+r)/2+(right-left)/2/k;const y=(t+b)/2;
 // On a phone only the cities next to the buttons have to keep clear of them.
 if(!some&&!beside&&!low){
   const top=$('world-view').getBoundingClientRect().top,fits=k=>all.every(p=>{const over=left+(p.x-l)*k;return over<width-left&&(over<nav.left-14||(p.y-y)*k+midY<top-14)});
   let more=k;while(more<k*1.3&&fits(more*1.01)&&(b-t)*more*1.01<available-110)more*=1.01;
   if(more>k){k=more;x=l+(width/2-left)/k}
 }
 return {k,x,y};
}
// Keep the edge of the world out of the screen, or the world in the middle.
function holdGlobe(){
 globe.k=Math.max(globeLeast(),Math.min(globeMost,globe.k));
 const hold=(v,low,high,before,after)=>high-low<=(before+after)/globe.k?(low+high)/2+(before-after)/2/globe.k:Math.max(low+before/globe.k,Math.min(high-after/globe.k,v));
 globe.x=hold(globe.x,globeEdge.left,globeEdge.right,width/2,width/2);
 globe.y=hold(globe.y,globeEdge.top,globeEdge.bottom,midY,height-midY);
}

// Cities that would touch are shown as one, named after their state.
function globeGroups(){
 const own=c=>c===city()?1e9:state.others?.[c.id]?1e6+state.others[c.id].cars:-c.permit||0;
 const groups=[];
 for(const c of [...cityList].sort((a,b)=>own(b)-own(a)||a.id-b.id)){
   const p=globePlace(c),near=groups.find(g=>Math.hypot(g.p.x-p.x,g.p.y-p.y)*globe.k<globeNear);
   if(near)near.all.push(c);else groups.push({lead:c,p,all:[c]});
 }
 return groups;
}
const globeMarks=[];
function globeMark(id){
 if(globeMarks[id])return globeMarks[id];
 const el=document.createElement('button');
 el.innerHTML='<i></i><span><b></b><small></small></span>';$('globe-cities').append(el);
 return globeMarks[id]={el,dot:el.firstChild,words:el.lastChild,name:el.querySelector('b'),more:el.querySelector('small'),side:0,says:''};
}
function writeMark({lead,all}){
 const m=globeMark(lead.id),mine=c=>c===city()||!!state.others?.[c.id],many=all.length>1,open=all.filter(mine).length,b=state.others?.[lead.id];
 const same=all.every(c=>c.stateCode===lead.stateCode),here=all.includes(city());
 const name=!many?lead.name:same?stateNames[lead.stateCode]:new Set(all.map(c=>c.stateCode)).size>3?'United States':lead.name+' +'+(all.length-1);
 const more=many?(open?open+' of '+all.length+' open':all.length+' cities'):here?'Here':b?perMin(cityKeeps(b,lead)):short(permitFor(lead.id));
 const kind='globe-city'+(many?' group':'')+(here?' here':'')+(open?' open':' shut')+(globe.pick===lead.id&&!many?' picked':'');
 const label=many?name+', '+all.length+' cities, '+open+' open':here?lead.name+', you are here':b?'Go to '+lead.name+', '+metroDetail(lead,b):lead.name+', closed, '+money(permitFor(lead.id));
 const says=[name,more,kind,label].join('|');
 if(m.says===says)return m;
 m.says=says;m.el.className=kind;m.name.textContent=name;m.more.textContent=more;m.dot.textContent=many?all.length:'';
 m.el.setAttribute('aria-label',label);
 m.el.dataset.action=many?'globezoom-'+lead.id:here?'globehome':b?'visit-'+lead.id:'globepick-'+lead.id;
 m.el.hidden=false;m.el.style.setProperty('--size',many?'24px':b||here?Math.min(20,11+Math.sqrt(here?state.cars:b.cars)*.6)+'px':'11px');
 m.r=m.dot.offsetWidth/2;
 m.full=[m.words.offsetWidth,m.words.offsetHeight];m.brief=[m.name.offsetWidth+4,m.name.offsetHeight+2];
 m.long=name;m.short=many?null:shortNames[name];
 if(m.short){m.name.textContent=m.short;m.tiny=[m.name.offsetWidth+4,m.brief[1]];m.name.textContent=name}
 return m;
}
// What people call these cities, for when the whole name does not fit.
const shortNames={'San Francisco':'SF','Los Angeles':'LA','Salt Lake City':'SLC','Grand Junction':'GJ','Washington, D.C.':'D.C.','New Orleans':'NOLA'};
// Where a name can stand: right or left of its dot, over it or under it.
const globeSides=[[1,0],[-1,0],[0,-1],[0,1],[1,-1],[1,1],[-1,-1],[-1,1],[0,-1,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,-.3],[0,1,-.3],[0,-1,.3],[0,1,.3]];
// Names go where they cover nothing, with what the city earns if that fits too.
function nameGlobe(groups,marks){
 const boxes=groups.map((g,i)=>{const x=g.p.x*globe.k,y=g.p.y*globe.k,r=marks[i].r+1;return {i,l:x-r,r:x+r,t:y-r,b:y+r}});
 const nav=document.querySelector('.nav').getBoundingClientRect(),navTop=$('world-view').getBoundingClientRect().top,wide=globe.k<globeFrame().k*1.02,ox=width/2-globe.x*globe.k,oy=midY-globe.y*globe.k;
 const clear=(box,i)=>boxes.every(b=>b.i===i||box.r<=b.l||b.r<=box.l||box.b<=b.t||b.b<=box.t)&&
  // While every city is in sight, so are the names.
  !(wide&&(box.l+ox<4||box.r+ox>width-4||box.r+ox>nav.left-2&&box.l+ox<nav.right+2&&box.b+oy>navTop-2));
 const boxFor=(i,side,[w,h])=>{
   const x=groups[i].p.x*globe.k,y=groups[i].p.y*globe.k,out=marks[i].r+4;
   const [u,v]=globeSides[side];let l=u>0?x+out:u<0?x-out-w:x-w/2+(globeSides[side][2]||0)*(w/2-9);const t=v<0?y-(u?-5:out-3)-h:v>0?y+(u?-5:out-3):y-h/2;
   // Over or under a dot by the edge of the screen, a name moves over to fit.
   if(wide&&!u)l=Math.min(Math.max(l,4-ox,x+9-w),width-4-ox-w,x-9);
   return {i,l,t,r:l+w,b:t+h};
 };
 // Name by name. While every city is in sight, a city that finds no room gets to
 // choose first in the next try, and after that goes by its short name.
 const dots=boxes.length,tiny=new Set(),tried=new Set();let order=groups.map((_,i)=>i),best=null;
 for(let tries=wide?16:1;tries--;){
   const got=[];boxes.length=dots;
   for(const i of order){
     const size=tiny.has(i)?marks[i].tiny:marks[i].brief,side=[marks[i].side,...globeSides.keys()].find(s=>clear(boxFor(i,s,size),i));
     if(side!==undefined){const box=boxFor(i,side,size);got[i]={box,side,short:tiny.has(i)};boxes.push(box)}
   }
   const lost=order.filter(i=>!got[i]);
   if(!best||lost.length<best.lost)best={got,lost:lost.length,boxes:[...boxes]};
   if(!lost.length)break;
   const i=lost[0];if(tried.has(i)&&marks[i].tiny)tiny.add(i);
   tried.add(i);order=[i,...order.filter(k=>k!==i)];
 }
 boxes.splice(0,boxes.length,...best.boxes);
 groups.forEach((g,i)=>{
   const m=marks[i],put=best.got[i],short=!!put?.short,box=put?.box;let all=false;
   if(put)m.side=put.side;
   const says=short?m.short:m.long;if(m.name.textContent!==says)m.name.textContent=says;
   if(box&&!short){const big=boxFor(i,m.side,m.full);if(clear(big,i)){Object.assign(box,big);all=true}}
   m.el.classList.toggle('mute',!box);m.el.classList.toggle('brief',!all);
   if(box)m.words.style.translate=Math.round(box.l-g.p.x*globe.k)+'px '+Math.round(box.t-g.p.y*globe.k)+'px';
 });
}

// Your districts in their true shape, once they are large enough to see. They
// are outlined one city at a time, so that no frame has to wait for all.
const globeAreas=[];
function globeArea(c){
 const world=built[c.id],zones=c===city()?state.zones:state.others?.[c.id]?.zones;
 if(!world||!zones)return null;
 const key=zones.join(),old=globeAreas[c.id];
 if(old?.key===key)return old.path;
 if(globeArea.busy){globeAgain=true;return old?.path}
 globeArea.busy=true;
 return (globeAreas[c.id]={key,path:traceArea(world.districts,zones)}).path;
}
let globeAgain=false,globeDrawn=0,globeGrouped=null;
function paintGlobe(){
 const canvas=$('globe').querySelector('canvas'),c=canvas.getContext('2d'),own=streetTone(),{k,x,y}=globe,w=Math.round(width*pixel),h=Math.round(height*pixel);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const sea=blend(own.water,own.ground,own===plainStreets?.1:.5),land=blend(own.ground,'#ffffff',.075),line=(path,color,size,much)=>{c.globalAlpha=much;c.strokeStyle=color;c.lineWidth=size/k;c.stroke(path)};
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=sea;c.fillRect(0,0,w,h);
 c.setTransform(k*pixel,0,0,k*pixel,(width/2-x*k)*pixel,(midY-y*k)*pixel);c.lineJoin='round';
 line(globeShapes.grid,'#ffffff',1,.05);
 c.globalAlpha=1;c.fillStyle=land;c.fill(globeShapes.land);
 c.fillStyle=sea;c.fill(globeShapes.lakes);
 const shore=blend(own.water,'#ffffff',.3);
 line(globeShapes.land,shore,1.2,.5);line(globeShapes.lakes,shore,1,.35);
 line(globeShapes.rivers,sea,Math.min(2.4,.7+k*.012),.9);
 line(globeShapes.states,mapTone.label,1,Math.min(.34,.1+k*.02));line(globeShapes.countries,mapTone.label,1.3,.55);
 if(k>20)line(globeShapes.roads,own.streets[5],Math.min(2.4,.8+k*.005),Math.min(1,(k-20)/50));
 globeArea.busy=false;
 if(k>30)for(const n of cityList){
   const area=globeArea(n);if(!area)continue;
   const p=globePlace(n),much=Math.min(1,(k-30)/40),tall=1/(111100*Math.cos(n.origin[0]*Math.PI/180)),size=1/(n.degree||85650);
   c.save();c.translate(p.x,p.y);c.scale(size,tall);
   c.globalAlpha=.2*much;c.fillStyle=mapTone.edge;c.fill(area);
   c.globalAlpha=.9*much;c.strokeStyle=mapTone.edge;c.lineWidth=1.4/k/size;c.stroke(area);c.restore();
 }
 c.globalAlpha=1;
}
// `fresh` writes names, incomes and prices anew. Otherwise only the map moves.
function drawGlobe(fresh=false){
 if(!globeShapes)return;
 holdGlobe();paintGlobe();
 if(fresh||globeDrawn!==globe.k||!globeGrouped){
   const groups=globeGroups(),marks=groups.map(writeMark),shown=new Set(marks);
   for(const m of globeMarks)if(m&&!shown.has(m)&&!m.el.hidden){m.el.hidden=true;m.says=''}
   nameGlobe(groups,marks);globeGrouped={groups,marks};globeDrawn=globe.k;
 }
 globeGrouped.groups.forEach(({p},i)=>{globeGrouped.marks[i].el.style.transform='translate('+((p.x-globe.x)*globe.k+width/2).toFixed(2)+'px,'+((p.y-globe.y)*globe.k+midY).toFixed(2)+'px)'});
 if(fresh)globeCard();
 if(globeAgain){globeAgain=false;queueGlobe()}
}
// What it takes to open the city that was tapped.
function globeCard(){
 const el=$('globe-card'),c=cityList[globe.pick];
 el.hidden=!c;if(!c)return;
 const locked=rankIndex()<1;
 const html='<span class="detail"><b>'+c.name+'</b><small>'+(locked?'Opens at '+ranks[1][0]:c.neighbors.length+' districts')+'</small></span>'+(locked?icon('lock-keyhole'):button('switchcity-'+c.id,'Open · '+short(permitFor(c.id)),'cost'));
 if(el.dataset.html!==html){el.innerHTML=html;el.dataset.html=html}
 const key=el.querySelector('button');if(key)key.disabled=!canMove(c.id);
}

// Movement. `globeMove` moves the map by itself, until it returns false.
let globeMove=null,globeQueued=false,globeTimer=0;
function queueGlobe(){
 if(globeQueued)return;
 globeQueued=true;
 requestAnimationFrame(t=>{
   globeQueued=false;
   if(globeMove&&!globeMove(t))globeMove=null;
   if(globe.on||globeLeaving)drawGlobe();
   if(globeMove)queueGlobe();
 });
}
function moveGlobe(step){globeMove=step;queueGlobe()}
// Fly to another view. The spot that both have in common stays in its place.
function flyGlobe(to,time=650){
 const from={x:globe.x,y:globe.y,k:globe.k};let start=0;
 if(stillMap()){Object.assign(globe,to);globeMove=null;drawGlobe();return}
 moveGlobe(t=>{
   start||=t;const u=Math.min(1,(t-start)/time),s=u<.5?4*u**3:1-(2-2*u)**3/2,k=from.k*(to.k/from.k)**s;
   const way=Math.abs(to.k/from.k-1)<.01?s:(1/k-1/from.k)/(1/to.k-1/from.k);
   Object.assign(globe,{k,x:from.x+(to.x-from.x)*way,y:from.y+(to.y-from.y)*way});
   if(u===1){Object.assign(globe,to);for(const m of globeMarks)if(m)m.side=0;globeDrawn=0}
   return u<1;
 });
}
function zoomGlobe(r,x=width/2,y=midY){
 const k=Math.max(globeLeast(),Math.min(globeMost,globe.k*r)),[lon,lat]=globeAt(x,y);
 Object.assign(globe,{k,x:lon-(x-width/2)/k,y:lat-(y-midY)/k,auto:false});
}
let globeGoal=null;
function glideGlobe(r,x,y){
 const to=Math.max(globeLeast(),Math.min(globeMost,(globeGoal&&globeMove===globeGoal.step?globeGoal.to:globe.k)*r));let last=0;
 const step=t=>{
   const left=Math.log(to/globe.k);last||=t-16;
   const near=Math.abs(left)<.002;zoomGlobe(near||stillMap()?Math.exp(left):Math.exp(left*(1-Math.exp((last-t)/70))),x,y);last=t;
   return !near&&!stillMap();
 };
 globeGoal={to,step};moveGlobe(step);
}
// Show the cities of a group apart from each other.
function spreadGlobe(id){
 const group=globeGrouped?.groups.find(g=>g.lead.id===id);if(!group)return;
 const to=globeFrame(group.all);
 globe.auto=false;flyGlobe({...to,k:Math.max(globe.k*1.6,to.k)});
}

// The writing is larger on a wide screen, so measure it again.
const remeasureGlobe=()=>globeMarks.forEach(m=>m.says='');
let globeLeaving=null,globeAsked=0;
async function showGlobe(on){
 const asked=++globeAsked,el=$('globe'),key=$('world-view');
 if(on===globe.on&&!globeLoading)return;
 if(on&&!globeShapes){
   key.setAttribute('aria-busy',true);
   try{await loadGlobe()}catch{if(asked===globeAsked)toast('The world map could not load · Try again')}
   key.setAttribute('aria-busy',false);
   if(!globeShapes||asked!==globeAsked)return;
 }
 if(on===globe.on)return;
 globe.on=on;globe.pick=-1;globeMove=null;
 globeLeaving?.cancel();globeLeaving=null;
 key.setAttribute('aria-pressed',on);$('world').classList.toggle('far',on);clearInterval(globeTimer);
 const fade=(from,to,time)=>el.animate({opacity:[from,to]},{duration:time,easing:'ease-out',fill:'forwards'}),home=globePlace(city());
 if(on){
   el.hidden=false;remeasureGlobe();
   // Rise from the city you are in.
   if(calm())Object.assign(globe,globeFrame());else Object.assign(globe,home,{k:globeMost*.35});
   globe.auto=true;drawGlobe(true);
   if(!calm()){fade(0,1,180);flyGlobe(globeFrame(),800)}
   globeTimer=setInterval(()=>{if(!document.hidden)drawGlobe(true)},2000);
   return;
 }
 const gone=()=>{globeLeaving=null;globeMove=null;el.hidden=true};
 globeCard();drawMap(false,true);
 if(calm()){gone();return}
 globeLeaving=fade(1,0,260);globeLeaving.onfinish=gone;
 flyGlobe({...home,k:Math.min(globeMost,globe.k*2.6)},420);
}
// Buttons that mean something else here. Tells whether it was one of them.
function globeAction(a,id){
 if(a==='globe'){const on=!globe.on;if(sheet.open)sheet.close();showGlobe(on);return true}
 if(!globe.on)return false;
 if(a==='in'||a==='out')glideGlobe(a==='in'?1.6:1/1.6);
 else if(a==='center'){globe.auto=true;flyGlobe(globeFrame())}
 else if(a==='globehome'){showGlobe(false);if(metroOn())lookHome();else recenter()}
 else if(a.startsWith('globezoom-'))spreadGlobe(id);
 // A dot whose name has no room yet comes closer before it takes you anywhere.
 else if(/^(visit|globepick)-/.test(a)&&globeMarks[id]?.el.classList.contains('mute')){globe.auto=false;flyGlobe({...globePlace(cityList[id]),k:Math.min(globeMost,globe.k*2.2)})}
 else if(a.startsWith('globepick-')){globe.pick=id;drawGlobe(true)}
 else if(a.startsWith('visit-')||a==='switchcity-'+globe.pick)
   (a.startsWith('visit-')?visitCity(id):switchCity(id)).then(()=>{if(city().id===id)showGlobe(false)});
 else return false;
 return true;
}
function bindGlobe(){
 const el=$('globe'),pts=new Map();let moved=false,start,trail=[];
 const gesture=()=>{const [[x,y],[x2,y2]=[x,y]]=[...pts.values()];return [(x+x2)/2,(y+y2)/2,Math.hypot(x-x2,y-y2)]};
 el.onpointerdown=e=>{
   if(!pts.size){moved=!!globeMove;globeMove=null;start=[e.clientX,e.clientY]}
   pts.set(e.pointerId,[e.clientX,e.clientY]);trail=[];
   (e.target.closest('button')||el).setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
   if(!pts.has(e.pointerId))return;
   const [a,b,d]=gesture();pts.set(e.pointerId,[e.clientX,e.clientY]);const [x,y,dist]=gesture();
   if(!moved&&pts.size===1&&Math.hypot(start[0]-x,start[1]-y)<(e.pointerType==='mouse'?4:9))return;
   moved=true;globe.auto=false;
   globe.x-=(x-a)/globe.k;globe.y-=(y-b)/globe.k;
   const box=el.getBoundingClientRect();queueGlobe();
   // Lifting one finger of a pinch before the other is no flick.
   if(d&&dist){zoomGlobe(dist/d,x-box.left,y-box.top);return}
   trail.push([e.timeStamp,x,y]);if(trail.length>40)trail.shift();
 };
 const release=e=>{
   if(!pts.delete(e.pointerId)||pts.size||!moved||e.type!=='pointerup'||stillMap())return;
   const way=trail.filter(([t])=>e.timeStamp-t<100),[t,x,y]=way[0]||[],[t2,x2,y2]=way.at(-1)||[];
   if(!(t2-t>8&&e.timeStamp-t2<50))return;
   // Go on for a moment after a flick.
   let vx=(x2-x)/(t2-t),vy=(y2-y)/(t2-t),last=0;const fast=Math.hypot(vx,vy);
   if(fast<.12)return;
   if(fast>topSpeed){vx*=topSpeed/fast;vy*=topSpeed/fast}
   moveGlobe(t=>{last||=t-16;const d=t-last,slow=Math.exp(-d/coastTime);last=t;globe.x-=vx*d/globe.k;globe.y-=vy*d/globe.k;vx*=slow;vy*=slow;return Math.hypot(vx,vy)>.02});
 };
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
 el.oncontextmenu=e=>e.preventDefault();
 // The end of a drag is no tap. A tap beside the cities puts the card away.
 el.onclick=e=>{
   if(moved&&e.detail){e.stopPropagation();return}
   if(!e.target.closest('button,#globe-card')&&globe.pick>=0){globe.pick=-1;drawGlobe(true)}
 };
 el.onwheel=e=>{
   e.preventDefault();
   const box=el.getBoundingClientRect(),way=e.deltaY*(e.deltaMode?33:1)*(e.ctrlKey?.01:.0028);
   glideGlobe(Math.exp(-Math.max(-.34,Math.min(.34,way))),e.clientX-box.left,e.clientY-box.top);
 };
 window.addEventListener('resize',()=>{if(globe.on){remeasureGlobe();if(globe.auto){globeMove=null;Object.assign(globe,globeFrame())}drawGlobe(true)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&globe.on&&!sheet.open&&!document.querySelector('dialog:modal')){showGlobe(false);playSound('close')}});
}
