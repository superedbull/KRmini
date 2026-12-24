"""Build the road overlay for Mini Iksan. Requires shapely>=2, numpy, scipy and Node.
All coordinates are in local metres. Run after align.py. Carriageway widths, vertices and private drives stay fixed.
Only pedestrian routes, roadside objects and moving traffic adapt to clearances.
"""
import json, subprocess, numpy as np, shapely as sh
from collections import Counter,defaultdict
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
from shapely import LineString, Polygon, Point
from pathlib import Path
import time
start=time.time()
js=json.loads(subprocess.check_output(['node','geometry-input.cjs']))
B=js['buildings']
def xy(a):return np.asarray(a,dtype=float).reshape((-1,2))
def shape(b):
 p=Polygon(xy(b[4])).buffer(0)
 if b[6]:p=sh.union_all([p]+[Polygon(xy(t[2])).buffer(0) for t in b[6]])
 return p
polys=np.array([shape(b) for b in B])
T=sh.STRtree(polys)
edges=sh.get_coordinates(sh.segmentize(sh.boundary(polys),.39))
tree=cKDTree(edges)
def clear(points,inside=False):
 shape=points.shape[:-1];p=points.reshape(-1,2)
 d=tree.query(p,distance_upper_bound=35)[0]
 ix=T.query(sh.points(p),predicate='intersects')[0]
 if inside:d[ix]*=-1
 else:d[ix]=0
 return d.reshape(shape)
def norm(p):return np.linalg.norm(p,axis=-1)
def key(p):return tuple(np.round(p,3))
def thin(a):return [float(v) for v in np.round(a,3).ravel()]
def linear(pts):
 return np.r_[0,norm(np.diff(pts,axis=0)).cumsum()]
def lerp(t,dist,arr):
 return np.stack([np.interp(t,dist,c) for c in arr.T],axis=-1)
def directions(a):
 delta=np.diff(a,axis=0)
 tangent=delta/np.maximum(.0001,norm(delta))[:,None]
 m=np.vstack([tangent[0],tangent[:-1]+tangent[1:],tangent[-1]])
 return m/np.maximum(.0001,norm(m))[:,None]
def sample(a,ds):
 d=linear(a)
 limits=np.maximum(1,np.ceil(np.diff(d)/ds).astype(int))
 s=np.r_[np.concatenate([np.linspace(x,y,n,endpoint=False) for x,y,n in zip(d,d[1:],limits)]),d[-1]]
 return lerp(s,d,a),s,np.r_[0,limits.cumsum()]
def trail(k):return k in ['footway','path','pedestrian','steps','cycleway']
def score(i):
 k,n,a,w,*_=js['roads'][i]
 return (not trail(k), w>=8,bool(n), w, LineString(xy(a)).length)
# Only walking paths are flexible. Freeze every common road node.
anchor={}
def fit(a,w,k='service',locked=True,loop=False):
 # Align the endpoints and any shared junctions to the corrected primary streets first.
 r=w/2
 raw=LineString(a)
 fixed={j:anchor[key(q)] for j,q in enumerate(a) if locked and key(q) in anchor}
 if loop:fixed[len(a)-1]=fixed[0]=a[0]
 pad=.42 if trail(k) else .82 if w>=8 else .58
 goal=r+pad
 if not T.query(raw.buffer(goal+.2),predicate='intersects').size and all(norm(v-a[j])<.01 for j,v in fixed.items()):
  return a,np.arange(len(a))
 p,d,idx=sample(a,2.3 if w<9 else 3.1)
 if fixed:
  pos=np.array([idx[i] for i in fixed])
  change=np.array([v-a[i] for i,v in fixed.items()])
  smooth=lerp(d,d[pos],change)
  dist=np.min(np.abs(d[:,None]-d[pos][None,:]),axis=1)
  p+=smooth*np.clip(1-dist/max(14,w*1.8),0,1)[:,None]
 tangent=directions(p)
 normal=tangent[:,::-1]*[-1,1]
 reach=5 if trail(k) else 8 if k in ('service','track') else 19 if w>=6 else 14
 offsets=np.arange(-reach,reach+.01,.5)
 candidates=p[:,None,:]+normal[:,None,:]*offsets[None,:,None]
 for i in fixed:candidates[idx[i],:]=p[idx[i]]
 gap=clear(candidates,True)
 # Prefer a continuous corridor; reject jumping between gaps through a wall.
 delta0=norm(candidates-lerp(d,linear(a),a)[:,None,:])
 penalty=np.maximum(0,goal-gap)**2*5+np.maximum(0,min(r,1.52)+.34-gap)**2*28+np.maximum(0,.36-gap)**2*60
 cost=(penalty+.078*delta0**2+np.abs(offsets)[None,:]*.04)
 if fixed:cost[pos]+=np.abs(offsets)*.3
 # A least-cost strip search in order along the road keeps each end at its own junction.
 path=np.zeros(cost.shape,dtype=np.int16);last=cost[0]
 unit=np.arange(len(offsets))
 diff=(offsets[:,None]-offsets[None,:])**2
 for j in range(1,len(p)):
  ds=max(.28,d[j]-d[j-1])
  pair=diff*(4.2/ds+1.25)+np.maximum(0,diff-ds**2*.39)**2*1.25
  if fixed and (j in pos or j-1 in pos):pair=diff*1.85
  links=last[None,:]+pair
  prev=links.argmin(axis=1)
  path[j]=prev
  last=cost[j]+links[unit,prev]
 chosen=np.empty(len(p),dtype=int);chosen[-1]=last.argmin()
 for j in range(len(p)-1,0,-1):chosen[j-1]=path[j,chosen[j]]
 q=candidates[np.arange(len(p)),chosen]
 delta=q-lerp(d,linear(a),a)
 for sigma in (3.7,2.5,1.35,.69):
  soft=lerp(d,linear(a),a)+gaussian_filter1d(delta,sigma,axis=0,mode='nearest')
  if fixed:soft[pos]=p[pos]
  ok=clear(soft,True)>=np.minimum(clear(q,True)-.04,goal-.185)
  q[ok]=soft[ok]
 if fixed:q[pos]=p[pos]
 # Drop redundant knots only within original sections to retain the network topology.
 parts=[];counts=[0]
 for j,t in enumerate(idx[1:]):
  g=LineString(q[idx[j]:t+1]).simplify(.063)
  pts=np.asarray(g.coords)
  parts.extend(pts[:-1]);counts.append(len(parts))
 return np.round(np.array(parts+[q[-1]]),3),np.array(counts)

def measure(rows,threshold=.001):
 pairs=[];centers=[];area=0
 for i,(p,w) in enumerate(rows):
  if not w or len(p)<2:continue
  l=LineString(p);r=l.buffer(w/2)
  for j in T.query(r,predicate='intersects'):
   ar=polys[j].intersection(r).area
   if ar<threshold:continue
   area+=ar;pairs.append((i,int(j)))
   length=l.intersection(polys[j]).length
   if length>.01:centers.append((round(length,2),i,int(j)))
 print('pairs',len(pairs),'buildings',len(set(j for i,j in pairs)),'area',round(area,1),'centres',len(centers), 'length',round(sum(t[0] for t in centers),1))
 return centers
R=js['roads']
original=[(xy(a),0 if trail(k) or k=='stream' else w) for k,n,a,w,*_ in R]
measure(original)
result={};sections={}
for i in sorted(range(len(R)), key=score, reverse=True):
 k,name,a,w,n,one=R[i]
 if k=='stream':continue
 a=xy(a)
 b,idx=fit(a,w,k) if trail(k) else (a,np.arange(len(a)))
 for j,p in enumerate(a):
  anchor[key(p)]=b[idx[j]]
  if j:
   part=b[idx[j-1]:idx[j]+1]
   sections[key(a[j-1]),key(p)]=(part,i)
   sections[key(p),key(a[j-1])]=(part[::-1],i)
 if a.shape!=b.shape or norm(a-b).max()>.001:result[i]=thin(b)
print('aligned roads',len(result),'time',round(time.time()-start,1))
corrected=[(xy(result[i]) if i in result else a,w) for i,(a,w) in enumerate(original)]
hits=measure(corrected)
for l,i,j in sorted(hits,reverse=True)[:22]:print(l,i,R[i][1],j,B[j][:2])
# Cap each swept segment at the real free width. A width transition extends into
# the adjoining segments to avoid square bites out of the kerb at house corners.
def profile(a,w,gap=.56):
 l=LineString(a)
 if not T.query(l.buffer(w/2+gap+.12),predicate='intersects').size:return None
 pts,d,_=sample(a,1.48)
 seg=sh.linestrings(np.stack([pts[:-1],pts[1:]],axis=1))
 ids,dist=T.query_nearest(seg,return_distance=True,all_matches=False)
 limit=np.empty(len(seg))
 limit[ids[0]]=np.minimum(w,np.maximum(0,(dist-np.minimum(gap,dist*.245))*2-.042))
 if limit.min()>=w-.0001:return None
 bounds=np.r_[limit[0],np.minimum(limit[1:],limit[:-1]),limit[-1]]
 for j in range(1,len(d)):bounds[j]=min(bounds[j],bounds[j-1]+.328*(d[j]-d[j-1]))
 for j in reversed(range(len(d)-1)):bounds[j]=min(bounds[j],bounds[j+1]+.328*(d[j+1]-d[j]))
 # Store knots only where the width or tangent changes. Widths are rounded down.
 keep=[0]
 for j in range(1,len(d)-1):
  dx=pts[j]-pts[j-1];dy=pts[j+1]-pts[j]
  if abs(dx[0]*dy[1]-dx[1]*dy[0])>.00001 or dx@dy<0 or abs((bounds[j]-bounds[j-1])*(d[j+1]-d[j])-(bounds[j+1]-bounds[j])*(d[j]-d[j-1]))>.000001:keep.append(j)
 keep.append(len(d)-1)
 return thin(np.c_[pts[keep],np.floor(bounds[keep]*1000)/1000])
def roadbed(a,w,prof):
 if not prof:return LineString(a).buffer(w/2)
 pts=np.asarray(prof).reshape((-1,3))
 pieces=[]
 for p,q in zip(pts,pts[1:]):
  if min(p[2],q[2])<.02:continue
  pieces.append(sh.convex_hull(sh.GeometryCollection([Point(p[:2]).buffer(p[2]*.5),Point(q[:2]).buffer(q[2]*.5)])))
 return sh.union_all(pieces)
widths={};surfs={};allpaths=[]
for i,(p,_) in enumerate(corrected):
 k,name,a,w,*_=R[i]
 if k=='stream':continue
 prof=profile(p,w,.34) if trail(k) else None
 if prof:widths[i]=prof
 surfs[i]=roadbed(p,w,prof)
print('profiles',len(widths),'lowest widths',sorted((round(min(b[2::3]),2),i) for i,b in widths.items())[:21])
def verify(surfaces):
 hit=[]
 for i,r in surfaces.items():
  for j in T.query(r,predicate='intersects'):
   ar=r.intersection(polys[j]).area
   if ar>.0001:hit.append((i,int(j),round(ar,3)))
 print('after clipping',len(hit),hit[:10])
 if hit:raise ValueError('paving intersects buildings')
verify(surfs)
def inner(arr,w,k,loop=False):
 out={};edge={}
 for i,a in enumerate(arr):
  p=xy(a)
  if loop:p=np.vstack((p,p[0]))
  q=fit(p,w,k,False,loop)[0] if trail(k) else p
  if not np.array_equal(q,p):out[i]=thin(q[:-1] if loop else q)
  prof=profile(q,w,.34) if trail(k) else None
  if prof:edge[i]=prof
  allpaths.append(roadbed(q,w,prof))
 return [out,edge]
lanes=inner(js['lanes'],5.32,'service')
foot=inner(js['foot'],3.48,'path')
parks=inner(js['parks'],3.1,'path',True)
verify(dict(enumerate(allpaths)))
print('internal profiles',len(lanes[1]),len(foot[1]),len(parks[1]))
out=dict(roads=result,widths=widths,lanes=lanes,foot=foot,parks=parks)
# Build the moving traffic from the same sections, including the reverse direction.
traffic={}
for i,(name,raw,w,walk,one) in enumerate(js['routes']):
 a=xy(raw);chain=[];radius=[]
 for p,q in zip(a,a[1:]):
  part,j=sections[key(p),key(q)]
  if chain and norm(chain[-1]-part[0])>.01:print('split junction',i,j,chain[-1],part[0])
  chain.extend(part if not chain else part[1:])
  radius.extend([min(w,R[j][3])*.5]*(len(part)-1))
 coords=np.array(chain)
 seg=sh.linestrings(np.stack([coords[:-1],coords[1:]],axis=1))
 ids,dist=T.query_nearest(seg,return_distance=True,all_matches=False)
 room=np.empty(len(seg));room[ids[0]]=dist
 margin=.24 if walk else 1.24
 # Interpolate between adjacent limits. Leave a clear shoulder for mirrors.
 limit=np.minimum(np.array(radius)-margin,room-margin-(.13 if walk else .42))
 limit[limit<0]=0
 limit[room<(.24 if walk else 1.18)]=-1
 if not np.array_equal(a,coords) or limit.min()<(.36 if walk else max(1.35,w*.30)):
  traffic[i]=[thin(coords),thin(limit)]
 if limit.min()<0:print('obstructed route',i,name,round(sh.length(seg[limit<0]).sum(),1))
out['traffic']=traffic
# Relocate mapped crossing and stop references using the actual junction coordinates.
points={}
for i,(k,x,z,ang,w) in enumerate(js['points']):
 if (x,z) in anchor and norm(anchor[x,z]-[x,z])>.01:points[i]=thin(anchor[x,z])
out['points']=points
# Remove parked vehicles and their bays if they now obstruct the road or clip a wall.
drives=sh.STRtree([r for i,r in surfs.items() if not trail(R[i][0])]+allpaths[:len(js['lanes'])])
# Limit only those projecting ledges which actually face a carriageway.
out['frontage']={}
for i in np.unique(drives.query(polys,predicate='dwithin',distance=2.8)[0]):
 a=xy(B[i][4])
 for j,(p,q) in enumerate(zip(a,np.roll(a,-1,axis=0))):
  line=LineString([p,q])
  v=drives.query(line,predicate='dwithin',distance=2.75)
  if not len(v):continue
  gap=sh.distance(line,drives.geometries[v]).min()
  if gap<(.61 if B[i][2]!='apartments' else 2.65):
   out['frontage'].setdefault(int(i),{})[j]=float(max(.01,np.floor((gap-.025)*1000)/1000))
def blocked(arr,bay):
 box=np.array([[1,1],[-1,1],[-1,-1],[1,-1]])*([1.23,2.44] if bay else [2.23,.97])
 bad=[]
 for i,(x,z,a,*_) in enumerate(arr):
  c,s=np.cos(a),np.sin(a)
  r=Polygon(box@np.array([[c,s],[-s,c]])+[x,z])
  if T.query(r,predicate='intersects').size or any(r.intersection(drives.geometries[j]).area>.35 for j in drives.query(r)):
   bad.append(i)
 return bad
out['cars']=blocked(js['cars'],False)
out['bays']=blocked(js['bays'],True)
print('car routes',len(traffic),'points',len(points),'cleared parking',len(out['cars']),len(out['bays']),'church',sum(i>=3188 for i in out['cars']))
# Re-siting model trees and lamp posts takes place only if their bases are on
# a carriageway. Prefer the nearest free verge. Leave mapped bus stops intact.
shrubs=sh.STRtree([*drives.geometries,*allpaths[len(js['lanes']):]])
parking=sh.STRtree(sh.points(np.asarray(js['bays'])[:,:2]))
def verge(x,z,r,tree=True):
 road=shrubs if tree else drives
 pt=Point(x,z)
 if not len(road.query(pt,predicate="dwithin",distance=.27)) and not len(T.query(pt,predicate="dwithin",distance=.42)):return False
 dirs=np.arange(24)*np.pi/12
 rays=np.c_[np.cos(dirs),np.sin(dirs)]
 c=np.array([x,z])+np.arange(.75,11.6,.75)[:,None,None]*rays
 q=c.reshape(-1,2);pts=sh.points(q);cost=norm(q-np.array([x,z]))
 for index,gap in [(road,.72 if tree else .36),(T,min(2,r*.68) if tree else .4),(parking,2.66 if tree else 1.24)]:
  cost[index.query(pts,predicate='dwithin',distance=gap)[0]]=1e4
 if tree:cost[road.query(pts,predicate='dwithin',distance=min(2.1,r*.58))[0]]+=2.25
 if cost.min()>23:return None
 return thin(q[cost.argmin()])
out['trees']={}
for i,(x,z,r,*_) in enumerate(js['trees']):
 q=verge(x,z,r)
 if q!=False:out['trees'][i]=q
for i,(k,x,z,a,w) in enumerate(js['points']):
 if k not in ['tree','avenue','lamp']:continue
 q=verge(x,z,2,k!='lamp')
 if q!=False:points[i]=q
print('relocated or omitted vegetation and lamp posts',len(out['trees']),len(points), 'omitted',sum(not q for q in out['trees'].values()),sum(not q for q in points.values()))
if hits:raise ValueError('vehicle street through building')
Path('data/clearance.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
