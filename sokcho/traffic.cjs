// Keep the common route culling, signal simulation and OPT-05 car instancing.
// prepare.py joins roads of varying widths and stores only the median in ST.
// Match each simplified route segment to a road at build time. Store a
// signed 1-based index to preserve its direction relative to that road.
function indexTrafficLanes(D,ST){
 const byName=new Map()
 D.roads.forEach(([kind,name,line,n,one,w],id)=>{
  if(!name||w<6||kind==='motorway'||D.retiredRoads?.includes(id))return
  if(!byName.has(name))byName.set(name,[])
  byName.get(name).push({line,id,one})
 })
 return ST.routes.map(([name,walk,w,one,coords],id)=>{
  for(const area of [ST.campus9,ST.estate9,ST.harbor9,ST.daepo9,ST.center9,ST.south8,ST.beach8,ST.fact7,ST.expo7,ST.cheong7,ST.west6,ST.north6,ST.border6,ST.joy6,ST.south5,ST.central5,ST.abai5])if(area?.refs?.[id])return area.refs[id]
  if(ST.court?.route===id)return ST.court.refs
  if(ST.ureong?.route===id)return ST.ureong.refs
  const roads=byName.get(name)||[],refs=[]
  if(walk)return refs
  for(let i=2;i<coords.length;i+=2){
   const X=(coords[i-2]+coords[i])*.5,Z=(coords[i-1]+coords[i+1])*.5
   let best=.6**2,ref=0 // both polylines are rounded and simplified
   for(const road of roads){
    if(road.one!==one)continue
    const {line,id}=road
    for(let j=2;j<line.length;j+=2){
     const x=line[j-2],z=line[j-1],dx=line[j]-x,dz=line[j+1]-z
     const len2=dx*dx+dz*dz
     if(!len2)continue
     const t=Math.min(1,Math.max(0,((X-x)*dx+(Z-z)*dz)/len2))
     const d2=(X-x-t*dx)**2+(Z-z-t*dz)**2
     if(d2>=best)continue
     const reverse=dx*(coords[i]-coords[i-2])+dz*(coords[i+1]-coords[i-1])<0
     best=d2;ref=reverse?-(id+1):id+1
    }
   }
   if(!ref)throw Error('No road within 0.6 m of '+name+' at '+X+', '+Z)
   refs.push(ref)
  }
  return refs
 })
}
function laneOffset(a,t){
 const {sign,bus,lane,path}=t
 // Keep unmarked two-way traffic to the right without inventing a centre line.
 if(a.n===1)return path.one?0:sign*min(a.w*.25,max(0,a.w*.5-(bus?1.30:1.02)))
 const count=sign>0?a.n-a.split:a.split
 const index=bus?count-1:lane%count
 const w=typeof bridgeRoute!=='undefined'&&path===bridgeRoute?min(a.w,path.w):a.w
 const offset=w*((a.split+sign*(index+.5))/a.n-.5)
 const limit=w*.5-(bus?1.30:1.02)
 return clamp(offset,-limit,limit)
}
module.exports=(s,patch,D,ST)=>{
 const refs=indexTrafficLanes(D,ST)
 const street=patch('street',s,[
 ['const routes=ST.routes.map','const laneRefs='+JSON.stringify(refs)+'\nconst routes=ST.routes.map'],
 ['a.push({x,z,l,s,dx:dx/l,dz:dz/l,bound})',
  `const ref=laneRefs[id][j/2-1],road=ref&&D.roads[abs(ref)-1],n=road?.[3]||1
  // For odd counts use the same estimated directional split as roadPaint.
  const split=one?0:ref<0?ceil(n/2):floor(n/2)
  a.push({x,z,l,s,dx:dx/l,dz:dz/l,bound,n,split,w:road?roadWidths.get(road[2]):w})`],
 [` if(name==='하나로'&&w===13)w=26.4
 if(name==='부송1로'&&coords.length>16)w=12.8
 if(name==='무왕로25길')w=7.2
 if(!walk&&name==='약촌로'&&w===6.4)w=12.8
 if(!walk&&w===6.4)w=5.68
`,''],
 ["const mainRoad=routes.find(r=>r.name==='무왕로'&&r.w>18)",
  'const mainRoad=routes[0]\n'+laneOffset],
 ['let sign=path.one||j%2===1?1:-1,lane=path===mainRoad?(j>>1)%3:0',
  'let sign=path.one||j%2===1?1:-1,lane=path.one?j%path.a[0].n:(j>>1)%max(1,floor(path.a[0].n/2))'],
 [`   if(bus)lane=2
   let shift=walk?.36:bus?7.9:path.one?0:path===mainRoad?1.62+lane*3.3:path.w>9?path.w*.26:1.35`,
  `   // Use a stable lane key for the traffic queues. along() follows the local width.
   let shift=walk?sign*.36:laneOffset({...path.a[0],w:path.w},{path,bus,lane,sign})`],
 ['shift:sign*shift,speed:','shift,lane,speed:'],
 [' const lead=traffic.find(t=>t.bus)\n lead.start=nearestAlong(mainRoad,-1139,394)[0]\n',''],
 ['along(t.path,s,t.shift,true)','along(t.path,s,t.shift,t)'],
 ['if(vehicle&&route.pilot)lateral=followPocket(route,s,lateral)',
  `if(vehicle&&!vehicle.walk){
  lateral=laneOffset(a,vehicle)
  if(ST.south5?.refs[route.id]&&!isFinite(a.bound))return south5Street.pose(route,s,vehicle,lateral,a,lo)
  if(route.id===ST.court?.route&&!isFinite(a.bound))return courtStreet.pose(s,vehicle,lateral,a)
  if(D.cheongdaeRoad!=null&&route.id===66&&lo===0&&!isFinite(a.bound))return cheongdaeStreet.pose(s,lateral,a.w)
 }`],
 ['for(let path of routes){','for(let path of routes){\n  if(ST.passes10?.merged.includes(path.id)||path.id===ST.court?.merged||ST.south5?.merged.includes(path.id)||ST.central5?.merged?.includes(path.id)||ST.west6?.merged?.includes(path.id)||ST.north6?.merged?.includes(path.id)||ST.border6?.merged?.includes(path.id)||ST.joy6?.merged?.includes(path.id)||ST.fact7?.merged?.includes(path.id)||ST.expo7?.merged?.includes(path.id)||ST.south8?.merged?.includes(path.id))continue'],
 ["t.y=altitude(x,z)+.018+(typeof overpassRise==='function'?overpassRise(x,z):0)",
  'const lift=deckLift(t.path,x,z);t.y=altitude(x,z)+lift+(lift>0?.10:.018)'],
 ["(typeof overpassRise==='function'?overpassRise(X,Z):0)",'deckLift(t.path,X,Z)',2]
])
 return require('./clearance.cjs').street(street,patch)
}
