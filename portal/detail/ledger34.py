"""Add four point-of-view bookmarks to the Iksan menu."""
def markup(src):
    for name in ['bus','roster','stops','gaps','front-sides']:
        key='audit/'+name+'33.csv'
        assert src.count(key)==1,key
        src=src.replace(key,'audit/'+name+'34.csv')
    link='부평·모현동 구간</a>'
    assert src.count(link)==1
    src=src.replace(link,link+' · <a href="../audit/sections34.csv" download>쌍방울·부송동·종합경기장 구간</a>')
    key='</div><h3>바로 가기</h3><div id="visits">'
    assert src.count(key)==1
    from pathlib import Path
    base=Path(__file__).parent
    assert src.count('<div id="rideHint25"')==1
    src=src.replace('</head>','<style>\n'+(base/'drive34.css').read_text()+'</style></head>')
    src=src.replace('<div id="rideHint25"',(base/'drive34.html').read_text()+'<div id="rideHint25"')
    item='<button data-mode="ride">'
    assert src.count(item)==1
    src=src.replace(item,'''<button data-car="drive">직접 운전<small>락로보틱스 람보르기니 · 방향키</small></button>
<button data-car="rock">자동 추월<small>무왕로를 달리는 슈퍼카</small></button>
<button data-car="crowd">길가의 반응<small>차를 보고 박수와 사진 촬영</small></button>
'''+item)
    return src.replace(key,'''</div><h3>영등동의 하루</h3>
<div class="modes">
<button data-life="skate">인라인 타기<small>영등시민공원 트랙</small></button>
<button data-life="bench">벤치에서<small>나란히 앉아 이야기하기</small></button>
<button data-life="coffee">카페 앞에서<small>잠시 멈춰 커피 한 모금</small></button>
<button data-life="shop">장을 보고<small>쇼핑백을 들고 걷기</small></button>
</div><h3>차종별 따라가기</h3>
<div class="modes">
<button data-car="mini">경차<small>짧은 차체</small></button>
<button data-car="suv">SUV<small>높은 차체</small></button>
<button data-car="sedan">세단<small>도심 주행</small></button>
<button data-car="sport">스포츠카<small>낮은 쿠페</small></button>
'''+key)
