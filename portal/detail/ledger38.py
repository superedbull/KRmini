"""Expose the comparison, wall search and updated audit registers."""
def markup(src):
    def once(old,new):
        nonlocal src
        assert src.count(old)==1,old
        src=src.replace(old,new)
    for key in ['bus','roster','gaps','stops','front-sides','front','pairs','pavement']:
        once('audit/'+key+'37.csv','audit/'+key+'38.csv')
    end='31번 터미널 구간</a>'
    once(end,end+' · <a href="../audit/sections38.csv" download>부영3차 구간</a>')
    label='<h3>익산 37판에서 달라진 거리</h3>'
    once(label,'''<h3>익산 38판에서 달라진 거리</h3>
<p><a href="../audit/changes38.html" target="_blank" rel="noopener">37판과 38판 같은 시점에서 비교하기 ↗</a><br>
<a href="../audit/walls38.html" target="_blank" rel="noopener">도로 양쪽 외벽 39,876면 검색 ↗</a></p>
<div class="modes">
<button data-front="lane38">신용동 480<small>골목 폭과 위치</small></button>
<button data-front="pyeong38">평동로3길<small>차도 연결</small></button>
<button data-front="front-0-289">무왕로<small>원광새마을금고</small></button>
<button data-front="front-206-28">서동로8길<small>미성전기</small></button>
</div>'''+label)
    return src
