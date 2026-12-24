"""List legal district codes or export buildings from the KRmini Jeonbuk catalog."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path
import struct
import tempfile
import zipfile

from verify_jeonbuk import ROOT, select, verify


def records(path, prefix, names, listing):
    base = path.stem + '.'
    with zipfile.ZipFile(path) as z, z.open(base + 'dbf') as db, z.open(base + 'shp') as shp:
        n, size, width = struct.unpack_from('<IHH', db.read(32), 4)
        fields = db.read(size - 32)
        offsets, start = {}, 1
        for j in range(0, len(fields) - 1, 32):
            key = fields[j:j + 11].split(b'\0')[0].decode('ascii')
            length = fields[j + 16]
            offsets[key] = slice(start, start + length)
            start += length
        if start != width:
            raise ValueError(f'DBF record width mismatch in {path}')
        if not listing:
            shp.read(100)
        for i in range(n):
            row = db.read(width)
            def field(key):
                return row[offsets[key]].split(b'\0', 1)[0].strip().decode('cp949', 'replace')
            geom = None
            if not listing:
                number, words = struct.unpack('>II', shp.read(8))
                if number != i + 1:
                    raise ValueError(f'SHP out of sequence: {path}, {i + 1}')
                geom = shp.read(2 * words)
            if row[0] == 42 or not row[offsets['A3']].startswith(prefix):
                continue
            address = field('A4')
            if names and not names.intersection(address.split()):
                continue
            properties = {'code': field('A3'), 'region': address}
            if not listing:
                def positive(key):
                    try:
                        x = float(field(key))
                        if math.isfinite(x) and x > 0:
                            return x
                    except ValueError:
                        pass
                    return None
                properties.update(lot=field('A5'), approved=field('A28'), usage=field('A9'), height_m=positive('A16'),
                                  floors=positive('A26'), name=field('A24'), block=field('A25'))
            yield f'{path.stem}/{i + 1}', properties, geom


def convert(batch):
    import numpy as np
    from rasterio.warp import transform
    from shapely import Polygon, MultiPolygon, make_valid, orient_polygons
    from shapely.geometry import mapping

    def surfaces(geom):
        if geom.is_empty:
            return
        if geom.geom_type == 'Polygon':
            yield geom
        elif hasattr(geom, 'geoms'):
            for part in geom.geoms:
                yield from surfaces(part)

    # Reproject a batch together. Keep inner rings and disconnected buildings.
    rings, coords, total = [], [], 0
    for uid, props, geom in batch:
        kind = struct.unpack_from('<I', geom)[0]
        if not kind:
            rings.append([])
            continue
        if kind != 5:
            raise ValueError(f'Unsupported shape {kind} in {uid}')
        k, n = struct.unpack_from('<II', geom, 36)
        stops = [*struct.unpack_from(f'<{k}I', geom, 44), n]
        rings.append([(total + a, total + b) for a, b in zip(stops, stops[1:])])
        coords.append(np.frombuffer(geom, dtype='<f8', count=n * 2, offset=44 + k * 4).reshape((-1, 2)))
        total += n
    if coords:
        pts = np.concatenate(coords)
        xy = np.column_stack(transform(5186, 4326, pts[:, 0], pts[:, 1]))
    for (uid, props, _), parts in zip(batch, rings):
        shape = None
        for a, b in parts:
            if b - a < 4:
                continue
            ring = Polygon(xy[a:b])
            if not ring.is_valid:
                ring = make_valid(ring)
            shape = ring if shape is None else shape.symmetric_difference(ring)
        polys = list(surfaces(shape)) if shape is not None else []
        geometry = None
        if polys:
            result = polys[0] if len(polys) == 1 else MultiPolygon(polys)
            geometry = mapping(orient_polygons(result))
        yield {'type': 'Feature', 'id': uid, 'properties': props, 'geometry': geometry}


def batches(rows):
    pending = []
    for record in rows:
        pending.append(record)
        if len(pending) == 512:
            yield from convert(pending)
            pending.clear()
    if pending:
        yield from convert(pending)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('code', help='5-digit city/district or 8/10-digit legal code')
    parser.add_argument('--name', nargs='+', help='one or more exact words from A4, e.g. 영등동 어양동 부송동')
    parser.add_argument('--root', type=Path, default=ROOT)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--list', action='store_true', help='list legal codes, addresses and record counts')
    group.add_argument('--out', type=Path, help='new .geojson file (WGS84)')
    args = parser.parse_args()
    code = args.code
    if len(code) not in (5, 8, 10) or not code.isascii() or not code.isdigit():
        parser.error('Use a 5, 8 or 10 digit legal code')
    areas = select(args.root, code[:5])
    if len(code) > 5 and len(areas) > 1:
        suffix = '_urban' if code[5] == '1' else '_county'
        areas = [a for a in areas if a['code'].endswith(suffix)]
    if args.out and (args.out.suffix.lower() != '.geojson' or args.out.exists()):
        parser.error('Choose a new .geojson file')
    for area in areas:
        verify(args.root, area)
    rows = (row for area in areas for row in records(args.root / area['file'], code.encode(),
                                                     set(args.name or []), args.list))
    if args.list:
        counts = Counter((p['code'], p['region']) for _, p, _ in rows)
        if not counts:
            parser.error('No matching region. Check the legal code or name.')
        for (key, name), count in sorted(counts.items()):
            print(key, name, count)
        return
    output = args.out
    output.parent.mkdir(parents=True, exist_ok=True)
    count, missing = 0, 0
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        path = Path(tmp) / 'features.json'
        with path.open('w', encoding='utf-8', newline='\n') as out:
            out.write('{"type":"FeatureCollection","source":')
            source = json.loads((args.root / 'index.json').read_text(encoding='utf-8-sig'))['source']
            json.dump(source, out, ensure_ascii=False)
            out.write(',"features":[\n')
            for feature in batches(rows):
                if count:
                    out.write(',\n')
                json.dump(feature, out, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
                count += 1
                missing += feature['geometry'] is None
            out.write('\n]}\n')
        if not count:
            parser.error('No matching region. Check the legal code or name.')
        path.rename(output)
    print(f'{output}: {count:,} records, {missing:,} null geometries')


if __name__ == '__main__':
    main()
