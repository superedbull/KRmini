// gunik79.t increases to the west. Positive offsets are north of the median.
// All joins and berth positions use the rendered cross-section, not the
// retired 6.6 m pair of GIS roads. Keep its chainage separate from bus metres.
function sectionGunik32(t,offset){
 const rows=gunik79.rows
 let i=0,j=rows.length-1
 while(i+1<j){const m=(i+j)>>1;if(rows[m].t<=t)i=m;else j=m}
 const p=rows[i],q=rows[j],k=(t-p.t)/(q.t-p.t),a=p.pt(offset),b=q.pt(offset)
 return [mix(a[0],b[0],k),mix(a[1],b[1],k)]
}
function linePoint25(r,s){
 if(r.gunik32){
  const {a,b,start,stop,oldEnd,d,xy,ids}=r.gunik32
  if(s<start&&a)return linePoint25(a,s)
  if(s>stop)return linePoint25(b,s-stop+oldEnd)
  const u=clamp(s-start,0,d.at(-1))
  let i=0,j=d.length-1
  while(i+1<j){const m=(i+j)>>1;if(d[m]<=u)i=m;else j=m}
  const k=(u-d[i])/(d[j]-d[i])
  return [mix(xy[i][0],xy[j][0],k),mix(xy[i][1],xy[j][1],k),ids[i]]
 }
 const p=beforeGunik32(r,s)
 // The existing southbound 108 uses the outer lane. Keep its rear
 // overhang in the west edge when the centre shifts towards A002.
 if(lane28Enabled&&r.no==='108'&&p[2]===2745&&p[1]>1729.99&&p[1]<1777)
  p[0]+=2.18*smooth(clamp((p[1]-1731)/2,0,1))*smooth(clamp(min((p[1]-1729.99)/19.6,(1777-p[1])/25),0,1))
 if(!r.berth32)return p
 const {at,east}=r.berth32,u=clamp(s,0,r.length)-at
 if(u<=-48||u>=55)return p
 const target=sectionGunik32((east?856:857)+(east?-u:u),east?-11.85:11.85)
 const k=smooth(clamp(min((u+48)/40,(55-u)/47),0,1))
 return [mix(p[0],target[0],k),mix(p[1],target[1],k),p[2]]
}
function pathGunik32(a,b,east,first,last){
 const xy=[],d=[],ids=[]
 let length=0
 function add(p,id){
  if(xy.length){
   const prev=xy.at(-1),h=hypot(p[0]-prev[0],p[1]-prev[1])
   if(h<.001)return
   length+=h;ids.push(id)
  }
  xy.push(p);d.push(length)
 }
 function bend(c1,c2,end,id){
  const p=xy.at(-1)
  for(let j=1;j<=36;j++){
   const k=j/36,v=1-k
   add([0,1].map(i=>v*v*v*p[i]+3*v*v*k*c1[i]+3*v*k*k*c2[i]+k*k*k*end[i]),id)
  }
 }
 const start=first[0],oldEnd=last[0]
 add(a?linePoint25(a,start):sectionGunik32(856,-11.85),0)
 if(east){
  // Leave the curb, move into the left-turn lane, then cross at the
  // opening t=590.95, without taking either southern neighbourhood street.
  for(const p of gunik79.rows.slice().reverse())if(p.t<855&&p.t>=604)
   add(p.pt(-mix(11.85,p.drive,smooth(clamp((842-p.t)/202,0,1)))),2882)
  bend([-4758.9,1929.98],[-4759.28,1921.68],[-4757.37,1912],2753)
  bend([-4755.32,1904],[-4753.29,1895],[-4752.66,1888],2753)
  bend([-4752.17,1882.5],[-4751.99,1875.1],[-4751.17,1872],2753)
  // Follow the same corrected pavement as lane28, including its taper.
  const road=paintedRoads52.find(q=>q.id===2745)
  const A=road.a
  for(let i=A.length-4;i>=2;i-=2){
   const dx=A[i-2]-A[i+2],dz=A[i-1]-A[i+3],k=(1.44+.32*smooth(clamp((A[i+1]-1741)/10,0,1)))/hypot(dx,dz)
   add([A[i]-dz*k,A[i+1]+dx*k],2745)
  }
  add([-4689.16,1730.76],2745)
  const end=linePoint25(b,oldEnd)
  bend([-4683.9,1720.9],[-4680.63,1719.01],end,2721)
 }else{
  // The southbound branch turns right into the north carriageway.
  // It must not cross the planted median opposite Seonhwa-ro 4-gil.
  for(const p of [[-4848.18,1788.4],[-4853.74,1806.03],[-4865.64,1846.91],[-4865.94,1853.12]])add(p,2901)
  bend([-4865.34,1866.94],[-4870.11,1866.82],sectionGunik32(725,5.9),2754)
  for(const p of gunik79.rows)if(p.t>726&&p.t<856)
   add(p.pt(mix(5.9,11.85,smooth(clamp((p.t-725)/107,0,1)))),2754)
  add(linePoint25(b,oldEnd),2754)
 }
 return {a,b,east,xy,d,ids,start,stop:start+length,oldEnd}
}
function connectGunik32(){
 const retired=new Set(),added=[],slots=[]
 const id49='ISB308001049',id52='ISB308001052',id94='ISB308001194',id15='ISB308000215'
 for(const r of lines25){
  const p=r.stops.find(v=>v[2]===id49||v[2]===id52)
  if(p)r.berth32={at:p[0],east:p[2]===id49}
 }
 for(const no of ['33','33-2','39','39-1','39-2','39-3','39-4','39-5','39-7','108']){
  const parts=byNumber25.get(no)
  for(let i=0;i<parts.length;i++){
   const a=parts[i],n=parts[i+1],j=a.stops.findIndex(p=>p[2]===id49||p[2]===id94)
   const extend=no==='39-7'&&a.stops[0][2]===id15
   if(!extend&&j<0)continue
   const first=extend?[0,'더샵아파트',id49,2]:a.stops[j]
   const east=first[2]===id49,merge=!extend&&j===a.stops.length-1
   const b=merge?n:a,last=b.stops[extend||merge?0:j+1]
   const list=registry25.find(q=>q.id===a.id).stops
   if(a.id!==b.id||last[2]!== (east?id15:id52)||last[3]!==first[3]+1||
    list[first[3]-1][0]!==first[2]||list[first[3]][0]!==last[2])throw Error('군익로 순번 '+no)
   const link=pathGunik32(extend?null:a,b,east,first,last)
   const {start,stop,oldEnd}=link
   const ds=stop-oldEnd,depart=extend?0:merge?a.duration:a.clock[j].depart
   const leg={from:start,to:stop,depart,arrive:depart+(stop-start)/9.25+5,next:last[1]}
   const offset=merge||extend?0:j+1,dt=leg.arrive+8-b.clock[offset].depart
   const stops=[...(extend?[first]:a.stops.slice(0,j+1)),...b.stops.slice(offset).map(([s,...q])=>[s+ds,...q])]
   const clock=[...a.clock.slice(0,extend?0:j),leg,...b.clock.slice(offset).map(q=>({...q,from:q.from+ds,to:q.to+ds,depart:q.depart+dt,arrive:q.arrive+dt}))]
   const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
    length:b.length+ds,duration:b.duration+dt,gunik32:{...link,merge,extend,leg}}
   for(const v of [...a.pool,...b.pool])retired.add(v)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const v={...a.pool[0],r,seq,id:97000+added.length,path:{name:no+'번'}}
    added.push(v);r.pool.push(v)
   }
   for(let k=0;k<gap25;k++){
    const move=(k%2?1:-1)*Math.ceil(k/2),time=depart-r.phase-move
    if(slots.some(p=>{const d=abs(p.time-time)%gap25;return east===p.east&&min(d,gap25-d)<37}))continue
    r.phase+=move;slots.push({time,east});break
   }
   parts.splice(i,merge?2:1,r)
  }
 }
 const keep=liveFleet25.filter(v=>!retired.has(v))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
