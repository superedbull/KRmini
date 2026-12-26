// Display copy only. North end is the signal at 청대마을길, south end
// the approach to 삼성쉐르빌. Naver May 2024: wydvILDMvhFqNtnJyK5eUQ.
// The city's 35 m road reserve includes verges. The 23.4 m asphalt width,
// intermediate alignment and planting intervals are estimates from the view.
'use strict'
module.exports=(D,ST,widths)=>{
 const north=D.roads[843],south=D.roads[804],route=ST.routes[66]
 if(D.cheongdaeRoad!=null||[north,south].some(r=>r?.[1]!=='청대로'||r[3]!==6||r[4])||
    route?.[0]!=='청대로'||route[1]||route[3])throw Error('청대로 차로와 경로 번호 확인')
 const a=north[2].slice(-2),b=south[2].slice(0,2)
 if(a[0]!==-965.39||a[1]!==692.98||b[0]!==-880.58||b[1]!==844.94||
    b.some((v,k)=>route[4][k]!==v))throw Error('청대로 설악빌리지 앞 접속점 확인')
 const id=D.roads.length
 D.cheongdaeRoad=id
 D.roads.push(['secondary','청대로',[...a,...b],6,0,35])
 widths[id]=23.4
 // Keep the original route IDs, including 122 which turns towards 대명타워.
 // Compute laneRefs from these same working copies after this step.
 route[4].unshift(...a)
 const x=b[0]-a[0],z=b[1]-a[1],len=Math.hypot(x,z),angle=Math.atan2(z,x)
 // Leave both crossing approaches and the east bus stop unobstructed.
 for(const side of [-1,1])for(let d=37;d<=len-39;d+=9.6){
  const u=side*12.91
  ST.points.push(['avenue',a[0]+(x*d-z*u)/len,a[1]+(z*d+x*u)/len,angle,side,'cheongdae'])
 }
 return id
}
