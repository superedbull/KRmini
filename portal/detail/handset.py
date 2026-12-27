"""Balance GPU memory and ambient motion without changing resolution mid-gesture."""
def transform(engine):
    def swap(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Mobile hook '+a[:55])
        engine=engine.replace(a,b)
    # The mesh writer uses 108 bytes/triangle. Size once, after detecting
    # instancing, to avoid a full-scene copy near the end of startup.
    iksan='function cityBuffer45()' in engine
    if iksan:
        swap('let buf=cityBuffer45(),ptr=', 'let buf,ptr=')
        swap('?4330000:4100000','?(gl?3420000:4420000):4100000')
    else:
        swap('let buf=new Float32Array(27*2160000),ptr=', 'let buf,ptr=')
    init='cityBuffer45()' if iksan else 'new Float32Array(27*(gl?1520000:2310000))'
    capacity=4420000 if iksan else 2310000
    swap('let width,heightPx,dpr,cam,', 'buf='+init+'\nlet width,heightPx,dpr,cam,')
    swap('if(!renderer){if(gl)grove(true);renderer=software();gl=null}',f'''if(!renderer){{
   if(gl){{
    if(buf.length<27*{capacity}){{
     const larger=new Float32Array(27*{capacity})
     larger.set(buf.subarray(0,ptr));buf=larger
    }}
    grove(true)
   }}
   renderer=software();gl=null
  }}''')
    swap("function makeGL(){", PROFILE+"\nfunction makeGL(){")
    swap('width<700?2048:4096','compactGPU?(smallGPU?1536:2048):4096')
    if 'extendedBoards=' in engine:swap('extendedBoards=width>=1024&&','extendedBoards=!compactGPU&&width>=1024&&')
    swap(' const maxAniso=an?min(8,g.getParameter',' const maxAniso=an?min(compactGPU?4:8,g.getParameter')
    swap(" if(testMode===\"fhd\"){width=1920;heightPx=1080;dpr=1}", """ if(compactGPU)dpr=phoneRatio(width,heightPx,dpr,!!gl)
 if(testMode==="fhd"){width=1920;heightPx=1080;dpr=1}""")
    # The ambient layer only advances at 30 fps when the camera is idle.
    # Interactive events set dirty immediately. Do not delay these frames.
    swap(" if(!document.hidden&&(dirty||motion&&(gl||t-renderAt>=80)&&!$('guide').open)){",""" const animateNow=gl?(!compactGPU||isInteracting()||t-renderAt>=31):t-renderAt>=80
 if(!document.hidden&&(dirty||motion&&animateNow&&!$('guide').open)){""")
    swap("let lastTime=0,renderAt=0","""let lastTime=0,renderAt=0
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){lastTime=performance.now();dirty=true}
})""")
    swap("  sky1=blend([42,45,57],[197,206,208],day)\n  sky2=blend([61,61,74],[247,243,238],day)", """  sky1=blend(blend([32,40,61],[188,207,215],day),[166,159,180],dusk*.59)
  sky2=blend(blend([61,63,83],[246,244,237],day),[254,188,143],dusk*.67)""")
    # Vary crown spread and tip on the colour and shadow passes identically,
    # reusing existing instanced vertices instead of attaching more meshes.
    a="if(lmeta.x>1.5)wp=instPosR.xyz+vec3(rxz.x*r,(1.83+lpos.y)*r,rxz.y*r);"
    assert engine.count(a)==2
    engine=engine.replace(a,"""if(lmeta.x>1.5){
  float seed=fract(instRotMat.x*23.717);
  float breadth=mix(.89,1.17,seed);
  vec2 tip=vec2(sn,cs)*max(lpos.y,0.)*.23;
  vec2 crown=rxz*breadth+tip;
  wp=instPosR.xyz+vec3(crown.x*r,(1.83+lpos.y*(1.13-.26*seed))*r,crown.y*r);
 }""")
    return engine

PROFILE=r"""
// Stable across portrait/landscape. Avoid unnecessary 4K shadow and atlas
// allocations on rotated handsets and high-density touch screens.
const compactGPU=matchMedia('(pointer:coarse)').matches||min(innerWidth,innerHeight)<700
const smallGPU=compactGPU&&((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4)
function phoneRatio(w,h,requested,accelerated){
 const area=accelerated?(smallGPU?1270000:2210000):(smallGPU?680000:1160000)
 return min(requested,sqrt(area/max(1,w*h)),accelerated?(smallGPU?2:2.55):1.52)
}
"""
