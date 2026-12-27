"""Sheltered water on the ordinary 3D map and in perspective."""
def transform(engine):
    assert 'REGION={"id":"sokcho"' in engine
    def swap(a,b):
        nonlocal engine
        assert engine.count(a)==1,a
        engine=engine.replace(a,b)
    # Share the signed bank-distance texture with the CPU. The metre-scale
    # distance is optical only. Never promote a raised lake to open sea.
    swap('if(wetCells[k]&&D.dem[k]===0)dist[k]=1600','if(wetCells[k])dist[k]=1600')
    swap('const sea=dist[k]>0?open(x,z):0','const sea=dist[k]>0&&D.dem[k]===0?open(x,z):0')
    swap('if(sea)first=min(first,x)','if(wetCells[k])first=min(first,x)')
    # Only refresh terrain where the view overlaps water. Use runs instead
    # of the previous east-coast half plane so inland maps can stay cached.
    swap('if(first<Infinity)coast.push([first-2*dx,oz+j*dz])','''if(first<Infinity)for(let i=0;i<n;){
   if(!wetCells[j*n+i]){i++;continue}
   const a=i
   while(i<n&&wetCells[j*n+i])i++
   coast.push([ox+(a-2)*dx,oz+j*dz,ox+(i+2)*dx])
  }''')
    swap('return coast.some(([u,z])=>z>=lo&&z<=hi&&u<=x)','''const left=min(tl[0],tr[0],bl[0],br[0])
  return coast.some(([u,z,v])=>z>=lo&&z<=hi&&u<=x&&v>=left)''')
    # The local scenic patch is superseded by a continuous layer across all
    # cameras. Avoid a view-dependent colour step on exiting the drone.
    start=engine.index('   if(uUp.w>.5&&water.g<.05')
    end=engine.index('  if(oceanWeight>0.){',start)
    engine=engine[:start]+SURFACE+engine[end:]
    swap('float plant=(1.-oceanWeight)*smoothstep', 'float plant=blueWater?0.:(1.-oceanWeight)*smoothstep')
    swap('frameUBO[63]=eye?.scenicRidge?1:0','frameUBO[63]=0')
    swap('   float q=sin(dot(xy,vec2(.39,.85))+waterClock*.76)+.58*sin(dot(xy,vec2(-1.09,.35))-waterClock*.91);',
         '   float q=(sin(dot(xy,vec2(.39,.85))+waterClock*.76)+.58*sin(dot(xy,vec2(-1.09,.35))-waterClock*.91))*(1.-smoothstep(1.7,5.,waveScale));')
    return engine

SURFACE=r"""
   // Protected ripples persist through the 100-200 m ruler levels. Use a
   // wind-aligned basis so the highlights never swim with map rotation.
   float lake=smoothstep(.12,.85,water.g);
   float port=(1.-lake)*max(smoothstep(775.,1130.,wp.x),1.-smoothstep(-1210.,-774.,wp.z));
   vec2 wind=normalize(mix(vec2(.278,.961),vec2(-.405,.914),lake));
   vec2 uv=vec2(dot(xy,wind),dot(xy,vec2(-wind.y,wind.x)));
   float clock=waterClock*(.75+.29*port-.18*lake);
   vec4 wide=chop(uv*vec2(.012,.007),waveScale*.012);
   vec4 gust=chop(uv*vec2(.062,.022)+wide.xy+vec2(clock*.071,0.),waveScale*.062);
   vec4 streak=chop(uv*vec2(.227,.060)+vec2(.32*clock,0.)+gust.zw*.68,waveScale*.227);
   vec4 wave=chop(uv*vec2(.51,.208)+vec2(clock*.64,-clock*.075)+streak.zw*.58,waveScale*.51);
   float band=smoothstep(-.43,.41,wide.b+gust.x*.58);
   float drift=.51*wide.g+.38*gust.g+.24*streak.g;
   float ripples=(.63+.55*band)*(.105*streak.x+.15*wave.y+.019*q+.017*f+.026*r);
   float depth=max(0.,shelf.g*255.-16.);
   float edge=1.-smoothstep(1.,92.-42.*port,depth*(1.+wide.z*.47));
   vec3 deep=mix(vec3(.066,.342,.442),vec3(.089,.417,.434),lake);
   deep=mix(deep,vec3(.086,.266,.401),port);
   vec3 shore=mix(vec3(.112,.511,.528),vec3(.298,.609,.52),lake);
   shore=mix(shore,vec3(.096,.395,.487),port);
   vec3 bottom=mix(deep,shore,edge);
   bottom+=vec3(.6,.9,.93)*(.15*drift+(.096*wide.r));
   vec3 sky=mix(vec3(.397,.63,.745),vec3(.69,.769,.713),uFogEve.w);
   sky=mix(sky,reflected,presence);
   vec3 body=mix(bottom,sky,.12+.354*grazing*grazing+.62*presence);
   body+=vec3(.765,.98,1.)*ripples*(1.-.56*presence);
   // Broad sun path (finite virtual camera) and short-lived flashes from
   // small facets. Suppress point highlights as the pixel footprint grows.
   vec3 viewToSun=normalize(normalize(seaEye-wp)+uSunDay.xyz+vec3(.0,.001,.0));
   float falloff=exp(-8.5*dot(viewToSun.xz,viewToSun.xz));
   float line=smoothstep(.22,.8,streak.x+gust.g*.62+wide.r*.3);
   float facet=smoothstep(.385,.69,streak.a+.86*wave.a+.25*wave.z);
   float fineSpark=pow(max(0.,dot(ray,uSunDay.xyz)),83.)*smoothstep(-.2,1.,r+q+f);
   float resolved=1.-smoothstep(.9,8.,waveScale);
   float energy=.114*falloff*(.25+band)+.52*fineSpark*resolved+
      (.42+1.19*falloff)*facet*(.12+1.25*band+.66*line)*(.47+.53*resolved);
   vec3 sunTint=mix(vec3(1.,.999,.942),vec3(1.,.657,.317),uFogEve.w);
   body+=sunTint*energy*day*(1.-presence)*(.26+.185*s);
   sampleColor=mix(sampleColor,clamp(body,vec3(.024),vec3(1.58)),smoothstep(.25,.76,water.r));
  }
"""
