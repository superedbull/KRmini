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
 sx=width/2;sy=heightPx/2+cam.py
 view=new Float32Array([co*2*scale/width,si*sp*2*scale/heightPx,si*cp/1350,0,0,cp*2*scale/heightPx,-sp/1350,0,si*2*scale/width,-co*sp*2*scale/heightPx,-co*cp/1350,0,0,-cam.py*2/heightPx,0,1])
 for(let i=0;i<3;i++)view[12+i]-=view[i]*centerX+view[8+i]*centerZ
}
function drawSky(L){
 const key=[width,heightPx,round(minutes/2),season,centerX,centerZ,scale,yaw,pitch,sy].join()
 if(key===skyKey)return
 skyKey=key
 let {sky1,sky2,day,dusk}=L
 const rgb=a=>'rgb('+a.map(round).join(',')+')'
 bg.setTransform(dpr,0,0,dpr,0,0)
 let g=bg.createLinearGradient(0,0,0,heightPx)
 g.addColorStop(0,rgb(sky1));g.addColorStop(.62,rgb(sky2));g.addColorStop(1,rgb(blend(sky2,sky1,.38)))
 bg.fillStyle=g;bg.fillRect(0,0,width,heightPx)
 if(day<.8){
  bg.fillStyle='rgba(255,251,206,'+(.75*(1-day))+')'
  for(let i=1;i<150;i++){bg.beginPath();bg.arc((i*131.67%100)*width/100,(i*i*34.134%100)*heightPx*.007,(i%3+1)/2,0,TAU);bg.fill()}
 }
 // Wisps around the edges and a soft shadow below the cutaway
 bg.save();bg.globalAlpha=.52*day+.05
 for(let [u,v,w] of [[.053,.26,1.17],[.95,.21,.88],[.87,.7,.74],[.065,.83,.64],[-.019,.51,.44],[.69,.09,.42]]){
  bg.save();bg.translate(u*width,v*heightPx);let k=min(width/1100,heightPx/660)*w;bg.scale(k,k*.38)
  for(let [x,y,r] of [[-60,18,72],[10,-9,85],[68,15,61],[113,24,37],[-116,30,48]]){
   let grad=bg.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#fffc');grad.addColorStop(.53,'#ffffff8a');grad.addColorStop(1,'#ffffff00')
   bg.fillStyle=grad;bg.fillRect(x-r,y-r,r*2,r*2)
  }
  bg.restore()
 }
 bg.restore()
 bg.save();bg.filter='blur('+clamp(21*dpr*sqrt(scale),8,55)+'px)'
 bg.fillStyle=day<.3?'#0a0f2370':'#41768855'
 bg.beginPath();for(let p of outline)bg.lineTo(...project(p[0]+10,-47,p[1]+7));bg.closePath();bg.fill();bg.restore()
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
 void main(){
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
 uniform sampler2DShadow depthMap;
 uniform float stepSize;
 out vec4 color;
 void main(){
 float s=0.;
 vec3 p=spot-vec3(0.,0.,.00044);
 vec2 o=vec2(stepSize,0.);
 s+=texture(depthMap,p+o.xyy);
 s+=texture(depthMap,p-o.xyy);
 s+=texture(depthMap,p+o.yxy);
 s+=texture(depthMap,p-o.yxy);
 vec3 c=shade+col*(.1+.225*s);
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
 let res=min(G.getParameter(G.MAX_TEXTURE_SIZE),width<700?1536:2048)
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
 let last=-1,light
 return L=>{
  if(last!==season){
   G.texImage2D(G.TEXTURE_2D,0,G.RGBA,palettes.length,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array(palettes.flatMap(a=>[...colorRGB(a[season]),255])))
   last=season
  }
  let [x,y,z]=L.sun,r=hypot(x,z)
  let key=L.sun.join()
  if(mapKey!==key){
   let s=1/718
   light=new Float32Array([z/r*s,-x*y/r*s,-x*s,0,0,r*s,-y*s,0,-x/r*s,-z*y/r*s,-z*s,0,0,0,0,1])
   for(let i=0;i<3;i++)light[12+i]=-(light[i]*575+light[i+8]*620)
   G.bindFramebuffer(G.FRAMEBUFFER,fbo);G.viewport(0,0,res,res);G.clear(G.DEPTH_BUFFER_BIT)
   G.useProgram(shadow);G.uniformMatrix4fv(u('light',shadow),false,light);bind(mesh);G.drawArrays(G.TRIANGLES,0,total)
   G.bindFramebuffer(G.FRAMEBUFFER,null);mapKey=key
  }
  G.viewport(0,0,world.width,world.height)
  G.useProgram(main)
  G.uniformMatrix4fv(u('view'),false,view);G.uniformMatrix4fv(u('light'),false,light);G.uniform3fv(u('sun'),L.sun);G.uniform1f(u('day'),L.day);G.uniform1f(u('evening'),L.dusk)
  G.clear(G.DEPTH_BUFFER_BIT|G.COLOR_BUFFER_BIT)
  bind(mesh);G.drawArrays(G.TRIANGLES,0,total)
  bind(moving);G.bufferData(G.ARRAY_BUFFER,buf.subarray(0,ptr),G.DYNAMIC_DRAW);G.drawArrays(G.TRIANGLES,0,ptr/9)
 }
}
