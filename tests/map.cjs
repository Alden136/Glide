// The street map must cover its frame throughout every gesture.
// Serve the game on port 3000 or set GLIDE_HTML to the standalone file.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),mapTools=require('./mapPicture.cjs');
const url='http://127.0.0.1:3000/';
async function check(browser,options){
 const p=await browser.newPage(options),errors=[],size=options.viewport.width+' px';
 p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(mapTools);
 if(process.env.GLIDE_HTML)await p.route(url,r=>r.fulfill({path:process.env.GLIDE_HTML,contentType:'text/html'}));
 await p.goto(url);await p.waitForSelector('#loading',{state:'detached',timeout:15000});
 await p.evaluate(()=>{
  act('pause');
  finishMap();
  // The tiles or the small map below them must reach every edge.
  window.gap=()=>{
   if(covered())return 0;
   if(!smallMap())return 999;
   const map=$('map').getBoundingClientRect(),s=$('backdrop').getBoundingClientRect();
   return Math.max(s.left-map.left,s.top-map.top,map.right-s.right,map.bottom-s.bottom);
  };
  // Record the widest uncovered edge across all frames.
  window.worst=0;
  (function watch(){worst=Math.max(worst,gap());requestAnimationFrame(watch)})();
 });
 const failures=[];
 const expect=async(name,value,limit=1)=>{if(value>limit)failures.push(size+' · '+name+' left '+Math.round(value)+' px empty')};
 const box=await p.locator('#map').boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2;
 // Long drags in each direction, without a pause for the map to settle.
 for(const [dx,dy] of [[-1,-1],[1,1],[1,-1],[-1,1]]){
  await p.evaluate(()=>{recenter();worst=0});
  const x=cx-dx*box.width*.42,y=cy-dy*box.height*.3;
  await p.mouse.move(x,y);await p.mouse.down();
  for(let i=1;i<=15;i++)await p.mouse.move(x+dx*box.width*.84*i/15,y+dy*box.height*.6*i/15);
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await expect('drag '+dx+','+dy,await p.evaluate(()=>worst));
  await p.mouse.up();
 }
 await expect('zooming out',await p.evaluate(()=>{
  let widest=0;view.k=.5;view.auto=false;drawMap();
  for(let i=0;i<20;i++){zoom(.85,width*.2,midY,true);widest=Math.max(widest,gap())}
  return widest;
 }));
 // Panning must reach the outermost point of the districts on each side.
 failures.push(...await p.evaluate(()=>{
  const all=districts.flatMap(d=>d.shape.map(([x,y])=>[x,y,d.name])),far=(axis,sign)=>all.reduce((a,b)=>sign*b[axis]>sign*a[axis]?b:a);
  return [far(0,1),far(0,-1),far(1,1),far(1,-1)].filter(([x,y])=>{
   view.auto=false;view.k=.1;view.x=x;view.y=y;drawMap();
   const [sx,sy]=screen(x,y);
   return sx<0||sy<0||sx>width||sy>height;
  }).map(pt=>pt[2]);
 }).then(names=>names.map(n=>size+' · '+n+' runs past the edge of the map')));
 // Some browsers discard canvas contents while a page is hidden.
 const opaque=await p.evaluate(()=>{
  for(const t of painted.tiles.values()){const c=t.street.getContext('2d');c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#f0f';c.fillRect(0,0,9999,9999);c.restore()}
  document.dispatchEvent(new Event('visibilitychange'));
  const d=seeMap(width/2-20,height/2-20,40,40);let lost=0;for(let i=0;i<d.length;i+=4)if(d[i]===255&&!d[i+1])lost++;
  return lost?0:255;
 });
 if(opaque!==255)failures.push(size+' · map stayed empty after returning to the page');
 const [pixels,all]=await p.evaluate(()=>{finishMap();const l=[...new Set([...document.querySelectorAll('#map canvas'),...spareTiles,...spareLamps,...Array.from(zoomLevels.values(),p=>p.canvas)])].map(c=>c.width*c.height);return [Math.max(...l),l.reduce((a,b)=>a+b)]});
 if(pixels>16777216)failures.push(size+' · canvas exceeds the iOS limit at '+pixels+' pixels');
 if(all>4e7)failures.push(size+' · all canvases together have '+all+' pixels');
 failures.push(...errors);await p.close();
 return failures;
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const failures=(await Promise.all([
   check(browser,{viewport:{width:390,height:844},deviceScaleFactor:3}),
   check(browser,{viewport:{width:1366,height:1024},deviceScaleFactor:2})
  ])).flat();
  assert.deepEqual(failures,[]);
  console.log('Map covers drags, zooms and returns to the page');
 }finally{await browser.close()}
})().catch(error=>{console.error(error.message);process.exitCode=1});
