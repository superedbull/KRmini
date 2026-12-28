"""Retain surveyed high ground between the lobes of Yucheon wetland."""
import json
from pathlib import Path

_ISLAND = r"""
   // 35604029 #3F0 + 35604030 #33A close around F0027217 #262E.
   // Keep the original NGII fit only on dry land. Fade to the established
   // bed outside the ridge and before the shaded shores of the actual pond.
   let ridge23=0
   if(!source&&heights13.count&&pond>0&&Y[p]>6.77&&x> -1010&&x< -916&&z>3827&&z<3922){
    const r=hypot(x+963.078,z-3874.493)
    if(r<46&&!submerged(x,z)){
     let gap2=400
     for(const {x:l,z:t,u,v,ring} of waterGeometry().ponds){
      if(x<l-20||x>u+20||z<t-20||z>v+20)continue
      for(let k=2;k<ring.length;k+=2){
       const a=ring[k-2],b=ring[k-1],dx=ring[k]-a,dz=ring[k+1]-b
       const s=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
       gap2=min(gap2,(x-a-dx*s)**2+(z-b-dz*s)**2)
      }
     }
     ridge23=smooth(clamp((46-r)/18,0,1))*smooth(clamp((sqrt(gap2)-7.3)/6,0,1))
    }
   }
"""

def transform(engine):
    old = '   if(bank||pond)Y[p]=mix(Y[p],bank>pond?6.88+.00041*(x+1399):6.77,smooth(max(pond,bank)))'
    if engine.count(old)!=1 or 'ridge23' in engine:
        raise ValueError('Check wetland bed and topographic input')
    return mesh23(path23(engine)).replace(old, _ISLAND + old.replace('smooth(max(pond,bank))','smooth(max(pond,bank))*(1-ridge23)'))

def path23(engine):
    # The clipped 1:5000 footpath edges are authoritative for paint.
    # The axis is used for vegetation clearance and pedestrian geometry.
    site = json.loads(Path(__file__).with_name("yucheon23.json").read_text())
    ring = site["A"] + site["B"][::-1]
    outline = [v for xy in ring for v in xy]
    line = site["ends"][:2] + site["axis"] + site["ends"][2:]
    def compact(a):
        return json.dumps(a, separators=(",", ":"))
    anchor = 'const marshWalks=new Set(fieldPaths)'
    old = "  line(a,3.32,'#c5b296');line(a,2,'#ead8bb')"
    if engine.count(anchor) != 1 or engine.count(old) != 1:
        raise ValueError('Check wetland trail index and paint')
    code = """
// Seam across NGII 35604029 and 35604030. Use one continuous trace for
// the walking route and its vegetation clearance. Both ends stay connected.
const crestWalk23=fieldPaths.find(p=>p.join(',')==='-976,3780,-978,3819,-953,3867,-918,3915,-933,3946')
const crestRing23=RING23
if(riverArea){
 if(!crestWalk23)throw Error('Check Yucheon hill R3373')
 crestWalk23.splice(0,crestWalk23.length,...PATH23)
}
""".replace('RING23', compact(outline)).replace('PATH23', compact(line))
    start = engine.index("  // The spiral lookout embankment")
    end = engine.index("  for(let q=0;q<4;q++){", start)
    engine = engine[:start] + engine[end:]
    return engine.replace(anchor, code + anchor).replace(old, """
  if(a===crestWalk23){
   // Fill the actual sides including the two switchbacks. Short continuations
   // connect to the previous park path outside the surveyed section.
   for(const v of [a.slice(0,4),a.slice(-6)]){
    line(v,2.48,'#b79e80');line(v,2,'#ead8bb')
   }
   line(crestRing23,0,'#ead8bb',true)
   line(crestRing23,.22,'#b79e80')
   continue
  }
""" + old)

# Same triangles for ground colour, terrain depth and the height query.
# Source keys on the perimeter are references to the original grid.
_MESH = """
function crestMesh23(X,Z,Y,n){
 const {nodes,indices,skip}=DATA23
 const dropped=new Set(skip.map(face=>face.join(',')))
 const pts=nodes.map(k=>{
  if(typeof k==='number')return reliefPoint22(k%n,floor(k/n),n,Z.length,X,Z,Y,null)
  const x=k[0]*.001-1000,z=k[1]*.001+3800,h=6.77+(k[2]*.001-6.77)*reliefFactor22
  return [x,h,z,null,.91,0,0,0]
 })
 const bins=new Map(),bin=x=>floor(x*.25)
 for(let j=0;j<indices.length;j+=3){
  const a=pts[indices[j]],b=pts[indices[j+1]],c=pts[indices[j+2]]
  const dx=b[0]-a[0],dz=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2]
  const det=dx*v-dz*u,dh=b[1]-a[1],t=c[1]-a[1]
  const nx=dz*t-dh*v,nz=dh*u-dx*t
  for(let i=j;i<j+3;i++)if(typeof nodes[indices[i]]!=='number'){
   const p=pts[indices[i]]
   p[5]+=nx;p[6]+=det;p[7]+=nz
  }
  for(let z=bin(min(a[2],b[2],c[2]));z<=bin(max(a[2],b[2],c[2]));z++)
   for(let x=bin(min(a[0],b[0],c[0]));x<=bin(max(a[0],b[0],c[0]));x++){
    const k=z*1024+x
    if(!bins.has(k))bins.set(k,[])
    bins.get(k).push([a,dx,dz,u,v,det,dh,t])
   }
 }
 for(let i=0;i<pts.length;i++)if(typeof nodes[i]!=='number'){
  const p=pts[i],s=1/hypot(p[5],p[6],p[7])
  p[5]*=s;p[6]*=s;p[7]*=s
 }
 return {
  dropped,pts,
  at(x,z){
   const run=bins.get(bin(z)*1024+bin(x))
   if(run)for(const [a,dx,dz,u,v,det,dh,t] of run){
    const r=x-a[0],s=z-a[2],k=(r*v-s*u)/det,l=(s*dx-r*dz)/det
    if(k>=-1e-8&&l>=-1e-8&&k+l<=1.00000001)return a[1]+k*dh+l*t
   }
   return null
  },
  draw(){
   for(let j=0;j<indices.length;j+=3)
    tri(pts[indices[j]],pts[indices[j+1]],pts[indices[j+2]],whiteMap,.91)
   return indices.length/3
  }
 }
}
"""

def mesh23(engine):
    data=Path(__file__).with_name("yucheon_mesh23.json").read_text().strip()
    def inject(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError("Check ridge hook "+a[:60])
        engine=engine.replace(a,b)
    key='function makeRelief(source){'
    inject(key,_MESH.replace('DATA23',data)+key+'\n let hill23=null')
    key='\n displace22(Y,X,Z)'
    inject(key,key+"""
 if(!source&&heights13.count&&n===1665&&m===1529&&riverArea){
  // Exaggerate only high land in the protected wetland. Keep the existing
  // banks at the same level outside the dry island.
  if(reliefFactor22!==1)for(let j=1204;j<=1221;j++)for(let i=969;i<=983;i++){
   const k=j*n+i
   if(Y[k]>6.79)Y[k]=6.77+(Y[k]-6.77)*reliefFactor22
  }
  hill23=crestMesh23(X,Z,Y,n)
 }""")
    key=' function range(x1,z1,x2,z2){\n  const l=min(cols-1,floor(ax.at(x1)/8))'
    inject(key,""" if(hill23)for(const [x,y,z] of hill23.pts){
  const tile=floor(ax.at(x)/8)+cols*floor(az.at(z)/8)
  mins[tile]=min(mins[tile],y);maxs[tile]=max(maxs[tile],y)
 }
"""+key)
    key=' function height(x,z){\n  const i=ax.at(x),j=az.at(z),l='
    inject(key,key.replace('  const i=',"""  if(hill23&&x> -1003&&x< -923&&z>3801&&z<3922){
   const h=hill23.at(x,z)
   if(h!==null)return h
  }
  const i="""))
    key='   const A=pt(a),B=pt(b),C=pt(c)'
    inject(key,"""   if(hill23&&a>=1200*n&&a<1225*n&&hill23.dropped.has(a+','+b+','+c))return
"""+key)
    key='   emit(a,b,a+8,6,cut);emit(a,b,a+n*8,6,cut)\n  }'
    inject(key,key+'\n  if(hill23)triangles+=hill23.draw()')
    return engine
