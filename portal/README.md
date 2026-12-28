# 미니 코리아

[미니 코리아 열기](https://mini-korea.nearbyclove128.chatgpt.site/) · [변경 및 검토 기록](STUDIES.md)

첫 화면의 다섯 지역에서 총 여덟 개 지도로 이동할 수 있습니다. 도시 안에서 **건축 산책**을 누르면 주요 장소로 바로 이동합니다.

| 지역 | 지도와 주요 장소 | 도로와 건물 검토 |
| --- | --- | --- |
| [익산](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan) | [롯데마트](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#lotte-mart) · [유천습지](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#yucheon-water) · [수도산공원](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#sudo-park) | [검토 화면](https://mini-korea.nearbyclove128.chatgpt.site/roads#iksan) · [CSV](dist/audit/iksan.csv) |
| [속초](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho) | [영랑호](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho#yeongnang) · [범바위 벚꽃길](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho#beombawi) · [청초호](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho#cheongcho) · [속초항](https://mini-korea.nearbyclove128.chatgpt.site/maps/sokcho#sokcho-port) | [검토 화면](https://mini-korea.nearbyclove128.chatgpt.site/roads#sokcho) · [CSV](dist/audit/sokcho.csv) |
| 양양 | [양양](https://mini-korea.nearbyclove128.chatgpt.site/maps/yangyang) · [하조대](https://mini-korea.nearbyclove128.chatgpt.site/maps/hajodae) | |
| 고성 | [간성](https://mini-korea.nearbyclove128.chatgpt.site/maps/ganseong) · [거진](https://mini-korea.nearbyclove128.chatgpt.site/maps/geojin) | |
| 인제 | [인제](https://mini-korea.nearbyclove128.chatgpt.site/maps/inje) · [용대](https://mini-korea.nearbyclove128.chatgpt.site/maps/yongdae) | |

[26판 주행·터미널 검수 기록](audit/version26.md) · [2-4번 평화동 고가교 탑승](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=ec70c5ef#pyeonghwa-bridge) · [익산시외고속버스터미널](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=ec70c5ef#road-322-16)

## 공개본 빌드

KRmini 전체 저장소를 내려받고 루트에서 실행합니다. Linux에서 Node.js 24, Python 3, WebP 지원 Pillow, GEOS C 라이브러리, gzip을 사용합니다.

```sh
sh portal/build.sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory portal/dist
```

[로컬 첫 화면](http://127.0.0.1:8080/) · [도로 검토](http://127.0.0.1:8080/roads.html#iksan) · [속초 성능 표시](http://127.0.0.1:8080/maps/sokcho.html?bench=1#yeongnang)

- 강원 7개 지도는 저장소의 `sokcho/build.cjs`와 각 지역 자료에서 생성합니다. 공개 빌드에 브이월드 인증키를 넣지 않습니다.
- 익산은 `inputs/iksan95.html.gz`와 동봉된 바탕 지도, 시청 페이지, 아이콘을 사용합니다. 공개본에서 롯데마트 광고판의 개인 사진을 제외했습니다.
- `assemble.py`가 원본 지도에 공통 UI와 도시별 표현을 적용합니다. 빌드 과정에서 문법, 렌더링 버퍼, 화면 갱신, 검토 도면과 링크를 테스트합니다. 완성된 정적 사이트는 `dist/`입니다.
- `audit/regenerate.sh`는 건물과 노면의 평면 겹침 후보를 다시 계산합니다. 표시 보류 ID 및 좌표가 달라지면 해당 건물의 변경 내역을 확인한 후 목록을 갱신합니다. 지도에 `?footprints=1`을 붙이면 보류된 원래 건물도 표시됩니다.
- 검토 및 배포 시 여러 에이전트가 작업과 검증을 나눕니다. 검증한 수정 단위로 소스와 검토 CSV, 변경 기록, 접속 주소를 함께 갱신합니다.

## 출처

지도별 자료 출처는 각 지도 하단에 있습니다. 익산 행정동 경계는 [통계청 SGIS](https://sgis.kostat.go.kr) 공공누리 제1유형 자료를 가공한 [vuski/admdongkor](https://github.com/vuski/admdongkor)의 2026년 10월 1일 자료에서 14개 동을 추출했습니다. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [경계 및 가공 기록](audit/iksan-dongs.geojson) · [글꼴 이용 조건](dist/assets/OFL.txt)
