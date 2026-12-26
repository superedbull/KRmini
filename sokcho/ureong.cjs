// Ureong 4-gil. Street images from the west shoulder, rail and east crossing.
// The previous centreline cut across a row of small unlinked polygons.
module.exports=(D,ST,widths)=>{
 const [west,east,turn]=[2171,2443,2449].map(i=>D.roads[i])
 const route=ST.routes[168],corner=D.buildings[2576],shed=D.buildings[2628]
 if(route[0]!=='우렁4길'||route[4][0]!==264.37||west[2][12]!==409.47||
    east[2][0]!==483.77||turn[2][2]!==559.78||corner[14]!=='동명동 450-207'||
    shed[14]!=='동명동 417-2'||shed[2]!==511.56||D.links.includes(2576)||D.links.includes(2628))
  throw Error('우렁4길 건물 및 주행 기준점 확인')
 const prior=[3318,3315,3311,3310,3305,3306,3308,2841,2816,2618]
 for(const i of prior){
  const b=D.buildings[i]
  if(b[0]!=='yes'||b[1]||b[6]||!b[14].startsWith('동명동 ')||D.links.includes(i))throw Error('우렁4길 중첩 외곽 확인 '+i)
 }
 D.retiredBuildings.push(...prior)
 // Keep the accessible western approach and the hair salon at 253 intact.
 west[2]=[...west[2].slice(0,12),409.47,-1640.52,413.1,-1641.78,416.6,-1642.16,
  437.13,-1646.24,441.94,-1646.29,463.65,-1650.54,483.77,-1656.55]
 east[2]=[...west[2].slice(-2),502,-1660.5,511,-1661.92,521.32,-1664.7,532,-1667.7,537,-1668.3,548.05,-1664.9]
 turn[2]=[...east[2].slice(-2),...turn[2].slice(-2)]
 // These are estimated carriageway widths, not the registered right of way.
 widths[2171]=6.7; widths[2443]=widths[2449]=6.1
 route[4]=[...route[4].slice(0,2),...west[2],...east[2].slice(2),...turn[2].slice(2)]
 ST.ureong={route:168,refs:[2143,...Array(west[2].length/2-1).fill(2172),...Array(east[2].length/2-1).fill(2444),2450]}
 // Keep the original back wall at the party line. Recess the frontage along
 // the actual open approach. The small outbuilding is on the north verge.
 corner[2]=541.6;corner[3]=-1673.4
 corner[8]=[533.47,-1671.50,536.96,-1678.68,550,-1672.76,548.28,-1668.60,537.67,-1671.84]
 corner[9]=[0,4,1,1,4,2,2,4,3]
 corner[10]=14.9;corner[11]=5.4;corner[13]=5
 shed[2]=510.86;shed[3]=-1670.13
 shed[8]=shed[8].map((v,j)=>+(v-(j%2?1.8:.7)).toFixed(2))
}
