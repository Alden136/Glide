// Color schemes: readable in every light, chosen in the settings, kept in the save.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2,3];state.balance=2e6;for(const z of state.zones)state.ports[z]=4;
 state.depots.push({zone:0,tier:3});state.levels[24]=2;state.rank=3;state.rewarded=3;initDemand();planCharging();deployCars(30,1);advance(100,false,true);recenter();hud();save();
};
const at=h=>{state.clock=((h-9+24)%24)*15+1;drawMap();hud();return [groundColor(),getComputedStyle(document.documentElement).getPropertyValue('--ground'),document.querySelector('meta[name=theme-color]').content]};
const checks={
 async 'every scheme can be read by day, at dusk and at night'({ev}){
  const bad=await ev(()=>{
   const bad=[];
   const check=(name,l)=>{
    for(const back of ['ground','row','deep'])for(const ink of ['text','soft','sun','mint','alert'])if(contrast(l[back],l[ink])<4.5)bad.push([name,ink,back,contrast(l[back],l[ink]).toFixed(2)].join(' '));
    if(contrast(l.glow,l.text)<4.5)bad.push(name+' header');
    for(const back of ['sun','mint','alert','paper'])if(contrast(l[back],l.ink)<4.5)bad.push(name+' ink on '+back);
   };
   for(const name of Object.keys(schemes))for(const light of [0,1,2])check(name+light,pageLook(name,light));
   for(const p of [...paints,...cityPaints])check('car '+p[0],carLook(p[0]));
   return bad});
  assert.deepEqual(bad,[]);
 },
 async 'streets, water, parks and highways can be told from the ground'({ev}){
  const bad=await ev(()=>{const bad=[],far=(a,b)=>Math.hypot(...rgbOf(a).map((v,i)=>v-rgbOf(b)[i]));
   for(const name of Object.keys(schemes))if(name!=='taxi')for(const light of [0,1,2]){
    const m=mapLook(name,light);
    for(const [k,least] of [['water',50],['green',34],['edge',120]])if(far(m.ground,m[k])<least)bad.push([name,light,k,Math.round(far(m.ground,m[k]))].join(' '));
    if(far(m.ground,m.streets[2])<30||far(m.streets[6],m.streets[2])<70)bad.push(name+light+' streets');
   }
   return bad});
  assert.deepEqual(bad,[]);
 },
 async 'the border of your area stands out from every street'({ev}){
  const bad=await ev(()=>{const bad=[],far=(a,b)=>Math.hypot(...rgbOf(a).map((v,i)=>v-rgbOf(b)[i]));
   for(const name of Object.keys(schemes))if(name!=='taxi')for(const light of [0,1,2]){
    const m=mapLook(name,light),near=Math.min(...m.streets.map(s=>far(m.edge,s)));
    if(near<85)bad.push([name,light,'close to a street',Math.round(near)].join(' '));
    if(contrast(m.edge,m.ground)<4.2)bad.push([name,light,'dim',contrast(m.edge,m.ground).toFixed(1)].join(' '));
    for(const s of m.streets)if(brightness(s)>brightness(m.edge)*.75)bad.push([name,light,'street as bright',s].join(' '));
   }
   return bad});
  assert.deepEqual(bad,[]);
 },
 async 'no scheme has neon colors'({ev}){
  const loud=await ev(()=>{const strong=hex=>{const v=rgbOf(hex);return (Math.max(...v)-Math.min(...v))/255};
   return Object.keys(schemes).filter(n=>n!=='taxi').flatMap(n=>[0,1,2].flatMap(l=>[...Object.values(mapLook(n,l)).flat(),...Object.values(pageLook(n,l))])).filter(h=>strong(h)>.72)});
  assert.deepEqual(loud,[]);
 },
 async 'map and menus follow the light together'({ev,p}){
  await ev(company);
  const [day,dusk,night]=[await ev(at,12),await ev(at,18),await ev(at,23)];
  for(const i of [0,1,2])assert.equal(new Set([day[i],dusk[i],night[i]]).size,3,'Part '+i);
  await ev(()=>act('settings'));await p.locator('[data-display=colors]').selectOption('Always night');await ev(()=>act('close'));
  assert.deepEqual(await ev(at,12),night);
 },
 async 'a scheme is chosen in the settings, and stays after a reload'({ev,p}){
  await ev(company);await ev(at,12);const was=await ev(()=>[mapTone.ground,rate(),demand(1)]);
  assert.equal(await ev(()=>schemeName()),'sky');
  await ev(()=>act('settings'));assert.equal(await p.locator('.scheme').count(),await ev(()=>Object.keys(schemes).length));
  assert.equal(await p.locator('.scheme.chosen').innerText(),'Sky');
  const seen=new Set([was[0]]);
  for(const name of ['Ocean','Forest','Berry','Canyon','Taxi']){
   await p.locator('.scheme',{hasText:name}).click();
   assert.equal(await p.locator('.scheme.chosen').innerText(),name);assert.equal(await p.locator('.scheme[aria-pressed=true]').count(),1);
   seen.add(await ev(()=>groundColor()));
   assert.equal(await ev(()=>getComputedStyle(sheet).backgroundColor),await ev(()=>{const e=document.createElement('i');e.style.color=pageLook(schemeName(),lightNow()).ground;document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c}),name);
  }
  assert.equal(seen.size,6);assert.deepEqual(await ev(()=>[rate(),demand(1)]),was.slice(1),'Only the look changes');
  await p.locator('.scheme',{hasText:'Berry'}).click();await ev(()=>{act('close');return saveNow()});
  await p.reload();await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>[state.display.scheme,document.documentElement.dataset.scheme]),['berry','berry']);
 },
 async 'a save without a scheme, or with an unknown one, gets Sky'({ev}){
  assert.deepEqual(await ev(()=>[undefined,'toString','pink'].map(v=>{state.display.scheme=v;return schemeName()})),['sky','sky','sky']);
 },
 async 'the painted streets wear the scheme'({ev,p}){
  await ev(company);
  await ev(()=>{const own=CanvasRenderingContext2D.prototype,stroke=own.stroke;window.seen=new Set();own.stroke=function(...a){seen.add(this.strokeStyle);return stroke.apply(this,a)};
   state.display.scheme='berry';state.display.colors='Always night';drawMap()});
  await p.waitForFunction(()=>seen.has(mapTone.streets[6])&&seen.has(mapTone.edge));
  const r=await ev(()=>{return [mapTone.edge,mapTone.streets[6],mapTone.water].map(c=>seen.has(c)).concat(seen.has('#ffc814'),seen.has('#1dffb1'))});
  assert.deepEqual(r,[true,true,true,false,false]);
 },
 async 'the page of a car takes its color, and gives it back'({ev}){
  await ev(company);
  const r=await ev(()=>{const back=()=>getComputedStyle(sheet).getPropertyValue('--ground')+getComputedStyle(document.querySelector('.keys')).getPropertyValue('--sun');
   act('garage');const list=back(),out=[];act('buy');for(let i=0;i<6;i++){act('model-'+i);out.push(back())}act('cars');const after=back();act('buy');act('close');
   return {own:new Set(out).size,same:after===getComputedStyle(document.documentElement).getPropertyValue('--ground')+getComputedStyle(document.documentElement).getPropertyValue('--sun'),closed:back()===after}});
  assert.deepEqual(r,{own:6,same:true,closed:true});
 },
 async 'the rings show the busy cars, the battery and the next reward'({ev}){
  await ev(company);
  const r=await ev(()=>{const ring=q=>parseFloat(document.querySelector(q).style.getPropertyValue('--share'));
   for(const c of fleet)c.battery=.44;hud();lastClock=-1;refreshClock(true);
   const busy=fleet.filter(c=>!c.waiting&&!c.power).length;
   return [Math.abs(ring('#dispatch')-100*busy/fleet.length)<1,Math.round(ring('.battery')),Math.abs(ring('#mission')-100*state.rides/rewards[state.milestone][0])<1]});
  assert.deepEqual(r,[true,44,true]);
 }
};
(async()=>{
 const failures=[],browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),queue=Object.entries(checks);
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
    await run({p,ev:(f,a)=>p.evaluate(f,a)});assert.deepEqual(errors,[]);console.log('ok · '+name);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,12).join('\n  '))}
   await context.close();
  }
 }
 await Promise.all([worker(),worker(),worker()]);await browser.close();
 console.log(failures.length?failures.length+' failed':'All color scheme checks passed');process.exit(failures.length?1:0);
})();
