// The dashboard and its panels: placement, reach, one-tap switching and text.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const sizes=[[390,844],[360,640],[320,568],[768,1024],[844,390],[1024,768],[1024,560],[1440,900]];
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.balance=2e6;state.zones=[0,1,2,3];
 state.depots.push({zone:0,tier:3});for(const z of state.zones)state.ports[z]=6;
 state.levels[24]=2;state.levels[3]=1;initDemand();planCharging();deployCars(60,1);advance(200,false,true);recenter();hud();save();
};
const panels=()=>{
 const open=[...['buy','garage','cars','composition','cells','ports','branches','history','explore','depots','bulk','sale','expand','demand','research','upgrades','report','stats','company','dispatch','power','conditions','strategy','marketing','settings','transfer','reset'].map(a=>[a,()=>act(a)]),
  ['construction',()=>act('newdepot')],['trade',()=>act('trade-0')],['zone',()=>act('zone-4')],['district',()=>act('district-1')],...[0,1,2,3,4,5].map(i=>['tab '+i,()=>act('tab-'+i)])];
 return open;
};
const checks={
 async 'home controls fit, stay apart and are easy to tap'({ev,p}){
  await ev(company);
  for(const [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);
   const r=await ev(()=>{
    const all=[...document.querySelectorAll('.topbar button,.nav button,#dash button,.keys button')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').filter(e=>e.offsetWidth);
    const box=all.map(e=>{const b=e.getBoundingClientRect();return {n:e.id||e.dataset.action,l:b.left,t:b.top,r:b.right,b:b.bottom}}),bad=[];
    for(const a of box){
     if(a.l<-.5||a.t<-.5||a.r>innerWidth+.5||a.b>innerHeight+.5)bad.push(a.n+' is off screen');
     if(a.b-a.t<36||a.r-a.l<36)bad.push(a.n+' is '+Math.round(a.r-a.l)+'x'+Math.round(a.b-a.t));
     for(const b of box)if(a.n<b.n&&a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1)bad.push(a.n+' covers '+b.n);
    }
    const world=$('world').getBoundingClientRect();
    for(const b of document.querySelectorAll('.keys button')){const r=document.createRange(),t=[...b.childNodes].find(n=>n.nodeType===3);r.selectNodeContents(t);const a=r.getBoundingClientRect(),c=b.getBoundingClientRect();if(a.left<c.left+1.5||a.right>c.right-1.5||a.height>24)bad.push(b.dataset.action+' label does not fit')}
    return {bad,keys:document.querySelectorAll('.keys button').length,map:world.height/innerHeight,across:document.documentElement.scrollWidth<=innerWidth};
   });
   assert.deepEqual(r.bad,[],w+'x'+h);assert.equal(r.keys,5);assert.ok(r.across);assert.ok(r.map>.45,w+'x'+h+' map is only '+r.map);
  }
 },
 async 'the five keys stay in reach and switch panels in one tap'({ev,p}){
  await ev(company);
  for(const [w,h] of [[390,844],[844,390],[1440,900]]){
   await p.setViewportSize({width:w,height:h});
   for(const [action,title] of [['garage','Garage'],['expand','Districts'],['research','Research'],['upgrades','Upgrades'],['report','Report']]){
    await p.locator('.keys [data-action='+action+']').click();
    assert.equal(await p.locator('#title').innerText(),title);
    assert.equal(await p.locator('.keys [aria-current=true]').getAttribute('data-action'),action);
   }
   await p.locator('.keys [data-action=report]').click();assert.equal(await ev(()=>sheet.open),false,'the lit key closes its panel');
   assert.equal(await p.locator('.keys [aria-current=true]').count(),0);
   await p.locator('.keys [data-action=garage]').click();await p.keyboard.press('Escape');assert.equal(await ev(()=>sheet.open),false,'Escape closes');
  }
 },
 async 'buying districts from the tab returns to the updated list'({ev,p}){
  await ev(()=>{state.paused=true;state.balance=1e6;hud()});
  await p.locator('.keys [data-action=expand]').click();
  for(let count=2;count<=3;count++){
   const row=p.locator('#panel [data-action^=zone-]').first();
   const action=await row.getAttribute('data-action');
   await row.click();
   await p.locator('#panel [data-action=unlock]').click();
   assert.deepEqual(await ev(()=>[sheet.open,menu,state.zones.length]),[true,'expand',count]);
   assert.equal(await p.locator('#panel [data-action="'+action+'"]').count(),0);
   assert.equal(await p.locator('.keys [aria-current=true]').getAttribute('data-action'),'expand');
  }
 },
 async 'inner panels lead back to where they came from'({ev,p}){
  await ev(company);
  for(const [from,to] of [['trade-0','garage'],['bulk','garage'],['sale','garage'],['newdepot','depots'],['zone-4','expand'],['district-1','demand'],['transfer','settings'],['reset','settings']]){
   await ev(a=>act(a),from);await p.locator('#panel .back').click();assert.equal(await ev(()=>menu),to,from);
  }
 },
 async 'every panel fits every screen'({ev,p}){
  await ev(company);
  for(const [w,h] of sizes){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(60);
   const bad=await p.evaluate(async src=>{
    const bad=[];
    for(const [name,go] of eval('('+src+')')()){
     go();for(const m of document.getAnimations())if(m.id==='tab'){m.finish();await m.finished}
     const s=sheet.getBoundingClientRect();
     if(sheet.scrollWidth>sheet.clientWidth+1)bad.push(name+' scrolls sideways');
     for(const b of sheet.querySelectorAll('button,select,input:not([type=file])')){
      const r=b.getBoundingClientRect();if(!r.width)continue;
      if(r.left<s.left-1||r.right>s.right+1)bad.push(name+': '+(b.dataset.action||b.id)+' is cut off');
      if(r.height<(b.type==='checkbox'?27:40)-.1)bad.push(name+': '+(b.dataset.action||b.id)+' is only '+Math.round(r.height)+' tall');
     }
    }
    return [...new Set(bad)];
   },panels.toString());
   assert.deepEqual(bad,[],w+'x'+h);
  }
 },
 async 'panels keep explanations short and text readable'({ev,p}){
  await ev(company);
  const bad=await p.evaluate(src=>{
   const bad=[],words=t=>t.trim().split(/\s+/).filter(Boolean).length;
   for(const [name,go] of eval('('+src+')')()){
    go();
    const lines=[...sheet.querySelectorAll('p,small,.tip')].filter(e=>e.offsetHeight&&!e.closest('.legal'));
    for(const e of lines)if(words(e.innerText)>22)bad.push(name+': "'+e.innerText.slice(0,50)+'…" runs '+words(e.innerText)+' words');
    const total=[...sheet.querySelectorAll('p')].filter(e=>e.offsetHeight&&!e.closest('.legal')).reduce((n,e)=>n+words(e.innerText),0);
    if(total>40)bad.push(name+' explains for '+total+' words');
    const walk=document.createTreeWalker(sheet,NodeFilter.SHOW_TEXT);
    for(let n;n=walk.nextNode();){const e=n.parentElement;if(!n.data.trim()||!e.offsetHeight||e.closest('svg,option'))continue;const size=parseFloat(getComputedStyle(e).fontSize);if(size<13)bad.push(name+': "'+n.data.slice(0,20)+'" is '+size+'px')}
   }
   return [...new Set(bad)];
  },panels.toString());
  assert.deepEqual(bad,[]);
 },
 async 'text stands out from what is behind it'({ev,p}){
  await ev(company);
  const bad=await p.evaluate(async src=>{
   const rgb=s=>{const v=s.match(/[\d.]+/g).map(Number);return v.length<4?[...v,1]:v};
   const lum=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
   const behind=e=>{for(;e;e=e.parentElement){const s=getComputedStyle(e),c=rgb(s.backgroundColor);if(c[3]>.95)return c;if(c[3]>.02||s.backgroundImage!=='none')return null}return null};
   const bad=[];
   const look=(name,root)=>{
    const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    for(let n;n=walk.nextNode();){
     const e=n.parentElement;if(!n.data.trim()||!e.offsetHeight||e.closest('svg,option,select,[disabled]'))continue;
     const back=behind(e);if(!back)continue;
     const a=lum(rgb(getComputedStyle(e).color).slice(0,3)),b=lum(back.slice(0,3)),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
     if(ratio<4.5)bad.push(name+': "'+n.data.trim().slice(0,24)+'" '+ratio.toFixed(1));
    }
   };
   look('home',$('board'));
   for(const [name,go] of eval('('+src+')')()){go();for(const m of document.getAnimations())if(m.id==='tab'){m.finish();await m.finished}look(name,sheet)}
   return [...new Set(bad)];
  },panels.toString());
  assert.deepEqual(bad,[]);
 },
 async 'the map stays usable beside a panel on a computer'({ev,p}){
  await ev(company);await p.setViewportSize({width:1440,height:900});await ev(()=>act('garage'));
  const k=await ev(()=>view.k);await p.locator('.nav [data-action=in]').click();
  assert.ok(await ev(()=>view.k)>k);assert.equal(await ev(()=>sheet.open),true);
  await p.mouse.move(500,300);await p.mouse.down();await p.mouse.move(420,340,{steps:4});await p.mouse.up();
  assert.equal(await ev(()=>view.auto),false);assert.equal(await ev(()=>sheet.open),true);
 },
 async 'an open panel does not cover the city'({ev,p}){
  await ev(company);await p.setViewportSize({width:1440,height:900});await ev(()=>recenter());
  const right=()=>ev(()=>Math.max(...state.zones.flatMap(z=>districts[z].shape.map(q=>width/2+(q[0]-view.x)*view.k))));
  const before=await ev(()=>[view.x,view.y,view.k]);
  await ev(()=>act('garage'));
  const edge=await ev(()=>sheet.getBoundingClientRect().left-$('map').getBoundingClientRect().left);
  assert.ok(await right()<=edge,'City ends at '+await right()+', panel starts at '+edge);
  await p.locator('#panel .close').click();
  assert.deepEqual(await ev(()=>[view.x,view.y,view.k]),before);
  // A map the player has moved stays where they put it.
  await ev(()=>{view.auto=false;view.x+=500;act('report')});
  assert.equal(await ev(()=>view.x),before[0]+500);
 },
 async 'every car model has its own look in the showroom'({ev,p}){
  await ev(company);const shapes=new Set(),small=new Set();
  for(const [w,h] of [[390,844],[354,667],[1280,800],[1440,900]])for(let i=0;i<6;i++){
   await p.setViewportSize({width:w,height:h});
   await ev(i=>{act('garage');act('model-'+i)},i);
   const r=await ev(i=>{
    const car=sheet.querySelector('.side-car'),stage=sheet.querySelector('.stage').getBoundingClientRect(),c=car.getBoundingClientRect(),ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    const links=[...car.innerHTML.matchAll(/url\(#(\w+)\)|href="#(\w+)"/g)].map(m=>m[1]||m[2]);
    const tag=document.createRange();tag.selectNodeContents(sheet.querySelector('.stage-name h3'));
    const words=tag.getBoundingClientRect(),sign=car.querySelector('text').getBoundingClientRect(),at=new DOMPoint(words.right,words.bottom).matrixTransform(car.getScreenCTM().inverse());
    const clash=words.right>sign.left-8&&words.bottom>sign.top-4||car.querySelector('clipPath path').isPointInFill(at);
    return {body:car.querySelector('clipPath path').getAttribute('d'),icon:sheet.querySelectorAll('.model .mini')[i].querySelector('path').getAttribute('d'),
     clash,inside:c.left>=stage.left-1&&c.right<=stage.right+1&&c.top>=stage.top-1,wide:Math.max(car.getScreenCTM().a*400/stage.width,c.height/stage.height),twice:ids.filter((v,j)=>ids.indexOf(v)!==j),missing:links.filter(v=>!document.getElementById(v))};
   },i);
   assert.equal(r.clash,false,'Words over car '+i+' at '+w);assert.ok(r.inside,'Car '+i+' leaves its stage');assert.ok(r.wide>.8,'Car '+i+' is small: '+r.wide);
   assert.deepEqual([r.twice,r.missing],[[],[]]);shapes.add(r.body);small.add(r.icon);
  }
  assert.deepEqual([shapes.size,small.size],[6,6]);
 },
 async 'cars are folded from flat panels, and none is lime green'({ev}){
  await ev(company);
  const r=await ev(()=>{
   const hue=hex=>{const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),x=Math.max(r,g,b),d=x-Math.min(r,g,b)||1;return ((x===r?(g-b)/d:x===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360};
   const box=document.createElement('div');
   return {hues:paints.map(p=>hue(p[0])),far:Math.min(...paints.flatMap((p,i)=>paints.slice(i+1).map(q=>Math.hypot(...[1,3,5].map(k=>parseInt(p[0].slice(k,k+2),16)-parseInt(q[0].slice(k,k+2),16)))))),
    side:bodies.map((_,t)=>{box.innerHTML=sideCar(t);return box.querySelector('clipPath path').getAttribute('d')}),map:bodies.map((_,t)=>{box.innerHTML=decodeURIComponent(topCar(t).split(',').slice(1).join(','));return box.querySelector('clipPath path').getAttribute('d')})}});
  assert.ok(r.hues.every(h=>h<65||h>150),'Hues '+r.hues);assert.ok(r.far>70,'Two paints are alike: '+r.far);
  for(const d of [...r.side,...r.map])assert.doesNotMatch(d,/[CSQA]/i,'A curve in '+d);
 },
 async 'no car wears a neon color, in any city'({ev}){
  await ev(company);
  const loud=await ev(()=>{
   const art=[];for(let t=0;t<6;t++)for(const skin of [paints[t],...cityPaints])art.push(sideCar(t,skin),miniCar(t,skin),decodeURIComponent(topCar(t,skin)));
   const strong=hex=>{const v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));return (Math.max(...v)-Math.min(...v))/255};
   return [...new Set(art.join('').match(/#[0-9a-f]{6}\b/g))].filter(hex=>strong(hex)>.65);
  });
  assert.deepEqual(loud,[]);
 },
 async 'cars on the map match their models, even when tiny'({ev}){
  const all=await ev(async()=>{
   const out=[];
   for(let t=0;t<6;t++){
    const img=new Image();img.src=topCar(t);await img.decode();
    const look=size=>{ // the pixels of one car, drawn as long as the map draws it
     const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*.6);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);return {w:c.width,h:c.height,d:x.getImageData(0,0,c.width,c.height).data};
    };
    const {w,h,d}=look(240),solid=(x,y)=>d[(y*w+x)*4+3]>128;
    let left=w,right=0,top=h,bottom=0,shape='',odd=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(solid(x,y)){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);if(!solid(x,h-1-y))odd++}
    for(let y=6;y<h;y+=12)for(let x=6;x<w;x+=12)shape+=+solid(x,y);
    // Which paint does each lit pixel of a 16 pixel car look like, whatever its brightness?
    const even=c=>c.map(v=>255*v/Math.max(...c)),rgb=paints.map(([hex])=>even([1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))),tiny=look(16).d,votes=paints.map(()=>0);
    for(let i=0;i<tiny.length;i+=4)if(tiny[i+3]>128&&Math.max(tiny[i],tiny[i+1],tiny[i+2])>110){const q=even([tiny[i],tiny[i+1],tiny[i+2]]),far=rgb.map(c=>Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2]));votes[far.indexOf(Math.min(...far))]++}
    out.push({long:right-left,wide:bottom-top,edge:left<2||right>w-3||top<1||bottom>h-2,shape,odd:odd/(w*h),share:votes[t]/votes.reduce((a,b)=>a+b)});
   }
   return out;
  });
  assert.equal(new Set(all.map(c=>c.shape)).size,6,'Outlines differ');
  all.forEach((c,i)=>{assert.ok(!c.edge,'Car '+i+' is cut off');assert.ok(c.odd<.004,'Car '+i+' is lopsided: '+c.odd);assert.ok(c.share>.55,'Car '+i+' looks like its color on only '+c.share)});
  // Same order of size as in the garage: the hatchback is shortest, the van widest.
  assert.ok(all.every((c,i)=>!i||c.long>all[0].long));assert.ok(all.every((c,i)=>i===4||c.wide<all[4].wide));
 },
 async 'car stats can be read without scrolling'({ev,p}){
  await ev(company);
  for(const [w,h] of [[354,667],[360,640],[390,844],[412,732],[768,1024],[1280,800],[1440,900]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(60);
   for(const page of ['garage','trade-0']){
    await ev(a=>{sheet.close();act(a)},page);
    const r=await ev(()=>({stats:Math.max(...[...sheet.querySelectorAll('.specs span,.comparison,.job')].map(e=>e.getBoundingClientRect().bottom)),foot:sheet.querySelector('.foot').getBoundingClientRect().top}));
    assert.ok(r.stats<=r.foot,page+' at '+w+' x '+h+': '+JSON.stringify(r));
   }
  }
 },
 async 'cars are bought by the handful without leaving the garage'({ev,p}){
  await ev(company);await ev(()=>act('garage'));
  await p.locator('#panel [data-action=model-1]').click();
  await p.locator('#panel [data-action=more]').click();await p.locator('#panel [data-action=more]').click();
  const before=await ev(()=>({n:fleet.length,cash:state.balance,cost:batchQuote({source:-1,target:1,qty:3}).cost}));
  assert.equal(await p.locator('#buy-qty').inputValue(),'3');
  assert.ok((await p.locator('#panel [data-action=purchase]').innerText()).includes(before.cost.toLocaleString('en-US')));
  await p.locator('#panel [data-action=purchase]').click();
  const after=await ev(()=>({n:fleet.length,cash:state.balance,open:sheet.open,standard:fleet.slice(-3).every(c=>c.model===1)}));
  assert.deepEqual(after,{n:before.n+3,cash:before.cash-before.cost,open:true,standard:true});
  // Typing a number works too, and "Max" never asks for more than fits or can be paid.
  await p.locator('#buy-qty').fill('12');assert.ok((await p.locator('#panel [data-action=purchase]').innerText()).includes('12'));
  await ev(()=>{state.balance=batchQuote({source:-1,target:1,qty:4}).cost+10;hud()});await p.locator('#panel [data-action=most]').click();
  const most=await ev(()=>{const n=buyQty,q=x=>batchQuote({source:-1,target:selectedModel,qty:x});return {n,fits:q(n).cost<=state.balance&&n<=capacity()-fleet.length,next:q(n+1).cost>state.balance||n+1>capacity()-fleet.length}});
  assert.ok(most.n>0&&most.fits&&most.next,JSON.stringify(most));
 },
 async 'the quickest upgrades come first and buy in place'({ev,p}){
  await ev(company);await p.locator('.keys [data-action=upgrades]').click();
  const list=await ev(()=>[...sheet.querySelectorAll('[data-action^=pick-]')].map(b=>+b.dataset.action.slice(5)));
  assert.ok(list.length>=3);
  const minutes=await ev(l=>l.map(i=>payback(i)),list);
  assert.ok(minutes.every((m,i)=>m>0&&(!i||m>=minutes[i-1])),minutes.join());
  await p.locator('#panel [data-action=pick-'+list[1]+']').click();
  const before=await ev(i=>[level(i),state.balance,cost(i)],list[1]);
  await p.locator('#panel [data-action=level-'+list[1]+']').click();
  assert.deepEqual(await ev(i=>[level(i),state.balance,sheet.open],list[1]),[before[0]+1,before[1]-before[2],true]);
  // Selecting a row twice is safe. Only the purchase button spends money.
  const box=i=>p.locator('#panel .upgrade[data-action=pick-'+i+']'),had=()=>ev(()=>[state.balance,picked,state.levels.join()]);
  await ev(()=>{state.balance=1e7;act('tab-1');act('pick-5')});const start=await had();
  await box(0).click();assert.deepEqual(await had(),[start[0],0,start[2]]);
  const was=await ev(()=>[level(0),state.balance,cost(0)]);await box(0).click();
  assert.deepEqual(await ev(()=>[level(0),state.balance]),was.slice(0,2));
  await p.locator("#panel [data-action=level-0]").click();
  assert.deepEqual(await ev(()=>[level(0),state.balance,picked,sheet.open]),[was[0]+1,was[1]-was[2],0,true]);
  // Not without the money, not when locked, and not from a link elsewhere.
  await ev(()=>{state.balance=cost(0)-1;show('upgrades')});const short=await had();await box(0).click();assert.deepEqual(await had(),short);
  await ev(()=>{state.balance=1e8;act('pick-12')});const shut=await had();await box(12).click();assert.deepEqual(await had(),shut);
  // A locked upgrade points at what it needs.
  await ev(()=>{act('tab-1');act('pick-12')});
  await p.locator('#panel .need').first().click();assert.equal(await ev(()=>picked),10);
 },
 async 'a district on the map opens its own page'({ev,p}){
  await ev(company);await ev(()=>{view.k=.06;view.auto=false;drawMap()});
  await p.locator('.marker.open[data-zone]:visible').first().click();
  assert.equal(await ev(()=>menu),'district');
  await ev(()=>act('district-2'));assert.equal(await p.locator('#title').innerText(),await ev(()=>districts[2].name));
  const plugs=await ev(()=>state.ports[2]);
  await p.locator('#panel [data-action=port-2]').click();
  assert.deepEqual(await ev(()=>[state.ports[2],menu]),[plugs+2,'district']);
  // The district sits in the part of the map the panel leaves open.
  for(const [w,h] of [[390,844],[1440,900]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth);await ev(()=>{act('close');recenter();act('district-2')});
   const r=await ev(()=>{const m=$('map').getBoundingClientRect(),s=sheet.getBoundingClientRect(),[x,y]=screen(districts[2].x,districts[2].y);return {x:x+m.left,y:y+m.top,top:s.top,left:s.left,wide:s.left>50}});
   assert.ok(r.wide?r.x>0&&r.x<r.left:r.y>50&&r.y<r.top,JSON.stringify(r));
  }
  await p.locator('#panel .close').click();assert.equal(await ev(()=>view.auto),true,'the whole map returns');
  await p.locator('#panel').waitFor({state:'hidden'});
 },
 async 'turning the screen keeps an open district in view'({ev,p}){
  await ev(company);await ev(()=>act('district-2'));
  const where=()=>ev(()=>{const m=$('map').getBoundingClientRect(),s=sheet.getBoundingClientRect(),[x,y]=screen(districts[2].x,districts[2].y);return {x:x+m.left,y:y+m.top,ok:s.left>50?x>0&&x+m.left<s.left:y>50&&y+m.top<s.top}});
  for(const [w,h] of [[1440,900],[844,390],[390,844]]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(()=>width===$('map').clientWidth&&height===$('map').clientHeight);
   const r=await where();assert.ok(r.ok,w+' x '+h+': '+JSON.stringify(r));
  }
  // A map the player has dragged is left alone.
  await ev(()=>{view.x+=900;drawMap()});const x=await ev(()=>view.x);
  await p.setViewportSize({width:400,height:844});await p.waitForFunction(()=>width===400);
  assert.equal(await ev(()=>view.x),x);
 },
 async 'missed riders are counted where they happen'({ev}){
  await ev(company);
  const r=await ev(()=>{const d=currentDay();d.missed=0;d.missedIn={};for(let i=0;i<40;i++){arrivals(d,1,60,5);arrivals(d,2,30,5)}
   const total=Object.values(d.missedIn).reduce((a,b)=>a+b,0);act('district-1');return {total,missed:d.missed,one:d.missedIn[1],two:d.missedIn[2],text:sheet.innerText}});
  assert.equal(r.total,r.missed);assert.ok(r.one>r.two&&r.two>0);assert.ok(r.text.includes(r.one.toLocaleString('en-US')));
 },
 async 'the report adds up'({ev,p}){
  await ev(company);await p.locator('.keys [data-action=report]').click();
  const r=await ev(()=>{const d=state.reports[0],rows=[...sheet.querySelectorAll('.receipt [data-amount]')].map(e=>+e.dataset.amount);return {sum:rows.reduce((a,b)=>a+b,0),kept:earned(d)}});
  assert.equal(r.sum,r.kept);
  // Opened sections stay open while the numbers refresh.
  await p.locator('#panel summary').first().click();await ev(()=>{reportStamp='';refreshReport()});
  assert.equal(await ev(()=>sheet.querySelector('details').open),true);
 }
};
(async()=>{
 const failures=[],only=process.argv[2];
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks).filter(([n])=>!only||n.includes(only));
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    await run({p,ev:(f,a)=>p.evaluate(f,a),ready});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,+process.env.LINES||9).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' of '+Object.keys(checks).length+' checks failed');process.exit(1)}
 console.log('Dashboard passed');
})();
