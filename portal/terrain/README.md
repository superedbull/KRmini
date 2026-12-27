# 익산 13판 지형 재생성

브라우저는 오프라인 변환을 거친 `iksan13.b64`에서 만든 높이를 읽는다. 지도 조립에 원본 수치지형도나 내려받기 키가 필요하지 않다. 변환된 자료는 [국토지리정보원 수치지형도 1:5,000 · 브이월드](https://www.vworld.kr/dtmk/dtmk_ntads_s002.do?svcCde=MK&dsId=30203) 전북특별자치도 익산시 DXF, 2026-03-05 갱신본(CC BY)의 표고점과 등고선을 사용한다. 기존 지면에는 [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/)을 쓴다. 자료를 사용하거나 수정할 때 출처 표기를 유지한다.

## 생성 순서

13판의 일반 빌드를 먼저 마친 다음 `portal` 디렉터리에서 실행한다. Python 3, GDAL/OGR(DXF, GEOS), pyproj, SciPy, NumPy, Node.js와 g++(C++17)를 사용한다. 비교 환경은 GDAL 3.10.3, pyproj 3.7.1, SciPy 1.15.3, NumPy 2.2.4다. `ZIP13`은 별도로 준비한 DXF 압축 파일의 절대 경로다. 원본과 중간 자료는 작업 사본 밖에 둔다.

```sh
private_work="$(mktemp -d)"
OPENBLAS_NUM_THREADS=1 python3 -B terrain/tools/build.py "$ZIP13" --work "$private_work"
cmp "$private_work/iksan13.b64" terrain/iksan13.b64
node tests/terrain13.cjs
```

- `sheets.py`는 행정동 경계와 면적으로 겹치는 도엽을 고른다. `scan.py`는 EPSG:5186의 F0027217 삽입점 Z와 F001 등고선의 좌표를 읽고 문자와 기호를 제외한다. 14개 동 경계에 잘라 유지한다. 자료 발행본이나 경계가 달라지면 건수와 좌표부터 재검토한다.
- `axes.cjs`와 `audit/geometry.cjs`는 신뢰하는 로컬 조립본의 지형 축과 도로·건물 형상을 읽는다. `surface.py`는 등고선을 약 3.7m 이하로 나누고 삼각망과 관측 잔차를 이용해 모형 격자에 보간한다. 인접 등고선과 이웃 점 모두에서 크게 벗어난 표고점 25개는 보류했다.
- `grade.cpp`는 도로와 건물을 따라 급한 국부 변화를 줄인다. `graded.py`는 팔봉 확장부의 포장과 건물 33동을 별도로 처리한다. 팔봉 평면은 `node terrain/tools/plan.cjs dist/maps/iksan.js "$private_work/pal13-plan.json"`으로 대조할 수 있다. 형상이 바뀌면 평면 입력을 검토한 뒤 새 판으로 갱신한다.
- `packgrid.py`는 2cm 단위로 값의 차이를 저장한다. 이는 저장 정밀도이며 수직 정확도를 의미하지 않는다. 5m는 출력 격자 간격이다. 90m 전이 구간에서 기존 지형에 연결하고 지도 바깥의 보간 여유분을 포함한다.
- `detail/terrain13.py`는 지면을 조립해 도로 종단·횡단, 아파트 기단, 수변 단차와 지하차도에 맞춘다. 지면 표시와 높이 조회는 같은 삼각면을 사용한다. 팔봉 동쪽 이음부는 본체의 실제 렌더링된 가장자리 높이를 쓴다. 독립 DTM 입력은 여전히 별도 처리한다.

표고점 일치도는 같은 자료에 대한 내부 검사다. 지상과 고가 구조가 겹치는 곳에는 서로 다른 높이가 존재할 수 있다. 이 자료는 시각화용이며 측량이나 토목 설계용으로 쓸 수 없다.
