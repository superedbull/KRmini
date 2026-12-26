// 법대로 20, 동명동 287. Only change the display copy. The 2019 building
// is one property. Two non-overlapping parts represent its different levels.
// 13 floors, 3 basements: https://soraknews.co.kr/detail.php?number=6232
// Approval and parcel: https://statnorth.kr/address/강원/속초시/동명동/287
// 2F–6F offices, 7F–13F homes: https://www.reitpia.com/board/free/photo/c_201801081558490.pdf
// https://chaniban.co.kr/route.html confirms street-level access to B105.
// Layout estimated from public mapping and the October 2026 street views
// kr7yUbdRlvXdvnWkAk9YEA and k5-zbGVPDfkwt1WRVQnBGQ. No surveyed heights.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const old=[3450,3451,3453,3454,3455,3466]
 const lots=['299-6','299-6','286-3','286-3','286-3','298-7']
 const road=D.roads[2210]
 const roofColour=ROOFS.palette.indexOf('a3aba1') // estimated grey-green
 if(roofColour<0||[ROOFS.form,ROOFS.index,F.roofs].some(a=>a.length!==D.buildings.length))
  throw Error('인트레빌하버뷰 지붕 팔레트와 건물 순서 재확인')
 if(D.harbour||old.some((k,j)=>D.buildings[k]?.[14]!=='동명동 '+lots[j])||
    old.some((k,j)=>D.buildings[k][1]||D.buildings[k][6]!== (j>=4?7:0)||D.links.includes(k))||
    road?.[1]!=='법대로'||road[2].join(',')!=='680.74,-1940.39,710.66,-2009.7'||
    D.buildings[3669]?.[14]!=='동명동 293-1'||D.buildings[2564]?.[14]!=='동명동 289-3')
  throw Error('법대로 20 부지와 원선 번호 재확인')
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 const [x,z,X,Z]=road[2],a=Math.atan2(Z-z,X-x),dx=Math.cos(a),dz=Math.sin(a)
 const xy=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const snap=n=>Math.round(n*100)/100
 function add(type,title,center,h,f,src,pts,tri,w,d,t,use){
  const id=D.buildings.length
  D.buildings.push([type,title,...center.map(snap),h,f,src,0,pts.flat().map(snap),tri,w,d,t,
   pts.length,'동명동 287',use,'2019-04-15'])
  F.roofs[id]=-1;ROOFS.index[id]=roofColour;ROOFS.form[id]=0
  return id
 }
 // Offset the straight shopfront from the road and leave clear approaches
 // at both ends. Its rear edge meets the angled western wall of the tower.
 const front=13.2,rear=22
 const at=z0=>xy((z0-z-dx*(rear+.02))/dz,rear+.02)
 const tower=add('apartments','속초 인트레빌하버뷰',[729.43,-1959.92],40.35,13,7,
  [at(-1966.5),[754,-1966.5],[754,-1955.4],[747,-1955.4],[747,-1950],at(-1950)],
  [0,1,3,1,2,3,0,3,5,3,4,5],45.15,16.5,0,'공동주택 · 오피스텔')
 const shops=add('retail','인트레빌하버뷰 법대로 상가',xy(34.5,(front+rear)/2),5.45,1,0,
  [xy(3,front),xy(66,front),xy(66,rear),xy(3,rear)],[0,1,2,0,2,3],63,8.8,a,'지하 1층 도로변 상가')
 // The September store list still says 7-Eleven at S3165. Do not assign
 // that record to the later GS25 sign or silently rewrite the store list.
 if(D.links[3167]===-1)D.links[3167]=shops
 D.harbour={tower,shops}
 return D.harbour
}
