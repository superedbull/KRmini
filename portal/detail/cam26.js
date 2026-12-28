// The nose can already be in the next street while the camera still lies
// in the previous one. Use the chord to a point on the *same* route, then
// keep the user's orbit offset. Never mutate the bus pose, input or zoom.
function chaseBus26(v,dt){
 const turn=a=>Math.atan2(sin(a),cos(a))
 const radius=rideDist*cos(eye.e)/cos(min(.23,eye.e))
 const back=linePoint25(v.r,v.s-radius),dx=v.x-back[0],dz=v.z-back[1]
 const yawRoad=v.a+clamp(turn(Math.atan2(dz,dx)-v.a),-1.24,1.24)*smooth(clamp(hypot(dx,dz)/6,0,1))
 const target=yawRoad+PI/2+vehicleLook
 const alpha=dt?1-Math.exp(-dt*10):1
 const aim=dt?eye.a+turn(target-eye.a)*alpha:target
 const pitchLift=Math.tan(eye.e)
 // Keep enough room for the bus roof when orbiting close to the ground.
 // Each interval overlaps the next. The margin includes the near plane.
 function clear(a){
  const ux=-sin(a),uz=cos(a)
  const groundAngle=clamp(v.slope||0,-.22,.22)*cos(a-PI/2-v.a)
  const slope=pitchLift-.5*groundAngle
  const stop=radius,count=Math.ceil(stop/1.25)
  for(let i=1;i<=count;i++){
   const d=stop*i/count,x=v.x+d*ux,z=v.z+d*uz
   // The bus itself fills the first metres of this ray. Test its
   // surroundings from the visible shell to the lens, not from inside.
   if(d<min(stop,2.4))continue
   const obstacle=typeof hitsLot==='function'?hitsLot(x,z,.92,v.y+1.55+slope*d):
    overlapsBuilding(x,z,v.y+1.55+slope*d,a-PI/2,.82,.52)
   if(obstacle)return max(0,d-1.65)
  }
  return radius
 }
 let a=aim,limit=clear(a)
 if(limit<min(radius,9)){
  // At a cross street a side view may face the shop front. Find the
  // nearest usable bearing, preferring the previous view in a tie.
  const side=turn(eye.a-aim)<0?-1:1
  for(let k=1;k<=21&&limit<min(radius,9);k++){
   for(let j of [side,-side]){
    const candidate=aim+k*j*.155,room=clear(candidate)
    if(room>limit+.25){a=candidate;limit=room}
    if(limit>=min(radius,9))break
   }
  }
 }
 // A few source footprints can already intersect a bus centre. In
 // that case prioritise a valid lens position outside that footprint.
 if(limit<min(radius,5)){
  let found=false
  for(let k=0;k<=22&&!found;k++)for(let side of [1,-1]){
   const b=aim+k*side*.15
   for(let d=min(10,radius);d>=min(5,radius);d-=1){
    const x=v.x-d*sin(b),z=v.z+d*cos(b)
    const blocked=typeof hitsLot==='function'?hitsLot(x,z,.64,v.y+1.55+pitchLift*d):
     overlapsBuilding(x,z,v.y+1.55+pitchLift*d,b-PI/2,.64,.64)
    if(!blocked){a=b;limit=d;found=true;break}
   }
   if(found)break
  }
 }
 const d=max(min(radius,5),min(limit,(eye.chaseDist26??radius)+(dt?dt*6:radius)))
 const ux=-sin(a),uz=cos(a)
 const grade=clamp(v.slope||0,-.22,.22)*cos(a-PI/2-v.a)
 const base=v.y+1.98
 let slope=pitchLift-.5*grade
 // Test the whole sightline against terrain and the matching bridge
 // profile. A road under a bridge must not inherit the upper carriageway.
 const n=Math.ceil(d/1.6)
 for(let i=1;i<=n;i++){
  const r=d*i/n,x=v.x+r*ux,z=v.z+r*uz
  let h=altitude(x,z)
  if(typeof busFloor26==='function'){
   const deck=busFloor26(x,z,v.path.id)??(v.slope!=null?busFloor26(x,z,back[2]):null)
   if(deck!=null&&deck-v.y<1.8+r*.31)h=max(h,deck)
  }else if(typeof deckLift==='function')h+=deckLift(v.path,x,z)
  slope=max(slope,(h+(i===n?2.05:1.15)-base)/r)
 }
 // Protect the centre of the vehicle on steep descents. Pitch corrections
 // are transient: dragging to the horizon still leaves eye.e at .015.
 const correction=max(0,slope-pitchLift)
 const extra=dt?max(correction,(eye.chaseExtra26||0)*Math.exp(-dt*5)):correction
 if(extra>0)slope=max(slope,pitchLift+extra)
 eye.chaseExtra26=extra;eye.chaseDist26=d
 eye.chasePitch26=Math.atan(slope)
 eye.x=v.x+d*ux;eye.z=v.z+d*uz;eye.y=base+slope*d;eye.a=a
 eye.agl=eye.y-altitude(eye.x,eye.z)
 return true
}
