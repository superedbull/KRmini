// The narrow lane at the wall turns east. South is a truck apron, not
// a shortcut to the parallel street. Keep the registered factory walls.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,B=D.buildings
 if(ST.seafood7||String(R[1994][2])!=='922.86,2250.02,921.03,2236.72,916.25,2081.66'||
    String(R[509][2].slice(-2))!=='923.8,2256.89'||String(R[271][2].slice(0,2))!=='927.18,2285.5'||
    B[18671][14]!=='대포동 932'||B[17599][14]!=='대포동 932'||B[18748][14]!=='대포동 932-1'||
    B[17524][14]!=='대포동 932-7'||B[18857][14]!=='대포동 932-7')
  throw Error('농공단지길 공장 서측과 하역장 재확인')
 // Follow the gap between the warehouse and tanks along the west edge.
 R[1994][2].splice(4,0,918.4,2218.4,916.6,2198,915.4,2166,914.1,2112,914.9,2095)
 widths[1994]=7.4
 const turn=[924.35,2285.5]
 R[509][2]=[924.9,2312.84,924.5,2291.8,...turn,924.12,2275.84,923.8,2256.89]
 R[271][2]=[...turn,938.33,2284.22,945.15,2283.78,973.1,2282.39,993.32,2281.31]
 widths[509]=5.8;widths[271]=3.5
 for(const [i,tint] of [[18671,'a54f49'],[17524,'666d73'],[18857,'c0c7be']]){
  if(!ROOFS.palette.includes(tint))ROOFS.palette.push(tint)
  ROOFS.index[i]=ROOFS.palette.indexOf(tint)
 }
 ST.seafood7={turn}
}
