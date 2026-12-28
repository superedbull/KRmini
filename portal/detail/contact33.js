// Multiplicative ground contact. Use the existing dynamic vertex ring and
// depth test. Terrain samples keep the soft edges below the moving body.
const shadows33=[]
let shadowBase33=0
function shadow33(x,z,a,w,d,strength,base){
 const y=altitude(x,z)
 if(abs(y-base)>.36)return
 shadows33.push([x,z,a,w,d,strength])
}
function shadeGround33(){
 shadowBase33=ptr
 const prev=glow
 glow=333
 for(const [x,z,a,w,d,strength]of shadows33){
  const c=cos(a),s=sin(a)
  function point(k){
   const u=w*cos(k),v=d*sin(k),X=x+u*c-v*s,Z=z+u*s+v*c
   return [X,altitude(X,Z)+.022,Z,white,0]
  }
  const center=[x,altitude(x,z)+.022,z,white,strength]
  let old=point(0)
  for(let i=1;i<=12;i++){
   const q=point(TAU*i/12)
   tri(center,old,q,white);old=q
  }
 }
 glow=prev
}
