// Display geometry only. Guard original endpoint, direction, route and parcel
// IDs before using them. Street views and field limits are in south5.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const roads=D.roads,route=ST.routes
 const line=i=>roads[i][2],first=i=>line(i).slice(0,2),last=i=>line(i).slice(-2)
 const same=(a,b)=>a.length===b.length&&a.every((v,j)=>v===b[j])
 const bad=()=>{throw Error('청대로108번길·소야교사거리 지도와 주행 기준점 재확인')}
 if(ST.south5||!same(last(974),[22.06,1117.87])||!same(first(1846),[320.31,1177.03])||
    !same(first(1875),[277.9,1168.22])||!same(last(1875),first(1860))||
    !same(line(800).slice(8,10),last(974))||!same(last(2005),first(1846))||
    !same(last(331),[-901.98,230.32])||!same(first(924),[-854.05,227.47])||
    !same(last(786),first(924))||!same(first(927),first(924))||
    !same(route[7][4].slice(6),line(974))||!same(route[13][4],line(1846).slice(0,-2))||
    !same(route[77][4].slice(-2),last(331))||!same(route[142][4],line(924))||
    D.buildings[10864][14]!=='교동 987-8'||D.buildings[14323][14]!=='조양동 1568')bad()
 const cheongdae=roads.length,oncheon=cheongdae+1
 const main=[...last(974),...first(1875),...first(1846)]
 const on=[...last(331),...first(924)]
 roads.push(['secondary','청대로',main,6,0,34],['secondary','온천로',on,5,0,22])
 // 3+3 through lanes separated by planting. The west end absorbs a pair
 // of one-way branches. Keep the branch noses on their own carriageways.
 widths[cheongdae]=24.8
 widths[974]=24.8
 roads[974][3]=6
 // The unlabelled footprint occupies a westbound travel lane. Keep the
 // cadastral record, but omit the unverified proxy from display and traffic.
 const parcel=D.buildings[14502]
 if(parcel[14]!=='조양동 667-1'||parcel[0]!=='yes'||parcel[1]||parcel[6]||
    parcel[2]!==-337.59||parcel[3]!==1046.02||D.links.includes(14502))bad()
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),14502])]
 widths[1846]=24.8
 const at=(u,v)=>{
  const a=Math.atan2(main[3]-main[1],main[2]-main[0])
  return [main[0]+u*Math.cos(a)-v*Math.sin(a),main[1]+u*Math.sin(a)+v*Math.cos(a)].map(t=>+t.toFixed(3))
 }
 const old=line(800)
 roads[800][2]=[...old.slice(0,8),...at(-7,17.6),...at(27,14.35),...at(68,10.38)]
 roads[800][5]=6.2
 roads.push(['tertiary','',[...at(68,-10.38),...at(27,-14.35),...at(-7,-17.6),...old.slice(10)],1,1,6.2])
 // Auxiliary eastbound lane tapers away from the south edge of the median.
 roads[2005][2]=[...line(2005).slice(0,-4),365.64,1203.43,334.06,1194.26,315.5,1187.14]
 roads[2005][5]=6.2
 // Retain route numbers for legacy references. Spawn only the joined runs.
 route[7][4]=[...route[7][4],...main.slice(2),...route[13][4].slice(2)]
 route[77][4]=[...route[77][4],...on.slice(2),...route[142][4].slice(2)]
 const refs={7:[805,805,805,975,975,975,975,cheongdae+1,cheongdae+1,1847,1847,1847,1847],
  77:[332,oncheon+1,925]}
 for(const id of [7,77])if(refs[id].length!==route[id][4].length/2-1)bad()
 ST.south5={cheongdae,oncheon,merged:[13,142],refs}
 // Preserve all six outlines and shops. Follow the visible gap between
 // facades, including both ends of each junction in the side streets.
 const changes=[
  [347,[338.4,1043.77],[277.77,1038.52,281.23,1037.71,336.61,1042.4,338.4,1042.55]],
  [1902,[343,1047.27],[338.4,1042.55,347.72,1043.34]],
  [1874,[344.12,1036.87],[347.72,1043.34,348.31,1036.87]],
  [1873,[359.95,879.04],[348.31,1036.87,348.97,1029.4,...line(1873).slice(2)]],
  [1903,[343,1047.27],[337.69,1107.12,346.38,1061.45,347.72,1043.34],6.5],
  [886,[-759.6,130.57],[-761.54,53.6,-761.83,104.2,-762.08,130.57],8.12],
  [907,[-759.43,135.31],[-762.08,130.57,-761.98,135.31]],
  [868,[-759.43,135.31],[-768.25,135.47,-761.98,135.31]],
  [887,[-757.62,221.75],[-761.98,135.31,-760.22,221.80]],
  [904,[-961.17,132.09],[-962.23,110.87,-964.55,116.21,-964.65,132.09],5.8],
  [850,[-961.38,139.87],[-1059.35,142.98,-964.62,139.97]],
  [861,[-960.86,193.39],[-964.65,132.09,-964.62,139.97,-964.31,157.71,-963.26,193.39],6.2],
  [874,[-960.72,198.2],[-963.26,193.39,-963.12,198.2],6.2],
  [973,[-1013.51,201.37],[-963.12,198.2,-1013.51,201.37],6.2],
  [262,[-837.45,298.48],[...line(262).slice(0,-2),-802.6,293.82,-837.45,297.09],3.43],
  [983,[-847.19,299.13],[-837.45,297.09,-847.19,299.13],3.43]
 ]
 for(const [i,end,points,w] of changes){
  if(!same(last(i),end))bad()
  roads[i][2]=points
  if(w)roads[i][5]=w
 }
 // Single yellow centre line visible in both approaches to 먹거리2길.
 roads[861][3]=2
 roads[887][5]=8.12
 // Tree locations on footways, omitting branch mouths and crossings.
 const a=Math.atan2(main[3]-main[1],main[2]-main[0])
 for(const side of [-1,1])for(let u=79;u<293;u+=10.7){
  if((side<0&&Math.abs(u-260)<10)||(side>0&&u>280))continue
  const [x,z]=at(u,side*14.21)
  ST.points.push(['avenue',x,z,a,side,'south5'])
 }
 for(let u=21;u<114;u+=10){
  for(const side of [-1,1]){
   const x=on[2]+u+side*.68,z=on[3]-.0604*u+side*11.16
   if(side<0&&u>83)continue
   ST.points.push(['avenue',x,z,-.06,side,'south5'])
  }
 }
 return ST.south5
}
