"""Build both road graphs from the matching BBBike Denver OSM extract.
Run with Python 3.12, osmium and Shapely 2. The game itself needs only JSON.
"""
from pathlib import Path
import sys
import heapq
import osmium,json,math
from collections import defaultdict
from shapely import Polygon,LineString,STRtree,prepare,Point,unary_union,get_coordinates

assets=Path(__file__).resolve().parents[1]/'assets'
pbf=sys.argv[1]

def coverage_rule(line,polys,tree):
    """An AND of OR clauses. A road along a border serves either side."""
    near=[int(z) for z in tree.query(line)]
    zones=tuple(sorted(z for z in near if polys[z].covers(line)))
    if zones:
        return (zones,)
    if len(near)<2:
        return ()
    candidates=[z for z in near if polys[z].intersects(line)]
    if len(candidates)<2 or not unary_union([polys[z] for z in candidates]).covers(line):
        return ()
    # Split at each boundary. Touching a third district near an intersection
    # must not require that district when two others cover the whole street.
    cuts={0,line.length}
    for z in candidates:
        for pt in get_coordinates(line.intersection(polys[z])):
            cuts.add(line.project(Point(pt)))
    cuts=sorted(cuts)
    clauses=set()
    for a,b in zip(cuts,cuts[1:]):
        if b-a<1e-8:
            continue
        mid=line.interpolate((a+b)/2)
        clauses.add(tuple(sorted(z for z in candidates if polys[z].covers(mid))))
    return tuple(sorted(clauses))

roads={'motorway':2,'trunk':2,'motorway_link':1,'trunk_link':1,'primary':0,'secondary':0,'tertiary':0,'residential':0,'unclassified':0,'living_street':0,'primary_link':0,'secondary_link':0,'tertiary_link':0}
cities=[]
for name in ['','aurora']:
 ds=json.load(open(assets/(name+'zones.json')))
 stops=[tuple(s[0]) for d in ds for s in d['stops']]
 polys=[Polygon(d['shape']).buffer(4) for d in ds]
 for p in polys:prepare(p)
 cities.append((name,ds,stops,polys,STRtree(polys),{},[],defaultdict(set)))
for w in osmium.FileProcessor(pbf,osmium.osm.WAY|osmium.osm.NODE).with_locations():
 if not w.is_way() or len(w.nodes)<2:continue
 t=w.tags
 h=t.get('highway')
 if h not in roads or t.get('access') in ('private','no') or t.get('motor_vehicle')=='no':continue
 one=t.get('oneway','yes' if h in ['motorway','motorway_link'] or t.get('junction')=='roundabout' else '')
 n=w.nodes[0]
 if not (39.66<n.lat<39.825 and -105.09<n.lon<-104.812):continue
 for name,ds,stops,polys,tree,xy,edges,neigh in cities:
  if name and n.lon<-104.9 or not name and n.lon>-104.89:continue
  path=[]
  for pt in w.nodes:
   p=(round((pt.lon+(104.865 if name else 104.994))*85650),round(((39.740 if name else 39.746)-pt.lat)*111100))
   path.append((pt.ref,p))
  for (i,a),(j,b) in zip(path,path[1:]):
   line=LineString([a,b]) if a!=b else Point(a)
   req=coverage_rule(line,polys,tree)
   if not req:continue
   xy[i]=a;xy[j]=b
   if one!='-1': edges.append((i,j,roads[h],req))
   if one not in ('yes','1','true'):edges.append((j,i,roads[h],req))
   neigh[i].add(j);neigh[j].add(i)
# Keep stops first and only collapse nodes when direction, coverage and
# road class are unchanged. Use OSM node IDs to separate bridge crossings.
out=[]
for name,ds,stops,polys,tree,xy,edges,neigh in cities:
 bypt=defaultdict(list)
 for i,pt in xy.items():bypt[pt].append(i)
 print(name,len(edges),len(neigh),'missing',len([p for p in stops if p not in bypt]))
 assert all(p in bypt for p in stops)
 nodes=[max(bypt[p],key=lambda i:len(neigh[i])) for p in stops]
 ends=set(nodes)
 graph=defaultdict(dict)
 for i,j,h,req in edges: graph[i][j]=(h,req)
 for i,links in neigh.items():
  if len(links)!=2:ends.add(i);continue
  a,b=links
  if graph[a].get(i)!=graph[i].get(b) or graph[b].get(i)!=graph[i].get(a):ends.add(i)
 nodes+=sorted(ends-set(nodes))
 ids={n:i for i,n in enumerate(nodes)}
 flat=[]
 for node in nodes:
  row=[*xy[node]]
  for nxt,(h,req) in graph[node].items():
   prev=node
   via=[]
   while nxt not in ends:
    via.extend(xy[nxt]);prev,nxt=nxt,next(i for i in neigh[nxt] if i!=prev)
   if nxt==node:continue
   zones=req[0][0] if len(req)==1 and len(req[0])==1 else req
   row.append([ids[nxt],h,zones,*via])
  flat.append(row)
 print(name,'junctions',len(flat),'links',sum(len(v)-2 for v in flat))
 assert len(flat)<65536 and sum(len(v)-2 for v in flat)<65535
 out.append(flat)


# Two directed routes along East Colfax Avenue. Coordinates are emitted in
# each branch's own map projection and anchored at its local passenger stop.
roads={'primary','secondary','tertiary','residential','unclassified','living_street','primary_link','secondary_link','tertiary_link'}
graph=defaultdict(list)
xy={}; start=None;end=None
for w in osmium.FileProcessor(pbf,osmium.osm.WAY|osmium.osm.NODE).with_locations():
 if not w.is_way() or len(w.nodes)<2:continue
 n=w.nodes[0]
 if not (39.725<n.lat<39.755 and -104.93<n.lon<-104.86):continue
 t=w.tags
 if t.get('highway') not in roads or t.get('access') in ('private','no') or t.get('motor_vehicle')=='no':continue
 one=t.get('oneway','yes' if t.get('junction')=='roundabout' else '')
 path=[]
 for pt in w.nodes:
  p=[round((pt.lon+104.994)*85650),round((39.746-pt.lat)*111100)]
  q=[round((pt.lon+104.865)*85650),round((39.740-pt.lat)*111100)]
  if p==[6761,851]:start=pt.ref
  if q==[-1079,-12]:end=pt.ref
  xy[pt.ref]=[p,q];path.append(pt.ref)
 for a,b in zip(path,path[1:]):
  d=math.dist(xy[a][0],xy[b][0])*(1 if t.get('name')=='East Colfax Avenue' else 2)
  if one!='-1':graph[a].append((b,d))
  if one not in ('yes','1','true'):graph[b].append((a,d))
def route(i,j):
 q=[(0,i)];dist={i:0};parent={i:None}
 while q:
  d,n=heapq.heappop(q)
  if n==j:
   path=[]
   while n is not None:path.append(xy[n]);n=parent[n]
   return path[::-1]
  if d>dist[n]:continue
  for b,c in graph[n]:
   if d+c<dist.get(b,1e9):dist[b]=d+c;parent[b]=n;heapq.heappush(q,(d+c,b))
print(start,end)
routes=[route(start,end),route(end,start)]
for ix,(name,data) in enumerate(zip(['denver','aurora'],out)):
 link=[[pt[ix] for k,pt in enumerate(r) if not k or pt[ix]!=r[k-1][ix]] for r in routes[::1-2*ix]]
 print(name,[len(a) for a in link])
 json.dump([data,link],open(assets/(name+'roads.json'),'w'),separators=(',',':'))
