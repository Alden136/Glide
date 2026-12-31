// Helpers that run in the page, for tests that look at the map itself.
module.exports=()=>{
 // Paint everything that is left, now.
 window.finishMap=()=>{for(let n=0;n<4000;n++){movedAt=-1e9;tonesNow=mapTones();const job=nextJob();if(!job?.[1]){smallMap();return}job[1]()}throw Error('The map is never done')};
 // Nothing moves and nothing is left to paint.
 window.mapDone=()=>!painting&&!nextPicture&&!mapQueued&&!mapMove&&painted.k===view.k&&performance.now()-movedAt>200;
 // Part of the screen as it shows, in pixels of the streets or of the lights.
 window.seeMap=(x=0,y=0,w=width,h=height,lights=false)=>{
  const side=lights?lampPx:tilePx,scale=side/tileSpan,canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true}),m=new DOMMatrix($('streets').style.transform||'none');
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);c.setTransform(m.a,0,0,m.a,Math.round((m.e-x)*scale),Math.round((m.f-y)*scale));
  // Tiles overlap a little, so always in the same order.
  for(const t of [...painted.tiles.values()].sort((a,b)=>a.j-b.j||a.i-b.i)){const p=lights?t.lamps:t.street;if(p)c.drawImage(p,t.i*side,t.j*side)}
  const names=$('names').firstChild;if(!lights&&names.style.left)c.drawImage(names,Math.round(parseFloat(names.style.left)*scale),Math.round(parseFloat(names.style.top)*scale));
  return c.getImageData(0,0,canvas.width,canvas.height).data;
 };
 // The same view painted from nothing. District names ride along with a moving
 // map, so after a move street names still keep clear of where those were laid.
 window.freshMap=moved=>{const laid=labelBoxes;painted=null;drawMap();if(moved){labelBoxes=laid;nameStreets(true)}return seeMap()};
 window.colorsIn=(...box)=>{const d=seeMap(...box),seen=new Set();for(let i=0;i<d.length;i+=4)seen.add(d[i]+','+d[i+1]+','+d[i+2]);return seen.size};
 window.differ=(a,b,limit=24)=>{let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>limit)n++;return a.length===b.length?n/a.length:1};
 // Whether part of the screen has neither tiles nor the small map below them.
 window.bareMap=()=>!covered()&&!smallMap();
 // The small map stays up while it is painted again, once it was whole.
 let whole;window.smallMap=()=>{if(backdrop&&!backdrop.parts.length)whole=backdrop.city;return !!backdrop&&whole===backdrop.city};
};
