from pathlib import Path
CSS="""
<style>
#relief22{position:fixed;left:var(--edge);top:calc(var(--top) + var(--unit) * 2 + 17px);z-index:5;color:var(--dark)}
body:is(.exploring,.open,.is-searching,.is-visiting,.is-roads) #relief22{display:none}
#reliefBtn22{height:calc(var(--unit) - 6px);display:flex;align-items:center;gap:6px;justify-content:center;border-radius:50px;padding:0 14px;box-shadow:var(--shade);background:var(--milk);font-size:14px}
#reliefBtn22 svg:first-child{width:19px;height:19px}
#reliefBtn22 svg:last-child{width:11px;height:11px}
#reliefBtn22[aria-expanded=true] svg:last-child{transform:rotate(180deg)}
#reliefValue22{font:700 14px/1 Arial,sans-serif;color:var(--plum)}
#relief22.enhanced #reliefBtn22,#reliefBtn22[aria-expanded=true],#reliefList22 button[aria-pressed=true]{background:var(--plum);color:white}
#relief22.enhanced #reliefValue22,#reliefBtn22[aria-expanded=true] #reliefValue22{color:inherit}
#reliefList22{width:min(286px,calc(100vw - 2 * var(--edge)));padding:14px;margin-top:7px;background:var(--milk);border-radius:19px;box-shadow:0 8px 30px #2e242e2b;max-height:calc(100dvh - var(--top) - 3 * var(--unit) - 33px);overflow:auto}
#reliefList22 div{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#edeae8;padding:4px;border-radius:26px}
#reliefList22 p{margin:11px 3px;color:#434946;font-size:1rem;line-height:1.5;word-break:keep-all}
#reliefList22 button{border-radius:22px;min-height:42px;font-size:14px;font-weight:700}
#reliefList22>button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 12px;color:var(--plum);background:#f1e9ec;font-size:14px}
#reliefList22>button+button{margin-top:5px}
#reliefList22>button svg{width:17px}
@media(max-width:750px){#reliefBtn22{padding:0 11px;gap:5px;font-size:14px}}
@media(hover:hover){#reliefBtn22:hover,#reliefList22 button:hover{box-shadow:inset 0 0 0 2px #b4899a}}
</style>
"""
PANEL="""
<div id="relief22" data-default-factor="2" hidden>
 <button id="reliefBtn22" aria-expanded="false" aria-controls="reliefList22"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 19 8-14 4 7 3-5 6 12ZM7.2 10l2.4 1.6L12 9m2 3 2 3.5"/></svg>지형 <span id="reliefValue22">2×</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg></button>
 <section id="reliefList22" aria-label="지형 높이 설정" hidden>
  <div role="group" aria-label="지형 배율">
   <button data-factor="1" aria-label="1배 실제 높이">1×</button>
   <button data-factor="1.5" aria-label="1.5배 강조">1.5×</button>
   <button data-factor="2" aria-label="2배 강조">2×</button>
  </div>
  <p>기본 2배는 건물 높이를 유지하고 지형의 높이 차를 강조합니다. 수면과 일부 구조물 주변은 원래 높이를 유지합니다.</p>
  <button id="reliefRoad22" data-relief-view="sokcho-field">속초 축구장 보기<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="8" r="2.5"/><path d="M17 8c0 4-4 8-7 10-3-2-7-6-7-10a7 7 0 1 1 14 0Z"/></svg></button>
  <button id="reliefBank22" data-relief-view="sokcho-slope">청대산 경사 보기<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="8" r="2.5"/><path d="M17 8c0 4-4 8-7 10-3-2-7-6-7-10a7 7 0 1 1 14 0Z"/></svg></button>
 </section>
</div>
"""
UI="""
function bindTerrain22(){
 const panel=$('relief22'),toggle=$('reliefBtn22'),list=$('reliefList22')
 if(!panel?.querySelectorAll||!toggle||!list)return
 const key='mini-sokcho:relief22'
 const options=[...panel.querySelectorAll('[data-factor]')]
 const expand=open=>{
  toggle.setAttribute('aria-expanded',String(open));list.hidden=!open
 }
 $('reliefValue22').textContent=reliefFactor22+'×'
 toggle.title=reliefFactor22===1?'실제 높이로 보기':'지형 높이 '+reliefFactor22+'배 강조'
 panel.classList.toggle('enhanced',reliefFactor22>1)
 toggle.onclick=()=>expand(list.hidden)
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))expand(false)})
 panel.addEventListener('focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget))expand(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){e.stopPropagation();expand(false);toggle.focus()}
 },true)
 for(const item of panel.querySelectorAll('[data-relief-view]'))item.onclick=()=>{
  expand(false)
  const name=item.dataset.reliefView
  if(location.hash==='#'+name)openingView()
  else location.hash=name
 }
 // Geometry, contact surfaces and static shadows are baked together. Rebuild
 // once for each change. Restore this tab's viewpoint and clock exactly once.
 for(const option of options){
  const value=Number(option.dataset.factor)
  option.setAttribute('aria-pressed',String(value===reliefFactor22))
  option.onclick=()=>{
   expand(false)
   if(value===reliefFactor22){toggle.focus();return}
   const next=new URL(location.href)
   if(value===2)next.searchParams.delete('relief')
   else next.searchParams.set('relief',value)
   const state={href:next.href,at:Date.now(),cam,overview,activeTown,season,minutes,showLand,showShops,priorLand,rate,motion,
    study:document.body.classList.contains('detail-study')}
   try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
   $('reliefValue22').textContent=value+'×'
   toggle.disabled=true
   flash('지형 '+value+'배 적용 중')
   location.replace(next.href)
  }
 }
 panel.hidden=false
 try{
  const saved=JSON.parse(sessionStorage.getItem(key)||'null')
  sessionStorage.removeItem(key)
  if(saved&&saved.href===location.href&&Date.now()-saved.at<120000&&
    [saved.cam?.x,saved.cam?.z,saved.cam?.a,saved.cam?.e,saved.cam?.k,saved.minutes,saved.season].every(Number.isFinite)){
   if(eye||touring)exitMode()
   stopRotate();move=null
   cam=saved.cam;overview=saved.overview;activeTown=saved.activeTown
   document.body.classList.toggle('detail-study',!!saved.study)
   priorLand=saved.priorLand
   window.cityUI.select(overview?'전체':activeTown)
   if(season!==saved.season)$('season-'+saved.season)?.click()
   sunPos=saved.minutes;timeSet(sunPos)
   showLand=saved.showLand;showShops=saved.showShops
   setSwitch('landToggle',showLand);setSwitch('shopToggle',showShops)
   rate=saved.rate;motion=saved.motion;syncMotion()
   filter();limit();prepareCamera();dirty=true
  }
 }catch{}
}
"""

def once(text,a,b):
    if text.count(a)!=1:
        raise ValueError('속초 지형 기준점 확인 '+a[:70])
    return text.replace(a,b)


def transform(engine):
    p=Path(__file__)
    payload=p.with_suffix('.js').read_text().replace('MODELS_S25',p.with_suffix('.fields').read_text())
    a='// terrain.py pads the source grid by one sample.'
    engine=once(engine,a,payload+'\n'+a)
    a='function openingView(){\n const key=location.hash.slice(1)'
    engine=once(engine,a,UI+a+"""
 if(key==='sokcho-field'){
  focusScene([key,'속초 축구장',D.pitch[0],D.pitch[1],-.51,.52,215,315,2,651],true);return
 }
 if(key==='sokcho-slope'){
  focusScene([key,'청대산 경사',-1121,1853,-.19,.53,960,1520,8,605],true);return
 }""")
    engine=once(engine,"  $('status').hidden=true","  bindTerrain22()\n  $('status').hidden=true")
    engine=once(engine,"모형 표고 약 '+altitude(x,z).toFixed(1)","모형 표고(1배) 약 '+sourceAltitude(x,z,originalGridS25).toFixed(1)")
    # Use the main school lot rather than isolated staff housing.
    a="const landmarks=D.labels.filter("
    engine=once(engine,a,"""for(const [lot,name] of groundsS25){
 const b=D.buildings.filter(q=>q[0]==='school'&&q[14]===lot).sort((u,v)=>v[10]*v[11]-u[10]*u[11])[0]
 const label=D.labels.find(q=>q[0]===name)
 if(label){label[1]=b[2];label[2]=b[3]}
 else D.labels.push([name,b[2],b[3],'school'])
}
"""+a)
    a=' for(const [lot,ids] of lots){'
    first=engine.index(a,engine.index('const campusViews=[]'))
    last=engine.index('\n }\n}',first)
    return once(engine,engine[first:last],""" for(const [lot,n] of groundsS25){
  const ids=lots.get(lot)
  if(ids)campusViews.push({name:n+' · '+lot,ids,outline:ids.flatMap(i=>D.buildings[i][8]),source:'registry'})""")


def markup(html):
    html=once(html,'</head>',CSS+'</head>')
    html=once(html,'<div id="status">',PANEL+'<div id="status">')
    return once(html,'<h3>지형</h3>',"""<h3>지형</h3>
<p>기본 지형 배율은 2배입니다. 1배는 지형 자료의 높이 비율을 보여 줍니다. 해수면과 호수 수면은 유지하고 교량·외옹치 리조트 주변은 완만하게 연결했습니다. 학교 18곳의 교정은 교사 외곽과 주변 도로를 기준으로 범위를 추정해 평평하게 만들었습니다. 운동장 경계와 표고는 현장에서 측량한 값과 다를 수 있습니다.</p>""")
