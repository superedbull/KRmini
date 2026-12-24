from pathlib import Path
import json,shapely as sp,numpy as np,pickle
from collections import Counter,defaultdict
from shapely.geometry import Polygon,Point,LineString
def load(f):return json.loads(Path(f).read_text('utf8'))
D=load('data/district.json')
O=load('../../district.json')
S=load('data/stores.json')
B=D['buildings']
U=O['buildings']
def poly(b):return sp.make_valid(Polygon(np.array(b[8]).reshape(-1,2)[:b[13] if len(b)>13 and isinstance(b[13],int) else None]))
P=[poly(b) for b in B];Q=[poly(b) for b in U]
T=sp.STRtree(P);G=sp.STRtree(Q)
def globe(x,z):return (round(D['lat']-z/D['dy'],6),round(D['lon']+x/D['dx'],6))
def xy(lat,lon): return (round((lon-D['lon'])*D['dx'],2),round((D['lat']-lat)*D['dy'],2))
def pct(p,polys,tree):
 sel=tree.query(p,predicate='intersects')
 return min(1,sum(p.intersection(polys[j]).area for j in sel)/max(1,p.area))
def area(a,b):return a.intersection(b).area
if __name__=='__main__':
 print('sample',U[0][:8],U[0][10:])
 print('types',Counter(b[0] for b in B),Counter(b[0] for b in U))
 print('high',Counter(b[0] for b in B if b[5]>=6))
 print('count of same shapes',len(B)-len(set(p.wkb for p in P)))
 missed=[i for i,q in enumerate(Q) if q.area>25 and pct(q,P,T)<.15]
 print('not in shp',len(missed),Counter(U[i][0] for i in missed),sum(Q[i].area for i in missed))
 for i in sorted(missed,key=lambda j:-Q[j].area)[:40]:
  print('M',i,U[i][:7],int(Q[i].area),globe(*U[i][2:4]))
 dup=[(i,j) for i,q in enumerate(P) for j in T.query(q,predicate='intersects') if j>i and area(q,P[j])>min(q.area,P[j].area)*.7]
 print('dupes',len(dup))
 for i,j in dup[:7]:print('D',i,j,B[i][:7],B[j][:7])
 print('housing')
 for k,cnt in Counter(b[14] for b in B if b[0]=='apartments').most_common(65):
  v=[b for b in B if b[14]==k and b[0]=='apartments']
  print(k,cnt,v[0][1],min(b[5] for b in v),max(b[5] for b in v))

