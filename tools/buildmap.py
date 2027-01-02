"""Add districts and rebuild a city's road graph from open street data.

    pip install pyarrow requests shapely
    python tools/buildmap.py denver            districts, stops and roads
    python tools/buildmap.py boulder --base    the drawn map behind them
    python tools/buildmap.py aurora --south    draw that map further south
    python tools/buildmap.py aurora --grow south=15500    after moving an edge out
    python tools/buildmap.py region --base     main roads between far cities

Streets come from the Overture Maps transportation theme, which is derived
from OpenStreetMap. The download is cached beside this script. Districts in
tools/outlines.json that are missing from the zones file are appended.
Existing districts and stops keep their numbers, because saves refer to them.
"""
from pathlib import Path
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
import heapq,io,json,math,re,sys
import pyarrow as pa,pyarrow.compute as pc,pyarrow.parquet as pq,requests
from shapely import (LineString,MultiLineString,line_merge,box,box as rectangle,clip_by_rect,Point,Polygon,STRtree,from_wkb,get_coordinates,
                     polygonize,prepare,transform,unary_union)

here=Path(__file__).resolve().parent
assets=here.parent/'assets'
release='release/2026-12-16.0/'
bucket='https://overturemaps-us-west-2.s3.amazonaws.com/'
# Districts, roads and base map files, origin of the local meter grid, then
# the area to download.
cities={
 'denver':('zones','denverroads',39.746,-104.994,(-105.12,39.60,-104.60,39.83)),
 'boulder':('boulderzones','boulderroads',40.017,-105.262,(-105.42,39.87,-105.12,40.17)),
 'aurora':('aurorazones','auroraroads',39.740,-104.865,(-105.12,39.52,-104.60,39.84)),
 'springs':('springszones','springsroads',38.875,-104.795,(-105.02,38.68,-104.57,39.07)),
 'collins':('collinszones','collinsroads',40.555,-105.065,(-105.22,40.40,-104.91,40.71)),
 'lakewood':('lakewoodzones','lakewoodroads',39.700,-105.125,(-105.28,39.55,-104.97,39.85)),
 'arvada':('arvadazones','arvadaroads',39.815,-105.130,(-105.30,39.66,-104.96,39.97)),
 'westminster':('westminsterzones','westminsterroads',39.885,-105.045,(-105.21,39.73,-104.87,40.04)),
 'slc':('slczones','slcroads',40.755,-111.891,(-112.05,40.60,-111.73,40.91)),
 'thornton':('thorntonzones','thorntonroads',39.915,-104.945,(-105.11,39.76,-104.78,40.07)),
 'centennial':('centennialzones','centennialroads',39.600,-104.945,(-105.10,39.45,-104.69,39.75)),
 'broomfield':('broomfieldzones','broomfieldroads',39.965,-105.080,(-105.25,39.81,-104.92,40.13)),
 'phoenix':('phoenixzones','phoenixroads',33.462,-112.000,(-112.17,33.30,-111.83,33.62)),
 'sf':('sfzones','sfroads',37.710,-122.435,(-122.66,37.53,-122.21,37.89)),
 'vegas':('vegaszones','vegasroads',36.125,-115.155,(-115.33,35.965,-114.98,36.285)),
 'seattle':('seattlezones','seattleroads',47.565,-122.335,(-122.58,47.37,-122.09,47.76)),
 'junction':('junctionzones','junctionroads',39.090,-108.550,(-108.80,38.97,-108.29,39.21)),
 'chicago':('chicagozones','chicagoroads',41.885,-87.655,(-87.83,41.73,-87.48,42.04)),
 'austin':('austinzones','austinroads',30.270,-97.740,(-97.90,30.10,-97.56,30.45)),
 'pueblo':('pueblozones','puebloroads',38.285,-104.650,(-104.84,38.15,-104.46,38.42)),
 'miami':('miamizones','miamiroads',25.790,-80.210,(-80.38,25.64,-80.09,25.95)),
 'mesa':('mesazones','mesaroads',33.420,-111.765,(-111.94,33.265,-111.59,33.575)),
 'dc':('dczones','dcroads',38.890,-77.040,(-77.25,38.72,-76.83,39.06)),
 'la':('lazones','laroads',34.030,-118.360,(-118.54,33.90,-118.18,34.16)),
 'longisland':('longislandzones','longislandroads',40.860,-72.820,(-73.79,40.52,-71.84,41.20)),
}
# Meters in a degree of longitude, as `degree` in the city file. Colorado's
# figure is the usual one.
degrees={'mesa':92960,'dc':86760,'austin':96223,'miami':100290,'chicago':83000,'phoenix':92960,'sf':88177,'vegas':90020,'seattle':75250,'la':92350,'junction':86530,'longisland':84340}
degree=lambda name:degrees.get(name,85650)
kinds={'motorway':2,'trunk':2,'primary':0,'secondary':0,'tertiary':0,
       'residential':0,'unclassified':0,'living_street':0}
# Trunk roads that are ordinary main streets, with lights and driveways.
main_streets={'dc','pueblo','austin','miami','junction','boulder','springs','collins','sf','seattle','longisland'}
speedways={'miami':{'Okeechobee Road','Snapper Creek Expressway'},'seattle':{'','Aurora Avenue North'},'longisland':{'','Nassau Expressway','Rockaway Boulevard'}}   # but these are not
# The game numbers up to 65,535 street links. These have more, so dead ends go.
crowded={'miami','seattle'}
reach=2400     # longest pickup drive in meters
spacing=170    # shortest gap between two new stops
most=60        # stops in one district
# A district here is a whole town. It gets fewer stops, further apart, and only the streets between them.
vast={'longisland':30}
# Boats that carry cars. They count as streets, so a car can take one.
ferries={'longisland':{'North Ferry','South Ferry'}}
few=24         # below this, stops also go between corners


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
refused=str.maketrans({'&':'and','<':None,'>':None,'"':None})   # signs a save cannot hold in a name
street_columns=['id','geometry','bbox','subtype','class','subclass','names','connectors','access_restrictions']
def download(box,out,source='theme=transportation/type=segment/',columns=street_columns,keep=None):
    def scan(entry):
        f=pq.ParquetFile(Remote(*entry));meta=f.metadata
        at={meta.schema.column(i).path:i for i in range(meta.num_columns)}
        def near(g):
            low=lambda c:meta.row_group(g).column(at['bbox.'+c]).statistics.min
            high=lambda c:meta.row_group(g).column(at['bbox.'+c]).statistics.max
            return low('xmin')<=box[2] and high('xmax')>=box[0] and low('ymin')<=box[3] and high('ymax')>=box[1]
        groups=[g for g in range(meta.num_row_groups) if near(g)]
        if not groups:return None
        found=f.read_row_groups(groups,columns=columns);return found if keep is None else found.filter(keep)
    with ThreadPoolExecutor(16) as pool:
        tables=[t for t in pool.map(scan,listing(release+source)) if t]
    pq.write_table(pa.concat_tables(tables,promote_options='default'),out)


# --- Streets on the local grid
def segments(path,lat,lon,box):
    """Yield kind, street name, node ids, points and the directions open in each piece."""
    across=degree(path.stem)
    for r in pq.read_table(path).to_pylist():
        b=r['bbox']
        boat=r['subtype']=='water' and ((r['names'] or {}).get('primary') in ferries.get(path.stem,()))
        if not boat and (r['subtype']!='road' or r['class'] not in kinds):continue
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
        points=[(round((x-lon)*across),round((lat-y)*111100)) for x,y in raw]
        # A ban can cover only part of a street.
        ways=[]
        for a,c in zip(along,along[1:]):
            here=(a+c)/2/(along[-1] or 1);banned={way for way,start,end in bans if start<=here<=end}
            ways.append((not banned&{None,'forward'},not banned&{None,'backward'}))
        kind=0 if boat else kinds[r['class']]
        if r['class']=='trunk' and path.stem in main_streets and ((r['names'] or {}).get('primary') or '') not in speedways.get(path.stem,()):kind=0
        if kind==2 and r['subclass']=='link':kind=1
        yield kind,((r['names'] or {}).get('primary') or '').translate(refused),ids,points,ways

def coverage_rule(line,polys,tree):
    """An AND of OR clauses. A road along a border serves either side."""
    near=[int(z) for z in tree.query(line)]
    whole=tuple(sorted(z for z in near if polys[z].covers(line)))
    candidates=[z for z in near if polys[z].intersects(line)]
    if len(whole)==len(candidates) or line.length==0:return (whole,) if whole else ()
    if not whole and (len(candidates)<2 or not unary_union([polys[z] for z in candidates]).covers(line)):return ()
    # Split at each boundary. Touching a third district near an intersection
    # must not require that district when two others cover the whole street,
    # and a district that covers it all must not shut out two that share it.
    cuts={0,line.length}
    for z in candidates:
        for pt in get_coordinates(line.intersection(polys[z])):cuts.add(line.project(Point(pt)))
    cuts=sorted(cuts);clauses=set()
    for a,b in zip(cuts,cuts[1:]):
        if b-a<1e-8:continue
        mid=line.interpolate((a+b)/2)
        clauses.add(tuple(sorted(z for z in candidates if polys[z].covers(mid))))
    # A clause that holds whenever another does adds nothing.
    return tuple(sorted(c for c in clauses if not any(set(o)<set(c) for o in clauses)))

# The only ways over the water are highways, so their ramps and decks count as streets: cars may cross
# before Highway Navigation. Each is the two districts at its ends, then any third it passes on the way.
bridges={'sf':[('South Beach','Treasure Island'),('Treasure Island','Port of Oakland'),('Crissy Field','Fort Baker')],
 'longisland':[('Bay Shore','Gilgo Beach','West Islip'),('Bellmore','Jones Beach','Seaford'),('Lido Beach','Jones Beach'),('Merrick','Jones Beach','Freeport')],
 'seattle':[('Madison Park','Hunts Point','Montlake'),('Mount Baker','Mercer Island'),('Mercer Island','Enatai')]}
over={}         # the street pieces of each bridge, with the two districts that open it
def open_bridges(name,streets,zones):
    """Find the shortest way over each bridge, both ways, and turn it into a street."""
    over.clear();number={z['name']:i for i,z in enumerate(zones)};net=Network(streets,[z['shape'] for z in zones]);found={}
    length=lambda line:round(sum(math.dist(net.xy[i],net.xy[j]) for i,j in zip(line,line[1:])))
    for ends in bridges.get(name,()):
        if not all(n in number for n in ends):continue
        ok=[number[n] for n in ends];a,b=ok[:2];here,there=(main_component(net.within({z})) for z in (a,b));graph=defaultdict(list)
        for (i,j),(_,rule) in net.edges.items():
            if all(any(z in ok for z in part) for part in rule):graph[i].append((j,math.dist(net.xy[i],net.xy[j])))
        def path(starts,goals):
            graph['']=[(i,0) for i in starts];dist,parent=walk(graph,'');goals=[i for i in goals if i in dist];del graph['']
            if not goals:return []
            line=[min(goals,key=lambda i:(dist[i],i))]
            while parent[line[-1]]!='':line.append(parent[line[-1]])
            return line[::-1]
        out,back=path(sorted(here),sorted(there)),path(sorted(there),sorted(here));assert out or back,ends
        # Where one way has no ramp of its own, cars come back along the other.
        for line in (out or back[::-1],back or out[::-1]):found.update({(i,j):(a,b) for i,j in zip(line,line[1:])})
        print('bridge',*ends[:2],length(out) or 'no ramp',length(back) or 'no ramp')
    over.update(found)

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
                for way in ((i,j),(j,i)):
                    if way in over:self.edges[way]=(0,tuple(sorted({part if set(part)&set(over[way]) else tuple(sorted({*part,*over[way]})) for part in rule})))
                self.near[i].add(j);self.near[j].add(i)
                if not kind and name:self.name[i].add(name);self.name[j].add(name)
        self.at=defaultdict(list)
        for i,p in self.xy.items():self.at[p].append(i)
    def node(self,point):
        return max(self.at[tuple(point)],key=lambda i:(len(self.near[i]),i))
    def within(self,zones):
        """Surface streets open to a company that owns only these districts."""
        # Sorted by district once, as a large map has over a million pieces.
        if getattr(self,'sorted',None)!=(id(self.edges),len(self.edges)):
            self.sorted=id(self.edges),len(self.edges);self.by=defaultdict(list)
            for n,((i,j),(kind,rule)) in enumerate(self.edges.items()):
                if not kind:
                    for z in rule[0]:self.by[z].append((n,i,j,rule))
        graph=defaultdict(list)
        for n,i,j,rule in sorted({p for z in zones for p in self.by.get(z,())}):
            if all(any(z in zones for z in part) for part in rule):graph[i].append((j,math.dist(self.xy[i],self.xy[j])))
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
def build_roads(net,stops,thin=False):
    missing=[p for p in stops if tuple(p) not in net.at]
    assert not missing,f'Stops off the street network: {missing[:5]}'
    nodes=[net.node(p) for p in stops];ends=set(nodes);out=defaultdict(dict)
    for (i,j),edge in net.edges.items():out[i][j]=edge
    if thin:
        # No car ever drives into a dead end without a stop.
        spare=[i for i,links in net.near.items() if len(links)==1 and i not in ends]
        while spare:
            i=spare.pop()
            for j in net.near.pop(i,()):
                out[i].pop(j,None);out[j].pop(i,None);net.near[j].discard(i)
                if len(net.near[j])==1 and j not in ends:spare.append(j)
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
def open_country(town):
    return [q for body in getattr(town,'geoms',[town]) for q in map(Polygon,body.interiors) if q.area>3e6]
def add_shapes(zones,outlines,streets,taken=(),edges=()):
    """Cut every district, old and new, from one set of blocks.

    Taken shapes belong to a city next door. New districts can touch them.
    Edges are straight borders for ground where no street runs.

    Shared borders then have the same points on both sides. Outlines of the
    existing districts move by less than a meter."""
    old=[Polygon(z['shape']) for z in zones]
    lines=[LineString([a,b]) for _,_,_,pts,_ in streets for a,b in zip(pts,pts[1:]) if a!=b]
    lines+=[LineString(p.exterior.coords) for p in [*old,*taken]]+[LineString(e) for e in edges]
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
        solid=unary_union([blocks[i] for i in mine]).buffer(-30,join_style='mitre').buffer(31,join_style='mitre')
        mine=[i for i in mine if blocks[i].intersection(solid).area>blocks[i].area*.85]
        parts=unary_union([blocks[i] for i in mine]).buffer(-.1);parts=max(getattr(parts,'geoms',[parts]),key=lambda p:p.area)
        owner.update((i,n) for i in mine if parts.contains(blocks[i].representative_point()))
    # Every enclosed gap goes to the district it borders most. Existing
    # districts take only slivers, so they never gain real ground.
    whole=unary_union([blocks[i] for i in owner]);whole=max(getattr(whole,'geoms',[whole]),key=lambda p:p.area)
    outer=Polygon(whole.exterior);prepare(outer)
    gaps={int(i) for i in tree.query(outer,'intersects') if int(i) not in owner and outer.contains(blocks[i].representative_point())}
    # Open country that a ring of districts happens to surround stays open.
    country=unary_union(open_country(whole));gaps={i for i in gaps if not country.contains(blocks[i].representative_point())}
    # So does ground between a straight border and the first street inside it.
    hem=unary_union([LineString(e) for e in edges]).buffer(1);inside=unary_union([Polygon(o) for _,o in outlines])
    gaps|={int(i) for i in tree.query(hem,'intersects') if int(i) not in owner and blocks[i].boundary.intersection(hem).length>30
           and blocks[i].intersection(inside).area>blocks[i].area*.7}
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
    def grouped():
        groups=defaultdict(list)
        for i,z in owner.items():groups[z].append(blocks[i])
        return groups
    # A new district takes the specks its border runs around, and leaves those it only meets at a corner to a neighbor.
    for n in range(len(zones),len(zones)+len(outlines)):
        p=unary_union([blocks[i] for i,z in owner.items() if z==n]);p=Polygon(max(getattr(p,'geoms',[p]),key=lambda q:q.area).exterior);prepare(p)
        for i in map(int,tree.query(p,'intersects')):
            inside=p.contains(blocks[i].representative_point())
            if inside and i not in owner:owner[i]=n
            elif not inside and owner.get(i)==n:
                shared=defaultdict(float)
                for j in map(int,tree.query(blocks[i],'intersects')):
                    if owner.get(j,n)!=n:shared[owner[j]]+=blocks[i].boundary.intersection(blocks[j].boundary).length
                del owner[i]
                if shared and max(shared.values())>0:owner[i]=max(shared,key=shared.get)
    groups=grouped()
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
    wide={};beside=next_door.buffer(2)
    def fat(z):
        # A meter wider on every side. Kept until the district changes.
        if wide.get(z,(None,))[0] is not shapes[z]:b=shapes[z].buffer(1);wide[z]=(shapes[z],b,b.bounds)
        return wide[z][1]
    def around(piece):
        # Districts within a meter. A look at the bounds rules out most of town.
        a,b,c,d=piece.bounds
        for z in range(len(shapes)):
            fat(z);w,s,e,n=wide[z][2]
            if w<=c and e>=a and s<=d and n>=b and shapes[z].distance(piece)<1:yield z
    def border(piece,skip=None):
        near={z:piece.exterior.intersection(fat(z)).length for z in around(piece) if z!=skip}
        return max(near.items(),key=lambda v:v[1],default=(None,0))
    def clean(p):
        p=p.buffer(.5,join_style='mitre').buffer(-.5,join_style='mitre')
        return Polygon(max(getattr(p,'geoms',[p]),key=lambda q:q.area).exterior)
    def share(strip):
        # Every district gets the part along its own side. A long median given
        # to one of them would fall apart with the next cut.
        wide=2.6*strip.area/strip.length+2;along=lambda z:strip.exterior.intersection(fat(z)).length
        for z in sorted(set(around(strip)),key=along,reverse=True):
            part=strip.intersection(shapes[z].buffer(wide,join_style='mitre'));strip=strip.difference(part)
            shapes[z]=clean(unary_union([shapes[z],part.difference(next_door)]))
    # Closing a notch can leave a stub and the other way around, so repeat both.
    # Two districts could hand each other the same corner forever, so once is enough.
    given=set()
    for _ in range(8):
        before=len(moved)
        # A median between two districts can be open at the edge of town. Left so,
        # it would read as a deep notch and cut the corner beside it.
        # The next city can also close its open end, which leaves a hole.
        whole=unary_union([*shapes,*taken]).buffer(.5,join_style='mitre').buffer(-.5,join_style='mitre')
        # A median can also cut a district off from all the others, so look at every body.
        bodies=getattr(whole,'geoms',[whole]);holes=[q for body in bodies for q in map(Polygon,body.interiors) if q.area<5e5];whole=unary_union([Polygon(body.exterior) for body in bodies])
        shut=whole.buffer(20,join_style='mitre').buffer(-20,join_style='mitre').difference(whole)
        for piece in [*getattr(shut,'geoms',[shut]),*holes]:
            if piece.area<50 or max(around(piece),default=-1)<first:continue
            share(piece);moved.append(piece)
        # Notches in the outer border, which belong to nobody.
        while True:
            whole=clean(unary_union([*shapes,*taken]))
            piece=next((p for p in shortcuts(whole,480,1.85,5e5) if p.intersection(whole).area<p.area*.02 and border(p)[0] is not None),None)
            if piece is None:break
            z,_=border(piece);shapes[z]=clean(unary_union([shapes[z],piece.difference(unary_union([*(p for i,p in enumerate(shapes) if i!=z),next_door]))]));moved.append(piece)
        # Stubs go to the district around them, or go away at the outer border.
        for z in range(len(shapes)):
            while True:
                mine=shapes[z];limit=min(4e5,mine.area*.12)
                for piece in shortcuts(mine,420,2.2,limit):
                    if piece.difference(mine).area>piece.area*.02 or z<first and max(around(piece),default=-1)<first:continue
                    rest=clean(mine.difference(piece.buffer(.01)))
                    if any(rest.distance(s)>2 for s in stops[z]):continue
                    to,length=border(piece,z);cut=piece.exterior.intersection(rest.buffer(1)).length
                    outside=piece.length-cut-sum(piece.exterior.intersection(fat(i)).length for i in around(piece) if i!=z)
                    # Where two streets meet at a slant, the corner is clean and stays too.
                    tall=max(rest.distance(Point(p)) for p in piece.exterior.coords)
                    if tall<2.6*cut and piece.area<.75*cut*tall and piece.area>.6*piece.convex_hull.area:continue
                    # Ground along the next city stays, so the two keep touching.
                    if taken and piece.exterior.intersection(beside).length>30:continue
                    if to is None or length<=outside:
                        # A sharp corner against a neighbor is no stub. Cutting it leaves a wedge.
                        if length>outside*.4:continue
                        to=None
                    trade=(z,to,round(piece.area),*map(round,piece.bounds))
                    if trade in given:continue
                    # A needed street has to stay inside or along its own districts.
                    if any(z in pair and to not in pair and not unary_union([rest,*(shapes[i] for i in pair if i!=z)]).buffer(3).covers(line.intersection(piece.buffer(4))) for pair,line in protect):continue
                    if to is not None:
                        joined=unary_union([shapes[to],piece])
                        if joined.buffer(.6).geom_type!='Polygon':continue
                        shapes[to]=clean(joined)
                    shapes[z]=rest;moved.append(piece);given.add(trade);break
                else:break
        if len(moved)==before:break
    else:print('borders still changing after 8 rounds')
    # Share every border point again, on whole meters.
    net=unary_union([LineString(p.exterior.coords) for p in shapes],grid_size=1);groups=defaultdict(list)
    town=unary_union(shapes);filled=clean(town).difference(unary_union(open_country(town.buffer(.5,join_style='mitre'))))
    for b in polygonize(list(net.geoms)).geoms:
        best=max(range(len(shapes)),key=lambda z:shapes[z].intersection(b).area);held=shapes[best].intersection(b).area
        if held>b.area*.5 or 0<held and b.area<b.length*3:groups[best].append(b)
        # Trimming can leave a patch or a sliver in the middle of town that nobody holds.
        elif filled.contains(b.representative_point()) and not next_door.contains(b.representative_point()):groups[border(b)[0]].append(b)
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
    # A causeway over open water is the only way across, so a new district keeps it.
    spans=unary_union([LineString(pts) for kind,name,_,pts,_ in streets if not kind and name.endswith('Causeway')])
    protect=[((z,),line) for z in range(fresh,len(zones)) if fresh or not where for line in [spans.intersection(Polygon(zones[z]['shape']))] if line.length>100]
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
def call(i):return task(i)
def spread(work,items):
    """Do a job for every item on all processors, and keep the order."""
    global task
    from multiprocessing import get_context
    task=work
    with get_context('fork').Pool() as pool:return pool.map(call,items,1)
def add_stops(zones,first,net,most=most):
    def choose(z):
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
        # In open country homes stand along the road, far from any corner.
        if len(chosen)<few:
            curbs=[i for i in main_component(net.within({z})) if net.name[i] and not any('Highway' in s for s in net.name[i]) and
                   inner.contains(Point(net.xy[i])) and net.node(net.xy[i])==i]
            curbs.sort(key=lambda i:(net.xy[i][0]*7919+net.xy[i][1]*104729)%99991)
            for i in curbs:
                if len(chosen)<few and all(math.dist(net.xy[i],net.xy[j])>=spacing for j in chosen):chosen.append(i)
        chosen.sort(key=lambda i:math.dist(net.xy[i],(zones[z]['x'],zones[z]['y'])))
        return [[list(net.xy[i]),min(net.name[i]),[]] for i in chosen],(f"{z} {zones[z]['name']}: {shape.area/1e6:.1f} km2, {len(chosen)} stops {gap} m apart")
    new=range(first,len(zones))
    for z,(stops,said) in zip(new,spread(choose,new)):zones[z]['stops']=stops;print(said)
def add_links(zones,first,net):
    """Short drives to 14 stops at home and the nearest two in each neighbor."""
    base=[];n=0;made=[]
    for z in zones:base.append(n);n+=len(z['stops'])
    nodes=[[net.node(s[0]) for s in z['stops']] for z in zones]
    shapes=[Polygon(z['shape']) for z in zones];pairs=[];spans=[{*ends[:2]} for city in bridges.values() for ends in city]
    def link(z,k,to,dist,parent,m):
        node=nodes[to][m];via=[];at=parent[node]
        while at!=nodes[z][k]:via.append(list(net.xy[at]));at=parent[at]
        # Keep only the bends.
        full=LineString([net.xy[nodes[z][k]],*via[::-1],net.xy[node]]) if via else None
        bends=[[round(x),round(y)] for x,y in full.simplify(1.5).coords[1:-1]] if via else []
        l=[base[to]+m,round(dist[node]),bends];zones[z]['stops'][k][2].append(l);made.append((z,k,l))
    def nearby(z,k,to,graph,limit=reach):
        dist,parent=walk(graph,nodes[z][k],limit)
        return dist,parent,sorted((m for m,node in enumerate(nodes[to]) if 425<=dist.get(node,0)),key=lambda m:dist[nodes[to][m]])
    def at_home(z):
        graph=net.within({z})
        for k in range(len(nodes[z])):
            dist,parent,found=nearby(z,k,z,graph)
            if not found:   # a remote stop still needs rides at home
                dist,parent,found=nearby(z,k,z,graph,math.inf);found=found[:2]
            far=found[6:];step=max(1,len(far)/8)
            for m in found[:6]+[far[int(i*step)] for i in range(min(8,len(far)))]:link(z,k,z,dist,parent,m)
        # Join any group of stops too far out for a short drive, both ways.
        while True:
            here={k:[(l[0]-base[z],l[1]) for l in s[2]] for k,s in enumerate(zones[z]['stops'])}
            core=main_component(here);rest=[k for k in here if k not in core]
            if not rest:break
            k,m=min(((k,m) for k in rest for m in core),key=lambda p:walk(graph,nodes[z][p[0]])[0][nodes[z][p[1]]])
            for start,end in ((k,m),(m,k)):link(z,start,z,*walk(graph,nodes[z][start]),end)
        return [s[2] for s in zones[z]['stops']]
    new=range(first,len(zones))
    for z,links in zip(new,spread(at_home,new)):
        for s,l in zip(zones[z]['stops'],links):s[2][:]=l
    def across(ends):
        z,other=ends;made.clear()
        # A bridge can be narrower than a border has to be.
        if {zones[z]['name'],zones[other]['name']} not in spans and shapes[z].exterior.intersection(shapes[other].exterior).length<150:return None
        graph=net.within({z,other});home=main_component(graph)
        if not all(i in home for i in nodes[z]+nodes[other]):return 'not connected: '+zones[z]['name']+' / '+zones[other]['name']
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
        return count,[*made]
    ends=[(z,other) for z in new for other in range(z)]
    for (z,other),got in zip(ends,spread(across,ends)):
        if type(got) is str:print(got)
        elif got and got[0]:
            pairs.append((other,z,got[0]))
            for a,k,l in got[1]:zones[a]['stops'][k][2].append(l)
    return pairs

def next_door(name,streets,lat,lon,box,only=None):
    """Districts of every other city on this city's grid, or all of one city in map order."""
    shapes=[]
    for other,(zone_file,_,olat,olon,_) in cities.items():
        if other==name or only and other!=only:continue
        if box[0]>cities[other][4][2] or box[2]<cities[other][4][0]:continue
        # Grids round differently, so match borders by street corner.
        here_at={i:p for _,_,ids,pts,_ in streets for i,p in zip(ids,pts)}
        same={p:here_at[i] for _,_,ids,pts,_ in segments(here/f'{name}.parquet',olat,olon,box) for i,p in zip(ids,pts) if i in here_at}
        move=lambda p:same.get(tuple(p),(round(p[0]+(olon-lon)*degree(name)),round(p[1]+(lat-olat)*111100)))
        for z in json.loads((assets/f'{zone_file}.json').read_text()):shapes.append(Polygon([move(p) for p in z['shape']]).buffer(0))
    if only:return shapes
    # A city out of reach has no border here.
    w,s,e,n=box;return [p for p in shapes if p.intersects(Polygon([((x-lon)*degree(name),(lat-y)*111100) for x,y in ((w,s),(e,s),(e,n),(w,n))]))]

def trips(job):
    """The street pieces on the way between some stops, when only these districts are open.
    Streets that other trips use already seem a third shorter, so that trips share them."""
    graph,starts,goals=job;used=set();known=set(shared)
    for s in starts:
        for ahead in (True,False):
            g=defaultdict(list)
            for i,links in graph.items():
                for j,d in links:
                    if (i,j) in known or (j,i) in known:d*=.67
                    if ahead:g[i].append((j,d))
                    else:g[j].append((i,d))
            parent=walk(g,s)[1];done={s}
            for at in goals:
                # The rest of the way is known once this tree of trips was here.
                while at not in done and at in parent:
                    done.add(at);to=parent[at];used.add((to,at) if ahead else (at,to));at=to
            known|=used
    return used
shared=set()
def lean(net,zones):
    """Leave out the streets that no trip inside a district or to the next one would take. Highways on the land of the districts stay."""
    from multiprocessing import Pool
    nodes=[[net.node(s[0]) for s in z['stops']] for z in zones];shapes=[Polygon(z['shape']) for z in zones];jobs=[];pairs=[]
    home=[z for z,d in enumerate(zones) for _ in d['stops']];joined={tuple(sorted((z,home[to]),reverse=True)) for z,d in enumerate(zones) for s in d['stops'] for to,*_ in s[2]}
    for a,p in enumerate(shapes):
        jobs.append((dict(net.within({a})),nodes[a][::3],nodes[a]))
        for b in range(a):
            # A bridge can join two districts whose borders hardly touch.
            if (a,b) not in joined:continue
            pair=nodes[a]+nodes[b];pairs.append((dict(net.within({a,b})),nodes[a][::10]+nodes[b][::10],pair))
    # Trips between two districts come second and follow the streets of those at home.
    global shared
    shared=set()
    for work in (jobs,pairs):
        with Pool() as pool:shared=shared.union(*pool.imap_unordered(trips,work,4))
    used=shared
    before=len(net.edges);land=unary_union(shapes).buffer(300);prepare(land);net.edges={e:v for e,v in net.edges.items() if e in used or v[0] and all(land.contains(Point(net.xy[i])) for i in e)};net.near=defaultdict(set)
    for i,j in net.edges:net.near[i].add(j);net.near[j].add(i)
    print('streets kept',len(net.edges),'of',before)
def main(name):
    zone_file,road_file,lat,lon,box=cities[name]
    cache=here/f'{name}.parquet'
    if not cache.exists():download(box,cache)
    streets=list(segments(cache,lat,lon,box))
    zone_path,road_path=assets/f'{zone_file}.json',assets/f'{road_file}.json'
    zones=json.loads(zone_path.read_text()) if zone_path.exists() else [];first=len(zones)
    have={z['name'] for z in zones}
    drawn_by_hand=json.loads((here/'outlines.json').read_text())
    outlines=[o for o in drawn_by_hand.get(name,[]) if o[0] not in have]
    taken=next_door(name,streets,lat,lon,box)
    if outlines:zones+=add_shapes(zones,outlines,streets,taken,drawn_by_hand.get(name+' edges',[]))
    open_bridges(name,streets,zones)
    zones,moved,net=tidy(zones,streets,taken,first if outlines else 0)
    refresh_links(zones,moved,net)
    if outlines:
        add_stops(zones,first,net,vast.get(name,most))
        for a,b,count in add_links(zones,first,net):print('neighbors',a,b,zones[a]['name'],'/',zones[b]['name'],count)
    zone_path.write_text(json.dumps(zones,separators=(',',':'),ensure_ascii=False))
    if name in vast:lean(net,zones)
    rows=build_roads(net,[s[0] for z in zones for s in z['stops']],name in crowded)
    corridor=json.loads(road_path.read_text())[1] if road_path.exists() else []   # the express route stays as it is
    road_path.write_text(json.dumps([rows,corridor],separators=(',',':')))

# --- Streets that carry riders between two cities whose districts touch
def listed(name):
    """How many roads the express takes in a city's file, its id, and the city each listed crossing leads to."""
    text=(here.parent/'cities'/f'{name}.js').read_text()
    return 2 if re.search(r'\bexpress:\{',text) else 0,int(re.search(r'\bid:(\d+)',text)[1]),[int(n) for n in re.findall(r"(?<!express:)\{to:(\d+),zone:\d+,farZone",text)]
def crossings(name,other):
    """Route one round trip over every shared border, on both cities' grids.

    Roads of the express and of crossings to a third city stay. Print the
    crossings to list in both city files, after those already there."""
    zone_file,road_file,lat,lon,box=cities[name];far_file,far_roads,flat,flon,_=cities[other]
    path=here/f'{name}.parquet';streets=list(segments(path,lat,lon,box))
    # The same streets in the same order. Point by point, as ids can land one point apart.
    far_xy={i:p for (_,_,ids,_,_),(_,_,_,pts,_) in zip(streets,segments(path,flat,flon,box)) for i,p in zip(ids,pts)}
    zones=json.loads((assets/f'{zone_file}.json').read_text());far=json.loads((assets/f'{far_file}.json').read_text())
    shapes=[Polygon(z['shape']) for z in zones];doors=next_door(name,streets,lat,lon,box,other);n=len(zones)
    net=Network(streets,[z['shape'] for z in zones]+[list(p.exterior.coords) for p in doors])
    far_at=defaultdict(list)
    for i in net.xy:far_at[far_xy[i]].append(i)
    def ids(zs,node):
        out=[];k=0
        for z in zs:out.append([(k+j,node(s[0])) for j,s in enumerate(z['stops'])]);k+=len(z['stops'])
        return out
    near=ids(zones,net.node)
    # Stops of the next city that lie beyond this download are far from the border.
    away=ids(far,lambda p:max(far_at[tuple(p)],key=lambda i:(len(net.near[i]),i),default=None))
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
    for city,file,roads,far_id in ((name,road_file,mine,listed(other)[1]),(other,far_roads,theirs,listed(name)[1])):
        at=assets/f'{file}.json';rows,corridor=json.loads(at.read_text());express,_,to=listed(city)
        pairs=[(t,corridor[express+2*i:express+2*i+2]) for i,t in enumerate(to)]
        assert all(len(p)==2 for t,p in pairs if t!=far_id),city+' lists more crossings than it has roads'
        # Roads that are not listed yet would be lost here.
        assert len(corridor)<=express+2*len(to),city+' has roads to list as crossings first'
        n=next((i for i,(t,_) in enumerate(pairs) if t==far_id),len(pairs))
        rest=[[r for t,p in part if t!=far_id for r in p] for part in (pairs[:n],pairs[n:])]
        at.write_text(json.dumps([rows,corridor[:express]+rest[0]+roads+rest[1]],separators=(',',':')))

def clipped(path,sides,solid,dx=0,dy=0):
    """The part of a drawn layer inside a rectangle, after a shift."""
    parts=[]
    # A shape can hold several rings. Keep each ring, as the map fills them even-odd.
    for piece in path.split('M')[1:]:
        pts=[(float(x)+dx,float(y)+dy) for x,y in (p.split(',') for p in piece.replace('Z','').split())]
        if len(pts)<2+solid:continue
        if all(sides[0]<=x<=sides[2] and sides[1]<=y<=sides[3] for x,y in pts):
            parts.append('M'+(piece if not dx and not dy else ' '.join(f'{round(x)},{round(y)}' for x,y in pts)+('Z' if solid else '')));continue
        cut=clip_by_rect(Polygon(pts).buffer(0) if solid else LineString(pts),*sides)
        for g in getattr(cut,'geoms',[cut]):
            if g.is_empty or g.geom_type not in ('Polygon','LineString'):continue
            ring_=g.exterior.coords[:-1] if solid else g.coords
            parts.append('M'+' '.join(f'{round(x)},{round(y)}' for x,y in ring_)+('Z' if solid else ''))
    return ''.join(parts)
def widen(name,other,right):
    """Extend the drawn base map of one city east, with the base of another."""
    _,_,lat,lon,_=cities[name];_,_,flat,flon,_=cities[other];dx,dy=(flon-lon)*degree(name),(lat-flat)*111100
    at=assets/f'{name}.json';base=json.loads(at.read_text());more=json.loads((assets/f'{other}.json').read_text())
    left=11500;assert right>left
    for layer,path in more.items():
        base[layer]+=clipped(path,(left,-9000,right,9000),'Z' in path,dx,dy)
    at.write_text(json.dumps(base,separators=(',',':')))

# --- The drawn map of a new city: streets by size, rail, water and parks
frames=[(7500,15500),(11500,9000)]   # half sizes of the tall and wide map, as in metro.js
# A city wider than these gets one map this large instead. It covers both.
whole={'sf':(18000,19900),'seattle':(17000,19500),'mesa':(13500,15500),'dc':(13500,13500),'pueblo':(15500,13500),'austin':(14500,17500),'miami':(15000,16000),'chicago':(12000,16500),'la':(15000,13000),'junction':(18500,11000),'longisland':(81500,37500)}
drawn={'residential':0,'unclassified':0,'living_street':0,'tertiary':1,'secondary':2,'primary':3,'trunk':5,'motorway':6}
greens={'park','dog_park','golf_course','nature_reserve','recreation_ground','cemetery','protected_landscape_seascape','allotments','forest'}
# Where reserves, and parks of more square meters than this, are bare desert,
# drawn as a layer of their own. Streams there are dry washes and stay off the map.
arid={'phoenix':1e6,'mesa':1e6,'arizona':1e6,'vegas':2e6,'junction':1.5e6}
blocks_of={'retail','commercial','industrial','university','school'}
# Everything around the cities, on Denver's grid. It shows from far away, so
# it holds only main roads, large water and large parks.
region=(None,None,*cities['denver'][2:4],(-107.60,38.20,-102.40,40.80))
# With every city open, a wide screen sees this much. Only the main features are drawn.
far=(-110.40,37.45,-99.70,41.50)
main_roads=('secondary','primary','trunk','motorway')
# Far from every city it is coarser still, to keep the file small.
middle=(-105.75,37.95,-104.10,40.72)
# The same around the cities of other states, on the grid of their first one.
around={'region':('denver',far,middle),'arizona':('phoenix',(-112.90,32.72,-110.90,34.18),(-112.50,33.12,-111.35,33.78)),
 'newyork':('longisland',(-74.75,38.85,-71.00,42.90),(-74.10,40.50,-71.75,41.10))}
# Here an ocean is part of the view.
coastal={'newyork'}
# Cities whose wide map runs further south, as in their city file.
south={'phoenix':15500,'vegas':15500,'slc':15500,'aurora':22500,'denver':15500,'springs':15500,'westminster':13500,'broomfield':11500}
east={'denver':23500,'aurora':21000,'springs':15000,'centennial':18500}     # as in the city's file, where it goes past the wide map
north={'phoenix':15500,'vegas':15500,'slc':15500,'denver':15500,'aurora':15500,'springs':19500,'westminster':11500,'broomfield':11500}    # the same for the north
# Far from other cities nothing else fills a wide screen, so main roads and
# parks go on to both sides. Set east and west in the city's file to match.
sides={'dc':(41000,(-77.53,38.65,-76.55,39.13)),'pueblo':(41000,(-105.14,38.06,-104.16,38.51)),'austin':(41000,(-98.18,30.03,-97.30,30.51)),'miami':(41000,(-80.64,25.55,-79.78,26.03)),'chicago':(41000,(-88.16,41.65,-87.15,42.12)),'junction':(41000,(-109.04,38.81,-108.06,39.37)),'la':(41000,(-118.82,33.80,-117.90,34.26)),'seattle':(41000,(-122.89,47.34,-121.78,47.79)),'vegas':(29000,(-115.49,35.975,-114.82,36.275)),'phoenix':(29000,(-112.33,33.30,-111.67,33.62),11500),'sf':(41000,(-122.93,37.47,-121.94,37.95)),'slc':(29000,(-112.24,40.61,-111.54,40.90))}
# A third value ends the east side there, where the next city begins.
# A long city also needs more ground above and below, drawn the same way.
beyond={'dc':24500,'pueblo':24500,'austin':24500,'miami':24500,'chicago':24500,'junction':30000,'la':24500,'seattle':24500,'sf':24500}
# Breakwaters and docks would show as black lines in these waters.
walled={'chicago','miami'}
# The map calls every creek a river here, so only waters with River in their name count,
# the ones without a name are left out, and so are arms of water under 40 meters wide.
creeky={'austin'}
# There are streams everywhere around these, too many to draw far from town.
wet={'seattle','austin','dc'}
# Their streams are gullies that only fill in a storm.
dry={'la','junction','pueblo'}
# Their old creeks run in pipes under the blocks. Long buried stretches are left out.
piped={'sf','seattle','longisland'}
def basemap(name,part=None,source=None):
    wide=name in around;_,_,lat,lon,box=cities[around[name][0] if wide else name];layers=defaultdict(list)
    # Another download can stand in where the one of the city ends too early.
    source=source or name
    if wide:source,box='far' if name=='region' else name,around[name][1]
    elif source=='region':box=region[4]
    beside=source=='sides'
    if beside:source,box=f'{name}-sides',sides[name][1]
    w,s,e,n=box;across=degree(around[name][0] if wide else name)
    inside=part or (Polygon([((x-lon)*across,(lat-y)*111100) for x,y in ((w,s),(e,s),(e,n),(w,n))]) if wide else unary_union([rectangle(-w,-h,w,h) for w,h in ([whole[name]] if name in whole else frames)]))
    x0,y0,x1,y1=inside.bounds   # a little wider, as degrees are rounded to float32
    near=[max(box[0],lon+x0/across-.001),max(box[1],lat-y1/111100-.001),min(box[2],lon+x1/across+.001),min(box[3],lat-y0/111100+.001)]
    def rows(kind):
        cache=here/(f'{source}.parquet' if kind=='segment' else f'{source}-{kind}.parquet')
        if not cache.exists():
            keep=None if not wide and not (beside and kind=='segment') else pc.field('class').isin({'segment':(*main_roads,'tertiary') if beside else main_roads,'land_use':[*greens,*(['species_management_area','national_park'] if name in arid else [])],'water':['river','lake','reservoir','water','pond','basin',*(['ocean','bay'] if name in coastal else [])]}[kind])
            download(box,cache,*(['theme=transportation/type=segment/',street_columns] if kind=='segment' else [f'theme=base/type={kind}/',street_columns[:5]]),keep)
        a,b,c,d=near;at=lambda k:pc.field('bbox',k)
        yield from pq.read_table(cache,columns=['id','geometry','bbox','subtype','class']+(['subclass'] if kind=='segment' else []),
            filters=(at('xmin')<c)&(at('xmax')>a)&(at('ymin')<d)&(at('ymax')>b)).to_pylist()
    real=None
    if name in creeky and not wide:
        cache=here/f'{source}-rivers.parquet'
        if not cache.exists():download(box,cache,'theme=base/type=water/',['id','bbox','names','class'],pc.field('class').isin(['river','stream']))
        named={r['id']:title for r in pq.read_table(cache).to_pylist() if (title:=(r['names'] or {}).get('primary'))};real={i for i,v in named.items() if 'River' in v}
    buried=set()
    if name in piped and not wide:
        cache=here/f'{source}-pipes.parquet'
        if not cache.exists():download(box,cache,'theme=base/type=water/',['id','bbox','class','source_tags'],pc.field('class').isin(['river','stream','canal']))
        buried={r['id'] for r in pq.read_table(cache).to_pylist() if dict(r['source_tags'] or []).get('tunnel','no')!='no'}
    if wide:
        a,b,c,d=around[name][2];core=rectangle((a-lon)*across,(lat-d)*111100,(c-lon)*across,(lat-b)*111100)
    close=None
    if name in vast:   # small streets only in the districts and right around them
        towns=json.loads((assets/f'{cities[name][0]}.json').read_text())
        close=unary_union([Polygon(z['shape']).buffer(900,quad_segs=2) for z in towns]).simplify(60);prepare(close)
    solid=defaultdict(list);strung=defaultdict(list)   # a large map joins its streets into longer lines, to keep the file small
    def add(layer,r,detail,smallest=0):
        shape=transform(from_wkb(r['geometry']),lambda p:p*[across,-111100]+[-lon*across,lat*111100])
        # The game fills even-odd, so overlapping parks must become one shape.
        if wide and shape.geom_type.endswith('Polygon') and shape.area<20000:return   # a speck from this far
        if shape.geom_type.endswith('Polygon'):solid[layer,detail,smallest].append(shape.buffer(0))
        elif close is not None or name in coastal:strung[layer,detail].append(shape)
        else:draw(layer,shape,detail,smallest)
    def draw(layer,shape,detail,smallest):
        if wide:
            pieces=[(shape.intersection(core),25,250000)]
            if layer!='2':pieces.append((shape.intersection(inside).difference(core),150,4e6))
        elif close is not None:
            pieces=[(shape.intersection(close).intersection(inside),max(4,detail),smallest)]
            if layer not in ('0','1','4','creek','block'):pieces.append((shape.intersection(inside).difference(close),25,250000))
        else:pieces=[(shape.intersection(inside),detail,smallest)]
        for g,smallest in [(g,m) for s,d,m in pieces for s in [s.simplify(d)] for g in getattr(s,'geoms',[s])]:
            if g.is_empty or g.geom_type not in ('Polygon','LineString') or g.geom_type=='Polygon' and g.area<smallest:continue
            rings=[g.exterior,*(i for i in g.interiors if Polygon(i).area>smallest)] if g.geom_type=='Polygon' else [g]
            for line in rings:
                closed=g.geom_type=='Polygon';pts=[f'{round(x)},{round(y)}' for x,y in line.coords]
                pts=[p for p,q in zip(pts,[None,*pts]) if p!=q][:-1 if closed else None]
                if len(pts)>1+closed:layers[layer].append('M'+' '.join(pts)+('Z' if closed else ''))
    for r in rows('segment'):
        if wide and (r['class'] not in main_roads or r['subclass']=='link'):continue
        if r['subtype']=='rail':add('rail',r,3)
        elif r['subtype']=='road' and r['class'] in drawn:add('4' if r['subclass']=='link' else str(drawn[r['class']]),r,2)
    for r in rows('water'):
        flat=from_wkb(r['geometry']).geom_type.endswith('Polygon')
        if real is not None and not flat and r['class'] in ('river','stream') and r['id'] not in real:
            if r['id'] not in named:continue
            r['class']='stream'
        if r['id'] in buried and transform(from_wkb(r['geometry']),lambda p:p*[across,111100]).length>80:continue
        if flat and r['class']!='swimming_pool':add('water',r,4,1500)
        elif beside and name in wet and r['class']!='river':continue
        elif not flat and r['class'] in (('river',) if wide else ('river','canal') if name in arid or name in dry else ('river','stream','canal')):add('river' if r['class']=='river' else 'creek',r,5)
    for r in rows('land_use'):
        if name in arid and (r['class'] in ('nature_reserve','species_management_area','protected_landscape_seascape') or r['class'] in ('park','national_park','recreation_ground') and from_wkb(r['geometry']).area*across*111100>arid[name]):add('desert',r,5,4000)
        elif r['class'] in greens:add('green',r,5,4000)
        elif r['class'] in blocks_of and not wide and not beside:add('block',r,5,4000)
    for (layer,detail),lines in strung.items():
        for line in getattr(joined:=line_merge(MultiLineString([p for g in lines for p in getattr(g,'geoms',[g]) if p.geom_type=='LineString'])),'geoms',[joined]):draw(layer,line,detail,0)
    for (layer,detail,smallest),shapes in solid.items():
        shape=unary_union(shapes)
        if layer=='water' and name in creeky and not wide:shape=shape.buffer(-20,quad_segs=2).buffer(20,quad_segs=2)
        if layer=='water' and name in walled:shape=shape.buffer(14,quad_segs=2).buffer(-14,quad_segs=2)
        draw(layer,shape,detail,smallest)
    out={k:''.join(layers[k]) for k in ['6','0','1','4','rail','2','5','3','river','creek','green','water','block',*(['desert'] if name in arid else [])]}
    if part:return out
    if name in coastal:
        # Only sea lies south of here. A tall phone sees more of it than the map has.
        y=max(re.findall(r',(-?\d+)',out['water']),key=int);out['water']=re.sub(f',{y}(?!\\d)',',420000',out['water'])
    (assets/f'{name}.json').write_text(json.dumps(out,separators=(',',':')))
    print({k:len(v) for k,v in out.items()})
def stretch(name):
    """Draw both sides of a finished map as far as in sides. Run it once."""
    (_,high),(wide,_)=frames;far,_,*right=sides[name]
    if name in whole:wide,high=whole[name];at=assets/f'{name}.json';base=json.loads(at.read_text())
    end=beyond.get(name,high)
    more=basemap(name,box(-far,-end,*(right or [far]),end).difference(box(-wide,-high,wide,high)),'sides')
    for layer,path in more.items():base[layer]=base.get(layer,'')+path
    print({k:len(v) for k,v in more.items()});at.write_text(json.dumps(base,separators=(',',':')))
ragged={'aurora':8750}   # the first extract behind this map ends here
def deepen(name):
    """Fill both sides of the tall map down to the south edge, and up to a north edge. Run it once, on a finished map.

    Where the first extract stopped short of the east edge, draw that strip again too."""
    (tall,_),(wide,h)=frames;end=south[name];at=assets/f'{name}.json';base=json.loads(at.read_text())
    ends=[(abs(float(x)),float(y)) for path in base.values() for x,y in re.findall(r'(-?[\d.]+),(-?[\d.]+)',path)]
    assert not any(x>tall+100 and y>(h+end)/2 for x,y in ends),name+' already reaches south'
    parts=[box(-wide,h,-tall,end),box(tall,h,east.get(name,wide),end)]
    if name in ragged:
        parts.append(box(ragged[name],-h,wide,h))
        for layer,path in base.items():base[layer]=clipped(path,(-2*wide,-2*end,ragged[name],2*end),'Z' in path)
    fills=[basemap(name,unary_union(parts))]
    # Phones can look at the north corners, past the download of the city.
    if name in north:fills.append(basemap(name,unary_union([box(-wide,-north[name],-tall,-h),box(tall,-north[name],east.get(name,wide),-h)]),None if name in sides else 'region'))
    for more in fills:
        for layer,path in more.items():base[layer]=base.get(layer,'')+path
    at.write_text(json.dumps(base,separators=(',',':')))

def frame(name,edges=None):
    """The ground a finished map covers, or covered with other edges."""
    (tall,high),(wide,h)=frames;at=lambda side,values,plain:values.get(name,plain) if edges is None else edges.get(side,plain)
    return unary_union([box(-tall,-high,tall,high),box(-wide,-at('north',north,h),at('east',east,wide),at('south',south,h))])
def grow(name,*before):
    """Draw the ground between the earlier edges, given as south=15500, and the ones set above. Run it once."""
    at=assets/f'{name}.json';base=json.loads(at.read_text())
    part=frame(name).difference(frame(name,{k:float(v) for k,v in (b.split('=') for b in before)}))
    for layer,path in basemap(name,part,'region').items():base[layer]=base.get(layer,'')+path
    at.write_text(json.dumps(base,separators=(',',':')))

if __name__=='__main__':(stretch if '--sides' in sys.argv else grow if '--grow' in sys.argv else deepen if '--south' in sys.argv else basemap if '--base' in sys.argv else crossings if len(sys.argv)>2 else main)(*(a for a in sys.argv[1:] if a[0]!='-'))
