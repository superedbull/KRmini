// Road-edge stretches are sampled off-line. Keep the rendering cost local,
// and avoid a new random-number stream in the existing city generator.
let pavements34
function paths34(){
 if(!pavements34)pavements34=curbs34.map(([road,x,z,u,v,side,priority],i)=>{
  const a=Math.atan2(v-z,u-x),len=hypot(u-x,v-z),id=180000+2*i
  const roll=hashUnit(id+681),pair=roll<(priority===2?.278:priority?.162:.055)
  const kind=street33(id+floor(hashUnit(id+1091)*137))
  return {x,z,road,id,side,a,len,kind,pair,priority,dx:(u-x)/len,dz:(v-z)/len,seed:hashUnit(id+713)}
 })
 return pavements34
}
function kerbPose34(row,time,mate=0){
 const {x,z,side,a,dx,dz,len,pair,seed}=row,id=row.id+mate
 const kind=mate?(id%5===0?'kid':id%3===0?'phone':street33(id)):row.kind
 const size=height33(id,kind)
 let s,heading,travel=0,rest=1
 if(pair){
  // Companions chat at an oblique angle, leaving a view of the street.
  const dir=mate?1:-1
  s=len*(.33+.34*seed)+dir*.565
  heading=a-side*(PI/2+dir*.928)+.105*sin(time*1.43+id)
 }else{
  const pace=streetPace34(id,seed,kind),ease=.52,move=len/pace+ease
  const period=move+1.36+seed*1.9,clock=time+period*2*hashUnit(id+195)
  const n=floor(clock/period),t=clock-n*period,back=n%2
  const f=min(t,move-t)
  const dist=t>move?len:pace*(t<ease?t*t/(2*ease):t>move-ease?len/pace-f*f/(2*ease):t-ease*.5)
  s=back?len-dist:dist;travel=n*len+dist
  rest=1-clamp(f/ease,0,1)
  heading=a-side*PI*(back+smooth(clamp((t-move)/(period-move),0,1))*(back?-1:1))
 }
 return {x:x+s*dx,z:z+s*dz,a:heading,distance:travel,rest,kind,id,size}
}
function crowds34(){
 if(!eye&&scale<3.2)return
 const night=minutes<350||minutes>1350
 for(const row of cameraRows(paths34(),23,134)){
  if(hypot(row.x-centerX,row.z-centerZ)>(eye?125:width/scale*.69+22))continue
  if(hashUnit(row.id+717)>(night?.14:row.priority===2?1:row.priority?.81:.38))continue
  for(let j=0;j<=Number(row.pair);j++){
   const {x,z,a,distance,rest,kind,id,size}=kerbPose34(row,simTime,j)
   if(showObject(x,z,2.25))person(x,z,a,distance,cream,size,false,rest,kind,id)
   else if(rockCar34&&abs(rockCar34.x-x)<22&&abs(rockCar34.z-z)<22)interest34(x,altitude(x,z),z,a,kind,id,simTime)
  }
 }
}
// Trigger once on approach. Keep gaze through the pass, then let it ease
// back independently of the driver, even if the car stops or resets.
const attention34=new Map()
const passers34=new Set(['kid','casual','suit','dress','jacket','phone','senior','coffee','shop','seated','chat'])
function interest34(x,y,z,a,kind,id,now){
 if(!rockCar34||!passers34.has(kind))return
 const t=rockCar34,u=t.x-x,v=t.z-z,d2=u*u+v*v
 const key=kind+'/'+id
 let state=attention34.get(key)
 if(state&&(now<state.start||now-state.start>10||hypot(state.x-x,state.z-z)>19)){
  attention34.delete(key);state=null
 }
 if(!state){
  if(d2>21*21||t.actual<2.25||abs(t.y-y)>2.8)return
  const ahead=-(u*cos(t.a)+v*sin(t.a))*(t.manual34&&km34<0?-1:1)
  if(ahead< -4.5)return
  const seed=hashUnit(id+2157)
  if(seed>.77||d2>(16+hashUnit(id)*5)**2)return
  for(let i=1,n=ceil(sqrt(d2)/1.1);i<n;i++){
   if(hitsLot(x+u*i/n,z+v*i/n,.08,y+1.34))return
  }
  const busy=kind==='senior'||kind==='coffee'||kind==='shop'||kind==='chat'||kind==='seated'
  const mood=kind==='phone'?'photo':busy?'admire':kind==='kid'?'wow':
    seed<.207?'wow':seed<.422?'clap':seed<.556?'photo':'admire'
  const lead=.065+.204*hashUnit(id+924)
  state={mood,busy,x,z,start:now,lead,duration:(mood==='admire'?2.52:mood==='clap'?2.19:1.81)+hashUnit(id+670)*.66,
   at:now,angle:0}
  if(attention34.size>=192)attention34.delete(attention34.keys().next().value)
  attention34.set(key,state)
 }
 const dt=now-state.start-state.lead,end=state.duration
 if(dt<=0||dt>=end)return
 const amount=smooth(clamp(dt/(state.mood==='wow'?.28:.46),0,1))*smooth(clamp((end-dt)/.54,0,1))
 const delta=Math.atan2(v,u)-a,raw=Math.atan2(sin(delta),cos(delta))
 const gap=clamp(now-state.at,0,.1)
 state.at=now
 if(d2<45*45){
  // Do not flip the head across the back as the car passes by.
  const goal=abs(raw-state.angle)>PI&&abs(state.angle)>.6?Math.sign(state.angle)*2:raw
  state.angle+=clamp(goal-state.angle,-gap*4.6,gap*4.6)
 }
 const limit=state.busy?.46:state.mood==='photo'?1.15:.96
 const torso=clamp(state.angle*(state.mood==='photo'?.66:.53),-limit,limit)
 return {mood:state.mood,busy:state.busy,amount,dt,twist:amount*torso,
  gaze:clamp(state.angle-torso,-1.15,1.15),side:sin(raw)}
}
function notice34(p,r,id){
 const {mood,amount:k,dt}=r
 const pulse=sin(dt*(3.2+hashUnit(id)*.6))
 p.look=mix(p.look,(mood==='wow'?-.048:.091)+.045*pulse,k)
 if(r.busy)return
 const ly=p.spine[1],sway=p.sway
 if(mood==='wow')p.spine[0]-=k*.065
 if(mood==='admire')p.spine[0]+=k*.046
 for(const arm of p.arms){
  const s=arm.side
  let point
  if(mood==='clap'){
   const gap=.039+.184*(.5+.5*cos(TAU*dt*(2.3+.6*hashUnit(id))))
   point=[.392-.059*gap,ly-.056+.026*pulse,sway+s*gap]
  }else if(mood==='photo'){
   const tilt=r.gaze*.61,c=cos(tilt),d=sin(tilt)
   point=[.049+c*.375-d*.076*s,ly+.111+.015*pulse,sway+d*.375+c*.076*s]
  }else if(mood==='wow'){
   point=[.169+.027*pulse,ly+.119+.033*sin(dt*6+s),sway+s*.152]
  }else if(s===1)point=[.232,ly-.126+.035*pulse,sway+.016]
  else continue
  const old=arm.elbow
  hand34(arm,arm.hand.map((v,j)=>mix(v,point[j],k)))
  arm.elbow=arm.elbow.map((v,j)=>mix(old[j],v,k))
 }
}
function photo34(g,p,r){
 const {face,oval}=g,hand=p.arms[0].hand,q=p.arms[1].hand
 const [x,y,z]=hand.map((v,i)=>(v+q[i])/2)
 const tilt=r.gaze*.61,c=cos(tilt),d=sin(tilt)
 const at=(u,h,v)=>[x+c*(.032+u)-d*v,y+.009+h,z+d*(.032+u)+c*v]
 const rect=u=>[at(u,-.05,-.091),at(u,-.05,.091),at(u,.05,.091),at(u,.05,-.091)]
 const f=rect(.012),b=rect(-.009)
 face(nightBlue,...f);face(cloth33[22],...b)
 for(let j=0;j<4;j++){const n=(j+1)%4;face(slate,b[j],b[n],f[n],f[j])}
 if(g.fine){
  for(const d of [.043,.07])oval(at(.015,.019,d),.009,.012,.012,black,5)
  if(abs(r.dt-.72)<.066)oval(at(.018,-.016,.063),.011,.014,.014,white,6)
 }
}
// Cut to the pavement ahead of the automatic car for one pass. On an
// initial deep link start a few metres upstream, never teleport a live car.
function watchCrowd34(t,fresh=false){
 if(!t?.rock34||t.manual34)return
 let best,rank=Infinity
 const h=t.auto34
 for(const row of paths34()){
  if(row.road!==mainRoad.id||row.side!==1||!row.pair)continue
  const q=kerbPose34(row,simTime),w=kerbPose34(row,simTime,1)
  const x=(q.x+w.x)/2,z=(q.z+w.z)/2
  if(hashUnit(q.id+2157)>.77&&hashUnit(w.id+2157)>.77)continue
  const [s]=nearestAlong(mainRoad,x,z),d=(s-h.s+mainRoad.len)%mainRoad.len
  if(d<4||d>165)continue
  const cost=d+(d<13&&!fresh?22:0)
  if(cost<rank){best={x,z,s,a:row.a,begin:simTime,pass:null};rank=cost}
 }
 if(!best){vehicleLook=1.17;return}
 if(fresh&&simTime===0){
  h.s=max(0,best.s-20)
  t.start=h.s;poseRock34(t)
 }
 eye.street34=best
 streetView34(t)
}
function streetView34(t){
 const view=eye.street34
 if(!view)return
 const {x,z,s,a,begin}=view
 const d=(s-t.s+mainRoad.len*1.5)%mainRoad.len-mainRoad.len*.5
 if(d<0&&view.pass==null)view.pass=simTime
 const elapsed=view.pass==null?-1:simTime-view.pass
 if(d>43||elapsed>2.55||simTime-begin>6){if(elapsed<0&&simTime-begin<=6)return;delete eye.street34;return}
 const k=smooth(clamp((elapsed-.01)/.86,0,1))
 const angle=a+PI-.053+.142*k
 const range=mix(13.56,3.36,k)*max(1,.83*heightPx/width)
 eye.a=angle
 eye.x=x-sin(angle)*range;eye.z=z+cos(angle)*range
 const y=altitude(x,z)
 eye.y=max(altitude(eye.x,eye.z)+1.48,y+mix(1.78,1.55,k))
 eye.agl=eye.y-altitude(eye.x,eye.z)
 eye.chasePitch26=Math.atan2(eye.y-y-mix(.52,1.186,k),range)
}
