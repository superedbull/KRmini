// V-World base map as the ground. Tiles are requested while the map is used and are never stored in Git.
// Without a key or a connection the locally prepared ground.webp and road paint are used.
const tiles=new Map(),TILE_LIMIT=900,TILES_PER_VIEW=320
let overviewRevision=0,tileWaiting=0,tileTimer=0,tileFailed=0,tilesShown=false,overviewTiles=false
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
 // Keep the previous transform valid while WebGL updates one layer at a time.
 for(const p of patchMap.layers)p.stale=true
 if(overviewTiles&&districtGround){
  paintOverview();overviewRevision++;patchMap.revision++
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
 let level=overview?16:clamp(round(Math.log2(density*metresPerPixel)+.15),14,19)
 const [north,west]=wgs(max(-D.w,x-size/2),max(-D.h,z-size/2)).map(Number),[south,east]=wgs(min(D.w,x+size/2),min(D.h,z+size/2)).map(Number)
 let x0,x1,y0,y1
 // A large window can need more tiles than is reasonable. Step to a coarser level, never to an empty sea.
 for(;;level--){
  x0=floor(tileX(west,level));x1=floor(tileX(east,level));y0=floor(tileY(north,level));y1=floor(tileY(south,level))
  if((x1-x0+1)*(y1-y0+1)<=TILES_PER_VIEW||level<=12)break
 }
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
// Roads in their real colours: asphalt, kerbs and paint over the base map, whose roads are cream.
const roadAsphalt='#565d62'
const uniformRoads=REGION.id==='sokcho'
function roadPaint(g,near,x,z,size,overview,density){
 const segments=(typeof bridgeRoads==='function'?bridgeRoads(g,near):fineRoads).filter(b=>!b.trail&&(uniformRoads||b.k!=='motorway')&&
  !(uniformRoads&&typeof ST!=='undefined'&&ST.abai5&&(b.id===2454||b.id===ST.abai5.west))&&near(b))
 if(typeof abai5Street!=='undefined'&&near(abai5Street.bounds))abai5Street.ground(g)
 if(typeof lake6Street!=='undefined'&&near(lake6Street.bounds))lake6Street.ground(g)
 if(typeof market8Street!=='undefined'&&near(market8Street.bounds))market8Street.ground(g)
 if(typeof beach8Street!=='undefined'&&near(beach8Street.bounds))beach8Street.ground(g)
 if(typeof south8Street!=='undefined'&&near(south8Street.bounds))south8Street.ground(g)
 if(typeof south8Street!=='undefined'&&near(south8Street.ssari.bounds))south8Street.ssari.ground(g)
 if(typeof apartmentCourts!=='undefined'&&density>.55)apartmentCourts(g)
 if(typeof campus9Street!=='undefined')for(const area of [campus9Street.hall,campus9Street.resort,estate9Street,harbor9Street,daepo9Street,homes10Street]){
  if(near(area.bounds))area.ground(g)
 }
 if(typeof quay5Street!=='undefined'&&near(quay5Street.bounds))quay5Street.ground(g)
 const stroke=(a,offset,w,col,dash)=>{
  g.beginPath();g.setLineDash(dash||[])
  for(let j=2;j<a.length;j+=2){
   const l=hypot(a[j]-a[j-2],a[j+1]-a[j-1])||1,X=-(a[j+1]-a[j-1])/l*offset,Z=(a[j]-a[j-2])/l*offset
   if(j===2)g.moveTo(a[0]+X,a[1]+Z)
   g.lineTo(a[j]+X,a[j+1]+Z)
  }
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 g.lineCap='round'
 // Only draw supplied access roads, footways and measured parking bays.
 // The synthetic F.parks loops are routes for simulated walkers.
 if(D.pitch&&abs(pitchX-x)<size*.5+70&&abs(pitchZ-z)<size*.5+70){g.setLineDash([]);drawPitch(g)}
 for(const b of paths5Extents)if(near(b))stroke(b.a,0,F.footWidths?.[b.i]??3.48,'#ead8bb')
 for(const b of lanesExtents)if(near(b))stroke(b.a,0,F.laneWidths?.[b.i]??5.32,uniformRoads?roadAsphalt:'#8d9393')
 if(F.bays.length&&!overview&&density>.55){
  g.setLineDash([]);g.beginPath()
  for(const [u,v,a] of gridAround(F.bays,x,z,size*.52,size*.52))addRotRect(g,u,v,cos(a),sin(a),-1.285,-2.39,1.285,2.39)
  g.fillStyle='#969991';g.fill();g.strokeStyle='#f9f8ea';g.lineWidth=.1;g.stroke()
 }
 // Draw carriageways after all kerbs so intersecting streets share their surface.
 for(const b of segments)if(b.w>=8&&b.k!=='motorway')stroke(b.a,0,b.w+4.6,'#c9c6bd')
 for(const b of segments)stroke(b.a,0,b.w+(b.w>=8?.5:.2),'#3f4549')
 for(const b of segments)stroke(b.a,0,b.w,uniformRoads?roadAsphalt:b.w<5?'#8b8d89':b.w<8?'#6c7174':'#565d62')
 g.lineCap='butt'
 // Keep thin paint visible from far away without widening it up close.
 const hair=clamp(.75/density,.13,.5)
 if(!overview&&density>.55)for(const b of segments){
  if(uniformRoads&&b.k==='motorway'){
   if(b.id===668&&ST.fact7)fact7Street.approach(b.a,stroke,hair)
   continue
  }
  if(b.w<6)continue
  const n=b.n
  for(const side of [-1,1])stroke(b.a,side*(b.w*.5-.3),hair,b.w>=8?'#e9e6da':'#d8d5c8')
  // Exactly n-1 boundaries. A two-way road with an odd lane count has
  // no recorded directional split, so estimate it at a single lane edge.
  for(let i=1;i<n;i++){
   const offset=b.w*(i/n-.5)
   if(!b.one&&i===floor(n/2))stroke(b.a,offset,hair*1.15,'#f2b52f')
   else if(density>.9)stroke(b.a,offset,hair*.9,'#eceae0',[3,5])
  }
 }
 g.setLineDash([])
 if(density>.55)paintJunctions(g,x,z,size,density)
 if(uniformRoads&&near(portStreet.bounds))portStreet.draw(g,stroke,density)
 if(uniformRoads&&near(approachRoad.bounds))approachRoad.draw(g,stroke,density)
 if(uniformRoads&&near(cheongdaeStreet.bounds))cheongdaeStreet.draw(g,stroke,density)
 if(uniformRoads&&near(courtStreet.bounds))courtStreet.draw(g,stroke,density)
 if(typeof quay5Street!=='undefined')for(const area of [quay5Street,south5Street,central5Street,abai5Street,lake6Street,west6Street,north6Street,border6Street,blocks6Street,joy6Street,fact7Street,expo7Street,cheong7Street,market8Street,beach8Street,north8Street,south8Street,south8Street.ssari,campus9Street.hall,campus9Street.resort,estate9Street,harbor9Street,daepo9Street,homes10Street]){
  if(near(area.bounds))area.draw?.(g,stroke,density)
 }
 if(typeof passes10Street!=='undefined'){
  passes10Street.paint(g,near,stroke,density)
  if(near(west10Street.bounds))west10Street.draw(g,stroke,density)
 }
 if(typeof harringtonStreet!=='undefined'&&near(harringtonStreet.bounds))harringtonStreet.draw(g,stroke,density)
 if(typeof ST!=='undefined'&&ST.ureong&&!sourceWidths&&density>.55&&near({x:457,z:-1680,u:563,v:-1640})){
  const p=D.roads[2443][2],a=Math.atan2(p[11]-p[9],p[10]-p[8])
  g.save()
  // Red traffic calming pavement up to the crosswalk, not the main road.
  stroke(p,0,6.05,'#975047')
  for(const sign of [-1,1])stroke(p,sign*2.78,.15,'#f5ebd9')
  g.translate(p[10],p[11]);g.rotate(a)
  g.fillStyle='#fffcef'
  for(let i=-3;i<=3;i++)g.fillRect(5.2,i*.83-.21,3.6,.42)
  g.fillRect(4.35,-2.8,.3,5.6)
  g.restore()
  for(const z of [-1.35,1.35])stroke([512,-1662.2+z,514,-1663.5+z,515.8,-1663.2+z,514,-1662+z,512,-1662.2+z],0,.16,'#fffaec')
 }
 if(typeof entranceRoad!=='undefined'&&near(entranceRoad.bounds))entranceRoad.paintRoad(g,stroke,density)
}
function drawStreetMap(g,x,z,size,overview,density=.55){
 const near=b=>{
  const r=size*.5+max(25,(b.w||0)*.5+3)
  return b.u>=x-r&&b.v>=z-r&&b.x<=x+r&&b.z<=z+r
 }
 g.lineJoin='round'
 let complete=false
 if(VWORLD_KEY){
  // The local ground stays underneath, so a missing tile shows land and water, not a blank.
  g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
  complete=drawTiles(g,x,z,size,density,overview)
 }
 if(!VWORLD_KEY||!tilesShown&&!complete)g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h)
 roadPaint(g,near,x,z,size,overview,density)
 if(!overview&&density>1.05){
  const sprite=getTreeShadowSprite()
  for(const [u,v,r] of gridAround(TREES,x,z,size*.54,size*.54))if(abs(x-u)<size*.54&&abs(z-v)<size*.54){
   g.drawImage(sprite,u-r*1.85,v-r*1.85,r*3.7,r*3.7)
  }
  for(const b of gridAround(D.buildings,x,z,size*.5+78,size*.5+78)){
   if(abs(b[2]-x)>size*.5+78||abs(b[3]-z)>size*.5+78)continue
   if(uniformRoads&&portStreet.blocked.has(b))continue
   const a=b[8];g.beginPath()
   for(let j=0;j<b[13];j++)g.lineTo(a[2*j],a[2*j+1])
   g.closePath();for(const [w,c] of [[6,'#25291f10'],[3,'#25291f18']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  }
 }
 g.setTransform(1,0,0,1,0,0)
}
