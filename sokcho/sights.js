// Sights and viewpoints come from region.json. Numbered sights are the region's official "eight views".
// view: heading, tilt, width in metres. Scenes: kind, name, lon, lat, heading, tilt, height above ground.
const SIGHTS=(REGION.sights||[]).map(s=>{const [x,z]=loc(s.lon,s.lat);return {...s,x,z,y:altitude(x,z)+s.top,t:'sight'}})
const SCENES=REGION.scenes||[]
let sightFocus=-1

function sightCam(i){
 const {x,z,view:[a,e,w],lift=0}=SIGHTS[i]
 return {x,z,a,e,k:calcScale(off()?w*.62:w),px:0,py:0,lift}
}
function visitSight(i){
 $('roadStep').hidden=true
 $('hops').hidden=true;closeMenu();closePanel();exitMode();stopRotate();move=null;overview=false
 sightFocus=i;estateFocus=-1;activeTown='';cam=sightCam(i);layoutStamp=''
 limit();prepareCamera();dirty=true
}
function visitScene(i){
 $('roadStep').hidden=true
 const [kind,name,lon,lat,a,e,h]=SCENES[i],[x,z]=loc(lon,lat)
 $('hops').hidden=true;closeMenu();closePanel();exitMode()
 cam.x=x;cam.z=z
 enterMode(h>3?'drone':'walk')
 Object.assign(eye,{x,z,a,e,agl:h,zoom:1})
 originPos=[x,z];walkTag=name
 tick(0);dirty=true
}
// Sights are placed before estate, road and school names, so they are never crowded out.
function placeSights(c,small,add){
 c.font='800 '+(small?12:14)+'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 const list=[]
 for(let i=0;i<SIGHTS.length;i++){
  const s=SIGHTS[i],d=eye?hypot(s.x-eye.x,s.z-eye.z):0
  if(eye&&d>3600||!s.n&&!eye&&scale<.12)continue
  const [x,y]=project(s.x,s.y,s.z)
  if(x<20||x>width-20||y<35||y>heightPx-90)continue
  list.push({x,y:y-17,wx:s.x,wy:s.y,wz:s.z,name:s.name,n:s.n,sight:true,i,priority:(i===sightFocus?-1e4:0)+(s.n||30)+d*.01})
 }
 list.sort((a,b)=>a.priority-b.priority)
 for(const o of list)add(o)
}
function drawSight(c,o,small){
 const s=SIGHTS[o.i],x=round(o.x),y=round(o.y),w=ceil(o.w)
 const main=s.n?'#c2462c':'#0b6a78'
 c.font='800 '+(small?12:14)+'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 c.fillStyle='#10323b33';c.beginPath();c.roundRect(x-w,y-12,w*2,28,9);c.fill()
 c.fillStyle=main;c.beginPath();c.roundRect(x-w,y-14,w*2,28,9);c.fill()
 c.beginPath();c.moveTo(x-5,y+13);c.lineTo(x,y+19);c.lineTo(x+5,y+13);c.fill()
 c.fillStyle='#fff';c.fillText(sightTitle(o),x,y+.5)
 hits.push([x-w,y-14,x+w,y+14,{x:s.x,z:s.z,y:s.y,name:s.name,note:s.note}])
}
function apartmentList(){
 const description=p=>p.units.toLocaleString('ko-KR')+'세대 · '+p.blocks+'동'
 function plan(p){
  const x=p.towers.map(t=>t[0]),z=p.towers.map(t=>t[1])
  const w=Math.max(...x)-Math.min(...x)+80,h=Math.max(...z)-Math.min(...z)+80
  const content=p.towers.map(([x,z,w,d,a],i)=>
   '<g transform="translate('+x+' '+z+')"><rect x="'+(-w/2)+'" y="'+(-d/2)+'" width="'+w+'" height="'+d+'" transform="rotate('+(a*180/Math.PI)+')" rx="1.5" fill="#227a71"/><text text-anchor="middle" y="3" fill="white" stroke="#176b63" stroke-width="2.6" paint-order="stroke" font-size="10">'+(p.key==='heidi'?['삼성','울산바위'][i]:101+i)+'</text></g>').join('')
  return '<details style="padding:9px 0;border-top:1px solid #d6e3df"><summary style="cursor:pointer;font-size:13px">'+p.name+'  ·  '+p.plan+'</summary><p style="font-size:12px">'+p.lot+'<br>'+description(p)+'<br>'+p.status+'</p><svg role="img" aria-label="'+p.name+' 주동 배치 추정도" style="width:100%;max-height:225px;background:#edf4ee;border-radius:10px" viewBox="'+[Math.min(...x)-40,Math.min(...z)-40,w,h].join(' ')+'">'+content+'</svg><small>북쪽이 위 · 주동 위치 추정</small></details>'
 }
 return '<details id="homes9" style="margin:14px 0;color:#164e48"><summary style="cursor:pointer;padding:12px;background:#e0f3ed;border-radius:12px;font-size:14px;font-weight:800">아파트 29개 단지 · 배치도</summary><p style="font-size:12px;line-height:1.55">세대수와 동수는 등록한 목록 기준입니다. 동 위치와 층수, 외벽 색은 일부 추정입니다.</p>'+
  ST.apartments9.rows.map(p=>p.plan?plan(p):'<button class="hop" style="display:block;text-align:left;white-space:normal" data-coast="apt-'+p.key+'">'+p.name+'<br><span>'+p.lot+' · '+description(p)+'</span></button>').join('')+'</details>'
}
const sightTitle=o=>(o.n?o.n+'경 ':'')+o.name

{
 const button=(kind,j,tag,name)=>'<button class="hop" data-'+kind+'="'+j+'"><span>'+tag+'</span>'+name+'</button>'
 $('hops').innerHTML='<div class="row"><h2>'+REGION.short+' 둘러보기</h2><span class="grow"></span><button id="hopClose" aria-label="장소 닫기">✕</button></div>'+
  (REGION.id==='sokcho'?'<div id="coastChoices">'+apartmentList()+'<h3>주차 따라가기</h3>'+
   button('coast','eastdrive','동명항','부두 주차장')+
   button('coast','daepodrive','대포항','제1주차장')+
   button('coast','marketdrive','관광수산시장','시장 주차장')+
   '<h3>단지 출입구와 주변 도로</h3>'+
   button('coast','iparkgate','청호아이파크','남쪽 문주')+
   button('coast','iparknorth','청호아이파크','북쪽 지하 입구')+
   button('coast','kccgate','KCC스위첸','서쪽 문주')+
   button('coast','mugung','무궁화아파트','순환로')+
   button('coast','underpass','청대로','온정마을 통로')+
   button('coast','sangdomun','설악산로','상도문 정류장')+
   button('coast','jungdomun','설악산로','중도문길 접속')+
   button('coast','canoe','영랑호반길','카누경기장')+
   button('coast','alleyhill','청대마을길','주택가')+
   button('coast','gyotwo','교동로2길','상가와 창고')+
   button('coast','gyoone','교동로1길','상가 진입부')+
   button('coast','center40','중앙로40번길','골목 입구')+
   button('coast','yr6','영랑로6길','주택가')+
   '<h3>건물과 단지 둘러보기</h3>'+
   button('coast','council','속초시청','본관과 의회동')+
   button('coast','hallroof','중앙로','시청 옥상과 주차장')+
   button('coast','yeongtower','영랑호리조트','타워동과 현관')+
   button('coast','yeongpark','영랑호리조트','옥상과 주차열')+
   button('coast','searoof','씨크루즈호텔','외벽과 옥상')+
   button('coast','rosetown','대광로제비앙','주동과 단지 시설')+
   button('coast','roseentry','대광로제비앙','104동 지하 진입부')+
   button('coast','rosegate','대광로제비앙','정문과 상가')+
   button('coast','marketstreet','수복로','시장 앞 상가')+
   '<h3>항구와 관광지 주차장</h3>'+
   button('coast','eastport','동명항','주차장과 부두 상가')+
   button('coast','eastfish','동명항','활어센터')+
   button('coast','daepobay','대포항','제1주차장')+
   button('coast','daepostay','대포항','카시아와 라마다')+
   button('coast','daepogate','대포항','남쪽 출입부')+
   ''+
   button('coast','marketpark','관광수산시장','대형주차장')+
   button('coast','marketgate','수복로','시장 정문과 차단기')+
   button('coast','marketbus','중앙시장로3길','버스 주차장')+
   button('coast','beach1','속초해수욕장','제1공영주차장')+
   button('coast','beach2','속초해수욕장','제2공영주차장')+
   button('coast','parking','주차 따라가기','제2주차장 입·출차')+
   '<h3>주차장 주변 도로</h3>'+
   button('coast','onjeong','온정로1길','대광로제비앙 북쪽')+
   button('coast','mart','온정로1길','상가와 주차열')+
   button('coast','ssari','싸리재길','북쪽 진입부')+
   button('coast','hutees','동명동','휴티스오션시티')+
   button('coast','terminalrear','수복로259번길','터미널 뒤편')+
   button('coast','alley105','번영로105번길','골목 교차로')+
   '<h3>움직이는 바다와 거리</h3>'+
   button('coast','waves','해변','아침 윤슬과 파도')+
   ['dolphins','surf','cruise','guide'].map((k,i)=>button('coast',k,'따라가기',['돌고래 무리','파도 타기','유람선','깃발 관광단'][i])).join('')+
   '<h3>교량과 호텔, 골목길</h3>'+
   button('coast','expohotel','엑스포로','체스터톤스')+
   button('coast','expobridge','엑스포1교','철새길')+
   button('coast','expojunction','엑스포로','호수공원')+
   button('coast','fact','농공단지1길','방축길 삼거리')+
   button('coast','factbridge','떡밭재로1길','동해고속도로 하부')+
   button('coast','clinic','중앙로','내과 옆 골목')+
   button('coast','gongbang','번영로31번길','지원공방 앞')+
   button('coast','terminalalley','영랑로','터미널 뒤 골목')+
   '<h3>조양동에서 영랑동까지</h3>'+
   button('coast','joyroad','조양로','부영2단지 앞')+
   button('coast','border','중앙로','버리깨길 입구')+
   button('coast','lake','청초호반로','씨크루즈호텔 앞')+
   button('coast','lakeeast','중앙로108번길','호반로 교차로')+
   button('coast','carpark','청초호반로','상가와 공영주차장')+
   button('coast','gyodong','교동로','교동사거리')+
   button('coast','subok','수복로','교동로 합류부')+
   button('coast','cheonghak2','청학로2길','굽은 길과 옹벽')+
   button('coast','by53','번영로53번길','계단과 주차장')+
   button('coast','by','번영로','공설운동장오거리')+
   button('coast','dong','번영로','동명동사거리')+
   button('coast','yeongrang','영랑동 중앙로','영랑교삼거리')+
   button('coast','yrsea','영랑동 중앙로','번영로226번길')+
   '<h3>청대로에서 청초호까지</h3>'+
   button('coast','daegwang','청대로','대광로제비앙 앞')+
   button('coast','soya','온천로','소야교사거리')+
   button('coast','cheonghak','청학로','대명맨션 일대')+
   button('coast','rodeo','로데오거리','청학가로사거리')+
   button('coast','abai','아바이마을','금강대교')+
   button('coast','quay','청초호','부두와 주차장')+
   button('coast','emart','청초호반로','이마트 속초점')+
   '<h3>도심 산책</h3>'+
   button('coast','cheongdae','청대로','설악빌리지 앞')+
   button('coast','court','수복로·법대로','법원사거리')+
   button('coast','harbour','법대로','인트레빌하버뷰')+
   button('coast','ureong','우렁4길','수복로 진입부')+
   button('coast','joyang','조양동','효성해링턴플레이스')+
   '<h3>항구에서 만나는 거리</h3>'+
   button('coast','port','대포항길','횡단보도와 회집')+
   button('coast','frontage','대포항길','진희회집과 할인마트')+
   button('coast','north','대포항길','건어물 상가')+
   button('coast','approach','설악금강대교로','청호동 교차로')+
   button('coast','seafood','맛집','속초대게촌과 하롱베이')+
   '<h3>속초 랜드마크</h3>'+REGION.closeups.map(([key,category,name])=>button('coast',key,category,name)).join('')+'</div>':'')+
  (SIGHTS.some(s=>s.n)?'<h3>'+REGION.eight+'</h3>':'')+SIGHTS.map((s,i)=>s.n?button('sight',i,s.n+'경',s.name):'').join('')+
  (SCENES.some(s=>s[0]==='조망')?'<h3>조망</h3>':'')+SCENES.map((s,i)=>s[0]==='조망'?button('scene',i,'드론',s[1]):'').join('')+
  '<h3>명소</h3>'+SIGHTS.map((s,i)=>s.n?'':button('sight',i,'명소',s.name)).join('')+
  (SCENES.some(s=>s[0]==='거리')?'<h3>걸어서 보기</h3>':'')+SCENES.map((s,i)=>s[0]==='거리'?button('scene',i,'산책',s[1]):'').join('')
}
$('neighbour').onclick=()=>{closePanel();closeMenu();$('hops').hidden=!$('hops').hidden}
$('hops').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.coast&&typeof visitCoast==='function'&&visitCoast(b.dataset.coast)){
  try{history.replaceState(null,'','#coast-'+b.dataset.coast)}catch{}
 }
 else if(b.dataset.sight!==undefined)visitSight(+b.dataset.sight)
 else if(b.dataset.scene!==undefined)visitScene(+b.dataset.scene)
 else if(b.id==='hopClose')$('hops').hidden=true
}
overlay.addEventListener('pointerdown',()=>{$('hops').hidden=true})
let walkTag='',originPos=[0,0],tagSince=-1,streetName=''
