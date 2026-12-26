// Cheonghak-ro 2-gil and the approaches. See blocks6.md.
const blocks6Street=(()=>{
 const bounds={x:-193,z:-1180,u:150,v:-905}
 const path=i=>D.roads[i][2]
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  const red='#a75e55',white='#fff6e3'
  g.save()
  g.lineCap='round'
  // Red surfacing stops before the unpainted side streets.
  const top=path(1163).slice(16),bend=path(1185)
  stroke(top,0,3.9,red)
  stroke(bend,0,4.8,red)
  stroke(path(1119).slice(12,18),0,3.95,red)
  stroke(path(1214).slice(4,-2),0,5.22,red)
  g.lineCap='butt'
  stroke(top.slice(0,-2),1.8,.13,white)
  stroke(bend.slice(2,-2),2.22,.13,white)
  // Crossing and turn mark on the uphill approach, leaving the fork open.
  const [x,z,u,v]=path(1360)
  g.save();g.translate(x,z);g.rotate(Math.atan2(v-z,u-x))
  g.fillStyle=white
  for(let j=-3;j<=3;j++)g.fillRect(3.6,.71*j-.19,2.41,.38)
  g.fillRect(7.28,-2.5,.31,2.45)
  stroke([12.4,-1.25,9.4,-1.25,9.4,-.39],0,.2,white)
  stroke([8.86,-.99,9.4,-.39,9.94,-.99],0,.19,white)
  g.restore()
  stroke(path(1360).slice(2),0,.11,'#d8b45d')
  // Broken white transverse markings at the mouth of the northern branch.
  g.save();g.translate(...ST.blocks6.high);g.rotate(-.99)
  for(let j=-2;j<=2;j++)g.fillRect(4.05,j*.9-.21,2.19,.42)
  g.restore()
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const pale=swatch('b7b5ac'),dark=swatch('888785'),steel=swatch('4c5558'),rail=swatch('ced3cd')
  // Each short segment follows the DEM. The tops include a copestone and
  // handrail, with the side-street mouths and the shop entrance left open.
  function wall(x,z,u,v,h,guard){
   const len=Math.hypot(u-x,v-z),n=Math.ceil(len/2.35),a=Math.atan2(v-z,u-x)
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,y=altitude(X,Z)
    box(X,y-.32,Z,len/n+.02,h+.32,.28,i%3?pale:dark,a)
    box(X,y+h,Z,len/n+.04,.11,.36,pale,a)
    if(!guard)continue
    box(X,y+h,Z,.105,1.03,.105,steel,a)
    for(const d of [.54,.95])box(X,y+h+d,Z,len/n+.04,.075,.07,rail,a)
   }
  }
  wall(97.17,-980.42,81.51,-971.55,1.61,true)
  wall(81.51,-971.55,72.11,-963.18,1.61,true)
  wall(72.11,-963.18,68.73,-958.23,1.61,true)
  wall(68.73,-958.23,61.69,-944.98,1.61,true)
  wall(62.32,-958.99,55.43,-945.68,2.07,false)
  wall(55.43,-945.68,53.04,-940.17,2.07,false)
  wall(58.25,-984.25,42.49,-998.14,1.25,true)
  wall(42.49,-998.14,29.94,-1011.04,1.25,true)
  wall(-27,-933.14,15.5,-933.03,1.94,false)
  // Dark corrugated cladding facing the narrow service alley. The sales
  // frontage and its registered shop sign stay on the cross-street side.
  const b=D.buildings[7565],y=roofs[7565]-b[4]
  const face=Array.from({length:b[13]},(_,i)=>[b[8][i*2],y,b[8][i*2+1]])
  const slate=swatch('414857')
  for(let i=1;i<=4;i++){
   const e=sectionOf(face,i)
   surface(e,0,y+.25,e.l,3.68,slate,.04)
   for(let q=.4;q<e.l;q+=.74)surface(e,q-e.l*.5,y+.27,.055,3.64,steel,.072)
  }
 }
 return {bounds,draw,build}
})()
