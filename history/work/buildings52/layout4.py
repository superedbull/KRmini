from pathlib import Path
import json, shapely as sp, numpy as np,math
from shapely.geometry import Point, Polygon, LineString
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds
import rasterio as rio
D=json.loads(Path('data/district.json').read_text('utf8'))
S=json.loads(Path('data/stores.json').read_text('utf8'))
W,H=D['w'],D['h'];B=D['buildings']
def read(k):
 with rio.open('../../scene4-'+k+'.tif') as src:
  dest=np.zeros((src.count,450,510),np.float32)
  reproject(src.read(),dest,src_transform=src.transform,src_crs=src.crs,dst_crs='EPSG:4326',dst_transform=from_bounds(126.9585,35.9425,127.013,35.9815,510,450),resampling=Resampling.bilinear)
  return dest
tc=read('visual');n=read('nir')[0];r=read('red')[0]
ndvi=(n-r)/np.maximum(40,n+r)
print('ndvi',np.percentile(ndvi,[2,25,50,75,98]),'samples',tc[:,225,255])
def at(x,z):return (max(0,min(449,int((z/H+1)*225))),max(0,min(509,int((x/W+1)*255))))
np.savez('../../eodata4.npz',ndvi=ndvi,tc=tc)
roads=[(name,LineString(np.array(coords).reshape(-1,2)),k) for k,name,coords,*_ in D['roads'] if k not in ['stream','footway','track','cycleway','steps'] and len(coords)>3]
rt=sp.STRtree([t[1] for t in roads])
bs=[Polygon(np.array(b[8][:2*b[13]]).reshape(-1,2)) for b in B]
bp=sp.STRtree(bs)
shops=[[] for b in B]
for j,i in enumerate(D['links']):
 if i>=0:shops[i].append(j)
layout={};colours=[];counts=[]
roof=np.array([[137,166,161],[163,176,167],[103,158,144],[171,175,164],[104,145,161],[182,182,172],[103,156,144],[168,113,97],[115,126,133],[103,141,175],[176,145,116],[115,114,109]])
for i,b in enumerate(B):
 y,x=at(b[2],b[3]);sig=tc[:,y,x]
 colors=sig*.67+np.array([150,161,155])*.33
 colours.append(int(np.argmin(((roof-colors)**2).sum(1))) if b[10]*b[11]>165 and ndvi[y,x]<.28 else -1)
 if not shops[i] or b[0] in ['apartments','industrial']:continue
 pts=bs[i].exterior.coords;walls=[]
 addr=S[shops[i][0]][5].split(' ')[0]
 for j,(p,q) in enumerate(zip(pts,pts[1:])):
  x,z=(p[0]+q[0])/2,(p[1]+q[1])/2;u,v=q[0]-p[0],q[1]-p[1];l=math.hypot(u,v)
  if l<2.6:continue
  nx,nz=v/l,-u/l
  if len(bp.query(LineString([(x+nx*.16,z+nz*.16),(x+nx*2.2,z+nz*2.2)]),predicate='intersects')):continue
  origin=Point(x,z)
  score=300
  for k in rt.query(origin,predicate='dwithin',distance=52):
   name,line,kind=roads[k]
   target=line.interpolate(line.project(origin));d=target.distance(origin)
   dot=((target.x-x)*nx+(target.y-z)*nz)/max(.01,d)
   if dot<.48:continue
   blocked=bp.query(LineString([(x+.25*nx,z+.25*nz),target]),predicate='intersects')
   score=min(score,d+(1-dot)*20+(24 if len(blocked) else 0)-(9 if name and name==addr else 0))
  walls.append([round(score-min(10,l*.6),1),j,l])
 if not walls:continue
 walls.sort();used=[];seen=set()
 def rank(j):
  s=S[j];name=s[0]
  return (int('문화비' in name),int(s[8] not in ['1','']),int(s[3] not in ['음식','소매','보건의료','교육']),len(name),j)
 for j in sorted(shops[i],key=rank):
  s=S[j];floor=int(s[8]) if s[8].isdigit() else 1
  if s[0] in seen or floor<1 or floor>b[5] or floor>8 or s[8].upper().startswith('B'):continue
  if '문화비' in s[0] and '마트' not in s[0] and '홈플러스' not in s[0]:continue
  if b[4]<2.2: continue
  options=[]
  for cost,edge,l in walls:
   count=sum(u[0]==edge and u[1]==floor for u in used)
   if count>=max(1,min(6,int(l/3.4))) or cost>max(48,walls[0][0]+15): continue
   options.append((cost+count*4,edge))
  if options:
   edge=min(options)[1];used.append([edge,floor,j]);seen.add(s[0])
 if used:layout[i]=used;counts+=used
print('storefronts',len(layout),len(counts))
Path('data/fronts.json').write_text(json.dumps({'shops':layout,'roofs':colours},separators=(',',':')))
# Find street-level views in actual commercial clusters.
fac=[]
for idx,shops in layout.items():
 coords=bs[idx].exterior.coords
 for j,fl,sid in shops:
  p,q=coords[j],coords[j+1];u,v=q[0]-p[0],q[1]-p[1];l=math.hypot(u,v)
  fac.append(((p[0]+q[0])*.5,(p[1]+q[1])*.5,v/l,-u/l,fl,S[sid][2],sid))
fac=np.array(fac,dtype=object);X,Z,NX,NZ,F=fac[:,:5].astype(float).T
for town in ['영등동','어양동','부송동']:
 best=[]
 for name,line,k in roads:
  if not name or k not in ['secondary','tertiary','living_street','residential','unclassified']:continue
  for t in np.arange(6,line.length-1,14):
   pt=line.interpolate(t);x,z=pt.x,pt.y;a1=line.interpolate(t+1);angle=math.atan2(a1.x-x,z-a1.y)
   dx=X-x;dz=Z-z;dist=np.hypot(dx,dz)
   keep=(dist<57)&(dist>4)&(fac[:,5]==town)&((dx*NX+dz*NZ)<-.26*dist)
   if keep.sum()<8:continue
   for ang in [angle-.57,angle+.57,angle+math.pi-.57,angle+math.pi+.57]:
    mask=keep&((dx*math.sin(ang)-dz*math.cos(ang))>.79*dist)
    score=np.sum(((2+np.clip(-(dx*NX+dz*NZ)/(dist+.01),0,1))*np.where(F==1,1,.63)/np.maximum(10,dist))[mask])
    best.append((round(float(score),2),name,round(x,2),round(z,2),round(ang,4),[S[j][0] for j in fac[mask,6][:3]]))
 print(town,sorted(best,reverse=True)[:5])

