// Roof colours and forms read from aerial imagery by roofs.py.
// Form: 0 flat, 1 ridge along the long side, 2 ridge across it, 3 hipped. Ridge height is an estimate.
for(const c of ROOFS.palette)roofColors.push(paint(c+' '+c+' '+c+' e9eff0'))
F.roofs=ROOFS.index.map(k=>k<0?-1:roofColors.length-ROOFS.palette.length+k)
// Only these reviewed footprints have clear walls but rectangular roof
// envelopes reaching into the carriageway. Keep their ridge directions.
// Each roof plane wins wherever it is lower than all the other planes.
// Clip the original indexed triangles so recesses and courtyards stay open.
const streetRoofIds=new Set(ST.ureong?[
 14722,14761,199,1484,1671,1703,1737,1774,1924,2520,2576,2578,2586,
 2588,2611,2613,2629,2874,3078,3408,3439
]:[])
function streetRoof(top,indices,cap,wall,c,s,form){
 const u=p=>c*p[0]+s*p[2],v=p=>c*p[2]-s*p[0]
 const [along,across]=form===2?[v,u]:[u,v]
 const U=top.map(along),V=top.map(across)
 const left=min(...U),right=max(...U),front=min(...V),back=max(...V)
 const slope=clamp((back-front)*.27,.8,2.5)*2/(back-front)
 const planes=[p=>across(p)-front,p=>back-across(p)]
 if(form===3)planes.push(p=>along(p)-left,p=>right-along(p))
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t]
 const above=(p,h)=>[p[0],p[1]+slope*max(0,h(p)),p[2]]
 const outer=new Map()
 for(let j=0;j<indices.length;j+=3){
  const ids=indices.slice(j,j+3)
  for(let k=0;k<3;k++){
   const i=ids[k],l=ids[(k+1)%3],key=min(i,l)*top.length+max(i,l)
   if(outer.has(key))outer.delete(key)
   else outer.set(key,[top[i],top[l]])
  }
  for(const h of planes){
   let polygon=ids.map(i=>top[i])
   for(const other of planes){
    if(other===h||!polygon.length)continue
    const out=[]
    let a=polygon[polygon.length-1],d=h(a)-other(a)
    for(const b of polygon){
     const e=h(b)-other(b)
     if(d*e<0)out.push(mix(a,b,d/(d-e)))
     if(e<=0)out.push(b)
     a=b;d=e
    }
    polygon=out
   }
   const face=polygon.map(p=>above(p,h))
   for(let k=2;k<face.length;k++)tri(face[0],face[k-1],face[k],cap)
  }
 }
 // Close gables and inset walls at the same plane intersections.
 for(const [a,b] of outer.values()){
  const stops=[0,1]
  for(let j=1;j<planes.length;j++)for(let k=0;k<j;k++){
   const d=planes[j](a)-planes[k](a),e=planes[j](b)-planes[k](b)
   if(d*e<0)stops.push(d/(d-e))
  }
  stops.sort((x,z)=>x-z)
  const height=p=>min(...planes.map(f=>f(p)))
  for(let k=1;k<stops.length;k++){
   if(stops[k]-stops[k-1]<1e-9)continue
   const p=mix(a,b,stops[k-1]),q=mix(a,b,stops[k]),P=above(p,height),Q=above(q,height)
   if(Q[1]-q[1]>1e-8)tri(p,q,Q,wall)
   if(P[1]-p[1]>1e-8)tri(p,Q,P,wall)
  }
 }
}
function pitchedRoof(i,top,n,y,cap,wall){
 const form=ROOFS.form[i]
 if(!form)return false
 const b=D.buildings[i],c=cos(b[12]),s=sin(b[12])
 if(streetRoofIds.has(i)){
  streetRoof(top,b[9],cap,wall,c,s,form)
  return true
 }
 let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity
 for(let j=0;j<n;j++){
  const u=top[j][0]*c+top[j][2]*s,v=-top[j][0]*s+top[j][2]*c
  u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)
 }
 const eave=.38,at=(u,v,h)=>[u*c-v*s,y+h,u*s+v*c]
 // Work in a frame where the ridge runs along p.
 const swap=form===2,p0=(swap?v0:u0)-eave,p1=(swap?v1:u1)+eave,q0=(swap?u0:v0)-eave,q1=(swap?u1:v1)+eave
 const pt=(p,q,h)=>swap?at(q,p,h):at(p,q,h)
 const span=q1-q0,rise=clamp(span*.27,.8,2.5),mid=(q0+q1)/2
 const inset=form===3?min(span*.5,(p1-p0)*.42):0
 const a=pt(p0,q0,0),d=pt(p1,q0,0),e=pt(p1,q1,0),f=pt(p0,q1,0),r0=pt(p0+inset,mid,rise),r1=pt(p1-inset,mid,rise)
 quad(a,d,r1,r0,cap);quad(f,e,r1,r0,cap,.9)
 if(form===3){tri(a,f,r0,cap,.95);tri(d,e,r1,cap,.84)}
 else for(const [g,h,r] of [[pt(p0+eave,q0+eave,0),pt(p0+eave,q1-eave,0),pt(p0+eave,mid,rise*(1-2*eave/span))],[pt(p1-eave,q0+eave,0),pt(p1-eave,q1-eave,0),pt(p1-eave,mid,rise*(1-2*eave/span))]])tri(g,h,r,wall,.96)
 // Soffit, so the roof is closed when seen from the street.
 quad(a,d,e,f,cap,.62)
 return true
}
