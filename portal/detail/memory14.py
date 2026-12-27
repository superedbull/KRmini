"""Bound temporary storage during WebGL city upload, preserving the CPU fallback."""
import re

def replace_once(script,old,new):
    if script.count(old)!=1:raise ValueError('Unexpected engine anchor '+old[:96])
    return script.replace(old,new,1)

def transform_gpu(s):
    # Keep the public partitionCity(src,length) representation for direct callers.
    s=replace_once(s,'function partitionCity(src,length){','''function partitionCity(src,length,upload14=null){''')
    s=replace_once(s,' const keys=new Float64Array(length/27),groups=new Map(),divisor=80*3',''' const keys=new Uint32Array(length/27),groups=new Map(),slots=[],divisor=80*3''')
    s=replace_once(s,'''  keys[i/27]=id
  let q=groups.get(id)
  if(!q){q={id,tier,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity};groups.set(id,q)}''',
    '''  let slot=groups.get(id)
  if(slot===undefined){
   slot=slots.length;groups.set(id,slot)
   slots.push({id,tier,count:0,l:Infinity,r:-Infinity,b:Infinity,t:-Infinity,f:Infinity,d:-Infinity})
  }
  keys[i/27]=slot
  const q=slots[slot]''')
    s=replace_once(s,' let list=[...groups.values()].sort((a,b)=>a.id-b.id),pos=0',' let list=slots.slice().sort((a,b)=>a.id-b.id),pos=0')
    s=replace_once(s,''' let packed=new Float32Array(length)
 for(let i=0;i<length;i+=27){
  const q=groups.get(keys[i/27])''',''' // Stream triangles in precisely the same stable tier and cell order.
 // Never reorder the source. A failed WebGL startup still needs it for CPU.
 if(upload14){
  const order=new Uint32Array(keys.length)
  for(let i=0;i<keys.length;i++){
   const q=slots[keys[i]]
   order[q.next/27]=27*i;q.next+=27
  }
  upload14(src,order)
  return {list,packed:null}
 }
 let packed=new Float32Array(length)
 for(let i=0;i<length;i+=27){
  const q=slots[keys[i/27]]''')
    s=replace_once(s,' const mesh=G.createBuffer(),posBuf=G.createBuffer()',''' // The mobile shadow pass reads the same float32 positions from the
 // interleaved vertex buffer. Desktop keeps its dedicated position buffer.
 const mesh=G.createBuffer(),posBuf=compactGPU?null:G.createBuffer()''')
    s=replace_once(s,''' const meshShadowVAO=G.createVertexArray();G.bindVertexArray(meshShadowVAO);G.bindBuffer(G.ARRAY_BUFFER,posBuf)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,12,0)''',''' const meshShadowVAO=G.createVertexArray();G.bindVertexArray(meshShadowVAO);G.bindBuffer(G.ARRAY_BUFFER,posBuf||mesh)
 G.enableVertexAttribArray(0);G.vertexAttribPointer(0,3,G.FLOAT,false,posBuf?12:36,0)''')
    s=replace_once(s,' const partition=partitionCity(buf,ptr)',' const partition=partitionCity(buf,ptr,(src,order)=>uploadCity14(G,mesh,posBuf,src,order))')
    start=s.index(' {\n  const src=partition.packed\n')
    end=s.index(' partition.packed=null\n',start)+len(' partition.packed=null\n')
    s=s[:start]+s[end:]
    s=replace_once(s,'function makeGL(){',UPLOAD+'function makeGL(){')
    return s

UPLOAD="""
// Stable gather into one bounded upload block, no second city-sized array.
// Source offsets are in floats. WebGL destination offsets are in bytes.
function uploadCity14(G,mesh,positions,src,order){
 const count=order.length,limit=min(16384,count)
 if(!count)return
 const block=new Float32Array(limit*27),xyz=positions?new Float32Array(limit*9):null
 G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferData(G.ARRAY_BUFFER,count*108,G.STATIC_DRAW)
 if(positions){
  G.bindBuffer(G.ARRAY_BUFFER,positions);G.bufferData(G.ARRAY_BUFFER,count*36,G.STATIC_DRAW)
 }
 for(let first=0;first<count;first+=limit){
  const end=min(first+limit,count)
  let n=0,p=0
  for(let j=first;j<end;j++){
   const i=order[j]
   for(let k=0;k<27;k++)block[n++]=src[i+k]
   if(xyz)for(let k=i;k<i+27;k+=9){xyz[p++]=src[k];xyz[p++]=src[k+1];xyz[p++]=src[k+2]}
  }
  G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferSubData(G.ARRAY_BUFFER,first*108,block,0,n)
  if(xyz){
   G.bindBuffer(G.ARRAY_BUFFER,positions);G.bufferSubData(G.ARRAY_BUFFER,first*36,xyz,0,p)
  }
 }
}
"""

def transform_cpu(s):
    s=replace_once(s,'function cityBuffer45(){','function cityBuffer45(stride14=27){')
    s=replace_once(s,'new Float32Array(27*(typeof haneulEstate86','new Float32Array(stride14*(typeof haneulEstate86')
    s=replace_once(s,'buf=cityBuffer45()','''// Static CPU faces use one normal and glow value for all three vertices.
let cpuBuilding14=false,cpuBase14=false
buf=cityBuffer45(gl?27:19)''')
    s=replace_once(s,'function city(){','''function city(){
 // A direct city() call outside boot still emits the ordinary 36-byte vertices.
 if(!gl&&!cpuBuilding14&&buf.length===19*4420000)buf=cityBuffer45()''')
    s=replace_once(s,'loadMartArt();resize();city();indexEstates();','''loadMartArt();resize();buildCity14();indexEstates();''')
    s=replace_once(s,'function boot(){','''function buildCity14(){
 cpuBuilding14=cpuBase14=!gl
 try{city()}finally{cpuBuilding14=false}
 if(cpuBase14&&ptr%19)throw Error('익산 소프트웨어 메시 길이 확인')
}
function boot(){''')
    s=replace_once(s,' reserveTriangles(27)\n if(gl&&r<0)',' reserveTriangles(cpuBuilding14?19:27)\n if(gl&&r<0)')
    s=replace_once(s,'function putVertex(x,y,z,nx,ny,nz,m,v){','''function putVertex(x,y,z,nx,ny,nz,m,v){
 if(cpuBuilding14&&ptr%19){
  buf[ptr++]=x;buf[ptr++]=y;buf[ptr++]=z;buf[ptr++]=m;buf[ptr++]=v
  return
 }''')
    s=replace_once(s,' reserveTriangles(54)\n putVertex(x,y,z,',' reserveTriangles(cpuBuilding14?38:54)\n putVertex(x,y,z,')
    s=replace_once(s,'function rasterBlocks(mesh,coarse=false){\n const chunk=27*64,','''function rasterBlocks(mesh,coarse=false,stride14=27){
 const chunk=stride14*64,''')
    s=replace_once(s,'for(let i=start;i<end;i+=9){\n   const x=mesh[i]', '''for(let i=start;i<end;i+=stride14===19&&i%19!==0?5:9){
   const x=mesh[i]''')
    s=replace_once(s,' const cityBlocks=rasterBlocks(baseMesh,true)',''' const baseStride14=cpuBase14?19:27
 const cityBlocks=rasterBlocks(baseMesh,true,baseStride14)''')
    s=replace_once(s,'    const ranges=blocks(planes)\n    for(let j=0;j<ranges.length;j+=2)for(let p=ranges[j];p<ranges[j+1];p+=27){','''    const ranges=blocks(planes),stride=mesh===baseMesh?baseStride14:27,third=stride===19?14:18
    for(let j=0;j<ranges.length;j+=2)for(let p=ranges[j];p<ranges[j+1];p+=stride){''')
    s=replace_once(s,'    X=mesh[p+18];Y=mesh[p+19];Z=mesh[p+20]','    X=mesh[p+third];Y=mesh[p+third+1];Z=mesh[p+third+2]')
    s=replace_once(s,'  function artColor(data,p,style,u1,u2,occl){','''  function artColor(data,p,style,u1,u2,occl){
   const compact=data===baseMesh&&baseStride14===19,ub=compact?12:15,uc=compact?17:24''')
    s=replace_once(s,'   const nearFaces=[]\n   // Reuse','''   const nearFaces=[]
   const stride=data===baseMesh?baseStride14:27,compact=stride===19
   const third=compact?14:18,shadeB=compact?13:16,shadeC=compact?18:25
   // Reuse''')
    s=replace_once(s,'for(let p=ranges[block];p<ranges[block+1];p+=27){','for(let p=ranges[block];p<ranges[block+1];p+=stride){')
    # Perspective clipping interleaves normals and UVs in its own temporary
    # triangles. Restore the conventional full vertices only on this rare path.
    s=replace_once(s,'''      let ds=[w0,w1,w2],poly=[]
      for(let i=0;i<3;i++){
       let j=(i+1)%3,m=p+i*9,n=p+j*9
       if(ds[i]>=.15)poly.push(data.subarray(m,m+9))
       if((ds[i]>=.15)!==(ds[j]>=.15)){
        let k=(.15-ds[i])/(ds[j]-ds[i]),pt=Array.from(data.subarray(m,m+9))
        for(let a=0;a<3;a++)pt[a]+=k*(data[n+a]-pt[a])''','''      let ds=[w0,w1,w2],poly=[]
      const vertex=i=>{
       const j=p+(i===2?third:9*i)
       if(!compact||!i)return data.subarray(j,j+9)
       return [data[j],data[j+1],data[j+2],data[p+3],data[p+4],data[p+5],data[j+3],data[j+4],data[p+8]]
      }
      for(let i=0;i<3;i++){
       let j=(i+1)%3,n=p+(j===2?third:9*j)
       if(ds[i]>=.15)poly.push(vertex(i))
       if((ds[i]>=.15)!==(ds[j]>=.15)){
        let k=(.15-ds[i])/(ds[j]-ds[i]),pt=Array.from(vertex(i))
        for(let a=0;a<3;a++)pt[a]+=k*(data[n+a]-pt[a])''')
    a=s.index('  function artColor(data,p,style,u1,u2,occl){')
    b=s.index('  function raster(data,clipped=false',a)
    c=s.index('  let next=[skyKey',b)
    def fields(text,d):
        return re.sub(r'data\[p\+(\d+)\]',lambda m:'data[p+'+d[m[1]]+']' if m[1] in d else m[0],text)
    return s[:a]+fields(s[a:b],{'15':'ub','16':'ub+1','24':'uc','25':'uc+1'})+fields(s[b:c],{'18':'third','19':'third+1','20':'third+2','16':'shadeB','25':'shadeC'})+s[c:]


def transform_relief(s):
    # Nested height/mesh queries keep the makeRelief context alive. The grade
    # helpers also share that context even after their last apply() call.
    s=replace_once(s,'const input13=Y.slice()','let input13=Y.slice()')
    s=replace_once(s,'const bias=new Float32Array(N),weight=new Float32Array(N)',
                   'let bias=new Float32Array(N),weight=new Float32Array(N)')
    return replace_once(s,' const cols=(n-1)/8,rows=(m-1)/8',""" // Grade fitting is complete. Only the corrected Y and split flags are live.
 input13=bias=weight=null
 const cols=(n-1)/8,rows=(m-1)/8""")


def transform(s):
    s=transform_relief(transform_cpu(transform_gpu(s)))
    # Do not release the scene on app switching or back/forward cache entry.
    return replace_once(s,"world.addEventListener('webglcontextlost',e=>{", """let disposed14=false
function releaseScene14(e){
 if(e.persisted||disposed14)return
 disposed14=true
 const context=gl
 renderer=buf=null
 if(districtGround)districtGround.width=districtGround.height=1
 if(context)context.getExtension?.('WEBGL_lose_context')?.loseContext()
}
window.addEventListener('pagehide',releaseScene14)
world.addEventListener('webglcontextlost',e=>{if(disposed14)return;""")
