// Aerial geometry is approximate. Entrances are private, not through streets.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const R=D.roads,B=D.buildings
 const group=key=>ST.apartments9.rows.find(p=>p.key===key).ids
 const ip=group('6887'),kcc=group('5397'),held=[12746,12748,14082,17122,17323,17012,17119]
 if(ST.homes10||ip.length!==6||kcc.length!==8||ip.some(i=>B[i][14]!=='청호동 1356')||
   kcc.some(i=>B[i][14]!=='조양동 1572')||R[1788][2][0]!==1231.94||R[1795][2][6]!==1301.64||
   held.some((i,j)=>B[i][2]!==[1311.36,1303.46,1347.15,1346.68,1354.97,1199.64,1230.16][j]||
     D.links.includes(i)||B[i][1]||B[i][15]||B[i][5]!== (i===17323?2:1)))
   throw Error('청호아이파크와 스위첸 진입부 재확인')
 const reserved={}
 for(const [id,n,w,actual] of [[1788,1,19.4,7.2],[1796,1,19.4,7.2],[1790,2,17.3,9.4],[1789,1,9.8,7.8],[1795,1,9.8,7.8]]){
  if(R[id][3]!==n||R[id][5]!==w||widths[id]!=null)throw Error('단지 진입부 폭 점검 R'+id)
  reserved[id]=[n,w]
  widths[id]=actual
 }
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...held])]
 // The last bend of the north ramp is set back from the neighbouring wall.
 R[1788][2]=[1226.5,210.8,1224.9,201.3,1220.33,178.99]
 // [centre x,z, orientation along lintel, width, roof depth]
 const gates=[[885.8,1088.02,-1.46,15.4],[1312.1,320.2,2.7,20]]
 const ramps=[[906.91,1088.67,-1.6839,10.7,11],[1301.64,308.04,2.1426,12.4,1.75],[1226.5,210.8,-.16,10.9,1.4]]
 const lanes=[]
 for(const [w,...path] of [
  [4.1,890.9,1088.64,892.1,1076,893,1058,893.6,1038,899.68,1037.87],
  [4.1,890.9,1088.64,890.1,1110,890.55,1154.01]
 ]){
  F.laneWidths[F.lanes.length]=w
  lanes.push(F.lanes.push(path)-1)
 }
 const fixtures=[
  [884.9,1095.65,4.4,3.2,-1.46,'booth'],
  [1322.38,315.48,5.4,4.1,2.7,'booth'],
  [886.8,1055,25.4,5.4,-1.49,'store'],
  [879.9,1140,34,5.4,-1.49,'store'],
  [1344.2,300,25,7.1,2.72,'store'],
  [1312.0,303.15,4.4,7.1,2.49,'stairs'],
  [1354,177,5,5,-.474,'pavilion']
 ]
 const pads=[
  [946.7,1010.4,10,7,.74,'court'],[1234,258,20,16,-.49,'play'],
  [1187,210.5,9,6,-.98,'court'],[1319,309,14,8,2.67,'square']
 ]
 const trees=[
  [896,1107],[897,1116],[905,1098],[899,1082],[897,1056],[906,1161],[898,1175],
  [875,1185],[875,1193],[887,1206],[896,1209],[907,1210],[921,1211],[929,1211],
  [951,1214],[964,1215],[977,1216],[996,1215],[1004,1214],[1010,1207],
  [947,1114],[962,1111],[967,1112],[975,1127],[988,1123],[961,1128],
  [1217,192],[1218,197],[1219,202],[1290,324],[1298,323],[1303,322],[1328,309],
  [1229,271],[1240,270],[1249,258],[1251,252],[1224,250],[1263,277],
  [1327,225],[1336,227],[1321,248],[1316,250],[1327,263],[1347,291]
 ]
 ST.homes10={ip,kcc,held,reserved,gates,ramps,lanes,fixtures,pads,trees}
}
