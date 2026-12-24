// Evaluate the deployed calculation with the same DOM stand-ins as the
// existing render checks, without invoking the UI or reading personal assets.
const fs=require('node:fs')
const base=fs.readFileSync(__dirname+'/check-render.cjs','utf8')
const tests=String.raw`
{
 const {X,Z,pads,roads,provided}=relief
 const maxSpacing=p=>p.reduce((d,x,i)=>i?max(d,x-p[i-1]):0,0)
 assert(maxSpacing(X)<=5.00001&&maxSpacing(Z)<=5.00001)
 assert.equal(pads,D.buildings.filter((b,i)=>b[0]==='apartments'&&!retiredParts.has(i)).length)
 assert(roads>0)
 let worst=0,samples=0,area=0,prev=0
 const oldTri=tri
 tri=(a,b,c)=>{
  area+=abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))*.5
  for(const [s,t] of [[.2,.3],[.5,.5],[0,.5],[.5,0]]){
   const point=j=>a[j]*(1-s-t)+b[j]*s+c[j]*t
   const x=point(0),z=point(2)
   const h=altitude(x,z)
   worst=max(worst,abs(h-point(1)))
   prev=max(prev,abs(sourceAltitude(x,z,grid)-h))
   samples++
  }
 }
 try{relief.draw()}finally{tri=oldTri}
 assert(worst<.00001,'terrain and sampler diverged')
 const polygon=ring=>abs(ring.reduce((S,p,i)=>{
  const q=ring[(i+1)%ring.length];return S+p[0]*q[1]-q[0]*p[1]
 },0))/2
 let expected=polygon(perimeter)
 if(infillWest)for(let [k,s] of [0,westMouth].entries()){
  let a=crossAt(s),b=crossAt(k?passageEnd:eastMouth),w=k?8.24:9.78
  expected-=polygon([a.p(-w),b.p(-w),b.p(w),a.p(w)].map(p=>[p[0],p[2]]))
 }
 assert(abs(area-expected)<.01,'bounds, seams or underpass cuts changed')
 const metrics={areaKm2:area/1e6,faces:relief.triangles,samples,worst,pads,roads,provided,maxChangeFromBaseline:prev}
 if(process.argv.includes('--grades')){
  // Model diagnostics. Neither of the two fields is a surveyed reference.
  const before=[],after=[],pads0=[],pads1=[]
  for(const r of fineRoads)if(!r.trail&&r.w>=5)for(let i=2;i<r.a.length;i+=2){
   const [X,Z,x,z]=r.a.slice(i-2,i+2),d=hypot(x-X,z-Z)
   if(d<10)continue
   const u=(x-X)/d,v=(z-Z)/d,p=min(4,r.w*.45)
   for(let s=5;s<=d-5;s+=10){
    const a=X+u*s,b=Z+v*s
    if(!inIksan(a,b))continue
    const slope=f=>100*abs(f(a-p*v,b+p*u)-f(a+p*v,b-p*u))/(2*p)
    before.push(slope(sourceAltitude));after.push(slope(altitude))
   }
  }
  for(const [i,b] of D.buildings.entries())if(b[0]==='apartments'&&!retiredParts.has(i)){
   const span=f=>{
    const y=b[8].filter((_,k)=>k%2===0).map((x,k)=>f(x,b[8][k*2+1]))
    return max(...y)-min(...y)
   }
   pads0.push(span(sourceAltitude));pads1.push(span(altitude))
  }
  for(const [name,data] of Object.entries({crossfallBefore:before,crossfallAfter:after,padBefore:pads0,padAfter:pads1})){
   assert(data.length&&data.every(Number.isFinite))
   data.sort((a,b)=>a-b)
   metrics[name]={count:data.length,median:data[floor(data.length*.5)],p95:data[floor(data.length*.95)],max:data.at(-1)}
  }
 }
 if(dongcheon){
  const [x,y,z]=dongcheon(441,4.8)
  buildTerraces()
  const rise=walkHeight(x,z)-y
  assert(rise>1&&rise<3)
  for(let s=380;s<=482;s+=.5){
   const [x,y,z]=dongcheon(s,0)
   assert.equal(walkHeight(x,z),y)
  }
  metrics.rise=rise
 }
 console.log(JSON.stringify(metrics))
 if(process.argv.includes('--synthetic')){
  const size=X.length*Z.length
  const fake={schema:1,n:X.length,m:Z.length,dx:D.dx,dy:D.dy,lon:D.lon,lat:D.lat,approved:true,
   axes:[X[0],X.at(-1),-D.w,southRight,Z[0],Z.at(-1),westTop,D.h],valid:size,res:5}
  const sample=Buffer.alloc(size*2)
  for(let k=0;k<size;k++)sample.writeInt16LE(1550,k*2)
  fake.cm=sample.toString('base64');fake.blend=Buffer.alloc(size,255).toString('base64')
  const flat=makeRelief(fake)
  assert.equal(flat.height(37.3,400.6),15.5)
  assert.equal(flat.provided,size)
  assert.throws(()=>makeRelief({...fake,res:30}))
  console.log('Synthetic integration passed. No raster was written.')
 }
}`
process.chdir(__dirname)
eval(base.slice(0,base.indexOf('const check=String.raw'))+'const check='+JSON.stringify(tests)+';'+base.slice(base.lastIndexOf('try{eval(')))
