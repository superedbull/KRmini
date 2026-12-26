// Sokcho software fallback. Static triangles retain their original order.
// A batch can only be skipped if all of it lies outside one clip plane.
'use strict'
const stride=27*32
function bounds(mesh,step){
 const boxes=new Float64Array(6*Math.ceil(mesh.length/step))
 for(let p=0,i=0;p<mesh.length;p+=step,i+=6){
  let x=Infinity,y=Infinity,z=Infinity,u=-Infinity,v=-Infinity,w=-Infinity
  const end=Math.min(p+step,mesh.length)
  for(let j=p;j<end;j+=9){
   x=Math.min(x,mesh[j]);u=Math.max(u,mesh[j])
   y=Math.min(y,mesh[j+1]);v=Math.max(v,mesh[j+1])
   z=Math.min(z,mesh[j+2]);w=Math.max(w,mesh[j+2])
  }
  boxes[i]=(u+x)/2;boxes[i+1]=(v+y)/2;boxes[i+2]=(w+z)/2
  boxes[i+3]=(u-x)/2;boxes[i+4]=(v-y)/2;boxes[i+5]=(w-z)/2
 }
 return boxes
}
function outside(b,i,x,y,z,limit,offset){
 const mid=b[i]*x+b[i+1]*y+b[i+2]*z+offset
 const radius=b[i+3]*Math.abs(x)+b[i+4]*Math.abs(y)+b[i+5]*Math.abs(z)
 return Math.abs(mid)>limit+radius+1e-5
}
function apply(s,patch){
 return patch('sokcho.cpu6',s,[
  // buildStreetMap has already rendered the exact 4096² overview.
  ['let tc=document.createElement(\'canvas\');tc.width=tc.height=4096\n const rasterCtx=tc.getContext(\'2d\');rasterCtx.drawImage(districtGround||groundImg,0,0)',"const rasterCtx=districtGround.getContext('2d')"],
  ['tc.width=tc.height=1',''],
  ['let lightKey=', 'const cpuStride='+stride+',cpuBoxes=('+bounds+')(baseMesh,cpuStride),offPlane='+outside+'\n let image,zbuf\n let lightKey='],
  ['let W=canvas.width=world.width,H=canvas.height=world.height',
   'let W=world.width,H=world.height\n  if(canvas.width!==W)canvas.width=W\n  if(canvas.height!==H)canvas.height=H'],
  ['let image=ctx.createImageData(W,H),pixels=new Uint32Array(image.data.buffer),zbuf,colors=',
   'if(!image||image.width!==W||image.height!==H){image=ctx.createImageData(W,H);zbuf=new Float32Array(W*H);depth=new Float32Array(W*H);cache=new Uint32Array(W*H);key=null}\n  let pixels=new Uint32Array(image.data.buffer),colors='],
  ['let depth=new Float32Array(shadeSize**2).fill(-5000)','let depth=(shadows||new Float32Array(shadeSize**2)).fill(-5000)'],
  ['let X=mesh[p],Y=mesh[p+1],Z=mesh[p+2]', 'if(mesh===baseMesh&&p%cpuStride===0){\n     const i=6*(p/cpuStride)\n     if(offPlane(cpuBoxes,i,lx,0,lz,span,dx-span)||offPlane(cpuBoxes,i,ux,ly,uz,span,dy-span)){p+=cpuStride-27;continue}\n    }\n    let X=mesh[p],Y=mesh[p+1],Z=mesh[p+2]'],
  ['const nearFaces=[]', 'const nearFaces=[]\n   const u0=sx*dpr-W/2-(centerX*co+centerZ*si)*s,v0=sy*dpr-H/2+(centerX*si-centerZ*co)*sp*s'],
  ['let x0=data[p]-centerX', 'if(data===baseMesh&&!eye&&p%cpuStride===0){\n     const i=6*(p/cpuStride)\n     if(offPlane(cpuBoxes,i,co*s,0,si*s,W/2+1,u0)||offPlane(cpuBoxes,i,-si*sp*s,-cp*s,co*sp*s,H/2+1,v0)){p+=cpuStride-27;continue}\n    }\n    let x0=data[p]-centerX'],
  ['zbuf=new Float32Array(W*H).fill(-10000)','pixels.fill(0);zbuf.fill(-10000)'],
  ['depth=zbuf.slice();cache=pixels.slice()','depth.set(zbuf);cache.set(pixels)'],
  ['zbuf=depth.slice()','zbuf.set(depth)']
 ])
}
module.exports={apply,bounds,stride,outside}
