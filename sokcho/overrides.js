// Last file: function declarations here replace the shared versions of the same name.
function homeCam(){const [x,z]=loc(128.5945,38.2035);return {x,z,e:.72,a:-.3,k:calcScale(off()?1500:2300),px:0,py:0}}
function resetTowns(town=''){
 exitMode();closeMenu();closePanel();stopRotate()
 activeTown=town==='전체'?'':town;overview=town==='전체';query.value=categoryEl.value=''
 showShops=false;sightFocus=estateFocus=-1;filter()
 const p={'동명동':[128.5965,38.2110],'중앙동':[128.5903,38.2045],'조양동':[128.5975,38.1905],'교동':[128.5815,38.2035],'대포동':[128.6050,38.1765]}[town]
 if(!p){fly(overview?fullCam():homeCam());return}
 const [x,z]=loc(...p);fly({x,z,e:.78,a:-.2,k:calcScale(off()?700:1150)})
}
function openingView(){
 const key=location.hash.slice(1)
 if(key.startsWith('apt-')&&visitBlock(+key.slice(4)))return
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
 if(i<0)return '<p class="warning">건물 외곽과 일치하지 않아 간판을 배치하지 않았습니다.</p>'
 const b=D.buildings[i],high=b[6]===6||b[6]===8,level=b[6]===6||b[6]===7
 return '<div class="facts"><b>'+esc(b[1]||b[15]||'건물 정보')+'</b><p>'+esc([b[14],b[15]].filter(Boolean).join(' · '))+'<br>'+
  (high?'등록 높이 ':'추정 높이 ')+b[4]+' m · '+(level?'등록 지상 ':'추정 ')+b[5]+'층'+(b[16]?'<br>사용승인 '+esc(b[16]):'')+
  '<br>외곽 · V-World GIS건물통합정보<br>'+(high&&level?'높이와 층수는 등록값입니다.':level?'높이는 등록 층수로 추정했습니다.':b[6]===2?'층수는 상가 층 정보로 추정했습니다.':high?'층수는 등록 높이로 추정했습니다.':'높이와 층수는 용도와 면적으로 추정했습니다.')+
  (b[0]==='apartments'?'<br>외벽 색과 글자는 추정입니다.':'')+'</p></div>'
}
// Woodland keeps green crowns in spring. Blossom belongs to parks and streets.
function grove(){
 for(const [x,z,r,wood] of TREES){
  const y=altitude(x,z),h=hashUnit(floor(x*3753+z*92)),s=wood?.38+.619*h:h,m=leaves[floor(s*leaves.length)]
  const t=ring(x,y-.28,z,.155,.16,3,s),u=ring(x,y+1.56*r,z,.10,.10,3,s)
  join(t,u,bark)
  crown(x,y+1.83*r,z,r,m,s*14,6)
  facadeTrees.push([x,y,z,r,m,s])
 }
}
