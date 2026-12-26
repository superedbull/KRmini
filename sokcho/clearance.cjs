// Test simulation actors against the original triangles. The roof mesh
// encodes the footprint, including concavities and open courtyards.
function makeClearance(){
 const cells=new Map(),pad=6 // exceeds the bus's half diagonal
 for(let i=0;i<D.buildings.length;i++){
  if(retiredParts.has(i))continue
  const b=D.buildings[i],lot=extents(b[8])
  lot.tri=b[9]
  lot.top=roofs[i]+(ROOFS.form[i]?2.5:0)
  for(let u=floor((lot.x-pad)/32);u<=floor((lot.u+pad)/32);u++)
   for(let v=floor((lot.z-pad)/32);v<=floor((lot.v+pad)/32);v++){
    const key=u*2048+v
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(lot)
   }
 }
 // Separating axis normal to a triangle edge in the actor's local plane.
 function separated(ax,az,bx,bz,cx,cz,l,w){
  const nx=bz-az,nz=ax-bx,r=l*abs(nx)+w*abs(nz)
  const e=nx*ax+nz*az
  return (e>r&&nx*cx+nz*cz>r)||(e< -r&&nx*cx+nz*cz< -r)
 }
 return function overlaps(x,z,y,angle,l,w){
  const near=cells.get(floor(x/32)*2048+floor(z/32))
  if(!near)return false
  const c=cos(angle),s=sin(angle),rx=l*abs(c)+w*abs(s),rz=l*abs(s)+w*abs(c)
  for(const lot of near){
   // Traffic above a roof can drive across the bridge without disappearing.
   if(y>lot.top||x+rx<lot.x||x-rx>lot.u||z+rz<lot.z||z-rz>lot.v)continue
   const {a,tri}=lot
   for(let i=0;i<tri.length;i+=3){
    const j=tri[i]*2,k=tri[i+1]*2,m=tri[i+2]*2
    const X=a[j]-x,Z=a[j+1]-z,U=a[k]-x,V=a[k+1]-z,P=a[m]-x,Q=a[m+1]-z
    const ax=c*X+s*Z,bx=c*U+s*V,cx=c*P+s*Q
    if(min(ax,bx,cx)>l||max(ax,bx,cx)< -l)continue
    const az=c*Z-s*X,bz=c*V-s*U,cz=c*Q-s*P
    if(min(az,bz,cz)>w||max(az,bz,cz)< -w)continue
    if(!separated(ax,az,bx,bz,cx,cz,l,w)&&!separated(bx,bz,cx,cz,ax,az,l,w)&&
       !separated(cx,cz,ax,az,bx,bz,l,w))return true
   }
  }
  return false
 }
}
function trafficOverlap(t){
 const {x,z,y,a,bus,walk}=t
 return overlapsBuilding(x,z,y,a,walk?.58:bus?5.3:2.25,walk?.35:bus?1.30:1.02)
}
exports.street=(s,patch)=>patch('street',s,[
 ['function trafficSetup(){','const overlapsBuilding=('+makeClearance+')()\n'+trafficOverlap+'\nfunction trafficSetup(){'],
 ['blocked||!defer&&!!(typeof infillWest!=="undefined"&&infillWest&&(onRamp(x,z)||vehicleClips(x,z,a,t.bus,t.walk)))','blocked'],
 ['t.y=altitude(x,z)+lift+(lift>0?.10:.018)','t.y=altitude(x,z)+lift+(lift>0?.10:.018)\n if(!defer&&!t.blocked)t.blocked=trafficOverlap(t)'],
 ['if(hasWest){\n   if(abs(t.s-t.clipS)>=1.2){t.clipS=t.s;t.clipHit=!!(onRamp(t.x,t.z)||vehicleClips(t.x,t.z,t.a,t.bus,t.walk))}\n   if(t.clipHit){t.blocked=true;return}\n  }','if(abs(t.s-t.clipS)>=1.2){t.clipS=t.s;t.clipHit=trafficOverlap(t)}\n  if(t.clipHit){t.blocked=true;return}']
])
exports.life=(s,patch)=>patch('life',s,[
 [' const y=altitude(x,z)+.044',' const y=altitude(x,z)+.044\n if(overlapsBuilding(x,z,y,a,(jog?.84:.56)*size,.35*size))return false'],
 [' person(x,z,a+pause*.31,beat,w.col,.91+w.seed*.015,jog,pause)',' if(person(x,z,a+pause*.31,beat,w.col,.91+w.seed*.015,jog,pause)===false)return'],
 [' const y=altitude(x,z)+.055',' const y=altitude(x,z)+.055\n if(overlapsBuilding(x,z,y,a,.66,.24))return']
])
