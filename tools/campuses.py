"""Build campus layouts. Retain field provenance and clip suggested paths against solids."""
import json,math,sys
from pathlib import Path
import shapely as sh
from shapely import affinity as af
from shapely.geometry import Polygon,Point,box,LineString
from shapely.ops import nearest_points
import numpy as np
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1]) if len(sys.argv)>1 else root/'web'
def load(n):return json.loads((dest/'data'/n).read_text('utf8'))
D=load('district.json')
S=load('south.json')
def coords(a):return list(zip(a[::2],a[1::2]))
def flat(g):return [round(v,2) for p in g for v in p]
def rect(x,z,w,h,a):return af.rotate(box(x-w/2,z-h/2,x+w/2,z+h/2),a,(x,z),use_radians=True)
def poly(b):return Polygon(coords(b[8][:b[13]*2])).buffer(0)
def axis(g):
    a,b,c,*_=g.minimum_rotated_rectangle.exterior.coords
    if math.dist(a,b)<math.dist(b,c):a,b=b,c
    return math.atan2(b[1]-a[1],b[0]-a[0]),max(math.dist(a,b),1)
def location(b):return b[2],b[3]
bs=D['buildings']+S['buildings']+list(S['replace'].values())
tree=sh.STRtree([poly(b) for b in bs])
out=[]
# Approximate interpretations of visible layout, not image exports or surveyed boundaries.
# centre, playing field dimensions, orientation, surface, approach waypoints
manual=[
 ('이리동산초등학교','동산동 220',[-2016,3370,73,48,1.452,'turf'],[[-2074,3329,-2054,3328,-1975,3320],[-2054,3328,-2045,3414,-1975,3406,-1980,3321]]),
 ('익산지원중학교','마동 291-3',[-2222,2483,64,35,1.51,'sand'],[[-2174,2439,-2193,2441,-2193,2446,-2244,2449,-2241,2519],[-2193,2446,-2190,2513,-2228,2517]]),
 ('이리초등학교','마동 260-2',[-2406,2479,65,34,-.084,'clay'],[[-2321,2425,-2357,2429,-2355,2453,-2439,2460],[-2355,2453,-2350,2495,-2377,2504]]),
 ('이일여자고등학교','인화동1가 2-42',[-3302,2994,68,41,-1.089,'sand'],[[-3226,2920,-3246,2968,-3299,3070,-3337,3038],[-3351,2975,-3301,2936,-3260,2956]]),
 ('이리중앙초등학교','갈산동 47',[-3100,2855,64,44,-1.25,'track'],[[-3196,2917,-3166,2880,-3135,2809,-3056,2828]]),
 ('이리동중학교','동산동 1062',[-1483,3221,88,49,.567,'turf'],[[-1517,3288,-1550,3264,-1521,3205,-1497,3170,-1408,3222],[-1432,3208,-1462,3257]]),
 ('이리동남초등학교','동산동 140-1',[-1386,3435,53,23,1.489,'sand'],[[-1420,3409,-1403,3407,-1406,3394,-1326,3386],[-1403,3407,-1398,3471,-1321,3463]])]
def add(title,lot,area,field,ways,source):
    nearby=[int(i) for i in tree.query(area) if area.contains(Point(*location(bs[i]))) or (lot and bs[i][14]==lot)]
    valid=[i for i in nearby if (not lot or bs[i][14]==lot)and bs[i][10]>10 and bs[i][0]!='apartments']
    if not valid:return
    # Require an educational use or a name that corroborates the site.
    valid=[i for i in valid if (source=='school-boundary' and bs[i][0]=='yes' and bs[i][5]>=2) or bs[i][0]=='school' or '학교'in bs[i][1] or '강당'in bs[i][1] or '체육관'in bs[i][1]]
    if not valid:return
    main=max(valid,key=lambda i:tree.geometries[i].area*max(1,bs[i][5])*(.06 if any(k in bs[i][1] for k in ['강당','체육관','기숙사']) else 1))
    reach=area.buffer(3)
    solids=sh.union_all([tree.geometries[i] for i in tree.query(reach) if reach.intersects(tree.geometries[i])])
    roads=[LineString(coords(r[2])) for r in D['roads']+S['roads'] if r[0] not in ('footway','steps','path','pedestrian') and any(reach.contains(Point(*p)) for p in coords(r[2]))]
    clear=area.buffer(-1).difference(solids.buffer(1.6))
    if field is None:
        pitches=[Polygon(coords(r[2])).buffer(0) for r in D['areas'] if r[0]=='pitch' and area.contains(Polygon(coords(r[2])).centroid)]
        if pitches:
            g=max(pitches,key=lambda q:q.area);a,l=axis(g)
            field=[g.centroid.x,g.centroid.y,l*.92,g.area/l*.92,a,'turf'];source='osm-pitch'
        else:
            if roads:clear=clear.difference(sh.union_all(roads).buffer(2))
            a,_=axis(tree.geometries[main]);u,v,x,z=clear.bounds
            X,Z=np.meshgrid(np.arange(u,x,4),np.arange(v,z,4))
            inside=sh.contains_xy(clear,X,Z)
            centres=np.stack([X[inside],Z[inside]],axis=1)
            if not len(centres):return
            distances=sh.distance(sh.points(centres),clear.boundary)
            options=centres[np.argsort(-distances)[:24]]
            sh.prepare(clear)
            for l in range(90,24,-4):
                for (x,z) in options:
                    for angle in (a,a+math.pi/2):
                        if clear.contains(rect(x,z,l,l*.58,angle)):
                            field=[x,z,l,l*.58,angle,'sand'];break
                    if field:break
                if field:break
    pitch=Polygon()
    if field:
        x,z,w,h,a,type_=field
        for _ in range(12):
            pitch=rect(x,z,w,h,a)
            if pitch.distance(solids)>1.2:break
            w*=.93;h*=.93
        if pitch.distance(solids)<1.2 or w<20:field=None;pitch=Polygon()
        else:field=[round(x,2),round(z,2),round(w,2),round(h,2),round(a,5),type_]
    if not ways and field:
        p,q=nearest_points(area.boundary,pitch)
        ways=[flat([p.coords[0],q.coords[0]])]
        # Approximate the open path beside the pitch only where the school
        # boundary and clearances allow. Do not label this as an observed drive.
        ring=rect(x,z,w+10,h+10,a)
        for side in sh.get_parts(ring.exterior.intersection(area.buffer(-2.5))):
            if side.length>14:ways.append(flat(side.coords))
    paths=[]
    avoid=solids.buffer(2.29).union(pitch.buffer(1.95))
    for way in ways:
        for part in sh.get_parts(LineString(coords(way)).difference(avoid)):
            if part.length>6:paths.append(flat(part.coords))
    # Geometry keyed by centroid, independent of the runtime building order.
    # Trees indicate modeled shade, not a survey of individual trunks.
    trees=[]
    if source=='sky-layout':
        obstacle=sh.union_all([solids,pitch.buffer(2)]+[g.buffer(5) for g in roads]+[LineString(coords(w)).buffer(2.7) for w in paths])
        for arc in sh.get_parts(area.buffer(-3)):
            ring=arc.exterior
            for dist in range(4,int(ring.length),7):
                p=ring.interpolate(dist)
                if obstacle.distance(p)>2.4:trees.append([round(p.x,2),round(p.y,2),round(1.8+dist%6*.18,2)])
    out.append([title,source,flat(area.exterior.coords),[list(location(bs[i]))for i in [main]+[v for v in valid if v!=main]],field,paths,trees])
for name,lot,field,ways in manual:
    gs=[tree.geometries[j] for j,b in enumerate(bs) if b[14]==lot]
    area=sh.union_all(gs+[rect(*field[:5])]).convex_hull.buffer(7,quad_segs=2)
    add(name,lot,area,field,ways,'sky-layout')
for r in D['areas']:
    if r[0]!='school' or r[1]=='운동장':continue
    g=Polygon(coords(r[2])).buffer(0)
    name={'이리 영동 중학교':'이리영등중학교','부송초등학교':'이리부송초등학교','부송중학교':'익산부송중학교'}.get(r[1],r[1])
    if not name:
        if g.centroid.y>1250:name='전북기계공업고등학교'
        elif g.centroid.y<900:name='남성중·고등학교'
        else:continue
    add(name,None,g,None,[],'school-boundary')
for name,lot in [('이리여자고등학교','남중동 201-5'),('이리고등학교','남중동 218-1'),('이리남창초등학교','남중동 252-2'),('이리서초등학교','남중동 458-7'),('원광보건고등학교','모현동1가 520'),('이리중학교','평화동 169'),('이리동북초등학교','영등동 260-5')]:
    gs=[tree.geometries[j] for j,b in enumerate(bs) if b[14]==lot]
    if gs:add(name,lot,sh.union_all(gs).convex_hull.buffer(3,quad_segs=2),None,[],'register-only')
(dest/'campuses.js').write_text('// Generated with tools/campuses.py. See the source tag for each layout.\nconst campusPlans='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8',newline='\n')
print(len(out),'campuses',sum(len(x[3])for x in out),'wings',sum(bool(x[4]) for x in out),'fields',sum(len(x[5])for x in out),'lanes')
for name,source,area,parts,field,paths,trees in out:print(name,len(parts),field[2:4] if field else '-',len(paths))
