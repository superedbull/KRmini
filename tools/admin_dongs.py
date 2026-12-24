"""Assign visible KRmini buildings and road fragments to Iksan's 14 urban dongs.

Requires Python 3.11+, NumPy, Rasterio and Shapely 2.1+. All normal runs are
offline. Run web/check-render.cjs --field first. Never marks a photo check done.
"""
import argparse
from collections import Counter, defaultdict
import hashlib
import math
import csv
import json
from pathlib import Path
import urllib.request

import numpy as np
import shapely as sh
from shapely.geometry import shape, LineString, Polygon

from region import records, batches
from terrain import layout
from verify_jeonbuk import select, verify

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
DATA = ROOT / "jeonbuk"
BOUNDARIES = DATA / "iksan-dongs.geojson"
NAMES = "중앙동 평화동 인화동 동산동 마동 남중동 모현동 송학동 신동 영등1동 영등2동 어양동 팔봉동 삼성동".split()
SOURCE = "https://raw.githubusercontent.com/vuski/admdongkor/master/ver20261001/HangJeongDong_ver20261001.geojson"
SHA256 = "843ece3a0b3429742cd4a1b699cc13987a88b5e5401f382e7fdaaa194ea5e605"
CREDIT = ("본 데이터는 통계청 통계지리정보서비스(SGIS, https://sgis.kostat.go.kr)에서 공공누리 제1유형으로 "
          "개방한 행정동 경계를 가공한 것이며(가공: vuski/admdongkor, https://github.com/vuski/admdongkor), "
          "CC BY 4.0으로 배포됩니다.")


def write(path, data):
    text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    path.write_bytes((text + '\n').encode('utf8'))


def extract(content):
    if hashlib.sha256(content).hexdigest() != SHA256:
        raise ValueError("Boundary release changed. Review its version and license first.")
    features = [f for f in json.loads(content)["features"] if
                f["properties"]["sgg"] == "52140" and f["properties"]["adm_nm"].endswith("동")]
    return dict(type="FeatureCollection", source=CREDIT, version="2026-10-01",
                changes="KRmini · 익산시 14개 행정동 추출. 경계 좌표 변경 없음.", features=features)


def boundaries(pack, frame):
    lon, lat, dx, dz = frame

    def project(xy):
        return (xy - [lon, lat]) * [dx, -dz]

    result = {}
    codes = {}
    if pack["version"] != "2026-10-01" or pack["source"] != CREDIT:
        raise ValueError("Unrecognized data attribution or date")
    for f in pack["features"]:
        p = f["properties"]
        name = p["adm_nm"].removeprefix("전북특별자치도 익산시 ")
        code = p["adm_cd2"]
        geom = sh.transform(shape(f['geometry']), project)
        if (name not in NAMES or name in result or p["sgg"] != "52140"
                or not code.startswith('52140') or len(code) != 10 or code in codes.values()
                or geom.geom_type not in ('Polygon', 'MultiPolygon')
                or not geom.is_valid or geom.is_empty or geom.area < 100000):
            raise ValueError(f"Invalid dong {name}, {code}")
        result[name], codes[name] = geom, code
    if set(result) != set(NAMES):
        raise ValueError("Incomplete administrative scope")
    if sum(g.area for g in result.values()) - sh.union_all(list(result.values())).area > .01:
        raise ValueError("Overlapping urban dongs")
    return np.array([result[n] for n in NAMES]), codes, project


def classify(tree, ids, lots):
    """Assign by centroid only. A centroid on a shared boundary stays unresolved."""
    i, j = tree.query(sh.centroid(lots), predicate="intersects")
    counts = np.bincount(i, minlength=len(ids))
    return {str(ids[k]): NAMES[m] for k, m in zip(i, j) if counts[k] == 1}


def screen(frame):
    meta = layout(ROOT / 'web/data')[0]
    if frame != [meta[k] for k in ('lon', 'lat', 'dx', 'dy')]:
        raise ValueError('Map coordinates do not match')
    l, r, a, b, top, bottom, c, d = meta['axes']
    return Polygon([(a, top), (r, top), (r, d), (b, d), (b, bottom), (l, bottom), (l, c), (a, c)])


def model(data, geoms):
    tree = sh.STRtree(geoms)
    ids = np.array([i for i, p in enumerate(data['lots']) if p])
    lots = np.array([Polygon(np.reshape(data['lots'][i], (-1, 2))).buffer(0) for i in ids])
    assigned = classify(tree, ids, lots)
    roads, parts, excess = {}, {}, {}
    for i, _, _, path, *_ in data["roads"]:
        line = LineString(np.reshape(path, (-1, 2)))
        pieces = {}
        # A line coincident with a shared boundary counts once, in NAMES order.
        rest = line
        for j in sorted(tree.query(line, predicate='intersects')):
            segment = rest.intersection(geoms[j])
            if segment.length > 1e-5:
                pieces[NAMES[j]] = round(segment.length, 4)
                rest = rest.difference(geoms[j])
        if pieces:
            parts[str(i)] = pieces
            roads[str(i)] = max(pieces, key=pieces.get)
        if rest.length > .01:
            excess[str(i)] = round(rest.length, 4)
    return ids, lots, dict(lots=assigned, roads=roads, parts_m=parts, outside_m=excess,
                           unassigned_lots=[int(k) for k in ids if str(k) not in assigned])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument('--download', action='store_true', help='Fetch pinned full national GeoJSON')
    mode.add_argument('--source', type=Path, help='Extract pinned national GeoJSON from local disk')
    p.add_argument('--skip-gis', action='store_true', help='Assign only the renderable scene')
    p.add_argument('--report', action='store_true', help='Refresh BOUNDARIES.md')
    args = p.parse_args()
    if args.report and args.skip_gis:
        p.error('--report requires GIS input')
    data = json.loads((BUILD/'field-input.json').read_text(encoding='utf8'))
    if args.download:
        with urllib.request.urlopen(SOURCE, timeout=90) as res:
            pack = extract(res.read())
    elif args.source:
        pack = extract(args.source.read_bytes())
    else:
        pack = json.loads(BOUNDARIES.read_text(encoding='utf8'))
    geoms, codes, project = boundaries(pack, data['frame'])
    if args.source or args.download:
        write(BOUNDARIES, pack)
    view = screen(data["frame"])
    ids, lots, out = model(data, geoms)
    out['codes'] = codes
    out['version'] = pack['version']
    write(BUILD/'dong-ids.json', out)
    print(f"lots {len(out['lots'])}/{len(ids)}, roads {len(out['roads'])}/{len(data['roads'])}")
    res = {}
    for n, g in zip(NAMES, geoms):
        lengths = [r[n] for r in out['parts_m'].values() if n in r]
        res[n] = dict(km2=g.area/1e6, scene_km2=g.intersection(view).area/1e6,
                      lots=list(out['lots'].values()).count(n), roads=len(lengths), meters=sum(lengths))
    if not args.skip_gis:
        audit = compare(geoms, ids, lots, project, res, view, data['frame'], out['lots'])
        if args.report:
            report(res, out, audit)
    write(BUILD/'dong-stats.json', res)
    print("Wrote build/dong-ids.json and build/dong-stats.json")


def compare(geoms, ids, lots, project, res, view, frame, assigned):
    """Audit record geometry in both directions. No demolition decisions."""
    row, = [r for r in select(DATA, '52140') if r['code'].endswith('_urban')]
    verify(DATA, row)
    rows = records(DATA/row['file'], b'521401', set(), False)
    catalog, legal, refs = [], [], []
    empty = 0
    for record in batches(rows):
        if not record['geometry']:
            empty += 1
            continue
        catalog.append(sh.transform(shape(record['geometry']), project))
        legal.append(record['properties']['region'].split()[-1])
        refs.append(record['id'].rsplit('/', 1)[1])
    if len(refs)+empty != row['count'] or len(set(legal)) != 36:
        raise ValueError("Check Jeonbuk release and 36 legal dongs")
    catalog = np.asarray(catalog)
    table = classify(sh.STRtree(geoms), refs, catalog)
    # Candidate overlap only. One-to-many extensions are not merged automatically.
    i, j = sh.STRtree(lots).query(catalog, predicate='intersects')
    area = sh.area(sh.intersection(catalog[i], lots[j]))
    hit = area > 1
    missing = np.flatnonzero(np.bincount(i[hit], minlength=len(catalog)) == 0)
    extra = np.flatnonzero(np.bincount(j[hit], minlength=len(lots)) == 0)
    no_model = Counter(table.get(refs[k]) for k in missing)
    stats = Counter(table.values())
    matrix = defaultdict(Counter)
    for key, name in zip(refs, legal):
        matrix[name][table.get(key, '미배정')] += 1
    mapped_refs = [table.get(k) for k in refs]
    inside = sh.covers(view, sh.centroid(catalog))
    matched_frame = Counter(name for name, valid in zip(mapped_refs, inside) if valid)
    no_model_in = Counter(mapped_refs[k] for k in missing if inside[k])
    no_record = Counter(assigned.get(str(ids[k])) for k in extra)
    for n in NAMES:
        res[n].update(gis=stats[n], gis_unmatched=no_model[n], gis_in_frame=matched_frame[n],
                      gis_unmatched_in_frame=no_model_in[n], model_unmatched=no_record[n])
    audit = dict(release=row['file'], empty=empty, legal_to_admin=matrix, record_dongs=table,
                 unmatched_records=[refs[k] for k in missing],
                 unmatched_models=[int(ids[k]) for k in extra],
                 outside_records=[key for key in refs if key not in table])
    write(BUILD/'dong-candidates.json', audit)
    lon, lat, sx, sz = frame

    def link(point, layer):
        x = 6378137 * math.radians(lon + point.x / sx)
        y = 6378137 * math.asinh(math.tan(math.radians(lat - point.y / sz)))
        return f'https://map.naver.com/p?c={x:.2f},{y:.2f},18.00,0,0,{layer},dh'

    with (BUILD/'dong-review.csv').open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.writer(stream)
        writer.writerow('분류 기록ID 행정동 법정동 지형판내부 네이버지도 네이버위성 사진검수'.split())
        for k in missing:
            c = catalog[k].centroid
            writer.writerow(['GIS만', refs[k], mapped_refs[k] or '미배정', legal[k], int(inside[k]),
                             link(c, 0), link(c, 2), '미검증'])
        for k in extra:
            c = lots[k].centroid
            writer.writerow(['모형만', ids[k], assigned.get(str(ids[k]), '미배정'), '', int(view.covers(c)),
                             link(c, 0), link(c, 2), '미검증'])
    print(f"GIS {len(table)}/{len(catalog)}. Unmatched records {len(missing)}, models {len(extra)}.")
    return audit


def report(stats, ranges, audit):
    landscape = sum(d['km2'] for d in stats.values())
    covered = sum(d['scene_km2'] for d in stats.values())
    length = sum(d['meters'] for d in stats.values()) / 1000
    no_link = sum(d['gis_unmatched'] for d in stats.values())
    present = sum(d['gis'] for d in stats.values())
    mismatch = sum(d['model_unmatched'] for d in stats.values())
    target = sum(d['gis_in_frame'] for d in stats.values())
    rows = [
        '# 익산시 14개 행정동 경계와 건물 대조',
        '',
        f'읍·면 15개를 제외한 행정동 14개를 실제 경계 폴리곤으로 추출했다. '
        f'동 지역은 모형 좌표에서 약 **{landscape:.2f} km²**이고, 현재 지형판이 이 중 **{covered:.2f} km²({covered/landscape:.2%})**와 겹친다. '
        f'지형판 안에도 비어 있는 곳이 있다. 이 비율은 현장 검수율이나 건물 재현율을 뜻하지 않는다.',
        '',
        '## 행정동별 진행 상태',
        '',
        '아래 숫자는 전부 자동 공간 검사 결과다. 사진으로 확인한 건물이나 길을 이 검사로 완료 처리하지 않는다. '
        'GIS와 모형은 중심점으로 행정동을 배정한다. 각 도로는 경계에서 잘라 실제로 해당 동 안에 들어오는 길이만 더한다.',
        '',
        '| 행정동 | 동 면적 km² | 지형판 포함률 | GIS 건물 기록 | 모형 외곽 | GIS만 | 모형만 | 도로·보행로 km |',
        '|---|---:|---:|---:|---:|---:|---:|---:|',
    ]
    for n, v in stats.items():
        rows.append(f"| {n} | {v['km2']:.2f} | {min(1,v['scene_km2']/v['km2']):.1%} | "
                    f"{v['gis']:,} | {v['lots']:,} | {v['gis_unmatched']:,} | "
                    f"{v['model_unmatched']:,} | {v['meters']/1000:.2f} |")
    rows += [
        f"| **합계** | {landscape:.2f} | {covered/landscape:.1%} | {present:,} | {len(ranges['lots']):,} | {no_link:,} | {mismatch:,} | {length:.2f} |",
        '',
        f"- 전북 GIS건물통합정보의 익산 도시부 레코드 {len(audit['record_dongs'])+len(audit['outside_records'])+audit['empty']:,}건에서 "
        f"행정동에 배정하지 못한 {len(audit['outside_records'])}건과 빈 형상 {audit['empty']}건은 표의 숫자에서 제외했다. "
        f"기존 모형 중 동 경계 밖 또는 경계 위에서 배정할 수 없는 외곽 {len(ranges['unassigned_lots']):,}개도 제외했다. 원본은 그대로 보존했다.",
        f"- 동 지역 안에 배정한 GIS 중 {present-target:,}건은 현재 지형판 바깥에 중심점이 있다. GIS에만 대응하는 후보 중 지형판 안에서 우선 확인할 기록은 {sum(d['gis_unmatched_in_frame'] for d in stats.values()):,}건이다.",
        f"- 경계에 걸리는 도로·보행로 원본 링크는 {len(ranges['roads']):,}개다. 복수 동에 걸치는 링크는 최장 구간이 있는 동에 대표 ID를 두고, 거리 합계에는 조각별 길이를 쓴다. "
        f"경계 바깥 조각 {sum(ranges['outside_m'].values())/1000:.2f} km는 합계에서 제외한다. 양방향 분리 선형은 각각 한 번씩 포함한다.",
        '- GIS만 또는 모형만으로 분류하는 기준은 반대 자료에 **1 m²를 초과해 겹치는 상대 외곽이 없는 경우**다. 겹치는 일부만으로 건물의 동일성, 실재, 철거를 판정하지 않는다. '
        '사진 시점, 연결동, 필로티, 지붕 돌출, 중정, 예전 외곽과 신축 건물은 별도 확인해야 한다.',
        '',
        '## 법정동 36개 입력 확인',
        '',
        '법정동 코드를 기준으로 SHP 동 지역 전체를 읽는다. 한 법정동이 복수의 행정동과 교차할 수 있으므로 공간 대조 결과로 관할을 단정하지 않는다. '
        '기준일 차이나 경계 오차로 다른 행정동에 배정된 점도 추가 검토 대상으로 남긴다.',
        '',
        '| 법정동 | GIS 기록 | 행정동별 중심점 대조 |',
        '|---|---:|---|',
    ]
    for n, v in sorted(audit['legal_to_admin'].items()):
        summary = ', '.join(f'{a} {b:,}' for a,b in v.most_common())
        rows.append(f"| {n} | {sum(v.values()):,} | {summary} |")
    rows += [
        '',
        '## 검수 재실행',
        '',
        '프로젝트 루트에서 다음을 실행한다. 기존 웹 빌드 자료, 서부·남부 확장 자료, Python 3.11 이상, NumPy, Rasterio, Shapely 2.1 이상이 필요하다.',
        '',
        '```sh',
        'cd web',
        'node build.cjs',
        'node check-render.cjs --field --geometry --audit --streets',
        'cd ..',
        'python tools/admin_dongs.py --report',
        '```',
        '',
        '- 저장한 14개 경계를 기본으로 사용한다. 전국 자료를 다시 확인할 때는 `--download`를 추가하거나 `--source 원본.geojson`을 쓴다. 전국 파일의 SHA-256이 고정 버전과 다르면 생성을 중지한다.',
        '- `build/dong-ids.json`은 모형 외곽과 도로의 대표 행정동, 동별 길이(m), 행정기관 코드와 미배정 ID를 담는다. `build/dong-stats.json`은 표에 사용한 동별 수치다.',
        '- `build/dong-candidates.json`은 GIS와 모형의 미대응 ID, 법정동별 집계와 경계 밖 목록을 담는다. `build/dong-review.csv`는 건물별 양방향 미대응 후보와 네이버 지도 확인 링크를 제공한다. '
        'GIS ID는 도시부 파일의 1부터 시작하는 레코드 번호다. 모형 ID는 해당 빌드 기준 0부터 시작하는 배열 인덱스다. 자동 생성 파일은 검수 증빙과 분리해서 관리한다.',
        '',
        '## 데이터와 한계',
        '',
        f'- [{BOUNDARIES.name}](jeonbuk/{BOUNDARIES.name})은 [2026년 10월 1일판 전국 경계](https://github.com/vuski/admdongkor/tree/master/ver20261001)에서 익산의 14개 행정동만 추출했다. EPSG:4326 좌표를 보존했다. '
        '행정동 사이 중첩, 코드 중복, 빈 도형과 유효성을 검사했다. 행정경계 원부나 지적 측량을 대신하지 않으며, 해당 기준일 이후 변경은 검토가 필요하다.',
        '- '+CREDIT+' [이용 조건](https://github.com/vuski/admdongkor/blob/master/LICENSE-DATA) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)',
        '- [국토교통부 GIS건물통합정보](https://www.data.go.kr/data/15083092/fileData.do) 전북특별자치도 익산시 동 지역 2026년 12월 9일판을 사용했다. EPSG:5186에서 EPSG:4326으로 변환하고 기존 모델의 지역 좌표로 환산했다. 면적과 길이는 이 근사 좌표계의 값이다.',
        '- [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) 및 프로젝트 보완 도로 선형을 사용했다. 목록에는 현재 모델에 없는 도로가 잡히지 않는다.',
    ]
    (ROOT/'BOUNDARIES.md').write_bytes(('\n'.join(rows)+'\n').encode('utf8'))


if __name__ == '__main__':
    main()
