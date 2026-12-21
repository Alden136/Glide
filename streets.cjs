// Every district must work alone. Testing both directions of each district
// pair also proves reachability for every connected set of unlocked districts.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../game.js','utf8');
const adj=JSON.parse(src.match(/const roadsByCity=(.*);/)[1]);
for(const [city,name] of ['denver','aurora'].entries()){
 const [graph,express]=require('../assets/'+name+'roads.json');
 const zones=require('../assets/'+(city?'aurora':'')+'zones.json');
 const stops=zones.flatMap((d,z)=>d.stops.map(([pt])=>({pt,z})));
 assert.ok(graph.length<65536&&graph.reduce((n,r)=>n+r.length-2,0)<65535);
 for(const [i,s] of stops.entries())assert.deepEqual(graph[i].slice(0,2),s.pt);
 const gate=stops[city?9:977].pt;
 assert.deepEqual(gate,express[0][0]);assert.deepEqual(gate,express[1].at(-1));
 assert.deepEqual(express[0].at(-1),express[1][0]);
 function test(open){
   const forward=graph.map(()=>[]),backward=graph.map(()=>[]);
   for(const [i,row] of graph.entries())for(let k=2;k<row.length;k++){
     const [j,h,z]=row[k];
     if(h)continue;
     if(typeof z==='number'?!open.includes(z):!z.every(section=>section.some(v=>open.includes(v))))continue;
     forward[i].push(j);backward[j].push(i);
   }
   for(const edges of [forward,backward]){
     const queue=[stops.findIndex(s=>s.z===open[0])],seen=new Set(queue);
     for(const i of queue)for(const j of edges[i])if(!seen.has(j)){seen.add(j);queue.push(j)}
     for(const [i,s] of stops.entries())if(open.includes(s.z))assert.ok(seen.has(i),name+' districts '+open+' stop '+i);
   }
 }
 for(const [i,neighbors] of adj[city].entries()){
   test([i]);
   for(const j of neighbors)if(j>i)test([i,j]);
 }
 console.log(name,graph.length,'junctions,',stops.length,'stops, every supported district pair connected');
}
