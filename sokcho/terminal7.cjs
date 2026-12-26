// Yeongnang-ro alley west of Kitchen Onyu. Build copy only, see terminal7.md.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const alley=D.roads[2228],cross=D.roads[2346],b=D.buildings[1649]
 if(ST.terminal7||widths[2228]!=null||alley[0]!=='service'||alley[3]!==0||alley[5]!==4||
    String(alley[2])!=='509.75,-2022.87,510.17,-2049.96,511.73,-2082.02,512.8,-2089.25,515.98,-2155.54,518.82,-2162.47'||
    String(cross[2])!=='514.46,-2085.09,510.2,-2085.5'||b[14]!=='영랑동 229-27'||b[2]!==512.68||
    b[3]!==-2037.18||b[8][0]!==507.85||D.links[3622]!==1649||F.shops[1649][0][2]!==3622)
  throw Error('영랑로2길 22 점포와 영랑로 골목 재확인')
 // The two traces already cross. Share the intersection on the same plane.
 const joint=[512.2163,-2085.30594]
 alley[2].splice(6,0,...joint)
 cross[2].splice(2,0,...joint)
 // Keep the red roof, façade indices, shop and register dimensions intact.
 const moved=[...b],move=(v,i)=>+(v+(i%2?1.2:4)).toFixed(2)
 moved[8]=b[8].map(move)
 moved[2]=move(b[2],0);moved[3]=move(b[3],1)
 D.buildings[1649]=moved
 widths[2228]=2.4
 ST.terminal7={joint,passage:{2228:alley[5]}}
}
