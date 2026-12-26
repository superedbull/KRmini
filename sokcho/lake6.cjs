// Cheongchohoban-ro, west car park to Jungang-ro 108. See lake6.md.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const R=D.roads,central=ST.central5
 if(!central||ST.lake6||R[1062][2][8]!==147.55||R[1226][2][6]!==173.41||
    R[1301][2][0]!==8.92||R[1480][2][2]!==-62.09||R[1585][5]!==17.5)
  throw Error('청초호반로 호텔 앞 원선 재검토')
 const reserved={},old=[],bays=[],links=[]
 for(const [id,w] of [[1480,4.4],[1585,5.2],[1062,7.2],[1301,6.2],[2437,7.2],[1061,7.2]]){
  reserved[id]=R[id][5];widths[id]=w
 }
 // A clipped outline in the current carriageway is not evidence of demolition.
 // Preserve cadastral records and all links. B7115 has a named use category
 // and needs individual review even though the roadway is open in both views.
 for(const [parcel,ids] of [
  [258,[6756]],[490,[6769]],[324,[7519,7522,7523,7524,7525,7526,7303]],
  [337,[7520,7531]],[93,[7302]],[332,[7324]],[518,[7377,7337]],
  [508,[7410]],[501,[7113]],[44,[7123]],[43,[7115,7120]],[498,[7108,7109]]
 ]){
  for(const i of ids){
   const b=D.buildings[i]
   if(b[14]!=='청학동 482-'+parcel||b[1]||D.links.includes(i)||
      (i===7115?b[0]!=='house'||b[6]!==6||b[2]!==267.39:b[0]!=='yes'||b[6]!==0))
    throw Error('청초호반로 외곽 또는 점포 재검토 '+i)
   old.push(i)
  }
 }
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 // Subdivide both a road and its active traffic polyline at the same vertex.
 function insert(id,route,at,x){
  const a=R[id][2],p=ST.routes[route][4],r=central.refs[route]
  const z=a[at-1]+(a[at+1]-a[at-1])*(x-a[at-2])/(a[at]-a[at-2])
  const v=[x,+z.toFixed(4)]
  const j=r.findIndex((ref,k)=>ref===id+1&&p[k*2]===a[at-2]&&p[k*2+1]===a[at-1])
  if(j<0||p[2*j+2]!==a[at])throw Error('호반 주행 경로 재확인 '+route)
  a.splice(at,0,...v);p.splice(2*j+2,0,...v);r.splice(j,0,id+1)
  return v
 }
 const hotel=insert(1062,55,10,156.5),gate=insert(1062,55,4,10.3),upper=insert(1226,70,8,141)
 function add(k,a,n,w){
  const id=R.length;R.push([k,'',a,n,0,w]);links.push(id);return id
 }
 const north=add('residential',[...hotel,153.6,-676,148,-703,...upper],2,6.8)
 const arm=add('residential',[...R[1301][2].slice(0,2),...gate],2,6.2)
 const entrance=add('service',[...gate,12.1,-613],2,7.6)
 const lot=add('service',[12.1,-613,14.5,-598,12.4,-594,-.4,-591.2,-3,-593,-6,-606,-3,-610,12.1,-613],1,5.4)
 // Perpendicular parking at the shop frontage. Keep the west bend and
 // the pedestrian exit clear. Parked cars use the existing instance pool.
 for(let j=0;j<13;j++){
  const x=-54+2.65*j,z=-622.78-(x+62.09)*13.66/67.28+4.72,a=Math.PI/2-.2
  bays.push([x,z,a])
  if(![2,7,10].includes(j))F.parking.push([x,z,a,(j*3)%8])
 }
 for(let j=0;j<6;j++){
  const x=50+j*10,z=-636.64-(x-46.35)*23.82/101.2+7.4
  ST.points.push(['avenue',x,z,-.23,1,'lake6'])
 }
 ST.lake6={old,reserved,hotel,gate,upper,north,arm,entrance,lot,bays,links}
}
