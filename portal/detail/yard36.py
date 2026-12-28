"""Iksan coach yard walk surface and street entrances."""
from pathlib import Path

def transform(engine):
    if 'function yardFloor36(' in engine or 'const groundsS25=' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a[:100])
        engine=engine.replace(a,b)
    before='function coachYard27(e){'
    patch(before,Path(__file__).with_suffix('.js').read_text()+before)
    for a,b in [(' const fleet=[]\n for(const parking',' const fleet=[]\n yard36={e,slabs:[],fleet}\n for(const parking'),
                ("  paint(left,right,start,end,y,'666e73')", """  const slab36={left,right,start,end,y,ramps:[]}
  yard36.slabs.push(slab36)
  paint(left,right,start,end,y,'666e73')"""),
                ('   for(let u=left;u<right-.01;u+=.8){','''   const ramp36={d,f,edge:[]}
   slab36.ramps.push(ramp36)
   for(let u=left;u<right-.01;u+=.8){
'''.rstrip()),
                ('    const strip=[at(u,d,y),at(v,d,y),at(v,f,k),at(u,f,h)]','''    if(!ramp36.edge.length)ramp36.edge.push(h)
    ramp36.edge.push(k)
    const strip=[at(u,d,y),at(v,d,y),at(v,f,k),at(u,f,h)]'''),
                ('function walkHeight(x,z,feet){\n let h=altitude(x,z)','function walkHeight(x,z,feet){\n let h=yardFloor36(x,z,altitude(x,z))'),
                ('  ;[eye.x,eye.z]=clampIksan(eye.x+', '  const [X36,Z36]=clampIksan(eye.x+'),
                ("  if(mode==='drone')eye.agl=clamp(eye.agl+h", """  if(mode!=='walk'||!yardBlocked36(eye.x,eye.z,X36,Z36)){eye.x=X36;eye.z=Z36}
  if(mode==='drone')eye.agl=clamp(eye.agl+h"""),
                (" if(key==='coach-yard'){focusScene", """ if((key==='coach-platform'||key==='coach-parking')&&visitYard36(key==='coach-parking'))return
 if(key==='coach-yard'){focusScene""")]:
        patch(a,b)
    door=" part(-1.244,-4.95,.42,.043,.97,2.68,glass)"
    patch(door,Path(__file__).with_name('coach36.js').read_text()+door)
    # Retain some space for the additional high-detail walls and static coaches.
    patch('(gl?3500000:4520000)','(gl?3500000:4560000)')
    patch('buf.length===19*4520000','buf.length===19*4560000')
    return engine
