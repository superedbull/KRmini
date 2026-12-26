"""Recheck every old road candidate on the actual paths in two local builds.

Only pass trusted HTML. A graph match is a plan-view observation, never a
decision on right of way, direction, grade separation or road completion.
"""
import argparse
import csv
import heapq
import math
from collections import Counter, defaultdict
from pathlib import Path

from shapely import STRtree
from shapely.geometry import LineString

from cover import DIST, csv_out, points, snapshot, road_shapes, union
from network import triage


def key(row):
    return tuple(sorted([row['출발원선'], row['상대원선']]))


class Network:
    def __init__(self, data):
        self.lines = {road['id']: points(road['a']) for road in data['network']}
        self.graph = defaultdict(list)
        # Explicit vertices only. A projected crossing, near-miss, or
        # overlapping wide stroke must not create a route through a block.
        for i, path in self.lines.items():
            for a, b in zip(path, path[1:]):
                distance = math.dist(a, b)
                self.graph[a].append((b, i, distance))
                self.graph[b].append((a, i, distance))
        self.paint = road_shapes(data)[0]
        self.index = STRtree(self.paint)

    def trace(self, a, b, limit):
        todo, dist, back = [(0., a)], {a: 0.}, {}
        while todo:
            cost, p = heapq.heappop(todo)
            if p == b:
                break
            if cost > dist[p]:
                continue
            for q, i, d in self.graph.get(p, ()):
                if cost+d <= limit and cost+d < dist.get(q, math.inf):
                    dist[q] = cost+d
                    back[q] = p, i
                    heapq.heappush(todo, (cost+d, q))
        if b not in back:
            return None
        vertices, ids = [b], []
        while vertices[-1] != a:
            prev, i = back[vertices[-1]]
            vertices.append(prev)
            if not ids or i != ids[-1]:
                ids.append(i)
        line = LineString(vertices[::-1])
        asphalt = union([self.paint[i] for i in self.index.query(line, predicate='intersects')])
        return dist[b], line.difference(asphalt).length, ' '.join(map(str, ids[::-1]))

    def check(self, row, original):
        ends = []
        for label, prefix in [('출발원선', '시작'), ('상대원선', '도착')]:
            i = row[label]
            p = row[prefix+'X'], row[prefix+'Z']
            old, new = original.lines.get(i), self.lines.get(i)
            if not old or not new:
                return None
            # For a moved terminal follow the same end of the same source
            # road, never the nearest geometry belonging to a different road.
            side = min([0, -1], key=lambda k: math.dist(old[k], p))
            if math.dist(old[side], p) < .01:
                q = new[side]
            elif p in new:
                q = p
            else:
                return None
            if math.dist(p, q) > 20:
                return None
            ends.append(q)
        if ends[0] == ends[1]:
            return 0., 0., '접점 공유'
        return self.trace(*ends, 1.3 * row['간격m'])


def visible(result):
    return result is not None and result[1] <= .01


def read_queue(path):
    """Preserve the previous release's unconfirmed cases, including dropped pairs."""
    with path.open(encoding='utf-8-sig', newline='') as stream:
        rows = list(csv.DictReader(stream))
    for row in rows:
        for k in ('출발원선', '상대원선', '차로수'):
            row[k] = int(row[k])
        for k in ('시작X', '시작Z', '도착X', '도착Z', '간격m', '미도색m'):
            row[k] = float(row[k])
    if len({key(row) for row in rows}) != len(rows):
        raise ValueError('Duplicate pair in previous queue')
    return rows


def carry(rows, detected):
    # Exact baseline vertices survive CSV rounding. Reuse a detection only
    # if it refers to the same terminals, never replace a changed pair by ID.
    def terminals(row):
        return {row[k]: (row[p+'X'], row[p+'Z'])
                for k, p in [('출발원선', '시작'), ('상대원선', '도착')]}
    available = {key(r): r for r in detected}
    result = []
    for row in rows:
        match = available.get(key(row))
        if match:
            coords = terminals(match)
            if all(math.dist(coords[k], v) <= .0001 for k, v in terminals(row).items()):
                row = match
        result.append(row)
    return result


def review(before, after, folder, queue=None):
    old, now = Network(before), Network(after)
    detected, current = triage(before), triage(after)
    baseline = carry(read_queue(queue), detected) if queue else detected
    left, right = {key(r) for r in baseline}, {key(r) for r in current}
    assert len(left) == len(baseline) and len(right) == len(current)
    records, pending = [], []
    for row in baseline:
        prev, updated = old.check(row, old), now.check(row, old)
        listed = key(row) in right
        if visible(updated):
            status = '기존 경로 확인' if visible(prev) else '보정 후 경로 확인'
        elif visible(prev):
            status = '연속성 재검토'
        else:
            status = '판독 필요' if listed else '후보 변경 재검토'
        note = dict(row, 상태=status, 재검출='예' if listed else '아니요')
        for version, info in [('이전', prev), ('현재', updated)]:
            note[version+'경로m'], note[version+'경로미도색m'], note[version+'경유원선'] = info or ('', '', '')
        records.append(note)
        if not visible(updated):
            pending.append(dict(row, 상태=status))
    old_ids = {key(r) for r in detected}
    checked = []
    for row in current:
        if key(row) in left:
            continue
        # A bend that already had a continuous route can be flagged on
        # every build. Recheck it, and reopen immediately on a regression.
        if (queue and key(row) in old_ids and visible(old.check(row, now))
                and visible(now.check(row, now))):
            checked.append(dict(row, 상태='기존 경로 유지'))
        else:
            pending.append(dict(row, 상태='새 후보 판독 필요'))
    folder.mkdir(exist_ok=True, parents=True)
    if queue:
        csv_out(folder, 'rechecked.csv', checked, columns=(current or baseline)[0].keys())
    csv_out(folder, 'reconciled.csv', records)
    csv_out(folder, 'remaining.csv', pending, columns=baseline[0].keys())
    print('baseline', len(left), 're-detected', len(left & right), 'current', len(right),
          'new', len(right-left)-len(checked), 'retained', len(checked), 'pending', len(pending), Counter(r['상태'] for r in records))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before', type=Path, required=True)
    parser.add_argument('--html', type=Path, default=DIST/'index.html')
    parser.add_argument('--out', type=Path, default=DIST/'coverage')
    parser.add_argument('--queue', type=Path, help='previous release remaining.csv')
    args = parser.parse_args()
    baseline, origin = snapshot(args.before)
    current, target = snapshot(args.html)
    print(origin, target)
    review(baseline, current, args.out, args.queue)
