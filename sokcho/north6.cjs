// Only the build copy changes. See north6.md for the four street views.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,line=i=>R[i][2],head=i=>line(i).slice(0,2),tail=i=>line(i).slice(-2)
 const refs={},reserved={},merged=[86,116,125],links=[]
 if(ST.north6||String(tail(1653))!=='586.41,-2679.54'||String(head(1652))!=='499.64,-2853.48'||
    String(head(2136))!=='331.72,-1741.81'||String(tail(2353))!=='240.45,-1579.57'||
    String(line(2166).slice(4,6))!=='471.46,-2815.4'||line(2477)[4]!==497.05||
    line(2142)[0]!==264.37||line(2142)[2]!==259.9)throw Error('영랑동·동명동 접속점 재확인')
 for(const [i,lot] of [[1559,'영랑동 149-81'],[1311,'영랑동 149-2'],[3616,'동명동 559-1'],[3609,'동명동 556-7'],[1641,'영랑동 163-51']])
  if(D.buildings[i][14]!==lot)throw Error('북부 건물 외곽 확인 '+i)
 function road(name,xy,n,w){
  const id=R.length
  R.push(['secondary',name,xy,n,0,w]);links.push(id)
  return id
 }
 function setWidth(ids,w){
  for(const i of ids){
   const r=R[i]
   if(r[3]<2||w<3.5*r[3]||w>r[5])throw Error('북부 차도 폭 확인 '+i)
   reserved[i]=[r[3],r[5]];widths[i]=w
  }
 }
 function route(i,name,ids){
  const row=ST.routes[i],path=[],rr=[]
  if(row[0]!==name||row[1]||row[3])throw Error('북부 주행 경로 확인 '+i)
  for(const signed of ids){
   const a=line(Math.abs(signed)),s=Math.sign(signed),step=2*s
   let j=s>0?0:a.length-2
   // R2166 starts on the slip. Through traffic joins at the fork.
   if(signed===2166)j=6
   if(path.length&&(path.at(-2)!==a[j]||path.at(-1)!==a[j+1]))throw Error('북부 주행 단절 '+signed)
   if(!path.length)path.push(a[j],a[j+1])
   for(j+=step;j>=0&&j<a.length;j+=step){
    path.push(a[j],a[j+1]);rr.push(signed+s)
   }
  }
  row[4]=path;refs[i]=rr
 }
 // R2138–42 carry the names of side roads even where they trace the
 // four-lane main road. R2142 is digitised backwards. R2171 still uses
 // its south end, as in the existing Ureong 4-gil correction.
 const stadium=tail(1156),dongmyeong=tail(2136)
 line(2141).splice(2,0,...tail(2353))
 // Ease west between the two shop rows. Do not move B3609, its linked
 // store or the two branch anchors at x=309.07.
 const south=[327.55,-1739.31],north=[329.35,-1743]
 line(2135).splice(-2,2,...south)
 R[2137][2]=[...south,...north]
 line(2136).splice(0,2,...north,347.04,-1776.98)
 setWidth([1155,2342,1156,2131],15.8)
 setWidth([2138],15.2);setWidth([2132],14.6)
 setWidth([2139,2133,2141,2134,2140,2142,2135,2137,2136],14)
 setWidth([2219],8)
 route(159,'번영로',[1155,2342,1156,2131,2138,2132,2139,2133,2141,2134,2140,-2142,2135,2137,2136])
 // Retain the west branch without another stream on the same approach.
 route(138,'번영로',[2219])
 // The T-junction south of Yeongnang Bridge is distinct from the
 // lakeside slip (R2498). The south bus stop is B1311 on the west verge.
 const cross=[511.4,-2830],start=tail(1653),bridge=head(1652)
 const central=road('중앙로',[...start,566,-2720.5,552,-2749.5,531,-2791,...cross,...bridge],4,15.2)
 const arm=road('번영로',[...line(2166).slice(4,6),477,-2820.4,486,-2823.4,...cross],2,8)
 setWidth([1654,2497,1653,1652,2467,1651],15.2)
 line(2166).splice(2,2,480.2,-2836.12,476.4,-2830.73)
 setWidth([2498,2166],7.6)
 // Keep the west end of the alley between B1641 and B1352.
 line(2477).splice(4,2,518,-2645.05,508,-2641.35,495,-2635.05,487,-2631.45)
 route(103,'중앙로',[1654,2497,1653,central,1652,2467,1651])
 route(98,'번영로',[-arm,2166])
 for(const [x,z] of [stadium,dongmyeong,cross]){
  if(!ST.points.some(([k,u,v])=>k==='traffic_signals'&&Math.hypot(x-u,z-v)<3))
   ST.points.push(['traffic_signals',x,z,0,0])
 }
 const a=Math.atan2(-40.96,-20.41),c=Math.cos(a),s=Math.sin(a)
 function locate(d,u){return [start[0]+c*d-s*u,start[1]+s*d+c*u]}
 for(const side of [-1,1]){
  for(const d of side>0?[13,25,37,49,61,87,99,111,123,147]:[27,39,51,66,118,144]){
   ST.points.push(['avenue',...locate(d,side*8.94),a,side,'north6'])
  }
  for(const d of side>0?[19,55,93,135]:[33,79,126])ST.points.push(['lamp',...locate(d,side*9.1),a,side])
 }
 ST.points.push(['bus_stop',...locate(74,8.84),a,1])
 // Parking and occupancy are illustrative. The long aisle is left open.
 const bays=[]
 for(const u of [-15,-25])for(let j=0;j<16;j++){
  const p=[...locate(10.5+2.65*j,u),a+Math.PI/2]
  bays.push(p)
  if((3*j-u)%7<5)F.parking.push([...p,(j-u)%8])
 }
 ST.north6={refs,reserved,merged,links,stadium,dongmyeong,cross,central,arm,bridge,start,a,bays}
}
