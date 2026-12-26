// The shared Iksan atlas traces roofs and tree crowns up to 57 m away.
// For the coast, select only 128 m pages where water and nearby objects
// overlap. Open water still reflects the sky, without an atlas per sea tile.
// The region data do not supply current directions.
const channels=[],waterfront=null,waterLots=[]
function coastalAtlas(maxSize){
 const wetPages=new Set(),hits=new Map()
 function cover(x,z,u,v,wet){
  for(let i=floor(x/128);i<=floor(u/128);i++)for(let j=floor(z/128);j<=floor(v/128);j++){
   const k=i+64+128*(j+64)
   if(wet)wetPages.add(k)
   else if(wetPages.has(k))hits.set(k,(hits.get(k)||0)+1)
  }
 }
 const [dx,dz]=D.step
 for(let k=0;k<wetCells.length;k++)if(wetCells[k]){
  const x=D.start[0]+(k%D.n)*dx,z=D.start[1]+floor(k/D.n)*dz
  cover(x-dx,z-dz,x+dx,z+dz,true)
 }
 if(!wetPages.size)return {width:128,height:128,pixels:new Uint8Array(128*128*2)}
 for(const b of D.buildings){
  const {x,z,u,v}=extents(b[8])
  cover(x-58,z-58,u+58,v+58,false)
 }
 for(const [x,,z,r] of facadeTrees){
  const w=58+max(1.3,r*1.08)
  cover(x-w,z-w,x+w,z+w,false)
 }
 // Iksan packs 16 pages per row including one reserved address page.
 // Prioritise populated shores if a small GPU cannot store every page.
 const limit=16*floor(maxSize/128)-1
 for(const [k] of [...hits].sort((a,b)=>b[1]-a[1]).slice(0,limit)){
  waterLots.push([(k%128-64)*128+64,(floor(k/128)-64)*128+64])
 }
 try{return waterfrontAtlas()}finally{waterLots.length=0}
}
function bindWaterfront(g,u){
 const {width,height,pixels}=coastalAtlas(g.getParameter(g.MAX_TEXTURE_SIZE)),target=g.TEXTURE_2D
 function upload(unit,name,w,h,data,filter){
  g.activeTexture(g.TEXTURE0+unit);g.bindTexture(target,g.createTexture())
  g.texImage2D(target,0,g.RG8,w,h,0,g.RG,g.UNSIGNED_BYTE,data)
  g.texParameteri(target,g.TEXTURE_MIN_FILTER,filter);g.texParameteri(target,g.TEXTURE_MAG_FILTER,filter)
  g.texParameteri(target,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(target,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.uniform1i(u(name),unit)
 }
 upload(7,'shoreAtlas',width,height,pixels,g.NEAREST)
 // R marks level water. G distinguishes lakes from the sea and open lagoon.
 // Pad odd-width rows to the default 4-byte unpack alignment on WebGL2.
 const stride=(D.n+1)&~1,mask=new Uint8Array(stride*D.m*2)
 for(let j=0;j<D.m;j++)for(let i=0;i<D.n;i++){
  const k=j*D.n+i,p=2*(j*stride+i)
  if(wetCells[k]){mask[p]=255;if(D.dem[k]>0)mask[p+1]=255}
 }
 upload(8,'wetMask',stride,D.m,mask,g.LINEAR)
 const [dx,dz]=D.step
 g.uniform4f(u('wetGrid'),D.start[0]-dx/2,D.start[1]-dz/2,1/(dx*stride),1/(dz*D.m))
 g.activeTexture(g.TEXTURE1)
}
