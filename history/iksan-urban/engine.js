const palettes=[]
function paint(str){
 let a=str.split(' ').map(s=>parseInt(s,16))
 palettes.push([a[0],a[1]??a[0],a[2]??a[0],a[3]??a[0]])
 return palettes.length-1
}
const lawn=paint('9dc865 78b350 ccb05d e2ecf3'),turf=paint('85b75a 65a548 c3a45a d6e6e9'),forest=paint('68994d 447e40 93783d b8cfd6')
const fields=['bcd968 94bb45 f7c458 f0f4ef','d4df82 afd35e ecc277 e5f0f5','a9d676 91c148 d9ac4e cddfe8','e3d58d a9c86a e4a746 f3f5f4','bfd978 86be57 eeb949 e6eff0','96c962 73ae51 ce984e d9e5e9'].map(paint)
const leaves=['77ae3f 418544 cd6033 b4cbd3','96c945 58a345 e59728 cadcdc','528b38 35713a c8431c b2c9d1','aad653 76b337 f7bd2d d1e4ec','5fa745 319254 df6b26 bfd4d8','bad962 6cb543 ffc044 d2dfe6','ffb5ca 72aa39 d84c24 f4f7ff','ffd6e0 5d9838 ff912f f5f7ff'].map(paint)
const pine=paint('307250 185741 3d7542 618c8b'),darkpine=paint('235e44 185344 275c43 407171')
const wood=paint('875437'),soil=paint('b78654'),cut=paint('936344'),sand=paint('ead69d'),path=paint('f8e8c6  f5e2be e9d6ad e5e5de'.replace('  ',' ')),river=paint('4cbfcb 3eb8cc 56b6c8 88bcd7'),foam=paint('a7eee4'),blue=paint('358fc0'),roof=paint('38495a 38495a 38495a e3edf5'),stone=paint('ded7c2'),slate=paint('aca690'),white=paint('fcfaf0'),cream=paint('f6edd7'),grey=paint('a3b1b3'),road=paint('858f91'),steel=paint('405465'),glass=paint('5288a3'),brick=paint('b34d30'),red=paint('e25735'),gold=paint('fba231'),aqua=paint('42c3ce'),skyblue=paint('84cada'),lamp=paint('ffdb84'),black=paint('28363d')
let buf=new Float32Array(27*310000),ptr=0,tint=1,glow=0
function tri(a,b,c,m,v=1,sign=0){
 const u=b[0]-a[0],w=b[1]-a[1],j=b[2]-a[2],i=c[0]-a[0],k=c[1]-a[1],l=c[2]-a[2]
 let X=w*l-j*k,Y=j*i-u*l,Z=u*k-w*i,r=(sign||(Y<0?-1:1))/(sqrt(X*X+Y*Y+Z*Z)||1)
 if(ptr+27>buf.length){let b=new Float32Array(buf.length*1.5);b.set(buf);buf=b}
 for(let p of [a,b,c]){
  buf[ptr++]=p[0];buf[ptr++]=p[1];buf[ptr++]=p[2];buf[ptr++]=X*r;buf[ptr++]=Y*r;buf[ptr++]=Z*r;buf[ptr++]=m;buf[ptr++]=v*tint;buf[ptr++]=glow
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
let gl=world.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true})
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
 return [sx+(X*co+Z*si)*scale,sy+((-X*si+Z*co)*sp-y*cp)*scale]
}
function groundPt(x,y){
 let u=(x-sx)/scale,v=(y-sy)/(sp*scale)
 return [centerX+co*u-si*v,centerZ+si*u+co*v]
}
function prepareCamera(){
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
 uniform mat4 view,light;
 uniform vec3 sun;
 uniform float day, evening;
 uniform sampler2D palette;
 out vec3 col;
 out vec3 shade;
 out vec3 spot;
 out vec3 wp;
 out vec3 attributeV;
 void main(){
 wp=pos;
 attributeV=vec3(data.z,dot(pos.xz,vec2(-norm.z,norm.x)),data.x);
 gl_Position=view*vec4(pos,1.);
 vec3 base=texelFetch(palette,ivec2(int(data.x),0),0).rgb*data.y;
 float N=max(dot(norm,sun),0.);
 spot=(light*vec4(pos+norm*.50,1.)).xyz*.5+.5;
 vec3 warm=mix(vec3(1.0,.99,.93),vec3(1.2,.74,.43),evening);
 vec3 ambient=mix(vec3(.24,.32,.52),vec3(.65,.72,.82),day)*(.86+norm.y*.14);
 vec3 lit=warm*(.22+day*.38)*(.2+.8*N);
 shade=ambient*base;
 col=lit*base;
 if (data.z>.01){
 float power=data.z*(1.-day)*(.68+.32*sin(floor(pos.z*.13)+floor(pos.x*.17)));
 shade=mix(shade,vec3(1.25,.87,.37),power);
 }
 }`
 const fs=`#version 300 es
 precision highp float;
 precision highp sampler2DShadow;
 in vec3 col;
 in vec3 shade;
 in vec3 spot;
 in vec3 wp;
 in vec3 attributeV;
 uniform sampler2D ground;
 uniform float day,zoom;
 uniform vec2 bounds;
 uniform sampler2DShadow depthMap;
 uniform float stepSize;
 out vec4 color;
 void main(){
 float s=0.;
 vec3 p=spot-vec3(0.,0.,.00022);
 vec2 o=vec2(stepSize,0.);
 s+=texture(depthMap,p+o.xyy);
 s+=texture(depthMap,p-o.xyy);
 s+=texture(depthMap,p+o.yxy);
 s+=texture(depthMap,p-o.yxy);
 vec3 c=shade+col*(.1+.225*s);
 if(attributeV.x < -990.){
  vec3 sampleColor=texture(ground,wp.xz/bounds+.5).rgb;
  c*=sampleColor;
  if(day<.7 && sampleColor.r<.56 && sampleColor.b>.50 && sampleColor.g<.6)
   c+=vec3(.31,.21,.07)*(.7-day);
 }else if(attributeV.x < -.5){
  float rise=-attributeV.x-wp.y;
  vec2 uv=vec2(attributeV.y*.32,rise/3.2);
  vec2 f=fract(uv);
  float windowMask=step(.16,f.x)*step(f.x,.83)*step(.27,f.y)*step(f.y,.81);
  float amount=mix(.36,windowMask,smoothstep(.35,1.4,zoom));
  float randomLight=fract(sin(dot(floor(uv),vec2(12.13,74.791)))*43758.5453);
  vec3 glassColor=c*vec3(.42,.58,.68)+vec3(.015,.045,.065);
  glassColor=mix(glassColor,vec3(1.,.80,.45),step(.56,randomLight)*(1.-day));
  c=mix(c,glassColor,amount*.96);
  c*=1.-.12*step(.91,f.y)*smoothstep(.6,1.8,zoom);
 }
 color=vec4(c,1.);
 }`
 function program(v,f){
  let p=G.createProgram()
  for(let [type,src] of [[G.VERTEX_SHADER,v],[G.FRAGMENT_SHADER,f]]){
   let s=G.createShader(type);G.shaderSource(s,src);G.compileShader(s)
   if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s));G.attachShader(p,s)
  }
  G.linkProgram(p);if(!G.getProgramParameter(p,G.LINK_STATUS))throw Error(G.getProgramInfoLog(p));return p
 }
 let main=program(vs,fs),shadow=program('#version 300 es\nlayout(location=0) in vec3 pos;uniform mat4 light;void main(){gl_Position=light*vec4(pos,1.);}','#version 300 es\nprecision highp float;void main(){}')
 const u=(s,p=main)=>G.getUniformLocation(p,s)
 G.enable(G.DEPTH_TEST);G.depthFunc(G.LEQUAL)
 const mesh=G.createBuffer(),moving=G.createBuffer()
 function bind(b){
  G.bindBuffer(G.ARRAY_BUFFER,b)
  for(let k=0;k<3;k++){G.enableVertexAttribArray(k);G.vertexAttribPointer(k,3,G.FLOAT,false,36,k*12)}
 }
 bind(mesh);G.bufferData(G.ARRAY_BUFFER,buf.subarray(0,ptr),G.STATIC_DRAW)
 let total=ptr/9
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
 G.useProgram(main);G.uniform1i(u('palette'),1);G.uniform1i(u('depthMap'),0);G.uniform1f(u('stepSize'),.56/res)
 G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,G.createTexture())
 G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,groundImg)
 param(G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);param(G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
 param(G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);param(G.TEXTURE_MAG_FILTER,G.LINEAR)
 G.generateMipmap(G.TEXTURE_2D)
 if(G.getError()!==G.NO_ERROR)throw Error('ground map')
 G.uniform1i(u('ground'),2);G.uniform2f(u('bounds'),2*D.w,2*D.h)
 G.activeTexture(G.TEXTURE1)
 let last=-1,light
 return L=>{
  if(last!==season){
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA,palettes.length,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255])))
   last=season
  }
  let [x,y,z]=L.sun,r=hypot(x,z)
  let key=L.sun.join()
  if(mapKey!==key){
   let s=1/3420
   light=new Float32Array([z/r*s,-x*y/r*s,-x*s,0,0,r*s,-y*s,0,-x/r*s,-z*y/r*s,-z*s,0,0,0,0,1])
   G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.viewport(0,0,res,res);G.clear(G.DEPTH_BUFFER_BIT)
   G.useProgram(shadow);G.uniformMatrix4fv(u('light',shadow),false,light);bind(mesh);G.drawArrays(G.TRIANGLES,0,total)
   G.bindFramebuffer(G.FRAMEBUFFER,null);mapKey=key
  }
  G.viewport(0,0,world.width,world.height)
  G.useProgram(main)
  G.uniform1f(u('zoom'),scale)
  G.uniformMatrix4fv(u('view'),false,view);G.uniformMatrix4fv(u('light'),false,light);G.uniform3fv(u('sun'),L.sun);G.uniform1f(u('day'),L.day);G.uniform1f(u('evening'),L.dusk)
  G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT)
  bind(mesh);G.drawArrays(G.TRIANGLES,0,total)
  bind(moving);G.bufferData(G.ARRAY_BUFFER,buf.subarray(0,ptr),G.DYNAMIC_DRAW);G.drawArrays(G.TRIANGLES,0,ptr/9)
 }
}
