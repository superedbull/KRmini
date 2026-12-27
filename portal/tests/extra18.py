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
    1450: [25661,25623,25622,25456,25331,25330,25663,25526,25211,25662,25304,25214,25454,25465],
    1590: [21176,21182,21170,21212,21184,21206,21208,21210,21175],
}
def screen(tmp, enabled):
    runner=tmp/'audit.cjs'
    runner.write_text(geometry if enabled else geometry.replace(location,"location={hash:'',search:'?extra18=0'}"))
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
assert all(p==before[k]for k,p in after.items()),'review outside adjusted roads'
assert old['held']==new['held']
crossed=[k for k in closed if before[k][12]>.001 and before[k][-1]=='확인 필요']
assert crossed==[('B21176','R1590')],crossed
print('PASS GEOS',len(before),'->',len(after),'cleared',len(closed),'pairs,',len(crossed),'centrelines, no outside changes')
