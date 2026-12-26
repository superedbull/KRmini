// Daepo reservoir · Nonggongdanji 1-gil. Coordinates are display estimates.
// The motorway stays physically distinct from the road below. See fact7.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,curve=R[1717][2],bang=R[1765][2],forest=R[139][2]
 const j=bang.slice(0,2),fork=forest.slice(0,2),side=R[1729][2].slice(0,2),signal=[110.24,3126.39]
 if(ST.fact7||String(j)!=='877.68,2598.25'||String(fork)!=='848.91,2614.3'||
    String(side)!=='370.34,3030.12'||String(curve.slice(-4))!=='1055.3,2526.98,901.21,2611.4'||
    R[668][0]!=='motorway'||String(R[668][2].slice(20,24))!=='178.55,3097.52,154.4,3015.45'||
    !R[678][2].includes(signal[0])||ST.routes[134][0]!=='농공단지1길'||ST.routes[156][0]!=='방축길'||
    String(ST.routes[192][4])!=='1055.13,2273.39,1055.54,2460.28'||
    D.buildings[18705][14]!=='대포동 947-15'||D.buildings[18781][14]!=='대포동 992-9')
  throw Error('대포소류지 및 도문동 상하 교차부 재확인')
 const links=[],refs={},push=(n,a,l,w)=>{
  const id=R.length
  links.push(id);R.push(['tertiary',n,a,l,0,w])
  return id
 }
 // Preserve the northern three lanes. Split off the southern factory row
 // and use the bend by the grey shed rather than cutting across its lot.
 const entrance=curve.splice(-2)
 curve.splice(4,0,1055.54,2460.28)
 // The 978-2 factory wall is inside the 15 m source envelope. Preserve
 // its registered footprint and the approach at either end of the block.
 curve.splice(2,0,1052.2,2202.1,1052.2,2229.3,...R[1753][2].slice(0,2),...R[1752][2].slice(-2))
 const north=push('농공단지1길',curve,3,15),south=1717
 widths[north]=10.8; widths[south]=8.4
 R[south]=['tertiary','농공단지1길',[...curve.slice(-2),981,2565.51,942,2586.02,...entrance],2,0,15]
 const elbow=push('농공단지1길',[...entrance,895.6,2612.49,890.22,2611.23,885.92,2608.32,...j],2,8.4)
 widths[1765]=8.4
 const mouth=push('떡밭재로1길',[...j,...fork],2,10.8)
 const dam=push('떡밭재로1길',[...fork,812,2645,770.6,2671.22,748.2,2682.4,
  723.14,2692.82,682,2709.47,662.35,2720.16,646.88,2732.7,632.27,2752.45,
  602.1,2791.8,566.7,2843.9,559.86,2862.41,552.23,2883,542.67,2925.22,
  535.12,2948.35,522.88,2968.11,505.76,2985.12,484.33,2998.32,462,3007.2,
  429.18,3015.33,...side],2,7.2)
 const lower=push('떡밭재로1길',[...side,325.64,3037.24,282.1,3045.56,252.11,3054.26,227.35,3064.9,
  200.72,3078.75,156.03,3103.97,140.21,3112.2,...signal],2,7.2)
 const connect=(id,segs)=>{
  const line=[],tags=[]
  for(const [r,a=R[r][2]] of segs){
   if(line.length&&String(line.slice(-2))!==String(a.slice(0,2)))throw Error('대포소류지 단절')
   line.push(...a.slice(line.length?2:0))
   for(let i=2;i<a.length;i+=2)tags.push(r+1)
  }
  ST.routes[id][4]=line;refs[id]=tags
 }
 connect(192,[[north,curve.slice(6,-2)]])
 connect(134,[[north,curve.slice(-4)],[south],[elbow],[1765]])
 const vehicle=ST.routes.length
 ST.routes.push(['떡밭재로1길',false,7.2,0,[]])
 connect(vehicle,[[mouth],[dam],[lower]])
 ST.points.push(['traffic_signals',...signal,0,0])
 ST.fact7={links,refs,merged:[156],vehicle,j,fork,signal,north,south,elbow,mouth,dam,lower}
}
