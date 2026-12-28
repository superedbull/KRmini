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
plan=json.loads((root/'detail/mohyeon19.json').read_text())
expected = {
    1457:[25028, 25030, 25034, 25051, 25055, 25056, 25068, 25069, 25072, 25225, 25237, 25245, 25246, 25259, 25261, 26836],
    1458:[25080, 25251],
    1459:[25032, 25036, 25079, 25080, 26838],
    1461:[25099, 25100, 25109, 25110, 25117],
    1644:[25349, 25357],
    2254:[27169, 27172, 27173, 27174, 27175],
    2295:[25443, 25636, 25638, 25642, 25643, 25672],
    2296:[25464, 25491, 25492],
    2297:[25069, 25070, 25071, 25080],
    2299:[27040, 27112],
    2300:[27019, 27026, 27034, 27038, 27039, 27080, 27107, 27111],
    2573:[27011],
    2575:[27038],
    3173:[31942, 31944],
    3176:[31942],
}
def screen(tmp, enabled):
    runner=tmp/'audit.cjs'
    runner.write_text(geometry.replace(location,"location={hash:'',search:'?lane28=0'}" if enabled else "location={hash:'',search:'?lane28=0&mohyeon19=0'}"))
    shapes=tmp/'geometry.json'
    subprocess.run(['node',runner,'iksan',shapes],check=True,stdout=subprocess.DEVNULL)
    subprocess.run([sys.executable,'-B',audit/'screen.py','iksan',shapes,tmp/'map.csv',audit/'iksan-dongs.geojson'],
                   check=True,stdout=subprocess.DEVNULL)
    return json.loads(shapes.read_text()),json.loads((tmp/'map.json').read_text())
with tempfile.TemporaryDirectory() as out:
    # Read the same build in both modes, even if a concurrent rebuild moves
    # another road while the first GEOS pass is in progress.
    snapshot=Path(out)/'engine.js'
    snapshot.write_bytes(engine.read_bytes())
    geometry=geometry.replace(source,json.dumps(str(snapshot)))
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
assert len(closed)==63 and sum(before[k][12]>.001 for k in closed)==22
# All historic building records remain in the full screen. Check each
# disputed lot individually and prevent other masks being substituted.
new_holds={25416,25432,25441,27099,27100}
assert set(new['held'])==set(old['held'])|new_holds
assert not set(old['held'])&new_holds
remaining={('B'+str(i),'R2295') for i in [25351,25356,25357]}
held={('B'+str(i),'R2295' if i<27000 else 'R1696') for i in new_holds}
changed_rows={k for k in before.keys()&after.keys()if before[k]!=after[k]}
assert changed_rows==remaining|held
for k in changed_rows:
    assert 0<after[k][10]<before[k][10],k
    assert bool(before[k][12])==bool(after[k][12]),k
    if k in held:
        assert before[k][-1]=='확인 필요' and after[k][-1]=='표시 보류'
    else:
        assert after[k][-1]=='확인 필요' and after[k][12]<=before[k][12]
def visible(rows):
    return {k for k,v in rows.items() if v[-1]=='확인 필요'}
cleared=visible(before)-visible(after)
assert len(cleared)==68 and not visible(after)-visible(before)
assert sum(before[k][12]>.001 for k in cleared)==27
assert all(before[k][0]=='모현동' for k in cleared)
assert all(b[i]['a']==p['after'] and a[i]['a']==p['before'] for key,p in plan['paths'].items()for i in [int(key)])
print('PASS Mohyeon GEOS: 63 raw pairs removed, 5 old records retained separately,',
      '68 visible contacts and 27 visible axis crossings cleared, no new pair')
