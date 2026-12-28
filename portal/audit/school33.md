# 학교 운동장 3곳의 경계와 이리여고 안뜰

등고·도로·공원·교지·학교 건물과 36개 평탄면을 유지했다. 표시한 운동장은 35곳이다. 30판 검사에서 B0014111과 겹친 4곳의 외곽을 국토지리정보원 익산 1:5,000 DXF, 원본 학교 다각형 및 Esri World Imagery와 대조했다. 아래 치수는 모델 안에서 운동장 경계를 후퇴시킨 값이다. 항공영상 촬영일과 실제 경기장 규격은 확인하지 못했다.

| 탐색 키 | 학교 | 항공영상 | 30판 B0014111 겹침 | 33판 반영 |
|---|---|---|---:|---|
| school-3 | 이일여고 | [서쪽 교사와 모래 운동장](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102998/223513) | 1.597㎡ | 부속 구조물과 남단 모서리를 피하도록 원래 축 u− 3.5m, v− 8m 후퇴. 55.31 × 27.46m |
| school-17 | 익산궁동초 | [교사와 모래 운동장](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102974/223546) | 0.812㎡ | 동편 어두운 포장과 남측 수목열을 피해 u− 4.5m, u+ 13m, v− 4m, v+ 10.5m 후퇴. 68.50 × 35.38m |
| school-25 | 익산초 | [운동장](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102981/223535) · [동쪽 경계](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102981/223536) | 107.564㎡ | 원래 축이 서향이라 u−가 동편이다. 동쪽 교사와 수목열을 피해 u− 27.5m, v− 7.5m, v+ 7m 후퇴. 62.50 × 37.70m |
| school-27 | 이리여고 | [안뜰 서편](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102989/223514) · [동남쪽 별도 부지](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102989/223515) | 212.441㎡ | 기존 위치는 교사 사이 나무와 통행로가 있는 안뜰이다. 모래색·경기선·골대를 제거하고 경기 연출 대상에서 제외했다. 동남쪽 트랙은 기존 교지 밖이므로 이리여고 운동장으로 옮겨 그리지 않았다. |

세 학교의 바닥색·축구선·골대는 같은 중심과 치수를 사용한다. 원래 평탄면 안쪽에서만 줄였고 회전하지 않았다. 실제 모래밭 전체와 각종 실선의 모양을 확정한 것은 아니다. 이리여고는 교내 보행로와 경계, 학교 목록 및 기존 평탄면을 남겼다. 운동장 위치와 학교 소속은 추가 자료로 다시 확인해야 한다. 항공영상과 DXF 파일은 배포하지 않는다.

## 검사

기본값은 33판이다. 주소에 쿼리 school33=0을 붙이면 30판, school30=0을 붙이면 30판 이전 배치로 확인할 수 있다. tests/school30.cjs는 세 설정을 순서대로 실행하며 이리여고에서 기존 경기장 도색 호출과 골대 생성 호출이 모두 사라졌는지 별도로 확인한다. 평탄면 전체의 수직 오차는 tests/school24.cjs가 이리여고도 포함해 검사한다.

```sh
for factor in 1 1.5 2
do
  node tests/school24.cjs dist/maps/iksan.js "$factor"
  node tests/school30.cjs dist/maps/iksan.js "$factor"
done
node tests/school30.cjs dist/maps/iksan.js 2 --dxf=/data/1MAP5000_DXF_전북_익산시.zip
```

- 2배의 33판 도색면 35곳에서 둘레와 1m 내부 격자 121,284점의 최대 높이 차는 0.000066m 미만이다. 원본 건물·표시 도로·수목 중심과 부딪히거나 운동장 둘레가 교지를 넘는 사례가 없다. 수관과 지붕 돌출부 전체를 검사한 것은 아니다.
- 12도엽을 audit/survey14.py로 변환한 뒤 장식 띠까지 포함해 검사했다. 30판 대비 A0023210 도로 중심선은 계속 0m이며 B0014111은 4건 322.414㎡에서 0건, B0014118은 1건 12.775㎡에서 0건으로 바뀌었다. 이 중 이리여고 수치는 미확인 운동장 도색을 제외한 영향이다.
- 부속 도형 B0014116은 23건 756.067㎡에서 16건 637.750㎡로 줄었다. 12곳의 부속 도형과 용도 및 현존 여부 확인이 남는다. 수치는 도면 레이어의 교차 합계이며 현장 건물 수와 일치한다고 볼 수 없다.
- 1배, 1.5배, 2배에서 세 배치와 이리여고 전용 도색·골대 검사 모두 통과했다. 1배와 1.5배에서 새 도색면 최대 높이 차는 각각 0.000033m, 0.000049m 미만이다. 공원 2곳을 포함한 기존 평탄면 38곳 검사도 배율별 82,595점을 통과했고 2배에서 목표 높이와의 최대 차이는 0.000076m 미만이다.
