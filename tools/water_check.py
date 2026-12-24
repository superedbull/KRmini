"""Reproducible off-screen WebGL material comparison, not a browser FPS test.
Run node build.cjs in web/ first. Pass the v38 engine.js as the first argument.
Windows, Python 3.11+, PySide6, NumPy, Shapely 2 and a driver supporting
GL_ARB_ES3_compatibility, GL_TIMESTAMP. Never converts ES source to desktop GLSL.
"""
from pathlib import Path
import sys, subprocess, json, ctypes as C, re, base64, math, hashlib
import numpy as np
import shapely as sh
from PySide6.QtGui import QSurfaceFormat, QOpenGLContext, QOffscreenSurface, QGuiApplication

root = Path(__file__).resolve().parents[1]
args = [v for v in sys.argv[1:] if v!='--views']
before = Path(args[0]) if args else root/'build/v38-stable/engine.js'
if '--views' in sys.argv and not (before.parent/'dist/index.html').is_file():
    raise SystemExit('The static views require a v38 checkout with dist/index.html. Pass its engine.js path.')
after = root/'web/engine.js'
current = after.read_text(encoding='utf8')
if before.exists() or args:
    baseline = before.read_text(encoding='utf8')
else:
    # The temporary v38 build is not part of the public repository. Restore
    # its water block only. Refuse a comparison if either shader has drifted.
    old = """  // Vector water fills reserve a deep cyan hue. Compute ripples in world
  // metres and fade subpixel waves to avoid distant shimmer.
  float waveScale=length(fwidth(wp.xz));
  if(sampleColor.r<.289 && sampleColor.b-sampleColor.r>.153 && sampleColor.g-sampleColor.r>.121 && sampleColor.b>=sampleColor.g){
   vec2 xy=wp.xz;
   float q=sin(dot(xy,vec2(.39,.85))+waterClock*.76)+.58*sin(dot(xy,vec2(-1.09,.35))-waterClock*.91);
   float r=sin(xy.y*5.7+xy.x*.84+q*1.8+waterClock*1.71);
   float f=sin(xy.y*16.2+xy.x*2.31-q*2.15-waterClock*2.1);
   float glint=.047*r*(1.-smoothstep(.11,.76,waveScale))+.026*f*(1.-smoothstep(.025,.28,waveScale));
   float sky=pow(clamp(1.-abs(V.y),0.,1.),2.);
   sampleColor=mix(sampleColor,vec3(.62,.785,.83),.09+.5*sky)+vec3(.76,.95,1.)*(glint+.013*q);
   sampleColor+=vec3(.35,.32,.25)*smoothstep(.045,.072,glint);
  }
"""
    start = current.index('  // Short reflected rays')
    baseline = current[:start]+old+current[current.index('  float plant=', start):]
    baseline = baseline.replace(' uniform vec3 sun;\n uniform highp sampler2D shoreAtlas;\n','')
    stages = re.findall('const (?:vs|fs)=.(#version 300 es.+?)'+chr(96), baseline, re.S)
    digest = hashlib.sha256(''.join(stages).encode()).hexdigest()
    if digest != 'addeb390574d462847d0021d553697bc72640ac8e9d7449e146642314892cd9c':
        raise ValueError('Provide the original v38 engine.js for the baseline')
sources = [baseline, current]
assert 'shoreAtlas' not in sources[0] and 'shoreAtlas' in sources[1]

# Use the actual city initialization and reflection field, not a random map.
node = r"""
const io=require('fs'),src=io.readFileSync('check-render.cjs','utf8')
const test=String.raw`
 ;{resize();city()
 const now=performance.now(),atlas=waterfrontAtlas(),elapsed=performance.now()-now
 const sites=[
  ['land',-957,3773,520,424,[],0],
  ['Yucheon',-957,3773,520,424,marsh,0],
  ['Sudeok',-2686,-835,176,119,waterLots.filter(a=>withinRing(a,-2686,-835)),0],
  ['Dongcheon',-1574,3650,210,110,[waterfront],15.8]
 ]
 console.log(JSON.stringify({sites:sites.map(([n,x,z,...rest])=>[n,x,z,...rest,altitude(x,z)]),
   w:atlas.width,h:atlas.height,ms:elapsed,data:Buffer.from(atlas.pixels).toString("base64")}))}
`
eval(src.slice(0,src.indexOf("const check=String.raw"))+"const check="+JSON.stringify(test)+";"+src.slice(src.lastIndexOf("try{eval(")))
"""
data = json.loads(subprocess.check_output(['node', '-'], input=node.encode(), cwd=root/'web').splitlines()[-1])
atlas = np.frombuffer(base64.b64decode(data.pop('data')), np.uint8).reshape(data['h'],data['w'],2)
stats = {'atlas_bytes': atlas.nbytes, 'atlas_build_ms': round(data['ms'],3)}
app = QGuiApplication([])
fmt = QSurfaceFormat()
fmt.setRenderableType(QSurfaceFormat.OpenGL)
fmt.setVersion(4,3)
ctx = QOpenGLContext()
ctx.setFormat(fmt)
assert ctx.create()
surf = QOffscreenSurface()
surf.setFormat(ctx.format())
surf.create()
assert ctx.makeCurrent(surf)
stats.update(gpu=ctx.functions().glGetString(0x1F01), gl=ctx.functions().glGetString(0x1F02))


def gl(name, restype, *args):
    address = ctx.getProcAddress(('gl'+name).encode())
    if not address:
        raise RuntimeError(name)
    return C.WINFUNCTYPE(restype, *args)(int(address))


i, u, p, f, c = C.c_int, C.c_uint, C.c_void_p, C.c_float, C.c_char_p


def make_program(s):
    program = gl('CreateProgram',u)()
    digest = hashlib.sha256()
    for kind, code in [('vs',0x8B31), ('fs',0x8B30)]:
        raw = re.search('const '+kind+'=.(#version 300 es.+?)'+chr(96),s,re.S)[1].encode()
        digest.update(raw)
        shader = gl('CreateShader',u,u)(code)
        gl('ShaderSource',None,u,i,p,p)(shader,1,C.byref(c(raw)),None)
        gl('CompileShader',None,u)(shader)
        ok, log = i(), C.create_string_buffer(4096)
        gl('GetShaderiv',None,u,u,p)(shader,0x8B81,C.byref(ok))
        gl('GetShaderInfoLog',None,u,i,p,p)(shader,len(log),None,log)
        assert ok.value, log.value
        gl('AttachShader',None,u,u)(program,shader)
    gl('LinkProgram',None,u)(program)
    gl('GetProgramiv',None,u,u,p)(program,0x8B82,C.byref(ok))
    gl('GetProgramInfoLog',None,u,i,p,p)(program,len(log),None,log)
    assert ok.value, log.value
    stats.setdefault('shader_hashes',[]).append(digest.hexdigest())
    return program


def handle(kind):
    h=u()
    gl('Gen'+kind,None,i,p)(1,C.byref(h))
    return h.value


bind_tex = gl('BindTexture',None,u,u)
target = 0x0DE1


def texture(unit,a,internal=0x8058,external=0x1908,kind=0x1401):
    gl('ActiveTexture',None,u)(0x84c0+unit)
    t=handle('Textures')
    bind_tex(target,t)
    gl('TexImage2D',None,u,i,i,i,i,i,u,u,p)(target,0,internal,a.shape[1],a.shape[0],0,external,kind,a.ctypes.data)
    param=gl('TexParameteri',None,u,u,i)
    for k in [0x2800,0x2801]:
        param(target,k,0x2600)
    if unit==0:
        param(target,0x884c,0x884e)
    return t


W,H=1920,1080
programs=[make_program(s) for s in sources]
gl('BindVertexArray',None,u)(handle('VertexArrays'))
gl('BindBuffer',None,u,u)(0x8892,handle('Buffers'))
for k in range(3):
    gl('EnableVertexAttribArray',None,u)(k)
    gl('VertexAttribPointer',None,u,i,u,u,i,p)(k,3,0x1406,0,36,12*k)
gl('BindFramebuffer',None,u,u)(0x8D40,handle('Framebuffers'))
color=texture(8,np.zeros((H,W,4),np.uint8))
gl('FramebufferTexture2D',None,u,u,u,u,i)(0x8D40,0x8ce0,target,color,0)
assert gl('CheckFramebufferStatus',u,u)(0x8D40)==0x8cd5
gl('Viewport',None,i,i,i,i)(0,0,W,H)
texture(0,np.full((128,128),65535,np.uint16),0x81A5,0x1902,0x1403)
texture(1,np.full((1,1,4),255,np.uint8))
texture(7,atlas,0x822B,0x8227)
empty=atlas.copy()
# Clear only geometry. Preserve address table and channel wave vectors.
empty[empty[:,:,1]>=140]=0
texture(9,empty,0x822B,0x8227)
use=gl('UseProgram',None,u)
draw=gl('DrawArrays',None,u,i,i)
sample=gl('QueryCounter',None,u,u)
get=gl('GetQueryObjectui64v',None,u,u,p)
query=[handle('Queries') for _ in range(2)]
uniform=gl('GetUniformLocation',i,u,c)
seti=gl('Uniform1i',None,i,i)
setf=gl('Uniform1f',None,i,f)
set3=gl('Uniform3f',None,i,f,f,f)
error=gl('GetError',u)
assert error()==0


def draw_time():
    sample(query[0],0x8E28)
    draw(4,0,6)
    sample(query[1],0x8E28)
    a,b=C.c_ulonglong(),C.c_ulonglong()
    get(query[0],0x8866,C.byref(a))
    get(query[1],0x8866,C.byref(b))
    assert b.value>a.value and not error()
    return (b.value-a.value)/1e6


def capture():
    a=np.empty((H,W,4),np.uint8)
    draw(4,0,6)
    gl('ReadPixels',None,i,i,i,i,u,u,p)(0,0,W,H,0x1908,0x1401,a.ctypes.data)
    assert not error() and a[:,:,0].max()>80 and a[:,:,3].min()==255
    return a


def render_views():
    # The source and the current build export their own static geometry.
    # The scene stays inside the wetland and uses no photo layers or logos.
    from PySide6.QtGui import QColor, QPainter, QPen, QImage, QPainterPath
    from PySide6.QtCore import Qt

    def export(folder):
        snippet=r"""
        ;{
          resize();city()
          width=1920;heightPx=1080
          cam={x:-1037,z:3793,k:1920/91,px:0,py:125,a:.88,e:.48}
          prepareCamera()
          const rows=[],g={arc(x,z,r){this.circle=[x,z,r]},beginPath(){},fill(){rows.push([this.circle,-1,this.fillStyle])}}
          const x=cam.x,z=cam.z,m=174
          riverGround(g,b=>b.x<x+m&&b.u>x-m&&b.z<z+m&&b.v>z-m,(a,w,c,f)=>rows.push([a,w,c,!!f]),scale,false)
          let dst=0
          for(let j=0;j<ptr;j+=27){
           if(Math.abs(buf[j]-x)>m||Math.abs(buf[j+2]-z)>m)continue
           buf.copyWithin(dst,j,j+27);dst+=27
          }
          const palette=new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255]))
          const t=Buffer.from(buf.buffer,0,dst*4)
          console.log(JSON.stringify({rows,x,z,palette:Buffer.from(palette).toString('base64'),
           view:Array.from(view),L:daylight(),eye:[-si*cp,sp,co*cp],data:t.toString('base64')}))
        }
        """
        js=node.split('const test=')[0]+'const test='+json.dumps(snippet)+';\n'+node[node.rindex('eval(src.slice'):]
        m=json.loads(subprocess.check_output(['node','-'],input=js.encode(),cwd=folder).splitlines()[-1])
        html=(folder/'dist/index.html').read_text(encoding='utf8')
        stages=re.findall('const (?:vs|fs)=.(#version 300 es.+?)'+chr(96),html,re.S)
        assert hashlib.sha256(''.join(stages).encode()).hexdigest() in stats['shader_hashes']
        return m

    def wetland(m):
        # Replay only riverGround polygon, stroke and circle commands. The
        # identical offscreen view does not use other remote or raster basemaps.
        img=QImage(3072,3072,QImage.Format.Format_RGBA8888)
        img.fill(QColor('#799b65'))
        g=QPainter(img)
        g.setRenderHint(QPainter.RenderHint.Antialiasing)
        g.scale(16,16)
        g.translate(96-m['x'],96-m['z'])
        for cmd in m['rows']:
            a,w,col,*fill=cmd
            color=QColor(col if len(col)==7 else '#'+col[-2:]+col[1:7])
            path=QPainterPath()
            if w<0:
                x,z,r=a
                path.addEllipse(x-r,z-r,2*r,2*r)
            else:
                path.moveTo(*a[:2])
                for j in range(2,len(a),2):
                    path.lineTo(*a[j:j+2])
            if w<=0 or any(fill):
                g.fillPath(path,color)
            else:
                pen=QPen(color)
                pen.setWidthF(w)
                pen.setCapStyle(Qt.PenCapStyle.RoundCap)
                pen.setJoinStyle(Qt.PenJoinStyle.RoundJoin)
                g.strokePath(path,pen)
        g.end()
        return np.frombuffer(img.constBits(),np.uint8).reshape(3072,3072,4).copy()

    bind=gl('BindFramebuffer',None,u,u)
    attach=gl('FramebufferTexture2D',None,u,u,u,u,i)
    viewport=gl('Viewport',None,i,i,i,i)
    put=gl('UniformMatrix4fv',None,i,i,u,p)
    clear=gl('Clear',None,u)
    gl('Enable',None,u)(0x0b71)
    gl('DepthFunc',None,u)(0x203)
    target=0x8d40
    fb=i()
    gl('GetIntegerv',None,u,p)(0x8ca6,C.byref(fb))
    renderdepth=texture(10,np.full((H,W),4294967295,np.uint32),0x81a6,0x1902,0x1405)
    attach(target,0x8d00,0x0de1,renderdepth,0)
    assert gl('CheckFramebufferStatus',u,u)(target)==0x8cd5
    shadow=handle('Framebuffers')
    bind(target,shadow)
    res=2048
    depth=texture(0,np.full((res,res),4294967295,np.uint32),0x81a6,0x1902,0x1405)
    attach(target,0x8d00,0x0de1,depth,0)
    gl('DrawBuffer',None,u)(0)
    gl('ReadBuffer',None,u)(0)
    assert gl('CheckFramebufferStatus',u,u)(target)==0x8cd5
    shaders=re.search("shadow=program\\('(.+?)','(.+?)'\\)",sources[0]).groups()
    depth_program=make_program(''.join('const '+k+'='+chr(96)+v.replace('\\n','\n')+chr(96) for k,v in zip(['vs','fs'],shaders)))
    output=root/'docs'
    output.mkdir(exist_ok=True)
    for version,tag in enumerate(['v38','water']):
        m=export([before.parent,root/'web'][version])
        mtx=np.array(m['view'],np.float32)
        if not version:
            original=mtx
        else:
            assert np.array_equal(original,mtx)
        coords=np.frombuffer(base64.b64decode(m['data']),np.float32)
        palette=np.frombuffer(base64.b64decode(m['palette']),np.uint8).reshape(1,-1,4)
        texture(1,palette)
        texture(2,wetland(m))
        for q in [0x2800,0x2801]:
            gl('TexParameteri',None,u,u,i)(0x0de1,q,0x2601)
        gl('BufferData',None,u,C.c_ssize_t,p,u)(0x8892,coords.nbytes,coords.ctypes.data,0x88E4)
        x,y,z=m['L']['sun']
        r=math.hypot(x,z)
        cx,cz=m['x'],m['z']
        s,j=1/120,1/3600
        light=np.array([z/r*s,-x*y/r*s,-x*j,0,0,r*s,-y*j,0,-x/r*s,-z*y/r*s,-z*j,0,
                        (-z*cx+x*cz)*s/r,(x*cx+z*cz)*y/r*s,0,1],np.float32)
        bind(target,shadow)
        viewport(0,0,res,res)
        use(depth_program)
        clear(0x0100)
        put(uniform(depth_program,b'light'),1,0,light.ctypes.data)
        draw(4,0,coords.size//9)
        assert not error()
        bind(target,fb.value)
        viewport(0,0,W,H)
        program=programs[version]
        use(program)
        clear(0x4100)
        def loc(key):return uniform(program,key.encode())
        for k,v in [('depthMap',0),('palette',1),('ground',2),('localMap',2),('artwork',2),('shoreAtlas',7)]:
            seti(loc(k),v)
        setf(loc('day'),m['L']['day'])
        setf(loc('waterClock'),17.25)
        setf(loc('stepSize'),.63/res)
        setf(loc('zoom'),1920/91)
        set3(loc('sun'),x,y,z)
        set3(loc('fogColor'),*(v/255 for v in m['L']['sky2']))
        set3(loc('eyeVector'),*m['eye'])
        gl('Uniform4f',None,i,f,f,f,f)(loc('bounds'),cx-96,cz-96,192,192)
        put(loc('view'),1,0,mtx.ctypes.data)
        put(loc('light'),1,0,light.ctypes.data)
        draw(4,0,coords.size//9)
        # Read the central 960 x 540 directly. No interpolation or retouching.
        shot=np.empty((540,960,4),np.uint8)
        gl('ReadPixels',None,i,i,i,i,u,u,p)(480,270,960,540,0x1908,0x1401,shot.ctypes.data)
        assert error()==0 and shot[:,:,3].min()==255
        top_down=np.ascontiguousarray(shot[::-1])
        image=QImage(top_down.data,960,540,3840,QImage.Format.Format_RGBA8888)
        dest=output/('yucheon-'+tag+'.png')
        assert image.save(str(dest))
        print(dest.name,coords.size//27,'triangles',dest.stat().st_size,'bytes')


if '--views' in sys.argv:
    render_views()
    ctx.doneCurrent()
    sys.exit(0)

for name,x,z,w,h,paths,river,level in data['sites']:
    tex=np.empty((H,W,4),np.uint8)
    tex[:]=[134,161,108,255]
    mask=np.zeros((H,W),bool)
    for path in paths:
        xy=np.array(path).reshape(-1,2)
        g=sh.LineString(xy).buffer(river/2) if river else sh.Polygon(xy).buffer(0)
        sh.prepare(g)
        mask |= sh.contains_xy(g,x-w/2+(np.arange(W)+.5)*w/W,z-h/2+(np.arange(H)[:,None]+.5)*h/H)
    if paths:
        tex[mask]=[50,104 if river else 109,120 if river else 122,255]
    assert mask.any() or name=='land'
    texture(2,tex)
    verts=np.array([[x+sx*w/2,level,z+sz*h/2,0,1,0,0,1,-1000]
                    for sx,sz in [(-1,-1),(1,-1),(1,1),(-1,-1),(1,1),(-1,1)]],np.float32)
    gl('BufferData',None,u,C.c_ssize_t,p,u)(0x8892,verts.nbytes,verts.ctypes.data,0x88E4)
    view=np.array([2/w,0,0,0,0,0,0,0,0,2/h,0,0,-2*x/w,-2*z/h,0,1],np.float32)
    for program in programs:
        use(program)
        def loc(key):return uniform(program,key.encode())
        for k,v in [('depthMap',0),('palette',1),('ground',2),('localMap',2),('artwork',2),('shoreAtlas',7)]:
            seti(loc(k),v)
        setf(loc('day'),1)
        setf(loc('waterClock'),1)
        setf(loc('stepSize'),.003)
        set3(loc('sun'),-.44,.78,.445)
        set3(loc('fogColor'),.88,.95,.98)
        set3(loc('eyeVector'),.52,.37,.768)
        gl('Uniform4f',None,i,f,f,f,f)(loc('bounds'),x-w/2,z-h/2,w,h)
        gl('UniformMatrix4fv',None,i,i,u,p)(loc('view'),1,0,view.ctypes.data)
        for _ in range(4):draw_time()
    first=capture()
    seti(loc('shoreAtlas'),9)
    second=capture()
    seti(loc('shoreAtlas'),7)
    diff=(np.abs(first[:,:,:3].astype(int)-second[:,:,:3]).max(axis=2)>1)
    assert not np.any(diff & ~mask)
    times=[[],[]]
    for j in range(36):
        a=j*math.tau/36
        for index in (j%2,1-j%2):
            program=programs[index]
            use(program)
            set3(loc('eyeVector'),.929*math.cos(a),.37,.929*math.sin(a))
            setf(loc('waterClock'),1+j*.04)
            times[index].append(draw_time())
    stats[name]=dict(water_percent=round(100*float(mask.mean()),2),reflected_pixels=int(diff.sum()),
                     median_p95_max_ms=[np.percentile(t,[50,95,100]).round(4).tolist() for t in times])
assert stats['Sudeok']['reflected_pixels']+stats['Yucheon']['reflected_pixels']>0
print(json.dumps(stats, ensure_ascii=False, indent=2))
ctx.doneCurrent()
