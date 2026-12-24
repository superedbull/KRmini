"""Build a bidirectional work list from rendered coordinates. No imagery downloads.

Use after node check-render.cjs --geometry --field. See LEDGER.md.
Each task key includes a digest of its geometry. Edited geometry needs reinspection.
"""
from collections import Counter, defaultdict
import csv
import hashlib
import json
import math
from pathlib import Path

import numpy as np
import shapely as sh

HERE = Path(__file__).resolve().parent
BUILD = HERE.parent / 'build'
PRIORITY = ('부송동', '영등동', '어양동')
MAX_SPAN = 75.0


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def key(label, *args):
    stamp = json.dumps(args, separators=(',', ':')).encode()
    return label + '-' + hashlib.sha256(stamp).hexdigest()[:16]


def save(name, header, rows):
    def safe(t):
        return "'" + t if isinstance(t, str) and t.startswith(('=', '+', '-', '@')) else t
    dest = BUILD / (name + '.csv')
    tmp = dest.with_suffix('.tmp')
    with tmp.open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header.split())
        w.writerows([safe(x) for x in r] for r in rows)
    tmp.replace(dest)


def links(pt, frame):
    lon, lat, sx, sz = frame
    x = 6378137 * math.radians(lon + pt[0]/sx)
    y = 6378137 * math.asinh(math.tan(math.radians(lat - pt[1]/sz)))
    return [f'https://map.naver.com/p?c={x:.2f},{y:.2f},18.00,0,0,{layer},dh' for layer in (0, 2)]


def chainages(polys):
    """Exact 2D junctions and possible grade crossings, including self-crossings.

    Collinear overlaps are split at both ends. A crossing does not imply a
    routable junction. No snapping, geometry edits or new model roads.
    """
    owner = np.repeat(np.arange(len(polys)), [len(v)-1 for v in polys])
    a = np.concatenate([v[:-1] for v in polys])
    b = np.concatenate([v[1:] for v in polys])
    edges = sh.linestrings(np.stack([a, b], axis=1))
    lengths = [np.r_[0., np.cumsum(np.linalg.norm(np.diff(v, axis=0), axis=1))]
               for v in polys]
    base = np.concatenate([d[:-1] for d in lengths])
    u, v = sh.STRtree(edges).query(edges, predicate='intersects')
    keep = (u < v) & ((owner[u] != owner[v]) | (v > u + 1))
    u, v = u[keep], v[keep]
    cuts = [{0., float(d[-1])} for d in lengths]
    for p, q, cross in zip(u, v, sh.intersection(edges[u], edges[v])):
        for xy in np.asarray(cross.coords):
            for segment in (p, q):
                road = owner[segment]
                s = float(base[segment] + np.linalg.norm(xy - a[segment]))
                if .001 < s < lengths[road][-1]-.001:
                    cuts[road].add(round(s, 6))
    return lengths, cuts


def spans(xy, distance, cuts):
    def at(s):
        return [np.interp(s, distance, xy[:, i]) for i in range(2)]
    pos = sorted(cuts)
    for branch, (start, stop) in enumerate(zip(pos, pos[1:])):
        n = max(1, math.ceil((stop-start)/MAX_SPAN))
        steps = np.linspace(start, stop, n+1)
        for a, b in zip(steps, steps[1:]):
            inside = xy[(distance > a) & (distance < b)]
            line = sh.LineString(np.vstack([at(a), inside, at(b)]))
            yield branch, a, b, line


def serial(values):
    return ' '.join(str(v) for v in sorted(values))


def legal_labels():
    if (HERE.parent/'web/yard-check.json').exists():
        buildings = read(HERE.parent/'web/yard-check.json')['b']
        return {str(i): (v[14] or '미분류').split()[0]
                for i, v in enumerate(buildings) if len(v) > 14 and (v[14] or '').strip()}
    if (BUILD/'field-districts.json').exists():
        return read(BUILD/'field-districts.json')
    return {}


def evidence(records):
    by_key = {}
    for r in records:
        k = r['task']
        if k in by_key:
            raise ValueError(f'Duplicate task. Combine sources in {k}')
        if r['status'] not in ('일부확인', '재검토', '가림', '직접완료'):
            raise ValueError(k)
        if not r.get('checked') or not r.get('notes') or not r.get('sources'):
            raise ValueError(k)
        if r['status'] == '직접완료':
            # Only accepted on an explicit signed-off task, never a source road.
            views = {a['view'] for a in r['sources'] if a.get('date') and a.get('url')}
            if (k.startswith('R') or not r.get('reviewer') or r.get('unknown') or
                not {'일반', '위성', '거리뷰'} <= views):
                raise ValueError(f'No dated full review for {k}')
        by_key[k] = r
    return by_key


def cut_boundaries(xy, length, cuts, geoms):
    edges = np.concatenate([sh.linestrings(np.stack([v[:-1], v[1:]], axis=1)) for v in xy])
    base = np.concatenate([d[:-1] for d in length])
    owner = np.repeat(np.arange(len(xy)), [len(v)-1 for v in xy])
    rims = sh.boundary(geoms)
    ix, jx = sh.STRtree(rims).query(edges, predicate='intersects')
    crosses = sh.intersection(edges[ix], rims[jx])
    for k, cross in zip(ix, crosses):
        r = owner[k]
        for pt in sh.get_coordinates(cross):
            s = float(base[k] + np.linalg.norm(pt - edges[k].coords[0]))
            if .001 < s < length[r][-1]-.001 and all(abs(t-s) > .001 for t in cuts[r]):
                cuts[r].add(round(s, 6))


def ground_grid(urban, frame, lots, roads, review):
    """Cover the whole target, including unmodelled areas. Blank is not vacant."""
    x, z, u, v = sh.bounds(urban)
    xx, zz = np.meshgrid(np.arange(math.floor(x/100)*100, u, 100),
                         np.arange(math.floor(z/100)*100, v, 100))
    xx, zz = xx.ravel(), zz.ravel()
    cells = sh.box(xx, zz, xx+100, zz+100)
    keep = sh.intersects(urban, cells)
    shape = sh.intersection(cells[keep], urban)
    pos = sh.get_coordinates(sh.point_on_surface(shape))
    counts = [np.bincount(tree.query(shape, predicate='intersects')[0], minlength=len(shape))
              for tree in (lots, roads)]
    rows = []
    for i, (x, z) in enumerate(zip(xx[keep], zz[keep])):
        if shape[i].area <= .0001:
            continue
        k = key(f'G{x}_{z}', frame, shape[i].wkb_hex)
        rows.append([k, x, z, round(shape[i].area, 2), counts[0][i], counts[1][i],
                     *links(pos[i], frame), *review(k)])
    save('ground-review', '격자키 서측X 북측Z 대상면적m2 건물교차수 검수구간교차수 네이버일반 네이버위성 '
         '상태 열람일 자료시점 판독내용 미확인', rows)
    return len(rows), sum(not r[4] and not r[5] for r in rows)


def main():
    data = read(BUILD/'field-input.json')
    frame = data['frame']
    legal = legal_labels()
    from admin_dongs import BOUNDARIES, NAMES, boundaries, classify
    geoms, _, _ = boundaries(read(BOUNDARIES), frame)
    districts = sh.STRtree(geoms)
    log = read(HERE/'observations.json')
    observed = evidence(log['reviews'])
    used = set()

    def review(k):
        if k not in observed:
            return ['대기', '', '', '', '']
        used.add(k)
        r = observed[k]
        info = ' / '.join(s['view'] + ' ' + (s.get('date') or '시점 미확인') for s in r['sources'])
        return [r['status'], r['checked'], info, r['notes'], r.get('unknown', '')]

    lot_ids = np.flatnonzero([bool(a) for a in data['lots']])
    polygons = np.array([
        sh.Polygon(np.array(data['lots'][i]).reshape(-1, 2)).buffer(0) for i in lot_ids])
    if any(sh.is_empty(polygons)):
        raise ValueError('Empty geometry in visible building list')
    assignments = classify(districts, lot_ids, polygons)
    all_lots_count = len(lot_ids)
    inside = np.array([str(j) in assignments for j in lot_ids])
    lot_ids, polygons = lot_ids[inside], polygons[inside]
    lot_points = sh.get_coordinates(sh.centroid(polygons))
    lots = sh.STRtree(polygons)
    roads = sorted(data['roads'])
    xy = [np.array(row[3]).reshape(-1, 2) for row in roads]
    length, cuts = chainages(xy)
    road_keys = {i: key(f'R{i}', frame, kind, coords, w, profile)
                 for i, name, kind, coords, w, profile, source in roads}
    branch_count = sum(len(g)-1 for g in cuts)
    cut_boundaries(xy, length, cuts, geoms)
    pieces = [(i, branch, a, b, line) for i, path in enumerate(xy)
              for branch, a, b, line in spans(path, length[i], cuts[i])]
    geometry = np.array([v[4] for v in pieces])
    span_lengths = sh.length(geometry)
    assert span_lengths.min() > 0 and span_lengths.max() <= MAX_SPAN + 1e-6
    assert abs(span_lengths.sum() - sum(d[-1] for d in length)) < 1e-5
    unit, dong = districts.query(sh.line_interpolate_point(geometry, .5, normalized=True), predicate='intersects')
    # Coincident border: charge the first dong in the checked boundary order.
    place_by_span = {i: NAMES[j] for i, j in sorted(zip(unit, dong), reverse=True)}
    slots = sorted(place_by_span)
    towns = [place_by_span[i] for i in slots]
    geometry, span_lengths = geometry[slots], span_lengths[slots]
    pieces = [pieces[i] for i in slots]
    radius = np.array([15 + max([roads[i][4]] + (roads[i][5] or [])[2::3])/2 for i, *_ in pieces])
    ix, jx = lots.query(geometry, predicate='dwithin', distance=radius)
    where = sh.line_locate_point(geometry[ix], sh.points(lot_points[jx]))
    t0 = sh.get_coordinates(sh.line_interpolate_point(geometry[ix], np.maximum(0., where - .2)))
    t1 = sh.get_coordinates(sh.line_interpolate_point(geometry[ix], np.minimum(span_lengths[ix], where + .2)))
    dx, dz = (t1 - t0).T
    px, pz = (lot_points[jx] - t0).T
    # x east, z south. Negative determinant lies on the left facing forward.
    det = dx*pz - dz*px
    center = sh.intersects(geometry[ix], polygons[jx]) | (np.abs(det) < 1e-8)
    side = np.where(center, 2, (det > 0).astype(int))
    nearby = defaultdict(lambda: [[], [], []])
    streets = defaultdict(list)
    for i, j, which in zip(ix, lot_ids[jx], side):
        nearby[i][which].append(j)
        streets[j].append((i, which))

    rows, buildings, issues = [], [], []
    denom = Counter()
    priority = {t: Counter() for t in PRIORITY}
    admin_counts = defaultdict(Counter)
    names = ['미분류'] * len(pieces)
    spans_keys = []
    for p, (num, branch, a, b, line) in enumerate(pieces):
        i, name, kind, _, w, profile, _ = roads[num]
        place = towns[p]
        admin_counts[place]['spans'] += 1
        admin_counts[place]['metres'] += b-a
        lhs, rhs, cross = nearby[p]
        all_lots = sorted(lhs + rhs + cross)
        approx = Counter(legal.get(str(j)) for j in all_lots if legal.get(str(j)))
        names[p] = approx.most_common(1)[0][0] if approx else '미분류'
        rank = next((i for i, label in enumerate(PRIORITY, 1) if label in approx), 4)
        for label in PRIORITY:
            if label in approx:
                priority[label]['spans'] += 1
                priority[label]['metres'] += b-a
        base = key(f'S{i}', road_keys[i], line.wkb_hex)
        spans_keys.append(base)
        points = [tuple(round(x, 3) for x in pt) for pt in (line.coords[0], line.coords[-1])]
        loc = links(line.interpolate(.5, normalized=True).coords[0], frame)
        whole = review(road_keys[i])
        for sign in (0, 1):
            task = base + ('+' if sign == 0 else '-')
            state = review(task)
            denom['direction_done'] += state[0] == '직접완료'
            admin_counts[place]['direction_done'] += state[0] == '직접완료'
            rows.append([rank, int(state[0] == '직접완료'), int(not cross), i, branch, round(a, 3),
                         task, road_keys[i], name, kind, place, names[p], serial(approx),
                         round(b-a, 3), w, '가변' if profile else '기본', '역' if sign else '순',
                         *points[sign], *points[1-sign], serial(nearby[p][sign]),
                         serial(nearby[p][1-sign]), serial(cross), *loc, *state, *whole])

    for j, center in zip(lot_ids, lot_points):
        town = legal.get(str(j)) or '미분류'
        place = assignments[str(j)]
        rank = PRIORITY.index(town)+1 if town in PRIORITY else 4
        lot_key = key(f'B{j}', frame, data['lots'][j])
        status = review(lot_key)
        nearby_roads = sorted(streets[j])
        buildings.append([rank, int(status[0] == '직접완료'), j, lot_key, place, town, len(nearby_roads),
                          serial(spans_keys[p] + ':' + '좌우중'[side] for p, side in nearby_roads),
                          *links(center, frame), *status])
        denom['lot_done'] += status[0] == '직접완료'
        denom['lot_partial'] += status[0] == '일부확인'
        denom['isolated_lots'] += not nearby_roads
        admin_counts[place]['lots'] += 1
        admin_counts[place]['lot_done'] += status[0] == '직접완료'
        if rank < 4:
            priority[town]['lots'] += 1
            priority[town]['lot_done'] += status[0] == '직접완료'

    for r in log['map_to_model']:
        if not r.get('sources') or not r.get('checked') or not r.get('notes'):
            raise ValueError(r['id'])
        x, z = r['xz']
        close = lots.query(sh.Point(x,z), predicate='dwithin', distance=12)
        issues.append([r['id'], r['status'], x, z, r['checked'], r['notes'], serial(lot_ids[close]),
                       *links((x,z), frame)])

    assert len(rows) == 2*len(pieces) and len(buildings) == len(lot_ids)
    assert len(set(spans_keys)) == len(pieces)
    denom['cells'], denom['empty_cells'] = ground_grid(sh.union_all(geoms), frame, lots, sh.STRtree(geometry), review)
    unmatched = sorted(set(observed)-used)
    progress = '상태 열람일 자료시점 판독내용 미확인'
    save('road-directions', '순위 완료여부 비관통 원선ID 분기번호 원선상시작m 방향키 원선키 도로명 유형 구간행정동 주변최빈법정동 주변법정동목록 '
         '길이m 기본폭m 폭유형 검수방향 시작X 시작Z 종료X 종료Z 좌측ID 우측ID 중심접촉ID 네이버일반 네이버위성 '
         + progress + ' 원선참고상태 원선열람일 원선자료시점 원선판독내용 원선미확인', sorted(rows))
    save('building-review', '순위 완료여부 건물ID 건물키 행정동 법정동 주변구간수 순방향연결목록 네이버일반 네이버위성 ' + progress, sorted(buildings))
    save('map-to-model', '관찰ID 상태 X Z 열람일 판독내용 근접후보ID 네이버일반 네이버위성', issues)
    denom.update(model_roads=len(roads), model_between_junctions=branch_count,
                 source_roads=len({r[0] for r in pieces}), between_junctions=len({r[:2] for r in pieces}),
                 lots_excluded=all_lots_count-len(lot_ids),
                 spans=len(pieces), directions=len(rows), lots=len(lot_ids), map_observations=len(issues),
                 metres=round(float(span_lengths.sum()), 2), road_notes=sum(k.startswith('R') for k in used))
    for counts in (*priority.values(), *admin_counts.values()):
        counts['metres'] = round(counts['metres'], 2)
    summary = {'counts': denom, 'priority': priority, 'admin': admin_counts, 'unmatched': unmatched}
    (BUILD/'ledger-summary.json').write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding='utf8')
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == '__main__':
    main()
