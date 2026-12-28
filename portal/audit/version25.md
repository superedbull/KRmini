# 미니 코리아 25판 검수 기록

2026년 12월 28일 | 익산 · 속초 | 지도 경계 유지

## 확인 경로

| 위치 | 화면 | 내용 |
|---|---|---|
| 익산 | [109번](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c093dce1#bus-109) · [노선 검색](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c093dce1#buses) | 노선과 정류장 검색, 구간별 탑승, 다음 정류장 |
| 익산 | [익산역](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c093dce1#station-level) | 5개 섬식 승강장 및 1~10번 선로 |
| 익산 | [무왕로](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c093dce1#muwang-front) · [포레나 익산부송 상가](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c093dce1#arcade) | 사진과 대조한 외관 |
| 속초 | [7번](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#bus-7) · [노선 검색](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#buses) | 평일 기준 시내·마을버스 |
| 속초 | [동해대로](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#donghae-front) · [설악현대아파트 상가](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#arcade) | 사진과 대조한 외관 |
| 속초 | [청대산 경사](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#sokcho-slope) · [축구장](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho?build=91c475f1#sokcho-field) | 기본 지형 2배와 평탄화 |

## 교통과 카메라

이전 익산역은 4·5번 선로에서만 KTX를 반복했다. [운행 배정과 승강장 간격](train25.md)을 재검토했다. 새 일반열차와 KTX 편성은 지도상 정해진 시간에 운행한다.

[익산](transit25/iksan/AUDIT.md)은 시내버스 시간표 213개 중 지도 안 158개 번호에 346개 구간을 구성했다. 그중 118개 번호는 권역 안 모든 정류장 순번을 포함한다. [속초](transit25/sokcho/AUDIT.md)는 시내·마을 23개 번호에서 101개 중복 제거 구간을 구성했다. 공개 경유 순서와 모델 도로를 연결했다. 5분은 시뮬레이션 시간 기준이다. 실시간 차량이나 방학·주말 운휴는 반영하지 않는다. 정류장에 8초 정차하고 끊긴 구간은 탑승을 종료한다.

[차량 모델](vehicles25.md) · [속초 운행 변형](sokride25.md) · [경로 변환 재현](transit25/README.md)

주행 차량 위로 포인터를 가져가면 차량 위에 고리와 따라가기 표시가 뜬다. 클릭 또는 터치로 추적하고 드래그로 주변을 본다. 휠과 두 손가락 확대를 지원한다. 지도 시점은 기존 약 20.6도에서 최저 약 3.7도까지 낮출 수 있고 시내버스 옆 버튼으로 약 6도와 보통 시점을 전환한다.

## 지형과 건물

익산은 [24판](iksan24.md)의 지형 2배, 학교·철도 평탄화와 공원 수정을 유지했다. [속초](terrainS25.md)는 물과 교량을 보호하면서 기존 표고를 2배로 표시하고 학교 18곳의 추정 교정 영역과 별도 축구장 한 곳을 평탄화했다. 실제 표고는 1배로 조회한다. 현장 측량값은 이번에 추가되지 않았다.

[도로 양면 조사](frontages25.md)는 두 도시 합계 63,527개 전면을 분류했다. 일반 건물의 창틀과 상인방, 블라인드, 상가의 유리문과 손잡이, 쇼윈도, 기둥을 가까이서 세분화했다. 실제 점포의 배치는 기존 등록 자료를 유지했다. [상점](shop-photos25.md)과 [아파트 상가](shop-evidence25.md) 총 8개 건물의 사진을 대조했고 그중 6개를 개별 수정했다. 양쪽 전수 실사 완료율은 과거 대장과 사진의 촬영 범위가 달라 산정하지 않았다.

## 확인과 잔여 작업

- 24판의 검수 완료 시점에서 두 지도 JS와 HTML만 증분 변환했다. 원본 입력 전체를 다시 조립하는 작업은 생략했다. build.sh의 개별 검사 130개를 실행했고, 변경 지점은 최종 빌드에서 다시 검사했다. 도로 및 현장 대장 재산출과 소스 검사도 통과했다. 시각 확인은 브라우저에서 익산 109번, 속초 7번, 2배 기본값과 저각 버튼을 대상으로 했다.
- [11m 간격 간섭 검사](lane25.md)에서 버스 중심과 건물 외곽 겹침이 [익산](../dist/audit/iksan-clearance25.csv) 13개 도로 ID에 212개 표본, [속초](../dist/audit/sokcho-clearance25.csv) 4개 ID에 9개 표본 남았다. 도로 2595·2882·2756과 속초 285·2368을 우선 대조한다. 다른 경로가 같은 위치를 지나는 경우 중복 집계된다.
- 도로 양쪽을 한 건물씩 사진으로 확인하는 작업은 진행 중이다. 미연결 정류장과 부지 경계 추정 구역은 대조가 더 필요하다. 범위 밖으로 연결하지 않는다.
