"""Local Sokcho Beach surface pass for dist/maps/sokcho.js."""

def transform(engine):
    def swap(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Sokcho shader anchor changed: '+old)
        engine = engine.replace(old, new, 1)

    swap(' vec3 eastSea(vec4 shelf,float footprint,float shadow){', '''
 // The 16 m DEM water mask is too coarse to place the wash. Follow the
 // sand/water boundary sampled from sokcho.webp in world metres. Return
 // signed distance (positive toward the sea) and a local blend weight.
 vec2 sokchoBeach(vec2 p,float pixel){
  if(p.y<=345.||p.y>=1170.||p.x<1550.||p.x>2480.||pixel>=7.)return vec2(0.);
  float z=p.y;
  float coast=1650.+.08*(z-350.)
   +dot(max(vec4(z)-vec4(375.,400.,550.,575.),0.),vec4(.16,.1533333,.0466667,.1066667))
   +dot(max(vec4(z)-vec4(800.,875.,900.,950.),0.),vec4(.1733333,-.16,-.14,.18))
   +dot(max(vec4(z)-vec4(1025.,1050.,1100.,1125.),0.),vec4(-.16,.12,.08,.12));
  float d=(p.x-coast)*.886;
  float edge=smoothstep(345.,389.,z)*(1.-smoothstep(1110.,1170.,z));
  edge*=smoothstep(-84.,-59.,d)*(1.-smoothstep(136.,328.,d));
  return vec2(d,edge*(1.-smoothstep(2.5,7.,pixel)));
 }
 vec3 eastSea(vec4 shelf,float footprint,float shadow,vec2 beach,vec3 sand){''')

    swap('float shore=max(0.,shelf.g*255.-16.);',
         'float shore=mix(max(0.,shelf.g*255.-16.),max(0.,beach.x),beach.y);')

    swap('float phase=(d+3.6*t)/23.6;', '''// Stagger adjacent breakers with a second swell at an oblique angle.
  if(beach.y>0.)d+=beach.y*(2.62*sin(.064*xz.y+.142*d+.25*t)+2.54*swell.w);
  float phase=(d+3.6*t)/23.6;''')

    swap('vec3 water=mix(deep,vec3(.115,.704,.703),shallow);',
         '''vec3 water=mix(deep,vec3(.115,.704,.703),shallow);
  if(beach.y>0.){
   // Sand shows through the first few metres. A mottled turquoise shelf
   // gives way to the existing deep sea, with the same sky and sun.
   float depth=shore+min(shore*.41,12.)*(swell.w+chop1.r*.39);
   vec3 bed=mix(vec3(.678,.814,.739),vec3(.116,.705,.690),smoothstep(1.,30.,depth));
   bed=mix(bed,vec3(.045,.478,.634),smoothstep(21.,102.,depth));
   water=mix(water,bed,beach.y*(1.-smoothstep(85.,182.,shore)));
  }''')

    swap('water=mix(water,vec3(.913,.989,.994),clamp(exposure*foam,0.,.96));', '''float bubbles=exposure*foam;
   if(beach.y>0.){
    float along=xz.y;
    // Broken crests with wider, aerated wakes. Surface noise is already
    // filtered to the pixel footprint. Reduce contrast when unresolved.
    float group=sin(.117*along+.109*d-t*.28)+1.5*swell.y;
    float power=smoothstep(-1.12,.62,group+.55*chop1.z);
    float width=.014+.029*power;
    float front=1.-smoothstep(width*.37,width+blur,abs(ramp));
    float wake=smoothstep(-width,.036,ramp)*(1.-smoothstep(.038,.37,ramp));
    float froth=smoothstep(-.07,.32,eddy+micro.a*.47);
    float crest=(front*(.72+.28*froth)+wake*froth*.78)*(.29+.71*power);
    crest*=smoothstep(.6,9.,beach.x)*(1.-smoothstep(20.,99.,beach.x));
    // Swash advances and retreats across a darker, sky-reflecting strip.
    float push=sin(.958*t+.093*along+1.31*swell.x);
    float dist=beach.x+.82+2.41*push+1.52*chop1.g+.61*chop2.a+.28*micro.x;
    float aa=.19+min(footprint,2.5)*.62;
    float film=smoothstep(-aa,aa,dist);
    float rim=1.-smoothstep(.22,.87+aa,abs(dist));
    float backwash=film*(1.-smoothstep(.35,6.2,dist))*froth;
    float cap=max(crest,rim*(.64+.36*breakUp)+.77*backwash);
    cap=mix(.112*(1.-smoothstep(3.,80.,beach.x))*film,cap,nearField);
    bubbles=mix(bubbles,cap,beach.y);
    if(beach.x<9.){
     float damp=smoothstep(-11.1,-3.3,beach.x+1.65*swell.z+.52*chop1.g);
     vec3 wet=mix(sand,sand*vec3(.707,.722,.748),damp);
     wet=mix(wet,sky,damp*(.09+.57*fresnel));
     wet+=sunTint*light*damp*(.07*halo+.45*disk);
     water=mix(water,wet,beach.y*(1.-film));
    }
   }
   water=mix(water,vec3(.913,.989,.994),clamp(bubbles,0.,.96));''')

    swap('if(blueWater&&oceanWeight<1.){', '''vec2 beach=sokchoBeach(wp.xz,waveScale);
  if(beach.y>0.){
   if(beach.x<7.){
    // Wind streaks and fine sand are fixed to the land, independent of
    // the animation clock. Leave paths and the inland grass untouched.
    float sandMask=smoothstep(.135,.228,sampleColor.r-sampleColor.b)
                   *smoothstep(.75,.88,sampleColor.r);
    float shoreMask=smoothstep(-13.,-8.,beach.x);
    vec2 uv=vec2(beach.x,dot(wp.xz,vec2(.46,.888)));
    vec4 streak=chop(uv*vec2(.46,.119),waveScale*.46);
    vec4 fleck=chop(wp.xz*7.6,waveScale*7.6);
    vec3 dune=vec3(.916,.842,.707)+.077*streak.x+.026*streak.y+.162*fleck.x;
    sampleColor=mix(sampleColor,dune,beach.y*max(sandMask,shoreMask));
   }
   // Feather the local pass across the original surf. Maintain its
   // opacity on the landward side even where the coarse mask is empty.
   oceanWeight=max(oceanWeight,beach.y*smoothstep(-17.,-12.,beach.x));
   beach.y=min(1.,beach.y/max(.001,oceanWeight));
  }
  if(blueWater&&oceanWeight<1.){''')
    swap('eastSea(shelf,waveScale,.25*s)', 'eastSea(shelf,waveScale,.25*s,beach,sampleColor)')
    return engine
