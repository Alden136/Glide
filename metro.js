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
const farOut=k=>k<.02&&metroCities.some(n=>n.branch&&distant(n))&&metroOn();
function cityOffset(c){
 const [lat,lon]=city().origin;
 return [(c.origin[1]-lon)*85650,(lat-c.origin[0])*111100];
}
function loadRegion(){
 if(!region)readMap('region').then(data=>{region=mapLayers(data);lampSources.set(region,{data});repaintMap()}).catch(()=>{});
}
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
 const detail=branch?metroDetail(c,branch):money(c.permit||0);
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
 const frames=[[0,0,city()]];
 const paint=(dx,dy,set)=>{
   c.save();
   for(const [x,y,{north,east,south}] of frames)for(const [i,[w,h]] of cityFrames.entries()){
     const rest=new Path2D();
     rest.rect(-1e6,-1e6,2e6,2e6);rest.rect(x-w,y-(i&&north||h),w+(i&&east||w),(i&&north||h)+(i&&south||h));c.clip(rest,'evenodd');
   }
   c.translate(dx,dy);
   drawStreetLayers(k,line,fill,[l-dx,t-dy,r-dx,b-dy],set);
   c.restore();
 };
 for(const n of cities){paint(n.dx,n.dy,n.layers);frames.push([n.dx,n.dy,n.city])}
 // Main roads and parks fill the ground between them, on Denver's grid.
 if(region)paint(...cityOffset(cityList[0]),region);
 for(const n of cities){
   c.save();c.translate(n.dx,n.dy);
   fill(n.area,n.branch?'rgba(255,200,20,.07)':'rgba(255,249,233,.05)');
   c.setLineDash([8*detail/k,6*detail/k]);
   line(n.area,n.branch?'#ffc814':'#8b979b',2*detail);
   c.restore();
 }
}
// A name's place is chosen while the map is at rest, then moves with the ground.
// Zooming in brings it to the city's first district.
let nameRest={key:'',k:1,at:new Map()};
// Half the width of the name of the city you are in.
const homeWidth=()=>Math.max(33,Math.min(54,width*.032),cityName().length*5.6);
const nameEase=k=>Math.max(0,Math.min(1,k/nameRest.k-1));
// Returns the boxes so district names keep clear of city names.
function placeMetroLabels(){
 const boxes=[],list=groundBeyond(),shared=metroOn(),half=n=>[n.el.offsetWidth/2||60,n.el.offsetHeight/2||20];
 // A name sits on its city, anywhere inside its outline's box, or beside it, first on the side where it lies among the others.
 const east=n=>(n.box[0]+n.box[2])/2,middle=list.reduce((sum,n)=>sum+east(n),districts[0].x)/(list.length+1);
 const spots=n=>{
   const [l,t,r,b]=n.box,[x1,y1]=screen(l,t),[x2,y2]=screen(r,b),x=(x1+x2)/2,cy=(y1+y2)/2,z=n.districts[0],[w,h]=half(n);
   const inside=[[.5,.3],[.5,.7],[.3,.5],[.7,.5],[.3,.3],[.7,.3],[.3,.7],[.7,.7]];
   const near=x=>Math.abs(x-width/2)<width/2+w?Math.max(w+4,Math.min(width-w-4,x)):x;
   const beside=(d,y)=>{const pair=[[near(x2+w+d),y],[near(x1-w-d),y]];return east(n)<middle?pair.reverse():pair};
   return [screen(z.x+n.dx,z.y+n.dy),...(shared?[[x,cy],...inside.map(([u,v])=>[near(x1+(x2-x1)*u),y1+(y2-y1)*v]),...[8,36,64].flatMap(d=>beside(d,cy)),[near(x),y1-h-4],[x2-w,y1-h-4],[x2-w,y1-h-16],[near(x),y2+h+4],[x2-w,y2+h+4],...[y2+h,y1-h].flatMap(y=>beside(8,y)),[x,y2+h+16],[x,y1-h-40],
    // Many cities close together: step up and down on every side.
    ...[24,48,72,96].flatMap(s=>[cy+s,cy-s].flatMap(y=>beside(8,y))),...[28,52,76].flatMap(s=>[[near(x),y1-h-s],[near(x),y2+h+s]])]:[])];
 };
 for(const n of list)n.el.hidden=false;
 // Far out, only the bare names fit near their cities.
 $('districts').classList.toggle('brief',shared&&view.k<.005);
 const key=[city().id,shared,view.x,view.y,view.k,width,height,...list.map(n=>n.city.id+':'+n.open)].join();
 if(view.auto&&key!==nameRest.key){
   nameRest={key,k:view.k,at:new Map()};
   // Keep clear of the stations, the map buttons, the dashboard and the city you are in.
   const map=$('map').getBoundingClientRect(),[hx,hy]=screen(districts[0].x,districts[0].y);
   const busy=state.zones.filter(hubShown).map(z=>{const [x,y]=screen(...stops[chargers[z]].point);return [x-13,y-13,x+13,y+13]});
   const own=Math.max(42,homeWidth()+9),ox=Math.max(own,Math.min(width-own,hx));
   busy.push([ox-own,hy-14,ox+own,hy+14],[0,midY+available*.5-12,width,height+99]);
   for(const e of [$('metro').parentElement,$('paused')]){const r=e.getBoundingClientRect();if(r.width)busy.push([r.left-map.left,r.top-map.top,r.right-map.left,r.bottom-map.top])}
   // Names read like the cities: side by side from west to east, one above the
   // other from north to south where that is how the cities lie.
   const middleOf=n=>[east(n),(n.box[1]+n.box[3])/2],home=[districts[0].x,districts[0].y],seat=[ox,hy];
   const swapped=([ax,ay],[x,y],[bx,by],[px,py],h)=>Math.abs(y-py)<Math.max(40,h*2.2)?(bx<ax?x<px:x>px):Math.abs(by-ay)>Math.abs(bx-ax)*.4&&(by<ay?y<py:y>py);
   const order=[...list].sort((a,b)=>east(a)-east(b)).map(n=>({n,all:spots(n),half:half(n),mid:middleOf(n)}));
   const cost=(o,[x,y])=>{
     const [w,h]=o.half;if(x-w<4||x+w>width-4||y-h<=50)return Infinity;
     // To cover something is worse than to be out of order.
     const covers=([l,t,r,b])=>4*Math.max(0,Math.min(x+w,r)-Math.max(x-w,l))*Math.max(0,Math.min(y+h,b)-Math.max(y-h,t));
     let sum=busy.reduce((sum,r)=>sum+covers(r),0)+(swapped(o.mid,[x,y],home,seat,h)?w*h/2:0);
     for(const q of order)if(q!==o&&q.at)sum+=covers([q.at[0]-q.half[0],q.at[1]-q.half[1],q.at[0]+q.half[0],q.at[1]+q.half[1]])+(swapped(o.mid,[x,y],q.mid,q.at,h)?w*h/2:0);
     return sum;
   };
   // The first free spot, or the one that covers least. A name without one
   // may find it once the others have moved.
   for(let round=0,left=1;round<6&&left;round++){left=0;for(const o of order){
     if(o.at&&!cost(o,o.at))continue;
     let i=0,least=Infinity;
     for(const [j,p] of o.all.entries()){const c=cost(o,p);if(c<least){i=j;least=c}if(!c)break}
     o.at=o.all[i];nameRest.at.set(o.n.city.id,i);if(least)left++;
   }}
 }
 for(const n of list){
   const all=spots(n),[w,h]=half(n),[hx,hy]=all[0],[rx,ry]=all[nameRest.at.get(n.city.id)]||all[0],e=nameEase(view.k);
   const x=rx+(hx-rx)*e,y=ry+(hy-ry)*e;
   n.el.hidden=noLabels()&&!shared||x<-w||x>width+w||y<-h||y>height+h;
   if(n.el.hidden)continue;
   n.el.style.left=x+'px';n.el.style.top=y+'px';boxes.push([x,y,w,h]);
 }
 return boxes;
}
function drawMetroCars(c,k,size,detail){
 if(!metroOn())return;
 const limit=fleetLimit(k);
 for(const n of metroCities){
   moveMetro(n);
   const seen=[];
   for(const car of n.cars){
     if(seen.length>=limit)break;
     const [mx,my,angle]=metroPosition(car),[x,y]=screen(mx+n.dx,my+n.dy);
     if(x>0&&y>0&&x<width&&y<height)seen.push([car,x,y,angle]);
   }
   if(state.display.routes==='All visible')for(const [car,x,y] of seen){
     c.beginPath();c.moveTo(x,y);
     car.route.steps.forEach((s,i)=>{if(s.end>car.at)c.lineTo(...screen(car.route.points[i+1][0]+n.dx,car.route.points[i+1][1]+n.dy))});
     c.globalAlpha=Math.min(1,18/seen.length+.1);
     c.strokeStyle='#0b1012';c.lineWidth=5*detail;c.stroke();
     c.strokeStyle='#1dffb1';c.lineWidth=2.7*detail;c.stroke();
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
 // Moving to another city starts this over, so drop a late answer.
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
