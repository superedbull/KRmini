let dirty=true,renderer,overview=false,rotating=false,move=null,started=false,wasMoved=false,toastTimer
const off=()=>width<=750
function calcScale(w){return max(.1,min(width,heightPx*1.72)/w)}
function homeCam(){return {x:-715,z:325,e:.78,a:.31,k:calcScale(off()?650:1230),px:0,py:0}}
function fullCam(){return {x:0,z:0,e:1.18,a:0,k:min((width-40)/(D.w*2.12),(heightPx-(off()?240:175))/(D.h*2)),px:0,py:0}}
function panelOffset(){
 if(!drawer.hidden)return off()?[0,-min(heightPx*.14,115)]:[min(177,width*.21),10]
 return [0,off()?30:0]
}
function limit(){
 cam.x=clamp(cam.x,-D.w,D.w);cam.z=clamp(cam.z,-D.h,D.h)
 cam.e=clamp(cam.e,.36,PI/2);cam.k=clamp(cam.k,max(.025,fullCam().k*.7),17)
 let [a,b]=panelOffset()
 cam.px=a;cam.py=b+(altitude(cam.x,cam.z)+min(38,(picked?labelHeight(picked)-altitude(picked.x,picked.z):0))*.65)*cos(cam.e)*cam.k
 if(overview&&drawer.hidden)cam.py+=off()?26:12
}
function resize(){
 width=innerWidth;heightPx=innerHeight;dpr=min(devicePixelRatio||1,gl?2:1.35,2350/max(width,heightPx))
 for(let el of [back,world,overlay]){el.width=round(width*dpr);el.height=round(heightPx*dpr)}
 if(!cam)cam=homeCam()
 if(overview)cam=fullCam()
 limit();prepareCamera();dirty=true
}
function render(){
 limit();prepareCamera()
 const L=daylight()
 skyKey=[width,heightPx,cam.x,cam.z,cam.k,cam.a,cam.e,cam.py,cam.px,minutes].join()
 baseMap(L);renderer(L);labels();dirty=false
}
function fly(args){
 let goal={...cam,...args}
 if(args.a!==undefined)goal.a=cam.a+Math.atan2(sin(args.a-cam.a),cos(args.a-cam.a))
 move={start:performance.now(),from:{...cam},to:goal}
 dirty=true
}
function flash(s){
 $('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').hidden=true,3600)
}
function stopRotate(){
 rotating=false;$('cycle').textContent='자동 회전';$('cycle').classList.remove('active')
}
function userMove(){move=null;stopRotate();overview=false;dirty=true}
function resetTowns(town=''){
 closePanel();stopRotate();activeTown=town==='전체'?'':town;overview=town==='전체';query.value=categoryEl.value=''
 showShops=true;setSwitch('shopToggle',true)
 filter()
 let xz={'영등동':[-944,454],'어양동':[-262,540],'부송동':[750,380]}[town]
 fly(xz?{x:xz[0],z:xz[1],e:.83,a:.15,k:calcScale(off()?680:1110)}:overview?fullCam():homeCam())
}
function pan(dx,dy){
 cam.x-=(dx*co-dy*si/sp)/cam.k;cam.z-=(dx*si+dy*co/sp)/cam.k
 limit();prepareCamera();dirty=true
}
function zoom(factor,x=sx,y=heightPx/2+panelOffset()[1]){
 userMove()
 let [a,b]=pointOnGround(x,y);cam.k*=factor;limit();prepareCamera()
 let [u,v]=pointOnGround(x,y);cam.x+=a-u;cam.z+=b-v;limit();prepareCamera()
}
function timeSet(t){
 minutes=Number(t);$('clock').textContent=String(floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
 $('time').value=minutes;$('night').textContent=minutes>=1120?'낮':'야경';dirty=true
}
function setSwitch(id,value){$(id).classList.toggle('active',value);$(id).setAttribute('aria-pressed',String(value))}
$('shopToggle').onclick=()=>{showShops=!showShops;setSwitch('shopToggle',showShops);if(!showShops&&(term||category)){query.value=categoryEl.value='';filter();closePanel()}dirty=true}
$('landToggle').onclick=()=>{showLand=!showLand;setSwitch('landToggle',showLand);dirty=true}
$('cycle').onclick=()=>{if(rotating){stopRotate();return}rotating=true;$('cycle').textContent='회전 정지';$('cycle').classList.add('active')}
$('night').onclick=()=>timeSet(minutes>=1120?870:1250)
$('time').oninput=e=>timeSet(+e.target.value)
$('home').onclick=()=>resetTowns()
$('north').onclick=()=>{stopRotate();fly({a:0})}
$('flat').onclick=()=>{userMove();fly(cam.e>1.557?{e:.78,a:.28}:{e:PI/2,a:0})}
$('plusBtn').onclick=()=>zoom(1.48)
$('minusBtn').onclick=()=>zoom(1/1.48)
$('help').onclick=$('about').onclick=()=>{stopRotate();$('guide').showModal()}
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
 wasMoved=true;userMove()
 pointers.set(e.pointerId,[x,y])
 if(prev){
  let next=gesture()
  zoom(next[2]/max(5,prev[2]),next[0],next[1])
  cam.a+=prev[3]-next[3];cam.e+=.004*(next[1]-prev[1])
  pan(next[0]-prev[0],0)
 }else if(turning){
  cam.a-=(x-p[0])*.006;cam.e+=(y-p[1])*.005
 }else pan(x-p[0],y-p[1])
}
overlay.onpointercancel=e=>{pointers.delete(e.pointerId);wasMoved=true}
overlay.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(!wasMoved&&!turning&&!pointers.size)pickAt(e.clientX,e.clientY)
}
window.addEventListener('keydown',e=>{
 if($('guide').open)return
 if(e.key==='Escape'){closePanel();return}
 if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return
 let keys={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}
 let a=keys[e.key]
 if(a){userMove();pan(...a);e.preventDefault()}
 if(/^[qe]$/i.test(e.key)){userMove();cam.a+=(e.key.toLowerCase()==='e'?1:-1)*.1}
 if(e.key==='+'||e.key==='=')zoom(1.24)
 if(e.key==='-')zoom(.805)
})
window.addEventListener('resize',resize)
let lastTime=0
function loop(t){
 if(move){
  let k=smooth(clamp((t-move.start)/560,0,1))
  for(let key of ['x','z','k','e','a'])cam[key]=mix(move.from[key],move.to[key],k)
  if(k===1)move=null
  dirty=true
 }
 if(rotating){cam.a+=min(65,t-lastTime)*.000145;dirty=true}
 if(dirty)render()
 lastTime=t
 requestAnimationFrame(loop)
}
function boot(){
 if(started)return;started=true
 try{
  resize();city();filter()
  if(gl)try{renderer=makeGL()}catch(err){console.warn(err)}
  if(!renderer)renderer=software()
  ptr=0;render()
  $('status').hidden=true
  flash(off()?'한 손가락으로 이동 · 두 손가락으로 확대와 회전':'드래그로 이동 · 오른쪽 드래그로 회전 · 휠로 확대')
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
