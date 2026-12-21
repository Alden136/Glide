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
for(const {files:[,file]} of require('./cityData.cjs')()){
 const districts=require('../assets/'+file+'.json'),state={};
 const outline=new Function('districts','state','Path2D',src.slice(src.indexOf('let coverageKey'),src.indexOf('function prepareMap'))+';return serviceArea')(districts,state,Path2D);
 const all=districts.map((_,i)=>i);
 state.zones=all;
 assert.equal(outline().rings.length,1,'Complete service must have a single outer loop');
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
