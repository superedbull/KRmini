"""Street view options in the Iksan map."""
def markup(src):
    btn='<button id="tripClose"'
    assert src.count(btn)==1
    src=src.replace(btn,'<button id="lens36" hidden>눈높이</button>'+btn)
    src=src.replace('#roadStep #sideFilter{','''#roadStep #lens36{font-size:12px;font-weight:700;min-width:52px;background:#155f55;color:#fff}
 #roadStep #lens36[aria-pressed="true"]{background:#e4f0eb;color:#164b40}
 #roadStep #sideFilter{''',1)
    for name in ['bus','roster','stops','gaps','front-sides']:
        key='audit/'+name+'35.csv'
        assert src.count(key)==1,key
        src=src.replace(key,'audit/'+name+'36.csv')
    heading='<h3>상가 앞에서 걷기</h3>'
    assert src.count(heading)==1
    src=src.replace(heading,'''<h3>거리에서 둘러보기</h3>
<div class="modes">
<button data-front="front-222-8">서동로30길 7<small>군산순대국 · 목재 외벽</small></button>
<button data-front="front-222-2">서동로30길 4<small>백세건강원 · 막걸리나라</small></button>
<button data-front="front-149-26">어양동 651-1<small>병천 황토방 순대</small></button>
<button data-front="coach-yard">터미널 전경<small>승차장과 주차장</small></button>
<button data-front="coach-platform">승차장에서 걷기<small>고속버스 4대</small></button>
<button data-front="coach-parking">주차장에서 걷기<small>고속버스 5대</small></button>
</div>'''+heading)
    for link,tail in [('원광대병원·어양공원 구간</a>','<a href="../audit/sections36.csv" download>부송데시앙 구간</a>'),
                      ('도로 양쪽 검수 대장</a>','<a href="../audit/front36.csv" download>외관 반영 내역</a> · <a href="../audit/pairs36.csv" download>건물 중복 후보</a> · <a href="../audit/pavement36.csv" download>도로 겹침 후보</a>')]:
        assert src.count(link)==1
        src=src.replace(link,link+' · '+tail)
    return src
