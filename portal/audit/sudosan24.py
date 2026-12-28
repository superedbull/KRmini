"""Check model registry footprints against the supplied 1:5000 Iksan archive.

Usage: /usr/bin/python3 -B audit/sudosan24.py <archive> [csv]
The CSV is a list for review. Lack of a cartographic polygon alone is
insufficient to infer removal. No building or terrain is edited here.
"""
from pathlib import Path
from collections import defaultdict
import csv, json, math, subprocess, sys, tempfile
from osgeo import gdal, ogr
from pyproj import Transformer


def polygon(points):
    ring = ogr.Geometry(ogr.wkbLinearRing)
    for x, z in points:
        ring.AddPoint_2D(x, z)
    ring.CloseRings()
    geom = ogr.Geometry(ogr.wkbPolygon)
    geom.AddGeometry(ring)
    return geom if geom.IsValid() else geom.MakeValid()


def footprints(root, keys):
    code = (root / 'dist/maps/iksan.js').read_text()
    end = code.rindex('})();')
    payload = """
    {
      const output = {
        buildings: KEYS.map(id=>[id,D.buildings[id]]),
        base:[D.lon,D.lat,D.dx,D.dy]
      }
      fs.writeFileSync('buildings.json',JSON.stringify(output))
    }
    """.replace('KEYS', json.dumps(keys))
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        (tmp / 'scene.js').write_text(code[:end] + payload + code[end:])
        subprocess.run(['node', root / 'terrain/tools/axes.cjs', 'scene.js'],
                       check=True, cwd=tmp)
        return json.loads((tmp / 'buildings.json').read_text())


def check(root, archive, table):
    with table.open(encoding='utf-8-sig') as stream:
        rows = list(csv.DictReader(stream))
    keys = [int(row['id']) for row in rows]
    assert len(keys) == len(set(keys)) and keys
    model = footprints(root, keys)
    lon, lat, dx, dz = model['base']
    buildings = dict(model['buildings'])
    project = Transformer.from_crs(5186, 4326, always_xy=True)
    inverse = Transformer.from_crs(4326, 5186, always_xy=True)
    gdal.UseExceptions()
    gdal.SetConfigOption('DXF_INLINE_BLOCKS', 'FALSE')

    def corner(x,z):
        return inverse.transform(lon + x/dx, lat - z/dz)

    mapped = []
    for tile in ['35604029', '35604030']:
        dataset = ogr.Open(f'/vsizip/{archive.resolve()}/{tile}.dxf')
        layer = dataset.GetLayerByName('entities')
        layer.SetSpatialFilterRect(*corner(-1400, 3730), *corner(-400, 2800))
        for entity in layer:
            kind = entity['Layer']
            if not kind.startswith('B001'):
                continue
            src = entity.GetGeometryRef()
            if not src or src.GetGeometryName() != 'LINESTRING':
                continue
            pts = src.GetPoints()
            if len(pts) < 4 or pts[0][:2] != pts[-1][:2]:
                continue
            geo = [project.transform(*pt[:2]) for pt in pts]
            coords = [(round((x-lon)*dx,4),round((lat-y)*dz,4)) for x,y in geo]
            mapped.append((kind, tile[-2:]+'-'+entity['EntityHandle'], polygon(coords)))

    assert mapped
    gaps = defaultdict(list)
    for row in rows:
        k = int(row['id'])
        b = buildings[k]
        assert b[14] == row['parcel'] and b[15] == row['usage'], k
        assert b[2] == float(row['x']) and b[3] == float(row['z']), k
        assert abs(lat-b[3]/dz-float(row['lat'])) < 1e-7, k
        assert abs(lon+b[2]/dx-float(row['lon'])) < 1e-7, k
        shape = polygon(zip(b[8][::2], b[8][1::2]))
        assert abs(shape.Area()-float(row['footprint_m2'])) <= 0.051, k
        d, kind, handle = min((shape.Distance(q), name, tag)
                              for name, tag, q in mapped)
        assert d > 0 and abs(d-float(row['B001_gap_m'])) <= .006, k
        assert kind == row['nearest_layer'] and handle == row['nearest_handle'], k
        gaps[row['group']].append(d)

    for name, values in sorted(gaps.items()):
        print(name, len(values), round(min(values),2), round(max(values),2))
    print('PASS', len(keys), 'candidate footprints,', len(mapped), 'mapped B001 polygons')


if __name__ == '__main__':
    home = Path(__file__).resolve().parents[1]
    check(home, Path(sys.argv[1]), Path(sys.argv[2]) if len(sys.argv)>2 else
          home / 'audit/sudosan24.csv')
