"""Add public line itineraries, an accelerated service clock, and pointer tracking."""
from pathlib import Path
import json

here = Path(__file__).parent
data = here/'transit25'


def transform(engine):
    def replace(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Iksan rides hook '+a[:70])
        engine=engine.replace(a,b)
    def section(start,end,new):
        a=engine.index(start)
        b=engine.index(end,a)
        replace(engine[a:b],new)

    # Preserve the v24 PRNG sequence for walking and car traffic. Retire
    # the old six stand-ins once road-specific phase corrections finish.
    replace(" if(typeof bindGunikTraffic79==='function')bindGunikTraffic79()",
            """ if(typeof bindGunikTraffic79==='function')bindGunikTraffic79()
 for(const t of traffic)if(t.bus){t.bus=false;t.col=cars[t.id%cars.length];t.speed=10.9}""")
    code=Path(__file__).with_suffix('.js').read_text()
    for name in ['routes25','stops25','catalog']:
        code=code.replace('INPUT_'+name,(data/(name+'.json')).read_text().strip())
    replace('function trafficSetup(){',code+'\nfunction trafficSetup(){')
    replace('  if(!eye&&!t.walk&&scale>.85)carHits.push([x,y,t])',
            '  if(!t.walk)registerVehicle25(t,2.17,.89)')
    replace(' scenery()\n lampAnimation()', ' buses25()\n scenery()\n lampAnimation()')
    replace(' if(infillWest)tunnelCars(simTime)',' if(infillWest)tunnelCars(simTime)\n showHint25()')
    replace('  if(service.fast)ktxCar(service.r,u,n,pose)',"""  if(mode!=='ride'&&showObject(x,z,18))registerVehicle25({train:id,n,x,y,z,a,label,track:service.track},9.9,2.1)
  if(service.fast)ktxCar(service.r,u,n,pose)""")
    replace('  carMesh({x,y,z,slope,id:65600+j,a:q.a+(d>0?0:PI),col:cars[(j*5+4+d)%cars.length]})',
            '''  const t={x,y,z,slope,id:65600+j,a:q.a+(d>0?0:PI),col:cars[(j*5+4+d)%cars.length],pass:d,j,s}
  carMesh(t);registerVehicle25(t,2.17,.89)''')
    section(' let best=12,nearest\n for(let [u,v,t] of carHits)', ' if(nearest){enterMode', ' const nearest=nearVehicle25(x,y)?.t\n')
    replace("function enterMode(m,vehicle){","""function enterMode(m,vehicle){
 if(m==='ride'&&!vehicle){openBus25();return}
 clearHint25()""")
    section('   let sorted=traffic.filter(t=>t.bus)', 'motion=true;syncMotion()', '''   focusCar=vehicle
   vehicleLook=0;rideDist=vehicle.train?39:vehicle.bus?21:14;eye.e=vehicle.train?.33:.224;eye.zoom=1
   ''')
    section('  let v=focusCar,prev79=v.s;placeCar(v)', ' }else{\n  let key=(k,a)', '''  if(!followVehicle25(focusCar,dt)){exitMode();flash('지도에 연결된 운행 구간이 끝났어요.');return}
''')
    replace("focusCar.path.name+'　'+(focusCar.bus?'버스':'차량')+' 추적 · '","rideTitle25(focusCar)+' · '")
    replace('cam.e=clamp(cam.e,.36,PI/2)','cam.e=clamp(cam.e,.065,PI/2)')
    replace('pitchMin=max(.35,floor(pitch*4)*.25)','pitchMin=max(.06,floor(pitch*4)*.25)')
    replace("mode==='ride'?.08:-1.13","mode==='ride'?.015:-1.13")
    replace('rideDist=clamp(rideDist/steps,7,72)','rideDist=clamp(rideDist/steps,focusCar.train?20:focusCar.bus?10:6,85)')
    replace('overlay.onpointerdown=e=>{', '''overlay.onpointerleave=clearHint25
overlay.onpointerdown=e=>{
 const {clientX:x,clientY:y}=e
 pickedRide25=!hits.some(h=>inBox(x,y,h))&&nearVehicle25(x,y,e.pointerType==='touch'?8:0)?.t
 clearHint25()''')
    replace("if(!p){overlay.style.cursor=hits.some(h=>inBox(x,y,h))?'pointer':'grab';return}",
            "if(!p){hoverPt25=e.pointerType==='touch'?null:[x,y];showHint25();return}")
    replace(" if(!wasMoved&&!turning&&!pointers.size){\n  if(eye)", """ if(!wasMoved&&!turning&&!pointers.size){
  if(pickedRide25){enterMode('ride',pickedRide25);pickedRide25=null;return}
  if(eye)""")
    replace(" if($('guide').open)return"," if($('guide').open||$('busDialog25')?.open)return")
    replace(" const key=location.hash.slice(1)\n if(key==='baesan-cherry')", """ const key=location.hash.slice(1)
 if(key==='buses'){openBus25();return}
 if(key.startsWith('bus-')&&startLine25(key.slice(4)))return
 if(key==='baesan-cherry')""")
    replace('  openingView();bindTerrain22();render()', '  bindRides25();openingView();bindTerrain22();render()')
    return engine


def markup(src):
    form=(here/'rides25.html').read_text()
    style,body=form.split('<!--CONTROLS-->')
    return (src.replace('<style>\n#relief22',style+'\n<style>\n#relief22')
            .replace('<div id="relief22"',body+'\n<div id="relief22"')
            .replace('버스 추적<small>무왕로 따라가기','시내버스<small>노선 검색 · 따라가기'))
