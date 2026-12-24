const {min,max,round,floor,ceil,abs,cos,sin,hypot,PI,sqrt,exp}=Math, TAU=2*PI
const clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t)
const $=id=>document.getElementById(id), groundImg=$('texture')
const grid=new Float32Array(D.dem.length)
for(let i=0;i<grid.length;i++){
 let total=0,n=0
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
  let j=i+y*D.n+x
  if(D.dem[j]!=null&&abs(i%D.n-j%D.n)<3){
   let k=(3-abs(y))*(3-abs(x));n+=k;total+=k*D.dem[j]
  }
 }
 grid[i]=total/n
}
function sourceAltitude(x,z,arr=grid){
 let u=clamp((x-D.start[0])/D.step[0],0,D.n-1.001),v=clamp((z-D.start[1])/D.step[1],0,D.m-1.001)
 let i=floor(u)+D.n*floor(v);u-=floor(u);v-=floor(v)
 return mix(mix(arr[i],arr[i+1],u),mix(arr[i+D.n],arr[i+D.n+1],u),v)*.1
}
function loc(lon,lat){return [(lon-D.lon)*D.dx,(D.lat-lat)*D.dy]}
function wgs(x,z){return [(D.lat-z/D.dy).toFixed(7),(D.lon+x/D.dx).toFixed(7)]}
function pointOnGround(px,py){
 let [x,z]=groundPt(px,py)
 for(let j=0;j<5;j++)[x,z]=groundPt(px,py+altitude(x,z)*cp*scale)
 return [x,z]
}
const inside=inIksan
// Building elevations are assigned once the surface has been triangulated.
