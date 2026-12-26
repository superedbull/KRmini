// Sokcho beach car parks, build copy only. Orientation and limits in beach8.md.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const R=D.roads,xy=i=>R[i][2],end=i=>xy(i).slice(-2),start=i=>xy(i).slice(0,2)
 const error=()=>{throw Error('해수욕장 주차장 입구·원선·상가 대장 재확인')}
 if(ST.beach8||String(xy(1877).slice(4,8))!=='1517.17,483.56,1524.06,471.31'||
    String(ST.routes[83][4].slice(0,4))!=='1517.17,483.56,1524.06,471.31'||
    String(end(1852))!=='1520.46,503.02'||String(end(1824))!==String(end(1852))||
    String(xy(1858).slice(4,8))!=='1457.2,390.29,1495.35,455.9'||String(start(1872))!==String(end(99))||
    String(xy(1904))!=='1453.69,390.86,1457.2,390.29'||String(start(1904))!==String(end(1872))||
    [1872,1904].some(i=>R[i][3]!==1||R[i][5]!==53||widths[i]!=null)||
    D.buildings[15888][14]!=='조양동 1442-11'||D.links[5660]!==15888||
    D.buildings[13573][14]!=='조양동 1450-104'||D.buildings[15879][14]!=='조양동 1464-5'||
    F.parking.some(([x,z])=>x>1450&&x<1530&&z>415&&z<570))error()
 const round=x=>+x.toFixed(3)
 const frame=([x,z],a)=>(u,v)=>[round(x+u*Math.cos(a)-v*Math.sin(a)),round(z+u*Math.sin(a)+v*Math.cos(a))]
 function split(i,j,t){
  const line=xy(i),point=[0,1].map(k=>round(line[j+k]+t*(line[j+2+k]-line[j+k])))
  line.splice(j+2,0,...point)
  return point
 }
 const links=[],reserved={}
 function access(w,...points){
  const id=R.length
  R.push(['service','',points.flat(),1,0,w])
  links.push(id)
  return id
 }
 // The nominal 53 m covers the park frontage. A single narrow exit
 // passes SOUTH of the restaurant and shared access ramp.
 for(const i of [1872,1904]){reserved[i]=R[i].slice(3);widths[i]=5.7}
 const fork=[1421,399.5]
 R[1872][2]=[...start(1872),1400.4,420.3,1395.7,410.1,1397.1,406.9,1400.8,405.35,
  1411.6,404.1,...fork,1438.8,389.6,1445.45,386.8,1448.3,387.7,...start(1904)]
 // Split the existing lines in place. The hotel, toilets and shop
 // entrances do not move, and none of the six neighbouring lots is hidden.
 const first=split(1852,2,.701),second=split(1852,4,.105),east=split(1858,6,.81),exit=split(1824,14,.062)
 // Clear the base of Sokcho Eye without changing the entrance crossing.
 // The north-side bend and traffic must share the same control point.
 xy(1858).splice(4,0,1437.80,355.16)
 xy(1877).splice(6,2,1521.21,469.04)
 ST.routes[83][4].splice(2,2,1521.21,469.04)
 const a=-.091,b=.977,p=frame(first,a),q=frame(second,b)
 const corner=p(0,-25),turn=p(-40,-94)
 const arch=access(7.4,first,p(0,-11),corner)
 const west=access(5.6,corner,p(-5.9,-27),p(-41.1,-84),turn,p(-39,-101),fork)
 const front=access(5.8,corner,p(28,-25),east)
 const mouth=q(15,0),elbow=q(28,-3.8),back=q(91,-3.8),spur=q(110,-19.6),hotel=q(124,-35.45)
 const entry=access(7.6,second,mouth,q(23,0),elbow)
 const outer=access(5.5,elbow,back,q(97,-7),q(107,-16),spur)
 const inner=access(5.5,elbow,q(17,-3.8),q(24,-19.6),q(31,-33),q(35,-35.45),q(117,-35.45),hotel)
 const aisle=access(5.5,q(24,-19.6),spur,q(111,-27),q(117,-35.45))
 const run=access(5.6,hotel,exit)
 // Build a deterministic selection of visible bays. There is no claim
 // about actual capacity, vacancies or the present operating conditions.
 const bays=[],special=[],cars=[],pi=Math.PI
 function row(f,u,v,n,step,angle,skip=[],accessible=false){
  for(let k=0;k<n;k++){
   const point=f(u+k*step,v),pose=[...point,angle],i=bays.length
   bays.push(pose)
   if(accessible)special.push(i)
   if(skip.includes(k)||accessible||((i*37+Math.floor(i/9)*13)%23)>11)continue
   const car=[...point,angle+(i%3?0:pi),[0,1,11,7,8,2,5,12,1,6,0][i%11]]
   F.parking.push(car);cars.push(i)
  }
 }
 // Four double banks, a shorter blue accessible row, and the detached
 // diagonal set across the centre aisle in the north car park.
 for(let j=0;j<4;j++){
  const u=-34.5+j*8.7,v=-92+j*16
  row(p,u,v-2.55,13,2.68,a-pi/2)
  row(p,u,v+2.55,13,2.68,a+pi/2)
 }
 row(p,3.4,-32,8,3.65,a+pi/2,[],true)
 const e=frame([1486.4,421.6],-.527)
 for(const z of [0,16.5,33]){
  row(e,0,z,6,2.68,-pi/2-.527)
  row(e,0,z+5.12,6,2.68,pi/2-.527)
 }
 // Keep trunks outside the western aisle. These use the common tree batch.
 const trees=Array.from({length:7},(_,i)=>p(-47.9+i*4.3,-85+i*7))
 for(const pt of trees)ST.points.push(['avenue',...pt,1.021,1,'beach8'])
 // Long bays south of Haeoreum-ro are perpendicular to three aisles.
 // Keep the turning approach and adjacent bays clear for the moving car.
 const pitch=2.65,angle=b-pi/2
 row(q,38,1.8,9,pitch,angle)
 row(q,55-7*pitch,-9.15,20,pitch,angle+pi,[5,6,7,8,9])
 row(q,55-7*pitch,-14.25,21,pitch,angle)
 row(q,37,-24.95,26,pitch,angle+pi)
 row(q,37,-30.05,26,pitch,angle)
 const bay=[...q(55,-9.15),angle],gate=q(15,2.03)
 const approach=[[1444.66,512.24],[1451.04,511.68],[1458.33,511.04],[1465.18,510.63],q(2.7,2.8),q(7,2.03),gate,
  q(21,2.03),q(24.5,1.1),q(27,-1.5),q(30,-3.3),q(35,-3.8),q(47,-3.8),q(49.65,-3.8),
  q(51.304,-4.062),q(52.795,-4.822),q(53.978,-6.005),q(54.738,-7.497),q(54.975,-8.63),bay.slice(0,2)]
 const reverse=7,depart=[...approach.slice(-reverse-1).reverse(),q(58,-3.8),back,q(97,-7),q(107,-16),spur,
  q(111,-26),q(113,-30),q(117,-35.45),hotel]
 ST.beach8={first,second,east,exit,a,b,arch,west,front,entry,outer,inner,aisle,run,
  links,reserved,bays,special,cars,trees,approach,depart,reverse,gate,gateAngle:b,bay}
}
