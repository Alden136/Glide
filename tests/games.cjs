// Several games side by side: starting, switching, naming, deleting and adding one from a file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const url='http://127.0.0.1:3000/',folder=fs.mkdtempSync(path.join(os.tmpdir(),'glide-'));
process.on('exit',()=>fs.rmSync(folder,{recursive:true,force:true}));
const company=ev=>ev(()=>{state.paused=true;state.balance=54321;state.rides=1200;state.milestone=5;state.zones=[0,1,2];state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(20,1);state.balance=54321;state.display.sound='Off';hud();save()});
const summary=()=>({balance:state.balance,cars:state.cars,zones:state.zones,rides:state.rides,sound:state.display.sound,fleet:fleet.map(c=>[c.model||0,c.drop])});
const checks={
 async 'a new game starts fresh and the old one waits'({ev,p,games,go}){
  await company(ev);const before=await ev(summary);
  await games();assert.match(await p.locator('#panel').innerText(),/21 cars/);
  await go('newgame');
  assert.deepEqual(await ev(()=>[state.cars,state.balance,state.zones,state.rides,state.display.sound]),[1,1250,[0],0,'Off']);
  await games();const text=await p.locator('#panel').innerText();
  assert.match(text,/Game 1/);assert.match(text,/21 cars/);assert.match(text,/\$54,321/);assert.equal(await p.locator('#game-name').inputValue(),'Game 2');
  await go('playgame');assert.deepEqual(await ev(summary),before);
  // Each game is listed once.
  await games();assert.equal(await p.locator('[data-action^=playgame]').count(),1);assert.equal(await p.locator('#game-name').inputValue(),'Game 1');
  await go('playgame');assert.equal(await ev(()=>state.cars),1);
 },
 async 'games keep going on their own after a reload'({ev,reload,games,go}){
  await company(ev);await games();await go('newgame');
  await ev(()=>{state.paused=true;state.balance=777;save()});await reload();
  assert.deepEqual(await ev(()=>[state.balance,state.cars]),[777,1]);
  await games();await go('playgame');assert.equal(await ev(()=>state.balance),54321);
  await games();await go('playgame');assert.equal(await ev(()=>state.balance),777);
 },
 async 'a waiting game earns while you are away from it'({ev,games,go}){
  await company(ev);await ev(()=>{state.paused=false});await games();await go('newgame');
  await ev(async()=>{const id=(await listGames())[0].id,s=openSave(await readGame(id));s.saved=Date.now()-600e3;await storeGame(s)});
  await games();await go('playgame');
  const [seconds,balance]=await ev(()=>[state.awayReport?.seconds,state.balance]);assert.ok(Math.abs(seconds-600)<30,'settled '+seconds);assert.ok(balance>54321);
 },
 async 'names can be changed and stay safe'({ev,p,games,go,reload}){
  await company(ev);await games();await p.fill('#game-name','<b>Big "one"</b> with a very long name');await p.locator('#game-name').press('Enter');
  const name=await ev(()=>state.gameName);assert.ok(!/[<>&"]/.test(name)&&name.length<=24&&/Big/.test(name),name);
  await reload();assert.equal(await ev(()=>state.gameName),name);
  await games();await go('newgame');await games();assert.ok((await p.locator('#panel').innerText()).includes(name));
  await p.fill('#game-name','  ');await p.locator('#game-name').press('Enter');assert.equal(await p.locator('#game-name').inputValue(),'Game 1');
  await ev(async()=>{state.rank=1;state.balance=1e6;await switchCity(1)});assert.equal(await ev(()=>state.gameName),'Game 1');assert.ok(await ev(()=>state.gameId>0));
 },
 async 'deleting asks first and only removes that game'({ev,p,games,go}){
  await company(ev);await games();await go('newgame');await games();
  await p.locator('[data-action^=dropgame]').click();assert.match(await p.locator('#panel').innerText(),/Game 1/);
  assert.equal(await ev(async()=>(await listGames()).length),1);
  await p.locator('[data-action=games]').last().click();await p.locator('[data-action^=dropgame]').click();
  await p.locator('[data-action^=deletegame]').click();await p.waitForFunction(()=>menu==='games');
  assert.equal(await p.locator('[data-action^=playgame]').count(),0);assert.deepEqual(await ev(async()=>[(await listGames()).length,state.cars]),[0,1]);
 },
 async 'resetting leaves the other games alone'({ev,p,games,go,settle}){
  await company(ev);await games();await go('newgame');await ev(()=>{state.balance=5e5;save();act('reset')});
  await settle(()=>p.locator('[data-action=erase]').click());
  assert.deepEqual(await ev(()=>[state.balance,state.gameName]),[1250,'Game 2']);await games();await go('playgame');assert.equal(await ev(()=>state.cars),21);
 },
 async 'a file can be added as another game'({ev,p,games,go,settle}){
  await company(ev);const text=await ev(()=>JSON.stringify({game:'glide',format:1,save:snapshot()}));
  await ev(()=>{state.balance=99;save()});const file=path.join(folder,'one.json');fs.writeFileSync(file,text);
  await ev(()=>act('transfer'));await p.locator('#save-file').setInputFiles(file);await settle(()=>p.locator('[data-action=addsave]').click());
  assert.equal(await ev(()=>state.balance),54321);assert.equal(await ev(()=>state.gameName),'Game 2');
  await games();await go('playgame');assert.equal(await ev(()=>state.balance),99);
 },
 async 'replacing with a file from another game leaves that game alone'({ev,p,games,go,settle}){
  await company(ev);const text=await ev(()=>JSON.stringify({game:'glide',format:1,save:snapshot()}));const file=path.join(folder,'two.json');fs.writeFileSync(file,text);
  await games();await go('newgame');await ev(()=>act('transfer'));await p.locator('#save-file').setInputFiles(file);await settle(()=>p.locator('[data-action=loadsave]').click());
  assert.equal(await ev(()=>state.cars),21);await games();assert.equal(await p.locator('[data-action^=playgame]').count(),1);
 },
 async 'two very large games fit'({ev,games,go}){
  await company(ev);
  await ev(async()=>{state.filler='x'.repeat(3.9e6);if(!await saveNow())throw Error('Does not fit alone')});
  await games();await go('newgame');await ev(async()=>{state.filler='y'.repeat(3.9e6);if(!await saveNow())throw Error('Does not fit')});
  await games();await go('playgame');assert.equal(await ev(()=>state.filler[0]+state.filler.length),'x3900000');
  await games();await go('playgame');assert.equal(await ev(()=>state.filler[0]+state.filler.length),'y3900000');
 },
 async 'a failure on the way changes nothing'({ev,p,games}){
  await company(ev);const before=await ev(summary);
  await ev(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=()=>{throw Error('Full')};window.fix=()=>IDBObjectStore.prototype.put=put});
  await games();await p.locator('[data-action=newgame]').click();await p.waitForTimeout(400);
  assert.match(await p.locator('#notice').innerText(),/storage/i);assert.deepEqual(await ev(summary),before);assert.ok(await ev(()=>ready&&saveNow()));
  await ev(async()=>{fix();await saveNow();const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(Number.isFinite(k)&&k!==state.gameId)throw Error('Quota');return put.call(this,v,k)}});
  await p.locator('[data-action=newgame]').click();await p.waitForTimeout(400);
  assert.deepEqual(await ev(summary),before);await games();assert.equal(await p.locator('[data-action^=playgame]').count(),0);
 },
 async 'a game that cannot start gives the last one back'({ev,p,games,errors}){
  await company(ev);const before=await ev(summary);
  await games();await p.evaluate(()=>act('newgame')).catch(()=>{});await p.waitForFunction(()=>typeof state!=='undefined'&&ready&&state.cars===1);
  await ev(async()=>{const g=(await listGames())[0],bad={...initial(),gameId:12345,gameName:'Broken',zones:[9999]};await storeGame(bad);return g});
  await ev(()=>{state.balance=4242;save();window.before=true;act('games')});await p.locator('[data-action=playgame-12345]').click();
  await p.waitForFunction(()=>typeof state!=='undefined'&&ready&&!window.before&&state.balance===4242,null,{timeout:15000});
  assert.match(await p.locator('#notice').innerText(),/could not start/i);
  await games();assert.equal(await p.locator('[data-action^=playgame]').count(),2);errors.splice(0);
  await p.locator('.game',{hasText:'21 cars'}).locator('[data-action^=playgame]').click();await p.waitForFunction(()=>typeof state!=='undefined'&&ready&&state.cars===21);assert.deepEqual(await ev(summary),before);
 },
 async 'the page fits every width'({ev,p,games,go}){
  await company(ev);await games();await p.fill('#game-name','A name of twenty-four ch');await p.locator('#game-name').press('Enter');await go('newgame');
  for(const w of [320,390,768,1280]){await p.setViewportSize({width:w,height:800});await games();await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('#panel')));
   assert.ok(await ev(()=>sheet.scrollWidth<=sheet.clientWidth+1),w+' overflows');for(const b of await p.locator('#panel .game button').all()){const r=await b.boundingBox();assert.ok(r.height>=40&&r.width>=40,w+' small button')}}
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),failures=[],only=process.argv[2]||'';
 const queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000}),ev=(f,a)=>p.evaluate(f,a);
    const settle=async f=>{await Promise.all([p.waitForNavigation(),f()]);await ready();await p.waitForFunction(()=>ready)};
    await p.goto(url);await ready();
    await run({p,ev,errors,settle,reload:async()=>{await p.reload();await ready()},
     games:async()=>{await ev(()=>{act('games')});await p.locator('#panel [data-action=newgame]').waitFor()},
     go:a=>settle(()=>p.locator('#panel [data-action^='+a+']').first().click())});
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,8).join('\n  ').slice(0,600))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Starting, switching, naming, deleting and adding games passed');
})();
