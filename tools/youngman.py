"""Youngman Elementary. Manual observations in local metres, not imagery.
Reference origin is the SW corner of the 2024 GIS extension (unchanged).
Roof outlines in the aerial image are adjusted for relief displacement.
"""
from math import sin, cos, pi
from random import Random
import shapely as sh
from shapely.geometry import Point, Polygon, LineString
from shapely import affinity

ID=35586
A=.308
X,Z=-4977.7223833606695,1611.0866325058805
C,S=cos(A),sin(A)
def pt(u,v):
    return round(X+C*u-S*v,3),round(Z+S*u+C*v,3)
def flat(*coords):
    return [d for uv in coords for d in pt(*uv)]
def local(x,z):
    return (x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S
def plan(b):
    assert b[14]=='장신리 1129' and b[8][:2]==[X,Z]
    # Join the east classroom bar, west hall and connecting spine to
    # the original polygon; retain the parcel record and pick index.
    clips=[sh.box(1,-56,24,-22),sh.box(18,-45,36,-10),
           sh.box(1,-15,21,-9),sh.box(22,-56,80,-41),
           sh.box(42,-57.3,48,-55),sh.box(60,-57.3,79,-55)]
    m=affinity.affine_transform(sh.union_all(clips),[C,-S,S,C,X,Z])
    existing=Polygon(list(zip(b[8][::2],b[8][1::2])))
    g=sh.orient_polygons(existing.union(m))
    assert g.is_valid and g.covers(existing) and not g.interiors
    points=list(g.exterior.coords)[:-1]
    ix={p:i for i,p in enumerate(points)}
    tris=[ix[p] for t in sh.constrained_delaunay_triangles(g).geoms for p in list(t.exterior.coords)[:-1]]
    return dict(id=ID,extension=b[8],origin=[X,Z],angle=A,points=[v for p in points for v in p],tri=tris,
                name='영만초등학교',outline=flat((-7,-69),(98,-69),(98,10),(-7,10)),
                field=[*pt(68.8,-19),36.6,32.2,A+pi/2,'sand'])
def street(scene,align):
    a=scene['r'][2983]
    assert a[1]=='선화로4길'
    align[2983]=a[2][:2]+flat((158,-73),(105,-74),(62,-74),(44,-73.4),(19,-75),(9,-76))+a[2][-2:]
    return flat((105,-110),(105,-74),(105,-29))
def gardens(trees,parking,bays,rd,idx,slab):
    # Clear only the old procedural ornaments within the mapped school.
    def inside(p):
        u,v=local(*p[:2])
        return -9<u<100 and -84<v<11
    trees[:]=[p for p in trees if not inside(p)]
    for n in range(6):
        x,z=pt(40,-34+2.75*n)
        g=slab(x,z,5.1,2.6,A)
        assert not any(t.query(g,predicate='intersects').size for t in (rd,idx))
        bays.append([x,z,round(A+pi/2,5)])
        if n not in (1,4):parking.append([x,z,A,[2,3,1,0,3,5][n]])
    # Short parking rows follow the visible aisles opposite the gate.
    for r,(first,z,n) in enumerate([(8,-94,17),(119,-93,12),(111,-63,16)]):
        for j in range(n):
            u=first+2.8*j
            x,v=pt(u,z)
            g=slab(x,v,2.73,5.35,A)
            if any(t.query(g,predicate='intersects').size for t in (rd,idx)):continue
            bays.append([x,v,A])
            if (j*7+r*3)%10<7:parking.append([x,v,round(A+pi/2,5),(j*3+r)%13])
    trees[:]=[p for p in trees if not any(abs(u-f)<w and abs(v-z)<6.1
               for u,v in [local(*p[:2])] for f,z,w in [(30,-92,25),(135,-91,19),(134,-62,27)])]
    rng=Random(1129)
    def tree(u,v,r):
        x,z=pt(u,v)
        if any(t.query(Point(x,z),predicate='dwithin',distance=d).size for t,d in ((idx,r*.73),(rd,1.7))):return
        trees.append([x,z,round(r,2)])
    for v in range(-79,11,5):
        for u in range(-63,-8,5):
            if (u+52+.23*v)**2<14 or rng.random()<.13:continue
            tree(u+rng.uniform(-1.5,1.5),v+rng.uniform(-1.6,1.6),rng.uniform(3,5.2))
    for u in range(1,97,5):
        tree(u,9+rng.uniform(-.65,.65),rng.uniform(2.2,3.1))
        if 9<u<31 or u>79:tree(u,-82.4,2.6)
    for v in range(-59,3,5):tree(96,v,2.6)
    for u in range(53,91,5):tree(u,-39,1.85)
