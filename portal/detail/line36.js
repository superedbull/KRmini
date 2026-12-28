// Mahan-ro, the end of the east-west neighbourhood road and Gungdong-ro.
// Reuse the three actual vertices. The original R537 remains in sourcesI26.
function paveLine36(r){
 if(r.id===537){
  const a=[553.19,-537.74,588.42,-319.44,...r.a]
  const profile=[553.19,-537.74,13.2,588.42,-319.44,13.2,613.75,-162.44,13.2,
   620.49,-113.65,9.1,635.73,-100.22,8.5,653.95,-82.09,9.1,664.69,-12.66,9.1,669.21,18.66,7.2,697.22,212.72,7.2]
  return {...r,...extents(a),profile,curb91:true}
 }
 if(r.id===1317||r.id===130){
  const a=r.a,profile=[]
  for(let i=0;i<a.length-2;i+=2)profile.push(a[i],a[i+1],r.w)
  if(r.id===1317)profile.push(584.83,-158.67,r.w,601.52,-160.85,8.9,613.75,-162.44,9.5)
  else profile.push(620.35,-6.32,r.w,647.46,-10.20,8.6,659.44,-12.25,9.52,664.69,-12.66,9.4)
  return {...r,profile,curb91:true}
 }
 return r
}
function pathLine36(a,b,kind,start){
 const xy=[],d=[],ids=[]
 function add(p,id){
  const w=xy.at(-1),s=w?hypot(p[0]-w[0],p[1]-w[1]):0
  if(w&&s<.001)return
  if(w)ids.push(id)
  xy.push(p);d.push((d.at(-1)||0)+s)
 }
 function lane(A,B,w,id){
  const h=hypot(B[0]-A[0],B[1]-A[1]),c=(B[0]-A[0])/h,s=(B[1]-A[1])/h
  return {id,c,s,x:A[0]-s*w,z:A[1]+c*w}
 }
 function section(m,u,w=0){add([m.x+u*m.c-w*m.s,m.z+u*m.s+w*m.c],m.id)}
 function corner(m,n,r){
  const h=((n.x-m.x)*n.s-(n.z-m.z)*n.c)/(m.c*n.s-m.s*n.c)
  const x=m.x+h*m.c,z=m.z+h*m.s
  const u=[x-r*m.c,z-r*m.s],v=[x+r*n.c,z+r*n.s]
  add(u,m.id)
  for(let i=1;i<=32;i++){
   const t=i/32
   add([mix(mix(u[0],x,t),mix(x,v[0],t),t),mix(mix(u[1],z,t),mix(z,v[1],t),t)],i<=16?m.id:n.id)
  }
 }
 const M=[553.19,-537.74],I=[588.42,-319.44],G=[613.75,-162.44]
 const E=[885.76,-587.15],W=[290.56,-499.18],C=[431.92,-138.74]
 const forward=kind==='desian'
 let mid
 add(linePoint25(a,start),0)
 if(forward){
  const up=lane(I,M,4.95,537),north=lane(G,I,4.95,537),east=lane(M,E,4.95,302)
  corner(lane(C,G,1.30,1317),lane(G,I,3.79,537),14.8)
  section(north,36,-.72);section(north,58)
  section(north,141);section(up,14)
  section(up,hypot(I[0]-M[0],I[1]-M[1])-36.77);mid=start+d.at(-1)
  section(up,197,-.85);corner(lane(I,M,3.08,537),lane(M,E,3.08,302),9.4)
  section(east,31,-1.08);section(east,58)
  // Stop in the same outside lane as the existing 0019 -> 0017 run.
  section(east,hypot(E[0]-M[0],E[1]-M[1]))
  add(linePoint25(b,b.length-70),302)
  add(linePoint25(b,b.length),302)
 }else{
  const down=lane(M,I,4.95,537)
  if(a.no==='107-2'||a.no==='107-5'){
   const west=lane(M,W,-4.95,302)
   section(west,85);section(west,36,1.13)
   corner(lane(W,M,3.08,302),lane(M,I,3.08,537),9.4)
   section(down,22,-1.02)
  }
  else{
   const pocket=lane(M,E,-1.65,302)
   for(let k=0;k<=10;k++)section(pocket,112-8*k,-3.30*(1-smooth(k/10)))
   corner(lane(E,M,1.65,302),lane(M,I,3.80,537),14.5)
   section(down,23,-.55)
  }
  section(down,33.38);mid=start+d.at(-1)
  section(down,208)
  const south=lane(I,G,4.95,537)
  section(south,14)
  if(kind==='samsung'){
   section(south,82);section(south,123,-1.31)
   corner(lane(I,G,2.83,537),lane(G,C,1.3,1317),9.4)
   add([432.04,-140.062],1317)
   add([355.21,-130.41],1317)
   add(linePoint25(b,0),1348)
  }else{
   const A=[620.49,-113.65],B=[635.73,-100.22],P=[653.95,-82.09],Q=[664.69,-12.66]
   for(let k=0;k<=12;k++)section(south,42+8*k,-3.15*smooth(k/12))
   const bend=lane(G,A,1.8,537),east=lane(A,B,1.8,537),east2=lane(B,P,1.8,537),entry=lane(P,Q,1.8,537)
   section(bend,12)
   corner(bend,east,8.5);corner(east,east2,5);corner(east2,entry,8.5)
   corner(entry,lane(Q,[526.24,7.13],1.30,130),8.5)
   add(linePoint25(b,0),130)
  }
 }
 return {a,b:forward?null:b,kind,start,mid,stop:start+d.at(-1),xy,d,ids}
}
function connectLine36(){
 const retired=new Set(),added=[]
 for(const [kind,numbers]of [['desian',['104','106','107','107-3']],['buyoung',['104','107','107-1','107-2','107-3','107-5']],['samsung',['106']]]){
  const [from,to]=sections32[kind],forward=kind==='desian'
  for(const no of numbers){
   const parts=byNumber25.get(no),i=parts.findIndex(q=>q.stops.some(p=>p[2]===from))
   const j=parts.findLastIndex(q=>q.stops.some(p=>p[2]===to))
   const a=parts[i],b=parts[j],idx=a.stops.findIndex(p=>p[2]===from)
   const raw=registry25.find(t=>t.id===a.id).stops
   if(a.id!==b.id||raw[a.stops[idx][3]][0]!==to||i>=j||(!forward&&b.stops[0][2]!==to))
    throw Error('Check Busong link '+kind+' '+no)
   const stops=a.stops.slice(0,idx+(forward?1:0)),clock=a.clock.slice(0,stops.length-1)
   const start=a.stops[idx][0]-(forward?0:140)
   const line36=pathLine36(a,b,kind,start)
   let shift=clock.length?clock.at(-1).arrive+8:0
   for(const s of [line36.mid,line36.stop]){
    const seq=stops.at(-1)[3]+1,[sid,name]=raw[seq-1],from=stops.at(-1)[0]
    const leg={from,to:s,depart:shift,arrive:shift+(s-from)/9.25+5,next:name}
    stops.push([s,name,sid,seq]);clock.push(leg);shift=leg.arrive+8
   }
   if(!forward){
    for(const [s,...p]of b.stops.slice(1))stops.push([s+line36.stop,...p])
    for(const q of b.clock)clock.push({...q,from:q.from+line36.stop,to:q.to+line36.stop,depart:q.depart+shift,arrive:q.arrive+shift})
   }
   const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:forward?a.phase:b.phase+shift,stops,clock,pool:[],
    length:stops.at(-1)[0],duration:clock.at(-1).arrive+8,line36}
   for(const q of parts.splice(i,j-i+1,r))for(const t of q.pool)retired.add(t)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...a.pool[0],r,seq,id:102000+added.length,path:{name:no+'번'}}
    r.pool.push(t);added.push(t)
   }
  }
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
// The supplied contour surface predates this street. Filter heights along
// its centre only. The same Y vertices drive wheels, shaded terrain and walls.
function gradeLine36(Y,X,Z,n,ax,az){
 const mid=z=>553.19+(z+537.74)*60.56/375.30
 const j0=ceil(az.at(-532)),j1=floor(az.at(-146)),profile=[]
 for(let j=j0;j<=j1;j++){
  const t=ax.at(mid(Z[j])),i=floor(t),k=j*n+i
  profile.push(mix(Y[k],Y[k+1],t-i))
 }
 for(let j=j0;j<=j1;j++){
  const z=Z[j]
  let sum=0,total=0
  for(let q=-17;q<=17;q++){
   const w=.5+.5*cos(PI*q/18)
   sum+=w*profile[clamp(j-j0+q,0,profile.length-1)]
   total+=w
  }
  const h=sum/total,fade=smooth(clamp(min((z+532)/20,(-146-z)/28),0,1))
  for(let i=ceil(ax.at(mid(z)-36));i<=floor(ax.at(mid(z)+26));i++){
   const k=j*n+i,d=X[i]-mid(z)
   const west=16+20*smooth(clamp((z+210)/34,0,1))
   const u=clamp((d>0?26-d:west+d)/(d>0?14:west-12),0,1)
   Y[k]=mix(Y[k],h,fade*smooth(u))
  }
 }
}
