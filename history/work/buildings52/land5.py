from pathlib import Path
from shapely.geometry import Polygon, Point,LineString,box
from shapely import affinity
import json, numpy as np, shapely as sp, math
def load(f):return json.loads(Path(f).read_text('utf8'))
def dump(f,o):Path(f).write_text(json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),'utf8')
D=load('data/district.json')
D['roads'][0][3]=8
for j in [905,914]:
 a=D['roads'][j][2]
 if j==905:D['roads'][j][2]=[-279,-233,-279,-235.29,-330.79,-226.95]
 if j==914:D['roads'][j][2]=[-265.5,-219,-266,-220.9,-267,-227]
for j,b in enumerate(D['buildings']):
 if len(b)<18:continue
 sections=b.pop()
 if not isinstance(sections[0][0],list):continue
def sections(p):
 if p.geom_type=='Polygon' and not p.is_empty:yield p
 elif hasattr(p,'geoms'):
  for child in p.geoms:yield from sections(child)
for b,o in zip(D['buildings'],load('../../proto5.json')['buildings']):
 if len(o)<18:continue
 wings=o[-1];steps=[];l=0
 for f in sorted(set(a[5] for a in wings)):
  u=sp.union_all([LineString([(x,z),(U,V)]).buffer(w*.5,cap_style='flat') for x,z,U,V,w,F in wings if F>=f])
  for p in sections(u):
   if p.area<10:continue
   p=sp.orient_polygons(p.simplify(.1))
   arr=list(p.exterior.coords)[:-1]
   idx={v:i for i,v in enumerate(arr)}
   tri=[idx[v] for t in sp.get_parts(sp.constrained_delaunay_triangles(p)) for v in list(t.exterior.coords)[:-1]]
   steps.append([l,f,[round(c,2) for v in arr for c in v],tri])
  l=f
 b.append(steps)
# View-specific roof colors and courtyard paths.
walks=[[ -138,1018,-108,1006,-96,983,-94,961,-83,950,-61,944,-39,940,-28,955,-15,979,-19,1009,-11,1020],[-187,865,-150,880,-115,880,-97,894,-94,922,-83,950],[-110,880,-112,856,-107,841],[-61,944,-72,927,-76,910,-95,894],[-95,922,-111,917,-119,898,-116,885],[-94,922,-77,910],[-94,961,-122,950,-149,946,-166,943],[-96,983,-107,1013,-119,1029],[-28,955,-11,951,13,957],[-190,892,-184,872,-167,854],[-153,936,-144,950,-120,953],[-87,932,-73,922,-57,929,-67,938,-87,932]]
D['paths5']=walks
dump('data/district.json',D)
exec(Path('../../buildings52/layout4.py').read_text('utf8').split('# Find street-level')[0])
exec(Path('../../buildings52/surf4.py').read_text('utf8').replace("surface4.rgba","surface5.rgba").replace("src=Path('../../buildings52/ground3.py').read_text('utf8')","src=Path('../../buildings52/ground3.py').read_text('utf8').replace('dddfc9','bcc9ab').replace('99cc78','8caf73').replace('c3d697','a7bb83').replace('b5cc99','a5b783')"))
exec(Path('../../buildings52/park4.py').read_text('utf8'))
exec(Path('../../buildings52/courts4.py').read_text('utf8'))

