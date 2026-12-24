from shapes5 import *
from shapely.geometry import box
from shapely import affinity
import math,random,re
D=load('../../district-before5.json')
B=D['buildings'];P=[poly(b) for b in B];T=sp.STRtree(P)
def dump(path,obj):Path(path).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),'utf8')
def rect(x,z,l,w,a):
 return affinity.rotate(box(x-l/2,z-w/2,x+l/2,z+w/2),a,(x,z))
def strip(x,z,u,v,w):
 return LineString([(x,z),(u,v)]).buffer(w/2,cap_style='flat')
def coords(p):return [round(c,2) for v in list(p.exterior.coords)[:-1] for c in v]
def build(p,k,name,fl,address='',source=9,high=None,parts=None):
 p=sp.orient_polygons(sp.set_precision(p,.02))
 assert p.geom_type=='Polygon' and p.is_valid and p.area>5,(p,name)
 pt=p.representative_point()
 verts=list(p.exterior.coords)[:-1];n=len(verts);idx={v:i for i,v in enumerate(verts)};tri=[]
 for t in sp.get_parts(sp.constrained_delaunay_triangles(p)):
  for xy in list(t.exterior.coords)[:-1]:
   if xy not in idx:idx[xy]=len(verts);verts.append(xy)
   tri.append(idx[xy])
 rc=list(p.minimum_rotated_rectangle.exterior.coords)
 ll,a=max((math.dist(s,t),math.atan2(t[1]-s[1],t[0]-s[0])%math.pi) for s,t in zip(rc,rc[1:]))
 if a>math.pi*.5:a-=math.pi
 level=3.01 if k=='apartments' else 4.15 if k=='industrial' else 3.22 if k in ['yes','house'] else 3.72
 h=round(high or (level*fl+(.8 if k!='apartments' else 1.4)),2)
 b=[k,name,round(pt.x,2),round(pt.y,2),h,fl,source,0,[round(x,2) for v in verts for x in v],tri,round(ll,1),round(p.area/ll,1),round(a,4),n,address,'공동주택' if k=='apartments' else '','']
 if parts:b.append(parts)
 return (p,b)
def unite(geos):
 p=sp.union_all(geos).buffer(.32,join_style='mitre',mitre_limit=1.5).buffer(-.32,join_style='mitre',mitre_limit=1.5).simplify(.14)
 assert p.geom_type=='Polygon',p.wkt
 return p
def grid(x,z,k=2):return lambda a,b:(x+(a-840)/k,z+(b-360)/k)
custom=[];zones=[];delidx=set();manual=[]
def apt(g,title,no,addr,fl,*lines):
 if isinstance(lines[0],Polygon):p=lines[0];parts=None
 else:
  parts=[];wings=[]
  for x,z,u,v,w,*levels in lines:
   x,z=g(x,z);u,v=g(u,v);f=levels[0] if levels else fl
   wings.append(strip(x,z,u,v,w))
   parts.append([x,z,u,v,w,f])
  p=unite(wings)
  if max(s[5] for s in parts)==min(s[5] for s in parts):parts=None
 custom.append(build(p,'apartments',title+' '+str(no)+'동',fl,addr,9,parts=parts))
def complexZone(sub):
 p=next(Polygon(np.array(a).reshape(-1,2)).buffer(0) for k,n,a in D['areas'] if k=='residential' and sub in n)
 zones.append(p);return p
for st in ['편한세상어양','부송 꿈','부송데시앙','힐스테이트익산','부송영무예다음','익산코아루','라온프라이빗1단지','라온프라이빗2단지','하나리움아파트','어양 3차 제일']:complexZone(st)
zones.extend([Polygon([(347,-284),(581,-314),(595,-178),(361,-145)]),rect(-216,1221,82,77,-3),rect(-287,-216,98,37,-9)])
g=grid(-137,917)
def e(n,f,*w):apt(g,'e편한세상어양',100+n,'어양동 736',f,*w)
# Y plans with split-height wings. South face projects beyond the core.
e(1,28,(788,451,834,509,11,28),(830,506,909,484,12,22),(835,493,824,545,20,28))
e(2,27,(742,306,789,359,11,27),(784,364,867,341,12,22),(795,349,778,393,20,22))
e(3,28,(699,155,754,207,11,28),(742,213,803,196,11,22),(750,196,736,246,20,22))
e(4,28,(826,133,868,100,10,18),(837,124,834,172,20,28))
for n,x,z,f in [(5,914,222,18),(6,999,310,18),(7,1080,407,18),(8,1160,507,17)]:
 e(n,28,(x-56,z-46,x+2,z+2,11,28),(x-3,z+7,x+47,z-31,10,f),(x,z-5,x,z+35,21,28))
e(9,20,(1090,605,1140,567,14))
e(10,27,(948,537,1011,483,12,19),(1006,487,1046,451,13,27))
g=grid(337,203,4)
def fo(n,*w):apt(g,'포레나 익산부송',n,'부송동 1102',38,*w)
fo(101,(596,432,667,482,10),(667,490,735,414,10),(615,506,741,486,11))
fo(102,(872,378,950,431,10),(950,431,1015,362,10),(892,451,1014,433,12))
fo(103,(585,245,653,336,14),(634,324,727,250,10),(709,247,771,236,13))
fo(104,(806,246,875,231,13),(859,226,960,270,11),(980,190,943,297,13))
g=grid(450,-402)
def de(n,*w):apt(g,'익산 부송 데시앙',100+n,'부송동',20,*w)
for n,x,z in [(5,666,281),(4,821,256)]:
 de(n,(x-52,z-59,x+4,z+2,10),(x-9,z+9,x+63,z-70,10))
for n,x,z in [(1,1025,475),(2,999,361),(3,973,239),(6,668,402),(7,690,505),(8,853,467)]:
 de(n,(x-58 if n<4 else x-43,z-72 if n<4 else z-60,x+1,z,10),(x-1,z+3,x+39,z-34,10,17 if n==1 else 19 if n==8 else 20))
g=grid(441,-170)
def ip(n,*w):apt(g,'익산 부송 아이파크',100+n,'부송동',20,*w)
ip(1,(688,165,767,227,11),(749,231,804,157,13))
ip(2,(721,300,804,361,11),(791,373,828,333,10))
ip(3,(847,340,975,323,12))
ip(4,(994,308,1027,335,10),(1017,340,1094,241,12))
ip(5,(982,126,1047,177,12),(1037,187,1096,109,11))
g=grid(0,-307)
for n,x,z,l in [(101,596,151,57),(102,717,132,56),(201,910,103,83),(202,1057,82,54)]:
 apt(g,'부송 라온프라이빗'+str(n//100)+'단지',n,'어양동' if n<200 else '부송동',15,rect(*g(x,z),l,12,-8.8))
g=grid(72,-76)
for n,x,z,l,f in [(101,932,188,89,18),(102,756,220,126,17),(103,728,98,129,18),(104,901,73,94,18)]:
 apt(g,'하나리움',n,'부송동 1210',f,(x,z,x+l+7,z-l*.14,10.8),(x+l-7,z-l*.14-14,x+l+19,z-l*.14+4,12,15))
g=grid(72,-76)
for n,x,z,l,w,a,f in [(301,729,431,56,11,83,15),(302,742,537,35,11,83,23),(303,682,511,31,11,-8,23)]:apt(g,'어양3차 제일오투그란데',n,'어양동',f,rect(*g(x,z),l,w,83 if n!=303 else -8))
g=grid(-296,-318)
apt(g,'어양2차 제일오투그란데 에버',201,'어양동 742',15,rect(*g(825,557),56,11,-9))
custom.append(build(rect(*g(923,543),28,10,-9),'retail','어양2차 제일오투그란데 202동',2,'어양동 742'))
g=grid(-217,1221)
apt(g,'어양센트럴파크',101,'어양동 748',28,(894,283,894,350,17),(854,320,917,320,14))
apt(g,'어양센트럴파크',102,'어양동 748',25,(783,408,861,404,17),(826,371,828,423,14))
g=grid(856,570)
apt(g,'부송 영무예다음',102,'부송동',15,(676,420,870,392,12))
apt(g,'부송 영무예다음',101,'부송동',13,(699,482,747,510,9,10),(739,507,822,496,11),(814,496,850,463,10,10))
for i,no in [(2932,102),(2933,101)]:apt(g,'익산부송 코아루디펠리체',no,'부송동 1215',15 if no==102 else 14,Q[i])
g=grid(-1438,1914)
def hi(n,f,*w):apt(g,'힐스테이트 익산',100+n,'마동',f,*w)
hi(1,17,(643,157,672,189,10),(666,190,697,163,10))
hi(2,18,(607,287,640,323,10),(628,330,690,268,10,14))
hi(3,21,(579,399,613,432,10),(600,442,663,380,10))
hi(4,29,(737,356,822,439,10))
hi(5,29,(754,565,842,479,11))
hi(6,24,(674,546,732,559,10))
apt(g,'부송주공 1단지',108,'부송동 1069',15,Q[4136])
# Registered auxiliary structures and duplicate footprints
fix=0
for i,b in enumerate(B):
 if b[14]=='부송동 1040-1' and '관리동' in b[1] and P[i].area>750:
  b[0:2]=['apartments','부송 우미아파트 101동'];b[4:7]=[36.9,12,9];fix+=1
 if b[14]=='어양동 493-7' and '현대아파트' in b[1] and b[5]==3:
  floor=14 if '101' in b[1] else 9
  b[4:7]=[floor*3+.8,floor,9];b[0]='apartments';fix+=1
 if b[0]=='apartments' and (b[5]<=3 or re.search('주차장|관리동|경비실|펌프실|복지관|설비|주민공동|공중변소|관리소',b[1])):
  b[0]='yes';fix+=1
 for j in T.query(P[i],predicate='intersects'):
  if j>i and P[i].intersection(P[j]).area>.94*max(P[i].area,P[j].area) and B[j][14]==b[14]:
   delidx.add(int(j) if b[6] else i)
for p in zones:
 for i in T.query(p,predicate='intersects'):
  if p.contains(P[i].centroid) and B[i][5]<=5:delidx.add(int(i))
for p,b in custom:
 for i in T.query(p,predicate='intersects'):
  if P[i].intersection(p).area>5:delidx.add(int(i))
for i in sorted(delidx):
 if B[i][5]>5:print('high displacement',i,B[i][1],B[i][5])
print('custom',len(custom),'corrected',fix,'removed',len(delidx))
for i,(p,b) in enumerate(custom):
 for q,c in custom[i+1:]:
  if p.intersection(q).area>.3:print('intersect',b[1],c[1],round(p.intersection(q).area))


for i in list(delidx):
 if B[i][5]>=5 and not any(P[i].intersection(p).area>10 for p,b in custom):delidx.remove(i)
for i in [9889]:
 print('test',[(b[1],p.intersection(P[i]).area) for p,b in custom if p.intersects(P[i])])
for i,b in enumerate(B):
 if b[0]=='yes' and b[5]==3 and ('마동아파트 1단지' in b[1] or '제일아파트 704동' in b[1]): b[0]='apartments';fix-=1
combined=[(p,b) for i,(p,b) in enumerate(zip(P,B)) if i not in delidx]+custom
# Use OSM and Overture solely where buildings do not intersect the authoritative or hand-corrected dataset.
cb=sp.STRtree([p for p,b in combined])
zones+= [sp.box(577,-524,720,-416)]
zt=sp.STRtree(zones)
dr=[LineString(np.array(a).reshape(-1,2)).buffer(max(1.1,l*1.28 if l else (5 if k in ['tertiary','secondary'] else 1.5))) for k,n,a,l,o,v in D['roads'] if k not in ('footway','cycleway','pedestrian','path','steps')]
dr.extend(Polygon(np.array(a).reshape(-1,2)).buffer(0) for k,n,a in D['areas'] if k in ('water','pitch','parking','park','playground','fountain'))
dt=sp.STRtree(dr)
shopPoints=[Point(*xy(s[10],s[9])) for s in S]
shopTree=sp.STRtree(shopPoints)
added=[];more=[];origins=Counter()
def attempt(p,b,source):
 if p.geom_type!='Polygon' or p.area<32 or not p.is_valid or p.interiors:return
 if len(cb.query(p,predicate='dwithin',distance=.19)) or len(zt.query(p.centroid,predicate='intersects')):return
 if len(dt.query(p,predicate='intersects')) and not b[1] in ['전북특별자치도교육청과학교육원','익산종합비즈니스센터','익산시신재생자원센터','익산예술의전당 미술관']:return
 if any(p.bounds[0]-5<q.bounds[2] and q.bounds[0]<p.bounds[2]+5 and q.distance(p)<.25 for q in added):return
 has=shopTree.query(p,predicate='intersects')
 if source==11 and (not len(has) or p.area<50):return
 k,name,fl=b[0],b[1],b[5]
 if k in ('greenhouse','roof','pavilion','container','construction','apartments') or '아파트' in name:return
 if k=='university':k='school'
 if has.size:
  a=Counter(S[j][6] for j in has).most_common(1)[0][0]
  nm=next((S[j][7] for j in has if S[j][7]),'')
  if nm and not name:name=nm
  if k in ['yes','commercial']:k='retail'
  fl=max([fl]+[int(S[j][8]) for j in has if S[j][8].isdigit() and 1<=int(S[j][8])<=20])
 else:a=''
 if k in ('yes','retail') and not len(has) and not name:fl=1 if p.area<120 else 2
 if name=='웨스턴라이프호텔':k='retail';fl=12
 if name=='부송도서관':k='public';fl=3
 if name=='전북특별자치도교육청과학교육원':k='school';fl=4
 if name=='익산지식산업센터':k='retail';fl=10
 if name=='익산종합비즈니스센터':k='retail';fl=6
 if p.area<70 and not name and not len(has):return
 added.append(p);more.append(build(p,k,name,fl,a,source));origins[source]+=1
for i in sorted(range(len(Q)),key=lambda i:(not U[i][1],-Q[i].area)):
 attempt(Q[i],U[i],10)
for i in sorted(range(len(V)),key=lambda i:-V[i].area):
 if src(i)=='east_asian_buildings':
  p=V[i].simplify(.38)
  attempt(p,['yes','',0,0,0,1],11)
print('supplement',origins,'landmarks',[(b[1],b[5]) for p,b in more if b[1] and p.area>=1300])
combined+=more
# Ground floor retail around the street edges of prominent mixed use developments.
for x,z,l,w,a,name,addr,fl in [(335,232,113,19,-8.9,'포레나 익산부송 상가','부송동 1102',3),(337,173,111,20,-8.9,'포레나 익산부송 상가','부송동 1102',4),(-212,1202,76,28,-3,'어양센트럴파크 상가','어양동 748',2),(-211,1233,76,30,-3,'어양센트럴파크 상가','어양동 748',2),(-48,921,29,9,1,'시립 모현도서관 이편한세상어양 작은도서관','어양동 736',1)]:
 if x==-48:continue
 combined.append(build(rect(x,z,l,w,a),'retail',name,fl,addr))
D['buildings']=[b for p,b in combined]
bt=sp.STRtree([p for p,b in combined])
links=[]
for j,p in enumerate(shopPoints):
 candidates=bt.query(p,predicate='dwithin',distance=.15)
 links.append(int(min(candidates,key=lambda i:(combined[i][1][0]=='apartments',combined[i][1][14]!=S[j][6],combined[i][0].area))) if len(candidates) else -1)
D['links']=links
print('count',len(combined),'links',sum(i>=0 for i in links),'apt',sum(b[0]=='apartments' for p,b in combined))
print('long roads',[(j,n,l,o) for j,(k,n,a,l,o,v) in enumerate(D['roads']) if n=='하나로' and LineString(np.array(a).reshape(-1,2)).distance(Point(-211,990))<130])
print('conflicts',[(b[1],round(p.area)) for p,b in custom if len(dt.query(p,predicate='intersects'))])
dump('../../proto5.json',D)

