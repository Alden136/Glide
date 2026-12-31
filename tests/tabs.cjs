// Moving between tabs slides the page, and only then.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.rides=1200;state.milestone=5;state.zones=[0,1,2,8];state.balance=5e6;state.depots.push({zone:0,tier:3});
 initDemand();planCharging();deployCars(12,1);recenter();hud();save();
};
// Do something, then read the slides it started before the next frame.
const slides=a=>{
 act(a);
 const moving=document.getAnimations().filter(m=>m.id==='tab'),pages=moving.filter(m=>m.effect.target.closest('.body')&&!m.effect.target.matches('.pill'));
 const pill=moving.find(m=>m.effect.target.matches('.pill')),x=m=>parseFloat(m.effect.getKeyframes()[0].translate)||0;
 return {menu,count:pages.length,side:pages.length?Math.sign(x(pages[0])):null,pill:pill?Math.sign(x(pill)):null,longest:Math.max(0,...moving.map(m=>m.effect.getComputedTiming().endTime)),
  strip:pages.some(m=>m.effect.target.matches('.switch,.tabs'))};
};
const still=()=>!document.getAnimations().some(m=>m.id==='tab');
const checks={
 async 'small tabs slide the way you go'({ev}){
  await ev(company);await ev(()=>act('buy'));assert.ok(await ev(still),'Opening a panel has its own animation');
  for(const [a,side] of [['cars',1],['depots',1],['cars',-1],['buy',-1],['depots',1]]){
   const r=await ev(slides,a);assert.ok(r.count>0,a);assert.equal(r.side,side,a+' page');assert.equal(r.pill,-side,a+' highlight starts at the old tab');assert.equal(r.strip,false,'The tabs stay put');
   assert.ok(r.longest<=400,'Took '+r.longest);
  }
  await ev(()=>act('expand'));assert.equal((await ev(slides,'demand')).side,1);assert.equal((await ev(slides,'expand')).side,-1);
  await ev(()=>act('upgrades'));assert.equal((await ev(slides,'tab-3')).side,1);assert.equal((await ev(slides,'tab-1')).side,-1);assert.equal((await ev(slides,'best')).pill,1);
 },
 async 'the highlight starts and ends on the tabs'({ev,p}){
  await ev(company);await ev(()=>act('buy'));
  const r=await ev(()=>{
   const old=sheet.querySelector('.switch .chosen').getBoundingClientRect();act('depots');
   for(const e of sheet.querySelectorAll('.chosen'))if(getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)')throw Error('Two highlights');
   const tab=sheet.querySelector('.switch .chosen'),fade=tab.getAnimations().find(m=>m.id==='tab');fade.pause();fade.currentTime=0;
   if(getComputedStyle(tab).color!==getComputedStyle(sheet.querySelector('[data-action=cars]')).color)throw Error('Label hidden until the highlight arrives');fade.play();
   const pill=sheet.querySelector('.pill'),m=pill.getAnimations()[0];m.pause();m.currentTime=0;
   const from=pill.getBoundingClientRect();m.currentTime=m.effect.getComputedTiming().endTime-.01;const to=pill.getBoundingClientRect(),now=sheet.querySelector('.switch .chosen').getBoundingClientRect();m.play();
   return [[old.left,from.left],[old.width,from.width],[now.left,to.left],[now.top,to.top],[now.height,to.height]];
  });
  for(const [a,b] of r)assert.ok(Math.abs(a-b)<1.5,JSON.stringify(r));
  await p.waitForFunction(still);
  assert.equal(await p.locator('.pill').count(),0,'Nothing is left behind');
  assert.notEqual(await ev(()=>getComputedStyle(sheet.querySelector('.switch .chosen')).backgroundColor),'rgba(0, 0, 0, 0)');
 },
 async 'the bottom keys slide between sections'({ev}){
  await ev(company);await ev(()=>act('garage'));
  for(const [a,side] of [['research',1],['upgrades',1],['report',1],['research',-1],['expand',-1],['garage',-1]])assert.equal((await ev(slides,a)).side,side,a);
  // Going into a page moves forward and its back arrow moves back.
  await ev(()=>act('demand'));assert.equal((await ev(slides,'district-8')).side,1);assert.equal((await ev(slides,'demand')).side,-1);
 },
 async 'buying and refreshing never slide'({ev}){
  await ev(company);
  for(const [open,...then] of [['upgrades','level-0','pick-1'],['buy','more','purchase','buy'],['district-8','perk-0','perk-1','port-8'],['report','report']]){
   await ev(()=>sheet.open&&act('close'));await ev(a=>act(a),open);
   for(const a of then){const r=await ev(slides,a);if(open==='upgrades'&&a==='pick-1')continue;assert.equal(r.count+(r.pill?1:0),0,open+' then '+a)}
  }
 },
 async 'fast taps end on the last tab'({ev,p}){
  await ev(company);await p.locator('.keys [data-action=garage]').click();
  await ev(()=>{for(const a of ['cars','depots','buy','upgrades','tab-2','tab-4','best','report','expand','demand'])act(a)});
  assert.equal(await ev(()=>menu),'demand');await p.waitForFunction(still);
  assert.deepEqual(await ev(()=>[sheet.querySelector('.switch .chosen').textContent,document.querySelectorAll('.pill').length,sheet.scrollLeft,[...sheet.querySelectorAll('.body>*')].every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).translate==='none')]),['My districts',0,0,true]);
 },
 async 'nothing moves with Save battery or reduced motion'({ev,p}){
  await ev(company);await ev(()=>{state.display.performance=true;act('buy')});
  assert.equal((await ev(slides,'cars')).count,0);assert.equal(await p.locator('.pill').count(),0);
  assert.equal(await ev(()=>{act('report');return document.getAnimations().filter(m=>m.effect.target.closest('.keys')).length}),0,'Keys');await ev(()=>act('buy'));
  await ev(()=>{state.display.performance=false});await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal((await ev(slides,'depots')).count,0);assert.equal(await p.locator('.pill').count(),0);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
    await check({p,ev:(f,arg)=>p.evaluate(f,arg)});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,8).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Tab transitions passed');
})().catch(e=>{console.error(e);process.exit(1)});
