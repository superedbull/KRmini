"""Point Iksan map downloads to the latest cumulative audit."""
def markup(src):
    for name in ['bus','roster','stops','gaps','front-sides']:
        key='audit/'+name+'34.csv'
        assert src.count(key)==1,key
        src=src.replace(key,'audit/'+name+'35.csv')
    heading='<h3>영등동의 하루</h3>'
    assert src.count(heading)==1
    src=src.replace(heading,'''<h3>상가 앞에서 걷기</h3>
<div class="modes">
<button data-street="seodong140">서동로 140<small>요아정 · 줄무늬 차양</small></button>
<button data-street="seodong143">서동로 143<small>탐라 왕족발·보쌈</small></button>
<button data-street="iksan309">익산대로 309<small>종합철물 앞</small></button>
<button data-street="jungang33">중앙로33길 1<small>디저트39 · 모서리 입구</small></button>
</div>'''+heading)
    link='쌍방울·부송동·종합경기장 구간</a>'
    assert src.count(link)==1
    return src.replace(link,link+' · <a href="../audit/sections35.csv" download>원광대병원·어양공원 구간</a>')
