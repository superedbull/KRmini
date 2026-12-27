"""Adapt the exported map engine at stable integration points, retaining the original map data."""
import re

# Frame the *actual* projection of the map. The Iksan footprint includes irregular wings.
CAMERA="""let boardCache
function fullCam(){
 if(!boardCache||boardCache.width!==width||boardCache.height!==heightPx){
  const a=.49,e=.89, cs=cos(a),sn=sin(a)
  const U=perimeter.map(([x,z])=>x*cs+z*sn),V=perimeter.map(([x,z])=>z*cs-x*sn)
  const u=(min(...U)+max(...U))/2,v=(min(...V)+max(...V))/2
  const w=max(...U)-min(...U),h=(max(...V)-min(...V))*sin(e)
  const k=min((width*.926)/w,max(132,heightPx-(heightPx<520?124:off()?284:269))/(h+100))
  boardCache={width,heightPx,cam:{a,e,k,x:cs*u-sn*v,z:sn*u+cs*v,px:0,py:0,lift:0}}
 }
 return {...boardCache.cam}
}"""
# Extra dong are derived from actual lots inside the rendered footprint. Keep pre-defined cameras first.
AREAS=r"""const mkCenters=new Map()
function mkAreas(){
 if(!['iksan','sokcho'].includes(document.body.dataset.place))return
 const lots=new Map()
 for(let i=0;i<D.buildings.length;i++){
  const b=D.buildings[i],name=String(b?.[14]||'').match(/^([가-힣]+동)(?:\d+가)?(?:\s|$)/)?.[1]
  if(!name||retiredParts.has(i)||!inIksan(b[2],b[3]))continue
  if(!lots.has(name))lots.set(name,[])
  lots.get(name).push(b)
 }
 for(const [name,rows] of lots){
  if(rows.length<12)continue
  // Snap to an existing building near the middle rather than open on an unbuilt parcel.
  const median=j=>rows.map(r=>r[j]).sort((a,b)=>a-b)[rows.length>>1]
  const x=median(2),z=median(3),d=b=>(b[2]-x)**2+(b[3]-z)**2
  const b=rows.reduce((p,q)=>d(q)<d(p)?q:p)
  mkCenters.set(name,[b[2],b[3]])
 }
}
function mkCamera(town){
 const p=mkCenters.get(town)
 if(!p)return null
 return {x:p[0],z:p[1],a:.15,e:.83,k:calcScale(off()?680:1110)}
}
"""
def adapt(name,src,engine):
    def sub(before,after):
        nonlocal engine
        if engine.count(before)!=1:
            raise ValueError((name,before[:46],engine.count(before)))
        engine=engine.replace(before,after)
    def line(fragment,after):
        match=re.search(r'(?m)^ *'+re.escape(fragment)+r'.*$',engine)
        assert match,(name,fragment)
        sub(match.group(0),after)
    src=src.replace('</head>','<link rel="stylesheet" href="../assets/city.css">\n</head>')
    src=src.replace('min="300" max="1380" step="10"','min="0" max="1440" step="1"')
    src=src.replace('미니 간성 · 동네 산책','고성 · 간성').replace('미니 거진 · 동네 산책','고성 · 거진').replace('미니 용대 · 동네 산책','인제 · 용대').replace('미니 하조대 · 동네 산책','양양 · 하조대')
    src=re.sub(r'<title>미니 (.*?) · 동네 산책</title>',r'<title>\1 · 미니 코리아</title>',src)
    src=src.replace('content="#09685d"','content="#c8d0d0"')
    line('function fullCam(){',CAMERA)
    sub('max(.025,fullCam().k*.7)','max(.004,fullCam().k*.7)')
    sub('return [0,off()?30:0]','return [0,heightPx<520?0:(off()?-12:-8)]')
    line('if(overview&&drawer.hidden)cam.py+=','')
    sub("function openingView(){\n const key=location.hash.slice(1)","""function openingView(){
 const key=location.hash.slice(1)
 if(!key&&!testing){
  overview=true;move=null;cam=fullCam();limit();prepareCamera();dirty=true
  window.cityUI.select('전체');return
 }""")
    sub("function resetTowns(town=''){",AREAS+"""function resetTowns(town=''){
 $('hops').hidden=true
 window.cityUI.select(town)""")
    sub('ptr=0;openingView();render()',"""ptr=0;mkAreas()
  window.cityUI.bind([...mkCenters.keys()],resetTowns)
  openingView();render()""")
    if name=='iksan':
        sub('}:overview?fullCam():homeCam())','}:mkCamera(town)||(overview?fullCam():homeCam()))')
        sub('activeTown===menuRows86[i][2]',"activeTown===(menuRows86[i][2]||'').replace(/\\d+가$/,'')")
        sub("world.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false})","world.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false})")
        line("if(gl){if(!back.hidden)back.hidden=true;return}","")
        line("G.depthMask(false);G.bindVertexArray(skyVAO);","   // The overview shadow and sky are composited on the backing canvas.")
    else:
        sub('if(!p){fly(overview?fullCam():homeCam());return}', 'if(!p){fly(mkCamera(town)||(overview?fullCam():homeCam()));return}')
    # The scenery has its own lighting, the surface under the model is neutral.
    sub('return {day,dusk,sky1,sky2,sun:',"""if(!eye){
  sky1=blend([42,45,57],[197,206,208],day)
  sky2=blend([61,61,74],[247,243,238],day)
 }
 return {day,dusk,sky1,sky2,sun:""")
    sub("bg.strokeStyle='#183f4426';bg.lineWidth=24;bg.stroke()\n bg.strokeStyle='#183f4438';bg.lineWidth=11;bg.stroke()\n bg.fillStyle='#23496342';bg.fill()", """bg.save()
 bg.shadowColor='rgba(26,25,26,.47)';bg.shadowBlur=dpr*min(18,width*.024);bg.shadowOffsetY=dpr*5
 bg.fillStyle='#494341';bg.fill();bg.restore()""")
    # A consistent cutaway depth at the overview scale, also in camera exports.
    sub('function baseMap(L){',"""function boardDepth(){return max(68,hypot(D.w,D.h)*.055)}
function baseMap(L){""")
    sub("project(u,-45,v)", "project(u,-boardDepth(),v)")
    sub("join(edge.map(([x,y,z])=>[x,-22,z]),edge,stone)","""const slab=boardDepth()
 const lower=ratio=>edge.map(([x,y,z])=>[x,-ratio*slab,z])
 join(lower(.12),edge,stone)
 join(lower(.77),lower(.12),swatch('996e52'))""")
    sub('join(edge.map(([x,y,z])=>[x,-31,z]),edge.map(([x,y,z])=>[x,-22,z]),slate)',"join(lower(1),lower(.77),swatch('333c41'))")
    sub("$('time').value=minutes;", """$('time').value=minutes;$('time').setAttribute('aria-valuetext',$('clock').textContent)
 document.body.classList.toggle('night-ui',minutes<345||minutes>1120);""")
    # Avoid hundreds of overlapping labels while the full model is in frame.
    sub('if(showLand&&mode', 'if(showLand&&(eye||scale>.145)&&mode')
    sub("header .head,header .towns,#side,#transport,#light,#dock","#city-top,#town-strip,#side,#transport,#light,#city-tools,#dock")
    line("flash(off()?'화면을 밀어 이동", "")
    line("document.querySelectorAll('[data-town]').forEach(el=>el.classList.toggle", " if(activeTown)window.cityUI.select(activeTown)")
    # Use wall time for a full 24h day. Manual changes re-anchor playback.
    line("$('sweep').onclick=", """ $('sweep').onclick=()=>{
  sunLoop=!sunLoop;sunPos=minutes
  $('sweep').setAttribute('aria-pressed',String(sunLoop))
  $('sweep').setAttribute('aria-label',sunLoop?'시간 정지':'하루 재생')
 }""")
    line('if(sunLoop){let n=', """  if(sunLoop){
   sunPos=(sunPos+min(1,max(0,t-lastTime)/1000)*24/Number($('day-length').value))%1440
   if(floor(sunPos)!==minutes)timeSet(floor(sunPos))
  }""")
    sub("$('time').oninput=e=>timeSet(+e.target.value)", "$('time').oninput=e=>{sunPos=+e.target.value;timeSet(sunPos)}")
    sub("$('night').onclick=()=>timeSet(minutes>=1120?870:1250)","$('night').onclick=()=>{sunPos=(minutes>=1120||minutes<300)?870:1250;timeSet(sunPos)}")
    sub("$('night').textContent=minutes>=1120?", "$('night').textContent=(minutes>=1120||minutes<300)?")
    sub("$('motion').textContent=motion?'정지':'재생'", """$('motion').setAttribute('aria-pressed',String(motion))
 $('motion').setAttribute('aria-label',motion?'교통 정지':'교통 재생')""")
    return src,engine
