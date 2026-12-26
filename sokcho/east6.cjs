// Cheongchohoban-ro continues across the two intersecting short stubs.
// Keep the original records; see east6.md for the evidence and exclusions.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,line=id=>R[id][2],refs=ST.central5?.refs
 if(!ST.lake6||ST.east6||!refs?.[55]||refs[110]||line(1063)[6]!==375.25||
    line(2414)[0]!==263.13||line(2344)[4]!==307.81||line(2344)[6]!==310.14||
    ST.routes[110][4][0]!==287.25||ST.routes[55][4].at(-2)!==287.25)
  throw Error('청초호 동측 도로 및 호텔 앞 경로 재검토')
 const old=[]
 for(const [id,lot] of [[5959,5],[5960,5],[5961,5],[5969,29]]){
  const b=D.buildings[id]
  if(b[14]!=='금호동 482-'+lot||b[0]!=='yes'||b[1]||b[6]||D.links.includes(id))
   throw Error('청초호반로 동측 도로상 외곽 확인 '+id)
  old.push(id)
 }
 D.retiredBuildings=[...new Set([...D.retiredBuildings,...old])]
 const reserved={}
 for(const [id,w] of [[1063,7.2],[2414,4.8],[2425,4.8],[2344,4.4]]){
  reserved[id]=R[id][5];widths[id]=w
 }
 // Keep the north shop row, the narrow entrance between storefronts
 // and the street crossing between the welfare centre and the hotel.
 line(2414).splice(2,0,267.8,-764,271.67,-753,278.38,-738.6)
 line(1063).splice(6,2,373,-739.3,383,-742.1)
 // A single unmarked alley opens onto a broad parking apron at the lake.
 // Split the two at the existing bend, keeping the source reserve in both.
 const shore=R.length
 R.push([...R[2344].slice(0,2),line(2344).slice(6),...R[2344].slice(3)])
 reserved[shore]=R[shore][5];widths[shore]=6.4
 line(2344).splice(4,Infinity,302.8,-662.6,306.78,-649.15,308.32,-645.35,310.14,-642.38)
 // Route 55 already contains the hotel corrections. Only append the
 // eastbound portion. Route 110 uses the actual north–south crossing.
 const extend=(route,ids)=>{
  const points=ST.routes[route][4]
  for(const id of ids){
   const a=line(id)
   if(a[0]!==points.at(-2)||a[1]!==points.at(-1))throw Error('청초호 동측 경로 접점 확인 '+id)
   points.push(...a.slice(2))
   for(let j=2;j<a.length;j+=2)refs[route].push(id+1)
  }
 }
 extend(55,[2437,1063])
 ST.routes[110][4]=line(2414).slice(0,2);refs[110]=[]
 extend(110,[2414,2425,2344,shore])
 ST.east6={reserved,old,shore,cross:line(1063).slice(0,2)}
}
