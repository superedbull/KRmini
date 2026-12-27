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
plan=json.loads((root/'detail/mohyeon18.json').read_text())
expected = {
    1559:[26151],
    2009:[26132,26143,26144,26163,26164,26167,26204,26207],
    2010:[25360,25365,25366,25372,25378,25379,25389,25412,25413,25425,25426,25441,25446],
    2726:[31790,31913,31915,31930,31931,31932,31933,31937,31938,31939,31940],
    2727:[31914],2857:[31791],2859:[31931],3235:[31793],
}
def screen(tmp, enabled):
    runner=tmp/'audit.cjs'
    # Freeze the v18 comparison. B25441 was subsequently held for R2295,
    # which otherwise hides one v18 correction on R2010 in both views.
    # mohyeon19.py checks v18 -> v19 independently with R2010 enabled.
    search='?mohyeon19=0'+('' if enabled else '&mohyeon18=0')
    runner.write_text(geometry.replace(location, "location={hash:'',search:'"+search+"'}"))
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
# Never omit the three retained historic outlines from the full screen.
extra=after.keys()-before.keys()
assert extra=={('B25383','R2010'),('B25384','R2010'),('B25388','R2010')},extra
assert all(after[k][-1]=='표시 보류' and after[k][10]>0 and after[k][12]>.001 for k in extra)
assert set(new['held'])-set(old['held'])=={25383,25384,25388}
assert set(old['held'])-set(new['held'])=={25372}
assert all(after[k]==before[k] for k in before.keys()&after.keys()),'outside contact changed'
def visible(rows):
    return {k for k,v in rows.items() if v[-1]=='확인 필요'}
cleared=visible(before)-visible(after)
assert len(cleared)==36 and not visible(after)-visible(before)
assert sum(before[k][12]>.001 for k in cleared)==19
assert all(r[0]=='모현동' for k,r in before.items()if k in closed)
assert all(b[i]['a']==p['after'] and a[i]['a']==p['before'] for key,p in plan['paths'].items()for i in [int(key)])
print('PASS Mohyeon GEOS',len(closed),'contacts cleared,',len(extra),'historical records retained,',
      len(cleared),'visible contacts and 19 axis crossings cleared, no new visible conflict')
