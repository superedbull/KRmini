from geo import *
from math import hypot,dist
from scipy.spatial import cKDTree
from heapq import heappush,heappop
from functools import lru_cache
def inside(x,z):
 return -5810<=x<=2458 and -2163<=z<=5440 and (x>=-2458 or z>=-1420) and (z<=2163 or x<=-530) or 2458<x<3160 and -613<z< -101
def sample(p,q,d):
 n=math.ceil(dist(p,q)/d)
 return [(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n) for j in range(n)]
roads={r['id']:r for r in data['roads'] if r['k'] not in ('path','footway','pedestrian','steps','cycleway','track') and r['w']>=3.3}
edges=[];pts=[];edgeids=[];graph=collections.defaultdict(list);cuts=collections.defaultdict(list)
for id,r in roads.items():
 a=r['a'];w=r['w']
 line=list(zip(a[::2],a[1::2]))
 for p,q in zip(line,line[1:]):
  if dist(p,q)<.05:continue
  u=sample(p,q,15)+[q]
  pts+=u;edgeids+=[len(edges)]*len(u)
  edges.append((p,q,id))
tree=cKDTree(pts)
def station(x,z):
 best=48;pick=None
 for i in set(edgeids[l] for l in tree.query_ball_point((x,z),60)):
  p,q,id=edges[i];r=roads[id];a,b=q[0]-p[0],q[1]-p[1];d=a*a+b*b
  t=max(0,min(1,((x-p[0])*a+(z-p[1])*b)/d))
  h=p if t<.00001 else q if t>.99999 else (round(p[0]+a*t,3),round(p[1]+b*t,3))
  gap=dist(h,(x,z));penalty=(0 if r['w']>=9 else 4 if r['w']>6 else 12)+(33 if r['k']=='service' else 7 if r['k']in ('residential','living_street') else 0)
  val=gap+penalty
  if val<best:
   best=val;pick=(h,i)
 return pick
def build(v):
 places={}
 for id,(x,z) in v.items():
  if not inside(x,z):continue
  p=station(x,z)
  if not p:continue
  h,i=p;cuts[i].append(h);places[id]=h
 for i,(p,q,id) in enumerate(edges):
  r=roads[id];path=sorted({p,q,*cuts[i]},key=lambda t:dist(t,p))
  penalty=1.0 if r['w']>=8 else 1.26 if r['w']>=6 else 1.98
  if r['k']in ('service','residential','living_street'):penalty*=1.7
  for h,k in zip(path,path[1:]):
   weight=dist(h,k)*penalty
   graph[h].append((k,id,weight))
   if not r['one']:graph[k].append((h,id,weight))
 return places
def path(s,t,costs,threshold):
 pq=[(0,s)];best={s:0};prev={}
 while pq:
  d,a=heappop(pq)
  if a==t:
   rev=[]
   while a!=s:
    b,id=prev[a];rev.append((b,a,id));a=b
   return rev[::-1]
  if d>best[a] or d>threshold:continue
  for b,id,w in graph[a]:
   q=costs.get(b,110);new=d+w*(1+min(18,(q/22)**2))
   if new<best.get(b,1e10) and q<104:
    prev[b]=(a,id);best[b]=new;heappush(pq,(new,b))
 return []
def simple_route(s,t,d):
 if not d:return None
 p=path(s,t,flat,d*4+200)
 if not p or sum(dist(k,l)for k,l,id in p)>d*1.05+8:return None
 if max(abs((t[1]-s[1])*(k[0]-s[0])-(t[0]-s[0])*(k[1]-s[1]))/d for k,l,id in p)>32:return None
 return p
def route(n,plan,places):
 rid,row,shape,u=plan
 ref=[xy for seg in shape for p,q in zip(seg,seg[1:])for xy in sample(p,q,9) if inside(*xy)]+[seg[-1]for seg in shape if seg]+[(x,z)for _,_,_,x,z in row if inside(x,z)]
 t=cKDTree(ref)
 rr=sorted(set(p for l in tree.query_ball_point(ref,102)for p in l))
 nodes=list(set(a for l in rr for a in edges[edgeids[l]][:2]));ids=set(edgeids[l]for l in rr)
 nodes+=list(set(v for i in ids for v in cuts[i]))
 costs=dict(zip(nodes,t.query(nodes)[0])) if nodes else {}
 parts=[];cur=[];why=collections.Counter();notes=[]
 def flush():
  if cur:
   parts.append(cur[:]);cur.clear()
 for a,b in zip(row,row[1:]):
  ia,sa,na,x,z=a;ib,sb,nb,y,w=b
  why1=''
  if not inside(x,z)or not inside(y,w):why1='경계'
  elif sa not in places or sb not in places:why1='정류장 도로 이격'
  else:
   s,t1=places[sa],places[sb]
   direct=dist(s,t1)
   p=path(s,t1,costs,direct*5+1000)
   if not p or max([costs.get(k,999)for k,l,id in p])>max(35,min(55,u[0]*2.2)):
    replacement=simple_route(s,t1,direct)
    if replacement:
     p=replacement
     for k,l,id in p:costs[k]=min(31,costs.get(k,999))
   if not p:why1='연결 없음'
   elif sum(dist(k,l)for k,l,id in p)>direct*2.4+150:why1='우회'
   elif max([costs.get(k,999)for k,l,id in p])>max(35,min(55,u[0]*2.2)):why1='노선 이격'
   elif cur and cur[-1][2][-1][:2]==p[0][:2][::-1]:flush();cur.append((a,b,p))
   else:cur.append((a,b,p))
  if why1:
   if why1!='경계':notes.append((ia,na,nb,why1))
   why[why1]+=1;flush()
 flush()
 out=[]
 for part in parts:
  length=0;xy=[];ro=[];wid=[];st=[]
  for a,b,p in part:
   st.append([round(length,2),a[2],a[1],a[0]])
   for k,l,id in p:
    xy.extend(k);ro.append(id);wid.append(round(roads[id]['w'],2));length+=dist(k,l)
  xy.extend(l);st.append([round(length,2),b[2],b[1],b[0]])
  if length<220:why['짧은 조각']+=len(part);continue
  out.append({'no':n,'id':rid,'from':row[0][2],'to':row[-1][2],'a':xy,'roads':ro,'width':wid,'stops':st,'total':len(row)})
 return out,why,notes
def run():
 global flat
 m,l,v=load();places=build(v);flat=dict.fromkeys(graph,0);out=[];summary=[]
 approved=json.load(open('catalog.json'))['sheets']
 open('place.json','w').write(json.dumps(places))
 dw={}
 for n,rid,en in city():
  if n not in m:continue
  if n not in approved and n.rstrip("D") not in approved:continue
  plan=m[n];o,w,h=route(n,plan,places);out+=o
  ninside=sum(inside(x,z) for a,b,c,x,z in plan[1]);served=set(s[3]for p in o for s in p['stops'])
  summary.append((n,len(l[n]),ninside,len(served),len(o),round(sum(p['stops'][-1][0] for p in o)),dict(w)))
  dw[n]=h
  if n in ['101','109','109-1','111','106','107','104','102','100','108']:print(summary[-1],h[:5])
 print('routes',len(m),len(l),len(places),len(set(r['no']for r in out)),len(out),sum(s[2]for s in summary),sum(s[3]for s in summary))
 for n,d in [('r0',out),('sm',summary),('bad',dw),('pos',v),('model',m)]:open(n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':run()
