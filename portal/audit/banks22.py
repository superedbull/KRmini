"""Verify cropped plan positions against the source DXF and scene geometry."""
from pathlib import Path
import json
import sys

import numpy as np
from osgeo import gdal, ogr
from pyproj import Transformer


def geometry(points, polygon=False):
    ring = ogr.Geometry(ogr.wkbLinearRing if polygon else ogr.wkbLineString)
    for x, z in points:
        ring.AddPoint_2D(float(x), float(z))
    if not polygon:
        return ring
    ring.CloseRings()
    p = ogr.Geometry(ogr.wkbPolygon)
    p.AddGeometry(ring)
    return p


def check(archive, scene):
    gdal.UseExceptions()
    ogr.UseExceptions()
    gdal.SetConfigOption('DXF_INLINE_BLOCKS', 'FALSE')
    ds = ogr.Open('/vsizip/'+str(Path(archive).resolve())+'/35604029.dxf')
    entities = ds.GetLayerByName('entities')
    model = json.loads(Path(scene).read_text())
    lon, lat, dx, dz = model['frame']
    local = Transformer.from_crs(5186, 4326, always_xy=True)
    tm = Transformer.from_crs(4326, 5186, always_xy=True)
    entities.SetSpatialFilterRect(*tm.transform(lon-2200/dx, lat-3900/dz),
                                  *tm.transform(lon-900/dx, lat-2800/dz))
    walls, obstacles = {}, []
    for row in entities:
        layer = row['Layer']
        if not layer.startswith(('F0047224', 'B001', 'A001', 'A002', 'A003')):
            continue
        geom = row.GetGeometryRef()
        if not geom or geom.GetPointCount() < 2:
            continue
        coords = np.asarray(geom.GetPoints())
        x, z = local.transform(*coords[:, :2].T)
        pts = np.round(np.c_[(x-lon)*dx, (lat-z)*dz], 3)
        if layer == 'F0047224':
            walls[row['EntityHandle']] = pts
        else:
            closed = layer.startswith('B001') and len(pts)>2 and np.array_equal(pts[0], pts[-1])
            obstacles.append((layer[:4], geometry(pts, closed), 0))
    for b in model['buildings']:
        if -2350 < b[2] < -750 and 2600 < b[3] < 4100:
            obstacles.append(('building', geometry(np.reshape(b[8], (-1, 2))[:b[13]], True), 0))
    for r in model['roads'] + model['extras'] + model['supplement']:
        for field in ('a', 'poly'):
            if r.get(field):
                width = ((r['w'] or 5) / 2) if field == 'a' else 0
                obstacles.append(('road', geometry(np.reshape(r[field], (-1, 2)), field=='poly'), width))
    data = json.loads((Path(__file__).parents[1]/'detail/banks22.json').read_text())
    minima, areas, length = {}, [], 0
    for handle, i, j, trim0, trim1, frames in data:
        expected = walls[handle][i:j+2].copy()
        offsets = np.diff(expected, axis=0)
        offsets /= np.linalg.norm(offsets, axis=1)[:, None]
        expected[0] += trim0*offsets[0]
        expected[-1] -= trim1*offsets[-1]
        edge, back = np.split(np.asarray(frames), 2, axis=1)
        error = min(np.abs(edge-order).max() for order in (expected, expected[::-1]))
        assert error < .001, (handle, error)
        area = geometry(np.vstack((edge, back[::-1])), True)
        assert area.IsValid() and all(area.Disjoint(other) for other in areas)
        areas.append(area)
        length += geometry(edge).Length()
        for kind, obstacle, radius in obstacles:
            gap = obstacle.Distance(area) - radius
            minima[kind] = min(minima.get(kind, float('inf')), gap)
    assert minima['road'] > 1 and minima['building'] > .8 and min(minima.values()) > 0
    print(len(data), round(length, 3), {k: round(v, 3) for k,v in minima.items()})


if __name__ == '__main__':
    check(*sys.argv[1:])
