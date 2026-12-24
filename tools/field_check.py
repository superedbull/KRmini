"""Geometry and photo review queue. Run node check-render.cjs --field in web/ first.
Road IDs and building IDs are indices for this build only. No third-party requests.
"""
import csv
import json
import math
from pathlib import Path
from collections import Counter
import numpy as np
import shapely as sh
from shapely.geometry import Polygon, LineString

out = Path(__file__).resolve().parents[1] / 'build'
data = json.loads((out / 'field-input.json').read_text(encoding='utf8'))
lon, lat, sx, sz = data['frame']


def pairs(a):
    return np.array(a).reshape((-1, 2))


def link(x, z, layer=0):
    X = 6378137 * math.radians(lon + x/sx)
    Y = 6378137 * math.asinh(math.tan(math.radians(lat - z/sz)))
    return f'https://map.naver.com/p?c={X:.2f},{Y:.2f},18.00,0,0,{layer},dh'


def surface(line, width, profile):
    if not profile:
        return line.buffer(width/2)
    # The engine paints the hull of each successive pair of round caps.
    # Zero-width gaps are omitted in both the renderer and this screen.
    p = np.array(profile).reshape((-1, 3))
    disks = sh.buffer(sh.points(p[:, :2]), p[:, 2]/2, quad_segs=16)
    return sh.union_all([sh.convex_hull(sh.union(disks[j-1], disks[j]))
                         for j in range(1, len(p)) if min(p[j-1, 2], p[j, 2]) >= .02])


def serial(ids):
    return ' '.join(str(v) for v in sorted(ids))


def safe(s):
    return "'" + s if s.startswith(('=', '+', '-', '@')) else s


ids = np.flatnonzero([bool(a) for a in data['lots']])
tree = sh.STRtree([Polygon(pairs(data['lots'][i])).buffer(0) for i in ids])
counts = Counter()
rows = []
names = Counter()
review = Counter()
centers, edges = set(), set()
for i, name, kind, xy, w, profile, source in sorted(data['roads']):
    line = LineString(pairs(xy))
    area = surface(line, w, profile)
    bounds = area.union(line).buffer(15)
    keys = tree.query(bounds, predicate='intersects')
    lots = tree.geometries[keys]
    local = ids[keys]
    middle = set(local[sh.length(sh.intersection(lots, line)) > .2])
    rim = set(local[sh.area(sh.intersection(lots, area)) > 1]) - middle
    centers.update(middle)
    edges.update(rim)
    counts['center_links'] += bool(middle)
    counts['edge_only_links'] += bool(rim and not middle)
    counts['center_pairs'] += len(middle)
    counts['edge_pairs'] += len(rim)
    counts['new_center_links'] += i >= 3297 and bool(middle)
    counts['new_edge_links'] += i >= 3297 and bool(rim)
    counts['revised_lines'] += xy != source
    counts['unnamed'] += not name
    counts['variable_width'] += bool(profile)
    if name:
        names[name] += 1
        if middle or rim:
            review[name] += 1
    m = line.interpolate(.5, normalized=True)
    rank = 1 if middle else 2 if rim else 3
    # Retain a queue entry even when a street had no geometric overlap.
    rows.append([rank, i, safe(name), kind, round(line.length, 1), w,
                 '가변' if profile else '일정', serial(middle), serial(rim),
                 serial(local), link(m.x,m.y), link(m.x,m.y,2), '전 구간 미완료'])
with open(out/'field_queue.csv', 'w', newline='', encoding='utf-8-sig') as f:
    writer = csv.writer(f)
    writer.writerow('순위 구간ID 도로명 분류 길이m 기본폭m 폭유형 중심선건물ID 가장자리건물ID 주변15m건물ID 네이버일반 네이버위성 거리뷰검수'.split())
    writer.writerows(sorted(rows))

south = data['south']
pool = sh.union_all([Polygon(pairs(a)).buffer(0) for a in south['marsh']] +
                    [LineString(pairs(a)).buffer(w/2) for w, a in south['channels']])
sh.prepare(pool)
counts['south_water_lots'] = len(tree.query(pool, predicate='intersects'))
for key in ('trees', 'bays'):
    xy = np.array([r[:2] for r in data[key]])
    counts['south_water_'+key] = int(sh.contains_xy(pool, xy[:, 0], xy[:, 1]).sum())
counts.update(dict(roads=len(rows), names=len(names), lots=len(ids),
                   center_lots=len(centers), edge_only_lots=len(edges-centers),
                   held_parts=len(south['held'])))
result = dict(counts=counts, review=review.most_common(12), priority={
    n: [names[n], review[n]] for n in '무왕로 하나로 선화로 동서로 인북로 마한로 서동로 동천로'.split()})
print(json.dumps(result, ensure_ascii=False))
(out/'field_summary.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf8')
assert len({r[1] for r in rows}) == len(data['roads'])
assert all(not r[7] for r in rows if r[1] >= 3361), 'New trail intersects a footprint'
assert not counts['south_water_lots'] and not counts['south_water_trees']
