// Local correction at Seonhwa-ro 6-gil. Preserve every raw registry record.
const lane29Enabled=!['lane28','lane29'].some(k=>new URLSearchParams(location.search).get(k)==='0')
const sourceLots29=new Map()
// Only the part inside the 13.2 m A002 corridor is clipped. Each clipped
// part is outside all surveyed B001 walls. See tests/lane29_survey.py.
if(lane29Enabled&&new URLSearchParams(location.search).get('footprints')!=='1'){
 for(const [i,hash,x,z,a]of [
  [31578,2754000206,-4674.275546,1697.193815,[-4673.232967561611,1704.1352659741397,-4678.873634091192,1695.7633552328848,-4675.80462828882,1688.8409554723041,-4675.7778905466885,1688.7806325532647,-4669.115711295581,1701.362431246779]],
  [31584,3340369256,-4659.471981,1661.145745,[-4652.754762354169,1662.5313157066664,-4666.8000238993245,1667.2368347662357,-4663.011972492706,1657.9793737243358,-4655.269281908505,1655.2630840227805]],
  [31587,543721853,-4682.452947,1667.242552,[-4684.587341204639,1665.673307980582,-4679.78096836499,1664.1053159244045,-4682.990530482654,1671.9490310893077]]
 ]){
  const b=D.buildings[i]
  if(!b||F.shops[i]?.length)throw Error('Check Seonhwa-ro 6-gil B'+i)
  sourceLots29.set(i,[b,hash])
  const p=b.slice(),tri=[]
  for(let j=1;j<a.length/2-1;j++)tri.push(0,j+1,j)
  p[2]=x;p[3]=z;p[8]=a;p[9]=tri;p[13]=a.length/2
  const xx=a.filter((v,j)=>!(j%2)),zz=a.filter((v,j)=>j%2)
  p[10]=Math.max(...xx)-Math.min(...xx);p[11]=Math.max(...zz)-Math.min(...zz)
  D.buildings[i]=p
 }
}
function approachZ29(x){
 const a=[-4581.759,1657.20948,-4587.555,1655.26299,-4593.834,1653.38412,-4602.528,1651.06089,-4610.256,1649.19651,-4619.433,1647.20172,-4632.474,1644.64665,-4648.89,1641.68]
 for(let i=2;i<a.length;i+=2)if(x>=a[i])return mix(a[i-1],a[i+1],clamp((x-a[i-2])/(a[i]-a[i-2]),0,1))
 return 1641.68
}
function shiftLane29(id,x,z){
 if(id===2721){
  if(z<=1561||z>=1729.99)return 0
  if(z<=1640)return -14.6-smooth((z-1561)/79)*.2-laneShift28(2721,z)
  if(z<=1662)return -14.8
  if(z<=1681)return -14.8+3*smooth((z-1662)/19)
  return -11.8*smooth(clamp((1721-z)/31,0,1))
 }
 if(id===2747)return -14.8*smooth(clamp((-x-4582)/66.89,0,1))
 if(id===2982)return -14.8*smooth(clamp((x+4720)/71.11,0,1))
 return 0
}
function paveLane29(r){
 if(!lane29Enabled)return r
 const id=r.id
 if(id===2747){
  const a=r.a.slice()
  a.push(a.at(-2)-14.8,a.at(-1))
  return {...r,...extents(a)}
 }
 if(id===3180){
  const a=r.a.slice()
  a.unshift(a[0]+shiftLane29(2721,a[0],a[1]),a[1])
  return {...r,...extents(a)}
 }
 if(id!==2721&&id!==2982)return r
 const a=[],q=r.a
 for(let j=0;j<q.length;j+=2){
  const n=j&&id===2982?ceil(hypot(q[j]-q[j-2],q[j+1]-q[j-1])/2):1
  for(let i=1;i<=n;i++){
   const x=i===n?q[j]:mix(q[j-2],q[j],i/n),z=i===n?q[j+1]:mix(q[j-1],q[j+1],i/n)
   a.push(x+shiftLane29(id,x,z),z)
  }
 }
 return {...r,...extents(a)}
}
function linePoint25(r,s){
 if(r.link28)return beforeLane29(r,s)
 const p=beforeLane29(r,s),id=p[2]
 if(!lane29Enabled||id!==2721&&id!==2747&&id!==2982)return p
 let i=0,j=r.d.length-1
 while(i+1<j){const m=(i+j)>>1;if(r.d[m]>s)j=m;else i=m}
 const k=clamp((s-r.d[i])/max(.001,r.d[j]-r.d[i]),0,1)
 const x=mix(r.a[2*i],r.a[2*j],k),z=mix(r.a[2*i+1],r.a[2*j+1],k)
 if(id===2721){
  const blend=smooth(clamp(min((z-1573)/48,(z-1641.68)/10,(1721-z)/15),0,1))
  const d=hypot(p[0]-x,p[1]-z)
  if(d>1.7){const f=blend*(1-1.7/d);p[0]=mix(p[0],x,f);p[1]=mix(p[1],z,f)}
 }
 const delta=shiftLane29(id,x,z)
 if(id===2747&&delta)p[1]+=approachZ29(x+delta)-approachZ29(x)
 p[0]+=delta
 return p
}
function along(route,s,lateral=0,vehicle=false){
 const p=alongBeforeLane29(route,s,lateral,vehicle)
 if(lane29Enabled&&!route.walk&&(route.id===746||route.id===829)){
  const id=route.id===746?2721:2982,x=p[0],z=p[1],d=shiftLane29(id,x,z)
  if(d){
   const dx=cos(p[2]),dz=sin(p[2])
   p[0]+=d;p[2]=Math.atan2(dz,dx+shiftLane29(id,x+dx,z+dz)-d)
  }
 }
 return p
}

// Preserve the same nine roadside trees and their sizes on the verges.
function vergesLane29(){
 if(!lane29Enabled)return
 const moves=[
 [-4631.59, 1575.71, -4626.59, 1575.71],
 [-4637.89, 1591.5, -4632.25, 1593.55],
 [-4644.18, 1607.29, -4639.01, 1609.17],
 [-4650.48, 1623.09, -4644.57, 1624.13],
 [-4663.42, 1654.28, -4660.9, 1668.56],
 [-4676.63, 1684.98, -4668.6, 1694.56],
 [-4684.41, 1700.1, -4694.91, 1700.1],
 [-4677.32, 1722.86, -4674.82, 1722.86],
 [-4692.19, 1715.21, -4694.19, 1715.21]
 ]
 for(const [x,z,u,v]of moves){
  const tree=TREES.find(t=>t[0]===x&&t[1]===z)
  if(!tree)throw Error('Check verge at '+x+','+z)
  tree[0]=u;tree[1]=v
 }
}
