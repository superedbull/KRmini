# 익산 도로 검토 8판

2026년 12월 27일 · [익산 지도](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan) · [남은 중심선 관통 후보](https://mini-korea.nearbyclove128.chatgpt.site/roads#iksan-active) · [전체 후보 CSV](../dist/audit/iksan.csv)

## 집계

익산 시내 14개 행정동의 건물 외곽 34,569개와 표시 노면 3,498개를 같은 방식으로 검사했다. 한 건물에 도로가 여럿 닿으면 각 도로를 따로 센다. 평면 검사만으로 실제 차도 침범이나 철거 여부를 확정할 수 없다.

| 항목 | 7판 | 8판 |
| --- | ---: | ---: |
| 평면 겹침 전체 | 3,010쌍 | 2,901쌍 |
| 차도 중심선 관통 전체 | 552쌍 | 469쌍 |
| 기본 지도에서 표시 보류한 건물 | 14개 | 15개 |
| 기본 지도 평면 겹침 | 2,994쌍 | 2,881쌍 |
| 기본 지도 차도 중심선 관통 | 537쌍 | 450쌍 |
| 마지막 항목의 중복 제외 건물 수 | 518개 | 435개 |

도로 조정으로 중심선 관통 후보 83쌍이 사라졌다. 나머지 4쌍은 아래 송학동 건물 한 채의 표시 보류에 따른 차이다. 7판의 건물 ID와 도로 ID를 짝지어 대조했다. 새로 생긴 겹침과 기존 겹침 면적 또는 관통 길이가 증가한 쌍은 각각 0건이었다. 길이와 면적은 검수표의 정밀도로 비교했다.

## 위치별 기록

표의 수치는 표시 보류 전 차도 중심선 관통 쌍이다. 도로명은 작업 구간을 가리킨다.

| 위치 | 도로 ID | 7판 → 8판 | 확인과 조정 |
| --- | --- | ---: | --- |
| [선화로16길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#seonhwa16) | 1440 | 9 → 0 | 아파트와 주택 사이의 굴곡을 조정하고 황색 선과 방지턱 3곳, 남쪽 적색 포장을 추가했다. |
| [고현로8길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#gohyeon8) | 1467, 1651 | 12 → 0 | 양쪽 길을 단지 경계에 맞췄다. 동쪽 골목은 모델 폭 4.02m를 적용했다. |
| [익산대로29길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#iksan29) | 1678 | 11 → 0 | 주택 사이 곡선과 무차선 골목 폭을 조정했다. |
| [군익로6길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#gunik6)과 학곤로16길 | 2750, 2912, 2918, 2919, 2921, 2923, 2924, 2971, 2972, 2990 | 24 → 1 | 지선과 차량 경로를 같이 연결했다. B32500과 R2924는 재검토가 필요하다. |
| [군익로13길](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#gunik13) 일대 | 2903, 3178, 3179 | 12 → 1 | 도로명 오기, 굽은 구간과 접속점을 수정했다. 방지턱 2곳과 마름모, 적색 포장을 반영했다. B32285와 R3178은 남겨 뒀다. |
| 선화로2길 | 2922 | 9 → 0 | 주소의 홀짝 배열과 건물 사이의 빈 통로를 대조해 양 끝을 그대로 잇는다. |
| [송학동 후문](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan#koat-gate) | 2907 | 2 → 1 | 서쪽 진입로만 보정했다. B32103은 원본 보기에서 확인할 수 있다. |
| 이름 없는 진입로 6개 | 2304, 2578, 2585, 2628, 2682, 2909 | 8 → 1 | 건물 내부에 끝점이 들어가던 막다른 도로의 표시만 줄였다. 도로 폭과 반대편 교점을 유지했다. |

송학동 224-157의 [B32103 원본 보기](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?footprints=1#building-32103)에서 과거 외곽을 확인할 수 있다. 일반지도와 항공사진에는 이 자리에 후문 통로와 녹지가 보여 기본 지도에서 표시를 보류했다. 2010년 기록의 건물 외곽과 R2907, R2908, R2909, R2963의 겹침은 검수표에 유지했다. 표시 보류 건물의 외벽, 선택 영역과 산책 정차 지점도 함께 숨겼다.

## 근거와 한계

일반지도, 항공사진, 거리뷰는 화면에서 대조했다. 아래는 위치를 다시 찾기 위한 링크다. 도로 위치, 폭과 도색 간격, 수목과 주차 배치는 모델에 맞춘 추정치다. 교차로 전체를 측량하거나 모든 골목을 양방향으로 확인하지는 않았다.

| 지역 | 위치 및 확인한 거리뷰 방향 |
| --- | --- |
| 선화로16길 | [지도](https://map.naver.com/p?c=14132895,4292910,18.00,0,0,0,dh) · [항공](https://map.naver.com/p?c=14132895,4292910,18.00,0,0,1,dh) · [북쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=jy_tlkEtsDQgwL7z6i0F-g,18,-4,80,Float) · [남쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=jy_tlkEtsDQgwL7z6i0F-g,-162,-4,80,Float) |
| 고현로8길 서쪽 | [항공](https://map.naver.com/p?c=14131304,4292870,18.00,0,0,1,dh) · [북쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=uJpe3uwg_-AIelU13lRDQQ,17,-4,80,Float) · [남쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=uJpe3uwg_-AIelU13lRDQQ,-163,-4,80,Float) |
| 군익로13길 | [항공](https://map.naver.com/p?c=14130216,4293115,18.00,0,0,1,dh) · [동쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=3p-2D6j7dpbbL9SjOX7aRQ,115,-4,80,Float) · [서쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=3p-2D6j7dpbbL9SjOX7aRQ,-65,-4,80,Float) |
| 군익로6길 | [항공](https://map.naver.com/p?c=14129970,4292862,18.00,0,0,1,dh) · [북쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=VogxTWWrznlp4d2xOJhvRA,3,-4,80,Float) · [남쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=VogxTWWrznlp4d2xOJhvRA,-177,-4,80,Float) |
| 익산대로29길 | [항공](https://map.naver.com/p?c=14131991,4295992,17.00,0,0,1,dh) · [북쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=tJQb_lg57UZ-ANwgA0yMLA,18,-4,80,Float) · [남쪽](https://map.naver.com/p?c=18.00,0,0,1,adh&p=tJQb_lg57UZ-ANwgA0yMLA,-162,-4,80,Float) |
| 송학동 후문 | [지도](https://map.naver.com/p?c=14130089,4292143,17.00,0,0,0,dh) · [항공](https://map.naver.com/p?c=14130089,4292143,17.00,0,0,1,dh) |

선화로2길과 학곤로16길은 [선화로2길 주소](https://getaddress.kr/road/전북특별자치도/익산시/선화로2길) 및 [학곤로16길 주소](https://getaddress.kr/road/전북특별자치도/익산시/학곤로16길)와 기존 건물 도형을 기준으로 맞췄다. 북쪽 R2903과 지선 연결, 무명 진입로 끝점은 지도 및 도형 기반 보정으로 추가 거리뷰 대조가 필요하다.

## 재검증

- 익산만 다시 만들 때는 포털 폴더에서 원본 익산 지도 폴더를 지정해 `python3 -B assemble.py <iksan-dist> --iksan-only`를 실행한다.
- `node tests/iksan-holds.cjs`는 기본 지도와 원본 보기, 진입로 끝점, 노면 표시, 수목 14그루, 주차면 7곳, 주차 차량 5대 및 차량 경로 두 개를 검사한다. V767과 V819를 양방향 0.1m 간격으로 검사했다. 회전 중 4.45m × 1.83m 차체의 네 모서리가 노면을 벗어난 표본은 0개였다.
- `sh audit/regenerate.sh` 후 `node tests/roads.cjs`로 후보 도면과 건물 링크를 검사한다. 검토 화면의 ‘관통 · 보류 제외’는 관통 길이순으로 열린다.
- 다음 순서는 송학동 381의 B32592와 B32604, 송학동 224-157의 B32099, 모현동1가 860의 B26691이다.
