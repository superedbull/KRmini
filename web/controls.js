let dirty=true,renderer,overview=false,rotating=false,move=null,started=false,wasMoved=false,toastTimer
// [NG-05] + [NG-07] Interactive deferral + unified per-frame heavy work budget
let interactUntil=0,settleTimer=0,frameHeavyUsed=false
const isInteracting=()=>performance.now()<interactUntil||(pointers.size>0&&wasMoved)||!!move
function markInteracting(ms=135){
 interactUntil=performance.now()+ms
 clearTimeout(settleTimer)
 settleTimer=setTimeout(()=>{stillFrame='';layoutStamp='';dirty=true},ms+15)
}
const off=()=>width<=750
function calcScale(w){return max(.1,min(width,heightPx*1.72)/w)}
function homeCam(){return {x:-816,z:352,e:.70,a:.34,k:calcScale(off()?545:956),px:0,py:0}}
function fullCam(){return {x:(westEdge+D.w)/2,z:(southEdge-D.h)/2,e:1.18,a:0,k:min((width-40)/((D.w-westEdge)*1.06),(heightPx-(off()?240:175))/(southEdge+D.h)),px:0,py:0}}
function panelOffset(){
 if(!drawer.hidden)return off()?[0,-min(heightPx*.14,115)]:[min(177,width*.21),10]
 return [0,off()?30:0]
}
function limit(){
 ;[cam.x,cam.z]=clampIksan(cam.x,cam.z)
 cam.e=clamp(cam.e,.36,PI/2);cam.k=clamp(cam.k,max(.025,fullCam().k*.7),62)
 let [a,b]=panelOffset()
 cam.px=a;cam.py=b+(altitude(cam.x,cam.z)+(cam.lift||0)+min(38,(picked?labelHeight(picked)-altitude(picked.x,picked.z):0))*.65)*cos(cam.e)*cam.k
 if(overview&&drawer.hidden)cam.py+=off()?26:12
}
function resize(){
 // [OPT-06] 리사이즈 시 #sky 배경 캔버스 캐시 무효화(docs/ENGINE_OPTIMIZATION.md)
 hudKey=layoutStamp=metricsKey=skyCacheKey=""
 width=innerWidth;heightPx=innerHeight;dpr=min(devicePixelRatio||1,gl?3:1.65,(gl?4800:3100)/max(width,heightPx),sqrt((gl?9500000:3700000)/(width*heightPx)))
 if(testMode==="fhd"){width=1920;heightPx=1080;dpr=1}
 for(let el of [back,world,overlay]){el.width=round(width*dpr);el.height=round(heightPx*dpr)}
 if(!cam)cam=homeCam()
 if(overview)cam=fullCam()
 limit();prepareCamera();dirty=true
}
function render(){
 // [OPT-01] WebGL 컨텍스트 손실 중 불필요한 드로우 호출 방지(docs/ENGINE_OPTIMIZATION.md)
 if(gl&&gl.isContextLost())return
 // Consume only the current request. Keep requests raised by pavement()
 // for unfinished eye layers, even when continuous motion is paused.
 dirty=false
 frameHeavyUsed=false
 limit();prepareCamera()
 const L=daylight()
 skyKey=[width,heightPx,cam.x,cam.z,cam.k,cam.a,cam.e,cam.py,cam.px,minutes,eye?.x,eye?.y,eye?.z,eye?.a,eye?.e,eye?.zoom].join()
 pavement();exteriorDetail(!!gl)
 const stamp=viewStamp()
 if(stamp!==stillFrame)baseMap(L)
 prepareStill(stamp);moving()
 if(!gl&&stillMesh.length){
  if(ptr+stillMesh.length>buf.length){const out=new Float32Array(ptr+stillMesh.length);out.set(buf);buf=out}
  buf.set(stillMesh,ptr);ptr+=stillMesh.length
 }
 renderer(L);labels();seasonalWeather(lc)
}
function fly(args){
 let goal={...cam,lift:0,...args};cam.lift=cam.lift||0
 if(args.a!==undefined)goal.a=cam.a+Math.atan2(sin(args.a-cam.a),cos(args.a-cam.a))
 move={start:performance.now(),from:{...cam},to:goal}
 dirty=true
}
function flash(s){
 $('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').hidden=true,3600)
}
function stopRotate(){
 railFollowing=false
 if(rotating){rotating=false;layoutStamp='';dirty=true}
 $('cycle').textContent='자동 회전';$('cycle').classList.remove('active')
}
function userMove(){if(touring)exitMode();move=null;stopRotate();overview=false;dirty=true}
function resetTowns(town=''){
 $('roadStep').hidden=true
 exitMode();closeMenu()
 closePanel();stopRotate();activeTown=town==='전체'?'':town;overview=town==='전체';query.value=categoryEl.value=''
 showShops=false
 filter()
 let xz={'모현동':[-4335,855],'송학동':[-4610,2355],'신동':[-2470,-521],'마동':[-2216,2490],'동산동':[-1910,3350],'인화동':[-2958,3294],'영등동':[-944,454],'어양동':[-262,540],'부송동':[750,380]}[town]
 fly(xz?{x:xz[0],z:xz[1],e:.83,a:.15,k:calcScale(off()?680:1110)}:overview?fullCam():homeCam())
}
function pan(dx,dy){
 cam.x-=(dx*co-dy*si/sp)/cam.k;cam.z-=(dx*si+dy*co/sp)/cam.k
 dirty=true
}
function zoom(factor,x=sx,y=heightPx/2+panelOffset()[1]){
 if(eye){eyeZoom(factor);return}
 userMove();markInteracting()
 limit();prepareCamera()
 let [a,b]=pointOnGround(x,y);cam.k*=factor;limit();prepareCamera()
 let [u,v]=pointOnGround(x,y);cam.x+=a-u;cam.z+=b-v;dirty=true
}
function timeSet(t){
 minutes=Number(t);$('clock').textContent=String(floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 $('time').value=minutes;$('night').textContent=minutes>=1120?'낮':'야경';dirty=true
}
function setSwitch(id,value){$(id).classList.toggle('active',value);$(id).setAttribute('aria-pressed',String(value))}
$('shopToggle').onclick=()=>{showShops=!showShops;setSwitch('shopToggle',showShops);if(!showShops&&(term||category)){query.value=categoryEl.value='';filter();closePanel()}dirty=true}
$('landToggle').onclick=()=>{showLand=!showLand;setSwitch('landToggle',showLand);dirty=true}
$('cycle').onclick=()=>{railFollowing=false;if(rotating){stopRotate();return}rotating=true;$('cycle').textContent='회전 정지';$('cycle').classList.add('active')}
$('night').onclick=()=>timeSet(minutes>=1120?870:1250)
$('time').oninput=e=>timeSet(+e.target.value)
$('home').onclick=()=>resetTowns()
$('north').onclick=()=>{if(eye){eye.a=0;vehicleLook=0;dirty=true;return}userMove();fly({a:0})}
$('flat').onclick=()=>{userMove();fly(cam.e>1.557?{e:.78,a:.28}:{e:PI/2,a:0})}
$('plusBtn').onclick=()=>zoom(1.48)
$('minusBtn').onclick=()=>zoom(1/1.48)
$('help').onclick=$('about').onclick=e=>{
 const sources=e.currentTarget===$('about')
 $('guideTitle').textContent=sources?'자료 출처':'미니 익산 사용 안내'
 $('directions').hidden=sources;$('mapSources').hidden=!sources
 stopRotate();$('guide').showModal();$('guide').scrollTop=0
}
$('dismiss').onclick=()=>$('guide').close()
document.querySelectorAll('[data-town]').forEach(el=>el.onclick=()=>resetTowns(el.dataset.town))
overlay.onwheel=e=>{e.preventDefault();zoom(exp(-clamp(e.deltaY*(e.deltaMode===1?14:1),-280,280)*.00185),e.clientX,e.clientY)}
overlay.oncontextmenu=e=>e.preventDefault()
const pointers=new Map()
function gesture(){
 let [[x,y],[u,v]]=[...pointers.values()]
 return [(x+u)/2,(y+v)/2,hypot(u-x,v-y),Math.atan2(v-y,u-x)]
}
let pointerStart=null,turning=false
overlay.onpointerdown=e=>{
 if(touring)exitMode()
 closeMenu()
 overlay.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,[e.clientX,e.clientY]);wasMoved=pointers.size>1
 pointerStart=[e.clientX,e.clientY];turning=e.button!==0||e.shiftKey
 stopRotate();move=null
}
overlay.onpointermove=e=>{
 let p=pointers.get(e.pointerId),x=e.clientX,y=e.clientY
 if(!p){overlay.style.cursor=hits.some(h=>inBox(x,y,h))?'pointer':'grab';return}
 let prev=pointers.size===2?gesture():null
 if(!wasMoved&&hypot(x-pointerStart[0],y-pointerStart[1])<4)return
 wasMoved=true;userMove();markInteracting()
 pointers.set(e.pointerId,[x,y])
 if(eye){
  if(prev){let next=gesture();eyeZoom(next[2]/max(5,prev[2]))}
  else look(x-p[0],y-p[1])
  return
 }
 if(prev){
  let next=gesture()
  zoom(next[2]/max(5,prev[2]),next[0],next[1])
  cam.a+=prev[3]-next[3];cam.e+=.004*(next[1]-prev[1])
  pan(next[0]-prev[0],0)
 }else if(turning){
  cam.a-=(x-p[0])*.006;cam.e+=(y-p[1])*.005;dirty=true
 }else pan(x-p[0],y-p[1])
}
overlay.onpointercancel=e=>{pointers.delete(e.pointerId);wasMoved=true;if(!pointers.size)markInteracting(100)}
overlay.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(wasMoved&&!pointers.size)markInteracting(100)
 if(!wasMoved&&!turning&&!pointers.size){
  if(eye){let hit=hits.find(h=>inBox(e.clientX,e.clientY,h));if(hit)inspect(hit[4]);return}
  pickAt(e.clientX,e.clientY)
 }
}
window.addEventListener('keydown',e=>{
 if($('guide').open)return
 if(e.key==='Escape'){
  if(!$('hops').hidden){$('hops').hidden=true;return}
  exitMode();closeMenu();closePanel();return
 }
 if(!['INPUT','SELECT'].includes(e.target.tagName)&&eye&&/^(Key[WASDQE]|Arrow\w+|Shift\w+|Page\w+)$/.test(e.code)){held.add(e.code);e.preventDefault();return}
 if(e.key==='Home'&&!['INPUT','SELECT'].includes(e.target.tagName)){resetTowns();return}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!['INPUT','SELECT'].includes(e.target.tagName)){motion=!motion;syncMotion();e.preventDefault();return}
 if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return
 let keys={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}
 let a=keys[e.key]
 if(a){userMove();markInteracting();pan(...a);e.preventDefault()}
 if(/^[qe]$/i.test(e.key)){userMove();markInteracting();cam.a+=(e.key.toLowerCase()==='e'?1:-1)*.1;dirty=true}
 if(e.key==='+'||e.key==='=')zoom(1.24)
 if(e.key==='-')zoom(.805)
})
window.addEventListener('resize',resize)
let lastTime=0,renderAt=0
function loop(t){
 let dt=min(.26,max(0,t-lastTime)/1000)
 if(!$('guide').open&&!document.hidden){
  tick(dt)
  if(sunLoop){let n=(minutes+dt*8);if(n>1380)n=300;sunPos=(sunPos+dt*8);if(sunPos>1380)sunPos=300;if(round(sunPos/5)*5!==minutes)timeSet(round(sunPos/5)*5)}
 }
 if(move){
  let k=smooth(clamp((t-move.start)/560,0,1))
  for(let key of ['x','z','k','e','a','lift'])cam[key]=mix(move.from[key],move.to[key],k)
  if(k===1){move=null;stillFrame='';layoutStamp='';dirty=true}
  dirty=true
 }
 if(rotating){cam.a+=min(65,t-lastTime)*.000145;dirty=true}
 if(!document.hidden&&(dirty||motion&&(gl||t-renderAt>=80)&&!$('guide').open)){
  const h0=frameStats.hits,r0=performance.now()
  render()
  const r1=performance.now()
  showPerformance(r1,r1-r0,frameStats.hits>h0)
  renderAt=t
 }
 lastTime=t
 requestAnimationFrame(loop)
}
function openingView(){
 const key=location.hash.slice(1)
 const estate=estateVisits.get(key)
 if(estate&&visitBlock(estate.id)){
  Object.assign(cam,{x:estate.x,z:estate.z,e:.85,a:estate.angle,k:calcScale(off()?estate.span*.81:estate.span),lift:32})
  limit();prepareCamera();dirty=true;return
 }
 if(/^building-[0-9]+$/.test(key)){
  const i=Number(key.slice(9)),b=D.buildings[i]
  if(b&&!retiredParts.has(i)){
   const [,,x,z,h,,,,,,L,W]=b
   $('roadStep').hidden=true;$('hops').hidden=true;closeMenu();closePanel();exitMode()
   stopRotate();move=null;overview=false
   const r=roadByBuilding[i],j=r&&[...r.edges][0],a=b[8],k=(j+1)%b[13]
   const yaw=j==null?-.45:Math.atan2(a[2*j+1]-a[2*k+1],a[2*j]-a[2*k])
   cam={x,z,a:yaw-.19,e:.49,k:calcScale(max(42,1.46*L,1.86*h+.5*W)),px:0,py:0,lift:h*.46}
   limit();prepareCamera();dirty=true;return
  }
 }
 if(changeTrip(key))return
 if(/^roof-\d+$/.test(key)&&visitBlock(Number(key.slice(5)),true))return
 if(visitBlock(key.startsWith('apt-')?Number(key.slice(4)):blockLinks[key]))return
 const views=new Map([['wonkwang',43],['health-center',44],['iksan-hospital',45],['outpatient',46],['yakchon',40],['sindong',41],['unam',42],['madong',31],['global-county',47],['lotte',23],['lotte-ad',55],['spark',59],['lotte-parking',60],['jeil501',61],['golden',62],['ma-south',56],['dongsan',57],['inhwa',58],['homeplus',24],['muwang',21],['pilot',26],['pilot-west',53],['pilot-south',54],['onmart',48],['starbucks-busong',49],['starbucks-dt',50],['starbucks-cgv',51],['starbucks-eoyang',52]])
 if(typeof riverTrips!=="undefined")riverTrips.forEach(([key],k)=>views.set(key,99+k))
 if(western)for(const [name,j] of [['green-square',70],['police',71],['emart',72],['station',73],['ktx',74],['starbucks-dongsan',75],['starbucks-mohyeon',76],['starbucks-wonkwang',77],['central-park',78],['citizen-park',79],['green-209',80],['ktx-ride',84],['tunnel',85],['tunnel-west',86],['tunnel-drive',87],['baesan-lh',88],['baesan-o2',89],['jangsin',90],['ezium',91],['baesan-wide',92],['ubless',93],['gaon',94],['youngman',95],['youngman-gate',96],['dongcheon-wall',97],['dongcheon-grade',98],['ktx-north',81],['lotte-cinema',82],['raum',83],['mohyeon',66],['songhak',67],['sindong-campus',65],['the-sharp',68],['baesan',63],['jian',64],['baesan-road',69]])views.set(name,j)
 visitStreet(views.get(key)??31)
}
window.addEventListener('hashchange',()=>{if(started)openingView()})
function boot(){
 if(typeof DTM5!=='undefined'&&DTM5){
  const note=document.createElement('p')
  note.textContent=[DTM5.source,DTM5.license,DTM5.vertical,'지도 범위 내 표고 격자 '+relief.provided+'개'].join(' · ')
  $('mapSources').append(note)
 }
 if(western)document.querySelectorAll('.towns').forEach(el=>el.classList.add('west'))
 else for(const el of document.querySelectorAll('[data-town]'))if(['모현동','송학동','신동'].includes(el.dataset.town))el.hidden=true
 if(typeof SOUTH==='undefined')for(const el of document.querySelectorAll('[data-town]'))if(['마동','동산동','인화동'].includes(el.dataset.town))el.remove()
 if(started)return;started=true
 try{
  loadMartArt();resize();city();indexEstates();setSwitch('landToggle',showLand);buildStreetMap();filter()
  if(gl)try{renderer=makeGL()}catch(err){console.warn(err)}
  if(!renderer){if(gl)grove(true);renderer=software();gl=null}
  buf=new Float32Array(27*62000);ptr=0;openingView();render()
  $('status').hidden=true
  if(testing){timeCamera();return}
  flash(off()?'화면을 밀어 이동 · 두 손가락으로 확대':'드래그로 이동 · 오른쪽 드래그로 회전 · 동네 둘러보기에서 산책')
  requestAnimationFrame(loop)
 }catch(err){
  $('loading').textContent='지도를 시작할 수 없습니다. 최신 Chrome 또는 Edge에서 파일을 열어 주세요. '+err.message
  console.error(err)
 }
}
world.addEventListener('webglcontextlost',e=>{e.preventDefault();flash('그래픽 연결이 끊어졌습니다. 지도를 다시 불러와 주세요.')})
world.addEventListener('webglcontextrestored',()=>location.reload())
if(groundImg.complete&&groundImg.naturalWidth)boot()
else {groundImg.onload=boot;groundImg.onerror=()=>$('loading').textContent='지도 파일을 다시 내려받아 주세요.'}
