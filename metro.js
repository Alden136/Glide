// Show every city on one map, each in its real position. A managed city keeps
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
 if(!region)fetch('assets/region.json').then(r=>r.ok?r.json():Promise.reject(Error('region'))).then(data=>{region=mapLayers(data);repaintMap()}).catch(()=>{});
}
function loadMetro(){
 loadRegion();
 metroFiles??=Promise.all(cityList.filter(c=>c!==city()).map(async c=>metroCity(c,await loadWorld(c))));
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
 return {city:c,branch,dx,dy,open,key:c.id+':'+open,layers,area:traceArea(zones,open),
  box:[Math.min(...xs)+dx,Math.min(...ys)+dy,Math.max(...xs)+dx,Math.max(...ys)+dy]};
}
function metroCity(c,world){
 const {districts:zones,stops:points}=world,ground=cityGround(c,world),{branch,open}=ground;
 const el=document.createElement('button');
 el.className='marker city-marker'+(branch?' open':'');el.dataset.action='company';el.hidden=true;
 const detail=branch?branch.cars+(branch.cars===1?' car':' cars')+' · '+(branch.dividend>=0?'+':'')+short(branch.dividend)+'/min':money(c.permit||0);
 el.innerHTML=(branch?'':'<i>'+icon('lock-keyhole')+'</i>')+'<span class="place">'+c.name+'<small>'+detail+'</small></span>';
 el.setAttribute('aria-label',(branch?'Manage ':'Open ')+c.name+', '+detail);
 const n={...ground,el,districts:zones,stops:points,cars:[]};
 if(branch){
   const starts=points.flatMap((s,i)=>open.includes(s.zone)&&metroExits(n,i).length?[i]:[]);
   for(let i=0;i<Math.min(branch.cars,60)&&starts.length;i++){
     const car={model:branch.trips?.[i]?.model||0,seed:i,clock:state.clock,to:starts[i*37%starts.length]};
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
function drawMetro(cities,c,k,line,fill,detail){
 const frames=[[0,0,city()]];
 const paint=(dx,dy,set)=>{
   c.save();
   for(const [x,y,{north,east,south}] of frames)for(const [i,[w,h]] of cityFrames.entries()){
     const rest=new Path2D();
     rest.rect(-1e6,-1e6,2e6,2e6);rest.rect(x-w,y-(i&&north||h),w+(i&&east||w),(i&&north||h)+(i&&south||h));c.clip(rest,'evenodd');
   }
   c.translate(dx,dy);
   drawStreetLayers(k,line,fill,set);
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
// Returns the label's box so district names keep clear of it.
function placeMetroLabels(){
 const boxes=[];
 if(!metroOn()){for(const n of metroCities)n.el.hidden=true;return boxes}
 // A label must not cover a charging station next door or the map buttons.
 const map=$('map').getBoundingClientRect(),nav=$('metro').parentElement.getBoundingClientRect();
 const busy=state.zones.filter(hubShown).map(z=>{const [x,y]=screen(...stops[chargers[z]].point);return [x-13,y-13,x+13,y+13]});
 for(const r of [nav,$('paused').getBoundingClientRect()])if(r.width)busy.push([r.left-map.left,r.top-map.top,r.right-map.left,r.bottom-map.top]);
 for(const n of metroCities){
   const [l,t,r,b]=n.box;
   n.el.hidden=false;
   const w=n.el.offsetWidth/2||60,h=n.el.offsetHeight/2||20;
   const [x1,y1]=screen(l,t),[x2,y2]=screen(r,b),mid=(x1+x2)/2;
   const free=([x,y])=>x-w>=4&&x+w<=width-4&&!busy.some(([a,c,d,e])=>x-w<d&&x+w>a&&y-h<e&&y+h>c);
   // Sit around an open city, so its cars stay visible.
   const spots=n.branch?[[x2-w,y1-24],[x2-w,y1-36],[x2+w+8,(y1+y2)/2],[mid,y2+24],[x2-w,y2+24],[mid,y2+36],[mid,y1-60]]:[[mid,(y1+y2)/2],[mid,y2+h+4],[mid,y1-h-4]];
   const [x,y]=spots.find(free)||spots[0];
   n.el.hidden=x<-w||x>width+w||y<0||y>height;
   if(n.el.hidden)continue;
   const left=Math.max(w+4,Math.min(width-w-4,x));
   n.el.style.left=left+'px';n.el.style.top=y+'px';boxes.push([left,y,w]);busy.push([left-w,y-h,left+w,y+h]);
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
     c.drawImage(carSprite(car.model,size),-size,-size,size*2,size*2);c.restore();
   }
 }
}
function metroButton(busy=false){
 const on=!!state.display.both,names=cityList.map(c=>c.name);
 $('metro').setAttribute('aria-pressed',on);$('metro').setAttribute('aria-busy',busy);
 $('metro').setAttribute('aria-label','Show '+(names.length>2?'every city':names.join(' and '))+' on one map');
}
async function showMetro(on){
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
