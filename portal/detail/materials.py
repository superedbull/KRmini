"""City lighting, surfaces and vegetation with extra contact detail at two sites."""
from .district import UNIFORMS, GLAZING
def transform(engine):
    x,z,size=(-1045,342,426) if 'function mallModel(i,face,y,h){' in engine and 'martGlazing96' in engine else (1612,516,598)
    def local(source):
        return source.replace('STUDY_X',str(x)).replace('STUDY_Z',str(z)).replace('STUDY_SIZE',str(size))
    def patch(anchor,addition):
        nonlocal engine
        if engine.count(anchor)!=1: raise ValueError('Missing source anchor '+anchor)
        engine=engine.replace(anchor,local(addition)+anchor)
    # The clusters share the existing seasonal atlas. Only its close-up leaves
    # get a warmer edge, while the main crown still determines the shadow.
    patch(' bindWaterfront(G,name=>u(name,groundProg))',GROUND_BAKE)
    patch('   facadeTrees.push([x,y,z,r,m,s])',CROWNS)
    for name,extra in [('Static',WALL),('Ground',PAPER),('Billboard',LEAF),('Dyn',PANE),('Cutout','')]:
        i=engine.index(' const fs'+name+'=')
        j=engine.index('\n }`',i)
        block=engine[i:j]
        point='wpOut' if name=='Billboard' else 'wp'
        head=COMMON+((' uniform highp sampler2D studyContact;\n') if name=='Ground' else '')
        if name in ('Static','Ground','Dyn'): head+=UNIFORMS
        if name in ('Static','Dyn'): head+=GLAZING
        if name in ('Static','Ground'): head+=GRAIN
        if name=='Static':
            # Blend the reflection only through window openings. Opaque
            # plaster, ledges and stone are not reflective.
            assert block.count("c=mix(c,glassColor,amount*.99);")==1
            block=block.replace("c=mix(c,glassColor,amount*.99);", '''float paneLOD=max(uAtmo.w*(1.-smoothstep(98.,280.,camDist)),smoothstep(.84,2.41,zoom)*(1.-uAtmo.w));
    glassColor=districtGlass(glassColor,wp,faceN,day,paneLOD);
    c=mix(c,glassColor,amount*.99);''')
            # Avoid white-noise shimmer in the least resolved foliage.
            block=block.replace('c*=.82+noise*.23+.24*twigMask+.21*leaf;', '''float resolved=mix(smoothstep(.38,2.5,zoom),1.-smoothstep(60.,255.,camDist),uAtmo.w);
   c*=mix(1.0,.842+noise*.172+.212*twigMask+.186*leaf,resolved);
   float top=.5+.5*clamp(faceN.y,-1.,1.);
   float trans=clamp(dot(uSunDay.xyz,-uEyeZoom.xyz),0.,1.);
   c*=mix(vec3(.85,.91,.91),vec3(1.114,1.076,1.016),top);
   c+=vec3(.077,.096,.023)*day*trans*trans*(1.-top);''')
        fragment=(' float localLight=studyWeight('+point+');\n if(localLight>.001){\n  vec3 paint=c;\n'+extra+'\n  c=mix(c,studioLight(paint,'+point+',s),localLight);\n }\n')
        assert block.count(' void main(){')==block.count(' float haze=')==1
        block=block.replace(' void main(){',local(head)+' void main(){').replace(' float haze=',local(fragment)+' float haze=')
        engine=engine[:i]+block+engine[j:]
    return engine

# The ground atlas carries indirect shade only. Solar shadows remain dynamic.
GROUND_BAKE=r"""
 {
  const n=1024, side=STUDY_SIZE, k=n/side, x0=STUDY_X-side/2,z0=STUDY_Z-side/2
  const layer=document.createElement('canvas'),out=document.createElement('canvas')
  layer.width=layer.height=out.width=out.height=n
  const pen=layer.getContext('2d'),dst=out.getContext('2d')
  const near=(x,z,r)=>x>x0-r&&x<x0+side+r&&z>z0-r&&z<z0+side+r
  pen.setTransform(k,0,0,k,-k*x0,-k*z0)
  pen.lineJoin='round';pen.lineWidth=.86
  for(let i=0;i<D.buildings.length;i++){
   const b=D.buildings[i]
   if(!b||!near(b[2],b[3],64)||retiredParts.has(i))continue
   const p=b[8]
   if(!p||p.length<6)continue
   pen.beginPath();pen.moveTo(p[0],p[1])
   for(let j=2;j<2*b[13];j+=2)pen.lineTo(p[j],p[j+1])
   pen.closePath();pen.fill();pen.stroke()
  }
  pen.globalAlpha=.72
  for(const [x,z,a] of F.parking){
   if(!near(x,z,4))continue
   pen.beginPath();pen.ellipse(x,z,2.25,.96,a,0,6.28319);pen.fill()
  }
  for(const [x,y,z,r] of treeInstances){
   if(!near(x,z,8)||r<=0)continue
   pen.globalAlpha=.42;pen.beginPath();pen.arc(x,z,r*.72,0,6.28319);pen.fill()
   pen.globalAlpha=.86;pen.beginPath();pen.arc(x,z,.47,0,6.28319);pen.fill()
  }
  dst.fillStyle='white';dst.fillRect(0,0,n,n)
  for(const [radius,strength] of [[5.6,.34],[1.46,.35],[.36,.47]]){
   dst.globalAlpha=strength;dst.filter='blur('+radius*k+'px)'
   dst.drawImage(layer,0,0)
  }
  const target=G.TEXTURE_2D
  G.activeTexture(G.TEXTURE0+11);G.bindTexture(target,G.createTexture())
  G.texImage2D(target,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,out)
  G.generateMipmap(target)
  G.texParameteri(target,G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR)
  G.texParameteri(target,G.TEXTURE_MAG_FILTER,G.LINEAR)
  for(const axis of [G.TEXTURE_WRAP_S,G.TEXTURE_WRAP_T])G.texParameteri(target,axis,G.CLAMP_TO_EDGE)
  G.uniform1i(u('studyContact',groundProg),11);G.activeTexture(G.TEXTURE1)
  layer.width=out.width=1
 }
"""
CROWNS=r"""
   // Small, off-axis clusters cast their own sun shadows and preserve seasonal tint.
   if(r>1.13&&(x-(STUDY_X))**2+(z-(STUDY_Z))**2<(.386*STUDY_SIZE)**2){
    for(let j=0;j<4;j++){
     const a=s*21.7+j*1.574,R=r*(.375+.09*sin(a*2.63))
     const X=x+cos(a)*R,Z=z+sin(a)*R,Y=y+r*(1.8+.229*sin(a*4.33))
     const tone=leaves[(floor(s*leaves.length)+j%2)%leaves.length]
     crown(X,Y,Z,r*(.52+.14*cos(3.21*a)),tone,a,4)
     if(j%2===0)join(ring(x,y+.97*r,z,.058,.055,3,a),ring(X,Y,Z,.032,.031,3,a),bark)
     if(r>1.79){
      const l=r*(.31+.074*sin(a*4.43)),w=s*8
      const seed=(floor(w)+hashUnit(floor(a*1191))*.98)/8
      facadeTrees.push([x+cos(a)*r*.955,Y+l*.22-1.83*l,z+sin(a)*r*.955,l,m,seed])
     }
    }
   }
"""
COMMON=r"""
 float studyWeight(vec3 P){
  float nearView=mix(smoothstep(.16,1.19,uEyeZoom.w),1.-smoothstep(160.,620.,distance(P,uAtmo.xyz)),uAtmo.w);
  return .58+.42*nearView;
 }
 vec3 studioLight(vec3 c,vec3 P,float s){
  float sun=s*.25,day=uSunDay.w;
  float warm=smoothstep(.18,.69,1.-uSunDay.y);
  vec3 direct=mix(vec3(1.087,1.065,1.015),vec3(1.173,1.085,.979),warm);
  // Warm sidelight, cool skylight and a soft shoulder on highlights.
  vec3 lit=c*mix(vec3(.718,.823,.932),direct,sun);
  float y=dot(lit,vec3(.24,.67,.09));
  lit=mix(vec3(y),lit,1.035);
  lit=(lit-.42)*1.093+.42;
  vec3 hi=max(vec3(0.),lit-.803);
  lit=min(lit,vec3(.803))+hi/(1.+4.47*hi);
  float behind=dot(uCamInfo.xz-P.xz,uEyeZoom.xz);
  float air=smoothstep(120.,440.,behind*min(uEyeZoom.w,1.))*(1.-uAtmo.w);
  lit=mix(lit,vec3(.79,.859,.89),air*.108);
  lit=mix(lit,lit*vec3(1.083,.982,.91)+vec3(.022,.012,.01),uFogEve.w);
  vec3 moon=c*vec3(.878,.957,1.058)+vec3(.006,.009,.014);
  return mix(mix(moon,c,smoothstep(.30,.81,c.r)),max(lit,vec3(.024,.034,.047)),day);
 }
"""
GRAIN=r"""
 // World-locked, pixel-filtered mortar, concrete and pebble variation.
 float dapple(vec2 p){
  vec2 u=fract(p);u=u*u*(3.-2.*u);
  vec2 v=floor(p);
  vec4 a=fract(dot(v,vec2(.06711056,.00583715))+vec4(0.,.06711056,.00583715,.07294771));
  a=fract(52.982*a);
  return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y)-.5;
 }
"""
PANE=r"""
  float lod=mix(smoothstep(.54,2.27,uEyeZoom.w),1.-smoothstep(94.,281.,camDist),uAtmo.w);
  if(abs(faceN.y)<.76){
   float pane=attributeV.x< -780.?1.:smoothstep(.043,.133,c.b-c.r)*smoothstep(.025,.08,c.g-c.r);
   paint=districtGlass(paint,wp,faceN,pane*uSunDay.w,lod);
  }
"""
WALL=r"""
  float lod=mix(smoothstep(.54,2.27,uEyeZoom.w),1.-smoothstep(94.,281.,camDist),uAtmo.w);
  if(lod>.002&&(attributeV.x>=-690.||attributeV.x< -780.)){
   float up=abs(faceN.y);
   vec2 face=mix(vec2(dot(wp.xz,vec2(-faceN.z,faceN.x)),wp.y),wp.xz,up);
   float grain=.064*dapple(face*.31)+.093*dapple(face*1.82)*smoothstep(1.8,6.,uEyeZoom.w);
   float pane=attributeV.x< -780.?1.:0.;
   if(attributeV.x>=-.5&&up<.76)
    pane=smoothstep(.045,.131,paint.b-paint.r)*smoothstep(.022,.079,paint.g-paint.r);
   paint*=1.+grain*(1.-pane*.75)*lod;
   // Roof weathering and rough highlights follow orientation and sunlight.
   if(up>.93&&attributeV.x>=-.5){
    vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-wp,uAtmo.w));
    float glint=pow(max(0.,dot(reflect(-V,faceN),uSunDay.xyz)),12.);
    paint+=lod*(.043*glint*s*.25+.055*dapple(face*.093))*uSunDay.w;
   }
   paint=districtGlass(paint,wp,faceN,pane*uSunDay.w,lod);
  }
"""
PAPER=r"""
  if(attributeV.x < -990.){
   vec2 localUV=(wp.xz-vec2(STUDY_X.,STUDY_Z.))/STUDY_SIZE.+.5;
   float blendSite=1.-smoothstep(.132,.24,dot(localUV-.5,localUV-.5));
   vec2 area=(wp.xz-districtGrid.xy)*districtGrid.zw;
   float footprint=max(.032,mix(1./max(.025,uEyeZoom.w),camDist/max(1.,uParams.w),uAtmo.w));
   float cell=districtGrid.z*float(textureSize(districtMap,0).x);
   float lod=max(0.,log2(max(.01,cell*footprint)));
   float patio=textureLod(districtMap,area,lod).g;
   float block=textureLod(districtMap,area,max(1.48,lod)).g;
   float occ=1.-.36*patio-.188*block;
   if(blendSite>0.){
    float closeAO=textureLod(studyContact,localUV,max(0.,log2(1024./STUDY_SIZE.*footprint))).r;
    occ=mix(occ,closeAO,blendSite);
   }
   float water=smoothstep(.058,.163,c.b-c.r)*smoothstep(.036,.146,c.g-c.r);
   float neutral=1.-smoothstep(.043,.14,abs(c.r-c.b)+abs(c.g-c.r));
   float lawn=smoothstep(.009,.077,c.g-c.r)*smoothstep(.018,.076,c.g-c.b);
   float stone=neutral*(1.-smoothstep(.54,.79,max(c.r,c.g)));
   float detail=1.-smoothstep(.82,4.1,footprint);
   if(detail>.002){
    float large=dapple(wp.xz*.146);
    float fine=dapple(wp.xz*.76)*(1.-smoothstep(.57,1.61,footprint));
    float grit=dapple(wp.xz*3.43)*(1.-smoothstep(.11,.41,footprint));
    float soil=.17*large+.132*fine+.189*grit;
    paint*=1.+soil*(stone*.59+lawn*1.64)*detail;
    paint+=vec3(.038,.031,.007)*large*detail*lawn;
   }
   paint*=mix(vec3(1.),vec3(.848,.955,.805),lawn);
   paint*=mix(vec3(1.),mix(vec3(.29,.32,.398),vec3(1.),occ),1.-water);
  }
"""
LEAF=r"""
  float leaf=smoothstep(.013,.069,c.g-c.r);
  float rim=clamp(1.-leaves.a,0.,1.);
  float backLight=clamp(dot(uSunDay.xyz,-uEyeZoom.xyz),0.,1.);
  paint*=mix(vec3(1.),vec3(1.096,1.049,.829),leaf);
  paint+=vec3(.19,.175,.074)*(rim*.86+leaf*.11)*s*.25;
  paint+=vec3(.111,.137,.051)*leaf*backLight*backLight*uSunDay.w;
"""
