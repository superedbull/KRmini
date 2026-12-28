// Preserve source point order, station distances and each common junction.
// Corrections are local clearance estimates in the Sokcho map frame.
const clearS26=(()=>{
 const ease=(u,a,b)=>smooth(clamp((u-a)/(b-a),0,1))
 const band=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d))
 const junction=(x,z)=>{
  const f=1-ease(hypot(x-1217,z-355),10,28)
  return [-2.38*f,2.56*f]
 }
 const edits=new Map([
  ...[1816,1817,1879,1901,1878,1885].map(id=>[id,junction]),
  // One unmarked lane, between the 1310-14 and 1310-15 frontages.
  [285,(x,z)=>[0,-4.91*band(x,1091,1132,1136,1166)]],
  // Clear the north-facing corners of 1538 and 1538-2.
  [1840,(x,z)=>[0,-2.95*band(x,774.13,810,853,890.02)]],
  [1134,(x,z)=>[0,-2.12*band(x,-698.3,-688,-681,-650)]],
  [782,(x,z)=>[-1.89*band(z,882,909,918,939)-2.33*band(z,945,971,987,1006)+3.27*band(z,989,1009,1034,1061),0]],
  [1892,(x,z)=>{
   const f=(1-ease(hypot(x-1155,z-1042),9,34))
   return [2.43*f,3.79*f]
  }],
  [1887,(x,z)=>[-.86*band(x,1205,1218,1224,1228.32),.86*band(x,1205,1218,1224,1228.32)]],
  [2469,(x,z)=>[0,1.14*band(x,218,231,243,255)]],
  [1890,(x,z)=>[0,-.98*band(x,1315,1346,1377,1408.61)]],
 ])
 // Use the same displacement along the painted street and the bus track.
 function shift(id,x,z){
  const fn=edits.get(id)
  return fn?fn(x,z):[0,0]
 }
 function road(id,a){
  if(!edits.has(id))return a
  const out=[]
  for(let i=2;i<a.length;i+=2){
   const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/2))
   for(let k=0;k<n;k++){
    const X=x+dx*k/n,Z=z+dz*k/n,[sx,sz]=shift(id,X,Z)
    out.push(X+sx,Z+sz)
   }
  }
  const [u,v]=shift(id,a.at(-2),a.at(-1))
  out.push(a.at(-2)+u,a.at(-1)+v)
  return out
 }
 // On multilane roads select an inner through lane in the same direction.
 // All boxes blend out on approach, independent of the bus timetable.
 const lanes=[
  [-709,-1297,22,60,2.65,[1054,1059,1056,1057,1058]],
  [-598,-202,22,62,6.1,[768,769,770,771,772]],
  [116,-3464,24,60,3.05,[1649,1648,1650,2089]],
  [375,-811,19,54,2.65,[2216]],
  [514,-918,18,53,2.5,[1227]],
  [694,-1454,17,46,2.5,[2218]],
  [904,913,15,62,5.6,[792]],
  [1059,939,23,61,3.1,[792]],
  [1174,948,17,57,3.1,[792]],
  [993,-2080,31,74,2.65,[2257,2258]],
  [987,-1991,26,61,2.65,[2257,2258]],
  [-1085,-1163,17,63,2.55,[1037]],
  [-245,-602,19,61,2.75,[1357]],
  [-366,-510,23,62,2.3,[1138]],
  [-82,-1116,17,58,2.65,[1153,2642]],
  [-243,-1462,14,60,2.65,[1036]]
 ]
 const bridgeIDs=[2155]
 // Carry a lateral choice across a shared vertex. A change in road ID
 // must not snap the vehicle from the inside lane to the outside lane.
 function transition(r,s,l,ids){
  if(ids.includes(r.roads[l]))return 1
  let gap=44
  for(let i=l-1;i>=0&&s-r.d[i+1]<gap;i--)if(ids.includes(r.roads[i]))gap=s-r.d[i+1]
  for(let i=l+1;i<r.roads.length&&r.d[i]-s<gap;i++)if(ids.includes(r.roads[i]))gap=r.d[i]-s
  return 1-ease(gap,0,44)
 }
 function at(r,s,l,k,dx,dz,len,pos){
  const [x,z,id]=pos,X=r.a[2*l]+k*dx,Z=r.a[2*l+1]+k*dz
  const [vx,vz]=shift(id,X,Z)
  let pull=0
  const side=hypot(z-Z,x-X)
  if(side>1.3){
   for(const [u,v,a,b,d,ids] of lanes){
    if(side<=d||abs(X-u)>b||abs(Z-v)>b)continue
    const f=(1-ease(hypot(X-u,Z-v),a,b))*(1-d/side)
    if(f>pull)pull=max(pull,f*transition(r,s,l,ids))
   }
   if(side>6.84&&Z> -1500&&Z< -710){
    // 18.50 m physical deck with four lanes, narrower than D.roads[2155].
    pull=max(pull,band(Z,-1500,-1380,-800,-710)*(1-6.84/side)*transition(r,s,l,bridgeIDs))
   }
  }
  return [x+vx+pull*(X-x),z+vz+pull*(Z-z),id]
 }
 function traffic(route,u,v,dx,dz,lat,blocked){
  const id=route.id===40?1892:route.id===173?782:null
  if(id===null)return [u-dz*lat,v+dx*lat,Math.atan2(dz,dx),blocked]
  const [X,Z]=shift(id,u,v),[a,b]=shift(id,u+dx,v+dz)
  const heading=Math.atan2(dz+b-Z,dx+a-X)
  return [u+X-dz*lat,v+Z+dx*lat,heading,blocked]
 }
 return {road,at,traffic}
})()
