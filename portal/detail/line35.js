// Follow the right-hand lane to the logged ordinal of the next part.
// Road IDs are painted-road indices, not the generated traffic paths.
function pathLine35(a,b,kind,start){
 const xy=[],d=[],ids=[]
 function add(p,id){
  const w=xy.at(-1),s=w?hypot(p[0]-w[0],p[1]-w[1]):0
  if(w&&s<.001)return
  if(w)ids.push(id)
  xy.push(p);d.push((d.at(-1)||0)+s)
 }
 // Intersect the two offset lanes, then round each turn within the junction.
 function lane(A,B,w,id){
  const h=hypot(B[0]-A[0],B[1]-A[1]),c=(B[0]-A[0])/h,s=(B[1]-A[1])/h
  return {id,c,s,x:A[0]-s*w,z:A[1]+c*w}
 }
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
 add(linePoint25(a,start),0)

 function section(m,u,w=0){add([m.x+u*m.c-w*m.s,m.z+u*m.s+w*m.c],m.id)}
 if(kind==='eoyang'){
  // R0 northbound, across Busong 1-ro into the dedicated left pocket.
  const P=[-283.77,699.86],Q=[-313.49,581.32],R=[-343.96,442.35]
  const S=[-353.87,395.94],T=[-357.65,379.1]
  const north=lane([-226.08,925.23],P,10.95,0)
  const straight=lane(P,Q,10.95,0)
  const approach=lane(Q,R,10.95,0)
  const pocket=lane(S,T,1.47,0)
  const west=lane(T,[-403.47,379.93],1.65,1130)
  corner(north,straight,8)
  for(let t=15;t<=87;t+=6)section(straight,t,-4.42*smooth((t-15)/72))
  section(straight,112,-4.42)
  for(let t=0;t<=108;t+=6)section(approach,t,-4.42-5.06*smooth(clamp((t-18)/90,0,1)))
  section(approach,136,-9.48)
  section(pocket,-13)
  corner(pocket,west,18.2)
  for(let t=32;t<=185;t+=6)section(west,t,6.14*smooth(clamp((t-45)/136,0,1)))
  add(linePoint25(b,0),1130)
 }else{
  // Keep the two bends recorded at R18 and R10, using the same street
  // between them as 41-6, 41-8 and 41-9. The older R18 axis is west
  // of its mapped corridor towards the southern junction.
  const p=[-2222.21,-97.31],q=[-2208.76,-92.92],u=[-2134.97,-67.52]
  const v=[-2193.97,105.52],w=[-2126.85,127.84]
  const main=lane([-2388.34,-160.33],p,3.3,461)
  const approach=lane(q,u,3.3,461)
  const side=lane([-2134.97,-67.52],[-2190.95,106.51],.92,18)
  const east=lane(v,w,-.78,442)
  const south=lane(w,[-2165.82,241.57],3.15,10)
  corner(main,approach,7)
  corner(approach,side,7.5)
  corner(side,east,8.1)
  section(east,24)
  const turn=lane(v,w,-.42,442)
  section(turn,40)
  corner(turn,south,9)
  for(let t=14;t<=68;t+=6)section(south,t,1.8*smooth((t-14)/54))
  add(linePoint25(b,0),10)
 }
 return {a,b,kind,start,stop:start+d.at(-1),xy,d,ids}
}
function connectLine35(){
 const retired=new Set(),added=[]
 for(const [kind,numbers]of [['eoyang',['108']],['sindong',['41-7']]]){
  const [from,to]=sections32[kind]
  for(const no of numbers){
   const parts=byNumber25.get(no),i=parts.findIndex(q=>q.stops.at(-1)[2]===from)
   const a=parts[i],b=parts[i+1],last=a.stops.at(-1),first=b.stops[0]
   if(a.id!==b.id||first[2]!==to||first[3]!==last[3]+1||first[0]!==0)
    throw Error('Check Iksan service '+no+' '+kind)
   const link=pathLine35(a,b,kind,last[0]),{start,stop}=link
   const leg={from:start,to:stop,depart:a.duration,arrive:a.duration+(stop-start)/9.25+5,next:first[1]}
   const shift=leg.arrive+8
   const stops=[...a.stops,...b.stops.map(([s,...q])=>[s+stop,...q])]
   const clock=[...a.clock,leg,...b.clock.map(q=>({...q,from:q.from+stop,to:q.to+stop,depart:q.depart+shift,arrive:q.arrive+shift}))]
   const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
    length:stop+b.length,duration:shift+b.duration,line35:link,gunik32:a.gunik32}
   for(const t of [...a.pool,...b.pool])retired.add(t)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...a.pool[0],r,seq,id:101000+added.length,path:{name:no+'번'}}
    r.pool.push(t);added.push(t)
   }
   parts.splice(i,2,r)
  }
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}

// Retain existing surfaces. Extend only the east edge of R18 towards
// the A001 road boundary. The R18 through-line remains on that pavement.
function mouthLine35(r){
 if(r.id===442&&!r.profile){
  const a=r.a,profile=[]
  for(let i=0;i<a.length;i+=2){
   if(a[i]===-2193.97)profile.push(-2207.2,101.20,r.w,-2193.74,104.82,8.02,-2183.01,108.38,8.02,-2171.17,113.10,r.w)
   else profile.push(a[i],a[i+1],r.w)
  }
  return {...r,profile}
 }
 if(r.id!==18||r.profile)return r
 const a=r.a
 const profile=[a[0],a[1],11.8,-2138.21,-58.1,11.7,-2141.72,-47.3,4.36,-2146.65,-32.5,4.83,
  -2175.41,52.95,6.39,-2189.06,94.95,6.65,-2191.39,106.30,8.7,-2199.75,122.51,r.w]
 for(let i=6;i<a.length;i+=2)profile.push(a[i],a[i+1],r.w)
 return {...r,profile}
}
