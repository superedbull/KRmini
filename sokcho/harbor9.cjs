// Dongmyeong harbour. Display geometry only. Evidence and limits in harbor9.md.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,B=D.buildings,line=i=>R[i][2],first=i=>line(i).slice(0,2),last=i=>line(i).slice(-2)
 const links=[],reserved={},passage={},ids=[],bays=[],cars=[],special=[]
 function mismatch(){throw Error('동명항 주차장, 수협 활어센터 및 동명동 골목 원선 재확인')}
 if(ST.harbor9||String(last(2242))!=='1398.83,-1872.11'||String(first(2233))!==String(last(2242))||
    String(last(2426))!=='1456.54,-1824.47'||String(first(698))!==String(last(2426))||
    B[3506][14]!=='동명동 1-246'||B[3653][14]!=='동명동 1-255'||B[2743][14]!=='동명동 1-148'||
    B[3506][8][0]!==1410.05||B[3697][2]!==1462.13||D.links[3321]!==3506||
    B.length!==ROOFS.index.length||B.length!==F.roofs.length||B.length!==ROOFS.form.length||
    B.some(b=>b[2]>1335&&b[2]<1423&&b[3]>-1825&&b[3]<-1815)||
    F.parking.some(([x,z])=>x>=1335&&x<=1425&&z>=-1862&&z<=-1825))mismatch()
 function width(i,w){
  const [,,,n,,raw]=R[i]
  if(widths[i]!=null||w>=raw||w<Math.max(n*3,2.2))mismatch()
  if(n)reserved[i]=[n,raw]
  else passage[i]=raw
  widths[i]=w
 }
 function access(w,...p){
  const id=R.length
  R.push(['service','',p.flat(),0,0,w]);links.push(id)
  return id
 }
 // Two low pitched roofs along the inner basin. Modelled sections are not
 // parcel assignments. Leave the 19 store links to B3506 untouched.
 const roof=ROOFS.palette.indexOf('3f8081')
 if(roof<0)mismatch()
 for(const [l,r] of [[1336,1374.3],[1375.4,1422.5]]){
  const z=-1824.8,v=-1815.6
  ids.push(B.length)
  B.push(['retail','',(l+r)/2,(z+v)/2,3.85,1,0,0,[l,z,r,z,r,v,l,v],[0,2,1,0,3,2],r-l,v-z,0,4,'','',''])
  F.roofs.push(-1);ROOFS.index.push(roof);ROOFS.form.push(0)
 }
 // The two sides of the same gate return via a U-shaped aisle.
 const fork=[1401,-1851.7],bend=[1418,-1835.5],turn=[1437,-1825.2]
 const entry=access(9.4,last(2242),[1401,-1863],fork)
 const loop=access(5.6,fork,[1348,-1851.7],[1344,-1849.6],[1344,-1837.9],[1348,-1835.5],bend)
 const bypass=access(5.6,fork,[1406,-1843],bend)
 const pier=access(5.4,bend,[1426,-1829],[1431,-1826.1],turn)
 // The short source spur is offset to the east of the blue-roofed stalls.
 R[2426][2]=[...turn,1442,-1825.3,1449,-1825.15,1453.3,-1825.52,1458.2,-1824.8]
 R[698][2]=[...last(2426),1458.6,-1831.9]
 width(2426,3.6);width(698,3.7)
 const fish=access(5.2,turn,[1437,-1815],[1437.6,-1809],[1444.5,-1767],
  [1451.5,-1753.6],[1453.8,-1741.1],[1455.6,-1736],[1462.4,-1732.06],[1465,-1729],
  [1467,-1717.1],[1465.5,-1712.1],[1461.8,-1709],[1448.5,-1709])
 const lamp=ST.points.find(p=>p[0]==='lamp'&&p[1]===1362.72&&p[2]===-1858.38)
 if(lamp)lamp[2]=-1860.49
 const row=(x,z,n,a,step,blue=false)=>{
  for(let j=0;j<n;j++){
   const pose=[+(x+j*step).toFixed(2),z,a],i=bays.length
   bays.push(pose)
   if(blue)special.push(i)
   else if((i*7+Math.floor(i/9))%19<8){
    cars.push(i);F.parking.push([...pose,[0,1,7,12,5,11,8][i%7]])
   }
  }
 }
 const t=Math.PI/2
 row(1342,-1857.6,17,t,2.6)
 row(1387,-1857.6,3,t,3.55,true)
 row(1350,-1846,18,-t,2.6)
 row(1350,-1840.95,19,t,2.6)
 row(1340,-1829.7,29,-t,2.6)
 // Service lanes in the block opposite the terminal. Keep their junctions
 // on the original paths. These are wall-clearance corrections, not surveys.
 if(String(last(2312))!==String(first(2384))||String(last(2276))!=='607.2,-1641.57'||
   String(line(2312).slice(4,8))!=='680.51,-1681.48,696.83,-1688.96'||
   String(last(2384))!=='572.4,-1689.71'||R[2218][1]!=='중앙로'||R[1183][1]!=='번영로129번길')mismatch()
 line(2312).splice(4,2,680.52,-1680.71,687,-1683.00,692.8,-1686.04)
 line(2312).splice(20,0,699,-1706.96)
 line(2276).splice(-2,0,613.1,-1630,607,-1638.6)
 line(2384).splice(2,0,596.9,-1660.76)
 for(const [i,w] of [[2312,2.4],[2276,3.1],[2384,2.3],[2218,18.8],[2349,5.3],[1183,10.6],[2353,4.4]])width(i,w)
 ST.harbor9={links,ids,reserved,passage,bays,cars,special,entry,loop,bypass,pier,fish,fork,turn,bend}
}
