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
# Check the original Songhak axis separately, retaining the full v27 GEOS checks.
assert geometry.count("a:r.a,w:r.w")==1
geometry=geometry.replace(
    "a:r.a,w:r.w",
    "a:r.a,w:r.w,original20:r.id===2987?sourcesI26.find(t=>t.id===2987).a:undefined",
)
plan=json.loads((root/'detail/songhak20.json').read_text())
expected = {
    1733:[27763],
    2610:[32035, 32037, 32038, 32042],
    2755:[32567, 32577, 32622, 32628, 32630, 32646, 32666],
    2899:[31990, 31992, 32000],
    2901:[31737, 32296],
    2925:[32500, 32517, 32519, 32520, 32521, 32524, 32527],
    2975:[32239],
    2987:[32298, 32378, 32379],
}
def screen(tmp, enabled):
    runner=tmp/'audit.cjs'
    runner.write_text(geometry if enabled else geometry.replace(location,"location={hash:'',search:'?songhak20=0'}"))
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
assert changed==set(map(int,plan['paths'])),changed
def pairs(view):
    return {(r[1],r[5]):r for r in view['rows']}
before,after=pairs(old),pairs(new)
closed=before.keys()-after.keys()
intended={('B'+str(i),'R'+str(j)) for j,ids in expected.items()for i in ids}
assert closed==intended,closed^intended
assert not after.keys()-before.keys()
assert len(closed)==28 and sum(before[k][12]>.001 for k in closed)==15
assert set(old['held'])==set(new['held'])
assert all(before[k][-1]=='확인 필요' for k in closed)
assert not any(before[k]!=after[k] for k in after)
# Keep checking every original edit. R2987 also receives the local v27
# realignment, so test its final painted endpoints and width profile.
for key,edit in plan['paths'].items():
    i=int(key)
    for road,field in [(a[i],'before'),(b[i],'after')]:
        axis=road['a']
        if i!=2987:
            assert axis==edit[field], (i,field)
            continue
        original=road['original20']
        assert original==edit[field], (i,field)
        assert axis[:2]==original[:2] and axis[-2:]==original[-2:]
        assert axis!=original and len(axis)>len(original)
        if road['profile']:
            profile=road['profile']
            assert profile[::3]==axis[::2] and profile[1::3]==axis[1::2]
            assert all(w>0 for w in profile[2::3])
print('PASS Songhak GEOS: 28 raw pairs and 15 axis crossings cleared, no new or changed remaining pair')
