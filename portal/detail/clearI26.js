// Constrained western alignments. Each knot is [z, source x, westward m].
// The same map is applied to pavement, lane paint, crossing roads and traffic.
// The crossings retain their surveyed pavement in the Mohyeon and
// Namjung studies. Blend back to the original axis at each shared node.
function sharedI26(x,z){
 const stops=x< -3800?
  [1210.32,1237.52,1282.82,1415.59,1581.41,1689.63,1780.37]:
  [368.87,372.98,570.28,688.36,706.66,749.03,800.02,1112.87,1201.33,1240.44,1277.09,1290.57,1356.39,1441.39,1510.56,1562.56]
 let d=64
 for(const t of stops)d=min(d,abs(z-t))
 if(x< -3800){
  // R2009 meets R1715 between two vertices. Keep that segment straight.
  if(z>1350&&z<1430)d=min(d,max(abs(z-1392)-8,0))
 }
 return smooth(clamp((d-2)/51,0,1))
}
function westI26(x,z){
 if(z<260||z>2646||x< -4520||x> -2880)return 0
 const knots=x< -3800?
  [[1210,-4024,0],[1270,-4043,1.6],[1340,-4064,1.6],[1416,-4087,0],[1510,-4115,0],[1615,-4146,6.15],[1810,-4203,6.15],[1910,-4236,6.1],[2100,-4297,6.1],[2165.85,-4317,0],[2350,-4374,0],[2460,-4408,4],[2550,-4434,4],[2645.89,-4462,0]]:
  [[260,-2938,0],[363,-2949,4.8],[720,-2986,4.8],[814,-2999,0],[1030,-3023,0],[1120,-3035,5.1],[1520,-3172,5.1],[1620,-3213,0]]
 if(z<=knots[0][0]||z>=knots.at(-1)[0])return 0
 for(let j=1;j<knots.length;j++){
  const a=knots[j-1],b=knots[j]
  if(z>b[0])continue
  const t=(z-a[0])/(b[0]-a[0])
  const dx=abs(x-mix(a[1],b[1],t))
  return sharedI26(x,z)*mix(a[2],b[2],smooth(t))*smooth(clamp((43-dx)/28,0,1))
 }
 return 0
}
function roadI26(r){
 if(![1715,2746,2756,2889,1710,2142,2136].includes(r.id)){
  if(![2758,2743,2605,2877,2976,2978,2607,2757].includes(r.id))return r
 }
 if(r.u< -4520||r.x> -2880||r.v<260||r.z>2646||r.profile||r.trail)return r
 const a=[],src=r.a
 let changed=false
 for(let j=0;j<src.length;j+=2){
  const n=j?Math.ceil(hypot(src[j]-src[j-2],src[j+1]-src[j-1])/9):1
  for(let k=1;k<=n;k++){
   const x=k===n?src[j]:mix(src[j-2],src[j],k/n)
   const z=k===n?src[j+1]:mix(src[j-1],src[j+1],k/n)
   const d=westI26(x,z)
   if(d)changed=true
   a.push(x-d,z)
  }
 }
 return changed?{...r,...extents(a)}:r
}
// R2882 is hidden by the existing rebuilt Gun'ik-ro cross section. Use
// its eastbound lane, at the same easting, between the painted lane lines.
function gunikLaneI26(x){
 const rows=gunik79.rows
 let lo=0,hi=rows.length-1
 const east=p=>p.x-p.nx*(p.a+p.b)*.5
 const south=p=>p.z-p.nz*(p.a+p.b)*.5
 while(lo+1<hi){const m=(lo+hi)>>1;if(east(rows[m])>x)lo=m;else hi=m}
 const p=rows[lo],q=rows[hi]
 return mix(south(p),south(q),clamp((x-east(p))/(east(q)-east(p)),0,1))
}
function linePoint25(r,s){
 const p=originalBusI26(r,s),id=p[2],x=p[0],z=p[1]
 if(x> -2880)return p
 p[0]-=westI26(x,z)
 // Stay on the left lane of the two-lane one-way pavement.
 if(id===2595&&z>4340&&z<4560){
  const t=smooth(clamp(min((z-4340)/70,(4560-z)/68),0,1))
  p[0]-=2.74*t;p[1]-=1.41*t
 }
 if(id===2112){
  const t=smooth(clamp(min((x+3908)/12,(-3867-x)/16),0,1))
  p[0]-=.69*t;p[1]-=2.85*t
 }
 if(gunik79&&z>1530&&z<2300&&x> -5200&&x< -4150){
  if(id===2882){
   // The Baesan-ro approach reaches the new eastbound centre further north.
   // Carry its tangent into the junction, then ease back to constant easting.
   const dx=joinXGunikI26(r,s)
   p[0]+=dx
   p[1]+=shiftGunikI26(x+dx,z)
  }
  else {
   if(!r.gunikJoinsI26){
    r.gunikJoinsI26=[]
    for(let j=1;j<r.roads.length;j++){
     const enter=r.roads[j]===2882
     if(enter===(r.roads[j-1]===2882))continue
     const chain=r.d[j],q=originalBusI26(r,chain),shift=shiftGunikI26(q[0]+joinXGunikI26(r,chain),q[1])
     if(shift)r.gunikJoinsI26.push({chain,enter,shift,dx:joinXGunikI26(r,chain)})
    }
   }
   for(const j of r.gunikJoinsI26){
    const d=(j.chain-s)*(j.enter?1:-1)
    if(d>=0&&d<62){
     const t=smooth(1-d/62)
     p[1]+=j.shift*t
     if(j.dx)p[0]=x+j.dx*t-mix(westI26(x+j.dx*t,p[1]),westI26(x,z),smooth(clamp(1-d/9,0,1)))
    }
   }
  }
 }
 return p
}
function shiftGunikI26(x,z){
 if(x< -5140)return 0
 return (gunikLaneI26(x)-z)*smooth(clamp((x+5140)/75,0,1))
}

function joinXGunikI26(r,s){
 if(r.baesanJoinI26===undefined){
  const j=r.roads.findIndex((id,i)=>id===2882&&r.roads[i-1]===2756)
  r.baesanJoinI26=null
  if(j>0){
   const chain=r.d[j],q=originalBusI26(r,chain)
   let dx=0
   for(let k=0;k<5;k++)dx=-.325*shiftGunikI26(q[0]+dx,q[1])
   r.baesanJoinI26={chain,dx}
  }
 }
 const a=r.baesanJoinI26
 return a?a.dx*smooth(clamp(1-abs(s-a.chain)/57,0,1)):0
}
