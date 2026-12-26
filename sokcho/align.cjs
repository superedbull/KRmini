// Corrections to the render copy only. Source row numbers are audit keys.
// See ROAD_REVIEW.md for the panoramas, status and limits of each group.
'use strict'
module.exports=(D,ST,widths)=>{
 const r=D.roads
 for(const [i,x,z] of [[845,-807.14,565.37],[966,-680.8,635.48],[88,690.56,-1936.18],
  [2209,624.49,-1806.87],[2208,674.45,-1925.89],[2210,680.74,-1940.39],[2212,743.54,-2096.93]]){
  if(r[i][2][0]!==x||r[i][2][1]!==z)throw Error('도로 기점 재확인 '+i)
 }
 if(ST.routes[194][4][2]!==-694.68||ST.routes[137][4][0]!==624.49)throw Error('차량 경로 재확인')
 // The street by 537-6 passes west of the corner. At the mart the drive
 // turns beside a low wall and parking apron, clear of the dark side facade.
 r[845][2]=[-807.14,565.37,-809.16,573.6,-808.9,581.6,-803.71,602.75,
  -804.71,626.26,-809.48,677.7,-810.4,686.6,-816.74,750.17]
 r[966][2]=[-680.99,635.59,-694,640,-705,643,-713,646,-719.02,651.04,-721.3,659.14,...r[966][2].slice(12)]
 ST.routes[194][4]=r[966][2].slice()
 // The two margins include paving, parking and the white railing. Keep
 // the four lanes and fit the bend inside the measured building fronts.
 for(const id of [2209,2208,2210,2266,2211,2267,2212]){
  if(r[id][3]!==4||r[id][5]!==25)throw Error('법대로 폭 확인 '+id)
  widths[id]=14
 }
 const axis=[624.49,-1806.87,631.41,-1831.8,639.91,-1846.85,647.97,-1868.41,655.63,-1886.16,672.15,-1926.88]
 ST.routes[137][4]=axis.slice()
 r[2209][2]=axis
 r[2208][2]=[...axis.slice(-2),674.21,-1931.76,...r[2210][2].slice(0,2)]
 // The south and north stubs belong to the duplicate service trace.
 // Preserve the west drive and join it to the corrected road.
 D.retiredRoads=[88,2205,2207]
 r[2206][2].splice(-2,2,...axis.slice(-2))
 // The open corner between the retaining wall and the court has a crossing.
 r[2181][2].unshift(...r[2266][2].slice(0,2))
 // Registration of the shallow street-side annex only. Do not displace
 // the entire block to resolve sub-metre error in a single corner.
 const annex=D.buildings[1760]
 if(annex[14]!=='동명동 450-73'||annex[2]!==643.44)throw Error('법대로 부속동 확인')
 annex[2]+=.37;annex[3]+=.11
 annex[8]=annex[8].map((v,i)=>+(v+(i%2?.11:.37)).toFixed(2))
 // Explicitly reviewed strips, never a city-wide erase-on-overlap rule.
 // None of these placeholders has a registered height, name or shop.
 const court=[3427,3459,3469,3470,3471,3472,3473,3474,3475,3476,3478,3479,3481,3482,3485,3487,3490]
 const wall=[143,146,152,153,154,155,156,157,158,159,160,161,164,165,166,167,168,169,170,179,180,181,191,1444]
 const yeongrang=[40,72,177,178,192,1083,1084,1085,1087,1090,1113,1115]
 const entry=[3467,2550,2553]
 D.retiredBuildings=[...court,...wall,...yeongrang,...entry]
 for(const id of D.retiredBuildings){
  const b=D.buildings[id]
  if(b[0]!=='yes'||b[1]||b[6]||D.links.includes(id)||! /^(동명동|영랑동) /.test(b[14]))
   throw Error('법대로 외곽 재확인 '+id)
 }
}
