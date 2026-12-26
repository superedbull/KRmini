// 청대로 210, 조양동 1582. In-memory additions only, preserving the original IDs.
// Naver map/satellite https://map.naver.com/p?c=14313213.59,4606018.06,17.00,0,0,0,dh
// 2026-12-26 review. Registration summary https://juso.zzxxccvv.com/a/강원/속초시/청대로/210
// and https://aptgin.com/home/popup/pp_danji/apt/am24189em1575 (6 towers, 29 levels).
// Floor counts follow the building register summary rather than visible window
// rows. The relative heights, wing outlines and access widths are estimates.
'use strict'
const round=v=>Math.round(v*100)/100
// Map centre (-632,777), ~2.129 px/m. Registered against the 759/786 crossing
// at (275,101), the west entrance on 750 at (162,286) and the parking row.
const point=(u,v)=>[round(-632+(u-254)/2.129),round(777+(v-305)/2.129)]
function tower(no,levels,u,v,r,arms){
 const [x,z]=point(u,v),pts=[],tri=[]
 const rad=Math.PI/180
 // Each arm has a flush end and shares its inside corners with its neighbours.
 // Exterior winding is positive in (x,z), roof triangles face up in (x,y,z).
 for(let j=0;j<arms.length;j++){
  const [deg,length]=arms[j],a=deg*rad,c=Math.cos(a),s=Math.sin(a)
  const next=(arms[j+1]?.[0]??arms[0][0]+360)*rad
  const mid=(a+next)/2,dist=r/Math.sin((next-a)/2)
  for(const side of [-1,1])pts.push(round(x+c*length-s*side*r),round(z+s*length+c*side*r))
  pts.push(round(x+Math.cos(mid)*dist),round(z+Math.sin(mid)*dist))
 }
 const n=pts.length/2
 let span=0,area=0
 for(let j=0;j<n;j++){
  const k=(j+1)%n,dx=pts[2*j]-x,dz=pts[2*j+1]-z
  const cross=dx*(pts[2*k+1]-z)-dz*(pts[2*k]-x)
  if(cross<=0)throw Error('효성해링턴 외곽 방향 확인')
  area+=cross/2
  for(let p=0;p<j;p++)span=Math.max(span,Math.hypot(pts[2*p]-pts[2*j],pts[2*p+1]-pts[2*j+1]))
  tri.push(n,k,j)
 }
 pts.push(x,z) // Interior vertex for the roof fan, outside the n wall vertices.
 return ['apartments','속초조양동효성해링턴플레이스 '+no+'동',x,z,
  round(80.5*levels/29),levels,9,0,pts,tri,round(span),round(area/span),
  arms[1][0]*rad,n,'조양동 1582','공동주택','2019-08-12']
}
module.exports=(D,ST,widths,F,ROOFS)=>{
 const old=[14563,14564,14596],obsolete=[243,283,387,751,753,755,758]
 if(D.harrington||D.buildings.some(b=>b[14]==='조양동 1582')||
    old.some((id,j)=>D.buildings[id]?.[14]!==('조양동 623-'+(j?1:7))||D.links.includes(id))||
    obsolete.some((id,j)=>D.roads[id]?.[2][0]!==[-654.82,-667.05,-654.82,-671.57,-552.44,-545.18,-582.28][j])||
    D.roads[750][2][0]!==-725.14||D.roads[833][2][2]!==-509||
    [ROOFS.index,ROOFS.form,F.roofs].some(a=>a.length!==D.buildings.length))
  throw Error('조양동 1582 단지 원자료 및 지붕 인덱스 확인')
 const ids=[],roads=[],roofColour=ROOFS.palette.indexOf('99a298')
 if(roofColour<0)throw Error('효성해링턴 추정 지붕색 확인')
 // Angles clockwise from east. The smaller two-wing 106 is anchored by
 // its west end, keeping the 354 px north-south entrance aisle unobstructed.
 const corner=[[43,15],[183,36],[273,34]]
 for(const b of [
  tower(101,21,46,550,5.1,[[44,13],[158,23],[293,29]]),
  tower(102,29,173,574,5.6,[[44,17],[158,35],[293,36]]),
  tower(103,25,174,420,5.4,corner),
  tower(104,22,312,423,5.4,corner),
  tower(105,28,302,267,5.6,corner),
  tower(106,22,424,282,5.3,[[43,11],[183,28]])
 ]){
  ids.push(D.buildings.length)
  D.buildings.push(b)
  // Estimated grey-green finish from the existing palette, not an aerial sample.
  ROOFS.index.push(roofColour);ROOFS.form.push(0);F.roofs.push(-1)
 }
 ;(D.retiredBuildings??=[]).push(...old)
 ;(D.retiredRoads??=[]).push(...obsolete)
 // Interpolate on the actual perimeter roads, preserving their vertex lists.
 function entrance(id,i,y){
  const [x,z,X,Z]=D.roads[id][2].slice(i*2,i*2+4)
  const v=point(0,y)[1],t=(v-z)/(Z-z)
  if(!(t>0&&t<1))throw Error('효성해링턴 진입로 확인')
  return [x+(X-x)*t,v]
 }
 const west=entrance(750,0,286),east=entrance(833,1,410)
 function add(w,...nodes){
  const id=D.roads.length
  roads.push(id)
  D.roads.push(['service','',nodes.flat(),0,0,w])
 }
 const a=point(207,316),b=point(269,316),c=point(354,316),d=point(354,410)
 add(6.2,west,a,b,c)
 add(5.35,a,point(204,385),point(262,390),b)
 add(6.5,east,d,c,point(354,249))
 // South parking aisle seen behind 101/102. Round the estimated corner
 // beside 104 to reach the east entrance. No through road to 청대로.
 const parking=[point(50,466),point(300,466)]
 add(5.6,...parking,point(338,466),point(350,459),point(354,448),d)
 // Illustrative stalls on the south edge only, clear of tower returns and
 // the entrance bend. They are not a count of the estate's parking spaces.
 for(let j=0;j<42;j++){
  if([8,9,21,22,33,34].includes(j))continue
  const x=round(parking[0][0]+3.2+2.6*j),z=round(parking[0][1]+5.38)
  F.bays.push([x,z,0])
  if((j*13)%17<10)F.parking.push([x,z,j%3?Math.PI/2:-Math.PI/2,[0,1,4,6,7,8,12,10][j%8]])
 }
 D.harrington={ids,roads,parking,west,east}
 return D.harrington
}
