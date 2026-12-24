// Terrain. The shared grid is averaged over 5×5 cells, which lifts beaches and lowers hills.
// This grid is already cleaned, so use a light 3×3 filter and keep water flat.
{
 // Water cells keep their exact level. D.wet holds run lengths of dry and wet cells, starting with dry.
 const wet=new Uint8Array(D.dem.length)
 for(let k=0,at=0;k<D.wet.length;at+=D.wet[k++])if(k&1)wet.fill(1,at,at+D.wet[k])
 for(let j=0;j<D.m;j++)for(let i=0;i<D.n;i++){
  const k=j*D.n+i,own=D.dem[k]
  let total=0,n=0
  if(!wet[k])for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
   if(i+x<0||j+y<0||i+x>=D.n||j+y>=D.m||wet[k+y*D.n+x])continue
   const w=(2-abs(x))*(2-abs(y))
   total+=w*D.dem[k+y*D.n+x];n+=w
  }
  grid[k]=n?total/n:own
 }
 for(let i=0;i<roofs.length;i++)roofs[i]=altitude(D.buildings[i][2],D.buildings[i][3])+D.buildings[i][4]
}
// Triangles for the ground. Level water is merged into long strips.
function groundMesh(){
 let xs=[-D.w],zs=[-D.h]
 for(let i=0;i<D.n;i++){let x=D.start[0]+D.step[0]*i;if(abs(x)<D.w)xs.push(x)}
 for(let i=0;i<D.m;i++){let z=D.start[1]+D.step[1]*i;if(abs(z)<D.h)zs.push(z)}
 xs.push(D.w);zs.push(D.h)
 glow=-1000
 let prev=null
 for(let z of zs){
  let row=xs.map(x=>[x,altitude(x,z),z])
  if(prev)for(let i=1;i<row.length;){
   let k=i
   if(prev[i-1][1]===0&&row[i-1][1]===0)while(k<row.length&&k-i<12&&prev[k][1]===0&&row[k][1]===0)k++
   if(k===i)k++
   quad(prev[i-1],prev[k-1],row[k-1],row[i-1],whiteMap,.91)
   i=k
  }
  prev=row
 }
 glow=0
 let boundary=[...xs.map(x=>[x,-D.h]),...zs.map(z=>[D.w,z]),...[...xs].reverse().map(x=>[x,D.h]),...[...zs].reverse().map(z=>[-D.w,z])]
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
