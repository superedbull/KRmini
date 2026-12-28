"""Check the two v37 photo reviews against the original frontage register.

Usage: python3 -B audit/front37.py road-records25.csv [outlines.json]
"""
from collections import Counter
from pathlib import Path
import csv
import json
import re
import sys

root = Path(__file__).resolve().parents[1]
out = root / 'dist/audit'


def read(path):
    with path.open(encoding='utf-8-sig') as f:
        return list(csv.reader(f))


def write(path, rows):
    with path.open('w', encoding='utf-8-sig', newline='') as f:
        csv.writer(f, lineterminator='\n').writerows(rows)


rows = read(Path(sys.argv[1]))[1:]
wall = {(r[4], r[5]): r for r in rows}
keys = {r[7]: r for r in rows if r[7] != '보류'}
assert len(wall) == len(rows) == 39876 and len(keys) == 39797
current = read(out / 'front36.csv')
assert len(current) == 219
previous = {(r[7], r[9]) for r in current[1:]}
assert len(previous & wall.keys()) == 162
old_buildings = {b for b, j in previous}
added = set()
added_buildings = set()

for stem, expected in [('east37', (16, 23, 17)), ('west37', (13, 15, 13))]:
    js = (root / 'detail' / (stem + '.js')).read_text(encoding='utf-8')
    items = re.findall(r"^frontage28\((\d+),'([^']+)',\[([0-9,]+)\],", js, re.M)
    used = set()
    faces = set()
    lines = (root / 'audit' / (stem + '.md')).read_text(encoding='utf-8').splitlines()
    for n, line in enumerate(lines, 1):
        match = re.match(r'^\|\s*(road-\d+-\d+)\s*\|', line)
        if not match:
            continue
        key = match[1]
        r = keys[key]
        b, front = r[4:6]
        record, = [item for item in items if item[0] == b]
        edges = record[2].split(',')
        assert b not in used and front in edges, (key, b, front)
        # Both tables specify the original side, lot, building and wall IDs.
        # West lists the details in one cell and East splits them over two.
        cells = line.split('|')
        detail = cells[2] if stem == 'west37' else cells[2] + ' ' + cells[3]
        assert r[2] in cells[2] and record[1] in detail and 'B' + b in detail, (stem, key)
        assert re.findall(r'j(\d+)', detail.replace('·', ' j')) == edges, (stem, key, edges)
        used.add(b)
        for j in edges:
            pair = (b, j)
            assert pair not in previous and pair not in added, (stem, key, pair)
            faces.add(pair)
            added.add(pair)
            w = wall.get(pair)
            target = [w[0], w[2], w[7]] if w else ['대장 외', '', '']
            current.append([37, stem + '.md', n, key, r[0], r[2], record[1], b,
                            front, j, *target, '사진 대조 및 부분 반영', '부분 반영'])
    assert len(used) == len(items)
    assert (len(used), len(faces), len(faces & wall.keys())) == expected, stem
    added_buildings.update(used)

# 1109 has two separate street elevations, with j5 already reviewed in v35.
assert added_buildings & old_buildings == {'6336'}
assert ('6336', '5') in previous and ('6336', '4') in added
hits = {(r[7], r[9]) for r in current[1:]}
assert len(hits) == len(current) - 1 == 256 and len({b for b, j in hits}) == 193
assert len(hits & wall.keys()) == 192
assert ('11678', '1') not in hits and ('6321', '1') not in hits

summary = read(out / 'front-sides36.csv')
summary[0][5] = summary[0][5].replace('27~36판', '27~37판')
count = Counter(tuple(r[:3]) for k, r in wall.items() if k in hits)
reviewed = {r[3] for r in current[1:]}
other = Counter(tuple(r[:3]) for r in keys.values()
                if (r[4], r[5]) not in hits and r[7] in reviewed)
for row in summary[1:]:
    group = tuple(row[:3])
    row[6] = other[group]
    row[5] = count[group]
    row[7] = int(row[3]) - row[5]
    assert 0 <= row[6] <= row[7]
assert sum(r[5] for r in summary[1:]) == 192
assert sum(r[7] for r in summary[1:]) == 39684

# Public keys address the unfiltered list. Compare IDs, never row offsets.
if len(sys.argv) > 2:
    live = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
    raw = {(str(i), str(j)): f'road-{k}-{n}' for i, j, r, k, n in live['sites']}
    disabled = {str(i) for i, _, _, _, flag, _ in live['parts'] if flag}
    assert set(wall) <= raw.keys()
    assert all(not r[12] or r[12] == raw[(r[7], r[9])] for r in current[1:])
    assert not added_buildings & disabled
    changes = [['건물 ID', '벽면 ID', '도로명 또는 묶음', '측면', '25판 대장 키', '37판 탐색 원키', '37판 표시']]
    for key, r in wall.items():
        if r[7] == raw[key] and r[4] not in disabled:
            continue
        changes.append([*key, r[0], r[2], r[7], raw[key],
                        '표시 보류' if r[4] in disabled else '표시'])
    assert sum(r[4] != '보류' and r[4] != r[5] for r in changes[1:]) == 2391
    write(out / 'front-keys37.csv', changes)
    print('Updated and held', len(changes) - 1)

write(out / 'front37.csv', current)
write(out / 'front-sides37.csv', summary)
print('Fronts 27–37', len(hits), sum(r[5] for r in summary[1:]), 'matching records')
for row in summary[1:]:
    if row[5]:
        print(row)
