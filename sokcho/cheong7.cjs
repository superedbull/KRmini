// Display-only adjustments. Keep the business index and all registered footprints.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,B=D.buildings,at=i=>R[i][2],a=i=>at(i).slice(0,2),z=i=>at(i).slice(-2)
 const check=what=>{throw Error('청학동 골목 원자료 재확인 '+what)}
 if(ST.cheong7)check('중복')
 for(const [id,x,y,w] of [
  [2272,107.35,-746.4,5],[1321,-432.41,-535.67,9.3],[1392,-234.07,-633.24,7.8],
  [1109,-362.2,-905.19,6],[1573,-320.26,-941.01,5],[1157,-303.65,-983.58,6.6],
  [1066,-350.78,-1031.11,5.6],[1067,-286.3,-965.61,5.6],
  [1539,-188.27,-658.32,4],[1376,-106.19,-718.11,4]
 ])if(at(id)[0]!==x||at(id)[1]!==y||R[id][5]!==w||widths[id]!=null)check(id)
 const clinic=B[7595],old=B[8705]
 if(clinic[14]!=='청학동 483-1'||clinic[2]!==115.63||clinic[3]!==-769.89||D.links[6607]!==7595||
    D.links[1384]!==11041||B[11042][14]!=='교동 629-2'||String(z(1109))!==String(a(1573))||
    String(z(1573))!==String(a(1157)))check('내과·공방')
 if(old[14]!=='교동 658-20'||old[0]!=='yes'||old[1]||old[6]||old[15]||old[16]||
    old[2]!==-274.81||old[3]!==-655.37||D.links.includes(8705))check(8705)
 // Shift the clinic toward the eastern frontage without rotating or shrinking it.
 B[7595]=[...clinic]
 B[7595][2]=119.03
 B[7595][8]=clinic[8].map((v,j)=>j%2?v:+(v+3.4).toFixed(2))
 R[2272][2]=[...at(2272).slice(0,4),118.42,-797.22,120.76,-804.42,...at(2272).slice(6)]
 // Only this unlinked outline lies wholly inside the current carriageway.
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),8705])]
 R[1392][2]=[...at(1392).slice(0,4),-270.86,-689.4,-278.25,-700.85,...z(1392)]
 widths[1392]=6.7
 // An unmarked north approach and a street crossing at the small restaurant.
 const bend=[-322.5,-940.6],fork=a(1157),joint=[-287.38,-965.02]
 R[1109][2]=[...at(1109).slice(0,4),-333.1,-931.05,...bend]
 R[1573][2]=[...bend,-320.37,-947.8,-315.5,-964.5,-311.52,-975.6,...fork]
 R[1066][2]=[...at(1066).slice(0,4),...fork,-295.71,-972.33,...joint]
 R[1067][2]=[...joint,-279.25,-957.48,-271.83,-949.8,...z(1067)]
 Object.assign(widths,{1109:4.6,1066:5.4,1067:5.2})
 // Narrow gaps between shop walls. Preserve the dead ends in the source data.
 R[1539][2]=[...a(1539),-181.1,-649.92,-173.08,-640.84,...at(1539).slice(4)]
 R[1376][2]=[...a(1376),-97.55,-701.62,-94.15,-696.62,...at(1376).slice(4)]
 Object.assign(widths,{1539:2.32,1376:2.25})
 ST.cheong7={bend,fork,joint,old:[8705],reserved:{1109:6,1066:5.6,1067:5.6,1392:7.8},passage:{1539:4,1376:4}}
}
