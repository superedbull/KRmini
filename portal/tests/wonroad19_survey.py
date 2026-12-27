"""Optional DXF comparison for the southern section alone."""
import json,sys
from pathlib import Path
from statistics import median
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit'))
import screen,survey14

archive,file=sys.argv[1:]
scene=json.loads(Path(file).read_text())
plan=json.loads((Path(__file__).resolve().parents[1]/'detail'/'wonroad19.json').read_text())
current,main,north=[r for r in scene['roads']if r['id']==2658]
assert current['a']==plan['after'] and current['profile']==plan['profile']
assert current['a'][-2:]==main['a'][:2] and main['a'][-2:]==north['a'][:2]
layers=survey14.read(archive,scene['frame'],(-3255,-1110,-3010,-575))
walls=[screen.read(g.ExportToWkt()) for k,g in layers if k.startswith('B001')]
refs=[g for k,g in layers if k in ('A0023210','A0023212')]
for i,r in enumerate((dict(current,a=plan['before'],profile=None,w=5.68),current)):
    surface,center=screen.paint(r)
    count=sum(screen.touch(g,surface) for g in walls)
    axis=survey14.line(survey14.model(r['a']))
    d=median(min(g.Distance(axis.Value(s))for g in refs) for s in range(int(axis.Length())))
    print('R2658 south',count,'contacts, median axis gap',round(d,2))
    if i:assert count==0 and d<.5
    screen.free(center);screen.free(surface)
for wall in walls:screen.free(wall)
