const overlay=$('pins'),lc=overlay.getContext('2d')
let hits=[],dots=[]
function inBox(x,y,a){return x>=a[0]&&y>=a[1]&&x<=a[2]&&y<=a[3]}
let skyGradKey=''
function baseMap(L){
 const skyOnly=!eye&&abs(centerX)+width*.6/scale<D.w*.98&&abs(centerZ)+heightPx*.6/(scale*max(.28,sp))<D.h*.98
 const horizon=eye?round(sy-focal*Math.tan(eye.e)):0
 const gk=[width,heightPx,dpr,round(minutes/5),season,!!eye,skyOnly,horizon].join('|')
 if((skyOnly||eye)&&gk===skyGradKey)return
 skyGradKey=gk
 bg.setTransform(dpr,0,0,dpr,0,0)
 let g=bg.createLinearGradient(0,0,0,heightPx)
 g.addColorStop(0,'rgb('+L.sky1.map(round).join(',')+')');g.addColorStop(1,'rgb('+L.sky2.map(round).join(',')+')')
 bg.fillStyle=g;bg.fillRect(0,0,width,heightPx)
 if(skyOnly)return
 if(eye){
  let line=sy-focal*Math.tan(eye.e)
  if(line>0){
   let sky=bg.createLinearGradient(0,0,0,line);sky.addColorStop(0,'rgb('+L.sky1.map(round).join(',')+')');sky.addColorStop(1,'rgb('+L.sky2.map(round).join(',')+')');bg.fillStyle=sky;bg.fillRect(0,0,width,line)
   if(L.day<.4){bg.fillStyle='#fff9';for(let j=1;j<97;j++)bg.fillRect(j*317.13%width,j*j*47.26%line,1.3,1.3)}
  }
  return
 }
 bg.beginPath();for(let i of [-1,1])for(let j of [-1,1])bg.lineTo(...project(i*D.w,-45,i*j*D.h))
 bg.closePath()
 if(perfTier>0){
  bg.lineJoin='round'
  bg.strokeStyle='#183f4412';bg.lineWidth=30;bg.stroke()
  bg.strokeStyle='#183f441c';bg.lineWidth=14;bg.stroke()
 }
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
let compassAngle=NaN,metricsKey='',lastLabelKey='',lastLandState=true,overlayAt=-1e9
function labels(){
 const weatherOn=(season===0||season===3)&&(eye||clamp(scale/6,0,1)>=.17)
 const now=typeof performance!=='undefined'?performance.now():0
 const lKey=stillFrame+'|'+showLand+'|'+estateFocus+'|'+(eye?eye.a.toFixed(3):'')
 if(gl&&showLand===lastLandState){
  if(lKey===lastLabelKey&&(!weatherOn||now-overlayAt<16))return false
  if(lKey!==lastLabelKey&&now-overlayAt<16)return false
 }
 lastLandState=showLand;overlayAt=now;lastLabelKey=lKey
 const c=lc
 hits=[];dots=[]
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,heightPx)
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 let small=width<=750
 if(showLand)drawEstateLabels(c,small)
 if(eye){eyeLabels(c);return}
 if(compassAngle!==cam.a){
  compassAngle=cam.a
  $('needle').style.transform='rotate('+(-cam.a)+'rad)'
 }
 const locationKey=[cam.x,cam.z,scale,small,cam.e>1.557].join()
 if(metricsKey===locationKey)return
 metricsKey=locationKey
 let delta=[1,2,5,10,20,50,100,200,500,1000,2000].filter(i=>i*scale<(small?58:94)).pop()||1
 $('meters').textContent=delta>=1000?delta/1000+' km':delta+' m'
 $('scale').style.width=delta*scale+'px'
 $('center').textContent='  '+wgs(cam.x,cam.z).map(n=>Number(n).toFixed(5)).join('°, ')+'°  ·  지표면 '+round(altitude(cam.x,cam.z,D.dem))+' m'
 $('flat').textContent=cam.e>1.557?'3D':'2D'
}
