// Adaptive relief. The sampling lattice is a rendering parameter, never an
// assertion about the native resolution of the input. Coordinates are metres.
// Dongcheon-ro bends around water. The strip between the street and
// the opposite path is visible in Skyview. Its section is an estimate.
const waterfront=western&&D.roads[1376]?.[1]==='동천로'?
 [-1397,3633,-1482,3641,-1574,3650,-1612,3655,-1643,3658,-1705,3669,
  -1732,3676,-1754,3687,-1772,3705,-1787,3732,-1800,3769,-1819,3826,-1847.5,3912.7]:null
// Local longitudinal profile fitted to the coarse road samples. Preserve the
// bend in plan. Keep the earth behind the wall independent of its front face.
function bankGrade(s){
 const t=s-425
 return 12.78-(t<0?.00036:.00018)*t*t
}
function dongRelative(x,z){
 const p=D.roads[1376][2]
 let best=Infinity,S=0,N=0,L=0
 for(let j=2;j<p.length;j+=2){
  const a=x-p[j-2],b=z-p[j-1],u=p[j]-p[j-2],v=p[j+1]-p[j-1]
  const len=hypot(u,v)
  if(!len)continue
  const q=clamp((a*u+b*v)/(len*len),0,1)
  const d2=(a-q*u)**2+(b-q*v)**2
  if(d2<best){best=d2;S=L+q*len;N=(u*b-v*a)/len}
  L+=len
 }
 return [S,N]
}
function makeRelief(source){
 const axis=breaks=>{
  const d=[...new Set(breaks)].sort((a,b)=>a-b),a=[],runs=[]
  for(let k=1;k<d.length;k++){
   const lo=d[k-1],hi=d[k],count=8*ceil((hi-lo)/40)
   runs.push({lo,hi,start:a.length,inv:count/(hi-lo)})
   for(let i=0;i<count;i++)a.push(lo+(hi-lo)*(i/count))
  }
  a.push(d.at(-1))
  return {p:new Float64Array(a),at(x){
   let r=runs[0]
   if(x>r.hi&&runs[1])r=runs[1]
   if(x>r.hi&&runs[2])r=runs[2]
   return clamp((x-r.lo)*r.inv+r.start,0,a.length-1)
  }}
 }
 const ax=axis([westEdge,-D.w,southRight,D.w]),az=axis([-D.h,westTop,D.h,southEdge])
 const X=ax.p,Z=az.p,n=X.length,m=Z.length,N=n*m
 const epsilon=.123 // Partial imports must leave remote cells unchanged.
 const Y=new Float32Array(N),split=new Uint8Array(N)
 let provided=0,roads=0,pads=0,bankSamples=0
 const base=(x,z)=>sourceAltitude(x,z,grid)
 const xx=new Int32Array(n),fx=new Float32Array(n)
 for(let i=0;i<n;i++){
  const u=clamp((X[i]-D.start[0])/D.step[0],0,D.n-1.001)
  xx[i]=floor(u);fx[i]=u-xx[i]
 }
 for(let j=0;j<m;j++){
  const v=clamp((Z[j]-D.start[1])/D.step[1],0,D.m-1.001),k=floor(v)*D.n,f=v-floor(v)
  for(let i=0;i<n;i++){
   const a=xx[i]+k,b=a+D.n
   Y[j*n+i]=.1*mix(mix(grid[a],grid[a+1],fx[i]),mix(grid[b],grid[b+1],fx[i]),f)
  }
 }
 // Local plinths are estimated only under the apartment perimeter, with
 // softened shoulders. Never move a footprint or impose a level on a whole lot.
 const bias=new Float32Array(N),weight=new Float32Array(N)
 function add(k,t,h){bias[k]+=t*(h-Y[k]);weight[k]+=t}
 function apply(){
  for(let k=0;k<N;k++)if(weight[k])Y[k]+=bias[k]/max(1,weight[k])
  bias.fill(0);weight.fill(0)
 }
 for(let [id,b] of D.buildings.entries()){
  if(b[0]!=='apartments'||retiredParts.has(id))continue
  const p=b[8],count=2*b[13],H=base(b[2],b[3])
  let l=Infinity,r=-l,t=l,u=-l
  for(let a=0;a<count;a+=2){l=min(l,p[a]);r=max(r,p[a]);t=min(t,p[a+1]);u=max(u,p[a+1])}
  const x0=ceil(ax.at(l-10)),x1=floor(ax.at(r+10)),z0=ceil(az.at(t-10)),z1=floor(az.at(u+10))
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   let x=X[i],z=Z[j],inside=false,d2=100
   for(let a=0,c=count-2;a<count;c=a,a+=2){
    let dx=p[a]-p[c],dz=p[a+1]-p[c+1],px=x-p[c],pz=z-p[c+1]
    if((p[a+1]>z)!==(p[c+1]>z)&&px<pz*dx/dz)inside=!inside
    let q=clamp((px*dx+pz*dz)/(dx*dx+dz*dz||1),0,1)
    d2=min(d2,(px-q*dx)**2+(pz-q*dz)**2)
   }
   const k=j*n+i,a=inside?1:smooth(1-sqrt(d2)/10)
   add(k,a,Y[k]+clamp(H-Y[k],-1.65,1.65))
  }
  pads++
 }
 apply()
 // Suppress the spurious ridge from canopy and built surfaces here.
 // Pin the two short bridge reaches to their decks, leaving the spans dry.
 const shore=(x,z,h)=>{
  if(!waterfront||x< -1902||x> -1360||z<3594||z>3940)return h
  let d2=Infinity
  for(let k=2;k<waterfront.length;k+=2){
   const u=waterfront[k-2],v=waterfront[k-1],a=waterfront[k]-u,b=waterfront[k+1]-v
   const t=clamp(((x-u)*a+(z-v)*b)/(a*a+b*b),0,1)
   d2=min(d2,(x-u-a*t)**2+(z-v-b*t)**2)
  }
  const d=sqrt(d2)
  if(d>=48)return h
  const bridge=max(clamp((13-abs(x+1612))/10,0,1),clamp((22-abs(z-3912.7-.438*(x+1847.5)))/15,0,1))
  const level=6.6+.26*clamp((3913-z)/275,0,1)
  const bank=level+max(bridge*1.6,2.4*smooth(clamp((d-8)/10,0,1)))
  const fade=smooth(clamp((d-9)/39,0,1))
  return mix(bank,h,fade)
 }
 for(let j=0;waterfront&&j<m;j++)if(Z[j]>=3594&&Z[j]<=3940){
  for(let i=ceil(ax.at(-1902));i<=ax.at(-1360);i++)Y[j*n+i]=shore(X[i],Z[j],Y[j*n+i])
 }
 // Regularize crossfall and sample longitudinal grades independently.
 // Competing road profiles blend at intersections, regardless of drawing order.
 function shape(p,w,id){
  if(p.length<4)return
  let used=false
  for(let a=2;a<p.length;a+=2){
   const x=p[a-2],z=p[a-1],dx=p[a]-x,dz=p[a+1]-z,L=hypot(dx,dz)
   if(L<.1)continue
   const tx=dx/L,tz=dz/L,b=w*.5+1.3,range=b+8
   const l=ceil(ax.at(min(x,p[a])-range)),r=floor(ax.at(max(x,p[a])+range))
   const t=ceil(az.at(min(z,p[a+1])-range)),u=floor(az.at(max(z,p[a+1])+range))
   for(let j=t;j<=u;j++)for(let i=l;i<=r;i++){
    let s=clamp((X[i]-x)*tx+(Z[j]-z)*tz,0,L),U=x+s*tx,V=z+s*tz
    const d2=(X[i]-U)**2+(Z[j]-V)**2
    if(d2>range*range)continue
    const k=j*n+i,d=sqrt(d2),a=smooth(clamp((range-d)/8,0,1))
    const h=base(U,V),o=min(16,L*.45)
    const y=.5*h+.25*(base(U-tx*o,V-tz*o)+base(U+tx*o,V+tz*o))
    let grade=shore(U,V,y)
    if(waterfront&&id===1376){
     const approach=(x,z)=>shore(x,z,base(x,z))
     grade=.5*grade+.25*(approach(U-21*tx,V-21*tz)+approach(U+21*tx,V+21*tz))
    }
    add(k,a,grade+clamp((Y[k]-shore(U,V,h))*.16,-.015*d,.015*d));used=true
   }
  }
  if(used)roads++
 }
 for(let [id,[k,name,p,lanes,one]] of D.roads.entries()){
  if(/^(stream|construction|proposed|path|steps|footway|pedestrian|cycleway|track)$/.test(k))continue
  shape(CLEAR.roads[id]||p,widthOf(k,name,p,lanes,one),id)
 }
 for(let site of typeof estateSites==="undefined"?[]:estateSites)for(let lane of site.lanes)shape(lane,5.8)
 apply()
 if(waterfront)for(let j=ceil(az.at(3628));j<=az.at(3825);j++){
  for(let i=ceil(ax.at(-1870));i<=ax.at(-1705);i++){
   const [s,d]=dongRelative(X[i],Z[j])
   const w=smooth(clamp(min((s-338)/38,(539-s)/52,(d+12)/6,(13-d)/4),0,1))
   if(w)Y[j*n+i]=mix(Y[j*n+i],bankGrade(s)+(d>=0?.012:.024)*d,w)
  }
 }
 // Low alluvial bed. A narrow shoulder prevents the canopy in GLO-30
 // turning the wetland into a hill. Do not flatten the adjacent monastery.
 if(typeof riverArea!=='undefined'&&riverArea){
  for(let j=ceil(az.at(3525));j<=az.at(3998);j++)for(let i=ceil(ax.at(-1415));i<=ax.at(-552);i++){
   const x=X[i],z=Z[j],p=j*n+i
   const dv=abs(z-3633+(x+1399)*.106)
   const bank=clamp((20-dv)/12,0,1)
   const pond=clamp(min((x+1084)/41,(-717-x)/30,(z-3590)/54,(3956-z)/47),0,1)
   if(bank||pond)Y[p]=mix(Y[p],bank>pond?6.88+.00041*(x+1399):6.77,smooth(max(pond,bank)))
  }
 }
 // A supplied DTM takes precedence over model assumptions, also on roads.
 // The exporter stores only valid sites in metres, quantized to centimetres.
 if(source){
  if(source.schema!==1||source.n!==n||source.m!==m||source.dx!==D.dx||source.dy!==D.dy||
     source.lon!==D.lon||source.lat!==D.lat||source.axes.join()!==[X[0],X[n-1],-D.w,southRight,Z[0],Z[m-1],westTop,D.h].join()||
     !(source.res>0&&source.res<=5.05)||source.approved!==true)throw Error('표고 자료와 지도 범위가 다릅니다.')
  const bytes=atob(source.cm),coverage=atob(source.blend)
  if(bytes.length!==N*2||coverage.length!==N)throw Error('표고 격자 길이 오류')
  for(let k=0;k<N;k++){
   const cm=((bytes.charCodeAt(2*k)|bytes.charCodeAt(2*k+1)<<8)<<16)>>16
   if(cm===-32768)continue
   const f=coverage.charCodeAt(k)/255
   Y[k]=mix(Y[k],cm*.01,f);provided++
   if(waterfront&&Z[floor(k/n)]>3640&&Z[floor(k/n)]<3780&&X[k%n]>-1850&&X[k%n]<-1750){
    const [s,d]=dongRelative(X[k%n],Z[floor(k/n)])
    if(s>=373&&s<=489&&abs(d)<14)bankSamples++
   }
  }
  if(!provided||provided!==source.valid)throw Error('표고 자료의 유효 범위가 다릅니다.')
 }
 const cols=(n-1)/8,rows=(m-1)/8
 const mins=new Float32Array(cols*rows),maxs=new Float32Array(cols*rows)
 let low=Infinity,high=-Infinity
 // Conforming bintree. Both sides of an edge share one split decision, and
 // child splits propagate to parents. No duplicated skirts or T-junctions.
 for(let s=1;s<=4;s*=2){
  const v=s*n,h=s>>1,k=h*n
  for(let j=0;j<m;j+=s){
   for(let i=j%(2*s)?0:s;i<n;i+=2*s){
    const p=j*n+i,d=i%(2*s)?s:v
    if(abs(Y[p]-(Y[p-d]+Y[p+d])*.5)>epsilon ||
       h&&(j&&i&&split[p-k-h]||j&&i<n-1&&split[p-k+h]||
           j<m-1&&i&&split[p+k-h]||j<m-1&&i<n-1&&split[p+k+h]))split[p]=1
   }
  }
  for(let j=s;j<m;j+=2*s)for(let i=s;i<n;i+=2*s){
   const p=j*n+i
   const diagonal=(s<4&&((i^j)&(2*s)))?v-s:v+s
   if(split[p-s]||split[p+s]||split[p-v]||split[p+v]||
      abs(Y[p]-(Y[p-diagonal]+Y[p+diagonal])*.5)>epsilon)split[p]=1
  }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const tile=i+cols*j
  let L=Infinity,H=-Infinity
  for(let v=0;v<=8;v++)for(let u=0;u<=8;u++){
   const h=Y[(j*8+v)*n+i*8+u];L=min(L,h);H=max(H,h)
  }
  mins[tile]=L;maxs[tile]=H;low=min(low,L);high=max(high,H)
 }
 function range(x1,z1,x2,z2){
  const l=min(cols-1,floor(ax.at(x1)/8)),t=min(rows-1,floor(az.at(z1)/8))
  const r=min(cols-1,floor(ax.at(x2)/8)),b=min(rows-1,floor(az.at(z2)/8))
  let L=Infinity,H=-Infinity
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
   const k=j*cols+i;L=min(L,mins[k]);H=max(H,maxs[k])
  }
  return [L,H]
 }
 // Locate a point on exactly the same triangle that the renderer emitted.
 function height(x,z){
  const i=ax.at(x),j=az.at(z),l=min(floor(i/8)*8,n-9),t=min(floor(j/8)*8,m-9)
  let a=t*n+l,b=a+8*n+8,c,u=(i-l)/8,v=(j-t)/8
  if(u>v){c=a+8;u=1-u}else{c=a+8*n;v=1-v;const q=u;u=v;v=q}
  for(let depth=0;depth<6;depth++){
   const p=(a+b)>>1
   if(!split[p])break
   const w=1-u-v
   if(u<v)a=b
   b=c;c=p;u=abs(u-v);v=w
  }
  return Y[c]+u*(Y[a]-Y[c])+v*(Y[b]-Y[c])
 }
 let triangles=0
 function draw(){
  triangles=0
  const pt=k=>[X[k%n],Y[k],Z[floor(k/n)]]
  function emit(a,b,c,depth,cut){
   const p=(a+b)>>1
   if(depth&&split[p]){emit(a,c,p,depth-1,cut);emit(b,c,p,depth-1,cut);return}
   const A=pt(a),B=pt(b),C=pt(c)
   if(cut)cutTriangle([A,B,C],cut,whiteMap,.91)
   else tri(A,B,C,whiteMap,.91)
   triangles++
  }
  const cuts=typeof infillWest!=="undefined"&&infillWest?rampCuts:[]
  for(let j=0;j<m-1;j+=8)for(let i=0;i<n-1;i+=8){
   if(!inIksan((X[i]+X[i+8])/2,(Z[j]+Z[j+8])/2))continue
   const cut=cuts.find(q=>X[i]<q.u&&X[i+8]>q.x&&Z[j]<q.v&&Z[j+8]>q.z)
   const a=j*n+i,b=a+8+8*n
   emit(a,b,a+8,6,cut);emit(a,b,a+n*8,6,cut)
  }
 }
 return {height,draw,range,X,Z,n,m,low,high,pads,roads,provided,bankSamples,get triangles(){return triangles}}
}
const relief=makeRelief(typeof DTM5==='undefined'?null:DTM5)
function altitude(x,z,arr){return arr?sourceAltitude(x,z,arr):relief.height(x,z)}
const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])
