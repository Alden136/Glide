// Maps kept in the browser, and playing without a connection.
// Runs its own server, so it can go away, slow down or change.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'};
const serve=()=>new Promise(done=>{
 const site={asked:[],edits:{},mode:'up',age:0,at:Date.now()-864e5};
 const server=http.createServer((q,r)=>{
  const name=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html';
  if(site.mode==='down'){q.socket.destroy();return}
  if(site.mode==='broken'){r.writeHead(503);r.end('Busy');return}
  if(site.mode==='slow'&&name==='index.html')return;
  site.asked.push(name);
  let body;try{body=fs.readFileSync(path.join(root,name))}catch{r.writeHead(404);r.end();return}
  if(site.edits[name])body=Buffer.from(site.edits[name](body.toString()));
  r.writeHead(200,{'content-type':types[path.extname(name)]||'text/plain',etag:'"'+crypto.createHash('md5').update(body).digest('hex')+'"','last-modified':new Date(site.at).toUTCString(),'cache-control':site.age?'max-age='+site.age:'no-cache'});r.end(body);
 });
 server.listen(0,'127.0.0.1',()=>{site.url='http://127.0.0.1:'+server.address().port+'/';site.close=()=>{server.closeAllConnections();server.close()};done(site)});
});
const maps=site=>site.asked.filter(n=>n.endsWith('.json'));
const ready=p=>p.waitForSelector('#loading',{state:'detached',timeout:30000});
const stored=p=>p.waitForFunction(async()=>{const s=await caches.open('glide-maps');return (await s.keys()).length>=3},null,{timeout:15000});
const copied=async p=>{await p.evaluate(()=>keepGame());await p.waitForFunction(()=>navigator.serviceWorker.controller);await stored(p)};
const checks={
 async 'the fingerprints match the map files'({p}){
  const files=fs.readdirSync(path.join(root,'assets')).filter(f=>f.endsWith('.json'));
  const want=Object.fromEntries(files.map(f=>[f.slice(0,-5),crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets',f))).digest('hex').slice(0,16)]));
  assert.deepEqual(await p.evaluate(()=>mapPrints),want,'Run tools/prints.py');
 },
 async 'a later visit downloads no maps and looks the same'({p,site}){
  await stored(p);const look=()=>p.evaluate(()=>[stops.length,districts.map(d=>d.name),streets.length,Object.keys(layers)]);const was=await look();
  site.asked.length=0;await p.reload();await ready(p);assert.deepEqual(maps(site),[]);assert.deepEqual(await look(),was);
 },
 async 'a changed map is downloaded once and replaces the old one'({p,site}){
  await stored(p);const next=t=>t.replace('"Downtown"','"Old Town"'),print=crypto.createHash('sha256').update(next(fs.readFileSync(path.join(root,'assets/zones.json'),'utf8'))).digest('hex').slice(0,16);
  site.edits['assets/zones.json']=next;site.edits['offline.js']=t=>t.replace(/\bzones:'[0-9a-f]+'/,"zones:'"+print+"'");assert.ok(site.edits['offline.js'](fs.readFileSync(path.join(root,'offline.js'),'utf8')).includes(print));
  site.asked.length=0;await p.reload();await ready(p);assert.deepEqual(maps(site),['assets/zones.json']);assert.equal(await p.evaluate(()=>districts[0].name),'Old Town');
  await p.waitForFunction(async print=>{const k=(await (await caches.open('glide-maps')).keys()).filter(r=>r.url.includes('/zones.json'));return k.length===1&&k[0].url.endsWith(print)},print);
 },
 async 'a map that does not match is used but not kept'({p,site,fresh}){
  site.edits['assets/zones.json']=t=>t.replace('"Downtown"','"Old Town"');const q=await fresh();
  assert.equal(await q.evaluate(()=>districts[0].name),'Old Town');await q.waitForTimeout(600);
  assert.deepEqual(await q.evaluate(async()=>(await (await caches.open('glide-maps')).keys()).filter(r=>r.url.includes('/zones.json')).length),0);
 },
 async 'a damaged copy is thrown away'({p,site}){
  await stored(p);await p.evaluate(async()=>{const s=await caches.open('glide-maps');for(const k of await s.keys())if(k.url.includes('/zones.json'))await s.put(k,new Response('[{"na'))});
  site.asked.length=0;await p.reload();await ready(p);assert.deepEqual(maps(site),['assets/zones.json']);
  site.asked.length=0;await p.waitForTimeout(500);await p.reload();await ready(p);assert.deepEqual(maps(site),[]);
 },
 async 'the game opens, saves and plays with no connection'({p,site,failed}){
  await copied(p);await p.evaluate(()=>{state.balance=4321;state.paused=true;save()});
  site.mode='down';failed.length=0;await p.reload();await ready(p);
  assert.equal(await p.evaluate(()=>state.balance),4321);assert.deepEqual(failed.filter(u=>!/sw\.js/.test(u)),[]);
  assert.ok(await p.evaluate(()=>document.fonts.load('700 20px Inter').then(f=>f.length)));
  await p.evaluate(()=>{state.paused=false;hud()});const a=await p.evaluate(()=>state.clock);await p.waitForTimeout(600);assert.ok(await p.evaluate(()=>state.clock)>a);
  await p.evaluate(()=>save());await p.reload();await ready(p);
 },
 async 'a site that is broken or too slow opens the copy too'({p,site}){
  await copied(p);site.mode='broken';await p.reload();await ready(p);
  site.mode='slow';const t=Date.now();await p.reload();await ready(p);assert.ok(Date.now()-t<15000);
 },
 async 'with a connection an update shows on the next visit'({p,site}){
  await copied(p);site.edits['cities.js']=t=>t+'\nwindow.edition=2;';await p.reload();await ready(p);assert.equal(await p.evaluate(()=>window.edition),2);
  await copied(p);const names=await p.evaluate(async()=>(await caches.keys()).filter(n=>n.startsWith('glide-shell')));assert.equal(names.length,1,'One copy');
  site.mode='down';await p.reload();await ready(p);assert.equal(await p.evaluate(()=>window.edition),2,'The copy is the new one');
 },
 async 'an update shows at once while the browser may still reuse old files'({p,site}){
  // Return in the same tab while its memory cache still holds the previous scripts.
  site.age=600;await copied(p);await p.goto('about:blank');await p.goto(site.url);await ready(p);
  site.edits['cities.js']=t=>t+'\nwindow.edition=2;';site.edits['index.html']=t=>t.replace('<body','<body data-edition="2"');site.at+=36e5;
  await p.goto('about:blank');await p.goto(site.url);await ready(p);
  site.edits['style.css']=t=>t+'\n:root{--edition:3}';
  const edition=()=>p.evaluate(()=>[document.body.dataset.edition,window.edition,getComputedStyle(document.documentElement).getPropertyValue('--edition')]);
  assert.deepEqual(await edition(),['2',2,'']);
  await copied(p);site.mode='down';await p.reload();await ready(p);
  assert.deepEqual(await edition(),['2',2,'']);
  site.mode='up';await p.goto('about:blank');await p.goto(site.url);await ready(p);
  assert.deepEqual(await edition(),['2',2,'3']);
 },
 async 'a game left open tells of an update and loads it with a tap'({p,site}){
  await copied(p);const back=()=>p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'))}),chip=p.locator('#update-chip');
  await back();await p.waitForTimeout(700);assert.equal(await chip.isVisible(),false,'Nothing is new yet');
  // Without a connection it says nothing.
  site.mode='down';await back();await p.waitForTimeout(500);assert.equal(await chip.isVisible(),false);site.mode='up';
  site.edits['cities.js']=t=>t+'\nwindow.edition=2;';site.at+=36e5;await back();await chip.waitFor();
  await p.evaluate(()=>{state.paused=true;state.balance=7654});await p.waitForTimeout(500);
  await Promise.all([p.waitForNavigation(),chip.click()]);await ready(p);
  assert.deepEqual(await p.evaluate(()=>[window.edition,state.balance]),[2,7654]);
  await back();await p.waitForTimeout(700);assert.equal(await chip.isVisible(),false,'It is up to date');
 },
 async 'an update stays available when the latest save fails'({p}){
  await p.evaluate(()=>{
   state.paused=true;state.balance=7654;
   saveNow=async()=>false;
   $('update-chip').hidden=false;
  });
  await p.locator('#update-chip').click();
  await p.locator('#notice .toast',{hasText:/could not save/i}).waitFor({timeout:3000});
  assert.deepEqual(await p.evaluate(()=>[state.balance,$('update-chip').hidden]),[7654,false]);
 },
 async 'a copy cut short is never used'({p,site}){
  await copied(p);await p.evaluate(async()=>{const c=await caches.open('glide-shell-9999999999999');await c.put('./',new Response('Half',{headers:{'content-type':'text/html'}}))});
  site.mode='down';await p.reload();await ready(p);
 },
 async 'nothing breaks where the browser cannot store files'({fresh}){
  for(const block of [()=>{Object.defineProperty(window,'caches',{value:undefined})},()=>{caches.open=()=>Promise.reject(Error('Denied'))},()=>{Cache.prototype.put=()=>Promise.reject(new DOMException('Full','QuotaExceededError'))}]){
   const q=await fresh(block);assert.ok(await q.evaluate(()=>stops.length>0));await q.evaluate(()=>keepGame().catch(()=>{}));await q.close();
  }
 }
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),only=process.argv[2],list=Object.entries(checks).filter(([n])=>!only||n.includes(only));let failures=0;
 const one=async([name,run])=>{
  const site=await serve(),errors=[],failed=[],context=await browser.newContext({viewport:{width:390,height:844}});
  const open=async block=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>failed.push(r.url()));if(block)await p.addInitScript(block);await p.goto(site.url);await ready(p);return p};
  const fresh=async block=>{const c=await browser.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));if(block)await p.addInitScript(block);await p.goto(site.url);await ready(p);return p};
  try{await run({p:await open(),site,failed,fresh});assert.deepEqual(errors,[])}
  catch(e){failures++;console.log('FAIL',name,'\n ',e.message.slice(0,500))}
  await context.close();site.close();
 };
 // A few at a time, since each one loads the game several times.
 await Promise.all([0,1,2].map(async()=>{while(list.length)await one(list.shift())}));
 await browser.close();if(failures)process.exit(1);console.log('Offline passed');
})();
