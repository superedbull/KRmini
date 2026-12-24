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
let gl=world.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,premultipliedAlpha:true,powerPreference:'high-performance'})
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
 // Split into 3 specialized shaders so opaque buildings & terrain have ZERO discard
 // (unlocking true hardware Early-Z / Hi-Z rejection on AMD/D3D11 GPUs) and minimal VGPR pressure.
 const shadowSnippet=`
 float shadowFactor(vec3 spot,float day,float stepSize,float shadeMode,sampler2DShadow depthMap){
  if(day<=.04)return 0.;
  vec3 p=spot-vec3(0.,0.,max(.000023,stepSize*.65));
  if(abs(p.x-.5)>.492||abs(p.y-.5)>.492)return 3.;
  if(shadeMode>1.5)return texture(depthMap,p)*4.;
  if(shadeMode>.5){
   vec2 o=vec2(stepSize*.72,stepSize*.72);
   return (texture(depthMap,p+vec3(o.x,o.y,0.))+texture(depthMap,p-vec3(o.x,o.y,0.)))*2.;
  }
  vec2 o=vec2(stepSize,0.);
  return texture(depthMap,p+o.xyy)+texture(depthMap,p-o.xyy)+texture(depthMap,p+o.yxy)+texture(depthMap,p-o.yxy);
 }`
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 data;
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
 wp=pos;faceN=norm;
 attributeV=vec3(data.z,dot(pos.xz,vec2(-norm.z,norm.x)),data.x);
 if(data.z< -2000.)attributeV.yz=data.xy;
 if(data.z< -780.&&data.z> -990.)attributeV.yz=vec2(fract(data.x)*2.,(data.y-1.)/.135);
 gl_Position=view*vec4(pos,1.);
 vec3 base=texelFetch(palette,ivec2(int(data.x),0),0).rgb*data.y;
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(pos+norm*.112,1.)).xyz*.5+.5;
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
 // Compact static vertex shader: 24 bytes/vertex (pos 12B, norm+tint 4B, dataXZ 8B) -> -33% GPU bandwidth
 const vsCompact=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec4 normTint;
 layout(location=2) in vec2 dataXZ;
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
 vec3 norm=normTint.xyz;
 float tintV=normTint.w*2.0;
 wp=pos;faceN=norm;
 attributeV=vec3(dataXZ.y,dot(pos.xz,vec2(-norm.z,norm.x)),dataXZ.x);
 gl_Position=view*vec4(pos,1.);
 vec3 base=texelFetch(palette,ivec2(int(dataXZ.x),0),0).rgb*tintV;
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(pos+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),evening);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warm*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 if (dataXZ.y>.01){
 float power=dataXZ.y*(1.-day)*(.68+.32*sin(floor(pos.z*.13)+floor(pos.x*.17)));
 shade=mix(shade,vec3(1.25,.87,.37),power);
 }
 }`
 // GPU-instanced 3D tree vertex shader (1 draw call for all 17,747 trees, 24B/tree!)
 const vsTreeInst=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=1) in vec3 lnorm;
 layout(location=2) in vec2 lmeta;
 layout(location=3) in vec4 instPosR;
 layout(location=4) in vec2 instRotMat;
 uniform mat4 view,light;
 uniform vec3 sun;
 uniform float day, evening;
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
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),evening);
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
 layout(location=4) in vec2 instRotMat;
 uniform mat4 light;
 void main(){
 float r=instPosR.w,ang=instRotMat.x*(lmeta.x>1.5?14.:1.),cs=cos(ang),sn=sin(ang);
 vec2 rxz=vec2(lpos.x*cs-lpos.z*sn,lpos.x*sn+lpos.z*cs);
 vec3 wp;
 if(lmeta.x>1.5)wp=instPosR.xyz+vec3(rxz.x*r,(1.83+lpos.y)*r,rxz.y*r);
 else if(lmeta.x>.5)wp=instPosR.xyz+vec3(rxz.x,1.56*r,rxz.y);
 else wp=instPosR.xyz+vec3(rxz.x,-.28,rxz.y);
 gl_Position=light*vec4(wp,1.);
 }`
 // GPU-instanced parked cars (1 draw call for all 3,309 medium/far parked cars!)
 const vsCarInst=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 lpos;
 layout(location=1) in vec3 lnorm;
 layout(location=2) in vec2 lmeta;
 layout(location=3) in vec4 instPos;
 layout(location=4) in vec2 instRotMat;
 uniform mat4 view,light;
 uniform vec3 sun;
 uniform float day, evening;
 uniform vec4 atmosphere;
 uniform sampler2D palette;
 out vec3 col,shade,spot,wp,attributeV,faceN;
 void main(){
 if(atmosphere.w>.5&&length(instPos.xz-atmosphere.xz)<102.){gl_Position=vec4(2.,2.,2.,1.);col=shade=spot=wp=attributeV=faceN=vec3(0.);return;}
 float cs=cos(instRotMat.x),sn=sin(instRotMat.x);
 wp=instPos.xyz+vec3(lpos.x*cs-lpos.z*sn,lpos.y,lpos.x*sn+lpos.z*cs);
 vec3 norm=vec3(lnorm.x*cs-lnorm.z*sn,lnorm.y,lnorm.x*sn+lnorm.z*cs);
 faceN=norm;
 float matIdx=lmeta.x>.5?`+nightBlue+`.:instRotMat.y;
 attributeV=vec3(0.,0.,matIdx);
 gl_Position=view*vec4(wp,1.);
 vec3 base=texelFetch(palette,ivec2(int(matIdx),0),0).rgb;
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(wp+norm*.112,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),evening);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.64,.68,.73),day)*(.86+norm.y*.14);
 vec3 lit=warm*(.20+day*.32)*(.20+.8*N);
 shade=ambient*base;
 col=lit*base;
 }`
 // GPU-instanced foliage billboard shader (1 draw call for all 18k+ seasonal leaf cards!)
 const vsBillboard=`#version 300 es
 precision highp float;
 layout(location=0) in vec2 corner;
 layout(location=1) in vec4 instPosRad;
 layout(location=2) in vec2 instRJ;
 uniform mat4 view,light;
 uniform vec3 uRight,uUp,uFwd;
 uniform vec4 camInfo;
 uniform float camScale;
 out vec2 uv;
 out vec3 spot,wpOut;
 void main(){
 vec3 c=instPosRad.xyz;
 float rad=instPosRad.w,r=instRJ.x,j=instRJ.y;
 float d=(c.x-camInfo.x)*uRight.z-(c.z-camInfo.z)*uRight.x;
 float depth=d*uUp.y-(c.y-camInfo.y)*uFwd.y;
 if(camInfo.w>.5&&(depth<.9||depth>730.)){gl_Position=vec4(2.,2.,2.,1.);uv=vec2(0.);spot=vec3(0.);wpOut=c;return;}
 float k=camInfo.w>.5?(camScale/max(depth,.9)):camScale;
 if(r*k*1.65<1.1){gl_Position=vec4(2.,2.,2.,1.);uv=vec2(0.);spot=vec3(0.);wpOut=c;return;}
 vec3 wp=c+rad*(corner.x*uRight+corner.y*uUp+.43*uFwd);
 wpOut=wp;
 gl_Position=view*vec4(wp,1.);
 uv=vec2((j+.5+corner.x*.496)*.125,(7.5-corner.y*.496)*.125);
 spot=(light*vec4(wp+uFwd*.112,1.)).xyz*.5+.5;
 }`
 const fsBillboard=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec2 uv;
 in vec3 spot,wpOut;
 uniform highp sampler2D artwork;
 uniform float day,stepSize,shadeMode;
 uniform vec4 atmosphere;
 uniform vec3 fogColor;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 vec4 leaves=texture(artwork,uv);
 if(leaves.a<.43)discard;
 float s=shadowFactor(spot,day,stepSize,shadeMode,depthMap);
 vec3 c=leaves.rgb*(.31+.69*day)*(.77+.085*s);
 float haze=smoothstep(180.,2000.,distance(wpOut,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // 1a) Static opaque building/tree/prop shader: NO discard, NO interior glass -> max Early-Z & low VGPRs!
 const fsStatic=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform vec3 eyeVector,fogColor;
 uniform float day,zoom,stepSize,shadeMode;
 uniform vec4 atmosphere;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,day,stepSize,shadeMode,depthMap);
 vec3 c=shade+col*(.06+.235*s);
 float noise=0.;
 if(shadeMode<1.5)noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
 if(attributeV.x < -690.){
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
  if(zoom>.85||atmosphere.w>.5){
   float fadeIn=smoothstep(.9,3.,zoom);
   float frame=1.-smoothstep(.009,.024,min(abs(f.x-.5),abs(f.y-.43)));
   float rail=(1.-smoothstep(.006,.015,abs(f.y-.678)))*.88;
   glassColor=mix(glassColor, c*.86, max(frame,rail)*fadeIn);
   float blind=step(f.y,.29+.09*randomLight)*step(.47,randomLight);
   float baluster=(1.-smoothstep(.055,.10,abs(fract(f.x*16.)-.5)))*step(.68,f.y);
   glassColor=mix(glassColor,c*.78,(.44*blind+.69*baluster)*fadeIn);
  }
  glassColor*=.90+.14*f.y+.035*sin(floor(uv.x)*3.64);
  glassColor*=.75+.25*smoothstep(.24,.42,f.y);
  c=mix(c,glassColor,amount*.99);
  c*=1.-.12*step(.91,f.y)*smoothstep(.6,1.8,zoom);
 }
 if(shadeMode<1.5&&attributeV.x> -690.)c*=.989+.022*noise;
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // 1b) Dynamic detail/traffic shader: ultra-lean, ONLY interior glass & opaque -> ~40% lower VGPRs on detailVAO!
 const fsDyn=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform vec3 eyeVector,fogColor;
 uniform float day,zoom,stepSize,shadeMode;
 uniform vec4 atmosphere;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,day,stepSize,shadeMode,depthMap);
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
 }else if(shadeMode<1.5){
  float noise=fract(52.982*fract(dot(floor((wp.xz+wp.y*vec2(1.73,.77))*9.5),vec2(.06711,.005837))));
  c*=.989+.022*noise;
 }
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // 2) Dedicated Ground shader: ultra-lean, NO discard, Early-Z skips occluded ground behind buildings!
 const fsGround=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform highp sampler2D ground,localMap;
 uniform int mapLevels;
 uniform vec4 roadArea[4];
 uniform vec2 roadAxis,bounds;
 uniform float day,foliage,stepSize,shadeMode;
 uniform vec4 atmosphere;
 uniform vec3 fogColor;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,day,stepSize,shadeMode,depthMap);
 vec3 c=shade+col*(.06+.235*s);
 if(attributeV.x < -990.){
  vec3 sampleColor;
  if(mapLevels==1){
   vec2 delta=wp.xz-roadArea[0].xy;
   vec2 uv=vec2(dot(delta,roadAxis),dot(delta,vec2(-roadAxis.y,roadAxis.x)))*roadArea[0].zw+.5;
   sampleColor=texture(localMap,uv,-.48).rgb;
  }else{
   sampleColor=texture(ground,wp.xz/bounds+.5,-.26).rgb;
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
  float plant=smoothstep(.014,.12,sampleColor.g-sampleColor.b)*smoothstep(-.065,.055,sampleColor.g-sampleColor.r);
  if(foliage>2.5)sampleColor=mix(sampleColor,vec3(.90,.95,.98),plant*.94);
  else if(foliage>1.5)sampleColor=mix(sampleColor,vec3(.89,.64,.30),plant*.63);
  else if(foliage>.5)sampleColor=mix(sampleColor,sampleColor*vec3(.82,.96,.91),plant);
  if(shadeMode<1.5){
   vec2 pavement=wp.xz*43.0;
   float grain=fract(52.982*fract(dot(floor(pavement),vec2(.06711,.005837))));
   c*=sampleColor*(1.+(.057*grain-.0285)*(1.-smoothstep(4.,25.,distance(wp,atmosphere.xyz))));
  }else c*=sampleColor;
  if(day<.7 && sampleColor.r<.56 && sampleColor.b>.50 && sampleColor.g<.6)
   c+=vec3(.31,.21,.07)*(.7-day);
 }
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 // 3) Alpha-cutout shader (signs, parked cars & tree billboards in stillVAO only)
 const fsCutout=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col,shade,spot,wp,attributeV,faceN;
 uniform highp sampler2D artwork;
 uniform float day,stepSize,shadeMode;
 uniform vec4 atmosphere;
 uniform vec3 fogColor;
 uniform sampler2DShadow depthMap;
 out vec4 color;`+shadowSnippet+`
 void main(){
 float s=shadowFactor(spot,day,stepSize,shadeMode,depthMap);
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
 }
 float haze=smoothstep(180.,2000.,distance(wp,atmosphere.xyz))*atmosphere.w;
 color=vec4(mix(c,fogColor,haze*.86),1.);
 }`
 function program(v,f){
  let p=G.createProgram()
  for(let [type,src] of [[G.VERTEX_SHADER,v],[G.FRAGMENT_SHADER,f]]){
   let s=G.createShader(type);G.shaderSource(s,src);G.compileShader(s)
   if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s));G.attachShader(p,s)
  }
  G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));return p
 }
 let staticProg=program(vsCompact,fsStatic),groundProg=program(vsCompact,fsGround),dynProg=program(vs,fsDyn),cutoutProg=program(vs,fsCutout),treeInstProg=program(vsTreeInst,fsStatic),treeShadowProg=program(vsTreeShadow,'#version 300 es\nprecision highp float;void main(){}'),carInstProg=program(vsCarInst,fsDyn),billboardProg=program(vsBillboard,fsBillboard),shadow=program('#version 300 es\nlayout(location=0) in vec3 pos;uniform mat4 light;void main(){gl_Position=light*vec4(pos,1.);}','#version 300 es\nprecision highp float;void main(){}')
 const progs=[staticProg,groundProg,dynProg,cutoutProg,treeInstProg,treeShadowProg,carInstProg,billboardProg,shadow]
 const locations=new Map(progs.map(p=>[p,new Map()]))
 function u(s,p=staticProg){
  const cache=locations.get(p)
  if(!cache.has(s))cache.set(s,G.getUniformLocation(p,s))
  return cache.get(s)
 }
 G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL)
 const mesh=G.createBuffer(),posBuf=G.createBuffer(),detail=G.createBuffer(),still=G.createBuffer()
 const RING=3
 const movingRing=Array.from({length:RING},()=>G.createBuffer())
 const movingSizes=new Int32Array(RING)
 let oldRevision=-1,movingSlot=0
 function makeVAO(b){
  const v=G.createVertexArray();G.bindVertexArray(v);G.bindBuffer(G.ARRAY_BUFFER,b)
  for(let k=0;k<3;k++){G.enableVertexAttribArray(k);G.vertexAttribPointer(k,3,G.FLOAT,false,36,k*12)}
  G.bindVertexArray(null);return v
 }
 // Compact 24B/vertex static mesh VAO + tight 12B/vertex shadow position VAO
 const meshVAO=G.createVertexArray();G.bindVertexArray(meshVAO);G.bindBuffer(G.ARRAY_BUFFER,mesh)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,24,0)
 G.enableVertexAttribArray(1);G.vertexAttribPointer(1,4,G.BYTE,true,24,12)
 G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,24,16)
 G.bindVertexArray(null)
 const meshShadowVAO=G.createVertexArray();G.bindVertexArray(meshShadowVAO);G.bindBuffer(G.ARRAY_BUFFER,posBuf)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,12,0)
 G.bindVertexArray(null)
 const detailVAO=makeVAO(detail),stillVAO=makeVAO(still),movingVAOs=movingRing.map(makeVAO)
 // Build unit 3D tree mesh (14 outward CCW tris = 42 verts) for GPU instancing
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
  for(let j=0;j<3;j++){
   const k=(j+1)%3
   pushTri(tB[j],tT[j],tT[k],0,1,1,0,.5,0,1)
   pushTri(tT[k],tB[k],tB[j],1,0,0,0,.5,0,1)
  }
  const r0=.54,N=6
  const cR=Array.from({length:N},(_,j)=>[r0*cos(j*TAU/N),(hashUnit(j)-.5)*r0*.65,r0*.93*sin(j*TAU/N)])
  const cU=Array.from({length:N},(_,j)=>[r0*.07+r0*.774*cos(j*TAU/N+.23),r0*.66,-r0*.09+r0*.8*sin(j*TAU/N+.23)])
  const hi=[r0*.15,r0*1.1,-r0*.1],lo=[-r0*.06,-r0*.96,r0*.11]
  for(let j=0;j<N;j++){
   const k=(j+1)%N,v=.89+.18*hashUnit(j)
   pushTri(cR[j],cU[j],cU[k],2,2,2,0,0,0,v)
   pushTri(cU[k],cR[k],cR[j],2,2,2,0,0,0,v)
   pushTri(cU[j],hi,cU[k],2,2,2,0,0,0,1.04)
   pushTri(cR[j],cR[k],lo,2,2,2,0,0,0,.78)
  }
  return new Float32Array(out)
 })()
 const treeVertCount=treeUnitVerts.length/8
 const treeUnitBuf=G.createBuffer(),treeInstRing=Array.from({length:RING},()=>G.createBuffer()),treeShadowInstBuf=G.createBuffer()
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
 const treeInstVAOs=treeInstRing.map(b=>makeTreeInstVAO(b,true)),treeShadowInstVAO=makeTreeInstVAO(treeShadowInstBuf,false)
 // Unit quad + triple-buffered instanced VAOs for 18k+ seasonal foliage billboards
 const quadBuf=G.createBuffer(),billInstRing=Array.from({length:RING},()=>G.createBuffer())
 G.bindBuffer(G.ARRAY_BUFFER,quadBuf)
 G.bufferData(G.ARRAY_BUFFER,new Float32Array([-1,1,-1,-1,1,-1,1,-1,1,1,-1,1]),G.STATIC_DRAW)
 const billVAOs=billInstRing.map(b=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,quadBuf)
  G.enableVertexAttribArray(0);G.vertexAttribPointer(0,2,G.FLOAT,false,8,0)
  G.bindBuffer(G.ARRAY_BUFFER,b)
  G.enableVertexAttribArray(1);G.vertexAttribPointer(1,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(1,1)
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(2,1)
  G.bindVertexArray(null);return v
 })
 function buildInstCells(items,packItem,cellSize=160){
  const groups=new Map(),keys=new Int32Array(items.length)
  for(let i=0;i<items.length;i++){
   const it=items[i],cx=floor(it[0]/cellSize)+256,cz=floor(it[2]/cellSize)+256,id=cx*512+cz
   keys[i]=id
   let q=groups.get(id)
   if(!q){q={id,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}
   q.count++
   const x=it[0],y=it[1],z=it[2],rad=it[3]*2.2
   q.l=min(q.l,x-rad);q.r=max(q.r,x+rad);q.b=min(q.b,y-rad);q.t=max(q.t,y+rad*2);q.f=min(q.f,z-rad);q.d=max(q.d,z+rad)
  }
  const list=[...groups.values()].sort((a,b)=>a.id-b.id)
  let pos=0
  for(let q of list){
   q.start=pos;q.next=pos*6;pos+=q.count
   q.x=(q.r+q.l)*.5;q.y=(q.t+q.b)*.5;q.z=(q.d+q.f)*.5
   q.w=(q.r-q.l)*.5;q.h=(q.t-q.b)*.5;q.depth=(q.d-q.f)*.5;q.rad=hypot(q.w,q.depth)
  }
  const packed=new Float32Array(items.length*6),vis=new Float32Array(items.length*6)
  for(let i=0;i<items.length;i++){
   const q=groups.get(keys[i])
   packItem(items[i],packed,q.next);q.next+=6
  }
  return {list,packed,vis}
 }
 function cullInstCells(inst,m,maxDist){
  const planes=[]
  for(let axis=0;axis<3;axis++)for(let side of [-1,1]){
   let a=m[3]+side*m[axis],b=m[7]+side*m[axis+4],c=m[11]+side*m[axis+8]
   planes.push([a,b,c,m[15]+side*m[axis+12],abs(a),abs(b),abs(c)])
  }
  let out=0,runStart=-1,runEnd=-1
  const flush=()=>{
   if(runEnd>runStart){inst.vis.set(inst.packed.subarray(runStart*6,runEnd*6),out*6);out+=runEnd-runStart}
   runStart=runEnd=-1
  }
  const list=inst.list,checkDist=maxDist<Infinity
  outer:for(let i=0;i<list.length;i++){
   const g=list[i]
   if(checkDist&&hypot(g.x-centerX,g.z-centerZ)-g.rad>maxDist)continue
   for(let j=0;j<6;j++){
    const p=planes[j]
    if(g.x*p[0]+g.y*p[1]+g.z*p[2]+p[3]+g.w*p[4]+g.h*p[5]+g.depth*p[6]<-.0001)continue outer
   }
   if(g.start===runEnd)runEnd=g.start+g.count
   else{flush();runStart=g.start;runEnd=g.start+g.count}
  }
  flush()
  return out
 }
 const treeInst=buildInstCells(treeInstances,(t,a,o)=>{a[o]=t[0];a[o+1]=t[1];a[o+2]=t[2];a[o+3]=t[3];a[o+4]=t[4];a[o+5]=t[5]})
 const billInst=buildInstCells(facadeTrees,(t,a,o)=>{
  const [x,y,z,r,m,s]=t
  a[o]=x;a[o+1]=y+1.83*r;a[o+2]=z;a[o+3]=r*(1.29+.26*hashUnit(floor(s*78132)));a[o+4]=r;a[o+5]=floor(s*8)
 })
 // Unit 2-box parked car mesh (20 outward CCW tris = 60 verts) + instanced cells for all 3,309 parked cars
 const carUnitVerts=(()=>{
  const out=[]
  const pushTri=(a,b,c,cx,cy,cz,part)=>{
   let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
   let mx=(a[0]+b[0]+c[0])/3-cx,my=(a[1]+b[1]+c[1])/3-cy,mz=(a[2]+b[2]+c[2])/3-cz
   if(nx*mx+ny*my+nz*mz<0){const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz}
   const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l
   for(let p of [a,b,c])out.push(p[0],p[1],p[2],nx,ny,nz,part,1)
  }
  const addBox=(y0,y1,w0,d0,w1,d1,sidePart,topPart)=>{
   const r=(y,w,d)=>[[-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2]]
   const B=r(y0,w0,d0),T=r(y1,w1,d1),cy=(y0+y1)*.5
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    pushTri(B[j],T[j],T[k],0,cy,0,sidePart);pushTri(T[k],B[k],B[j],0,cy,0,sidePart)
   }
   pushTri(T[0],T[1],T[2],0,cy,0,topPart);pushTri(T[2],T[3],T[0],0,cy,0,topPart)
  }
  addBox(.06,.86,4.37,1.86,4.37,1.86,0,0)
  addBox(.86,1.47,2.95,1.77,1.98,1.62,1,0)
  return new Float32Array(out)
 })()
 const carVertCount=carUnitVerts.length/8
 const carUnitBuf=G.createBuffer(),carInstRing=Array.from({length:RING},()=>G.createBuffer())
 G.bindBuffer(G.ARRAY_BUFFER,carUnitBuf);G.bufferData(G.ARRAY_BUFFER,carUnitVerts,G.STATIC_DRAW)
 const carInstVAOs=carInstRing.map(b=>{
  const v=G.createVertexArray();G.bindVertexArray(v)
  G.bindBuffer(G.ARRAY_BUFFER,carUnitBuf)
  G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,32,0)
  G.enableVertexAttribArray(1);G.vertexAttribPointer(1,3,G.FLOAT,false,32,12)
  G.enableVertexAttribArray(2);G.vertexAttribPointer(2,2,G.FLOAT,false,32,24)
  G.bindBuffer(G.ARRAY_BUFFER,b)
  G.enableVertexAttribArray(3);G.vertexAttribPointer(3,4,G.FLOAT,false,24,0);G.vertexAttribDivisor(3,1)
  G.enableVertexAttribArray(4);G.vertexAttribPointer(4,2,G.FLOAT,false,24,16);G.vertexAttribDivisor(4,1)
  G.bindVertexArray(null);return v
 })
 const parkedItems=F.parking.map(([x,z,a,c])=>[x,altitude(x,z)+.06,z,2.5,a,cars[c%cars.length]])
 const carInst=buildInstCells(parkedItems,(t,a,o)=>{a[o]=t[0];a[o+1]=t[1];a[o+2]=t[2];a[o+3]=0;a[o+4]=t[4];a[o+5]=t[5]})
 for(let i=0;i<RING;i++){
  G.bindBuffer(G.ARRAY_BUFFER,treeInstRing[i]);G.bufferData(G.ARRAY_BUFFER,max(24,treeInst.vis.byteLength),G.STREAM_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,billInstRing[i]);G.bufferData(G.ARRAY_BUFFER,max(24,billInst.vis.byteLength),G.STREAM_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,carInstRing[i]);G.bufferData(G.ARRAY_BUFFER,max(24,carInst.vis.byteLength),G.STREAM_DRAW)
 }
 G.bindBuffer(G.ARRAY_BUFFER,treeShadowInstBuf);G.bufferData(G.ARRAY_BUFFER,max(24,treeInst.vis.byteLength),G.DYNAMIC_DRAW)
 let treeVisCount=0,billVisCount=0,carVisCount=0,instSlot=0,lastInstCam=''
 const partition=partitionCity(buf,ptr)
 {
  const src=partition.packed,verts=src.length/9
  const ab=new ArrayBuffer(verts*24),f32=new Float32Array(ab),i8=new Int8Array(ab),posOnly=new Float32Array(verts*3)
  for(let i=0,s=0,p=0;i<verts;i++,s+=9,p+=3){
   const b6=i*6,b24=i*24
   const px=src[s],py=src[s+1],pz=src[s+2]
   f32[b6]=posOnly[p]=px;f32[b6+1]=posOnly[p+1]=py;f32[b6+2]=posOnly[p+2]=pz
   i8[b24+12]=clamp(round(src[s+3]*127),-127,127)
   i8[b24+13]=clamp(round(src[s+4]*127),-127,127)
   i8[b24+14]=clamp(round(src[s+5]*127),-127,127)
   i8[b24+15]=clamp(round(src[s+7]*63.5),-127,127)
   f32[b6+4]=src[s+6];f32[b6+5]=src[s+8]
  }
  G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferData(G.ARRAY_BUFFER,ab,G.STATIC_DRAW)
  G.bindBuffer(G.ARRAY_BUFFER,posBuf);G.bufferData(G.ARRAY_BUFFER,posOnly,G.STATIC_DRAW)
 }
 partition.packed=null
 let stationary=-1,stillBytes=0,lastCam='',ranges={b0:[],b1:[],b2:[],b3:[]},streamSize=0,movingVerts=0,lastMovingRev=-1
 function drawList(arr){for(let [start,count] of arr)G.drawArrays(G.TRIANGLES,start,count)}
 function getStaticRanges(m,shadowPass=false,span=3420){
  if(shadowPass)return visibleBatches(partition.list,m,{shadow:true,span,fast:perfTier===0,scale,eye})
  const camKey=stillFrame+'|'+perfTier
  if(lastCam!==camKey){
   ranges=visibleBatches(partition.list,m,{sort:true,fast:perfTier===0,scale,eye})
   lastCam=camKey
  }
  return ranges
 }
 const maxTex=G.getParameter(G.MAX_TEXTURE_SIZE)
 let res=min(maxTex,width<700?min(1024,perfMode().shadow):perfMode().shadow)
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
 for(let p of [staticProg,groundProg,dynProg,cutoutProg,treeInstProg,carInstProg]){
  G.useProgram(p);G.uniform1i(u('palette',p),1);G.uniform1i(u('depthMap',p),0)
 }
 G.useProgram(billboardProg);G.uniform1i(u('depthMap',billboardProg),0);G.uniform1i(u('artwork',billboardProg),3)
 G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,G.createTexture())
 G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,districtGround||groundImg)
 param(G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);param(G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
 param(G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);param(G.TEXTURE_MAG_FILTER,G.LINEAR)
 G.generateMipmap(G.TEXTURE_2D)
 if(G.getError()!==G.NO_ERROR)throw Error('ground map')
 G.useProgram(groundProg);G.uniform1i(u('ground',groundProg),2);G.uniform2f(u('bounds',groundProg),2*D.w,2*D.h)
 G.activeTexture(G.TEXTURE1)
 const updatePaper=bindArtwork(G,(name)=>name==='artwork'?u(name,cutoutProg):u(name,groundProg),cutoutProg,groundProg)
 const setCommon=(p,L,sm,fog)=>{
  G.useProgram(p)
  G.uniformMatrix4fv(u('view',p),false,view);G.uniformMatrix4fv(u('light',p),false,light)
  G.uniform3fv(u('sun',p),L.sun);G.uniform1f(u('day',p),L.day);G.uniform1f(u('evening',p),L.dusk)
  G.uniform1f(u('stepSize',p),.75/res);G.uniform1f(u('shadeMode',p),sm)
  G.uniform4f(u('atmosphere',p),eye?.x||0,eye?.y||0,eye?.z||0,eye?1:0)
  G.uniform3fv(u('fogColor',p),fog)
 }
 let last=-1,light
 return L=>{
  if(last!==season){
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA,palettes.length,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255])))
   last=season
  }
  const wantRes=min(maxTex,width<700?min(1024,perfMode().shadow):perfMode().shadow)
  if(wantRes!==res){
   res=wantRes;G.activeTexture(G.TEXTURE0);G.bindTexture(G.TEXTURE_2D,tex)
   G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,res,res,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null)
   G.activeTexture(G.TEXTURE1);mapKey=''
  }
  let [x,y,z]=L.sun,r=hypot(x,z)
  if(oldRevision!==meshRevision){
   G.bindBuffer(G.ARRAY_BUFFER,detail);G.bufferData(G.ARRAY_BUFFER,architecturalMesh,G.STATIC_DRAW);oldRevision=meshRevision
  }
  let span=eye?max(395,(eye.agl||0)*3):min(3420,Math.ceil((max(width,heightPx)/scale*.94+176)/160)*160)
  let snap=max(96,round(span*.25))
  let cx=span>=3420?0:round(centerX/snap)*snap,cz=span>=3420?0:round(centerZ/snap)*snap
  let key=L.sun.join()+[span,cx,cz,res,perfTier].join()
  if(mapKey!==key&&L.day>.04&&(!light||!isInteracting())){
   if(light&&frameHeavy){dirty=true}else{
   let s=1/span,j=1/3600
   light=new Float32Array([z/r*s,-x*y/r*s,-x*j,0,0,r*s,-y*j,0,-x/r*s,-z*y/r*s,-z*j,0,(-z*cx+x*cz)*s/r,(x*cx+z*cz)*y/r*s,0,1])
   G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.viewport(0,0,res,res);G.clear(G.DEPTH_BUFFER_BIT)
   G.useProgram(shadow);G.uniformMatrix4fv(u('light',shadow),false,light)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   const sr=getStaticRanges(light,true,span)
   G.bindVertexArray(meshShadowVAO);drawList(sr.b0)
   if(span<900&&treeInstances.length){
    const sc=cullInstCells(treeInst,light,Infinity)
    if(sc){
     G.bindBuffer(G.ARRAY_BUFFER,treeShadowInstBuf)
     G.bufferData(G.ARRAY_BUFFER,max(24,treeInst.vis.byteLength),G.STREAM_DRAW)
     G.bufferSubData(G.ARRAY_BUFFER,0,treeInst.vis.subarray(0,sc*6))
     G.useProgram(treeShadowProg);G.uniformMatrix4fv(u('light',treeShadowProg),false,light)
     G.bindVertexArray(treeShadowInstVAO);G.drawArraysInstanced(G.TRIANGLES,0,treeVertCount,sc)
    }
   }
   G.disable(G.CULL_FACE)
   G.bindFramebuffer(G.FRAMEBUFFER,null);mapKey=key
  }}
  if(!light){let s=1/span,j=1/3600;light=new Float32Array([z/r*s,-x*y/r*s,-x*j,0,0,r*s,-y*j,0,-x/r*s,-z*y/r*s,-z*j,0,(-z*cx+x*cz)*s/r,(x*cx+z*cz)*y/r*s,0,1])}
  G.viewport(0,0,world.width,world.height)
  const sm=perfTier===0?2:perfTier===1?1:0,fog=L.sky2.map(v=>v/255)
  updatePaper()
  G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT)
  const vr=getStaticRanges(view,false,span)
  const instCamKey=stillFrame+'|'+perfTier
  if(lastInstCam!==instCamKey){
   lastInstCam=instCamKey
   instSlot=(instSlot+1)%RING
   const showTrees=eye||perfTier===2||scale>=(perfTier===0?.46:.34)
   treeVisCount=showTrees&&treeInstances.length?cullInstCells(treeInst,view,eye?(perfTier===0?780:1200):Infinity):0
   if(treeVisCount){G.bindBuffer(G.ARRAY_BUFFER,treeInstRing[instSlot]);G.bufferSubData(G.ARRAY_BUFFER,0,treeInst.vis.subarray(0,treeVisCount*6))}
   const showBills=eye||scale>=.32
   billVisCount=showBills&&facadeTrees.length?cullInstCells(billInst,view,eye?740:Infinity):0
   if(billVisCount){G.bindBuffer(G.ARRAY_BUFFER,billInstRing[instSlot]);G.bufferSubData(G.ARRAY_BUFFER,0,billInst.vis.subarray(0,billVisCount*6))}
   const showCars=eye||(scale>=.52&&scale<=6)
   carVisCount=showCars&&parkedItems.length?cullInstCells(carInst,view,eye?max(210,(eye.agl||0)*1.86)+18:Infinity):0
   if(carVisCount){G.bindBuffer(G.ARRAY_BUFFER,carInstRing[instSlot]);G.bufferSubData(G.ARRAY_BUFFER,0,carInst.vis.subarray(0,carVisCount*6))}
  }
  // 1) Compact static opaque buildings (NO discard -> Hardware Early-Z 100% ON!)
  setCommon(staticProg,L,sm,fog);G.uniform3f(u('eyeVector',staticProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',staticProg),scale)
  G.enable(G.CULL_FACE);G.cullFace(G.BACK)
  G.bindVertexArray(meshVAO);drawList(vr.b0)
  // 2) Two-sided street props (same opaque Early-Z shader)
  if(vr.b1.length||vr.b2.length){G.disable(G.CULL_FACE);drawList(vr.b1);drawList(vr.b2)}
  // 3) GPU-instanced 3D trees (1 draw call, triple-buffered, outward CCW CULL_FACE ON!)
  if(treeVisCount){
   setCommon(treeInstProg,L,sm,fog);G.uniform3f(u('eyeVector',treeInstProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',treeInstProg),scale)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   G.bindVertexArray(treeInstVAOs[instSlot]);G.drawArraysInstanced(G.TRIANGLES,0,treeVertCount,treeVisCount)
   G.disable(G.CULL_FACE)
  }
  // 3b) GPU-instanced parked cars (1 draw call, triple-buffered, outward CCW CULL_FACE ON!)
  if(carVisCount){
   setCommon(carInstProg,L,sm,fog)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   G.bindVertexArray(carInstVAOs[instSlot]);G.drawArraysInstanced(G.TRIANGLES,0,carVertCount,carVisCount)
   G.disable(G.CULL_FACE)
  }
  // 4) Architectural detail & moving traffic (ultra-lean fsDyn shader, triple-buffered moving!)
  if(architecturalMesh.length||movingVerts||movingRev!==lastMovingRev){
   setCommon(dynProg,L,sm,fog);G.uniform3f(u('eyeVector',dynProg),-si*cp,sp,co*cp);G.uniform1f(u('zoom',dynProg),scale)
   if(architecturalMesh.length){
    G.enable(G.CULL_FACE);G.cullFace(G.BACK);G.bindVertexArray(detailVAO)
    if(detailOcts.length&&!eye){
     const ex=-si*cp,ez=co*cp
     for(let o of detailOcts)if(o.nx*ex+o.nz*ez>-.42)G.drawArrays(G.TRIANGLES,o.start,o.count)
    }else G.drawArrays(G.TRIANGLES,0,architecturalMesh.length/9)
    G.disable(G.CULL_FACE)
   }
   if(movingRev!==lastMovingRev){
    lastMovingRev=movingRev;movingVerts=ptr/9
    if(ptr){
     movingSlot=(movingSlot+1)%RING
     G.bindVertexArray(movingVAOs[movingSlot]);G.bindBuffer(G.ARRAY_BUFFER,movingRing[movingSlot])
     if(ptr>movingSizes[movingSlot]){movingSizes[movingSlot]=max(ptr,movingSizes[movingSlot]*2,81000);G.bufferData(G.ARRAY_BUFFER,movingSizes[movingSlot]*4,G.STREAM_DRAW)}
     G.bufferSubData(G.ARRAY_BUFFER,0,buf,0,ptr)
    }
   }
   if(movingVerts){G.bindVertexArray(movingVAOs[movingSlot]);G.drawArrays(G.TRIANGLES,0,movingVerts)}
  }
  // 5) Lean Ground shader drawn AFTER buildings so Early-Z skips occluded ground pixels!
  if(vr.b3.length){
   setCommon(groundProg,L,sm,fog);G.uniform1f(u('foliage',groundProg),season)
   G.enable(G.CULL_FACE);G.cullFace(G.BACK)
   G.bindVertexArray(meshVAO);drawList(vr.b3);G.disable(G.CULL_FACE)
  }
  // 6) Alpha-cutout signs & close branches in cutoutProg
  if(stillMesh.length){
   setCommon(cutoutProg,L,sm,fog)
   G.bindVertexArray(stillVAO)
   if(stationary!==stillRevision){
    G.bindBuffer(G.ARRAY_BUFFER,still)
    stillBytes=max(stillBytes,Math.ceil(stillMesh.byteLength/262144)*262144)
    G.bufferData(G.ARRAY_BUFFER,stillBytes,G.STREAM_DRAW)
    G.bufferSubData(G.ARRAY_BUFFER,0,stillMesh)
    stationary=stillRevision
   }
   G.drawArrays(G.TRIANGLES,0,stillMesh.length/9)
  }
  // 7) GPU-instanced seasonal foliage billboards (1 draw call for all 18k+ leaf cards!)
  if(billVisCount){
   G.useProgram(billboardProg)
   G.uniformMatrix4fv(u('view',billboardProg),false,view);G.uniformMatrix4fv(u('light',billboardProg),false,light)
   G.uniform3f(u('uRight',billboardProg),co,0,si);G.uniform3f(u('uUp',billboardProg),si*sp,cp,-co*sp);G.uniform3f(u('uFwd',billboardProg),-si*cp,sp,co*cp)
   G.uniform4f(u('camInfo',billboardProg),centerX,eye?.y||0,centerZ,eye?1:0)
   G.uniform1f(u('camScale',billboardProg),eye?focal:scale)
   G.uniform1f(u('day',billboardProg),L.day);G.uniform1f(u('stepSize',billboardProg),.75/res);G.uniform1f(u('shadeMode',billboardProg),sm)
   G.uniform4f(u('atmosphere',billboardProg),eye?.x||0,eye?.y||0,eye?.z||0,eye?1:0)
   G.uniform3fv(u('fogColor',billboardProg),fog)
   G.bindVertexArray(billVAOs[instSlot]);G.drawArraysInstanced(G.TRIANGLES,0,6,billVisCount)
  }
  G.bindVertexArray(null)
 }
}
