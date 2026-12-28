// Profile changes are local. Leave the original road coordinates and widths intact.
function paveLine39(r){
 const profile=[]
 if(r.id===1681||r.id===2736){
  for(let j=0;j<r.a.length;j+=2){
   if(r.id===1681){
    profile.push(r.a[j],r.a[j+1],j===6||j===8?14.52:r.w)
    if(j===4)profile.push(-4182.91,228.45,r.w)
    if(j===8)profile.push(-4152.37,284.78,14.52,-4145.47,298.2,r.w)
   }else{
    profile.push(r.a[j],r.a[j+1],j===6?6.56:j===4?6.16:r.w)
    if(j===2)profile.push(-4592.14,-797.09,r.w)
    if(j===6)profile.push(-4596.88,-720.14,r.w)
   }
  }
  return {...r,profile,curb91:true}
 }
 if(r.id===3131){
  const profile=[...r.profile]
  profile[23]=6.64;profile[26]=6.21
  return {...r,profile}
 }
 if(r.id===1702){
  for(let j=0;j<r.a.length;j+=2){
   const x=r.a[j],z=r.a[j+1]
   profile.push(x,z,r.w+.8*smooth(clamp((26-abs(z-694))/12,0,1)))
  }
  return {...r,profile,curb91:true}
 }
 const w={2608:7.8,2729:8,2857:6.5,2726:7.2,2725:7.2,1697:7.6,1696:10}[r.id]
 if(!w||r.profile)return r
 for(let j=0;j<r.a.length;j+=2){
  const i=j/2,wide=r.id===2726?i<=21:r.id===2608?i===4:r.id===2729||r.id===1696?i<=1:true
  let width=wide?w:r.w
  if(r.id===2608&&i===4)width=11.8
  if(r.id===2729&&i===0)width=11.6
  if(r.id===2729&&i===1)width=9.1
  if(r.id===2857&&i>=2)width=8.4
  if(r.id===1696&&i===1)width=15.2
  if(r.id===1697&&i===0)width=8.8
  profile.push(r.a[j],r.a[j+1],width)
  const extra=(t,width)=>profile.push(mix(r.a[j],r.a[j+2],t),mix(r.a[j+1],r.a[j+3],t),width)
  if(r.id===2608&&i===3)extra(.7,r.w)
  if(r.id===2608&&i===4){extra(.08,w);extra(.66,w);extra(.74,r.w)}
  if(r.id===2729&&i===0){extra(.20,w);extra(.79,w)}
  if(r.id===1696&&i===1)extra(.3,r.w)
 }
 return {...r,profile,curb91:true}
}

// The first part is 109-3 (12 to 15), the second 67-4 (49 to 50).
// Start/end come from the active paths, intermediate poles from matching directed pairs.
function pathLine39(a,b,stops){
 const start=a.stops.at(-1)[0],cuts=[start]
 const xy=[],d=[],ids=[]
 function add(p,id){
  const prev=xy.at(-1),len=prev?hypot(p[0]-prev[0],p[1]-prev[1]):0
  if(prev&&len<.0001)return
  if(prev)ids.push(id)
  xy.push(p.slice(0,2));d.push((d.at(-1)||0)+len)
 }
 function lane(a,b,w,id){
  const h=hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/h,s=(b[1]-a[1])/h
  return {id,c,s,h,p:(u,v=0)=>[a[0]+c*u-s*(w+v),a[1]+s*u+c*(w+v)]}
 }
 function curve(m,n,a,b,len){
  const u=[a[0]+len*m.c,a[1]+len*m.s],v=[b[0]-len*n.c,b[1]-len*n.s]
  add(a,m.id)
  for(let i=1;i<=48;i++){
   const t=i/48,k=1-t
   add([0,1].map(j=>a[j]*k*k*k+3*t*k*(k*u[j]+t*v[j])+b[j]*t*t*t),i<=24?m.id:n.id)
  }
 }
 function corner(m,n,r){
  const a=m.p(0),b=n.p(0),x=b[0]-a[0],z=b[1]-a[1],det=m.c*n.s-m.s*n.c
  curve(m,n,m.p((x*n.s-z*n.c)/det-r),n.p((x*m.s-z*m.c)/det+r),r*.584)
 }
 const road=id=>paintedRoads52.find(q=>q.id===id).a
 const point=(id,i)=>road(id).slice(2*i,2*i+2)
 function halt(i,id){add(stops[i],id);cuts.push(start+d.at(-1))}
 function eased(id,i,j,width,e){
  const w=typeof width==='number'?()=>width:width
  const step=i<j?1:-1
  let p=lane(point(id,i),point(id,i+step),w(i),id)
  for(let k=i+step;k!==j;k+=step){
   const q=lane(point(id,k),point(id,k+step),w(k),id)
   const u=min(e,p.h*.45),v=min(e,q.h*.45)
   curve(p,q,p.p(p.h-u),q.p(v),(u+v)/3)
   p=q
  }
  return p
 }
 add(linePoint25(a,start),b?2608:2736)
 if(b){
  const north=lane(point(2608,5),point(2608,4),1.185,2608)
  const east=lane(point(2729,0),point(2729,1),1.52,2729)
  const rising=lane(point(2857,5),point(2857,3),1.42,2857)
  const mid=lane(point(2857,2),point(2857,0),1.42,2857)
  const first=lane(point(2726,21),point(2726,20),1.6,2726)
  corner(north,east,10.2)
  corner(east,rising,11.4)
  curve(rising,mid,rising.p(rising.h-2),mid.p(3),3.6)
  curve(mid,first,mid.p(mid.h-5),first.p(3.4),2.8)
  const up=eased(2726,21,0,1.6,7)
  const mid2=lane(point(2725,1),point(2725,0),1.6,2725)
  const end=lane(point(1697,2),point(1697,0),1.65,1697)
  curve(up,mid2,up.p(up.h-3),mid2.p(6),3)
  curve(mid2,end,mid2.p(mid2.h-6),end.p(6),4)
  const down=lane(point(1681,4),point(1681,5),4.95,1681)
  const turn=lane(point(1681,4),point(1681,5),2.50,1681)
  corner(end,turn,8.9)
  curve(turn,down,turn.p(9.9),down.p(27),5.7)
  halt(0,1681)
  const diag=lane(point(1681,5),point(1681,7),3.89,1681)
  curve(down,diag,down.p(down.h-55),diag.p(12),22)
  const enter=lane(point(1702,0),point(1702,4),3.54,1702)
  curve(diag,enter,diag.p(diag.h-12),enter.p(11),8)
  const axes=[]
  for(let i=0;i<road(1702).length/2;i++){
   const p=point(1702,i),r=point(1702,max(i-1,0)),t=point(1702,min(i+1,153))
   const dir=lane(r,t,0,1702)
   axes.push([p[0]-dir.s*3.7,p[1]+dir.c*3.7])
  }
  for(let i=7;i<=145;i++){
   const p=[0,1].map(j=>[1,2,3,4,5,4,3,2,1].reduce((v,k,n)=>v+k*axes[i+n-4][j],0)/25)
   if(i===107)halt(1,1702)
   else add(p.map((u,j)=>mix(u,stops[1][j]+(i-107)*(j?2.32:.067),smooth(clamp(1-abs(i-107)/11,0,1)))),1702)
  }
  const bridge=lane(point(1702,138),point(1702,153),3.7,1702)
  const west=lane(point(1696,1),point(1696,0),2.65,1696)
  const final=lane(point(2724,1),point(2724,0),4.8,2724)
  // Tangent length in metres. The previous 9.7 m cut inside the northwest curb.
  corner(bridge,west,9.1)
  curve(west,final,west.p(west.h-27),final.p(-29,-.3),18)
  curve(final,final,final.p(5,-.3),final.p(50),15)
  halt(2,2724)
 }else{
  const pre=lane(point(2736,5),point(2736,4),1.30,2736),next=lane(point(2736,4),point(2736,3),1.30,2736)
  curve(pre,next,pre.p(pre.h-5),next.p(6),3.6)
  curve(next,next,next.p(145),next.p(220,-.09),25)
  const mid=lane(point(2736,3),point(2736,2),1.3,2736)
  const tail=lane(point(2736,2),point(2736,0),1.30,2736)
  curve(next,next,next.p(next.h-30,-.09),next.p(next.h-8,-.245),9)
  curve(next,mid,next.p(next.h-5,-.245),mid.p(5,-.245),3.4)
  curve(mid,tail,mid.p(mid.h-9,-.23),tail.p(9,-.23),6)
  const middle=lane(point(3132,1),point(3132,0),1.30,3132),last=lane(point(3131,9),point(3131,8),1.30,3131)
  curve(tail,tail,tail.p(14,-.23),tail.p(30,-.1),5)
  curve(tail,middle,tail.p(tail.h-6,-.1),middle.p(5,-.11),3.65)
  curve(middle,last,middle.p(middle.h-3,-.11),last.p(2,-.04),1.66)
  eased(3131,9,1,i=>i>=7?1.345:i===6?1.6:2.02,3.6)
  halt(0,3131)
 }
 return {a,b,start,stop:cuts.at(-1),xy,d,ids,cuts}
}


// Keep both pieces of 109-3 on the same vehicle. Leave 67-4's return unlinked.
function connectLine39(){
 for(const [no,seq,donors] of [['109-3',12,['109-1','109','109']],['67-4',49,['73-2']]]){
  const through=no==='109-3'
  if(through&&!lane28Enabled)continue
  const parts=byNumber25.get(no),i=parts.findIndex(r=>r.stops.at(-1)[3]===seq)
  if(i<0)throw Error('Check first section '+no)
  const a=parts[i],b=through?parts[i+1]:null
  const raw=registry25.find(r=>r.id===a.id).stops
  if(a.stops.at(-1)[2]!==raw[seq-1][0])throw Error('Check first stop '+no)
  if(through&&(!b||b.stops[0][3]!==seq+donors.length||b.stops[0][2]!==raw[seq+donors.length-1][0])){
   throw Error('Check Baesan transfer')
  }
  const anchors=donors.map((refNo,j)=>{
   const from=raw[seq+j-1][0],to=raw[seq+j][0]
   const pair=(p,k,list)=>p[2]===from&&list[k+1]?.[2]===to
   const ref=byNumber25.get(refNo).find(r=>r.stops.some(pair))
   if(!ref)throw Error('No directed stop pair '+no+' '+from+' '+to)
   if(b&&j===donors.length-1)return linePoint25(b,0)
   const k=ref.stops.findIndex(pair)
   return linePoint25(ref,ref.stops[k+1][0])
  })
  const line39=pathLine39(a,b,anchors),{cuts,stop}=line39
  const stops=[...a.stops],clock=[...a.clock]
  for(let j=0;j<donors.length;j++){
   const [id,next]=raw[seq+j],depart=clock.at(-1).arrive+8,from=cuts[j],to=cuts[j+1]
   stops.push([to,next,id,seq+j+1])
   clock.push({from,to,depart,arrive:depart+(to-from)/9.25+min(5,(to-from)/12),next})
  }
  if(b){
   const shift=clock.at(-1).arrive+8
   stops.push(...b.stops.slice(1).map(([s,...p])=>[s+stop,...p]))
   clock.push(...b.clock.map(p=>({...p,from:p.from+stop,to:p.to+stop,depart:p.depart+shift,arrive:p.arrive+shift})))
  }
  const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
   length:stops.at(-1)[0],duration:clock.at(-1).arrive+8,line39}
  const pool=[...a.pool,...(b?.pool||[])]
  if(pool.length!==Math.ceil(r.duration/gap25))throw Error('Check fleet size '+no)
  for(const [seq,old] of pool.entries()){
   const j=liveFleet25.indexOf(old),t={...old,path:{...old.path},r,seq}
   if(j<0)throw Error('Check live bus '+no)
   liveFleet25[j]=t;r.pool.push(t)
  }
  parts.splice(i,b?2:1,r)
 }
}
