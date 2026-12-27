# 익산 20판 건물과 자연환경 점검 기준

[아파트 분류 외곽 965건](apartments.csv) · [도로 미결 목록](followup.md) · [지형 범위](README.md)

## 건물 목록의 기준

[입력 지도](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/inputs/iksan95.html.gz)의 기본·남부·서부·배산·수변·팔봉 및 추가 배열을 건물 ID 순서대로 합치고 입력 코드의 유형과 명칭 변경을 대조했다. `apartments`로 분류한 993개 외곽 중 중심이 [14개 행정동](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/iksan-dongs.geojson)에 드는 965개를 등재했다. 28개는 제외했다. 입력 시점의 외곽 단위이며 현재 단지 수·주동 수·세대 수와 구별한다. 경계에 걸친 건물과 한 도형에 두 동이 합쳐진 경우는 별도 확인해야 한다.

| 행정동 | 입력 외곽 | 관리 명칭 연결 | 개별 입면 지정 | 16판 기초 차이 1m 초과 |
|---|---:|---:|---:|---:|
| 중앙동 | 10 | 0 | 2 | 0 |
| 평화동 | 25 | 10 | 0 | 0 |
| 인화동 | 21 | 12 | 0 | 0 |
| 동산동 | 112 | 87 | 9 | 9 |
| 마동 | 89 | 74 | 24 | 3 |
| 남중동 | 39 | 16 | 0 | 0 |
| 모현동 | 170 | 147 | 15 | 0 |
| 송학동 | 55 | 32 | 5 | 0 |
| 신동 | 38 | 1 | 0 | 0 |
| 영등1동 | 90 | 66 | 4 | 0 |
| 팔봉동 | 37 | 13 | 0 | 0 |
| 삼성동 | 128 | 103 | 5 | 2 |
| 영등2동 | 34 | 34 | 0 | 0 |
| 어양동 | 117 | 107 | 6 | 1 |
| 전체 | 965 | 702 | 70 | 15 |

- `managedNames86`의 연결과 `walls88`에 개별 면을 지정한 ID 목록은 47개가 겹친다. 개별 지정은 일부 외벽에만 적용될 수 있다. 공란인 건물에도 다른 방식의 외벽이 있을 수 있다. 확인 전에는 `styleFor`, `displayLot90`, `apartmentEvidence`와 실제 표시 외벽을 차례로 대조한다.
- [16판 기초 검토표](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/review16.csv)에 포함된 14동의 17건만 과거 높이차와 조치를 연결했다. 15건이 1m를 넘었다. 이 값은 중심 지면과 외곽의 고도 차이다. 공중에 뜬 건물이나 침범 확정 건수로 세지 않는다. 현행판 재측정이 필요하다.
- 재확인 대상은 B11471 힐스테이트 익산 102동, B31208·31209 그린팰리스 204·205동의 건물 외곽과 B11459·36287·31215의 옹벽·저층부 단차다. B28556·29472는 이름이 빈 상태를 유지했다. B20017 상가, B29654 다세대주택, B34845 기숙사 등은 주동 목록 확정 전에 용도를 구별한다.
- 모현주공2단지 211~218동은 개별 입면 지정이 있다. 201~210동은 차례로 B25923·25924·25921·25914·25920·25919·25916·25915·25918·25917이다. 로고·색·동번호·옥상뿐 아니라 진입로·주차선·경비실·문주·놀이터·상가·조경의 사진 방향과 확인 시점을 따로 기록한다. 이 목록으로 단지 전체 완료를 판정하지 않았다.
- [20판 겹침 표](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/dist/audit/iksan.csv)에서 아파트와 관련된 이름을 가진 외곽 중 B31440·R2738 상가동은 중심선과 겹친다. B32046·32047 상가, B25716·25278 관리동, B18287 라인아파트 105동은 노면 가장자리와만 겹친다. 이 6개 모두 분류값이 `yes`여서 위 목록과 별도로 확인한다.

## 수변과 녹지

| 지점 | 현행 자료와 다음 확인 |
|---|---|
| [평화동 고잔1길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#gojan1) | [R1675·1674·1673](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/central20.md)의 논밭 경계와 농로 연결. 주택과 경작지를 나눠 확인 |
| [신동 만석동](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#manseok158) | [R2641·2694·2718](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/sindong18.md) 주변 농지 식생과 흙길 경계 |
| [모현동 동서로2길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#dongseo2) | [R2726·2725·2727](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/mohyeon18.md) 공터의 포장·초지 구분 |
| [동산동 유천습지](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#yucheon-water) | [기존 검증](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/tests/terrain13.cjs)의 습지 내부 6.77m와 수로의 경사 수면, 데크 단차를 보존. 유천교길 [보류 외곽](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/audit/iksan14-yucheon.json)과 교량 그림자 대조 |
| [동산동 수도산](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#sudo-ridge) | 능선과 [공원](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#sudo-park), [교량 접속부](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#dongcheon-bridge)의 지표·수목 접지, 제방 높이 |
| [모현동 배산](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#baesan-rise) | [수관 이격 검사](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/tests/baesan.cjs)의 산책로 2.35m·차도 0.8m·건물 0.95m 기준을 유지하고 계절별 수종과 개화 범위 대조 |
| [삼성동 부송도서관](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#busong-library) | B11485의 서쪽 숲과 남측 가로수, [정면](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#library-front) 근접 화면 |
| [신동 원광대 정문](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#won-gate) · [송학동 농진원](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#koat) | 진입부 수목과 차양·보행로의 실제 높이, [박물관](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=c3a531e2#wku-museum) 앞 관목 |

[현재 시점](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/detail/stage.py) 61개의 중심점은 11개 행정동에 있다. 인화동·영등1동·어양동의 별도 시점도 필요하다. 목록 밖 구간은 개별 점검이 남아 있다.

[수변 처리](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/detail/greenway.py)의 CPU 물결은 128m 후보 셀과 색상 조건을 사용한다. 예를 들어 `#437a7f`에서 빨강 값 67이 74 이상으로 바뀌면 조건을 벗어난다. [CPU](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/detail/cpu.py)와 [GPU](https://github.com/superedbull/KRmini/blob/92c9f6386ed2cb2f88c3816921d286a3ce0beadc/portal/detail/materials.py)에서 동일 수역의 밝은 물·그늘·육지 경계를 함께 비교한다. 하천 흐름과 정체 수면의 잔물결, 일몰의 윤슬·반사, 제방·교량 그림자, 봄 벚꽃과 겨울 눈을 원근·회전 조건에서 점검한다. 이번 검토에서는 재질 변경이나 실기기 성능 측정을 수행하지 않았다.
