"""Write the `sites` list of every city file from its map: each district's name,
center, number of stops and charger stop. Managers plan with it, so a city can
grow without its map. Run it after buildmap.py: python tools/sites.py"""
import json, math, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
for path in sorted((root / 'cities').glob('*.js')):
    text = path.read_text()
    zones = json.loads((root / 'assets' / (re.search(r"files:\['\w+','(\w+)'", text)[1] + '.json')).read_text())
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
