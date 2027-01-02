"""Build assets/world.json, the coasts, lakes, borders and highways of the world view.

The shapes are Natural Earth's (public domain), from the npm package
sane-topojson (MIT). North America keeps more detail than the rest. Highways
come from the maps of the cities. Run this again after adding a city.
"""
import io, json, math, pathlib, re, tarfile, urllib.request
source = 'https://registry.npmjs.org/sane-topojson/-/sane-topojson-4.0.0.tgz'
root = pathlib.Path(__file__).resolve().parent.parent
pack = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen(source, timeout=60).read()))
topo = json.load(pack.extractfile('package/dist/world_50m.json'))
(sx, sy), (tx, ty) = topo['transform']['scale'], topo['transform']['translate']

def unpack(arc):
    x = y = 0; out = []
    for dx, dy in arc:
        x += dx; y += dy; out.append((x * sx + tx, y * sy + ty))
    return out
arcs = [unpack(a) for a in topo['arcs']]
near = lambda p: -172 < p[0] < -52 and 14 < p[1] < 72
close = lambda p: -128 < p[0] < -64 and 23 < p[1] < 50
# How far, in degrees, a line may move to lose a point.
slack = lambda p: .012 if close(p) else .12 if near(p) else .3

def thin(points, slack=slack):
    """Drop the points that hardly bend the line (Douglas and Peucker)."""
    keep = {0, len(points) - 1}; todo = [(0, len(points) - 1)]
    while todo:
        a, b = todo.pop()
        (ax, ay), (bx, by) = points[a], points[b]; far, at = 0, None
        for i in range(a + 1, b):
            x, y = points[i]; wide = math.cos(math.radians(y)); ux, uy = (bx - ax) * wide, by - ay
            px, py = (x - ax) * wide, y - ay; n = ux * ux + uy * uy
            t = max(0, min(1, (px * ux + py * uy) / n)) if n else 0
            off = math.hypot(px - t * ux, py - t * uy) / slack((x, y))
            if off > far: far, at = off, i
        if far > 1: keep.add(at); todo += [(a, at), (at, b)]
    return [points[i] for i in sorted(keep)]

def line(ids):
    out = []
    for i in ids:
        part = arcs[i] if i >= 0 else arcs[~i][::-1]
        out += part[1:] if out else part
    return out
def around(points):
    """Put the seam of the map in the Bering Strait, where no land is cut."""
    out = []
    for x, y in points:
        while out and x - out[-1][0] > 180: x -= 360
        while out and x - out[-1][0] < -180: x += 360
        out.append((x, y))
    shift = 360 if sum(p[0] for p in out) / len(out) < -169 else 0
    return [(x + shift, y) for x, y in out]
area = lambda r: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2
def polygons(g):
    return [p for p in {'Polygon': [g.get('arcs')], 'MultiPolygon': g.get('arcs')}.get(g['type'], []) if p and p[0]]
def rings(layer, least, holes=False):
    """The outlines of a layer, or the seas inside them."""
    out = []
    def add(ring):
        if max(p[1] for p in ring) < -60: return # Antarctica
        size = abs(area(ring)) * math.cos(math.radians(sum(p[1] for p in ring) / len(ring)))
        if size < least * (1 if close(ring[0]) else 4 if near(ring[0]) else 20): return
        # Start both halves at the corners furthest apart, so that a ring cannot fold up.
        far = max(range(len(ring)), key=lambda i: math.dist(ring[0], ring[i]))
        ring = thin(ring[:far + 1])[:-1] + thin(ring[far:] + ring[:1])[:-1]
        # The land lies to the left, all the way round.
        if len(ring) > 2: out.append(ring if area(ring) > 0 else ring[::-1])
    for g in topo['objects'][layer]['geometries']:
        for poly in polygons(g):
            lines = sorted((around(line(ids))[:-1] for ids in poly), key=lambda r: -abs(area(r)))
            for ring in lines[1:] if holes else lines[:1]: add(ring)
    return sorted(out, key=lambda r: -abs(area(r)))
def borders(layer, wanted=lambda g: True):
    """The lines that two neighbors share."""
    used = {}
    for g in topo['objects'][layer]['geometries']:
        if wanted(g):
            for poly in polygons(g):
                for ring in poly:
                    for i in ring: used[i if i >= 0 else ~i] = used.get(i if i >= 0 else ~i, 0) + 1
    return [thin(around(arcs[i])) for i, n in sorted(used.items()) if n > 1]
def highways():
    """The highways on the game's own maps, and between the cities of Colorado."""
    links = {}; grid = lambda v: round(v * 500)
    for file in sorted((root / 'cities').glob('*.js')):
        text = file.read_text(); lat, lon = (float(v) for v in re.search(r'origin:\[([-\d.]+),([-\d.]+)\]', text).groups())
        degree = re.search(r' degree:(\d+)', text); across = int(degree[1]) if degree else 85650
        name = re.search(r"files:\['(\w+)'", text)[1]
        for name, layers in [(name, '6')] + ([('region', '56')] if name == 'denver' else []):
            data = json.loads((root / f'assets/{name}.json').read_text())
            for way in ''.join(data[l] for l in layers).split('M')[1:]:
                way = [tuple(float(v) for v in p.split(',')) for p in way.split()]
                way = [(lon + x / across, lat - y / 111100) for x, y in way]
                # On a grid of 200 meters both directions of a road become one.
                spots = [(grid(x), grid(y)) for x, y in thin(way, lambda p: .002)]
                for a, b in zip(spots, spots[1:]):
                    if a != b: links.setdefault(a, set()).add(b); links.setdefault(b, set()).add(a)
    out = []
    # Join the pieces to long lines, from their ends and crossings first.
    for start in sorted(links, key=lambda p: len(links[p]) == 2):
        while links[start]:
            path = [start]
            while links[path[-1]]:
                a = path[-1]; b = min(links[a], key=lambda q: abs(math.remainder(math.atan2(q[1] - a[1], q[0] - a[0]) - math.atan2(a[1] - path[-2][1], a[0] - path[-2][0]), 2 * math.pi)) if len(path) > 1 else 0)
                links[a].discard(b); links[b].discard(a); path.append(b)
            out.append(thin([(x / 500, y / 500) for x, y in path], lambda p: .0021))
    return out
def rivers():
    lines = []
    for g in topo['objects']['rivers']['geometries']:
        for ids in {'LineString': [g.get('arcs')], 'MultiLineString': g.get('arcs')}.get(g['type'], []):
            points = around(line(ids)) if ids else []
            if points and close(points[len(points) // 2]): lines.append(thin(points))
    return lines
def packed(lines, unit=100):
    out = []
    for points in lines:
        x = y = 0; flat = []
        for p in points:
            u, v = round(p[0] * unit), round(p[1] * unit)
            if flat and (u, v) == (x, y): continue
            flat += [u - x, v - y]; x, y = u, v
        if len(flat) > 2: out.append(flat)
    return out
inner = lambda g: all(close(p) or near(p) for p in line(polygons(g)[0][0])) if polygons(g) else False
world = {'land': packed(rings('land', .004)), 'lakes': packed(rings('land', .05, True) + rings('lakes', .05)),
         'countries': packed(borders('countries')), 'states': packed(borders('subunits', inner)),
         'rivers': packed(rivers()), 'roads': packed(highways(), 1000)}
path = root / 'assets/world.json'
path.write_text(json.dumps(world, separators=(',', ':')))
print({k: (len(v), sum(len(l) for l in v) // 2) for k, v in world.items()}, path.stat().st_size)
