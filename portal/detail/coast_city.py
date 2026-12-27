"""Sokcho open sea and harbour crossings. Apply to the assembled Sokcho engine."""

def transform(engine):
    def swap(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Sokcho coast anchor: ' + old[:80])
        engine = engine.replace(old, new, 1)

    # The existing mask keeps sheltered and inland water separate. Never classify
    # new land or lagoon pixels as ocean. Values in the seabed are optical cues,
    # not measured bathymetry. Reuse seaChop and the shoreline distance field.
    swap("  float phase=(d+3.6*t)/23.6;", """  float coastMix=1.-beach.y;
  // Warp the breakers with a long oblique swell. The low frequency component
  // stays anchored in map space so it won't crawl as the camera pans.
  vec4 shelfNoise=chop(vec2(.026*p.x+.013*p.y,.019*p.y-.008*p.x),footprint*.03);
  float train=sin(.041*xz.y+.079*d+.68*t+3.45*shelfNoise.a);
  d+=coastMix*(3.85*train+6.25*shelfNoise.z+1.75*swell.a);
  float phase=(d+3.6*t)/23.6;""")
    swap("  float swellHeight=.59*sin(offshorePhase)+.41*crossSea;", """  float swellHeight=.59*sin(offshorePhase)+.41*crossSea;
  swellHeight=mix(swellHeight,swellHeight*(.68+.51*shelfNoise.r)+.29*train,coastMix);""")
    swap("  vec3 water=mix(deep,vec3(.115,.704,.703),shallow);", """  vec3 water=mix(deep,vec3(.115,.704,.703),shallow);
  // Pale aerated shallows over sand; darker, less saturated water near
  // exposed rock and harbour entrances. Distant water follows the sea grid.
  if(coastMix>.001){
   float optical=shore+min(shore*.54,21.)*(shelfNoise.y+.44*swell.z);
   float bed=1.-smoothstep(2.,46.,optical);
   float shelfBand=1.-smoothstep(11.,178.,optical);
   float sunOnBed=shadow*(1.-smoothstep(.26,3.,footprint));
   float caustic=1.-smoothstep(.012,.11,abs(chop1.x+.43*chop2.w+.22*swell.r));
   vec3 openBlue=mix(vec3(.046,.365,.502),vec3(.024,.179,.313),offshore);
   vec3 aqua=mix(vec3(.102,.404,.443),vec3(.077,.612,.619),shelf.a);
   vec3 chalk=mix(vec3(.242,.463,.467),vec3(.522,.753,.681),shelf.a);
   vec3 shelfColor=mix(openBlue,aqua,shelfBand);
   shelfColor=mix(shelfColor,chalk,bed*(.78+.44*shelfNoise.z));
   shelfColor+=vec3(.043,.083,.063)*(shelfNoise.r+.44*shelfNoise.y)*(.44+.56*shelfBand);
   shelfColor+=vec3(.066,.107,.086)*bed*caustic*sunOnBed;
   water=mix(water,shelfColor,coastMix);
  }""")
    swap("  water+=sunTint*light*(.26*halo+2.25*disk);", """  // When individual glints become subpixel, put part of the energy back
  // in the broad reflection instead of flickering between dark and white.
  float unresolved=smoothstep(.42,4.2,footprint);
  float glintGroup=clamp(.81+.49*shelfNoise.b+.27*swell.x,.45,1.08);
  water+=sunTint*light*((.26+.135*unresolved)*halo+
                   (2.25-1.63*unresolved)*disk*mix(glintGroup,1.,beach.y));""")
    swap("   float bubbles=exposure*foam;", """   float bubbles=exposure*foam;
   // Small irregular fans of foam remain behind the advancing front.
   float broken=smoothstep(-.39,.37,shelfNoise.z+.43*train+.48*chop1.x);
   float trail=smoothstep(.006,.078,ramp)*(1.-smoothstep(.08,.48,ramp));
   float aerated=smoothstep(-.05,.38,eddy+.48*swell.a);
   float residue=nearField*trail*aerated*broken;
   bubbles=mix(bubbles,exposure*(foam*(.46+.54*broken)+.59*residue),coastMix);""")

    # CPU fallback does the extra work only when drawing fresh terrain, not
    # when replaying cached water. Reuse the CPU noise tile and the same mask.
    swap("  function mark(q,x,z,shadow){", """  let bedTone=0,seaFade=0,surfEdge=0
  function mark(q,x,z,shadow){""")
    swap("   if(weight<=0)return -1", """   if(!(weight>0))return -1
   bedTone=chop(.026*x+.013*z,.019*z-.008*x)
   seaFade=ramp(mix(mix(mask[k+2],mask[k+6],t),mix(mask[l+2],mask[l+6],t),u),4,207)
   surfEdge=mix(mix(mask[k+3],mask[k+7],t),mix(mask[l+3],mask[l+7],t),u)/255""")
    swap("const phase=d+.73*sin(z*.39+x*.13)", "const phase=d+3.11*bedTone+.73*sin(z*.39+x*.13)")
    # v4 encodes distance + 4, reserving 0xd000 and above for Sokcho Beach.
    # Clip jitter in the encoded distance so neither end wraps to another mode.
    swap("marks[q]=(round((phase+4)*32)<<4)|amp", "marks[q]=(clamp(round((phase+4)*32),0,3327)<<4)|amp")
    swap("  return {reset,mark,beach,finish,draw,clear,get active()", """  return {reset,mark,beach,finish,draw,clear,
   get bedTone(){return bedTone},get seaFade(){return seaFade},get surfEdge(){return surfEdge},get active()""")
    swap("""          const near=1-smooth(clamp(d/187,0,1)),weight=surf.weight
          R=mix(R,15+28*near,weight);G=mix(G,98+83*near,weight);B=mix(B,151+37*near,weight)""", """          const tone=surf.bedTone,fade=surf.seaFade,sandy=surf.surfEdge
          const depth=d+min(.53*d,20)*tone,near=1-smooth(clamp((depth-11)/167,0,1)),weight=surf.weight
          const bed=(1-smooth(clamp((depth-2)/44,0,1)))*(.78+.2*tone)
          const blue=151-52*fade,turq=98-49*fade
          R=mix(R,mix(mix(13-5*fade,24,near),62+71*sandy,bed)+6*tone,weight)
          G=mix(G,mix(mix(turq,103+54*sandy,near),118+74*sandy,bed)+11*tone,weight)
          B=mix(B,mix(mix(blue,119+41*sandy,near),119+55*sandy,bed)+7*tone,weight)""")

    # High view over Cheongcho. The lagoon shares sea level with the ocean,
    # but is sheltered by the spit. Keep the harbour, piers and sea intact.
    swap("frameUBO[63]=0", "frameUBO[63]=eye?.scenicRidge?1:0")
    swap("   float fresnel=.12+.46*grazing*grazing+.33*presence;", """   if(uUp.w>.5&&water.g<.05&&shelf.r<.001&&wp.y<.36){
    vec2 edge=min(wp.xz-vec2(-235.,-915.),vec2(925.,430.)-wp.xz);
    float bay=smoothstep(0.,85.,min(edge.x,edge.y));
    if(bay>0.){
     float wide=chop(wp.xz*.012,waveScale*.012).x;
     vec2 fan=vec2(wp.x*.225+wp.z*.081,wp.z*.039-wp.x*.015);
     float wind=chop(fan+vec2(.39*waterClock+wide*3.,0.),waveScale*.225).y;
     float bed=1.-smoothstep(3.,80.,shelf.g*255.-16.);
     vec3 greenBlue=mix(vec3(.055,.291,.363),vec3(.19,.51,.484),bed);
     greenBlue+=vec3(.67,.89,1.)*(.103*wide+.154*wind+.04*q/(1.+waveScale));
     tint=mix(tint,greenBlue,bay*.87);
     reflected=mix(reflected,vec3(.451,.656,.752),bay*(1.-presence)*.82);
    }
   }
   float fresnel=.12+.46*grazing*grazing+.33*presence;""")
    # On the software path sample only on cache rebuild. Use local metres
    # and a filtered ripple footprint so the texture holds still when moving.
    swap("  function mark(q,x,z,shadow){", """  function lagoon(x,z,px){
   const a=(x-ox)/dx,b=(z-oz)/dz,k=round(b)*n+round(a)
   if(!wetCells[k]||D.dem[k]!==0)return -1
   const i=floor(a),j=floor(b),p=4*(j*n+i)+1,h=p+n*4
   const shore=mix(mix(mask[p],mask[p+4],a-i),mix(mask[h],mask[h+4],a-i),b-j)-16
   const bed=1-ramp(shore,3,80)
   const wide=chop(.012*x,.012*z)
   const wind=chop(.225*x+.081*z+wide*3,.039*z-.015*x)
   const ripple=chop(.63*x+.29*z,.093*z-.015*x)
   const spec=13*wide+18*wind*(1-ramp(px,1.7,6))+23*ripple*(1-ramp(px,.53,2.3))
   const reach=sqrt((X-x)**2+(Z-z)**2+Y*Y)
   const sky=(1-min(1,Y/max(.01,reach)))**2
   const r=27+36*bed+65*sky+.81*spec
   const g=94+44*bed+75*sky+spec
   const blue=117+27*bed+77*sky+1.07*spec
   return clamp(r,0,255)|(clamp(g,0,255)<<8)|(clamp(blue,0,255)<<16)
  }
  function mark(q,x,z,shadow){""")
    swap('return {reset,mark,beach,finish,draw,clear,','return {reset,mark,lagoon,beach,finish,draw,clear,')
    swap("         const d=surf.mark(q,X,Z,occl)", """         const d=surf.mark(q,X,Z,occl)
         if(d<0&&eye?.scenicRidge){
          const m=smooth(clamp(min(X+235,925-X,Z+915,430-Z)/85,0,1))
          if(m>0){
           const bay=surf.lagoon(X,Z,1/max(.01,z))
           if(bay>=0){R=mix(R,bay&255,m);G=mix(G,(bay>>>8)&255,m);B=mix(B,(bay>>>16)&255,m)}
          }
         }""")

    # Retain traffic coordinates, junctions and the terrain cut under the road.
    # The two main spans differ in both shape and structural system.
    swap("function bridges(){\n let prev=null", STRUCTURE + "\nfunction bridges(){\n let prev=null")
    swap("  const now={road:[side(-w,.06)", """  const arch=harbourArches.find(b=>abs(z-b.z)<b.half+21)
  const spanWidth=arch?arch.halfWidth:w
  const now={spanWidth,arch,road:[side(-spanWidth,.06)""")
    swap("side(w,.06)],low:[side(-w,-1.5),side(w,-1.5)],rail:[side(-w,1.05),side(w,1.05)],side,width}",
         "side(spanWidth,.06)],low:[side(-spanWidth,-1.5),side(spanWidth,-1.5)],rail:[side(-spanWidth,1.05),side(spanWidth,1.05)],side,width}")
    swap("""    quad(prev.low[j],prev.road[j],now.road[j],now.low[j],stone)
    if(z< -786||z> -758)quad(prev.road[j],prev.rail[j],now.rail[j],now.road[j],lightWhite,.95)""", """    quad(prev.low[j],prev.road[j],now.road[j],now.low[j],arch?arch.ink:stone)
    if(arch&&prev.arch===arch){
     const u=(2*j-1)*spanWidth
     quad(prev.side(u,.1),prev.side(u*.93,.1),now.side(u*.93,.1),now.side(u,.1),arch.path)
     quad(prev.side(u,.1),prev.side(u,.44),now.side(u,.44),now.side(u,.1),stone)
     for(const h of [.81,1.22])stroke3(prev.side(u,h),now.side(u,h),.067,lightWhite)
     for(const a of [0,.5]){
      const pos=h=>prev.side(u,h).map((x,i)=>mix(x,now.side(u,h)[i],a))
      stroke3(pos(.44),pos(1.23),.067,lightWhite)
     }
    }else if(z< -786||z> -758)quad(prev.road[j],prev.rail[j],now.rail[j],now.road[j],lightWhite,.95)""")
    swap("  if(y>4&&y-altitude(x,z)>=.5)for(const u of [-w*.6,w*.6])", """  if(harbourArches.some(b=>abs(s-b.station)<b.half+11))continue
  if(y>4&&y-altitude(x,z)>=.5)for(const u of [-w*.6,w*.6])""")
    begin=engine.index(' // One steel arch over each navigation span.')
    end=engine.index('\n}\nfunction regionModels(){',begin)
    engine=engine[:begin]+' for(const b of harbourArches)harbourArch(b)'+engine[end:]
    return engine

# Reference views and extent. Geometry is a visual reconstruction, not a survey.
# Red verticals and triangulated crown
# https://www.gangwon.to/gwtour/only/attraction?articleSeq=60703
# https://dailyhappyday.tistory.com/1022
# Blue inclined ribs and crossed stays
# https://www.yna.co.kr/view/AKR20160929095500062
# https://www.yna.co.kr/view/AKR20120721040800062
# https://bridgestunnels.com/location/geumgang-bridge/
# Blue arch section ~140 m per the opening report; the 160 m maximum span
# in the national bridge register is a different measurement. Red span
# ~130 m; heights, taper, trim, pier caps, hangers and spacing are estimates.
# https://www.codil.or.kr/filebank/files/202605/helpdesk/BBS_202605070859314910.pdf?atchFileId=FILE_000000000011066&fileSn=0#page=157
STRUCTURE=r"""
const harbourArches=[
 {z:-618,half:65,rise:21.6,halfWidth:9.54,ink:swatch('c23834'),cap:swatch('eb7360'),path:swatch('baa599'),blue:false},
 {z:-1064,half:70,rise:25.4,halfWidth:10.35,ink:swatch('237cca'),cap:swatch('67b9e8'),path:swatch('b66854'),blue:true}
]
for(const b of harbourArches)b.station=nearestAlong(bridgeRoute,776,b.z)[0]
function harbourArch({station,half,rise,halfWidth:w,ink,cap,blue}){
 const gun=swatch('526773'),cable=swatch('e4e9ec'),plinth=swatch('aaa99e')
 const gl=glow
 // Follow the survey stations, so the curved northern deck, lanes, piers
 // and hangers stay together. Cross sections are boxed, with a steel cap.
 function at(t,u,v){
  const [x,z]=along(bridgeRoute,station+t*half,u)
  return [x,deckLevel(z)+v,z]
 }
 const width=t=>w-.21-(blue?6.66*(1-t*t):0)
 const h=t=>.61+rise*(1-t*t)
 const pin=(t,d,b=0,delta=0)=>at(t,d*(width(t)+delta),h(t)+b)
 for(const d of [-1,1]){
  for(let j=1;j<=32;j++){
   const t=j/16-1,p=t-1/16
   const face=(k,side,dir)=>pin(k,d,side*(.84+.29*k*k),dir*(blue?.72:.63))
   // Four planar steel faces and a fine top flange, lit at night.
   for(const side of [-1,1]){
    const top=side>0
    quad(face(p,side,-1),face(p,side,1),face(t,side,1),face(t,side,-1),top?cap:ink,top?1:.61)
    quad(face(p,-1,side),face(p,1,side),face(t,1,side),face(t,-1,side),ink,side>0?1:.83,side*d)
   }
   glow=.46
   stroke3(face(p,1,1),face(t,1,1),.083,cap,3)
   glow=gl
  }
  if(blue){
   // Paired inclined hangers. Keep them outside the running lanes.
   for(let j=-5;j<=5;j++){
    const t=j/6.6
    for(const side of [-1,1]){
     const foot=at(t+side*.176,d*(w-.18),.44),head=pin(t,d,-.68)
     stroke3(foot,head,.098,cable)
     stroke3(foot,foot.map((v,i)=>mix(v,head[i],.093)),.175,gun)
    }
   }
  }else{
   for(let j=-5;j<=5;j++){
    const t=j/6
    const rectAt=(y,r)=>[at(t-.46/half,d*(w-.21-r),y),at(t-.46/half,d*(w-.21+r),y),at(t+.46/half,d*(w-.21+r),y),at(t+.46/half,d*(w-.21-r),y)]
    join(rectAt(.03,.48),rectAt(h(t),.48),ink)
    for(const y of [.3,h(t)-1.36])join(rectAt(y,.596),rectAt(y+.34,.596),ink,.82)
   }
  }
  if(d<0)for(let j=-4;j<=4;j++){
   const t=j/5
   const [x,z,a]=along(bridgeRoute,station+half*t)
   box(x,deckLevel(z)+.091,z,.105,.74,.105,swatch('bb5a34'),a)
   box(x,deckLevel(z)+.665,z,.119,.072,.119,lightWhite,a)
  }
  for(const t of [-.95,-.42,.42,.95]){
   // Shielded short-arm luminaires project inward from the parapet.
   const u=d*(w-.48)
   const crown=at(t,u,6.32),lamp=at(t,u-d*1.78,6.94)
   stroke3(at(t,u,.15),crown,.091,gun)
   stroke3(crown,lamp,.073,gun)
   glow=.97
   stroke3(lamp,at(t,u-d*2.52,6.93),.165,lightWhite)
   glow=gl
  }
 }
 // End bearings and transverse pier caps replace the mid-channel supports.
 for(const d of [-1,1]){
  const [x,z,a]=along(bridgeRoute,station+d*half)
  const deck=deckLevel(z)
  box(x,-3.75,z,6.45,deck-.7,w*1.17,plinth,a,4.65,w*1.17)
  box(x,deck-4.45,z,4.65,1.65,w*1.17,plinth,a,5.95,w*1.98)
  box(x,deck-2.8,z,5.95,.57,w*1.98,stone,a)
  for(const k of [-1,1]){
   const [X,,Z]=at(d,k*(w-1.49),0)
   box(X,deck-2.24,Z,3.13,.76,2.41,gun,a)
   box(X,deck-1.47,Z,3.46,1.42,2.41,ink,a)
  }
 }
 if(blue){
  for(const t of [-.57,0,.57]){
   for(const d of [-1,1]){
    quad(pin(t-.012,-1,.48*d),pin(t-.012,1,.48*d),pin(t+.012,1,.48*d),pin(t+.012,-1,.48*d),ink)
    quad(pin(t+.012*d,-1,-.48),pin(t+.012*d,1,-.48),pin(t+.012*d,1,.48),pin(t+.012*d,-1,.48),ink)
   }
  }
 }else{
  for(let i=-5;i<=5;i++){
   const t=i/6
   stroke3(pin(t,-1),pin(t,1),.405,ink)
   if(i===5)break
   const m=pin(t+1/12,0)
   for(const d of [-1,1]){
    stroke3(pin(t,d),m,.272,ink)
    stroke3(pin(t+1/6,d),m,.272,ink)
   }
  }
 }
 glow=gl
}"""
