// Distances are in metres. Each clipped portion has its own entry/exit.
// Never draw a straight line between two disconnected portions.
const lines25=INPUT_routes25
const registry25=INPUT_stops25
const timetable25=INPUT_catalog
const gap25=300,byNumber25=new Map(),liveFleet25=[]
let ready25=false
function prepareLines25(){
 if(ready25)return
 const laneTable25=new Map((typeof paintedRoads52==='undefined'?fineRoads:paintedRoads52).map(r=>[r.id,r]))
 const phases=new Map()
 for(const r of lines25){
  let list=byNumber25.get(r.no)
  if(!list)byNumber25.set(r.no,list=[])
  list.push(r)
  const {a,width,stops}=r,n=width.length
  let s=0,time=0
  r.d=[0];r.clock=[];r.lane=[]
  for(let i=0;i<n;i++){
   const j=i*2
   s+=hypot(a[j+2]-a[j],a[j+3]-a[j+1])
   r.d.push(s)
  }
  r.length=s
  // Emit the outer lane centre on each approach. A narrow branch should
  // not shift a bus across a lane for an entire long block.
  r.shifts=width.map((w,i)=>{
   const road=laneTable25.get(r.roads[i])
   const count=road?.n||max(road?.one?1:2,round(w/3.32))
   return clamp(w*.5-w/(count*2),0,max(0,w*.5-1.54))
  })
  for(let i=0;i<=n;i++){
   const lo=max(i-1,0),hi=min(i,n-1)
   const dx=a[hi*2+2]-a[lo*2],dz=a[hi*2+3]-a[lo*2+1]
   // Travel on the right, retreating toward the centre for narrow streets.
   const offset=min(r.shifts[lo],r.shifts[hi])
   const k=offset/max(.01,hypot(dx,dz))
   r.lane.push(a[i*2]-dz*k,a[i*2+1]+dx*k)
  }
  for(let i=0;i<stops.length-1;i++){
   const from=stops[i][0],to=stops[i+1][0],d=to-from
   if(d<=0)continue
   const run=d/9.25+min(5,d/12)
   r.clock.push({from,to,depart:time,arrive:time+run,next:stops[i+1][1]})
   time+=run+8
  }
  r.duration=time
  const phase=phases.get(r.no)??hashUnit(hashText(r.id))*gap25
  r.phase=phase
  phases.set(r.no,phase-time-75)
  r.pool=[]
  for(let j=0;j<Math.ceil(time/gap25);j++){
   const t={r,bus:true,id:85000+liveFleet25.length,routeNo25:r.no,blue25:hashUnit(hashText(r.id)+j*73)<.28,
    col:busOrange,path:{name:r.no+'번'},seq:j}
   liveFleet25.push(t);r.pool.push(t)
  }
 }
 ready25=true
}
function linePoint25(r,s){
 let l=0,h=r.d.length-1
 while(l+1<h){const m=(l+h)>>1;if(r.d[m]>s)h=m;else l=m}
 const k=clamp((s-r.d[l])/max(.001,r.d[h]-r.d[l]),0,1),a=r.lane,j=l*2
 const dx=r.a[j+2]-r.a[j],dz=r.a[j+3]-r.a[j+1],len=max(.001,r.d[h]-r.d[l])
 const taper=smooth(clamp(min(k,1-k)*len/13,0,1))
 const x=r.a[j]+k*dx-dz*r.shifts[l]/len,z=r.a[j+1]+k*dz+dx*r.shifts[l]/len
 return [mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper),r.roads[l]]
}
function busPose25(t,time){
 const r=t.r,period=r.pool.length*gap25
 const u=((time+r.phase+t.seq*gap25)%period+period)%period
 if(u>=r.duration)return false
 const leg=r.clock.find(q=>q.arrive+8>u)||r.clock.at(-1)
 const v=clamp((u-leg.depart)/(leg.arrive-leg.depart),0,1)
 // Constant cruise with quadratic start and finish, plus an eight second stop.
 const d=min(.19,4.6/(leg.arrive-leg.depart))
 const k=(v<d?v*v/(2*d):v>1-d?1-d-(1-v)*(1-v)/(2*d):v-d/2)/(1-d)
 const s=mix(leg.from,leg.to,k)
 const [x,z,id]=linePoint25(r,s),a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7)
 t.x=x;t.z=z;t.s=s;t.path.id=id;t.a=Math.atan2(b[1]-a[1],b[0]-a[0])
 t.y=altitude(x,z)+.034+(typeof overpassRise==='function'?overpassRise(x,z,id):0)
 t.next=leg.next;t.stopped=v>=1;t.elapsed=u
 return true
}
function buses25(){
 prepareLines25()
 if(focusCar?.playback25)carMesh(focusCar)
 for(const t of liveFleet25){
  if(!busPose25(t,simTime)||!showObject(t.x,t.z,7))continue
  carMesh(t)
  registerVehicle25(t,5,1.69)
 }
}
function startLine25(no,index){
 prepareLines25()
 const all=byNumber25.get(no)
 if(!all)return false
 const r=all[index]??all.reduce((a,b)=>a.length>b.length?a:b)
 const goal=min(r.duration*.25,50)
 let t=null,best=Infinity
 for(const v of r.pool)if(busPose25(v,simTime)&&v.elapsed<r.duration-17&&abs(goal-v.elapsed)<best){
  best=abs(goal-v.elapsed);t=v
 }
 // If no bus has entered this short visible fragment, board at its origin.
 if(!t){t={...r.pool[0],path:{name:no+'번'},r:{...r,phase:goal-simTime},playback25:true};busPose25(t,simTime)}
 $('busDialog25')?.close?.()
 enterMode('ride',t)
 return true
}
let hoverPt25=null,pickedRide25=null,lastHint25=''
function registerVehicle25(t,L,H){
 if(mode==='ride'||mode==='passage'||(!eye&&scale<((t.bus||t.train) ? .45 : .82)))return
 const dx=L*cos(t.a),dz=L*sin(t.a)
 const [a,b]=project(t.x-dx,t.y+H,t.z-dz),[c,d]=project(t.x+dx,t.y+H,t.z+dz)
 if(min(a,c)<-1e6||max(a,c)<-40||min(a,c)>width+40||max(b,d)<-40||min(b,d)>heightPx+40)return
 const px=eye?focal/max(5,hypot(eye.x-t.x,eye.z-t.z)):scale
 carHits.push({t,a,b,c,d,r:clamp(3+px*(t.bus||t.train?1.66:1.04),7,54)})
}
function nearVehicle25(x,y,pad=0){
 let win=null,best=Infinity
 for(const {t,a,b,c,d,r} of carHits){
  const dx=c-a,dy=d-b,u=clamp(((x-a)*dx+(y-b)*dy)/max(.01,dx*dx+dy*dy),0,1)
  const q=a+dx*u,w=b+dy*u,dist=hypot(x-q,y-w)
  if(dist<=r+pad&&dist<best){win={t,x:q,y:w};best=dist}
 }
 return win
}
function rideTitle25(t,short=false){
 if(t.train)return t.label+(short?'':' · '+t.track+'번 선로')
 if(t.bus)return t.routeNo25+'번 버스'+(short?'':t.stopped?' · 정차 '+t.next:' · 다음 '+t.next)
 return short?'승용차':(t.pass?'중앙지하차도':t.path.name||'승용차')+' 따라가기'
}
function clearHint25(){
 hoverPt25=null
 const el=$('rideHint25')
 if(el)el.hidden=true
 overlay.style.cursor='grab'
}
function showHint25(){
 if(!hoverPt25)return
 const [x,y]=hoverPt25,pin=hits.some(h=>inBox(x,y,h)),hit=pin?null:nearVehicle25(x,y)
 overlay.style.cursor=pin||hit?'pointer':'grab'
 const el=$('rideHint25')
 if(!el)return
 el.hidden=!hit
 if(!hit)return
 const title=rideTitle25(hit.t,true)+' 따라가기'
 if(title!==lastHint25){el.textContent=title;lastHint25=title}
 const sx=clamp(hit.x,92,width-92),sy=hit.y<69?hit.y+24:hit.y-52
 el.style.transform='translate('+round(sx)+'px,'+round(sy)+'px) translateX(-50%)'
 el.style.setProperty?.('--hx',round(hit.x-sx)+'px')
 el.style.setProperty?.('--hy',round(hit.y-sy)+'px')
}
function followVehicle25(v,dt){
 const prev=v.s
 if(v.train){
  let found=false
  trainPoses25(simTime,(id,n,x,y,z,a,label,service)=>{
   if(id===v.train&&n===v.n){Object.assign(v,{x,y,z,a,label,track:service.track});found=true}
  })
  if(!found)return false
 }else if(v.bus){
  const prevTime=v.elapsed
  if(!busPose25(v,simTime)||v.elapsed+.01<prevTime)return false
 }else if(v.pass){
  const d=v.pass,n=((simTime-driveEpoch)*12.8+55*v.j+32)%passageEnd
  v.s=d>0?n:passageEnd-n
  if(abs(v.s-prev)>passageEnd/2)return false
  const q=crossAt(v.s)
  ;[v.x,v.y,v.z]=q.p((v.j%2?2.19:5.81)*d,.04)
  v.a=q.a+(d>0?0:PI)
 }else{
  placeCar(v)
  if(abs(v.s-prev)>v.path.len*.5)return false
 }
 const target=v.a+PI/2+vehicleLook,delta=target-eye.a
 const a=dt?eye.a+Math.atan2(sin(delta),cos(delta))*(1-Math.exp(-dt*7.4)):target
 eye.x=v.x-sin(a)*rideDist;eye.z=v.z+cos(a)*rideDist;eye.a=a
 const lift=v.train?3.25:v.bus?2.1:1.35
 eye.y=v.pass?crossAt(clamp(v.s-v.pass*rideDist,0,passageEnd)).y+3.7:
  max(altitude(eye.x,eye.z)+2.25,v.y+lift+rideDist*(v.train?.35:.265))
 eye.agl=max(2,eye.y-altitude(eye.x,eye.z))
 return true
}
function openBus25(){
 prepareLines25();closeMenu();clearHint25()
 const el=$('busDialog25')
 if(!el?.showModal)return
 $('lineQ25').value=''
 $('active25').checked=false
 listLines25();el.showModal()
}
function listLines25(){
 const el=$('lineRows25'),term=$('lineQ25').value.trim().replace(/\s+|번$/g,'').toLowerCase()
 el.replaceChildren()
 const add=(root,type,text,klass)=>{
  const node=document.createElement(type);node.textContent=text
  if(klass)node.className=klass
  root.append(node);return node
 }
 const records=registry25.filter(r=>(!$('active25').checked||byNumber25.has(r.no))&&
    (!term||r.no.toLowerCase().includes(term)||r.stops.some(s=>s[1].replace(/\s+/g,'').toLowerCase().includes(term))))
 records.sort((a,b)=>Number(b.no.toLowerCase()===term)-Number(a.no.toLowerCase()===term))
 for(const {no,stops,id} of records){
  const parts=byNumber25.get(no)||[],ok=timetable25.sheets[no.replace(/D$/,'')]
  const item=add(el,'article',''),top=add(item,'div','','line25')
  const detail=add(top,'button','','lineInfo25')
  add(detail,'b',no+'번')
  const from=stops[0][1],to=stops.at(-1)[1]
  add(detail,'span',from+(from===to?' 순환':' → '+to))
  const coverage=new Set(parts.flatMap(p=>p.stops.map(s=>s[3]))).size
  add(detail,'small','정류장 '+stops.length+'곳'+(parts.length?' · 지도 연결 '+coverage+'곳':'')+'  ﹀')
  if(parts.length)add(top,'button','따라가기','board25').onclick=()=>startLine25(no)
  else add(top,'small',ok?'지도 밖':'등록 정보만')
  const more=add(item,'section','')
  more.hidden=true
  detail.setAttribute('aria-expanded','false')
  detail.onclick=()=>{
   more.hidden=!more.hidden
   detail.setAttribute('aria-expanded',String(!more.hidden))
   if(more.hidden||more.childElementCount)return
   for(const [i,r] of parts.entries()){
    const st=r.stops
    add(more,'button',st[0][3]+'–'+st.at(-1)[3]+'  '+st[0][1]+' → '+st.at(-1)[1]+' 탑승').onclick=()=>startLine25(no,i)
   }
   const served=new Set(parts.flatMap(p=>p.stops.map(s=>s[3])))
   const list=add(more,'ol','')
   stops.forEach(([,s],i)=>add(list,'li',s,served.has(i+1)?'served25':''))
   const link=add(more,'a','타고버스 노선 자료 ↗')
   link.href='https://tagobus.com/route/35030/'+id;link.target='_blank';link.rel='noopener noreferrer'
  }
 }
 $('found25').textContent=records.length+'개 노선'
 if(!records.length)add(el,'p','번호나 정류장 이름을 다시 확인해 주세요.')
 el.scrollTop=0
}
function bindRides25(){
 prepareLines25()
 $('openBus25').onclick=openBus25
 $('closeBus25').onclick=()=>$('busDialog25').close()
 $('lineQ25').oninput=$('active25').onchange=listLines25
 $('activeLabel25').textContent='지도 운행 '+byNumber25.size+'개만'
 $('low25').onclick=()=>{
  stopRotate();move=null;overview=false
  cam.e=cam.e<.15?.64:.105
  dirty=true
 }
}
