// Yeongnang-ro and the approach to Suboktap. Source ids, lane counts and
// reserve widths stay intact. See east10.md for dated observations and limits.
'use strict'
module.exports=(D,ST,widths,F,roofs)=>{
 const R=D.roads,B=D.buildings,reserved={},passage={},bays=[],cars=[]
 function mismatch(id){throw Error('영랑로·수복탑 원선과 원장 재대조 '+id)}
 if(ST.east10||B[232][1]!=='무궁화아파트'||B[232][14]!=='영랑동 216-2'||
   B[232][8][0]!==563.94||B[1518][14]!=='영랑동 320-2'||B[1519][14]!=='영랑동 320-3'||
   R[2448][2][0]!==798.05||R[2324][2][4]!==834.48||R[726][2][0]!==568||
   R[2304][2][2]!==848.6||R[2143][2][8]!==918.84||
   F.bays.some(([x,z])=>x>546&&x<556&&z>-2076&&z< -2043))mismatch('위치')
 // Four anonymous footprints on the two cross streets by the retaining
 // walls. Neither parcel history nor demolition is inferred from imagery.
 const held=[]
 for(const [i,lot] of [[176,'영랑동 323-3'],[190,'영랑동 322-1'],[2592,'동명동 287-1'],[2599,'동명동 287-1']]){
  const b=B[i]
  if(b[0]!=='yes'||b[1]||b[6]||b[14]!==lot||b[15]||b[16]||D.links.includes(i)||
     D.retiredBuildings?.includes(i))mismatch('B'+i)
  held.push(i)
 }
 // The five-lane road reserve includes the sidewalk and the long line of
 // parking beside the divided road. Keep the same through width at the joins.
 for(const [i,n,raw,w] of [[2282,5,31.5,19.6],[2407,5,31.5,19.6],[2283,5,31.5,19.6],
     [726,1,6.5,4.45],[2348,1,5.8,4.8],[2431,0,4,2.8],
     [2324,1,6.1,5],[2304,1,6,4.8],[2143,1,5,3.5]]){
  if(R[i][3]!==n||R[i][5]!==raw||w<Math.max(n*3,2.2)||
     (widths[i]!=null&&!(i===2283&&widths[i]===27.62)))mismatch('R'+i)
  if(n)reserved[i]=[n,raw]
  else passage[i]=raw
  widths[i]=w
 }
 D.retiredBuildings=[...(D.retiredBuildings||[]),...held]
 // Fit the full 5.8 m pavement between the restaurant and the pale house.
 // At the junction to the north, both alleys share an exact vertex.
 R[2448][2]=[798.05,-1959.46,807.1,-1993,809.11,-2001.04,808.92,-2004.17,
   810.38,-2010,812.87,-2020,820,-2038.2,824.37,-2041.44]
 const fork=[834.36,-2072.38]
 R[2324][2].splice(-2,2,...fork)
 R[2304][2]=[826.01,-2046.53,...fork,849,-2116,848.3,-2119,824.36,-2149,
   818.35,-2158.5,808.79,-2175.41,808.07,-2182.47]
 R[2143][2].splice(8,6,909,-2082,914.9,-2090.86,919.03,-2094.15,930.5,-2103)
 // Use a shared entry on R230 for the two sides of the apartment court.
 // The building ring and adjacent eastern annex stay in place.
 const entry=[568,-2080.42]
 R[726][2]=[...entry,576.8,-2077.25,579.3,-2074.6,579.1,-2071.1,569.8,-2023,
   568,-2019.8,564,-2018.4,557,-2018.8,553.9,-2020.6,552.7,-2024.4,
   553.6,-2032.18,558.55,-2075.12,561.56,-2075.84,...entry]
 for(let j=0;j<10;j++){
  const x=+(552.7-.116*2.68*j).toFixed(3),z=+(-2071+2.68*j).toFixed(3)
  bays.push(F.bays.push([x,z,.116-Math.PI/2])-1)
  if(j%5<3)cars.push(F.parking.push([x,z,.116,[1,0,4,7,3,5][cars.length]])-1)
 }
 if(!roofs.palette.includes('e8e9e7'))roofs.palette.push('e8e9e7')
 roofs.index[232]=roofs.palette.indexOf('e8e9e7')
 ST.east10={entry,fork,held,reserved,passage,bays,cars}
}
