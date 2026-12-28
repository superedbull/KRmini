"""Rebuild and check the local Yucheon mesh against the 1:5000 DXF archive.
Run /usr/bin/python3 -B terrain/tools/yucheon23.py path/to/iksan.zip.
Requires GDAL, pyproj, NumPy, SciPy and Node. Only the local trusted
Iksan bundle is executed. No map or inputs are overwritten.
"""
import json, math, sys, subprocess, tempfile
from pathlib import Path
import numpy as np
from osgeo import ogr, gdal
from pyproj import Transformer
from scipy.spatial import Delaunay, cKDTree
from scipy.spatial.distance import cdist
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import LinearNDInterpolator
from scipy.sparse import csr_matrix, diags
from scipy.sparse.linalg import spsolve

root=Path(__file__).resolve().parents[2]
archive=Path(sys.argv[1]).resolve()
tmp=tempfile.TemporaryDirectory()
w=Path(tmp.name)
engine=(root/'dist/maps/iksan.js').read_text()
i=engine.rindex('})();')
probe="""
{
 const water=[]
 for(let j=3785;j<=3964;j++)for(let i=-1053;i<=-874;i++)
  if(submerged(i,j))water.push([i,j])
 fs.writeFileSync("water.json",JSON.stringify(water))
 fs.writeFileSync("Y.bin",relief.Y)
 fs.writeFileSync("sp.bin",relief.split)
}
"""
engine=(engine[:i]+probe+engine[i:]).replace('return {sun22,height,draw','return {Y,split,sun22,height,draw')
(w/'map.js').write_text(engine)
subprocess.run(['node',Path(__file__).with_name('axes.cjs').resolve(),'map.js'],check=True,cwd=w)
gdal.UseExceptions()
gdal.SetConfigOption('DXF_INLINE_BLOCKS','FALSE')
transform=Transformer.from_crs(5186,4326,always_xy=True)
A=['29-2E6','30-24D','29-2E4','30-24C','29-2E5','30-18E2']
B=['29-2EB','30-252','29-2E9','30-250','29-2E8','30-251','29-2EA','30-24F']

dataset={}
for tile in ['29','30']:
 ds=ogr.Open(f'/vsizip/{archive}/356040{tile}.dxf')
 for f in ds.GetLayerByName('entities'):
  name=tile+'-'+f['EntityHandle']
  if name not in A+B+['29-3F0','30-33A','30-262E']:continue
  if name in A+B:assert f['Layer']=='A0013118'
  obj=f.GetGeometryRef()
  if name=='30-262E':assert abs(obj.GetZ(0)-14.41)<.001
  p=np.array(obj.GetPoints())
  x0,y0=transform.transform(p[:,0],p[:,1])
  dataset[name]=np.c_[(x0-126.98575)*90206.89173438167,(35.962-y0)*110958.27313606197].tolist()
def chain(hs,k):
 o=[]
 for j,h in enumerate(hs):
  p=dataset[h]
  if j==0: p=p[:k+1]
  if o: assert math.dist(o[-1],p[-1])<.001
  for a in p[::-1]:
   if o and math.dist(o[-1],a)<.0005:continue
   o.append(a)
 return [[round(a,3),round(b,3)]for a,b in o]
a,b=chain(A,26),chain(B,25)
print(len(a),len(b),a[0],b[0],a[-1],b[-1],math.dist(a[0],b[0]),math.dist(a[-1],b[-1]))
def mid(a,b):return [round((i+j)/2,3)for i,j in zip(a,b)]
q={'A':a,'B':b,'north':mid(a[0],b[0]),'south':mid(a[-1],b[-1]),'handlesA':A,'handlesB':B}
# Match the two oppositely curving edges in order, then simplify the medial trace.
A,B=[np.array(q[k])for k in 'AB']
def path(P):
 a=np.r_[0,np.linalg.norm(P[1:]-P[:-1],axis=1).cumsum()]
 return np.array([np.interp(np.linspace(0,a[-1],round(a[-1]*1.4)),a,t)for t in P.T]).T
a,b=map(path,[A,B])
d=cdist(a,b);m,n=d.shape;C=np.full((m+1,n+1),np.inf);C[0,0]=0
for i,j in zip(*np.nonzero(d<7)):
 C[i+1,j+1]=min(C[i,j],C[i,j+1],C[i+1,j])+d[i,j]**2
i,j=m,n
print(m,n,C[i,j])
li=[]
while i and j:
 li.append((a[i-1]+b[j-1])*.5)
 i,j=min([(i-1,j-1),(i,j-1),(i-1,j)],key=lambda p:C[p])
l=ogr.Geometry(ogr.wkbLineString)
for x,z in li[::-1]:l.AddPoint_2D(x,z)
l=l.Simplify(.16)
R=ogr.Geometry(ogr.wkbLinearRing)
for x,z in [*A,*B[::-1],A[0]]:R.AddPoint_2D(x,z)
p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(R)
print(l.Length(),l.GetPointCount(),p.Area(),l.IsSimple(),l.Difference(p).Length(),l.Buffer(.62).Difference(p).Area())
assert p.IsValid() and l.IsSimple() and l.Difference(p).Length()<.0001
y=np.asarray(l.GetPoints())
q['axis']=y.round(3).ravel().tolist()
q['ends']=[-976,3780,-918,3915,-933,3946]
assert q==json.loads((root/'detail/yucheon23.json').read_text())
# Recover the unrefined height inside each adaptive leaf of six original ground tiles.
a,b=[np.array(q[k])for k in 'AB']
c=np.array(q['axis']).reshape(-1,2)
x,z=[np.array(json.load(open(w/'axis.json'))[k])for k in ['X','Z']]
n=len(x)
Y=np.fromfile(w/'Y.bin',dtype='float32')
split=np.fromfile(w/'sp.bin',dtype='uint8')
raw=[]
def emit(a,b,c,h):
 p=(a+b)//2
 if h and split[p]:
  emit(a,c,p,h-1);emit(b,c,p,h-1)
 else:raw.append([a,b,c])
for i in (968,976):
 for j in (1200,1208,1216):
  k=j*n+i;emit(k,k+8+8*n,k+8,6);emit(k,k+8+8*n,k+8*n,6)
raw=np.array(raw)
ks,orig=np.unique(raw,return_inverse=True)
orig=orig.reshape(-1,3)
P=np.c_[x[ks%n],z[ks//n]]
h0=Y[ks].astype(float)
def sample(p,step):
 s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
 S=np.linspace(0,s[-1],int(s[-1]/step)+1)
 return np.c_[np.interp(S,s,p[:,0]),np.interp(S,s,p[:,1])],S
C,L=sample(c,.1)
def base(v):
 out=np.full(len(v),np.nan)
 for ia,ib,ic in orig:
  p=P[ia];d=P[ib]-p;e=P[ic]-p;r=v-p
  det=d[0]*e[1]-d[1]*e[0]
  a=(e[1]*r[:,0]-e[0]*r[:,1])/det;b=(d[0]*r[:,1]-d[1]*r[:,0])/det
  f=(a>=-1e-7)&(b>=-1e-7)&(a+b<=1+1e-7)
  out[f]=h0[ia]+a[f]*(h0[ib]-h0[ia])+b[f]*(h0[ic]-h0[ia])
 out[np.isnan(out)]=6.77
 return out
V=base(C)
J=gaussian_filter1d(V,52)
at=np.argmin(np.linalg.norm(C-[-963.07754,3874.4932],axis=1))
print('summit station',L[at],C[at])
J=np.maximum(J,14.41-.102*(np.sqrt((L-L[at])**2+2.7**2)-2.7))

for k in range(4):
 for vec in (J,J[::-1]):
  for i in range(1,len(vec)):vec[i]=min(vec[i],vec[i-1]+.0107)
 J=gaussian_filter1d(J,8)
J=np.maximum(J,6.77)
ca=cKDTree(C)
# Mesh vertices on both surveyed sides and one row along the centre.
uv=[]
def railband(side):
 cc=C[::8]
 d=np.gradient(cc,axis=0)
 d=gaussian_filter1d(d,1.2,axis=0)
 d/=np.linalg.norm(d,axis=1)[:,None]
 return cc+side*np.c_[-d[:,1],d[:,0]]
for a1 in (railband(1.18),railband(-1.18),c):
 v,s=sample(a1,.86)
 uv.extend(v[(v[:,0]<-930)&(v[:,1]>3822)&(v[:,1]<3903)])
uv=np.array(uv)
# summit and selected original terrain vertices
summit=np.array([[-963.07754,3874.4932]])
edge=(P[:,0]==x[968])|(P[:,0]==x[984])|(P[:,1]==z[1200])|(P[:,1]==z[1224])
keep=(ca.query(P)[0]>2.45)|edge|(P[:,1]<3820)|(P[:,0]>-928)
keep&=cKDTree(summit).query(P)[0]>.8
uv=np.vstack((uv,summit))
R=np.vstack((P[keep],uv))
h=np.r_[h0[keep],J[ca.query(uv)[1]]]
h[-1]=J[at]
T=Delaunay(R)
# Pick up exactly adjacent old regions until the two meshes have an
# identical triangulated boundary. Retain any remote faces unchanged.
ids=np.r_[np.where(keep)[0],np.arange(len(uv))+len(P)]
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
take=nearby(orig,ids[T.simplices])
tri=T.simplices[take]
def boundary(faces):
 out=set()
 for t in faces:
  for e in edges(t):out.symmetric_difference_update([e])
 return out
bd=boundary(ids[tri])
def contains(v):
 px,pz=v.T
 inside=np.zeros(len(px),bool)
 for i,j in bd:
  X,Z=P[i];u,t=P[j]
  if Z==t:continue
  inside^=((Z>pz)!=(t>pz))&(px<X+(u-X)*(pz-Z)/(t-Z))
 return inside
old=contains(P[orig].mean(axis=1))
assert boundary(orig[old])==bd
print('mesh',len(P),len(R),len(orig[old]),len(tri),'endpoints',len(bd))
print('height',V.min(),V.max(),J.min(),J.max(),np.max(abs(V-J)))
A,B,D=R[tri].transpose((1,0,2))
def slopes(h):
 M=np.stack((B-A,D-A),axis=1)
 y=h[tri[:,1:]]-h[tri[:,0,None]]
 G=np.linalg.solve(M,y[:,:,None])[:,:,0]
 return np.linalg.norm(G,axis=1)
# Smooth excessive lateral differences at the winding ends. Clamp the change
# at each step and keep original boundary vertices and the summit fixed.
U=R[tri].mean(axis=1)
distance,station=ca.query(U)
d=gaussian_filter1d(np.gradient(C,axis=0),4,axis=0)[station]
d/=np.linalg.norm(d,axis=1)[:,None]
M=np.stack((B-A,D-A),axis=1)
G=np.linalg.inv(M)@np.array([[-1,1,0],[-1,0,1]])
def linear(xy):
 val=np.einsum('ni,nij->nj',xy,G)
 return csr_matrix((val.ravel(),(np.repeat(np.arange(len(tri)),3),tri.ravel())),shape=(len(tri),len(R)))
long=linear(d);lat=linear(np.c_[-d[:,1],d[:,0]])
weight=np.where(ids<len(P),1e6,1.0)
weight[-1]=1e5
origH=h.copy()
for _ in range(14):
 grad=slopes(h)
 alpha=np.where(distance<=1.02,8.,0.)
 beta=4*np.clip(grad-.94,0,2)
 T0=diags(weight)+lat.T@diags(alpha+beta)@lat+long.T@diags(beta)@long
 h=.5*h+.5*spsolve(T0,origH*weight)
h[ids<len(P)]=origH[ids<len(P)]
sl=slopes(h)
print('max slope',np.percentile(sl,[90,95,99,100]),R[tri[sl.argmax()]],h[tri[sl.argmax()]])
fn=LinearNDInterpolator(T,h)
src=[(0,i,0,points,0,0) for i,points in dataset.items()]
cont=np.array([v for _,i,_,vals,_,_ in src if i in ('30-33A','29-3F0')for v in vals])
print('contours',np.nanmin(fn(cont)),np.nanmax(fn(cont)),np.nanmean(abs(fn(cont)-10)))
ch=np.array([[-969.724,3843.779],[-943.443,3880.578],[-958.795,3895.232],[-969.724,3891.104],[-981.201,3864.243],[-978.477,3857.584]])
print('refs',fn(ch))
v=np.gradient(C,axis=0);l=np.linalg.norm(v,axis=1)
norm=.93*np.c_[-v[:,1],v[:,0]]/l[:,None]
def calc(q):
 return np.where(contains(q),fn(q),base(q))
cross=abs(calc(C+norm)-calc(C-norm))/1.86
lim=abs(calc(C)[50:]-calc(C)[:-50])/5
for d in (cross,lim):
 print('grade',np.nanpercentile(d,[50,90,95,99,100]),C[np.nanargmax(d)])
pool=np.array(json.loads((w/'water.json').read_text()))
assert len(pool)==7688 and not np.any(contains(pool))
assert abs(h[-1]-14.41)<.06 and np.max(abs(fn(cont)-10))<.8
print('water',sum(contains(pool)),np.max(abs(calc(pool)-base(pool))))
print('area',R[tri].min(axis=(0,1)),R[tri].max(axis=(0,1)))
print('range',h.min(),h.max())
# Per tile original faces are identified by the triple of their grid vertices.
used,idx=np.unique(tri,return_inverse=True)
nodes=[int(ks[ids[k]]) if ids[k]<len(P) else [int(round((R[k,0]+1000)*1000)),int(round((R[k,1]-3800)*1000)),int(round(h[k]*1000))] for k in used]
data={'nodes':nodes,'indices':idx.ravel().tolist(),'skip':raw[old].tolist()}
assert data==json.loads((root/'detail/yucheon_mesh23.json').read_text())
print('PASS Yucheon R3373 edges, survey fit, preserved wetland and packed faces')
