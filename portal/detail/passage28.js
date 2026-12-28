// Preserve original road chains (including chainage-indexed corrections) for
// the two approaches. Replace their pools with one timetable and a single bus.
function connectPassage28(){
 const retired=new Set(),added=[]
 const reviewed=new Set(['33','33-2','39','39-1','39-2','39-3','39-4','39-5','39-7','41','41-1','41-3','41-4','41-6','41-7','41-8','41-9'])
 for(const [no,parts] of byNumber25){
  if(!reviewed.has(no))continue
  for(let i=0;i+1<parts.length;i++){
   const a=parts[i],b=parts[i+1],last=a.stops.at(-1),next=b.stops[0]
   if(a.id!==b.id||last[3]+1!==next[3])continue
   const east=last[2]==='ISB308001081'&&next[2]==='ISB308000098'
   if(!east&&!(last[2]==='ISB308000323'&&['ISB308001192','ISB308000106'].includes(next[2])))continue
   const start=last[0],end=makeLink28(a,b,east,start),{length,portal,exit}=end
   const stop=start+length
   const leg={from:start,to:stop,depart:a.duration,arrive:a.duration+length/9.25+5,next:next[1]}
   const shift=leg.arrive+8
   const clock=[...a.clock,leg,...b.clock.map(k=>({...k,from:k.from+stop,to:k.to+stop,arrive:k.arrive+shift,depart:k.depart+shift}))]
   const stops=[...a.stops,...b.stops.map(([s,...t])=>[stop+s,...t])]
   const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,clock,stops,pool:[],
    length:stop+b.length,duration:shift+b.duration,link28:{a,b,east,start,stop,portal,exit,leg,...end}}
   for(const t of [...a.pool,...b.pool])retired.add(t)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...a.pool[0],r,seq,id:89500+added.length,path:{name:no+'번'}}
    r.pool.push(t);added.push(t)
   }
   parts.splice(i,2,r)
  }
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
function makeLink28(a,b,east,start){
 const first=linePoint25(a,start),last=linePoint25(b,0)
 const side=east?-1:1
 const end=crossAt(passageEnd).p(5.81*side)
 const west=[[end[0],end[2]]]
 const target=east?first:last,turnSouth=!east&&b.stops[0][2]==='ISB308000106'
 for(const p of gunik79.rows.slice(1)){
  if(turnSouth&&p.t>=63)break
  const right=(p.a+p.b)*.5
  const xy=p.pt(side*(turnSouth?mix(right,p.drive,smooth(clamp(p.s/107,0,1))):right))
  if(xy[0]<=(east?target[0]+1:target[0]-47))break
  west.push(xy)
 }
 if(east)west.push(target.slice(0,2))
 if(turnSouth){
  // Cross the opening in the median at Baesan-ro. The southbound
  // lane continues along the rendered 2756 rather than its raw input.
  const road=paintedRoads52.find(p=>p.id===2756).a
  const begin=west.at(-1),bend=[-4321.8,2159.8]
  for(let j=road.length-4;j>=0;j-=2){
   const x=road[j],z=road[j+1],dx=x-road[j+2],dz=z-road[j+3]
   if(z<2181||z>=target[1]-3)continue
   const q=4.9/hypot(dx,dz),pt=[x-dz*q,z+dx*q]
   if(west.at(-1)===begin)for(let i=1;i<12;i++){
    const f=i/12
    west.push([0,1].map(k=>mix(mix(begin[k],bend[k],f),mix(bend[k],pt[k],f),f)))
   }
   west.push(pt)
  }
  west.push(last.slice(0,2))
 }
 const entry=crossAt(0).p(5.81*side)
 const central=[[entry[0],entry[2]]]
 if(!east)central.push([-3430.0,2457.65],[-3380.1,2473.98],[-3340,2486.05])
 central.push((east?last:first).slice(0,2))
 function path(points,id){
  const d=[0]
  for(let i=1;i<points.length;i++)d.push(d[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  return {points,d,id,len:d.at(-1)}
 }
 const w=path(west,east?1716:1888),c=path(central,east?2032:1480)
 const before=east?w:c,after=east?c:w,portal=start+before.len
 if(!east&&!turnSouth){
  const i=west.findIndex(p=>p[0]<=target[0]),p=west[i-1],q=west[i]
  w.len=mix(w.d[i-1],w.d[i],(target[0]-p[0])/(q[0]-p[0]))
 }
 return {before,after,turnSouth,portal,exit:portal+passageEnd,length:before.len+passageEnd+after.len}
}
function onLink28(r,s){
 const l=r.link28
 return s>=l.start&&s<=l.stop+(l.east||l.turnSouth?0:74)
}
function pointAlong28(path,d){
 const {points:p,d:stations,id}=path
 let j=1
 while(j<stations.length-1&&d>stations[j])j++
 const f=clamp((d-stations[j-1])/(stations[j]-stations[j-1]),0,1)
 return [mix(p[j-1][0],p[j][0],f),mix(p[j-1][1],p[j][1],f),id]
}
function routePoint28(r,s){
 const {a,b,east,start,stop,portal,exit,before,after}=r.link28
 if(s<start)return linePoint25(a,s)
 if(s>stop){
  const d=s-stop,p=linePoint25(b,d)
  if(east||r.link28.turnSouth||d>=74)return p
  // 2878 was shifted during median reconstruction. Keep the bus
  // westbound until its right turn into Baesan-ro.
  const turn=30
  if(d<=turn)return pointAlong28(after,after.len+d)
  const u=pointAlong28(after,after.len+turn),v=linePoint25(b,74)
  const bend=[-4312.3,2155.8],k=(d-turn)/(74-turn)
  return [0,1].map(i=>mix(mix(u[i],bend[i],k),mix(bend[i],v[i],k),k)).concat(p[2])
 }
 if(s<portal)return pointAlong28(before,portal-s)
 if(s>exit){
  const p=pointAlong28(after,s-exit)
  if(r.link28.turnSouth&&p[1]>2181)p[2]=2756
  return p
 }
 const chain=east?exit-s:s-portal
 const [x,y,z]=crossAt(chain).p(east?-5.81:5.81)
 return [x,z,east?2026:1387,y]
}
function surface28(r,s){
 const p=routePoint28(r,s)
 if(p.length===4)return p[3]
 const {portal,exit,east}=r.link28
 const h=altitude(p[0],p[1]),near=s<portal
 const dist=near?portal-s:s-exit
 if(dist>=8)return h
 const mouth=crossAt(near===east?passageEnd:0)
 return mix(mouth.y,h,smooth(clamp(dist/8,0,1)))
}
function chasePortal28(t){
 const {portal,exit}=t.r.link28
 // Keep the lens in the same bore as the vehicle, below the 5.32m ceiling.
 const margin=min(t.s-portal,exit-t.s+17)
 if(margin< -24)return false
 const k=smooth(clamp(1+margin/24,0,1))
 const d=mix(min(rideDist,26),clamp(rideDist,11,19),k)
 const p=routePoint28(t.r,t.s-d)
 const h=surface28(t.r,t.s-d)
 const target=Math.atan2(t.x-p[0],p[1]-t.z)
 eye.x=p[0];eye.z=p[1];eye.a=target
 eye.y=h+mix(1.98+d*Math.tan(min(eye.e,.32)),3.34,k)
 eye.agl=eye.y-altitude(eye.x,eye.z)
 eye.chasePitch26=Math.atan2(eye.y-t.y-1.77,hypot(t.x-eye.x,t.z-eye.z))
 eye.chaseDist26=d;eye.chaseExtra26=0
 return true
}
function boardPassage28(no,direction){
 prepareLines25()
 const r=byNumber25.get(no)?.find(r=>r.link28&&r.link28.east===(direction==='east'))
 if(!r)return false
 const bus={...r.pool[0],path:{name:no+'번'},delay26:0,playback25:true,r:{...r,phase:r.link28.leg.depart-simTime}}
 if(!busPose25(bus,simTime))return false
 $('busDialog25')?.close?.()
 enterMode('ride',bus)
 return true
}
