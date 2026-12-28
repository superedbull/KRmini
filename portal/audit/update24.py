"""Read the 24th model at the same 39 planned locations as the 23rd.

Run python3 -B audit/update24.py in a trusted local checkout with Node.
Pass --out DIR to preview results separately. Only model fields are updated.
"""
import argparse
import csv
import io
import json
import math
from pathlib import Path
import subprocess
import tempfile

LEVEL = '24판_지표_1배_m'
DELTA = '24판_지표빼기도면_m'
# Original local x,z before rounding WGS 84 for publication. Check them
# against the recorded coordinates so that moved pins cannot use stale values.
POINTS = {
    'S01': (-1136.0789435580218, 3243.0528572786916),
    'S02': (-1201.951340060074, 3183.970950415868),
    'S03': (-1214.342413649646, 3298.2669892391964),
    'S04': (-1208.6426017392205, 3359.5127595160316),
    'S05': (-1204.767396130743, 3403.996338484204),
    'S06': (-1203.5274622000156, 3418.606503699729),
    'S07': (-1200.9997890308891, 3441.3421267396975),
    'S08': (-1111.2571118874175, 3136.4275793273155),
    'S09': (-978.4450805695283, 3114.6253285485477),
    'S10': (-869.3326360164831, 3143.5900766302307),
    'S11': (-783.6253671708611, 3211.285824775608),
    'S12': (-698.0251074801984, 3262.412360871096),
    'S13': (-888.1598886360193, 3208.4929994942613),
    'S14': (-921.6310855161388, 3254.753540632733),
    'S15': (-1222.5047193782098, 3599.0067970249756),
    'S16': (-1004.9558800673901, 3575.353393760211),
    'S17': (-805.6428319504884, 3554.5476932538354),
    'E01': (-1176.88, 3621.67),
    'E02': (-1175.36, 3628.19),
    'D01': (-1927.608857676985, 3331.0482043557968),
    'D02': (-1917.7170584690762, 3395.152741861982),
    'D03': (-1909.866411451922, 3450.313054945209),
    'D04': (-2054.984837536383, 3618.530244088929),
    'D05': (-2003.195516509058, 3656.4638123157974),
    'D06': (-1363.6372835093923, 3062.692576432089),
    'D07': (-1305.4415503552643, 3100.0864219075847),
    'D08': (-1258.7087064849463, 3135.8029518438907),
    'D09': (-1866.383233885252, 3715.3614809722394),
    'D10': (-1856.173714428249, 3710.4016840601753),
    'H4B99': (-1892.218154637192, -267.3906157191853),
    'H4BA9': (-2763.83918778365, 1180.4728059032916),
    'H4BB7': (-2919.1952049756374, -782.872327008259),
    'H4CE4': (1908.0312722338074, -753.2017837150914),
    'H4CF9': (1503.448763739082, 95.54729607046272),
    'H4D05': (2407.506458796234, -1283.4513469922913),
    'H425B': (-5283.082290631756, 2461.563159487804),
    'H426B': (-3831.2872209223115, 3726.3480619095835),
    'H6094': (-1875.4919044803087, 3715.030622955649),
    'H27EC': (142.82725243884755, 1538.0052260709942),
}

def sample(root, features):
    positions = {}
    for feature in features:
        key = feature['id']
        props = feature['properties']
        lon, lat = feature['geometry']['coordinates']
        if key != props['점번호'] or [lon, lat] != [props['경도_WGS84'], props['위도_WGS84']]:
            raise ValueError(f'{key} coordinate or ID mismatch')
        positions[key] = [*POINTS[key], lon, lat]
    if positions.keys() != POINTS.keys() or len(features) != len(POINTS):
        raise ValueError('Expected the 39 original planned sites')
    # Reuse the existing environment for the local map's IIFE, with explicit
    # 1x relief independently of the presentation setting on the website.
    harness = (root/'terrain/tools/axes.cjs').read_text(encoding='utf-8')
    if harness.count("search:''") != 1:
        raise ValueError('Check the axes.cjs location stub')
    harness = harness.replace("search:''", "search:'?relief=1'")
    engine = (root/'dist/maps/iksan.js').read_text(encoding='utf-8')
    end = engine.rindex('})();')
    probe = """
{
  assert.equal(reliefFactor22,1)
  const output = {}
  const points = JSON.parse(fs.readFileSync('sites.json','utf8'))
  for(const [id,[x,z,lon,lat]] of Object.entries(points)){
    const dx=(lon-D.lon)*D.dx-x, dz=(D.lat-lat)*D.dy-z
    assert(Math.hypot(dx,dz)<.001 && inIksan(x,z), 'Check site '+id)
    output[id]=altitude(x,z)
    assert(Number.isFinite(output[id]),id)
  }
  fs.writeFileSync('levels.json',JSON.stringify(output))
}
"""
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        (folder/'axes.cjs').write_text(harness, encoding='utf-8')
        (folder/'map.js').write_text(engine[:end]+probe+engine[end:], encoding='utf-8')
        (folder/'sites.json').write_text(json.dumps(positions), encoding='utf-8')
        subprocess.run(['node','axes.cjs','map.js'], cwd=folder, check=True)
        return json.loads((folder/'levels.json').read_text(encoding='utf-8'))

def update(root, output):
    audit = root/'audit'
    doc = json.loads((audit/'field24.geojson').read_text(encoding='utf-8'))
    with (audit/'field24.csv').open(encoding='utf-8-sig', newline='') as src:
        reader = csv.DictReader(src)
        rows = list(reader)
        columns = [c for c in reader.fieldnames if c not in (LEVEL,DELTA)]
    features = {f['id']: f for f in doc['features']}
    if len(rows) != len(POINTS) or {r['점번호'] for r in rows} != POINTS.keys():
        raise ValueError('Unexpected planned point set in CSV')
    values = sample(root, doc['features'])
    changes, missing = [], []
    for row in rows:
        key = row['점번호']
        props = features[key]['properties']
        for name in columns:
            if row[name] != ('' if props[name] is None else str(props[name])):
                raise ValueError(f'{key} CSV/GeoJSON disagreement in {name}')
        level = values[key]
        if not math.isfinite(level):
            raise ValueError(key)
        ref = props['도면높이_m']
        fields = {LEVEL: round(level,3), DELTA: None if ref is None else round(level-ref,3)}
        if ref is None:
            missing.append(key)
        if fields[LEVEL] != props['23판_지표_1배_m']:
            changes.append((key,props['23판_지표_1배_m'],fields[LEVEL]))
        row.update(fields)
        props.update(fields)
    if set(missing) != {'E01','E02'}:
        raise ValueError('Check drawing reference availability')
    doc['source'] = doc['source'].replace('익산 23판 모형.', '익산 23판·24판 모형의 지형 1배 표고.')
    buf = io.StringIO(newline='')
    writer = csv.DictWriter(buf, fieldnames=columns+[LEVEL,DELTA], lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    text = json.dumps(doc,ensure_ascii=False,indent=1,allow_nan=False)+'\n'
    output.mkdir(parents=True,exist_ok=True)
    (output/'field24.csv').write_bytes(buf.getvalue().encode('utf-8-sig'))
    (output/'field24.geojson').write_bytes(text.encode('utf-8'))
    print('1× model points', len(rows), 'reference differences', len(rows)-len(missing),
          'unmeasured', sum(r['현장상태']=='미측량' for r in rows))
    print('Changed from v23', changes)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--out',type=Path)
    args = parser.parse_args()
    update(args.root.resolve(), (args.out or args.root/'audit').resolve())
