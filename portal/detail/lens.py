"""Present the study areas through the same lens on fresh and reused frames."""
def transform(engine):
    def swap(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Lens hook '+a)
        engine=engine.replace(a,b)
    x,z,r=(-1045,342,212) if 'martGlazing96' in engine else (1612,516,299)
    # An art/geometry upload can change stillRevision many times AFTER the
    # gesture stops. A direct first frame bypassed AO and focus every time.
    swap('   if(broken||W*H*8*(samples+1)>136*1024*1024||candidate!==rev){',f'''   const aperture=eye||scale<.35?0:clamp((scale-.35)/.98,0,1)*clamp(1.84-hypot(centerX-({x}),centerZ-{z})*1.65/{r},0,1)
   // Skip transient snapshots only outside the lens, where both paths match.
   if(broken||W*H*8*(samples+1)>136*1024*1024||(!aperture&&candidate!==rev)){{''')
    swap('   if(ready!==rev){\n    if(!reserve(W,H))', '''   const resized=w!==W||h!==H
   const reuse=ready===rev&&!resized
   if(!reuse){
    if(!reserve(W,H))''')
    swap('    G.bindFramebuffer(target,null)\n    ready=rev', '''    G.bindFramebuffer(target,null)
    // Validate the initial resolve for each allocation. Never reuse a failed
    // depth/colour pair. Avoid a synchronous GPU query on every pan frame.
    if(resized&&samples&&G.getError()!==G.NO_ERROR){
     broken=true;drawCity();return
    }
    ready=rev''')
    swap('   frameStats.hits++','   if(reuse)frameStats.hits++')
    swap('    param(G.TEXTURE_MIN_FILTER,G.NEAREST);param(G.TEXTURE_MAG_FILTER,G.NEAREST)\n    G.bindFramebuffer(target,resolved)', '''    const filter=l.point===G.COLOR_ATTACHMENT0?G.LINEAR:G.NEAREST
    param(G.TEXTURE_MIN_FILTER,filter);param(G.TEXTURE_MAG_FILTER,filter)
    G.bindFramebuffer(target,resolved)''')
    swap('  uniform highp sampler2D sceneImage,sceneDepth;', '''  uniform highp sampler2D sceneImage,sceneDepth;
  uniform highp vec3 studyLens;
  float occlusionAt(ivec2 p,ivec2 d,float v){
   vec2 dz=(vec2(texelFetch(sceneDepth,p+d,0).r,texelFetch(sceneDepth,p-d,0).r)-v)*(-19200.);
   return clamp((dz.x+dz.y)*.38,0.,1.)*clamp(1.-dot(abs(dz),vec2(.056)),0.,1.);
  }''')
    swap('   gl_FragDepth=texelFetch(sceneDepth,p,0).r;', '''   float v=texelFetch(sceneDepth,p,0).r;
   gl_FragDepth=v;
   if(studyLens.x<=0.||v>.97)return;
   ivec2 bounds=textureSize(sceneImage,0);
   float radius=clamp(1.27*studyLens.y,2.,13.);
   int r=int(ceil(radius));
   int edge=min(min(p.x,p.y),min(bounds.x-1-p.x,bounds.y-1-p.y));
   if(edge<r)return;
   float weight=studyLens.x*smoothstep(0.,3.,float(edge)-radius);
   // Equal slope pairs reject planar walls and flat streets.
   float shade=occlusionAt(p,ivec2(r,0),v)+occlusionAt(p,ivec2(0,r),v);
   if(float(r)>radius){
    float inner=occlusionAt(p,ivec2(r-1,0),v)+occlusionAt(p,ivec2(0,r-1),v);
    shade=mix(shade,inner,float(r)-radius);
   }
   // Keep the next block in focus. Only soften the far background, without
   // changing contact shadows or the render path when the camera settles.
   float farFocus=smoothstep(90.,200.,(v-.5)*19200.)*studyLens.z;
   if(farFocus>.005){
    // Cap the sampling footprint so fine window grids survive zooming.
    float a=min(.65+farFocus*studyLens.y*.12,1.5);
    vec2 px=1./vec2(bounds);
    vec4 glow=vec4(0.);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
     glow+=textureLod(sceneImage,(gl_FragCoord.xy+vec2(i,j)*a)*px,0.);
    // Transparent sea/sky is drawn separately from the city.
    color.rgb=mix(color.rgb,glow.rgb*(color.a/max(.001,glow.a)),.32*farFocus*weight);
   }
   color.rgb*=1.-weight*vec3(.172,.148,.117)*shade;''')
    swap("  G.uniform1i(G.getUniformLocation(blit,'sceneDepth'),6)","""  G.uniform1i(G.getUniformLocation(blit,'sceneDepth'),6)
  const lensLocation=G.getUniformLocation(blit,'studyLens')""")
    swap('   G.useProgram(blit);G.bindVertexArray(vao)','''   G.useProgram(blit);G.bindVertexArray(vao)
   G.uniform3f(lensLocation,aperture,scale*dpr,1.-smooth(clamp((pitch-.64)/.49,0,1)))''')
    # Resize in the same animation frame as the repaint. Even assigning the
    # current width again clears a canvas (including its 2D drawing state).
    swap("window.addEventListener('resize',resize)", """let pendingViewport=false
window.addEventListener('resize',()=>{pendingViewport=true;dirty=true})""")
    swap(' frameHeavyUsed=false\n limit();prepareCamera()', ''' if(pendingViewport){pendingViewport=false;resize()}
 frameHeavyUsed=false
 limit();prepareCamera()''')
    swap(' for(let el of [back,world,overlay]){el.width=round(width*dpr);el.height=round(heightPx*dpr)}', ''' const W=round(width*dpr),H=round(heightPx*dpr)
 for(const el of [back,world,overlay]){
  if(el.width!==W)el.width=W
  if(el.height!==H)el.height=H
 }''')
    return engine
