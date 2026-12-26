"""Triage visible road gaps, including anonymous, long and T junctions.

Run on trusted, self-built HTML only. Never modifies a road or assigns
a grade, lane count or right of access. Output is a review queue.
"""
import argparse
import math
from pathlib import Path
from shapely.geometry import LineString, Point
from shapely import STRtree
from cover import DIST, csv_out, points, road_shapes, snapshot, union


def score(a, b, c):
    # Cosine of the turn as one goes from a to b and on to c.
    dx, dz = b[0]-a[0], b[1]-a[1]
    u, v = c[0]-b[0], c[1]-b[1]
    return (dx*u+dz*v) / max(1e-10, math.hypot(dx, dz)*math.hypot(u, v))


def triage(data):
    roads = data['network']
    lines = [LineString(points(r['a'])) for r in roads]
    lookup = STRtree(lines)
    shapes = road_shapes(data)[0]
    paint = STRtree(shapes)
    # Ignore strands of the same continuous road (including bends). A
    # crossing with another named street does not imply continuity.
    parent = list(range(len(roads)))

    def root(i):
        while i != parent[i]:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i, line in enumerate(lines):
        if roads[i]['name']:
            for p in (line.coords[0], line.coords[-1]):
                for j in lookup.query(Point(p), predicate='dwithin', distance=.6):
                    if i != j and roads[j]['name'] == roads[i]['name']:
                        parent[root(j)] = root(i)
    pairs = {}
    for i, (a, line) in enumerate(zip(roads, lines)):
        if line.length < 1:
            continue
        for direction in [1, -1]:
            p = line.coords[-1 if direction == 1 else 0]
            u = line.interpolate(max(0, line.length-16) if direction == 1 else min(16, line.length)).coords[0]
            pt = Point(p)
            # Don't propose a T across an adjacent road if already connected.
            near = lookup.query(pt, predicate='dwithin', distance=420)
            connected = [j for j in lookup.query(pt, predicate='dwithin', distance=.6) if j != i]
            joined = bool(connected)
            # A named segment may continue under a different name through
            # an intersection. Avoid skipping across an existing curve.
            def forward(j):
                other = lines[j]
                t = other.project(pt)
                return any(score(u,p,other.interpolate(d).coords[0]) > .65
                           for d in (max(0,t-14), min(t+14,other.length))
                           if abs(d-t) > 1)
            if any(forward(j) and roads[j]['n'] >= min(a['n'], 2) for j in connected):
                continue
            options = []
            for j in near:
                if i == j:
                    continue
                b, other = roads[j], lines[j]
                same = bool(a['name'] and a['name'] == b['name'])
                if (same and root(i) == root(j)) or (not same and joined):
                    continue
                if not same and pt.distance(other) > (140 if a['n'] >= 2 else 70):
                    continue
                q = other.interpolate(other.project(pt)).coords[0]
                distance = math.dist(p, q)
                if distance < (a['w'] + b['w']) * .5 + .1:
                    continue
                aim = score(u, p, q)
                if aim < (.78 if same else .94):
                    continue
                opposite = -1
                for end in (0, -1):
                    if math.dist(q, other.coords[end]) < 2:
                        toward = min(16, other.length)
                        v = other.interpolate(toward if end == 0 else other.length-toward).coords[0]
                        opposite = max(opposite, score(p, q, v))
                if opposite < .7 and (same or distance > 105):
                    continue
                if (joined or distance > 110) and min(a['n'], b['n']) < 2:
                    continue
                kind = '동명 양끝' if same else '맞은편 끝' if opposite >= .7 else '교차 접근'
                options.append((int(not same), distance, b['id'], q, kind, b['name']))
            for _, distance, bid, q, kind, name in sorted(options)[:1]:
                key = tuple(sorted((a['id'], bid)))
                if key in pairs:
                    continue
                chord = LineString([p, q])
                covered = union([shapes[k] for k in paint.query(chord, predicate='intersects')])
                gap = chord.difference(covered).length
                if gap < 1:
                    continue
                x, z = (p[0]+q[0])/2, (p[1]+q[1])/2
                lon, lat = 128.585+x/87599.34466348453, 38.195-z/111000
                mx = 6378137*math.radians(lon)
                my = 6378137*math.asinh(math.tan(math.radians(lat)))
                link = f'https://map.naver.com/p?c={mx:.2f},{my:.2f},17.00,0,0,'
                pairs[key] = dict(유형=kind, 출발원선=a['id'], 도로명=a['name'], 차로수=a['n'],
                                  상대원선=bid, 상대도로명=name, 간격m=distance, 미도색m=gap,
                                  시작X=p[0], 시작Z=p[1], 도착X=q[0], 도착Z=q[1],
                                  일반지도=link+'0,dh', 위성지도=link+'1,dh',
                                  거리뷰위치=f'https://map.kakao.com/link/roadview/{lat:.7f},{lon:.7f}',
                                  상태='판독 필요')
    return sorted(pairs.values(), key=lambda r: (-r['차로수'], -r['미도색m'], r['출발원선']))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=DIST/'index.html')
    parser.add_argument('--out', type=Path, default=DIST/'coverage'/'network.csv')
    args = parser.parse_args()
    data, digest = snapshot(args.html)
    queue = triage(data)
    args.out.parent.mkdir(exist_ok=True, parents=True)
    csv_out(args.out.parent, args.out.name, queue)
    print(digest, len(data['network']), 'roads', len(queue), 'pairs to verify')
