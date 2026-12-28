// Elevation in D.dem is decimetres. Work on its filtered copy. Keep
// the source untouched for wet masks and for future terrain updates.
const requested22=new URLSearchParams(location.search).get('relief')
const reliefFactor22=requested22==='1'?1:requested22==='1.5'?1.5:2
const groundsS25=MODELS_S25
const groundInfoS25=[],plateauS25=new Uint8Array(grid.length)
function padS25(){
 // The existing football pitch has model dimensions and bearing. Campus
 // envelopes enclose the school buildings and an estimated open play area.
 const [x,z,a]=D.pitch,c=cos(a),s=sin(a)
 const pitch=[[-36,-54],[36,-54],[36,54],[-36,54]].flatMap(([u,v])=>[x+u*c-v*s,z+u*s+v*c])
 const sites=[...groundsS25,['','축구장',[x,z,72,108,a],pitch]]
 const cells=new Map(),owner=new Map(),parent=sites.map((_,i)=>i)
 function root(i){while(parent[i]!==i)i=parent[i];return i}
 for(const [id,[lot,name,field,poly]] of sites.entries()){
  const xs=poly.filter((_,i)=>!(i&1)),zs=poly.filter((_,i)=>i&1)
  const west=floor((min(...xs)-D.start[0]-94)/16),east=ceil((max(...xs)-D.start[0]+94)/16)
  const north=floor((min(...zs)-D.start[1]-94)/16),south=ceil((max(...zs)-D.start[1]+94)/16)
  const samples=[]
  for(let j=north;j<=south;j++)for(let i=west;i<=east;i++){
   const k=j*D.n+i
   if(wetCells[k])continue
   const X=D.start[0]+i*16,Z=D.start[1]+j*16
   let dist=Infinity,inside=true
   for(let u=0,v=poly.length-2;u<poly.length;v=u,u+=2){
    const dx=poly[u]-poly[v],dz=poly[u+1]-poly[v+1],a=X-poly[v],b=Z-poly[v+1]
    const t=clamp((a*dx+b*dz)/(dx*dx+dz*dz),0,1)
    dist=min(dist,(a-dx*t)**2+(b-dz*t)**2)
    if(dx*b<dz*a)inside=false
   }
   const gap=inside?0:sqrt(dist)
   if(inside)samples.push(grid[k])
   if(gap>90)continue
   if(gap<=23){
    plateauS25[k]=1
    if(owner.has(k))parent[root(id)]=root(owner.get(k))
    owner.set(k,id)
   }
   if(!cells.has(k)||cells.get(k)[0]>gap)cells.set(k,[gap,id])
  }
  groundInfoS25.push({lot,name,field,poly,samples})
 }
 const levels=sites.map(()=>[])
 groundInfoS25.forEach(({samples},i)=>levels[root(i)].push(...samples))
 for(const list of levels)list.sort((a,b)=>a-b)
 groundInfoS25.forEach((site,i)=>{
  const list=levels[root(i)]
  site.y=list[floor(list.length/2)]*.1
 })
 for(const [k,[gap,id]] of cells){
  grid[k]=mix(groundInfoS25[id].y*10,grid[k],smooth(clamp((gap-23)/67,0,1)))
 }
}
padS25()
function applyScaleS25(){
 if(reliefFactor22===1)return
 // Preserve the water surfaces, the two absolute-height bridge approaches
 // and the Oeongchi resort deck. Ease into the surrounding terrain.
 const shore=new Float32Array(grid.length)
 for(let k=0;k<grid.length;k++)if(wetCells[k]&&grid[k]>0){
  const i=k%D.n,j=floor(k/D.n),r=grid[k]>100?12:5
  for(let v=max(0,j-r);v<=min(D.m-1,j+r);v++)for(let u=max(0,i-r);u<=min(D.n-1,i+r);u++){
   const q=v*D.n+u
   shore[q]=max(shore[q],grid[k]*(1-smooth(clamp(hypot(i-u,j-v)/r,0,1))))
  }
 }
 const blend=(d,m)=>smooth(clamp(d/m,0,1))
 for(let j=0;j<D.m;j++)for(let i=0;i<D.n;i++){
  const k=j*D.n+i
  if(wetCells[k])continue
  const x=D.start[0]+i*16,z=D.start[1]+j*16
  const bridge=blend(max(abs(x-778)-184,abs(z+883)-596),135)
  const expo=blend(max(abs(x+297)-29,abs(z-193)-69),80)
  const resort=blend(max(abs(x-2385)-160,abs(z-1590)-101),210)
  grid[k]+=(reliefFactor22-1)*(plateauS25[k]?grid[k]:max(0,grid[k]-shore[k])*min(bridge,expo,resort))
 }
 // Keep distant ridge outlines aligned with the local DEM at the board edge.
 RIDGE.h=RIDGE.h.map(h=>h*reliefFactor22)
}
const originalGridS25=grid.slice()
applyScaleS25()
