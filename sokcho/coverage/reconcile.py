"""Recheck every old road candidate on the actual paths in two local builds.

Only pass trusted HTML. A graph match is a plan-view observation, never a
decision on right of way, direction, grade separation or road completion.
"""
import argparse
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
            old, new = original.lines[i], self.lines.get(i)
            if not new:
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


def review(before, after, folder):
    old, now = Network(before), Network(after)
    baseline, current = triage(before), triage(after)
    left, right = {key(r) for r in baseline}, {key(r) for r in current}
    assert len(left) == len(baseline) and len(right) == len(current)
    records, pending = [], []
    for row in baseline:
        v5, v6 = old.check(row, old), now.check(row, old)
        listed = key(row) in right
        if visible(v6):
            status = '기존 경로 확인' if visible(v5) else '보정 후 경로 확인'
        elif visible(v5):
            status = '연속성 재검토'
        else:
            status = '판독 필요' if listed else '후보 변경 재검토'
        note = dict(row, 상태=status, 재검출='예' if listed else '아니요')
        for version, info in [('이전', v5), ('현재', v6)]:
            note[version+'경로m'], note[version+'경로미도색m'], note[version+'경유원선'] = info or ('', '', '')
        records.append(note)
        if not visible(v6):
            pending.append(dict(row, 상태=status))
    for row in current:
        if key(row) not in left:
            pending.append(dict(row, 상태='새 후보 판독 필요'))
    folder.mkdir(exist_ok=True, parents=True)
    csv_out(folder, 'reconciled.csv', records)
    csv_out(folder, 'remaining.csv', pending, columns=baseline[0].keys())
    print('baseline', len(left), 're-detected', len(left & right), 'current', len(right),
          'new', len(right-left), 'pending', len(pending), Counter(r['상태'] for r in records))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--before', type=Path, required=True)
    parser.add_argument('--html', type=Path, default=DIST/'index.html')
    parser.add_argument('--out', type=Path, default=DIST/'coverage')
    args = parser.parse_args()
    baseline, origin = snapshot(args.before)
    current, target = snapshot(args.html)
    print(origin, target)
    review(baseline, current, args.out)
