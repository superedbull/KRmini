from audit5 import *
import struct
from shapely.geometry import box
from pathlib import Path
import json
w=Path('../../stac5')
d=load('../../proto5.json')
B=d['buildings'];P=[poly(b) for b in B]
offsets=np.fromfile(w/'South_Korea.shx',dtype='>i4',offset=100).reshape(-1,2)[:,0].astype('int64')*2+8
raw=np.memmap(w/'South_Korea.shp','u1',mode='r')
def val(k):return np.ascontiguousarray(raw[(offsets+4+k*8)[:,None]+np.arange(8)]).view('<f8').ravel()
ids=np.where((val(0)<127.013)&(val(2)>126.9585)&(val(1)<35.9815)&(val(3)>35.9425))[0]
print('SK height candidates',len(ids))
hh=[];sh=[]
with (w/'South_Korea.dbf').open('rb') as f:
 for i in ids:
  f.seek(97+43*i+19);h=float(f.read(24))
  s=offsets[i];typ,parts,n=struct.unpack_from('<i32xii',raw,s)
  if typ!=5 or parts!=1 or n<4:continue
  pts=np.frombuffer(raw,dtype='<f8',offset=s+44+4*parts,count=2*n).reshape(-1,2)
  p=Polygon((pts-[D['lon'],D['lat']])*[D['dx'],-D['dy']]).buffer(0)
  if p.area<30 or h<2.2 or h>155:continue
  hh.append(h);sh.append(p)
idx=sp.STRtree(sh)
from collections import defaultdict
overlap={};samples=defaultdict(list)
def typ(b):return 'large' if b[0]=='industrial' or b[10]*b[11]>550 else 'small' if b[10]*b[11]<130 else 'other'
for i,(b,p) in enumerate(zip(B,P)):
 if p.area<35 or b[0]=='apartments' or b[6]==9:continue
 r=idx.query(p,predicate='intersects')
 if not len(r):continue
 def score(j):return p.intersection(sh[j]).area/max(p.area,sh[j].area)
 j=max(r,key=score)
 if score(j)<.61:continue
 h=hh[j];overlap[i]=h
 if b[6] in (6,7,8) and b[4]>3 and b[4]<50:
  samples[typ(b)].append([h,b[4]])
print('matched',len(overlap))
bias={}
for k,v in samples.items():
 v=np.array(v);bias[k]=np.median(v[:,1]/v[:,0])
 print(k,len(v),bias[k],np.median(abs(v[:,0]*bias[k]-v[:,1])))
updated=0
for i,h in overlap.items():
 b=B[i]
 if b[6] not in (0,2,10,11) or b[1] and b[6]==10 or b[0]=='apartments':continue
 est=h*bias[typ(b)]
 if not 3.1<est<39 or abs(est-b[4])>14:continue
 scale=4.8 if b[0]=='industrial' else 3.65 if b[0]=='retail' else 3.17
 newh=max(.65*est+.35*b[4],3.0*max(1,b[7]))
 if abs(b[4]-newh)<.45:continue
 b[4:7]=[round(float(newh),2),max(b[7],1,round(float(newh)/scale)),12]
 updated+=1
print('adjusted',updated)
for j,(k,n,a,l,o,v) in enumerate(d['roads']):
 if j in [0,594]:print(j,k,n,l,o,len(a),a[:4],a[-4:])
 if LineString(np.array(a).reshape(-1,2)).intersects(P[next(i for i,b in enumerate(B) if '어양2차 제일오투그란데 에버' in b[1])]):print('overlap road',j,k,n,a[:10])
Path('data/district.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),'utf8')
