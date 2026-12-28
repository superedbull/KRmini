# 익산 38판 골목 7곳과 도로 양쪽 외벽 검사

[신용동](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#lane38) · [평동로3길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#pyeong38) · [인북로10길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#inbuk38) · [동산동](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#dongsan38)

## 도로별 판단

제공받은 국토지리정보원 1:5,000 수치지도 중 35604018·019, 35604028·029, 35604039의 A002 중심선과 A001 도로 경계, 아래 Esri World Imagery의 골목 양쪽 건물과 접속부를 대조했다. 촬영일과 현장 폭은 확인하지 못했다. 중심선을 약 0.35m 허용치로 단순화한 뒤 각 선분에서 1m부터 8m 간격으로 좌우 14m의 수직선을 그어 경계와의 교차를 확인했다. 교차로 등에서 폭이 12m 이상인 단면을 제외해 참고했다. 수치지도 폭은 도로 경계 사이 거리이며 모형 폭은 주행 부분으로 남긴 값이다. 일부 접속점과 단면은 주변 도로와 건물 간격에 맞춰 조정했다.

| 도로 ID와 영상 | 참고한 경계 폭 | 모형 폭 변화 | 줄어든 쌍 | 적용과 한계 |
|---|---:|---:|---:|---|
| R1686 [신용동 480 북쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205939/447029)과 [남쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205940/447029) | 약 3.9m | 5.68 → 3.85m | 8 | 지붕 아래로 들어가던 축을 건물 오른쪽 골목으로 옮겼다. 끝점은 기존 연결을 유지했다. |
| R1484 [평동로3길 서쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206000/447022)과 [동쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206001/447028) | 약 6~6.5m | 5.68 → 5.20m | 20 | 양쪽 돌출된 건물과 접속부를 피해 중심을 조정했다. V247 주행선도 함께 이동했다. |
| R1504 [인북로10길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206001/447031) | 약 7m | 5.68 → 5.30m | 17 | R1484와 접속 좌표를 공유한다. V265 주행선을 조정했다. |
| R1488 [평동로13길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206002/447033) | 약 3m | 4.02 → 3.00m | 2 | 인북로10길에 접속하는 짧은 길의 끝점을 맞췄다. |
| R1507 [중앙로4길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206001/447032) | 약 5.1~6m | 5.68 → 5.10m | 0 | 인북로10길과의 접속을 조정하고 V267 폭과 회전을 맞췄다. |
| R2207 [동산동 513-4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206020/447045)와 [524 주변](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206022/447045) | 약 3m | 5.68 → 2.90m | 19 | 꺾인 축을 따르고 V623은 폭과 회전만 조정했다. 양방향 차량이 포개지지 않도록 세 대가 한 방향으로 중앙을 따른다. 실제 일방통행 여부는 미확인이다. |
| R2203 [서쪽 연결로](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206022/447044) | 약 4m | 5.68 → 3.80m | 4 | R2207 합류점을 맞췄다. |

송학동 학곤로16길과 배산로1길을 잇는 R2989는 옮겨 본 축이 다른 주택 네 곳을 통과해 겹침 후보 5쌍을 보류했다. 건물 삭제나 추가 숨김은 없다. 익산대로31길 R2658과 연결로 R3065는 과거 보정이 이미 적용되어 이번에 건드리지 않았다.

## 같은 방식으로 다시 센 37판과 38판

기존 검사기에선 일부 구간에 앞선 보정을 적용하기 전 도로가 들어갔다. [추출기](outlines38.cjs)에서 화면에 쓰는 분할 선형을 읽고 [평면 검사](overlap38.py)에서 같은 도로 ID의 조각이 한 건물과 겹칠 때 면적의 합집합으로 한 번만 센다. 도로 2,985개와 표시 건물 35,067개에서 기본 폭의 절반으로 중심선을 확장한 영역과 건물의 교차 면적이 1㎡ 이상인 쌍을 선별했다. 구간별 폭 변화나 고가·지하차도의 높이를 모두 반영하지 못하므로 후보로만 사용한다. 별도로 부영3차 쪽 가변 폭 R123·609의 중심선에서 가장 가까운 건물까지는 각각 약 7.90m, 5.24m로 최대 반폭 4.20m보다 멀었다.

| 기준 | 겹침 후보 | 그중 중심선 교차 |
|---|---:|---:|
| [기존 37판](../dist/audit/pavement37.csv) | 1,430 | 150 |
| [같은 검사기로 재집계한 37판](../dist/audit/pavement37-recheck.csv) | 1,415 | 136 |
| [38판](../dist/audit/pavement38.csv) | 1,345 | 131 |

실제 변경은 건물 68동과 관련된 70쌍이며 그중 중심선 교차는 5쌍이다. 기존 집계 차이 15쌍은 제외했다. 새 쌍은 없고 두 판에 남은 후보의 면적과 중심선 판정도 동일하다. [건물끼리 중복된 후보](../dist/audit/pairs38.csv)는 20쌍 그대로다.

- [도로 검사](../tests/roads38.cjs)로 수정한 7곳의 주변 도형 694쌍을 면적 하한 없이 직접 검사했다. 모형에서 가장 작은 여유는 0.0144m로 실제 위치 오차보다 작을 수 있다. 접속 32곳 중 26곳은 1mm 이내, 5곳은 실제 선분이 만나는 지점이 최대 3.73m 이동했다. R2204의 끝점은 조정한 R2207 포장 안에 있다.
- [회전 검사](../tests/curves38.cjs)는 경로 4개에 있는 6대에 대해 길이 4.62m, 폭 1.96m, 양쪽 거울까지 2.22m인 시험 차체를 사용한다. V623은 2.57m, 나머지는 3.75m 이내의 곡선 보간을 사용했다. 진행 거리 5cm마다 차체와 거울을 총 2,344,321점 검사했다. 건물 접촉과 차도 이탈은 0점이었다. 거울 여유 최솟값 0.0127m는 모형에만 해당한다. 전체 차량 사이 접촉과 실제 차량의 통행 가능 여부는 별개다.

## 외벽 대장 전수 대조

[도로 양쪽 검색](https://mini-korea.nearbyclove128.chatgpt.site/audit/walls38) · [검수표](../dist/audit/walls38.csv) · [도로·방향별 누계](../dist/audit/front-sides38.csv)

[수치지도 대조](outlines38.py)에서 도엽 20개의 B001 계열 도형을 사용했다. 표시 보류 80개를 포함한 35,147개 건물 도형마다 겹치는 상대 도형 중 교집합과 합집합의 면적비가 가장 높은 하나를 택했다. 14,972개가 80% 이상이고 4,633개는 공통 면적이 없다. 건물 분할과 통합, 시점·투영 차이, 원자료 불일치가 있을 수 있다. 대조 도형은 원본 건물의 대체 자료로 사용하지 않았다.

25판 도로 대장 39,876면은 왼쪽 20,098면과 오른쪽 19,778면이다. 벽 길이의 10%, 50%, 90%에서 고른 세 점 중 대응 경계 1m 이내인 점이 3개인 벽은 24,695면, 2개는 2,888면, 1개는 3,056면, 0개는 4,306면이다. 겹친 상대 도형이 없는 4,931면은 별도 표시했다. [검색용 집계](walls38.py)에서 현재 탐색 원키와 사진 판 번호를 연결했다. 표시 보류 92면은 링크가 없다. 수치지도 일치로 외관 확인이나 철거 처리를 하지 않았다.
