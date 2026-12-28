"""Add curbside fixtures and a per-direction directory to the Iksan map."""
from pathlib import Path
import json

def markup(src):
    if 'id="stopCard29"' in src:return src
    marker='<dialog id="busDialog25"'
    if marker not in src:raise ValueError('Missing Iksan route search')
    src=src.replace('#busDialog25{border:0;',Path(__file__).with_suffix('.css').read_text()+'#busDialog25{border:0;',1)
    if '#stopCard29{' not in src:raise ValueError('Missing stop stylesheet')
    src=src.replace('번호를 누르면 전체 정류장과 탑승 구간을 볼 수 있어요.', '정류장을 검색하거나 노선에서 정류장 이름을 눌러 탑승하세요.')
    src=src.replace('placeholder="노선 번호 또는 정류장"', 'placeholder="노선 번호, 정류장 이름 또는 ID"')
    return src.replace(marker,'''<aside id="stopCard29" aria-labelledby="stopName29" hidden>
<div class="heading29"><div><h2 id="stopName29"></h2><div id="stopMeta29"></div></div>
<button id="stopDismiss29" aria-label="정류장 닫기">×</button></div>
<div id="stopRows29"></div>
<footer><button id="stopFind29">같은 이름 찾기</button>
<a id="stopLink29" target="_blank" rel="noopener noreferrer">정류장 정보 ↗</a>
<a href="https://bis.iksan.go.kr/#/main/rbs-portal" target="_blank" rel="noopener noreferrer">익산시 버스정보 ↗</a></footer>
</aside>
'''+marker)

def transform(engine):
    if 'function buildStops29(' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Check stops patch '+a[:70])
        engine=engine.replace(a,b)
    source=Path(__file__).with_suffix('.json')
    rows=json.loads(source.read_text())
    if len({p[0] for p in rows})!=len(rows):raise ValueError('Duplicate stop')
    key='function prepareLines25(){'
    patch(key,'const sourceStops29='+source.read_text()+source.with_suffix('.js').read_text()+'\n'+key)
    patch('function streets(){','function streets(){\n buildStops29()')
    key='   box(x,y-.18,z,.14,3,.14,steel)'
    patch(key,'   if(!oldStop29(x,z))continue\n'+key)
    key=' if(p.civic24){'
    patch(key,' if(p.stopId29)return stopArtwork29(p,fill,textFit)\n'+key)
    key="for(let [name,x,z] of ST.stops)if(name)landmarks.push({name:name+' 정류장',x,z,y:altitude(x,z)+3,t:'bus'})"
    patch(key,"""for(const p of stopIndex29.values())landmarks.push({name:p.title+' 정류장 · '+p.id.slice(-6),x:p.x,z:p.z,y:altitude(p.x,p.z)+3,t:'bus',stop29:p.id})
"""+key.replace('if(name)','if(name&&oldStop29(x,z))'))
    patch('function inspect(p,focus=true){','function inspect(p,focus=true){\n if(p.stop29)return openStop29(p.stop29)\n closeStop29()')
    patch(' surveyPin24(c)\n',' surveyPin24(c)\n stopLabels29(c)\n')
    patch('function openBus25(){','function openBus25(){\n closeStop29()')
    patch('function userMove(){','function userMove(){closeStop29();')
    patch('function exitMode(){','function exitMode(){\n closeStop29()')
    patch('function openPanel(title,mode){','function openPanel(title,mode){\n closeStop29()')
    patch(" if(e.key==='Escape'){\n  if(!$('hops').hidden)", " if(e.key==='Escape'){\n  if(selectedStop29){closeStop29();return}\n  if(!$('hops').hidden)")
    patch('function openingView(){\n const key=location.hash.slice(1)',"""function openingView(){
 const key=location.hash.slice(1)
 if(key.startsWith('stop-')&&openStop29(key.slice(5)))return""")
    key=' const records=registry25.filter('
    patch(key,' const matchingStops29=stopSearch29(el,term)\n'+key)
    patch(" if(!records.length)add(el,'p','번호나 정류장 이름을 다시 확인해 주세요.')"," if(!records.length&&!matchingStops29)add(el,'p','번호나 정류장 이름을 다시 확인해 주세요.')")
    patch("   stops.forEach(([,s],i)=>add(list,'li',s,served.has(i+1)?'served25':''))","""   stops.forEach(([id,s],i)=>{
    const row=add(list,'li','',served.has(i+1)?'served25':'')
    if(!stopIndex29.has(id)){row.textContent=s;return}
    add(row,'button',s+(served.has(i+1)?'':' · 위치 보기')).onclick=()=>openStop29(id,no)
   })""")
    return engine
