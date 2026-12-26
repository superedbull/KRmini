// Surface details registered to the corrected carriageways, not extra traffic routes.
const west6Street=(()=>{
 const bounds={x:-600,z:-825,u:-280,v:-480}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  const gold='#efba3a',ivory='#faf8ea'
  g.save();g.lineCap='butt'
  // Retain the default signals and zebra crossings. Draw no guidance stripes
  // across their bars. Two approach colours mark the southbound divergence.
  for(const line of [[-570,-506.4,-532.87,-537.72,-509.99,-555.05,-480,-580.9],
    [-441,-617,-409.31,-645.63,-390.28,-661.98,...D.roads[933][2]],
    [-464.5,-650,-472.71,-674.78,-482,-694.6],[-498,-728.7,-530.18,-789.67,-542.72,-816.04]]){
   stroke(line,0,.46,roadAsphalt)
   for(const d of [-.17,.17])stroke(line,d,.14,gold)
  }
  // Filter lane. Remove the outside white edge only where the ramp opens.
  const ramp=D.roads[1575][2]
  stroke(ramp.slice(2,-2),0,4.28,roadAsphalt)
  stroke([-444.8,-620.6,-447,-620.9,-451,-622,-454.7,-624.9],0,.14,ivory)
  stroke([-454,-614.8,-451.4,-617.35,-453.45,-618.1,-454,-614.8],0,.36,'#dad1b7')
  g.save();g.translate(-450.87,-619.7);g.rotate(.255)
  g.fillStyle=ivory
  for(let i=-2;i<=2;i++)g.fillRect(-1.4,.81*i-.2,2.8,.4)
  g.restore()
  // Lead-in hatching and route guidance from north to south / south-west.
  for(let z=-660;z< -644;z+=2){
   const x=-464.5+(z+650)*.332
   stroke([x-.5,z-.4,x+.5,z+.4],0,.13,gold)
  }
  for(const [offset,col] of [[1.85,'#85c19b'],[5.33,'#da88a2']]){
   stroke([-464.5,-650,-460.7,-631.5,-460.7,-619,-463.5,-607.5],offset,.39,col,[4,1.2])
  }
  stroke([-465.4,-601.2,-467.2,-594.2,-466.9,-586.1],0,.39,'#85c19b',[3,1.3])
  stroke([-470,-601.8,-470.8,-597.2,-472,-594.4,-474,-592.8],0,.39,'#da88a2',[3,1.3])
  // The shared junction painter assumes an incoming left turn at every
  // four-way crossing. Here the southern inner lane only proceeds straight.
  g.save();g.translate(...ST.west6.cross);g.rotate(Math.atan2(18.76,.9))
  g.fillStyle=roadAsphalt;g.fillRect(18.7,-3.34,5.7,3.08)
  stroke([23.6,-1.8,19.3,-1.8],0,.28,ivory)
  stroke([20.7,-2.4,19.3,-1.8,20.7,-1.2],0,.28,ivory)
  g.restore()
  g.save();g.translate(-499.75,-725.56);g.rotate(-.44)
  g.fillStyle=ivory;g.font='bold 3px sans-serif';g.textAlign='center';g.fillText('30',0,0)
  g.restore()
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const blue=swatch('1d3166'),white=swatch('edeae0'),sea=swatch('387e8d'),dark=swatch('27445b')
  const silver=swatch('b4bbb9'),cream=swatch('e3d7bd'),brick=swatch('945f52')
  function facade(i){
   const b=D.buildings[i],base=roofs[i]-b[4]
   const face=Array.from({length:b[13]},(_,j)=>[b[8][2*j],base,b[8][2*j+1]])
   const edge=j=>sectionOf(face,j)
   const panel=(e,h,w,t,m,d=.21,u=0)=>surface(e,u,base+h,w,t,m,d)
   const sign=(e,h,w,t,siteText,ink,d=.31,u=0)=>board(e,u,base+h,w,t,d,{index:i,siteText,ink})
   return {edge,panel,sign,face}
  }
  // Rounded glazed corner of Ihwa Building, visible from all four approaches.
  {
   const {edge,panel,sign,face}=facade(9093)
   for(let j=8;j<=29;j++){
    const e=edge(j)
    panel(e,3.65,e.l+.04,15.9,j<12?dark:sea)
    for(const h of [4,7.75,11.7,15.7,19.35])panel(e,h,e.l+.04,.2,silver,.24)
    if(j%2===0||e.l>1.4)panel(e,3.75,.075,15.65,dark,.25)
    if(j>=16&&j<=26)panel(e,11.95,e.l+.04,1.38,white,.26)
    if(j>=18&&j<=25)panel(e,3.71,e.l+.04,1.54,blue,.26)
   }
   // Short chords keep lettering in front of the curved glazing.
   const chord=sectionOf([face[19],face[26]],0)
   sign(chord,12.08,chord.l*.91,1.07,'스마일준치과','#354966',.74)
   sign(chord,3.89,Math.min(6.3,chord.l*.9),1.13,'드림디포','#fcfaf1',.74)
  }
  // Deep blue bakery frontage opposite a long white-tiled shopping row.
  {
   const {edge,panel,sign}=facade(10751)
   for(const j of [2,3]){
    const e=edge(j)
    panel(e,3.39,e.l,6.95,blue)
    panel(e,6.22,e.l-.52,2.4,dark,.24)
    for(const u of [-.33,0,.33])panel(e,6.22,.09,2.4,silver,.26,u*e.l)
    sign(e,4.1,e.l*.77,1.27,'뉴욕제과','#f4b343')
   }
  }
  {
   const {edge,panel,sign}=facade(11238),e=edge(0)
   panel(e,3.78,e.l,4.17,white)
   for(let k=-2;k<=2;k++)panel(e,4.81,3.5,2.21,dark,.235,k*4.12)
   sign(e,5.12,3.2,1.35,'드 림','#fa8eb7',.28,4.12)
   sign(e,5.12,3.2,1.35,'댄 스','#fa8eb7')
   sign(e,5.12,3.2,1.35,'무 용','#fa8eb7',.28,-4.12)
  }
  // Estate agency on the NW corner and cream two-storey shop by the bend.
  {
   const {edge,panel,sign}=facade(11310)
   for(const j of [7,8]){
    const e=edge(j)
    panel(e,2.57,e.l,1.06,cream)
    panel(e,3.78,e.l-.45,2.1,brick)
    panel(e,3.98,e.l-.76,1.74,dark,.23)
    sign(e,2.72,7.8,.74,'Ace 공인중개사','#553526')
   }
  }
  {
   const {edge,panel,sign}=facade(11086),e=edge(2)
   panel(e,3.16,e.l,6.4,white)
   for(let k=-1;k<=1;k++)panel(e,5.63,2.86,2.96,dark,.24,k*3.7)
   panel(e,3.34,6.3,1.38,swatch('bf493c'),.26,-2.52)
   sign(e,3.5,5.84,.98,'조롱박','#ffffff',.31,-2.52)
  }
 }
 return {bounds,draw,build}
})()
