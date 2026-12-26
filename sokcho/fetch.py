"""Collect the sources of one region into raw/<region> (ignored by Git).

    python sokcho/fetch.py [region]        region is a directory with region.json, default sokcho

V-World is the primary source. OpenStreetMap is only a reference for features V-World lacks.
Needs VWORLD_API_KEY, which is never written to disk.
"""
import json, math, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYERS = dict(roads='LT_L_N3A0020000', coast='LT_L_TOISDEPCNTAH', parks='LT_C_UPISUQ153', names='LT_L_SPRD', streams='LT_C_WKMSTRM')
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N38_00_E128_00_DEM/Copernicus_DSM_COG_10_N38_00_E128_00_DEM.tif'


def get(url, headers={}):
    for attempt in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-build/1.0', **headers}), timeout=60) as r:
                return r.read()
        except OSError as error:
            if attempt == 4:
                # WMTS embeds its API key in the path, other endpoints in the query.
                raise SystemExit(f'{urllib.parse.urlsplit(url).hostname}: {type(error).__name__}') from None
            time.sleep(1.5 ** attempt)


def vworld(layer, box, page=1):
    query = dict(key=os.environ['VWORLD_API_KEY'], service='data', request='GetFeature', data=layer, size=1000, page=page,
                 geomFilter='BOX(%f,%f,%f,%f)' % box, crs='EPSG:4326', format='json')
    answer = json.loads(get('https://api.vworld.kr/req/data?' + urllib.parse.urlencode(query)))['response']
    if answer['status'] == 'NOT_FOUND':
        return [], 0
    if answer['status'] != 'OK':
        return None, answer['error']['code']
    return answer['result']['featureCollection']['features'], int(answer['page']['total'])


def cells(bounds, size):
    """Split the bounds into cells no larger than size degrees."""
    west, south, east, north = bounds
    nx, ny = math.ceil((east - west) / size), math.ceil((north - south) / size)
    return [(west + (east - west) * i / nx, south + (north - south) * j / ny, west + (east - west) * (i + 1) / nx, south + (north - south) * (j + 1) / ny)
            for i in range(nx) for j in range(ny)]


def layer(raw, bounds, name, code):
    # The service refuses large boxes for dense layers, so every layer is read in small tiles.
    found = {}
    for box in cells(bounds, .021):
        page, pages = 1, 1
        while page <= pages:
            rows, pages = vworld(code, box, page)
            if rows is None:
                print(name, code, 'unavailable:', pages)
                return
            for f in rows:
                found[f.get('id') or json.dumps(f, sort_keys=True)] = f
            page += 1
    (raw / f'{name}.json').write_text(json.dumps(list(found.values()), ensure_ascii=False), encoding='utf8')
    print(raw.name, name, f'{len(found):,}', flush=True)


def osm(raw, bounds):
    nodes, ways, relations = {}, {}, {}
    for box in cells(bounds, .041):
        data = json.loads(get('https://api.openstreetmap.org/api/0.6/map.json?bbox=%.4f,%.4f,%.4f,%.4f' % box))
        for e in data['elements']:
            {'node': nodes, 'way': ways, 'relation': relations}[e['type']][str(e['id'])] = e
    (raw / 'osm.json').write_text(json.dumps(dict(nodes=nodes, ways=ways, relations=relations), ensure_ascii=False), encoding='utf8')
    print(raw.name, 'osm', len(nodes), len(ways), len(relations), flush=True)


def buildings(raw, bounds):
    """GIS건물통합정보 for the map window, in EPSG:5186 as served."""
    sys.path.insert(0, str(ROOT / 'tools'))
    import fetch_vworld
    from pyproj import Transformer
    to_tm = Transformer.from_crs(4326, 5186, always_xy=True).transform
    xs, ys = zip(*(to_tm(x, y) for x in bounds[::2] for y in bounds[1::2]))
    found = {}
    fetch_vworld.collect((int(min(xs)) - 50, int(min(ys)) - 50, int(max(xs)) + 50, int(max(ys)) + 50), os.environ['VWORLD_API_KEY'], found)
    (raw / 'buildings.json').write_text(json.dumps(list(found.values()), ensure_ascii=False), encoding='utf8')
    print(raw.name, 'buildings', f'{len(found):,}', flush=True)


def dem():
    path = ROOT / 'raw' / 'dem.tif'
    if not path.exists():
        path.write_bytes(get(DEM))


if __name__ == '__main__':
    name = sys.argv[1] if len(sys.argv) > 1 else 'sokcho'
    cfg = json.loads((ROOT / name / 'region.json').read_text(encoding='utf8'))
    west, south, east, north = cfg['bbox']
    wide = (west - .004, south - .004, east + .004, north + .004)
    raw = ROOT / 'raw' / name
    raw.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(5) as pool:
        jobs = [pool.submit(layer, raw, wide, *item) for item in LAYERS.items()] + [pool.submit(osm, raw, wide), pool.submit(dem)]
        if 'zip' not in cfg:
            jobs.append(pool.submit(buildings, raw, cfg['bbox']))
        for job in jobs:
            job.result()
