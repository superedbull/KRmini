// Two short demonstrations in the model. Entry and departure stay separate.
// Keep the photographed booth islands and select only vacant ordinary bays.
'use strict'
module.exports=ST=>{
 const ports=[]
 function add(area,index,gate,gateAngle,approach,back,leave,island){
  const bay=area.bays[index]
  if(!bay||area.cars.includes(index)||area.special?.includes(index))throw Error('정차 차량 또는 특별 주차구획 확인')
  approach.push(bay.slice(0,2))
  // Back into the opposite half of the aisle so the exit lies ahead.
  const reverse=back.length,depart=[bay.slice(0,2),...back,...leave]
  ports.push({gate,gateAngle,approach,bay,depart,reverse,island,index})
 }
 const east=[1398.48,-1858.82],south=[2127.48,2228.54]
 add(ST.harbor9,12,east,Math.PI/2,[
  [1396.95,-1880],[1397.2,-1873.3],[1398.48,-1866.7],east,
  [1398.1,-1855.6],[1396.8,-1853.4],[1394.8,-1852.09],[1391.7,-1851.7],
  [1382,-1851.7],[1378,-1851.7],[1376.12,-1852.07],[1374.61,-1853.1],
  [1373.55,-1854.68],[1373.2,-1856.25]
 ],[[1373.2,-1856.25],[1372.85,-1854.68],[1371.79,-1853.1],[1370.28,-1852.07],
  [1368.4,-1851.7],[1364.4,-1851.7]],[[1389,-1851.7],[1397.7,-1851.7],[1400.66,-1852.09],[1402.62,-1853.74],
  [1403.67,-1856.35],[1403.84,-1860.35],[1403.8,-1866.09],[1402.1,-1872.32]],
  [1401.18,-1861.8,1,4])
 add(ST.daepo9,81,south,-Math.PI/2,[
  [2127.63,2242.62],[2127.48,2235.66],south,[2127.48,2222.29],
  [2125.95,2217.27],[2125.24,2213.97],[2125.24,2210.5],
  [2125.24,2207.23],[2125.58,2205.57],[2126.51,2204.16],[2127.92,2203.22],[2129.57,2202.9]
 ],[[2129.57,2202.9],[2127.92,2202.58],[2126.51,2201.64],[2125.58,2200.23],
  [2125.24,2198.57],[2125.24,2195.3]],[[2125.24,2214],[2124.63,2217.7],[2123.2,2221.8],[2123.06,2225.55],
  [2123.06,2234.4],[2123.06,2241.32]],[2125.24,2226.5,.94,3.75])
 ST.visitors10=ports
}
