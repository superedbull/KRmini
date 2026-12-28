"""Place the company mark on the body. Reuse tracking, menus and input."""
from pathlib import Path


def transform(engine):
    def patch(a,b):
        nonlocal engine
        assert engine.count(a)==1,a
        engine=engine.replace(a,b)
    marker='const fleet25=(()=>{'
    js=Path(__file__).with_suffix('.js')
    patch(marker,js.with_name('rock34.js').read_text()+'\n'+js.read_text()+'\n'+marker)
    patch('function carKind34(id,x,z){','function carKind34(id,x,z){\n if(id===340034)return 4')
    patch('function carColor34(id,x,z,col){','function carColor34(id,x,z,col){\n if(id===340034)return superColours34[0]')
    patch(' function follow33(t,suv){',' let doorMark34\n function follow33(t,suv){')
    marker='  emit(base,t.x,t.y,t.z,t.a,t.col)'
    patch(marker,marker+"""
  if(t.rock34){
   if(!doorMark34){const M=mesh();superBadge34(M,4);superBadge34(M,4,true);doorMark34=M.finish()}
   emit(doorMark34,t.x,t.y,t.z,t.a,t.col)
  }""")
    patch(" if(btn.dataset.life){",""" if(btn.dataset.car){
   if(boardCar34(btn.dataset.car))try{history.replaceState(null,'','#car-'+btn.dataset.car)}catch{}
  }else if(btn.dataset.life){""")
    patch(" if(key.startsWith('life-')"," if(key.startsWith('car-')&&boardCar34(key.slice(4)))return\n if(key.startsWith('life-')")
    patch('function exitMode(){','function exitMode(){\n endDrive34()')
    patch('function tick(dt){','function tick(dt){\n if(motion&&focusCar?.manual34)steer34(focusCar,dt*rate)')
    patch('function followVehicle25(v,dt){',"""function followVehicle25(v,dt){
 if(v.rock34){
  if(!v.manual34)placeCar(v)
  if($('cockpit34').hidden)drivePanel34(v.manual34)
  return chaseRock34(v,dt)
 }""")
    patch("function rideTitle25(t,short=false){","""function rideTitle25(t,short=false){
 if(t.rock34)return short?'락로보틱스 람보르기니':(t.manual34?'락로보틱스 · 직접 운전':'락로보틱스 · 자동 추월')
 if(short&&!t.train&&!t.bus&&t.id!=null)return titles34[carKind34(t.id,t.x,t.z)]""")
    patch(" window.addEventListener('keyup',e=>held.delete(e.code))"," driveKeys34()\n window.addEventListener('keyup',e=>held.delete(e.code))")
    patch(" if(e.code==='Space'&&e.target.tagName", """ if(focusCar?.manual34&&!['INPUT','SELECT'].includes(e.target.tagName)){
  if(e.code==='Space'){held.add('Space');e.preventDefault();return}
  if(e.code==='KeyR'){resetDrive34();e.preventDefault();return}
  if(e.code==='KeyC'){$('rear34').onclick();e.preventDefault();return}
 }
 if(e.code==='Space'&&e.target.tagName""")
    patch(' if(showLand&&!eye?.life33&&',' if(showLand&&!focusCar?.rock34&&!eye?.life33&&')
    patch("max(0,dx*cos(t.a)+dz*sin(t.a))/r","(t.manual34?dx*cos(t.a)+dz*sin(t.a):max(0,dx*cos(t.a)+dz*sin(t.a)))/r")
    patch(" if($('guide').open||$('busDialog25')?.open)return"," if($('guide').open||$('busDialog25')?.open||focusCar?.rock34&&(e.ctrlKey||e.metaKey||e.altKey))return")
    return engine
