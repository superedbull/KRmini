// Use named school buildings on the same registered lot. These extents are
// for camera framing only. They are not campus boundaries or playing fields.
const campusViews=[]
{
 const lots=new Map()
 D.buildings.forEach((b,i)=>{
  if(b[0]!=='school'||!b[14])return
  if(!lots.has(b[14]))lots.set(b[14],[])
  lots.get(b[14]).push(i)
 })
 for(const [lot,ids] of lots){
  const names=ids.map(i=>D.buildings[i][1].match(/^.*?(초등학교|중학교|고등학교|대학교)/)?.[0]).filter(Boolean)
  if(!names.length||new Set(names).size!==1)continue
  campusViews.push({name:names[0]+' · '+lot,ids,outline:ids.flatMap(i=>D.buildings[i][8]),source:'registry'})
 }
}
function walkHeight(x,z){
 let y=altitude(x,z)
 if(typeof passes10Street!=='undefined')y+=passes10Street.walk(x,z,eye)
 if(typeof expo7Street!=='undefined')y+=expo7Street.lift(x,z)
 if(typeof bridgeRoute!=='undefined'&&deckLevel(z)>y&&nearestAlong(bridgeRoute,x,z)[1]<bridgeRoute.w*.5+.7)y=deckLevel(z)+.06
 return typeof arrivalHeight==='function'?arrivalHeight(x,z,y):y
}
const regionalBenchmarks=(()=>{
 const [x,z]=loc(...(REGION.home||[D.lon,D.lat]))
 const b=D.buildings.find(b=>b[0]==='apartments')||D.buildings[0]
 const shop=shops.find(p=>p.b>=0),s=SIGHTS.find(s=>s.n)||SIGHTS[0]
 const walk=SCENES.find(t=>t[0]==='거리')
 return {home:[x,z,4.5],6:[b[2],b[3],5.2],7:shop?[shop.x,shop.z,5]:[x,z,5],
  8:[s.x,s.z,3.45],9:walk?[...loc(walk[2],walk[3]),4.5]:[s.x,s.z,4.5]}
})()
