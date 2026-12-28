// The raw bus coordinates end at the joined map sheets on Pyeongdong-ro
// and at a T-junction on Seonhwa-ro. Follow each rendered direction.
function pathLine33(a,b,kind,start){
 const xy=[],d=[],ids=[]
 function add(p,id){
  let dist=0
  if(xy.length){
   const prev=xy.at(-1),k=hypot(p[0]-prev[0],p[1]-prev[1])
   if(k<.001)return
   dist=d.at(-1)+k
   ids.push(id)
  }
  xy.push(p);d.push(dist)
 }
 function turn(c,p,id){
  const u=xy.at(-1)
  for(let i=1;i<=30;i++){
   const k=i/30
   add([0,1].map(j=>mix(mix(u[j],c[j],k),mix(c[j],p[j],k),k)),id)
  }
 }
 add(linePoint25(a,start),0)
 if(kind==='bupyeong'){
  // R2411 ends at Z=4368.43, R3345 starts at Z=4368.44. Both are
  // one-way eastbound. Take the one-way slip R3303 before the island.
  add([-845.67,4369.94],2411)
  add([-832.68,4375.78],3345)
  add([-816.46,4383.37],3345)
  add([-806.52,4388.03],3345)
  add([-758.25,4408.62],3345)
  turn([-750.65,4410.37],[-745.23,4416.56],3303)
  add([-728.49,4435.18],3303)
  turn([-723.79,4440.36],[-720.19,4446.53],3303)
  add([-704.49,4473.29],3303)
  turn([-702.21,4477.45],[-700.34,4484.42],3312)
  add([-669.16,4559.14],3312)
  add([-663.61,4572.05],3312)
 }else{
  // The east-west axis passes through the north end of R1889.
  const C=102.51/hypot(102.51,31.68),S=31.68/hypot(102.51,31.68)
  const corner=(u,v)=>[-3736.86+u*C-v*S,1527.97+u*S+v*C]
  const zList=[1544,1566.208135,1580.44,1619.9,1673,1693.05,1696.18,1714.2,1727.93,1784.79,1795.64,1802.788]
  if(kind==='south'){
   add(corner(-15.5,5.89),1724)
   turn(corner(-2.78,5.89),gohAt82(1544,-3.13),1889)
   for(const z of zList.slice(1))add(gohAt82(z,-4.34),1889)
   add(gohAt82(1835.87,-4.97),1889)
   add(linePoint25(b,0),1889)
  }else{
   for(const z of zList.reverse()){
    const offset=1.95+2.82*smooth(clamp((z-1640)/167,0,1))
    add(gohAt82(z,offset),1889)
   }
   turn(corner(1.94,-2.32),corner(-16.5,-2.32),1724)
   for(const u of [-30,-45,-60,-75,-90])add(corner(u,-2.32-5.8*smooth((abs(u)-16.5)/73.5)),1724)
   add(corner(-97.24,-8.16),1724)
   add(linePoint25(b,0),1725)
  }
 }
 return {xy,d,ids,a,b,kind,start,stop:start+d.at(-1)}
}
function pointLine33(link,s){
 const {a,b,xy,ids,d,start,stop}=link
 if(s<start)return linePoint25(a,s)
 if(b&&s>stop)return linePoint25(b,s-stop)
 const u=clamp(s-start,0,d.at(-1))
 let i=0,j=d.length-1
 while(i+1<j){const m=(i+j)>>1;if(d[m]<=u)i=m;else j=m}
 const k=(u-d[i])/(d[j]-d[i])
 return [mix(xy[i][0],xy[j][0],k),mix(xy[i][1],xy[j][1],k),ids[i]]
}
function connectLine33(after){
 // Join the feeders before building the Gian and Songhak links. Only
 // 75 and 300 northbound need the new stop at the far end of Songhak.
 const retired=new Set(),added=[]
 const groups=after?[
  ['north','0304','1109',['75','300']]
 ]:[
  ['south','0306','0305',['59','59-1','75','75-1','300','300-1']],
  ['north','0304','1109',['59','59-1']],
  ['bupyeong','1226','1003',['73','75','78','111']]
 ]
 for(const [kind,from,to,numbers] of groups)for(const no of numbers){
  const parts=byNumber25.get(no)
  const i=parts.findIndex(r=>r.stops.at(-1)[2]==='ISB30800'+from)
  const a=parts[i],b=kind==='bupyeong'?null:parts[i+1]
  const last=a.stops.at(-1),start=last[0],seq=last[3]+1
  const [id,name]=registry25.find(q=>q.id===a.id).stops[seq-1]
  if(id!=='ISB30800'+to||b&&(b.id!==a.id||b.stops[0][2]!==id||b.stops[0][3]!==seq))
   throw Error('순번 확인 '+no+' '+from)
  const link=pathLine33(a,b,kind,start),stop=link.stop
  const leg={from:start,to:stop,depart:a.duration,arrive:a.duration+(stop-start)/9.25+5,next:name}
  const shift=leg.arrive+8
  const stops=[...a.stops,[stop,name,id,seq]],clock=[...a.clock,leg]
  if(b){
   stops.push(...b.stops.slice(1).map(([s,...q])=>[s+stop,...q]))
   clock.push(...b.clock.map(q=>({...q,from:q.from+stop,to:q.to+stop,depart:q.depart+shift,arrive:q.arrive+shift})))
  }
  const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
   length:stop+(b?.length||0),duration:shift+(b?.duration||0),line33:link}
  if(a.song31)r.song31=a.song31
  for(const t of [...a.pool,...(b?.pool||[])])retired.add(t)
  for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
   const t={...a.pool[0],r,seq,id:(after?98500:98000)+added.length,path:{name:no+'번'}}
   r.pool.push(t);added.push(t)
  }
  parts.splice(i,b?2:1,r)
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
