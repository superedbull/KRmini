// Paired OSM way IDs and vertex ranges, including all intermediate points
// at switches. Rail numbers 4 and 5 retain the validated high-speed paths.
function platformWidth25(num,L,s){
 return (num>=7?3.72:3.92)-(num===9?1.53:num===7?.99:0)*clamp(1-(L-s)/(num===9?162:116),0,1)
}
const trainPaths25=ROUTES_HERE
let trains25=[]
function linkRail25(){
 const table=new Map(RAIL.lines.map(([id,,,,v])=>[id,v]))
 function route(track){
  if(track===4||track===5)return railRuns[track-4]
  const path=[],ways=[]
  for(const [id,a,b] of trainPaths25[track]){
   const vertices=table.get(id),step=Math.sign(b-a)
   if(!step||!vertices||path.length&&(path.at(-2)!==vertices[2*a]||path.at(-1)!==vertices[2*a+1]))
    throw Error('익산역 분기점 재검토 '+track+' '+id)
   if(!path.length)path.push(vertices[2*a],vertices[2*a+1])
   for(let j=a+step;j!==b+step;j+=step){
    path.push(vertices[2*j],vertices[2*j+1]);ways.push(id)
   }
  }
  const r=alongRail(path)
  if(ways.length!==r.seg.length)throw Error('익산역 노선 길이 확인')
  r.ways=ways
  // Shorter north-facing platforms end farther north of the concourse.
  const stop=track>=9?2205:track>=7?2237:2298
  const q=r.seg.find(q=>q.z>1950&&q.z<2600&&(q.z-stop)*(q.z+q.dz*q.l-stop)<=0)
  r.s0=q.s+(stop-q.z)/q.dz
  return r
 }
 // Offsets and dwell are scene seconds, independent of real timetables.
 // Express pairs alternate on adjacent tracks each successive call.
 trains25=[
  [4,-2,100,'호남선 KTX 하행'],[3,48,100,'호남선 KTX 하행'],
  [5,15,100,'호남선 KTX 상행'],[6,65,100,'호남선 KTX 상행'],
  [2,114,200,'호남선 일반열차 하행'],[7,-11,200,'호남선 일반열차 상행'],
  [1,27,200,'전라선 일반열차 하행'],[8,110,200,'전라선 일반열차 상행'],
  [9,9,600,'장항선 일반열차'],[10,309,600,'장항선 일반열차']
 ].map(([track,epoch,period,label])=>{
  const fast=track>=3&&track<=6,turn=track>=9
  const r=route(track),count=fast?10:turn?5:4,spacing=fast?19.96:21.2
  const span=count*spacing/2
  return {track,r,epoch,period,label,count,span,spacing,fast,turn}
 })
}
function railId25(r,s){
 if(!r.ways)return
 let i=0,b=r.seg.length-1
 while(i<b){const j=(i+b+1)>>1;if(s<r.seg[j].s)b=j-1;else i=j}
 return r.ways[i]
}
function trainSets25(time,visit){
 for(const service of trains25){
  const {track,r,epoch,period,span,fast,turn,label}=service
  const clock=time-ktxEpoch-epoch
  const bound=(r.len+span)/21+31
  for(let index=ceil((clock-bound)/period);index<=floor((clock+bound)/period);index++){
   const t=clock-period*index
   // One westward branch is present on this board. Reverse at the terminal
   // instead of extending it through the facing points into the north yards.
   const delta=fast?ktxDistance(t):turn?-ktxDistance(max(0,abs(t)-8)):ktxDistance(Math.sign(t)*max(0,abs(t)-3))
   const s=r.s0+delta
   if(s< -span||s>r.len+span)continue
   const reverse=turn&&t>0
   const name=turn?label+(reverse?' · 군산 방면':' · 익산 방면'):
       (track===1&&t< -8.5||track===8&&t>8.5)?'회송 열차':label
   visit(service,track+'-'+index,s,reverse,name)
  }
 }
}
// n identifies the same physical coach through a terminal reversal.
function trainPoses25(time,visit,drawing=false){
 trainSets25(time,(service,id,s,reverse,label)=>{
  const {r,span,spacing,count}=service
  if(drawing&&!eye){
   const [x,z]=railAt(r,s)
   if(!showObject(x,z,span+54))return
  }
  for(let n=0;n<count;n++){
   const u=s+((count-1)*.5-n)*spacing
   if(u<1||u>r.len-1)continue
   const pose=ktxPose(r,u),[x,y,z,a]=pose
   visit(id,n,x,y,z,reverse?a+PI:a,label,service,pose,u,reverse)
  }
 })
}
function ktxTraffic(time){
 trainPoses25(time,(id,n,x,y,z,a,label,service,pose,u,reverse)=>{
  if(service.fast)ktxCar(service.r,u,n,pose)
  else if(showObject(x,z,18))coach25(service,pose,n,reverse)
 },true)
}
function coach25(service,pose,n,reverse){
 const [x,y,z,a,grade]=pose,cab=n===0||n===service.count-1
 const k=n===service.count-1?-1:1,c=cos(a)*k,d=sin(a)*k,b=a+(k<0?PI:0)
 const close=eye?hypot(x-eye.x,z-eye.z)<230:scale>1.65
 const near=eye?hypot(x-eye.x,z-eye.z)<105:scale>4.2
 const accent=service.turn?ktxBlue:brick,stripe=service.turn?red:steel
 const pt=(u,v,h)=>[x+c*u-d*v,y+h,z+d*u+c*v]
 const bar=(u,v,h,L,W,H,m)=>box(...pt(u,v,h),L,H,W,m,b)
 const first=ptr
 bar(0,0,.53,20.36,2.63,.68,ktxLower)
 bar(0,0,1.16,20.78,2.94,2.42,ktxWhite)
 bar(0,0,1.46,20.8,2.97,.25,accent)
 bar(0,0,1.97,20.81,2.99,1.03,ktxGlass)
 box(...pt(0,0,3.57),20.72,.45,2.93,accent,b,20.46,2.13,silverPaint)
 if(n!==service.count-1)bar(-10.57,0,1.05,.54,2.3,2.53,black)
 if(cab){
  bar(9.59,0,.93,1.69,2.998,2.76,accent)
  bar(10.45,0,1.21,.17,2.1,2.45,ktxGlass)
  bar(9.49,0,1.97,1.07,3.02,1.04,ktxGlass)
  bar(10.42,0,.72,.18,2.32,.34,stripe)
  glow=1
  for(const side of [-1,1])bar(10.54,side*.96,1.39,.09,.48,.18,(n===0)!==reverse?lamp:tailLamp)
  glow=0
 }
 if(close){
  for(const x of [-7.2,7.2]){
   bar(x,0,.19,2.65,2.54,.64,tire)
   for(const u of [-.97,.97])bar(x+u,0,.04,.77,2.12,.58,black)
  }
  bar(0,0,4.03,5.6,1.98,.18,steel)
  for(let j=-4;j<=4;j++)bar(j*1.66,0,1.96,.15,3.01,1.07,ktxWhite)
  for(const side of [-1,1]){
   const u=side*7.82
   bar(u,0,1.16,1.28,3.014,2.31,accent)
   bar(u,0,2,.84,3.032,1.02,ktxGlass)
   if(near)bar(u,0,1.16,.06,3.053,2.31,stripe)
  }
  if(near){
   for(let j=-2;j<=2;j++)bar(j*.74,0,4.21,.32,1.69,.04,coolSlate)
   if(cab){
    bar(10.54,0,2.23,.049,.07,1.39,steel)
    bar(10.54,0,3.29,.05,.87,.14,gold)
   }
  }
 }
 for(let j=first;j<ptr;j+=9)buf[j+1]+=grade*k*((buf[j]-x)*c+(buf[j+2]-z)*d)
}

