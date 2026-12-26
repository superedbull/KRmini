// Jungang-ro / Beorikkae-gil. Keep the original four through lanes.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const r=D.roads,a=r[1648][2],b=r[1647][2],cross=b.slice(0,2)
 if(ST.border6||String(a.slice(-2))!=='-423.24,-4018.15'||String(cross)!=='-448.81,-4044.3'||
    r[1647][5]!==24||r[1648][5]!==24||ST.routes[11][0]!=='중앙로'||String(r[1693][2].slice(-2))!==String(cross))
  throw Error('중앙로 시계 원선 재확인')
 const links=[r.length],id=r.length
 widths[1647]=widths[1648]=18.4
 r.push(['secondary','중앙로',[...a.slice(-2),...cross],4,0,18.4])
 ST.routes[11][4]=[...a,...b]
 const refs={11:[...Array(a.length/2-1).fill(1649),id+1,1648]}
 // The source has no footprints at this edge of the model. Keep this
 // observed convenience store independent of the business register.
 const shop=D.buildings.length
 const x=-481.2,z=-4041.6,t=.762,c=Math.cos(t),s=Math.sin(t)
 const face=[[-7,-4.6],[7,-4.6],[7,4.6],[-7,4.6]].flatMap(([u,v])=>[x+u*c-v*s,z+u*s+v*c])
 if(D.buildings.some(b=>Math.hypot(b[2]-x,b[3]-z)<27))throw Error('버리깨길 서쪽 건물 중복 확인')
 D.buildings.push(['retail','CU',x,z,4.75,1,0,0,face,[0,3,1,3,2,1],14,9.2,t,4,'용촌길 입구','편의점',''])
 ROOFS.form.push(0);ROOFS.index.push(ROOFS.palette.indexOf('a3aba1'));F.roofs.push(-1)
 ST.border6={links,cross,refs,shop}
}
