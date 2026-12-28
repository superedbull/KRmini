"""Iksan's downloadable CSVs and in-scene navigation."""
def markup(src):
    for name in ['bus','roster','stops','gaps','front-sides']:
        key='audit/'+name+'32.csv'
        assert src.count(key)==1,key
        src=src.replace(key,'audit/'+name+'33.csv')
    link='선화로·군익로 구간</a>'
    assert src.count(link)==1
    src=src.replace(link,link+' · <a href="../audit/sections33.csv" download>부평·모현동 구간</a>')
    key='</div><h3>바로 가기</h3><div id="visits">'
    assert src.count(key)==1
    return src.replace(key,'''</div><h3>중앙체육공원의 하루</h3>
<div class="modes">
<button data-life="aero">야외 에어로빅<small>잔디밭에서 함께 운동</small></button>
<button data-life="bike">자전거와 러너<small>산책길 따라가기</small></button>
<button data-life="family">가족 나들이<small>유모차와 아이</small></button>
<button data-life="walk">공원 산책<small>느긋한 걸음</small></button>
<button data-life="dress">나들이 옷차림<small>드레스와 발걸음</small></button>
<button data-life="phone">휴대폰 확인<small>시선과 손동작</small></button>
'''+key)
