// Car art. Every model has its own body, drawn from the side for the showroom
// and lists, and from above for the map. Loaded first: it only builds text.

// One color per car model: main, light and dark.
const paints=[['#ffc814','#ffe58a','#d99a00'],['#36d6c3','#a6f5ea','#149a8b'],['#5aa9f7','#bcdcff','#2c74bd'],['#d9d3bf','#f6f1de','#9d9883'],['#ff7a45','#ffc0a3','#c94b19'],['#b9e34a','#e4f8a8','#7da31b']];

// Side views face right and stand on y=130. body and glass are outlines, belt
// is the height of the shoulder line, posts split the windows, doors are gaps.
const bodies=[
 {// Compact: a short, round hatchback
  body:'M58 108C54 96 55 82 60 72C64 63 71 57 80 51C94 37 113 30 140 29L200 29C229 29 249 40 270 60C299 63 324 69 336 80C344 88 346 101 343 111C342 116 339 119 334 119H68C62 119 60 114 58 108Z',
  glass:'M90 61C101 46 117 38 141 37L199 37C222 37 238 46 255 62C238 65 216 66 194 66H102C93 66 88 65 90 61Z',
  posts:'M169 36L166 67M118 40L111 67',doors:'M166 67C165 84 167 100 171 112H243C250 100 256 84 254 64M119 78C113 88 112 98 117 107',
  belt:70,handles:[176],ends:[58,343],wheels:[106,296],r:25,rim:'split',seats:[[136,1],[204,1]],mirror:[246,63],sign:[148,20],pod:[196,29],checks:[134,84,5],
  head:'M304 74C319 73 333 77 341 89L335 87C326 81 315 78 304 74Z',tail:'M59 76C68 74 77 76 84 81L83 84C74 80 66 80 57 82Z',hood:'M262 66C284 66 298 69 306 74'},
 {// Standard: a fastback sedan
  body:'M34 104C31 92 33 80 40 73C51 66 66 62 82 58C106 43 134 36 172 35L200 35C236 36 262 49 287 66C322 69 350 75 361 86C368 94 369 104 366 112C365 117 361 119 356 119H46C39 119 36 112 34 104Z',
  glass:'M98 61C119 49 141 43 173 42L199 42C228 43 250 53 270 67C248 70 222 70 196 70H116C103 70 92 67 98 61Z',
  posts:'M184 41L182 71M128 50L122 71',doors:'M182 71C181 88 184 102 188 112H254C264 101 272 86 270 68M122 71C116 82 119 96 127 107M188 112H137',
  belt:75,handles:[136,197],ends:[33,368],wheels:[90,310],r:25,rim:'turbine',seats:[[150,1],[215,1]],mirror:[261,68],sign:[160,26],pod:[206,35],checks:[126,90,6],
  head:'M325 77C342 76 357 81 366 93L359 91C349 84 338 81 325 77Z',tail:'M37 77C52 73 67 74 80 79L79 82C65 78 50 79 35 83Z',hood:'M279 71C300 72 316 74 328 77'},
 {// Long Range: a long, low streamliner
  body:'M20 101C18 90 20 80 28 75C40 71 54 67 70 62C102 47 136 40 180 39L206 39C246 40 278 54 304 70C338 72 366 77 377 88C383 95 384 104 381 112C380 117 376 119 371 119H33C25 119 22 110 20 101Z',
  glass:'M90 65C118 53 146 46 181 46L205 46C238 47 264 57 286 71C262 74 234 74 208 74H112C96 74 82 69 90 65Z',
  posts:'M194 45L193 75M132 53L127 75',doors:'M193 75C192 91 195 103 199 112H268C279 101 288 88 286 72M127 75C121 86 123 98 131 108M199 112H140',
  belt:79,handles:[142,209],ends:[20,383],wheels:[84,322],r:25,rim:'aero',seats:[[158,1],[228,1]],mirror:[277,72],sign:[168,30],pod:[219,40],checks:[132,93,7],
  head:'M332 79C351 78 369 82 381 95L373 92C361 86 347 82 332 79Z',tail:'M26 79C46 75 67 76 84 80L83 83C65 80 44 81 23 85Z',hood:'M295 75C311 75 324 77 335 79'},
 {// Luxury: a tall, stately limousine
  body:'M21 104C18 90 20 77 27 69C40 62 58 60 76 59C96 41 122 32 158 31L206 31C236 31 254 42 274 61C318 63 358 67 373 77C381 84 382 102 380 111C379 117 375 119 369 119H34C26 119 23 113 21 104Z',
  glass:'M90 62C106 47 128 39 159 38L205 38C228 38 243 47 259 63C240 66 216 67 192 67H104C91 67 85 66 90 62Z',
  posts:'M181 37L180 68M118 45L112 68',doors:'M180 68C179 86 181 102 185 112H246C255 101 262 85 260 65M112 68C108 82 112 97 124 108M185 112H134',
  belt:72,handles:[130,194],ends:[20,381],wheels:[88,314],r:26,rim:'multi',seats:[[134,1.12],[210,1.05]],mirror:[250,65],sign:[158,22],pod:[208,31],checks:[128,92,6],chrome:true,
  head:'M349 73H374L378 78H351ZM352 81H379L380 86H354Z',tail:'M25 73H31L30 99H21C20 90 22 80 25 73Z',hood:'M267 65C300 66 330 68 351 72'},
 {// RoboVan: a tall pod with a glass front
  body:'M42 106C39 82 40 58 47 44C52 34 62 28 76 27L262 26C290 27 310 40 326 62C340 70 352 80 356 92C358 100 358 106 356 112C355 117 351 119 346 119H55C47 119 44 114 42 106Z',
  glass:'M56 48C59 40 66 36 77 35L261 34C284 35 299 46 312 64C316 71 312 74 302 74H64C55 74 53 58 56 48Z',
  posts:'M112 33V75M226 33V75M272 34L280 75',doors:'M112 75V112M169 36V113M226 75V113M112 113H226M280 75C282 88 279 100 272 110',
  belt:80,handles:[157,176],ends:[41,358],wheels:[92,300],r:24,rim:'blade',seats:[[86,1.15],[140,1.15],[198,1.15],[250,1.15]],mirror:[300,72],sign:[142,17],pod:[232,26],checks:[122,94,7],rail:true,
  head:'M333 77C344 80 353 88 356 102L350 100C347 91 341 84 333 77Z',tail:'M43 56C47 56 49 58 49 61V92C49 95 46 96 41 95C40 80 41 66 43 56Z',hood:'M318 70C326 72 331 75 335 78'},
 {// Next-Gen: a low wedge under one long canopy
  body:'M22 100C20 88 22 79 30 74C52 66 78 58 104 51C132 43 162 40 196 40C240 41 272 51 298 67C326 66 358 78 378 94C384 101 385 109 381 113C379 117 375 119 370 119H36C27 119 24 109 22 100Z',
  glass:'M96 61C124 50 158 46 196 46C234 47 266 58 296 77C270 80 236 79 204 78C160 76 122 73 92 69C86 67 88 64 96 61Z',
  posts:'M160 48C166 58 168 68 166 77',doors:'M166 77C160 92 164 104 172 112H258C274 104 286 92 290 78',
  belt:84,handles:[],ends:[22,384],wheels:[88,316],r:26,rim:'halo',seats:[[146,.9],[214,.9]],mirror:null,sign:[156,31],pod:[206,40],checks:[126,94,7],glow:true,
  head:'M322 80C346 81 368 88 383 102L373 99C357 90 340 85 322 80Z',tail:'M27 80C52 75 79 77 102 83L101 86C77 81 50 82 23 87Z',hood:'M300 76C308 76 315 78 324 81'}
];
const turn=(n,shape,x,y)=>Array.from({length:n},(_,i)=>'<use href="#'+shape+'" transform="rotate('+(360*i/n).toFixed(1)+' '+x+' '+y+')"/>').join('');
function carWheel(b,t,x,main){
 const y=130-b.r,R=b.r,r=R-5.5,id='s'+t+x;
 // One spoke, pointing up, repeated around the hub.
 const spoke={
  split:'<path d="M-1 -4L-4.6 -'+(r-1)+'H-2L0 -7L2 -'+(r-1)+'H4.6L1 -4Z"/>',
  turbine:'<path d="M-1.6 -4C-3 -10 -2 -15 1.4 -'+(r-.8)+'L5 -'+(r-1.6)+'C2 -14 2 -9 1.6 -4Z"/>',
  aero:'<path d="M-4.6 -'+(r-1.4)+'C-2 -'+r+' 2 -'+r+' 4.6 -'+(r-1.4)+'L1.6 -7H-1.6Z"/>',
  multi:'<path d="M-.8 -4L-1.2 -'+(r-.8)+'H1.2L.8 -4Z"/>',
  blade:'<path d="M-2.4 -4L-5.4 -'+(r-1.6)+'L3 -'+(r-.8)+'L2.4 -4Z"/>',
  halo:'<path d="M-2 -5L-6.4 -'+(r-4)+'L4 -'+(r-3)+'L2 -5Z"/>'}[b.rim];
 const count={split:5,turbine:9,aero:10,multi:18,blade:6,halo:7}[b.rim];
 return '<g transform="translate('+x+' '+y+')"><circle r="'+R+'" fill="#15191b"/><circle r="'+(R-1.2)+'" fill="none" stroke="#3a4448" stroke-width=".8"/><circle r="'+(R-3.4)+'" fill="none" stroke="#262d30" stroke-width="1"/>'+
 '<circle r="'+(r+.6)+'" fill="url(#lip'+t+')"/><circle r="'+(r-1)+'" fill="#0c1012"/><circle r="'+(r-5)+'" fill="#4b555a"/><circle r="'+(r-5)+'" fill="none" stroke="#7d888d" stroke-width=".7" stroke-dasharray="1.2 1.6"/>'+
 '<path d="M'+(r-4.4)+' -5.5A'+(r-3)+' '+(r-3)+' 0 0 1 '+(r-4.4)+' 5.5L'+(r-8)+' 4V-4Z" fill="'+(t===4?'#1dffb1':t===0?'#ff5a3c':main)+'"/>'+
 '<defs><g id="'+id+'">'+spoke+'</g></defs><g fill="url(#rim'+t+')" stroke="#0c1012" stroke-width=".5">'+turn(count,id,0,0)+'</g>'+
 (b.glow?'<circle r="'+(r-1.4)+'" fill="none" stroke="#1dffb1" stroke-width="1.8"/><circle r="'+(r-1.4)+'" fill="none" stroke="#1dffb1" stroke-width="5" opacity=".22"/>':'')+
 '<circle r="4.6" fill="#1a2023" stroke="#8b969b" stroke-width=".8"/><circle r="2.2" fill="'+main+'"/><path d="M-'+(R-1)+' -5A'+R+' '+R+' 0 0 1 -5 -'+(R-1)+'" fill="none" stroke="#fff" stroke-width="1.1" opacity=".28" stroke-linecap="round"/></g>';
}
function sideCar(t,skin=carPaint(t)){
 const b=bodies[t],[main,light,dark,second]=skin,id=n=>n+t,url=n=>'url(#'+n+t+')',stop=(at,color,o=1)=>'<stop offset="'+at+'" stop-color="'+color+'" stop-opacity="'+o+'"/>';
 const line=(d,color,w,o=1)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+o+'"/>';
 const across=(y,bend)=>'M0 '+(y+4)+'C120 '+(y-bend)+' 270 '+(y-bend)+' 400 '+(y+11);
 const down=(n,stops,extra='')=>'<linearGradient id="'+id(n)+'" x2="0" y2="1"'+extra+'>'+stops+'</linearGradient>';
 const [backX,frontX]=b.wheels,y=130-b.r,k=b.belt;
 const seat=([x,s])=>'<path transform="translate('+x+' '+(k-3)+') scale('+s+')" d="M-9 4C-11 -6 -11 -13 -9 -17C-9 -24 -2 -25 -1 -19C0 -14 1 -4 6 0L12 4Z"/>';
 let checks='';
 for(let i=0;i<b.checks[2]*2;i++){const s=5.2,row=i%2,fade=1-i/(b.checks[2]*2)*.75;checks+='<path d="M'+(b.checks[0]+i*s).toFixed(1)+' '+(b.checks[1]+row*s-3)+'h'+s+'v'+s+'h-'+s+'z" opacity="'+fade.toFixed(2)+'"/>'}
 const car='<path d="'+b.body+'" fill="'+url('paint')+'"/><g clip-path="'+url('shell')+'">'+
  // Sky above the shoulder, the dark floor below, and rounded ends.
  '<path d="'+across(k+1,5)+'V'+(k+19)+'C270 '+(k+10)+' 120 '+(k+14)+' 0 '+(k+18)+'Z" fill="'+url('sky')+'"/>'+
  (second?'<path d="M0 0H400V'+(k-3)+'C270 '+(k-10)+' 120 '+(k-10)+' 0 '+(k-4)+'Z" fill="'+second+'"/>':'')+'<path d="M0 104C90 98 180 107 260 101S360 100 400 106V130H0Z" fill="'+(second||dark)+'" opacity="'+(second?1:.75)+'"/><path d="M0 111H400V130H0Z" fill="#0c1113" opacity=".82"/>'+
  '<rect width="400" height="130" fill="'+url('ends')+'"/>'+
  line(across(k,5),light,1.5,.95)+line(across(k+2,5),'#000',1.3,.28)+line('M'+(backX+32)+' 101C'+(backX+90)+' 95 '+(frontX-90)+' 98 '+(frontX-31)+' 93',light,1,.6)+line('M'+(backX+32)+' 102.4C'+(backX+90)+' 96.4 '+(frontX-90)+' 99.4 '+(frontX-31)+' 94.4','#000',1.2,.25)+
  [backX,frontX].map(x=>'<circle cx="'+x+'" cy="'+y+'" r="'+(b.r+4.6)+'" fill="none" stroke="'+light+'" stroke-width="1.4" opacity=".5"/><circle cx="'+x+'" cy="'+y+'" r="'+(b.r+3.4)+'" fill="#07090a"/>').join('')+
  '<g fill="#11181a">'+checks+'</g>'+line(b.doors,'#080b0c',1.3,.6)+
  '<path d="'+b.body+'" fill="none" stroke="'+url('edge')+'" stroke-width="3"/>'+line(b.hood,'#080b0c',1.1,.55)+
  // Bumpers
  '<g fill="#0b0f11"><path d="M'+(b.ends[1]+4)+' 101L'+(b.ends[1]-15)+' 103.5L'+(b.ends[1]-22)+' 112H'+(b.ends[1]+4)+'Z"/><path d="M'+(b.ends[0]-4)+' 105H'+(b.ends[0]+12)+'L'+(b.ends[0]+17)+' 112H'+(b.ends[0]-4)+'Z"/></g>'+line('M'+(b.ends[1]-13)+' 106.5H'+(b.ends[1]+2),'#fff',1.2,.5)+line('M'+(b.ends[0]+2)+' 108H'+(b.ends[0]+9),'#ff5a3c',1.3,.9)+'</g>'+
  // Cabin
  '<path d="'+b.glass+'" fill="'+url('cabin')+'"/><g clip-path="'+url('panes')+'"><g fill="#0b1012">'+b.seats.map(seat).join('')+'</g><path d="M0 '+(k-5)+'H400V'+(k+4)+'H0Z" fill="#0a0e10" opacity=".7"/>'+
  '<path d="M'+(b.seats.at(-1)[0]+24)+' '+(k-4)+'l5 -10" stroke="#1dffb1" stroke-width="2" opacity=".85"/>'+
  '<g fill="#dff3ff"><path d="M128 20H164L132 90H96Z" opacity=".13"/><path d="M172 20H181L149 90H140Z" opacity=".1"/><path d="M226 20H264L232 90H194Z" opacity=".15"/><path d="M272 20H278L246 90H240Z" opacity=".1"/></g>'+
  '<path d="M0 0H400V'+(k-24)+'C270 '+(k-31)+' 130 '+(k-31)+' 0 '+(k-20)+'Z" fill="#cfe9f7" opacity=".13"/>'+line(b.posts,'#090d0f',5)+'</g>'+
  line(b.glass,b.chrome?'#eef3f4':'#0a0e10',b.chrome?1.8:2)+
  (b.chrome?line('M'+(backX+35)+' 110H'+(frontX-35),'#eef3f4',1.6,.9)+line('M380 74C382 82 382 92 381 99','#eef3f4',2.4,.95):'')+(b.rail?line('M80 27H258',"#0d1214",3):'')+
  b.handles.map(x=>'<rect x="'+x+'" y="'+(k+6)+'" width="15" height="3.2" rx="1.6" fill="'+(b.chrome?'#eef3f4':dark)+'"/>'+line('M'+(x+1)+' '+(k+10)+'h13','#000',1,.35)).join('')+
  (b.mirror?'<path transform="translate('+b.mirror+')" d="M0 0C2 -7 9 -9 14 -7C16 -3 15 1 12 3H2Z" fill="'+main+'" stroke="#0b0f11" stroke-width=".8"/><path transform="translate('+b.mirror+')" d="M3 -3C5 -6 9 -7 13 -6" fill="none" stroke="'+light+'" stroke-width="1.6" stroke-linecap="round"/>':'')+
  // Lights
  '<path d="'+b.head+'" fill="#0c1215" stroke="#0c1215" stroke-width="3" stroke-linejoin="round"/><path d="'+b.head+'" fill="'+url('lamp')+'"/><path d="'+b.tail+'" fill="'+url('stop')+'" stroke="#ff8a75" stroke-width=".7"/><ellipse cx="'+(b.ends[1]-6)+'" cy="'+(b.belt+15)+'" rx="22" ry="13" fill="'+url('flare')+'"/>'+
  // Skirt light, roof sign and sensors
  '<path d="M'+(backX+34)+' 117H'+(frontX-34)+'" stroke="#1dffb1" stroke-width="2.2" stroke-linecap="round"/>'+
  '<g transform="translate('+b.pod+')"><path d="M-5 1L-2 -7H12L16 1Z" fill="#0e1416"/><rect x="-3" y="-11" width="16" height="5.5" rx="2.4" fill="#1b2326" stroke="#4b575c" stroke-width=".6"/><path d="M0 -8.2H10" stroke="#1dffb1" stroke-width="1.7" stroke-linecap="round"/></g>'+
  '<g transform="translate('+b.sign+')"><path d="M4 13H36L34 9H6Z" fill="#0b0f11"/><rect x="-3" y="-3" width="46" height="13" rx="4.5" fill="#101618" stroke="#ffc814" stroke-width="1.1"/><text x="20" y="6.9" text-anchor="middle" font-size="10.6" font-weight="800" letter-spacing=".5" fill="#ffe58a">Glide</text></g>'+
  carWheel(b,t,backX,main)+carWheel(b,t,frontX,main);
 return '<svg class="side-car" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax" aria-hidden="true"><defs>'+
  '<linearGradient id="'+id('paint')+'" gradientUnits="userSpaceOnUse" x2="0" y1="28" y2="120">'+stop(0,light)+stop(.2,main)+stop(.55,main)+stop(1,dark)+'</linearGradient>'+
  down('sky',stop(0,'#fff',.5)+stop(.35,light,.42)+stop(1,light,.12))+
  '<linearGradient id="'+id('ends')+'" gradientUnits="userSpaceOnUse" x1="20" x2="382">'+stop(0,'#000',.42)+stop(.16,'#000',0)+stop(.86,'#000',0)+stop(1,'#000',.36)+'</linearGradient>'+
  '<linearGradient id="'+id('edge')+'" gradientUnits="userSpaceOnUse" x2="0" y1="28" y2="92">'+stop(0,'#fff',.85)+stop(1,'#fff',0)+'</linearGradient><radialGradient id="'+id('flare')+'">'+stop(0,'#fff',.75)+stop(.3,'#cfeeff',.3)+stop(1,'#cfeeff',0)+'</radialGradient>'+
  down('cabin',stop(0,'#4d626b')+stop(.45,'#26343a')+stop(1,'#131b1f'))+
  '<linearGradient id="'+id('lamp')+'">'+stop(0,'#bfe9ff',.55)+stop(.5,'#fff')+stop(1,'#fff')+'</linearGradient><linearGradient id="'+id('stop')+'">'+stop(0,'#ff3b24')+stop(1,'#8f1710')+'</linearGradient>'+
  '<linearGradient id="'+id('sweep')+'">'+stop(.1,'#fff',0)+stop(.5,'#fff')+stop(.9,'#fff',0)+'</linearGradient>'+
  down('lip',stop(0,'#f4f7f8')+stop(.5,'#8e999e')+stop(1,'#4a5458'))+
  '<radialGradient id="'+id('rim')+'" gradientUnits="userSpaceOnUse" cx="-5" cy="-8" r="'+(b.r*1.25)+'">'+stop(0,'#fff')+stop(.55,'#b4bec2')+stop(1,'#657076')+'</radialGradient>'+
  '<radialGradient id="'+id('glow')+'">'+stop(0,'#1dffb1',.5)+stop(1,'#1dffb1',0)+'</radialGradient><radialGradient id="'+id('shade')+'">'+stop(0,'#000',.85)+stop(.7,'#000',.6)+stop(1,'#000',0)+'</radialGradient>'+
  down('fade',stop(0,'#fff',.34)+stop(1,'#fff',0))+'<mask id="'+id('mirror')+'" maskUnits="userSpaceOnUse" x="0" y="130" width="400" height="40"><rect y="130" width="400" height="38" fill="'+url('fade')+'"/></mask>'+
  '<clipPath id="'+id('shell')+'"><path d="'+b.body+'"/></clipPath><clipPath id="'+id('panes')+'"><path d="'+b.glass+'"/></clipPath></defs>'+
  // Turntable, shadow and the glow under the car
  '<ellipse cx="200" cy="136" rx="193" ry="25" fill="#0c1113" fill-opacity=".55" stroke="'+main+'" stroke-width="7" stroke-opacity=".16"/><ellipse cx="200" cy="136" rx="193" ry="25" fill="none" stroke="'+main+'" stroke-width="2.4"/>'+
  '<g mask="'+url('mirror')+'"><use href="#'+id('car')+'" transform="matrix(1 0 0 -1 0 261)"/></g>'+
  '<ellipse cx="200" cy="131" rx="186" ry="9" fill="'+url('shade')+'"/><ellipse cx="'+(backX+frontX)/2+'" cy="129" rx="120" ry="9" fill="'+url('glow')+'"/>'+
  '<g id="'+id('car')+'">'+car+'</g><g clip-path="'+url('shell')+'"><path class="gleam" d="M-90 0H-20L-65 130H-135Z" fill="'+url('sweep')+'"/></g></svg>';
}
// The same outline, small and flat, for buttons and lists.
function miniCar(t,skin=carPaint(t)){
 const b=bodies[t],[main,light,dark,second=dark]=skin,y=130-b.r;
 return '<svg class="mini" viewBox="12 14 376 120" aria-hidden="true"><path d="'+b.body+'" fill="'+main+'"/><path d="M'+b.wheels[0]+' 105H'+b.wheels[1]+'V119H'+b.wheels[0]+'Z" fill="'+second+'"/><path d="'+b.glass+'" fill="#14191b"/><path d="'+b.posts+'" stroke="'+(skin[3]||main)+'" stroke-width="7"/>'+
 '<path d="M'+(b.wheels[0]+40)+' '+(b.belt+8)+'H'+(b.wheels[1]-10)+'" stroke="'+light+'" stroke-width="6" stroke-linecap="round"/><path d="'+b.head+'" fill="#fff"/><path d="'+b.tail+'" fill="#ff5a3c"/>'+
 b.wheels.map(x=>'<circle cx="'+x+'" cy="'+y+'" r="'+(b.r+5)+'" fill="#0d1112"/><circle cx="'+x+'" cy="'+y+'" r="'+(b.r-9)+'" fill="#aeb8bc"/>').join('')+'</svg>';
}
// The same cars from above, for the map. They face right. Each outline is the
// upper half, from tail to nose: a start and curves, mirrored for the other side.
const tops=[
 {body:[[-22,0],[-22,-6,-21.5,-9.2,-17.5,-10.4],[-9,-11.6,8,-11.6,14.5,-10.4],[20.5,-9.2,22,-5,22,0]],
  cabin:[[-18,0],[-18,-5.6,-17,-8.3,-13,-8.8],[-4,-9.4,2,-9.3,5,-8.7],[10.6,-7.4,12,-4,12,0]],
  roof:[[-14,0],[-14,-5,-13.4,-6.8,-11,-7],[-4,-7.5,-1,-7.4,1.6,-7],[4.6,-6.2,5.4,-3,5.4,0]],wheels:[-13.5,13],sign:-3},
 {body:[[-25,0],[-25,-6,-24.4,-9,-20,-10],[-9,-11.2,8,-11.2,16.5,-10],[23.4,-8.4,25,-4.5,25,0]],
  cabin:[[-20,0],[-20,-4,-18,-7.6,-12,-8.4],[-4,-9,4,-8.9,7,-8.4],[12.6,-7.1,14,-4,14,0]],
  roof:[[-13,0],[-13,-4.6,-11.6,-6.5,-8.4,-6.7],[-2,-7.1,2,-7,4,-6.7],[7,-5.9,7.8,-3,7.8,0]],wheels:[-15.5,15.5],sign:-2},
 {body:[[-28,0],[-28,-3.6,-27,-6,-22,-7.8],[-10,-11,8,-11.3,18,-9.7],[25.4,-8,28,-4,28,0]],
  cabin:[[-23,0],[-23,-3,-20,-6,-13,-7.8],[-4,-8.9,5,-8.8,8,-8.4],[14.2,-7,16,-4,16,0]],
  roof:[[-15,0],[-15,-3.8,-12.4,-5.8,-8,-6.3],[-1,-6.9,3,-6.9,5,-6.5],[8.2,-5.7,9,-3,9,0]],wheels:[-17,17.5],sign:-2},
 {body:[[-28,0],[-28,-7,-27.6,-9.6,-24.4,-10.3],[-12,-11.4,10,-11.4,22,-10.6],[26.8,-10,28,-8,28,0]],
  cabin:[[-18,0],[-18,-5.4,-17.4,-8.1,-14,-8.6],[-6,-9.2,2,-9.2,5,-8.7],[9.6,-7.7,10.6,-4.4,10.6,0]],
  roof:[[-14.4,0],[-14.4,-5,-13.8,-6.7,-11.6,-6.9],[-5,-7.3,-1,-7.3,1.4,-6.9],[4,-6.2,4.8,-3,4.8,0]],wheels:[-17,17],sign:-4.5,chrome:true},
 {body:[[-25,0],[-25,-9,-24.6,-12.6,-21,-13.2],[-8,-13.8,8,-13.8,14,-13.2],[21.4,-12,25,-7,25,0]],
  cabin:[[-22.8,0],[-22.8,-8,-22.2,-10.8,-19,-11.2],[-8,-11.7,8,-11.7,12,-11],[18.6,-9.6,21.4,-5,21.4,0]],
  roof:[[-20.4,0],[-20.4,-7,-19.8,-9.2,-17.6,-9.5],[-6,-10,4,-10,8.5,-9.4],[12.8,-8.2,14.2,-4,14.2,0]],wheels:[-15,14.5],sign:-1,slats:true},
 {body:[[-27,0],[-27,-8,-26,-12.2,-19,-12.4],[-11,-12.4,-5,-10.3,3,-10.5],[12,-11.6,16,-11.8,19.6,-10],[25.5,-7,28,-3,28,0]],
  cabin:[[-18,0],[-18,-3,-14,-6.4,-6,-7],[2,-7.3,8,-7.1,13,-6],[18,-4.6,20,-2.6,20,0]],
  roof:[[-15,0],[-15,-2,-11,-4.8,-5,-5.2],[0,-5.3,3,-5,5,-4.4],[7.4,-3.4,8,-1.6,8,0]],wheels:[-17.5,17],sign:-4,fins:true}
];
function mirrored([start,...curves]){
 let d='M'+start;
 for(const c of curves)d+='C'+c;
 for(let i=curves.length-1;i>=0;i--){const [a,b,c,e]=curves[i],[x,y]=i?curves[i-1].slice(4):start;d+='C'+[c,-e,a,-b,x,-y]}
 return d+'Z';
}
function topCar(t,skin=paints[t]){
 const b=tops[t],[main,light,dark,second]=skin,body=mirrored(b.body),cabin=mirrored(b.cabin),roof=mirrored(b.roof);
 const back=b.body[0][0],front=b.body.at(-1)[4],glass=b.cabin.at(-1)[4],half=Math.max(...b.body.slice(1).map(c=>-c[5])),both=f=>f(1)+f(-1);
 // Light falls evenly on both sides, because the car turns with the street.
 const shade=(id,stops)=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x2="0" y1="'+-half+'" y2="'+half+'">'+[...stops,...stops.slice(0,-1).reverse().map(([at,c])=>[1-at,c])].map(([at,c])=>'<stop offset="'+at+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const checks=[...Array(6).keys()].map(i=>'M'+(b.sign-6.4+(i%2?1.5:0))+' '+(-4.5+1.5*i)+'h1.5v1.5h-1.5z').join('');
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="144" viewBox="-30 -18 60 36"><defs>'+
  shade('b',[[0,dark],[.13,main],[.2,light],[.29,main],[.5,main]])+shade('r',second?[[0,second],[.5,second]]:[[0,dark],[.3,light],[.42,main],[.5,main]])+
  '<clipPath id="s"><path d="'+body+'"/></clipPath><clipPath id="n"><path d="M'+(front-6)+' -18H30V'+-half*.36+'H'+(front-6)+'ZM'+(front-6)+' 18H30V'+half*.36+'H'+(front-6)+'Z"/></clipPath><clipPath id="t"><path d="M-30 -18H'+(back+4)+'V'+-half*.3+'H-30ZM-30 18H'+(back+4)+'V'+half*.3+'H-30Z"/></clipPath></defs>'+
  // Tires and mirrors reach out from under the body
  '<g fill="#0b0f11">'+b.wheels.map(x=>both(s=>'<rect x="'+(x-4)+'" y="'+(s*(half-.9)-1.5)+'" width="8" height="3" rx="1"/>')).join('')+'</g>'+
  (b.fins?'':both(s=>'<path d="M'+(glass-4.6)+' '+s*(half-1)+'L'+(glass-6)+' '+s*(half+2)+'h2.6L'+(glass-1.8)+' '+s*(half-1)+'Z" fill="'+main+'" stroke="#0b0f11" stroke-width=".7"/>'))+
  '<path d="'+body+'" fill="url(#b)" stroke="#0b0f11" stroke-width="1.3"/>'+
  '<g fill="none" stroke-linecap="round">'+both(s=>'<path d="M'+(glass+1)+' '+s*half*.42+'L'+(front-3.4)+' '+s*half*.3+'" stroke="'+dark+'" stroke-width=".7"/>')+
  '<path d="M'+(front-2.6)+' '+-half*.28+'Q'+(front-1.5)+' 0 '+(front-2.6)+' '+half*.28+'" stroke="'+(b.chrome?'#fff':'#0b0f11')+'" stroke-width="'+(b.chrome?1.3:.8)+'"/></g>'+
  // Lamps follow the corners of the body
  '<g clip-path="url(#s)"><g clip-path="url(#n)"><path d="'+body+'" fill="none" stroke="#fff" stroke-width="3.8"/></g><g clip-path="url(#t)"><path d="'+body+'" fill="none" stroke="#ff4a35" stroke-width="4"/></g></g>'+
  '<path d="'+cabin+'" fill="#141d21"/>'+both(s=>'<path d="M'+(glass-2.2)+' '+s*1+'L'+(glass-3.8)+' '+s*5+'" stroke="#8fb4c4" stroke-width="1" stroke-linecap="round" opacity=".8"/>')+
  '<path d="'+roof+'" fill="url(#r)" stroke="'+(b.chrome?'#fff':dark)+'" stroke-width=".5"/>'+
  (b.slats?'<path d="M'+(b.sign-15)+' -7V7M'+(b.sign-12.4)+' -7V7" stroke="'+dark+'" stroke-width="1"/>'+both(s=>'<path d="M-17 '+s*8.3+'H8" stroke="#141d21" stroke-width=".9"/>'):'')+
  (b.fins?'<path d="M'+(back+3)+' -8V8" stroke="#0b0f11" stroke-width="1.6" stroke-linecap="round"/>'+both(s=>'<path d="M'+(back+7)+' '+s*10.4+'H'+(back+15)+'" stroke="#1dffb1" stroke-width="1.2" stroke-linecap="round"/>'):'<path d="'+checks+'" fill="#141d21"/>')+
  // Roof sign and sensor
  '<rect x="'+(b.sign-2)+'" y="-4.6" width="4" height="9.2" rx="1.5" fill="#101618" stroke="#ffe58a" stroke-width=".9"/><circle cx="'+(b.sign+4.3)+'" r="1.7" fill="#0b0f11"/><circle cx="'+(b.sign+4.3)+'" r="1" fill="#1dffb1"/></svg>');
}
