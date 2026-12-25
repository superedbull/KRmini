# KRmini WebGL2 엔진 최적화 카탈로그

이 문서는 `origin/main` (`7cb96b9`) 대비 `perf/engine-opt-staged` 가지에 포함된 8개 단계별 최적화(`OPT-01` ~ `OPT-08`)의 원인, 변경 방법, 파일·함수 위치, 커밋 해시, 의존 관계, 측정 수치, 화면 차이, 검증 및 되돌리기 방법을 정리합니다.
기계 판독용 동일 데이터는 [`docs/engine-optimizations.json`](./engine-optimizations.json)에 고정 스키마로 함께 제공합니다.
코드 내 변경 지점에는 `// [OPT-XX] ...` 형식의 짧은 주석을 붙여 문서 번호와 바로 대응되도록 했습니다.

> 범위 제한: `web/data/` 데이터 파일, `web/benchmark.js`, 건물·도로·지형·랜드마크 모델링 내용은 변경하지 않았습니다. 12개 렌더링/제어 소스 파일(`web/*.js`)만 수정했습니다.

---

## 권장 적용 순서

전체 적용 시 의존성 없이 순서대로 반영하는 경로는 다음과 같습니다.

```text
OPT-01 → OPT-02 → OPT-03 → OPT-04 → OPT-05 → OPT-06 → OPT-07 → OPT-08
```

- `OPT-06`은 WebGL2 파이프라인과 완전히 독립된 2D 캔버스/배경/날씨/간판 최적화이므로, 어느 시점에 단독으로 적용해도 됩니다.
- `OPT-07`은 `OPT-01` 이후(`bindArtwork` 분리 구조)에 가장 깔끔하게 붙지만, 단독 적용 시에도 `engine.js`·`frontage.js`·`pavement.js`의 `detail` VBO와 `localMap` 업로드 부분만 발췌해 적용할 수 있습니다.

---

## 이것만 넣어도 되는 것 (상위 3가지)

1. **`OPT-06` — 노면 2D 클리핑·배칭·경계 사전 계산 + `#sky` 캐시 + 날씨 배칭 (`8888795`)**
   - **독립 적용 가능(`standalone: true`)**, WebGL2·CPU 폴백 양쪽에 모두 적용.
   - 확대·축소·이동 시 2D 노면 캔버스 재드로우 CPU 비용을 크게 낮추며, 기존 셰이더나 VBO 구조를 전혀 건드리지 않습니다.
2. **`OPT-01` — 불투명/동적/지면/컷아웃 셰이더 분리 + 전방→후방 Hi-Z + 비동기 병렬 링크 (`f791b7e`)**
   - **독립 적용 가능(`standalone: true`)**.
   - 불투명/지면 패스에서 `discard`를 제거해 GPU 하드웨어 Early-Z를 활성화하고, 비동기 셰이더 링크로 첫 화면 제출 시간을 약 500 ms 단축합니다.
3. **`OPT-07` — GPU IPC 분할 스트리밍(`detail` VBO 1.5 MB/프레임, `localMap` 4 MB/프레임 스트립, 지상 1레이어/프레임) + 그림자/노면 프레임 분리 (`f593b0c`)**
   - 체감 끊김 제거 효과가 가장 큽니다. 이동·지상·축소 시 200~570 ms에 달하던 프레임 정지(스파이크)를 35~50 ms 이하로 낮춰 하위 1% FPS를 최대 11배 끌어올립니다.

---

## 전체 측정 조건 및 종합 결과

- **측정 환경**: Windows, Chrome GPU(ANGLE Direct3D11, AMD Radeon 780M iGPU), `1920×1080 (dpr=1)`, `?benchmark=fhd` (10개 동작 × 180프레임), 프레임 제한 해제(`--disable-frame-rate-limit --disable-gpu-vsync`).
- **공정 비교 방식**: `7cb96b9`(A)와 최적화 최종 코드(B)를 20초 쿨다운을 두고 A-B-A-B-A-B 3회씩 교차 측정해 중앙값(범위) 비교. (최종 `8ada32c`/`30d2f77` 첫 프레임 잎 업로드 보강 후 동일 조건 단일 검증 포함.)
- **첫 화면 제출 시간**: `3,937 ms [3,770..4,400]` → `3,481 ms [3,325..3,643]` (`-456 ms`, `-11.6%`; `30d2f77` 단일 재검증 `3,526 ms`, 첫 프레임 `dirtyFoliage = 0`).

| 동작 | 기준 FPS (`7cb96b9`) | 최적화 FPS | 배수 | 기준 하위1% | 최적화 하위1% | 배수 | 기준 최대 ms (≥50ms) | 최적화 최대 ms (≥50ms) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 360° | 80.22 | 91.82 | 1.14× | 21.14 | 28.57 | 1.35× | 52.1 (1) | 35.6 (0) |
| 연속 4회 | 72.50 | 110.00 | 1.52× | 29.11 | 35.65 | 1.22× | 35.3 (0) | 28.4 (0) |
| 좌우 | 77.65 | 125.23 | 1.61× | 28.33 | 47.62 | 1.68× | 35.3 (0) | 24.5 (0) |
| 확대 | 45.89 | 67.36 | 1.47× | 5.10 | 14.44 | 2.83× | 230.4 (11) | 83.1 (3) |
| 축소 | 50.14 | 76.83 | 1.53× | 4.80 | 21.32 | 4.44× | 211.9 (7) | 48.9 (0) |
| 이동 | 46.25 | 82.31 | 1.78× | 2.68 | 29.54 | 11.02× | 572.3 (9) | 34.7 (0) |
| 풍경채 | 322.18 | 329.61 | 1.02× | 13.07 | 107.53 | 8.23× | 141.2 (1) | 9.5 (0) |
| 상업지 | 91.82 | 120.83 | 1.32× | 5.81 | 34.36 | 5.91× | 309.8 (1) | 34.0 (0) |
| 유천습지 | 283.38 | 346.49 | 1.22× | 120.48 | 150.38 | 1.25× | 9.5 (0) | 7.1 (0) |
| 지상 | 46.85 | 83.00 | 1.77× | 10.58 | 29.15 | 2.76× | 137.3 (1) | 34.6 (0) |

- **장기 안정성·복구**: 5사이클×90프레임(450프레임) 소크 테스트에서 JS 힙 `32.18 → 33.92 MB` 안정, 프레임당 `gl.createBuffer = 0`, `gl.createTexture = 0`. `WEBGL_lose_context` 강제 호출 후 예외 0건, 3.3초 내 정상 복구 확인.
- **시각 검증(동일 시각 고정 10개 장면, 1920×1080 MAE 0~255)**: 8개 장면 `0.0065 ~ 0.1715`, 지상 근접 2개 장면(`08_ground_downtown 0.8446`, `10_ground_street 0.8837`)은 물체 누락·바닥 지연 없이 `OPT-02` 3D 나무 단일 크라운 인스턴싱에 의한 벽면 그림자 경계 수 cm 이동만 존재.

---

## 단계별 최적화 상세 (`OPT-01` ~ `OPT-08`)

### [OPT-01] 셰이더 4분할(Early-Z), 4티어 전방→후방 Hi-Z, 비동기 병렬 링크, 컨텍스트 손실 가드

- **커밋**: `f791b7e` (`perf(OPT-01): split Early-Z shaders, front-to-back Hi-Z, async shader link, context-lost guard`)
- **문제 (증상과 원인)**:
  - 기존 단일 프래그먼트 셰이더에 `discard`와 건물/지면/수변 반사/간판/나뭇잎 분기가 모두 들어 있어, 불투명 건물과 지면에서도 GPU 하드웨어 Early-Z가 비활성화되고 레지스터(VGPR) 점유가 높아 필레이트가 떨어졌습니다.
  - 정적 도시가 건물·소품·지형 구분 없이 그려져 건물 뒤에 가려진 지면 픽셀이 먼저 셰이딩되는 오버드로우가 발생했습니다.
  - `makeGL()`에서 셰이더를 하나씩 동기 컴파일·링크해 첫 화면 제출 시간이 길어졌으며, WebGL 컨텍스트 손실 중에도 `render()`가 GL 호출을 이어갈 위험이 있었습니다.
- **바꾼 방법**:
  - 프래그먼트 셰이더를 `fsStatic`(불투명 정적), `fsDyn`(동적 외벽·차량), `fsGround`(지면·수변 반사), `fsCutout`(간판·나뭇잎 컷아웃) 4개로 분리해 불투명/지면에서 `discard`를 완전 제거했습니다.
  - `model.js`의 `cityTiers`로 정적 버퍼를 지형·건물·소품·나무 4티어로 구분하고, `frame.js`의 `visibleCityBatches`에서 건물(`b0`)을 4개 거리 대역 전방→후방으로 정렬해 먼저 그린 뒤 지면(`b3`)을 뒤에 그려 Early-Z/Hi-Z 효율을 높였습니다.
  - `compileShaderCached`/`linkAsync`로 모든 셰이더 링크를 먼저 큐에 넣고 CPU 지오메트리 구성 뒤 일괄 `LINK_STATUS`를 확인하도록 변경했습니다.
  - `controls.js`의 `render()` 첫 줄에 `if(gl&&gl.isContextLost())return` 가드를 추가했습니다.
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`fsStatic`, `fsDyn`, `fsGround`, `fsCutout`, `compileShaderCached`, `linkAsync`, `getCityRanges`, `drawCity`)
  - `web/frame.js`: `partitionCity`, `visibleCityBatches`
  - `web/model.js`: `cityTiers`, `city`
  - `web/frontage.js`: `bindArtwork`
  - `web/controls.js`: `render`
- **앞서 있어야 하는 것**: 없음 (`[]`)
- **혼자 넣을 수 있는지**: **예 (`standalone: true`)**
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - 첫 화면 제출 `-450~500 ms` 단축(비동기 셰이더 병렬 링크), 불투명/지면 Early-Z 활성화 및 전 구역 평균 FPS 상승(특히 시야 밀집 회전·상업지·유천습지).
- **위험과 화면 차이**:
  - 시각 차이 없음(MAE `< 0.05` 수준). 병원 유리(`glow = -800`)와 수변 반사(`shoreAtlas`) 분기를 `fsStatic`·`fsGround`에 그대로 보존했습니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs && node check-render.cjs` → `cityTriangles: 1730601`, `Target estate labels shown 20 /20` 통과.
  - 브라우저에서 `?benchmark=fhd` 실행 시 콘솔 오류 0건, 수변 반사·병원 유리·간판 정상 출력.
- **되돌리는 법**:
  - `git revert f791b7e` (이후 단계인 `OPT-02`~`OPT-08`이 분리 셰이더에 의존하므로 전체 적용 상태에서는 역순 되돌리기 필요).

---

### [OPT-02] 정적 3D 나무·계절 나뭇잎 빌보드·주차 차량 GPU 인스턴싱

- **커밋**: `e749459` (`perf(OPT-02): GPU instancing for static 3D trees, foliage billboards, and parked cars`)
- **문제 (증상과 원인)**:
  - 수천 그루의 3D 나무가 정적 도시 VBO에 개별 정점으로 중복 저장되어 정점 수와 그림자 패스 부하가 컸습니다.
  - 계절 나뭇잎 빌보드와 중·원거리 주차 차량이 카메라가 움직일 때마다 CPU에서 매 프레임 정점을 재생성해 `still` VBO로 업로드되었습니다.
- **바꾼 방법**:
  - `treeInstProg`·`treeShadowProg`(6각 2단 단위 수관 메시 + 160 m 공간 셀 프러스텀 컬링), `billboardProg`(계절 잎 아틀라스 카드), `carInstProg`(단위 세단 메시, 근접 `<102 m` 또는 `scale > 6`은 기존 상세 `carMesh` 유지) 3종 GPU 인스턴싱 파이프라인을 도입했습니다.
  - WebGL2에서는 `grove()`가 3D 나무를 정적 VBO 대신 `treeInstances`에 적재하고, `foliageLayer()`/`parkedLayer()`는 근접 3D 가지·상세 차량만 CPU에서 생성합니다(CPU 폴백 경로는 기존 동작 유지).
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`vsTreeInst`, `vsTreeShadow`, `vsCarInst`, `vsBillboard`, `fsBillboard`, `buildInstCells`, `cullInstCells`, `treeInst`, `billInst`, `carInst`)
  - `web/architecture.js`: `treeInstances`, `grove`
  - `web/life.js`: `parkedLayer`
  - `web/trees6.js`: `foliageLayer`
  - `web/controls.js`: WebGL2 실패 폴백 시 `grove(true)` 호출
- **앞서 있어야 하는 것**: `OPT-01`
- **혼자 넣을 수 있는지**: 아니오 (`OPT-01`의 분리 셰이더 `fsStatic`/`fsDyn` 및 `linkAsync` 사용; 기존 단일 셰이더 위에 직접 포팅 시 셰이더 출력 인터페이스만 맞추면 적용 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - CPU의 정적 버퍼 재구성·업로드 대폭 감소(수천 개 나무·빌보드·주차차를 각 1회 `drawArraysInstanced` 호출로 통합), 회전·상업지·지상 구간의 JS 프레임 시간 및 드로우콜 감소.
- **위험과 화면 차이**:
  - `08_ground_downtown`(MAE `0.8446`)과 `10_ground_street`(MAE `0.8837`)에서 근접 햇빛 벽면에 드리워진 나무 그림자 경계가 수 cm 이동합니다.
  - 원인: 기존에는 나무마다 수관 정점에 개별 지터를 주었으나 인스턴싱에서는 하나의 단위 6각 2단 수관 메시를 `s*14` 회전해 공유합니다. 물체 누락이나 바닥 지연은 없습니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs && node check-render.cjs` → `cityTriangles: 1730601` (CPU `check-render.cjs`는 `gl`이 없으므로 기존 정적 삼각형 수와 정확히 일치).
  - 브라우저에서 봄/여름/가을/겨울 계절 전환 시 나무 수관·잎 빌보드·주차 차량 정상 표시 확인.
- **되돌리는 법**:
  - `git revert e749459` (`OPT-03`~`OPT-08`이 인스턴스 버퍼·컬링을 참조하므로 역순 되돌리기 필요).

---

### [OPT-03] 12바이트 그림자 전용 위치 VBO 및 전체 버퍼 VAO

- **커밋**: `9b0295e` (`perf(OPT-03): 12-byte shadow-only position VBO and full VAOs`)
- **문제 (증상과 원인)**:
  - 그림자 뎁스 패스는 정점 위치(`vec3`, 12 B)만 필요한데 기존 36 B 인터리브 버퍼(위치+법선+메타)를 읽어 정점 캐시 효율이 1/3로 떨어졌습니다.
  - 드로우마다 `vertexAttribPointer`를 반복 호출해 WebGL 드라이버 상태 검증 오버헤드가 누적되었습니다.
- **바꾼 방법**:
  - `extractPos()`로 정적 도시(`posBuf`)와 철도 기둥(`postsPos`)에서 12 B 위치 전용 VBO를 별도 생성해 그림자 패스(`meshShadowVAO`, `railShadowVAO`)에 바인딩했습니다.
  - 정적/동적/철도/인스턴스 버퍼 전체를 WebGL2 VAO(`makeVAO36` 등)로 전환해 드로우 시 `bindVertexArray` 1회로 축소했습니다.
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`makeVAO36`, `extractPos`, `posBuf`, `postsPos`, `meshVAO`, `meshShadowVAO`, `railVAO`, `railShadowVAO`)
- **앞서 있어야 하는 것**: `OPT-01`, `OPT-02`
- **혼자 넣을 수 있는지**: 아니오 (코드 문맥상 `OPT-01`/`OPT-02`의 VBO 구성 위에서 적용되나, 개념 자체는 독립적이어서 `posBuf`+VAO 패턴만 단독 이식 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - 그림자 패스 정점 대역폭 `36 B → 12 B`(1/3) 절감 및 드로우 상태 전환 CPU 오버헤드 축소.
- **위험과 화면 차이**:
  - 정점 좌표를 float32 그대로 복사하므로 화면 차이 0(완전 무손실). 초기 GPU 메모리 약 `+15~20 MB` 추가 사용.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs` 통과, 브라우저에서 그림자 드리움과 철도 기둥 그림자가 기존과 동일한지 확인.
- **되돌리는 법**:
  - `git revert 9b0295e` (이후 `OPT-04`, `OPT-07`, `OPT-08`이 `makeVAO36`를 사용하므로 역순 되돌리기 필요).

---

### [OPT-04] 삼중 버퍼링 동적/인스턴스 VBO 링(`RING=3`) 및 안전한 하드웨어 `GL_CULL_FACE`

- **커밋**: `f5c4acf` (`perf(OPT-04): triple-buffered VBO rings and safe hardware back-face culling`)
- **문제 (증상과 원인)**:
  - 매 프레임 갱신되는 `moving` 및 인스턴스 VBO를 단일 버퍼에 덮어쓰면 D3D11/ANGLE 드라이버가 이전 프레임 GPU 읽기가 끝날 때까지 CPU를 대기(파이프라인 스톨)시키거나 내부 버퍼 복사 비용이 발생했습니다.
  - 닫힌 3D 메시의 뒷면 삼각형까지 불필요하게 래스터화되고 있었습니다.
- **바꾼 방법**:
  - `RING = 3` 삼중 버퍼링 링(`movingRing`, `treeInstRing`, `billInstRing`, `carInstRing`)으로 매 프레임 다른 슬롯에 `bufferSubData`를 기록해 GPU-CPU 동기를 제거했습니다.
  - 닫힌 메시(`treeInst`, `carInst`, `detail` 외벽, `vr.b3` 지면)에만 `GL_CULL_FACE(BACK)`을 켜고, `frontage.js`의 `surface()` 상점면 와인딩을 외향(`-1`)으로 통일했습니다.
  - 정적 랜드마크(`vr.b0`/`sr.b0`)에는 양면 삼각형(마동교회 박공벽돌, 무왕로 장식 등)이 포함되어 있으므로 `CULL_FACE`를 켜지 않아 100% 무손실을 유지했습니다.
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`RING`, `movingRing`, `treeInstRing`, `billInstRing`, `carInstRing`, `drawCity`)
  - `web/frontage.js`: `surface`
- **앞서 있어야 하는 것**: `OPT-02`, `OPT-03`
- **혼자 넣을 수 있는지**: 아니오 (`OPT-02`/`OPT-03`의 인스턴스 버퍼와 VAO 위에 적용; `movingRing`과 `CULL_FACE` 패턴 자체는 단순해 단독 이식 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - GPU 드라이버 암묵적 버퍼 동기 대기 제거 + 닫힌 메시 뒷면 래스터화 절반 절감으로 회전·풍경채·유천습지 FPS 및 하위 1% 안정화.
- **위험과 화면 차이**:
  - 양면 랜드마크(`vr.b0`/`sr.b0`)를 `CULL_FACE` 대상에서 제외했으므로 시각 차이 없음. 향후 새 외벽 메시에 `CULL_FACE`를 적용할 때는 외향 와인딩 준수가 필요합니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs` 통과, 마동교회 박공벽·무왕로 랜드마크·상점 유리면이 모든 각도에서 구멍 없이 보이는지 확인.
- **되돌리는 법**:
  - `git revert f5c4acf`.

---

### [OPT-05] 주행 차량 GPU 인스턴싱, 가로변 외벽 프러스텀 범위 컬링, `exteriorDetail` 타임슬라이싱, 공원 보행자 경계상자 컬링

- **커밋**: `f86ee05` (`perf(OPT-05): moving vehicle GPU instancing, facade range culling, exteriorDetail time-slicing`)
- **문제 (증상과 원인)**:
  - 수백 대의 주행 승용차가 매 프레임 CPU에서 수십 개 삼각형으로 재조립되어 JS 시간과 `moving` VBO 전송량을 잡아먹었습니다.
  - 가로변 외벽(`frontageDetail`)이 건물별 프러스텀 범위 정보 없이 일괄 드로우되었고, `exteriorDetail`이 최초 생성 시 타임슬라이싱을 건너뛰어 큰 CPU 스파이크를 유발했습니다.
  - 모든 공원의 보행자(`walkers`)가 화면 밖에 있어도 매 프레임 위치·애니메이션을 계산했습니다.
- **바꾼 방법**:
  - `street.js`의 `carMesh()`에서 평지 원·중거리 주행 승용차를 CPU 메시 대신 `movingCarFar`/`movingCarMed` 인스턴스 배열로 수집해 `engine.js`의 삼중 버퍼링 `movingFarRing`/`movingMedRing`으로 일괄 드로우했습니다(버스·보행자·근접 경사 차량은 기존 상세 경로 유지).
  - `avenues.js`의 `frontageDetail()`이 건물별 `ranges` 항목을 기록하도록 하고(`dx:0, dz:0`으로 원거리 지붕 코니스 누락 방지), `architecture.js`의 `exteriorDetail()`은 첫 생성 포함 항상 프레임당 `3.0 ms` 타임슬라이싱을 지키도록 변경했습니다.
  - `life.js`의 `cityParks()`에서 산책로별 경계상자(`bx0..bz1`, `cx, cz, hw, hd`)를 사전 계산해 `scenery()`에서 화면 밖 공원 보행자 루프를 통째로 건너뛰게 했습니다.
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`buildCarUnitMesh`, `movingFarVerts`, `movingMedVerts`, `movingFarRing`, `movingMedRing`)
  - `web/street.js`: `movingCarFar`, `movingCarMed`, `carMesh`, `moving`
  - `web/avenues.js`: `frontageDetail`
  - `web/architecture.js`: `exteriorDetail`, `buildFacingWalls`
  - `web/life.js`: `cityParks`, `scenery`
- **앞서 있어야 하는 것**: `OPT-02`, `OPT-04` (`carInstProg` 및 `RING=3` 재사용)
- **혼자 넣을 수 있는지**: 아니오 (단, `avenues.js`+`architecture.js` 외벽 범위 컬링/타임슬라이싱과 `life.js` 공원 경계상자 컬링은 각각 완전히 독립 적용 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - 매 프레임 `moving()` JS 시간 및 동적 정점 업로드량 절감, 확대·이동 시 외벽 재구축 CPU 스파이크 완화, 상업지/주거지 평균 FPS 향상.
- **위험과 화면 차이**:
  - `dx:0, dz:0`으로 지붕 코니스 컬링 오탐을 차단해 시각 차이 없음. 횡경사가 큰(`abs(bank) >= 0.015`) 차량은 기존 CPU 상세 메시로 폴백하므로 기울기 왜곡이 없습니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs && node check-streets.cjs` → `Verified 210914 low facade vertices and 11660 ground footprints.` 통과.
  - 도로 주행 차량·버스·보행자·가로변 지붕 코니스 정상 표시 확인.
- **되돌리는 법**:
  - `git revert f86ee05`.

---

### [OPT-06] 노면 2D 클리핑·배칭·경계 사전 계산, `#sky` 캐시, 날씨 배칭, 간판 래스터화 분산

- **커밋**: `8888795` (`perf(OPT-06): pavement 2D clipping/batching/precomputed extents, sky cache, batched weather, sign pacing`)
- **문제 (증상과 원인)**:
  - 확대·축소·이동 중 `pavement()`가 4096×4096 2D 노면 캔버스를 다시 그릴 때, 긴 도로 선분이 화면 밖까지 전부 그려지고 나무 그림자 그라데이션·횡단보도·주차칸·건물 외곽선이 객체마다 개별 `beginPath()/fill()` 되었으며, `erased`/`paths5`/`lanes`의 `extents()`가 매번 재계산되었습니다.
  - 매 프레임 카메라 이동 시 `#sky` 배경 2D 캔버스가 불필요하게 다시 채워졌고, 봄 벚꽃·겨울 눈 입자가 입자마다 개별 `beginPath()/fill()` 되었으며, 시야가 바뀔 때 수십 개 간판 2D 래스터화가 한 프레임에 몰렸습니다.
- **바꾼 방법**:
  - `pavement.js`: 64×64 나무 그림자 스프라이트 캐싱(`getTreeShadowSprite`), `clipSeg()` Liang-Barsky 선분 클리핑, 회전 사각형(`addRotRect`) 경로 일괄 처리, `erasedExtents`/`paths5Extents`/`lanesExtents` 사전 계산, 저밀도(`density <= 0.92`) 구간 `districtGround` 직접 블릿, 해상도 512px 스텝(`stepRes`), 지상 모드 레이어 갱신 분산.
  - `overlay.js` + `controls.js`: `skyCacheKey`로 크기·지평선·하늘색이 같으면 `#sky` 재드로우 생략(리사이즈 시 무효화).
  - `trees6.js`: `seasonalWeather()` 입자를 색상·투명도별 2~3개 경로로 배칭.
  - `frontage.js`: `addBoards()`의 신규 간판 2D 래스터화를 WebGL2에서 프레임당 최대 3슬롯으로 분산.
- **파일과 함수**:
  - `web/pavement.js`: `erasedExtents`, `paths5Extents`, `lanesExtents`, `getTreeShadowSprite`, `clipSeg`, `addRotRect`, `pavement`, `drawStreetMap`
  - `web/overlay.js`: `skyCacheKey`, `baseMap`
  - `web/controls.js`: `resize`
  - `web/trees6.js`: `seasonalWeather`
  - `web/frontage.js`: `addBoards`
- **앞서 있어야 하는 것**: 없음 (`[]`)
- **혼자 넣을 수 있는지**: **예 (`standalone: true`)** — WebGL2 파이프라인과 완전히 독립적이며 CPU 폴백에도 혜택이 있습니다.
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - 노면 2D 재드로우 CPU 시간을 대폭 절감(특히 `확대`/`축소`/`이동`에서 노면 8~9회 갱신 시 CPU 정지 완화), `좌우`·`연속 4회` JS ms 단축.
- **위험과 화면 차이**:
  - 시각 차이 거의 없음(전체 10장면 MAE `< 0.17` 범위 유지). 간판이 한꺼번에 새로 진입할 때 1~2프레임에 걸쳐 순차 채워집니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs && node check-render.cjs && node check-streets.cjs` 모두 통과.
  - 확대/축소/이동 중 차선·횡단보도·주차선·하늘 그라데이션·봄 벚꽃/겨울 눈 정상 표시 확인.
- **되돌리는 법**:
  - `git revert 8888795` (단, `OPT-07`이 `pavement.js`의 `patchMap.paintedThisFrame`을 추가하므로 `OPT-07`이 적용된 상태라면 먼저 `OPT-07`을 되돌린 뒤 진행).

---

### [OPT-07] GPU IPC 분할 스트리밍 (`detail` VBO 1.5 MB/프레임, `localMap` 4 MB/프레임 스트립, 지상 점진 진입) 및 그림자/노면 프레임 분리

- **커밋**: `f593b0c` (`perf(OPT-07): GPU IPC-paced chunked detail VBO, tiled localMap, progressive ground streaming, shadow de-confliction`)
- **문제 (증상과 원인)**:
  - 이동·확대·축소·지상 진입 시 4096×4096 `localMap` 텍스처(64 MB)와 수십 MB 규모 `detail` 외벽 VBO가 한 프레임에 동기 업로드되면서 Chromium의 ~16 MB GPU IPC 전송 링 버퍼를 포화시켜 `137 ~ 572 ms`의 긴 프레임 정지(스파이크)가 발생했습니다.
  - 그림자맵 재구축 프레임과 노면 재드로우 프레임이 겹치면 두 스파이크가 더해졌습니다.
  - 지상(`eye`) 모드 최초 진입 시 2048×2048 4개 레이어(총 64 MB)를 한 프레임에 모두 그리고 올려 137 ms 정지가 발생했습니다.
- **바꾼 방법**:
  - `engine.js`: `detailBufs[0..1]` 이중 버퍼(초기 48 MB 사전 할당, 재할당 `bufferData(null)` 금지)에 비활성 슬롯으로 프레임당 `1.5 MB`(`DETAIL_CHUNK_FLOATS = 393216`)씩 `bufferSubData` 분할 업로드하고 완료 시 스왑했습니다.
  - `engine.js`: 노면을 다시 그린 프레임(`patchMap.paintedThisFrame`)에는 기존 유효 그림자가 있을 때 그림자맵 갱신을 1프레임 늦춰 스파이크 중첩을 제거했습니다(`deferShadow`).
  - `frontage.js` + `pavement.js`: `localTex[0..1]` 이중 버퍼에 직교 모드 `256px` 스트립(`4 MB/프레임`), 지상 모드 `512px` 스트립(`4 MB/프레임`)으로 분할 업로드하고, 지상 최초 진입 시 4096×4096 빈 텍스처를 0 ms에 할당한 뒤 프레임당 1레이어씩만 그려 스트리밍하도록 변경했습니다(미도달 레이어는 `[1e9, 1e9]` 범위로 두어 기존 `districtGround`가 자연스럽게 표시됨).
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`detailBufs`, `DETAIL_CHUNK_FLOATS`, `deferShadow`, `stageDetailSrc`)
  - `web/frontage.js`: `bindArtwork` (`localTex`, `STRIP_H`, `EYE_STRIP_H`, `stageSlot`, `eyeStripLayer`)
  - `web/pavement.js`: `patchMap` (`paintedThisFrame`, `staging`), `paintSheet`, `pavement`
- **앞서 있어야 하는 것**: `OPT-01`, `OPT-03` (또는 `OPT-01`의 `bindArtwork` 분리 구조)
- **혼자 넣을 수 있는지**: 부분 독립 (`OPT-01` 이후 `engine.js`/`frontage.js`/`pavement.js`의 업로드 경로만 발췌 적용 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd` 교차 A-B-A-B-A-B.
  - `이동` 최대 프레임 `572.3 ms (≥50ms 9회) → 34.7 ms (0회)`, 하위 1% `2.68 → 29.54 FPS (11.02×)`.
  - `축소` 최대 프레임 `211.9 ms (7회) → 48.9 ms (0회)`, 하위 1% `4.80 → 21.32 FPS (4.44×)`.
  - `확대` 최대 프레임 `230.4 ms (11회) → 83.1 ms (3회)`, 하위 1% `5.10 → 14.44 FPS (2.83×)`.
  - `상업지` 최대 프레임 `309.8 ms (1회) → 34.0 ms (0회)`, 하위 1% `5.81 → 34.36 FPS (5.91×)`.
  - `지상` 최대 프레임 `137.3 ms (1회) → 34.6 ms (0회)`, 하위 1% `10.58 → 29.15 FPS (2.76×)`.
- **위험과 화면 차이**:
  - **지상 최초 진입 시 바닥 점진 선명화**: 기존 `districtGround` 바닥이 즉시 표시된 상태에서 4개 고해상도 노면 레이어가 총 19프레임에 걸쳐 순차 선명해집니다(`OPT-08`의 지면 우선순위 및 1회성 밉맵 적용 기준: 발밑 `layer 0` 7프레임 / 전체 4레이어+밉맵 19프레임 — GPU 무제한 실측 `372 ms`, 60 Hz 화면 환산 약 `0.32초`, 30 Hz 헤드리스 실측 `893 ms`).
  - 완료 후 최종 화면은 100% 동일합니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs` 통과, `?benchmark=fhd`에서 `이동`/`지상`/`상업지` `≥50ms = 0`, 전 동작 `최대 < 100 ms` 확인.
  - 지상 버튼 클릭 시 끊김 없이 진입하며 0.5초 내 발밑→원거리 순으로 노면이 선명해지는지 확인.
- **되돌리는 법**:
  - `git revert f593b0c` (`OPT-08` 적용 상태에서는 `OPT-08` 먼저 되돌리기).

---

### [OPT-08] 위치 캐시 `nearStaticRing`, 삼중 버퍼링 `stillRing`, 통합 4 MB 텍스처 예산(첫 프레임 잎 즉시 업로드 + 지면 스트립 우선 + `stillRevision` 무효화 + 지상 1회성 밉맵)

- **커밋**: `30d2f77` (`perf(OPT-08): position-cached nearStatic ring, triple-buffered stillRing, unified texture budget with frame-0 foliage`)
- **문제 (증상과 원인)**:
  - 지상 모드나 고배율 직교 회전 시, 위치는 고정되어 있는데 시선각(`yaw`)만 바뀌어도 근접 3D 주차 차량·나뭇가지(`~1.46 MB`)가 간판(`4~8 KB`)과 같은 `stillMesh`에 섞여 매 프레임 재구축·재업로드되었습니다.
  - `still` VBO가 단일 버퍼라 회전 중 버퍼 경합이 발생했고, 지상 4개 레이어가 끝날 때마다 `generateMipmap`을 4번 호출했습니다.
  - 간판 `artSlots` 업로드가 지면 스트립과 같은 프레임에 겹치면 4 MB IPC 예산을 넘길 수 있었고, 반대로 모든 `artSlots`를 일괄 2 MB/프레임으로 제한하면 첫 화면에서 8장 잎 아틀라스(`artSlots[44..51]`)가 4프레임으로 쪼개지고 `stillRevision`이 갱신되지 않아 초기 1~2초간 나무 잎이 비어 보이는 문제가 생길 수 있었습니다.
- **바꾼 방법**:
  - `frame.js` + `life.js` + `trees6.js` + `engine.js`: `prepareStill()`에서 위치 기반 근접 3D 주차 차량·나뭇가지(`allAround=true`)를 `nearStaticMesh`/`nearStaticRing`(삼중 버퍼링, `dynProg`)으로 분리 캐싱해, 회전 중에는 `stillMesh`(`4~8 KB` 간판만 포함, 삼중 버퍼링 `stillRing`)만 가볍게 갱신하도록 변경했습니다.
  - `frontage.js`:
    1. 계절 잎 아틀라스(`artSlots[44..51]`, `s.id < 0`)는 첫 프레임·계절 전환 시 즉시 전량 업로드해 **Frame 0부터 모든 나무 잎과 벚꽃이 완전 표시**되도록 했습니다.
    2. 지상 `eyeStripLayer`(4 MB/프레임)를 배경 상점 간판보다 우선 업로드해 지상 최초 진입 스트리밍을 39프레임 → **19프레임**으로 절반 단축했습니다.
    3. 지상 4개 레이어가 모두 완료됐을 때 1회만 `generateMipmap`을 호출했습니다.
    4. `artSlots` 업로드 발생 시 `stillRevision++`을 갱신해 `savedView` 캐시에 불완전 아틀라스가 고착되지 않도록 했습니다.
- **파일과 함수**:
  - `web/engine.js`: `makeGL` (`stillRing`, `nearStaticRing`, `stillVAOs`, `nearStaticVAOs`, `drawCity`)
  - `web/frame.js`: `nearStaticRevision`, `nearStaticMesh`, `nearKey`, `prepareStill`
  - `web/life.js`: `parkedLayer(allAround)`
  - `web/trees6.js`: `foliageLayer(allAround)`
  - `web/frontage.js`: `bindArtwork` (`artUploaded`, `stillRevision++`, `eyeStripLayer` 우선순위, 1회성 `generateMipmap`)
- **앞서 있어야 하는 것**: `OPT-04`, `OPT-07`
- **혼자 넣을 수 있는지**: 아니오 (`OPT-07`의 스트립 업로드·`OPT-04`의 `RING=3` 기반 위에 동작; `nearStaticRing` 분리 패턴만 별도 이식 가능)
- **효과 수치 (잰 조건)**:
  - 조건: AMD Radeon 780M, 1920×1080 `?benchmark=fhd`.
  - 회전 중 `stillMesh` 전송량 `1,462 KB → 4~8 KB`(약 200배 축소).
  - `360°` 최대 `35.6 ms (≥50ms 0회)`, `지상` 최대 `34.6~36.3 ms (≥50ms 0회)`, `풍경채` 하위 1% `107.53~122.70 FPS`, `유천습지` 하위 1% `120.48~150.38 FPS`.
  - 첫 화면 Frame 0: `dirtyFoliage = 0 / 8` (기존 `7cb96b9`와 동일하게 첫 프레임부터 100% 잎 표시), 첫 제출 `3,526 ms` (기준 대비 `-411 ms`).
  - 지상 최초 진입 완료: 39프레임 → **19프레임** (GPU 무제한 `372 ms`, 60 Hz 환산 `~0.32초`).
- **위험과 화면 차이**:
  - 시각 차이 없음. `allAround=true`로 근접 360° 3D 주차차량/나뭇가지를 한 번에 담아 회전 시 팝인이 없으며, 정적 카메라 캐시(`savedView`)도 지연 간판 업로드 후 `stillRevision++`로 즉시 갱신됩니다.
- **확인 방법 (명령과 기대값)**:
  - `cd web && node build.cjs && node check-render.cjs && node check-streets.cjs` 모두 통과.
  - 브라우저에서 페이지 첫 로드 직후(Frame 0) 마동교회 앞 벚나무와 녹색 나무의 잎이 처음부터 풍성하게 보이는지 확인.
  - `?benchmark=fhd`에서 `360°`, `이동`, `지상`, `풍경채`, `상업지`, `유천습지` 모두 `≥50ms = 0` 확인.
- **되돌리는 법**:
  - `git revert 30d2f77`.

---

## 원제작자 `main`과의 차이 및 충돌 가능성

- **현재 기준점 확인**: 원격 `origin/main`의 최신 커밋은 `7cb96b9c38d6e0e2926ed4670f260fc7ab8a34b7`이며, 본 가지(`perf/engine-opt-staged`)는 바로 `7cb96b9`에서 분기되어 있습니다.
- **현재 충돌 가능성**: **0건 (깨끗한 Fast-Forward / 무충돌 머지 가능)**.
- **변경된 파일 (12개 소스 + 2개 문서)**:
  - `web/engine.js` (+794 / -166) — 변경 비중이 가장 크므로 향후 원제작자가 셰이더나 `drawCity()`를 수정할 경우 가장 먼저 충돌이 날 수 있는 파일입니다.
  - `web/pavement.js` (+172 / -67) — 노면 2D 도로·건물 외곽선 렌더링 루프를 수정했습니다. 새 노면 기호나 지역별 지상 오버레이 함수(`drawStreetMap` 내부 호출)는 그대로 유지되어 지역 추가 작업과의 충돌 위험은 낮습니다.
  - `web/frontage.js` (+168 / -54) — `bindArtwork()`와 `addBoards()`만 변경했으며, 상점/아파트 간판 디자인 함수(`drawBoard`, `housing` 등)는 건드리지 않았습니다.
  - `web/frame.js` (+69 / -6), `web/trees6.js` (+47 / -14), `web/overlay.js` (+33 / -11), `web/life.js` (+38 / -8), `web/street.js` (+21 / -2), `web/architecture.js` (+20 / -6), `web/avenues.js` (+9 / -1), `web/controls.js` (+6 / -1), `web/model.js` (+5 / -0) — 국소 변경이라 충돌 시 병합이 단순합니다.
- **미변경 영역**: `web/data/*`, `web/benchmark.js`, `web/build.cjs`, `web/check-*.cjs`, 모든 지역 데이터 파일(`baesan.js`, `madong.js`, `mohyeon.js`, `youngman.js`, `river*.js` 등)은 일절 수정하지 않았습니다.

---

## 시도했으나 되돌린 최적화 (참고 기록)

아래 4가지는 실제 GPU 측정에서 화질 손실 또는 성능 역행이 확인되어 코드에서 제외했습니다.

1. **정점 법선 Int8/Int16 양자화**: `Int8`은 절차적 창문 좌표(`dot(pos.xz, vec2(-norm.z, norm.x))`)를 2~6 m 밀어 MAE 2.5~3.1 손상 발생; `Int16 SNORM`은 D3D11/ANGLE 입력 변환 비용으로 오히려 FPS 하락.
2. **Uint32 인덱스 쿼드 + `multiDrawElementsWEBGL`**: ANGLE D3D11의 CPU 인덱스 범위 검사 오버헤드로 `풍경채`/`유천습지` FPS 하락(`multiDrawArraysWEBGL`이 더 빠름).
3. **그림자맵 카메라 히스테리시스(`shSpan`/`shCx`/`shCz`)**: 확대·이동 속도 개선 없이 MAE `0.85` 수준의 그림자 위치 어긋남만 유발.
4. **chunk 0에서 48 MB `detailBufs` `bufferData(null)` 재할당**: D3D11 드라이버의 48 MB 0-초기화 동기 대기로 `100~120 ms` 스파이크 유발 → 초기 1회 사전 할당 후 `bufferSubData`만 사용하는 방식으로 해결(`OPT-07`).
