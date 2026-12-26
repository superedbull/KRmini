// Last file: function declarations here replace the shared versions of the same name.
function homeCam(){
 const [lon,lat,a,e,w]=REGION.home||[D.lon,D.lat,-.25,.74,2600],[x,z]=loc(lon,lat)
 return {x,z,e,a,k:calcScale(off()?w*.65:w),px:0,py:0}
}
function resetTowns(town=''){
 exitMode();closeMenu();closePanel();stopRotate()
 $('roadStep').hidden=true
 // Tourist viewpoints and township names are not necessarily registry districts.
 activeTown=town.endsWith('동')&&S.some(r=>r[2]===town)&&D.buildings.some(b=>b[14]?.startsWith(town+' '))?town:''
 overview=town==='전체';query.value=categoryEl.value=''
 showShops=false;sightFocus=estateFocus=-1;filter()
 const p=(REGION.towns||[]).find(t=>t[0]===town)
 if(!p){fly(overview?fullCam():homeCam());return}
 const [x,z]=loc(p[1],p[2]);fly({x,z,e:.78,a:-.2,k:calcScale(off()?700:1150)})
}
function openRegionView(key){
 if(key.startsWith('coast-')&&typeof visitCoast==='function'&&visitCoast(key.slice(6)))return
 const i=SIGHTS.findIndex(s=>s.n&&key==='view-'+s.n)
 if(i>=0){visitSight(i);return}
 if(/^scene-\d+$/.test(key)&&SCENES[+key.slice(6)]){visitScene(+key.slice(6));return}
 cam=homeCam();limit();prepareCamera();dirty=true
}
function whereWalking(){
 if(walkTag&&hypot(eye.x-originPos[0],eye.z-originPos[1])<44)return walkTag
 if(abs(simTime-tagSince)>.75||!streetName){
  let best=50;streetName='거리 산책'
  for(const r of routes)if(!r.walk&&r.name!=='이면도로'){const d=nearestAlong(r,eye.x,eye.z)[1];if(d<best){best=d;streetName=r.name}}
  tagSince=simTime
 }
 return streetName
}
function sourceInfo(i){
 if(typeof apartmentTour!=="undefined"&&apartmentTour.ids.has(i)){
  const b=D.buildings[i],p=apartmentTour.byId.get(i)
  return "<p><b>"+esc(b[1])+"</b><br>"+esc(p.lot)+" · "+p.units+"세대 · "+p.blocks+"동<br>지도 배치 추정 모형입니다. 동별 높이·외벽·옥상과 시설 일부는 미확인입니다.</p>"
 }
 if(ST.quay5&&i===ST.quay5.shop)return '<p>청초호 부두 · 네이버 거리뷰 2026년 9월<br>상호와 정면을 대조했습니다. 외곽과 높이는 추정값입니다.</p>'
 if(ST.quay5&&i===17322)return '<p>이마트 속초점 · 네이버 거리뷰 2026년 9월<br>등록 외곽에 주차장 쪽 출입구와 외벽을 반영했습니다. 후면은 미확인입니다.</p>'
 if(typeof harbourStreet!=='undefined'&&harbourStreet.owns(i))return harbourStreet.sourceInfo(i)
 if(D.harrington?.ids.includes(i))return harringtonStreet.sourceInfo(i)
 if(ST.ureong&&(i===2576||i===2628))return '<p>우렁4길 · '+esc(D.buildings[i][14])+'<br>도로 경계를 대조해 '+(i===2576?'건물 앞쪽 외곽을 조정했습니다.':'부속동 위치를 약 1.9m 옮겼습니다.')+' 위치와 외곽은 추정값입니다.</p>'
 if(D.retiredBuildings?.includes(i))return '<p>현행 사진과 달라 지도에 표시하지 않는 원자료 외곽입니다.</p>'
 if(i<0)return '<p class="warning">건물 외곽과 일치하지 않아 간판을 배치하지 않았습니다.</p>'
 if(typeof resortOverlap!=='undefined'&&resortOverlap.includes(i))return '<p>이 작은 등록 외곽은 대포동 641-4입니다. 대포동 995의 롯데리조트 본관은 항공사진을 바탕으로 배치하여 높이와 외곽이 추정값입니다.</p>'
 if(typeof memorialOutline!=='undefined'&&i===memorialOutline)return '<p>대포동 178-67 등록 외곽에 인접한 참전기념탑입니다. 시설의 사업 지번과 외곽 지번이 달라 위치와 배치를 사진에 맞춰 추정했습니다.</p>'
 const b=D.buildings[i],high=b[6]===6||b[6]===8,level=b[6]===6||b[6]===7
 return '<div class="facts"><b>'+esc(b[1]||b[15]||'건물 정보')+'</b><p>'+esc([b[14],b[15]].filter(Boolean).join(' · '))+'<br>'+
  (high?'등록 높이 ':'추정 높이 ')+b[4]+' m · '+(level?'등록 지상 ':'추정 ')+b[5]+'층'+(b[16]?'<br>사용승인 '+esc(b[16]):'')+
  '<br>외곽 · V-World GIS건물통합정보'+(D.harrington&&i===1760?' (법대로 쪽 위치 약 0.4m 보정)':'')+'<br>'+(high&&level?'높이와 층수는 등록값입니다.':level?'높이는 등록 층수로 추정했습니다.':b[6]===2?'층수는 상가 층 정보로 추정했습니다.':high?'층수는 등록 높이로 추정했습니다.':'높이와 층수는 용도와 면적으로 추정했습니다.')+
  (b[0]==='apartments'?'<br>외벽 색과 글자는 추정입니다.':'')+'</p></div>'
}
