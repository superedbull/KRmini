"""Continuous level pitches on the original adaptive NGII ground surface."""
from pathlib import Path

_SOURCE = """
// Schools and playing fields, local replacement facets with locked boundary.
// Original vertices reference their grid index so their level remains exact at
// all relief scales. New interior points use surveyed terrain-derived heights.
function makeFields24(X,Z,Y,n,cols,mins,maxs,ax,az){
 const groups=GROUPS24
 const pts=[],cuts=new Set(),cells=new Map(),active=new Uint8Array(mins.length)
 const bin=x=>floor(x/8)
 for(const [nodes,idx,removed] of groups){
  const verts=nodes.map(node=>{
   if(typeof node==='number')return reliefPoint22(node%n,floor(node/n),n,Z.length,X,Z,Y,null)
   const [x,z,h]=node
   return [x,6.77+(h-6.77)*reliefFactor22,z,null,.91,0,0,0]
  })
  for(const [a,b,c] of removed)cuts.add(a+','+b+','+c)
  for(let k=0;k<idx.length;k+=3){
   const a=verts[idx[k]],b=verts[idx[k+1]],c=verts[idx[k+2]]
   const dx=b[0]-a[0],dz=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2]
   const det=dx*v-dz*u,dh=b[1]-a[1],t=c[1]-a[1]
   const nx=dz*t-dh*v,nz=dh*u-dx*t
   for(let i=k;i<k+3;i++)if(typeof nodes[idx[i]]!=='number'){
    const p=verts[idx[i]]
    p[5]+=nx;p[6]+=det;p[7]+=nz
   }
   const x0=min(a[0],b[0],c[0]),x1=max(a[0],b[0],c[0])
   const z0=min(a[2],b[2],c[2]),z1=max(a[2],b[2],c[2])
   const tileX=floor(ax.at(x1)/8),tileZ=floor(az.at(z1)/8)
   for(let j=floor(az.at(z0)/8);j<=tileZ;j++)for(let i=floor(ax.at(x0)/8);i<=tileX;i++){
    const key=min(cols-1,i)+cols*j
    active[key]=1
    mins[key]=min(mins[key],a[1],b[1],c[1])
    maxs[key]=max(maxs[key],a[1],b[1],c[1])
   }
   const row=[a,dx,dz,u,v,det,dh,t]
   for(let j=bin(z0);j<=bin(z1);j++)for(let i=bin(x0);i<=bin(x1);i++){
    const key=j*2048+i
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(row)
   }
   if(abs(dh)+abs(t)<.00001){
    for(const p of [a,b,c])pts.push([p[0],p[1],p[2],null,.91,0,1,0])
   }else pts.push(a,b,c)
  }
  for(let i=0;i<nodes.length;i++)if(typeof nodes[i]!=='number'){
   const p=verts[i],r=1/hypot(p[5],p[6],p[7])
   p[5]*=r;p[6]*=r;p[7]*=r
  }
 }
 return {active,cuts,
  at(x,z,flat=false){
   const list=cells.get(bin(z)*2048+bin(x))
   if(list)for(let j=0;j<list.length;j++){
    const [a,dx,dz,u,v,det,dh,t]=list[j]
    const r=x-a[0],s=z-a[2],k=(r*v-s*u)/det,l=(s*dx-r*dz)/det
    if(k>=-1e-8&&l>=-1e-8&&k+l<=1.00000001)return flat?abs(dh)+abs(t)<.00001:a[1]+k*dh+l*t
   }
   return null
  },
  draw(){
   for(let i=0;i<pts.length;i+=3)tri(pts[i],pts[i+1],pts[i+2],whiteMap,.91)
   return pts.length/3
  }
 }
}
"""

def transform(engine):
    def patch(anchor, value):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check school field hook " + anchor[:80])
        engine = engine.replace(anchor, value)
    data=Path(__file__).with_suffix('.json').read_text().strip()
    key='function makeRelief(source){'
    patch(key, _SOURCE.replace('GROUPS24',data) + key + '\n let fields24=null')
    key=' if(hill23)for(const [x,y,z] of hill23.pts){'
    patch(key,' if(!source&&heights13.count&&n===1665&&m===1529)fields24=makeFields24(X,Z,Y,n,cols,mins,maxs,ax,az)\n'+key)
    key='  let a=t*n+l,b=a+8*n+8,c,u=(i-l)/8,v=(j-t)/8'
    patch(key,"""  if(fields24&&fields24.active[(l+cols*t)/8]){
   const level=fields24.at(x,z)
   if(level!==null)return level
  }
"""+key)
    key='  const pt=k=>reliefPoint22(k%n,floor(k/n),n,m,X,Z,Y,whiteMap)'
    patch(key,'  let checkField24=false\n'+key)
    key='   const A=pt(a),B=pt(b),C=pt(c)'
    patch(key,"   if(checkField24&&fields24.cuts.has(a+','+b+','+c))return\n"+key)
    key='   emit(a,b,a+8,6,cut);emit(a,b,a+n*8,6,cut)'
    patch(key,'   checkField24=fields24&&fields24.active[(i+cols*j)/8]\n'+key)
    key='  if(hill23)triangles+=hill23.draw()'
    patch(key,key+'\n  if(fields24)triangles+=fields24.draw()')
    key=' function sun22(x,z,u,v,w,t){'
    patch(key,key+'\n  if(fields24&&fields24.at(x,z,true))return .654+.421*max(0,v)')
    key='  rect(0,0,w+2.2,h+2.2,track?'
    patch(key, """  // Keep the Palbong decorative rim inside the terrain seam.
  const apron24=x===2420.2&&z===-542.63 ? 1.30 : 2.2
  rect(0,0,w+apron24,h+apron24,track?""")
    return engine
