"""Preserve surveyed street centrelines, allocating clearances on the building side."""
import shapely as sh, numpy as np, json, subprocess, math
from shapely import Point,Polygon,LineString
from pathlib import Path
from collections import Counter,defaultdict
js=json.loads(subprocess.check_output(['node','geometry-input.cjs','--raw']))
B=js['buildings'];R=js['roads']
def xy(a):return np.asarray(a,dtype=float).reshape((-1,2))
def shape(b):
 p=Polygon(xy(b[4])).buffer(0)
 if b[6]:p=sh.union_all([p]+[Polygon(xy(t[2])).buffer(0) for t in b[6]])
 return p
polys=np.array([shape(b) for b in B])
T=sh.STRtree(polys)
def trail(k):return k in ['footway','path','pedestrian','steps','cycleway']
def drive(i):return not trail(R[i][0]) and R[i][0]!='stream'
def conflicts(arr,tree):
 i,j=tree.query(arr,predicate='intersects')
 ar=sh.area(sh.intersection(arr[i],tree.geometries[j]))
 return [(int(a),int(b),float(c)) for a,b,c in zip(i,j,ar) if c>.0001]
# Include paths across apartment forecourts. Leave walking paths for the pedestrian pass.
public=len(R)
R += [['private','',a,5.32,0,0] for a in js['lanes']]
lines=np.array([LineString(xy(r[2])) for r in R])
beds=np.array([l.buffer(R[i][3]/2,quad_segs=24) if drive(i) else Polygon() for i,l in enumerate(lines)])
BT=sh.STRtree(beds)
hits=conflicts(polys,BT)
raw = json.loads(Path('data/district.json').read_text(encoding='utf8'))['buildings']
from shapely.affinity import translate,affine_transform
# Find a short displacement, preferring a perpendicular to the affected street.
def rings(radius,step):
 v=[]
 for j in np.arange(step,radius+.01,step):
  t=np.arange(0,2*math.pi,2*math.pi/max(16,math.ceil(j*2*math.pi/(step*1.6))))
  v.extend(j*np.c_[np.cos(t),np.sin(t)])
 return np.array(v)
short=rings(5.2,.26)
wide=rings(17.6,.55)
long=rings(27,1.)
blocks=defaultdict(list)
for i,j,a in hits:blocks[i].append((j,a))
# Leave space for the lowest pillars and shop lintels as well as the wall.
def detail(i):
 return .46 if B[i][2]=='apartments' else .205 if B[i][2]=='retail' else .012
for i,j in zip(*BT.query(polys,predicate='dwithin',distance=.47)):
 if i not in blocks and polys[i].distance(beds[j])<detail(i):blocks[int(i)].append((int(j),.0))
def candidates(i,p,maxmove):
 vec=[]
 for j,ar in blocks[i]:
  l=lines[j];c=p.centroid;s=l.project(c);a,b=[np.asarray(l.interpolate(u).coords[0]) for u in [max(0,s-.13),min(l.length,s+.13)]]
  v=b-a
  normal=np.array([-v[1],v[0]])/max(np.linalg.norm(v),1e-7)
  for sign in [1,-1]:
   n=sign*normal
   dist=R[j][3]/2-((sh.get_coordinates(p)-a)@n).min()
   for gap in [.18,.46,.74,1.12,1.61,2.21]:
    if 0<dist+gap<=maxmove:vec.append(n*(dist+gap))
 pool=np.vstack((short,wide[wide[:,0]**2+wide[:,1]**2>26],long[long[:,0]**2+long[:,1]**2>308],np.asarray(vec).reshape(-1,2)))
 pool=pool[(pool**2).sum(axis=1)<=maxmove**2+.001]
 return pool[np.argsort((pool**2).sum(axis=1))]
def matrix(i,sx,sz):
 a=raw[i][12] if i<len(raw) else (-.026 if i==11653 else -.27)
 c,s=math.cos(a),math.sin(a)
 return np.array([[c*c*sx+s*s*sz,c*s*(sx-sz)],[c*s*(sx-sz),c*c*sz+s*s*sx]])
def ref(i):
 return np.array(raw[i][2:4] if i<len(raw) else ([-1149,424] if i==11653 else [-2100.4,1867.6]))
def scale(i,sx,sz):
 m=matrix(i,sx,sz)
 return affine_transform(polys[i],[*m.ravel(),*(ref(i)-m@ref(i))])
def first_ok(i,p,obstacles,limit):
 arr=candidates(i,p,limit)
 x=sh.get_coordinates(p.exterior)
 for lo,hi in [(0,34),(34,180),(180,600),(600,None)]:
  v=arr[lo:hi]
  if not len(v):continue
  shapes=sh.polygons(v[:,None,:]+x)
  good=np.flatnonzero(~sh.intersects(obstacles,shapes))
  if good.size:return v[good[0]]
 return None
def solve():
 out={11650:[0,0,.972,1]};now=polys.copy()
 now[11650]=scale(11650,.972,1)
 order=sorted(blocks,key=lambda i: (i in [2313,3553,6158,6142,11653],B[i][2]=='apartments',sum(a for j,a in blocks[i])),reverse=True)
 for phase in range(3):
  recent=set();tree=sh.STRtree(now)
  for i in order:
   if i in out:continue
   p=polys[i]
   if len(recent)>65:tree=sh.STRtree(now);recent.clear()
   radius=[9.5,15,24][phase]
   near=set(tree.query(p,predicate='dwithin',distance=radius+2)).union(recent)-{i}
   near=[j for j in near if now[j].distance(p)<radius+2]
   road=sh.union_all(beds[BT.query(p,predicate='dwithin',distance=radius+2)])
   nbh=sh.union_all(now[near])
   gap=[.45,.22,.11][phase]
   # Deep cornices and canopies of individual venues also need a setback.
   extra={11653:1.16,2313:.75}.get(i,detail(i))
   obs=sh.union(road.buffer(max(gap,extra)),nbh.buffer(.11 if phase==0 else .035))
   sh.prepare(obs)
   best=1e4;found=None
   options=[(1,1)]
   if phase>=1 and i!=11653:options.extend([(.96,1),(1,.94),(.93,.93)])
   if phase==2 and i!=11653:options.extend([(.88,1),(1,.84),(.85,.85),(.78,.78),(.68,.68)])
   for sx,sz in options:
    penalty=(2-sx-sz)*10
    if penalty>best:continue
    q=scale(i,sx,sz)
    limit=min(radius,best-penalty,3.1 if blocks[i][0][1]==0 else 40)
    v=first_ok(i,q,obs,limit)
    if v is None:continue
    cost=penalty+np.linalg.norm(v)
    if cost<best:found=sx,sz,np.round(v,4);best=cost
   if found:
    sx,sz,v=found
    now[i]=translate(scale(i,sx,sz),*v)
    recent.add(i);out[i]=[*v,sx,sz]
  print(phase,'done',len(out),'remain',len(order)-len(out),flush=True)
  # Intermediate fits remain in memory until verification.
 print('unresolved',[(i,B[i][0],int(polys[i].area),int(sum(a for j,a in blocks[i])))for i in order if i not in out][:65])
 return out

def verify(out):
 updated=polys.copy()
 for i,(dx,dz,sx,sz) in out.items():updated[i]=translate(scale(i,sx,sz),dx,dz)
 remaining=conflicts(updated,BT)
 old={(i,j):a for i,j,a in conflicts(polys,T)}
 new=[(i,j,a) for i,j,a in conflicts(updated,sh.STRtree(updated)) if i<j and a>old.get((i,j),0)+.0001]
 print('road',remaining[:20],'building',new[:20])
 if remaining or new:raise RuntimeError('Overlap in street layer')
 print('positions',len(out),'resized',sum(q[2:]!=[1,1] for q in out.values()))
 return out  # historic diagnostic only
if __name__=='__main__':
 # No automatic displacement or scaling of official footprints.
 print('Existing raw overlaps:',len(hits))
 for i,j,a in hits[:20]:print('review',i,j,round(a,3))
 print('Read-only. Validate projection, survey dates, width and footprint before editing.')
