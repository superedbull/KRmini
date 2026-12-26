"""Rank a previous queue against a trusted local Mini Sokcho HTML.

The original candidate chord never moves. A flat-ended buffer of half
the narrower displayed width is a hypothetical strip, not a design width.
No roads are edited. Even clear chords require aerial and street review.
"""
import argparse
import json
import math
from collections import Counter
from pathlib import Path

from shapely import STRtree
from shapely.geometry import LineString, Point

from cover import DIST, EPS, body, csv_out, sha, snapshot, union
from reconcile import Network, read_queue, visible


def city_lots(html):
    # snapshot.cjs probes emitted meshes inside a limited set of windows.
    # Read the full build's own adjusted footprints for citywide screening.
    text = html.read_text(encoding='utf-8')
    pos = text.index(',D={"lon":') + 3
    district, _ = json.JSONDecoder().raw_decode(text, pos)
    retired = set(district.get('retiredBuildings', []))
    for i, b in enumerate(district['buildings']):
        if i not in retired:
            yield i, body(dict(lot=b[8], n=b[13],
                               triangles=b[9] if len(b[8]) != 2*b[13] else None))


def original_node(vertices, p):
    # CSVs preserve four decimal places. Never snap a mid-edge projection
    # to another road or treat a grade-separated crossing as a shared node.
    candidates = {v for v in vertices if math.dist(v, p) < .00008}
    return next(iter(candidates)) if len(candidates) == 1 else None


def screen(data, lots, rows):
    lots = list(lots)
    tree = STRtree([g for _, g in lots])
    graph = Network(data)
    widths = {r['id']: r['w'] for r in data['network']}
    result = []
    for row in rows:
        a, b = row['출발원선'], row['상대원선']
        p, q = [(row[k+'X'], row[k+'Z']) for k in ('시작', '도착')]
        chord = LineString([p, q])
        if not chord.is_valid or chord.length == 0:
            raise ValueError(f'Invalid candidate R{a} R{b}')
        lines = [graph.lines.get(i) for i in (a, b)]
        # Any junction elsewhere on this pair is informative, but cannot
        # resolve the original terminal-to-terminal question by itself.
        shared = sorted(set(lines[0]).intersection(lines[1])) if all(lines) else []
        width = min(widths[a], widths[b]) if all(lines) else None
        if width is not None and (not math.isfinite(width) or width <= 0):
            raise ValueError(f'Invalid display width R{a} R{b}')
        strip = chord.buffer(width/2, cap_style='flat') if width else None
        center, band = [], []
        for j in tree.query(strip if width else chord):
            i, shape = lots[j]
            # Boundary-only contact does not cut through a building.
            if chord.relate_pattern(shape, 'T********'):
                center.append(i)
            if width and strip.intersection(shape).area > EPS:
                band.append(i)
        paint = union([graph.paint[i] for i in graph.index.query(chord, predicate='intersects')])
        missing = chord.difference(paint).length
        route = None
        if not all(lines):
            relation = '원선 없음'
        elif any(LineString(v).distance(Point(t)) > .00008 for v, t in zip(lines, (p, q))):
            relation = '원선 위치 변경'
        else:
            start, end = [original_node(v, t) for v, t in zip(lines, (p, q))]
            if start is None or end is None:
                relation = '원선 내부 투영점'
            else:
                route = graph.trace(start, end, chord.length * 1.3)
                if visible(route):
                    relation = '직선 접속' if route[0] <= chord.length + .0001 else '굴곡 경로'
                else:
                    relation = '경로 미도색' if route else '근거리 경로 미확인'
        if visible(route):
            rank = '5 기존 경로 대조'
        elif relation in ('원선 없음', '원선 위치 변경'):
            rank = '4 원선 추적'
        elif center:
            rank = '3 건물 관통 우회 검토'
        elif band:
            rank = '2 폭 저촉 검토'
        else:
            rank = '1 지도 우선 판독'
        result.append(dict(row, 판독순위=rank, 접속판정=relation,
                           두원선공유정점수=len(shared) if all(lines) else '',
                           두원선공유정점=' '.join(f'{x}/{z}' for x, z in shared),
                           현재경로m=route[0] if route else '', 현재경유원선=route[2] if route else '',
                           현재경로미도색m=route[1] if route else '', 직선미도색m=missing,
                           가정폭m=width or '', 관통동수=len(center), 관통B=' '.join(map(str, sorted(center))),
                           폭저촉동수=len(band) if width else '', 폭저촉B=' '.join(map(str, sorted(band)))))
    return sorted(result, key=lambda r: (r['판독순위'], -r['차로수'], -r['직선미도색m'], r['출발원선']))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=DIST/'index.html')
    parser.add_argument('--queue', type=Path, required=True)
    parser.add_argument('--out', type=Path, default=DIST/'coverage'/'screen.csv')
    args = parser.parse_args()
    if args.out.resolve() in (args.queue.resolve(), args.html.resolve()):
        parser.error('Output must be separate from input files')
    rows = read_queue(args.queue)
    if not rows:
        parser.error('Empty queue')
    data, digest = snapshot(args.html)
    result = screen(data, city_lots(args.html), rows)
    if sha(args.html) != digest:
        raise RuntimeError('Build changed during screening')
    args.out.parent.mkdir(parents=True, exist_ok=True)
    csv_out(args.out.parent, args.out.name, result)
    print(digest, len(result), 'pairs', Counter(r['판독순위'] for r in result))
    print(Counter(r['접속판정'] for r in result))


if __name__ == '__main__':
    main()
