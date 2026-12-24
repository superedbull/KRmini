// Data corrections run after loading supplements but before the height cache.
// Coordinates stay in the original scene datum. Never overwrite raw extracts.
const civicIds=new Set()
let mohCafe=-1,cinemaId=-1,raumId=-1
if(western){
 function mark(i,name,h,f){
  let b=D.buildings[i]
  if(name)b[1]=name
  if(h){b[4]=h;b[5]=f}
  civicIds.add(i)
 }
 if(D.buildings[27089][14]!=='모현동2가 289'||D.buildings[12357][14]!=='창인동2가 1')throw Error('랜드마크 주소 확인 필요')
 mark(12357,'익산역',18.6,3)
 mark(19438,'이마트 익산점')
 mark(27089,'익산경찰서',19.7,5);mark(27090,'익산경찰서 별관',12.6,3)
 mark(27091,'익산경찰서 현관',5.5,1)
 mark(27084,'익산경찰서 종합민원실');mark(27085,'익산경찰서 민원동')
 D.buildings[14209][1]='옛 익산경찰서 부지'
 // Parcel 604-9: previous small structures under the parking and drive lanes.
 for(const i of [19244,19245,19246]){
  if(D.buildings[i][14]!=='동산동 604-9'||F.shops[i]?.length)throw Error('동산DT 부지 재확인')
  oldFootprints.add(D.buildings[i]);retiredParts.add(i)
 }
 D.buildings[19247]=cafePlan('스타벅스 익산동산DT점','동산동 604-9',-2470.2,3665,15.2,19.4,.432,12.7,2)
 mark(19247);for(const row of F.shops[19247]||[])row[0]=2
 mohCafe=D.buildings.length
 D.buildings.push(cafePlan('스타벅스 익산모현점','모현동1가 320',-3903.66,1497.75,24.5,13.5,.322,8.1,2))
 mark(mohCafe)
 // The address parcel is 762-17. The enclosing 5F GIS record is indexed by 762-16.
 mark(29444,'스타벅스 익산원광대점')
 for(const i of [29439,29440,29445])mark(i)
 // The northern 2010 records intersect parallel rails in the aerial view.
 for(const i of [34551,34552,34553]){
  const b=D.buildings[i]
  if(b[16]!=='2010-01-28'||!b[14].startsWith('신용동 51')||F.shops[i]?.length)throw Error('신용동 철도부지 재확인')
  retiredParts.add(i);oldFootprints.add(b)
 }
 // Old one-storey footprints at the two independently matched parcels.
 for(const i of [25011,25012,26145,26146,26147]){
  if(!/^모현동1가 (20-11|370-(3|4|16))$/.test(D.buildings[i][14])||F.shops[i]?.length)throw Error('모현동 필지 검토 필요')
  retiredParts.add(i);oldFootprints.add(D.buildings[i])
 }
 function infill(kind,name,lot,x,z,h,f,L,W,a,points,triangles){
  const id=D.buildings.length
  const xy=points.flatMap(([u,v])=>[x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v])
  D.buildings.push([kind,name,x,z,h,f,10,f,xy,triangles,L,W,a,points.length,lot,'',''])
  D.labels.push([name,x,z,kind]);mark(id)
  return id
 }
 cinemaId=infill('retail','롯데시네마 익산모현','모현동1가 876',-4147,1351,44,7,90,37,.294,
  [[-45,-18.5],[45,-18.5],[45,11],[44.43,13.87],[42.8,16.3],[40.37,17.93],[37.5,18.5],[-45,18.5]],
  [0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7])
 raumId=infill('officetel','배산라움엘포레 오피스텔','모현동1가 20-11',-3235,723.7,41.7,13,31,23,-.669,
  [[-15.5,-4],[-11,-4],[-11,-13.9],[-1.2,-13.9],[-1.2,-4],[15.5,-4],[15.5,9.1],[-15.5,9.1]],
  [1,2,3,1,3,4,0,1,7,1,4,7,4,5,6,4,6,7])
 for(const [id,e,town,name,address,lot,lon,lat] of [
  [mohCafe,2,'모현동1가','익산모현','선화로 106','모현동1가 320',126.9424754,35.94850165],
  [29444,3,'신동','익산원광대','무왕로 888','신동 762-17',126.9570976,35.9638649]
 ]){
  ;(F.shops[id]??=[]).push([e,1,S.length]);D.links[S.length]=id
  S.push(['스타벅스',name,town,'음식','카페',address,lot,'','',lon,lat,'',''])
 }
 D.labels.push(['익산역',-3562,2418,'station'],['익산경찰서',-4144,912,'civic'],['이마트 익산점',-2518,3489,'retail'])
}
