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
plan=json.loads((Path(__file__).resolve().parents[1]/'detail'/'namjung20.json').read_text())
roads={str(r['id']):r for r in model['roads']}
limits=(-3540,530,-2230,2020)
layers=source.read(archive,model['frame'],limits)
walls=[screen.read(g.ExportToWkt()) for k,g in layers if k.startswith('B001')]
before=after=0
for key,p in plan['paths'].items():
    r=roads[key]
    assert r['a']==p['after'] and r.get('profile')==p.get('profile')
    old,u=screen.paint(dict(r,a=p['before'],w=p['oldWidth'],profile=None))
    new,v=screen.paint(r)
    prev={g for g in walls if screen.touch(old,g)}
    curr={g for g in walls if screen.touch(new,g)}
    assert curr<=prev,('new contact',key)
    if curr:
        assert key=='1520'
        tail,axis=screen.paint(dict(r,a=p['before'][-4:],w=p['oldWidth'],profile=None))
        assert all(screen.touch(tail,g) for g in curr)
        screen.free(tail);screen.free(axis)
    lhs,rhs=len(prev),len(curr)
    before+=lhs
    after+=rhs
    samples=[]
    refs=[a for code,a in layers if code in ('A0023210','A0023212')]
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
assert (before,after)==(151,10)
for shape in walls:screen.free(shape)
print('Contacts',before,'->',after)
