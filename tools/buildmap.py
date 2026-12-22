"""Add districts and rebuild a city's road graph from open street data.

    pip install pyarrow requests shapely
    python tools/buildmap.py denver

Streets come from the Overture Maps transportation theme, which is derived
from OpenStreetMap. The download is cached beside this script. Districts in
tools/outlines.json that are missing from the zones file are appended.
Existing districts and stops keep their numbers, because saves refer to them.
"""
from pathlib import Path
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
import heapq,io,json,math,re,sys
import pyarrow as pa,pyarrow.parquet as pq,requests
from shapely import (LineString,clip_by_rect,Point,Polygon,STRtree,from_wkb,get_coordinates,
                     polygonize,prepare,unary_union)

here=Path(__file__).resolve().parent
assets=here.parent/'assets'
release='release/2026-12-16.0/'
bucket='https://overturemaps-us-west-2.s3.amazonaws.com/'
# Origin of the local meter grid, then the area to download.
cities={
 'denver':('zones','denverroads',39.746,-104.994,(-105.12,39.60,-104.60,39.83)),
 'aurora':('aurorazones','auroraroads',39.740,-104.865,(-105.12,39.60,-104.60,39.83)),
}
kinds={'motorway':2,'trunk':2,'primary':0,'secondary':0,'tertiary':0,
       'residential':0,'unclassified':0,'living_street':0}
reach=2400     # longest pickup drive in meters
spacing=170    # shortest gap between two new stops
most=60        # stops in one district


# --- Download. Only the row groups that touch the city are read.
session=requests.Session()
session.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=32,max_retries=4))
class Remote(io.RawIOBase):
    def __init__(self,key,size):self.url=bucket+key;self.size=size;self.at=0
    def readable(self):return True
    def seekable(self):return True
    def tell(self):return self.at
    def seek(self,offset,whence=0):
        self.at=offset+(0,self.at,self.size)[whence];return self.at
    def read(self,n=-1):
        n=self.size-self.at if n<0 else min(n,self.size-self.at)
        if not n:return b''
        r=session.get(self.url,headers={'Range':f'bytes={self.at}-{self.at+n-1}'},timeout=60)
        r.raise_for_status();self.at+=len(r.content);return r.content
def listing(prefix):
    token=None
    while True:
        r=session.get(bucket,params={'list-type':2,'prefix':prefix,**({'continuation-token':token} if token else {})},timeout=60)
        r.raise_for_status()
        yield from ((k,int(n)) for k,n in re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',r.text))
        token=re.search(r'<NextContinuationToken>(.*?)<',r.text)
        if not token:return
        token=token[1]
def download(box,out):
    columns=['id','geometry','bbox','subtype','class','subclass','names','connectors','access_restrictions']
    def scan(entry):
        f=pq.ParquetFile(Remote(*entry));meta=f.metadata
        at={meta.schema.column(i).path:i for i in range(meta.num_columns)}
        def near(g):
            low=lambda c:meta.row_group(g).column(at['bbox.'+c]).statistics.min
            high=lambda c:meta.row_group(g).column(at['bbox.'+c]).statistics.max
            return low('xmin')<=box[2] and high('xmax')>=box[0] and low('ymin')<=box[3] and high('ymax')>=box[1]
        groups=[g for g in range(meta.num_row_groups) if near(g)]
        return f.read_row_groups(groups,columns=columns) if groups else None
    with ThreadPoolExecutor(16) as pool:
        tables=[t for t in pool.map(scan,listing(release+'theme=transportation/type=segment/')) if t]
    pq.write_table(pa.concat_tables(tables,promote_options='default'),out)


# --- Streets on the local grid
def segments(path,lat,lon,box):
    """Yield kind, street name, node ids, points and the directions open in each piece."""
    for r in pq.read_table(path).to_pylist():
        b=r['bbox']
        if r['subtype']!='road' or r['class'] not in kinds:continue
        if b['xmin']>box[2] or b['xmax']<box[0] or b['ymin']>box[3] or b['ymax']<box[1]:continue
        bans=[]
        for rule in r['access_restrictions'] or []:
            when=rule['when'] or {}
            if rule['access_type']!='denied' or when.get('during') or when.get('vehicle'):continue
            if when.get('mode') and not {'motor_vehicle','car'}&set(when['mode']):continue
            if when.get('using') or when.get('recognized'):continue
            bans.append((when.get('heading'),*(rule['between'] or (0,1))))
        line=from_wkb(r['geometry']);raw=list(line.coords)
        flat=[(x*math.cos(math.radians(lat)),y) for x,y in raw]
        along=[0]
        for a,c in zip(flat,flat[1:]):along.append(along[-1]+math.dist(a,c))
        ids=[f"{r['id']}:{i}" for i in range(len(raw))]
        # Streets meet only where they share a connector. A bridge crossing
        # at the same point has none.
        for c in r['connectors'] or []:
            i=min(range(len(raw)),key=lambda i:abs(along[i]-c['at']*along[-1]))
            ids[i]=c['connector_id']
        points=[(round((x-lon)*85650),round((lat-y)*111100)) for x,y in raw]
        # A ban can cover only part of a street.
        ways=[]
        for a,c in zip(along,along[1:]):
            here=(a+c)/2/(along[-1] or 1);banned={way for way,start,end in bans if start<=here<=end}
            ways.append((not banned&{None,'forward'},not banned&{None,'backward'}))
        kind=kinds[r['class']]
        if kind==2 and r['subclass']=='link':kind=1
        yield kind,(r['names'] or {}).get('primary') or '',ids,points,ways

def coverage_rule(line,polys,tree):
    """An AND of OR clauses. A road along a border serves either side."""
    near=[int(z) for z in tree.query(line)]
    zones=tuple(sorted(z for z in near if polys[z].covers(line)))
    if zones:return (zones,)
    if len(near)<2:return ()
    candidates=[z for z in near if polys[z].intersects(line)]
    if len(candidates)<2 or not unary_union([polys[z] for z in candidates]).covers(line):return ()
    # Split at each boundary. Touching a third district near an intersection
    # must not require that district when two others cover the whole street.
    cuts={0,line.length}
    for z in candidates:
        for pt in get_coordinates(line.intersection(polys[z])):cuts.add(line.project(Point(pt)))
    cuts=sorted(cuts);clauses=set()
    for a,b in zip(cuts,cuts[1:]):
        if b-a<1e-8:continue
        mid=line.interpolate((a+b)/2)
        clauses.add(tuple(sorted(z for z in candidates if polys[z].covers(mid))))
    return tuple(sorted(clauses))

class Network:
    """Every street piece that at least one district covers."""
    def __init__(self,streets,shapes):
        polys=[Polygon(s).buffer(4) for s in shapes]
        for p in polys:prepare(p)
        tree=STRtree(polys);self.xy={};self.name=defaultdict(set)
        self.edges={};self.near=defaultdict(set)
        for kind,name,ids,points,ways in streets:
            for i,j,a,b,(ahead,back) in zip(ids,ids[1:],points,points[1:],ways):
                if i==j or not (ahead or back):continue
                rule=coverage_rule(LineString([a,b]) if a!=b else Point(a),polys,tree)
                if not rule:continue
                self.xy[i]=a;self.xy[j]=b
                if ahead:self.edges[i,j]=(kind,rule)
                if back:self.edges[j,i]=(kind,rule)
                self.near[i].add(j);self.near[j].add(i)
                if not kind and name:self.name[i].add(name);self.name[j].add(name)
        self.at=defaultdict(list)
        for i,p in self.xy.items():self.at[p].append(i)
    def node(self,point):
        return max(self.at[tuple(point)],key=lambda i:(len(self.near[i]),i))
    def within(self,zones):
        """Surface streets open to a company that owns only these districts."""
        graph=defaultdict(list)
        for (i,j),(kind,rule) in self.edges.items():
            if not kind and all(any(z in zones for z in part) for part in rule):
                graph[i].append((j,math.dist(self.xy[i],self.xy[j])))
        return graph

def walk(graph,start,limit=math.inf):
    dist={start:0};parent={};queue=[(0,start)]
    while queue:
        d,n=heapq.heappop(queue)
        if d>dist[n]:continue
        for m,length in graph.get(n,()):
            if d+length<dist.get(m,math.inf) and d+length<=limit:
                dist[m]=d+length;parent[m]=n;heapq.heappush(queue,(d+length,m))
    return dist,parent


# --- Road graph
def build_roads(net,stops):
    missing=[p for p in stops if tuple(p) not in net.at]
    assert not missing,f'Stops off the street network: {missing[:5]}'
    nodes=[net.node(p) for p in stops];ends=set(nodes);out=defaultdict(dict)
    for (i,j),edge in net.edges.items():out[i][j]=edge
    # Keep a node only where direction, coverage or road class changes.
    for i,links in net.near.items():
        if len(links)!=2:ends.add(i);continue
        a,b=links
        if out[a].get(i)!=out[i].get(b) or out[b].get(i)!=out[i].get(a):ends.add(i)
    nodes+=sorted(ends-set(nodes),key=lambda i:(net.xy[i],i))
    number={n:i for i,n in enumerate(nodes)};rows=[]
    for node in nodes:
        row=[*net.xy[node]];links=[]
        for nxt,(kind,rule) in out[node].items():
            prev,via=node,[]
            while nxt not in ends:
                via.extend(net.xy[nxt]);prev,nxt=nxt,next(i for i in net.near[nxt] if i!=prev)
            if nxt!=node:links.append([number[nxt],kind,rule[0][0] if len(rule)==1 and len(rule[0])==1 else rule,*via])
        rows.append(row+sorted(links,key=lambda l:(l[0],len(l),l[3:])))
    count=sum(len(r)-2 for r in rows)
    print(len(stops),'stops',len(rows),'junctions',count,'links')
    assert len(rows)<65536 and count<65535,'The game stores road numbers in 16 bits'
    return rows


# --- New districts. Each is a set of whole blocks, so borders follow streets.
def ring(faces):
    """The outer boundary of a group of blocks, keeping every shared vertex."""
    sides=set()
    for f in faces:
        pts=[(round(x),round(y)) for x,y in Polygon(f).normalize().exterior.coords]
        for a,b in zip(pts,pts[1:]):
            if (b,a) in sides:sides.remove((b,a))
            else:sides.add((a,b))
    after=defaultdict(list)
    for a,b in sorted(sides):after[a].append(b)
    loops=[]
    while after:
        at=min(after);loop=[]
        while True:
            if at in loop:
                # Two corners meet at one point. Close the inner loop there.
                i=loop.index(at);loops.append(loop[i:]);del loop[i:]
                if not i and not after.get(at):break
            if not after.get(at):break
            loop.append(at);nxt=after[at].pop()
            if not after[at]:del after[at]
            at=nxt
    return max(loops,key=lambda l:Polygon(l).area)
def add_shapes(zones,outlines,streets,taken=()):
    """Cut every district, old and new, from one set of blocks.

    Taken shapes belong to a city next door. New districts can touch them.

    Shared borders then have the same points on both sides. Outlines of the
    existing districts move by less than a meter."""
    old=[Polygon(z['shape']) for z in zones]
    lines=[LineString([a,b]) for _,_,_,pts,_ in streets for a,b in zip(pts,pts[1:]) if a!=b]
    lines+=[LineString(p.exterior.coords) for p in [*old,*taken]]
    # Work on whole meters, like the stored shapes.
    net=unary_union(lines,grid_size=1);blocks=list(polygonize(list(net.geoms)).geoms)
    tree=STRtree(blocks);owner={}
    for z,p in [*enumerate(old),*((-1,p) for p in taken)]:
        prepare(p)
        for i in tree.query(p,'intersects'):
            if p.intersection(blocks[i]).area>blocks[i].area*.5:owner[int(i)]=z
    for n,(name,outline) in enumerate(outlines,len(zones)):
        area=Polygon(outline)
        mine=[int(i) for i in tree.query(area,'intersects') if int(i) not in owner and blocks[i].intersection(area).area>blocks[i].area*.7]
        # Drop highway medians that stick out, then keep one connected piece.
        solid=unary_union([blocks[i] for i in mine]).buffer(-30).buffer(31)
        mine=[i for i in mine if blocks[i].intersection(solid).area>blocks[i].area*.85]
        parts=unary_union([blocks[i] for i in mine]).buffer(-.1);parts=max(getattr(parts,'geoms',[parts]),key=lambda p:p.area)
        owner.update((i,n) for i in mine if parts.contains(blocks[i].representative_point()))
    # Every enclosed gap goes to the district it borders most. Existing
    # districts take only slivers, so they never gain real ground.
    whole=unary_union([blocks[i] for i in owner]);whole=max(getattr(whole,'geoms',[whole]),key=lambda p:p.area)
    outer=Polygon(whole.exterior);prepare(outer)
    gaps={int(i) for i in tree.query(outer,'intersects') if int(i) not in owner and outer.contains(blocks[i].representative_point())}
    while gaps:
        joined=False
        for i in sorted(gaps):
            b=blocks[i];thin=b.area<b.length*3;shared=defaultdict(float)
            for j in tree.query(b,'intersects'):
                z=owner.get(int(j))
                if z not in (None,-1) and (thin or z>=len(zones)):shared[z]+=b.boundary.intersection(blocks[j].boundary).length
            if shared and max(shared.values())>0:owner[i]=max(shared,key=shared.get);gaps.remove(i);joined=True
        if not joined:
            # What is left lies inside the next city, and is not ours to fill.
            mine=[i for i in gaps if any(owner.get(int(j),-1)>=0 for j in tree.query(blocks[i],'intersects') if blocks[j].intersection(blocks[i]).length>1)]
            assert not mine,('A gap touches only existing districts',[(blocks[i].representative_point().coords[0],round(blocks[i].area),round(blocks[i].length)) for i in mine])
            break
    groups=defaultdict(list)
    for i,z in owner.items():groups[z].append(blocks[i])
    added=[{'name':name,'x':0,'y':0,'shape':[],'stops':[],'legacy':[]} for name,_ in outlines]
    for n,z in enumerate(zones+added):
        shape=ring(groups[n]);p=Polygon(shape);assert p.is_valid,z['name']
        assert abs(p.area-sum(b.area for b in groups[n]))<1,z['name']+' is in pieces'
        if n<len(old):assert p.symmetric_difference(old[n]).area<p.length,z['name']+' moved'
        else:
            c=p.centroid if p.contains(p.centroid) else p.representative_point()
            z['x'],z['y']=round(c.x/10)*10,round(c.y/10)*10
        z['shape']=[list(q) for q in shape]
    return added

def shortcuts(shape,widest,ratio,largest):
    """Pieces that a short straight line would add to or cut from a shape.

    A piece counts when walking its border takes much longer than the line."""
    pts=[tuple(p) for p in shape.exterior.coords[:-1]];n=len(pts);along=[0]
    for a,b in zip(pts,pts[1:]+pts[:1]):along.append(along[-1]+math.dist(a,b))
    found=[]
    for i in range(n):
        for j in range(i+2,n):
            d=math.dist(pts[i],pts[j])
            if d>widest:continue
            way=along[j]-along[i];short=way<=along[-1]-way;way=min(way,along[-1]-way)
            if way<d*ratio or way-d<60:continue
            piece=Polygon(pts[i:j+1] if short else pts[j:]+pts[:i+1])
            if piece.is_valid and 300<piece.area<largest:found.append(piece)
    return sorted(found,key=lambda p:-p.area)
def tidy_shapes(zones,protect=(),taken=(),first=0):
    """Close notches and trim stubs, so borders read as clean lines.

    Stops never change district. Borders between two districts change
    only where one is number first or later. Returns the ground that changed hands."""
    shapes=[Polygon(z['shape']) for z in zones];moved=[];next_door=unary_union(list(taken))
    stops=[[Point(s[0]) for s in z['stops']] for z in zones]
    fresh=lambda piece:any(p.distance(piece)<1 for p in shapes[first:])
    def border(piece,skip=None):
        near={z:piece.exterior.intersection(p.buffer(1)).length for z,p in enumerate(shapes) if z!=skip and p.distance(piece)<1}
        return max(near.items(),key=lambda v:v[1],default=(None,0))
    def clean(p):
        p=p.buffer(.5,join_style='mitre').buffer(-.5,join_style='mitre')
        return Polygon(max(getattr(p,'geoms',[p]),key=lambda q:q.area).exterior)
    # Closing a notch can leave a stub and the other way around, so repeat both.
    for _ in range(8):
        before=len(moved)
        # Notches in the outer border, which belong to nobody.
        while True:
            whole=clean(unary_union([*shapes,*taken]))
            piece=next((p for p in shortcuts(whole,480,1.7,5e5) if p.intersection(whole).area<p.area*.02),None)
            if piece is None:break
            z,_=border(piece);shapes[z]=clean(unary_union([shapes[z],piece.difference(unary_union([*(p for i,p in enumerate(shapes) if i!=z),next_door]))]));moved.append(piece)
        # Stubs go to the district around them, or go away at the outer border.
        for z in range(len(shapes)):
            while True:
                mine=shapes[z];limit=min(4e5,mine.area*.12)
                for piece in shortcuts(mine,420,2.2,limit):
                    if piece.difference(mine).area>piece.area*.02 or not fresh(piece):continue
                    rest=clean(mine.difference(piece.buffer(.01)))
                    if any(rest.distance(s)>2 for s in stops[z]):continue
                    to,length=border(piece,z);cut=piece.exterior.intersection(rest.buffer(1)).length
                    outside=piece.length-cut-sum(piece.exterior.intersection(p.buffer(1)).length for i,p in enumerate(shapes) if i!=z)
                    # Ground along the next city stays, so the two keep touching.
                    if taken and piece.exterior.intersection(next_door.buffer(2)).length>30:continue
                    if to is None or length<=outside:to=None
                    # A needed street has to stay inside or along its own districts.
                    if any(z in pair and to not in pair and not unary_union([rest,*(shapes[i] for i in pair if i!=z)]).buffer(3).covers(line.intersection(piece.buffer(4))) for pair,line in protect):continue
                    if to is not None:
                        joined=unary_union([shapes[to],piece])
                        if joined.buffer(.6).geom_type!='Polygon':continue
                        shapes[to]=clean(joined)
                    shapes[z]=rest;moved.append(piece);break
                else:break
        if len(moved)==before:break
    else:print('borders still changing after 8 rounds')
    # Share every border point again, on whole meters.
    net=unary_union([LineString(p.exterior.coords) for p in shapes],grid_size=1);groups=defaultdict(list)
    for b in polygonize(list(net.geoms)).geoms:
        best=max(range(len(shapes)),key=lambda z:shapes[z].intersection(b).area)
        if shapes[best].intersection(b).area>b.area*.5 or b.area<b.length*3:groups[best].append(b)
    for z,zone in enumerate(zones):
        shape=ring(groups[z]);assert Polygon(shape).is_valid,zone['name'];zone['shape']=[list(p) for p in shape]
    print(len(moved),'notches and stubs tidied')
    return moved
def way(graph,start,end,net):
    parent=walk(graph,start)[1];line=[net.xy[end]];at=end
    while at!=start:at=parent[at];line.append(net.xy[at])
    return LineString(line)
def tidy(zones,streets,taken=(),fresh=0):
    """Tidy, then keep the streets that a stop or a pair of neighbors needs."""
    where=[(z,k) for z,d in enumerate(zones) for k in range(len(d['stops']))]
    pairs=set()
    for i,(z,k) in enumerate(where):
        for to,*_ in zones[z]['stops'][k][2]:pairs.add(tuple(sorted((z,where[to][0]))))
    pairs=sorted(pairs)
    spot=lambda i:zones[where[i][0]]['stops'][where[i][1]][0]
    def cut_off(net,a,b):
        home=main_component(net.within({a,b}))
        return {i for i,(z,k) in enumerate(where) if z in (a,b) and net.node(zones[z]['stops'][k][0]) not in home}
    first=Network(streets,[z['shape'] for z in zones]);already={p:cut_off(first,*p) for p in pairs}
    protect=[]
    while True:
        done=json.loads(json.dumps(zones));moved=tidy_shapes(done,protect,taken,fresh)
        net=Network(streets,[z['shape'] for z in done]);before=len(protect)
        for a,b in pairs:
            out=cut_off(net,a,b)-already[a,b]
            if not out:continue
            # Keep a round trip between the closest stops that lost each other.
            graph=first.within({a,b})
            if a!=b:trips=[min(((i,k) for i,(z,_) in enumerate(where) if z==a for k,(w,_) in enumerate(where) if w==b),key=lambda p:math.dist(spot(p[0]),spot(p[1])))]
            else:
                rest=[i for i,(z,_) in enumerate(where) if z==a and i not in out]
                trips=[(i,min(rest,key=lambda k:math.dist(spot(i),spot(k)))) for i in out]
            need=unary_union([way(graph,first.node(spot(p)),first.node(spot(q)),first) for i,k in trips for p,q in ((i,k),(k,i))])
            assert not any(pair==(a,b) and need.equals(p) for pair,p in protect),(zones[a]['name'],zones[b]['name'])
            print('keeping streets for',zones[a]['name'],'/',zones[b]['name']);protect.append(((a,b),need))
        if len(protect)==before:return done,moved,net
def refresh_links(zones,moved,net):
    """Find a new way for short drives that crossed ground another district got."""
    if not moved:return
    where=[(z,k) for z,d in enumerate(zones) for k in range(len(d['stops']))];graphs={}
    stop=lambda i:zones[where[i][0]]['stops'][where[i][1]]
    ground=unary_union([p.buffer(5) for p in moved]);prepare(ground);count=lost=0
    for i,(z,k) in enumerate(where):
        trees={}
        for link in stop(i)[2]:
            other=where[link[0]][0];line=LineString([stop(i)[0],*link[2],stop(link[0])[0]])
            if not ground.intersects(line):continue
            pair=frozenset((z,other))
            if pair not in graphs:graphs[pair]=net.within(pair)
            start,end=net.node(stop(i)[0]),net.node(stop(link[0])[0])
            if pair not in trees:trees[pair]=walk(graphs[pair],start)
            dist,parent=trees[pair]
            if end not in dist:lost+=1;continue
            via=[];at=end
            while at!=start:via.append(net.xy[at]);at=parent[at]
            full=LineString([net.xy[start],*via[::-1]])
            link[1:]=[max(1,round(dist[end])),[[round(x),round(y)] for x,y in full.simplify(1.5).coords[1:-1]]];count+=1
    print(count,'short drives checked again,',lost,'without a way')
    assert not lost

def main_component(graph):
    back=defaultdict(list)
    for a,links in graph.items():
        for b,d in links:back[b].append((a,d))
    best=set();left=set(graph)
    while len(left)>len(best):
        n=min(left);group=set(walk(graph,n)[0])&set(walk(back,n)[0]);left-=group
        if len(group)>len(best):best=group
    return best
def add_stops(zones,first,net):
    for z in range(first,len(zones)):
        shape=Polygon(zones[z]['shape']);inner=shape.buffer(-20);prepare(inner)
        nodes=[i for i in main_component(net.within({z})) if len(net.near[i])>2 and net.name[i] and
               inner.contains(Point(net.xy[i])) and net.node(net.xy[i])==i]
        # A fixed shuffle spreads the choice without favoring one side.
        nodes.sort(key=lambda i:(net.xy[i][0]*7919+net.xy[i][1]*104729)%99991)
        gap=spacing
        while True:
            chosen=[]
            for i in nodes:
                if all(math.dist(net.xy[i],net.xy[j])>=gap for j in chosen):chosen.append(i)
            if len(chosen)<=most:break
            gap+=5
        chosen.sort(key=lambda i:math.dist(net.xy[i],(zones[z]['x'],zones[z]['y'])))
        zones[z]['stops']=[[list(net.xy[i]),min(net.name[i]),[]] for i in chosen]
        print(f"{z} {zones[z]['name']}: {shape.area/1e6:.1f} km2, {len(chosen)} stops {gap} m apart")
def add_links(zones,first,net):
    """Short drives to 14 stops at home and the nearest two in each neighbor."""
    base=[];n=0
    for z in zones:base.append(n);n+=len(z['stops'])
    nodes=[[net.node(s[0]) for s in z['stops']] for z in zones]
    shapes=[Polygon(z['shape']) for z in zones];pairs=[]
    def link(z,k,to,dist,parent,m):
        node=nodes[to][m];via=[];at=parent[node]
        while at!=nodes[z][k]:via.append(list(net.xy[at]));at=parent[at]
        # Keep only the bends.
        full=LineString([net.xy[nodes[z][k]],*via[::-1],net.xy[node]]) if via else None
        bends=[[round(x),round(y)] for x,y in full.simplify(1.5).coords[1:-1]] if via else []
        zones[z]['stops'][k][2].append([base[to]+m,round(dist[node]),bends])
    def nearby(z,k,to,graph):
        dist,parent=walk(graph,nodes[z][k],reach)
        return dist,parent,sorted((m for m,node in enumerate(nodes[to]) if 425<=dist.get(node,0)),key=lambda m:dist[nodes[to][m]])
    for z in range(first,len(zones)):
        graph=net.within({z})
        for k in range(len(nodes[z])):
            dist,parent,found=nearby(z,k,z,graph)
            far=found[6:];step=max(1,len(far)/8)
            for m in found[:6]+[far[int(i*step)] for i in range(min(8,len(far)))]:link(z,k,z,dist,parent,m)
    for z in range(first,len(zones)):
        for other in range(z):
            if shapes[z].exterior.intersection(shapes[other].exterior).length<150:continue
            graph=net.within({z,other});home=main_component(graph)
            if not all(i in home for i in nodes[z]+nodes[other]):print('not connected:',zones[z]['name'],zones[other]['name']);continue
            count=0
            for a,b in ((z,other),(other,z)):
                before=count
                for k in range(len(nodes[a])):
                    dist,parent,found=nearby(a,k,b,graph)
                    for m in found[:2]:link(a,k,b,dist,parent,m);count+=1
                if count>before:continue
                # Too far for a short drive, but cars must still get across.
                trips=[]
                for k,start in enumerate(nodes[a]):
                    dist,parent=walk(graph,start)
                    m=min((m for m,node in enumerate(nodes[b]) if dist[node]>=425),key=lambda m:dist[nodes[b][m]])
                    trips.append((dist[nodes[b][m]],k,m,dist,parent))
                for _,k,m,dist,parent in sorted(trips,key=lambda t:t[:3])[:4]:link(a,k,b,dist,parent,m);count+=1
            if count:pairs.append((other,z,count))
    return pairs

def next_door(name,streets,lat,lon,box):
    """Districts of every other city on this city's grid."""
    shapes=[]
    for other,(zone_file,_,olat,olon,_) in cities.items():
        if other==name:continue
        # Grids round differently, so match borders by street corner.
        here_at={i:p for _,_,ids,pts,_ in streets for i,p in zip(ids,pts)}
        same={p:here_at[i] for _,_,ids,pts,_ in segments(here/f'{name}.parquet',olat,olon,box) for i,p in zip(ids,pts) if i in here_at}
        move=lambda p:same.get(tuple(p),(round(p[0]+(olon-lon)*85650),round(p[1]+(lat-olat)*111100)))
        for z in json.loads((assets/f'{zone_file}.json').read_text()):shapes.append(Polygon([move(p) for p in z['shape']]).buffer(0))
    return shapes

def main(name):
    zone_file,road_file,lat,lon,box=cities[name]
    cache=here/f'{name}.parquet'
    if not cache.exists():download(box,cache)
    streets=list(segments(cache,lat,lon,box))
    zones=json.loads((assets/f'{zone_file}.json').read_text());first=len(zones)
    have={z['name'] for z in zones}
    outlines=[o for o in json.loads((here/'outlines.json').read_text()).get(name,[]) if o[0] not in have]
    taken=next_door(name,streets,lat,lon,box)
    if outlines:zones+=add_shapes(zones,outlines,streets,taken)
    zones,moved,net=tidy(zones,streets,taken,first if outlines else 0)
    refresh_links(zones,moved,net)
    if outlines:
        add_stops(zones,first,net)
        for a,b,count in add_links(zones,first,net):print('neighbors',a,b,zones[a]['name'],'/',zones[b]['name'],count)
    (assets/f'{zone_file}.json').write_text(json.dumps(zones,separators=(',',':'),ensure_ascii=False))
    rows=build_roads(net,[s[0] for z in zones for s in z['stops']])
    road_path=assets/f'{road_file}.json'
    corridor=json.loads(road_path.read_text())[1]   # the express route stays as it is
    road_path.write_text(json.dumps([rows,corridor],separators=(',',':')))

# --- Streets that carry riders between two cities whose districts touch
def crossings(name,other):
    """Route one round trip over every shared border, on both cities' grids.

    The first two roads in each file belong to the Colfax express and stay."""
    zone_file,road_file,lat,lon,box=cities[name];far_file,far_roads,flat,flon,_=cities[other]
    path=here/f'{name}.parquet';streets=list(segments(path,lat,lon,box))
    far_xy={i:p for _,_,ids,pts,_ in segments(path,flat,flon,box) for i,p in zip(ids,pts)}
    zones=json.loads((assets/f'{zone_file}.json').read_text());far=json.loads((assets/f'{far_file}.json').read_text())
    shapes=[Polygon(z['shape']) for z in zones];doors=next_door(name,streets,lat,lon,box);n=len(zones)
    net=Network(streets,[z['shape'] for z in zones]+[list(p.exterior.coords) for p in doors])
    far_at=defaultdict(list)
    for i in net.xy:far_at[far_xy[i]].append(i)
    def ids(zs,node):
        out=[];k=0
        for z in zs:out.append([(k+j,node(s[0])) for j,s in enumerate(z['stops'])]);k+=len(z['stops'])
        return out
    near=ids(zones,net.node);away=ids(far,lambda p:max(far_at[tuple(p)],key=lambda i:(len(net.near[i]),i)))
    mine=[];theirs=[];facts=[]
    for a,door in enumerate(doors):
        for z,p in enumerate(shapes):
            if p.buffer(3).intersection(door.exterior).length<150:continue
            graph=net.within({z,n+a});edge=p.buffer(3).intersection(door.exterior);best=None;reverse=defaultdict(list)
            for q,links in graph.items():
                for w,d in links:reverse[w].append((q,d))
            for i,x in near[z]:
                dist,home=walk(graph,x,2600)[0],walk(reverse,x,4500)[0]
                for j,y in away[a]:
                    if y not in home or dist.get(y,0)<900:continue
                    # Prefer about a mile, with both ends well clear of the border.
                    clear=min(Point(net.xy[x]).distance(edge),Point(net.xy[y]).distance(edge),400)
                    score=abs(dist[y]-1600)+abs(home[y]-1600)-2*clear
                    if best is None or score<best[0]:best=(score,i,j,x,y)
            if not best:print('no way across:',zones[z]['name'],far[a]['name']);continue
            _,i,j,x,y=best
            def trip(start,end):
                parent=walk(graph,start)[1];line=[end]
                while line[-1]!=start:line.append(parent[line[-1]])
                return line[::-1]
            there,back=trip(x,y),trip(y,x);on=lambda xy,line:[list(xy[q]) for q in line]
            mine+=[on(net.xy,there),on(net.xy,back)];theirs+=[on(far_xy,back),on(far_xy,there)]
            facts.append((z,a,i,j,zones[z]['name'],far[a]['name'],[s for q in zones for s in q['stops']][i][1],[s for q in far for s in q['stops']][j][1],round(LineString(mine[-2]).length),round(LineString(mine[-1]).length)))
    for f in facts:print('crossing',*f)
    for file,roads in ((road_file,mine),(far_roads,theirs)):
        at=assets/f'{file}.json';rows,corridor=json.loads(at.read_text())
        at.write_text(json.dumps([rows,corridor[:2]+roads],separators=(',',':')))

def widen(name,other,right):
    """Extend the drawn base map of one city east, with the base of another."""
    _,_,lat,lon,_=cities[name];_,_,flat,flon,_=cities[other];dx,dy=(flon-lon)*85650,(lat-flat)*111100
    at=assets/f'{name}.json';base=json.loads(at.read_text());more=json.loads((assets/f'{other}.json').read_text())
    left=11500;assert right>left
    for layer,path in more.items():
        parts=[];solid='Z' in path
        # A shape can hold several rings. Keep each ring, as the map fills them even-odd.
        for piece in path.split('M')[1:]:
            pts=[(float(x)+dx,float(y)+dy) for x,y in (p.split(',') for p in piece.replace('Z','').split())]
            if len(pts)<2+solid:continue
            cut=clip_by_rect(Polygon(pts).buffer(0) if solid else LineString(pts),left,-9000,right,9000)
            for g in getattr(cut,'geoms',[cut]):
                if g.is_empty or g.geom_type not in ('Polygon','LineString'):continue
                ring_=g.exterior.coords[:-1] if solid else g.coords
                parts.append('M'+' '.join(f'{round(x)},{round(y)}' for x,y in ring_)+('Z' if solid else ''))
        base[layer]+=''.join(parts)
    at.write_text(json.dumps(base,separators=(',',':')))

if __name__=='__main__':(crossings if len(sys.argv)>2 else main)(*sys.argv[1:])
