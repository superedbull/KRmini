const overlay=$('pins'),lc=overlay.getContext('2d')
let hits=[],dots=[]
function inBox(x,y,a){return x>=a[0]&&y>=a[1]&&x<=a[2]&&y<=a[3]}
function baseMap(L){
 bg.setTransform(dpr,0,0,dpr,0,0)
 let g=bg.createLinearGradient(0,0,0,heightPx)
 g.addColorStop(0,'rgb('+L.sky1.map(round).join(',')+')');g.addColorStop(1,'rgb('+L.sky2.map(round).join(',')+')')
 bg.fillStyle=g;bg.fillRect(0,0,width,heightPx)
 bg.beginPath();for(let i of [-1,1])for(let j of [-1,1])bg.lineTo(...project(i*D.w,-45,i*j*D.h))
 bg.closePath();bg.shadowColor='#183f4480';bg.shadowBlur=26*dpr;bg.fillStyle='#23496342';bg.fill();bg.shadowBlur=0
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
 for(let box of hits)if(inBox(x,y,box))return inspect(box[4])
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
function labels(){
 const c=lc
 hits=[];dots=[]
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,heightPx)
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 let boxes=[],used=new Set(),named=new Set(),small=width<=750
 const onMap=(x,y)=>x>2&&x<width-3&&y>7&&y<heightPx-28
 function drawDot(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 function blocked(a,b,u,v){return boxes.some(([x,y,X,Y])=>a<X&&b<Y&&u>x&&v>y)}
 const targets=[]
 if(showShops||term||category)for(let p of groups){
  let [x,y]=project(p.x,labelHeight(p),p.z)
  if(!onMap(x,y)||p.i===picked?.i)continue
  targets.push([p,x,y]);dots.push([x,y,p])
  if(scale>.68||term||category){
   let r=term||category?3.7:scale<1.4?1.6:2.8
   c.globalAlpha=scale<1.4&&!term&&!category?.76:1
   drawDot(x,y,r+1,'#ffffffe0');drawDot(x,y,r,COLORS[S[p.i][3]])
   c.globalAlpha=1
  }
 }
 function mark(p,x,y,selected=false){
  let r=S[p.i],place=!r,road=p.t==='road',count=p.n>1&&!selected?' +'+(p.n-1):''
  let name=place?(p.name||D.buildings[p.b]?.[1]||'선택 위치'):nameOf(r)
  if(!selected&&r&&scale<2&&r[1]&&r[0].length>=7)name=r[0]
  if(!selected&&r&&!term&&!category&&p.n>5){
   let buildings=pointIndex.get(p.point).map(i=>S[i][7]).filter(v=>v&&v.length>=3&&v.length<14&&!v.endsWith('동'))
   let names=buildings.filter((v,i,b)=>b.filter(k=>k===v).length>=3)
   if(/문화비/.test(name)&&buildings.length)name=names[0]||buildings.sort((a,b)=>a.length-b.length)[0]
  }
  if(!selected&&name.length>13)name=name.slice(0,12)+'…'
  if(selected&&name.length>21)name=name.slice(0,20)+'…'
  let color=r?COLORS[r[3]]:p.t==='park'?'#176441':p.t==='water'?'#226f9d':'#274753'
  let font=selected?15:place?(road?12:13.5):(small?12:13.5)
  c.font=(place||selected?'bold ':'600 ')+font+'px "Malgun Gothic",sans-serif'
  let w=ceil(c.measureText(name+count).width)+(place&&!selected?10:26),h=selected?31:place?19:24
  let l=round(x-w/2),t=round(y-(selected?44:place?9:34))
  if(!selected&&(l<2||t<5||l+w>width-2||t+h>heightPx-27||blocked(l,t,l+w,t+h)))return
  let gap=selected?16:road?9:scale<1?25:10
  boxes.push([l-gap,t-gap*.6,l+w+gap,t+h+gap*.6])
  hits.push([l,t,l+w,t+h,p])
  if(place&&!selected){
   c.strokeStyle='#fffffff0';c.lineWidth=3.8;c.fillStyle=road?'#56666c':color
   c.strokeText(name,x,y);c.fillText(name,x,y)
   return
  }
  c.strokeStyle=selected?'#073b39':'#ffffff';c.lineWidth=selected?2:1.65
  c.beginPath();c.moveTo(x,t+h);c.lineTo(x,y);c.stroke()
  drawDot(x,y,selected?7:4,'white');drawDot(x,y,selected?5:2.9,selected?'#eb5838':color)
  c.shadowColor='#092c3540';c.shadowBlur=6*dpr;c.shadowOffsetY=2*dpr
  c.fillStyle=selected?'#0d514c':'#fffffff5';c.beginPath();c.roundRect(l,t,w,h,selected?10:8);c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent'
  c.fillStyle=selected?'white':'#173639';c.fillText(name+count,l+w/2+5,t+h/2+.7)
  drawDot(l+10,t+h/2,3.5,selected?'#ffc066':color)
 }
 if(picked){
  if(picked.b>=0){
   let b=D.buildings[picked.b],a=b[8]
   c.beginPath();for(let j=0;j<b[13]*2;j+=2)c.lineTo(...project(a[j],roofs[picked.b],a[j+1]))
   c.closePath();c.fillStyle='#ff8c274d';c.strokeStyle='#dd591b';c.lineWidth=2;c.fill();c.stroke()
  }
  let [x,y]=project(picked.x,labelHeight(picked),picked.z)
  if(onMap(x,y))mark(picked,x,y,true)
 }
 const cap=max(6,floor(width*heightPx/(scale>2.2?21000:39000)))
 let n=0
 function shopLabels(upper){
  for(let [p,x,y] of targets){
   if(n>=upper)return
   if(used.has(p.i)||named.has(keyOf(S[p.i])))continue
   if(scale<.42&&n>=4&&!term&&!category)break
   let k=hits.length;mark(p,x,y);if(hits.length!==k){n++;named.add(keyOf(S[p.i]))}
   used.add(p.i)
  }
 }
 shopLabels((term||category)?cap:min(6,ceil(cap*.35)))
 if(showLand){
  for(let p of [...landmarks,...roadNames]){
   if(scale<.45&&p.t!=='park')continue
   if(scale<1&&p.t==='residential'||scale<.72&&p.t==='road')continue
   let [x,y]=project(p.x,p.y,p.z)
   if(onMap(x,y))mark(p,x,y)
  }
 }
 shopLabels(cap)
 $('needle').style.transform='rotate('+(-cam.a)+'rad)'
 let delta=[1,2,5,10,20,50,100,200,500,1000,2000].filter(i=>i*scale<(small?58:94)).pop()||1
 $('meters').textContent=delta>=1000?delta/1000+' km':delta+' m'
 $('scale').style.width=delta*scale+'px'
 $('center').textContent='  '+wgs(cam.x,cam.z).map(n=>Number(n).toFixed(5)).join('°, ')+'°  ·  지표면 '+round(altitude(cam.x,cam.z,D.dem))+' m'
 $('flat').textContent=cam.e>1.557?'3D':'2D'
}
