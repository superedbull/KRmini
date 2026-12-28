# 익산 39판 사전 검수 · 무엇을 바꾸고 어디를 다시 볼까

**현재 공개 지도는 38판이다.** 이 기록은 39판 초안의 수치와 검토할 위치를 정리한 것이다. 실제 화면 비교는 [37판과 38판의 같은 시점 8곳](https://mini-korea.nearbyclove128.chatgpt.site/audit/changes38)에서 볼 수 있다. 39판은 렌더링과 주행 검사를 마칠 때까지 공개 수치에 더하지 않는다.

[익산 지도](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4) · [도로 양쪽 외벽 찾기](https://mini-korea.nearbyclove128.chatgpt.site/audit/walls38) · [38판 검수 기록](version38.md) · [비교 대상 목록](preflight39.json) · [검사 코드](preflight39.cjs)

| 항목 | 공개 중인 38판 | 이번 사전 검수 결과 |
|---|---|---|
| 사진을 일부 반영한 외벽 | 229동 299면 | 추가 후보 36동 70면과 보류 1동 1면을 분리 |
| 도로 대장과 일치한 면 | 39,876면 중 229면 | 추가 후보 중 대장에 있는 왼쪽 21면·오른쪽 22면을 식별 |
| 도로와 건물 겹침 | 1,345쌍 | 초안 1,278쌍. 도로 조정으로 38쌍, 건물 표시 보류로 29쌍 감소 |
| 그중 중심선 교차 | 131쌍 | 초안 108쌍. 22쌍은 겹침 해소, 1쌍은 가장자리만 겹침 |
| 버스 미연결 | 19구간 | 다른 계통이 같은 방향으로 두 정류장을 잇는 경우 8구간. 운행 복구는 아직 0구간 |

## 사진과 주소가 다른 길을 가리키는 경우

무왕로 1004와 1002는 **동서로35길** 쪽, 서동로24길 10과 9-1은 **서동로8길** 쪽을 먼저 살핀다. 이런 곳은 모두 10동이다. 건물의 도로명주소만 보고 간판을 정면에 옮기면 모퉁이 반대쪽에 붙을 수 있다. [서동로4길 42](https://bizno.net/article/4038145748)는 주소와 지번이 맞아도 사진 속 흰 건물이 맞은편 다른 건물일 가능성이 있어 외관 작업을 보류했다.

아래 지번을 누르면 주소 대조 자료로, 도로명과 좌우 표시를 누르면 38판 지도에서 해당 벽을 보는 위치로 연결된다. 왼쪽과 오른쪽은 대장의 도로 진행 방향을 따른다. 한 건물에 대장 링크가 두 개면 각기 다른 길을 향한 면이다. 시야가 막힌 위치는 위에서 보일 수 있다. **굵은 주소**는 첫 대장 도로와 주소의 길이 다른 곳이다.

사진의 날짜는 거리 사진 촬영월 또는 보도 사진 게시월이다. 사진은 위치를 찾는 대표 장면이며 모든 면과 최신 입점 상태를 보여 주지는 않는다. ‘기타’는 도로 대장에 별도 번호가 없는 옆면·모서리 등 총 27면이다. j는 건물 내부의 벽 번호다. 거리 사진에 가려진 간판과 출입구, 현장 치수는 미확인으로 남긴다.

### 서동로 주변

| 주소와 건물 | 주소 자료 | 38판에서 볼 면 | 기타 | 사진 | 범위와 주의점 |
|---|---|---|---|---|---|
| **서동로11길 6** · B21252 | [마동 340-11](https://www.thenagood.com/address/전북특별자치도/익산시/마동/전북특별자치도-익산시-서동로11길-6) | [서동로5길 왼쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-203-88) | j0 | [2023.08](https://map1.daumcdn.net/map_roadview/2023/08/9134792/2_103344_9134792_20230808043356_cube/front_1200.jpg) | j4 간판과 j0 황색 문 구분 |
| 서동로5길 25 · B16082 | [주현동 250-10](https://getaddress.kr/a/ZjHZ9wzuKj) | [서동로5길 왼쪽 j5](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-203-83) | j4 | [2023.08](https://map1.daumcdn.net/map_roadview/2023/08/9134792/2_103344_9134792_20230808043356_cube/front_1200.jpg) | 원거리 j4 일부 |
| **서동로 89** · B21291 | [마동 344-1](https://getaddress.kr/a/Xaytnc93Qg) | [서동로5길 오른쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-203-94) | j3·j2 | [2023.08](https://map1.daumcdn.net/map_roadview/2023/08/9134792/2_103344_9134792_20230808043356_cube/left_1200.jpg) | 상층 제외 |
| 서동로5길 29-1 · B21264 | [마동 341-11](https://getaddress.kr/a/tBGnGz9XES) | [서동로5길 왼쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-203-101) | j4 | [2023.08](https://map1.daumcdn.net/map_roadview/2023/08/9134792/2_103344_9134792_20230808043356_cube/back_1200.jpg) | j0 점포명 보류 |
| 서동로24길 14 · B19831 | [동산동 1038-12](https://getaddress.kr/a/rMA7TVzH37) | [서동로24길 왼쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-219-102)<br>[서동로8길 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-206-36) | j3 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134792/2_101061_9134792_20230808005253_cube/left_1200.jpg) | j2 일부 · 1/3, 최대 1.3m |
| 서동로24길 13 · B19847 | [동산동 1041-1](https://getaddress.kr/a/fuOD30BW3g) | [서동로24길 오른쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-219-101) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134792/2_101061_9134792_20230808005253_cube/back_1200.jpg) | — |
| **서동로24길 10** · B19819 | [동산동 1037-12](https://getaddress.kr/a/kGIp4cc8av) | [서동로8길 왼쪽 j3](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-206-35)<br>[서동로24길 왼쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-219-108) | j2 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134792/2_101061_9134792_20230808005253_cube/front_1200.jpg) | 하단 일부 가림 |
| **서동로24길 9-1** · B19862 | [동산동 1042-2](https://getaddress.kr/a/6BviUUmEkW) | [서동로8길 왼쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-206-38)<br>[서동로24길 오른쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-219-107) | j0 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134792/2_101061_9134792_20230808005253_cube/front_1200.jpg) | — |
| 서동로4길 37 · B19385 | [동산동 663-3](https://www.114.co.kr/search/detail?comp_id=1180818&comp_tp_cd=INT&upjong_cd=980912) | [서동로4길 오른쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-202-31) | j3 | [2025.09](https://img3.yna.co.kr/etc/inner/KR/2025/09/11/AKR20250911122200055_01_i_P4.jpg) | 2021년 11월과 2025년 9월 대조, 먼 쪽 색 미확인 |
| 서동로4길 42 · B19430 | [동산동 667-46](https://bizno.net/article/4038145748) | [서동로4길 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-202-25) | — | [2021.11](https://map0.daumcdn.net/map_roadview/2021/11/9128803/2_106849_9128803_20211103060053_cube/right_1200.jpg) | **보류** 사진 속 건물 식별 불확실 |

### 고봉로 주변

| 주소와 건물 | 주소 자료 | 38판에서 볼 면 | 기타 | 사진 | 범위와 주의점 |
|---|---|---|---|---|---|
| 고봉로20길 13 · B5623 | [영등동 754-9](https://getaddress.kr/a/L9KYFiOerX) | [고봉로20길 왼쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-22-14)<br>[고봉로26길 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-3) | j1 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/left_1200.jpg) | 최상층 제외 |
| 고봉로20길 11 · B5603 | [영등동 753-2](https://getaddress.kr/a/d0ugwTsBmS) | [고봉로20길 왼쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-22-11)<br>[고봉로26길 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-2) | j3 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/right_1200.jpg) | — |
| 고봉로26길 8 · B5658 | [영등동 758-1](https://getaddress.kr/a/uZDdctrj1k) | [고봉로26길 오른쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-5)<br>[고봉로20길 오른쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-22-12) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/front_1200.jpg) | 2/3, 최대 1.15m |
| **고봉로26길 5** · B5656 | [영등동 757-9](https://getaddress.kr/a/7X5aiSraBI) | [고봉로20길 오른쪽 j9](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-22-13)<br>[고봉로26길 왼쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-4) | j7·j6·j5·j4·j3 | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/front_1200.jpg) | 곡면 상호 생략 |
| 고봉로20길 16 · B5657 | [영등동 757-10](https://getaddress.kr/a/p112ZoOiCA) | [고봉로20길 오른쪽 j3](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-22-15) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/left_1200.jpg) | 윗부분 제외 |
| **고봉로 248-1** · B5602 | [영등동 753-1](https://findby.co.kr/details/54643-521403269002-st-652bec604e0223ae18fd766b) | [고봉로26길 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-1) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/back_1200.jpg) | 필기체 보류 · 1/3, 최대 2.65m |
| **고봉로 252** · B5624 | [영등동 754-10](https://realty.daangn.com/buildings/8113752) | [고봉로26길 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-25-0) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134798/2_101105_9134798_20230808002708_cube/back_1200.jpg) | 가린 출입부 제외 |

### 무왕로 주변

| 주소와 건물 | 주소 자료 | 38판에서 볼 면 | 기타 | 사진 | 범위와 주의점 |
|---|---|---|---|---|---|
| 무왕로 1024-7 · B4423 | [영등동 337](https://juso.zzxxccvv.com/a/전북/익산시/무왕로/1024-7) | [무왕로 오른쪽 j11](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-265) | — | [2021.11](https://map2.daumcdn.net/map_roadview/2021/11/9128890/2_101022_9128890_20211112025926_cube/left_1200.jpg) | 0/3, 최대 5.02m 이격 |
| 무왕로 1032 · B5566 | [영등동 747-2](https://www.placeview.co.kr/id/ODYwODM3OSAg) | [무왕로 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-270) | j3·j4·j5 | [2023.08](https://map2.daumcdn.net/map_roadview/2023/08/9134751/2_100975_9134751_20230802232933_cube/front_1200.jpg) | 사선·가로수 뒤 구획 불확실 |
| 무왕로 1034 · B5567 | [영등동 747-3](https://kbank.org/store/view.asp?SEQ=3250114) | [무왕로 오른쪽 j3](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-271) | j0 | [2023.08](https://map2.daumcdn.net/map_roadview/2023/08/9134751/2_100975_9134751_20230802232933_cube/left_1200.jpg) | j0 북측 끝만 |
| 무왕로 1036 · B5568 | [영등동 747-4](https://dorojuso.kr/4514012200107470004065280/전북특별자치도-익산시-무왕로-1036-영등동) | [무왕로 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-276) | — | [2023.08](https://map0.daumcdn.net/map_roadview/2023/08/9134751/2_100977_9134751_20230802232936_cube/left_1200.jpg) | — |
| 무왕로 1038 · B5569 | [영등동 747-5](https://findby.co.kr/details/54636-521403016011-st-652bec754e0223ae18fd9d4d) | [무왕로 오른쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-277) | j0 | [2021.10](https://map0.daumcdn.net/map_roadview/2021/10/9128479/2_108073_9128479_20211005052951_cube/left_1200.jpg) | — |
| 무왕로 1157 · B6603 | [어양동 144-2](https://realty.daangn.com/buildings/8116922) | [무왕로 왼쪽 j6](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-355) | — | [2021.10](https://map3.daumcdn.net/map_roadview/2021/10/9128479/2_106170_9128479_20211005035637_cube/left_1200.jpg) | 2/3, 최대 1.07m |
| 무왕로 1161 · B6604 | [어양동 144-19](https://realty.daangn.com/buildings/8116923) | [무왕로 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-357) | — | [2021.10](https://map1.daumcdn.net/map_roadview/2021/10/9128479/2_106167_9128479_20211005035634_cube/left_1200.jpg) | 0/3, 최대 1.33m |
| 무왕로 1192 · B9919 | [부송동 1032-1](https://bizsurfing.com/p/2678577/하나참치-익산점) | [무왕로 오른쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-401) | — | [2021.10](https://map3.daumcdn.net/map_roadview/2021/10/9128479/2_106136_9128479_20211005035446_cube/right_1200.jpg) | 높이 차이로 저층 한정 · 0/3, 최대 3.55m |
| 무왕로 1192-1 · B9920 | [부송동 1032-2](https://realty.daangn.com/buildings/8124509) | [무왕로 오른쪽 j7](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-403) | — | [2021.10](https://map3.daumcdn.net/map_roadview/2021/10/9128479/2_106136_9128479_20211005035446_cube/right_1200.jpg) | — |
| 무왕로 1194 · B9921 | [부송동 1032-3](https://realty.daangn.com/buildings/8124510) | [무왕로 오른쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-404) | — | [2021.10](https://map0.daumcdn.net/map_roadview/2021/10/9128479/2_103686_9128479_20211005025910_cube/left_1200.jpg) | — |
| 무왕로 1196 · B9922 | [부송동 1032-4](https://dorojuso.kr/4514013400110320004058786/전북특별자치도-익산시-무왕로-1196-부송동) | [무왕로 오른쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-405) | — | [2021.10](https://map0.daumcdn.net/map_roadview/2021/10/9128479/2_103686_9128479_20211005025910_cube/left_1200.jpg) | — |
| 무왕로 1198 · B9923 | [부송동 1032-5](https://findby.co.kr/details/54562-521403016011-st-652beb8a4e0223ae18fba3ea) | [무왕로 오른쪽 j4](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-0-407) | — | [2021.10](https://map0.daumcdn.net/map_roadview/2021/10/9128479/2_103686_9128479_20211005025910_cube/back_1200.jpg) | 문과 옆 점포 가림 |

### 무왕로23길·동서로35길·하나로10길

| 주소와 건물 | 주소 자료 | 38판에서 볼 면 | 기타 | 사진 | 범위와 주의점 |
|---|---|---|---|---|---|
| **하나로10길 62-18** · B10294 | [부송동 1086-8](https://www.thenagood.com/address/전북특별자치도/익산시/삼성동/전북특별자치도-익산시-하나로10길-62-18) | [무왕로23길 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-154-3) | j1 | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100783_9128879_20211111010827_cube/back_1200.jpg) | j2 동쪽 끝만 |
| 무왕로23길 13 · B10299 | [부송동 1087-5](https://fit.infomoa.co.kr/place/sbiz-ma0101202301a0020978.html) | [무왕로23길 왼쪽 j3](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-154-4) | j4·j5 | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100783_9128879_20211111010827_cube/left_1200.jpg) | j3 남쪽 끝만 |
| 무왕로23길 19 · B10296 | [부송동 1087-2](https://www.onkorea.co.kr/iksan/xv1C83vr1zGH) | [무왕로23길 왼쪽 j0](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-154-7) | — | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100910_9128879_20211111011815_cube/front_1200.jpg) | — |
| 무왕로23길 21 · B10295 | [부송동 1087-1](https://fmr.purpleo.co.kr/view/20413) | [무왕로23길 왼쪽 j2](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-154-13) | j1 | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100910_9128879_20211111011815_cube/right_1200.jpg) | j1 모서리만 |
| 무왕로23길 25 · B10275 | [부송동 1082-6](https://bizsurfing.com/p/2668992/대가참치) | [무왕로23길 왼쪽 j12](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-154-15) | j1 | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100910_9128879_20211111011815_cube/back_1200.jpg) | 상호 보류 |
| **무왕로 1004** · B4461 | [영등동 339-9](https://jusozip.kr/전북특별자치도/익산시/영등동/무왕로/1004) | [동서로35길 오른쪽 j1](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-86-83) | — | [2021.11](https://map3.daumcdn.net/map_roadview/2021/11/9128766/2_101887_9128766_20211101031243_cube/right_1200.jpg) | 0/3, 최대 6.06m 이격, 서쪽 옆면 |
| **무왕로 1002** · B4466 | [영등동 339-26](https://jusoga.com/b/4514012200103390026067449/전북특별자치도-익산시-무왕로-1002-영등동) | [동서로35길 왼쪽 j3](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-86-87) | — | [2023.08](https://map3.daumcdn.net/map_roadview/2023/08/9134793/2_102552_9134793_20230808021610_cube/right_1200.jpg) | — |
| 하나로10길 67 · B10319 | [부송동 1096-1](https://dorojuso.kr/4514013400110960001000001/전북특별자치도-익산시-하나로10길-67-부송동) | [하나로10길 왼쪽 j7](https://mini-korea.nearbyclove128.chatgpt.site/maps/iksan?build=02d56dd4#front-465-52) | j8 | [2021.11](https://map1.daumcdn.net/map_roadview/2021/11/9128879/2_100910_9128879_20211111011815_cube/back_1200.jpg) | — |

### 8면은 수치지도와 위치를 다시 확인

[38판 외벽 대장](../dist/audit/walls38.csv)에서 벽 길이의 10%, 50%, 90% 지점을 수치지도 건물 윤곽과 대조했다. 43면 중 35면은 세 점 모두 1m 이내다. 표의 1/3은 세 점 중 한 점만 1m 이내라는 의미다. 최대 거리는 세 점 중 가장 멀리 떨어진 점의 값이다. 수치지도 경계가 사진과 동일한 시점의 외벽을 뜻하지는 않는다.

나머지 8면은 B19831, B5658, B5602, B4423, B6603, B6604, B9919, B4461이다. 특히 **무왕로 1004의 서쪽 벽은 최대 6.06m**, **무왕로 1024-7은 최대 5.02m** 차이가 난다. 건물 위치와 출입구를 먼저 확인할 대상이다.

동산동 663-3은 [2025년 9월 보도 자료](https://www.yna.co.kr/view/AKR20250911122200055)와 예전 거리 사진의 시점 차이를 고려했다. 주소표에 남은 예전 상호를 새 간판으로 옮기지 않는다. 항공 대조용 영상은 [서동로5길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205999/447044), [서동로24길](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206002/447044), [서동로4길 북쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206006/447044)과 [남쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206007/447044), [고봉로 북쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205962/447057)과 [남쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205963/447057)이다. 영상 촬영일은 미확인이다.

## 도로 모형 변경 전후

[38판 도로 검사](../dist/audit/pavement38.csv)에서 도로와 건물의 평면 겹침이 1㎡ 이상인 쌍을 센다. 아래는 변동이 있는 도로 ID의 묶음이며 같은 이름의 다른 구간은 포함하지 않는다. 길의 폭과 건물 표시가 함께 바뀌면 표시 보류 쪽에 한 번만 센다. 교량이나 지하차도에서 두 물체의 실제 높이는 별도 확인이 필요하다.

| 대조한 구간 | 38판 | 39판 초안 | 표시 건물을 유지하고 도로만 바꾼 감소분 | 표시 보류에 배정한 감소분 |
|---|---:|---:|---:|---:|
| 학곤로16길·송학동 연결로 | 8 | 2 | 4 | 2 |
| 군익로 | 16 | 3 | 0 | 13 |
| 배산로 | 7 | 1 | 0 | 6 |
| 익산역 남쪽 철도 옆길 | 7 | 2 | 0 | 5 |
| 평동로13길 | 11 | 0 | 8 | 3 |
| 동산동 544 일대 | 12 | 2 | 10 | 0 |
| 모현동1가 699 일대 | 8 | 2 | 6 | 0 |
| 금강동 605 일대 | 10 | 0 | 10 | 0 |
| 합계 | 79 | 12 | 38 | 29 |

모현동1가 B26593은 도로 중심선이 건물을 통과하던 상태에서 가장자리 겹침만 남았다. 동산동 544 일대의 두 쌍도 추가 검토가 필요하다.

### 도로 여섯 곳의 조정안

국토지리정보원 1:5,000 수치지도 A002 중심선, A001 도로 경계, B001 건물 윤곽과 항공 영상을 참고했다. 아래 폭은 **모형에 넣은 값**이며 현장 실측은 남아 있다.

| 구간 | 모형 폭 변화 | 적용과 한계 |
|---|---:|---|
| R2988 학곤로16길 | 3.53 → 5.00m | [배산로1길 북쪽](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205986/447001)의 중심을 서쪽으로 옮겼다. R2750과 R2912가 만나는 곳에서 시작해 배산로1길과 만난다. B32374의 겹치는 윤곽과 주변 지붕을 보존했다. |
| R2989 송학동 385 일대 | 3.53 → 5.00m | [남쪽 골목](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205988/447001)의 밭과 녹색 지붕 사이를 따라가도록 수정했다. 기존 37·38판에서 건물 도형을 통과해 보류한 축이다. 12개 참고 단면에서 경계 사이 중앙값은 약 7.49m였다. 남쪽은 R2755 선분에 맞추고 북쪽은 R2988과 같은 점에서 만난다. |
| R1519 평동로13길 | 5.68 → 4.60m | 주차장이 있는 남쪽 경계와 북쪽 점포 사이로 맞췄다. 주현로 쪽 R1501과 R1488 입구의 좌표는 유지했다. |
| R2204 동산동 544 일대 | 5.68 → 2.80m | [북쪽 굽이](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206022/447045)와 R2521 접속점을 확인했다. B19072와 B19083의 도형 간격이 1.26m로 좁다. 차도 가장자리 겹침 두 건을 남겼다. |
| R2431 모현동1가 699 일대 | 5.68 → 2.90m | 서쪽은 수치지도 중심선과 대조하고 동쪽은 양편 건물 사이로 정렬했다. B26572와 B26593 사이 도형 간격이 1.36m여서 중앙선은 피해도 처마나 벽은 별도 확인이 필요하다. |
| R2454 금강동 605 일대 | 5.68 → 3.00m | 북쪽 짧은 분기에서 B30304를 가로지르던 길을 건물 남쪽으로 회전시켰다. 해당 A002의 15개 참고 단면에서 경계 사이 중앙값은 약 3m였다. 동천로와 하나로3길 양쪽에 연결했다. |

### 건물 표시를 보류한 이유

32개 건물 도형의 34면은 기존 사진 반영 목록에 없고 수치지도 B001과 겹치는 면적이 없었다. 이 중 26동이 38판 겹침 29쌍에 해당한다. 나머지 6동은 조정한 도로의 새 중심선과 주변을 확인한 대상이다. 철거 이력과 현재 상태는 확인되지 않아 원본을 보존한다.

| 구역 | 건물과 노면 쪽 외벽 위치 키 | 영상 출처 | 관찰 범위 |
|---|---|---|---|
| 학곤로16길과 연결 골목 | B32657 j1 (road-162-5), B32573 j2 (road-284-199), B32570 j2 (road-284-203), B32649 j1 (road-284-207), B32657 j2 (road-473-35), B32373 j2 (road-473-50), B32666 j0 (road-473-4) | [항공 205986/447001](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205986/447001) · [항공 205987/447001](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205987/447001) · [항공 205988/447001](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205988/447001) | 남북으로 이어지는 포장과 삼거리 턱이 보인다. 남쪽 녹색 지붕과 겹치는 32663, 건물 윤곽이 일부 겹치는 32374·32656은 유지했다. |
| 모현동1가 배산로 | B31525 j2 (road-161-75), B31493 j2 (road-161-86), B31494 j1 (road-161-91), B31521 j3 (road-161-77), B31524 j0 (road-161-94) | [항공 205980/447010](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205980/447010) | 주차 차량이 늘어선 진입로와 도로 분기를 가로지른다. 남쪽 접경 31526은 남겼다. |
| 군익로 서쪽 | B32502 j1 (road-45-55), B32506 j1 (road-45-59), B32514 j1 (road-45-62), B32513 j1 (road-45-63), B32511 j2 (road-45-66) | [항공 205980/447004](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205980/447004) · [항공 205981/447004](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205981/447004) | 횡단보도와 중앙 분리대 남쪽 차로 위다. |
| 군익로 가운데 | B32061 j3 (road-45-90), B32200 j0 (road-45-115), B32201 j2 (road-45-118) | [항공 205982/447007](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205982/447007) · [항공 205983/447009](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205983/447009) | 남쪽 차선과 진입로가 보인다. 빨간 지붕과 가까운 32199는 보류 목록에서 제외했다. |
| 군익로 동쪽 | B32132 j1 (road-45-131), B32135 j2 (road-45-133), B32134 j0 (road-45-136), B32133 j2 (road-45-138), B27939 j1 (road-45-144) | [항공 205984/447011](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205984/447011) | 차도와 중앙 분리대 아래 포장이 이어진다. 27939는 서로 다른 기존 도로 ID 세 개에 걸친다. |
| 창인동2가와 평화동 철도 옆 | B12496 j0 (road-437-101), B12495 j1 (road-437-102), B13758 j2 (road-460-151), B13760 j0 (road-460-145), B13756 j0 (road-460-160) | [항공 205995/447020](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/205995/447020) | 철도와 주택 사이의 길과 노변을 가로지른다. 흰 지붕이 겹치는 13721과 골목 안쪽 13759는 유지했다. |
| 인화동1가 평동로13길 | B16751 j0 (road-452-24), B16751 j2 (road-454-4), B16748 j0 (road-454-11), B16754 j4 (road-454-19) | [항공 206002/447031](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206002/447031) · [항공 206002/447032](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/206002/447032) | 차도와 주차 차량이 있는 북쪽 경계를 따라 겹친다. 동쪽 점포의 처마선과 구분했다. |

## 시내버스 19구간 대조 결과

[정류장 순서 224개 계통](../detail/transit25/stops25.json)에서 [미연결 목록](../dist/audit/gaps38.csv)의 출발·도착 정류소 ID가 순서대로 연속하는 경우를 찾았다. 그중 [38판 운행 데이터](sequence38.json)의 같은 운행 구간 안에 두 순번이 모두 있어야 비교 대상으로 삼았다. 빈칸은 이 조건에 맞는 다른 계통이 없다는 뜻이다. 노선 번호를 누르면 공개 노선표를 볼 수 있다.

| 노선과 순번 | 정류장 순서 | 38판에서 빠진 사유 | 같은 방향으로 연결된 다른 계통 |
|---|---|---|---|
| [1](https://tagobus.com/route/35030/ISB308000010) 19→20 | 익산고용노동지청 → 부영3차아파트 | 연결 없음 | — |
| [25](https://tagobus.com/route/35030/ISB308000250) 18→19 | 시외 · 고속버스터미널 → 시외 · 고속버스터미널 | 연결 없음 | — |
| [31](https://tagobus.com/route/35030/ISB308000310) 24→25 | 시외 · 고속버스터미널 → 시외 · 고속버스터미널 | 연결 없음 | — |
| [39-5](https://tagobus.com/route/35030/ISB308090386) 1→2 | 송학지안리즈아파트 → 더샵아파트 | 연결 없음 | [39](https://tagobus.com/route/35030/ISB308000390) 1→2 · [39-4](https://tagobus.com/route/35030/ISB308090385) 1→2 |
| [39-7](https://tagobus.com/route/35030/ISB308090388) 1→2 | 송학지안리즈아파트 → 더샵아파트 | 노선 이격 | [39](https://tagobus.com/route/35030/ISB308000390) 1→2 · [39-4](https://tagobus.com/route/35030/ISB308090385) 1→2 |
| [57](https://tagobus.com/route/35030/ISB308000570) 13→14 | 기안아파트 → 기안아파트 | 정류장 도로 이격 | — |
| [58-4](https://tagobus.com/route/35030/ISB308090406) 20→21 | 익산보건소 → 신동주민센터 | 노선 이격 | [69](https://tagobus.com/route/35030/ISB308000690) 20→21 · [69-2](https://tagobus.com/route/35030/ISB308090400) 17→18 · [100](https://tagobus.com/route/35030/ISB308001000) 29→30 |
| [67-4](https://tagobus.com/route/35030/ISB308090395) 49→50 | 다가포입구 → 현영 | 연결 없음 | [73-2](https://tagobus.com/route/35030/ISB308090416) 71→72 |
| [67-4](https://tagobus.com/route/35030/ISB308090395) 50→51 | 현영 → 다가포입구 | 연결 없음 | — |
| [69-1](https://tagobus.com/route/35030/ISB308090399) 20→21 | 익산보건소 → 신동주민센터 | 노선 이격 | [69](https://tagobus.com/route/35030/ISB308000690) 20→21 · [69-2](https://tagobus.com/route/35030/ISB308090400) 17→18 · [100](https://tagobus.com/route/35030/ISB308001000) 29→30 |
| [73-2](https://tagobus.com/route/35030/ISB308090416) 76→77 | 다가포마을 → 배산휴먼시아5단지아파트 | 연결 없음 | — |
| [102-1](https://tagobus.com/route/35030/ISB308090321) 36→37 | 기안아파트 → 기안아파트 | 정류장 도로 이격 | — |
| [103](https://tagobus.com/route/35030/ISB308001030) 34→35 | 과학교육원 → 원광중고등학교 | 연결 없음 | — |
| [103](https://tagobus.com/route/35030/ISB308001030) 35→36 | 원광중고등학교 → 과학교육원 | 연결 없음 | — |
| [107](https://tagobus.com/route/35030/ISB308001070) 29→30 | 동산우남A(금곡마을방면) → 동산우남아파트 | 노선 이격 | — |
| [107](https://tagobus.com/route/35030/ISB308001070) 30→31 | 동산우남아파트 → 우남아파트 | 노선 이격 | — |
| [109-3](https://tagobus.com/route/35030/ISB308090418) 12→13 | 배산휴먼시아5차아파트 → 배산체육공원 | 연결 없음 | [109-1](https://tagobus.com/route/35030/ISB308090438) 20→21 |
| [109-3](https://tagobus.com/route/35030/ISB308090418) 13→14 | 배산체육공원 → 전북서부보훈지청 | 연결 없음 | [109](https://tagobus.com/route/35030/ISB308001090) 1→2 · [109-5](https://tagobus.com/route/35030/ISB308090445) 1→2 |
| [109-3](https://tagobus.com/route/35030/ISB308090418) 14→15 | 전북서부보훈지청 → 배산휴먼시아5단지아파트 | 연결 없음 | [109](https://tagobus.com/route/35030/ISB308001090) 2→3 · [109-5](https://tagobus.com/route/35030/ISB308090445) 2→3 |

### 다른 계통의 경로를 그대로 쓸 수 없는 이유

- **109-3번** 12→15는 109-1번과 109번·109-5번의 순서와 이어진다. 마지막 14→15 시험에서 회전부가 허용 범위를 약 3cm 벗어나 검증을 통과하지 못했다.
- **67-4번** 49→50은 73-2번 71→72와 일치한다. 이후 67-4번은 다가포입구로 가지만 73-2번은 만석마을을 먼저 지난다. 현영 정류장도 방향별 ID가 달라 돌아오는 경로는 보류한다.
- **58-4번과 69-1번**은 익산보건소에서 신동주민센터 사이 무왕로12길 진입과 회전을 먼저 확인한다. 69번·69-2번 모형의 동서로33길 경로도 함께 검토한다.
- **39-5번과 39-7번**은 송학지안리즈아파트에서 더샵아파트로 갈 때 학곤로20길에서 군익로2길을 잇는 이면도로를 확인한다. 기존 39번·39-4번 모형의 군익로 회차 경로와 차이가 있다.

### 공개 노선도와 도로 중심선 사이의 거리

아래 값은 **중앙값 / 최댓값, 단위 m**다. [보관한 노선도](transit25/iksan/input.json.gz)의 첫 번째 선에서 꼭짓점 i부터 i+1까지의 직선을 [기존 좌표 변환](transit25/iksan/geo.py)으로 옮겼다. 양 끝을 포함한 101점에서 [원본 도로](../inputs/iksan95.html.gz)의 중심선까지 가장 짧은 평면 거리를 각각 계산했다. i는 0부터 센다. 선택한 직선의 비교 범위를 벗어나서는 전체 운행 경로나 실제 차선, 차량의 위치를 판단할 수 없다.

| 노선 | i | R36 무왕로12길 | R41 | R30 동서로33길 |
|---|---:|---:|---:|---:|
| [58-4](https://tagobus.com/route/35030/ISB308090406) | 57 | 0.24/0.73 | 18.52/19.25 | 58.21/58.59 |
| [69-1](https://tagobus.com/route/35030/ISB308090399) | 57 | 2.09/2.35 | 16.18/16.92 | 55.91/56.29 |
| [69](https://tagobus.com/route/35030/ISB308000690) | 54 | 1.58/1.84 | 16.68/16.68 | 56.42/57.53 |
| [69-2](https://tagobus.com/route/35030/ISB308090400) | 51 | 2.77/3.03 | 15.49/16.23 | 55.22/55.61 |

| 노선 | i | R2986 이면도로 | R2754 군익로 | R2882 군익로 |
|---|---:|---:|---:|---:|
| [39-5](https://tagobus.com/route/35030/ISB308090386) | 3 | 4.18/6.08 | 63.75/72.56 | 49.33/56.85 |
| [39-7](https://tagobus.com/route/35030/ISB308090388) | 3 | 0.52/3.07 | 59.16/69.83 | 44.72/54.10 |
| [39](https://tagobus.com/route/35030/ISB308000390) | 2 | 7.18/8.89 | 52.06/61.27 | 37.67/45.59 |
| [39-4](https://tagobus.com/route/35030/ISB308090385) | 2 | 8.69/12.24 | 50.09/59.31 | 35.77/43.69 |

## 검증 범위

[38판 기준 커밋](https://github.com/superedbull/KRmini/commit/ebaa8613576e5b85e238e0c2839498ecb5d1844f)과 함께 보관된 자료를 사용한다. `portal` 폴더에서 `node audit/preflight39.cjs`를 실행하면 외벽 대장과 후보의 일치 여부, 중복, 표시 보류, 기존 겹침 목록에서 제외되는 쌍의 집계, 정류소 연결과 선형 표본 거리를 다시 계산할 수 있다. 새 도로 도형으로 교차 면적을 다시 산출하는 기능은 포함하지 않는다.

이 기록에서는 별도 자바스크립트 환경에서 같은 입력과 검사 로직을 실행했다. 39판 지도 배포 전에는 실제 빌드에서 도로 면적 재산출, 외벽과 간판의 방향, 2배 지형에서의 버스 높이·회전·접촉, 추적 카메라, 프레임 성능을 확인하고 같은 시점의 화면을 비교해야 한다. 실시간 위치 연동과 속초 변경, 지도 경계 확장은 포함하지 않았다.
