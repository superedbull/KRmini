"""Run the project GEOS overlap audit in both modes without modifying project files."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
audit = root / 'audit'
engine = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root / 'dist/maps/iksan.js'
geometry = (audit/'geometry.cjs').read_text()
source = "__dirname+'/../dist/maps/'+cityName+'.js'"
location = "location={hash:'',search:''}"
assert geometry.count(source)==geometry.count(location)==1
geometry = geometry.replace(source,json.dumps(str(engine)))
expected = {
    1518: [12151,12156,12168,12171,12191],
    1673: [28075,28077],
    1674: [],
    1675: [28081,28082,28069,28079,28090,28060,28058],
    2388: [14358,14324],
    2389: [14357],
    2560: [12229,12239,12251],
    2561: [],2562: [],2563: [],
    2616: [33480,33487,33506,33508],
    3212: [33760,33811],
}
def screen(tmp, enabled):
    runner=tmp/'audit.cjs'
    runner.write_text(geometry if enabled else geometry.replace(location,"location={hash:'',search:'?central20=0'}"))
    shapes=tmp/'geometry.json'
    subprocess.run(['node',runner,'iksan',shapes],check=True,stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable,'-B',audit/'screen.py','iksan',shapes,tmp/'map.csv',audit/'iksan-dongs.geojson'],
                   check=True,stdout=subprocess.DEVNULL)
    return json.loads(shapes.read_text()),json.loads((tmp/'map.json').read_text())
with tempfile.TemporaryDirectory() as out:
    unchanged,old=screen(Path(out), False)
    updated,new=screen(Path(out), True)
for key in unchanged:
    if key!='roads':
        assert unchanged[key]==updated[key],key
def road_set(data):
    return {r['id']:r for r in data['roads']}
a,b=road_set(unchanged),road_set(updated)
assert a.keys()==b.keys()
changed={i for i in a if a[i]!=b[i]}
assert changed==expected.keys(),changed
def pairs(report):
    return {(r[1],r[5]):r for r in report['rows']}
before,after=pairs(old),pairs(new)
closed=before.keys()-after.keys()
intended={('B'+str(i),'R'+str(j))for j,ids in expected.items()for i in ids}
assert closed==intended,closed^intended
assert not after.keys()-before.keys()
held={13969,13970,13971}
for key,row in after.items():
    if key in {('B'+str(i),'R2458')for i in held}:
        assert row[:-1]==before[key][:-1] and before[key][-1]=='확인 필요' and row[-1]=='표시 보류'
        assert row[12]>.001
    else:
        assert row==before[key],('change outside inspected roads',key)
assert set(new['held'])-set(old['held'])==held
assert set(old['held'])-set(new['held'])=={28069}
for i in (28016,28017):
    key=('B'+str(i),'R2468')
    assert key in after and after[key][-1]=='확인 필요'

crossed=[k for k in closed if before[k][12]>.001 and before[k][-1]=='확인 필요']
assert len(crossed)==12,crossed
print('PASS GEOS',len(before),'->',len(after),'cleared',len(closed),'pairs,',len(crossed),'centrelines, no outside changes')


# Test projected faces as well as vertex positions, retaining vertical walls.
from sindong import projected, simple
from screen import paint, touch, free, bucket
surfaces={k:paint(b[k])for k in expected}
cells={}
for i,(p,line) in surfaces.items():
    assert simple(line),i
    for c in bucket(p):cells.setdefault(c,set()).add(i)
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'props.json'
    for flags in ([],['--cpu']):
        subprocess.run(['node',Path(__file__).with_suffix('.cjs'),engine,*flags,'--geometry='+str(path)],check=True)
        for tri in json.loads(path.read_text()):
            q=projected(tri)
            for i in {i for c in bucket(q) for i in cells.get(c,())}:
                assert not touch(q,surfaces[i][0]),('prop touches R'+str(i),tri)
            free(q)
for p,line in surfaces.values():
    free(p)
    free(line)
