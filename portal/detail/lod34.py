"""Five passenger-car silhouettes, shared by the Iksan software and WebGL paths."""
from pathlib import Path

def transform(engine):
    def rep(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError("LOD34 anchor changed: "+a[:85])
        engine=engine.replace(a,b)
    def region(a,b,t):
        i=engine.index(a)
        rep(engine[i:engine.index(b,i)],t)
    if 'function carKind34(' not in engine or 'carColor34(' not in engine:
        raise ValueError('apply cars34 first')
    code=Path(__file__).with_suffix('.js').read_text()
    helper,body=code.split('// Body builder inside fleet25\n')
    rep('function nearAuto33(t){',helper+'function nearAuto33(t){')
    rep(' function car(level,suv){\n  const key=2*level+Number(suv)',body+'''
 function car(level,model){
  const kind=Number(model),suv=kind===1
  const key=20+5*level+kind
  if(kind>=2){
   if(!variants.has(key))variants.set(key,lodBody34(level,kind))
   return variants.get(key)
  }''')
    # The old far cabin ended at the glass line instead of the roof.
    rep('const high=shell(pillar,.515,.707,top,.115,close)',
        'const high=shell(pillar,.515,.707,top+(rich?0:.081),.115,close)')
    region(' const suv=level>=2&&hashUnit(t.id??floor(x*831+z*17))<.37','\n}', ''' const kind=carKind34(t.id,x,z)
 if(nearAuto33(t)&&!parkedDetail&&t.id!=null)return fleet25.follow33(t,kind)
 fleet25.emit(fleet25.car(level,kind),x,y,z,a,col)''')
    rep('fleet25.emit(fleet25.car(0,false),x,y,z,a,m)','fleet25.emit(fleet25.car(0,carKind34(null,x,z)),x,y,z,a,m)')
    rep('m=cars[c%cars.length]\n  if(near){','m=carColor34(null,x,z,cars[c%cars.length])\n  if(near){')
    rep('z,2.5,a,cars[c%cars.length]])','z,2.5,a,carColor34(null,x,z,cars[c%cars.length])+carKind34(null,x,z)*.125])')
    rep('const far=!eye&&scale<1.85','const far=eye?hypot(t.x-eye.x,t.z-eye.z)>=340:scale<1.85')
    region('    const dst=far?movingCarFar:med?movingCarMed:', '    return\n', '''    const kind=carKind34(t.id,x,z)
    const dst=far?movingCarFar:med?movingCarMed:kind===1?movingCarNearSuv:movingCarNearSedan
    dst.push(x,y,z,grade,a,t.col+kind*.125)
''')
    # Each LOD uses the same six instance floats as before. Per-mesh attributes
    # are signed shorts, divided by 10000 in the shader except the palette index.
    region(' const carUnitVerts=fleet25.car(0,false)','  const vaos=ring.map(b=>{',''' const shape34=level=>{
  const a=lodPack34(level),buffer=G.createBuffer()
  G.bindBuffer(G.ARRAY_BUFFER,buffer);G.bufferData(G.ARRAY_BUFFER,a,G.STATIC_DRAW)
  return {buffer,count:a.length/40}
 }
 const carUnitVerts=shape34(0),movingMedVerts=shape34(1),movingNearVerts=shape34(3)
 const carVertCount=carUnitVerts.count,movingFarCount=carVertCount,movingMedCount=movingMedVerts.count
 const movingNearSedanCount=movingNearVerts.count,movingNearSuvCount=movingNearSedanCount
 function shapeAttrs34(shape){
  G.bindBuffer(G.ARRAY_BUFFER,shape.buffer)
  for(let i=0;i<10;i++){
   const loc=i<3?i:i+2
   G.enableVertexAttribArray(loc);G.vertexAttribPointer(loc,4,G.SHORT,false,80,8*i)
  }
 }
 const makeCarInstVAOs=(shape)=>{
  const ring=Array.from({length:RING},()=>G.createBuffer())
''')
    region('   G.bindBuffer(G.ARRAY_BUFFER,ub)\n   G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)\n   G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)\n   G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)\n   G.bindBuffer(G.ARRAY_BUFFER,b)', '   G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,24,0)', '''   shapeAttrs34(shape)
   G.bindBuffer(G.ARRAY_BUFFER,b)
''')
    region(' const carInstBuf=G.createBuffer(),carUnitBuf=G.createBuffer()','  G.bindBuffer(G.ARRAY_BUFFER,carInstBuf)', ''' const carInstBuf=G.createBuffer()
 const carInstVAO=(()=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  shapeAttrs34(carUnitVerts)
''')
    for src,dst in [('movingFarVerts','carUnitVerts'),('movingNearSedanVerts','movingNearVerts'),('movingNearSuvVerts','movingNearVerts')]:
        rep(f'makeCarInstVAOs({src})',f'makeCarInstVAOs({dst})')
    inputs=''.join(f' layout(location={i if i<3 else i+2}) in vec4 {"pose" if i%2==0 else "tone"}{i//2};\n' for i in range(10))
    region(' const vsCarInst=`#version 300 es',' layout(location=3) in vec4 instPos;', ' const vsCarInst=`#version 300 es\n precision highp float;\n'+inputs)
    rep(' vec3 lp=lpos,ln=lnorm;\n float gr=instPos.w;', ''' // Position + paint, normal + signed glow. Instance colour is an integer
 // palette entry with a binary-exact three-bit model tag in the fraction.
 float kind=fract(instRotMat.y)*8.;
 vec4 p=pose0,n=tone0;
 if(kind==1.){p=pose1;n=tone1;}
 else if(kind==2.){p=pose2;n=tone2;}
 else if(kind==3.){p=pose3;n=tone3;}
 else if(kind==4.){p=pose4;n=tone4;}
 vec3 lpos=p.xyz*.0001,lnorm=n.xyz*.0001;
 vec2 lmeta=vec2(p.w,n.w*.0001);
 vec3 lp=lpos,ln=lnorm;
 float gr=instPos.w;''')
    rep('float matIdx=lmeta.x< -.5?instRotMat.y:lmeta.x;','float matIdx=lmeta.x< -.5?floor(instRotMat.y):lmeta.x;')
    return engine
