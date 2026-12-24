let eye=null,focal=900,touring=false,tourTime=0,vehicleLook=0,rideDist=16,mode='',tourLast=-1
const held=new Set()
const views=[
 ['영등동 · 무왕로',-1040,382,.36,.67,720],
 ['익산시민공원',-838.6,-215,-.27,.85,770],
 ['어양주공7단지',-162,25,.55,.63,625],
 ['어양공원',-210.3,707.3,-.32,.77,650],
 ['부송공원',94.5,-10.9,.31,.85,890],
 ['부송동 · 동아아파트',1120,465,-.29,.62,960],
 ['중앙체육공원',20.3,1389.6,.15,.81,1000]
]
function viewAt(j){
 let [name,x,z,a,e,w]=views[j]
 return {name,x,z,a,e,k:calcScale(w*(off()?.65:1))}
}
function closeMenu(){$('menu').hidden=true;$('explore').setAttribute('aria-expanded','false')}
function exitMode(){
 stopRotate()
 if(!eye&&!touring)return
 if(eye){cam.x=eye.x;cam.z=eye.z;cam.a=eye.a;cam.e=.85;cam.k=calcScale(off()?550:810)}
 eye=null;touring=false;mode='';focusCar=null;held.clear();move=null
 document.body.classList.remove('exploring','cruise')
 $('return').hidden=true;$('stick').hidden=true;$('hud').hidden=true
 dirty=true
}
function enterMode(m,vehicle){
 exitMode();closeMenu();closePanel();stopRotate();move=null;overview=false
 mode=m;document.body.classList.add('exploring')
 $('return').hidden=false;$('hud').hidden=false;$('stick').hidden=m==='tour'||m==='ride'||m==='passage'
 $('vert').hidden=m!=='drone'
 if(m==='tour'){
  touring=true;tourTime=0;tourLast=-1;document.body.classList.add('cruise');tick(0)
 }else{
  walkTag=''
  let walking=m==='walk'
  eye={x:cam.x,z:cam.z,y:0,a:cam.a,e:walking?.035:.50,agl:walking?2.05:135,zoom:1}
  if(m==='passage'){
   eye.chain=0;driveEpoch=simTime;vehicleLook=0;eye.zoom=.84;motion=true;syncMotion()
  }else if(m==='ride'){
   let sorted=traffic.filter(t=>t.bus);sorted.forEach(placeCar)
   focusCar=vehicle||sorted.sort((a,b)=>hypot(cam.x-a.x,cam.z-a.z)-hypot(cam.x-b.x,cam.z-b.z))[0]
   if(!vehicle){focusCar.start=nearestAlong(mainRoad,cam.x,cam.z)[0]-simTime*focusCar.speed*focusCar.sign}
   vehicleLook=0;rideDist=16;eye.e=.26;motion=true;syncMotion()
  }else if(walking){
   let d=Infinity
   for(let path of routes){
    let [t,dd]=nearestAlong(path,cam.x,cam.z)
    if(dd>=d)continue
    let [x,z,a]=along(path,t,path.walk?0:path.w/2+.52)
    eye.x=x;eye.z=z;eye.a=a+PI/2+(t>path.len*.5?PI:0);d=dd
   }
  }
  tick(0)
 }
 $('toast').hidden=true;overlay.focus?.();dirty=true
}
function look(dx,dy){
 if(mode==='ride'||mode==='passage')vehicleLook-=dx*.0045
 else eye.a-=dx*.0045
 eye.e=clamp(eye.e-dy*.004,mode==='ride'?.08:-1.13,1.48)
 dirty=true
}
function eyeZoom(steps){
 if(mode==='ride')rideDist=clamp(rideDist/steps,7,72)
 else if(mode==='drone')eye.agl=clamp(eye.agl/steps,3,2200)
 else eye.zoom=clamp(eye.zoom*steps,.7,3.2)
 dirty=true
}
function tick(dt){
 if(motion){simTime+=dt*rate;cityFlow(dt*rate)}
 if(railFollowing)followKTX()
 if(touring){
  tourTime+=dt
  if(tourTime>=views.length*6){exitMode();return}
  let j=floor(tourTime/6),r=tourTime/6-j,a=viewAt(j),b=viewAt(min(j+1,views.length-1))
  let p=smooth(clamp((r-.68)/.32,0,1))
  cam.x=mix(a.x,b.x,p);cam.z=mix(a.z,b.z,p)
  cam.a=mix(a.a+.41*r,b.a,p);cam.e=mix(a.e,b.e,p)
  cam.k=mix(a.k,b.k,p)*(1-.25*sin(p*PI))
  if(j!==tourLast){$('hud').textContent=(j+1)+' / '+views.length+'　'+a.name;tourLast=j}
  dirty=true
 }
 if(!eye)return
 if(mode==='passage'){followUnderpass(dt);return}
 if(mode==='ride'){
  let v=focusCar;placeCar(v)
  let p=along(v.path,v.s-v.sign*6),q=along(v.path,v.s+v.sign*6)
  let a=Math.atan2(q[0]-p[0],p[1]-q[1])+vehicleLook
  eye.x=v.x-sin(a)*rideDist;eye.z=v.z+cos(a)*rideDist;eye.a=a
  eye.y=v.y+1.8+rideDist*.31
 }else{
  let key=(k,a)=>Number(held.has(k)||held.has(a))
  let forward=key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),right=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),h=key('KeyE','PageUp')-key('KeyQ','PageDown')
  let speed=dt*(mode==='walk'?3:clamp(eye.agl*.7,12,160))*(key('ShiftLeft','ShiftRight')?3.3:1)
  ;[eye.x,eye.z]=clampIksan(eye.x+(right*cos(eye.a)+forward*sin(eye.a))*speed,
   eye.z+(right*sin(eye.a)-forward*cos(eye.a))*speed,2)
  if(mode==='drone')eye.agl=clamp(eye.agl+h*speed*.77,3,2200)
  eye.y=(mode==='walk'?walkHeight(eye.x,eye.z):altitude(eye.x,eye.z))+eye.agl
 }
 let az=(round(eye.a*180/PI)%360+360)%360
 $('hud').textContent=mode==='ride'?focusCar.path.name+'　'+(focusCar.bus?'버스':'차량')+' 추적 · '+(motion?rate+'×':'정지'):mode==='walk'?whereWalking():((walkTag&&hypot(eye.x-originPos[0],eye.z-originPos[1])<42?walkTag:'드론')+'　'+round(eye.agl)+' m')
 if(mode==='ride'||held.size)dirty=true
}
function eyeLabels(c){
 $('needle').style.transform='rotate('+(-eye.a)+'rad)'
 $('center').textContent=wgs(eye.x,eye.z).map(n=>Number(n).toFixed(5)).join('°, ')+'°'
}
function syncMotion(){
 $('motion').textContent=motion?'정지':'재생'
 $('motion').title=motion?'교통 모형 일시 정지':'교통 모형 재생'
 $('speed').textContent=rate+'×'
}
function setMenu(){
 $('visits').innerHTML=views.map(([n],j)=>'<button data-jump="'+j+'"><span>0'+(j+1)+'</span>'+n+'</button>').join('')
 $('explore').onclick=()=>{let show=$('menu').hidden;$('hops').hidden=true;closePanel();$('menu').hidden=!show;$('explore').setAttribute('aria-expanded',String(show))}
 $('closeNav').onclick=closeMenu
 $('return').onclick=()=>{$('hops').hidden=true;walkTag='';exitMode()}
 $('menu').onclick=e=>{
  let btn=e.target.closest('button')
  if(!btn)return
  if(btn.dataset.mode)enterMode(btn.dataset.mode)
  else if(btn.dataset.jump!==undefined){exitMode();closeMenu();userMove();fly(viewAt(+btn.dataset.jump))}
 }
 $('motion').onclick=()=>{motion=!motion;syncMotion();dirty=true}
 $('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;syncMotion()}
 $('seasons').onchange=e=>{season=+e.target.value;mapKey='';dirty=true}
 $('sweep').onclick=()=>{sunLoop=!sunLoop;$('sweep').textContent=sunLoop?'시간 고정':'하루 재생'}
 $('snap').onclick=()=>{
  render()
  let cvs=document.createElement('canvas');cvs.width=world.width;cvs.height=world.height
  let g=cvs.getContext('2d')
  for(let c of [back,$('alternate')||world,overlay])g.drawImage(c,0,0,cvs.width,cvs.height)
  g.scale(dpr,dpr);g.fillStyle='#143331df';g.fillRect(0,heightPx-39,width,39)
  g.fillStyle='white';g.font='bold 11px "Malgun Gothic",sans-serif'
  g.fillText('미니 익산  ·  국토교통부 GIS건물통합정보 2026.12  ·  소상공인시장진흥공단',9,heightPx-23,width-18)
  g.fillText('© OpenStreetMap contributors  ·  Copernicus DEM GLO-30  ·  일부 높이 추정',9,heightPx-8,width-18)
  cvs.toBlob(blob=>{if(!blob)return;let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Iksan-view.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)})
 }
 document.querySelectorAll('[data-key]').forEach(el=>{
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);held.add(el.dataset.key)}
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>held.delete(el.dataset.key)
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',()=>held.clear())
 syncMotion()
}
let sunLoop=false,sunPos=minutes
setMenu()
