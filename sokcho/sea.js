// East Sea only. Zero-height cells also include the navigable Cheongcho
// lagoon. Cut at the outer harbour, and shelter the fishing harbours.
// The distance transform is an optical depth cue, not bathymetric data.
const seaField=(()=>{
 const {n,m,step:[dx,dz],start:[ox,oz]}=D
 const mask=new Uint8Array(4*n*m),dist=new Float32Array(n*m),coast=[]
 // Soft shelter envelopes curve around the harbour entrances. Both
 // renderers interpolate their weights on the same georeferenced grid.
 const ramp=(v,a,b)=>smooth(clamp((v-a)/(b-a),0,1))
 const open=(x,z)=>{
  // The SE fishing apron is inside the lagoon, sheltered by Cheongho.
  // Keep the offshore swell outside while retaining the bay's ripples.
  const harbour=ramp(z,-2580,-1810)*(1-ramp(z,390,530))
  const channel=910+408*exp(-(((z+1410)/625)**2))+27*sin(z*.006)
  const daepo=ramp(z,1850,2250)*(1-ramp(z,2740,3110))
  const pier=2155+52*cos((z-2390)*.006)
  return (1-harbour*(1-ramp(x,channel,channel+452)))*(1-daepo*(1-ramp(x,pier,pier+335)))
 }
 for(let k=0;k<dist.length;k++)if(wetCells[k]&&D.dem[k]===0)dist[k]=1600
 // Two passes through the native 16 m grid. Do not invent a beach at
 // the clipped east, north or south limits of the map.
 const diag=hypot(dx,dz)
 for(let s of [1,-1]){
  for(let k=s>0?0:n*m-1;k>=0&&k<n*m;k+=s){
   if(!dist[k])continue
   const x=k%n,up=k-s*n
   if(x-s>=0&&x-s<n)dist[k]=min(dist[k],dist[k-s]+dx)
   if(up<0||up>=n*m)continue
   dist[k]=min(dist[k],dist[up]+dz)
   if(x>0)dist[k]=min(dist[k],dist[up-1]+diag)
   if(x<n-1)dist[k]=min(dist[k],dist[up+1]+diag)
  }
 }
 for(let j=0;j<m;j++){
  let first=Infinity
  for(let i=0;i<n;i++){
   const k=j*n+i,x=ox+i*dx,z=oz+j*dz
   let d=0
   for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++){
    d+=dist[clamp(j+r,0,m-1)*n+clamp(i+c,0,n-1)]*(2-abs(r))*(2-abs(c))
   }
   d=d/16-min(dx,dz)*.5
   // RG = open-sea membership and nearshore metres. BA carry the
   // long-range gradient and the presence of an exposed surf beach.
   const sea=dist[k]>0?open(x,z):0
   mask[4*k]=round(255*sea)
   mask[4*k+1]=clamp(round(d+16),0,255)
   mask[4*k+2]=clamp(round(d/5.5),0,255)
   const beach=max(ramp(z,-750,-390)*(1-ramp(z,1250,1500)),1-ramp(z,-2770,-2300),ramp(z,2780,3080))
   mask[4*k+3]=round(78+177*beach)
   if(sea)first=min(first,x)
  }
  if(first<Infinity)coast.push([first-2*dx,oz+j*dz])
 }
 // For a stationary inland camera retain the shared full-frame cache.
 // A conservative row test also covers tilted and offset map views.
 function visible(){
  if(eye)return true
  const tl=groundPt(-16,-16),tr=groundPt(width+16,-16),bl=groundPt(-16,heightPx+16),br=groundPt(width+16,heightPx+16)
  const x=max(tl[0],tr[0],bl[0],br[0]),lo=min(tl[1],tr[1],bl[1],br[1])-dz,hi=max(tl[1],tr[1],bl[1],br[1])+dz
  return coast.some(([u,z])=>z>=lo&&z<=hi&&u<=x)
 }
 function bind(g,u){
  const target=g.TEXTURE_2D
  function upload(name,id,w,h,data,tile){
   g.activeTexture(g.TEXTURE0+id)
   g.bindTexture(target,g.createTexture())
   g.texImage2D(target,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,data)
   if(tile)g.generateMipmap(target)
   g.texParameteri(target,g.TEXTURE_MIN_FILTER,tile?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)
   g.texParameteri(target,g.TEXTURE_MAG_FILTER,g.LINEAR)
   for(let key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(target,key,tile?g.REPEAT:g.CLAMP_TO_EDGE)
   g.uniform1i(u(name),id)
  }
  upload('seaMap',9,n,m,mask,false)
  // Tileable, independent noise channels. Use mip levels for unresolved
  // capillary waves instead of screen-space random sparks.
  const noise=new Uint8Array(256*256*4)
  let r=9417
  for(let k=0;k<noise.length;k++){
   r^=r<<13;r^=r>>>17;r^=r<<5;noise[k]=r>>>24
  }
  upload('seaChop',10,256,256,noise,true)
  g.uniform4f(u('seaGrid'),ox-dx/2,oz-dz/2,1/(dx*n),1/(dz*m))
  g.activeTexture(g.TEXTURE1)
 }
 // Cache foam and sunlight candidates with the static terrain. Store the
 // slope of the half-vector (sun + view) required for a mirror reflection.
 // Only small slopes can be reached by these waves. Cached buildings erase
 // underlying candidates just like they erase underlying ground colours.
 function software(){
  let marks=new Uint16Array(),glints=new Uint32Array(),list=new Uint32Array()
  let count=0,active=false,lit=false,weight=0,X,Y,Z,sun
  const sine=Float32Array.from({length:256},(_,i)=>sin(i*TAU/256))
  function reset(size,L){
   active=visible();count=0
   if(!active)return
   if(marks.length!==size)marks=new Uint16Array(size)
   else marks.fill(0)
   const range=max(24,max(width,heightPx)/scale*1.13)
   X=eye?eye.x:centerX-si*cp*range
   Y=eye?eye.y:sp*range
   Z=eye?eye.z:centerZ+co*cp*range
   sun=L.sun
   lit=L.day>.45&&(eye||sun[0]*si*cp+sun[1]*sp-sun[2]*co*cp>.32)
   if(lit){
    if(glints.length!==size)glints=new Uint32Array(size)
    else glints.fill(0)
   }
  }
  function mark(q,x,z,shadow){
   const a=(x-ox)/dx,b=(z-oz)/dz,i=floor(a),j=floor(b),k=4*(j*n+i)
   const t=a-i,u=b-j,l=k+4*n
   weight=mix(mix(mask[k],mask[k+4],t),mix(mask[l],mask[l+4],t),u)/255
   if(weight<=0)return -1
   const d=max(0,mix(mix(mask[k+1],mask[k+5],t),mix(mask[l+1],mask[l+5],t),u)-16)
   if(d<90){
    const phase=d+.73*sin(z*.39+x*.13)+.41*sin(z*.95-x*.37)+1.27*sin(x*.31+z*.019)
    const patch=.72+.33*sin(z*.107+x*.217)+.24*sin(x*.43-z*.384)
    const amp=min(15,round(14*weight*patch*(1-d/93)*mask[k+3]/255))
    if(amp)marks[q]=(round((phase+4)*32)<<4)|amp
   }
   if(lit&&shadow<.95){
    const vx=X-x,vz=Z-z,r=sqrt(vx*vx+Y*Y+vz*vz),den=Y+sun[1]*r
    const hx=(vx+sun[0]*r)/den,hz=(vz+sun[2]*r)/den
    if(hx*hx+hz*hz<.024){
     const amp=round(15*weight*(1-shadow))
     // Two spatial phases, two target slope components and illumination.
     // A short sine table lets the software path animate without per-pixel
     // trigonometry, vector normalisation or recomputing static shadows.
     const p=round(81*x-39*z+51*sin(x*.59+z*.217))&255
     const r=round(49*x+91*z+62*sin(x*.31-z*.426))&255
     glints[q]=(amp<<28)|(p<<20)|(r<<12)|(round(hx*190+32)<<6)|round(hz*190+32)
    }
   }
   return d
  }
  function finish(){
   if(!active)return
   for(let q=0;q<marks.length;q++)if(marks[q]||(lit&&glints[q])){
    if(count===list.length){
     const grown=new Uint32Array(max(1024,count*2))
     grown.set(list);list=grown
    }
    list[count++]=q
   }
  }
  function draw(pixels,t,L){
   const strength=L.day*.94+.06,sunlight=ramp(L.day,.45,.83)
   const a=round(65*t),b=round(91*t),retreat=7.2-4.24*sin(t*.958)
   for(let i=0;i<count;i++){
    const q=list[i],v=marks[q],g=lit?glints[q]:0
    let f=0,spark=0
    if(v){
     const d=(v>>4)/32-4,phase=(d+3.6*t)/23.6
     f=max(0,1-13*abs(phase-round(phase)),1-abs(d-retreat)*.43)*(v&15)*strength/15
    }
    if(g){
     const p=(g>>>20)+a,r=(g>>>12)-b
     const nx=.071*sine[p&255]+.041*sine[(r+2*p)&255]
     const nz=.065*sine[r&255]+.042*sine[(p-2*r)&255]
     const ex=nx-(((g>>>6)&63)-32)/190,ez=nz-((g&63)-32)/190
     const error=ex*ex+ez*ez
     spark=(g>>>28)*sunlight*(max(0,1-1650*error)+.11*max(0,1-112*error))/15
    }
    if(f+spark<=0)continue
    const c=pixels[q]
    pixels[q]=min(255,mix(c&255,229,f)+spark*245)|
     (min(255,mix(c>>8&255,250,f)+spark*(225-62*L.dusk))<<8)|
     (min(255,mix(c>>16&255,255,f)+spark*(194-94*L.dusk))<<16)|0xff000000
   }
  }
  function clear(q){marks[q]=0;if(lit)glints[q]=0}
  return {reset,mark,finish,draw,clear,get active(){return active},get weight(){return weight}}
 }
 return {visible,bind,software}
})()
