// The colors of the map and of everything on top of it. A scheme is dark, and
// the same in every city and at every hour. Seven colors make one: the ground,
// streets, highways, water, parks, the color of buttons and prices, and the
// edge of your service area.
const schemes={
 sky:['Sky','#17296b','#6a80c4','#d29adb','#2b78dc','#1f6a72','#b3c8ff','#9beaff'],
 ocean:['Ocean','#0f3350','#5688a6','#7fd0cc','#2a7cc0','#1f6a5c','#97dfd9','#ffd08a'],
 forest:['Forest','#16392f','#5c8a76','#a8c49a','#2a6f94','#27603f','#aeddba','#ffe38a'],
 berry:['Berry','#3a1640','#8a5a96','#e58ab4','#4262b8','#2f5560','#f3b3d0','#ffd98c'],
 canyon:['Canyon','#43232c','#9a6a66','#f09a78','#35638f','#44593f','#ffbfa6','#ffe08c'],
 taxi:['Taxi']
};
// The phone's own lettering, or Inter where that is not at hand.
const lettering='-apple-system,"SF Pro Display",Inter,system-ui,sans-serif';
const rgbOf=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const hexOf=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const blend=(a,b,much)=>hexOf(rgbOf(a).map((v,i)=>v+(rgbOf(b)[i]-v)*much));
const brightness=hex=>rgbOf(hex).reduce((sum,v,i)=>sum+[.2126,.7152,.0722][i]*((v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4),0);
const contrast=(a,b)=>{const [x,y]=[a,b].map(brightness);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
// Darken a color until white text on it is easy to read.
function darkened(hex,least){
 for(let i=0;i<=40;i++){const c=blend(hex,'#000000',i/50);if(contrast(c,'#ffffff')>=least)return c}
 return '#333333';
}
// Lighten a color until it can be read on this one.
function readable(hex,back){
 for(let i=0;i<20;i++){const c=blend(hex,'#ffffff',i/20);if(contrast(c,back)>=4.6)return c}
 return '#ffffff';
}
// What the page needs besides the look: surfaces, text and quiet parts. Rows
// are lighter than a dark page, and darker than a bright one.
function surfaces(ground,accent,glow){
 const row=contrast(ground,'#ffffff')>11?blend(ground,'#ffffff',.11):blend(ground,'#000000',.24);
 const light=brightness(row)>brightness(ground)?row:ground,on=hex=>readable(hex,light);
 return {ground,row,deep:blend(row,'#000000',row===light?.45:.24),ink:blend(ground,'#000000',.7),sun:on(accent),text:blend('#ffffff',ground,.03),soft:on(blend('#ffffff',ground,.2)),
  mute:blend(ground,'#ffffff',.34),mint:on('#a4e8cb'),alert:on('#ffa08c'),paper:blend(accent,'#ffffff',.5),glow:darkened(glow,4.8)};
}
const taxiPage={ground:'#1b2225',row:'#2b3538',deep:'#0f1315',ink:'#14191b',sun:'#ffc814',text:'#f3f1e6',soft:'#c5cdcf',mute:'#566368',mint:'#6fdcb0',alert:'#ff8a5c',paper:'#ffe9a6',glow:'#2b3538'};
const schemeName=()=>Object.hasOwn(schemes,state.display?.scheme)?state.display.scheme:'sky';
// Colors for the map. Taxi keeps the plain streets that map.js draws itself.
function mapLook(name){
 if(name==='taxi')return {edge:'#ffc814',go:'#6fdcb0',label:'#9ba7aa',halo:'#0f1315',express:'#8fb3a9'};
 const [ground,street,high,water,green,,edge]=schemes[name].slice(1);
 return {ground,block:blend(ground,'#ffffff',.045),green,water,rail:blend(ground,street,.3),casing:blend(ground,'#000000',.25),desert:blend(ground,'#e0a060',.24),
  streets:[...[.26,.4,.56,.76].map(v=>blend(ground,street,v)),blend(street,high,.3),blend(high,ground,.38),blend(high,ground,.28)],
  edge,go:'#a8f0d2',label:blend('#ffffff',ground,.22),halo:blend(ground,'#000000',.55),express:blend(street,'#ffffff',.3)};
}
function pageLook(name){
 if(name==='taxi')return taxiPage;
 const [ground,street,,,,accent]=schemes[name].slice(1),page=darkened(ground,7.4);
 return surfaces(page,accent,blend(page,street,.55));
}
let shownLook='',mapTone=mapLook('sky');
function paintScheme(){
 const name=schemeName();
 if(name===shownLook)return;
 shownLook=name;mapTone=mapLook(name);
 const page=pageLook(name),root=document.documentElement;
 wear(root,page);root.dataset.scheme=name;
 document.querySelector('meta[name=theme-color]').content=mapTone.ground||page.ground;
}
function wear(el,look){
 for(const [name,color] of Object.entries(look))el.style.setProperty('--'+name,color);
}
// A car's page takes the color of its paint.
function carLook(paint){
 const [r,g,b]=rgbOf(paint),most=Math.max(r,g,b),gray=(most-Math.min(r,g,b))/most<.2;
 // Dark yellow looks like mud. Amber stays warm.
 const base=gray?'#6f6555':r===most&&g>b&&g>r*.7?blend(paint,'#a8480a',.42):paint;
 const page=darkened(base,6.2);
 return surfaces(page,blend(paint,'#ffffff',gray?.6:.5),blend(page,paint,.6));
}
const carPages=['buy','trade'];
function dressPanel(){
 const look=carPages.includes(menu)&&sheet.open?carLook(carPaint(menu==='buy'?selectedModel:tradeTarget)[0]):null;
 for(const el of [sheet,document.querySelector('.keys')]){
   if(look)wear(el,look);else el.removeAttribute('style');
 }
 wear($('dash'),{page:look?look.ground:''});
 document.body.classList.toggle('car-page',!!look);
}
// The choice in the settings: each scheme as a bit of map with its border.
function schemePicker(){
 const now=schemeName();
 return '<div class="schemes" role="group" aria-label="Color scheme">'+Object.entries(schemes).map(([id,[name]])=>{
   const page=pageLook(id),map=mapLook(id),tone=map.ground?map:plainStreets;
   return '<button data-action="scheme-'+id+'" class="scheme'+(id===now?' chosen':'')+'" aria-pressed="'+(id===now)+'"><svg viewBox="0 0 92 58" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+tone.ground+'" d="M0 0h92v58H0z"/><path fill="'+tone.green+'" d="M8 34h20v16H8z"/><g fill="none"><path stroke="'+tone.streets[2]+'" stroke-width="1.6" d="M0 12h92M0 27h92M0 54h92M33 0v58M62 0v58M80 0v58"/><path stroke="'+tone.water+'" stroke-width="5" d="M-3 22C20 16 22 46 48 42S76 50 95 44"/><path stroke="'+tone.streets[6]+'" stroke-width="3" d="M20-3C24 24 54 22 58 61"/><path stroke="'+map.edge+'" stroke-width="2.4" stroke-linejoin="round" d="M44 8h32v11h9v19H44z"/></g><circle cx="65" cy="24" r="6" fill="'+page.sun+'"/></svg>'+name+'</button>';
 }).join('')+'</div>';
}
