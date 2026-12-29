// Where the game is kept: large companies, the move from the old place, writes that are cut short, and browsers that fail.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
// Phones count two bytes for a character, so half of the five megabytes is all there is.
const phone=()=>{
 const set=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  let used=String(k).length+String(v).length;for(const key of Object.keys(this))if(key!==String(k))used+=key.length+this.getItem(key).length;
  if(this===localStorage&&used>2621440)throw new DOMException('full','QuotaExceededError');
  return set.call(this,k,v);
 };
};
// The page goes away before the browser gets to finish a write.
const cut=()=>{const begin=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,mode,...o){return mode==='readwrite'?{objectStore:()=>({put(){},delete(){}}),abort(){}}:begin.call(this,s,mode,...o)}};
const noDatabase=()=>{IDBFactory.prototype.open=()=>{throw new DOMException('no','InvalidStateError')}};
const company=cars=>{
 state.paused=true;state.balance=1e9;state.rides=1200;state.rank=9;state.milestone=99;state.zones=districts.map((_,i)=>i).slice(0,cars>200?undefined:6);state.depots=state.zones.map(zone=>({zone,tier:5}));
 for(const z of state.zones)state.ports[z]=8;initDemand();planCharging();deployCars(cars,1);for(let i=0;i<4;i++){for(const z of state.zones)state.queue[z]=Math.ceil(cars/state.zones.length);advance(15,false,true)}state.display.sound='Off';hud();
};
// Copies of this fleet in every other city.
const everywhere=()=>{
 const own=JSON.parse(JSON.stringify({...snapshot(),others:undefined}));state.others={};
 for(const c of cityList.slice(1)){
  const b={...initial(c.id),cars:own.cars,zones:[0,1],depots:own.depots.slice(0,2),dividend:300,trips:JSON.parse(JSON.stringify(own.trips))};
  for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
  // Their own stops are not known here, so every car sets off from the first one.
  for(const [i,t] of b.trips.entries())if(t.idle)t.idle[0]=0;else{const car=openCar(t);b.trips[i]={idle:[0,car.model||0,car.battery,0,0,0,0,false],was:t.car?.join('').slice(0,300)}}
  state.others[c.id]=b;
 }
};
const seen=()=>({city:state.city||0,balance:state.balance,cars:fleet.map(c=>[c.model||0,c.drop,c.battery]),others:Object.entries(state.others||{}).map(([id,b])=>[id,b.cars,JSON.stringify(b.trips).length]),game:state.gameId});
const settled=ev=>ev(()=>saveNow());
const checks={
 async 'a company far too large for local storage is kept whole'({p,ev,reload}){
  await p.addInitScript(phone);await reload();
  await ev(company,1300);await ev(everywhere);
  const size=await ev(()=>saveText(snapshot()).length);assert.ok(size>5.3e6,'Only '+size);
  assert.equal(await settled(ev),true);const before=await ev(seen);
  assert.equal(before.others.length,require('./cityData.cjs')().length-1);
  await reload();assert.deepEqual(await ev(seen),before);
  assert.ok(await ev(()=>Object.keys(localStorage).reduce((n,k)=>n+localStorage[k].length,0))<1000,'Local storage is still in use');
  // Between cities and back, with a reload on the way.
  await ev(()=>switchCity(3));assert.deepEqual(await ev(()=>[city().id,state.cars,state.others[0].cars]),[3,1301,1301]);
  await settled(ev);await reload();assert.deepEqual(await ev(()=>[city().id,fleet.length]),[3,1301]);
  await ev(()=>switchCity(0));assert.deepEqual((await ev(seen)).cars.map(c=>c[0]),before.cars.map(c=>c[0]));
  assert.doesNotMatch(await p.locator('#notice').innerText(),/storage/i);
 },
 async 'an older save moves over once it is safely written'({ev,reload,p}){
  await ev(company,60);await ev(everywhere);await settled(ev);const before=await ev(seen);
  await ev(async()=>{const text=saveText(snapshot());ready=false;await new Promise(done=>{const r=indexedDB.deleteDatabase('glide-games');r.onsuccess=done;r.onblocked=done;openStore().then(d=>d.close())});
   for(const k of Object.keys(localStorage))localStorage.removeItem(k);localStorage.setItem(saveKey,text);localStorage.setItem(damagedKey+'1','{"old":');});
  // The database refuses at first. The old copy has to stay until it works.
  const stuck=await p.context().newPage();await stuck.addInitScript(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){if(window.mended)return put.apply(this,a);throw Error('Not now')}});
  await stuck.goto(url);await stuck.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await stuck.evaluate(seen),before);await stuck.evaluate(()=>saveNow());
  assert.ok(await stuck.evaluate(()=>localStorage.getItem(saveKey)?.length>1e4));
  await stuck.evaluate(()=>{window.mended=true;return saveNow()});
  await stuck.waitForFunction(()=>localStorage.getItem(saveKey)===null&&!Object.keys(localStorage).some(k=>k.startsWith(damagedKey)));
  await stuck.close();await reload();assert.deepEqual(await ev(seen),before);
  assert.deepEqual(await ev(async()=>(await withGames('readonly',(g,s)=>s.getAllKeys())).filter(k=>String(k).startsWith('damaged')).length),1);
 },
 async 'leaving in the middle of a write loses nothing'({ev,reload}){
  await ev(company,40);await ev(everywhere);await settled(ev);
  await ev(cut);await ev(()=>{state.balance=777;window.dispatchEvent(new PageTransitionEvent('pagehide'))});
  await reload();assert.deepEqual(await ev(()=>[state.balance,fleet.length,state.others[4].cars]),[777,41,41]);
  // What was put aside at that moment never comes back over newer progress.
  await settled(ev);await ev(()=>{localStorage.setItem(lastKey,[state.gameId,state.saved-1,JSON.stringify({...state,balance:5,others:undefined})].join('\n'));state.balance=888});await reload();
  assert.equal(await ev(()=>state.balance),888);await settled(ev);assert.equal(await ev(()=>localStorage.getItem(lastKey)),null);
 },
 async 'a write that never ends does not hold up the next ones'({ev,reload,p}){
  await ev(company,20);await settled(ev);
  // Long waits pass quickly here.
  await ev(()=>{const wait=window.setTimeout;window.setTimeout=(f,ms,...a)=>wait(f,ms>=10000?300:ms,...a)});await ev(cut);
  assert.equal(await ev(()=>{state.balance=5150;return saveNow()}),true);
  assert.equal(await ev(()=>JSON.parse(localStorage.getItem(saveKey)).balance),5150);
  await ev(()=>{window.addEventListener('pagehide',e=>e.stopImmediatePropagation(),true);ready=false});
  await reload();assert.equal(await ev(()=>state.balance),5150);
  await p.waitForFunction(()=>localStorage.getItem(saveKey)===null);assert.equal(await ev(async()=>openSave(await readGame(state.gameId)).balance),5150);
 },
 async 'leaving right after a drive to another city keeps every car'({ev,reload}){
  await ev(company,40);await ev(everywhere);await settled(ev);const models=await ev(()=>fleet.map(c=>c.model||0));
  await ev(cut);await ev(async()=>{await switchCity(2);state.balance=4321;window.dispatchEvent(new PageTransitionEvent('pagehide'))});
  await reload();assert.deepEqual(await ev(()=>[state.balance,city().id]),[4321,2]);
  await ev(()=>switchCity(0));assert.deepEqual(await ev(()=>fleet.map(c=>c.model||0)),models);
 },
 async 'a city that cannot start sends you back to the one you left'({ev,p}){
  await ev(company,20);await ev(everywhere);await ev(()=>{state.balance=24680;state.others[2].trips[3]={rider:'Ann',drop:9999999,from:9999999,pickup:9999999}});
  await Promise.all([p.waitForNavigation(),ev(()=>{switchCity(2)})]);await p.waitForSelector('#loading',{state:'detached'});
  assert.deepEqual(await ev(()=>[city().id,state.balance,fleet.length,state.others[2].cars]),[0,24680,21,21]);
 },
 async 'a save writes only what changed'({ev}){
  await ev(company,300);await ev(everywhere);await settled(ev);
  const r=await ev(async()=>{const put=IDBObjectStore.prototype.put,out=[];let n=0;IDBObjectStore.prototype.put=function(v,...k){n+=JSON.stringify(v).length;return put.call(this,v,...k)};
   const go=async f=>{n=0;f();await saveNow();out.push(n)};
   await go(()=>{state.balance++});await go(()=>{const b=state.others[5];b.trips.push({idle:[3,0,1,0,0]});b.cars++});IDBObjectStore.prototype.put=put;return [...out,saveText(snapshot()).length,tripText(state.trips).length]});
  const [quiet,bought,whole,own]=r;assert.ok(quiet<own*1.6&&quiet<whole*.2,r.join());assert.ok(bought>quiet*1.4&&bought<quiet+own*1.6,r.join());
 },
 async 'writes that overlap keep every city'({ev}){
  await ev(company,20);await ev(everywhere);await settled(ev);
  // The first takes a city out, and the next puts the same city back.
  await ev(async()=>{const five=state.others[5];delete state.others[5];const first=writeGame();state.others[5]={...five,trips:[...five.trips]};await Promise.all([first,writeGame()])});
  assert.equal(await ev(async()=>openSave(await readGame(state.gameId)).others[5].trips.length),21);
  // A slow write that ends after the page was left keeps the newer note.
  await ev(async()=>{const first=writeGame();state.balance=1212;const begin=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(s,mode,...o){return mode==='readwrite'?{objectStore:()=>({put(){},delete(){}}),abort(){}}:begin.call(this,s,mode,...o)};saveLast();await first;await pause(50);IDBDatabase.prototype.transaction=begin});
  assert.ok(await ev(()=>localStorage.getItem(lastKey)?.includes('"balance":1212')));
  await ev(async()=>{const five=state.others[5];delete state.others[5];const first=writeGame();state.others[5]=five;const next=writeGame();await first;await Promise.all([next,writeGame()])});
  assert.equal(await ev(async()=>openSave(await readGame(state.gameId)).others[5].trips.length),21);
 },
 async 'many purchases in a row share their writes'({ev}){
  await ev(company,20);await settled(ev);
  const n=await ev(async()=>{let n=0;const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(k===state.gameId)n++;return put.call(this,v,k)};for(let i=0;i<40;i++){state.balance=1000+i;save();await pause(5)}await saveNow();IDBObjectStore.prototype.put=put;return n});
  assert.ok(n>=2&&n<8,n+' writes');
  assert.equal(await ev(async()=>openSave(await readGame(state.gameId)).balance),1039);
 },
 async 'cached maps make way for the game'({ev,p}){
  await ev(company,20);await settled(ev);await p.waitForFunction(async()=>(await (await caches.open('glide-maps')).keys()).length>0);
  const r=await ev(async()=>{const put=IDBObjectStore.prototype.put;let tries=0;IDBObjectStore.prototype.put=function(...a){if(!tries++)throw new DOMException('full','QuotaExceededError');return put.apply(this,a)};
   state.balance=31337;$('notice').replaceChildren();const ok=await saveNow();IDBObjectStore.prototype.put=put;return [ok,tries>1,await caches.has('glide-maps'),$('notice').textContent,openSave(await readGame(state.gameId)).balance]});
  assert.deepEqual(r,[true,true,false,'',31337]);
 },
 async 'a database that will not open never starts a new game'({ev,p,reload}){
  await ev(company,20);await ev(()=>{state.balance=65432});await settled(ev);const before=await ev(seen);
  const other=await p.context().newPage();await other.addInitScript(noDatabase);await other.goto(url);
  await other.waitForFunction(()=>/could not be opened/i.test($('loading')?.textContent));assert.equal(await other.evaluate(()=>ready),false);
  assert.ok(await other.locator('#loading button').isVisible());
  await other.close();await reload();assert.deepEqual(await ev(seen),before);
 },
 async 'a browser without a database keeps the game the old way'({browser}){
  const context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage();await p.addInitScript(noDatabase);
  const open=async f=>{await f();await p.waitForSelector('#loading',{state:'detached'})};
  await open(()=>p.goto(url));await p.evaluate(company,20);await p.evaluate(()=>{state.balance=2468;act('settings')});
  assert.equal(await p.evaluate(()=>saveNow()),true);assert.match(await p.locator('#panel').innerText(),/Autosave enabled/);const before=await p.evaluate(seen);
  await open(()=>p.reload());assert.deepEqual(await p.evaluate(seen),before);
  await Promise.all([p.waitForNavigation(),p.evaluate(()=>act('erase'))]);await p.waitForSelector('#loading',{state:'detached'});assert.equal(await p.evaluate(()=>state.cars),1);
  await context.close();
 },
 async 'progress made with an older version is not lost'({ev,reload,p}){
  // Offline, a phone can still open an older copy of the game, which knows only the old place.
  await ev(company,20);await settled(ev);
  await ev(()=>{const s=JSON.parse(saveText(snapshot()));s.balance=11111;ready=false;localStorage.setItem(saveKey,JSON.stringify(s))});
  await reload();assert.equal(await ev(()=>state.balance),11111);await settled(ev);
  await ev(()=>{const s={...initial(),gameId:4242,gameName:'Game 9',rides:55,balance:99};ready=false;localStorage.setItem(saveKey,JSON.stringify(s))});
  await reload();assert.equal(await ev(()=>state.balance),11111);
  assert.deepEqual(await ev(async()=>(await listGames()).map(g=>[g.id,g.balance])),[[4242,99]]);
  await p.waitForFunction(()=>localStorage.getItem(saveKey)===null);
 },
 async 'nothing works and the game says so once, but goes on'({ev,p}){
  await ev(company,20);await settled(ev);
  const said=()=>p.locator('#notice .toast').allInnerTexts();
  await ev(()=>{window.fix=[Storage.prototype.setItem,IDBObjectStore.prototype.put];Storage.prototype.setItem=IDBObjectStore.prototype.put=()=>{throw new DOMException('full','QuotaExceededError')};$('notice').replaceChildren();return saveNow()});
  assert.match((await said()).join(),/storage full.*not saved/i);
  await ev(()=>{$('notice').replaceChildren();return saveNow()});assert.deepEqual(await said(),[]);
  await ev(()=>act('settings'));assert.match(await p.locator('#panel').innerText(),/Download my game|Storage full/i);await ev(()=>sheet.close());
  // Another city is still a tap away.
  await ev(()=>switchCity(1));assert.equal(await ev(()=>city().id),1);
  await ev(()=>{[Storage.prototype.setItem,IDBObjectStore.prototype.put]=window.fix;return saveNow()});assert.equal(await ev('storeOK'),true);
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2]||'',failures=[];
 const queue=Object.entries(checks).filter(([n])=>n.includes(only));
 const worker=async()=>{
  for(let next;next=queue.shift();){
   const [name,run]=next,context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage(),errors=[];
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
   try{
    if(process.env.GLIDE_HTML)await context.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:20000});
    await p.goto(url);await ready();
    const late=new Promise((_,fail)=>setTimeout(fail,80000,Error('Took too long')).unref());
    await Promise.race([late,run({p,browser,ev:(f,a)=>p.evaluate(f,a),reload:async()=>{await p.reload();await ready()}})]);
    assert.deepEqual(errors,[]);
   }catch(e){failures.push(name);console.log('FAILED · '+name+'\n  '+e.message.split('\n').slice(0,9).join('\n  ').slice(0,700))}
   await context.close();
  }
 };
 await Promise.all([worker(),worker(),worker(),worker()]);await browser.close();
 if(failures.length){console.log(failures.length+' checks failed');process.exit(1)}
 console.log('Large companies, moving over, interrupted writes and failing browsers passed');
})();
