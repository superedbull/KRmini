"""Passenger car close-up for both versions of the fleet25 engine."""
from pathlib import Path


def transform(engine):
    if 'function coachwork33(' in engine or 'const fleet25=' not in engine:
        return engine
    def edit(anchor, text):
        nonlocal engine
        if engine.count(anchor)!=1:
            raise ValueError('Review auto33 '+anchor)
        engine=engine.replace(anchor,text)
    # The close mesh enters the same grade and crossfall pass as a bus.
    # Nearby moving cars share the same two meshes, with individual wheel travel.
    edit('function carMesh(t,staticPass=false){','''function nearAuto33(t){
 return t===focusCar||!!(eye&&hypot(t.x-eye.x,t.z-eye.z)<32)
}
function carMesh(t,staticPass=false){''')
    edit(' if(gl&&!t.bus&&!t.walk&&!staticPass){',
         ' if(gl&&!t.bus&&!t.walk&&!staticPass&&!nearAuto33(t)){')
    anchor=' function car(level,suv){'
    edit(anchor,Path(__file__).with_suffix('.js').read_text()+'\n'+anchor)
    edit('  const a=M.finish();variants.set(key,a);return a',
         '  const a=M.finish();if(close)soften33(a);variants.set(key,a);return a')
    edit(' return {car,coach,led,emit}', ' return {car,coach,led,emit,coachwork33,follow33}')
    anchor=' fleet25.emit(fleet25.car(level,suv),x,y,z,a,col)'
    edit(anchor,' if(nearAuto33(t)&&!parkedDetail&&t.id!=null)return fleet25.follow33(t,hashUnit(t.id??floor(x*831+z*17))<.37)\n'+anchor)
    return engine
