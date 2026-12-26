let seed=271
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const whiteMap=paint('ffffff'),roofColors=['9bb4ac','a6b3ac','77aca1','a9aca4','739fab','babab0','68a294','c28063'].map(c=>paint(c+' '+c+' '+c+' e9eff0'))
const facades=['f7efdc','dfd9c9','f4f2e4','ebd4bb','fff2df','c8d6d8','e8e3d8','fdf9ed'].map(paint)
roofColors.push(...['737e85','678daf','b09174','73726d'].map(v=>paint(v+' '+v+' '+v+' e9eff0')))
// [OPT-01] 정적 도시 버퍼를 지형·건물·소품·나무 4티어 경계로 기록(docs/ENGINE_OPTIMIZATION.md)
const cityTiers={terrainEnd:0,bldEnd:0,propEnd:0}
function city(){
 mdGroundData();clearParking();if(typeof infillWest!=="undefined"&&infillWest){indexLots();fitWestYards()}estateYardObjects();locateJunctions();addConvenience()
 const boundary=[],xs=relief.X,zs=relief.Z
 glow=-1000
 relief.draw()
 glow=0
 for(let j=0;j<perimeter.length;j++){
  const [x,z]=perimeter[j],[u,v]=perimeter[(j+1)%perimeter.length]
  let axis=x===u?zs:xs,a=x===u?z:x,b=x===u?v:u
  for(let t of (a<b?axis:[...axis].reverse()))if(a<b?t>=a&&t<b:t<=a&&t>b)boundary.push(x===u?[x,t]:[t,z])
 }
 let edge=boundary.map(([x,z])=>[x,altitude(x,z),z])
 join(edge.map(([x,y,z])=>[x,-22,z]),edge,stone)
 join(edge.map(([x,y,z])=>[x,-31,z]),edge.map(([x,y,z])=>[x,-22,z]),slate)
 cityTiers.terrainEnd=ptr
 for(let i=0;i<D.buildings.length;i++){
  let [type,name,x,z,h,f,src,floorObs,a,t,len,dep,theta,n]=D.buildings[i],y=roofs[i],apt=type==='apartments',commercial=type==='retail'||type==='commercial'
  if(retiredParts.has(i))continue
  if(typeof ym!=='undefined'&&ym&&i===ym.id){youngmanModel(i,y,h);continue}
  if(typeof riverArea!=='undefined'&&riverArea&&(i===20267||i===30715)){fuelCanopy(i,y,h);continue}
  if(typeof officeShell!=="undefined"&&officeMap.has(i)){officeShell(i,y,h);continue}
  if(i===2466){coveredWalk(i);continue}
  if(i===681){madong(i,D.buildings[i]);continue}
  if(apt){apartment(i,D.buildings[i]);continue}
  let wall=apt?facades[[0,2,4,7][floor(rand()*4)]]:facades[floor(rand()*facades.length)],cap=apt?roofColors[0]:roofColors[floor(rand()*roofColors.length)]
  const b=D.buildings[i],districtStyle=apt?housing(name,b):null
  if(F.roofs[i]>=0)cap=roofColors[F.roofs[i]]
  if(apt){wall=districtStyle.wall;cap=districtStyle.top??cap}
  if(type==='school')wall=facades[3]
  if(type==='greenhouse')cap=white
  let top=[];for(let j=0;j<a.length;j+=2)top.push([a[j],y,a[j+1]])
  let face=top.slice(0,n)
  if(typeof civicIds!=='undefined'&&civicIds.has(i)){civicBuilding(i,face,y,h);continue}
  if(i===sparkID||i===sparkID+1){sparkTowers(i,face,y,h);continue}
  if(i===6158||i===6142){mallModel(i,face,y,h);continue}
  let bottom=face.map(([u,_,v])=>[u,min(y-.3,altitude(u,v)-1.35),v])
  glow=type==='greenhouse'||type==='roof'?0:-y
  storeyPitch=clamp(h/max(1,f),1.6,31)
  let medical=healthIds.has(i),special=medical||i===3553||i===dtShop
  let groceryBlock=i===11487||i===11504||i===11505,coffee=i===sbBusong||i===11492||i===11518
  if(special||groceryBlock||coffee)glow=0
  if(groceryBlock||coffee)cap=swatch(groceryBlock?'c4c3ba':'b7b2a3')
  if(medical)cap=roofColors[1]
  join(bottom,face,special?pearl:wall,.99)
  storeyPitch=0
  glow=0
  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)
  if(i===11572&&typeof gungGrill!=='undefined'&&riverArea){gungGrill(i,face,y,h);continue}
  if(name==='포레나 익산부송 상가'){
   for(let j=0;j<face.length;j++){
    let e=sectionOf(face,j),w=e.l,ground=y-h
    segmentPanel(e,0,ground-.08,w,h+.08,inkStone,.079)
    for(let l=0;l<f-1;l++){
     let sh=h/f
     segmentPanel(e,0,ground+sh*l+.231,w,sh-.481,azureGlass[l%2?3:6],.113)
     segmentPanel(e,0,ground+sh*l+sh*.82,w,.115,steel,.144)
     for(let r=0;r<w;r+=1.91)segmentPanel(e,r-w*.5,ground+sh*l+.232,.089,sh-.45,silverPaint,.158)
    }
    segmentPanel(e,0,y-h/f,w,h/f,swatch('b7b7b8'),.156)
    for(let l=1;l<5;l++)segmentPanel(e,0,y-l*(h/f)/5,w,.057,veil,.184)
    normalStrip(e,0,y-.16,w,.28,.41,porcelain,-.17)
    for(let u=-w/2+.48;u<w/2;u+=7.66)normalStrip(e,u,ground-.06,.541,h-h/f+.042,.25,slate,-.012)
   }
   continue
  }
  if(groceryBlock){grocery(i,face,y,h);continue}
  if(coffee){coffeeShop(i,face,y,h);continue}
  if(medical){healthModel(i,face,y,h,f);continue}
  if(special){venueModel(i,face,y,h);continue}
  steeple(i,face,y)
  if(dep>6&&len>10&&f>1){
   let lip=face.map(([u,_,v])=>[u,y-.54,v])
   join(lip,face,white)
   if(dep>8&&len>13){
    let size=min(3.8,dep*.28),w=min(5,len*.21)
    box(x,y,z,w,apt?2.5:1.55,size,apt?cream:stone,theta,w,size,slate)
    if(commercial&&len>21&&n===4){
     for(let k=0;k<min(3,floor(len/11));k++){
      let q=(k+1)*2.3
      box(x+cos(theta)*q,y,z+sin(theta)*q,1.45,.74,.9,veil,theta,1.45,.9,frostTrim)
      disk(x+cos(theta)*q,y+.76,z+sin(theta)*q,.33,.32,coolSlate,8)
     }
    }
   }
  }
  if(i===6342||i===7188||i===7306||i===7334)pilotFacade(i,face,y,h,f)
  if(western&&F.shops[i]?.some(r=>S[r[2]][5]==='배산로3길 42')){flowerBuilding(i,face,y,h);continue}
  if(schoolWings.has(i))schoolWing(i,face,y,h,f)
  else if(streetFronts.has(i))dressFront(i,face,y,h,f)
  if(F.shops[i])businessFronts(face,b,i)
  if(commercial&&!F.shops[i]&&dep>5){
   let y1=y-h+2.7
   let a=face.map(([u,_,v])=>[u,y1,v]),b=a.map(([u,_,v])=>[u,y1+.73,v])
   glow=.32;join(a,b,[steel,red,brick,aqua,gold,glass,skyblue,roof][floor(rand()*8)]);glow=0
  }
 }
 cityTiers.bldEnd=ptr
 courtObjects();schoolObjects()
 if(typeof riverObjects!=="undefined"&&riverArea)riverObjects();setupRail();if(infillWest)makeUnderpass();if(western)buildTerraces();civicParking();parkFurniture();inHwaBlockObjects()
 seonhwaDetail();streets()
 cityParks();populateFronts()
 cityTiers.propEnd=ptr
 grove()
}
