"""Iksan waterways and understory. Run after iksan_landmarks."""

def transform(engine):
    def swap(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Iksan greenway anchor changed: ' + old[:70])
        engine = engine.replace(old, new, 1)

    # Texture the source map before water, roads, paths and the timber deck.
    swap('function riverGround(g,near,line,density,overview){', PARK)
    swap("  line(yPark,0,'#799b65',true)", "  line(yPark,0,'#799b65',true)\n  understory(yPark,268,17)")
    swap("   dot(-865,3540,20,'#cfceb9')", "   understory(woods,685,33)\n   dot(-865,3540,20,'#cfceb9')")
    swap("  line(ring,7.4,'#82945d')", "  line(ring,10.5,'#38573558');line(ring,7.4,'#708850')")
    swap("  line(ring,4.4,'#3a767d');line(ring,2.7,'#447f82')", """  line(ring,14,'#2449523a');line(ring,7.7,'#20474e68')
  line(ring,4.4,'#366d75');line(ring,2.7,'#437a7f')""")
    swap("line(a,w+8,'#8da674')","line(a,w+8,'#79945f')")

    # Correlate crown colours at stand scale, retaining both seeded
    # individual variation and the original eight seasonal palette slots.
    swap('  if(emitStatic){\n   let t=ring(x,y-.28,z,.155,.16,3,s)', '''  if(x> -1250&&x< -600&&z>3100&&z<4010&&withinRing(z<3570?woods:yPark,x,z)){
   const canopy=sin(.067*x+.032*z)+.76*cos(.085*z-.042*x)+.38*sin(.314*x+.13*z)
   const shades=canopy>.64?[1,3,5,6]:canopy<-.38?[0,2,4,7]:null
   if(shades){
    const slot=shades[floor(4*s)]
    s=(slot+((8*s)%1))/8;m=leaves[slot]
   }
  }
  if(emitStatic){
   let t=ring(x,y-.28,z,.155,.16,3,s)''')

    # Reuse the underwater colour ramp, tree and roof atlas, and channel axes.
    swap('   vec2 xy=wp.xz-waterClock*.43*flow*vec2(cos(angle),sin(angle));', WATER_SHADER)
    swap('   vec3 normal=normalize(vec3(.032*(r+q),1.,.035*(r+f))', '''   q*=1.-smoothstep(1.,4.,waveScale);
   vec3 normal=normalize(vec3(.032*(r+q)+.034*undulation,1.,.035*(r+f)+.026*capillary)''')
    swap('   vec3 tint=mix(sampleColor,vec3(.59,.55,.36),shallow*.39);', '''   vec3 tint=mix(sampleColor*.57+vec3(.019,.154,.189),vec3(.225,.45,.432),shallow*.6);
   tint+=vec3(-.036,.018,-.015)*marshTone+vec3(.107,.172,.151)*basin;
   tint+=vec3(.041,.065,.072)*(undulation+.61*capillary+.79*breeze);''')
    swap('   sampleColor=mix(tint,reflected,fresnel*(1.-.41*shallow));', '''   float tip=max(0.,.57*undulation+.61*capillary-.18);
   float flash=tip*tip*tip;
   glint+=.33*flash*flash*(.39+.61*alignment)*(1.-presence)*(1.-smoothstep(1.4,4.,waveScale));
   sampleColor=mix(tint,reflected,fresnel*(1.-.41*shallow));''')
    # Cache buildings and foliage, then depth-test the moving ground exactly
    # once per frame. The decision is purely spatial and independent of motion.
    start=engine.index('   // 3) Ground + Waterfront reflections')
    end=engine.index('   // 4) Alpha-cutout',start)
    terrain=engine[start:end]
    swap(terrain, '   if(!liveRiver)drawRiverTerrain(vr)\n')
    swap('  function drawCity(){', '''  const liveRiver=!!savedView&&greenwayVisible()
  function drawRiverTerrain(vr){
'''+terrain+'''   G.bindVertexArray(null)
  }
  function drawCity(){''')
    swap('  if(savedView)savedView(drawCity)\n  else drawCity()', '''  if(savedView)savedView(drawCity)
  else drawCity()
  if(liveRiver)drawRiverTerrain(getCityRanges(view,false,0))''')

    # CPU water phases are rebuilt with the static depth/color only.
    swap(' function drawCPU(L){', CPU)
    swap('  function groundColor(X,Z,clr){', '  function groundColor(X,Z,clr,pixel,px,occlusion){')
    swap('   if(G-B>18&&G-R>0){if(seasonNow===3)', '''   if(R<74&&B-R>39&&G-R>31&&B>=G&&waterGeometry().cells.has(floor(X/128)*2048+floor(Z/128))){
    const bay=riverColor(X,Z,pixel,px,occlusion,R,G,B)
    R=bay&255;G=(bay>>>8)&255;B=(bay>>>16)&255
   }else{
    if(recordWater&&waveMarks.length)waveMarks[pixel]=0
    if(G-B>18&&G-R>0){if(seasonNow===3)''')
    swap('   return (R*(clr&255)/255)|', '   }\n   return (R*(clr&255)/255)|')
    swap('        clr=groundColor(X,Z,clr)', '''        clr=groundColor(X,Z,clr,q,1/max(.01,eye?z:s),occl)''')
    swap('       zbuf[q]=z;pixels[q]=clr', '''       if(recordWater&&waveMarks.length&&!(style<-990&&style>=-2000))waveMarks[q]=0
       zbuf[q]=z;pixels[q]=clr''')
    swap('   pixels.fill(0);zbuf=work.fill(-10000)', '''   recordWater=true;if(waveCount)waveMarks.fill(0);waveCount=0
   pixels.fill(0);zbuf=work.fill(-10000)''')
    swap('   if(!depth||depth.length!==work.length)', '''   recordWater=false
   if(!depth||depth.length!==work.length)''')
    swap('  raster(buf.subarray(0,ptr));ctx.putImageData(image,0,0)', '''  riverLight(pixels,L,simTime)
  raster(buf.subarray(0,ptr));ctx.putImageData(image,0,0)''')
    return engine


PARK = """// Use the same geometry as the painted wet strokes. A conservative pad
// covers the height of the raised banks above the map's zero plane.
function greenwayVisible(){
 const {ponds,rivers}=waterGeometry()
 if(!eye&&scale<.32)return false
 const span=eye?min(840,max(210,eye.agl*3.6)):0
 let x=centerX-span,z=centerZ-span,u=centerX+span,v=centerZ+span
 if(!eye)for(const a of [0,width])for(const b of [0,heightPx]){
  const p=groundPt(a,b);x=min(x,p[0]);u=max(u,p[0]);z=min(z,p[1]);v=max(v,p[1])
 }
 const hit=b=>b.u>x-48&&b.x<u+48&&b.v>z-48&&b.z<v+48
 return ponds.some(hit)||rivers.some(hit)
}
function riverGround(g,near,line,density,overview){
 // Layer sunlit clearings over irregular dark clusters, clipped to the
 // original park. Source coordinates keep the pattern fixed across tiles.
 function understory(a,count,size){
  const b=extents(a)
  g.save();g.beginPath();g.moveTo(a[0],a[1])
  for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
  g.closePath();g.clip()
  for(let j=1;j<=count;j++){
   const x=mix(b.x,b.u,hashUnit(631*j)),z=mix(b.z,b.v,hashUnit(773*j+91))
   const r=size*(.24+.74*hashUnit(j*3343))
   if(!near({x:x-r*2,z:z-r*2,u:x+r*2,v:z+r*2}))continue
   const tone=j%5<3?'#20453242':j%5===3?'#ced18c51':'#537b3859'
   dot(x,z,r,tone)
   for(let k=1;k<=4;k++){
    const h=hashUnit(j*1309+k*173),t=h*TAU
    dot(x+r*cos(t),z+r*sin(t),r*(.21+.43*h),tone)
   }
  }
  g.restore()
 }
"""

WATER_SHADER = """   float marshTone=1.-smoothstep(170.,335.,length(wp.xz-vec2(-958.,3773.)));
   vec2 fan=vec2(dot(wp.xz,vec2(.878,.479)),dot(wp.xz,vec2(-.479,.878)));
   float basin=dapple(wp.xz*.053);
   float breeze=dapple(fan*vec2(.225,.078)+basin*2.8);
   float chop=dapple(fan*vec2(.68,.193)+breeze*1.8)*(1.-smoothstep(.59,1.83,waveScale));
   float gust=dapple(fan*vec2(2.63,.61)+chop*1.9)*(1.-smoothstep(.12,.52,waveScale));
   float speed=waterClock+.29*flow*sin(waterClock*.81);
   float undulation=sin(fan.x*.35+3.2*breeze+3.4*chop+2.6*gust-speed*1.13);
   float capillary=sin(dot(fan,vec2(.17,-.225))+3.8*basin+3.5*breeze-2.7*chop+speed*1.47);
   vec2 xy=wp.xz-waterClock*.43*flow*vec2(cos(angle),sin(angle));"""

CPU = """ // Only water candidates need storage. A 16-bit word holds two phases
 // and a shadow gain. Overlay geometry removes candidates before replay.
 let waveMarks=new Uint16Array(0),waveList=new Uint32Array(0),waveCount=0,recordWater=false
 const waveSin=Float32Array.from({length:256},(_,i)=>sin(TAU*i/256))
 function reedNoise(x,z){
  const i=floor(x),j=floor(z),k=i*991+j*10867
  const a=smooth(x-i),b=smooth(z-j)
  return mix(mix(hashUnit(k),hashUnit(k+991),a),mix(hashUnit(k+10867),hashUnit(k+11858),a),b)-.5
 }
 function riverColor(x,z,p,px,shadow,R,G,B){
  const u=.878*x+.479*z,v=.878*z-.479*x
  const basin=reedNoise(.053*x,.053*z),wind=reedNoise(.225*u+2.8*basin,.078*v+2.8*basin)
  const chop=px<1.52?reedNoise(.68*u+1.8*wind,.193*v+1.8*wind)*smooth(clamp((1.52-px)/1.11,0,1)):0
  const gust=px<.43?reedNoise(2.63*u+1.9*chop,.61*v+1.9*chop)*smooth(clamp((.43-px)/.34,0,1)):0
  const wet=1-smooth(clamp((hypot(x+958,z-3773)-170)/165,0,1))
  const lum=32*basin+28*wind+20*chop+24*gust
  if(recordWater){
   const amp=round(15*(1-shadow)*clamp((3.5-px)/2.3,0,1))
   if(amp>0){
    if(waveMarks.length!==work.length)waveMarks=new Uint16Array(work.length)
    if(!waveMarks[p]){
     if(waveCount===waveList.length){
      const grown=new Uint32Array(max(1024,waveCount*2));grown.set(waveList);waveList=grown
     }
     waveList[waveCount++]=p
    }
    const a=round(3.56*u+33*wind+35*chop+26*gust)&63
    const b=round(1.73*u-2.29*v+39*basin+36*wind-28*chop)&63
    waveMarks[p]=(a<<10)|(b<<4)|amp
   }
  }
  return clamp(.87*R-11*wet+.72*lum,0,255)|(clamp(G+8+6*wet+lum,0,255)<<8)|
   (clamp(B+10-5*wet+lum,0,255)<<16)
 }
 function riverLight(pixels,L,t){
  const A=round(46*t),B=round(60*t)
  for(let i=0;i<waveCount;i++){
   const q=waveList[i],v=waveMarks[q]
   if(!v)continue
   const a=waveSin[((v>>>10)*4-A)&255],b=waveSin[(((v>>>4)&63)*4+B)&255]
   const gain=(v&15)*L.day/15,crest=max(0,.57*a+.61*b-.18),peak=crest*crest*crest
   const wave=(9*a+6*b)*gain,glint=peak*peak*gain,c=pixels[q]
   pixels[q]=clamp((c&255)+.75*wave+58*glint,0,255)|
    (clamp((c>>8&255)+wave+53*glint,0,255)<<8)|(clamp((c>>16&255)+wave+41*glint,0,255)<<16)|0xff000000
  }
 }
 function drawCPU(L){"""
