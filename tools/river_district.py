"""Prepare the south-east supplement from the v37 scene, local Overpass
extract and province catalogue. No tiles, photos, keys or owner names in output.
Run node check-render.cjs --geometry on v37 and keep build/base37.json.
"""
import sys, math, json
import xml.etree.ElementTree as ET
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import Polygon, LineString, Point, box, shape
from shapely.affinity import translate,rotate
from region import batches, records

root=Path(__file__).resolve().parents[1]
def load(p):return json.loads((root/p).read_text(encoding='utf8'))
d=load('web/data/district.json')
s=load('build/base37.json')
b=s['b']
assert len(b)==35701 and len(s['r'])==3297
def project(u):
    return np.column_stack(((u[:,0]-d['lon'])*d['dx'],(d['lat']-u[:,1])*d['dy']))
def geom(i):return Polygon(np.reshape(b[i][8][:2*b[i][13]],(-1,2))).buffer(0)
def flat(a):return [round(float(v),2) for q in a for v in q]
def pack(p,name,kind,floors,H,lot,usage,stamp='',known=0,source=9):
    p=sh.orient_polygons(sh.set_precision(p,.01))
    pts=list(p.exterior.coords)[:-1]
    count=len(pts)
    for r in p.interiors:pts.extend(list(r.coords)[:-1])
    tris=[pts.index(v) for t in sh.constrained_delaunay_triangles(p).geoms for v in t.exterior.coords[:3]]
    rect=p.minimum_rotated_rectangle.exterior.coords
    u,v=max(zip(rect,rect[1:]),key=lambda q:math.dist(*q))
    length=math.dist(u,v)
    a=(math.atan2(v[1]-u[1],v[0]-u[0])+math.pi*.5)%math.pi-math.pi*.5
    return [kind,name,round(p.centroid.x,2),round(p.centroid.y,2),round(H,2),int(floors),source,known,
            flat(pts),tris,round(length,2),round(p.minimum_rotated_rectangle.area/length,2),round(a,5),count,lot,usage,stamp]
def parts(g,cls):
    if g.is_empty:return
    if isinstance(g,cls):yield g
    elif hasattr(g,'geoms'):
        for v in g.geoms:yield from parts(v,cls)
def block(x,z,w,h,a=0):
    return translate(rotate(box(-w/2,-h/2,w/2,h/2),a,origin=(0,0)),x,z)
area=box(-845,2163.69,-530,5440)
# Naver aerial and regular map observations, centred on Seodong-ro.
# Coordinates in local metres. Generalised, no unit-level accuracy.
custom=[]; forms=[]; features={}
def add(key,p,name,f,H,lot,kind='retail',usage='근린생활시설'):
    features[key]=len(custom)+len(b)
    custom.append(pack(p,name,kind,f,H,lot,usage))
    forms.append(p)
def apt(n,p,f,brand='익산풍경채어바니티',lot='마동 433'):
    add(brand+str(n),p,brand+' '+str(n)+'동',f,2.93*f+1.26,lot,'apartments','공동주택')
# L towers. Each reference is the outside corner of the elbow. Long wings
# face NNE and the short wings WNW. Floor labels from the map.
for j,(x,z,f) in enumerate([(-1285,2758,26),(-1243,2846,27),(-1199,2932,27),(-1164,3021,27),
                             (-1236,3056,27),(-1278,2974,27),(-1324,2885,27),(-1356,2801,26)]):
    L=47 if j not in (3,4) else 45
    a=Polygon([(0,0),(-38,0),(-38,-11.6),(-27,-11.6),(-27,-14.1),(-22,-14.1),(-22,-11.6),(-12,-11.6),
               (-12,-30),(-14.4,-30),(-14.4,-36),(-12,-36),(-12,-L),(0,-L)])
    apt(101+j,translate(rotate(a,27,origin=(0,0)),x,z),f)
for n,x,z,f in [(109,-1425,2789,25),(110,-1390,2877,25),(111,-1346,2963,25),(112,-1300,3052,26)]:
    a=box(-29,-6.4,29,6.4).union(box(-19,-9,-14,0)).union(box(13,-9,18,0))
    apt(n,translate(rotate(a,-26,origin=(0,0)),x,z),f)
add('gs',block(-1449,2827,51,8.8,63),'익산풍경채어바니티 상가2동',1,4.65,'마동 433')
add('cu',block(-1270,2787,39,9,62),'익산풍경채어바니티 상가1동',1,4.8,'마동 433')
add('kids',block(-1359,2928,38,13,-26),'익산풍경채어바니티 어린이집',1,4.6,'마동 433','school','노유자시설')
add('seniors',block(-1328,3007,26,12,-26),'익산풍경채어바니티 경로당',1,4.2,'마동 433','yes','노유자시설')
# Adjacent separate complex seen on the same pair of map views.
for j,(x,z,f) in enumerate([(-1468,3095,11),(-1433,3111,18),(-1384,3142,16),(-1357,3099,18),(-1403,3072,19)]):
    a=Polygon([(-17,-5),(3,-5),(3,-18),(14,-18),(14,5),(-17,5)])
    apt(j+101,translate(rotate(a,30,origin=(0,0)),x,z),f,'수도산코아루이지움','마동')
add('dongsan',block(-1193,3709,42,22,-5),'동산동 행정복지센터',3,13,'동산동 1000-1','civic','업무시설')
add('library',block(-1190,3759,36,34,6).difference(block(-1192,3756,11,15,6)),'유천도서관',3,13.6,'동산동','civic','교육연구시설')
add('books',block(-1143,3073,38,28,27),'수도산 장난감도서관',2,9.3,'금강동','civic','교육연구시설')
add('sport',block(-995,3046,39,38,0),'수도산스포츠센터',2,11,'금강동','civic','운동시설')
# Source mismatches are held out of the rendered scene, never erased from GIS.
district=Polygon([(-1483,2771),(-1284,2671),(-1106,2998),(-1319,3088)])
koaru=Polygon([(-1497,3088),(-1452,3032),(-1326,3091),(-1372,3165)])
athletic=box(-1056,3004,-791,3111)
reserve=Polygon([(-1217,3638),(-696,3576),(-705,3884),(-978,3973),(-1211,3814)])
retired=[]
for i,v in enumerate(b):
    x,z=v[2:4]
    if not (-1508<x<-680 and 2660<z<3990) or i in s['hidden']:continue
    if i==18313 or any(t.covers(Point(x,z)) for t in (district,koaru,athletic,reserve)) and v[5]<=4:
        retired.append(i)
# The old village lane through the apartment and older lot approaches
# were replaced by the visible entrance roads. Do not touch unrelated IDs.
orig=s['r']
edits={}
for i,(_,name,line,*_) in enumerate(orig):
    if len(line)<4:continue
    g=LineString(np.reshape(line,(-1,2)))
    if g.intersects(district.buffer(-6)) or g.intersects(koaru.buffer(-5)) or g.intersects(athletic.buffer(-7)):
        print('review',i,name,flat(g.coords)[:4],flat(g.coords)[-4:])
# Extract only new geometry to the east. Avoid duplicates along the seam.
osm=ET.parse(root/'build/iksan-south.osm')
points={e.get('id'):((float(e.get('lon'))-d['lon'])*d['dx'],(d['lat']-float(e.get('lat')))*d['dy']) for e in osm.findall('node')}
roads=[]
for w in osm.findall('way'):
    t={q.get('k'):q.get('v') for q in w.findall('tag')}
    if 'highway' not in t or t['highway'] in ('construction','proposed'):continue
    pts=[points[n.get('ref')] for n in w.findall('nd')]
    if len(pts)<2:continue
    for e in parts(LineString(pts).intersection(area),LineString):
        if e.length<1:continue
        if e.intersects(athletic.buffer(-7)):
            print('east field',w.get('id'),t.get('name'),flat(e.coords));continue
        lanes=t.get('lanes','')
        roads.append([t['highway'],t.get('name',''),flat(e.coords),int(lanes) if lanes.isdigit() else 0,int(t.get('oneway')=='yes'),0])
gis=[];held=0
around=[geom(i) for i,v in enumerate(b) if i not in s['hidden'] and -935<v[2]<-725 and 2070<v[3]<5500]
index=sh.STRtree(around)
for src in sorted((root/'jeonbuk').glob('*52140*urban*')):
    for entry in batches(records(src,b'',{'금강동','동산동','마동','신흥동','인화동2가'},False)):
        if not entry['geometry']:continue
        prop=entry['properties']
        g=sh.transform(shape(entry['geometry']),project)
        if not area.contains(g.centroid):continue
        for p in parts(g,Polygon):
            if p.area<8 or not area.contains(p.centroid):continue
            if not area.covers(p) or any(p.intersection(around[j]).area>2 for j in index.query(p)):continue
            if athletic.intersects(p) or reserve.contains(p.centroid):
                held+=1;continue
            a=prop['usage'];f=prop['floors'] or 1
            kind='industrial' if a in ('공장','창고시설') else 'school' if a=='교육연구시설' else 'retail' if '근린' in a else 'yes'
            if a=='공동주택' and f>7:kind='apartments'
            lot=prop['region'].split()[-1]+' '+prop['lot']
            name=prop['name'] if kind=='apartments' and '골드리버파크' in prop['name'] else ''
            gis.append(pack(p,name,kind,f,prop['height_m'] or (max(5.5,f*4.1) if kind=='industrial' else 3*f+.8),lot,a,prop['approved'],int(prop['floors'] or 0),
                            (6 if prop['floors'] else 8) if prop['height_m'] else (7 if prop['floors'] else 9)))
for i,g in enumerate(forms):
    for j,h in enumerate(forms[:i]):
        if g.intersection(h).area>0:print('conflict',i,j,round(g.intersection(h).area,1))
    u,w=g.centroid.coords[0]
    for j,v in enumerate(b):
        if abs(v[2]-u)>80 or abs(v[3]-w)>80 or j in s['hidden'] or j in retired:continue
        if g.intersection(geom(j)).area>1:print('old',i,j,round(g.intersection(geom(j)).area,1),v[1][:12])
print('summary',len(custom),len(gis),len(roads),held,len(retired))
# Withhold intersections rather than moving buildings or guessing detours.
lines=load('tools/riverside_lines.json')
lines.pop('unresolvedChannels')
exclude=set(retired).union(s['hidden'])
lots=[geom(i) for i,v in enumerate(b) if i not in exclude and -1750<v[2]<-300 and 2300<v[3]<4500]
lots.extend(Polygon(np.reshape(v[8][:2*v[13]],(-1,2))).buffer(0) for v in custom+gis)
idx=sh.STRtree(lots)
held_parts=[]
def clip(path,r,k,no):
    g=LineString(np.reshape(path,(-1,2)))
    near=idx.query(g,predicate='dwithin',distance=r)
    if not len(near):return [path]
    mask=sh.union_all(idx.geometries[near]).buffer(r+.02)
    visible=[flat(t.coords) for t in parts(g.difference(mask),LineString) if t.length>=5]
    held_parts.append([k,no,round(g.intersection(mask).length,1)])
    return visible
for k,r in [('fieldPaths',2),('summitTrails',1.65),('innerPaths',3.05)]:
    lines[k]=[a for n,p in enumerate(lines[k]) for a in clip(p,r,k,n)]
for i,a in enumerate(lines['garageLanes']):
    assert clip(a,4.25,'garage',i)==[a], 'Check garage portal'
lines['channels']=[[w,a] for i,(w,p) in enumerate(lines['channels']) for a in clip(p,w/2+3.9,'water',i)]
print('trimmed',held_parts)
scene=dict(lines=lines,heldParts=held_parts,ids=features,custom=len(custom),retired=retired,buildings=custom+gis,roads=roads,held=held)
(root/'web/riverData.js').write_text('// Generated by tools/river_district.py. No map images.\nconst riverSource='+json.dumps(scene,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
