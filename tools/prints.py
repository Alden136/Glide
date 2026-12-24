"""Update the fingerprints of the map files in offline.js. Run after changing any."""
import hashlib, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
rows = ''.join(f" {p.stem}:'{hashlib.sha256(p.read_bytes()).hexdigest()[:16]}',\n" for p in sorted((root / 'assets').glob('*.json')))
page = root / 'offline.js'
page.write_text(re.sub(r"(const mapPrints=\{\n).*?(\};)", lambda m: m[1] + rows + m[2], page.read_text(), count=1, flags=re.S))
