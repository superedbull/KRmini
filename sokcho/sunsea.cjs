// Run only after the region's ordinary engine and CPU patches. The shared
// Iksan sources and all other regions keep their existing water renderer.
const ocean=`
 uniform highp sampler2D seaMap,seaChop;
 uniform vec4 seaGrid;
 uniform vec3 seaEye;
 vec4 chop(vec2 p,float size){
  return textureLod(seaChop,p/256.,max(0.,log2(max(.01,size))))-.5;
 }
 vec3 eastSea(vec4 shelf,float footprint,float shadow){
  vec2 p=wp.xz;
  float t=uParams.z;
  float shore=max(0.,shelf.g*255.-16.);
  float shallow=1.-smoothstep(4.,151.,shore);
  float offshore=smoothstep(.014,.81,shelf.b);
  vec3 v=normalize(seaEye-wp);
  vec2 wind=vec2(.888,-.460);
  vec2 xz=vec2(dot(p,wind),dot(p,vec2(-wind.y,wind.x)));
  vec4 swell=chop(xz*vec2(.085,.038)+vec2(t*.20,t*.013),footprint*.085);
  vec4 chop1=chop(xz*vec2(.65,.29)+vec2(t*.85,-t*.12)+swell.xy,footprint*.65);
  vec4 chop2=chop(p*vec2(2.8,1.56)+vec2(t*1.3,t*.38)+chop1.zw,footprint*2.8);
  vec4 micro=chop(xz*vec2(9.6,4.1)+vec2(t*2.7,-t*1.8)+chop2.zw,footprint*9.6);
  // Increasing phase at fixed position advects the wave toward smaller
  // distances from shore. Short crests bend with the local coastline.
  float d=shore+3.5*swell.x+1.33*chop1.y+.51*chop2.y+.24*micro.a;
  float phase=(d+3.6*t)/23.6;
  float ramp=fract(phase+.5)-.5;
  float nearField=1.-smoothstep(2.,14.,footprint);
  float offshorePhase=dot(p,vec2(.181,-.075))+t*.93+3.7*swell.z;
  float crossSea=sin(dot(p,vec2(.126,-.104))+t*.71+3.8*swell.x);
  float swellHeight=.59*sin(offshorePhase)+.41*crossSea;
  float lift=mix(swellHeight,sin(6.2831853*ramp),shallow)*nearField;
  vec2 slope=swell.xy*.127+chop1.xy*.146+chop2.xy*.115+micro.zw*.092+wind*lift*.063;
  vec3 normal=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-v,normal);
  float grazing=1.-clamp(dot(normal,v),0.,1.);
  float fresnel=.08+.77*grazing*grazing*grazing;
  vec3 deep=mix(vec3(.037,.413,.608),vec3(.023,.223,.392),offshore);
  vec3 water=mix(deep,vec3(.115,.704,.703),shallow);
  water+=vec3(.027,.078,.075)*(swell.z+.41*chop1.a+.43*lift);
  vec3 sky=mix(vec3(.265,.581,.775),uFogEve.xyz,.31+.49*grazing);
  water=mix(water,sky,fresnel);
  // A broad, coloured reflection sits beneath narrow moving highlights.
  // No moonlight substitute after the daylight source disappears.
  float alignment=clamp(dot(ray,uSunDay.xyz),0.,1.);
  float disk=pow(alignment,1180.);
  float halo=pow(alignment,51.);
  float light=shadow*smoothstep(.45,.83,uSunDay.w);
  vec3 sunTint=mix(vec3(1.,.963,.847),vec3(1.,.559,.21),uFogEve.w);
  water+=sunTint*light*(.26*halo+2.25*disk);
  if(shore<114.){
   float exposure=shelf.a*(1.-smoothstep(14.,114.,shore));
   float eddy=chop2.x+micro.y*.67+chop1.a*.74;
   float breakUp=smoothstep(-.34,.19,swell.w+chop1.g*.37+eddy*.75);
   float blur=min(.23,.014+footprint*.026);
   float curl=1.-smoothstep(.018,.018+blur,abs(ramp));
   float lace=(1.-smoothstep(.012,.34,ramp))*smoothstep(-.047,.012,ramp)
             *smoothstep(-.12,.36,eddy);
   // The wash line runs ashore and recedes, leaving a thin broken fringe.
   float wash=7.2-4.24*sin(t*.958+swell.g*1.36);
   float strand=1.-smoothstep(.21,1.54+footprint,abs(d-wash));
   float churn=(1.-smoothstep(0.,14.,shore))*smoothstep(-.23,.31,eddy);
   float foam=max(nearField*(curl*breakUp+lace*.73),max(strand*(.43+.53*breakUp),churn*.71));
   foam=mix(.108,foam,nearField);
   water=mix(water,vec3(.913,.989,.994),clamp(exposure*foam,0.,.96));
  }
  return max(vec3(.012),water);
 }
`
function cpu(s,patch){
 return patch('sunsea.cpu',s,[
  ['function software(){','function software(){\n const surf=seaField.software();let marking=false'],
  ['let clr=occl===1?shadowRGB:rgb','let clr=occl===1?shadowRGB:rgb\n       if(marking)surf.clear(q)'],
  ['if(G-B>18&&G-R>0){',`if(marking&&Y<.36&&B-R>23&&G-R>12&&B>=G){
         const d=surf.mark(q,X,Z,occl)
         if(d>=0){
          const near=1-smooth(clamp(d/187,0,1)),weight=surf.weight
          R=mix(R,15+28*near,weight);G=mix(G,98+83*near,weight);B=mix(B,151+37*near,weight)
         }
        }
        if(G-B>18&&G-R>0){`],
  ['zbuf=new Float32Array(W*H).fill(-10000);raster(baseMesh);raster(architecturalMesh);',
   'surf.reset(W*H,L);marking=surf.active\n   zbuf=new Float32Array(W*H).fill(-10000);raster(baseMesh);raster(architecturalMesh);marking=false;surf.finish();'],
  ['raster(buf.subarray(0,ptr));ctx.putImageData','surf.draw(pixels,simTime,L)\n  raster(buf.subarray(0,ptr));ctx.putImageData']
 ])
}
module.exports=function sunsea(s,patch,f='engine'){
 if(f==='cpu')return cpu(s,patch)
 // Leave buildings, trees, signs and their depth in the still target. Only
 // replay the visible terrain batches behind that depth for a coastal view.
 const start=s.indexOf('   if(vr.b3.length){'),end=s.indexOf('   // 4) Alpha-cutout',start)
 if(start<0||end<start)throw Error('Cannot locate the shared terrain pass')
 const ground=s.slice(start,end)
 const groundWithSeaEye=ground.replace('G.useProgram(groundProg)','G.useProgram(groundProg)\n    // A finite reflection viewpoint gives the orthographic map a bounded\n    // path of glitter instead of lighting every parallel ray at once.\n    const range=max(24,max(width,heightPx)/scale*1.13)\n    G.uniform3f(u(\'seaEye\',groundProg),eye?eye.x:centerX-si*cp*range,eye?eye.y:sp*range,eye?eye.z:centerZ+co*cp*range)')
 return patch('sunsea.engine',s,[
  ["bindWaterfront(G,name=>u(name,groundProg))","bindWaterfront(G,name=>u(name,groundProg))\n seaField.bind(G,name=>u(name,groundProg))"],
  ['uniform vec4 roadArea[4],bounds;\n uniform vec2 roadAxis;\n uniform sampler2DShadow depthMap;','uniform vec4 roadArea[4],bounds;\n uniform vec2 roadAxis;\n uniform sampler2DShadow depthMap;'+ocean],
  ['if(water.r>.25 && sampleColor.b-sampleColor.r>.09 && sampleColor.g-sampleColor.r>.045 && sampleColor.b>=sampleColor.g){',`
  bool blueWater=water.r>.25 && sampleColor.b-sampleColor.r>.09 && sampleColor.g-sampleColor.r>.045 && sampleColor.b>=sampleColor.g;
  vec4 shelf=texture(seaMap,(wp.xz-seaGrid.xy)*seaGrid.zw);
  float oceanWeight=blueWater&&water.g<.05&&wp.y<.36?shelf.r:0.;
  if(blueWater&&oceanWeight<1.){`],
  ['float plant=smoothstep(.014,.12,sampleColor.g-sampleColor.b)',`if(oceanWeight>0.){
   c=mix(c,shade,oceanWeight*(1.-smoothstep(.23,.72,day)));
   sampleColor=mix(sampleColor,eastSea(shelf,waveScale,.25*s),oceanWeight);
  }
  float plant=(1.-oceanWeight)*smoothstep(.014,.12,sampleColor.g-sampleColor.b)`],
  ['c+=vec3(.31,.21,.07)*(.7-day);','c+=vec3(.31,.21,.07)*(.7-day)*(1.-oceanWeight);'],
  [ground,'   if(!liveSea)drawTerrain(vr)\n'],
  ['  function drawCity(){',`  const liveSea=!!savedView&&seaField.visible()
  function drawTerrain(vr){
`+groundWithSeaEye+`  }
  function drawCity(){`],
  ['  else drawCity()\n  const hasDynCars=', '  else drawCity()\n  if(liveSea)drawTerrain(getCityRanges(view,false))\n  const hasDynCars=']
 ])
}
