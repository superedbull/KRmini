"""Check one municipality or the complete KRmini Jeonbuk catalog (Python 3.11+)."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1] / 'jeonbuk'


def select(root, prefix=''):
    catalog = json.loads((root / 'index.json').read_text(encoding='utf-8-sig'))
    entries = catalog['areas']
    if len({r['file'] for r in entries}) != len(entries) or sum(r['count'] for r in entries) != catalog['records']:
        raise ValueError('Duplicate ZIP or inconsistent catalog record count')
    areas = [r for r in entries if r['code'].startswith(prefix)]
    if not areas:
        raise ValueError(f'Unknown area {prefix!r}')
    return areas


def verify(root, area):
    path = root / area['file']
    def check(ok, what):
        if not ok:
            raise ValueError(f'{path.name}: {what}')
    check(path.stat().st_size == area['bytes'], 'byte length')
    with path.open('rb') as f:
        check(hashlib.file_digest(f, 'sha256').hexdigest() == area['sha256'], 'SHA-256')
    prefix = path.stem + '.'
    n = area['count']
    with ZipFile(path) as z:
        check(z.testzip() is None, 'CRC')
        check(b'5186' in z.read(prefix + 'prj'), 'projection')
        check(z.read(prefix + 'cpg').strip().upper() == b'CP949', 'code page')
        check(b'GIS' in z.read('SOURCE.txt'), 'source')
        with z.open(prefix + 'dbf') as db:
            rows, header, width = struct.unpack_from('<IHH', db.read(32), 4)
            check(rows == n and z.getinfo(prefix + 'dbf').file_size == header + rows * width + 1, 'DBF rows')
        index = z.read(prefix + 'shx')
        check(len(index) == 100 + 8 * n, 'SHX rows')
        with z.open(prefix + 'shp') as shp:
            for head, ext in [(shp.read(100), 'shp'), (index[:100], 'shx')]:
                check(struct.unpack_from('>I', head, 0)[0] == 9994, ext + ' header')
                check(struct.unpack_from('<I', head, 32)[0] == 5, ext + ' polygon type')
                check(struct.unpack_from('>I', head, 24)[0] * 2 == z.getinfo(prefix + ext).file_size, ext + ' size')
            for i, (pos, length) in enumerate(struct.iter_unpack('>II', index[100:]), 1):
                check(shp.tell() == pos * 2, 'index offset')
                check(struct.unpack('>II', shp.read(8)) == (i, length), 'shape record')
                check(len(shp.read(length * 2)) == length * 2, 'truncated geometry')
            check(not shp.read(1), 'trailing shape')
    return n


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('area', nargs='?', default='', help='e.g. 52140 or 52140_urban')
    p.add_argument('--root', type=Path, default=ROOT)
    args = p.parse_args()
    areas = select(args.root, args.area)
    total = 0
    for item in areas:
        total += verify(args.root, item)
        print('OK', item['code'], item['count'], flush=True)
    print(f'{len(areas)} ZIPs, {total:,} records verified')
