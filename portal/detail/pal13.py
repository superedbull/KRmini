"""Extend the existing Iksan terrain along its Palbong edge.

The input is heights13.wing, a 104 by 142 row-major Float32Array in metres.
Column zero is replaced by the rendered east edge. The main axes, coordinates,
building registry, texture projection and height source remain unchanged.
"""


def transform(engine):
    def once(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Recheck Palbong terrain hook ' + old[:80])
        engine = engine.replace(old, new, 1)

    # The roofs are cached on startup. Set up the side grid before that cache.
    i = engine.index('// Continue the existing relief boundary across the new wing.')
    j = engine.index('function palSurface84()', i)
    setup = engine[engine.index('if(palEstates84.length){', i):j]
    engine = engine[:i] + engine[j:]
    anchor = 'function altitude(x,z,arr){return arr?sourceAltitude(x,z,arr):relief.height(x,z)}'
    once(anchor, anchor + '\n' + setup + WING)
    once('function palSurface84(){\n const {top,bottom,east}=palWing84',
         'function palSurface84(){\n const {top,bottom,east,mesh13}=palWing84')
    anchor = " const tone=swatch('d2d2bc c4d4ad d9c7a7 e6ecef')"
    once(anchor, anchor + '\n if(mesh13)return mesh13.draw(tone)')
    once('// Cut planar road triangles at all relief-row breaks. Interpolation along each\n'
         '// slice then matches the eastern boundary at every point, including at bends.',
         '// Cut the pavement at all row breaks, and at each column and diagonal on the side grid.')
    once('     const r=clip(clip(ring,Z[k],true),Z[k+1],false).map(([x,z])=>[x,altitude(x,z)+.047,z])',
         '''     const row=clip(clip(ring,Z[k],true),Z[k+1],false)
     if(palWing84.mesh13){
      if(row.length>2)palWing84.mesh13.pave(row,k-top,color)
      continue
     }
     const r=row.map(([x,z])=>[x,altitude(x,z)+.047,z])''')
    once('palWing84&&max(x,u)>D.w?[D.w,palWing84.east]:xs',
         'palWing84&&max(x,u)>D.w?(palWing84.mesh13?.X??[D.w,palWing84.east]):xs')
    for anchor, condition in [
        ('  const bottom=face.map(([u,_,v])=>[u,start?base-.015:min(y-.3,altitude(u,v)-.82),v])', '!start&&'),
        ('  let bottom=face.map(([u,_,v])=>[u,min(y-.3,altitude(u,v)-1.35),v])', '')
    ]:
        once(anchor, anchor + '\n  if(' + condition + 'x>D.w&&palWing84?.mesh13)palWing84.mesh13.foot(bottom)')
    return engine


WING = r"""
// Keep the axis and adaptive triangulation of the original map. The extension
// uses the same Z rows and a second, regular X axis. No new elevation data
// means the original east-edge extrusion and its matching road pass.
if(typeof heights13!=='undefined'&&heights13?.wing!=null){
 if(!palWing84)throw Error('팔봉 표고 범위 확인')
 palWing84.mesh13=palRelief13(heights13.wing)
}
function palRelief13(source){
 const {top,bottom,north,south,east}=palWing84
 const n=142,m=104,west=D.w
 if(east!==3160||west!==2458.14||top!==314||bottom!==417||
    relief.X.at(-1)!==west||!(source instanceof Float32Array)||source.length!==n*m)
  throw Error('팔봉 지형 격자 재확인')
 const X=Float64Array.from({length:n},(_,i)=>west+(east-west)*i/(n-1))
 const Z=relief.Z.subarray(top,bottom+1),Y=source.slice()
 const oldHeight=relief.height,oldRange=relief.range
 const sx=(n-1)/(east-west),sz=(m-1)/(south-north)
 let low=Infinity,high=-Infinity
 for(let j=0;j<m;j++){
  if(abs((Z[j]-north)*sz-j)>1e-7)throw Error('팔봉 지형 행 간격 확인')
  Y[j*n]=oldHeight(west,Z[j])
  for(let i=0;i<n;i++){
   const h=Y[j*n+i]
   if(!Number.isFinite(h))throw Error('팔봉 표고 누락')
   low=min(low,h);high=max(high,h)
  }
 }
 // A quad consists of NW-SW-SE and SE-NE-NW. Use precisely that split for
 // every terrain query, not a bilinear blend under roads or buildings.
 const col=x=>min(n-2,max(0,floor((x-west)*sx)))
 const row=z=>min(m-2,max(0,floor((z-north)*sz)))
 function height(x,z){
  if(x<=west||x>east||z<north||z>south)return oldHeight(x,z)
  const i=col(x),j=row(z),k=j*n+i,u=(x-X[i])*sx,v=(z-Z[j])*sz
  return Y[k]*(1-max(u,v))+Y[k+n+1]*min(u,v)+(u>v?Y[k+1]*(u-v):Y[k+n]*(v-u))
 }
 relief.height=height
 relief.low=min(relief.low,low);relief.high=max(relief.high,high)
 relief.range=(x0,z0,x1,z1)=>{
  const result=oldRange(x0,z0,x1,z1)
  if(x1<=west||x0>east||z1<north||z0>south)return result
  const l=col(x0),r=col(x1)+1,t=row(z0),b=row(z1)+1
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
   const h=Y[j*n+i]
   result[0]=min(result[0],h);result[1]=max(result[1],h)
  }
  return result
 }
 function draw(tone){
  const pt=(i,j)=>[X[i],Y[j*n+i],Z[j]]
  for(let j=0;j<m-1;j++){
   let a=pt(0,j),b=pt(0,j+1)
   for(let i=1;i<n;i++){
    const c=pt(i,j+1),d=pt(i,j)
    quad(a,b,c,d,tone,.91)
    a=d;b=c
   }
  }
 }
 function clip(ring,side){
  if(!ring.length)return ring
  const out=[]
  let a=ring.at(-1),u=side(a)
  for(const b of ring){
   const v=side(b)
   if((u<0)!==(v<0)){
    const f=u/(u-v)
    out.push([mix(a[0],b[0],f),mix(a[1],b[1],f)])
   }
   if(v>=0)out.push(b)
   a=b;u=v
  }
  return out
 }
 function pave(poly,j,color){
  let left=east,right=west
  for(const [x] of poly){left=min(left,x);right=max(right,x)}
  const end=col(right)
  function fill(ring){
   if(ring.length<3)return
   const pts=ring.map(([x,z])=>[x,height(x,z)+.047,z])
   for(let p=2;p<pts.length;p++){
    const a=pts[0],b=pts[p-1],c=pts[p]
    if(abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))>1e-7)
     tri(a,b,c,color,.988)
   }
  }
  for(let i=col(left);i<=end;i++){
   const cell=clip(clip(poly,p=>p[0]-X[i]),p=>X[i+1]-p[0])
   if(cell.length<3)continue
   const side=p=>(p[1]-Z[j])*sz-(p[0]-X[i])*sx
   fill(clip(cell,side));fill(clip(cell,p=>-side(p)))
  }
 }
 // Long walls must also reach the ground in the middle. Check every point
 // at which an edge crosses a grid line or the diagonal of a triangle.
 function foot(base){
  for(let k=0;k<base.length;k++){
   const a=base[k],b=base[(k+1)%base.length],dx=b[0]-a[0],dz=b[2]-a[2]
   const u=(a[0]-west)*sx,v=(a[2]-north)*sz
   let h=Infinity
   function scan(start,len){
    const lo=min(start,start+len),hi=max(start,start+len)
    for(let s=floor(lo)+1;s<hi;s++){
     const t=(s-start)/len
     h=min(h,height(a[0]+dx*t,a[2]+dz*t))
    }
   }
   scan(u,dx*sx);scan(v,dz*sz);scan(v-u,dz*sz-dx*sx)
   a[1]=min(a[1],h-.10);b[1]=min(b[1],h-.10)
  }
 }
 return {X,Z,Y,n,m,low,high,draw,pave,foot}
}
"""
