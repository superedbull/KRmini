// Fictional coastal activity, in local metres. The map clock also controls
// these actors. Do not use the simulation for sightings or navigation.
const oceanLife=(()=>{
 const greyBack=paint('365872'),flank=paint('709bb6'),belly=paint('d1e6eb'),spray=paint('edffff')
 const swell=paint('16899c'),crest=paint('45c7c3'),wetsuit=paint('15283e'),tan=paint('ca845a')
 const shirt=[paint('ef5143'),paint('ffc134'),paint('098eaa'),paint('e65092')]
 const sea=(x,z)=>{
  const i=round((x-D.start[0])/D.step[0]),j=round((z-D.start[1])/D.step[1]),k=j*D.n+i
  return inside(x,z)&&wetCells[k]===1&&D.dem[k]===0
 }
 function frame(x,y,z,a,pitch=0,roll=0){
  const c=cos(a),s=sin(a),C=cos(pitch),S=sin(pitch),cr=cos(roll),sr=sin(roll)
  return (u,h,v)=>{
   const side=cr*v+sr*h,rise=cr*h-sr*v,dx=C*u-S*rise
   return [x+c*dx-s*side,y+S*u+C*rise,z+s*dx+c*side]
  }
 }
 // Keep the fins visible from both sides with hardware back-face culling.
 function sheet(a,b,c,m){tri(a,b,c,m,1,1);tri(c,b,a,m,1,1)}
 function ripple(x,z,age,r){
  if(age<0||age>1.35)return
  const k=1-age/1.35,R=r*(.17+1.25*age)
  for(let j=0;j<18;j++){
   const a=j*TAU/18,b=a+.27,dr=.155*k*(1+.5*sin(j*77))
   const at=(q,d)=>[x+d*cos(q),.047,z+d*sin(q)]
   quad(at(a,R),at(b,R),at(b,R+dr),at(a,R+dr),j%3?spray:foam)
   if(age<.55){
    const h=age*(2.55+.7*sin(j*22)-4.905*age)
    if(h>0)tri(at(a,R),at(b,R),[x+cos(a)*(R+.2),h,z+sin(a)*(R+.2)],spray)
   }
  }
 }
 // Travel on a continuous circuit. Only the part of the trajectory above
 // water is visible. A breach has a ballistic centre and a tangent body.
 const pods=[[1975,505],[2520,-870],[2580,1890],[2770,3510],[1640,-2630]]
 function swim(t,j=0,pod=0){
  const [x0,z0]=pods[pod],a=t*.28+.43*pod-j*.109
  const r=20+3*j,k=13+2.7*j,x=x0+sin(a)*r,z=z0+cos(a)*k
  const u=(t+1.44*j+pod*.6+.4)%4.16-.89
  return {x,z,u,y:1.73-4.905*u*u,angle:Math.atan2(-k*sin(a),r*cos(a)),speed:hypot(r*cos(a),k*sin(a))*.28}
 }
 function dolphin(t,j,pod){
  const {x,z,u,y,angle,speed}=swim(t,j,pod)
  if(y< -1.9||!showObject(x,z,4)||!sea(x,z))return
  const f=frame(x,y,z,angle,Math.atan2(-9.81*u,speed),.14*sin(u*3))
  const size=j===2?.83:1,tail=.14*sin(u*7)
  const at=(v,h,d)=>f(v*size,(h+max(0,-v-.48)*tail-.066*v*v)*size,d*size)
  const sections=[[-1.38,.045,.045],[-1.13,.09,.085],[-.8,.158,.14],[-.48,.237,.215],[.0,.3,.29],[.48,.312,.28],[.78,.266,.22],[.96,.17,.174],[1.03,.085,.101],[1.24,.064,.078],[1.3,.019,.029]]
  let prev
  for(const [v,h,d] of sections){
   const ring=Array.from({length:10},(_,i)=>at(v,h*cos(i*TAU/10)-(v>1?.079:0),d*sin(i*TAU/10)))
   if(prev)for(let i=0;i<10;i++){
    const n=(i+1)%10
    quad(prev[i],ring[i],ring[n],prev[n],i<2||i>=8?greyBack:i>=3&&i<=6?belly:flank,1,-1)
   }
   prev=ring
  }
  const fin=(pts,m)=>{for(let i=2;i<pts.length;i++)sheet(pts[0],pts[i-1],pts[i],m)}
  fin([at(-.33,.21,0),at(-.39,.44,0),at(-.49,.63,0),at(-.28,.57,0),at(.18,.26,0)],greyBack)
  for(const side of [-1,1]){
   fin([at(.62,-.09,.195*side),at(.37,-.15,.45*side),at(.04,-.205,.61*side),at(.21,-.15,.25*side)],greyBack)
   fin([at(-1.13,0,0),at(-1.39,-.01,.385*side),at(-1.61,.04,.52*side),at(-1.5,.02,.13*side),at(-1.38,0,0)],greyBack)
   stroke3(at(.83,.025,.20*side),at(.86,.025,.21*side),.025,black,5)
  }
 }
 function podAt(t,id){
  const [x,z]=pods[id]
  if(!showObject(x,z,34))return
  for(let j=0;j<3;j++){
   dolphin(t,j,id)
   for(const moment of [-.59,.59]){
    const dt=(swim(t,j,id).u-moment+4.16)%4.16
    if(dt>1.35)continue
    const q=swim(t-dt,j,id)
    ripple(q.x,q.z,dt,moment<0?.69:1)
   }
  }
 }
 // Shoreward run, carving across a moving crest, then paddle back out.
 const breaks=[[1794,526],[1834,603],[1762,455],[1870,674],[1807,563]]
 function surf(t,i=0){
  const [X,Z]=breaks[i],u=(t/24+i*.197+.097)%1,a=TAU*u
  const x=X-19*sin(a),z=Z+9*sin(a)+4.7*cos(a)+.92*sin(3*a)
  const dx=-19*cos(a),dz=9*cos(a)-4.7*sin(a)+2.76*cos(3*a)
  const ride=smooth(clamp((cos(a)-.03)*2.6,0,1))
  return {x,z,angle:Math.atan2(dz,dx),ride,y:.095+.54*ride+.034*sin(t*3+i),roll:.21*sin(3*a)*ride}
 }
 function surfWave(x,z,y,t,i,k){
  if(k<.04)return
  const f=frame(x,0,z,PI-.42)
  let last
  for(let j=-28;j<=28;j++){
   const v=j*.235,fade=cos(j*PI/56),u=.4-.038*v*v+.135*sin(v*2+t*3+i),h=y*fade*k
   const row=[f(u-3.7,.015,v),f(u-.7,h+.035,v),f(u+.18,h+.115+sin(v*5+t*5)*.037,v),f(u+.48,.105*fade,v),f(u+.83+.1*sin(v*7),.022,v)]
   if(last)for(let n=0;n<4;n++)quad(last[n],row[n],row[n+1],last[n+1],[swell,crest,foam,(j%3?spray:crest)][n])
   last=row
  }
 }
 function surfer(t,i){
  const {x,z,y,angle,ride,roll}=surf(t,i)
  if(!showObject(x,z,10)||!sea(x,z))return
  const f=frame(x,y+.21*ride,z,angle,.026+.04*sin(t*2),roll),m=shirt[i%4]
  surfWave(x,z,y,t,i,ride)
  let prev
  for(const [u,w,h] of [[-1.09,.139,.06],[-.8,.252,.018],[-.3,.31,0],[.4,.29,0],[.94,.19,.076],[1.17,.021,.15]]){
   const row=[f(u,h,-w),f(u,h,-w*.72),f(u,h+.012,w*.72),f(u,h,w)]
   if(prev)for(const n of [0,3]){
    const edge=p=>[p[0],p[1]-.069,p[2]]
    quad(edge(prev[n]),edge(row[n]),row[n],prev[n],m,1,n===0?-1:1)
   }
   if(prev)for(let n=0;n<3;n++)quad(prev[n],row[n],row[n+1],prev[n+1],n===1?white:m)
   prev=row
  }
  const bend=.055*sin(t*2.9+i),P=(u,h,v,pu,ph,pv)=>f(mix(pu,u,ride),mix(ph,h,ride),mix(pv,v,ride))
  const hip=P(-.06,.72+bend,-.055,-.17,.17,0),neck=P(.14,1.18+bend,.14,.37,.33,0)
  stroke3(hip,neck,.173,m,7)
  stroke3(neck,P(.18,1.32+bend,.16,.55,.44,0),.086,tan)
  const head=P(.2,1.411+bend,.16,.61,.48,0)
  stroke3(head,[head[0],head[1]+.155,head[2]],.128,tan,7)
  spire(head[0],head[1]+.126,head[2],.146,.122,wetsuit,7)
  for(let s of [-1,1]){
   const beat=sin(t*4)*s,knee=P(s*.32,.415+bend,.17,-.52,.12,.095*s),foot=P(s*.37,.067,0,-.95,.17,.095*s)
   stroke3(hip,knee,.105,wetsuit,5);stroke3(knee,foot,.073,wetsuit,5)
   const elbow=P(s*.39+.06,1.06+bend,.22,.27+.21*beat,.24,.33*s)
   const hand=P(s*.67+.12,1.03+.22*s*sin(t*2.5),.29,.35+.48*beat,.11+.19*s*cos(t*4),s*.43)
   stroke3(neck,elbow,.072,m,5);stroke3(elbow,hand,.057,tan,5)
  }
 }
 function draw(t){
  drawBoats(t)
  if(!eye&&scale<.58)return
  for(let id=0;id<pods.length;id++)podAt(t,id)
  for(let i=0;i<breaks.length;i++)surfer(t,i)
  drawGuidedTour(t)
 }
 return {draw,swim,surf,sea,pods,breaks}
})()

// Presets follow the same simulation positions used by the renderer. Moving
// the map or picking another destination releases tracking immediately.
const trackedParking=new Map([['parking',1],['eastdrive',2],['daepodrive',3],['marketdrive',0]])
const coastViews={
 eastdrive:['동명항 · 주차 따라가기',48,-.3,1.07,.45,t=>visitorParking.follow(t,2)],
 daepodrive:['대포항 제1주차장 · 주차 따라가기',51,.26,1.06,.45,t=>visitorParking.follow(t,3)],
 marketdrive:['관광수산시장 · 주차 따라가기',50,-.54,1.12,.42,t=>visitorParking.follow(t,0)],
 sangdomun:['설악산로 · 상도문 정류장',145,.16,1.07,.5,()=>[-2854,3260]],
 jungdomun:['설악산로 · 중도문길 접속',135,-.27,1.15,.5,()=>[-437,3448]],
 canoe:['영랑호반길 · 카누경기장',167,-.18,.92,1,()=>[98,-2976]],
 lowroad:['온정마을 · 통로 안쪽 보기',65,-2.9,.6,2,()=>[624,1171]],
 underpass:['청대로 · 온정마을 통로',84,-.32,.47,2.5,()=>[616,1204]],
 alleyhill:['청대마을길 · 주택가',124,.25,1.02,1,()=>[-1148,914]],
 gyotwo:['교동로2길 · 상가와 창고',110,-.71,.95,1,()=>[-517,-832]],
 gyoone:['교동로1길 · 상가 진입부',121,.55,1.1,1,()=>[-399,-561]],
 center40:['중앙로40번길 · 골목 입구',105,-.25,1.19,1,()=>[-347,-514]],
 yr6:['영랑로6길 · 주택가',161,-.2,1.1,2,()=>[801,-2030]],
 mugung:['무궁화아파트 · 순환로',126,.25,1,3,()=>[563,-2048]],
 iparkgate:['청호아이파크 · 남쪽 문주',78,-.43,.59,6,()=>[1311,316]],
 iparknorth:['청호아이파크 · 북쪽 지하 입구',65,-2.82,.53,5,()=>[1228,202]],
 kccgate:['KCC스위첸 · 서쪽 문주',62,1.44,1.06,6,()=>[896,1089]],
 council:['속초시청 · 본관과 의회동',123,-1.34,0.65,8,()=>[625,-1318]],
 hallroof:['중앙로 · 시청 옥상과 주차장',139,-0.24,1.26,1,()=>[627,-1323]],
 yeongtower:['영랑호리조트 · 타워동과 현관',140,-1.22,0.5,29,()=>[-657,-2056]],
 yeongpark:['영랑호리조트 · 옥상과 주차열',163,-0.48,1.17,8,()=>[-641,-2057]],
 searoof:['씨크루즈호텔 · 외벽과 옥상',127,0.4,0.92,40,()=>[179.89,-702.84]],
 rosetown:['대광로제비앙 · 주동과 단지 시설',228,-0.22,0.98,10,()=>[433,1109]],
 roseentry:['대광로제비앙 · 104동 지하 진입부',62,1.65,0.54,6,()=>[415,1121.46]],
 rosegate:['대광로제비앙 · 정문과 상가',106,-1.08,0.71,4,()=>[516,1105]],
 eastport:['동명항 · 주차장과 부두 상가',155,0.16,1.04,0,()=>[1375,-1850]],
 eastfish:['동명항 · 활어센터',124,-0.32,0.74,3,()=>[1434,-1728]],
 daepobay:['대포항 · 제1주차장',160,0.21,1.06,0,()=>[2101,2208]],
 daepostay:['대포항 · 카시아와 라마다',310,-1.16,0.68,19,()=>[2196,2203]],
 daepogate:['대포항 · 남쪽 출입부',97,0.38,0.73,2,()=>[2126,2225]],
 marketstreet:['수복로 · 시장 앞 상가',175,-0.38,1.04,2,()=>[332,-1083]],
 marketpark:['관광수산시장 · 대형주차장',198,-.87,1.01,2,()=>[260,-1112]],
 marketgate:['관광수산시장 · 정문',65,-1.16,.55,2,()=>[292,-1090]],
 marketbus:['관광수산시장 · 버스 주차장',110,.92,.91,2,()=>[224,-1098]],
 beach1:['속초해수욕장 · 제1공영주차장',198,-.16,1.12,0,()=>[1462,438]],
 beach2:['속초해수욕장 · 제2공영주차장',173,-.38,1.19,0,()=>[1518,555]],
 parking:['제2공영주차장 · 주차 따라가기',48,-.38,1.02,.5,t=>visitorParking.follow(t,1)],
 onjeong:['온정로1길 · 대광로제비앙',395,-.17,1.25,0,()=>[480,1055]],
 mart:['온정로1길 · 상가 주차열',169,-.18,1.08,0,()=>[595,1044]],
 ssari:['싸리재길 · 북쪽 진입부',141,-.19,1.18,0,()=>[-2253,868]],
 alley105:['번영로105번길 · 골목',146,-.27,1.09,0,()=>[173,-1768]],
 hutees:['동명동 · 휴티스오션시티',172,-.45,.97,3,()=>[612,-1881]],
 terminalrear:['동명동 · 수복로259번길',192,-.22,1.14,0,()=>[522,-1748]],
 terminalalley:['영랑로 · 터미널 뒤 골목',112,-.22,1.13,0,()=>[513,-2053]],
 expohotel:['엑스포로 · 체스터톤스',272,-.24,.81,7,()=>[-379,90]],
 expobridge:['엑스포1교 · 철새길',248,-.25,.94,0,()=>[-320,183]],
 expojunction:['엑스포로 · 호수공원',255,-.15,1.05,0,()=>[-322,-74]],
 fact:['농공단지1길 · 방축길 삼거리',161,-.3,1.04,0,()=>[875,2607]],
 factbridge:['떡밭재로1길 · 동해고속도로 하부',201,-.25,1.06,0,()=>[175,3092]],
 clinic:['중앙로 · 내과 옆 골목',118,-.19,1.18,0,()=>[111,-776]],
 gongbang:['번영로31번길 · 지원공방 앞',162,-.33,1.16,0,()=>[-310,-962]],
 joyroad:['조양로 · 부영2단지 앞',175,-0.12,1.12,0,()=>[-13,832]],
 border:['중앙로 · 버리깨길 입구',88,-0.3,1.13,0,()=>[-446,-4035]],
 lake:['청초호반로 · 씨크루즈호텔 앞',228,-0.27,0.96,0,()=>[155,-662]],
 lakeeast:['중앙로108번길 · 호반로 교차로',169,-0.36,1.12,0,()=>[290,-703]],
 carpark:['청초호반로 · 상가와 공영주차장',184,-0.21,1.04,0,()=>[-10,-626]],
 gyodong:['교동로 · 교동사거리',191,-0.25,1.11,0,()=>[-464,-606]],
 subok:['수복로 · 교동로 합류부',161,-0.26,1.13,0,()=>[-377,-675]],
 cheonghak2:['청학로2길 · 굽은 길과 옹벽',339,-0.37,1.18,0,()=>[48,-983]],
 by53:['번영로53번길 · 계단과 주차장',323,-0.6,1.19,0,()=>[-183,-1124]],
 by:['번영로 · 공설운동장오거리',225,0.53,1.16,0,()=>[112,-1466]],
 dong:['번영로 · 동명동사거리',208,0.48,1.13,0,()=>[332,-1742]],
 yeongrang:['영랑동 중앙로 · 영랑교삼거리',253,0.6,1.11,0,()=>[511.4,-2830]],
 yrsea:['영랑동 중앙로 · 번영로226번길',222,0.62,1.18,0,()=>[570,-2700]],
 daegwang:['청대로 · 대광로제비앙',485,-1.34,1.14,0,()=>[172,1144]],
 soya:['온천로 · 소야교사거리',224,-1.25,1.14,0,()=>[-854,227]],
 cheonghak:['청학로 · 대명맨션 일대',533,-1.16,1.24,0,()=>[-158,-846]],
 rodeo:['청학가로사거리',196,-.38,.89,0,()=>[-125,-723]],
 abai:['아바이마을 · 금강대교',475,-1.42,1.07,0,()=>[782,-974]],
 quay:['청초호 부두 · 이마트 앞',388,-1.39,1.22,0,()=>[819,414]],
 emart:['청초호반로 · 이마트 속초점',203,1.22,.84,6,()=>[893,445]],
 cheongdae:['청대로 · 설악빌리지 앞',325,3.12,1.04,0,()=>[-919,763]],
 court:['법원사거리',253,3.35,1.10,0,()=>[607,-1764]],
 ureong:['우렁4길 · 수복로 진입부',195,.24,1.09,0,()=>[495,-1660]],
 harbour:['법대로 · 인트레빌하버뷰',160,1.08,.64,8,()=>[707,-1968]],
 joyang:['조양동 효성해링턴플레이스',385,.14,1.02,22,()=>[-644,821]],
 waves:['아침 윤슬과 파도',224,2.13,.46,0,()=>[1770,550]],
 port:['횡단보도와 회집',76,2.93,1.365,.4,()=>[1895,2195]],
 frontage:['진희회집과 할인마트',55,2.93,.71,4.4,()=>[1895,2205]],
 north:['건어물 상가',40,-.20,.55,2.55,()=>[1869,2191]],
 approach:['청호동 교차로',139,.34,.84,1,()=>[876,-76]],
 seafood:['속초대게촌과 하롱베이',40,2.73,.4,5.3,()=>[891.65,-25.25]],
 dolphins:['돌고래 무리',18,.18,.5,1,t=>{const q=oceanLife.swim(t,1);return [q.x,q.z]}],
 surf:['파도 타기',12,-.12,.48,.96,t=>{const q=oceanLife.surf(t);return [q.x,q.z]}],
 cruise:['유람선',68,-.46,.52,2,boatCenter],
 guide:['깃발 관광단',21,1.13,.50,1.25,tourCenter],
 ...Object.fromEntries(REGION.closeups.map(([key,,name,x,z,span,a,e,lift])=>[key,[name,span,a,e,lift,()=>[x,z]]]))
}
for(const coast of ['marketpark','beach1','beach2']){
 const [name,,,,,where]=coastViews[coast],[x,z]=where()
 landmarks.unshift({name,x,z,y:altitude(x,z),t:'landmark',coast})
}
for(const [coast,,name,x,z] of REGION.closeups){
 const existing=SIGHTS.find(s=>s.name===name)
 if(existing)existing.coast=coast
 else landmarks.unshift({name,x,z,y:altitude(x,z),t:'landmark',coast})
}
for(const p of apartmentTour.rows){
 if(p.plan)continue
 const blocks=p.ids.map(i=>D.buildings[i])
 const radius=Math.max(...blocks.map(b=>hypot(b[2]-p.x,b[3]-p.z)+b[10]*.5))
 const height=Math.max(...blocks.map(b=>b[4]))
 const span=max(119,radius*2.7,height*1.8)
 coastViews['apt-'+p.key]=[p.name,span,-.37,.85,height*.4,()=>[p.x,p.z]]
}
const parkingFrames=new Map(Array.from(trackedParking,([k,i])=>[coastViews[k],i]))
let coastFocus=null
$('hops').insertAdjacentHTML('afterend','<div hidden role="status" id="parkingStatus" style="pointer-events:none;position:fixed;z-index:4;bottom:clamp(158px,25vh,214px);left:50%;transform:translateX(-50%);background:#083d38ed;color:white;font-weight:700;font-size:13px;border:1px solid #fff9;box-shadow:0 4px 16px #22373528;white-space:nowrap;padding:9px 16px;border-radius:20px"></div>')
function followCoast(){
 visitorParking.caption(simTime,parkingFrames.has(coastFocus)&&!move&&!eye&&!touring&&!rotating,parkingFrames.get(coastFocus))
 if(!coastFocus)return
 if(move||eye||touring||rotating){coastFocus=null;return}
 ;[cam.x,cam.z]=coastFocus[5](simTime)
}
function visitCoast(key){
 if(!Object.hasOwn(coastViews,key))return false
 $('hops').hidden=$('roadStep').hidden=true
 closePanel();closeMenu();exitMode();stopRotate()
 move=null;overview=false;sightFocus=estateFocus=-1
 if(activeTown||query.value||categoryEl.value){
  activeTown=query.value=categoryEl.value='';filter()
 }
 coastFocus=null;visitorParking.caption(simTime,false)
 if(trackedParking.has(key))visitorParking.focus(simTime,trackedParking.get(key))
 if(key==='beach2')visitorParking.focus(simTime,1)
 if(key==='marketgate'||key==='marketpark')visitorParking.focus(simTime,0)
 if(key==='waves')timeSet([480,460,480,540][season])
 const preset=coastViews[key],[,span,a,e,lift,center]=preset,[x,z]=center(simTime)
 // Frame a long corridor along the longer edge of the viewport.
 const angle=key==='daegwang'?(off()?-1.34:.19):key==='cheonghak'?(off()?-.34:-1.92):a
 cam={x,z,a:angle,e,k:calcScale(off()?span*.81:span),px:0,py:0,lift}
 if(['dolphins','surf','cruise','guide'].includes(key)||trackedParking.has(key))coastFocus=preset
 if(key==='lowroad'){
  enterMode('walk')
  Object.assign(eye,{x:623.8,z:1171,a:-2.915,e:.027,agl:1.88,zoom:.84})
  tick(0)
 }
 if(key==='roseentry'){
  enterMode('walk')
  Object.assign(eye,{x:425.6,z:1122.54,a:-1.477,e:.033,agl:1.94,zoom:.86})
  tick(0)
 }
 limit();prepareCamera();dirty=true
 return true
}
