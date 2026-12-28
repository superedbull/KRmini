// The imported coordinates remain in u,v. Move only the rendered signs to
// the right side of the asphalt, outside the stadium and apartment entrances.
for(const [id,x,z,a]of [
 ['ISB308000441',2586.70,-555.05,-.519],
 ['ISB308000610',2549.36,-547.75,2.622],
 ['ISB308001558',2670.40,-403.10,1.377],
 ['ISB308000442',2679.80,-405.13,-1.765]
])sourceStops29.find(t=>t[0]===id).splice(2,4,x,z,a,'pole')

function gianPath30(core,exit,branch){
 const anchor=linePoint25(core,exit?core.stops.at(-1)[0]:0).slice(0,2)
 const pts=exit?[anchor,[2345.2,-402.69],[2360.5,-416.78],[2407.7,-454.66],
  [2459.6,-486.1],[2503.9,-510.96],[2532.9,-528.2],[2585,-557.85]]:
  [anchor,[2341,-407.25],[2356.6,-421.55],[2404.3,-459.68],
   [2456.7,-490.4],[2501.1,-515.69],[2530.3,-533.08],[2551,-544.7]]
 const junction=pts.at(-1)
 if(branch){
  // Independent turning arcs, both measured from the stadium towards
  // the apartments. Reverse the inbound chain once distances are known.
  const [p,c,q]=exit?[[2607,-570.65],[2617.85,-577.65],[2621.68,-565.4]]:
   [[2600.5,-572.92],[2614.8,-581.1],[2622.9,-566.7]]
  pts.push(p)
  for(let i=1;i<=24;i++){
   const k=i/24
   pts.push([0,1].map(j=>mix(mix(p[j],c[j],k),mix(c[j],q[j],k),k)))
  }
  if(exit)pts.push([2654.8,-499.5],[2666.86,-437],[2673.31,-403.65])
  else pts.push([2658.04,-500.73],[2670.14,-437.7],[2676.65,-404.5])
 }
 if(!exit)pts.reverse()
 const d=[0]
 for(let i=1;i<pts.length;i++)d.push(d[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 return {id:12,points:pts,d,len:d.at(-1),main:d[pts.indexOf(junction)]}
}
function connectGian30(){
 const checked=new Set(['1-3','57','59','59-1','60','65','102-1','105','222','222-2','555','2100','2200','2300','2400'])
 const retired=new Set(),added=[]
 for(const [no,parts]of byNumber25){
  if(!checked.has(no))continue
  for(const [i,core]of parts.entries()){
   const first=core.stops[0],last=core.stops.at(-1)
   const raw=registry25.find(t=>t.id===core.id).stops
   const exit=last[2]==='ISB308000603'&&raw[last[3]]?.[0]==='ISB308000441'
   if(!exit&&!(first[2]==='ISB308000600'&&raw[first[3]-2]?.[0]==='ISB308000610'))continue
   const seq=exit?last[3]+1:first[3]-1
   const branch=exit?raw[seq]?.[0]==='ISB308001558':raw[seq-2]?.[0]==='ISB308000442'
   const path=gianPath30(core,exit,branch),start=exit?last[0]:0
   const stop=(s,j)=>[s+start,raw[j-1][1],raw[j-1][0],j]
   const tail=[stop(path.main,seq)]
   if(branch){
    if(exit)tail.push(stop(path.len,seq+1))
    else tail.unshift(stop(0,seq-1))
   }
   const joins=exit?[last,...tail]:[...tail,[path.len,...first.slice(1)]]
   const legs=[]
   let time=exit?core.duration:0
   for(let j=1;j<joins.length;j++){
    const from=joins[j-1][0],to=joins[j][0],d=to-from
    const arrive=time+d/9.25+min(5,d/12)
    legs.push({from,to,depart:time,arrive,next:joins[j][1]})
    time=arrive+8
   }
   const stops=exit?[...core.stops,...tail]:[...tail,...core.stops.map(([s,...p])=>[path.len+s,...p])]
   const clock=exit?[...core.clock,...legs]:[...legs,...core.clock.map(l=>({...l,
    from:l.from+path.len,to:l.to+path.len,depart:l.depart+time,arrive:l.arrive+time}))]
   const r={no,id:core.id,from:core.from,to:core.to,total:core.total,phase:core.phase+(exit?0:time),
    clock,stops,pool:[],length:exit?start+path.len:core.length+path.len,duration:exit?time:core.duration+time,
    pal30:{core,path,start,exit,legs}}
   for(const bus of core.pool)retired.add(bus)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...core.pool[0],r,seq,id:94000+added.length,path:{name:no+'번'}}
    r.pool.push(t);added.push(t)
   }
   parts[i]=r
  }
 }
 // Reserve the narrow corner for a single turning bus. Keep the 25-minute
 // cycle and move only phases whose nominal arrivals would conflict.
 const slots=[]
 for(const r of [...new Set(added.map(t=>t.r))].sort((a,b)=>b.pal30.legs.length-a.pal30.legs.length)){
  const {exit,legs}=r.pal30
  const corner=legs.length===2
  const at=exit?legs[0].arrive:legs.at(-1).depart
  for(let k=0;k<gap25;k++){
   const shift=(k%2?1:-1)*Math.ceil(k/2),time=at-r.phase-shift
   if(slots.some(slot=>{
    const d=abs(time-slot.time)%gap25
    return min(d,gap25-d)<(corner&&slot.corner?100:exit===slot.exit?32:0)
   }))continue
   r.phase+=shift
   slots.push({corner,exit,time})
   break
  }
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
