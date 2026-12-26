// Narrow access roads. Nominal source widths and lane counts are preserved.
// See campus9.md, central5.md and apartments9.md for evidence limits.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,reserved={},passage={}
 if(ST.center9||R[469][2][0]!==320.99||R[2335][2][0]!==366||R[255][2][0]!==-1279.29||
  R[299][2][0]!==-317.93||R[504][2][0]!==-1296.64||R[76][2][0]!==-81.64)throw Error('9판 접근로 원선 재대조')
 for(const [i,raw,width] of [[469,4.3,2.2],[2335,4.1,2.35],[2339,4.3,2.2],[2334,5.6,5],[244,10,6.4]]){
  const n=R[i][3]
  if(widths[i]!=null||R[i][5]!==raw||width<Math.max(2.2,n*3))throw Error('시장 통행폭 재확인 '+i)
  if(n)reserved[i]=[n,raw]
  else passage[i]=raw
  widths[i]=width
 }
 // Keep the northern shop front and both businesses. The original ring
 // projects through the only passage. Adjust just its south edge.
 const edge=D.buildings[5689][8]
 if(edge[8]!==350.09||edge[10]!==339.13)throw Error("시장 외곽 재확인")
 for(const j of [7,9,11,13,15])edge[j]-=1.08
 R[938][2].splice(4,0,309.13,-1044.06)
 R[469][2]=[309.13,-1044.06,320.99,-1042.79,323.5,-1046,336.3,-1048.78,346.6,-1051.78,351.86,-1050.84]
 R[2335][2]=[366,-1009.82,351.86,-1050.84,352.57,-1053.7,345.99,-1080.5,343.35,-1087.5,342.03,-1094.89,338.01,-1094.7,327.58,-1097.99]
 // Shift the through line to the east boundary of the second I-Park.
 R[255][2]=[-1279.29,951.26,-1262.2,925,-1261.6,915,-1266.6,885,-1267,868.5,-1272,845,-1285,807.7,-1290.75,772.73]
 R[504][2]=[-1267,868.5,-1246.03,864.06]
 // Obsolete short, unnamed traces across the rebuilt housing estate.
 const held=[71,72,76,132]
 if(held.some(i=>R[i][1]))throw Error('금호동 경계 도로 재확인')
 D.retiredRoads=[...new Set([...D.retiredRoads,...held])]
 ST.center9={reserved,passage,held,links:[469,2335,255,504]}
}
