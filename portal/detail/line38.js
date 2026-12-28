// Keep the pole for stop 0223 and the original survey vertices. Widen
// the two residential segments within the measured A001 road boundaries.
function paveLine38(r){
 if(r.id===123||r.id===609){
  const profile=[]
  for(let i=0;i<r.a.length;i+=2){
   const w=r.id===123?(i===4?7.8:i===6?8.4:r.w):i===0?8.4:7.2
   if(i===4&&r.id===123)profile.push(-706.03,-292.67,5.84)
   profile.push(r.a[i],r.a[i+1],w)
   if(i===6&&r.id===123)profile.push(-680.38,-116.20,r.w)
  }
  return {...r,profile,curb91:true}
 }
 return r
}
function pathLine38(q,shared,trim){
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
 const A=[-714.38,-349.98],C=[-682.94,-134.23],D=[-449.01,-170.24]
 const F=[-596.81,-147.10],G=[-556.57,-153.11],H=[-508.32,-160.57]
 const E=[-420.69,-6.09],J=[-415.47,28.46],K=[-398.2,151]
 const down=lane(A,C,1.54,123),west=lane(C,F,1.6,609),mid=lane(G,H,1.6,609),east=lane(H,D,1.6,609)
 const entry=lane(D,E,5.3,1319),outer=lane(D,E,11.32,1319),cross=lane(E,J,11.32,0),south=lane(J,K,11.55,0)
 const first=linePoint25(shared,0)
 add(first,123)
 curve(down,down,down.p(58,-.24),down.p(81),8)
 corner(down,west,12.6)
 add(west.p(west.h),609)
 curve(west,mid,mid.p(-7),mid.p(7),4.5)
 curve(mid,east,mid.p(mid.h-8),east.p(8),5.2)
 corner(east,entry,10.5)
 curve(entry,outer,entry.p(19),outer.p(114),32)
 curve(outer,cross,outer.p(outer.h-12),cross.p(11),7)
 curve(cross,south,cross.p(cross.h-10),south.p(24),11)
 add(linePoint25(q,trim),0)
 return {a:null,b:q,trim,start:0,stop:d.at(-1),xy,d,ids}
}
function connectLine38(){
 const [from,to]=sections32.buyongsouth
 const shared=byNumber25.get('2-3').find(q=>q.stops[0][2]===from&&q.stops[1][2]===to)
 for(const [no,seq]of [['1',20],['2-3',1]]){
  const parts=byNumber25.get(no),n=seq===1?1:0
  const index=parts.findIndex(r=>r.stops[n]?.[2]===to&&r.stops[n][3]===seq+1)
  const q=parts[index],raw=registry25.find(e=>e.id===q.id).stops
  if(!shared||raw[seq-1][0]!==from||raw[seq][0]!==to||n&&q!==shared)throw Error('Check Buyeong '+no)
  const trim=q.stops[n][0],line38=pathLine38(q,shared,trim),{stop}=line38
  const arrive=stop/9.25+5,shift=arrive+8-q.clock[n].depart,delta=stop-trim
  const stops=[[0,raw[seq-1][1],from,seq],...q.stops.slice(n).map(([s,...p])=>[s+delta,...p])]
  const leg={from:0,to:stop,depart:0,arrive,next:raw[seq][1]}
  const clock=[leg,...q.clock.slice(n).map(p=>({...p,from:p.from+delta,to:p.to+delta,depart:p.depart+shift,arrive:p.arrive+shift}))]
  const {no:route,id,total}=q
  const r={no:route,id,total,pool:[],from:q.from,to:q.to,phase:q.phase+shift,length:stops.at(-1)[0],
   duration:clock.at(-1).arrive+8,stops,clock,line38}
  if(q.pool.length!==Math.ceil(r.duration/gap25))throw Error('Check fleet size '+no)
  parts[index]=r
  for(const old of q.pool){
   const i=liveFleet25.indexOf(old),t={...old,path:{...old.path},r}
   if(i<0)throw Error('Check live bus '+no)
   liveFleet25[i]=t;r.pool.push(t)
  }
 }
}
// Suppress short DEM ripples across the two side streets, preserving the
// longer gradients and blending back into the unchanged surrounding blocks.
function gradeLine38(Y,X,Z,n,ax,az){
 const i0=floor(ax.at(-760)),j0=floor(az.at(-344)),i1=ceil(ax.at(-412)),j1=ceil(az.at(-91)),heights=[]
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const x=X[i],z=Z[j]
  const d=min(hypot(x+682.94-(z+134.23)*.1457,max(-313-z,0,z+134.23)),hypot(z+134.23+(x+682.94)*.154,max(-682.94-x,0,x+469)))
  if(d>31)continue
  let sum=0,wt=0
  for(let k=floor(az.at(z-39));Z[k]<z+39;k++){
   const wz=1+cos(PI*clamp((Z[k]-z)/39,-1,1))
   for(let l=floor(ax.at(x-39));X[l]<x+39;l++){
    const w=wz*(1+cos(PI*clamp((X[l]-x)/39,-1,1)))
    sum+=w*Y[k*n+l];wt+=w
   }
  }
  const key=j*n+i
  heights.push([key,mix(Y[key],sum/wt,smooth(clamp((31-d)/20,0,1)))])
 }
 for(const [key,h]of heights)Y[key]=h
}
