// The eight views follow the order on the city tourism page (www.sokcho.go.kr/ct/tour/visual/eightview).
// Positions come from V-World search unless the note says otherwise.
// view: heading, tilt, width in metres. A drone view adds [lon, lat, height above ground].
const SIGHTS=[
 {n:1,name:'속초등대전망대',lon:128.600076,lat:38.213670,top:19,note:'속초 1경 · 영금정 옆 언덕의 등대와 전망대',view:[-.42,.62,430]},
 {n:2,name:'범바위',lon:128.575800,lat:38.214520,top:13,note:'속초 2경 · 영랑호 남쪽 물가의 바위',view:[.35,.66,520]},
 {n:3,name:'청대산',lon:128.572197,lat:38.178305,top:8,note:'속초 3경 · V-World 지도 표고 231.9 m',view:[.3,.52,1500]},
 {n:4,name:'청초호',lon:128.586900,lat:38.196300,top:3,note:'속초 4경 · 바다로 이어지는 석호',view:[-.5,.66,1700]},
 {n:5,name:'조도',lon:128.613600,lat:38.198070,top:16,note:'속초 5경 · 속초해수욕장 앞바다의 섬. 해안선은 V-World 기준',view:[-.75,.6,620]},
 {n:6,name:'외옹치',lon:128.612500,lat:38.181500,top:12,note:'속초 6경 · 외옹치항과 바다향기로가 있는 해안. 표시 위치는 곶의 중앙 부근으로 정했습니다.',view:[-.6,.6,900]},
 {n:7,name:'설악해맞이공원',lon:128.608434,lat:38.163864,top:7,note:'속초 7경 · 대포항 남쪽 해안 공원',view:[-.5,.64,620]},
 {n:8,name:'학무정',lon:128.555591,lat:38.163353,top:8,note:'속초 8경 · 상도문 마을 솔숲의 정자',view:[.4,.62,330]},
 {name:'영금정 해돋이정자',lon:128.601285,lat:38.212033,top:9,note:'동명항 갯바위 위의 정자',view:[-.5,.58,260]},
 {name:'속초아이',lon:128.602900,lat:38.190940,top:68,note:'속초해수욕장의 대관람차. 모형의 크기와 형태는 추정입니다.',view:[-1.05,.42,300],lift:26},
 {name:'속초해수욕장',lon:128.603886,lat:38.190510,top:3,note:'조양동 해변',view:[-.6,.62,760]},
 {name:'엑스포타워',lon:128.583450,lat:38.191590,top:77,note:'청초호 유원지의 상징탑. 등록 높이 73.4 m',view:[.35,.44,330],lift:30},
 {name:'속초관광수산시장',lon:128.590236,lat:38.204515,top:16,note:'닭강정골목이 있는 중앙동 시장',view:[.3,.72,420]},
 {name:'아바이마을',lon:128.594231,lat:38.203426,top:9,note:'청호동의 실향민 마을',view:[-.4,.66,560]},
 {name:'갯배 선착장',lon:128.591932,lat:38.202578,top:5,note:'중앙동과 아바이마을을 잇는 갯배',view:[.6,.66,240]},
 {name:'영랑호',lon:128.581300,lat:38.218200,top:3,note:'둘레길이 있는 석호',view:[-.35,.66,1900]},
 {name:'대포항',lon:128.605807,lat:38.175633,top:6,note:'설악산 입구의 항구',view:[-.55,.64,640]},
 {name:'칠성조선소',lon:128.583462,lat:38.198559,top:9,note:'청초호 서쪽의 옛 조선소',view:[1.1,.66,260]},
 {name:'상도문 돌담마을',lon:128.553421,lat:38.165095,top:7,note:'돌담길이 남은 도문동 마을',view:[.3,.66,380]},
 {name:'장사항',lon:128.589445,lat:38.222862,top:6,note:'영랑호 북쪽의 항구',view:[-.4,.66,520]}
].map(s=>{const [x,z]=loc(s.lon,s.lat);return {...s,x,z,y:altitude(x,z)+s.top,t:'sight'}})
const SCENES=[
 ['조망','청초호 너머 설악산',128.5945,38.1985,-1.72,.045,48],
 ['조망','동명항에서 본 설악산',128.6035,38.2110,-1.85,.03,42],
 ['조망','청대산 정상에서 본 시내',128.5722,38.1784,.62,.13,9],
 ['조망','영랑호와 울산바위',128.5868,38.2205,-1.95,.035,36],
 ['거리','속초해수욕장 해변',128.6040,38.1893,.05,-.02,2.05],
 ['거리','관광수산시장 앞',128.5906,38.2040,.2,-.05,2.05],
 ['거리','아바이마을 골목',128.5943,38.2032,.1,-.04,2.05],
 ['거리','영금정 앞 바닷가',128.6002,38.2121,1.35,-.03,2.05]
]
let sightFocus=-1

function sightCam(i){
 const {x,z,view:[a,e,w],lift=0}=SIGHTS[i]
 return {x,z,a,e,k:calcScale(off()?w*.62:w),px:0,py:0,lift}
}
function visitSight(i){
 $('hops').hidden=true;closeMenu();closePanel();exitMode();stopRotate();move=null;overview=false
 sightFocus=i;estateFocus=-1;activeTown='';cam=sightCam(i);layoutStamp=''
 limit();prepareCamera();dirty=true
}
function visitScene(i){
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
  list.push({x,y:y-17,name:s.name,n:s.n,sight:true,i,priority:(i===sightFocus?-1e4:0)+(s.n||30)+d*.01})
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
const sightTitle=o=>(o.n?o.n+'경 ':'')+o.name

{
 const button=(kind,j,tag,name)=>'<button class="hop" data-'+kind+'="'+j+'"><span>'+tag+'</span>'+name+'<b>↗</b></button>'
 $('hops').innerHTML='<div class="row"><h2>속초 둘러보기</h2><span class="grow"></span><button id="hopClose" aria-label="장소 닫기">✕</button></div>'+
  '<h3>속초 8경</h3>'+SIGHTS.map((s,i)=>s.n?button('sight',i,s.n+'경',s.name):'').join('')+
  '<h3>설악산과 바다 조망</h3>'+SCENES.map((s,i)=>s[0]==='조망'?button('scene',i,'드론',s[1]):'').join('')+
  '<h3>명소</h3>'+SIGHTS.map((s,i)=>s.n?'':button('sight',i,'명소',s.name)).join('')+
  '<h3>걸어서 보기</h3>'+SCENES.map((s,i)=>s[0]==='거리'?button('scene',i,'산책',s[1]):'').join('')
}
$('neighbour').onclick=()=>{closePanel();closeMenu();$('hops').hidden=!$('hops').hidden}
$('hops').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.sight!==undefined)visitSight(+b.dataset.sight)
 else if(b.dataset.scene!==undefined)visitScene(+b.dataset.scene)
 else if(b.id==='hopClose')$('hops').hidden=true
}
overlay.addEventListener('pointerdown',()=>{$('hops').hidden=true})
let walkTag='',originPos=[0,0],tagSince=-1,streetName=''
