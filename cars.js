// Car art. Every model is folded from flat panels, drawn from the side for the
// showroom and lists, and from above for the map. Loaded first: it only builds text.

// One color per car model: main, light and dark. Muted on purpose: no neon.
const paints=[['#e0b44a','#f3dfa8','#a37c22'],['#3f8f84','#a3cfc7','#275f57'],['#6a93c4','#bcd0e8','#416592'],['#d9d3bf','#f6f1de','#9d9883'],['#cb6f45','#ecbb9f','#8c4425'],['#9c3a56','#d79bab','#672238']];
// Side views face right and stand on y=130. body and glass are outlines, belt
// is the lower edge of the windows, fold and crease are the bends in the flank.
// doors are the back, middle and front edges of the two sliding doors, and lamps
// and tail the square lights. Seats have a place, a size and the way they face.
const bodies=[
 {// Compact: a short pod, the same at both ends
  body:'M100 118L92 92L98 66L122 34L150 25H250L278 34L302 66L308 92L300 118Z',glass:'M107 70L129 41L153 34H247L271 41L293 70Z',
  fold:'M92 92L98 74H302L308 92',crease:'M94 104L150 94L250 94L306 104',doors:[160,200,240],belt:71,top:25,ends:[92,308],wheels:[134,266],r:23,
  lamps:[[297,76],[299,84],[300,92]],tail:[[97,76],[95,84],[94,92]],seats:[[160,1.1,1],[240,1.1,-1]],sign:200,pods:[27.5,27.5]},
 {// Standard: a longer pod with a sloping nose
  body:'M56 118L48 92L56 68L92 40L138 30H228L282 44L332 72L350 82L352 94L346 118Z',glass:'M71 70L98 48L140 39H226L276 51L314 72Z',
  fold:'M48 92L54 74L330 75L350 82L352 94',crease:'M52 104L130 93L280 96L350 104',doors:[142,196,250],belt:72,top:30,ends:[48,352],wheels:[96,302],r:24,
  lamps:[[336,82],[342,90],[342,98]],tail:[[54,76],[51,84],[50,92]],seats:[[118,.95,1],[172,1.05,1],[238,1.05,-1]],sign:184,pods:[31,31]},
 {// Long Range: long and low, pointed at both ends
  body:'M22 118L14 88L24 68L84 48L168 38L250 42L326 62L374 78L386 94L380 118Z',glass:'M44 70L90 55L168 46L248 50L312 67L304 73H50Z',
  fold:'M14 88L22 73L320 75L374 80L386 94',crease:'M20 104L120 92L290 97L384 104',doors:[130,198,266],belt:72,top:38,ends:[14,386],wheels:[80,320],r:24,
  lamps:[[356,80],[364,84],[372,88],[374,96]],tail:[[22,74],[19,82],[18,90]],seats:[[106,.85,1],[164,.9,1],[250,.85,-1]],sign:180,pods:[43,41]},
 {// Luxury: tall and stately, with dark flanks
  body:'M30 118L22 84L32 62L70 36L112 26H246L292 36L340 62L368 67L378 84L374 118Z',glass:'M50 63L78 43L114 35H244L286 44L318 63L310 67H56Z',
  fold:'M22 84L30 68H340L368 69L378 84',crease:'M26 104L130 92L290 95L376 102',doors:[126,192,258],belt:66,top:26,ends:[22,378],wheels:[84,320],r:25,
  lamps:[[358,72],[366,76],[358,80],[366,84],[358,88],[366,92]],tail:[[29,72],[27,80],[28,88],[29,96]],seats:[[100,1.05,1],[158,1.1,1],[234,1.1,-1]],sign:180,pods:[27,27],flank:'#23292b',chrome:true},
 {// RoboVan: a tall box with corners cut off
  body:'M42 118L36 84L40 46L62 22L90 16H310L338 22L360 46L364 84L358 118Z',glass:'M48 72L50 50L68 31L92 26H308L332 31L350 50L352 72Z',
  fold:'M36 84L37 76H363L364 84',crease:'M40 104L120 94L280 94L360 104',doors:[134,200,266],belt:73,top:16,ends:[36,364],wheels:[92,308],r:24,
  lamps:[[354,78],[354,86],[353,94]],tail:[[40,78],[40,86],[41,94]],seats:[[82,1.2,1],[136,1.2,1],[200,1.2,1],[262,1.2,1],[318,1.2,-1]],sign:200,pods:[17,17]},
 {// Next-Gen: one low wedge
  body:'M20 118L12 86L26 68L150 42L212 40L318 64L386 88L388 98L382 118Z',glass:'M58 69L152 50L210 48L300 68L290 73H66Z',
  fold:'M12 86L22 73L318 74L386 90L388 98',crease:'M18 104L130 91L290 97L386 105',doors:[136,196,256],belt:72,top:40,ends:[12,388],wheels:[82,318],r:24,
  lamps:[[346,79],[354,82],[362,85],[370,88],[378,91]],tail:[[24,72],[31,70],[38,68],[45,66],[52,64]],seats:[[140,.72,1],[228,.76,-1]],sign:186,pods:[42.5,44]}
];
const hexagon=r=>'M'+[0,1,2,3,4,5].map(i=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)].map(v=>v.toFixed(2))).join('L')+'Z';
// Six flat blades, with a ring of light around them.
function carWheel(b,t,x,main){
 const R=b.r,r=R-7.4;
 return '<g transform="translate('+x+' '+(130-R)+')"><circle r="'+R+'" fill="#14181a"/><circle r="'+(R-1.2)+'" fill="none" stroke="#3a4448" stroke-width=".8"/><circle r="'+(R-4)+'" fill="#0c1012"/>'+
 [0,1,2,3,4,5].map(i=>'<g transform="rotate('+60*i+')"><path d="M-7.4 -'+r+'H7.4L4 -7.4H-4Z" fill="url(#rim'+t+')"/><path d="M7.4 -'+r+'L4 -7.4" stroke="#0c1012" stroke-width=".8"/></g>').join('')+
 '<circle r="'+(R-3.8)+'" fill="none" stroke="#dbe6e2" stroke-width="1.5"/><path d="'+hexagon(6)+'" fill="'+main+'"/><path d="M-'+(R-1)+' -5A'+R+' '+R+' 0 0 1 -5 -'+(R-1)+'" fill="none" stroke="#fff" stroke-width="1.1" opacity=".28" stroke-linecap="round"/></g>';
}
function sideCar(t,skin=carPaint(t)){
 const b=bodies[t],[main,light,dark,second]=skin,id=n=>n+t,url=n=>'url(#'+n+t+')',stop=(at,color,o=1)=>'<stop offset="'+at+'" stop-color="'+color+'" stop-opacity="'+o+'"/>';
 const line=(d,color,w,o=1)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+o+'"/>';
 const gradient=(n,stops,extra='')=>'<linearGradient id="'+id(n)+'" '+extra+'>'+stops+'</linearGradient>',round=(n,stops)=>'<radialGradient id="'+id(n)+'">'+stops+'</radialGradient>';
 const fall=(y0,y1)=>'gradientUnits="userSpaceOnUse" x2="0" y1="'+y0+'" y2="'+y1+'"';
 const [backX,frontX]=b.wheels,[left,right]=b.ends,[back,mid,front]=b.doors,R=b.r,wy=130-R,k=b.belt,flank=skin===paints[t]&&b.flank,trim=flank?light:'#11181a';
 const seat=([x,s,way])=>'<path transform="translate('+x+' '+(k-2)+') scale('+s*way+' '+s+')" d="M-9 4C-11 -6 -11 -13 -9 -17C-9 -24 -2 -25 -1 -19C0 -14 1 -4 6 0L12 4Z"/>';
 const arch=x=>'<path d="M'+(x-R-6)+' 131L'+(x-R-1)+' '+(wy-9)+'L'+(x-R*.52)+' '+(wy-R-5)+'H'+(x+R*.52)+'L'+(x+R+1)+' '+(wy-9)+'L'+(x+R+6)+' 131Z" fill="#07090a"/>';
 const lights=(list,color)=>list.map(([x,y])=>'<path d="M'+(x-1.5)+' '+(y-1.5)+'h9v8.4h-9z" fill="#0b0f11"/>').join('')+list.map(([x,y])=>'<path d="M'+x+' '+y+'h6v5.4h-6z" fill="'+color+'"/>').join('');
 const handle=x=>'<path d="M'+x+' '+(k+12)+'h4.6v11h-4.6z" fill="'+(b.chrome?'#eef3f4':dark)+'"/>';
 const pod=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M-9 1L-6 -4H6L9 1Z" fill="#0e1416"/><rect x="-6" y="-9" width="12" height="6" rx="2" fill="#1b2326" stroke="#4b575c" stroke-width=".6"/><path d="M-3.5 -6H3.5" stroke="#dbe6e2" stroke-width="1.7" stroke-linecap="round"/></g>';
 const checks=Array.from({length:Math.min(11,Math.floor((mid-back-17)/4))},(_,i)=>'<path d="M'+(back+4+i*4)+' '+(k+15+i%2*4)+'h4v4h-4z" opacity="'+(1-i*.06).toFixed(2)+'"/>').join('');
 const car='<path d="'+b.body+'" fill="'+url('paint')+'"/><g clip-path="'+url('shell')+'">'+(second?'<path d="M0 0H400V'+(k-1)+'H0Z" fill="'+second+'"/>':'')+
  // Folds: a bright shoulder, the plain flank, and a dark wedge below
  '<path d="'+b.crease+'L400 130H0Z" fill="'+(second||dark)+'"/><path d="'+b.fold+'L'+right+' 97L'+(frontX-30)+' '+(k+13)+'L'+(backX+30)+' '+(k+17)+'L'+left+' 98Z" fill="'+light+'" opacity=".55"/>'+
  '<path d="M'+(backX+34)+' 118L'+(backX+72)+' 103L'+(frontX-60)+' 105L'+(frontX-32)+' 118Z" opacity=".28"/>'+
  (flank?'<path d="M0 '+(k+13)+'L200 '+(k+9)+'L400 '+(k+13)+'V130H0Z" fill="'+flank+'"/>':'')+'<path d="M0 112H400V130H0Z" fill="#0c1113" opacity=".9"/><rect width="400" height="130" fill="'+url('ends')+'"/>'+
  line(b.crease,light,1.3,flank?.5:.9)+line(b.fold,'#fff',1.4,.75)+line(b.doors.map(x=>'M'+x+' '+k+'V113').join('')+'M'+back+' 113H'+front,'#080b0c',1.4,.6)+arch(backX)+arch(frontX)+line(b.body,url('edge'),2.6)+'</g>'+
  // One band of glass from end to end
  '<g clip-path="'+url('panes')+'"><rect width="400" height="130" fill="'+url('cabin')+'"/><g fill="#0a0f11">'+b.seats.map(seat).join('')+'</g><path d="M0 '+(k-4)+'H400V'+(k+6)+'H0Z" fill="#0a0e10" opacity=".7"/>'+
  '<g fill="#dff3ff"><path d="M130 0H170L128 110H88Z" opacity=".14"/><path d="M180 0H190L148 110H138Z" opacity=".1"/><path d="M250 0H292L250 110H208Z" opacity=".15"/></g><path d="M0 0H400V'+(b.top+(k-b.top)*.42)+'H0Z" fill="#cfe9f7" opacity=".12"/>'+line(b.doors.map(x=>'M'+x+' 14V80').join(''),'#090d0f',2.2)+'</g>'+
  line(b.glass,b.chrome?'#eef3f4':'#0a0e10',b.chrome?1.8:2.2)+lights(b.lamps,'#f4fdff')+lights(b.tail,'#d8503f')+'<circle cx="'+(right-12)+'" cy="'+(b.lamps[0][1]+8)+'" r="17" fill="'+url('flare')+'"/>'+
  '<g fill="'+trim+'">'+checks+'</g>'+handle(mid-9)+handle(mid+4.4)+pod(b.sign-38,b.pods[0])+pod(b.sign+38,b.pods[1])+
  '<path d="M'+(backX+R+10)+' 118H'+(frontX-R-10)+'" stroke="#dbe6e2" stroke-width="2.2" stroke-linecap="round"/>'+
  '<g transform="translate('+(b.sign-20)+' '+(b.top-10)+')"><path d="M4 13H36V8H4Z" fill="#0b0f11"/><rect x="-3" y="-3" width="46" height="13" rx="4.5" fill="#101618" stroke="#e0b44a" stroke-width="1.1"/><text x="20" y="6.9" text-anchor="middle" font-size="10.6" font-weight="800" letter-spacing=".5" fill="#f3dfa8">Glide</text></g>'+
  carWheel(b,t,backX,main)+carWheel(b,t,frontX,main);
 return '<svg class="side-car" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax" aria-hidden="true"><defs>'+
  gradient('paint',stop(0,light)+stop(.3,main)+stop(1,main),fall(b.top,120))+gradient('edge',stop(0,'#fff',.85)+stop(1,'#fff',0),fall(b.top,96))+gradient('cabin',stop(0,'#4d626b')+stop(.45,'#26343a')+stop(1,'#131b1f'),fall(b.top,k))+
  gradient('ends',stop(0,'#000',.42)+stop(.15,'#000',0)+stop(.87,'#000',0)+stop(1,'#000',.34),'gradientUnits="userSpaceOnUse" x1="'+left+'" x2="'+right+'"')+
  gradient('rim',stop(0,'#fff')+stop(.5,'#b4bec2')+stop(1,'#657076'),'x2=".3" y2="1"')+gradient('sweep',stop(.1,'#fff',0)+stop(.5,'#fff')+stop(.9,'#fff',0))+
  round('flare',stop(0,'#fff',.8)+stop(.3,'#cfeeff',.32)+stop(1,'#cfeeff',0))+round('glow',stop(0,'#dbe6e2',.22)+stop(1,'#dbe6e2',0))+round('shade',stop(0,'#000',.85)+stop(.7,'#000',.6)+stop(1,'#000',0))+
  gradient('fade',stop(0,'#fff',.34)+stop(1,'#fff',0),'x2="0" y2="1"')+'<mask id="'+id('mirror')+'" maskUnits="userSpaceOnUse" x="0" y="130" width="400" height="40"><rect y="130" width="400" height="38" fill="'+url('fade')+'"/></mask>'+
  '<clipPath id="'+id('shell')+'"><path d="'+b.body+'"/></clipPath><clipPath id="'+id('panes')+'"><path d="'+b.glass+'"/></clipPath></defs>'+
  // Turntable, shadow and the glow under the car
  '<ellipse cx="200" cy="136" rx="193" ry="25" fill="#0c1113" fill-opacity=".55" stroke="'+main+'" stroke-width="7" stroke-opacity=".16"/><ellipse cx="200" cy="136" rx="193" ry="25" fill="none" stroke="'+main+'" stroke-width="2.4"/>'+
  '<g mask="'+url('mirror')+'"><use href="#'+id('car')+'" transform="matrix(1 0 0 -1 0 261)"/></g>'+
  '<ellipse cx="'+(left+right)/2+'" cy="131" rx="'+(right-left)/2+'" ry="9" fill="'+url('shade')+'"/><ellipse cx="'+(backX+frontX)/2+'" cy="129" rx="'+(frontX-backX)/2+'" ry="9" fill="'+url('glow')+'"/>'+
  '<g id="'+id('car')+'">'+car+'</g><g clip-path="'+url('shell')+'"><path class="gleam" d="M-90 0H-20L-65 130H-135Z" fill="'+url('sweep')+'"/></g></svg>';
}
// The same outline, small and flat, for buttons and lists.
function miniCar(t,skin=carPaint(t)){
 const b=bodies[t],[main,light,dark,second]=skin,y=130-b.r,flank=second||(skin===paints[t]?b.flank:null)||dark;
 const bar=(list,color)=>{const xs=list.map(p=>p[0]),ys=list.map(p=>p[1]);return '<path d="M'+(Math.min(...xs)-2)+' '+(Math.min(...ys)-1)+'H'+(Math.max(...xs)+8)+'V'+(Math.max(...ys)+7)+'H'+(Math.min(...xs)-2)+'Z" fill="'+color+'"/>'};
 return '<svg class="mini" viewBox="12 14 376 120" aria-hidden="true"><path d="'+b.body+'" fill="'+main+'"/><path d="M'+b.wheels[0]+' 98H'+b.wheels[1]+'V118H'+b.wheels[0]+'Z" fill="'+flank+'"/><path d="'+b.glass+'" fill="#14191b"/><path d="M'+b.doors[1]+' '+b.top+'V'+b.belt+'" stroke="'+main+'" stroke-width="7"/>'+
 '<path d="M'+(b.wheels[0]+36)+' '+(b.belt+12)+'H'+(b.wheels[1]-36)+'" stroke="'+light+'" stroke-width="6"/>'+bar(b.lamps,'#fff')+bar(b.tail,'#d8503f')+
 b.wheels.map(x=>'<circle cx="'+x+'" cy="'+y+'" r="'+(b.r+5)+'" fill="#0d1112"/><path transform="translate('+x+' '+y+')" d="'+hexagon(b.r-7)+'" fill="#aeb8bc"/>').join('')+'</svg>';
}
// The same cars from above, for the map. They face right. Each outline is the
// upper half, from tail to nose, mirrored for the other side.
const tops=[
 {body:[[-22,0],[-22,-7],[-18.5,-10.8],[-12,-11.6],[12,-11.6],[18.5,-10.8],[22,-7],[22,0]],
  cabin:[[-18.4,0],[-18.4,-5.6],[-15,-8.6],[15,-8.6],[18.4,-5.6],[18.4,0]],roof:[[-13,0],[-13,-5.6],[-11,-6.8],[10,-6.8],[12.4,-5.4],[12.4,0]],wheels:[-13,13],sign:-1},
 {body:[[-25,0],[-25,-6.5],[-21.5,-10],[-12,-11.2],[13,-11.2],[22,-9],[25,-5],[25,0]],
  cabin:[[-20.5,0],[-20.5,-5],[-16.5,-8],[9,-8],[17,-5.6],[18.5,-3],[18.5,0]],roof:[[-14,0],[-14,-5],[-11.5,-6.4],[5,-6.4],[9.5,-4.6],[9.5,0]],wheels:[-15.5,15.5],sign:-3},
 {body:[[-28,0],[-28,-5],[-24,-8.6],[-10,-11],[12,-11],[24,-8],[28,-3.5],[28,0]],
  cabin:[[-22.5,0],[-22.5,-3.6],[-17,-6.6],[-5,-8],[7,-8],[17,-5.2],[18.5,-2.6],[18.5,0]],roof:[[-15,0],[-15,-3.8],[-9,-5.8],[3,-6],[9,-3.8],[9,0]],wheels:[-17,17.5],sign:-3},
 {body:[[-28,0],[-28,-7.5],[-25,-10.4],[-16,-11.5],[20,-11.5],[26,-10.4],[28,-7],[28,0]],
  cabin:[[-22.5,0],[-22.5,-5],[-17.5,-8.4],[9,-8.4],[15.5,-6],[16.5,-4],[16.5,0]],roof:[[-15.5,0],[-15.5,-5],[-12.5,-6.8],[5,-6.8],[9,-5],[9,0]],wheels:[-17,17],sign:-4,chrome:true},
 {body:[[-26,0],[-26,-9.5],[-22,-13.2],[-14,-13.9],[14,-13.9],[22,-13.2],[26,-9.5],[26,0]],
  cabin:[[-23.5,0],[-23.5,-8],[-20,-11.4],[20,-11.4],[23.5,-8],[23.5,0]],roof:[[-19,0],[-19,-7.6],[-16.5,-9.4],[16.5,-9.4],[19,-7.6],[19,0]],wheels:[-15,15],sign:0},
 {body:[[-27.5,0],[-27.5,-8],[-24,-11.6],[-12,-12],[2,-10.6],[14,-11],[24,-7],[28,-2.5],[28,0]],
  cabin:[[-20,0],[-20,-4],[-10,-7.4],[6,-7.4],[17,-4],[19.5,-1.8],[19.5,0]],roof:[[-11.5,0],[-11.5,-4],[-8,-5.6],[3,-5.6],[10,-3],[10,0]],wheels:[-17,16.5],sign:-2}
];
const mirrored=half=>'M'+[...half,...half.slice(1,-1).reverse().map(([x,y])=>[x,-y])].join('L')+'Z';
function topCar(t,skin=paints[t]){
 const b=tops[t],[main,light,dark,second]=skin,body=mirrored(b.body),cabin=mirrored(b.cabin),roof=mirrored(b.roof);
 const wide=x=>{const i=b.body.findIndex(p=>p[0]>=x&&p[0]>b.body[0][0]),[[x0,y0],[x1,y1]]=[b.body[i-1],b.body[i]];return -(y0+(y1-y0)*(x-x0)/(x1-x0||1))};
 const back=b.body[0][0],front=b.body.at(-1)[0],glass=b.cabin.at(-1)[0],rear=b.cabin[0][0],half=Math.max(...b.body.map(p=>-p[1])),both=f=>f(1)+f(-1);
 // Light falls evenly on both sides, because the car turns with the street.
 // The panels have hard edges between them, and stay close to the main color:
 // a map car is so small that pale ones would wash it out.
 const soft='#'+[1,3,5].map(i=>Math.round((parseInt(main.slice(i,i+2),16)*2+parseInt(light.slice(i,i+2),16))/3).toString(16).padStart(2,'0')).join('');
 const shade=(id,stops)=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x2="0" y1="'+-half+'" y2="'+half+'">'+[...stops,...stops.slice(0,-1).reverse().map(([at,c])=>[1-at,c])].map(([at,c])=>'<stop offset="'+at+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const checks=[...Array(6).keys()].map(i=>'M'+(b.sign-6.4+(i%2?1.5:0))+' '+(-4.5+1.5*i)+'h1.5v1.5h-1.5z').join('');
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="144" viewBox="-30 -18 60 36"><defs>'+
  '<clipPath id="s"><path d="'+body+'"/></clipPath><clipPath id="c"><path d="'+roof+'"/></clipPath>'+shade('b',[[0,dark],[.1,dark],[.1,soft],[.18,soft],[.18,main],[.5,main]])+shade('r',second?[[0,second],[.5,second]]:[[0,soft],[.29,soft],[.29,main],[.5,main]])+
  '<clipPath id="n"><path d="M'+(front-6)+' -18H30V'+-half*.3+'H'+(front-6)+'ZM'+(front-6)+' 18H30V'+half*.3+'H'+(front-6)+'Z"/></clipPath><clipPath id="t"><path d="M-30 -18H'+(back+4)+'V'+-half*.3+'H-30ZM-30 18H'+(back+4)+'V'+half*.3+'H-30Z"/></clipPath></defs>'+
  // Tires reach out from under the body
  '<g fill="#0b0f11">'+b.wheels.map(x=>both(s=>'<rect x="'+(x-4)+'" y="'+(s*(Math.min(wide(x-4),wide(x+4))-.6)-1.5).toFixed(2)+'" width="8" height="3"/>')).join('')+'</g>'+
  '<path d="'+body+'" fill="url(#b)" stroke="#0b0f11" stroke-width="1.3" stroke-linejoin="round"/>'+
  // Bends in the hood and the tail
  '<g fill="none" clip-path="url(#s)">'+both(s=>'<path d="M'+(glass-.6)+' '+s*half*.24+'L'+(front-1)+' '+s*half*.42+'M'+(rear+.6)+' '+s*half*.3+'L'+(back+1)+' '+s*half*.5+'" stroke="'+dark+'" stroke-width=".8"/>')+
  (b.chrome?'<path d="M'+(front-1.6)+' '+-half*.26+'V'+half*.26+'" stroke="#fff" stroke-width="1.3"/>':'')+'</g>'+
  // Lamps follow the corners of the body
  '<g clip-path="url(#s)"><g clip-path="url(#n)"><path d="'+body+'" fill="none" stroke="#fff" stroke-width="3.8"/></g><g clip-path="url(#t)"><path d="'+body+'" fill="none" stroke="#d8503f" stroke-width="4"/></g></g>'+
  // Glass all around, under the roof
  '<path d="'+cabin+'" fill="#141d21"/>'+both(s=>'<path d="M'+(glass-1.6)+' '+s*.8+'L'+(glass-3.4)+' '+s*4+'" stroke="#8fb4c4" stroke-width="1" opacity=".8"/>')+
  '<path d="'+roof+'" fill="url(#r)" stroke="'+(b.chrome?'#fff':dark)+'" stroke-width=".5"/><path clip-path="url(#c)" d="'+checks+'" fill="#141d21"/>'+
  // Roof sign and sensor
  '<rect x="'+(b.sign-2)+'" y="-4.6" width="4" height="9.2" rx="1.2" fill="#101618" stroke="#f3dfa8" stroke-width=".9"/><circle cx="'+(b.sign+4.3)+'" r="1.7" fill="#0b0f11"/><circle cx="'+(b.sign+4.3)+'" r="1" fill="#dbe6e2"/></svg>');
}
