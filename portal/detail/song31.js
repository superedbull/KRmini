// At Songhak, the same east/west stationing describes two road levels.
// Stay on the outer surface lanes. The middle ramps belong to link28 only.
// Taper into the flared pavement visible on the western corners of
// Gohyeon-ro. Distances in the west portal frame, outside the ramp.
const corners31=[
 [-165,-18,-159,-17.8,-157.6,-14.6,-154.9,-12.2,-146,-11.18,-146,-7.2,-162,-4.9,-165,-4.9],
 [-165,6.9,-159.5,6.9,-153,8.9,-146,9.25,-146,13.25,-154.1,14.1,-156.1,15.3,-158,18.5,-159.5,21,-165,21]
]
function songGeometry31(a,b,east,north){
 const f=gunikEntry79.west,C=cos(f.a),S=sin(f.a)
 const at=(s,u)=>[f.x+s*C-u*S,f.z+s*S+u*C]
 const points=[],ids=[],d=[]
 let len=0
 function add(p,id){
  const prev=points.at(-1)
  if(prev){
   const dist=hypot(p[0]-prev[0],p[1]-prev[1])
   if(dist<.001)return
   len+=dist;ids.push(id)
  }
  points.push(p);d.push(len)
 }
 function turn(c,q,id){
  const p=points.at(-1)
  for(let i=1;i<=24;i++){
   const k=i/24
   add([0,1].map(j=>mix(mix(p[j],c[j],k),mix(c[j],q[j],k),k)),id)
  }
 }
 const offsets=[]
 const start=a.stops.at(-1)[0],first=linePoint25(a,start)
 add(first.slice(0,2),first[2])
 if(east){
  // Filter on projected easting, so the approach joins the current lane
  // even where the west corridor was moved during median reconstruction.
  for(const p of gunik79.rows.slice().reverse()){
   if(p.s>162)continue
   const k=smooth(clamp((p.s-60)/83,0,1))
   const pt=p.pt(-mix(p.sideDrive,(p.a+p.b)*.5,k))
   if(pt[0]>first[0]+1.1)add(pt,1887)
  }
  for(const [s,u]of [[-5,-10.45],[-17,-9.95],[-21,-9.95],[-35,-10.45],[-77.67,-10.45]])add(at(s,u),1887)
  offsets.push(len)
  add(at(-121.86,-10.45),1887)
  add(at(-151,-9.16),1898)
  if(north){
   turn(at(-169.17,-8.34),at(-168.97,12),1893)
   for(const p of [[-3941.68,2252.95],[-3930.52,2218.65],[-3914.48,2164.45],[-3884.13,2063.54],[-3872.01,2023.3]])add(p,1889)
   offsets.push(len)
   // A short link between the two apartment stops was dropped by the old
   // length cutoff. It now follows the same northbound Gohyeon-ro lane.
   for(const p of [[-3863.48,1993.6],[-3858.38,1977.55],[-3852.50,1959.73],[-3843.78,1918.73],[-3839.31,1902.59],[-3835.41,1888.55],[-3823.1,1847.34],[-3820.11,1837.2],[-3817.34,1827.14]])add(p,1889)
  }else{
   turn(at(-161.46,-8.73),at(-161.25,-20.2),1913)
   for(const p of [[-3999.68,2389.10],[-4011.87,2424.62],[-4038.33,2507.89],[-4052.22,2551.46]])add(p,1913)
   add(linePoint25(b,0).slice(0,2),1913)
  }
 }else{
  if(north){
   for(const p of [[-3923.61,2161.63],[-3939.66,2215.75],[-3950.71,2250.55]])add(p,1889)
   add(at(-161.52,22),1889)
   turn(at(-162.15,11.6),at(-151,11.27),1693)
  }else{
   for(const p of [[-4043.12,2554.39],[-4029.20,2510.80],[-4002.8,2427.6],[-3991.6,2392.05]])add(p,1913)
   add(at(-168.12,-8.54),1913)
   turn(at(-168.97,11.78),at(-151,11.27),1893)
  }
  add(at(-121.52,10.45),1693)
  add(at(-70.68,10.45),1899)
 }
 offsets.push(len)
 const stop=start+len
 if(!east){
  // The imported 1888 centreline falls inside the ramp. Continue on
  // the north service lane, then the reconstructed westbound carriageway.
  for(const p of gunik79.rows){
   if(p.s>165)break
   add(p.pt(p.sideDrive-.87*smooth(clamp((p.s-110)/44,0,1))),1899)
  }
 }
 return {points,d,ids,len,offsets,start,stop}
}
function songPoint31(r,s){
 const {a,b,start,stop,end,path,east}=r.song31
 if(s<start)return linePoint25(a,s)
 if(s>stop&&east&&b)return linePoint25(b,s-stop)
 if(!east&&s>end){
  const original=linePoint25(b,s-stop)
  if(s>=end+42)return original
  const p=path.points.at(-1),prev=path.points.at(-2)
  const v=(s-end)/hypot(p[0]-prev[0],p[1]-prev[1])
  const k=smooth((s-end)/42)
  return [0,1].map(i=>mix(p[i]+v*(p[i]-prev[i]),original[i],k)).concat(original[2])
 }
 const q=clamp(s-start,0,path.len)
 let i=0,j=path.d.length-1
 while(i+1<j){const m=(i+j)>>1;if(path.d[m]<=q)i=m;else j=m}
 const k=(q-path.d[i])/(path.d[j]-path.d[i]),p=path.points[i],t=path.points[j]
 return [mix(p[0],t[0],k),mix(p[1],t[1],k),path.ids[i]]
}
function connectSong31(){
 const retire=new Set(),additions=[]
 const selected=['27','28','28-2','30','75','75-1','106','300','300-1']
 for(const no of selected){
  const parts=byNumber25.get(no)
  for(let i=0;i<parts.length;i++){
   const a=parts[i],last=a.stops.at(-1),seq=last[3],id=a.id
   const east=last[2]==='ISB308001081'
   if(!east&&!['ISB308001094','ISB308001110'].includes(last[2]))continue
   const list=registry25.find(r=>r.id===id).stops
   const north=east?list[seq+1][0]==='ISB308000206':last[2]==='ISB308001110'
   const suffixes=east?(north?['1233','0206','0304']:['1233','1095']):['1099']
   if(suffixes.some((key,j)=>list[seq+j][0]!=='ISB30800'+key))throw Error('송학사거리 순번 '+no)
   const b=east&&north?null:parts[i+1]
   if(b&&(b.id!==id||b.stops[0][3]!==seq+suffixes.length))throw Error('송학사거리 연결 '+no)
   const path=songGeometry31(a,b,east,north),{start,stop,offsets}=path
   const stops=a.stops.slice(),clock=a.clock.slice(),legs=[]
   let time=a.duration
   offsets.forEach((off,j)=>{
    const [sid,name]=list[seq+j],from=stops.at(-1)[0],to=start+off
    const leg={from,to,depart:time,arrive:time+(to-from)/9.25+5,next:name}
    legs.push(leg);clock.push(leg)
    stops.push([to,name,sid,seq+j+1])
    time=leg.arrive+8
   })
   if(b){
    stops.push(...b.stops.slice(1).map(([s,...p])=>[stop+s,...p]))
    clock.push(...b.clock.map(k=>({...k,from:stop+k.from,to:stop+k.to,depart:time+k.depart,arrive:time+k.arrive})))
   }
   const end=east?stop:start+path.len
   const r={no,id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
    length:stop+(b?.length||0),duration:time+(b?.duration||0),song31:{a,b,east,north,path,start,stop,end,legs}}
   for(const t of [...a.pool,...(b?.pool||[])])retire.add(t)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...a.pool[0],r,seq,id:96000+additions.length,path:{name:no+'번'}}
    additions.push(t);r.pool.push(t)
   }
   parts.splice(i,b?2:1,r)
  }
 }
 // Leave space for a full dwell and the crossing movement. Each run
 // still dispatches at the original interval, including after a merge.
 const slots=[]
 for(const r of new Set(additions.map(t=>t.r))){
  const {east,legs}=r.song31
  const arrival=legs[0].arrive
  for(let k=0;k<gap25;k++){
   const move=(k%2?1:-1)*Math.ceil(k/2),time=arrival-r.phase-move
   if(slots.some(q=>{
    const d=abs(time-q.time)%gap25
    return min(d,gap25-d)<(east===q.east?33:49)
   }))continue
   r.phase+=move
   slots.push({east,time})
   break
  }
 }
 const keep=liveFleet25.filter(t=>!retire.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...additions)
}
function rideSong31(no,east){
 prepareLines25()
 const r=byNumber25.get(no)?.find(r=>r.song31?.east===east)
 if(!r)return false
 const goal=r.song31.legs[0].depart+(east?10:Math.max(0,r.song31.legs[0].arrive-r.song31.legs[0].depart-28))
 const v={...r.pool[0],path:{name:no+'번'},playback25:true,delay26:0,r:{...r,phase:goal-simTime}}
 if(!busPose25(v,simTime))return false
 $('busDialog25')?.close?.()
 enterMode('ride',v)
 return true
}
