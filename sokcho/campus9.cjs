// Public approach at City Hall and the resort forecourt. Dimensions in
// model metres. Parking counts describe visible rows, never legal capacity.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const B=D.buildings,R=D.roads,links=[],bays=[],retired=[4615,4227]
 if(ST.campus9||B[4237][1]!=='속초시청(의회)'||B[4239][1]!=='속초시청(수위실)'||
    B[4332][14]!=='중앙동 469-6'||B[5062][1]!=='영랑호리조트'||B[7601][1]!=='씨크루즈호텔 속초'||
    String(R[1604][2].slice(-2))!=='-708.58,-2096.33'||String(R[2376][2].slice(0,4))!=='679.68,-1359.74,613.24,-1362.49'||
    String(R[2218][2].slice(16,22))!=='681.09,-1382.17,678.55,-1335.58,675.93,-1296.66'||
    retired.some(i=>B[i][14]!=='중앙동 469-6'||B[i][1]||B[i][6]||B[i][15]||D.links.includes(i)))
   throw Error('시청 주차장과 영랑호리조트 전면 재확인')
 // Aerial views show a tree strip and a drive at these unlinked footprints.
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...retired])]
 function add(a,w){
  const i=R.push(['service','',a,0,0,w])-1
  links.push(i)
  return i
 }
 // Shared points on Jungang-ro and 187beon-gil. The narrow canopy near
 // the south is a garage, not a connection to the adjacent post office.
 R[2376][2].splice(2,0,628.4,-1361.86)
 R[2218][2].splice(20,0,678.31,-1332)
 const entrance=add([678.31,-1332,657,-1332,644.4,-1332,631,-1332,628.4,-1341,628.4,-1361.86],5.35)
 const west=add([631,-1332,631,-1300,631.9,-1290.8,635,-1288.3,644.4,-1288.3,653,-1288.5,656.6,-1292.6,657,-1332],5.1)
 const center=add([644.4,-1332,644.4,-1288.3],5.3)
 const tower=add([-708.58,-2096.33,-649.4,-2096.33,-631,-2094,-636.8,-2083,-638.6,-2055,-641,-2024],5.7)
 // Four facing rows with the circulation aisles open between them.
 function row(x,z,a,n,dx,dz){
  for(let k=0;k<n;k++){
   const p=[x+k*dx,z+k*dz,a]
   bays.push(p)
   if((bays.length*7+Math.floor(z))%5!==0)F.parking.push([...p,[0,1,2,6,8,11,13][bays.length%7]])
  }
 }
 for(const x of [635,640.4,648.35,653.65])row(x,-1321.7,x<644?0:Math.PI,11,0,2.59)
 for(const z of [-1344.1,-1338.65])row(634.6,z,Math.PI/2,10,2.63,0)
 const division=bays.length
 for(const x of [-631.3,-617.9,-612.4,-599.5])row(x,-2070,x<-615?0:Math.PI,15,0,2.59)
 ST.campus9={links,bays,division,retired,entrance,west,center,tower}
}
