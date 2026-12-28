"""Build the portable 37/38 comparison from pairs of render38.cjs frames.

Run from the portal root with the image directory as the sole argument.
No web calls, external images or third-party JavaScript are needed to read it.
"""
import base64, csv, json, re, sys, zlib
from pathlib import Path

src = Path(sys.argv[1])
out = Path('dist/audit')
base = 'https://mini-korea.nearbyclove128.chatgpt.site'
code = Path('dist/maps/iksan.js').read_bytes()
crc = '%08x'%zlib.crc32(code)
assert 'iksan.js?v='+crc in Path('dist/maps/iksan.html').read_text()
link = base+'/maps/iksan?build='+crc+'#'
repo = 'https://github.com/superedbull/KRmini/blob/main/portal/audit/'

def rows(key, v):
    with (out/f'{key}{v}.csv').open(encoding='utf-8-sig') as f:
        return list(csv.reader(f))[1:]

for v, expected in [(37,(193,256,192,1415,136,20,20)),(38,(229,299,229,1345,131,20,19))]:
    f=rows('front',v)
    rd=rows('pavement','37-recheck' if v==37 else v)
    assert (len(set(r[7] for r in f)),len(f),sum(bool(r[12]) for r in f),len(rd),
            sum(int(r[6]) for r in rd),len(rows('pairs',v)),len(rows('gaps',v)))==expected
assert len({r[7] for r in f if r[0]=='38'})==37
assert [r[8] for r in rows('sections',38)]==['652.224','-13.347']
walls=rows('walls',38)
assert (len(walls),sum(r[6]=='3' for r in walls),sum(not r[6] for r in walls),sum(bool(r[12]) for r in walls))==(39876,24695,4931,229)
scenes = [
    ('front-206-28','','서동로8길 15-1 · 미성전기와 이공전기통신공사','검은 간판 하나로 표현했던 건물입니다. 미성전기 글씨는 왼쪽 유리에, 노란 간판은 그 위에 붙였습니다. 2층 오른쪽에는 작은 창이 있습니다.'),
    ('lane38','lane38','신용동 480 · 주택가 골목','건물 아래에 가려졌던 길을 오른쪽으로 옮겼습니다. 위쪽의 큰길에서 내려오는 골목을 따라가 보세요. 모형의 차도 폭은 5.68m에서 3.85m로 줄였습니다.'),
    ('front-0-293','','무왕로 1071 · 안경점과 약국','왼쪽 점포와 가운데 안경점, 오른쪽 약국의 간판을 나눴습니다. 약국 유리의 붉은 글씨와 2층 연두색 창을 반영했습니다.'),
    ('front-206-31','','서동로8길 17 · 붉은 타일집','아래층 왼쪽에 줄무늬 문이 있고 오른쪽에는 불투명 유리가 세 구획으로 나뉩니다. 위층은 창 네 칸에 밝은 테두리를 둘렀습니다.'),
    ('pyeong38','pyeong38','평동로3길 · 양쪽 건물 사이','길 한가운데를 따라가던 노란 선과 건물 모서리의 거리를 비교해 보세요. 도로 중심을 옮기고 폭을 5.68m에서 5.20m로 조절해 이 도로에서만 20쌍의 겹침을 해소했습니다.'),
    ('front-0-298','','무왕로 1078 · 우리은행과 LG U+','우리은행의 파란 간판 두 줄과 오른쪽 통신사 간판을 배치했습니다. 유리 아래 작은 글씨는 기존 점포 목록입니다. 현재 입점 여부는 확인하지 못했습니다.'),
    ('front-202-112','','서동로 56 · KCC 페인트','위아래 두 줄로 된 파란 간판과 흰 글자를 넣었습니다. 아래층은 흰 벽과 푸른 유리로 나눴습니다.'),
    ('dongsan38','dongsan38','동산동 513-4 일대 · 좁은 길의 합류부','아래에서 올라오는 길이 오른쪽 건물에 닿지 않게 폭과 방향을 바꿨습니다. 좁아진 구간에서 모의 차량 세 대는 가운데로 한 방향씩 주행합니다. 실제 일방통행 지정 여부는 미확인입니다.'),
]
def figure(key,v,title):
    pic=src/f'{v}-{key}.webp'
    raw=pic.read_bytes()
    assert raw[8:12]==b'WEBP'
    url='data:image/webp;base64,'+base64.b64encode(raw).decode()
    mark='이전' if v==37 else '변경 후'
    return f'<figure><img width="1056" height="616" alt="{title} {v}판" src="{url}"><figcaption>{mark} · {v}판</figcaption></figure>'

def frame(i,key,slug,title,note):
    before,after=[json.loads((src/f'{v}-{key}.json').read_text()) for v in (37,38)]
    assert before==after and before[1:]==[790,0,0,2],key
    assert (slug or key).startswith('front-') or ("key==='"+slug+"'").encode() in code
    return f"""<article id="s{i}">
<div class="heading"><h2><em>{i:02}</em>{title}</h2><a href="{link}{slug or key}">지도에서 보기 ↗</a></div>
<div class="compare">{figure(key,37,title)}{figure(key,38,title)}</div>
<p>{note}</p></article>"""

parts=''.join(frame(i,*item) for i,item in enumerate(scenes,1))
html="""<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>익산 38판 · 같은 자리에서 본 여덟 장면</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f5f0;color:#162d32;font:16px/1.65 system-ui,"Noto Sans CJK KR",sans-serif;word-break:keep-all;letter-spacing:-.023em}
main,header>div,nav>div{width:min(1160px,92%);margin:auto}
header{background:#0a3436;color:white;padding:36px 0 32px}
small{font-size:14px;font-weight:600;color:#a6e7d4;letter-spacing:.05em}
h1{font-size:clamp(28px,4.3vw,52px);line-height:1.24;letter-spacing:-.052em;margin:20px 0 10px}
header p{margin:0;color:#d7e6e2}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(3,1fr);margin:28px 0 0;border-top:1px solid #ffffff42}
li{padding-top:15px;color:#c8e2dc;font-size:clamp(12px,1.5vw,16px)}li strong{display:block;color:#fff;font-size:clamp(21px,3.2vw,34px);line-height:1.42}
nav{position:sticky;top:0;z-index:4;background:#f6f5f0f5;border-bottom:1px solid #ced6d2}
nav>div,.heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
nav>div{min-height:64px;padding:10px 0}nav a{margin-right:18px}
a{color:#016958;text-underline-offset:4px;text-decoration-thickness:1px;font-size:14px;font-weight:700}
button{cursor:pointer;padding:8px 14px;font:inherit;font-size:14px;border:1px solid #bbccca;color:inherit;background:white;border-radius:24px}
button[aria-pressed=true]{color:white;background:#116953;border-color:#116953}
article,section{margin:30px 0 40px;scroll-margin:100px}h2{font-size:clamp(19px,2.4vw,27px);margin:0;line-height:1.45;letter-spacing:-.04em}
em{font-style:normal;color:#087865;margin-right:12px;font-size:.81em;font-variant-numeric:tabular-nums}
.compare{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:15px 0 8px}
figure{margin:0;position:relative;overflow:hidden;border-radius:10px;background:#d6e1df}img{display:block;width:100%;height:auto}
figcaption{position:absolute;top:10px;left:10px;padding:4px 10px;font-weight:700;font-size:13px;color:white;background:#172c35e8;border-radius:6px}
figure+figure figcaption{background:#006250ef;left:auto;right:10px}
p{margin:10px 0;color:#43565b}section{padding:26px;background:#fff;border:1px solid #d7ded9;border-radius:14px}
.slide .compare{display:block;position:relative;overflow:hidden;border-radius:12px;--p:50%}
.slide figure{border-radius:0}.slide figure+figure{position:absolute;inset:0;clip-path:inset(0 0 0 var(--p))}
.slide .compare:after{content:'';width:3px;position:absolute;top:0;bottom:0;background:white;left:var(--p);box-shadow:0 0 6px #0009;pointer-events:none}
input{display:none;accent-color:#05785d;width:100%;margin:0;height:30px}.slide input{display:block}
.track{display:flex;gap:12px;align-items:stretch;flex-wrap:wrap;margin:22px 0 8px}
.track>*{flex:1 1 220px;background:#e3f3ee;font-size:15px;padding:16px;border-radius:9px}
.track span{background:#f8edd7;color:#7a4d0b}.track b{display:block;font-size:18px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;margin:18px 0 12px}
td,th{border-bottom:1px solid #d9e1de;padding:10px;text-align:right}th:first-child,td:first-child{text-align:left}td:last-child{font-weight:bold;color:#016958}
footer{margin:20px 0 50px;font-size:14px}footer a{margin-right:12px;display:inline-block}
@media(max-width:650px){header{padding:26px 0}nav>div{min-height:48px}nav a{margin-right:10px}button{font-size:13px;padding:6px 9px}
.compare{grid-template-columns:1fr}article,section{margin:25px 0 35px;scroll-margin:112px}section{padding:16px}td,th{padding:9px 4px;font-size:14px}p{font-size:15px}li{padding-right:8px}.heading{gap:4px}}
@media print{nav{display:none}body{background:white;font-size:10pt}article,section{break-inside:avoid}header{color:#152e31;background:white}header p,li,li strong,small{color:inherit}.compare{grid-template-columns:1fr 1fr}*{print-color-adjust:exact}}
</style>
<header><div><small>미니 코리아　/　익산　37 → 38판　·　2026. 12. 28.</small>
<h1>같은 자리에서 본 익산의 변화</h1>
<p>서동로와 무왕로의 가게 다섯 곳, 건물에 가렸던 골목 세 곳을 같은 위치와 각도에서 비교했습니다.</p>
<ul><li><strong>37동 · 43면</strong>외관 부분 반영</li><li><strong>70쌍 감소</strong>차도와 건물 겹침</li><li><strong>652m 추가</strong>1번 부영3차 출발</li></ul></div></header>
<nav><div><div><a href="#s1">거리 비교</a><a href="#bus">1번 버스</a><a href="#numbers">검수 결과</a><a href="@@base/audit/walls38">외벽 찾기 ↗</a></div>
<div id="controls" hidden><button aria-pressed="true">나란히</button> <button aria-pressed="false">밀어서 비교</button></div></div></nav>
<main>@@frames
<section id="bus"><h2>부영3차아파트에서 하나로사거리까지</h2>
<p>1번이 20번째 정류장에서 출발하는 구간을 연결했습니다. 같은 길을 지나는 2-3번도 두 교차로에서 차체가 도로 안쪽으로 돌게 주행선을 다듬었습니다. 초록색 구간을 누르면 버스를 따라갑니다.</p>
<div class="track"><span><b>1번 19 → 20　미연결</b>익산고용노동지청 → 부영3차<br>돌아오는 길 미확인</span>
<a href="@@linksection-buyongsouth_1"><b>1번 20 → 21　추가 ↗</b>부영3차 → 하나로사거리<br>652.224m</a>
<a href="@@linksection-buyongsouth_2-3"><b>2-3번 1 → 2　수정 ↗</b>부영3차 → 하나로사거리<br>665.570m → 652.223m</a></div>
<p>1번은 19번째 정류장에서 추적이 끝납니다. 20번째 정류장에서 다시 탈 수 있습니다. 약 25분 간격의 모의 운행이며 실제 차량 위치는 수집하지 않습니다.</p></section>
<section id="numbers"><h2>익산 지도 전체에서 다시 센 결과</h2>
<table><thead><tr><th>검사 항목</th><th>37판</th><th>38판</th></tr></thead><tbody>
<tr><td>사진으로 일부 대조한 건물</td><td>193동</td><td>229동</td></tr>
<tr><td>반영한 외벽 누계</td><td>256면</td><td>299면</td></tr>
<tr><td>도로 대장과 일치하는 면</td><td>192면</td><td>229면</td></tr>
<tr><td>차도와 건물 겹침 후보</td><td>1,415쌍</td><td>1,345쌍</td></tr>
<tr><td>도로 중심선까지 겹친 쌍</td><td>136쌍</td><td>131쌍</td></tr>
<tr><td>건물끼리 중복된 후보</td><td>20쌍</td><td>20쌍</td></tr>
<tr><td>버스 미연결 구간</td><td>20곳</td><td>19곳</td></tr>
</tbody></table>
<p><b>외관</b>　영등동 일대 17동 20면과 주현동·동산동 20동 23면을 손봤습니다. 이전에 옆면을 반영한 건물 한 동에 정면을 추가해 건물 누계는 36동 늘었습니다. 43면 중 대장과 일치하는 면은 37면이고 6면은 모서리나 옆면입니다. 대장 전체 39,876면 중 229면(0.57%)을 사진과 부분 대조했고 39,647면이 남았습니다.</p>
<p><b>수치지도</b>　벽마다 세 지점을 골라 대응 도형까지의 평면 거리를 쟀습니다. 세 점 모두 1m 이내인 벽은 24,695면입니다. 4,931면은 겹치는 도형이 없어 따로 확인해야 합니다. 도형만으로 철거 여부나 외관을 판정하지 않았습니다.</p>
<p><a href="@@base/audit/walls38">도로 양쪽 외벽 39,876면을 검색하고 지도에서 열기 ↗</a></p>
<p><b>도로</b>　37판에 적었던 1,430쌍 중 15쌍은 이미 수정된 도로를 검사기가 예전 선형으로 읽은 결과였습니다. 두 판을 같은 기준으로 재검사했습니다. 2,985개 도로와 표시 중인 건물 도형 35,067개 중 평면에서 1㎡ 이상 겹치는 쌍을 셌습니다. 이번 도로 수정으로 68동에서 70쌍이 줄었고 새 후보는 없습니다. 높이가 다른 다리와 지하차도도 후보에 포함될 수 있습니다.</p>
<p><b>자료 범위</b>　여덟 장면 모두 봄 오후 1시 10분, 지형 2배로 그린 모형입니다. 거리 사진과 공개 자료에서 보이는 외관을 부분 반영했습니다. 현장 실측과 촬영 이후의 점포 변경은 확인하지 못했습니다.</p></section>
<footer><a href="@@repoeast38.md">서동로 사진 근거 ↗</a><a href="@@repowest38.md">무왕로 사진 근거 ↗</a><a href="@@reporoads38.md">도로·건물 검사 ↗</a><a href="@@repoline38.md">1번 경로 검사 ↗</a><a href="@@repoversion38.md">검수 기록 ↗</a><a href="@@base/audit/changes37">37판 비교 ↗</a></footer>
</main><script>
const controls=document.getElementById('controls'),buttons=controls.querySelectorAll('button');
for(const pair of document.querySelectorAll('.compare')){
 const slider=document.createElement('input');
 slider.type='range'; slider.min=0; slider.max=100; slider.value=50;
 slider.setAttribute('aria-label',pair.previousElementSibling.querySelector('h2').textContent+' 비교 경계');
 slider.oninput=()=>pair.style.setProperty('--p',slider.value+'%');
 pair.after(slider);
}
function setMode(index){
 document.body.classList.toggle('slide',index===1);
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
buttons.forEach((b,i)=>b.onclick=()=>setMode(i));
controls.hidden=false;
</script></html>"""
html=html.replace('@@base',base).replace('@@link',link).replace('@@repo',repo).replace('@@frames',parts)
assert '@@' not in html and html.count('data:image/webp;base64,')==2*len(scenes)
(out/'changes38.html').write_text(html)
print(len(scenes),'same-camera pairs',crc)
