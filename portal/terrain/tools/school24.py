"""Verify or rebuild the playing-field facets embedded by detail/school24.py.

Run /usr/bin/python3 -B terrain/tools/school24.py [trusted/dist/maps/iksan.js]
with Node, NumPy, SciPy and GDAL. The default compares with the committed
mesh and test plans. --out DIR writes replacement files to a new directory.
The grid is sampled at 1x after the railway profile and before field rendering.
Local height overlays do not modify the underlying Y array or split flags.
"""
from pathlib import Path
import argparse, json, math, subprocess, tempfile
import numpy as np
from osgeo import ogr, gdal
from scipy.spatial import Delaunay
from scipy.spatial.distance import cdist

root=Path(__file__).resolve().parents[2]
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('bundle',nargs='?',default=root/'dist/maps/iksan.js',type=Path)
args.add_argument('--out',type=Path)
args=args.parse_args()
tmp=tempfile.TemporaryDirectory()
folder=Path(tmp.name)
engine=args.bundle.read_text()
assert engine.count('return {sun22,height,draw')==1
engine=engine.replace('return {sun22,height,draw','return {Y,split,sun22,height,draw')
i=engine.rindex('})();')
probe="""
{
 assert.equal(reliefFactor22,1)
 assert.equal(campusViews.length,35)
 const sites=campusViews.map(({name,field,outline,ids})=>({name,field,outline,ids}))
 const road=paintedRoads52.filter(r=>!r.trail).map(r=>[r.id,r.name,r.w,r.a,r.k])
 const buildings=D.buildings.flatMap(([k,name,x,z,y,n,,,p,,,,,m,lot],i)=>retiredParts.has(i)||roadReviewHolds.has(i)?[]:[[i,k,name,x,z,y,n,p.slice(0,2*m),lot]])
 fs.writeFileSync('campus.json',JSON.stringify({sites,road,buildings,X:[...relief.X],Z:[...relief.Z]}))
 fs.writeFileSync('y.bin',relief.Y)
 fs.writeFileSync('split.bin',relief.split)
}
"""
(folder/'map.js').write_text(engine[:i]+probe+engine[i:])
axes=Path(__file__).with_name('axes.cjs').read_text()
assert axes.count("search:''")==1
(folder/'axes.cjs').write_text(axes.replace("search:''","search:'?relief=1'"))
subprocess.run(['node','axes.cjs','map.js'],check=True,cwd=folder)
gdal.UseExceptions()
data=json.load((folder/'campus.json').open())
sites=data['sites']; bs={q[0]:q[1:] for q in data['buildings']}
x,z=[np.array(data[k])for k in 'XZ'];n=len(x);m=len(z)
Y=np.fromfile(folder/'y.bin',dtype=np.float32)
S=np.fromfile(folder/'split.bin',dtype=np.uint8)
def line(p,ring=False):
 r=ogr.Geometry(ogr.wkbLinearRing if ring else ogr.wkbLineString)
 for a,b in np.array(p).reshape(-1,2):
  r.AddPoint_2D(float(a),float(b))
 if not ring:return r
 r.CloseRings()
 q=ogr.Geometry(ogr.wkbPolygon);q.AddGeometry(r)
 return q if q.IsValid()else q.MakeValid()
def poly(p):return line(p,True)
def rect(x,z,w,h,a,*_,edge=1.10):
 c=math.cos(a);s=math.sin(a)
 return [(x+i*c-j*s,z+i*s+j*c) for i,j in [(-w*.5-edge,-h*.5-edge),(w*.5+edge,-h*.5-edge),(w*.5+edge,h*.5+edge),(-w*.5-edge,h*.5+edge)]]
def ring(p):return np.asarray(p.GetGeometryRef(0).GetPoints())[:,:2]
fields=[poly(rect(*u['field']))for u in sites]
other=[('이리영등초등학교',[-1232,990.7,-1175,990.7,-1169,995,-1168,1025,-1172,1027,-1238,1028,-1240.3,1017,-1239,1000,-1235,993]),('수도산체육공원',rect(-855,3070,78,110,0,edge=0)),('축구장',rect(98.04,1444.63,76,114,-.0598,edge=0))]
for name,p in other:
 sites.append({'name':name,'ids':[]})
 fields.append(poly(p))

def overlap_area(p,q):
 t=p.Intersection(q)
 return t.Area() if t.GetDimension()==2 else 0

# Old and new triangulations share a boundary. Flood outward from the
# inserted vertices until every frontier edge also exists in the old grid.
roads=[(i,w,line(a))for i,r,w,a,k in data['road'] if len(a)>=4]
def edges(t):
 a,b,c=map(int,t)
 return [tuple(sorted(q))for q in [(a,b),(b,c),(c,a)]]
def nearby(olds,news):
 shared=set(e for tri in olds for e in edges(tri))
 conn={}
 for k,tri in enumerate(news):
  for pair in edges(tri):conn.setdefault(pair,[]).append(k)
 used=set();stack=[k for k,t in enumerate(news)if max(t)>=len(P)]
 while stack:
  k=stack.pop()
  if k in used:continue
  used.add(k)
  for e in edges(news[k]):
   if e not in shared:stack.extend(conn[e])
 return sorted(used)
def boundary(faces):
 out=set()
 for t in faces:
  for e in edges(t):out.symmetric_difference_update([e])
 return out
def contains(v):
 px,pz=v.T
 inside=np.zeros(len(px),bool)
 for i,j in bd:
  X,Z=P[i];u,t=P[j]
  if Z==t:continue
  inside^=((Z>pz)!=(t>pz))&(px<X+(u-X)*(pz-Z)/(t-Z))
 return inside
def emit(a,b,c,h):
 p=(a+b)//2
 if h and S[p]:
  emit(a,c,p,h-1);emit(b,c,p,h-1)
 else:raw.append([a,b,c])
def at(p):
 q=ogr.Geometry(ogr.wkbPoint);q.AddPoint_2D(*map(float,p));return q
def mline(r,ds):
 a=np.asarray(r);out=[]
 for p,q in zip(a,np.roll(a,-1,axis=0)):
  n=int(np.ceil(np.linalg.norm(q-p)/ds))
  out.extend(np.linspace(p,q,n,endpoint=False))
 return np.array(out)
def sample(v):
 out=np.full(len(v),np.nan)
 for ia,ib,ic in orig:
  p=P[ia];d=P[ib]-p;e=P[ic]-p;r=v-p
  det=d[0]*e[1]-d[1]*e[0]
  a=(e[1]*r[:,0]-e[0]*r[:,1])/det;b=(d[0]*r[:,1]-d[1]*r[:,0])/det
  f=(a>=-1e-7)&(b>=-1e-7)&(a+b<=1+1e-7)
  out[f]=h0[ia]+a[f]*(h0[ib]-h0[ia])+b[f]*(h0[ic]-h0[ia])
 return out
def upgrade(q,i):
 f=q
 if i==35:
  return poly([ -1242.3,979.8,-1174,979.8,-1166.7,994,-1166.7,1026.5,-1172,1028.3,-1239,1029.5,-1242.3,1018])
 if i>=36:return f
 shape=ring(q)[:-1]
 if i==22:shape=ring(poly(rect(*sites[i]['field'],edge=.69)))[:-1]
 s=sites[i];main=bs[s['ids'][0]][2:4]
 # Broaden the front edge toward the teaching wing where space is available.
 u=np.roll(shape,-1,axis=0)-shape
 d=np.c_[u[:,1],-u[:,0]]/np.linalg.norm(u,axis=1)[:,None]
 j=np.argmax(d@(np.array(main)-shape.mean(axis=0)))
 end=poly(s['outline']).Buffer(.3)
 for step in [6,5,4,3,2,1]:
  candidate=shape.copy()
  candidate[[j,(j+1)%4]]+=d[j]*step
  h=poly(candidate)
  if h.Difference(end).Area()-f.Difference(end).Area()>.2 or candidate[:,0].max()>=2458.13:continue
  if any(h.Distance(g)<min(w*.5+4,q.Distance(g))-.001 for k,w,g in close):continue
  if any(h.Distance(b)<min(1.5,q.Distance(b))-.001 for b in nearB):continue
  return h
 return poly(shape)
out=[];err=0;overlap=set();meta=[]
for i,base in enumerate(fields):
 s=sites[i]
 cx=base.Centroid().GetX();cz=base.Centroid().GetY()
 close=[(k,w,g)for k,w,g in roads if base.Distance(g)<w*.5+24]
 nearB=[poly(b[6])for k,b in bs.items() if abs(b[2]-cx)<125 and abs(b[3]-cz)<125 and len(b[6])>=6]
 q=upgrade(base,i)
 coords=ring(q)[:-1]
 x1,x2,z1,z2=q.GetEnvelope()
 a,b,c,d=int(np.searchsorted(x,x1-60)//8)*8,min(n-1,int(np.searchsorted(x,x2+60)//8+1)*8),int(np.searchsorted(z,z1-60)//8)*8,int(np.searchsorted(z,z2+60)//8+1)*8
 raw=[]
 for ix in range(a,b,8):
  for iz in range(c,d,8):
   k=iz*n+ix;emit(k,k+8+8*n,k+8,6);emit(k,k+8+8*n,k+8*n,6)
 raw=np.array(raw);ks,orig=np.unique(raw.flatten(),return_inverse=True);orig=orig.reshape(-1,3)
 P=np.c_[x[ks%n],z[ks//n]]
 h0=Y[ks].astype(float)
 edge=(P[:,0]==x[a])|(P[:,0]==x[b])|(P[:,1]==z[c])|(P[:,1]==z[d])
 uv=mline(coords,5.35)
 outer=mline(ring(q.Buffer(3.8,2))[:-1],7.2)
 outer=outer[(outer[:,0]<x[-1]-.9)]
 dist=np.array([q.Distance(at(p)) for p in P])
 keep=(dist>2.75)|edge
 outer=outer[cdist(outer,P[keep]).min(axis=1)>2.2]
 flat=len(uv);uv=np.vstack((uv,outer))
 R=np.vstack((P[keep],uv));size=keep.sum()
 T=Delaunay(R)
 ids=np.r_[np.where(keep)[0],np.arange(len(uv))+len(P)]
 take=nearby(orig,ids[T.simplices])
 tri=T.simplices[take]
 bd=boundary(ids[tri])
 old=contains(P[orig].mean(axis=1))
 assert boundary(orig[old])==bd,(i,'seam')
 assert not overlap & set(map(tuple,raw[old])),(i,'overlap')
 overlap.update(map(tuple,raw[old]))
 used,idx=np.unique(tri,return_inverse=True)
 h=sample(uv)
 y0=np.median(h[:flat])
 if i in (11,23):
  nearest=np.array([min(o.Distance(at(v))-w*.5 for k,w,o in close)for v in uv[:flat]])
  y0=np.median(h[:flat][nearest<=nearest.min()+.5])
 # Outer contact heights at surfaces that are not part of the field.
 nodes=[]
 for k in used:
  if ids[k]<len(P):nodes.append(int(ks[ids[k]]));continue
  H=y0
  if k-size>=flat:
   p=at(R[k]);t=min([g.Distance(p)-w*.5 for _,w,g in close]+[6.]+[b.Distance(p)for b in nearB])
   alpha=np.clip(t/4,0,1)*.44
   H=h[k-size]*(1-alpha)+alpha*y0
  nodes.append([*R[k].round(4),round(float(H),4)])
 origKeys=raw[old].tolist()
 allH=np.array([Y[k]if isinstance(k,int)else k[2]for k in nodes])
 points=R[used]
 f=idx.reshape(-1,3)
 M=points[f[:,1:]]-points[f[:,0,None]];D=allH[f[:,1:]]-allH[f[:,0,None]]
 g=np.linalg.norm(np.linalg.solve(M,D[:,:,None])[:,:,0],axis=1)
 inside=np.array([overlap_area(q,poly(t)) if q.Intersects(poly(t)) else 0 for t in points[f]])
 bad=inside[g>.0001].sum()
 assert bad<.0001,(s['name'],bad)
 print(i,s['name'],round(q.Area()-base.Area(),2),len(origKeys),len(f),round(y0,2),round(float(np.ptp(h[:flat])),2),'bad area',round(bad,4),'slope',round(g.max(),2),'pts',len(nodes),flush=True)
 meta.append([s['name'],coords.round(4).ravel().tolist(),round(float(y0),4),round(float(np.ptp(h[:flat])),3),round(q.Area()-base.Area(),1)])
 out.append([nodes,idx.ravel().tolist(),origKeys])
 err+=len(f)-len(origKeys)
print('added',err)

mesh=json.dumps(out,separators=(',',':'))+'\n'
plans='const plans='+json.dumps([q[:3] for q in meta],ensure_ascii=False,separators=(',',':'))
test=(root/'tests/school24.cjs').read_text()
old=next(line for line in test.splitlines() if line.startswith('const plans='))
if args.out:
 args.out.mkdir(parents=True,exist_ok=False)
 (args.out/'school24.json').write_text(mesh)
 (args.out/'school24.cjs').write_text(test.replace(old,plans))
else:
 assert (root/'detail/school24.json').read_text()==mesh,'Rebuild detail/school24.json'
 assert old==plans,'Refresh tests/school24.cjs'
 print('PASS playing fields',len(out))
