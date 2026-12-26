# 속초·양양·고성·인제 지도

강원 영북 일곱 곳을 둘러보는 3D 지도입니다. 이 디렉터리의 코드가 일곱 지도를 모두 만듭니다. 지역마다 `<이름>/region.json`(범위, 명소, 시점)과 `<이름>/data/`(실행용 자료)가 있습니다. `web`의 공용 모듈을 그대로 읽고 익산 전용 부분만 빌드할 때 바꿉니다. 지역별 보정은 공용 `web` 파일과 분리합니다.

| 지도 | 이름 | 시군 | 범위(km) | 건물 | 높이·층수 등록 | 둘 다 추정 | 상가 | 경사 지붕 | 지붕 추정 | 자료(MB) |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [미니 속초](region.json) | `sokcho` | 속초시 | 6.5 × 8.2 | 21,506 | 5,549 | 9,931 | 6,960 | 5,397 | 0 | 8.8 |
| [미니 양양](../yangyang/region.json) | `yangyang` | 양양군 | 5.6 × 8.8 | 8,619 | 2,689 | 4,523 | 1,515 | 2,598 | 0 | 4.3 |
| [미니 하조대](../hajodae/region.json) | `hajodae` | 양양군 | 4.9 × 5.0 | 1,964 | 517 | 1,196 | 241 | 643 | 0 | 1.5 |
| [미니 간성](../ganseong/region.json) | `ganseong` | 고성군 | 7.2 × 8.9 | 4,149 | 1,560 | 1,681 | 625 | 937 | 3,857 | 3.1 |
| [미니 거진](../geojin/region.json) | `geojin` | 고성군 | 5.6 × 7.2 | 4,466 | 852 | 2,046 | 508 | 928 | 4,466 | 2.4 |
| [미니 인제](../inje/region.json) | `inje` | 인제군 | 6.1 × 10.2 | 4,413 | 1,929 | 1,530 | 1,191 | 1,777 | 0 | 3.7 |
| [미니 용대](../yongdae/region.json) | `yongdae` | 인제군 | 5.4 × 9.3 | 968 | 414 | 422 | 196 | 381 | 0 | 2.2 |

'지붕 추정'은 항공사진이 없어 지붕 색과 형태를 다른 건물에서 빌려 온 건물 수입니다.

## 미니 속초 10판에서 바로 보기

- [청호아이파크 남문](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-iparkgate) · [북문](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-iparknorth) · [KCC스위첸 서문](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-kccgate) · [무궁화아파트](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-mugung)
- [청대로 상부와 통로](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-underpass) · [아래쪽 거리 산책](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-lowroad) · [상도문](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-sangdomun) · [중도문](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-jungdomun) · [영랑호 카누경기장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-canoe)
- [교동로2길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-gyotwo) · [교동로1길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-gyoone) · [중앙로40번길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-center40) · [영랑로6길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-yr6) · [청대마을길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-alleyhill)
- 주황색 차의 모의 주차를 따라가려면 [동명항](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-eastdrive), [대포항 제1주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-daepodrive), [관광수산시장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-marketdrive), [해수욕장 제2주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=10#coast-parking)을 선택하세요. 지도를 움직이면 따라가기가 풀립니다. 실제 빈자리 정보는 제공하지 않습니다.

[도로 및 항구](passes10.md) · [교동](west10.md) · [동명·영랑동](east10.md) · [아파트](homes10.md) · [검수 범위와 남은 작업](AUDIT.md)

## 미니 속초 9판에서 바로 보기

[아파트 29곳의 지도와 배치도](apartments9.md) · [시설과 도로 검수 대장](AUDIT.md) · [측정 방법](coverage/README.md)

[디오션자이](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-apt-ocean) · [힐스테이트속초](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-apt-hill) · [중앙하이츠더228](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-apt-heights) · [대광로제비앙 104동 입구](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-roseentry) · [동명항](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-eastport) · [대포항 제1주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-daepobay) · [라마다와 카시아](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-daepostay) · [시청과 의회](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-council) · [영랑호리조트](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=9#coast-yeongtower)

**속초 둘러보기 → 아파트 29개 단지 · 배치도**에서 26곳으로 이동하거나 입주 예정 한 곳과 지도 밖 두 곳의 배치도를 펼칠 수 있습니다. 118동 중 102동은 새로 만든 근사 모형입니다. 주차선과 차량은 모형용이며 실제 개방 여부와 빈자리는 안내하지 않습니다.

## 미니 속초 8판에서 바로 보기

[주차 따라가기](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=8#coast-parking) · [시장 대형주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=8#coast-marketpark) · [속초해수욕장 제1주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=8#coast-beach1) · [제2주차장](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=8#coast-beach2) · [누적 검수 대장](AUDIT.md)

**속초 둘러보기 → 관광지 주차장 → 주차 따라가기**를 누르면 주황색 승용차가 제2주차장 차단기 앞에서 기다린 뒤 빈 구획에 주차하고 후진해 출구로 나간다. 화면의 차와 차단기 동작은 모의 주행이다. 표시한 구획 수는 실제 수용 대수와 다르다. 실시간 빈자리와 길 안내는 제공하지 않는다.

| 판독 근거 | 바로가기 주소 끝에 붙이는 값 | 화면 |
| --- | --- | --- |
| [시장](market8.md) | `#coast-marketpark` · `#coast-marketgate` · `#coast-marketbus` | 주차동, 수복로 정문, 서쪽 버스 주차장 |
| [해변](beach8.md) | `#coast-beach1` · `#coast-beach2` · `#coast-parking` | 제1·2 주차장과 제2주차장 따라가기 |
| [남쪽](south8.md) | `#coast-onjeong` · `#coast-mart` · `#coast-ssari` | 대광로제비앙 북쪽 도로, 상가, 싸리재길 |
| [북쪽](north8.md) | `#coast-hutees` · `#coast-terminalrear` · `#coast-alley105` | 동명휴티스, 터미널 남쪽, 번영로105번길 |

아파트 주차장은 단지 묘사에만 사용한다. 도로와 건물 본체의 평면 겹침은 [20개 구역](coverage/README.md)에서 중복을 제외해 163동에서 80동으로 줄었다. 67동은 본체를 유지했고 16동은 표시를 보류했다. 아래의 이전 판 링크도 현재 배포된 지도를 연다.

## 미니 속초 7판에서 바로 보기

[떡밭재로1길](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=7#coast-factbridge) · [체스터톤스와 렌더링 속도](https://sokcho-seasons.nearbyclove128.chatgpt.site/?v=7&fps=1#coast-expohotel) · [누적 검수 대장](AUDIT.md)

**속초 둘러보기**에서 교량과 호텔, 골목길을 선택합니다. 주소의 물음표 뒤에 `fps=1`을 붙이거나 키보드 F를 누르면 현재 기기의 렌더링 방식과 최근 프레임 시간, 캐시 사용률이 나옵니다. 일시정지나 250ms 초과 간격에서는 표시가 초기화됩니다. 장시간 끊김 횟수는 별도로 측정해야 합니다.

| 화면 | 주소 끝에 붙이는 값 | 대조한 내용 |
| --- | --- | --- |
| [동해고속도로 하부](fact7.md) | `#coast-factbridge` | 고속도로 교량과 떡밭재로1길, 서쪽 신호 교차로 |
| [방축길 삼거리](fact7.md) | `#coast-fact` | 농공단지1길 남쪽 굽이와 저수지 방면 갈림길 |
| [체스터톤스](expo7.md) | `#coast-expohotel` | 네 동의 추정 외곽과 진입로, 중정 |
| [엑스포1교](expo7.md) | `#coast-expobridge` | 상판과 보행로, 철새길 접속부 |
| [엑스포로](expo7.md) | `#coast-expojunction` | 호수공원 접근로와 횡단보도 |
| [중앙로](cheong7.md) | `#coast-clinic` | 내과와 인접 골목 |
| [번영로31번길](cheong7.md) | `#coast-gongbang` | 공방 앞 굽이와 삼거리 |
| [영랑로](terminal7.md) | `#coast-terminalalley` | 터미널 뒤 담장 사이 통로와 점포 |

공용 엔진은 noztosky의 [PR #9](https://github.com/superedbull/KRmini/pull/9) 변경 이력과 6판을 통합했습니다. 지상 시야의 Hi-Z 가림 제거는 누락을 재현해 끈 상태입니다. [회귀 검사와 측정 한계](../docs/ENGINE_NG7.md)를 확인하세요. 지역별 지도 자료와 건물·도로 보정은 속초 디렉터리에서 관리합니다.

## 미니 속초 6판에서 바로 보기

**속초 둘러보기**에서 아래 지점을 선택하거나 주소 끝에 바로가기를 붙입니다. [검수 현황과 남은 구간](AUDIT.md)에 5판과 같은 범위의 전후 측정값을 기록했습니다.

| 지도와 거리뷰 대조 기록 | 바로가기 | 바뀐 모습 |
| --- | --- | --- |
| [교동과 수복로](west6.md) | `#coast-gyodong` · `#coast-subok` | 교동사거리의 굽은 본선, 우회전 차로와 분홍·녹색 유도선, 이화빌딩과 뉴욕제과 |
| [조양로](joy6.md) | `#coast-joyroad` | 부영2단지 앞 왕복 4차로와 엇갈린 접속로, 201동 외벽과 상가 간판 |
| [청학동 안쪽](blocks6.md) | `#coast-cheonghak2` · `#coast-by53` | 옹벽과 점포 사이의 삼거리, 계단 옆 굽은 골목과 주차장 |
| [청초호반로](lake6.md) · [중앙로108번길](east6.md) | `#coast-lake` · `#coast-lakeeast` · `#coast-carpark` | 씨크루즈호텔 앞과 호숫가 이면도로, 주차 통로와 정산기 |
| [번영로와 영랑교](north6.md) | `#coast-by` · `#coast-dong` · `#coast-yeongrang` · `#coast-yrsea` | 운동장오거리에서 동명동까지 이어지는 굽이와 교회 외벽, 영랑교 남쪽 차도와 정류장 |
| [중앙로 북단](lake6.md) | `#coast-border` | 버리깨길 입구의 횡단보도와 신호, 차단 울타리와 용촌길 쪽 편의점 |

## 미니 속초 5판에서 바로 보기

[검수 현황](AUDIT.md) · [5판 도로 대조 기록](ROADS5.md) · [4판 도로와 건물](ROAD_REVIEW.md) · [속초 마스터 프롬프트](MASTER_PROMPT.md) · [양끝 작업 배정](CORRIDORS.md)

첫 일곱 장소는 **속초 둘러보기 → 청대로에서 청초호까지**에 있다. 다음 다섯 곳은 **도심 산책**에서 찾을 수 있다. 메뉴에서 장소를 선택하거나 주소 끝에 아래 코드를 붙인다. 해변을 선택하면 계절별 아침 시각으로 이동한다. 일시 정지와 시각 조절은 아래 도구에서 할 수 있다.

| 장소 | 바로가기 | 관찰 지점 |
| --- | --- | --- |
| 청대로 대광로제비앙 | `#coast-daegwang` | 중앙 녹지, 양쪽 분기와 아파트 접근로 |
| 온천로 소야교사거리 | `#coast-soya` | 교량, 신호와 5차로 접근부 |
| 청학로 대명맨션 | `#coast-cheonghak` | 번영로부터 수복로와 중앙로까지 |
| 청학가로사거리 | `#coast-rodeo` | 설악 로데오거리 입구 아치와 점포 |
| 아바이마을 | `#coast-abai` | 금강대교, 진출입 램프와 항만 진입로 |
| 청초호 부두 | `#coast-quay` | 부두의 콘크리트 포장, 동쪽 진입로와 주차 열 |
| 청초호반로 이마트 | `#coast-emart` | 이마트 속초점 정면과 사거리 |
| 청대로 설악빌리지 앞 | `#coast-cheongdae` | 왕복 6차로, 분리대, 옹벽과 가로수 |
| 법원사거리 | `#coast-court` | 수복로와 법대로의 접속, 장안로 횡단보도와 신호 |
| 법대로 인트레빌하버뷰 | `#coast-harbour` | 주거동과 낮은 쪽 상가, 법원 쪽 보도 |
| 우렁4길 | `#coast-ureong` | 수복로 진입부의 굽은 차도와 옆 건물 |
| 조양동 효성해링턴플레이스 | `#coast-joyang` | 101~106동과 양쪽 진입로, 내부 순환로 |
| 아침 윤슬과 파도 | `#coast-waves` | 동해의 햇빛 반사와 해변으로 이동하는 포말 |
| 대포항길 | `#coast-port` | 왕복 4차로, 붉은 횡단보도와 남쪽 진입로 |
| 대포항길 남측 | `#coast-frontage` | 진희회집과 건어물 할인마트 |
| 대포항길 북측 | `#coast-north` | 대흥 건어물과 옆 건물의 곡면 창, 수조 |
| 청호동 교차로 | `#coast-approach` | 설악금강대교로의 유도선과 중앙 분리시설 |
| 설악금강대교로 58 | `#coast-seafood` | 두 음식점의 간판과 북측 주차장 |

왼쪽 아래 **속초 둘러보기**를 엽니다. **움직이는 바다와 거리**에서 돌고래 무리, 파도 타기, 유람선, 깃발 관광단을 선택하면 해당 대상을 카메라가 따라갑니다. 지도를 직접 움직이거나 다른 장소를 선택하면 따라가기가 끝납니다. **속초 랜드마크**에는 아래 아홉 곳이 있습니다. 이름으로 검색하거나 파일 주소 끝에 표의 바로가기를 붙여도 됩니다.

| 분류 | 장소 | 바로가기 | 사진·지도와 대조해 표현한 부분 |
| --- | --- | --- | --- |
| 관광지 | 엑스포타워 | `#coast-tower` | 은색 가로띠의 비틀림, 유리 전망층, 원추형 지붕 |
| 관공서 | 속초시청 본관 | `#coast-cityhall` | 동쪽 정면의 17칸 창과 붉은 창틀, 유리 현관과 경사로 |
| 호텔 | 씨크루즈호텔 속초 | `#coast-hotel` | 청초호반로 쪽 흰색 대각 외벽, 돛 모양 상부 |
| 리조트 | 롯데리조트속초 | `#coast-lotte` | 중정을 감싼 객실동, 원형 유리실과 수영장 |
| 리조트 | 영랑호리조트 | `#coast-resort` | 타워동 객실 열과 원형 전망층, 동쪽 현관 |
| 맛집 | 만석닭강정 엑스포점 | `#coast-chicken` | 유리 모서리, 사선 패널, 파란 차양과 옥상 간판 |
| 프랜차이즈 | 스타벅스 속초DT | `#coast-coffee` | 돌출 테라스, 난간, 연속 유리창과 벽면 간판 |
| 기념물 | 참전기념탑 | `#coast-memorial` | 원형 구조물과 명판 두 면, 기단과 깃대 |
| 관광지 | 설악항 등대 | `#coast-beacon` | 붉은 팔각 탑, 난간과 스키점프대 형상 |

각 모형은 공개 사진과 등록 자료를 바탕으로 만든 3D 근사입니다. 촬영일이 불명확한 사진, 가려진 면, 실제와 차이가 있을 수 있는 위치 및 치수는 [판독 기록](observations.json)에 남겼습니다. 롯데리조트속초 본관은 이 지도에 수록된 건물 외곽이 없어 항공사진과 접근 도로로 배치를 추정했습니다. 본관과 겹치는 소형 외곽 두 개는 일반 모형 표시를 생략했습니다. 건물 원자료, 상가 원자료와 등록 건수는 그대로입니다.

| 움직임 | 바로가기 | 구성 |
| --- | --- | --- |
| 돌고래 무리 | `#coast-dolphins` | 다섯 무리에서 세 마리씩 시차를 두고 뛰어오릅니다. |
| 파도 타기 | `#coast-surf` | 속초해수욕장 앞 다섯 명이 파도를 타고 엎드려 노를 저어 돌아옵니다. |
| 유람선 | `#coast-cruise` | 유람선 2척, 요트 4척, 어선 4척 중 첫 유람선을 따라갑니다. |
| 깃발 관광단 | `#coast-guide` | 동해대로 동쪽 보도에서 빨간 깃발을 든 인솔자와 관광객 7명이 걷습니다. |

지도 시간의 정지·배속이 네 장면에 함께 적용됩니다. 수면과 보도를 기준으로 만든 연출입니다. 실제 목격·운항 정보, 수상 안전 구역 또는 관광 일정으로 사용할 수 없습니다.

## 익산 엔진과 통합한 범위

[PR #3](https://github.com/superedbull/KRmini/pull/3) 병합판 `37d9964`를 기준으로 [8단계 최적화](../docs/ENGINE_OPTIMIZATION.md)를 공유합니다. 렌더링 셰이더와 그림자 버퍼 분리, 나무·차량 인스턴싱, 시야 밖 객체 제외, 외벽 분할 생성, 노면과 하늘 캐시, 프레임별 업로드 예산이 포함됩니다. 지역별 지도는 같은 공용 소스에 각 지역의 건물·도로·고도·물 영역을 연결합니다. 익산 전용 건물 번호, 도색 자료, 도로 보정값, 철도와 지하차도 좌표는 강원 지도에 적용하지 않습니다.

- **둘러보기**에서 속초 8경을 포함한 20개 명소를 선택하거나 이름으로 검색합니다. 도로 300개 목록에는 동네별 이면도로 묶음도 포함됩니다. 도로를 선택한 뒤 양쪽·왼쪽·오른쪽을 전환하고 화살표로 다음 외벽을 봅니다. 근접도에 따른 연결은 주소 일치를 보장하지 않습니다.
- **아파트와 학교**에서 동별 외벽과 옥상을 열 수 있습니다. 속초 학교 18개 보기 지점은 같은 지번에서 이름을 확인한 교육시설 건물 묶음입니다. 실제 학교 경계와 운동장 크기는 별도 확인이 필요합니다. 축구장의 위치와 회전은 OpenStreetMap 자료를 이용하며 선과 골대 규격은 모형입니다.
- **도로와 교량**에서 노면 표시와 차량은 구간별 차로 수와 화면 폭을 함께 사용합니다. 설악대교와 금강대교의 상판 높이를 산책과 차량에 적용하고 상판 아래 중복 노면을 제외했습니다. 건물 외곽과 겹치는 차량·보행자·반려견은 겹친 순간에만 숨깁니다. 원본 좌표는 보존하고 실사 자료를 대조한 표시 보정은 4판 검수 기록에 남깁니다.
- **지형과 물**은 화면에 그리는 삼각형에서 높이를 계산합니다. 해안과 호수는 수면 격자로 구분하고 물 가까이 있는 지붕과 나무의 반영을 계산합니다. 강의 실제 유속과 유향은 미확인입니다. 지도 타일이 늦게 도착해도 정지 화면의 노면을 다시 그립니다.
- **[양방향 검수 대장](AUDIT.md)** 에서 원선별 중첩 후보와 실제 판독 기록을 구분합니다. 속초의 건물 21,506개와 5,540구간을 수록했습니다. 9판까지 건물 303건, 도로 방향별 214건, 격자 11건을 판독해 일부확인 또는 재검토로 기록했습니다.

## 실행하기

Node.js 24로 확인했습니다. 루트 안내에 따라 `web`만 받았다면 저장소에서 `git sparse-checkout add sokcho yangyang hajodae ganseong geojin inje yongdae`를 먼저 실행합니다. 아래 명령은 키 없이 실행할 수 있습니다.

```sh
node sokcho/build.cjs
node sokcho/check.cjs
node --test sokcho/test.cjs sokcho/*.test.cjs tests/engine-pavement.cjs
node sokcho/audit.cjs --all
```

검사는 지형 높이, 명소 검색과 PC·모바일 이름표, 도로 양쪽 탐색, 학교·아파트 시점, 차량 위치, 지도별 출처를 확인합니다. 속초에서는 44개 시점과 13,680개 이동 표본의 수면·보도 범위, 장면 정지와 따라가기 해제도 확인합니다. 키를 넣어도 검사에서 타일 이미지는 모의 객체로 대체합니다. 실제 서비스 응답과 GPU 성능은 브라우저에서 따로 확인합니다. 주소 뒤에 `?benchmark=quick`을 붙이면 동작별 24프레임을 측정합니다. `?benchmark=fhd`는 1920×1080에서 180프레임씩 측정합니다. 익산 운영판에서 측정한 값은 이 지도의 성능과 구분합니다.

양양 지도를 V-World 기본지도로 여는 예입니다.

```sh
VWORLD_API_KEY=발급받은_키 node sokcho/build.cjs yangyang
node sokcho/check.cjs yangyang
```

지역 이름을 생략하면 속초입니다. PowerShell에서는 `$env:VWORLD_API_KEY='발급받은_키'`를 먼저 실행합니다. 결과는 `<이름>/dist/index.html` 한 파일입니다. 키는 [V-World](https://www.vworld.kr/)에서 발급받습니다.

- **완성된 `dist/index.html`에는 키가 들어 있습니다.** Git에서는 제외되지만, 파일을 다른 사람에게 주거나 웹에 올리면 키도 공개됩니다. 공개할 때는 V-World에서 사용 도메인을 제한한 키를 쓰세요.
- 키 없이 빌드하면 직접 가공한 간이 지표면 위에 도로를 그립니다.
- 지도 타일은 볼 때마다 V-World에서 불러오며 저장소에는 넣지 않습니다.
- 주소 끝에 `#view-7`처럼 경관 번호를 붙이면 그 경관에서 시작합니다.

## 자료 다시 만들기

소스 자료를 새로 가공할 때 희소 체크아웃에서는 `git sparse-checkout add tools gangwon jeonbuk`도 실행합니다. 속초는 강원 건물 ZIP을 사용하며 다른 지역의 건물 변환에는 전북 자료의 코드표도 필요합니다. 저장된 지도를 실행할 때는 이 단계가 필요 없습니다.

```sh
python -m pip install "shapely>=2.1" numpy scipy rasterio pillow pyproj
python sokcho/fetch.py yangyang      # VWORLD_API_KEY 필요, raw/yangyang에 저장
python sokcho/prepare.py yangyang    # yangyang/data 생성
python sokcho/roofs.py yangyang      # VWORLD_API_KEY 필요, 지붕 색과 형태
```

상가 CSV는 [소상공인시장진흥공단](https://www.data.go.kr/data/15083033/fileData.do) 2026년 9월 강원 파일에서 속초시·고성군·양양군·인제군 행을 골라 `raw/gangwon_stores.csv`(UTF-8)로 저장합니다. 속초 건물은 [gangwon](../gangwon/README.md)의 ZIP에서 읽고, 나머지 지역은 `fetch.py`가 지도 범위만큼 V-World에서 받습니다.

새 지역은 `<이름>/region.json`에 `bbox`(서·남·동·북 경위도), 시군 이름과 코드, 바다 쪽 한 점(`sea`, 내륙이면 생략), 명소(`sights`)를 적고 위 순서로 실행합니다.

## 자료와 추정

V-World를 우선 사용하고, V-World에서 받지 못한 항목만 다른 자료로 채웠습니다.

| 항목 | 출처 |
| --- | --- |
| 바탕 지도, 건물, 도로 중심선·차로·폭, 도로 이름, 해안선, 도시계획 공원, 명소 좌표 | V-World |
| 지붕 색과 지붕 형태 | V-World 항공사진에서 건물마다 읽은 값 |
| 호수와 항구 수로 윤곽, 숲, 해변, 정류장, 신호등, 일부 명소 위치 | OpenStreetMap(ODbL 1.0) |
| 상가 | 소상공인시장진흥공단 2026-09-30 |
| 지형, 먼 산 능선 | Copernicus DEM GLO-30 |

- **V-World에 자료가 없는 곳:** 북위 38.4도 이북은 도로 중심선이, 38.35도 이북은 해안선이 없거나 끊겨 있습니다. 거진은 도로와 해안선을, 간성은 해안선을 OpenStreetMap으로 대체했습니다. 거진의 도로 폭은 차로 수로 추정했습니다.
- **항공사진이 없는 곳:** 북위 38.3도 이북은 항공사진 타일이 없습니다. 거진 전체와 간성 대부분은 지붕 색과 형태를 속초의 같은 유형·층수 건물에서 무작위로 빌렸습니다. 실제 지붕과 다릅니다.
- **건물 높이:** 표의 '높이·층수 등록'은 둘 다 등록값인 건물입니다. 한쪽만 등록된 건물은 나머지를 추정했고, '둘 다 추정'은 용도·면적·상가 층 정보로 정했습니다. 출처 코드는 [기여 안내](../CONTRIBUTING.md)의 배열 6번 칸에 있습니다.
- **지붕:** 항공사진에서 건물 안쪽의 평균색을 읽어 72색 이하로 묶었습니다. 사진이 뿌옇기 때문에 뚜렷한 색은 채도를 높이고 옅은 색은 회색으로 두었습니다. 2층 이하이고 윤곽이 직사각형에 가까운 건물 중, 지붕 양쪽의 밝기가 다르거나 파랑·주황 계열인 건물을 경사 지붕으로 그렸습니다. 이 판정과 용마루 방향·높이는 추정이며, 그늘이나 옥상 시설 때문에 틀린 건물이 있습니다. 항공사진 타일은 저장소에 넣지 않습니다.
- **도로 색:** 등록 중심선과 폭을 바탕으로 아스팔트, 차선, 횡단보도를 그립니다. 일부 넓은 구간은 [화면 폭 계산 기준](AUDIT.md)에 따라 표시 폭을 줄입니다. 차선과 횡단보도의 위치는 추정입니다. 기본 도로 자료에는 폭 4 m 미만 도로가 빠집니다. 속초는 일반 도로와 교차로의 아스팔트 기본색을 통일했습니다. 자동차전용도로는 속초에서 노면만 복원하고 다른 지역의 도색과 차량 시뮬레이션은 이전과 동일하게 유지합니다.
- **제외한 도형:** 8 m² 미만이거나 범위 경계에 걸친 건물은 뺐습니다.
- **지형:** 표면 모형에서 건물 자리를 주변 지면으로 메웠습니다. 바다는 0 m, 호수는 수면 안 격자의 낮은 값 하나로 평평하게 맞췄습니다(영랑호 0.5 m, 송지호 0.5 m, 화진포호 0.1 m). 강은 지형 경사를 그대로 둡니다. 지도 표고와 비교하면 다음과 같습니다.

| 지점 | 지도 | 표고(m) | 모형(m) |
| --- | --- | ---: | ---: |
| 청대산 | 속초 | 231.9 | 227.6 |
| 국사봉 | 속초 | 83.6 | 75.7 |
| 대포산 | 속초 | 72 | 66.5 |
| 노적봉 | 속초 | 42 | 41.0 |
| 낙산 | 양양 | 78.5 | 67.4 |
| 동두산 | 양양 | 79.2 | 77.9 |
| 남산 | 하조대 | 101.6 | 97.0 |
| 고성산 | 간성 | 297 | 296.3 |
| 한양봉 | 인제 | 548 | 539.7 |
| 도로봉 | 용대 | 827 | 821.9 |

속초 외 지점의 표고는 OpenStreetMap 값입니다.

- **8경:** 속초는 [속초시 관광 누리집](https://www.sokcho.go.kr/ct/tour/visual/eightview)의 여덟 곳을 순서대로 표시합니다. 다른 지도는 범위 안에 있는 곳만 번호를 붙였습니다.
  - 양양: 군 관광 누리집에서 번호를 확인한 남대천(1경)과 낙산사 의상대(8경). 누리집 표기는 '양양 10경'이며 전체 목록은 확인하지 못했습니다.
  - 간성·거진: 송지호(7경), 화진포(3경). 고성군 관광포털의 목록을 검색 요약으로만 확인했습니다.
  - 인제·용대: 합강정(8경), 백담사(7경). 군 공식 자료가 아닌 인제로컬투어의 목록입니다.
- **추정한 모형:** 명소 모형의 크기와 형태, 속초 설악대교·금강대교의 상판 높이와 아치, 외벽 색, 가로수, 신호 주기, 차량과 보행자. 엑스포타워 높이 73.4 m는 등록값입니다.
- **명소 위치:** V-World 검색에서 찾지 못한 곳은 OpenStreetMap을 참고했고 지도의 명소 설명에 적었습니다. 속초 외옹치는 곶의 중앙 부근, 양양 남대천은 하구 습지에 표시했습니다.
