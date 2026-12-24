"""Report 2D vehicle-road contacts on all active Mini Iksan footprints.
A centreline intersection is a review candidate. Counting a facade does not
prove encroachment on a public road. No scene geometry is mutated here.
"""
from pathlib import Path
import csv,json,sys
root=Path(__file__).resolve().parents[1]
def d(f):return json.loads((root/'web'/(f+'.json')).read_text('utf8'))
a=json.loads((root/'build/before29.json').read_text('utf8')) if '--baseline' in sys.argv else d('yard-check')
B=a['b']
from collections import Counter
import shapely as sh
from shapely.geometry import LineString,Polygon
C=d('data/clearance')
skip=set(a['hidden'])
shapes=[Polygon(list(zip(b[8][::2],b[8][1::2]))[:b[13]]).buffer(0) if i not in skip else Polygon() for i,b in enumerate(B)]
tree=sh.STRtree(shapes);collide=[]
def check(i,r,v,w):
 l=LineString(zip(v[::2],v[1::2]))
 for j in tree.query(l,predicate='dwithin',distance=w/2):
  g=shapes[j];dis=g.distance(l);length=l.intersection(g).length;over=w/2-dis
  if over>.05:collide.append((int(j),i,r[0],r[1],round(over,2),round(length,2),round(w,2),round(g.area,2)))
for i,w in a['width']:
 r=a['r'][i]
 if r[0] in ('footway','cycleway','pedestrian','steps','path','proposed','construction'):continue
 p=C['widths'].get(str(i))
 if p:
  for j in range(3,len(p),3):
   if min(p[j-1],p[j+2])>.02:check(i,r,[p[j-3],p[j-2],p[j],p[j+1]],(p[j-1]+p[j+2])/2)
 else:check(i,r,C['roads'].get(str(i),r[2]),w)

out=root/'build'/('road-baseline.csv' if '--baseline' in sys.argv else 'road-conflicts.csv')
out.parent.mkdir(exist_ok=True)
with out.open('w',encoding='utf-8-sig',newline='') as fp:
    w=csv.writer(fp)
    w.writerow(['건물ID','도로ID','분류','이름','추정폭접촉m','중심선관통m','폭m','건물면적','지번','장면'])
    for row in sorted(collide,key=lambda r:-r[5]):
        j=row[0]
        w.writerow([*row,B[j][14],'https://iksan-seasons.nearbyclove128.chatgpt.site/#building-'+str(j)])
cross=[q for q in collide if q[5]>.01]
print('Active',len(B)-len(skip),'within paint',len(set(q[0]for q in collide)),'centreline',len(set(q[0]for q in cross)),'links',len(set(q[1]for q in cross)))
print('Selected links',[(i,a['r'][i][1],len({q[0]for q in cross if q[1]==i})) for i in (1450,1451,2901,2903)])
if '--baseline' not in sys.argv:
    west=d('data/baesan')
    print('West',len(west['buildings']),len(west['retired']),len(west['roads']),len(west['routes']))
    start=len(a['r'])-len(west['drives'])
    assert [r[2] for r in a['r'][start:]]==west['drives']
    assert not [q for q in collide if q[0]>=35610 or q[1]>=start]
    assert not [q for q in cross if q[1] in (1450,1451)]
    assert not [q for q in collide if q[0] in (35586,35314,35325) or q[1]==2983]
    assert {35314,35325}.issubset(skip)
    wing=west['youngman']['extension']
    assert shapes[35586].covers(Polygon(list(zip(wing[::2],wing[1::2]))))
    assert not any(j!=35586 and shapes[35586].intersection(shapes[j]).area>.01 for j in tree.query(shapes[35586]))
    assert not [q for q in collide if q[1] in (1387,2026)]
    for j,b in enumerate(west['buildings'],35610):
        assert B[j][1]==b[1] and j not in skip and shapes[j].is_valid
        assert not any(i!=j and shapes[i].intersection(shapes[j]).area>.01 for i in tree.query(shapes[j]))
