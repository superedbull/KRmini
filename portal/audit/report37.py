"""Build the portable 36/37 comparison from pairs of render37.cjs frames.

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

for v, expected in [(36,(165,218,162,1450,156,26,22)),(37,(193,256,192,1430,150,20,20))]:
    f=rows('front',v)
    rd=rows('pavement',v)
    assert (len(set(r[7] for r in f)),len(f),sum(bool(r[12]) for r in f),len(rd),
            sum(int(r[6]) for r in rd),len(rows('pairs',v)),len(rows('gaps',v)))==expected
assert len({r[7] for r in f if r[0]=='37'})==29
assert [r[8] for r in rows('sections',37)]==['418.491','497.003']
scenes = [
    ('corner','corner37','중앙로5길에서 선화로로','건물 안으로 들어가던 차도를 두 건물 사이로 옮겼습니다. 아래쪽 건물의 모퉁이부터 큰길까지 길이 이어집니다.'),
    ('front-199-133','','서동로 121-8 · 창대환경','붉은 세로 타일을 두 면에 둘렀습니다. 왼쪽 점포에는 작은 간판과 불투명 유리를, 오른쪽에는 검은 차양을 달았습니다.'),
    ('front-0-328','','무왕로 1109 · 라이프워크','통유리로 채워졌던 정면을 흰 외벽과 오른쪽 출입구로 나눴습니다. 중앙의 작은 창과 난간도 보입니다. 기존 골목 쪽 외관은 그대로입니다.'),
    ('front-435-10','','중앙로33길 8-6 · 해성빌라','가운데 계단실을 따라 세로로 유리창을 냈습니다. 양쪽 세대의 긴 가로창과 벽돌 색을 거리 사진에 맞췄습니다.'),
    ('front-429-10','','중앙로13길 9 · 케이엠정보시스템','위층 창을 세 쌍으로 나누고 아래층에는 왼쪽 블라인드와 가운데 양개문, 상호 글자를 넣었습니다.'),
    ('front-147-14','','영등동 770-12 · 학원 건물','층별 가로창과 간판 띠, 오른쪽 유리블록을 구분했습니다. 버스에 가린 출입구는 확인할 수 없었습니다.'),
    ('seon','seon37','선화로35길의 골목 폭','건물 지붕을 가로지르던 차도 축을 골목으로 옮겼습니다. 모형의 포장 폭도 5.68m에서 3.30m로 줄였습니다.'),
    ('junction','jungang37','중앙로5길 진입부를 위에서 보기','첫 장면을 위에서 보면 차도와 보도 경계가 더 잘 보입니다. 새 차도 안에 들어온 나무 두 그루를 차도 밖으로 옮겼습니다.'),
]
def figure(key,v,title):
    pic=src/f'{v}-{key}.webp'
    raw=pic.read_bytes()
    assert raw[8:12]==b'WEBP'
    url='data:image/webp;base64,'+base64.b64encode(raw).decode()
    mark='이전' if v==36 else '변경 후'
    return f'<figure><img width="1056" height="616" alt="{title} {v}판" src="{url}"><figcaption>{mark} · {v}판</figcaption></figure>'

def frame(i,key,slug,title,note):
    before,after=[json.loads((src/f'{v}-{key}.json').read_text()) for v in (36,37)]
    assert before==after and before[1:]==[790,0,0,2],key
    assert (slug or key).startswith('front-') or ("key==='"+slug+"'").encode() in code
    return f"""<article id="s{i}">
<div class="heading"><h2><em>{i:02}</em>{title}</h2><a href="{link}{slug or key}">지도에서 보기 ↗</a></div>
<div class="compare">{figure(key,36,title)}{figure(key,37,title)}</div>
<p>{note}</p></article>"""

parts=''.join(frame(i,*item) for i,item in enumerate(scenes,1))
html="""<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>익산 37판 · 같은 자리에서 본 여덟 장면</title>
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
<header><div><small>미니 코리아　/　익산　36 → 37판　·　2026. 12. 28.</small>
<h1>같은 자리에서 본 익산의 변화</h1>
<p>선화로로 이어지는 골목부터 마동의 작은 가게까지, 여덟 장면을 같은 각도에서 비교했습니다.</p>
<ul><li><strong>29동 · 38면</strong>외관 부분 반영</li><li><strong>20쌍 감소</strong>차도와 건물 겹침</li><li><strong>915m 추가</strong>31번 터미널 접근로</li></ul></div></header>
<nav><div><div><a href="#s1">거리 비교</a><a href="#bus">31번 버스</a><a href="#numbers">검수 결과</a></div>
<div id="controls" hidden><button aria-pressed="true">나란히</button> <button aria-pressed="false">밀어서 비교</button></div></div></nav>
<main>@@frames
<section id="bus"><h2>31번으로 터미널에 들어가고 나오는 길</h2>
<p>평화동행정복지센터와 터미널 사이의 접근로를 양방향으로 연결했습니다. 아래의 초록색 구간을 누르면 해당 버스를 따라갑니다.</p>
<div class="track"><a href="@@linksection-termin_31"><b>23 → 24　진입 ↗</b>행정복지센터 → 터미널<br>418.491m</a>
<span><b>24 → 25　회차 보류</b>터미널 안쪽 승강장 사이<br>실제 주행 경로 미확인</span>
<a href="@@linksection-termout_31"><b>25 → 26　진출 ↗</b>터미널 → 행정복지센터<br>497.003m</a></div>
<p>24번째 정류장에서 추적이 끝납니다. 돌아가는 버스는 25번째 정류장에서 따로 시작합니다. 주행 위치와 배차는 모의 운행 기준입니다.</p></section>
<section id="numbers"><h2>익산 지도 전체에서 다시 센 결과</h2>
<table><thead><tr><th>검사 항목</th><th>36판</th><th>37판</th></tr></thead><tbody>
<tr><td>사진으로 일부 대조한 건물</td><td>165동</td><td>193동</td></tr>
<tr><td>반영한 외벽 누계</td><td>218면</td><td>256면</td></tr>
<tr><td>도로 대장과 일치하는 면</td><td>162면</td><td>192면</td></tr>
<tr><td>차도와 건물 겹침 후보</td><td>1,450쌍</td><td>1,430쌍</td></tr>
<tr><td>도로 중심선까지 겹친 쌍</td><td>156쌍</td><td>150쌍</td></tr>
<tr><td>건물끼리 중복된 후보</td><td>26쌍</td><td>20쌍</td></tr>
<tr><td>버스 미연결 구간</td><td>22곳</td><td>20곳</td></tr>
</tbody></table>
<p><b>외관</b>　영등동 일대 13동 15면과 마동 16동 23면을 손봤습니다. 무왕로 1109는 기존 건물의 다른 면이어서 건물 수는 28동 늘었습니다. 추가한 38면 중 30면은 도로 대장과 일치합니다. 대장 전체 39,876면 중 192면(0.48%)을 부분 대조했고 39,684면이 남았습니다.</p>
<p><b>도로</b>　도로 7곳에서 선형과 폭을 보정한 뒤 2,985개 도로와 표시 중인 건물 도형 35,067개를 비교했습니다. 평면에서 1㎡ 이상 겹치는 쌍을 세었고 새 후보는 없었습니다. 다리나 지하차도처럼 실제 높이가 다른 곳도 포함될 수 있습니다. 중복 근거가 있는 건물 도형 5개는 원본을 보존하고 화면에서만 숨겼습니다.</p>
<p><b>자료 범위</b>　화면은 익산 3D 지도의 봄 오후 1시 10분, 지형 2배, 동일한 카메라로 그렸습니다. 외관은 거리 사진과 공개 사진에서 보이는 부분을 모델링했습니다. 촬영 이후 바뀐 점포와 현장 치수는 확인하지 못했습니다.</p></section>
<footer><a href="@@repoeast37.md">마동 사진 근거 ↗</a><a href="@@repowest37.md">영등동 사진 근거 ↗</a><a href="@@reporoads37.md">도로·건물 검사 ↗</a><a href="@@repoline37.md">31번 경로 검사 ↗</a><a href="@@repoversion37.md">검수 기록 ↗</a></footer>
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
html=html.replace('@@link',link).replace('@@repo',repo).replace('@@frames',parts)
assert '@@' not in html and html.count('data:image/webp;base64,')==2*len(scenes)
(out/'changes37.html').write_text(html)
print(len(scenes),'same-camera pairs',crc)
