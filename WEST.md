# 미니 익산 서부와 도로별 건물 보기

[배산제일풍경채](https://iksan-seasons.nearbyclove128.chatgpt.site/#mohyeon) · [송학 라송](https://iksan-seasons.nearbyclove128.chatgpt.site/#songhak) · [익산더샵](https://iksan-seasons.nearbyclove128.chatgpt.site/#the-sharp) · [신동 원광대](https://iksan-seasons.nearbyclove128.chatgpt.site/#sindong-campus) · [배산로3길](https://iksan-seasons.nearbyclove128.chatgpt.site/#baesan-road)

‘동네 둘러보기’에서 도로명 일부를 입력하고 ‘길 따라 건물 둘러보기’ 목록을 선택합니다. 양쪽 버튼으로 왼쪽 또는 오른쪽만 볼 수 있습니다. 화살표는 다음 위치로 이동합니다. 양쪽을 표시할 때 건물이 없는 구간은 도로 전경으로 보입니다. 상호는 간판에 표시합니다.

## 자료와 검수 범위

2026년 12월 24일 배포한 25판의 장면을 기준으로 합니다. 지도 경계는 법정동 경계와 다릅니다. 건물은 사용 가능한 개별 형상 수로 집계합니다.

| 대상 | 확인한 내용 | 남은 확인 |
|---|---|---|
| 모현동1가·2가 | 2,442개와 669개 형상 | 필지 내 부속 건물과 최근 변경 |
| 송학동 | 1,776개 형상 | 기존 농지와 재개발 경계 |
| 신동 | 2,979개 형상 | 원광대 건물별 출입구·외장 |
| 전체 도로 | 이름 419개와 동네별 이면도로·산책로 58개 묶음, 3,341개 선형 | 위치가 먼 5,185개 연결과 복잡한 분기 순서 |
| 전체 건물 | 화면에 표시하는 35,474개 모두 탐색 목록에 포함 | 개별 사진 대조율과는 별도 집계 |
| 서부 확장 | 이전 판보다 4,324개 순증, 상가 연결 373건 | 도로 폭 후보와 주차 구획, 실제 점포 위치 |
| 추가 공동주택 | GIS 39개와 별도 복원 30개 주동 | 도장·상표·세부 치수와 동별 지붕 설비 |

전북 GIS건물통합정보 익산시 동·읍면 지역 2026-12-09 자료의 EPSG:5186 좌표를 WGS84로 변환합니다. 기존 지도 원점과 미터 환산식을 유지합니다. 소상공인시장진흥공단 상가정보 2026-09-30 자료는 같은 지번의 외벽을 우선합니다. 사진 시점에 따라 간판이 다를 수 있습니다. Copernicus GLO-30 DSM은 지표면과 건물 높이가 섞인 자료입니다. 기존 격자 서쪽에 같은 간격으로 이어 붙입니다. 원본·라이선스 표기는 [프로젝트 안내](README.md)와 [남부 확장 문서](SOUTH.md)를 따릅니다.

[OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 ODbL 도로·녹지 자료는 2026-12-24 09:42 UTC 기준입니다. 서부 추출분에서 직접 기록된 폭은 0건입니다. 선형 672개에 단지 내부 경로 4개를 보완했습니다. 도로 장부의 실측과 육안 추정은 분리합니다. 서부 도로 점검에서 683개 건물이 추정 폭과 접촉했고 그중 319개는 중심선과 교차했습니다. 관통 여부는 평면 기준 후보이며 교량·시점 차이·부속동 등 현장 확인이 필요합니다. 건물 이동과 축소를 적용하지 않았습니다.

이전 판에서 이어진 서부 동 지역 외에 장신리·송학리 등 인접 읍면의 경계부도 포함했습니다. 24판에 비해 기존 개발지의 오래된 건물을 제외하고 624개 형상이 추가되었습니다. 23판에서 순증한 4,324개 중 높이 원자료를 사용한 형상은 839개이고 3,485개는 층수·용도 등을 사용한 추정입니다. 24판 자료를 이미 받았다면 기존 west.json은 따로 보관한 뒤 25판 가져오기 도구를 실행합니다.

## 개별 현장 기록

- [배산로 93](https://juso.zzxxccvv.com/a/전북/익산시/배산로/93)의 배산제일풍경채 12동과 [학곤로 154-26](https://juso.zzxxccvv.com/a/전북/익산시/학곤로/154-26)의 라송 10동은 동별 최고층을 반영했습니다. [익산더샵](https://www.poscoenc.com/ko/business_areas/project.aspx?brpt=312)의 8동은 일반지도 층수 표기와 시공사 단지 개요를 참고했습니다.
- 3개 단지의 평면과 계단실은 카카오맵 지도와 스카이뷰를 대조한 근사 모델입니다. 높이 환산, 날개별 단차, 색상, 마크, 태양광 패널 크기는 추정입니다. 기존 저층 형상 47개는 두 신축 단지의 경계 안에 있어 원본을 보존하고 렌더링에서 제외했습니다. 위치와 번호는 tools/west_sites.py에서 검토합니다.
- 배산휴먼시아 5단지와 송학 지안리즈는 항공뷰에서 보이는 옥상 계열을 반영했습니다. 배산로3길 42는 2024년 5월 로드뷰의 흰 기둥, 청색 유리, 수평 루버, 적색 어닝과 간판을 참고했습니다. 지도 사진과 API 응답은 배포 파일에 포함하지 않습니다.
- 각 건물에는 72m 격자에서 인접 도로를 찾고 도로까지의 거리, 점포 주소, 외벽의 방향과 길이를 비교해 시점을 부여합니다. 좌우는 도로의 주된 축을 따라 동쪽 또는 북쪽으로 진행하는 기준입니다. 굽은 길과 갈림길에서 순서가 바뀔 수 있습니다. 이름 없는 길은 주변 동네별로 묶습니다. 도로 가장자리에서 30m 이상 떨어진 연결은 재검토 대상으로 기록합니다. 창틀·창턱·난간·입구는 가까운 화면에만 생성합니다. 일반 건물의 외관은 추정입니다.

## 실행 및 검사

Node.js와 Python이 필요합니다. 공간 검사는 Shapely 2.1 이상을 사용합니다. 저장소 루트에서 아래 명령을 실행합니다. 두 자료를 가져오지 않으면 기존 기본 지도만 실행됩니다. 가져오기 도구는 배포 페이지에서 고정된 해시의 지리 데이터만 읽고 별도 사진을 저장하지 않습니다.

```sh
python tools/import_south.py
python tools/import_west.py
cd web
node build.cjs
node check-render.cjs --audit --geometry --streets
node check-streets.cjs
node profile.cjs --pan
cd ..
python tools/check_west.py
python tools/check_estates.py
```

검사 결과인 build/road-review.csv는 도로명, 화면 링크 조각, 건물 번호, 좌우, 연결 근거, 외벽과 중심선 사이 거리, 필수 재확인 여부, 외벽 인덱스를 담습니다. 상가관찰표 열은 기존 여섯 지점의 색상 관찰표와 일치하는 경우만 표시합니다. 다른 개별 모델과 단지 사진 기록은 별도로 관리합니다. 외벽 사진을 대조할 때에는 동·지번·방향·촬영월·확인한 특징을 함께 기록합니다. 건물 번호 -1은 도로 전경입니다. 웹 주소 뒤에 화면 링크 조각을 붙이면 해당 시점으로 이동합니다.

## 원본으로 재생성

[23판](https://github.com/superedbull/KRmini/tree/a28397cee43419f42ebb709f7bd003079d8785a7)에서 남부 데이터를 가져와 web에서 node build.cjs와 node check-render.cjs --geometry를 실행합니다. web/yard-check.json을 새 작업 폴더의 build/after23.json으로 복사합니다. 원본을 새로 가공할 때에는 NumPy, Rasterio, Shapely와 기존 지역 추출 도구의 의존성을 설치합니다.

Overpass에서 아래 범위의 XML을 build/iksan-west.osm으로 저장합니다. 최신 지도는 선형과 순서가 달라질 수 있으므로 새로운 추출본에는 tools/west_sites.py의 도로 번호와 기준점을 다시 검증해야 합니다.

```
[out:xml][timeout:90];
(way[highway](35.911,126.919,35.977,126.961);
 way[leisure~"park|pitch|playground"](35.911,126.919,35.977,126.961);
 way[natural~"water|wood"](35.911,126.919,35.977,126.961);
 way[landuse~"grass|forest"](35.911,126.919,35.977,126.961););
(._;>;);out body;
```

```sh
python tools/prepare_south.py --west-base build/after23.json --dem raw/dem --shops raw/stores.zip --osm build/iksan-west.osm --out build/west-review
python tools/scene_south.py --west-base build/after23.json --src build/west-review --osm build/iksan-west.osm
```

raw/dem에는 N35 E126과 E127 GLO-30 타일을 둡니다. 자료를 변경할 때에는 신규 도로 번호, 구 도면 잔존 여부, 단지 중복을 검증하고 독립적인 사진 대조를 거쳐야 합니다. 위 검사로 개별 도로의 실제 폭이나 외벽 일치도가 보장되지는 않습니다.
