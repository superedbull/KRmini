from pathlib import Path
import json,re,pickle,math,shapely as S, numpy as np
from shapely.geometry import Polygon, Point,box
from collections import Counter,defaultdict
W=Path('data')
D=json.loads(Path('../../district.json').read_text(encoding='utf-8'))
A=pickle.loads(Path('../../buildings52/city.pkl').read_bytes())
data=json.loads(W.joinpath('stores.json').read_text(encoding='utf-8'))
clip=box(-D['w'],-D['h'],D['w'],D['h'])
polys=[];rows=[]
def parts(g):
 if not g.is_empty:
  if g.geom_type=='Polygon':yield g
  elif hasattr(g,'geoms'):
   for p in g.geoms:yield from parts(p)
for g,r in A:
 for p in parts(g.intersection(clip)):
  if p.area<4:continue
  for q in parts(S.set_precision(p,0.01)):
   if q.area<4:continue
   polys.append(q);rows.append(r)
tree=S.STRtree(polys)
links=[];match=defaultdict(list);dist=[]
for i,t in enumerate(data):
 x=(t[9]-D['lon'])*D['dx'];z=(D['lat']-t[10])*D['dy']
 p=Point(round(x,2),round(z,2));idx=int(tree.nearest(p));r=p.distance(polys[idx])
 dist.append(r)
 if r<=.15:
  cand=tree.query(p,predicate='dwithin',distance=.15)
  idx=int(min(cand,key=lambda j:(not polys[j].covers(p),not t[6].endswith(' '+rows[j][5]),polys[j].area)))
  links.append(idx);match[idx].append(i)
 else:links.append(-1)
def numeric(s):
 try:return float(s)
 except:return 0
build=[];group=Counter();uses=Counter()
for i,(poly,row) in enumerate(zip(polys,rows)):
 local=match[i];use=row[9];name=' '.join(dict.fromkeys([s for s in row[24:26] if s and s!='-']))
 h=numeric(row[16]);fl=int(numeric(row[26]))
 if fl>15 and poly.area<105 and '상가' in name: fl=0
 if fl not in range(1,65):fl=0
 if not (2<=h<=200 and (not fl or (fl*2.12<=h<=fl*6.1+3 or use in ['공장','문화및집회시설','종교시설','창고시설']))):h=0
 obs=max([0]+[int(numeric(data[j][8])) for j in local if 0<numeric(data[j][8])<50])
 if not name:name=next((data[j][7] for j in local if data[j][7] and data[j][7]!=data[j][2]),'')
 if use=='공동주택' and (fl>=5 or '아파트' in name) and not re.search('상가|관리사무소|경비실',name):mark='apartments'
 elif use in ['공장','창고시설','동물및식물관련시설']:mark='industrial'
 elif use.startswith('교육연구'):mark='school'
 elif use in ['의료시설']:mark='hospital'
 elif '근린생활' in use or '판매' in use or '업무' in use or local:mark='retail'
 elif use=='단독주택':mark='house'
 else:mark='yes'
 level=3 if mark=='apartments' else 5.8 if mark=='industrial' else 3.65 if mark in ('school','retail','hospital') else 3.15
 if h:source=6 if fl else 8
 elif fl:source=7
 else:source=0
 if not fl:
  fl=max(1,round(h/level)) if h else 1 if poly.area<95 or mark=='industrial' else 2 if poly.area<320 else 3
  if not h and obs>fl:fl=obs;source=2
 if not h:h=level*fl+.55
 group[source]+=1
 geom=S.orient_polygons(poly)
 verts=list(geom.exterior.coords)[:-1]
 idx={v:j for j,v in enumerate(verts)}
 tri=[]
 for face in S.get_parts(S.constrained_delaunay_triangles(geom)):
  for xy in list(face.exterior.coords)[:-1]:
   if xy not in idx:idx[xy]=len(verts);verts.append(xy)
   tri.append(idx[xy])
 assert tri
 rectangle=list(geom.minimum_rotated_rectangle.exterior.coords)
 x,y=rectangle[0];u,v=rectangle[1];a1=math.hypot(u-x,v-y);a2=poly.area/max(1,a1);angle=math.atan2(v-y,u-x)
 if a2>a1:a1,a2,angle=a2,a1,angle+math.pi*.5
 rc=geom.representative_point()
 address=row[4].split('익산시 ')[-1]+' '+row[5]
 build.append([mark,name,round(rc.x,2),round(rc.y,2),round(h,2),fl,source,obs,[round(k,2) for pt in verts for k in pt],tri,round(a1,1),round(a2,1),round(angle,4),len(geom.exterior.coords)-1,address.strip(),use,row[13]])
print('count',len(build),'matched',sum(i>=0 for i in links),'median',np.percentile(dist,[50,75,90,99]),'codes',group,'floor',group[6]+group[7],'height',group[6]+group[8])
print('sized',Counter(b[0] for b in build),'vertices',sum(b[13] for b in build),'labels',sum(bool(b[1]) for b in build))
print('parcel',len(set(b[14] for b in build)),sum(r[6] in set(b[14] for b in build) for r in []))
D.update(buildings=build,links=links)
W.joinpath('district.json').write_text(json.dumps(D,separators=(',',':'),ensure_ascii=False).replace('<',r'\u003c'),encoding='utf8')
