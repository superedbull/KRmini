// V-World base map as the ground. Tiles are requested while the map is used and are never stored in Git.
// Without a key or a connection the locally prepared ground.webp and road paint are used.
const tiles=new Map(),TILE_LIMIT=700
let tileWaiting=0,tileTimer=0,tileFailed=0,tilesShown=false,overviewTiles=false
const tileX=(lon,z)=>(lon+180)/360*2**z,tileY=(lat,z)=>(1-Math.asinh(Math.tan(lat*PI/180))/PI)/2*2**z
const tileLon=(x,z)=>x/2**z*360-180,tileLat=(y,z)=>Math.atan(Math.sinh(PI*(1-2*y/2**z)))*180/PI
function tileAt(z,x,y,wanted=true){
 const key=z+'/'+y+'/'+x
 let t=tiles.get(key)
 if(t){t.used=performance.now();return t}
 if(!wanted)return
 t={img:new Image(),ready:false,used:performance.now()}
 tiles.set(key,t);tileWaiting++
 t.img.crossOrigin='anonymous'
 t.img.onload=()=>{t.ready=true;tilesShown=true;settleTile()}
 // Forget a failure after a pause so that the next repaint can ask again.
 t.img.onerror=()=>{tileFailed++;setTimeout(()=>tiles.delete(key),20000);settleTile()}
 t.img.src='https://api.vworld.kr/req/wmts/1.0.0/'+VWORLD_KEY+'/Base/'+key+'.png'
 return t
}
function settleTile(){
 tileWaiting--
 if(tileTimer)return
 tileTimer=setTimeout(refreshGround,tileWaiting?260:40)
}
function refreshGround(){
 tileTimer=0
 for(const p of patchMap.layers)p.x=undefined // Forces a repaint in pavement(), even when the camera has not moved.
 if(overviewTiles&&districtGround){
  paintOverview()
  if(gl){
   gl.activeTexture(gl.TEXTURE2)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,districtGround);gl.generateMipmap(gl.TEXTURE_2D)
   gl.activeTexture(gl.TEXTURE1)
  }
  if(!tileWaiting)overviewTiles=false
 }
 // Drop only tiles that have not been drawn for a while. Dropping visible ones would request them forever.
 if(tiles.size>TILE_LIMIT){const old=performance.now()-20000;for(const [k,t] of tiles)if(t.ready&&t.used<old)tiles.delete(k)}
 dirty=true
}
function paintOverview(){
 const N=districtGround.width,g=districtGround.getContext('2d')
 g.setTransform(N/(D.w*2),0,0,N/(D.h*2),N/2,N/2)
 drawStreetMap(g,0,0,max(D.w,D.h)*2+100,true)
}
function buildStreetMap(){
 districtGround=canvasOf(4096);overviewTiles=!!VWORLD_KEY;paintOverview()
}
const metresPerPixel=156543.034*cos(D.lat*PI/180)
function drawTiles(g,x,z,size,density,overview){
 const level=overview?16:clamp(round(Math.log2(density*metresPerPixel)+.15),14,19)
 const [north,west]=wgs(max(-D.w,x-size/2),max(-D.h,z-size/2)).map(Number),[south,east]=wgs(min(D.w,x+size/2),min(D.h,z+size/2)).map(Number)
 const x0=floor(tileX(west,level)),x1=floor(tileX(east,level)),y0=floor(tileY(north,level)),y1=floor(tileY(south,level))
 if((x1-x0+1)*(y1-y0+1)>420)return false
 let complete=true
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
  const t=tileAt(level,i,j)
  const [a,b]=loc(tileLon(i,level),tileLat(j,level)),[c,d]=loc(tileLon(i+1,level),tileLat(j+1,level)),seam=.6/density
  if(t.ready){g.drawImage(t.img,a,b,c-a+seam,d-b+seam);continue}
  // Show a coarser tile until the sharp one arrives.
  let drawn=false
  for(let up=1;up<=5&&!drawn;up++){
   const f=2**up,q=tileAt(level-up,floor(i/f),floor(j/f),false)
   if(q?.ready){const s=256/f;g.drawImage(q.img,i%f*s,j%f*s,s,s,a,b,c-a+seam,d-b+seam);drawn=true}
  }
  complete&&=drawn
 }
 return complete
}
// Sharp lane paint for close views, where even the finest tile is blurred.
function closePaint(g,near){
 g.lineCap='butt'
 for(const b of fineRoads){
  if(b.trail||b.w<9||b.k==='motorway'||!near(b))continue // The expressway runs in a tunnel under Cheongdaesan.
  const a=b.a
  const stroke=(offset,w,col,dash)=>{
   g.beginPath();g.setLineDash(dash||[])
   for(let j=2;j<a.length;j+=2){
    const l=hypot(a[j]-a[j-2],a[j+1]-a[j-1])||1,X=-(a[j+1]-a[j-1])/l*offset,Z=(a[j]-a[j-2])/l*offset
    if(j===2)g.moveTo(a[0]+X,a[1]+Z)
    g.lineTo(a[j]+X,a[j+1]+Z)
   }
   g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
  if(!b.one)for(const t of [-.15,.15])stroke(t,.13,'#f0b43a')
  const n=max(2,b.n)
  for(let i=1;i<n;i++)if(b.one||abs(i/n-.5)>.01)stroke(b.w*(i/n-.5),.14,'#9aa3a8',[3.1,5])
 }
 g.setLineDash([])
}
function drawStreetMap(g,x,z,size,overview,density=.55){
 const near=b=>b.u>=x-size*.5-25&&b.v>=z-size*.5-25&&b.x<=x+size*.5+25&&b.z<=z+size*.5+25
 g.lineJoin='round'
 let complete=false
 if(VWORLD_KEY){
  g.fillStyle='#bfe3f5';g.fillRect(-D.w-200,-D.h-200,2*D.w+400,2*D.h+400)
  if(!tilesShown)g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
  complete=drawTiles(g,x,z,size,density,overview)
 }
 if(!VWORLD_KEY||!tilesShown&&!complete){
  g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
  g.lineCap='round'
  const road=(b,w,col)=>{g.beginPath();g.moveTo(b.a[0],b.a[1]);for(let j=2;j<b.a.length;j+=2)g.lineTo(b.a[j],b.a[j+1]);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
  const segments=fineRoads.filter(near)
  for(const b of segments)road(b,b.w+(b.w>=8?3.4:1.4),'#ddd2bd')
  for(const b of segments)road(b,b.w,b.w<6?'#979994':b.w<8?'#868b89':'#626c72')
 }
 if(!overview&&density>5)closePaint(g,near)
 if(!overview&&density>1.05){
  for(const [u,v,r] of TREES)if(abs(x-u)<size*.54&&abs(z-v)<size*.54){
   const shade=g.createRadialGradient(u,v,0,u,v,r*1.7)
   shade.addColorStop(0,'#132f1c55');shade.addColorStop(1,'#1c331800');g.fillStyle=shade;g.fillRect(u-r*2,v-r*2,r*4,r*4)
  }
  for(const b of D.buildings){
   if(abs(b[2]-x)>size*.5+78||abs(b[3]-z)>size*.5+78)continue
   const a=b[8];g.beginPath()
   for(let j=0;j<b[13];j++)g.lineTo(a[2*j],a[2*j+1])
   g.closePath();for(const [w,c] of [[6,'#25291f10'],[3,'#25291f18']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  }
 }
 g.setTransform(1,0,0,1,0,0)
}
