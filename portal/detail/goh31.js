// Gohyeon-ro between the western cut and the previously detailed northern
// lanes. Offsets are to the west and east of the *original* centreline,
// in model metres. Keep both sidewalks and B25982 outside the carriageway.
function gohSouth31(a){
 const widths=[
  [2289.89,6.6,6.6],[2252.01,6.7,6.4],[2217.21,6.7,6.4],
  [2163.02,6.7,6.4],[2062.08,6.7,6.35],[2040,7.05,5.92],
  [2020,7.5,5.41],[1990,7.95,4.54],[1973,8.05,4.43],
  [1958.41,8.05,4.61],[1940,7.6,5.47],[1917.79,6.8,6.8]
 ]
 const p=[]
 let i=0
 for(const [z,w,e]of widths){
  while(i<10&&a[i+3]>z)i+=2
  const dx=(a[i+2]-a[i])/(a[i+3]-a[i+1])
  const x=a[i]+(z-a[i+1])*dx
  p.push(x+(e-w)*.5*hypot(1,dx),z,w+e)
 }
 return p
}
function gohPaint31(g,near,line,density){
 if(!gohAxis82||!near({x:-3966,z:1917,u:-3839,v:2294}))return
 const p=gohAxis82.south31
 // Interpolate on the same profile used for road fill. Leave gaps at
 // side streets and stop markings at the existing northern section.
 function pos(z,t){
  let i=0
  while(i<p.length-6&&p[i+4]>z)i+=3
  const k=(z-p[i+1])/(p[i+4]-p[i+1])
  const dx=(p[i+3]-p[i])/(p[i+4]-p[i+1])
  const x=mix(p[i],p[i+3],k),d=mix(p[i+2],p[i+5],k)*t
  return [x+d*hypot(1,dx),z]
 }
 g.save();g.lineCap='butt';g.lineJoin='round'
 for(const [lo,hi]of [[1917.79,1950],[1965,2053],[2070,2156],[2170,2210],[2226,2242],[2261,2277]]){
  for(const dir of [-1,1])for(const dash of [false,true]){
   const points=[],t=dir*(dash?.25:.013)
   for(let z=lo;z<hi;z+=1.5)points.push(...pos(z,t))
   points.push(...pos(hi,t))
   g.setLineDash(dash?[3.1,5]:[])
   line(points,clamp(.65/density,.14,.23),dash?'#f8f5eb':'#efbd4a')
  }
 }
 g.restore()
}
