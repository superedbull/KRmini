# 종합경기장 동편·약촌로·부송중학교 연결

[70번 종합경기장 방면](../dist/maps/iksan.html#section-stadium_70), [69번 쌍방울 출발](../dist/maps/iksan.html#section-gold_69)과 [100번 부송중학교 방면](../dist/maps/iksan.html#section-busong_100)에서 다음 정류장까지 같은 차량으로 따라갈 수 있다. 각 노선의 상세 화면에도 해당 구간 탑승 버튼이 있다. 100번은 전체 39개, 101번은 전체 42개 경유 순번을 한 차량으로 이어 간다.

| 방향 | 노선과 공개 경유 순번 | 한 번의 주행 거리 |
|---|---|---:|
| 은기리입구 0493 → 종합경기장 0600 | [70](https://tagobus.com/route/35030/ISB308000700) 5→6 | 1,231.714m |
| 쌍방울 0986 → 골드리버파크아파트 0231 | [69](https://tagobus.com/route/35030/ISB308000690)와 [69-1](https://tagobus.com/route/35030/ISB308090399) 37→38, [69-2](https://tagobus.com/route/35030/ISB308090400) 34→35, [69-3](https://tagobus.com/route/35030/ISB308090401) 8→9, [70](https://tagobus.com/route/35030/ISB308000700) 33→34 | 650.265~650.269m |
| 부송동아아파트 0879 → 부송중학교 1345 | [100](https://tagobus.com/route/35030/ISB308001000) 19→20, [101](https://tagobus.com/route/35030/ISB308001010) 22→23 | 225.605~225.610m |

정류장 ID의 끝 네 자리를 적었다. [구간별 대장](../dist/audit/sections34.csv)에 전체 ID와 거리가 있다. 7개 번호의 8개 구간을 합치면 약 4,934.26m다. 동일 도로를 지나는 번호를 각각 센 거리다. 각 운행의 기존 경로 끝과 정차 거리의 반올림 차이로 [노선 총거리](../dist/audit/bus34.csv)의 증감과 수 mm 달라질 수 있다.

## 70번 은기리입구에서 경기장 동쪽을 경유

- [70번](https://tagobus.com/route/35030/ISB308000700)과 [40-2번](https://tagobus.com/route/35030/ISB308090410)의 4~7번째 정류장은 원광중고등학교 0837, 은기리입구 0493, 종합경기장 0600, 원팔봉 0839 순서로 일치한다. 두 공개 노선도에서 대응하는 굴곡점도 수 m 차이다. [40-2번 탑승](../dist/maps/iksan.html#section-stadium_40-2)은 같은 정류장의 기존 운행을 이용한다.
- [은기리입구](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102964/223553)와 [북쪽 굴곡부](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102965/223554)를 지나 [경기장 동편](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102968/223558)에서는 노선도의 단순화된 선이 실제 길보다 서쪽으로 치우친다. 국토지리정보원 1:5,000 수치지도 35701011을 대조했다. 무왕로31길 R450의 (2307, -727), (2347, -630)은 A0023210 중심선과 각각 0.5m, 0.2m 차이고 [무왕로 교차부](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102970/223559) (2406, -457)은 A0023213과 0.3m 차이다. 기존 길을 따라가 R12로 우회전한다.
- R450 일대 수치지도 588개 단면의 경계 간격 중앙값은 12.24m이고 기존 모형 축과 중심선의 거리 중앙값은 0.75m다. 원 도로 데이터와 40-2의 운행선은 유지하고 70번 연결부의 구불구불한 부분을 다듬었다. 기본 포장 폭 5.45m에서 교차부 최대 10.60m까지 폭을 조정했다. X=1848 부근 등 기존 도로가 수치지도 경계에 닿거나 넘어선 곳이 있어 경계 밖으로 포장이 더 늘어나지 않도록 일부 단면의 중앙을 최대 약 0.52m 옮겼다. 원래의 도로와 실제 경계 차이는 남아 있다.
- 70번 3~26번째 순번과 26~36번째 순번은 [터미널 앞 회차 방향](terminal-direction33.md)을 확인할 때까지 별도 운행이다. 경기장 동편과 쌍방울에서 탑승하는 구간은 각각 같은 차량으로 연결했다.

## 쌍방울 0986에서 서동로38길을 거쳐 약촌로로

- [공개 경유 순서와 노선도](transit25/iksan/AUDIT.md)를 노선별 정류장 좌표에 맞췄다. 배율은 픽셀당 15.6~16.9m다. 다섯 노선 모두 모형 좌표 (-994, 2514), (-916, 2750), (-670, 2677) 부근에서 방향이 바뀐다. [서동로 교차로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102994/223532)에서 우회전해 R1979로 진입하고 [서동로38길 안쪽 교차로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102996/223532)에서 좌회전해 동쪽으로 간 뒤 [약촌로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102996/223534)로 우회전하면 [0231 정류장 부근](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102997/223535)에 도착한다.
- [이전 도로 탐색기](transit25/iksan/match.py)는 도로별 끝점의 좌표가 일치하는 곳을 연결했다. [동서로 이어지는 구간](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102996/223533)에서 R1978은 (-845, 2723.91), R3316은 (-845, 2723.92)로 1cm 어긋난다. 이 경계만 도로를 따라 통과한다. 북쪽 서동로를 따라 우회하는 길은 공개 노선도와 크게 달라 사용하지 않았다.
- 국토지리정보원 1:5,000 수치지도 35604029·030의 A001·A002를 [기존 변환기](survey14.py)로 읽었다. 양쪽 경계가 확인된 단면에서 R1979·1978·3316의 도로 경계 간 거리 중앙값은 각각 14.90·14.49·14.53m, 모형 축과 A002의 최단거리 중앙값은 0.40·0.48·1.67m였다. 경계에는 인도 등도 포함될 수 있다.

## 무왕로26길에서 선화로로 우회전

- 100·101번의 공개 노선도에는 [부송동아 앞](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102977/223549)에서 [부송중학교 앞](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102979/223549)까지 약 10.9m/픽셀의 단순화된 선이 있다. 이 선과 실제 도로의 교차점은 모형에서 약 61m 벌어진다. [아파트 사이 굽은 길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102978/223549)을 따라 [선화로 교차로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102979/223550)로 나오면 R206과 R220의 좌표가 (1217.38, 577.02)로 일치한다. 수치지도 35604020의 A002는 이 지점에서 약 0.5m 떨어져 있다.
- 이전 탐색기에서 두 정류장의 도로 축상 직선거리는 196.8m, 해당 도로를 따른 축상 거리는 236.0m다. 실제 도로가 굽는 곳에서 공개 노선도와의 거리에 따른 탐색 비용이 두 번호 모두 약 2,639로 계산돼 한도 1,984를 넘었다. 이 구간은 도로 축과 항공영상에서 확인한 우회전을 따랐다. 다른 노선의 탐색 한도와 공개 순번은 유지했다.
- R206은 Z=468.5 부근에서 기존 축과 수치지도 A002가 약 9m 다르다. 중심선을 옮기지 않고 항공영상과 기존 도로가 함께 보여 주는 남행 차로를 따랐다. 기존 표지는 공개 지점에서 쌍방울 12.61m, 부송동아 17.37m 떨어져 있다. 이 두 표지와 정차 지점은 현장 확인이 더 필요하다.

## 포장과 주행 검증

서동로38길과 부송동의 네 도로는 기본 포장 폭 5.68m를 굽은 곳과 교차로 진입부에서만 조정했다. 모형의 최대 폭은 R1979 11.25m, R1978 8.20m, R3316 10.40m, R206 10.60m다. 차로 수와 원본 도로 축은 유지했다. R206 중간의 동측 경계를 유지하도록 서측에 최대 약 0.3m를 더 배분했다. 변경으로 늘어난 포장 영역을 모형 건물 및 수치지도 B001과 겹쳐 본 결과 새 건물 침범은 없었고 A001 도로 경계선과 교차하는 구간도 없었다. 수치지도와 항공영상은 정밀한 차로 폭이나 회전 반경을 측정할 자료로 보기 어려워 포장 폭과 주행선은 모형 추정값으로 두었다.

```sh
node tests/line34.cjs dist/maps/iksan.js --fine
node tests/line34.cjs dist/maps/iksan.js --cpu
node tests/stops29.cjs dist/maps/iksan.js
node tests/stops29.cjs dist/maps/iksan.js --cpu
node tests/sequence34.cjs dist/maps/iksan.js
python3 -B tests/ledger34.py
```

- 정차 위치 양끝 6m까지 포함해 0.1m마다 차체 길이 방향 33곳의 양쪽과 가운데 총 4,980,393점을 검사했다. CPU 설정에서도 0.5m마다 5곳씩 총 150,975점을 검사했다. 두 설정 모두 차도 이탈과 건물 접촉은 0건이다. 세밀한 검사에서 포장 가장자리까지 최소 여유는 0.074m, 차체에서 표지 중심까지는 0.77m, 나무 중심까지는 2.11m였다. 경기장 쪽에는 2배 지형의 구배와 기존 은기리입구 표지가 있어 종전 두 구간과 별도로 수평 이동량과 수직 단차, 표지 간격을 검사한다. 위 결과는 추가한 8개 구간의 표본에 한정한다.
- 기본 25분 배차 주기를 0.25초 간격으로 점검해 추가한 구간의 대상 버스끼리 겹치는 표본이 없었다. 저시점 따라가기에서 설정별 6,367회 카메라 투영과 차량 버퍼를 검사했다. 실기기 프레임률이나 실제 배차와 교통량은 측정하지 않았다.
- [33판](version33.md)과 비교해 [운행 구간](sequence34.json)은 287개에서 279개가 됐다. [승차 가능한 정류장](../dist/audit/stops34.csv)은 379곳에서 380곳으로 늘고 쌍방울 0986에서 5건, 부송동아 0879에서 2건, 은기리입구 0493에서 1건이 추가됐다. 69-2·69-3·100·101번이 지도 안에서 한 구간으로 이어져 총 63개 번호가 됐다. 158개 번호의 지도 안 경유 순번 4,515개는 그대로다. [인접 정류장](legs34.json) 4,295쌍 중 연결은 4,255쌍에서 4,263쌍으로 늘었다. [남은 20개 번호 32쌍](../dist/audit/gaps34.csv)은 도로 연결 없음 23건, 노선 이격 7건, 정류장 도로 이격 2건이다.

## 부영5차와 부송데시앙은 추가 확인이 필요하다

[익산시의 8월 노선 개편 공지](https://www.iksan.go.kr/board/post/view.do?boardUid=ff8080819a57232e019a582b3f2e0482&codeUids=&menuUid=&postUid=4028a6119fd50cff01a017c657b36b37)와 [11월 부영5차 정문 정류소 재운영 보도](https://www.sisajournal.com/news/articleView.html?idxno=390900)를 함께 확인했다. [106번](https://tagobus.com/route/35030/ISB308001060)과 [107번](https://tagobus.com/route/35030/ISB308001070) 등에서 부송데시앙을 경유하는 순서는 확인된다.

하지만 마한로 R302와 무왕로25길 R537 사이 약 380m가 모형에서 끊긴다. 보유한 수치지도 35604020과 [북측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102970/223544)·[중간](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102971/223544)·[남측 영상](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102973/223545)에서는 개발 뒤 차도와 양쪽 승차 지점을 확인할 수 없다. 영상 촬영일도 미확인이다. 기존 데시앙 표지 두 개는 공개 지점과 26~29m 차이가 난다. 최신 도로 도면이나 개통 후 항공사진과 0019·0020 양쪽 정류장 위치를 확보하기 전까지 해당 8건은 보류한다.
