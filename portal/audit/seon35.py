"""Check projected lot intersections against a locally supplied 1:5000 DXF."""
import json,sys
from survey14 import read,model,polygon,line

d=json.load(sys.stdin)
frame=[126.98575,35.962,90206.89173438167,110958.27313606197]
layers=read(sys.argv[1],frame,(-4800,1620,-4590,1960))
walls=[q for k,q in layers if k.startswith('B001')]
axes=[q for k,q in layers if k.startswith('A002')]
r=next(x for x in d['roads'] if x['id']==2745)
road=line(model(r['a'])).Buffer(r['w']/2)
for i,a in d['lots']:
    p=polygon(model(a))
    dist=min(p.Distance(q) for q in walls)
    axis=min(p.Distance(q) for q in axes)
    area=p.Intersection(road).GetArea()
    print(i,round(dist,2),round(axis,2),round(p.GetArea(),2),round(area,2))
    assert dist>3.9 and axis<6
    if i==31598:assert 14.4<area<14.5
source,corner=[polygon(model(d[n])) for n in ('source','corner')]
intersections=[w.Intersection(source) for w in walls if w.Intersects(source)]
assert len(intersections)==1
assert corner.SymmetricDifference(intersections[0]).GetArea()<.01
assert 13<source.Intersection(road).GetArea()<13.1
assert corner.Disjoint(road)
print('31577',*(round(t.GetArea(),3)for t in [source,corner,source.Intersection(road),corner.Intersection(road)]))
