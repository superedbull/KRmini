"""Review three GIS exceptions against the rendered scene; never edit the scene.

Run in KRmini with the v38 web/yard-check.json and build/field-input.json exports.
Only 'candidates' are possible additions. Require recent photo evidence before
insertion. Point proxies produce attribute updates for an existing lot instead.
"""
import json
import math
from pathlib import Path

import numpy as np
import shapely as sh
from shapely.geometry import LineString, Polygon, shape

from region import batches, records
from verify_jeonbuk import select, verify

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {40071: '부송동 1105-13', 29223: '영등동 808-8', 30090: '어양동 510-28'}


def pack(g, p, lot):
    ring = sh.orient_polygons(sh.set_precision(g, .01))
    if ring.geom_type != 'Polygon' or ring.interiors or not ring.is_valid or ring.area < 8:
        raise ValueError('This record has no usable exterior')
    xy = list(ring.exterior.coords)[:-1]
    triangles = sh.constrained_delaunay_triangles(ring)
    tri = [xy.index(pt) for t in triangles.geoms for pt in t.exterior.coords[:3]]
    if abs(triangles.area-ring.area) > 1e-5 or len(tri) != 3*(len(xy)-2):
        raise ValueError('Triangulation mismatch')
    rect = ring.minimum_rotated_rectangle.exterior.coords
    a,b = max(zip(rect,rect[1:]), key=lambda t: math.dist(*t))
    size = math.dist(a,b)
    theta = (math.atan2(b[1]-a[1],b[0]-a[0])+math.pi/2)%math.pi-math.pi/2
    n = int(p['floors'])
    return ['retail','',round(ring.centroid.x,2),round(ring.centroid.y,2),p['height_m'],n,6,n,
            [round(x,2) for pt in xy for x in pt],tri,round(size,2),
            round(ring.minimum_rotated_rectangle.area / size,2),round(theta,5),len(xy),
            lot,p['usage'],p['approved']]


def main():
    scene = json.loads((ROOT/'web/yard-check.json').read_text(encoding='utf8'))
    data = json.loads((ROOT/'build/field-input.json').read_text(encoding='utf8'))
    buildings = scene['b']
    if len(buildings) != len(data['lots']):
        raise ValueError('Inconsistent model snapshots')
    hidden = set(scene['hidden'])
    shapes = [Polygon(np.reshape(b[8][:b[13]*2],(-1,2))).buffer(0) for b in buildings]
    index = sh.STRtree(shapes)
    lon,lat,dx,dz = data['frame']
    source, = [s for s in select(ROOT/'jeonbuk','52140') if s['code'].endswith('_urban')]
    verify(ROOT/'jeonbuk',source)
    if source['file'] != 'AL_D010_52140_urban_20261209.zip':
        raise ValueError('Check record IDs after updating GIS')
    rows = records(ROOT/'jeonbuk'/source['file'], b'521401', set(), False)
    result = dict(source=source['file'], patches=[], candidates=[], withheld=[])
    seen = set()
    for entry in batches(v for v in rows if int(v[0].split('/')[-1]) in EXPECTED):
        record = int(entry['id'].split('/')[-1])
        props = entry['properties']
        lot = props['region'].split()[-1]+' '+props['lot']
        if lot != EXPECTED[record] or not props['height_m'] or not props['floors']:
            raise ValueError(f"Registration changed {record}")
        seen.add(record)
        g = sh.transform(shape(entry['geometry']), lambda xy: (xy-[lon,lat])*[dx,-dz])
        touches = [int(j) for j in index.query(g,predicate='intersects') if g.intersection(shapes[j]).area>.01]
        active = [j for j in touches if j not in hidden]
        prior = [j for j in touches if j in hidden]
        info = dict(record=record,lot=lot,area=round(g.area,3),active=active,hidden=prior)
        if g.area < 8:
            if len(active)!=1 or buildings[active[0]][14]!=lot or not shapes[active[0]].covers(g.centroid):
                result['withheld'].append(info)
                continue
            n = int(props['floors'])
            # Keep existing geometry, classification and store associations.
            result['patches'].append(dict(**info,id=active[0],height=props['height_m'],
                floors=n,source=6,registeredFloors=n,usage=props['usage'],date=props['approved']))
            continue
        info['roadConflicts'] = [i for i, _, _, line, w, *_ in data['roads']
                                 if g.distance(LineString(np.reshape(line,(-1,2)))) < w/2]
        info['trees'] = [[x,z] for x,z,*_ in data['trees'] if sh.contains_xy(g,x,z)]
        if touches or info['roadConflicts'] or any(b[14]==lot for b in buildings):
            result['withheld'].append(info)
            continue
        result['candidates'].append(dict(**info,b=pack(g,props,lot),photoRequired=True))
    if seen != set(EXPECTED):
        raise ValueError('Records missing from release')
    (ROOT/'build/recover.json').write_text(json.dumps(result,ensure_ascii=False),encoding='utf8')


if __name__=='__main__':
    main()
