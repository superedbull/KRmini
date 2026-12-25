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
let gl=world.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,premultipliedAlpha:true})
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
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 data;
 layout(location=3) in vec3 offsetRail;
 uniform mat4 view,light;
 uniform vec3 sun;
 uniform float day, evening;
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
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),evening);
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
 float shadowFactor(vec3 spot,float stepSize,sampler2DShadow depthMap){
  vec3 p=spot-vec3(0.,0.,max(.000023,stepSize*.65));
  if(abs(p.x-.5)>.492||abs(p.y-.5)>.492)return 3.;
  vec2 o=vec2(stepSize,0.);
  return texture(depthMap,p+o.xyy)+texture(depthMap,p-o.xyy)+texture(depthMap,p+o.yxy)+texture(depthMap,p-o.yxy);
 }`
 // [OPT-01] 정적 불투명 셰이더 분리(discard 제거로 하드웨어 Early-Z 활성화, docs/ENGINE_OPTIMIZATION.md)
 const fsStatic=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform vec3 eyeVector,fogColor;
 uniform float day,zoom,stepSize;
 uniform vec4 atmosphere;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,stepSize,depthMap);
 vec3 c=shade+col*(.06+.235*s);
 float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
 if(attributeV.x < -780.){
  vec3 V=normalize(mix(eyeVector,atmosphere.xyz-wp,atmosphere.w));
  float fresnel=pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
  vec3 R=reflect(-V,faceN);
  vec2 uv=attributeV.yz;
  vec2 slope=vec2(dot(V.xz,vec2(-faceN.z,faceN.x)),V.y)/max(.18,abs(dot(V,faceN)));
  vec2 inside=uv-slope*vec2(.21,.34);
  float backWall=smoothstep(.02,.1,min(inside.x,1.-inside.x))*smoothstep(.02,.16,min(inside.y,1.-inside.y));
  float edge=smoothstep(.015,.073,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  float curtain=(.5+.5*cos(inside.x*64.))*(1.-smoothstep(.07,.21,min(inside.x,1.-inside.x)));
  float pane=.5+.5*sin(R.x*7.+R.z*18.+wp.y*.28);
  float room=smoothstep(4.,11.,zoom+atmosphere.w*8.);
  c*=mix(1.,(.74+.23*backWall+.16*curtain)*(.65+.35*edge),room);
  c+=vec3(.055,.079,.095)*day*(.12+pane*.39+fresnel*1.38+smoothstep(-.25,.35,R.y)*.47);
  if(attributeV.x< -800.5)c=mix(c,vec3(.97,.73,.42)*(.72+.16*backWall+.12*edge),1.-day);
 }else if(attributeV.x < -690.){
  vec3 unit=wp*2.87;
  float twigMask=sin(unit.x+cos(unit.y*2.4))*sin(unit.z+sin(unit.y*1.73));
  float leaf=.5+.5*sin(unit.x*3.61+unit.y*5.7+sin(unit.z*3.2))*cos(unit.z*4.43+unit.y*2.76);
  c*=.82+noise*.23+.24*twigMask+.21*leaf;
 }else if(attributeV.x < -665.){
  float row=wp.y*12.4;
  vec2 uv=vec2(attributeV.y*4.52+.5*mod(floor(row),2.),row);
  float detail=1.-smoothstep(.5,2.4,fwidth(row));
  vec2 d=min(fract(uv),1.-fract(uv));
  float mortar=1.-smoothstep(.009,.074,min(d.x*1.9,d.y));
  float seed=fract(52.982*fract(dot(floor(uv),vec2(.06711,.005837))));
  c=c*(.94+.16*seed)+vec3(.11,.143,.135)*mortar*detail;
  c+=vec3(.182,.083,.031)*(1.-day)*(.57+.43*cos(1.43*attributeV.y));
 }else if(attributeV.x < -.5){
  vec3 V=normalize(mix(eyeVector,atmosphere.xyz-wp,atmosphere.w));
  float rise=-attributeV.x-wp.y;
  vec2 uv=vec2(attributeV.y*.32,rise/max(1.6,fract(attributeV.z)*32.));
  vec2 f=fract(uv);
  float windowMask=step(.126,f.x)*step(f.x,.87)*step(.238,f.y)*step(f.y,.836);
  float amount=mix(.36,windowMask,smoothstep(.35,1.4,zoom));
  float randomLight=fract(sin(dot(floor(uv),vec2(12.13,74.791)))*43758.5453);
  vec3 glassColor=c*vec3(.25,.35,.41)+vec3(.017,.034,.051)+.08*day*pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
  glassColor=mix(glassColor,vec3(1.,.80,.45),step(.56,randomLight)*(1.-day));
  float fadeIn=smoothstep(.9,3.,zoom);
  float frame=1.-smoothstep(.009,.024,min(abs(f.x-.5),abs(f.y-.43)));
  float rail=(1.-smoothstep(.006,.015,abs(f.y-.678)))*.88;
  glassColor=mix(glassColor, c*.86, max(frame,rail)*fadeIn);
  float blind=step(f.y,.29+.09*randomLight)*step(.47,randomLight);
  float baluster=(1.-smoothstep(.055,.10,abs(fract(f.x*16.)-.5)))*step(.68,f.y);
  glassColor=mix(glassColor,c*.78,(.44*blind+.69*baluster)*fadeIn);
  glassColor*=.90+.14*f.y+.035*sin(floor(uv.x)*3.64);
  glassColor*=.75+.25*smoothstep(.24,.42,f.y);
  c=mix(c,glassColor,amount*.99);
  c*=1.-.12*step(.91,f.y)*smoothstep(.6,1.8,zoom);
 }
 if(attributeV.x> -690.)c*=.989+.022*noise;
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // [OPT-01] 동적 외벽/차량 전용 경량 셰이더 분리(discard 제거, docs/ENGINE_OPTIMIZATION.md)
 const fsDyn=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform vec3 eyeVector,fogColor;
 uniform float day,zoom,stepSize;
 uniform vec4 atmosphere;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,stepSize,depthMap);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x< -780.){
  vec3 V=normalize(mix(eyeVector,atmosphere.xyz-wp,atmosphere.w));
  float fresnel=pow(clamp(1.-abs(dot(faceN,V)),0.,1.),3.);
  vec3 R=reflect(-V,faceN);
  vec2 uv=attributeV.yz;
  vec2 slope=vec2(dot(V.xz,vec2(-faceN.z,faceN.x)),V.y)/max(.18,abs(dot(V,faceN)));
  vec2 inside=uv-slope*vec2(.21,.34);
  float backWall=smoothstep(.02,.1,min(inside.x,1.-inside.x))*smoothstep(.02,.16,min(inside.y,1.-inside.y));
  float edge=smoothstep(.015,.073,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  float curtain=(.5+.5*cos(inside.x*64.))*(1.-smoothstep(.07,.21,min(inside.x,1.-inside.x)));
  float pane=.5+.5*sin(R.x*7.+R.z*18.+wp.y*.28);
  float room=smoothstep(4.,11.,zoom+atmosphere.w*8.);
  c*=mix(1.,(.74+.23*backWall+.16*curtain)*(.65+.35*edge),room);
  c+=vec3(.055,.079,.095)*day*(.12+pane*.39+fresnel*1.38+smoothstep(-.25,.35,R.y)*.47);
  if(attributeV.x< -800.5)c=mix(c,vec3(.97,.73,.42)*(.72+.16*backWall+.12*edge),1.-day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // [OPT-01] 지면/수변 반사 전용 셰이더 분리(건물 뒤 Early-Z 패스, docs/ENGINE_OPTIMIZATION.md)
 const fsGround=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform vec3 eyeVector,fogColor,sun;
 uniform highp sampler2D ground,localMap,shoreAtlas;
 uniform int mapLevels;
 uniform vec4 roadArea[4],atmosphere,bounds;
 uniform vec2 roadAxis;
 uniform float day,foliage,waterClock,stepSize;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,stepSize,depthMap);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x < -990.){
  vec3 V=normalize(mix(eyeVector,atmosphere.xyz-wp,atmosphere.w));
  vec3 sampleColor;
  if(mapLevels==1){
   vec2 delta=wp.xz-roadArea[0].xy;
   vec2 uv=vec2(dot(delta,roadAxis),dot(delta,vec2(-roadAxis.y,roadAxis.x)))*roadArea[0].zw+.5;
   sampleColor=texture(localMap,uv,-.48).rgb;
  }else{
   sampleColor=texture(ground,(wp.xz-bounds.xy)/bounds.zw,-.26).rgb;
   if(mapLevels==4){
    vec2 dx=dFdx(wp.xz)*.40,dy=dFdy(wp.xz)*.40;
    for(int i=3;i>=0;i--){
     vec4 area=roadArea[i];
     vec2 local=(wp.xz-area.xy)*area.zw;
     float edge=max(abs(local.x),abs(local.y));
     if(edge>=.484)continue;
     vec2 tile=vec2(float(i%2),float(i/2));
     vec3 texel=textureGrad(localMap,(tile+local+.5)*.5,dx*area.zw,dy*area.zw).rgb;
     sampleColor=mix(texel,sampleColor,smoothstep(.397,.484,edge));
    }
   }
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
   vec3 reflected=mix(vec3(.49,.70,.78),fogColor,.3+.42*grazing);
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
   float alignment=max(0.,dot(ray,sun));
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
  c*=sampleColor*(1.+(.057*grain-.0285)*(1.-smoothstep(4.,25.,distance(wp,atmosphere.xyz))));
  if(day<.7 && sampleColor.r<.56 && sampleColor.b>.50 && sampleColor.g<.6)
   c+=vec3(.31,.21,.07)*(.7-day);
 }else{
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // [OPT-01] 알파 컷아웃(간판/나뭇잎) 전용 셰이더 분리(docs/ENGINE_OPTIMIZATION.md)
 const fsCutout=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform highp sampler2D artwork;
 uniform float day,stepSize;
 uniform vec4 atmosphere;
 uniform vec3 fogColor;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,stepSize,depthMap);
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
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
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
 let staticProg=linkAsync(vs,fsStatic),dynProg=linkAsync(vs,fsDyn),groundProg=linkAsync(vs,fsGround),cutoutProg=linkAsync(vs,fsCutout),shadow=linkAsync('#version 300 es\nlayout(location=0) in vec3 pos;layout(location=3) in vec3 offsetRail;uniform mat4 light;void main(){gl_Position=light*vec4(pos+offsetRail,1.);}',fsEmpty)
 const progs=[staticProg,dynProg,groundProg,cutoutProg,shadow]
 const locations=new Map(progs.map(p=>[p,new Map()]))
 function u(s,p=staticProg){
  const cache=locations.get(p)
  if(!cache.has(s))cache.set(s,G.getUniformLocation(p,s))
  return cache.get(s)
 }
 G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL)
 const mesh=G.createBuffer(),moving=G.createBuffer(),detail=G.createBuffer()
 let oldRevision=-1
 function bind(b){
  G.bindBuffer(G.ARRAY_BUFFER,b)
  for(let k=0;k<3;k++){G.enableVertexAttribArray(k);G.vertexAttribPointer(k,3,G.FLOAT,false,36,k*12)}
 }
 const partition=partitionCity(buf,ptr)
 const multi=G.getExtension('WEBGL_multi_draw')
 const starts=new Int32Array(partition.list.length),sizes=new Int32Array(partition.list.length)
 bind(mesh);G.bufferData(G.ARRAY_BUFFER,partition.packed,G.STATIC_DRAW)
 partition.packed=null
 let still=G.createBuffer(),stationary=-1,stillBytes=0,lastCam='',ranges={b0:[],b1:[],b2:[],b3:[]},streamSize=0
 // Three boxes per post, one shared WebGL2 geometry. Cull rows in ~100 m batches.
 const posts=G.createBuffer(),instances=G.createBuffer(),rows=[],groups=new Map()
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
 railPost(0,0,0);bind(posts);G.bufferData(G.ARRAY_BUFFER,buf,G.STATIC_DRAW)
 const postVertices=ptr/9
 buf=saved;ptr=oldPtr
 function drawBatchList(arr){
  if(!arr.length)return
  if(multi&&arr.length>3){
   for(let j=0;j<arr.length;j++){starts[j]=arr[j][0];sizes[j]=arr[j][1]}
   multi.multiDrawArraysWEBGL(G.TRIANGLES,starts,0,sizes,0,arr.length)
  }else for(let [start,count] of arr)G.drawArrays(G.TRIANGLES,start,count)
 }
 function drawRailPosts(m){
  if(!rows.length||!eye&&scale<.67)return
  const active=visibleBatches(rows,m)
  if(!active.length)return
  bind(posts);G.bindBuffer(G.ARRAY_BUFFER,instances)
  G.enableVertexAttribArray(3);G.vertexAttribDivisor(3,1)
  for(let [start,count] of active){
   G.vertexAttribPointer(3,3,G.FLOAT,false,12,start*12)
   G.drawArraysInstanced(G.TRIANGLES,0,postVertices,count)
  }
  G.vertexAttribDivisor(3,0);G.disableVertexAttribArray(3);G.vertexAttrib3f(3,0,0,0)
 }
 function getCityRanges(m,shadowPass=false){
  if(shadowPass)return visibleCityBatches(partition.list,m,true)
  if(lastCam!==stillFrame){
   ranges=visibleCityBatches(partition.list,m,false)
   lastCam=stillFrame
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
 // [OPT-01] 비동기 링크된 셰이더 프로그램 일괄 검증(docs/ENGINE_OPTIMIZATION.md)
 for(let p of progs)if(!G.getProgramParameter(p,G.LINK_STATUS)){
  for(let s of G.getAttachedShaders(p))if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s))
  throw Error(G.getProgramInfoLog(p))
 }
 for(let p of [staticProg,dynProg,groundProg,cutoutProg]){
  G.useProgram(p);G.uniform1i(u('palette',p),1);G.uniform1i(u('depthMap',p),0);G.uniform1f(u('stepSize',p),.56/res)
 }
 G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,G.createTexture())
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
  if(!architecturalMesh.length)return
  bind(detail)
  if(!facadeRanges.length){G.drawArrays(G.TRIANGLES,0,architecturalMesh.length/9);return}
  const front=facadeRanges[0].start
  if(front)G.drawArrays(G.TRIANGLES,0,front)
  const ranges=visibleBatches(facadeRanges,view,true)
  if(multi&&ranges.length>2&&ranges.length<=nearStarts.length){
   for(let j=0;j<ranges.length;j++){nearStarts[j]=ranges[j][0];nearSizes[j]=ranges[j][1]}
   multi.multiDrawArraysWEBGL(G.TRIANGLES,nearStarts,0,nearSizes,0,ranges.length)
  }else for(let [start,count] of ranges)G.drawArrays(G.TRIANGLES,start,count)
 }
 const setCommon=(p,L,fog)=>{
  G.useProgram(p)
  G.uniformMatrix4fv(u('view',p),false,view);G.uniformMatrix4fv(u('light',p),false,light)
  G.uniform3fv(u('sun',p),L.sun);G.uniform1f(u('day',p),L.day);G.uniform1f(u('evening',p),L.dusk)
  G.uniform1f(u('stepSize',p),.63/res)
  G.uniform4f(u('atmosphere',p),eye?.x||0,eye?.y||0,eye?.z||0,eye?1:0)
  G.uniform3fv(u('fogColor',p),fog)
 }
 let last=-1,light
 return L=>{
  if(last!==season){
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA,palettes.length,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255])))
   last=season
  }
  let [x,y,z]=L.sun,r=hypot(x,z)
  if(oldRevision!==meshRevision){
   bind(detail);G.bufferData(G.ARRAY_BUFFER,architecturalMesh,G.STATIC_DRAW);oldRevision=meshRevision
  }
  let span=eye?max(395,(eye.agl||0)*3):min(3420,Math.ceil((max(width,heightPx)/scale*.94+176)/100)*100)
  let cx=span>=3420?0:round(centerX/62)*62,cz=span>=3420?0:round(centerZ/62)*62
  // Only the permanent massing casts a distant sun shadow. Small detail
  // changes during a pan do not invalidate the full depth texture.
  let key=L.sun.join()+[span,cx,cz].join()
  if(mapKey!==key){
   let s=1/span,j=1/3600
   light=new Float32Array([z/r*s,-x*y/r*s,-x*j,0,0,r*s,-y*j,0,-x/r*s,-z*y/r*s,-z*j,0,(-z*cx+x*cz)*s/r,(x*cx+z*cz)*y/r*s,0,1])
   G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.viewport(0,0,res,res);G.clear(G.DEPTH_BUFFER_BIT)
   G.useProgram(shadow);G.uniformMatrix4fv(u('light',shadow),false,light)
   const sr=getCityRanges(light,true)
   bind(mesh);drawBatchList(sr.b0);drawBatchList(sr.b1);drawBatchList(sr.b2);drawRailPosts(light)
   G.bindFramebuffer(G.FRAMEBUFFER,null);mapKey=key
  }
  G.viewport(0,0,world.width,world.height)
  const fog=L.sky2.map(v=>v/255)
  updatePaper()
  G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT)
  function drawCity(){
   const vr=getCityRanges(view,false)
   // 1) Front-to-back buildings, then trees, props, rail posts (NO discard -> Hardware Early-Z ON!)
   setCommon(staticProg,L,fog);G.uniform3f(u('eyeVector',staticProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',staticProg),scale)
   bind(mesh);drawBatchList(vr.b0);drawBatchList(vr.b1);drawBatchList(vr.b2);drawRailPosts(view)
   // 2) Architectural detail walls (lean fsDyn shader, NO discard!)
   if(architecturalMesh.length){
    setCommon(dynProg,L,fog);G.uniform3f(u('eyeVector',dynProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',dynProg),scale)
    drawWalls()
   }
   // 3) Ground + Waterfront reflections drawn AFTER buildings so Early-Z skips occluded ground!
   if(vr.b3.length){
    setCommon(groundProg,L,fog);G.uniform3f(u('eyeVector',groundProg),-si*cp,sp,co*cp)
    G.uniform1f(u('foliage',groundProg),season);G.uniform1f(u('waterClock',groundProg),simTime%3000)
    bind(mesh);drawBatchList(vr.b3)
   }
   // 4) Alpha-cutout signs, foliage billboards & parked cars (discard isolated here!)
   if(stillMesh.length){
    setCommon(cutoutProg,L,fog)
    bind(still)
    if(stationary!==stillRevision){
     if(stillMesh.byteLength>stillBytes){
      stillBytes=Math.ceil(stillMesh.byteLength/262144)*262144
      G.bufferData(G.ARRAY_BUFFER,stillBytes,G.DYNAMIC_DRAW)
     }
     G.bufferSubData(G.ARRAY_BUFFER,0,stillMesh)
     stationary=stillRevision
    }
    G.drawArrays(G.TRIANGLES,0,stillMesh.length/9)
   }
  }
  if(savedView)savedView(drawCity)
  else drawCity()
  if(ptr){
   setCommon(dynProg,L,fog);G.uniform3f(u('eyeVector',dynProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',dynProg),scale)
   bind(moving)
   if(ptr>streamSize){streamSize=max(ptr,streamSize*2,81000);G.bufferData(G.ARRAY_BUFFER,streamSize*4,G.STREAM_DRAW)}
   G.bufferSubData(G.ARRAY_BUFFER,0,buf,0,ptr);G.drawArrays(G.TRIANGLES,0,ptr/9)
  }
 }
}
