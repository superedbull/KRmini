// Sokcho only: bridges, lighthouses, the big wheel, Expo Tower and rock models.
const expoTower=D.buildings.findIndex(b=>b[1].includes('EXPO상징탑')),hakmu=nearestBuilding(sight('학무정').x,sight('학무정').z,4)
// Keep the GIS record for review. Its generic 15 × 1 m shell would overlap
// the memorial seen here. Do not change the registered parcel or its name.
const memorialOutline=nearestBuilding(1994.63,3733.46,2)
for(const i of [expoTower,hakmu,memorialOutline,...stayIds,...shopIds,...portShopIds,...northShopIds,...bridgeShopIds,...portStreet.occluded,...civicIds,...resortOverlap])if(i>=0)replacedByModel.add(i)

// Seorak and Geumgang bridges. The deck height is an estimate; the axis is the V-World centreline.
const bridgeRoute=routes.filter(r=>r.name==='설악금강대교로'&&!r.one).sort((a,b)=>b.len-a.len)[0]
const deckTop=13.5
function deckLevel(z){return deckTop*smooth(clamp((z+1420)/190,0,1))*smooth(clamp((-330-z)/190,0,1))}
function deckLift(path,x,z){
 if(!path)return 0 // parked cars have no driving route
 if(ST.passes10&&path.name==='청대로')return passes10Street.lift(x,z)
 if(ST.expo7&&path.id===187)return expo7Street.lift(x,z)
 if(ST.abai5&&(path.id===136||path.id===ST.abai5.rampId))return abai5Street.lift(x,z)
 return path===bridgeRoute?max(0,deckLevel(z)-altitude(x,z)):0
}
ST.points=ST.points.filter(([k,x,z])=>nearestAlong(bridgeRoute,x,z)[1]>bridgeRoute.w*.5+3||deckLevel(z)<1)
// One continuous north-to-south deck. Use the same stations for cutting out
// the painted ground road, placing the mesh and aligning the lane boundaries.
const bridgeSections=[]
for(let s=0;s<=bridgeRoute.len;s+=8){
 const [x,z,a]=along(bridgeRoute,s)
 if(deckLift(bridgeRoute,x,z)<.5)continue
 const road=bridgeRoute.a.find(p=>s<=p.s+p.l)
 if(road.n!==4||bridgeSections.length&&s!==bridgeSections.at(-1).s+8)throw Error('설악금강대교로 차로와 상판 구간 재확인')
 bridgeSections.push({x,z,a,s,w:min(road.w,bridgeRoute.w)})
}
// Keep both ground approaches. Restrict cuts to the actual route references,
// so similarly named frontage roads and crossings are left untouched.
const bridgeBounds=extents(bridgeSections.flatMap(p=>[p.x,p.z]))
const bridgeIds=new Set(laneRefs[bridgeRoute.id].map(ref=>abs(ref)-1))
const groundRoads=fineRoads.flatMap(b=>{
 if(b.id===668&&ST.fact7)return fact7Street.splitDeck(b)
 if(b.id===1846&&ST.passes10&&!sourceWidths)return passes10Street.groundParts(b)
 if(b.id===796&&ST.expo7&&!sourceWidths)return expo7Street.groundParts(b)
 if(!bridgeIds.has(b.id)||b.n!==4||b.z>=bridgeBounds.v||b.v<=bridgeBounds.z)return [b]
 const parts=[]
 for(const [cut,sign] of [[bridgeBounds.z,-1],[bridgeBounds.v,1]]){
  const a=[]
  for(let j=0;j<b.a.length;j+=2){
   const x=b.a[j],z=b.a[j+1],prev=b.a[j-1]
   if(j&&(z-cut)*(prev-cut)<0)a.push(mix(b.a[j-2],x,(cut-prev)/(z-prev)),cut)
   if((z-cut)*sign>=0)a.push(x,z)
  }
  if(a.length>=4)parts.push({...b,...extents(a)})
 }
 return parts
})
function bridgeRoads(g,near){
 // Online map tiles already show the bridge in plan. Restore the local
 // surface below it before painting any streets that pass underneath.
 if(VWORLD_KEY&&tilesShown&&near(bridgeBounds)){
  g.save();g.beginPath()
  const w=bridgeRoute.w/2+2.3
  for(const side of [-1,1])for(let i=0;i<bridgeSections.length;i++){
   const p=bridgeSections[side<0?i:bridgeSections.length-i-1]
   g.lineTo(p.x-sin(p.a)*side*w,p.z+cos(p.a)*side*w)
  }
  g.closePath();g.clip();g.drawImage(groundImg,-D.w,-D.h,2*D.w,2*D.h);g.restore()
 }
 return groundRoads
}
function bridges(){
 let prev=null
 const w=bridgeRoute.w*.5+.7
 for(const {x,z,a,w:width} of bridgeSections){
  const side=(u,h)=>[x-sin(a)*u,deckLevel(z+cos(a)*u)+h,z+cos(a)*u]
  const now={road:[side(-w,.06),side(w,.06)],low:[side(-w,-1.5),side(w,-1.5)],rail:[side(-w,1.05),side(w,1.05)],side,width}
  if(prev){
   quad(prev.road[0],prev.road[1],now.road[1],now.road[0],deckGrey)
   quad(prev.low[0],prev.low[1],now.low[1],now.low[0],slate,.7)
   for(const j of [0,1]){
    quad(prev.low[j],prev.road[j],now.road[j],now.low[j],stone)
    if(z< -786||z> -758)quad(prev.road[j],prev.rail[j],now.rail[j],now.road[j],lightWhite,.95)
   }
   // One centre line and two separators for four lanes. The dash pattern
   // is the same estimate as the street map, with no inferred turn arrows.
   function mark(offset,material,length=1){
    const edge=(q,d)=>q.side(offset(q.width)+d,.085)
    const start=edge(prev,-.075),end=edge(prev,.075)
    const point=(p,q)=>p.map((v,i)=>mix(v,q[i],length))
    quad(start,end,point(end,edge(now,.075)),point(start,edge(now,-.075)),material)
   }
   mark(()=>0,yellow)
   for(const dir of [-1,1]){
    mark(v=>dir*v*.25,lightWhite,3/8)
    mark(v=>dir*(v*.5-.3),lightWhite)
   }
  }
  prev=now
 }
 for(let s=0;s<=bridgeRoute.len;s+=36){
  const [x,z,a]=along(bridgeRoute,s),y=deckLevel(z)
  if(y>4&&y-altitude(x,z)>=.5)for(const u of [-w*.6,w*.6])box(x-sin(a)*u,min(altitude(x,z),0)-3,z+cos(a)*u,1.7,y+1.6-min(altitude(x,z),0),1.7,stone,a)
 }
 // One steel arch over each navigation span.
 for(const [mid,half,rise,colour] of [[-618,62,21,bridgeRed],[-1064,72,23,bridgeBlue]]){
  const [s]=nearestAlong(bridgeRoute,776,mid)
  for(const q of [-1,1]){
   let last=null
   for(let j=0;j<=18;j++){
    const t=j/9-1,[x,z,a]=along(bridgeRoute,s+t*half),u=q*(bridgeRoute.w*.5+.3),y=deckLevel(z)
    const p=[x-sin(a)*u,y+rise*(1-t*t),z+cos(a)*u]
    if(last)stroke3(last,p,.62,colour,5)
    if(j%2===0&&j&&j<18)stroke3([p[0],y,p[2]],p,.11,lightWhite,3)
    last=p
   }
  }
 }
}
function regionModels(){
 bridges()
 const L=sight('속초등대전망대'),[lx,lz]=loc(128.600269,38.213621)
 lighthouse(lx,lz,19,lightWhite)
 for(const [lon,lat,h,m] of [[128.6133889,38.1981389,12,lightWhite],[128.6031944,38.2035,11,lightRed],[128.6089722,38.1934167,10,lightWhite],[128.6005833,38.202,10,lightWhite],[128.5923889,38.2234444,9,lightRed],[128.5907222,38.22475,9,lightWhite]]){
  const [x,z]=loc(lon,lat);lighthouse(x,z,h,m,max(altitude(x,z),1.6))
 }
 const eye1=sight('속초아이');ferrisWheel(eye1.x,eye1.z,2.652)
 drawOeongchi()
 stayModels()
 shopModels()
 drawPortShops();drawNorthShops();drawBridgeFront();portStreet.fixtures();approachRoad.fixtures()
 cheongdaeStreet.fixtures();courtStreet.fixtures();harringtonStreet.fixtures()
 for(const area of [quay5Street,south5Street,central5Street,abai5Street,lake6Street,west6Street,north6Street,border6Street,blocks6Street,joy6Street,fact7Street,expo7Street,cheong7Street,market8Street,beach8Street,north8Street,south8Street,campus9Street,estate9Street,harbor9Street,daepo9Street,passes10Street,west10Street,homes10Street])area.build()
 civicModels()
 drawExpoTower()
 drawSeorakLight()
 drawDaepoMemorial()
 entranceRoad.fixtures()
 const p=sight('영금정 해돋이정자')
 for(let j=0;j<13;j++){const t=j*2.4,r=5+j*1.55;boulder(p.x+r*cos(t),-.4,p.z+r*sin(t),2.5+hashUnit(j)*2.4,1.6+hashUnit(j+40)*2,2.2+hashUnit(j+90)*2,darkRock,j*.37)}
 pavilion(p.x,p.z,4.6,8,max(0,3.4-altitude(p.x,p.z)))
 const h=sight('학무정');pavilion(h.x,h.z,3.4,6)
 const c=sight('청대산');pavilion(c.x+9,c.z+4,3,6)
 const t=sight('범바위')
 for(const [u,v,w,H,d] of [[0,0,9,11.5,7.5],[-9,5,7,8,6],[8,-5,7.5,9,6],[2,12,6,6.5,5.5],[-4,-13,5.5,6,5],[11,8,4.5,4.4,4]])boulder(t.x+u,altitude(t.x+u,t.z+v)-1,t.z+v,w,H,d,granite,w*.31)
 // Rocky rim of Jodo.
 const o=sight('조도');for(let j=0;j<26;j++){const q=j*TAU/26,x=o.x+92*cos(q),z=o.z+58*sin(q);if(altitude(x,z)>.2)boulder(x,altitude(x,z)-1.2,z,5+3*hashUnit(j),3.5+2*hashUnit(j+9),4+2*hashUnit(j+5),darkRock,j*.29)}
 // Rope ferry at mid-channel.
 const [gx,gz]=loc(128.59264,38.20297);box(gx,.25,gz,9,.6,3.6,wood,-.25);for(const u of [-3.4,3.4])for(const v of [-1.5,1.5])box(gx+u,.8,gz+v,.1,2.3,.1,steel);box(gx,3,gz,8,.14,3.6,busTeal,-.25)
}
