"""Download one municipality of GIS건물통합정보 from the V-World WFS as a portable shapefile.

The key is read from VWORLD_API_KEY and is never written to the output.
Fields, code page and projection follow the AL_D010 files in jeonbuk/.
"""
import argparse, hashlib, json, os, re, struct, sys, time, urllib.error, urllib.parse, urllib.request, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = '국토교통부 GIS건물통합정보 (공공누리 제1유형) https://www.data.go.kr/data/15083092/fileData.do'
SERVICE = 'https://api.vworld.kr/ned/wfs/getBldgisSpceWFS'
LIMIT = 1000
# Municipality: name, EPSG:5186 bounds that cover it, legal districts (A3 -> A4).
AREAS = {'51210': ('속초시', (324000, 611000, 344000, 632000), '강원특별자치도 속초시', {
    '101': '영랑동', '102': '동명동', '103': '중앙동', '104': '금호동', '105': '청학동', '106': '교동', '107': '노학동',
    '108': '조양동', '109': '청호동', '110': '대포동', '111': '도문동', '112': '설악동', '113': '장사동'})}
FIELDS = dict(A0='src_objectid', A1='gis_idntfc_no', A2='pnu', A3='ld_cpsg_code', A6='regstr_se_code', A8='buld_prpos_code',
              A10='strct_code', A12='ar', A13='use_confm_de', A14='totar', A15='plot_ar', A16='hg', A17='btl_rt', A18='measrmt_rt',
              A19='buld_idntfc_no', A20='violt_bild', A21='refrn_systm_cntc_no', A22='last_updt_dt', A23='src_signgu_code',
              A24='buld_nm', A25='dong_nm', A26='ground_floor_co', A27='undgrnd_floor_co', A28='data_creat_change_de')


def template():
    """DBF field layout, projection and code names, taken from the existing Jeonbuk data."""
    names, layout, prj = {'A7': {}, 'A9': {}, 'A11': {}}, None, None
    for path in sorted((ROOT / 'jeonbuk').glob('AL_D010_*.zip')):
        with zipfile.ZipFile(path) as z, z.open(path.stem + '.dbf') as db:
            head = db.read(32)
            count, size, width = struct.unpack_from('<IHH', head, 4)
            raw = db.read(size - 32)
            if layout is None:
                layout, start = [], 1
                for j in range(0, len(raw) - 1, 32):
                    layout.append((raw[j:j + 11].split(b'\0')[0].decode(), chr(raw[j + 11]), raw[j + 16], start))
                    start += raw[j + 16]
                first, prj = head + raw, z.read(path.stem + '.prj')
                at = {k: slice(s, s + n) for k, _, n, s in layout}
            for _ in range(count):
                row = db.read(width)
                for code, label in (('A6', 'A7'), ('A8', 'A9'), ('A10', 'A11')):
                    key = row[at[code]].strip(b' \0')
                    if key and key not in names[label]:
                        names[label][key] = row[at[label]].split(b'\0')[0].strip()
    return first, layout, prj, names


def request(box, key):
    query = dict(key=key, typename='dt_d010', bbox=','.join(map(str, box)) + ',EPSG:5186', srsName='EPSG:5186',
                 maxFeatures=LIMIT, resultType='results', output='application/json')
    for attempt in range(6):
        try:
            with urllib.request.urlopen(SERVICE + '?' + urllib.parse.urlencode(query), timeout=90) as r:
                body = r.read().decode('utf8')
            if not body.startswith('{'):
                raise ValueError(re.sub(r'<[^>]+>|\s+', ' ', body)[:300].replace(key, '***'))
            return json.loads(body)
        except (OSError, ValueError) as error:
            if attempt == 5:
                sys.exit(f'V-World request failed: {str(error).replace(key, "***")}')
            time.sleep(2 ** attempt)


def collect(box, key, found):
    data = request(box, key)
    if data['totalFeatures'] > len(data['features']) or len(data['features']) >= LIMIT:
        x, y, X, Y = box
        if X - x < 2:
            raise ValueError(f'Too many overlapping records at {box}')
        u, v = (x + X) / 2, (y + Y) / 2
        for part in ((x, y, u, v), (u, y, X, v), (x, v, u, Y), (u, v, X, Y)):
            collect(part, key, found)
        return
    for f in data['features']:
        # A building on a tile edge is returned twice. Attributes and shape together identify it.
        found[json.dumps([f['properties'], f['geometry']], sort_keys=True)] = f
    print(f'{len(found):,}', end='\r', flush=True)


def shape(geometry):
    """MultiPolygon to an ESRI polygon record: outer rings clockwise, holes anticlockwise."""
    rings = []
    for polygon in geometry['coordinates'] if geometry else []:
        for k, ring in enumerate(polygon):
            ring = [tuple(p[:2]) for p in ring]
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:]))
            rings.append(ring[::-1] if (area > 0) == (k == 0) else ring)
    if not rings:
        return struct.pack('<i', 0), None
    pts = [p for r in rings for p in r]
    box = (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    starts = [sum(map(len, rings[:k])) for k in range(len(rings))]
    return (struct.pack('<i4d2i', 5, *box, len(rings), len(pts)) + struct.pack(f'<{len(rings)}i', *starts)
            + b''.join(struct.pack('<2d', *p) for p in pts)), box


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code', choices=AREAS)
    ap.add_argument('--out', type=Path, required=True, help='new directory')
    args = ap.parse_args()
    key = os.environ.get('VWORLD_API_KEY')
    if not key:
        ap.error('Set VWORLD_API_KEY (https://www.vworld.kr/dev/v4api.do)')
    if (args.out / 'index.json').exists():
        ap.error('Choose a new output directory to protect existing datasets')
    city, box, prefix, districts = AREAS[args.code]
    first, layout, prj, names = template()
    found = {}
    collect(box, key, found)
    rows = [f for f in found.values() if f['properties']['ld_cpsg_code'].startswith(args.code)]
    rows.sort(key=lambda f: (f['properties']['ld_cpsg_code'], f['properties']['src_objectid'], f['properties']['gis_idntfc_no']))
    for f in rows:  # Buildings at the edge of the bounds would mean that they are too small.
        b = shape(f['geometry'])[1]
        if b and (b[0] < box[0] + 5 or b[1] < box[1] + 5 or b[2] > box[2] - 5 or b[3] > box[3] - 5):
            raise ValueError('Extend the bounds in AREAS')
    shp, shx, dbf, total = bytearray(), bytearray(), bytearray(), [float('inf')] * 2 + [-float('inf')] * 2
    for i, f in enumerate(rows, 1):
        p = f['properties']
        jibun = f"{int(p['mnnm'])}" + (f"-{int(p['slno'])}" if int(p['slno'] or 0) else '')
        if p['pnu'][10:11] == '2':
            jibun = '산 ' + jibun
        cell = {k: p[v] for k, v in FIELDS.items()}
        cell['A4'] = f"{prefix} {districts[p['ld_cpsg_code'][5:8]]}"
        cell['A5'] = jibun
        for label, code in (('A7', 'regstr_se_code'), ('A9', 'buld_prpos_code'), ('A11', 'strct_code')):
            cell[label] = names[label].get((p[code] or '').encode(), b'')
        dbf += b' '
        for name, kind, size, _ in layout:
            v = cell[name]
            if kind == 'D':
                raw = re.sub(r'\D', '', v or '')[:8].encode().ljust(size)
            elif kind == 'N':
                v = v or 0
                raw = (str(v) if size < 18 else f'{v:.15f}'[:size]).encode().rjust(size)
            else:
                raw = v if isinstance(v, bytes) else (str(v) if v is not None else '').encode('cp949', 'replace')
                raw = raw.ljust(size, b'\0')
            if len(raw) != size:
                raise ValueError((name, v))
            dbf += raw
        geom, b = shape(f['geometry'])
        if b:
            total = [min(total[0], b[0]), min(total[1], b[1]), max(total[2], b[2]), max(total[3], b[3])]
        shx += struct.pack('>2i', (100 + len(shp)) // 2, len(geom) // 2)
        shp += struct.pack('>2i', i, len(geom) // 2) + geom

    def head(size):
        return struct.pack('>7i', 9994, 0, 0, 0, 0, 0, (100 + size) // 2) + struct.pack('<2i4d', 1000, 5, *total) + bytes(32)
    date = max(re.sub(r'\D', '', f['properties']['last_updt_dt'] or '')[:8] for f in rows)
    first = bytearray(first)
    first[4:8] = struct.pack('<I', len(rows))
    base = f'VWORLD_D010_{args.code}_{date}'
    args.out.mkdir(parents=True, exist_ok=True)
    out = args.out / (base + '.zip')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        z.writestr(base + '.shp', head(len(shp)) + shp)
        z.writestr(base + '.shx', head(len(shx)) + shx)
        z.writestr(base + '.dbf', bytes(first) + dbf + b'\x1a')
        z.writestr(base + '.prj', prj)
        z.writestr(base + '.cpg', 'CP949')
        z.writestr('SOURCE.txt', f'{SOURCE}\nV-World WFS dt_d010 ({SERVICE}) → {city}. 갱신일 {date}. 좌표 EPSG:5186 유지. '
                                 'A4·A5·A7·A9·A11은 코드에서 변환\n')
    digest = hashlib.sha256(out.read_bytes()).hexdigest()
    index = dict(source=SOURCE, input='V-World WFS dt_d010', areas=[dict(code=args.code, name=city, file=out.name, count=len(rows),
                 bytes=out.stat().st_size, sha256=digest)], records=len(rows))
    (args.out / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf8', newline='\n')
    print(f'{out}: {len(rows):,} records')


if __name__ == '__main__':
    main()
