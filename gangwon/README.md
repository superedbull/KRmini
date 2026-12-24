# 강원 건물 자료

속초시(51210) 건물 29,855건입니다. V-World의 GIS건물통합정보 WFS에서 2026년 12월 18일에 받아 전북 묶음과 같은 SHP 구조(A0–A28, EPSG:5186, CP949)로 저장했습니다. 좌표와 속성값은 받은 그대로입니다. 등록 층수가 있는 건물은 12,839건, 등록 높이가 있는 건물은 6,353건이며 나머지는 비어 있습니다.

- [index.json](index.json) · 파일 크기, SHA-256, 건수
- [regions.csv](regions.csv) · 법정동 13곳의 코드와 건수

```sh
python tools/verify_jeonbuk.py --root gangwon
python tools/region.py --root gangwon 51210 --name 동명동 --list
```

다시 받으려면 `VWORLD_API_KEY` 환경 변수를 설정하고 `python tools/fetch_vworld.py 51210 --out build/gangwon`을 실행합니다. 키는 파일에 저장되지 않습니다.

출처: 국토교통부 GIS건물통합정보, [V-World](https://www.vworld.kr/) 제공.
