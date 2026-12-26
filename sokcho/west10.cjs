// Gyodong 10. Work on the generated model, never the source parcels.
// Registration, clearance limits and dated references in west10.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,B=D.buildings,reserved={},shifts=[]
 if(ST.west10||R[1354][2][0]!==-542.72||R[1343][2][0]!==-353.63||
    R[1321][2][0]!==-432.41||R[1574][2].length!==4)throw Error('교동 골목 원선 확인')
 for(const [i,raw,w] of [[1191,6,4.8],[1317,8,6.4],[1354,5.9,4],
  [1321,9.3,6.6],[1391,7.4,4.6],[1437,7.4,4.6],[1566,7.4,4.6],
  [1138,19.5,12.4],[1139,19.5,12.4],[1574,19.5,12.4],[1411,19.5,14.4],[1343,8,3.9]]){
  const n=R[i][3]
  if(widths[i]!=null||R[i][5]!==raw||!n||w<3*n)throw Error('교동 골목 차도 폭 확인 '+i)
  widths[i]=w;reserved[i]=[n,raw]
 }
 const round=x=>Math.round(x*100)/100
 function register(i,lot,dx,dz,angle=0){
  const b=B[i],x=b[2],z=b[3]
  if(b[14]!==lot||D.links.includes(i))throw Error('교동 골목 건물 재확인 '+i)
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let j=0;j<b[8].length;j+=2){
   const u=b[8][j]-x,v=b[8][j+1]-z
   b[8][j]=round(x+dx+u*c-v*s)
   b[8][j+1]=round(z+dz+u*s+v*c)
  }
  b[2]=round(x+dx);b[3]=round(z+dz);b[12]+=angle
  shifts.push([i,lot,dx,dz,angle])
 }
 const local=(i,pairs)=>{
  const [x,z,X,Z]=R[i][2],d=Math.hypot(X-x,Z-z),c=(X-x)/d,s=(Z-z)/d
  return pairs.flatMap(([u,v])=>[round(x+u*c-v*s),round(z+u*s+v*c)])
 }
 R[1321][2].splice(2,4,...local(1321,[[8,-1.48],[32,-1.2],[55,-.35]]))
 R[1354][2].splice(2,0,...local(1354,[[9,-1.3],[18,-1.25],[31,.8],[42,.32],[52,0]]))
 register(9044,'교동 654-61',-1.4,-2.4,-.075)
 register(9049,'교동 654-27',1.1,1.65,-.36)
 register(10789,'교동 654-83',.45,.7)
 const entry=R[1574][2].slice(-2)
 const localLine=local(1343,[[7,3.3],[16,3],[24,1.75],[34,1.42],[45,1.4],[56,.7],[66,0],[74,1.16],[85,1.76],[96,1.46]])
 R[1343][2]=[...entry,...localLine,...R[1343][2].slice(-2)]
 if(ST.routes){
  const trip=ST.routes[205]
  if(trip[0]!=='중앙로40번길'||trip[4][0]!==-353.63)throw Error('중앙로40번길 차량 경로 확인')
  trip[4]=R[1343][2].slice()
  trip[2]=widths[1343]
 }
 ST.west10={reserved,shifts,entry}
}
