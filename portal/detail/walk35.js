// Derive the eye point from the same outer wall that carries the shop sign.
const shopViews35={
 seodong140:[21477,3,8,-3,2.5,'서동로 140 · 요아정'],
 seodong143:[21469,3,12,4,2.8,'서동로 143 · 탐라 왕족발·보쌈'],
 iksan309:[24787,1,13,3.4,3,'익산대로 309 · 종합철물'],
 jungang33:[21399,0,7.5,1.4,2.12,'중앙로33길 1 · 디저트39']
}
function visitShop35(key){
 if(!Object.hasOwn(shopViews35,key))return false
 const [id,j,depth,side,level,title]=shopViews35[key],b=D.buildings[id]
 const face=Array.from({length:b[13]},(_,i)=>[b[8][2*i],0,b[8][2*i+1]])
 const e=sectionOf(face,j)
 const x=e.x+e.dz*depth+e.dx*side,z=e.z-e.dx*depth+e.dz*side
 enterMode('walk')
 $('roadStep').hidden=true;$('hops').hidden=true
 eye.x=x;eye.z=z;eye.a=Math.atan2(e.x-x,z-e.z)
 eye.agl=1.75;eye.y=altitude(x,z)+eye.agl
 eye.zoom=clamp(width/(1.47*heightPx),.7,1)
 eye.e=Math.atan2(eye.y-(roofs[id]-b[4]+level),hypot(x-e.x,z-e.z))
 eye.facadeView={x,z,a:eye.a}
 walkTag=title;originPos=[x,z]
 tick(0);prepareCamera();dirty=true
 return true
}
