// Gyodong junctions. Work only on the in-memory copy, after central5.
// See west6.md for the Naver observations and the limits of registration.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,links=[],refs={},merged=[99,196],reserved={}
 if(ST.west6||!ST.central5?.refs[115]||!ST.central5.refs[53])throw Error('교동로 보정 순서 확인')
 const head=i=>R[i][2].slice(0,2),tail=i=>R[i][2].slice(-2)
 for(const [id,x,z] of [[931,-597.96,-481.48],[932,-445.45,-612.95],[933,-377.23,-673.19],
  [1293,-453.33,-630.02],[1330,-436.99,-539.98],[1072,-488.94,-709.4],
  [486,-390.28,-661.98],[1181,-409.31,-645.63],[1084,-504.93,-622.89]]){
  if(R[id][2][0]!==x||R[id][2][1]!==z)throw Error('교동 기점 재확인 '+id)
 }
 function fit(ids,w,n){
  for(const id of ids){
   const row=R[id]
   reserved[id]=[row[3],row[5]]
   row[3]=n;widths[id]=w
  }
 }
 function add(name,line,w=14.4,n=4){
  const id=R.length
  R.push([n===4?'secondary':'tertiary',name,line,n,0,w])
  links.push(id)
  return id
 }
 // The southerly approach curves onto the N-S axis before meeting Subok-ro.
 // R1575 represents the NE filter lane. A second mainline on top of R1293
 // would cut through the western shops at the bend.
 const cross=[-465.4,-593.76],merge=[-460.7,-631.5],fork=head(1072)
 R[1330][2].splice(-2,2,-464.5,-575,...cross)
 const turn=add('교동로',[...cross,-463.5,-606,-460.7,-619,...merge])
 const ramp=[-438.5,-619.24]
 R[932][2].splice(2,0,...ramp)
 R[1575][2]=[...ramp,-443.35,-618.2,-447,-618.7,-452,-620,-456,-623,...merge]
 R[1575][4]=1
 const north=add('교동로',[...fork,...R[1293][2].slice(6)],7.4,2)
 R[1293][2]=[...merge,-464.5,-650,-472.71,-674.78,...fork]
 const west=add('수복로',[...tail(931),...cross,...head(932)])
 const east=add('수복로',[...tail(932),...head(486),...head(933)],13.4)
 R[933][2].splice(2,4,-361,-686.28,-352,-691.48,-344,-694.75,-330.2,-699.84)
 // Short sections carry the cross-street names in the input. Use the
 // shared vertices and keep the original names and widths in the ledger.
 fit([1286,1315,1330,1293,931,932,1401],14.4,4)
 fit([933],13.4,4)
 fit([1337,1292],7.4,2)
 fit([1072,1355,1073],14,4)
 fit([1575],4.4,1)
 for(const node of [cross,fork])ST.points.push(['traffic_signals',...node,0,0])
 // The post office lane and the alley behind the estate agent are narrower
 // than the through roads. Keep the bends between the actual building edges.
 R[486][2]=[...head(486),-386,-654,-370,-634,-353,-613,...tail(486)]
 R[1084][2].splice(6,4,-495.17,-610.28,-490.9,-596)
 fit([486],4.2,1)
 fit([1084],5.2,1)
 // Subok-ro 103beon-gil bends west of the six-storey building. Restore
 // the passage by registering two frontages, preserving all shop links.
 const shifts=[[10794,'교동 652-4',-1.2,1.44],[9122,'교동 654-7',-1.7,0]]
 for(const [i,lot,dx,dz] of shifts){
  const b=D.buildings[i]
  if(b[14]!==lot)throw Error('수복로103번길 재확인 '+i)
  b[2]=+(b[2]+dx).toFixed(2);b[3]=+(b[3]+dz).toFixed(2)
  b[8]=b[8].map((v,j)=>+(v+(j%2?dz:dx)).toFixed(2))
 }
 R[1181][2]=[...head(1181),-421.9,-657.45,-432.9,-666.25,-434.7,-668.2,
  -436.2,-674,-436.2,-682,-435.95,-690.8,-435.4,-695,-432,-700,...tail(1181)]
 fit([1181],3,1)
 // No registered building or shop is removed. 8715 duplicates the newer
 // B11211 on the same lot. The other outlines obscure the open carriageway.
 const old=[]
 for(const [lot,ids] of [['교동 650-3',[9094,9092,9168,8726]],
  ['교동 636-122',[8714,8724,8725,8710,8775,8694,8693]],
  ['교동 647-1',[8707,8690,8692,8676]],['교동 658-2',[8715]]]){
  for(const id of ids){
   const b=D.buildings[id]
   if(b[14]!==lot||b[0]!=='yes'||b[1]||b[6]||D.links.includes(id))throw Error('수복로 외곽 재확인 '+id)
   old.push(id)
  }
 }
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 // Preserve the eastern portions authored in v5 at the exact segment level.
 function route(id,name,sequence,extend=false){
  const row=ST.routes[id],line=[],indices=[]
  if(row[0]!==name)throw Error('교동 경로 재확인 '+id)
  const append=(p,rr)=>{
   if(line.length&&(line.at(-2)!==p[0]||line.at(-1)!==p[1]))throw Error('교동 본선 미접속 '+id)
   line.push(...p.slice(line.length?2:0));indices.push(...rr)
  }
  for(const r of sequence)append(R[r][2],Array(R[r][2].length/2-1).fill(r+1))
  if(extend){
   append(row[4],ST.central5.refs[id])
   ST.central5.refs[id]=indices
  }
  row[4]=line
  refs[id]=indices
 }
 route(53,'번영로',[1072,1355],true)
 route(115,'수복로',[931,west,932,east,933,1401],true)
 route(152,'교동로',[1286,1315,1330,turn,1293,north,1337,1292])
 ST.west6={refs,merged,reserved,links,old,shifts,cross,merge,fork,west,east,north,turn}
}
