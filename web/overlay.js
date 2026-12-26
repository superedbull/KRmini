const overlay=$('pins'),lc=overlay.getContext('2d')
let hits=[],dots=[],skyCacheKey=''
function inBox(x,y,a){return x>=a[0]&&y>=a[1]&&x<=a[2]&&y<=a[3]}
// [OPT-06] #sky 2D 배경 그라데이션 캐싱으로 중복 fillRect 제거(docs/ENGINE_OPTIMIZATION.md)
function baseMap(L){
 // [NG-06] In WebGL2 (alpha:false), sky is rendered directly by GPU skyProg (eliminates #sky 2D layer compositing)
 if(gl){if(!back.hidden)back.hidden=true;return}
 const s1=L.sky1.map(round).join(','),s2=L.sky2.map(round).join(',')
 if(eye){
  const line=round(sy-focal*Math.tan(eye.e))
  const key='e|'+width+'|'+heightPx+'|'+dpr+'|'+line+'|'+s1+'|'+s2+'|'+(L.day<.4?1:0)
  if(skyCacheKey===key)return
  skyCacheKey=key
  bg.setTransform(dpr,0,0,dpr,0,0)
  let g=bg.createLinearGradient(0,0,0,heightPx)
  g.addColorStop(0,'rgb('+s1+')');g.addColorStop(1,'rgb('+s2+')')
  bg.fillStyle=g;bg.fillRect(0,max(0,line),width,heightPx-max(0,line))
  if(line>0){
   let sky=bg.createLinearGradient(0,0,0,line);sky.addColorStop(0,'rgb('+s1+')');sky.addColorStop(1,'rgb('+s2+')');bg.fillStyle=sky;bg.fillRect(0,0,width,line)
   if(L.day<.4){bg.fillStyle='#fff9';for(let j=1;j<97;j++)bg.fillRect(j*317.13%width,j*j*47.26%line,1.3,1.3)}
  }
  return
 }
 // A fully internal ground view completely hides the model rim and sky.
 const reach=(hypot(max(sx,width-sx),max(sy,heightPx-sy))/scale+94)/sp
 const skyOnly=centerX-reach>westEdge&&centerX+reach<D.w&&centerZ-reach>-D.h&&centerZ+reach<southEdge&&
    (centerX-reach>-D.w||centerZ-reach>westTop)&&(centerX+reach<southRight||centerZ+reach<D.h)
 if(skyOnly){
  const key='s|'+width+'|'+heightPx+'|'+dpr+'|'+s1+'|'+s2
  if(skyCacheKey===key)return
  skyCacheKey=key
  bg.setTransform(dpr,0,0,dpr,0,0)
  let g=bg.createLinearGradient(0,0,0,heightPx)
  g.addColorStop(0,'rgb('+s1+')');g.addColorStop(1,'rgb('+s2+')')
  bg.fillStyle=g;bg.fillRect(0,0,width,heightPx)
  return
 }
 skyCacheKey=''
 bg.setTransform(dpr,0,0,dpr,0,0)
 let g=bg.createLinearGradient(0,0,0,heightPx)
 g.addColorStop(0,'rgb('+s1+')');g.addColorStop(1,'rgb('+s2+')')
 bg.fillStyle=g;bg.fillRect(0,0,width,heightPx)
 bg.beginPath();for(let [u,v] of perimeter)bg.lineTo(...project(u,-45,v))
 bg.closePath()
 bg.lineJoin='round'
 bg.strokeStyle='#183f4426';bg.lineWidth=24;bg.stroke()
 bg.strokeStyle='#183f4438';bg.lineWidth=11;bg.stroke()
 bg.fillStyle='#23496342';bg.fill()
}
function buildingAt(px,py){
 let best=-Infinity,index=-1
 function triangle(p,q,r){
  let det=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1])
  if(abs(det)<1e-6)return
  let t=((px-p[0])*(r[1]-p[1])-(py-p[1])*(r[0]-p[0]))/det
  let u=((py-p[1])*(q[0]-p[0])-(px-p[0])*(q[1]-p[1]))/det
  if(t<0||u<0||t+u>1)return
  return p[2]+(q[2]-p[2])*t+(r[2]-p[2])*u
 }
 function xyz(x,y,z){return [...project(x,y,z),(-x*si+z*co)*cp+y*sp]}
 for(let i=0;i<D.buildings.length;i++){
  if(retiredParts.has(i))continue
  const b=D.buildings[i],a=b[8],tri=b[9],h=roofs[i],n=b[13]
  let [cx,cy]=project(b[2],h,b[3])
  if(abs(cx-px)>scale*(b[10]+b[11]+10)||abs(cy-py)>scale*(b[10]+b[11]+b[4]+18))continue
  let high=[],low=[]
  for(let j=0;j<a.length;j+=2){
   high.push(xyz(a[j],h,a[j+1]));low.push(xyz(a[j],altitude(a[j],a[j+1]),a[j+1]))
  }
  const check=(a,b,c)=>{let depth=triangle(a,b,c);if(depth>best){best=depth;index=i}}
  for(let j=0;j<tri.length;j+=3)check(high[tri[j]],high[tri[j+1]],high[tri[j+2]])
  for(let j=0;j<n;j++){let k=(j+1)%n;check(high[j],high[k],low[j]);check(low[j],low[k],high[k])}
 }
 return index
}
function pickAt(x,y){
 if(eye)return
 for(let box of hits)if(inBox(x,y,box))return inspect(box[4])
 if(trackAt(x,y))return
 let near=width>750?7:11,pt
 for(let [a,b,p] of dots){let t=hypot(x-a,y-b);if(t<near){near=t;pt=p}}
 if(pt)return inspect(pt)
 let i=buildingAt(x,y)
 if(i>=0){let b=D.buildings[i];return inspect({b:i,x:b[2],z:b[3],y:roofs[i]},false)}
 let [u,v]=pointOnGround(x,y)
 if(inside(u,v))inspect({x:u,z:v,y:altitude(u,v)},false)
 else closePanel()
}
const labelHeight=p=>p.y??altitude(p.x,p.z)
let compassAngle=NaN,metricsKey='',lastHudAt=0
// Keep the entrance and its sign clear of labels projected through the facade.
function facingFacade(view){
 const f=view?.facadeView
 return !!f&&hypot(view.x-f.x,view.z-f.z)<12&&view.agl<20&&cos(view.a-f.a)>.66
}
function labels(){
 const c=lc
 hits=[];dots=[]
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,heightPx)
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 let small=width<=750
 if(showLand&&mode!=='passage'&&!facingFacade(eye))drawEstateLabels(c,small)
 if(eye){eyeLabels(c);return}
 if(compassAngle!==cam.a){
  compassAngle=cam.a
  $('needle').style.transform='rotate('+(-cam.a)+'rad)'
 }
 const locationKey=[round(cam.x*2),round(cam.z*2),round(scale*20),small,cam.e>1.557].join()
 if(metricsKey===locationKey)return
 // [NG-05] Throttle DOM HUD coordinate updates to 10Hz during active drag/zoom to prevent 120Hz layout thrashing
 const nowHud=performance.now()
 if(typeof isInteracting==='function'&&isInteracting()&&nowHud-lastHudAt<100)return
 lastHudAt=nowHud
 metricsKey=locationKey
 let delta=[1,2,5,10,20,50,100,200,500,1000,2000].filter(i=>i*scale<(small?58:94)).pop()||1
 $('meters').textContent=delta>=1000?delta/1000+' km':delta+' m'
 $('scale').style.width=delta*scale+'px'
 $('center').textContent='  '+wgs(cam.x,cam.z).map(n=>Number(n).toFixed(5)).join('°, ')+'°  ·  모형 표고 '+round(altitude(cam.x,cam.z))+' m'
 $('flat').textContent=cam.e>1.557?'3D':'2D'
}
