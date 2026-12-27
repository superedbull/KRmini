"""Optional offline check. Pass a local NGII archive and staged scene JSON.
No survey vectors or building coordinates are exported.
"""
import json
import sys,math
from statistics import median
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit'))
import survey14 as source
import screen

archive,scene=sys.argv[1:]
model=json.loads(Path(scene).read_text())
plan=json.loads((Path(__file__).resolve().parents[1]/'detail'/'gyemun17.json').read_text())
roads={str(r['id']):r for r in model['roads']}
# Include both corrected ends. Omit the unchanged remote ends of Manseok-gil
# and the road beyond the railway from the local survey comparison.
limits=(-4625,-1440,-3512,-932)
layers=source.read(archive,model['frame'],limits)
walls=[screen.read(g.ExportToWkt()) for k,g in layers if k.startswith('B001')]
before=after=0
for key,p in plan['paths'].items():
    r=roads[key]
    assert r['a']==p['after'] and r.get('profile')==p.get('profile')
    old,u=screen.paint(dict(r,a=p['before'],w=p['oldWidth'],profile=None))
    new,v=screen.paint(r)
    lhs=sum(screen.touch(old,g) for g in walls)
    rhs=sum(screen.touch(new,g) for g in walls)
    before+=lhs
    after+=rhs
    samples=[]
    refs=[a for code,a in layers if code in (('A0013117',)if key=='3230'else('A0023210','A0023212'))]
    for field in ('before','after'):
        axis=source.line(source.model(p[field]))
        local=[a for a in refs if a.Distance(axis)<32]
        d=[]
        for j in range(1,math.ceil(axis.Length())):
            q=axis.Value(j)
            x,z=q.GetPoint()[:2]
            if not(limits[0]+2<x<limits[2]-2 and limits[1]+2<z<limits[3]-2):continue
            d.append(min(q.Distance(a)for a in local))
        samples.append(round(median(d),2))
    print('R'+key,lhs,'->',rhs,'median axis gap',*samples)
    for shape in (old,new,u,v):screen.free(shape)
assert before>0 and after==0
for shape in walls:screen.free(shape)
shed=model['buildings'][34196]
lot=source.polygon(source.model(shed[8])[:shed[13]])
matches=[g for k,g in layers if k=='B0014112' and g.Contains(lot)]
assert len(matches)==1 and 70<matches[0].GetArea()<72
print('Contacts',before,'->',after,'including B34196 inside the surveyed roof')
