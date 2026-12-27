const walks=[
 ['영등동','고봉로30길',-1361.3,611.16,1.52,-.105,2.12],
 ['어양동','부송1로',-140.38,559.95,1.84,-.105,2.1],
 ['부송동','무왕로25길',675.9,65.01,6.64,-.10,2.03],
 ['영등동','제일1차',-1356,596,1.75,.22,36,'제일아파트 106동'],
 ['어양동','어양주공 4단지',-158,538,1.48,.18,27,'어양주공 4단지 401동'],
 ['부송동','부영5차',641,-109,-1.14,.28,35,'부영아파트 502동'],
 ['어양동','어양공원',0,0,0,0,2.0,2],
 ['부송동','부송공원',0,0,0,0,2.0,9],
 ['어양동','중앙체육공원 축구장',103,1498,.01,.34,16],
 ['영등동','무왕로',-847,396.1,1.54,-.09,2.35],
 ['영등동','익산시민공원',0,0,0,0,2.0,4],
 ['어양동','이편한세상어양',-91,918,1.06,.53,282,46],
 ['어양동','쌍용아파트',-303,1036,-.91,.605,224,10],
 ['부송동','포레나 익산부송',335,209,-.52,.49,268,52],
 ['부송동','부송 데시앙',452,-402,-.35,.56,309,24],
 ['부송동','부송 아이파크',463,-216,-.54,.56,329,23],
 ['부송동','하나리움',106,-180,.2,.51,259,23],
 ['어양동','하나로 가로수길',-171,1122,-.306,-.095,2.2],
 ['부송동','부송도서관',677,-176,-.42,.61,186,9],
 ['어양동','쌍용 108동 앞',-205,1053,-1.16,.199,13],
 ['어양동','이편한세상 105동',-119,774,-3.07,-.135,64],
 ['영등동','무왕로 대로변',-1113,393,.28,.65,328,15],
 ['영등동','맥도날드 영등DT',-1140,391,-2.81,-.018,5.9],
 ['영등동','롯데마트 익산점',-1037,365,.394,.34,111,14],
 ['영등동','홈플러스 익산점',-1214,359,.563,.358,129,17],
 ['영등동','CGV 익산',-1102,382,2.66,-.15,8],
 ['어양동','무왕로와 하나로',-357.65,379.1,.022,1.32,191,1],
 ['어양동','예안교회',293,748,-.62,.52,160,9],
 ['영등동','제일1차 단지 안길',-1232,548,-.22,.88,284,8],
 ['어양동','어양공원 산책로',-219,689,-.15,.76,209,6],
 ['영등동','신호등 앞에서',-1158,398,1.55,-.056,2.1],
 ['마동','마동교회 전경',-2156.6,1871,.293,.426,83,13.2],
 ['마동','마동교회 정면',-2136.81,1910,-.366,-.274,5.39],
 ['마동','교회 주차장과 서쪽 입구',-2175.8,1899,.636,-.267,5.95],
 ['어양동','무왕로20길 GS25',-508.6,671.7,-2.04,-.095,1.87],
 ['마동','종탑과 십자가',-2146.8,1874.1,.07,.36,32,23.7],
 ['영등동','동신 111동',-1056.6,865.4,1.216,.397,86,21.9],
 ['영등동','우남그랜드타운 101동',-644.4,143,.899,.395,80,19.5],
 ['부송동','우미 102동',632,513,1.04,.36,72,14.8],
 ['어양동','이편한세상 102동',-179.45,897.8,1.916,.414,146,41],
 ['영등동','약촌로 신일아파트 앞',-1064,1126,.078,1.48,198,5],
 ['신동','신동로 청솔아파트 앞',-1737,326,-.34,1.48,189,7],
 ['부송동','우남아파트 안길',1174,216,.135,1.522,201,7],
 ['신동','원광대학교병원',-2352,-283,.119,.384,161,18.5],
 ['신동','익산시보건소',-1738,114,.454,.381,97,7.8],
 ['신동','익산병원',-1739,29,.56,.435,115,16.2],
 ['신동','원광대병원 정문',-2354,-251,-.192,.36,67,8.6],
 ['마동','오투그란데 글로벌카운티',-2136,1828,1.46,.6,210,21],
 ['부송동','온마트와 주차장',429,702,-1.21,.54,148,4.7],
 ['부송동','스타벅스 익산부송점',456,748,-.94,.384,51,4.1],
 ['영등동','스타벅스 익산영등DT점',-1521,289,.106,.33,45,5.28],
 ['영등동','스타벅스 익산영등점',-1093,410,3.17,.346,39,4.1],
 ['영등동','스타벅스 익산어양점',-501,-287,-1.11,.375,52,4.4],
 ['어양동','무왕로 서쪽 진입부',-398,383,1.573,.55,121,1],
 ['어양동','하나로 남쪽 진입부',-350,411,-.218,.646,111,1],
 ['영등동','롯데마트 정면 광고판',-1061.9,377.5,.102,.36,34,12.25],
 ['마동','지원중학교 일대',-2264,2439,.32,.79,515,9],
 ['동산동','동산초와 제일아파트',-1940,3260,.19,.73,625,16],
 ['인화동','인화동 제이파크',-2660,3455,.21,.67,533,14],
 ['인화동','익산인화행복주택',-2840,3905,.48,.58,365,14],
 ['인화동','익산인화행복주택 중앙마당',-2847.5,3894.0,-.52,-.04,2.2],
 ['어양동','에스파크 · 에스파크센텀',-42,1068,.51,.63,134,16],
 ['영등동','롯데마트 서쪽 주차장',-1070,319,.46,.99,185,12],
 ['영등동','제일3차 501동',-875,164,-.97,.41,104,21],
 ['영등동','골든캐슬 101동',-1067,580,.96,.47,101,21],
  ['모현동','배산휴먼시아 5단지',-4445,565,.38,.61,337,15],
  ['송학동','송학 지안리즈',-5160,2355,-.34,.60,310,19],
  ['신동','원광대학교 인문관',-2443,-1031,.25,.73,256,12],
  ['모현동','배산제일풍경채 에듀파크',-4312,1626,.53,.63,330,19],
  ['송학동','익산라송센트럴카운티',-5059,2193,-.17,.68,366,28],
  ['송학동','익산더샵',-5007,1956,-.16,.70,320,21],
  ['모현동','배산로3길 상가',-4429.08,1669.12,-1.20,.03,43,8],
 ['동산동','그린팰리스 · 중앙광장',-1827,3602,.25,.78,331,19],
 ['모현동','익산경찰서 · 본관과 정문',-4153,954,.16,.64,193,6],
 ['동산동','이마트 · 동익산사거리',-2527,3509,.96,.59,208,13],
 ['창인동','익산역 · 동부광장',-3582,2412,-.98,.54,265,9],
 ['창인동','KTX · 승강장과 선로',-3574,2249,-.23,.74,328,4],
 ['동산동','스타벅스 익산동산DT점',-2476,3660,2.09,.39,65,5],
 ['모현동','스타벅스 익산모현점',-3903,1496,-2.78,.39,54,4],
 ['신동','스타벅스 익산원광대점',-2585,-207,-2.62,.45,58,7],
 ['어양동','중앙체육공원 · 연못과 코트',12,1375,-.1,.95,518,4],
 ['영등동','익산시민공원 · 트랙과 잔디구장',-848,-223,.14,1.04,398,5],
 ['동산동','그린팰리스 209동',-1795,3666,-.55,.44,115,20],
 ['창인동','KTX · 북측 진입선',-3507,2043,-.98,.41,200,4],
 ['모현동','롯데시네마 · 선화로와 배산로',-4147,1351,-.38,.41,155,20],
 ['모현동','배산라움엘포레 · 동서로',-3235,723.7,-3.05,.41,94,20],
 ['창인동','KTX · 열차 따라가기',-3550,2170,-1.84,.36,81,3],
 ['익산역','중앙지하차도 · 동쪽 입구',-3520,2432,-1.08,.45,103,3],
 ['송학동','중앙지하차도 · 군익로',-4039,2273,1.95,.46,154,2],
 ['익산역','송학동까지 지하차도 주행',-3490,2443,-1.25,.07,120,2],
 ['배산','휴먼시아 4·5단지와 부영 2차',-4494,810,.10,.82,676,24],
 ['배산','오투그란데와 부영 1차',-4574,1115,.06,.78,625,24],
 ['장신','휴먼시아 1·2·3단지',-4867,1496,.41,.79,723,21],
 ['모현동','이지움 골든뷰와 오투그란데 프리미어',-4635,1800,.19,.69,392,25],
 ['배산','5단지부터 익산더샵까지',-4700,1252,.38,.99,1670,17],
 ['모현동','유블레스 랜드마크 47',-3888,2265,-.19,.55,308,65],
 ['모현동','익산가온초등학교',-4333,659,.09,.85,225,9],
 ['오산면','영만초등학교와 장신휴먼시아',-4921,1594,.047,.91,202,9],
 ['오산면','영만초등학교 정문',-4922,1567,3.26,.37,96,7],
 ['동산동','동천로 석축과 경사로',-1795,3686,-2.36,.025,92,3],
 ['동산동','그린팰리스 단차와 동천로',-1812,3700,-.68,.54,146,7]
]
if(typeof riverTrips!=='undefined')for(let [,v] of riverTrips)walks.push(v)
let walkTag='',originPos=[0,0],tagSince=-1,streetName=''
function whereWalking(){
 if(walkTag&&hypot(eye.x-originPos[0],eye.z-originPos[1])<44)return walkTag
 if(abs(simTime-tagSince)>.75||!streetName){
  let best=50;streetName='거리 산책'
  for(let r of routes)if(!r.walk&&r.name!=='이면도로'){let d=nearestAlong(r,eye.x,eye.z)[1];if(d<best){best=d;streetName=r.name}}
  tagSince=simTime
 }
 return streetName
}
function visitStreet(j){
 $('roadStep').hidden=true
 $('hops').hidden=true;closeMenu();closePanel();exitMode()
 let [town,name,x,z,a,e,h,extra]=walks[j]
 if(j===97&&dongcheon){
  const [u,,v]=dongcheon(409,-1.2),[X,,Z]=dongcheon(429,6.9)
  cam.x=u;cam.z=v;enterMode('drone')
  const yaw=Math.atan2(X-u,v-Z)
  Object.assign(eye,{x:u,z:v,a:yaw,e:.012,agl:3.15,zoom:off()?.50:.79,facadeView:{x:u,z:v,a:yaw}})
  originPos=[u,v];walkTag=town+'　'+name
  tick(0);prepareCamera();dirty=true;return
 }
 if(j===96&&ym){
  const [u,v]=ymAt(37.6,-82)
  cam.x=u;cam.z=v;enterMode('drone')
  Object.assign(eye,{x:u,z:v,a:PI+ym.angle,e:.046,agl:8.55,zoom:off()?.54:.8,facadeView:{x:u,z:v,a:PI+ym.angle}})
  originPos=[u,v];walkTag=town+'　'+name
  tick(0);prepareCamera();dirty=true;return
 }
 if(j===87&&infillWest){
  enterMode('passage');return
 }
 if(j===73||j===74||j===81)ktxEpoch=simTime+(j===81?31:0)
 if(j===69&&western){
  const sign=panels.find(p=>p.siteText==='COFFEE FLOWER')
  if(sign){
   const d=13.75
   cam.x=sign.x+d*sign.dz;cam.z=sign.z-d*sign.dx
   enterMode('drone')
   const agl=sign.y-altitude(cam.x,cam.z)+.55
   const zoom=min(width*.79/13.2,heightPx*.81/18)*d/max(.57*width,.84*heightPx)
   Object.assign(eye,{a:Math.atan2(-sign.dz,-sign.dx),e:.04,zoom,agl})
   originPos=[eye.x,eye.z];walkTag=town+'　'+name
   tick(0);prepareCamera();dirty=true;return
  }
 }
 if(j===55){
  // Hover in the street, looking along the exact normal of the poster.
  // Keep all the buildings (including CGV across the street) visible.
  const ad=panels.find(p=>p.venue==='brand/martPoster')
  if(ad){
   const dist=20,agl=ad.y+.54
   x=ad.x+ad.dz*dist;z=ad.z-ad.dx*dist
   cam.x=x;cam.z=z;enterMode('drone')
   const zoom=min(width*.75/ad.w,heightPx*.531/ad.h)*dist/max(.57*width,.84*heightPx)
   Object.assign(eye,{x,z,a:Math.atan2(-ad.dz,-ad.dx),e:0,agl:agl-altitude(x,z),zoom})
   originPos=[x,z];walkTag=town+'　'+name
   tick(0);prepareCamera();dirty=true;return
  }
 }
 if(j>=11&&j<=18&&j!==17||j===21||j===23||j===24||j>=26&&j<=29||j===31||j>=35){
  stopRotate();move=null;overview=false;activeTown=town
  cam={x,z,a,e,k:calcScale(off()?(j===26?143:j===47?167:j>=43?h*.89:j===31?h*.81:h*.66):h),px:0,py:0,lift:extra}
  if(j===92){
   const wide=width>1.23*heightPx
   cam.a=wide?-1.18:.38
   cam.k=max(.1,wide?min((width-98)/1910,(heightPx-143)/850):min((width-40)/1010,(heightPx-235)/1520))
  }
  if(j===90||j===88)cam.k=min(cam.k,max(.1,(heightPx-(off()?260:193))/(j===90?580:550)))
  if(j===95)cam.k=min((width-(off()?37:135))/149,max(.2,heightPx-(off()?260:158))/118)
  if(j===93)cam.k=min(cam.k,max(.1,(heightPx-160)/197))
  if(j===84){
   ktxEpoch=simTime-30;railFollowing=true;followKTX()
  }
  limit();prepareCamera();dirty=true;return
 }
 if(typeof extra==='number'){
  const w=walkers.find(w=>w.path===parkPaths[extra]&&w.kind==='dog')
  const t=simTime+w.seed,d=w.phase+(floor(t/17)*12.8+min(t%17,12.8))*.82*(1+w.seed*.015)
  let here=parkPosition(w.path,d-5.2,-.45),there=parkPosition(w.path,d+1)
  x=here[0];z=here[1];a=Math.atan2(there[0]-x,z-there[1]);e=.13
 }else if(typeof extra==='string'){
  let i=D.buildings.findIndex(b=>b[1]===extra)
  const p=panels.filter(p=>p.index===i&&p.apt&&p.style.role!=='lower'&&p.style.part!=='lower').sort((p,q)=>hypot(p.x-x,p.z-z)-hypot(q.x-x,q.z-z))[0]
  if(p){
   let side=j===5?.95:-.90
   x=p.x+p.dz*34+p.dx*side*34;z=p.z-p.dx*34+p.dz*side*34
   a=Math.atan2(p.x-x,z-p.z)-side*.265
   h=p.y-altitude(x,z)+6;e=.32
  }
 }
 cam.x=x;cam.z=z
 enterMode(h>4?'drone':'walk')
 Object.assign(eye,{x,z,a,e,agl:h,zoom:1})
 originPos=[x,z];walkTag=town+'　'+name
 tick(0);dirty=true
}
$('hops').innerHTML='<div class="row"><h2>동네 둘러보기</h2><span class="grow"></span><button id="hopClose" aria-label="장소 닫기">✕</button></div>' +[...(typeof riverTrips==='undefined'?[]:riverTrips.map((_,k)=>k+99)),...(western?[70,80,71,72,82,83,73,74,84,81,...(infillWest?[85,87,86,93,92,88,94,89,90,95,96,91]:[]),75,76,77,78,79,66,67,68,63,64,65,69]:[]),59,60,61,62,...(typeof SOUTH==='undefined'?[]:[56,57,58]),26,53,54,31,47,32,33,35,48,49,50,51,52,43,44,45,46,40,41,42,21,22,23,55,24,25,30,34,27,28,29,36,37,38,39,11,12,19,20,13,14,15,16,17,18,0,1,2,3,4,5,6,7,8,9,10].map(j=>{let [t,s]=walks[j];return (j===99?'<h3>유천과 수도산</h3>':j===109?'<h3>행정복지센터</h3>':j===70?'<h3>익산의 랜드마크</h3>':j===73?'<h3>익산역과 KTX</h3>':j===92?'<h3>배산과 장신지구</h3>':j===75?'<h3>카페와 공원</h3>':j===66?'<h3>모현동 · 송학동 · 신동</h3>':j===59?'<h3>건물 가까이 보기</h3>':j===56?'<h3>익산 남부</h3>':j===26?'<h3>무왕로 · 하나로 사거리</h3>':j===31?'<h3>마동교회</h3>':j===48?'<h3>온마트와 스타벅스</h3>':j===43?'<h3>병원과 보건소</h3>':j===40?'<h3>위에서 본 도로와 건물</h3>':j===21?'<h3>무왕로와 동네 안길</h3>':j===0?'<h3>상가 거리</h3>':j===3?'<h3>아파트 단지</h3>':j===6?'<h3>공원과 경기장</h3>':j===9?'<h3>다른 풍경</h3>':j===36?'<h3>사진과 대조한 아파트 외벽</h3>':j===11?'<h3>단지와 거리 자세히 보기</h3>':'')+
 '<button class="hop" data-walk="'+j+'"><span>'+t+'</span>'+s+'<b>↗</b></button>'}).join('')
$('neighbour').onclick=()=>{closePanel();closeMenu();$('hops').hidden=!$('hops').hidden}
$('hops').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.walk!==undefined)visitStreet(Number(b.dataset.walk));else $('hops').hidden=true}
overlay.addEventListener('pointerdown',()=>{$('hops').hidden=true})

const roadRules=new Map(),carQueues=new Map()
function respectQueue(){
 for(let row of carQueues.values()){
  if(row.length<2)continue
  let length=row[0].path.len
  for(let t of row)t.progress=((t.start*t.sign+simTime*t.speed)%length+length)%length
  row.sort((a,b)=>b.progress-a.progress)
  for(let i=0;i<row.length;i++){
   let t=row[i],ahead=row[(i+row.length-1)%row.length]
   let gap=ahead.progress+(i===0?length:0)-t.progress,margin=6.5+3.0*(Number(t.bus)+Number(ahead.bus))
   if(gap<margin&&length>row.length*margin){
    t.start-=(margin-gap)*t.sign;t.progress-=margin-gap;t.actual=min(t.actual,ahead.actual)
   }
  }
 }
}
function cityFlow(dt){
 if(!dt)return
 if(!roadRules.size)for(let t of traffic)if(!t.walk){
  let id=t.path.id+'-'+t.sign+'-'+round(t.shift*.5)
  if(!carQueues.has(id))carQueues.set(id,[])
  carQueues.get(id).push(t)
 }
 if(!roadRules.size)for(let path of routes){
  let stops=[]
  for(let [k,x,z] of ST.points)if(k==='bus_stop'&&path===mainRoad){
   let [s,d]=nearestAlong(path,x,z);if(d<path.w*.6+5)stops.push([s,k==='bus_stop'])
  }
  if(!path.walk)for(let r of crossings6){
   let [at,d]=nearestAlong(path,r.x,r.z)
   if(d>path.w*.41+2)continue
   let a=along(path,at)[2]
   for(let sign of [1,-1]){
    let b=r.arms.find(q=>q.incoming&&cos(q.a-a)*sign<-.78)
    if(b)stops.push([at,false,r,b,sign])
   }
  }
  roadRules.set(path,stops)
 }
 for(let t of traffic){
  let target=t.speed,walk=t.walk
  let s=(t.start+simTime*t.speed*t.sign+t.path.len*2000)%t.path.len
  if(walk){
   let cycle=(simTime+t.id*6.4)%32
   if(cycle<2.5)target=0
  }else for(let [at,bus,r,b,sign] of roadRules.get(t.path)){
   if(!bus&&sign!==t.sign)continue
   if(bus&&!t.bus)continue
   let d=(at-s)*t.sign+t.speed*dt-(bus?1:(b.stopAt??(b.cross+6.45))+(t.bus?5.17:2.24))
   if(d<0||d>45)continue
   if(bus){
    if(d<1&&!t.pass){t.wait=simTime+4;t.pass=at||.001}
    if(t.pass&&t.wait<=simTime)continue
   }
   if(bus||signalState(r,b)<=1)target=min(target,max(0,d-.35)*.85)
  }
  if(t.pass&&simTime>t.wait+3)t.pass=0
  t.actual=mix(t.actual??t.speed,target,1-exp(-dt*4))
  t.start+=(t.actual-t.speed)*t.sign*dt
 }
 respectQueue()
}
