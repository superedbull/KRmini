from geo import *
from math import hypot,dist
from scipy.spatial import cKDTree
from heapq import heappush,heappop
from functools import lru_cache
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
 patch_endpoints(graph)
 return places
bridges=set()
def patch_endpoints(graph):
 points=list(graph)
 index=cKDTree(points)
 touch=collections.defaultdict(set);endpoints=set()
 for i,r in roads.items():
  a=r['a'];endpoints.add(tuple(a[:2]));endpoints.add(tuple(a[-2:]))
  for xy in zip(a[::2],a[1::2]):touch[xy].add(i)
 for p in endpoints:
  if p not in graph:continue
  for j in index.query_ball_point(p,21):
   q=points[j]
   if p==q or not touch[q] or (q in endpoints and p>q) or touch[p]&touch[q]:continue
   d=dist(p,q);best=None
   for i in touch[p]:
    a=roads[i]
    for k in touch[q]:
     b=roads[k]
     same=bool(a['name']) and a['name']==b['name']
     if not same and d>min(10,(a['w']+b['w'])*.41):continue
     if same and d>min(20,(a['w']+b['w'])*.59):continue
     if a['one'] or b['one']:continue
     if not best or same:best=(i,k,d*(1 if same else 1.7),same)
   if not best:continue
   i,k,w,_=best
   graph[p].append((q,i,w));graph[q].append((p,k,w))
   bridges.add((p,q));bridges.add((q,p))
 # Side of the junction where the asphalt polygons meet between Jungang-ro and Donghae-daero.
 p,q=tuple(roads[1137]['a'][-2:]),tuple(roads[768]['a'][-2:])
 graph[p].append((q,1137,dist(p,q)));graph[q].append((p,768,dist(p,q)))
 bridges.add((p,q));bridges.add((q,p))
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
def route(n,plan,places):
 no,row,shape,u=plan
 rid=n
 costs=flat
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
   if not p:why1='연결 없음'
   elif sum(dist(k,l)for k,l,id in p)>direct*1.95+125:why1='우회'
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
  out.append({'no':no,'id':rid,'from':row[0][2],'to':row[-1][2],'a':xy,'roads':ro,'width':wid,'stops':st,'total':len(row)})
 return out,why,notes
def run():
 global flat
 m,l,v=load();places=build(v);flat=dict.fromkeys(graph,0);out=[];summary=[]
 approved=json.load(open('catalog.json'))['sheets']
 open('place.json','w').write(json.dumps(places))
 dw={}
 for n in m:
  plan=m[n];o,w,h=route(n,plan,places);out+=o
  ninside=sum(inside(x,z) for a,b,c,x,z in plan[1]);served=set(s[3]for p in o for s in p['stops'])
  summary.append((n,len(l[n]),ninside,len(served),len(o),round(sum(p['stops'][-1][0] for p in o)),dict(w)))
  dw[n]=h
  if ninside!=len(served):print(plan[0],summary[-1],h[:2])
 print('routes',len(m),len(l),len(places),len(set(r['no']for r in out)),len(out),sum(s[2]for s in summary),sum(s[3]for s in summary))
 for n,d in [('r0',out),('sm',summary),('bad',dw),('pos',v),('model',m)]:open(n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':run()
