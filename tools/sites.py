"""Write two lists of every city file from its map. `sites` has each district's
name, center, number of stops and charger stop. Managers plan with it, so a city
can grow without its map. `areas` has the square miles on the ground. Run it after buildmap.py: python tools/sites.py"""
import json, math, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
def square_miles(shape, lat0, degree):
    """The map gives a city one scale, mostly Denver's. Undo that at the shape's own latitude."""
    ys = [y for _, y in shape]
    f = math.radians(lat0 - (min(ys) + max(ys)) / 2 / 111100)
    east = 111412.84 * math.cos(f) - 93.5 * math.cos(3 * f) + .118 * math.cos(5 * f)
    north = 111132.954 - 559.822 * math.cos(2 * f) + 1.175 * math.cos(4 * f)
    flat = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip([shape[-1], *shape], shape))) / 2
    return round(flat * east * north / (degree * 111100) / 1609.344 ** 2, 2)
for path in sorted((root / 'cities').glob('*.js')):
    text = path.read_text()
    zones = json.loads((root / 'assets' / (re.search(r"files:\['\w+','(\w+)'", text)[1] + '.json')).read_text())
    lat0 = float(re.search(r'origin:\[([-\d.]+)', text)[1])
    degree = re.search(r' degree:(\d+)', text)
    degree = int(degree[1]) if degree else 85650
    text, n = re.subn(r' areas:\[[\d.,\s]*\]', lambda _: ' areas:[' + ','.join(str(square_miles(z['shape'], lat0, degree)) for z in zones) + ']', text)
    assert n == 1, path.name + ' needs an areas list'
    first, rows = 0, []
    for i, z in enumerate(zones):
        # The charger is the stop closest to a point southeast of the center.
        near = min(range(len(z['stops'])), key=lambda k: math.hypot(z['stops'][k][0][0] - z['x'] - 430, z['stops'][k][0][1] - z['y'] - 380))
        charger = first + near if i else int(re.search(r'firstCharger:(\d+)', text)[1])
        rows.append("['%s',%d,%d,%d,%d]" % (z['name'], z['x'], z['y'], len(z['stops']), charger))
        first += len(z['stops'])
    block = " // Name, center, stops and charger stop of each district, from tools/sites.py.\n sites:[\n" + ''.join(
        '  ' + ','.join(rows[i:i + 4]) + (',\n' if i + 4 < len(rows) else '\n') for i in range(0, len(rows), 4)) + ' ],\n'
    text = re.sub(r' // Name, center, stops and charger stop.*?\n \],\n', '', text, flags=re.S)
    path.write_text(text.replace(' peaks:{', block + ' peaks:{', 1))
    print(path.name, len(rows))
