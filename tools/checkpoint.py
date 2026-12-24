"""Verify both directions and publish a small deterministic restart sheet, without tiles."""
from pathlib import Path
import csv
import json
from collections import Counter
import math

root = Path(__file__).resolve().parents[1]
out = root / 'build'


def table(name):
    with (out/name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def read(name):
    return json.loads((out/name).read_text(encoding='utf8'))


def require(valid, message):
    if not valid:
        raise ValueError(message)


def resume():
    road = table('road-directions.csv')
    lots = table('building-review.csv')
    stats = read('ledger-summary.json')
    checks = stats['counts']
    require(not stats['unmatched'], 'Observation keys need review')
    by_key = {r['방향키']: r for r in road}
    require(len(by_key) == len(road) == checks['directions'] == 2*checks['spans'], 'Duplicate or missing direction')
    buildings = {r['건물ID']: r for r in lots}
    require(len(lots) == len(buildings) == checks['lots'], 'Duplicate or missing building')
    positive = []
    reviewed = 0.
    for key, r in by_key.items():
        if not key.endswith('+'):
            continue
        other = by_key[key[:-1]+'-']
        for a,b in [('시작X','종료X'),('시작Z','종료Z'),('좌측ID','우측ID')]:
            require(r[a] == other[b] and other[a] == r[b], 'Mismatch '+key)
        require(r['길이m'] == other['길이m'] and 0 <= float(r['길이m']) <= 75.01, 'Length '+key)
        require(r['구간행정동'] == other['구간행정동'] and r['구간행정동'] in stats['admin'], 'Region '+key)
        positive.append(r)
        if r['상태'] == other['상태'] == '직접완료':
            reviewed += float(r['길이m'])
    require(len(positive) == checks['spans'], 'Unpaired segments')
    require(abs(math.fsum(float(r['길이m']) for r in positive)-checks['metres']) <= .0051*len(positive), 'Distance mismatch')
    partial = Counter(r['행정동'] for r in lots if r['상태']=='일부확인')
    text = ['# 41판 검수 재개 지점', '',
            '주변 최빈 법정동은 검수 순서용이며 관할 행정동은 경계로 판정한다. 같은 방향키의 +와 −를 함께 열어 양쪽을 비교한다. 영상 촬영일과 가려진 곳을 별도로 기록한다.', '',
            '건물 대조 및 방향쌍 검사 통과. 양방향 직접완료 거리는 %.3f km다.' % (reviewed/1000), '',
            '| 행정동 | 건물 직접완료 / 대상 | 일부확인 | 방향 직접완료 / 대상 |',
            '|---|---:|---:|---:|']
    for dong, item in sorted(stats['admin'].items()):
        text.append(f"| {dong} | {item.get('lot_done',0):,} / {item.get('lots',0):,} | {partial[dong]} | {item.get('direction_done',0):,} / {item.get('spans',0)*2:,} |")
    for dong in ['부송동','영등동','어양동']:
        text += ['', '## '+dong, '', '| 도로 | 구간 ID | 길이 m | 대조 지도 | 좌측 / 우측 건물 ID |', '|---|---|---:|---|---|']
        n=0
        for r in positive:
            if r['주변최빈법정동'] != dong:
                continue
            k=r['방향키'][:-1]
            if r['상태'] == by_key[k+'-']['상태'] == '직접완료':
                continue
            name=(r['도로명'] or r['유형']).replace('|','·')
            text.append(f"| {name} | {k} | {r['길이m']} | [일반]({r['네이버일반']}) · [위성]({r['네이버위성']}) | {r['좌측ID'] or '—'} / {r['우측ID'] or '—'} |")
            n+=1
            if n==8:
                break
    text.extend(['','전체 행은 [검수 대장 생성 절차](../LEDGER.md)로 다시 만든다. [확인 근거](../tools/observations.json)를 바꾸고 대장을 다시 생성한 뒤 `python tools/checkpoint.py`를 실행한다.'])
    (root/'docs').mkdir(exist_ok=True)
    (root/'docs/next.md').write_text('\n'.join(text)+'\n',encoding='utf8')
    print(len(lots), len(positive), sum(partial.values()), reviewed)


if __name__ == '__main__':
    resume()
