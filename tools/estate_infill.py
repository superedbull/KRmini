"""Build supplemental Iksan models in local metric coordinates.

Run from repo root with Python 3.10+ and Shapely 2.1+. Only design parameters
and the supplemental models are shipped. No imagery or services required.
"""
import json
from math import sin, cos, atan2, hypot
from pathlib import Path
import shapely as sh
from shapely.geometry import Polygon, LineString, Point
from shapely.affinity import rotate, translate

rows = []
areas = []
def rect(x,z,L,W,angle=0):
    return translate(rotate(sh.box(-L/2,-W/2,L/2,W/2),angle,use_radians=True),x,z)

def wing(x,z,u,v,w):
    return rect((x+u)/2,(z+v)/2,hypot(u-x,v-z),w,atan2(v-z,u-x))

def start(name,lot,anchor,origin,outline):
    global site,point
    def point(x,z):
        return (round(origin[0]+(x-anchor[0])/2,2),round(origin[1]+(z-anchor[1])/2,2))
    site=dict(name=name,lot=lot,outline=flat(outline),lanes=[],walks=[],beds=[],bays=[],trees=[])
    areas.append(site)

def flat(points):
    return [q for u,v in zip(points[::2],points[1::2]) for q in point(u,v)]

def block(num,floors,*parts):
    p=sh.union_all(parts).simplify(.6,preserve_topology=True)
    assert p.geom_type=='Polygon' and p.is_valid and not p.interiors,num
    p=sh.orient_polygons(Polygon([point(x,z) for x,z in p.exterior.coords]))
    coords=list(p.exterior.coords)[:-1]
    tris=[]
    for t in sh.constrained_delaunay_triangles(p).geoms:
        tris.extend(coords.index(q) for q in list(sh.orient_polygons(t,exterior_cw=True).exterior.coords)[:3])
    assert len(tris)==3*(len(coords)-2)
    m=list(p.minimum_rotated_rectangle.exterior.coords)
    edges=[(hypot(x-u,z-v),atan2(v-z,u-x)) for (x,z),(u,v) in zip(m,m[1:])]
    length,angle=max(edges)
    dep=min(edges)[0]
    high=round(floors*(3.03 if floors>28 else 2.86)+1.25,2)
    rows.append(['apartments',site['name']+' '+str(num)+'동',round(p.centroid.x,2),round(p.centroid.y,2),high,floors,6,0,
                 [v for pair in coords for v in pair],tris,round(length,2),round(dep,2),round(angle,5),len(coords),site['lot'],'공동주택',''])

def lane(*p):site['lanes'].append(flat(p))
def walk(*p):site['walks'].append(flat(p))
def bed(*p):site['beds'].append(flat(p))
def park(*p):site['bays'].append(flat(p))

# Two existing outlines (202 and 203) are restored in place at runtime.
D=(-1697.74,3579.14)
start('그린팰리스','동산동 1139',(621,485),D,
      [115,536,163,430,259,369,403,351,524,336,548,431,566,556,554,574,465,596,337,739,242,663,137,589])
block(201,15,wing(457,489,491,517,23),wing(492,518,524,477,24),rect(493,514,44,22,-.13))
for no,x,z,n,f in [(204,204,450,104,15),(205,170,527,51,15),(206,281,526,99,15),(207,357,601,99,15),(208,335,704,49,15),(209,426,662,99,13)]:
    a=-.68 if no<206 else -.835
    parts=[rect(x,z,n,23,a)]
    for t in ([-.25,.25] if n>70 else [0]):
        parts.append(rect(x+n*t*cos(a)+12*sin(a),z+n*t*sin(a)-12*cos(a),11,9,a))
    block(no,f,*parts)
block(210,3,Polygon([(425,560),(432,529),(472,538),(513,534),(550,522),(562,552),(520,570),(472,574)]))
lane(211,589,230,612,261,635,303,664,337,660,369,642)
lane(414,441,462,440,517,447)
walk(285,422,302,389,299,356,391,345,424,361,529,346,541,436,506,465,458,462,419,484,399,538,370,548,331,527,325,489,342,468,395,464,420,444,349,455,321,463,280,427)
walk(206,599,220,559,248,511,290,470,333,463,360,485,383,516,359,533,333,527,318,510,270,561,243,609)
bed(331,482,358,464,397,471,420,499,406,535,368,546,334,522)
bed(135,550,180,569,175,599,141,578)
park(168,506,244,445);park(177,556,181,593);park(271,578,311,536)
park(282,612,331,559);park(356,657,394,617);park(248,643,299,692)
park(398,375,402,422);park(437,457,512,463)
start('동산여울휴먼시아 3단지','동산동 1140',(621,485),D,
      [559,339,600,320,697,352,724,595,581,605,566,549,565,464])
for no,x,z in [(301,605,377),(302,618,481),(303,630,579)]:
    if no==302:
        # 302's west wing coincides with the recorded community centre at its base.
        block(no,15,Polygon([(588,474),(657,466),(660,481),(681,455),(697,467),(673,503),(661,498),(659,491),(590,499)]))
    else:
        block(no,15,rect(x,z,73,23,-.117),wing(x+30,z+7,x+68,z-32,24),rect(x+18,z-11,12,10,-.117))
lane(559,413,621,406,643,409);lane(575,525,648,518)
park(582,418,632,412);park(574,349,621,343);park(586,542,636,536)
walk(586,456,656,449,687,442,706,456,712,517,660,531,611,547,592,544)
# Maximum at each main volume. Lower terraces are not measured.
start('수도산 광신프로그레스','동산동 1148',(621,485),D,
      [691,104,992,69,1010,305,709,338])
block(101,19,rect(771,286,96,21,-.113),wing(820,295,854,254,24),rect(822,285,24,35,-.86),rect(758,275,13,10,-.11))
block(102,18,rect(907,258,65,22,-.11),wing(949,216,952,266,22),rect(950,266,35,22,.63))
block(103,28,rect(857,200,22,64,-.117),rect(868,200,10,12,-.117))
for no,x,z,f in [(104,766,164,20),(105,918,128,17)]:
    block(no,f,rect(x,z,120,22,-.115),*[rect(x+i,z-i*.115-12,11,12,-.115) for i in [-39,24]])
lane(682,138,719,133,772,126,826,119,841,125,840,155)
lane(959,329,956,306,918,306,887,300);lane(998,91,970,89,889,97)
walk(724,211,751,190,820,187,828,236,765,246,761,205,807,197,823,229,771,235,727,259)
bed(774,204,803,193,815,220,784,225)
park(702,119,747,113);park(972,157,978,214)
start('익산인화행복주택','인화동2가 109-2',(601,305),(-2688.80,3871.13),
      [77,392,111,269,247,298,251,272,421,306,502,331,487,415,464,482])
for no,x,z in [(101,358,298),(104,418,414)]:
    block(no,20,rect(x,z,71,24,.202),rect(x-4,z+11,12,11,.202),rect(x-20,z-11,9,8,.202))
for no,x,z in [(102,144,321),(103,238,397)]:
    block(no,20,rect(x,z,53,24,.20),rect(x+12,z-16,24,42,.20),rect(x-4,z-7,20,23,.20))
lane(520,398,485,391,386,369,366,376,350,435,333,436,286,425,258,432,209,421,185,407,116,393,108,385,113,357,122,354,185,367,196,373,187,407)
lane(348,435,459,456)
lane(189,406,201,365);lane(340,436,331,392);lane(351,429,340,392,296,384,288,391,280,424)
lane(369,372,303,355,285,315,206,299,177,349,172,364)
walk(174,276,210,284,232,260,278,267,286,293,254,282,229,306,206,320,211,344,255,350,281,346,305,321,342,331,417,348,460,360,463,343,420,328,403,328,396,342,295,319,273,313,204,308)
bed(221,308,271,317,261,345,211,334)
bed(152,216,232,241,362,267,436,286,430,243,162,181)
park(110,405,179,418);park(126,366,177,377);park(203,434,267,446);park(285,442,347,455)
park(304,399,328,404);park(299,370,342,379);park(204,368,209,392)
park(378,384,433,396);park(426,364,466,373);park(384,427,380,409)
start('익산자이 그랜드파크','마동 434',(811,185),(-1674.58,2305.92),
      [94,95,283,7,356,4,799,313,669,510,589,539,455,539,415,676,350,684,272,628,324,336,166,221])
for no,x,z in [(101,420,196),(102,565,304),(103,702,405),(104,572,471),(105,369,629),(106,371,477),(107,390,338),(109,223,155)]:
    a=-.941
    length=90 if no in [101,102,103] else 98
    block(no,36 if no==103 else 38,rect(x-20,z-5,62,24,.63),wing(x-5,z-2,x-5+cos(a)*length,z-2+sin(a)*length,24),rect(x-11,z-22,27,20,.63),rect(x+23,z-56,12,29,.63))
block(108,38,rect(264,245,139,24,.611),rect(238,219,20,24,.611),rect(298,258,21,24,.611))
lane(698,205,673,246,650,252,628,246);lane(450,746,415,693,397,680,375,685,351,665,312,651,289,625,294,587)
walk(302,149,318,113,345,100,362,135,331,191,299,180,285,153,268,184,323,238,350,220,378,254,320,333,316,384,298,436,300,479,363,516,400,513,421,476,486,386,508,314,476,278,481,247,446,219,409,236,384,229,344,203,302,149)
walk(307,425,282,505,282,609,307,641,391,661,432,587,461,549,501,528,580,526,628,515,679,451,645,420,599,501,542,515,469,520,421,487,390,515,321,526,302,502)
bed(290,149,309,126,342,134,355,151,331,175,310,170)
bed(293,535,312,513,345,531,335,558,304,552)
bed(593,492,624,444,651,453,632,499,607,511)
park(314,48,354,74);park(332,33,364,56)

# Export only design geometry. Keep the IDs of all previously deployed models.
rows.sort(key=lambda r: (next(i for i,s in enumerate(areas) if s['lot']==r[14]),r[1]))
for r in rows:
    p=Polygon(list(zip(r[8][::2],r[8][1::2])))
    for t in rows:
        if r is t:continue
        assert p.intersection(Polygon(list(zip(t[8][::2],t[8][1::2])))).area<.001
for area in areas:
    for kind,margin in [('lanes',3.4),('walks',1.55)]:
        for path in area[kind]:
            line=LineString(list(zip(path[::2],path[1::2])))
            for r in rows:
                assert line.distance(Polygon(list(zip(r[8][::2],r[8][1::2]))))>=margin,(area['name'],kind,r[1])
    del area['trees']
payload=lambda value:json.dumps(value,ensure_ascii=False,separators=(',',':'))
Path('web/estateGeometry.js').write_text(
    '// Generated by tools/estate_infill.py. Approximate local geometry, not survey measurements.\n'
    +'const estateShapes=[\n'+',\n'.join(map(payload,rows))+'\n]\n'
    +'const estateYards=[\n'+',\n'.join(map(payload,areas))+'\n]\n',
    encoding='utf8',newline='\n')
