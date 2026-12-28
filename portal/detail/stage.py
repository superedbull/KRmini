"""Build both cities and their architectural walks from the source maps."""
from importlib import import_module
# Key, title, camera target in local metres, yaw, pitch, mobile/desktop widths, target height, display time.
views={
 'iksan':[['lotte-mart','롯데마트 익산점',-1048,344,.42,.693,142,178,13,951],
          ['lotte-front','정면과 무왕로',-1042,364,.064,.641,92,119,13,908],
          ['iksan-station','익산역',-3561,2418,-.98,.51,152,200,11,660],
          ['madong-church','마동교회',-2154,1870,.27,.426,55,79,13.2,933],
          ['yucheon-water','유천습지',-962,3776,.34,.73,270,446,6,864],
          ['sudo-park','수도산공원',-931,3290,-.44,.84,586,786,19,770],
          ['sudo-ridge','수도산 능선',-1136,3243,-.42,.382,322,560,-22,990],
          ['baesan-rise','배산 능선',-3714,205,1.68,.371,412,758,-50,560],
          ['seonhwa16','선화로16길',-2514,2000,.30,1.2,108,212,4,810],
          ['gohyeon8','고현로8길',-3797,2035,.30,1.2,130,225,3,800],
          ['gunik6','군익로6길',-4876,2050,.08,1.21,164,275,4,796],
          ['gunik13','군익로13길',-4654,1844,-.24,1.22,202,254,4,820],
          ['iksan29','익산대로29길',-3263,-460,.38,1.23,174,320,4,834],
          ['seonhwa3','선화로3길',-4086,1103,.30,1.23,88,181,4,823],
          ['seonhwa9','선화로9길',-3671,1330,.19,1.19,166,253,4,821],
          ['gunik15','군익로15길',-4511,1681,.295,.98,177,270,5,835],
          ['bukil','북일교회',-2871,128,.355,.553,97,130,7,830],
          ['pyeongdong2','평동로2길',-5240,2938,.04,.94,214,385,5,812],
          ['test-track','주행시험장',-5460,2950,.065,1.21,364,460,4,841],
          ['jungang-alley','중앙동 골목',-3428,2430,.3,1.17,116,171,4,850],
          ['muwang4','무왕로4길',-2565,-177,.27,1.17,122,180,4,818],
          ['iksan64','익산대로64길',-2861,-75,.16,1.21,120,203,5,816],
          ['namjung-lane','남중동 골목',-3069.6,1409.8,.35,1.13,129,206,3.8,792],
          ['dongseo14','동서로14길',-2689.2,1159.5,.53,1.08,178,253,4,789],
          ['gohyeon3','고현로3길',-4356,2494,.27,1.13,128,213,4,797],
          ['gunik11','군익로11길 입구',-4532,2014,.58,1.15,147,254,4.4,801],
          ['inbuk5','인북로5길',-2966,2154,.34,1.13,155,243,4,791],
          ['changin-west','창인동 주택가',-2972,2448,.47,1.13,152,242,4,795],
          ['gojan1','고잔1길',-4086,4967,.33,1.06,191,312,3.5,803],
          ['changin-rail','익산역 철도변',-3661,2717,.41,.98,158,238,3,794],
          ['iksan3-market','익산대로3길',-3651,2703,1.13,.58,76,141,2.5,771],
          ['iksan70','익산대로70길',-2691,-176,.32,1.13,193,276,4.2,793],
          ['iksan31','익산대로31길',-3086,-914,.58,.94,188,279,3.4,804],
          ['seonhwa7','선화로7길',-3430,1440,.44,1.2,149,218,4,786],
          ['dongseo6','동서로6길',-4034,715,.32,1.16,207,332,4,801],
          ['dongseo7','동서로7길',-2810,478,.427,1.16,158,230,5,819],
          ['sinyong430','신용동 마을길',-3659,-786,-.19,1.15,132,186,5,808],
          ['manseok158','만석동 마을길',-4811,-332,.28,1.12,190,268,5,808],
          ['dongseo2','동서로2길',-4349,330,.54,1.15,191,304,3,827],
          ['baesan20','배산로20길',-3906,1267,.21,1.19,155,245,3,822],
          ['seonhwa27','선화로27길',-3350,1415,.39,1.18,102,160,2.5,839],
          ['hanaro-rise','하나로3길',-1200,3438,-.78,.68,164,231,3.0,766],
          ['dongcheon-bridge','동천로 제방',-1212,3622,.52,.74,217,316,4.3,774],
          ['gyemun','계문길',-4390,-1254,.23,1.1,182,254,2.9,765],
          ['jungang29','중앙로29길',-1534,2822,.17,1.19,136,200,1.2,770],
          ['busong-library','부송도서관',695,-144,-.014,.81,107,156,4.8,793],
          ['library-front','부송도서관 정문',692.85,-159.3,-.065,.295,63,76,6.1,726],
          ['boseok-walk','보석로 산책길',-1465,2134,1.07,.81,76,103,1.5,795],
          ['songman','송만복지회관',-4182,2581,-.05,1.26,105,141,1.6,834],
          ['seonhwa-lane','선화1로3길',-1560,2154,-.20,.99,104,144,1.5,785],
          ['dongsan-slope','동산동 제일오투그란데',-2030,3722,.95,.69,164,224,12,890],
          ['hakgon','학곤로12길',-4014.5,2654,-.31,.87,89,131,1.1,840],
          ['iksan-alley','익산대로1길',-3655,2796,.32,.98,85,131,1.25,780],
          ['changin-front','창인동 익산대로',-3614.24,2816.84,-1.31,.452,26,32,3.5,605],
          ['imoksang','이목상길',-4498,4764,-.11,1.08,139,207,2.1,812],
          ['dongseo25','동서로25길',-2515,902,-.34,.516,65,91,3.2,934],
          ['dongcheon-ro','동천로 수변',-1835,3811,.34,.71,93,132,2.8,815],
          ['won-gate','원불교 익산성지 정문',-2960.31,-967.98,-.987,.37,28,37,4.3,645],
          ['wku-museum','원광대 박물관',-2637,-480,1.53,.49,105,157,8,895],
          ['koat-gate','농업기술진흥원 후문',-4781,2627,.28,1.27,157,250,3,785],
          ['koat','농업기술진흥원',-4887,2694,.27,.83,281,394,6,823],
          ['seonhwa4-grade','선화로4길 경사',-4944,1543,-.73,.42,137,202,4,943],
          ['west-grade','서쪽 도로와 지형',-5432,2354,.35,.48,173,258,4,843]],
 'sokcho':[['sokcho-beach','속초해변',1633,475,2.782,.50,220,287,13,573],
           ['sokcho-eye','속초아이',1567,454,-.475,.473,95,147,30,543],
           ['sokcho-geumgang','금강대교',744,-1069,-1.05,.47,206,260,19,560],
           ['sokcho-seorak','설악대교',771,-617,1.16,.45,175,232,19,950],
           ['yeongnang','영랑호',-495,-2460,-.18,.94,1530,2320,4,870],
           ['beombawi','범바위 벚꽃길',-810,-2164,-.26,.66,232,321,4,772],
           ['cheongcho','청초호',269,-152,.22,.86,1250,1770,6,870],
           ['sokcho-port','속초항',1176,-1228,.67,.96,925,1250,6,870]]}

def adapt(name,src,engine):
 if name not in views:return src,engine
 import json
 presets=json.dumps(views[name],ensure_ascii=False)
 # Keep these separate from the home camera, location hashes and the app's clock controls.
 focus="""const focusSpots=PRESETS
let priorLand,returnToSpot=false
function leaveScene(){
 document.body.classList.remove('detail-study')
 if(priorLand!==undefined){
  showLand=priorLand;setSwitch('landToggle',showLand);priorLand=undefined
 }
}
function focusScene(p,setLight){
 const firstScene=priorLand===undefined
 if(firstScene)priorLand=showLand
 document.body.classList.add('detail-study')
 const [key,title,x,z,a,e,phone,wide,lift,minute]=p
 returnToSpot=false;exitMode();closeMenu();closePanel();stopRotate()
 $('roadStep').hidden=true;$('hops').hidden=true
 activeTown='';query.value=categoryEl.value='';showShops=false;showLand=false
 setSwitch('landToggle',false);setSwitch('shopToggle',false)
 overview=false;move=null;filter();window.cityUI.select('')
 if((key==='sokcho-beach'||key==='sokcho-eye')&&firstScene&&setLight&&season===0)$('season-1')?.click()
 if(key==='beombawi'&&setLight&&season!==0)$('season-0')?.click()
 if(setLight){sunPos=minute;timeSet(minute)}
 cam={x,z,a,e,k:min(width/(off()?phone:wide),heightPx/(off()?phone*1.17:wide*.72)),lift,px:0,py:0}
 limit()
 if(key==='lotte-front'||key==='sokcho-eye'){
  const mart=key==='lotte-front'
  const [X,Z,H,A,E]=mart?[-1073.1,400.5,8.55,.731,-.182]:[1551,351,34,2.915,.083]
  const F=mart?min(.793*width,.752*heightPx):min(1.055*width,.826*heightPx)
  enterMode('drone')
  Object.assign(eye,{x:X,z:Z,y:altitude(X,Z)+H,agl:H,a:A,e:E,zoom:F/max(.57*width,.84*heightPx)})
  returnToSpot=true;tick(0)
 }
 prepareCamera();layoutStamp='';dirty=true
}
function studyMenu(){
 const el=document.createElement('div')
 el.className='study-buttons'
 for(const p of focusSpots){
  let b=document.createElement('button')
  b.textContent=p[1];b.onclick=()=>focusScene(p,true)
  el.append(b)
 }
RIDGE_BUTTON
 const review=document.createElement('button')
 review.textContent='도로·건물 검토'
 review.style.gridColumn='1/-1'
 review.onclick=()=>location.assign('../roads.html#'+document.body.dataset.place)
 el.append(review)
 $('visit-options').after(el)
}
studyMenu()
function openingView(){
 const key=location.hash.slice(1)
 const preset=focusSpots.find(p=>p[0]===key)
 if(preset){focusScene(preset,true);return}""".replace('PRESETS',presets)
 focus=focus.replace('RIDGE_BUTTON',"""const ridge=document.createElement('button')
 ridge.textContent='설악산 조망'
 ridge.style.gridColumn='1/-1'
 ridge.onclick=()=>visitSeorak()
 el.append(ridge)""" if name=='sokcho' else '')
 anchor="function openingView(){\n const key=location.hash.slice(1)"
 assert engine.count(anchor)==1
 engine=engine.replace(anchor,focus)
 # Back or removing the hash must restore the map even from a drone view.
 anchor="if(!key&&!testing){\n  overview=true"
 assert engine.count(anchor)==1
 engine=engine.replace(anchor,"""if(!key&&!testing){
  if(eye||touring||priorLand!==undefined||document.body.classList.contains('detail-study')){
   exitMode();leaveScene();closeMenu();closePanel()
   $('hops').hidden=true;$('roadStep').hidden=true;walkTag=''
  }
  overview=true""")
 anchor="$('return').onclick=()=>{$('hops').hidden=true;walkTag='';exitMode()}"
 assert engine.count(anchor)==1
 engine=engine.replace(anchor,"""$('return').onclick=()=>{
  $('hops').hidden=true;walkTag=''
  const local=returnToSpot
  exitMode()
  if(local)focusScene(focusSpots[0],false)
 }""")
 engine=engine.replace("function exitMode(){","function exitMode(){\n returnToSpot=false")
 engine=engine.replace("function resetTowns(town=''){","function resetTowns(town=''){\n leaveScene()")
 engine=engine.replace('dpr=min(devicePixelRatio||1,gl?3:1.65','dpr=min(max(devicePixelRatio||1,!gl&&width<=700&&heightPx<=940?1.36:1),gl?3:1.65')
 engine=engine.replace("showLand=!showLand;setSwitch","priorLand=undefined;showLand=!showLand;setSwitch")
 local=('mart_detail',) if name=='iksan' else ('beach_detail','shore_detail','cpu_sea','summer')
 features=('iksan_landmarks','greenway','iksan_roads','namjung','jungang','jungang_paint','terminal','iksan_paint','koat_campus','koat_labs','koat_ground','wku_museum','mohyeon_paint','gunik_paint','sindong_ground','seonhwa_paint','bukil','pyeongdong_paint','baesan_wood','contact13','terrain13','pal13','bridge13','landing13','dongcheon_axis','gate14','hakgon15','pyeong15','block15','slope15','shop15','songman16','madong16','terrace16','busong16','library16','madong_grade16','park16') if name=='iksan' else ('ridge','coast_city','lake_gpu','lake_cpu','yeongnang')
 for module in local+('materials','cpu','lens','district','handset')+features+('clearance','bench'):
  engine=import_module('detail.'+module).transform(engine)
 if name=='iksan':src=import_module('detail.terrain13').attribution(src)
 if name=='iksan':
  for module in ('gyemun17','hanaro17','east17','extra18','slope18','sindong18','sindong19','wonroad19','mohyeon18','mohyeon19','hanaro_paint18','rail18','namjung20','songhak20','central20','memory14','grade22','entry22','banks22','relief22','north23','hydro23','south23','crossings23','places24','cityhall24','rail24','school24','baesan24','train25','vehicles25','rides25','streets25'):
   engine=import_module('detail.'+module).transform(engine)
  src=import_module('detail.relief22').markup(src)
  src=import_module('detail.crossings23').markup(src)
  src=import_module('detail.places24').markup(src)
  src=import_module('detail.rides25').markup(src)
  src=import_module('detail.streets25').markup(src)
 if name=='sokcho':
  for module in ('terrainS25','sokride25','streets25'):
   mod=import_module('detail.'+module)
   engine=mod.transform(engine)
   if hasattr(mod,'markup'):src=mod.markup(src)
 if name in ('iksan','sokcho'):engine=import_module('detail.lane25').transform(engine,name)
 if name=='iksan':engine=import_module('detail.clearI26').transform(engine)
 if name=='iksan':engine=import_module('detail.floor26').transform(engine)
 if name=='iksan':engine=import_module('detail.shopB26').transform(engine)
 if name=='iksan':engine=import_module('detail.shopM26').transform(engine)
 if name=='iksan':engine=import_module('detail.terminal26').transform(engine)
 if name=='sokcho':
  for module in ('clearS26','shopS26'):
   engine=import_module('detail.'+module).transform(engine)
 if name in ('iksan','sokcho'):engine=import_module('detail.signs26').transform(engine)
 if name in ('iksan','sokcho'):
  engine=import_module('detail.cam26').transform(engine)
  flow=import_module('detail.flow26')
  engine=flow.transform(engine)
  src=flow.markup(src)
 # v27
 if name=='iksan':engine=import_module('detail.terminal27').transform(engine)
 if name=='iksan':engine=import_module('detail.laneI27').transform(engine)
 if name=='iksan':engine=import_module('detail.shop27').transform(engine)
 if name=='iksan':engine=import_module('detail.cross27').transform(engine)
 if name=='iksan':engine=import_module('detail.coach27').transform(engine)
 if name=='sokcho':engine=import_module('detail.laneS27').transform(engine)
 if name=='sokcho':engine=import_module('detail.cross27').transform(engine)
 # v28
 if name=='iksan':engine=import_module('detail.visible28').transform(engine)
 if name=='iksan':engine=import_module('detail.lane28').transform(engine)
 if name=='iksan':engine=import_module('detail.shop28').transform(engine)
 if name=='iksan':engine=import_module('detail.central28').transform(engine)
 if name=='iksan':engine=import_module('detail.passage28').transform(engine)
 # v29
 if name=='iksan':engine=import_module('detail.lane29').transform(engine)
 if name=='iksan':engine=import_module('detail.shop29').transform(engine)
 if name=='iksan':engine=import_module('detail.central29').transform(engine)
 if name=='iksan':engine=import_module('detail.stops29').transform(engine)
 if name=='iksan':src=import_module('detail.stops29').markup(src)
 # v30
 if name=='iksan':engine=import_module('detail.gian30').transform(engine)
 if name=='iksan':engine=import_module('detail.shop30').transform(engine)
 if name=='iksan':engine=import_module('detail.central30').transform(engine)
 if name=='iksan':engine=import_module('detail.school30').transform(engine)
 if name=='iksan':engine=import_module('detail.roof30').transform(engine)
 if name=='iksan':engine=import_module('detail.roster30').transform(engine)
 if name=='iksan':src=import_module('detail.gian30').markup(src)
 # v31
 if name=='iksan':engine=import_module('detail.surface31').transform(engine)
 if name=='iksan':engine=import_module('detail.song31').transform(engine)
 if name=='iksan':engine=import_module('detail.goh31').transform(engine)
 if name=='iksan':engine=import_module('detail.shop31').transform(engine)
 if name=='iksan':engine=import_module('detail.central31').transform(engine)
 if name=='iksan':src=import_module('detail.song31').markup(src)
 # v32
 if name=='iksan':engine=import_module('detail.poly32').transform(engine)
 if name=='iksan':engine=import_module('detail.shop32').transform(engine)
 if name=='iksan':engine=import_module('detail.central32').transform(engine)
 if name=='iksan':engine=import_module('detail.corner32').transform(engine)
 if name=='iksan':engine=import_module('detail.gunik32').transform(engine)
 if name=='iksan':engine=import_module('detail.board32').transform(engine)
 if name=='iksan':src=import_module('detail.poly32').markup(src)
 # v33
 if name=='iksan':engine=import_module('detail.school33').transform(engine)
 if name=='iksan':engine=import_module('detail.shop33').transform(engine)
 if name=='iksan':engine=import_module('detail.central33').transform(engine)
 if name=='iksan':engine=import_module('detail.line33').transform(engine)
 if name=='iksan':engine=import_module('detail.terminal33').transform(engine)
 if name=='iksan':engine=import_module('detail.auto33').transform(engine)
 if name=='iksan':engine=import_module('detail.life33').transform(engine)
 if name=='iksan':src=import_module('detail.ledger33').markup(src)
 # v34
 if name=='iksan':engine=import_module('detail.school34').transform(engine)
 if name=='iksan':engine=import_module('detail.shop34').transform(engine)
 if name=='iksan':engine=import_module('detail.central34').transform(engine)
 if name=='iksan':engine=import_module('detail.line34').transform(engine)
 if name=='iksan':engine=import_module('detail.city34').transform(engine)
 if name=='iksan':engine=import_module('detail.cars34').transform(engine)
 if name=='iksan':engine=import_module('detail.lod34').transform(engine)
 if name=='iksan':engine=import_module('detail.pass34').transform(engine)
 if name=='iksan':engine=import_module('detail.mark34').transform(engine)
 if name=='iksan':engine=import_module('detail.wait34').transform(engine)
 if name=='iksan':engine=import_module('detail.crowd34').transform(engine)
 if name=='iksan':src=import_module('detail.ledger34').markup(src)
 # v35
 if name=='iksan':engine=import_module('detail.badge35').transform(engine)
 if name=='iksan':engine=import_module('detail.seon35').transform(engine)
 if name=='iksan':engine=import_module('detail.shop35').transform(engine)
 if name=='iksan':engine=import_module('detail.shopnorth35').transform(engine)
 if name=='iksan':engine=import_module('detail.central35').transform(engine)
 if name=='iksan':engine=import_module('detail.east35').transform(engine)
 if name=='iksan':engine=import_module('detail.eoyang35').transform(engine)
 if name=='iksan':engine=import_module('detail.line35').transform(engine)
 if name=='iksan':engine=import_module('detail.glass35').transform(engine)
 if name=='iksan':engine=import_module('detail.walk35').transform(engine)
 if name=='iksan':src=import_module('detail.ledger35').markup(src)
 # v36
 if name=='iksan':engine=import_module('detail.madong36').transform(engine)
 if name=='iksan':engine=import_module('detail.east36').transform(engine)
 if name=='iksan':engine=import_module('detail.west36').transform(engine)
 if name=='iksan':engine=import_module('detail.line36').transform(engine)
 if name=='iksan':engine=import_module('detail.yard36').transform(engine)
 if name=='iksan':engine=import_module('detail.walk36').transform(engine)
 if name=='iksan':src=import_module('detail.ledger36').markup(src)
 # v37
 if name=='iksan':engine=import_module('detail.roads37').transform(engine)
 if name=='iksan':engine=import_module('detail.east37').transform(engine)
 if name=='iksan':engine=import_module('detail.west37').transform(engine)
 if name=='iksan':engine=import_module('detail.line37').transform(engine)
 if name=='iksan':src=import_module('detail.ledger37').markup(src)
 # v38
 if name=='iksan':engine=import_module('detail.roads38').transform(engine)
 if name=='iksan':engine=import_module('detail.east38').transform(engine)
 if name=='iksan':engine=import_module('detail.west38').transform(engine)
 if name=='iksan':engine=import_module('detail.line38').transform(engine)
 if name=='iksan':src=import_module('detail.ledger38').markup(src)
 return src,engine
