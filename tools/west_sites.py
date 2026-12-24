"""Site-specific, approximate massing derived from visual checks, December 2026.
Local metres. Block counts and storeys are separate from estimated heights.
Do not package reference photography, API responses or superseded geometries.
"""
from math import sin,cos
from shapely.geometry import Polygon,LineString,Point,box
from shapely import affinity
import shapely as sh


def apply_west_sites(scene,audit):
    # Footprint centres, wing proportions and yard limits are visual estimates.
    # Angles are clockwise from east. Use the neighbouring road as the local axis.
    def rotated(x,z,w,d,a):
        return affinity.rotate(box(x-w/2,z-d/2,x+w/2,z+d/2),a,origin=(x,z),use_radians=True)
    def local(x,z,a,u,v):
        return (x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v)
    def block(x,z,a,w,d,kind):
        def slab(u,v,l,h,r=0):
            return rotated(*local(x,z,a,u,v),l,h,a+r)
        if kind=='v':
            pieces=[slab(0,4,14,11),slab(-11,-2,17,13,.81),slab(11,-2,17,13,-.81),
                    slab(0,0,8,13)]
        elif kind=='elbow':
            pieces=[slab(-10,-1,31,d),slab(13,2,24,d,-.75),slab(6,3,9,10)]
        elif kind=='corner':
            pieces=[slab(-6,-1,29,11),slab(9,3,16,12,-.73),slab(11,-10,11,26)]
        else:
            pieces=[slab(0,0,w,d)]
            for u in ([-w*.25,w*.25] if w>37 else [0]):
                pieces.append(slab(u,-d*.5,4.7,3.05))
                pieces.append(slab(u,d*.5,6.6,1.18))
        return sh.orient_polygons(sh.union_all(pieces).simplify(.13))
    towers=[]
    def estate(lot,name,plan,date):
        for j,(x,z,f,w,kind) in enumerate(plan):
            a=1.87 if kind=='vertical' else .303
            g=block(x,z,a,w,10.7 if w>32 else 11.8,kind)
            assert g.is_valid and g.geom_type=='Polygon' and not g.interiors
            pts=list(g.exterior.coords)[:-1]
            index={v:i for i,v in enumerate(pts)}
            tri=[index[v] for t in sh.constrained_delaunay_triangles(g).geoms for v in list(t.exterior.coords)[:3]]
            depth,width=sorted([g.minimum_rotated_rectangle.exterior.coords[i:i+2] for i in range(2)],key=lambda pair:LineString(pair).length)
            towers.append(['apartments',name+' '+str(101+j)+'동',round(g.centroid.x,2),round(g.centroid.y,2),
                           round(f*2.93+1.25,2),f,6,f,[round(c,2) for pt in pts for c in pt],tri,
                           round(LineString(width).length,2),round(LineString(depth).length,2),a,len(pts),lot,'공동주택',date])
    # 12 block register, Baesan-ro 93. V-shaped wings on 102/103/106/107/110/111.
    estate('모현동1가 883','배산제일풍경채 에듀파크',[
      (-4407,1676,15,33,'bar'),(-4357,1688,22,38,'v'),(-4284,1711,22,38,'v'),(-4242,1722,15,26,'bar'),
      (-4222,1659,16,26,'bar'),(-4270,1638,23,38,'v'),(-4336,1621,23,38,'v'),(-4382,1612,16,26,'bar'),
      (-4361,1547,16,26,'bar'),(-4317,1563,20,38,'v'),(-4250,1588,20,38,'v'),(-4203,1592,16,26,'bar')],'20120604')
    # 10 block register, Hakgon-ro 154-26. Local storey maxima, stepped wings simplified.
    estate('송학동 908','익산라송센트럴카운티',[
      (-5142,2241,19,57,'bar'),(-5081,2259,19,49,'elbow'),(-5020,2279,19,50,'bar'),
      (-5002,2215,23,54,'bar'),(-5035,2168,28,29,'vertical'),(-5062,2196,28,49,'elbow'),
      (-5123,2176,23,57,'bar'),(-5101,2103,27,58,'bar'),(-5040,2121,26,49,'elbow'),(-4979,2141,26,51,'bar')],'')
    # Hakgon-ro 20-gil 77. Storeys read from plan, tallest part of each wing.
    estate('송학동 330','익산더샵',[
      (-5036,1897,21,38,'elbow'),(-4980,1912,20,38,'corner'),(-5057,1952,23,38,'corner'),
      (-5000,1974,24,38,'elbow'),(-4952,1986,20,27,'vertical'),(-5075,2017,20,38,'corner'),
      (-5018,2032,21,38,'corner'),(-4960,2050,20,38,'corner')],'')
    # In the old extract these two enclosed yards still contain farm buildings.
    # Preserve IDs for review, suppress only obsolete remnants inside the sites.
    yards=[Polygon([(-5179,2253),(-5112,2057),(-4936,2110),(-4998,2308)]),
           Polygon([(-5110,2040),(-5059,1859),(-4941,1898),(-4922,1996),(-4933,2093)])]
    old=scene['buildings']
    extra=[]
    for i,b in enumerate(old):
        if not b[14].startswith('송학동 ') or b[0]=='apartments':continue
        if any(p.contains(Point(*b[2:4])) for p in yards):
            extra.append(i)
    scene['retiredLocal']=extra
    scene['shops']=[r for r in scene['shops'] if r[0] not in extra]
    scene['sitesStart']=len(old)
    old.extend(towers)
    audit['buildings'].extend(dict(flags=[],source='west-visual',town=b[14].split()[0],height_source=False) for b in towers)
    # Public-map visual alignment of routes around the two new complexes.
    # Update roads before planting or traffic creation. Preserve OSM evidence IDs.
    def change(j,name,coords,w):
        r=scene['roads'][j] if j is not None else ['service',name,[],0,0,0]
        assert r[1]==name
        r[2]=coords
        if j is None:
            j=len(scene['roads'])
            scene['roads'].append(r)
            audit['roads'].append(dict(name=name,way=None))
        audit['roads'][j].update(check_width_m=w,width_basis='visual estimate',alignment='plan',approved=False)
        scene.setdefault('estimatedWidths',{})[str(j)]=w
    change(392,'학곤로20길',[-4921.71,1846.29,-4936,1882,-4917,1984,-4918,2017,-4925,2103,-5118,2042],6)
    change(321,'군익로2길',[-5185,2268,-5161,2190,-5133,2094,-5118,2042],5.7)
    change(289,'군익로2길',[-5043.97,1800.75,-5063,1854,-5084,1918,-5118,2042],5.7)
    change(45,'학곤로20길',[-5183.97,2447.97,-5174,2397,-5174,2325,-5185,2268,-5221.43,2224.35],5.8)
    change(82,'학곤로',[-5185,2268,-5127,2285,-5023.24,2320.03,-4989.39,2330.23,-4999.19,2361.9,-5025.11,2448.03,-5038.32,2492.53],6.2)
    change(395,'군익로6길',[-4989.39,2330.23,-4925,2103,-4871.25,2122.24],6)
    change(372,'',[-5174,2271,-5179.45,2297.38],3.5)
    for a in [[-5058,2309,-5055,2294,-5053,2275,-5049,2251,-5042,2228,-5035,2224,-5028,2226,-5025,2232,-5029,2246,-5053,2275],
              [-4921,1974,-4961,1961,-5006,1947,-5028,1954,-5036,1980,-5041,1996],
              [-5036,1980,-4974,2006,-4968,1995],[-5040,2057,-5033,2061,-4977,2077]]:
        change(None,'',a,4.8)
    change(139,'배산로3길',[-4519.79,1977.65,-4511.32,1950.32,-4490.07,1880.47,-4444,1702.8,-4377,1501.2],7.1)
    change(152,'배산로3길',[-4326.94,1739.54,-4444,1702.8,-4522.11,1680.46,-4557.37,1671.6,-4648.89,1641.68],7.2)
    change(379,'배산로3길',[-4567.1,1436.5,-4386.67,1497.52,-4377,1501.2,-4240,1546.86],7.1)
    # Roadview 2024-05, 42 Baesan-ro 3-gil. East storefront, cafe upper floor.
    for row in scene['shops']:
        if row[3][5]=='배산로3길 42':
            row[1]=10
            if '수학' in row[3][0]:row[2]=3
    return yards
