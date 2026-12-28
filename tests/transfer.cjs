// Downloading a game as a file and loading it in this or another browser.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'glide-'));let files=0;
process.on('exit',()=>fs.rmSync(folder,{recursive:true,force:true}));
const url='http://127.0.0.1:3000/';
const checks={
 async 'Settings leads to a file holding the whole game'({ev,p,download}){
  await company(ev);
  const {name,text}=await download();
  assert.match(name,/^glide-denver-\d{4}-\d\d-\d\d\.json$/);
  const file=JSON.parse(text);
  assert.equal(file.game,'glide');
  const {trips,...rest}=await ev(()=>JSON.parse(JSON.stringify(state)));
  assert.equal(file.save.cars,41);assert.equal(file.save.trips.length,41);
  assert.deepEqual(file.save.zones,[0,1,2]);assert.equal(file.save.balance,rest.balance);
 },
 async 'a downloaded game opens in another browser'({ev,download,visitor}){
  await company(ev);
  const before=await ev(summary),{text}=await download();
  const other=await visitor();
  await other.choose(text);
  const panel=await other.p.locator('#panel').innerText();
  assert.match(panel,/Denver/);assert.match(panel,/41 cars/);assert.match(panel,/3 districts/);assert.match(panel,/\$54,321/);
  await other.confirm();
  assert.deepEqual(await other.ev(summary),before);
  await other.p.waitForFunction(()=>/loaded/i.test($('notice').textContent));
  assert.deepEqual(await other.ev(()=>Object.keys(localStorage).filter(k=>k!==tabKey)),['glide-denver-v1-home']);
  await other.reload();
  assert.deepEqual(await other.ev(summary),before);
 },
 async 'an Aurora company opens in a Denver game'({ev,p,ready,download,visitor}){
  await company(ev);
  await ev(()=>switchCity(1));
  const before=await ev(summary),{name,text}=await download();
  assert.match(name,/^glide-aurora-/);
  const other=await visitor();
  await other.choose(text);await other.confirm();
  assert.deepEqual(await other.ev(summary),before);
  assert.equal(await other.ev(()=>cityName()),'Aurora');
  assert.equal(await other.ev(()=>state.others[0].cars),41);
 },
 async 'a game with airport rides can be loaded again'({ev}){
  const r=await ev(()=>{state.paused=true;state.balance=1e8;state.rides=1200;state.milestone=5;state.zones=[0,1,2];state.depots.push({zone:0,tier:3});initDemand();planCharging();for(const z of state.zones)state.ports[z]=8;deployCars(25,2);
   state.levels[23]=1;advance(360,false);readSave(JSON.stringify({game:'glide',format:1,save:snapshot()}));return state.reports.some(d=>d.pickups?.[-1]>0)});
  assert.ok(r,'No airport ride was reported');
 },
 async 'time since the download counts as time away'({ev,download,visitor}){
  await ev(()=>{prev=Date.now()});
  const file=JSON.parse((await download()).text);
  file.save.saved=Date.now()-600e3;
  const other=await visitor();
  await other.choose(JSON.stringify(file));await other.confirm();
  const seconds=await other.ev(()=>state.awayReport?.seconds);
  assert.ok(Math.abs(seconds-600)<30,'settled '+seconds+' seconds');
 },
 async 'nothing is replaced until the player confirms'({ev,p,choose,download,press}){
  const {text}=await download();
  await company(ev);const before=await ev(summary);
  await choose(text);
  assert.deepEqual(await ev(summary),before);
  await press('transfer');
  assert.deepEqual(await ev(summary),before);
  assert.equal(await p.locator('[data-action=loadsave]').count(),0);
  await ev(()=>act('loadsave'));
  assert.deepEqual(await ev(summary),before);
 },
 async 'unusable files are refused and explained'({ev,p,download,choose}){
  await company(ev);
  const before=await ev(summary),{text}=await download();
  const edit=change=>{const file=JSON.parse(text);change(file.save,file);return JSON.stringify(file)};
  const refused={
   'a photo':['\u0000\u0001PNG',/not a Glide save/i],
   'a huge file':[' '.repeat(81e6)+text,/not a Glide save/i],
   'an empty file':['',/not a Glide save/i],
   'other JSON':['{"balance":5}',/not a Glide save/i],
   'JSON null':['null',/not a Glide save/i],
   'a cut-off file':[text.slice(0,-40),/not a Glide save|damaged/i],
   'a missing balance':[edit(s=>{delete s.balance}),/damaged/i],
   'a text balance':[edit(s=>{s.balance='12'}),/damaged/i],
   'no districts':[edit(s=>{s.zones=[]}),/damaged/i],
   'an unknown district':[edit(s=>{s.zones=[0,99]}),/damaged/i],
   'a repeated district':[edit(s=>{s.zones=[0,0]}),/damaged/i],
   'an unknown city':[edit(s=>{s.city=7}),/newer version/i],
   'more cars than trips':[edit(s=>{s.cars=1e9}),/damaged/i],
   'a broken second city':[edit(s=>{s.remote={cars:3}}),/damaged/i],
   'page code in a name':[edit(s=>{s.trips[0]={rider:'<img src=x onerror=alert(1)>'}}),/damaged/i],
   'a prototype key':[edit(s=>{s.display=0}).replace('"display":0','"display":{"__proto__":{"limit":1}}'),/damaged/i],
   'a newer save':[edit(s=>{s.version=5}),/newer version/i],
   'a newer map':[edit(s=>{s.roadVersion=99}),/newer version/i],
   'a newer file':[edit((s,f)=>{f.format=2}),/newer version/i]
  };
  for(const [label,[content,message]] of Object.entries(refused)){
   await choose(content);
   assert.match(await p.locator('#panel [role=alert]').innerText(),message,label);
   assert.equal(await p.locator('[data-action=loadsave]').count(),0,label);
  }
  assert.deepEqual(await ev(summary),before);
  await choose(text);
  assert.equal(await p.locator('[data-action=loadsave]').count(),1,'a good file after a bad one');
 },
 async 'the same file can be chosen twice'({download,choose,press,p}){
  const {text}=await download();
  await choose(text);await press('transfer');await choose(text);
  assert.equal(await p.locator('[data-action=loadsave]').count(),1);
 },
 async 'a save that cannot start gives the old game back'({ev,p,download,choose,press,expectErrors}){
  await company(ev);
  const before=await ev(summary),file=JSON.parse((await download()).text);
  file.save.trips[0]={drop:9999999,from:9999999,pickup:9999999};
  await choose(JSON.stringify(file));
  await press('loadsave');
  await p.waitForFunction(()=>/previous game/i.test(document.getElementById('notice')?.textContent||''),null,{timeout:20000});
  expectErrors();
  assert.deepEqual(await ev(summary),before);
  assert.deepEqual(await ev(()=>Object.keys(localStorage).filter(k=>k!==tabKey)),['glide-denver-v1-home']);
 },
 async 'a slow connection does not stop the old game coming back'({ev,p,download,choose,press,expectErrors}){
  await company(ev);
  const before=await ev(summary),file=JSON.parse((await download()).text);
  file.save.depots=5;
  await choose(JSON.stringify(file));
  // The recovery code must be ready even when its file arrives last.
  await p.route('**/transfer.js',async r=>{await new Promise(done=>setTimeout(done,1000));await r.continue()});
  await press('loadsave');
  await p.waitForFunction(()=>/previous game/i.test(document.getElementById('notice')?.textContent||''),null,{timeout:20000});
  expectErrors();
  assert.deepEqual(await ev(summary),before);
 },
 async 'a lost connection does not discard the loaded save'({ev,p,download,visitor}){
  await company(ev);
  const before=await ev(summary),{text}=await download();
  const other=await visitor();
  await other.choose(text);
  await other.ev(()=>caches.delete('glide-maps'));await other.p.route('**/assets/denver.json',r=>r.abort());
  await other.press('loadsave');
  await other.p.waitForFunction(()=>/unavailable/i.test(document.getElementById('loading')?.textContent||''),null,{timeout:20000});
  other.expectErrors();
  await other.p.unroute('**/assets/denver.json');await other.reload();
  assert.deepEqual(await other.ev(summary),before);
 },
 async 'full storage leaves the current game alone'({ev,p,download,choose,press}){
  const {text}=await download();
  await company(ev);const before=await ev(summary);
  await choose(text);
  await ev(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){if(k==='previous')throw Error('Quota');return put.call(this,v,k)}});
  await press('loadsave');
  await p.waitForFunction(()=>/unchanged/i.test($('notice').textContent));
  assert.deepEqual(await ev(summary),before);
  assert.equal(await ev(async()=>openSave(await readGame(state.gameId)).cars),41);
 },
 async 'the download works when the browser cannot save'({ev,download}){
  await company(ev);
  await ev(()=>{Storage.prototype.setItem=IDBObjectStore.prototype.put=()=>{throw Error('Quota')};return saveNow()});
  assert.equal(JSON.parse((await download()).text).save.cars,41);
 }
};
// A paused company stays the same while it moves between browsers.
const company=ev=>ev(()=>{
 state.paused=true;state.zones=[0,1,2];state.depots.push({zone:0,tier:3});
 state.levels[0]=2;state.rides=1234;initDemand();planCharging();deployCars(40,1);state.balance=54321;hud();save();
});
const summary=()=>({city:state.city||0,balance:state.balance,cars:state.cars,fleet:fleet.map(c=>[c.model||0,c.drop]),zones:state.zones,levels:state.levels,rides:state.rides,depots:state.depots,clock:state.clock});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=Object.entries(checks);let failed=0;
 async function open(contexts){
  const context=await browser.newContext({viewport:{width:390,height:844}});contexts.push(context);
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
  if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
  const ev=(f,arg)=>p.evaluate(f,arg),ready=()=>p.waitForSelector('#loading',{state:'detached',timeout:15000});
  const press=action=>p.locator('#panel [data-action='+action+']').click();
  const openTransfer=async()=>{await ev(()=>act('settings'));await press('transfer')};
  await p.goto(url);await ready();
  return {p,ev,ready,press,errors,expectErrors:()=>errors.splice(0),
   reload:async()=>{await p.reload();await ready()},
   async download(){
    await openTransfer();
    const [file]=await Promise.all([p.waitForEvent('download'),press('download')]);
    return {name:file.suggestedFilename(),text:fs.readFileSync(await file.path(),'utf8')};
   },
   async choose(text){
    await openTransfer();
    // Pick a real file. Sending a large one through the browser driver is slow.
    const file=path.join(folder,'glide'+files+++'.json');fs.writeFileSync(file,text);
    await p.evaluate(()=>{chosenSave=null;fileProblem='';show('transfer')});
    await p.locator('#save-file').setInputFiles(file);
    await p.locator('#panel [data-action=loadsave], #panel [role=alert]').waitFor();
   },
   async confirm(){await Promise.all([p.waitForNavigation(),press('loadsave')]);await ready()}};
 }
 async function worker(){
  for(let next;next=queue.shift();){
   const [name,check]=next,contexts=[],pages=[];
   try{
    const visitor=async()=>{const page=await open(contexts);pages.push(page);return page};
    await check({...await visitor(),visitor});
    for(const page of pages)assert.deepEqual(page.errors,[]);
   }catch(error){failed++;console.error('FAILED · '+name+'\n  '+error.message.split('\n').slice(0,6).join('\n  '))}
   finally{for(const context of contexts)await context.close()}
  }
 }
 try{await Promise.all([worker(),worker(),worker(),worker()])}finally{await browser.close()}
 if(failed){process.exitCode=1;console.error(failed+' of '+Object.keys(checks).length+' checks failed')}
 else console.log('Save download, loading, refusal and recovery passed');
})().catch(error=>{console.error(error);process.exitCode=1});
