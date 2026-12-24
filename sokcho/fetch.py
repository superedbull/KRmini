"""Collect the Sokcho sources into raw/sokcho (ignored by Git).

V-World is the primary source. OpenStreetMap is only a reference for features V-World lacks.
Needs VWORLD_API_KEY, which is never written to disk.
"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RAW = Path(__file__).resolve().parents[1] / 'raw' / 'sokcho'
WEST, SOUTH, EAST, NORTH = 128.546, 38.154, 128.626, 38.236
LAYERS = dict(roads='LT_L_N3A0020000', coast='LT_L_TOISDEPCNTAH', parks='LT_C_UPISUQ153', addresses='LT_C_SPBD', names='LT_L_SPRD',
              streams='LT_C_WKMSTRM', tourism='LT_C_UO601')
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N38_00_E128_00_DEM/Copernicus_DSM_COG_10_N38_00_E128_00_DEM.tif'


def get(url, headers={}):
    for attempt in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'map-build/1.0', **headers}), timeout=60) as r:
                return r.read()
        except OSError as error:
            if attempt == 4:
                sys.exit(f'{url.split("?")[0]}: {type(error).__name__}')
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


def layer(name, code, n=4):
    # The service refuses large boxes for dense layers, so every layer is read in small tiles.
    boxes = [(WEST + (EAST - WEST) * i / n, SOUTH + (NORTH - SOUTH) * j / n,
              WEST + (EAST - WEST) * (i + 1) / n, SOUTH + (NORTH - SOUTH) * (j + 1) / n) for i in range(n) for j in range(n)]
    found = {}
    for box in boxes:
        page, pages = 1, 1
        while page <= pages:
            rows, pages = vworld(code, box, page)
            if rows is None:
                print(name, code, 'unavailable:', pages)
                return
            for f in rows:
                found[f.get('id') or json.dumps(f, sort_keys=True)] = f
            page += 1
    (RAW / f'{name}.json').write_text(json.dumps(list(found.values()), ensure_ascii=False), encoding='utf8')
    print(name, code, f'{len(found):,}', flush=True)


def osm():
    nodes, ways, relations = {}, {}, {}
    for i in range(2):
        for j in range(4):
            box = (WEST + .04 * i, SOUTH + .0205 * j, WEST + .04 * (i + 1), SOUTH + .0205 * (j + 1))
            data = json.loads(get('https://api.openstreetmap.org/api/0.6/map.json?bbox=%.4f,%.4f,%.4f,%.4f' % box))
            for e in data['elements']:
                {'node': nodes, 'way': ways, 'relation': relations}[e['type']][str(e['id'])] = e
    (RAW / 'osm.json').write_text(json.dumps(dict(nodes=nodes, ways=ways, relations=relations), ensure_ascii=False), encoding='utf8')
    print('osm', len(nodes), len(ways), len(relations), flush=True)


def dem():
    path = RAW / 'dem.tif'
    if not path.exists():
        path.write_bytes(get(DEM))
    print('dem', path.stat().st_size, flush=True)


if __name__ == '__main__':
    RAW.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(5) as pool:
        jobs = [pool.submit(layer, *item) for item in LAYERS.items()] + [pool.submit(osm), pool.submit(dem)]
        for job in jobs:
            job.result()
