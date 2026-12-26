const palettes=[]
function paint(str){
 let a=str.split(' ').map(s=>parseInt(s,16))
 palettes.push([a[0],a[1]??a[0],a[2]??a[0],a[3]??a[0]])
 return palettes.length-1
}
const lawn=paint('9dc865 78b350 ccb05d e2ecf3'),turf=paint('85b75a 65a548 c3a45a d6e6e9'),forest=paint('68994d 447e40 93783d b8cfd6')
const fields=['bcd968 94bb45 f7c458 f0f4ef','d4df82 afd35e ecc277 e5f0f5','a9d676 91c148 d9ac4e cddfe8','e3d58d a9c86a e4a746 f3f5f4','bfd978 86be57 eeb949 e6eff0','96c962 73ae51 ce984e d9e5e9'].map(paint)
const leaves=['466a35 315832 995136 adbec4','567a3b 3d6b37 b37031 c2cdca','355d3b 255536 9b4b31 a9bcbc','668446 427437 b68137 d0d5d1','456c49 296347 8e523b b9cfd0','739344 45713c d69339 cfdcd2','517e45 34673e bc5933 d0dedc','365d42 275836 a57338 b9c8ce'].map(paint)
const pine=paint('307250 185741 3d7542 618c8b'),darkpine=paint('235e44 185344 275c43 407171')
const wood=paint('875437'),soil=paint('b78654'),cut=paint('936344'),sand=paint('ead69d'),path=paint('f8e8c6  f5e2be e9d6ad e5e5de'.replace('  ',' ')),river=paint('4cbfcb 3eb8cc 56b6c8 88bcd7'),foam=paint('a7eee4'),blue=paint('358fc0'),roof=paint('38495a 38495a 38495a e3edf5'),stone=paint('ded7c2'),slate=paint('aca690'),white=paint('fcfaf0'),cream=paint('f6edd7'),grey=paint('a3b1b3'),road=paint('858f91'),steel=paint('405465'),glass=paint('5288a3'),brick=paint('b34d30'),red=paint('e25735'),gold=paint('fba231'),aqua=paint('42c3ce'),skyblue=paint('84cada'),lamp=paint('ffdb84'),black=paint('28363d')
let buf=new Float32Array(27*310000),ptr=0,tint=1,glow=0,storeyPitch=0
function tri(a,b,c,m,v=1,sign=0){
 const u=b[0]-a[0],w=b[1]-a[1],j=b[2]-a[2],i=c[0]-a[0],k=c[1]-a[1],l=c[2]-a[2]
 let X=w*l-j*k,Y=j*i-u*l,Z=u*k-w*i,r=(sign||(Y<0?-1:1))/(sqrt(X*X+Y*Y+Z*Z)||1)
 if(r<0){const t=b;b=c;c=t}
 if(ptr+27>buf.length){let b=new Float32Array(buf.length*1.5);b.set(buf);buf=b}
 for(let p of [a,b,c]){
  buf[ptr++]=p[0];buf[ptr++]=p[1];buf[ptr++]=p[2];buf[ptr++]=X*r;buf[ptr++]=Y*r;buf[ptr++]=Z*r;buf[ptr++]=p[3]??(m+storeyPitch/32);buf[ptr++]=p[4]??(v*tint);buf[ptr++]=glow
 }
}
function quad(a,b,c,d,m,v=1,s=0){tri(a,b,c,m,v,s);tri(c,d,a,m,v,s)}
function rect(x,y,z,w,d,a=0){
 let X=cos(a)*w*.5,Z=sin(a)*w*.5,T=sin(a)*d*.5,V=cos(a)*d*.5
 return [[x-X+T,y,z-Z-V],[x+X+T,y,z+Z-V],[x+X-T,y,z+Z+V],[x-X-T,y,z-Z+V]]
}
function join(a,b,m,v=1){
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],b[i],b[j],a[j],m,v,1)}
}
function box(x,y,z,w,h,d,m,a=0,t=w,l=d,cap=m){
 let base=rect(x,y,z,w,d,a),top=rect(x,y+h,z,t,l,a)
 join(base,top,m);quad(...top,cap)
}
function ring(x,y,z,w,d=w,n=8,a=0){
 return Array.from({length:n},(_,i)=>[x+w*cos(i*TAU/n+a),y,z+d*sin(i*TAU/n+a)])
}
function hull(r,m,v=1){for(let i=2;i<r.length;i++)tri(r[0],r[i-1],r[i],m,v)}
function disk(x,y,z,w,d,m,n=18){hull(ring(x,y,z,w,d,n),m)}
function spire(x,y,z,r,h,m,n=6,tw=0){
 let base=ring(x,y,z,r,r,n,tw);for(let i=0;i<n;i++)tri(base[i],base[(i+1)%n],[x,y+h,z],m)
}
const world=$('scene'),back=$('sky'),bg=back.getContext('2d')
// [NG-06] alpha:false unlocks Windows DirectComposition zero-copy flip presentation (sky moved to GPU pass)
let gl=world.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:false})
let width,heightPx,dpr,cam,frameView,season=0,minutes=870,skyKey='',mapKey='',yaw,pitch,scale,centerX,centerZ,sx,sy,co,si,cp,sp,view
const colorRGB=int=>[int>>16,(int>>8)&255,int&255],blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
function daylight(){
 let t=(gl?minutes:round(minutes/6)*6)/60,daylen=[13,14.45,11.4,9.8][season],dir=(t-12.5)*Math.PI/daylen
 let h=cos(dir),day=smooth(clamp((h+.23)*2.47,0,1)),dusk=exp(-(((h-.005)/.225)**2))
 let sky1=blend(blend([17,26,63],[162,212,239],day),[147,132,183],dusk),sky2=blend(blend([27,54,86],[230,244,246],day),[255,177,127],dusk)
 let a=max(.22,h*1.04),b=sin(dir),r=hypot(a,b,.55)
 return {day,dusk,sky1,sky2,sun:[-b/r,a/r,.55/r]}
}
function project(x,y,z){
 let X=x-centerX,Z=z-centerZ
 if(eye){
  let h=y-eye.y,along=X*si-Z*co,w=along*cp-h*sp
  if(w<.38)return [-1e7,-1e7]
  return [sx+focal*(X*co+Z*si)/w,sy-focal*(h*cp+along*sp)/w]
 }
 return [sx+(X*co+Z*si)*scale,sy+((-X*si+Z*co)*sp-y*cp)*scale]
}
function groundPt(x,y){
 let u=(x-sx)/scale,v=(y-sy)/(sp*scale)
 return [centerX+co*u-si*v,centerZ+si*u+co*v]
}
function prepareCamera(){
 if(eye){
  yaw=eye.a;pitch=eye.e;centerX=eye.x;centerZ=eye.z
  co=cos(yaw);si=sin(yaw);cp=cos(pitch);sp=sin(pitch)
  sx=width*.5;sy=heightPx*.5;scale=4
  focal=max(.57*width,.84*heightPx)*eye.zoom
  let rx=2*focal/width,ry=2*focal/heightPx,far=6500,near=.38,k=(far+near)/(far-near)
  let a=si*cp,b=-sp,c=-co*cp
  view=new Float32Array([co*rx,si*sp*ry,a*k,a,0,cp*ry,b*k,b,si*rx,-co*sp*ry,c*k,c,0,0,-2*near*far/(far-near),0])
  for(let i=0;i<4;i++)view[12+i]-=view[i]*eye.x+view[i+4]*eye.y+view[i+8]*eye.z
  return
 }
 yaw=cam.a;pitch=cam.e;centerX=cam.x;centerZ=cam.z
 co=cos(yaw);si=sin(yaw);cp=cos(pitch);sp=sin(pitch);scale=cam.k
 sx=width/2+cam.px;sy=heightPx/2+cam.py
 view=new Float32Array([co*2*scale/width,si*sp*2*scale/heightPx,si*cp/7200,0,0,cp*2*scale/heightPx,-sp/7200,0,si*2*scale/width,-co*sp*2*scale/heightPx,-co*cp/7200,0,2*cam.px/width,-cam.py*2/heightPx,0,1])
 for(let i=0;i<3;i++)view[12+i]-=view[i]*centerX+view[8+i]*centerZ
}
function makeGL(){
 const G=gl
 // [NG-01] Per-frame std140 UBO (FrameGlobals, 256B) eliminates 60+ redundant uniform calls/frame
 const uboSnippet=`
 layout(std140) uniform FrameGlobals {
  mat4 view;
  mat4 light;
  vec4 uSunDay;
  vec4 uFogEve;
  vec4 uEyeZoom;
  vec4 uAtmo;
  vec4 uParams;
  vec4 uCamInfo;
  vec4 uRight;
  vec4 uUp;
 };`
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 data;
 layout(location=3) in vec3 offsetRail;`+uboSnippet+`
 uniform sampler2D palette;
 out vec3 col;
 out vec3 shade;
 out vec3 spot;
 out vec3 wp;
 out vec3 attributeV;
 out vec3 faceN;
 void main(){
 wp=pos+offsetRail;faceN=norm;
 attributeV=vec3(data.z,dot(pos.xz,vec2(-norm.z,norm.x)),data.x);
 if(data.z< -2000.)attributeV.yz=data.xy;
 if(data.z< -780.&&data.z> -990.)attributeV.yz=vec2(fract(data.x)*2.,(data.y-1.)/.135);
 gl_Position=view*vec4(wp,1.);
 vec3 base=texelFetch(palette,ivec2(int(data.x),0),0).rgb*data.y;
 float day=uSunDay.w;
 float N=max(dot(norm,uSunDay.xyz),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),uFogEve.w);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warm*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 if (data.z>.01){
 float power=data.z*(1.-day)*(.68+.32*sin(floor(pos.z*.13)+floor(pos.x*.17)));
 shade=mix(shade,vec3(1.25,.87,.37),power);
 }
 }`
 const shadowSnippet=`
 float shadowFactor(vec3 spot,float stepSize,sampler2DShadow depthMap,bool fast){
  vec3 p=spot-vec3(0.,0.,max(.000023,stepSize*.65));
  if(abs(p.x-.5)>.492||abs(p.y-.5)>.492)return 3.;
  if(fast)return texture(depthMap,p)*4.;
  vec2 o=vec2(stepSize,0.);
  return texture(depthMap,p+o.xyy)+texture(depthMap,p-o.xyy)+texture(depthMap,p+o.yxy)+texture(depthMap,p-o.yxy);
 }`
 // [OPT-01] + [NG-01] + [NG-07] Early-Z static opaque shader with UBO, window ALU fast-path & distance 1-tap PCF LOD
 const fsStatic=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;`+uboSnippet+`
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float day=uSunDay.w,zoom=uEyeZoom.w;
 float camDist=uAtmo.w>.5?distance(wp,uAtmo.xyz):0.;
 bool fastSh=(uAtmo.w<.5&&zoom<1.15)||(uAtmo.w>.5&&camDist>160.);
 float s=shadowFactor(spot,uParams.x,depthMap,fastSh);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x < -780.){
  vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-wp,uAtmo.w));
  float fresnel=pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
  vec3 R=reflect(-V,faceN);
  vec2 uv=attributeV.yz;
  vec2 slope=vec2(dot(V.xz,vec2(-faceN.z,faceN.x)),V.y)/max(.18,abs(dot(V,faceN)));
  vec2 inside=uv-slope*vec2(.21,.34);
  float backWall=smoothstep(.02,.1,min(inside.x,1.-inside.x))*smoothstep(.02,.16,min(inside.y,1.-inside.y));
  float edge=smoothstep(.015,.073,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  float curtain=(.5+.5*cos(inside.x*64.))*(1.-smoothstep(.07,.21,min(inside.x,1.-inside.x)));
  float pane=.5+.5*sin(R.x*7.+R.z*18.+wp.y*.28);
  float room=smoothstep(4.,11.,zoom+uAtmo.w*8.);
  c*=mix(1.,(.74+.23*backWall+.16*curtain)*(.65+.35*edge),room);
  c+=vec3(.055,.079,.095)*day*(.12+pane*.39+fresnel*1.38+smoothstep(-.25,.35,R.y)*.47);
  if(attributeV.x< -800.5)c=mix(c,vec3(.97,.73,.42)*(.72+.16*backWall+.12*edge),1.-day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  if(attributeV.x < -690.){
   vec3 unit=wp*2.87;
   float twigMask=sin(unit.x+cos(unit.y*2.4))*sin(unit.z+sin(unit.y*1.73));
   float leaf=.5+.5*sin(unit.x*3.61+unit.y*5.7+sin(unit.z*3.2))*cos(unit.z*4.43+unit.y*2.76);
   c*=.82+noise*.23+.24*twigMask+.21*leaf;
  }else{
   if(attributeV.x < -665.){
    float row=wp.y*12.4;
    vec2 uv=vec2(attributeV.y*4.52+.5*mod(floor(row),2.),row);
    float detail=1.-smoothstep(.5,2.4,fwidth(row));
    vec2 d=min(fract(uv),1.-fract(uv));
    float mortar=1.-smoothstep(.009,.074,min(d.x*1.9,d.y));
    float seed=fract(52.982*fract(dot(floor(uv),vec2(.06711,.005837))));
    c=c*(.94+.16*seed)+vec3(.11,.143,.135)*mortar*detail;
    c+=vec3(.182,.083,.031)*(1.-day)*(.57+.43*cos(1.43*attributeV.y));
   }else if(attributeV.x < -.5){
    vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-wp,uAtmo.w));
    float rise=-attributeV.x-wp.y;
    vec2 uv=vec2(attributeV.y*.32,rise/max(1.6,fract(attributeV.z)*32.));
    vec2 f=fract(uv);
    float amount=zoom>.35?mix(.36,step(.126,f.x)*step(f.x,.87)*step(.238,f.y)*step(f.y,.836),smoothstep(.35,1.4,zoom)):.36;
    float randomLight=fract(sin(dot(floor(uv),vec2(12.13,74.791)))*43758.5453);
    vec3 glassColor=c*vec3(.25,.35,.41)+vec3(.017,.034,.051)+.08*day*pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
    glassColor=mix(glassColor,vec3(1.,.80,.45),step(.56,randomLight)*(1.-day));
    if(zoom>.9){
     float fadeIn=smoothstep(.9,3.,zoom);
     float frame=1.-smoothstep(.009,.024,min(abs(f.x-.5),abs(f.y-.43)));
     float rail=(1.-smoothstep(.006,.015,abs(f.y-.678)))*.88;
     glassColor=mix(glassColor,c*.86,max(frame,rail)*fadeIn);
     float blind=step(f.y,.29+.09*randomLight)*step(.47,randomLight);
     float baluster=(1.-smoothstep(.055,.10,abs(fract(f.x*16.)-.5)))*step(.68,f.y);
     glassColor=mix(glassColor,c*.78,(.44*blind+.69*baluster)*fadeIn);
    }
    glassColor*=.90+.14*f.y+.035*sin(floor(uv.x)*3.64);
    glassColor*=.75+.25*smoothstep(.24,.42,f.y);
    c=mix(c,glassColor,amount*.99);
    if(zoom>.6)c*=1.-.12*step(.91,f.y)*smoothstep(.6,1.8,zoom);
   }
   c*=.989+.022*noise;
  }
 }
 float haze=smoothstep(180.,2000.,camDist)*uAtmo.w;
 color=vec4(mix(c,uFogEve.xyz,haze*.86),1.);
 }`
 // [OPT-01] + [NG-01] + [NG-07] Dynamic opaque shader using FrameGlobals UBO & distance 1-tap PCF LOD
 const fsDyn=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;`+uboSnippet+`
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float day=uSunDay.w,zoom=uEyeZoom.w;
 float camDist=uAtmo.w>.5?distance(wp,uAtmo.xyz):0.;
 bool fastSh=(uAtmo.w<.5&&zoom<1.15)||(uAtmo.w>.5&&camDist>160.);
 float s=shadowFactor(spot,uParams.x,depthMap,fastSh);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x< -780.){
  vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-wp,uAtmo.w));
  float fresnel=pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
  vec3 R=reflect(-V,faceN);
  vec2 uv=attributeV.yz;
  vec2 slope=vec2(dot(V.xz,vec2(-faceN.z,faceN.x)),V.y)/max(.18,abs(dot(V,faceN)));
  vec2 inside=uv-slope*vec2(.21,.34);
  float backWall=smoothstep(.02,.1,min(inside.x,1.-inside.x))*smoothstep(.02,.16,min(inside.y,1.-inside.y));
  float edge=smoothstep(.015,.073,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  float curtain=(.5+.5*cos(inside.x*64.))*(1.-smoothstep(.07,.21,min(inside.x,1.-inside.x)));
  float pane=.5+.5*sin(R.x*7.+R.z*18.+wp.y*.28);
  float room=smoothstep(4.,11.,zoom+uAtmo.w*8.);
  c*=mix(1.,(.74+.23*backWall+.16*curtain)*(.65+.35*edge),room);
  c+=vec3(.055,.079,.095)*day*(.12+pane*.39+fresnel*1.38+smoothstep(-.25,.35,R.y)*.47);
  if(attributeV.x< -800.5)c=mix(c,vec3(.97,.73,.42)*(.72+.16*backWall+.12*edge),1.-day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,camDist)*uAtmo.w;
 color=vec4(mix(c,uFogEve.xyz,haze*.86),1.);
 }`
 // [OPT-01] + [NG-01] + [NG-07] Ground shader with Nearest-to-Farthest Clipmap Early-Out & distance 1-tap PCF LOD
 const fsGround=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;`+uboSnippet+`
 uniform highp sampler2D ground,localMap,shoreAtlas;
 uniform int mapLevels;
 uniform vec4 roadArea[4],bounds;
 uniform vec2 roadAxis;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float day=uSunDay.w,foliage=uParams.y,waterClock=uParams.z;
 float camDist=uAtmo.w>.5?distance(wp,uAtmo.xyz):0.;
 bool fastSh=(uAtmo.w<.5&&uEyeZoom.w<1.15)||(uAtmo.w>.5&&camDist>160.);
 float s=shadowFactor(spot,uParams.x,depthMap,fastSh);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x < -990.){
  vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-wp,uAtmo.w));
  vec3 sampleColor;
  if(mapLevels==1){
   vec2 delta=wp.xz-roadArea[0].xy;
   vec2 uv=vec2(dot(delta,roadAxis),dot(delta,vec2(-roadAxis.y,roadAxis.x)))*roadArea[0].zw+.5;
   if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)sampleColor=texture(ground,(wp.xz-bounds.xy)/bounds.zw,-.26).rgb;
   else sampleColor=texture(localMap,uv,-.48).rgb;
  }else if(mapLevels==4){
   vec2 dx=dFdx(wp.xz)*.40,dy=dFdy(wp.xz)*.40;
   sampleColor=vec3(0.);
   float rem=1.;
   for(int i=0;i<4;i++){
    vec4 area=roadArea[i];
    vec2 local=(wp.xz-area.xy)*area.zw;
    float edge=max(abs(local.x),abs(local.y));
    if(edge>=.484)continue;
    float w=1.-smoothstep(.397,.484,edge);
    vec2 tile=vec2(float(i%2),float(i/2));
    vec3 texel=textureGrad(localMap,(tile+local+.5)*.5,dx*area.zw,dy*area.zw).rgb;
    sampleColor+=texel*(rem*w);
    rem*=(1.-w);
    if(rem<.001)break;
   }
   if(rem>.001)sampleColor+=texture(ground,(wp.xz-bounds.xy)/bounds.zw,-.26).rgb*rem;
  }else{
   sampleColor=texture(ground,(wp.xz-bounds.xy)/bounds.zw,-.26).rgb;
  }
  float waveScale=length(fwidth(wp.xz));
  if(sampleColor.r<.289 && sampleColor.b-sampleColor.r>.153 && sampleColor.g-sampleColor.r>.121 && sampleColor.b>=sampleColor.g){
   ivec2 block=ivec2(floor(wp.xz/128.));
   ivec2 page=ivec2(texelFetch(shoreAtlas,clamp(block+64,ivec2(0),ivec2(127)),0).rg*255.+.5);
   vec2 pos=vec2(page*128+32)+mod(wp.xz,128.)*.5;
   bool hasPage=any(notEqual(page,ivec2(0)));
   float axis=hasPage?floor(texelFetch(shoreAtlas,ivec2(pos),0).g*255.+.5):0.;
   float flow=axis>0.&&axis<128.?1.:0.;
   float angle=(axis-64.)*.04986655;
   vec2 xy=wp.xz-waterClock*.43*flow*vec2(cos(angle),sin(angle));
   float q=sin(dot(xy,vec2(.39,.85))+waterClock*.76)+.58*sin(dot(xy,vec2(-1.09,.35))-waterClock*.91);
   float r=sin(xy.y*5.7+xy.x*.84+q*1.8+waterClock*1.71)*(1.-smoothstep(.11,.76,waveScale));
   float f=sin(xy.y*16.2+xy.x*2.31-q*2.15-waterClock*2.1)*(1.-smoothstep(.025,.28,waveScale));
   vec3 normal=normalize(vec3(.032*(r+q),1.,.035*(r+f))*(vec3(1.+.6*flow,1.,1.+.6*flow)));
   vec3 ray=reflect(-V,normal);
   float grazing=1.-clamp(abs(ray.y),0.,1.);
   float shallow=smoothstep(.196,.272,sampleColor.r);
   vec3 tint=mix(sampleColor,vec3(.59,.55,.36),shallow*.39);
   vec3 reflected=mix(vec3(.49,.70,.78),uFogEve.xyz,.3+.42*grazing);
   float presence=0.;
   if(hasPage&&waveScale<1.8&&ray.y>.012&&ray.y<.995){
    vec3 slope=ray/max(.08,length(ray.xz));
    float reach=1.6;
    for(int i=0;i<11;i++){
     vec2 hit=texelFetch(shoreAtlas,ivec2(pos+.5*reach*slope.xz),0).rg*255.;
     float y=wp.y+reach*slope.y;
     if(hit.r>y&&hit.g>140.){
      bool crown=hit.g>185.;
      if(!crown||hit.r-y<.25*(hit.g-192.)+.45){
       vec3 leafTint=foliage>2.5?vec3(.53,.59,.58):foliage>1.5?vec3(.54,.31,.12):vec3(.125,.275,.175);
       float windows=smoothstep(.34,.46,abs(fract((hit.r-y)*.31)-.5));
       vec3 wallTint=mix(vec3(.35,.46,.49),vec3(.68,.67,.59),windows);
       presence=(1.-smoothstep(37.,57.,reach))*(1.-smoothstep(1.0,1.8,waveScale));
       reflected=mix(reflected,crown?leafTint*(.89+.14*q):wallTint,presence);
       break;
      }
     }
     reach=reach*1.22+1.32;
    }
   }
   float fresnel=.12+.46*grazing*grazing+.33*presence;
   float alignment=max(0.,dot(ray,uSunDay.xyz));
   float glint=pow(alignment,97.)*(.3+.7*smoothstep(-.36,.86,r+f))*(1.-presence);
   sampleColor=mix(tint,reflected,fresnel*(1.-.41*shallow));
   sampleColor+=vec3(.76,.95,1.)*(.029*r+.021*f+.012*q)
             +vec3(.83,.74,.54)*day*glint;
  }
  float plant=smoothstep(.014,.12,sampleColor.g-sampleColor.b)*smoothstep(-.065,.055,sampleColor.g-sampleColor.r);
  if(foliage>2.5)sampleColor=mix(sampleColor,vec3(.90,.95,.98),plant*.94);
  else if(foliage>1.5)sampleColor=mix(sampleColor,vec3(.89,.64,.30),plant*.63);
  else if(foliage>.5)sampleColor=mix(sampleColor,sampleColor*vec3(.82,.96,.91),plant);
  vec2 pavement=wp.xz*43.0;
  float grain=fract(52.982*fract(dot(floor(pavement),vec2(.06711,.005837))));
  c*=sampleColor*(1.+(.057*grain-.0285)*(1.-smoothstep(4.,25.,distance(wp,uAtmo.xyz))));
  if(day<.7 && sampleColor.r<.56 && sampleColor.b>.50 && sampleColor.g<.6)
   c+=vec3(.31,.21,.07)*(.7-day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,distance(wp,uAtmo.xyz))*uAtmo.w;
 color=vec4(mix(c,uFogEve.xyz,haze*.86),1.);
 }`
 // [OPT-01] + [NG-01] Cutout shader using FrameGlobals UBO
 const fsCutout=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;`+uboSnippet+`
 uniform highp sampler2D artwork;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float day=uSunDay.w;
 float s=shadowFactor(spot,uParams.x,depthMap,false);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x < -3900.){
  vec4 leaves=texture(artwork,attributeV.yz);
  if(leaves.a<.43)discard;
  c=leaves.rgb*(.31+.69*day)*(.77+.085*s);
 }else if(attributeV.x < -2000.){
  vec4 artRGBA=texture(artwork,attributeV.yz);
  if(artRGBA.a<.41)discard;
  vec3 art=artRGBA.rgb;
  if(attributeV.x< -3199.)c=art*mix(vec3(.27,.32,.44),vec3(.67+.075*s),day);
  else c=art*mix(vec3(.84,.82,.76),vec3(.68+.069*s),day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,distance(wp,uAtmo.xyz))*uAtmo.w;
 color=vec4(mix(c,uFogEve.xyz,haze*.86),1.);
 }`
 // [OPT-02] + [NG-01] GPU instanced shaders using FrameGlobals UBO
 const vsTreeInst=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=1) in vec3 lnorm;
 layout(location=2) in vec2 lmeta;
 layout(location=3) in vec4 instPosR;
 layout(location=4) in vec2 instRotMat;`+uboSnippet+`
 uniform sampler2D palette;
 out vec3 col,shade,spot,wp,attributeV,faceN;
 void main(){
 float r=instPosR.w,ang=instRotMat.x*(lmeta.x>1.5?14.:1.),cs=cos(ang),sn=sin(ang);
 vec2 rxz=vec2(lpos.x*cs-lpos.z*sn,lpos.x*sn+lpos.z*cs);
 vec3 norm=vec3(lnorm.x*cs-lnorm.z*sn,lnorm.y,lnorm.x*sn+lnorm.z*cs);
 if(lmeta.x>1.5)wp=instPosR.xyz+vec3(rxz.x*r,(1.83+lpos.y)*r,rxz.y*r);
 else if(lmeta.x>.5)wp=instPosR.xyz+vec3(rxz.x,1.56*r,rxz.y);
 else wp=instPosR.xyz+vec3(rxz.x,-.28,rxz.y);
 faceN=norm;
 float matIdx=lmeta.x>1.5?instRotMat.y:`+bark+`.;
 float gFlag=lmeta.x>1.5?-720.:0.;
 attributeV=vec3(gFlag,0.,matIdx);
 gl_Position=view*vec4(wp,1.);
 vec3 base=texelFetch(palette,ivec2(int(matIdx),0),0).rgb*lmeta.y;
 float day=uSunDay.w;
 float N=max(dot(norm,uSunDay.xyz),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),uFogEve.w);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warm*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 }`
 const vsTreeShadow=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=2) in vec2 lmeta;
 layout(location=3) in vec4 instPosR;
 layout(location=4) in vec2 instRotMat;`+uboSnippet+`
 void main(){
 float r=instPosR.w,ang=instRotMat.x*(lmeta.x>1.5?14.:1.),cs=cos(ang),sn=sin(ang);
 vec2 rxz=vec2(lpos.x*cs-lpos.z*sn,lpos.x*sn+lpos.z*cs);
 vec3 wp;
 if(lmeta.x>1.5)wp=instPosR.xyz+vec3(rxz.x*r,(1.83+lpos.y)*r,rxz.y*r);
 else if(lmeta.x>.5)wp=instPosR.xyz+vec3(rxz.x,1.56*r,rxz.y);
 else wp=instPosR.xyz+vec3(rxz.x,-.28,rxz.y);
 gl_Position=light*vec4(wp,1.);
 }`
 const vsCarInst=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=1) in vec3 lnorm;
 layout(location=2) in vec2 lmeta;
 layout(location=3) in vec4 instPos;
 layout(location=4) in vec2 instRotMat;`+uboSnippet+`
 uniform float uMinDist;
 uniform sampler2D palette;
 out vec3 col,shade,spot,wp,attributeV,faceN;
 void main(){
 if(uMinDist>.5&&uAtmo.w>.5&&length(instPos.xz-uAtmo.xz)<uMinDist){gl_Position=vec4(2.,2.,2.,1.);col=shade=spot=wp=attributeV=faceN=vec3(0.);return;}
 vec3 lp=lpos,ln=lnorm;
 float gr=instPos.w;
 if(abs(gr)>.0005){
  float ca=inversesqrt(1.+gr*gr),sa=ca*gr;
  lp=vec3(ca*lpos.x-sa*lpos.y,sa*lpos.x+ca*lpos.y,lpos.z);
  ln=vec3(ca*lnorm.x-sa*lnorm.y,sa*lnorm.x+ca*lnorm.y,lnorm.z);
 }
 float cs=cos(instRotMat.x),sn=sin(instRotMat.x);
 wp=instPos.xyz+vec3(lp.x*cs-lp.z*sn,lp.y,lp.x*sn+lp.z*cs);
 vec3 norm=vec3(ln.x*cs-ln.z*sn,ln.y,ln.x*sn+ln.z*cs);
 faceN=norm;
 float matIdx=lmeta.x< -.5?instRotMat.y:lmeta.x;
 float vShade=lmeta.y< -.01?-lmeta.y:1.;
 float glowVal=lmeta.y>.01?lmeta.y:0.;
 attributeV=vec3(0.,0.,matIdx);
 gl_Position=view*vec4(wp,1.);
 vec3 base=texelFetch(palette,ivec2(int(matIdx),0),0).rgb*vShade;
 float day=uSunDay.w;
 float N=max(dot(norm,uSunDay.xyz),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warmCol=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),uFogEve.w);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warmCol*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 if(glowVal>.01){
  float power=glowVal*(1.-day)*(.68+.32*sin(floor(wp.z*.13)+floor(wp.x*.17)));
  shade=mix(shade,vec3(1.25,.87,.37),power);
 }
 }`
 const vsBillboard=`#version 300 es
 precision highp float;
 layout(location=0) in vec2 corner;
 layout(location=1) in vec4 instPosRad;
 layout(location=2) in vec2 instRJ;`+uboSnippet+`
 out vec2 uv;
 out vec3 spot,wpOut;
 void main(){
 vec3 c=instPosRad.xyz;
 float rad=instPosRad.w,r=instRJ.x,j=instRJ.y;
 float d=(c.x-uCamInfo.x)*uRight.z-(c.z-uCamInfo.z)*uRight.x;
 float depth=d*uUp.y-(c.y-uCamInfo.y)*uEyeZoom.y;
 if(uCamInfo.w>.5&&(depth<.9||depth>730.)){gl_Position=vec4(2.,2.,2.,1.);uv=vec2(0.);spot=vec3(0.);wpOut=c;return;}
 float k=uCamInfo.w>.5?(uParams.w/max(depth,.9)):uParams.w;
 if(r*k*1.65<1.1){gl_Position=vec4(2.,2.,2.,1.);uv=vec2(0.);spot=vec3(0.);wpOut=c;return;}
 vec3 wp=c+rad*(corner.x*uRight.xyz+corner.y*uUp.xyz+.43*uEyeZoom.xyz);
 wpOut=wp;
 gl_Position=view*vec4(wp,1.);
 uv=vec2((j+.5+corner.x*.496)*.125,(7.5-corner.y*.496)*.125);
 spot=(light*vec4(wp+uEyeZoom.xyz*.112,1.)).xyz*.5+.5;
 }`
 const fsBillboard=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec2 uv;
 in vec3 spot,wpOut;`+uboSnippet+`
 uniform highp sampler2D artwork;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 vec4 leaves=texture(artwork,uv);
 if(leaves.a<.43)discard;
 float s=shadowFactor(spot,uParams.x,depthMap,true);
 vec3 c=leaves.rgb*(.31+.69*uSunDay.w)*(.77+.085*s);
 float haze=smoothstep(180.,2000.,distance(wpOut,uAtmo.xyz))*uAtmo.w;
 color=vec4(mix(c,uFogEve.xyz,haze*.86),1.);
 }`
 // [NG-07] GPU-instanced animated pedestrians (vertex-shader limb swing eliminates CPU stroke3/ribbon mesh building!)
 const vsPersonInst=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=1) in vec3 lnorm;
 layout(location=2) in vec2 lmeta; // x=partId (0=torso,1=head,2=cap,3=L-leg,4=R-leg,5=L-arm,6=R-arm,7=L-hand,8=R-hand), y=pivotY
 layout(location=3) in vec4 instPosSize; // xyz=pos, w=size
 layout(location=4) in vec4 instAnim;    // x=yaw, y=beat, z=col, w=jog
 `+uboSnippet+`
 uniform sampler2D palette;
 out vec3 col,shade,spot,wp,attributeV,faceN;
 void main(){
 float sz=instPosSize.w,yaw=instAnim.x,beat=instAnim.y,jog=instAnim.w;
 float lift=abs(beat)*(jog>.5?.074:.032);
 float lean=jog>.5?.12:.032;
 float part=lmeta.x;
 vec3 lp=lpos,ln=lnorm;
 if(part>2.5){
  float side=(part==3.||part==5.||part==7.)?1.:-1.;
  float isLeg=part<4.5?1.:0.;
  float ang=(isLeg>.5?(jog>.5?.62:.38):-(jog>.5?.75:.45))*beat*side;
  float csA=cos(ang),snA=sin(ang),py=lmeta.y;
  float dy=lp.y-py,dx=lp.x;
  lp.x=dx*csA-dy*snA;lp.y=py+dx*snA+dy*csA;
  float nx=ln.x,ny=ln.y;
  ln.x=nx*csA-ny*snA;ln.y=nx*snA+ny*csA;
 }
 lp.x+=lean*clamp((lp.y-.7)*.9,0.,1.);
 lp.y+=lift;
 lp*=sz;
 float cs=cos(yaw),sn=sin(yaw);
 wp=instPosSize.xyz+vec3(lp.x*cs-lp.z*sn,lp.y,lp.x*sn+lp.z*cs);
 vec3 norm=vec3(ln.x*cs-ln.z*sn,ln.y,ln.x*sn+ln.z*cs);
 faceN=norm;
 float matIdx=part<.5||part==5.||part==6.?instAnim.z:part<1.5||part>6.5?`+skin+`.:part<2.5?(jog>.5?`+white+`.:`+black+`.):`+trousers+`.;
 attributeV=vec3(0.,0.,matIdx);
 gl_Position=view*vec4(wp,1.);
 vec3 base=texelFetch(palette,ivec2(int(matIdx),0),0).rgb;
 float day=uSunDay.w;
 float N=max(dot(norm,uSunDay.xyz),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warmCol=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),uFogEve.w);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warmCol*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 }`
 // [OPT-01] 셰이더 캐시 및 비동기 병렬 링크(첫 화면 컴파일 지연 단축, docs/ENGINE_OPTIMIZATION.md)
 const shaderCache=new Map()
 function compileShaderCached(type,src){
  const key=type+'\0'+src
  let s=shaderCache.get(key)
  if(!s){s=G.createShader(type);G.shaderSource(s,src);G.compileShader(s);shaderCache.set(key,s)}
  return s
 }
 function linkAsync(v,f){
  const p=G.createProgram()
  G.attachShader(p,compileShaderCached(G.VERTEX_SHADER,v))
  G.attachShader(p,compileShaderCached(G.FRAGMENT_SHADER,f))
  G.linkProgram(p);return p
 }
 function program(v,f){
  const p=linkAsync(v,f)
  if(!G.getProgramParameter(p,G.LINK_STATUS)){
   for(let s of G.getAttachedShaders(p))if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s))
   throw Error(G.getProgramInfoLog(p))
  }
  return p
 }
 const fsEmpty='#version 300 es\nprecision highp float;void main(){}'
 // [NG-06] Fullscreen GPU sky pass (z=1.0, Early-Z skips covered pixels, enables alpha:false swapchain)
 const vsSky=`#version 300 es
 precision highp float;
 out vec2 uv;
 void main(){
  vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  uv=vec2(v.x*.5+.5,.5-v.y*.5);
  gl_Position=vec4(v,1.,1.);
 }`
 const fsSky=`#version 300 es
 precision highp float;
 in vec2 uv;
 uniform vec3 uSky1,uSky2;
 uniform vec4 uSkyCfg; // x=horizonV, y=isEye, z=nightStars, w=aspect
 out vec4 color;
 void main(){
  float v=clamp(uv.y,0.,1.);
  vec3 c;
  if(uSkyCfg.y>.5){
   float h=uSkyCfg.x;
   if(v<h){
    c=mix(uSky1,uSky2,v/max(.001,h));
    if(uSkyCfg.z>.5){
     vec2 cell=floor(vec2(uv.x*180.,v*100.));
     float r=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);
     if(r>.994)c=mix(c,vec3(1.),.6);
    }
   }else c=mix(uSky1,uSky2,v);
  }else c=mix(uSky1,uSky2,v);
  color=vec4(c,1.);
 }`
 let staticProg=linkAsync(vs,fsStatic),dynProg=linkAsync(vs,fsDyn),groundProg=linkAsync(vs,fsGround),cutoutProg=linkAsync(vs,fsCutout),treeInstProg=linkAsync(vsTreeInst,fsStatic),treeShadowProg=linkAsync(vsTreeShadow,fsEmpty),carInstProg=linkAsync(vsCarInst,fsDyn),personInstProg=linkAsync(vsPersonInst,fsDyn),billboardProg=linkAsync(vsBillboard,fsBillboard),shadow=linkAsync('#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 pos;layout(location=3) in vec3 offsetRail;'+uboSnippet+'void main(){gl_Position=light*vec4(pos+offsetRail,1.);}',fsEmpty),skyProg=linkAsync(vsSky,fsSky)
 const progs=[staticProg,dynProg,groundProg,cutoutProg,treeInstProg,treeShadowProg,carInstProg,personInstProg,billboardProg,shadow,skyProg]
 const skyVAO=G.createVertexArray()
 const frameUBO=new Float32Array(64),frameUBOBuf=G.createBuffer()
 G.bindBuffer(G.UNIFORM_BUFFER,frameUBOBuf)
 G.bufferData(G.UNIFORM_BUFFER,frameUBO.byteLength,G.DYNAMIC_DRAW)
 G.bindBufferBase(G.UNIFORM_BUFFER,0,frameUBOBuf)
 const locations=new Map(progs.map(p=>[p,new Map()]))
 function u(s,p=staticProg){
  const cache=locations.get(p)
  if(!cache.has(s))cache.set(s,G.getUniformLocation(p,s))
  return cache.get(s)
 }
 G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL)
 const mesh=G.createBuffer(),posBuf=G.createBuffer()
 // [OPT-07] 외벽 detail VBO 이중 버퍼 + 프레임당 1.5MB 분할 업로드(GPU IPC 포화 방지, docs/ENGINE_OPTIMIZATION.md)
 const detailBufs=[G.createBuffer(),G.createBuffer()]
 const DETAIL_CHUNK_FLOATS=393216 // 1.5 MB/frame avoids GPU IPC ring saturation
 // Allocate each detail slot on first use, including sparse scenes.
 const detailCaps=[0,0],detailDrawnFrame=[-9,-9]
 let activeDetailSlot=0,activeDetailLen=0,activeDetailRanges=[],activeDetailGroups=[]
 function buildDetailGroups(list){
  const groups=[]
  for(let i=0;i<list.length;i+=16){
   const end=min(list.length,i+16)
   let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,f=Infinity,d=-Infinity
   for(let k=i;k<end;k++){
    const g=list[k]
    if(g.x-g.w<l)l=g.x-g.w;if(g.x+g.w>r)r=g.x+g.w
    if(g.y-g.h<b)b=g.y-g.h;if(g.y+g.h>t)t=g.y+g.h
    if(g.z-g.depth<f)f=g.z-g.depth;if(g.z+g.depth>d)d=g.z+g.depth
   }
   groups.push({first:i,end,x:(l+r)*.5,y:(b+t)*.5,z:(f+d)*.5,w:(r-l)*.5,h:(t-b)*.5,depth:(d-f)*.5})
  }
  return groups
 }
 let queuedDetailRev=-1,stageDetailSlot=-1,stageDetailSrc=null,stageDetailRanges=[],stageDetailOff=0,frameCounter=0
 // [OPT-04] 동적/인스턴스 VBO 삼중 버퍼링(RING=3)으로 GPU 파이프라인 대기 제거(docs/ENGINE_OPTIMIZATION.md)
 const RING=3
 // [OPT-08] 위치 캐시 근접 정적 VBO(nearStaticRing) 및 간판용 stillRing 삼중 버퍼링(docs/ENGINE_OPTIMIZATION.md)
 const stillRing=Array.from({length:RING},()=>G.createBuffer()),stillSizes=new Int32Array(RING)
 const nearStaticRing=Array.from({length:RING},()=>G.createBuffer()),nearStaticSizes=new Int32Array(RING)
 const movingRing=Array.from({length:RING},()=>G.createBuffer())
 const movingSizes=new Int32Array(RING)
 // [NG-05] Pre-allocate dynamic VBO rings at startup to prevent first-drag D3D11 allocation stalls
 for(let i=0;i<RING;i++){
  stillSizes[i]=1024*1024;G.bindBuffer(G.ARRAY_BUFFER,stillRing[i]);G.bufferData(G.ARRAY_BUFFER,stillSizes[i],G.STREAM_DRAW)
  nearStaticSizes[i]=2*1024*1024;G.bindBuffer(G.ARRAY_BUFFER,nearStaticRing[i]);G.bufferData(G.ARRAY_BUFFER,nearStaticSizes[i],G.DYNAMIC_DRAW)
  movingSizes[i]=81000;G.bindBuffer(G.ARRAY_BUFFER,movingRing[i]);G.bufferData(G.ARRAY_BUFFER,movingSizes[i]*4,G.STREAM_DRAW)
 }
 let stillSlot=0,nearStaticSlot=0,nearStaticRev=-1,movingSlot=0
 function makeVAO36(b){
  const v=G.createVertexArray();G.bindVertexArray(v);G.bindBuffer(G.ARRAY_BUFFER,b)
  for(let k=0;k<3;k++){G.enableVertexAttribArray(k);G.vertexAttribPointer(k,3,G.FLOAT,false,36,k*12)}
  G.bindVertexArray(null);return v
 }
 function extractPos(src,countVerts){
  const posOnly=new Float32Array(countVerts*3)
  for(let i=0,s=0,p=0;i<countVerts;i++,s+=9,p+=3){posOnly[p]=src[s];posOnly[p+1]=src[s+1];posOnly[p+2]=src[s+2]}
  return posOnly
 }
 // [OPT-03] 그림자 전용 12B 위치 VBO(posBuf/postsPos) 및 전체 버퍼 VAO 구성(docs/ENGINE_OPTIMIZATION.md)
 const meshVAO=makeVAO36(mesh)
 const meshShadowVAO=G.createVertexArray();G.bindVertexArray(meshShadowVAO);G.bindBuffer(G.ARRAY_BUFFER,posBuf)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,12,0)
 G.bindVertexArray(null)
 const detailVAOs=detailBufs.map(b=>makeVAO36(b)),stillVAOs=stillRing.map(b=>makeVAO36(b)),nearStaticVAOs=nearStaticRing.map(b=>makeVAO36(b)),movingVAOs=movingRing.map(b=>makeVAO36(b))
 const partition=partitionCity(buf,ptr)
 const multi=G.getExtension('WEBGL_multi_draw')
 // [NG-06] Multi-draw instanced base-instance collapses 15-20 sector instanced draw calls into 1 single GPU call!
 const multiInst=G.getExtension('WEBGL_multi_draw_instanced_base_vertex_base_instance')
 const miFirsts=new Int32Array(512),miCounts=new Int32Array(512),miInstCounts=new Int32Array(512),miBaseInst=new Uint32Array(512)
 const starts=new Int32Array(partition.list.length),sizes=new Int32Array(partition.list.length)
 {
  const src=partition.packed
  G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferData(G.ARRAY_BUFFER,src,G.STATIC_DRAW)
  // Avoid retaining a second city-sized CPU position array at startup.
  G.bindBuffer(G.ARRAY_BUFFER,posBuf);G.bufferData(G.ARRAY_BUFFER,src.byteLength/3,G.STATIC_DRAW)
  const chunk=262144*9,posOnly=new Float32Array(min(src.length,chunk)/3)
  for(let start=0;start<src.length;start+=chunk){
   const end=min(start+chunk,src.length)
   let p=0
   for(let j=start;j<end;j+=9){posOnly[p++]=src[j];posOnly[p++]=src[j+1];posOnly[p++]=src[j+2]}
   G.bufferSubData(G.ARRAY_BUFFER,start/3*4,posOnly,0,p)
  }
 }
 partition.packed=null
 // Build 6-sided 2-tier unit 3D tree mesh + instanced cells
 const treeUnitVerts=(()=>{
  const out=[]
  const pushTri=(a,b,c,pa,pb,pc,cx,cy,cz,tv)=>{
   let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
   let mx=(a[0]+b[0]+c[0])/3-cx,my=(a[1]+b[1]+c[1])/3-cy,mz=(a[2]+b[2]+c[2])/3-cz
   if(nx*mx+ny*my+nz*mz<0){const t=b;b=c;c=t;const tp=pb;pb=pc;pc=tp;nx=-nx;ny=-ny;nz=-nz}
   const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
   for(let [p,part] of [[a,pa],[b,pb],[c,pc]])out.push(p[0],p[1],p[2],nx,ny,nz,part,tv)
  }
  const tB=Array.from({length:3},(_,j)=>[.155*cos(j*TAU/3),0,.16*sin(j*TAU/3)])
  const tT=Array.from({length:3},(_,j)=>[.10*cos(j*TAU/3),1,.10*sin(j*TAU/3)])
  for(let j=0;j<3;j++){const k=(j+1)%3;pushTri(tB[j],tT[j],tT[k],0,1,1,0,.5,0,1);pushTri(tT[k],tB[k],tB[j],1,0,0,0,.5,0,1)}
  const r0=.54,N=6
  const cR=Array.from({length:N},(_,j)=>[r0*cos(j*TAU/N),(hashUnit(j)-.5)*r0*.65,r0*.93*sin(j*TAU/N)])
  const cU=Array.from({length:N},(_,j)=>[r0*.07+r0*.774*cos(j*TAU/N+.23),r0*.66,-r0*.09+r0*.8*sin(j*TAU/N+.23)])
  const hi=[r0*.15,r0*1.1,-r0*.1],lo=[-r0*.06,-r0*.96,r0*.11]
  for(let j=0;j<N;j++){
   const k=(j+1)%N,v=.89+.18*hashUnit(j)
   pushTri(cR[j],cU[j],cU[k],2,2,2,0,0,0,v);pushTri(cU[k],cR[k],cR[j],2,2,2,0,0,0,v)
   pushTri(cU[j],hi,cU[k],2,2,2,0,0,0,1.04);pushTri(cR[j],cR[k],lo,2,2,2,0,0,0,.78)
  }
  return new Float32Array(out)
 })()
 const treeVertCount=treeUnitVerts.length/8
 const treeUnitBuf=G.createBuffer(),treeInstBuf=G.createBuffer()
 G.bindBuffer(G.ARRAY_BUFFER,treeUnitBuf);G.bufferData(G.ARRAY_BUFFER,treeUnitVerts,G.STATIC_DRAW)
 const makeTreeInstVAO=(instBuf,withNorm)=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,treeUnitBuf)
  G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)
  if(withNorm){G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)}
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)
  G.bindBuffer(G.ARRAY_BUFFER,instBuf)
  G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(3,1)
  G.enableVertexAttribArray(4);G.vertexAttribPointer(4,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(4,1)
  G.bindVertexArray(null);return v
 }
 const treeInstVAO=makeTreeInstVAO(treeInstBuf,true),treeShadowInstVAO=makeTreeInstVAO(treeInstBuf,false)
 // Unit quad + single STATIC_DRAW VAO for foliage billboards (zero per-frame uploads!)
 const quadBuf=G.createBuffer(),billInstBuf=G.createBuffer()
 G.bindBuffer(G.ARRAY_BUFFER,quadBuf);G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,1,-1,-1,1,-1,1,-1,1,1,-1,1]),G.STATIC_DRAW)
 const billVAO=(()=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,quadBuf);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,2,G.FLOAT,false,8,0)
  G.bindBuffer(G.ARRAY_BUFFER,billInstBuf)
  G.enableVertexAttribArray(1);G.vertexAttribPointer(1,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(1,1)
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(2,1)
  G.bindVertexArray(null);return v
 })()
 // [OPT-05] 주행 차량(원·중거리) 및 주차 차량 단위 메시 + 삼중 버퍼링 인스턴스 VAO(docs/ENGINE_OPTIMIZATION.md)
 function buildCarUnitMesh(specs){
  const out=[]
  const pushTri=(a,b,c,cx,cy,cz,part,glw)=>{
   let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
   let mx=(a[0]+b[0]+c[0])/3-cx,my=(a[1]+b[1]+c[1])/3-cy,mz=(a[2]+b[2]+c[2])/3-cz
   if(nx*mx+ny*my+nz*mz<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}
   const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
   for(let p of [a,b,c])out.push(p[0],p[1],p[2],nx,ny,nz,part,glw)
  }
  const addBox=(ox,oz,y0,y1,w0,d0,w1,d1,sidePart,topPart,glw=0)=>{
   const r=(y,w,d)=>[[ox-w/2,y,oz-d/2],[ox+w/2,y,oz-d/2],[ox+w/2,y,oz+d/2],[ox-w/2,y,oz+d/2]]
   const B=r(y0,w0,d0),T=r(y1,w1,d1),cy=(y0+y1)*.5
   for(let j=0;j<4;j++){const k=(j+1)%4;pushTri(B[j],T[j],T[k],ox,cy,oz,sidePart,glw);pushTri(T[k],B[k],B[j],ox,cy,oz,sidePart,glw)}
   pushTri(T[0],T[1],T[2],ox,cy,oz,topPart,glw);pushTri(T[2],T[3],T[0],ox,cy,oz,topPart,glw)
  }
  for(let s of specs)addBox(...s)
  return new Float32Array(out)
 }
 const carUnitVerts=buildCarUnitMesh([
  [0,0,.06,.86,4.37,1.86,4.37,1.86,-1,-1,0],
  [0,0,.86,1.47,2.95,1.77,1.98,1.62,nightBlue,-1,0]
 ])
 const movingFarVerts=buildCarUnitMesh([
  [0,0,.15,.85,4.45,1.83,4.45,1.83,-1,-1,0],
  [0,0,.85,1.52,3.1,1.77,2,1.64,nightBlue,-1,0]
 ])
 const movingMedVerts=buildCarUnitMesh([
  [0,0,.20,.86,4.45,1.83,4.45,1.83,-1,-1,0],
  [-.23,0,.84,1.47,2.56,1.70,2.56,1.70,nightBlue,nightBlue,0],
  [-.30,0,1.46,1.58,2.14,1.74,2.14,1.74,-1,-1,0],
  [4.45*.31,-1.83*.43,.015,.495,.65,.25,.65,.25,black,black,0],
  [-4.45*.31,-1.83*.43,.015,.495,.65,.25,.65,.25,black,black,0],
  [4.45*.31,1.83*.43,.015,.495,.65,.25,.65,.25,black,black,0],
  [-4.45*.31,1.83*.43,.015,.495,.65,.25,.65,.25,black,black,0],
  [4.45*.5,-1.83*.34,.47,.68,.11,.4,.11,.4,warm,warm,1],
  [4.45*.5,1.83*.34,.47,.68,.11,.4,.11,.4,warm,warm,1],
  [-4.45*.5,-1.83*.34,.5,.72,.105,.35,.105,.35,red,red,.54],
  [-4.45*.5,1.83*.34,.5,.72,.105,.35,.105,.35,red,red,.54]
 ])
 // [NG-02] Detailed close-up sedan & SUV unit meshes for GPU instancing (eliminates CPU carBody allocations)
 function buildNearCarUnitMesh(suv){
  const out=[]
  const pushTri=(a,b,c,cx,cy,cz,mat,meta2)=>{
   let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
   let mx=(a[0]+b[0]+c[0])/3-cx,my=(a[1]+b[1]+c[1])/3-cy,mz=(a[2]+b[2]+c[2])/3-cz
   if(nx*mx+ny*my+nz*mz<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}
   const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
   for(let p of [a,b,c])out.push(p[0],p[1],p[2],nx,ny,nz,mat,meta2)
  }
  const joinRings=(A,B,cx,cy,cz,mat,meta2=0)=>{
   for(let i=0;i<A.length;i++){const j=(i+1)%A.length;pushTri(A[i],B[i],B[j],cx,cy,cz,mat,meta2);pushTri(B[j],A[j],A[i],cx,cy,cz,mat,meta2)}
  }
  const capRing=(R,cx,cy,cz,mat,meta2=0)=>{for(let i=2;i<R.length;i++)pushTri(R[0],R[i-1],R[i],cx,cy,cz,mat,meta2)}
  const addPart=(u,v,h0,L,H,W,mat)=>{
   const B=[[u-L/2,h0,v-W/2],[u+L/2,h0,v-W/2],[u+L/2,h0,v+W/2],[u-L/2,h0,v+W/2]]
   const T=[[u-L/2,h0+H,v-W/2],[u+L/2,h0+H,v-W/2],[u+L/2,h0+H,v+W/2],[u-L/2,h0+H,v+W/2]]
   joinRings(B,T,u,h0+H*.5,v,mat,0);capRing(T,u,h0+H*.5,v,mat,0)
  }
  const h=suv?.99:.865,top=suv?1.65:1.432
  const deck=(rear,front,width,rise)=>[[rear+.15,rise,-width],[front-.18,rise,-width],[front,rise,-width+.17],[front,rise,width-.17],[front-.18,rise,width],[rear+.15,rise,width],[rear,rise,width-.13],[rear,rise,-width+.13]]
  const base=deck(-2.17,2.17,.86,.21),belt=deck(-2.205,2.2,.91,.62),hood=deck(-2.16,2.1,.88,h)
  joinRings(base,belt,0,.41,0,-1,-.84);joinRings(belt,hood,0,.74,0,-1,0);capRing(hood,0,.5,0,-1,0)
  const back=suv?-1.94:-1.69,front=1.38
  const glass=deck(back,front,.841,h-.006),lid=deck(back+(suv?.205:.68),.57,.714,top)
  joinRings(glass,lid,-.3,(h+top)*.5,0,autoGlass,0)
  const cap=deck(back+(suv?.205:.68),.57,.714,top+.082)
  joinRings(lid,cap,-.3,top+.04,0,-1,0);capRing(cap,-.3,top,0,-1,0)
  if(suv)addPart(-.245,0,top+.082,1.11,.018,1.16,sunroof)
  for(let b of [-1,1]){
   const p0=[-.27,h,b*.849],p1=[-.27,top,b*.724],p2=[-.153,top,b*.724],p3=[-.153,h,b*.849]
   pushTri(p0,p1,p2,-.21,(h+top)*.5,0,tire,0);pushTri(p2,p3,p0,-.21,(h+top)*.5,0,tire,0)
   addPart(.86,b*.912,h+.081,.205,.136,.19,-1)
   addPart(2.164,b*.524,h-.178,.102,.134,.384,headlamp)
   addPart(-2.164,b*.556,h-.212,.09,.15,.47,tailLamp)
   for(let side of [-1,1]){
    const wx=side*1.382
    const wheel=(r,d)=>Array.from({length:10},(_,j)=>[wx+r*cos(j*TAU/10),.326+r*sin(j*TAU/10),b*d])
    const inner=wheel(.326,.725),rim=wheel(.326,.935),hub=wheel(.195,.939)
    joinRings(inner,rim,wx,.326,b*.83,tire,0)
    capRing(rim,wx,.326,b*.7,tire,0);capRing(hub,wx,.326,b*.7,alloy,0)
   }
   addPart(b*2.201,0,.397,.038,.132,.51,leafWhite)
  }
  addPart(2.194,0,.626,.024,.173,.74,tire)
  return new Float32Array(out)
 }
 const movingNearSedanVerts=buildNearCarUnitMesh(false)
 const movingNearSuvVerts=buildNearCarUnitMesh(true)
 const carVertCount=carUnitVerts.length/8,movingFarCount=movingFarVerts.length/8,movingMedCount=movingMedVerts.length/8
 const movingNearSedanCount=movingNearSedanVerts.length/8,movingNearSuvCount=movingNearSuvVerts.length/8
 const makeCarInstVAOs=(unitVerts)=>{
  const ub=G.createBuffer(),ring=Array.from({length:RING},()=>G.createBuffer())
  G.bindBuffer(G.ARRAY_BUFFER,ub);G.bufferData(G.ARRAY_BUFFER,unitVerts,G.STATIC_DRAW)
  const vaos=ring.map(b=>{
   const v=G.createVertexArray();G.bindVertexArray(v)
   G.bindBuffer(G.ARRAY_BUFFER,ub)
   G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)
   G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)
   G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)
   G.bindBuffer(G.ARRAY_BUFFER,b)
   G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(3,1)
   G.enableVertexAttribArray(4);G.vertexAttribPointer(4,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(4,1)
   G.bindVertexArray(null);return v
  })
  return {ring,vaos}
 }
 const carInstBuf=G.createBuffer(),carUnitBuf=G.createBuffer()
 G.bindBuffer(G.ARRAY_BUFFER,carUnitBuf);G.bufferData(G.ARRAY_BUFFER,carUnitVerts,G.STATIC_DRAW)
 const carInstVAO=(()=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,carUnitBuf)
  G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)
  G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)
  G.bindBuffer(G.ARRAY_BUFFER,carInstBuf)
  G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(3,1)
  G.enableVertexAttribArray(4);G.vertexAttribPointer(4,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(4,1)
  G.bindVertexArray(null);return v
 })()
 const {ring:movingFarRing,vaos:movingFarVAOs}=makeCarInstVAOs(movingFarVerts)
 const {ring:movingMedRing,vaos:movingMedVAOs}=makeCarInstVAOs(movingMedVerts)
 const {ring:movingNearSedanRing,vaos:movingNearSedanVAOs}=makeCarInstVAOs(movingNearSedanVerts)
 const {ring:movingNearSuvRing,vaos:movingNearSuvVAOs}=makeCarInstVAOs(movingNearSuvVerts)
 // [NG-07] Static unit 3D pedestrian mesh + triple-buffered GPU instance ring
 const personUnitVerts=buildCarUnitMesh([
  [0,0,.83,1.445,.28,.39,.33,.462,0,0,0],        // 0: torso
  [.045,0,1.445,1.72,.25,.244,.25,.244,1,1,0],   // 1: head
  [.007,0,1.655,1.765,.30,.267,.30,.267,2,2,0],  // 2: cap
  [0,.11,.08,.91,.16,.16,.18,.18,3,3,.91],       // 3: L leg
  [0,-.11,.08,.91,.16,.16,.18,.18,4,4,.91],      // 4: R leg
  [0,.235,1.10,1.41,.13,.13,.14,.14,5,5,1.40],   // 5: L upper arm
  [0,-.235,1.10,1.41,.13,.13,.14,.14,6,6,1.40],  // 6: R upper arm
  [.04,.245,.86,1.12,.11,.11,.12,.12,7,7,1.40],  // 7: L forearm
  [.04,-.245,.86,1.12,.11,.11,.12,.12,8,8,1.40]  // 8: R forearm
 ])
 const personVertCount=personUnitVerts.length/8
 const personUnitBuf=G.createBuffer(),personInstRing=Array.from({length:RING},()=>G.createBuffer())
 G.bindBuffer(G.ARRAY_BUFFER,personUnitBuf);G.bufferData(G.ARRAY_BUFFER,personUnitVerts,G.STATIC_DRAW)
 const personInstBuf=new Float32Array(2400*8)
 const personInstVAOs=personInstRing.map(b=>{
  G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,personInstBuf.byteLength,G.STREAM_DRAW)
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,personUnitBuf)
  G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)
  G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)
  G.bindBuffer(G.ARRAY_BUFFER,b)
  G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,32,0);G.vertexAttribDivisor(3,1)
  G.enableVertexAttribArray(4);G.vertexAttribPointer(4,4,G.FLOAT,false,32,16);G.vertexAttribDivisor(4,1)
  G.bindVertexArray(null);return v
 })
 const movingCarBuf=new Float32Array(2400*6)
 for(let i=0;i<RING;i++){
  G.bindBuffer(G.ARRAY_BUFFER,movingFarRing[i]);G.bufferData(G.ARRAY_BUFFER,movingCarBuf.byteLength,G.STREAM_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,movingMedRing[i]);G.bufferData(G.ARRAY_BUFFER,movingCarBuf.byteLength,G.STREAM_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,movingNearSedanRing[i]);G.bufferData(G.ARRAY_BUFFER,movingCarBuf.byteLength,G.STREAM_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,movingNearSuvRing[i]);G.bufferData(G.ARRAY_BUFFER,movingCarBuf.byteLength,G.STREAM_DRAW)
 }
 // [NG-01] + [NG-06] Morton Z-order 2-level Sector BVH (640m macro-sectors over 160m cells) -> contiguous runs!
 function morton2D(x,y){
  x=(x|(x<<4))&0x0f0f;x=(x|(x<<2))&0x3333;x=(x|(x<<1))&0x5555
  y=(y|(y<<4))&0x0f0f;y=(y|(y<<2))&0x3333;y=(y|(y<<1))&0x5555
  return x|(y<<1)
 }
 function buildInstCells(items,packItem,vbo,cellSize=160){
  const groups=new Map(),keys=new Int32Array(items.length)
  for(let i=0;i<items.length;i++){
   const it=items[i],cx=floor(it[0]/cellSize)+256,cz=floor(it[2]/cellSize)+256
   const sx=cx>>2,sz=cz>>2,lx=cx&3,lz=cz&3
   const mSec=morton2D(sx&255,sz&255),mLoc=morton2D(lx,lz)
   const id=(mSec<<4)|mLoc
   keys[i]=id
   let q=groups.get(id)
   if(!q){q={id,secKey:mSec,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}
   q.count++
   const x=it[0],y=it[1],z=it[2],rad=it[3]*2.2
   if(x-rad<q.l)q.l=x-rad;if(x+rad>q.r)q.r=x+rad;if(y-rad<q.b)q.b=y-rad;if(y+rad*2>q.t)q.t=y+rad*2;if(z-rad<q.f)q.f=z-rad;if(z+rad>q.d)q.d=z+rad
  }
  const list=[...groups.values()].sort((a,b)=>a.id-b.id)
  let pos=0
  for(let q of list){
   q.start=pos;q.next=pos*6;pos+=q.count
   q.x=(q.r+q.l)*.5;q.y=(q.t+q.b)*.5;q.z=(q.d+q.f)*.5
   q.w=(q.r-q.l)*.5;q.h=(q.t-q.b)*.5;q.depth=(q.d-q.f)*.5;q.rad=hypot(q.w,q.depth)
  }
  const sectors=[]
  for(let i=0;i<list.length;){
   const sk=list[i].secKey,first=i,start=list[i].start
   let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,f=Infinity,d=-Infinity,cnt=0
   while(i<list.length&&list[i].secKey===sk){
    const g=list[i]
    if(g.l<l)l=g.l;if(g.r>r)r=g.r;if(g.b<b)b=g.b;if(g.t>t)t=g.t;if(g.f<f)f=g.f;if(g.d>d)d=g.d
    cnt+=g.count;i++
   }
   const w=(r-l)*.5,h=(t-b)*.5,depth=(d-f)*.5
   sectors.push({first,end:i,start,count:cnt,x:(r+l)*.5,y:(t+b)*.5,z:(d+f)*.5,w,h,depth,rad:hypot(w,depth)})
  }
  const packed=new Float32Array(max(6,items.length*6))
  for(let i=0;i<items.length;i++){
   const q=groups.get(keys[i])
   packItem(items[i],packed,q.next);q.next+=6
  }
  G.bindBuffer(G.ARRAY_BUFFER,vbo);G.bufferData(G.ARRAY_BUFFER,packed,G.STATIC_DRAW)
  return {list,sectors,vbo,total:items.length}
 }
 function cullInstRuns(inst,m,maxDist,useHiZ=false){
  const fp=extractFrustumPlanes(m)
  const list=inst.list,sectors=inst.sectors,checkDist=maxDist<Infinity
  const runs=[]
  const pushRun=(start,count)=>{
   const last=runs[runs.length-1]
   if(last&&last[0]+last[1]===start)last[1]+=count
   else runs.push([start,count])
  }
  for(let si=0;si<sectors.length;si++){
   const s=sectors[si]
   let sDist=0
   if(checkDist){
    sDist=hypot(s.x-centerX,s.z-centerZ)
    if(sDist-s.rad>maxDist)continue
   }
   let inside=1
   const sx0=s.x,sy0=s.y,sz0=s.z,sw=s.w,sh=s.h,sd=s.depth
   for(let j=0;j<42;j+=7){
    const d=sx0*fp[j]+sy0*fp[j+1]+sz0*fp[j+2]+fp[j+3]
    const r=sw*fp[j+4]+sh*fp[j+5]+sd*fp[j+6]
    if(d+r<-.0001){inside=-1;break}
    if(d-r<0)inside=0
   }
   if(inside<0)continue
   if(useHiZ&&isOccludedHiZ(sx0,sy0,sz0,sw,sh,sd,m))continue
   if(inside>0&&(!checkDist||sDist+s.rad<=maxDist)){
    pushRun(s.start,s.count);continue
   }
   cellLoop:for(let i=s.first;i<s.end;i++){
    const g=list[i]
    if(checkDist&&hypot(g.x-centerX,g.z-centerZ)-g.rad>maxDist)continue
    const gx=g.x,gy=g.y,gz=g.z,gw=g.w,gh=g.h,gd=g.depth
    for(let j=0;j<42;j+=7){
     if(gx*fp[j]+gy*fp[j+1]+gz*fp[j+2]+fp[j+3]+gw*fp[j+4]+gh*fp[j+5]+gd*fp[j+6]<-.0001)continue cellLoop
    }
    pushRun(g.start,g.count)
   }
  }
  return runs
 }
 function drawInstRuns(vao,vbo,vertCount,runs,locA,locB){
  const n=runs.length
  if(!n)return
  G.bindVertexArray(vao)
  if(multiInst&&n<=miFirsts.length){
   for(let i=0;i<n;i++){
    miFirsts[i]=0;miCounts[i]=vertCount;miInstCounts[i]=runs[i][1];miBaseInst[i]=runs[i][0]
   }
   multiInst.multiDrawArraysInstancedBaseInstanceWEBGL(G.TRIANGLES,miFirsts,0,miCounts,0,miInstCounts,0,miBaseInst,0,n)
   return
  }
  G.bindBuffer(G.ARRAY_BUFFER,vbo)
  for(let i=0;i<n;i++){
   const start=runs[i][0],count=runs[i][1]
   G.vertexAttribPointer(locA,4,G.FLOAT,false,24,start*24)
   G.vertexAttribPointer(locB,2,G.FLOAT,false,24,start*24+16)
   G.drawArraysInstanced(G.TRIANGLES,0,vertCount,count)
  }
  // Oversized batches take this path even on devices with multi-draw.
  // The VAO retains offsets. The next baseInstance is relative to those.
  if(multiInst){
   G.vertexAttribPointer(locA,4,G.FLOAT,false,24,0)
   G.vertexAttribPointer(locB,2,G.FLOAT,false,24,16)
  }
 }
 const treeInst=buildInstCells(treeInstances,(t,a,o)=>{a[o]=t[0];a[o+1]=t[1];a[o+2]=t[2];a[o+3]=t[3];a[o+4]=t[4];a[o+5]=t[5]},treeInstBuf)
 const billInst=buildInstCells(facadeTrees,(t,a,o)=>{
  const [x,y,z,r,m,s]=t
  a[o]=x;a[o+1]=y+1.83*r;a[o+2]=z;a[o+3]=r*(1.29+.26*hashUnit(floor(s*78132)));a[o+4]=r;a[o+5]=floor(s*8)
 },billInstBuf)
 const parkedItems=F.parking.map(([x,z,a,c])=>[x,altitude(x,z)+.018,z,2.5,a,cars[c%cars.length]])
 const carInst=buildInstCells(parkedItems,(t,a,o)=>{a[o]=t[0];a[o+1]=t[1];a[o+2]=t[2];a[o+3]=0;a[o+4]=t[4];a[o+5]=t[5]},carInstBuf)
 let treeRuns=[],billRuns=[],carRuns=[],lastInstCam=''
 let stationary=-1,stillBytes=0,lastCam='',ranges={b0:[],b1:[],b2:[],b3:[]},streamSize=0
 // Three boxes per post, one shared WebGL2 geometry. Cull rows in ~100 m batches.
 const posts=G.createBuffer(),postsPos=G.createBuffer(),instances=G.createBuffer(),rows=[],groups=new Map()
 for(let k=0;k<railTranslations.length;k+=3){
  const [x,y,z]=railTranslations.slice(k,k+3),id=floor(x/96)*1000+floor(z/96)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(x,y,z)
 }
 let offsets=[]
 for(let a of groups.values()){
  let start=offsets.length/3
  offsets.push(...a)
  rows.push({x:a[0],y:a[1],z:a[2],w:97,h:44,depth:97,start,count:a.length/3})
 }
 G.bindBuffer(G.ARRAY_BUFFER,instances)
 G.bufferData(G.ARRAY_BUFFER,new Float32Array(offsets),G.STATIC_DRAW)
 const saved=buf,oldPtr=ptr
 ptr=0;buf=new Float32Array(27*36)
 railPost(0,0,0)
 const postVertices=ptr/9
 {
  G.bindBuffer(G.ARRAY_BUFFER,posts);G.bufferData(G.ARRAY_BUFFER,buf.subarray(0,ptr),G.STATIC_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,postsPos);G.bufferData(G.ARRAY_BUFFER,extractPos(buf,postVertices),G.STATIC_DRAW)
 }
 buf=saved;ptr=oldPtr
 const railVAO=makeVAO36(posts);G.bindVertexArray(railVAO)
 G.bindBuffer(G.ARRAY_BUFFER,instances)
 G.enableVertexAttribArray(3);G.vertexAttribPointer(3,3,G.FLOAT,false,12,0);G.vertexAttribDivisor(3,1)
 G.bindVertexArray(null)
 const railShadowVAO=G.createVertexArray();G.bindVertexArray(railShadowVAO)
 G.bindBuffer(G.ARRAY_BUFFER,postsPos)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,12,0)
 G.bindBuffer(G.ARRAY_BUFFER,instances)
 G.enableVertexAttribArray(3);G.vertexAttribPointer(3,3,G.FLOAT,false,12,0);G.vertexAttribDivisor(3,1)
 G.bindVertexArray(null)
 function drawBatchList(arr){
  if(!arr.length)return
  if(multi&&arr.length>3){
   for(let j=0;j<arr.length;j++){starts[j]=arr[j][0];sizes[j]=arr[j][1]}
   multi.multiDrawArraysWEBGL(G.TRIANGLES,starts,0,sizes,0,arr.length)
  }else for(let [start,count] of arr)G.drawArrays(G.TRIANGLES,start,count)
 }
 function drawRailPosts(m,shadowPass=false){
  if(!rows.length||!eye&&scale<.67)return
  const active=visibleBatches(rows,m)
  if(!active.length)return
  G.bindVertexArray(shadowPass?railShadowVAO:railVAO)
  G.bindBuffer(G.ARRAY_BUFFER,instances)
  for(let [start,count] of active){
   G.vertexAttribPointer(3,3,G.FLOAT,false,12,start*12)
   G.drawArraysInstanced(G.TRIANGLES,0,postVertices,count)
  }
  G.bindVertexArray(null)
 }
 function getCityRanges(m,shadowPass=false,shadowSpan=0){
  if(shadowPass)return visibleCityBatches(partition,m,true,shadowSpan)
  const ck=stillFrame||viewStamp()
  if(lastCam!==ck){
   ranges=visibleCityBatches(partition,m,false,0)
   lastCam=ck
  }
  return ranges
 }
 let res=min(G.getParameter(G.MAX_TEXTURE_SIZE),width<700?2048:4096)
 let tex=G.createTexture(),fbo=G.createFramebuffer()
 G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tex)
 G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,res,res,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null)
 const param=(key,val)=>G.texParameteri(G.TEXTURE_2D,key,val)
 param(G.TEXTURE_MIN_FILTER,G.LINEAR);param(G.TEXTURE_MAG_FILTER,G.LINEAR)
 param(G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);param(G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
 param(G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE)
 G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,tex,0);G.drawBuffers([G.NONE]);G.readBuffer(G.NONE)
 if(G.checkFramebufferStatus(G.FRAMEBUFFER)!==G.FRAMEBUFFER_COMPLETE)throw Error('depth buffer')
 G.bindFramebuffer(G.FRAMEBUFFER,null)
 G.activeTexture(G.TEXTURE1);G.bindTexture(G.TEXTURE_2D,G.createTexture())
 param(G.TEXTURE_MIN_FILTER,G.NEAREST);param(G.TEXTURE_MAG_FILTER,G.NEAREST)
 // [OPT-01] + [NG-01] Verify async-linked shaders & bind FrameGlobals UBO to binding 0 once
 for(let p of progs){
  if(!G.getProgramParameter(p,G.LINK_STATUS)){
   for(let s of G.getAttachedShaders(p))if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s))
   throw Error(G.getProgramInfoLog(p))
  }
  const bi=G.getUniformBlockIndex(p,'FrameGlobals')
  if(bi!==G.INVALID_INDEX)G.uniformBlockBinding(p,bi,0)
 }
 for(let p of [staticProg,dynProg,groundProg,cutoutProg,treeInstProg,carInstProg,personInstProg]){
  G.useProgram(p);G.uniform1i(u('palette',p),1);G.uniform1i(u('depthMap',p),0)
 }
 G.useProgram(billboardProg);G.uniform1i(u('depthMap',billboardProg),0);G.uniform1i(u('artwork',billboardProg),3)
 const groundTex=G.createTexture()
 G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,groundTex)
 G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,districtGround||groundImg)
 param(G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);param(G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
 param(G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);param(G.TEXTURE_MAG_FILTER,G.LINEAR)
 G.generateMipmap(G.TEXTURE_2D)
 const groundAniso=G.getExtension('EXT_texture_filter_anisotropic')
 if(groundAniso)G.texParameterf(G.TEXTURE_2D,groundAniso.TEXTURE_MAX_ANISOTROPY_EXT,min(8,G.getParameter(groundAniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
 if(G.getError()!==G.NO_ERROR)throw Error('ground map')
 G.useProgram(groundProg);G.uniform1i(u('ground',groundProg),2);G.uniform4f(u('bounds',groundProg),westEdge,-D.h,D.w-westEdge,southEdge+D.h)
 G.activeTexture(G.TEXTURE1)
 bindWaterfront(G,name=>u(name,groundProg))
 const updatePaper=bindArtwork(G,name=>name==='artwork'?u(name,cutoutProg):u(name,groundProg),cutoutProg,groundProg)
 // The static city is resolved only after the camera has stopped. A cached
 // depth texture keeps moving agents behind buildings and trees. Never reuse
 // a snapshot across edits, art uploads, seasons, resizes or camera changes.
 function createStillTarget(){
  const target=G.FRAMEBUFFER,T=G.TEXTURE_2D,R=G.RENDERBUFFER
  const samples=G.getParameter(G.SAMPLES)
  if(samples&&![G.RGBA8,G.DEPTH_COMPONENT24].every(fmt=>
   G.getInternalformatParameter(R,fmt,G.SAMPLES).includes(samples)))return null
  const vao=G.createVertexArray()
  const blit=program(`#version 300 es
  void main(){
   vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
   gl_Position=vec4(v,0.,1.);
  }`,`#version 300 es
  precision highp float;
  uniform highp sampler2D sceneImage,sceneDepth;
  out vec4 color;
  void main(){
   ivec2 p=ivec2(gl_FragCoord.xy);
   color=texelFetch(sceneImage,p,0);
   gl_FragDepth=texelFetch(sceneDepth,p,0).r;
  }`)
  G.useProgram(blit)
  G.uniform1i(G.getUniformLocation(blit,'sceneImage'),5)
  G.uniform1i(G.getUniformLocation(blit,'sceneDepth'),6)
  G.useProgram(staticProg)
  const resolved=G.createFramebuffer(),ms=samples?G.createFramebuffer():resolved
  const layers=[[G.COLOR_ATTACHMENT0,G.RGBA8,5],[G.DEPTH_ATTACHMENT,G.DEPTH_COMPONENT24,6]]
   .map(([point,fmt,unit])=>({point,fmt,unit,buffer:samples?G.createRenderbuffer():null,tex:null}))
  let w=0,h=0,ready=-1,candidate=-1,broken=false
  function reserve(W,H){
   if(w===W&&h===H)return true
   for(let l of layers){
    if(l.tex)G.deleteTexture(l.tex)
    G.activeTexture(G.TEXTURE0+l.unit)
    l.tex=G.createTexture();G.bindTexture(T,l.tex)
    G.texStorage2D(T,1,l.fmt,W,H)
    param(G.TEXTURE_MIN_FILTER,G.NEAREST);param(G.TEXTURE_MAG_FILTER,G.NEAREST)
    G.bindFramebuffer(target,resolved)
    G.framebufferTexture2D(target,l.point,T,l.tex,0)
    if(samples){
     G.bindFramebuffer(target,ms);G.bindRenderbuffer(R,l.buffer)
     G.renderbufferStorageMultisample(R,samples,l.fmt,W,H)
     G.framebufferRenderbuffer(target,l.point,R,l.buffer)
    }
   }
   G.activeTexture(G.TEXTURE1);G.bindRenderbuffer(R,null)
   for(let fb of [ms,resolved]){
    G.bindFramebuffer(target,fb)
    if(G.checkFramebufferStatus(target)!==G.FRAMEBUFFER_COMPLETE)broken=true
   }
   G.bindFramebuffer(target,null)
   if(broken||G.getError()!==G.NO_ERROR){broken=true;return false}
   w=W;h=H;return true
  }
  return function draw(drawCity){
   const rev=stillRevision,W=world.width,H=world.height
   if(broken||W*H*8*(samples+1)>136*1024*1024||candidate!==rev){
    candidate=rev;drawCity();return
   }
   if(ready!==rev){
    if(!reserve(W,H)){drawCity();return}
    G.bindFramebuffer(target,ms)
    G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT)
    drawCity()
    if(samples){
     G.bindFramebuffer(G.READ_FRAMEBUFFER,ms);G.bindFramebuffer(G.DRAW_FRAMEBUFFER,resolved)
     G.blitFramebuffer(0,0,W,H,0,0,W,H,G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT,G.NEAREST)
    }
    G.bindFramebuffer(target,null)
    ready=rev
   }
   G.useProgram(blit);G.bindVertexArray(vao)
   G.drawArrays(G.TRIANGLES,0,3)
   G.bindVertexArray(null);G.useProgram(staticProg)
   frameStats.hits++
  }
 }
 let savedView
 try{savedView=createStillTarget()}catch{G.useProgram(staticProg)}
 // Orthographic culling keeps back faces resident in the detail buffer.
 const nearStarts=new Int32Array(8192),nearSizes=new Int32Array(8192)
 function drawWalls(){
  if(!activeDetailLen)return
  detailDrawnFrame[activeDetailSlot]=frameCounter
  G.bindVertexArray(detailVAOs[activeDetailSlot])
  if(!activeDetailRanges.length){G.drawArrays(G.TRIANGLES,0,activeDetailLen/9);G.bindVertexArray(null);return}
  const front=activeDetailRanges[0].start
  if(front)G.drawArrays(G.TRIANGLES,0,front)
  // [NG-04] 16-item Super-AABB BVH + Hi-Z occlusion culling for architectural facade walls
  const fp=extractFrustumPlanes(view),list=activeDetailRanges,groups=activeDetailGroups,useHiZ=eyeHiZReady
  const ranges=[]
  for(let gi=0;gi<groups.length;gi++){
   const gr=groups[gi]
   let inside=1
   const gx0=gr.x,gy0=gr.y,gz0=gr.z,gw0=gr.w,gh0=gr.h,gd0=gr.depth
   for(let j=0;j<42;j+=7){
    const d=gx0*fp[j]+gy0*fp[j+1]+gz0*fp[j+2]+fp[j+3]
    const r=gw0*fp[j+4]+gh0*fp[j+5]+gd0*fp[j+6]
    if(d+r<-.0001){inside=-1;break}
    if(d-r<0)inside=0
   }
   if(inside<0)continue
   if(useHiZ&&isOccludedHiZ(gx0,gy0,gz0,gw0,gh0,gd0,view))continue
   itemLoop:for(let i=gr.first;i<gr.end;i++){
    const g=list[i]
    if(!eye&&-g.dz*si-g.dx*co<-.19)continue
    if(inside===0){
     const gx=g.x,gy=g.y,gz=g.z,gw=g.w,gh=g.h,gd=g.depth
     for(let j=0;j<42;j+=7){
      if(gx*fp[j]+gy*fp[j+1]+gz*fp[j+2]+fp[j+3]+gw*fp[j+4]+gh*fp[j+5]+gd*fp[j+6]<-.0001)continue itemLoop
     }
    }
    const last=ranges[ranges.length-1]
    if(last&&last[0]+last[1]===g.start)last[1]+=g.count
    else ranges.push([g.start,g.count])
   }
  }
  if(multi&&ranges.length>2&&ranges.length<=nearStarts.length){
   for(let j=0;j<ranges.length;j++){nearStarts[j]=ranges[j][0];nearSizes[j]=ranges[j][1]}
   multi.multiDrawArraysWEBGL(G.TRIANGLES,nearStarts,0,nearSizes,0,ranges.length)
  }else for(let [start,count] of ranges)G.drawArrays(G.TRIANGLES,start,count)
  G.bindVertexArray(null)
 }
 const uploadFrameUBO=(L,fog)=>{
  frameUBO.set(view,0)
  if(light)frameUBO.set(light,16)
  frameUBO[32]=L.sun[0];frameUBO[33]=L.sun[1];frameUBO[34]=L.sun[2];frameUBO[35]=L.day
  frameUBO[36]=fog[0];frameUBO[37]=fog[1];frameUBO[38]=fog[2];frameUBO[39]=L.dusk
  frameUBO[40]=-si*cp;frameUBO[41]=sp;frameUBO[42]=co*cp;frameUBO[43]=scale
  frameUBO[44]=eye?.x||0;frameUBO[45]=eye?.y||0;frameUBO[46]=eye?.z||0;frameUBO[47]=eye?1:0
  frameUBO[48]=.63/res;frameUBO[49]=season;frameUBO[50]=simTime%3000;frameUBO[51]=eye?focal:scale
  frameUBO[52]=centerX;frameUBO[53]=eye?.y||0;frameUBO[54]=centerZ;frameUBO[55]=eye?1:0
  frameUBO[56]=co;frameUBO[57]=0;frameUBO[58]=si;frameUBO[59]=0
  frameUBO[60]=si*sp;frameUBO[61]=cp;frameUBO[62]=-co*sp;frameUBO[63]=0
  G.bindBuffer(G.UNIFORM_BUFFER,frameUBOBuf);G.bufferSubData(G.UNIFORM_BUFFER,0,frameUBO)
 }
 let last=-1,light,lastSunKey='',lastShCx=0,lastShCz=0,lastShSpan=3420
 return L=>{
  frameCounter++
  if(last!==season){
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA,palettes.length,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255])))
   last=season
  }
  const fog=L.sky2.map(v=>v/255)
  let [x,y,z]=L.sun,r=hypot(x,z)
  // Double-buffered chunked detail VBO upload (~1.5 MB/frame into inactive buffer -> avoids GPU IPC saturation).
  if(queuedDetailRev!==meshRevision){
   queuedDetailRev=meshRevision
   if(!architecturalMesh.length){
    activeDetailLen=0;activeDetailRanges=[];activeDetailGroups=[];stageDetailSlot=-1;stageDetailSrc=null;stillRevision++
   }else{
    stageDetailSlot=1-activeDetailSlot
    stageDetailSrc=architecturalMesh;stageDetailRanges=facadeRanges;stageDetailOff=0
    if(stageDetailSrc.byteLength>detailCaps[stageDetailSlot]){
     detailCaps[stageDetailSlot]=Math.ceil(stageDetailSrc.byteLength/524288)*524288
     G.bindBuffer(G.ARRAY_BUFFER,detailBufs[stageDetailSlot])
     G.bufferData(G.ARRAY_BUFFER,detailCaps[stageDetailSlot],G.STATIC_DRAW)
    }
   }
  }
// [NG-03] Octave-snapped cached shadow maps (1.41x geometric cascades + proportional center snap)
  const rawSpan=eye?max(395,(eye.agl||0)*3):min(3420,max(width,heightPx)/scale*.94+176)
  const SH_OCT=[400,560,790,1110,1570,2210,3120,3420]
  let span=3420
  for(let o of SH_OCT)if(o>=rawSpan){span=o;break}
  const shSnap=span>=3420?1:max(64,round(span*.18))
  let cx=span>=3420?0:round(centerX/shSnap)*shSnap,cz=span>=3420?0:round(centerZ/shSnap)*shSnap
  // Only the permanent massing casts a distant sun shadow. Small detail
  // changes during a pan do not invalidate the full depth texture.
  const sunKey=L.sun.join()
  const key=sunKey+','+[span,cx,cz].join()
  let didShadow=false
  // [OPT-07] + [NG-05] Defer 4096^2 shadow rebuilds during active drag/rotate/zoom unless panned far outside cached shadow bounds
  const interacting=typeof isInteracting==='function'&&isInteracting()
  // A fly animation may start before the first light matrix exists.
  const shStillCovers=!!light&&mapKey!==''&&sunKey===lastSunKey&&hypot(centerX-lastShCx,centerZ-lastShCz)<lastShSpan*.45
  const deferShadow=shStillCovers&&(interacting||patchMap.paintedThisFrame)
  if(!light||(mapKey!==key&&!deferShadow)){
   didShadow=true;frameHeavyUsed=true;lastSunKey=sunKey;lastShCx=cx;lastShCz=cz;lastShSpan=span
   let s=1/span,j=1/3600
   light=new Float32Array([z/r*s,-x*y/r*s,-x*j,0,0,r*s,-y*j,0,-x/r*s,-z*y/r*s,-z*j,0,(-z*cx+x*cz)*s/r,(x*cx+z*cz)*y/r*s,0,1])
   uploadFrameUBO(L,fog)
   G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.viewport(0,0,res,res);G.clear(G.DEPTH_BUFFER_BIT)
   G.useProgram(shadow)
   const sr=getCityRanges(light,true,span)
   G.bindVertexArray(meshShadowVAO);drawBatchList(sr.b0);drawBatchList(sr.b1);drawBatchList(sr.b2);drawRailPosts(light,true)
   if(treeInstances.length){
    const sRuns=cullInstRuns(treeInst,light,Infinity)
    if(sRuns.length){
     G.useProgram(treeShadowProg)
     G.enable(G.CULL_FACE);G.cullFace(G.BACK)
     drawInstRuns(treeShadowInstVAO,treeInstBuf,treeVertCount,sRuns,3,4)
     G.disable(G.CULL_FACE)
    }
   }
   G.bindVertexArray(null)
   G.bindFramebuffer(G.FRAMEBUFFER,null);mapKey=key
   // A deferred shadow can finish after the stationary view was cached.
   stillRevision++
  }else{
   uploadFrameUBO(L,fog)
   if(mapKey!==key&&deferShadow)requestAnimationFrame(()=>{dirty=true})
  }
  G.viewport(0,0,world.width,world.height)
  const texBytes=updatePaper(didShadow)
  // Pace detail VBO chunk uploads so VBO + texture transfers never saturate Chromium's 16 MB GPU IPC ring buffer.
  if(stageDetailSrc){
   if(!interacting&&frameCounter-detailDrawnFrame[stageDetailSlot]>1&&!didShadow&&texBytes<=1024*1024){
    const n=min(DETAIL_CHUNK_FLOATS,stageDetailSrc.length-stageDetailOff)
    if(n>0){
     G.bindBuffer(G.ARRAY_BUFFER,detailBufs[stageDetailSlot])
     G.bufferSubData(G.ARRAY_BUFFER,stageDetailOff*4,stageDetailSrc,stageDetailOff,n)
     stageDetailOff+=n
    }
    if(stageDetailOff>=stageDetailSrc.length){
     activeDetailSlot=stageDetailSlot;activeDetailLen=stageDetailSrc.length;activeDetailRanges=stageDetailRanges;activeDetailGroups=buildDetailGroups(stageDetailRanges)
     stageDetailSlot=-1;stageDetailSrc=null;stillRevision++
    }else requestAnimationFrame(()=>{dirty=true})
   }else requestAnimationFrame(()=>{dirty=true})
  }
  patchMap.detailStaging=stageDetailSrc!==null
  G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT)
  function drawCity(){
   const ck=stillFrame||viewStamp()
   if(lastCam!==ck)buildEyeHiZ(view)
   const vr=getCityRanges(view,false,0)
   if(lastInstCam!==ck){
    lastInstCam=ck
    treeRuns=treeInstances.length?cullInstRuns(treeInst,view,Infinity,eyeHiZReady):[]
    const showBills=eye||scale>=.32
    billRuns=showBills&&facadeTrees.length?cullInstRuns(billInst,view,eye?740:Infinity,eyeHiZReady):[]
    const showCars=eye||(scale>=.52&&scale<=6)
    carRuns=showCars&&parkedItems.length?cullInstRuns(carInst,view,eye?max(210,(eye.agl||0)*1.86)+18:Infinity,eyeHiZReady):[]
   }
   // [OPT-04] + [NG-01] Bind program only (FrameGlobals UBO already bound!), zero-copy static instancing
   G.useProgram(staticProg)
   G.bindVertexArray(meshVAO);drawBatchList(vr.b0);drawBatchList(vr.b1);drawBatchList(vr.b2);drawRailPosts(view,false)
   // 1b) Static-VBO GPU-instanced 3D trees (zero per-frame copy/upload!)
   if(treeRuns.length){
    G.useProgram(treeInstProg)
    G.enable(G.CULL_FACE);G.cullFace(G.BACK)
    drawInstRuns(treeInstVAO,treeInstBuf,treeVertCount,treeRuns,3,4)
    G.disable(G.CULL_FACE)
   }
   // 1c) Static-VBO GPU-instanced parked cars (zero per-frame copy/upload!)
   if(carRuns.length){
    G.useProgram(carInstProg);G.uniform1f(u('uMinDist',carInstProg),102)
    G.enable(G.CULL_FACE);G.cullFace(G.BACK)
    drawInstRuns(carInstVAO,carInstBuf,carVertCount,carRuns,3,4)
    G.disable(G.CULL_FACE)
   }
   // 2) Facade details include two-sided cards and mixed winding.
   if(activeDetailLen){
    G.useProgram(dynProg)
    drawWalls()
   }
   // 2b) Position-cached close-up 3D parked cars & tree branches
   if(nearStaticMesh.length){
    G.useProgram(dynProg)
    if(nearStaticRev!==nearStaticRevision){
     nearStaticSlot=(nearStaticSlot+1)%RING
     G.bindBuffer(G.ARRAY_BUFFER,nearStaticRing[nearStaticSlot])
     if(nearStaticMesh.byteLength>nearStaticSizes[nearStaticSlot]){
      nearStaticSizes[nearStaticSlot]=max(nearStaticMesh.byteLength,nearStaticSizes[nearStaticSlot]*2,4*1024*1024)
      G.bufferData(G.ARRAY_BUFFER,nearStaticSizes[nearStaticSlot],G.DYNAMIC_DRAW)
     }
     G.bufferSubData(G.ARRAY_BUFFER,0,nearStaticMesh)
     nearStaticRev=nearStaticRevision
    }
    G.bindVertexArray(nearStaticVAOs[nearStaticSlot])
    G.drawArrays(G.TRIANGLES,0,nearStaticMesh.length/9)
   }
   // 3) Ground + Waterfront reflections (CULL_FACE ON, drawn AFTER buildings for Early-Z!)
   if(vr.b3.length){
    G.useProgram(groundProg)
    G.enable(G.CULL_FACE);G.cullFace(G.BACK)
    G.bindVertexArray(meshVAO);drawBatchList(vr.b3);G.disable(G.CULL_FACE)
   }
   // 4) Alpha-cutout signs in triple-buffered still ring
   if(stillMesh.length){
    G.useProgram(cutoutProg)
    if(stationary!==boardsRevision){
     stillSlot=(stillSlot+1)%RING
     G.bindBuffer(G.ARRAY_BUFFER,stillRing[stillSlot])
     if(stillMesh.byteLength>stillSizes[stillSlot]){
      stillSizes[stillSlot]=max(stillMesh.byteLength,stillSizes[stillSlot]*2,2*1024*1024)
      G.bufferData(G.ARRAY_BUFFER,stillSizes[stillSlot],G.STREAM_DRAW)
     }
     G.bufferSubData(G.ARRAY_BUFFER,0,stillMesh)
     stationary=boardsRevision
    }
    G.bindVertexArray(stillVAOs[stillSlot])
    G.drawArrays(G.TRIANGLES,0,stillMesh.length/9)
   }
   // 5) Static-VBO GPU-instanced seasonal foliage billboards (zero per-frame copy/upload!)
   if(billRuns.length){
    G.useProgram(billboardProg)
    drawInstRuns(billVAO,billInstBuf,6,billRuns,1,2)
   }
   // [NG-06] 6) GPU fullscreen sky gradient at z=1.0 (Early-Z skips all covered pixels, enables alpha:false zero-copy flip!)
   G.useProgram(skyProg)
   G.uniform3f(u('uSky1',skyProg),L.sky1[0]/255,L.sky1[1]/255,L.sky1[2]/255)
   G.uniform3f(u('uSky2',skyProg),L.sky2[0]/255,L.sky2[1]/255,L.sky2[2]/255)
   const hNorm=eye?clamp((sy-focal*Math.tan(eye.e))/heightPx,0,1):1
   G.uniform4f(u('uSkyCfg',skyProg),hNorm,eye?1:0,L.day<.4?1:0,width/max(1,heightPx))
   G.depthMask(false);G.bindVertexArray(skyVAO);G.drawArrays(G.TRIANGLES,0,3);G.depthMask(true)
   G.bindVertexArray(null)
  }
  if(savedView)savedView(drawCity)
  else drawCity()
  const hasDynCars=movingCarFar.length||movingCarMed.length||movingCarNearSedan.length||movingCarNearSuv.length
  const hasDynPeople=movingPeople.length>0
  if(ptr||hasDynCars||hasDynPeople)movingSlot=(movingSlot+1)%RING
  if(ptr){
   G.useProgram(dynProg)
   G.bindVertexArray(movingVAOs[movingSlot]);G.bindBuffer(G.ARRAY_BUFFER,movingRing[movingSlot])
   if(ptr>movingSizes[movingSlot]){movingSizes[movingSlot]=max(ptr,movingSizes[movingSlot]*2,81000);G.bufferData(G.ARRAY_BUFFER,movingSizes[movingSlot]*4,G.STREAM_DRAW)}
   G.bufferSubData(G.ARRAY_BUFFER,0,buf,0,ptr);G.drawArrays(G.TRIANGLES,0,ptr/9)
   G.bindVertexArray(null)
  }
  if(hasDynPeople){
   G.useProgram(personInstProg)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   const n=min(movingPeople.length,personInstBuf.length)
   personInstBuf.set(movingPeople.length===n?movingPeople:movingPeople.slice(0,n))
   G.bindBuffer(G.ARRAY_BUFFER,personInstRing[movingSlot]);G.bufferSubData(G.ARRAY_BUFFER,0,personInstBuf.subarray(0,n))
   G.bindVertexArray(personInstVAOs[movingSlot]);G.drawArraysInstanced(G.TRIANGLES,0,personVertCount,n/8)
   G.disable(G.CULL_FACE);G.bindVertexArray(null)
  }
  if(hasDynCars){
   G.useProgram(carInstProg);G.uniform1f(u('uMinDist',carInstProg),0)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   const drawMovingTier=(arr,ring,vaos,vCount)=>{
    if(!arr.length)return
    const n=min(arr.length,movingCarBuf.length)
    movingCarBuf.set(arr.length===n?arr:arr.slice(0,n))
    G.bindBuffer(G.ARRAY_BUFFER,ring[movingSlot]);G.bufferSubData(G.ARRAY_BUFFER,0,movingCarBuf.subarray(0,n))
    G.bindVertexArray(vaos[movingSlot]);G.drawArraysInstanced(G.TRIANGLES,0,vCount,n/6)
   }
   drawMovingTier(movingCarFar,movingFarRing,movingFarVAOs,movingFarCount)
   drawMovingTier(movingCarMed,movingMedRing,movingMedVAOs,movingMedCount)
   drawMovingTier(movingCarNearSedan,movingNearSedanRing,movingNearSedanVAOs,movingNearSedanCount)
   drawMovingTier(movingCarNearSuv,movingNearSuvRing,movingNearSuvVAOs,movingNearSuvCount)
   G.disable(G.CULL_FACE);G.bindVertexArray(null)
  }
 }
}
