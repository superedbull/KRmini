from pathlib import Path
import struct,zipfile,json,math,pickle
import shapely as S
import numpy as np
from rasterio.warp import transform,transform_bounds
from shapely.geometry import Polygon,Point,box
from collections import Counter
root=Path('../../buildings52')
z=zipfile.ZipFile(root/'AL_D010_52_20261209.zip')
base='AL_D010_52_20261209.'
assert '"EPSG","5186"' in z.read(base+'prj').decode()
d=json.loads(Path('../../district.json').read_text(encoding='utf8'))
x1,y1,x2,y2=transform_bounds(4326,5186,126.9585,35.9425,127.013,35.9815)
shp=z.read(base+'shp');idx=z.read(base+'shx')
n=(len(idx)-100)//8
aa=np.frombuffer(idx,dtype='>i4',offset=100).reshape(-1,2).astype(int)
starts=aa[:,0]*2+8
selected={}
for i,pos in enumerate(starts):
 if aa[i,1]<22:continue
 a,b,c,e=struct.unpack_from('<dddd',shp,pos+4)
 if a>x2 or b>y2 or c<x1 or e<y1:continue
 k,parts,m=struct.unpack_from('<i32xii',shp,pos)
 if k!=5:continue
 offsets=list(struct.unpack_from('<%di'%parts,shp,pos+44))+[m]
 pts=np.frombuffer(shp,dtype='<f8',count=2*m,offset=pos+44+parts*4).reshape(-1,2)
 selected[i]=(offsets,pts)
print('selected',len(selected),'of',n)
xy=np.concatenate([v[1] for v in selected.values()])
lng,lat=transform(5186,4326,xy[:,0],xy[:,1])
local=np.round(np.column_stack(((np.array(lng)-d['lon'])*d['dx'],(d['lat']-np.array(lat))*d['dy'])),2)
g={};at=0
for i,(off,pts) in selected.items():
 geo=None
 for start,end in zip(off,off[1:]):
  if end-start<4:continue
  p=Polygon(local[at+start:at+end])
  if not p.is_valid:p=S.make_valid(p)
  geo=p if geo is None else geo.symmetric_difference(p)
 at+=len(pts)
 if geo is not None:g[i]=geo
data=[]
with z.open(base+'dbf') as f:
 h=f.read(32);num,hl,l=struct.unpack_from('<IHH',h,4)
 assert num==n
 fields=f.read(hl-32)
 sizes=list(fields[16::32]);start=np.cumsum([1]+sizes)
 assert start[-1]==l
 for v in range(0,n,4096):
  block=f.read(l*min(n-v,4096))
  for i in range(v,min(n,v+4096)):
   if i not in g:continue
   p=(i-v)*l
   if block[p]==42:continue
   a=[block[p+x:p+y].split(b'\0')[0].strip().decode('cp949','replace') for x,y in zip(start,start[1:])]
   data.append((g[i],a))
print('counts',len(data),Counter(i[9] for _,i in data).most_common(16),Counter(i[4] for _,i in data).most_common(9))
print('numeric',[(i,np.percentile([float(a[i].strip("*") or 0) for _,a in data],[25,50,80,95,99,100])) for i in [15,16,17,18,26]])
(root/'city.pkl').write_bytes(pickle.dumps(data))
