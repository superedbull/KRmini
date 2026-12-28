# 미니 익산·속초 버스 경로 변환

2026년 12월 28일판에 사용한 정류장, 번호 목록, 노선별 집계와 도로 연결 코드를 담았다. 원본 웹 페이지, 공개 시간표 파일, 대형 도로 데이터, 접속 정보는 포함하지 않았다. 새 시각 자료를 받지 않아도 검토한 입력을 다시 변환할 수 있다.

## 실행

준비물은 Python 3.10 이상, NumPy, SciPy, Node.js 18 이상과 본 프로젝트의 신뢰할 수 있는 배포용 지도 스크립트다. 지도 변환기는 기존 렌더러를 실행하여 도로망을 읽으므로 외부에서 받은 임의의 스크립트를 넣지 않는다. 아래 명령의 지도 경로는 가지고 있는 지도 파일 경로로 바꾼다. 결과 경로는 아직 없는 폴더를 지정한다.

```sh
python3 rebuild.py iksan /path/to/dist/maps/iksan.js result-iksan
python3 rebuild.py sokcho /path/to/dist/maps/sokcho.js result-sokcho
```

- 각 도시의 `input.json.gz`는 가공한 정류장·좌표 입력이다. `catalog.json`은 검토한 기준 목록이다. 입력은 자동 갱신되지 않는다.
- `probe.cjs`는 익산의 paintedRoads52 또는 속초의 fineRoads와 좌표 기준을 임시 파일로 읽는다. `geo.py`는 정류장을 지도 좌표로 변환하고 `match.py`는 차도로 연결한다. `audit.py`는 순번, ID, 거리, 경계와 직전 도로 역행을 확인한다.
- `routes25.json`에는 주행 구간별 번호, ID, 출발·도착 표시, 도로 중심선 좌표, 도로 ID, 폭, 정류장 목록이 있다. stops 한 행의 네 항목은 시작점부터의 누적 거리(m), 이름, 정류장 ID, 원자료 순번이다. 입력 순번은 1부터 시작한다.
- `stops25.json`은 기준 경유 순서다. `bus25.csv`는 번호 또는 자료 ID별 집계, `gaps25.csv`는 경계와 짧은 구간을 제외한 누락 내역이다. 검토한 CSV와 다시 변환한 결과가 다르면 원인과 지도를 확인한다.
- 익산 시내버스 번호는 [익산시 2026년 동계방학기간 시내버스 일부 운휴 안내](https://www.iksan.go.kr/town/board/post/view.do?boardUid=ff8080819a57232e019a582b3f2e0482&postUid=4028a611a27f09a801a29b640ad2338f)에 첨부된 11월 1일 시간표의 실제 운행 행을 사용했다. 정류장 순서는 [타고버스](https://tagobus.com/city/35030), 위치는 [정류장 정보](https://trans.minmins.kr/bus-stop.php?city=35030&id=ISB308001084)를 참고했다.
- 속초는 [속초시 버스정보시스템](https://bis.sokcho.go.kr/schedule)과 [속초시 대중교통정보](https://sokcho-pti.kr/index.php?mp=m2_4_5)를 대조했다. 두 도시의 근거, 추정 방식, 제외 건수는 각 폴더의 `AUDIT.md`에 적었다.
