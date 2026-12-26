# 미니 속초 차도와 건물 겹침 검사

속초의 31개 고정 구역 안에서 화면에 그린 차도와 건물 본체가 공유하는 수평 면적을 잰다. 행정동 전체 통계나 실제 지적 경계의 측량값으로 사용할 수 없다.

## 재현

저장소 루트에서 Node.js와 Python 3.11 이상으로 실행한다. 검증한 환경은 Node.js 24, Python 3.12, Shapely 2.2.0, GEOS 3.14.1이다. **직접 빌드한 신뢰할 수 있는 HTML만 입력한다.** 스크립트가 HTML 안의 JavaScript를 로컬 Node 프로세스에서 실행한다.

```sh
python -m pip install -r sokcho/coverage/requirements.txt
node sokcho/audit.cjs
node sokcho/build.cjs
python sokcho/coverage/cover.py
python sokcho/coverage/network.py
```

기본 입력은 `sokcho/dist/index.html`이고 결과는 `sokcho/dist/coverage/`에 생성된다. `audit.cjs`가 만드는 원자료 대장 `sokcho/dist/audit/building-review.csv`에서 건물번호와 건물키를 읽는다. 다른 위치의 대장은 `--audit`로 지정한다. 표시 단계에서 추가한 본체와 상가는 원자료 대장에 없으므로 건물키가 비어 있다.

비교할 때는 과거 버전에서 빌드한 HTML을 별도 경로에 보관한다. 두 버전의 원자료 건물번호가 같은 건물을 가리켜야 동별 변화가 유효하다. `--before`를 생략하면 현재본만 측정한다. 비교표는 `--before`를 줄 때만 갱신된다.

```sh
python sokcho/coverage/cover.py --before /path/to/v3.html --after sokcho/dist/index.html --out sokcho/dist/coverage
```

## 10판의 확장 검수

9판 소스 `9cba607fbd7c325ded30c8fab3fa274c12d0774a`에서 만든 키 없는 HTML과 9판 검수 묶음의 remaining.csv(157쌍)를 입력한다. 25곳에 상도문·중도문·카누경기장·온정마을 통로·청호아이파크·KCC스위첸을 추가했다. 동일한 31곳에서 양쪽 버전을 비교한다.

~~~sh
python -B sokcho/coverage/cover.py --before /path/to/v9.html
python -B sokcho/coverage/reconcile.py --before /path/to/v9.html --queue /path/to/v9/remaining.csv
python -B sokcho/coverage/network.py
python -B sokcho/coverage/screen.py --queue /path/to/v9/remaining.csv
python -B sokcho/coverage/housing.py
~~~

변화 58행 중 B15581이 온정과 하부 통로에 한 번씩 나타난다. 건물 번호로 중복을 빼면 57동이다. 보류 12동을 본체 유지 45동과 구분한다. 상부 노면은 별도의 선형으로 수평 투영한다. 평면 검사로 수직 높이, 시내 전체 중첩, 실도로의 접속·허용 여부를 검증할 수 없다.

## 9판의 주동과 접속 후보

8판 소스 27d51920603986a9a6bc8bb3f9173d82db993430의 배포 HTML과 해당 remaining.csv를 보존한다. 재현에는 8판의 도로 검수 이월표가 필요하다. 9판에서 시청·영랑호리조트·동명항·대포항·대광로제비앙 5곳을 더했다.

~~~sh
python -B sokcho/coverage/cover.py --before /path/to/v8.html
python -B sokcho/coverage/reconcile.py --before /path/to/v8.html --queue /path/to/v8/remaining.csv
python -B sokcho/coverage/network.py
python -B sokcho/coverage/screen.py --queue /path/to/v8/remaining.csv
python -B sokcho/coverage/housing.py
~~~

screen.csv의 상태 열은 입력 당시의 값이다. 최신 이월 여부는 reconciled.csv와 remaining.csv를 쓴다. 판독순위는 변경된 원선을 따로 분리한다. 직선이나 가정한 폭이 건물과 겹쳐도 실제 도로의 단절로 확정할 수 없다. housing.csv는 신규 102동, 주차면과 놀이터 바닥을 표시 건물 및 도로와, 단지 지선을 건물과 비교한다. 지형·높이·장식·차량·보행자와 시설 상호 간의 간섭은 별도 검토한다.

## 8판의 주차장과 접속 도로

7판의 키 없는 HTML과 당시 remaining.csv를 별도 경로에 보존한 뒤 8판의 도구를 쓴다. 7판 소스는 `25f82e2ac7126dab48d82d6fa9be005cd6ddda13`이다.

```sh
python -B sokcho/coverage/cover.py --before /path/to/v7.html
python -B sokcho/coverage/reconcile.py --before /path/to/v7.html --queue /path/to/v7/remaining.csv
python -B sokcho/coverage/network.py
```

시장·해변·온정로1길·싸리재길 4곳을 추가해 두 판을 20곳에서 비교한다. 창별 행은 겹칠 수 있어 건물 번호로 중복을 제거한다. 본체 유지와 표시 보류를 구분한다. 7판의 원래 16개 창에 남은 128동과 20개 창의 기준 수치 163동은 범위가 다르다. 일반 본체와 차도 평면만 비교하며 주차동 구조물·돌출 차양·차단기는 별도다. 경로별 확인과 차량 충돌 표본은 [검수 대장](../AUDIT.md)에 기록했다.

## 7판의 구역과 재검출

6판 HTML과 6판 검수 묶음의 `remaining.csv`를 입력한다. 같은 이름의 새 출력으로 덮어쓰지 않도록 이전 목록은 출력 폴더 밖에 보관한다.

```sh
python sokcho/coverage/cover.py --before /tmp/Mini-Sokcho-v6.html
python sokcho/coverage/reconcile.py --before /tmp/Mini-Sokcho-v6.html --queue /tmp/v6/remaining.csv
python sokcho/coverage/network.py
python sokcho/coverage/test_reconcile.py
```

- 기존 13개 창에 엑스포로, 농공단지, 저수지 서편을 추가했다. 각 범위는 `areas.csv`와 `snapshot.cjs`에 있다. 상판으로 대체한 R668과 R796의 차도 22m와 7.2m도 평면에 투영한다. 상하 통행 허용은 이 합집합으로 판정하지 않는다.
- 기존 목록에서 재검출되지 않은 쌍을 유지한다. 같은 번호여도 끝점이 달라졌으면 기존 좌표를 보존한다. 이전에 확인한 굽이는 전후 경로를 다시 검사해 양쪽에서 연속일 때만 `rechecked.csv`로 분리한다. 미확인 쌍과 새 후보는 `remaining.csv`에 남긴다.
- 6판의 미확인 159쌍 중 4쌍의 경로를 새로 확인했다. 미확인 155쌍에 새 후보 2쌍을 합쳐 157쌍이다. 현재 단순 검출 156쌍과는 집계 방식이 다르다. `reservoirTurn`은 지도에서 확인한 실제 굽이를 따로 측정한다. 옛 중간 수선점을 자동으로 옮기지 않는다.

## 6판 경로 대조와 화면 검사

`joyroad`, `border`, `lake`, `west`, `north`, `yeongrang` 창을 추가했다. 경계는 `snapshot.cjs`의 `windows`와 산출물 `areas.csv`에 있다. 인접 창이 겹칠 수 있다.

```sh
python sokcho/coverage/cover.py --before /path/to/v5.html
python sokcho/coverage/reconcile.py --before /path/to/v5.html
python sokcho/coverage/network.py
python sokcho/coverage/test_reconcile.py
node sokcho/check.cjs sokcho --compare-cpu
```

- `network.csv`는 이번 빌드의 검출 결과다. `reconciled.csv`는 종전 후보 전부에 대해 같은 원선의 끝점과 실제 도색 경로를 다시 확인한다. 원래 끝에서 20m를 넘게 옮긴 위치는 자동 확정하지 않는다. 정확히 일치하는 꼭짓점으로만 이어진 경로가 기존 직선 간격의 1.3배 이내이고, 그 경로에서 도색이 없는 길이가 0.01m 이하일 때 연결로 분류한다. 평면 분석이라 지하차도·교량·회전 허용 여부는 별도 판독이 필요하다.
- `remaining.csv`는 재검출되지 않아도 경로가 확인되지 않은 이전 후보를 보존하고 새 후보를 더한다. 이전 후보의 지도 링크와 간격은 5판에서 의심한 위치를 가리킨다. 이번에 바뀐 경유 원선과 길이는 `reconciled.csv`의 현재 경로 열에 있다.
- `--compare-cpu`는 속초 빌드에서 같은 삼각형, 고정 지표 텍스처와 448×312 크기로 CPU 최적화 전후 RGBA 배열을 대조한다. 같은 시점의 캐시 재사용, 지도 끝, 물과 건물이 있는 장면을 포함한다. 키 없는 빌드로 단독 실행한다. 실제 브라우저 프레임 시간과는 다르다.

## 5판 추가 검사

추가 창의 X와 Z 범위는 대광로제비앙 −60…425, 1030…1235, 소야교 −960…−703, 145…320, 청학동 −332…172, −1170…−638, 아바이마을 674…920, −1160…−740, 청초호 부두 712…992, 279…559다. [결과와 한계](../AUDIT.md)를 함께 본다.

`network.py`는 표시 중인 차도 중심선의 양 끝을 조사해 `network.csv`에 재검토 후보를 적는다. 같은 이름은 420m, 다른 이름과 무명 길은 차로 수에 따라 70m 또는 140m 이내에서 앞 방향의 접속 대상을 찾는다. 이미 같은 이름으로 이어지거나 전방으로 진행할 수 있는 선을 거른다. 각 끝의 우선 후보와 연결한 직선에서 1m 이상 차도가 안 보이는 쌍만 남긴다. 일반지도·위성지도·거리뷰 링크는 이동을 돕는다. 자동으로 사진을 판독하거나 도로를 신설하지 않는다. 폭, 방위, 교량, 실제 막다른 길과 굽은 선 때문에 누락과 오탐이 가능하다. 이 목록은 원자료 기준 양방향 검수 대장을 보완한다.

`gaps.csv`의 `polyline` 행은 꺾이는 경로를 따라 잰다. 부두 동쪽 분기와 청학로 북쪽은 최단 직선 대신 신호 접속부를 지난다. 아바이마을은 교각 아래 실제 표시 중심선을 따른다. 이전 빌드에 없는 경로는 현재판에만 기록할 수 있다. 겹치는 측정 구간은 합산하지 않는다.

## 3판과 4판 모형의 평면 겹침

| 고정창 | X 범위(m) | Z 범위(m) | 3판 겹침 | 4판 겹침 | 합집합 면적 감소율 |
| --- | --- | --- | ---: | ---: | ---: |
| 조양 | −1160…−515 | 395…944 | 11개 · 196.3673㎡ | 6개 · 24.4017㎡ | 87.57% |
| 동명 | 370…920 | −2145…−1560 | 167개 · 3656.2350㎡ | 76개 · 703.1346㎡ | 80.77% |

4판의 두 창 안에서 렌더링이 확인된 본체는 각각 273개와 1,020개다. 겹침이 남은 본체 중 외벽과 지면의 접촉을 확인하지 못한 경우는 두 창 모두 0개다. 4판의 대명타워 조양아파트와 부영 303동은 차도에서 각각 약 9.00m와 7.05m, 동명 휴티스 오션시티 101동은 약 17.15m 떨어져 있다. 인트레빌하버뷰 본체와 법대로 상가의 최단거리는 각각 약 7.55m와 3.98m다.

두 원선의 최단 연결선을 따라 차도색이 끊긴 길이는 청대로 R843–R804에서 143.1319m에서 0m로, 법대로와 수복로를 잇는 R2209–R2343에서 85.8296m에서 0m로 줄었다. 장안로까지의 짧은 구간 R2209–R2130만 재면 2.7603m에서 0m로 줄었다. 두 법대로 측정값은 더하지 않는다. 이 지표만으로 차량 통행이나 교통 신호의 연속성을 판단할 수는 없다.

## 측정 방법과 결과 파일

- `snapshot.cjs`는 기본 표시폭 모드로 빌드의 건물 렌더링 루프와 `roadPaint`를 실행한다. 개괄 지도 배율 0.55에서 아스팔트색으로 그리는 선폭, 끝 모양과 별도 도형을 기록한다. 모퉁이의 원호는 90도당 64개 선분으로 근사한다. 건물은 실제 표시한 외곽과 안뜰을 반영한다. 명시적으로 표시 제외한 행은 따로 센다.
- `areas.csv`의 `n_positive`와 `m2_union`이 표의 기준이다. 차도를 먼저 합치고 고정창으로 자른 뒤 각 건물과 교차시킨다. 0.0001㎡ 이하의 교차분을 버린 뒤 결과를 다시 합쳐 차도와 건물 모두 중복 면적을 제거한다. 합집합 정밀도는 0.0001m다. `n_gt_002`와 `m2_union_gt_002`는 0.02㎡를 넘는 겹침만 센다.
- `area-by-building.csv`의 `body_m2`는 창 안에 든 개별 본체와 차도의 교차 면적이다. 이 열을 단순 합산하면 건물끼리 겹친 면적이 중복될 수 있다. `clearance_m`은 창 안의 본체에서 근처 차도까지의 최단거리다. 접촉과 교차 모두 거리가 0일 수 있다. 같은 거리의 도로가 여럿이면 `closest_surface`는 하나만 기록한다.
- `gaps.csv`에는 지정한 원선 사이의 최단거리와 차도색이 없는 길이가 담긴다. `build.sha256`으로 입력 HTML을 식별할 수 있다. 비교 실행 시 기준본 결과는 `before/`에, 요약과 동별 증감은 `comparison.csv`와 `changed-buildings.csv`에 기록된다. 표시 제외된 동의 변화는 `retired`로 구별한다.
- 차도에서 연석과 보도, 건물에서 지붕 돌출물과 간판은 제외한다. 원근에 따른 가림이나 화면 픽셀의 색, 입체 교차로의 높이, 차량 충돌은 별도 검사가 필요하다. `unclassified`와 `wall_unverified`가 양수이면 해당 모델의 별도 렌더링 또는 지면 접촉을 점검한다.
