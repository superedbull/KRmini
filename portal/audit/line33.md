# 금곡마을에서 부평까지, 모현현대2차 양쪽 연결

111번은 원광대학교병원에서 금곡마을에 도착한 뒤 같은 차량으로 부평까지 간다. 지도에 포함된 32개 경유 순번에 모두 닿는다. 전체 63개 순번 가운데 지도 밖인 15~45번은 건너뛰어 이어 그리지 않는다. 돌아오는 편은 반대편 부평 1000에서 별도로 시작한다. [모의 탑승](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=dc76b81b#section-bupyeong_111) · [공개 노선도와 정류장 순서](https://tagobus.com/route/35030/ISB308001110)

## 9개 번호에서 인접 정류장 14쌍을 연결한 결과

| 방향 | 적용 번호 | 구간당 거리 | 변경 |
|---|---|---:|---|
| 금곡마을 1226 → 부평 1003 | 73, 75, 78, 111 | 563.582~563.587m | 출발 방향 끝을 한 정거장씩 연장 |
| [모현현대4차 0306 → 모현현대2차 0305](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=dc76b81b#section-mohsouth_300) | 59, 59-1, 75, 75-1, 300, 300-1 | 376.787~376.790m | 기존 두 구간을 남행으로 연결 |
| [모현현대2차 0304 → 모현현대6차 1109](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=dc76b81b#section-mohnorth_75) | 59, 59-1, 75, 300 | 486.671~486.838m | 기존 두 구간을 북행으로 연결 |

- [구간별 대장](../dist/audit/sections33.csv)에 공개 노선 ID와 개별 노선도 링크, 출발 순번, 양쪽 정류장 ID, 거리를 기록했다. 같은 도로를 이용하는 다른 번호와 방향을 각각 세었다. 새 구간의 거리는 합계 약 6,462.08m다. 원본 노선 끝점은 정류장 누적거리의 소수점 반올림으로 수 mm 차이가 있어 [전체 노선 거리](../dist/audit/bus33.csv)의 전판 대비 증감과 미세하게 다르다.
- 32판 대비 운행 구간 수는 297개에서 287개, 인접 정류장 사이의 누락은 54건에서 40건으로 줄었다. [정류장별 출발](../dist/audit/stops33.csv)에서 금곡마을 1226과 모현현대2차 0304는 도착만 가능하던 상태에서 각각 4건을 출발할 수 있다. 부평 1003은 모형에서 도착만 가능하다.
- 73·75·78·111번은 새로 지도 안 모든 순번에 닿는다. 75-1·300-1번은 지도 안에서 한 구간으로 이어진다. 300번은 32번째 동산휴먼시아아파트에서 두 구간이 나뉘는 상태로 남아 있다. 39-5·39-7번 송학지안리즈아파트 → 더샵아파트는 기존 경로와 공개 노선도의 차이가 있어 이번에 연결하지 않았다.

## 실제 경유지와 모형 선형 대조

[보관된 경유 순서와 노선도](transit25/iksan/AUDIT.md)를 이용했다. 좌표가 있는 정류장을 기준으로 노선도의 픽셀을 모형 좌표에 맞춘 배율은 8.49~37.06m/픽셀이다. 이 배율은 정류장 사이의 경유 방향을 확인하는 데 사용했다. 정지 지점과 회전선은 지도에 표시되는 도로를 기준으로 계산했다. 버스 GPS, 현장 측량, 차로별 운행 지시나 신호 주기를 적용한 결과는 아니다.

### 평동로와 춘포로

[금곡마을 1226](https://trans.minmins.kr/bus-stop.php?city=35030&id=ISB308001226)에서 [부평 1003](https://trans.minmins.kr/bus-stop.php?city=35030&id=ISB308001003)으로 가는 [73](https://tagobus.com/route/35030/ISB308000730)·[75](https://tagobus.com/route/35030/ISB308000750)·[78](https://tagobus.com/route/35030/ISB308000780)·[111](https://tagobus.com/route/35030/ISB308001110)번 노선도의 남행 굴곡점은 모형 X=-722~-717, Z=4432~4438 부근에 모인다.

1. 평동로 동행 일방통행 R2411의 끝은 (-845, 4368.43), R3345의 시작은 (-845, 4368.44)다. 모형 경계에서 1cm 달라 노선망에서는 다른 점으로 처리됐다. [항공영상의 같은 지점](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/103009/223533)에는 끊김 없이 평동로가 이어진다.
2. [하나로 교차부](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/103010/223534)의 교통섬 서쪽을 따라 R3303 우회전 연결로로 진입한 뒤 R3312를 타고 [부평 정류장 부근](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/103011/223534)까지 간다. 정차점은 같은 방향으로 이미 운행하는 70번의 위치에 맞췄다. 반대편 1000과 1334는 그대로 유지했다.
3. 국토지리정보원 1:5,000 수치지도 익산 35604029·030·039·040 도엽의 A001·A002를 [기존 좌표 변환기](survey14.py)로 읽었다. R3312를 따라 양쪽 A001이 확인된 132개 단면에서 폭 중앙값은 8.50m, 모형 축과 A002의 최단거리 중앙값은 0.70m다. R3303의 중간점 (-723.79, 4440.36)은 가장 가까운 A002와 17.7m 떨어져 있다. 연결로 자체의 정확한 중심은 수치지도에서 확인하기 어려워 기존 일방통행 도로와 영상에서 보이는 곡선을 따랐다.

### 선화로와 고현로

[선화로 교차부 서측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102986/223509)과 [동측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102986/223510), [고현로 중간](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102988/223509)과 [모현현대2차 앞](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102989/223509)을 확인했다. 건물 사이로 남북 방향 길이 이어지고 북쪽에서 선화로와 만난다. 수치지도 35604028의 R1889 전 구간에서 양쪽 A001이 확인된 163개 단면의 폭 중앙값은 20.4m, A002와 거리 중앙값은 0.69m다. 도로 경계에는 보도 등도 포함되므로 기존 모형의 폭 13.6m를 유지했다.

- 북단 (-3736.86, 1527.97)은 A002에서 약 0.4m 떨어진 곳이다. R1724의 두 끝점 사이에 고현로가 접하므로 두 도로의 끝점만 잇는 방식으로는 방향 전환을 표현할 수 없다. [59번](https://tagobus.com/route/35030/ISB308000590)과 [300번](https://tagobus.com/route/35030/ISB308003000) 등의 공개 노선도와 실제 포장을 대조해 회전곡선을 만들었다.
- 0306은 선화로 남측에서 동진해 우회전하고, 0304는 고현로 동측에서 북진해 좌회전한다. 고현로 중앙의 기존 분리 표지와 R1724·R1725의 방향을 유지했다. 75·300번이 기존 송학사거리 지상 차로에서 들어올 때도 차량을 교체하지 않는다. 59·59-1번의 기안아파트 쪽 주행도 유지한다.
- 도로, 건물, 정류장 표지와 수목의 원본 위치는 바꾸지 않았다. 영상 촬영일과 현재 현장의 표지·가로시설은 미확인이다.

## 검증

```sh
node tests/line33.cjs dist/maps/iksan.js
node tests/line33.cjs dist/maps/iksan.js --cpu
node tests/stops29.cjs dist/maps/iksan.js
node tests/sequence33.cjs dist/maps/iksan.js
python3 -B tests/ledger33.py
```

두 렌더링 설정에서 각각 0.5m 간격으로 차량의 다섯 단면과 각 단면의 좌우·가운데를 조사했다. 출발 전 6m와 도착 후 최대 6m도 검사했다. 198,300점에서 모형 차도 이탈과 건물 접촉은 각각 0건이었다. 포장 가장자리와 표본의 최소 여유는 약 0.082m로 작다. 차체와 정류장 표지 중심은 최소 1.00m, 나무 중심은 최소 2.14m 떨어져 있었다. 고현로 Z>1546 구간에서 차량 기준점과 중앙선의 최소 거리는 1.95m였다.

배차 주기 1,500초를 0.25초 간격으로 검사했을 때 이 구간을 지나는 보정 대상 버스끼리 겹치는 표본은 없었다. 저시점 따라가기에서 0.1초 간격으로 8,802회 카메라와 차량 그리기 버퍼를 점검했다. 엔진의 좌표·투영·버퍼 검사이며 기기별 화면 성능이나 연속 충돌 여부는 별도로 확인해야 한다.

`tests/stops29.cjs --write`가 정류장별 실제 경유 대장을, `tests/sequence33.cjs --write`가 [운행 순번](sequence33.json)과 [변경 구간의 거리](legs33.json)를 만든다. `python3 -B tests/ledger33.py --write`는 32판 대장과 새 운행 순번을 대조한 뒤 33판 CSV만 갱신한다.
