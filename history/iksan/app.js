const icons={
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.5"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="M5 5L19 19M5 19L19 5"/>',
 camera:'<path d="M3 6.8H7L9 4H15L17 6.8H21Q22 6.8 22 8V18Q22 20 20 20H4Q2 20 2 18V8Q2 6.8 3 6.8Z"/><circle cx="12" cy="13" r="4"/>',
 layers:'<path d="M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16"/>',
 play:'<path d="M7 4L20 12L7 20Z" fill="currentColor"/>',pause:'<path d="M9 6V18M15 6V18" stroke-width="3.4"/>',
 pin:'<path d="M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 0 1 20 10Z"/><circle cx="12" cy="10" r="2.6"/>',
 overview:'<path d="M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21ZM9 3V18M15 6V21"/>',
 pagoda:'<path d="M12 2V4M6 8Q10 7 12 4Q14 7 18 8ZM9 8V10L4 13H20L15 10V8M8 13V17M16 13V17M5 17H19V20H5ZM2 21H22"/>',
 train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11H19M12 4V11M8 15H9M15 15H16M8 18L5 21M16 18L19 21"/>',
 waves:'<path d="M2 7Q5 4 9 7T16 7T22 7M2 12Q5 9 9 12T16 12T22 12M2 17Q5 14 9 17T16 17T22 17"/>',
 church:'<path d="M12 2V7M10 4H14M7 21V11L12 7L17 11V21M7 14L3 16V21H21V16L17 14M11 21V17H13V21M12 12V13"/>',
 gem:'<path d="M2 9L7 4H17L22 9L12 21ZM2 9H22M12 21L8 9L11 4M12 21L16 9L13 4"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4V20M17 4V20M3 9H7M3 15H7M17 9H21M17 15H21M7 12H17"/>',
 spring:Array.from({length:5},(_,i)=>'<ellipse stroke="none" fill="#ff91ad" cx="12" cy="6.8" rx="4.2" ry="5.7" transform="rotate('+i*72+' 12 12)"/>').join('')+'<circle stroke="none" fill="#ffe289" cx="12" cy="12" r="3"/>',
 summer:'<g stroke="#66b847" stroke-width="2.1"><circle cx="12" cy="12" r="4.2" fill="#85c45e"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5"/></g>',
 autumn:'<path stroke="#ed8434" fill="#f69746" d="M12 2L15 8L18 6L17 11L22 10L20 14L21 16L13 18L12 22L11 18L3 16L4 14L2 10L7 11L6 6L9 8Z"/>',
 winter:'<path stroke="#62a8db" stroke-width="2" d="M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20M3 11L7 9L6 5M18 5L17 9L21 11M3 13L7 15L6 19M18 19L17 15L21 13"/>'
}
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[n]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(b=>{b.innerHTML=svg(b.dataset.icon);b.title=b.getAttribute('aria-label')})
let selected=-1,labels=true,playTime=false,moveCars=true,speed=1,track=false,travel=0,dirty=true,flight=null,draw,frame=0,prev=0,tab=[],tags=[],pins=[],seasonButtons=[],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function btn(el,icon,label,fn){
 let b=document.createElement('button');b.innerHTML=svg(icon)+label;b.onclick=fn;el.append(b);return b
}
function press(b,state){b.setAttribute('aria-pressed',state)}
function clock(){
 let value=round(minutes)
 $('time').textContent=String(floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0')
 $('hour').value=value;$('hour').setAttribute('aria-valuetext',$('time').textContent)
 dirty=true
}
function seasonSet(i){
 season=i;seasonButtons.forEach((b,j)=>press(b,i===j));dirty=true
}
function home(){
 let mobile=width<760,top=mobile?130:90,bottom=mobile?121:105
 if(heightPx<540){top=65;bottom=70}
 let a=width<heightPx*.9?-.15:-.93
 let lo=Infinity,hi=-lo,topZ=lo,lowZ=hi
 for(let [x,z] of outline){
  let X=cos(a)*x+sin(a)*z,Z=-sin(a)*x+cos(a)*z
  lo=min(lo,X);hi=max(hi,X);topZ=min(topZ,Z);lowZ=max(lowZ,Z)
 }
 let szW=width*(mobile?.9:.865)/(hi-lo),szH=(heightPx-top-bottom)/(lowZ-topZ+40)
 let e=Math.asin(clamp(szH/szW,.389,.93)),k=min(szW,szH/sin(e))
 let u=(lo+hi)/2,v=(topZ+lowZ)/2
 return {x:u*cos(a)-v*sin(a),z:u*sin(a)+v*cos(a),e,a,k,py:(top-bottom)/2+6}
}
function size(){
 width=innerWidth;heightPx=innerHeight;dpr=min(devicePixelRatio||1,gl?2:1.25,3000/max(width,heightPx))
 for(let node of [world,back]){node.width=round(width*dpr);node.height=round(heightPx*dpr)}
 skyKey='';dirty=true
}
function focusView(i){
 if(i<0)return home()
 let [,,,x,z,h,w,a,e]=places[i]
 if(i===0||i===1)e+=.12
 return {x,z,e,a,k:min(width/(w*(width<760?.74:1)),(heightPx-(width<760?182:36))/(w*.63)),py:width<760?-30+h*.41:heightPx*(i<2?.147:.083)}
}
function fly(t){
 let d=t.a-cam.a
 t.a=cam.a+Math.atan2(sin(d),cos(d))
 flight={from:{...cam},to:t,start:performance.now(),duration:reduced?1:860};dirty=true
}
function hideHint(){$('hint').style.opacity=0}
function follow(b){
 track=b;$('follow').textContent=b?'따라가기 종료':'열차 따라가기';press($('follow'),b)
 if(b){
  selected=2;moveCars=true;trafficIcon();flight=null;cam=focusView(2);cam.py=heightPx*.02
 }
 dirty=true
}
function select(i){
 hideHint();follow(false);selected=i;fly(focusView(i))
 document.body.classList.toggle('focused',i>=0)
 tab.forEach((b,k)=>press(b,k===i+1))
 let node=tab[i+1],nav=$('nav')
 nav.scrollTo({left:i<0?0:node.offsetLeft-nav.offsetWidth/2+node.offsetWidth/2,behavior:'smooth'})
 $('story').hidden=i<0
 if(i>=0){
  let p=places[i]
  $('story').querySelector('small').textContent='익산시 '+p[1]
  $('story').querySelector('h2').textContent=p[0]
  $('story').querySelector('p').textContent=p[8]
  $('follow').hidden=i!==2
 }
}
function updateOverlay(){
 let mini=width<760,rects=[],free=selected<0&&!track
 for(let i of [0,2,4,3,1,5,6]){
  let p=places[i],pin=pins[i]
  let [x,y]=project(p[3],p[5]*1.18,p[4])
  if(!mini&&i===3&&y>=84){y=max(140,y);x-=16}
  let w=(mini?18:31)+p[0].length*(mini?13:14)+18
  let bad=!labels||!free||x<w/2||y<(mini?167:116)||x>width-w/2||y>heightPx-66||(x>width-79-w/2&&abs(y-heightPx*.5)<158)
  if(!bad)bad=rects.some(([X,Y,W])=>abs(y-Y)<(mini?38:43)&&abs(x-X)<(W+w)*.5)
  if(!bad){rects.push([x,y,w]);pin.style.transform='translate3d('+round(x)+'px,'+round(y)+'px,0)'}
  pin.hidden=bad
 }
 $('needle').setAttribute('transform','rotate('+(-Math.atan2(si,co*sp)*360/TAU)+' 24 24)')
 press($('over'),pitch>1.535)
 let unit=[.1,.2,.5,1,2,5,10].find(n=>n*32*scale>=46)||10
 $('scale').textContent=unit<1?round(unit*1000)+' m':unit+' km'
 $('scale').style.width=round(unit*32*scale)+'px'
}
function render(){
 prepareCamera()
 let L=daylight()
 drawSky(L);ptr=0;motion(travel);draw(L);updateOverlay()
 dirty=false
}
function loop(t){
 let dt=min(.15,(t-(prev||t))*.001)
 if(t-frame<(gl?32:64)&&!dirty&&!flight){requestAnimationFrame(loop);return}
 prev=t
 if(playTime){minutes=(minutes+dt*12)%1440;clock()}
 if(moveCars){travel+=dt*speed;dirty=true}
 if(flight){
  let f=flight,r=smooth(clamp((t-f.start)/f.duration,0,1))
  for(let key in cam)cam[key]=key==='k'?exp(mix(Math.log(f.from.k),Math.log(f.to.k),r)):mix(f.from[key],f.to[key],r)
  if(r>=1)flight=null
  dirty=true
 }
 if(track){let [x,z]=routePoint(rail,travel*21+716);cam.x=x;cam.z=z}
 if(dirty){render();frame=t}
 requestAnimationFrame(loop)
}
function pan(dx,dy){
 let u=dx/cam.k,v=dy/sin(cam.e)/cam.k
 cam.x=clamp(cam.x-u*cos(cam.a)+v*sin(cam.a),150,990);cam.z=clamp(cam.z-u*sin(cam.a)-v*cos(cam.a),80,1160)
}
function zoom(factor,x=width/2,y=heightPx/2+cam.py){
 hideHint();flight=null
 let old=cam.k;cam.k=clamp(cam.k*factor,home().k*.65,max(16,width/60))
 if(!track)pan((x-width/2)*(1-cam.k/old),(y-heightPx/2-cam.py)*(1-cam.k/old))
 dirty=true
}
function resetAngle(){fly({...cam,a:0})}
function toggleTime(){
 playTime=!playTime
 $('play').innerHTML=svg(playTime?'pause':'play')
 $('play').setAttribute('aria-label',playTime?'하루 재생 멈춤':'하루 재생')
 $('play').title=$('play').getAttribute('aria-label')
}
function trafficIcon(){
 $('traffic').innerHTML=svg(moveCars?'pause':'play')
 $('traffic').title=moveCars?'교통 일시정지':'교통 재생';$('traffic').setAttribute('aria-label',$('traffic').title)
}
function bindUI(){
 for(let [i,s] of ['봄','여름','가을','겨울'].entries())seasonButtons.push(btn($('seasons'),['spring','summer','autumn','winter'][i],s,()=>seasonSet(i)))
 seasonSet(0)
 tab.push(btn($('nav'),'overview','전경',()=>select(-1)));press(tab[0],true)
 places.forEach((p,i)=>{
  let tag=document.createElement('div');tag.className='pin';$('pins').append(tag);pins.push(tag)
  tags.push(btn(tag,p[2],p[0],()=>select(i)))
  tab.push(btn($('nav'),p[2],p[0],()=>select(i)))
 })
 $('hour').oninput=e=>{minutes=+e.target.value;if(playTime)toggleTime();clock()}
 $('play').innerHTML=svg('play');$('play').title='하루 재생';$('play').onclick=toggleTime
 $('closeStory').onclick=()=>select(-1)
 $('follow').onclick=()=>track?select(2):follow(true)
 $('info').onclick=()=>$('guide').showModal();$('hideInfo').onclick=()=>$('guide').close()
 $('guide').onclick=e=>{let r=$('guide').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close()}
 $('label').onclick=()=>{labels=!labels;press($('label'),labels);dirty=true}
 $('compass').onclick=resetAngle
 $('over').onclick=()=>{let top=cam.e>1.535,base=focusView(selected)
  if(track)follow(false)
  fly(top?base:{...base,e:Math.PI/2,a:0,py:width<760&&selected>=0?-30:0,k:selected<0?min(width/960,(heightPx-(heightPx<550?137:213))/1100):min(base.k,(heightPx-(width<760?345:210))/110)})
 }
 $('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(1/1.4)
 $('traffic').onclick=()=>{moveCars=!moveCars;trafficIcon()}
 $('speed').onclick=()=>{speed=speed===4?.5:speed*2;$('speed').textContent=speed+'×'}
 $('save').onclick=()=>{
  render()
  let c=document.createElement('canvas');c.width=world.width;c.height=world.height;let ctx=c.getContext('2d')
  ctx.drawImage(back,0,0);ctx.drawImage($('alternate')||world,0,0)
  let a=document.createElement('a');a.download='익산_'+(places[selected]?.[0]||'전경')+'_'+['봄','여름','가을','겨울'][season]+'_'+$('time').textContent.replace(':','')+'.png'
  a.href=c.toDataURL('image/png');a.click()
 }
 const stage=$('stage'),points=new Map()
 let dd=0,lastTap=0,lastP,dragged=false,downX,downY
 stage.oncontextmenu=e=>e.preventDefault()
 stage.onpointerdown=e=>{
  hideHint();flight=null;stage.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e);downX=e.clientX;downY=e.clientY;dragged=points.size>1
 }
 stage.onpointermove=e=>{
  let p=points.get(e.pointerId);if(!p)return
  let dx=e.clientX-p.clientX,dy=e.clientY-p.clientY
  if(hypot(e.clientX-downX,e.clientY-downY)>4)dragged=true
  if(points.size===2){
   let q=[...points.values()].find(f=>f!==p)
   let dist=v=>hypot(v.clientX-q.clientX,v.clientY-q.clientY)
   if(track)follow(false)
   zoom(dist(e)/max(1,dist(p)),(e.clientX+q.clientX)/2,(e.clientY+q.clientY)/2)
   pan(dx/2,dy/2)
  }else if(e.buttons===2||e.shiftKey||e.buttons===4){
   if(track)follow(false);pan(dx,dy)
  }else{cam.a+=dx*.006;cam.e=clamp(cam.e+dy*.005,.19,Math.PI/2)}
  points.set(e.pointerId,e);dirty=true
 }
 stage.onpointerup=e=>{
  points.delete(e.pointerId)
  if(!dragged&&e.button===0){
   let now=performance.now()
   if(lastP&&now-lastTap<340&&hypot(lastP.clientX-e.clientX,lastP.clientY-e.clientY)<30){
    if(track)follow(false)
    let [x,z]=groundPt(e.clientX,e.clientY)
    fly({...cam,x:clamp(x,160,965),z:clamp(z,91,1150),k:min(cam.k*2.25,max(16,width/60))})
    lastTap=0
   }else{lastTap=now;lastP=e}
  }
 }
 stage.onpointercancel=e=>points.delete(e.pointerId)
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(exp(clamp(-e.deltaY*.0014,-.54,.54)),e.clientX,e.clientY)},{passive:false})
 $('nav').addEventListener('wheel',e=>{if(abs(e.deltaY)>abs(e.deltaX)){$('nav').scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})
 window.addEventListener('keydown',e=>{
  if($('guide').open||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape'){if(track)select(2);else select(-1)}
  if(e.code==='KeyT')toggleTime()
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('traffic').click()}
  if(e.key==='+'||e.key==='=')zoom(1.25)
  if(e.key==='-')zoom(.8)
  if(e.target.tagName!=='INPUT'&&e.key.startsWith('Arrow')){flight=null;cam.a+=(e.key==='ArrowLeft'?-.14:e.key==='ArrowRight'?.14:0);cam.e=clamp(cam.e+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0),.19,Math.PI/2);dirty=true}
 })
 window.addEventListener('resize',()=>{size();flight=null;cam=focusView(selected)})
}
function start(){
 size();cam=home();bindUI();build()
 try{draw=gl?makeGL():software()}catch(err){console.warn(err);draw=software();gl=null}
 buf=new Float32Array(90000);ptr=0
 render();requestAnimationFrame(loop)
}
start()
