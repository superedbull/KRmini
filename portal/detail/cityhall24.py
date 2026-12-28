"""Tie the two façade studies to NGII 35604029 and close their envelopes."""
from pathlib import Path
from .places24 import swap

def transform(engine):
    src=Path(__file__).with_suffix('.js').read_text()
    engine=swap(engine,'function officeSites(){',src+'\nfunction officeSites(){')
    engine=swap(engine,' D.buildings.push(...buildings)\n // AL_D010',' D.buildings.push(...buildings)\n retireCivic24()\n // AL_D010')
    engine=swap(engine,'function hitsLot(x,z,r){','function hitsLot(x,z,r){\n if(hallObstacle24(x,z,r))return true')
    a=' if(typeof riverGround!=="undefined")riverGround(g,near,line,density,overview)'
    engine=swap(engine,a,a+"\n if(near({x:-2608,u:-2450,z:1413,v:1614}))plaza24(line,overview)")
    a='civicParking();parkFurniture()'
    engine=swap(engine,a,a+';buildHall24()')
    a=' if(p.busongLibrary16){'
    engine=swap(engine,a,""" if(p.civic24){
  fill(0,0,1,1,p.bg)
  const city=p.siteText==='익산시청'
  if(city)for(let j=0;j<4;j++)fill(.021+(3-j)*.022,.12+j*.204,.186-(3-j)*.044,.132,['#f4b25a','#a5d16c','#42bdc0','#8d88c7'][j])
  textFit(p.siteText,city?.6:.5,.342,city?.74:.95,.56,p.ink)
  textFit(city?'Iksan City Hall':'Iksan City Council',city?.6:.5,.794,city?.72:.92,.25,p.ink)
  return
 }
"""+a)
    engine=swap(engine,"new Set(['익산시청부지','익산시청',","new Set(['익산시의회','익산시의회동','시의회','익산시청부지','익산시청',")
    engine=swap(engine,"주소 기준 위치입니다. 이전 청사 오류 일부는 제거했으나 도시 지도 신청사 전체 형상은 아직 미구현입니다.",'<a href="#cityhall">신청사와 광장 보기</a> · <a href="#council">익산시의회 보기</a>')
    engine=swap(engine,"이 부지의 기존 모형에는 이전 청사 건물 정보 일부가 남아 있습니다. 신청사 외곽과 출입구, 개별 점포 위치는 확인 중입니다.",'남중동 60 · <a href="#cityhall">익산시청 전경 보기</a>')
    engine=swap(engine,"return {x,z,y:altitude(x,z),name:'익산시청',t:'cityhall',ids}","return {x,z,y:altitude(x,z)+20,name:'익산시청',t:'cityhall',ids}")
    a=" if(key==='pyeonghwa-bridge'){"
    return swap(engine,a,""" if(key==='cityhall'){
  focusScene([key,'익산시청',-2520,1509,-.12,.45,164,196,17,819],true);return
 }
 if(key==='council'){
  focusScene([key,'익산시의회',-2482,1506,.52,.35,77,98,10,825],true);return
 }
"""+a)
