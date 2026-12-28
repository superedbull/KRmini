// Survey sheet 35604029. Keep the address, store, and front edge number.
// The two records share a lot, height and floor. The second outline fits
// both adjacent B001 shapes. Split long edges without moving their corners.
const madong36=seonQuery35.get('madong36')!=='0'&&seonQuery35.get('footprints')!=='1'
const kitchenSource36=D.buildings[20276],twin36=D.buildings[20277]
const laneSource36=D.roads[1903][2]
const lane36=[...laneSource36.slice(0,2),-1691.08,2915.45,-1639.05,2929.23,-1619.23,2933.79,
 ...laneSource36.slice(2,4),-1605.78,2937.93,-1523.84,2957.56,-1519.40,2958.73,...laneSource36.slice(6,10),
 -1465.53,2987.87,-1430.47,3012.93,-1420.17,3020.29,-1391.26,3040.95,
 // Return to the original tangent before the eastern junction.
 -1360,3065.2314213629666,...laneSource36.slice(10)]
function carPath36(id,points){
 // Keep both existing endpoints at their original eastings, projected
 // onto the new road. Keep the start/end cuts by the Seodong-ro junction.
 if(!madong36||id!==487&&id!==488&&id!==489)return points
 const x=points[0],u=points[points.length-2],result=[]
 for(let j=2;j<lane36.length;j+=2){
  const X=lane36[j-2],Z=lane36[j-1],U=lane36[j],V=lane36[j+1]
  if(U<=x||X>=u)continue
  const at=v=>Z+(V-Z)*(v-X)/(U-X)
  if(!result.length)result.push(x,at(x))
  result.push(Math.min(u,U),at(Math.min(u,U)))
 }
 return result
}
if(madong36){
 const body=kitchenSource36.slice(),ring=twin36[8],order=[7,9,0,2,4,6]
 const a=[]
 for(const k of [2,3,4,5,0,1]){
  const j=(k+1)%6
  a.push(ring[2*k],ring[2*k+1])
  if(k!==5&&k!==1)a.push((ring[2*k]+ring[2*j])/2,(ring[2*k+1]+ring[2*j+1])/2)
 }
 body[8]=a;body[9]=twin36[9].map(k=>order[k])
 for(const k of [2,3,10,11,12])body[k]=twin36[k]
 D.buildings[20276]=body
}
// Register
if(madong36){
 if(hashText(JSON.stringify(kitchenSource36))!==2428950323||hashText(JSON.stringify(twin36))!==527096301||
    CLEAR.roads[1903]||CLEAR.traffic[487]||CLEAR.traffic[488]||CLEAR.traffic[489]||
    hashText(JSON.stringify(ST.routes[489]))!==3380299092||
    F.shops[20276]?.[0]?.[2]!==8441||F.shops[20277]?.length||
    streetFronts.has(20277)||retiredParts.has(20277))throw Error('Review Seodong-ro 30-gil 7')
 roadReviewHolds.add(20277)
}else roadReviewHolds.delete(20277)
// Shop
function kitchenSign36(meta,face,j){
 if(!madong36||meta.index!==20276||j!==9||meta.idStore!==8441)return false
 const e=sectionOf(face,j)
 board(e,-e.l*.165,roofs[20276]-D.buildings[20276][4]+3.08,e.l*.454,.718,.315,
  {...meta,streetShop27:true,siteText:'군산 순대국',ink:'#992633'})
 return true
}
if(madong36)frontage28(20276,'마동 76-14',[9],({W,H,ground,bar,wall,label,circle})=>{
 // Left pair of bays and right pair divided by a timber post.
 const wood='614331',light='896951',metal='655d52',cream='f1eee6'
 const y=ground(0)
 wall(0,-.49,W,H+.49,'352820',.05)
 for(let row=0;row<8;row++){
  bar(0,2.874+.171*row,W,.164,row%3===1?wood:'52392d',.089,.078)
 }
 for(const k of [-.482,.012,.482]){
  const u=k*W,w=k===.012?.572:.333
  for(let n=0;n<23;n++)bar(u,-.319+.143*n,w,.137,n%3===1?light:wood,.125,.081)
 }
 const door=.147*W
 for(const k of [.361,.147,-.126,-.355]){
  const x=k*W,w=(k===.147?.207:k===.361?.222:.225)*W,b=ground(x)+.148
  wall(x,b,w,2.731-b,metal,.081)
  wall.pane(x,b+.061,w-.071,2.166-b,'455552',.114)
  wall(x,2.284,w-.071,.388,'bab6ac',.127)
  bar(x,2.214,w,.054,'947854',.044,.113)
  wall(x,b+.072,w-.068,.977-b,'d9dade',.138)
  for(const f of [-1,1])bar(x+w*.494*f,b,.038,2.721-b,metal,.078,.113)
  bar(x,b,w,.058,'918579',.069,.132)
 }
 for(const k of [-1,1]){
  bar(door+k*.019,y+.142,.036,2.085-y,metal,.067,.12)
  bar(door+k*.116,y+.812,.037,.689,'382921',.116,.185)
 }
 for(const [x,w] of [[door+.782,.34],[-.367*W,.83]]){
  bar(x,2.329,w,.283,metal,.082,.162)
  for(let n=0;n<4;n++)bar(x,2.342+.064*n,w-.038,.032,'9b9486',.059,.218)
 }
 bar(0,y-.064,W-.061,.204,'8d6849',.592,.02)
 for(let n=-19;n<=19;n++)bar(n*.224,y+.14,.214,.023,n%3?'ab8562':'9b755b',.572,.038)
 bar(0,2.802,W,.098,'392925',.307,.068)
 bar(0,2.961,W*.799,1.023,'b2aeab',.214,.075)
 wall(0,2.988,W*.79,.964,cream,.305)
 // Bowl, two curls of steam and chopsticks at the left of the fascia.
 for(let n=0;n<6;n++)wall(.311*W,3.272+n*.043,.31+n*.075,.044,'2b2827',.322)
 wall(.311*W,3.576,.721,.044,'2b2827',.323)
 for(let k of [-1,1]){
  wall(.36*W+k*.029,3.412,.022,.367,'2b2827',.328)
  for(let n=0;n<9;n++)circle(.311*W+k*.055+.026*sin(n*.69),3.637+n*.025,.016,'2b2827',.322)
 }
 label('마음을 담은 한그릇',.193*W,3.408,1.311,.188,'#363637',undefined,.324)
 bar(.012*W,1.772,.353,.244,'e6e4dc',.054,.211)
 wall(.012*W,1.784,.316,.213,'17395c',.274)
 label('7',.012*W,1.817,.117,.137,'#ffffff',undefined,.282)
})
