// Follow the right-hand lane to the logged ordinal of the next part.
// Road IDs are painted-road indices, not the generated traffic paths.
function pathLine34(a,b,kind,start){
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
 if(kind==='stadium'){
  // The 40-2 and 70 share stops 0837, 0493, 0600 and 0839 and turn
  // around the eastern side of the stadium. Keep the R450 centreline.
  const a450=paintedRoads52.find(r=>r.id===450).a
  const p=i=>a450.slice(2*i,2*i+2)
  const turns=[[19,4],[20,4],[21,5],[22,4],[23,5],[25,8],[26,7],[27,8],
   [28,11],[29,12],[30,10],[31,12],[32,13],[33,12],[34,11]]
  let last=lane(p(17),p(18),1.38,450)
  for(const [j,t] of turns){
   const next=lane(p(j===25?23:j-1),p(j),j===21||j===22?1.89:j===23?1.25:j===25?1.27:j===26?1.57:j===32||j===33?1.88:1.41,450)
   corner(last,next,t)
   last=next
  }
  const west=lane(p(34),[2358.48,-419.13],1.62,12)
  corner(last,west,9.75)
  add([2356.6,-421.55],12)
  add([2341,-407.25],12)
  add(linePoint25(b,0),12)
 }else if(kind==='gold'){
  const p=[-989.32,2504.63],q=[-949.56,2624.41],v=[-913.57,2743.94],w=[-669.3,2672.61]
  const main=lane([-1013.75,2517.79],p,4.13,2239)
  const side=lane(p,q,1.3,1979),south=lane(q,v,1.3,1979)
  const east=lane(v,[-845,2723.91],1.3,1978),next=lane([-845,2723.92],w,1.3,3316)
  const avenue=lane(w,[-618.68,2834.88],3.35,3300)
  corner(main,side,9)
  corner(side,south,6)
  corner(south,east,10)
  // One centimetre at the edge of the two original road tiles.
  add([next.x,next.z],1978)
  corner(next,avenue,10)
  for(const t of [19,31,45,58]){
   const offset=1.6*smooth((t-10)/48)
   add([avenue.x+t*avenue.c-offset*avenue.s,avenue.z+t*avenue.s+offset*avenue.c],3300)
  }
  add(linePoint25(b,0),3300)
 }else{
  const p=[1153.39,468.5],q=[1161.37,516.85],v=[1167.5,526.77],w=[1217.38,577.02]
  const a1=lane([1139.06,368.19],p,1.3,206),a2=lane(p,q,1.3,206)
  const a3=lane(q,v,1.3,206),a4=lane(v,w,1.3,206)
  const end=lane(w,[1148.94,650.81],6.18,220)
  corner(a1,a2,6)
  corner(a2,a3,5.5)
  corner(a3,a4,5.5)
  corner(a4,end,11)
  for(const t of [16,24,32,40,48]){
   const offset=2.07*smooth((t-11)/37)
   add([end.x+t*end.c-offset*end.s,end.z+t*end.s+offset*end.c],220)
  }
  add(linePoint25(b,0),220)
 }
 return {a,b,kind,start,stop:start+d.at(-1),xy,d,ids}
}
function connectLine34(){
 const retired=new Set(),added=[]
 for(const [kind,numbers]of [['stadium',['70']],['gold',['69','69-1','69-2','69-3','70']],['busong',['100','101']]]){
  const [from,to]=sections32[kind]
  for(const no of numbers){
   const parts=byNumber25.get(no),i=parts.findIndex(q=>q.stops.at(-1)[2]===from)
   const a=parts[i],b=parts[i+1],last=a.stops.at(-1),first=b.stops[0]
   if(a.id!==b.id||first[2]!==to||first[3]!==last[3]+1||first[0]!==0)
    throw Error('Check Iksan service '+no+' '+kind)
   const link=pathLine34(a,b,kind,last[0]),{start,stop}=link
   const leg={from:start,to:stop,depart:a.duration,arrive:a.duration+(stop-start)/9.25+5,next:first[1]}
   const shift=leg.arrive+8
   const stops=[...a.stops,...b.stops.map(([s,...q])=>[s+stop,...q])]
   const clock=[...a.clock,leg,...b.clock.map(q=>({...q,from:q.from+stop,to:q.to+stop,depart:q.depart+shift,arrive:q.arrive+shift}))]
   const r={no,id:a.id,from:a.from,to:a.to,total:a.total,phase:a.phase,stops,clock,pool:[],
    length:stop+b.length,duration:shift+b.duration,line34:link}
   for(const t of [...a.pool,...b.pool])retired.add(t)
   for(let seq=0;seq<Math.ceil(r.duration/gap25);seq++){
    const t={...a.pool[0],r,seq,id:99000+added.length,path:{name:no+'번'}}
    r.pool.push(t);added.push(t)
   }
   parts.splice(i,2,r)
  }
 }
 const keep=liveFleet25.filter(t=>!retired.has(t))
 liveFleet25.splice(0,liveFleet25.length,...keep,...added)
}
// Keep raw centre lines and local width elsewhere. The orthophoto and
// A001 edges show that the two-lane junction mouths are much wider than
// the map's default 5.68 m. Only taper the pavement at those approaches.
function mouthLine34(r){
 if(r.id===450&&r.w===5.45&&!r.profile){
  const a=r.a,profile=[]
  // The stop is on the narrow part. Taper only after the stop pole.
  for(let i=0;i<a.length;i+=2){
   const w=i<36?r.w:i===68?10.6:i===38?5.8:i===40?7.1:i<=44?7.8:i===46?6.25:i>=54&&i<=60?7.65:i===64?6.32:i===62||i===66?6.94:6.2
   if(i===36)profile.push(1692.01,-1225.06,r.w)
   if(i===40)profile.push(mix(a[38],a[40],.52),mix(a[39],a[41],.52),5.82)
   if(i===46)profile.push(mix(a[44],a[46],.60)+.19,mix(a[45],a[47],.60)-.374,6.25)
   if(i===48)profile.push(mix(a[46],a[48],.20)+.15,mix(a[47],a[49],.20)-.392,6.25)
   if(i===68)profile.push(mix(a[66],a[68],.74),mix(a[67],a[69],.74),6.1,
    mix(a[66],a[68],.81),mix(a[67],a[69],.81),10.6)
   if(i===44)profile.push(a[i]+.15,a[i+1]-.3,w)
   else if(i===46)profile.push(a[i]+.17,a[i+1]-.383,w)
   else if(i===64)profile.push(a[i]-.46,a[i+1]+.165,w)
   else profile.push(a[i],a[i+1],w)
  }
  return {...r,profile}
 }
 if(r.k!=='residential'||r.w!==5.68||r.profile)return r
 const shape={
  1979:[[11.25,[.09,11.25],[.22,5.68]],[5.68,[.68,5.68],[.84,8.2]],[8.2,[.21,8.2],[.47,5.68]]],
  1978:[[5.68,[.53,5.68],[.77,8.2]],[8.2,[.16,8.2],[.32,5.68]]],
  3316:[[10.4,[.078,10.4],[.12,5.68]]],
  206:[null,null,null,[5.68,[.65,5.68],[.8,6.28],[.85,6.28],[.95,6.6]],[6.6],[6.6,[.36,6.6],[.69,10.6]],[10.6]]
 }[r.id]
 if(!shape)return r
 const a=r.a,profile=[]
 for(let j=0;j<a.length;j+=2){
  const [w,...changes]=shape[j/2]||[r.w]
  profile.push(a[j],a[j+1],w)
  for(const [t,width] of changes){
   // On the bend of R206 the eastern edge stays fixed until Z=509.
   const west=r.id===206&&j===6&&t<=.85?(width-r.w)/2:0
   profile.push(mix(a[j],a[j+2],t)-west,mix(a[j+1],a[j+3],t),width)
  }
 }
 return {...r,profile}
}
