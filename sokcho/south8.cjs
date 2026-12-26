// The old candidate chord crosses several towers. Follow the surveyed
// northern perimeter and the much narrower back lane instead. See south8.md.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,road=id=>R[id][2],head=id=>road(id).slice(0,2),end=id=>road(id).slice(-2)
 const held=[[13031,'1172-2'],[13024,'1076-6'],[13029,'1076-6'],[13046,'1076-5']]
 const old=held.map(([id])=>id)
 if(ST.south8||String(end(1902))!=='347.72,1043.34'||String(head(1829))!=='464.68,1055.98'||
    String(end(1915))!=='569.91,1038.35'||String(road(1921).slice(6,8))!=='561.02,1103.84'||
    String(road(1977).slice(2,6))!=='676.47,1000.32,677.5,1047.09'||
    String(head(327))!=='-2202.6,1068.6'||String(head(321))!=='-2214.46,1086.84'||
    String(end(406))!=='-2260.44,860.73'||String(head(425))!=='-2256.53,869.62'||
    ST.routes[160][0]!=='싸리재길'||String(ST.routes[161][4])!==String(road(1915))||
    D.buildings[15582][14]!=='조양동 1211'||D.buildings[12091][14]!=='노학동 412-5'||
    held.some(([id,lot])=>{
     const b=D.buildings[id]
     return b[14]!=='조양동 '+lot||b[0]!=='yes'||b[1]||b[6]||b[15]||b[16]||D.links.includes(id)
    }))
  throw Error('온정로1길·싸리재길 합류 지점 재확인')
 // Small anonymous footprints in the bend and library approach. Hold
 // only in the model. No demolition status is inferred.
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 const links=[],local=[],refs={},reserved={}
 const add=(lane,name,a,n,w)=>{
  const id=R.length
  R.push([lane?'service':'residential',name,a,n,0,w])
  ;(lane?local:links).push(id)
  return id
 }
 const junction=[676.78,1014.4],west=end(1902),library=head(1829),market=end(1915)
 road(1977).splice(4,0,...junction)
 const first=add(false,'온정로1길',[...west,394.74,1048.37,...library],2,7.6)
 const bend=add(false,'온정로1길',[...library,482.4,1057.7,493,1057.48,504.7,1055.49,
  517.36,1051.74,535.6,1044.87,545.32,1042.48,...market],2,7.6)
 const east=add(false,'온정로1길',[...market,596.84,1035.32,620.9,1032.68,639.15,1031.22,
   649.9,1029.41,657.95,1025.61,665.52,1020.42,...junction],2,7.2)
 // The two streets beside the shop diverge at the north-west corner.
 // The alley at the south end has no yellow line.
 road(1915).splice(-4,2,559.76,1052.92)
 const shop=road(1915).slice(8,10)
 road(1921).splice(-4,2,566.66,1063.95,567.3,1052.4)
 const alley=add(true,'온정로1길',[...shop,530.5,1127.22,534.93,1126.34,...road(1921).slice(6,8)],0,4.25)
 // A paved four-arm junction on Sopyeong-ro and a separate narrower
 // spur with paired railings on the resort side. Keep the stream offset.
 const north=add(false,'싸리재길',[...end(406),-2258.2,864.18,...head(425)],1,7.2)
 const south=add(true,'싸리재길',[...head(327),...head(321)],1,5.1)
 road(425).splice(8,0,...end(514))
 for(const [i,w] of [[406,7.6],[1829,7.4]]){
  reserved[i]=R[i].slice(3);widths[i]=w
 }
 function route(id,parts){
  const line=[],tags=[]
  for(const [i,a=road(i)]of parts){
   if(line.length&&String(line.slice(-2))!==String(a.slice(0,2)))throw Error('남부 차량 경로 이음 오류')
   line.push(...a.slice(line.length?2:0))
   for(let j=2;j<a.length;j+=2)tags.push(i+1)
  }
  ST.routes[id][4]=line;refs[id]=tags
 }
 const along=ST.routes.length
 ST.routes.push(['온정로1길',false,7.6,0,[]])
 route(along,[[1902],[first],[bend],[east]])
 route(161,[[1915]])
 route(160,[[406,road(406).slice(-8)],[north],[425],[322],[327,road(327).slice(0,30)]])
 // Interior access aisles are separate from simulated public traffic.
 const lanes=[],stalls=[],cars=[]
 F.laneWidths??={}
 const aisle=(w,...a)=>{
  F.laneWidths[F.lanes.length]=w;lanes.push(F.lanes.length);F.lanes.push(a)
 }
 const bay=(x,z,a,car)=>{
  const pos=[+x.toFixed(3),+z.toFixed(3),a]
  stalls.push(F.bays.push(pos)-1)
  if(car!=null)cars.push(F.parking.push([pos[0],pos[1],a+Math.PI/2,car])-1)
 }
 // Residential car park, upper level behind the retaining wall.
 aisle(5.3,341.3,1087.84,350,1087.7,403.7,1092.42,476.4,1099.45,500,1102.34,512.1,1104.96,519.05,1108,528.01,1111.43)
 aisle(4.9,350,1087.7,350.2,1060.24,352,1058.24,409.74,1064.18,410.48,1066.47,408.12,1092.85)
 aisle(4.9,410.48,1066.47,416,1065.02,500.6,1073.59)
 aisle(4.9,476.4,1099.45,479.52,1071.44)
 for(let k=0;k<54;k++){
  if(k===20||k===21||k===22)continue
  bay(354.8+2.65*k,1052.36+.268*k,.101,k%5===1?null:[0,7,5,3,11,1,6][k%7])
 }
 // Storefront apron and gravel parking at Hansongjeong. The latter has
 // no reliably visible painted stall boundaries.
 aisle(5.5,568.3,1047.6,575,1048.2,581,1049.45,611.2,1049.1,618.43,1046.8,620.9,1032.68)
 for(let k=0;k<12;k++)bay(582.7+k*2.68,1043.78-.245*k,-.091,k%3===0?null:[7,2,0,4,9][k%5])
 aisle(5.5,-2207.1,1000.1,-2198.81,995.42,-2183.7,994.6)
 for(let j=0;j<3;j++)cars.push(F.parking.push([-2192.8+j*3.31,1001.4,1.49,[0,8,4][j]])-1)
 for(const [i,tint] of [[12091,'bc4440'],[15582,'b9cdd6']]){
  if(!ROOFS.palette.includes(tint))ROOFS.palette.push(tint)
  ROOFS.index[i]=ROOFS.palette.indexOf(tint)
 }
 ST.south8={first,bend,east,north,south,alley,links,local,refs,reserved,along,lanes,stalls,cars,old}
}
