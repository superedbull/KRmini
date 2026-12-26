// Independent component-level evidence. A parcel review never promotes a
// building, its neighbours or unseen features to a verified state.
'use strict'
const items=['주동외벽','옥상','천장·차양','문주','경비실','내부도로','지하주차장입구','주차구획','놀이터','어린이집','운동시설','상가','조경']
const checked='2026-12-26'
const pending='대기',partial='일부확인',recheck='재검토'
const notes=new Map()
const extra=[]
function add(key,doc,features){
 if(notes.has(key))throw Error('중복 부속시설 근거 '+key)
 for(const item of Object.keys(features))if(!items.includes(item))throw Error('미등록 검수 항목 '+item)
 notes.set(key,{doc:'sokcho/'+doc+'.md',features})
}
function model(area,index,name,address,features){
 const task='M-'+area+'-'+index
 extra.push({task,model:'ST.'+area+'.ids['+index+']',b:{1:name,14:address}})
 add(task,area,features)
}
// Stable keys from building-review.csv. Changes to the source geometry
// or attributes must be rechecked. Numeric building indices can be reused.
const rose=(hash,features)=>add('B-'+hash,'estate9',features)
const shared={
 내부도로:'단지 공용 동선. 양쪽 출입구, 중앙 통로와 전용 지선 세 곳. 관통 주행은 미확인',
 주차구획:'단지 공용 구획. 8판 북쪽 51면과 9판 추가 46면은 표시량',
 조경:'중앙 화단과 동 사이 수목. 수량과 위치는 근사치'
}
rose('2553e8f0d7a985ac',{옥상:'101동 장축과 지붕 방향. 세부 설비 미확인',놀이터:'서측 일반지도 표기와 바닥 위치. 기구 미확인'})
rose('b1f0648e2e1c9116',{주동외벽:'102동 측벽 번호와 주차장 쪽 보도. 거리뷰 촬영월 미확인',옥상:'102동 지붕 방향과 색상',어린이집:'102동 단비어린이집 지도 표기. 실제 현관과 간판 미확인'})
rose('f1c2812509d00cbb',{주동외벽:'103동 로제비앙과 동 번호, 청회색 띠, 갈색 하부',옥상:'꺾이는 동쪽 날개와 장축 지붕'})
rose('53cfeeee24b9b0dc',{주동외벽:'104동 동측 저층 창호·난간·외벽 배색',옥상:'박공 끝과 지붕 방향',지하주차장입구:'104동 기둥 양쪽 개구부와 진입 표지. 지하 경사와 내부 미확인',...shared})
rose('eca7dac27b874479',{옥상:'105동 남측 장축 지붕. 가려진 면의 기계류 미확인'})
rose('da71d32952bab51d',{주동외벽:'106동 계단실 창과 현관 번호판',옥상:'남측 굴곡과 지붕 방향','천장·차양':'현관 캐노피와 붉은 띠. 하부 재료 미확인'})
rose('ad11901ad8505b51',{문주:[recheck,'정문 위치만 확인. 문주와 차단기 유무 미확인'],경비실:[recheck,'정문 옆 108동 소형 외곽. 경비 용도와 창호 미확인']})
rose('db5094ffcdac0449',{상가:'111동 2층 상가 위치와 동쪽 접근로. 점포별 간판 미확인',옥상:'녹색 지붕. 시설물 높이 미확인'})
const port=(hash,features)=>add('B-'+hash,'harbor9',features)
port('faeefa6787b07214',{주동외벽:'영금정아파트 101동 남측 유리 발코니와 창틀',옥상:'녹색 지붕. 북측 세부 미확인'})
port('66d1d5ca7adc7d59',{주동외벽:'활어센터 남측 슬래브와 난간, 동쪽 둥근 끝',옥상:'북쪽 큰 덮개와 원형 장식','천장·차양':'청록 차양과 살대',상가:'부두 상가 전면. 개별 입점 현황 미확인',내부도로:'동명항 공용 주차장 입구와 부두 접근 통로. 중간 굴곡 추정',주차구획:'동명항 공용 주차장 표시 86면. 운영 주체 미확인'})
port('413dc51927591532',{주동외벽:'붉은대게 위판장 동쪽 금속문과 흰 표지',옥상:'위판장 옥상 난간'})
port('8e7d23ec5747b8c7',{주동외벽:'수협 전면 유리와 회색 띠. 건물 경계 미확인'})
for(const [j,wing] of ['서측','동측'].entries())model('harbor9',j,'동명항 부두 '+wing,'',{
 주동외벽:'단층 출입문 열. 실제 대장 동 수 미확인',옥상:'연속된 청록색 지붕과 이음부',상가:'부두 상가 열의 위치. 상호와 점포 귀속 미확인'
})
add('B-ff9996d74c8ad8a4','daepo9',{주동외벽:'라마다 저층 석재와 유리 띠, 객실부와 붉은 글자',옥상:[recheck,'옥상 상자 위치와 기계실 치수 추정']})
for(const [j,wing] of ['북동','중앙','남측'].entries())model('daepo9',j,'카시아 속초 '+wing,'대포동 937',{
 주동외벽:'발코니 띠와 세로 코어, 상층 연결부. 층별 치수 추정',옥상:'돌출 지붕. 옥상 기계류 추정'
})
const campus=(hash,features)=>add('B-'+hash,'campus9',features)
campus('3707443d172f98c6',{주동외벽:'의회동 전면 기둥 일곱 개와 계단, 출입구','천장·차양':'의회동 캐노피. 천장 상세 미확인'})
campus('b4d16cdd6b224801',{옥상:'시청 본관 녹색 지붕',내부도로:'청사 공용 진입로 및 회차 동선',주차구획:'청사 단지 표시 64면',조경:'청사 진입부 식재 구간'})
campus('4796c2648c8bbfa3',{경비실:'시청 수위실 위치와 외곽',주동외벽:'수위실 창과 처마'})
campus('7eaccec9037b03aa',{주동외벽:'차고동 정면 개구부와 기둥'})
campus('d53a6ed55874e1a9',{'천장·차양':'영랑호리조트 캐노피와 천장 패널',옥상:'녹색 옥상. 설비 치수 추정',내부도로:'리조트 앞 접근로',주차구획:'리조트 전면 표시 60면',조경:'리조트 앞 식재 구간'})
campus('09671d1dd99267e9',{옥상:[recheck,'씨크루즈호텔 항공 시차로 설비 위치 판독 보류']})

add("B-c88ea1aa0a88c118","west10",{"주동외벽":"교동로 코너의 유리창과 두 면의 짙은 남색 띠","상가":"교동로 36 GS25 간판을 거리뷰와 점포 원장에서 확인"})
add("B-47345aff9e8bfa8f","west10",{"주동외벽":["재검토","회색 금속 외벽, 작은 창. 창고 원장과의 일대일 대응은 추가 검토"]})
add("B-e39a3c6a559624da","west10",{"주동외벽":"골목 측 회색 외장, 검정 저층부와 붉은 창틀","상가":"주차장 안내·BLACK YAK 표기와 점포 원장의 속초점 대조"})
add("B-f62c2dd216ccb8d8","west10",{"주동외벽":"골목 쪽 황색 벽과 짙은 띠. 개별 점포 확인 보류"})
add("B-5992f224422fad59","west10",{"주동외벽":"교동로1길 서쪽 접근부 오른쪽 건물의 밝은 외장과 창 띠"})
add("B-aa8d2b16c50e8b36","east10",{"주동외벽":"무궁화아파트의 옅은 백색 벽과 측창, 서쪽 금속 난간 및 하부 개구부","옥상":"밝은색 장축 지붕. 개별 설비는 미확인","천장·차양":"서측 녹색 계열 곡면 차양과 동측 출입부 작은 차양. 아래 천장은 미확인","내부도로":"북쪽에서 양쪽으로 갈라져 남쪽으로 돌아가는 통로. 통행 방향 미확인","주차구획":"서쪽 직각 주차열과 정차 차량. 표시는 10면 6대로 근사","조경":"서쪽 벽을 따른 낮은 관목과 남북 끝 녹지. 수종 미확인"})
add("B-35b4085e9ab9a65c","east10",{"주동외벽":"영랑빌라 동측 적벽돌, 수직 유리창과 금속 난간. 후면은 미확인"})
add("B-ef94ff4fb2dd5c65","passes10",{"주동외벽":"세차장 서쪽의 회색 금속 판재와 상단 가로창, 녹색 울타리"})
add("B-45008afaa7a98808","passes10",{"주동외벽":"카누경기장 호수 쪽 밝은 외벽과 갈색 셔터. 셔터 개수는 모형에서 단순화"})
add("B-54de2b9c336cd98c","passes10",{"주동외벽":["재검토","주택의 밝은 벽과 분홍색 기단, 개별 동 대응 재확인"]})

const groups=require('./apartments9.json')
for(const [j,name,lot] of [
 [21513,'인트레빌하버뷰 법대로 상가','동명동 287'],[21514,'대박문어유통','청호동 부두'],[21515,'CU','용촌길 입구'],
 ...[21516,21517,21518,21519].map(i=>[i,'체스터톤스 속초','교동 1024-1'])
])extra.push({task:'M-prior-'+j,model:'D.buildings['+j+']',b:{1:name,14:lot}})
const unit=(key,n,doc,features)=>add('M-apt-'+key+'-'+(n-101),doc,features)
unit('5397',102,'aptSouth9',{주동외벽:'청대로 방면 회백색 바탕, 회갈색 수직 구획, 저층부와 창. 2024년 5월',조경:'차도 쪽 수목과 방음벽. 개별 위치 보류'})
unit('6887',101,'aptSouth9',{주동외벽:'백회색 외벽과 청회 격자창. 2025년 8월'})
unit('3213',102,'aptEast9',{주차구획:'102·103동 주변 주차열 배치만 추정. 내부 통행 보류'})
unit('ocean',101,'aptEast9',{놀이터:'101·102동 사이 표기와 남동쪽 놀이 공간. 시설물 미확인'})
unit('3131',102,'aptEast9',{조경:'북측 녹지. 수량과 수종 추정'})
unit('5790',102,'aptEast9',{내부도로:'북쪽 R1642 진입부. 내부 미확인'})
unit('heights',101,'aptNorth9',{내부도로:'단지 진입과 회차로 단순화',주차구획:'지도에서 보이는 주차열의 배치 추정',놀이터:'지도 표기. 놀이기구 보류'})
unit('elcru',101,'aptNorth9',{내부도로:'단지 접근로와 통로 위치 추정',주차구획:'주차열 단순화',놀이터:'지도 표기. 놀이기구 보류'})
unit('5472',101,'aptSouth9',{내부도로:'단지 서쪽 입구와 원형 교통섬. 폭은 추정'})
unit("5397",105,"homes10",{"주동외벽":"105동 측벽의 회갈색 저층부, 돌출 띠와 상층 창. 가려진 후면은 미확인","문주":"서쪽 출입구 직선형 석재 문주와 안쪽 횡단보도","경비실":["재검토","문주 남측의 녹색 유리 부스. 실제 업무와 출입 통제 시간은 미확인"],"지하주차장입구":"서쪽 안쪽 낮은 덮개, 주황색 차단기 기계, 중앙 분리대와 흰 선. 지하 내부 미확인","천장·차양":"지하 주차장 입구의 가로 살과 차양. 재료와 깊이는 추정","내부도로":"서쪽 출입부에서 105동 옆 지선으로 갈라지는 길과 차단기 앞 접속","조경":"부스 뒤 수목과 105동 인접 화단. 수종과 수량은 미확인"})
unit("5397",104,"homes10",{"상가":"서측 도로 쪽 104동 인근 상가 띠 위치. 개별 점포 대응은 미확인","내부도로":"서문에서 104동 옆 남쪽 지선 방향, 흰색 횡단보도. 내부 연장부는 추정"})
unit("5397",103,"homes10",{"놀이터":"103동 북서쪽 지도 표기와 놀이터 바닥. 개별 기구 미확인","옥상":"동쪽 진입부 남측 주동 끝 밝은 평지붕과 코어. 위성 시차로 위치와 동별 설비 추정"})
unit("5397",108,"homes10",{"옥상":"북측 주동 밝은 지붕과 굴곡. 뒤편 경사와 세부 설비 미확인","운동시설":["재검토","북쪽 작은 녹색 장방형 구획만 대조. 종목과 기구 미확인"]})
unit("6887",102,"homes10",{"주동외벽":"정문 맞은편 흰색 외장, 청록 수평 띠와 적갈색 수직면. 위치와 창호 수는 추정","문주":"남측 흰 곡선 문주와 양쪽 지지부","경비실":["재검토","남측 문주 동쪽 유리 부스. 경비실 용도는 미확인"],"내부도로":"남측 입구에서 북서쪽으로 꺾이는 차로. 보행 계단과 분리","지하주차장입구":"남측 단차형 벽체와 OUT·P·IN 표식, 중앙 차단기, 우측 계단","상가":"정문 동쪽 유리 상가와 넓은 마당. 개별 상호·호실 미확인","조경":"문주 옆 수목과 계단 쪽 화분의 위치. 수량 미확인"})
unit("6887",104,"homes10",{"운동시설":"서북쪽 운동시설 표기와 항공영상의 바닥. 외곽은 단순화, 기구 미확인","놀이터":"104동 남동쪽 놀이터 위치와 색상. 기구와 수량 미확인","조경":"북쪽 진입로 서측 보도와 수목. 위치·수량은 근사"})
unit("6887",105,"homes10",{"주동외벽":"북측 진입부에 닿은 저층 벽체의 회갈색 판과 청록색 띠. 동별 귀속은 근사","지하주차장입구":"북측 녹색 테두리, 검은색 OUT·P·IN 상부와 노란 구획선","내부도로":"청호로34번길에서 분기하는 양방향 통로와 입구의 단차. 지하 내부 보류","옥상":"북쪽 중앙 주동의 밝은 지붕과 높낮이. 위성 시차로 세부 설비는 미확인"})
unit("6887",106,"homes10",{"어린이집":"106동 인접 어린이집 지도 표기. 출입구와 간판은 판독 보류","옥상":"북동쪽 끝의 밝은 지붕과 코어 윤곽. 개별 설비·후면은 미확인"})
const inventory=[]
let displayed=0
for(const p of groups){
 for(let j=0;j<p.blocks;j++){
  const index=p.ids[j],number=p.key==='heidi'?['삼성','울산바위'][j]:p.blocks===1?'주동':(101+j)+'동'
  const name=p.name+' '+number
  const key='M-apt-'+p.key+'-'+j
  const model=p.plan?'배치도 '+p.key+' '+number:'ST.apartments9.ids['+displayed+']'
  if(!p.ids.length){
   if(!p.plan)displayed++
   extra.push({task:key,model,b:{1:name,14:p.lot}})
  }else if(index>=21506)extra.push({task:key,model:'D.buildings['+index+']',b:{1:name,14:p.lot}})
  inventory.push([p.key,p.name,p.type||'공동주택',p.lot,p.units,p.blocks,number,p.plan||'지도',index??model,
   ...(p.towers[j]?.slice(0,2)||[null,null]),p.status,'sokcho/'+p.doc+'.md'])
 }
}
function facilities(lots,out,csv){
 csv(out,'apartment-sites','단지키 단지명 형태 지번 단지세대수 단지동수 동 구분 모형참조 추정X 추정Z 비고 출처',inventory)
 const totals=Object.fromEntries(items.map(k=>[k,{[pending]:0,[partial]:0,[recheck]:0}]))
 const seen=new Set(),evidence=[]
 let reviewed=0
 const rows=[...lots,...extra].map(({task,b,i,model})=>{
  if(!task||seen.has(task))throw Error('부속시설 건물키 중복 또는 누락 '+task)
  seen.add(task)
  const entry=notes.get(task)
  if(entry)reviewed++
  const cells=items.map(item=>{
   const v=entry?.features[item]
   const [status,note]=Array.isArray(v)?v:[v?partial:pending,v]
   totals[item][status]++
   if(note)evidence.push([task,item,status,entry.doc.endsWith("10.md")?"2026-12-27":checked,note,entry.doc])
   return status
  })
  return [task,model?'원장외모형':'GIS',i,model||'',b[14],b[1],...cells,entry?.doc||'']
 })
 csv(out,'facility-review','건물키 구분 건물번호 모형참조 지번 이름 '+items.join(' ')+' 근거문서',rows)
 csv(out,'facility-evidence','건물키 항목 상태 열람일 판독범위와한계 근거문서',evidence)
 return {gis:lots.length,supplemental:extra.length,total:rows.length,reviewedBuildings:reviewed,
  reviewedItems:evidence.length,items:totals,unmatched:[...notes.keys()].filter(k=>!seen.has(k))}
}
module.exports=facilities
