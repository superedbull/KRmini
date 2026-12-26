# 동네를 추가하는 방법

작은 구역 하나로 시작하는 편이 좋습니다. 예를 들어 같은 교차로를 중심으로 건물 한 블록, 도로 양쪽 차선, 아파트 주출입구를 함께 확인하면 위치가 어긋난 원인을 찾기 쉽습니다.

## 1. 전북 건물을 꺼내기

일반 Git 복제로 받은 저장소 최상위에서 실행합니다. 웹 전용으로 복제했다면 `git sparse-checkout add tools jeonbuk`을 먼저 실행합니다. Python 3.11 이상을 사용합니다. 운영체제에 따라 `python`을 `python3`으로 바꿉니다.

```sh
python tools/verify_jeonbuk.py 52140
python tools/region.py 52140 --list
python tools/region.py 52140 --name 영등동 어양동 부송동 --list
```

조회와 검증은 Python 표준 라이브러리만 사용합니다. 검증은 ZIP의 SHA-256과 CRC, 투영과 인코딩, SHP 레코드·SHX 위치·DBF 행 수를 확인합니다. 코드 없이 `python tools/verify_jeonbuk.py`를 실행하면 전북 전체를 검사합니다.

다음은 독립적인 추출 예시입니다. [법정동·리 목록](jeonbuk/regions.csv)에서 10자리 코드를 찾아 쓰면 이름이 같은 지역을 구분할 수 있습니다. 예를 들어 군산 수송동은 군산 동 지역 ZIP과 [index.json](jeonbuk/index.json)만 있으면 됩니다. 5자리 시군구 코드에 `--name`을 쓰는 경우 그 시군구의 모든 ZIP을 읽습니다.

```sh
python -m pip install -r tools/requirements.txt
python tools/region.py 5213014100 --out build/susong.geojson
python tools/region.py 5221010100 --out build/yochon.geojson
python tools/region.py 5271033024 --out build/galsan.geojson
python tools/region.py 52140 --name 영등동 어양동 부송동 --out build/iksan.geojson
```

- `A3`은 법정동코드입니다. 5자리 시군구, 8자리 읍면동 접두어, 10자리 전체 코드를 받습니다. `--name`은 `A4` 주소의 띄어쓰기 단위로 비교하고 여러 이름 중 하나라도 맞으면 선택합니다. 행정동 경계와 법정동 경계는 다를 수 있습니다.
- 출력은 WGS84 경도·위도 순서의 GeoJSON입니다. 여러 부분과 안쪽 구멍을 보존합니다. 도형을 만들 수 없는 레코드는 `geometry: null`로 남기고 건수를 출력합니다.
- 원본 묶음과 행 번호로 `id`를 만듭니다. 자료가 갱신되면 행 번호는 바뀔 수 있습니다. `code`, `region`, `usage`, `height_m`, `floors`, `name`, `block`은 각각 A3, A4, A9, A16, A26, A24, A25입니다. 높이와 지상층수가 비어 있거나 0 이하이면 null입니다.
- `--out`은 새 파일에만 씁니다. 익산 세 동을 추출하면 이 판본에서 5,472건이 나옵니다. 기존 3D 장면은 주변 구역, 수작업 모델과 보충 도형도 포함합니다.

## 2. 새 지역을 모델링하기

1. QGIS에서 출력 도형을 열고 기준 범위와 중심 경위도를 정합니다. 기존 익산 자료는 유지하고 별도 디렉터리에 작업합니다. 높이·층수의 출처, 결측치와 변경한 도형을 기록합니다.
2. [초기 변환 코드](history/work/buildings52/integrate.py)를 참고해 경위도를 미터 단위로 변환합니다. 익산의 `D`는 [district.json](web/data/district.json)입니다. `x = (경도 − D.lon) × D.dx`, `z = (D.lat − 위도) × D.dy`이며 동쪽과 남쪽이 양수입니다. 지역별 중심과 도당 미터 값을 새로 계산합니다.
3. 외곽과 구멍을 삼각분할합니다. 한 건물의 `D.buildings` 항목은 아래 표를 따릅니다. 출처와 관측값을 유지하고 추정한 높이·동 번호를 확정값으로 기록하지 않습니다.
4. 같은 기준으로 도로 중심선과 차로 수, 단지 내부 통로, 횡단보도, 주차장, 상가·수목을 맞춥니다. 건물과 도로가 겹치면 좌표계와 폭을 먼저 확인합니다. 익산에서는 자동차 도로 중심선을 고정하고 건물 쪽 보정값을 [setbacks.json](web/data/setbacks.json)에 둡니다.
5. [survey.js](web/survey.js), [model.js](web/model.js), [madong.js](web/madong.js), [medical.js](web/medical.js), [districtNav.js](web/districtNav.js)와 [controls.js](web/controls.js)의 익산 전용 번호, 위치와 첫 시점을 교체합니다. 익산의 건물 인덱스를 다른 지역에 그대로 사용하면 엉뚱한 건물에 로고나 랜드마크가 붙습니다.

| 배열 위치 | 내용 |
| --- | --- |
| 0–3 | 건물 유형, 이름, 기준 x, 기준 z |
| 4–7 | 높이(m), 지상층수, 높이 출처 코드, 상가 층수 관측값 |
| 8–9 | 꼭짓점 `[x0,z0,x1,z1,…]`, 삼각형 인덱스 |
| 10–13 | 길이, 폭, 방향(라디안), 외곽 꼭짓점 수 |
| 14–16 | 지번, 용도, 날짜 |
| 17 | 선택 항목. 날개별 시작층·끝층·꼭짓점·삼각형 인덱스 |

[건물·외벽](web/architecture.js) · [아파트 도색과 로고](web/residences.js) · [가로 간판](web/frontage.js) · [도로](web/street.js) · [노면](web/pavement.js) · [교차로](web/junctions.js) · [움직임](web/life.js) · [화면 범위와 성능](web/frame.js)

## 3. 변경 확인하기

현재 익산 지도를 확인할 때는 아래 명령을 `web`에서 실행합니다. Node.js 24와 Python 3.13에서 빌드와 검사를 확인했습니다. 도로 검사는 Windows에서 `python`, 그 외 환경에서 `python3`을 실행합니다.

```sh
cd web
node build.cjs
node check-render.cjs
node check-streets.cjs
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

- [로컬 지도](http://127.0.0.1:8080/)에서 지명 켜기·끄기, 확대, 회전, 야경을 확인합니다. F 키를 누르면 실제 화면에서 프레임 간격을 볼 수 있습니다. 렌더링 검사는 모의 화면으로 10개 동의 두 화면 크기를 검증하며 GPU 속도는 별도로 측정합니다.
- 도로와 건물의 겹침은 [공간 검증 절차](PILOT.md)에 따라 검토합니다. `align.py`는 읽기 전용 검사입니다. `align-roads.py`는 과거 파일을 다시 쓰므로 일반 검사에서 실행하지 않습니다. 좌표계·갱신 시점·도로 경계·원본 폴리곤을 확인한 뒤 근거가 있는 항목만 고칩니다.
- `check-render.cjs`의 표본 번호와 개수는 현재 익산 장면 기준입니다. 지역을 추가할 때 새 지역의 표본과 기대값을 따로 만듭니다.

속초·양양·고성·인제 지도는 [sokcho](sokcho/README.md)의 코드로 만듭니다. `web`의 공용 모듈을 읽어 속초용으로 바꿔 쓰므로, `web`을 고친 뒤에는 일곱 지역 각각에 `node sokcho/build.cjs <이름>`과 `node sokcho/check.cjs <이름>`도 실행합니다. 바꿔 쓸 문구가 달라지면 빌드가 오류로 알려 줍니다.

## 4. 전북 원본 갱신하기

원본은 [국토교통부 GIS건물통합정보](https://www.data.go.kr/data/15083092/fileData.do)의 전북 `AL_D010_52_YYYYMMDD.zip`입니다. 기존 자료를 보존하도록 새 출력 경로를 사용합니다.

```sh
python tools/split_jeonbuk.py AL_D010_52_20261209.zip build/new-jeonbuk
python tools/verify_jeonbuk.py --root build/new-jeonbuk
python tools/catalog.py --root build/new-jeonbuk
```

SHP·SHX·DBF 헤더와 색인을 재작성하고 원래 도형과 DBF 행을 같은 순서로 나눕니다. 군산·익산·정읍은 해당 판본의 A3 여섯 번째 자리가 1이면 동 지역으로 분리합니다. 다음 판본은 코드 체계와 필드 순서부터 대조합니다. ZIP 생성 시각에 따라 체크섬이 달라질 수 있으므로 다시 생성한 ZIP은 같은 실행에서 만든 `index.json`으로 검사합니다.

## 5. 변경 제안하기

[이슈](https://github.com/superedbull/KRmini/issues)나 풀 리퀘스트에 지역, 법정동코드, 기준 날짜, 자료 링크, 확인된 내용과 추정한 내용, 실행한 검사 및 결과를 적어 주세요. 같은 각도에서 변경 전후를 비교하면 위치와 색상 차이를 확인하기 쉽습니다. 재배포 권한이 없는 지도 타일·로드뷰 캡처와 인증 정보는 올리지 않습니다. 개별 데이터 출처와 이용 조건은 [README](README.md)에 정리했습니다.
