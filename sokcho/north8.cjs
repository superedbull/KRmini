// Dongmyeong-dong display copy only. Field evidence and limitations in north8.md.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const R=D.roads,B=D.buildings,line=i=>R[i][2],head=i=>line(i).slice(0,2),tail=i=>line(i).slice(-2)
 const reserved={},passage={},links=[],bays=[]
 if(ST.north8||B[3705][14]!=='동명동 601'||B[3705][16]!=='2023-11-13'||
    D.links[3235]!==1696||D.links[3240]!==3685||D.links[3373]!==1731||
    B[3640][14]!=='동명동 261-26'||B[3685][8][0]!==523.37||
    String(head(2294))!=='572.4,-1689.71'||String(tail(2294))!=='473.46,-1763.48'||
    String(head(2287))!=='531.52,-1744.5'||String(head(2286))!==String(tail(2331))||
    String(tail(2286))!==String(head(2332))||String(head(2439))!==String(tail(2291))||
    String(line(2209).slice(6,10))!=='647.97,-1868.41,655.63,-1886.16'||
    String(tail(2433))!=='546.7,-1806.04'||String(head(2357))!=='675.07,-1765.91')
  throw Error('동명동 장안로·법대로·수복로259번길 지번 및 접근부 재확인')
 function width(i,w){
  const [,,,n,,raw]=R[i]
  if(widths[i]!=null||w>=raw||w<Math.max(n*3,2.2))throw Error('북부 골목 폭 확인 '+i)
  if(n)reserved[i]=[n,raw]
  else passage[i]=raw
  widths[i]=w
 }
 function add(name,p,w){
  const i=R.length
  R.push(['service',name,p,0,0,w]);links.push(i)
  return i
 }
 function move(i,x,z){
  const b=B[i],shift=(v,k)=>+(v+(k%2?z:x)).toFixed(2)
  B[i]=[...b];B[i][2]=shift(b[2],0);B[i][3]=shift(b[3],1);B[i][8]=b[8].map(shift)
 }
 // The block south of the intercity bus yard has two separate lanes.
 // The uphill spur ends south of the yard. No shortcut through the houses.
 move(3640,4.4,1.22)
 move(3685,4.5,2.53)
 const cafe=[531.52,-1743.94],elbow=[473.46,-1763.48]
 R[2294][2]=[...head(2294),561.75,-1699.6,552.29,-1711.54,549.04,-1715.98,545.32,-1728.68,
   544.92,-1735.62,543.92,-1737.59,538.98,-1741.19,...cafe,523.9,-1746.1,512.5,-1750.56,486.67,-1759.48,...elbow]
 R[2287][2]=[...cafe,524.09,-1725.81,517.04,-1714.13,516.22,-1713.69,513.69,-1713.73,...tail(2287)]
 const west=add('수복로259번길',[...head(2439),420.8,-1779.93,433,-1776.3,...elbow],3.5)
 for(const [i,w] of [[2294,3.23],[2287,3.02],[2286,3.7],[2331,3.57],[2332,3.94],[2393,3.94]])width(i,w)

 // The west driveway belongs to the apartment, not a through street to Beopdaero.
 line(2433).splice(16,0,554.65,-1840.2)
 width(2433,3.2);width(2357,3.5);width(89,3.32)
 const rear=add('',[557.86,-1882.67,571.16,-1879.07,575,-1879.07],4.7)
 const gate=[619.2,-1883],main=add('',[653.08,-1880.25,636.5,-1882.46,...gate],5.5)
 const garage=add('',[...gate,618.4,-1894.1,616.08,-1898.44,610,-1904],5.3)
 const court=add('',[...gate,607.2,-1869.02,600.8,-1861.5,607.2,-1856.3],5.2)
 const angle=.722
 function row(x,z,a,count){
  for(let i=0;i<count;i++){
   const p=[x-Math.sin(a)*2.58*i,z+Math.cos(a)*2.58*i,a]
   bays.push(p)
   if(i%4!==2)F.parking.push([...p,bays.length%8])
  }
 }
 row(624.7,-1899.17,0,5)
 row(610.88,-1895.5,0,5)
 row(602.52,-1872.31,angle,3)
 row(617.95,-1872.76,angle,6)
 row(568.2,-1886.2,-1.321,5)
 // Beonyeong-ro 105 and 129 meet beside the white Italian restaurant.
 // Leave the 129 westbound route and its roads aligned with the source.
 if(D.links[3123]!==3650||String(head(2378))!=='177.64,-1767.38'||
    String(head(491))!=='128.81,-1643.82'||String(head(2146))!=='268.47,-1858.45'||
    String(head(1326))!=='166.66,-1608.26'||String(tail(1512))!=='151.47,-1714.85')
  throw Error('번영로105번길·129번길 골목 재확인')
 line(2378).splice(2,0,171.8,-1763.7)
 line(2322).splice(2,0,...tail(1512))
 line(2146).splice(6,6,233.1,-1816.9,223.02,-1808.5,202.2,-1792.3)
 line(1326).splice(2,2,174.08,-1617.18,182,-1627)
 line(491).splice(2,6,124.2,-1650.1,111,-1658,99,-1683.32,79,-1707.87)
 line(303).splice(6,0,...head(491))
 for(const [i,w] of [[2377,5.3],[2378,5.3],[2322,5.3],[2323,5.3],[2146,5.7],
   [2284,5.25],[2420,5.25],[1512,3.05],[1326,3.15],[491,4.15]])width(i,w)
 ST.north8={reserved,passage,links,west,cafe,main,garage,court,rear,gate,bays}
}
