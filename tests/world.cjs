// The world view: every city in its real place on one map.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/',cityList=require('./cityData.cjs')(),shapes=require('../assets/world.json');
// Denver, with branches in Aurora, Salt Lake City and Miami.
const company=()=>{
 state.paused=true;state.rides=5e5;state.milestone=99;state.rank=3;state.balance=3e9;state.zones=[0,1,2,3];state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(18,0);state.others={};
 for(const [id,cars] of [[1,9],[cityList.find(c=>c.name==='Salt Lake City').id,24],[cityList.find(c=>c.name==='Miami').id,60]]){
  const b={...initial(id),cars,startingCars:1,zones:[0,1],dividend:640,ports:{0:4,1:2}};
  for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
  state.others[id]=b;
 }
 hud();save();
};
const idOf=name=>cityList.find(c=>c.name===name).id;
// What can be seen: the dot and the writing of each city, in screen pixels.
const seen=()=>[...document.querySelectorAll('.globe-city')].filter(e=>!e.hidden).map(e=>{
 const box=r=>({l:r.left,t:r.top,r:r.right,b:r.bottom}),text=e.querySelector('span');
 return {name:e.querySelector('b').textContent,text:text.innerText,label:e.getAttribute('aria-label'),action:e.dataset.action,kind:e.className,dot:box(e.querySelector('i').getBoundingClientRect()),
  words:getComputedStyle(text).visibility==='hidden'?null:box(text.getBoundingClientRect())};
});
const middle=d=>[(d.l+d.r)/2,(d.t+d.b)/2];
// Every ring and line, in degrees.
const open=flat=>{let x=0,y=0;const out=[];for(let i=0;i<flat.length;i+=2)out.push([(x+=flat[i])/100,(y+=flat[i+1])/100]);return out};
const inside=([x,y],ring)=>{let hit=false;ring.forEach(([ax,ay],i)=>{const [bx,by]=ring.at(i-1);if(ay>y!==by>y&&x<(bx-ax)*(y-ay)/(by-ay)+ax)hit=!hit});return hit};
function checkShapes(){
 const land=shapes.land.map(open),lakes=shapes.lakes.map(open),on=p=>land.some(r=>inside(p,r))&&!lakes.some(r=>inside(p,r));
 for(const [name,p] of Object.entries({Kansas:[-98,39],Paris:[2.3,48.8],Cairo:[31.2,30],Beijing:[116.4,39.9],'São Paulo':[-46.6,-23.5],Sydney:[150.5,-33.6],Siberia:[100,62],'Chukotka':[184,66.5],Nairobi:[36.8,-1.3]}))assert.ok(on(p),name+' is under water');
 for(const [name,p] of Object.entries({Atlantic:[-40,30],Pacific:[-150,0],'Lake Michigan':[-87,43.5],'Caspian Sea':[51,42],'Gulf of Mexico':[-90,26]}))assert.ok(!on(p),name+' is dry');
 // A city must not stand in the sea, or far from it when it has a beach.
 for(const c of cityList){const [lat,lon]=c.origin;assert.ok([[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]].some(([a,b])=>on([lon+a,lat+b])),c.name+' stands in the water')}
 for(const ring of land)assert.ok(ring.every(([x],i)=>Math.abs(x-ring.at(i-1)[0])<60),'A coast jumps across the map');
}
const checks={
 async 'the button shows every city in its real place'({p,ev,tap,enter}){
  await ev(company);await enter();
  assert.equal(await p.locator('#world-view').getAttribute('aria-pressed'),'true');
  // All cities are there, alone or as part of a group.
  const all=await ev(()=>cityList.map(c=>[c.id,...globeSpot(c)]));
  assert.equal(all.length,cityList.length);
  const at=Object.fromEntries(all.map(([id,x,y])=>[cityList[id].name,[x,y]]));
  assert.ok(at.Seattle[1]<at['San Francisco'][1]&&at['San Francisco'][1]<at['Los Angeles'][1],'west coast');
  assert.ok(at['San Francisco'][0]<at['Salt Lake City'][0]&&at['Salt Lake City'][0]<at.Denver[0]&&at.Denver[0]<at.Chicago[0]&&at.Chicago[0]<at.Miami[0],'west to east');
  const {width,height}=p.viewportSize();
  for(const [name,[x,y]] of Object.entries(at))assert.ok(x>8&&x<width-8&&y>70&&y<height-200,name+' is out of sight '+[x,y]);
  // Seattle and Miami are 27 and 22 degrees of Mercator apart, like on any map.
  const scale=(at.Miami[0]-at.Seattle[0])/42.125,rise=(at.Miami[1]-at.Seattle[1])/scale;
  assert.ok(Math.abs(rise-27.3)<.6,'tall '+rise);
  await tap('globe');await p.waitForFunction(()=>$('globe').hidden);
  assert.equal(await p.locator('#world-view').getAttribute('aria-pressed'),'false');
 },
 async 'dots and names never lie on top of each other'({p,ev,enter}){
  await ev(company);
  for(const [w,h] of [[320,640],[360,740],[375,667],[390,844],[412,915],[430,932],[844,390],[1440,900]]){
   await p.setViewportSize({width:w,height:h});await enter();
   for(const zoom of [0,1.6,3,8,25,90]){
    if(zoom)await ev(z=>{const c=cityList[0];Object.assign(globe,{...globePlace(c),k:globeFrame().k*z,auto:false});drawGlobe()},zoom);
    const list=await ev(seen),boxes=list.flatMap(c=>[[c.name+' dot',c.dot],...(c.words?[[c.name+' name',c.words]]:[])]);
    for(let i=0;i<boxes.length;i++)for(let j=0;j<i;j++){const [a,x]=boxes[i],[b,y]=boxes[j];if(a.slice(0,-4).trim()===b.slice(0,-4).trim())continue;
     // Dots are round, so two of them may sit corner to corner.
     const round=/dot$/.test(a)&&/dot$/.test(b)&&Math.hypot(middle(x)[0]-middle(y)[0],middle(x)[1]-middle(y)[1])>=(x.r-x.l+y.r-y.l)/2+1;
     assert.ok(round||x.r<=y.l+1||y.r<=x.l+1||x.b<=y.t+1||y.b<=x.t+1,a+' covers '+b+' at '+[w,h,zoom])}
    if(!zoom)for(const c of list)if(c.words)assert.ok(c.words.l>=0&&c.words.r<=w,c.name+' runs off the screen at '+w);
   }
   // With every city in sight, each has its name. In a crowd that may be a short one.
   await ev(()=>{globe.auto=true;Object.assign(globe,globeFrame());drawGlobe()});const bare=(await ev(seen)).filter(c=>!c.words).map(c=>c.name);
   assert.ok(!bare.length,bare+' without a name at '+w);
   await ev(()=>showGlobe(false));await p.waitForFunction(()=>$('globe').hidden);
  }
 },
 async 'close cities gather into one and a tap spreads them'({p,ev,enter}){
  await ev(company);await enter();
  let list=await ev(seen);const group=list.find(c=>c.name==='Colorado');
  assert.ok(group,list.map(c=>c.name).join());assert.match(group.kind,/group/);assert.match(group.label,/\d+ cities/);
  assert.ok(!list.some(c=>c.name==='Aurora'));
  await p.locator('.globe-city.group',{hasText:'Colorado'}).filter({visible:true}).click();
  await p.waitForFunction(()=>!globeMove);
  list=await ev(seen);assert.ok(list.some(c=>c.name==='Pueblo')&&list.some(c=>/Denver/.test(c.name)||c.name==='Colorado'),list.map(c=>c.name).join());
  // Close enough, each stands alone.
  await ev(()=>{Object.assign(globe,{...globePlace(cityList[0]),k:globeMost,auto:false});drawGlobe()});
  list=await ev(seen);assert.equal(list.length,cityList.length);assert.ok(!list.some(c=>/group/.test(c.kind)));
 },
 async 'open, closed and current cities look and say what they are'({p,ev,enter}){
  await ev(company);await enter();
  await ev(()=>{Object.assign(globe,{...globePlace(cityList[0]),k:globeMost,auto:false});drawGlobe()});
  const by=Object.fromEntries((await ev(seen)).map(c=>[c.name,c]));
  assert.match(by.Denver.kind,/here/);assert.match(by.Denver.label,/here/i);
  assert.match(by.Aurora.kind,/open/);assert.match(by.Aurora.label,/Go to Aurora.*9 cars/);
  assert.match(by.Chicago.kind,/shut/);assert.match(by.Chicago.label,/Chicago.*\$/);
  assert.match(by['Salt Lake City'].text,/\/min/);assert.match(by.Lakewood.text,/\$/);
 },
 async 'a tap on an open city goes there'({p,ev,enter}){
  await ev(company);await enter();
  await p.locator('.globe-city',{hasText:'Miami'}).filter({visible:true}).click();
  await p.waitForFunction(()=>city().name==='Miami'&&$('globe').hidden,null,{timeout:25000});
  assert.equal(await ev(()=>cityName()),'Miami');assert.equal(await ev(()=>globeOn()),false);
  await enter();assert.match((await ev(seen)).find(c=>c.name==='Miami').kind,/here/);
 },
 async 'the city you are in brings you back to it'({p,ev,enter}){
  await ev(company);await ev(()=>zoom(4,40,300));await enter();
  await ev(()=>{Object.assign(globe,{...globePlace(cityList[0]),k:globeMost,auto:false});drawGlobe()});
  await p.locator('.globe-city.here').click();await p.waitForFunction(()=>$('globe').hidden);
  assert.ok(await ev(()=>Math.abs(view.k-frameOf(false).k)<1e-9));
 },
 async 'a closed city shows its offer and opens from there'({p,ev,enter}){
  await ev(company);await ev(()=>{state.display.confirm='Never'});await enter();
  await p.locator('.globe-city',{hasText:'Chicago'}).filter({visible:true}).click();
  const card=p.locator('#globe-card');assert.ok(await card.isVisible());
  assert.match(await card.innerText(),/Chicago/);assert.match(await card.innerText(),/districts/);
  assert.equal(await ev(()=>city().name),'Denver');
  const price=await ev(id=>permitFor(id),idOf('Chicago'));
  // Too expensive: the button waits. Affordable: it opens the city.
  await ev(n=>{state.balance=n-1;drawGlobe(true)},price);assert.ok(await card.locator('button.cost').isDisabled());
  await ev(n=>{state.balance=n+5e6;drawGlobe(true);globeMarks[globe.pick].el.classList.add('mute')},price);
  await card.locator('button.cost').click();
  await p.waitForFunction(()=>city().name==='Chicago'&&$('globe').hidden,null,{timeout:25000});
  assert.ok(await ev(()=>state.balance<2e7));
 },
 async 'the first rank is told when cities open'({p,ev,enter}){
  await enter();await p.locator('.globe-city',{hasText:'Miami'}).filter({visible:true}).click();
  const text=await p.locator('#globe-card').innerText();
  assert.ok(text.includes(await ev(()=>ranks[1][0])),text);assert.equal(await p.locator('#globe-card button.cost').count(),0);
  // A tap on the sea puts the card away.
  await p.mouse.click(20,300);assert.equal(await p.locator('#globe-card').isVisible(),false);
 },
 async 'it drags, zooms and stays on the world'({p,ev,enter}){
  await ev(company);await enter();
  const at=()=>ev(()=>[globe.x,globe.y,globe.k]),before=await at();
  await p.mouse.move(200,420);await p.mouse.down();await p.mouse.move(150,380,{steps:4});await p.mouse.move(120,360,{steps:4});await p.waitForTimeout(150);await p.mouse.up();
  const after=await at();assert.ok(Math.abs((after[0]-before[0])*before[2]-80)<12,'moved '+(after[0]-before[0])*before[2]);assert.equal(after[2],before[2]);
  // A drag that ends on a city is no tap.
  assert.equal(await ev(()=>city().name+globeOn()),'Denvertrue');
  await p.mouse.move(200,400);await p.mouse.wheel(0,-300);await p.waitForFunction(k=>!globeMove&&globe.k>k*1.1,before[2]);
  for(let i=0;i<30;i++)await p.mouse.wheel(0,900);await p.waitForFunction(()=>!globeMove);
  assert.ok(Math.abs(await ev(()=>globe.k-width/360))<1e-6,'whole world');
  await ev(()=>{globe.x=900;globe.y=-900;globe.k=12;drawGlobe()});
  const [x,y]=await at();assert.ok(x<191&&y>-170,'off the map '+[x,y]);
  await p.locator('[data-action=center]').click();await p.waitForFunction(()=>!globeMove);
  assert.ok(await ev(()=>Math.abs(globe.k-globeFrame().k)<1e-6&&Math.abs(globe.x-globeFrame().x)<1e-6));
 },
 async 'two fingers zoom around the spot between them'({ev,enter}){
  await ev(company);await enter();
  const r=await ev(()=>{
   const el=$('globe'),send=(type,id,x,y)=>el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));
   el.setPointerCapture=()=>{};const spot=()=>globeAt(200,400),was=spot(),k=globe.k;
   send('pointerdown',1,150,400);send('pointerdown',2,250,400);
   for(let i=1;i<=10;i++){send('pointermove',1,150-5*i,400);send('pointermove',2,250+5*i,400)}
   const now=spot();send('pointerup',1,100,400);send('pointerup',2,300,400);return [globe.k/k,(now[0]-was[0])*globe.k,(now[1]-was[1])*globe.k];
  });
  assert.ok(Math.abs(r[0]-2)<.02&&Math.abs(r[1])<1.5&&Math.abs(r[2])<1.5,r.join());
 },
 async 'the map stays put after a pinch, whichever finger lifts first'({ev,enter}){
  await ev(company);await enter();
  for(const last of [1,2]){
   const r=await ev(async last=>{
    const el=$('globe'),send=(type,id,x)=>el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:400,bubbles:true})),frame=()=>new Promise(requestAnimationFrame);
    el.setPointerCapture=()=>{};Object.assign(globe,globeFrame());
    send('pointerdown',1,150);send('pointerdown',2,250);
    for(let i=1;i<=8;i++){send('pointermove',1,150-6*i);send('pointermove',2,250+6*i);await frame()}
    send('pointerup',3-last,0);const x=last===1?102:298;
    for(let i=1;i<=2;i++){send('pointermove',last,x-i*.3);await frame()}
    const was=globe.x;send('pointerup',last,x);const glides=!!globeMove;await new Promise(r=>setTimeout(r,200));
    return [glides,(globe.x-was)*globe.k];
   },last);
   assert.deepEqual(r,[false,0],'slid '+r[1]+' pixels');
  }
 },
 async 'a tap on a city without a name comes closer first'({p,ev,enter}){
  await ev(company);await enter();
  const k=await ev(()=>{const m=globeMarks[19];m.el.classList.add('mute');m.el.click();return globe.k});
  await p.waitForFunction(()=>!globeMove);assert.equal(await ev(()=>city().name+globeOn()),'Denvertrue');
  assert.ok(await ev(k=>globe.k>k*1.5,k));
 },
 async 'menus, Escape and the map buttons fit in'({p,ev,enter,tap}){
  await ev(company);await enter();
  for(const id of ['quick-city','map-tools','metro'])assert.equal(await p.locator('#'+id).isVisible(),false,id);
  await p.keyboard.press('Escape');await p.waitForFunction(()=>$('globe').hidden);assert.ok(await p.locator('#map-tools').isVisible());
  await enter();await tap('research');assert.equal(await ev(()=>globeOn()),false);assert.equal(await ev(()=>menu),'research');
  await ev(()=>sheet.close());
  // The Company page leads here as well.
  await tap('company');await p.locator('#panel [data-action=globe]').click();await p.waitForFunction(()=>globeOn()&&!sheet.open);
 },
 async 'nothing of it is saved, and the game goes on below'({p,ev,enter,reload}){
  await ev(company);await ev(()=>{state.paused=false;save()});await enter();
  const clock=await ev(()=>state.clock);await p.waitForFunction(c=>state.clock!==c,clock);
  await ev(()=>saveNow());assert.ok(!/globe/i.test(await ev(()=>JSON.stringify(state))));
  await reload();assert.equal(await ev(()=>globeOn()),false);assert.ok(await p.locator('#globe').isHidden());
 },
 async 'the map wears the chosen colors'({ev,enter}){
  await ev(company);const inks=new Set();
  for(const scheme of ['sky','ocean','forest','berry','canyon','taxi']){
   await ev(s=>{state.display.scheme=s;drawMap()},scheme);await enter();
   const r=await ev(()=>{const c=$('globe').querySelector('canvas').getContext('2d'),at=(lon,lat)=>{Object.assign(globe,{x:lon,y:globeY(lat),k:20,auto:false});drawGlobe();return [...c.getImageData(c.canvas.width/2|0,midY*pixel|0,1,1).data].slice(0,3)};return [at(-98,42.3),at(-40,30)]});
   const bright=([a,b,c])=>.2126*a+.7152*b+.0722*c;
   assert.ok(Math.hypot(...r[0].map((v,i)=>v-r[1][i]))>24,scheme+': land and sea look alike '+JSON.stringify(r));
   assert.ok(bright(r[0])<110&&bright(r[1])<110,scheme+' is too bright '+JSON.stringify(r));
   inks.add(r.join());await ev(()=>showGlobe(false));
  }
  assert.equal(inks.size,6);
 },
 async 'without its file the city stays on screen'({p,ev,tap}){
  await p.route('**/world.json*',r=>r.abort());await ev(async()=>{globeShapes=null;globeLoading=null;await caches.delete('glide-maps')});
  await tap('globe');await p.waitForFunction(()=>/could not load/.test($('notice').textContent));
  assert.equal(await ev(()=>globeOn()),false);assert.equal(await p.locator('#world-view').getAttribute('aria-pressed'),'false');
 },
 async 'moving it is light work'({ev,enter}){
  await ev(company);await enter();
  const ms=await ev(()=>{const t=[];for(let i=0;i<40;i++){globe.k*=i<20?1.05:1/1.05;globe.x+=.3;globe.auto=false;const s=performance.now();drawGlobe();t.push(performance.now()-s)}return t.sort((a,b)=>a-b)[20]});
  assert.ok(ms<12,ms+' ms a frame');
 }
};
(async()=>{
 const failures=[],only=process.argv[2]||'';
 try{checkShapes()}catch(e){failures.push('shapes');console.log('FAILED · shapes\n  '+e.message.split('\n')[0])}
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000}),ev=(f,a)=>p.evaluate(f,a);
    await p.goto(url);await ready();
    const tap=a=>p.locator('[data-action="'+a+'"]:visible').first().click();
    await run({p,ev,tap,enter:async()=>{await tap('globe');await p.waitForFunction(()=>globeOn()&&!globeMove)},reload:async()=>{await p.reload();await ready()}});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,10).join('\n  ').slice(0,700))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('World view passed');
})();
