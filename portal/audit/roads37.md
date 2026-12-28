# 선화로와 서동로 주변 도로 7곳 · 같은 지번의 건물 중복 검토

[중앙로5길 전후 비교](../dist/audit/changes37.html#s1) · [평면 겹침 후보](../dist/audit/pavement37.csv) · [건물 후보](../dist/audit/pairs37.csv)

## 도로와 경계

사용자가 제공한 국토지리정보원 익산 1:5,000 DXF의 도엽 35604028·35604029에서 A001 경계, A002 선형과 B001 건물 윤곽을 비교했다. 꺾이는 지점 사이에서 1m 지점부터 8m 간격으로 도로에 수직인 선을 긋고 양쪽 14m 안의 경계와 교차하는 위치를 확인했다. 교차로, 건물 출입구와 다중 교차 부분은 주변의 연속선을 함께 보았다. 아래 링크는 방향과 배치를 참고한 Esri World Imagery 타일이다. 촬영 시점과 현장 치수는 확인되지 않았다. 도로구역 전체와 차가 실제로 달리는 폭을 구별했다.

| 지도 도로 ID | 수치지도와 대조한 부분 | 모형 차도 폭 | 해소한 겹침 쌍 |
|---|---|---|---:|
| R1383 중앙로5길 | [선화로 접점](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205977/447033)부터 [남쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205979/447032)까지 건물 사이로 이동. 약 12m 경계 안에 양쪽 가장자리를 포함해 11.62m 바탕을 그림 | 5.68m 유지 | 5 |
| R1441 인북로 | [서쪽 접점](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205980/447032)과 [동쪽 구간](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205981/447033). 약 6m 경계에서 중심선 보정 | 5.68m 유지 | 5 |
| R1449 선화로35길 | [서측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205975/447031)과 [동측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205976/447032)의 연속 구간에서 양쪽으로 약 1.65m | 5.68 → 3.30m | 4 |
| R1798 선화로33길 | [중앙로5길과 만나는 부분](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205977/447033)과 선화로35길 끝점을 연결. 차로 경계 불확실 | 5.68m 유지 | 1 |
| R1599 서동로 안길 | [마동 교차로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205994/447053)의 약 6m 도로 경계 내에서 양쪽 0.75m를 남김. R1561 접점 보존 | 4.02 → 4.50m | 3 |
| R1564 서동로 골목 | [마동 동측](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205995/447054) 건물 사이 선형과 폭 보정 | 4.02 → 3.90m | 1 |
| R1575 서동로 골목 | [인접 골목](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205995/447055)의 좁은 경계 반영 | 4.02 → 3.20m | 1 |

마동에서 R1599의 포장 폭을 5.68m로 두고 시험했을 때 건물 B21433 외관과의 간격이 0.0045m에 그쳤다. 최종 4.50m에서 B21432·B21433의 외관과 모두 0.5m 이상 떨어졌다. 이 폭은 건물 앞 공간을 고려한 모형값이다. 중앙로5길 주변의 자동차 경로 V183·184·447도 바꾸고 수목 두 그루를 옮겼다.

[거리 검사](../tests/roads37.cjs)에서 기존 겹침 20쌍의 건물 윤곽과 도로 전 구간을 대조했다. 평면 교차 면적의 기존 합은 431.86㎡다. 수정 뒤 20쌍에서 가장 좁은 간격은 R1564와 B20293 사이 약 0.106m다. 기존 탐색 원키 39,877개는 전후 동일했다. 사이트 원자료 기준 탐색용 키와 외벽 대장 행의 수는 서로 다르다.

## 건물 후보 26쌍

[비교표](duplicates37.csv)는 36판에서 검출된 모든 쌍을 그대로 비교한다. [집계 코드](survey37.py)는 건물 A 중심의 130m 정사각형에서 A와 0.01㎡ 넘게 만나는 B001 윤곽을 뽑고 그 윤곽들과 A, B가 만나는 면적을 각각 더한다. 교차 면적 합은 윤곽이 여러 개면 중복될 수 있다. 0은 해당 방식으로 경계를 찾지 못했다는 뜻이다.

다섯 곳은 같은 지번, 같은 모형 높이와 층수, 큰 건물 안쪽에 겹친 형상, 단일 B001과 항공영상상 지붕을 함께 보고 작은 도형 표시를 보류했다. 별도 점포나 기존 검수 외벽이 있는 건물은 건드리지 않았다. 건축물 철거 또는 말소로 처리하지 않았고 원본과 탐색 키를 보존했다.

| 지번과 참고 영상 | 숨김 | 유지 |
|---|---:|---:|
| [영등동 261-2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205969/447060) | 4159 | 4158 |
| [부송동 1043-5](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205961/447090) | 10050 | 10049 |
| [동산동 1046-9](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206000/447046) | 19903 | 19902 |
| [모현동1가 608-36](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205974/447013) | 26540 | 26541 |
| [금강동 345-6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206000/447070) | 35878 | 35877 |

금강동의 B35878은 두 쌍에 속했다. 높이가 다른 B35875는 유지했다. 표시 보류로 사라진 후보는 6쌍이며 남은 20쌍 중 16쌍이 같은 지번이다. 단지 안 부속동, 연결부, 상하층 구분과 촬영 시차를 확인할 수 없는 곳은 유지했다.
