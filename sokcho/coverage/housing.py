"""3D apartment additions versus the full display footprints and roads.

Verifies the plan view of new main blocks and their supplemental paths.
Does not measure terrain, entrances, moving vehicles or façade overhangs.
"""
import json
import re
from pathlib import Path

from shapely import STRtree, box
from shapely.affinity import rotate, translate
from shapely.geometry import Polygon, LineString
from cover import body, points, csv_out, DIST, EPS, sha


def main():
    path = DIST/'index.html'
    digest = sha(path)
    text = path.read_text(encoding='utf-8')

    def dataset(key):
        match = re.search(r'\b'+key+r'=(?=[{\[])', text)
        if not match:
            raise ValueError(key)
        return json.JSONDecoder().raw_decode(text,match.end())[0]

    city, widths, fronts, apartments = dataset('D'), dataset('ASPHALT'), dataset('F'), dataset('ST')['apartments9']
    buildings, roads = city['buildings'], city['roads']
    hidden, old_roads = set(city['retiredBuildings']), set(city['retiredRoads'])
    lots = [Polygon() if i in hidden else body(dict(lot=b[8],n=b[13],
            triangles=b[9] if len(b[8])>2*b[13] else None)) for i,b in enumerate(buildings)]
    streets = [Polygon() if i in old_roads else LineString(points(r[2])).buffer(widths.get(str(i),r[5])/2)
               for i,r in enumerate(roads)]
    bt, rt = STRtree(lots), STRtree(streets)
    results = []

    def measure(label, g, own=None, check_street=True):
        def overlaps(index, shapes):
            return ' '.join(str(i) for i in sorted(index.query(g,'intersects'))
                            if i!=own and g.intersection(shapes[i]).area>EPS)
        if g.is_empty or not g.is_valid:
            raise ValueError(label)
        results.append(dict(item=label,area_m2=g.area,intersecting_B=overlaps(bt,lots),
                            intersecting_R=overlaps(rt,streets) if check_street else ''))

    def rect(x,z,w,d,a):
        return translate(rotate(box(-w/2,-d/2,w/2,d/2),a,use_radians=True),x,z)

    for i in apartments['ids']:
        measure('B'+str(i),lots[i],i)
    yard = apartments['yards']
    for i in yard['lanes']:
        g = LineString(points(fronts['lanes'][i])).buffer(fronts['laneWidths'][str(i)]/2)
        measure('lane'+str(i),g,check_street=False)
    for i in yard['bays']:
        x,z,a = fronts['bays'][i]
        measure('bay'+str(i),rect(x,z,2.57,4.78,a))
    for i,p in enumerate(yard['play']):
        measure('play'+str(i),rect(*p))
    if sha(path)!=digest:
        raise RuntimeError('Build changed while reading')
    folder = DIST/'coverage'
    folder.mkdir(exist_ok=True)
    csv_out(folder,'housing.csv',results)
    conflicts = [r for r in results if r['intersecting_B'] or r['intersecting_R']]
    print(digest,len(apartments['ids']),'towers',len(results),'checks',len(conflicts),'conflicts')
    if conflicts:
        raise SystemExit(conflicts)


if __name__ == '__main__':
    main()
