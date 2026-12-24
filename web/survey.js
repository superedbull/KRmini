const dtShop=D.buildings.length
D.buildings[3553][1]='CGV 익산'
D.buildings.push(['retail','맥도날드 익산영등DT점',-1149,424,9.6,2,13,0,[-1162.26,414.35,-1136.26,413.65,-1135.74,433.65,-1161.74,434.35],[0,1,2,0,2,3],26,20,-.026,4,'영등동 747-8','음식점',''])
for(let i=0;i<S.length;i++)if(/맥도날드익산영등DT/.test(S[i][0]))D.links[i]=dtShop
const frontage53=[-2118.35,1900.46,-2128.1,1881.5,-2142.55,1847.75,-2166,1804,-2222.31,1724.85,-2407.2,1660.18]
for(let r of ST.routes)if(r[0]==='선화로53길'){r[4]=frontage53;r[2]=6.55}
for(let r of D.roads)if(r[1]==='선화로53길'){r[2]=frontage53;r[3]=2}
const global101=D.buildings.length
// Seonhwa-ro 53-gil 10. The provincial footprint file leaves this parcel blank.
// End floors 16/20/20 per building register summaries. Wings, offsets, parking
// and height in metres reconstructed from aerial and public exterior views.
// https://hogangnono.com/apt/dIDfc
const globalTowers=[
 ["apartments","오투그란데 글로벌카운티 101동",-2112.5,1871.5,47.8,16,9,0,[-2127.5,1862.5,-2120.1,1853.7,-2110.7,1861.9,-2109.5,1871.4,-2094.9,1868.7,-2092.7,1876.6,-2106.5,1880.4,-2108.5,1881.7,-2118.3,1883.15,-2122.0,1875.3],[3,9,8,3,7,6,6,5,4,0,2,1,2,9,3,3,6,4,9,2,0,7,3,8],36,15,-0.23,10,"마동 385","공동주택","20220128",[[0,13,[-2127.5,1862.5,-2120.1,1853.7,-2110.7,1861.9,-2109.5,1871.4,-2094.9,1868.7,-2092.7,1876.6,-2106.5,1880.4,-2108.5,1881.7,-2118.3,1883.15,-2122.0,1875.3],[3,9,8,3,7,6,6,5,4,0,2,1,2,9,3,3,6,4,9,2,0,7,3,8]],[13,16,[-2127.5,1862.5,-2120.1,1853.7,-2110.7,1861.9,-2109.5,1871.4,-2112.8,1877.7,-2122.0,1875.3],[3,5,4,5,3,2,2,1,0,5,2,0]]]],
 ["apartments","오투그란데 글로벌카운티 102동",-2128.3,1832.5,59.6,20,9,0,[-2140.75,1824.15,-2133.98,1816.87,-2125.9,1824.2,-2125.4,1827.4,-2113.9,1816.7,-2106.8,1824.3,-2118.6,1835.9,-2122.7,1837.1,-2123.75,1846.0,-2133.85,1844.72,-2132.9,1837.0,-2137.4,1835.45],[3,11,10,10,9,8,3,6,5,5,4,3,0,2,1,11,3,0,10,8,7,6,3,7,0,3,2,10,7,3],36,15,-0.23,12,"마동 385","공동주택","20220128",[[0,16,[-2140.75,1824.15,-2133.98,1816.87,-2125.9,1824.2,-2125.4,1827.4,-2113.9,1816.7,-2106.8,1824.3,-2118.6,1835.9,-2122.7,1837.1,-2123.75,1846.0,-2133.85,1844.72,-2132.9,1837.0,-2137.4,1835.45],[3,11,10,10,9,8,3,6,5,5,4,3,0,2,1,11,3,0,10,8,7,6,3,7,0,3,2,10,7,3]],[16,18,[-2140.75,1824.15,-2133.98,1816.87,-2125.9,1824.2,-2125.4,1827.4,-2113.9,1816.7,-2106.8,1824.3,-2118.6,1835.9,-2122.7,1837.1,-2132.1,1835.9,-2137.4,1835.45],[0,9,8,5,3,6,3,5,4,0,2,1,3,0,8,6,3,7,0,3,2,7,3,8]],[18,20,[-2140.75,1824.15,-2133.98,1816.87,-2125.9,1824.2,-2125.4,1827.4,-2132.1,1835.9,-2137.4,1835.45],[0,5,4,0,3,2,2,1,0,3,0,4]]]],
 ["apartments","오투그란데 글로벌카운티 103동",-2159,1782,59.6,20,9,0,[-2171.45,1773.65,-2164.68,1766.37,-2156.6,1773.7,-2156.1,1776.9,-2144.6,1766.2,-2137.5,1773.8,-2149.3,1785.4,-2153.4,1786.6,-2154.45,1795.5,-2164.55,1794.22,-2163.6,1786.5,-2168.1,1784.95],[3,11,10,10,9,8,3,6,5,5,4,3,0,2,1,11,3,0,10,8,7,6,3,7,0,3,2,10,7,3],36,15,-0.23,12,"마동 385","공동주택","20220128",[[0,16,[-2171.45,1773.65,-2164.68,1766.37,-2156.6,1773.7,-2156.1,1776.9,-2144.6,1766.2,-2137.5,1773.8,-2149.3,1785.4,-2153.4,1786.6,-2154.45,1795.5,-2164.55,1794.22,-2163.6,1786.5,-2168.1,1784.95],[3,11,10,10,9,8,3,6,5,5,4,3,0,2,1,11,3,0,10,8,7,6,3,7,0,3,2,10,7,3]],[16,17,[-2171.45,1773.65,-2164.68,1766.37,-2156.6,1773.7,-2156.1,1776.9,-2144.6,1766.2,-2137.5,1773.8,-2149.3,1785.4,-2153.4,1786.6,-2162.8,1785.4,-2168.1,1784.95],[0,9,8,5,3,6,3,5,4,0,2,1,3,0,8,6,3,7,0,3,2,7,3,8]],[17,20,[-2171.45,1773.65,-2164.68,1766.37,-2156.6,1773.7,-2156.1,1776.9,-2162.8,1785.4,-2168.1,1784.95],[0,5,4,0,3,2,2,1,0,3,0,4]]]]
]
D.buildings.push(...globalTowers)
const countyBays=[[-2142.1,1802.82,-0.5061],[-2139.8,1801.55,-0.5061],[-2137.5,1800.27,-0.5061],[-2135.2,1799.0,-0.5061],[-2132.9,1797.72,-0.5061],[-2130.6,1796.45,-0.5061],[-2147.31,1790.17,-1.0123],[-2145.91,1787.94,-1.0123],[-2144.52,1785.71,-1.0123],[-2131.0,1785.7,1.0821],[-2129.77,1788.02,1.0821],[-2128.53,1790.34,1.0821],[-2127.3,1792.67,1.0821],[-2126.06,1794.99,1.0821],[-2109.65,1848.05,1.0297],[-2108.29,1850.31,1.0297],[-2106.94,1852.56,1.0297],[-2105.58,1854.82,1.0297],[-2104.23,1857.07,1.0297],[-2117.0,1850.0,-0.5411],[-2134.0,1812.4,-0.4712],[-2131.66,1811.21,-0.4712],[-2129.31,1810.01,-0.4712],[-2126.97,1808.82,-0.4712],[-2124.63,1807.62,-0.4712]]
const countyDrives=[[-2166,1804,-2156,1799.4,-2151.7,1800.2,-2145,1809.9,-2139,1807.9,-2123.6,1800.6],[-2151.7,1800.2,-2143,1795.5,-2136.3,1783.8],[-2123.6,1800.6,-2119.9,1802.3,-2112.2,1811],[-2104,1826,-2109,1831.7,-2117.7,1839.5,-2114.2,1846],[-2109,1831.7,-2103,1842,-2101,1846.4]]
for(let j of OBS.clearPoints.slice().reverse())ST.points.splice(j,1)
D.paths5.push(...OBS.paths)
F.lanes.push(...OBS.lanes,...countyDrives)
for(let [a,idx] of [[F.parking,OBS.clearCars],[F.bays,OBS.clearBays],[TREES,OBS.clearTrees]])for(let i of [...idx].reverse())a.splice(i,1)
// Leave clearance at the west gable of Grand Town 101, where a generated crown cut through the wall.
for(const tree of TREES)if(Math.hypot(tree[0]+653.18,tree[1]-138.23)<.12)tree[2]=.99
// Use the centreline tags only on the portion they describe.
// Only an approved, whole-link width can override the fallback.
// Reject stale matches when the source centreline changes.
const widthReviews=new Map()
function roadKey(k,name,a){return [k,name,a.length,a[0],a[1],a.at(-2),a.at(-1)].join('|')}
if(typeof REVIEWED!=='undefined')for(const q of REVIEWED){
 const road=D.roads[q.id]
 if(!road||q.key!==roadKey(...road)||!q.source||!q.date||!q.approved||
    !Number.isFinite(q.width)||q.width<1||q.width>65||widthReviews.has(road[2]))
    throw Error('Unreviewed or stale road survey '+q.id)
 widthReviews.set(road[2],q.width)
}
function widthOf(k,name,a,n,one){
 if(widthReviews.has(a))return widthReviews.get(a)
 if(name==='하나로'&&k==='tertiary'&&!one)return 26.4
 if(name==='약촌로'&&k==='residential'&&a.at(-1)<395)return 12.8
 if(k==='residential'&&name==='부송1로'&&a.length>16)return 12.8
 if(name==='무왕로25길')return 7.2
 if(/path|footway|pedestrian|steps|cycleway/.test(k))return k==='cycleway'?2.55:k==='footway'?1.86:1.62
 return n>0?n*3.3:({secondary:one?10.8:19.8,tertiary:one?7.8:13.2,unclassified:5.45,tertiary_link:4.6,service:3.53,residential:5.68,living_street:4.02,stream:5,track:2.9}[k]||4)
}
function addConvenience(){
 const used=new Set(Object.values(F.shops).flatMap(r=>r?.map(v=>v[2])||[]))
 for(let id=0;id<S.length;id++){
  const t=S[id]
  if(t[4]!=='편의점'||used.has(id))continue
  const [x,z]=loc(t[9],t[10])
  let idx=-1,best=95
  D.buildings.forEach((b,i)=>{
   if(b[14]!==t[6]||b[4]<2.35||b[0]==='apartments'||!(/상가/.test(b[1])||/retail|commercial/.test(b[0])||i===D.links[id]&&b[0]==='yes'&&!b[1]))return
   let r=hypot(x-b[2],z-b[3])
   if(r<best){best=r;idx=i}
  })
  if(idx<0)continue
  let b=D.buildings[idx],a=b[8],face=Array.from({length:b[13]},(_,j)=>[a[j*2],0,a[j*2+1]]),side=-1,score=-Infinity
  for(let j=0;j<b[13];j++){
   let e=sectionOf(face,j)
   if(e.l<3)continue
   let k=0
   for(let r of routes)if(!r.walk){
    let [u,d]=nearestAlong(r,e.x,e.z)
    if(d>50)continue
    let [X,Z]=along(r,u)
    k=max(k,((X-e.x)*e.dz-(Z-e.z)*e.dx)/(d+.01)*60-d*.53)
   }
   k+=min(e.l,10)-hypot(x-e.x,z-e.z)*.14
   if(k>score){score=k;side=j}
  }
  if(side>=0){
   let slots=F.shops[idx]??=[]
   slots.push([side,1,id]);D.links[id]=idx
  }
 }
}

// Estimated superstructure above the access lane between the university wings.
// Only the two abutments occupy the ground plane.
const linkPiers=[[-2360.73,-407.7,-2358.24,-407.84,-2358.12,-405.6,-2360.61,-405.47],[-2359.99,-388.1,-2357.44,-388.23,-2357.31,-385.79,-2359.86,-385.66]]
// Survey identity comes from the source geometry, before legacy display transforms.
const roofOrigins=new WeakMap(D.buildings.filter(b=>b[0]==='apartments').map(b=>[b,[b[2],b[3]]]))
// U-shaped Unam 101: set back the ends of its two return wings only.
for(let j of [0,1,4,5]){
 const b=D.buildings[9344]
 b[8][2*j]-=2.58;b[8][2*j+1]-=15.64
}
D.buildings[9344][3]-=3.5
// Keep local transforms separate from the source survey. Carry every section,
// facade edge, sign and roof fitting with its own building.
const originalCentres=new Map(D.buildings.map((b,i)=>[b[2]+','+b[3],i]))
if(typeof SETBACKS!=='undefined')for(let [i,[u,v,w,d]] of Object.entries(SETBACKS)){
 // 2026-12 pilot: 655-1 has IoU 0.9996 with the original provincial SHP.
 // Preserve its registered outline. Do not displace streets to fit a facade.
 if(i==='7334'&&D.buildings[i][14]==='어양동 655-1')continue
 let b=D.buildings[i],x=b[2],z=b[3],c=Math.cos(b[12]),s=Math.sin(b[12])
 function adjust(a){
  for(let k=0;k<a.length;k+=2){
   const X=a[k]-x,Z=a[k+1]-z,r=(c*X+s*Z)*w,t=(c*Z-s*X)*d
   a[k]=x+u+c*r-s*t;a[k+1]=z+v+s*r+c*t
  }
 }
 adjust(b[8]);for(const part of b[17]||[])adjust(part[2])
 b[2]+=u;b[3]+=v;b[10]*=w;b[11]*=d
}

// The three hospital parcels have several wings recorded under one address.
// Replace generic heights only on the unclassified structures.
for(const [i,name,h,f] of [
 [2311,'익산병원',28.2,7],[2312,'익산병원',25.2,6],[2313,'익산병원',31.6,8],
 [2443,'원광대학교병원 병동1관',39.8,10],[2460,'원광대학교병원 외래1관',19.6,4],
 [2461,'원광대학교병원 외래2관',21.5,5],[2466,'원광대학교병원 연결통로',8.6,2]
]){
 const b=D.buildings[i]
 b[0]='hospital';b[1]=name;b[4]=h;b[5]=f
}
for(const [id,name] of [[2460,'원광대학교병원'],[2313,'익산병원'],[2316,'익산시보건소']]){
 const b=D.buildings[id],p=D.labels.find(t=>t[0]===name)
 if(p)p.splice(1,2,b[2],b[3]);else D.labels.push([name,b[2],b[3],'hospital'])
}

// Busong-ro frontage, south to north. The 2024 road panorama predates
// the coffee shop. Its location follows the 2026 POI, its envelope is estimated.
const sbBusong=D.buildings.length
function atOn(u,d){return [412.42+.1484*u+.98893*d,700.64+.98893*u-.1484*d]}
function cafePlan(name,lot,x,z,w,d,a,h,f){
 const points=[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([u,v])=>[x+Math.cos(a)*u*w/2-Math.sin(a)*v*d/2,z+Math.sin(a)*u*w/2+Math.cos(a)*v*d/2])
 return ['retail',name,x,z,h,f,10,0,points,[1,3,2,3,1,0],Math.max(w,d),Math.min(w,d),a+(w<d?Math.PI/2:0),4,lot,'','']
}
D.buildings.push(cafePlan('스타벅스 익산부송점','부송동 1066-4',456.6,749.8,13.2,20.55,-.149,9.48,2))
D.links[695]=sbBusong
for(let [id,name,h,f] of [[11487,'온마트',10.86,2],[11505,'온마트 식품관',8.35,1],[11504,'샤브20 익산부송점',10.65,2],[11518,'스타벅스 익산어양점',10.25,2],[11492,'스타벅스 익산영등DT점',12.31,3]]){
 const b=D.buildings[id]
 b[0]='retail';b[1]=name;b[4]=h;b[5]=f
}
D.buildings[11505][14]='부송동 1066-1'
const shopCourt=[],cafeCourt=[]
for(let row of [27.42,32.69]){
 for(let k=-15;k<=13;k++){
  if(k>=-4&&k<=-2||k===9)continue
  shopCourt.push([...atOn(k*2.62,row),1.422])
 }
}
for(let k=0;k<8;k++)cafeCourt.push([-521.6+.389*k,-292.25+2.596*k,1.422])
for(let [j,bay] of [...shopCourt,...cafeCourt].entries()){
 const [x,z,a]=bay
 F.bays.push(bay)
 if((j*7)%11<7)F.parking.push([x,z,a+(j%2?1:-1)*Math.PI/2,[0,5,1,6,8,2,0,13,11][j%9]])
}

// Expansion is appended AFTER cadastral overrides so IDs of every original
// building, observation and shop stay stable.
const coreCount=D.buildings.length
const retiredParts=new Set(typeof SOUTH==='undefined'?[]:SOUTH.hidden)
if(D.buildings[6053]?.[1]==='영등3차제일아파트 501,512-516동')D.buildings[6053][1]='영등3차제일아파트 501동'
const western=typeof WEST==='undefined'?null:WEST
const westEdge=western?western.west:typeof SOUTH==='undefined'?-D.w:SOUTH.west
const southEdge=typeof SOUTH==='undefined'?D.h:SOUTH.south
const westTop=western?western.upper:typeof SOUTH==='undefined'?-D.h:SOUTH.upper
const southRight=typeof SOUTH==='undefined'?D.w:western&&typeof riverSource!=='undefined'?-530:SOUTH.east
const perimeter=[[-D.w,-D.h],[D.w,-D.h],[D.w,D.h],[southRight,D.h],[southRight,southEdge],[westEdge,southEdge],[westEdge,westTop],[-D.w,westTop]]
function inIksan(x,z){
 return x>=westEdge&&z>=-D.h&&x<=D.w&&z<=southEdge&&(x>=-D.w||z>=westTop)&&(z<=D.h||x<=southRight)
}
function clampIksan(x,z,m=0){
 x=Math.max(westEdge+m,Math.min(D.w-m,x));z=Math.max(-D.h+m,Math.min(southEdge-m,z))
 if(x< -D.w+m&&z<westTop+m){if(-D.w-x<westTop-z)x=-D.w+m;else z=westTop+m}
 if(x>southRight-m&&z>D.h-m){if(x-southRight<z-D.h)x=southRight-m;else z=D.h-m}
 return [x,z]
}
if(typeof SOUTH!=='undefined'){
 const {cols,m,dem,buildings,roads,shops}=SOUTH
 let n=D.n+cols,all=new Int16Array(n*m)
 for(let j=0;j<D.m;j++){
  all.set(dem.slice(j*cols,(j+1)*cols),j*n)
  all.set(D.dem.slice(j*D.n,(j+1)*D.n),j*n+cols)
 }
 all.set(dem.slice(cols*D.m),D.m*n)
 D.start[0]-=cols*D.step[0]
 D.dem=all;D.n=n;D.m=m
 for(const [i,b] of Object.entries(SOUTH.replace))D.buildings[i]=b
 for(let b of buildings)D.buildings.push(b)
 for(const [target,items] of [[TREES,SOUTH.trees],[ST.routes,SOUTH.routes],[ST.points,SOUTH.points],[F.bays,SOUTH.bays],[F.parking,SOUTH.parking]])for(const row of items)target.push(row)
 for(let a of roads)D.roads.push(a)
 for(let [id,j,fl,row] of shops){
  let i=id<0?-1-id:coreCount+id
  ;(F.shops[i]??=[]).push([j,fl,S.length]);D.links[S.length]=i;S.push(row)
 }
}

// Dongseo-ro 467 / 467-1. Floor counts from public property records.
// Roof silhouettes estimated from a resident's aerial image, fitted at 7 ties.
// Heights are estimated; the two shapes are missing from the 2026-12-09 SHP.
const sparkID=D.buildings.length
D.buildings.push(...[["officetel", "에스파크", -44.43, 1047.15, 19.8, 6, 6, 6, [-62.2, 1033.5, -50.65, 1034.3, -51.4, 1044.35, -36.3, 1045.5, -35.52, 1034.6, -24.94, 1035.45, -26.74, 1058.5, -63.76, 1055.6], [3, 5, 4, 2, 1, 0, 5, 3, 6, 2, 0, 7, 2, 6, 3, 6, 2, 7], 37, 23, 0.075, 8, "어양동 511-11", "업무시설(오피스텔)", ""], ["officetel", "에스파크센텀", -37.0, 1087.08, 43.5, 14, 6, 14, [-48.3, 1082.7, -45.1, 1082.87, -44.72, 1075.8, -25.9, 1076.82, -27.02, 1097.76, -49.04, 1096.56], [1, 5, 4, 1, 3, 2, 5, 1, 0, 3, 1, 4], 22, 21, 0.054, 6, "어양동 511-41", "업무시설(오피스텔)", ""]])
for(let j=0;j<S.length;j++)if(S[j][5]==='동서로 467'&&D.links[j]<0)D.links[j]=sparkID
const westCourt=[],sparkCourt=[]
function parkingRow(bays,x,z,a,n,used){
 for(let j=0;j<n;j++){
  const X=x+2.61*j*Math.cos(a),Z=z+2.61*j*Math.sin(a)
  bays.push([X,Z,a]);F.bays.push([X,Z,a])
  if(used.includes(j))F.parking.push([X,Z,a+Math.PI*(j%2?.5:-.5),[0,5,1,11,7,8][j%6]])
 }
}
parkingRow(westCourt,-1107.8,306,1.538,16,[3,8,12])
parkingRow(westCourt,-1095.3,305.6,1.538,16,[0,2,3,11])
parkingRow(westCourt,-1082.1,305.2,1.538,13,[4,9])
parkingRow(sparkCourt,-57,1026.3,.077,10,[0,1,2,4,6,9])
parkingRow(sparkCourt,-42,1064,.065,7,[0,1,4,6])
parkingRow(sparkCourt,-42.3,1071.3,.065,7,[1,2,3,4,5])
