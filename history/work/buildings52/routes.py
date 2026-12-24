from pathlib import Path
import json, math, random, xml.etree.ElementTree as ET
import shapely as sp
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge
import numpy as np
from PySide6.QtGui import QImage
out=Path('data')
geom=json.loads((out/'district.json').read_text(encoding='utf8'))
X=lambda x:(float(x)-geom['lon'])*geom['dx']
Z=lambda z:(geom['lat']-float(z))*geom['dy']
nodes=ET.parse(Path.home()/'Downloads/map.osm').getroot()
def r(v):return round(v,2)
obstacles=[Polygon(np.array(b[8][:b[13]*2]).reshape(-1,2)) for b in geom['buildings']]
obstacles+=[Polygon(np.array(a).reshape(-1,2)) for k,n,a in geom['areas'] if k in ('pitch','water','parking','playground')]
paths={};roads=[];strips=[];widths=[]
for k,name,pts,l,o,_ in geom['roads']:
 w=l*3.3 if l else {'secondary':11 if o else 20,'tertiary':8 if o else 13,'unclassified':6,'tertiary_link':5,'secondary_link':5,'service':4,'residential':6.4,'living_street':4.8,'stream':5,'cycleway':2.8,'footway':2,'path':1.6,'track':3.4}.get(k,4)
 line=LineString(np.array(pts).reshape(-1,2))
 obstacles.append(line.buffer(w/2))
 if k in ['secondary','tertiary','footway','pedestrian','residential','cycleway']:
  ident=(name,k=='footway' or k=='pedestrian' or k=='cycleway',w,o)
  paths.setdefault(ident,[]).append(line)
 if w>=5 and k!='stream':
  roads.append(line);widths.append(w)
tree=sp.STRtree(obstacles);street=sp.STRtree(roads)
def angle(line,t):
 a=line.interpolate(max(0,t-1));b=line.interpolate(t+1)
 return round(math.atan2(b.y-a.y,b.x-a.x),4)
def attach(p):
 idx=street.nearest(p);l=roads[idx];t=l.project(p)
 return angle(l,t),widths[idx],l.interpolate(t)
points=[];stops=[]
for node in nodes.findall('node'):
 props={a.get('k'):a.get('v') for a in node.findall('tag')}
 k=props.get('highway',props.get('natural'))
 if k not in ['tree','bus_stop','traffic_signals','crossing']:continue
 x,z=X(node.get('lon')),Z(node.get('lat'))
 if abs(x)>=geom['w'] or abs(z)>=geom['h']:continue
 a,width,b=attach(Point(x,z))
 if k=='bus_stop':
  stops.append([props.get('name:ko') or props.get('name',''),r(x),r(z)])
 if k in ('traffic_signals','crossing') and Point(x,z).distance(b)>6:continue
 points.append([k,r(x),r(z),a,r(width)])
random.seed(17)
routes=[]
for (name,walk,width,on),geoms in paths.items():
 for g in sp.get_parts(linemerge(geoms)):
  if g.length<(75 if walk else 145 if width>7 else 295):continue
  routes.append([name,walk,r(width),on,[r(v) for pt in g.coords for v in pt],r(g.length)])
  if width<9:continue
  for i,t in enumerate(np.arange(11,g.length-5,22)):
   p=g.interpolate(t);a=angle(g,t);shift=width/2+1.35
   for side in [-1,1]:
    x=p.x-side*math.sin(a)*shift;z=p.y+side*math.cos(a)*shift
    if abs(x)>1900 or z>1490 or z< -630 or len(tree.query(Point(x,z),predicate='dwithin',distance=.94)):continue
    points.append(['lamp' if i%3==1 else 'avenue',r(x),r(z),a,side])
routes.sort(key=lambda a:a[-1],reverse=True)
from collections import Counter
print(len(routes),[(x[0],x[2],x[5]) for x in routes[:12]],Counter(a[0] for a in points),len(stops))
print('stops',stops[:9])
(out/'streets.json').write_text(json.dumps(dict(routes=routes,points=points,stops=stops),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),encoding='utf8')
source=QImage(str(out/'ground.png'))
assert source.save(str(out/'ground.webp'),'WEBP',95)
print('texture', (out/'ground.webp').stat().st_size)
