// Private aisles, not public roads. The ramp stops outside the inset portal.
// The residential road survey and limits of interpretation are in estate9.md.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const towers=[14333,14324,14322,14323,14332,14331]
 const ids=[...towers,14372,14386]
 const spine=F.lanes[ST.south8?.lanes[0]]
 if(ST.estate9||!spine||String(spine.slice(4,8))!=='403.7,1092.42,476.4,1099.45'||
    ids.some((id,j)=>{
     const b=D.buildings[id]
     return b[14]!=='조양동 1568'||!b[1].endsWith([101,102,103,104,105,106,108,111][j]+'동')||
       b[13]!==[42,42,48,44,44,45,4,10][j]
    })||String(D.buildings[14323][8].slice(62,66))!=='414.56,1117.37,413.77,1125.55')
  throw Error('대광로제비앙 건축물 외곽과 단지 진입로 재확인')
 const lanes=[],stalls=[],cars=[],nodes=[[385.85,1090.85],[457.62,1097.63],[494.26,1101.64]]
 const drive=(w,...a)=>{
  F.laneWidths[F.lanes.length]=w
  lanes.push(F.lanes.push(a)-1)
 }
 const bay=(x,z,a,k)=>{
  const spot=[+x.toFixed(3),+z.toFixed(3),a]
  stalls.push(F.bays.push(spot)-1)
  if(k%5!==3)cars.push(F.parking.push([spot[0],spot[1],a+Math.PI/2,[1,0,5,4,7,8,11][k%7]])-1)
 }
 // Each intersection is shared exactly with the previously surveyed road.
 spine.splice(8,0,...nodes[2]);spine.splice(6,0,...nodes[1]);spine.splice(4,0,...nodes[0])
 drive(5,...nodes[0],382.61,1127.6)
 drive(5.4,...nodes[1],455.15,1126.43,453.05,1128.1,428.6,1125.71,423.91,1122.36,416.97,1121.69)
 drive(4.6,...nodes[2],492.44,1124.35)
 // North side of the central court and opposite side of the west parking aisle.
 for(let k=1;k<9;k++)bay(427.41+2.74*k,1119.16+.268*k,.0975,k)
 for(let k=0;k<10;k++)bay(379.38-.241*k,1097.95+2.75*k,-1.483,k+1)
 for(let k=0;k<8;k++)bay(390.33-.241*k,1098.79+2.75*k,-1.483,k+3)
 for(let k=0;k<6;k++)bay(488.46-.217*k,1108.74+2.66*k,-1.489,k+2)
 // Southern parking row leaves the recess of each lobby clear.
 for(let k=0;k<14;k++)bay(417.83+2.69*k,1131.05+.263*k,.0975,k+5)
 for(const id of ids){
  const color=id===14386?'678e84':id===14372?'525d61':'87756a'
  if(!ROOFS.palette.includes(color))ROOFS.palette.push(color)
  ROOFS.index[id]=ROOFS.palette.indexOf(color)
 }
 ST.estate9={ids,towers,nodes,lanes,stalls,cars}
}
