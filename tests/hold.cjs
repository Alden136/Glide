// Holding a finger or the mouse on a district opens its page.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url='http://127.0.0.1:3000/';
const company=()=>{
 state.paused=true;state.research={done:Object.fromEntries(cityList.map(c=>[c.id,regions[c.id].map((_,i)=>i)])),topics:Object.keys(topics).map(Number),now:null};state.rides=1200;state.milestone=5;state.zones=[0,1,2,3,4,8,16];state.balance=5e5;state.depots.push({zone:0,tier:3});
 for(const z of [1,2,3])state.ports[z]=2;initDemand();planCharging();deployCars(20,1);
 const b={...initial(1),cars:12,startingCars:1,zones:[0,1,2,3,4,5],dividend:300,ports:{0:3}};
 for(const k of ['balance','earned','rides','milestone','levels','legacyFare','speed','paused','display','saved'])delete b[k];
 state.others={1:b};recenter();hud();save();
};
// A bare piece of street inside a district, away from every button.
const spot=([z,next])=>{
 const c=document.createElement('canvas').getContext('2d'),box=$('map').getBoundingClientRect(),n=next?metroCities[0]:null,d=(n?n.districts:districts)[z],o=n?[n.dx,n.dy]:[0,0];
 const path=new Path2D();d.shape.forEach(p=>path.lineTo(...p));path.closePath();
 const xs=d.shape.map(p=>p[0]),ys=d.shape.map(p=>p[1]),mid=v=>(Math.min(...v)+Math.max(...v))/2,found=[];
 for(let i=1;i<24;i++)for(let j=1;j<24;j++){
  const x=Math.min(...xs)+(Math.max(...xs)-Math.min(...xs))*i/24,y=Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*j/24;
  const [sx,sy]=screen(x+o[0],y+o[1]),X=sx+box.left,Y=sy+box.top;
  if(c.isPointInPath(path,x,y)&&X>8&&Y>8&&X<innerWidth-8&&['streets','traffic','map'].includes(document.elementFromPoint(X,Y)?.id))found.push([Math.hypot(x-mid(xs),y-mid(ys)),X,Y]);
 }
 found.sort((a,b)=>a[0]-b[0]);if(!found.length)throw Error('No bare street in '+d.name);
 return found[0].slice(1);
};
const page=()=>[sheet.open,sheet.open?menu:'',sheet.open?zoneId:-1];
// Pixels of the moving layer that are painted around a point.
const lit=([x,y])=>{
 const box=$('map').getBoundingClientRect(),d=$('traffic').getContext('2d').getImageData((x-box.left)*pixel-2,(y-box.top)*pixel-2,5,5).data;
 let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>20;return n;
};
const checks={
 async 'a hold opens the page of a district you own'({ev,at,down,up,wait,opened}){
  await ev(company);const before=await ev(()=>view.k),p=await at(8);
  await down(p);await opened();
  assert.deepEqual(await ev(page),[true,'district',8]);
  await up();await wait(80);
  assert.deepEqual(await ev(page),[true,'district',8],'Letting go must not close it or press anything');
  assert.ok(await ev(()=>!$('panel').querySelector('.offers')?0:$('panel').querySelectorAll('.offer').length)>=4);
  await ev(()=>act('close'));
  assert.deepEqual(await ev(()=>[view.auto,view.k]),[true,before],'The map returns to where it was');
 },
 async 'a hold on a closed district offers to open it'({ev,at,down,up,wait,p,opened}){
  await ev(company);const z=await ev(()=>nextZones()[0]);
  await down(await at(z));await opened();await up();
  assert.deepEqual(await ev(page),[true,'zone',z]);
  assert.match(await p.locator('#panel [data-action=unlock]').innerText(),/Open for/);
 },
 async 'taps, drags and pinches do not count as a hold'({ev,at,down,move,up,wait,second}){
  // A car under the finger has a page of its own.
  await ev(company);await ev(()=>{tapVehicle=()=>false});const [x,y]=await at(8);
  await down([x,y]);await wait(120);await up();await wait(600);
  assert.equal((await ev(page))[0],false,'Tap');
  const was=await ev(()=>view.x);await down([x,y]);
  for(let i=1;i<=6;i++)await move([x-i*8,y]);await wait(600);
  assert.equal((await ev(page))[0],false,'Drag');assert.ok(await ev(()=>view.x)>was,'The drag moves the map');await up();
  if(second){await down([x,y]);await second([x,y],[x+60,y+60]);await wait(650);assert.equal((await ev(page))[0],false,'Pinch');await up();
   // The other finger may land on a button beside the map.
   const spot=await ev(()=>{const b=$('metro').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]});await down([x,y]);await second([x,y],spot);await wait(650);assert.equal((await ev(page))[0],false,'Finger on a button')}
 },
 async 'a hand may tremble, and moving on after the page opens leaves the map alone'({ev,at,down,move,up,wait,second,opened}){
  await ev(company);const [x,y]=await at(8);
  await down([x,y]);for(let i=0;i<6;i++){const by=second?5:2;await move([x+(i%2?by:0),y+(i%3?by:0)]);await wait(40)}
  await opened();assert.deepEqual(await ev(page),[true,'district',8]);
  const there=await ev(()=>[view.x,view.y,view.k]);
  await move([x+40,y+30]);await move([x+90,y+60]);await wait(60);await up();
  assert.deepEqual(await ev(()=>[view.x,view.y,view.k]),there);
 },
 async 'empty land does nothing and a button belongs to its district'({ev,at,down,up,wait,p,opened}){
  await ev(company);
  await ev(()=>{Object.assign(view,{x:districts[8].x,y:14000,k:.1,auto:false});drawMap()});
  const box=await p.locator('#map').boundingBox();
  await down([box.x+box.width/2,box.y+box.height/2]);await wait(650);await up();
  assert.equal((await ev(page))[0],false);
  await ev(()=>{Object.assign(view,{x:districts[1].x,y:districts[1].y,k:.1,auto:false});drawMap()});
  const z=1,b=await ev(z=>{const r=districts[z].hub.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},z);
  await down(b);await opened();await up();await wait(60);
  assert.deepEqual(await ev(page),[true,'district',z]);
 },
 async 'the district lights up while held and while its page is open'({ev,at,down,up,wait,p:page0,opened}){
  await ev(company);await ev(()=>{state.display.routes='Off';state.display.traffic='Off';state.display.markers=false;trafficDirty=true;
   // Cars park at random, and one beside the measured spot would count as light.
   visibleCars=()=>[]});await wait(80);
  const p=await at(8);assert.equal(await ev(lit,p),0);
  // On a busy computer the release can come too late and open the page. Try again then.
  for(let n=0;n<5;n++){
   await down(p);for(let i=0;i<20&&!await ev(lit,p);i++)await wait(20);assert.ok(await ev(lit,p)>0,'Lit during the hold');
   await up();await wait(60);if(!(await ev(page))[0])break;
   await ev(()=>act('close'));await page0.waitForFunction(()=>shownFocus<0&&!trafficDirty);
  }
  for(let i=0;i<20&&await ev(lit,p);i++)await wait(60);
  assert.equal(await ev(lit,p),0,'Dark again after letting go early '+await ev(page));
  await down(p);await opened();await up();await wait(80);
  const open=await ev(()=>{const b=$('map').getBoundingClientRect(),[x,y]=screen(districts[8].x,districts[8].y);return [x+b.left,y+b.top]});
  assert.ok(await ev(lit,open)>0,'Lit while the page is open');
  await ev(()=>act('close'));await page0.waitForFunction(()=>shownFocus<0&&!trafficDirty);assert.equal(await ev(lit,p),0,'Dark after closing');
 },
 async 'holding the city next door opens the company page'({ev,at,down,up,wait,p,opened}){
  await ev(company);await ev(()=>act('metro'));
  // A busy computer takes a while to load every neighbor.
  await p.waitForFunction(()=>metroCities.length,null,{timeout:40000});
  await ev(()=>{window.pressed=0;sheet.addEventListener('click',()=>pressed++)});
  // The city's name covers a part of it, so take the first district with a bare street.
  let there;for(const z of [4,5,3,2,1,0])if(there=await at(z,true).catch(()=>null))break;
  await down(there);await opened();await up();await wait(80);
  assert.equal((await ev(page))[1],'company');
  assert.equal(await ev(()=>pressed),0,'Letting go must not press the page that opened');
  const row=p.locator('#panel [data-action=goals-1]').first();await (await row.evaluate(()=>'ontouchstart' in window)?row.tap():row.click());
  assert.equal((await ev(page))[1],'goals','The next tap works again');
 },
 async 'the dispatch center can move from the district page'({ev,p}){
  await ev(company);await ev(()=>show('district',8));
  assert.equal(await p.locator('#panel [data-action=center-8]').count(),0,'Hidden until researched');
  await ev(()=>{state.levels[22]=1;show('district',8)});
  await p.locator('#panel [data-action=center-8]').click();
  assert.equal(await ev(()=>state.centerZone),8);
  assert.match(await p.locator('#panel [data-action=center-8]').innerText(),/Here/);
  assert.equal(await ev(async()=>await saveNow()&&openSave(await readGame(state.gameId)).centerZone),8);
  await ev(()=>{show('district',3);act('center-40')});assert.equal(await ev(()=>state.centerZone),8,'Only districts you own');
 },
 async 'opening a district leaves the map where it was'({ev,wait}){
  await ev(company);
  const buy=setup=>ev(setup=>{
   new Function(setup)();const z=nextZones().map(z=>[Math.hypot(districts[z].x-view.x,districts[z].y-view.y),z]).sort((a,b)=>a[0]-b[0])[0][1],before=[view.k,view.x,view.y];
   act('zone-'+z);act('unlock');
   return {before,after:[view.k,view.x,view.y],open:state.zones.includes(z),shut:!sheet.open};
  },setup);
  const near=(r,what)=>{assert.ok(r.open&&r.shut,what);r.after.forEach((v,i)=>assert.ok(Math.abs(v-r.before[i])<(i?1:1e-9),what+' moved '+r.before+' to '+r.after))};
  near(await buy("act('center')"),'The whole city');
  near(await buy("const z=nextZones()[0];view.auto=false;view.k=.1;view.x=districts[z].x;view.y=districts[z].y;drawMap()"),'A close look');
  await wait(150);near(await buy(''),'A second one');
  await ev(()=>showMetro(true));near(await buy(''),'Every city');await ev(()=>showMetro(false));
  await ev(()=>{view.auto=false;view.k=.1;drawMap()});
  // The center button still shows everything.
  assert.ok(await ev(()=>{const k=view.k;act('center');return view.auto&&view.k<k}));
 },
 async 'a district opened from the list slides into view'({ev}){
  await ev(company);
  const r=await ev(()=>{
   const from=districts[0],z=nextZones().map(z=>[Math.hypot(districts[z].x-from.x,districts[z].y-from.y),z]).sort((a,b)=>b[0]-a[0])[0][1];
   view.auto=false;view.k=.2;view.x=from.x;view.y=from.y;drawMap();
   const seen=()=>{const [x,y]=screen(districts[z].x,districts[z].y);return x>0&&x<width&&y>midY-available/2&&y<midY+available/2};
   const before=seen();act('zone-'+z);act('unlock');return [before,seen(),view.k];
  });
  assert.deepEqual(r,[false,true,.2]);
 },
 async 'holding a district upgrade keeps buying it'({p,ev,down,up,wait}){
  await ev(company);await ev(()=>{state.balance=1e8;show('district',8)});await wait(500);
  const at=k=>ev(k=>{const b=sheet.querySelector('[data-action=perk-'+k+']').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},k),levels=()=>ev(()=>[0,1,2].map(k=>perk(8,k)));
  // A short tap buys one.
  await down(await at(1));await wait(60);await up();await wait(500);assert.deepEqual(await levels(),[0,1,0]);
  // A hold goes on until it is let go, without one more on release.
  await down(await at(0));await p.waitForFunction(()=>perk(8,0)>1);await up();const some=await levels();assert.ok(some[0]>=2&&some[0]<5,'After a moment: '+some);
  await wait(500);assert.deepEqual(await levels(),some);
  // It ends at the last level, and pays the right price for each.
  await ev(()=>{state.perks={};state.balance=1e8;show('district',8)});const due=await ev(()=>{let sum=0;for(let n=0;n<5;n++){state.perks={8:[0,0,n]};sum+=perkPrice(8,2)}state.perks={};return sum});
  await down(await at(2));await wait(2600);await up();await wait(100);
  assert.deepEqual(await levels(),[0,0,5]);assert.equal(await ev(()=>1e8-state.balance),due);
  // It ends when the money does, and when the panel closes.
  await ev(()=>{state.perks={};state.balance=perkPrice(8,1)+1;show('district',8)});await down(await at(1));await wait(1100);await up();assert.deepEqual(await levels(),[0,1,0]);
  await ev(()=>{state.perks={};state.balance=1e8;show('district',8)});await down(await at(0));await wait(500);await ev(()=>sheet.close());const shut=await levels();await wait(600);assert.deepEqual(await levels(),shut);await up();
  // A player who wants to be asked first is asked, and nothing is spent meanwhile.
  await ev(()=>{state.perks={};state.display.confirm='Always';show('district',8)});await down(await at(0));await wait(900);await up();await wait(100);
  assert.deepEqual(await levels(),[0,0,0]);assert.equal(await ev(()=>document.querySelectorAll('.confirm').length),1);
 },
 async 'holding plus or minus keeps counting until it is let go'({ev,p,down,up,move,wait}){
  await ev(()=>{state.paused=true;state.balance=1e9;state.depots.push({zone:0,tier:5});act('buy')});await wait(500);
  const at=a=>ev(a=>{const b=sheet.querySelector('[data-action='+a+']').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},a),qty=()=>ev(()=>buyQty);
  const plus=await at('more'),minus=await at('fewer');
  // A short tap still counts one, once.
  await down(plus);await wait(60);await up();await wait(500);assert.equal(await qty(),2);
  await down(plus);await wait(1000);const early=await qty();assert.ok(early>=4&&early<=14,'After a second: '+early);
  await wait(1500);const late=await qty();assert.ok(late-early>2*(early-2),'Speeds up: '+early+', '+late);
  // Letting go stops it, without one more step.
  await up();const top=await qty();await wait(400);assert.equal(await qty(),top);
  assert.equal(await ev(()=>+$('buy-qty').value),top);assert.match(await ev(()=>sheet.querySelector('[data-action=purchase]').textContent),new RegExp('^Buy '+top+' for'));
  // Down to one and no further; a finger that drifts off the button may let go anywhere.
  await down(minus);await wait(4000);assert.equal(await qty(),1);
  await move([minus[0]+90,minus[1]-140]);await up();await wait(100);
  await down(plus);await wait(60);await up();await wait(100);assert.equal(await qty(),2);
  // It stops at the last free space, and when the panel closes.
  await ev(()=>setQuantity(spaces()-3));await down(plus);await wait(1500);assert.ok(await ev(()=>buyQty===spaces()));await up();
  await ev(()=>setQuantity(1));await down(plus);await wait(700);await ev(()=>sheet.close());const shut=await qty();await wait(500);assert.equal(await qty(),shut);await up();
  assert.equal(await ev(()=>fleet.length),1);
 },
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const queue=['touch','mouse'].flatMap(kind=>Object.entries(checks).map(([name,check])=>[kind,name,check]));let failed=0;
 async function worker(){
  for(let next;next=queue.shift();){
   const [kind,name,check]=next,touch=kind==='touch';
   const context=await browser.newContext(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}});
   try{
    const p=await context.newPage(),errors=[],cdp=await context.newCDPSession(p);
    p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));
    if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
    await p.goto(url);await p.waitForSelector('#loading',{state:'detached'});
    const send=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))}),ev=(f,arg)=>p.evaluate(f,arg);
    await check({p,ev,at:(z,next=false)=>ev(spot,[z,next]),wait:ms=>p.waitForTimeout(ms),
     // A busy computer opens the page late, so wait for the page and not for a set time.
     opened:()=>p.waitForFunction(()=>sheet.open),
     down:async([x,y])=>{if(touch)await send('touchStart',[x,y]);else{await p.mouse.move(x,y);await p.mouse.down()}},
     move:async([x,y])=>touch?send('touchMove',[x,y]):p.mouse.move(x,y),up:async()=>touch?send('touchEnd'):p.mouse.up(),
     second:touch&&((a,b)=>send('touchStart',a,b))});
    assert.deepEqual(errors,[]);
   }catch(error){failed++;console.error('FAILED · '+kind+' · '+name+'\n  '+error.message.split('\n').slice(0,9).join('\n  '))}
   finally{await context.close()}
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
 await browser.close();
 if(failed){console.error(failed+' failed');process.exit(1)}
 console.log('Holding districts passed');
})().catch(e=>{console.error(e);process.exit(1)});
