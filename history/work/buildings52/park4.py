import numpy as np,shapely as sp,json,math,random
from shapely.geometry import Polygon,Point,LineString,box
from shapely import affinity
from pathlib import Path
rng=random.Random(522)
read=lambda name:json.loads(Path('data/'+name+'.json').read_text('utf-8'))
d=read('district');fac=read('fronts')
B=[Polygon(np.array(b[8][:2*b[13]]).reshape(-1,2)) for b in d['buildings']]
R=[];lots=[];parks=[];circuits=[]
for k,name,pts,l,o,_ in d['roads']:
 w=l*3.3 if l else {'secondary':11 if o else 20,'tertiary':8 if o else 13,'unclassified':6,'tertiary_link':5,'service':4,'residential':6.4,'living_street':4.8,'stream':5,'cycleway':2.8,'footway':2,'path':1.6,'track':3.4}.get(k,4)
 R.append(LineString(np.array(pts).reshape(-1,2)).buffer(w*.5+.2))
for k,n,a in d['areas']:
 p=Polygon(np.array(a).reshape(-1,2)).buffer(0)
 if k=='park' and p.area>1700:parks.append((p,n))
 if k=='parking':lots.append(p)
 if k in ['pitch','water','sand','playground','track','fountain']:B.append(p)
def parts(g,typ):
 if g.geom_type==typ and not g.is_empty:yield g
 elif hasattr(g,'geoms'):
  for q in g.geoms:yield from parts(q,typ)
idx=sp.STRtree(B+R);parking=[];taken=[];lotCount=0;paint=[]
for p in sorted(lots,key=lambda p:p.area):
 if p.area<65:continue
 cx,cz=p.centroid.coords[0]
 rect=p.minimum_rotated_rectangle
 xy=list(rect.exterior.coords)
 dirs=sorted([(math.dist(a,b),math.atan2(b[1]-a[1],b[0]-a[0])) for a,b in zip(xy,xy[1:3])])
 a=dirs[1][1]
 if math.hypot(cx-346,cz-700)<40 or math.hypot(cx-694,cz+125)<28 or (-1410<cx<-1050 and 420<cz<660):
  if abs(math.cos(a))<.65:a+=math.pi/2
  if math.hypot(cx-346,cz-700)<40:a+=math.pi/2
 g=affinity.rotate(p,-a,origin=(0,0),use_radians=True);L,T,U,V=g.bounds
 if V-T<5 or U-L<3:continue
 height=V-T
 if height<14:rows=[(T+height*.5,1)]
 else:
  blocks=max(1,int(height/15.6));pitch=height/blocks
  rows=[(T+j*pitch+delta,s) for j in range(blocks) for delta,s in [(2.95,1),(pitch-2.95,-1)]]
 if len(taken):it=sp.STRtree(taken)
 num=0
 for v,side in rows:
  cols=int((U-L-.4)/2.6)
  for col in range(cols):
   if cols>9 and col in [0,cols-1]:continue
   if cols>19 and (col%20 in (9,10)):continue
   x=(U+L)/2+(col-(cols-1)/2)*2.6
   if not g.covers(box(x-1.21,v-2.46,x+1.21,v+2.46)):continue
   u=x*math.cos(a)-v*math.sin(a);z=x*math.sin(a)+v*math.cos(a)
   r=affinity.rotate(box(u-1.15,z-2.4,u+1.15,z+2.4),a,origin=(u,z),use_radians=True)
   if len(idx.query(r,predicate='intersects')) or (taken and len(it.query(r,predicate='intersects'))):continue
   paint.append([round(u,2),round(z,2),round(a,4)])
   prob=.73 if -1410<cx<-1050 and 420<cz<660 else .27 if abs(cx-346)<45 or abs(cx-694)<20 else .52
   if rng.random()>prob:continue
   num+=1
   parking.append([round(u,2),round(z,2),round(a+side*(1 if rng.random()>.26 else -1)*math.pi/2,4),rng.randrange(15)])
  # Adjacent bays are disjoint by construction.
 if num:lotCount+=1
 taken.append(p)
avoid=B+lots+R;idx=sp.STRtree(avoid)
for p,n in parks:
 pad=p.buffer(-3)
 obs=[avoid[j].buffer(1.6) for j in idx.query(p,predicate='intersects')]
 if obs:pad=pad.difference(sp.union_all(obs))
 polys=sorted(parts(pad,'Polygon'),key=lambda q:q.area,reverse=True)
 for q in polys[:2 if p.area>40000 else 1]:
  if q.area<450:continue
  q=q.simplify(.6)
  line=q.exterior
  pts=[]
  for t in np.linspace(0,line.length,max(20,int(line.length/1.4)),endpoint=False):pts+=list(map(lambda u:round(u,2),line.interpolate(t).coords[0]))
  circuits.append([n,pts])
it=sp.STRtree([LineString(np.array(a).reshape(-1,2)) for n,a in circuits])
trees=[tr for tr in read('trees') if not len(it.query(Point(*tr[:2]),predicate='dwithin',distance=tr[2]+1.6))]
fac.update(parking=parking,bays=paint,parks=circuits)
Path('data/fronts.json').write_text(json.dumps(fac,separators=(',',':'),ensure_ascii=False),encoding='utf8')
Path('data/trees.json').write_text(json.dumps(trees,separators=(',',':')))
print('parked',len(parking),'lots',lotCount,'bays',len(paint),'parks',len(circuits),'trees',len(trees))
print([(j,n,len(a)//2,a[:2]) for j,(n,a) in enumerate(circuits) if '공원' in n][:23])
