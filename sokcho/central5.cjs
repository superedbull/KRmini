// Runtime copy only. Paired street views, survey limits and aerial notes
// are in central5.md. Original GIS indices stay stable for the ledger.
'use strict'
module.exports=(D,ST,widths)=>{
 const roads=D.roads,refs={},merged=[94,100],links=[]
 for(const [id,x,z] of [[1151,-315.5,-889.47],[1152,-185.58,-1020.2],
   [1153,-85.52,-1120.05],[1323,-166.21,-819.02],[1324,-141.26,-751.53],
   [1538,-124.93,-708.29],[934,-282.3,-713.09],[935,-100.38,-761.85],
   [2410,133.87,-838.94],[1225,-7.61,-731.57],[1226,259.64,-778.59]]){
  if(roads[id][2][0]!==x||roads[id][2][1]!==z||ST.central5)throw Error('청학동 분기점 재확인 '+id)
 }
 const head=i=>roads[i][2].slice(0,2),tail=i=>roads[i][2].slice(-2)
 const reserved={}
 function carriage(ids,w,n=4){
  for(const i of ids){
   const r=roads[i]
   reserved[i]=[r[3],r[5]]
   // Keep the recorded envelope in source-width mode.
   r[3]=n;widths[i]=w
  }
 }
 function add(name,n,w,start,end,via=[]){
  const id=roads.length
  roads.push([n===4?'secondary':'tertiary',name,[...start,...via,...end],n,0,w])
  links.push(id)
  return id
 }
 const north=[-224.30,-980.31],bank=tail(934),rodeo=head(1538)
 const nw=add('번영로',4,14,tail(1151),north)
 const ne=add('번영로',4,14,north,head(1152))
 const side=add('번영로',4,14,tail(1152),head(1153),tail(1214))
 // Ease the north approach between shop corners B7598 and B7512.
 roads[1153][2].splice(2,0,-81.25,-1125.45,-16,-1191.36)
 const approach=add('청학로',2,7.2,tail(1323),north,[-215.9,-955])
 // Follow the west edge of the service strip at the twisted-dough shop.
 roads[1323][2].splice(4,0,-198.8,-908,-201.98,-918)
 const school=add('수복로',4,14.4,bank,head(935))
 const bend=add('수복로',4,14.4,tail(935),head(2410),[99,-818.9,120,-829.4])
 const mall=add('중앙로',4,14,tail(1225),rodeo)
 const short=add('청학로',2,7.2,rodeo,bank)
 const lot=tail(1061)
 const drive=add('청학로',2,7.2,lot,tail(1441))
 const turn=add('청초호반로',2,6.4,lot,head(1062),[-82.5,-600,-78.5,-605.7,-73,-609])
 const lake=add('청학로',2,7.2,tail(1441),rodeo,[-103.8,-650,-114.6,-675])
 for(const [x,z] of [north,bank,rodeo]){
  if(!ST.points.some(([k,u,v])=>k==='traffic_signals'&&Math.hypot(x-u,z-v)<3))
   ST.points.push(['traffic_signals',x,z,0,0])
 }
 carriage([1151,1152,1153],14)
 carriage([1323,1358,1324],7.2,2)
 carriage([934,935,2410,936,2333],14.4)
 carriage([1226,1462,1225,1538,1224,1537,1223],14)
 // The street, crossing and footway are open here. None of these old
 // source outlines has a linked shop. Keep them in the source register.
 const old=[]
 for(const [lot,ids] of [
  ['청학동 483-15',[6815,6816,6819,6833,6836]],
  ['교동 647-1',[8567,8574,8581,8582,8583,8588,8589,8590,8672,8673]],
  ['교동 644-45',[8572,8662,8663]]]){
  for(const id of ids){
   const b=D.buildings[id]
   if(b[14]!==lot||b[0]!=='yes'||b[1]||b[6]||D.links.includes(id))throw Error('속초초교 앞 외곽 재확인 '+id)
   old.push(id)
  }
 }
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 function joinRoute(id,name,sequence){
  const row=ST.routes[id]
  if(row&&row[0]!==name)throw Error('청학동 주행 경로 확인 '+id)
  const line=[],indices=[]
  for(const r of sequence){
   const a=roads[r][2]
   if(line.length&&(a[0]!==line.at(-2)||a[1]!==line.at(-1)))throw Error('청학동 도로 미접속 '+r)
   line.push(...a.slice(line.length?2:0))
   for(let k=2;k<a.length;k+=2)indices.push(r+1)
  }
  if(row)row[4]=line
  else ST.routes.push([name,false,7.2,0,line])
  refs[id]=indices
 }
 joinRoute(53,'번영로',[1073,1151,nw,ne,1152,side,1153])
 joinRoute(70,'중앙로',[1226,1462,1225,mall,1538,1224,1537,1223,1342,1222])
 joinRoute(115,'수복로',[934,school,935,bend,2410,936,2333,937])
 joinRoute(55,'청초호반로',[1061,turn,1062])
 joinRoute(ST.routes.length,'청학로',[drive,lake,short,1324,1358,1323,approach])
 ST.central5={refs,links,merged,reserved,north,bank,rodeo,lot,turn,old}
}
