"""Reuse vehicle surfaces, optical tracking and timetable controls on Sokcho."""
from pathlib import Path
from . import vehicles25
import json

here=Path(__file__).parent


def once(src, a, b):
    if src.count(a)!=1:
        raise ValueError('Sokcho rides integration changed at '+a[:84])
    return src.replace(a,b)


def span(src, a, z, value):
    i=src.index(a)
    return once(src,src[i:src.index(z,i)],value)


def vehicles(src):
    # Sokcho uses 36-byte vertices in every pass. Keep its original building
    # writer and supply the matching 9-float stream for moving vehicles.
    src=once(src,'function carBody(t){','function carBody(t,parkedDetail=false){')
    src=once(src,'\n carBody(t)\n','\n carBody(t,staticPass&&!eye)\n')
    src=vehicles25.transform(src)
    src=once(src,'const fleet25=(()=>{','''const fleet25=(()=>{
 function reserveTriangles(n){
  if(ptr+n<=buf.length)return
  const next=new Float32Array(max(ptr+n,Math.ceil(buf.length*1.5)))
  next.set(buf);buf=next
 }
 function putVertex(x,y,z,nx,ny,nz,m,v){
  buf[ptr++]=x;buf[ptr++]=y;buf[ptr++]=z
  buf[ptr++]=nx;buf[ptr++]=ny;buf[ptr++]=nz
  buf[ptr++]=m;buf[ptr++]=v;buf[ptr++]=glow
 }''')
    # White base with teal or blue roof and shoulder, unrelated to the
    # Iksan tree livery. Operator assignment is illustrative.
    src=once(src,'d9dcd7 ff7b21 01835c 2866ac 182b44','eef1ee 009888 008673 2863ac 223f68')
    src=once(src,'lower=electric?blue:creamSilver','lower=creamSilver')
    src=once(src,'const roof=electric?navy:creamSilver,trim=electric?cyan:chrome',
             'const roof=electric?blue:orange,trim=electric?pale:ice')
    src=span(src,'   if(!electric){\n    // Rounded green tree silhouettes','   for(const x of [-3.267,3.193])', '''   side(s,1.22,-4.85,4.74,.946,1.088,body)
   side(s,1.222,-4.85,4.74,.923,.949,electric?navy:leaves)
   side(s,1.223,-4.844,4.75,.26,.36,body)
   for(const x of [-2.4,-2.068,-1.736])
    quad([x,.37,1.225*s],[x+.213,.37,1.225*s],[x+.59,.92,1.225*s],[x+.394,.92,1.225*s],o,body)
''')
    # Display the 마을 prefix so that 마을1-1 and 1-1 never look identical.
    src=once(src,"if(!/^[0-9-]{1,7}$/.test(text))return",
             "if(!/^(마을)?[0-9-]{1,5}$/.test(text))return")
    src=once(src,"   const one=text[i]==='1'", """   const one=text[i]==='1'
   const glyph=text[i]==='마'?[[0,1,3,1.9],[0,7,3,7.9],[0,1,.78,7.9],[2.3,1,3,7.9],[3.8,0,4.54,9],[4,4,5.5,4.9]]:
        text[i]==='을'?[[1,8,4,8.8],[1,6,4,6.8],[.52,6.4,1.3,8.5],[3.7,6.4,4.48,8.5],[0,4.8,5,5.48],[.4,3.5,4.65,4.13],[3.85,1.78,4.65,4.1],[.4,1.78,4.65,2.46],[.4,.13,1.16,2.4],[.4,.13,4.65,.76]]:null""")
    src=once(src,"j<(one?9:7);j++)if(j>=7||","j<(glyph?glyph.length:one?9:7);j++)if(glyph||j>=7||")
    src=once(src,'let [x,y,X,Y]=j===7?', 'let [x,y,X,Y]=glyph?glyph[j]:j===7?')
    return src


def services():
    # Shared position sampling, stop easing, hit geometry and follow camera.
    code=(here/'rides25.js').read_text()
    # Same number, different variants. Cycle through their first connected
    # portions at five-minute intervals, then offset downstream pieces.
    code=once(code,' const phases=new Map()',""" const phases=new Map(),variants25=new Map()
 lines25.sort((a,b)=>a.stops[0][3]-b.stops[0][3])
 for(const {no,id} of lines25){
  if(!variants25.has(no))variants25.set(no,new Set())
  variants25.get(no).add(id)
 }""")
    code=span(code,'  const phase=phases.get(', '  r.pool=[]', """  const ids=[...variants25.get(r.no)]
  r.interval25=gap25*ids.length
  r.phase=phases.get(r.id)??(hashUnit(hashText(r.no))-ids.indexOf(r.id))*gap25
  phases.set(r.id,r.phase-time-75)
""")
    code=once(code,'Math.ceil(time/gap25)','Math.ceil(time/r.interval25)')
    code=once(code,'period=r.pool.length*gap25','period=r.pool.length*r.interval25')
    code=once(code,'t.seq*gap25','t.seq*r.interval25')
    code=once(code,"if(t.bus)return t.routeNo25+'번 버스'", "if(t.bus)return t.routeNo25+'번 버스'+(t.r.partial?' · 주요 경유지':'')")
    code=once(code,'blue25:hashUnit(hashText(r.id)+j*73)<.28',
              "blue25:r.no==='7'||(r.no!=='1-1'&&hashUnit(hashText(r.id))<.46)")
    # busDeck25 may return a traffic route shared by cars. Never overwrite
    # its traffic ID with a raw centreline feature ID when crossing a join.
    code=once(code,'t.s=s;t.path.id=id;t.a=','t.s=s;t.a=')
    code=once(code,"t.y=altitude(x,z)+.034+(typeof overpassRise==='function'?overpassRise(x,z,id):0)",
             """t.path=busDeck25(id,x,z)
 t.y=altitude(x,z)+.034+deckLift(t.path,x,z)""")
    code=span(code,' if(v.train){','  const prevTime=v.elapsed',''' if(v.bus){
''')
    code=span(code,' }else if(v.pass){',' }else{\n  placeCar(v)',''' }else if(v.parking25){
  const q=v.parking25(simTime)
  if(q.phase==='away')return false
  Object.assign(v,q);v.y=altitude(v.x,v.z)+.035
''')
    code=span(code,' eye.y=v.pass?', '  max(altitude(eye.x,eye.z)', ' eye.y=')
    code=span(code,'function listLines25(){','function bindRides25(){',(here/'sokride25.js').read_text()+'\n')
    code=once(code,"'지도 운행 '+byNumber25.size+'개만'", "'탑승 가능 '+byNumber25.size+'개 번호만'")
    code=once(code,"(t.pass?'중앙지하차도':t.path.name||'승용차')","(t.path.name||'승용차')")
    code=once(code," if(t.train)return t.label+(short?'':' · '+t.track+'번 선로')\n",'')
    code=once(code,"(t.bus||t.train)","t.bus")
    code=once(code,"t.bus||t.train?1.66","t.bus?1.66")
    code=once(code,"const lift=v.train?3.25:v.bus","const lift=v.bus")
    code=once(code,"rideDist*(v.train?.35:.265)","rideDist*.265")
    # In this map each agency's variants can share a public number.
    for name in ['routes25','stops25','catalog']:
        records=json.loads((here/'soktransit25'/(name+'.json')).read_text())
        code=once(code,'INPUT_'+name,json.dumps(records,ensure_ascii=False,separators=(',',':')))
    return code


def transform(src):
    src=vehicles(src)
    def replace(a,b):
        nonlocal src
        src=once(src,a,b)
    replace('function trafficSetup(){',services()+'\nfunction trafficSetup(){')
    replace(' setupSignals();trafficSetup()', ''' setupSignals();trafficSetup()
 // Keep the base traffic random stream stable but remove its generic buses.
 for(const t of traffic)if(t.bus){t.bus=false;t.col=cars[t.id%cars.length];t.speed=10.9}''')
    replace('  if(!eye&&!t.walk&&scale>.85)carHits.push([x,y,t])',
            '  if(!t.walk)registerVehicle25(t,2.17,.89)')
    replace(' if(focusCar&&!focusCar.path.onScreen)processCar(focusCar)',
            ''' if(focusCar&&!focusCar.bus&&!focusCar.parking25&&!focusCar.path.onScreen)processCar(focusCar)
 buses25()''')
    replace('    carMesh({...car,y:altitude(car.x,car.z)+.035,id:82501+i,col:colors[i]})',
            '''    const visitor={...car,y:altitude(car.x,car.z)+.035,id:82501+i,col:colors[i],
     path:{name:titles[i]},parking25:now=>trip.at(now-start[i])}
    carMesh(visitor);registerVehicle25(visitor,2.17,.89)''')
    replace(' if(infillWest)tunnelCars(simTime)',' if(infillWest)tunnelCars(simTime)\n showHint25()')
    src=span(src,' let best=12,nearest\n for(let [u,v,t] of carHits)',' if(nearest){enterMode',' const nearest=nearVehicle25(x,y)?.t\n')
    replace("function enterMode(m,vehicle){","""function enterMode(m,vehicle){
 if(m==='ride'&&!vehicle){openBus25();return}
 clearHint25()""")
    src=span(src,'   let sorted=traffic.filter(t=>t.bus)','motion=true;syncMotion()', '''   focusCar=vehicle
   vehicleLook=0;rideDist=vehicle.bus?21:14;eye.e=.224;eye.zoom=1
   ''')
    src=span(src,'  let v=focusCar;placeCar(v)', ' }else{\n  let key=(k,a)', '''  if(!followVehicle25(focusCar,dt)){exitMode();flash('연결된 주행 구간이 끝났어요.');return}
''')
    replace("focusCar.path.name+'　'+(focusCar.bus?'버스':'차량')+' 추적 · '","rideTitle25(focusCar)+' · '")
    replace('cam.e=clamp(cam.e,.36,PI/2)','cam.e=clamp(cam.e,.065,PI/2)')
    replace('pitchMin=max(.35,floor(pitch*4)*.25)','pitchMin=max(.06,floor(pitch*4)*.25)')
    replace("mode==='ride'?.08:-1.13","mode==='ride'?.015:-1.13")
    replace('rideDist=clamp(rideDist/steps,7,72)','rideDist=clamp(rideDist/steps,focusCar.bus?10:6,85)')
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
    replace(" if(key==='seorak')", """
 if(key==='buses'){openBus25();return}
 if(key.startsWith('bus-')){
  let no=key.slice(4)
  try{no=decodeURIComponent(no)}catch{}
  if(startLine25(no))return
  openBus25();$('lineQ25').value=no;listLines25();return
 }
 if(key==='seorak')""")
    replace('  openingView();render()', '  bindRides25();openingView();render()')
    return src


def markup(src):
    style,body=(here/'rides25.html').read_text().split('<!--CONTROLS-->')
    body=once(body,'익산 시내버스','속초 시내·마을버스')
    body=span(body,'<p>','</p>', '<p>번호별로 5분마다 번갈아 모의 출발해요. 평일 배차표는 참고용이며 지도에 연결된 구간만 따라갈 수 있어요.')
    body=body.replace('노선 번호 또는 정류장','번호·정류장·운수사')
    style+="""
<style>
#busDialog25 article .lineInfo25 small{font-weight:500}
#busDialog25 article .lineInfo25 b{word-break:keep-all}
#busDialog25 h2{line-height:1.3}
#busDialog25 #found25{white-space:nowrap}
#busDialog25 .timetable25{margin:0 0 7px}
#busDialog25 section a{display:inline-block;padding:8px 0}
#busDialog25 .lineInfo25 span{line-height:1.35}
#busDialog25 details{border-top:1px solid #d5e0dd}
#busDialog25 summary{cursor:pointer;padding:10px 0;line-height:1.6}
#busDialog25 summary.available25{color:#14635a;font-weight:700}
#busDialog25 #lineRows25 details button{padding:8px 12px;border-radius:10px;text-align:left;display:block;margin-bottom:6px}
body.exploring #hud{max-width:calc(100vw - 36px);white-space:normal;word-break:keep-all}
</style>"""
    src=once(src,'</head>',style+'\n</head>')
    src=once(src,'<body data-place="sokcho">','<body data-place="sokcho">'+body)
    return once(src,'버스 추적<small>동해대로 따라가기','시내버스<small>노선 검색 · 따라가기')
