// The colors of the map and of everything on top of it. A scheme has a look for
// the day, one for dusk and one for the night, and both change with the light.
// Seven colors make a look: the ground, streets, highways, water, parks, the
// color of buttons and prices, and the edge of your service area.
const schemes={
 sky:['Sky',['#4a5a9c','#98aad9','#ffb680','#55b4ee','#3f9488','#ffd0ae','#ffdf70'],
  ['#33265e','#9c6bb0','#f5a58c','#3f78c9','#2f5570','#ffab8c','#ffd76a'],
  ['#17296b','#6a80c4','#d29adb','#2b78dc','#1f6a72','#b3c8ff','#9beaff']],
 ocean:['Ocean',['#1f6278','#85c0ca','#f0a860','#35a0e2','#2f8f62','#a9e6da','#ffe07a'],
  ['#1a4763','#6fa3b8','#f09a8a','#3b86cc','#2b7a68','#ffbba6','#ffd873'],
  ['#0f3350','#5688a6','#7fd0cc','#2a7cc0','#1f6a5c','#97dfd9','#ffd08a']],
 forest:['Forest',['#2f6a4c','#93c4a0','#f0c27c','#3f9cc4','#55a660','#c9e8c4','#ffec80'],
  ['#35503f','#8aa586','#eda27c','#4a86a8','#3f7d4c','#f7bf9f','#ffe27a'],
  ['#16392f','#5c8a76','#a8c49a','#2a6f94','#27603f','#aeddba','#ffe38a']],
 berry:['Berry',['#7a3560','#c583ab','#ffb48c','#5a8fd6','#4f8a74','#ffc4d6','#ffe27c'],
  ['#5a2450','#b86f9c','#ff9f8c','#5573c4','#3f6a6a','#ffb3a6','#ffd873'],
  ['#3a1640','#8a5a96','#e58ab4','#4262b8','#2f5560','#f3b3d0','#ffd98c']],
 canyon:['Canyon',['#8a4a35','#c08868','#ffc78c','#3f93b4','#6f8f4a','#ffd2b0','#fff3a6'],
  ['#6b3038','#c07c74','#ffb07a','#4a78a8','#5a7050','#ffb99a','#ffe68a'],
  ['#43232c','#9a6a66','#f09a78','#35638f','#44593f','#ffbfa6','#ffe08c']],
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
const lightNow=()=>darkMap()?2:duskMap()?1:0;
// Colors for the map. Taxi keeps the plain streets that map.js draws itself.
function mapLook(name,light){
 if(name==='taxi')return {edge:'#ffc814',go:'#6fdcb0',label:'#9ba7aa',halo:'#0f1315',express:'#8fb3a9'};
 const [ground,street,high,water,green,,edge]=schemes[name][1+light];
 return {ground,block:blend(ground,'#ffffff',.045),green,water,rail:blend(ground,street,.3),casing:blend(ground,'#000000',.25),desert:blend(ground,'#e0a060',.24),
  streets:[...[.26,.4,.56,.76].map(v=>blend(ground,street,v)),blend(street,high,.3),blend(high,ground,.38),blend(high,ground,.28)],
  edge,go:'#a8f0d2',label:blend('#ffffff',ground,.22),halo:blend(ground,'#000000',.55),express:blend(street,'#ffffff',.3)};
}
function pageLook(name,light){
 if(name==='taxi')return taxiPage;
 const [ground,street,,,,accent]=schemes[name][1+light],page=darkened(ground,7.4);
 return surfaces(page,accent,blend(page,street,.55));
}
let shownLook='',mapTone=mapLook('sky',1);
function paintScheme(){
 const name=schemeName(),light=lightNow(),key=name+light;
 if(key===shownLook)return;
 shownLook=key;mapTone=mapLook(name,light);
 const page=pageLook(name,light),root=document.documentElement;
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
// The choice in the settings: each scheme as it looks by day, at dusk and at night.
function schemePicker(){
 const now=schemeName();
 return '<div class="schemes" role="group" aria-label="Color scheme">'+Object.entries(schemes).map(([id,[name]])=>{
   const bands=[0,1,2].map(light=>{const page=pageLook(id,light),map=mapLook(id,light);return '<i style="background:'+(map.ground||['#2c3539','#3e3a37','#13181a'][light])+'"><u style="background:'+(map.streets?.[6]||'#ffc814')+'"></u><u style="background:'+page.sun+'"></u></i>'}).join('');
   return '<button data-action="scheme-'+id+'" class="scheme'+(id===now?' chosen':'')+'" aria-pressed="'+(id===now)+'"><span class="bands">'+bands+'</span>'+name+'</button>';
 }).join('')+'</div>';
}
