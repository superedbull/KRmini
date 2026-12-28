# 익산대로 아파트 5동 옥상 색 대조

대장상의 위치, 동명과 배치, 항공영상에서 식별되는 지붕 윤곽을 함께 대조했다. 5동 모두 기존 높이와 지붕 형태, 옥탑, 겨울 눈 색을 유지했다. 4동은 기존 항공 색 자료를 갱신했고, 창인 2동은 기존 공통색을 개별색으로 바꾸었다. 도로에서 보이는 외벽은 5동 모두 미검수다. 아래 j 번호는 건물을 찾는 도로 쪽 면이며 색을 변경한 부분은 각 동의 옥상이다.

|대장 링크|건물과 도로 쪽 면|지번·동|변경 전 색 → 변경 후 색|항공영상과 표본 중심 x, y|
|---|---|---|---|---|
|#road-322-276|B12366 j2|창인동2가 1-112 창인 5동|#6b9577 → #5d8184|[남쪽 묶음](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102991/223512) 72, 223|
|#road-322-281|B12372 j3|창인동2가 1-112 창인 6동|#6b9577 → #4f807a|같은 타일 101, 169|
|#road-322-285|B12368 j2|창인동2가 1-112 창인 7동|#6b9577 → #51817c|같은 타일 113, 108|
|#road-322-309|B12367 j2|창인동2가 1-112 창인 2동|#83a195 → #508178|[북쪽 묶음](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102990/223512) 159, 160|
|#road-322-382|B24319 j16|남중동 455-5 이화남중|#6c9f72 → #53a384|[남중동](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102986/223514) 62, 95|

Esri World Imagery 확대 단계 18, 256×256 타일 왼쪽 위가 (0,0)이다. 건물 중심은 고층부 사영과 그림자 때문에 지붕에서 벗어나기도 한다. 보이는 옥상 평면에서 옥탑과 가장자리를 피한 지점 주위 9×9픽셀을 뽑고 각 RGB 채널의 중앙값을 썼다. 5동은 푸른 회색, 6·7·2동은 청록색, 이화남중은 밝은 녹색으로 보인다. 촬영일·계절·광량과 그림자 영향을 분리할 수 없으므로 실제 도료나 최근 방수 공사 색으로 단정할 수 없다.

신축 단지 [오투그란데 102동](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102987/223514) #road-322-356 B36232 j1과 [중흥 퍼스트파크 108동](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102975/223516) #road-322-604 B36241 j8은 영상 속 건물 배치가 현재 지도와 달라 제외했다. [신동 358](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/102973/223516) #road-322-620 B28556 j2는 타일 경계와 도로 옆의 여러 소형 지붕이 겹쳐 확정하지 않았다.

검증은 tests/roof30.cjs에 29판의 건물 ID·지번·동명·기존 색과 적용 색을 대조하고 겨울 팔레트를 확인하도록 구성했다. 적용 전에는 --before 옵션을 넣고 각 단계에서 --cpu 옵션도 별도 실행한다.
