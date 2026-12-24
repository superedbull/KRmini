"""Build the Sokcho scene data from raw/sokcho and gangwon/. Run fetch.py first."""
import csv, json, math, random, re, sys
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np, shapely as sh
from shapely.affinity import affine_transform
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import linemerge, polygonize

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
RAW, DATA = ROOT / 'raw' / 'sokcho', HERE / 'data'
sys.path[:0] = [str(ROOT / 'tools'), str(HERE)]
import region, terrain

WEST, SOUTH, EAST, NORTH = 128.548, 38.158, 128.622, 38.232
random.seed(51210)
lon0, lat0 = (WEST + EAST) / 2, (SOUTH + NORTH) / 2
k = math.radians(lat0)
D = dict(lon=lon0, lat=lat0, dx=111412.84 * math.cos(k) - 93.5 * math.cos(3 * k) + .118 * math.cos(5 * k),
         dy=111132.92 - 559.82 * math.cos(2 * k) + 1.175 * math.cos(4 * k) - .0023 * math.cos(6 * k))
D['w'], D['h'] = round((EAST - lon0) * D['dx'], 2), round((lat0 - SOUTH) * D['dy'], 2)
clip = box(-D['w'], -D['h'], D['w'], D['h'])
load = lambda name: json.loads((RAW / f'{name}.json').read_text(encoding='utf8'))
flat = lambda pts: [round(float(v), 2) for p in pts for v in p[:2]]


def local(geom):
    return affine_transform(geom, [D['dx'], 0, 0, -D['dy'], -lon0 * D['dx'], lat0 * D['dy']])


def lonlat(geom):
    return affine_transform(geom, [1 / D['dx'], 0, 0, -1 / D['dy'], lon0, lat0])


def parts(geom, kind='Polygon'):
    return [g for g in sh.get_parts(geom) if g.geom_type == kind and not g.is_empty]


def joined(lines):
    u = sh.union_all(lines)
    return parts(u if u.geom_type == 'LineString' else linemerge(u), 'LineString')


def number(text):
    try:
        return float(text)
    except (TypeError, ValueError):
        return 0


def save(name, value):
    text = json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    (DATA / f'{name}.json').write_text(text, encoding='utf8', newline='\n')
    print(f'{name}.json {len(text) / 1e6:.2f} MB', flush=True)


# --- Water. ---
osm = load('osm')
def way(id):
    return [osm['nodes'][str(i)] for i in osm['ways'][str(id)]['nodes'] if str(i) in osm['nodes']]
def ring(id):
    return LineString([(p['lon'], p['lat']) for p in way(id)])
def osm_area(kind, id):
    """Closed way or multipolygon, in local metres."""
    if kind == 'way':
        line = ring(id)
        return local(Polygon(line)).buffer(0) if line.is_closed and len(line.coords) > 3 else Polygon()
    outer = [ring(m['ref']) for m in osm['relations'][str(id)]['members'] if m['type'] == 'way' and m['role'] != 'inner' and str(m['ref']) in osm['ways']]
    inner = [ring(m['ref']) for m in osm['relations'][str(id)]['members'] if m['type'] == 'way' and m['role'] == 'inner' and str(m['ref']) in osm['ways']]
    return local(sh.union_all(list(polygonize(outer))).difference(sh.union_all(list(polygonize(inner)))))
def osm_areas(key, values):
    for kind, group in (('way', osm['ways']), ('relation', osm['relations'])):
        for id, e in group.items():
            if e.get('tags', {}).get(key) in values:
                g = osm_area(kind, id)
                if not g.is_empty:
                    yield g, e['tags']


coast = [local(shape(f['geometry'])) for f in load('coast')]
lines = [g for c in coast for g in sh.get_parts(c)]
islands = sh.union_all([Polygon(g) for g in lines if g.is_closed])
frame = clip.buffer(200, join_style='mitre')
cells = list(polygonize(sh.union_all([sh.union_all([g for g in lines if not g.is_closed]).intersection(frame), frame.exterior])))
sea_point = local(Point(128.6215, 38.215))
sea = next(c for c in cells if c.contains(sea_point)).difference(islands)
yeongnang = osm_area('relation', 7143200)  # V-World has no lake layer; outline from OpenStreetMap.
ponds = sh.union_all([g for g, t in osm_areas('natural', ['water']) if g.distance(sea) > 1 and g.disjoint(yeongnang)])
rivers = sh.union_all([local(shape(f['geometry'])).buffer(0) for f in load('streams')])
# The V-World shoreline stops at the harbour. The lagoon and its channel come from OpenStreetMap.
shore = sh.union_all([local(ring(i)) for i, e in osm['ways'].items() if e.get('tags', {}).get('natural') == 'coastline'])
osm_sea = next(c for c in polygonize(sh.union_all([shore.intersection(frame), frame.exterior])) if c.contains(sea_point))
channel = osm_sea.intersection(local(box(128.5885, 38.1975, 128.5985, 38.2075)))
cheongcho = osm_area('way', 1476373296)
harbour = sh.union_all([sea, channel, cheongcho]).buffer(1).buffer(-1)
gap = sea.distance(cheongcho.union(channel)), channel.distance(cheongcho)
sea = next(g for g in sh.get_parts(harbour) if g.contains(sea_point))
print('sea', round(sea.area / 1e6, 2), 'km²; Cheongchoho', round(cheongcho.area / 1e6, 3), 'km², gaps', gap, '; Yeongnangho', round(yeongnang.area / 1e6, 3), 'km²')
assert sea.contains(local(Point(128.5835, 38.1960)))
water = sh.union_all([sea, yeongnang, ponds])
land = clip.difference(water)

# --- Buildings: official outlines, floors and heights. ---
entry = json.loads((ROOT / 'gangwon' / 'index.json').read_text(encoding='utf8'))['areas'][0]
features = list(region.batches(region.records(ROOT / 'gangwon' / entry['file'], b'51210', set(), False)))
details = {}
import struct, zipfile
with zipfile.ZipFile(ROOT / 'gangwon' / entry['file']) as z, z.open(entry['file'][:-3] + 'dbf') as db:
    count, size, width = struct.unpack_from('<IHH', db.read(32), 4)
    raw, at, start = db.read(size - 32), {}, 1
    for j in range(0, len(raw) - 1, 32):
        at[raw[j:j + 11].split(b'\0')[0].decode()] = slice(start, start + raw[j + 16]); start += raw[j + 16]
    for i in range(count):
        row = db.read(width)
        details[f'{entry["file"][:-4]}/{i + 1}'] = [row[at[c]].split(b'\0')[0].strip().decode('cp949') for c in ('A5', 'A13')]
shops_raw = [r for r in csv.DictReader(open(RAW / 'sokcho_stores.csv', encoding='utf8'))]
stores = []
for r in shops_raw:
    lon, lat = round(float(r['경도']), 7), round(float(r['위도']), 7)
    if not (WEST < lon < EAST and SOUTH < lat < NORTH):
        continue
    tail = lambda s: s.split('속초시 ')[-1]
    stores.append([r['상호명'], r['지점명'], r['법정동명'], r['상권업종대분류명'], r['상권업종소분류명'], tail(r['도로명주소']), tail(r['지번주소']),
                   r['건물명'], r['층정보'], lon, lat, r['동정보'], r['호정보']])
stores.sort(key=lambda r: (r[2], r[5], r[0]))
polys, rows = [], []
for f in features:
    if not f['geometry']:
        continue
    for p in parts(local(shape(f['geometry']))):
        if p.area < 8 or not clip.buffer(-3).contains(p):
            continue
        for q in parts(sh.set_precision(p, .01)):
            if q.area >= 8:
                polys.append(q); rows.append((f['properties'], *details[f['id']]))
tree = sh.STRtree(polys)
links, match, address = [], defaultdict(list), defaultdict(list)
for i, (p, jibun, _) in enumerate(rows):
    address[f"{p['region'].split()[-1]} {jibun}"].append(i)
for i, t in enumerate(stores):
    p = Point((t[9] - lon0) * D['dx'], (lat0 - t[10]) * D['dy'])
    near = tree.query(p, predicate='dwithin', distance=.15)
    same = address.get(t[6], [])
    if len(near):
        best = int(min(near, key=lambda j: (j not in same, not polys[j].covers(p), polys[j].area)))
    else:  # The point is beside the building: accept only a building on the same parcel.
        close = [j for j in same if polys[j].distance(p) < 15]
        best = max(close, key=lambda j: polys[j].area) if close else -1
    links.append(best)
    if best >= 0:
        match[best].append(i)
build, origin = [], Counter()
for i, (poly, (info, jibun, date)) in enumerate(zip(polys, rows)):
    here, use = match[i], info['usage']
    name = ' '.join(dict.fromkeys(s for s in (info['name'], info['block']) if s and s != '-'))
    if info['block'] and info['block'].startswith(info['name']):
        name = info['block']
    h, floors = info['height_m'] or 0, int(info['floors'] or 0)
    if not 1 <= floors < 65:
        floors = 0
    if not (2 <= h <= 200 and (not floors or floors * 2.12 <= h <= floors * 6.1 + 3 or use in ('공장', '문화및집회시설', '종교시설', '창고시설'))):
        h = 0
    seen = max([0] + [int(number(stores[j][8])) for j in here if 0 < number(stores[j][8]) < 50])
    if not name:
        name = next((stores[j][7] for j in here if stores[j][7] and stores[j][7] != stores[j][2]), '')
    if use == '공동주택' and (floors >= 5 or '아파트' in name) and not re.search('상가|관리사무소|경비실', name): mark = 'apartments'
    elif use in ('공장', '창고시설', '동.식물 관련시설', '위험물저장및처리시설'): mark = 'industrial'
    elif use.startswith('교육연구'): mark = 'school'
    elif use == '의료시설': mark = 'hospital'
    elif re.search('근린생활|판매|업무|숙박', use) or here: mark = 'retail'
    elif use == '단독주택': mark = 'house'
    else: mark = 'yes'
    level = dict(apartments=3, industrial=5.8, school=3.65, retail=3.65, hospital=3.65).get(mark, 3.15)
    source = (6 if floors else 8) if h else 7 if floors else 0
    if not floors:
        floors = max(1, round(h / level)) if h else 1 if poly.area < 95 or mark == 'industrial' else 2 if poly.area < 320 else 3
        if not h and seen > floors:
            floors, source = seen, 2
    h = h or level * floors + .55
    origin[source] += 1
    geom = sh.orient_polygons(poly)
    verts = list(geom.exterior.coords)[:-1]
    index, tri = {v: j for j, v in enumerate(verts)}, []
    for face in sh.get_parts(sh.constrained_delaunay_triangles(geom)):
        for xy in list(face.exterior.coords)[:-1]:
            if xy not in index:
                index[xy] = len(verts); verts.append(xy)
            tri.append(index[xy])
    (x, y), (u, v) = list(geom.minimum_rotated_rectangle.exterior.coords)[:2]
    a1 = math.hypot(u - x, v - y); a2 = poly.area / max(1, a1); angle = math.atan2(v - y, u - x)
    if a2 > a1:
        a1, a2, angle = a2, a1, angle + math.pi / 2
    c = geom.representative_point()
    build.append([mark, name, round(c.x, 2), round(c.y, 2), round(h, 2), floors, source, seen, flat(verts), tri, round(a1, 1), round(a2, 1),
                  round(angle, 4), len(geom.exterior.coords) - 1, f"{info['region'].split()[-1]} {jibun}".strip(), use, date])
print('buildings', len(build), 'height source', dict(origin), Counter(b[0] for b in build))
print('stores', len(stores), 'linked', sum(i >= 0 for i in links))

# --- Terrain. ---
# Terminals and markets stand on quays that the shoreline does not include. Keep ground under them.
quays = sh.union_all([p.buffer(14) for p in polys if sea.contains(p.representative_point())])
print('quay buildings', sum(sea.contains(p.representative_point()) for p in polys), 'area', round(quays.area))
sea = sea.difference(quays)
z, lon, lat = terrain.window(RAW / 'dem.tif', WEST - .004, SOUTH - .004, EAST + .004, NORTH + .004)
tall = [lonlat(p) for p, b in zip(polys, build) if b[4] >= 14]
ground, taken = terrain.bare(z, lon, lat, [lonlat(p) for p in polys], tall, [lonlat(water)])
dem, D['start'], D['step'], D['n'], D['m'] = terrain.surface(ground, lon, lat, D, sea, yeongnang)
D['dem'] = np.round(dem * 10).astype(int).ravel().tolist()
def height(grid, x, y):
    j, i = np.argmin(abs(lat - y)), np.argmin(abs(lon - x))
    return round(float(grid[j - 1:j + 2, i - 1:i + 2].max()), 1)
for title, x, y, known in [('청대산', 128.5721956, 38.1783037, 233), ('대포산', 128.59331, 38.17981, 72), ('노적봉', 128.60216, 38.17534, 42), ('국사봉', 128.5613028, 38.2209528, 83.6)]:
    print('peak', title, 'survey', known, 'surface', height(z, x, y), 'ground', height(ground, x, y))
cut = (z - ground)[taken]
print('cells corrected', int(taken.sum()), 'mean', round(cut.mean(), 2), 'max', round(cut.max(), 1), 'range', dem.min(), round(dem.max(), 1))
save('skyline', terrain.skyline(RAW / 'dem.tif', D))

# --- Roads: V-World centrelines with their real widths. Names from the road-address layer. ---
named = [(local(shape(f['geometry'])), f['properties']['rn']) for f in load('names')]
name_tree = sh.STRtree([g for g, _ in named])
groups = defaultdict(list)
for f in load('roads'):
    p = f['properties']
    w = float(p['rvwd'] or 0)
    if p['rddv'] == 'RDD009' or w < 4:
        continue
    for g in parts(local(shape(f['geometry'])).intersection(clip), 'LineString'):
        if g.length < 1:
            continue
        mid, label = g.interpolate(.5, normalized=True), ''
        hit = name_tree.query(mid, predicate='dwithin', distance=9)
        if len(hit):
            # Prefer the name that runs along the whole segment over a street that only crosses it.
            ends = [g.interpolate(t, normalized=True) for t in (.1, .5, .9)]
            j = min(hit, key=lambda j: sum(named[j][0].distance(q) for q in ends))
            if sum(named[j][0].distance(q) for q in ends) < 40:
                label = named[j][1]
        kind = 'motorway' if p['rddv'] == 'RDD001' else 'secondary' if w >= 18 else 'tertiary' if w >= 10 else 'residential' if w >= 5 else 'service'
        groups[(kind, label, int(float(p['rdln'])), p['onsd'] == 'ITH001', w)].append(g)
roads = []
for (kind, label, lanes, one, w), group in groups.items():
    for g in joined(group):
        g = g.simplify(.25)
        roads.append([kind, label, flat(g.coords), lanes if kind != 'service' else 0, int(one), w])
print('roads', len(roads), Counter(r[0] for r in roads))
# Traffic runs along whole streets, so segments are merged again regardless of small width changes.
chains = defaultdict(list)
for kind, label, a, lanes, one, w in roads:
    if w >= 6 and kind != 'motorway':
        chains[(label, one)].append((LineString(np.array(a).reshape(-1, 2)), w))
routes = []
for (label, one), group in chains.items():
    if not label:
        continue
    for g in joined([g for g, _ in group]):
        w = float(np.median([w for h, w in group if h.distance(g) < .5]))
        if g.length > (110 if w >= 10 else 220):
            routes.append([label, False, w, one, flat(g.simplify(.3).coords)])
routes.sort(key=lambda r: -LineString(np.array(r[4]).reshape(-1, 2)).length * r[2])
routes = routes[:210]
main = max((r for r in routes if r[0] == '동해대로' and r[2] > 18), key=lambda r: LineString(np.array(r[4]).reshape(-1, 2)).length)
routes.remove(main); routes.insert(0, main)
print('routes', len(routes), 'main', main[:3], round(LineString(np.array(main[4]).reshape(-1, 2)).length), [r[0] for r in routes[:14]])

# --- Street furniture. ---
road_shapes = [LineString(np.array(r[2]).reshape(-1, 2)).buffer(r[5] / 2 + .4) for r in roads]
road_tree = sh.STRtree(road_shapes)
def free(x, y, r=0):
    p = Point(x, y)
    return clip.contains(p) and not len(road_tree.query(p, predicate='dwithin', distance=r)) and not len(tree.query(p, predicate='dwithin', distance=r + .5)) and not water.dwithin(p, r + .5)
sh.prepare(water)
points, stops = [], []
for label, _, w, one, a in routes:
    line = LineString(np.array(a).reshape(-1, 2))
    if w < 10:
        continue
    for n in range(int(line.length // 17)):
        s, side = 9 + 17 * n, 1 if n % 2 else -1
        p, q = line.interpolate(s - .5), line.interpolate(s + .5)
        t = math.atan2(q.y - p.y, q.x - p.x)
        r = w / 2 + 1.1
        x, y = (p.x + q.x) / 2 - math.sin(t) * side * r, (p.y + q.y) / 2 + math.cos(t) * side * r
        if free(x, y, .3):
            lamp = n % 4 < 2
            points.append(['lamp' if lamp else 'avenue', round(x, 2), round(y, 2), round(t, 4), side])
nodes = [(n, local(Point(n['lon'], n['lat']))) for n in osm['nodes'].values() if n.get('tags')]
big = [i for i, r in enumerate(roads) if r[5] >= 10]
big_tree = sh.STRtree([LineString(np.array(roads[i][2]).reshape(-1, 2)) for i in big])
for n, p in nodes:
    t = n['tags']
    if not clip.buffer(-5).contains(p):
        continue
    if t.get('highway') == 'bus_stop':
        line = big_tree.geometries[big_tree.nearest(p)]
        s = line.project(p); a, b = line.interpolate(max(0, s - 1)), line.interpolate(min(line.length, s + 1))
        points.append(['bus_stop', round(p.x, 2), round(p.y, 2), round(math.atan2(b.y - a.y, b.x - a.x), 4), 0])
        stops.append([t.get('name', ''), round(p.x, 1), round(p.y, 1)])
    elif t.get('highway') == 'traffic_signals':
        # Reference only: snap the signal to the nearest V-World junction.
        near = [(math.hypot(a[j] - p.x, a[j + 1] - p.y), a[j], a[j + 1]) for i in big for a in [roads[i][2]] for j in (0, len(a) - 2)]
        d, x, y = min(near)
        if d < 25 and not any(q[0] == 'traffic_signals' and math.hypot(q[1] - x, q[2] - y) < 25 for q in points):
            points.append(['traffic_signals', x, y, 0, 13])
print('points', Counter(p[0] for p in points))
save('streets', dict(routes=routes, points=points, stops=stops))

# --- Shop fronts on the side facing the street. ---
centre = [LineString(np.array(r[2]).reshape(-1, 2)) for r in roads]
centre_tree = sh.STRtree(centre)
shops, skipped = {}, 0
for i, ids in match.items():
    b, wanted = build[i], defaultdict(list)
    if b[0] == 'apartments' or b[4] < 2.35:
        continue
    pts = np.array(b[8][:2 * b[13]]).reshape(-1, 2)
    best = []
    for j in range(len(pts)):
        p, q = pts[j], pts[(j + 1) % len(pts)]
        l = math.hypot(*(q - p))
        if l < 3:
            continue
        m = (p + q) / 2; e = (q - p) / l
        score = -9
        for r in centre_tree.query(Point(m), predicate='dwithin', distance=30):
            c = centre[r].interpolate(centre[r].project(Point(m)))
            d = math.hypot(c.x - m[0], c.y - m[1]) + .01
            facing = ((c.x - m[0]) * e[1] - (c.y - m[1]) * e[0]) / d
            score = max(score, facing * 10 + min(roads[r][5], 14) * .35 - d * .4 + min(l, 12) * .2)
        best.append((score, j, l))
    best.sort(reverse=True)
    if not best or best[0][0] < 0:
        continue
    for s in sorted(ids, key=lambda s: stores[s][3] not in ('음식', '소매', '숙박', '보건의료')):
        f = int(number(stores[s][8]) or 1)
        if 1 <= f <= min(b[5], 4) and not stores[s][8].upper().startswith('B'):
            wanted[f].append(s)
    out = []
    for f, group in wanted.items():
        sides = [t for t in best[:2] if t[0] > 2] or best[:1]
        for score, j, l in sides:
            room = max(1, int(l // 3.1))
            out += [[j, f, s] for s in group[:room]]
            group = group[room:]
        skipped += len(group)
    if out:
        shops[i] = out
print('fronts', sum(map(len, shops.values())), 'on', len(shops), 'buildings; no room', skipped)

# --- Walking loops and vegetation. Woods and lawns are referenced from OpenStreetMap. ---
def loop(name, geom):
    line = max(parts(geom), key=lambda g: g.area).exterior.simplify(1.2)
    n = max(12, int(line.length // 6))
    return [name, flat([line.interpolate(j / n, normalized=True).coords[0] for j in range(n)])]
lake_ring = yeongnang.buffer(13).buffer(-3).simplify(1)
parks = [loop('영랑호 산책로', lake_ring)]
for id, name in ((168875206, '설악해맞이공원'), (205093228, '청초호 호수공원'), (178808338, '속초해수욕장'), (1204627271, '엑스포 잔디광장'), (178808353, '외옹치해변')):
    if str(id) in osm['ways']:
        g = osm_area('way', id).intersection(land).buffer(-3)
        if not g.is_empty:
            parks.append(loop(name, g))
planned = [(local(shape(f['geometry'])).buffer(0), f['properties']['dgm_nm']) for f in load('parks')]
woods = [g for g, _ in osm_areas('natural', ['wood', 'scrub'])] + [g for g, _ in osm_areas('landuse', ['forest'])]
green = [g for g, n in planned if '공원' in n or '녹지' in n] + [g for g, _ in osm_areas('leisure', ['park', 'garden'])]
sand = [g for g, _ in osm_areas('natural', ['beach', 'sand'])]
closed = sh.union_all(sand + [g for g, _ in osm_areas('leisure', ['pitch', 'track'])] + [g for g, _ in osm_areas('amenity', ['parking'])])
sh.prepare(closed)
trees = []
def plant(area, spacing, low, high):
    area = area.intersection(land.buffer(-4))
    if area.is_empty:
        return
    x0, y0, x1, y1 = area.bounds
    sh.prepare(area)
    gx, gy = np.meshgrid(np.arange(x0, x1, spacing), np.arange(y0, y1, spacing))
    rng = np.random.default_rng(int(abs(x0) * 7 + abs(y0)))
    P = np.c_[gx.ravel(), gy.ravel()] + rng.uniform(-.42, .42, (gx.size, 2)) * spacing
    for x, y in P[sh.contains_xy(area, P)]:
        if not closed.contains(Point(x, y)) and free(x, y, 1.6):
            trees.append([round(x, 1), round(y, 1), round(random.uniform(low, high), 1)])
plant(sh.union_all(green).difference(sh.union_all(woods)), 15, 1.9, 3.4)
lawn = len(trees)
plant(sh.union_all(woods), 23, 3.6, 5.6)
for t in trees[lawn:]:
    t.append(1)  # Woodland
print('trees', len(trees), 'in parks', lawn)
save('trees', trees)
save('fronts', dict(shops=shops, roofs=[-1] * len(build), parking=[], bays=[], parks=parks, lanes=[]))
save('stores', stores)
labels, used = [], set()
for b in build:
    m = re.search(r'\S*(초등학교|중학교|고등학교|대학교)', b[1])
    if b[0] == 'school' and m and m[0] not in used:
        used.add(m[0]); labels.append([m[0], b[2], b[3], 'school'])
D.update(buildings=build, areas=[], roads=[r[:5] + [r[5]] for r in roads], labels=labels, links=links, paths5=[])
save('district', D)

# --- Ground colours for builds without a V-World key. ---
from PIL import Image, ImageDraw
size = 4096
im = Image.new('RGB', (size, size), '#cfd3b8')
draw = ImageDraw.Draw(im)
def fill(geoms, colour):
    for g in geoms:
        for p in parts(g.intersection(clip)):
            for r, c in [(p.exterior, colour)] + [(r, None) for r in p.interiors]:
                if c:
                    draw.polygon([((x + D['w']) / (2 * D['w']) * size, (y + D['h']) / (2 * D['h']) * size) for x, y in r.coords], fill=c)
fill([g for g, _ in osm_areas('landuse', ['farmland'])], '#c8cf95')
fill(green, '#a9c884'); fill(woods, '#7fa36b')
# Islands are holes in the sea, so draw them again over the water.
fill([sea, yeongnang, ponds], '#63b1c8'); fill([rivers.intersection(land)], '#8fc4c9'); fill([islands], '#9db187'); fill(sand, '#ead9a8')
im.save(DATA / 'ground.webp', quality=86, method=6)
print('ground.webp', (DATA / 'ground.webp').stat().st_size)
