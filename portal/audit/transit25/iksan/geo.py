from read import *
import numpy as np,math,collections
data=json.load(open('roads.json'))
L0,A0,Mx,Mz=data['base']
def readstops():
 return {id:[(lon-L0)*Mx,(A0-lat)*Mz]for id,(lat,lon) in source['anchors'].items()}
def fit(row,v):
 a=[(x,y,*v[id])for id,s,x,y in row if id in v]
 if len(a)<2:return None
 t=np.array(a).T
 for j in range(3):
  u=t-t.mean(axis=1)[:,None];r=np.sum(u[:2]**2)
  if r<6:return
  k=np.sum(u[:2]*u[2:])/r
  if k<1:return
  off=(t[2:]-t[:2]*k).mean(axis=1)
  err=np.hypot(*(u[2:]-k*u[:2]))
  if err.max()<k*1.4+2:break
  t=np.delete(t,err.argmax(),axis=1)
 return float(k),tuple(map(float,off)),float(err.max()),len(err),float(r**.5)
def load():
 v=readstops();l=allrows()
 plans={};anchors=collections.defaultdict(list);sources=[]
 for n,rid,en in city():
  if n not in l:continue
  row=l[n];line=source['shape'][n]
  if not line:continue
  plans[n]=(rid,row,line)
 for q in range(2):
  for n,(rid,row,line) in plans.items():
   u=fit(row,v)
   if not u:continue
   k,(ox,oz),err,nc,range1=u
   if range1<55 or nc<3:continue
   for id,name,x,z in row:
    if id in v:continue
    anchors[id].append((k,x*k+ox,z*k+oz,n))
  for id,candidates in anchors.items():
   if id not in v:v[id]=min(candidates)[1:3]
 m={}
 for n,(rid,row,line) in plans.items():
  u=fit(row,v)
  if u:
   k,(ox,oz),err,nc,range1=u
   rz=[(i+1,id,name,*v.get(id,(x*k+ox,z*k+oz))) for i,(id,name,x,z) in enumerate(row)]
   shape=[[(x*k+ox,z*k+oz) for x,z in seg] for seg in line]
   m[n]=(rid,rz,shape,u)
 return m,l,v
