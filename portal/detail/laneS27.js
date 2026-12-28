// PTI stop 19 to 20. R1812 and R2368 share a junction at (935.32,-410.68).
// The old endpoint matcher instead went north one extra segment, then
// generated a diagonal from R1811 across the corner. Interpolate a left
// turn over the two real carriageways. Keep source chainages and timing.
function cheongho27(r,s){
 const start=r.d[59]-17,end=r.d[61]+15
 if(!(s>=start&&s<=end))return rawLaneS27(r,s)
 if(r.roads[58]!==1812||r.roads[61]!==2368||r.a[118]!==935.32||r.a[119]!==-410.68)
  throw Error('청호로 교차점 재검토')
 if(!r.bend27){
  const [x,z]=rawLaneS27(r,start),[u,v]=rawLaneS27(r,end)
  const dx=r.a[118]-r.a[116],dz=r.a[119]-r.a[117]
  const ex=r.a[124]-r.a[122],ez=r.a[125]-r.a[123]
  const t=((u-x)*ez-(v-z)*ex)/(dx*ez-dz*ex)
  r.bend27=[x,z,x+t*dx,z+t*dz,u,v]
 }
 const [x,z,c,d,u,v]=r.bend27,t=(s-start)/(end-start),h=1-t
 return [h*h*x+2*h*t*c+t*t*u,h*h*z+2*h*t*d+t*t*v,t<.5?1812:2368]
}
function linePoint25(r,s){
 return r.id==='PTI16811'&&r.stops[0][3]===16?cheongho27(r,s):rawLaneS27(r,s)
}
