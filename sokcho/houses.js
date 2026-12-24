// Roof colours and forms read from aerial imagery by roofs.py.
// Form: 0 flat, 1 ridge along the long side, 2 ridge across it, 3 hipped. Ridge height is an estimate.
for(const c of ROOFS.palette)roofColors.push(paint(c+' '+c+' '+c+' e9eff0'))
F.roofs=ROOFS.index.map(k=>k<0?-1:roofColors.length-ROOFS.palette.length+k)
function pitchedRoof(i,top,n,y,cap,wall){
 const form=ROOFS.form[i]
 if(!form)return false
 const b=D.buildings[i],c=cos(b[12]),s=sin(b[12])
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
