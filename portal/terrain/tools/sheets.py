"""Select NGII 1:5,000 sheets by positive-area intersection with all 14 dong."""
import csv
import json
from math import ceil, floor
from pathlib import Path

from osgeo import ogr, osr


def sheet(x, y):
    """Southwest cell corner in 1/40 degrees. Rows start in the northwest."""
    lon, col = divmod(x, 40)
    lat, row = divmod(y, 40)
    row = 39 - row
    parent = 4 * (row // 10) + col // 10 + 1
    child = 10 * (row % 10) + col % 10 + 1
    return f'{lat:02}{lon % 10}{parent:02}{child:03}'


def reference(code):
    srs = osr.SpatialReference()
    srs.ImportFromEPSG(code)
    srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    return srs


def select(source):
    ogr.UseExceptions()
    osr.UseExceptions()
    features = json.loads(Path(source).read_text(encoding='utf-8'))['features']
    if len(features) != 14:
        raise ValueError('Expected 14 administrative districts')
    to_tm = osr.CoordinateTransformation(reference(4326), reference(5186))
    geom = ogr.Geometry(ogr.wkbMultiPolygon)
    for feature in features:
        group = ogr.CreateGeometryFromJson(json.dumps(feature['geometry']))
        if group.GetGeometryName() != 'MULTIPOLYGON' or not group.IsValid():
            raise ValueError('Invalid district geometry')
        for polygon in group:
            geom.AddGeometry(polygon)
    west, east, south, north = geom.GetEnvelope()
    footprint = geom.UnionCascaded()
    cells = []
    for y in range(ceil(north * 40) - 1, floor(south * 40) - 1, -1):
        for x in range(floor(west * 40), ceil(east * 40)):
            w, s, e, n = x / 40, y / 40, (x + 1) / 40, (y + 1) / 40
            frame = ogr.CreateGeometryFromWkt(
                f'POLYGON (({w} {s},{e} {s},{e} {n},{w} {n},{w} {s}))')
            if footprint.Intersection(frame).GetArea() > 0:
                cells.append((sheet(x, y), w, s, e, n))
    if len(cells) != 26:
        raise ValueError(f'Expected 26 intersecting sheets, found {len(cells)}')
    with open('sheets.csv', 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(('sheet', 'west', 'south', 'east', 'north'))
        writer.writerows(cells)
    # Project each source vertex before union to preserve the measured outline.
    geom.Transform(to_tm)
    area = geom.UnionCascaded()
    Path('boundary.json').write_text(area.ExportToJson(), encoding='utf-8')
    return cells, area
