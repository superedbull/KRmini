from audit5 import *
import random, math
from shapely import affinity
from shapely.geometry import box
F=load('data/fronts.json')
trees=load('data/trees.json')
rng=random.Random(247)
streets=[];side=[]
for kind,n,a,l,o,v in D['roads']:
 w=l*3.3 if l else {'secondary':11 if o else 20,'tertiary':8 if o else 13,'unclassified':6,'tertiary_link':5,'service':4,'residential':6.4,'living_street':4.8,'stream':5,'cycleway':2.8,'footway':2,'path':1.6,'track':3.4}.get(kind,4)
 if n=='부송1로' and len(a)>16:w=12.8
 if n=='무왕로25길':w=7.2
 p=LineString(np.array(a).reshape(-1,2))
 streets.append(p.buffer(w*.5))
 if w>=11:side.append((p,w))
avoid=streets+[Polygon(np.array(a).reshape(-1,2)).buffer(0) for k,n,a in D['areas'] if k in ('parking','pitch','water','playground','fountain')]
avoid+=[LineString(np.array(p).reshape(-1,2)).buffer(1.15) for p in D['paths5']+[a for n,a in F['parks']]]
st=sp.STRtree(avoid);parked=[]
for j,b in enumerate(B):
 if b[0]!='apartments' or b[14]!='어양동 606-1':continue
 num=int(b[1].split()[-1][:-1])
 if num<103 or ((num-103)//2)%2!=0:continue
 left,right=P[j].bounds[::2]
 a=b[12]
 for s in [1,-1]:
  for x in np.arange(left+2,right-1,2.57):
   zz=P[j].centroid.y+(x-P[j].centroid.x)*math.tan(a)
   z=zz+12.2+s*5.3
   p=affinity.rotate(box(x-1.19,z-2.39,x+1.19,z+2.39),a,origin=(x,z),use_radians=True)
   if len(st.query(p,predicate='intersects')) or len(T.query(p,predicate='intersects')):continue
   if any(abs(z-v)<6 and abs(x-u)<4 and q.intersects(p) for u,v,q in parked):continue
   parked.append((x,z,p));F['bays'].append([round(x,2),round(z,2),round(a,4)])
   if rng.random()<.85:F['parking'].append([round(x,2),round(z,2),round(a+s*math.pi*.5,4),rng.randrange(15)])
print('new bays',len(parked))
def clean(row):
 u,v,a=row[:3]
 p=affinity.rotate(box(u-2.25,v-.96,u+2.25,v+.96),a,origin=(u,v),use_radians=True)
 return not len(T.query(p,predicate='intersects')) and not any(streets[i].intersects(p) for i in st.query(p) if i<len(streets))
F['parking']=[row for row in F['parking'] if clean(row)]
print('cars',len(F['parking']))
avoid+=P+[Point(x,z).buffer(2.47) for x,z,a in F['bays']]+[LineString(np.array(a).reshape(-1,2)).buffer(2.7) for a in F['lanes']]
idx=sp.STRtree(avoid)
seed={};new=[]
def tree(x,z,r):
 k=(math.floor(x/5),math.floor(z/5))
 if len(idx.query(Point(x,z),predicate='dwithin',distance=min(1.65,r*.48))):return
 for i in range(k[0]-1,k[0]+2):
  for j in range(k[1]-1,k[1]+2):
   for u,v,d in seed.get((i,j),[]):
    if math.hypot(x-u,z-v)<(d+r)*.72:return
 tr=[round(x,2),round(z,2),round(r,2)];seed.setdefault(k,[]).append(tr);new.append(tr)
for a in trees:tree(*a)
print('old',len(new))
for p,w in side:
 for sg in (-1,1):
  for d in np.arange(7,p.length-4,8.9):
   p1=p.interpolate(d);p2=p.interpolate(d+1)
   x=p1.x-sg*(w/2+2.3)*(p2.y-p1.y)
   z=p1.y+sg*(w/2+2.3)*(p2.x-p1.x)
   if abs(x)<D['w'] and abs(z)<D['h']:tree(x,z,rng.uniform(1.9,3.1))
print('roads',len(new))
for k,n,a in D['areas']:
 if k not in ('park','residential'):continue
 p=Polygon(np.array(a).reshape(-1,2)).buffer(0)
 if k=='residential' and not any(B[i][0]=='apartments' for i in T.query(p,predicate='intersects')):continue
 x,z,u,v=p.bounds
 nt=42 if k=='park' or '편한세상' in n or '쌍용' in n or '아이파크' in n else 87
 for _ in range(min(1600,int((u-x)*(v-z)/nt))):
  X=rng.uniform(x,u);Z=rng.uniform(z,v)
  if not p.contains(Point(X,Z)):continue
  tree(X,Z,rng.uniform(1.5,3.7))
for _ in range(420):tree(rng.uniform(-408,-189),rng.uniform(1126,1164),rng.uniform(1.85,3.55))
print('trees',len(new))
for i,b in enumerate(B):
 if b[0]=='apartments' and '쌍용' in b[1]:F['roofs'][i]=1
Path('data/trees.json').write_text(json.dumps(new,separators=(',',':')))
Path('data/fronts.json').write_text(json.dumps(F,ensure_ascii=False,separators=(',',':')),'utf8')
