"""Hand-reviewed Baesan, Jangsin and Mohyeon plans. Run with --baseline
from web/check-render.cjs first. No imagery or service API responses included.
Coordinates in Mini Iksan local metres, x east, z south. Surveyed storey
maxima, not measured elevations. See BAESAN.md for sources and tolerances.
"""
from pathlib import Path
from math import atan2, cos, sin, hypot
import json
import shapely as sh
from shapely.geometry import box, Polygon, Point, LineString
from shapely.affinity import rotate
root=Path(__file__).resolve().parents[1]
data=root/'web/data'
scene=json.loads((root/'build/before29.json').read_text('utf8'))
B=scene['b']
assert len(B)==35610 and B[31916][14]=='모현동2가 577'
def polygon(b):
    return Polygon(list(zip(b[8][::2],b[8][1::2]))[:b[13]]).buffer(0)
old=[polygon(b) if j not in scene['hidden'] else Polygon() for j,b in enumerate(B)]
index=sh.STRtree(old)
def slab(x,z,w,h,a):
    return rotate(box(x-w/2,z-h/2,x+w/2,z+h/2),a,origin=(x,z),use_radians=True)
def plan(x,z,w,d,a,shape):
    def rect(u,v,l,h,r=0):
        return slab(x+u*cos(a)-v*sin(a),z+v*cos(a)+u*sin(a),l,h,a+r)
    if shape=='school':
        parts=[rect(0,-18,49,12),rect(0,18,56,14),rect(12,0,12,39)]
    elif shape=='ubless':
        parts=[rect(0,0,45,15),rect(-16,-10,14,20,.55),rect(-16,10,14,20,-.55),
               rect(6,-8,10,6),rect(6,8,10,6)]
    elif shape=='fork':
        parts=[rect(0,1,12,13),rect(-10,-2,15,11,.76),rect(10,-2,15,11,-.76),rect(0,9,12,10)]
    elif shape=='L':
        parts=[rect(0,2,w,12),rect(-w/2+6,-5,12,15)]
    elif shape=='retail':
        parts=[rect(0,0,w,d)]
    else:
        parts=[rect(0,0,w,d)]
        for u in ([-w*.25,w*.25] if w>=35 else [0]):
            parts.extend([rect(u,-d*.5,5.3,3.8),rect(u,d*.5,7.2,1.45)])
    return sh.orient_polygons(sh.union_all(parts).simplify(.08))
new=[];shops=[];styles={};regions=[];traces=[]
def add(name,lot,x,z,f,w,d,a,shape,signs=()):
    g=plan(x,z,w,d,a,shape)
    assert g.is_valid and not g.interiors
    pts=list(g.exterior.coords)[:-1]
    ix={v:i for i,v in enumerate(pts)}
    tri=[ix[v] for t in sh.constrained_delaunay_triangles(g).geoms for v in list(t.exterior.coords)[:3]]
    school=lot=='모현동2가 636'
    shop=shape=='retail' or school
    if signs:
        edges=list(zip(pts,pts[1:]+pts[:1]))
        k=max(range(len(pts)),key=lambda k:hypot(edges[k][0][0]-edges[k][1][0],edges[k][0][1]-edges[k][1][1])*(1.1 if edges[k][1][0]<edges[k][0][0] else 1))
        shops.append([len(new),k,list(signs)])
    new.append(['school' if school else 'retail' if shop else 'apartments',name,round(g.centroid.x,2),round(g.centroid.y,2),
                round(f*(3.88 if shop else 2.91)+1.24,2),f,10,0 if shop else f,
                [round(v,2) for p in pts for v in p],tri,w,d,round(a,4),len(pts),lot,'교육연구시설' if school else '근린생활시설' if shop else '공동주택',''])
def estate(lot,name,profile,palette,logo,first,rows):
    assert not any(b[14]==lot for b in B)
    styles[lot]=[name,profile,palette,logo]
    for i,(x,z,f,w,*options) in enumerate(rows):
        a=options[0] if options else .385
        kind=options[1] if len(options)>1 else 'bar'
        add(name+' '+str(first+i)+'동',lot,x,z,f,w,11.7 if '장신' in name else 12.8,a,kind)
# Storey maxima are listed in ascending block order. The two blocks at the
# entrance to Jeil and the small towers at Jangsin have separate footprints.
estate('모현동2가 673','배산사랑으로부영 2차','westPanel','edecea 9c8578 bdac96 776d66 806b64 5b423e','booyoung',201,[
 (-4464,756,23,50),(-4600,764,23,49),(-4548,783,23,49),(-4492,828,21,50),
 (-4636,831,21,49),(-4583,851,21,49),(-4520,890,19,50),(-4656,902,20,49),
 (-4595,925,20,48),(-4545,951,17,43)])
estate('모현동2가 674','배산휴먼시아 4단지','frame','e8e6df c3bbb0 9ba99e 86827a 667a72 425553','휴먼시아',401,[
 (-4462,965,18,44),(-4440,906,18,41),(-4416,846,18,41),(-4386,789,17,45),
 (-4356,841,19,29,-1.18,'L'),(-4276,882,15,47),(-4340,888,19,28,-1.18,'L'),
 (-4298,928,15,47),(-4400,947,19,29,-1.18,'L'),(-4314,983,15,56),
 (-4375,994,19,29,-1.18,'L'),(-4336,1033,15,56)])
estate('모현동2가 675','배산제일오투그란데','westPanel','ecebe6 657485 384856 7e7770 c9c7bf 2b475d','o2',101,[
 (-4775,1101,18,55),(-4736,1040,23,57),(-4706,964,23,58),(-4723,1123,20,55),
 (-4690,1057,23,28),(-4663,981,23,28),(-4647,1160,20,69),(-4650,1085,23,28),
 (-4621,1007,23,28),(-4609,1101,18,55),(-4584,1039,23,56)])
estate('모현동1가 812','배산사랑으로부영 1차','westPanel','e9e9e8 804957 63677b 776c66 b6b1a6 493846','booyoung',101,[
 (-4503,1051,21,49),(-4453,1071,23,49),(-4394,1099,23,46),(-4349,1117,21,43),
 (-4534,1125,21,49),(-4486,1145,23,49),(-4430,1169,23,45),(-4380,1191,23,43),
 (-4567,1203,20,48),(-4516,1223,23,46),(-4458,1247,23,46),(-4413,1266,23,44)])
lh='e8e6de b5b3a6 809894 817872 687d76 375e76'
estate('장신리 1126','장신휴먼시아 3단지','frame',lh,'휴먼시아',301,[
 (-4754,1322,15,39,.46),(-4782,1366,15,38,.46),(-4837,1354,15,27,-.50,'L'),
 (-4813,1303,15,24,-.50,'L'),(-4787,1253,14,46,.46),(-4763,1204,14,46,.46),(-4708,1234,15,39,.46)])
estate('장신리 1127','장신휴먼시아 2단지','frame',lh,'휴먼시아',201,[
 (-4919,1519,15,50,.31),(-4892,1471,15,55,.31),(-4867,1419,15,52,.31),
 (-4801,1444,15,21,-.54,'L'),(-4804,1493,15,21,-.54,'L'),(-4816,1553,15,41,.31)])
estate('장신리 1130','장신휴먼시아 1단지','frame',lh,'휴먼시아',101,[
 (-4844,1645,15,50,.30),(-4859,1698,15,49,.30),(-4924,1735,15,26,-.52,'L'),
 (-4872,1756,15,24,-.52,'L'),(-4936,1788,15,24,-.52,'L'),(-5004,1756,14,47,.30),
 (-4987,1709,14,48,.30),(-4976,1661,14,45,.30)])
estate('모현동1가 957','모현오투그란데 프리미어','westV','ecece6 838d96 566772 756e69 c5c8c3 224c73','o2',201,[
 (-4649,1726,22,36,.15,'fork'),(-4605,1770,20,36,.08,'fork'),(-4560,1834,20,36,.08,'fork'),
 (-4535,1797,22,35,-.88),(-4542,1762,18,39,.78)])
estate('모현동1가 960','모현이지움 골든뷰','westCorner','eeece5 a89c92 767c82 706760 c9c9c3 443d39','이지움',101,[
 (-4729,1877,28,25,-1.83,'L'),(-4672,1873,22,59,.14),(-4610,1888,13,57,.12)])
assert len(new)==74

# Attached shops and community facilities. Heights and signs per facade
# are estimates. Only the occupants identified on the map are labelled.
for name,lot,x,z,f,w,d,a,sign in [
 ('배산부영 2차 상가','모현동2가 673',-4527,730,2,38,14,-1.18,['BBQ']),
 ('배산휴먼시아 4단지 상가','모현동2가 674',-4306,811,2,31,14,-1.19,['CU']),
 ('배산제일오투그란데 상가','모현동2가 675',-4612,987,3,39,10,.385,['CU','참조은과일']),
 ('배산부영 1차 상가','모현동1가 812',-4376,1075,3,73,14,.385,['코사마트','또래오래','고봉민김밥인']),
 ('장신휴먼시아 3단지 상가','장신리 1126',-4721,1299,1,17,9,.46,[]),
 ('장신휴먼시아 2단지 상가','장신리 1127',-4862,1543,1,17,10,.31,['GS25']),
 ('장신휴먼시아 1단지 상가','장신리 1130',-4819,1612,1,37,12,.31,['박가네 우리고기정육점']),
 ('모현이지움 상가','모현동1가 960',-4696,1839,1,30,11,.12,[]),
 ('배산제일오투그란데 관리동','모현동2가 675',-4720,1003,2,37,12,.385,[]),
 ('다목적 모현체육관','모현동1가 877',-4475,1344,2,34,28,.318,[]),
 ('배산휴먼시아 4단지 관리동','모현동2가 674',-4387,902,2,21,12,-1.18,[]),
 ('장신휴먼시아 3단지 관리동','장신리 1126',-4769,1343,1,18,9,.46,[]),
 ('장신휴먼시아 1단지 관리동','장신리 1130',-4913,1679,1,19,10,-1.26,[])]:
    add(name,lot,x,z,f,w,d,a,'retail',sign)
# Immediately north of the crossing at the west mouth. Two mirrored wings
# on one site. Do not interpret the floor count as a surveyed height.
estate('모현동1가 962','유블레스 랜드마크 47','westCorner','eeeae2 6f8795 495e78 645e57 d1cec1 26435e','유블레스',101,[
 (-3911,2257,47,45,.31,'ubless'),(-3862,2273,47,45,3.45159,'ubless')])
add('익산가온초등학교','모현동2가 636',-4336,633,4,56,49,.304,'school')
add('익산가온초등학교 체육관','모현동2가 636',-4286,627,2,22,36,.304,'retail')
# Site boundaries follow the perimeter streets. Suppress legacy house
# records only in visually confirmed redevelopment or widened-road areas.
def region(flat):
    regions.append(Polygon(list(zip(flat[::2],flat[1::2]))))
region([-4615,709,-4397,786,-4495,1030,-4731,898])
region([-4735,905,-4498,1003,-4591,1234,-4824,1111])
region([-4630,962,-4302,1093,-4363,1324,-4600,1240])
region([-4775,1170,-4666,1226,-4749,1393,-4754,1484,-4775,1593,-4950,1535])
region([-5005,1627,-4870,1659,-4843,1589,-4803,1605,-4861,1822,-5040,1768])
region([-4669,1706,-4625,1678,-4606,1713,-4561,1724,-4549,1697,-4504,1720,-4522,1855,-4571,1866,-4610,1817,-4682,1744])
region([-4734,1845,-4705,1828,-4660,1831,-4583,1867,-4558,1914,-4717,1900,-4743,1888])
region([-3957,2289,-3935,2220,-3821,2258,-3837,2321,-3845,2357,-3958,2321])
# Clipped to public roadways visible on the orthophoto, not the frontage.
def bed(flat,w):
    regions.append(LineString(zip(flat[::2],flat[1::2])).buffer(w/2,cap_style='flat'))
# The west roundabout and the two roadways beyond the mouth.
bed([-3962,2300,-3850,2337],25)
bed([-3955,2271,-3971,2324],21)
bed([-4180,2225,-4062,2268,-4005,2285,-3934,2308],29)
bed([-5080,1765,-4932,1841,-4770,1930,-4658,1985,-4483,2080],24)
# New access lines in the same local frame. No obstacle-following offsets.
align={
 2861:[-4710.65,1183.69,-4702,1156,-4689,1148,-4680,1137,-4679,1112,-4672,1066,-4639,974,-4611.09,954.31],
 2745:[-4690.39,1729.99,-4739,1835,-4753,1872],
 2753:[-4753,1872,-4763.68,1923.3],
 2748:[-4712.72,1947.4,-4747,1915,-4753,1872],
 2749:[-4753,1872,-4825.46,1896.19],
 3178:[-4573.87,1872.75,-4597,1863,-4650,1834,-4698.48,1821.69,-4720,1824,-4739,1835],

}
from register_roads import register
register(scene,align)
import youngman as ym
school=ym.plan(B[ym.ID])
foot=school['points']
old[ym.ID]=Polygon(list(zip(foot[::2],foot[1::2])))
crossing=ym.street(scene,align)
extra=[
 [-4611,954,-4584,887,-4550,851,-4510,755,-4498,718],
 [-4502,996,-4469,915,-4442,858,-4408,774],
 [-4404,1038,-4381,975,-4345,946,-4325,913,-4328,850,-4314,817],
 [-4678,1112,-4778,1072],[-4656,1026,-4748,988],
 [-4404,1038,-4420,1086,-4526,1043],[-4445,1152,-4357,1191],
 [-4723,1338,-4830,1286,-4808,1243,-4701,1297],
 [-4743,1488,-4816,1465,*crossing,-4891,1683,-4910,1741,-4890,1791,-4834,1777],
 [-4816,1465,-4794,1409,-4820,1373,-4760,1273,-4741,1210],
 [*crossing[:2],-4940,1505,-4926,1471,-4917,1450,-4830,1476],
 [-4890,1682,-4929,1697,-5000,1676],[-4908,1740,-5012,1711,-5022,1737],
 [-4815,1577,-4808,1558,-4760,1574],
 ]
# Two old detached houses at the present frontage of Jangsin 101 and
# 102. Check the exact records instead of masking every road collision.
retired=set()
for j,lot in [(35314,'장신리 106-11'),(35325,'장신리 106-21')]:
    assert B[j][14]==lot and B[j][15]=='단독주택' and B[j][5]==1
    retired.add(j)
for g in regions:
    for j in index.query(g,predicate='intersects'):
        b=B[j]
        if j!=31749 and b[0]!='apartments' and b[5]<=5 and g.covers(Point(*b[2:4])):retired.add(int(j))

# Work from current geometry. Use only confirmed clear paths and bays.
widths={2722:13.2,2724:12.8,2901:7.2,2983:6.2}
active=[g if j not in retired else Polygon()for j,g in enumerate(old)]+[polygon(b) for b in new]
idx=sh.STRtree(active)
def free(g):return not idx.query(g,predicate='intersects').size
for v in extra:
    L=LineString(zip(v[::2],v[1::2]))
    obstacles=idx.query(L,predicate='dwithin',distance=3.6)
    if len(obstacles):L=L.difference(sh.union_all([active[i].buffer(3.6) for i in obstacles]))
    for l in getattr(L,'geoms',[L]):
        if l.length>=20:traces.append([round(x,2) for p in l.coords for x in p])
roads=[LineString(zip(v[::2],v[1::2])).buffer(w/2) for v,w in [(align.get(i,scene['r'][i][2]),widths.get(i,w))for i,w in scene['width']]+[(v,5.2) for v in traces]]
rd=sh.STRtree(roads)
parking=[];bays=[];trees=[];used=[]
def clear(g):
    return free(g) and not rd.query(g,predicate='intersects').size and all(not g.intersects(o) for o in used)
for i,b in enumerate(new[:66]):
    x,z=b[2:4];w,a=b[10],b[12]
    for u in range(-int(w*.48),int(w*.48),3):
        xx,zz=round(x+u*cos(a)+13.8*sin(a),2),round(z+u*sin(a)-13.8*cos(a),2)
        g=slab(xx,zz,2.75,5.65,a)
        if not clear(g):continue
        used.append(g);bays.append([xx,zz,a])
        if (len(bays)*37+i)%10<6:parking.append([xx,zz,round(a+1.5708,4),(len(bays)+3*i)%13])
    for u in range(-int(w/2),int(w/2)+1,8):
        xx,zz=round(x+u*cos(a)-14*sin(a),2),round(z+u*sin(a)+14*cos(a),2)
        g=Point(xx,zz).buffer(2.5)
        if clear(g):
            trees.append([xx,zz,round(3.3+(len(trees)*.47)%2,2)]);used.append(g)
# Landscape outlines are visual estimates; separate them from the masks used
# to retire outdated footprints. Keep trees out of streets, cars and fields.
from random import Random
rng=Random(29)
yards=[
 [-4715,877,-4610,682,-4412,756,-4494,981],
 [-4480,980,-4398,755,-4276,800,-4238,836,-4298,1069],
 [-4824,1100,-4735,912,-4532,997,-4618,1203],
 [-4618,1212,-4521,1013,-4294,1100,-4362,1310],
 *[[round(v,2) for p in list(g.exterior.coords)[:-1] for v in p] for g in regions[3:7]],
 [-4398,716,-4355,584,-4260,616,-4304,748],
 [-3944,2276,-3930,2231,-3833,2261,-3848,2307],
 school['outline']]
fields=[[-4353,692,63,32,.31],]
parked=sh.STRtree(used+[slab(x,z,w+8,h+8,a) for x,z,w,h,a in fields])
lawn=sh.union_all([Polygon(list(zip(v[::2],v[1::2]))).buffer(-3.3) for v in yards])
sh.prepare(lawn)
for x in range(-5022,-3832,8):
    for z in range(585,1914 if x< -4000 else 2312,8):
        xx,zz=round(x+rng.uniform(-1.9,1.9),2),round(z+rng.uniform(-1.9,1.9),2)
        if rng.random()>.29 or not sh.contains_xy(lawn,xx,zz):continue
        pt=Point(xx,zz)
        if any(t.query(pt,predicate='dwithin',distance=r).size for t,r in [(idx,4.1),(rd,2.8),(parked,2.7)]):continue
        trees.append([xx,zz,round(rng.uniform(2.4,4.9),2)])
ym.gardens(trees,parking,bays,rd,idx,slab)
sceneOut=dict(youngman=school,yards=yards,fields=fields,buildings=new,styles=styles,shops=shops,retired=sorted(retired),roads=align,widths=widths,
              drives=traces,bays=bays,parking=parking,trees=trees)
print(len(new),len(retired),len(traces),len(parking),len(trees))

# Existing traffic consists of shorter subsections of the original roads.
# Transfer each portion by distance along the matched polyline. Do not
# remap a nearby parallel street simply by nearest distance.
from shapely.ops import substring
routes=[]
links=list(align)
before=[LineString(zip(scene['r'][i][2][::2],scene['r'][i][2][1::2]))for i in links]
after=[LineString(zip(align[i][::2],align[i][1::2]))for i in links]
lineIndex=sh.STRtree(before)
for name in ['south','west']:
    records=json.loads((data/(name+'.json')).read_text('utf8'))
    for i,r in enumerate(records['routes']):
        v=r[4];p=LineString(zip(v[::2],v[1::2]))
        for k in lineIndex.query(p):
            if not before[k].buffer(.065).covers(p):continue
            start,end=[before[k].project(Point(q),normalized=True)for q in (p.coords[0],p.coords[-1])]
            result=substring(after[k],start,end,normalized=True)
            if result.length<1:continue
            routes.append([name,i,[round(x,2) for v in result.coords for x in v]])
            break
sceneOut['routes']=routes

def conflicts():
 gs=[polygon(b)for b in new]
 t=sh.STRtree(gs)
 for i,g in enumerate(gs):
  for j in t.query(g,predicate='intersects'):
   if i<j: raise ValueError('pair',i,j,round(g.intersection(gs[j]).area,1))
  for j in index.query(g,predicate='intersects'):
   if j not in retired:raise ValueError('old',i,j,B[j][14],round(g.intersection(old[j]).area,1))
 for i,w in scene['width']:
  r=scene['r'][i];v=align.get(i,r[2]);l=LineString(zip(v[::2],v[1::2]))
  ids=t.query(l,predicate='dwithin',distance=widths.get(i,w)/2)
  if len(ids):raise ValueError('road',i,r[1],list(map(int,ids)))
conflicts()
(data/'baesan.json').write_text(json.dumps(sceneOut,ensure_ascii=False,separators=(',',':')),encoding='utf8')