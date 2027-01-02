// Show cities in the same state on one map, each in its real position. A managed city keeps
// its statistical income. Its cars here follow real streets for show and
// never touch the save.
let metroCities=[],metroFiles,region;
// Each base map covers a tall and a wide rectangle around its zero point.
const cityFrames=[[7500,15500],[11500,9000]]; // half sizes in meters
const metroOn=()=>!!state.display.both&&metroCities.length>0;
// A distant city stays out of the first view until it is open.
const distant=n=>Math.hypot(n.dx,n.dy)>20000;
const inFrame=n=>!!n.branch||!distant(n);
// From far enough to see two distant cities, small streets are only noise.
const farOut=k=>k<.02&&metroCities.some(n=>n.branch&&distant(n))&&metroOn()||sprawls(k);
// So they are with most of a hundred-mile island in view.
const sprawls=k=>k<.011&&city().west>50000;
// Its name then sits in the middle of your districts, and zooming in brings it home.
function sprawlName(k){
 const ease=Math.max(0,Math.min(1,k/.0055-1)),home=districts[0],at=key=>state.zones.reduce((sum,i)=>sum+districts[i][key],0)/state.zones.length;
 return ['x','y'].map(key=>at(key)+(home[key]-at(key))*ease);
}
function cityOffset(c){
 const [lat,lon]=city().origin;
 return [(c.origin[1]-lon)*(c.degree||85650),(lat-c.origin[0])*111100];
}
// Many frames can reach the city edge before the regional map is ready.
let regionLoading,regionAsked;
function loadRegion(){
 const name=stateMap()?.[0];
 if(!name||region)return;
 regionAsked=name;
 const loading=regionLoading??=readMap(name).then(data=>{
   if(loading!==regionLoading)return; // in another state by now
   region=mapLayers(data);lampSources.set(region,{data});
   if(painted)drawMap(false,true);
 }).catch(()=>{}).finally(()=>{if(loading===regionLoading)regionLoading=null});
 return loading;
}
// Each state has its own.
function leaveRegion(){if(regionAsked!==stateMap()?.[0])region=regionLoading=regionAsked=null}
function loadMetro(){
 loadRegion();
 metroFiles??=Promise.all(neighboringCities().map(async c=>metroCity(c,await loadWorld(c))));
 return metroFiles;
}
function placeMetro(cities){
 metroCities=cities;metroFiles??=Promise.resolve(cities);
 $('districts').append(...cities.map(n=>n.el));
}
// The part of another city that needs only its map.
function cityGround(c,{layers,districts:zones}){
 const branch=state.others?.[c.id],[dx,dy]=cityOffset(c),open=branch?branch.zones:zones.map((_,i)=>i);
 const shapes=open.flatMap(i=>zones[i].shape),xs=shapes.map(p=>p[0]),ys=shapes.map(p=>p[1]);
 return {city:c,branch,dx,dy,open,districts:zones,key:c.id+':'+open,layers,area:traceArea(zones,open),
  box:[Math.min(...xs)+dx,Math.min(...ys)+dy,Math.max(...xs)+dx,Math.max(...ys)+dy]};
}
// The name of an open city goes there, and of a closed one to the company page.
// The shared map adds what a city earns.
function cityMarker(c,branch,detail){
 const el=document.createElement('button');
 el.className='marker city-marker'+(branch?' open':'');el.dataset.action=branch?'visit-'+c.id:'company';el.hidden=true;
 el.innerHTML=(branch?'':'<i>'+icon('lock-keyhole')+'</i>')+'<span class="place">'+c.name+(detail?'<small>'+detail+'</small>':'')+'</span>';
 el.setAttribute('aria-label',(branch?'Go to ':'Open ')+c.name+(detail?', '+detail:''));
 return el;
}
const metroDetail=(c,b)=>b.cars+(b.cars===1?' car':' cars')+' · '+perMin(cityKeeps(b,c));
function metroCity(c,world){
 const {stops:points}=world,ground=cityGround(c,world),{branch,open}=ground;
 const detail=branch?metroDetail(c,branch):money(permitFor(c.id));
 const n={...ground,el:cityMarker(c,branch,detail),stops:points,cars:[]};
 if(branch){
   const starts=points.flatMap((s,i)=>open.includes(s.zone)&&metroExits(n,i).length?[i]:[]);
   for(let i=0;i<Math.min(branch.cars,60)&&starts.length;i++){
     const car={model:savedModel(branch.trips?.[i]),seed:i,clock:state.clock,to:starts[i*37%starts.length]};
     nextMetroLeg(n,car);car.at=car.route.len*(i*.618%1);n.cars.push(car);
   }
 }
 return n;
}
const metroExits=(n,from)=>n.stops[from].links.filter(([to])=>n.open.includes(n.stops[to].zone));
function nextMetroLeg(n,car){
 car.from=car.to;
 const exits=metroExits(n,car.from);
 if(!exits.length){car.route=makeRoute([n.stops[car.from].point]);return}
 car.seed=(car.seed*31+17)%9973;
 const [to,,via]=exits[car.seed%exits.length];
 car.to=to;car.route=makeRoute([n.stops[car.from].point,...via,n.stops[to].point]);car.at=0;
}
const metroPosition=car=>position(car.route,car.route.len?Math.min(1,car.at/car.route.len):0);
function moveMetro(n){
 for(const car of n.cars){
   // A long absence moves each car by a few streets at most.
   car.at+=Math.max(0,Math.min(20,state.clock-car.clock))*130;car.clock=state.clock;
   for(let hops=0;car.at>car.route.len&&hops<20;hops++){
     const rest=car.at-car.route.len;
     nextMetroLeg(n,car);car.at=car.route.len?rest:0;
   }
 }
}
// Bases overlap where the cities meet. Draw each only past the earlier ones.
function drawMetro(cities,c,k,line,fill,detail,[l,t,r,b]){
 // A little overlap, or the ground shows between two maps of the sea.
 const frames=[[0,0,city()]],seam=1.5/k;
 const paint=(dx,dy,set)=>{
   c.save();
   for(const [x,y,{north,east,south,west}] of frames)for(const [i,[w,h]] of cityFrames.entries()){
     const rest=new Path2D(),left=(i&&west||w)-seam,top=(i&&north||h)-seam;
     rest.rect(-1e6,-1e6,2e6,2e6);rest.rect(x-left,y-top,left+(i&&east||w)-seam,top+(i&&south||h)-seam);c.clip(rest,'evenodd');
   }
   c.translate(dx,dy);
   drawStreetLayers(k,line,fill,[l-dx,t-dy,r-dx,b-dy],set);
   c.restore();
 };
 for(const n of cities){paint(n.dx,n.dy,n.layers);frames.push([n.dx,n.dy,n.city])}
 // Main roads and parks fill the ground between them, on the grid of one city.
 if(region)paint(...cityOffset(cityList[stateMap()[1]]),region);
 for(const n of cities){
   c.save();c.translate(n.dx,n.dy);
   fill(n.area,n.branch?mapTone.edge+'26':'rgba(255,249,233,.05)');
   const bold=n.branch&&mapTone.ground,wide=bold?Math.max(2,3*detail):2*detail;
   if(bold)line(n.area,mapTone.halo+'e0',wide+2.2);
   c.setLineDash([8*detail/k,6*detail/k]);
   line(n.area,n.branch?mapTone.edge:mapTone.label+'a0',wide);
   c.restore();
 }
}
// A name's place is chosen while the map is at rest, then moves with the ground.
// Zooming in brings it to the city's first district.
let nameRest={key:'',k:1,at:new Map()};
// Half the width of the name of the city you are in.
const homeWidth=()=>Math.max(33,Math.min(54,width*.032),cityName().length*5.6);
const nameEase=k=>Math.max(0,Math.min(1,k/nameRest.k-1));
// A closed city out of sight keeps its name on its own ground, not at the edge.
const settled=(n,x,y)=>!!n.branch||x>0&&x<width&&y>0&&y<midY+available*.5;
// Finds a free place for the name of every city, on it or close by. The names
// also lie like the cities do. Returns whether each has a good one.
function settleNames(list,half,middleOf){
 // Keep clear of the stations, the map buttons, the dashboard and the city you are in.
 const map=$('map').getBoundingClientRect(),[hx,hy]=screen(districts[0].x,districts[0].y);
 const busy=state.zones.filter(hubShown).map(z=>{const [x,y]=screen(...stops[chargers[z]].point);return [x-13,y-13,x+13,y+13]});
 const own=Math.max(42,homeWidth()+9),ox=Math.max(own,Math.min(width-own,hx));
 busy.push([ox-own,hy-14,ox+own,hy+14],[0,midY+available*.5-12,width,height+99]);
 for(const e of [$('metro').parentElement,$('paused'),$('operations-key')]){const r=e.getBoundingClientRect();if(r.width)busy.push([r.left-map.left,r.top-map.top,r.right-map.left,r.bottom-map.top])}
 const home=[districts[0].x,districts[0].y],seat=[ox,hy],wrong=1e5,astray=600;
 // Side by side from west to east, one above the other from north to south,
 // where that is how the cities lie.
 const swapped=([ax,ay],[x,y],[bx,by],[px,py],h)=>Math.abs(y-py)<h?Math.abs(bx-ax)>Math.abs(by-ay)*.4&&(bx<ax?x<px:x>px):Math.abs(by-ay)>Math.abs(bx-ax)*.4&&(by<ay?y<py:y>py);
 const covers=([x,y,w,h],l,t,r,b)=>{const u=Math.min(x+w,r)-Math.max(x-w,l),v=Math.min(y+h,b)-Math.max(y-h,t);return u>0&&v>0?7*wrong+20*u*v:0};
 const names=list.map(n=>{
   const [x1,y1]=screen(n.box[0],n.box[1]),[x2,y2]=screen(n.box[2],n.box[3]),mid=middleOf(n),[cx,cy]=screen(...mid),[w,h]=half(n),land=n.open.map(i=>screen(n.districts[i].x+n.dx,n.districts[i].y+n.dy)),z=n.districts[0],[px,py]=screen(z.x+n.dx,z.y+n.dy),at=[],near=settled(n,cx,cy);
   const add=(x,y)=>{
     if(near&&(x-w<4||x+w>width-4||y-h<=50))return;
     // On its own land, and best of all at its first district.
     let cost=at.length?.5*Math.hypot(x-px,y-py)+2:0;
     for(const part of [x-w*.6,x,x+w*.6]){let off=1e9;for(const [u,v] of land)off=Math.min(off,(part-u)**2+(y-v)**2);cost+=6*Math.max(0,Math.sqrt(off)-4)}
     // The cities you run come first.
     if(n.branch)cost*=4;
     cost+=swapped(mid,[x,y],home,seat,h+14)?wrong:0;
     if(near)for(const r of busy)cost+=covers([x,y,w,h],...r);
     at.push([x,y,w,h,cost]);
   };
   add(px,py);add(cx,cy);
   for(const [x,y] of land)add(x,y);
   const inside=x=>near&&x>-w&&x<width+w?Math.max(w+4,Math.min(width-w-4,x)):x;
   for(const x of [x1-w-8,x2+w+8,x1-w-36,x2+w+36,cx-w-6,cx+w+6,cx,x1,x2])for(let d=0;d<=132;d+=11)for(const y of d?[cy-d,cy+d]:[cy])add(inside(x),y);
   for(const x of [cx,x1,x2,x1-w,x2+w])for(const d of [4,16,28,52])for(const y of [y1-h-d,y2+h+d])add(inside(x),y);
   at.sort((a,b)=>a[4]-b[4]);return {n,mid,at};
 }).filter(o=>o.at.length);
 const cost=(o,p,limit)=>{
   let sum=p[4];
   for(const q of names)if(q!==o&&q.on){const [x,y,w,h]=q.on;sum+=covers(p,x-w-2,y-h,x+w+2,y+h)+(swapped(o.mid,p,q.mid,q.on,p[3]+h)?wrong:0);if(sum>=limit)break}
   return sum;
 };
 const pick=o=>{
   let to=o.on,low=to?cost(o,to,Infinity):Infinity;
   for(const p of o.at){if(p[4]>=low)break;const c=cost(o,p,low);if(c<low-.01){low=c;to=p}}
   return to;
 },both=(o,q)=>cost(o,o.on,Infinity)+cost(q,q.on,Infinity);
 // Try them in a few orders, let each move to a better place while there is
 // one, and keep the order that ends best.
 let least=Infinity,best=[];
 const away=o=>Math.hypot(o.mid[0]-home[0],o.mid[1]-home[1]),first=[o=>o.mid[0],o=>-o.mid[0],o=>o.mid[1],o=>-o.mid[1],away,o=>-away(o)];
 // The six plain orders nearly always do. Mixed ones follow while names are off their cities.
 for(let i=0;i<6||least>=astray*3&&i<14;i++){
   const by=first[i]||(o=>(names.indexOf(o)+1)*(i*7+3)%31);
   const order=[...names].sort((a,b)=>by(a)-by(b));for(const o of names)o.on=null;
   for(let round=0,moved=true;moved&&round<9;round++){
     moved=false;
     for(const o of order){const to=pick(o);if(to!==o.on){o.on=to;moved=true}}
     // A name can keep another off its city. Lift one, move the other, then put it back.
     if(!moved)for(const o of order)if(cost(o,o.on,Infinity)>=astray)for(const q of order)if(q!==o){
       const was=[o.on,q.on],before=both(o,q);q.on=null;o.on=pick(o);q.on=pick(q);
       if(both(o,q)<before-.01){moved=true;break}
       [o.on,q.on]=was;
     }
   }
   // Every pair counts from both sides, which is the same for all orders.
   const sum=names.reduce((sum,o)=>sum+cost(o,o.on,Infinity),0);
   if(sum<least){least=sum;best=names.map(o=>o.on)}
 }
 names.forEach((o,i)=>{const [cx,cy]=screen(...o.mid);nameRest.at.set(o.n.city.id,[best[i][0]-cx,best[i][1]-cy])});
 return least<wrong;
}
// Returns the boxes so district names keep clear of city names.
function placeMetroLabels(){
 const boxes=[],list=groundBeyond(),shared=metroOn(),half=n=>[n.el.offsetWidth/2||60,n.el.offsetHeight/2||20];
 const east=n=>(n.box[0]+n.box[2])/2,middleOf=n=>[east(n),(n.box[1]+n.box[3])/2];
 for(const n of list)n.el.hidden=false;
 // Far out, or where the prices do not fit, only the bare names show.
 const brief=on=>$('districts').classList.toggle('brief',on),far=shared&&view.k<.005;
 const key=[city().id,shared,view.x,view.y,view.k,width,height,$('paused').hidden,$('operations-key').hidden,...list.map(n=>n.city.id+':'+n.open)].join();
 if(view.auto&&key!==nameRest.key){
   nameRest={key,k:view.k,at:new Map(),brief:far};brief(far);
   if(shared&&!settleNames(list,half,middleOf)&&!far){nameRest.brief=true;brief(true);settleNames(list,half,middleOf)}
 }else brief(far||shared&&nameRest.brief&&view.k<nameRest.k*1.5);
 // Measure together before moving any label, so one layout is enough.
 const sizes=list.map(half);
 for(const [i,n] of list.entries()){
   const z=n.districts[0],[w,h]=sizes[i],[hx,hy]=screen(z.x+n.dx,z.y+n.dy),[cx,cy]=screen(...middleOf(n)),off=nameRest.at.get(n.city.id),e=nameEase(view.k),far=Math.max(1,view.k/nameRest.k);
   // It keeps its distance to the city, however the map moves.
   const [rx,ry]=off?[cx+off[0]*far,cy+off[1]*far]:[hx,hy],x=rx+(hx-rx)*e,y=ry+(hy-ry)*e;
   n.el.hidden=noLabels()&&!shared||x<-w||x>width+w||y<-h||y>height+h||shared&&!n.branch&&(x<w||x>width-w||y-h<50);
   if(n.el.hidden)continue;
   putPin(n.el,x,y);boxes.push([x,y,w,h]);
 }
 return boxes;
}
function metroTraffic(k){
 const limit=fleetLimit(k),nearby=[];
 for(const n of metroCities){
   moveMetro(n);
   const seen=[];
   for(const car of n.cars){
     if(seen.length>=limit)break;
     const [mx,my,angle]=metroPosition(car),[x,y]=screen(mx+n.dx,my+n.dy);
     if(x>0&&y>0&&x<width&&y<height)seen.push([car,x,y,angle]);
   }
   if(seen.length)nearby.push({n,seen});
 }
 return nearby;
}
// Take one car per visible city each round, starting with the active city.
// Its selected car is first. Only trim the lists drawn in this frame.
function shareCarLimit(chosen,nearby,limit){
 const groups=[chosen,...nearby.map(g=>g.seen)];
 let room=limit;
 for(let i=0;;i++){
   const before=room;
   for(const cars of groups)if(i<cars.length){
     if(room>0)room--;else cars.length=i;
   }
   if(room===before)return;
 }
}
function drawMetroCars(c,size,detail,nearby){
 for(const {n,seen} of nearby){
   if(state.display.routes==='All visible')for(const [car,x,y] of seen){
     c.beginPath();c.moveTo(x,y);
     car.route.steps.forEach((s,i)=>{if(s.end>car.at)c.lineTo(...screen(car.route.points[i+1][0]+n.dx,car.route.points[i+1][1]+n.dy))});
     c.globalAlpha=Math.min(1,18/seen.length+.1);
     c.strokeStyle=mapTone.halo;c.lineWidth=5*detail;c.stroke();
     c.strokeStyle=mapTone.go;c.lineWidth=2.7*detail;c.stroke();
   }
   c.globalAlpha=1;
   for(const [car,x,y,angle] of seen){
     c.save();c.translate(x,y);c.rotate(angle);
     c.drawImage(carSprite(car.model,size,n.city.id),-size,-size,size*2,size*2);c.restore();
   }
 }
}
function metroButton(busy=false){
 const nearby=neighboringCities();
 $('metro').hidden=!nearby.length;
 const on=!!state.display.both&&!!nearby.length;
 $('metro').setAttribute('aria-pressed',on);$('metro').setAttribute('aria-busy',busy);
 $('metro').setAttribute('aria-label','Show cities in '+city().stateCode+' on one map');
}
async function showMetro(on){
 if(!neighboringCities().length)return;
 state.display.both=on;metroButton(on);
 // Ignore late results after a city change or cancellation. Keep finished maps.
 if(!on&&!metroCities.length)metroFiles=null;
 const files=on?loadMetro():null;
 if(on)try{
   const cities=await files;
   if(files!==metroFiles)return;
   placeMetro(cities);
 }catch{
   if(files!==metroFiles)return;
   metroFiles=null;metroCities=[];state.display.both=false;
   toast('The other city could not load · Try again');
 }
 metroButton();recenter();
}
