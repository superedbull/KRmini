# Draw cartographic symbols directly from the clipped vector dataset.
from pathlib import Path
import math,json,random
from PySide6.QtCore import Qt,QPointF
from PySide6.QtGui import QPen,QBrush,QPainter,QColor,QImage,QPolygonF
from shapely.geometry import Polygon,Point
import numpy as np
w=Path('../work')
d=json.loads(w.joinpath('district.json').read_text(encoding='utf8'))
size=4096
im=QImage(size,size,QImage.Format_RGBA8888)
im.fill(QColor('#d6d8bc'))
p=QPainter(im);p.setRenderHint(QPainter.Antialiasing)
p.translate(size/2,size/2)
p.scale(size/(2*d['w']),size/(2*d['h']))
def pen(c,scale):
 a=QPen(QColor('#'+c));a.setWidthF(scale);a.setJoinStyle(Qt.RoundJoin);a.setCapStyle(Qt.RoundCap);p.setPen(a)
def obj(a):
 return QPolygonF([QPointF(x,z) for x,z in zip(a[::2],a[1::2])])
def poly(coords,c,edge=None,s=1):
 p.setBrush(QColor('#'+c))
 if edge:pen(edge,s)
 else:p.setPen(Qt.NoPen)
 p.drawPolygon(obj(coords))
random.seed(90)
pal={'farmland':'bbca80 c4d395 d3cf88 d1d9a3 e2d49b c6d692','residential':'dddfc9','forest':'72a461','wood':'76aa65','scrub':'95b471','meadow':'9ac979','grass':'a9cf7c','orchard':'a9bc69','industrial':'ccd0c6','heath':'a5c180','park':'99cc78','school':'e5dbbb','hospital':'d4ded2','university':'e8dcc6','parking':'b8c3bd','garden':'8abb6a','pitch':'74b99a','track':'d2966a','playground':'f3c67e','sand':'dfca9c','fountain':'75c1ce','water':'63b4c6','flowerbed':'b3c465','construction':'dbc399','cemetery':'a1c986','kindergarten':'eadcbb','stadium':'d5cba9'}
trees=[]
for k,name,a in sorted(d['areas'],key=lambda r:list(pal).index(r[0]) if r[0] in pal else -1):
 if k not in pal:continue
 col=random.choice(pal[k].split())
 poly(a,col,'e6dfb5' if k=='farmland' else 'e9eee2' if k in ['school','pitch','parking'] else None,1.8)
 if k in ('park','wood','forest','garden','scrub','orchard','residential'):
  s=Polygon(np.array(a).reshape(-1,2));x,y,X,Y=s.bounds
  for _ in range(min(1550,int((X-x)*(Y-y)/(75 if k=='park' else 140 if k in ['forest','wood'] else 270 if k!='residential' else 460)))):
   u,v=random.uniform(x,X),random.uniform(y,Y)
   if not s.contains(Point(u,v)):continue
   r=random.uniform(1.7,4.2)
   if k=='residential' or random.random()<(.62 if k=='park' else .14):trees.append([round(u,1),round(v,1),round(r,1)])
   if k!='residential':
    p.setPen(Qt.NoPen);p.setBrush(QColor('#28734a3a'));p.drawEllipse(QPointF(u,v),r*1.8,r*1.8)
    p.setBrush(QColor('#35783933'));p.drawEllipse(QPointF(u+.6,v-1),r*1.4,r*1.4)
# A lawn tint beside mapped apartment blocks
for b in d['buildings']:
 if b[0]=='apartments':poly(b[8][:2*b[13]],'c3d697','b5cc99',13)
def width(r):
 k,n,xy,l,o,_=r
 return l*3.3 if l>0 else {'secondary':11 if o else 20,'tertiary':8 if o else 13,'unclassified':6,'tertiary_link':5,'secondary_link':5,'service':4,'residential':6.4,'living_street':4.8,'stream':5,'cycleway':2.8,'footway':2,'path':1.6,'track':3.4}.get(k,4)
roads=sorted(d['roads'],key=width)
p.setBrush(Qt.NoBrush)
for stage in range(4):
 for row in roads:
  k,name,a,l,o,bridge=row
  path=obj(a)
  h=width(row)
  walk=k in ['path','footway','cycleway','steps','pedestrian']
  if stage==0:pen('c1d599' if k=='stream' else 'c4c5af',h+5.6 if h>7 else h+2)
  elif stage==1:pen('eeebd9' if k!='stream' else '98caac',h+(4 if h>=7 else 1.8))
  elif stage==2:pen('65b9c3' if k=='stream' else 'e9d4ae' if walk or k=='track' else 'a6b0ad' if h<6 else '95a09f' if h<8 else '818f94',h)
  elif h>=8:
   if not o:
    pen('f4d393',.65);p.drawPolyline(path)
   n=l or round(h/3.3)
   for i in range(1,n):
    if not o and i==n/2:continue
    offset=h*(i/n-.5)
    pen('edefdf',.55);dashed=p.pen();dashed.setDashPattern([7,10]);p.setPen(dashed)
    for u,v,U,V in zip(a[::2],a[1::2],a[2::2],a[3::2]):
     m=offset/(math.hypot(U-u,V-v) or 1)
     p.drawLine(QPointF(u+(v-V)*m,v+(U-u)*m),QPointF(U+(v-V)*m,V+(U-u)*m))
   continue
  else:continue
  p.drawPolyline(path)
# Exclude buildings, pitches and paved areas from modeled tree symbols.
import shapely
obstacles=[Polygon(np.array(b[8][:2*b[13]]).reshape(-1,2)) for b in d['buildings']]
obstacles+=[Polygon(np.array(a).reshape(-1,2)) for k,n,a in d['areas'] if k in ('parking','pitch','water','playground')]
obstacles+=[shapely.LineString(np.array(r[2]).reshape(-1,2)).buffer(width(r)/2) for r in roads]
index=shapely.STRtree(obstacles)
trees=[tr for tr in trees if not len(index.query(Point(*tr[:2]),predicate='dwithin',distance=tr[2]*.85))]
random.shuffle(trees)
w.joinpath('trees.json').write_text(json.dumps(trees[:5400],separators=(',',':')))
for b in d['buildings']:poly(b[8][:b[13]*2],'a1aba3','9faea4',1.45)
p.end()
assert im.save(str(w/'ground.png'))
w.joinpath('ground.rgba').write_bytes(im.constBits().tobytes())
print('trees',len(trees),'texture',(w/'ground.png').stat().st_size)
