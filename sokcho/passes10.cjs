// Verified approaches in passes10.md. Keep surveyed vertices on both ends.
// The only grade crossing is between R1846 and R727. Do not snap it.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,B=D.buildings,r=i=>R[i][2],t=i=>ST.routes[i][4]
 const reserved={},passage={},links=[],merged=[130,31,135]
 if(ST.passes10||String(r(144).slice(-2))!=='-2852.75,3260.25'||r(682).at(-2)!==-460.39||
   r(1657)[0]!==77.32||r(1846)[4]!==594.76||r(727)[0]!==608.04||B[15581][14]!=='조양동 1208'||
   B[17922][14]!=='대포동 778-3'||B[17922][2]!==2000.26||B[17922][1]||D.links.includes(17922))
   throw Error('설악산로·영랑호반길·청대로·대포항 기준점 확인')
 for(const [i,w,raw] of [[1658,9,10],[1657,9,10],[144,10.8,16],[145,10.8,16],[891,2.45,4.5],[945,5.4,7.2],[1000,6.7,9.3],[351,8.3,11.5],[727,5.4,6.5],[2583,11.3,15],[2604,13.4,17.5],[2618,13.4,17.5],[2608,10.2,18.5]]){
  const n=R[i][3]
  if(widths[i]!=null||R[i][5]!==raw||w<Math.max(2.4,n*3))throw Error('진입부 측선 대조 R'+i)
  widths[i]=w
  if(n)reserved[i]=[n,raw]
  else passage[i]=raw
 }
 function join(i,j,dist,width){
  const a=r(i).slice(-2),b=r(j).slice(0,2)
  if(R[i][1]!==R[j][1]||Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-dist)>.02)throw Error('도로 끝 대조 R'+i)
  links.push(R.length)
  R.push([R[i][0],R[i][1],[...a,...b],2,0,width])
 }
 join(214,144,10.865,11.4)
 join(144,145,25.125,10.8)
 join(682,683,46.153,9)
 join(1658,1657,11.758,9)
 // Follow the roads around the two bus bays and through the tree-lined reach.
 if(t(130).at(-2)!==r(214).at(-2)||t(69)[0]!==r(145)[0]||t(10).at(-2)!==-581.85||
    t(31)[0]!==r(683)[8]||t(121).at(-2)!==89.01||t(135)[0]!==33.72)throw Error('운행 경로 대조')
 t(69).unshift(...t(130),...r(144))
 t(10).splice(-2,2,...r(682).slice(8),...r(683).slice(0,8),...t(31))
 t(121).push(...r(1657).slice(0,2),...t(135))
 // Follow the alley north of 478-1, keep its attached shed and dwelling.
 r(891).splice(2,4,-1133.44,919.7,-1140.74,925.75,-1147.15,931,-1156.96,939.85,-1162,944)
 // Both sides stay clear. Do not pull the endpoints off the junctions.
 r(1000).splice(2,0,-1156.2,874.3,-1147.2,872.4,-1138,871.05)
 // Restore the full original width past the fenced pinch point.
 const tail=r(891).slice(6)
 r(891).length=8
 R.push(['service','청대마을길',tail,0,0,4.5])
 // West fence of the car premises and the low road through the embankment.
 r(727).splice(2,10,622.75,1181.1,623.89,1175.5,624.06,1172.4,623.77,1165.4,623.55,1155)
 // At the harbour an old narrow unnamed footprint crosses the traffic island.
 D.retiredBuildings.push(17922)
 ST.passes10={reserved,passage,links,merged,held:[17922]}
}
