// Arc-length table for the demonstration car. Build once, outside the render loop.
function parkingTrip(model){
 const {approach,depart,reverse,gate}=model
 const distance=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
 function track(points){
  const samples=[],tangents=points.map((p,i)=>{
   const a=points[i-1]||p,b=points[i+1]||p,d=distance(a,b)
   if(!(d>0))throw Error('주차 동선의 중복점')
   return [(b[0]-a[0])/d,(b[1]-a[1])/d]
  })
  let length=0,stop=-1,last
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],d=distance(a,b),n=Math.ceil(d/.18)
   for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,f=t*t*(3-2*t),g=t*(1-t)*d
    const p=a.map((v,k)=>v+(b[k]-v)*f+g*((1-t)*tangents[i-1][k]-t*tangents[i][k]))
    if(last)length+=distance(last,p)
    samples.push([length,...p]);last=p
   }
   if(distance(b,gate)<.01)stop=length-4.1
  }
  function pose(s,back){
   let l=0,h=samples.length-1
   while(l+1<h){const mid=(l+h)>>1;if(samples[mid][0]<s)l=mid;else h=mid}
   const [d,x,z]=samples[l],[u,X,Z]=samples[h],f=(s-d)/(u-d)
   const q=samples[Math.max(0,l-1)],r=samples[Math.min(h+1,samples.length-1)]
   return {x:x+f*(X-x),z:z+f*(Z-z),a:Math.atan2(r[2]-q[2],r[1]-q[1])+(back?Math.PI:0)}
  }
  return {length,pose,stop}
 }
 const inwards=track(approach),back=track(depart.slice(0,reverse+1)),out=track(depart.slice(reverse))
 const stop=inwards.stop
 if(stop<=0||distance(approach.at(-1),depart[0])>.001)throw Error('주차장 차단기 또는 주차면 좌표 불일치')
 const t1=stop/3.7,t2=t1+1.8,t3=t2+(inwards.length-stop)/3.5
 const t4=t3+5,t5=t4+back.length/1.68,t6=t5+.65,t7=t6+out.length/4,period=t7+2
 // Constant speed in the middle, smooth acceleration and braking near both ends.
 function travel(t){
  const k=Math.max(0,Math.min(t,1)),r=.16
  return (k<r?k*k/(2*r):k>1-r?1-r-(1-k)**2/(2*r):k-r*.5)/(1-r)
 }
 function at(seconds){
  const t=(seconds%period+period)%period
  const s=t<=t1?stop*travel(t/t1):stop+(inwards.length-stop)*travel((t-t2)/(t3-t2))
  let car,phase
  if(t<t4){
   car=inwards.pose(s)
   phase=t<t1?'approach':t<t2?'gate':t<t3?'enter':'park'
  }else if(t<t6){
   car=back.pose(back.length*travel((t-t4)/(t5-t4)),true);phase='reverse'
  }else{
   car=out.pose(out.length*travel((t-t6)/(t7-t6)));phase=t<t7?'depart':'away'
  }
  const raised=travel((t-t1-.1)/1.25)*(1-travel((s-stop-7.6)/4.3))
  return {...car,phase,raised}
 }
 return {at,period,park:t3+2,wait:t1+1,leave:t7,model}
}
const visitorParking=(()=>{
 const trips=[ST.market8,ST.beach8,...ST.visitors10].map(parkingTrip)
 const colors=[paint('e35c25'),paint('ff8b26'),paint('ec692d'),paint('ea591f')]
 const start=trips.map(()=>0)
 const titles=['관광수산시장','제2주차장','동명항','대포항 제1주차장']
 function focus(t,i){start[i]=t}
 function follow(t,i){
  const trip=trips[i],p=trip.at(Math.min(trip.leave,t-start[i]))
  return [p.x,p.z]
 }
 function draw(t){
  if(sourceWidths||(!eye&&scale<.61))return
  for(let i=0;i<trips.length;i++){
   const trip=trips[i],{gate:[x,z],gateAngle:a}=trip.model
   if(!showObject(x,z,159))continue
   const car=trip.at(t-start[i])
   if(car.phase!=='away'&&showObject(car.x,car.z,4)){
    carMesh({...car,y:altitude(car.x,car.z)+.035,id:82501+i,col:colors[i]})
   }
   if(!showObject(x,z,6))continue
   const v=car.raised*1.5,C=cos(a),S=sin(a)
   const X=x+S*1.8,Z=z-C*1.8,y=altitude(X,Z)
   box(X,y,Z,.37,1.12,.37,gold,a)
   box(X,y+1.12,Z,.38,.15,.38,steel,a)
   // Lower clearance under the market canopy.
   for(let j=0;j<(i?16:13);j++){
    const f=j*.204,H=f*sin(v),r=f*cos(v)
    box(X-S*r,y+1.07+H,Z+C*r,.115,.11+.204*sin(v),.112+.206*cos(v),j%4===1?red:white,a)
   }
  }
 }
 const names={approach:'입구로 이동',gate:'차단기 앞 정차',enter:'주차면으로 진입',park:'주차 완료',reverse:'후진',depart:'출구로 이동',away:'출차 완료'}
 let last=''
 function caption(t,active,i=1){
  if(!active&&!last)return
  const state=active?(t-start[i]>=trips[i].leave?'away':trips[i].at(t-start[i]).phase):''
  const token=state?i+state:''
  if(token===last)return
  const el=$('parkingStatus')
  el.hidden=!active
  el.textContent=active?titles[i]+' · '+names[state]+'  |  모의 주행':''
  last=token
 }
 return {draw,follow,focus,trips,caption}
})()
