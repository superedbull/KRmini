// The public sequence has two different terminal stops. Keep the unverified
// turnaround between them open. Match the existing stopping points of route 1.
function pathLine37(q,other,inbound){
 const xy=[],d=[],ids=[]
 const start=inbound?q.stops.at(-1)[0]:0
 function add(p,id){
  const prev=xy.at(-1),len=prev?hypot(p[0]-prev[0],p[1]-prev[1]):0
  if(prev&&len<.0001)return
  if(prev)ids.push(id)
  xy.push(p.slice(0,2));d.push((d.at(-1)||0)+len)
 }
 function lane(a,b,w,id=1901){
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
 const B=[-3713.54,3198.02],F=[-3746.88,3281.44],G=[-3784.95,3348.29],A=[-3840.70,3442.25]
 const E=[-3600.24,3234.13],T=[-3865.57,3540.26]
 if(inbound){
  const west=lane(E,B,2.1,2114),left=lane(B,F,2.8),down=lane(B,F,7.2)
  const lower=lane(F,G,7.2),end=lane(G,A,8.25)
  add(linePoint25(q,start),2114)
  curve(west,west,west.p(-9,2.85),west.p(68),26)
  corner(west,left,15)
  curve(left,down,left.p(22),down.p(74),17)
  corner(down,lower,10)
  curve(lower,end,lower.p(46),end.p(25),18)
  add(linePoint25(other,other.stops.at(-1)[0]),1901)
 }else{
  const ramp=lane(T,A,1.65,2108),lower=lane(A,G,7.2),up=lane(G,F,7.2)
  const entry=lane(F,B,7.2),right=lane(F,B,3.4),east=lane(B,E,2.2,2114)
  add(linePoint25(other,0),2108)
  curve(ramp,lower,ramp.p(ramp.h-7),lower.p(36),14)
  corner(lower,up,11)
  corner(up,entry,10)
  curve(entry,right,entry.p(12),right.p(64),17)
  corner(right,east,10)
  curve(east,east,east.p(22),east.p(93,2.75),24)
  add(linePoint25(q,0),2114)
 }
 return {a:inbound?q:null,b:inbound?null:q,start,stop:start+d.at(-1),xy,d,ids}
}
function connectLine37(){
 const parts=byNumber25.get('31'),raw=registry25.find(q=>q.id==='ISB308000310').stops
 for(const inbound of [true,false]){
  const seq=inbound?23:25,[from,to]=sections32[inbound?'termin':'termout']
  const i=parts.findIndex(r=>r.stops.at(inbound?-1:0)[3]===(inbound?seq:seq+1)),q=parts[i]
  const other=byNumber25.get('1').find(r=>inbound?r.stops.at(-1)[2]===to&&r.stops.at(-2)[2]===from:
   r.stops[0][2]===from&&r.stops[1][2]===to)
  if(q?.id!=='ISB308000310'||!other||raw[seq-1][0]!==from||raw[seq][0]!==to||
   q.stops.at(inbound?-1:0)[2]!== (inbound?from:to))throw Error('Check terminal approach '+seq)
  const line37=pathLine37(q,other,inbound),{start,stop}=line37
  const depart=inbound?q.duration:0,arrive=depart+(stop-start)/9.25+5
  const leg={from:start,to:stop,depart,arrive,next:raw[seq][1]},shift=inbound?0:arrive+8
  const stops=inbound?[...q.stops,[stop,raw[seq][1],to,seq+1]]:
   [[0,raw[seq-1][1],from,seq],...q.stops.map(([s,...p])=>[stop+s,...p])]
  const clock=inbound?[...q.clock,leg]:[leg,...q.clock.map(p=>({...p,from:p.from+stop,to:p.to+stop,depart:p.depart+shift,arrive:p.arrive+shift}))]
  const {no,id,total,pool}=q
  const r={no,id,total,pool,from:q.from,to:q.to,phase:q.phase+shift,length:stops.at(-1)[0],
   duration:clock.at(-1).arrive+8,stops,clock,line37}
  if(pool.length!==Math.ceil(r.duration/gap25))throw Error('Check fleet size for 31')
  parts[i]=r
  for(const t of pool)t.r=r
 }
}
// Fit the existing approach profile to the same triangulated ground used
// by the road and vehicles. A single oblique longitudinal axis through the
// merge prevents seams between the approach branches.
function gradeLine37(Y,X,Z,n,ax,az){
 const x0=-3784.95,z0=3348.29,C=-.4904,S=.8715
 const heights=[]
 for(let u=-160;u<=250;u+=2){
  const xi=ax.at(x0+C*u),zj=az.at(z0+S*u),i=floor(xi),j=floor(zj),k=j*n+i
  heights.push(mix(mix(Y[k],Y[k+1],xi-i),mix(Y[k+n],Y[k+n+1],xi-i),zj-j))
 }
 const filtered=heights.map((y,i)=>{
  let sum=0,total=0
  for(let q=-23;q<=23;q++){
   const w=.5+.5*cos(PI*q/24)
   sum+=heights[clamp(i+q,0,heights.length-1)]*w;total+=w
  }
  return sum/total
 })
 for(let j=ceil(az.at(3230));j<=az.at(3520);j++){
  const z=Z[j],xline=z<3281.44?-3746.88+(3281.44-z)*.3997:z<3442.25?x0-(z-z0)*.582:-3840.7-(z-3442.25)*.25375
  for(let i=ceil(ax.at(xline-31));i<=ax.at(xline+31);i++){
   const x=X[i],k=j*n+i,u=(x-x0)*C+(z-z0)*S,t=clamp((u+160)*.5,0,filtered.length-1.001),q=floor(t)
   const h=mix(filtered[q],filtered[q+1],t-q)
   const fade=smooth(clamp(min((z-3230)/40,(3520-z)/25,(31-abs(x-xline))/15),0,1))
   Y[k]=mix(Y[k],h,fade)
  }
 }
}
