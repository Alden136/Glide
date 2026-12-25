// Run with Node from any directory. Check the same Path2D outline used by the map.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../map.js','utf8');
class Path2D {
  rings=[];
  moveTo(...pt){this.rings.push([pt])}
  lineTo(...pt){this.rings.at(-1).push(pt)}
  closePath(){assert.deepEqual(this.rings.at(-1)[0],this.rings.at(-1).at(-1))}
}
function notches(ring){
 const pts=ring.slice(1),n=pts.length,along=[0],found=[];
 for(let i=0;i<n;i++)along.push(along[i]+Math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]));
 const inside=(x,y)=>pts.reduce((on,[ax,ay],i)=>{const [bx,by]=pts.at(i-1);return (ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax?!on:on},false);
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){
  const [a,b]=[pts[i],pts[j]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(d>480)continue;
  const way=Math.min(along[j]-along[i],along[n]-along[j]+along[i]);
  if(way<d*1.8||way-d<80)continue;
  if([.05,.2,.35,.5,.65,.8,.95].every(t=>!inside(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)))found.push([a,b]);
 }
 return found;
}
for(const {files:[,file]} of require('./cityData.cjs')()){
 const districts=require('../assets/'+file+'.json'),state={};
 const outline=new Function('districts','state','Path2D',src.slice(src.indexOf('let coverageKey'),src.indexOf('async function prepareMap'))+';return serviceArea')(districts,state,Path2D);
 const all=districts.map((_,i)=>i);
 state.zones=all;
 assert.equal(outline().rings.length,1,'Complete service must have a single outer loop');
 // A gap that a short straight line would close looks like a mistake on the map.
 const gaps=notches(outline().rings[0]);
 assert.ok(!gaps.length,file+' has a notch in its outer border near '+gaps[0]?.[0]+' ('+gaps.length+' matches)');
 const edges=new Map();
 for(const [i,d] of districts.entries())d.shape.forEach((a,k)=>{
  const b=d.shape.at(k-1),id=[String(a),String(b)].sort().join('|');
  if(!edges.has(id))edges.set(id,[]);
  edges.get(id).push(i);
 });
 function check(ids){
  state.zones=ids;
  const owned=new Set(ids),expected=new Set();
  for(const [id,cities] of edges)if(cities.filter(i=>owned.has(i)).length===1)expected.add(id);
  for(const ring of outline().rings){
   for(let k=1;k<ring.length;k++)assert(expected.delete([String(ring[k-1]),String(ring[k])].sort().join('|')),'Stray interior edge');
  }
  assert.equal(expected.size,0,'Missing service boundary');
 }
 check(all);
 for(const id of all)check(all.filter(i=>i!==id));
 for(const pair of edges.values())if(pair.length===2)check(pair);
 console.log(file,'full, partial and neighboring districts passed');
}
