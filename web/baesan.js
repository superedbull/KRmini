// Keep the original GIS and all ID-based bookmark ranges intact.
const infillWest=western&&typeof BAESAN!=='undefined'&&BAESAN
if(infillWest){
 const g=infillWest,base=D.buildings.length
 if(base!==35610||D.roads[2901][1]!=='선화로4길')throw Error('배산 보완 자료 기준 불일치')
 for(const i of g.retired){
  const b=D.buildings[i]
  if(b[0]==='apartments'||b[5]>5||retiredParts.has(i))throw Error('배산 부지 재검토 '+i)
  retiredParts.add(i);oldFootprints.add(b)
 }
 const school=g.youngman,bld=D.buildings[school.id]
 if(bld[14]!=='장신리 1129'||bld[0]!=='school')throw Error('영만초 건물 기준 불일치')
 D.buildings[school.id]=[bld[0],school.name,...bld.slice(2,8),school.points,school.tri,81,57,school.angle,school.points.length/2,...bld.slice(14)]
 D.buildings.push(...g.buildings)
 for(const [j,k,names] of g.shops){
  const id=base+j,b=D.buildings[id]
  for(const name of names){
   ;(F.shops[id]??=[]).push([k,1,S.length]);D.links[S.length]=id
   S.push([name,'',b[14].split(' ')[0],'소매','상가','',b[14],'','',D.lon+b[2]/D.dx,D.lat-b[3]/D.dy,'',''])
  }
 }
 for(const [name,k,points] of g.routes)(name==='south'?SOUTH:western).routes[k][4]=points
 for(const [j,line] of Object.entries(g.roads)){
  const r=D.roads[j],w=widthReviews.get(r[2]);r[2]=line
  if(w)widthReviews.set(line,w)
 }
 for(const [j,w] of Object.entries(g.widths)){
  const r=D.roads[j];widthReviews.set(r[2],w)
  if(w>=12)r[3]=4
 }
 for(const line of g.drives){
  D.roads.push(['service','',line,0,0,0])
  widthReviews.set(line,5.2)
 }
}
function fitWestYards(){
 if(!infillWest)return
 const g=infillWest
 function cleared([x,z]){
  if(onRamp(x,z))return true
  if(x< -5050||x> -3820||z<570||z>2320)return false
  for(const a of g.yards){
   let inside=false
   for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
    if((a[i+1]>z)!==(a[j+1]>z)&&x<a[i]+(a[j]-a[i])*(z-a[i+1])/(a[j+1]-a[i+1]))inside=!inside
   }
   if(inside)return true
  }
  return false
 }
 for(let i=TREES.length-1;i>=0;i--)if(cleared(TREES[i]))TREES.splice(i,1)
 TREES.push(...g.trees)
 F.parking=F.parking.filter(p=>!cleared(p)&&!vehicleClips(p[0],p[1],p[2],false,false)).concat(g.parking)
 F.bays=F.bays.filter(p=>!cleared(p)&&!vehicleClips(p[0],p[1],p[2]+PI/2,false,false)).concat(g.bays)
}
// A spatial index avoids scanning the whole city for every passing vehicle.
// The footprint of a car is covered by discs, with a larger radius for buses.
const occupiedLots=new Map()
function indexLots(){
 for(let i=0;i<D.buildings.length;i++){
  if(retiredParts.has(i))continue
  const b=D.buildings[i],v=b[8],n=2*b[13]
  let x=Infinity,z=x,u=-x,w=-x
  for(let j=0;j<n;j+=2){x=min(x,v[j]);z=min(z,v[j+1]);u=max(u,v[j]);w=max(w,v[j+1])}
  const lot={x:x-2,z:z-2,u:u+2,w:w+2,v,n}
  for(let a=floor(lot.x/32);a<=floor(lot.u/32);a++)for(let c=floor(lot.z/32);c<=floor(lot.w/32);c++){
   const k=a*1024+c
   if(!occupiedLots.has(k))occupiedLots.set(k,[])
   occupiedLots.get(k).push(lot)
  }
 }
}
function hitsLot(x,z,r){
 const bucket=occupiedLots.get(floor(x/32)*1024+floor(z/32))
 if(!bucket)return false
 for(const b of bucket){
  if(x<b.x||x>b.u||z<b.z||z>b.w)continue
  let inside=false
  const a=b.v
  for(let i=0,j=b.n-2;i<b.n;j=i,i+=2){
   const u=a[i],w=a[i+1],dx=a[j]-u,dz=a[j+1]-w
   if((w>z)!==(a[j+1]>z)&&x<u+dx*(z-w)/dz)inside=!inside
   const t=clamp(((x-u)*dx+(z-w)*dz)/(dx*dx+dz*dz||1),0,1)
   if((u+dx*t-x)**2+(w+dz*t-z)**2<r*r)return true
  }
  if(inside)return true
 }
 return false
}
function vehicleClips(x,z,a,bus,walk){
 if(walk)return hitsLot(x,z,.3)
 const c=cos(a),s=sin(a),n=bus?3:1
 for(let j=-n;j<=n;j++)if(hitsLot(x+j*1.5*c,z+j*1.5*s,bus?1.49:1.21))return true
 return false
}
// Ground layers share the vector tile transform. Streets and crossings are
// composited last so a landscaped area cannot conceal road markings.
function baesanGround(g,near,line,density){
 if(!near({x:-5050,u:-3820,z:570,v:2320}))return
 const {yards,bays,buildings,fields}=infillWest
 for(const [i,a] of yards.entries())if(near(extents(a))){
  line(a,0,i===9?'#b5b8b1':i===8||i===10?'#c2c8ae':['#adbf99','#b7c69f','#b6c6a3'][i%3],true)
  line([...a,a[0],a[1]],2.15,'#d9ccb2')
 }
 for(const b of buildings){
  const [x,z]=b.slice(2,4)
  if(b[0]!=='apartments'||b[5]>35||!near({x:x-45,z:z-45,u:x+45,v:z+45}))continue
  g.save();g.translate(x,z);g.rotate(b[12])
  const r=b[10]*.49
  g.fillStyle='#ccc7b9';g.fillRect(-r-2,-10,r*2+4,21)
  g.fillStyle='#e2d6c0';g.fillRect(-r-1,9,2*r+2,2)
  for(let i of [-1,1])g.fillRect(i*r*.49-1,8.8,2,7)
  g.restore()
 }
 for(const [x,z,a] of bays)if(near({x,z,u:x,v:z})){
  g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#929896'
  g.fillRect(-1.55,-5.3,3.1,8.5);g.restore()
 }
 for(const [x,z,w,h,a] of fields)if(near({x:x-45,z:z-45,u:x+45,v:z+45})){
  g.save();g.translate(x,z);g.rotate(a)
  const r=w/2,s=h/2
  g.fillStyle='#dabc91';g.fillRect(-r-3,-s-3,w+6,h+6)
  g.strokeStyle='#f8ead0';g.lineWidth=clamp(.65/density,.14,.34)
  g.strokeRect(-r,-s,w,h);g.beginPath();g.moveTo(0,-s);g.lineTo(0,s);g.stroke()
  g.beginPath();g.arc(0,0,4.5,0,PI*2);g.stroke()
  for(const d of [-1,1]){
   g.strokeRect(d*r,-8,-d*6,16);g.strokeRect(d*r,-3,d*1.6,6)
  }
  g.restore()
 }
}
