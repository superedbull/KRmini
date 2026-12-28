// Sample the exact triangles used for the platform and parking ramps.
let yard36=null
function yardPoint36(x,z){
 if(!yard36)return
 const {e}=yard36,X=x-e.x,Z=z-e.z
 if(abs(X)>75||abs(Z)>75)return
 return [X*e.dx+Z*e.dz,X*e.dz-Z*e.dx]
}
function yardFloor36(x,z,h){
 const point=yardPoint36(x,z)
 if(!point)return h
 const [u,d]=point
 for(const slab of yard36.slabs){
  if(u<slab.left-1e-6||u>slab.right+1e-6)continue
  if(d>=slab.start&&d<=slab.end)return max(h,slab.y)
  for(const r of slab.ramps){
   const t=(d-r.d)/(r.f-r.d)
   if(t<0||t>1)continue
   const q=(u-slab.left)/.8,i=clamp(floor(q),0,r.edge.length-2),a=clamp(q-i,0,1)
   // Reversing the strip at the front changes which diagonal splits it.
   const p=r.f>r.d?min(a,t):max(0,a+t-1)
   return max(h,slab.y*(1-t)+r.edge[i]*(t-p)+r.edge[i+1]*p)
  }
 }
 return h
}
function yardBlocked36(x,z,X,Z){
 const point=yardPoint36(X,Z)
 if(!point)return false
 const [u,d]=point
 if(yard36.fleet.some(bus=>abs(u-bus.u)<1.57&&abs(d-bus.d)<6.25))return true
 // Do not step through a retaining wall from either side.
 const prior=yardPoint36(x,z)
 if(!prior)return false
 for(const s of yard36.slabs){
  if((u<s.left||u>s.right)===(prior[0]<s.left||prior[0]>s.right))continue
  if(abs(yardFloor36(X,Z,altitude(X,Z))-yardFloor36(x,z,altitude(x,z)))>.5)return true
 }
 return false
}
function visitYard36(parking){
 if(!yard36)return false
 const {e}=yard36
 const [x,,z]=terminalAt26(e,parking?-5:.18,parking?59.4:19.38,0)
 const [X,,Z]=terminalAt26(e,parking?4:-6.65,parking?52:12.3,0)
 const h=walkHeight(x,z,altitude(x,z))
 enterMode('walk')
 Object.assign(eye,{x,z,y:h+1.75,agl:1.75,a:Math.atan2(X-x,z-Z),
  e:Math.atan2(h-yard36.slabs[+parking].y,hypot(X-x,Z-z)),zoom:.77})
 eye.facadeView={x,z,a:eye.a};originPos=[x,z];walkTag=parking?'고속버스 주차장':'고속버스 승차장'
 $('hops').hidden=true
 tick(0);prepareCamera();dirty=true
 return true
}
