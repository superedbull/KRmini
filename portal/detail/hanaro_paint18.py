"""Match the asphalt through the two southern Hanaro 3-gil joins, after v17."""

_PAINT = """// Shared asphalt across the R1614/R2076 seam and the Dongcheon-ro 1-gil
// approach. Anchor the transitions to the complete roads in world metres
// so clipped, rotated and overview passes sample the same colour.
function hanaroAsphalt18(g,{id,a}){
 const dark='#545657',local='#979994'
 let x=a[0],z=a[1],ramp
 if(id===1614)ramp=g.createLinearGradient(x,z+28,x,z+3.5)
 else if(id===2076){
  z=a[a.length-5] // tie to R2454, before Dongcheon-ro and the bridge
  ramp=g.createLinearGradient(x,z-41,x,z-8)
 }else ramp=g.createLinearGradient(x-3.5,z,x-18,z)
 ramp.addColorStop(0,dark)
 ramp.addColorStop(.22,'#5e6060')
 ramp.addColorStop(.78,'#8d8f8b')
 ramp.addColorStop(1,local)
 return ramp
}
"""


def transform(engine):
    anchor = "function paintHanaro17(g){"
    old = "b.id===1614?'#545657':b.id===1701&&seonhwa10?"
    new = "(b.id===1614||b.id===2076||b.id===1563)?hanaroAsphalt18(g,b):b.id===1701&&seonhwa10?"
    if engine.count(anchor) != 1 or engine.count(old) != 1 or 'hanaroAsphalt18' in engine:
        raise ValueError('Hanaro v17 asphalt hook changed or v18 paint already applied')
    return engine.replace(anchor, _PAINT + anchor).replace(old, new)
