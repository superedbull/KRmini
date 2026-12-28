"""Read the selected DXFs directly in the ZIP and clip to the 14-dong boundary."""
import json
from collections import Counter
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from osgeo import gdal, ogr

from sheets import select


def components(geometry):
    if geometry.GetGeometryName() == 'LINESTRING':
        if geometry.Length() > 0.01:
            yield geometry.Length(), [list(p[:2]) for p in geometry.GetPoints()]
    else:
        for child in geometry:
            yield from components(child)


def extract(archive, boundary, *, support=None):
    gdal.UseExceptions()
    # Spot heights are INSERT elevations, not text anchors or expanded symbols.
    gdal.SetConfigOption('DXF_INLINE_BLOCKS', 'FALSE')
    cells, area = select(boundary)
    if support is not None:
        # Additional control points for the existing map boundary only.
        area = support
        Path('boundary.json').write_text(area.ExportToJson(), encoding='utf-8')
    mask = area.CreatePreparedGeometry()
    with ZipFile(archive) as package:
        files = Counter(package.namelist())
    spots, contours = [], []
    for key, *_ in cells:
        name = key + '.dxf'
        if files[name] != 1:
            raise ValueError(f'Expected one {name}, found {files[name]}')
        ds = ogr.Open(f'/vsizip/{Path(archive).resolve().as_posix()}/{name}')
        layer = ds.GetLayerByName('entities')
        layer.SetAttributeFilter(
            "Layer = 'F0027217' OR (Layer LIKE 'F001%' AND Layer <> 'F0017131')")
        for entry in layer:
            g = entry.GetGeometryRef()
            if g is None or g.GetCoordinateDimension() != 3:
                raise ValueError(f'{name} missing XYZ coordinates')
            if entry['Layer'] == 'F0027217':
                if g.GetGeometryName() != 'POINT':
                    raise ValueError(f'{name} unexpected spot geometry')
                if mask.Intersects(g):
                    spots.append(g.GetPoint())
                continue
            if g.GetGeometryName() != 'LINESTRING':
                raise ValueError(f'{name} unexpected contour geometry')
            h = g.GetZ(0)
            if any(p[2] != h for p in g.GetPoints()):
                raise ValueError(f'{name} varying contour elevation')
            if mask.Intersects(g):
                contours.extend([h, length, xy] for length, xy in components(area.Intersection(g)))
        layer = ds = None
    points = np.unique(np.array(spots), axis=0)
    if support is None and (len(points) != 7022 or len(contours) != 1183):
        raise ValueError(f'Check survey edition: {len(points)} spots, {len(contours)} contours')
    np.save('points.npy', points)
    Path('contours.json').write_text(json.dumps(contours), encoding='utf-8')
    print(f'{len(cells)} sheets, {len(points)} spot heights, {len(contours)} contour sections')
