// Sleep gaps, typed quantities, damaged saves, second tabs and car limits.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/',hours=3600e3;
const checks={
 async 'a car with no way to a charger never blocks the save'({p,ev}){
  // District 7 does not touch the others, so its streets lead to no charger.
  const stranded=await ev(()=>{
   state.paused=true;state.rides=1000;state.zones=[0,1,2,7];state.depots.push({zone:0,tier:3});initDemand();planCharging();deployCars(10,1);
   const at=districts[7].stationIds[0];for(const c of fleet.slice(1,4)){clearJourney(c);c.drop=c.from=at;delete c.idle;sendToStation(c)}
   save();return fleet.slice(1,4).map(c=>[c.power,c.station,c.drop]);
  });
  for(const [power,station,drop] of stranded)assert.ok(power&&station>=0&&drop>=0,JSON.stringify(stranded));
  // Saves written before this was fixed hold cars with no station at all.
  await ev(()=>{const s=JSON.parse(saveText(snapshot()));for(const i of [1,2,3])Object.assign(s.trips[i],{power:'queue',station:null,drop:null,toStation:null,pathIds:[districts[7].stationIds[i]]});
   delete s.trips[1].station;delete s.trips[1].drop;ready=false;return storeGame(s)});
  await p.reload();await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('loading'));
  assert.ok(await ev(()=>{state.paused=false;advance(300,false,true);return fleet.length===11&&fleet.every(c=>!c.power||stops[c.drop])}));
 },
 async 'a sleep gap on screen settles like time away'({ev,p}){
  for(const speed of [1,4]){
   const start=await ev(([speed,gap])=>{
    state.speed=speed;const start=state.clock;
    prev=Date.now()-gap;tick(Date.now());return start;
   },[speed,12*hours]);
   await p.waitForFunction(()=>ready,null,{timeout:20000});
   const seconds=await ev('state.clock')-start;
   assert.ok(Math.abs(seconds-28800)<5,speed+'× simulated '+seconds+' seconds');
  }
  const report=await ev(()=>state.awayReport?.seconds);
  assert.equal(report,28800);
 },
 async 'short frame gaps keep the chosen speed'({ev}){
  const seconds=await ev(()=>{
   state.speed=4;const start=state.clock;
   prev=Date.now()-2000;tick(Date.now());
   return state.clock-start;
  });
  assert.ok(Math.abs(seconds-8)<1,'simulated '+seconds);
 },
 async 'a sleep gap while paused earns nothing'({ev}){
  const change=await ev(gap=>{
   state.paused=true;const start=state.clock;
   prev=Date.now()-gap;tick(Date.now());
   return state.clock-start;
  },12*hours);
  assert.equal(change,0);
 },
 async 'a large fleet settles a sleep gap once'({ev,p}){
  await ev(()=>{state.depots.push({zone:0,tier:4});deployCars(150,0);hud()});
  const start=await ev(gap=>{
   const start=state.clock;state.speed=4;
   prev=Date.now()-gap;tick(Date.now());return start;
  },600e3);
  await p.waitForFunction(()=>ready&&!document.querySelector('.catchup'),null,{timeout:20000});
  const seconds=await ev('state.clock')-start;
  assert.ok(seconds>=600&&seconds<640,'simulated '+seconds);
 },
 async 'autosave after waking keeps the unsettled gap'({ev}){
  // A timer can fire before the first animation frame after sleep.
  const age=await ev(async gap=>{
   await saveNow();prev=Date.now()-gap;await saveNow();
   return Date.now()-openSave(await readGame(state.gameId)).saved;
  },2*hours);
  assert.ok(Math.abs(age-2*hours)<1000,'saved time was '+age+' ms old');
 },
 async 'one click sells the typed quantity'({ev,p,press}){
  await stock(ev);await ev(()=>openSale());
  const input=p.locator('#sale-qty');
  await input.fill('5');
  assert.match(await p.locator('[data-action=sell]').innerText(),/^Sell 5 /);
  await press('sell');
  assert.equal(await ev('state.cars'),296);
 },
 async 'a sale closes when every idle car is booked while typing'({ev,p}){
  await stock(ev);await ev(()=>openSale());
  const input=p.locator('#sale-qty');
  await input.fill('5');
  await ev(()=>{for(const c of fleet)c.waiting=false});
  await input.fill('6');
  assert.match(await p.locator('#panel').innerText(),/No spare idle cars/);
 },
 async 'one click buys the typed quantity'({ev,p,press}){
  await stock(ev);await ev(()=>act('bulk'));
  await p.locator('input[data-batch=qty]').fill('7');
  assert.match(await p.locator('[data-action=applybatch]').innerText(),/^Buy 7 /);
  await press('applybatch');
  assert.equal(await ev('state.cars'),308);
 },
 async 'typing keeps focus and clamps on exit'({ev,p}){
  await stock(ev);await ev(()=>openSale());
  const input=p.locator('#sale-qty'),max=await ev('saleLimit()');
  await input.click();await input.press('ControlOrMeta+a');
  await p.keyboard.type('12');
  assert.deepEqual(await ev(()=>[document.activeElement.id,sale.qty]),['sale-qty',12]);
  await input.fill('99999');await input.blur();
  assert.equal(await input.inputValue(),String(max));
  await input.fill('');await input.blur();
  assert.equal(await input.inputValue(),'1');
 },
 async 'typing a quantity cannot enable an unaffordable order'({ev,p}){
  await stock(ev);await ev(()=>{act('bulk');state.balance=batchQuote().cost+100;act('bulk')});
  const buy=p.locator('[data-action=applybatch]');
  assert.ok(await buy.isEnabled());
  await p.locator('input[data-batch=qty]').fill('200');
  assert.ok(await buy.isDisabled());
 },
 async 'a damaged save is kept'({ev,p,reload}){
  const damaged='{"balance":987654,"cars":';
  await ev(onlyHere,damaged);await reload();
  await p.waitForFunction(()=>/could not be read.*copy kept/i.test($('notice').textContent));
  assert.deepEqual(await ev(copies),[damaged]);assert.equal(await ev(()=>localStorage.getItem(saveKey)),null);
  assert.equal(await ev(kept,'cars'),1);
  await reload();
  assert.deepEqual(await ev(copies),[damaged]);
 },
 async 'a damaged save survives when no copy can be made'({ev,p,reload}){
  const damaged='{"balance":987654,"cars":';
  await ev(onlyHere,damaged);
  await p.addInitScript(()=>{
   IDBObjectStore.prototype.put=()=>{throw Error('Quota')};
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key!=='glide-denver-v1')throw Error('Quota');
    write.call(this,key,value);
   };
  });
  await reload();
  assert.deepEqual(await ev(async()=>[await saveNow(),localStorage.getItem(saveKey)]),[false,damaged]);
  assert.match(await p.locator('#notice').innerText(),/autosave off|not saved/i);
 },
 async 'valid JSON with missing game fields is backed up'({ev,reload}){
  const partial='{"cars":12,"balance":2000}';
  await ev(onlyHere,partial);await reload();await ev(()=>saveNow());
  assert.deepEqual(await ev(()=>fleet.length),1);assert.deepEqual(await ev(copies),[partial]);
 },
 async 'a game the database cannot give back whole stays in the list'({ev,p,reload}){
  await ev(async()=>{state.paused=true;state.others={1:{...initial(1),trips:[null]}};await saveNow();ready=false;await withGames('readwrite',(games,saves)=>saves.delete(cityKeys(state.gameId)))});
  const id=await ev(()=>state.gameId);await reload();
  await p.waitForFunction(()=>/could not be read.*copy kept/i.test($('notice').textContent));
  assert.notEqual(await ev(()=>state.gameId),id);assert.deepEqual(await ev(async()=>(await listGames()).map(g=>g.id)),[id]);
  await reload();assert.equal(await ev(()=>fleet.length),1);assert.doesNotMatch(await p.locator('#notice').innerText(),/could not/i);
 },
 async 'an unreadable replacement restores the previous game'({ev,p}){
  // Failing to queue the notification must not undo a successful restore.
  await p.addInitScript(()=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='glide-denver-v1-restored')throw Error('Quota');
    return write.call(this,k,v);
   };
  });
  // Both copies as an older version of the game left them.
  await ev(()=>{state.paused=true;state.balance=23890;localStorage.setItem(previousKey,saveText(snapshot()))});await ev(onlyHere,'null');
  await p.reload();
  await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('loading'));
  assert.deepEqual(await ev(()=>[state.balance,localStorage.getItem(previousKey)]),[23890,null]);
 },
 async 'a blocked rollback keeps the previous game for a retry'({ev,p}){
  await ev(async()=>{
   state.paused=true;state.balance=92831;await saveNow();ready=false;
   await withGames('readwrite',(games,saves)=>{saves.put(packGame(snapshot()),'previous');saves.put('{}',state.gameId)});
  });
  await p.addInitScript(()=>{
   const write=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=function(...a){
    if(!sessionStorage.retried){sessionStorage.retried='1';throw Error('Quota')}
    return write.apply(this,a);
   };
  });
  await p.reload();
  await p.waitForFunction(()=>/storage/.test(document.getElementById('loading')?.textContent));
  assert.ok(await ev(()=>withGames('readonly',(games,saves)=>saves.getKey('previous'))));
  await p.reload();
  await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('loading'));
  assert.equal(await ev(()=>state.balance),92831);
 },
 async 'a rejected reset leaves the original save intact'({ev}){
  assert.deepEqual(await ev(async()=>{
   state.paused=true;state.balance=76543;await saveNow();
   const write=IDBObjectStore.prototype.put;
   IDBObjectStore.prototype.put=()=>{throw Error('Quota')};
   act('erase');await pause(300);IDBObjectStore.prototype.put=write;
   return [ready,openSave(await readGame(state.gameId)).balance,/unchanged/.test($('notice').textContent)];
  }),[true,76543,true]);
 },
 async 'an old tab cannot reset a newer game'({ev}){
  assert.deepEqual(await ev(async()=>{
   state.paused=true;state.balance=76543;await saveNow();
   localStorage.setItem(tabKey,'newer-tab');
   act('erase');await pause(200);
   return [ready,!!$('elsewhere'),openSave(await readGame(state.gameId)).balance];
  }),[false,true,76543]);
 },
 async 'reset also clears damaged copies'({ev,p,reload,ready}){
  await ev(onlyHere,'{"cars":');await reload();await ev(()=>saveNow());assert.equal((await ev(copies)).length,1);
  await Promise.all([p.waitForNavigation(),ev(()=>act('erase'))]);await ready();
  assert.deepEqual(await ev(copies),[]);assert.deepEqual(await ev(()=>Object.keys(localStorage).sort()),['glide-denver-v1-home','glide-denver-v1-tab']);
 },
 async 'an older tab never saves over a newer one'({ev,p,ready}){
  const saved=q=>q.evaluate(async()=>{while(writing)await writing;const s=openSave(await readGame(state.gameId));return [s.cars,s.zones.length]});
  const wake=(q,hidden)=>q.evaluate(hidden=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});document.dispatchEvent(new Event('visibilitychange'))},hidden);
  await wake(p,true);
  const second=await open(p);
  await second.evaluate(()=>{state.paused=true;state.balance=90000;act('buy');act('purchase');act('zone-'+nextZones()[0]);act('unlock');return saveNow()});
  assert.deepEqual(await saved(second),[2,2]);
  await p.locator('#elsewhere').waitFor();
  await wake(p,false);await p.waitForTimeout(200);
  assert.deepEqual(await ev(async()=>[ready,await saveNow()]),[false,false]);
  assert.deepEqual(await saved(second),[2,2]);
  // The notice stays until the player picks this tab.
  await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.waitForTimeout(150);
  assert.ok(await p.locator('#elsewhere').isVisible());
  await Promise.all([p.waitForNavigation(),p.locator('#elsewhere button').click()]);await ready();
  assert.deepEqual(await ev(()=>[state.cars,state.zones.length,!!$('elsewhere')]),[2,2,false]);
  await second.locator('#elsewhere').waitFor();
 },
 async 'a tab that missed the news checks before it saves'({ev,p}){
  const second=await open(p);
  await Promise.all([second.waitForNavigation(),second.evaluate(()=>act('erase'))]);await second.waitForSelector('#loading',{state:'detached'});
  // A tab that slept or was still settling rides can carry on for a moment.
  await ev(()=>{state.cars=9;ready=true;return saveNow()});
  assert.equal(await second.evaluate(kept,'cars'),1);
  assert.equal(await ev(()=>ready),false);assert.equal(await p.locator('#elsewhere').count(),1);
 },
 async 'autosave status recovers after a storage error'({ev}){
  const label=()=>ev(()=>{act('settings');return sheet.innerText.match(/Autosave enabled|Storage unavailable/)[0]});
  await ev(async()=>{const write=Storage.prototype.setItem,put=IDBObjectStore.prototype.put;
   Storage.prototype.setItem=IDBObjectStore.prototype.put=()=>{throw Error('Quota')};await saveNow();Storage.prototype.setItem=write;IDBObjectStore.prototype.put=put});
  assert.equal(await ev('storeOK'),false);assert.equal(await label(),'Storage unavailable');
  await ev(()=>saveNow());
  assert.equal(await label(),'Autosave enabled');
 },
 async 'an out-of-range car limit is corrected'({ev,p,press}){
  await stock(ev);
  for(const [typed,cap] of [['9999',301],['0',1],['',2]]){
   await ev(()=>{state.plan=null;act('strategy')});
   await p.locator('input[data-plan=cap]').fill(typed);
   await press('startplan');
   assert.equal(await ev(()=>state.plan?.cap),cap,'typed '+JSON.stringify(typed));
  }
 }
};
// The game as an older version kept it: one text in local storage and no database.
const onlyHere=async text=>{while(writing)await writing;ready=false;await withGames('readwrite',(games,saves)=>{games.clear();saves.clear()});localStorage.removeItem(homeKey);localStorage.setItem(saveKey,text)};
const copies=()=>withGames('readonly',(games,saves)=>saves.getAll(IDBKeyRange.bound('damaged','damaged.')));
const kept=async key=>{while(writing)await writing;return openSave(await readGame(state.gameId))[key]};
async function open(p){
 const q=await p.context().newPage();
 if(process.env.GLIDE_HTML)await q.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
 await q.goto(url);await q.waitForSelector('#loading',{state:'detached',timeout:15000});return q;
}
// Pause so the idle count cannot change between typing and clicking.
const stock=ev=>ev(()=>{
 act('pause');state.depots.push({zone:0,tier:5});state.balance=1e8;deployCars(300,0);hud();
});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,context=await browser.newContext({viewport:{width:390,height:844}});
   try{
    const p=await context.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    const ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:15000});
    const reload=async()=>{await p.reload();await ready()};
    // Use a real press. The panel must not swap the button before release.
    const press=async action=>{
     const button=p.locator('#panel [data-action='+action+']');
     await button.scrollIntoViewIfNeeded();
     const box=await button.boundingBox();
     await p.mouse.move(box.x+box.width/2,box.y+box.height/2);
     await p.mouse.down();await p.waitForTimeout(50);await p.mouse.up();
    };
    await p.goto(url);await ready();
    await check({p,ev:(f,arg)=>p.evaluate(f,arg),ready,reload,press});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,6).join('\n  '))}
   finally{await context.close()}
  }
 }
 try{await Promise.all([worker(),worker(),worker()])}finally{await browser.close()}
 if(failed){process.exitCode=1;console.error(failed+' of '+Object.keys(checks).length+' checks failed')}
 else console.log('Sleep gaps, typed quantities, damaged saves, second tabs and car limits passed');
})().catch(error=>{console.error(error);process.exitCode=1});
