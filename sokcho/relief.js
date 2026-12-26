// Terrain. The shared grid is averaged over 5×5 cells, which lifts beaches and lowers hills.
// This grid is already cleaned, so use a light 3×3 filter and keep water flat.
const wetCells=new Uint8Array(D.dem.length)
{
 // Water cells keep their exact level. D.wet holds run lengths of dry and wet cells, starting with dry.
 let at=0
 for(let k=0;k<D.wet.length;k++){
  const n=D.wet[k]
  if(!Number.isInteger(n)||n<0)throw Error('Invalid wet cell run')
  if(k&1)wetCells.fill(1,at,at+n)
  at+=n
 }
 if(at!==D.n*D.m||grid.length!==at)throw Error('Wet cells and terrain grid disagree')
 for(let j=0;j<D.m;j++)for(let i=0;i<D.n;i++){
  const k=j*D.n+i,own=D.dem[k]
  let total=0,n=0
  if(!wetCells[k])for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   if(i+x<0||j+y<0||i+x>=D.n||j+y>=D.m||wetCells[k+y*D.n+x])continue
   const w=(2-abs(x))*(2-abs(y))
   total+=w*D.dem[k+y*D.n+x];n+=w
  }
  grid[k]=n?total/n:own
 }
}
// No footprint was available for the Oeongchi resort when the DEM was
// cleaned. Clip residual roof heights below the two modelled decks, using
// the approach as a datum. The original DEM and water samples stay intact.
const resortDeck=REGION.id==='sokcho'?sourceAltitude(2287,1568)+.65:0
if(resortDeck){
 for(let j=0;j<D.m;j++)for(let i=0;i<D.n;i++){
  const x=D.start[0]+i*D.step[0],z=D.start[1]+j*D.step[1],k=j*D.n+i
  if(x<2270||x>2510||z<1515||z>1657||wetCells[k])continue
  const pool=x<2372&&z<1563
  grid[k]=min(grid[k],10*(resortDeck-(pool?4:.75)))
 }
}
// terrain.py pads the source grid by one sample. Only the eastern and
// southern cells may be narrower than a full step after clipping.
const relief=(()=>{
 function axis(half,step){
  const count=ceil(2*half/step)
  return Float64Array.from({length:count+1},(_,i)=>i===count?half:i*step-half)
 }
 const X=axis(D.w,D.step[0]),Z=axis(D.h,D.step[1]),n=X.length,m=Z.length
 const Y=new Float64Array(n*m)
 // Cache conservative extrema for 8×8 cells, including the shared edges.
 // The rotating road texture can then cover the terrain without a full scan.
 const cols=ceil((n-1)/8),rows=ceil((m-1)/8)
 const lows=new Float64Array(cols*rows).fill(Infinity),highs=new Float64Array(cols*rows).fill(-Infinity)
 let low=Infinity,high=-Infinity
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const y=Y[j*n+i]=sourceAltitude(X[i],Z[j])
  low=min(low,y);high=max(high,y)
  for(let v=max(0,(j-1)>>3);v<=min(j>>3,rows-1);v++)
   for(let u=max(0,(i-1)>>3);u<=min(i>>3,cols-1);u++){
    const k=u+v*cols
    lows[k]=min(lows[k],y);highs[k]=max(highs[k],y)
   }
 }
 const ix=x=>clamp(floor((x+D.w)/D.step[0]),0,n-2)
 const iz=z=>clamp(floor((z+D.h)/D.step[1]),0,m-2)
 function range(x,z,u,v){
  const l=ix(x)>>3,r=ix(u)>>3,t=iz(z)>>3,b=iz(v)>>3
  let lo=Infinity,hi=-Infinity
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
   const k=i+j*cols
   lo=min(lo,lows[k]);hi=max(hi,highs[k])
  }
  return [lo,hi]
 }
 // Sample the two triangles emitted by groundMesh, including clipped cells.
 // This keeps the wheels and feet on the surface on hillside streets.
 function height(x,z){
  const i=ix(x),j=iz(z),k=j*n+i
  const u=clamp((x-X[i])/(X[i+1]-X[i]),0,1),v=clamp((z-Z[j])/(Z[j+1]-Z[j]),0,1)
  return u>v?Y[k]*(1-u)+Y[k+1]*(u-v)+Y[k+n+1]*v:
             Y[k]*(1-v)+Y[k+n]*(v-u)+Y[k+n+1]*u
 }
 return {X,Z,Y,n,m,low,high,range,height}
})()
const altitude=relief.height
const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])
// Triangles for the ground. Level water is merged into long strips.
function groundMesh(){
 const {X:xs,Z:zs,Y,n}=relief
 glow=-1000
 let prev=null
 for(let j=0;j<zs.length;j++){
  let row=Array.from(xs,(x,i)=>[x,Y[j*n+i],zs[j]])
  if(prev)for(let i=1;i<row.length;){
   let k=i,y=prev[i-1][1]
   if(row[i-1][1]===y)while(k<row.length&&k-i<12&&prev[k][1]===y&&row[k][1]===y)k++
   if(k===i)k++
   quad(prev[i-1],prev[k-1],row[k-1],row[i-1],whiteMap,.91)
   i=k
  }
  prev=row
 }
 glow=0
 let boundary=[...[...xs].slice(0,-1).map(x=>[x,-D.h]),...[...zs].slice(0,-1).map(z=>[D.w,z]),
  ...[...xs].reverse().slice(0,-1).map(x=>[x,D.h]),...[...zs].reverse().slice(0,-1).map(z=>[-D.w,z])]
 let edge=boundary.map(([x,z])=>[x,altitude(x,z),z])
 join(edge.map(([x,y,z])=>[x,-22,z]),edge,stone)
 join(edge.map(([x,y,z])=>[x,-31,z]),edge.map(([x,y,z])=>[x,-22,z]),slate)
}

// Mountains outside the map. Draw their ridges on the sky in walking and drone views.
const farPeaks=REGION.peaks||[]
const ridgeBands=[[3300,5200],[5200,7600],[7600,10500],[10500,19000]]
function ridgeHeight(x,z){
 const u=(x-RIDGE.x)/RIDGE.dx,v=(z-RIDGE.z)/RIDGE.dz
 if(u<0||v<0||u>=RIDGE.n-1||v>=RIDGE.m-1)return 0
 const i=floor(u),j=floor(v),k=j*RIDGE.n+i,h=RIDGE.h
 return mix(mix(h[k],h[k+1],u-i),mix(h[k+RIDGE.n],h[k+RIDGE.n+1],u-i),v-j)
}
const dropAt=d=>d*d/14.6e6 // Earth curvature with standard refraction.
function drawRidges(L){
 const half=Math.atan(width/2/focal)/max(.35,cos(eye.e))+.12,n=ceil(width/5)
 for(let b=ridgeBands.length-1;b>=0;b--){
  const [near,far]=ridgeBands[b],top=[]
  for(let i=0;i<=n;i++){
   const a=eye.a+(i/n*2-1)*half,s=sin(a),c=-cos(a)
   let best=-1,at=null
   for(let d=near;d<far;d+=120){
    const x=eye.x+s*d,z=eye.z+c*d
    if(inside(x,z))continue
    const h=ridgeHeight(x,z)
    if(h<25)continue
    const y=h-dropAt(d),t=(y-eye.y)/d
    if(!at||t>best){best=t;at=[x,y,z]}
   }
   top.push(at&&project(...at))
  }
  const haze=[.34,.52,.67,.79][b],base=season===3?[176,190,202]:season===2?[122,103,82]:[74,106,92]
  bg.fillStyle='rgb('+blend(base.map(v=>v*(.22+.78*L.day)),L.sky2,haze).map(round).join(',')+')'
  let open=false,last=0
  const close=()=>{if(open){bg.lineTo(last,heightPx+400);bg.closePath();bg.fill();open=false}}
  for(const p of top){
   if(!p||p[0]<-1e6){close();continue}
   if(!open){bg.beginPath();bg.moveTo(p[0],heightPx+400);open=true}
   bg.lineTo(p[0],p[1]);last=p[0]
  }
  close()
 }
}
function drawPeakNames(c){
 if(!eye)return
 c.font='700 13px "Malgun Gothic",sans-serif'
 for(const [name,lon,lat] of farPeaks){
  const [x,z]=loc(lon,lat),d=hypot(x-eye.x,z-eye.z),y=ridgeHeight(x,z)-dropAt(d)
  if(inside(x,z)||!ridgeHeight(x,z))continue
  // Hide a name when nearer ground is higher.
  let hidden=false
  for(let t=150;t<d-900;t+=150){
   const u=mix(eye.x,x,t/d),v=mix(eye.z,z,t/d),h=inside(u,v)?altitude(u,v):ridgeHeight(u,v)
   if((h-dropAt(t)-eye.y)/t>(y-eye.y)/d){hidden=true;break}
  }
  if(hidden)continue
  const [u,v]=project(x,y,z)
  if(u<40||u>width-40||v<70||v>heightPx-110||reservedUI().some(b=>u+35>b.left&&u-35<b.right&&v>b.top&&v-30<b.bottom))continue
  c.strokeStyle='#ffffffd8';c.lineWidth=4;c.strokeText(name,u,v-13);c.fillStyle='#38535e';c.fillText(name,u,v-13)
 }
}
