"""Match the mark to each body profile and orbit the selected vehicle."""
from pathlib import Path

def transform(engine):
    def patch(a,b):
        nonlocal engine
        assert engine.count(a)==1,a
        engine=engine.replace(a,b)
    js=Path(__file__).with_suffix('.js').read_text()
    draw,orbit=js.split('// Vehicle orbit\n')
    # The simplified model has the same roof but narrower sills and a
    # different front slope. Keep the ink on the corresponding panels.
    patch('function superBadge34(M,kind,doors=false){',
          'function superBadge34(M,kind,doors=false,level=4){')
    patch('  const pt=(x,y)=>[x,y,side*.989]', '  const pt=(x,y)=>[x,y,side*(level===4?.989:.968)]')
    patch('side*.995]', 'side*(level===4?.995:.974)]')
    patch(' badge(2.05,.527,.131,-.49,true)', ''' if(level===4)badge(2.05,.527,.131,-.49,true)
 else if(level>=2)badge(1.997,.579,.226,-.299/.771,true)''')
    patch(' let doorMark34\n',draw)
    patch('''  if(t.rock34){
   if(!doorMark34){const M=mesh();superBadge34(M,4);superBadge34(M,4,true);doorMark34=M.finish()}
   emit(doorMark34,t.x,t.y,t.z,t.a,t.col)
  }''','  if(suv===4)emblem35(t,4)')
    patch('return {car,coach,led,emit,coachwork33,follow33}', 'return {car,coach,led,emit,coachwork33,follow33,emblem35}')
    patch('function carMesh(t,staticPass=false){','''function carMesh(t,staticPass=false){
 const first=ptr
 let inkOnly35=false''')
    patch('''    dst.push(x,y,z,grade,a,t.col+kind*.125)
    return''','''    dst.push(x,y,z,grade,a,t.col+kind*.125)
    if(kind!==4||far)return
    // Keep the packed five-body mesh and add only this vehicle's decal.
    fleet25.emblem35(t,med?1:3)
    inkOnly35=true''')
    patch(' const first=ptr\n carBody(t,staticPass&&!eye)',' if(!inkOnly35)carBody(t,staticPass&&!eye)')
    patch(' fleet25.emit(fleet25.car(level,kind),x,y,z,a,col)',
          ' fleet25.emit(fleet25.car(level,kind),x,y,z,a,col)\n if(kind===4&&level)fleet25.emblem35(t,level)')
    patch(" eye.e=clamp(eye.e-dy*.004,mode==='ride'?.015:-1.13,1.48)", """ if(mode==='ride'){
  if(dx||dy)delete eye.street34
  eye.e=clamp(eye.e+dy*.004,.015,1.48)
 }else eye.e=clamp(eye.e-dy*.004,-1.13,1.48)""")
    i=engine.index(' eye.x=v.x-sin(a)*rideDist;',engine.index('function followVehicle25(v,dt){'))
    j=engine.index(' eye.agl=max(2,eye.y-',i)
    patch(engine[i:j],orbit)
    patch('function boardCar34(key){',"""function boardCar34(key){
 if(key==='logo'){
  if(!boardCar34('drive'))return false
  // Frame the same controllable vehicle across phone and desktop widths.
  vehicleLook=-1.165;eye.e=.82;eye.zoom=1.14
  rideDist=max(6.5,6.4*heightPx/width)
  tick(0)
  return true
 }""")
    return engine
