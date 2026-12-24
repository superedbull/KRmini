# 무왕로·하나로 교차로 공간 검증

[교차로 전경](https://iksan-seasons.nearbyclove128.chatgpt.site/#pilot) · [무왕로 서쪽](https://iksan-seasons.nearbyclove128.chatgpt.site/#pilot-west) · [하나로 남쪽](https://iksan-seasons.nearbyclove128.chatgpt.site/#pilot-south) · [성능 표시](https://iksan-seasons.nearbyclove128.chatgpt.site/?fps=1#pilot)

2026-12-24 공개 14판 기준. 12판과 당시 GitHub의 차이는 웹 소스 14개 수정, 2개 추가였다. 기존 데이터 파일 9개는 같았다. 시범판은 기존 12판 위에 적용했다. 이전 개발 중이던 남부 확장본은 포함하지 않았다.

## 브이월드 안전하게 연결하기

Windows에서 처음 사용한다면 Python 3.11 이상과 Tk가 설치된 PC에서 저장소 맨 위의 **VWorld.cmd** 파일을 더블클릭한다. **브이월드 연결 2** 창 위쪽 빈칸에는 인증키를 붙여넣고 아래쪽 서비스 URL에는 발급할 때 등록한 주소를 쓴다. 미니 익산 주소는 이 프로젝트의 기본값이다. 등록 주소를 자동으로 알아내지는 않는다. **조회 시작**을 한 번 누른 뒤 결과를 확인한다. 키나 인증키관리 화면 사진을 공유하지 않는다. 키가 남을 수 있는 개인 클립보드와 기록은 직접 관리한다.

지도는 키 없이 실행된다. 아래 검사는 지도 제작자 PC에서만 수행한다. [브이월드](https://www.vworld.kr/)에서 서비스 사용 범위와 인증키의 등록 도메인을 먼저 확인한다. 저장소 루트에서 Python 3.11 이상과 PowerShell을 사용한다. 키 확인 자체에는 외부 Python 패키지가 필요 없다.

~~~powershell
.\tools\probe-vworld.ps1 -Layer all -SaveSummary
~~~

입력창에만 키를 넣는다. 채팅, 명령 인수, .env 파일, HTML, 저장소, 화면 캡처 또는 이슈에 키를 쓰지 않는다. 실행 정책으로 스크립트가 차단된 경우 정책을 완화하지 말고 같은 PowerShell 세션에서 아래 명령을 실행한다.

~~~powershell
$secret = Read-Host 'VWORLD_API_KEY' -AsSecureString
try {
    $env:VWORLD_API_KEY = [Net.NetworkCredential]::new('', $secret).Password
    python -X utf8 tools/vworld_probe.py --layer all --save-summary
} finally {
    Remove-Item -LiteralPath Env:VWORLD_API_KEY -ErrorAction SilentlyContinue
    $secret.Dispose()
    Remove-Variable secret
}
~~~

위 대체 절차는 키가 없는 새 터미널에서 사용한다. 기본 스크립트는 이미 주입된 키가 있으면 그대로 사용하고, 직접 새로 입력받은 값만 종료 시 제거한다. 프로세스 환경변수는 실행 중에는 자식 프로세스에 전달된다. 키가 필요한 작업만 신뢰할 수 있는 별도 터미널에서 실행한다. 명령줄에서는 발급 시 등록한 주소가 기본값과 다르면 VWORLD_DOMAIN으로 지정한다. 별도로 실행한 터미널의 임시 키가 기존 앱에 전달되지는 않는다.

요청은 api.vworld.kr의 HTTPS 데이터 API에만 전송한다. 등록 주소는 [도로중심선 API 명세](https://www.vworld.kr/dev/v4dv_2ddataguide2_s002.do?svcIde=n3a0020000)의 domain 항목으로만 보낸다. 리디렉션과 디버그 출력은 끄고 응답 원문, 인증키와 등록 주소, 요청 URL은 파일로 남기지 않는다. -SaveSummary를 넣으면 build/vworld-시간.json에 범위와 상태, 개수 및 제한된 숫자 통계가 남는다. 오류 정보는 정해진 코드와 항목명만 기록한다. 기본 조회는 도로 1회, all은 최대 7회다. 데이터셋 이름에 국한된 오류만 건너뛴다. 인증 거절과 한도 초과 시 재시도하지 않는다. page 1 최대 1,000건이다. truncated가 참이면 전체 분포로 해석할 수 없다.

| 결과 | 해석 |
| --- | --- |
| missing_key | 현재 프로세스에 키가 없어 요청하지 않음 |
| INCORRECT_KEY | 발급 시 입력한 서비스 URL과 인증 정보 일치 여부 점검 |
| INVALID_KEY, UNAVAILABLE_KEY | 키 등록 여부, 복사한 내용과 사용 가능 상태 확인 |
| OVER_REQUEST_LIMIT | 일일 한도 초과. 추가 조회 중단 |
| PARAM_REQUIRED, INVALID_TYPE, INVALID_RANGE | 요청 항목의 누락, 형식 또는 범위 점검 |
| service_rejected, http_failure | 알려진 코드가 없으면 원인을 특정할 수 없음 |
| timeout, connection_failed, tls_failure | 응답 대기 시간, 네트워크 또는 보안 연결 확인 필요 |
| request_or_schema_error | 요청 또는 응답 형식 확인 필요 |
| no_features_in_box | 이번 작은 검색창에서 결과 없음. 익산 전체의 미구축 판정에 쓸 수 없음 |
| ok | 표본 응답을 읽었음. 차로·도로 폭의 의미, 날짜와 범위는 별도 검증 필요 |

## 자료별 적용 범위

| 자료 | 확인한 내용과 한계 |
| --- | --- |
| [VWorld 데이터 API](https://www.vworld.kr/dev/v4dv_2ddataguide2_s002.do?svcIde=n3a0020000) | 문서에서 확인한 도로 LT_L_N3A0020000의 갱신 표시는 2024-05-28이다. rdln, rvwd, onsd, rdnm은 차로 수, 도로 폭, 일방통행, 도로명이다. EPSG:4326 요청 좌표는 경도, 위도 순이다. 260m 정사각형을 질의하도록 구성했으며 실서비스 응답은 미확인이다. |
| 주소·경계 | 건물 LT_C_SPBD, 도로구간 LT_L_SPRD, 읍면동 LT_C_ADEMD_INFO, 연속지적 LP_PA_CBND_BUBUN, 하천 LT_C_WKMSTRM, 도시자연공원구역 LT_C_UQ162를 조회 후보로 등록했다. 공원구역은 보행로 지도가 아니며 지적 경계도 차도 경계와 다르다. |
| VWorld 3D·영상·지형 | 익산 모델의 상세 수준, 해상도, 높이·용도 누락률, 취득 시점과 재배포 범위를 확인하지 못했다. 2D 응답으로 추정하지 않는다. 영상 타일과 건물 모델은 이 판에 넣지 않았다. |
| [정밀도로지도](https://www.data.go.kr/data/15059912/fileData.do) | [국토정보플랫폼](https://map.ngii.go.kr/ms/pblictn/preciseRoadMap.do)의 익산시_자율주행자동차시범운행지구 목록을 확인했다. 로그인 이후 파일, 차선·신호 레이어와 교차로 포함 여부는 미확인이다. 공공데이터포털의 출처표시 조건과 받는 판본의 제공 조건을 함께 확인한다. |
| 수치지형도·정사영상 | 해당 도엽 원본 미확보. 축척·촬영일·좌표계·지상 해상도와 배포 조건이 확인될 때까지 보류한다. |
| [국토교통부 GIS건물통합정보](https://www.data.go.kr/data/15083092/fileData.do) | 전북 SHP 2026-12-09, EPSG:5186, CP949. 원본 분할본과 대조했다. 동일 계통 자료여서 독립된 측량 검증은 아니다. 건축물대장 전수 재조회는 하지 않았다. |
| OSM·Overture·상가정보 | OSM의 기존 중심선과 횡단보도 점, 2026-12-16 Overture 보충 건물, 2026-09-30 상가정보를 사용한다. OSM 개별 편집일과 점포별 현 영업 유무는 미확인이다. 출처와 데이터별 표시 조건은 [README](README.md) 참고. |
| 카카오맵 | 2024-05 로드뷰에서 교차로와 각 접근로의 노면·간판을 육안 대조했다. 스카이뷰의 정확한 촬영일과 위치 오차는 미확인이다. 원본 영상·캡처·타일은 추가 저장하거나 배포하지 않는다. |
| 기존 지형 | Copernicus GLO-30 표면고도와 Sentinel-2B 2026-05-31 10m 자료는 지형과 색 표현용이다. 차선 폭, 연석과 주차면을 측정하지 않는다. |

## 재현과 점검

Node.js와 전북 자료가 있는 저장소 루트에서 다음을 실행한다. 보고서는 기존 경로를 덮어쓰지 않는다. 재실행 시 새 파일명을 사용한다.

~~~sh
python -m pip install -r tools/requirements.txt
python -X utf8 tools/test_vworld.py
python -X utf8 tools/test_roads.py
python -X utf8 tools/audit_iksan.py --report build/iksan-check.json
python -X utf8 tools/corridor.py --road 무왕로 --report build/muwang.json
cd web
node build.cjs
node check-render.cjs
node check-streets.cjs
node profile.cjs
~~~

다음은 별도로 이용 권한이 있는 정밀도로지도 압축 파일을 푼 경우에만 실행한다. 작업 위치는 저장소 루트다.

~~~sh
python -X utf8 tools/inspect_roads.py raw/ngii --radius 90
~~~

SHP와 같은 이름의 DBF, SHX, PRJ가 필요하다. 좌표계가 불명확하면 보류한다. EPSG:5186에서 반경 90m에 교차하는 원본 객체 수, 선 길이와 코드 분포를 산출한다. EPSG:4326, 5186, 5179 시험용 자료에서 지름 180m 절단 결과를 검증했다. 교차 판정은 현장의 길이 정확도를 보증하지 않는다.

### 12판 대비 14판 결과

- 장면의 보정 전 지상 윤곽 11,658개를 범위 내 GIS 11,705건과 대조했다. 교집합 면적을 합집합 면적으로 나눈 값이 0.8 이상인 도형은 11,303개다. 나머지 355개는 재확인 대상이다. 일대일 대응을 강제하지 않았다.
- 높이를 대조할 수 있는 3,082동 중 35동은 차이가 1m보다 크고 층수 대조 7,434동 중 2동은 서로 다르다. 건물별 사유가 중복될 수 있다.
- 교차로 중심에서 65m 이내의 10동은 모두 0.9985 이상이다. 어양동 655-1 엘드타운의 과거 보정을 해제했다. 기존 위치 또는 크기 변경 검출 수는 1,451동에서 1,450동으로 줄었다. 나머지는 시범 범위 밖에 남아 있다. 위치 변경 1cm 초과 또는 면적비 변화 0.1% 초과를 검출한다.
- 시범 도로 도색 면, 기존 도로 폭으로 만든 면과 저층 외벽 정점 178,340개 및 지상 윤곽을 검사했다. 화면 모델 내부의 겹침 검사이며 현장 정밀도와는 별개다. 건물 간 신규 침범도 검사한다.
- [pilot.js](web/pilot.js)의 네 방향 노면·우회전부·교통섬·간판은 영상의 배치를 참고했다. 차로 너비, 시설물 치수·색·서체와 신호 주기는 추정이다. 같은 장소의 도로 원자료가 확보되면 방향별 차로와 교차로 폭을 구분해 다시 대조한다.
- 도로 두께는 [검토 파일](web/data/verified-widths.json)에 승인된 링크만 먼저 적용한다. 이번 판의 승인 수는 0이다. 기존 도로별 폭, 차로당 3.3m 또는 도로 등급 추정값은 근거가 없을 때 남겨 둔다. 공인 폭이 링크 일부에만 해당하면 먼저 구간을 분리하고 차로 표시와 차량 경로도 같이 점검한다.
- 승인 레코드에는 corridor 출력의 id와 key, 전체 차도 폭 width(미터), 출처 source, 기준일 date와 approved 값 true가 필요하다. 원본을 임의 이동·축소하지 않는다. 데이터가 바뀌면 방향과 양 끝점, 중간 굴곡, 좌표계와 자료 기준일을 다시 확인한다.
- 240개 각도 모의 검사에서 전체 정적 삼각형 수는 1,418,962개에서 1,431,552개, 화면에 선택된 중앙값은 33,494개에서 39,044개가 됐다. 이 검사는 GPU 시간을 재지 않는다. 14판 공개 페이지에서 1280×720 WebGL2 자동 회전 표시는 60fps, 프레임 간격 95백분위 16.8ms였다. 다른 기기의 성능은 달라질 수 있다.

## 전 구간과 다음 지역

무왕로의 현 지도 내 가장 긴 연결 구간 5,272.16m를 35m 간격으로 나눴다. 151구간에 대해 양쪽 38m 이내 후보 건물 352동을 중복 제거해 집계했다. 별도 링크 8번은 연결성 검토가 필요하다. 양쪽 구분은 서쪽에서 출발하는 경로 기준이다. [카카오맵 링크](https://apis.map.kakao.com/web/guide/)를 열어 최근 촬영일과 반대편 방향을 직접 대조한다. 지도 밖 구간이나 옆길에 대한 완료 표시는 하지 않는다. 보고서를 생성해도 모든 구간 상태는 pending으로 시작한다.

~~~sh
python -X utf8 tools/prepare_region.py 영등동 --city 52140 --out build/yeongdeung
python -X utf8 tools/prepare_region.py 영등1동 --city 52140 --admin raw/admin.geojson --field name --out build/yeongdeung1
~~~

첫 명령은 전북 법정동 색인을 사용한다. 영등동 2,935건 중 높이 기록은 935건, 층수만 있는 건물은 1,218건, 둘 다 없는 건물은 782건이다. 두 번째 명령은 이름이 일치하는 행정동 경계가 들어 있는 별도의 RFC 7946 GeoJSON이 필요하다. 행정동 선택은 시험용 경계로만 검사했다. 경계와 교차하는 건물은 자르지 않고 원형을 유지한다. 원본의 재사용 권한은 입력자가 확인해야 한다.

도구는 건물 GeoJSON과 작업 목록 job.json을 만든다. 법정동코드 필터는 경계 폴리곤을 생성하지 않는다. 다른 시도는 원본 색인과 좌표계 어댑터가 필요하다. 추후 도로 수집과 폭 검증, 간판·주차면·녹지 매칭, 높이 보완, 3D 생성, 충돌 검사와 배포 조건 확인을 순서대로 연결한다. 미완료 작업은 자동으로 공개 지도에 반영하지 않는다.
