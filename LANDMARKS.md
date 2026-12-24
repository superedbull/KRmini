# 익산역과 시내 랜드마크

## 직접 둘러보기

[익산역](https://iksan-seasons.nearbyclove128.chatgpt.site/#station) · [승강장](https://iksan-seasons.nearbyclove128.chatgpt.site/#ktx) · [북측 진입선](https://iksan-seasons.nearbyclove128.chatgpt.site/#ktx-north) · [KTX 따라가기](https://iksan-seasons.nearbyclove128.chatgpt.site/#ktx-ride)

동네 둘러보기에서 KTX를 다시 선택하면 열차가 보이는 시점으로 돌아간다. 따라가기에서는 상행 열차와 함께 움직인다. 화면을 누르거나 확대하면 자유 시점으로 돌아간다. 출발·정차·가속·통과 간격은 관람용 연출이다.

| 장소 | 관측하거나 대조한 부분 | 추정 또는 추가 검토 |
| --- | --- | --- |
| [그린팰리스 209동](https://iksan-seasons.nearbyclove128.chatgpt.site/#green-209) | 남동측 회청색 기단, 흰색 난간, 석재 기둥 | 다른 동 도색, 실제 서체, 출입구, 지붕별 설비 |
| [익산경찰서](https://iksan-seasons.nearbyclove128.chatgpt.site/#police) | 모현동2가 289 본관, 정문, 민원실과 주차 열 | 후면, 옥상, 차량 수, 가려진 저층 |
| [이마트](https://iksan-seasons.nearbyclove128.chatgpt.site/#emart) | 유리 곡면, 적갈색 외벽, 수평 차양, 노란 사인 | 옥상 주차 구획, 후면 |
| [롯데시네마 익산모현](https://iksan-seasons.nearbyclove128.chatgpt.site/#lotte-cinema) | 선화로 77 센트럴시티, 지상 7층, 44m, 선화로와 배산로의 격자 띠, 둥근 모서리 | 외곽 치수, 설비와 입점 상호 변동 |
| [배산라움엘포레](https://iksan-seasons.nearbyclove128.chatgpt.site/#raum) | 동서로 140, 지상 13층, 필로티와 짙은 하단, 측면 창과 지붕 | 높이 41.7m, 후면, 지붕 투영 오차, 로고 |
| [동산DT](https://iksan-seasons.nearbyclove128.chatgpt.site/#starbucks-dongsan) · [모현](https://iksan-seasons.nearbyclove128.chatgpt.site/#starbucks-mohyeon) · [원광대](https://iksan-seasons.nearbyclove128.chatgpt.site/#starbucks-wonkwang) | 동산점 아치, 모현점 주소와 층수, 원광대점 상층 띠창 | 모현점 주차 통로, 점포 치수와 현재 간판. 무왕로 888은 2024년 5월 맥도날드, 2025년 12월 스타벅스 인허가 |
| [중앙체육공원](https://iksan-seasons.nearbyclove128.chatgpt.site/#central-park) · [시민공원](https://iksan-seasons.nearbyclove128.chatgpt.site/#citizen-park) | 항공으로 연못, 코트, 산책 트랙, 잔디장 배치 대조 | 수목, 가구, 코트 세부 규격, 보행 동선 |

외관은 사진을 눈으로 대조한 뒤 도형으로 그렸다. 사진 파일과 지도 타일은 저장소에 넣지 않는다. 촬영 시점과 관찰 메모는 [건물별 검증 도구](tools/review_landmarks.py)의 seen 목록에 있다. 자료 갱신 전에는 [영화관 건물](https://juso.zzxxccvv.com/a/전북/익산시/모현동1가/876), [오피스텔](https://kbland.kr/se/c/956515), [스타벅스 인허가](https://db114.kr/place/food/view/F32_4681000_4681000-104-2025-00136)를 주소 기준으로 다시 대조한다.

## 철도 생성

원본은 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)이다. 별도 파생 데이터베이스인 `web/data/rail.json`에도 ODbL 1.0을 적용한다. 기준 시각은 2026-12-24 10:42:21 UTC다. 공개 지도 좌표를 district.json의 원점과 경도·위도당 미터 값으로 변환했다. +x는 동쪽, +z는 남쪽이다.

아래 쿼리를 Overpass에서 내보내고 XML을 `build/rail.osm`에 둔다. 익산 전체 확장 데이터와 Shapely 2가 필요하다. 배포된 rail.json을 쓸 때는 추출을 건너뛴다.

```overpass
[out:xml][timeout:60];
(way[railway~"^(rail|platform)$"](35.912,126.927,35.98,126.971);
 way[public_transport=platform](35.936,126.94,35.944,126.95););
(._;>;);out body;
```

```sh
python tools/rail_iksan.py
```

선로 212개 구간과 승강장 5개를 사용한다. 주행 경로는 호남고속선과 연결 선로를 공통 노드 순서로 이은 두 경로다. OSM 도형이 분할되면 route1과 route2의 ID, 방향과 접속 노드를 다시 검토한다. 열차는 KTX-산천 스타일의 10량 편성으로 앞뒤 대차 위치를 보간한다. 둔덕 높이와 역사 상부 통로, 지붕 길이 및 선로 유효 폭은 근사값이다. 실제 배차·신호·전기 설비는 재현 범위에 포함하지 않았다.

## 로컬 검사와 도로별 작업 재개

[서부 지도 준비](WEST.md)를 마친 뒤 저장소 루트에서 실행한다.

```sh
cd web
node build.cjs
node check-render.cjs --audit --geometry --streets
node check-streets.cjs
node profile.cjs --pan
cd ..
python tools/check_west.py
python tools/check_estates.py
python tools/review_landmarks.py
```

- `build/road-review.csv`에는 477개 도로 그룹과 3,341개 연결 구간이 있다. 한 건물이 둘 이상의 도로에서 보일 수 있다.
- `build/building-review.csv`는 기준 35,474개와 추가 3개를 ID별로 한 번씩 기록한다. 옛 형상 11개는 원본을 유지하고 표시에서 제외했다. 표시되는 건물은 35,466개다. 동산DT는 기존 ID를 새 모형으로 교체했다.
- 개별 링크 `#building-29440`과 도로 링크, 로드뷰 링크, 관측과 추정 필드를 대조한다. 근접 도로 연결은 사진 검수 이력이 아니다. 골목, 단지 안길, 고가도로, 건물 뒷면은 자동으로 열린 위치와 방향을 특히 주의한다.
- 새로 조사한 경우 필지, 사진 촬영 월, 파노라마 번호, 방향, 보이는 부분과 가려진 부분을 seen에 추가한다. CSV는 다시 생성되므로 원본 기록은 코드에 남긴다. 같은 필지에 여러 동이 있으면 실제로 확인한 동만 추가한다.
- 주행 경로별 중심선 좌우 1.5m 안에 건물 평면이 들어오면 검사를 중지한다. 선로 전체의 교차·높이·회전 시 여유와 측선 간섭은 별도 검사가 필요하다. 지번만으로 건물을 이동하거나 축소하지 않는다.
- profile.cjs는 CPU 측 장면 준비 비용과 가시성 분류를 검사한다. 실제 GPU 성능은 사용 기기 브라우저에서 따로 측정한다.
