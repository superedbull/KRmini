"""Optional GNU/Linux check with system GDAL. Inputs are the local DXF zip and geometry.cjs JSON."""
import json
import math
import sys
from pathlib import Path
from statistics import median

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'audit'))
import survey14 as source
import screen

archive,scene=sys.argv[1:]
model=json.loads(Path(scene).read_text())
plan=json.loads((root/'detail/central20.json').read_text())['paths']
roads={r['id']:r for r in model['roads']}
counts=[0,0]
groups=[((-3080,2095,-2880,3000),[1518,2388,2389,2560,2561,2562,2563]),
        ((-4380,4430,-3970,5320),[1673,1674,1675,3212]),
        ((-5030,5270,-4930,5350),[2616])]
assert {str(i) for _,ids in groups for i in ids}==set(plan)
for limits,ids in groups:
    layers=source.read(archive,model['frame'],limits)
    walls=[screen.read(g.ExportToWkt()) for k,g in layers if k.startswith('B001')]
    axes=[g for k,g in layers if k=='A0023210']
    assert walls and axes
    for i in ids:
        p=plan[str(i)]
        road=roads[i]
        assert road['a']==p['after'] and road.get('profile')==p.get('profile')
        result=[]
        for step,r in enumerate([dict(road,a=p['before'],w=p['oldWidth'],profile=None),road]):
            surface,line=screen.paint(r)
            n=sum(screen.touch(surface,t) for t in walls)
            counts[step]+=n
            screen.free(surface)
            screen.free(line)
            if i in (2388,2389):
                result.append((n,'parking'))
                continue
            axis=source.line(source.model(r['a']))
            nearby=[t for t in axes if t.Distance(axis)<30]
            errors=[min(axis.Value(s).Distance(t) for t in nearby) for s in range(1,math.ceil(axis.Length()))]
            result.append((n,round(median(errors),2)))
        print('R'+str(i),'contacts, median distance to A002 (m)',*result)
        assert result[1][0]==0
    for wall in walls:screen.free(wall)
print('B001 contacts',*counts)
assert counts[0]>0 and counts[1]==0
