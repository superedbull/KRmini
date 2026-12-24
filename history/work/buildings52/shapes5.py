from audit5 import *
import sys
sys.path.insert(0,'../../buildings52/arrow5')
import pyarrow.parquet as pq
R=pq.read_table('../../stac5/local.parquet').to_pylist()
TP=sp.from_wkb([b['geometry'] for b in R])
V=sp.set_precision(sp.transform(TP,lambda c:(c-[D['lon'],D['lat']])*[D['dx'],-D['dy']]),.01)
I=sp.STRtree(V)
def src(i):return R[i]['sources'][0]['resource']
if __name__=='__main__':
 print(Counter(src(i) for i in range(len(R))))
 for k,n,a in D['areas']:
  if k=='residential' and any(v in n for v in ('편한세상','부송 꿈','포레','하나리움','영무','라온','부송데시','정하','힐스','어양 3차','오투그란데')):
   p=Polygon(np.array(a).reshape(-1,2))
   ids=[i for i in I.query(p,predicate='intersects') if p.covers(V[i].centroid) and V[i].area>=135]
   print(n,' '.join(f'{i}({V[i].centroid.x:.0f},{V[i].centroid.y:.0f}/{V[i].area:.0f}m)' for i in ids))
   if '편한' in n:
    for i in ids[:2]:print(i,V[i].simplify(.8))

