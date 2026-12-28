"""Link the street comparison and current registers from the Iksan drawer."""
def markup(src):
    def once(old,new):
        nonlocal src
        assert src.count(old)==1,old
        src=src.replace(old,new)
    for key in ['bus','roster','gaps','stops','front-sides','front','pairs','pavement']:
        once('audit/'+key+'36.csv','audit/'+key+'37.csv')
    end='부송데시앙 구간</a>'
    once(end,end+' · <a href="../audit/sections37.csv" download>31번 터미널 구간</a>')
    label='<h3>거리에서 둘러보기</h3>'
    once(label,'''<h3>익산 37판에서 달라진 거리</h3>
<p><a href="../audit/changes37.html" target="_blank" rel="noopener">36판과 37판 같은 시점에서 비교하기 ↗</a></p>
<div class="modes">
<button data-front="jungang37">중앙로5길<small>선화로 진입부</small></button>
<button data-front="front-0-328">무왕로 1109<small>라이프워크</small></button>
<button data-front="front-0-294">무왕로 상가<small>올리브영</small></button>
<button data-front="front-199-133">마동 상가<small>창대환경</small></button>
</div>'''+label)
    return src
