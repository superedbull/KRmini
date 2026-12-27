"""Close gaps under ordinary perimeter walls without moving the lot or roof."""
CONTACT = r"""
// A straight wall base can pass above a dip between its two seated ends.
// Lower just those endpoints. No roof, terrain or entrance is moved.
function seatWalls13(base){
 for(let j=0;j<base.length;j++){
  const p=base[j],q=base[(j+1)%base.length],dx=q[0]-p[0],dz=q[2]-p[2]
  const steps=ceil(sqrt(dx*dx+dz*dz)/3)
  let drop=0
  for(let k=1;k<steps;k++){
   const t=k/steps,h=altitude(p[0]+dx*t,p[2]+dz*t)
   drop=max(drop,mix(p[1],q[1],t)-h+.42)
  }
  if(drop>0){p[1]-=drop;q[1]-=drop}
 }
}
"""
def transform(engine):
    anchor='function city(){'
    marker='else join(bottom,face,special?pearl:wall,.99)'
    if engine.count(anchor)!=1 or engine.count(marker)!=1 or 'function seatWalls13(' in engine:
        raise ValueError('익산 일반 외벽 시공부 재확인')
    return engine.replace(anchor,CONTACT+anchor,1).replace(marker,
        'else {if(x<=D.w)seatWalls13(bottom);join(bottom,face,special?pearl:wall,.99)}',1)
