"""Compare the rendered polygons and the changed road controls with NGII 35604029."""
import json
import sys
from survey14 import read,model,polygon,line,point

d=json.load(sys.stdin)
frame=[126.98575,35.962,90206.89173438167,110958.27313606197]
features=read(sys.argv[1],frame,(-1720,2880,-1350,3075))
walls=[q for k,q in features if k.startswith('B001')]
axes=[q for k,q in features if k.startswith('A002')]
before,after=[line(model(d[k])).Buffer(d['w']/2) for k in ('a','r')]
old,shop,other=[polygon(model(d[k])) for k in ('old','body','other')]
assert shop.IsValid() and old.IsValid() and other.IsValid()
matches=[q for q in walls if q.Intersects(shop) and q.Intersection(shop).GetArea()>.01]
assert len(matches)==2
pair=matches[0].Union(matches[1])
diff=shop.SymmetricDifference(pair).GetArea()
assert 1.67<diff<1.70 and old.SymmetricDifference(pair).GetArea()>40
assert all(q.Intersection(shop).GetArea()/q.GetArea()>.999 for q in matches)
controls=[(x,z) for x,z in model(d['r']) if x!=-1360 and x not in d['a'][::2]]
assert len(controls)==10
offsets=[min(q.Distance(point(x,z)) for q in axes) for x,z in controls]
assert max(offsets)<.008
areas=[old.Intersection(before).GetArea(),other.Intersection(before).GetArea()]
assert 3.95<areas[0]<3.97 and 53.02<areas[1]<53.05
assert shop.Disjoint(after) and other.Disjoint(after)
assert 1.16<shop.Distance(after)<1.17 and .49<other.Distance(after)<.51
east=polygon(model(d['east']))
assert 2.67<east.Intersection(before).GetArea()<2.69
assert 1.79<east.Distance(after)<1.81
print('B20359',east.Intersection(before).GetArea(),east.Distance(after))
print('B001',len(matches),'difference m²',round(diff,3),'A002 max m',round(max(offsets),4),
      'previous overlaps m²',*[round(a,3) for a in areas],'new overlaps m²',0,0)
